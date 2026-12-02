<script setup lang="ts">
/**
 * The roulette's casino wheel: a wooden rim around the ball track, its
 * numbers in order between brass frets (0 green, then red and black in
 * turn, 99 next to 0, as the program measures the distance), and a brass
 * turret in the middle. It turns slowly while bets are open. `spinning`
 * sends the ball round the track against the wheel; once `result` names a
 * pocket, the ball slows, drops off the track, bounces and comes to rest in
 * it (`landed`), then rides there with the wheel. Under reduced motion the
 * wheel stands still and the ball is simply in its pocket. Decorative to
 * screen readers, which hear the result from the table's live region.
 */
const props = defineProps<{
  /** How many pockets the wheel has. */
  ring: number;
  /** The ball runs round the track, waiting for the draw. */
  spinning: boolean;
  /** The pocket the ball comes to rest in; a new `key` is a new draw. */
  result: { key: string; number: number } | null;
  /** Pockets lit on the rim: the ones the player's bets would win. */
  covered?: ReadonlySet<number>;
}>();
const emit = defineEmits<{ landed: [number: number] }>();

/** Radii in the 200-unit view box. */
const RIM = 97;
const TRACK_OUT = 90;
const BALL_TRACK = 85;
const POCKET_OUT = 78;
const POCKET_IN = 56;
const BALL_REST = 61;
const LABEL = 72;
/** Degrees per second: the wheel at rest and spinning, the ball at full run. */
const WHEEL_IDLE = 360 / 40;
const WHEEL_SPIN = 360 / 6;
const BALL_RUN = 360 / 0.9;
/** How long the ball takes to come to rest once the pocket is known. */
const LANDING_MS = 5_200;

const step = computed(() => 360 / props.ring);
const at = (deg: number, r: number) => dialPoint(dialAngle(deg / 360), r);

/** Each pocket's wedge, its color and its number's place, in the wheel's own frame. */
const pockets = computed(() =>
  Array.from({ length: props.ring }, (_, n) => {
    const a0 = (n - 0.5) * step.value;
    const a1 = (n + 0.5) * step.value;
    const o0 = at(a0, POCKET_OUT);
    const o1 = at(a1, POCKET_OUT);
    const i1 = at(a1, POCKET_IN);
    const i0 = at(a0, POCKET_IN);
    return {
      n,
      color: pocketColor(n),
      d: `M ${o0.x} ${o0.y} A ${POCKET_OUT} ${POCKET_OUT} 0 0 1 ${o1.x} ${o1.y} L ${i1.x} ${i1.y} A ${POCKET_IN} ${POCKET_IN} 0 0 0 ${i0.x} ${i0.y} Z`,
      fret: { from: at(a0, POCKET_IN), to: at(a0, POCKET_OUT + 1) },
      // A hundred numbers only fit around the wheel reading along its spokes, from the rim inwards.
      label: `rotate(${n * step.value}) translate(0 ${-LABEL}) rotate(90)`,
    };
  }),
);
/** The covered pockets' edge, a thin arc outside each. */
const lit = computed(() =>
  [...(props.covered ?? [])].map((n) => {
    const from = at((n - 0.45) * step.value, POCKET_OUT + 2.2);
    const to = at((n + 0.45) * step.value, POCKET_OUT + 2.2);
    return { n, d: `M ${from.x} ${from.y} A ${POCKET_OUT + 2.2} ${POCKET_OUT + 2.2} 0 0 1 ${to.x} ${to.y}` };
  }),
);
const arms = [0, 90, 180, 270];

/** Where the ball came to rest, once it has: that pocket is ringed. */
const restingOn = ref<number | null>(null);
const restingAt = computed(() => {
  if (restingOn.value === null) return null;
  const a0 = (restingOn.value - 0.5) * step.value;
  const a1 = (restingOn.value + 0.5) * step.value;
  const o0 = at(a0, POCKET_OUT);
  const o1 = at(a1, POCKET_OUT);
  const i1 = at(a1, POCKET_IN);
  const i0 = at(a0, POCKET_IN);
  return `M ${o0.x} ${o0.y} A ${POCKET_OUT} ${POCKET_OUT} 0 0 1 ${o1.x} ${o1.y} L ${i1.x} ${i1.y} A ${POCKET_IN} ${POCKET_IN} 0 0 0 ${i0.x} ${i0.y} Z`;
});

