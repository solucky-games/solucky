<script setup lang="ts">
/**
 * A playing card, the same at every card game's table (poker, blackjack,
 * baccarat): `card` in two letters, its rank then its suit (`'As'` the ace of
 * spades, `'Td'` the ten of diamonds), or null for its back, the brand's red
 * under a brass lattice. A back turned face up flips over. It takes the width
 * its table gives it, and its height from that.
 */
const props = defineProps<{ card: string | null }>();
const { t } = useI18n();

const PIPS: Record<string, string> = { s: '♠', h: '♥', d: '♦', c: '♣' };

const face = computed(() => {
  const [rank, suit] = props.card ?? '';
  if (!rank || !suit || !PIPS[suit]) return null;
  return {
    rank: rank === 'T' ? '10' : rank,
    pip: PIPS[suit],
    red: suit === 'h' || suit === 'd',
    label: t('cards.card', { rank: t(`cards.ranks.${rank}`), suit: t(`cards.suits.${suit}`) }),
  };
});
</script>

<template>
  <div class="card @container" role="img" :aria-label="face?.label ?? t('cards.down')" dir="ltr">
    <div class="turn" :class="{ down: !face }" aria-hidden="true">
      <div class="side front" :class="{ red: face?.red }">
        <template v-if="face">
          <span class="corner">{{ face.rank }}<br />{{ face.pip }}</span>
          <span class="pip">{{ face.pip }}</span>
          <span class="corner corner-end">{{ face.rank }}<br />{{ face.pip }}</span>
        </template>
      </div>
      <div class="side back"><span>☉</span></div>
    </div>
  </div>
</template>

<style scoped>
.card {
  position: relative;
  aspect-ratio: 5 / 7;
  perspective: 600px;
}

.turn {
  position: absolute;
  inset: 0;
  transform-style: preserve-3d;
  transition: transform 0.5s var(--ease-spring);
  /* A hand's cards turn one after another: `--flip-delay` on the card. */
  transition-delay: var(--flip-delay, 0s);
}

@media (prefers-reduced-motion: reduce) {
  .turn {
    transition-delay: 0s;
  }
}

.turn.down {
  transform: rotateY(180deg);
}

.side {
  position: absolute;
  inset: 0;
  border-radius: 9cqw;
  backface-visibility: hidden;
  box-shadow:
    0 1px 2px oklch(0% 0 0 / 0.45),
    0 6px 12px -6px oklch(0% 0 0 / 0.55);
}

/* The face: ivory, its rank and suit in two corners, its pip in the middle. */
.front {
  background: var(--casino-ivory);
  color: var(--casino-black);
}

.front.red {
  color: var(--casino-red);
}

.corner {
  position: absolute;
  top: 6cqw;
  left: 9cqw;
  font-size: 22cqw;
  font-weight: 700;
  line-height: 0.95;
  text-align: center;
}

.corner-end {
  top: auto;
  left: auto;
  right: 9cqw;
  bottom: 6cqw;
  transform: rotate(180deg);
}

.pip {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  font-size: 52cqw;
  line-height: 1;
}

/* The back: the brand's red under a brass lattice, an ivory edge, the ☉ in the middle. */
.back {
  display: grid;
  place-items: center;
  transform: rotateY(180deg);
  background:
    repeating-linear-gradient(
      45deg,
      color-mix(in oklab, var(--casino-brass) 40%, transparent) 0 1px,
      transparent 1px 9cqw
    ),
    repeating-linear-gradient(
      -45deg,
      color-mix(in oklab, var(--casino-brass) 40%, transparent) 0 1px,
      transparent 1px 9cqw
    ),
    var(--casino-red);
  box-shadow:
    inset 0 0 0 5cqw var(--casino-ivory),
    inset 0 0 0 6.5cqw var(--casino-brass-deep),
    0 1px 2px oklch(0% 0 0 / 0.45),
    0 6px 12px -6px oklch(0% 0 0 / 0.55);
  color: var(--casino-brass);
  font-size: 40cqw;
  line-height: 1;
  text-shadow: 0 1px 2px oklch(0% 0 0 / 0.5);
}
</style>
