<script setup lang="ts">
import type { Account } from '@solana/kit';
import { POCKETS, type Round } from '@solucky/client';

/**
 * The roulette's past spins, under its table, as a casino's board shows
 * them: every number the ball stopped on, the latest first, each a link to
 * its round; then where it stopped most often, how the spins split between
 * the felt's outside bets (each with 0 between its two sides), and the
 * biggest win. Rounds are closed an hour after they end, so these are the
 * spins still on-chain.
 */
const { t } = useI18n();
const localePath = useLocalePath();
const { settled, loading } = useLottery();

const drawn = computed(() => settled.value.map((r) => r.data.drawnNumber));
const count = (numbers: readonly number[]) => drawn.value.filter((n) => numbers.includes(n)).length;

/** The numbers the ball stopped on more than once, the most often first. */
const hot = computed(() => {
  const times = new Map<number, number>();
  for (const n of drawn.value) times.set(n, (times.get(n) ?? 0) + 1);
  return [...times]
    .filter(([, n]) => n > 1)
    .sort(([a, x], [b, y]) => y - x || a - b)
    .slice(0, 6);
});

/** The felt's outside bets, paired as on it (red and black, the halves, even and odd), and 0 in between. */
const splits = computed(() => {
  const [, row] = outsideBets(POCKETS);
  const [low, even, red, black, odd, high] = row!.map((bet) => ({
    tone: bet.name ?? 'side',
    label: bet.name
      ? t(`roulette.${bet.name}`)
      : `${formatNumber(bet.numbers[0]!)}–${formatNumber(bet.numbers.at(-1)!)}`,
    n: count(bet.numbers),
  }));
  const zero = { tone: 'green', label: formatNumber(0), n: count([0]) };
  return [
    [red!, zero, black!],
    [{ ...low!, tone: 'low' }, zero, { ...high!, tone: 'high' }],
    [{ ...even!, tone: 'low' }, zero, { ...odd!, tone: 'high' }],
  ];
});

const biggest = computed(() =>
  settled.value.reduce<Account<Round> | null>((top, r) => (!top || r.data.payout > top.data.payout ? r : top), null),
);
</script>

<template>
  <LotterySurface class="@container" :aria-label="t('roulette.stats.title')" as="section">
    <div class="grid grid-cols-1 gap-8 p-5 sm:p-8 @3xl:grid-cols-2 @3xl:gap-10">
      <div class="min-w-0">
        <header class="flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
          <h2 class="text-2xl font-light tracking-[0.16em] text-highlighted uppercase sm:text-3xl sm:tracking-[0.24em]">
            {{ t('roulette.recent') }}
          </h2>
          <p v-if="drawn.length" class="text-xs text-muted">
            {{ t('roulette.stats.from', { n: formatNumber(drawn.length) }, drawn.length) }}
          </p>
        </header>

        <div v-if="loading" class="mt-5 space-y-3">
          <USkeleton v-for="i in 4" :key="i" class="h-5 w-full" />
        </div>
        <p v-else-if="!drawn.length" class="mt-5 text-sm text-pretty text-muted">{{ t('roulette.stats.empty') }}</p>
        <ol v-else class="mt-5 grid grid-cols-[repeat(auto-fill,minmax(2.25rem,1fr))] gap-1.5" dir="ltr">
          <li v-for="r in settled" :key="r.address">
            <NuxtLink
              :to="localePath(roundPath(r.data.kind, r.data.period))"
              class="ball grid aspect-square place-items-center rounded-full font-mono text-xs tabular-nums shadow-(--neu-xs) transition-transform hover:-translate-y-0.5"
              :class="`ball-${pocketColor(r.data.drawnNumber)}`"
              :title="`${roundTitle(r.data.kind, r.data.period)} · ${t('roulette.landed', { number: formatNumber(r.data.drawnNumber) })}`"
            >
              {{ r.data.drawnNumber }}
            </NuxtLink>
          </li>
        </ol>
      </div>

      <div v-if="!loading && drawn.length" class="min-w-0">
        <div>
          <p class="kicker text-[0.6rem]">{{ t('roulette.stats.hot') }}</p>
          <ol v-if="hot.length" class="mt-2.5 flex flex-wrap gap-2" dir="ltr">
            <li
              v-for="[n, times] in hot"
              :key="n"
              class="flex items-center gap-1.5 rounded-full py-0.5 ps-0.5 pe-2.5 shadow-(--neu-xs)"
            >
              <span
                class="ball grid size-7 place-items-center rounded-full font-mono text-xs"
                :class="`ball-${pocketColor(n)}`"
              >
                {{ n }}
              </span>
              <span class="font-mono text-xs text-toned tabular-nums">×{{ times }}</span>
            </li>
          </ol>
          <p v-else class="mt-2 text-sm text-muted">{{ t('roulette.stats.hotNone') }}</p>
        </div>

        <ul class="mt-6 space-y-4">
          <li v-for="(parts, i) in splits" :key="i">
            <p class="flex justify-between gap-2 text-xs text-toned">
              <span v-for="part in parts" :key="part.tone" class="flex items-baseline gap-1.5">
                {{ part.label }}
                <span class="font-mono font-semibold text-highlighted tabular-nums">{{ formatNumber(part.n) }}</span>
              </span>
            </p>
            <div
              class="mt-1.5 flex h-2 gap-0.5 overflow-hidden rounded-full p-0.5 shadow-(--neu-in-sm)"
              aria-hidden="true"
            >
              <i
                v-for="part in parts"
                :key="part.tone"
                class="part rounded-full"
                :class="`part-${part.tone}`"
                :style="{ flexGrow: part.n }"
              />
            </div>
          </li>
        </ul>

        <p
          v-if="biggest && biggest.data.payout > 0n"
          class="mt-6 flex flex-wrap items-baseline justify-between gap-x-3"
        >
          <span class="kicker text-[0.6rem]">{{ t('roulette.stats.biggest') }}</span>
          <NuxtLink
            :to="localePath(roundPath(biggest.data.kind, biggest.data.period))"
            class="flex items-baseline gap-2 hover:text-primary"
          >
            <span class="readout text-xl" dir="ltr"
              ><ChipsGlyph class="me-0.5" />{{ formatNumber(biggest.data.payout) }}</span
            >
            <span class="text-xs text-muted">
              {{
                t('roulette.stats.at', {
                  round: roundTitle(biggest.data.kind, biggest.data.period),
                  number: formatNumber(biggest.data.winningNumber),
                })
              }}
            </span>
          </NuxtLink>
        </p>

        <p class="mt-6 text-xs text-pretty text-muted">{{ t('roulette.stats.fair') }}</p>
      </div>
    </div>
  </LotterySurface>
</template>

<style scoped>
.ball {
  color: var(--casino-ivory);
}

.ball-red,
.part-red {
  background: var(--casino-red);
}

.ball-black,
.part-black {
  background: var(--casino-black);
}

/* Black on a dark page: an ivory edge keeps it seen. */
.ball-black,
.part-black {
  outline: 1px solid color-mix(in oklab, var(--casino-ivory) 30%, transparent);
  outline-offset: -1px;
}

.ball-green,
.part-green {
  background: var(--casino-green);
}

.part {
  flex-basis: 0;
  min-width: 0;
}

.part-low {
  background: var(--ui-secondary);
}

.part-high {
  background: var(--ui-info);
}
</style>
