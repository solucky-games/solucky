<script setup lang="ts">
/**
 * The header's chips, in its middle: the purse's balance (chips and bonus), which opens the
 * cashier; "Get chips" for a wallet with none yet. It also puts the cashier
 * on the page, the first time anything opens it (a game's "Buy chips" too),
 * so its 3D chips load only then.
 */
const { t } = useI18n();
const { connected } = useWallet();
const chips = useChips();
const { purse, purseRead, cashierOpen } = chips;

const total = computed(() => (purse.value ? purse.value.chips + purse.value.bonus : 0n));
const wanted = ref(false);
watch(cashierOpen, (open) => open && (wanted.value = true), { immediate: true });
</script>

<template>
  <template v-if="connected">
    <USkeleton v-if="!purseRead" class="h-9 w-24 rounded-xl" />
    <UButton
      v-else
      color="neutral"
      variant="soft"
      class="rounded-xl font-mono font-semibold text-highlighted tabular-nums shadow-(--neu-xs) active:shadow-(--neu-in-sm)"
      :aria-label="purse ? t('chips.open', { chips: formatNumber(total) }) : t('chips.get')"
      data-testid="chips-pill"
      @click="chips.openCashier()"
    >
      <ChipsGlyph class="text-base" />
      <span v-if="purse" dir="ltr">{{ chipFace(total) }}</span>
      <span v-else class="font-sans">{{ t('chips.get') }}</span>
    </UButton>
  </template>
  <LazyChipsCashierModal v-if="wanted" />
</template>
