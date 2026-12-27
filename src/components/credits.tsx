import { useEffect, useRef } from 'react';
import { api, useSelect } from '../app/store';
import { HEROES } from '../data/heroes';
import { heroActorId } from '../engine/assets';
import { HERO_IDS } from '../types';
import { Btn, Portrait, useNav } from './ui';

const CREDITS: [string, string[]][] = [
  ['Design and engineering', ['React, TypeScript, Phaser and Vite', 'A deterministic battle engine, Active Guard, and a scripted story runtime']],
  ['Art', ['Sprites, worlds and effects from the project\'s own art bundle', 'Some forms, minor characters and minions are still provisional']],
  ['Music and sound', ['Composed as code and synthesised live on your computer']],
  ['With love for', ['Dragon Ball Z', 'and the Nintendo DS game that started the trilogy']],
];

const CRAWL_PX_PER_SEC = 42;

export function CreditsOverlay() {
  const still = useSelect((s) => s.settings.reducedMotion);
  const ref = useRef<HTMLDivElement>(null);
  const reel = useRef<HTMLDivElement>(null);
  useNav(ref, { onBack: () => api.closeOverlay() });

  useEffect(() => {
    const el = reel.current;
    if (!el || still) return;
    let y = 0;
    let last = performance.now();
    let raf = requestAnimationFrame(function step(now) {
      const end = el.scrollHeight - el.clientHeight;
      // the player can scroll by hand; the crawl carries on from wherever they left it
      y = Math.abs(el.scrollTop - y) > 2 ? el.scrollTop : y;
      y = Math.min(end, y + ((now - last) / 1000) * CRAWL_PX_PER_SEC);
      last = now;
      el.scrollTop = y;
      raf = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(raf);
  }, [still]);

  return (
    <div className="overlay overlay-credits">
      <div className="credits" ref={ref} role="dialog" aria-modal="true" aria-label="Credits">
        <div className="credits-scroll" ref={reel}>
          <section className="credits-title"><h1>Attack of the Saiyans III</h1><p>The Cell Saga</p></section>
          <section>
            <h2>The fighters</h2>
            <div className="credits-cast">
              {HERO_IDS.map((h) => <figure key={h}><Portrait actor={heroActorId(h)} name={HEROES[h].name} color={HEROES[h].color} size="lg" /><figcaption>{HEROES[h].name}</figcaption></figure>)}
            </div>
          </section>
          {CREDITS.map(([h, lines]) => <section key={h}><h2>{h}</h2>{lines.map((l) => <p key={l}>{l}</p>)}</section>)}
          <section><p>A private, offline, fan-made game. Not monetised, and not endorsed by the rights holders.</p></section>
          <section className="credits-end"><h2>Thank you for playing</h2></section>
        </div>
        <Btn primary autofocus onClick={() => api.closeOverlay()}>Close</Btn>
      </div>
    </div>
  );
}
