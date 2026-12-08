<script setup lang="ts">
import { isHouse, type PokerSummary } from '~/utils/poker';

/**
 * Poker's tables, live (usePoker): each one's creator, players, buy-in,
 * blinds and chips sold, the house's open table first, then the ones still
 * selling chips. A row opens its table, to watch or to sit. Above them, the
 * button to open your own.
 */
const props = defineProps<{
  tables: readonly PokerSummary[] | null;
  /** The table on screen. */
  current: string | null;
  canOpen: boolean;
}>();
const emit = defineEmits<{ open: [] }>();
const { t } = useI18n();
const localePath = useLocalePath();

const selling = (table: PokerSummary) => table.status === 'open' || (table.status === 'playing' && !!table.lateMs);
const rank = (table: PokerSummary) =>
  isHouse(table.creator) && table.status === 'open' ? -1 : table.status === 'over' ? 2 : selling(table) ? 0 : 1;
const sorted = computed(() => [...(props.tables ?? [])].sort((a, b) => rank(a) - rank(b) || b.players - a.players));

const chipsText = useChipsText();
const sol = (chips: number) => chipsText(chips);
const status = (table: PokerSummary) =>
  table.status === 'over'
    ? { label: t('poker.lobby.statusOver'), color: 'neutral' as const }
    : table.status === 'open'
      ? { label: t('poker.lobby.statusOpen'), color: 'success' as const }
      : table.lateMs
        ? { label: t('poker.lobby.statusLate'), color: 'warning' as const }
        : { label: t('poker.lobby.statusPlaying'), color: 'primary' as const };
const creator = (table: PokerSummary) => nameOf(table.creator?.name, table.creator?.a ?? '');
</script>

<template>
  <LotterySurface as="aside" class="flex flex-col p-5 sm:p-6" :aria-label="t('poker.lobby.title')">
    <div class="flex items-center justify-between gap-3">
      <h2 class="kicker text-muted">{{ t('poker.lobby.title') }}</h2>
      <UButton
        :label="t('poker.lobby.open')"
        icon="i-lucide-plus"
        size="sm"
        :disabled="!canOpen"
        data-testid="poker-open"
        @click="emit('open')"
      />
    </div>
    <p v-if="tables && !tables.length" class="mt-4 text-sm text-muted">{{ t('poker.lobby.empty') }}</p>
    <div v-else-if="!tables" class="mt-4 flex flex-col gap-2.5" aria-busy="true">
      <USkeleton v-for="row in 3" :key="row" class="h-16 rounded-2xl" />
    </div>
    <TransitionGroup v-else tag="ul" name="row" class="mt-4 flex flex-col gap-2.5">
      <li v-for="table in sorted" :key="table.id">
        <NuxtLink
          :to="localePath(`/poker/${table.id}`)"
          class="block rounded-2xl px-4 py-3 transition-shadow"
          :class="table.id === current ? 'shadow-(--neu-in)' : 'shadow-(--neu-sm) hover:shadow-(--neu)'"
          :aria-current="table.id === current ? 'page' : undefined"
        >
          <span class="flex items-center justify-between gap-2">
            <span class="font-mono text-sm">
              {{
                table.terms.minBuy === table.terms.maxBuy
                  ? t('poker.lobby.buyInOne', { min: sol(table.terms.minBuy) })
                  : t('poker.lobby.buyIn', { min: sol(table.terms.minBuy), max: sol(table.terms.maxBuy) })
              }}
            </span>
            <span class="flex shrink-0 items-center gap-1.5">
              <UBadge
                v-if="isHouse(table.creator)"
                :label="t('poker.house')"
                color="warning"
                variant="solid"
                size="sm"
              />
              <UBadge :label="status(table).label" :color="status(table).color" variant="subtle" size="sm" />
            </span>
          </span>
          <span class="mt-1.5 flex items-center justify-between gap-2 text-xs text-muted">
            <span class="flex items-center gap-1">
              <UIcon name="i-lucide-users" class="size-3.5" />
              {{ t('poker.lobby.players', { n: table.players, seats: table.terms.seats }) }}
            </span>
            <span>{{
              t('poker.blinds', {
                sb: formatNumber(table.terms.smallBlind),
                bb: formatNumber(table.terms.smallBlind * 2),
              })
            }}</span>
          </span>
          <span class="mt-1 flex items-center justify-between gap-2 text-xs text-muted">
            <span class="truncate">{{ t('poker.lobby.by', { name: creator(table) }) }}</span>
            <span v-if="table.pot" class="shrink-0 text-default">{{
              t('poker.lobby.prize', { pot: sol(table.pot) })
            }}</span>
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
