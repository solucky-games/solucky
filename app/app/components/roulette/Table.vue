<script setup lang="ts">
import type { Account } from '@solana/kit';
import {
  type Bet,
  type Board,
  fetchBoard,
  GameKind,
  getBetSize,
  leadShare,
  type LotteryKind,
  MAX_BET_ENTRIES,
  msUntilClose,
  POCKETS,
  prizeFor,
  raised,
  RoundStatus,
  stakeEntries,
} from '@solucky/client';

/**
 * The roulette's casino table, all of it on one screen: the strip with the
 * pots on top; the wheel, with the minute running round it, the clock or the
 * last number in its middle, what the last spin did under it and the spins
 * before; beside it the felt, and under the felt the dock: the chips, the
 * quick bets (double, repeat, the best spot), your chance and the button.
 * On a phone the dock stays at the foot of the screen, and while the wheel
 * is out of sight a pill in it follows the spin.
 *
 * The wheel and the felt show whose each pocket is: the bet that wins if the
 * ball stops there is the top stake on the number closest to it around the
 * wheel. A mouse over a number shows what you would own with the chip in
 * hand there. While the minute runs, pick a chip and tap numbers, sections
 * or colors to stack your stakes, then place them all at once from your
 * wallet (or quick buy). Every wallet's stakes show on the felt as they
 * confirm, read from the chain, with a nudge over the live socket so they
 * show at once. In the minute's last seconds bets close and the ball is
 * launched; seconds after the minute, once the round is drawn on-chain, it
 * drops into the drawn number, and the highest stake on the number closest
 * to it takes half of the bets.
 */
const { t } = useI18n();
const lottery = useLottery();
const {
  kind,
  period,
  pot,
  round,
  rounds,
  board,
  bets,
  myBet,
  myStakes,
  ticketPrice,
  feeBps,
  config,
  configMissing,
  busy,
  loading,
  error,
} = lottery;
const { connected, balance, address } = useWallet();
const { client } = useSolana();
const { country } = useCountry();
const { named } = useWho();
const live = useLive();
const sound = useSound();
const now = useNow();
const toast = useToast();
const quick = useQuickBuy();
const { rentPerByte } = useRent();
const localePath = useLocalePath();
const intl = useIntlLocale();
const fee = computed(() =>
  new Intl.NumberFormat(intl.value, { style: 'percent', maximumFractionDigits: 2 }).format(feeBps.value / 10_000),
);
const percent = computed(() => new Intl.NumberFormat(intl.value, { style: 'percent', maximumFractionDigits: 0 }));

const left = computed(() =>
  period.value === null ? 0 : msUntilClose(kind.value as LotteryKind, period.value, now.value),
);
/** The last seconds of the minute: no more bets. */
const closing = computed(() => left.value < CLOSING_MS);
/** How far the minute is, 0 to 1: the ring round the wheel. */
const elapsed = computed(() => Math.min(1, Math.max(0, 1 - left.value / 60_000)));

// The pause only stops a new round from opening.
const paused = computed(() => (config.value?.data.paused ?? false) && !round.value);
const roundOpen = computed(() => {
  const status = round.value?.data.status;
  return status === undefined || status === RoundStatus.Open;
});
const open = computed(() => !closing.value && roundOpen.value && !configMissing.value && !paused.value);

// The chip in hand: one of the rack's, or an amount typed in. The table's minimum bet until one is picked.
const rack = computed(() => (ticketPrice.value === null ? [] : chipRack(ticketPrice.value)));
const picked = ref<bigint | null>(null);
const typed = ref<number | null>(null);
const chip = computed(() => picked.value ?? ticketPrice.value ?? 0n);
/** A chip's color by its place in the rack, the table's minimum always red; and its face, with no leading zero. */
const tone = (i: number) => `tone-${5 - rack.value.length + i}`;
const face = (amount: bigint) => formatSol(amount).replace(/^0\./, '.');
function pick(amount: bigint) {
  picked.value = amount;
  typed.value = null;
  sound.play('click');
}
watch(typed, (sol) => {
  if (sol !== null && sol > 0) picked.value = BigInt(Math.round(sol * 1e9));
});

