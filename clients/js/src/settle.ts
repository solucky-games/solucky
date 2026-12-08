/**
 * Settling rounds: close → draw → pay the winner's purse, for the finished
 * lottery rounds, and seal → draw for the unchecked Guess guesses; then the
 * settled rounds' tickets are closed, their rent back to the cashier. Every
 * step is permissionless, so any funded keypair can run it; it only pays
 * network fees. The operator scripts (`bun run crank`) and the app's Worker
 * (server/tasks/crank.ts) both run this.
 */
import type {
  Account,
  Address,
  Instruction,
  GetAccountInfoApi,
  GetMultipleAccountsApi,
  GetProgramAccountsApi,
  Rpc,
  TransactionSigner,
} from '@solana/kit';
import { fetchSysvarClock } from '@solana/sysvars';

import { dealTableInstruction, isClosable, isDealable } from './baccarat';
import { isBlackjackClosable, isBlackjackRefundable } from './blackjack';
import { getDrawInstruction, isPinnedSlotExpired } from './draw';
import { describeError } from './errors';
import {
  fetchMaybeConfig,
  findConfigPda,
  findGamePda,
  findPursePda,
  findRoundPda,
  findTicketPda,
  getCloseBetInstructionAsync,
  getCloseTicketInstructionAsync,
  getRefundBlackjackTableInstruction,
  getRefundPokerTableInstruction,
  MatchResult,
  MatchStatus,
  PRUNE_DELAY_SECONDS,
  Outcome,
  type Round,
  RoundStatus,
  SOLUCKY_PROGRAM_ADDRESS,
  TableStatus,
  type SoluckyPlugin,
} from './generated';
import { isPokerClosable, isPokerRefundable, seatedAt, withPurses } from './poker';
import { flagFell, isMatchClosable } from './queens';
import {
  fetchBets,
  fetchBlackjackTables,
  fetchBoard,
  fetchMatches,
  fetchOpenTickets,
  fetchPendingRounds,
  fetchPokerTables,
  fetchRoundHeader,
  fetchRounds,
  fetchTables,
  fetchTicketByIndex,
} from './queries';
import {
  type GameResult,
  resultOfBlackjackTable,
  resultOfMatch,
  resultOfPokerTable,
  resultOfRound,
  resultOfTable,
} from './results';
import { formatPeriod, GAME_SLUGS, GameKind, isLottery, periodEnd, periodOf } from './time';

/** What settling needs from a client: an RPC and the program plugin, with a funded payer behind it. */
export type SettleClient = {
  rpc: Rpc<GetAccountInfoApi & GetMultipleAccountsApi & GetProgramAccountsApi>;
  solucky: SoluckyPlugin;
  /** Signs for the steps that take a signer (sending an expired Queens match back). */
  payer?: TransactionSigner;
  /** Sends instructions built by hand: a draw, a refund or a deal that pays purses listed after its accounts, closed tickets. */
  sendTransaction: (instructions: Instruction[]) => Promise<unknown>;
};

export type SettleOptions = {
  programAddress?: Address;
  /** Where each step is reported. */
  log?: (message: string) => void;
  /** Called with a round right after a draw found its winner (draw notifications). */
  onDraw?: (round: Round) => Promise<void> | void;
  /** Called right after a winner is paid: the only step that knows who won (live win toasts). */
  onPaid?: (paid: Paid) => Promise<void> | void;
  /**
   * Called with each finished game the pass sees (the leaderboard): a round
   * once, as its winner is paid; a match or table on every pass until it
   * closes, an hour later, so the same `ref` comes many times.
   */
  onResult?: (result: GameResult) => void;
};

/** A prize just paid: the round, the winning ticket's owner and number, and the payout in chips. */
export type Paid = Pick<Round, 'kind' | 'period' | 'payout'> & { owner: Address; number: number };

