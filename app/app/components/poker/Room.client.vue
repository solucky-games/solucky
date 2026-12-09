<script setup lang="ts">
import {
  AdditiveBlending,
  CapsuleGeometry,
  ConeGeometry,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  Fog,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  Raycaster,
  Scene,
  SphereGeometry,
  TorusGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';

import { isHouse, type PokerSummary } from '~/utils/poker';
import { around, CARD, type Pile, paintCanvas, sceneColor, sceneKit, WIDE_TABLE } from '~/utils/three';

/**
 * Poker's card room in 3D: the tables open now (usePoker's list), each a
 * table under its lamp with a player in each taken chair, cards dealt and
 * the chips sold in the middle while it plays. The lamp's colour is its
 * state: open, late entry, playing. The house's table, where S☉Lucky's own
 * player waits, stands in front with the sun turning over it. Over each
 * table, its terms; a table under the pointer rises, and a click or a tap
 * opens it (`pick`).
 *
 * The room drifts slowly (still under reduced motion) and only draws while
 * it is on screen. Its canvas is a picture: the list beside it is how the
 * keyboard and screen readers pick a table. Without WebGL it says so
 * (`unsupported`).
 */
const props = defineProps<{ tables: readonly PokerSummary[] | null }>();
const emit = defineEmits<{ pick: [table: string]; unsupported: [] }>();
const { t } = useI18n();
const chipsText = useChipsText();
const colorMode = useColorMode();
/** The cashier's room the theme is, whose chips the table's are. */
const { chips: chipTheme } = useTheme();

/** Where the tables stand, the house's (or the busiest) in front, then row after row behind it. */
const SLOTS: [number, number][] = [
  [0, 0],
  [-3.4, -2],
  [3.4, -2],
  [0, -4.2],
  [-6.6, -4.2],
  [6.6, -4.2],
  [-3.4, -6.4],
  [3.4, -6.4],
  [0, -8.6],
];
const SCALE = 0.82;

const selling = (table: PokerSummary) => table.status === 'open' || (table.status === 'playing' && !!table.lateMs);
/** The house's open table first, then as the list sorts them: selling, playing, over; fuller first. */
const shown = computed(() => {
  const rank = (table: PokerSummary) =>
    isHouse(table.creator) && table.status === 'open' ? -1 : table.status === 'over' ? 2 : selling(table) ? 0 : 1;
  return [...(props.tables ?? [])].sort((a, b) => rank(a) - rank(b) || b.players - a.players).slice(0, SLOTS.length);
});
const tone = (table: PokerSummary) =>
  table.status === 'over'
    ? { label: t('poker.lobby.statusOver'), color: 'neutral' as const, css: '--ui-text-dimmed' }
    : table.status === 'open'
      ? { label: t('poker.lobby.statusOpen'), color: 'success' as const, css: '--ui-success' }
      : table.lateMs
        ? { label: t('poker.lobby.statusLate'), color: 'warning' as const, css: '--ui-warning' }
        : { label: t('poker.lobby.statusPlaying'), color: 'primary' as const, css: '--ui-primary' };
const buyIn = (table: PokerSummary) =>
  table.terms.minBuy === table.terms.maxBuy
    ? t('poker.lobby.buyInOne', { min: chipsText(table.terms.minBuy) })
    : t('poker.lobby.buyIn', { min: chipsText(table.terms.minBuy), max: chipsText(table.terms.maxBuy) });

const root = useTemplateRef<HTMLElement>('root');
const host = useTemplateRef<HTMLElement>('host');
const labels = new Map<string, HTMLElement>();
const hovered = ref<string | null>(null);

let frame = 0;
let dispose = () => {};

onMounted(async () => {
  await nextTick();
  const element = root.value;
  if (!element || !host.value) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wide = matchMedia('(min-width: 64rem)');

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
  const kit = sceneKit(renderer, scene, 0.6);
  const camera = new PerspectiveCamera(36, 1, 0.1, 80);
  // The far tables fade into the page.
  scene.fog = new Fog(sceneColor('--ui-bg'), 12, 30);

  const sun = new DirectionalLight(0xfff0d8, 1.8);
  sun.position.set(3, 9, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 30 });
  sun.shadow.bias = -0.0005;
  sun.shadow.radius = 4;
  scene.add(sun, sun.target);

  // The floor: the room's dark wood, fading into the page at its edges.
  const fade = paintCanvas(256, 256);
  const ramp = fade.g.createRadialGradient(128, 128, 0, 128, 128, 128);
  ramp.addColorStop(0.35, '#fff');
  ramp.addColorStop(1, '#000');
  fade.g.fillStyle = ramp;
  fade.g.fillRect(0, 0, 256, 256);
  const floor = new Mesh(
    kit.own(new PlaneGeometry(34, 26).rotateX(-Math.PI / 2)),
    kit.own(
      new MeshStandardMaterial({
        color: sceneColor('--casino-wood-deep'),
        alphaMap: kit.texture(fade.c),
        transparent: true,
        depthWrite: false,
        roughness: 0.85,
      }),
    ),
  );
  floor.position.set(0, -0.76 * SCALE, -4);
  floor.receiveShadow = true;
  scene.add(floor);

  // What the room's tables share: their players, their lamps, the house's sun.
  const body = kit.own(new CapsuleGeometry(0.15, 0.3, 6, 16));
  const head = kit.own(new SphereGeometry(0.12, 24, 16));
  const guest = kit.own(
    new MeshPhysicalMaterial({ color: sceneColor('--casino-black'), roughness: 0.4, clearcoat: 0.6 }),
  );
  const gold = kit.own(
    new MeshPhysicalMaterial({ color: sceneColor('--casino-brass'), metalness: 0.9, roughness: 0.25 }),
  );
  const shade = kit.own(new CylinderGeometry(0.16, 0.5, 0.3, 32, 1, true));
  const cord = kit.own(new CylinderGeometry(0.008, 0.008, 3, 6));
  const beam = kit.own(new ConeGeometry(1.25, 1.9, 40, 1, true));
  const bulb = kit.own(new CylinderGeometry(0.15, 0.15, 0.01, 24));
  const ringGeometry = kit.own(new TorusGeometry(0.34, 0.045, 16, 64));
  const dot = kit.own(new SphereGeometry(0.1, 24, 16));
  const lampMaterials = new Map<
    string,
    { shell: MeshStandardMaterial; light: MeshBasicMaterial; beam: MeshBasicMaterial }
  >();
  /** A lamp's materials in a state's colour. */
  function lampOf(css: string) {
    let found = lampMaterials.get(css);
    if (!found) {
      const color = sceneColor(css);
      found = {
        shell: kit.own(
          new MeshStandardMaterial({
            color: sceneColor('--casino-wood-deep'),
            emissive: color,
            emissiveIntensity: 0.35,
            side: DoubleSide,
          }),
        ),
        light: kit.own(new MeshBasicMaterial({ color })),
        beam: kit.own(
          new MeshBasicMaterial({
            color,
            transparent: true,
            opacity: 0.07,
            blending: AdditiveBlending,
            depthWrite: false,
          }),
        ),
      };
      lampMaterials.set(css, found);
    }
    return found;
  }

  /** A table in the room: its group, what changes on it, where it goes, and how it was last dressed. */
  interface RoomTable {
    group: Group;
    dressing: Group;
    lamp: Mesh[];
    to: Vector3;
    lift: number;
    look: string;
    piles: Pile[];
    emblem: Group | null;
  }
  const rooms = new Map<string, RoomTable>();
  const local = (x: number, z: number, table: RoomTable) =>
    new Vector3(table.to.x + x * SCALE, table.group.position.y, table.to.z + z * SCALE);

  function open(summary: PokerSummary): RoomTable {
    const { group } = kit.table(WIDE_TABLE, summary.terms.seats);
    group.scale.setScalar(SCALE);
    group.traverse((part) => (part.userData.id = summary.id));
    const dressing = new Group();
    group.add(dressing);
    const lamps = [
      new Mesh(shade, lampOf('--ui-success').shell),
      new Mesh(bulb, lampOf('--ui-success').light),
      new Mesh(beam, lampOf('--ui-success').beam),
    ];
    lamps[0]!.position.y = 2.2;
    lamps[1]!.position.y = 2.06;
    lamps[2]!.position.y = 1.1;
    const line = new Mesh(cord, guest);
    line.position.y = 3.85;
    group.add(...lamps, line);
    scene.add(group);
    return { group, dressing, lamp: lamps, to: new Vector3(), lift: 0, look: '', piles: [], emblem: null };
  }

  /** Seats the players (the house in gold at its first seat), deals while it plays, piles the chips sold. */
  function dress(room: RoomTable, summary: PokerSummary) {
    const look = JSON.stringify([summary.players, summary.status, summary.pot, !!summary.lateMs]);
    if (look === room.look) return;
    room.look = look;
    room.dressing.clear();
    const house = isHouse(summary.creator);
    const n = summary.terms.seats;
    for (let p = 0; p < Math.min(summary.players, n); p++) {
      const seat = around({ rx: WIDE_TABLE.rx + 0.42, rz: WIDE_TABLE.rz + 0.42 }, p, n, 1);
      const material = house && p === 0 ? gold : guest;
      const figure = new Group();
      const torso = new Mesh(body, material);
      torso.position.y = 0.02;
      const face = new Mesh(head, material);
      face.position.y = 0.42;
      for (const part of [torso, face]) part.castShadow = true;
      figure.add(torso, face);
      figure.position.set(seat.x, 0, seat.z);
      room.dressing.add(figure);
      if (summary.status !== 'playing') continue;
      for (const c of [0, 1]) {
        const at = around(WIDE_TABLE, p, n, 0.72);
        const card = kit.card(null);
        card.position.set(at.x + (c - 0.5) * CARD.w * 1.1, CARD.t / 2 + c * 0.002, at.z);
        card.rotation.y = Math.PI / 2 - at.a;
        room.dressing.add(card);
      }
    }
    room.piles = summary.pot
      ? [{ chips: kit.pileOf(summary.pot), at: new Vector3(), to: new Vector3(), scale: SCALE, gone: false }]
      : [];
    const { css } = tone(summary);
    const lamp = lampOf(css);
    room.lamp[0]!.material = lamp.shell;
    room.lamp[1]!.material = lamp.light;
    room.lamp[2]!.material = lamp.beam;
    if (house && !room.emblem) {
      const emblem = new Group();
      emblem.add(new Mesh(ringGeometry, gold), new Mesh(dot, gold));
      emblem.position.y = 1.35;
      for (const part of emblem.children) part.castShadow = true;
      room.group.add(emblem);
      room.emblem = emblem;
    }
    room.dressing.traverse((part) => (part.userData.id = summary.id));
  }

  /** The tables on screen, each in its slot. */
  function sync() {
    const ids = new Set<string>();
    shown.value.forEach((summary, i) => {
      ids.add(summary.id);
      let room = rooms.get(summary.id);
      if (!room) {
        room = open(summary);
        const [x, z] = SLOTS[i]!;
        room.group.position.set(x, -0.6, z);
        rooms.set(summary.id, room);
      }
      const [x, z] = SLOTS[i]!;
      room.to.set(x, 0, z);
      dress(room, summary);
    });
    for (const [id, room] of rooms)
      if (!ids.has(id)) {
        scene.remove(room.group);
        rooms.delete(id);
      }
    frameRoom();
    queue();
  }

  const px = { w: 0, h: 0 };
  const view = { center: new Vector3(), distance: 10 };
  /** Frames the tables in use: the middle of their slots, from far enough to see them all. */
  function frameRoom() {
    const used = SLOTS.slice(0, Math.max(1, shown.value.length));
    const xs = used.map(([x]) => x);
    const zs = used.map(([, z]) => z);
    const half = { x: (Math.max(...xs) - Math.min(...xs)) / 2 + 1.8, z: (Math.max(...zs) - Math.min(...zs)) / 2 + 1.6 };
    view.center.set((Math.max(...xs) + Math.min(...xs)) / 2, 0, (Math.max(...zs) + Math.min(...zs)) / 2);
    const vf = (camera.fov * Math.PI) / 360;
    const hf = Math.atan(Math.tan(vf) * camera.aspect);
    view.distance = Math.max(half.x / Math.tan(hf), (half.z * 0.75 + 1.2) / Math.tan(vf)) + half.z * 0.5;
    const fog = scene.fog as Fog;
    fog.near = view.distance * 0.95;
    fog.far = view.distance * 2.4;
  }

  const aim = { x: 0, to: 0 };
  let clock = 0;
  function placeCamera() {
    const yaw = (reduce ? 0 : Math.sin(clock * 0.07) * 0.1) + aim.x * 0.06;
    const lift = 0.56;
    const d = view.distance;
    camera.position.set(
      view.center.x + Math.sin(yaw) * Math.cos(lift) * d,
      Math.sin(lift) * d,
      view.center.z + Math.cos(yaw) * Math.cos(lift) * d,
    );
    camera.lookAt(view.center.x, 0.2, view.center.z);
  }

  const point = new Vector3();
  function step(dt: number) {
    const k = reduce ? 1 : 1 - Math.exp(-dt * 5);
    const piles: Pile[] = [];
    for (const [id, room] of rooms) {
      room.lift += ((hovered.value === id ? 0.1 : 0) - room.lift) * k;
      room.group.position.lerp(point.set(room.to.x, room.lift, room.to.z), k);
      if (room.emblem && !reduce) room.emblem.rotation.y += dt * 0.8;
      for (const pile of room.piles) {
        pile.at.copy(local(0, 0, room));
        pile.at.y = room.group.position.y;
        piles.push(pile);
      }
    }
    kit.stackPiles(piles);
  }

  function pin() {
    for (const [id, room] of rooms) {
      const label = labels.get(id);
      if (!label) continue;
      point.set(room.group.position.x, room.group.position.y + 2.05, room.group.position.z).project(camera);
      label.style.transform = `translate(${((point.x + 1) / 2) * px.w}px, ${((1 - point.y) / 2) * px.h}px) translate(-50%, -100%)`;
      label.style.visibility = point.z < 1 ? 'visible' : 'hidden';
    }
  }

  function relayout() {
    const w = element!.clientWidth;
    const h = element!.clientHeight;
    if (!w || !h) return;
    px.w = w;
    px.h = h;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(w, h, false);
    // On a wide screen the title stands over the top and the list at the end: the room is framed in
    // the box they leave, and the canvas shows the box and what lies round it.
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const rtl = getComputedStyle(element!.parentElement ?? element!).direction === 'rtl';
    const [list, title] = [24 * rem, Math.min(h * 0.6, Math.max(h * 0.4, 22 * rem))];
    const box = wide.matches
      ? { x: rtl ? list : 0, y: title, w: w - list, h: h - title }
      : { x: 0, y: h * 0.1, w, h: h * 0.9 };
    camera.aspect = box.w / box.h;
    camera.setViewOffset(box.w, box.h, -box.x, -box.y, w, h);
    camera.updateProjectionMatrix();
    frameRoom();
    queue();
  }

  let onScreen = true;
  let last = 0;
  const running = () => !reduce && onScreen && !document.hidden;
  function draw(now: number) {
    frame = 0;
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 1 / 60;
    last = now;
    clock += dt;
    aim.x += (aim.to - aim.x) * (reduce ? 1 : 1 - Math.exp(-dt * 3));
    step(dt);
    placeCamera();
    pin();
    renderer.render(scene, camera);
    if (running()) queue();
    else last = 0;
  }
  function queue() {
    frame ||= requestAnimationFrame(draw);
  }

  // A table under the pointer rises; a click or a tap that did not drag opens it.
  const ray = new Raycaster();
  const at = new Vector2();
  function tableAt(event: PointerEvent): string | null {
    const box = canvas.getBoundingClientRect();
    at.set(((event.clientX - box.left) / box.width) * 2 - 1, -((event.clientY - box.top) / box.height) * 2 + 1);
    ray.setFromCamera(at, camera);
    // The lamps' light and cords are not the table: the first hit that is.
    const hit = ray
      .intersectObjects(
        [...rooms.values()].map((room) => room.group),
        true,
      )
      .find((h) => h.object.userData.id);
    return (hit?.object.userData.id as string | undefined) ?? null;
  }
  let press: { x: number; y: number } | null = null;
  function onMove(event: PointerEvent) {
    if (event.pointerType === 'mouse') {
      hovered.value = tableAt(event);
      canvas.style.cursor = hovered.value ? 'pointer' : '';
      const box = element!.getBoundingClientRect();
      if (!reduce) aim.to = ((event.clientX - box.left) / box.width) * 2 - 1;
      queue();
    }
  }
  function onDown(event: PointerEvent) {
    press = { x: event.clientX, y: event.clientY };
  }
  function onUp(event: PointerEvent) {
    if (!press || Math.hypot(event.clientX - press.x, event.clientY - press.y) > 6) return;
    press = null;
    const id = tableAt(event);
    if (id) emit('pick', id);
  }
  function onLeave() {
    hovered.value = null;
    aim.to = 0;
    queue();
  }
  const listeners = [
    ['pointermove', onMove],
    ['pointerdown', onDown],
    ['pointerup', onUp],
    ['pointerleave', onLeave],
  ] as const;
  for (const [name, listener] of listeners) canvas.addEventListener(name, listener);

  const resize = new ResizeObserver(relayout);
  resize.observe(element);
  const sight = new IntersectionObserver(([entry]) => {
    onScreen = !!entry?.isIntersecting;
    queue();
  });
  sight.observe(element);
  document.addEventListener('visibilitychange', queue);
  wide.addEventListener('change', relayout);
  const onRestored = () => (kit.surround(), queue());
  canvas.addEventListener('webglcontextrestored', onRestored);
  const stops = [
    watch(shown, sync, { flush: 'post' }),
    watch(chipTheme, (theme) => (kit.paintChips(theme), queue()), { immediate: true }),
    // The page's colour, light or dark, is the room's haze.
    watch(
      () => colorMode.value,
      () => requestAnimationFrame(() => (((scene.fog as Fog).color = sceneColor('--ui-bg')), queue())),
    ),
  ];
  sync();
  relayout();

  dispose = () => {
    for (const stop of stops) stop();
    resize.disconnect();
    sight.disconnect();
    document.removeEventListener('visibilitychange', queue);
    wide.removeEventListener('change', relayout);
    canvas.removeEventListener('webglcontextrestored', onRestored);
    for (const [name, listener] of listeners) canvas.removeEventListener(name, listener);
    for (const room of rooms.values()) room.group.traverse((part) => part instanceof Mesh && part.geometry.dispose());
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
    <!-- Each table's terms over it: a picture's caption, for the pointer; the list says it to everyone. -->
    <div class="pointer-events-none absolute inset-0" aria-hidden="true">
      <button
        v-for="table in shown"
        :key="table.id"
        :ref="(el) => (el ? labels.set(table.id, el as HTMLElement) : labels.delete(table.id))"
        type="button"
        tabindex="-1"
        class="label pointer-events-auto absolute top-0 left-0 flex flex-col items-center gap-1 rounded-2xl bg-default/85 px-3 py-2 text-xs whitespace-nowrap shadow-(--neu-sm) transition-shadow"
        :class="{ 'shadow-(--neu)': hovered === table.id }"
        @pointerenter="hovered = table.id"
        @pointerleave="hovered = null"
        @click="emit('pick', table.id)"
      >
        <span class="flex items-center gap-1.5">
          <UBadge v-if="isHouse(table.creator)" :label="t('poker.house')" color="warning" variant="solid" size="sm" />
          <UBadge :label="tone(table).label" :color="tone(table).color" variant="subtle" size="sm" />
        </span>
        <span class="font-mono text-default">{{ buyIn(table) }}</span>
        <span class="flex items-center gap-1 text-muted">
          <UIcon name="i-lucide-users" class="size-3.5" />
          {{ t('poker.lobby.players', { n: table.players, seats: table.terms.seats }) }}
        </span>
      </button>
    </div>
  </div>
</template>
