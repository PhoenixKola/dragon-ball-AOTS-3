import { useEffect, useRef, useState } from 'react';
import { api, usePick } from '../app/store';
import { HEROES } from '../data/heroes';
import { MAPS } from '../data/maps';
import { CHAPTERS } from '../data/stages';
import { heroActorId } from '../engine/assets';
import type { SlotId, SlotInfo } from '../systems/save';
import type { HeroId } from '../types';
import { heroName } from './helpers';
import { Btn, Portrait, Shell, cx, fmtDate, fmtTime, useConfirm } from './ui';

const slotLabel = (s: SlotId) => (s === 'auto' ? 'Autosave' : `Slot ${s + 1}`);
const readable = (i: SlotInfo) => i.status === 'ok' || i.status === 'recovered';

function SlotSummary({ info }: { info: SlotInfo }) {
  if (info.status === 'empty') return <p className="hint">Empty</p>;
  if (info.status === 'corrupt') return <p className="warn">This save is damaged and no backup could be read ({info.error}). Your other slots are fine.</p>;
  const [label, title] = (CHAPTERS[info.chapter ?? 0] ?? '').split(' — ');
  return (
    <>
      <p className="slot-chapter"><b>{label}</b> {title}</p>
      <p className="slot-meta">
        <span>{info.leader ? heroName(info.leader) : ''} Lv {info.level}</span>
        <span>{info.map ? (MAPS[info.map]?.name ?? info.map) : ''}</span>
        <span>{fmtTime(info.playMs ?? 0)} played</span>
        <span>{fmtDate(info.savedAt)}</span>
      </p>
      {info.status === 'recovered' && <p className="warn">The main file was damaged. This is its automatic backup.</p>}
    </>
  );
}

export function SaveLoadPanel({ canSave }: { canSave: boolean }) {
  const { slots } = usePick('slots');
  const [msg, setMsg] = useState<string | null>(null);
  const [confirmNode, ask] = useConfirm();
  const fileRef = useRef<HTMLInputElement>(null);
  const importTarget = useRef<SlotId>(0);
  useEffect(() => api.refreshSlots(), []);

  const save = async (i: SlotInfo) => {
    if (i.status !== 'empty' && !(await ask('Overwrite this save?', `${slotLabel(i.slot)} will be replaced with your current progress.`, 'Overwrite'))) return;
    const r = api.saveSlot(i.slot);
    setMsg(r.ok ? `Saved to ${slotLabel(i.slot)}.` : `Could not save: ${r.error ?? 'unknown error'}`);
  };
  const load = async (i: SlotInfo) => {
    if (canSave && !(await ask('Load this save?', 'Anything since your last save will be lost.', 'Load'))) return;
    if (!api.loadSlot(i.slot)) setMsg(`Could not load ${slotLabel(i.slot)}.`);
  };
  const remove = async (i: SlotInfo) => {
    if (!(await ask('Delete this save?', `${slotLabel(i.slot)} and its backup will be gone for good.`, 'Delete'))) return;
    api.deleteSlot(i.slot);
    setMsg(`${slotLabel(i.slot)} deleted.`);
  };
  const importFile = async (file: File | undefined) => {
    if (!file) return;
    const slot = importTarget.current;
    const text = await file.text();
    const occupied = slots.some((s) => s.slot === slot && s.status !== 'empty');
    if (occupied && !(await ask('Import over this save?', `${slotLabel(slot)} will be replaced if the file is valid.`, 'Import'))) return;
    const r = api.importFile(slot, text);
    setMsg(r.ok ? `Imported into ${slotLabel(slot)}.` : `That file was not imported: ${r.error ?? 'invalid file'}`);
  };

  return (
    <div className="slots">
      {confirmNode}
      <input ref={fileRef} type="file" accept=".json,application/json" hidden onChange={(e) => { void importFile(e.target.files?.[0]); e.target.value = ''; }} />
      {msg && <p className="notice" role="status">{msg}</p>}
      {slots.map((i) => {
        const hero = readable(i) && i.leader ? HEROES[i.leader as HeroId] : null;
        return (
          <article className={cx('slot', `slot-${i.status}`)} key={String(i.slot)}>
            {hero ? <Portrait actor={heroActorId(hero.id)} name={hero.name} color={hero.color} size="md" /> : <span className="slot-blank" aria-hidden="true" />}
            <div className="slot-info">
              <h3>{slotLabel(i.slot)}</h3>
              <SlotSummary info={i} />
            </div>
            <div className="slot-actions">
              {canSave && i.slot !== 'auto' && <Btn small primary onClick={() => void save(i)}>Save</Btn>}
              <Btn small primary={!canSave} disabled={!readable(i)} reason="Nothing to load" onClick={() => void load(i)}>Load</Btn>
              <Btn small disabled={!readable(i)} reason="Nothing to export" onClick={() => api.exportSlot(i.slot)}>Export</Btn>
              <Btn small onClick={() => { importTarget.current = i.slot; fileRef.current?.click(); }}>Import</Btn>
              <Btn small danger disabled={i.status === 'empty'} reason="Nothing to delete" onClick={() => void remove(i)}>Delete</Btn>
            </div>
          </article>
        );
      })}
    </div>
  );
}

export function SaveOverlay() {
  const { screen } = usePick('screen');
  const canSave = screen === 'world';
  return (
    <Shell title={canSave ? 'Save / Load' : 'Load Game'} onClose={() => api.closeOverlay()}>
      <SaveLoadPanel canSave={canSave} />
    </Shell>
  );
}
