<script setup lang="ts">
import type { Account } from '@solana/kit';
import {
  type Bet,
  type Board,
  fetchBoard,
  JACKPOT_BPS,
  type LotteryKind,
  MAX_BET_ENTRIES,
  msUntilClose,
  oddsWin,
  POCKETS,
  RoundStatus,
  stakeEntries,
  type Tap,
  winsOf,
} from '@solucky/client';

/**
 * The roulette's casino table, against the house, the whole width of the
 * screen and the height between the header and the dock: one 3D scene, the
 * wheel set into the felt and the betting layout on it (`RouletteScene`),
 * the clock or the last number in the wheel's middle. Over it, at the top,
 * the strip with the jackpot and the bank, the last spins and what the last
 * one did; at the foot, the dock: the minute running, the chips, what your
 * bets can win, the quick bets and the button. The scene frames the table
 * in the band the two leave free.
 *
 * Every bet is against the house's bank: a stake on some numbers wins its
 * odds, 100 to the numbers it covers less the house's edge, if the ball
 * stops on one of them. While the minute runs, pick a chip and tap numbers,
 * sections or colours to stack your chips, then place them all at once. In
 * the minute's last seconds bets close and the ball is launched; seconds
 * after the minute, once the round is drawn on-chain, it drops into the
 * drawn number, and every bet on it is paid. One spin in 1,440 also hits the
 * jackpot, which its winning bets share.
 *
 * It runs as a live table does, one call after the other, each called out
 * over the felt: place your bets, last bets, no more bets, the number. The
 * felt shows the bets of the spin under way, every player's (`betTaps`),
 * until the ball has stopped and the losing chips are swept; only then do
 * the next minute's bets open here, though the chain takes them from the
 * minute's first second. A chip the bank could not cover is refused as it
 * is tapped. The room (`useRoom`) dresses the table.
 */
const { t } = useI18n();
const chipsText = useChipsText();
const lottery = useLottery();
const {
  kind,
  period,
  round,
  rounds,
  board,
  bets,
  myWins,
  ticketPrice,
  feeBps,
  room,
  config,
  configMissing,
  busy,
  loading,
  error,
} = lottery;
const { connected, address } = useWallet();
const chips = useChips();
const { client } = useSolana();
const { country } = useCountry();
const live = useLive();
const sound = useSound();
const { chips: chipTheme } = useTheme();
const now = useNow();
const localePath = useLocalePath();
const intl = useIntlLocale();
const percent = (bps: number) =>
  new Intl.NumberFormat(intl.value, { style: 'percent', maximumFractionDigits: 2 }).format(bps / 10_000);

const left = computed(() =>
  period.value === null ? 0 : msUntilClose(kind.value as LotteryKind, period.value, now.value),
);
/** The last seconds of the minute: no more bets. */
const closing = computed(() => left.value < CLOSING_MS);
/** How far the minute is, 0 to 1. */
const elapsed = computed(() => Math.min(1, Math.max(0, 1 - left.value / 60_000)));
/** The minute's last seconds before bets close: last bets. */
const LAST_MS = 10_000;
/** How long the ball runs into the minute waiting for the last one's draw, before bets open anyway (the crank late). */
const DRAW_WAIT_MS = 25_000;
/** How long the spin's chips stay on the felt once the ball has stopped, before they are swept. */
const SWEEP_MS = 3_500;
/** The room the table stands in (its `room` is the bank's room to cover bets). */
const { room: setting } = useRoom();

// The pause only stops a new round from opening.
const paused = computed(() => (config.value?.data.paused ?? false) && !round.value);
const roundOpen = computed(() => {
  const status = round.value?.data.status;
  return status === undefined || status === RoundStatus.Open;
});

// The spin. The last round drawn sets where the ball rests; from no more bets
// until the minute just ended is drawn, the ball runs.
const drawnRounds = computed(() =>
  rounds.value.filter(
    (r) =>
      r.data.period !== period.value && (r.data.status === RoundStatus.Drawn || r.data.status === RoundStatus.Settled),
  ),
);
const lastDrawn = computed(() => drawnRounds.value[0] ?? null);
const justEnded = computed(() =>
  period.value === null ? null : (rounds.value.find((r) => r.data.period === period.value! - 1) ?? null),
);
/** The minute just ended is not drawn yet: the ball runs, a while. */
const waiting = computed(() => {
  const ended = justEnded.value?.data.status;
  return (ended === RoundStatus.Open || ended === RoundStatus.Closed) && 60_000 - left.value < DRAW_WAIT_MS;
});
/** The ball runs: from no more bets (a round the crank or a bet opened) until the draw comes. */
const spinning = computed(() => waiting.value || (closing.value && !!round.value));
const result = computed(() =>
  lastDrawn.value ? { key: lastDrawn.value.address, number: lastDrawn.value.data.drawnNumber } : null,
);

/** The spin the ball has come to rest on, once it has (the one the page opened on counts as rested). */
const landedKey = ref<string | null>(null);
watch(
  [result, loading],
  ([r, isLoading]) => {
    if (!isLoading && r && landedKey.value === null && !spinning.value) landedKey.value = r.key;
  },
  { immediate: true },
);
const shown = computed(() => (lastDrawn.value && lastDrawn.value.address === landedKey.value ? lastDrawn.value : null));
/** The ball is coming to rest on a new draw (the next minute's bets open here once it has, and its chips are swept). */
const landing = computed(() => !!result.value && landedKey.value !== null && result.value.key !== landedKey.value);
/** When the ball last came to rest here: for a while the wheel's middle shows the number. */
const landedAt = ref<number | null>(null);
const fresh = computed(() => landedAt.value !== null && now.value - landedAt.value < 10_000);
/** The ball has just stopped: its spin's chips are still on the felt. */
const sweeping = computed(() => landedAt.value !== null && now.value - landedAt.value < SWEEP_MS);
/** Bets are taken here: the minute's, once the last spin is over. */
const open = computed(
  () =>
    !closing.value &&
    !spinning.value &&
    !landing.value &&
    !sweeping.value &&
    roundOpen.value &&
    !configMissing.value &&
    !paused.value,
);