// Your chips, before they are placed: each tap adds the chip in hand to its numbers. They go with the minute.
type Tap = { numbers: number[]; stake: bigint };
const taps = ref<Tap[]>([]);
watch(period, () => (taps.value = []));
const slip = computed(() => slipOf(taps.value));
const total = computed(() => [...slip.value.values()].reduce((a, b) => a + b, 0n));
/** The chips you last placed, to place again (while the page is open). */
const lastTaps = ref<Tap[]>([]);

function add(numbers: number[]) {
  if (busy.value || chip.value <= 0n) return;
  live.touchKeypad();
  taps.value = [...taps.value, { numbers, stake: chip.value }];
  sound.play('click');
}

/** Adds taps already made: the slip again (double), or the chips you last placed (repeat). */
function again(more: readonly Tap[]) {
  if (busy.value || !more.length) return;
  live.touchKeypad();
  taps.value = [...taps.value, ...more];
  sound.play('click');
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
/** Your stakes by number once your chips are placed, and the board then. */
const after = computed(() => myStakes.value.map((stake, n) => stake + (slip.value.get(n) ?? 0n)));
const boardAfter = computed(() => raised(board.value, myStakes.value, after.value));
const tooMany = computed(() => stakeEntries(slip.value).length > MAX_BET_ENTRIES);
const tooLow = computed(() => ticketPrice.value !== null && total.value > 0n && total.value < ticketPrice.value);
const cost = computed(() => (total.value === 0n ? null : lottery.stakeCost(total.value)));
const quickPays = computed(() => total.value > 0n && quick.covers(lottery.stakeCost(total.value, 0)));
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
    balance: quickPays.value ? null : balance.value,
    cost: cost.value,
    busy: busy.value,
    spinning: false,
  }),
);
const placeLabel = computed(() => {
  if (block.value === 'closing') return t('roulette.noMoreBets');
  if (block.value === 'notEnough') return t('pick.notEnough');
  if (block.value === 'loading') return t('pick.loading');
  if (block.value === 'over') return t('pick.over');
  if (tooMany.value) return t('roulette.tooMany');
  if (ticketPrice.value === null) return t('pick.loading');
  if (tooLow.value || total.value === 0n) return t('roulette.minimum', { price: formatSol(ticketPrice.value) });
  return t('roulette.place', { price: formatSol(total.value) });
});
const canPlace = computed(
  () => total.value > 0n && !tooMany.value && !tooLow.value && (block.value === null || block.value === 'busy'),
);
/** The share of the wheel closest to the numbers you lead, with the chips about to be placed. */
const chance = computed(() =>
  after.value.some((stake) => stake > 0n) ? leadShare(boardAfter.value.top, after.value) : null,
);
// If you win alone, with your chips in the pot.
const prizeIfYouWin = computed(() => prizeFor(pot.value + total.value, GameKind.Roulette));
const prizeShown = useTween(() => Number(prizeIfYouWin.value));

// The map: whose each pocket is, and what the chip in hand would make of it.
/** The number under the mouse: the map shows what you would own with the chip in hand added there. */
const hovered = ref<number | null>(null);
watch([period, open], () => (hovered.value = null));
/** Your chance on each number with the chip in hand added, while bets are open. */
const chances = computed(() =>
  open.value && chip.value > 0n ? chancesWith(board.value, myStakes.value, after.value, chip.value) : null,
);
/** Where the chip in hand wins the most of the wheel: marked on the felt, and where the best spot puts it. */
const best = computed(() => (chances.value ? bestSpots(chances.value, boardAfter.value.top) : []));
const bestSet = computed(() => new Set(best.value));
/** Your stakes as the map shows them: with the chip in hand on the number under the mouse. */
const shownAfter = computed(() => {
  const n = hovered.value;
  if (n === null) return after.value;
  const next = [...after.value];
  next[n] = next[n]! + chip.value;
  return next;
});
const owners = computed(() =>
  pocketOwners(raised(board.value, myStakes.value, shownAfter.value).top, shownAfter.value),
);
const previewChance = computed(() => (hovered.value === null ? null : (chances.value?.[hovered.value] ?? null)));
const chanceShown = useTween(() => chance.value ?? 0, 500);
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
  {
    key: 'best',
    icon: 'i-lucide-crosshair',
    label: t('roulette.best'),
    tip: t('roulette.bestHint'),
    disabled: !best.value.length,
    run: () => add([best.value[0]!]),
  },
]);

