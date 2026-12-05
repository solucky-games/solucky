/**
 * Player profiles, kept by the live table's Durable Object (server/utils/durable.ts)
 * in its own storage, or in .data/profiles on Node. A player proves the
 * wallet is theirs with a signed sign-in message (a "proof"), and claims a
 * username no one else holds: a new one must be minted to that wallet
 * on-chain first (the program's `claim_username`, `mintedTo`).
 *
 * Keys: `a:<address>` the profile, `n:<lowercase name>` the address holding
 * that name, `i:<address>` an uploaded picture (a data URL).
 */
import {
  createSolanaRpc,
  address as toAddress,
  getPublicKeyFromAddress,
  isAddress,
  type SignatureBytes,
  verifySignature,
} from '@solana/kit';
import { fetchMaybeUsername, findUsernamePda, SOLUCKY_PROGRAM_ADDRESS } from '@solucky/client';

import { COUNTRY_CODES } from '../../app/utils/countries';
import {
  type Avatar,
  isReservedName,
  MAX_IMAGE_BYTES,
  NAME_PATTERN,
  SESSION_DAYS,
  signInMessage,
  type Who,
} from '../../app/utils/profile';
import { serverRpcUrl } from './rpc';

/** A signed sign-in message: who, until when, and the wallet's signature (base64). */
export interface Proof {
  address: string;
  expires: number;
  signature: string;
}

export interface Profile {
  name: string;
  cc: string | null;
  av: Avatar;
  /** When the player first confirmed they are 18 or older (ms). */
  adultAt: number;
}

/** What a player sends to save their profile: a new seed or a new picture, or neither to keep theirs. */
export interface ProfileInput {
  name: string;
  cc: string | null;
  seed?: number;
  image?: string;
}

/** A proof's shape, or null; `verifyProof` checks the signature. */
export function parseProof(value: unknown): Proof | null {
  const { address, expires, signature } = (value ?? {}) as Partial<Record<keyof Proof, unknown>>;
  if (typeof address !== 'string' || !isAddress(address)) return null;
  if (!Number.isSafeInteger(expires)) return null;
  if (typeof signature !== 'string' || signature.length > 100) return null;
  return { address, expires: expires as number, signature };
}

/** Whether the wallet signed this site's sign-in message, and it has not expired. */
export async function verifyProof(proof: Proof, host: string, now = Date.now()): Promise<boolean> {
  const seconds = now / 1000;
  if (proof.expires <= seconds || proof.expires > seconds + (SESSION_DAYS + 1) * 86_400) return false;
  const signature = Buffer.from(proof.signature, 'base64');
  if (signature.length !== 64) return false;
  try {
    const key = await getPublicKeyFromAddress(toAddress(proof.address));
    const message = new TextEncoder().encode(signInMessage(host, proof.address, proof.expires));
    return await verifySignature(key, new Uint8Array(signature) as SignatureBytes, message);
  } catch {
    return false;
  }
}

const IMAGE = /^data:image\/(webp|png|jpeg);base64,([A-Za-z0-9+/]+={0,2})$/;

/** A picture the server accepts: a small webp, png or jpeg data URL. Never SVG, which can run scripts. */
export function parseImage(value: unknown): { type: string; bytes: Buffer } | null {
  if (typeof value !== 'string' || value.length > MAX_IMAGE_BYTES * 2) return null;
  const match = IMAGE.exec(value);
  if (!match) return null;
  const bytes = Buffer.from(match[2]!, 'base64');
  return bytes.length && bytes.length <= MAX_IMAGE_BYTES ? { type: `image/${match[1]}`, bytes } : null;
}

/** A profile the player sent, or null when any field breaks the rules. */
export function parseProfileInput(value: unknown): ProfileInput | null {
  const { name, cc, seed, image } = (value ?? {}) as Record<string, unknown>;
  if (typeof name !== 'string' || !NAME_PATTERN.test(name)) return null;
  if (cc !== null && (typeof cc !== 'string' || !COUNTRY_CODES.includes(cc))) return null;
  const input: ProfileInput = { name, cc };
  if (image !== undefined) {
    if (!parseImage(image)) return null;
    input.image = image as string;
  } else if (seed !== undefined) {
    if (!Number.isSafeInteger(seed) || (seed as number) < 0 || (seed as number) >= 2 ** 32) return null;
    input.seed = seed as number;
  }
  return input;
}

const profiles = () => useStorage('profiles');

/**
 * Whether `owner` holds `name` on-chain: the program's username account,
 * lowercase. Null when the cluster could not be read (the public endpoints
 * refuse Cloudflare Workers: the Worker needs NUXT_RPC_UPSTREAM): the name is
 * then not taken on trust.
 */
