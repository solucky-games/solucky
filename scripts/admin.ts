/**
 * Operator commands for the program's config, its games, the cashier and the dealer.
 *
 *   bun run admin status
 *   bun run admin init --treasury <address> [--price 100] [--fee-bps 500] [--max-number <n>]
 *   bun run admin set [--max-number <n>] [--treasury <address>] [--authority <address>] [--pause | --resume]
 *   bun run admin game <daily|hourly|guess|roulette|baccarat|queens|poker|blackjack> [--price <chips>] [--fee-bps <n>]
 *   bun run admin dealer <address>
 *   bun run admin chests <0-8>...
 *   bun run admin fund-cashier <SOL>
 *   bun run admin withdraw <SOL>
 *   bun run admin buy <chips>
 *   bun run admin fund <daily|hourly|guess|roulette> <chips>
 *   bun run admin bank <chips>
 *   bun run admin bank-withdraw <chips>
 *
 * Prices are in chips (100 to the dollar). `init` must be signed by the
 * program's upgrade authority; it opens the cashier with every chest but the
 * 10,000,000 one, and the games at the same price (the roulette's minimum
 * stake at 10 chips), with --fee-bps for all but blackjack and baccarat
 * (10%) and the roulette (2%, its house edge), and numbers from 0 to --max-number (default: SOLUCKY_MAX_NUMBER;
 * the roulette's wheel is always 0 to 99). `game` opens a game, or changes
 * its price or fee for the rounds, tables or matches it opens next: the
 * roulette's minimum stake, baccarat's minimum entry, Queens' entry (its
 * matches stake 1, 5 or 20 times it), poker's lowest buy-in, blackjack's
 * lowest entry. `dealer` names the key the site's server signs with to start
 * poker and blackjack tables and report them. `chests` puts these chests on
 * sale (0 is the 10-chip chest, 6 the 10,000,000 one, 7 the 50,000 and 8
 * the 500,000: `CHESTS` in the client) and takes the others off, widening
 * first a cashier opened when there were seven (`widen_cashier`). The cashier fronts the rent of every account a game opens:
 * `fund-cashier` sends it SOL. `withdraw` sends the treasury SOL the cashier
 * holds beyond what the chips in play would cost to buy back, the house's
 * fees; it refuses more. `buy` buys a chest for the operator, whose purse
 * `fund` then adds to a game's carry: the roulette's jackpot, or what joins
 * the next draw of the others. `bank` moves chips from that purse into the
 * roulette's bank, which pays its winning bets and never owes more than a
 * tenth of its chips: the bigger the bank, the bigger the bets it takes.
 * `bank-withdraw` takes the house's winnings from the bank into the
 * authority's purse, never what the bets it holds need. Bonus chips never
 * fund a pot or the bank.
 */
import { parseArgs } from 'node:util';

import { address } from '@solana/kit';
import { fetchSysvarClock } from '@solana/sysvars';
import {
  BACCARAT,
  BANK_RISK_BPS,
  BLACKJACK,
  BlackjackStatus,
  CHESTS,
  chestLamports,
  describeError,
  fetchBlackjackTables,
  fetchMaybeBank,
  fetchMatches,
  fetchPendingRounds,
  fetchPokerTables,
  fetchPurses,
  fetchTables,
  findCashierPda,
  getCashierSize,
  findConfigPda,
  findDealerPda,
  findBankPda,
  findPursePda,
  findRoundPda,
  GAME_SLUGS,
  GameKind,
  gameFromSlug,
  getSetCashierInstructionAsync,
  getTransferSolInstruction,
  getWidenCashierInstructionAsync,
  isLottery,
  LAMPORTS_PER_SOL,
  lamportsToSol,
  MatchStatus,
  onSale,
  periodOf,
  POKER,
  PokerStatus,
  priceProblem,
  QUEENS,
  readSolPrice,
  RoundStatus,
  seatedAt,
  sellLamports,
  SOL_USD_PRICE,
  solUsd,
  TableStatus,
} from '@solucky/client';

import {
  createSoluckyClient,
  gamePda,
  GAMES,
  initialize,
  log,
  MAX_NUMBER,
  PROGRAM_ADDRESS,
  roundLabel,
  RPC_ORIGIN,
} from './lib';

const { positionals, values: args } = parseArgs({
  allowPositionals: true,
  options: {
    price: { type: 'string' },
    'fee-bps': { type: 'string' },
    'max-number': { type: 'string' },
    treasury: { type: 'string' },
    authority: { type: 'string' },
    pause: { type: 'boolean' },
    resume: { type: 'boolean' },
  },
});

