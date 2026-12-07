import {
  type Account,
  type Address,
  type Base58EncodedBytes,
  type Commitment,
  type EncodedAccount,
  getAddressDecoder,
  getBase58Decoder,
  type GetAccountInfoApi,
  type GetProgramAccountsApi,
  type MaybeAccount,
  parseBase64RpcAccount,
  type ReadonlyUint8Array,
  type Rpc,
} from '@solana/kit';

import {
  type Bet,
  type BlackjackStatus,
  type BlackjackTable,
  decodeBet,
  decodeBlackjackTable,
  decodeMatch,
  decodePokerTable,
  decodePurse,
  decodeRound,
  decodeTable,
  decodeTicket,
  getBetDiscriminatorBytes,
  getBlackjackTableDiscriminatorBytes,
  getMatchDiscriminatorBytes,
  getPokerTableDiscriminatorBytes,
  getPurseDiscriminatorBytes,
  getPurseSize,
  getRoundDiscriminatorBytes,
  getRoundSize,
  getTableDiscriminatorBytes,
  getTableSize,
  getTicketDiscriminatorBytes,
  getTicketSize,
  type PokerStatus,
  type PokerTable,
  type Purse,
  type Round,
  RoundStatus,
  SOLUCKY_PROGRAM_ADDRESS,
  type Table,
  type TableStatus,
  type Ticket,
  type Match,
  type MatchStatus,
} from './generated';
import { type Board, readBoard } from './roulette';
import type { GameKind } from './time';

/** Byte offsets of `Ticket` fields, after the 8-byte discriminator. */
export const TICKET_OFFSETS = { round: 8, owner: 40, number: 72, index: 76 } as const;

/** Byte offsets of `Bet` fields, after the 8-byte discriminator. */
export const BET_OFFSETS = { round: 8, owner: 40 } as const;

/** Byte offsets of `Round` fields, after the 8-byte discriminator. */
export const ROUND_OFFSETS = { kind: 8, status: 13, winner: 172 } as const;

/** Byte offsets of `Table` fields, after the 8-byte discriminator. */
export const TABLE_OFFSETS = { status: 8, creator: 9 } as const;

type ProgramAccountsRpc = Rpc<GetProgramAccountsApi>;
type Filter = { dataSize: bigint } | { memcmp: { offset: bigint; bytes: Base58EncodedBytes; encoding: 'base58' } };

function memcmp(offset: number, bytes: ReadonlyUint8Array | Address): Filter {
  const encoded = typeof bytes === 'string' ? bytes : getBase58Decoder().decode(bytes);
  return { memcmp: { offset: BigInt(offset), bytes: encoded as Base58EncodedBytes, encoding: 'base58' } };
}

function u32(value: number): Uint8Array {
  const bytes = new Uint8Array(4);
  new DataView(bytes.buffer).setUint32(0, value, true);
  return bytes;
}

async function programAccounts<T extends object>(
  rpc: ProgramAccountsRpc,
  filters: Filter[],
  decode: (account: EncodedAccount) => Account<T>,
  programAddress: Address,
  length?: number,
): Promise<Account<T>[]> {
  const dataSlice = length === undefined ? undefined : { offset: 0, length };
  const accounts = await rpc
    .getProgramAccounts(programAddress, { encoding: 'base64', filters, dataSlice, withContext: false })
    .send();
  return accounts.map(({ pubkey, account }) => decode(parseBase64RpcAccount(pubkey, account)));
}

function ticketFilters(...extra: Filter[]): Filter[] {
  return [{ dataSize: BigInt(getTicketSize()) }, memcmp(0, getTicketDiscriminatorBytes()), ...extra];
}

/** Every ticket still open on-chain for a round, in purchase order. */
export async function fetchRoundTickets(
  rpc: ProgramAccountsRpc,
  round: Address,
  programAddress: Address = SOLUCKY_PROGRAM_ADDRESS,
): Promise<Account<Ticket>[]> {
  const tickets = await programAccounts(
    rpc,
    ticketFilters(memcmp(TICKET_OFFSETS.round, round)),
    decodeTicket,
    programAddress,
  );
  return tickets.sort((a, b) => a.data.index - b.data.index);
}

/**
 * Every ticket still open on-chain, as its round and address only: what the
 * crank closes once their round is settled.
 */
export async function fetchOpenTickets(
  rpc: ProgramAccountsRpc,
  programAddress: Address = SOLUCKY_PROGRAM_ADDRESS,
): Promise<{ address: Address; round: Address }[]> {
  const accounts = await rpc
    .getProgramAccounts(programAddress, {
      encoding: 'base64',
      filters: ticketFilters(),
      dataSlice: { offset: TICKET_OFFSETS.round, length: 32 },
      withContext: false,
    })
    .send();
  return accounts.map(({ pubkey, account }) => ({
    address: pubkey,
    round: getAddressDecoder().decode(parseBase64RpcAccount(pubkey, account).data),
  }));
}

