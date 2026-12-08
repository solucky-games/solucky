<script setup lang="ts">
import { flagEmoji } from '@solucky/client';

import { isHouse, type PokerSeatView } from '~/utils/poker';

/**
 * A seat's plate at the poker table: the player's picture (the house's is
 * the sun) with the mover's time running round it, their name, and their
 * stack or what became of their hand. The glass table (`Table.vue`) sets it
 * on its rail; the 3D one (`Scene.client.vue`) floats it over each seat.
 */
const props = defineProps<{
  seat: PokerSeatView;
  you: boolean;
  /** Their move, and its time left, from 1 down to 0. */
  turn: boolean;
  clock: number;
  /** Many seats on a phone: the picture and the stack only. */
  compact?: boolean;
}>();
const { t } = useI18n();
const house = computed(() => isHouse(props.seat.who));
</script>

<template>
  <div
    class="plate relative flex items-center gap-1.5 rounded-full bg-default py-1 ps-1 pe-2.5 shadow-(--neu-xs)"
    :class="{ turn, compact }"
    :style="{ '--p': turn ? clock : 0 }"
  >
    <span class="ring-clock">
      <span v-if="house" class="sun" role="img" :aria-label="t('poker.house')" />
      <UAvatar
        v-else
        :src="avatarSrc(seat.who ?? { a: seat.a, av: null })"
        alt=""
        size="xs"
        :ui="{ image: '[image-rendering:pixelated]' }"
      />
    </span>
    <span class="flex min-w-0 flex-col leading-tight">
      <span
        class="max-w-20 truncate text-[0.65rem] font-medium sm:max-w-24 sm:text-xs"
        :class="you ? 'text-primary' : 'who text-default'"
      >
        {{ flagEmoji(seat.cc) }} <bdi>{{ you ? t('poker.you') : nameOf(seat.who?.name, seat.a) }}</bdi>
      </span>
      <span class="text-[0.65rem] text-muted tabular-nums sm:text-xs">
        <template v-if="seat.stack === 0 && seat.cards.length && !seat.folded">{{ t('poker.allIn') }}</template>
        <template v-else-if="seat.stack === 0">{{ t('poker.out') }}</template>
        <template v-else-if="seat.folded">{{ t('poker.folded') }}</template>
        <template v-else-if="seat.away">{{ t('poker.away') }}</template>
        <template v-else>{{ formatNumber(seat.stack) }}</template>
      </span>
    </span>
  </div>
</template>

<style scoped>
.plate.turn {
  box-shadow: var(--neu-accent);
}

/* The mover's time: a line running down around their picture. */
.ring-clock {
  display: grid;
  padding: 2px;
  border-radius: 9999px;
  background: conic-gradient(var(--ui-primary) calc(var(--p) * 360deg), transparent 0);
  transition: background 0.25s linear;
}

/* The house's picture: S☉Lucky's sun in brass. */
.sun {
  width: 1.5rem;
  aspect-ratio: 1;
  border-radius: 9999px;
  background:
    radial-gradient(
      circle,
      var(--casino-black) 0 13%,
      transparent 14% 44%,
      var(--casino-black) 45% 56%,
      transparent 57%
    ),
    linear-gradient(135deg, var(--casino-brass), var(--casino-brass-deep));
}

/* Seven seats or more, on a phone: a plate is a picture and a stack, so nine fit round the table. */
@media (width < 40rem) {
  .plate.compact {
    padding-inline-end: 0.4rem;
  }

  .plate.compact .who {
    display: none;
  }
}
</style>
