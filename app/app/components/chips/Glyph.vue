<script setup lang="ts">
/**
 * A chip seen from above, sized by the text around it: the denomination's
 * colours (the 50,000's by default, the brand's red to gold), its edge's
 * eight inserts and a ring inside. Decorative: the amount beside it says it.
 */
const props = defineProps<{ value?: number }>();
const look = computed(() => lookOf(props.value ?? 50_000));
const id = useId();
</script>

<template>
  <svg viewBox="0 0 32 32" class="inline-block size-[1em] shrink-0 align-[-0.125em]" aria-hidden="true">
    <defs v-if="look.body2">
      <linearGradient :id="id" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" :stop-color="look.body" />
        <stop offset="1" :stop-color="look.body2" />
      </linearGradient>
    </defs>
    <circle cx="16" cy="16" r="15" :fill="look.body2 ? `url(#${id})` : look.body" />
    <circle
      cx="16"
      cy="16"
      r="12.5"
      fill="none"
      :stroke="look.insert"
      stroke-width="5"
      stroke-dasharray="4.9 4.92"
      opacity="0.95"
    />
    <circle cx="16" cy="16" r="8.5" fill="none" :stroke="look.insert" stroke-width="1" opacity="0.7" />
  </svg>
</template>
