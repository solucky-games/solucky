/**
 * Baccarat's room: everyone on the baccarat pages sees every table, the
 * players who signed in and a chat, and a table's own page adds its chat and
 * the hands it played, over the live socket (server/routes/_live.ts) as
 * server/utils/blackjackRoom.ts does for blackjack.
 *
 * Unlike poker and blackjack the server holds no game: the cards come from a
 * slot hash on-chain (programs/solucky/src/instructions/deal_table.rs). A
 * table is known here once someone names its address and the chain has it;
 * every change is read from the chain, and what the room keeps is a copy for
 * its watchers. The one thing the server sends is the deal, which anyone may
 * send, as soon as a hand's slot has passed.
 */
import { address as toAddress, createSolanaRpc } from '@solana/kit';
import {
  cardCode,
  dealTableInstruction,
  fetchMaybeTable,
  fetchTables,
  Outcome,
  seatsOf,
  Side,
  type Table as ChainTable,
  TableStatus,
} from '@solucky/client';

import {
  type BaccaratChat,
  type BaccaratHand,
  type BaccaratView,
  hasHandsLeft,
  sellsSeat,
  sideAt,
} from '../../app/utils/baccarat';
import type { Who } from '../../app/utils/profile';
import { liveSockets, wakeBy } from './durable';
import type { ServerMessage } from './live';
import { chain, dealerClient } from './pokerRoom';
import { whoOf } from './profile';

/** A table's copy with what the room keeps beside it. */
interface Room {
  view: BaccaratView;
  /** When to send the deal of a hand whose slot is pinned, or to try again. */
  dealAt: number | null;
  /** When a table that played its last hand leaves the room. */
  removeAt: number | null;
}

/** A socket: the table it watches, the wallet it proved, and whether it is in the room. */
interface Watcher {
  m: string | null;
  a: string | null;
  l: boolean;
}

/** A table's sockets (or the room's), each with the wallet it proved. */
type Watchers = Record<string, string | null>;

/** A pinned slot is 8 slots away: the deal goes out once it has surely passed. */
const DEAL_MS = 4_500;
const RETRY_MS = 3_000;
/** A table that played its last hand stays in the room this long, to read how it ended. */
const KEEP_MS = 300_000;
const CHAT_KEPT = 50;
const HANDS_KEPT = 60;
const LOBBY_REFRESH_MS = 60_000;
const LOBBY = 'lobby';
const OUTCOMES = { [Outcome.Player]: 'player', [Outcome.Banker]: 'banker', [Outcome.Tie]: 'tie' } as const;

const store = () => useStorage('baccarat');
const load = (id: string) => store().getItem<Room>(`t:${id}`);

// One change at a time per table: a sync and the clock must not overwrite each other.
const chains = new Map<string, Promise<unknown>>();
function inTurn<T>(id: string, task: () => Promise<T>): Promise<T> {
  const run = (chains.get(id) ?? Promise.resolve()).then(task, task);
  chains.set(
    id,
    run.catch(() => {}),
  );
  return run;
}

/** The table's account, `false` if the chain has none, or null when it could not be read. */
async function readChain(id: string): Promise<ChainTable | false | null> {
  try {
    const account = await fetchMaybeTable(createSolanaRpc(chain().rpcUrl), toAddress(id), { commitment: 'confirmed' });
    return account.exists ? account.data : false;
  } catch {
    return null;
  }
}

const cardsOf = (cards: ArrayLike<number>) => Array.from(cards, cardCode).filter((card) => card !== null);

