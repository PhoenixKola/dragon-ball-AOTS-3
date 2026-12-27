import { api, usePick, useSelect } from '../app/store';
import { HEROES } from '../data/heroes';
import { MAPS } from '../data/maps';
import { heroActorId } from '../engine/assets';
import { maxStats, type GameState } from '../systems/gameState';
import type { HeroId } from '../types';
import { heroShortName } from './helpers';
import { Bar, Btn, Key, Portrait } from './ui';
import { MapLegend, WorldMapDiagram } from './WorldMap';

function PartyMember({ game, hero }: { game: GameState; hero: HeroId }) {
  const r = game.roster[hero];
  const m = maxStats(game, hero);
  return (
    <div className="hud-hero" style={{ '--accent': HEROES[hero].color }}>
      <Portrait actor={heroActorId(hero, 'base', game.flags)} name={HEROES[hero].name} color={HEROES[hero].color} size="sm" />
      <div className="grow">
        <p><b>{heroShortName(HEROES[hero].name)}</b><small>Lv {r.level}</small></p>
        <Bar kind="hp" value={r.hp} max={m.hp} label={`${r.hp}`} />
        <Bar kind="ki" value={r.ki} max={m.ki} label={`${r.ki}`} />
      </div>
    </div>
  );
}

function Minimap() {
  const { worldMap, game, hudMap } = usePick('worldMap', 'game', 'hudMap');
  const map = worldMap && MAPS[worldMap.mapId];
  if (!map || !game) return null;
  return (
    <section className="minimap-card" aria-label="Local map">
      <h2>{hudMap}</h2>
      <WorldMapDiagram map={map} game={game} position={worldMap} className="minimap-diagram" compact />
      <MapLegend compact />
    </section>
  );
}

export function WorldHUD() {
  const { game, hudMap, hudObjective, minimapOpen, prompt } = usePick('game', 'hudMap', 'hudObjective', 'minimapOpen', 'prompt');
  const visible = useSelect((s) => s.screen === 'world' && !s.overlay && !s.loading && !s.scriptActive);
  if (!game || !visible) return null;
  return (
    <div className="world-hud">
      <section className="hud-objective" aria-label="Objective">
        <h2>{hudMap}</h2>
        <p>{hudObjective.text}</p>
        {hudObjective.where && <small>{hudObjective.where}</small>}
      </section>
      <div className="hud-party" aria-label="Party">
        {game.party.map((h) => <PartyMember key={h} game={game} hero={h} />)}
      </div>
      <div className="hud-tools">
        <div className="row">
          <Btn small pressed={minimapOpen} onClick={() => api.toggleMinimap()}>Map <Key>N</Key></Btn>
          <Btn small onClick={() => api.openMenu()}>Menu <Key>Tab</Key></Btn>
        </div>
        {minimapOpen && <Minimap />}
      </div>
      {prompt && <p className="prompt" role="status"><Key>{prompt.split(': ')[0]}</Key> {prompt.split(': ').slice(1).join(': ')}</p>}
    </div>
  );
}
