import { beforeAll, describe, expect, it } from 'vitest';
import { CUTSCENES } from '../../src/data/cutscenes';
import { MAPS } from '../../src/data/maps';
import { speakerOf } from '../../src/data/speakers';
import { CHAPTERS } from '../../src/data/stages';
import { BEATS } from '../../src/data/story';
import { newGameState, type GameState } from '../../src/systems/gameState';
import { joinHero } from '../../src/systems/progression';
import { playBeat, type ScriptHost } from '../../src/systems/storyRuntime';
import { validateState } from '../../src/systems/validate';
import type { Mood, Step } from '../../src/types/script';

interface Line { who: string; text: string; mood?: Mood; at: string }
type Event = { t: 'line'; line: Line } | { t: 'cutscene' | 'fight' | 'card' | 'credits'; id: string };

/** Plays the whole story through the real beat runtime, recording what a player would see in order. */
async function readThrough() {
  const s: GameState = newGameState('normal');
  const events: Event[] = [];
  const away: Record<string, string[]> = {};
  let at = '';
  const line = (l: Omit<Line, 'at'>) => void events.push({ t: 'line', line: { ...l, at } });
  const host: ScriptHost = {
    say: async (who, text, mood) => line({ who, text, mood }),
    card: async (text, sub) => void events.push({ t: 'card', id: sub ? `${sub}: ${text}` : text }),
    cutscene: async (id) => {
      events.push({ t: 'cutscene', id });
      for (const st of CUTSCENES[id].steps) if (st.t === 'say') line(st);
    },
    ask: async (_p, choices) => Math.max(0, choices.findIndex((c) => /ready|yes/i.test(c))),
    warp: async () => {}, music: () => {}, sfx: () => {}, toast: () => {}, autosave: () => {}, hideEntity: () => {},
    credits: async () => void events.push({ t: 'credits', id: 'credits' }),
    battle: async (stage) => {
      events.push({ t: 'fight', id: stage.id });
      for (const f of stage.flags) s.flags[f] = true;
      return { outcome: 'victory', xp: {}, levelUps: [], zeni: 0, items: [], flags: stage.flags, note: '' };
    },
  };
  for (const b of BEATS) {
    at = b.id;
    away[b.id] = [...s.away];
    if (b.gate?.startsWith('flag:')) s.flags[b.gate.slice(5)] = true; // gates are opened by exploring the map
    expect(await playBeat(s, b.id, host), `beat ${b.id}`).toBe(true);
    expect(() => validateState(JSON.parse(JSON.stringify(s))), `state after ${b.id}`).not.toThrow();
  }
  return { s, events, away };
}

function sayLines(steps: Step[]): Line[] {
  return steps.flatMap((st) => {
    if (st.t === 'say') return [{ who: st.who, text: st.text, mood: st.mood, at: 'map' }];
    if (st.t === 'if') return sayLines([...st.then, ...(st.else ?? [])]);
    if (st.t === 'once') return sayLines(st.steps);
    if (st.t === 'ask') return st.choices.flatMap((c) => sayLines(c.steps));
    return [];
  });
}

