import { type Account, type Address, getAddressDecoder, getBase64Encoder } from '@solana/kit';
import {
  type Bank,
  bankRoom,
  type Bet,
  type Board,
  carryInFor,
  chunk,
  type Config,
  countryFromBytes,
  countryToBytes,
  emptyBoard,
  fetchBets,
  fetchBoard,
  fetchMaybeBank,
  fetchRoundHeader,
  fetchRounds,
  fetchRoundTickets,
  fetchTicketByIndex,
  findBankPda,
  findCashierPda,
  findConfigPda,
  findGamePda,
  findPursePda,
  findRoundPda,
  findTicketPda,
  type Game,
  gameFromSlug,
  GameKind,
  getBuyTicketsWithTicketsInstruction,
  getClaimBetInstruction,
  getDrawInstruction,
  getCloseBetInstruction,
  getPlaceBetsWithAccountsInstruction,
  isLottery,
  isPinnedSlotExpired,
  jackpotFor,
  maxNumberFor,
  periodOf,
  prizeFor,
  type Round,
  RoundStatus,
  stakeEntries,
  type Tap,
  type Ticket,
  TICKET_OFFSETS,
  winShare,
} from '@solucky/client';

/** One game's live state, shared by every component that shows that game. */
function createState() {
  return {
    game: shallowRef<Account<Game> | null>(null),
    gameMissing: ref(false),
    /** The round on sale: the UTC day or hour, or the Guess round number once the game loads. */
    period: ref<number | null>(null),
    round: shallowRef<Account<Round> | null>(null),
    tickets: shallowRef<Account<Ticket>[]>([]),
    /** Roulette: the round's board (what its bets win on each number) and every player's bet. */
    board: shallowRef<Board | null>(null),
    bets: shallowRef<Account<Bet>[]>([]),
    rounds: shallowRef<Account<Round>[]>([]),
    loading: ref(true),
    error: ref<string | null>(null),
    started: false,
    subscription: undefined as AbortController | undefined,
  };
}
type State = ReturnType<typeof createState>;

const states = new Map<GameKind, State>();
const config = shallowRef<Account<Config> | null>(null);
/** The roulette's bank, which pays its bets; `null` until it is funded. */
const bank = shallowRef<Account<Bank> | null>(null);
const configMissing = ref(false);
/** One wallet, one transaction at a time, whatever the game. */
const busy = ref(false);

function stateOf(kind: GameKind): State {
  let state = states.get(kind);
  if (!state) {
    state = createState();
    states.set(kind, state);
  }
  return state;
}

/** The game the page is about: `/hourly`, `/rounds/guess/3`… and the home game (the roulette) anywhere else. */
export function useGame() {
  const route = useRoute();
  return computed(() => gameFromSlug(String(route.params.game ?? '')) ?? HOME_KIND);
}

/**
 * Live on-chain state of a game (by default, the page's): its settings, the
 * round on sale and its tickets, and every past round. Updates from account
 * notifications, with polling as a fallback, and exposes the player actions.
 */
