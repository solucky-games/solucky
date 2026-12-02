/**
 * Blackjack head to head, live and free: two players at a table, over the
 * live socket (server/routes/_live.ts). No SOL and nothing on-chain: the
 * server shuffles and deals.
 *
 * Each hand comes from a fresh deck. Both players get two cards, the second
 * face down to the other until the hand ends. They take turns to hit or
 * stand, and a player who stood is skipped. Reaching 21 stands, going over
 * loses at once; once both stand, the higher total wins, a blackjack (21 in
 * two cards) beats any other 21, and equal totals push. A move left past
 * `TURN_SECONDS` stands. Then both ask for another hand, and who goes first
 * alternates. Leaving, or losing the socket, forfeits the hand.
 *
 * Tables live in storage (the Durable Object's on Cloudflare,
 * server/plugins/durable.ts; memory on Node), not in memory: the object
 * sleeps between messages and forgets. So the clock has no timer: it is
 * checked on each message about the table, and the waiting player's page
 * sends `late` when the time is up.
 */
import { type BlackjackView, TURN_SECONDS } from '../../app/utils/blackjack';
import type { Who } from '../../app/utils/profile';

type Seat = 0 | 1;

export interface BlackjackPlayer {
  peer: string;
  who: Who | null;
  cc: string | null;
}

export interface BlackjackTable {
  id: string;
  players: [BlackjackPlayer, BlackjackPlayer];
  hands: [string[], string[]];
  stood: [boolean, boolean];
  deck: string[];
  /** Whose move it is, or null once the hand is over. */
  turn: Seat | null;
  deadline: number;
  /** The hand's winner, 'push', or null while it plays. */
  result: Seat | 'push' | null;
  /** Who moves first in the next hand. */
  first: Seat;
  score: [number, number];
  again: [boolean, boolean];
  /** The player who left. */
  gone: Seat | null;
}

export type BlackjackMove = 'hit' | 'stand' | 'again' | 'late';

const TURN_MS = TURN_SECONDS * 1000;
const other = (seat: Seat): Seat => (seat ? 0 : 1);

/** 52 cards (`'As'`, `'Td'`…), shuffled. */
export function newDeck(): string[] {
  const deck = [...'shdc'].flatMap((suit) => [...'A23456789TJQK'].map((rank) => rank + suit));
  const random = crypto.getRandomValues(new Uint32Array(deck.length));
  // ponytail: modulo bias under 1e-8, fine for free play; rejection sampling if SOL ever rides on it.
  for (let i = deck.length - 1; i > 0; i--) {
    const j = random[i]! % (i + 1);
    [deck[i], deck[j]] = [deck[j]!, deck[i]!];
  }
  return deck;
}

/** A hand's total, each ace 11 unless that goes over 21, and whether it is a blackjack. */
export function handValue(cards: readonly string[]): { total: number; natural: boolean } {
  let total = 0;
  let aces = 0;
  for (const [rank] of cards) {
    if (rank === 'A') aces++;
    total += rank === 'A' ? 11 : 'TJQK'.includes(rank!) ? 10 : Number(rank);
  }
  for (; total > 21 && aces > 0; aces--) total -= 10;
  return { total, natural: cards.length === 2 && total === 21 };
}

function end(table: BlackjackTable, result: Seat | 'push') {
  table.result = result;
  table.turn = null;
  if (result !== 'push') table.score[result]++;
}

/** The move goes to `seat`, or to the other player if `seat` stood; once both stood, the hand ends. */
function pass(table: BlackjackTable, seat: Seat, now: number) {
  const next = [seat, other(seat)].find((s) => !table.stood[s]) as Seat | undefined;
  if (next !== undefined) {
    table.turn = next;
    table.deadline = now + TURN_MS;
    return;
  }
  const a = handValue(table.hands[0]);
  const b = handValue(table.hands[1]);
  if (a.total !== b.total) end(table, a.total > b.total ? 0 : 1);
  else end(table, a.natural === b.natural ? 'push' : a.natural ? 0 : 1);
}

/** Deals a new hand at the table, two cards each; a blackjack stands at once. */
export function dealHand(table: BlackjackTable, now: number, deck = newDeck()) {
  table.deck = deck;
  table.hands = [
    [deck.pop()!, deck.pop()!],
    [deck.pop()!, deck.pop()!],
  ];
  table.stood = [handValue(table.hands[0]).total === 21, handValue(table.hands[1]).total === 21];
  table.result = null;
  table.again = [false, false];
  const first = table.first;
  table.first = other(first);
  pass(table, first, now);
}

/**
 * A hit or a stand by `seat`, on its turn only. A hit names how many cards
 * the player held when they pressed it, so a double click deals one card.
 */
export function playMove(
  table: BlackjackTable,
  seat: Seat,
  move: 'hit' | 'stand',
  now: number,
  cards = table.hands[seat].length,
) {
  if (table.turn !== seat) return;
  if (move === 'hit') {
    if (cards !== table.hands[seat].length) return;
    table.hands[seat].push(table.deck.pop()!);
    const { total } = handValue(table.hands[seat]);
    if (total > 21) return end(table, other(seat));
    table.stood[seat] = total === 21;
  } else table.stood[seat] = true;
  pass(table, other(seat), now);
}

/** A player whose time for the move is up stands. */
export function expireMove(table: BlackjackTable, now: number) {
  if (table.turn !== null && now >= table.deadline) playMove(table, table.turn, 'stand', now);
}

