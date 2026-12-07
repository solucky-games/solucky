import {
  BACCARAT,
  findConfigPda,
  findGamePda,
  findPursePda,
  findTablePda,
  type Game,
  getCancelTableInstructionAsync,
  getDealTableInstruction,
  getJoinTableInstructionAsync,
  getLeaveTableInstruction,
  getOpenTableInstructionAsync,
  getStartTableInstruction,
  Side,
  withPurses,
} from '@solucky/client';
import { type Address, type Instruction, type TransactionSigner, address as toAddress } from '@solana/kit';

import type { BaccaratChat, BaccaratHand, BaccaratInvite, BaccaratView } from '~/utils/baccarat';
import { sideAt } from '~/utils/baccarat';
import type { Who } from '~/utils/profile';

/** What a creator picks for a new table. */
export interface NewBaccaratTable {
  entry: bigint;
  sides: [number, number];
  /** Hands the table plays, 0 for no limit. */
  rounds: number;
  /** The creator's own seat (0 Player, 1 Banker), or null to only host. */
  side: 0 | 1 | null;
}

const SIDES = [Side.Player, Side.Banker] as const;

/**
 * Baccarat for the page that calls it: the room (every table, the players
 * in it, its chat) and, for the table at `id`, its seats, its chat and the
 * hands it played, all over the live socket (server/utils/baccaratRoom.ts).
 * The room only relays what it reads on-chain: every move here is a
 * transaction to the program (open a table, take a seat, leave, start, end
 * it), paid in chips from the purse (never bonus), and after each the
 * server is told to read the table again.
 *
 * Anyone watches. Signing in with the profile (`signedIn`) puts the player
 * among the room's people and lets them write and invite.
 */
