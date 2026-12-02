<script setup lang="ts">
// Poker before it opens: its table, dealt as it will look, with nothing to play yet.
const { t } = useI18n();
const title = computed(() => `${t('games.poker.name')} · S☉Lucky`);
const description = computed(() => t('games.poker.description'));
useSeoMeta({ title, ogTitle: title, description, ogDescription: description });
</script>

<template>
  <UContainer class="py-8 sm:py-12">
    <header class="flex flex-col items-center text-center">
      <LandingSectionTag class="rise" style="--rise: 0" :label="t('games.soon')" />
      <h1 class="rise mt-5 text-4xl font-light tracking-tight sm:text-6xl" style="--rise: 1">
        <span class="text-lucky inline-block pb-1">{{ t('games.poker.name') }}</span>
      </h1>
      <p class="rise mt-3 max-w-xl text-pretty text-muted" style="--rise: 2">{{ description }}</p>
    </header>
    <PokerTable class="rise mt-4 sm:mt-6" style="--rise: 3" />
  </UContainer>
</template>