/** `daily 2026-10-21`, `hourly 2026-10-21T14`, `guess 3`: how logs name a round. */
export function roundLabel({ kind, period }: Pick<Round, 'kind' | 'period'>): string {
  return `${GAME_SLUGS[kind]} ${formatPeriod(kind, period)}`;
}

/** A round needs work until its winner is paid. */
export function needsWork(round: Round) {
  return round.status !== RoundStatus.Settled;
}

/** Whether a round can move now: a finished lottery round, or a Guess round with unchecked guesses. */
export function isDue(round: Round, now: number) {
  if (!needsWork(round)) return false;
  if (isLottery(round.kind)) return round.period < periodOf(round.kind, now);
  return round.status !== RoundStatus.Open || round.ticketCount > round.checked;
}

async function winningTicket(client: SettleClient, round: Account<Round>, programAddress: Address) {
  const { kind, winningIndex, winningNumber } = round.data;
  if (isLottery(kind)) {
    const [address] = await findTicketPda({ round: round.address, number: winningNumber }, { programAddress });
    const ticket = await client.solucky.accounts.ticket.fetchMaybe(address);
    return ticket.exists ? ticket : null;
  }
  return fetchTicketByIndex(client.rpc, round.address, winningIndex, programAddress);
}

/** Reports a round to the leaderboard once its last winner is paid. */
async function reportSettled(client: SettleClient, round: Address, onResult: SettleOptions['onResult']) {
  if (!onResult) return;
  const settled = await fetchRoundHeader(client.rpc, round);
  const result = settled.exists ? resultOfRound(round, settled.data) : null;
  if (result) onResult(result);
}

/** Advances one round by a single step. Returns what it did, or why it waited. */
async function step(
  client: SettleClient,
  round: Account<Round>,
  slot: bigint,
  { programAddress = SOLUCKY_PROGRAM_ADDRESS, onDraw, onPaid, onResult }: SettleOptions,
) {
  const { kind, status, targetSlot, ticketCount, checked } = round.data;
  const label = roundLabel(round.data);
  const ix = client.solucky.instructions;

  switch (status) {
    case RoundStatus.Open: {
      await ix.closeRound({ round: round.address }).sendTransaction();
      return isLottery(kind) ? `${label}: closed` : `${label}: sealed ${ticketCount - checked} guess(es)`;
    }
    case RoundStatus.Closed: {
      if (slot <= targetSlot) return `${label}: waiting for slot ${targetSlot}`;
      if (await isPinnedSlotExpired(client.rpc, targetSlot)) {
        await ix.closeRound({ round: round.address }).sendTransaction();
        return `${label}: slot ${targetSlot} expired, pinned a new one`;
      }
      const [game] = await findGamePda({ kind }, { programAddress });
      await client.sendTransaction([
        await getDrawInstruction({ round: round.address, game, kind }, { programAddress }),
      ]);
      const drawn = await client.solucky.accounts.round.fetch(round.address);
      if (drawn.data.status === RoundStatus.Open) return `${label}: no guess found the number`;
      await onDraw?.(drawn.data);
      return isLottery(kind)
        ? `${label}: drew ${drawn.data.drawnNumber}, closest number ${drawn.data.winningNumber}`
        : `${label}: guess #${drawn.data.winningIndex} found the number`;
    }
    case RoundStatus.Drawn: {
      if (kind === GameKind.Roulette) return payBets(client, round, programAddress, onPaid, onResult);
      const ticket = await winningTicket(client, round, programAddress);
      if (!ticket) throw new Error('the winning ticket was not found');
      const { owner, number } = ticket.data;
      const [purse] = await findPursePda({ owner }, { programAddress });
      await ix.claimPrize({ round: round.address, ticket: ticket.address, purse }).sendTransaction();
      await onPaid?.({ kind, period: round.data.period, payout: round.data.payout, owner, number });
      await reportSettled(client, round.address, onResult);
      return `${label}: paid the winner ${owner} (number ${number})`;
    }
  }
}

