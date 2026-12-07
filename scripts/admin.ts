/**
 * Operator commands for the program's config, its eight games and the dealer.
 *
 *   bun run admin status
 *   bun run admin init --treasury <address> [--price 0.1] [--fee-bps 500] [--max-number <n>]
 *   bun run admin set [--max-number <n>] [--treasury <address>] [--authority <address>] [--pause | --resume]
 *   bun run admin game <daily|hourly|guess|roulette|baccarat|queens|poker|blackjack> [--price <SOL>] [--fee-bps <n>]
 *   bun run admin dealer <address>
 *   bun run admin fund <daily|hourly|guess|roulette> <SOL>
 *
 * `init` must be signed by the program's upgrade authority; it opens the
 * eight games at the same price, with --fee-bps for all but blackjack and
 * baccarat (10%), and numbers from 0 to --max-number
 * (default: SOLUCKY_MAX_NUMBER; the roulette's wheel is always 0 to 99).
 * `game` opens a game, or changes its price or fee for the rounds it opens
 * next. The roulette's weekly pot gets what the fee leaves of half of each round's bets.
 * Baccarat's price is its tables' minimum stake; a change applies to the
 * tables opened next. Queens' price is its entry (its matches stake 1, 5 or
 * 20 times that); a change applies to the matches opened next. Poker's price
 * is its tables' lowest buy-in. `dealer` names the key the site's server
 * signs with to start poker tables and report their places. `fund` sends SOL
 * from the signer to a game's carry: the roulette's weekly pot, or what joins
 * the next draw of the others. Anyone can fund; a plain transfer to the game's
 * address would not count.
 */
import { parseArgs } from 'node:util';

import { address } from '@solana/kit';
import { fetchSysvarClock } from '@solana/sysvars';
import {
  BACCARAT,
  BLACKJACK,
  POKER,
  QUEENS,
  describeError,
  findConfigPda,
  findDealerPda,
  findRoundPda,
  GAME_SLUGS,
  gameFromSlug,
  isLottery,
  LAMPORTS_PER_SOL,
  lamportsToSol,
  periodOf,
  RoundStatus,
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
const command = positionals[0] ?? 'status';

/** The games played at tables or in matches, by the name `game` takes. */
const TABLE_GAMES = { baccarat: BACCARAT, queens: QUEENS, poker: POKER, blackjack: BLACKJACK } as const;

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

  // The round on sale by the cluster's clock, which can drift from this machine's.
  const now = Number((await fetchSysvarClock(client.rpc, { commitment: 'confirmed' })).unixTimestamp) * 1000;
  for (const kind of GAMES) {
    const game = await client.solucky.accounts.game.fetchMaybe(await gamePda(kind));
    if (!game.exists) {
      log(`${GAME_SLUGS[kind].padEnd(11)} not open: run \`bun run admin game ${GAME_SLUGS[kind]} --price <SOL>\``);
      continue;
    }
    const g = game.data;
    const period = isLottery(kind) ? periodOf(kind, now) : g.currentRound;
    const [roundAddress] = await findRoundPda({ kind, period }, { programAddress: PROGRAM_ADDRESS });
    const round = await client.solucky.accounts.round.fetchMaybe(roundAddress);
    const label = roundLabel({ kind, period });
    log(
      `${GAME_SLUGS[kind].padEnd(11)} ◎${lamportsToSol(g.ticketPrice)} a ticket, ${g.feeBps / 100}% fee, ` +
        `◎${lamportsToSol(g.carry)} carried over; ` +
        (round.exists
          ? `${label}: ${round.data.ticketCount} tickets, ◎${lamportsToSol(round.data.pot)} pot, ${RoundStatus[round.data.status]}`
          : `${label}: no tickets yet`),
    );
  }
  for (const [slug, kind] of Object.entries(TABLE_GAMES)) {
    const game = await client.solucky.accounts.game.fetchMaybe(await gamePda(kind));
    log(
      game.exists
        ? `${slug.padEnd(11)} ◎${lamportsToSol(game.data.ticketPrice)} price, ${game.data.feeBps / 100}% fee`
        : `${slug.padEnd(11)} not open: run \`bun run admin game ${slug} --price <SOL>\``,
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
  const treasury = address(args.treasury);
  const { value: treasuryBalance } = await client.rpc.getBalance(treasury).send();
  if (treasuryBalance === 0n) {
    log('Warning: the treasury has no SOL. Fund it with at least ◎0.001 so it can receive small fees.');
  }
  const signature = await initialize(client, {
    treasury,
    maxNumber: integer(args['max-number'], 'max-number') ?? MAX_NUMBER,
    ticketPrice: solToLamports(args.price ?? '0.1'),
    feeBps: integer(args['fee-bps'], 'fee-bps') ?? 500,
  });
  log(`Initialized: ${signature.context.signature}`);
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
  const ticketPrice = args.price ? solToLamports(args.price) : current.exists ? current.data.ticketPrice : null;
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

async function fund() {
  const kind = gameFromSlug(positionals[1] ?? '');
  if (kind === null || !positionals[2]) throw new Error(`Use: bun run admin fund <${GAME_SLUGS.join('|')}> <SOL>`);
  const result = await client.solucky.instructions
    .fundPot({ funder: client.payer, game: await gamePda(kind), amount: solToLamports(positionals[2]) })
    .sendTransaction();
  log(`Funded ${positionals[1]} with ◎${positionals[2]}: ${result.context.signature}`);
}

const commands: Record<string, () => Promise<void>> = { status, init, set, game, dealer, fund };
const run = commands[command];
if (!run) {
  console.error(`Unknown command "${command}". Use status, init, set, game, dealer or fund.`);
  process.exit(1);
}
try {
  await run();
  if (command !== 'status') await status();
} catch (error) {
  console.error(`Error: ${describeError(error)}`);
  process.exit(1);
}