/** `0.1` SOL → 100 000 000 lamports, without floating-point drift. */
function solToLamports(sol: string): bigint {
  const [whole = '0', fraction = ''] = sol.split('.');
  if (!/^\d+$/.test(whole) || !/^\d{0,9}$/.test(fraction)) throw new Error(`Invalid SOL amount: ${sol}`);
  return BigInt(whole) * LAMPORTS_PER_SOL + BigInt(fraction.padEnd(9, '0'));
}

function integer(value: string | undefined, name: string): number | undefined {
  if (value === undefined) return undefined;
  const n = Number(value);
  if (!Number.isSafeInteger(n) || n < 0) throw new Error(`Invalid --${name}: ${value}`);
  return n;
}

const client = await createSoluckyClient();
const [configAddress] = await findConfigPda({ programAddress: PROGRAM_ADDRESS });
const [cashierAddress] = await findCashierPda({ programAddress: PROGRAM_ADDRESS });
const [bankAddress] = await findBankPda({ programAddress: PROGRAM_ADDRESS });
const command = positionals[0] ?? 'status';
const chips = (amount: bigint) => `${amount.toLocaleString('en-US')} chips`;

/** The games played at tables or in matches, by the name `game` takes. */
const TABLE_GAMES = { baccarat: BACCARAT, queens: QUEENS, poker: POKER, blackjack: BLACKJACK } as const;

/** Pyth's SOL/USD price as the program reads it now, or an error saying why it would refuse it. */
async function solPrice() {
  const [{ value }, clock] = await Promise.all([
    client.rpc.getAccountInfo(SOL_USD_PRICE, { encoding: 'base64' }).send(),
    fetchSysvarClock(client.rpc, { commitment: 'confirmed' }),
  ]);
  const price = value ? readSolPrice(Buffer.from(value.data[0], 'base64')) : null;
  if (!price) throw new Error(`No SOL/USD price at ${SOL_USD_PRICE}`);
  const problem = priceProblem(price, clock.unixTimestamp);
  if (problem) throw new Error(`The SOL/USD price is ${problem}`);
  return price;
}

/**
 * The cash chips the cashier may have to buy back: those in the purses, the
 * games' carries, the roulette's bank (which holds its rounds' stakes), the
 * lottery rounds not settled yet and the tables and matches still holding
 * stakes. Bonus chips are never sold.
 */
async function chipsInPlay(): Promise<bigint> {
  const [purses, rounds, tables, matches, pokerTables, blackjackTables, games, bank] = await Promise.all([
    fetchPurses(client.rpc, PROGRAM_ADDRESS),
    fetchPendingRounds(client.rpc, PROGRAM_ADDRESS),
    fetchTables(client.rpc, {}, PROGRAM_ADDRESS),
    fetchMatches(client.rpc, {}, PROGRAM_ADDRESS),
    fetchPokerTables(client.rpc, {}, PROGRAM_ADDRESS),
    fetchBlackjackTables(client.rpc, {}, PROGRAM_ADDRESS),
    Promise.all(GAMES.map(async (kind) => client.solucky.accounts.game.fetchMaybe(await gamePda(kind)))),
    fetchMaybeBank(client.rpc, bankAddress),
  ]);
  const sum = (amounts: bigint[]) => amounts.reduce((total, amount) => total + amount, 0n);
  return sum([
    ...purses.map(({ data }) => data.chips),
    ...games.map((game) => (game.exists ? game.data.carry - game.data.carryBonus : 0n)),
    bank.exists ? bank.data.chips : 0n,
    ...rounds.map(({ data }) => (data.kind === GameKind.Roulette ? 0n : data.pot - data.bonus)),
    ...tables.map(({ data }) => (data.status === TableStatus.Dealt ? 0n : data.entry * BigInt(seatedAt(data).length))),
    ...matches.map(({ data }) =>
      data.status === MatchStatus.Settled ? 0n : data.stake * (data.status === MatchStatus.Waiting ? 1n : 2n),
    ),
    ...pokerTables.map(({ data }) =>
      data.status === PokerStatus.Open || data.status === PokerStatus.Playing ? data.pot : 0n,
    ),
    ...blackjackTables.map(({ data }) =>
      data.status === BlackjackStatus.Open || data.status === BlackjackStatus.Playing ? data.pot : 0n,
    ),
  ]);
}

