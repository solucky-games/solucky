import { createHash, createPrivateKey, createPublicKey, generateKeyPairSync } from 'node:crypto';

import { expect, type Page } from '@playwright/test';
import {
  type Address,
  compileTransaction,
  createKeyPairFromPrivateKeyBytes,
  decompileTransactionMessage,
  getAddressDecoder,
  getBase58Encoder,
  getBase64EncodedWireTransaction,
  getCompiledTransactionMessageDecoder,
  getTransactionDecoder,
  setTransactionMessageComputeUnitPrice,
  signTransaction,
} from '@solana/kit';
import { findPursePda, getPurseDecoder, getPurseEncoder, SOLUCKY_PROGRAM_ADDRESS } from '@solucky/client';

const RPC_URL = process.env.SOLANA_RPC_URL || 'http://127.0.0.1:8899';
const DAY_MS = 86_400_000;

/** Calls the local RPC, including Surfpool cheatcodes. */
export async function rpc<T = unknown>(method: string, params: unknown[] = []): Promise<T> {
  const response = await fetch(RPC_URL, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
  });
  const body = (await response.json()) as { error?: { message: string }; result: T };
  if (body.error) throw new Error(`${method}: ${body.error.message}`);
  return body.result;
}

/** The cluster's clock, in milliseconds. */
export async function clusterNow(): Promise<number> {
  const info = await rpc<{ value: { data: [string, string] } }>('getAccountInfo', [
    'SysvarC1ock11111111111111111111111111111111',
    { encoding: 'base64' },
  ]);
  return Number(Buffer.from(info.value.data[0], 'base64').readBigInt64LE(32)) * 1000;
}

/** Moves the cluster to `offsetMs` after the start of the next UTC day. */
export async function jumpToNextDay(offsetMs = 60_000): Promise<number> {
  const day = Math.floor((await clusterNow()) / DAY_MS) + 1;
  await rpc('surfnet_timeTravel', [{ absoluteTimestamp: day * DAY_MS + offsetMs }]);
  return day;
}

/**
 * The key the browser tests' server deals poker with (`NUXT_DEALER_KEYPAIR` in
 * playwright.config.ts): made from a phrase, so the server and the tests agree
 * on it without a keypair file. `installTestDealer` makes it the dealer of the
 * local chain, the only place it is one.
 */
export const TEST_DEALER = (() => {
  const seed = createHash('sha256').update('solucky browser tests: poker dealer').digest();
  // PKCS #8 for Ed25519 is this prefix and the 32-byte seed.
  const der = Buffer.concat([Buffer.from('302e020100300506032b657004220420', 'hex'), seed]);
  const jwk = createPublicKey(createPrivateKey({ key: der, format: 'der', type: 'pkcs8' })).export({ format: 'jwk' });
  const publicKey = Buffer.from(jwk.x!, 'base64url');
  return { address: getAddressDecoder().decode(publicKey) as string, bytes: [...seed, ...publicKey] };
})();

