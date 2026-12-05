/**
 * Bets as the whole site hears them: a buyer's page names the round and the
 * numbers it just bought (server/routes/_live.ts), and the server reads those
 * tickets on-chain itself. Only tickets that exist, were bought in the last
 * two minutes and were not told before make a toast, so nobody can fake or
 * replay one. The roulette takes stakes, not tickets: its page names the
 * transaction instead, and the server reads the `BetPlaced` event the
 * program logged in it.
 */
import {
  address,
  createSolanaRpc,
  fixDecoderSize,
  getAddressDecoder,
  getArrayDecoder,
  getBase64Encoder,
  getBytesDecoder,
  getStructDecoder,
  getU32Decoder,
  getU64Decoder,
  signature as toSignature,
} from '@solana/kit';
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
  getStakeDecoder,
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

/** `BetPlaced`'s discriminator, from idl/solucky.json (Codama writes no event decoders). */
const BET_PLACED = [88, 88, 145, 226, 126, 206, 32, 0];
const betPlacedDecoder = getStructDecoder([
  ['discriminator', fixDecoderSize(getBytesDecoder(), 8)],
  ['period', getU32Decoder()],
  ['owner', getAddressDecoder()],
  ['country', fixDecoderSize(getBytesDecoder(), 2)],
  ['bets', getArrayDecoder(getStakeDecoder())],
  ['staked', getU64Decoder()],
  ['pot', getU64Decoder()],
]);

/**
 * The roulette bet a transaction's logs hold: a `BetPlaced` event logged
 * while `program` itself was running (any program may log data, under its
 * own name only), or null.
 */
export function betPlacedIn(logs: readonly string[], program: string) {
  const running: string[] = [];
  for (const line of logs) {
    const call = /^Program (\w+) invoke \[\d+\]$/.exec(line);
    if (call) running.push(call[1]!);
    else if (/^Program \w+ (success|failed)/.test(line)) running.pop();
    else if (line.startsWith('Program data: ') && running.at(-1) === program) {
      try {
        const bytes = getBase64Encoder().encode(line.slice('Program data: '.length));
        if (BET_PLACED.every((byte, i) => bytes[i] === byte)) return betPlacedDecoder.decode(bytes);
      } catch {
        // Some other data.
      }
    }
  }
  return null;
}

/** The numbers a roulette bet stakes on: every bit set in its masks. */
export const stakedNumbers = (bets: readonly { mask: bigint }[]): number[] =>
  Array.from({ length: 128 }, (_, n) => n).filter((n) => bets.some((bet) => (bet.mask >> BigInt(n)) & 1n));

/** The `play` toast for a roulette bet just placed in transaction `signature`, or null when it is not one, not new or not fresh. */
export async function readBet(signature: string): Promise<ServerMessage | null> {
  if (told.has(signature)) return null;
  const config = useRuntimeConfig();
  const rpc = createSolanaRpc(serverRpcUrl(config));
  const programAddress = config.public.programId ? address(config.public.programId) : SOLUCKY_PROGRAM_ADDRESS;
  for (const wait of [0, 2_000]) {
    await sleep(wait);
    const transaction = await rpc
      .getTransaction(toSignature(signature), {
        commitment: 'confirmed',
        encoding: 'json',
        maxSupportedTransactionVersion: 0,
      })
      .send();
    if (!transaction) continue;
    const { blockTime, meta } = transaction;
    if (!meta || meta.err || blockTime === null || Date.now() / 1000 - Number(blockTime) > FRESH_SECONDS) return null;
    const bet = betPlacedIn(meta.logMessages ?? [], programAddress);
    if (!bet || told.has(signature)) return null;
    remember(signature);
    const [round] = await findRoundPda({ kind: GameKind.Roulette, period: bet.period }, { programAddress });
    const header = await fetchRoundHeader(rpc, round);
    return {
      t: 'play',
      who: await whoOf(bet.owner, countryFromBytes(bet.country)),
      g: GameKind.Roulette,
      n: stakedNumbers(bet.bets),
      pot: String(bet.pot),
      count: header.exists ? header.data.ticketCount : 1,
    };
  }
  return null;
}
