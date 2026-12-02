/**
 * Baccarat, one player against another: what a table's cards and state
 * mean. The program deals (`programs/solucky/src/baccarat.rs`); these only
 * read what it stored.
 */
import {
  B_A_C_C_A_R_A_T,
  BANKER_COMMISSION_BPS,
  NO_CARD,
  PRUNE_DELAY_SECONDS,
  Side,
  type Table,
  TableStatus,
} from './generated';

/** Baccarat's game kind: its `Game` holds the minimum stake and the fee. It has tables, never rounds. */
export const BACCARAT = B_A_C_C_A_R_A_T;

const RANKS = 'A23456789TJQK';
const SUITS = 'shdc';

/** A card (0 to 51) as two letters, rank then suit (`'As'`, `'Td'`), or null for a third card not drawn. */
export function cardCode(card: number): string | null {
  return card === NO_CARD ? null : `${RANKS[card % 13]}${SUITS[Math.floor(card / 13)]}`;
}

/** A hand's total: the ace 1, two to nine their number, tens and faces 0, last digit only. */
export function handTotal(cards: ArrayLike<number>): number {
  let total = 0;
  for (const card of Array.from(cards)) if (card !== NO_CARD) total += card % 13 >= 9 ? 0 : (card % 13) + 1;
  return total % 10;
}

/** The casino's 5% of a Banker win, of the stake won, rounded down like the program. */
export function commissionFor(stake: bigint): bigint {
  return (stake * BigInt(BANKER_COMMISSION_BPS)) / 10_000n;
}

/** The side a player has at a table, or null if they are not at it. */
export function sideOf(table: Table, player: string): Side | null {
  if (player === table.opener) return table.openerSide;
  if (player === table.joiner) return table.openerSide === Side.Player ? Side.Banker : Side.Player;
  return null;
}

/** Whether anyone can deal a table now: joined, and its pinned slot passed. */
export function isDealable(table: Table, slot: bigint): boolean {
  return table.status === TableStatus.Joined && slot > table.targetSlot;
}

/** Whether anyone can close a table now (`now` in ms, the cluster's clock): dealt an hour ago. */
export function isClosable(table: Table, now: number): boolean {
  return table.status === TableStatus.Dealt && now >= Number(table.dealtAt + PRUNE_DELAY_SECONDS) * 1000;
}
