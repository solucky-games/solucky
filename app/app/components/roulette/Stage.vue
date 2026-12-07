<script setup lang="ts">
import { GAME_SLUGS } from '@solucky/client';

/**
 * The strip across the top of the roulette's table: the game and its minute,
 * the round's pot (a chip floats off it each time it grows) and the weekly
 * pot. The minute's clock is not here: it runs round the wheel and in its
 * middle, where the eye is when it matters; who is at the table and the bets
 * are beside it (LiveBar.vue, BetsPanel.vue).
 */
const { t } = useI18n();
const chipsText = useChipsText();
const intl = useIntlLocale();
const localePath = useLocalePath();
const { kind, period, pot, prize, loading } = useLottery();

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
  <div class="grid grid-cols-2 items-center gap-x-6 gap-y-4 lg:flex lg:gap-x-8">
    <!-- The game and its minute, with its rules a tap away. -->
    <div class="col-span-2 flex min-w-0 items-center gap-3 lg:me-auto lg:shrink-0">
      <span class="grid size-10 shrink-0 place-items-center rounded-full shadow-(--neu-in-sm)">
        <LandingGameEmblem :kind="kind" size="size-6" />
      </span>
      <div class="min-w-0">
        <h1 class="text-lg leading-tight font-light tracking-tight text-highlighted">
          {{ t(`games.${slug}.name`) }}
        </h1>
        <p class="kicker truncate text-[0.6rem]">
          {{ period === null ? '…' : t('stage.round', { round: roundTitle(kind, period) }) }}
        </p>
      </div>
      <UTooltip :text="t('home.howItWorks')">
        <UButton
          :to="localePath(infoPath(slug))"
          icon="i-lucide-info"
          :aria-label="t('home.howItWorks')"
          color="neutral"
          variant="outline"
          size="sm"
          class="shrink-0 rounded-full p-2 max-lg:ms-auto"
        />
      </UTooltip>
    </div>

    <!-- The round's pot; a chip floats off it each time it grows. -->
    <div class="min-w-0 lg:shrink-0">
      <p class="kicker">{{ t('pot.title') }}</p>
      <div class="relative">
        <p class="readout mt-1 text-3xl leading-none" dir="ltr">
          <ChipsGlyph class="me-0.5" />{{ formatNumber(Math.round(potShown)) }}
        </p>
        <span v-for="g in gains" :key="g.id" class="gain font-mono text-sm text-secondary" aria-hidden="true">
          +<ChipsGlyph class="me-0.5" />{{ formatNumber(g.amount) }}
        </span>
      </div>
      <p class="mt-1.5 flex flex-wrap items-baseline gap-x-2 text-xs">
        <span class="font-mono text-toned tabular-nums">{{ formatChipsUsd(pot, intl) }}</span>
        <span class="text-dimmed" aria-hidden="true">·</span>
        <span class="text-muted">{{ t('stage.winnerTakes', { prize: chipsText(prize) }) }}</span>
      </p>
    </div>

    <RouletteWeeklyPot />
  </div>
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
