<script setup lang="ts">
import type { BaccaratHand } from '~/utils/baccarat';

/**
 * A table's bead road, as casinos keep it: a bead for each hand it played,
 * oldest first, down each column then across: P for Player, B for Banker,
 * T for a tie.
 */
defineProps<{ hands: readonly BaccaratHand[] }>();
const { t } = useI18n();
const WON = { player: 'baccarat.playerWins', banker: 'baccarat.bankerWins', tie: 'baccarat.tie' } as const;
const NAME = { player: 'baccarat.player', banker: 'baccarat.banker', tie: 'baccarat.tie' } as const;
</script>

<template>
  <LotterySurface as="section" class="p-5 sm:p-6" :aria-label="t('baccarat.road.title')">
    <h2 class="kicker text-xs text-muted">{{ t('baccarat.road.title') }}</h2>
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
