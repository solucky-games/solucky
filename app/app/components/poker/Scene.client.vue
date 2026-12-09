<script setup lang="ts">
import {
  CylinderGeometry,
  DirectionalLight,
  type Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  RingGeometry,
  Scene,
  Vector3,
  WebGLRenderer,
} from 'three';

import { pokerStatus, type PokerView } from '~/utils/poker';
import {
  around,
  CARD,
  cssValue,
  type Pile,
  paintCanvas,
  sceneColor,
  sceneKit,
  type TableSize,
  WIDE_TABLE,
} from '~/utils/three';

/**
 * Poker's table in 3D, live (usePoker): the same table as `Table.vue`, seen
 * from your chair. The cards are dealt from the dealer's place round the
 * table, yours turn up and lean towards you, the board lands and turns over
 * card by card, and at a showdown the winning five rise. Every stack is real
 * chips by denomination; a bet slides out of its stack, into the pot when
 * the round of betting ends, and the pot slides to the hand's winner.
 *
 * Over the scene, out of the screen reader's way, each seat's plate (the
 * player, their stack, the mover's time) and, while the table sells chips,
 * a button on each free chair. The keyboard and screen readers play on the
 * glass table, which the page keeps beside the scene; without WebGL it says
 * so (`unsupported`) and the page shows that table alone. Everything eases
 * to where the hand puts it, at once under reduced motion; the scene only
 * draws while something moves.
 */
const props = defineProps<{
  view: PokerView;
  /** The mover's time left, from 1 down to 0. */
  clock: number;
  startSeconds: number | null;
  /** The free seats can be taken. */
  canSit: boolean;
}>();
const emit = defineEmits<{ sit: [seat: number]; unsupported: [] }>();
const { t } = useI18n();
/** The cashier's room the theme is, whose chips the table's are. */
const { chips: chipTheme } = useTheme();

/** A table on a tall screen: its long side runs away from you. */
const TALL_TABLE: TableSize = { rx: 0.84, rz: 1.2 };

const root = useTemplateRef<HTMLElement>('root');
const host = useTemplateRef<HTMLElement>('host');
const middle = useTemplateRef<HTMLElement>('middle');
const mine = useTemplateRef<HTMLElement>('mine');
const spots: (HTMLElement | null)[] = [];

const count = computed(() => props.view.seats.length);
/** Where seat `i` is round the table: 0 nearest you (your seat, or seat 0 for a spectator), then clockwise. */
const placeOf = (i: number) => (i - (props.view.you ?? 0) + count.value) % count.value;
const wins = computed(() => new Map((props.view.last?.wins ?? []).map((win) => [win.seat, win])));
const best = computed(() => new Set((props.view.last?.wins ?? []).flatMap((win) => win.best)));
const status = computed(() => pokerStatus(props.view, props.startSeconds, t));
const pot = useTween(() => props.view.pot, 600);

// Your pot: a burst from your seat.
const burst = useTemplateRef<{ fire: (count?: number, ticket?: boolean) => void }>('burst');
watch(
  () => props.view.last,
  (last) => {
    if (last?.wins.some((win) => win.seat === props.view.you)) burst.value?.fire(18, false);
  },
);

let frame = 0;
let dispose = () => {};

