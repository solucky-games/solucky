/**
 * The live table: who else is on the site right now, over the app's own
 * WebSocket (server/routes/_live.ts), and what they do, for the toasts
 * (AppLive.vue): visitors arriving, players signing up and in, bets the
 * server read on-chain and wins the crank paid. Tickets, pots and draws on
 * the page still come from the chain (useLottery); a `bet` event only says
 * a game's round just changed, so a page reads it now.
 *
 * One connection per browser tab, opened by the first component that uses it
 * (AppLive, on every page) and closed with the last. Reconnects with backoff;
 * a dropped socket only dims the "live" light, the game keeps working without it.
 */
import type { BaccaratChat, BaccaratHand, BaccaratInvite, BaccaratView } from '~/utils/baccarat';
import type { BlackjackChat, BlackjackInvite, BlackjackView } from '~/utils/blackjack';
import type { PokerChat, PokerHand, PokerNews, PokerSummary, PokerView } from '~/utils/poker';
import type { Who } from '~/utils/profile';

export type LiveStatus = 'connecting' | 'live' | 'offline';

export interface LivePeer {
  id: string;
  cc: string | null;
  pick: boolean;
}

export type LiveEvent =
  | { t: 'join'; peer: LivePeer; online: number }
  | { t: 'leave'; id: string; online: number }
  /** Someone's tickets in game `g` just confirmed. */
  | { t: 'bet'; g: number }
  /** A player with a profile signed in. */
  | { t: 'login'; who: Who; online: number }
  | Extract<ServerMessage, { t: 'signup' | 'play' | 'win' | 'bj' | 'bc' | 'qm' | 'qc' | 'pk' | 'chat' }>;

type ServerMessage =
  | { t: 'hello'; id: string; online: number; peers: LivePeer[] }
  | { t: 'join'; id: string; cc: string | null; online: number }
  | { t: 'leave'; id: string; online: number }
  | { t: 'peer'; id: string; cc: string | null }
  | { t: 'pick'; id: string; on: boolean }
  | { t: 'bet'; id: string; g: number }
  | { t: 'login'; id: string; cc: string | null; online: number; who: Who }
  | { t: 'signup'; who: Who }
  /** Tickets confirmed on-chain: the numbers, the pot after them (lamports) and the round's ticket count. */
  | { t: 'play'; who: Who; g: number; n: number[]; pot: string; count: number }
  /** A prize just paid (lamports). */
  | { t: 'win'; who: Who; g: number; number: number; payout: string }
  /**
   * Blackjack (useBlackjack): every table as a spectator sees it, the players in the room, the table
   * `id` as you see it, lines of a chat (`id` is 'lobby' for the room's), or an invitation to a table.
   */
  | { t: 'bj'; l: BlackjackView[] }
  | { t: 'bj'; p: Who[] }
  | { t: 'bj'; id: string; v: BlackjackView | null }
  | { t: 'bj'; id: string; c: BlackjackChat[]; all?: boolean }
  | { t: 'bj'; inv: BlackjackInvite }
  /** Baccarat (useBaccarat): every table, the players in the room, a table, lines of a chat, its hands, an invitation. */
  | { t: 'bc'; l: BaccaratView[] }
  | { t: 'bc'; p: Who[] }
  | { t: 'bc'; id: string; v: BaccaratView | null }
  | { t: 'bc'; id: string; c: BaccaratChat[]; all?: boolean }
  | { t: 'bc'; id: string; h: BaccaratHand[]; all?: boolean }
  | { t: 'bc'; inv: BaccaratInvite }
  /** The Queens match at address `m` changed on-chain (useQueens reads it). */
  | { t: 'qm'; m: string }
  /** A player opened Queens match `m` for wallet `to` alone (AppLive tells that wallet). */
  | { t: 'qc'; to: string; from: Who; m: string }
  /** Poker (usePoker): the list of tables, or the table `id` as you see it, lines of its chat, or its news. */
  | { t: 'pk'; l: PokerSummary[] }
  | { t: 'pk'; id: string; v: PokerView | null }
  | { t: 'pk'; id: string; c: PokerChat[]; all?: boolean }
  | { t: 'pk'; id: string; h: PokerHand[]; all?: boolean }
  | { t: 'pk'; id: string; n: PokerNews }
  /** The site's chat (AppChat): new lines, or all of them after the operator removed some. */
  | { t: 'chat'; c: PokerChat[]; all?: boolean };

const HEARTBEAT_MS = 20_000;
/** The keypad counts as "in use" this long after the last key. */
const PICK_IDLE_MS = 6_000;

const status = ref<LiveStatus>('offline');
const online = ref(0);
const peers = shallowRef(new Map<string, LivePeer>());
const listeners = new Set<(event: LiveEvent) => void>();

let socket: WebSocket | null = null;
let users = 0;
let attempt = 0;
/** Who the table was told this tab is: null not yet, '' a visitor, else the signed-in address. */
let announcedAs: string | null = null;
let reconnectTimer: ReturnType<typeof setTimeout> | undefined;
let heartbeatTimer: ReturnType<typeof setInterval> | undefined;
let pickTimer: ReturnType<typeof setTimeout> | undefined;
let picking = false;
let watchingCountry = false;

function setPeers(update: (map: Map<string, LivePeer>) => void) {
  const next = new Map(peers.value);
  update(next);
  peers.value = next;
}

function emit(event: LiveEvent) {
  for (const listener of listeners) listener(event);
}

function send(message: object) {
  if (socket?.readyState === WebSocket.OPEN) socket.send(JSON.stringify(message));
}