const burst = useTemplateRef<{ fire: (count?: number, fly?: boolean) => void }>('burst');

async function place() {
  if (!canPlace.value || block.value !== null) {
    sound.play('wrong');
    return;
  }
  sound.play('commit');
  // A code the picker doesn't know (the host may report one) stays private.
  const code = country.value && COUNTRY_CODES.includes(country.value) ? country.value : null;
  const signature = await lottery.placeBets(slip.value, code);
  sound.play(signature ? 'committed' : 'wrong');
  if (signature) {
    burst.value?.fire();
    lastTaps.value = taps.value;
    taps.value = [];
  }
}

// The spin. The last round drawn sets where the ball rests; the round just
// ended, or this one in its last seconds with bets on it, keeps the ball running.
const lastDrawn = computed(
  () =>
    rounds.value.find(
      (r) =>
        r.data.period !== period.value &&
        (r.data.status === RoundStatus.Drawn || r.data.status === RoundStatus.Settled),
    ) ?? null,
);
const justEnded = computed(() =>
  period.value === null ? null : (rounds.value.find((r) => r.data.period === period.value! - 1) ?? null),
);
const spinning = computed(() => {
  const ended = justEnded.value?.data.status;
  if (ended === RoundStatus.Open || ended === RoundStatus.Closed) return true;
  return closing.value && bets.value.length > 0;
});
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
/** The ball is coming to rest on a new draw (the next minute's bets are already open). */
const landing = computed(() => !!result.value && landedKey.value !== null && result.value.key !== landedKey.value);
/** When the ball last came to rest here: for a while the wheel's middle shows the number. */
const landedAt = ref<number | null>(null);
const fresh = computed(() => landedAt.value !== null && now.value - landedAt.value < 10_000);
/** The last spins, newest first, but not the one the ball is still rolling to. */
const recent = computed(() =>
  rounds.value
    .filter(
      (r) =>
        r.data.period !== period.value &&
        (r.data.status === RoundStatus.Drawn || r.data.status === RoundStatus.Settled) &&
        !(landing.value && r.address === result.value?.key),
    )
    .slice(0, 10),
);

// The last spin's board: how many top stakes shared the prize, and what the weekly pot added to each.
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

// Every round's bets as last read, by round: a round's bets are closed once it is paid, and the next
// minute's list replaces them. Keyed by the bets' own round, so a list read late never lands on the next one.
const betsOf = new Map<string, readonly Account<Bet>[]>();
watch(bets, (all) => {
  if (all[0]) betsOf.set(all[0].data.round, all);
});
const stakesIn = (key: string) => betsOf.get(key)?.find((bet) => bet.data.owner === address.value)?.data.stakes;

const cheered = new Set<string>();
/** The last spin you won, once the ball has stopped on it: its block under the wheel says so. */
const won = ref<string | null>(null);
function onLanded() {
  if (!lastDrawn.value) return;
  landedKey.value = lastDrawn.value.address;
  landedAt.value = now.value;
  sound.play('commit');
}
// Once the ball has stopped on a round where you held the top stake of the winning number: the table celebrates.
watch([shown, outcome], ([r, result]) => {
  if (!r || !result || cheered.has(r.address)) return;
  cheered.add(r.address);
  const n = r.data.winningNumber;
  const mine = stakesIn(r.address)?.[n] ?? 0n;
  if (!address.value || mine === 0n || mine !== result.top[n]) return;
  won.value = r.address;
  sound.play('pot');
  burst.value?.fire(40, false);
  toast.add({
    title: t('reveal.youWon', { amount: formatSol(r.data.payout, 3) }),
    description: result.weekly > 0n ? t('roulette.weeklyWon', { amount: formatSol(result.weekly, 3) }) : undefined,
    icon: 'i-lucide-trophy',
    color: 'success',
  });
});
/** The last spin, if you had bets on it and did not win it: the share of the wheel they held. */
const lostChance = computed(() => {
  const r = shown.value;
  if (!r || !outcome.value || won.value === r.address) return null;
  const mine = stakesIn(r.address);
  return mine?.some((stake) => stake > 0n) ? leadShare(outcome.value.top, mine) : null;
});
/** Who won the last spin, when one player did and the table saw their bet. */
const winner = computed(() => {
  const r = shown.value;
  const board = outcome.value;
  if (!r || !board || board.winners !== 1) return null;
  const n = r.data.winningNumber;
  const bet = betsOf.get(r.address)?.find((b) => b.data.stakes[n] === board.top[n]);
  return bet ? named(bet.data.owner) : null;
});

