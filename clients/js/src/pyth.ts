import {
  type AccountMeta,
  type AccountSignerMeta,
  AccountRole,
  address,
  type Address,
  addEncoderSizePrefix,
  fetchEncodedAccount,
  type GetAccountInfoApi,
  type GetMinimumBalanceForRentExemptionApi,
  generateKeyPairSigner,
  getAddressEncoder,
  getArrayEncoder,
  getBase64Encoder,
  getBytesEncoder,
  getProgramDerivedAddress,
  getStructEncoder,
  getU16Encoder,
  getU32Encoder,
  getU64Encoder,
  getU8Encoder,
  type Instruction,
  type ReadonlyUint8Array,
  type Rpc,
  type TransactionSigner,
} from '@solana/kit';
import { fetchSysvarClock } from '@solana/sysvars';

import { PYTH_RECEIVER, readSolPrice, SOL_USD_FEED_ID, SOL_USD_PRICE } from './chips';

/** Pyth's push oracle, which writes the sponsored price accounts such as `SOL_USD_PRICE` (shard 0). */
export const PYTH_PUSH_ORACLE = address('pythWSnswVUd12oZpeFP8e9CVaEqJg25g1Vtc2biRsT');
/** The Wormhole receiver that verifies Pyth's updates on Solana. */
export const PYTH_WORMHOLE = address('HDwcJBJXjL9FpJ7UBsYBtaDjsBUhuLCUYoz3zr8SWWaQ');
/** Pyth's price service. Every call needs a Pyth API key (Pyth Terminal). */
export const HERMES_URL = 'https://hermes.pyth.network';

const SYSTEM_PROGRAM = address('11111111111111111111111111111111');
/** An encoded VAA account's header, before the VAA's bytes. */
const VAA_START = 46;
/** The VAA bytes the first transaction writes, with the account's creation: room to spare without a lookup table. */
const FIRST_WRITE = 600;

/** One feed's update from Hermes: the VAA signing a Merkle root, the feed's message and its proof. */
export type PriceUpdate = { vaa: ReadonlyUint8Array; message: ReadonlyUint8Array; proof: ReadonlyUint8Array[] };

/** Hermes's accumulator update (`PNAU`, Wormhole Merkle) for one feed. */
export function parsePriceUpdate(data: ReadonlyUint8Array): PriceUpdate {
  const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
  if (view.getUint32(0) !== 0x504e4155 || data[4] !== 1) throw new Error('Not a Pyth accumulator update');
  // Past the version, the trailing header and the proof type.
  let at = 7 + data[6]! + 1;
  const vaa = data.slice(at + 2, (at += 2 + view.getUint16(at)));
  if (data[at] !== 1) throw new Error(`Expected one price update, got ${data[at]}`);
  at += 1;
  const message = data.slice(at + 2, (at += 2 + view.getUint16(at)));
  const proof = Array.from({ length: data[at]! }, (_, i) => data.slice(at + 1 + 20 * i, at + 21 + 20 * i));
  if ((at += 1 + 20 * proof.length) !== data.length) throw new Error('Trailing bytes after the price update');
  return { vaa, message, proof };
}

/** An Anchor instruction's data: `sha256("global:<name>")[..8]`, then its arguments. */
async function anchorData(name: string, args: ReadonlyUint8Array = new Uint8Array()): Promise<Uint8Array> {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`global:${name}`));
  return Uint8Array.from([...new Uint8Array(hash, 0, 8), ...args]);
}

const bytes = addEncoderSizePrefix(getBytesEncoder(), getU32Encoder());
const writeArgs = getStructEncoder([
  ['index', getU32Encoder()],
  ['data', bytes],
]);
const updateArgs = getStructEncoder([
  ['message', bytes],
  ['proof', getArrayEncoder(getBytesEncoder())],
  ['treasuryId', getU8Encoder()],
  ['shardId', getU16Encoder()],
  ['feedId', getBytesEncoder()],
]);
const createAccountArgs = getStructEncoder([
  ['instruction', getU32Encoder()],
  ['lamports', getU64Encoder()],
  ['space', getU64Encoder()],
  ['owner', getAddressEncoder()],
]);

const pda = async (programAddress: Address, ...seeds: (string | ReadonlyUint8Array)[]) =>
  (await getProgramDerivedAddress({ programAddress, seeds }))[0];

/** The push oracle's account for a feed on shard 0: `SOL_USD_PRICE` for SOL/USD. */
export function priceFeedAddress(feedId: ReadonlyUint8Array) {
  return pda(PYTH_PUSH_ORACLE, new Uint8Array(2), feedId);
}

/**
 * The transactions that post `update` to the feed's account on shard 0, as
 * Pyth's own updater sends them: create the encoded VAA account (`lamports`
 * of rent) and write the VAA, verify it, then update the feed and close the
 * account, its rent back to `payer`. `close` alone recovers the rent should
 * a later step fail.
 */
