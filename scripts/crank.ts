/**
 * Opens the minute's roulette round if nobody bet yet (every minute spins),
 * settles finished lottery rounds (close → draw → pay the winner's purse),
 * checks new Guess guesses (seal → draw → pay a winner), closes the settled
 * rounds' tickets and prunes the roulette rounds settled over an hour ago;
 * deals and closes the baccarat tables, and backs up the other tables and
 * matches.
 *
 *   bun run crank            settle everything due, then exit (for cron)
 *   bun run crank --watch    keep running, checking every --interval seconds
 */
import { parseArgs } from 'node:util';

import { createSoluckyClient, log, PROGRAM_ADDRESS, RPC_ORIGIN } from './lib';
import {
  closeTickets,
  openRoulette,
  pruneRounds,
  settleBlackjackTables,
  settleMatches,
  settlePokerTables,
  settleRounds,
  settleTables,
} from './settle';

const { values: args } = parseArgs({
  options: {
    watch: { type: 'boolean', default: false },
    interval: { type: 'string', default: '30' },
    timeout: { type: 'string', default: '600' },
  },
});

const client = await createSoluckyClient();
const interval = Number(args.interval) * 1000;
const deadline = Date.now() + Number(args.timeout) * 1000;
log(`crank on ${RPC_ORIGIN} for ${PROGRAM_ADDRESS} as ${client.payer.address}`);

for (;;) {
  // Every minute spins, bets or not.
  await openRoulette(client).catch((error: unknown) => log(`opening the roulette failed: ${String(error)}`));
  await pruneRounds(client).catch((error: unknown) => log(`pruning failed: ${String(error)}`));
  await settleTables(client).catch((error: unknown) => log(`baccarat failed: ${String(error)}`));
  await settleMatches(client).catch((error: unknown) => log(`queens failed: ${String(error)}`));
  await settlePokerTables(client).catch((error: unknown) => log(`poker failed: ${String(error)}`));
  await settleBlackjackTables(client).catch((error: unknown) => log(`blackjack failed: ${String(error)}`));
  // A pass the RPC refuses (a rate limit, a timeout) is tried again after the
  // interval, like the site's crank does, rather than hammering the endpoint.
  const pending = await settleRounds(client).catch((error: unknown) => {
    log(`pass failed: ${error instanceof Error ? error.message : String(error)}`);
    return null;
  });
  await closeTickets(client).catch((error: unknown) => log(`closing tickets failed: ${String(error)}`));
  if (!args.watch && (pending === 0 || Date.now() > deadline)) {
    log(pending === 0 ? 'every finished round is settled' : 'rounds still pending, giving up');
    process.exit(pending === 0 ? 0 : 1);
  }
  // Each pass moves a round one step; the draw needs ~8 slots after the close,
  // so a guess is checked a few seconds after it is bought.
  await Bun.sleep(pending === null || (args.watch && pending === 0) ? interval : 3_000);
}
