<script setup lang="ts">
import { DAY_MS, GameKind, periodOf } from '@solucky/client';

/**
 * The roulette's weekly pot, in the table's strip: what it holds, and when it pays. From Monday to
 * Friday it only grows, with the clock to the weekend; on Saturday and
 * Sunday (UTC) each draw has one chance in the rounds the weekend has left
 * to pay 90% of it to that round's winners, and the last round always does.
 */
const { t } = useI18n();
const chipsText = useChipsText();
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
  <!-- A block of the roulette's header: what it holds, then its chance this round or the clock to the weekend. -->
  <section class="min-w-0" :aria-label="t('roulette.weekly.title')">
    <UTooltip :text="live ? t('roulette.weekly.split') : t('roulette.weekly.grows')" :content="{ side: 'bottom' }">
      <p class="kicker flex w-fit items-center gap-2">
        <span class="led-dot" :class="live ? 'animate-breathe text-secondary' : 'text-dimmed'" aria-hidden="true" />
        {{ t('roulette.weekly.title') }}
      </p>
    </UTooltip>
    <p class="readout mt-1 text-2xl leading-none sm:text-3xl" dir="ltr">
      <ChipsGlyph class="me-0.5" />{{ formatNumber(Math.round(potShown)) }}
    </p>
    <p v-if="weekly.left !== null" class="mt-2 max-w-64 text-xs text-pretty text-highlighted">
      {{
        weekly.left === 1
          ? t('roulette.weekly.sure', { prize: chipsText(weekly.prize) })
          : t('roulette.weekly.live', { n: formatNumber(weekly.left), prize: chipsText(weekly.prize) })
      }}
    </p>
    <div v-else class="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 [&_.countdown]:text-sm">
      <span class="kicker text-[0.6rem]">{{ t('roulette.weekly.opens') }}</span>
      <ClientOnly><LotteryCountdown :ms="untilWeekend" :final="0" /></ClientOnly>
    </div>
  </section>
</template>
