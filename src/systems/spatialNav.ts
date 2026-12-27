export type NavDir = 'up' | 'down' | 'left' | 'right';
export interface NavRect { left: number; top: number; right: number; bottom: number }

/**
 * Which control should a direction key move to? Picks the nearest one that lies in that direction,
 * preferring controls that line up with the current one. Up/down wrap to the other end of the list.
 */
export function nextInDirection(rects: NavRect[], from: number, dir: NavDir): number {
  const a = rects[from];
  if (!a) return dir === 'up' || dir === 'left' ? rects.length - 1 : 0;
  const vertical = dir === 'up' || dir === 'down';
  const sign = dir === 'down' || dir === 'right' ? 1 : -1;
  let best = -1;
  let bestScore = Infinity;
  rects.forEach((b, i) => {
    if (i === from) return;
    const [aMin, aMax, bMin, bMax] = vertical ? [a.top, a.bottom, b.top, b.bottom] : [a.left, a.right, b.left, b.right];
    const aMid = (aMin + aMax) / 2;
    const edge = sign > 0 ? bMin : bMax;
    // neighbours on the same row or column overlap the current control and are not "in that direction"
    if ((edge - aMid) * sign <= 0) return;
    const gap = Math.max(0, sign > 0 ? bMin - aMax : aMin - bMax);
    const [acMin, acMax, bcMin, bcMax] = vertical ? [a.left, a.right, b.left, b.right] : [a.top, a.bottom, b.top, b.bottom];
    const offAxis = Math.max(0, bcMin - acMax, acMin - bcMax);
    if (!vertical && offAxis > 0) return;
    const drift = Math.abs(bcMin - acMin);
    const score = gap + offAxis * 2 + drift * 0.05;
    if (score < bestScore) {
      bestScore = score;
      best = i;
    }
  });
  if (best >= 0) return best;
  if (!vertical) return from;
  return sign > 0 ? 0 : rects.length - 1;
}
