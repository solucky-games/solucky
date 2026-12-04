<script setup lang="ts">
import { DAY_MS, GameKind, periodOf } from '@solucky/client';

/**
 * The roulette's weekly pot: what it holds, and when it pays. From Monday to
 * Friday it only grows, with the clock to the weekend; on Saturday and
 * Sunday (UTC) each draw has one chance in the rounds the weekend has left
 * to pay 90% of it to that round's winners, and the last round always does.
 */
const { t } = useI18n();
const { weekly } = useLottery();
const now = useNow();

const potShown = useTween(() => Number(weekly.value.pot));
/** Milliseconds to Saturday 00:00 UTC. Day 0 was a Thursday, so Saturdays are the days 2, 9, 16… */
const untilWeekend = computed(() => {
  const day = periodOf(GameKind.Daily, now.value);
  return (day + ((2 - (day % 7) + 7) % 7)) * DAY_MS - now.value;
});
const live = computed(() => weekly.value.left !== null);
</script>

<template>
  <section
    class="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-[1.5rem] px-5 py-4 shadow-(--neu-in-sm)"
    :aria-label="t('roulette.weekly.title')"
  >
    <div class="min-w-0">
      <p class="kicker flex items-center gap-2">
        <span class="led-dot" :class="live ? 'animate-breathe text-secondary' : 'text-dimmed'" aria-hidden="true" />
        {{ t('roulette.weekly.title') }}
      </p>
      <p class="readout mt-1.5 text-3xl leading-none sm:text-4xl" dir="ltr">
        ◎{{ formatSol(Math.round(potShown), 3) }}
      </p>
    </div>
    <div class="min-w-0 text-sm text-pretty sm:max-w-[60%] sm:text-end">
      <template v-if="weekly.left !== null">
        <p class="text-highlighted">
          {{
            weekly.left === 1
              ? t('roulette.weekly.sure', { prize: formatSol(weekly.prize, 3) })
              : t('roulette.weekly.live', { n: formatNumber(weekly.left), prize: formatSol(weekly.prize, 3) })
          }}
        </p>
        <p class="mt-1 text-xs text-muted">{{ t('roulette.weekly.split') }}</p>
      </template>
      <template v-else>
        <p class="text-muted">{{ t('roulette.weekly.grows') }}</p>
        <div class="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 sm:justify-end">
          <span class="kicker text-[0.6rem]">{{ t('roulette.weekly.opens') }}</span>
          <ClientOnly><LotteryCountdown :ms="untilWeekend" :final="0" /></ClientOnly>
        </div>
      </template>
    </div>
  </section>
</template>
