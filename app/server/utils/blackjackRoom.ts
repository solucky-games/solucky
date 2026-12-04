/**
 * Blackjack's tables as they are played: the rules are
 * server/utils/blackjack.ts, the money is on-chain
 * (programs/solucky/src/instructions/blackjack_table.rs), and this joins
 * them over the live socket (server/routes/_live.ts), as
 * server/utils/pokerRoom.ts does for poker.
 *
 * A table is known here once someone names its address and the chain has
 * it. Seats are only ever the ones the table's account holds, read by the
 * server itself. When every seat is taken, the dealer's key starts the table
 * on-chain; when a side has won its hands, it reports that side and the
 * program pays it.
 *
 * The room is everyone on the blackjack pages: they see every table as a
 * spectator does, the players who signed in, and a chat of their own. A
 * player at an open table can invite another to it.
 */
import { address as toAddress, createSolanaRpc } from '@solana/kit';
import {
  type BlackjackTable as ChainTable,
  BlackjackStatus,
  fetchBlackjackTables,
  fetchMaybeBlackjackTable,
  getSettleBlackjackTableInstructionAsync,
  withWallets,
} from '@solucky/client';

import type { BlackjackChat, BlackjackMove, BlackjackView } from '../../app/utils/blackjack';
import { sideOfSeat } from '../../app/utils/blackjack';
import {
  type BlackjackTable,
  dealHand,
  isFull,
  newTable,
  playBlackjack,
  seatOf,
  tick,
  viewOf,
  wakeAt,
} from './blackjack';
import { liveSockets, wakeBy } from './durable';
import type { ServerMessage } from './live';
import { chain, dealerClient } from './pokerRoom';
import { whoOf } from './profile';

/** A table with what the room keeps beside the rules. */
interface Room extends BlackjackTable {
  /** When to go to the chain: to start a full table, to settle one that ended, or again after either failed. */
  retryAt: number | null;
  /** When a paid table leaves the room. */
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

const NO_KEY = '11111111111111111111111111111111';
const RETRY_MS = 30_000;
/** A paid table stays in the room this long, to read how it ended. */
const KEEP_MS = 120_000;
const CHAT_KEPT = 50;
const LOBBY_REFRESH_MS = 60_000;
const LOBBY = 'lobby';

const store = () => useStorage('blackjack');
const load = (id: string) => store().getItem<Room>(`t:${id}`);

// One change at a time per table: two players pressing at once must not overwrite each other's move.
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
    const account = await fetchMaybeBlackjackTable(createSolanaRpc(chain().rpcUrl), toAddress(id), {
      commitment: 'confirmed',
    });
    return account.exists ? account.data : false;
  } catch {
    return null;
  }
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

/** Sends everyone on a table the table as they see it. */
async function show(table: Room, now: number) {
  const sockets = liveSockets();
  for (const [peer, address] of Object.entries(await watchersOf(table.id, sockets)))
    send(peer, { t: 'bj', id: table.id, v: viewOf(table, address, now) }, sockets);
}

/** Every table as a spectator sees it: the room's floor. */
async function floor(now: number): Promise<BlackjackView[]> {
  // ponytail: every table is read for each list, and the room hears every card; one record and a diff past a few hundred tables.
  const tables = await Promise.all((await store().getKeys('t:')).map((key) => store().getItem<Room>(key)));
  return tables.filter((table) => !!table).map((table) => viewOf(table, null, now));
}

/** The players in the room: each wallet that proved itself there, once. */
async function people(): Promise<ServerMessage> {
  const addresses = new Set(Object.values(await watchersOf(LOBBY)).filter((a) => a !== null));
  return { t: 'bj', p: await Promise.all([...addresses].map((a) => whoOf(a))) };
}

/** What the room sees of a table, but for its clock. */
const publicOf = (table: Room) => JSON.stringify({ ...viewOf(table, null, 0), ms: 0 });

