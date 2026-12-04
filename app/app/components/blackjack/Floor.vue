<script setup lang="ts">
import type { BlackjackView } from '~/utils/blackjack';

/**
 * The blackjack room's floor, seen from above: every table as it is played
 * right now, its players, their cards as a spectator sees them, the hands
 * each side has won and its pot. A table is a link to it, to watch or to
 * sit; the last place on the floor opens a new one.
 */
const props = defineProps<{
  tables: readonly BlackjackView[] | null;
  canOpen: boolean;
}>();
const emit = defineEmits<{ open: [] }>();
const { t } = useI18n();
const localePath = useLocalePath();

/** The tables still taking players first, then by age (the room lists them as they came). */
const RANK = { open: 0, playing: 1, over: 2 };
const sorted = computed(() => [...(props.tables ?? [])].sort((a, b) => RANK[a.status] - RANK[b.status]));
const creator = (table: BlackjackView) =>
  table.creator.name ? `@${table.creator.name}` : shortAddress(table.creator.a, 4);
const free = (table: BlackjackView) => table.status === 'open' && table.seats.some((seat) => !seat);
</script>

<template>
  <LotterySurface
    sunken
    class="floor p-4 sm:p-7"
    :aria-label="t('blackjack.floor.title')"
    data-testid="blackjack-floor"
  >
    <TransitionGroup tag="ul" name="spot" class="grid grid-cols-1 gap-x-6 gap-y-9 sm:grid-cols-2">
      <li v-for="(table, i) in sorted" :key="table.id" class="spot" :style="{ '--lean': `${((i * 7) % 5) - 2}deg` }">
        <NuxtLink
          :to="localePath(`/blackjack/${table.id}`)"
          class="block rounded-[2rem] p-3 pb-2"
          :aria-label="t('blackjack.floor.watch', { name: creator(table) })"
        >
          <BlackjackTable :view="table" mini class="desk" />
          <span class="mt-3 flex items-center justify-between gap-2 px-2 text-xs text-muted">
            <span class="truncate font-mono text-default">
              {{ t('blackjack.versus', { a: table.terms.sides[0], b: table.terms.sides[1] }) }}
              · {{ t('blackjack.entry', { sol: formatSol(BigInt(table.terms.entry)) }) }}
            </span>
            <UBadge
              v-if="free(table)"
              :label="t('blackjack.sit')"
              icon="i-lucide-plus"
              color="success"
              variant="subtle"
              size="sm"
            />
            <span v-else>{{ t('blackjack.firstTo', { n: table.terms.target }) }}</span>
          </span>
        </NuxtLink>
      </li>
      <li key="new" class="spot grid place-items-center">
        <button
          type="button"
          class="new grid aspect-[16/10] w-full place-items-center rounded-[50%] text-muted shadow-(--neu-in) transition-shadow enabled:hover:shadow-(--neu-in-lg) disabled:opacity-60"
          :disabled="!canOpen"
          data-testid="blackjack-floor-open"
          @click="emit('open')"
        >
          <span class="flex flex-col items-center gap-2 text-sm">
            <UIcon name="i-lucide-plus" class="size-7" />
            {{ tables && !tables.length ? t('blackjack.lobby.empty') : t('blackjack.lobby.open') }}
          </span>
        </button>
      </li>
    </TransitionGroup>
  </LotterySurface>
</template>

<style scoped>
/* The room's carpet: a faint weave under the tables. */
.floor {
  background-image: radial-gradient(
    circle,
    color-mix(in oklab, var(--ui-text-dimmed) 22%, transparent) 1px,
    transparent 1.5px
  );
  background-size: 1.1rem 1.1rem;
}

/* Tables stand as people left them: none quite square to the room. A table you point at straightens and lifts. */
.spot .desk {
  rotate: var(--lean, 0deg);
  transition:
    rotate 0.5s var(--ease-spring),
    scale 0.5s var(--ease-spring);
}

.spot a:hover .desk,
.spot a:focus-visible .desk {
  rotate: 0deg;
  scale: 1.03;
}

.spot-move,
.spot-enter-active,
.spot-leave-active {
  transition:
    transform 0.5s var(--ease-out-expo),
    opacity 0.4s;
}

.spot-enter-from,
.spot-leave-to {
  opacity: 0;
  transform: scale(0.85);
}

.spot-leave-active {
  position: absolute;
}
</style>
