/**
 * Shared setup for the operator scripts: an RPC client signed by a local
 * keypair, with the S☉Lucky program plugin installed.
 *
 * Environment:
 *   SOLANA_RPC_URL       RPC endpoint (default: devnet); the scripts print only its origin,
 *                        since some providers (Helius) take their key in the query
 *   SOLANA_WS_URL        its WebSocket endpoint (default: SOLANA_RPC_URL with ws(s)://)
 *   SOLANA_AUTH_TOKEN    the provider's auth token (QuickNode): sent as an `x-token` header,
 *                        and as the last path segment of the WebSocket URL
 *   SOLANA_KEYPAIR       path to a keypair JSON file (default: ~/.config/solana/id.json)
 *   SOLANA_KEYPAIR_JSON  the keypair's byte array itself, for CI secrets; wins over the file
 *   SOLUCKY_PROGRAM_ID   program address (default: the address in the IDL); ignored on a local
 *                        Surfpool, which runs target/deploy's build at the address in its code
 *   SOLUCKY_MAX_NUMBER   highest ticket number in every game, for `admin init` and `localnet`
 *                        (default: 21000000)
 *   SOLANA_PRIORITY_FEE  priority fee in micro-lamports per compute unit (default: none); set
 *                        it on mainnet so transactions land when the cluster is busy
 *   SOLUCKY_APP_URL      the site, and SOLUCKY_PUSH_SECRET its push secret: the crank reports
 *                        each draw there for the draw notifications (`bun run vapid`)
 *
 * Bun reads a `.env` file in the working directory; see `.env.example`.
 */
import { homedir } from 'node:os';
import { join } from 'node:path';

import {
  address,
  type Address,
  createClient,
  createKeyPairSignerFromBytes,
  getAddressEncoder,
  getProgramDerivedAddress,
  type KeyPairSigner,
  type MicroLamports,
  type TransactionSigner,
} from '@solana/kit';
import { solanaRpc } from '@solana/kit-plugin-rpc';
import { payer } from '@solana/kit-plugin-signer';
import {
  BACCARAT,
  BLACKJACK,
  DEFAULT_CHESTS,
  MIN_TICKET_PRICE,
  POKER,
  QUEENS,
  findGamePda,
  GameKind,
  type Round,
  roundLabel,
  rpcEndpoint,
  SOLUCKY_PROGRAM_ADDRESS,
  soluckyProgram,
} from '@solucky/client';

export const RPC_URL = process.env.SOLANA_RPC_URL || 'https://api.devnet.solana.com';
/** `RPC_URL` for logs and alerts: no path or query, where a provider's key may be. */
export const RPC_ORIGIN = new URL(RPC_URL).origin;
/** Whether `RPC_URL` is a local Surfpool. */
export const LOCAL_RPC = /^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?\/?$/.test(RPC_URL);
/** How to reach the endpoint: the token travels in a header, never in `RPC_URL`. */
export const RPC_ENDPOINT = rpcEndpoint({
  url: RPC_URL,
  wsUrl: process.env.SOLANA_WS_URL,
  token: process.env.SOLANA_AUTH_TOKEN,
  tokenIn: 'header',
});
/** `createSolanaRpc` settings for `RPC_URL`. */
export const RPC_CONFIG = RPC_ENDPOINT.headers ? { headers: RPC_ENDPOINT.headers } : undefined;
export const PROGRAM_ADDRESS =
  process.env.SOLUCKY_PROGRAM_ID && !LOCAL_RPC ? address(process.env.SOLUCKY_PROGRAM_ID) : SOLUCKY_PROGRAM_ADDRESS;

export const MAX_NUMBER = Number(process.env.SOLUCKY_MAX_NUMBER || 21_000_000);
if (!Number.isSafeInteger(MAX_NUMBER) || MAX_NUMBER <= 0 || MAX_NUMBER > 0xffff_ffff) {
  throw new Error(`Invalid SOLUCKY_MAX_NUMBER: ${process.env.SOLUCKY_MAX_NUMBER}`);
}

/** Priority fee for every transaction, in micro-lamports per compute unit. */
export const PRIORITY_FEE = BigInt(process.env.SOLANA_PRIORITY_FEE || 0);

export const GAMES = [GameKind.Daily, GameKind.Hourly, GameKind.Guess, GameKind.Roulette] as const;

export { roundLabel };

export function gamePda(kind: number) {
  return findGamePda({ kind }, { programAddress: PROGRAM_ADDRESS }).then(([address]) => address);
}

export async function loadSigner(): Promise<KeyPairSigner> {
  const inline = process.env.SOLANA_KEYPAIR_JSON;
  const path = (process.env.SOLANA_KEYPAIR || '~/.config/solana/id.json').replace(/^~(?=\/)/, homedir());
  const json =
    inline ||
    (await Bun.file(path)
      .text()
      .catch(() => ''));
  if (!json) {
    throw new Error(`No keypair: set SOLANA_KEYPAIR_JSON or put one at ${join(path)}`);
  }
  return createKeyPairSignerFromBytes(new Uint8Array(JSON.parse(json) as number[]));
}