/** A table's account as the pages see it; `known` saves reading again the profiles the room already has. */
export async function viewOfTable(id: string, data: ChainTable, known: Who[] = []): Promise<BaccaratView> {
  const who = async (address: string) => known.find((one) => one.a === address) ?? (await whoOf(address));
  const seats = (side: Side) => Promise.all(seatsOf(data, side).map((seat) => (seat ? who(seat) : null)));
  const outcome = data.outcome === Outcome.Pending ? null : OUTCOMES[data.outcome];
  return {
    id,
    creator: await who(data.creator),
    status: data.status === TableStatus.Open ? 'open' : data.status === TableStatus.Joined ? 'dealing' : 'dealt',
    entry: String(data.entry),
    feeBps: data.feeBps,
    sides: [data.sides[0]!, data.sides[1]!],
    seats: [await seats(Side.Player), await seats(Side.Banker)],
    rounds: data.rounds,
    round: data.round,
    // Once a next hand's seats are sold the last hand's cards stay on the account: they are still the last hand.
    hand: outcome && {
      round: data.round,
      player: cardsOf(data.playerCards),
      banker: cardsOf(data.bankerCards),
      outcome,
      pot: String(data.pot),
      payout: String(data.payout),
    },
  };
}

function send(peer: string, message: ServerMessage, sockets = liveSockets()) {
  try {
    sockets.get(peer)?.send(JSON.stringify(message));
  } catch {
    // A socket closing as we send.
  }
}

/** The sockets on a table (or in the room) that are still open; the ones gone are forgotten. */
async function watchersOf(id: string, sockets = liveSockets()): Promise<Watchers> {
  const all = (await store().getItem<Watchers>(`w:${id}`)) ?? {};
  const here = Object.fromEntries(Object.entries(all).filter(([peer]) => sockets.has(peer)));
  if (Object.keys(here).length !== Object.keys(all).length) await store().setItem(`w:${id}`, here);
  return here;
}

async function toAll(id: string, message: ServerMessage) {
  const sockets = liveSockets();
  for (const peer of Object.keys(await watchersOf(id, sockets))) send(peer, message, sockets);
}

/** Every table: the room's floor. */
async function floor(): Promise<BaccaratView[]> {
  // ponytail: every table is read for each list; one record and a diff past a few hundred tables.
  const rooms = await Promise.all((await store().getKeys('t:')).map((key) => store().getItem<Room>(key)));
  return rooms.filter((room) => !!room).map((room) => room.view);
}

/** The players in the room: each wallet that proved itself there, once. */
async function people(): Promise<ServerMessage> {
  const addresses = new Set(Object.values(await watchersOf(LOBBY)).filter((a) => a !== null));
  return { t: 'bc', p: await Promise.all([...addresses].map((a) => whoOf(a))) };
}

async function remove(id: string) {
  for (const key of ['t', 'c', 'h']) await store().removeItem(`${key}:${id}`);
  await toAll(id, { t: 'bc', id, v: null });
  await store().removeItem(`w:${id}`);
  chains.delete(id);
  await toAll(LOBBY, { t: 'bc', l: await floor() });
}

const nextWake = (room: Room) => room.removeAt ?? room.dealAt;

/** Keeps a table as the chain has it, sets its clock, and tells its watchers and the room what changed. */
async function keep(id: string, data: ChainTable, was: Room | null, now: number) {
  const known = was ? [was.view.creator, ...was.view.seats.flat().filter((seat) => !!seat)] : [];
  const view = await viewOfTable(id, data, known);
  const room: Room = {
    view,
    dealAt: view.status === 'dealing' ? (was?.dealAt ?? now + DEAL_MS) : null,
    removeAt: view.status === 'dealt' && !hasHandsLeft(view) ? (was?.removeAt ?? now + KEEP_MS) : null,
  };
  await store().setItem(`t:${id}`, room);
  const wake = nextWake(room);
  if (wake !== null) await wakeBy(wake, wakeBaccarat);
  if (JSON.stringify(view) === JSON.stringify(was?.view)) return;
  if (view.hand && view.hand.round !== was?.view.hand?.round) {
    const hands = (await store().getItem<BaccaratHand[]>(`h:${id}`)) ?? [];
    if (!hands.some((hand) => hand.round === view.hand!.round)) {
      await store().setItem(`h:${id}`, [...hands, view.hand].slice(-HANDS_KEPT));
      await toAll(id, { t: 'bc', id, h: [view.hand] });
    }
  }
  await toAll(id, { t: 'bc', id, v: view });
  await toAll(LOBBY, { t: 'bc', l: await floor() });
}