// Every round's bets as last read, by round: a round's bets are closed once it is paid, and the next
// minute's list replaces them. Keyed by the bets' own round, so a list read late never lands on the next one.
const betsOf = shallowReactive(new Map<string, readonly Account<Bet>[]>());
watch(bets, (all) => {
  if (all[0]) betsOf.set(all[0].data.round, all);
});
const winsIn = (key: string) => betsOf.get(key)?.find((bet) => bet.data.owner === address.value)?.data.wins;

/** The round on the felt: the spin landing or just landed, the minute waiting for its draw, or the one on sale. */
const feltRound = computed(() => {
  if (landing.value || sweeping.value) return result.value?.key ?? null;
  if (waiting.value) return justEnded.value?.address ?? null;
  return round.value?.address ?? null;
});
const feltBets = computed(() =>
  feltRound.value && feltRound.value !== round.value?.address ? (betsOf.get(feltRound.value) ?? []) : bets.value,
);
/** Your bet on the felt's round, and every bet as the chips that win the same. */
const myFelt = computed(() => feltBets.value.find((bet) => bet.data.owner === address.value) ?? null);
const placed = computed(() => (myFelt.value ? betTaps(myFelt.value.data.wins, feeBps.value) : []));
const others = computed(() =>
  feltBets.value.filter((bet) => bet !== myFelt.value).flatMap((bet) => betTaps(bet.data.wins, feeBps.value)),
);
const feltWins = computed(() => myFelt.value?.data.wins ?? myWins.value);

// The chip in hand: one of the rack's, or an amount typed in. The table's minimum bet until one is picked.
const rack = computed(() => (ticketPrice.value === null ? [] : chipRack(ticketPrice.value)));
const picked = ref<bigint | null>(null);
const typed = ref<number | null>(null);
const chip = computed(() => picked.value ?? ticketPrice.value ?? 0n);
/** A chip in its denomination's colours, in the cashier's room the theme is. */
const tone = (amount: bigint) => {
  const look = lookOf(Number(amount), chipTheme.value);
  return { '--tone': look.body, '--spot': look.insert, color: look.ink };
};
function pick(amount: bigint) {
  picked.value = amount;
  typed.value = null;
  sound.play('click');
}
watch(typed, (amount) => {
  if (amount !== null && amount > 0) picked.value = BigInt(Math.round(amount));
});

// Your chips, before they are placed: each tap stakes the chip in hand on its numbers. They go with the minute.
const taps = ref<Tap[]>([]);
watch(period, () => (taps.value = []));
const entries = computed(() => stakeEntries(taps.value));
const total = computed(() => entries.value.reduce((sum, entry) => sum + BigInt(entry.stake), 0n));
/** The chips you last placed, to place again (while the page is open). */
const lastTaps = ref<Tap[]>([]);

/**
 * Neighbours, as a casino calls them: each number tapped also takes a chip on
 * its two neighbours each side of the wheel, five chips in all.
 */
const neighbours = ref(false);
const around = (numbers: number[]) =>
  neighbours.value && numbers.length === 1 ? [-2, -1, 0, 1, 2].map((d) => (numbers[0]! + d + POCKETS) % POCKETS) : null;

/** What the bank said no to, a moment, in the dock: the chip it could not cover there. */
const refused = ref<string | null>(null);
let refusedTimer: ReturnType<typeof setTimeout> | undefined;
onBeforeUnmount(() => clearTimeout(refusedTimer));

/** Adds taps to the slip, unless the bank could not cover them: then says what it can, and adds none. */
function stack(more: Tap[]) {
  if (shortFor([...taps.value, ...more])) {
    const top = more.length === 1 ? maxOn(more[0]!.numbers) : 0n;
    refused.value = top > 0n ? t('roulette.bank.upTo', { amount: chipsText(top) }) : t('roulette.bank.none');
    clearTimeout(refusedTimer);
    refusedTimer = setTimeout(() => (refused.value = null), 3_000);
    sound.play('wrong');
    sound.buzz(20);
    return;
  }
  refused.value = null;
  taps.value = [...taps.value, ...more];
  sound.play('click');
}

function add(numbers: number[]) {
  if (busy.value || chip.value <= 0n) return;
  live.touchKeypad();
  const spread = around(numbers);
  stack(spread ? spread.map((n) => ({ numbers: [n], stake: chip.value })) : [{ numbers, stake: chip.value }]);
}

/** Adds taps already made: the slip again (double), or the chips you last placed (repeat). */
function again(more: readonly Tap[]) {
  if (busy.value || !more.length) return;
  live.touchKeypad();
  stack([...more]);
}

function undo() {
  taps.value = taps.value.slice(0, -1);
  sound.play('click');
}

function clear() {
  taps.value = [];
  sound.play('click');
}

