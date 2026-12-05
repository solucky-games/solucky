/**
 * Queens' room: the sockets that have a match open (`w:<match>`), so a
 * match's nudges reach only them, and the news its players hear away from
 * it (`n:<match>`, what was last told): a challenge, when a player opens a
 * match for them alone, and their move. Every word of it is read from the
 * chain: a nudge only says when to look.
 */
import { address as toAddress, createSolanaRpc } from '@solana/kit';
import { fetchMaybeMatch, type Match, MatchStatus } from '@solucky/client';

import { nameOf } from '../../app/utils/profile';
import { broadcast } from './durable';
import { notifyWallet } from './notify';
import { chain } from './pokerRoom';
import { whoOf } from './profile';
import { roomWatchers, type Watcher } from './room';

const NO_KEY = '11111111111111111111111111111111';

const store = () => useStorage('queens');
const { watchersOf, watcherOf, toAll, mark } = roomWatchers(store);

/** What the room last told of a match: the wallet it challenged, and the move it announced. */
export interface QueensNotice {
  invited: string | null;
  ply: number | null;
}

/**
 * Who hears what about a match since `notice`: the wallet a waiting match is
 * kept for, the challenge; the player to move in a match being played, their
 * move. Returns what to remember with it.
 */
export function queensNews(
  match: Pick<Match, 'status' | 'players' | 'turn' | 'plies'>,
  notice: QueensNotice | null,
): { notice: QueensNotice; news: { to: string; kind: 'challenge' | 'turn' }[] } {
  const news: { to: string; kind: 'challenge' | 'turn' }[] = [];
  const invited = match.status === MatchStatus.Waiting && match.players[1] !== NO_KEY ? match.players[1]! : null;
  if (invited && invited !== notice?.invited) news.push({ to: invited, kind: 'challenge' });
  const ply = match.status === MatchStatus.Playing ? match.plies : null;
  if (ply !== null && ply !== notice?.ply) news.push({ to: match.players[match.turn]!, kind: 'turn' });
  return { notice: { invited: invited ?? notice?.invited ?? null, ply: ply ?? notice?.ply ?? null }, news };
}

/** A socket opens a match, as the wallet it proved or as a spectator; one match at a time. */
export async function watchQueens(peer: string, m: string, address: string | null) {
  const watcher = await watcherOf(peer);
  if (watcher.m && watcher.m !== m) await mark(peer, watcher.m);
  await store().setItem<Watcher>(`p:${peer}`, { m, a: address, l: false });
  await mark(peer, m, address);
}

/** A socket closes its match, or is gone. */
export async function unwatchQueens(peer: string) {
  const { m } = await watcherOf(peer);
  if (m) await mark(peer, m);
  await store().removeItem(`p:${peer}`);
}

/** Our program's match at `m`, or null: an account another program owns tells nobody anything. */
async function readMatch(m: string): Promise<Match | null> {
  const { rpcUrl, programAddress } = chain();
  const account = await fetchMaybeMatch(createSolanaRpc(rpcUrl), toAddress(m), { commitment: 'confirmed' });
  return account.exists && account.programAddress === programAddress ? account.data : null;
}

/** A match changed on-chain: those who have it open read it, and its players away hear their news. */
export async function nudgeQueens(m: string) {
  await toAll(m, { t: 'qm', m });
  const match = await readMatch(m).catch(() => undefined);
  if (match === undefined) return;
  if (!match || match.status >= MatchStatus.Over) return store().removeItem(`n:${m}`);
  // ponytail: two nudges at once can both tell the same news; serialize per match if that shows.
  const { notice, news } = queensNews(match, await store().getItem<QueensNotice>(`n:${m}`));
  if (!news.length) return;
  await store().setItem(`n:${m}`, notice);
  const here = Object.values(await watchersOf(m));
  for (const { to, kind } of news) {
    if (kind === 'turn') {
      if (!here.includes(to)) await notifyWallet(to, { kind, game: 'queens', id: m });
      continue;
    }
    const from = await whoOf(match.players[0]!);
    broadcast({ t: 'qc', to, from, m });
    await notifyWallet(to, { kind, game: 'queens', id: m, from: nameOf(from.name, from.a) });
  }
}
