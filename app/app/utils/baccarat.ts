/**
 * Baccarat's tables as the page and the server speak of them. The cards and
 * the money are on-chain (programs/solucky/src/instructions/*_table.rs):
 * the room (server/utils/baccaratRoom.ts) only reads tables there and tells
 * who watches, so nothing here is hidden from anyone.
 */
import type { PokerChat } from './poker';
import type { Who } from './profile';

/** The most seats a side has (`TABLE_MAX_SIDE`). */
export const BACCARAT_MAX_SIDE = 4;
/** The table creator's share of every pot (`TABLE_ROYALTY_BPS`). */
export const BACCARAT_ROYALTY_BPS = 1_000;
/** The formats the open form offers: seats of Player, seats of Banker. */
export const BACCARAT_FORMATS = [
  [1, 1],
  [2, 2],
  [3, 1],
  [3, 3],
] as const;

export type BaccaratOutcome = 'player' | 'banker' | 'tie';

/** A hand as it was dealt: cards as two letters (`'As'`), lamports as strings (they cross JSON). */
export interface BaccaratHand {
  /** The hand's number at its table, from 1. */
  round: number;
  player: string[];
  banker: string[];
  outcome: BaccaratOutcome;
  pot: string;
  /** What each winner got, or the entry back on a tie. */
  payout: string;
}

export interface BaccaratView {
  id: string;
  creator: Who;
  /** `open` sells seats, `dealing` waits for its slot, `dealt` shows its last hand. */
  status: 'open' | 'dealing' | 'dealt';
  entry: string;
  feeBps: number;
  /** Seats of Player and of Banker. */
  sides: [number, number];
  /** Who sits at each seat of Player, then of Banker. After a deal they are that hand's players. */
  seats: [(Who | null)[], (Who | null)[]];
  /** Hands the table plays (0: no limit) and hands dealt so far. */
  rounds: number;
  round: number;
  /** The last hand, once one was dealt. */
  hand: BaccaratHand | null;
}

/** An invitation to a table, from a player in the room. */
export interface BaccaratInvite {
  from: Who;
  id: string;
  entry: string;
  sides: [number, number];
}

export type BaccaratChat = PokerChat;

/** Whether a table still plays hands. */
export const hasHandsLeft = (table: Pick<BaccaratView, 'rounds' | 'round'>) =>
  table.rounds === 0 || table.round < table.rounds;

/** The side (0 Player, 1 Banker) a wallet sits on, or null. */
export function sideAt(table: Pick<BaccaratView, 'seats'>, address: string | null | undefined): 0 | 1 | null {
  if (!address) return null;
  const side = table.seats.findIndex((seats) => seats.some((seat) => seat?.a === address));
  return side < 0 ? null : (side as 0 | 1);
}

/** Whether a side sells a seat: on an open table, or on a dealt one with hands left, where the first to join opens the next. */
export function sellsSeat(table: BaccaratView, side: 0 | 1): boolean {
  if (table.status === 'dealt') return hasHandsLeft(table);
  return table.status === 'open' && table.seats[side].includes(null);
}

/** The seats of the hand being sold: on a dealt table with hands left they are all free again. */
export function seatsNow(table: BaccaratView): [(Who | null)[], (Who | null)[]] {
  if (table.status !== 'dealt' || !hasHandsLeft(table)) return table.seats;
  return [table.seats[0].map(() => null), table.seats[1].map(() => null)];
}

/** A hand's total: the ace 1, two to nine their number, tens and faces 0, last digit only. */
export function totalOf(cards: readonly string[]): number {
  return cards.reduce((sum, card) => sum + ('A23456789'.indexOf(card[0]!) + 1), 0) % 10;
}

/** A natural: eight or nine with the first two cards. */
export const isNatural = (cards: readonly string[]) => cards.length === 2 && totalOf(cards) >= 8;