// What placing them costs and what they would win.
/** What your bets win on each number once your chips are placed. */
const winsAfter = computed(() => {
  const pending = winsOf(entries.value, feeBps.value);
  return feltWins.value.map((win, n) => win + pending[n]!);
});
/** The most your bets can win on one spin. */
const bestWin = computed(() => winsAfter.value.reduce((top, win) => (win > top ? win : top), 0n));
const bestShown = useTween(() => Number(bestWin.value));
/** The numbers where your bets win: lit on the wheel. */
const marked = computed(() => new Set(winsAfter.value.flatMap((win, n) => (win > 0n ? [n] : []))));
/**
 * Whether the bank can take your chips: how much its worst case grows must
 * fit its room. The program counts the chips staked in the bank first, so a
 * tenth of them is room too (bonus chips aside: the program has the last word).
 */
function shortFor(slip: readonly Tap[]) {
  const staked = slip.reduce((sum, tap) => sum + tap.stake, 0n);
  if (!staked) return false;
  if (room.value === null) return true;
  const pending = winsOf(stakeEntries(slip), feeBps.value);
  const worst = board.value.owed.reduce((top, owed, n) => {
    const after = owed + pending[n]!;
    return after > top ? after : top;
  }, 0n);
  return worst - board.value.worst > room.value + staked / 10n;
}
const bankShort = computed(() => shortFor(taps.value));
/** The most one chip may stake on `numbers` with the slip as it is: what the bank can still cover there. */
function maxOn(numbers: readonly number[]) {
  let [low, high] = [0n, chip.value];
  while (low < high) {
    const mid = (low + high + 1n) / 2n;
    if (shortFor([...taps.value, { numbers, stake: mid }])) high = mid - 1n;
    else low = mid;
  }
  return low;
}
/**
 * The rack's chips the bank could not cover on a single number (the one it
 * owes most on, with your slip), so you see it before you tap: faded.
 */
const tooBigStraight = computed(() => {
  const pending = winsOf(entries.value, feeBps.value);
  const owed = board.value.owed.map((o, n) => o + pending[n]!);
  const worst = owed.reduce((top, o, n) => (o > owed[top]! ? n : top), 0);
  return new Set(rack.value.filter((amount) => shortFor([...taps.value, { numbers: [worst], stake: amount }])));
});
const tooMany = computed(() => entries.value.length > MAX_BET_ENTRIES);
const tooLow = computed(() => ticketPrice.value !== null && total.value > 0n && total.value < ticketPrice.value);
const block = computed(() =>
  buyBlock({
    price: ticketPrice.value,
    period: period.value,
    loading: loading.value,
    failed: !!error.value,
    notSetUp: configMissing.value,
    paused: paused.value,
    taken: false,
    tooBig: false,
    lottery: true,
    msLeft: left.value,
    open: roundOpen.value,
    full: false,
    balance: chips.spendable(true),
    cost: total.value === 0n ? null : total.value,
    busy: busy.value,
    spinning: false,
  }),
);
const placeLabel = computed(() => {
  if (block.value === 'closing') return t('roulette.noMoreBets');
  if (block.value === 'notEnough') return t('chips.buyMore');
  if (block.value === 'loading') return t('pick.loading');
  if (block.value === 'over') return t('pick.over');
  if (tooMany.value) return t('roulette.tooMany');
  if (ticketPrice.value === null) return t('pick.loading');
  if (tooLow.value || total.value === 0n) return t('roulette.minimum', { price: chipsText(ticketPrice.value) });
  if (bankShort.value) return t(room.value === null ? 'roulette.bank.closed' : 'roulette.bank.short');
  return t('roulette.place', { price: chipsText(total.value) });
});
const canPlace = computed(
  () =>
    total.value > 0n &&
    !tooMany.value &&
    !tooLow.value &&
    !bankShort.value &&
    (block.value === null || block.value === 'busy' || block.value === 'notEnough'),
);

// The bet under the mouse: its numbers light on the felt and the wheel, and the dock says what the chip in hand wins there.
const hovered = ref<number[] | null>(null);
watch([period, open], () => (hovered.value = null));
const lit = computed(() => new Set(hovered.value ? (around(hovered.value) ?? hovered.value) : []));
/** The chip in hand over a bet the bank could not cover it on: what it can. */
const hoverShort = computed(() => {
  const numbers = hovered.value;
  if (!numbers || !open.value || chip.value <= 0n || around(numbers)) return null;
  if (!shortFor([...taps.value, { numbers, stake: chip.value }])) return null;
  const top = maxOn(numbers);
  return top > 0n ? t('roulette.bank.upTo', { amount: chipsText(top) }) : t('roulette.bank.none');
});
const preview = computed(() =>
  hovered.value && open.value && chip.value > 0n
    ? t('roulette.preview', {
        stake: chipsText(around(hovered.value) ? 5n * chip.value : chip.value),
        // With neighbours, a single chip of the five wins when the ball stops on its number.
        amount: chipsText(oddsWin(chip.value, around(hovered.value) ? 1 : hovered.value.length, feeBps.value)),
      })
    : null,
);
const actions = computed(() => [
  { key: 'undo', icon: 'i-lucide-undo-2', label: t('roulette.undo'), disabled: !taps.value.length, run: undo },
  { key: 'clear', icon: 'i-lucide-x', label: t('roulette.clear'), disabled: !taps.value.length, run: clear },
  {
    key: 'double',
    icon: 'i-lucide-copy-plus',
    label: t('roulette.double'),
    disabled: !open.value || !taps.value.length,
    run: () => again(taps.value),
  },
  {
    key: 'repeat',
    icon: 'i-lucide-repeat',
    label: t('roulette.repeat'),
    disabled: !open.value || !lastTaps.value.length,
    run: () => again(lastTaps.value),
  },
]);

const burst = useTemplateRef<{ fire: (count?: number, fly?: boolean) => void }>('burst');

