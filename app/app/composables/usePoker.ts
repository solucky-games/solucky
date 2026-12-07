import {
  findGamePda,
  findConfigPda,
  findPokerTablePda,
  findPursePda,
  type Game,
  getBuyPokerChipsInstructionAsync,
  getCancelPokerTableInstructionAsync,
  getLeavePokerTableInstruction,
  getOpenPokerTableInstructionAsync,
  POKER,
  type PokerTerms as ChainTerms,
} from '@solucky/client';
import { type Address, type Instruction, type TransactionSigner, address as toAddress } from '@solana/kit';

import {
  POKER_TURN_SECONDS,
  type PokerChat,
  type PokerHand,
  type PokerMove,
  type PokerNews,
  type PokerSummary,
  type PokerTerms,
  type PokerView,
} from '~/utils/poker';

/** A table's terms as the program takes them: a table chip is a chip. */
export function chainTerms(terms: PokerTerms): ChainTerms {
  return {
    seats: terms.seats,
    minBuyIn: BigInt(terms.minBuy),
    maxBuyIn: BigInt(terms.maxBuy),
    smallBlind: BigInt(terms.smallBlind),
    levelSeconds: terms.levelSeconds,
    lateSeconds: terms.lateSeconds,
    royaltyBps: terms.royaltyBps,
    payoutBps: terms.payoutBps,
  };
}

/**
 * Poker for the page that calls it: the list of tables and, for the table
 * at `id`, how you see it, its chat and its news, all over the live socket
 * (server/utils/pokerRoom.ts), which deals. The money moves go to the
 * program (open a table, buy chips, leave before the first hand); after
 * each, the server is told to read the table from the chain, which is where
 * it takes chips from.
 *
 * A seat belongs to a wallet. To move, this socket proves the wallet with
 * the profile's sign-in (`signedIn`); without it the page watches.
 */
