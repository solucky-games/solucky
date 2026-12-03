/**
 * Blackjack between two sides: what a table's money means. The cards are
 * dealt by the site's server; the program
 * (`programs/solucky/src/instructions/blackjack_table.rs`) holds the entries
 * and pays the side that won. These mirror its sums.
 */
import {
  B_L_A_C_K_J_A_C_K,
  BLACKJACK_CREATOR_BPS,
  BLACKJACK_LIFE_SECONDS,
  type BlackjackTable,
  BlackjackStatus,
  PRUNE_DELAY_SECONDS,
} from './generated';

/** Blackjack's game kind: its `Game` holds the lowest entry and the fee. It has tables, never rounds. */
export const BLACKJACK = B_L_A_C_K_J_A_C_K;

/** The side a seat plays on: the first side has the first seats. */
export const sideOf = (seat: number, sides: readonly number[]): 0 | 1 => (seat < sides[0]! ? 0 : 1);

/**
 * How a pot is paid, like the program: the house's fee and the creator's
 * tenth come off it, and the `winners` of the side that won share the rest
 * equally. What rounding leaves goes to the side's first seat.
 */
export function potSplit(
  pot: bigint,
  feeBps: number,
  winners: number,
): { fee: bigint; royalty: bigint; prize: bigint; payout: bigint; dust: bigint } {
  const fee = (pot * BigInt(feeBps)) / 10_000n;
  const royalty = (pot * BigInt(BLACKJACK_CREATOR_BPS)) / 10_000n;
  const prize = pot - fee - royalty;
  const payout = prize / BigInt(winners);
  return { fee, royalty, prize, payout, dust: prize - payout * BigInt(winners) };
}

/** Whether anyone can refund a table now (`now` in ms): not settled an hour after it opened, or started. */
export function isBlackjackRefundable(table: BlackjackTable, now: number): boolean {
  const from = table.startedAt > table.openedAt ? table.startedAt : table.openedAt;
  return (
    (table.status === BlackjackStatus.Open || table.status === BlackjackStatus.Playing) &&
    now >= Number(from + BLACKJACK_LIFE_SECONDS) * 1000
  );
}

/** Whether anyone can close a table now: paid or refunded an hour ago. */
export function isBlackjackClosable(table: BlackjackTable, now: number): boolean {
  return (
    (table.status === BlackjackStatus.Settled || table.status === BlackjackStatus.Refunded) &&
    now >= Number(table.settledAt + PRUNE_DELAY_SECONDS) * 1000
  );
}
