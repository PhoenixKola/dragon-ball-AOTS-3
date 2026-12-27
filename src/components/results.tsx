import { useRef } from 'react';
import { api, usePick, type RewardView } from '../app/store';
import { HEROES } from '../data/heroes';
import { ITEMS } from '../data/items';
import { SKILLS } from '../data/skills';
import { BEATS } from '../data/story';
import { heroActorId } from '../engine/assets';
import type { HeroId } from '../types';
import { FLAG_NOTES, heroName, iconForItem } from './helpers';
import { Btn, Panel, Portrait, RefIcon, useNav } from './ui';

function headline({ summary, kind }: RewardView): string {
  if (summary.outcome !== 'victory') return 'Escaped';
  return kind === 'story' && summary.note ? summary.note : 'Victory';
}

export function RewardsOverlay() {
  const { rewards: r, game } = usePick('rewards', 'game');
  const ref = useRef<HTMLDivElement>(null);
  useNav(ref, { onBack: () => api.dismissRewards() });
  if (!r) return null;
  const s = r.summary;
  const title = headline(r);
  const next = r.kind === 'story' && game ? BEATS[game.beat] : null;
  const unlocked = s.flags.filter((f) => FLAG_NOTES[f]);
  return (
    <div className="overlay overlay-results">
      <div className="shell rewards" ref={ref} role="dialog" aria-modal="true" aria-label="Battle results">
        <header className="result-head">
          <p>{r.stageName}</p>
          <h1 className={title.length > 16 ? 'is-long' : undefined}>{title}</h1>
        </header>
        <div className="shell-body">
          {unlocked.map((f) => <p className="unlock" key={f}>{FLAG_NOTES[f]}</p>)}
          <div className="reward-grid">
            <Panel title="Experience">
              {Object.keys(s.xp).length === 0 && <p className="hint">No experience from this fight.</p>}
              {Object.entries(s.xp).map(([h, xp]) => {
                const up = s.levelUps.find((l) => l.hero === h);
                return (
                  <div className="reward-hero" key={h}>
                    <Portrait actor={heroActorId(h, 'base', game?.flags)} name={heroName(h)} color={HEROES[h as HeroId]?.color} size="sm" />
                    <div className="grow">
                      <div className="reward-row"><span>{r.names[h] ?? heroName(h)}</span><b>+{xp} XP</b></div>
                      {up && <p className="levelup">Level {up.from} <span aria-hidden="true">▸</span> {up.to}</p>}
                      {up?.newSkills.map((id) => <p key={id} className="newskill">New technique: {SKILLS[id]?.name ?? id}</p>)}
                    </div>
                  </div>
                );
              })}
            </Panel>
            <Panel title="Spoils">
              {s.zeni > 0 && <div className="reward-row"><span>Zeni</span><b>+{s.zeni}</b></div>}
              {s.items.map((it) => (
                <div className="reward-row" key={it.id}>
                  <span className="row"><RefIcon r={iconForItem(it.id)} alt={ITEMS[it.id]?.name ?? it.id} size="sm" /> {ITEMS[it.id]?.name ?? it.id}</span>
                  <b>x{it.n}</b>
                </div>
              ))}
              {s.items.length === 0 && s.zeni === 0 && <p className="hint">Nothing to pick up this time.</p>}
            </Panel>
          </div>
        </div>
        <footer className="shell-foot">
          {next && <p className="objective"><small>Next</small>{next.objective}</p>}
          <Btn primary autofocus onClick={() => api.dismissRewards()}>Continue</Btn>
        </footer>
      </div>
    </div>
  );
}

export function DefeatOverlay() {
  const { defeat: d } = usePick('defeat');
  const ref = useRef<HTMLDivElement>(null);
  useNav(ref);
  if (!d) return null;
  return (
    <div className="overlay overlay-defeat">
      <div className="defeat" ref={ref} role="alertdialog" aria-modal="true" aria-label="Defeated">
        <p>{d.stageName}</p>
        <h1>Defeated</h1>
        <p>Nothing is lost. Retry with the items you brought in, or go back to your latest save.</p>
        <div className="row">
          <Btn primary autofocus onClick={() => api.defeatChoice('retry')}>Retry battle</Btn>
          <Btn disabled={!d.canLoad} reason="No save available" onClick={() => api.defeatChoice('load')}>Load latest save</Btn>
        </div>
      </div>
    </div>
  );
}
