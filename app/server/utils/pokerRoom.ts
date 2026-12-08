/**
 * Poker's tables as they are played: the rules are server/utils/poker.ts,
 * the money is on-chain (programs/solucky/src/instructions/poker_table.rs),
 * and this joins them over the live socket (server/routes/_live.ts).
 *
 * A table is known here once someone names its address and the chain has
 * it. Chips are only ever credited from what the table's account says each
 * seat paid, read by the server itself, so a page cannot invent any. When
 * two players sit, the dealer's key starts the table on-chain; when one
 * player holds every chip, it reports the places and the program pays them.
 *
 * Tables, watchers and chat live in storage (the Durable Object's on
 * Cloudflare, memory on Node): the object sleeps between messages. Seats are
 * held by wallets, so a player who comes back on another socket is still at
 * their seat. The clock is the object's alarm (`wakeBy`).
 *
 * The house plays too, with its own key (`NUXT_HOUSE_KEYPAIR`) and purse:
 * it keeps a table open with itself seated, so there is always a game to
 * join, and moves at its seats as server/utils/pokerBot.ts decides, from the
 * table as its seat sees it.
 */
import {
  address as toAddress,
  createClient,
  createKeyPairSignerFromBytes,
  createSolanaRpc,
  type KeyPairSigner,
} from '@solana/kit';
import { solanaRpc } from '@solana/kit-plugin-rpc';
import { payer } from '@solana/kit-plugin-signer';
import {
  fetchMaybePokerTable,
  fetchPokerTables,
  findConfigPda,
  findGamePda,
  findPokerTablePda,
  getBuyPokerChipsInstructionAsync,
  getOpenPokerTableInstructionAsync,
  getSettlePokerTableInstructionAsync,
  NO_SEAT,
  POKER,
  PokerStatus,
  type PokerTable as ChainTable,
  prizeSplit,
  SOLUCKY_PROGRAM_ADDRESS,
  soluckyProgram,
  withPurses,
  findPursePda,
} from '@solucky/client';

import {
  chainTerms,
  POKER_HOUSE_NAME,
  POKER_TURN_SECONDS,
  type PokerChat,
  type PokerHand,
  type PokerMove,
  type PokerNews,
  type PokerSummary,
  type PokerTerms,
} from '../../app/utils/poker';
import type { Who } from '../../app/utils/profile';
import { chatLine } from './chat';
import { liveSockets, wakeBy } from './durable';
import type { ServerMessage } from './live';
import { roomWatchers, send, type Watcher } from './room';
import { notifyWallet } from './notify';
import {
  addChips,
  begin,
  conclude,
  lateEnd,
  leaveSeat,
  newTable,
  playPoker,
  type PokerTable,
  seatOf,
  summaryOf,
  tick,
  pokerView,
  wakeAt,
} from './poker';
import { botMove } from './pokerBot';
import { whoOf } from './profile';
import { serverRpcUrl } from './rpc';

/** A table with what the room keeps beside the rules. */
interface Room extends PokerTable {
  creatorWho: Who | null;
  /** Chips already given to each seat for what it paid on-chain. */
  credited: number[];
  /** Chips bought during a hand, added when it ends. */
  pending: number[];
  /** The chain was read at the close of late entry, for buys no page told us of. */
  lateSynced: boolean;
  /** When to try the chain again after a start or a settlement failed. */
  retryAt: number | null;
  /** When a paid table leaves the lobby. */
  removeAt: number | null;
  /** The house's seat, -1 (or missing, in tables kept before it played) when it has none. */
  house?: number;
}

const NO_KEY = '11111111111111111111111111111111';
/** Two players in: the first hand is dealt this long after, so others can sit. */
/** Hands kept in a table's record. */
const HANDS_KEPT = 30;
const START_MS = 20_000;
const RETRY_MS = 30_000;
/** A paid table stays listed this long, to read how it ended. */
const KEEP_MS = 600_000;
const CHAT_KEPT = 50;
const LOBBY_REFRESH_MS = 60_000;
const LOBBY = 'lobby';
/** The house moves this long after its turn comes, give or take a second and a half: as long as a person might think. */
const THINK_MS = 1_500;
/** After the house could not open a table (no chips, a pause, the chain), it tries again this much later. */
const HOUSE_RETRY_MS = 300_000;

