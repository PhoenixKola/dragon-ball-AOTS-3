import { FORMS, HEROES, HERO_FORMS, xpForLevel } from '../../data/heroes';
import { ITEMS } from '../../data/items';
import { heroActorId } from '../../engine/assets';
import { computeHeroStats } from '../../engine/combat/fighters';
import { SPARKING_ATK, SPARKING_COST, SPARKING_TURNS } from '../../engine/combat/formulas';
import { formsUnlocked, maxStats, type GameState } from '../../systems/gameState';
import type { HeroId } from '../../types';
import { iconForForm, iconForItem } from '../helpers';
import { modText } from '../shop';
import { Bar, Panel, Portrait, RefIcon, cx } from '../ui';

export function StatusTab({ game, hero }: { game: GameState; hero: HeroId }) {
  const r = game.roster[hero];
  const def = HEROES[hero];
  const kami = hero === 'piccolo' && !!game.flags.piccolo_kami_merged;
  const stats = computeHeroStats(hero, r.level, kami, r.accessories, r.trained);
  const max = maxStats(game, hero);
  const unlocked = formsUnlocked(game, hero);
  const need = xpForLevel(r.level);
  return (
    <div className="status-tab">
      <section className="hero-card" style={{ '--accent': def.color }}>
        <Portrait actor={heroActorId(hero, 'base', game.flags)} name={def.name} color={def.color} size="xl" />
        <div className="hero-id">
          <h2>{def.name}</h2>
          <p>{def.title}</p>
          <small>{def.role}</small>
        </div>
        <p className="hero-level"><small>Level</small>{r.level}</p>
        <div className="hero-bars">
          <Bar kind="hp" value={r.hp} max={max.hp} label={`HP ${r.hp}/${max.hp}`} />
          <Bar kind="ki" value={r.ki} max={max.ki} label={`Ki ${r.ki}/${max.ki}`} />
          <Bar kind="xp" value={r.xp} max={need} label={`XP ${r.xp}/${need}`} />
        </div>
        <dl className="stat-line">
          <div><dt>ATK</dt><dd>{stats.atk}</dd></div>
          <div><dt>DEF</dt><dd>{stats.def}</dd></div>
          <div><dt>SPD</dt><dd>{stats.spd}</dd></div>
          <div><dt>Training</dt><dd>{r.tp}</dd></div>
        </dl>
      </section>
      <div className="two-col">
        <Panel title={`Rage Art: ${def.rageArt.name}`}>
          <p>{def.rageArt.desc}</p>
          <p className="hint">Needs 100 Rage. Sparking costs {SPARKING_COST}: {SPARKING_TURNS} turns of ATK x{SPARKING_ATK} and half Ki costs.</p>
          <h3>Accessories</h3>
          {r.accessories.length === 0 && <p className="hint">Nothing equipped.</p>}
          {r.accessories.map((a) => ITEMS[a] && <p className="row" key={a}><RefIcon r={iconForItem(a)} alt="" size="sm" /><b>{ITEMS[a].name}</b><small>{modText(a)}</small></p>)}
        </Panel>
        <Panel title="Forms">
          {kami && <p>Merged with Kami: every stat is permanently higher.</p>}
          {HERO_FORMS[hero].length === 0 && !kami && <p className="hint">{def.name} fights on technique alone.</p>}
          {HERO_FORMS[hero].map(({ form }) => {
            const ok = unlocked.includes(form);
            const secret = !ok && form === 'ssj2';
            return (
              <div className={cx('form-row', !ok && 'locked')} key={form}>
                <RefIcon r={iconForForm(form)} alt="" size="sm" />
                <p className="grow"><b>{secret ? '???' : FORMS[form].name}</b><small>{ok ? FORMS[form].note : secret ? 'Something sleeps inside.' : 'The story will unlock this.'}</small></p>
              </div>
            );
          })}
        </Panel>
      </div>
    </div>
  );
}
