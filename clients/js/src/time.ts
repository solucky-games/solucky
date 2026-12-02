/** The four games, numbered as in the program (`DAILY`, `HOURLY`, `GUESS`, `ROULETTE`). */
export const GameKind = { Daily: 0, Hourly: 1, Guess: 2, Roulette: 3 } as const;
export type GameKind = (typeof GameKind)[keyof typeof GameKind];
/** The games whose rounds follow the clock. */
export type LotteryKind = typeof GameKind.Daily | typeof GameKind.Hourly | typeof GameKind.Roulette;

/** URL names of the games, indexed by `GameKind`. */
export const GAME_SLUGS = ['daily', 'hourly', 'guess', 'roulette'] as const;
export type GameSlug = (typeof GAME_SLUGS)[number];

/** The game a URL name points to, or `null`. */
export function gameFromSlug(slug: string): GameKind | null {
  const kind = GAME_SLUGS.indexOf(slug as GameSlug);
  return kind < 0 ? null : (kind as GameKind);
}

export function isLottery(kind: number): kind is LotteryKind {
  return kind !== GameKind.Guess;
}

/** Round `d` of the daily lottery runs from `d * 86 400` to `(d + 1) * 86 400` seconds. */
export const DAY_MS = 86_400_000;
/** Round `h` of the hourly lottery runs from `h * 3 600` to `(h + 1) * 3 600` seconds. */
export const HOUR_MS = 3_600_000;
/** Round `m` of the roulette runs from `m * 60` to `(m + 1) * 60` seconds. */
export const MINUTE_MS = 60_000;

/**
 * Each clock game's round length, and its label in URLs: the first `length`
 * characters of its start as an ISO date, which `rest` completes again.
 */
const CLOCKS: Record<LotteryKind, { ms: number; length: number; rest: string }> = {
  [GameKind.Daily]: { ms: DAY_MS, length: 10, rest: 'T00:00:00Z' },
  [GameKind.Hourly]: { ms: HOUR_MS, length: 13, rest: ':00:00Z' },
  [GameKind.Roulette]: { ms: MINUTE_MS, length: 16, rest: ':00Z' },
};

/** How long a round of a clock game lasts, in milliseconds. */
export function periodMs(kind: LotteryKind): number {
  return CLOCKS[kind].ms;
}

/** The round on sale at a date: days, hours or minutes since the Unix epoch (UTC). */
export function periodOf(kind: LotteryKind, date: Date | number = Date.now()): number {
  return Math.floor(Number(date) / periodMs(kind));
}

/** When a lottery round opens. */
export function periodStart(kind: LotteryKind, period: number): Date {
  return new Date(period * periodMs(kind));
}

/** When a lottery round stops selling tickets. */
export function periodEnd(kind: LotteryKind, period: number): Date {
  return new Date((period + 1) * periodMs(kind));
}

/** Milliseconds left before a lottery round closes, never negative. */
export function msUntilClose(kind: LotteryKind, period: number, now: Date | number = Date.now()): number {
  return Math.max(0, periodEnd(kind, period).getTime() - Number(now));
}

/**
 * A round's label in URLs: `YYYY-MM-DD` (daily), `YYYY-MM-DDTHH` (hourly),
 * `YYYY-MM-DDTHH:MM` (roulette), all UTC, or the Guess round number.
 */
export function formatPeriod(kind: number, period: number): string {
  if (!isLottery(kind)) return String(period);
  return periodStart(kind, period).toISOString().slice(0, CLOCKS[kind].length);
}

/** Parses a label from `formatPeriod` back to its period, or `null`. */
export function parsePeriod(kind: number, label: string): number | null {
  if (!isLottery(kind)) {
    // Guess rounds are numbered with a u32 on-chain.
    if (!/^\d{1,10}$/.test(label)) return null;
    const round = Number(label);
    return round <= 0xffff_ffff ? round : null;
  }
  const ms = Date.parse(label + CLOCKS[kind].rest);
  if (Number.isNaN(ms)) return null;
  // Only the label `formatPeriod` gives: no other spelling of the same date.
  const period = periodOf(kind, ms);
  return formatPeriod(kind, period) === label ? period : null;
}

/** `HHh MMm SSs`, as shown on the countdown. */
export function formatCountdown(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const pad = (n: number) => String(n).padStart(2, '0');
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  return `${pad(hours)}h ${pad(minutes)}m ${pad(seconds)}s`;
}