/** The seats are the chain's: a player who paid sits, one who left is gone. */
async function reconcile(table: Room, data: ChainTable) {
  if (table.status === 'open')
    for (let i = 0; i < table.seats.length; i++) {
      const owner = data.seats[i]!;
      if (owner === NO_KEY) table.seats[i] = null;
      else if (table.seats[i]?.a !== owner)
        table.seats[i] = { a: owner, who: await whoOf(owner), cards: [], stood: false };
    }
  if (data.status === BlackjackStatus.Settled) {
    table.status = 'over';
    table.winner ??= data.winner as 0 | 1;
    table.paid = true;
  }
}

function nextWake(table: Room): number | null {
  return table.removeAt ?? table.retryAt ?? wakeAt(table);
}

/** After any change: keeps the table, sets its clock, and tells its watchers and the room. */
async function settleIn(table: Room, before: string, now: number) {
  if (table.paid) {
    table.retryAt = null;
    table.removeAt ??= now + KEEP_MS;
  } else if (table.status === 'open') table.retryAt = isFull(table) ? (table.retryAt ?? now) : null;
  // The side is reported a moment after the last hand, once everyone has seen it.
  else if (table.status === 'over') table.retryAt ??= now + 1_500;
  await store().setItem(`t:${table.id}`, table);
  const wake = nextWake(table);
  if (wake !== null) await wakeBy(wake, wakeBlackjack);
  await show(table, now);
  if (publicOf(table) !== before) await toAll(LOBBY, { t: 'bj', l: await floor(now) });
}

/** Runs a change on a table that exists; `false` from it means nothing changed. */
function withTable(id: string, change: (table: Room, now: number) => Promise<unknown> | unknown) {
  return inTurn(id, async () => {
    const table = await load(id);
    if (!table) return;
    const now = Date.now();
    const before = publicOf(table);
    if ((await change(table, now)) !== false) await settleIn(table, before, now);
  });
}

async function remove(id: string, now: number) {
  await store().removeItem(`t:${id}`);
  await store().removeItem(`c:${id}`);
  await toAll(id, { t: 'bj', id, v: null });
  await store().removeItem(`w:${id}`);
  chains.delete(id);
  await toAll(LOBBY, { t: 'bj', l: await floor(now) });
}

/**
 * Reads a table from the chain and brings ours in line: a table we did not
 * know, a seat taken or left, a table cancelled. Pages ask for it after their
 * own transactions; what it does only ever comes from the chain.
 */
export function syncBlackjack(id: string) {
  return inTurn(id, async () => {
    const data = await readChain(id);
    if (data === null) return;
    const now = Date.now();
    let table = await load(id);
    if (data === false || data.status === BlackjackStatus.Refunded) {
      if (table) await remove(id, now);
      return;
    }
    if (!table) {
      if (data.status === BlackjackStatus.Settled) return;
      const terms = {
        entry: String(data.entry),
        sides: [data.sides[0]!, data.sides[1]!] as [number, number],
        target: data.target,
        feeBps: data.feeBps,
      };
      table = { ...newTable(id, await whoOf(data.creator), terms), retryAt: null, removeAt: null };
    }
    const before = publicOf(table);
    await reconcile(table, data);
    // A table the chain says is playing and we never started: ours was lost.
    if (data.status === BlackjackStatus.Playing && table.status === 'open') dealHand(table, now);
    await settleIn(table, before, now);
  });
}

/** The dealer starts a full table on-chain, and the first hand is dealt. */
async function start(table: Room, now: number) {
  const data = await readChain(table.id);
  if (!data) {
    table.retryAt = now + RETRY_MS;
    return;
  }
  await reconcile(table, data);
  if (table.status !== 'open' || !isFull(table)) return;
  if (data.status === BlackjackStatus.Open) {
    try {
      const client = await dealerClient();
      if (!client) throw new Error('no dealer key (NUXT_DEALER_KEYPAIR)');
      await client.solucky.instructions
        .startBlackjackTable({ signer: client.payer, blackjackTable: toAddress(table.id) })
        .sendTransaction();
    } catch (error) {
      console.warn(`blackjack ${table.id}: start failed: ${error instanceof Error ? error.message : String(error)}`);
      table.retryAt = now + RETRY_MS;
      return;
    }
  }
  dealHand(table, now);
}