export async function priceUpdateTransactions(
  payer: TransactionSigner,
  encodedVaa: TransactionSigner,
  { vaa, message, proof }: PriceUpdate,
  { lamports, treasuryId }: { lamports: bigint; treasuryId: number },
): Promise<{ transactions: Instruction[][]; close: Instruction }> {
  const signer = (account: TransactionSigner, role: AccountSignerMeta['role']): AccountSignerMeta => ({
    address: account.address,
    role,
    signer: account,
  });
  const author = signer(payer, AccountRole.READONLY_SIGNER);
  const draft = { address: encodedVaa.address, role: AccountRole.WRITABLE };
  const wormhole = (data: Uint8Array, ...accounts: AccountMeta[]): Instruction => ({
    programAddress: PYTH_WORMHOLE,
    accounts: [author, draft, ...accounts],
    data,
  });
  const write = async (index: number, data: ReadonlyUint8Array) =>
    wormhole(await anchorData('write_encoded_vaa', writeArgs.encode({ index, data })));
  const guardianSet = new Uint8Array(4);
  new DataView(guardianSet.buffer).setUint32(0, new DataView(vaa.buffer, vaa.byteOffset).getUint32(1));
  const feedId = message.slice(1, 33);
  const close: Instruction = {
    ...wormhole(await anchorData('close_encoded_vaa')),
    accounts: [signer(payer, AccountRole.WRITABLE_SIGNER), draft],
  };
  const rest = vaa.slice(FIRST_WRITE);
  return {
    close,
    transactions: [
      [
        {
          programAddress: SYSTEM_PROGRAM,
          accounts: [signer(payer, AccountRole.WRITABLE_SIGNER), signer(encodedVaa, AccountRole.WRITABLE_SIGNER)],
          data: Uint8Array.from(
            createAccountArgs.encode({
              instruction: 0,
              lamports,
              space: VAA_START + vaa.length,
              owner: PYTH_WORMHOLE,
            }),
          ),
        },
        wormhole(await anchorData('init_encoded_vaa')),
        await write(0, vaa.slice(0, FIRST_WRITE)),
      ],
      [
        ...(rest.length ? [await write(FIRST_WRITE, rest)] : []),
        wormhole(await anchorData('verify_encoded_vaa_v1'), {
          address: await pda(PYTH_WORMHOLE, 'GuardianSet', guardianSet),
          role: AccountRole.READONLY,
        }),
      ],
      [
        {
          programAddress: PYTH_PUSH_ORACLE,
          accounts: [
            signer(payer, AccountRole.WRITABLE_SIGNER),
            { address: PYTH_RECEIVER, role: AccountRole.READONLY },
            { address: encodedVaa.address, role: AccountRole.READONLY },
            { address: await pda(PYTH_RECEIVER, 'config'), role: AccountRole.READONLY },
            { address: await pda(PYTH_RECEIVER, 'treasury', Uint8Array.of(treasuryId)), role: AccountRole.WRITABLE },
            { address: await priceFeedAddress(feedId), role: AccountRole.WRITABLE },
            { address: SYSTEM_PROGRAM, role: AccountRole.READONLY },
          ],
          data: await anchorData(
            'update_price_feed',
            updateArgs.encode({ message, proof, treasuryId, shardId: 0, feedId }),
          ),
        },
        close,
      ],
    ],
  };
}

/** A price feed message's publish time, in seconds. */
const publishTimeOf = (message: ReadonlyUint8Array) =>
  new DataView(message.buffer, message.byteOffset).getBigInt64(1 + 32 + 8 + 8 + 4);

export type PriceClient = {
  rpc: Rpc<GetAccountInfoApi & GetMinimumBalanceForRentExemptionApi>;
  payer: TransactionSigner;
  sendTransaction: (instructions: Instruction[]) => Promise<unknown>;
};

/**
 * Posts Pyth's latest SOL/USD price to `SOL_USD_PRICE` when the one there is
 * older than `maxAgeSeconds` by the cluster's clock, since the cashier trades
 * at a price at most `PRICE_MAX_AGE_SECONDS` old and Pyth leaves Devnet's for
 * minutes at a time. Hermes needs a Pyth API key (`apiKey`). The payer
 * fronts the encoded VAA's rent, back at the end, and pays the fees. Returns
 * whether it posted.
 */
export async function refreshSolPrice(
  client: PriceClient,
  {
    apiKey,
    maxAgeSeconds = 45n,
    log = console.log,
  }: { apiKey: string; maxAgeSeconds?: bigint; log?: (message: string) => void },
): Promise<boolean> {
  const [feed, clock] = await Promise.all([
    fetchEncodedAccount(client.rpc, SOL_USD_PRICE),
    fetchSysvarClock(client.rpc, { commitment: 'confirmed' }),
  ]);
  const price = feed.exists ? readSolPrice(feed.data) : null;
  if (price && clock.unixTimestamp - price.publishTime <= maxAgeSeconds) return false;

  const response = await fetch(
    `${HERMES_URL}/v2/updates/price/latest?ids[]=${SOL_USD_FEED_ID}&encoding=base64&parsed=false`,
    { headers: { Authorization: `Bearer ${apiKey}` } },
  );
  if (!response.ok) throw new Error(`Hermes answered ${response.status} ${await response.text()}`);
  const { binary } = (await response.json()) as { binary: { data: string[] } };
  const update = parsePriceUpdate(getBase64Encoder().encode(binary.data[0] ?? ''));
  const publishTime = publishTimeOf(update.message);
  // Pyth's own updater may have posted it already: the oracle only takes newer prices.
  if (price && publishTime <= price.publishTime) return false;

  const encodedVaa = await generateKeyPairSigner();
  const lamports = await client.rpc.getMinimumBalanceForRentExemption(BigInt(VAA_START + update.vaa.length)).send();
  const treasuryId = Math.floor(Math.random() * 256);
  const { transactions, close } = await priceUpdateTransactions(client.payer, encodedVaa, update, {
    lamports,
    treasuryId,
  });
  const [first, ...others] = transactions;
  await client.sendTransaction(first!);
  try {
    for (const instructions of others) await client.sendTransaction(instructions);
  } catch (error) {
    await client.sendTransaction([close]).catch(() => undefined);
    throw error;
  }
  log(`price: posted SOL/USD of ${new Date(Number(publishTime) * 1000).toISOString()}`);
  return true;
}
