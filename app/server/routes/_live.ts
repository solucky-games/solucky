/**
 * WebSocket for the live table (see server/utils/live.ts for the protocol).
 *
 * On Cloudflare the `cloudflare_durable` preset sends every connection to one
 * Durable Object, so all players share one table. That object can hibernate
 * between messages, which empties each connection's memory: the client's
 * heartbeat puts the flag back, and only its first, `fresh` hello is
 * announced, so a wake-up never replays joins.
 *
 * The flag is only ever the one the player's own picker holds (useCountry),
 * the same one their tickets show: null (🏴‍☠️) by default. The server never
 * reads location headers here.
 *
 * A player who signed in sends the signed proof with a `fresh` hello: the
 * table hears that they logged in, by name. The numbers a page says it just
 * bought are read on-chain (server/utils/bets.ts) before anyone hears of them.
 */
import type { BlackjackView } from '../../app/utils/blackjack';
import type { Who } from '../../app/utils/profile';
import { readPlay } from '../utils/bets';
import { joinBlackjack, leaveBlackjack, playBlackjack, type Tell } from '../utils/blackjack';
import { localPeers } from '../utils/durable';
import { allow, LIVE_TOPIC, parseClientMessage, type ServerMessage } from '../utils/live';
import { actPoker, lobbyPoker, sayPoker, syncPoker, unwatchPoker, watchPoker } from '../utils/pokerRoom';
import { type Proof, verifyProof, whoOf } from '../utils/profile';

type Hooks = NonNullable<Parameters<typeof defineWebSocketHandler>[0]>;
type Peer = Parameters<NonNullable<Hooks['open']>>[0];

interface PeerState {
  cc: string | null;
  pick: boolean;
  /** Who the table was last told this is: '' an anonymous visitor, else the signed-in address. */
  as?: string;
  bucket: { tokens: number; at: number };
  /** Poker has its own budgets: a table's moves, and its chat. */
  poker: { tokens: number; at: number };
  chat: { tokens: number; at: number };
}

function stateOf(peer: Peer): PeerState {
  const context = peer.context as { live?: PeerState };
  const full = (tokens: number) => ({ tokens, at: Date.now() });
  context.live ??= { cc: null, pick: false, bucket: full(6), poker: full(12), chat: full(5) };
  return context.live;
}

/** The player behind a sign-in proof for this site, if it holds and they made a profile. */
async function signedIn(peer: Peer, proof: Proof): Promise<Who | null> {
  if (!(await verifyProof(proof, new URL(peer.request.url ?? 'http://localhost').host))) return null;
  const who = await whoOf(proof.address);
  return who.name ? who : null;
}

const others = (peer: Peer) => [...peer.peers].filter((p) => p.id !== peer.id);
const send = (peer: Peer, message: ServerMessage) => peer.send(JSON.stringify(message));
const publish = (peer: Peer, message: ServerMessage) => peer.publish(LIVE_TOPIC, JSON.stringify(message));

/** The open sockets by id, and how to tell one of them about its blackjack table. */
function tables(peer: Peer): { online: (id: string) => boolean; tell: Tell } {
  const sockets = new Map([...peer.peers].map((p) => [p.id, p]));
  return {
    online: (id) => sockets.has(id),
    tell: (id, v: BlackjackView | null) => {
      try {
        sockets.get(id)?.send(JSON.stringify({ t: 'bj', v } satisfies ServerMessage));
      } catch {
        // A socket closing as we send.
      }
    },
  };
}

export default defineWebSocketHandler({
  open(peer) {
    localPeers.add(peer);
    peer.subscribe(LIVE_TOPIC);
    send(peer, {
      t: 'hello',
      id: peer.id,
      online: peer.peers.size,
      peers: others(peer).map((p) => ({ id: p.id, cc: stateOf(p).cc, pick: stateOf(p).pick })),
    });
  },

  async message(peer, raw) {
    const state = stateOf(peer);
    const message = parseClientMessage(raw.text());
    if (!message) return;

    if (message.t === 'pk') {
      // A line of chat every four seconds, five at once; two other messages a second, twelve at once.
      if (!(message.a === 'say' ? allow(state.chat, Date.now(), 5, 0.25) : allow(state.poker, Date.now(), 12, 2)))
        return;
      if (message.a === 'lobby') await lobbyPoker(peer.id);
      else if (message.a === 'watch') {
        const host = new URL(peer.request.url ?? 'http://localhost').host;
        const proved = message.proof && (await verifyProof(message.proof, host));
        await watchPoker(peer.id, message.m, proved ? message.proof!.address : null);
      } else if (message.a === 'unwatch') await unwatchPoker(peer.id);
      else if (message.a === 'sync') await syncPoker(message.m);
      else if (message.a === 'act') await actPoker(peer.id, message.move);
      else await sayPoker(peer.id, message.c, message.s);
      return;
    }
    if (!allow(state.bucket, Date.now())) return;

    if (message.t === 'hi') {
      const cc = message.cc;
      const changed = cc !== state.cc;
      state.cc = cc;
      if (message.fresh) {
        const who = message.proof ? await signedIn(peer, message.proof) : null;
        const as = who?.a ?? '';
        // Each visitor once, and once more if they sign in; signing out is not news.
        if (state.as === undefined || (as && as !== state.as)) {
          state.as = as;
          const online = peer.peers.size;
          publish(peer, who ? { t: 'login', id: peer.id, cc, online, who } : { t: 'join', id: peer.id, cc, online });
          return;
        }
      }
      if (changed) publish(peer, { t: 'peer', id: peer.id, cc });
      return;
    }

    if (message.t === 'pick' && message.on !== state.pick) {
      state.pick = message.on;
      publish(peer, { t: 'pick', id: peer.id, on: message.on });
      return;
    }

    if (message.t === 'bet') {
      publish(peer, { t: 'bet', id: peer.id, g: message.g });
      if (message.p === undefined || !message.n) return;
      const play = await readPlay(message.g, message.p, message.n).catch(() => null);
      if (play) publish(peer, play);
      return;
    }

    if (message.t === 'qm') {
      publish(peer, message);
      return;
    }

    if (message.t === 'bj') {
      const { online, tell } = tables(peer);
      if (message.a === 'join') {
        const who = message.proof ? await signedIn(peer, message.proof) : null;
        await joinBlackjack({ peer: peer.id, who, cc: state.cc }, online, tell);
      } else if (message.a === 'leave') await leaveBlackjack(peer.id, tell);
      else await playBlackjack(peer.id, message.a, tell, message.a === 'hit' ? message.n : undefined);
    }
  },

  async close(peer) {
    localPeers.delete(peer);
    publish(peer, { t: 'leave', id: peer.id, online: others(peer).length });
    // A seat at poker is its wallet's: only the socket's place among the watchers goes.
    await unwatchPoker(peer.id, true);
    // Losing the socket leaves the blackjack table, forfeiting a hand in play.
    await leaveBlackjack(peer.id, tables(peer).tell);
  },
});