/** The dealer reports the side that won, and the program pays it. */
async function settle(table: Room, now: number) {
  const data = await readChain(table.id);
  if (data === false || (data && data.status === BlackjackStatus.Refunded)) {
    await remove(table.id, now);
    return false;
  }
  if (data) await reconcile(table, data);
  if (table.paid) return;
  try {
    const client = await dealerClient();
    if (!data || !client) throw new Error(data ? 'no dealer key (NUXT_DEALER_KEYPAIR)' : 'the chain did not answer');
    const side = table.winner!;
    const instruction = await getSettleBlackjackTableInstructionAsync(
      { signer: client.payer, blackjackTable: toAddress(table.id), creator: data.creator, side },
      { programAddress: chain().programAddress },
    );
    const winners = data.seats.filter((_, i) => i < table.seats.length && sideOfSeat(i, table.terms.sides) === side);
    await client.sendTransaction([withWallets(instruction, winners)]);
    table.paid = true;
  } catch (error) {
    console.warn(`blackjack ${table.id}: settle failed: ${error instanceof Error ? error.message : String(error)}`);
    table.retryAt = now + RETRY_MS;
  }
}

/** One table's turn of the clock. */
function step(id: string) {
  return withTable(id, async (table, now) => {
    if (table.removeAt !== null) {
      if (now < table.removeAt) return false;
      await remove(id, now);
      return false;
    }
    if (table.retryAt !== null) {
      if (now < table.retryAt) return false;
      table.retryAt = null;
      return table.status === 'open' ? start(table, now) : table.status === 'over' ? settle(table, now) : true;
    }
    return tick(table, now);
  });
}

/** The clock: every table whose time has come moves, and the next wake-up is set. */
export async function wakeBlackjack() {
  const now = Date.now();
  let next = Infinity;
  for (const key of await store().getKeys('t:')) {
    const id = key.slice(2);
    const table = await load(id);
    const wake = table && nextWake(table);
    if (!wake) continue;
    if (wake <= now) await step(id);
    else next = Math.min(next, wake);
  }
  if (next !== Infinity) await wakeBy(next, wakeBlackjack);
}

const watcherOf = async (peer: string): Promise<Watcher> =>
  (await store().getItem<Watcher>(`p:${peer}`)) ?? { m: null, a: null, l: false };

/** Adds a socket to a table's (or the room's) watchers, or with `address` undefined takes it off. */
async function mark(peer: string, id: string, address?: string | null) {
  await inTurn(`w:${id}`, async () => {
    const all = (await store().getItem<Watchers>(`w:${id}`)) ?? {};
    const watchers = Object.fromEntries(Object.entries(all).filter(([p]) => p !== peer));
    if (address !== undefined) watchers[peer] = address;
    await store().setItem(`w:${id}`, watchers);
  });
}

let lobbyReadAt = 0;

/** Brings the room in line with the chain, at most once a minute: tables opened without a word to us, and tables gone. */
async function refreshLobby(now: number) {
  if (now - lobbyReadAt < LOBBY_REFRESH_MS) return;
  lobbyReadAt = now;
  try {
    const { rpcUrl, programAddress } = chain();
    const onChain = await fetchBlackjackTables(createSolanaRpc(rpcUrl), {}, programAddress);
    const known = new Set((await store().getKeys('t:')).map((key) => key.slice(2)));
    const live = ({ data }: (typeof onChain)[number]) =>
      data.status === BlackjackStatus.Open || data.status === BlackjackStatus.Playing;
    for (const { address } of onChain.filter(live)) if (!known.has(address)) await syncBlackjack(address);
    for (const id of known) if (!onChain.some(({ address }) => address === id)) await syncBlackjack(id);
  } catch {
    // The room we have stands until the chain answers.
  }
}

