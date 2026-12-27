import { memo } from 'react';
import type { FighterView } from '../../app/store';
import { FORMS, HEROES } from '../../data/heroes';
import type { FormId, HeroId } from '../../types';
import { STATUS_INFO, heroShortName, iconForStatus, isBadStatus } from '../helpers';
import { Bar, Portrait, RefIcon, cx } from '../ui';

const FORM_TAG: Partial<Record<FormId, string>> = { ssj: 'SSJ', ascended: 'ASC', ultra: 'USSJ', ssj2: 'SSJ2' };

/** Icon plus short text, so a status is never told by colour alone. */
export function StatusChips({ f }: { f: FighterView }) {
  return (
    <span className="chips">
      {f.sparking > 0 && (
        <span className="chip chip-good" title={`${STATUS_INFO.sparking.label}: ${STATUS_INFO.sparking.desc} (${f.sparking} turns)`}>
          <RefIcon r={iconForStatus('sparking')} alt="" size="xs" />SPRK {f.sparking}
        </span>
      )}
      {f.charging && <span className="chip chip-warn" title="Charging a technique. It fires next turn.">CHRG</span>}
      {f.statuses.map((s) => {
        const info = STATUS_INFO[s.kind];
        return (
          <span key={s.kind} className={cx('chip', isBadStatus(s.kind) ? 'chip-bad' : 'chip-good')} title={`${info.label}: ${info.desc}${s.turns < 90 ? ` (${s.turns} turn${s.turns === 1 ? '' : 's'})` : ''}`}>
            <RefIcon r={iconForStatus(s.kind)} alt="" size="xs" />{info.short}
          </span>
        );
      })}
    </span>
  );
}

export const AllyPanel = memo(function AllyPanel({ f, current, slot, targeted }: { f: FighterView; current: boolean; slot: number; targeted: boolean }) {
  const color = HEROES[f.defId as HeroId]?.color;
  return (
    <div className={cx('ally-panel', current && 'is-current', targeted && 'is-target', !f.alive && 'is-down')} style={{ '--accent': color }} aria-label={`${f.name}${current ? ' (acting)' : ''}`}>
      <Portrait actor={f.actor} name={f.name} color={color} size="sm" />
      <div className="ally-stats">
        <div className="ally-head">
          <b>{heroShortName(f.name)}</b>
          <small>Lv {f.level}</small>
          {FORM_TAG[f.form] && <span className="badge" title={FORMS[f.form].name}>{FORM_TAG[f.form]}</span>}
          <kbd className="key" title={`Guard key ${slot}`}>{slot}</kbd>
        </div>
        <Bar kind="hp" value={f.hp} max={f.maxHp} label={f.alive ? `${f.hp}/${f.maxHp}` : 'Down'} />
        <div className="mini-bars">
          <Bar kind="ki" value={f.ki} max={f.maxKi} label={`Ki ${f.ki}`} />
          {!f.guest && <Bar kind="rage" value={f.rage} max={100} label={f.rage >= 100 ? 'Rage!' : `${Math.floor(f.rage)}`} />}
        </div>
        <StatusChips f={f} />
      </div>
    </div>
  );
});

export const EnemyPlate = memo(function EnemyPlate({ f, current, targeted }: { f: FighterView; current: boolean; targeted: boolean }) {
  return (
    <div className={cx('enemy-plate', f.boss && 'boss', f.isProtectee && 'protectee', current && 'is-current', targeted && 'is-target', !f.alive && 'is-down')}>
      <div className="enemy-name"><b>{f.name}</b>{f.isProtectee ? <span className="badge">Protect</span> : f.boss && <span className="badge">Boss</span>}</div>
      <Bar kind={f.boss ? 'boss' : 'hp'} value={f.hp} max={f.maxHp} label={f.isProtectee ? `${f.hp}` : `${Math.max(0, Math.round((f.hp / f.maxHp) * 100))}%`} />
      <StatusChips f={f} />
    </div>
  );
});

export const TurnOrder = memo(function TurnOrder({ order, currentUid }: { order: FighterView[]; currentUid: string | null }) {
  return (
    <ol className="turn-order" aria-label="Turn order">
      {order.slice(0, 9).map((f) => (
        <li key={f.uid} className={cx('turn-chip', f.team, f.uid === currentUid && 'current')} title={f.name}>
          <Portrait actor={f.actor} name={f.name} size="xs" />
          {f.uid === currentUid && <span>{heroShortName(f.name)}</span>}
        </li>
      ))}
    </ol>
  );
});