export function useBaccarat(id: Ref<string | null>) {
  const { t } = useI18n();
  const { status, onEvent } = useLive();
  const { isMuted } = useMuted();
  const { client, programAddress } = useSolana();
  const { address: wallet } = useWallet();
  const { signedIn, logIn } = useProfile();
  const chips = useChips();

  const tables = ref<BaccaratView[] | null>(null);
  const people = ref<Who[]>([]);
  /** The table: undefined until the server answers, null if there is none. */
  const view = shallowRef<BaccaratView | null | undefined>(undefined);
  /** The chat on screen: the table's, or the room's without one. */
  const chat = ref<BaccaratChat[]>([]);
  /** The hands the table played, oldest first. */
  const hands = ref<BaccaratHand[]>([]);
  const game = ref<Game | null>(null);
  const notSetUp = ref(false);
  const paused = ref(false);
  /** Why the game's settings could not be read; tried again every few seconds. */
  const error = ref<string | null>(null);
  const busy = ref(false);
  const invites = new Set<(invite: BaccaratInvite) => void>();

  const send = (message: object) => sendLive({ t: 'bc', ...message });

  /** Your side at the table (0 Player, 1 Banker), or null. */
  const side = computed(() => (view.value ? sideAt(view.value, wallet.value) : null));
  const isCreator = computed(() => !!wallet.value && view.value?.creator.a === wallet.value);

  function enter() {
    if (status.value !== 'live') return;
    const found = currentProof();
    const proof = found && found.address === wallet.value ? { proof: found } : {};
    send({ a: 'lobby', ...proof });
    send(id.value ? { a: 'watch', m: id.value, ...proof } : { a: 'unwatch' });
  }

  const stop = onEvent((event) => {
    if (event.t !== 'bc') return;
    if ('l' in event) tables.value = event.l;
    else if ('p' in event) people.value = event.p;
    else if ('inv' in event) {
      if (!isMuted(event.inv.from.a)) for (const listener of invites) listener(event.inv);
    } else if (event.id !== (id.value ?? 'lobby')) return;
    else if ('v' in event) view.value = event.v;
    else if ('h' in event) hands.value = event.all ? event.h : [...hands.value, ...event.h].slice(-60);
    else chat.value = event.all ? event.c : [...chat.value, ...event.c].slice(-100);
  });

  // The room again on a new connection, another table, another wallet, or once signed in.
  watch(
    [status, id, wallet, signedIn],
    ([, table], [, before]) => {
      if (table !== before) {
        view.value = undefined;
        chat.value = [];
        hands.value = [];
      }
      enter();
    },
    { flush: 'post' },
  );

  async function loadGame() {
    const [[gameAddress], [configAddress]] = await Promise.all([
      findGamePda({ kind: BACCARAT }, { programAddress }),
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

  onMounted(() => {
    enter();
    load();
  });
  onBeforeUnmount(() => {
    stop();
    clearTimeout(retry ?? undefined);
    retry = null;
    send({ a: 'leave' });
  });

  /** Sends one play, then has the server read the table from the chain. */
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
      if (signature) send({ a: 'sync', m: table });
      return signature;
    } finally {
      busy.value = false;
    }
  }

  /** Opens a table, with the creator's seat if they took one; returns its address once it is on-chain. */
  async function open(terms: NewBaccaratTable) {
    if (!wallet.value) return null;
    // Any unused number: the table's address comes from it and its creator.
    const nonce = BigInt.asUintN(64, BigInt(Date.now()) * 1_000n + BigInt(Math.floor(Math.random() * 1_000)));
    const [[table], [gameAddress]] = await Promise.all([
      findTablePda({ creator: wallet.value, nonce }, { programAddress }),
      findGamePda({ kind: BACCARAT }, { programAddress }),
    ]);
    const signature = await transact(
      table,
      t('baccarat.tx.opening'),
      (signer, purse) =>
        getOpenTableInstructionAsync(
          {
            signer,
            purse,
            game: gameAddress,
            table,
            nonce,
            entry: terms.entry,
            sides: Uint8Array.from(terms.sides),
            rounds: terms.rounds,
            side: terms.side === null ? null : SIDES[terms.side],
          },
          { programAddress },
        ),
      t('baccarat.tx.opened'),
    );
    return signature ? table : null;
  }

  /** Pays the entry for a seat on a side, at the terms shown: a table changed since is refused (`TableChanged`). */
  async function join(table: Pick<BaccaratView, 'id' | 'entry' | 'feeBps'>, at: 0 | 1) {
    const signature = await transact(
      table.id,
      t('baccarat.tx.joining'),
      (signer, purse) =>
        getJoinTableInstructionAsync(
          {
            signer,
            purse,
            table: toAddress(table.id),
            side: SIDES[at],
            entry: BigInt(table.entry),
            feeBps: table.feeBps,
          },
          { programAddress },
        ),
      t('baccarat.tx.joined'),
    );
    return signature;
  }

  /** Takes your entry back before the hand starts. */
  function leave() {
    const table = view.value;
    if (!table) return null;
    return transact(
      table.id,
      t('baccarat.tx.leaving'),
      async (signer, purse) =>
        getLeaveTableInstruction({ signer, purse, table: toAddress(table.id) }, { programAddress }),
      t('baccarat.tx.left'),
    );
  }

  /** The creator starts the hand before the table is full. */
  function start() {
    const table = view.value;
    if (!table) return null;
    return transact(
      table.id,
      t('baccarat.tx.starting'),
      async (signer, purse) =>
        getStartTableInstruction({ signer, purse, table: toAddress(table.id) }, { programAddress }),
      t('baccarat.tx.started'),
    );
  }

  /** The players a table's deal or cancel pays: its seated wallets, in seat order. */
  const seated = (table: BaccaratView) => table.seats.flat().flatMap((seat) => (seat ? [toAddress(seat.a)] : []));

  /** The creator ends the table between hands: whoever is seated gets the entry back. */
  function cancel() {
    const table = view.value;
    if (!table) return null;
    return transact(
      table.id,
      t('baccarat.tx.cancelling'),
      async (signer, purse) =>
        withPurses(
          await getCancelTableInstructionAsync({ signer, purse, table: toAddress(table.id) }, { programAddress }),
          // After a deal the seats are that hand's players, already paid.
          table.status === 'open' ? seated(table) : [],
          { programAddress },
        ),
      t('baccarat.tx.cancelled'),
    );
  }

  /** Deals the hand yourself: the server does it within seconds, this is for when it has not. */
  function deal() {
    const table = view.value;
    if (!table) return null;
    return transact(
      table.id,
      t('baccarat.tx.dealing'),
      async () =>
        withPurses(
          getDealTableInstruction(
            {
              table: toAddress(table.id),
              creatorPurse: (await findPursePda({ owner: toAddress(table.creator.a) }, { programAddress }))[0],
            },
            { programAddress },
          ),
          seated(table),
          { programAddress },
        ),
      t('baccarat.tx.dealt'),
    );
  }

  return {
    status,
    tables,
    people,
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
    side,
    isCreator,
    /** Signs in with the wallet, to write in the chat, be seen in the room and invite. */
    signIn: () => logIn().catch(() => {}),
    say: (c: 'v' | 'p', s: string) => send({ a: 'say', c, s }),
    /** Invites a player in the room to the table you host or sit at. */
    invite: (to: string) => send({ a: 'invite', to }),
    /** Hears the invitations to a table; the returned function stops. */
    onInvite(listener: (invite: BaccaratInvite) => void) {
      invites.add(listener);
      return () => invites.delete(listener);
    },
    open,
    join,
    leave,
    start,
    cancel,
    deal,
  };
}
