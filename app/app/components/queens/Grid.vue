<script setup lang="ts">
import { kindOf, Piece, seatOf, squareName } from '@solucky/client';

/**
 * The Queens board as a grid of real buttons: the flat view, and the one a
 * keyboard or a screen reader plays on. Each square says its name and what
 * stands on it. The board is seen from `seat`'s side.
 */
const props = defineProps<{
  board: ArrayLike<number>;
  seat: number;
  selected: number | null;
  targets: readonly number[];
  last: readonly number[];
  /** The square of a king in check. */
  check?: number | null;
  disabled?: boolean;
}>();
const emit = defineEmits<{ pick: [square: number] }>();
const { t } = useI18n();

const squares = computed(() =>
  squaresFor(props.seat).map((square) => {
    const piece = props.board[square]!;
    const kind = kindOf(piece);
    const name = squareName(square);
    const target = props.targets.includes(square);
    const check = props.check === square;
    const what =
      kind === Piece.Empty
        ? t('queens.squareEmpty', { square: name })
        : t('queens.squarePiece', {
            square: name,
            side: t(seatOf(piece) === 0 ? 'queens.light' : 'queens.dark'),
            piece: t(`queens.pieces.${QUEENS_PIECE_KEYS[kind]}`),
          });
    const said = check ? `${what}, ${t('queens.check')}` : what;
    return {
      square,
      kind,
      seat: seatOf(piece),
      dark: (Math.floor(square / 8) + (square % 8)) % 2 === 0,
      target,
      check,
      // A square the picked piece may go to says so.
      label: target ? t('queens.squareTarget', { square: said }) : said,
    };
  }),
);
</script>

<template>
  <div
    class="grid aspect-square w-full grid-cols-8 overflow-hidden rounded-2xl p-1.5 shadow-(--neu-in)"
    role="group"
    :aria-label="t('queens.board')"
    dir="ltr"
  >
    <button
      v-for="s in squares"
      :key="s.square"
      type="button"
      class="square relative grid aspect-square place-items-center rounded-md text-[min(8vw,2.75rem)] leading-none"
      :class="[
        s.check ? 'bg-error/25' : s.dark ? 'bg-elevated' : 'bg-default',
        s.seat === 0 ? 'text-highlighted' : 'text-secondary',
        { 'shadow-(--neu-in-sm)': props.last.includes(s.square), 'shadow-(--neu-sm) z-1': props.selected === s.square },
      ]"
      :aria-label="s.label"
      :aria-pressed="props.selected === s.square"
      :data-target="s.target || undefined"
      :disabled="props.disabled"
      @click="emit('pick', s.square)"
    >
      <span v-if="s.kind" aria-hidden="true">{{ QUEENS_FIGURES[s.kind] }}</span>
      <span
        v-if="s.target"
        class="absolute rounded-full bg-primary"
        :class="s.kind ? 'inset-1 opacity-25' : 'size-1/4 opacity-60'"
        aria-hidden="true"
      />
    </button>
  </div>
</template>

<style scoped>
.square:focus-visible {
  outline: 2px solid var(--ui-primary);
  outline-offset: -2px;
  z-index: 2;
}
</style>
