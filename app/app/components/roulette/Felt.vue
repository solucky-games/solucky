<script setup lang="ts">
import { oddsOf, type Tap } from '@solucky/client';

/**
 * The roulette's table, as at a casino: its numbers ten to a row, read left
 * to right in every language, each on its pocket's color (0 green, then red
 * and black in turn), and under them the outside bets (thirds, halves, even,
 * red, black, odd), each with the odds it pays against the house. Tap a
 * number or an outside bet to stake the chip in hand on it (`add`): your
 * chips about to be placed sit where you put them; the numbers where the
 * bets you placed win wear a gold ring. A mouse over a bet lights the
 * numbers it covers (`hover`), which the wheel lights too. The drawn number
 * gets the ball and a brass ring. On a touch screen the finger hides the
 * small cells, so the one pressed shows its number and odds over it, as a
 * phone's keyboard shows a key.
 */
const props = defineProps<{
  ring: number;
  /** The house's edge, in basis points: the odds are the fair ones less it. */
  edgeBps: number;
  /** What the bets you placed win if the ball stops on each number. */
  mine: readonly bigint[];
  /** Your chips about to be placed, where you put them. */
  taps: readonly Tap[];
  /** Bets are taken. */
  open: boolean;
  /** Where the ball rests after the last spin. */
  drawn: number | null;
  /** The numbers the bet under the mouse covers. */
  lit: ReadonlySet<number>;
}>();
const emit = defineEmits<{ add: [numbers: number[]]; hover: [numbers: number[] | null] }>();
const { t } = useI18n();
const chipsText = useChipsText();
const intl = useIntlLocale();
const multiple = computed(() => new Intl.NumberFormat(intl.value, { maximumFractionDigits: 2 }));
const odds = (count: number) => `×${multiple.value.format(oddsOf(count, props.edgeBps))}`;

/** The chips about to be placed on each bet, by its numbers. */
const pending = computed(() => {
  const by = new Map<string, bigint>();
  for (const tap of props.taps) {
    const key = tap.numbers.join(',');
    by.set(key, (by.get(key) ?? 0n) + tap.stake);
  }
  return by;
});

const cells = computed(() =>
  Array.from({ length: props.ring }, (_, n) => {
    const number = formatNumber(n);
    const stake = pending.value.get(String(n)) ?? 0n;
    const win = props.mine[n] ?? 0n;
    return {
      n,
      color: pocketColor(n),
      stake,
      chip: chipLabel(stake),
      win,
      tip: `${n} · ${odds(1)}`,
      label: [
        t('roulette.number', { number, odds: odds(1) }),
        stake ? t('roulette.selected', { stake: chipsText(stake) }) : '',
        win ? t('roulette.yourWin', { amount: chipsText(win) }) : '',
      ]
        .filter(Boolean)
        .join(', '),
    };
  }),
);

const areas = computed(() =>
  outsideBets(props.ring).map((row) =>
    row.map((bet) => {
      const label = bet.name
        ? t(`roulette.${bet.name}`)
        : `${formatNumber(bet.numbers[0]!)}–${formatNumber(bet.numbers.at(-1)!)}`;
      const stake = pending.value.get(bet.numbers.join(',')) ?? 0n;
      return {
        ...bet,
        label,
        odds: odds(bet.numbers.length),
        stake,
        chip: chipLabel(stake),
        aria: [
          t('roulette.area', { label, odds: odds(bet.numbers.length) }),
          stake ? t('roulette.selected', { stake: chipsText(stake) }) : '',
        ]
          .filter(Boolean)
          .join(', '),
      };
    }),
  ),
);

function press(numbers: number[]) {
  if (props.open) emit('add', numbers);
}

function enter(event: PointerEvent, numbers: number[]) {
  if (event.pointerType === 'mouse') emit('hover', numbers);
}
</script>

