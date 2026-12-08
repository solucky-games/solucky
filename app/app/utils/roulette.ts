import { POCKETS, type Tap } from '@solucky/client';

import { chipFace, DENOMINATIONS } from './chips';

/**
 * The roulette's casino wheel and table: pocket colors, the outside bets,
 * the rack of chips, and the run of the ball as it comes to rest. Angles are
 * degrees, clockwise from the top; the wheel turns clockwise and the ball
 * runs the other way.
 */

/** A pocket's color, on the wheel and on the table: 0 green, then red and black in turn. */
export function pocketColor(n: number): 'green' | 'red' | 'black' {
  if (n === 0) return 'green';
  return n % 2 ? 'red' : 'black';
}

/** An outside bet: its name (`roulette.red`…), or none for a range of numbers. */
export interface OutsideBet {
  name: 'red' | 'black' | 'even' | 'odd' | null;
  numbers: number[];
}

/**
 * The table's outside bets on a wheel of `ring` numbers, in rows, as at a
 * casino: thirds of the numbers, then the low half, even, red, black, odd
 * and the high half. 0 is in none. Around a wheel numbered in order the
 * colors alternate, so red is odd and black is even.
 */
export function outsideBets(ring: number): OutsideBet[][] {
  const top = ring - 1;
  const half = Math.floor(top / 2);
  const third = Math.floor(top / 3);
  const span = (lo: number, hi: number) => Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
  const all = span(1, top);
  const where = (name: OutsideBet['name'], keep: (n: number) => boolean) => ({ name, numbers: all.filter(keep) });
  return [
    [span(1, third), span(third + 1, 2 * third), span(2 * third + 1, top)].map((numbers) => ({ name: null, numbers })),
    [
      { name: null, numbers: span(1, half) },
      where('even', (n) => n % 2 === 0),
      where('red', (n) => pocketColor(n) === 'red'),
      where('black', (n) => pocketColor(n) === 'black'),
      where('odd', (n) => n % 2 === 1),
      { name: null, numbers: span(half + 1, top) },
    ],
  ];
}

/** The angle `x` brought into 0 (included) to 360 (excluded). */
export function normalizeAngle(x: number): number {
  return ((x % 360) + 360) % 360;
}

/**
 * How far the ball still runs, backwards, to stop in a pocket: it rests in
 * the pocket at `pocketAngle` on the wheel once `ballAt - run` equals the
 * wheel's angle then plus `pocketAngle`. Of the runs that do, the one
 * closest to `wanted` (what its speed carries it), never less than a turn.
 */
export function landingRun(ballAt: number, wheelAtEnd: number, pocketAngle: number, wanted: number): number {
  const base = normalizeAngle(ballAt - wheelAtEnd - pocketAngle);
  return base + 360 * Math.max(1, Math.round((wanted - base) / 360));
}

/** Ease-out cubic: fast at first, settling at the end; its speed at the start is 3. */
export function easeOut(s: number): number {
  const t = Math.min(1, Math.max(0, s));
  return 1 - (1 - t) ** 3;
}

/** A stake as it fits on a chip's face (`50`, `1.5K`, `12K`). Empty for no stake. */
export function chipLabel(chips: bigint): string {
  return chips <= 0n ? '' : chipFace(chips);
}

/** The rack of a table whose minimum bet is `min` chips: the five smallest denominations from it up. */
export function chipRack(min: bigint): bigint[] {
  return DENOMINATIONS.map((d) => BigInt(d.value))
    .filter((value) => value >= min)
    .reverse()
    .slice(0, 5);
}

/**
 * A bet's chips as they would stand on the felt, read back from what it wins
 * on each number (all a `Bet` account keeps): the outside bets it covers
 * whole, the widest first, then single numbers for the rest. Stakes that
 * win the same are the same bet, so this is what the bet is worth, if not
 * always how it was tapped (red and odd cover the same numbers).
 */
export function betTaps(wins: readonly bigint[], edgeBps: number): Tap[] {
  const left = [...wins];
  const stakeOf = (win: bigint, count: number) => {
    const per = BigInt(POCKETS) * BigInt(10_000 - edgeBps);
    return (win * BigInt(count) * 10_000n + per - 1n) / per;
  };
  const taps: Tap[] = [];
  const wide = outsideBets(POCKETS)
    .flat()
    .sort((a, b) => b.numbers.length - a.numbers.length);
  for (const { numbers } of wide) {
    const win = numbers.reduce((low, n) => (left[n]! < low ? left[n]! : low), left[numbers[0]!]!);
    if (win <= 0n) continue;
    for (const n of numbers) left[n]! -= win;
    taps.push({ numbers, stake: stakeOf(win, numbers.length) });
  }
  left.forEach((win, n) => win > 0n && taps.push({ numbers: [n], stake: stakeOf(win, 1) }));
  return taps;
}
