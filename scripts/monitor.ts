/**
 * Health check for operators. Fails when a finished lottery round is still not
 * settled some time after it ended, or a Guess winner is still unpaid (usually
 * a stopped crank), when a card table or a Queens match waits for the crank's
 * refund, payout or close longer than the grace too, when the crank's wallet,
 * the card tables' dealer key or the cashier's SOL for rent runs low, or when
 * buying chips and then a ticket fails in simulation (a stale price, a broken
 * program, client or config: what players would hit first). Read-only: it
 * needs no keypair and simulates without signatures.
 *
 *   bun run monitor
 *   bun run monitor --grace 15 --crank <crank address> --min-balance 0.05
 *
 * Exits with 1 when something needs attention. With ALERT_WEBHOOK_URL set, it
 * also posts the problems there (Slack and Discord webhooks both accept it).
 */
import { parseArgs } from 'node:util';

import {
  type Address,
  address,
  appendTransactionMessageInstruction,
  compileTransaction,
  createNoopSigner,
  createSolanaRpc,
  createTransactionMessage,
  getBase64EncodedWireTransaction,
  getSolanaErrorFromTransactionError,
  pipe,
  setTransactionMessageFeePayer,
  setTransactionMessageLifetimeUsingBlockhash,
} from '@solana/kit';
import { fetchSysvarClock } from '@solana/sysvars';
import {
  CHESTS,
  countryToBytes,
  describeError,
  fetchBlackjackTables,
  fetchMatches,
  fetchMaybeCashier,
  fetchMaybeConfig,
  fetchMaybeDealer,
  fetchMaybeGame,
  fetchPokerTables,
  fetchRounds,
  fetchTables,
  findCashierPda,
  findConfigPda,
  findDealerPda,
  GAME_SLUGS,
  GameKind,
  getBuyChipsInstructionAsync,
  getBuyTicketsWithTicketsInstruction,
  getPlaceBetsWithAccountsInstruction,
  isBlackjackClosable,
  isBlackjackRefundable,
  isClosable,
  isLottery,
  isMatchClosable,
  isPokerClosable,
  isPokerRefundable,
  lamportsToSol,
  MatchStatus,
  maskOf,
  maxNumberFor,
  onSale,
  periodEnd,
  periodOf,
  RoundStatus,
} from '@solucky/client';

import { gamePda, GAMES, log, PROGRAM_ADDRESS, roundLabel, RPC_CONFIG, RPC_ORIGIN, RPC_URL } from './lib';
import { isDue } from './settle';

const { values: args } = parseArgs({
  options: {
    grace: { type: 'string', default: '15' },
    crank: { type: 'string' },
    'min-balance': { type: 'string', default: '0.05' },
  },
});

const WAITING_FOR: Record<number, string> = {
  [RoundStatus.Open]: 'not closed',
  [RoundStatus.Closed]: 'not drawn',
  [RoundStatus.Drawn]: 'winner not paid',
};

const rpc = createSolanaRpc(RPC_URL, RPC_CONFIG);
const graceMs = Number(args.grace) * 60_000;
const problems: string[] = [];

const [configAddress] = await findConfigPda({ programAddress: PROGRAM_ADDRESS });
const [clock, rounds, config] = await Promise.all([
  fetchSysvarClock(rpc, { commitment: 'confirmed' }),
  fetchRounds(rpc, undefined, PROGRAM_ADDRESS),
  fetchMaybeConfig(rpc, configAddress),
]);
const now = Number(clock.unixTimestamp) * 1000;

if (!config.exists) {
  problems.push(`the program ${PROGRAM_ADDRESS} has no config on this cluster`);
} else if (config.data.paused) {
  log('note: ticket sales are paused');
}

for (const { data: round } of rounds) {
  if (!isDue(round, now)) continue;
  const pot = `pot ${round.pot} chips`;
  if (isLottery(round.kind)) {
    const late = now - periodEnd(round.kind, round.period).getTime();
    if (late > graceMs) {
      problems.push(
        `${roundLabel(round)}: ${WAITING_FOR[round.status]} ${Math.round(late / 60_000)} min after it ended (${pot})`,
      );
    }
  } else if (round.status === RoundStatus.Drawn) {
    // Guess rounds have no end time, but the crank pays a winner seconds
    // after the draw. ponytail: a check that lands mid-crank alerts once.
    problems.push(`${roundLabel(round)}: ${WAITING_FOR[round.status]} (${pot})`);
  }
}

/**
 * Simulates what a new player does in each open game: buy the smallest chest
 * on sale that pays a ticket, then a random number, paid by `payer` (the
 * config's authority: an account that exists and holds SOL). Nothing is
 * signed or sent.
 */