const store = () => useStorage('poker');
const { watchersOf, watcherOf, toAll: toTable, mark } = roomWatchers(store);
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

export function chain() {
  const config = useRuntimeConfig();
  const programAddress = config.public.programId ? toAddress(config.public.programId) : SOLUCKY_PROGRAM_ADDRESS;
  return { config, programAddress, rpcUrl: serverRpcUrl(config) };
}

/** The signer of a key from the config, or null when it is not set. */
async function signerOf(key: unknown) {
  if (!key) return null;
  // Nuxt parses a JSON array in an environment variable into an array.
  const bytes = (Array.isArray(key) ? key : JSON.parse(String(key))) as number[];
  return createKeyPairSignerFromBytes(new Uint8Array(bytes));
}

function clientOf(signer: KeyPairSigner) {
  const { programAddress, rpcUrl } = chain();
  return createClient()
    .use(payer(signer))
    .use(solanaRpc({ rpcUrl, transactionConfig: { version: 0 } }))
    .use(soluckyProgram({ programAddress }));
}

/** A client that signs as the dealer, or null when the site has no key for it. */
export async function dealerClient() {
  const { config } = chain();
  const signer = await signerOf(config.dealerKeypair || config.crankKeypair);
  return signer && clientOf(signer);
}

let houseKey: Promise<KeyPairSigner | null> | undefined;
/** The house's player's key, or null when the site has none (then the house does not play). */
const houseSigner = () => (houseKey ??= signerOf(useRuntimeConfig().houseKeypair).catch(() => null));

/** How a player shows up at the tables: the house by its name, anyone else by their profile. */
async function playerWho(address: string): Promise<Who> {
  return address === (await houseSigner())?.address
    ? { a: address, name: POKER_HOUSE_NAME, cc: null, av: null }
    : whoOf(address);
}

/** The table's account, `false` if the chain has none, or null when it could not be read. */
async function readChain(id: string): Promise<ChainTable | false | null> {
  try {
    const { rpcUrl } = chain();
    const account = await fetchMaybePokerTable(createSolanaRpc(rpcUrl), toAddress(id), { commitment: 'confirmed' });
    return account.exists ? account.data : false;
  } catch {
    return null;
  }
}

/** Sends everyone on a table the table as they see it. */
async function show(table: Room, now: number) {
  const sockets = liveSockets();
  for (const [peer, address] of Object.entries(await watchersOf(table.id, sockets)))
    send(peer, { t: 'pk', id: table.id, v: pokerView(table, address, now) }, sockets);
}

async function summaries(now: number): Promise<PokerSummary[]> {
  // ponytail: every table is read for each list; keep the summaries in one record past a few hundred tables.
  const tables = await Promise.all((await store().getKeys('t:')).map((key) => store().getItem<Room>(key)));
  return tables.filter((table) => !!table).map((table) => summaryOf(table, table.creatorWho, now));
}

async function showLobby(now: number) {
  const sockets = liveSockets();
  const peers = Object.keys(await watchersOf(LOBBY, sockets));
  if (!peers.length) return;
  const message: ServerMessage = { t: 'pk', l: await summaries(now) };
  for (const peer of peers) send(peer, message, sockets);
}

/** What the lobby and the toasts watch for in a change. */
function snapshot(table: Room, now: number) {
  return {
    seats: table.seats.map((seat) => seat?.a ?? null),
    bust: table.bust.length,
    blinds: table.blinds.join(),
    hand: table.hand,
    ended: table.last !== null,
    status: table.status,
    turn: table.turn,
    summary: JSON.stringify({ ...summaryOf(table, null, now), lateMs: null }),
  };
}

