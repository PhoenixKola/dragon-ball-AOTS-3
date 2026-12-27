import type { ReactNode } from 'react';
import { api } from '../app/store';
import { FORMS } from '../data/heroes';
import { COMBOS } from '../data/items';
import { SKILLS } from '../data/skills';
import { BASE_ACCURACY, BASIC_ATTACK_KI_GAIN, CRIT_CHANCE, CRIT_MULT, DEFEND_KI_GAIN, DEFEND_MULT, GUARD_MULT, SPARKING_ATK, SPARKING_COST, SPARKING_TURNS } from '../engine/combat/formulas';
import { GUARD_PRESETS } from '../engine/combat/guard';
import { RAGE } from '../engine/combat/rage';
import { Key, Shell } from './ui';

const CONTROLS: [string, ReactNode][] = [
  ['Move', <><Key>W</Key><Key>A</Key><Key>S</Key><Key>D</Key>, arrow keys or left stick. Hold <Key>Shift</Key> to run.</>],
  ['Interact / confirm', <><Key>E</Key> <Key>Enter</Key> <Key>Space</Key> or gamepad A</>],
  ['Back / cancel', <><Key>X</Key> <Key>Backspace</Key> or gamepad B. <Key>Esc</Key> works too, but browsers reserve it in fullscreen.</>],
  ['Menu / map', <><Key>Tab</Key> or Start opens the menu, <Key>N</Key> shows the local map</>],
  ['Active Guard', <><Key>1</Key> <Key>2</Key> <Key>3</Key> for the targeted fighter's slot, or gamepad X / Y / RB</>],
  ['Dialogue', <><Key>H</Key> opens the conversation log, <Key>K</Key> skips the scene</>],
  ['Battle / display', <><Key>P</Key> pauses, <Key>F</Key> toggles fullscreen</>],
];

function HelpPanel() {
  const { standard, relaxed, assist } = GUARD_PRESETS;
  return (
    <div className="help">
      <section>
        <h2>Controls</h2>
        <dl className="controls">
          {CONTROLS.map(([name, keys]) => <div key={name}><dt>{name}</dt><dd>{keys}</dd></div>)}
        </dl>
      </section>
      <section>
        <h2>Active Guard</h2>
        <p>Charged, telegraphed, multi-hit and heavy enemy attacks show a timing ring. Press the targeted fighter's key as the ring reaches the centre. Ordinary hits never interrupt you.</p>
        <table className="table">
          <thead><tr><th>Timing</th><th>Damage taken</th><th>Rage</th><th>Standard</th><th>Relaxed</th><th>Assist</th></tr></thead>
          <tbody>
            <tr><th>Perfect</th><td>x{GUARD_MULT.perfect}</td><td>+{RAGE.GUARD_PERFECT}</td><td>±{standard.perfectMs} ms</td><td>±{relaxed.perfectMs} ms</td><td>±{assist.perfectMs} ms</td></tr>
            <tr><th>Good</th><td>x{GUARD_MULT.good}</td><td>+{RAGE.GUARD_GOOD}</td><td>±{standard.goodMs} ms</td><td>±{relaxed.goodMs} ms</td><td>±{assist.goodMs} ms</td></tr>
          </tbody>
        </table>
        <p>Presses in quick succession are ignored, so mashing does not help.</p>
      </section>
      <section>
        <h2>Attack, Guard and Ki</h2>
        <p>Attack deals damage and restores {BASIC_ATTACK_KI_GAIN} Ki. The Guard command restores {DEFEND_KI_GAIN} Ki and reduces damage to x{DEFEND_MULT} until your next turn, and it stacks with a well-timed Active Guard.</p>
        <p>Attacks land {Math.round(BASE_ACCURACY * 100)}% of the time before modifiers. Critical hits happen {Math.round(CRIT_CHANCE * 100)}% of the time for x{CRIT_MULT} damage. Physical attacks beat the energy absorption of Androids 19 and 20; area and homing techniques beat Super Perfect Cell's afterimages.</p>
      </section>
      <section>
        <h2>Rage and Sparking</h2>
        <p>Rage fills from 0 to 100 as a fighter deals damage, takes it, or guards well. At 100 they can unleash their Rage Art. Repeated Guard commands only add Rage the first time (+{RAGE.DEFEND_GAIN}), and one action never adds more than {RAGE.PER_ACTION_CAP}.</p>
        <p>Sparking costs {SPARKING_COST} Rage and lasts {SPARKING_TURNS} turns: ATK x{SPARKING_ATK}, half Ki costs and slightly less damage taken.</p>
      </section>
      <section>
        <h2>Forms</h2>
        <p>Transformations are unlocked by the story. Changing form takes a turn and drains Ki every turn after; the form ends when Ki runs out.</p>
        <table className="table">
          <tbody>
            {(['ssj', 'ascended', 'ultra'] as const).map((f) => <tr key={f}><th>{FORMS[f].name}</th><td>{FORMS[f].note}</td></tr>)}
          </tbody>
        </table>
      </section>
      <section>
        <h2>Combos</h2>
        <p>There are {COMBOS.length} two-fighter moves. Both partners need enough Ki, and the second must not have acted this round, so start from the faster fighter. All {Object.keys(SKILLS).length} techniques are described in the Abilities tab.</p>
      </section>
    </div>
  );
}

export function HelpOverlay() {
  return <Shell title="Help" onClose={() => api.closeOverlay()}><HelpPanel /></Shell>;
}
