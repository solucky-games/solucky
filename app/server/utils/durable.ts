/**
 * The live table's one Durable Object (Nitro's `cloudflare_durable` preset,
 * named "server"): every live socket ends there, and so do profiles, whose
 * storage it keeps (server/plugins/durable.ts), so a username is claimed in
 * one place. On Node (dev, tests) it is all one process and none of this
 * forwarding happens.
 */
import { isAddress } from '@solana/kit';
import type { GameResult } from '@solucky/client';
import type { H3Event } from 'h3';

import type { ServerMessage } from './live';
import { whoOf } from './profile';
import { saveResults } from './stats';

interface Socket {
  send(data: string): unknown;
}

interface CloudflareContext {
  /** Inside the Durable Object: its state, with the sockets it holds. */
  context?: { getWebSockets?: () => Socket[] };
  /** Set inside the Durable Object only. */
  durable?: unknown;
  /** Set in the Worker only: sends a request on to the Durable Object. */
  durableFetch?: (request?: Request) => Promise<Response>;
}

interface DurableNamespace {
  idFromName(name: string): unknown;
  get(id: unknown): { fetch(input: string, init?: RequestInit): Promise<Response> };
}

const cloudflareOf = (event?: H3Event) => event?.context.cloudflare as CloudflareContext | undefined;

/** Whether this request runs inside the Durable Object. */
export const inDurable = (event: H3Event) => !!cloudflareOf(event)?.durable;

/** The live sockets of this process, on Node; on Cloudflare the Durable Object lists its own. */
export const localPeers = new Set<Socket>();

/** What the Durable Object's state gives: its sockets, asleep or not, and its one alarm. */
interface DurableState {
  getWebSockets(): (Socket & { deserializeAttachment(): { i?: string } | null })[];
  storage: { getAlarm(): Promise<number | null>; setAlarm(at: number): Promise<void> };
}

let durable: DurableState | null = null;

/** The running Durable Object's state (server/plugins/durable.ts sets it each time the object starts). */
export function useDurableState(state: unknown) {
  durable = state as DurableState;
}

/** Every open live socket by its peer id, whether or not its connection slept since the object woke. */
export function liveSockets(): Map<string, Socket> {
  if (durable)
    return new Map(durable.getWebSockets().map((socket) => [socket.deserializeAttachment()?.i ?? '', socket]));
  return new Map([...localPeers].map((peer) => [(peer as Socket & { id: string }).id, peer]));
}

let timer: ReturnType<typeof setTimeout> | undefined;
let timerAt = Infinity;
/** Everyone who asked to be woken: the one timer wakes them all, as the object's one alarm does. */
const wakers = new Set<() => unknown>();

/**
 * Asks to be woken by `at` (ms), or sooner if something earlier is already
 * set: the Durable Object's alarm on Cloudflare, which wakes a sleeping
 * object and calls the `cloudflare:durable:alarm` hook, and a timer that
 * calls every `run` it was given on Node.
 */
export async function wakeBy(at: number, run: () => unknown) {
  if (durable) {
    const set = await durable.storage.getAlarm();
    if (set === null || at < set) await durable.storage.setAlarm(at);
    return;
  }
  wakers.add(run);
  if (at >= timerAt) return;
  clearTimeout(timer);
  timerAt = at;
  timer = setTimeout(
    () => {
      timerAt = Infinity;
      for (const wake of wakers) void wake();
    },
    Math.max(0, at - Date.now()),
  );
}

/**
 * On Cloudflare's Worker, sends the request on to the Durable Object and
 * returns its answer; elsewhere returns undefined, and the route runs here.
 */
export async function forwardToDurable(event: H3Event): Promise<Response | undefined> {
  const cloudflare = cloudflareOf(event);
  if (!cloudflare?.durableFetch || cloudflare.durable) return undefined;
  // The Worker has read the body already: the request is built again.
  const raw = event.method === 'GET' || event.method === 'HEAD' ? undefined : await readRawBody(event, false);
  const body = raw && new Uint8Array(raw);
  return cloudflare.durableFetch(
    new Request(getRequestURL(event), { method: event.method, headers: event.headers, body }),
  );
}

/**
 * Sends a message to every live socket. Inside the Durable Object it asks
 * the object for its sockets: crossws's own publish misses those that slept
 * (hibernation) since the object last woke.
 */
export function broadcast(message: ServerMessage, event?: H3Event) {
  const data = JSON.stringify(message);
  for (const socket of cloudflareOf(event)?.context?.getWebSockets?.() ?? liveSockets().values()) {
    try {
      socket.send(data);
    } catch {
      // A socket closing as we send.
    }
  }
}

/** A prize the crank just paid, as it travels to the Durable Object. */
export interface PaidWire {
  kind: number;
  period: number;
  owner: string;
  number: number;
  payout: string;
}

/** A paid prize from the crank, or null. */
export function parsePaid(value: unknown): PaidWire | null {
  const { kind, period, owner, number, payout } = (value ?? {}) as Record<string, unknown>;
  const whole = (n: unknown) => Number.isSafeInteger(n) && (n as number) >= 0;
  if (!whole(kind) || !whole(period) || !whole(number)) return null;
  if (typeof owner !== 'string' || !isAddress(owner) || typeof payout !== 'string' || !/^\d{1,20}$/.test(payout))
    return null;
  return { kind: kind as number, period: period as number, owner, number: number as number, payout };
}

/** The win toast for everyone: the winner as they show up, the game, the number and the prize. */
export async function winMessage(paid: PaidWire): Promise<ServerMessage> {
  return { t: 'win', who: await whoOf(paid.owner), g: paid.kind, number: paid.number, payout: paid.payout };
}

/**
 * From outside the Durable Object (the crank), posts to one of its own
 * routes through the binding; false on Node, where there is none and the
 * caller does the work itself.
 */
async function viaDurable(path: string, body: unknown): Promise<boolean> {
  const binding = (globalThis as { __env__?: { $DurableObject?: DurableNamespace } }).__env__?.$DurableObject;
  if (!binding) return false;
  const stub = binding.get(binding.idFromName('server'));
  await stub.fetch(`https://durable${path}`, { method: 'POST', body: JSON.stringify(body) });
  return true;
}

/**
 * Tells every player a prize was just paid. The message goes through the
 * Durable Object (server/routes/_broadcast.post.ts), which knows the
 * winner's profile and holds the sockets; on Node it goes out here.
 */
export async function announceWin(paid: PaidWire) {
  if (!(await viaDurable('/_broadcast', paid))) broadcast(await winMessage(paid));
}

/** Counts the crank's finished games on the leaderboard, kept by the Durable Object (server/routes/_results.post.ts). */
export async function recordResults(results: GameResult[]) {
  if (results.length && !(await viaDurable('/_results', results))) await saveResults(results);
}
