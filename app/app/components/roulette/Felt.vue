<script setup lang="ts">
import type { Account } from '@solana/kit';
import { type Bet, type Board, countryFromBytes, flagEmoji } from '@solucky/client';

/**
 * The roulette's table: its numbers on green felt, ten to a row, in the
 * wheel's colors (0 green, then red and black in turn), read left to right in
 * every language. Each number shows its top stake as a chip in the color of
 * the wallet that leads it (yours ringed in ivory, a count when several share
 * the lead), a mark when your own stake there is behind, and a dashed edge
 * with what your chips are about to add. Tap a number to add the selected
 * chip to it, or an outside bet under the numbers (thirds, halves, even,
 * red, black, odd) to add it to every number of the area (`add`). The drawn
 * number gets the ball, and the winning number a brass ring. On a touch
 * screen the finger hides the small cells, so the one pressed shows its
 * number over it, as a phone's keyboard shows a key.
 */
const props = defineProps<{
  ring: number;
  /** The round's board: the top stake on each number and how many share it. */
  board: Board;
  bets: readonly Account<Bet>[];
  wallet: string | null;
  /** The wallet's stakes in the round, and the lamports its chips would add, by number. */
  mine: readonly bigint[];
  slip: ReadonlyMap<number, bigint>;
  /** Bets are taken. */
  open: boolean;
  /** Where the ball rests, and the bet closest to it, of the last spin. */
  drawn: number | null;
  winning: number | null;
}>();
const emit = defineEmits<{ add: [numbers: number[]] }>();
const { t } = useI18n();
const { named } = useWho();

/** The other wallets' chip colors, all semantic: each wallet keeps one. */
const TONES = ['var(--ui-primary)', 'var(--ui-info)', 'var(--ui-success)', 'var(--ui-warning)', 'var(--ui-error)'];

const cells = computed(() =>
  Array.from({ length: props.ring }, (_, n) => {
    const top = props.board.top[n] ?? 0n;
    const ties = props.board.ties[n] ?? 0;
    const leader = top > 0n ? props.bets.find((bet) => bet.data.stakes[n] === top)?.data : undefined;
    const own = props.mine[n] ?? 0n;
    const pending = props.slip.get(n) ?? 0n;
    const state = own === 0n ? null : own < top ? 'outbid' : ties > 1 ? 'tied' : 'leading';
    const who = leader ? `${named(leader.owner)} ${flagEmoji(countryFromBytes(leader.country))}`.trim() : '';
    const number = formatNumber(n);
    const stake = formatSol(top, 4);
    return {
      n,
      color: pocketColor(n),
      top,
      ties,
      pending,
      state,
      who,
      chip: chipLabel(top),
      tone: leader && state === null ? TONES[chipTone(leader.owner, TONES.length)] : undefined,
      label: pending
        ? t('roulette.selected', { number, stake: formatSol(pending, 4) })
        : state === 'leading'
          ? t('roulette.mine', { number, stake })
          : state === 'tied'
            ? t('roulette.tied', { number, stake })
            : state === 'outbid'
              ? t('roulette.outbid', { number, stake, mine: formatSol(own, 4) })
              : top > 0n
                ? t('roulette.taken', { number, stake, who })
                : t('roulette.free', { number }),
    };
  }),
);

const areas = computed(() =>
  outsideBets(props.ring).map((row) =>
    row.map((bet) => ({
      ...bet,
      label: bet.name
        ? t(`roulette.${bet.name}`)
        : `${formatNumber(bet.numbers[0]!)}–${formatNumber(bet.numbers.at(-1)!)}`,
    })),
  ),
);

function press(numbers: number[]) {
  if (props.open) emit('add', numbers);
}
</script>

