import {
  type Account,
  type Address,
  address as toAddress,
  createSignerFromKeyPair,
  generateKeyPair,
  type Instruction,
  type KeyPairSigner,
} from '@solana/kit';
import {
  applyMove,
  fetchMatches,
  fetchMaybeMatch,
  findConfigPda,
  findGamePda,
  findQueensMatchPda,
  flagFell,
  type Game,
  getCancelMatchInstruction,
  getClaimTimeoutInstruction,
  getDealMatchInstruction,
  getJoinMatchInstructionAsync,
  getKeepMatchInstruction,
  getOfferDrawInstruction,
  getOpenMatchInstructionAsync,
  getPlayMoveInstruction,
  getResignMatchInstruction,
  getSettleMatchInstruction,
  getTransferSolInstruction,
  isJoinable,
  legalMoves,
  type Match,
  MatchStatus,
  opensMatch,
  QUEENS,
  QUEENS_STAKES,
  QUEENS_WAIT_SLOTS,
  type QueensMove,
  seatIn,
  SLOT_MS,
  slotsLeft,
} from '@solucky/client';

import { loadSessionKey, saveSessionKey, sessionKeyId } from '../utils/keyStore';
import { sendQuick } from '../utils/walletSend';

/** How often the lobby reads the matches, and a match's page its match, while visible. */
const LOBBY_MS = 4_000;
const MATCH_MS = 1_000;
/** What the move key holds for network fees: ◎0.005, a thousand moves. Topped up when it falls under ◎0.0015. */
const KEY_FLOAT = 5_000_000n;
const KEY_LOW = 1_500_000n;
/** The network fee of a transaction with one signature and no priority fee. */
const BASE_FEE = 5_000n;
/** The compute limit of a move, about twice the most a mate among many pieces took in the program's tests. */
const MOVE_UNITS = 120_000;
const NOBODY = toAddress('11111111111111111111111111111111');

/** The 3D board's looks to pick from: its pieces' set and its board, the first of each by default. */
export const QUEENS_PIECE_SETS = ['casino', 'marble', 'simple'] as const;
export const QUEENS_BOARDS = ['felt', 'wood', 'marble'] as const;
export interface QueensLook {
  pieces: (typeof QUEENS_PIECE_SETS)[number];
  board: (typeof QUEENS_BOARDS)[number];
}
const LOOK_KEY = 'solucky:queens-look';
const look = reactive<QueensLook>({ pieces: 'casino', board: 'felt' });
let lookLoaded = false;

/** The 3D board's look, kept in the browser as `<pieces>/<board>`. */
export function useQueensLook() {
  if (import.meta.client && !lookLoaded) {
    lookLoaded = true;
    try {
      const [pieces, board] = (localStorage.getItem(LOOK_KEY) ?? '').split('/') as [never, never];
      if (QUEENS_PIECE_SETS.includes(pieces)) look.pieces = pieces;
      if (QUEENS_BOARDS.includes(board)) look.board = board;
    } catch {
      // The default look, for this visit.
    }
  }

  function set(change: Partial<QueensLook>) {
    Object.assign(look, change);
    try {
      localStorage.setItem(LOOK_KEY, `${look.pieces}/${look.board}`);
    } catch {
      // Applied for this visit only.
    }
  }

  return { look: readonly(look), set };
}

/** A mode: the index of its stake and of its clock. */
export interface QueensMode {
  stake: number;
  time: number;
}

const key = shallowRef<KeyPairSigner | null>(null);
let keyOf: string | null = null;

/**
 * The key this browser keeps to make a wallet's moves in Queens without a
 * prompt each time: the match names it, and the program lets it move, offer
 * a draw, resign and keep a match waiting, nothing else. It pays its moves'
 * network fees from a small float the wallet tops up when it joins a match.
 */
