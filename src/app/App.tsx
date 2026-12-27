import type { ComponentType } from 'react';
import { usePick, useSelect, type Overlay } from './store';
import { BattleHUD } from '../components/battle/BattleHUD';
import { CreditsOverlay } from '../components/credits';
import { Caption, CardOverlay, ChoiceMenu, CutsceneSkip, DialogueBox, SessionConfirm, ToastStack } from '../components/dialogue';
import { HelpOverlay } from '../components/help';
import { MenuOverlay } from '../components/menu/MenuOverlay';
import { OptionsOverlay } from '../components/options';
import { DefeatOverlay, RewardsOverlay } from '../components/results';
import { SaveOverlay } from '../components/saves';
import { ShopOverlay } from '../components/shop';
import { NewGameOverlay, TitleScreen } from '../components/title';
import { TravelOverlay } from '../components/travel';
import { cx } from '../components/ui';
import { WorldHUD } from '../components/WorldHUD';
import '../styles/index.css';

const OVERLAYS: Record<Exclude<Overlay, null>, ComponentType> = {
  menu: MenuOverlay,
  shop: ShopOverlay,
  travel: TravelOverlay,
  save: SaveOverlay,
  options: OptionsOverlay,
  help: HelpOverlay,
  newgame: NewGameOverlay,
  rewards: RewardsOverlay,
  defeat: DefeatOverlay,
  credits: CreditsOverlay,
  confirm: SessionConfirm,
};

export function App() {
  const { screen, overlay, loading, note } = usePick('screen', 'overlay', 'loading', 'note');
  const reduced = useSelect((s) => s.settings.reducedMotion);
  const ActiveOverlay = overlay && OVERLAYS[overlay];
  return (
    <div className="stage-wrap">
      <div className={cx('stage', reduced && 'reduced')} data-screen={screen} data-overlay={overlay ?? ''}>
        <div id="game-root" />
        {screen === 'title' && <TitleScreen />}
        {screen === 'world' && <WorldHUD />}
        {screen === 'battle' && <BattleHUD />}
        {loading && <div className="load-veil" role="status" aria-live="polite"><span>Loading</span><div className="loadbar"><i /></div></div>}
        <CutsceneSkip />
        <Caption />
        <CardOverlay />
        <DialogueBox />
        <ChoiceMenu />
        {ActiveOverlay && <ActiveOverlay />}
        <ToastStack />
        {note && <div className="note-strip" role="status">{note}</div>}
      </div>
    </div>
  );
}