<template>
  <div class="felt rounded-[1.75rem] p-2.5 shadow-(--neu-in) @container sm:p-3.5" dir="ltr">
    <div
      class="grid grid-cols-10 gap-[2px] rounded-xl bg-(--casino-brass-deep) p-[2px]"
      role="group"
      :aria-label="t('roulette.table', { max: formatNumber(props.ring - 1) })"
      @touchstart.passive="() => {}"
    >
      <button
        v-for="cell in cells"
        :key="cell.n"
        type="button"
        class="cell"
        :class="[
          `cell-${cell.color}`,
          { free: props.open, pending: cell.pending > 0n, winning: cell.n === props.winning },
        ]"
        :aria-label="cell.label"
        :aria-disabled="!props.open"
        :title="cell.who || undefined"
        :data-n="cell.n"
        @click="press([cell.n])"
      >
        <span class="number font-mono">{{ cell.n }}</span>
        <Transition name="chip">
          <span
            v-if="cell.top > 0n"
            :key="String(cell.top)"
            class="chip"
            :class="{ 'chip-mine': cell.state === 'leading' || cell.state === 'tied' }"
            :style="cell.tone ? { '--tone': cell.tone } : undefined"
            aria-hidden="true"
          >
            <span class="chip-face font-mono">{{ cell.chip }}</span>
            <span v-if="cell.ties > 1" class="ties font-mono">×{{ cell.ties }}</span>
          </span>
        </Transition>
        <span v-if="cell.state === 'outbid'" class="outbid" aria-hidden="true" />
        <span v-if="cell.n === props.drawn" class="ball" aria-hidden="true" />
      </button>
    </div>
    <div
      class="mt-2 space-y-[2px] rounded-xl bg-(--casino-brass-deep) p-[2px]"
      role="group"
      :aria-label="t('roulette.outside')"
    >
      <div
        v-for="(row, r) in areas"
        :key="r"
        class="grid gap-[2px]"
        :style="{ gridTemplateColumns: `repeat(${row.length}, minmax(0, 1fr))` }"
      >
        <button
          v-for="bet in row"
          :key="bet.label"
          type="button"
          class="area px-0.5 text-center font-mono leading-tight tracking-wider uppercase"
          :class="{ free: props.open }"
          :aria-label="bet.label"
          :aria-disabled="!props.open"
          :title="bet.name ? bet.label : undefined"
          @click="press(bet.numbers)"
        >
          <span v-if="bet.name === 'red' || bet.name === 'black'" class="diamond" :class="`cell-${bet.name}`" />
          <span v-else>{{ bet.label }}</span>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Green baize, lit from above. */
.felt {
  background: radial-gradient(ellipse at 50% 30%, var(--casino-felt), var(--casino-felt-deep));
}

.cell {
  position: relative;
  display: grid;
  aspect-ratio: 1;
  place-items: center;
  border-radius: 0.35rem;
  color: var(--casino-ivory);
  transition:
    filter 0.2s,
    transform 0.2s var(--ease-spring);
}

.cell-red {
  background: var(--casino-red);
}

.cell-black {
  background: var(--casino-black);
}

.cell-green {
  background: var(--casino-green);
}

.cell.free {
  cursor: pointer;
}

.cell.free:hover {
  filter: brightness(1.18);
}

.cell:focus-visible {
  z-index: 1;
  outline: 2px solid var(--casino-ivory);
  outline-offset: 1px;
}

.cell[aria-disabled='true'] {
  cursor: default;
}

/* The number under the finger, above it while pressed. Safari only applies :active with a touch listener (on the grid). */
@media (hover: none) {
  .cell.free:active::after {
    content: attr(data-n);
    position: absolute;
    bottom: calc(100% + 0.5rem);
    left: 50%;
    z-index: 2;
    min-width: 3rem;
    padding: 0.4rem 0.6rem;
    border-radius: 0.8rem;
    background: inherit;
    color: var(--casino-ivory);
    font-family: var(--font-mono);
    font-size: 1.5rem;
    font-weight: 600;
    line-height: 1;
    text-align: center;
    translate: -50% 0;
    box-shadow:
      0 0 0 2px var(--casino-ivory),
      0 8px 16px oklch(0% 0 0 / 0.55);
    pointer-events: none;
  }
}

/* An outside bet: a box of felt. */
.area {
  display: grid;
  min-height: 2.25rem;
  place-items: center;
  border-radius: 0.35rem;
  background: var(--casino-felt);
  color: var(--casino-ivory);
  font-size: clamp(0.5rem, 2.2cqw, 0.75rem);
  transition: filter 0.2s;
}

