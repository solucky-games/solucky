<script setup lang="ts">
/**
 * The card games' table (poker, blackjack, baccarat): frosted glass tinted
 * with the casino's felt, lit from above, edged with a brass rail and a
 * line drawn on it, raised out of the page. An oval; a table of another shape
 * rounds it its own way (a class on it). What lies on it is its slot.
 */
</script>

<template>
  <div class="desk relative rounded-[50%] shadow-(--neu-lg)">
    <slot />
  </div>
</template>

<style scoped>
/*
 * The page under the glass is flat, so the glass is drawn: the lamp's pool
 * of light, a sheen across it, and the felt's green through it.
 */
.desk {
  background:
    radial-gradient(ellipse 70% 45% at 50% 0%, oklch(100% 0 0 / 0.2), transparent 70%),
    radial-gradient(ellipse 45% 28% at 30% 16%, oklch(100% 0 0 / 0.12), transparent 70%),
    linear-gradient(
      115deg,
      transparent 26%,
      oklch(100% 0 0 / 0.14) 31%,
      transparent 37%,
      oklch(100% 0 0 / 0.08) 41%,
      transparent 45%
    ),
    radial-gradient(
      ellipse at 50% 40%,
      color-mix(in oklab, var(--casino-felt) 62%, transparent),
      color-mix(in oklab, var(--casino-felt-deep) 85%, transparent)
    );
  -webkit-backdrop-filter: blur(16px) saturate(160%);
  backdrop-filter: blur(16px) saturate(160%);
  isolation: isolate;
}

/* The brass rail, the glass's thickness at its edge, and its shade at the bottom, under what lies on it. */
.desk::before,
.desk::after {
  content: '';
  position: absolute;
  z-index: -1;
  pointer-events: none;
  border-radius: inherit;
}

.desk::before {
  inset: 0;
  box-shadow:
    inset 0 0 0 2px var(--casino-brass),
    inset 0 0 0 5px var(--casino-brass-deep),
    inset 0 0 0 6px oklch(100% 0 0 / 0.2),
    inset 0 9px 0 -2px oklch(100% 0 0 / 0.16),
    inset 0 1.5rem 2.5rem -1.5rem oklch(100% 0 0 / 0.28),
    inset 0 -2.5rem 3rem -1.5rem oklch(0% 0 0 / 0.35);
}

/* The line drawn on the felt, around where the cards are dealt. */
.desk::after {
  inset: 13%;
  box-shadow: inset 0 0 0 1px color-mix(in oklab, var(--casino-brass) 35%, transparent);
}
</style>
