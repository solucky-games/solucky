<script setup lang="ts">
/**
 * The roulette's wheel, in soft relief like the games' dials: its numbers in
 * order around a ring, 0 at the top and 99 next to it, read clockwise in
 * every language. The numbers held in the round sit lit in their pockets,
 * the player's own brighter, and the picked number shows the arc of the
 * wheel it would win on. Tap or drag around it to pick a number (`pick`
 * while it moves, `done` on release). When a round is drawn (`spin`), the
 * ball runs round and stops on the drawn number. Pointer only: the keypad
 * and the buttons beside it do the same by keyboard.
 */
const props = defineProps<{
  /** The round's numbers, ascending. */
  sorted: readonly number[];
  mine: readonly number[];
  value: number;
  /** How many pockets the wheel has. */
  ring: number;
  /** False when `value` is taken: no arc to show. */
  valid: boolean;
  /** The last round drawn: the ball stops on `number`; a new `key` spins it again. */
  spin: { key: string; number: number } | null;
}>();
const emit = defineEmits<{ pick: [number: number]; done: [] }>();
const { t } = useI18n();

/** Radii, in the 200-unit view box: the pockets, the track the arc and the ball run on, the labels. */
const POCKET = 79;
const TRACK = 68;
const LABEL = 91;
/** How long the ball runs before it stops. */
const SPIN_MS = 4_000;

const angleOf = (n: number) => dialAngle(n / props.ring);
const mineSet = computed(() => new Set(props.mine));
const taken = computed(() => new Set(props.sorted));
const pockets = computed(() =>
  Array.from({ length: props.ring }, (_, n) => ({
    n,
    ...dialPoint(angleOf(n), POCKET),
    state: mineSet.value.has(n) ? 'mine' : taken.value.has(n) ? 'taken' : 'free',
  })),
);
const labels = computed(() =>
  Array.from({ length: 10 }, (_, i) => (i * props.ring) / 10).map((n) => ({ n, ...dialPoint(angleOf(n), LABEL) })),
);
const needle = computed(() => dialPoint(angleOf(props.value), POCKET));

/** The arc of the track the picked number would win on: a path, or the whole ring. */
const arc = computed(() => {
  if (!props.valid) return null;
  const { lo, hi, share } = ringTerritory(props.sorted, props.value, props.ring);
  if (share >= 1) return { whole: true, d: '' };
  const from = dialPoint(dialAngle((lo - 0.5) / props.ring), TRACK);
  const to = dialPoint(dialAngle((hi + 0.5) / props.ring), TRACK);
  return { whole: false, d: `M ${from.x} ${from.y} A ${TRACK} ${TRACK} 0 ${share > 0.5 ? 1 : 0} 1 ${to.x} ${to.y}` };
});

/** The ball's turn, in degrees from the top: it only ever grows, so every spin goes clockwise. */
const turn = ref(0);
const rolling = ref(false);
const landed = ref<number | null>(null);
let timer: ReturnType<typeof setTimeout> | undefined;
watch(
  () => props.spin?.key,
  (key, before) => {
    const spin = props.spin;
    if (!key || !spin) return;
    clearTimeout(timer);
    const target = (spin.number / props.ring) * 360;
    // The draw the page opened on is history: the ball rests on it.
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (before === undefined || reduce) {
      turn.value = target + 360 * Math.ceil(turn.value / 360);
      rolling.value = false;
      landed.value = spin.number;
      return;
    }
    const at = ((turn.value % 360) + 360) % 360;
    turn.value += 360 * 3 + ((target - at + 360) % 360);
    rolling.value = true;
    landed.value = null;
    timer = setTimeout(() => {
      rolling.value = false;
      landed.value = spin.number;
    }, SPIN_MS);
  },
  { immediate: true },
);
onBeforeUnmount(() => clearTimeout(timer));
const drawnAt = computed(() => (landed.value === null ? null : dialPoint(angleOf(landed.value), POCKET)));

const svg = useTemplateRef<SVGSVGElement>('svg');
const dragging = ref(false);
let frame = 0;

/** The pocket under the pointer, by its angle round the wheel's centre. */
function numberAt(event: PointerEvent) {
  const box = svg.value!.getBoundingClientRect();
  const x = event.clientX - (box.left + box.width / 2);
  const y = event.clientY - (box.top + box.height / 2);
  const share = (Math.atan2(y, x) + Math.PI / 2) / (2 * Math.PI);
  return ((Math.round(share * props.ring) % props.ring) + props.ring) % props.ring;
}

function onDown(event: PointerEvent) {
  if (event.button !== 0) return;
  dragging.value = true;
  svg.value?.setPointerCapture(event.pointerId);
  emit('pick', numberAt(event));
}

function onMove(event: PointerEvent) {
  if (!dragging.value) return;
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(() => emit('pick', numberAt(event)));
}

function onUp() {
  if (!dragging.value) return;
  dragging.value = false;
  emit('done');
}