/** Every ticket a wallet still holds, across rounds: those of rounds not settled yet. */
export async function fetchOwnerTickets(
  rpc: ProgramAccountsRpc,
  owner: Address,
  programAddress: Address = SOLUCKY_PROGRAM_ADDRESS,
): Promise<Account<Ticket>[]> {
  return programAccounts(rpc, ticketFilters(memcmp(TICKET_OFFSETS.owner, owner)), decodeTicket, programAddress);
}

/** The ticket bought at position `index` of a round, if it still exists. */
export async function fetchTicketByIndex(
  rpc: ProgramAccountsRpc,
  round: Address,
  index: number,
  programAddress: Address = SOLUCKY_PROGRAM_ADDRESS,
): Promise<Account<Ticket> | null> {
  const [ticket] = await programAccounts(
    rpc,
    ticketFilters(memcmp(TICKET_OFFSETS.round, round), memcmp(TICKET_OFFSETS.index, u32(index))),
    decodeTicket,
    programAddress,
  );
  return ticket ?? null;
}

/**
 * Every round ever played, of one game or of all, newest first. Lottery
 * rounds store their numbers after their fields, which can weigh megabytes,
 * so only the fields are downloaded; see `roundNumbers`.
 */
export async function fetchRounds(
  rpc: ProgramAccountsRpc,
  kind?: GameKind,
  programAddress: Address = SOLUCKY_PROGRAM_ADDRESS,
): Promise<Account<Round>[]> {
  const filters = [memcmp(0, getRoundDiscriminatorBytes())];
  if (kind !== undefined) filters.push(memcmp(ROUND_OFFSETS.kind, Uint8Array.of(kind)));
  const rounds = await programAccounts(rpc, filters, decodeRound, programAddress, getRoundSize());
  return rounds.sort((a, b) => b.data.period - a.data.period);
}

/**
 * The rounds a wallet won, of every game, newest draw first. Their headers
 * only, like `fetchRounds`. Roulette rounds are pruned an hour after they end.
 */
export async function fetchWins(
  rpc: ProgramAccountsRpc,
  winner: Address,
  programAddress: Address = SOLUCKY_PROGRAM_ADDRESS,
): Promise<Account<Round>[]> {
  const filters = [memcmp(0, getRoundDiscriminatorBytes()), memcmp(ROUND_OFFSETS.winner, winner)];
  const rounds = await programAccounts(rpc, filters, decodeRound, programAddress, getRoundSize());
  return rounds.sort((a, b) => Number(b.data.drawSlot - a.data.drawSlot));
}

/**
 * The rounds that still need a step: on sale, closed or drawn, never the
 * settled history. Newest first, like `fetchRounds`.
 */
export async function fetchPendingRounds(
  rpc: ProgramAccountsRpc,
  programAddress: Address = SOLUCKY_PROGRAM_ADDRESS,
): Promise<Account<Round>[]> {
  const pending = [RoundStatus.Open, RoundStatus.Closed, RoundStatus.Drawn];
  const lists = await Promise.all(
    pending.map((status) =>
      programAccounts(
        rpc,
        [memcmp(0, getRoundDiscriminatorBytes()), memcmp(ROUND_OFFSETS.status, Uint8Array.of(status))],
        decodeRound,
        programAddress,
        getRoundSize(),
      ),
    ),
  );
  return lists.flat().sort((a, b) => b.data.period - a.data.period);
}

/**
 * A round's fields without the sorted numbers a lottery round stores after
 * them (4 bytes a ticket, up to 4 MB): what a page polls.
 */
export async function fetchRoundHeader(
  rpc: Rpc<GetAccountInfoApi>,
  round: Address,
  { commitment = 'confirmed' }: { commitment?: Commitment } = {},
): Promise<MaybeAccount<Round>> {
  const { value } = await rpc
    .getAccountInfo(round, { encoding: 'base64', commitment, dataSlice: { offset: 0, length: getRoundSize() } })
    .send();
  return value
    ? { ...decodeRound(parseBase64RpcAccount(round, value)), exists: true }
    : { address: round, exists: false };
}

/** The sorted numbers a lottery round stores after its fields, from the account's full data. */
export function roundNumbers(data: ReadonlyUint8Array): number[] {
  const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
  const numbers: number[] = [];
  for (let at = getRoundSize(); at + 4 <= data.byteLength; at += 4) numbers.push(view.getUint32(at, true));
  return numbers;
}

/** Every roulette bet still open on-chain: a round's, a wallet's, or all of them. */
export async function fetchBets(
  rpc: ProgramAccountsRpc,
  { round, owner }: { round?: Address; owner?: Address } = {},
  programAddress: Address = SOLUCKY_PROGRAM_ADDRESS,
): Promise<Account<Bet>[]> {
  const filters = [memcmp(0, getBetDiscriminatorBytes())];
  if (round) filters.push(memcmp(BET_OFFSETS.round, round));
  if (owner) filters.push(memcmp(BET_OFFSETS.owner, owner));
  return programAccounts(rpc, filters, decodeBet, programAddress);
}