function useMoveKey() {
  const { client, cluster, programAddress } = useSolana();
  const { address: wallet } = useWallet();
  const id = (owner: string) => `queens:${sessionKeyId(cluster, programAddress, owner)}`;

  /** The wallet's key in this browser, or null if it has none (or cannot keep one). */
  async function load(): Promise<KeyPairSigner | null> {
    const owner = wallet.value;
    if (!owner) return null;
    if (keyOf !== owner) {
      const pair = await loadSessionKey(id(owner)).catch(() => null);
      if (wallet.value !== owner) return null;
      keyOf = owner;
      key.value = pair ? await createSignerFromKeyPair(pair) : null;
    }
    return key.value;
  }

  async function ensure(): Promise<KeyPairSigner> {
    const found = await load();
    if (found) return found;
    // Non-extractable: the page can sign with it, never read it.
    const pair = await generateKeyPair();
    await saveSessionKey(id(wallet.value!), pair);
    key.value = await createSignerFromKeyPair(pair);
    return key.value;
  }

  /** The transfer that refills the key's float from the wallet, if it runs low. */
  async function topUp(signer: KeyPairSigner): Promise<Instruction[]> {
    const { value: balance } = await client.rpc.getBalance(signer.address, { commitment: 'confirmed' }).send();
    if (balance >= KEY_LOW) return [];
    return [
      getTransferSolInstruction({ source: client.payer, destination: signer.address, amount: KEY_FLOAT - balance }),
    ];
  }

  return { key, load, ensure, topUp };
}

/**
 * Queens' lobby, for the page that calls it: the game's entry and fee, the
 * matches (waiting, being played, lately over) and the ways in: play a mode
 * (take the seat of whoever waits in it, or open a match and wait), a
 * rematch kept for one wallet, and cancelling a wait. It reads the chain
 * every few seconds while the page is visible; with `watching` off it only
 * gives the ways in (a match's page, for its rematch).
 */
