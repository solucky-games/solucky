import type { PokerTerms as ChainTerms } from '@solucky/client';

import { formatNumber } from './format';
import { nameOf, type Who } from './profile';

/** Seconds a player has for each move; then they check, or fold to a bet. */
export const POKER_TURN_SECONDS = 25;

/**
 * The name the house's player goes by at the tables (server/utils/pokerRoom.ts):
 * no player can take it, since names with "solucky" are kept for the site.
 */
export const POKER_HOUSE_NAME = 'SoluckyHouse';

/** Whether a player is the house's. */
export const isHouse = (who: Pick<Who, 'name'> | null | undefined) => who?.name === POKER_HOUSE_NAME;

/** The most seats a table has (the program's `POKER_MAX_SEATS`). */
export const POKER_MAX_SEATS = 9;

/** The longest line of chat. */
export const POKER_CHAT_LENGTH = 200;

/** A table's terms, set by its creator when it opens. Amounts in chips. */
export interface PokerTerms {
  seats: number;
  minBuy: number;
  maxBuy: number;
  smallBlind: number;
  /** The blinds double every this many seconds; 0 keeps them. */
  levelSeconds: number;
  /** Seconds after the first hand in which players may still sit or buy more chips. */
  lateSeconds: number;
  /** The creator's share of the chips sold, in basis points (at most 3000). */
  royaltyBps: number;
  /** The share of the prize of the first, second and third place, in basis points; 0 for a place that is not paid. */
  payoutBps: [number, number, number];
}

/** A table's terms as the program takes them: a table chip is a chip. */
export function chainTerms(terms: PokerTerms): ChainTerms {
  return {
    seats: terms.seats,
    minBuyIn: BigInt(terms.minBuy),
    maxBuyIn: BigInt(terms.maxBuy),
    smallBlind: BigInt(terms.smallBlind),
    levelSeconds: terms.levelSeconds,
    lateSeconds: terms.lateSeconds,
    royaltyBps: terms.royaltyBps,
    payoutBps: terms.payoutBps,
  };
}

export type PokerMove = { a: 'fold' | 'check' | 'call' } | { a: 'raise'; to: number };

/** A seat as everyone sees it; `cards` are null where face down. */
export interface PokerSeatView {
  a: string;
  who: Who | null;
  cc: string | null;
  stack: number;
  /** Chips bet in this round of betting. */
  bet: number;
  folded: boolean;
  /** Sitting out: their moves are played for them until they act again. */
  away: boolean;
  cards: (string | null)[];
}

/** How a hand ended: who took what, and with which five cards at a showdown. */
export interface PokerResult {
  wins: { seat: number; amount: number; cat: number | null; best: string[] }[];
}

/** A table as one viewer sees it (server/utils/poker.ts): hole cards only their own, until a showdown. */
export interface PokerView {
  id: string;
  creator: string;
  terms: PokerTerms;
  status: 'open' | 'playing' | 'over';
  /** Before the first hand, with two players in: the milliseconds until it is dealt. */
  startMs: number | null;
  hand: number;
  blinds: [number, number];
  /** Milliseconds until the blinds double, or null if they never do. */
  levelMs: number | null;
  /** Milliseconds of late entry left; null before the first hand. */
  lateMs: number | null;
  button: number;
  /** 0 before the flop, then the flop, the turn and the river; null between hands. */
  street: number | null;
  board: string[];
  pot: number;
  /** The seat to move, and the milliseconds it has left. */
  turn: number | null;
  ms: number;
  /** What a call must match, and the lowest total a raise may reach. */
  toCall: number;
  minRaise: number;
  /** Whether you may raise: not when only a short all-in was added since you last acted. */
  mayRaise: boolean;
  seats: (PokerSeatView | null)[];
  /** Your seat, if you sit here. */
  you: number | null;
  last: PokerResult | null;
  /** Once over: the players' addresses from first place down. */
  places: string[];
  /** Once over: whether the prizes were paid on-chain. */
  paid: boolean;
}

/** A table in the lobby's list. */
export interface PokerSummary {
  id: string;
  creator: Who | null;
  terms: PokerTerms;
  status: 'open' | 'playing' | 'over';
  players: number;
  /** Chips sold so far. */
  pot: number;
  lateMs: number | null;
}

/** A line of a table's chat: `c` is the channel, viewers' or players'. */
export interface PokerChat {
  c: 'v' | 'p';
  who: Who;
  m: string;
  at: number;
}

/** A hand that ended, in the table's record: its number, the board, and who took what. */
export interface PokerHand {
  n: number;
  board: string[];
  wins: { a: string; who: Who | null; amount: number; cat: number | null }[];
}

/** What happened at a table, for its toasts. */
export type PokerNews =
  | { k: 'sat' | 'left' | 'bust'; who: Who | null; a: string }
  | { k: 'blinds'; blinds: [number, number] }
  | { k: 'over' }
  /** The prizes were paid on-chain: lamports to each place, first place first. */
  | { k: 'paid'; places: { a: string; who: Who | null; amount: string }[] };

/** Names of the hand categories, by `cat`: keys of the `poker.hands` dictionary. */
export const POKER_HANDS = [
  'high',
  'pair',
  'twoPair',
  'trips',
  'straight',
  'flush',
  'fullHouse',
  'quads',
  'straightFlush',
] as const;

/** What is happening at a table, in a line: who is to move, who won what, or how long until the first hand. */
export function pokerStatus(
  view: PokerView,
  startSeconds: number | null,
  t: (key: string, values?: Record<string, unknown>) => string,
): string {
  const name = (i: number) => nameOf(view.seats[i]?.who?.name, view.seats[i]?.a ?? '');
  if (view.status === 'over') return t('poker.over');
  if (view.status === 'open')
    return startSeconds === null ? t('poker.waiting') : t('poker.starting', { n: startSeconds });
  if (view.turn !== null)
    return view.turn === view.you ? t('poker.yourTurn') : t('poker.theirTurn', { name: name(view.turn) });
  const win = view.last?.wins[0];
  if (!win) return t('poker.nextHand');
  const chips = formatNumber(win.amount);
  return win.cat === null
    ? t('poker.wins', { name: name(win.seat), chips })
    : t('poker.winsWith', { name: name(win.seat), chips, hand: t(`poker.hands.${POKER_HANDS[win.cat]!}`) });
}
