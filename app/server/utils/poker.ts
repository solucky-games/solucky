/**
 * Texas Hold'em, a tournament table: the rules, with no storage and no
 * socket (server/utils/pokerRoom.ts has those). The server shuffles and
 * deals, since nothing on-chain can keep a card hidden; the chips bought
 * on-chain are the prize, paid by the program to the places this table ends
 * with.
 *
 * Players buy chips and sit; once two sit, hands are dealt. The blinds
 * double every level. While late entry is open a player may sit or buy more
 * chips; after it, a player with no chips is out, and the table is over when
 * one player holds them all. Places follow the order players went out.
 *
 * Everything here takes `now`, so the tests and the room's timers drive the
 * clock.
 */
import {
  POKER_TURN_SECONDS,
  type PokerMove,
  type PokerResult,
  type PokerSummary,
  type PokerTerms,
  type PokerView,
} from '../../app/utils/poker';
import type { Who } from '../../app/utils/profile';

export interface PokerSeat {
  /** The player's wallet: the seat is theirs whatever socket they come back on. */
  a: string;
  who: Who | null;
  cc: string | null;
  stack: number;
  /** Chips bet in this round of betting, and in the whole hand. */
  bet: number;
  total: number;
  cards: string[];
  folded: boolean;
  acted: boolean;
  /** The bet to match when they last acted in this round: short all-ins since then reopen the betting only once they add up to a full raise. */
  faced?: number;
  /** Moves in a row the clock played for them; from two on they sit out. */
  away: number;
  /** The stack the hand started with: of two players out in one hand, the smaller went first. */
  start: number;
}

export interface PokerTable {
  id: string;
  creator: string;
  terms: PokerTerms;
  seats: (PokerSeat | null)[];
  status: 'open' | 'playing' | 'over';
  /** When the first hand is due, once two players sit. */
  startAt: number | null;
  startedAt: number | null;
  hand: number;
  button: number;
  blinds: [number, number];
  street: number | null;
  board: string[];
  deck: string[];
  turn: number | null;
  deadline: number;
  /** The bet to match, and the least a raise adds to it. */
  currentBet: number;
  minRaise: number;
  last: PokerResult | null;
  /** When the next hand is dealt. */
  nextAt: number;
  /** Addresses of the players out of chips, first out first. */
  bust: string[];
  places: string[];
  paid: boolean;
  /** Chips sold. */
  sold: number;
}

const TURN_MS = POKER_TURN_SECONDS * 1000;
/** The pause after a hand: longer when cards were shown. */
const PAUSE_MS = 3_500;
const SHOWDOWN_MS = 8_000;
const MAX_LEVEL = 16;
const RANKS = '23456789TJQKA';

/** 52 cards (`'As'`, `'Td'`…), shuffled without bias: chips here are worth SOL. */
export function shuffledDeck(): string[] {
  const deck = [...'shdc'].flatMap((suit) => [...RANKS].map((rank) => rank + suit));
  const word = new Uint32Array(1);
  for (let i = deck.length - 1; i > 0; i--) {
    // Rejection sampling: a value above the last whole multiple of the range would favour its low numbers.
    const limit = 2 ** 32 - (2 ** 32 % (i + 1));
    do crypto.getRandomValues(word);
    while (word[0]! >= limit);
    const j = word[0]! % (i + 1);
    [deck[i], deck[j]] = [deck[j]!, deck[i]!];
  }
  return deck;
}

