<script setup lang="ts">
import { kindOf, Piece, seatOf } from '@solucky/client';
import {
  AmbientLight,
  BoxGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  Group,
  LatheGeometry,
  Mesh,
  MeshStandardMaterial,
  PCFSoftShadowMap,
  PerspectiveCamera,
  Raycaster,
  Scene,
  Vector2,
  WebGLRenderer,
} from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

/**
 * The Queens board in 3D: a lit board seen from `seat`'s side, its pieces
 * turned on a lathe in code, a camera the player can turn. A click on a
 * square or a piece picks that square; the squares a picked piece may go to
 * carry a dot. It only draws: the page keeps the match, and the same board
 * stands under it as buttons (`QueensGrid`) for keyboards and screen
 * readers. Without WebGL it says so (`unsupported`) and the page shows the
 * flat board. Pieces glide to their square, unless the player asked for
 * less motion.
 */
const props = defineProps<{
  board: ArrayLike<number>;
  seat: number;
  selected: number | null;
  targets: readonly number[];
  last: readonly number[];
}>();
const emit = defineEmits<{ pick: [square: number]; unsupported: [] }>();

const host = useTemplateRef<HTMLElement>('host');
const colorMode = useColorMode();

/** A square's place on the board: seat 0's back rank nearest to +z. */
const placeOf = (square: number) => ({ x: (square % 8) - 3.5, z: 3.5 - Math.floor(square / 8) });

/** A theme colour (a CSS variable, in oklch) as the renderer wants it: painted on a canvas and read back. */
function themeColor(variable: string): Color {
  const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
  context.fillStyle = getComputedStyle(document.documentElement).getPropertyValue(variable).trim() || '#888';
  context.fillRect(0, 0, 1, 1);
  const [r, g, b] = context.getImageData(0, 0, 1, 1).data;
  return new Color().setRGB(r! / 255, g! / 255, b! / 255, 'srgb');
}

/** Each piece's outline, from its foot to its top, as [radius, height]: turned around its axis. */
const FOOT: [number, number][] = [
  [0, 0],
  [0.32, 0],
  [0.32, 0.06],
  [0.22, 0.12],
];
const OUTLINES: Record<number, [number, number][]> = {
  [Piece.Pawn]: [
    ...FOOT,
    [0.12, 0.3],
    [0.1, 0.42],
    [0.17, 0.46],
    [0.1, 0.5],
    [0.16, 0.6],
    [0.15, 0.68],
    [0.08, 0.75],
    [0, 0.77],
  ],
  [Piece.Rook]: [...FOOT, [0.16, 0.3], [0.14, 0.62], [0.21, 0.66], [0.21, 0.86], [0.14, 0.86], [0.14, 0.78], [0, 0.78]],
  [Piece.Bishop]: [
    ...FOOT,
    [0.12, 0.34],
    [0.09, 0.6],
    [0.16, 0.64],
    [0.09, 0.68],
    [0.15, 0.8],
    [0.12, 0.92],
    [0.04, 1.0],
    [0.06, 1.04],
    [0, 1.08],
  ],
  [Piece.Knight]: [...FOOT, [0.16, 0.26], [0.18, 0.36], [0, 0.36]],
  [Piece.Queen]: [
    ...FOOT,
    [0.13, 0.36],
    [0.09, 0.78],
    [0.17, 0.82],
    [0.1, 0.86],
    [0.2, 1.06],
    [0.14, 1.04],
    [0.06, 1.1],
    [0.07, 1.16],
    [0, 1.18],
  ],
  [Piece.King]: [...FOOT, [0.14, 0.36], [0.1, 0.82], [0.19, 0.86], [0.11, 0.9], [0.2, 1.1], [0.14, 1.14], [0, 1.14]],
};

let dispose = () => {};

