<script setup lang="ts">
// Blackjack head to head: two players, live, free play (no SOL at stake).
const { t } = useI18n();
const title = computed(() => `${t('games.blackjack.name')} · S☉Lucky`);
const description = computed(() => t('games.blackjack.description'));
useSeoMeta({ title, ogTitle: title, description, ogDescription: description });
const rules = computed(() => t('blackjack.rules', { s: TURN_SECONDS }));
</script>

<template>
  <UContainer class="py-8 sm:py-12">
    <!-- Its share card (scripts/og.ts) is taken from these words and the table's felt. -->
    <header data-og-text class="flex flex-col items-center text-center">
      <LandingSectionTag class="rise" style="--rise: 0" :label="t('blackjack.free')" />
      <h1 class="rise mt-5 text-4xl font-light tracking-tight sm:text-6xl" style="--rise: 1">
        <span class="text-lucky inline-block pb-1">{{ t('games.blackjack.name') }}</span>
      </h1>
      <p class="rise mt-3 max-w-xl text-pretty text-muted" style="--rise: 2">{{ description }}</p>
    </header>
    <BlackjackTable class="rise mt-4 sm:mt-6" style="--rise: 3" />
    <p class="mx-auto max-w-xl text-center text-sm text-pretty text-muted">
      {{ rules }}
    </p>
  </UContainer>
</template>