/**
 * Chips the chain says a seat paid for and the table has not given yet. A
 * player in a hand gets theirs when it ends: a stack does not grow mid-hand.
 */
async function reconcile(table: Room, data: ChainTable) {
  const house = (await houseSigner())?.address;
  table.house = house ? data.seats.indexOf(house) : -1;
  for (let i = 0; i < table.seats.length; i++) {
    const owner = data.seats[i]!;
    const seat = table.seats[i];
    if (owner === NO_KEY) {
      if (seat && table.status === 'open') leaveSeat(table, seat.a);
      table.credited[i] = 0;
      continue;
    }
    const delta = Number(data.paid[i]!) - table.credited[i]! - table.pending[i]!;
    if (delta <= 0) continue;
    if (seat && seat.a === owner && table.street !== null && seat.cards.length && !seat.folded)
      table.pending[i]! += delta;
    else {
      const who = await playerWho(owner);
      if (addChips(table, i, { a: owner, who, cc: who.cc }, delta)) table.credited[i]! += delta;
    }
  }
  if (data.status === PokerStatus.Settled) {
    table.status = 'over';
    table.paid = true;
  }
}

/** Gives the chips bought during the hand that just ended; a table that ended on it plays on. */
function givePending(table: Room, now: number) {
  if (table.street !== null) return;
  table.pending.forEach((chips, i) => {
    const seat = table.seats[i];
    if (!chips || !seat) return;
    addChips(table, i, seat, chips);
    table.credited[i]! += chips;
    table.pending[i] = 0;
    if (table.status === 'over' && !table.paid) {
      table.status = 'playing';
      table.places = [];
      table.nextAt = now;
    }
  });
}

/** Whether it is the house's move. */
const houseTurn = (table: Room) => table.status === 'playing' && table.turn !== null && table.turn === table.house;

/** When the house moves: a moment after its turn came, a little longer on some streets than others. */
const houseAt = (table: Room) =>
  table.deadline - POKER_TURN_SECONDS * 1000 + THINK_MS + ((table.hand * 7 + (table.street ?? 0) * 3) % 5) * 400;

/** When the table next needs the clock. */
function nextWake(table: Room): number | null {
  if (table.removeAt !== null) return table.removeAt;
  if (table.retryAt !== null) return table.retryAt;
  if (table.status === 'open') return table.startAt;
  if (table.status === 'over') return null;
  return houseTurn(table) ? houseAt(table) : wakeAt(table);
}

/** After any change: keeps the table, sets its clock, and tells its watchers, the lobby and the toasts. */
async function settleIn(table: Room, before: ReturnType<typeof snapshot>, now: number) {
  givePending(table, now);
  if (table.status === 'open') {
    const seated = table.seats.filter(Boolean).length;
    table.startAt = seated < 2 ? null : (table.startAt ?? now + START_MS);
  }
  if (table.paid) table.removeAt ??= now + KEEP_MS;
  // The places are reported a moment after the last hand, once everyone has seen it.
  else if (table.status === 'over') table.retryAt ??= now + 1_500;
  await store().setItem(`t:${table.id}`, table);
  const wake = nextWake(table);
  if (wake !== null) await wakeBy(wake, wakePoker);
  await show(table, now);

  const after = snapshot(table, now);
  const news: PokerNews[] = [];
  for (const seat of table.seats)
    if (seat && !before.seats.includes(seat.a)) news.push({ k: 'sat', who: seat.who, a: seat.a });
  for (const address of before.seats)
    if (address && !after.seats.includes(address)) news.push({ k: 'left', who: null, a: address });
  for (const address of table.bust.slice(before.bust)) {
    const seat = table.seats[seatOf(table, address)];
    news.push({ k: 'bust', who: seat?.who ?? null, a: address });
  }
  if (after.hand !== before.hand && before.hand > 0 && after.blinds !== before.blinds)
    news.push({ k: 'blinds', blinds: table.blinds });
  if (after.status === 'over' && before.status !== 'over') news.push({ k: 'over' });
  for (const n of news) await toTable(table.id, { t: 'pk', id: table.id, n });
  // A hand that just ended goes in the table's record.
  if (table.last && (!before.ended || after.hand !== before.hand)) {
    const hand: PokerHand = {
      n: table.hand,
      board: [...table.board],
      wins: table.last.wins.map(({ seat, amount, cat }) => {
        const { a, who } = table.seats[seat]!;
        return { a, who, amount, cat };
      }),
    };
    const hands = (await store().getItem<PokerHand[]>(`h:${table.id}`)) ?? [];
    await store().setItem(`h:${table.id}`, [...hands, hand].slice(-HANDS_KEPT));
    await toTable(table.id, { t: 'pk', id: table.id, h: [hand] });
  }
  if (after.summary !== before.summary) await showLobby(now);

  // A player whose move it is, away from the table, hears it on their device.
  if (table.turn !== null && (table.turn !== before.turn || after.hand !== before.hand)) {
    const mover = table.seats[table.turn]!.a;
    if (!Object.values(await watchersOf(table.id)).includes(mover))
      await notifyWallet(mover, { kind: 'turn', game: 'poker', id: table.id });
  }
}

