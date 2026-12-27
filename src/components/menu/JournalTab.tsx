import { useSelect, shallowEqual } from '../../app/store';
import { MAPS } from '../../data/maps';
import { QUESTS } from '../../data/quests';
import { ALL_SIDE } from '../../data/sidefights';
import { CHAPTERS } from '../../data/stages';
import { BEATS, BEAT_INDEX } from '../../data/story';
import type { GameState } from '../../systems/gameState';
import { objectiveProgress, questStatus } from '../../systems/questRuntime';
import { FLAG_NOTES } from '../helpers';
import { Bar, Panel, cx } from '../ui';

const STATUS_LABEL = { locked: 'Locked', available: 'Available', active: 'Active', done: 'Complete', missed: 'Missed' } as const;
const STATUS_ORDER = ['active', 'available', 'done', 'missed'];

function ChapterTrack({ game }: { game: GameState }) {
  const current = BEATS[game.beat]?.chapter ?? CHAPTERS.length - 1;
  return (
    <ol className="chapter-track" aria-label="Chapters">
      {CHAPTERS.map((c, i) => {
        const [label, title] = c.split(' — ');
        const beats = BEATS.filter((b) => b.chapter === i);
        const done = beats.filter((b) => game.completed.includes(b.id)).length;
        return (
          <li key={c} className={cx(i < current && 'is-done', i === current && 'is-current', i > current && 'is-ahead')} aria-current={i === current ? 'step' : undefined}>
            <b>{label}</b>
            <span>{i > current ? '???' : title}</span>
            {i === current && beats.length > 0 && <small>{done} of {beats.length}</small>}
          </li>
        );
      })}
    </ol>
  );
}

export function JournalTab({ game }: { game: GameState }) {
  const objective = useSelect((s) => s.hudObjective, shallowEqual);
  const milestones = Object.keys(FLAG_NOTES).filter((f) => game.flags[f]);
  const records = Object.entries(game.postgame.records);
  const quests = QUESTS.map((q) => ({ q, st: questStatus(game, q.id) }))
    .filter((x) => x.st !== 'locked')
    .sort((a, b) => STATUS_ORDER.indexOf(a.st) - STATUS_ORDER.indexOf(b.st));
  return (
    <div className="journal">
      <ChapterTrack game={game} />
      <div className="two-col">
        <div className="stack">
          <Panel title="Now">
            <p>{objective.text || 'The Cell Saga is complete.'}</p>
            {objective.where && <p className="hint">{objective.where}</p>}
          </Panel>
          {milestones.length > 0 && <Panel title="Milestones"><ul className="milestones">{milestones.map((f) => <li key={f}>{FLAG_NOTES[f]}</li>)}</ul></Panel>}
          {game.flags.postgame_unlocked && (
            <Panel title="Simulation records">
              {records.length === 0 && <p className="hint">Try a simulation at Capsule Corp. Records never change the story.</p>}
              {records.map(([id, rec]) => <p key={id}><b>{ALL_SIDE[id]?.name ?? id}</b> <small>best {rec.best} rounds, {rec.clears} clear{rec.clears === 1 ? '' : 's'}</small></p>)}
            </Panel>
          )}
        </div>
        <div className="stack" role="list" aria-label="Quests">
          {quests.length === 0 && <p className="hint">No side quests yet. Talk to the people you meet.</p>}
          {quests.map(({ q, st }) => {
            const until = BEATS[BEAT_INDEX[q.until]];
            const open = st === 'active' || st === 'available';
            return (
              <article role="listitem" key={q.id} className={cx('quest', `quest-${st}`)}>
                <header><h3>{q.name}</h3><span className={`tag tag-${st}`}>{STATUS_LABEL[st]}</span></header>
                <p>{q.summary}</p>
                {st === 'active' && q.objectives.map((o) => {
                  const n = objectiveProgress(game, q.id, o.key);
                  return <Bar key={o.key} kind="xp" value={n} max={o.need} label={`${o.text} ${n}/${o.need}`} />;
                })}
                {st === 'available' && <p className="hint">Someone in {MAPS[q.giver.map]?.name ?? q.giver.map} needs help.</p>}
                {st === 'done' && <p className="hint">Reward: {q.reward.note}</p>}
                {st === 'missed' && <p className="hint">The moment has passed.</p>}
                {open && until && <p className="warn">Closes during {CHAPTERS[until.chapter].split(' — ')[0]}.</p>}
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
