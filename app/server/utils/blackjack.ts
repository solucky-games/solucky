/**
 * Blackjack between two sides of 1 to 3 players, with no dealer's hand: the
 * rules only, no sockets and no chain (server/utils/blackjackRoom.ts joins
 * them). Every function takes the time, so the tests play whole tables.
 *
 * Each hand is a fresh deck: two cards each, the second face down to the
 * others. The players still in take turns, a card at a time: hit or stand.
 * 21 stands by itself, over 21 is out, and a player out of time stands. A
 * side whose players are all out loses the hand at once. Otherwise, when
 * everyone has stood, the side holding the best hand wins it (a blackjack,
 * 21 in two cards, beats any other 21); equal best hands push, and the hand
 * is played again. The first side to win the table's hands takes it.
 */
import type { BlackjackSeatView, BlackjackTerms, BlackjackView } from '../../app/utils/blackjack';
import { sideOfSeat, TURN_SECONDS } from '../../app/utils/blackjack';
import type { Who } from '../../app/utils/profile';
import { shuffledDeck } from './poker';

export interface BlackjackSeat {
  a: string;
  who: Who | null;
  cards: string[];
  stood: boolean;
}

export interface BlackjackTable {
  id: string;
  creator: Who;
  terms: BlackjackTerms;
  seats: (BlackjackSeat | null)[];
  status: 'open' | 'playing' | 'over';
  hand: number;
  score: [number, number];
  deck: string[];
  /** The seat to move, or null between hands. */
  turn: number | null;
  deadline: number;
  /** The seat that moves first in the next hand. */
  first: number;
  last: { side: 0 | 1 | null } | null;
  /** When the next hand is dealt. */
  nextAt: number | null;
  winner: 0 | 1 | null;
  paid: boolean;
}

const TURN_MS = TURN_SECONDS * 1000;
/** The pause after a hand, to read it. */
export const PAUSE_MS = 4_000;

export function handValue(cards: readonly string[]): { total: number; natural: boolean } {
  let total = 0;
  let aces = 0;
  for (const card of cards) {
    const rank = card[0]!;
    if (rank === 'A') aces++;
    total += rank === 'A' ? 11 : 'TJQK'.includes(rank) ? 10 : Number(rank);
  }
  // An ace counts 11 unless that takes the hand over 21.
  while (total > 21 && aces-- > 0) total -= 10;
  return { total, natural: total === 21 && cards.length === 2 };
}

export function newTable(id: string, creator: Who, terms: BlackjackTerms): BlackjackTable {
  return {
    id,
    creator,
    terms,
    seats: Array<null>(terms.sides[0] + terms.sides[1]).fill(null),
    status: 'open',
    hand: 0,
    score: [0, 0],
    deck: [],
    turn: null,
    deadline: 0,
    first: 0,
    last: null,
    nextAt: null,
    winner: null,
    paid: false,
  };
}

export const seatOf = (table: BlackjackTable, address: string) => table.seats.findIndex((seat) => seat?.a === address);
export const isFull = (table: BlackjackTable) => table.seats.every(Boolean);

const bust = (seat: BlackjackSeat) => handValue(seat.cards).total > 21;
/** A hand's worth against another: its total, a blackjack above any other 21, and nothing once over. */
function worth(seat: BlackjackSeat): number {
  const { total, natural } = handValue(seat.cards);
  return total > 21 ? 0 : total * 2 + (natural ? 1 : 0);
}

function endHand(table: BlackjackTable, side: 0 | 1 | null, now: number) {
  table.turn = null;
  table.last = { side };
  if (side !== null && ++table.score[side] >= table.terms.target) {
    table.status = 'over';
    table.winner = side;
    table.nextAt = null;
  } else table.nextAt = now + PAUSE_MS;
}