/** The table as `seat` sees it: the deck never, the other's hole card and total only once the hand is over. */
export function viewOf(table: BlackjackTable, seat: Seat, now: number): BlackjackView {
  const them = other(seat);
  const over = table.result !== null;
  return {
    you: table.hands[seat],
    total: handValue(table.hands[seat]).total,
    them: over ? table.hands[them] : table.hands[them].map((card, i) => (i === 1 ? null : card)),
    theirs: over ? handValue(table.hands[them]).total : null,
    who: table.players[them].who,
    cc: table.players[them].cc,
    turn: table.turn === null ? null : table.turn === seat ? 'you' : 'them',
    ms: table.turn === null ? 0 : Math.max(0, table.deadline - now),
    result: table.result === null ? null : table.result === 'push' ? 'push' : table.result === seat ? 'win' : 'lose',
    gone: table.gone === them,
    score: [table.score[seat], table.score[them]],
    again: [table.again[seat], table.again[them]],
  };
}

/** Sends a player their view, or null for no table. */
export type Tell = (peer: string, view: BlackjackView | null) => void;

const store = () => useStorage('blackjack');

// One message at a time: two players pressing at once must not overwrite each other's move.
let chain: Promise<unknown> = Promise.resolve();
const inTurn = <T>(task: () => Promise<T>): Promise<T> => {
  const run = chain.then(task, task);
  chain = run.catch(() => {});
  return run;
};

async function tableOf(peer: string): Promise<{ table: BlackjackTable; seat: Seat } | null> {
  const id = await store().getItem<string>(`p:${peer}`);
  const table = id ? await store().getItem<BlackjackTable>(`t:${id}`) : null;
  return table && { table, seat: table.players[0].peer === peer ? 0 : 1 };
}

/**
 * Clears the tables of players who are gone without a goodbye, when the
 * object restarted (a deploy) before their sockets' close ran.
 */
async function sweep(online: (peer: string) => boolean) {
  for (const key of await store().getKeys('p:')) {
    if (online(key.slice(2))) continue;
    const id = await store().getItem<string>(key);
    await store().removeItem(key);
    if (id) await store().removeItem(`t:${id}`);
  }
}

function show(table: BlackjackTable, tell: Tell, now: number) {
  tell(table.players[0].peer, viewOf(table, 0, now));
  tell(table.players[1].peer, viewOf(table, 1, now));
}

/**
 * Sits a player down: at a new table with the one waiting, if they are still
 * here (`online`), else they wait. A player already at a table sees it again.
 */
export function joinBlackjack(
  player: BlackjackPlayer,
  online: (peer: string) => boolean,
  tell: Tell,
  now = Date.now(),
) {
  return inTurn(async () => {
    const seated = await tableOf(player.peer);
    if (seated) return show(seated.table, tell, now);
    await sweep(online);
    const waiting = await store().getItem<BlackjackPlayer>('queue');
    if (!waiting || waiting.peer === player.peer || !online(waiting.peer)) {
      await store().setItem('queue', player);
      return tell(player.peer, { q: true });
    }
    await store().removeItem('queue');
    const table: BlackjackTable = {
      id: crypto.randomUUID(),
      players: [waiting, player],
      hands: [[], []],
      stood: [false, false],
      deck: [],
      turn: null,
      deadline: 0,
      result: null,
      first: Math.random() < 0.5 ? 0 : 1,
      score: [0, 0],
      again: [false, false],
      gone: null,
    };
    dealHand(table, now);
    await store().setItem(`t:${table.id}`, table);
    await store().setItem(`p:${waiting.peer}`, table.id);
    await store().setItem(`p:${player.peer}`, table.id);
    show(table, tell, now);
  });
}

/**
 * A player leaves the queue or their table, forfeiting a hand in play; the
 * other hears it. The table is gone.
 */
// ponytail: a reconnect is a new peer, so a dropped socket forfeits; a resume token if that ever matters.
export function leaveBlackjack(peer: string, tell: Tell, now = Date.now()) {
  return inTurn(async () => {
    if ((await store().getItem<BlackjackPlayer>('queue'))?.peer === peer) await store().removeItem('queue');
    tell(peer, null);
    const seated = await tableOf(peer);
    if (!seated) return;
    const { table, seat } = seated;
    if (table.result === null) end(table, other(seat));
    table.gone = seat;
    await store().removeItem(`t:${table.id}`);
    await store().removeItem(`p:${table.players[0].peer}`);
    await store().removeItem(`p:${table.players[1].peer}`);
    tell(table.players[other(seat)].peer, viewOf(table, other(seat), now));
  });
}

/**
 * A move at the player's table: a hit (on the `cards` they held), a stand,
 * another hand, or `late` to check the clock.
 */
export function playBlackjack(peer: string, move: BlackjackMove, tell: Tell, cards?: number, now = Date.now()) {
  return inTurn(async () => {
    const seated = await tableOf(peer);
    if (!seated) return tell(peer, null);
    const { table, seat } = seated;
    expireMove(table, now);
    if (move === 'hit' || move === 'stand') playMove(table, seat, move, now, cards);
    if (move === 'again' && table.result !== null) {
      table.again[seat] = true;
      if (table.again[0] && table.again[1]) dealHand(table, now);
    }
    await store().setItem(`t:${table.id}`, table);
    show(table, tell, now);
  });
}
