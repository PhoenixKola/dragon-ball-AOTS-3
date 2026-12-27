import { useEffect, useRef, useState } from 'react';
import { api, usePick, useSelect } from '../app/store';
import { heroActorId } from '../engine/assets';
import { audio } from '../engine/audio';
import { CHAPTERS } from '../data/stages';
import { DIFFICULTY_TEXT, heroName } from './helpers';
import { Btn, Portrait, Shell, cx, useConfirm, useNav } from './ui';

const TITLE_ART = './assets/title/cell_saga_title_screen.png';

/** Browsers keep audio locked until a gesture, so say so instead of leaving the player in silence. */
function SoundChip() {
  const muted = useSelect((s) => s.settings.muted);
  const [status, setStatus] = useState<string>(() => audio.status());
  useEffect(() => {
    const t = setInterval(() => setStatus(audio.status()), 400);
    return () => clearInterval(t);
  }, []);
  if (muted) return <button type="button" className="sound-chip" onClick={() => api.updateSettings({ muted: false })}>Sound is muted. Turn it on</button>;
  if (status === 'running' || status === 'unsupported') return null;
  return <button type="button" className="sound-chip" onClick={() => api.ui('confirm')}>Click to turn on sound</button>;
}

function ContinueCard() {
  const { slots } = usePick('slots');
  const latest = slots.filter((s) => s.status === 'ok' || s.status === 'recovered').sort((a, b) => (b.savedAt ?? 0) - (a.savedAt ?? 0))[0];
  if (!latest?.leader) return null;
  const [label, title] = (CHAPTERS[latest.chapter ?? 0] ?? '').split(' — ');
  return (
    <aside className="continue-card" aria-label="Latest save">
      <Portrait actor={heroActorId(latest.leader)} name={heroName(latest.leader)} size="sm" />
      <p><small>{label}</small>{title}<small>{heroName(latest.leader)} Lv {latest.level}</small></p>
    </aside>
  );
}

export function TitleScreen() {
  const { overlay, assetsReady, hasSave } = usePick('overlay', 'assetsReady', 'hasSave');
  const ref = useRef<HTMLDivElement>(null);
  const [confirmNode, ask] = useConfirm();
  const [artReady, setArtReady] = useState(false);
  const ready = assetsReady && artReady;
  useNav(ref, { active: !overlay && ready, focusKey: `${ready}:${overlay ?? ''}` });
  useEffect(() => {
    const img = new Image();
    img.onload = img.onerror = () => setArtReady(true);
    img.src = TITLE_ART;
  }, []);
  const startNew = async () => {
    if (hasSave && !(await ask('Start a new game?', 'Your saves are kept, but the autosave will be replaced as you play.', 'New Game'))) return;
    api.openOverlay('newgame');
  };
  const items: [string, () => void][] = [
    ...(hasSave ? [['Continue', () => api.continueGame()] as [string, () => void]] : []),
    ['New Game', () => void startNew()],
    ['Load Game', () => api.openOverlay('save')],
    ['Options', () => api.openOverlay('options')],
    ['Help', () => api.openOverlay('help')],
    ['Credits', () => api.openOverlay('credits')],
  ];
  return (
    <div className="title" ref={ref} aria-label="Attack of the Saiyans III: The Cell Saga">
      <h1 className="sr-only">Attack of the Saiyans III: The Cell Saga</h1>
      <img className={cx('title-img', artReady && 'is-in')} src={TITLE_ART} alt="" aria-hidden="true" draggable={false} />
      {ready ? (
        <nav className="title-list" aria-label="Main menu">
          {items.map(([label, run]) => (
            <button key={label} type="button" data-nav="" className="title-item" onClick={run} onMouseEnter={(e) => e.currentTarget.focus({ preventScroll: true })}>{label}</button>
          ))}
        </nav>
      ) : (
        <div className="title-loading" role="status" aria-live="polite"><span>Loading</span><div className="loadbar"><i /></div></div>
      )}
      {ready && hasSave && !overlay && <ContinueCard />}
      {ready && <SoundChip />}
      <p className="title-foot">Private fan-made project. Offline, with no affiliation or endorsement.</p>
      {confirmNode}
    </div>
  );
}

export function NewGameOverlay() {
  return (
    <Shell title="New Game" onClose={() => api.closeOverlay()}>
      <p>Choose how hard the enemies hit. You can change this at any time in Options.</p>
      <div className="difficulty">
        {(['normal', 'easy'] as const).map((d) => (
          <Btn key={d} className="difficulty-card" autofocus={d === 'normal'} onClick={() => api.newGame(d)}>
            <b>{d === 'normal' ? 'Normal' : 'Easy'}</b>
            <span>{DIFFICULTY_TEXT[d]}</span>
          </Btn>
        ))}
      </div>
      <p className="hint">Progress is stored on this computer only.</p>
    </Shell>
  );
}