// On a phone the dock follows the spin while the wheel is out of sight.
const wheelBox = useTemplateRef<HTMLElement>('wheelBox');
const wheelSeen = ref(true);
let observer: IntersectionObserver | undefined;
onMounted(() => {
  observer = new IntersectionObserver(([entry]) => (wheelSeen.value = entry?.isIntersecting ?? true), {
    threshold: 0.3,
  });
  if (wheelBox.value) observer.observe(wheelBox.value);
});
onBeforeUnmount(() => observer?.disconnect());
const pill = computed(() => !wheelSeen.value && (spinning.value || landing.value || (!!shown.value && fresh.value)));
function watchSpin() {
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  wheelBox.value?.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' });
}
</script>

<template>
  <LotterySurface hero>
    <RouletteStage class="p-5 sm:px-7 sm:pt-6 sm:pb-5" />

    <!-- The wheel, then the felt with the dock under it: side by side, or one after the other on a phone. -->
    <div
      class="grid grid-cols-1 gap-6 px-5 pb-5 sm:px-7 sm:pb-7 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-x-8"
    >
      <!-- The wheel: the minute round it, the clock or the last number in its middle, the last spin under it. -->
      <div class="flex min-w-0 flex-col items-center gap-4">
        <div ref="wheelBox" class="relative w-full max-w-[17rem] sm:max-w-[22rem] lg:max-w-[25rem]">
          <RouletteWheel :ring="POCKETS" :spinning="spinning" :result="result" :owners="owners" @landed="onLanded">
            <div v-if="spinning || landing" class="flex flex-col items-center gap-1.5 px-3">
              <span class="led-dot animate-breathe text-warning" aria-hidden="true" />
              <p class="kicker text-[0.6rem] text-balance text-warning">{{ t('roulette.noMoreBets') }}</p>
            </div>
            <div v-else-if="shown && fresh" class="flex flex-col items-center gap-1.5">
              <p class="kicker text-[0.6rem]">{{ t('roulette.last') }}</p>
              <span
                class="spin grid size-14 place-items-center rounded-full font-mono text-2xl font-semibold tabular-nums sm:size-20 sm:text-4xl"
                :class="`spin-${pocketColor(shown.data.drawnNumber)}`"
                dir="ltr"
              >
                {{ shown.data.drawnNumber }}
              </span>
            </div>
            <div v-else class="flex flex-col items-center gap-1.5 px-3">
              <p class="kicker text-[0.6rem] text-balance" :class="closing ? 'text-warning' : 'text-tertiary'">
                {{ closing ? t('roulette.noMoreBets') : t('roulette.placeBets') }}
              </p>
              <ClientOnly>
                <LotteryCountdown v-if="period !== null" :ms="left" seconds :final="10" class="dish-clock" />
              </ClientOnly>
            </div>
          </RouletteWheel>
          <!-- The minute, in the gap between the wheel and its disc. -->
          <svg
            viewBox="-100 -100 200 200"
            class="pointer-events-none absolute inset-0 size-full -rotate-90"
            aria-hidden="true"
          >
            <circle r="95.6" class="minute-track" />
            <circle
              r="95.6"
              class="minute"
              :class="{ closing }"
              pathLength="1"
              :style="{ strokeDashoffset: 1 - elapsed }"
            />
          </svg>
        </div>

        <!-- What the last spin did: your win, your chance on it, or who took it. -->
        <div class="min-h-[3.25rem] text-center" aria-live="polite">
          <p v-if="spinning || landing" class="kicker text-secondary">{{ t('roulette.spinning') }}</p>
          <template v-else-if="shown && won === shown.address">
            <p class="flex items-center justify-center gap-2">
              <UIcon name="i-lucide-trophy" class="size-6 shrink-0 text-secondary" />
              <span class="text-lucky text-2xl font-medium">
                {{ t('reveal.youWon', { amount: formatSol(shown.data.payout, 3) }) }}
              </span>
            </p>
            <p class="text-sm text-pretty text-muted">
              {{ t('roulette.landed', { number: formatNumber(shown.data.drawnNumber) }) }} ·
              {{ t(shown.data.status === RoundStatus.Settled ? 'roulette.paid' : 'roulette.paying') }}
            </p>
            <p v-if="outcome && outcome.weekly > 0n" class="text-sm text-secondary">
              {{ t('roulette.weeklyWon', { amount: formatSol(outcome.weekly, 3) }) }}
            </p>
            <ShareButton
              :path="localePath(roundPath(shown.data.kind, shown.data.period))"
              :text="t('reveal.youWon', { amount: formatSol(shown.data.payout, 3) })"
              :label="t('share.label')"
              size="sm"
              color="secondary"
              variant="soft"
              class="mt-2"
            />
          </template>
          <template v-else-if="shown">
            <p class="text-highlighted">
              {{ t('roulette.landed', { number: formatNumber(shown.data.drawnNumber) }) }}
            </p>
            <p class="text-sm text-pretty text-muted">
              <template v-if="lostChance !== null">
                {{
                  t('roulette.lost', {
                    number: formatNumber(shown.data.winningNumber),
                    chance: percent.format(lostChance),
                  })
                }}
              </template>
              <template v-else-if="winner">
                {{
                  t('roulette.takes', {
                    number: formatNumber(shown.data.winningNumber),
                    who: winner,
                    prize: formatSol(shown.data.payout, 3),
                  })
                }}
              </template>
              <template v-else>
                {{
                  t(
                    'roulette.closestWins',
                    {
                      number: formatNumber(shown.data.winningNumber),
                      prize: formatSol(shown.data.payout, 3),
                      n: outcome?.winners ?? 1,
                    },
                    outcome?.winners ?? 1,
                  )
                }}
              </template>
            </p>
            <p v-if="outcome && outcome.weekly > 0n" class="text-sm text-secondary">
              {{ t('roulette.weeklyWon', { amount: formatSol(outcome.weekly, 3) }) }}
            </p>
          </template>
        </div>

        <!-- Where the ball stopped, spin after spin, as the board over a casino's wheel shows it. -->
        <nav v-if="recent.length" class="w-full" :aria-label="t('roulette.recent')">
          <ol class="flex flex-wrap justify-center gap-1.5" dir="ltr">
            <li v-for="(r, i) in recent" :key="r.address">
              <NuxtLink
                :to="localePath(roundPath(r.data.kind, r.data.period))"
                class="spin grid place-items-center rounded-full font-mono tabular-nums"
                :class="[`spin-${pocketColor(r.data.drawnNumber)}`, i ? 'size-7 text-[0.65rem]' : 'size-9 text-xs']"
                :title="`${roundTitle(r.data.kind, r.data.period)} · ${t('roulette.landed', { number: formatNumber(r.data.drawnNumber) })}`"
              >
                {{ r.data.drawnNumber }}
              </NuxtLink>
            </li>
          </ol>
        </nav>
      </div>

      <!-- The felt, and the dock under it. -->
      <div class="flex min-w-0 flex-col gap-3">
        <RouletteFelt
          :ring="POCKETS"
          :board="board"
          :bets="bets"
          :wallet="address"
          :mine="myStakes"
          :slip="slip"
          :open="open && !busy"
          :drawn="shown?.data.drawnNumber ?? null"
          :winning="shown?.data.winningNumber ?? null"
          :owners="owners"
          :chances="chances"
          :best="bestSet"
          @add="add"
          @hover="hovered = $event"
        />

        <UAlert
          v-if="configMissing"
          color="warning"
          variant="subtle"
          icon="i-lucide-construction"
          :title="t('pick.notSetUp')"
        />
        <UAlert v-else-if="paused" color="warning" variant="subtle" icon="i-lucide-pause" :title="t('pick.paused')" />

        <!-- The dock: the chips; your chance and what you would win; the quick bets and the button. On a phone it
             stays at the foot of the screen (main.css lifts what floats there), with a pill following the spin while
             the wheel is out of sight. -->
        <div
          class="buy-bar roulette-dock space-y-2.5 rounded-[1.5rem] p-2.5 shadow-(--neu-in-sm) max-lg:sticky max-lg:bottom-3 max-lg:z-30 max-lg:bg-default max-lg:shadow-(--neu-lg)"
        >
          <button
            v-if="pill"
            type="button"
            class="dock-pill flex w-full items-center justify-center gap-2 rounded-full py-1.5 text-sm shadow-(--neu-xs) lg:hidden"
            :aria-label="t('roulette.watch')"
            @click="watchSpin"
          >
            <template v-if="spinning || landing">
              <span class="led-dot animate-breathe text-warning" aria-hidden="true" />
              <span class="text-highlighted">{{ t('roulette.spinning') }}</span>
            </template>
            <template v-else-if="shown">
              <span
                class="spin grid size-6 place-items-center rounded-full font-mono text-[0.65rem]"
                :class="`spin-${pocketColor(shown.data.drawnNumber)}`"
                dir="ltr"
              >
                {{ shown.data.drawnNumber }}
              </span>
              <span class="text-highlighted">
                {{
                  won === shown.address
                    ? t('reveal.youWon', { amount: formatSol(shown.data.payout, 3) })
                    : t('roulette.landed', { number: formatNumber(shown.data.drawnNumber) })
                }}
              </span>
            </template>
          </button>

          <!-- The rack: the chip each tap adds, or an amount typed in. It scrolls sideways on a phone. -->
          <div
            class="flex items-center gap-2 px-0.5 pt-2 pb-1 max-lg:overflow-x-auto lg:flex-wrap"
            role="group"
            :aria-label="t('roulette.chips')"
          >
            <button
              v-for="(amount, i) in rack"
              :key="String(amount)"
              type="button"
              class="rack-chip font-mono"
              :class="[tone(i), { on: chip === amount && typed === null }]"
              :aria-label="t('roulette.chip', { amount: formatSol(amount) })"
              :aria-pressed="chip === amount && typed === null"
              dir="ltr"
              @click="pick(amount)"
            >
              {{ face(amount) }}
            </button>
            <UInputNumber
              v-model="typed"
              :min="0"
              :step="0.01"
              :format-options="{ maximumFractionDigits: 6 }"
              size="sm"
              orientation="vertical"
              class="w-36 shrink-0 lg:w-auto lg:min-w-24 lg:flex-1"
              :placeholder="t('roulette.custom')"
              :aria-label="t('roulette.custom')"
            />
          </div>

          <!-- Your chance with your chips (or with the number under the mouse), and what you would win alone. -->
          <div class="flex items-center justify-between gap-3 px-1.5 text-xs">
            <p class="flex min-w-0 items-center gap-1 text-toned">
              <span v-if="previewChance !== null && hovered !== null" class="truncate text-highlighted">
                {{ t('roulette.preview', { number: formatNumber(hovered), chance: percent.format(previewChance) }) }}
              </span>
              <template v-else-if="chance !== null">
                <span class="kicker min-w-0 truncate text-[0.6rem]">{{ t('batch.share') }}</span>
                <LotteryPercent :ratio="chanceShown" class="shrink-0 font-mono text-sm text-secondary tabular-nums" />
              </template>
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
                    <p>{{ t('roulette.hint') }}</p>
                    <p>{{ t('roulette.territory') }}</p>
                  </div>
                </template>
              </UPopover>
            </p>
            <p class="flex shrink-0 items-baseline gap-2">
              <span class="kicker text-[0.6rem]">{{ t('pick.win') }}</span>
              <span class="readout text-base" dir="ltr">◎{{ formatSol(Math.round(prizeShown), 3) }}</span>
            </p>
          </div>

          <!-- The quick bets, and the button. -->
          <div class="flex items-center gap-2">
            <div class="flex shrink-0 items-center">
              <UTooltip v-for="action in actions" :key="action.key" :text="action.tip ?? action.label">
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
            <div class="relative min-w-0 flex-1">
              <ClientOnly>
                <UButton
                  v-if="connected"
                  size="lg"
                  block
                  :loading="busy"
                  :disabled="!canPlace"
                  class="bg-lucky rounded-2xl px-4 py-3 text-sm leading-tight font-medium whitespace-normal text-white shadow-(--neu-accent) hover:opacity-95 active:shadow-(--neu-in-sm) disabled:opacity-50"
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

        <ClientOnly><LotteryQuickBuy v-if="connected" /></ClientOnly>
        <p class="text-center text-xs text-pretty text-muted">
          <template v-if="cost !== null && rentPerByte !== null">
            {{ t('batch.total', { sol: formatSol(cost, 4) }) }}
            <template v-if="!myBet">
              {{ t('roulette.deposit', { rent: formatSol((128n + BigInt(getBetSize())) * rentPerByte, 4) }) }}
            </template>
            <br />
          </template>
          {{ t('pot.splitRoulette', { fee }) }}
        </p>
      </div>
    </div>
  </LotterySurface>
