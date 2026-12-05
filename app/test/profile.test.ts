import { generateKeyPair, getAddressFromPublicKey, signBytes } from '@solana/kit';
import { describe, expect, it, vi } from 'vitest';

import { avatarSrc, NAME_PATTERN, nameOf, pixelAvatar, seedOf, signInMessage } from '../app/utils/profile';
import {
  MAX_IDS,
  mintedTo,
  parseIds,
  parseImage,
  parseProfileInput,
  parseProof,
  type Proof,
  verifyProof,
} from '../server/utils/profile';
import { parsePaid } from '../server/utils/durable';

const HOST = 'solucky.me';
const NOW = Date.UTC(2026, 11, 2);
const IN_A_MONTH = NOW / 1000 + 30 * 86_400;

async function signedProof(host = HOST, expires = IN_A_MONTH): Promise<Proof> {
  const keys = await generateKeyPair();
  const address = await getAddressFromPublicKey(keys.publicKey);
  const signature = await signBytes(keys.privateKey, new TextEncoder().encode(signInMessage(host, address, expires)));
  return { address, expires, signature: Buffer.from(signature).toString('base64') };
}

describe('sign-in proofs', () => {
  it('accepts the wallet’s own signature of this site’s message', async () => {
    const proof = await signedProof();
    expect(parseProof(proof)).toEqual(proof);
    expect(await verifyProof(proof, HOST, NOW)).toBe(true);
  });

  it('refuses another site, an expired or too-long proof, and a forged one', async () => {
    expect(await verifyProof(await signedProof('evil.example'), HOST, NOW)).toBe(false);
    const proof = await signedProof();
    expect(await verifyProof(proof, HOST, (IN_A_MONTH + 1) * 1000)).toBe(false);
    const tooLong = await signedProof(HOST, NOW / 1000 + 40 * 86_400);
    expect(await verifyProof(tooLong, HOST, NOW)).toBe(false);
    // Someone else's address on this signature, or a longer expiry than signed.
    const other = await signedProof();
    expect(await verifyProof({ ...proof, address: other.address }, HOST, NOW)).toBe(false);
    expect(await verifyProof({ ...proof, expires: proof.expires + 60 }, HOST, NOW)).toBe(false);
    expect(await verifyProof({ ...proof, signature: 'AAAA' }, HOST, NOW)).toBe(false);
  });

  it('says the player is 18 or older in what they sign', () => {
    expect(signInMessage(HOST, 'addr', IN_A_MONTH)).toContain('I confirm I am 18 or older.');
  });
});

describe('profiles', () => {
  it('takes 3 to 15 letters, digits or underscores as a name', () => {
    for (const name of ['abc', 'Lucky_Pirate_99', 'A_1']) expect(NAME_PATTERN.test(name)).toBe(true);
    for (const name of ['ab', 'sixteen_letters_', 'no spaces', 'ñandú', '<b>', ''])
      expect(NAME_PATTERN.test(name)).toBe(false);
  });

  it('writes a player as @name, or a short address without one', () => {
    const address = 'AULjrhTVZLbFgBnmJ5zyi9tG4YyqXsHJtzc4mrwbiMaz';
    expect(nameOf('ana', address)).toBe('@ana');
    expect(nameOf(null, address)).toBe('AULj…iMaz');
    expect(nameOf(undefined, address)).toBe('AULj…iMaz');
  });

  it('looks up at most a hundred real addresses at once, each once', () => {
    const address = 'AULjrhTVZLbFgBnmJ5zyi9tG4YyqXsHJtzc4mrwbiMaz';
    expect(parseIds([address, address])).toEqual([address]);
    expect(parseIds(Array.from({ length: MAX_IDS }, () => address))).toEqual([address]);
    for (const bad of [
      [],
      [address, 'ana'],
      [address, 7],
      Array.from({ length: MAX_IDS + 1 }, () => address),
      address,
      null,
    ])
      expect(parseIds(bad)).toBeNull();
  });

  it('keeps only real flags, seeds and pictures', () => {
    expect(parseProfileInput({ name: 'ana', cc: null, seed: 7 })).toEqual({ name: 'ana', cc: null, seed: 7 });
    expect(parseProfileInput({ name: 'ana', cc: 'ES' })).toEqual({ name: 'ana', cc: 'ES' });
    expect(parseProfileInput({ name: 'ana', cc: 'XX', seed: 7 })).toBeNull();
    expect(parseProfileInput({ name: 'ana', cc: 'es', seed: 7 })).toBeNull();
    expect(parseProfileInput({ name: 'ana', cc: null, seed: -1 })).toBeNull();
    expect(parseProfileInput({ name: 'ana', cc: null, image: 'data:image/svg+xml;base64,PHN2Zz4=' })).toBeNull();
  });

  it('accepts a small webp, png or jpeg picture, never SVG or a big one', () => {
    const small = `data:image/webp;base64,${Buffer.alloc(1_000, 1).toString('base64')}`;
    expect(parseImage(small)?.type).toBe('image/webp');
    expect(parseImage(small)?.bytes.length).toBe(1_000);
    expect(parseImage(`data:image/png;base64,${Buffer.alloc(17_000).toString('base64')}`)).toBeNull();
    expect(parseImage('data:image/svg+xml;base64,PHN2Zz4=')).toBeNull();
    expect(parseImage('data:image/png;base64,')).toBeNull();
    expect(parseImage(42)).toBeNull();
  });

  it('draws the same face for the same seed, and one for every address', () => {
    expect(pixelAvatar(7)).toBe(pixelAvatar(7));
    expect(pixelAvatar(7)).not.toBe(pixelAvatar(8));
    expect(pixelAvatar(7)).toMatch(/^data:image\/svg\+xml,/);
    const address = '11111111111111111111111111111111';
    expect(avatarSrc({ a: address, av: null })).toBe(pixelAvatar(seedOf(address)));
    expect(avatarSrc({ a: address, av: { v: 'abc' } })).toBe(`/api/pfp/${address}?v=abc`);
  });

  it('does not take a new name on trust when the chain cannot be read', async () => {
    vi.stubGlobal('useRuntimeConfig', () => ({
      rpcUpstream: 'http://127.0.0.1:9',
      public: { programId: '', cluster: 'devnet' },
    }));
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      expect(await mintedTo('ana', '11111111111111111111111111111111')).toBeNull();
    } finally {
      vi.unstubAllGlobals();
      vi.restoreAllMocks();
    }
  });
});

describe('win toasts', () => {
  it('only takes a well-formed prize from the crank', () => {
    const paid = {
      kind: 3,
      period: 29_000_000,
      owner: '11111111111111111111111111111111',
      number: 42,
      payout: '1500000000',
    };
    expect(parsePaid(paid)).toEqual(paid);
    expect(parsePaid({ ...paid, owner: 'nope' })).toBeNull();
    expect(parsePaid({ ...paid, payout: 1.5 })).toBeNull();
    expect(parsePaid({ ...paid, number: -1 })).toBeNull();
  });
});
