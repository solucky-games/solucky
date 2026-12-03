/**
 * Bets as the whole site hears them: a buyer's page names the round and the
 * numbers it just bought (server/routes/_live.ts), and the server reads those
 * tickets on-chain itself. Only tickets that exist, were bought in the last
 * two minutes and were not told before make a toast, so nobody can fake or
 * replay one.
 */
import { address, createSolanaRpc } from '@solana/kit';
import {
  carryInFor,
  countryFromBytes,
  fetchAllMaybeTicket,
  fetchMaybeGame,
  fetchRoundHeader,
  findGamePda,
  findRoundPda,
  findTicketPda,
  GameKind,
  SOLUCKY_PROGRAM_ADDRESS,
} from '@solucky/client';

import type { ServerMessage } from './live';
import { whoOf } from './profile';
import { serverRpcUrl } from './rpc';

/** A ticket bought longer ago than this is old news. */
const FRESH_SECONDS = 120;
/** Tickets already told, newest last; a few minutes of bets. */
const told = new Set<string>();
const TOLD_SIZE = 2_000;

function remember(ticket: string) {
  told.add(ticket);
  if (told.size > TOLD_SIZE) told.delete(told.values().next().value!);
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * The `play` toast for tickets just bought in a round, or null when none of
 * them is new on-chain. The cluster may lag the buyer's confirmation by a
 * moment: one more read after two seconds.
 */
export async function readPlay(kind: number, period: number, numbers: number[]): Promise<ServerMessage | null> {
  // ponytail: the roulette takes stakes, not tickets, and a bet does not say when it was placed; its bets get no toast until the server reads `BetPlaced` events.
  if (kind === GameKind.Roulette) return null;
  const config = useRuntimeConfig();
  const rpc = createSolanaRpc(serverRpcUrl(config));
  const programAddress = config.public.programId ? address(config.public.programId) : SOLUCKY_PROGRAM_ADDRESS;
  const [round] = await findRoundPda({ kind, period }, { programAddress });
  const [game] = await findGamePda({ kind }, { programAddress });
  const tickets = await Promise.all(
    numbers.map(async (number) => (await findTicketPda({ round, number }, { programAddress }))[0]),
  );

  for (const wait of [0, 2_000]) {
    await sleep(wait);
    const [header, gameAccount, accounts] = await Promise.all([
      fetchRoundHeader(rpc, round),
      fetchMaybeGame(rpc, game, { commitment: 'confirmed' }),
      fetchAllMaybeTicket(rpc, tickets, { commitment: 'confirmed' }),
    ]);
    const now = Date.now() / 1000;
    const fresh = accounts.filter(
      (ticket) => ticket.exists && !told.has(ticket.address) && now - Number(ticket.data.createdAt) < FRESH_SECONDS,
    );
    const first = fresh[0];
    if (!header.exists || !first?.exists) continue;
    const owner = first.data.owner;
    const mine = fresh.flatMap((ticket) => (ticket.exists && ticket.data.owner === owner ? [ticket] : []));
    for (const ticket of mine) remember(ticket.address);
    const carry = gameAccount.exists ? carryInFor(kind, gameAccount.data.carry) : 0n;
    return {
      t: 'play',
      who: await whoOf(owner, countryFromBytes(first.data.country)),
      g: kind,
      n: mine.map((ticket) => ticket.data.number),
      pot: String(header.data.pot + carry),
      count: header.data.ticketCount,
    };
  }
  return null;
}
