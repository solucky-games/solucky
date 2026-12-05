<script setup lang="ts">
import { type BaccaratView, hasHandsLeft } from '~/utils/baccarat';

/**
 * The room's floor from above: every table as a small glass oval with its
 * seats lit where someone sits (Player's on one side, Banker's on the
 * other), its entry, its pot and where it is in its hands. A table being
 * dealt shows its cards. Each one leads to its page, to watch or sit.
 * `compact` is the same list beside a table.
 */
const props = defineProps<{
  tables: readonly BaccaratView[] | null;
  current: string | null;
  canOpen: boolean;
  compact?: boolean;
}>();
const emit = defineEmits<{ open: [] }>();
const { t } = useI18n();
const localePath = useLocalePath();

const RANK = { dealing: 0, open: 1, dealt: 2 } as const;
/** The tables with something to see first, then the ones selling seats, then the ones done. */
const sorted = computed(() =>
  [...(props.tables ?? [])].sort(
    (a, b) => RANK[a.status] - RANK[b.status] || Number(BigInt(b.entry) - BigInt(a.entry)) || a.id.localeCompare(b.id),
  ),
);
const taken = (table: BaccaratView) => table.seats.flat().filter(Boolean).length;
const pot = (table: BaccaratView) =>
  table.status === 'dealt' ? BigInt(table.hand?.pot ?? 0) : BigInt(table.entry) * BigInt(taken(table));
const status = (table: BaccaratView) =>
  table.status === 'dealing'
    ? ({ label: t('baccarat.floor.dealing'), color: 'warning' } as const)
    : table.status === 'open' || hasHandsLeft(table)
      ? ({ label: t('baccarat.floor.open'), color: 'success' } as const)
      : ({ label: t('baccarat.floor.over'), color: 'neutral' } as const);
const creator = (table: BaccaratView) => nameOf(table.creator.name, table.creator.a);
</script>

<template>
  <LotterySurface as="section" class="p-5 sm:p-6" :aria-label="t('baccarat.floor.title')">
    <div class="flex items-center justify-between gap-3">
      <h2 class="kicker text-xs text-muted">{{ t('baccarat.floor.title') }}</h2>
      <UButton
        :label="t('baccarat.floor.openOne')"
        icon="i-lucide-plus"
        size="sm"
        :disabled="!canOpen"
        data-testid="baccarat-open"
        @click="emit('open')"
      />
    </div>
    <p v-if="tables && !sorted.length" class="py-10 text-center text-sm text-muted">{{ t('baccarat.floor.empty') }}</p>
    <div
      v-else-if="!tables"
      class="mt-5 grid gap-5"
      :class="compact ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-3'"
      aria-busy="true"
    >
      <USkeleton v-for="slot in compact ? 1 : 3" :key="slot" class="h-40 rounded-3xl" />
    </div>
    <TransitionGroup
      v-else
      tag="ul"
      name="row"
      class="relative mt-5 grid gap-5"
      :class="compact ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-3'"
    >
      <li v-for="table in sorted" :key="table.id">
        <NuxtLink
          :to="localePath(`/baccarat/${table.id}`)"
          class="block rounded-3xl p-3 transition-shadow hover:shadow-(--neu-sm)"
          :class="table.id === current ? 'shadow-(--neu-in-sm)' : 'shadow-(--neu-xs)'"
          :aria-current="table.id === current ? 'page' : undefined"
          :data-testid="`baccarat-floor-${table.id}`"
        >
          <CardsDesk class="mini mx-auto aspect-[16/9] w-full max-w-64" dir="ltr">
            <span v-for="side in [0, 1] as const" :key="side" class="dots" :class="side ? 'end' : 'start'">
              <i v-for="(seat, i) in table.seats[side]" :key="i" :class="{ on: seat }" />
            </span>
            <span class="absolute inset-0 flex items-center justify-center gap-3">
              <template v-if="table.status !== 'open' && table.hand && table.status === 'dealt'">
                <span v-for="(cards, h) in [table.hand.player, table.hand.banker]" :key="h" class="flex gap-0.5">
                  <CardsCard v-for="(card, c) in cards" :key="c" :card="card" class="w-5" />
                </span>
              </template>
              <span v-else class="font-mono text-xs text-(--casino-ivory)">
                {{ table.sides[0] }} <span class="opacity-60">{{ t('baccarat.floor.vs') }}</span> {{ table.sides[1] }}
              </span>
            </span>
          </CardsDesk>
          <span class="mt-3 flex items-center justify-between gap-2">
            <span class="font-mono text-sm">{{ t('baccarat.entry', { amount: formatSol(BigInt(table.entry)) }) }}</span>
            <UBadge :label="status(table).label" :color="status(table).color" variant="subtle" size="sm" />
          </span>
          <span class="mt-1 flex items-center justify-between gap-2 text-xs text-muted">
            <span class="flex items-center gap-1">
              <UIcon name="i-lucide-users" class="size-3.5" />
              {{ taken(table) }}/{{ table.sides[0] + table.sides[1] }}
            </span>
            <span v-if="pot(table)" class="text-default">{{
              t('baccarat.pot', { amount: formatSol(pot(table)) })
            }}</span>
          </span>
          <span class="mt-1 block truncate text-xs text-muted">{{ t('baccarat.by', { name: creator(table) }) }}</span>
        </NuxtLink>
      </li>
    </TransitionGroup>
  </LotterySurface>
</template>

<style scoped>
/* A small table: the seats of each side as dots on its rail, lit when taken. */
.dots {
  position: absolute;
  top: 50%;
  display: grid;
  gap: 0.2rem;
  translate: 0 -50%;
}

.dots.start {
  left: 7%;
}

.dots.end {
  right: 7%;
}

.dots i {
  width: 0.45rem;
  height: 0.45rem;
  border-radius: 50%;
  background: color-mix(in oklab, var(--casino-ivory) 25%, transparent);
  transition: background 0.3s;
}

.dots i.on {
  background: var(--casino-brass);
}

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
</style>