describe('story continuity', () => {
  let run: Awaited<ReturnType<typeof readThrough>>;
  beforeAll(async () => {
    run = await readThrough();
  });
  const at = (t: Event['t'], id: string) => {
    const i = run.events.findIndex((e) => e.t === t && 'id' in e && e.id === id);
    expect(i, `${t} ${id} is part of the story`).toBeGreaterThanOrEqual(0);
    return i;
  };

  it('shows every authored cutscene exactly once', () => {
    const fromMaps = [...JSON.stringify(MAPS).matchAll(/"t":"cutscene","id":"(\w+)"/g)].map((m) => m[1]);
    const seen = [...fromMaps, ...run.events.flatMap((e) => (e.t === 'cutscene' ? [e.id] : []))];
    expect([...seen].sort()).toEqual(Object.keys(CUTSCENES).sort());
  });

  it('puts cause before effect', () => {
    const order: [Event['t'], string][] = [
      ['cutscene', 'trunks_arrival'], ['cutscene', 'goku_arrives'], ['cutscene', 'goku_virus'], ['cutscene', 'androids_awakened'], ['cutscene', 'kami_merge'],
      ['cutscene', 'cell_absorbs_17'], ['fight', 'H03'], ['cutscene', 'cell_absorbs_18'], ['fight', 'T03'], ['cutscene', 'games_announced'],
      ['fight', 'G01'], ['cutscene', 'goku_yields'], ['fight', 'G02'], ['cutscene', 'gohan_ssj2_awakening'], ['fight', 'G04'], ['cutscene', 'goku_sacrifice'], ['fight', 'G06'], ['cutscene', 'father_son_finale'], ['cutscene', 'dragon_wish'],
      ['cutscene', 'trunks_departure'], ['cutscene', 'future_epilogue'], ['credits', 'credits'],
    ];
    const positions = order.map(([t, id]) => at(t, id));
    expect(positions).toEqual([...positions].sort((a, b) => a - b));
  });

  it('gives Trunks their slot back when they return, without touching a chosen line-up that has no Piccolo', () => {
    const s = newGameState('normal');
    s.joined = ['trunks', 'gohan', 'piccolo', 'vegeta', 'krillin'];
    s.away = ['trunks'];
    s.party = ['gohan', 'piccolo', 'vegeta'];
    joinHero(s, 'trunks', 'piccolo');
    expect(s.party).toEqual(['gohan', 'trunks', 'vegeta']);
    s.away = ['trunks'];
    s.party = ['gohan', 'krillin', 'vegeta'];
    joinHero(s, 'trunks', 'piccolo');
    expect(s.party).toEqual(['gohan', 'krillin', 'vegeta']);
  });

  it('ends on the credits', () => {
    expect(run.events.at(-1)).toEqual({ t: 'credits', id: 'credits' });
    expect(run.events.filter((e) => e.t === 'credits')).toHaveLength(1);
    expect(run.s.flags.credits_seen).toBe(true);
  });

  it('introduces each new chapter with its title', () => {
    const last = BEATS.at(-1)!.chapter;
    for (const c of CHAPTERS.slice(1, last + 1)) {
      const [label, title] = c.split(' — ');
      expect(run.events.filter((e) => e.t === 'card' && e.id === `${label}: ${title}`), c).toHaveLength(1);
    }
  });

  it('keeps Trunks in his own time during the three years', () => {
    for (const id of ['A01', 'A02', 'A03', 'A04']) expect(run.away[id], id).toContain('trunks');
    expect(run.away.A06).not.toContain('trunks');
    expect(run.s.away).toEqual(expect.arrayContaining(['trunks', 'goku']));
  });

  it('never lets a hero speak in a scene they cannot be in', () => {
    const lines = run.events.flatMap((e) => (e.t === 'line' ? [e.line] : []));
    const from = (id: string) => BEATS.findIndex((b) => b.id === id);
    const beat = (l: Line) => from(l.at);
    expect(lines.filter((l) => l.who === 'kami' && beat(l) > from('E_KAMI'))).toEqual([]);
    expect(lines.filter((l) => l.who === 'piccolo' && beat(l) > from('E_KAMI'))).toEqual([]);
    expect(lines.filter((l) => l.who === 'android17' && beat(l) > from('H03') && beat(l) < from('G07'))).toEqual([]);
  });

  it('every line fits the dialogue box and is cleanly written', () => {
    const lines = [
      ...run.events.flatMap((e) => (e.t === 'line' ? [e.line] : [])),
      ...Object.values(MAPS).flatMap((m) => m.entities.flatMap((e) => ('script' in e && e.script ? sayLines(e.script) : []))),
    ];
    expect(lines.length).toBeGreaterThan(350);
    for (const l of lines) {
      expect(l.text.length, l.text).toBeLessThanOrEqual(l.mood === 'shout' ? 130 : 180);
      expect(l.text, l.text).toBe(l.text.trim());
      expect(l.text, l.text).not.toMatch(/ {2}|(?<!\.)\.{2}(?!\.)|\s[,.!?](?!\.)/);
      expect(l.text, l.text).toMatch(/[.!?…"”']$|[—-]$/);
      expect(speakerOf(l.who).id, l.who).toBe(l.who);
    }
  });
});
