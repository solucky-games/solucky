<script setup lang="ts">
import {
  closestNumber,
  getRoundSize,
  getTicketSize,
  type LotteryKind,
  MAX_TICKETS_PER_TRANSACTION,
  msUntilClose,
  prizeFor,
  RoundStatus,
  winShare,
} from '@solucky/client';

/**
 * The roulette's casino table: the wheel, the felt and your bets. While the
 * minute runs, the croupier calls for bets and the wheel turns slowly; tap
 * free numbers on the felt to stack your chips, then place them all at once
 * from your wallet (or quick buy). Every wallet's chips land on the felt as
 * their purchases confirm, read from the chain, with a nudge over the live
 * socket so they show at once. In the minute's last seconds bets close and
 * the ball is launched; seconds after the minute, once the round is drawn
 * on-chain, it drops into the drawn number, and the bet closest to it
 * around the wheel takes the pot.
 */
const { t } = useI18n();
const lottery = useLottery();
const {
  kind,
  period,
  pot,
  round,
  rounds,
  tickets,
  myTickets,
  ticketPrice,
  takenNumbers,
  maxNumber,
  ring,
  config,
  configMissing,
  busy,
  loading,
  error,
} = lottery;
const { connected, balance, address } = useWallet();
const { country } = useCountry();
const live = useLive();
const sound = useSound();
const now = useNow();
const toast = useToast();
const quick = useQuickBuy();
const { rentPerByte } = useRent();

const pockets = computed(() => ring.value ?? maxNumber.value + 1);
const left = computed(() =>
  period.value === null ? 0 : msUntilClose(kind.value as LotteryKind, period.value, now.value),
);
/** The last seconds of the minute: no more bets. */
const closing = computed(() => left.value < CLOSING_MS);

// Your chips, before they are placed. They go with the minute, and drop any number someone else takes first.
const selected = ref(new Set<number>());
watch(period, () => (selected.value = new Set()));
watch(takenNumbers, (taken) => {
  if ([...selected.value].some((n) => taken.has(n))) {
    selected.value = new Set([...selected.value].filter((n) => !taken.has(n)));
  }
});

// The pause only stops a new round from opening.
const paused = computed(() => (config.value?.data.paused ?? false) && !round.value);
const roundOpen = computed(() => {
  const status = round.value?.data.status;
  return status === undefined || status === RoundStatus.Open;
});
const open = computed(() => !closing.value && roundOpen.value && !configMissing.value && !paused.value);

function toggle(n: number) {
  if (busy.value) return;
  live.touchKeypad();
  const next = new Set(selected.value);
  if (next.has(n)) next.delete(n);
  else next.add(n);
  selected.value = next;
  sound.play('click');
}

/** An outside bet's free numbers: all of them join your chips, or leave them if they are all in. */
function toggleArea(numbers: number[]) {
  if (busy.value) return;
  live.touchKeypad();
  const next = new Set(selected.value);
  const all = numbers.every((n) => next.has(n));
  for (const n of numbers) {
    if (all) next.delete(n);
    else next.add(n);
  }
  selected.value = next;
  sound.play('click');
}

function clear() {
  selected.value = new Set();
  sound.play('click');
}

/** Adds a random free number to your chips. */
function luckyDip() {
  const free = Array.from({ length: pockets.value }, (_, n) => n).filter(
    (n) => !takenNumbers.value.has(n) && !selected.value.has(n),
  );
  const pick = free[Math.floor(Math.random() * free.length)];
  if (pick === undefined) return;
  toggle(pick);
}

/** Adds the free number that would win the widest arc of the wheel now. */
function bestPick() {
  const spot = ringBestSpot(sortNumbers([...takenNumbers.value, ...selected.value]), pockets.value);
  if (spot === null) luckyDip();
  else toggle(spot);
}

