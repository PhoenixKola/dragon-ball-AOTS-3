import { useState } from 'react';
import { api } from '../../app/store';
import { HEROES } from '../../data/heroes';
import { heroActorId } from '../../engine/assets';
import { maxStats, type GameState } from '../../systems/gameState';
import type { HeroId } from '../../types';
import { heroName } from '../helpers';
import { Bar, Btn, Panel, Portrait, cx } from '../ui';

function awayReason(g: GameState, h: HeroId): string {
  if (h === 'goku' && g.flags.goku_sacrifice) return 'Gone from Earth';
  if (h === 'goku' && g.flags.goku_sick && !g.flags.goku_recovered) return 'Recovering from the heart virus';
  if (h === 'trunks') return g.flags.credits_seen ? 'Home, in his own time' : 'Back in his own time';
  return 'Busy elsewhere';
}

export function PartyTab({ game }: { game: GameState }) {
  const [msg, setMsg] = useState<string | null>(null);
  const apply = (list: HeroId[]) => {
    const r = api.setParty(list);
    setMsg(r.ok ? null : (r.reason ?? 'The party cannot change right now.'));
    api.ui(r.ok ? 'confirm' : 'error');
  };
  return (
    <div className="party-tab">
      <div className="party-active">
        {[0, 1, 2].map((i) => {
          const h = game.party[i];
          if (!h) return <div className="party-card is-empty" key={i}><p>Open slot</p></div>;
          const r = game.roster[h];
          const m = maxStats(game, h);
          return (
            <div className="party-card" key={h} style={{ '--accent': HEROES[h].color }}>
              <Portrait actor={heroActorId(h, 'base', game.flags)} name={heroName(h)} color={HEROES[h].color} size="lg" />
              <h3>{heroName(h)}</h3>
              <small>{i === 0 ? 'Leader, ' : ''}Lv {r.level}</small>
              <Bar kind="hp" value={r.hp} max={m.hp} label={`HP ${r.hp}/${m.hp}`} />
              <Bar kind="ki" value={r.ki} max={m.ki} label={`Ki ${r.ki}/${m.ki}`} />
              <div className="row">
                {i > 0 && <Btn small onClick={() => apply([h, ...game.party.filter((x) => x !== h)])}>Make leader</Btn>}
                <Btn small disabled={game.party.length <= 1} reason="A party needs at least one fighter" onClick={() => apply(game.party.filter((x) => x !== h))}>Remove</Btn>
              </div>
            </div>
          );
        })}
      </div>
      {msg && <p className="warn" role="status">{msg}</p>}
      <Panel title="Roster">
        <div className="roster">
          {game.joined.map((h) => {
            const away = game.away.includes(h) && !game.flags.postgame_unlocked;
            const inParty = game.party.includes(h);
            const note = away ? awayReason(game, h) : HEROES[h].role;
            return (
              <div className={cx('roster-row', away && 'locked')} key={h}>
                <Portrait actor={heroActorId(h, 'base', game.flags)} name={heroName(h)} color={HEROES[h].color} size="sm" />
                <p className="grow"><b>{heroName(h)}</b> Lv {game.roster[h].level}<small>{note}</small></p>
                <Btn small disabled={away || inParty || game.party.length >= 3} reason={away ? note : inParty ? 'Already in the party' : 'The party is full. Remove someone first.'} onClick={() => apply([...game.party, h])}>{inParty ? 'In party' : 'Add'}</Btn>
              </div>
            );
          })}
        </div>
        <p className="hint">Some story fights choose the fighters for you. Everyone who has joined earns XP; reserves earn 70%.</p>
      </Panel>
    </div>
  );
}
