import { useState } from 'react';
import { api } from '../../app/store';
import { ITEMS } from '../../data/items';
import { maxStats, type GameState } from '../../systems/gameState';
import { heroName, iconForItem } from '../helpers';
import { Btn, RefIcon, cx } from '../ui';

export function ItemsTab({ game }: { game: GameState }) {
  const ids = Object.keys(game.inventory).filter((id) => ITEMS[id]);
  const groups: [string, string[]][] = [
    ['Consumables', ids.filter((i) => ITEMS[i].kind === 'consumable')],
    ['Accessories', ids.filter((i) => ITEMS[i].kind === 'accessory')],
    ['Key items', ids.filter((i) => ITEMS[i].kind === 'key')],
  ];
  const [using, setUsing] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  return (
    <div className="two-col tall">
      <div className="list scroll">
        <p className="zeni pad">Zeni <b>{game.zeni.toLocaleString()}</b></p>
        {ids.length === 0 && <p className="hint pad">Your pack is empty.</p>}
        {groups.map(([name, list]) => list.length > 0 && (
          <div key={name}>
            <h3 className="pad">{name}</h3>
            {list.map((id) => (
              <button type="button" data-nav="" key={id} className={cx('list-btn', using === id && 'selected')} onClick={() => { setUsing(ITEMS[id].kind === 'consumable' && ITEMS[id].field ? id : null); setMsg(ITEMS[id].desc + (ITEMS[id].kind === 'consumable' && !ITEMS[id].field ? ' (battle only)' : '')); }}>
                <RefIcon r={iconForItem(id)} alt={ITEMS[id].name} size="sm" />
                <span className="grow">{ITEMS[id].name}<small>{ITEMS[id].desc}</small></span>
                <span className="owned">×{game.inventory[id]}</span>
              </button>
            ))}
          </div>
        ))}
      </div>
      <div className="detail">
        {using ? (
          <>
            <h3>Use {ITEMS[using].name} on…</h3>
            {game.joined.map((h) => {
              const m = maxStats(game, h);
              const r = game.roster[h];
              return (
                <Btn key={h} className="list-btn" onClick={() => {
                  const res = api.useItem(using, h);
                  setMsg(res.ok ? `${ITEMS[using].name} used on ${heroName(h)}.` : (res.reason ?? 'No effect.'));
                  api.ui(res.ok ? 'confirm' : 'error');
                  if (res.ok && (game.inventory[using] ?? 0) <= 1) setUsing(null);
                }}>
                  <span className="grow">{heroName(h)}{r.hp <= 0 ? ' (down)' : ''}</span>
                  <small>HP {r.hp}/{m.hp} · Ki {r.ki}/{m.ki}</small>
                </Btn>
              );
            })}
            <Btn small onClick={() => setUsing(null)}>Cancel</Btn>
          </>
        ) : (
          <p className="hint">Select a consumable to use it on a fighter. Accessories are equipped in the Equipment tab; key items are story objects.</p>
        )}
        {msg && <p className="notice" role="status">{msg}</p>}
      </div>
    </div>
  );
}
