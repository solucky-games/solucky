import { address, createClient, createKeyPairSignerFromBytes, type MicroLamports } from '@solana/kit';
import { solanaRpc } from '@solana/kit-plugin-rpc';
import { payer } from '@solana/kit-plugin-signer';
import {
  GameKind,
  msUntilClose,
  periodOf,
  pruneRounds,
  type Round,
  rpcEndpoint,
  settleRounds,
  SOLUCKY_PROGRAM_ADDRESS,
  soluckyProgram,
} from '@solucky/client';

import { notifyDraw } from '../utils/notify';
import { CLUSTER_RPC } from '../utils/rpc';

/** How long one run keeps settling: Cloudflare starts the next one a minute later. */
const RUN_MS = 50_000;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * The site's own crank, run every minute (`scheduledTasks` in nuxt.config.ts,
 * a Cron Trigger in wrangler.jsonc): for about 50 seconds it settles the
 * finished lottery rounds and checks new Guess guesses, every 3 seconds while
 * something is due and otherwise every 10, or right after the minute turns
 * if that comes sooner, so a roulette round is drawn seconds after it ends.
 * It notifies the players who follow a drawn game, and once a run prunes the
 * roulette rounds settled over an hour ago. It signs with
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
    // A provider's URL with its token stays on the server; the site's own
    // public endpoint and the cluster's are the fallbacks.
    const endpoint = config.rpcUpstream
      ? { rpcUrl: config.rpcUpstream }
      : site.rpcUrl
        ? rpcEndpoint({ url: site.rpcUrl, wsUrl: site.rpcWsUrl, token: site.rpcToken, tokenIn: 'path' })
        : { rpcUrl: CLUSTER_RPC[site.cluster] ?? CLUSTER_RPC.devnet! };
    const priorityFee = BigInt(config.crankPriorityFee || 0);
    const programAddress = site.programId ? address(site.programId) : SOLUCKY_PROGRAM_ADDRESS;
    const client = createClient()
      .use(payer(signer))
      .use(
        solanaRpc({
          rpcUrl: endpoint.rpcUrl,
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
    await pruneRounds(client, { programAddress, log }).catch(failed('pruning'));

    const deadline = Date.now() + RUN_MS;
    let passes = 0;
    while (Date.now() < deadline) {
      const due = await settleRounds(client, { programAddress, log, onDraw }).catch(failed('pass'));
      passes++;
      // The next minute's turn, plus a second for the cluster's clock to pass it.
      const turn = msUntilClose(GameKind.Roulette, periodOf(GameKind.Roulette)) + 1_000;
      await sleep(due > 0 ? 3_000 : Math.min(10_000, turn));
    }
    return { result: `${passes} passes as ${signer.address}` };
  },
});