onMounted(() => {
  const element = host.value!;
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ antialias: true, alpha: true });
  } catch {
    emit('unsupported');
    return;
  }
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  element.append(renderer.domElement);
  renderer.domElement.setAttribute('aria-hidden', 'true');

  const scene = new Scene();
  const camera = new PerspectiveCamera(34, 1, 0.1, 60);
  camera.position.set(0, 11, props.seat === 1 ? -10.5 : 10.5);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enablePan = false;
  controls.minDistance = 8;
  controls.maxDistance = 18;
  controls.maxPolarAngle = Math.PI / 2.3;
  controls.target.set(0, 0, 0);
  controls.update();

  scene.add(new AmbientLight(0xffffff, 1.1));
  const sun = new DirectionalLight(0xffffff, 2.2);
  sun.position.set(-4, 10, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6 });
  scene.add(sun);

  const materials = {
    light: new MeshStandardMaterial({ roughness: 0.6 }),
    dark: new MeshStandardMaterial({ roughness: 0.6 }),
    moved: new MeshStandardMaterial({ roughness: 0.6 }),
    frame: new MeshStandardMaterial({ roughness: 0.8 }),
    seats: [
      new MeshStandardMaterial({ roughness: 0.35 }),
      new MeshStandardMaterial({ roughness: 0.3, metalness: 0.5 }),
    ],
    dot: new MeshStandardMaterial({ roughness: 0.4 }),
  };
  function paint() {
    materials.light.color = themeColor('--casino-ivory');
    materials.dark.color = themeColor('--casino-felt');
    materials.moved.color = themeColor('--casino-brass-deep');
    materials.frame.color = themeColor('--casino-wood-deep');
    materials.seats[0]!.color = themeColor('--casino-ivory');
    materials.seats[1]!.color = themeColor('--casino-brass');
    materials.dot.color = themeColor('--ui-primary');
  }
  paint();

  const frame = new Mesh(new BoxGeometry(8.7, 0.3, 8.7), materials.frame);
  frame.position.y = -0.2;
  frame.receiveShadow = true;
  scene.add(frame);
  const tile = new BoxGeometry(1, 0.1, 1);
  const tiles = Array.from({ length: 64 }, (_, square) => {
    const mesh = new Mesh(tile, materials.light);
    const { x, z } = placeOf(square);
    mesh.position.set(x, 0, z);
    mesh.receiveShadow = true;
    mesh.userData.square = square;
    scene.add(mesh);
    return mesh;
  });

  const shapes = new Map<number, LatheGeometry>();
  const shapeOf = (kind: number) =>
    shapes.get(kind) ??
    shapes
      .set(
        kind,
        new LatheGeometry(
          OUTLINES[kind]!.map(([r, h]) => new Vector2(r, h)),
          28,
        ),
      )
      .get(kind)!;
  const head = new BoxGeometry(0.16, 0.46, 0.3);
  const snout = new BoxGeometry(0.15, 0.16, 0.26);
  const bar = new BoxGeometry(0.06, 0.24, 0.06);
  const dotShape = new CylinderGeometry(0.16, 0.16, 0.03, 24);

  function build(kind: number, seat: number): Group {
    const group = new Group();
    const material = materials.seats[seat]!;
    const parts: Mesh[] = [new Mesh(shapeOf(kind), material)];
    if (kind === Piece.Knight) {
      // A horse's head on its foot, looking at the other side.
      const neck = new Mesh(head, material);
      neck.position.set(0, 0.56, 0.02);
      neck.rotation.x = -0.3;
      const nose = new Mesh(snout, material);
      nose.position.set(0, 0.7, -0.2);
      parts.push(neck, nose);
    } else if (kind === Piece.King) {
      const up = new Mesh(bar, material);
      up.position.y = 1.26;
      const across = new Mesh(bar, material);
      across.position.y = 1.28;
      across.rotation.z = Math.PI / 2;
      across.scale.y = 0.8;
      parts.push(up, across);
    }
    for (const part of parts) part.castShadow = true;
    group.add(...parts);
    if (seat === 1) group.rotation.y = Math.PI;
    return group;
  }

  let pieces: Group[] = [];
  let dots: Mesh[] = [];
  let glide: { piece: Group; from: { x: number; z: number }; to: { x: number; z: number }; start: number } | null =
    null;
  let frameId = 0;

  function draw() {
    frameId = 0;
    if (glide) {
      const progress = Math.min(1, (performance.now() - glide.start) / 240);
      const eased = 1 - (1 - progress) ** 3;
      glide.piece.position.x = glide.from.x + (glide.to.x - glide.from.x) * eased;
      glide.piece.position.z = glide.from.z + (glide.to.z - glide.from.z) * eased;
      if (progress === 1) glide = null;
      else queue();
    }
    renderer.render(scene, camera);
  }
  function queue() {
    frameId ||= requestAnimationFrame(draw);
  }

  let shown: number[] = [];
  function sync() {
    const board = Array.from(props.board);
    const moved = props.last.length === 2 && shown.length === 64 && shown[props.last[1]!] !== board[props.last[1]!];
    scene.remove(...pieces, ...dots);
    pieces = [];
    dots = [];
    glide = null;
    board.forEach((piece, square) => {
      tiles[square]!.material = props.last.includes(square)
        ? materials.moved
        : (Math.floor(square / 8) + (square % 8)) % 2 === 0
          ? materials.dark
          : materials.light;
      if (kindOf(piece) === Piece.Empty) return;
      const group = build(kindOf(piece), seatOf(piece));
      const { x, z } = placeOf(square);
      group.position.set(x, square === props.selected ? 0.3 : 0.05, z);
      group.userData.square = square;
      for (const part of group.children) part.userData.square = square;
      if (moved && !still && square === props.last[1]) {
        glide = { piece: group, from: placeOf(props.last[0]!), to: { x, z }, start: performance.now() };
        group.position.x = glide.from.x;
        group.position.z = glide.from.z;
      }
      pieces.push(group);
    });
    for (const square of props.targets) {
      const dot = new Mesh(dotShape, materials.dot);
      const { x, z } = placeOf(square);
      dot.position.set(x, kindOf(board[square]!) === Piece.Empty ? 0.07 : 1.45, z);
      dot.userData.square = square;
      dots.push(dot);
    }
    if (pieces.length) scene.add(...pieces);
    if (dots.length) scene.add(...dots);
    shown = board;
    queue();
  }

  // A click picks; a drag turns the camera.
  const ray = new Raycaster();
  let down: { x: number; y: number } | null = null;
  const onDown = (event: PointerEvent) => (down = { x: event.clientX, y: event.clientY });
  const onUp = (event: PointerEvent) => {
    if (!down || Math.hypot(event.clientX - down.x, event.clientY - down.y) > 6) return;
    const box = renderer.domElement.getBoundingClientRect();
    ray.setFromCamera(
      new Vector2(((event.clientX - box.left) / box.width) * 2 - 1, -((event.clientY - box.top) / box.height) * 2 + 1),
      camera,
    );
    const hit = ray.intersectObjects([...pieces, ...tiles, ...dots], true)[0];
    if (hit) emit('pick', hit.object.userData.square as number);
  };
  renderer.domElement.addEventListener('pointerdown', onDown);
  renderer.domElement.addEventListener('pointerup', onUp);
  controls.addEventListener('change', queue);

  const resize = new ResizeObserver(() => {
    const size = element.clientWidth;
    // The stylesheet sizes the canvas (it fills its square): a size set here would outlive a narrower layout.
    renderer.setSize(size, size, false);
    queue();
  });
  resize.observe(element);

  const stop = [
    watch(() => [props.board, props.selected, props.targets, props.last], sync, { immediate: true }),
    watch(
      () => props.seat,
      (seat) => {
        camera.position.set(0, 11, seat === 1 ? -10.5 : 10.5);
        controls.update();
      },
    ),
    // The theme's colours change with the mode, once its class is on the page.
    watch(
      () => colorMode.value,
      () => requestAnimationFrame(() => (paint(), queue())),
    ),
  ];

  dispose = () => {
    for (const end of stop) end();
    cancelAnimationFrame(frameId);
    resize.disconnect();
    controls.dispose();
    renderer.domElement.removeEventListener('pointerdown', onDown);
    renderer.domElement.removeEventListener('pointerup', onUp);
    for (const shape of [tile, head, snout, bar, dotShape, frame.geometry, ...shapes.values()]) shape.dispose();
    for (const material of [
      materials.light,
      materials.dark,
      materials.moved,
      materials.frame,
      materials.dot,
      ...materials.seats,
    ])
      material.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  };
});

onBeforeUnmount(() => dispose());
</script>

<template>
  <div ref="host" class="board aspect-square w-full touch-none overflow-hidden rounded-2xl shadow-(--neu-in)" />
</template>

<style scoped>
.board :deep(canvas) {
  display: block;
  width: 100%;
  height: 100%;
  cursor: grab;
}
</style>