/** What the cashier holds beyond its rent and the SOL that buys back every chip in play, at the ask. */
async function surplus() {
  const [{ value: balance }, cashier, owed, price] = await Promise.all([
    client.rpc.getBalance(cashierAddress).send(),
    client.rpc.getAccountInfo(cashierAddress, { encoding: 'base64' }).send(),
    chipsInPlay(),
    solPrice(),
  ]);
  const size = cashier.value ? Buffer.from(cashier.value.data[0], 'base64').length : 0;
  const rent = await client.rpc.getMinimumBalanceForRentExemption(BigInt(size)).send();
  const backing = sellLamports(owed, price);
  return { balance, owed, backing, price, surplus: balance - rent - backing };
}

async function status() {
  log(`RPC ${RPC_ORIGIN}, program ${PROGRAM_ADDRESS}`);
  const config = await client.solucky.accounts.config.fetchMaybe(configAddress);
  if (!config.exists) {
    log('No config yet: run `bun run admin init --treasury <address>`');
    return;
  }
  const c = config.data;
  log(`authority   ${c.authority}`);
  log(
    `treasury    ${c.treasury} (◎${lamportsToSol(
      await client.rpc
        .getBalance(c.treasury)
        .send()
        .then((r) => r.value),
    )})`,
  );
  log(`numbers     0 – ${c.maxNumber.toLocaleString('en-US')}`);
  log(`sales       ${c.paused ? 'PAUSED' : 'open'}`);

  const cashier = await client.solucky.accounts.cashier.fetchMaybe(cashierAddress).catch(() => null);
  if (!cashier) {
    log('cashier     still holds seven chests: run `bun run admin chests 0 1 2 3 4 5 7 8` to widen it');
  } else if (!cashier.exists) {
    log('cashier     not open: run `bun run admin chests 0 1 2 3 4 5 7 8`');
  } else {
    const chests = CHESTS.filter((chest) => onSale(cashier.data.chests, chest.id)).map((chest) => chest.chips);
    log(`cashier     chests on sale: ${chests.map((n) => n.toLocaleString('en-US')).join(', ') || 'none'}`);
    try {
      const { balance, owed, backing, price, surplus: spare } = await surplus();
      log(
        `            ◎${lamportsToSol(balance)} held; ${chips(owed)} in play, ◎${lamportsToSol(backing)} to buy back ` +
          `at $${solUsd(price).toFixed(2)}; ◎${lamportsToSol(spare)} to withdraw`,
      );
    } catch (error) {
      log(`            ${describeError(error)}`);
    }
  }

  const bank = await fetchMaybeBank(client.rpc, bankAddress);
  log(
    bank.exists
      ? `bank        ${chips(bank.data.chips)}, ${chips(bank.data.held)} held for bets, ` +
          `${chips(bankSpare(bank.data))} to withdraw`
      : 'bank        none: the roulette takes no bets, run `bun run admin bank <chips>`',
  );

  // The round on sale by the cluster's clock, which can drift from this machine's.
  const now = Number((await fetchSysvarClock(client.rpc, { commitment: 'confirmed' })).unixTimestamp) * 1000;
  for (const kind of GAMES) {
    const game = await client.solucky.accounts.game.fetchMaybe(await gamePda(kind));
    if (!game.exists) {
      log(`${GAME_SLUGS[kind].padEnd(11)} not open: run \`bun run admin game ${GAME_SLUGS[kind]} --price <chips>\``);
      continue;
    }
    const g = game.data;
    const period = isLottery(kind) ? periodOf(kind, now) : g.currentRound;
    const [roundAddress] = await findRoundPda({ kind, period }, { programAddress: PROGRAM_ADDRESS });
    const round = await client.solucky.accounts.round.fetchMaybe(roundAddress);
    const label = roundLabel({ kind, period });
    log(
      `${GAME_SLUGS[kind].padEnd(11)} ${chips(g.ticketPrice)} a ticket, ${g.feeBps / 100}% fee, ` +
        `${chips(g.carry)} carried over (${g.carryBonus} bonus); ` +
        (round.exists
          ? `${label}: ${round.data.ticketCount} tickets, ${chips(round.data.pot)} pot, ${RoundStatus[round.data.status]}`
          : `${label}: no tickets yet`),
    );
  }
  for (const [slug, kind] of Object.entries(TABLE_GAMES)) {
    const game = await client.solucky.accounts.game.fetchMaybe(await gamePda(kind));
    log(
      game.exists
        ? `${slug.padEnd(11)} ${chips(game.data.ticketPrice)} price, ${game.data.feeBps / 100}% fee`
        : `${slug.padEnd(11)} not open: run \`bun run admin game ${slug} --price <chips>\``,
    );
  }
  const [dealerAddress] = await findDealerPda({ programAddress: PROGRAM_ADDRESS });
  const dealer = await client.solucky.accounts.dealer.fetchMaybe(dealerAddress);
  if (!dealer.exists) {
    log('dealer      none: poker and blackjack need one, run `bun run admin dealer <address>`');
    return;
  }
  const { value: dealerBalance } = await client.rpc.getBalance(dealer.data.key).send();
  log(`dealer      ${dealer.data.key} (◎${lamportsToSol(dealerBalance)})`);
}

