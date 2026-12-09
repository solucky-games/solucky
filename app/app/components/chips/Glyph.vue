<script setup lang="ts">
/**
 * A chip seen from above, sized by the text around it: the denomination's
 * colours (the 50,000's by default, the brand's red to gold), its edge's
 * eight inserts and a ring inside. It carries the site's chip's colours and
 * each cashier room's (`CHIP_THEMES`) as custom properties, and the page's
 * theme, or the cashier's cage round it, picks a set in CSS: the server's
 * chip is already the theme's. Decorative: the amount beside it says it.
 */
const props = defineProps<{ value?: number }>();
const colours = computed(() => {
  const value = props.value ?? 50_000;
  return Object.fromEntries(
    [['site', lookOf(value)] as const, ...CHIP_THEMES.map((theme) => [theme, lookOf(value, theme)] as const)].flatMap(
      ([name, look]) => [
        [`--${name}-body`, look.body],
        [`--${name}-body2`, look.body2 ?? look.body],
        [`--${name}-insert`, look.insert],
      ],
    ),
  );
});
const id = useId();
</script>

<template>
  <svg
    viewBox="0 0 32 32"
    class="chip-glyph inline-block size-[1em] shrink-0 align-[-0.125em]"
    :style="colours"
    aria-hidden="true"
  >
    <defs>
      <linearGradient :id="id" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" style="stop-color: var(--body)" />
        <stop offset="1" style="stop-color: var(--body2)" />
      </linearGradient>
    </defs>
    <circle cx="16" cy="16" r="15" :fill="`url(#${id})`" />
    <circle
      cx="16"
      cy="16"
      r="12.5"
      fill="none"
      style="stroke: var(--insert)"
      stroke-width="5"
      stroke-dasharray="4.9 4.92"
      opacity="0.95"
    />
    <circle cx="16" cy="16" r="8.5" fill="none" style="stroke: var(--insert)" stroke-width="1" opacity="0.7" />
  </svg>
</template>

<style>
/* The site's chips, or the room's the theme or the cage is. */
.chip-glyph {
  --body: var(--site-body);
  --body2: var(--site-body2);
  --insert: var(--site-insert);
}

[data-theme='chinese'] .chip-glyph,
.cage-chinese .chip-glyph {
  --body: var(--chinese-body);
  --body2: var(--chinese-body2);
  --insert: var(--chinese-insert);
}

[data-theme='vegas'] .chip-glyph,
.cage-vegas .chip-glyph {
  --body: var(--vegas-body);
  --body2: var(--vegas-body2);
  --insert: var(--vegas-insert);
}

[data-theme='pirate'] .chip-glyph,
.cage-pirate .chip-glyph {
  --body: var(--pirate-body);
  --body2: var(--pirate-body2);
  --insert: var(--pirate-insert);
}

[data-theme='bitcoin'] .chip-glyph,
.cage-bitcoin .chip-glyph {
  --body: var(--bitcoin-body);
  --body2: var(--bitcoin-body2);
  --insert: var(--bitcoin-insert);
}
</style>
