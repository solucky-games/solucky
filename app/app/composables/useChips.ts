import {
  type Address,
  createSignerFromKeyPair,
  fetchEncodedAccounts,
  generateKeyPair,
  type Instruction,
  type KeyPairSigner,
  type TransactionSigner,
} from '@solana/kit';
import {
  type Chest,
  chestLamports,
  decodeCashier,
  fetchMaybePurse,
  findCashierPda,
  findPursePda,
  getBuyChipsInstructionAsync,
  getSellChipsInstructionAsync,
  getSetDelegateInstructionAsync,
  getTransferSolInstruction,
  MAX_SESSION_SECONDS,
  priceProblem,
  readSolPrice,
  sellLamports,
  SOL_USD_PRICE,
  type SolPrice,
} from '@solucky/client';

import { loadSessionKey, saveSessionKey, sessionKeyId } from '../utils/keyStore';
import { sendInstructionSets } from '../utils/walletSend';

/** What this browser's key holds for network fees: ◎0.01, about two thousand plays. */
export const KEY_FLOAT = 10_000_000n;
/**
 * Below this the key could not front the rent of a table or a round it
 * opens (◎0.0052 at most), which the cashier pays back in the same
 * instruction: the wallet refills it on its next approval.
 */
export const KEY_LOW = 6_000_000n;
/** The price may move while a purchase or a sale lands: it pays up to 1% more, or takes 1% less. */
const SLIPPAGE = 100n;

export interface PurseView {
  address: Address;
  /** Chips that can be sold back. */
  chips: bigint;
  /** Chips from chests' discounts: they play in the house games and never sell. */
  bonus: bigint;
  delegate: Address;
  /** Cluster time, in milliseconds. */
  expiresAt: number;
}

const purse = shallowRef<PurseView | null>(null);
/** Whether the purse was read for the wallet connected: `purse` null then means it has none yet. */
const purseRead = ref(false);
const key = shallowRef<KeyPairSigner | null>(null);
const keyLamports = ref<bigint | null>(null);
const price = shallowRef<SolPrice | null>(null);
/** The cashier's chests on sale (bit `id` for chest `id`), or null while unknown or if it has no cashier. */
const chests = ref<number | null>(null);
/** False when this browser cannot keep a key (no IndexedDB or no Ed25519 in WebCrypto). */
const supported = ref(true);
const cashierOpen = ref(false);
let loadedFor: string | null = null;
let started = false;

/**
 * The player's chips: their purse (chips and bonus), the cashier (Pyth's
 * SOL price, the chests on sale, buying and selling) and how plays are
 * sent. Every game spends the purse, signed by a key this browser keeps:
 * the wallet approves once, and the key then plays for it with no prompt
 * for 30 days. The program lets the key stake chips in the games and
 * nothing else: only the wallet buys and sells.
 */