/**
 * Reads a table from the chain and brings ours in line: a table we did not
 * know, a seat taken or left, a hand dealt, a table closed. Pages ask for it
 * after their own transactions; what it shows only ever comes from the chain.
 */
export function syncBaccarat(id: string) {
  return inTurn(id, async () => {
    const data = await readChain(id);
    if (data === null) return;
    const was = await load(id);
    if (data === false) {
      if (was) await remove(id);
      return;
    }
    // A table that played its last hand before we knew it: nothing to watch.
    if (!was && data.status === TableStatus.Dealt && data.rounds !== 0 && data.round >= data.rounds) return;
    await keep(id, data, was, Date.now());
  });
}

/** One table's turn of the clock: its time in the room is over, or its hand is to be dealt. */
function step(id: string) {
  return inTurn(id, async () => {
    const room = await load(id);
    if (!room) return;
    const now = Date.now();
    if (room.removeAt !== null) {
      if (now >= room.removeAt) await remove(id);
      return;
    }
    if (room.dealAt === null || now < room.dealAt) return;
    const data = await readChain(id);
    if (data === false) return remove(id);
    if (data?.status === TableStatus.Joined) {
      try {
        const client = await dealerClient();
        if (!client) throw new Error('no key to send it (NUXT_CRANK_KEYPAIR)');
        const { programAddress } = chain();
        await client.sendTransaction([dealTableInstruction(toAddress(id), data, { programAddress })]);
      } catch (error) {
        // The slot not passed yet, or a player's page dealt first: the next read says which.
        console.warn(`baccarat ${id}: deal failed: ${error instanceof Error ? error.message : String(error)}`);
      }
    }
    const after = await readChain(id);
    if (after === false) return remove(id);
    // Still to deal (too early, an expired slot pinned again, the chain silent): once more in a moment.
    const again = { ...room, dealAt: now + RETRY_MS };
    if (after) return keep(id, after, again, now);
    await store().setItem(`t:${id}`, again);
    await wakeBy(again.dealAt, wakeBaccarat);
  });
}

/** The clock: every table whose time has come moves, and the next wake-up is set. */
export async function wakeBaccarat() {
  const now = Date.now();
  let next = Infinity;
  for (const key of await store().getKeys('t:')) {
    const id = key.slice(2);
    const room = await load(id);
    const wake = room && nextWake(room);
    if (!wake) continue;
    if (wake <= now) await step(id);
    else next = Math.min(next, wake);
  }
  if (next !== Infinity) await wakeBy(next, wakeBaccarat);
}

const watcherOf = async (peer: string): Promise<Watcher> =>
  (await store().getItem<Watcher>(`p:${peer}`)) ?? { m: null, a: null, l: false };

/** Adds a socket to a table's (or the room's) watchers, or with `address` undefined takes it off. */
async function mark(peer: string, id: string, address?: string | null) {
  await inTurn(`w:${id}`, async () => {
    const { [peer]: _, ...others } = (await store().getItem<Watchers>(`w:${id}`)) ?? {};
    await store().setItem(`w:${id}`, address === undefined ? others : { ...others, [peer]: address });
  });
}

let lobbyReadAt = 0;

/** Brings the room in line with the chain, at most once a minute: tables opened without a word to us, and tables gone. */
async function refreshLobby(now: number) {
  if (now - lobbyReadAt < LOBBY_REFRESH_MS) return;
  lobbyReadAt = now;
  try {
    const { rpcUrl, programAddress } = chain();
    const onChain = await fetchTables(createSolanaRpc(rpcUrl), {}, programAddress);
    const known = new Set((await store().getKeys('t:')).map((key) => key.slice(2)));
    for (const { address } of onChain) if (!known.has(address)) await syncBaccarat(address);
    for (const id of known) if (!onChain.some(({ address }) => address === id)) await syncBaccarat(id);
  } catch {
    // The room we have stands until the chain answers.
  }
}

