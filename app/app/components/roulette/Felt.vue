<script setup lang="ts">
import type { Account } from '@solana/kit';
import { countryFromBytes, flagEmoji, type Ticket } from '@solucky/client';

/**
 * The roulette's table: its numbers on green felt, ten to a row, in the
 * wheel's colors (0 green, then red and black in turn), read left to right in
 * every language. Every bet of the round is a chip on its number, in its
 * wallet's color with its flag, dropping in as it lands; your own are
 * ringed, and the numbers you are about to bet on hold a ghost chip. Each
 * number takes one bet per round. Tap a free number to add it to your bets
 * or take it back (`toggle`); the drawn number gets the ball, and the
 * winning bet a brass ring. Under the numbers, the outside bets (thirds,
 * halves, even, red, black, odd): one tap adds every free number of the area
 * to your bets, or takes them all back once they are in (`area`).
 */
const props = defineProps<{
  ring: number;
  tickets: readonly Account<Ticket>[];
  wallet: string | null;
  selected: ReadonlySet<number>;
  /** Bets are taken: free numbers can be picked. */
  open: boolean;
  /** Where the ball rests, and the bet closest to it, of the last spin. */
  drawn: number | null;
  winning: number | null;
}>();
const emit = defineEmits<{ toggle: [number: number]; area: [numbers: number[]] }>();
const { t } = useI18n();

/** The other wallets' chip colors, all semantic: each wallet keeps one. */
const TONES = ['var(--ui-primary)', 'var(--ui-info)', 'var(--ui-success)', 'var(--ui-warning)', 'var(--ui-error)'];

const held = computed(() => new Map(props.tickets.map((ticket) => [ticket.data.number, ticket.data])));
const cells = computed(() =>
  Array.from({ length: props.ring }, (_, n) => {
    const ticket = held.value.get(n);
    const mine = !!ticket && ticket.owner === props.wallet;
    const selected = !ticket && props.selected.has(n);
    const flag = ticket ? flagEmoji(countryFromBytes(ticket.country)) : '';
    const who = ticket ? `${ticket.owner.slice(0, 4)}…${ticket.owner.slice(-4)} ${flag}` : '';
    const number = formatNumber(n);
    return {
      n,
      color: pocketColor(n),
      ticket,
      mine,
      selected,
      flag,
      who,
      tone: ticket && !mine ? TONES[chipTone(ticket.owner, TONES.length)] : undefined,
      label: mine
        ? t('roulette.mine', { number })
        : ticket
          ? t('roulette.taken', { number, who })
          : selected
            ? t('roulette.selected', { number })
            : t('roulette.free', { number }),
    };
  }),
);

function press(n: number) {
  const cell = cells.value[n];
  if (!cell || cell.ticket || !props.open) return;
  emit('toggle', n);
}

// An area is lit once all its free numbers are in your bets; with none free, it is out.
const areas = computed(() =>
  outsideBets(props.ring).map((row) =>
    row.map((bet) => {
      const free = bet.numbers.filter((n) => !held.value.has(n));
      const range = `${formatNumber(bet.numbers[0]!)}–${formatNumber(bet.numbers.at(-1)!)}`;
      return {
        ...bet,
        free,
        on: free.length > 0 && free.every((n) => props.selected.has(n)),
        label: bet.name ? t(`roulette.${bet.name}`) : range,
      };
    }),
  ),
);

function pressArea(free: number[]) {
  if (free.length && props.open) emit('area', free);
}
</script>

<template>
  <div class="felt rounded-[1.75rem] p-2.5 shadow-(--neu-in) @container sm:p-3.5" dir="ltr">
    <div
      class="grid grid-cols-10 gap-[2px] rounded-xl bg-(--casino-brass-deep) p-[2px]"
      role="group"
      :aria-label="t('roulette.table', { max: formatNumber(props.ring - 1) })"
    >
      <button
        v-for="cell in cells"
        :key="cell.n"
        type="button"
        class="cell"
        :class="[
          `cell-${cell.color}`,
          {
            free: !cell.ticket && props.open,
            winning: cell.n === props.winning,
          },
        ]"
        :aria-label="cell.label"
        :aria-pressed="cell.selected"
        :aria-disabled="!!cell.ticket || !props.open"
        :title="cell.ticket ? cell.who : undefined"
        @click="press(cell.n)"
      >
        <span class="number font-mono">{{ cell.n }}</span>
        <Transition name="chip">
          <span
            v-if="cell.ticket"
            class="chip"
            :class="{ 'chip-mine': cell.mine }"
            :style="cell.tone ? { '--tone': cell.tone } : undefined"
            aria-hidden="true"
          >
            <span class="chip-face">{{ cell.flag }}</span>
          </span>
          <span v-else-if="cell.selected" class="chip chip-ghost" aria-hidden="true"
            ><span class="chip-face">+</span></span
          >
        </Transition>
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
          :class="{ free: bet.free.length > 0 && props.open }"
          :aria-label="bet.label"
          :aria-pressed="bet.on"
          :aria-disabled="!bet.free.length || !props.open"
          :title="bet.name ? bet.label : undefined"
          @click="pressArea(bet.free)"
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

/* An outside bet: a box of felt, lit while all its free numbers are in your bets. */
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

.area[aria-pressed='true'] {
  background: var(--casino-felt-deep);
  box-shadow: inset 0 0 0 2px var(--casino-ivory);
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

/* A casino chip: its color, edged with ivory stripes, the wallet's flag on its face. */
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
  font-size: clamp(0.5rem, 2cqw, 0.8rem);
  line-height: 1;
}

/* Yours: the brand's, ringed in ivory. */
.chip-mine {
  --tone: var(--ui-secondary);
  box-shadow:
    0 0 0 2px var(--casino-ivory),
    0 2px 4px oklch(0% 0 0 / 0.6);
}

/* About to be bet on: a ghost of a chip. */
.chip-ghost {
  background: none;
  border: 2px dashed var(--casino-ivory);
  box-shadow: none;
}

.chip-ghost .chip-face {
  background: oklch(100% 0 0 / 0.18);
  color: var(--casino-ivory);
  font-weight: 700;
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