async function place() {
  if (block.value === 'notEnough') return chips.openCashier();
  if (!canPlace.value || block.value !== null) {
    sound.play('wrong');
    return;
  }
  sound.play('commit');
  // A code the picker doesn't know (the host may report one) stays private.
  const code = country.value && COUNTRY_CODES.includes(country.value) ? country.value : null;
  const signature = await lottery.placeBets(taps.value, code);
  sound.play(signature ? 'committed' : 'wrong');
  if (signature) {
    burst.value?.fire();
    lastTaps.value = taps.value;
    taps.value = [];
  }
}

// Where the ball stopped, spin after spin, but not the one it is still rolling to; and the numbers that came up most.
const recent = computed(() =>
  drawnRounds.value.filter((r) => !(landing.value && r.address === result.value?.key)).slice(0, 14),
);
const spun = computed(() => drawnRounds.value.map((r) => r.data.drawnNumber));
const hot = computed(() => {
  const times = new Map<number, number>();
  for (const n of spun.value) times.set(n, (times.get(n) ?? 0) + 1);
  return [...times]
    .filter(([, count]) => count > 1)
    .sort(([a, x], [b, y]) => y - x || a - b)
    .slice(0, 3)
    .map(([n]) => n);
});
/** The numbers that have not come up in the spins still on-chain. */
const unseen = computed(() => POCKETS - new Set(spun.value).size);

// The last spin's board: the jackpot it paid, if it hit.
const shownBoard = shallowRef<{ key: string; board: Board } | null>(null);
watch(
  () => shown.value?.address,
  async (key) => {
    if (!key) return;
    const read = await fetchBoard(client.rpc, key).catch(() => null);
    if (read && shown.value?.address === key) shownBoard.value = { key, board: read };
  },
  { immediate: true },
);
const outcome = computed(() =>
  shown.value && shownBoard.value?.key === shown.value.address ? shownBoard.value.board : null,
);

const cheered = new Set<string>();
/** The last spin you won, once the ball has stopped on it, and what you won: its block under the wheel says so. */
const won = ref<{ key: string; amount: bigint; jackpot: bigint } | null>(null);
/** The ball off the track and on the frets, heard and felt in the hand. */
function onBall(phase: 'drop' | 'bounce') {
  sound.play('ball');
  sound.buzz(phase === 'drop' ? 18 : 8);
}

/** Chips raining on the number that paid you, more for a jackpot. */
const celebrate = ref<{ key: string; number: number; jackpot: boolean } | null>(null);

/**
 * The croupier's call over the felt, a moment each: place your bets, last
 * bets, no more bets, then the number, its colour and what it did for you.
 * A new `key` is a new call.
 */
const call = ref<{ key: number; text: string; number?: number; sub?: string; win?: boolean } | null>(null);
let callKey = 0;
let callTimer: ReturnType<typeof setTimeout> | undefined;
function announce(next: Omit<NonNullable<typeof call.value>, 'key'>, ms = 2_200) {
  call.value = { ...next, key: ++callKey };
  clearTimeout(callTimer);
  callTimer = setTimeout(() => (call.value = null), ms);
}
onBeforeUnmount(() => clearTimeout(callTimer));
watch(open, (on) => on && !loading.value && announce({ text: t('roulette.placeBets') }));
watch(
  () => open.value && left.value < LAST_MS,
  (last) => last && announce({ text: t('roulette.lastBets') }, 1_800),
);
watch(closing, (shut) => {
  if (shut && !loading.value && !paused.value && !configMissing.value) announce({ text: t('roulette.noMoreBets') });
});
const colourName = (n: number) => t(`roulette.${pocketColor(n)}`);

function onLanded() {
  sound.buzz(30);
  if (!lastDrawn.value) return;
  const r = lastDrawn.value;
  landedKey.value = r.address;
  landedAt.value = now.value;
  sound.play('commit');
  // Your bets on it: what they win (the jackpot's share follows, once the spin's board is read), or not this time.
  const mine = winsIn(r.address);
  const win = mine?.[r.data.winningNumber] ?? 0n;
  announce(
    {
      number: r.data.drawnNumber,
      text: colourName(r.data.drawnNumber),
      sub: !mine ? undefined : win > 0n ? t('reveal.youWon', { amount: chipsText(win) }) : t('roulette.lost'),
      win: win > 0n,
    },
    SWEEP_MS + 500,
  );
}
// Once the ball has stopped on a number your bets win on: the table celebrates.
watch([shown, outcome], ([r, result]) => {
  if (!r || !result || cheered.has(r.address)) return;
  cheered.add(r.address);
  const win = winsIn(r.address)?.[r.data.winningNumber] ?? 0n;
  if (!address.value || win === 0n) return;
  const jackpot = r.data.payout ? (result.jackpot * win) / r.data.payout : 0n;
  won.value = { key: r.address, amount: win + jackpot, jackpot };
  celebrate.value = { key: r.address, number: r.data.winningNumber, jackpot: jackpot > 0n };
  sound.play('pot');
  sound.buzz([40, 60, 40]);
  burst.value?.fire(jackpot ? 80 : 40, false);
  if (jackpot)
    announce(
      {
        number: r.data.drawnNumber,
        text: t('roulette.jackpot.title'),
        sub: t('reveal.youWon', { amount: chipsText(win + jackpot) }),
        win: true,
      },
      5_000,
    );
});
const iWon = computed(() => (shown.value && won.value?.key === shown.value.address ? won.value : null));
/** The last spin, if you had bets on it and none of them won. */
const iLost = computed(() => {
  const r = shown.value;
  if (!r || iWon.value) return false;
  const mine = winsIn(r.address);
  return !!mine?.some((win) => win > 0n);
});