export async function airdrop(address: string, lamports: number): Promise<void> {
  await rpc('requestAirdrop', [address, lamports]);
  for (let i = 0; i < 30; i++) {
    const { value } = await rpc<{ value: number }>('getBalance', [address]);
    if (value >= lamports) return;
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error(`airdrop to ${address} did not land`);
}

/**
 * Puts `chips` (and `bonus`) in `owner`'s chip account on the local chain, as
 * a chest would, with no browser key approved yet. chips.spec.ts buys them
 * through the cashier instead.
 */
export async function giveChips(owner: string, chips: bigint, bonus = 0n): Promise<void> {
  const [purse, bump] = await findPursePda({ owner: owner as Address });
  const data = getPurseEncoder().encode({
    owner: owner as Address,
    delegate: '11111111111111111111111111111111' as Address,
    expiresAt: 0,
    chips,
    bonus,
    bump,
  });
  await rpc('surfnet_setAccount', [
    purse,
    { data: Buffer.from(data).toString('hex'), owner: SOLUCKY_PROGRAM_ADDRESS, lamports: 2_000_000 },
  ]);
}

/** `owner`'s chips and bonus on the local chain. */
export async function chipsOf(owner: string): Promise<{ chips: bigint; bonus: bigint }> {
  const [purse] = await findPursePda({ owner: owner as Address });
  const { value } = await rpc<{ value: { data: [string, string] } | null }>('getAccountInfo', [
    purse,
    { encoding: 'base64', commitment: 'confirmed' },
  ]);
  if (!value) return { chips: 0n, bonus: 0n };
  const { chips, bonus } = getPurseDecoder().decode(Buffer.from(value.data[0], 'base64'));
  return { chips, bonus };
}

export interface TestWallet {
  address: string;
  jwk: JsonWebKey;
}

/** A fresh Ed25519 keypair, kept by the test so the same wallet survives reloads. */
export function createTestWallet(): TestWallet {
  const { privateKey } = generateKeyPairSync('ed25519');
  const jwk = privateKey.export({ format: 'jwk' });
  const address = getAddressDecoder().decode(Buffer.from(jwk.x!, 'base64url'));
  return { address, jwk };
}

/**
 * What Phantom does in `signAndSendTransaction`: add its own priority fee, then
 * sign and submit with preflight. A transaction without compute headroom fails here.
 */
async function signAndSendLikePhantom(wallet: TestWallet, wire: number[]): Promise<number[]> {
  const { messageBytes } = getTransactionDecoder().decode(Uint8Array.from(wire));
  const message = decompileTransactionMessage(getCompiledTransactionMessageDecoder().decode(messageBytes));
  const transaction = compileTransaction(setTransactionMessageComputeUnitPrice(50_000n, message));
  const keyPair = await createKeyPairFromPrivateKeyBytes(Buffer.from(wallet.jwk.d!, 'base64url'));
  const signed = await signTransaction([keyPair], transaction);
  const signature = await rpc<string>('sendTransaction', [
    getBase64EncodedWireTransaction(signed),
    { encoding: 'base64', preflightCommitment: 'confirmed' },
  ]);
  return [...getBase58Encoder().encode(signature)];
}

export interface TestWalletOptions {
  /** Sign and send transactions itself, adding a priority fee, like Phantom. */
  signAndSend?: boolean;
  /** The name it registers under (default `Test Wallet`). */
  name?: string;
  /** Also register a Bitcoin wallet under the same name, as MetaMask does. */
  twin?: boolean;
  /** Expose the account again on the next page load once connected, as MetaMask restores its session. */
  restoresSession?: boolean;
  /** Answer connect without any account, like MetaMask without a Solana account. */
  noAccounts?: boolean;
  /** Never answer connect requests, like a wallet whose window never opens. */
  hangConnect?: boolean;
  /** Never answer signing requests. */
  hangSign?: boolean;
  /**
   * Fail every sign-and-send inside the "extension", the way Phantom answers
   * `-32603 Unexpected error`; signing alone still works.
   */
  failSignAndSend?: boolean;
  /** Sign plain messages too (`solana:signMessage`), as signing in to a profile asks. */
  signMessage?: boolean;
}

/**
 * Registers `wallet` in the page as a Wallet Standard wallet that signs every
 * transaction it is asked to, like a real extension would after approval.
 * The options make it behave like particular wallets, or like broken ones.
 */
export async function installTestWallet(
  page: Page,
  wallet: TestWallet,
  {
    signAndSend = false,
    name = 'Test Wallet',
    twin = false,
    restoresSession = false,
    noAccounts = false,
    hangConnect = false,
    hangSign = false,
    failSignAndSend = false,
    signMessage = false,
  }: TestWalletOptions = {},
): Promise<void> {
  if (signAndSend)
    await page.exposeFunction('__testWalletSignAndSend', (wire: number[]) => signAndSendLikePhantom(wallet, wire));
  const init = {
    ...wallet,
    signAndSend,
    name,
    twin,
    restoresSession,
    noAccounts,
    hangConnect,
    hangSign,
    failSignAndSend,
    signMessage,
  };
  await page.addInitScript(
    ({
      address,
      jwk,
      signAndSend,
      name,
      twin,
      restoresSession,
      noAccounts,
      hangConnect,
      hangSign,
      failSignAndSend,
      signMessage,
    }) => {
      const never = () => new Promise<never>(() => {});
      const sessionKey = `__testWalletSession:${name}`;
      const base64url = (value: string) =>
        Uint8Array.from(atob(value.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
      const key = crypto.subtle.importKey('jwk', jwk, { name: 'Ed25519' }, false, ['sign']);
      const account = {
        address,
        publicKey: base64url(jwk.x!),
        chains: ['solana:mainnet', 'solana:devnet', 'solana:testnet', 'solana:localnet'],
        features: [
          'solana:signTransaction',
          ...(signAndSend ? ['solana:signAndSendTransaction'] : []),
          ...(signMessage ? ['solana:signMessage'] : []),
        ],
        label: 'Test',
      };
      const listeners = new Set<(event: { accounts: (typeof account)[] }) => void>();
      const shortvec = (bytes: Uint8Array) => {
        let value = 0;
        let size = 0;
        for (;;) {
          const byte = bytes[size]!;
          value |= (byte & 0x7f) << (7 * size);
          size++;
          if (!(byte & 0x80)) return [value, size] as const;
        }
      };
      const icon = `data:image/svg+xml,${encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="6" fill="#a21caf"/></svg>',
      )}`;
      const wallet = {
        version: '1.0.0',
        name,
        icon,
        chains: ['solana:mainnet', 'solana:devnet', 'solana:testnet', 'solana:localnet'],
        accounts: (restoresSession && localStorage.getItem(sessionKey) ? [account] : []) as (typeof account)[],
        features: {
          'standard:connect': {
            version: '1.0.0',
            connect: async () => {
              if (hangConnect) return never();
              if (noAccounts) return { accounts: [] };
              wallet.accounts = [account];
              if (restoresSession) localStorage.setItem(sessionKey, '1');
              listeners.forEach((listener) => listener({ accounts: wallet.accounts }));
              return { accounts: wallet.accounts };
            },
          },
          'standard:disconnect': {
            version: '1.0.0',
            disconnect: async () => {
              wallet.accounts = [];
              localStorage.removeItem(sessionKey);
              listeners.forEach((listener) => listener({ accounts: [] }));
            },
          },
          'standard:events': {
            version: '1.0.0',
            on: (_event: string, listener: (event: { accounts: (typeof account)[] }) => void) => {
              listeners.add(listener);
              return () => listeners.delete(listener);
            },
          },
          'solana:signTransaction': {
            version: '1.0.0',
            supportedTransactionVersions: ['legacy', 0],
            signTransaction: (...inputs: { transaction: Uint8Array }[]) =>
              hangSign
                ? never()
                : Promise.all(
                    inputs.map(async ({ transaction }) => {
                      // Wire format: shortvec signature count, signatures, then the message.
                      const signed = new Uint8Array(transaction);
                      const [count, size] = shortvec(signed);
                      const message = signed.slice(size + 64 * count);
                      const signature = await crypto.subtle.sign({ name: 'Ed25519' }, await key, message);
                      signed.set(new Uint8Array(signature), size);
                      return { signedTransaction: signed };
                    }),
                  ),
          },
          ...(signMessage && {
            'solana:signMessage': {
              version: '1.0.0',
              signMessage: (...inputs: { message: Uint8Array }[]) =>
                Promise.all(
                  inputs.map(async ({ message }) => ({
                    signedMessage: message,
                    signature: new Uint8Array(await crypto.subtle.sign({ name: 'Ed25519' }, await key, message)),
                  })),
                ),
            },
          }),
          ...(signAndSend && {
            'solana:signAndSendTransaction': {
              version: '1.0.0',
              supportedTransactionVersions: ['legacy', 0],
              signAndSendTransaction: (...inputs: { transaction: Uint8Array }[]) =>
                hangSign
                  ? never()
                  : failSignAndSend
                    ? Promise.reject(Object.assign(new Error('Unexpected error'), { code: -32603 }))
                    : Promise.all(
                        inputs.map(async ({ transaction }) => {
                          const send = (
                            window as unknown as { __testWalletSignAndSend: (wire: number[]) => Promise<number[]> }
                          ).__testWalletSignAndSend;
                          return { signature: Uint8Array.from(await send([...transaction])) };
                        }),
                      ),
            },
          }),
        },
      };
      // MetaMask's Bitcoin wallet: same name, no Solana chain, no standard:connect.
      const bitcoin = {
        version: '1.0.0',
        name,
        icon,
        chains: ['bitcoin:mainnet'],
        accounts: [],
        features: { 'standard:events': { version: '1.0.0', on: () => () => {} } },
      };
      const wallets = twin ? [wallet, bitcoin] : [wallet];
      const register = (api: { register: (...w: object[]) => void }) => api.register(...wallets);
      window.addEventListener('wallet-standard:app-ready', (event) =>
        register((event as CustomEvent<{ register: (...w: object[]) => void }>).detail),
      );
      window.dispatchEvent(new CustomEvent('wallet-standard:register-wallet', { detail: register }));
    },
    init,
  );
}

/** Records Content Security Policy violations and uncaught errors on the page. */
export function watchForPageErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error' && /Content Security Policy/i.test(message.text())) errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));
  return errors;
}

/** Opens the page with a funded wallet, connected and signed in under a name. */
export async function join(page: Page, wallet: TestWallet, path: string) {
  await installTestWallet(page, wallet, { signMessage: true });
  await page.goto(path);
  await page.getByRole('banner').getByRole('button', { name: 'Connect wallet' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Test Wallet' }).click();
  const form = page.getByRole('dialog', { name: 'Take a seat' });
  const name = `e2e_${Math.random().toString(36).slice(2, 10)}`;
  await form.getByLabel('Username').fill(name);
  await form.getByLabel('I am 18 or older').check();
  await form.getByRole('button', { name: 'Sign & join' }).click();
  await expect(form).toBeHidden();
  return name;
}

/**
 * The toasts on the page. Match toast text inside it: the screen-reader
 * announcer repeats a new toast's text in a hidden element outside it.
 */
export function toasts(page: Page) {
  return page.getByLabel(/^Notifications/);
}

/** `482613957` → `482 613 957`, as the app shows numbers. */
export function spaced(number: number): string {
  return new Intl.NumberFormat('en-US').format(number).replaceAll(',', ' ');
}