/** A five-card hand's category (0 high card … 8 straight flush) and its score, higher wins. */
function scoreFive(cards: readonly string[]): { cat: number; score: number } {
  const ranks = cards.map((card) => RANKS.indexOf(card[0]!) + 2).sort((a, b) => b - a);
  const groups = [...new Set(ranks)]
    .map((rank) => [ranks.filter((r) => r === rank).length, rank] as const)
    .sort((a, b) => b[0] - a[0] || b[1] - a[1]);
  const flush = cards.every((card) => card[1] === cards[0]![1]);
  const wheel = ranks.join() === '14,5,4,3,2';
  const straight = groups.length === 5 && (ranks[0]! - ranks[4]! === 4 || wheel);
  const shape = groups.map(([count]) => count).join('');
  const cat =
    straight && flush
      ? 8
      : shape === '41'
        ? 7
        : shape === '32'
          ? 6
          : flush
            ? 5
            : straight
              ? 4
              : shape === '311'
                ? 3
                : shape === '221'
                  ? 2
                  : shape === '2111'
                    ? 1
                    : 0;
  const kickers = wheel ? [5, 4, 3, 2, 1] : groups.map(([, rank]) => rank);
  let score = cat;
  for (let i = 0; i < 5; i++) score = score * 15 + (kickers[i] ?? 0);
  return { cat, score };
}

/** The best five of a player's cards and the board. */
export function bestHand(cards: readonly string[]): { cat: number; score: number; best: string[] } {
  let top = { cat: -1, score: -1, best: [] as string[] };
  const pick = (from: number, chosen: string[]) => {
    if (chosen.length === 5) {
      const scored = scoreFive(chosen);
      if (scored.score > top.score) top = { ...scored, best: [...chosen] };
      return;
    }
    for (let i = from; i < cards.length; i++) pick(i + 1, [...chosen, cards[i]!]);
  };
  pick(0, []);
  return top;
}

export function newTable(id: string, creator: string, terms: PokerTerms): PokerTable {
  return {
    id,
    creator,
    terms,
    seats: Array.from({ length: terms.seats }, () => null),
    status: 'open',
    startAt: null,
    startedAt: null,
    hand: 0,
    button: 0,
    blinds: [terms.smallBlind, terms.smallBlind * 2],
    street: null,
    board: [],
    deck: [],
    turn: null,
    deadline: 0,
    currentBet: 0,
    minRaise: 0,
    last: null,
    nextAt: 0,
    bust: [],
    places: [],
    paid: false,
    sold: 0,
  };
}

export const seatOf = (table: PokerTable, address: string) => table.seats.findIndex((seat) => seat?.a === address);
const inHand = (seat: PokerSeat | null): seat is PokerSeat => !!seat && seat.cards.length > 0 && !seat.folded;
const live = (table: PokerTable) => table.seats.flatMap((seat, i) => (inHand(seat) ? [i] : []));
const fromButton = (table: PokerTable, seat: number) =>
  (seat - table.button - 1 + table.seats.length) % table.seats.length;
const stacked = (table: PokerTable) => table.seats.flatMap((seat, i) => (seat && seat.stack > 0 ? [i] : []));

/** The first seat after `from`, going round, that `fits`. */
function nextSeat(table: PokerTable, from: number, fits: (seat: PokerSeat) => boolean): number | null {
  const n = table.seats.length;
  for (let step = 1; step <= n; step++) {
    const i = (from + step) % n;
    const seat = table.seats[i];
    if (seat && fits(seat)) return i;
  }
  return null;
}

/** The end of late entry, or null before the first hand. */
export const lateEnd = (table: PokerTable) =>
  table.startedAt === null ? null : table.startedAt + table.terms.lateSeconds * 1000;

/** Whether a player may sit or buy chips now. */
export const buyOpen = (table: PokerTable, now: number) =>
  table.status === 'open' || (table.status === 'playing' && now < lateEnd(table)!);

/** The blinds at `now`: the table's, doubled once per level played. */
export function blindsAt(table: PokerTable, now: number): [number, number] {
  const { smallBlind, levelSeconds } = table.terms;
  const level =
    table.startedAt === null || levelSeconds === 0
      ? 0
      : Math.min(MAX_LEVEL, Math.floor((now - table.startedAt) / (levelSeconds * 1000)));
  return [smallBlind * 2 ** level, smallBlind * 2 ** (level + 1)];
}

/**
 * Chips bought on-chain reach the table: a new player takes `seat`, a seated
 * one adds to their stack (between hands they are in the next deal). False
 * if the seat is someone else's.
 */
