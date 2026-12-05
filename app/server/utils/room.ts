/**
 * What the live rooms share (pokerRoom.ts, blackjackRoom.ts, baccaratRoom.ts,
 * queensRoom.ts): the sockets watching each table, match or lobby, kept in
 * the room's storage (`w:<id>`: socket → the wallet it proved, or null; and
 * `p:<socket>`: what that socket watches), and sending to them.
 */
import type { Storage } from 'unstorage';

import { liveSockets } from './durable';
import type { ServerMessage } from './live';

/** A table's (or the lobby's) sockets, each with the wallet it proved or null. */
export type Watchers = Record<string, string | null>;

/** What one socket watches: a table or match `m` as wallet `a`, and whether it follows the lobby. */
export interface Watcher {
  m: string | null;
  a: string | null;
  l: boolean;
}

/** Sends one socket a message, if it is still open. */
export function send(peer: string, message: ServerMessage, sockets = liveSockets()) {
  try {
    sockets.get(peer)?.send(JSON.stringify(message));
  } catch {
    // A socket closing as we send.
  }
}

/** A room's watchers, in its storage. */
export function roomWatchers(store: () => Storage) {
  // The object answers several sockets at once, between their awaits: one change to a list at a time.
  const writes = new Map<string, Promise<unknown>>();

  /** The sockets on a table (or the lobby) that are still open; the ones gone are forgotten. */
  async function watchersOf(id: string, sockets = liveSockets()): Promise<Watchers> {
    const all = (await store().getItem<Watchers>(`w:${id}`)) ?? {};
    const here = Object.fromEntries(Object.entries(all).filter(([peer]) => sockets.has(peer)));
    if (Object.keys(here).length !== Object.keys(all).length) await store().setItem(`w:${id}`, here);
    return here;
  }

  return {
    watchersOf,

    /** What a socket watches. */
    watcherOf: async (peer: string): Promise<Watcher> =>
      (await store().getItem<Watcher>(`p:${peer}`)) ?? { m: null, a: null, l: false },

    /** Sends everyone on a table (or the lobby) the same message. */
    async toAll(id: string, message: ServerMessage) {
      const sockets = liveSockets();
      for (const peer of Object.keys(await watchersOf(id, sockets))) send(peer, message, sockets);
    },

    /** Adds a socket to a table's (or the lobby's) watchers, or with `address` undefined takes it off. */
    mark(peer: string, id: string, address?: string | null): Promise<void> {
      const run = (writes.get(id) ?? Promise.resolve()).then(async () => {
        const { [peer]: _, ...others } = (await store().getItem<Watchers>(`w:${id}`)) ?? {};
        await store().setItem(`w:${id}`, address === undefined ? others : { ...others, [peer]: address });
      });
      writes.set(
        id,
        run.catch(() => {}),
      );
      return run;
    },
  };
}
