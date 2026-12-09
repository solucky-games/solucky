<script setup lang="ts">
import { GAME_SLUGS, JACKPOT_BPS, JACKPOT_ODDS, JACKPOT_SHARE_BPS } from '@solucky/client';

/**
 * The strip over the top of the roulette's table: the game and its minute;
 * the jackpot, front and center (a chip floats off it each time a bet feeds
 * it); and the house's bank, which pays every bet, with the most it can
 * still owe this spin. The minute's clock is not here: it runs on the wheel,
 * where the eye is when it matters. Beside the rules, the room the table
 * stands in (utils/rooms.ts), each shown by its felt in its rail.
 */
const { t } = useI18n();
const chipsText = useChipsText();
const intl = useIntlLocale();
const localePath = useLocalePath();
const { kind, period, pot, jackpot, bankChips, room, loading } = useLottery();
/** The room the table stands in, picked here. */
const { room: setting, set: setRoom } = useRoom();

const slug = computed(() => GAME_SLUGS[kind.value]);
const jackpotShown = useTween(() => Number(jackpot.value.pot), 1_600);
const bankShown = useTween(() => Number(bankChips.value ?? 0n), 1_200);
/** A phone's strip has one row: from a hundred thousand chips up, an amount shows as its chip's face (123K, 12.3M). */
const brief = (n: number) => (n >= 100_000 ? chipFace(Math.round(n)) : formatNumber(Math.round(n)));
const percent = (bps: number) =>
  new Intl.NumberFormat(intl.value, { style: 'percent', maximumFractionDigits: 2 }).format(bps / 10_000);

// When the jackpot grows, a chip with the difference floats off the counter.
const gains = ref<{ id: number; amount: bigint }[]>([]);
let gainId = 0;
watch(
  () => jackpot.value.pot,
  (to, from) => {
    if (from === undefined || to <= from || loading.value) return;
    const id = gainId++;
    gains.value = [...gains.value, { id, amount: to - from }];
    setTimeout(() => (gains.value = gains.value.filter((g) => g.id !== id)), 2_400);
  },
);
</script>