/**
 * A drawn roulette round: gives the bets that lost their rent back, then
 * pays every bet that wins on the drawn number, which settles the round.
 * The losers first, so that a round is only settled once none of its bets
 * is left open.
 */
async function payBets(
  client: SettleClient,
  round: Account<Round>,
  programAddress: Address,
  onPaid: SettleOptions['onPaid'],
  onResult: SettleOptions['onResult'],
) {
  const { kind, period, payout, winningNumber: number } = round.data;
  const [bets, board] = await Promise.all([
    fetchBets(client.rpc, { round: round.address }, programAddress),
    fetchBoard(client.rpc, round.address),
  ]);
  if (!board) throw new Error('the round has no board');
  const ix = client.solucky.instructions;
  const won = (bet: (typeof bets)[number]) => bet.data.wins[number]! > 0n;
  // ponytail: a transaction a bet; batch them when a round has hundreds of players.
  await Promise.all(
    bets
      .filter((bet) => !won(bet))
      .map((bet) => ix.closeBet({ round: round.address, bet: bet.address }).sendTransaction()),
  );
  const winners = bets.filter(won);
  const paid = await Promise.all(
    winners.map(async ({ address: bet, data: { owner, wins } }) => {
      const [purse] = await findPursePda({ owner }, { programAddress });
      await ix.claimBet({ round: round.address, bet, purse }).sendTransaction();
      // With its share of a jackpot the spin hit (the last bet paid also gets what that rounds off).
      const win = wins[number]!;
      const total = win + (board.jackpot * win) / payout;
      await onPaid?.({ kind, period, payout: total, owner, number });
      return { a: owner, o: 'w' as const, won: Number(total) };
    }),
  );
  if (paid.length) onResult?.({ g: kind, ref: round.address, players: paid });
  return `${roundLabel(round.data)}: paid ${winners.length} winning bet(s) on number ${number}, ${payout} chips in all`;
}

/**
 * One pass over every round that can move, one step each. Returns how many
 * rounds were due at the start of the pass (0 means everything is settled
 * and every guess checked).
 */
export async function settleRounds(client: SettleClient, options: SettleOptions = {}): Promise<number> {
  const { programAddress = SOLUCKY_PROGRAM_ADDRESS, log = console.log } = options;
  // The program judges time by the cluster's clock, so this does too.
  const [rounds, clock] = await Promise.all([
    fetchPendingRounds(client.rpc, programAddress),
    fetchSysvarClock(client.rpc, { commitment: 'confirmed' }),
  ]);

  const now = Number(clock.unixTimestamp) * 1000;
  let due = 0;
  // Oldest first: each draw takes the carry that the game's last draw left.
  for (const round of rounds.reverse()) {
    if (!isDue(round.data, now)) continue;
    due++;
    try {
      const done = await step(client, round, clock.slot, options);
      if (done) log(done);
    } catch (error) {
      log(`${roundLabel(round.data)}: ${describeError(error)}`);
    }
  }
  return due;
}

/**
 * Opens the roulette's round for the minute on the cluster's clock, unless a
 * bet opened it first or the games are paused, so the wheel spins every
 * minute, bets or not: a round nobody bet on is closed, drawn and settled
 * like any other, then pruned an hour after it ends, its rent back to the
 * cashier, which paid it. Returns that minute (`periodOf`); throws if the
 * round could not be opened, so the caller tries again.
 */