/** Runs a change on a table that exists; `false` from it means nothing changed. */
function withTable(id: string, change: (table: Room, now: number) => Promise<unknown> | unknown) {
  return inTurn(id, async () => {
    const table = await load(id);
    if (!table) return;
    const now = Date.now();
    const before = snapshot(table, now);
    if ((await change(table, now)) !== false) await settleIn(table, before, now);
  });
}

async function remove(id: string, now: number) {
  await store().removeItem(`t:${id}`);
  await store().removeItem(`c:${id}`);
  await store().removeItem(`h:${id}`);
  await toTable(id, { t: 'pk', id, v: null });
  await store().removeItem(`w:${id}`);
  chains.delete(id);
  await showLobby(now);
}

/**
 * Reads a table from the chain and brings ours in line: a table we did not
 * know, chips bought, a seat left, a table cancelled. Pages ask for it after
 * their own transactions; what it does only ever comes from the chain.
 */
export function syncPoker(id: string) {
  return inTurn(id, async () => {
    const data = await readChain(id);
    if (data === null) return;
    const now = Date.now();
    let table = await load(id);
    if (data === false || data.status === PokerStatus.Refunded) {
      if (table) await remove(id, now);
      return;
    }
    if (!table) {
      if (data.status === PokerStatus.Settled) return;
      const terms = {
        seats: data.terms.seats,
        minBuy: Number(data.terms.minBuyIn),
        maxBuy: Number(data.terms.maxBuyIn),
        smallBlind: Number(data.terms.smallBlind),
        levelSeconds: data.terms.levelSeconds,
        lateSeconds: data.terms.lateSeconds,
        royaltyBps: data.terms.royaltyBps,
        payoutBps: data.terms.payoutBps as [number, number, number],
      };
      table = {
        ...newTable(id, data.creator, terms),
        creatorWho: await playerWho(data.creator),
        credited: Array(terms.seats).fill(0),
        pending: Array(terms.seats).fill(0),
        lateSynced: false,
        retryAt: null,
        removeAt: null,
      };
    }
    const before = snapshot(table, now);
    await reconcile(table, data);
    // A table the chain says is playing and we never started: ours was lost.
    if (data.status === PokerStatus.Playing && table.status === 'open') begin(table, now);
    await settleIn(table, before, now);
  });
}