// The overlays' heights, for the scene to frame the table between them.
const top = useTemplateRef<HTMLElement>('top');
const foot = useTemplateRef<HTMLElement>('foot');
const stage = useTemplateRef<HTMLElement>('stage');
const inset = reactive({ top: 0, bottom: 0 });
/** Where the table starts on the page: under the header and whatever notice sits over it. */
const stageTop = ref<number | null>(null);
let sizer: ResizeObserver | undefined;
onMounted(() => {
  sizer = new ResizeObserver(() => {
    inset.top = top.value?.offsetHeight ?? 0;
    inset.bottom = foot.value?.offsetHeight ?? 0;
    if (stage.value) stageTop.value = Math.round(stage.value.getBoundingClientRect().top + scrollY);
  });
  // The page's body too: a notice over the table that comes or goes moves it.
  for (const el of [top.value, foot.value, document.body]) if (el) sizer.observe(el);
});
onBeforeUnmount(() => sizer?.disconnect());
</script>

<template>
  <section
    ref="stage"
    class="table-stage relative isolate w-full overflow-hidden"
    :style="stageTop === null ? undefined : { '--stage-top': `${stageTop}px` }"
    :data-room="setting"
    :aria-label="t('games.roulette.name')"
  >
    <!-- The casino table in 3D: the wheel set into the felt, the betting layout, your chips. -->
    <ClientOnly>
      <RouletteScene
        :key="setting"
        class="absolute inset-0"
        :room="setting"
        :ring="POCKETS"
        :spinning="spinning"
        :result="result"
        :marked="marked"
        :edge-bps="feeBps"
        :mine="feltWins"
        :taps="taps"
        :placed="placed"
        :others="others"
        :open="open && !busy"
        :drawn="shown?.data.drawnNumber ?? null"
        :lit="lit"
        :inset="inset"
        :celebrate="celebrate"
        @add="add"
        @hover="hovered = $event"
        @landed="onLanded"
        @ball="onBall"
        @chip="sound.play('chips')"
      >
        <div v-if="spinning || landing" class="flex flex-col items-center gap-1 px-2">
          <span class="led-dot animate-breathe text-warning" aria-hidden="true" />
          <p class="kicker text-[0.55rem] text-balance text-warning">{{ t('roulette.noMoreBets') }}</p>
        </div>
        <div v-else-if="shown && fresh" class="flex flex-col items-center gap-1">
          <span
            class="spin grid size-11 place-items-center rounded-full font-mono text-lg font-semibold tabular-nums sm:size-16 sm:text-3xl"
            :class="`spin-${pocketColor(shown.data.drawnNumber)}`"
            dir="ltr"
          >
            {{ shown.data.drawnNumber }}
          </span>
        </div>
        <LotteryCountdown v-else-if="period !== null" :ms="left" seconds :final="10" class="dish-clock" />
      </RouletteScene>
      <template #fallback>
        <div class="felt-glow absolute inset-0" aria-hidden="true" />
      </template>
    </ClientOnly>

    <!-- The croupier's call, over the top of the felt. -->
    <div
      class="pointer-events-none absolute inset-x-0 z-20 flex justify-center px-3"
      :style="{ top: `${inset.top + 12}px` }"
      aria-live="assertive"
      aria-atomic="true"
    >
      <Transition name="call">
        <div
          v-if="call"
          :key="call.key"
          class="call glass rounded-[2rem] px-6 py-3 text-center compact:px-4 compact:py-2 sm:px-10 sm:py-4"
        >
          <p class="flex items-center justify-center gap-3 sm:gap-4">
            <span
              v-if="call.number !== undefined"
              class="spin grid size-10 shrink-0 place-items-center rounded-full font-mono text-xl font-semibold tabular-nums sm:size-16 sm:text-3xl short:size-10 short:text-xl"
              :class="`spin-${pocketColor(call.number)}`"
              dir="ltr"
              >{{ call.number }}</span
            >
            <span
              class="call-text text-lg font-light tracking-[0.2em] text-highlighted uppercase sm:text-3xl short:text-lg"
            >
              {{ call.text }}
            </span>
          </p>
          <p
            v-if="call.sub"
            class="mt-0.5 text-sm sm:mt-1 sm:text-lg short:text-sm"
            :class="call.win ? 'text-lucky font-medium' : 'text-muted'"
          >
            {{ call.sub }}
          </p>
        </div>
      </Transition>
    </div>

    <!-- Over the table's top edge: the game, the jackpot and the bank; the last spins and what the last one did. -->
    <div
      ref="top"
      class="pointer-events-none absolute inset-x-0 top-0 z-10 space-y-2 p-2 sm:space-y-3 sm:p-4 short:space-y-2 short:p-2"
    >
      <RouletteStage
        class="glass pointer-events-auto mx-auto max-w-6xl rounded-[1.5rem] px-3 py-2 sm:px-6 sm:py-3 short:py-2"
      />

      <div class="mx-auto flex max-w-6xl flex-wrap items-start justify-between gap-2">
        <!--
          What the last spin did: your win, or what the bank paid. A phone has
          the croupier's call and the last spins for it, and keeps only a win.
        -->
        <div class="min-w-0" :class="{ 'compact:hidden': spinning || landing || !iWon }" aria-live="polite">
          <p
            v-if="spinning || landing"
            class="glass pointer-events-auto rounded-full px-3 py-1.5 kicker text-secondary"
          >
            {{ t('roulette.spinning') }}
          </p>
          <div v-else-if="shown" class="glass pointer-events-auto max-w-sm rounded-2xl px-3.5 py-2">
            <template v-if="iWon">
              <p class="flex items-center gap-2">
                <UIcon name="i-lucide-trophy" class="size-5 shrink-0 text-secondary" />
                <span class="text-lucky text-lg font-medium">
                  {{ t('reveal.youWon', { amount: chipsText(iWon.amount) }) }}
                </span>
              </p>
              <p class="text-xs text-pretty text-muted">
                {{ t('roulette.landed', { number: formatNumber(shown.data.drawnNumber) }) }} ·
                {{ t(shown.data.status === RoundStatus.Settled ? 'roulette.paid' : 'roulette.paying') }}
              </p>
              <p v-if="iWon.jackpot > 0n" class="text-xs text-secondary">
                {{ t('roulette.jackpot.won', { amount: chipsText(iWon.jackpot) }) }}
              </p>
              <ShareButton
                :path="localePath(roundPath(shown.data.kind, shown.data.period))"
                :text="t('reveal.youWon', { amount: chipsText(iWon.amount) })"
                :label="t('share.label')"
                size="xs"
                color="secondary"
                variant="soft"
                class="mt-1.5"
              />
            </template>
            <template v-else>
              <p class="text-sm text-highlighted">
                {{ t('roulette.landed', { number: formatNumber(shown.data.drawnNumber) }) }}
              </p>
              <p class="text-xs text-pretty text-muted">
                <template v-if="iLost">{{ t('roulette.lost') }}</template>
                <template v-else-if="shown.data.payout > 0n">
                  {{ t('roulette.paidOut', { amount: chipsText(shown.data.payout) }) }}
                </template>
                <template v-else>{{ t('roulette.nobody') }}</template>
              </p>
              <p v-if="outcome && outcome.jackpot > 0n" class="text-xs text-secondary">
                {{ t('roulette.jackpot.hit', { amount: chipsText(outcome.jackpot) }) }}
              </p>
            </template>
          </div>
        </div>

        <!-- The last spins, the latest first, and the numbers that came up most or not at all. -->
        <nav
          v-if="recent.length"
          class="glass pointer-events-auto ms-auto max-w-full space-y-1 rounded-2xl px-2 py-1.5 sm:px-2.5 sm:py-2 short:hidden"
          :aria-label="t('roulette.recent')"
        >
          <ol class="flex max-w-[min(100%,26rem)] gap-1 overflow-x-auto" dir="ltr">
            <li v-for="(r, i) in recent" :key="r.address" class="shrink-0">
              <NuxtLink
                :to="localePath(roundPath(r.data.kind, r.data.period))"
                class="spin grid place-items-center rounded-full font-mono tabular-nums"
                :class="[
                  `spin-${pocketColor(r.data.drawnNumber)}`,
                  i ? 'size-6 text-[0.6rem]' : 'size-7 text-[0.65rem] sm:size-8 sm:text-xs',
                ]"
                :title="`${roundTitle(r.data.kind, r.data.period)} · ${t('roulette.landed', { number: formatNumber(r.data.drawnNumber) })}`"
              >
                {{ r.data.drawnNumber }}
              </NuxtLink>
            </li>
          </ol>
          <p class="flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.65rem] text-muted compact:hidden">
            <span v-if="hot.length" class="flex items-center gap-1">
              <UIcon name="i-lucide-flame" class="size-3 text-warning" />
              {{ t('roulette.hot') }}
              <span
                v-for="n in hot"
                :key="n"
                class="spin grid size-4.5 place-items-center rounded-full font-mono text-[0.55rem]"
                :class="`spin-${pocketColor(n)}`"
                dir="ltr"
                >{{ n }}</span
              >
            </span>
            <span class="flex items-center gap-1">
              <UIcon name="i-lucide-snowflake" class="size-3 text-info" />
              {{ t('roulette.cold', { n: formatNumber(unseen), spins: formatNumber(spun.length) }, spun.length) }}
            </span>
          </p>
        </nav>
      </div>
    </div>

    <!-- Over the table's foot: the dock, with the minute running along its top. -->
    <div ref="foot" class="pointer-events-none absolute inset-x-0 bottom-0 z-10 space-y-1.5 p-2 sm:p-4 short:p-2">
      <UAlert
        v-if="configMissing"
        color="warning"
        variant="subtle"
        icon="i-lucide-construction"
        class="glass pointer-events-auto mx-auto max-w-6xl"
        :title="t('pick.notSetUp')"
      />
      <UAlert
        v-else-if="paused"
        color="warning"
        variant="subtle"
        icon="i-lucide-pause"
        class="glass pointer-events-auto mx-auto max-w-6xl"
        :title="t('pick.paused')"
      />

      <div
        class="buy-bar roulette-dock glass pointer-events-auto mx-auto relative max-w-6xl space-y-1.5 rounded-[1.5rem] p-2 compact:pt-3.5 sm:space-y-2 sm:p-3 short:space-y-1.5"
      >
        <!--
          The minute: a groove filling as it runs. On a phone it is the dock's
          top edge, its seconds on the line under it, and the croupier calls
          the bets open and closed.
        -->
        <div class="flex items-center gap-3 px-1 compact:absolute compact:inset-x-5 compact:top-1.5 compact:px-0">
          <p class="kicker shrink-0 text-[0.6rem] compact:hidden" :class="closing ? 'text-warning' : 'text-tertiary'">
            {{ closing ? t('roulette.noMoreBets') : t('roulette.placeBets') }}
          </p>
          <div class="h-1.5 flex-1 overflow-hidden rounded-full shadow-(--neu-in-sm) compact:h-1" aria-hidden="true">
            <div class="minute h-full rounded-full" :class="{ closing }" :style="{ width: `${elapsed * 100}%` }" />
          </div>
          <!-- The seconds left, here too: on a tall phone the wheel's dish can sit under the strip on top. -->
          <div class="shrink-0 compact:hidden">
            <LotteryCountdown
              v-if="period !== null && !spinning && !landing"
              :ms="left"
              seconds
              :final="10"
              class="text-xs"
            />
          </div>
        </div>

        <div
          class="flex flex-col gap-1.5 sm:gap-2 lg:flex-row lg:items-center lg:gap-3 short:flex-row short:flex-wrap short:items-center short:gap-x-3 short:gap-y-1.5"
        >
          <!-- The rack: the chip each tap stakes, or an amount typed in. It scrolls sideways on a phone. -->
          <div
            class="flex min-w-0 items-center gap-2 overflow-x-auto px-0.5 pt-2 pb-1 compact:gap-1.5 lg:flex-1 short:order-2 short:flex-1 short:basis-[17rem]"
            role="group"
            :aria-label="t('roulette.chips')"
          >
            <button
              v-for="amount in rack"
              :key="String(amount)"
              type="button"
              class="rack-chip font-mono"
              :class="{ on: chip === amount && typed === null, over: tooBigStraight.has(amount) }"
              :style="tone(amount)"
              :title="tooBigStraight.has(amount) ? t('roulette.bank.straight') : undefined"
              :aria-label="t('roulette.chip', { amount: formatNumber(amount) })"
              :aria-pressed="chip === amount && typed === null"
              dir="ltr"
              @click="pick(amount)"
            >
              {{ chipFace(amount) }}
            </button>
            <UInputNumber
              v-model="typed"
              :min="0"
              :step="10"
              :format-options="{ maximumFractionDigits: 0 }"
              size="sm"
              orientation="vertical"
              class="w-32 shrink-0 compact:w-auto compact:min-w-16 compact:flex-1"
              :ui="{ increment: 'compact:hidden', decrement: 'compact:hidden', base: 'compact:pe-2.5' }"
              :placeholder="t('roulette.customShort')"
              :aria-label="t('roulette.custom')"
            />
          </div>

          <!-- What the chip in hand wins on the bet under the mouse, or what your bets can win. -->
          <div
            class="flex items-center justify-between gap-3 px-1.5 text-xs compact:order-first compact:gap-2 lg:w-56 lg:flex-col lg:items-end lg:gap-0.5 short:w-auto short:flex-1 short:basis-48 short:flex-row short:items-center short:gap-2"
          >
            <p class="flex min-w-0 items-center gap-1 text-toned compact:flex-1">
              <span v-if="refused || hoverShort" class="truncate text-warning">{{ refused ?? hoverShort }}</span>
              <span v-else-if="preview" class="truncate text-highlighted">{{ preview }}</span>
              <span v-else-if="total > 0n" class="truncate">{{
                t('roulette.slip', { amount: chipsText(total) })
              }}</span>
              <span v-else class="truncate">{{ t('roulette.tapHint') }}</span>
              <UPopover :content="{ side: 'top' }">
                <UButton
                  icon="i-lucide-circle-help"
                  color="neutral"
                  variant="link"
                  size="xs"
                  class="shrink-0"
                  :aria-label="t('home.howItWorks')"
                />
                <template #content>
                  <div class="max-w-xs space-y-2 p-4 text-sm text-pretty text-toned">
                    <p>{{ t('roulette.hint', { edge: percent(feeBps) }) }}</p>
                    <p class="text-xs text-muted">
                      {{ t('roulette.fine', { edge: percent(feeBps), jackpot: percent(JACKPOT_BPS) }) }}
                    </p>
                  </div>
                </template>
              </UPopover>
            </p>
            <p class="flex shrink-0 items-baseline gap-2" :class="{ 'compact:hidden': bestWin === 0n }">
              <span class="kicker text-[0.6rem] compact:tracking-wider">{{ t('roulette.upTo') }}</span>
              <span class="readout text-base" dir="ltr"
                ><ChipsGlyph class="me-0.5" />{{ formatNumber(Math.round(bestShown)) }}</span
              >
            </p>
            <div class="hidden shrink-0 compact:block">
              <LotteryCountdown
                v-if="period !== null && !spinning && !landing"
                :ms="left"
                seconds
                :final="10"
                class="text-xs"
              />
            </div>
          </div>

          <!-- The quick bets, and the button. -->
          <!-- On its side the quick bets join the line on top, and the button the chips' line. -->
          <div class="flex flex-wrap items-center gap-2 lg:w-[24rem] short:contents">
            <div class="flex shrink-0 items-center short:order-1">
              <UTooltip :text="t('roulette.neighboursHint')">
                <UButton
                  icon="i-lucide-git-commit-horizontal"
                  :aria-label="t('roulette.neighbours')"
                  :aria-pressed="neighbours"
                  :color="neighbours ? 'secondary' : 'neutral'"
                  :variant="neighbours ? 'soft' : 'ghost'"
                  size="sm"
                  @click="neighbours = !neighbours"
                />
              </UTooltip>
              <UTooltip v-for="action in actions" :key="action.key" :text="action.label">
                <UButton
                  :icon="action.icon"
                  :aria-label="action.label"
                  :disabled="action.disabled"
                  color="neutral"
                  variant="ghost"
                  size="sm"
                  @click="action.run"
                />
              </UTooltip>
            </div>
            <div class="relative min-w-40 flex-1 short:order-3 short:basis-40">
              <ClientOnly>
                <UButton
                  v-if="connected"
                  size="lg"
                  block
                  :loading="busy"
                  :disabled="!canPlace"
                  class="bg-lucky rounded-2xl px-4 py-2.5 text-sm leading-tight sm:py-3 short:py-2 font-medium whitespace-normal text-white shadow-(--neu-accent) hover:opacity-95 active:shadow-(--neu-in-sm) disabled:opacity-50"
                  icon="i-lucide-coins"
                  @click="place"
                >
                  {{ placeLabel }}
                </UButton>
                <WalletButton v-else block />
              </ClientOnly>
              <LotteryBurst ref="burst" />
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
/* The table: the screen's height from where it starts to the dock, never too short to play on. */
.table-stage {
  height: calc(100svh - var(--stage-top, var(--ui-header-height)) - var(--app-dock));
  min-height: 34rem;
  max-height: 72rem;
}

