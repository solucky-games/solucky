import {
  BLACKJACK,
  findBlackjackTablePda,
  findConfigPda,
  findGamePda,
  findPursePda,
  type Game,
  getCancelBlackjackTableInstructionAsync,
  getJoinBlackjackTableInstructionAsync,
  getLeaveBlackjackTableInstruction,
  getOpenBlackjackTableInstructionAsync,
} from '@solucky/client';
import { type Address, type Instruction, type TransactionSigner, address as toAddress } from '@solana/kit';

import {
  type BlackjackChat,
  type BlackjackInvite,
  type BlackjackTerms,
  type BlackjackView,
  TURN_SECONDS,
} from '~/utils/blackjack';
import type { Who } from '~/utils/profile';

/** What a creator picks for a new table. */
export interface NewBlackjackTable {
  entry: bigint;
  sides: [number, number];
  target: number;
}

/**
 * Blackjack for the page that calls it: the room (every table as a
 * spectator sees it, the players in it, its chat) and, for the table at
 * `id`, how you see it and its chat, all over the live socket
 * (server/utils/blackjackRoom.ts), which deals. The money moves go to the
 * program (open a table, take a seat, leave before the first hand); after
 * each, the server is told to read the table from the chain, which is where
 * it takes the seats from.
 *
 * A seat belongs to a wallet. To move, this socket proves the wallet with
 * the profile's sign-in (`signedIn`); without it the page watches.
 */