export async function mintedTo(name: string, owner: string): Promise<boolean | null> {
  const config = useRuntimeConfig();
  const programAddress = config.public.programId ? toAddress(config.public.programId) : SOLUCKY_PROGRAM_ADDRESS;
  const [pda] = await findUsernamePda({ name: name.toLowerCase() }, { programAddress });
  try {
    const account = await fetchMaybeUsername(createSolanaRpc(serverRpcUrl(config)), pda, { commitment: 'confirmed' });
    return account.exists && account.data.owner === owner;
  } catch (error) {
    console.warn('Username not checked on-chain: no RPC', error);
    return null;
  }
}

export function getProfile(address: string): Promise<Profile | null> {
  return profiles().getItem<Profile>(`a:${address}`);
}

/** A profile by its wallet address or its username (any case), with the address that holds it. */
export async function findProfile(id: string): Promise<{ address: string; profile: Profile } | null> {
  const address = isAddress(id)
    ? id
    : NAME_PATTERN.test(id)
      ? await profiles().getItem<string>(`n:${id.toLowerCase()}`)
      : null;
  const profile = address ? await getProfile(address) : null;
  return address && profile ? { address, profile } : null;
}

/** Most profiles one `POST /api/profiles` looks up. */
export const MAX_IDS = 100;

/** A batch of wallet addresses to look up, without repeats, or null if any is not an address. */
export function parseIds(value: unknown): string[] | null {
  if (!Array.isArray(value) || !value.length || value.length > MAX_IDS) return null;
  if (!value.every((id) => typeof id === 'string' && isAddress(id))) return null;
  return [...new Set(value as string[])];
}

/** How a player shows up: their profile if they have one, else their address and `cc`. */
export async function whoOf(address: string, cc: string | null = null): Promise<Who> {
  const profile = await getProfile(address);
  return profile
    ? { a: address, name: profile.name, cc: profile.cc, av: profile.av }
    : { a: address, name: null, cc, av: null };
}

/** Names being claimed right now: two players asking for one name at once, only one gets it. */
const claiming = new Set<string>();

/**
 * Saves a player's profile, claiming the name. A new name frees the old one.
 * Returns the profile and whether it is new, or `taken`, or `invalid` for a
 * first save without a picture.
 */
export async function saveProfile(
  address: string,
  input: ProfileInput,
): Promise<{ profile: Profile; created: boolean } | 'taken' | 'invalid'> {
  const storage = profiles();
  const key = input.name.toLowerCase();
  const version = input.image
    ? Buffer.from(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input.image)))
        .subarray(0, 8)
        .toString('base64url')
    : null;
  if (claiming.has(key)) return 'taken';
  claiming.add(key);
  try {
    const [holder, current] = await Promise.all([
      storage.getItem<string>(`n:${key}`),
      storage.getItem<Profile>(`a:${address}`),
    ]);
    if (holder && holder !== address) return 'taken';
    // A player's page is `/<name>`: the site's own pages keep theirs. A name reserved after it was claimed stays its holder's.
    if (isReservedName(key) && holder !== address) return 'taken';
    const av: Avatar | undefined = version
      ? { v: version }
      : input.seed !== undefined
        ? { s: input.seed }
        : current?.av;
    if (!av) return 'invalid';

    const profile: Profile = { name: input.name, cc: input.cc, av, adultAt: current?.adultAt ?? Date.now() };
    if (input.image) await storage.setItem(`i:${address}`, input.image);
    else if ('s' in av) await storage.removeItem(`i:${address}`);
    await storage.setItem(`n:${key}`, address);
    await storage.setItem(`a:${address}`, profile);
    const old = current?.name.toLowerCase();
    if (old && old !== key) await storage.removeItem(`n:${old}`);
    return { profile, created: !current };
  } finally {
    claiming.delete(key);
  }
}

/**
 * The operator deletes a profile at the player's request: its name is free on
 * the site again. A name minted on-chain stays the wallet's.
 */
export async function deleteProfile(address: string): Promise<boolean> {
  const storage = profiles();
  const profile = await getProfile(address);
  if (!profile) return false;
  await Promise.all([
    storage.removeItem(`a:${address}`),
    storage.removeItem(`i:${address}`),
    storage.removeItem(`n:${profile.name.toLowerCase()}`),
  ]);
  return true;
}

/** The operator takes down a picture that breaks the rules: the player gets a generated one. */
export async function resetImage(address: string): Promise<boolean> {
  const storage = profiles();
  const profile = await getProfile(address);
  if (!profile) return false;
  await storage.removeItem(`i:${address}`);
  await storage.setItem(`a:${address}`, { ...profile, av: { s: Math.floor(Math.random() * 2 ** 32) } });
  return true;
}

/** An uploaded picture, ready to serve. */
export async function getImage(address: string) {
  return parseImage(await profiles().getItem<string>(`i:${address}`));
}
