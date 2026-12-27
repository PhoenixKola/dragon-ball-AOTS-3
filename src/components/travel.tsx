import { api, usePick } from '../app/store';
import { iconForMap } from './helpers';
import { Btn, RefIcon, Shell } from './ui';

export function TravelOverlay() {
  const { travel, game } = usePick('travel', 'game');
  if (!travel) return null;
  return (
    <Shell title="Capsule Flyer" onClose={() => api.chooseTravel(null)} closeLabel="Stay here">
      <div className="destinations">
        {travel.options.map((o, i) => (
          <Btn key={o.map} className="destination" onClick={() => api.chooseTravel(i)} autofocus={i === 0}>
            <RefIcon r={iconForMap()} alt="" size="sm" />
            <span className="grow"><b>{o.label}</b><small>{o.map === game?.mapId ? 'You are here' : o.hint}</small></span>
          </Btn>
        ))}
      </div>
    </Shell>
  );
}