/* A phone's screen is shorter than that: the dock stays over the game tabs, where the thumb is. */
@media (max-width: 40rem) {
  .table-stage {
    min-height: 24rem;
  }
}

/* On its side the header scrolls away (AppHeader): the table is the screen over the game tabs. */
@media (max-height: 30rem) {
  .table-stage {
    height: calc(100svh - var(--app-dock));
    min-height: 15rem;
  }
}

/* What floats over the table: frosted page, raised. */
.glass {
  background: color-mix(in oklab, var(--ui-bg) 72%, transparent);
  backdrop-filter: blur(14px) saturate(1.2);
  box-shadow: var(--neu-sm);
}

/* Before the scene loads (and on the server): the baize under its lamp. */
.felt-glow {
  background: radial-gradient(ellipse at 50% 45%, var(--casino-felt), var(--casino-felt-deep) 75%);
}

/* The minute: the time gone, filling its groove. */
.minute {
  background: var(--ui-secondary);
  transition:
    width 1s linear,
    background-color 0.4s;
}

.minute.closing {
  background: var(--ui-warning);
}

@media (prefers-reduced-motion: reduce) {
  .minute {
    transition: none;
  }
}

/* The clock in the wheel's middle: as large as the dish lets it be. */
.dish-clock {
  font-size: 1.1rem;
}

