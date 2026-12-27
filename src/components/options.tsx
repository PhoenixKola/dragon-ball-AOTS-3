import type { ReactNode } from 'react';
import { api, usePick, type Settings } from '../app/store';
import { DIFFICULTY_TEXT } from './helpers';
import { Btn, Key, Segmented, Shell } from './ui';

function Row({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="opt-row">
      <span className="opt-label">{label}{hint && <small>{hint}</small>}</span>
      <div className="opt-control">{children}</div>
    </div>
  );
}

function Slider({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  const pct = Math.round(value * 100);
  return (
    <Row label={label}>
      <input type="range" data-nav="" min={0} max={100} step={5} value={pct} style={{ '--fill': `${pct}%` }} onChange={(e) => onChange(Number(e.target.value) / 100)} aria-label={label} />
      <output className="opt-val">{pct}%</output>
    </Row>
  );
}

function Toggle({ label, hint, value, onChange }: { label: string; hint?: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <Row label={label} hint={hint}>
      <button type="button" className="switch" data-nav="" role="switch" aria-checked={value} aria-label={label} onClick={() => onChange(!value)}>
        <i aria-hidden="true" />{value ? 'On' : 'Off'}
      </button>
    </Row>
  );
}

export function OptionsPanel({ inGame }: { inGame?: boolean }) {
  const { settings: s, game, fullscreen } = usePick('settings', 'game', 'fullscreen');
  const set = (p: Partial<Settings>) => api.updateSettings(p);
  return (
    <div className="options">
      <fieldset>
        <legend>Sound</legend>
        <Slider label="Master volume" value={s.master} onChange={(v) => set({ master: v })} />
        <Slider label="Music" value={s.music} onChange={(v) => set({ music: v })} />
        <Slider label="Sound effects" value={s.sfx} onChange={(v) => set({ sfx: v })} />
        <Toggle label="Mute all" value={s.muted} onChange={(v) => set({ muted: v })} />
      </fieldset>
      <fieldset>
        <legend>Story</legend>
        <Row label="Text speed">
          <Segmented label="Text speed" value={s.textSpeed} options={[{ v: 'slow', label: 'Slow' }, { v: 'normal', label: 'Normal' }, { v: 'fast', label: 'Fast' }, { v: 'instant', label: 'Instant' }]} onChange={(v) => set({ textSpeed: v })} />
        </Row>
        <Toggle label="Auto-advance" hint="Dialogue moves on after a pause" value={s.autoAdvance} onChange={(v) => set({ autoAdvance: v })} />
        <Toggle label="Tutorial tips" value={s.showTutorials} onChange={(v) => set({ showTutorials: v })} />
      </fieldset>
      <fieldset>
        <legend>Battle</legend>
        {inGame && game && (
          <Row label="Difficulty" hint={DIFFICULTY_TEXT[game.difficulty]}>
            <Segmented label="Difficulty" value={game.difficulty} options={[{ v: 'easy', label: 'Easy' }, { v: 'normal', label: 'Normal' }]} onChange={(v) => api.setDifficulty(v)} />
          </Row>
        )}
        <Row label="Battle speed">
          <Segmented label="Battle speed" value={s.battleSpeed} options={[{ v: 1, label: '1x' }, { v: 1.5, label: '1.5x' }, { v: 2, label: '2x' }]} onChange={(v) => set({ battleSpeed: v })} />
        </Row>
        <Row label="Active Guard window">
          <Segmented label="Active Guard window" value={s.guardMode} options={[{ v: 'standard', label: 'Standard' }, { v: 'relaxed', label: 'Relaxed' }, { v: 'assist', label: 'Assist' }]} onChange={(v) => set({ guardMode: v })} />
        </Row>
      </fieldset>
      <fieldset>
        <legend>Display</legend>
        <Toggle label="Reduced motion" hint="Less shake, flashing and movement" value={s.reducedMotion} onChange={(v) => set({ reducedMotion: v })} />
        <Slider label="Screen shake" value={s.screenShake} onChange={(v) => set({ screenShake: v })} />
        <Row label="Fullscreen">
          <Btn small pressed={fullscreen} onClick={() => api.toggleFullscreen()}>{fullscreen ? 'Leave fullscreen' : 'Enter fullscreen'} <Key>F</Key></Btn>
        </Row>
      </fieldset>
    </div>
  );
}

export function OptionsOverlay() {
  const { screen } = usePick('screen');
  return (
    <Shell title="Options" onClose={() => api.closeOverlay()}>
      <OptionsPanel inGame={screen === 'world'} />
    </Shell>
  );
}