<template>
  <div class="felt rounded-2xl p-2.5 shadow-(--neu-in) @container sm:p-3.5" dir="ltr">
    <p
      class="mb-2 flex items-center justify-between px-1 font-mono text-[0.65rem] tracking-wider text-(--casino-ivory)/80 uppercase"
    >
      <span>{{ t('roulette.straight') }}</span>
      <span class="text-(--casino-brass)">{{ odds(1) }}</span>
    </p>
    <div
      class="grid grid-cols-10 gap-[2px] rounded-xl bg-(--casino-brass-deep) p-[2px]"
      role="group"
      :aria-label="t('roulette.table', { max: formatNumber(props.ring - 1) })"
      @touchstart.passive="() => {}"
      @pointerleave="emit('hover', null)"
    >
      <button
        v-for="cell in cells"
        :key="cell.n"
        type="button"
        class="cell"
        :class="[
          `cell-${cell.color}`,
          {
            free: props.open,
            mine: cell.win > 0n,
            lit: props.lit.has(cell.n),
            drawn: cell.n === props.drawn,
          },
        ]"
        :aria-label="cell.label"
        :aria-disabled="!props.open"
        :data-tip="cell.tip"
        @click="press([cell.n])"
        @pointerenter="enter($event, [cell.n])"
      >
        <span class="number font-mono">{{ cell.n }}</span>
        <Transition name="chip">
          <span v-if="cell.stake > 0n" :key="String(cell.stake)" class="chip" aria-hidden="true">
            <span class="chip-face font-mono">{{ cell.chip }}</span>
          </span>
        </Transition>
        <span v-if="cell.n === props.drawn" class="ball" aria-hidden="true" />
      </button>
    </div>
    <div
      class="mt-2 space-y-[2px] rounded-xl bg-(--casino-brass-deep) p-[2px]"
      role="group"
      :aria-label="t('roulette.outside')"
      @pointerleave="emit('hover', null)"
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
          class="area relative px-0.5 text-center font-mono leading-tight tracking-wider uppercase"
          :class="{ free: props.open }"
          :aria-label="bet.aria"
          :aria-disabled="!props.open"
          @click="press(bet.numbers)"
          @pointerenter="enter($event, bet.numbers)"
        >
          <span v-if="bet.name === 'red' || bet.name === 'black'" class="diamond" :class="`cell-${bet.name}`" />
          <span v-else>{{ bet.label }}</span>
          <span class="odds">{{ bet.odds }}</span>
          <Transition name="chip">
            <span v-if="bet.stake > 0n" :key="String(bet.stake)" class="chip chip-area" aria-hidden="true">
              <span class="chip-face font-mono">{{ bet.chip }}</span>
            </span>
          </Transition>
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
    box-shadow 0.25s,
    transform 0.2s var(--ease-spring);
}

/* Beside the wheel, a little wider than tall, so the table and its dock fit the screen. */
@media (min-width: 64rem) {
  .cell {
    aspect-ratio: 6 / 5;
  }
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

.cell.free:hover,
.cell.lit {
  filter: brightness(1.3);
}

.cell.lit {
  box-shadow: inset 0 0 0 2px color-mix(in oklab, var(--casino-ivory) 70%, transparent);
}

/* Where the bets you placed win: a gold ring. */
.cell.mine {
  box-shadow: inset 0 0 0 2px var(--ui-secondary);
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
    content: attr(data-tip);
    position: absolute;
    bottom: calc(100% + 0.5rem);
    left: 50%;
    z-index: 2;
    min-width: 3rem;
    padding: 0.4rem 0.6rem;
    border-radius: calc(var(--ui-radius) * 1.5);
    background: var(--casino-felt-deep);
    color: var(--casino-ivory);
    font-family: var(--font-mono);
    font-size: 1.25rem;
    font-weight: 600;
    line-height: 1;
    text-align: center;
    white-space: nowrap;
    translate: -50% 0;
    box-shadow:
      0 0 0 2px var(--casino-ivory),
      0 8px 16px oklch(0% 0 0 / 0.55);
    pointer-events: none;
  }
}

/* An outside bet: a box of felt, its odds under its name. */
.area {
  display: grid;
  min-height: 2.6rem;
  place-items: center;
  align-content: center;
  gap: 0.1rem;
  border-radius: 0.35rem;
  background: var(--casino-felt);
  color: var(--casino-ivory);
  font-size: clamp(0.5rem, 2.2cqw, 0.75rem);
  transition: filter 0.2s;
}

.odds {
  color: var(--casino-brass);
  font-size: 0.85em;
  letter-spacing: 0;
  text-transform: none;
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

/* Your chip about to be placed: the brand's, edged with ivory stripes, the stake on its face. */
.chip {
  --tone: var(--ui-secondary);
  position: absolute;
  inset: 14%;
  display: grid;
  place-items: center;
  border-radius: 9999px;
  background: repeating-conic-gradient(var(--tone) 0 22.5deg, var(--casino-ivory) 22.5deg 45deg);
  box-shadow:
    0 0 0 1px var(--casino-ivory),
    0 2px 4px oklch(0% 0 0 / 0.6);
}

/* On an outside bet, a smaller chip in its corner. */
.chip-area {
  inset: auto;
  top: 50%;
  right: 6%;
  width: 1.6rem;
  aspect-ratio: 1;
  translate: 0 -50%;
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

/* Where the ball came to rest: a brass ring and the ball. */
.cell.drawn {
  z-index: 1;
  box-shadow:
    0 0 0 2px var(--casino-brass),
    0 0 14px var(--casino-brass);
}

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
