<script lang="ts">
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
  type Object3D,
  PCFShadowMap,
  PerspectiveCamera,
  PMREMGenerator,
  Raycaster,
  RingGeometry,
  Scene,
  SRGBColorSpace,
  type Texture,
  TextureLoader,
  Vector2,
  WebGLRenderer,
} from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

import chessUrl from '~/assets/queens/chess.glb?url';
import type { QueensLook } from '~/composables/useQueens';
import { boardMove } from '~/utils/queens';

/**
 * The model and the marble set's maps (scripts/chess.ts writes them): kept
 * for the page's life, so the flat view and back, or a rematch, load nothing
 * twice; a load that failed is tried again next time. The model holds no
 * images: GLTFLoader would read them as `blob:` URLs, which `connect-src`
 * does not allow.
 */
const MAP_URLS = Object.fromEntries(
  Object.entries(
    import.meta.glob<string>('../../assets/queens/*.webp', { query: '?url', import: 'default', eager: true }),
  ).map(([path, url]) => [path.slice(path.lastIndexOf('/') + 1, -'.webp'.length), url]),
);
let chess: Promise<Object3D> | null = null;
const maps = new Map<string, Promise<Texture>>();

function loadChess(): Promise<Object3D> {
  chess ??= new GLTFLoader().loadAsync(chessUrl).then(
    (gltf) => gltf.scene,
    (error: unknown) => {
      chess = null;
      throw error;
    },
  );
  return chess;
}

/** One of the marble set's maps (`board-diff`, `white-arm`…), laid as the model's UVs expect. */
function loadMap(name: string): Promise<Texture> {
  let map = maps.get(name);
  if (!map) {
    map = new TextureLoader().loadAsync(MAP_URLS[name]!).then((texture) => {
      texture.flipY = false;
      if (name.endsWith('-diff')) texture.colorSpace = SRGBColorSpace;
      return texture;
    });
    map.catch(() => maps.delete(name));
    maps.set(name, map);
  }
  return map;
}
</script>

<script setup lang="ts">
/**
 * The Queens board in 3D: a lit board seen from `seat`'s side, a camera the
 * player can turn, and the pieces and board the player picked
 * (`useQueensLook`): Poly Haven's chess set in the casino's colours or in its
 * own marble, or pieces turned on a lathe in code, which also stand in while
 * the model loads. A click on a square or a piece picks that square; the
 * squares a picked piece may go to carry a dot, or a ring round the piece it
 * would take. It only draws: the page keeps the match, and the same board
 * stands under it as buttons (`QueensGrid`) for keyboards and screen readers.
 * Without WebGL it says so (`unsupported`) and the page shows the flat board.
 * A move slides its piece over the board and the piece it took shrinks away,
 * unless the player asked for less motion.
 */
const props = defineProps<{
  board: ArrayLike<number>;
  seat: number;
  selected: number | null;
  targets: readonly number[];
  last: readonly number[];
  /** The square of a king in check. */
  check?: number | null;
}>();
const emit = defineEmits<{ pick: [square: number]; unsupported: [] }>();

const host = useTemplateRef<HTMLElement>('host');
const colorMode = useColorMode();
const { look } = useQueensLook();

/** A square's place on the board: seat 0's back rank nearest to +z. */
const placeOf = (square: number) => ({ x: (square % 8) - 3.5, z: 3.5 - Math.floor(square / 8) });
/** The model's squares are 0.0578881 m wide: scaled so that a square is 1. */
const SQUARE = 1 / 0.0578881;
/** The model's node for each kind of piece: the white ones, which the black side wears in its own maps. */
const NODES: Record<number, string> = {
  [Piece.King]: 'piece_king_white',
  [Piece.Queen]: 'piece_queen_white',
  [Piece.Rook]: 'piece_rook_white_01',
  [Piece.Bishop]: 'piece_bishop_white_01',
  [Piece.Knight]: 'piece_knight_white_01',
  [Piece.Pawn]: 'piece_pawn_white_01',
};
/** Where pieces stand, and the top of the squares. */
const FLOOR = 0.05;

