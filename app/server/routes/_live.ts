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
import type { Who } from '../../app/utils/profile';
import {
  inviteBaccarat,
  lobbyBaccarat,
  sayBaccarat,
  syncBaccarat,
  unwatchBaccarat,
  watchBaccarat,
} from '../utils/baccaratRoom';
import { readBet, readPlay } from '../utils/bets';
import {
  actBlackjack,
  inviteBlackjack,
  lobbyBlackjack,
  sayBlackjack,
  syncBlackjack,
  unwatchBlackjack,
  watchBlackjack,
} from '../utils/blackjackRoom';
import { saySite } from '../utils/chat';
import { localPeers } from '../utils/durable';
import { allow, LIVE_TOPIC, parseClientMessage, type ServerMessage } from '../utils/live';
import { actPoker, lobbyPoker, sayPoker, syncPoker, unwatchPoker, watchPoker } from '../utils/pokerRoom';
import { nudgeQueens, unwatchQueens, watchQueens } from '../utils/queensRoom';
import { type Proof, verifyProof, whoOf } from '../utils/profile';

type Hooks = NonNullable<Parameters<typeof defineWebSocketHandler>[0]>;
type Peer = Parameters<NonNullable<Hooks['open']>>[0];

interface PeerState {
  cc: string | null;
  pick: boolean;
  /** Who the table was last told this is: '' an anonymous visitor, else the signed-in address. */
  as?: string;
  bucket: { tokens: number; at: number };
  /** Poker and blackjack share their own budgets: a table's moves, and its chat. */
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

    if (message.t === 'chat') {
      if (!allow(state.chat, Date.now(), 5, 0.25)) return;
      if (await verifyProof(message.proof, new URL(peer.request.url ?? 'http://localhost').host))
        await saySite(message.proof.address, message.s);
      return;
    }
    if (message.t === 'pk' || message.t === 'bj' || message.t === 'bc') {
      // A line of chat (or an invitation) every four seconds, five at once; two other messages a second, twelve at once.
      const chat = message.a === 'say' || message.a === 'invite';
      if (!(chat ? allow(state.chat, Date.now(), 5, 0.25) : allow(state.poker, Date.now(), 12, 2))) return;
      const proved = async (proof?: Proof) =>
        proof && (await verifyProof(proof, new URL(peer.request.url ?? 'http://localhost').host))
          ? proof.address
          : null;
      if (message.t === 'bc') {
        if (message.a === 'lobby') await lobbyBaccarat(peer.id, await proved(message.proof));
        else if (message.a === 'watch') await watchBaccarat(peer.id, message.m, await proved(message.proof));
        else if (message.a === 'unwatch' || message.a === 'leave')
          await unwatchBaccarat(peer.id, message.a === 'leave');
        else if (message.a === 'sync') await syncBaccarat(message.m);
        else if (message.a === 'say') await sayBaccarat(peer.id, message.c, message.s);
        else await inviteBaccarat(peer.id, message.to);
      } else if (message.t === 'bj') {
        if (message.a === 'lobby') await lobbyBlackjack(peer.id, await proved(message.proof));
        else if (message.a === 'watch') await watchBlackjack(peer.id, message.m, await proved(message.proof));
        else if (message.a === 'unwatch' || message.a === 'leave')
          await unwatchBlackjack(peer.id, message.a === 'leave');
        else if (message.a === 'sync') await syncBlackjack(message.m);
        else if (message.a === 'act') await actBlackjack(peer.id, message.move);
        else if (message.a === 'say') await sayBlackjack(peer.id, message.c, message.s);
        else await inviteBlackjack(peer.id, message.to);
      } else if (message.a === 'lobby') await lobbyPoker(peer.id);
      else if (message.a === 'watch') await watchPoker(peer.id, message.m, await proved(message.proof));
      else if (message.a === 'unwatch') await unwatchPoker(peer.id);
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
      const play = message.s
        ? await readBet(message.s).catch(() => null)
        : message.p !== undefined && message.n
          ? await readPlay(message.g, message.p, message.n).catch(() => null)
          : null;
      if (play) publish(peer, play);
      return;
    }

    if (message.t === 'qm') {
      if (!('a' in message)) await nudgeQueens(message.m);
      else if (message.a === 'unwatch') await unwatchQueens(peer.id);
      else
        await watchQueens(
          peer.id,
          message.m,
          message.proof && (await verifyProof(message.proof, new URL(peer.request.url ?? 'http://localhost').host))
            ? message.proof.address
            : null,
        );
      return;
    }
  },

  async close(peer) {
    localPeers.delete(peer);
    publish(peer, { t: 'leave', id: peer.id, online: others(peer).length });
    // A seat at poker or blackjack is its wallet's: only the socket's place among the watchers goes.
    await unwatchPoker(peer.id, true);
    await unwatchBlackjack(peer.id, true);
    await unwatchQueens(peer.id);
    await unwatchBaccarat(peer.id, true);
  },
});
