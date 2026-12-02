import type { Who } from './profile';

/** Seconds a player has for each move; then they stand. */
export const TURN_SECONDS = 20;

/** A hand of blackjack as one of its two players sees it (server/utils/blackjack.ts). */
export interface BlackjackHand {
  /** Your cards (`'As'`, `'Td'`…) and their total. */
  you: string[];
  total: number;
  /** The opponent's cards, null where face down, and their total once the hand is over. */
  them: (string | null)[];
  theirs: number | null;
  /** The opponent: a signed-in player with a profile, or only their flag. */
  who: Who | null;
  cc: string | null;
  /** Whose move it is, or null once the hand is over. */
  turn: 'you' | 'them' | null;
  /** Milliseconds left for the move. */
  ms: number;
  result: 'win' | 'lose' | 'push' | null;
  /** The opponent left the table. */
  gone: boolean;
  /** Hands won at this table: yours, theirs. */
  score: [number, number];
  /** Who asked for another hand: you, them. */
  again: [boolean, boolean];
}

/** What the live socket says about your blackjack table: waiting for an opponent, or a hand. */
export type BlackjackView = { q: true } | BlackjackHand;