// The motion lives outside Vue: one frame sets two transforms, nothing re-renders.
const wheelEl = useTemplateRef<SVGGElement>('wheelEl');
const ballEl = useTemplateRef<SVGGElement>('ballEl');
let wheel = 0;
let wheelSpeed = WHEEL_IDLE;
let ball = 0;
let ballSpeed = 0;
let radius = BALL_REST;
let mode: 'hidden' | 'rest' | 'run' | 'land' = 'hidden';
let pocket = 0;
let landing: { from: number; run: number; start: number; fromRadius: number; wheelSpeed: number } | null = null;
let frame = 0;
let last = 0;
const reduce = import.meta.client && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function draw() {
  wheelEl.value?.setAttribute('transform', `rotate(${wheel.toFixed(2)})`);
  const el = ballEl.value;
  if (!el) return;
  el.setAttribute('transform', `rotate(${ball.toFixed(2)}) translate(0 ${(-radius).toFixed(2)})`);
  el.style.opacity = mode === 'hidden' ? '0' : '1';
}

function rest(n: number) {
  mode = 'rest';
  pocket = n;
  landing = null;
  radius = BALL_REST;
  ball = wheel + n * step.value;
  restingOn.value = n;
}

function tick(now: number) {
  const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
  last = now;
  // The wheel picks up speed while the ball runs, and slows down after; it holds its speed while the ball lands.
  if (mode !== 'land') {
    const target = mode === 'run' ? WHEEL_SPIN : WHEEL_IDLE;
    wheelSpeed += (target - wheelSpeed) * Math.min(1, dt * 0.8);
  }
  wheel += wheelSpeed * dt;

  if (mode === 'rest') {
    ball = wheel + pocket * step.value;
  } else if (mode === 'run') {
    ballSpeed += (BALL_RUN - ballSpeed) * Math.min(1, dt * 2.5);
    ball -= ballSpeed * dt;
    radius += (BALL_TRACK - radius) * Math.min(1, dt * 6);
  } else if (mode === 'land' && landing) {
    const s = (now - landing.start) / LANDING_MS;
    ball = landing.from - landing.run * easeOut(s);
    // On the track for most of the run, then off it, bouncing on the frets into the pocket.
    const q = Math.min(1, Math.max(0, (s - 0.62) / 0.3));
    const bounce = 2.6 * Math.abs(Math.sin(q * Math.PI * 3)) * (1 - q);
    radius = landing.fromRadius + (BALL_REST - landing.fromRadius) * q + bounce;
    if (s >= 1) {
      rest(pocket);
      emit('landed', pocket);
    }
  }
  draw();
  frame = requestAnimationFrame(tick);
}

/** Sends the ball from where it is into pocket `n`, with the speed it has (a fresh throw if it had none). */
function landIn(n: number) {
  pocket = n;
  restingOn.value = null;
  if (reduce) {
    rest(n);
    draw();
    emit('landed', n);
    return;
  }
  if (mode !== 'run') {
    // A throw straight into the landing: the ball leaves its pocket at full speed.
    ballSpeed = BALL_RUN;
    if (mode === 'hidden') ball = wheel;
  }
  const end = wheel + wheelSpeed * (LANDING_MS / 1000);
  const run = landingRun(ball, end, n * step.value, (ballSpeed * LANDING_MS) / 1000 / 3);
  landing = { from: ball, run, start: performance.now(), fromRadius: Math.max(radius, BALL_TRACK - 2), wheelSpeed };
  mode = 'land';
}

watch(
  () => props.spinning,
  (spinning) => {
    if (spinning && !reduce && mode !== 'land') {
      mode = 'run';
      restingOn.value = null;
    } else if (!spinning && mode === 'run') {
      // No result came (nobody to draw): the ball settles back where it was.
      rest(pocket);
    }
  },
);

let seen: string | null = null;
watch(
  () => props.result?.key,
  (key) => {
    const result = props.result;
    if (!key || !result || key === seen) return;
    const first = seen === null;
    seen = key;
    // The draw the page opened on is history: the ball is already resting in it.
    if (first && !props.spinning) {
      rest(result.number);
      draw();
      return;
    }
    landIn(result.number);
  },
);

onMounted(() => {
  const result = props.result;
  if (result) {
    seen = result.key;
    rest(result.number);
  }
  if (props.spinning && !reduce) mode = 'run';
  draw();
  if (!reduce) frame = requestAnimationFrame(tick);
});
onBeforeUnmount(() => cancelAnimationFrame(frame));
</script>