/** A theme colour (a CSS variable, in oklch) as the renderer wants it: painted on a canvas and read back. */
function themeColor(variable: string): Color {
  const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
  context.fillStyle = getComputedStyle(document.documentElement).getPropertyValue(variable).trim() || '#888';
  context.fillRect(0, 0, 1, 1);
  const [r, g, b] = context.getImageData(0, 0, 1, 1).data;
  return new Color().setRGB(r! / 255, g! / 255, b! / 255, 'srgb');
}

/** Each lathe piece's outline, from its foot to its top, as [radius, height]: turned around its axis. */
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
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  element.append(renderer.domElement);
  renderer.domElement.setAttribute('aria-hidden', 'true');

  const scene = new Scene();
  const camera = new PerspectiveCamera(34, 1, 0.1, 60);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enablePan = false;
  controls.minDistance = 8;
  controls.maxDistance = 19;
  controls.maxPolarAngle = Math.PI / 2.3;
  // From the seat's side, aimed a little nearer than the middle: the whole board fits, the marble one's wider frame too.
  function view(seat: number) {
    const side = seat === 1 ? -1 : 1;
    camera.position.set(0, 12.6, 12 * side);
    controls.target.set(0, 0, 0.6 * side);
    controls.update();
  }
  view(props.seat);

  // A soft room's reflections for the brass and the marble, a sun for the shadows; no tone mapping, so the theme's colours stay true.
  const pmrem = new PMREMGenerator(renderer);
  function surround() {
    const room = new RoomEnvironment();
    scene.environment?.dispose();
    scene.environment = pmrem.fromScene(room, 0.04).texture;
    room.dispose();
  }
  surround();
  scene.environmentIntensity = 0.5;
  scene.add(new AmbientLight(0xffffff, 0.6));
  const sun = new DirectionalLight(0xffffff, 2);
  sun.position.set(-4, 10, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6 });
  scene.add(sun);

  const materials = {
    light: new MeshStandardMaterial({ roughness: 0.6 }),
    dark: new MeshStandardMaterial({ roughness: 0.6 }),
    moved: new MeshStandardMaterial({ roughness: 0.6 }),
    check: new MeshStandardMaterial({ roughness: 0.6 }),
    frame: new MeshStandardMaterial({ roughness: 0.8 }),
    seats: [
      new MeshStandardMaterial({ roughness: 0.35 }),
      new MeshStandardMaterial({ roughness: 0.3, metalness: 0.5 }),
    ],
    dot: new MeshStandardMaterial({ roughness: 0.4 }),
  };
  // The marble set's, whose maps arrive when it is first picked; the normal maps are glTF's, with green up.
  const marble = () => new MeshStandardMaterial({ roughness: 1, metalness: 0, normalScale: new Vector2(1, -1) });
  const marbles = { board: marble(), seats: [marble(), marble()] };
  const textures = new Set<Texture>();
  async function wear(material: MeshStandardMaterial, set: 'board' | 'white' | 'black') {
    const [map, arm, normal] = await Promise.all(['diff', 'arm', 'nor'].map((kind) => loadMap(`${set}-${kind}`)));
    for (const texture of [map!, arm!, normal!]) textures.add(texture);
    // The arm map holds the occlusion in red and the roughness in green, where three reads them.
    Object.assign(material, { map, aoMap: arm, roughnessMap: arm, normalMap: normal });
    material.needsUpdate = true;
  }

  /** The look on screen: the lathe pieces and the felt until the model and the maps of the one picked arrive. */
  const dressed: QueensLook = { pieces: 'simple', board: 'felt' };
  function paint() {
    const wood = dressed.board === 'wood';
    const ivory = themeColor('--casino-ivory');
    materials.light.color = wood ? themeColor('--casino-brass').lerp(ivory, 0.45) : ivory;
    materials.dark.color = themeColor(wood ? '--casino-wood' : '--casino-felt');
    materials.moved.color = themeColor('--casino-brass-deep');
    materials.check.color = themeColor('--ui-error');
    materials.frame.color = themeColor('--casino-wood-deep');
    materials.seats[0]!.color = ivory;
    materials.seats[1]!.color = themeColor('--casino-brass');
    materials.dot.color = themeColor('--ui-primary');
  }
  paint();

  const frame = new Mesh(new BoxGeometry(8.7, 0.3, 8.7), materials.frame);
  frame.position.y = -0.2;
  frame.receiveShadow = true;
  scene.add(frame);
  // On the marble board the squares are its own: these stay as targets for clicks, and show only the last move and a check.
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
  let model: Object3D | null = null;
  let marbleBoard: Mesh | null = null;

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
  const ringShape = new RingGeometry(0.38, 0.46, 40);

  /** A lathe piece. */
  function turned(kind: number, seat: number): Group {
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
    group.add(...parts);
    if (seat === 1) group.rotation.y = Math.PI;
    return group;
  }

  /** A piece of the look on screen, standing on `square`. */
  function build(kind: number, seat: number, square: number): Group {
    let group: Group;
    if (dressed.pieces === 'simple' || !model) group = turned(kind, seat);
    else {
      group = new Group();
      const piece = model.getObjectByName(NODES[kind]!)!.clone();
      piece.scale.setScalar(SQUARE);
      // The model's white pieces look towards +z, where seat 1 sits.
      piece.rotation.y = seat === 0 ? Math.PI : 0;
      const material = dressed.pieces === 'marble' ? marbles.seats[seat]! : materials.seats[seat]!;
      piece.traverse((part) => {
        if (part instanceof Mesh) part.material = material;
      });
      group.add(piece);
    }
    const { x, z } = placeOf(square);
    group.position.set(x, FLOOR, z);
    group.traverse((part) => {
      part.castShadow = true;
      part.userData.square = square;
    });
    return group;
  }

  let pieces: Group[] = [];
  let marks: Mesh[] = [];
  type Spot = { x: number; z: number };
  let glide: { piece: Group; from: Spot; to: Spot; taken: Group | null; start: number } | null = null;
  let frameId = 0;

  function draw() {
    frameId = 0;
    if (glide) {
      const { piece, from, to, taken, start } = glide;
      const progress = Math.min(1, (performance.now() - start) / 240);
      const eased = 1 - (1 - progress) ** 3;
      piece.position.set(
        from.x + (to.x - from.x) * eased,
        FLOOR + Math.sin(Math.PI * progress) * 0.35,
        from.z + (to.z - from.z) * eased,
      );
      if (progress < 1) {
        taken?.scale.setScalar(1 - eased);
        queue();
      } else {
        if (taken) scene.remove(taken);
        glide = null;
      }
    }
    renderer.render(scene, camera);
  }
  function queue() {
    frameId ||= requestAnimationFrame(draw);
  }

  let shown: number[] = [];
  function sync() {
    const board = Array.from(props.board);
    const move = shown.length === 64 && !still() ? boardMove(shown, board) : null;
    const marbled = dressed.board === 'marble' && !!marbleBoard;
    scene.remove(...pieces, ...marks);
    pieces = [];
    marks = [];
    glide = null;
    board.forEach((piece, square) => {
      const marked = square === props.check ? materials.check : props.last.includes(square) ? materials.moved : null;
      const dark = (Math.floor(square / 8) + (square % 8)) % 2 === 0;
      tiles[square]!.material = marked ?? (dark ? materials.dark : materials.light);
      tiles[square]!.visible = !marbled || !!marked;
      if (kindOf(piece) === Piece.Empty) return;
      const group = build(kindOf(piece), seatOf(piece), square);
      if (square === props.selected) group.position.y = 0.3;
      if (move?.to === square) {
        const from = placeOf(move.from);
        const taken = kindOf(move.taken) === Piece.Empty ? null : build(kindOf(move.taken), seatOf(move.taken), square);
        if (taken) pieces.push(taken);
        glide = { piece: group, from, to: placeOf(square), taken, start: performance.now() };
        group.position.set(from.x, FLOOR, from.z);
      }
      pieces.push(group);
    });
    for (const square of props.targets) {
      const free = kindOf(board[square]!) === Piece.Empty;
      const mark = new Mesh(free ? dotShape : ringShape, materials.dot);
      const { x, z } = placeOf(square);
      mark.position.set(x, free ? 0.07 : 0.06, z);
      if (!free) mark.rotation.x = -Math.PI / 2;
      mark.userData.square = square;
      marks.push(mark);
    }
    if (pieces.length) scene.add(...pieces);
    if (marks.length) scene.add(...marks);
    shown = board;
    queue();
  }

  /** Puts on the look picked, once what it needs has loaded; until then, and if it fails, the one on screen stays. */
  let gone = false;
  async function dress() {
    const want: QueensLook = { pieces: look.pieces, board: look.board };
    try {
      if (want.pieces !== 'simple' || want.board === 'marble') model = await loadChess();
      if (want.pieces === 'marble')
        await Promise.all([wear(marbles.seats[0]!, 'white'), wear(marbles.seats[1]!, 'black')]);
      if (want.board === 'marble') await wear(marbles.board, 'board');
    } catch (error) {
      console.warn('The 3D board’s look did not load', error);
      return;
    }
    if (gone || want.pieces !== look.pieces || want.board !== look.board) return;
    if (want.board === 'marble' && !marbleBoard && model) {
      marbleBoard = (model.getObjectByName('board') as Mesh).clone();
      marbleBoard.material = marbles.board;
      marbleBoard.scale.setScalar(SQUARE);
      // Its top a hair under the squares', so the last move's show on it.
      marbleBoard.position.y = FLOOR - 0.01 - 0.0174 * SQUARE;
      marbleBoard.receiveShadow = true;
      scene.add(marbleBoard);
    }
    Object.assign(dressed, want);
    frame.visible = want.board !== 'marble';
    if (marbleBoard) marbleBoard.visible = want.board === 'marble';
    paint();
    shown = [];
    sync();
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
    // Hidden squares still take the ray.
    const hit = ray.intersectObjects([...pieces, ...tiles, ...marks], true)[0];
    if (hit) emit('pick', hit.object.userData.square as number);
  };
  // A lost context comes back empty: three uploads the rest again, the room's light is drawn anew.
  const onRestored = () => (surround(), queue());
  renderer.domElement.addEventListener('pointerdown', onDown);
  renderer.domElement.addEventListener('pointerup', onUp);
  renderer.domElement.addEventListener('webglcontextrestored', onRestored);
  controls.addEventListener('change', queue);

  const resize = new ResizeObserver(() => {
    const size = element.clientWidth;
    // The stylesheet sizes the canvas (it fills its square): a size set here would outlive a narrower layout.
    renderer.setSize(size, size, false);
    queue();
  });
  resize.observe(element);

  const stop = [
    watch(() => [props.board, props.selected, props.targets, props.last, props.check], sync, { immediate: true }),
    watch(() => [look.pieces, look.board], dress, { immediate: true }),
    watch(() => props.seat, view),
    // The theme's colours change with the mode, once its class is on the page.
    watch(
      () => colorMode.value,
      () => requestAnimationFrame(() => (paint(), queue())),
    ),
  ];

  dispose = () => {
    gone = true;
    for (const end of stop) end();
    cancelAnimationFrame(frameId);
    resize.disconnect();
    controls.dispose();
    renderer.domElement.removeEventListener('pointerdown', onDown);
    renderer.domElement.removeEventListener('pointerup', onUp);
    renderer.domElement.removeEventListener('webglcontextrestored', onRestored);
    for (const shape of [tile, head, snout, bar, dotShape, ringShape, frame.geometry, ...shapes.values()])
      shape.dispose();
    // The model and the maps stay loaded for the next board; only this renderer's copies go.
    model?.traverse((part) => {
      if (part instanceof Mesh) part.geometry.dispose();
    });
    for (const texture of textures) texture.dispose();
    for (const material of [
      materials.light,
      materials.dark,
      materials.moved,
      materials.check,
      materials.frame,
      materials.dot,
      ...materials.seats,
      marbles.board,
      ...marbles.seats,
    ])
      material.dispose();
    scene.environment?.dispose();
    pmrem.dispose();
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