export async function openRoulette(client: SettleClient, options: SettleOptions = {}): Promise<number> {
  const { programAddress = SOLUCKY_PROGRAM_ADDRESS, log = console.log } = options;
  const clock = await fetchSysvarClock(client.rpc, { commitment: 'confirmed' });
  const kind = GameKind.Roulette;
  const period = periodOf(kind, Number(clock.unixTimestamp) * 1000);
  const [[round], [game], [config]] = await Promise.all([
    findRoundPda({ kind, period }, { programAddress }),
    findGamePda({ kind }, { programAddress }),
    findConfigPda({ programAddress }),
  ]);
  const [existing, settings] = await Promise.all([
    fetchRoundHeader(client.rpc, round),
    fetchMaybeConfig(client.rpc, config),
  ]);
  if (existing.exists || !settings.exists || settings.data.paused) return period;
  await client.solucky.instructions.openRound({ game, round, period }).sendTransaction();
  log(`${roundLabel({ kind, period })}: opened, nobody had bet yet`);
  return period;
}

/** Most `close_ticket` or `close_bet` instructions one transaction carries: each adds its account's address. */
const CLOSES_PER_TRANSACTION = 20;

/**
 * Closes the tickets and the roulette's bets of every settled (or pruned)
 * round, their rent back to the cashier, which paid it: a round keeps its
 * winner and totals, so they are only rent. A spin no bet won settles at its
 * draw, whoever sends it, so its bets are closed here. Returns how many it
 * closed.
 */
export async function closeTickets(client: SettleClient, options: SettleOptions = {}): Promise<number> {
  const { programAddress = SOLUCKY_PROGRAM_ADDRESS, log = console.log } = options;
  const { sendTransaction } = client;
  if (!sendTransaction) return 0;
  const [tickets, bets] = await Promise.all([
    fetchOpenTickets(client.rpc, programAddress),
    fetchBets(client.rpc, {}, programAddress),
  ]);
  const byRound = new Map<Address, (() => Promise<Instruction>)[]>();
  const add = (round: Address, close: () => Promise<Instruction>) =>
    byRound.set(round, [...(byRound.get(round) ?? []), close]);
  for (const { address: ticket, round } of tickets)
    add(round, () => getCloseTicketInstructionAsync({ round, ticket }, { programAddress }));
  for (const { address: bet, data } of bets)
    add(data.round, () => getCloseBetInstructionAsync({ round: data.round, bet }, { programAddress }));
  let closed = 0;
  for (const [round, held] of byRound) {
    const header = await fetchRoundHeader(client.rpc, round);
    if (header.exists && header.data.status !== RoundStatus.Settled) continue;
    const closes = await Promise.all(held.map((close) => close()));
    try {
      for (let i = 0; i < closes.length; i += CLOSES_PER_TRANSACTION) {
        await sendTransaction(closes.slice(i, i + CLOSES_PER_TRANSACTION));
        closed += closes.slice(i, i + CLOSES_PER_TRANSACTION).length;
      }
    } catch (error) {
      log(`tickets of ${round}: ${describeError(error)}`);
    }
  }
  if (closed) log(`closed ${closed} settled ticket(s) and bet(s), their rent back to the cashier`);
  return closed;
}

/** Whether a roulette round can be pruned: settled, and over for an hour. */
export function isPrunable(round: Round, now: number) {
  const ended = periodEnd(GameKind.Roulette, round.period).getTime();
  return round.kind === GameKind.Roulette && !needsWork(round) && now >= ended + Number(PRUNE_DELAY_SECONDS) * 1000;
}

/**
 * Prunes the roulette's settled rounds an hour after they end: each one's
 * rent goes back to the cashier. A round opens every minute, so this keeps
 * about an hour of them on-chain. Returns how many it pruned.
 */
export async function pruneRounds(client: SettleClient, options: SettleOptions = {}): Promise<number> {
  const { programAddress = SOLUCKY_PROGRAM_ADDRESS, log = console.log } = options;
  const [rounds, clock] = await Promise.all([
    fetchRounds(client.rpc, GameKind.Roulette, programAddress),
    fetchSysvarClock(client.rpc, { commitment: 'confirmed' }),
  ]);
  const now = Number(clock.unixTimestamp) * 1000;
  let pruned = 0;
  for (const round of rounds.reverse()) {
    if (!isPrunable(round.data, now)) continue;
    try {
      await client.solucky.instructions.pruneRound({ round: round.address }).sendTransaction();
      pruned++;
    } catch (error) {
      log(`${roundLabel(round.data)}: ${describeError(error)}`);
    }
  }
  if (pruned) log(`roulette: pruned ${pruned} round(s), their rent back to the cashier`);
  return pruned;
}