// What placing them costs and what they would win.
const count = computed(() => selected.value.size);
const mine = computed(() => myTickets.value.map((ticket) => ticket.data.number));
const cost = computed(() =>
  ticketPrice.value === null || rentPerByte.value === null || count.value === 0
    ? null
    : batchCost({
        price: ticketPrice.value,
        count: count.value,
        transactions: Math.ceil(count.value / MAX_TICKETS_PER_TRANSACTION),
        lottery: true,
        roundExists: !!round.value,
        ticketSize: getTicketSize(),
        roundSize: getRoundSize(),
        rentPerByte: rentPerByte.value,
      }),
);
const quickPays = computed(() => count.value > 0 && quick.covers(lottery.sessionCost(count.value)));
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
  const price = ticketPrice.value === null ? '…' : formatSol(ticketPrice.value * BigInt(Math.max(1, count.value)));
  return t('roulette.place', { n: count.value, price }, count.value);
});
/** Your bets' share of the wheel, with the chips about to be placed. */
const chance = computed(() => {
  const yours = new Set([...mine.value, ...selected.value]);
  if (!yours.size) return null;
  return winShare([...takenNumbers.value, ...selected.value], yours, pockets.value - 1, pockets.value);
});
const chanceShown = useTween(() => chance.value ?? 0, 500);
/** The pockets your bets would win, lit on the wheel's rim. */
const covered = computed(() => {
  const yours = new Set([...mine.value, ...selected.value]);
  if (!yours.size) return new Set<number>();
  const all = [...takenNumbers.value, ...selected.value];
  const won = new Set<number>();
  for (let pocket = 0; pocket < pockets.value; pocket++) {
    const winner = closestNumber(all, pocket, pockets.value);
    if (winner !== null && yours.has(winner)) won.add(pocket);
  }
  return won;
});
// If you win, the pot grows by your chips.
const prizeIfYouWin = computed(() =>
  prizeFor(pot.value + (ticketPrice.value ?? 0n) * BigInt(Math.max(1, count.value))),
);
const prizeShown = useTween(() => Number(prizeIfYouWin.value));

const burst = useTemplateRef<{ fire: (count?: number, fly?: boolean) => void }>('burst');

