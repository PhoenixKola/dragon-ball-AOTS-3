import { describe, expect, it } from 'vitest';
import { shallowEqual } from '../../src/app/store';
import { nextInDirection, type NavRect } from '../../src/systems/spatialNav';

const box = (x: number, y: number, w = 100, h = 30): NavRect => ({ left: x, top: y, right: x + w, bottom: y + h });

describe('directional focus', () => {
  // 0 1      a toolbar
  // 2 3      two columns
  // 4 5
  const grid = [box(0, 0), box(120, 0), box(0, 40), box(120, 40), box(0, 80), box(120, 80)];

  it('stays in the column when moving vertically', () => {
    expect(nextInDirection(grid, 1, 'down')).toBe(3);
    expect(nextInDirection(grid, 3, 'down')).toBe(5);
    expect(nextInDirection(grid, 5, 'up')).toBe(3);
  });
  it('stays in the row when moving horizontally and stops at its end', () => {
    expect(nextInDirection(grid, 2, 'right')).toBe(3);
    expect(nextInDirection(grid, 3, 'left')).toBe(2);
    expect(nextInDirection(grid, 3, 'right')).toBe(3);
  });
  it('wraps a plain list', () => {
    const list = [box(0, 0), box(0, 40), box(0, 80)];
    expect(nextInDirection(list, 2, 'down')).toBe(0);
    expect(nextInDirection(list, 0, 'up')).toBe(2);
  });
  it('reaches a control that is not aligned with the current one', () => {
    expect(nextInDirection([box(0, 0), box(400, 60)], 0, 'down')).toBe(1);
  });
  it('starts from the near end when nothing is focused', () => {
    expect(nextInDirection(grid, -1, 'down')).toBe(0);
    expect(nextInDirection(grid, -1, 'up')).toBe(5);
  });
});

describe('snapshot slices', () => {
  it('compares objects and arrays one level deep', () => {
    const inner = { hp: 1 };
    expect(shallowEqual({ a: inner }, { a: inner })).toBe(true);
    expect(shallowEqual({ a: inner }, { a: { hp: 1 } })).toBe(false);
    expect(shallowEqual([inner], [inner])).toBe(true);
    expect(shallowEqual([inner], [inner, inner])).toBe(false);
    expect(shallowEqual<unknown>(null, {})).toBe(false);
  });
});
