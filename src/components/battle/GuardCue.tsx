import { api, useSelect, type FighterView, type GuardCue as Cue } from '../../app/store';
import { heroShortName } from '../helpers';
import { Key, cx } from '../ui';

const clamp01 = (n: number) => Math.max(0, Math.min(1, n));
const pct = (n: number) => `${n * 100}%`;

/** The only part of the HUD that follows the battle clock, so the rest stays still while the ring closes. */
export function GuardCue({ cue: g, fighters }: { cue: Cue; fighters: FighterView[] }) {
  const clock = useSelect((s) => s.battle?.battleClock ?? 0);
  const reduced = useSelect((s) => s.settings.reducedMotion);
  const span = Math.max(1, g.closeAt - g.openAt);
  const off = Math.abs(clock - g.impactAt);
  const impact = (g.impactAt - g.openAt) / span;
  const good = g.goodMs / span;
  const perfect = g.perfectMs / span;
  const approach = clamp01((g.impactAt - clock) / Math.max(1, g.impactAt - g.openAt));
  const target = fighters.find((f) => f.uid === g.targetUid);
  const heroes = fighters.filter((f) => f.team === 'ally' && f.isHero && !f.isProtectee);
  return (
    <div className={cx('guard-cue', off <= g.goodMs && 'now', off <= g.perfectMs && 'perfect')} role="alert" aria-live="assertive">
      <div className="guard-main">
        {!reduced && (
          <div className="ring-wrap" aria-hidden="true">
            <div className="ring ring-target" />
            <div className="ring ring-close" style={{ transform: `scale(${1 + approach * 1.3})` }} />
            <b>{g.slot}</b>
          </div>
        )}
        <div className="guard-text">
          <p className="guard-title">Guard with <Key>{g.slot}</Key></p>
          <p className="guard-sub">{g.label} on {target ? heroShortName(target.name) : 'your fighter'}{g.hits > 1 ? `, hit ${g.hitIndex + 1} of ${g.hits}` : ''}</p>
          <div className="timeline" aria-hidden="true">
            <div className="tl-good" style={{ left: pct(clamp01(impact - good)), right: pct(1 - clamp01(impact + good)) }} />
            <div className="tl-perfect" style={{ left: pct(clamp01(impact - perfect)), right: pct(1 - clamp01(impact + perfect)) }} />
            <div className="tl-marker" style={{ left: pct(clamp01((clock - g.openAt) / span)) }} />
          </div>
        </div>
      </div>
      <div className="guard-buttons">
        {heroes.map((f, i) => (
          <button key={f.uid} type="button" className={cx('guard-btn', f.uid === g.targetUid && 'is-target')} aria-label={`Guard ${f.name} (key ${i + 1})`} onClick={() => api.battleGuard(i + 1)}>
            <Key>{i + 1}</Key> {heroShortName(f.name)}
          </button>
        ))}
      </div>
    </div>
  );
}