export function addChips(
  table: PokerTable,
  seat: number,
  player: Pick<PokerSeat, 'a' | 'who' | 'cc'>,
  chips: number,
): boolean {
  const at = table.seats[seat];
  if (seat < 0 || seat >= table.seats.length || (at && at.a !== player.a)) return false;
  if (!at && seatOf(table, player.a) !== -1) return false;
  if (at) {
    at.stack += chips;
    at.who = player.who;
    at.cc = player.cc;
  } else
    table.seats[seat] = {
      ...player,
      stack: chips,
      bet: 0,
      total: 0,
      cards: [],
      folded: false,
      acted: false,
      away: 0,
      start: 0,
    };
  table.sold += chips;
  table.bust = table.bust.filter((address) => address !== player.a);
  return true;
}

/** A player takes their chips back before the first hand. */
export function leaveSeat(table: PokerTable, address: string): boolean {
  const seat = seatOf(table, address);
  if (table.status !== 'open' || seat === -1) return false;
  table.sold -= table.seats[seat]!.stack;
  table.seats[seat] = null;
  return true;
}

/** The first hand is on its way: the button lands on a seat at random. */
export function begin(table: PokerTable, now: number, button = Math.floor(Math.random() * table.seats.length)) {
  table.status = 'playing';
  table.startedAt = now;
  table.button = button;
  table.nextAt = now + PAUSE_MS;
}

function pay(seat: PokerSeat, chips: number) {
  const paid = Math.min(chips, seat.stack);
  seat.stack -= paid;
  seat.bet += paid;
  seat.total += paid;
}

/** Deals a hand to every player with chips and posts the blinds. False with fewer than two. */
export function startHand(table: PokerTable, now: number, deck = shuffledDeck()): boolean {
  const players = stacked(table);
  if (table.status !== 'playing' || players.length < 2) return false;
  table.hand++;
  table.deck = deck;
  table.board = [];
  table.last = null;
  table.street = 0;
  for (const seat of table.seats)
    if (seat) Object.assign(seat, { bet: 0, total: 0, cards: [], folded: false, acted: false, start: seat.stack });
  const hasChips = (seat: PokerSeat) => seat.stack > 0;
  table.button = nextSeat(table, table.button, hasChips)!;
  // Head to head, the button posts the small blind and moves first before the flop.
  const small = players.length === 2 ? table.button : nextSeat(table, table.button, hasChips)!;
  const big = nextSeat(table, small, hasChips)!;
  for (const i of players) table.seats[i]!.cards = [deck.pop()!, deck.pop()!];
  table.blinds = blindsAt(table, now);
  pay(table.seats[small]!, table.blinds[0]);
  pay(table.seats[big]!, table.blinds[1]);
  table.currentBet = table.blinds[1];
  table.minRaise = table.blinds[1];
  proceed(table, big, now);
  return true;
}

/**
 * After the move of `from`: the next player who still has something to
 * decide, else the next cards, else the showdown. With nobody left to bet
 * against (the others are all in), the board runs out on its own.
 */
function proceed(table: PokerTable, from: number, now: number) {
  const players = live(table);
  if (players.length === 1) return finish(table, now);
  const next = nextSeat(
    table,
    from,
    (seat) => inHand(seat) && seat.stack > 0 && (!seat.acted || seat.bet < table.currentBet),
  );
  if (next !== null) {
    const alone = players.every((i) => i === next || table.seats[i]!.stack === 0);
    if (!alone || table.seats[next]!.bet < table.currentBet) return giveTurn(table, next, now);
  }
  for (const seat of table.seats) if (seat) Object.assign(seat, { bet: 0, acted: false });
  table.currentBet = 0;
  table.minRaise = table.blinds[1];
  if (table.street === 3) return finish(table, now);
  table.street = table.street! + 1;
  for (let i = table.street === 1 ? 3 : 1; i > 0; i--) table.board.push(table.deck.pop()!);
  proceed(table, table.button, now);
}

function giveTurn(table: PokerTable, seat: number, now: number) {
  table.turn = seat;
  table.deadline = now + TURN_MS;
  // A player sitting out does not hold the table up.
  if (table.seats[seat]!.away >= 2) autoMove(table, now);
}