onBeforeUnmount(() => cancelAnimationFrame(frame));
</script>

<template>
  <div class="relative mx-auto aspect-square w-full max-w-[22rem] @container" dir="ltr">
    <!-- The disc, the track pressed into it, and the raised core. -->
    <div class="absolute inset-0 rounded-full bg-default shadow-(--neu-lg)" aria-hidden="true" />
    <div class="absolute inset-[13%] rounded-full shadow-(--neu-in)" aria-hidden="true" />
    <div class="absolute inset-[30%] rounded-full bg-default shadow-(--neu)" aria-hidden="true" />
    <svg
      ref="svg"
      viewBox="-100 -100 200 200"
      class="wheel absolute inset-0 size-full cursor-pointer"
      role="img"
      :aria-label="t('roulette.wheel', { max: formatNumber(props.ring - 1) })"
      @pointerdown="onDown"
      @pointermove="onMove"
      @pointerup="onUp"
      @pointercancel="onUp"
    >
      <!-- Every tenth number, outside the pockets. -->
      <text
        v-for="label in labels"
        :key="label.n"
        :x="label.x"
        :y="label.y"
        text-anchor="middle"
        dominant-baseline="central"
        class="fill-(--ui-text-dimmed) font-mono text-[6px]"
        aria-hidden="true"
      >
        {{ label.n }}
      </text>

      <!-- What the picked number would win on. -->
      <circle
        v-if="arc?.whole"
        :r="TRACK"
        fill="none"
        class="stroke-(--ui-secondary)/45"
        stroke-width="7"
        aria-hidden="true"
      />
      <path
        v-else-if="arc"
        :d="arc.d"
        fill="none"
        class="stroke-(--ui-secondary)/45"
        stroke-width="7"
        stroke-linecap="round"
        aria-hidden="true"
      />

      <!-- The pockets: free, held, yours; the drawn one ringed once the ball stops. -->
      <g aria-hidden="true">
        <circle
          v-for="p in pockets"
          :key="p.n"
          :cx="p.x"
          :cy="p.y"
          :r="p.state === 'free' ? 1.3 : p.state === 'mine' ? 2.6 : 2.1"
          :class="
            p.state === 'mine'
              ? 'fill-(--ui-secondary)'
              : p.state === 'taken'
                ? 'fill-(--ui-primary)'
                : 'fill-(--ui-text-dimmed)/60'
          "
        />
        <circle
          v-if="drawnAt"
          :cx="drawnAt.x"
          :cy="drawnAt.y"
          r="4.6"
          fill="none"
          class="stroke-(--ui-primary)"
          stroke-width="1.2"
        />
      </g>

      <!-- The picked number's needle. -->
      <g :transform="`translate(${needle.x} ${needle.y})`" aria-hidden="true">
        <circle r="5.2" class="bead fill-(--ui-bg)" />
        <circle r="2.2" :class="props.valid ? 'fill-(--ui-secondary)' : 'fill-(--ui-error)'" />
      </g>

      <!-- The ball, running on the track. -->
      <g class="ball" :class="{ rolling }" :style="{ rotate: `${turn}deg` }" aria-hidden="true">
        <circle :cy="-TRACK" r="3.4" class="bead fill-(--ui-text-highlighted)" />
      </g>
    </svg>

    <!-- The core: the picked number, then the last spin or the ball running. -->
    <div
      class="pointer-events-none absolute inset-[31%] flex flex-col items-center justify-center text-center"
      aria-hidden="true"
    >
      <p class="kicker text-[0.55rem]">{{ t('pick.yourPick') }}</p>
      <p class="readout mt-1 text-[min(2.75rem,13cqw)] leading-none" :class="{ 'text-error': !props.valid }">
        {{ formatNumber(props.value) }}
      </p>
      <p v-if="rolling" class="kicker mt-2 text-[0.55rem] text-secondary">{{ t('roulette.spinning') }}</p>
      <p v-else-if="landed !== null" class="kicker mt-2 text-[0.55rem]">
        {{ t('roulette.last') }} · <span class="font-mono text-toned">{{ formatNumber(landed) }}</span>
      </p>
    </div>
    <!-- Where the ball stopped, said once it stops. -->
    <span class="sr-only" aria-live="polite">{{
      landed !== null ? t('roulette.landed', { number: formatNumber(landed) }) : ''
    }}</span>
  </div>
</template>

<style scoped>
/* A tap picks; a vertical swipe still scrolls the page. */
.wheel {
  touch-action: pan-y;
}

/* Raised points of the surface, lit from inside, like the dial's bead. */
.bead {
  filter: drop-shadow(-1px -1px 1.5px var(--neu-hi)) drop-shadow(1px 1px 1.5px var(--neu-lo));
}

/* The ball slows down as it comes to rest; under reduced motion it is simply there. */
.ball.rolling {
  transition: rotate 4s cubic-bezier(0.12, 0.62, 0.18, 1);
}
</style>
