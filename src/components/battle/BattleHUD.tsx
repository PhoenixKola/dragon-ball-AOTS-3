import { memo, useEffect, useMemo, useRef } from 'react';
import { api, shallowEqual, useSelect, type BattleView, type FighterView } from '../../app/store';
import { input } from '../../systems/input';
import { Btn, Key, cx, useNav } from '../ui';
import { CommandMenu } from './CommandMenu';
import { GuardCue } from './GuardCue';
import { AllyPanel, EnemyPlate, TurnOrder } from './plates';

const KIND_LABEL: Record<BattleView['kind'], string> = { random: 'Ambush', sim: 'Simulation', side: 'Optional', story: 'Story' };

function objectiveText(b: BattleView): string {
  switch (b.mode) {
    case 'survive': return `Survive ${b.roundsGoal ?? '?'} rounds`;
    case 'threshold': return 'Force a retreat: wear the enemy down';
    case 'protect': return 'Defeat the enemies and keep everyone safe';
    case 'finisher': return 'Hold on until the opening, then finish it';
    default: return 'Defeat all enemies';
  }
}

function phaseTitle(b: BattleView): string {
  if (b.phase === 'guard') return 'Guard';
  if (b.phase !== 'ended') return 'Watch closely';
  return b.outcome?.outcome === 'victory' ? 'Victory' : b.outcome?.outcome === 'defeat' ? 'Defeat' : 'Escaped';
}

/** The battle clock ticks every frame while a guard ring closes; only GuardCue needs to follow it. */
function sameBesidesClock(a: BattleView | null, b: BattleView | null): boolean {
  if (a === b) return true;
  if (!a || !b) return false;
  return (Object.keys(b) as (keyof BattleView)[]).every((k) => k === 'battleClock' || shallowEqual<unknown>(a[k], b[k]));
}

const BattleLog = memo(function BattleLog({ lines }: { lines: string[] }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.scrollTop = ref.current.scrollHeight;
  }, [lines]);
  return (
    <div className="log" ref={ref} aria-live="polite" aria-label="Battle log">
      {lines.slice(-30).map((l, i, all) => <p key={i} className={cx(/^Round \d+/.test(l) && 'log-round', i === all.length - 1 && 'is-latest')}>{l}</p>)}
    </div>
  );
});

function BattleTutorial({ text }: { text: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useNav(ref, { onBack: () => api.dismissBattleTutorial() });
  return (
    <div className="overlay overlay-soft">
      <div className="modal" ref={ref} role="dialog" aria-modal="true" aria-label="Tutorial">
        <h2>Battle tip</h2>
        <p>{text}</p>
        <div className="row end"><Btn primary autofocus onClick={() => api.dismissBattleTutorial()}>Got it</Btn></div>
      </div>
    </div>
  );
}

function PauseVeil({ hint }: { hint: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useNav(ref, { onBack: () => api.battlePause(false) });
  return (
    <div className="overlay overlay-soft">
      <div className="modal" ref={ref} role="dialog" aria-modal="true" aria-label="Paused">
        <h2>Paused</h2>
        <p>{hint}</p>
        <div className="row end"><Btn primary autofocus onClick={() => api.battlePause(false)}>Resume <Key>P</Key></Btn></div>
      </div>
    </div>
  );
}

export function BattleHUD() {
  const b = useSelect((s) => s.battle, sameBesidesClock);
  const speed = useSelect((s) => s.settings.battleSpeed);
  const paused = b?.paused ?? false;

  useEffect(() => input.push((a) => {
    if (a !== 'pause') return false;
    api.battlePause(!paused);
    return true;
  }), [paused]);

  const fighters = b?.fighters;
  const turnOrder = b?.turnOrder;
  const sides = useMemo(() => {
    const all = fighters ?? [];
    return {
      allies: all.filter((f) => f.team === 'ally' && !f.isProtectee),
      foes: all.filter((f) => f.team === 'enemy' || f.isProtectee),
      order: (turnOrder ?? []).map((u) => all.find((f) => f.uid === u)).filter((f): f is FighterView => !!f?.alive),
    };
  }, [fighters, turnOrder]);
  if (!b) return null;

  return (
    <div className="battle-hud">
      <header className="bh-top">
        <div className="bh-title">
          <span className="bh-kind">{KIND_LABEL[b.kind]}</span>
          <b>{b.stageName}</b>
          <span className="bh-obj">{objectiveText(b)}</span>
        </div>
        <div className="bh-ctrls">
          <span className="round">Round <b>{b.round}</b>{b.roundsGoal ? ` of ${b.roundsGoal}` : ''}</span>
          <Btn small pressed={paused} onClick={() => api.battlePause(!paused)}>{paused ? 'Resume' : 'Pause'}</Btn>
          <Btn small title="Battle speed" onClick={() => api.updateSettings({ battleSpeed: speed === 1 ? 1.5 : speed === 1.5 ? 2 : 1 })}>{speed}x</Btn>
          <Btn small title="Hurry through this turn's animations" onClick={() => api.skipBattleAnimations()}>Skip</Btn>
        </div>
      </header>
      <div className="enemy-strip">
        {sides.foes.map((f) => <EnemyPlate key={f.uid} f={f} current={f.uid === b.currentUid} targeted={f.uid === b.targetHint} />)}
      </div>
      <TurnOrder order={sides.order} currentUid={b.currentUid} />
      {b.banner && <div className="banner" key={b.banner} role="status" aria-live="polite"><span>{b.banner}</span></div>}
      {b.guard && <GuardCue cue={b.guard} fighters={b.fighters} />}
      <div className="ally-col">
        {sides.allies.map((f, i) => <AllyPanel key={f.uid} f={f} slot={i + 1} current={f.uid === b.currentUid} targeted={f.uid === (b.guard?.targetUid ?? b.targetHint)} />)}
      </div>
      {!b.guard && <BattleLog lines={b.log} />}
      {b.phase === 'input' && b.commands
        ? <CommandMenu b={b} c={b.commands} />
        : <div className="command-menu inactive" aria-hidden="true"><div className="cmd-head"><span className="cmd-title">{phaseTitle(b)}</span></div></div>}
      {paused && !b.tutorial && <PauseVeil hint={b.hint} />}
      {b.tutorial && <BattleTutorial text={b.tutorial} />}
    </div>
  );
}