onMounted(async () => {
  // A `.client` component mounted while the page hydrates gets its refs on the next tick.
  await nextTick();
  const element = root.value;
  if (!element || !host.value) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ antialias: true, alpha: true });
  } catch {
    emit('unsupported');
    return;
  }
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden', 'true');
  Object.assign(canvas.style, { display: 'block', width: '100%', height: '100%' });
  host.value.append(canvas);

  const scene = new Scene();
  const kit = sceneKit(renderer, scene, 0.75);
  const camera = new PerspectiveCamera(34, 1, 0.1, 40);

  // A warm lamp over the table casts the shadows; a cool light from behind catches the rims.
  const lamp = new DirectionalLight(0xfff0d8, 2.1);
  lamp.position.set(0.5, 3.4, 1.4);
  lamp.castShadow = true;
  lamp.shadow.mapSize.set(1024, 1024);
  Object.assign(lamp.shadow.camera, { left: -2, right: 2, top: 2, bottom: -2, near: 0.5, far: 8 });
  lamp.shadow.bias = -0.0004;
  lamp.shadow.normalBias = 0.004;
  lamp.shadow.radius = 3;
  const back = new DirectionalLight(0xbfd4ff, 0.6);
  back.position.set(-1.5, 1.5, -3);
  scene.add(lamp, back);

  // The floor: a pool of the room's dark wood under the table, fading into the page.
  const fade = paintCanvas(256, 256);
  const ramp = fade.g.createRadialGradient(128, 128, 0, 128, 128, 128);
  ramp.addColorStop(0.4, '#fff');
  ramp.addColorStop(1, '#000');
  fade.g.fillStyle = ramp;
  fade.g.fillRect(0, 0, 256, 256);
  const floor = new Mesh(
    kit.own(new PlaneGeometry(7, 7).rotateX(-Math.PI / 2)),
    kit.own(
      new MeshStandardMaterial({
        color: sceneColor('--casino-wood-deep'),
        alphaMap: kit.texture(fade.c),
        transparent: true,
        depthWrite: false,
        roughness: 0.9,
      }),
    ),
  );
  floor.position.y = -0.76;
  floor.receiveShadow = true;
  scene.add(floor);

  let size: TableSize = WIDE_TABLE;
  let built: { group: Group } | null = null;
  const boardX = (b: number) => (b - 2) * CARD.w * 1.14;
  const potAt = () => new Vector3(0, 0, -CARD.h * 1.15);
  const deckAt = () => new Vector3(0, CARD.t, -size.rz * 0.6);
  /** A spot at place `p`, `out` of the way to the felt's edge and `side` to its player's right, and the way it faces them. */
  function seatSpot(p: number, out: number, side = 0) {
    const at = around(size, p, count.value, out);
    const yaw = Math.PI / 2 - at.a;
    return { pos: new Vector3(at.x + Math.cos(yaw) * side, 0, at.z - Math.sin(yaw) * side), yaw };
  }

  /** The felt: a lit cloth, the betting line, the board's five places and the house's name, printed in brass. */
  function paintFelt(g: CanvasRenderingContext2D) {
    const { width: w, height: h } = g.canvas;
    const cloth = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) / 2);
    cloth.addColorStop(0, cssValue('--casino-felt'));
    cloth.addColorStop(1, cssValue('--casino-felt-deep'));
    g.fillStyle = cloth;
    g.fillRect(0, 0, w, h);
    const px = (x: number) => ((x + size.rx) / (2 * size.rx)) * w;
    const pz = (z: number) => ((z + size.rz) / (2 * size.rz)) * h;
    const brass = cssValue('--casino-brass');
    g.strokeStyle = brass;
    g.globalAlpha = 0.3;
    g.lineWidth = w * 0.003;
    g.beginPath();
    g.ellipse(w / 2, h / 2, (w / 2) * 0.64, (h / 2) * 0.64, 0, 0, 2 * Math.PI);
    g.stroke();
    for (let b = 0; b < 5; b++) {
      g.beginPath();
      g.roundRect(
        px(boardX(b) - CARD.w / 2),
        pz(-CARD.h / 2),
        (CARD.w / (2 * size.rx)) * w,
        (CARD.h / (2 * size.rz)) * h,
        w * 0.006,
      );
      g.stroke();
    }
    g.globalAlpha = 0.22;
    g.fillStyle = brass;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = `700 ${Math.round(w * 0.045)}px "JetBrains Mono", ui-monospace, monospace`;
    g.fillText('S☉LUCKY', w / 2, pz(CARD.h * 2));
    g.globalAlpha = 1;
  }

  function build() {
    if (built) {
      scene.remove(built.group);
      built.group.traverse((part) => part instanceof Mesh && part.geometry.dispose());
    }
    built = kit.table(size, count.value, paintFelt);
    scene.add(built.group);
  }

  // The dealer's button, and the ring before the seat whose move it is.
  const puck = paintCanvas(128, 128);
  puck.g.fillStyle = cssValue('--casino-ivory');
  puck.g.fillRect(0, 0, 128, 128);
  puck.g.fillStyle = cssValue('--casino-black');
  puck.g.font = `800 72px "JetBrains Mono", ui-monospace, monospace`;
  puck.g.textAlign = 'center';
  puck.g.textBaseline = 'middle';
  puck.g.fillText('D', 64, 68);
  const ivory = kit.own(new MeshStandardMaterial({ color: sceneColor('--casino-ivory'), roughness: 0.4 }));
  const button = new Mesh(kit.own(new CylinderGeometry(0.032, 0.032, 0.01, 32)), [
    ivory,
    kit.own(new MeshStandardMaterial({ map: kit.texture(puck.c), roughness: 0.4 })),
    ivory,
  ]);
  button.castShadow = true;
  scene.add(button);
  const ring = new Mesh(
    kit.own(new RingGeometry(0.15, 0.17, 64).rotateX(-Math.PI / 2)),
    kit.own(new MeshBasicMaterial({ color: sceneColor('--ui-primary'), transparent: true, opacity: 0.85 })),
  );
  ring.position.y = 0.002;
  scene.add(ring);
  const buttonTo = new Vector3();

  /** A card on the table: where it is and where it goes, which way it faces, and whether it is turned up. */
  interface Card3 {
    pivot: Object3D;
    mesh: Mesh;
    code: string | null;
    at: Vector3;
    to: Vector3;
    yaw: number;
    tilt: number;
    flip: number;
    /** Seconds before it leaves the deck: cards go round the table one after another. */
    wait: number;
    leaving: boolean;
  }
  const cards = new Map<string, Card3>();
  const piles = new Map<string, Pile>();

  /** Brings the cards, the chips, the button and the ring in line with the table. */
  function sync() {
    const v = props.view;
    const seen = new Set<string>();
    function place(key: string, code: string | null, pos: Vector3, yaw: number, tilt: number, wait: number) {
      seen.add(key);
      let card = cards.get(key);
      if (!card) {
        const mesh = kit.card(code);
        const pivot = new Object3D();
        pivot.rotation.order = 'YXZ';
        pivot.add(mesh);
        const at = deckAt();
        pivot.position.copy(at);
        scene.add(pivot);
        card = {
          pivot,
          mesh,
          code,
          at,
          to: at.clone(),
          yaw: 0,
          tilt: 0,
          flip: 0,
          wait: reduce ? 0 : wait,
          leaving: false,
        };
        cards.set(key, card);
      }
      if (card.code !== code) {
        card.mesh.material = kit.cardMaterials(code);
        card.code = code;
      }
      card.to.copy(pos);
      card.yaw = yaw;
      card.tilt = tilt;
      // A known card lies face up: turned over about its short side.
      card.flip = code ? Math.PI : 0;
    }

    v.seats.forEach((seat, i) => {
      if (!seat) return;
      const p = placeOf(i);
      const yours = i === v.you;
      seat.cards.forEach((code, c) => {
        const { pos, yaw } = seatSpot(p, yours ? 0.68 : 0.74, (c - 0.5) * CARD.w * 1.06);
        pos.y = CARD.t / 2 + c * 0.002 + (yours ? 0.04 : 0) + (code && best.value.has(code) ? 0.03 : 0);
        place(`${v.hand}:${i}:${c}`, code, pos, yaw, yours ? 0.55 : 0, (p * 2 + c) * 0.07);
      });
    });
    v.board.forEach((code, b) => {
      const lift = code && best.value.has(code) ? 0.03 : 0;
      place(`${v.hand}:b${b}`, code, new Vector3(boardX(b), CARD.t / 2 + lift, 0), 0, 0, (b < 3 ? b : 0) * 0.14);
    });
    // Folded and finished hands go back to the deck.
    for (const [key, card] of cards)
      if (!seen.has(key) && !card.leaving) {
        card.leaving = true;
        card.wait = 0;
        card.to = deckAt();
      }

    const held = new Set<string>();
    function want(key: string, chips: number, to: Vector3, from?: Vector3) {
      held.add(key);
      const pile = piles.get(key);
      if (!pile) piles.set(key, { chips: kit.pileOf(chips), at: (from ?? to).clone(), to, scale: 1, gone: false });
      else Object.assign(pile, { chips: kit.pileOf(chips), to, scale: 1, gone: false });
    }
    const stackAt = (i: number) => seatSpot(placeOf(i), 0.8, CARD.w * 1.9).pos;
    let bets = 0;
    v.seats.forEach((seat, i) => {
      if (!seat) return;
      bets += seat.bet;
      if (seat.stack > 0) want(`s${i}`, seat.stack, stackAt(i));
      if (seat.bet > 0) want(`b${i}`, seat.bet, seatSpot(placeOf(i), 0.5).pos, stackAt(i));
    });
    if (v.pot - bets > 0) want('pot', v.pot - bets, potAt());
    // A bet that is gone went into the pot; a pot that is gone went to the hand's winner.
    for (const [key, pile] of piles) {
      if (held.has(key) || pile.gone) continue;
      pile.gone = true;
      const win = v.last?.wins[0];
      if (key.startsWith('b')) pile.to = potAt();
      else if (key === 'pot' && win) pile.to = stackAt(win.seat);
    }

    button.visible = v.status !== 'open';
    buttonTo.copy(seatSpot(placeOf(v.button), 0.6, -CARD.w * 1.6).pos).setY(0.005);
    ring.visible = v.turn !== null;
    if (v.turn !== null) ring.position.copy(seatSpot(placeOf(v.turn), 0.74).pos).setY(0.002);
    queue();
  }

  /** The shortest turn from angle `a` to `b`. */
  const turn = (a: number, b: number) =>
    ((((b - a + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) - Math.PI;

  /** Moves everything a step towards where it goes; true while anything still moves. */
  function step(dt: number): boolean {
    const k = reduce ? 1 : 1 - Math.exp(-dt * 9);
    let moving = false;
    for (const [key, card] of cards) {
      if (card.wait > 0) {
        card.wait -= dt;
        moving = true;
        continue;
      }
      card.at.lerp(card.to, k);
      const far = Math.hypot(card.to.x - card.at.x, card.to.z - card.at.z);
      if (card.leaving && far < 0.02) {
        scene.remove(card.pivot);
        cards.delete(key);
        continue;
      }
      // In flight a card rises a little, more the further it has to go.
      card.pivot.position.set(card.at.x, card.at.y + far * 0.35, card.at.z);
      const yaw = turn(card.pivot.rotation.y, card.yaw);
      card.pivot.rotation.y += yaw * k;
      card.pivot.rotation.x += (card.tilt - card.pivot.rotation.x) * k;
      const flip = card.flip - card.mesh.rotation.x;
      card.mesh.rotation.x += flip * k;
      if (far > 1e-3 || Math.abs(card.to.y - card.at.y) > 1e-4 || Math.abs(yaw) + Math.abs(flip) > 1e-3) moving = true;
    }
    for (const [key, pile] of piles) {
      pile.at.lerp(pile.to, k);
      const far = pile.at.distanceTo(pile.to);
      if (pile.gone && far < 0.01) pile.scale = reduce ? 0 : Math.max(0, pile.scale - dt * 5);
      if (pile.gone && pile.scale <= 0) {
        piles.delete(key);
        continue;
      }
      if (far > 1e-3 || pile.gone) moving = true;
    }
    kit.stackPiles(piles.values());
    button.position.lerp(buttonTo, k);
    if (button.position.distanceTo(buttonTo) > 1e-3) moving = true;
    return moving;
  }

  const px = { w: 0, h: 0 };
  /** Where the pointer leans the view, from -1 to 1, and where it is now. */
  const aim = { x: 0, to: 0 };
  function aimCamera() {
    const tall = size === TALL_TABLE;
    const lift = tall ? 1.02 : 0.84;
    const vf = (camera.fov * Math.PI) / 360;
    const hf = Math.atan(Math.tan(vf) * camera.aspect);
    // The felt and the plates round it, all in the frame.
    const x = size.rx + 0.42;
    const z = size.rz + 0.4;
    const d = Math.max(x / Math.tan(hf), (z * Math.sin(lift)) / Math.tan(vf) + z * Math.cos(lift)) * 1.04;
    const yaw = aim.x * 0.1;
    camera.position.set(Math.sin(yaw) * Math.cos(lift) * d, Math.sin(lift) * d, Math.cos(yaw) * Math.cos(lift) * d);
    camera.lookAt(0, -0.08, 0.06);
  }

  const point = new Vector3();
  /** Sets an overlay element over a point of the table. */
  function pin(target: HTMLElement | null, x: number, y: number, z: number) {
    if (!target) return;
    point.set(x, y, z).project(camera);
    // Kept whole inside the table's frame: a seat at the edge of a narrow screen.
    const [halfW, halfH] = [target.offsetWidth / 2 + 4, target.offsetHeight / 2 + 4];
    const left = Math.min(Math.max(((point.x + 1) / 2) * px.w, halfW), px.w - halfW);
    const top = Math.min(Math.max(((1 - point.y) / 2) * px.h, halfH), px.h - halfH);
    target.style.transform = `translate(${left}px, ${top}px) translate(-50%, -50%)`;
  }

  function relayout() {
    const w = element!.clientWidth;
    const h = element!.clientHeight;
    if (!w || !h) return;
    px.w = w;
    px.h = h;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const next = w / h < 0.95 ? TALL_TABLE : WIDE_TABLE;
    if (next !== size || !built) {
      size = next;
      build();
      sync();
    }
    queue();
  }

  let last = 0;
  function draw(now: number) {
    frame = 0;
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 1 / 60;
    last = now;
    aim.x += (aim.to - aim.x) * (reduce ? 1 : 1 - Math.exp(-dt * 4));
    const moving = step(dt) || Math.abs(aim.to - aim.x) > 1e-3;
    aimCamera();
    props.view.seats.forEach((_, i) => {
      const at = around(size, placeOf(i), count.value, 1.24);
      pin(spots[i] ?? null, at.x, 0.1, at.z);
    });
    const you = props.view.you;
    if (you !== null) {
      const at = around(size, 0, count.value, 1.24);
      pin(mine.value, at.x, 0.1, at.z);
    }
    // The pot and the news, just in front of the board.
    pin(middle.value, 0, 0, CARD.h * 1.9);
    renderer.render(scene, camera);
    if (moving && !document.hidden) queue();
    else last = 0;
  }
  function queue() {
    frame ||= requestAnimationFrame(draw);
  }

  function onMove(event: PointerEvent) {
    if (reduce || event.pointerType !== 'mouse') return;
    const box = element!.getBoundingClientRect();
    aim.to = ((event.clientX - box.left) / box.width) * 2 - 1;
    queue();
  }
  function onLeave() {
    aim.to = 0;
    queue();
  }
  element.addEventListener('pointermove', onMove);
  element.addEventListener('pointerleave', onLeave);
  const resize = new ResizeObserver(relayout);
  resize.observe(element);
  document.addEventListener('visibilitychange', queue);
  // A lost context comes back empty: three uploads the rest again, the room's light is drawn anew.
  const onRestored = () => (kit.surround(), queue());
  canvas.addEventListener('webglcontextrestored', onRestored);
  const stop = watch(() => props.view, sync);
  const stopChips = watch(chipTheme, (theme) => (kit.paintChips(theme), queue()), { immediate: true });
  relayout();

  dispose = () => {
    stop();
    stopChips();
    resize.disconnect();
    element.removeEventListener('pointermove', onMove);
    element.removeEventListener('pointerleave', onLeave);
    document.removeEventListener('visibilitychange', queue);
    canvas.removeEventListener('webglcontextrestored', onRestored);
    built?.group.traverse((part) => part instanceof Mesh && part.geometry.dispose());
    kit.dispose();
    renderer.dispose();
    canvas.remove();
  };
});

onBeforeUnmount(() => {
  cancelAnimationFrame(frame);
  dispose();
});
</script>

<template>
  <div ref="root" class="relative overflow-hidden select-none" dir="ltr">
    <div ref="host" class="absolute inset-0" />
    <!-- What the scene cannot say: the players and the pot, over their places (the glass table says it all to screen readers). -->
    <div class="pointer-events-none absolute inset-0" aria-hidden="true">
      <div
        v-for="(seat, i) in view.seats"
        :key="i"
        :ref="(el) => (spots[i] = el as HTMLElement | null)"
        class="spot absolute top-0 left-0 flex flex-col items-center"
        :class="{ won: wins.has(i), out: seat && (seat.folded || (seat.stack === 0 && !seat.cards.length)) }"
      >
        <template v-if="seat">
          <span v-if="wins.has(i)" :key="view.hand" class="gain readout text-sm text-success">
            +{{ formatNumber(wins.get(i)!.amount) }}
          </span>
          <PokerPlate :seat="seat" :you="i === view.you" :turn="view.turn === i" :clock="clock" :compact="count > 6" />
        </template>
        <UButton
          v-else-if="canSit"
          :label="t('poker.sit')"
          icon="i-lucide-plus"
          size="xs"
          tabindex="-1"
          class="pointer-events-auto"
          @click="emit('sit', i)"
        />
      </div>
      <div ref="mine" class="absolute top-0 left-0"><LotteryBurst ref="burst" /></div>
      <div ref="middle" class="absolute top-0 left-0 flex flex-col items-center gap-1.5 text-center">
        <span v-if="view.pot" class="pill kicker text-[0.65rem]">
          {{ t('poker.pot') }}
          <span class="readout ms-1 text-sm tabular-nums">{{ formatNumber(Math.round(pot)) }}</span>
        </span>
        <p class="pill max-w-64 text-xs text-balance sm:text-sm">{{ status }}</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.spot {
  gap: 0.25rem;
  transition: opacity 0.3s;
}

.spot.out {
  opacity: 0.5;
}

.spot.won :deep(.plate) {
  animation: won 1.2s var(--ease-spring);
}

@keyframes won {
  30% {
    transform: scale(1.12);
  }
}

/* What is happening, on the felt: ivory on a dark glass, as the glass table writes it. */
.pill {
  padding: 0.15rem 0.65rem;
  border-radius: calc(var(--ui-radius) * 2);
  background: oklch(0% 0 0 / 0.4);
  color: var(--casino-ivory);
}

/* A pot on its way to the winner. */
.gain {
  text-shadow: 0 1px 2px oklch(0% 0 0 / 0.6);
  animation: gain 2.6s ease-out forwards;
}

@keyframes gain {
  0% {
    opacity: 0;
    transform: translateY(1rem) scale(0.7);
  }
  25% {
    opacity: 1;
    transform: none;
  }
  80% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    transform: translateY(-1rem);
  }
}

@media (prefers-reduced-motion: reduce) {
  .spot.won :deep(.plate),
  .gain {
    animation: none;
  }
}
</style>