/** Every player's purse: what the cashier owes, for the operator. */
export async function fetchPurses(
  rpc: ProgramAccountsRpc,
  programAddress: Address = SOLUCKY_PROGRAM_ADDRESS,
): Promise<Account<Purse>[]> {
  const filters = [{ dataSize: BigInt(getPurseSize()) }, memcmp(0, getPurseDiscriminatorBytes())];
  return programAccounts(rpc, filters, decodePurse, programAddress);
}

/** A roulette round's board, or `null` when the round does not exist or has none. */
export async function fetchBoard(
  rpc: Rpc<GetAccountInfoApi>,
  round: Address,
  { commitment = 'confirmed' }: { commitment?: Commitment } = {},
): Promise<Board | null> {
  const { value } = await rpc.getAccountInfo(round, { encoding: 'base64', commitment }).send();
  return value ? readBoard(parseBase64RpcAccount(round, value).data) : null;
}

/** Baccarat tables: all of them, or those with this status or creator. */
export async function fetchTables(
  rpc: ProgramAccountsRpc,
  { status, creator }: { status?: TableStatus; creator?: Address } = {},
  programAddress: Address = SOLUCKY_PROGRAM_ADDRESS,
): Promise<Account<Table>[]> {
  // The size keeps out the tables of the game's first layout, one player against another.
  const filters: Filter[] = [memcmp(0, getTableDiscriminatorBytes()), { dataSize: BigInt(getTableSize()) }];
  if (status !== undefined) filters.push(memcmp(TABLE_OFFSETS.status, Uint8Array.of(status)));
  if (creator) filters.push(memcmp(TABLE_OFFSETS.creator, creator));
  return programAccounts(rpc, filters, decodeTable, programAddress);
}

/** Byte offsets of `Match` fields, after the 8-byte discriminator. */
export const MATCH_OFFSETS = { status: 8, stakeTier: 9, timeTier: 10, opener: 11, joiner: 43 } as const;

/**
 * Queens matches, the latest to end first, then the ones not over: all of
 * them, or those with this status, opener or joiner (while a match waits,
 * its joiner is the wallet it is kept for, or the default key).
 */
export async function fetchMatches(
  rpc: ProgramAccountsRpc,
  { status, opener, joiner }: { status?: MatchStatus; opener?: Address; joiner?: Address } = {},
  programAddress: Address = SOLUCKY_PROGRAM_ADDRESS,
): Promise<Account<Match>[]> {
  const filters = [memcmp(0, getMatchDiscriminatorBytes())];
  if (status !== undefined) filters.push(memcmp(MATCH_OFFSETS.status, Uint8Array.of(status)));
  if (opener) filters.push(memcmp(MATCH_OFFSETS.opener, opener));
  if (joiner) filters.push(memcmp(MATCH_OFFSETS.joiner, joiner));
  const matches = await programAccounts(rpc, filters, decodeMatch, programAddress);
  return matches.sort((a, b) => Number(b.data.endedAt - a.data.endedAt));
}

/** Byte offsets of `PokerTable` fields, after the 8-byte discriminator. */
export const POKER_OFFSETS = { status: 8, creator: 9 } as const;

/** Poker tables: all of them, or those with this status or creator. */
export async function fetchPokerTables(
  rpc: ProgramAccountsRpc,
  { status, creator }: { status?: PokerStatus; creator?: Address } = {},
  programAddress: Address = SOLUCKY_PROGRAM_ADDRESS,
): Promise<Account<PokerTable>[]> {
  const filters = [memcmp(0, getPokerTableDiscriminatorBytes())];
  if (status !== undefined) filters.push(memcmp(POKER_OFFSETS.status, Uint8Array.of(status)));
  if (creator) filters.push(memcmp(POKER_OFFSETS.creator, creator));
  return programAccounts(rpc, filters, decodePokerTable, programAddress);
}

/** Blackjack tables: all of them, or those with this status or creator (the same offsets as poker's). */
export async function fetchBlackjackTables(
  rpc: ProgramAccountsRpc,
  { status, creator }: { status?: BlackjackStatus; creator?: Address } = {},
  programAddress: Address = SOLUCKY_PROGRAM_ADDRESS,
): Promise<Account<BlackjackTable>[]> {
  const filters = [memcmp(0, getBlackjackTableDiscriminatorBytes())];
  if (status !== undefined) filters.push(memcmp(POKER_OFFSETS.status, Uint8Array.of(status)));
  if (creator) filters.push(memcmp(POKER_OFFSETS.creator, creator));
  return programAccounts(rpc, filters, decodeBlackjackTable, programAddress);
}
