/**
 * Poker, a tournament table: what a table's terms and money mean. The cards
 * are dealt by the site's server; the program
 * (`programs/solucky/src/instructions/poker_table.rs`) holds the buy-ins and
 * pays the places. These mirror its sums.
 */
import { AccountRole, type Address, type Instruction } from '@solana/kit';

import {
  P_O_K_E_R,
  POKER_CHIP,
  POKER_LIFE_SECONDS,
  POKER_MIN_PRIZE,
  type PokerTable,
  PokerStatus,
  type PokerTerms,
  PRUNE_DELAY_SECONDS,
} from './generated';

/** Poker's game kind: its `Game` holds the lowest buy-in and the fee. It has tables, never rounds. */
export const POKER = P_O_K_E_R;

const DEFAULT_KEY = '11111111111111111111111111111111';

/** Lamports as chips, and chips as lamports. */
export const chipsOf = (lamports: bigint): number => Number(lamports / POKER_CHIP);
export const lamportsOfChips = (chips: number): bigint => BigInt(Math.round(chips)) * POKER_CHIP;

const share = (amount: bigint, bps: number) => (amount * BigInt(bps)) / 10_000n;

/**
 * How a pot is paid, like the program: the house's fee and the creator's
 * royalty come off it, and the rest goes to the paid places, as many as the
 * terms pay or as there are players. A share without a place, and what
 * rounding leaves, go to first place.
 */
export function prizeSplit(
  pot: bigint,
  feeBps: number,
  terms: Pick<PokerTerms, 'royaltyBps' | 'payoutBps'>,
  players: number,
): { fee: bigint; royalty: bigint; prize: bigint; payouts: bigint[] } {
  const fee = share(pot, feeBps);
  const royalty = share(pot, terms.royaltyBps);
  const prize = pot - fee - royalty;
  const places = Math.min(terms.payoutBps.filter((bps) => bps > 0).length, players);
  const payouts = terms.payoutBps.slice(0, places).map((bps) => share(prize, bps));
  if (payouts.length) payouts[0]! += prize - payouts.reduce((sum, payout) => sum + payout, 0n);
  return { fee, royalty, prize, payouts };
}

/**
 * Whether the program takes these prizes: at the smallest table, two players
 * at the lowest buy-in, the last paid place is still worth paying.
 */
export function prizesPayable(
  terms: Pick<PokerTerms, 'minBuyIn' | 'royaltyBps' | 'payoutBps'>,
  feeBps: number,
): boolean {
  const { prize } = prizeSplit(terms.minBuyIn * 2n, feeBps, terms, 2);
  const last = terms.payoutBps.filter((bps) => bps > 0).at(-1) ?? 0;
  return share(prize, last) >= POKER_MIN_PRIZE;
}

/** The wallets at a table's taken seats, in seat order. */
export function seatedAt(table: Pick<PokerTable, 'seats'>): Address[] {
  return table.seats.filter((seat) => seat !== DEFAULT_KEY);
}

/** An instruction with wallets to pay after its accounts: the places of a settle, the seats of a refund. */
export function withWallets<T extends Instruction>(instruction: T, wallets: readonly Address[]): T {
  return {
    ...instruction,
    accounts: [...(instruction.accounts ?? []), ...wallets.map((address) => ({ address, role: AccountRole.WRITABLE }))],
  };
}

/** Whether a table still sells chips (`now` in ms, the cluster's clock). */
export function isPokerSelling(table: PokerTable, now: number): boolean {
  if (table.status === PokerStatus.Open) return true;
  return table.status === PokerStatus.Playing && now < (Number(table.startedAt) + table.terms.lateSeconds) * 1000;
}

/** Whether anyone can refund a table now: not settled a day after it opened, or started. */
export function isPokerRefundable(table: PokerTable, now: number): boolean {
  const from = table.startedAt > table.openedAt ? table.startedAt : table.openedAt;
  return (
    (table.status === PokerStatus.Open || table.status === PokerStatus.Playing) &&
    now >= Number(from + POKER_LIFE_SECONDS) * 1000
  );
}

/** Whether anyone can close a table now: paid or refunded an hour ago. */
export function isPokerClosable(table: PokerTable, now: number): boolean {
  return (
    (table.status === PokerStatus.Settled || table.status === PokerStatus.Refunded) &&
    now >= Number(table.settledAt + PRUNE_DELAY_SECONDS) * 1000
  );
}