/** The dealer starts the table on-chain, and the first hand is on its way. */
async function start(table: Room, now: number) {
  const data = await readChain(table.id);
  if (!data) return;
  await reconcile(table, data);
  if (data.status === PokerStatus.Open) {
    if (table.seats.filter(Boolean).length < 2) return;
    const client = await dealerClient();
    if (!client) {
      console.warn('poker: no dealer key (NUXT_DEALER_KEYPAIR), tables cannot start');
      table.retryAt = now + RETRY_MS;
      return;
    }
    try {
      await client.solucky.instructions
        .startPokerTable({ signer: client.payer, pokerTable: toAddress(table.id) })
        .sendTransaction();
    } catch (error) {
      console.warn(`poker ${table.id}: start failed: ${error instanceof Error ? error.message : String(error)}`);
      table.retryAt = now + RETRY_MS;
      return;
    }
  }
  if (table.status !== 'open') return;
  begin(table, now);
  for (const seat of table.seats) {
    if (seat && !Object.values(await watchersOf(table.id)).includes(seat.a))
      await notifyWallet(seat.a, { kind: 'start', game: 'poker', id: table.id });
  }
}

/** The dealer reports the places, and the program pays them. */
async function settle(table: Room, now: number) {
  const data = await readChain(table.id);
  if (!data) {
    table.retryAt = now + RETRY_MS;
    return;
  }
  // A buy no page told us of puts the table back in play.
  await reconcile(table, data);
  givePending(table, now);
  if (table.status !== 'over') return;
  const count = Math.min(table.terms.payoutBps.filter((bps) => bps > 0).length, data.seated);
  const winners = table.places.slice(0, count).map((address) => toAddress(address));
  if (!table.paid) {
    const client = await dealerClient();
    try {
      if (!client) throw new Error('no dealer key (NUXT_DEALER_KEYPAIR)');
      const places = Uint8Array.from([0, 1, 2], (i) => (i < count ? data.seats.indexOf(winners[i]!) : NO_SEAT));
      const { programAddress } = chain();
      const [creatorPurse] = await findPursePda({ owner: data.creator }, { programAddress });
      const instruction = await getSettlePokerTableInstructionAsync(
        { signer: client.payer, pokerTable: toAddress(table.id), creatorPurse, places },
        { programAddress },
      );
      await client.sendTransaction([await withPurses(instruction, winners, { programAddress })]);
    } catch (error) {
      console.warn(`poker ${table.id}: settle failed: ${error instanceof Error ? error.message : String(error)}`);
      table.retryAt = now + RETRY_MS;
      return;
    }
    table.paid = true;
  }
  const { payouts } = prizeSplit(data.pot, data.feeBps, data.terms, data.seated);
  const places = winners.map((a, i) => ({
    a,
    who: table.seats[seatOf(table, a)]?.who ?? null,
    amount: String(payouts[i] ?? 0n),
  }));
  await toTable(table.id, { t: 'pk', id: table.id, n: { k: 'paid', places } });
  for (const place of places)
    await notifyWallet(place.a, { kind: 'won', game: 'poker', id: table.id, prize: place.amount });
}

/** One table's turn of the clock. */
function step(id: string) {
  return withTable(id, async (table, now) => {
    if (table.removeAt !== null && now >= table.removeAt) {
      await remove(id, now);
      return false;
    }
    if (table.retryAt !== null) {
      if (now < table.retryAt) return false;
      table.retryAt = null;
    }
    if (table.status === 'open') {
      if (table.startAt === null || now < table.startAt) return false;
      return start(table, now);
    }
    if (table.status === 'over') return table.paid ? false : settle(table, now);
    // Late entry just closed: buys no page told us of are read before anyone is ranked.
    if (!table.lateSynced && now >= lateEnd(table)!) {
      table.lateSynced = true;
      const data = await readChain(id);
      if (data) await reconcile(table, data);
      givePending(table, now);
      conclude(table, now);
      return true;
    }
    if (houseTurn(table) && now >= houseAt(table)) {
      const seat = table.turn!;
      const house = (await houseSigner())?.address;
      if (house === table.seats[seat]!.a && playPoker(table, seat, botMove(pokerView(table, house, now)), now))
        return true;
      // The site no longer has the house's key, or the move was refused: the clock plays the seat.
      table.house = -1;
      return true;
    }
    return tick(table, now);
  });
}