export function usePoker(id: Ref<string | null>) {
  const { t } = useI18n();
  const { status, onEvent } = useLive();
  const { client, programAddress } = useSolana();
  const { address: wallet } = useWallet();
  const { signedIn, logIn } = useProfile();
  const chips = useChips();
  const sound = useSound();

  const tables = ref<PokerSummary[] | null>(null);
  /** The table: undefined until the server answers, null if there is none. */
  const view = shallowRef<PokerView | null | undefined>(undefined);
  const chat = ref<PokerChat[]>([]);
  /** The hands that ended, oldest first. */
  const hands = ref<PokerHand[]>([]);
  const game = ref<Game | null>(null);
  const notSetUp = ref(false);
  const paused = ref(false);
  /** Why the game's settings could not be read; tried again every few seconds. */
  const error = ref<string | null>(null);
  const busy = ref(false);
  const news = new Set<(news: PokerNews) => void>();

  /** When the view came in, to count its clocks down between messages. */
  let seenAt = 0;
  const now = ref(Date.now());
  const elapsed = computed(() => now.value - seenAt);
  const left = (ms: number | null | undefined) => (ms == null ? null : Math.max(0, ms - elapsed.value));
  /** The mover's time left, from 1 (all of it) down to 0. */
  const clock = computed(() => (left(view.value?.ms) ?? 0) / (POKER_TURN_SECONDS * 1000));
  const startSeconds = computed(() => {
    const ms = left(view.value?.startMs);
    return ms === null ? null : Math.ceil(ms / 1000);
  });
  const levelMs = computed(() => left(view.value?.levelMs));
  const lateMs = computed(() => left(view.value?.lateMs));

  const send = (message: object) => sendLive({ t: 'pk', ...message });

  /** Your seat by your wallet, whether or not this socket proved it. */
  const seat = computed(() => {
    const at = view.value?.seats.findIndex((s) => s?.a === wallet.value) ?? -1;
    return wallet.value && at !== -1 ? at : null;
  });
  /** You sit here but the table does not know this socket is you yet. */
  const mustSignIn = computed(() => seat.value !== null && view.value?.you == null);

  function watchTable() {
    if (status.value !== 'live') return;
    send({ a: 'lobby' });
    if (!id.value) return send({ a: 'unwatch' });
    const proof = currentProof();
    send({ a: 'watch', m: id.value, ...(proof && proof.address === wallet.value && { proof }) });
  }

  const stop = onEvent((event) => {
    if (event.t !== 'pk') return;
    if ('l' in event) {
      tables.value = event.l;
      return;
    }
    if (event.id !== id.value) return;
    if ('v' in event) {
      view.value = event.v;
      seenAt = now.value = Date.now();
    } else if ('c' in event) chat.value = event.all ? event.c : [...chat.value, ...event.c].slice(-100);
    else if ('h' in event) hands.value = event.all ? event.h : [...hands.value, ...event.h].slice(-30);
    else for (const listener of news) listener(event.n);
  });

  // The table again on a new connection, another table, another wallet, or once signed in.
  watch(
    [status, id, wallet, signedIn],
    ([, table], [, before]) => {
      if (table !== before) {
        view.value = undefined;
        chat.value = [];
        hands.value = [];
      }
      watchTable();
    },
    { flush: 'post' },
  );

  async function loadGame() {
    const [[gameAddress], [configAddress]] = await Promise.all([
      findGamePda({ kind: POKER }, { programAddress }),
      findConfigPda({ programAddress }),
    ]);
    const [found, config] = await Promise.all([
      client.solucky.accounts.game.fetchMaybe(gameAddress, { commitment: 'confirmed' }),
      client.solucky.accounts.config.fetchMaybe(configAddress, { commitment: 'confirmed' }),
    ]);
    game.value = found.exists ? found.data : null;
    notSetUp.value = !found.exists;
    paused.value = config.exists && config.data.paused;
  }

  // Null once the page is gone: a read failing after that tries no more.
  let retry: ReturnType<typeof setTimeout> | null | undefined;
  function load() {
    loadGame().then(
      () => (error.value = null),
      (cause: unknown) => {
        error.value = t('play.rpcError', { reason: friendlyError(cause, t) });
        if (retry !== null) retry = setTimeout(load, 5_000);
      },
    );
  }

  let timer: ReturnType<typeof setInterval> | undefined;
  onMounted(() => {
    watchTable();
    load();
    timer = setInterval(() => (now.value = Date.now()), 250);
  });
  onBeforeUnmount(() => {
    stop();
    clearInterval(timer);
    clearTimeout(retry ?? undefined);
    retry = null;
    send({ a: 'unwatch' });
  });

  /** Sends one play from the purse, then has the server read the table from the chain. */
  async function transact(
    table: string,
    label: string,
    build: (signer: TransactionSigner, purse: Address) => Promise<Instruction>,
    success: string,
  ) {
    const owner = wallet.value;
    if (busy.value || !owner) return null;
    busy.value = true;
    try {
      const [purse] = await findPursePda({ owner }, { programAddress });
      const signature = await chips.send(label, async (signer) => [[await build(signer, purse)]], success);
      if (signature) {
        sound.play('commit');
        send({ a: 'sync', m: table });
      }
      return signature;
    } finally {
      busy.value = false;
    }
  }

  /** Opens a table with these terms; returns its address once it is on-chain. */
  async function open(terms: PokerTerms) {
    if (!wallet.value) return null;
    // Any unused number: the table's address comes from it and its creator.
    const nonce = BigInt.asUintN(64, BigInt(Date.now()) * 1_000n + BigInt(Math.floor(Math.random() * 1_000)));
    const [[table], [gameAddress]] = await Promise.all([
      findPokerTablePda({ creator: wallet.value, nonce }, { programAddress }),
      findGamePda({ kind: POKER }, { programAddress }),
    ]);
    const signature = await transact(
      table,
      t('poker.tx.opening'),
      (signer, purse) =>
        getOpenPokerTableInstructionAsync(
          { signer, purse, game: gameAddress, pokerTable: table, nonce, terms: chainTerms(terms) },
          { programAddress },
        ),
      t('poker.tx.opened'),
    );
    return signature ? table : null;
  }

  /**
   * Buys in at the table on screen with `amount` chips from the purse: sits
   * at `at`, or adds to your seat. Signs in first, so the table knows the
   * seat is this page's.
   */
  async function buy(at: number, amount: bigint) {
    const table = view.value;
    if (!table || !wallet.value) return null;
    if (!signedIn.value) await logIn().catch(() => {});
    return transact(
      table.id,
      t('poker.tx.buying'),
      (buyer, purse) =>
        getBuyPokerChipsInstructionAsync(
          { buyer, purse, pokerTable: toAddress(table.id), seat: at, amount, terms: chainTerms(table.terms) },
          { programAddress },
        ),
      t('poker.tx.bought'),
    );
  }

  /** Takes your buy-in back before the first hand. */
  function leave() {
    const table = view.value;
    if (!table) return null;
    return transact(
      table.id,
      t('poker.tx.leaving'),
      async (player, purse) =>
        getLeavePokerTableInstruction({ player, purse, pokerTable: toAddress(table.id) }, { programAddress }),
      t('poker.tx.left'),
    );
  }

  /** The creator closes a table nobody sits at. */
  function cancel() {
    const table = view.value;
    if (!table) return null;
    return transact(
      table.id,
      t('poker.tx.cancelling'),
      (signer, purse) =>
        getCancelPokerTableInstructionAsync({ signer, purse, pokerTable: toAddress(table.id) }, { programAddress }),
      t('poker.tx.cancelled'),
    );
  }

  return {
    status,
    tables,
    view,
    chat,
    hands,
    game,
    notSetUp,
    error,
    paused,
    busy,
    wallet,
    signedIn,
    seat,
    mustSignIn,
    clock,
    startSeconds,
    levelMs,
    lateMs,
    /** Signs in with the wallet, so this socket can play its seat and write in the chat. */
    signIn: () => logIn().catch(() => {}),
    act: (move: PokerMove) => send({ a: 'act', move }),
    say: (c: 'v' | 'p', s: string) => send({ a: 'say', c, s }),
    /** Hears the table's news (a player sat, is out, the prizes paid); the returned function stops. */
    onNews(listener: (news: PokerNews) => void) {
      news.add(listener);
      return () => news.delete(listener);
    },
    open,
    buy,
    leave,
    cancel,
  };
}