</template>

<style scoped>
/* The minute round the wheel: a groove, and the time gone in it. */
.minute-track {
  fill: none;
  stroke: color-mix(in oklab, var(--ui-text-dimmed) 22%, transparent);
  stroke-width: 1.4;
}

.minute {
  fill: none;
  stroke: var(--ui-secondary);
  stroke-width: 2.2;
  stroke-linecap: round;
  stroke-dasharray: 1;
  transition:
    stroke-dashoffset 1s linear,
    stroke 0.4s;
}

.minute.closing {
  stroke: var(--ui-warning);
}

/* The clock in the wheel's middle: as large as the dish lets it be. */
.dish-clock {
  font-size: 1.75rem;
}

@media (min-width: 40rem) {
  .dish-clock {
    font-size: 2.5rem;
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
  color: var(--casino-ivory);
  font-size: 0.62rem;
  font-weight: 600;
  text-shadow: 0 1px 1px oklch(0% 0 0 / 0.5);
  background:
    radial-gradient(circle, var(--tone) 0 56%, transparent 57%),
    repeating-conic-gradient(var(--tone) 0 30deg, var(--casino-ivory) 30deg 45deg);
  box-shadow:
    0 3px 0 color-mix(in oklab, var(--tone) 55%, black),
    0 6px 10px -4px oklch(0% 0 0 / 0.55);
  transition:
    transform 0.25s var(--ease-spring),
    box-shadow 0.25s;
}

.rack-chip::after {
  content: '';
  position: absolute;
  inset: 20%;
  border-radius: inherit;
  box-shadow: inset 0 0 0 1px color-mix(in oklab, var(--casino-ivory) 55%, transparent);
  pointer-events: none;
}

.rack-chip:hover {
  transform: translateY(-2px);
}

.rack-chip:focus-visible {
  outline: 2px solid var(--ui-primary);
  outline-offset: 3px;
}

/* The chip in hand lifts off the rack. */
.rack-chip.on {
  transform: translateY(-5px);
  box-shadow:
    0 3px 0 color-mix(in oklab, var(--tone) 55%, black),
    0 12px 14px -6px oklch(0% 0 0 / 0.6),
    0 0 0 2px var(--casino-brass);
}

.tone-0 {
  --tone: var(--casino-black);
}

.tone-1 {
  --tone: var(--casino-green);
}

.tone-2 {
  --tone: var(--casino-wood);
}

.tone-3 {
  --tone: var(--casino-red);
}

.tone-4 {
  --tone: var(--casino-brass-deep);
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