export function useChips() {
  const { client, cluster, programAddress } = useSolana();
  const { address: wallet, refreshBalance } = useWallet();
  const { run } = useTransaction();
  const { t } = useI18n();
  const chipsText = useChipsText();
  const now = useNow();

  const keyId = (owner: Address) => sessionKeyId(cluster, programAddress, owner);

  async function refresh() {
    const owner = wallet.value;
    if (!owner) {
      loadedFor = null;
      key.value = null;
      purse.value = null;
      purseRead.value = false;
      keyLamports.value = null;
      return;
    }
    if (loadedFor !== owner) {
      loadedFor = owner;
      key.value = null;
      purse.value = null;
      purseRead.value = false;
      try {
        const pair = await loadSessionKey(keyId(owner));
        if (wallet.value !== owner) return;
        key.value = pair ? await createSignerFromKeyPair(pair) : null;
      } catch {
        supported.value = false;
      }
    }
    const [address] = await findPursePda({ owner }, { programAddress });
    const signer = key.value;
    const [account, balance] = await Promise.all([
      fetchMaybePurse(client.rpc, address, { commitment: 'confirmed' }),
      signer ? client.rpc.getBalance(signer.address, { commitment: 'confirmed' }).send() : null,
    ]);
    // The player switched wallets meanwhile: that wallet's refresh is the one to keep.
    if (wallet.value !== owner) return;
    purse.value = account.exists
      ? {
          address,
          chips: account.data.chips,
          bonus: account.data.bonus,
          delegate: account.data.delegate,
          expiresAt: Number(account.data.expiresAt) * 1000,
        }
      : null;
    purseRead.value = true;
    keyLamports.value = balance?.value ?? null;
  }

  /** Reads Pyth's SOL/USD price and the chests on sale. */
  async function refreshCashier() {
    const [cashierAddress] = await findCashierPda({ programAddress });
    const [feed, cashier] = await fetchEncodedAccounts(client.rpc, [SOL_USD_PRICE, cashierAddress], {
      commitment: 'confirmed',
    });
    price.value = feed?.exists ? readSolPrice(feed.data) : null;
    chests.value = cashier?.exists ? decodeCashier(cashier).data.chests : null;
  }

  if (import.meta.client && !started) {
    started = true;
    effectScope(true).run(() => {
      watch(wallet, () => void refresh().catch(() => {}), { immediate: true });
      watch(cashierOpen, (open) => open && void refreshCashier().catch(() => {}));
    });
    setInterval(() => {
      if (document.visibilityState === 'hidden') return;
      if (wallet.value) void refresh().catch(() => {});
      if (cashierOpen.value) void refreshCashier().catch(() => {});
    }, 15_000);
  }

  /** This browser's key plays for the wallet now, with no prompt. */
  const live = computed(
    () =>
      !!purse.value &&
      !!key.value &&
      purse.value.delegate === key.value.address &&
      purse.value.expiresAt > now.value + 60_000 &&
      keyLamports.value !== null &&
      keyLamports.value >= KEY_LOW,
  );
  /** Why the cashier can't trade at the price read, or null: it is older than two minutes, or too uncertain. */
  const priceIssue = computed(() =>
    price.value ? priceProblem(price.value, BigInt(Math.floor(now.value / 1000))) : 'stale',
  );

  /** The chips a game can take: the house games take bonus too, the tables cash only. Null while unknown. */
  function spendable(house: boolean): bigint | null {
    if (!wallet.value || !purseRead.value) return null;
    const p = purse.value;
    return p ? p.chips + (house ? p.bonus : 0n) : 0n;
  }

  async function ensureKey(owner: Address): Promise<KeyPairSigner> {
    if (key.value) return key.value;
    // Non-extractable: the page can sign with it, never read it.
    const pair = await generateKeyPair();
    await saveSessionKey(keyId(owner), pair);
    key.value = await createSignerFromKeyPair(pair);
    keyLamports.value = 0n;
    return key.value;
  }

  /**
   * What the wallet adds to its next approval so this browser's key plays
   * for it: the purse's delegate for 30 days (unless it has more than a day
   * left) and the key's fee float. Nothing if this browser can't keep a key.
   */
  async function setup(owner: Address): Promise<Instruction[]> {
    let signer: KeyPairSigner;
    try {
      signer = await ensureKey(owner);
    } catch {
      supported.value = false;
      return [];
    }
    const instructions: Instruction[] = [];
    const p = purse.value;
    if (!p || p.delegate !== signer.address || p.expiresAt < now.value + 86_400_000) {
      // Two minutes short of the limit, as the cluster's clock may run ahead of ours.
      const expiresAt = Math.floor(now.value / 1000) + Number(MAX_SESSION_SECONDS) - 120;
      instructions.push(
        await getSetDelegateInstructionAsync(
          { owner: client.payer, delegate: signer.address, expiresAt },
          { programAddress },
        ),
      );
    }
    const { value: balance } = await client.rpc.getBalance(signer.address, { commitment: 'confirmed' }).send();
    if (balance < KEY_LOW) {
      instructions.push(
        getTransferSolInstruction({ source: client.payer, destination: signer.address, amount: KEY_FLOAT - balance }),
      );
    }
    return instructions;
  }

  /**
   * Plays: sends `build`'s transactions as the player, through `run`. This
   * browser's key signs them with no prompt while it can; otherwise the
   * wallet does, and the same prompt lets the key play the next ones.
   * `landed` runs once they are confirmed, before `success` is worked out.
   */
  async function send(
    label: string,
    build: (signer: TransactionSigner) => Promise<readonly (readonly Instruction[])[]>,
    success?: string | (() => string),
    landed?: () => Promise<unknown>,
  ): Promise<string | null> {
    const owner = wallet.value;
    if (!owner) return null;
    const viaKey = live.value;
    const signature = await run(
      label,
      async (config) => {
        const signer = viaKey ? key.value! : client.payer;
        const sets = await build(signer);
        // Its own transaction in the same prompt: the play doesn't wait for it.
        const extra = viaKey ? [] : await setup(owner);
        const signatures = await sendInstructionSets(client.rpc, signer, extra.length ? [...sets, extra] : sets, {
          abortSignal: config.abortSignal,
          route: viaKey ? 'app' : undefined,
        });
        await landed?.();
        return { context: { signature: signatures[0]! } };
      },
      success,
      viaKey ? 'app' : undefined,
      viaKey ? t('chips.noPrompt') : undefined,
    );
    void refresh().catch(() => {});
    if (!viaKey) void refreshBalance();
    return signature;
  }

  /** Buys a chest at the price Pyth gives now, paying up to 1% more if it moves; the first lets this browser play too. */
  async function buy(chest: Chest) {
    const owner = wallet.value;
    if (!owner) return null;
    const chips = chipsText(chest.chips);
    const signature = await run(
      t('cashier.buying', { chips }),
      async (config) => {
        await refreshCashier();
        if (!price.value || priceIssue.value) throw new Error(t('cashier.priceIssue'));
        const quote = chestLamports(chest, price.value);
        const instructions = [
          await getBuyChipsInstructionAsync(
            { owner: client.payer, chest: chest.id, maxLamports: quote + quote / SLIPPAGE },
            { programAddress },
          ),
          ...(await setup(owner)),
        ];
        const [sig] = await sendInstructionSets(client.rpc, client.payer, [instructions], {
          abortSignal: config.abortSignal,
        });
        return { context: { signature: sig! } };
      },
      t('cashier.bought', { chips }),
    );
    await Promise.all([refresh(), refreshBalance()]).catch(() => {});
    return signature;
  }

  /** Sells chips back for SOL at Pyth's price, less the cashier's 10%, taking up to 1% less if it moves. */
  async function sell(chips: bigint) {
    if (!wallet.value) return null;
    const amount = chipsText(chips);
    const signature = await run(
      t('cashier.selling', { chips: amount }),
      async (config) => {
        await refreshCashier();
        if (!price.value || priceIssue.value) throw new Error(t('cashier.priceIssue'));
        const quote = sellLamports(chips, price.value);
        const [sig] = await sendInstructionSets(
          client.rpc,
          client.payer,
          [
            [
              await getSellChipsInstructionAsync(
                { owner: client.payer, chips, minLamports: quote - quote / SLIPPAGE },
                { programAddress },
              ),
            ],
          ],
          { abortSignal: config.abortSignal },
        );
        return { context: { signature: sig! } };
      },
      t('cashier.sold', { chips: amount }),
    );
    await Promise.all([refresh(), refreshBalance()]).catch(() => {});
    return signature;
  }

  return {
    purse: computed(() => purse.value),
    purseRead: computed(() => purseRead.value),
    key: computed(() => key.value),
    keyLamports: computed(() => keyLamports.value),
    supported: computed(() => supported.value),
    price: computed(() => price.value),
    chests: computed(() => chests.value),
    priceIssue,
    live,
    cashierOpen,
    openCashier: () => (cashierOpen.value = true),
    spendable,
    ensureKey,
    refresh,
    refreshCashier,
    send,
    buy,
    sell,
  };
}
