/**
 * Blackjack between two sides, as the page and the server speak of it. The
 * rules are server/utils/blackjack.ts, the tables' room
 * server/utils/blackjackRoom.ts, the money
 * programs/solucky/src/instructions/blackjack_table.rs.
 */
import type { PokerChat } from './poker';
import type { Who } from './profile';

/** Seconds a player has to move; then they stand. */
export const TURN_SECONDS = 20;
/** The hands a side must win, as the program lists them (`BLACKJACK_TARGETS`). */
export const BLACKJACK_TARGETS = [1, 3, 5] as const;
export const BLACKJACK_MAX_SIDE = 3;
/** The table creator's share of its pot (`BLACKJACK_CREATOR_BPS`). */
export const BLACKJACK_CREATOR_BPS = 1_000;

export interface BlackjackTerms {
  /** Lamports every seat pays, as a string: it crosses JSON. */
  entry: string;
  /** Players on each side; the first side has the first seats. */
  sides: [number, number];
  /** Hands a side must win. */
  target: number;
  feeBps: number;
}

export interface BlackjackSeatView {
  a: string;
  who: Who | null;
  /** The cards as the viewer sees them: null is face down. */
  cards: (string | null)[];
  /** The hand's total, or null while a card of it is hidden from the viewer. */
  total: number | null;
  stood: boolean;
  bust: boolean;
}

/** A table as one viewer sees it; the floor shows every table as a spectator does. */
export interface BlackjackView {
  id: string;
  creator: Who;
  terms: BlackjackTerms;
  seats: (BlackjackSeatView | null)[];
  status: 'open' | 'playing' | 'over';
  /** The hand's number, from 1; 0 before the first. */
  hand: number;
  /** Hands won by each side. */
  score: [number, number];
  /** The seat to move, and the milliseconds it has left. */
  turn: number | null;
  ms: number;
  /** How the last hand ended, between hands: the side that won it, or null for a push. */
  last: { side: 0 | 1 | null } | null;
  /** The side that won the table. */
  winner: 0 | 1 | null;
  /** Whether the program has paid it. */
  paid: boolean;
  /** Your seat, if you sit here. */
  you: number | null;
}

export type BlackjackMove = { a: 'hit'; n: number } | { a: 'stand' };

/** An invitation to a table, from a player in the room. */
export interface BlackjackInvite {
  from: Who;
  id: string;
  terms: BlackjackTerms;
}

export type BlackjackChat = PokerChat;

/** The side a seat plays on. */
export const sideOfSeat = (seat: number, sides: readonly number[]): 0 | 1 => (seat < sides[0]! ? 0 : 1);
