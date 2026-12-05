import type { GameResult } from '@solucky/client';
import { createStorage } from 'unstorage';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  BOARD,
  boardKey,
  deleteStats,
  parseResults,
  readBoard,
  readStats,
  saveResults,
  weekOf,
} from '../server/utils/stats';

const address = (n: number) => `${String(n).padStart(4, 'A')}${'1'.repeat(40)}`;
const [A, B] = [address(1), address(2)];
const MONDAY = Date.UTC(2026, 11, 7);
const match = (ref: string, winner = A, loser = B): GameResult =>
  ({
    g: 5,
    ref,
    players: [
      { a: winner, o: 'w', won: 190 },
      { a: loser, o: 'l', won: 0 },
    ],
  }) as GameResult;

beforeEach(() => {
  const storage = createStorage();
  vi.stubGlobal('useStorage', () => storage);
});

describe('the leaderboard', () => {
  it('starts weeks on Monday at 00:00 UTC', () => {
    expect(weekOf(MONDAY)).toBe(weekOf(MONDAY + 7 * 86_400_000 - 1));
    expect(weekOf(MONDAY - 1)).toBe(weekOf(MONDAY) - 1);
  });

  it('counts a game once, however often the crank reports it', async () => {
    await saveResults([match('m1'), match('m1')], MONDAY);
    await Promise.all([saveResults([match('m1')], MONDAY), saveResults([match('m1')], MONDAY)]);
    const { all, week, history } = await readStats(A, MONDAY);
    expect(all['5']).toEqual({ w: 1, l: 0, d: 0, won: 190 });
    expect(all['*']).toEqual(week['*']);
    expect(history).toEqual([{ g: 5, ref: 'm1', o: 'w', won: 190, at: MONDAY }]);
    expect((await readStats(B, MONDAY)).all['*']).toEqual({ w: 0, l: 1, d: 0, won: 0 });
  });

  it('ranks the most won first, keeps the top 100, and empties the week when it ends', async () => {
    await saveResults([match('m1'), match('m2', B, A), match('m3', B, A)], MONDAY);
    expect((await readBoard('week', 5, MONDAY)).map((row) => [row.a, row.won])).toEqual([
      [B, 380],
      [A, 190],
    ]);
    const nextWeek = MONDAY + 7 * 86_400_000;
    expect(await readBoard('week', '*', nextWeek)).toEqual([]);
    expect((await readStats(A, nextWeek)).week).toEqual({});
    await saveResults([match('m4')], nextWeek);
    expect((await readStats(A, nextWeek)).week['*']).toEqual({ w: 1, l: 0, d: 0, won: 190 });
    expect((await readBoard('all', '*', nextWeek)).map((row) => row.won)).toEqual([380, 380]);

    const many = Array.from({ length: BOARD + 5 }, (_, i) => match(`x${i}`, address(10 + i), A));
    await saveResults(many, nextWeek);
    expect(await readBoard('all', 5, nextWeek)).toHaveLength(BOARD);
  });

  it('forgets a wallet everywhere', async () => {
    await saveResults([match('m1')], MONDAY);
    await deleteStats(A);
    expect(await readStats(A, MONDAY)).toEqual({ all: {}, week: {}, history: [] });
    expect((await readBoard('all', '*', MONDAY)).map((row) => row.a)).toEqual([B]);
    expect(boardKey(weekOf(MONDAY), '*')).toBe(`l:w${weekOf(MONDAY)}:*`);
  });

  it('takes only well-formed results from the crank', () => {
    expect(parseResults([match('m1')])).toHaveLength(1);
    for (const bad of [
      null,
      {},
      [{ ...match('m1'), g: -1 }],
      [{ ...match('m1'), players: [] }],
      [{ ...match('m1'), players: [{ a: 'nope', o: 'w', won: 1 }] }],
      [{ ...match('m1'), players: [{ a: A, o: 'x', won: 1 }] }],
      [{ ...match('m1'), players: [{ a: A, o: 'w', won: 1.5 }] }],
    ])
      expect(parseResults(bad)).toBeNull();
  });
});
