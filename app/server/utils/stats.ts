/**
 * The leaderboard: what each wallet won, lost and drew, and what it was
 * paid, from the finished games the crank reads on Solana (`GameResult`,
 * clients/js/src/results.ts). Kept beside the profiles, in the Durable
 * Object's storage on Cloudflare (one place, so a game counts once) or in
 * .data/stats on Node.
 *
 * Keys: `d:<ref>` a game already counted; `s:<address>` a wallet's totals,
 * all time and this week; `h:<address>` its latest games; `l:<when>:<game>`
 * a board's top 100, `<when>` being `all` or `w<week>`, `<game>` a kind or
 * `*` for every game.
 */
import { isAddress } from '@solana/kit';
import type { GameResult } from '@solucky/client';

/** A wallet's count at one game, or at all of them. */
export interface Tally {
  w: number;
  l: number;
  d: number;
  /** Lamports won. */
  won: number;
}

export interface Stats {
  /** The week `wk` counts (`weekOf`). */
  week: number;
  all: Record<string, Tally>;
  wk: Record<string, Tally>;
}

/** A game in a wallet's history: when it was counted (ms). */
export interface Played {
  g: number;
  ref: string;
  o: 'w' | 'l' | 'd';
  won: number;
  at: number;
}

export type BoardRow = Tally & { a: string };

/** How many games a wallet's history keeps, and the players a board ranks. */
export const HISTORY = 50;
export const BOARD = 100;

const store = () => useStorage('stats');

/** The week a time falls in (ms): weeks start on Monday at 00:00 UTC (1970-01-01 was a Thursday). */
export const weekOf = (ms: number) => Math.floor((Math.floor(ms / 86_400_000) + 3) / 7);

/** A board's key: this week's or all time, for a game or for all of them (`*`). */
export const boardKey = (when: 'all' | number, game: number | '*') =>
  `l:${when === 'all' ? 'all' : `w${when}`}:${game}`;

/** Most won first, then most wins. */
const rank = (a: BoardRow, b: BoardRow) => b.won - a.won || b.w - a.w;

/** The crank's results, or null: every one well formed. */
export function parseResults(value: unknown): GameResult[] | null {
  if (!Array.isArray(value) || value.length > 1_000) return null;
  const whole = (n: unknown) => Number.isSafeInteger(n) && (n as number) >= 0;
  for (const result of value as Partial<GameResult>[]) {
    if (!whole(result?.g) || typeof result.ref !== 'string' || result.ref.length > 100) return null;
    if (!Array.isArray(result.players) || !result.players.length || result.players.length > 16) return null;
    for (const player of result.players)
      if (!isAddress(player?.a) || !['w', 'l', 'd'].includes(player.o) || !whole(player.won)) return null;
  }
  return value as GameResult[];
}

function add(tallies: Record<string, Tally>, key: string, o: Played['o'], won: number): Tally {
  const tally = (tallies[key] ??= { w: 0, l: 0, d: 0, won: 0 });
  tally[o]++;
  tally.won += won;
  return tally;
}

async function place(key: string, row: BoardRow) {
  const board = ((await store().getItem<BoardRow[]>(key)) ?? []).filter((other) => other.a !== row.a);
  board.push(row);
  await store().setItem(key, board.sort(rank).slice(0, BOARD));
}

async function count(result: GameResult, now: number) {
  const week = weekOf(now);
  for (const { a, o, won } of result.players) {
    const stats = (await store().getItem<Stats>(`s:${a}`)) ?? { week, all: {}, wk: {} };
    if (stats.week !== week) Object.assign(stats, { week, wk: {} });
    const totals = [
      ['all', String(result.g), add(stats.all, String(result.g), o, won)],
      ['all', '*', add(stats.all, '*', o, won)],
      [week, String(result.g), add(stats.wk, String(result.g), o, won)],
      [week, '*', add(stats.wk, '*', o, won)],
    ] as const;
    await store().setItem(`s:${a}`, stats);
    const history = (await store().getItem<Played[]>(`h:${a}`)) ?? [];
    history.unshift({ g: result.g, ref: result.ref, o, won, at: now });
    await store().setItem(`h:${a}`, history.slice(0, HISTORY));
    for (const [when, game, tally] of totals)
      await place(boardKey(when, game === '*' ? '*' : Number(game)), { a, ...tally });
  }
}

// The object answers several requests at once, between their awaits: the
// writes go one after the other, so two passes never count the same game.
let writing = Promise.resolve();

/**
 * Counts the games not counted yet. The crank reports a match or a table on
 * every pass until it closes, so most of them were.
 */
export function saveResults(results: GameResult[], now = Date.now()): Promise<void> {
  const run = writing.then(async () => {
    for (const result of results) {
      // ponytail: `d:` keys are never pruned; drop the old ones if the storage grows.
      if (await store().hasItem(`d:${result.ref}`)) continue;
      await store().setItem(`d:${result.ref}`, now);
      await count(result, now);
    }
  });
  writing = run.catch(() => {});
  return run;
}

/** A board's rows, this week's if it is still this week. */
export async function readBoard(when: 'all' | 'week', game: number | '*', now = Date.now()): Promise<BoardRow[]> {
  return (await store().getItem<BoardRow[]>(boardKey(when === 'all' ? 'all' : weekOf(now), game))) ?? [];
}

/** A wallet's totals (this week's emptied once the week is over) and latest games. */
export async function readStats(address: string, now = Date.now()) {
  const stats = await store().getItem<Stats>(`s:${address}`);
  const history = (await store().getItem<Played[]>(`h:${address}`)) ?? [];
  return { all: stats?.all ?? {}, week: stats?.week === weekOf(now) ? stats.wk : {}, history };
}

/** Forgets a wallet: its totals, its games and its rows on every board. */
export async function deleteStats(address: string) {
  await store().removeItem(`s:${address}`);
  await store().removeItem(`h:${address}`);
  for (const key of await store().getKeys('l:')) {
    const board = (await store().getItem<BoardRow[]>(key)) ?? [];
    if (board.some((row) => row.a === address))
      await store().setItem(
        key,
        board.filter((row) => row.a !== address),
      );
  }
}