@media (min-width: 40rem) {
  .dish-clock {
    font-size: 1.75rem;
  }
}

@media (min-width: 64rem) {
  .dish-clock {
    font-size: 2.25rem;
  }
}

/* On a short screen the table, and its dish, are small. */
@media (max-height: 30rem) {
  .dish-clock {
    font-size: 1.1rem;
  }
}

/* The rack's chips, as casino chips: a face in the chip's color, spots round its edge, an inlay ring. */
.rack-chip {
  position: relative;
  display: grid;
  flex-shrink: 0;
  width: 2.75rem;
  height: 2.75rem;
  place-items: center;
  border-radius: 9999px;
  font-size: 0.62rem;
  font-weight: 600;
  text-shadow: 0 1px 1px oklch(0% 0 0 / 0.5);
  background:
    radial-gradient(circle, var(--tone) 0 56%, transparent 57%),
    repeating-conic-gradient(var(--tone) 0 30deg, var(--spot) 30deg 45deg);
  box-shadow:
    0 3px 0 color-mix(in oklab, var(--tone) 55%, black),
    0 6px 10px -4px oklch(0% 0 0 / 0.55);
  transition:
    transform 0.25s var(--ease-spring),
    box-shadow 0.25s;
}

@media (width < 40rem), (max-height: 30rem) {
  .rack-chip {
    width: 2.5rem;
    height: 2.5rem;
  }
}

