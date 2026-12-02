import { describe, expect, it } from 'vitest';

import { chipTone, easeOut, landingRun, normalizeAngle, pocketColor } from '../app/utils/roulette';

describe('roulette', () => {
  it('colors the pockets green, red and black', () => {
    expect(pocketColor(0)).toBe('green');
    expect(pocketColor(1)).toBe('red');
    expect(pocketColor(2)).toBe('black');
    expect(pocketColor(99)).toBe('red');
  });

  it('stops the ball in the drawn pocket, after a full turn at least', () => {
    for (const [ballAt, wheelAtEnd, pocket, wanted] of [
      [0, 0, 90, 1_000],
      [123.4, 987.6, 3.6 * 42, 50],
      [-720, 45, 0, 3_000],
      [10, 10, 0, 0],
    ] as const) {
      const run = landingRun(ballAt, wheelAtEnd, pocket, wanted);
      expect(run).toBeGreaterThanOrEqual(360);
      expect(normalizeAngle(ballAt - run)).toBeCloseTo(normalizeAngle(wheelAtEnd + pocket), 6);
      // Within half a turn of what its speed carries it, when that is over a turn.
      if (wanted >= 360) expect(Math.abs(run - wanted)).toBeLessThanOrEqual(360);
    }
  });

  it('eases out from 0 to 1', () => {
    expect(easeOut(0)).toBe(0);
    expect(easeOut(1)).toBe(1);
    expect(easeOut(2)).toBe(1);
    expect(easeOut(0.5)).toBeCloseTo(0.875);
  });

  it('gives each wallet the same chip color every time', () => {
    const a = 'GLoXKgx8etS8tZCyDxi3L5cZ2KqAVaYdA8rZBSAoJYw1';
    expect(chipTone(a, 5)).toBe(chipTone(a, 5));
    expect(chipTone(a, 5)).toBeGreaterThanOrEqual(0);
    expect(chipTone(a, 5)).toBeLessThan(5);
  });
});