/** A socket enters the room, as the wallet it proved or unnamed: it gets the tables, the people and the room's chat. */
export async function lobbyBlackjack(peer: string, address: string | null) {
  const now = Date.now();
  const watcher = await watcherOf(peer);
  const known = (await watchersOf(LOBBY))[peer];
  await store().setItem(`p:${peer}`, { ...watcher, a: address, l: true });
  await mark(peer, LOBBY, address);
  send(peer, { t: 'bj', l: await floor(now) });
  send(peer, { t: 'bj', id: LOBBY, c: (await store().getItem<BlackjackChat[]>(`c:${LOBBY}`)) ?? [], all: true });
  // A player here, new or back under a name they just took: the whole room hears it. A spectator only needs the list.
  if (address || known) await toAll(LOBBY, await people());
  else send(peer, await people());
  await refreshLobby(now);
}

/** A socket opens a table, as the wallet it proved or as a spectator: it gets the table and its chat. */
export async function watchBlackjack(peer: string, id: string, address: string | null) {
  const watcher = await watcherOf(peer);
  if (watcher.m && watcher.m !== id) await mark(peer, watcher.m);
  if (!(await load(id))) await syncBlackjack(id);
  const table = await load(id);
  await store().setItem(`p:${peer}`, { ...watcher, m: table ? id : null, a: address });
  if (!table) return send(peer, { t: 'bj', id, v: null });
  await mark(peer, id, address);
  send(peer, { t: 'bj', id, v: viewOf(table, address, Date.now()) });
  send(peer, { t: 'bj', id, c: (await store().getItem<BlackjackChat[]>(`c:${id}`)) ?? [], all: true });
}

/** A socket closes its table, or (`gone`) leaves the room: its seat, if it has one, stays its wallet's. */
export async function unwatchBlackjack(peer: string, gone = false) {
  const watcher = await store().getItem<Watcher>(`p:${peer}`);
  if (!watcher) return;
  if (watcher.m) await mark(peer, watcher.m);
  if (!gone) return store().setItem(`p:${peer}`, { ...watcher, m: null });
  await store().removeItem(`p:${peer}`);
  if (!watcher.l) return;
  await mark(peer, LOBBY);
  if (watcher.a) await toAll(LOBBY, await people());
}

/** A move from a socket, played if its wallet sits at the table it watches and it is its turn. */
export async function actBlackjack(peer: string, move: BlackjackMove) {
  const { m, a } = await watcherOf(peer);
  if (!m || !a) return;
  await withTable(m, (table, now) =>
    playBlackjack(table, seatOf(table, a), move.a, now, move.a === 'hit' ? move.n : undefined),
  );
}

/**
 * A line of chat from a signed-in wallet: at the table it watches (anyone in
 * the viewers' channel, only the seated in the players'), or in the room's.
 */
export async function sayBlackjack(peer: string, channel: 'v' | 'p', text: string) {
  const { m, a } = await watcherOf(peer);
  if (!a) return;
  const id = m ?? LOBBY;
  await inTurn(`c:${id}`, async () => {
    const table = m ? await load(m) : null;
    if (m ? !table || (channel === 'p' && seatOf(table, a) === -1) : channel !== 'v') return;
    const line: BlackjackChat = { c: channel, who: await whoOf(a), m: text, at: Date.now() };
    const chat = (await store().getItem<BlackjackChat[]>(`c:${id}`)) ?? [];
    await store().setItem(`c:${id}`, [...chat, line].slice(-CHAT_KEPT));
    await toAll(id, { t: 'bj', id, c: [line] });
  });
}

/** A player seated at an open table invites a wallet in the room to it. */
export async function inviteBlackjack(peer: string, to: string) {
  const { m, a } = await watcherOf(peer);
  const table = m && a ? await load(m) : null;
  if (!table || table.status !== 'open' || seatOf(table, a!) === -1 || a === to) return;
  const message: ServerMessage = { t: 'bj', inv: { from: await whoOf(a!), id: table.id, terms: table.terms } };
  const sockets = liveSockets();
  for (const [socket, address] of Object.entries(await watchersOf(LOBBY, sockets)))
    if (address === to) send(socket, message, sockets);
}
