<script setup lang="ts">
import { GAME_SLUGS } from '@solucky/client';

/**
 * The top of the roulette's page, in one row: the game and its minute, the
 * round's pot (a chip floats off it each time it grows), the weekly pot and
 * the table's counters. The minute's clock is not here: it runs round the
 * wheel, where the eye is when it matters.
 */
const { t } = useI18n();
const intl = useIntlLocale();
const localePath = useLocalePath();
const { kind, period, pot, prize, round, players, countries, loading } = useLottery();
const price = useSolPrice();

const slug = computed(() => GAME_SLUGS[kind.value]);
const potShown = useTween(() => Number(pot.value), 1_600);

// When the pot grows, a chip with the difference floats off the counter.
const gains = ref<{ id: number; amount: bigint }[]>([]);
let gainId = 0;
watch(pot, (to, from) => {
  if (from === undefined || to <= from || loading.value) return;
  const id = gainId++;
  gains.value = [...gains.value, { id, amount: to - from }];
  setTimeout(() => (gains.value = gains.value.filter((g) => g.id !== id)), 2_400);
});
</script>

<template>
  <LotterySurface hero>
    <div class="flex flex-wrap items-center gap-x-10 gap-y-6 p-5 sm:px-7 sm:py-6">
      <!-- The game and its minute, with its rules a tap away. -->
      <div class="flex min-w-0 flex-1 basis-72 items-center gap-4">
        <span class="grid size-14 shrink-0 place-items-center rounded-full shadow-(--neu-in)">
          <LandingGameEmblem :kind="kind" size="size-9" />
        </span>
        <div class="min-w-0 flex-1">
          <p class="kicker truncate text-[0.65rem]">
            {{ period === null ? '…' : t('stage.round', { round: roundTitle(kind, period) }) }}
          </p>
          <h1 class="mt-1 text-2xl font-light tracking-tight text-highlighted sm:text-3xl">
            {{ t(`games.${slug}.name`) }}
          </h1>
        </div>
        <UTooltip :text="t('home.howItWorks')">
          <UButton
            :to="localePath(infoPath(slug))"
            icon="i-lucide-info"
            :aria-label="t('home.howItWorks')"
            color="neutral"
            variant="outline"
            class="shrink-0 rounded-full p-2.5"
          />
        </UTooltip>
      </div>

      <!-- The round's pot; a chip floats off it each time it grows. -->
      <div class="min-w-0">
        <p class="kicker">{{ t('pot.title') }}</p>
        <div class="relative">
          <p class="readout mt-1.5 text-4xl leading-none sm:text-5xl" dir="ltr">
            ◎{{ formatSol(Math.round(potShown), 3) }}
          </p>
          <span v-for="g in gains" :key="g.id" class="gain font-mono text-sm text-secondary" aria-hidden="true">
            +◎{{ formatSol(g.amount, 3) }}
          </span>
        </div>
        <p class="mt-2 flex flex-wrap items-baseline gap-x-2 text-xs">
          <span class="font-mono text-toned tabular-nums">{{ formatUsd(pot, price, intl) }}</span>
          <span class="text-dimmed" aria-hidden="true">·</span>
          <span class="text-muted">{{ t('stage.winnerTakes', { prize: formatSol(prize, 3) }) }}</span>
        </p>
      </div>

      <RouletteWeeklyPot />

      <div class="flex gap-6">
        <LotteryStat :label="t('stat.bets')" :value="round?.data.ticketCount ?? 0" />
        <LotteryStat :label="t('stat.players')" :value="players" />
        <LotteryStat :label="t('stat.countries')" :value="countries" />
      </div>
    </div>
  </LotterySurface>
</template>

<style scoped>
.gain {
  position: absolute;
  inset-inline-start: 0;
  top: -0.75rem;
  animation: gain 2.4s ease-out forwards;
}

@keyframes gain {
  0% {
    opacity: 0;
    transform: translateY(0.75rem) scale(0.9);
  }
  15% {
    opacity: 1;
    transform: translateY(0) scale(1.05);
  }
  100% {
    opacity: 0;
    transform: translateY(-2.5rem) scale(1);
  }
}
</style>
