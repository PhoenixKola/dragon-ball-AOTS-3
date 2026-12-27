import { useEffect, useRef, useState } from 'react';
import { api, usePick, useSelect } from '../app/store';
import { input } from '../systems/input';
import { Btn, ConfirmDialog, Key, Portrait, cx, useNav } from './ui';

const CHARS_PER_SEC = { slow: 28, normal: 60, fast: 130, instant: Infinity } as const;
const autoAdvanceMs = (text: string) => 1100 + text.length * 42;

/** Reveals `text` over time. Progress is keyed by line id so a new line never flashes in full. */
function useTypewriter(id: number, total: number, cps: number) {
  const [progress, setProgress] = useState({ id: -1, n: 0 });
  const shown = progress.id === id ? progress.n : cps === Infinity ? total : 0;
  useEffect(() => {
    if (cps === Infinity) {
      setProgress({ id, n: total });
      return;
    }
    setProgress({ id, n: 0 });
    const t0 = performance.now();
    const timer = window.setInterval(() => {
      const n = Math.min(total, Math.floor(((performance.now() - t0) / 1000) * cps));
      setProgress((p) => (p.id === id && p.n < n ? { id, n } : p));
      if (n >= total) window.clearInterval(timer);
    }, 30);
    return () => window.clearInterval(timer);
  }, [id, total, cps]);
  return { shown, complete: shown >= total, finish: () => setProgress({ id, n: total }) };
}