/** Hello, and the heartbeat. A fresh one tells the table who this is, with the sign-in proof (useProfile). */
function hello(fresh: boolean) {
  const proof = fresh ? currentProof() : null;
  if (fresh) announcedAs = proof?.address ?? '';
  send({ t: 'hi', cc: useCountry().country.value, fresh, ...(proof && { proof }) });
}

/** Sends a message on the live socket, if it is open: blackjack's moves (useBlackjack). */
export function sendLive(message: object) {
  send(message);
}

/** Tells the table this tab just signed in, so everyone hears it by name. */
export function announceSignIn() {
  const proof = currentProof();
  if (proof && announcedAs !== null && announcedAs !== proof.address) hello(true);
}

/**
 * Tells the table this tab's tickets in game `kind` just confirmed, so the
 * others read that round now, and names the round and the numbers (the
 * roulette's stakes: their transaction): the server reads them on-chain and
 * tells the whole site who bet.
 */
export function announceBet(kind: number, period: number, numbers: readonly number[], signature?: string) {
  if (socket?.readyState !== WebSocket.OPEN) return;
  // The server reads at most 20 at once: a batch's first chunk speaks for it.
  socket.send(JSON.stringify({ t: 'bet', g: kind, p: period, n: numbers.slice(0, 20), s: signature }));
}

export function useLive() {
  const { country } = useCountry();

  function onMessage(raw: MessageEvent) {
    let message: ServerMessage;
    try {
      message = JSON.parse(String(raw.data));
    } catch {
      return;
    }
    switch (message.t) {
      case 'hello':
        online.value = message.online;
        peers.value = new Map(message.peers.map((p) => [p.id, p]));
        status.value = 'live';
        attempt = 0;
        // Announce ourselves once per visit; a reconnect is not a new player.
        hello(announcedAs === null);
        if (picking) send({ t: 'pick', on: true });
        break;
      case 'join': {
        const peer = { id: message.id, cc: message.cc, pick: false };
        online.value = message.online;
        setPeers((map) => map.set(peer.id, peer));
        emit({ t: 'join', peer, online: message.online });
        break;
      }
      case 'leave':
        online.value = message.online;
        setPeers((map) => map.delete(message.id));
        emit({ t: 'leave', id: message.id, online: message.online });
        break;
      case 'peer':
        setPeers((map) =>
          map.set(message.id, { ...(map.get(message.id) ?? { pick: false }), id: message.id, cc: message.cc }),
        );
        break;
      case 'pick':
        setPeers((map) =>
          map.set(message.id, { ...(map.get(message.id) ?? { cc: null }), id: message.id, pick: message.on }),
        );
        break;
      case 'bet':
        emit({ t: 'bet', g: message.g });
        break;
      case 'login':
        // A join, by name: they are at the table too.
        online.value = message.online;
        setPeers((map) => map.set(message.id, { pick: false, ...map.get(message.id), id: message.id, cc: message.cc }));
        emit({ t: 'login', who: message.who, online: message.online });
        break;
      case 'signup':
      case 'play':
      case 'win':
      case 'bj':
      case 'bc':
      case 'qm':
      case 'qc':
      case 'pk':
      case 'chat':
        emit(message);
        break;
    }
  }

  function connect() {
    clearTimeout(reconnectTimer);
    status.value = 'connecting';
    let ws: WebSocket;
    try {
      ws = new WebSocket(`${location.protocol === 'https:' ? 'wss:' : 'ws:'}//${location.host}/_live`);
    } catch {
      scheduleReconnect();
      return;
    }
    socket = ws;
    ws.addEventListener('message', onMessage);
    ws.addEventListener('close', () => {
      if (socket !== ws) return;
      socket = null;
      clearInterval(heartbeatTimer);
      status.value = 'offline';
      peers.value = new Map();
      if (users > 0) scheduleReconnect();
    });
    // The close event follows and handles the retry.
    ws.addEventListener('error', () => {});
    heartbeatTimer = setInterval(() => hello(false), HEARTBEAT_MS);
  }

  function scheduleReconnect() {
    status.value = 'offline';
    const delay = Math.min(30_000, 1_000 * 2 ** attempt) * (0.75 + Math.random() * 0.5);
    attempt++;
    reconnectTimer = setTimeout(connect, delay);
  }

  function disconnect() {
    clearTimeout(reconnectTimer);
    clearInterval(heartbeatTimer);
    const ws = socket;
    socket = null;
    ws?.close(1000);
    status.value = 'offline';
    peers.value = new Map();
  }

  /** Tells the table the keypad is in use; it clears itself after a few idle seconds. */
  function touchKeypad() {
    clearTimeout(pickTimer);
    if (!picking) {
      picking = true;
      send({ t: 'pick', on: true });
    }
    pickTimer = setTimeout(() => {
      picking = false;
      send({ t: 'pick', on: false });
    }, PICK_IDLE_MS);
  }

  /** Subscribes to what happens at the table; the returned function unsubscribes. */
  function onEvent(listener: (event: LiveEvent) => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }

  onMounted(() => {
    if (++users === 1) connect();
  });
  onBeforeUnmount(() => {
    if (--users === 0) disconnect();
  });

  // A new flag in the picker reaches the table at once (one watcher per tab).
  if (import.meta.client && !watchingCountry) {
    watchingCountry = true;
    effectScope(true).run(() => watch(country, () => hello(false)));
  }

  const others = computed(() => [...peers.value.values()]);
  return {
    status: readonly(status),
    online: readonly(online),
    others,
    picking: computed(() => others.value.filter((p) => p.pick).length),
    touchKeypad,
    onEvent,
  };
}