.area.free {
  cursor: pointer;
}

.area.free:hover {
  filter: brightness(1.18);
}

.area:focus-visible {
  z-index: 1;
  outline: 2px solid var(--casino-ivory);
  outline-offset: 1px;
}

.area.free:active {
  background: var(--casino-felt-deep);
}

.area[aria-disabled='true'] {
  cursor: default;
  opacity: 0.55;
}

/* Red and black, as a casino marks them: a diamond of the color. */
.diamond {
  width: 0.85rem;
  aspect-ratio: 1;
  transform: rotate(45deg);
  box-shadow: 0 0 0 1px var(--casino-ivory);
}

.number {
  font-size: clamp(0.62rem, 2.6cqw, 0.95rem);
  font-weight: 600;
  line-height: 1;
}

/* A casino chip: its color, edged with ivory stripes, the top stake on its face. */
.chip {
  --tone: var(--ui-primary);
  position: absolute;
  inset: 14%;
  display: grid;
  place-items: center;
  border-radius: 9999px;
  background: repeating-conic-gradient(var(--tone) 0 22.5deg, var(--casino-ivory) 22.5deg 45deg);
  box-shadow:
    0 2px 3px oklch(0% 0 0 / 0.55),
    inset 0 0 0 1px oklch(0% 0 0 / 0.25);
}

.chip-face {
  display: grid;
  width: 66%;
  aspect-ratio: 1;
  place-items: center;
  border-radius: 9999px;
  background: var(--tone);
  box-shadow: inset 0 0 0 1px oklch(100% 0 0 / 0.35);
  color: var(--casino-ivory);
  font-size: clamp(0.4rem, 1.7cqw, 0.7rem);
  font-weight: 700;
  line-height: 1;
}

/* How many wallets share the top stake. */
.ties {
  position: absolute;
  right: -18%;
  bottom: -18%;
  padding: 0 0.2em;
  border-radius: 9999px;
  background: var(--casino-ivory);
  color: var(--casino-black);
  font-size: clamp(0.4rem, 1.5cqw, 0.6rem);
  font-weight: 700;
  line-height: 1.3;
}

/* Your stake on this number is behind its top stake. */
.outbid {
  position: absolute;
  bottom: 8%;
  left: 8%;
  width: 18%;
  aspect-ratio: 1;
  border-radius: 9999px;
  background: var(--ui-warning);
  box-shadow: 0 0 0 1px var(--casino-ivory);
}

/* Your chips are about to add to this number. */
.cell.pending {
  outline: 2px dashed var(--casino-ivory);
  outline-offset: -3px;
}

/* Yours: the brand's, ringed in ivory. */
.chip-mine {
  --tone: var(--ui-secondary);
  box-shadow:
    0 0 0 2px var(--casino-ivory),
    0 2px 4px oklch(0% 0 0 / 0.6);
}

/* The winning bet of the last spin. */
.cell.winning {
  z-index: 1;
  box-shadow:
    0 0 0 2px var(--casino-brass),
    0 0 14px var(--casino-brass);
}

/* Where the ball came to rest. */
.ball {
  position: absolute;
  top: 8%;
  right: 8%;
  width: 22%;
  aspect-ratio: 1;
  border-radius: 9999px;
  background: radial-gradient(circle at 35% 30%, var(--casino-ivory), var(--ui-text-dimmed));
  box-shadow: 0 1px 2px oklch(0% 0 0 / 0.6);
}

/* A new chip drops onto the felt; a taken-back one lifts off. */
.chip-enter-active {
  transition:
    transform 0.45s var(--ease-spring),
    opacity 0.25s;
}

.chip-leave-active {
  transition:
    transform 0.2s,
    opacity 0.2s;
}

.chip-enter-from {
  opacity: 0;
  transform: translateY(-40%) scale(1.5);
}

.chip-leave-to {
  opacity: 0;
  transform: scale(0.6);
}
</style>
