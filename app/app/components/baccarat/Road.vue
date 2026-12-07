<script setup lang="ts">
import type { BaccaratHand } from '~/utils/baccarat';

/**
 * A table's bead road, as casinos keep it: a bead for each hand it played,
 * oldest first, down each column then across: P for Player, B for Banker,
 * T for a tie. Beside its title, how many hands each won.
 */
const props = defineProps<{ hands: readonly BaccaratHand[] }>();
const { t } = useI18n();
const WON = { player: 'baccarat.playerWins', banker: 'baccarat.bankerWins', tie: 'baccarat.tie' } as const;
const NAME = { player: 'baccarat.player', banker: 'baccarat.banker', tie: 'baccarat.tie' } as const;
const tally = computed(() =>
  (['player', 'banker', 'tie'] as const).map((outcome) => ({
    outcome,
    n: props.hands.filter((hand) => hand.outcome === outcome).length,
  })),
);
</script>

<template>
  <LotterySurface as="section" class="p-5 sm:p-6" :aria-label="t('baccarat.road.title')">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <h2 class="kicker text-xs text-muted">{{ t('baccarat.road.title') }}</h2>
      <ul v-if="hands.length" class="flex items-center gap-3 font-mono text-xs" dir="ltr">
        <li v-for="side in tally" :key="side.outcome" class="flex items-center gap-1.5" :title="t(WON[side.outcome])">
          <span class="bead size-3 rounded-full" :class="side.outcome" aria-hidden="true" />
          <span class="sr-only">{{ t(WON[side.outcome]) }}:</span>
          {{ side.n }}
        </li>
      </ul>
    </div>
    <p v-if="!hands.length" class="py-6 text-center text-sm text-muted">{{ t('baccarat.road.empty') }}</p>
    <ol
      v-else
      class="mt-4 grid grid-flow-col grid-rows-6 justify-start gap-1.5 overflow-x-auto rounded-2xl p-3 shadow-(--neu-in-sm)"
      dir="ltr"
      data-testid="baccarat-road"
    >
      <li
        v-for="hand in hands"
        :key="hand.round"
        class="bead grid size-6 place-items-center rounded-full text-[0.65rem] font-semibold shadow-(--neu-xs)"
        :class="hand.outcome"
        :title="`${t('baccarat.roundOpen', { n: hand.round })}: ${t(WON[hand.outcome])}`"
      >
        <span aria-hidden="true">{{ t(NAME[hand.outcome]).slice(0, 1) }}</span>
        <span class="sr-only">{{ t(WON[hand.outcome]) }}</span>
      </li>
    </ol>
  </LotterySurface>
</template>

<style scoped>
.bead {
  animation: bead 0.4s var(--ease-spring) both;
  color: var(--casino-ivory);
}

.bead.player {
  background: var(--casino-black);
  /* Black on a dark page: an ivory edge keeps it seen. */
  outline: 1px solid color-mix(in oklab, var(--casino-ivory) 35%, transparent);
  outline-offset: -1px;
}

.bead.banker {
  background: var(--casino-red);
}

.bead.tie {
  background: var(--casino-green);
}

@keyframes bead {
  from {
    opacity: 0;
    transform: scale(0.4);
  }
}
</style>