/**
 * The crank's part at the baccarat tables: deals the tables whose slot
 * passed (the site and the players' pages deal them too; a deal past the
 * slot's window pins a new one), and closes the tables last dealt an hour
 * ago, their rent back to the cashier. Returns how many tables it moved.
 */
export async function settleTables(client: SettleClient, options: SettleOptions = {}): Promise<number> {
  const { programAddress = SOLUCKY_PROGRAM_ADDRESS, log = console.log, onResult } = options;
  const [tables, clock] = await Promise.all([
    fetchTables(client.rpc, {}, programAddress),
    fetchSysvarClock(client.rpc, { commitment: 'confirmed' }),
  ]);
  const now = Number(clock.unixTimestamp) * 1000;
  const ix = client.solucky.instructions;
  let moved = 0;
  for (const { address, data } of tables) {
    const label = `baccarat ${address}`;
    const result = resultOfTable(address, data);
    if (result) onResult?.(result);
    try {
      if (isDealable(data, clock.slot) && client.sendTransaction) {
        await client.sendTransaction([await dealTableInstruction(address, data, { programAddress })]);
        const dealt = await client.solucky.accounts.table.fetch(address);
        log(
          dealt.data.status === TableStatus.Dealt
            ? `${label}: dealt, ${Outcome[dealt.data.outcome]}`
            : `${label}: slot ${data.targetSlot} expired, pinned a new one`,
        );
      } else if (isClosable(data, now)) {
        await ix.closeTable({ table: address }).sendTransaction();
        log(`${label}: closed, its rent back to the cashier`);
      } else continue;
      moved++;
    } catch (error) {
      log(`${label}: ${describeError(error)}`);
    }
  }
  return moved;
}

/**
 * The crank's part in Queens, behind the players' own pages, which do all
 * of it first: sends back the waiting matches nobody kept, deals the joined
 * ones whose slot passed, ends the ones whose clock ran out, pays the
 * finished ones and closes them an hour later, their rent back to the
 * cashier. Returns how many matches it moved.
 */
export async function settleMatches(client: SettleClient, options: SettleOptions = {}): Promise<number> {
  const { programAddress = SOLUCKY_PROGRAM_ADDRESS, log = console.log, onResult } = options;
  const [matches, clock] = await Promise.all([
    fetchMatches(client.rpc, {}, programAddress),
    fetchSysvarClock(client.rpc, { commitment: 'confirmed' }),
  ]);
  const now = Number(clock.unixTimestamp) * 1000;
  const ix = client.solucky.instructions;
  let moved = 0;
  for (const { address: queensMatch, data } of matches) {
    const label = `queens ${queensMatch}`;
    const [opener, joiner] = data.players as [Address, Address];
    const result = resultOfMatch(queensMatch, data);
    if (result) onResult?.(result);
    try {
      const [[openerPurse], [joinerPurse]] = await Promise.all([
        findPursePda({ owner: opener }, { programAddress }),
        findPursePda({ owner: joiner }, { programAddress }),
      ]);
      if (data.status === MatchStatus.Waiting && clock.slot > data.expiresSlot && client.payer) {
        await ix.cancelMatch({ signer: client.payer, queensMatch, openerPurse }).sendTransaction();
        log(`${label}: nobody kept it waiting, sent back`);
      } else if (data.status === MatchStatus.Dealing && clock.slot > data.targetSlot) {
        await ix.dealMatch({ queensMatch }).sendTransaction();
        log(`${label}: dealt`);
      } else if (flagFell(data, clock.slot)) {
        await ix.claimTimeout({ queensMatch }).sendTransaction();
        log(`${label}: out of time`);
      } else if (data.status === MatchStatus.Over) {
        await ix.settleMatch({ queensMatch, openerPurse, joinerPurse }).sendTransaction();
        log(`${label}: paid, ${MatchResult[data.result]}`);
      } else if (isMatchClosable(data, now)) {
        await ix.closeMatch({ queensMatch }).sendTransaction();
        log(`${label}: closed, its rent back to the cashier`);
      } else continue;
      moved++;
    } catch (error) {
      log(`${label}: ${describeError(error)}`);
    }
  }
  return moved;
}

