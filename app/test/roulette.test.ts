import { emptyBoard } from '@solucky/client';
import { describe, expect, it } from 'vitest';

import {
  bestSpots,
  chancesWith,
  chipLabel,
  chipRack,
  chipTone,
  easeOut,
  landingRun,
  normalizeAngle,
  outsideBets,
  pocketOwners,
  pocketColor,
  slipOf,
  wheelTerritory,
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

  it('racks chips around the minimum bet and stacks taps into a slip', () => {
    expect(chipRack(100_000_000n)).toEqual([2_000_000n, 10_000_000n, 50_000_000n, 100_000_000n, 500_000_000n]);
    // A minimum too small to divide leaves no zero chip.
    expect(chipRack(5n)).toEqual([2n, 5n, 25n]);
    const slip = slipOf([
      { numbers: [7], stake: 10n },
      { numbers: [7, 8], stake: 5n },
    ]);
    expect([...slip]).toEqual([
      [7, 15n],
      [8, 5n],
    ]);
  });

  it('writes a stake short enough for a chip', () => {
    expect(chipLabel(0n)).toBe('');
    expect(chipLabel(50_000_000n)).toBe('.05');
    expect(chipLabel(100_000_000n)).toBe('.1');
    expect(chipLabel(1_500_000_000n)).toBe('1.5');
    expect(chipLabel(12_000_000_000n)).toBe('12');
    expect(chipLabel(250_000_000_000n)).toBe('250');
    expect(chipLabel(1_000n)).toBe('<.001');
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

  it('gives each pocket to the closest staked number, around the wheel', () => {
    const top = emptyBoard().top;
    expect(wheelTerritory(top).every((n) => n === null)).toBe(true);
    top[10] = 5n;
    expect(wheelTerritory(top).every((n) => n === 10)).toBe(true);
    // 10 and 90 split the wheel. A pocket as far from both goes to the number before it: 50 to 10, 0 to 90.
    top[90] = 5n;
    const owners = wheelTerritory(top);
    expect(owners[1]).toBe(10);
    expect(owners[50]).toBe(10);
    expect(owners[51]).toBe(90);
    expect(owners[0]).toBe(90);
    // Past 99 the wheel goes on at 0: 99 is nine away from 90 and eleven from 10.
    expect(owners[99]).toBe(90);
    expect(owners.filter((n) => n === 10)).toHaveLength(50);
    // Leading 90 makes its half yours.
    const mine = emptyBoard().top;
    mine[90] = 5n;
    expect(pocketOwners(top, mine).filter((o) => o === 'mine')).toHaveLength(50);
    expect(pocketOwners(top, mine)[1]).toBe('other');
  });

  it('reads your chance on each number with the chip in hand added', () => {
    const board = emptyBoard();
    const none = emptyBoard().top;
    // Alone on the board, any number wins the whole wheel.
    expect(chancesWith(board, none, none, 1n).every((c) => c === 1)).toBe(true);
    // Someone has 5 on 50: a chip anywhere else splits the wheel with it, half each, wherever it goes.
    board.top[50] = 5n;
    board.ties[50] = 1;
    const chances = chancesWith(board, none, none, 1n);
    expect(chances[0]).toBe(0.5);
    expect(chances[51]).toBe(0.5);
    // A chip under the top stake leads nothing; outbidding it takes its whole territory.
    expect(chances[50]).toBe(0);
    expect(chancesWith(board, none, none, 6n)[50]).toBe(1);
    // Every free number gives half: the best are the middle of the gap, opposite 50.
    expect(bestSpots(chances, board.top)).toEqual([0, 1, 99]);
    // Outbidding 50 beats them all.
    expect(bestSpots(chancesWith(board, none, none, 6n), board.top)[0]).toBe(50);
    // Alone on the board, no number is better than another.
    expect(bestSpots(chancesWith(emptyBoard(), none, none, 1n), none)).toEqual([]);
  });

  it('gives each wallet the same chip color every time', () => {
    const a = 'GLoXKgx8etS8tZCyDxi3L5cZ2KqAVaYdA8rZBSAoJYw1';
    expect(chipTone(a, 5)).toBe(chipTone(a, 5));
    expect(chipTone(a, 5)).toBeGreaterThanOrEqual(0);
    expect(chipTone(a, 5)).toBeLessThan(5);
  });
});