// ponytail: each viewer scans every match on its own; a lobby fed by the `_live` socket if that load bites.
export function useQueens({ watching = true } = {}) {
  const { t } = useI18n();
  const { client, programAddress } = useSolana();
  const { address: wallet, refreshBalance } = useWallet();
  const { run } = useTransaction();
  const moveKey = useMoveKey();

  const game = ref<Game | null>(null);
  /** The program has no Queens game on this network yet. */
  const notSetUp = ref(false);
  const paused = ref(false);
  const matches = ref<Account<Match>[] | null>(null);
  const slot = ref(0n);
  const error = ref<string | null>(null);
  const busy = ref(false);

  async function load() {
    const [[gameAddress], [configAddress]] = await Promise.all([
      findGamePda({ kind: QUEENS }, { programAddress }),
      findConfigPda({ programAddress }),
    ]);
    const [found, config, all, current] = await Promise.all([
      client.solucky.accounts.game.fetchMaybe(gameAddress, { commitment: 'confirmed' }),
      client.solucky.accounts.config.fetchMaybe(configAddress, { commitment: 'confirmed' }),
      fetchMatches(client.rpc, {}, programAddress),
      client.rpc.getSlot({ commitment: 'confirmed' }).send(),
    ]);
    game.value = found.exists ? found.data : null;
    notSetUp.value = !found.exists;
    paused.value = config.exists && config.data.paused;
    matches.value = all;
    slot.value = current;
    error.value = null;
  }

  function refresh() {
    return load().catch((cause: unknown) => {
      error.value = t('play.rpcError', { reason: friendlyError(cause, t) });
    });
  }

  if (import.meta.client && watching) {
    void refresh();
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible' && !busy.value) void refresh();
    }, LOBBY_MS);
    onScopeDispose(() => clearInterval(timer));
  }

  const isMine = (match: Match) => !!wallet.value && match.players.includes(wallet.value);
  const all = computed(() => matches.value ?? []);
  /** Matches anyone can sit down at, the first to wait first. */
  const open = computed(() =>
    all.value
      .filter(({ data }) => isJoinable(data, slot.value) && data.players[1] === NOBODY && !isMine(data))
      .sort((a, b) => Number(a.data.expiresSlot - b.data.expiresSlot)),
  );
  /** Your own: waiting (a rematch kept for you too), dealing or being played. */
  const mine = computed(() => all.value.filter(({ data }) => data.status <= MatchStatus.Over && isMine(data)));
  /** Being played now, to watch. */
  const live = computed(() => all.value.filter(({ data }) => data.status === MatchStatus.Playing));
  /** Over within the hour (a match closes an hour after it ends), the latest first. */
  const recent = computed(() => all.value.filter(({ data }) => data.status >= MatchStatus.Over));

  const stakeOf = (tier: number) => (game.value ? game.value.ticketPrice * QUEENS_STAKES[tier]! : null);
  const waitingIn = (mode: QueensMode) =>
    open.value.find(({ data }) => data.stakeTier === mode.stake && data.timeTier === mode.time) ?? null;

  /** Sends one wallet transaction, then reads the matches again. Returns whether it landed. */
  async function act(label: string, send: Parameters<typeof run>[1], success: string) {
    if (busy.value || !wallet.value) return false;
    busy.value = true;
    try {
      const signature = await run(label, send, success);
      if (watching) await refresh();
      void refreshBalance();
      return !!signature;
    } finally {
      busy.value = false;
    }
  }

  /** Opens a match in `mode` and waits in it: for anyone, or for `invited` alone (a rematch). */
  async function openMatch(mode: QueensMode, invited: Address = NOBODY): Promise<Address | null> {
    if (!wallet.value) return null;
    const signer = await moveKey.ensure();
    // Any unused number: the match's address comes from it and the opener.
    const nonce = BigInt.asUintN(64, BigInt(Date.now()) * 1_000n + BigInt(Math.floor(Math.random() * 1_000)));
    const [[queensMatch], [gameAddress]] = await Promise.all([
      findQueensMatchPda({ opener: wallet.value, nonce }, { programAddress }),
      findGamePda({ kind: QUEENS }, { programAddress }),
    ]);
    const landed = await act(
      t('queens.tx.opening'),
      async (config) =>
        client.sendTransaction(
          [
            await getOpenMatchInstructionAsync(
              {
                opener: client.payer,
                game: gameAddress,
                queensMatch,
                nonce,
                stakeTier: mode.stake,
                timeTier: mode.time,
                delegate: signer.address,
                invited,
              },
              { programAddress },
            ),
            ...(await moveKey.topUp(signer)),
          ],
          config,
        ),
      t('queens.tx.opened'),
    );
    // The server reads it and tells the invited player.
    if (landed && invited !== NOBODY) sendLive({ t: 'qm', m: queensMatch });
    return landed ? queensMatch : null;
  }

  /**
   * Takes the second seat at the stake and fee shown: a match changed since fails with `MatchChanged`.
   * With `leaving`, your own waiting match, cancels that one in the same transaction: two players who
   * opened a match each at the same moment get to one board, and if both swap at once only the first lands.
   */
  async function joinMatch({ address, data }: Account<Match>, leaving?: Address): Promise<Address | null> {
    if (!wallet.value) return null;
    const signer = await moveKey.ensure();
    const landed = await act(
      t('queens.tx.joining'),
      async (config) =>
        client.sendTransaction(
          [
            ...(leaving
              ? [
                  getCancelMatchInstruction(
                    { signer: client.payer, queensMatch: leaving, opener: client.payer.address },
                    { programAddress },
                  ),
                ]
              : []),
            await getJoinMatchInstructionAsync(
              {
                joiner: client.payer,
                queensMatch: address,
                delegate: signer.address,
                stake: data.stake,
                feeBps: data.feeBps,
              },
              { programAddress },
            ),
            ...(await moveKey.topUp(signer)),
          ],
          config,
        ),
      t('queens.tx.joined'),
    );
    if (landed) sendLive({ t: 'qm', m: address });
    return landed ? address : null;
  }

  /** Plays a mode: sits down with whoever waits in it, or opens a match and waits. */
  async function play(mode: QueensMode): Promise<Address | null> {
    // Someone may have sat down since the last look.
    await refresh();
    const waiting = waitingIn(mode);
    return waiting ? joinMatch(waiting) : openMatch(mode);
  }

  return {
    game,
    notSetUp,
    paused,
    slot,
    error,
    busy,
    wallet,
    open,
    mine,
    live,
    recent,
    stakeOf,
    waitingIn,
    play,
    openMatch,
    joinMatch,
    refresh,
  };
}