/**
 * The crank's part at the poker tables: refunds the ones nobody settled a
 * day after they started (every buy-in back to the purses), and closes the
 * ones paid or refunded an hour ago, their rent back to the cashier. The
 * places are reported by the site's dealer, never here. Returns how many
 * tables it moved.
 */
export async function settlePokerTables(client: SettleClient, options: SettleOptions = {}): Promise<number> {
  const { programAddress = SOLUCKY_PROGRAM_ADDRESS, log = console.log, onResult } = options;
  const [tables, clock] = await Promise.all([
    fetchPokerTables(client.rpc, {}, programAddress),
    fetchSysvarClock(client.rpc, { commitment: 'confirmed' }),
  ]);
  const now = Number(clock.unixTimestamp) * 1000;
  let moved = 0;
  for (const { address, data } of tables) {
    const label = `poker ${address}`;
    const result = resultOfPokerTable(address, data);
    if (result) onResult?.(result);
    try {
      if (isPokerRefundable(data, now) && client.sendTransaction) {
        const refund = getRefundPokerTableInstruction({ pokerTable: address }, { programAddress });
        await client.sendTransaction([await withPurses(refund, seatedAt(data), { programAddress })]);
        log(`${label}: not settled in a day, ${data.pot} chips of buy-ins sent back`);
      } else if (isPokerClosable(data, now)) {
        await client.solucky.instructions.closePokerTable({ pokerTable: address }).sendTransaction();
        log(`${label}: closed, its rent back to the cashier`);
      } else continue;
      moved++;
    } catch (error) {
      log(`${label}: ${describeError(error)}`);
    }
  }
  return moved;
}

/**
 * The crank's part at the blackjack tables: refunds the ones nobody settled
 * an hour after they started (every entry back to the purses), and closes the
 * ones paid or refunded an hour ago, their rent back to the cashier. The
 * winning side is reported by the site's dealer, never here. Returns how many
 * tables it moved.
 */
export async function settleBlackjackTables(client: SettleClient, options: SettleOptions = {}): Promise<number> {
  const { programAddress = SOLUCKY_PROGRAM_ADDRESS, log = console.log, onResult } = options;
  const [tables, clock] = await Promise.all([
    fetchBlackjackTables(client.rpc, {}, programAddress),
    fetchSysvarClock(client.rpc, { commitment: 'confirmed' }),
  ]);
  const now = Number(clock.unixTimestamp) * 1000;
  let moved = 0;
  for (const { address, data } of tables) {
    const label = `blackjack ${address}`;
    const result = resultOfBlackjackTable(address, data);
    if (result) onResult?.(result);
    try {
      if (isBlackjackRefundable(data, now) && client.sendTransaction) {
        const refund = getRefundBlackjackTableInstruction({ blackjackTable: address }, { programAddress });
        await client.sendTransaction([await withPurses(refund, seatedAt(data), { programAddress })]);
        log(`${label}: not settled in an hour, ${data.pot} chips of entries sent back`);
      } else if (isBlackjackClosable(data, now)) {
        await client.solucky.instructions.closeBlackjackTable({ blackjackTable: address }).sendTransaction();
        log(`${label}: closed, its rent back to the cashier`);
      } else continue;
      moved++;
    } catch (error) {
      log(`${label}: ${describeError(error)}`);
    }
  }
  return moved;
}
