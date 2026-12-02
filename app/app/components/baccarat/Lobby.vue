<script setup lang="ts">
import type { Account, Address } from '@solana/kit';
import { BANKER_COMMISSION_BPS, lamportsToSol, Side, type Table } from '@solucky/client';

/**
 * Baccarat's lobby: open a table (a stake on the Player or the Banker), and
 * the tables waiting for a second player, each with the side left to take.
 * Your own open tables can be cancelled until someone joins.
 */
const props = defineProps<{
  tables: Account<Table>[];
  waiting: Account<Table>[];
  minStake: bigint;
  feeBps: number;
  connected: boolean;
  busy: boolean;
  paused: boolean;
}>();
const emit = defineEmits<{ open: [stake: bigint, side: Side]; join: [Account<Table>]; cancel: [Account<Table>] }>();
const { t } = useI18n();

const amount = ref(lamportsToSol(props.minStake));
const side = ref<Side>(Side.Banker);
const stake = computed(() => BigInt(Math.round(Math.max(0, amount.value ?? 0) * 1e9)));
const sides = computed(() => [
  { side: Side.Player, label: t('baccarat.player') },
  { side: Side.Banker, label: t('baccarat.banker') },
]);
const other = (table: Table) => t(table.openerSide === Side.Player ? 'baccarat.banker' : 'baccarat.player');
const rules = computed(() => t('baccarat.rules', { fee: props.feeBps / 100, commission: BANKER_COMMISSION_BPS / 100 }));
const short = (address: Address) => shortAddress(address);
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
    <LotterySurface class="p-5 sm:p-7">
      <h2 class="kicker text-muted">{{ t('baccarat.open') }}</h2>
      <form class="mt-4 space-y-4" @submit.prevent="emit('open', stake, side)">
        <UFormField :label="t('baccarat.stake')" :hint="t('baccarat.minStake', { amount: formatSol(props.minStake) })">
          <UInputNumber
            v-model="amount"
            :min="lamportsToSol(props.minStake)"
            :step="0.01"
            :format-options="{ maximumFractionDigits: 3 }"
            class="w-full"
          />
        </UFormField>
        <UFormField :label="t('baccarat.side')">
          <div class="grid grid-cols-2 gap-2" role="group">
            <UButton
              v-for="option in sides"
              :key="option.side"
              :label="option.label"
              :variant="side === option.side ? 'solid' : 'soft'"
              :color="side === option.side ? 'primary' : 'neutral'"
              :aria-pressed="side === option.side"
              block
              @click="side = option.side"
            />
          </div>
        </UFormField>
        <UButton
          type="submit"
          :label="t('baccarat.openFor', { amount: formatSol(stake) })"
          icon="i-lucide-plus"
          block
          size="lg"
          :loading="props.busy"
          :disabled="!props.connected || props.busy || props.paused || stake < props.minStake"
        />
        <p class="text-xs text-pretty text-muted">{{ rules }}</p>
      </form>
    </LotterySurface>

    <LotterySurface class="p-5 sm:p-7">
      <h2 class="kicker text-muted">{{ t('baccarat.lobby') }}</h2>
      <ul v-if="props.waiting.length" class="mt-4 space-y-2">
        <li
          v-for="table in props.waiting"
          :key="table.address"
          class="flex items-center gap-3 rounded-2xl px-4 py-3 shadow-(--neu-in-sm)"
        >
          <span class="font-mono text-sm">◎{{ formatSol(table.data.stake) }}</span>
          <span class="flex-1 text-sm text-muted">{{ t('baccarat.yourTable') }}</span>
          <UButton
            :label="t('baccarat.cancel')"
            color="neutral"
            variant="soft"
            size="sm"
            :disabled="props.busy"
            @click="emit('cancel', table)"
          />
        </li>
      </ul>
      <p v-if="!props.tables.length && !props.waiting.length" class="mt-3 text-sm text-muted">
        {{ t('baccarat.emptyLobby') }}
      </p>
      <ul v-if="props.tables.length" class="mt-4 space-y-2">
        <li
          v-for="table in props.tables"
          :key="table.address"
          class="flex items-center gap-3 rounded-2xl px-4 py-3 shadow-(--neu-in-sm)"
        >
          <span class="font-mono text-sm">◎{{ formatSol(table.data.stake) }}</span>
          <span class="flex-1 truncate text-sm text-muted">
            {{ t('baccarat.takeSide', { side: other(table.data), who: short(table.data.opener) }) }}
          </span>
          <UButton
            :label="t('baccarat.join')"
            size="sm"
            :disabled="!props.connected || props.busy || props.paused"
            @click="emit('join', table)"
          />
        </li>
      </ul>
    </LotterySurface>
  </div>
</template>
