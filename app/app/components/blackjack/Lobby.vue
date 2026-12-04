<script setup lang="ts">
import type { BlackjackView } from '~/utils/blackjack';

/**
 * The blackjack tables, live (useBlackjack), as a list: each one's sides,
 * entry, players and score, the ones still taking players first. A row opens
 * its table, to watch or to sit. Above them, the button to open your own.
 */
const props = defineProps<{
  tables: readonly BlackjackView[] | null;
  /** The table on screen. */
  current: string | null;
  canOpen: boolean;
}>();
const emit = defineEmits<{ open: [] }>();
const { t } = useI18n();
const localePath = useLocalePath();

const RANK = { open: 0, playing: 1, over: 2 };
const taken = (table: BlackjackView) => table.seats.filter(Boolean).length;
const sorted = computed(() =>
  [...(props.tables ?? [])].sort((a, b) => RANK[a.status] - RANK[b.status] || taken(b) - taken(a)),
);
const BADGE = {
  open: { key: 'statusOpen', color: 'success' },
  playing: { key: 'statusPlaying', color: 'primary' },
  over: { key: 'statusOver', color: 'neutral' },
} as const;
const creator = (table: BlackjackView) =>
  table.creator.name ? `@${table.creator.name}` : shortAddress(table.creator.a, 4);
</script>

<template>
  <LotterySurface as="aside" class="flex flex-col p-5 sm:p-6" :aria-label="t('blackjack.lobby.title')">
    <div class="flex items-center justify-between gap-3">
      <h2 class="kicker text-muted">{{ t('blackjack.lobby.title') }}</h2>
      <UButton
        :label="t('blackjack.lobby.open')"
        icon="i-lucide-plus"
        size="sm"
        :disabled="!canOpen"
        data-testid="blackjack-open"
        @click="emit('open')"
      />
    </div>
    <p v-if="tables && !tables.length" class="mt-4 text-sm text-muted">{{ t('blackjack.lobby.empty') }}</p>
    <TransitionGroup v-else tag="ul" name="row" class="mt-4 flex flex-col gap-2.5">
      <li v-for="table in sorted" :key="table.id">
        <NuxtLink
          :to="localePath(`/blackjack/${table.id}`)"
          class="block rounded-2xl px-4 py-3 transition-shadow"
          :class="table.id === current ? 'shadow-(--neu-in)' : 'shadow-(--neu-sm) hover:shadow-(--neu)'"
          :aria-current="table.id === current ? 'page' : undefined"
        >
          <span class="flex items-center justify-between gap-2">
            <span class="font-mono text-sm">
              {{ t('blackjack.versus', { a: table.terms.sides[0], b: table.terms.sides[1] }) }}
              · ◎{{ formatSol(BigInt(table.terms.entry)) }}
            </span>
            <UBadge
              :label="t(`blackjack.lobby.${BADGE[table.status].key}`)"
              :color="BADGE[table.status].color"
              variant="subtle"
              size="sm"
            />
          </span>
          <span class="mt-1.5 flex items-center justify-between gap-2 text-xs text-muted">
            <span class="flex items-center gap-1">
              <UIcon name="i-lucide-users" class="size-3.5" />
              {{ t('blackjack.lobby.players', { n: taken(table), seats: table.seats.length }) }}
            </span>
            <span>{{ t('blackjack.firstTo', { n: table.terms.target }) }}</span>
            <span v-if="table.status !== 'open'" class="readout tabular-nums" dir="ltr">
              {{ table.score[0] }}–{{ table.score[1] }}
            </span>
          </span>
          <span class="mt-1 block truncate text-xs text-muted">
            {{ t('blackjack.lobby.by', { name: creator(table) }) }}
          </span>
        </NuxtLink>
      </li>
    </TransitionGroup>
  </LotterySurface>
</template>

<style scoped>
/* Tables come, go and change places as they fill. */
.row-move,
.row-enter-active,
.row-leave-active {
  transition:
    transform 0.4s var(--ease-out-expo),
    opacity 0.3s;
}

.row-enter-from,
.row-leave-to {
  opacity: 0;
  transform: translateY(0.5rem);
}

.row-leave-active {
  position: absolute;
  inset-inline: 0;
}
</style>
