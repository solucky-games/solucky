<script setup lang="ts">
import {
  AdditiveBlending,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  CircleGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  Group,
  InstancedMesh,
  LatheGeometry,
  type Material,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  PointLight,
  Points,
  PointsMaterial,
  Quaternion,
  Raycaster,
  RingGeometry,
  Scene,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
  TorusGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

import { beamsOf, CHEST_DECOR, endsFade, paintLining, paintPanel, plate, softDot, tableFade } from '~/utils/chestDecor';
import { type ChipLook, type ChipTheme, type ChipView, chipFace, lookOf } from '~/utils/chips';

/**
 * The cashier's chips in 3D, in the cashier's `theme` (`CHEST_DECOR`): the
 * balance as stacks on the edge of a felt table, each chest a treasure chest
 * with its chips inside, the chips themselves the theme's (`THEME_CHIPS`). One renderer draws every picture into the rectangle of
 * its `data-chip-view` box in `scroller`, scissored, so the page keeps a
 * single WebGL context however many pictures it shows.
 *
 * The chests open one after another as they come into view: the lid springs
 * back, light and sparks rise from the chips. Over a chest's card (its
 * `data-chip-hover`, or focus inside it) the chest lifts, turns to the
 * pointer and opens wide; while its purchase waits (`busy`) it rattles, and
 * `burst` throws chips out of it. A click on a stack of the balance lifts its
 * top chip, which turns slowly to show both faces; another click puts it
 * back. Everything holds still for reduced motion; without WebGL it emits
 * `unsupported`, and the cashier shows flat chips instead.
 */
const props = defineProps<{
  views: readonly ChipView[];
  scroller: HTMLElement | null;
  theme: ChipTheme;
  busy?: string | null;
}>();
const emit = defineEmits<{ unsupported: [] }>();
const host = useTemplateRef<HTMLElement>('host');

/** A chip's thickness, its radius being 1. */
const THICK = 0.16;
/** The faces' inlay: its radius (the rim's lip goes round it) and how far it sits below the lip. */
const LIP = 0.86;
const SINK = 0.012;
/** The rounding of the chip's edge. */
const ROUND = 0.035;
/**
 * The rim's outline as a lathe turns it, from the bottom face's inlay over
 * its lip, round the edge and back in over the top lip. Its ridges run from
 * the middle of the bottom rounding (point 4) to that of the top one (9).
 */
const RIM = (() => {
  const h = THICK / 2;
  const quarter = (y: number, from: number) =>
    Array.from({ length: 5 }, (_, s) => {
      const a = from + (s / 4) * (Math.PI / 2);
      return new Vector2(1 - ROUND + ROUND * Math.cos(a), y + ROUND * Math.sin(a));
    });
  return [
    new Vector2(LIP, -h + SINK),
    new Vector2(LIP + 0.012, -h),
    ...quarter(-h + ROUND, -Math.PI / 2),
    ...quarter(h - ROUND, 0),
    new Vector2(LIP + 0.012, h),
    new Vector2(LIP, h - SINK),
  ];
})();
const RIDGED = [4, 9] as const;
/** The share of its place round the chip each insert takes. */
const SPOT = 0.42;
/** The balance's tallest stack. */
const STACK = 16;
/** A chest: its size, its walls, the silk floor its chips stand on, and its chips' size. */
const W = 4.4;
const H = 1.6;
const D = 2.8;
const WALL = 0.16;
const FLOOR = 0.9;
const CHEST_CHIP = 0.42;
/**
 * Its lid, the theme's: roofed like a temple (a 盝顶 lid: a band, a truncated
 * pyramid on it whose top is `CROWN` of its foot, an ingot on that), domed
 * like a sea chest's (a `THIN` band under half a cylinder) or flat (a `TALL`
 * band under a slab). It opens `OPEN` at most, and rests at `AJAR` of that.
 */
const BAND = 0.26;
const THIN = 0.14;
const TALL = 0.42;
const ROOF = 0.3;
const CROWN = 0.7;
const LID_W = W + 0.1;
const LID_D = D + 0.1;
const OPEN = (114 * Math.PI) / 180;
const AJAR = 0.86;
/** The floor under the chest's feet, where its spilled chips lie. */
const GROUND = -0.34;
/** The lid's spring (a little bounce), and the pull on the chips a purchase throws out. */
const SPRING = { stiff: 120, damp: 11 };
const GRAVITY = 9.8;
/** The sparks rising from a chest, and how many chips a purchase throws out. */
const SPARKS = 48;
const THROWN = 18;
/** A marquee bulb lit and out. */
const BULB_ON = new Color(1.6, 1.25, 0.6);
const BULB_OFF = new Color(0.28, 0.16, 0.08);
/** The balance's table: the radius of the arc its stacks stand on (z = -x² / 20), and how far its edge runs in front of them. */
const TABLE = 10;
const EDGE = 1.3;
const FONT = '"Space Grotesk", system-ui, sans-serif';
/** Where the cameras look from: a little above the stacks, more above a chest, to see inside it. */
const STACKS_FROM = new Vector3(0, 0.45, 1).normalize();
const CHEST_FROM = new Vector3(0, 0.62, 1).normalize();
/**
 * A lifted chip: the seconds it takes to come up, how far in front of the
 * stacks it ends (in the middle of the view, whose height it then fills
 * `SIZE` of, however near or far the camera frames the stacks), how high it
 * hops on its way, how far it leans back once stood up (face on to the
 * camera, which looks from above), and its turn, in radians a second.
 * While it hops the camera draws back a little, to keep it in view.
 */
const LIFT = 1.1;
const NEAR = 2.2;
const SIZE = 0.66;
const HOP = 0.35;
const LEAN = Math.atan2(STACKS_FROM.z, STACKS_FROM.y) - Math.PI / 2;
const X_AXIS = new Vector3(1, 0, 0);
const Y_AXIS = new Vector3(0, 1, 0);
const SPIN = 0.55;
const BACK_OFF = { height: 1, rise: 0.45 };

/** Where one chip lies: its centre, its turn about the vertical, and its radius. */
interface Spot {
  value: number;
  x: number;
  y: number;
  z: number;
  turn: number;
  scale: number;
}

/**
 * A chip lifted off the top of its stack (`stack`, whose last instance is
 * hidden meanwhile), turned `turn` about its axis: rising since `at`, or,
 * once `back` holds how far it had come and its turn then, going back down
 * since `at`.
 */
interface Loose {
  chip: Mesh;
  stack: InstancedMesh;
  spot: Spot;
  at: number;
  turn: number;
  back: { p: number; turn: number } | null;
}

/** A chip a purchase throws out of its chest: its speed, its tumble about `axis`, and when it leaves. */
interface Flier {
  chip: Mesh;
  v: Vector3;
  axis: Vector3;
  spin: number;
  at: number;
}

/**
 * A chest's moving parts and how they move: its lid on a spring (`lid.x`,
 * 0 shut to 1 wide open), its tassel, its light, glow, rays and sparks
 * (`seeds`: each spark's place, speed and phase), its shadow, and the
 * pointer over it (`hover` and `px` eased toward it). It opens at
 * `revealAt` (set when it first shows) and flares at `flareAt`.
 */
interface Rig {
  index: number;
  values: number[];
  hinge: Group;
  tassel: Group;
  light: PointLight;
  glow: Sprite;
  rays: Mesh;
  beams: MeshBasicMaterial;
  sparks: Points;
  seeds: Float32Array;
  shadow: MeshBasicMaterial;
  lid: { x: number; v: number };
  hover: number;
  px: number;
  revealAt: number | null;
  flareAt: number;
  fliers: Flier[];
  bulbs: InstancedMesh | null;
  spark: readonly [number, number, number];
}

/**
 * One picture: its scene and camera, what sways (`root`), a chest's rig,
 * the box its camera frames, its lifted chips, and what it alone uses, to
 * dispose of with it.
 */
interface Picture {
  key: string;
  signature: string;
  scene: Scene;
  camera: PerspectiveCamera;
  root: Group;
  rig: Rig | null;
  meshes: InstancedMesh[];
  width: number;
  height: number;
  target: Vector3;
  from: Vector3;
  phase: number;
  loose: Loose[];
  owned: { dispose(): void }[];
  theme: ChipTheme;
}

/** A repeatable random sequence per picture, so its chips keep their places when it is rebuilt. */
function seeded(key: string) {
  let a = 2166136261;
  for (const char of key) a = Math.imul(a ^ char.charCodeAt(0), 16777619);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A chest stack's height for `count` chips: each of a few, then slowly more for many, 14 at most. */
const heightOf = (count: number) =>
  count <= 6 ? Math.round(count) : Math.min(14, 6 + Math.round(4.2 * Math.log10(count / 6)));

/** The balance: one stack per denomination, of 16 chips at most, in a gentle arc, built from the bottom up. */
function stackSpots(view: ChipView): Spot[] {
  const random = seeded(view.key);
  const jitter = (size: number) => (random() - 0.5) * size;
  const spots: Spot[] = [];
  view.stacks.forEach(([value, count], i) => {
    const x = (i - (view.stacks.length - 1) / 2) * 2.35;
    const z = -0.05 * x * x;
    const height = Math.min(count, STACK);
    for (let k = 0; k < height; k++) {
      const turn = jitter(k === height - 1 ? 0.3 : 1.2);
      spots.push({ value, x: x + jitter(0.08), y: (k + 0.5) * THICK, z: z + jitter(0.08), turn, scale: 1 });
    }
  });
  return spots;
}

/**
 * A chest's chips: a stack per denomination on its floor (spare places go
 * to the most numerous, a second stack each), the tallest at the back so
 * the front ones never hide them, and a few spilled in front of it, more
 * for the rare chest. Kept light: about a hundred chips at most.
 */
function chestSpots(view: ChipView): Spot[] {
  const random = seeded(view.key);
  const jitter = (size: number) => (random() - 0.5) * size;
  const items = view.stacks.filter(([, count]) => count > 0).map(([value, count]) => ({ value, count }));
  const stacks = items.slice(0, 8).map(({ value, count }) => ({ value, height: heightOf(count) }));
  for (const { value, count } of [...items].sort((a, b) => b.count - a.count)) {
    if (stacks.length >= 8) break;
    if (count > 2 * heightOf(count)) stacks.push({ value, height: heightOf(count / 2) });
  }
  stacks.sort((a, b) => b.height - a.height);
  const thick = THICK * CHEST_CHIP;
  const spots: Spot[] = [];
  stacks.forEach(({ value, height }, i) => {
    const row = i < 4 ? 0 : 1;
    const inRow = Math.min(4, stacks.length - row * 4);
    const x = (i - row * 4 - (inRow - 1) / 2) * ((W - 2 * WALL) / 4);
    const z = row === 0 ? -D / 4 + 0.1 : D / 4 - 0.05;
    for (let k = 0; k < height; k++) {
      const turn = jitter(k === height - 1 ? 0.3 : 1.2);
      spots.push({
        value,
        x: x + jitter(0.05),
        y: FLOOR + (k + 0.5) * thick,
        z: z + jitter(0.05),
        turn,
        scale: CHEST_CHIP,
      });
    }
  });
  const spill = !stacks.length ? 0 : view.premium ? 9 : spots.length >= 20 ? 3 : 0;
  for (let placed = 0; placed < spill;) {
    // In small piles of one to three.
    const size = Math.min(spill - placed, 1 + Math.floor(random() * 3));
    const x = (random() - 0.5) * W * 0.95;
    const z = D / 2 + 0.45 + random() * 0.7;
    for (let k = 0; k < size; k++, placed++) {
      const { value } = stacks[placed % stacks.length]!;
      spots.push({
        value,
        x: x + jitter(0.12),
        y: GROUND + (k + 0.5) * thick,
        z: z + jitter(0.12),
        turn: jitter(6),
        scale: CHEST_CHIP,
      });
    }
  }
  return spots;
}

/** Each kind of insert's outlines: across its width (-0.5 to 0.5) and from its inner end (0) to the rim (1). */
function outlines(shape: ChipLook['spot']): (readonly [number, number])[][] {
  const block = (from: number, to: number) => [
    ...Array.from({ length: 7 }, (_, i) => [from + ((to - from) * i) / 6, 0] as const),
    ...Array.from({ length: 7 }, (_, i) => [to - ((to - from) * i) / 6, 1] as const),
  ];
  if (shape === 'stripe') return [-0.38, 0, 0.38].map((d) => block(d - 0.1, d + 0.1));
  if (shape === 'diamond')
    return [
      [
        [-0.5, 0.5],
        [0, 1],
        [0.5, 0.5],
        [0, 0],
      ],
    ];
  return [block(-0.5, 0.5)];
}

/** Turns an angle into the one nearest zero that points the same way. */
const wrap = (angle: number) => angle - 2 * Math.PI * Math.round(angle / (2 * Math.PI));

/** A walnut-sized gold ingot (元宝): a boat with a dome in it, its ends turned up. */
function ingot() {
  const profile = [
    [0.001, 0],
    [0.3, 0],
    [0.4, 0.05],
    [0.48, 0.15],
    [0.55, 0.27],
    [0.5, 0.3],
    [0.38, 0.22],
    [0.28, 0.24],
    [0.22, 0.33],
    [0.12, 0.4],
    [0.001, 0.42],
  ].map(([x, y]) => new Vector2(x, y));
  const shape = new LatheGeometry(profile, 40);
  const at = shape.attributes.position!;
  for (let i = 0; i < at.count; i++) {
    const [x, z] = [at.getX(i), at.getZ(i)];
    const r = Math.hypot(x, z);
    if (r > 0.36) at.setY(i, at.getY(i) + 0.28 * (x / r) ** 2 * ((r - 0.36) / 0.19));
  }
  shape.scale(1.45, 1, 0.85);
  shape.computeVertexNormals();
  return shape;
}

let dispose = () => {};
let throwOut = (_key: string) => {};
/** Throws chips out of the chest drawn in the box `key`, as a purchase of it lands. */
defineExpose({ burst: (key: string) => throwOut(key) });

onMounted(async () => {
  const element = host.value!;
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ antialias: true, alpha: true });
  } catch {
    emit('unsupported');
    return;
  }
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  /** The scene's clock, in seconds, as `draw` reads it; at a standstill for reduced motion. */
  const clock = () => (still() ? 0 : performance.now() / 1000);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);
  element.append(renderer.domElement);

  // A soft room's reflections for the gold, the foil and the lacquer; no tone mapping, so the chips' colours stay true.
  const pmrem = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, 0.04).texture;
  room.dispose();

  /**
   * A chip: the rim turned on a lathe, and a face sunk into each side. Its
   * groups are the rim, the top and the bottom, as a cylinder's. The bottom
   * face is turned half round, so that standing up and turning about the
   * vertical, the chip shows its back the right way up.
   */
  const chip = (() => {
    const rim = new LatheGeometry(RIM, 64);
    const top = new CircleGeometry(LIP, 64).rotateX(-Math.PI / 2).translate(0, THICK / 2 - SINK, 0);
    const bottom = new CircleGeometry(LIP, 64)
      .rotateX(Math.PI / 2)
      .rotateY(Math.PI)
      .translate(0, -THICK / 2 + SINK, 0);
    const merged = mergeGeometries([rim, top, bottom], true);
    for (const part of [rim, top, bottom]) part.dispose();
    return merged;
  })();
  /** The gold corner pieces: an angle up each of the chest's four corners. */
  const corners = (() => {
    const parts: BufferGeometry[] = [];
    for (const x of [-1, 1])
      for (const z of [-1, 1])
        parts.push(
          new BoxGeometry(0.34, H + 0.02, 0.03).translate(x * (W / 2 - 0.16), H / 2, z * (D / 2 + 0.015)),
          new BoxGeometry(0.03, H + 0.02, 0.34).translate(x * (W / 2 + 0.015), H / 2, z * (D / 2 - 0.16)),
        );
    const merged = mergeGeometries(parts);
    for (const part of parts) part.dispose();
    return merged;
  })();
  /** The lid's roof: a truncated pyramid, its faces flat. */
  const roof = (() => {
    const smooth = new CylinderGeometry(Math.SQRT1_2 * CROWN, Math.SQRT1_2, ROOF, 4, 1)
      .rotateY(Math.PI / 4)
      .scale(LID_W, 1, LID_D);
    const flat = smooth.toNonIndexed();
    smooth.dispose();
    flat.computeVertexNormals();
    return flat;
  })();
  const shapes = {
    plinth: new BoxGeometry(W + 0.24, 0.16, D + 0.24),
    foot: new CylinderGeometry(0.15, 0.1, -GROUND - 0.16, 20),
    long: new BoxGeometry(W, H, WALL),
    short: new BoxGeometry(WALL, H, D - 2 * WALL),
    floor: new PlaneGeometry(W - 2 * WALL, D - 2 * WALL).rotateX(-Math.PI / 2),
    corners,
    plate: new CylinderGeometry(0.4, 0.4, 0.05, 48).rotateX(Math.PI / 2),
    hasp: new BoxGeometry(0.2, 0.46, 0.035),
    band: new BoxGeometry(LID_W, BAND, LID_D),
    trim: new BoxGeometry(LID_W + 0.05, 0.035, LID_D + 0.05),
    roof,
    crown: new PlaneGeometry(LID_W * CROWN, LID_D * CROWN).rotateX(-Math.PI / 2),
    ingot: ingot(),
    cord: new CylinderGeometry(0.014, 0.014, 0.12, 6),
    bead: new SphereGeometry(0.065, 16, 12),
    tassel: new ConeGeometry(0.11, 0.38, 20, 1, true),
    // Half a cylinder along the chest, flattened: a sea chest's lid.
    dome: new CylinderGeometry(LID_D / 2, LID_D / 2, LID_W, 40, 1, false, -Math.PI / 2, Math.PI)
      .rotateZ(Math.PI / 2)
      .scale(1, 0.5, 1),
    bulb: new SphereGeometry(0.055, 12, 8),
    rays: new CylinderGeometry(1, 0.8, 2.6, 40, 1, true).scale(W / 2 - 0.2, 1, D / 2 - 0.2),
    shadow: new PlaneGeometry(W * 1.7, D * 1.9).rotateX(-Math.PI / 2),
  };

  /** A texture from a canvas: its colours in sRGB, or plain data (a relief, a metal map). */
  function texture(canvas: HTMLCanvasElement, colour = true) {
    const map = new CanvasTexture(canvas);
    if (colour) map.colorSpace = SRGBColorSpace;
    map.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    return map;
  }
  const soft = texture(softDot(), false);
  const beams = texture(beamsOf(), false);

  /** Each lid's band, its height. */
  const BANDS = { roof: BAND, dome: THIN, flat: TALL } as const;
  /** Each finish's gloss. */
  const GLOSS = {
    lacquer: { clearcoat: 1, clearcoatRoughness: 0.12, roughness: 0.3, metalness: 0 },
    wood: { clearcoat: 0.12, clearcoatRoughness: 0.6, roughness: 0.82, metalness: 0 },
    steel: { clearcoat: 0.35, clearcoatRoughness: 0.3, roughness: 0.42, metalness: 0.85 },
  } as const;

  /**
   * A theme's chest (`CHEST_DECOR`, the rare one's palette for `rich`), made
   * the first time a chest needs it and shared by every picture: its body
   * and plinth, its trim (gold, iron or steel), the painted panels (each its
   * colour and its metal map: the leaf shines, the body as its finish), the
   * lining and the lid's inside.
   */
  function dress(theme: ChipTheme, rich: boolean) {
    const decor = CHEST_DECOR[theme];
    const palette = decor.palettes[rich ? 1 : 0];
    const { finish } = decor;
    const { clearcoat, clearcoatRoughness } = GLOSS[finish];
    const painted = (w: number, h: number, motif: Parameters<typeof paintPanel>[5], vertical = false) => {
      const metal = texture(paintPanel(w, h, palette, finish, 'metal', motif, vertical), false);
      return new MeshPhysicalMaterial({
        clearcoat,
        clearcoatRoughness,
        map: texture(paintPanel(w, h, palette, finish, 'colour', motif, vertical)),
        metalnessMap: metal,
        roughnessMap: metal,
        metalness: 1,
        roughness: 1,
      });
    };
    const silken = (canvas: HTMLCanvasElement) =>
      new MeshPhysicalMaterial({
        map: texture(canvas),
        roughness: 0.6,
        sheen: 1,
        sheenColor: palette.thread,
        sheenRoughness: 0.35,
      });
    const band = BANDS[decor.lid];
    const top =
      decor.lid === 'roof'
        ? painted(LID_W * CROWN, LID_D * CROWN, decor.top)
        : decor.lid === 'dome'
          ? painted((Math.PI * LID_D) / 2, LID_W, decor.top, true)
          : painted(LID_W, LID_D, decor.top);
    return {
      // Lacquer plain; wood and steel keep their grain.
      body:
        finish === 'lacquer'
          ? new MeshPhysicalMaterial({ ...GLOSS.lacquer, color: palette.base })
          : painted(2, 2, () => {}),
      plinth: new MeshPhysicalMaterial({ ...GLOSS[finish], color: palette.deep }),
      trim: new MeshPhysicalMaterial({
        color: palette.trim,
        metalness: palette.trimMetal,
        roughness: palette.trimRough,
        side: DoubleSide,
      }),
      front: painted(W, H, (gilt) => decor.wall(gilt, false)),
      side: painted(D - 2 * WALL, H, (gilt) => decor.wall(gilt, true)),
      bandLong: painted(LID_W, band, decor.band),
      bandShort: painted(LID_D, band, decor.band),
      top,
      emblem: painted(0.8, 0.8, plate(decor.mark)),
      lining: silken(paintLining(W - 2 * WALL, D - 2 * WALL, palette)),
      inside: silken(paintLining(LID_W, LID_D, palette, decor.inside)),
      tassel: new MeshStandardMaterial({ color: '#c0121e', roughness: 0.75, side: DoubleSide }),
      bulb: new MeshBasicMaterial({ color: 0xffffff }),
    };
  }
  type Dress = ReturnType<typeof dress>;
  const dresses = new Map<string, Dress>();
  function dressOf(theme: ChipTheme, rich: boolean) {
    const key = `${theme}:${rich}`;
    let found = dresses.get(key);
    if (!found) dresses.set(key, (found = dress(theme, rich)));
    return found;
  }

  /**
   * How a chip is painted: its colours, its relief (the bump map: the inlay
   * sunk, the print raised, the foil stamped higher) or its metal (the
   * roughness in green, the metalness in blue: the foil shines).
   */
  type Pass = 'colour' | 'relief' | 'metal';
  type Part = 'body' | 'insert' | 'foil' | 'print';
  const RELIEF: Record<Part, number> = { body: 120, insert: 120, foil: 200, print: 165 };
  const grey = (level: number) => `rgb(${level},${level},${level})`;
  function ink(g: CanvasRenderingContext2D, look: ChipLook, pass: Pass, part: Part, size: number) {
    if (pass === 'relief') return grey(RELIEF[part]);
    if (pass === 'metal') return part === 'foil' && look.foil ? 'rgb(0,56,255)' : 'rgb(0,158,0)';
    if (part === 'insert' || part === 'foil') return look.insert;
    if (part === 'print') return look.ink;
    if (!look.body2) return look.body;
    const gradient = g.createLinearGradient(0, 0, size, size);
    gradient.addColorStop(0, look.body);
    gradient.addColorStop(1, look.body2);
    return gradient;
  }

  /** A clay grain over a relief, so the body reads matte under the lacquer. */
  function grain(g: CanvasRenderingContext2D, width: number, height: number) {
    const image = g.getImageData(0, 0, width, height);
    for (let i = 0; i < image.data.length; i += 4) {
      const n = (Math.random() - 0.5) * 14;
      image.data[i] = image.data[i + 1] = image.data[i + 2] = image.data[i]! + n;
    }
    g.putImageData(image, 0, 0);
  }

  /** `text` bent round the centre at `radius`: over the top (its letters' tops outwards) or under the bottom (inwards), both reading left to right. */
  function arcText(g: CanvasRenderingContext2D, text: string, c: number, radius: number, under: boolean) {
    const gap = 5;
    const letters = [...text];
    const widths = letters.map((letter) => g.measureText(letter).width);
    const span = (widths.reduce((sum, w) => sum + w, 0) + gap * (letters.length - 1)) / radius;
    const way = under ? -1 : 1;
    let angle = (under ? Math.PI / 2 : -Math.PI / 2) - (way * span) / 2;
    letters.forEach((letter, i) => {
      const half = widths[i]! / 2 / radius;
      angle += way * half;
      g.save();
      g.translate(c + radius * Math.cos(angle), c + radius * Math.sin(angle));
      g.rotate(angle + (way * Math.PI) / 2);
      g.fillText(letter, 0, 0);
      g.restore();
      angle += way * (half + gap / radius);
    });
  }

  /**
   * A chip's face, inside the rim's lip (the canvas's edge): its inserts
   * running on from the edge, a dashed ring, "S☉LUCKY" round over and under,
   * and the inlay with “S☉” and the value. The inserts sit where the rim's
   * bands meet them: a face's angle on the canvas, from the right and
   * clockwise, is the rim's quarter turn less it.
   */
  function face(look: ChipLook, pass: Pass, theme: ChipTheme) {
    const size = 512;
    const c = size / 2;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const g = canvas.getContext('2d')!;
    const paint = (part: Part) => ink(g, look, pass, part, size);
    const circle = (radius: number) => {
      g.beginPath();
      g.arc(c, c, radius, 0, 2 * Math.PI);
    };
    g.fillStyle = paint('body');
    g.fillRect(0, 0, size, size);

    const width = ((2 * Math.PI) / look.spots) * SPOT;
    const inner = c * 0.78;
    g.fillStyle = paint('insert');
    for (let k = 0; k < look.spots; k++) {
      const at = Math.PI / 2 + (k * 2 * Math.PI) / look.spots;
      for (const outline of outlines(look.spot)) {
        g.beginPath();
        for (const [across, out] of outline) {
          const angle = at + across * width;
          const radius = inner + out * (c + 4 - inner);
          g.lineTo(c + radius * Math.cos(angle), c + radius * Math.sin(angle));
        }
        g.fill();
      }
    }

    g.strokeStyle = paint('foil');
    g.fillStyle = paint('foil');
    g.lineWidth = 5;
    g.setLineDash([14, 9]);
    circle(c * 0.745);
    g.stroke();
    g.setLineDash([]);
    g.font = `600 30px ${FONT}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    arcText(g, 'S☉LUCKY', c, c * 0.655, false);
    arcText(g, 'S☉LUCKY', c, c * 0.655, true);
    for (const x of [c * 0.345, c * 1.655]) {
      g.beginPath();
      g.moveTo(x, c - 9);
      g.lineTo(x + 7, c);
      g.lineTo(x, c + 9);
      g.lineTo(x - 7, c);
      g.fill();
    }

    // The inlay: the body again, sunk and shaded like a dish, in a ring.
    const inlay = c * 0.56;
    circle(inlay);
    g.fillStyle = pass === 'relief' ? grey(92) : paint('body');
    g.fill();
    if (pass === 'colour') {
      const shade = g.createRadialGradient(c, c * 0.85, 0, c, c, inlay);
      shade.addColorStop(0, 'rgba(255,255,255,0.14)');
      shade.addColorStop(1, 'rgba(0,0,0,0.2)');
      g.fillStyle = shade;
      g.fill();
    }
    g.lineWidth = 4;
    circle(inlay);
    g.stroke();

    g.fillStyle = paint('foil');
    if (theme === 'vegas') {
      g.font = `600 36px ${FONT}`;
      g.fillText('S☉', c, c - 82);
    } else {
      // The theme's mark, struck in the foil, the body showing through its details.
      const foil = paint('foil');
      g.strokeStyle = foil;
      g.lineCap = g.lineJoin = 'round';
      const body = pass === 'relief' ? grey(92) : paint('body');
      CHEST_DECOR[theme].mark({ g, w: size, h: size, u: 150, gold: foil, cut: body }, c, c - 84, 26);
      g.textAlign = 'center';
      g.textBaseline = 'middle';
    }
    g.fillStyle = paint('print');
    const value = chipFace(look.value);
    g.font = `700 112px ${FONT}`;
    const fit = Math.min(112, (112 * 228) / g.measureText(value).width);
    g.font = `700 ${Math.floor(fit)}px ${FONT}`;
    g.fillText(value, c, c + 16);

    if (pass === 'relief') grain(g, size, size);
    return canvas;
  }

  /**
   * A chip's rim, as the lathe wraps it: round the chip from left to right,
   * from the bottom face's lip (the canvas's foot) to the top one's (its
   * head). The inserts run right across it, onto both faces; the relief
   * adds fine ridges round the edge.
   */
  function rim(look: ChipLook, pass: 'colour' | 'relief') {
    const width = 512;
    const rows = 20;
    const height = rows * (RIM.length - 1);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const g = canvas.getContext('2d')!;
    if (pass === 'relief') g.fillStyle = grey(RELIEF.body);
    else if (look.body2) {
      const gradient = g.createLinearGradient(0, 0, width, 0);
      [look.body, look.body2, look.body, look.body2, look.body].forEach((colour, i) =>
        gradient.addColorStop(i / 4, colour),
      );
      g.fillStyle = gradient;
    } else g.fillStyle = look.body;
    g.fillRect(0, 0, width, height);
    g.fillStyle = pass === 'relief' ? grey(RELIEF.insert) : look.insert;
    const across = (SPOT / look.spots) * width;
    // The first insert straddles the seam: drawn at both ends.
    for (let k = 0; k <= look.spots; k++) {
      for (const outline of outlines(look.spot)) {
        g.beginPath();
        for (const [x, out] of outline) g.lineTo((k / look.spots) * width + x * across, out * height);
        g.fill();
      }
    }
    if (pass === 'relief') {
      g.fillStyle = grey(150);
      const from = height - RIDGED[1] * rows;
      const to = height - RIDGED[0] * rows;
      for (let x = 0; x < width; x += 4) g.fillRect(x, from, 2, to - from);
      grain(g, width, height);
    }
    return canvas;
  }

  /** Each theme's denomination's materials (rim, top, bottom), made once and shared by every picture: lacquered, the foil in metal. */
  const chipMaterials = new Map<string, MeshPhysicalMaterial[]>();
  const LACQUER = { clearcoat: 0.6, clearcoatRoughness: 0.28, bumpScale: 1.5 };
  function materialsOf(value: number, theme: ChipTheme) {
    const key = `${theme}:${value}`;
    let found = chipMaterials.get(key);
    if (!found) {
      const look = lookOf(value, theme);
      const metal = look.foil ? texture(face(look, 'metal', theme), false) : null;
      const top = new MeshPhysicalMaterial({
        ...LACQUER,
        map: texture(face(look, 'colour', theme)),
        bumpMap: texture(face(look, 'relief', theme), false),
        ...(metal
          ? { metalnessMap: metal, roughnessMap: metal, metalness: 1, roughness: 1 }
          : { metalness: 0, roughness: 0.62 }),
      });
      const edge = new MeshPhysicalMaterial({
        ...LACQUER,
        map: texture(rim(look, 'colour')),
        bumpMap: texture(rim(look, 'relief'), false),
        metalness: 0,
        roughness: 0.62,
      });
      found = [edge, top, top];
      chipMaterials.set(key, found);
    }
    return found;
  }

  /** One InstancedMesh per denomination for `spots`, added to `parent`; each knows its last spot (a stack's top). */
  function instance(spots: Spot[], parent: Group, theme: ChipTheme) {
    const groups = new Map<number, Spot[]>();
    for (const spot of spots) {
      const list = groups.get(spot.value);
      if (list) list.push(spot);
      else groups.set(spot.value, [spot]);
    }
    const [matrix, turn, at, scale, up] = [
      new Matrix4(),
      new Quaternion(),
      new Vector3(),
      new Vector3(),
      new Vector3(0, 1, 0),
    ];
    return [...groups].map(([value, list]) => {
      const mesh = new InstancedMesh(chip, materialsOf(value, theme), list.length);
      list.forEach((spot, i) =>
        mesh.setMatrixAt(
          i,
          matrix.compose(
            at.set(spot.x, spot.y, spot.z),
            turn.setFromAxisAngle(up, spot.turn),
            scale.setScalar(spot.scale),
          ),
        ),
      );
      mesh.instanceMatrix.needsUpdate = true;
      mesh.userData.top = list[list.length - 1];
      // A picture is small and always in view: no culling to keep right as the instances move.
      mesh.frustumCulled = false;
      parent.add(mesh);
      return mesh;
    });
  }

  /**
   * A treasure chest in the theme's dress (`CHEST_DECOR`) on a plinth and
   * four feet: painted walls with corner pieces and a lining, a lock plate
   * (a red tassel swinging under it, in the Chinese room), and the lid on a
   * hinge along the back's top edge: its band, then a temple roof with an
   * ingot, a sea chest's dome or a flat top, a hasp down its front, the
   * lining inside, and in Vegas a row of marquee bulbs round it. Its light,
   * glow, rays and sparks sit inside; its shadow is the scene's, so it stays
   * on the floor as the chest lifts.
   */
  function chest(view: ChipView, index: number, scene: Scene, owned: { dispose(): void }[], theme: ChipTheme) {
    const decor = CHEST_DECOR[theme];
    const look = dressOf(theme, !!view.premium);
    const { body, plinth, trim, front, side, lining } = look;
    const group = new Group();
    const add = (shape: BufferGeometry, material: Material | Material[], x = 0, y = 0, z = 0, parent = group) => {
      const mesh = new Mesh(shape, material);
      mesh.position.set(x, y, z);
      parent.add(mesh);
      return mesh;
    };
    // A box's faces: +x, -x, +y (the rim), -y, +z, -z; each wall's inner face is the lining's.
    add(shapes.plinth, [plinth, plinth, trim, plinth, plinth, plinth], 0, -0.08, 0);
    for (const x of [-1, 1])
      for (const z of [-1, 1]) add(shapes.foot, trim, x * (W / 2 - 0.05), (GROUND - 0.16) / 2, z * (D / 2 - 0.05));
    add(shapes.long, [body, body, trim, body, front, lining], 0, H / 2, D / 2 - WALL / 2);
    add(shapes.long, [body, body, trim, body, lining, front], 0, H / 2, -D / 2 + WALL / 2);
    add(shapes.short, [lining, side, trim, body, body, body], -W / 2 + WALL / 2, H / 2, 0);
    add(shapes.short, [side, lining, trim, body, body, body], W / 2 - WALL / 2, H / 2, 0);
    add(shapes.floor, lining, 0, FLOOR, 0);
    add(shapes.corners, trim);
    add(shapes.plate, [trim, look.emblem, trim], 0, H - 0.5, D / 2 + 0.025);

    const tassel = new Group();
    tassel.position.set(0, H - 0.9, D / 2 + 0.07);
    if (decor.tassel) {
      add(shapes.cord, look.tassel, 0, -0.06, 0, tassel);
      add(shapes.bead, trim, 0, -0.16, 0, tassel);
      add(shapes.tassel, look.tassel, 0, -0.39, 0, tassel);
    }
    group.add(tassel);

    const hinge = new Group();
    hinge.position.set(0, H, -D / 2 - 0.05);
    const mid = LID_D / 2;
    const band = BANDS[decor.lid];
    const crowned = decor.lid === 'flat' ? look.top : body;
    const lid = add(
      shapes.band,
      [look.bandShort, look.bandShort, crowned, look.inside, look.bandLong, look.bandLong],
      0,
      band / 2,
      mid,
      hinge,
    );
    lid.scale.y = band / BAND;
    add(shapes.trim, trim, 0, band, mid, hinge);
    if (decor.lid === 'roof') {
      add(shapes.roof, body, 0, BAND + ROOF / 2, mid, hinge);
      add(shapes.crown, look.top, 0, BAND + ROOF + 0.003, mid, hinge);
    } else if (decor.lid === 'dome') add(shapes.dome, [look.top, body, body], 0, band, mid, hinge);
    if (decor.ingot) add(shapes.ingot, trim, 0, BAND + ROOF, mid, hinge).scale.setScalar(0.62);
    add(shapes.hasp, trim, 0, -0.07, LID_D + 0.02, hinge);
    group.add(hinge);

    // Marquee bulbs round the lid's band, chasing (`animate`).
    let bulbs: InstancedMesh | null = null;
    if (decor.bulbs) {
      const spots: [number, number][] = [];
      const step = 0.3;
      const [hw, hd] = [LID_W / 2 + 0.03, LID_D / 2 + 0.03];
      for (let x = -hw + step / 2; x < hw; x += step) spots.push([x, hd]);
      for (let z = hd - step / 2; z > -hd; z -= step) spots.push([hw, z]);
      for (let x = hw - step / 2; x > -hw; x -= step) spots.push([x, -hd]);
      for (let z = -hd + step / 2; z < hd; z += step) spots.push([-hw, z]);
      bulbs = new InstancedMesh(shapes.bulb, look.bulb, spots.length);
      const matrix = new Matrix4();
      spots.forEach(([x, z], i) => bulbs!.setMatrixAt(i, matrix.makeTranslation(x, band / 2, mid + z)));
      bulbs.frustumCulled = false;
      hinge.add(bulbs);
      owned.push(bulbs);
    }

    const glowing = new Color(decor.glow);
    const light = new PointLight(glowing, 0, 7, 1.4);
    light.position.set(0, FLOOR + 0.7, 0.2);
    const glow = new Sprite(
      new SpriteMaterial({
        map: soft,
        color: glowing,
        blending: AdditiveBlending,
        depthWrite: false,
        opacity: 0,
      }),
    );
    glow.position.set(0, H + 0.1, 0.1);
    group.add(light, glow);
    const beamsMaterial = new MeshBasicMaterial({
      map: beams,
      color: glowing.clone().lerp(new Color(0xffffff), 0.25),
      blending: AdditiveBlending,
      depthWrite: false,
      transparent: true,
      side: DoubleSide,
      opacity: 0,
    });
    const rays = add(shapes.rays, beamsMaterial, 0, FLOOR + 1.3, 0);

    const random = seeded(`${view.key}:sparks`);
    const seeds = new Float32Array(SPARKS * 4);
    for (let i = 0; i < SPARKS; i++)
      seeds.set([(random() - 0.5) * (W - 0.8), (random() - 0.5) * (D - 0.8), 0.18 + random() * 0.3, random()], i * 4);
    const swarm = new BufferGeometry();
    swarm.setAttribute('position', new BufferAttribute(new Float32Array(SPARKS * 3), 3));
    swarm.setAttribute('color', new BufferAttribute(new Float32Array(SPARKS * 3), 3));
    const sparks = new Points(
      swarm,
      new PointsMaterial({
        map: soft,
        size: 0.16,
        vertexColors: true,
        blending: AdditiveBlending,
        depthWrite: false,
        transparent: true,
      }),
    );
    sparks.frustumCulled = false;
    group.add(sparks);

    const shadow = new MeshBasicMaterial({ map: soft, color: 0x000000, transparent: true, depthWrite: false });
    const floor = new Mesh(shapes.shadow, shadow);
    floor.position.set(0, GROUND + 0.004, 0.35);
    scene.add(floor);
    owned.push(glow.material, beamsMaterial, swarm, sparks.material, shadow);

    const rig: Rig = {
      index,
      values: view.stacks.map(([value]) => value),
      hinge,
      tassel,
      light,
      glow,
      rays,
      beams: beamsMaterial,
      sparks,
      seeds,
      shadow,
      lid: { x: 0, v: 0 },
      hover: 0,
      px: 0,
      revealAt: null,
      flareAt: Infinity,
      fliers: [],
      bulbs,
      spark: decor.spark,
    };
    return { group, rig };
  }

  /**
   * The balance's table: a sweep of the theme's felt whose edge runs along
   * the stacks' arc, fading out behind them and toward its ends, with a line
   * and a padded rail in front, both tapering away; `width` the stacks' span.
   */
  function table(width: number, root: Group, owned: { dispose(): void }[], theme: ChipTheme) {
    const colours = CHEST_DECOR[theme].table;
    const radius = TABLE + EDGE;
    const reach = Math.asin(Math.min(1, (width / 2 + 3) / radius));
    const fade = texture(tableFade(reach), false);
    const ends = texture(endsFade(), false);
    const seen = { transparent: true, depthWrite: false };
    const felt = new MeshStandardMaterial({ ...seen, color: colours.felt, roughness: 1, alphaMap: fade });
    const gilt = new MeshStandardMaterial({
      ...seen,
      color: colours.line,
      metalness: 1,
      roughness: 0.3,
      alphaMap: fade,
    });
    const rail = new MeshPhysicalMaterial({
      transparent: true,
      color: colours.rail,
      roughness: 0.55,
      sheen: 0.6,
      sheenColor: colours.line,
      sheenRoughness: 0.5,
      clearcoat: 0.25,
      clearcoatRoughness: 0.45,
      alphaMap: ends,
    });
    // Rotated flat, a circle's angle θ points to z = -r sin θ: the front is at 3π/2.
    const sweep = new CircleGeometry(radius, 96, 1.5 * Math.PI - reach, 2 * reach).rotateX(-Math.PI / 2);
    const line = new RingGeometry(radius - 0.32, radius - 0.28, 96, 1, 1.5 * Math.PI - reach, 2 * reach).rotateX(
      -Math.PI / 2,
    );
    // A torus's arc, stood flat, starts at +x and runs toward +z: turned to centre on the front.
    const pad = new TorusGeometry(radius, 0.14, 12, 96, 2 * reach).rotateX(Math.PI / 2).rotateY(reach - Math.PI / 2);
    for (const [shape, material, y] of [
      [sweep, felt, -0.002],
      [line, gilt, 0.002],
      [pad, rail, 0.04],
    ] as const) {
      const mesh = new Mesh(shape, material);
      mesh.position.set(0, y, -TABLE);
      root.add(mesh);
      owned.push(shape, material);
    }
    owned.push(fade, ends);
  }

  function build(view: ChipView, signature: string, index: number, theme: ChipTheme): Picture {
    const scene = new Scene();
    scene.environment = environment;
    scene.environmentIntensity = 0.8;
    const sun = new DirectionalLight(0xfff1dc, 1.8);
    sun.position.set(-4, 9, 7);
    scene.add(sun);
    const root = new Group();
    scene.add(root);
    const camera = new PerspectiveCamera(30, 1, 0.1, 200);
    const phase = seeded(view.key)() * 2 * Math.PI;
    const owned: { dispose(): void }[] = [];
    const base = { key: view.key, signature, scene, camera, root, phase, loose: [], owned, theme };
    if (!view.chest) {
      // A warm lamp over the table (and every scene has the same lights, so the shared materials never switch programs).
      const lamp = new PointLight(0xffd59a, 6, 14, 1.4);
      lamp.position.set(0, 4, 1.5);
      scene.add(lamp);
      const meshes = instance(stackSpots(view), root, theme);
      const width = Math.max(1, view.stacks.length) * 2.35 + 0.6;
      table(width, root, owned, theme);
      return { ...base, rig: null, meshes, width, height: 3.6, target: new Vector3(0, 1, -0.1), from: STACKS_FROM };
    }
    const { group, rig } = chest(view, index, scene, owned, theme);
    root.add(group);
    const meshes = instance(chestSpots(view), root, theme);
    return { ...base, rig, meshes, width: W + 1, height: 6.8, target: new Vector3(0, 2.05, 0.1), from: CHEST_FROM };
  }

  function drop(picture: Picture) {
    for (const mesh of picture.meshes) mesh.dispose();
    for (const thing of picture.owned) thing.dispose();
    picture.scene.clear();
  }

  /** The pictures, rebuilt when what they show changes, kept otherwise. */
  const pictures = new Map<string, Picture>();
  function sync([views, theme]: readonly [readonly ChipView[], ChipTheme]) {
    const keys = new Set(views.map((view) => view.key));
    for (const [key, picture] of pictures) {
      if (keys.has(key)) continue;
      drop(picture);
      pictures.delete(key);
    }
    views.forEach((view, index) => {
      const signature = JSON.stringify([view.stacks, view.chest, !!view.premium, theme]);
      const old = pictures.get(view.key);
      if (old?.signature === signature) return;
      if (old) drop(old);
      pictures.set(view.key, build(view, signature, index, theme));
    });
    queue();
  }

  /** How far a lifted chip is out at `t`, from 0 (in its stack) to 1 (shown): eased, at once for reduced motion. */
  function progress(loose: Loose, t: number) {
    const k = still() ? 1 : Math.min(1, (t - loose.at) / LIFT);
    const eased = 1 - (1 - k) ** 3;
    return loose.back ? loose.back.p * (1 - eased) : eased;
  }

  /** Lifts the top chip of `stack`: the instance hides, a chip of its own takes its place and rises. */
  function lift(picture: Picture, stack: InstancedMesh, t: number) {
    const chip = new Mesh(stack.geometry, stack.material);
    picture.root.add(chip);
    stack.count--;
    const spot = stack.userData.top as Spot;
    picture.loose.push({ chip, stack, spot, at: t, turn: spot.turn, back: null });
  }

  /** Sends a lifted chip back down, from where it is now, unwinding its turn to the nearest one that lands as it lay. */
  function putBack(loose: Loose, t: number) {
    const { spot, turn } = loose;
    loose.back = { p: progress(loose, t), turn: spot.turn + wrap(turn - spot.turn) };
    loose.at = t;
  }

  const [stand, spin, lean] = [new Quaternion(), new Quaternion(), new Quaternion()];
  /**
   * Places a lifted chip `p` of the way out: it rises first (with a hop),
   * then comes forward, growing and standing up to face the camera, and
   * turns slowly once up, about its own upright axis so its print stays
   * upright; going back, it unwinds its turn as it settles.
   */
  function place(loose: Loose, p: number, t: number, show: Vector3, size: number) {
    const { chip, spot, back } = loose;
    const forward = p ** 3;
    chip.position.set(
      spot.x + (show.x - spot.x) * forward,
      spot.y + (show.y - spot.y) * p ** 2 + HOP * Math.sin(Math.PI * p),
      spot.z + (show.z - spot.z) * forward,
    );
    chip.scale.setScalar(spot.scale + (size - spot.scale) * p);
    loose.turn = back
      ? spot.turn + (back.turn - spot.turn) * (back.p && p / back.p)
      : spot.turn * (1 - p) + (still() ? 0 : SPIN * (t - loose.at) * p);
    // Stood up, turned about the vertical, then leant back: applied right to left.
    stand.setFromAxisAngle(X_AXIS, (Math.PI / 2) * p);
    spin.setFromAxisAngle(Y_AXIS, loose.turn);
    lean.setFromAxisAngle(X_AXIS, LEAN * p);
    chip.quaternion.copy(lean).multiply(spin).multiply(stand);
  }

  /** The card the pointer is over (`x` from -1 at its start to 1 at its end), and the one focus is in. */
  let pointer: { key: string; x: number } | null = null;
  let focused: string | null = null;
  function point(event: PointerEvent) {
    const card = (event.target as Element).closest<HTMLElement>('[data-chip-hover]');
    if (!card) {
      pointer = null;
      return;
    }
    const r = card.getBoundingClientRect();
    pointer = { key: card.dataset.chipHover!, x: ((event.clientX - r.left) / r.width) * 2 - 1 };
  }
  const leave = () => (pointer = null);
  const focus = (event: FocusEvent) =>
    (focused = (event.target as Element).closest<HTMLElement>('[data-chip-hover]')?.dataset.chipHover ?? null);
  const blur = () => (focused = null);

  /**
   * Moves a chest at `t`, `dt` after the last frame: its lid springs toward
   * where it should be (shut until it opens, ajar at rest, wide open under
   * the pointer, flapping while its purchase waits), the chest lifts and
   * turns to the pointer, its light, glow and rays follow the lid and flare
   * as it opens or sells, its sparks rise, its tassel swings, and the chips
   * a purchase threw out fly, bounce once and go.
   */
  function animate(picture: Picture, rig: Rig, t: number, dt: number) {
    const ease = Math.min(1, dt * 5);
    const over = pointer?.key === picture.key;
    rig.hover += ((over || focused === picture.key ? 1 : 0) - rig.hover) * ease;
    rig.px += ((over ? pointer!.x : 0) - rig.px) * ease;
    const rattle = props.busy === picture.key ? Math.max(0, Math.sin(t * 4.4)) ** 6 : 0;
    if (still()) rig.lid = { x: AJAR, v: 0 };
    else {
      const open = rig.revealAt !== null && t >= rig.revealAt;
      const to = open ? AJAR + (1 - AJAR) * rig.hover - 0.16 * rattle : 0;
      rig.lid.v += (SPRING.stiff * (to - rig.lid.x) - SPRING.damp * rig.lid.v) * dt;
      rig.lid.x += rig.lid.v * dt;
    }
    rig.hinge.rotation.x = -OPEN * rig.lid.x;
    picture.root.rotation.y += 0.3 * rig.px * rig.hover;
    picture.root.position.set(0.035 * Math.sin(t * 40) * rattle, 0.14 * rig.hover + 0.06 * rattle, 0);
    rig.shadow.opacity = 0.75 - 0.3 * rig.hover;

    const shine = Math.max(0, Math.min(1.15, rig.lid.x / AJAR));
    const flare = t >= rig.flareAt ? Math.exp(-(t - rig.flareAt) * 1.8) : 0;
    const lit = shine * (1 + 0.45 * rig.hover + 1.6 * flare);
    rig.light.intensity = 4 * lit;
    rig.glow.material.opacity = Math.min(1, 0.5 * lit);
    rig.glow.scale.set(W * (1.05 + 0.25 * flare), H * (1.5 + 0.5 * flare), 1);
    rig.beams.opacity = Math.min(1, 0.3 * lit * (0.85 + 0.15 * Math.sin(t * 3.1 + picture.phase)));
    rig.rays.rotation.y = t * 0.22;

    const position = rig.sparks.geometry.attributes.position as BufferAttribute;
    const colour = rig.sparks.geometry.attributes.color as BufferAttribute;
    for (let i = 0; i < SPARKS; i++) {
      const [x, z, speed, offset] = [0, 1, 2, 3].map((k) => rig.seeds[i * 4 + k]!) as [number, number, number, number];
      const life = (t * speed * (1 + 1.5 * flare) + offset) % 1;
      position.setXYZ(i, x + 0.12 * Math.sin(t * 1.7 + offset * 40), FLOOR + 0.15 + life * (2.2 + 0.6 * rig.hover), z);
      const bright = Math.sin(Math.PI * life) * Math.min(1.4, 0.55 * lit);
      colour.setXYZ(i, bright * rig.spark[0], bright * rig.spark[1], bright * rig.spark[2]);
    }
    position.needsUpdate = colour.needsUpdate = true;

    // The marquee chases round, one bulb in three lit, faster while the purchase waits; all lit in a flare.
    if (rig.bulbs) {
      const step = Math.floor(t * (6 + 10 * rattle));
      for (let i = 0; i < rig.bulbs.count; i++) {
        const on = (i + step) % 3 === 0 || flare > 0.3;
        rig.bulbs.setColorAt(i, on ? BULB_ON : BULB_OFF);
      }
      rig.bulbs.instanceColor!.needsUpdate = true;
    }

    rig.tassel.rotation.z = 0.07 * Math.sin(t * 1.6 + picture.phase) + 0.12 * Math.sin(t * 9) * rattle;
    rig.tassel.rotation.x = 0.05 * Math.sin(t * 1.1 + picture.phase) - 0.02 * rig.lid.v;

    rig.fliers = rig.fliers.filter((flier) => {
      if (t < flier.at) return true;
      const { chip, v } = flier;
      chip.visible = true;
      v.y -= GRAVITY * dt;
      chip.position.addScaledVector(v, dt);
      if (chip.position.y < GROUND + 0.04 && v.y < 0) {
        chip.position.y = GROUND + 0.04;
        v.set(v.x * 0.6, -v.y * 0.35, v.z * 0.6);
        flier.spin *= 0.5;
      }
      chip.rotateOnAxis(flier.axis, flier.spin * dt);
      if (t - flier.at < 2.6) return true;
      picture.root.remove(chip);
      return false;
    });
  }

  throwOut = (key: string) => {
    const picture = pictures.get(key);
    const rig = picture?.rig;
    if (!picture || !rig || still()) return;
    const t = clock();
    rig.flareAt = t;
    rig.lid.v += 3;
    for (let i = 0; i < THROWN; i++) {
      const piece = new Mesh(chip, materialsOf(rig.values[i % rig.values.length]!, picture.theme));
      piece.scale.setScalar(CHEST_CHIP);
      piece.position.set((Math.random() - 0.5) * 2.4, FLOOR + 0.4, (Math.random() - 0.5) * 1.2);
      piece.visible = false;
      picture.root.add(piece);
      rig.fliers.push({
        chip: piece,
        v: new Vector3((Math.random() - 0.5) * 3, 5.5 + Math.random() * 2, 1.2 + Math.random() * 2.2),
        axis: new Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize(),
        spin: 6 + Math.random() * 8,
        at: t + i * 0.035,
      });
    }
    queue();
  };

  /** Sways the picture (and moves a chest) at `t` seconds, frames it for its box's shape, and places its lifted chips. */
  const aim = new Vector3();
  const show = new Vector3();
  function pose(picture: Picture, t: number, dt: number, aspect: number) {
    picture.root.rotation.y = 0.07 * Math.sin(t * 0.45 + picture.phase);
    if (picture.rig) animate(picture, picture.rig, t, dt);
    let out = 0;
    picture.loose = picture.loose.filter((loose) => {
      const p = progress(loose, t);
      if (loose.back && p <= 0) {
        // Landed: back into its stack.
        picture.root.remove(loose.chip);
        loose.stack.count++;
        return false;
      }
      out = Math.max(out, Math.sin(Math.PI * p));
      return true;
    });
    const { camera } = picture;
    camera.aspect = aspect;
    const half = (camera.fov * Math.PI) / 360;
    const across = Math.atan(Math.tan(half) * aspect);
    const height = picture.height + BACK_OFF.height * out;
    const distance = Math.max(height / 2 / Math.tan(half), picture.width / 2 / Math.tan(across)) * 1.06;
    aim.copy(picture.target).setY(picture.target.y + BACK_OFF.rise * out);
    camera.position.copy(picture.from).multiplyScalar(distance).add(aim);
    camera.lookAt(aim);
    camera.updateProjectionMatrix();
    if (!picture.loose.length) return;
    // Where a shown chip stands, on the line of sight (in the swaying picture's terms), and its size there.
    picture.root.updateMatrixWorld();
    picture.root.worldToLocal(show.copy(picture.from).multiplyScalar(NEAR).add(aim));
    const size = SIZE * (distance - NEAR) * Math.tan(half);
    for (const loose of picture.loose) place(loose, progress(loose, t), t, show, size);
  }

  /**
   * A click on the balance's stacks, which the canvas lets through to its
   * box: a stack lifts its top chip (any other chip out goes back), the
   * chip out (or its stack) goes back, and so does a click beside them.
   */
  const ray = new Raycaster();
  function pick(event: MouseEvent) {
    const box = (event.target as Element).closest<HTMLElement>('[data-chip-view]');
    const picture = box && pictures.get(box.dataset.chipView!);
    if (!picture || picture.rig) return;
    const r = box.getBoundingClientRect();
    ray.setFromCamera(
      new Vector2(((event.clientX - r.left) / r.width) * 2 - 1, -((event.clientY - r.top) / r.height) * 2 + 1),
      picture.camera,
    );
    const hit = ray.intersectObjects([...picture.meshes, ...picture.loose.map((loose) => loose.chip)], false)[0]
      ?.object;
    const t = clock();
    // A chip on its way down lands first: a click on it, or its stack, waits.
    const held = hit && picture.loose.find((loose) => loose.chip === hit || loose.stack === hit);
    for (const loose of picture.loose) if (!loose.back && (loose === held || !held)) putBack(loose, t);
    if (!held && hit instanceof InstancedMesh) lift(picture, hit, t);
    queue();
  }

  let frame = 0;
  let last = 0;
  function draw(time: number) {
    frame = 0;
    const box = element.getBoundingClientRect();
    const area = props.scroller?.getBoundingClientRect();
    renderer.setScissorTest(false);
    renderer.clear();
    if (area) {
      renderer.setScissorTest(true);
      const t = still() ? 0 : time / 1000;
      const dt = Math.min(0.05, Math.max(0, t - last));
      last = t;
      for (const picture of pictures.values()) {
        const target = props.scroller!.querySelector(`[data-chip-view="${CSS.escape(picture.key)}"]`);
        if (!target) continue;
        const r = target.getBoundingClientRect();
        // The part that shows: inside the canvas and the scrolling area both. WebGL counts from the bottom.
        const left = Math.max(r.left, area.left, box.left);
        const right = Math.min(r.right, area.right, box.right);
        const top = Math.max(r.top, area.top, box.top);
        const bottom = Math.min(r.bottom, area.bottom, box.bottom);
        if (r.width < 1 || r.height < 1 || right <= left || bottom <= top) continue;
        renderer.setViewport(r.left - box.left, box.bottom - r.bottom, r.width, r.height);
        renderer.setScissor(left - box.left, box.bottom - bottom, right - left, bottom - top);
        // A chest opens the first time it shows, after the ones before it.
        if (picture.rig?.revealAt === null) {
          picture.rig.revealAt = t + 0.2 + 0.15 * picture.rig.index;
          picture.rig.flareAt = picture.rig.revealAt + 0.15;
        }
        pose(picture, t, dt, r.width / r.height);
        renderer.render(picture.scene, picture.camera);
      }
    }
    if (!still() && !document.hidden) frame = requestAnimationFrame(draw);
  }
  function queue() {
    frame ||= requestAnimationFrame(draw);
  }

  let size = '';
  const resize = new ResizeObserver(() => {
    const next = `${element.clientWidth}x${element.clientHeight}`;
    if (next !== size) {
      size = next;
      renderer.setSize(element.clientWidth, element.clientHeight, false);
    }
    queue();
  });
  resize.observe(element);
  /**
   * The scrolling area: its scroll and its content's size move the boxes, so
   * the pictures follow; its clicks reach the stacks, its pointer and focus
   * the chests.
   */
  let followed: HTMLElement | null = null;
  const listeners = [
    ['scroll', queue],
    ['click', pick],
    ['pointermove', point],
    ['pointerleave', leave],
    ['focusin', focus],
    ['focusout', blur],
  ] as const;
  function listen(scroller: HTMLElement | null, on: boolean) {
    for (const [name, listener] of listeners)
      if (on) scroller?.addEventListener(name, listener as EventListener, { passive: true });
      else scroller?.removeEventListener(name, listener as EventListener);
  }
  function follow(scroller: HTMLElement | null) {
    listen(followed, false);
    followed = scroller;
    listen(scroller, true);
    if (scroller) resize.observe(scroller);
    if (scroller?.firstElementChild) resize.observe(scroller.firstElementChild);
    queue();
  }
  document.addEventListener('visibilitychange', queue);
  renderer.domElement.addEventListener('webglcontextrestored', queue);

  let gone = false;
  const stop: (() => void)[] = [];
  dispose = () => {
    gone = true;
    for (const end of stop) end();
    cancelAnimationFrame(frame);
    resize.disconnect();
    listen(followed, false);
    document.removeEventListener('visibilitychange', queue);
    renderer.domElement.removeEventListener('webglcontextrestored', queue);
    for (const picture of pictures.values()) drop(picture);
    pictures.clear();
    chip.dispose();
    for (const shape of Object.values(shapes)) shape.dispose();
    for (const materials of chipMaterials.values())
      for (const material of new Set(materials)) {
        for (const map of new Set([material.map, material.bumpMap, material.metalnessMap, material.roughnessMap]))
          map?.dispose();
        material.dispose();
      }
    for (const dress of dresses.values())
      for (const material of Object.values(dress)) {
        for (const map of new Set([material.map, 'metalnessMap' in material ? material.metalnessMap : null]))
          map?.dispose();
        material.dispose();
      }
    soft.dispose();
    beams.dispose();
    environment.dispose();
    pmrem.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  };

  // The faces print their values in the page's font: wait for it.
  await document.fonts.ready;
  if (gone) return;
  stop.push(
    watch(() => [props.views, props.theme] as const, sync, { deep: true, immediate: true }),
    watch(() => props.scroller, follow, { immediate: true }),
  );
});

onBeforeUnmount(() => dispose());
</script>

<template>
  <div ref="host" class="chip-scene" aria-hidden="true" />
</template>

<style scoped>
.chip-scene :deep(canvas) {
  display: block;
  width: 100%;
  height: 100%;
}
</style>