async function place() {
  if (block.value !== null || count.value === 0) {
    sound.play('wrong');
    return;
  }
  sound.play('commit');
  // A code the picker doesn't know (the host may report one) stays private.
  const code = country.value && COUNTRY_CODES.includes(country.value) ? country.value : null;
  const signature = await lottery.buyMany(
    [...selected.value].sort((a, b) => a - b),
    code,
  );
  sound.play(signature ? 'committed' : 'wrong');
  if (signature) {
    burst.value?.fire();
    selected.value = new Set();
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
  return closing.value && tickets.value.length > 0;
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

const cheered = new Set<string>();
function onLanded() {
  if (!lastDrawn.value) return;
  landedKey.value = lastDrawn.value.address;
  sound.play('commit');
}
// Once the ball has stopped on a round you won, and it is paid: the table celebrates.
watch(shown, (r) => {
  if (!r || r.data.status !== RoundStatus.Settled || cheered.has(r.address)) return;
  cheered.add(r.address);
  if (r.data.winner !== address.value) return;
  sound.play('pot');
  burst.value?.fire(40, false);
  toast.add({
    title: t('reveal.youWon', { amount: formatSol(r.data.payout, 3) }),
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
    <div class="grid grid-cols-1 gap-7 p-5 sm:p-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-9">
      <!-- The wheel, the croupier's call over it, and the last spin under it. -->
      <div class="flex min-w-0 flex-col items-center gap-5">
        <p class="kicker flex items-center gap-3 rounded-full px-5 py-2 text-sm text-highlighted shadow-(--neu-in-sm)">
          <span
            class="led-dot"
            :class="spinning || closing ? 'animate-breathe text-warning' : 'text-tertiary'"
            aria-hidden="true"
          />
          {{ call }}
        </p>
        <RouletteWheel :ring="pockets" :spinning="spinning" :result="result" :covered="covered" @landed="onLanded" />
        <div class="min-h-[3.5rem] text-center" aria-live="polite">
          <p v-if="spinning || landing" class="kicker text-secondary">{{ t('roulette.spinning') }}</p>
          <template v-else-if="shown">
            <p class="kicker text-[0.6rem]">
              {{ t('roulette.last') }} · {{ roundTitle(shown.data.kind, shown.data.period) }}
            </p>
            <p class="mt-1 text-lg text-highlighted">
              {{ t('roulette.landed', { number: formatNumber(shown.data.drawnNumber) }) }}
            </p>
            <p class="text-sm text-muted">
              {{
                t('roulette.closestWins', {
                  number: formatNumber(shown.data.winningNumber),
                  prize: formatSol(shown.data.payout, 3),
                })
              }}
            </p>
          </template>
        </div>
      </div>

      <!-- The felt and your chips. -->
      <div class="flex min-w-0 flex-col gap-4">
        <header class="flex flex-wrap items-end justify-between gap-x-3 gap-y-2">
          <h2 class="min-w-0 leading-none">
            <span class="kicker block">{{ t('pick.kicker') }}</span>
            <span
              class="mt-1.5 block text-2xl font-light tracking-[0.16em] wrap-break-word text-highlighted uppercase sm:text-3xl sm:tracking-[0.24em]"
            >
              {{ t('pick.title') }}
            </span>
          </h2>
          <p class="ms-auto text-end leading-none">
            <span class="kicker block">{{ t('pick.win') }}</span>
            <span class="readout mt-1.5 block text-2xl sm:text-3xl" dir="ltr">
              ◎{{ formatSol(Math.round(prizeShown), 3) }}
            </span>
          </p>
        </header>

        <RouletteFelt
          :ring="pockets"
          :tickets="tickets"
          :wallet="address"
          :selected="selected"
          :open="open && !busy"
          :drawn="shown?.data.drawnNumber ?? null"
          :winning="shown?.data.winningNumber ?? null"
          @toggle="toggle"
          @area="toggleArea"
        />

        <UAlert
          v-if="configMissing"
          color="warning"
          variant="subtle"
          icon="i-lucide-construction"
          :title="t('pick.notSetUp')"
        />
        <UAlert v-else-if="paused" color="warning" variant="subtle" icon="i-lucide-pause" :title="t('pick.paused')" />

        <!-- Your chips, what they would win, and placing them. -->
        <div class="space-y-3 rounded-[1.5rem] p-4 shadow-(--neu-in-sm)">
          <div class="flex items-center justify-between gap-3">
            <span class="kicker text-[0.65rem]">{{ t('roulette.slip') }}</span>
            <UButton
              v-if="count"
              :label="t('roulette.clear')"
              icon="i-lucide-x"
              size="xs"
              color="neutral"
              variant="ghost"
              @click="clear"
            />
          </div>
          <p v-if="!count" class="text-xs text-pretty text-muted">{{ t('roulette.hint') }}</p>
          <ul v-else class="flex max-h-28 flex-wrap gap-1.5 overflow-y-auto" dir="ltr">
            <li v-for="n in [...selected].sort((a, b) => a - b)" :key="n">
              <UButton
                :label="formatNumber(n)"
                trailing-icon="i-lucide-x"
                size="xs"
                color="neutral"
                variant="soft"
                class="rounded-full font-mono"
                :aria-label="t('roulette.selected', { number: formatNumber(n) })"
                @click="toggle(n)"
              />
            </li>
          </ul>
          <div class="flex items-baseline justify-between gap-3">
            <span class="kicker text-[0.65rem]">{{ t('batch.share') }}</span>
            <LotteryPercent :ratio="chance === null ? null : chanceShown" class="font-mono text-lg tabular-nums" />
          </div>
          <div
            class="gauge"
            :style="{ '--p': chance === null ? 0 : chanceShown, '--c': 'var(--ui-secondary)' }"
            aria-hidden="true"
          >
            <i />
          </div>
          <div class="grid grid-cols-2 gap-2">
            <UButton
              icon="i-lucide-dices"
              :label="t('pick.dip')"
              color="secondary"
              variant="outline"
              block
              :disabled="!open"
              @click="luckyDip"
            />
            <UTooltip :text="t('pick.bestHint')">
              <UButton
                icon="i-lucide-crosshair"
                :label="t('pick.best')"
                color="primary"
                variant="outline"
                block
                :disabled="!open"
                @click="bestPick"
              />
            </UTooltip>
          </div>
        </div>

        <ClientOnly>
          <div class="relative">
            <UButton
              v-if="connected"
              size="xl"
              block
              :loading="busy"
              :disabled="count === 0 || (block !== null && block !== 'busy')"
              class="bg-lucky rounded-2xl py-4 text-base font-medium text-white shadow-(--neu-accent) hover:opacity-95 active:shadow-(--neu-in-sm) disabled:opacity-50"
              icon="i-lucide-coins"
              @click="place"
            >
              {{ placeLabel }}
            </UButton>
            <WalletButton v-else block />
            <LotteryBurst ref="burst" />
          </div>
          <LotteryQuickBuy v-if="connected" />
        </ClientOnly>
        <p v-if="cost !== null && rentPerByte !== null" class="text-center text-xs text-muted">
          {{ t('batch.total', { sol: formatSol(cost, 4) }) }}
          {{ t('pick.rent', { rent: formatSol((128n + BigInt(getTicketSize())) * rentPerByte, 5) }) }}
        </p>
      </div>
    </div>
  </LotterySurface>
</template>