/** Gives the move to the next seat still in after `from`, or ends the hand. */
function pass(table: BlackjackTable, from: number, now: number) {
  const seats = table.seats as BlackjackSeat[];
  const { sides } = table.terms;
  for (const side of [0, 1] as const)
    if (seats.every((seat, i) => sideOfSeat(i, sides) !== side || bust(seat)))
      return endHand(table, side === 0 ? 1 : 0, now);
  for (let step = 1; step <= seats.length; step++) {
    const next = (from + step) % seats.length;
    if (seats[next]!.stood) continue;
    table.turn = next;
    table.deadline = now + TURN_MS;
    return;
  }
  const best = [0, 1].map((side) =>
    Math.max(...seats.map((seat, i) => (sideOfSeat(i, sides) === side ? worth(seat) : 0))),
  );
  endHand(table, best[0] === best[1] ? null : best[0]! > best[1]! ? 0 : 1, now);
}

/** Deals a hand to a full table: two cards each, and the first move. */
export function dealHand(table: BlackjackTable, now: number, deck = shuffledDeck()) {
  const seats = table.seats as BlackjackSeat[];
  table.status = 'playing';
  table.hand++;
  table.deck = deck;
  table.last = null;
  table.nextAt = null;
  for (const seat of seats) seat.cards = [];
  for (let round = 0; round < 2; round++) for (const seat of seats) seat.cards.push(table.deck.pop()!);
  for (const seat of seats) seat.stood = handValue(seat.cards).total === 21;
  const first = table.first % seats.length;
  table.first = first + 1;
  pass(table, first - 1 + seats.length, now);
}

/**
 * A move by the seat whose turn it is; false if it is not. A hit names the
 * cards the player held when they pressed, so a second press that arrives
 * after the card does not draw another.
 */
export function playBlackjack(
  table: BlackjackTable,
  at: number,
  move: 'hit' | 'stand',
  now: number,
  cards = table.seats[at]?.cards.length,
): boolean {
  const seat = table.seats[at];
  if (!seat || table.turn !== at) return false;
  if (move === 'hit') {
    if (cards !== seat.cards.length) return false;
    seat.cards.push(table.deck.pop()!);
    if (handValue(seat.cards).total >= 21) seat.stood = true;
  } else seat.stood = true;
  pass(table, at, now);
  return true;
}

/** The clock: a player out of time stands, and the next hand is dealt. False if nothing was due. */
export function tick(table: BlackjackTable, now: number): boolean {
  if (table.status !== 'playing') return false;
  if (table.turn !== null && now >= table.deadline) return playBlackjack(table, table.turn, 'stand', now);
  if (table.turn === null && table.nextAt !== null && now >= table.nextAt) {
    dealHand(table, now);
    return true;
  }
  return false;
}

/** When the table next needs the clock. */
export function wakeAt(table: BlackjackTable): number | null {
  if (table.status !== 'playing') return null;
  return table.turn !== null ? table.deadline : table.nextAt;
}

/**
 * The table as `address` sees it, or as a spectator does (null). A hand's
 * second card is its player's alone until the hand ends or goes over 21;
 * the deck is nobody's.
 */
export function viewOf(table: BlackjackTable, address: string | null, now: number): BlackjackView {
  const shown = table.turn === null;
  const seats = table.seats.map((seat): BlackjackSeatView | null => {
    if (!seat) return null;
    const { total } = handValue(seat.cards);
    const open = shown || seat.a === address || total > 21;
    return {
      a: seat.a,
      who: seat.who,
      cards: seat.cards.map((card, i) => (open || i !== 1 ? card : null)),
      total: open && seat.cards.length ? total : null,
      stood: seat.stood,
      bust: total > 21,
    };
  });
  const you = address === null ? -1 : seatOf(table, address);
  return {
    id: table.id,
    creator: table.creator,
    terms: table.terms,
    seats,
    status: table.status,
    hand: table.hand,
    score: table.score,
    turn: table.turn,
    ms: table.turn === null ? 0 : Math.max(0, table.deadline - now),
    last: table.last,
    winner: table.winner,
    paid: table.paid,
    you: you === -1 ? null : you,
  };
}
