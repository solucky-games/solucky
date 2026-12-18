import { describe, expect, test } from 'bun:test';

import { address, createNoopSigner, getBase64Encoder } from '@solana/kit';

import { parsePriceUpdate, priceFeedAddress, priceUpdateTransactions, SOL_USD_FEED_ID, SOL_USD_PRICE } from '../src';

type Sent = { program: string; accounts: string[]; data: string };
const fixture = (await Bun.file(new URL('./fixtures/pyth-update.json', import.meta.url)).json()) as {
  instructions: Sent[];
};
// Pyth's own SOL/USD update on Devnet: create, init, write, verify, update, close.
const sent = fixture.instructions.map((ix) => ({ ...ix, data: Uint8Array.from(getBase64Encoder().encode(ix.data)) }));
const [create, , write, , update] = sent as [
  (typeof sent)[number],
  unknown,
  (typeof sent)[number],
  unknown,
  (typeof sent)[number],
];
const u32 = (bytes: Uint8Array, at: number) => new DataView(bytes.buffer, bytes.byteOffset).getUint32(at, true);

// The update's parts, read back out of what Pyth sent.
const vaa = write.data.slice(16);
const messageEnd = 12 + u32(update.data, 8);
const message = update.data.slice(12, messageEnd);
const proof = Array.from({ length: u32(update.data, messageEnd) }, (_, i) =>
  update.data.slice(messageEnd + 4 + 20 * i, messageEnd + 24 + 20 * i),
);
const treasuryId = update.data[messageEnd + 4 + 20 * proof.length]!;

describe('Pyth price updates', () => {
  test("SOL/USD's push feed account on shard 0 is the one the cashier reads", async () => {
    expect(await priceFeedAddress(Buffer.from(SOL_USD_FEED_ID, 'hex'))).toBe(SOL_USD_PRICE);
    expect(Buffer.from(message.slice(1, 33)).toString('hex')).toBe(SOL_USD_FEED_ID);
  });

  test("Hermes's accumulator update parses into its VAA, message and proof", () => {
    const size = (n: number) => [n >> 8, n & 0xff];
    const data = Uint8Array.from([
      ...Buffer.from('PNAU'),
      1,
      0,
      0,
      0, // version 1.0, no trailing header, Wormhole Merkle
      ...size(vaa.length),
      ...vaa,
      1,
      ...size(message.length),
      ...message,
      proof.length,
      ...proof.flatMap((node) => [...node]),
    ]);
    expect(parsePriceUpdate(data)).toEqual({ vaa, message, proof });
    expect(() => parsePriceUpdate(Uint8Array.from([...data, 0]))).toThrow();
  });

  test("the transactions send the instructions Pyth's updater sends", async () => {
    const payer = createNoopSigner(address(create.accounts[0]!));
    const encodedVaa = createNoopSigner(address(create.accounts[1]!));
    const lamports = new DataView(create.data.buffer).getBigUint64(4, true);
    const { transactions, close } = await priceUpdateTransactions(
      payer,
      encodedVaa,
      { vaa, message, proof },
      { lamports, treasuryId },
    );
    // A VAA this short goes in one write; the feed's update and the close end it.
    expect(transactions.map((instructions) => instructions.length)).toEqual([3, 1, 2]);
    expect(transactions.flat().at(-1)).toBe(close);
    expect(
      transactions.flat().map((ix) => ({
        program: ix.programAddress as string,
        accounts: ix.accounts!.map((account): string => account.address),
        data: Uint8Array.from(ix.data!),
      })),
    ).toEqual(sent);
  });
});