export function useBlackjack(id: Ref<string | null>) {
  const { t } = useI18n();
  const { status, onEvent } = useLive();
  const { isMuted } = useMuted();
  const { client, programAddress } = useSolana();
  const { address: wallet } = useWallet();
  const { signedIn, logIn, me } = useProfile();
  const chips = useChips();
  const sound = useSound();

  const tables = ref<BlackjackView[] | null>(null);
  const people = ref<Who[]>([]);
  /** The table: undefined until the server answers, null if there is none. */
  const view = shallowRef<BlackjackView | null | undefined>(undefined);
  /** The chat on screen: the table's, or the room's without one. */
  const chat = ref<BlackjackChat[]>([]);
  const game = ref<Game | null>(null);
  const notSetUp = ref(false);
  const paused = ref(false);
  /** Why the game's settings could not be read; tried again every few seconds. */
  const error = ref<string | null>(null);
  const busy = ref(false);
  const invites = new Set<(invite: BlackjackInvite) => void>();

  /** When the view came in, to count its clock down between messages. */
  let seenAt = 0;
  const now = ref(Date.now());
  /** The mover's time left, from 1 (all of it) down to 0. */
  const clock = computed(() => Math.max(0, (view.value?.ms ?? 0) - (now.value - seenAt)) / (TURN_SECONDS * 1000));

  const send = (message: object) => sendLive({ t: 'bj', ...message });

  /** Your seat by your wallet, whether or not this socket proved it. */
  const seat = computed(() => {
    const at = view.value?.seats.findIndex((s) => s?.a === wallet.value) ?? -1;
    return wallet.value && at !== -1 ? at : null;
  });
  /** You sit here but the table does not know this socket is you yet. */
  const mustSignIn = computed(() => seat.value !== null && view.value?.you == null);

  function enter() {
    if (status.value !== 'live') return;
    const found = currentProof();
    const proof = found && found.address === wallet.value ? { proof: found } : {};
    send({ a: 'lobby', ...proof });
    send(id.value ? { a: 'watch', m: id.value, ...proof } : { a: 'unwatch' });
  }

  const stop = onEvent((event) => {
    if (event.t !== 'bj') return;
    if ('l' in event) tables.value = event.l;
    else if ('p' in event) people.value = event.p;
    else if ('inv' in event) {
      if (!isMuted(event.inv.from.a)) for (const listener of invites) listener(event.inv);
    } else if (event.id !== (id.value ?? 'lobby')) return;
    else if ('v' in event) {
      view.value = event.v;
      seenAt = now.value = Date.now();
    } else chat.value = event.all ? event.c : [...chat.value, ...event.c].slice(-100);
  });

  // The room again on a new connection, another table, another wallet, once signed in, or under a new name.
  watch(
    [status, id, wallet, signedIn, () => me.value?.name],
    ([, table], [, before]) => {
      if (table !== before) {
        view.value = undefined;
        chat.value = [];
      }
      enter();
    },
    { flush: 'post' },
  );

  async function loadGame() {
    const [[gameAddress], [configAddress]] = await Promise.all([
      findGamePda({ kind: BLACKJACK }, { programAddress }),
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
    enter();
    load();
    timer = setInterval(() => (now.value = Date.now()), 250);
  });
  onBeforeUnmount(() => {
    stop();
    clearInterval(timer);
    clearTimeout(retry ?? undefined);
    retry = null;
    send({ a: 'leave' });
  });

  /** Sends one play from the purse, then has the server read the table from the chain. */
  async function transact(
    table: string,
    label: string,
    build: (signer: TransactionSigner, purse: Address) => Promise<Instruction[]>,
    success: string,
  ) {
    const owner = wallet.value;
    if (busy.value || !owner) return null;
    busy.value = true;
    try {
      // The table must know the seat is this page's: the sign-in comes before the money.
      if (!signedIn.value) await logIn().catch(() => {});
      const [purse] = await findPursePda({ owner }, { programAddress });
      const signature = await chips.send(label, async (signer) => [await build(signer, purse)], success);
      if (signature) {
        sound.play('chips');
        send({ a: 'sync', m: table });
      }
      return signature;
    } finally {
      busy.value = false;
    }
  }

  const joinAt = (player: TransactionSigner, purse: Address, table: string, at: number, entry: bigint) =>
    getJoinBlackjackTableInstructionAsync(
      { player, purse, blackjackTable: toAddress(table), seat: at, entry },
      { programAddress },
    );

  /** Opens a table and takes its first seat, in one transaction; returns its address once it is on-chain. */
  async function open(terms: NewBlackjackTable) {
    if (!wallet.value) return null;
    // Any unused number: the table's address comes from it and its creator.
    const nonce = BigInt.asUintN(64, BigInt(Date.now()) * 1_000n + BigInt(Math.floor(Math.random() * 1_000)));
    const [[table], [gameAddress]] = await Promise.all([
      findBlackjackTablePda({ creator: wallet.value, nonce }, { programAddress }),
      findGamePda({ kind: BLACKJACK }, { programAddress }),
    ]);
    const signature = await transact(
      table,
      t('blackjack.tx.opening'),
      async (signer, purse) => [
        await getOpenBlackjackTableInstructionAsync(
          {
            signer,
            purse,
            game: gameAddress,
            blackjackTable: table,
            nonce,
            ...terms,
            sides: Uint8Array.from(terms.sides),
          },
          { programAddress },
        ),
        await joinAt(signer, purse, table, 0, terms.entry),
      ],
      t('blackjack.tx.opened'),
    );
    return signature ? table : null;
  }

  /** Takes the free seat `at` of a table for its entry. */
  function join(table: { id: string; terms: BlackjackTerms }, at: number) {
    return transact(
      table.id,
      t('blackjack.tx.joining'),
      async (signer, purse) => [await joinAt(signer, purse, table.id, at, BigInt(table.terms.entry))],
      t('blackjack.tx.joined'),
    );
  }

  /** Takes your entry back before the first hand. */
  function leave() {
    const table = view.value;
    if (!table) return null;
    return transact(
      table.id,
      t('blackjack.tx.leaving'),
      async (player, purse) => [
        getLeaveBlackjackTableInstruction({ player, purse, blackjackTable: toAddress(table.id) }, { programAddress }),
      ],
      t('blackjack.tx.left'),
    );
  }

  /** The creator closes a table nobody sits at. */
  function cancel() {
    const table = view.value;
    if (!table) return null;
    return transact(
      table.id,
      t('blackjack.tx.cancelling'),
      async (signer, purse) => [
        await getCancelBlackjackTableInstructionAsync(
          { signer, purse, blackjackTable: toAddress(table.id) },
          { programAddress },
        ),
      ],
      t('blackjack.tx.cancelled'),
    );
  }

  return {
    status,
    tables,
    people,
    view,
    chat,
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
    /** Signs in with the wallet, so this socket can play its seat, write in the chat and be seen in the room. */
    signIn: () => logIn().catch(() => {}),
    hit: () => {
      const mine = view.value?.you == null ? null : view.value.seats[view.value.you];
      if (mine) send({ a: 'act', move: { a: 'hit', n: mine.cards.length } });
    },
    stand: () => send({ a: 'act', move: { a: 'stand' } }),
    say: (c: 'v' | 'p', s: string) => send({ a: 'say', c, s }),
    /** Invites a player in the room to the open table you sit at. */
    invite: (to: string) => send({ a: 'invite', to }),
    /** Hears the invitations to a table; the returned function stops. */
    onInvite(listener: (invite: BlackjackInvite) => void) {
      invites.add(listener);
      return () => invites.delete(listener);
    },
    open,
    join,
    leave,
    cancel,
  };
}