function ConversationLog({ onClose }: { onClose: () => void }) {
  const { history } = usePick('history');
  const ref = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (list.current) list.current.scrollTop = list.current.scrollHeight;
  }, []);
  useEffect(() => input.push((a) => {
    if (a === 'back' || a === 'log' || a === 'confirm' || a === 'menu') onClose();
    else if (a === 'up' || a === 'down') list.current?.scrollBy({ top: a === 'up' ? -90 : 90 });
    return true;
  }), [onClose]);
  return (
    <div className="overlay overlay-log" onClick={onClose}>
      <div className="shell convo-log" ref={ref} role="dialog" aria-modal="true" aria-label="Conversation log" onClick={(e) => e.stopPropagation()}>
        <header className="shell-head"><h1>Conversation log</h1><Btn small onClick={onClose}>Close <Key>H</Key></Btn></header>
        <div className="shell-body" ref={list}>
          {history.map((l) => (
            <p key={l.id} className={cx('log-line', l.mood && `mood-${l.mood}`, !l.name && 'is-narration')} style={{ '--accent': l.color }}>
              {l.name && <b>{l.name}</b>}<span>{l.text}</span>
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}

export function DialogueBox() {
  const { dialogue: d } = usePick('dialogue');
  const cps = useSelect((s) => CHARS_PER_SEC[s.settings.textSpeed]);
  const auto = useSelect((s) => s.settings.autoAdvance);
  const [logOpen, setLogOpen] = useState(false);
  const { shown, complete, finish } = useTypewriter(d?.id ?? -2, d?.text.length ?? 0, cps);
  const lastAdvance = useRef(0);

  const advance = () => {
    if (!d) return;
    if (!complete) {
      finish();
      return;
    }
    const now = performance.now();
    if (now - lastAdvance.current < 160) return; // a double tap advances one line, not two
    lastAdvance.current = now;
    api.advanceDialogue();
  };
  const advanceRef = useRef(advance);
  advanceRef.current = advance;

  const open = !!d;
  useEffect(() => {
    if (!open) return;
    return input.push((a) => {
      if (a === 'confirm') advanceRef.current();
      else if (a === 'skip') api.skipDialogue();
      else if (a === 'log') setLogOpen(true);
      return true;
    });
  }, [open]);

  useEffect(() => {
    if (!d || !auto || !complete || logOpen) return;
    const t = window.setTimeout(() => api.advanceDialogue(), autoAdvanceMs(d.text));
    return () => window.clearTimeout(t);
  }, [d, auto, complete, logOpen]);

  if (!d) return null;
  const narration = !d.name;
  return (
    <>
      <div className={cx('dialogue', narration && 'is-narration', d.mood && `mood-${d.mood}`)} data-dlg-id={d.id} role="dialog" aria-label={`${d.name || 'Narration'} speaking`} style={{ '--accent': d.color }} onClick={advance}>
        {!narration && <Portrait key={d.actor} actor={d.actor} name={d.name} color={d.color} monogram={d.monogram} size="xl" className="dialogue-portrait" />}
        <div className="dialogue-body">
          {!narration && <div className="nameplate"><span>{d.name}</span></div>}
          <p className="dialogue-text" aria-live="polite">{d.text.slice(0, shown)}<span className="dialogue-rest" aria-hidden="true">{d.text.slice(shown)}</span></p>
          <div className="dialogue-foot" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="link-btn" onClick={() => setLogOpen(true)}>Log <Key>H</Key></button>
            <button type="button" className="link-btn" aria-pressed={auto} onClick={() => api.updateSettings({ autoAdvance: !auto })}>Auto {auto ? 'on' : 'off'}</button>
            <button type="button" className="link-btn" onClick={() => api.skipDialogue()}>Skip <Key>K</Key></button>
            <button type="button" className={cx('advance', complete && 'ready')} aria-label="Next" tabIndex={-1} onClick={advance}><i aria-hidden="true" /></button>
          </div>
        </div>
      </div>
      {logOpen && <ConversationLog onClose={() => setLogOpen(false)} />}
    </>
  );
}

export function ChoiceMenu() {
  const { choice: c } = usePick('choice');
  const ref = useRef<HTMLDivElement>(null);
  useNav(ref, { active: !!c, focusKey: c?.id });
  if (!c) return null;
  return (
    <div className="choice" ref={ref} role="dialog" aria-label={c.prompt}>
      <p className="choice-prompt">{c.prompt}</p>
      {c.choices.map((label, i) => (
        <button key={label} type="button" className="choice-btn" data-nav="" data-autofocus={i === 0 ? '' : undefined} onClick={() => api.chooseOption(i)}>{label}</button>
      ))}
    </div>
  );
}

export function CardOverlay() {
  const { card: c } = usePick('card');
  if (!c) return null;
  return (
    <div className="card-overlay" role="status" key={c.id} onClick={() => api.dismissCard()}>
      <div className="card-inner">
        {c.sub && /^(Prologue|Chapter|Epilogue)/.test(c.sub) ? <><p>{c.sub}</p><h1>{c.text}</h1></> : <><h1>{c.text}</h1>{c.sub && <p>{c.sub}</p>}</>}
      </div>
    </div>
  );
}

export function Caption() {
  const { caption } = usePick('caption');
  return caption ? <p className="caption" key={caption} role="status"><span>{caption}</span></p> : null;
}

/** Lets the player leave a cutscene between lines, when there is no dialogue box to skip from. */
export function CutsceneSkip() {
  const visible = useSelect((s) => s.screen === 'cutscene' && !s.dialogue && !s.choice && !s.card);
  if (!visible) return null;
  return <button type="button" className="link-btn cutscene-skip" onClick={() => api.skipDialogue()}>Skip scene <Key>K</Key></button>;
}

export function ToastStack() {
  const { toasts } = usePick('toasts');
  return (
    <div className="toasts" aria-live="polite">
      {toasts.map((t) => <div className="toast" key={t.id}>{t.text}</div>)}
    </div>
  );
}

/** Confirmation requested by the session (snapshot.confirm). */
export function SessionConfirm() {
  const { confirm: c } = usePick('confirm');
  if (!c) return null;
  return <ConfirmDialog title={c.title} body={c.body} yes={c.yes} no={c.no} onYes={() => api.resolveConfirm(true)} onNo={() => api.resolveConfirm(false)} />;
}

