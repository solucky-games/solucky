<script setup lang="ts">
import {
  type Board,
  closestStaked,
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
 * The roulette's casino table: the wheel with the minute running round it
 * and your bet under it; beside it the chips, the felt and the last spins.
 * While the minute runs, the croupier calls for bets and the wheel
 * turns slowly; pick a chip and tap numbers, sections or colors on the felt
 * to stack your stakes, then place them all at once from your wallet (or
 * quick buy). Every wallet's stakes show on the felt as they confirm, read
 * from the chain, with a nudge over the live socket so they show at once. In
 * the minute's last seconds bets close and the ball is launched; seconds
 * after the minute, once the round is drawn on-chain, it drops into the
 * drawn number, and the highest stake on the number closest to it around
 * the wheel takes half of the bets.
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
const taps = ref<{ numbers: number[]; stake: bigint }[]>([]);
watch(period, () => (taps.value = []));
const slip = computed(() => slipOf(taps.value));
const total = computed(() => [...slip.value.values()].reduce((a, b) => a + b, 0n));

function add(numbers: number[]) {
  if (busy.value || chip.value <= 0n) return;
  live.touchKeypad();
  taps.value = [...taps.value, { numbers, stake: chip.value }];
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
const chanceShown = useTween(() => chance.value ?? 0, 500);
/** The pockets that go to a number you lead, lit on the wheel's rim. */
const covered = computed(() => {
  const won = new Set<number>();
  for (let pocket = 0; pocket < POCKETS; pocket++) {
    const n = closestStaked(boardAfter.value.top, pocket);
    if (n !== null && after.value[n]! > 0n && after.value[n] === boardAfter.value.top[n]) won.add(pocket);
  }
  return won;
});
// If you win alone, with your chips in the pot.
const prizeIfYouWin = computed(() => prizeFor(pot.value + total.value, GameKind.Roulette));
const prizeShown = useTween(() => Number(prizeIfYouWin.value));
/** The numbers your chips are on, with what each gets. */
const stacks = computed(() => [...slip.value].sort(([a], [b]) => a - b));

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
/** The last spins, newest first, but not the one the ball is still rolling to. */
const recent = computed(() =>
  rounds.value
    .filter(
      (r) =>
        r.data.period !== period.value &&
        (r.data.status === RoundStatus.Drawn || r.data.status === RoundStatus.Settled) &&
        !(landing.value && r.address === result.value?.key),
    )
    .slice(0, 9),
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

// Your stakes of each round, by the round's address, kept while the page is open: bets are closed once a round is paid.
// By the bet's own round, not the minute: when the minute turns, the last round's bet is still loaded.
const staked = new Map<string, readonly bigint[]>();
watch(myBet, (bet) => {
  if (bet) staked.set(bet.data.round, bet.data.stakes);
});

const cheered = new Set<string>();
/** The last spin you won, once the ball has stopped on it: its block under the wheel says so. */
const won = ref<string | null>(null);
function onLanded() {
  if (!lastDrawn.value) return;
  landedKey.value = lastDrawn.value.address;
  sound.play('commit');
}
// Once the ball has stopped on a round where you held the top stake of the winning number: the table celebrates.
watch([shown, outcome], ([r, result]) => {
  if (!r || !result || cheered.has(r.address)) return;
  cheered.add(r.address);
  const n = r.data.winningNumber;
  const mine = staked.get(r.address)?.[n] ?? 0n;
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

/** The croupier's call over the wheel. */
const call = computed(() => {
  if (spinning.value || closing.value) return t('roulette.noMoreBets');
  return t('roulette.placeBets');
});
</script>

<template>
  <LotterySurface hero>
    <!-- Two columns, as tall as the panels beside the table: the wheel with your bet at its foot, and the felt with
         the last spins at its foot. A phone reads one: the wheel, the last spins, the felt, your bet; the columns
         step aside there (contents), and order sorts what was in them. -->
    <div class="grid grid-cols-1 gap-4 p-5 sm:p-7 lg:h-full lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-x-10">
      <div class="flex min-w-0 flex-col gap-6 max-lg:contents">
        <!-- The wheel: the croupier's call over it, the minute round it, the clock and the last spin under it. -->
        <div class="flex min-w-0 flex-col items-center gap-5 max-lg:-order-1 max-lg:mb-4">
          <p
            class="kicker flex items-center gap-3 rounded-full px-5 py-2 text-sm text-highlighted shadow-(--neu-in-sm)"
          >
            <span
              class="led-dot"
              :class="spinning || closing ? 'animate-breathe text-warning' : 'text-tertiary'"
              aria-hidden="true"
            />
            {{ call }}
          </p>
          <div class="relative w-full max-w-[19rem] sm:max-w-[24rem] lg:max-w-[28rem]">
            <RouletteWheel
              :ring="POCKETS"
              :spinning="spinning"
              :result="result"
              :covered="covered"
              @landed="onLanded"
            />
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
          <ClientOnly>
            <div v-if="period !== null" class="flex items-center gap-3">
              <span class="kicker text-[0.65rem]">{{ t('stage.closesIn') }}</span>
              <LotteryCountdown :ms="left" seconds :final="10" />
            </div>
          </ClientOnly>

          <div class="min-h-[4.5rem] text-center" aria-live="polite">
            <p v-if="spinning || landing" class="kicker text-secondary">{{ t('roulette.spinning') }}</p>
            <!-- Your win: what you get, where it goes, and a way to tell it. -->
            <template v-else-if="shown && won === shown.address">
              <p class="kicker text-[0.6rem]">
                {{ t('roulette.last') }} · {{ roundTitle(shown.data.kind, shown.data.period) }}
              </p>
              <p class="mt-1 flex items-center justify-center gap-2">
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
                class="mt-3"
              />
            </template>
            <template v-else-if="shown">
              <p class="kicker text-[0.6rem]">
                {{ t('roulette.last') }} · {{ roundTitle(shown.data.kind, shown.data.period) }}
              </p>
              <p class="mt-1 text-lg text-highlighted">
                {{ t('roulette.landed', { number: formatNumber(shown.data.drawnNumber) }) }}
              </p>
              <p class="text-sm text-pretty text-muted">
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
              </p>
              <p v-if="outcome && outcome.weekly > 0n" class="text-sm text-secondary">
                {{ t('roulette.weeklyWon', { amount: formatSol(outcome.weekly, 3) }) }}
              </p>
            </template>
          </div>
        </div>

        <!-- Your bet: what your chips cover, your chance with them, the button, and what it costs. On a phone its
           box steps aside too, so the button can stay in view over the whole table, not just its column. -->
        <div class="flex min-w-0 flex-col gap-4 max-lg:contents lg:mt-auto">
          <div class="space-y-2.5 rounded-[1.5rem] px-4 py-3 shadow-(--neu-in-sm)">
            <div class="flex items-center justify-between gap-3">
              <span class="kicker flex items-center gap-1 text-[0.65rem]">
                {{ t('roulette.slip') }}
                <UPopover :content="{ side: 'top' }">
                  <UButton
                    icon="i-lucide-circle-help"
                    color="neutral"
                    variant="link"
                    size="xs"
                    :aria-label="t('home.howItWorks')"
                  />
                  <template #content>
                    <p class="max-w-xs p-4 text-sm text-pretty text-toned">{{ t('roulette.hint') }}</p>
                  </template>
                </UPopover>
              </span>
              <span v-if="taps.length" class="flex gap-1">
                <UButton
                  :label="t('roulette.undo')"
                  icon="i-lucide-undo-2"
                  size="xs"
                  color="neutral"
                  variant="ghost"
                  @click="undo"
                />
                <UButton
                  :label="t('roulette.clear')"
                  icon="i-lucide-x"
                  size="xs"
                  color="neutral"
                  variant="ghost"
                  @click="clear"
                />
              </span>
            </div>
            <p v-if="!taps.length" class="text-xs text-pretty text-muted">{{ t('roulette.tapHint') }}</p>
            <template v-else>
              <p class="font-mono text-sm text-highlighted tabular-nums">
                {{ t('roulette.onNumbers', { total: formatSol(total), n: stacks.length }, stacks.length) }}
              </p>
              <ul class="flex max-h-16 flex-wrap gap-1.5 overflow-y-auto" dir="ltr">
                <li
                  v-for="[n, stake] in stacks"
                  :key="n"
                  class="rounded-full px-2 py-0.5 font-mono text-xs text-toned tabular-nums shadow-(--neu-xs)"
                >
                  {{ formatNumber(n) }} · ◎{{ formatSol(stake) }}
                </li>
              </ul>
            </template>
            <div class="flex items-center gap-3">
              <span class="kicker shrink-0 text-[0.65rem]">{{ t('batch.share') }}</span>
              <div
                class="gauge flex-1"
                :style="{ '--p': chance === null ? 0 : chanceShown, '--c': 'var(--ui-secondary)' }"
                aria-hidden="true"
              >
                <i />
              </div>
              <LotteryPercent
                :ratio="chance === null ? null : chanceShown"
                class="shrink-0 font-mono text-base tabular-nums"
              />
            </div>
          </div>

          <!-- On a phone, once chips are on the felt, the button stays at the bottom of the screen (main.css lifts what floats there). -->
          <ClientOnly>
            <div
              class="relative"
              :class="{
                'buy-bar max-lg:sticky max-lg:bottom-3 max-lg:z-30 max-lg:rounded-[1.5rem] max-lg:bg-default max-lg:p-2 max-lg:shadow-(--neu-lg)':
                  taps.length,
              }"
            >
              <UButton
                v-if="connected"
                size="xl"
                block
                :loading="busy"
                :disabled="!canPlace"
                class="bg-lucky rounded-2xl py-4 text-base font-medium text-white shadow-(--neu-accent) hover:opacity-95 active:shadow-(--neu-in-sm) disabled:opacity-50"
                icon="i-lucide-coins"
                @click="place"
              >
                {{ placeLabel }}
              </UButton>
              <WalletButton v-else block />
              <LotteryBurst ref="burst" />
            </div>
          </ClientOnly>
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

      <div class="flex min-w-0 flex-col gap-6 max-lg:contents">
        <!-- Where the ball stopped, spin after spin, as the board over a casino's wheel shows it. -->
        <nav
          v-if="recent.length"
          class="w-full max-lg:-order-1 max-lg:mb-4 lg:order-last lg:mt-auto"
          :aria-label="t('roulette.recent')"
        >
          <p class="kicker text-center text-[0.6rem]">{{ t('roulette.recent') }}</p>
          <ol class="mt-3 flex flex-wrap justify-center gap-1.5" dir="ltr">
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
        <!-- The felt: the chip in hand and the numbers. -->
        <div class="flex min-w-0 flex-col gap-4 max-lg:-order-1">
          <header class="flex flex-wrap items-end justify-between gap-x-3 gap-y-2">
            <h2 class="min-w-0 leading-none">
              <span class="kicker block">{{ t('pick.kicker') }}</span>
              <span
                class="mt-1.5 block text-2xl font-light tracking-[0.16em] wrap-break-word text-highlighted uppercase sm:tracking-[0.24em]"
              >
                {{ t('pick.title') }}
              </span>
            </h2>
            <p class="ms-auto text-end leading-none">
              <span class="kicker block">{{ t('pick.win') }}</span>
              <span class="readout mt-1.5 block text-2xl" dir="ltr">◎{{ formatSol(Math.round(prizeShown), 3) }}</span>
            </p>
          </header>

          <!-- The rack: the chip each tap on the felt adds. -->
          <div class="flex flex-wrap items-center gap-x-2.5 gap-y-3" role="group" :aria-label="t('roulette.chips')">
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
              class="w-44"
              :placeholder="t('roulette.custom')"
              :aria-label="t('roulette.custom')"
            />
          </div>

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
            @add="add"
          />

          <UAlert
            v-if="configMissing"
            color="warning"
            variant="subtle"
            icon="i-lucide-construction"
            :title="t('pick.notSetUp')"
          />
          <UAlert v-else-if="paused" color="warning" variant="subtle" icon="i-lucide-pause" :title="t('pick.paused')" />
        </div>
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

/* The rack's chips, as casino chips: a face in the chip's color, spots round its edge, an inlay ring. */
.rack-chip {
  position: relative;
  display: grid;
  width: 3.25rem;
  height: 3.25rem;
  place-items: center;
  border-radius: 9999px;
  color: var(--casino-ivory);
  font-size: 0.68rem;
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
  transform: translateY(-6px);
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

/* The last spins: balls in their pocket's color. */
.spin {
  color: var(--casino-ivory);
  box-shadow: var(--neu-xs);
  transition: transform 0.2s var(--ease-spring);
}

.spin:hover {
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