/** The clock: every table whose time has come moves, and the next wake-up is set. */
export async function wakePoker() {
  const now = Date.now();
  let next = Infinity;
  for (const key of await store().getKeys('t:')) {
    const id = key.slice(2);
    const table = await load(id);
    if (!table) continue;
    const wake = nextWake(table);
    if (wake === null) continue;
    if (wake <= now) await step(id);
    else next = Math.min(next, wake);
  }
  if (next !== Infinity) await wakeBy(next, wakePoker);
  // A house table that just started leaves none open: the house opens the next.
  await ensureHouseTable();
}

let houseRetryAt = 0;

/**
 * The house's sit-and-go: six seats, the game's lowest buy-in to five times
 * it, blinds that double every five minutes, ten minutes of late entry, and
 * no royalty: the winner takes the prize.
 */
export function houseTerms(ticketPrice: number): PokerTerms {
  return {
    seats: 6,
    minBuy: ticketPrice,
    maxBuy: ticketPrice * 5,
    smallBlind: Math.max(1, Math.round(ticketPrice / 100)),
    levelSeconds: 300,
    lateSeconds: 600,
    royaltyBps: 0,
    payoutBps: [10_000, 0, 0],
  };
}

/**
 * Keeps a table open with the house sitting at it, so a player always has a
 * game: when there is none, the house opens one and buys in at its first
 * seat, in one transaction, with the lowest buy-in.
 */
