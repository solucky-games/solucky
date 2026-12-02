/**
 * The live table's one Durable Object (Nitro's `cloudflare_durable` preset,
 * named "server"): every live socket ends there, and so do profiles, whose
 * storage it keeps (server/plugins/durable.ts), so a username is claimed in
 * one place. On Node (dev, tests) it is all one process and none of this
 * forwarding happens.
 */
import { isAddress } from '@solana/kit';
import type { H3Event } from 'h3';

import type { ServerMessage } from './live';
import { whoOf } from './profile';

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
  for (const socket of cloudflareOf(event)?.context?.getWebSockets?.() ?? localPeers) {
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
 * Tells every player a prize was just paid. From outside the Durable Object
 * (the crank) the message goes through it (server/routes/_broadcast.post.ts),
 * which knows the winner's profile and holds the sockets; on Node it goes out here.
 */
export async function announceWin(paid: PaidWire) {
  const binding = (globalThis as { __env__?: { $DurableObject?: DurableNamespace } }).__env__?.$DurableObject;
  if (!binding) {
    broadcast(await winMessage(paid));
    return;
  }
  const stub = binding.get(binding.idFromName('server'));
  await stub.fetch('https://durable/_broadcast', { method: 'POST', body: JSON.stringify(paid) });
}
