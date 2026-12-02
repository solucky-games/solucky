import type { Account } from '@solana/kit';
import {
  BACCARAT,
  fetchTables,
  findConfigPda,
  findGamePda,
  findTablePda,
  type Game,
  isDealable,
  Side,
  type Table,
  TableStatus,
} from '@solucky/client';

/** How often the page reads the tables, while it is visible. */
const POLL_MS = 4_000;

/**
 * Baccarat, one player against another, for the page that calls it: the
 * game's minimum stake and fee, the tables (an open one waits in the lobby,
 * a joined one for its slot, a dealt one an hour before it closes) and the
 * moves: open, join, cancel, deal. It reads the chain every few seconds
 * while the page is visible.
 */
// ponytail: each viewer scans every table on its own; a lobby fed by the `_live` socket if that load bites.
export function useBaccarat() {
  const { t } = useI18n();
  const { client, programAddress } = useSolana();
  const { address: wallet, refreshBalance } = useWallet();
  const { run } = useTransaction();
  const sound = useSound();

  const game = ref<Game | null>(null);
  /** The program has no baccarat game on this network yet. */
  const notSetUp = ref(false);
  const paused = ref(false);
  const tables = ref<Account<Table>[] | null>(null);
  const slot = ref(0n);
  const error = ref<string | null>(null);
  const busy = ref(false);

  async function load() {
    const [[gameAddress], [configAddress]] = await Promise.all([
      findGamePda({ kind: BACCARAT }, { programAddress }),
      findConfigPda({ programAddress }),
    ]);
    const [found, config, all, current] = await Promise.all([
      client.solucky.accounts.game.fetchMaybe(gameAddress, { commitment: 'confirmed' }),
      client.solucky.accounts.config.fetchMaybe(configAddress, { commitment: 'confirmed' }),
      fetchTables(client.rpc, {}, programAddress),
      client.rpc.getSlot({ commitment: 'confirmed' }).send(),
    ]);
    game.value = found.exists ? found.data : null;
    notSetUp.value = !found.exists;
    paused.value = config.exists && config.data.paused;
    tables.value = all;
    slot.value = current;
    error.value = null;
  }

  function refresh() {
    return load().catch((cause: unknown) => {
      error.value = t('play.rpcError', { reason: friendlyError(cause, t) });
    });
  }

  if (import.meta.client) {
    void refresh();
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible' && !busy.value) void refresh();
    }, POLL_MS);
    onScopeDispose(() => clearInterval(timer));
  }

  const isMine = (table: Table) => !!wallet.value && (table.opener === wallet.value || table.joiner === wallet.value);
  /** Open tables someone else can take, oldest first: the first to wait is the first served. */
  const lobby = computed(() =>
    (tables.value ?? []).filter((table) => table.data.status === TableStatus.Open && !isMine(table.data)).reverse(),
  );
  /** The tables you opened or joined, newest first. */
  const mine = computed(() => (tables.value ?? []).filter((table) => isMine(table.data)));

  /** Sends one move, then reads the tables again. */
  async function act(label: string, send: Parameters<typeof run>[1], success: string) {
    if (busy.value || !wallet.value) return null;
    busy.value = true;
    try {
      const signature = await run(label, send, success);
      if (signature) sound.play('commit');
      await refresh();
      void refreshBalance();
      return signature;
    } finally {
      busy.value = false;
    }
  }

  async function open(stake: bigint, side: Side) {
    if (!wallet.value) return null;
    // Any unused number: the table's address comes from it and the opener.
    const nonce = BigInt.asUintN(64, BigInt(Date.now()) * 1_000n + BigInt(Math.floor(Math.random() * 1_000)));
    const [[table], [gameAddress]] = await Promise.all([
      findTablePda({ opener: wallet.value, nonce }, { programAddress }),
      findGamePda({ kind: BACCARAT }, { programAddress }),
    ]);
    return act(
      t('baccarat.tx.opening'),
      (config) =>
        client.solucky.instructions
          .openTable({ opener: client.payer, game: gameAddress, table, nonce, stake, side })
          .sendTransaction(config),
      t('baccarat.tx.opened'),
    );
  }

  /** Takes the other side at the stake shown: a table changed since fails with `TableChanged`. */
  function join({ address, data }: Account<Table>) {
    const side = data.openerSide === Side.Player ? Side.Banker : Side.Player;
    return act(
      t('baccarat.tx.joining'),
      (config) =>
        client.solucky.instructions
          .joinTable({ joiner: client.payer, table: address, stake: data.stake, side })
          .sendTransaction(config),
      t('baccarat.tx.joined'),
    );
  }

  function cancel({ address }: Account<Table>) {
    return act(
      t('baccarat.tx.cancelling'),
      (config) =>
        client.solucky.instructions.cancelTable({ opener: client.payer, table: address }).sendTransaction(config),
      t('baccarat.tx.cancelled'),
    );
  }

  /** Deals a joined table whose slot passed. Past the slot's window the program pins a new one instead. */
  function deal({ address, data }: Account<Table>) {
    return act(
      t('baccarat.tx.dealing'),
      (config) =>
        client.solucky.instructions
          .dealTable({ table: address, opener: data.opener, joiner: data.joiner })
          .sendTransaction(config),
      t('baccarat.tx.dealt'),
    );
  }

  return {
    game,
    notSetUp,
    paused,
    tables,
    lobby,
    mine,
    slot,
    error,
    busy,
    wallet,
    open,
    join,
    cancel,
    deal,
    dealable: (table: Table) => isDealable(table, slot.value),
  };
}