<template>
  <div class="relative mx-auto aspect-square w-full max-w-[30rem]" dir="ltr">
    <!-- The wheel sits in a raised disc of the page, like the games' dials. -->
    <div class="absolute inset-0 rounded-full bg-default shadow-(--neu-lg)" aria-hidden="true" />
    <svg viewBox="-100 -100 200 200" class="absolute inset-[3%] size-[94%]" aria-hidden="true">
      <defs>
        <radialGradient id="roulette-rim" cx="0.35" cy="0.3" r="0.9">
          <stop offset="0" style="stop-color: var(--casino-wood)" />
          <stop offset="1" style="stop-color: var(--casino-wood-deep)" />
        </radialGradient>
        <radialGradient id="roulette-cone" cx="0.4" cy="0.35" r="0.75">
          <stop offset="0" style="stop-color: var(--casino-wood)" />
          <stop offset="0.85" style="stop-color: var(--casino-wood-deep)" />
        </radialGradient>
        <radialGradient id="roulette-brass" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" style="stop-color: var(--casino-brass)" />
          <stop offset="1" style="stop-color: var(--casino-brass-deep)" />
        </radialGradient>
        <radialGradient id="roulette-ball" cx="0.35" cy="0.3" r="0.75">
          <stop offset="0" style="stop-color: var(--casino-ivory)" />
          <stop offset="1" style="stop-color: var(--ui-text-dimmed)" />
        </radialGradient>
      </defs>

      <!-- The bowl: the wooden rim and the ball track inside it. -->
      <circle :r="RIM" fill="url(#roulette-rim)" />
      <circle :r="TRACK_OUT" class="fill-(--casino-wood-deep)" />
      <circle :r="TRACK_OUT - 0.8" fill="none" class="stroke-(--casino-brass-deep)" stroke-width="0.6" />
      <circle :r="POCKET_OUT + 4" class="fill-(--casino-black)" />

      <!-- The wheel itself, turning: pockets, frets, numbers, the cone and the turret. -->
      <g ref="wheelEl">
        <path
          v-for="p in pockets"
          :key="p.n"
          :d="p.d"
          :class="
            p.color === 'green'
              ? 'fill-(--casino-green)'
              : p.color === 'red'
                ? 'fill-(--casino-red)'
                : 'fill-(--casino-black)'
          "
        />
        <line
          v-for="p in pockets"
          :key="`f${p.n}`"
          :x1="p.fret.from.x"
          :y1="p.fret.from.y"
          :x2="p.fret.to.x"
          :y2="p.fret.to.y"
          class="stroke-(--casino-brass)"
          stroke-width="0.45"
        />
        <circle :r="POCKET_OUT" fill="none" class="stroke-(--casino-brass)" stroke-width="0.7" />
        <text
          v-for="p in pockets"
          :key="`n${p.n}`"
          :transform="p.label"
          text-anchor="middle"
          dominant-baseline="central"
          class="fill-(--casino-ivory) font-mono text-[3.6px] font-semibold"
        >
          {{ p.n }}
        </text>
        <path
          v-for="c in lit"
          :key="`c${c.n}`"
          :d="c.d"
          fill="none"
          class="stroke-(--ui-secondary)"
          stroke-width="1.6"
          stroke-linecap="round"
        />
        <path v-if="restingAt" :d="restingAt" fill="none" class="stroke-(--casino-brass)" stroke-width="1.1" />

        <circle :r="POCKET_IN" fill="url(#roulette-cone)" />
        <circle :r="POCKET_IN" fill="none" class="stroke-(--casino-brass)" stroke-width="0.8" />
        <circle r="40" fill="none" class="stroke-(--casino-brass-deep)/60" stroke-width="0.5" />
        <g v-for="angle in arms" :key="angle" :transform="`rotate(${angle})`">
          <line y1="-6" y2="-24" class="stroke-(--casino-brass)" stroke-width="2.4" stroke-linecap="round" />
          <circle cy="-25" r="2.6" fill="url(#roulette-brass)" />
        </g>
        <circle r="9" fill="url(#roulette-brass)" />
        <circle r="3.2" class="fill-(--casino-brass-deep)" />
      </g>

      <!-- The ball. -->
      <g ref="ballEl" style="opacity: 0">
        <circle r="3.6" fill="url(#roulette-ball)" class="ball" />
      </g>
    </svg>
  </div>
</template>

<style scoped>
.ball {
  filter: drop-shadow(0.6px 0.9px 0.8px oklch(0% 0 0 / 0.55));
}
</style>
