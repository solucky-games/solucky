/**
 * The roulette against the house, mirrored from the program (`utils.rs`,
 * `place_bets.rs`, `draw_round.rs`, `claim_bet.rs`): what a stake wins at
 * its odds, the board a round stores after its fields, the bank's room and
 * the jackpot.
 */
import type { Address, Instruction, ReadonlyUint8Array, TransactionSigner } from '@solana/kit';

import {
  BANK_RISK_BPS,
  findBetPda,
  findGamePda,
  findPursePda,
  findRoundPda,
  getPlaceBetsInstructionAsync,
  getRoundSize,
  JACKPOT_ODDS,
  JACKPOT_SHARE_BPS,
  ROULETTE_MAX_NUMBER,
  SOLUCKY_PROGRAM_ADDRESS,
  type StakeArgs,
} from './generated';
import { GameKind } from './time';

/** Pockets on the wheel: the numbers 0 to 99. */
export const POCKETS = ROULETTE_MAX_NUMBER + 1;

const BOARD_LEN = POCKETS * 8 + 32;

/** Bytes of a roulette round's account: its fields, then its board. */
export const ROULETTE_ROUND_SIZE = getRoundSize() + BOARD_LEN;

/**
 * A roulette round's board: what its bets win, all together, if the ball
 * stops on each number; the most on one number (the bank's worst case);
 * what the winning bets were paid so far; and the jackpot the spin pays
 * them, with the bonus chips in it.
 */
export type Board = { owed: bigint[]; worst: bigint; paid: bigint; jackpot: bigint; jackpotBonus: bigint };

/** An empty board: a round nobody bet in yet. */
export function emptyBoard(): Board {
  return { owed: Array<bigint>(POCKETS).fill(0n), worst: 0n, paid: 0n, jackpot: 0n, jackpotBonus: 0n };
}

/** The board of a roulette round, from the account's full data; `null` if the round has none. */
export function readBoard(data: ReadonlyUint8Array): Board | null {
  if (data.byteLength !== ROULETTE_ROUND_SIZE) return null;
  const view = new DataView(data.buffer, data.byteOffset + getRoundSize(), BOARD_LEN);
  const at = (offset: number) => view.getBigUint64(offset, true);
  return {
    owed: Array.from({ length: POCKETS }, (_, n) => at(n * 8)),
    worst: at(POCKETS * 8),
    paid: at(POCKETS * 8 + 8),
    jackpot: at(POCKETS * 8 + 16),
    jackpotBonus: at(POCKETS * 8 + 24),
  };
}

/**
 * What `stake` on `count` numbers wins if the ball stops on one of them:
 * its fair odds, `POCKETS / count` times, less the house's `edgeBps`,
 * rounded down like the program.
 */
export function oddsWin(stake: bigint, count: number, edgeBps: number): bigint {
  return (stake * BigInt(POCKETS) * BigInt(10_000 - edgeBps)) / (BigInt(count) * 10_000n);
}

/** The multiple a stake on `count` numbers pays, to show: 98 for one number at a 2% edge. */
export function oddsOf(count: number, edgeBps: number): number {
  return (POCKETS * (10_000 - edgeBps)) / (count * 10_000);
}

/** A bet's mask: a bit for each of `numbers`. */
export function maskOf(numbers: Iterable<number>): bigint {
  let mask = 0n;
  for (const n of numbers) mask |= 1n << BigInt(n);
  return mask;
}

/** A tap on the felt: a stake on some numbers (one, a section, a colour). */
export type Tap = { numbers: readonly number[]; stake: bigint };

/** The entries of `place_bets` for a slip of taps: one per set of numbers, its stakes added up. */
export function stakeEntries(taps: readonly Tap[]): StakeArgs[] {
  const masks = new Map<bigint, bigint>();
  for (const { numbers, stake } of taps) {
    if (stake <= 0n || !numbers.length) continue;
    const mask = maskOf(numbers);
    masks.set(mask, (masks.get(mask) ?? 0n) + stake);
  }
  return [...masks].map(([mask, stake]) => ({ mask, stake }));
}

/** What `entries` win on each number, added up like the program does. */
export function winsOf(entries: readonly StakeArgs[], edgeBps: number): bigint[] {
  const wins = Array<bigint>(POCKETS).fill(0n);
  for (const { mask, stake } of entries) {
    const numbers = wins.flatMap((_, n) => ((BigInt(mask) >> BigInt(n)) & 1n ? [n] : []));
    const win = oddsWin(BigInt(stake), numbers.length, edgeBps);
    for (const n of numbers) wins[n]! += win;
  }
  return wins;
}

/**
 * How much more the bank can owe right now: the share of its chips it may
 * hold, less what it holds. The program also counts the chips about to be
 * staked, so a bet a little bigger can still pass.
 */
export function bankRoom({ chips, held }: { chips: bigint; held: bigint }): bigint {
  const room = (chips * BigInt(BANK_RISK_BPS)) / 10_000n - held;
  return room > 0n ? room : 0n;
}

/** The 90% of the jackpot a hit pays, rounded down like the program. */
export function jackpotFor(carry: bigint): bigint {
  return (carry * BigInt(JACKPOT_SHARE_BPS)) / 10_000n;
}

/** Whether a round's spin hit the jackpot: its randomness's second u64 LE, modulo `JACKPOT_ODDS`. */
export function hitsJackpot(randomness: ReadonlyUint8Array): boolean {
  return new DataView(randomness.buffer, randomness.byteOffset + 8, 8).getBigUint64(0, true) % JACKPOT_ODDS === 0n;
}

/**
 * A `place_bets` instruction with its game, round, purse and bet accounts
 * (the bank's is found by the generated builder). `owner`'s purse pays and
 * the bet is theirs; `buyer` signs: the owner, or the browser key their
 * purse lets play.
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
