<script setup lang="ts">
const { t } = useI18n();

// The Lottery's games (daily, hourly, Guess) share a row of subtabs over their pages: tables, own pages and rounds.
const game = useGame();
const section = usePageSection();
const lottery = computed(() => section.value !== null && LOTTERY_KINDS.includes(game.value));

/**
 * The skip link moves focus into the page without touching the address: the
 * router would take `#main` for a navigation. Before the app loads, the
 * plain link does the same.
 */
function skip(event: MouseEvent) {
  const main = document.getElementById('main');
  if (!main) return;
  event.preventDefault();
  main.focus();
}
</script>

<template>
  <div class="flex min-h-dvh flex-col">
    <!-- The keyboard's first stop on every page, shown only when focused. -->
    <a
      href="#main"
      class="sr-only focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-[100] focus:rounded-xl focus:bg-default focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-highlighted focus:shadow-(--neu) focus:ring-2 focus:ring-primary"
      @click="skip"
    >
      {{ t('nav.skip') }}
    </a>
    <AppHeader />
    <UMain id="main" tabindex="-1" class="flex-1 outline-none">
      <!-- It scrolls away with the page; scripts/og.ts leaves it out of the share cards by its data-subtabs mark. -->
      <UContainer v-if="lottery" class="pt-5 sm:pt-7" data-subtabs>
        <AppGameTabs sub wide class="mx-auto sm:w-max" />
      </UContainer>
      <slot />
    </UMain>
    <AppFooter />
  </div>
</template>
