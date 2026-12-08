<script setup lang="ts">
/**
 * Every game, behind a round button in the header: a popover of links to
 * their tables, in the dock's order (`ALL_GAMES`), each with its mark. The
 * page's own game is the link marked current. It closes on the way out.
 * A phone's bar has no room for it (the wallet would be pushed out), and
 * the dock at the bottom edge lists the games there: it shows from sm.
 */
const { t } = useI18n();
const localePath = useLocalePath();
const route = useRoute();

const open = ref(false);
watch(
  () => route.fullPath,
  () => (open.value = false),
);

const icon = (slug: string) => TABLE_ICONS[slug as TableGame];
</script>

<template>
  <UPopover
    v-model:open="open"
    :content="{ align: 'end', sideOffset: 8 }"
    :ui="{ content: 'w-[min(100vw-2rem,20rem)] p-2' }"
  >
    <UButton
      icon="i-lucide-layout-grid"
      color="neutral"
      variant="outline"
      square
      :aria-label="t('games.tag')"
      class="rounded-full aria-expanded:shadow-(--neu-in-sm) max-sm:hidden"
    />

    <template #content>
      <nav :aria-label="t('games.tag')">
        <p class="kicker px-2.5 pt-1 pb-2">{{ t('games.tag') }}</p>
        <ul class="grid grid-cols-2 gap-1">
          <li v-for="game in ALL_GAMES" :key="game.slug">
            <NuxtLink
              :to="localePath(playPath(game.slug))"
              class="game flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm text-toned hover:text-highlighted"
            >
              <UIcon v-if="icon(game.slug)" :name="icon(game.slug)!" class="size-5 shrink-0" />
              <LandingGameEmblem v-else :kind="game.kind" size="size-5 shrink-0" />
              <span class="min-w-0 leading-tight">{{ t(`games.${game.slug}.name`) }}</span>
            </NuxtLink>
          </li>
        </ul>
      </nav>
    </template>
  </UPopover>
</template>

<style scoped>
.game {
  transition:
    color 0.3s,
    box-shadow 0.3s;
}

.game:hover {
  box-shadow: var(--neu-xs);
}

/* The page's game sits pressed in. */
.game[aria-current='page'] {
  color: var(--ui-text-highlighted);
  box-shadow: var(--neu-in-sm);
}

.game:focus-visible {
  outline: 2px solid var(--ui-primary);
  outline-offset: 2px;
}
</style>