/**
 * One match, for its page: the account as the chain has it (read every
 * second while it is played, and at once when the other page says it
 * changed), the clocks, your seat and your legal moves, and what you can do:
 * move, offer a draw, resign, cancel a wait. A seated page also does the
 * steps anyone may do, so a match never waits for the crank: it deals, ends
 * the match when a clock runs out, pays it, and keeps its own wait alive.
 * Moves are signed by the browser's move key and sent without a prompt; a
 * browser that lost the key asks the wallet.
 */
export function useQueensMatch(matchAddress: Ref<Address | null>) {
  const { t } = useI18n();
  const toast = useToast();
  const { client, programAddress } = useSolana();
  const { address: wallet, refreshBalance } = useWallet();
  const { run } = useTransaction();
  const { status: live, onEvent } = useLive();
  const { signedIn } = useProfile();
  const moveKey = useMoveKey();

  const match = ref<Match | null>(null);
  /** The address holds no match: never opened, cancelled, or closed an hour after it ended. */
  const missing = ref(false);
  const error = ref<string | null>(null);
  /** A move of yours on its way, played at ply `ply`: shown on the board until the chain has it. */
  const pending = ref<(QueensMove & { ply: number }) | null>(null);
  const busy = ref(false);
  /** The cluster's slot when the match was last read, and when that was here. */
  const read = ref({ slot: 0n, at: 0 });
  const tick = ref(0);
  /** Once the match is over: a match waiting between the same two players, opened by either. */
  const rematch = ref<Account<Match> | null>(null);

  async function findRematch() {
    const data = match.value;
    const me = wallet.value;
    if (!data || !me || data.status < MatchStatus.Over || !data.players.includes(me)) return;
    const other = data.players.find((player) => player !== me)!;
    const [mine, theirs] = await Promise.all([
      fetchMatches(client.rpc, { status: MatchStatus.Waiting, opener: me, joiner: other }, programAddress),
      fetchMatches(client.rpc, { status: MatchStatus.Waiting, opener: other, joiner: me }, programAddress),
    ]);
    rematch.value = mine[0] ?? theirs[0] ?? null;
  }

  async function load() {
    const address = matchAddress.value;
    if (!address) return;
    const [found, slot] = await Promise.all([
      fetchMaybeMatch(client.rpc, address, { commitment: 'confirmed' }),
      client.rpc.getSlot({ commitment: 'confirmed' }).send(),
    ]);
    if (matchAddress.value !== address) return;
    // An older read must not undo a newer one.
    if (found.exists && match.value && found.data.plies < match.value.plies) return;
    match.value = found.exists ? found.data : null;
    missing.value = !found.exists;
    read.value = { slot, at: Date.now() };
    error.value = null;
  }

  function refresh() {
    return load().catch((cause: unknown) => {
      error.value = t('play.rpcError', { reason: friendlyError(cause, t) });
    });
  }

  /** The slot now, counted on from the last read. */
  const slot = computed(() => {
    void tick.value;
    return read.value.slot + BigInt(Math.max(0, Math.floor((Date.now() - read.value.at) / SLOT_MS)));
  });

  const seat = computed(() => {
    const data = match.value;
    if (!data || !wallet.value) return null;
    // A waiting match's second seat is only kept for a wallet: nobody sits there yet.
    if (data.status === MatchStatus.Waiting) return data.players[0] === wallet.value ? 0 : null;
    return seatIn(data, wallet.value);
  });
  const playing = computed(() => match.value?.status === MatchStatus.Playing);
  /** Your move on its way, while the chain is still at its ply: a read that already holds it must not play it twice. */
  const unsent = computed(() => (pending.value && match.value?.plies === pending.value.ply ? pending.value : null));
  const myTurn = computed(
    () => playing.value && seat.value !== null && match.value!.turn === seat.value && !unsent.value,
  );
  /** The board, with your move on its way already made. */
  const board = computed(() => {
    const data = match.value;
    if (!data) return null;
    return unsent.value ? applyMove(data.board, unsent.value.from, unsent.value.to) : Uint8Array.from(data.board);
  });
  /** What you may play now. The first move of a match may not give check. */
  const moves = computed<QueensMove[]>(() => {
    const data = match.value;
    if (!data || !myTurn.value) return [];
    const legal = legalMoves(data.board, data.turn);
    return data.plies > 0 ? legal : legal.filter(({ from, to }) => opensMatch(data.board, data.turn, from, to));
  });
  /** Each seat's time left, in milliseconds, never under zero. */
  const clocks = computed(() => {
    const data = match.value;
    if (!data) return [0, 0];
    return [0, 1].map((s) => Math.max(0, Number(slotsLeft(data, s, slot.value)) * SLOT_MS));
  });
  /** Milliseconds until the first clock starts: the time to read the board after the deal. */
  const startsIn = computed(() => {
    const data = match.value;
    return data && playing.value && data.plies === 0 ? Math.max(0, Number(data.turnSlot - slot.value) * SLOT_MS) : 0;
  });

  /** Sends instructions signed and paid by the move key, without waiting. Null if this browser has no key. */
  async function quick(build: (signer: KeyPairSigner) => Instruction[], units = MOVE_UNITS) {
    const signer = await moveKey.load();
    if (!signer) return null;
    return sendQuick(client.rpc, signer, build(signer), units);
  }

  /** Waits until `done` holds on-chain, sending the transaction again every two seconds, for ten at most. */
  async function settled(sent: { again: () => Promise<void> }, done: () => boolean): Promise<boolean> {
    for (let i = 1; i <= 20; i++) {
      await new Promise((resolve) => setTimeout(resolve, 500));
      await refresh();
      if (done()) return true;
      if (i % 4 === 0) await sent.again().catch(() => {});
    }
    return false;
  }

  const nudge = () => matchAddress.value && sendLive({ t: 'qm', m: matchAddress.value });

  /**
   * What a seat does: by the move key with no prompt, or by the wallet if
   * this browser has no key. `done` says when the chain has it.
   */
  async function seatAction(
    label: string,
    build: (signer: KeyPairSigner | typeof client.payer) => Instruction,
    done: () => boolean,
  ): Promise<boolean> {
    if (busy.value || !matchAddress.value) return false;
    busy.value = true;
    try {
      const sent = await quick((signer) => [build(signer)]);
      let landed: boolean;
      if (sent) {
        landed = await settled(sent, done);
        if (!landed)
          toast.add({ title: t('queens.tx.lost', { label }), color: 'warning', icon: 'i-lucide-triangle-alert' });
      } else {
        landed = !!(await run(label, (config) => client.sendTransaction([build(client.payer)], config)));
        await refresh();
      }
      if (landed) nudge();
      return landed;
    } catch (cause) {
      toast.add({ title: t('tx.failed', { label }), description: friendlyError(cause, t), color: 'error' });
      return false;
    } finally {
      busy.value = false;
    }
  }

  /** Plays a move: shown at once, then sent; taken back if the chain refuses it. */
  async function move(from: number, to: number) {
    const data = match.value;
    const queensMatch = matchAddress.value;
    if (!data || !queensMatch || !moves.value.some((m) => m.from === from && m.to === to)) return false;
    const ply = data.plies;
    pending.value = { from, to, ply };
    try {
      return await seatAction(
        t('queens.tx.moving'),
        (signer) => getPlayMoveInstruction({ signer, queensMatch, ply, from, to }, { programAddress }),
        () => (match.value?.plies ?? 0) > ply || !playing.value,
      );
    } finally {
      pending.value = null;
    }
  }

  function offerDraw() {
    const data = match.value;
    const queensMatch = matchAddress.value;
    if (!data || !queensMatch || seat.value === null) return false;
    const [ply, mine] = [data.plies, 1 + seat.value];
    return seatAction(
      t('queens.tx.offering'),
      (signer) => getOfferDrawInstruction({ signer, queensMatch, ply }, { programAddress }),
      () => match.value?.drawOffer === mine || !playing.value || (match.value?.plies ?? 0) > ply,
    );
  }

  function resign() {
    const queensMatch = matchAddress.value;
    if (!queensMatch) return false;
    return seatAction(
      t('queens.tx.resigning'),
      (signer) => getResignMatchInstruction({ signer, queensMatch }, { programAddress }),
      () => !playing.value,
    );
  }

  /** Takes a waiting match back: the stake and the rent return to the wallet. */
  async function cancel() {
    const data = match.value;
    const queensMatch = matchAddress.value;
    if (!data || !queensMatch) return false;
    const landed = await seatAction(
      t('queens.tx.cancelling'),
      (signer) => getCancelMatchInstruction({ signer, queensMatch, opener: data.players[0]! }, { programAddress }),
      () => missing.value,
    );
    void refreshBalance();
    return landed;
  }

  // The steps anyone may do, done by the seated pages so nobody waits for the crank.
  let stepping = false;
  let keptAt = 0;
  async function step() {
    const data = match.value;
    const queensMatch = matchAddress.value;
    if (!data || !queensMatch || seat.value === null || stepping || busy.value) return;
    const [opener, joiner] = data.players as [Address, Address];
    const status = data.status;
    let build: Instruction | null = null;
    let done = () => match.value?.status !== status;
    if (status === MatchStatus.Dealing && slot.value > data.targetSlot + 1n) {
      build = getDealMatchInstruction({ queensMatch }, { programAddress });
      // A deal past its slot's window pins a new slot and stays where it is.
      done = () => match.value?.status !== status || match.value.targetSlot !== data.targetSlot;
    } else if (flagFell(data, slot.value - 1n)) {
      build = getClaimTimeoutInstruction({ queensMatch }, { programAddress });
    } else if (status === MatchStatus.Over) {
      build = getSettleMatchInstruction({ queensMatch, opener, joiner }, { programAddress });
    } else if (
      status === MatchStatus.Waiting &&
      seat.value === 0 &&
      Date.now() - keptAt > 20_000 &&
      data.expiresSlot - slot.value < QUEENS_WAIT_SLOTS / 2n
    ) {
      keptAt = Date.now();
      const expires = data.expiresSlot;
      const sent = await quick((signer) => [getKeepMatchInstruction({ signer, queensMatch }, { programAddress })]);
      if (sent) void settled(sent, () => (match.value?.expiresSlot ?? 0n) > expires || match.value?.status !== status);
      return;
    }
    if (!build) return;
    stepping = true;
    try {
      const instruction = build;
      const sent = await quick(() => [instruction], 200_000);
      if (sent && (await settled(sent, done))) {
        nudge();
        if (status === MatchStatus.Over) void refreshBalance();
      }
    } catch {
      // The other seat's page or the crank does it too.
    } finally {
      stepping = false;
    }
  }

  if (import.meta.client) {
    watch(
      matchAddress,
      () => {
        match.value = null;
        missing.value = false;
        rematch.value = null;
        void refresh();
      },
      { immediate: true },
    );
    let last = 0;
    const timer = setInterval(() => {
      tick.value++;
      if (document.visibilityState !== 'visible') return;
      const status = match.value?.status;
      // A finished match changes no more; a waiting one, slowly.
      const every = status === undefined || status >= MatchStatus.Settled ? LOBBY_MS : MATCH_MS;
      if (Date.now() - last >= every && !busy.value && !stepping) {
        last = Date.now();
        void refresh().then(step);
        if (every === LOBBY_MS || status === MatchStatus.Over) void findRematch().catch(() => {});
      }
    }, 250);
    const off = onEvent((event) => {
      if (event.t === 'qm' && event.m === matchAddress.value && !busy.value) void refresh();
    });
    // The server sends this match's nudges to the pages that have it open, and hears whose they are:
    // a player with it open is not told of their move by push.
    watch(
      [live, matchAddress, wallet, signedIn],
      () => {
        const proof = currentProof();
        if (live.value !== 'live') return;
        if (!matchAddress.value) return sendLive({ t: 'qm', a: 'unwatch' });
        sendLive({ t: 'qm', a: 'watch', m: matchAddress.value, ...(proof?.address === wallet.value && { proof }) });
      },
      { immediate: true },
    );
    onScopeDispose(() => {
      clearInterval(timer);
      off();
      sendLive({ t: 'qm', a: 'unwatch' });
    });
  }

  return {
    match,
    missing,
    error,
    busy,
    seat,
    board,
    moves,
    unsent,
    myTurn,
    playing,
    clocks,
    startsIn,
    slot,
    move,
    offerDraw,
    resign,
    cancel,
    refresh,
    rematch,
    /** Whether this browser can move without asking the wallet. */
    hasKey: computed(() => !!moveKey.key.value),
    keyFee: BASE_FEE,
  };
}
