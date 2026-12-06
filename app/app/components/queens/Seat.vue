<script setup lang="ts">
/**
 * A seat at a Queens match: who sits there, the army it was dealt and its
 * clock, lit while it runs.
 */
const props = defineProps<{
  player: string;
  dark: boolean;
  army: { queens: number; wildcard: number } | null;
  clock: number;
  running: boolean;
  you: boolean;
  won: boolean;
}>();
const { t } = useI18n();
const { named } = useWho();
</script>

<template>
  <div
    class="flex items-center gap-3 rounded-2xl px-4 py-2.5"
    :class="props.running ? 'shadow-(--neu-sm)' : 'shadow-(--neu-in-sm)'"
  >
    <span
      class="grid size-9 shrink-0 place-items-center rounded-full text-xl shadow-(--neu-xs)"
      :class="props.dark ? 'text-secondary' : 'text-highlighted'"
      aria-hidden="true"
      >♚</span
    >
    <div class="min-w-0 flex-1">
      <p class="flex items-center gap-2 truncate text-sm font-medium">
        <span class="truncate font-mono" dir="ltr">{{ named(props.player) }}</span>
        <span v-if="props.you" class="kicker text-[0.6rem] text-primary">{{ t('queens.you') }}</span>
        <UIcon
          v-if="props.won"
          name="i-lucide-crown"
          class="size-4 shrink-0 text-secondary"
          :aria-label="t('queens.winner')"
        />
      </p>
      <p
        v-if="props.army"
        class="text-sm tracking-widest text-muted"
        :class="props.dark ? 'text-secondary' : ''"
        aria-hidden="true"
      >
        {{ armyFigures(props.army) }}
      </p>
    </div>
    <span
      class="font-mono text-2xl tabular-nums"
      :class="props.running ? (props.clock < 10_000 ? 'text-error' : 'text-highlighted') : 'text-muted'"
      role="timer"
      dir="ltr"
      >{{ formatClock(props.clock) }}</span
    >
  </div>
</template>
