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

/**
 * The game tabs' dock, pinned to a phone's bottom edge: its height
 * (`--app-dock`, nothing from md up, where it hides) keeps the page, the
 * phone's play bars and what floats at the bottom (main.css) clear of it.
 */
const dock = useTemplateRef<HTMLElement>('dock');
onMounted(() => {
  const observer = new ResizeObserver(([entry]) =>
    document.documentElement.style.setProperty('--app-dock', `${entry!.borderBoxSize[0]!.blockSize}px`),
  );
  observer.observe(dock.value!);
  onBeforeUnmount(() => observer.disconnect());
});

/** From md up the games stand in a sidebar instead, open or folded to their marks: the choice is kept. */
const collapsed = useCookie<boolean>('sidebar-collapsed', { default: () => false });
</script>

<template>
  <div class="flex min-h-dvh flex-col pb-(--app-dock)">
    <!-- The keyboard's first stop on every page, shown only when focused. -->
    <a
      href="#main"
      class="sr-only focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-[100] focus:rounded-xl focus:bg-default focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-highlighted focus:shadow-(--neu) focus:ring-2 focus:ring-primary"
      @click="skip"
    >
      {{ t('nav.skip') }}
    </a>
    <AppHeader />
    <!-- scripts/og.ts leaves it out of the share cards by its data-dock mark, as the sidebar. -->
    <div
      ref="dock"
      class="line-lucky-top fixed inset-x-0 bottom-0 z-40 bg-default/80 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden"
      data-dock
    >
      <UContainer class="px-2 py-2 sm:px-6">
        <AppGameTabs class="mx-auto" />
      </UContainer>
    </div>
    <div class="flex flex-1">
      <!--
        Beside the page, it stays in view under the header as the page scrolls (at the top of a short screen,
        where the header scrolls away). Hidden, it takes no room.
      -->
      <aside
        id="sidebar"
        class="sticky top-(--ui-header-height) h-[calc(100dvh-var(--ui-header-height))] shrink-0 self-start p-3 transition-[width] duration-300 max-md:hidden motion-reduce:transition-none [@media(max-height:30rem)]:top-0 [@media(max-height:30rem)]:h-dvh"
        :class="collapsed ? 'w-[5.5rem]' : 'w-64'"
        data-dock
      >
        <!-- One raised panel: its heading and toggle on top, the games under it. -->
        <div class="flex h-full flex-col gap-2 rounded-[1.75rem] p-2 shadow-(--neu-sm)">
          <div class="flex h-10 shrink-0 items-center" :class="collapsed ? 'justify-center' : 'justify-between ps-3'">
            <p v-if="!collapsed" class="kicker truncate">{{ t('games.tag') }}</p>
            <UButton
              :icon="collapsed ? 'i-lucide-panel-left-open' : 'i-lucide-panel-left-close'"
              color="neutral"
              variant="ghost"
              square
              :aria-label="collapsed ? t('nav.expand') : t('nav.collapse')"
              :aria-expanded="!collapsed"
              aria-controls="sidebar"
              class="rounded-full text-muted hover:text-highlighted rtl:-scale-x-100"
              @click="collapsed = !collapsed"
            />
          </div>
          <AppGameTabs side :collapsed="collapsed" class="min-h-0 flex-1" />
        </div>
      </aside>
      <UMain id="main" tabindex="-1" class="min-w-0 flex-1 outline-none">
        <!-- It scrolls away with the page; scripts/og.ts leaves it out of the share cards by its data-subtabs mark. -->
        <UContainer v-if="lottery" class="pt-5 sm:pt-7" data-subtabs>
          <AppGameTabs sub class="mx-auto sm:w-max" />
        </UContainer>
        <slot />
      </UMain>
    </div>
    <AppFooter />
  </div>
</template>