/** A client that signs and pays with `signer`. */
export function clientFor(signer: TransactionSigner) {
  return (
    createClient()
      .use(payer(signer))
      // Version 0 transactions work on every cluster and RPC provider.
      .use(
        solanaRpc({
          rpcUrl: RPC_URL,
          rpcConfig: RPC_CONFIG,
          rpcSubscriptionsUrl: RPC_ENDPOINT.rpcSubscriptionsUrl,
          transactionConfig: {
            version: 0,
            ...(PRIORITY_FEE > 0n && { microLamportsPerComputeUnit: PRIORITY_FEE as MicroLamports }),
          },
        }),
      )
      .use(soluckyProgram({ programAddress: PROGRAM_ADDRESS }))
  );
}

/** A client that signs with the operator keypair (see the environment above). */
export async function createSoluckyClient() {
  return clientFor(await loadSigner());
}

export type SoluckyClient = ReturnType<typeof clientFor>;

/** The roulette's house edge, its game's fee: a number pays 98 times the stake. */
export const ROULETTE_EDGE_BPS = 200;

const BPF_LOADER_UPGRADEABLE = address('BPFLoaderUpgradeab1e11111111111111111111111');

/**
 * Creates the config, opens the cashier with its usual chests, and opens the
 * games at one price in chips (a ticket, baccarat's minimum entry, Queens'
 * entry, poker's lowest buy-in, blackjack's entry) and fee, the roulette's
 * minimum stake at the lowest price and its house edge at 2%, in one
 * transaction. The roulette takes bets once its bank is funded (`fund_bank`). The client's payer
 * must be the program's upgrade authority.
 */
export async function initialize(
  client: SoluckyClient,
  setup: { treasury: Address; maxNumber: number; ticketPrice: bigint; feeBps: number },
) {
  const [programData] = await getProgramDerivedAddress({
    programAddress: BPF_LOADER_UPGRADEABLE,
    seeds: [getAddressEncoder().encode(PROGRAM_ADDRESS)],
  });
  const ix = client.solucky.instructions;
  return client.sendTransaction([
    await ix.initialize({
      authority: client.payer,
      treasury: setup.treasury,
      // The program itself, not the address in the IDL: SOLUCKY_PROGRAM_ID may name another deployment.
      program: PROGRAM_ADDRESS,
      programData,
      maxNumber: setup.maxNumber,
    }),
    await ix.setCashier({ authority: client.payer, chests: DEFAULT_CHESTS }),
    ...(await Promise.all(
      [...GAMES, QUEENS, POKER].map((kind) =>
        ix.setGame({
          authority: client.payer,
          kind,
          ticketPrice: kind === GameKind.Roulette ? MIN_TICKET_PRICE : setup.ticketPrice,
          feeBps: kind === GameKind.Roulette ? ROULETTE_EDGE_BPS : setup.feeBps,
        }),
      ),
    )),
    // Blackjack's and baccarat's house takes a tenth of a table's pot, whatever the other games' fee.
    await ix.setGame({ authority: client.payer, kind: BLACKJACK, ticketPrice: setup.ticketPrice, feeBps: 1_000 }),
    await ix.setGame({ authority: client.payer, kind: BACCARAT, ticketPrice: setup.ticketPrice, feeBps: 1_000 }),
  ]);
}

export function log(message: string): void {
  console.log(`${new Date().toISOString()}  ${message}`);
}

/**
 * Tells the app a round was won, so it notifies the players who follow the
 * game (app/server/api/push/draw.post.ts). Needs SOLUCKY_APP_URL and
 * SOLUCKY_PUSH_SECRET; without them, or if the app does not answer, the
 * draw goes on without notifications. The roulette draws every minute, and
 * nobody can follow it.
 */
export async function reportDraw(round: Round): Promise<void> {
  const app = process.env.SOLUCKY_APP_URL;
  const secret = process.env.SOLUCKY_PUSH_SECRET;
  if (!app || !secret || round.kind === GameKind.Roulette) return;
  const { kind, period, drawnNumber, winningNumber, payout } = round;
  try {
    const response = await fetch(`${app.replace(/\/$/, '')}/api/push/draw`, {
      method: 'POST',
      headers: { authorization: `Bearer ${secret}`, 'content-type': 'application/json' },
      body: JSON.stringify({ kind, period, drawnNumber, winningNumber, payout: String(payout) }),
      signal: AbortSignal.timeout(30_000),
    });
    const result = response.ok ? JSON.stringify(await response.json()) : `HTTP ${response.status}`;
    log(`${roundLabel(round)}: notifications ${result}`);
  } catch (error) {
    log(`${roundLabel(round)}: notifications failed, ${error instanceof Error ? error.message : error}`);
  }
}
