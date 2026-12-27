import { useEffect, useRef, type RefObject } from 'react';
import { input, type Action } from '../systems/input';
import { nextInDirection, type NavDir } from '../systems/spatialNav';

export interface NavOptions {
  onBack?: () => void;
  onMenu?: () => void;
  onTab?: (d: -1 | 1) => void;
  active?: boolean;
  /** re-focus the first item when this key changes */
  focusKey?: string | number;
}

const navItems = (root: HTMLElement) =>
  Array.from(root.querySelectorAll<HTMLElement>('[data-nav]')).filter((e) => !e.hasAttribute('hidden') && e.getClientRects().length > 0);

function stepRange(el: HTMLInputElement, dir: 1 | -1) {
  const step = parseFloat(el.step || '1') || 1;
  const min = parseFloat(el.min || '0');
  const max = parseFloat(el.max || '100');
  const v = Math.max(min, Math.min(max, parseFloat(el.value) + dir * step));
  // React tracks the last value it wrote, so the native setter is needed for onChange to fire
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(el, String(v));
  el.dispatchEvent(new Event('input', { bubbles: true }));
}

function moveFocus(root: HTMLElement, dir: NavDir) {
  const items = navItems(root);
  if (!items.length) return;
  if (items.length === 1) {
    // nothing to move to: let the keys read the page instead
    if (dir === 'up' || dir === 'down') root.querySelector('.shell-body')?.scrollBy({ top: dir === 'up' ? -90 : 90 });
    return;
  }
  const from = items.indexOf(document.activeElement as HTMLElement);
  const next = items[nextInDirection(items.map((e) => e.getBoundingClientRect()), from, dir)];
  next.focus({ preventScroll: true });
  next.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}

/** Registers an input-stack handler that moves DOM focus between `[data-nav]` elements inside `ref`. */
export function useNav(ref: RefObject<HTMLElement | null>, o: NavOptions = {}): void {
  const opt = useRef(o);
  opt.current = o;

  useEffect(() => input.push((a: Action) => {
    const cfg = opt.current;
    const root = ref.current;
    if (cfg.active === false || !root) return false;
    const focused = document.activeElement as HTMLElement | null;
    switch (a) {
      case 'left':
      case 'right':
        if (focused instanceof HTMLInputElement && focused.type === 'range') stepRange(focused, a === 'left' ? -1 : 1);
        else moveFocus(root, a);
        return true;
      case 'up':
      case 'down': moveFocus(root, a); return true;
      case 'confirm':
        if (focused && root.contains(focused) && focused.hasAttribute('data-nav')) focused.click();
        else navItems(root)[0]?.click();
        return true;
      case 'back': cfg.onBack?.(); return true;
      case 'menu': cfg.onMenu?.(); return true;
      case 'tabPrev': cfg.onTab?.(-1); return true;
      case 'tabNext': cfg.onTab?.(1); return true;
      default: return false;
    }
  }), [ref]);

  useEffect(() => {
    const t = window.setTimeout(() => {
      const root = ref.current;
      if (!root) return;
      (root.querySelector<HTMLElement>('[data-autofocus]') ?? root.querySelector<HTMLElement>('.shell-body [data-nav]') ?? navItems(root)[0])?.focus({ preventScroll: true });
    }, 0);
    return () => window.clearTimeout(t);
  }, [ref, o.focusKey]);
}
