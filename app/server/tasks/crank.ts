import { address, createClient, createKeyPairSignerFromBytes, type MicroLamports } from '@solana/kit';
import { solanaRpc } from '@solana/kit-plugin-rpc';
import { payer } from '@solana/kit-plugin-signer';
import {
  closeTickets,
  GameKind,
  type GameResult,
  msUntilClose,
  openRoulette,
  type Paid,
  periodOf,
  pruneRounds,
  refreshSolPrice,
  type Round,
  settleRounds,
  settleMatches,
  settleBlackjackTables,
  settlePokerTables,
  settleTables,
  SOLUCKY_PROGRAM_ADDRESS,
  soluckyProgram,
} from '@solucky/client';

import { announceWin, recordResults } from '../utils/durable';
import { notifyDraw } from '../utils/notify';
import { serverRpcUrl } from '../utils/rpc';

/** How long one run keeps settling: Cloudflare starts the next one a minute later. */
const RUN_MS = 50_000;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * The site's own crank, run every minute (`scheduledTasks` in nuxt.config.ts,
 * a Cron Trigger in wrangler.jsonc): for about 50 seconds it settles the
 * finished lottery rounds and checks new Guess guesses, every 3 seconds while
 * something is due and otherwise every 10, or right after the minute turns
 * if that comes sooner, so a roulette round is drawn seconds after it ends.
 * It opens each minute's roulette round nobody bet on, so every minute spins.
 * It notifies the players who follow a drawn game, and once a run prunes the
 * roulette rounds settled over an hour ago; deals and closes the baccarat
 * tables; keeps Pyth's SOL/USD price fresh with `NUXT_PYTH_API_KEY`. It signs with
 * `NUXT_CRANK_KEYPAIR` (a secret: the byte array of a lightly funded key
 * that only pays network fees), and does nothing without it.
 */
export default defineTask({
  meta: { name: 'crank', description: 'Settle finished rounds and check new guesses' },
  async run() {
    const config = useRuntimeConfig();
    if (!config.crankKeypair) return { result: 'off: no NUXT_CRANK_KEYPAIR' };

    // Nuxt parses a JSON array in an environment variable into an array.
    const key: unknown = config.crankKeypair;
    const bytes = (Array.isArray(key) ? key : JSON.parse(String(key))) as number[];
    const signer = await createKeyPairSignerFromBytes(new Uint8Array(bytes));
    const { public: site } = config;
    const priorityFee = BigInt(config.crankPriorityFee || 0);
    const programAddress = site.programId ? address(site.programId) : SOLUCKY_PROGRAM_ADDRESS;
    const client = createClient()
      .use(payer(signer))
      .use(
        solanaRpc({
          rpcUrl: serverRpcUrl(config),
          transactionConfig: {
            version: 0,
            ...(priorityFee > BigInt(0) && { microLamportsPerComputeUnit: priorityFee as MicroLamports }),
          },
        }),
      )
      .use(soluckyProgram({ programAddress }));

    const log = (message: string) => console.log(`crank: ${message}`);
    const onDraw = async ({ kind, period, drawnNumber, winningNumber, payout }: Round) => {
      const sent = await notifyDraw({ kind: kind as GameKind, period, drawnNumber, winningNumber, payout });
      if (sent) log(`notifications ${JSON.stringify(sent)}`);
    };

    const failed = (what: string) => (error: unknown) => {
      log(`${what} failed: ${error instanceof Error ? error.message : String(error)}`);
      return 0;
    };
    // Everyone on the site hears who won (a live toast).
    const onPaid = async ({ kind, period, owner, number, payout }: Paid) => {
      await announceWin({ kind, period, owner, number, payout: String(payout) }).catch(failed('win toast'));
    };
    // The finished games each pass sees, for the leaderboard: sent after the tables, and at the end.
    const results: GameResult[] = [];
    const onResult = (result: GameResult) => results.push(result);
    const sendResults = () => recordResults(results.splice(0)).catch(failed('leaderboard'));
    // Every minute spins, bets or not: the minute's round opens as soon as it
    // starts (on the cluster's clock, so a lagging one is tried again next pass).
    let opened = 0;
    const openMinute = async () => {
      if (opened >= periodOf(GameKind.Roulette)) return;
      opened = await openRoulette(client, { programAddress, log }).catch(failed('opening the roulette'));
    };
    await openMinute();
    // Pyth leaves Devnet's SOL/USD price stale for minutes, and the cashier
    // only trades at a fresh one: post Pyth's latest when it gets old.
    if (config.pythApiKey) await refreshSolPrice(client, { apiKey: config.pythApiKey, log }).catch(failed('price'));
    await pruneRounds(client, { programAddress, log }).catch(failed('pruning'));
    // Settled rounds' tickets: their rent goes back to the cashier, which paid it.
    await closeTickets(client, { programAddress, log }).catch(failed('closing tickets'));
    // Baccarat, once a run: a backup for the players' pages, which deal their own tables.
    await settleTables(client, { programAddress, log, onResult }).catch(failed('baccarat'));
    // Queens too: its players' pages deal, claim and pay their own matches.
    await settleMatches(client, { programAddress, log, onResult }).catch(failed('queens'));
    // Poker: its places are reported by the dealer (server/utils/pokerRoom.ts); this refunds and closes.
    await settlePokerTables(client, { programAddress, log, onResult }).catch(failed('poker'));
    // Blackjack, the same: the dealer reports the side that won (server/utils/blackjackRoom.ts).
    await settleBlackjackTables(client, { programAddress, log, onResult }).catch(failed('blackjack'));
    await sendResults();

    const deadline = Date.now() + RUN_MS;
    let passes = 0;
    while (Date.now() < deadline) {
      await openMinute();
      const due = await settleRounds(client, { programAddress, log, onDraw, onPaid, onResult }).catch(failed('pass'));
      passes++;
      // The next minute's turn, plus a second for the cluster's clock to pass it.
      const turn = msUntilClose(GameKind.Roulette, periodOf(GameKind.Roulette)) + 1_000;
      await sleep(due > 0 ? 3_000 : Math.min(10_000, turn));
    }
    await sendResults();
    return { result: `${passes} passes as ${signer.address}` };
  },
});