/** The move the clock plays: a check, or a fold to a bet. */
function autoMove(table: PokerTable, now: number) {
  const seat = table.seats[table.turn!]!;
  const away = seat.away + 1;
  playPoker(table, table.turn!, { a: seat.bet < table.currentBet ? 'fold' : 'check' }, now);
  seat.away = away;
}

/** Whether `seat` may raise: not yet acted in this round, or raised on since by at least a full raise. */
function mayRaise(table: PokerTable, seat: PokerSeat): boolean {
  return !seat.acted || table.currentBet - (seat.faced ?? table.currentBet) >= table.minRaise;
}

/** A move by `seat`, on its turn only. False if the move is not allowed. */
export function playPoker(table: PokerTable, seat: number, move: PokerMove, now: number): boolean {
  if (table.turn !== seat) return false;
  const player = table.seats[seat]!;
  const owed = table.currentBet - player.bet;
  if (move.a === 'check' && owed > 0) return false;
  if (move.a === 'call') {
    if (owed <= 0) return false;
    pay(player, owed);
  }
  // Folding with nothing to call is a check: no chips leave the hand unmatched.
  if (move.a === 'fold' && owed > 0) player.folded = true;
  if (move.a === 'raise') {
    const to = Math.floor(move.to);
    const all = player.bet + player.stack;
    if (!(to > table.currentBet) || to > all || !mayRaise(table, player)) return false;
    const full = to - table.currentBet >= table.minRaise;
    if (!full && to !== all) return false;
    // A full raise reopens the betting for everyone; an all-in short of one only asks the others to match it.
    if (full) {
      table.minRaise = to - table.currentBet;
      for (const other of table.seats) if (other) other.acted = false;
    }
    table.currentBet = to;
    pay(player, to - player.bet);
  }
  player.acted = true;
  player.faced = table.currentBet;
  player.away = 0;
  table.turn = null;
  proceed(table, seat, now);
  return true;
}

/**
 * The hand ends: each pot goes to the best hand among those who paid into
 * it (a player all in only plays for what they could match), or to the last
 * player in. Players left without chips are out.
 */
function finish(table: PokerTable, now: number) {
  const players = live(table);
  const showdown = players.length > 1;
  const hands = new Map(
    players.map((i) => [i, showdown ? bestHand([...table.seats[i]!.cards, ...table.board]) : null]),
  );
  const won = new Map<number, number>();
  const total = table.seats.reduce((sum, seat) => sum + (seat?.total ?? 0), 0);
  const levels = [...new Set(players.map((i) => table.seats[i]!.total))].sort((a, b) => a - b);
  let paid = 0;
  let previous = 0;
  levels.forEach((level, at) => {
    const amount =
      at === levels.length - 1
        ? total - paid
        : table.seats.reduce(
            (sum, seat) => sum + Math.min(seat?.total ?? 0, level) - Math.min(seat?.total ?? 0, previous),
            0,
          );
    const eligible = players.filter((i) => table.seats[i]!.total >= level);
    const top = Math.max(...eligible.map((i) => hands.get(i)?.score ?? 0));
    // An odd chip goes to the first winner after the button.
    const winners = eligible
      .filter((i) => (hands.get(i)?.score ?? 0) === top)
      .sort((a, b) => fromButton(table, a) - fromButton(table, b));
    winners.forEach((i, n) =>
      won.set(i, (won.get(i) ?? 0) + Math.floor(amount / winners.length) + (n < amount % winners.length ? 1 : 0)),
    );
    paid += amount;
    previous = level;
  });
  for (const [i, amount] of won) table.seats[i]!.stack += amount;
  table.last = {
    wins: [...won]
      .filter(([, amount]) => amount > 0)
      .map(([seat, amount]) => ({
        seat,
        amount,
        cat: hands.get(seat)?.cat ?? null,
        best: hands.get(seat)?.best ?? [],
      })),
  };
  // Cards stay up for the showdown; a hand won by a fold is never shown.
  if (!showdown) for (const seat of table.seats) if (seat) seat.cards = [];
  table.street = null;
  table.turn = null;
  table.currentBet = 0;
  for (const seat of table.seats) if (seat) Object.assign(seat, { bet: 0, total: 0 });
  table.bust.push(
    ...table.seats
      .filter((seat): seat is PokerSeat => !!seat && seat.stack === 0 && seat.start > 0)
      .sort((a, b) => a.start - b.start)
      .map((seat) => seat.a)
      .filter((address) => !table.bust.includes(address)),
  );
  table.nextAt = now + (showdown ? SHOWDOWN_MS : PAUSE_MS);
  conclude(table, now);
}

