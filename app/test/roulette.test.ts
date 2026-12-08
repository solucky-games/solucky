import { describe, expect, it } from 'vitest';

import {
  chipLabel,
  chipRack,
  easeOut,
  landingRun,
  normalizeAngle,
  outsideBets,
  pocketColor,
} from '../app/utils/roulette';

describe('roulette', () => {
  it('colors the pockets green, red and black', () => {
    expect(pocketColor(0)).toBe('green');
    expect(pocketColor(1)).toBe('red');
    expect(pocketColor(2)).toBe('black');
    expect(pocketColor(99)).toBe('red');
  });

  it('lays the outside bets out as at a casino, 0 in none', () => {
    const [thirds, chances] = outsideBets(100);
    const ends = (bet: { numbers: number[] }) => [bet.numbers[0], bet.numbers.at(-1), bet.numbers.length];
    expect(thirds!.map(ends)).toEqual([
      [1, 33, 33],
      [34, 66, 33],
      [67, 99, 33],
    ]);
    expect(chances!.map((bet) => bet.name)).toEqual([null, 'even', 'red', 'black', 'odd', null]);
    expect(chances!.map(ends)).toEqual([
      [1, 49, 49],
      [2, 98, 49],
      [1, 99, 50],
      [2, 98, 49],
      [1, 99, 50],
      [50, 99, 50],
    ]);
    expect(chances![2]!.numbers.every((n) => pocketColor(n) === 'red')).toBe(true);
  });

  it('racks chips around the minimum bet', () => {
    expect(chipRack(10n)).toEqual([10n, 50n, 100n, 500n, 1_000n]);
    // A minimum between denominations starts at the next one up.
    expect(chipRack(60n)).toEqual([100n, 500n, 1_000n, 10_000n, 50_000n]);
  });

  it('writes a stake short enough for a chip', () => {
    expect(chipLabel(0n)).toBe('');
    expect(chipLabel(50n)).toBe('50');
    expect(chipLabel(1_500n)).toBe('1.5K');
    expect(chipLabel(12_000n)).toBe('12K');
    expect(chipLabel(250_000n)).toBe('250K');
    expect(chipLabel(1_250_000n)).toBe('1.25M');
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
});