async function init() {
  if (!args.treasury) throw new Error('--treasury is required');
  const signature = await initialize(client, {
    treasury: address(args.treasury),
    maxNumber: integer(args['max-number'], 'max-number') ?? MAX_NUMBER,
    ticketPrice: BigInt(integer(args.price, 'price') ?? 100),
    feeBps: integer(args['fee-bps'], 'fee-bps') ?? 500,
  });
  log(`Initialized: ${signature.context.signature}`);
  log('The cashier fronts the rent of every account a game opens: run `bun run admin fund-cashier <SOL>`');
}

async function set() {
  if (args.pause && args.resume) throw new Error('Use either --pause or --resume');
  const result = await client.solucky.instructions
    .updateConfig({
      authority: client.payer,
      authorityArg: args.authority ? address(args.authority) : null,
      treasury: args.treasury ? address(args.treasury) : null,
      maxNumber: integer(args['max-number'], 'max-number') ?? null,
      paused: args.pause ? true : args.resume ? false : null,
    })
    .sendTransaction();
  log(`Updated: ${result.context.signature}`);
}

async function game() {
  const slug = positionals[1] ?? '';
  const kind = Object.hasOwn(TABLE_GAMES, slug) ? TABLE_GAMES[slug as keyof typeof TABLE_GAMES] : gameFromSlug(slug);
  if (kind === null) throw new Error(`Name a game: ${[...GAME_SLUGS, ...Object.keys(TABLE_GAMES)].join(', ')}`);
  const current = await client.solucky.accounts.game.fetchMaybe(await gamePda(kind));
  const price = integer(args.price, 'price');
  const ticketPrice = price !== undefined ? BigInt(price) : current.exists ? current.data.ticketPrice : null;
  const feeBps = integer(args['fee-bps'], 'fee-bps') ?? (current.exists ? current.data.feeBps : 500);
  if (ticketPrice === null) throw new Error('--price is required to open a game');
  const result = await client.solucky.instructions
    .setGame({ authority: client.payer, kind, ticketPrice, feeBps })
    .sendTransaction();
  log(`Updated ${slug}: ${result.context.signature}`);
}

async function dealer() {
  if (!positionals[1]) throw new Error('Name the dealer: bun run admin dealer <address>');
  const result = await client.solucky.instructions
    .setDealer({ authority: client.payer, key: address(positionals[1]) })
    .sendTransaction();
  log(`Dealer set: ${result.context.signature}`);
}

async function chests() {
  const ids = positionals.slice(1).map((id) => integer(id, 'chest'));
  if (ids.some((id) => id === undefined || id >= CHESTS.length))
    throw new Error(`Name chests from 0 to ${CHESTS.length - 1}`);
  const mask = ids.reduce((bits: number, id) => bits | (1 << id!), 0);
  const config = { programAddress: PROGRAM_ADDRESS };
  // A cashier opened with seven chests holds them in a byte: widened first, in the same transaction.
  const { value } = await client.rpc.getAccountInfo(cashierAddress, { encoding: 'base64' }).send();
  const narrow = value !== null && Buffer.from(value.data[0], 'base64').length < getCashierSize();
  const result = await client.sendTransaction([
    ...(narrow ? [await getWidenCashierInstructionAsync({ authority: client.payer }, config)] : []),
    await getSetCashierInstructionAsync({ authority: client.payer, chests: mask }, config),
  ]);
  log(`Chests on sale: ${ids.join(', ') || 'none'}${narrow ? ' (cashier widened)' : ''}: ${result.context.signature}`);
}

async function fundCashier() {
  if (!positionals[1]) throw new Error('Use: bun run admin fund-cashier <SOL>');
  const amount = solToLamports(positionals[1]);
  const result = await client.sendTransaction([
    getTransferSolInstruction({ source: client.payer, destination: cashierAddress, amount }),
  ]);
  log(`Sent the cashier ◎${positionals[1]}: ${result.context.signature}`);
}

