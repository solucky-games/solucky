import { type Board, closestStaked, leadShare, raised } from '@solucky/client';

/**
 * The roulette's casino wheel and table: pocket colors, who owns which part
 * of the wheel, and the run of the ball as it comes to rest. Angles are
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

/** A stable color for a wallet's chips, among `count`, from its address. */
export function chipTone(address: string, count: number): number {
  let hash = 0;
  for (const char of address) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return hash % count;
}

/**
 * A stake as it fits on a chip's face: SOL with three digits at most, and no
 * leading zero (`.05`, `1.5`, `12`). Empty for no stake.
 */
export function chipLabel(lamports: bigint): string {
  if (lamports <= 0n) return '';
  const sol = Number(lamports) / 1e9;
  if (sol >= 100) return String(Math.round(sol));
  if (sol < 0.001) return '<.001';
  const text = sol >= 10 ? sol.toFixed(1) : sol >= 1 ? sol.toFixed(2) : sol.toPrecision(2);
  return text.replace(/\.?0+$/, '').replace(/^0\./, '.') || '0';
}

/** The chips of a table whose minimum bet is `min` lamports: from a fiftieth of it (red at the minimum) to five times. */
export function chipRack(min: bigint): bigint[] {
  return [min / 50n, min / 10n, min / 2n, min, min * 5n].filter((chip) => chip > 0n);
}

/** A slip, lamports by number, from the taps that built it: each adds its chip to every one of its numbers. */
export function slipOf(taps: readonly { numbers: readonly number[]; stake: bigint }[]): Map<number, bigint> {
  const slip = new Map<number, bigint>();
  for (const { numbers, stake } of taps) for (const n of numbers) slip.set(n, (slip.get(n) ?? 0n) + stake);
  return slip;
}

/**
 * Who owns the wheel: for each pocket, the staked number that wins if the
 * ball stops there (the closest around the wheel), or `null` on an empty board.
 */
export function wheelTerritory(top: readonly bigint[]): (number | null)[] {
  return top.map((_, pocket) => closestStaked(top, pocket));
}

/** Whose each pocket is: yours where you lead the number closest to it, another player's, or nobody's yet. */
export type Owner = 'mine' | 'other' | null;

/** Each pocket's owner on `top` for the stakes `mine`, as the wheel's bands and the felt's tints show it. */
export function pocketOwners(top: readonly bigint[], mine: readonly bigint[]): Owner[] {
  return wheelTerritory(top).map((n) => (n === null ? null : mine[n] === top[n] ? 'mine' : 'other'));
}

/**
 * Your chance, for each number, if you added `chip` to it: the share of the
 * wheel you would lead. `before` is what you have on-chain, `after` that
 * with the chips you are about to place.
 */
export function chancesWith(board: Board, before: readonly bigint[], after: readonly bigint[], chip: bigint): number[] {
  // ponytail: 100 leadShare runs, about a million steps on a sparse board; fine once per board or slip change. An incremental territory if it ever shows in a profile.
  return after.map((stake, n) => {
    const next = [...after];
    next[n] = stake + chip;
    return leadShare(raised(board, before, next).top, next);
  });
}

/**
 * Where a chip wins the most of the wheel, by its `chances` (`chancesWith`):
 * up to `count` numbers, and among equals the ones farthest from every bet
 * on `top` first, the middle of the biggest open gap. None when every number
 * gives the same chance.
 */
export function bestSpots(chances: readonly number[], top: readonly bigint[], count = 3): number[] {
  if (!chances.length || Math.max(...chances) <= Math.min(...chances)) return [];
  const gap = (n: number) => {
    const m = closestStaked(top, n);
    if (m === null) return top.length;
    const d = Math.abs(n - m);
    return Math.min(d, top.length - d);
  };
  return chances
    .map((chance, n) => ({ n, chance, gap: gap(n) }))
    .sort((a, b) => b.chance - a.chance || b.gap - a.gap)
    .slice(0, count)
    .map(({ n }) => n);
}
