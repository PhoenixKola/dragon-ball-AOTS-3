import { memo, useEffect, useRef, useState, type ReactNode } from 'react';
import { api, uiStore, type BattleView, type Commands, type FighterView } from '../../app/store';
import { BASIC_ATTACK_KI_GAIN, DEFEND_KI_GAIN, DEFEND_MULT, SPARKING_ATK, SPARKING_COST, SPARKING_TURNS } from '../../engine/combat/formulas';
import { SKILLS } from '../../data/skills';
import type { BattleAction } from '../../types';
import { input } from '../../systems/input';
import { heroShortName, iconForCommand, iconForForm, iconForItem, iconForSkill, type CommandKey, type IconRef } from '../helpers';
import { Bar, Key, RefIcon, cx, useNav } from '../ui';
import { StatusChips } from './plates';

type Pending =
  | { kind: 'attack'; label: string; element: 'phys' | 'ki' }
  | { kind: 'skill'; skillId: string; label: string; element: 'phys' | 'ki' }
  | { kind: 'rage'; label: string; element: 'phys' | 'ki' }
  | { kind: 'combo'; comboId: string; label: string; element: 'phys' | 'ki' }
  | { kind: 'item'; itemId: string; label: string; element: 'phys' };

type Level = { l: 'root' } | { l: 'skills' } | { l: 'items' } | { l: 'combos' } | { l: 'forms' } | { l: 'target'; p: Pending; of: 'enemy' | 'ally' | 'dead' };

function Row({ icon, label, chip, disabled, reason, tooltip, sub, onClick, onHover, autofocus, primary }: {
  icon: IconRef; label: ReactNode; chip?: ReactNode; disabled?: boolean; reason?: string; tooltip?: string; sub?: string; onClick: () => void; onHover?: () => void; autofocus?: boolean; primary?: boolean;
}) {
  return (
    <button
      type="button"
      className={cx('cmd-row', disabled && 'is-disabled', primary && 'primary')}
      data-nav=""
      data-autofocus={autofocus ? '' : undefined}
      aria-disabled={disabled || undefined}
      title={disabled && reason ? reason : tooltip}
      onClick={() => !disabled && onClick()}
      onMouseMove={(e) => (e.movementX || e.movementY) && document.activeElement !== e.currentTarget && e.currentTarget.focus({ preventScroll: true })}
      onFocus={onHover}
    >
      <RefIcon r={icon} alt="" size="sm" />
      <span className="cmd-label">{label}{(sub || (disabled && reason)) && <small>{disabled && reason ? reason : sub}</small>}</span>
      {chip != null && <span className="cost-chip">{chip}</span>}
    </button>
  );
}

function setHint(uid: string | null) {
  const b = uiStore.get().battle;
  if (b && (b.targetHint ?? null) !== uid) uiStore.patch({ battle: { ...b, targetHint: uid } });
}

function weakNotes(f: FighterView, element: 'phys' | 'ki'): string[] {
  const out: string[] = [];
  if (f.statuses.some((s) => s.kind === 'exposed')) out.push('Weak point exposed (+40% damage)');
  if (f.statuses.some((s) => s.kind === 'shielded')) out.push('Shield closed (-50% damage)');
  if (element === 'ki' && f.statuses.some((s) => s.kind === 'absorbing')) out.push('Palms open: Ki is absorbed. Use a physical attack.');
  if (f.statuses.some((s) => s.kind === 'evade')) out.push('Evasive: homing/area moves still land');
  if (f.statuses.some((s) => s.kind === 'counter')) out.push('Counter stance');
  if (f.statuses.some((s) => s.kind === 'barrier')) out.push('Barrier up');
  return out;
}

function skillCostLabel(skill: Commands['skills'][number]): string {
  const costs = [
    skill.ki > 0 ? `${skill.ki} Ki` : '',
    skill.hpCost ? `${Math.round(skill.hpCost * 100)}% HP` : '',
    skill.rageCost ? `${skill.rageCost} Rage` : '',
  ].filter(Boolean);
  return costs.join(' + ') || 'Free';
}