async function withdraw() {
  if (!positionals[1]) throw new Error('Use: bun run admin withdraw <SOL>');
  const lamports = solToLamports(positionals[1]);
  const { surplus: spare } = await surplus();
  if (lamports > spare) throw new Error(`The cashier can spare ◎${lamportsToSol(spare > 0n ? spare : 0n)} at most`);
  const config = await client.solucky.accounts.config.fetch(configAddress);
  const result = await client.solucky.instructions
    .withdrawCashier({ authority: client.payer, treasury: config.data.treasury, lamports })
    .sendTransaction();
  log(`Withdrew ◎${positionals[1]} to the treasury: ${result.context.signature}`);
}

async function buy() {
  const chest = CHESTS.find((c) => String(c.chips) === positionals[1]);
  if (!chest) throw new Error(`Use: bun run admin buy <${CHESTS.map((c) => c.chips).join('|')}>`);
  // At most 1% over the price read now, should it move before the purchase lands.
  const maxLamports = (chestLamports(chest, await solPrice()) * 101n) / 100n;
  const result = await client.solucky.instructions
    .buyChips({ owner: client.payer, chest: chest.id, maxLamports })
    .sendTransaction();
  log(`Bought ${chips(chest.chips)} (${chips(chest.bonus)} of them bonus): ${result.context.signature}`);
}

async function fund() {
  const kind = gameFromSlug(positionals[1] ?? '');
  const amount = integer(positionals[2], 'chips');
  if (kind === null || !amount) throw new Error(`Use: bun run admin fund <${GAME_SLUGS.join('|')}> <chips>`);
  const [purse] = await findPursePda({ owner: client.payer.address }, { programAddress: PROGRAM_ADDRESS });
  const result = await client.solucky.instructions
    .fundPot({ funder: client.payer, purse, game: await gamePda(kind), amount: BigInt(amount) })
    .sendTransaction();
  log(`Funded ${positionals[1]} with ${chips(BigInt(amount))}: ${result.context.signature}`);
}

/** What the bank can give up and still hold its bets: it keeps ten times what it holds (`BANK_RISK_BPS`). */
function bankSpare({ chips: total, held }: { chips: bigint; held: bigint }): bigint {
  const keep = (held * 10_000n + BigInt(BANK_RISK_BPS) - 1n) / BigInt(BANK_RISK_BPS);
  return total > keep ? total - keep : 0n;
}

async function bankWithdraw() {
  const amount = integer(positionals[1], 'chips');
  if (!amount) throw new Error('Use: bun run admin bank-withdraw <chips>');
  const bank = await fetchMaybeBank(client.rpc, bankAddress);
  const spare = bank.exists ? bankSpare(bank.data) : 0n;
  if (BigInt(amount) > spare) throw new Error(`The bank can spare ${chips(spare)} at most`);
  const result = await client.solucky.instructions
    .withdrawBank({
      authority: client.payer,
      purse: (await findPursePda({ owner: client.payer.address }, { programAddress: PROGRAM_ADDRESS }))[0],
      amount: BigInt(amount),
    })
    .sendTransaction();
  log(`Took ${chips(BigInt(amount))} from the roulette's bank: ${result.context.signature}`);
}

async function bank() {
  const amount = integer(positionals[1], 'chips');
  if (!amount) throw new Error('Use: bun run admin bank <chips>');
  const [purse] = await findPursePda({ owner: client.payer.address }, { programAddress: PROGRAM_ADDRESS });
  const result = await client.solucky.instructions
    .fundBank({ funder: client.payer, purse, amount: BigInt(amount) })
    .sendTransaction();
  log(`Funded the roulette's bank with ${chips(BigInt(amount))}: ${result.context.signature}`);
}

const commands: Record<string, () => Promise<void>> = {
  status,
  init,
  set,
  game,
  dealer,
  chests,
  'fund-cashier': fundCashier,
  withdraw,
  buy,
  fund,
  bank,
  'bank-withdraw': bankWithdraw,
};
const run = commands[command];
if (!run) {
  console.error(`Unknown command "${command}". Use ${Object.keys(commands).join(', ')}.`);
  process.exit(1);
}
try {
  await run();
  if (command !== 'status') await status();
} catch (error) {
  console.error(`Error: ${describeError(error)}`);
  process.exit(1);
}