<template>
  <!--
    One row over the table on a wide screen (the game, the jackpot, the bank),
    and on a phone, where the game is its emblem alone, to leave the table the
    screen; between the two the jackpot takes a row of its own.
  -->
  <div
    class="grid grid-cols-2 items-center gap-x-4 gap-y-1.5 compact:grid-cols-[auto_1fr_auto] compact:gap-x-3 lg:grid-cols-[1fr_auto_1fr] lg:gap-x-8"
  >
    <!-- The game and its minute, with its rules a tap away. -->
    <div class="flex min-w-0 items-center gap-1.5 sm:gap-2.5">
      <span class="grid size-8 shrink-0 place-items-center rounded-full shadow-(--neu-in-sm) sm:size-10">
        <LandingGameEmblem :kind="kind" size="size-5 sm:size-6" />
      </span>
      <div class="min-w-0 max-sm:sr-only">
        <h1 class="truncate text-base leading-tight font-light tracking-tight text-highlighted sm:text-lg">
          {{ t(`games.${slug}.name`) }}
        </h1>
        <p class="kicker truncate text-[0.55rem] sm:text-[0.6rem]">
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
          size="xs"
          class="shrink-0 rounded-full p-1.5"
        />
      </UTooltip>
      <UPopover :content="{ align: 'start', sideOffset: 8 }">
        <UTooltip :text="t('roulette.room.title')">
          <UButton
            icon="i-lucide-armchair"
            :aria-label="`${t('roulette.room.title')}: ${t(`roulette.room.${setting}`)}`"
            color="neutral"
            variant="outline"
            size="xs"
            class="shrink-0 rounded-full p-1.5"
          />
        </UTooltip>
        <template #content>
          <div class="w-56 space-y-1 p-2" role="radiogroup" :aria-label="t('roulette.room.title')">
            <p class="kicker px-2 pt-1 pb-1.5">{{ t('roulette.room.title') }}</p>
            <button
              v-for="r in ROOMS"
              :key="r"
              type="button"
              role="radio"
              :aria-checked="r === setting"
              class="flex w-full items-center gap-3 rounded-xl px-2 py-1.5 text-start text-sm transition-shadow hover:shadow-(--neu-xs)"
              :class="r === setting ? 'text-highlighted shadow-(--neu-in-sm)' : 'text-toned'"
              @click="setRoom(r)"
            >
              <span :data-room="r" class="swatch size-6 shrink-0 rounded-full" aria-hidden="true" />
              {{ t(`roulette.room.${r}`) }}
            </button>
          </div>
        </template>
      </UPopover>
    </div>

    <!-- The house's bank: what it holds, the most it can still owe this spin, and this minute's bets. -->
    <section class="min-w-0 text-end lg:order-last compact:order-last" :aria-label="t('roulette.bank.title')">
      <UTooltip :text="t('roulette.bank.rules')" :content="{ side: 'bottom' }">
        <p class="kicker ms-auto w-fit text-[0.55rem] sm:text-[0.6rem]">{{ t('roulette.bank.title') }}</p>
      </UTooltip>
      <p
        class="readout text-lg leading-none whitespace-nowrap sm:text-2xl short:text-xl [@media(max-width:22.5rem)]:text-base"
        dir="ltr"
      >
        <template v-if="bankChips === null">—</template>
        <template v-else>
          <ChipsGlyph class="me-0.5" /><span class="max-sm:hidden">{{ formatNumber(Math.round(bankShown)) }}</span
          ><span class="sm:hidden">{{ brief(bankShown) }}</span>
        </template>
      </p>
      <p class="mt-1 flex flex-wrap items-baseline justify-end gap-x-2 text-[0.65rem] compact:hidden">
        <span v-if="room !== null" class="text-muted">{{ t('roulette.bank.room', { amount: chipsText(room) }) }}</span>
        <span v-else class="text-warning">{{ t('roulette.bank.closed') }}</span>
        <span class="text-dimmed" aria-hidden="true">·</span>
        <span class="text-muted">{{ t('roulette.bank.bets', { amount: chipsText(pot) }) }}</span>
      </p>
    </section>

    <!-- The jackpot, the table's centerpiece; a chip floats off it each time it grows. -->
    <section
      class="relative col-span-2 text-center lg:col-span-1 compact:col-span-1"
      :aria-label="t('roulette.jackpot.title')"
    >
      <UTooltip
        :text="
          t('roulette.jackpot.rules', {
            feed: percent(JACKPOT_BPS),
            odds: formatNumber(JACKPOT_ODDS),
            share: percent(JACKPOT_SHARE_BPS),
          })
        "
        :content="{ side: 'bottom' }"
      >
        <p class="kicker mx-auto flex w-fit items-center gap-2 text-[0.55rem] sm:text-[0.6rem]">
          <span class="led-dot animate-breathe text-secondary" aria-hidden="true" />
          {{ t('roulette.jackpot.title') }}
        </p>
      </UTooltip>
      <div class="relative">
        <p
          class="readout text-lucky text-2xl leading-none whitespace-nowrap sm:text-5xl short:text-3xl [@media(max-width:22.5rem)]:text-xl"
          dir="ltr"
        >
          <ChipsGlyph class="me-1" /><span class="max-sm:hidden">{{ formatNumber(Math.round(jackpotShown)) }}</span
          ><span class="sm:hidden">{{ brief(jackpotShown) }}</span>
        </p>
        <span v-for="g in gains" :key="g.id" class="gain font-mono text-sm text-secondary" aria-hidden="true">
          +<ChipsGlyph class="me-0.5" />{{ formatNumber(g.amount) }}
        </span>
      </div>
      <p class="mt-1 text-[0.65rem] text-pretty text-muted compact:hidden">
        {{ t('roulette.jackpot.odds', { odds: formatNumber(JACKPOT_ODDS), prize: chipsText(jackpot.prize) }) }}
      </p>
    </section>
  </div>
</template>

<style scoped>
/* A room's swatch: its felt, in its rail, with a brass ring. */
.swatch {
  background: radial-gradient(circle, var(--casino-felt) 0 52%, var(--casino-brass) 54% 60%, var(--casino-wood) 62%);
  box-shadow: var(--neu-xs);
}

.gain {
  position: absolute;
  inset-inline-start: 50%;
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

@media (prefers-reduced-motion: reduce) {
  .gain {
    animation: none;
    opacity: 0;
  }
}
</style>