export function useLottery(game?: MaybeRefOrGetter<GameKind>) {
  const pageGame = useGame();
  const kind = computed(() => (game === undefined ? pageGame.value : toValue(game)));
  const s = computed(() => stateOf(kind.value));
  const { client, programAddress, subscriptions } = useSolana();
  const { address: wallet, refreshBalance } = useWallet();
  const { run } = useTransaction();
  const chips = useChips();
  const toast = useToast();
  const { t } = useI18n();
  const chipsText = useChipsText();
  const now = useNow();
  const fallbackMax = Number(useRuntimeConfig().public.maxNumber);

  async function loadConfig() {
    const [address] = await findConfigPda({ programAddress });
    const account = await client.solucky.accounts.config.fetchMaybe(address, { commitment: 'confirmed' });
    config.value = account.exists ? account : null;
    configMissing.value = !account.exists;
  }

  async function loadGame(k: GameKind) {
    const state = stateOf(k);
    const [address] = await findGamePda({ kind: k }, { programAddress });
    const account = await client.solucky.accounts.game.fetchMaybe(address, { commitment: 'confirmed' });
    state.game.value = account.exists ? account : null;
    state.gameMissing.value = !account.exists;
    if (k === GameKind.Roulette) {
      const read = await fetchMaybeBank(client.rpc, (await findBankPda({ programAddress }))[0], {
        commitment: 'confirmed',
      });
      bank.value = read.exists ? read : null;
    }
    // A Guess round ends when a guess finds the number; the next one is on sale at once.
    if (!isLottery(k) && account.exists && state.period.value !== account.data.currentRound) {
      // The first load reads the round itself; after it (even a failed one),
      // a new round number means loading and watching that round.
      const moved = state.period.value !== null || !state.loading.value;
      state.period.value = account.data.currentRound;
      if (moved) {
        await loadRound(k);
        void watchRound(k);
      }
    }
  }

  async function loadRound(k: GameKind) {
    const state = stateOf(k);
    const period = state.period.value;
    if (period === null) return;
    const [address] = await findRoundPda({ kind: k, period }, { programAddress });
    // Only the round's fields: its sorted numbers can weigh megabytes, and the tickets carry them.
    const account = await fetchRoundHeader(client.rpc, address);
    // The roulette takes stakes: its round has a board and bets, no tickets.
    const roulette = k === GameKind.Roulette;
    const [list, board, bets] = await Promise.all([
      account.exists && !roulette ? fetchRoundTickets(client.rpc, address, programAddress) : [],
      account.exists && roulette ? fetchBoard(client.rpc, address) : null,
      account.exists && roulette ? fetchBets(client.rpc, { round: address }, programAddress) : [],
    ]);
    // A slower load for a round that already ended must not overwrite the new one.
    if (period !== state.period.value) return;
    state.round.value = account.exists ? account : null;
    state.tickets.value = list;
    state.board.value = board;
    state.bets.value = bets;
  }

  async function loadHistory(k: GameKind) {
    stateOf(k).rounds.value = await fetchRounds(client.rpc, k, programAddress);
  }

  /**
   * The roulette's last round, the minute before the one on sale, into the
   * history: polled on its own so its draw shows within seconds, where the
   * whole history only reloads every few polls.
   */
  async function loadLastRound(k: GameKind) {
    const state = stateOf(k);
    const period = state.period.value;
    if (period === null) return;
    const [address] = await findRoundPda({ kind: k, period: period - 1 }, { programAddress });
    const account = await fetchRoundHeader(client.rpc, address);
    if (!account.exists || period !== state.period.value) return;
    const others = state.rounds.value.filter((r) => r.address !== address);
    state.rounds.value = [account, ...others].sort((a, b) => b.data.period - a.data.period);
  }

  async function refreshGame(k: GameKind) {
    const state = stateOf(k);
    try {
      await Promise.all([loadConfig(), loadGame(k), loadHistory(k)]);
      await loadRound(k);
      state.error.value = null;
    } catch (cause) {
      state.error.value = t('play.rpcError', { reason: friendlyError(cause, t) });
    } finally {
      state.loading.value = false;
    }
  }

  /** Reloads the round on sale whenever its account changes. */
  async function watchRound(k: GameKind) {
    const state = stateOf(k);
    state.subscription?.abort();
    const controller = new AbortController();
    state.subscription = controller;
    const period = state.period.value;
    if (period === null || !subscriptions) return;
    try {
      const [address] = await findRoundPda({ kind: k, period }, { programAddress });
      const notifications = await client.rpcSubscriptions
        .accountNotifications(address, { commitment: 'confirmed', encoding: 'base64' })
        .subscribe({ abortSignal: controller.signal });
      for await (const _ of notifications) {
        await loadRound(k).catch(() => {});
        if (!isLottery(k)) await loadGame(k).catch(() => {});
      }
    } catch {
      // Websockets are optional: polling below keeps the page fresh.
    }
  }

  /** Tells the player how their guesses fared, as the checks land. */
  function reportGuesses(state: State) {
    watch(state.round, (next, prev) => {
      if (!next || !prev || next.address !== prev.address || !wallet.value) return;
      const mine = state.tickets.value.filter((ticket) => ticket.data.owner === wallet.value);
      const won = next.data.status !== RoundStatus.Open && next.data.status !== RoundStatus.Closed;
      const wasWon = prev.data.status !== RoundStatus.Open && prev.data.status !== RoundStatus.Closed;
      if (won && !wasWon) {
        const hit = mine.find((ticket) => ticket.data.index === next.data.winningIndex);
        toast.add({
          title: hit ? t('guess.foundByYou', { number: formatNumber(hit.data.number) }) : t('guess.foundByOther'),
          description: t('guess.nextRound'),
          icon: hit ? 'i-lucide-trophy' : 'i-lucide-flag',
          color: hit ? 'success' : 'neutral',
        });
        return;
      }
      const missed = mine.filter(
        (ticket) => ticket.data.index >= prev.data.checked && ticket.data.index < next.data.checked,
      );
      if (missed.length) {
        toast.add({
          title: t('guess.missed', { numbers: missed.map((ticket) => formatNumber(ticket.data.number)).join(', ') }),
          description: t('guess.left', { n: formatNumber(next.data.maxNumber + 1 - next.data.checked) }),
          icon: 'i-lucide-search-x',
          color: 'neutral',
        });
      }
    });
  }

  function start(k: GameKind) {
    const state = stateOf(k);
    if (!import.meta.client || state.started) return;
    state.started = true;
    if (isLottery(k)) state.period.value = periodOf(k, now.value);
    void refreshGame(k).then(() => watchRound(k));
    // Polling backs up the round's websocket, and replaces it, more often,
    // on an endpoint without one. A hidden tab skips it (the next poll after
    // it shows again catches up), and the history, a scan of every round of
    // the game, refreshes less often than the rest. The roulette's round
    // lasts a minute: it polls every few seconds, its last round included.
    // ponytail: each viewer polls the RPC on its own; fan the round out through the `_live` socket if that load bites.
    const roulette = k === GameKind.Roulette;
    let polls = 0;
    setInterval(
      () => {
        if (document.visibilityState === 'hidden') return;
        polls++;
        void loadRound(k).catch(() => {});
        if (roulette) void loadLastRound(k).catch(() => {});
        if (polls % 2 === 0) {
          // A poll that gets through clears the error a failed load left on the page.
          void Promise.all([loadConfig(), loadGame(k), polls % 4 === 0 ? loadHistory(k) : null]).then(
            () => (state.error.value = null),
            () => {},
          );
        }
      },
      roulette ? 3_000 : subscriptions ? 15_000 : 8_000,
    );
    // The watchers live in their own scope so they outlive the component that
    // first showed the game.
    effectScope(true).run(() => {
      if (!isLottery(k)) return reportGuesses(state);
      // A new round starts every UTC day, hour or minute (cluster time).
      watch(now, (ms) => {
        const period = periodOf(k, ms);
        if (period !== state.period.value) {
          state.period.value = period;
          void refreshGame(k);
          void watchRound(k);
        }
      });
    });
  }
  watch(kind, start, { immediate: true });

  const lottery = computed(() => isLottery(kind.value));
  const round = computed(() => s.value.round.value);
  const tickets = computed(() => s.value.tickets.value);
  /** Roulette: the board of the round on sale, every bet in it, and what the wallet's bets win by number. */
  const board = computed(() => s.value.board.value ?? emptyBoard());
  const bets = computed(() => s.value.bets.value);
  const myBet = computed(() => bets.value.find((bet) => bet.data.owner === wallet.value) ?? null);
  const myWins = computed(() => myBet.value?.data.wins ?? emptyBoard().owed);
  const entries = computed(() => (kind.value === GameKind.Roulette ? bets.value : tickets.value));
  const owners = computed(() => new Set(entries.value.map((t) => t.data.owner)));
  const countries = computed(() => new Set(entries.value.map((t) => countryFromBytes(t.data.country)).filter(Boolean)));
  const myTickets = computed(() => tickets.value.filter((t) => t.data.owner === wallet.value));
  const gameData = computed(() => s.value.game.value?.data ?? null);
  const ticketPrice = computed(() => round.value?.data.ticketPrice ?? gameData.value?.ticketPrice ?? null);
  const feeBps = computed(() => round.value?.data.feeBps ?? gameData.value?.feeBps ?? 0);
  const maxNumber = computed(
    () => round.value?.data.maxNumber ?? maxNumberFor(kind.value, config.value?.data.maxNumber ?? fallbackMax),
  );
  /**
   * What the last draw of this game left; it joins the pot of the next round
   * drawn. The roulette's is its jackpot, which only a spin that hits it pays.
   */
  const carry = computed(() => gameData.value?.carry ?? 0n);
  /** The part of the carry the next draw adds to the round's pot. */
  const carryIn = computed(() => carryInFor(kind.value, carry.value));
  /** The round's tickets plus the carry joining them: what the winner will share. */
  const pot = computed(() => (round.value?.data.pot ?? 0n) + carryIn.value);
  const prize = computed(() => prizeFor(pot.value));
  /** The roulette's jackpot: what it holds, and the 90% a spin that hits it pays its winning bets. */
  const jackpot = computed(() => ({ pot: carry.value, prize: jackpotFor(carry.value) }));
  /** The roulette's bank: its chips, and how much more it can owe right now (`null` until it is funded). */
  const bankChips = computed(() => bank.value?.data.chips ?? null);
  const room = computed(() => (bank.value ? bankRoom(bank.value.data) : null));
  const takenNumbers = computed(() => new Set(tickets.value.map((t) => t.data.number)));
  /** Guess: guesses already checked, guesses waiting for the next check, and numbers not tried yet. */
  const checked = computed(() => round.value?.data.checked ?? 0);
  const unchecked = computed(() => (round.value?.data.ticketCount ?? 0) - checked.value);
  const numbersLeft = computed(() => maxNumber.value + 1 - checked.value);
  /**
   * Lotteries: the share of the numbers closer to yours than to anyone else's.
   * Guess: the chance that your guesses waiting for a check hold the number.
   */
  const myChance = computed(() => {
    // The roulette: the share of the wheel where your bets win.
    if (kind.value === GameKind.Roulette)
      return myBet.value ? myWins.value.filter((win) => win > 0n).length / myWins.value.length : null;
    if (!myTickets.value.length) return null;
    if (lottery.value) {
      const mine = new Set(myTickets.value.map((ticket) => ticket.data.number));
      return winShare([...takenNumbers.value], mine, maxNumber.value);
    }
    const waiting = myTickets.value.filter((ticket) => ticket.data.index >= checked.value).length;
    return waiting / numbersLeft.value;
  });

  const past = computed(() => {
    const period = s.value.period.value;
    return s.value.rounds.value.filter((r) => period === null || r.data.period < period);
  });
  const settled = computed(() => past.value.filter((r) => r.data.status === RoundStatus.Settled));
  const pending = computed(() => past.value.filter((r) => r.data.status !== RoundStatus.Settled));

  const totals = computed(() => {
    const done = settled.value;
    const pots = done.map((r) => r.data.pot);
    const sum = pots.reduce((a, b) => a + b, 0n);
    return {
      rounds: done.length,
      tickets: done.reduce((n, r) => n + r.data.ticketCount, 0),
      paid: done.reduce((n, r) => n + r.data.payout, 0n),
      biggestPot: pots.reduce((a, b) => (b > a ? b : a), 0n),
      averagePot: done.length ? sum / BigInt(done.length) : 0n,
      winnerCountries: new Set(done.map((r) => countryFromBytes(r.data.winnerCountry)).filter(Boolean)).size,
      winners: new Set(done.map((r) => r.data.winner)).size,
    };
  });

  async function after(k: GameKind) {
    await Promise.all([loadRound(k), loadGame(k), loadHistory(k), refreshBalance()]).catch(() => {});
  }

  /**
   * Stakes a slip (the taps on the felt) in the roulette's round on sale, in
   * one transaction, from the purse: bonus chips first.
   */
  async function placeBets(taps: readonly Tap[], country: string | null) {
    const period = s.value.period.value;
    const owner = wallet.value;
    const bets = stakeEntries(taps);
    if (busy.value || !owner || period === null || bets.length === 0) return null;
    busy.value = true;
    try {
      const staked = bets.reduce((sum, bet) => sum + BigInt(bet.stake), 0n);
      const amount = chipsText(staked);
      const signature = await chips.send(
        t('roulette.placing', { amount }),
        async (buyer) => [
          [
            await getPlaceBetsWithAccountsInstruction(
              { buyer, owner, period, bets, country: countryToBytes(country) },
              { programAddress },
            ),
          ],
        ],
        t('roulette.placed', { amount }),
      );
      // The others read the round now, and the server tells the site from the transaction.
      if (signature) announceBet(GameKind.Roulette, period, [], signature);
      await after(GameKind.Roulette);
      return signature;
    } finally {
      busy.value = false;
    }
  }

  /** How many of `numbers` the wallet holds in a round, by the cluster's confirmed state. */
  async function countHeld(k: GameKind, period: number, numbers: readonly number[], owner: Address) {
    const [round] = await findRoundPda({ kind: k, period }, { programAddress });
    const addresses = await Promise.all(
      numbers.map(async (number) => (await findTicketPda({ round, number }, { programAddress }))[0]),
    );
    const base64 = getBase64Encoder();
    const decoder = getAddressDecoder();
    let held = 0;
    for (const run of chunk(addresses, 100)) {
      const { value } = await client.rpc
        .getMultipleAccounts(run, {
          encoding: 'base64',
          commitment: 'confirmed',
          dataSlice: { offset: TICKET_OFFSETS.owner, length: 32 },
        })
        .send();
      for (const account of value) {
        if (account && decoder.decode(base64.encode(account.data[0])) === owner) held++;
      }
    }
    return held;
  }

  /**
   * Buys `numbers` in the round on sale, 20 per transaction, from the purse
   * (bonus chips first), never paying more than the price shown. The program
   * skips numbers someone took meanwhile.
   */
  async function buyMany(numbers: readonly number[], country: string | null) {
    const k = kind.value;
    const period = s.value.period.value;
    const price = ticketPrice.value;
    const owner = wallet.value;
    if (busy.value || !owner || price === null || period === null || numbers.length === 0) return null;
    busy.value = true;
    try {
      const count = numbers.length;
      const single = count === 1 ? formatNumber(numbers[0]!) : null;
      let held = count;
      const signature = await chips.send(
        single === null ? t('batch.buying', { n: count }, count) : t('tx.buying', { number: single }),
        async (buyer) =>
          Promise.all(
            chunk(numbers).map(async (run) => [
              await getBuyTicketsWithTicketsInstruction(
                { buyer, owner, kind: k, period, numbers: run, country: countryToBytes(country), maxPrice: price },
                { programAddress },
              ),
            ]),
          ),
        () => {
          if (held < count) return t('batch.boughtSome', { n: held, count });
          if (single !== null) return t(isLottery(k) ? 'tx.bought' : 'guess.bought', { number: single });
          return t('batch.bought', { n: count }, count);
        },
        async () => (held = await countHeld(k, period, numbers, owner).catch(() => count)),
      );
      if (signature) announceBet(k, period, numbers);
      await after(k);
      return signature;
    } finally {
      busy.value = false;
    }
  }

  /** Buys `number` in the round on sale, never paying more than the price shown. */
  function buy(number: number, country: string | null) {
    return buyMany([number], country);
  }

  /** Waits until the cluster is past `slot` (the draw needs it), up to ~40 s. */
  async function waitForSlot(slot: bigint) {
    for (let i = 0; i < 40; i++) {
      const current = await client.rpc.getSlot({ commitment: 'confirmed' }).send();
      if (current > slot) return current;
      await new Promise((resolve) => setTimeout(resolve, 1_000));
    }
    throw new Error(t('tx.slowSlot'));
  }

  async function winningTicket(target: Account<Round>) {
    const { kind: k, winningIndex, winningNumber } = target.data;
    if (!isLottery(k)) return fetchTicketByIndex(client.rpc, target.address, winningIndex, programAddress);
    const [address] = await findTicketPda({ round: target.address, number: winningNumber }, { programAddress });
    const ticket = await client.solucky.accounts.ticket.fetchMaybe(address, { commitment: 'confirmed' });
    return ticket.exists ? ticket : null;
  }

  /**
   * Takes a round as far as it can go: close a finished lottery round (or seal
   * the unchecked guesses), draw it, and pay the winner, as needed.
   */
  async function settle(target: Account<Round>) {
    if (!wallet.value) return;
    busy.value = true;
    const k = target.data.kind as GameKind;
    const label = roundTitle(k, target.data.period);
    const ix = client.solucky.instructions;
    try {
      let current = target;
      const reload = async () => {
        current = await client.solucky.accounts.round.fetch(current.address, { commitment: 'confirmed' });
      };

      if (current.data.status === RoundStatus.Closed) {
        if (await isPinnedSlotExpired(client.rpc, current.data.targetSlot)) {
          if (
            !(await run(t('tx.repin', { day: label }), (config) =>
              ix.closeRound({ round: current.address }).sendTransaction(config),
            ))
          )
            return;
          await reload();
        }
      }
      if (current.data.status === RoundStatus.Open) {
        if (
          !(await run(t(isLottery(k) ? 'tx.closing' : 'guess.sealing', { day: label }), (config) =>
            ix.closeRound({ round: current.address }).sendTransaction(config),
          ))
        )
          return;
        await reload();
      }
      if (current.data.status === RoundStatus.Closed) {
        await waitForSlot(current.data.targetSlot);
        const [game] = await findGamePda({ kind: k }, { programAddress });
        if (
          !(await run(t('tx.drawing', { day: label }), async (config) =>
            client.sendTransaction(
              [await getDrawInstruction({ round: current.address, game, kind: k }, { programAddress })],
              config,
            ),
          ))
        )
          return;
        await reload();
      }
      if (current.data.status === RoundStatus.Drawn && k === GameKind.Roulette) {
        // Every bet of the round: the ones that lost get their rent back,
        // then the ones that win on the drawn number are paid.
        const all = await fetchBets(client.rpc, { round: current.address }, programAddress);
        const number = current.data.winningNumber;
        const won = (bet: Account<Bet>) => bet.data.wins[number]! > 0n;
        const [[cashier], [bankAddress]] = await Promise.all([
          findCashierPda({ programAddress }),
          findBankPda({ programAddress }),
        ]);
        const steps = await Promise.all(
          [...all.filter((bet) => !won(bet)), ...all.filter(won)].map(async (bet) =>
            won(bet)
              ? getClaimBetInstruction(
                  {
                    round: current.address,
                    bet: bet.address,
                    purse: (await findPursePda({ owner: bet.data.owner }, { programAddress }))[0],
                    cashier,
                    bank: bankAddress,
                  },
                  { programAddress },
                )
              : getCloseBetInstruction({ round: current.address, bet: bet.address, cashier }, { programAddress }),
          ),
        );
        for (const batch of chunk(steps, 8)) {
          const paid = await run(
            t('tx.paying', { day: label }),
            (config) => client.sendTransaction(batch, config),
            t('tx.paid', { amount: chipsText(current.data.payout), day: label }),
          );
          if (!paid) break;
        }
      } else if (current.data.status === RoundStatus.Drawn) {
        const winner = await winningTicket(current);
        if (!winner) throw new Error(t('tx.noWinner'));
        const [purse] = await findPursePda({ owner: winner.data.owner }, { programAddress });
        await run(
          t('tx.paying', { day: label }),
          (config) => ix.claimPrize({ round: current.address, ticket: winner.address, purse }).sendTransaction(config),
          t('tx.paid', { amount: chipsText(current.data.payout), day: label }),
        );
      }
    } catch (cause) {
      toast.add({ title: t('tx.settleFailed', { day: label }), description: friendlyError(cause, t), color: 'error' });
    } finally {
      busy.value = false;
      await after(k);
    }
  }

  return {
    kind,
    lottery,
    config: computed(() => config.value),
    configMissing: computed(() => configMissing.value || s.value.gameMissing.value),
    period: computed(() => s.value.period.value),
    round,
    tickets,
    rounds: computed(() => s.value.rounds.value),
    loading: computed(() => s.value.loading.value),
    error: computed(() => s.value.error.value),
    busy: computed(() => busy.value),
    /** Roulette: the round's board, its bets, what the wallet's bets win by number, the jackpot and the bank. */
    board,
    bets,
    myBet,
    myWins,
    jackpot,
    bankChips,
    room,
    players: computed(() => owners.value.size),
    countries: computed(() => countries.value.size),
    myTickets,
    myChance,
    ticketPrice,
    feeBps,
    maxNumber,
    carry,
    carryIn,
    pot,
    prize,
    takenNumbers,
    checked,
    unchecked,
    numbersLeft,
    settled,
    pending,
    totals,
    refresh: () => refreshGame(kind.value),
    /** Reads the round on sale and its tickets again, now. */
    reloadRound: () => loadRound(kind.value),
    buy,
    buyMany,
    placeBets,
    settle,
  };
}