async function checkBuying(payer: Address) {
  const cashier = await fetchMaybeCashier(rpc, (await findCashierPda({ programAddress: PROGRAM_ADDRESS }))[0]);
  if (!cashier.exists) {
    problems.push('the cashier is not open: nobody can buy chips');
    return;
  }
  for (const kind of GAMES) {
    const game = await fetchMaybeGame(rpc, await gamePda(kind));
    if (!game.exists) continue;
    // The clock read now: the roulette's round turns every minute, and the checks above take time.
    const at = Number((await fetchSysvarClock(rpc, { commitment: 'confirmed' })).unixTimestamp) * 1000;
    const period = isLottery(kind) ? periodOf(kind, at) : game.data.currentRound;
    const buyer = createNoopSigner(payer);
    const country = countryToBytes(null);
    const chest = CHESTS.find((c) => c.chips >= game.data.ticketPrice && onSale(cashier.data.chests, c.id));
    if (!chest) {
      problems.push(`no chest on sale pays a ${GAME_SLUGS[kind]} ticket`);
      continue;
    }
    const buyChips = await getBuyChipsInstructionAsync(
      { owner: buyer, chest: chest.id, maxLamports: 2n ** 64n - 1n },
      { programAddress: PROGRAM_ADDRESS },
    );
    const instruction =
      kind === GameKind.Roulette
        ? // The roulette takes stakes: the minimum bet on one number.
          await getPlaceBetsWithAccountsInstruction(
            {
              buyer,
              period,
              bets: [{ mask: maskOf([Math.floor(Math.random() * 100)]), stake: game.data.ticketPrice }],
              country,
            },
            { programAddress: PROGRAM_ADDRESS },
          )
        : await getBuyTicketsWithTicketsInstruction(
            {
              buyer,
              kind,
              period,
              numbers: [
                Math.floor(Math.random() * (maxNumberFor(kind, config.exists ? config.data.maxNumber : 0) + 1)),
              ],
              country,
              maxPrice: game.data.ticketPrice,
            },
            { programAddress: PROGRAM_ADDRESS },
          );
    const { value: blockhash } = await rpc.getLatestBlockhash({ commitment: 'confirmed' }).send();
    const message = pipe(
      createTransactionMessage({ version: 0 }),
      (m) => setTransactionMessageFeePayer(payer, m),
      (m) => setTransactionMessageLifetimeUsingBlockhash(blockhash, m),
      (m) => appendTransactionMessageInstruction(buyChips, m),
      (m) => appendTransactionMessageInstruction(instruction, m),
    );
    const { value } = await rpc
      .simulateTransaction(getBase64EncodedWireTransaction(compileTransaction(message)), {
        encoding: 'base64',
        sigVerify: false,
        replaceRecentBlockhash: true,
        commitment: 'confirmed',
      })
      .send();
    if (value.err) {
      const reason = describeError(getSolanaErrorFromTransactionError(value.err as never));
      problems.push(`buying chips and a ${GAME_SLUGS[kind]} ticket fails in simulation: ${reason}`);
    } else {
      log(`${GAME_SLUGS[kind]}: buying chips and a ticket simulates fine (${value.unitsConsumed} CU)`);
    }
  }
}

if (config.exists && !config.data.paused) await checkBuying(config.data.authority);

if (args.crank) {
  const { value } = await rpc.getBalance(address(args.crank), { commitment: 'confirmed' }).send();
  if (lamportsToSol(value) < Number(args['min-balance'])) {
    problems.push(`the crank ${args.crank} only has ◎${lamportsToSol(value)} left`);
  }
}

// The cashier fronts the rent of every round, ticket, bet, table and match.
{
  const [cashier] = await findCashierPda({ programAddress: PROGRAM_ADDRESS });
  const { value } = await rpc.getBalance(cashier, { commitment: 'confirmed' }).send();
  if (lamportsToSol(value) < Number(args['min-balance'])) {
    problems.push(`the cashier ${cashier} only has ◎${lamportsToSol(value)}: run \`bun run admin fund-cashier <SOL>\``);
  }
}

// The dealer key pays to start and settle poker and blackjack tables.
const dealer = await fetchMaybeDealer(rpc, (await findDealerPda({ programAddress: PROGRAM_ADDRESS }))[0], {
  commitment: 'confirmed',
});
if (dealer.exists) {
  const { value } = await rpc.getBalance(dealer.data.key, { commitment: 'confirmed' }).send();
  if (lamportsToSol(value) < Number(args['min-balance'])) {
    problems.push(`the dealer ${dealer.data.key} only has ◎${lamportsToSol(value)} left`);
  }
}

// What the crank's fallbacks (settle.ts) would have moved `grace` minutes ago and did not.
const then = now - graceMs;
const [poker, blackjack, baccarat, matches] = await Promise.all([
  fetchPokerTables(rpc, {}, PROGRAM_ADDRESS),
  fetchBlackjackTables(rpc, {}, PROGRAM_ADDRESS),
  fetchTables(rpc, {}, PROGRAM_ADDRESS),
  fetchMatches(rpc, {}, PROGRAM_ADDRESS),
]);
const stuck = (label: string) =>
  problems.push(`${label}: still waiting for the crank ${args.grace} min after it was due`);
for (const { address, data } of poker)
  if (isPokerRefundable(data, then) || isPokerClosable(data, then)) stuck(`poker ${address}`);
for (const { address, data } of blackjack)
  if (isBlackjackRefundable(data, then) || isBlackjackClosable(data, then)) stuck(`blackjack ${address}`);
for (const { address, data } of baccarat) if (isClosable(data, then)) stuck(`baccarat ${address}`);
for (const { address, data } of matches) {
  const unpaid = data.status === MatchStatus.Over && Number(data.endedAt) * 1000 < then;
  if (unpaid || isMatchClosable(data, then)) stuck(`queens ${address}`);
}

log(
  `${RPC_ORIGIN}: ${rounds.length} round(s), ${poker.length + blackjack.length + baccarat.length} table(s), ${matches.length} match(es) on-chain`,
);

if (problems.length === 0) {
  log('all good');
  process.exit(0);
}

for (const problem of problems) log(`PROBLEM ${problem}`);
const webhook = process.env.ALERT_WEBHOOK_URL;
if (webhook) {
  const text = `S☉Lucky needs attention (${RPC_ORIGIN}):\n${problems.map((p) => `• ${p}`).join('\n')}`;
  const response = await fetch(webhook, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ text, content: text }),
  });
  log(response.ok ? 'alert sent' : `alert failed: HTTP ${response.status}`);
}
process.exit(1);
