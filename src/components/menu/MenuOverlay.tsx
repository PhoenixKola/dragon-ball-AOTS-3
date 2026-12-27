import { useRef, useState } from 'react';
import { api, usePick } from '../../app/store';
import { HEROES } from '../../data/heroes';
import { heroActorId } from '../../engine/assets';
import type { GameState } from '../../systems/gameState';
import type { HeroId } from '../../types';
import { heroShortName } from '../helpers';
import { OptionsPanel } from '../options';
import { SaveLoadPanel } from '../saves';
import { Btn, Key, Portrait, cx, fmtTime, useConfirm, useNav } from '../ui';
import { AbilitiesTab } from './AbilitiesTab';
import { EquipmentTab } from './EquipmentTab';
import { ItemsTab } from './ItemsTab';
import { JournalTab } from './JournalTab';
import { MapTab } from './MapTab';
import { PartyTab } from './PartyTab';
import { StatusTab } from './StatusTab';

const TABS = ['Status', 'Party', 'Abilities', 'Items', 'Equipment', 'Journal', 'Map', 'Options', 'Save'] as const;
type Tab = (typeof TABS)[number];
const HERO_TABS: readonly Tab[] = ['Status', 'Abilities', 'Equipment'];

function HeroPicker({ game, hero, onPick }: { game: GameState; hero: HeroId; onPick: (h: HeroId) => void }) {
  return (
    <div className="hero-picker" role="group" aria-label="Choose fighter">
      {game.joined.map((h) => (
        <button key={h} type="button" data-nav="" className={cx('hero-tab', game.away.includes(h) && 'is-away')} aria-pressed={h === hero} style={{ '--accent': HEROES[h].color }} onClick={() => onPick(h)}>
          <Portrait actor={heroActorId(h, 'base', game.flags)} name={HEROES[h].name} color={HEROES[h].color} size="xs" />
          {heroShortName(HEROES[h].name)}
        </button>
      ))}
    </div>
  );
}

export function MenuOverlay() {
  const { game } = usePick('game');
  const [tab, setTab] = useState<Tab>('Status');
  const [picked, setPicked] = useState<HeroId | null>(null);
  const [confirmNode, ask] = useConfirm();
  const ref = useRef<HTMLDivElement>(null);
  const close = () => api.closeOverlay();
  useNav(ref, {
    onBack: close,
    onMenu: close,
    onTab: (d) => setTab(TABS[(TABS.indexOf(tab) + d + TABS.length) % TABS.length]),
    focusKey: tab,
  });
  if (!game) return null;
  const hero = picked ?? game.party[0] ?? game.joined[0];
  const quit = async () => {
    if (await ask('Return to the title?', 'Anything since your last save will be lost.', 'Return to title')) api.toTitle();
  };
  return (
    <div className="overlay">
      <div className="shell shell-wide menu" role="dialog" aria-modal="true" aria-label="Game menu">
        <header className="shell-head">
          <div className="tabs" role="tablist" aria-label="Menu sections">
            {TABS.map((t) => <button key={t} type="button" role="tab" aria-selected={t === tab} className="tab" onClick={() => setTab(t)}>{t}</button>)}
          </div>
          <Btn small onClick={close}>Close <Key>X</Key></Btn>
        </header>
        <div className="shell-body" ref={ref} role="tabpanel" aria-label={tab}>
          {HERO_TABS.includes(tab) && <HeroPicker game={game} hero={hero} onPick={setPicked} />}
          {tab === 'Status' && <StatusTab game={game} hero={hero} />}
          {tab === 'Party' && <PartyTab game={game} />}
          {tab === 'Abilities' && <AbilitiesTab key={hero} game={game} hero={hero} />}
          {tab === 'Items' && <ItemsTab game={game} />}
          {tab === 'Equipment' && <EquipmentTab key={hero} game={game} hero={hero} />}
          {tab === 'Journal' && <JournalTab game={game} />}
          {tab === 'Map' && <MapTab game={game} />}
          {tab === 'Options' && <OptionsPanel inGame />}
          {tab === 'Save' && <><SaveLoadPanel canSave /><div className="row end"><Btn small onClick={() => void quit()}>Return to title</Btn></div></>}
        </div>
        <footer className="menu-foot">
          <span>Zeni <b>{game.zeni.toLocaleString()}</b></span>
          <span>Time <b>{fmtTime(game.stats.playMs)}</b></span>
          <span>{game.difficulty === 'easy' ? 'Easy' : 'Normal'}</span>
          <span className="menu-hint"><Key>Q</Key> <Key>PgDn</Key> change section</span>
        </footer>
      </div>
      {confirmNode}
    </div>
  );
}