/** Once late entry is closed and one player holds every chip, the table is over. */
export function conclude(table: PokerTable, now: number): boolean {
  const holders = stacked(table);
  if (table.status !== 'playing' || now < lateEnd(table)! || holders.length > 1) return false;
  table.status = 'over';
  table.places = [...holders.map((i) => table.seats[i]!.a), ...[...table.bust].reverse()];
  return true;
}

/**
 * The clock: a move out of time is played for the player, the next hand is
 * dealt when its pause is over, and the table ends when late entry closes on
 * a single stack. True if anything changed.
 */
export function tick(table: PokerTable, now: number): boolean {
  if (table.status !== 'playing') return false;
  if (table.turn !== null) {
    if (now < table.deadline) return false;
    autoMove(table, now);
    return true;
  }
  if (now < table.nextAt) return false;
  if (conclude(table, now)) return true;
  return startHand(table, now);
}

/** When `tick` next has something to do, or null if the table waits for players. */
export function wakeAt(table: PokerTable): number | null {
  if (table.status !== 'playing') return null;
  if (table.turn !== null) return table.deadline;
  return stacked(table).length > 1 ? table.nextAt : Math.max(table.nextAt, lateEnd(table)!);
}

/** The table as `address` sees it, or as a spectator with null: other players' cards only at a showdown. */
export function pokerView(table: PokerTable, address: string | null, now: number): PokerView {
  const you = address === null ? -1 : seatOf(table, address);
  const shown = table.street === null && table.last !== null;
  const late = lateEnd(table);
  const { levelSeconds } = table.terms;
  return {
    id: table.id,
    creator: table.creator,
    terms: table.terms,
    status: table.status,
    startMs: table.status === 'open' && table.startAt !== null ? Math.max(0, table.startAt - now) : null,
    hand: table.hand,
    blinds: table.street === null ? blindsAt(table, now) : table.blinds,
    levelMs:
      table.startedAt === null || levelSeconds === 0
        ? null
        : levelSeconds * 1000 - ((now - table.startedAt) % (levelSeconds * 1000)),
    lateMs: late === null ? null : Math.max(0, late - now),
    button: table.button,
    street: table.street,
    board: table.board,
    pot: table.seats.reduce((sum, seat) => sum + (seat?.total ?? 0), 0),
    turn: table.turn,
    ms: table.turn === null ? 0 : Math.max(0, table.deadline - now),
    toCall: table.currentBet,
    minRaise: table.currentBet + table.minRaise,
    mayRaise: you !== -1 && mayRaise(table, table.seats[you]!),
    seats: table.seats.map(
      (seat, i) =>
        seat && {
          a: seat.a,
          who: seat.who,
          cc: seat.cc,
          stack: seat.stack,
          bet: seat.bet,
          folded: seat.folded,
          away: seat.away >= 2,
          cards: seat.folded ? [] : i === you || shown ? seat.cards : seat.cards.map(() => null),
        },
    ),
    you: you === -1 ? null : you,
    last: table.last,
    places: table.places,
    paid: table.paid,
  };
}

/** The table's line in the lobby. */
export function summaryOf(table: PokerTable, creator: Who | null, now: number): PokerSummary {
  const late = lateEnd(table);
  return {
    id: table.id,
    creator,
    terms: table.terms,
    status: table.status,
    players: table.seats.filter(Boolean).length,
    pot: table.sold,
    lateMs: late === null ? null : Math.max(0, late - now),
  };
}
