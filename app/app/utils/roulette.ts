/**
 * The roulette's casino wheel and table: pocket colors, and the run of the
 * ball as it comes to rest. Angles are degrees, clockwise from the top; the
 * wheel turns clockwise and the ball runs the other way.
 */

/** A pocket's color, on the wheel and on the table: 0 green, then red and black in turn. */
export function pocketColor(n: number): 'green' | 'red' | 'black' {
  if (n === 0) return 'green';
  return n % 2 ? 'red' : 'black';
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
