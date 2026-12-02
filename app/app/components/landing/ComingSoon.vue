<script setup lang="ts">
import type { SoonGame } from '~/utils/play';

/**
 * The page of a game the header announces before it opens (`SOON_GAMES`):
 * its name and one line. Nothing to play yet, so nothing else.
 */
const props = defineProps<{ game: SoonGame }>();

const { t } = useI18n();
const name = computed(() => t(`games.${props.game}.name`));
const description = computed(() => t(`games.${props.game}.description`));
const title = computed(() => `${name.value} · S☉Lucky`);
useSeoMeta({ title, ogTitle: title, description, ogDescription: description });
</script>

<template>
  <UContainer class="flex flex-col items-center py-20 text-center sm:py-32">
    <LandingSectionTag class="rise" style="--rise: 0" :label="t('games.soon')" />
    <h1 class="mt-7 text-5xl leading-[1.02] font-light tracking-tight wrap-break-word sm:text-7xl">
      <span class="rise text-lucky inline-block pb-1" style="--rise: 1">{{ name }}</span>
    </h1>
    <p class="rise mt-7 max-w-xl text-lg text-pretty text-muted" style="--rise: 2">{{ description }}</p>
  </UContainer>
</template>
