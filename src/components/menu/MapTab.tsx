import { usePick } from '../../app/store';
import { MAPS, TRAVEL_DESTINATIONS } from '../../data/maps';
import { evalCond } from '../../systems/cond';
import type { GameState } from '../../systems/gameState';
import { Key, Panel } from '../ui';
import { MapLegend, WorldMapDiagram } from '../WorldMap';

export function MapTab({ game }: { game: GameState }) {
  const { worldMap } = usePick('worldMap');
  const map = MAPS[game.mapId];
  const stops = TRAVEL_DESTINATIONS.filter((d) => evalCond(game, d.when));
  return (
    <div className="map-tab">
      <Panel title={map.name} className="map-tab-main">
        <WorldMapDiagram map={map} game={game} position={worldMap} className="large-map" />
        <MapLegend />
      </Panel>
      <Panel title="Capsule Flyer stops">
        {stops.length === 0 && <p className="hint">Stops open up as the story moves on.</p>}
        {stops.map((d) => <p className="map-stop" key={d.map}><b>{d.label}</b><small>{d.hint}</small></p>)}
        <p className="hint">Use a flyer to travel. <Key>N</Key> shows the local map while you explore.</p>
      </Panel>
    </div>
  );
}