/** A socket enters the room, as the wallet it proved or unnamed: it gets the tables, the people and the room's chat. */
export async function lobbyBaccarat(peer: string, address: string | null) {
  const watcher = await watcherOf(peer);
  const known = (await watchersOf(LOBBY))[peer];
  await store().setItem(`p:${peer}`, { ...watcher, a: address, l: true });
  await mark(peer, LOBBY, address);
  send(peer, { t: 'bc', l: await floor() });
  send(peer, { t: 'bc', id: LOBBY, c: (await store().getItem<BaccaratChat[]>(`c:${LOBBY}`)) ?? [], all: true });
  // A change in who is here by name: the whole room hears it. Otherwise only this socket needs the list.
  if (known !== address) await toAll(LOBBY, await people());
  else send(peer, await people());
  await refreshLobby(Date.now());
}

/** A socket opens a table, as the wallet it proved or as a spectator: it gets the table, its chat and its hands. */
export async function watchBaccarat(peer: string, id: string, address: string | null) {
  const watcher = await watcherOf(peer);
  if (watcher.m && watcher.m !== id) await mark(peer, watcher.m);
  if (!(await load(id))) await syncBaccarat(id);
  const room = await load(id);
  await store().setItem(`p:${peer}`, { ...watcher, m: room ? id : null, a: address });
  if (!room) return send(peer, { t: 'bc', id, v: null });
  await mark(peer, id, address);
  send(peer, { t: 'bc', id, v: room.view });
  send(peer, { t: 'bc', id, c: (await store().getItem<BaccaratChat[]>(`c:${id}`)) ?? [], all: true });
  send(peer, { t: 'bc', id, h: (await store().getItem<BaccaratHand[]>(`h:${id}`)) ?? [], all: true });
}

/** A socket closes its table, or (`gone`) leaves the room. */
export async function unwatchBaccarat(peer: string, gone = false) {
  const watcher = await store().getItem<Watcher>(`p:${peer}`);
  if (!watcher) return;
  if (watcher.m) await mark(peer, watcher.m);
  if (!gone) return store().setItem(`p:${peer}`, { ...watcher, m: null });
  await store().removeItem(`p:${peer}`);
  if (!watcher.l) return;
  await mark(peer, LOBBY);
  if (watcher.a) await toAll(LOBBY, await people());
}

/**
 * A line of chat from a signed-in wallet: at the table it watches (anyone in
 * the viewers' channel, only the seated and the creator in the players'), or
 * in the room's.
 */
export async function sayBaccarat(peer: string, channel: 'v' | 'p', text: string) {
  const { m, a } = await watcherOf(peer);
  if (!a) return;
  const id = m ?? LOBBY;
  await inTurn(`c:${id}`, async () => {
    const view = m ? (await load(m))?.view : null;
    if (m ? !view || (channel === 'p' && !atTable(view, a)) : channel !== 'v') return;
    const line: BaccaratChat = { c: channel, who: await whoOf(a), m: text, at: Date.now() };
    const chat = (await store().getItem<BaccaratChat[]>(`c:${id}`)) ?? [];
    await store().setItem(`c:${id}`, [...chat, line].slice(-CHAT_KEPT));
    await toAll(id, { t: 'bc', id, c: [line] });
  });
}

/** Whether a wallet hosts a table or sits at it. */
export const atTable = (view: BaccaratView, address: string) =>
  view.creator.a === address || sideAt(view, address) !== null;

/** The creator or a seated player of a table that sells seats invites a wallet in the room to it. */
export async function inviteBaccarat(peer: string, to: string) {
  const { m, a } = await watcherOf(peer);
  const view = m && a ? (await load(m))?.view : null;
  if (!view || !atTable(view, a!) || a === to || !(sellsSeat(view, 0) || sellsSeat(view, 1))) return;
  const { id, entry, sides } = view;
  const message: ServerMessage = { t: 'bc', inv: { from: await whoOf(a!), id, entry, sides } };
  const sockets = liveSockets();
  for (const [socket, address] of Object.entries(await watchersOf(LOBBY, sockets)))
    if (address === to) send(socket, message, sockets);
}