function ensureHouseTable(now = Date.now()) {
  return inTurn('house', async () => {
    const signer = await houseSigner();
    if (!signer || now < houseRetryAt) return;
    const tables = await Promise.all((await store().getKeys('t:')).map((key) => store().getItem<Room>(key)));
    const waiting = (table: Room | null) =>
      !!table &&
      table.creator === signer.address &&
      table.status === 'open' &&
      seatOf(table, signer.address) !== -1 &&
      table.seats.some((seat) => !seat);
    if (tables.some(waiting)) return;
    // ponytail: a read of the new table that fails right after it opens can open a second one, until refreshLobby finds the first.
    houseRetryAt = now + HOUSE_RETRY_MS;
    try {
      const { programAddress } = chain();
      const client = clientOf(signer);
      const [[gameAddress], [configAddress], [purse]] = await Promise.all([
        findGamePda({ kind: POKER }, { programAddress }),
        findConfigPda({ programAddress }),
        findPursePda({ owner: signer.address }, { programAddress }),
      ]);
      const [game, config, chips] = await Promise.all([
        client.solucky.accounts.game.fetch(gameAddress, { commitment: 'confirmed' }),
        client.solucky.accounts.config.fetch(configAddress, { commitment: 'confirmed' }),
        client.solucky.accounts.purse.fetchMaybe(purse, { commitment: 'confirmed' }),
      ]);
      if (config.data.paused) return;
      const terms = houseTerms(Number(game.data.ticketPrice));
      if (!chips.exists || chips.data.chips < BigInt(terms.minBuy)) {
        console.warn(`poker: the house's purse (${signer.address}) has too few chips to sit`);
        return;
      }
      const nonce = BigInt.asUintN(64, BigInt(now) * 1_000n + BigInt(Math.floor(Math.random() * 1_000)));
      const [table] = await findPokerTablePda({ creator: signer.address, nonce }, { programAddress });
      const onChain = chainTerms(terms);
      await client.sendTransaction([
        await getOpenPokerTableInstructionAsync(
          { signer, purse, game: gameAddress, pokerTable: table, nonce, terms: onChain },
          { programAddress },
        ),
        await getBuyPokerChipsInstructionAsync(
          { buyer: signer, purse, pokerTable: table, seat: 0, amount: BigInt(terms.minBuy), terms: onChain },
          { programAddress },
        ),
      ]);
      houseRetryAt = 0;
      await syncPoker(table);
    } catch (error) {
      console.warn(
        `poker: the house could not open a table: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  });
}

let lobbyReadAt = 0;

/**
 * Brings the list in line with the chain, at most once a minute: tables
 * opened without a word to us, and tables gone.
 */
async function refreshLobby(now: number) {
  if (now - lobbyReadAt < LOBBY_REFRESH_MS) return;
  lobbyReadAt = now;
  try {
    const { rpcUrl, programAddress } = chain();
    const onChain = await fetchPokerTables(createSolanaRpc(rpcUrl), {}, programAddress);
    const known = new Set((await store().getKeys('t:')).map((key) => key.slice(2)));
    const live = onChain.filter(({ data }) => data.status === PokerStatus.Open || data.status === PokerStatus.Playing);
    for (const { address } of live) if (!known.has(address)) await syncPoker(address);
    for (const id of known) if (!onChain.some(({ address }) => address === id)) await syncPoker(id);
  } catch {
    // The list we have stands until the chain answers.
  }
}

/** A socket follows the list of tables. */
export async function lobbyPoker(peer: string) {
  const now = Date.now();
  const watcher = await watcherOf(peer);
  await store().setItem(`p:${peer}`, { ...watcher, l: true });
  await mark(peer, LOBBY, null);
  send(peer, { t: 'pk', l: await summaries(now) });
  await refreshLobby(now);
  await ensureHouseTable(now);
}

/** A socket opens a table, as the wallet it proved or as a spectator: it gets the table and its chat. */
export async function watchPoker(peer: string, id: string, address: string | null) {
  const watcher = await watcherOf(peer);
  if (watcher.m && watcher.m !== id) await mark(peer, watcher.m);
  if (!(await load(id))) await syncPoker(id);
  const table = await load(id);
  await store().setItem(`p:${peer}`, { ...watcher, m: table ? id : null, a: address });
  if (!table) return send(peer, { t: 'pk', id, v: null });
  await mark(peer, id, address);
  send(peer, { t: 'pk', id, v: pokerView(table, address, Date.now()) });
  send(peer, { t: 'pk', id, c: (await store().getItem<PokerChat[]>(`c:${id}`)) ?? [], all: true });
  send(peer, { t: 'pk', id, h: (await store().getItem<PokerHand[]>(`h:${id}`)) ?? [], all: true });
}

/** A socket closes its table, or closes altogether: its seat, if it has one, stays its wallet's. */
export async function unwatchPoker(peer: string, gone = false) {
  const watcher = await store().getItem<Watcher>(`p:${peer}`);
  if (!watcher) return;
  if (watcher.m) await mark(peer, watcher.m);
  if (gone) {
    if (watcher.l) await mark(peer, LOBBY);
    await store().removeItem(`p:${peer}`);
  } else await store().setItem(`p:${peer}`, { ...watcher, m: null });
}

/** A move from a socket, played if its wallet sits at the table it watches and it is its turn. */
export async function actPoker(peer: string, move: PokerMove) {
  const { m, a } = await watcherOf(peer);
  if (!m || !a) return;
  await withTable(m, (table, now) => {
    const seat = seatOf(table, a);
    return seat !== -1 && playPoker(table, seat, move, now);
  });
}

/** A line of chat: any signed-in wallet in the viewers' channel, only the seated in the players'. */
export async function sayPoker(peer: string, channel: 'v' | 'p', text: string) {
  const { m, a } = await watcherOf(peer);
  if (!m || !a) return;
  await inTurn(`c:${m}`, async () => {
    const table = await load(m);
    if (!table || (channel === 'p' && seatOf(table, a) === -1)) return;
    const line = await chatLine(a, channel, text);
    if (!line) return;
    const chat = (await store().getItem<PokerChat[]>(`c:${m}`)) ?? [];
    await store().setItem(`c:${m}`, [...chat, line].slice(-CHAT_KEPT));
    await toTable(m, { t: 'pk', id: m, c: [line] });
  });
}