/* The narrowest phones: five chips and the amount in one row. */
@media (max-width: 22.5rem) {
  .rack-chip {
    width: 2.25rem;
    height: 2.25rem;
  }
}

.rack-chip::after {
  content: '';
  position: absolute;
  inset: 20%;
  border-radius: inherit;
  box-shadow: inset 0 0 0 1px color-mix(in oklab, var(--spot) 55%, transparent);
  pointer-events: none;
}

.rack-chip:hover {
  transform: translateY(-2px);
}

.rack-chip:focus-visible {
  outline: 2px solid var(--ui-primary);
  outline-offset: 3px;
}

/* A chip the bank could not cover on one number: faded on the rack (an outside bet may still take it). */
.rack-chip.over {
  opacity: 0.45;
  filter: saturate(0.5);
}

/* The chip in hand lifts off the rack. */
.rack-chip.on {
  transform: translateY(-5px);
  box-shadow:
    0 3px 0 color-mix(in oklab, var(--tone) 55%, black),
    0 12px 14px -6px oklch(0% 0 0 / 0.6),
    0 0 0 2px var(--casino-brass);
}

/* The croupier's call: it drops in over the felt and fades away. */
.call {
  max-width: min(100%, 36rem);
}

.call-enter-active {
  transition:
    opacity 0.3s,
    transform 0.45s var(--ease-spring);
}

.call-leave-active {
  transition:
    opacity 0.35s,
    transform 0.35s;
}

.call-enter-from {
  opacity: 0;
  transform: translateY(-0.75rem) scale(0.92);
}

.call-leave-to {
  opacity: 0;
  transform: scale(0.97);
}

@media (prefers-reduced-motion: reduce) {
  .call-enter-active,
  .call-leave-active {
    transition: none;
  }
}

/* The spins: balls in their pocket's color. */
.spin {
  color: var(--casino-ivory);
  box-shadow: var(--neu-xs);
  transition: transform 0.2s var(--ease-spring);
}

a.spin:hover {
  transform: translateY(-2px);
}

.spin-red {
  background: var(--casino-red);
}

.spin-black {
  background: var(--casino-black);
  outline: 1px solid color-mix(in oklab, var(--casino-ivory) 30%, transparent);
  outline-offset: -1px;
}

.spin-green {
  background: var(--casino-green);
}
</style>
