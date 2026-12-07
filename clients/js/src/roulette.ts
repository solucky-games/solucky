/**
 * The roulette's stakes, mirrored from the program (`utils.rs`, `draw_round.rs`):
 * the board a round stores after its fields, who wins on it, and the weekly
 * pot's weekend draw.
 */
import type { Address, Instruction, ReadonlyUint8Array, TransactionSigner } from '@solana/kit';

import {
  findBetPda,
  findGamePda,
  findPursePda,
  findRoundPda,
  getPlaceBetsInstructionAsync,
  getRoundSize,
  ROULETTE_MAX_NUMBER,
  SOLUCKY_PROGRAM_ADDRESS,
  type StakeArgs,
  WEEKLY_SHARE_BPS,
} from './generated';
import { GameKind } from './time';

/** Pockets on the wheel: the numbers 0 to 99. */
export const POCKETS = ROULETTE_MAX_NUMBER + 1;

const BOARD_LEN = POCKETS * 12 + 16;

/** Bytes of a roulette round's account: its fields, then its board. */
export const ROULETTE_ROUND_SIZE = getRoundSize() + BOARD_LEN;
const DAY_MINUTES = 1_440;

/**
 * A roulette round's board. For each number, the highest stake a player has
 * on it and how many players have exactly that; then, set by the draw, the
 * winners, how many of them were paid, and the share of the weekly pot each
 * one gets.
 */
export type Board = { top: bigint[]; ties: number[]; winners: number; claimed: number; weekly: bigint };

/** An empty board: a round nobody bet in yet. */
export function emptyBoard(): Board {
  return {
    top: Array<bigint>(POCKETS).fill(0n),
    ties: Array<number>(POCKETS).fill(0),
    winners: 0,
    claimed: 0,
    weekly: 0n,
  };
}

/** The board of a roulette round, from the account's full data; `null` if the round has none. */
export function readBoard(data: ReadonlyUint8Array): Board | null {
  const at = getRoundSize();
  if (data.byteLength !== ROULETTE_ROUND_SIZE) return null;
  const view = new DataView(data.buffer, data.byteOffset + at, BOARD_LEN);
  const pockets = Array.from({ length: POCKETS }, (_, n) => n);
  return {
    top: pockets.map((n) => view.getBigUint64(n * 8, true)),
    ties: pockets.map((n) => view.getUint32(POCKETS * 8 + n * 4, true)),
    winners: view.getUint32(POCKETS * 12, true),
    claimed: view.getUint32(POCKETS * 12 + 4, true),
    weekly: view.getBigUint64(POCKETS * 12 + 8, true),
  };
}

/** A bet's mask: a bit for each of `numbers`. */
export function maskOf(numbers: Iterable<number>): bigint {
  let mask = 0n;
  for (const n of numbers) mask |= 1n << BigInt(n);
  return mask;
}

/**
 * The entries of `place_bets` for a slip of lamports by number: one entry
 * for each different stake, with every number that takes it.
 */
export function stakeEntries(slip: ReadonlyMap<number, bigint>): StakeArgs[] {
  const masks = new Map<bigint, bigint>();
  for (const [n, stake] of slip) if (stake > 0n) masks.set(stake, (masks.get(stake) ?? 0n) | (1n << BigInt(n)));
  return [...masks].map(([stake, mask]) => ({ mask, stake }));
}

/**
 * The number with a stake closest to `target` around the wheel; a tie goes
 * to the number before `target`. `null` on an empty board.
 */
export function closestStaked(top: readonly bigint[], target: number): number | null {
  for (let d = 0; d <= POCKETS / 2; d++) {
    for (const n of [(target + POCKETS - d) % POCKETS, (target + d) % POCKETS]) if (top[n]! > 0n) return n;
  }
  return null;
}

/** The board once a player's stakes go from `before` to `after` (they only go up). */
export function raised(board: Board, before: readonly bigint[], after: readonly bigint[]): Board {
  const top = [...board.top];
  const ties = [...board.ties];
  after.forEach((stake, n) => {
    if (stake === before[n]) return;
    if (stake > top[n]!) [top[n], ties[n]] = [stake, 1];
    else if (stake === top[n]) ties[n]!++;
  });
  return { ...board, top, ties };
}

/**
 * Chance that the draw lands closest to a number `mine` leads: the share of
 * the wheel's pockets that go to a number where `mine` is the top stake.
 */
export function leadShare(top: readonly bigint[], mine: readonly bigint[]): number {
  let owned = 0;
  for (let pocket = 0; pocket < POCKETS; pocket++) {
    const n = closestStaked(top, pocket);
    if (n !== null && mine[n] === top[n]) owned++;
  }
  return owned / POCKETS;
}

/**
 * Roulette rounds left in the weekend, this one included, or `null` from
 * Monday to Friday (UTC). A weekend draw hits the weekly pot with one chance
 * in this many.
 */
export function weekendMinutesLeft(period: number): number | null {
  const minute = period % DAY_MINUTES;
  // Day 0 was a Thursday; 0 is Sunday here.
  const day = (Math.floor(period / DAY_MINUTES) + 4) % 7;
  if (day === 6) return 2 * DAY_MINUTES - minute;
  return day === 0 ? DAY_MINUTES - minute : null;
}

/** The 90% of the weekly pot a weekend draw pays when it hits, rounded down like the program. */
export function weeklyFor(carry: bigint): bigint {
  return (carry * BigInt(WEEKLY_SHARE_BPS)) / 10_000n;
}

/** Whether a round's draw hit the weekly pot: its randomness's second u64 LE, modulo the minutes left. */
export function hitsWeekly(randomness: ReadonlyUint8Array, period: number): boolean {
  const left = weekendMinutesLeft(period);
  if (left === null) return false;
  const y = new DataView(randomness.buffer, randomness.byteOffset + 8, 8).getBigUint64(0, true);
  return y % BigInt(left) === 0n;
}

/**
 * A `place_bets` instruction with its game, round, purse and bet accounts.
 * `owner`'s purse pays and the bet is theirs; `buyer` signs: the owner, or
 * the browser key their purse lets play.
 */
export async function getPlaceBetsWithAccountsInstruction(
  input: {
    buyer: TransactionSigner;
    /** Whose purse pays and whose bet it is: the buyer's, unless the buyer is its browser key. */
    owner?: Address;
    period: number;
    bets: StakeArgs[];
    country: ReadonlyUint8Array;
  },
  { programAddress = SOLUCKY_PROGRAM_ADDRESS }: { programAddress?: Address } = {},
): Promise<Instruction> {
  const { buyer, period, bets, country } = input;
  const owner = input.owner ?? buyer.address;
  const [[game], [round], [purse]] = await Promise.all([
    findGamePda({ kind: GameKind.Roulette }, { programAddress }),
    findRoundPda({ kind: GameKind.Roulette, period }, { programAddress }),
    findPursePda({ owner }, { programAddress }),
  ]);
  const [bet] = await findBetPda({ round, owner }, { programAddress });
  return getPlaceBetsInstructionAsync({ buyer, purse, game, round, bet, period, bets, country }, { programAddress });
}
