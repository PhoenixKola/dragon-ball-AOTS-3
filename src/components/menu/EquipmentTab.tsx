import { useState } from 'react';
import { api } from '../../app/store';
import { ITEMS } from '../../data/items';
import { computeHeroStats } from '../../engine/combat/fighters';
import { TP_CAP_PER_STAT, TP_STEP, type GameState } from '../../systems/gameState';
import { TRAIN_STATS, type TrainStat } from '../../systems/progression';
import type { HeroId } from '../../types';
import { iconForItem } from '../helpers';
import { modText } from '../shop';
import { Btn, Panel, RefIcon, useConfirm } from '../ui';

const STAT_LABEL: Record<TrainStat, string> = { hp: 'HP', ki: 'Ki', atk: 'ATK', def: 'DEF', spd: 'SPD' };

export function EquipmentTab({ game, hero }: { game: GameState; hero: HeroId }) {
  const r = game.roster[hero];
  const kami = hero === 'piccolo' && !!game.flags.piccolo_kami_merged;
  const cur = computeHeroStats(hero, r.level, kami, r.accessories, r.trained);
  const [msg, setMsg] = useState<string | null>(null);
  const [confirmNode, ask] = useConfirm();
  const owned = Object.keys(game.inventory).filter((i) => ITEMS[i]?.kind === 'accessory');
  const deltas = (id: string, slot: number) => {
    const acc = [...r.accessories];
    acc[slot] = id;
    const n = computeHeroStats(hero, r.level, kami, acc.filter(Boolean), r.trained);
    return TRAIN_STATS.map((st) => ({ st, by: n[st] - cur[st] })).filter((x) => x.by !== 0);
  };
  return (
    <div className="two-col">
      {confirmNode}
      <Panel title="Accessories">
        {[0, 1].map((slot) => {
          const id = r.accessories[slot];
          return (
            <div className="party-slot" key={slot}>
              <RefIcon r={id ? iconForItem(id) : { url: null, glyph: 'charm' }} alt={id ? ITEMS[id].name : 'Empty'} size="sm" />
              <span className="grow"><b>{id ? ITEMS[id].name : 'Empty'}</b><small>{id ? modText(id) : `Slot ${slot + 1}`}</small></span>
              {id && <Btn small onClick={() => { const x = api.equip(hero, slot, null); setMsg(x.ok ? 'Unequipped.' : (x.reason ?? '')); }}>Unequip</Btn>}
            </div>
          );
        })}
        <h3>In your pack</h3>
        {owned.length === 0 && <p className="hint">No spare accessories. Buy some at Capsule Corp or find them in quests.</p>}
        {owned.map((id) => (
          <div className="equip-row" key={id}>
            <div className="row"><RefIcon r={iconForItem(id)} alt={ITEMS[id].name} size="sm" /><b className="grow">{ITEMS[id].name}</b><span className="owned">×{game.inventory[id]}</span></div>
            <small>{ITEMS[id].desc}</small>
            {[0, 1].map((slot) => (
              <Btn key={slot} small className="equip-btn" onClick={() => { const x = api.equip(hero, slot, id); setMsg(x.ok ? `${ITEMS[id].name} equipped.` : (x.reason ?? '')); api.ui(x.ok ? 'confirm' : 'error'); }}>
                <span>Slot {slot + 1}</span>
                {deltas(id, slot).map(({ st, by }) => <em key={st} className={by > 0 ? 'up' : 'down'}>{STAT_LABEL[st]} {by > 0 ? '+' : ''}{by}</em>)}
              </Btn>
            ))}
          </div>
        ))}
        {msg && <p className="notice" role="status">{msg}</p>}
      </Panel>
      <Panel title={`Training: ${r.tp} point${r.tp === 1 ? '' : 's'} free`} right={<Btn small onClick={async () => { if (await ask('Refund all training?', 'All spent Training Points return to the pool.', 'Refund')) setMsg(`Refunded ${api.refundTraining(hero)} points.`); }}>Refund all</Btn>}>
        {TRAIN_STATS.map((st) => {
          const used = r.trained[st];
          const next = computeHeroStats(hero, r.level, kami, r.accessories, { ...r.trained, [st]: used + 1 });
          const full = used >= TP_CAP_PER_STAT;
          return (
            <div className="train-row" key={st}>
              <b>{STAT_LABEL[st]}</b>
              <span className="grow">{cur[st]} <small>(+{Math.round(used * TP_STEP[st])} trained)</small></span>
              <small>{full ? 'MAX' : `→ ${next[st]}`}</small>
              <Btn small disabled={r.tp < 1 || full} reason={full ? 'Training cap reached' : 'No Training Points'} onClick={() => { const x = api.train(hero, st); setMsg(x.ok ? `${STAT_LABEL[st]} trained.` : (x.reason ?? '')); }}>+1</Btn>
            </div>
          );
        })}
        <p className="hint">You earn 1 Training Point per level. Each stat can be trained {TP_CAP_PER_STAT} times; refunding is free.</p>
      </Panel>
    </div>
  );
}
