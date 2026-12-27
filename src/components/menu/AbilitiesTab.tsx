import { useEffect, useState } from 'react';
import { api } from '../../app/store';
import { SKILLS, skillsOf } from '../../data/skills';
import type { GameState } from '../../systems/gameState';
import type { HeroId } from '../../types';
import { TARGET_TEXT, iconForSkill, skillNote } from '../helpers';
import { Btn, Panel, RefIcon, cx } from '../ui';

export function AbilitiesTab({ game, hero }: { game: GameState; hero: HeroId }) {
  const r = game.roster[hero];
  const skills = skillsOf(hero);
  const [sel, setSel] = useState<string>(skills[0].id);
  const [msg, setMsg] = useState<string | null>(null);
  useEffect(() => {
    setSel(skillsOf(hero)[0].id);
    setMsg(null);
  }, [hero]);
  const s = SKILLS[sel] ?? skills[0];
  const note = skillNote(game, hero, s);
  const equip = (slot: number) => {
    const res = api.setLoadout(hero, slot, s.id);
    setMsg(res.ok ? `${s.name} equipped in slot ${slot + 1}.` : (res.reason ?? 'Cannot equip.'));
    api.ui(res.ok ? 'confirm' : 'error');
  };
  const unequip = (slot: number) => {
    const res = api.setLoadout(hero, slot, null);
    setMsg(res.ok ? `Slot ${slot + 1} cleared.` : (res.reason ?? ''));
  };
  return (
    <div className="abilities">
      <Panel title="Battle loadout">
        <div className="loadout">
          {[0, 1, 2, 3].map((i) => {
            const id = r.loadout[i];
            const sk = id ? SKILLS[id] : null;
            return (
              <div className="slot-card" key={i}>
                <small>Slot {i + 1}</small>
                {sk ? (
                  <>
                    <RefIcon r={iconForSkill(sk.id)} alt={sk.name} />
                    <b>{sk.name}</b>
                    <span>{sk.ki} Ki</span>
                    <Btn small onClick={() => unequip(i)}>Unequip</Btn>
                  </>
                ) : (
                  <span className="hint">Empty</span>
                )}
              </div>
            );
          })}
        </div>
        {msg && <p className="notice" role="status">{msg}</p>}
      </Panel>
      <div className="two-col tall">
        <div className="list scroll" role="listbox" aria-label="Techniques">
          {skills.map((k) => {
            const n = skillNote(game, hero, k);
            const equipped = r.loadout.indexOf(k.id);
            return (
              <button type="button" data-nav="" role="option" aria-selected={sel === k.id} key={k.id} className={cx('list-btn', sel === k.id && 'selected', n.locked && 'locked')} onClick={() => setSel(k.id)}>
                <RefIcon r={iconForSkill(k.id)} alt={k.name} size="sm" />
                <span className="grow">{k.name}<small>{n.locked ? n.reason : (n.note ?? k.role)}</small></span>
                {equipped >= 0 && <span className="badge">S{equipped + 1}</span>}
              </button>
            );
          })}
        </div>
        <div className="detail">
          <h3><RefIcon r={iconForSkill(s.id)} alt={s.name} /> {s.name}</h3>
          <p>{s.desc}</p>
          {note.locked ? <p className="warn">{note.reason}</p> : note.note && <p className="hint">{note.note}</p>}
          {!note.locked && (
            <div className="row">
              <span>Equip to</span>
              {[0, 1, 2, 3].map((i) => <Btn key={i} small pressed={r.loadout[i] === s.id} title={`Slot ${i + 1}`} onClick={() => equip(i)}>{i + 1}</Btn>)}
            </div>
          )}
          <table className="table">
            <tbody>
              <tr><th>Cost</th><td>{s.ki} Ki{s.hpCost ? ` + ${Math.round(s.hpCost * 100)}% HP` : ''}{s.rageCost ? ` + ${s.rageCost} Rage` : ''}</td></tr>
              <tr><th>Target</th><td>{TARGET_TEXT[s.target]}</td></tr>
              <tr><th>Type</th><td>{s.element === 'ki' ? 'Ki (absorbable)' : 'Physical'} · {s.role}</td></tr>
              <tr><th>Trade-off</th><td>{s.tradeoff}</td></tr>
              {s.chargeTurns ? <tr><th>Timing</th><td>Charges {s.chargeTurns} turn{s.chargeTurns > 1 ? 's' : ''} first</td></tr> : null}
              {s.battleLimit ? <tr><th>Limit</th><td>{s.battleLimit} per battle</td></tr> : null}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