function skillRowHint(skill: Commands['skills'][number]): string {
  const notes = [skill.role];
  if (skill.chargeTurns) notes.push(`Charge ${skill.chargeTurns} turn${skill.chargeTurns === 1 ? '' : 's'}`);
  if (skill.battleLimit && skill.usesRemaining != null) notes.push(`${skill.usesRemaining}/${skill.battleLimit} uses left`);
  return notes.filter(Boolean).join(' · ');
}

export const CommandMenu = memo(function CommandMenu({ b, c }: { b: BattleView; c: Commands }) {
  const ref = useRef<HTMLDivElement>(null);
  const [lvl, setLvl] = useState<Level>({ l: 'root' });
  const [msg, setMsg] = useState<string | null>(null);
  const [info, setInfo] = useState<string>('');
  const [tIdx, setTIdx] = useState(0);
  useEffect(() => {
    setLvl({ l: 'root' });
    setMsg(null);
    setInfo('');
  }, [c.actorUid, b.round]);
  const active = b.phase === 'input' && !b.paused;
  const back = () => {
    setInfo('');
    setLvl((cur) => (cur.l === 'target' ? (cur.p.kind === 'skill' ? { l: 'skills' } : cur.p.kind === 'item' ? { l: 'items' } : cur.p.kind === 'combo' ? { l: 'combos' } : { l: 'root' }) : { l: 'root' }));
  };
  useNav(ref, { active: active && lvl.l !== 'target', onBack: back, focusKey: lvl.l + c.actorUid + b.round });

  const fv = (uid: string) => b.fighters.find((f) => f.uid === uid);
  const targetUids = lvl.l === 'target' ? (lvl.of === 'enemy' ? c.enemyTargets : lvl.of === 'ally' ? c.allyTargets : c.deadAllyTargets) : [];
  const tuid = lvl.l === 'target' ? targetUids[Math.min(tIdx, targetUids.length - 1)] : null;

  const submit = (a: BattleAction) => {
    const r = api.battleSubmit(a);
    if (!r.ok) {
      setMsg(r.reason ?? 'That cannot be done.');
      api.ui('error');
    } else {
      setMsg(null);
      setLvl({ l: 'root' });
    }
  };
  const resolve = (p: Pending, target?: string) => {
    switch (p.kind) {
      case 'attack': return submit({ kind: 'attack', targetUid: target ?? '' });
      case 'skill': return submit({ kind: 'skill', skillId: p.skillId, targetUid: target });
      case 'rage': return submit({ kind: 'rage', targetUid: target });
      case 'combo': return submit({ kind: 'combo', comboId: p.comboId, targetUid: target });
      case 'item': return submit({ kind: 'item', itemId: p.itemId, targetUid: target ?? '' });
    }
  };
  const choose = (p: Pending, of: 'enemy' | 'ally' | 'dead' | 'none') => {
    if (of === 'none') return resolve(p);
    const list = of === 'enemy' ? c.enemyTargets : of === 'ally' ? c.allyTargets : c.deadAllyTargets;
    if (list.length === 0) {
      setMsg('There is nobody to target.');
      return;
    }
    if (of === 'enemy' && list.length === 1) return resolve(p, list[0]);
    setTIdx(0);
    setLvl({ l: 'target', p, of });
  };

  // in-world targeting: the BattleScene reads battle.targetHint and draws the marker; arrows cycle, confirm selects
  useEffect(() => {
    if (lvl.l !== 'target' || !active) {
      setHint(null);
      return;
    }
    setHint(tuid ?? null);
    const n = targetUids.length;
    const pop = input.push((a) => {
      if (a === 'left' || a === 'up') setTIdx((i) => (i - 1 + n) % n);
      else if (a === 'right' || a === 'down') setTIdx((i) => (i + 1) % n);
      else if (a === 'confirm') {
        if (tuid) resolve(lvl.p, tuid);
      } else if (a === 'back') back();
      else if (a === 'tabPrev' || a === 'tabNext' || a === 'menu') return true;
      else return false;
      return true;
    });
    return () => {
      pop();
      setHint(null);
    };
  }, [lvl.l, tuid, active, targetUids.join(',')]);

  const rootRows: { key: CommandKey; label: string; chip?: string; disabled?: boolean; reason?: string; info: string; go: () => void; primary?: boolean }[] = [
    { key: 'attack', label: 'Attack', chip: `+${BASIC_ATTACK_KI_GAIN} Ki`, info: `Basic physical strike. Restores ${BASIC_ATTACK_KI_GAIN} Ki.`, go: () => choose({ kind: 'attack', label: 'Attack', element: 'phys' }, 'enemy') },
    { key: 'skills', label: 'Techniques', chip: String(c.skills.length), info: 'Your four equipped techniques.', go: () => { setInfo(''); setLvl({ l: 'skills' }); } },
    { key: 'defend', label: 'Guard', chip: `+${DEFEND_KI_GAIN} Ki`, info: `Take x${DEFEND_MULT} damage until your next turn and restore ${DEFEND_KI_GAIN} Ki.`, go: () => submit({ kind: 'defend' }) },
    { key: 'items', label: 'Items', chip: String(c.items.reduce((n, i) => n + i.count, 0)), disabled: c.items.length === 0, reason: 'No usable items', info: 'Use a consumable on an ally.', go: () => { setInfo(''); setLvl({ l: 'items' }); } },
    { key: 'combo', label: 'Combos', chip: String(c.combos.filter((x) => x.ok).length), disabled: c.combos.length === 0, reason: 'No combos for this fighter', info: 'Team attacks with a partner.', go: () => { setInfo(''); setLvl({ l: 'combos' }); } },
    { key: 'rage', label: 'Rage Art', chip: '100 Rage', disabled: !c.rage.ok, reason: c.rage.reason, info: `${c.rage.name}: ${c.rage.desc}`, go: () => choose({ kind: 'rage', label: c.rage.name, element: 'phys' }, c.rage.target === 'enemy' ? 'enemy' : 'none') },
    { key: 'sparking', label: 'Sparking', chip: `${SPARKING_COST} Rage`, disabled: !c.sparking.ok, reason: c.sparking.reason, info: `${SPARKING_TURNS} turns of ATK x${SPARKING_ATK}, half Ki costs and slightly less damage taken.`, go: () => submit({ kind: 'sparking' }) },
    { key: 'form', label: 'Form', disabled: c.forms.length === 0, reason: 'No forms', info: 'Transform (costs your turn, drains Ki each turn).', go: () => { setInfo(''); setLvl({ l: 'forms' }); } },
    { key: 'flee', label: 'Flee', disabled: !c.flee.ok, reason: c.flee.reason, info: 'Try to escape the battle.', go: () => submit({ kind: 'flee' }) },
  ];
  if (c.finisher.visible) rootRows.splice(5, 0, { key: 'finisher', label: 'Finisher', disabled: !c.finisher.ok, reason: c.finisher.reason, primary: true, info: 'Father–Son Kamehameha. End this.', go: () => submit({ kind: 'finisher' }) });

  const title =
    lvl.l === 'root' ? heroShortName(c.actorName) : lvl.l === 'target' ? lvl.p.label : lvl.l === 'skills' ? 'Techniques' : lvl.l === 'items' ? 'Items' : lvl.l === 'combos' ? 'Combos' : 'Form';
  const tf = tuid ? fv(tuid) : undefined;

  return (
    <div className={cx('command-menu', !active && 'inactive')} ref={ref} role="menu" aria-label="Battle commands">
      <div className="cmd-head"><span className="cmd-title">{title}</span>{lvl.l !== 'root' && <button type="button" className="link-btn cmd-back" onClick={back} aria-label="Back">Back <Key>X</Key></button>}</div>
      <div className="cmd-list">
        {lvl.l === 'root' && rootRows.map((r, i) => (
          <Row key={r.key} icon={iconForCommand(r.key)} label={r.label} chip={r.chip} disabled={r.disabled} reason={r.reason} tooltip={r.info} onClick={r.go} primary={r.primary} autofocus={i === 0} onHover={() => setInfo(r.disabled && r.reason ? r.reason : r.info)} />
        ))}
        {lvl.l === 'skills' && (c.skills.length === 0 ? <p className="hint pad">No techniques equipped.</p> : c.skills.map((s, i) => (
          <Row key={s.id} icon={iconForSkill(s.id)} label={s.name} sub={skillRowHint(s)} disabled={!s.ok} reason={s.reason} autofocus={i === 0}
            chip={skillCostLabel(s)} tooltip={s.ok ? `${s.desc} ${s.tradeoff}` : s.reason} onHover={() => setInfo(s.ok ? `${s.desc} ${s.tradeoff}` : (s.reason ?? ''))}
            onClick={() => choose({ kind: 'skill', skillId: s.id, label: s.name, element: SKILLS[s.id]?.element ?? 'phys' }, s.target === 'none' ? 'none' : s.target === 'enemy' ? 'enemy' : 'ally')} />
        )))}
        {lvl.l === 'items' && c.items.map((it, i) => (
          <Row key={it.id} icon={iconForItem(it.id)} label={it.name} chip={`×${it.count}`} autofocus={i === 0} onHover={() => setInfo(it.desc)}
            onClick={() => choose({ kind: 'item', itemId: it.id, label: it.name, element: 'phys' }, it.revive ? 'dead' : 'ally')} />
        ))}
        {lvl.l === 'combos' && c.combos.map((cb, i) => (
          <Row key={cb.id} icon={iconForCommand('combo')} label={cb.name} chip={`${cb.kiEach} Ki each`} disabled={!cb.ok} reason={cb.reason} autofocus={i === 0} onHover={() => setInfo(cb.ok ? `${cb.desc} Costs ${cb.kiEach} Ki for each partner.` : (cb.reason ?? ''))}
            onClick={() => choose({ kind: 'combo', comboId: cb.id, label: cb.name, element: 'phys' }, cb.target === 'enemy' ? 'enemy' : 'none')} />
        ))}
        {lvl.l === 'forms' && c.forms.map((f, i) => (
          <Row key={f.form} icon={iconForForm(f.form)} label={f.form === 'base' ? 'Power down' : f.name} disabled={!f.ok} reason={f.reason} autofocus={i === 0} onHover={() => setInfo(f.note)} onClick={() => submit({ kind: 'form', form: f.form })} />
        ))}
        {lvl.l === 'target' && targetUids.map((uid, i) => {
          const f = fv(uid);
          if (!f) return null;
          return (
            <button key={uid} type="button" className={cx('target-chip', i === Math.min(tIdx, targetUids.length - 1) && 'on')} onMouseEnter={() => setTIdx(i)} onClick={() => resolve(lvl.p, uid)} aria-label={`${f.name}, ${f.hp} of ${f.maxHp} HP`} aria-pressed={i === tIdx}>
              <span className="tc-name">{f.name}</span>
              <span className="tc-hp"><Bar kind="hp" value={f.hp} max={f.maxHp} label={`${f.hp}/${f.maxHp}`} /></span>
            </button>
          );
        })}
      </div>
      {lvl.l === 'target' && tf && (
        <div className="target-detail">
          <StatusChips f={tf} />
          {(lvl.p.element === 'ki' || tf.statuses.length > 0) && weakNotes(tf, lvl.p.element).map((n) => <div key={n} className="weak-note">{n}</div>)}
        </div>
      )}
      <div className="cmd-foot">
        {msg ? <span className="warn">{msg}</span> : <span className="cmd-info">{info || (lvl.l === 'target' ? 'Choose a target.' : lvl.l === 'root' ? rootRows[0].info : 'Choose a command.')}</span>}
      </div>
    </div>
  );
});
