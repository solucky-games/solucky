<script setup lang="ts">
import { oddsOf, type Tap } from '@solucky/client';
import {
  AdditiveBlending,
  Box3,
  CatmullRomCurve3,
  BoxGeometry,
  BufferGeometry,
  CanvasTexture,
  Color,
  CylinderGeometry,
  DirectionalLight,
  Euler,
  ExtrudeGeometry,
  Group,
  InstancedMesh,
  LatheGeometry,
  LinearInterpolant,
  type Material,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  NearestFilter,
  Object3D,
  OctahedronGeometry,
  Path,
  PCFShadowMap,
  PerspectiveCamera,
  Plane,
  PlaneGeometry,
  PMREMGenerator,
  Quaternion,
  Raycaster,
  RepeatWrapping,
  Scene,
  Shape,
  ShapeGeometry,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
  type Texture,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

import type { ChipLook } from '~/utils/chips';
import type { Room } from '~/utils/rooms';
import type { OutsideBet } from '~/utils/roulette';

/**
 * The roulette as one casino table in 3D, edge to edge: the wheel set into
 * the felt at one end, and the layout printed on the felt beside it, side by side on a wide screen, the
 * wheel above it on a tall one. The layout is `Felt.vue`'s: the numbers ten to
 * a row on their pockets' colours between brass lines, the outside bets under
 * them, each with its odds. A tap on a number or a box stakes the chip in
 * hand (`add`); a mouse over one lights it (`hover`). Your chips about to be
 * placed stand on their bets as stacks of chips, dropping on as you tap; the
 * numbers your bets win on glow gold on the felt and on the wheel; a brass and
 * crystal dolly stands where the ball last came to rest.
 *
 * The camera frames the table in the band the page's overlays leave free
 * (`inset`), favouring the layout on a tall screen. While the ball runs and
 * lands it moves in on the wheel; a few seconds after the ball comes to rest
 * (`landed`) it goes back, and the dolly drops on the number. It holds
 * still under the mouse, so a bet never slides from under it. On the first load it flies in from high over the table. A win
 * (`celebrate`) rains chips on the felt round its number. The ball's drop and
 * hops (`ball`) and each chip landing on a stack (`chip`) are emitted, for the
 * page's sounds. The bets placed stand on the felt too: yours as your chips
 * under the ones about to be placed, the other players' as smaller, darker
 * stacks at a corner of their bets. The room (`room`, utils/rooms.ts) dresses
 * the table and what is round it: its colours (main.css's `[data-room]`), its
 * floor, its lights and its props. The dish over the turret (the default slot) follows the
 * wheel on screen. Under reduced motion nothing moves: the camera holds the table, the
 * wheel stands still and the ball is simply in its pocket. It draws only
 * while on screen. The canvas is hidden from screen readers: the HTML felt
 * stays in the page for them and for the keyboard, shown over the table while
 * it has focus. Without WebGL, the flat wheel and the felt instead.
 */
const props = defineProps<{
  /** How many pockets the wheel has. */
  ring: number;
  /** The ball runs round the track, waiting for the draw. */
  spinning: boolean;
  /** The pocket the ball comes to rest in; a new `key` is a new draw. */
  result: { key: string; number: number } | null;
  /** The numbers your bets win on: they glow gold, on the wheel and the layout. */
  marked: ReadonlySet<number>;
  /** The house's edge, in basis points: the odds are the fair ones less it. */
  edgeBps: number;
  /** What the bets you placed win if the ball stops on each number. */
  mine: readonly bigint[];
  /** Your chips about to be placed, where you put them. */
  taps: readonly Tap[];
  /** Your bets already placed on the round on the felt, as chips. */
  placed: readonly Tap[];
  /** The other players' bets on it, as chips. */
  others: readonly Tap[];
  /** The room the table stands in. */
  room: Room;
  /** Bets are taken. */
  open: boolean;
  /** Where the ball rests after the last spin: the dolly stands there. */
  drawn: number | null;
  /** The numbers the bet under the mouse covers. */
  lit: ReadonlySet<number>;
  /** The canvas's pixels under the page's overlays, at its top and its foot: the camera frames the band between. */
  inset?: { top: number; bottom: number };
  /** A win to celebrate; a new `key` rains chips round its number (more, and a brass flare, for the jackpot). */
  celebrate?: { key: string; number: number; jackpot: boolean } | null;
}>();
const emit = defineEmits<{
  add: [numbers: number[]];
  hover: [numbers: number[] | null];
  landed: [number: number];
  /** The ball leaves the track (`drop`), then hits a fret on each of its three hops (`bounce`). */
  ball: [phase: 'drop' | 'bounce'];
  /** A chip about to be placed lands on its stack. */
  chip: [];
}>();
const { t, locale } = useI18n();
const intl = useIntlLocale();
const { chips: chipTheme } = useTheme();
const multiple = computed(() => new Intl.NumberFormat(intl.value, { maximumFractionDigits: 2 }));
const odds = (count: number) => `×${multiple.value.format(oddsOf(count, props.edgeBps))}`;
const nameOf = (bet: OutsideBet) =>
  bet.name ? t(`roulette.${bet.name}`) : `${formatNumber(bet.numbers[0]!)}–${formatNumber(bet.numbers.at(-1)!)}`;

const root = useTemplateRef<HTMLElement>('root');
const host = useTemplateRef<HTMLElement>('host');
/** No WebGL: the flat wheel and felt instead. */
const fallback = ref(false);
/** On a touch screen the finger hides the cell it presses: its number and odds show over it. */
const tip = ref<{ text: string; x: number; y: number } | null>(null);
const free = computed(() => ({
  '--free-top': `${props.inset?.top ?? 0}px`,
  '--free-bottom': `${props.inset?.bottom ?? 0}px`,
}));

/** Degrees per second: the wheel at rest and spinning, the ball at full run. */
const WHEEL_IDLE = 360 / 40;
const WHEEL_SPIN = 360 / 6;
const BALL_RUN = 360 / 0.9;
/** How long the ball takes to come to rest once the pocket is known, and how long its pocket glows then. */
const LANDING_MS = 5_200;
const FLASH_MS = 2_400;
/** The landing's shares: on the track until `DROP`, bouncing in until `SETTLE`, then rocking still in the pocket. */
const DROP = 0.58;
const SETTLE = 0.9;
const DEG = Math.PI / 180;

/**
 * Sizes, the bowl's radius being 1: the ball, and its distance from the axis
 * on the track and at rest in a pocket. A hundred pockets are narrow (0.042):
 * a true-to-scale ball is a speck from the table's frame, so this one is
 * larger and rests on its pocket's frets, a glow round it.
 */
const BALL = 0.034;
const TRACK = 0.906;
const REST = 0.67;
/** The ball's centre over the surfaces, by its distance from the axis: on two frets (tops at -0.1, 0.042 apart), the number ring, the track's foot, the track. */
const PATH = new LinearInterpolant(
  Float32Array.of(REST, 0.74, 0.83, TRACK),
  Float32Array.of(-0.073, -0.056, -0.034, 0.004),
  1,
);
const heightAt = (r: number) => PATH.evaluate(r)[0]!;
/** Outlines turned on a lathe, as [radius, height], walked outside in, over the top. */
const BOWL = [
  [1, -0.2],
  [1, 0.03],
  [0.99, 0.06],
  [0.97, 0.075],
  [0.945, 0.07],
  [0.935, 0.055],
];
const TRACK_SLOPE = [
  [0.935, 0.055],
  [0.93, -0.01],
  [0.925, -0.025],
  [0.83, -0.07],
];
const NUMBERS = [
  [0.83, -0.075],
  [0.74, -0.09],
];
const POCKETS = [
  [0.74, -0.09],
  [0.735, -0.125],
  [0.6, -0.125],
  [0.595, -0.095],
];
/** A pocket's glow, a hair over its number and into it. */
const SECTOR = [
  [0.828, -0.073],
  [0.741, -0.087],
  [0.737, -0.122],
  [0.598, -0.122],
];
const CONE = [
  [0.595, -0.095],
  [0.58, -0.085],
  [0.45, -0.06],
  [0.3, -0.035],
  [0.16, -0.016],
];
const TURRET = [
  [0.16, -0.016],
  [0.16, -0.004],
  [0.13, 0.008],
  [0.07, 0.02],
  [0.045, 0.035],
  [0.03, 0.06],
  [0.028, 0.09],
  [0.04, 0.1],
  [0.04, 0.11],
  [0.028, 0.12],
  [0.02, 0.14],
  [0.03, 0.16],
  [0.022, 0.178],
  [0, 0.185],
];
/** The wheel's wooden housing, set into the felt round the bowl (`HOUSE` its radius), and the hole cut in the felt under it. */
const HOUSING = [
  [1.15, -0.05],
  [1.15, 0.012],
  [1.13, 0.03],
  [1, 0.036],
];
const HOUSE = 1.15;
const HOLE = 1.1;
/** The dish over the turret, its radius on the wheel: the slot's place. */
const DISH = 0.45;

/**
 * The layout, in the same units: a number's square (`CELL`, a `LINE` of
 * brass between two), ten to a row; the strip over them with what a number
 * pays, the gap under them and an outside bet's row. Printed at `PX` canvas
 * pixels to a unit, its glow at `GLOW_PX`.
 */
const CELL = 0.24;
const LINE = 0.012;
const COLS = 10;
const HEAD = 0.17;
const GAP = 0.07;
const ROW = 0.3;
const PX = 420;
const GLOW_PX = 100;
/** The table round them: the gap between the wheel and the layout, the felt past them, its corners, the padded rail and its rounding, and the rail's top. */
const SEP = 0.4;
const PAD = 0.34;
const CORNER = 0.3;
const RAIL = 0.2;
const BEVEL = 0.07;
const RAIL_TOP = 0.1;
const RAIL_DEPTH = 0.3;
/** The floor under the table, and the felt's weave: one tile of it, in units. */
const FLOOR = -0.6;
const WEAVE = 0.6;

/** The camera's vertical field of view, in degrees. */
const FOV = 30;
/**
 * The camera's heights over the felt, in degrees: the table's frame side by
 * side and one above the other, and the close-up on the wheel, taken this
 * far round it. On a tall screen the table's frame holds the layout alone:
 * the wheel shows above it, under what floats over the table; where what
 * floats leaves the layout too short a band to fill the screen's width (a
 * phone), the camera comes down, to `TABLE_LOW` at most, so it does.
 */
const TABLE_WIDE = 52;
const TABLE_TALL = 50;
const TABLE_LOW = 36;
const CLOSE = 36;
const CLOSE_TURN = -14;
/** The share of the free band (in clip space, 2 across) left round a frame. */
const MARGIN = 0.04;
/** A wide band, at least this much wider than tall, sets the wheel beside the layout. */
const WIDE = 1.15;
/**
 * The camera's moves: how long the close-up holds once the ball rests, how
 * fast it eases (per second) and its slow sway round the wheel, in degrees.
 */
const HOLD_MS = 3_000;
const EASE = 1.6;
const ORBIT = 8;
/** The first load's flight: from this high and this far round, this much further off than the table's frame, over this long. */
const INTRO_ELEV = 82;
const INTRO_TURN = 30;
const INTRO_FAR = 2.4;
const INTRO_MS = 1_800;

/**
 * A chip: its radius and thickness, the tallest stack shown, and its drop
 * (from `FALL` over the felt, a bounce) and lift when taken back. Chips a
 * tap adds at once fall one after another, `STAGGER` apart.
 */
const CHIP_R = 0.085;
const CHIP_H = 0.022;
const STACK = 12;
const FALL = 0.45;
const CHIP_DROP_MS = 600;
const CHIP_LEAVE_MS = 260;
const STAGGER = 70;
/**
 * A win's shower: how many chips (a jackpot's), how far round the number they
 * fall and over how long they start, the pull on them (units a second
 * squared), how much of its speed a chip keeps off the felt, how long one
 * lies before it fades, and how long the jackpot's flare lasts.
 */
const SHOWER = 40;
const JACKPOT_SHOWER = 120;
const SPREAD = 0.5;
const JACKPOT_SPREAD = 0.9;
const SHOWER_MS = 700;
const JACKPOT_SHOWER_MS = 1_400;
const GRAVITY = 12;
const RESTITUTION = 0.45;
const LIFE = 3;
const FLARE_MS = 2_400;
/** The dolly's outline, as the lathe turns it, its drop and how long it takes. */
const DOLLY = [
  [0.055, 0],
  [0.055, 0.012],
  [0.045, 0.02],
  [0.02, 0.03],
  [0.013, 0.07],
  [0.03, 0.084],
  [0, 0.088],
];
const DOLLY_FALL = 0.7;
const DOLLY_MS = 800;
/** How far a press may move and still be a tap, in pixels. */
const SLOP = 10;

const MONO = '"JetBrains Mono", ui-monospace, monospace';
const FONT = `600 32px ${MONO}`;
const BOLD = `800 32px ${MONO}`;
const UP = new Vector3(0, 1, 0);

/**
 * Each room's lights and what stands round its table: the lamp over it and
 * the light from behind, a trim along the rail (brass, or a neon tube), red
 * lanterns hanging round it, and pools of light (their colours) sweeping
 * the floor. The carpet is `paintCarpet`'s, a tile `CARPET` units wide.
 */
const ROOM_LOOK: Record<
  Room,
  { lamp: number; back: number; trim: 'brass' | 'neon' | null; lanterns: boolean; pools: number[] }
> = {
  classic: { lamp: 0xfff1de, back: 0xdfe8ff, trim: null, lanterns: false, pools: [] },
  vegas: { lamp: 0xffedd0, back: 0xe2ccff, trim: 'brass', lanterns: false, pools: [0xffcf73, 0xff6fb0, 0x6fd8ff] },
  macau: { lamp: 0xffdcb4, back: 0xffb08a, trim: 'brass', lanterns: true, pools: [0xff9a3d, 0xffc861] },
  velvet: { lamp: 0xffd6ee, back: 0x9fd6ff, trim: 'neon', lanterns: false, pools: [0xff3fa4, 0x7a4dff, 0x2fd4ff] },
};
const CARPET = 1.2;
/**
 * Where the lanterns hang, in halves of the table across and along from its
 * middle (behind it and down its sides, never between it and the camera),
 * past its rail; and a lantern's outline, as the lathe turns it.
 */
const LANTERN_SPOTS = [
  [-1, 0],
  [-1, -0.7],
  [-0.5, -1],
  [0, -1],
  [0.5, -1],
  [1, -0.7],
  [1, 0],
];
const LANTERN_OUT = 0.7;
const LANTERN = [
  [0, -0.12],
  [0.06, -0.115],
  [0.1, -0.08],
  [0.115, 0],
  [0.1, 0.08],
  [0.06, 0.115],
  [0, 0.12],
];

/**
 * A room's carpet, one seamless tile of it (what crosses an edge is drawn at
 * both): Las Vegas's medallions and stars on plum, Macau's gold coins and
 * clouds on red, the Velvet Club's dark dance floor with a few tiles lit.
 */
function paintCarpet(g: CanvasRenderingContext2D, room: Room) {
  const s = g.canvas.width;
  const h = s / 2;
  const corners = [
    [0, 0],
    [s, 0],
    [0, s],
    [s, s],
  ];
  const edges = [
    [h, 0],
    [h, s],
    [0, h],
    [s, h],
  ];
  const ring = (x: number, y: number, r: number, colour: string, width: number) => {
    g.strokeStyle = colour;
    g.lineWidth = width;
    g.beginPath();
    g.arc(x, y, r, 0, 2 * Math.PI);
    g.stroke();
  };
  const star = (x: number, y: number, r: number, points: number, colour: string) => {
    g.fillStyle = colour;
    g.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const a = (i * Math.PI) / points;
      const d = i % 2 ? r * 0.42 : r;
      g.lineTo(x + d * Math.sin(a), y - d * Math.cos(a));
    }
    g.fill();
  };
  if (room === 'vegas') {
    g.fillStyle = '#26092f';
    g.fillRect(0, 0, s, s);
    g.globalAlpha = 0.5;
    for (let i = -1; i <= 1; i++) {
      g.strokeStyle = '#3d1a52';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(i * s, 0);
      g.lineTo(i * s + s, s);
      g.moveTo(i * s + s, 0);
      g.lineTo(i * s, s);
      g.stroke();
    }
    g.globalAlpha = 1;
    for (const [x, y] of [[h, h], ...corners] as const) {
      ring(x, y, s * 0.2, '#b98a2e', 6);
      ring(x, y, s * 0.14, '#1d6a73', 5);
      star(x, y, s * 0.11, 8, '#d4a640');
    }
    for (const [x, y] of edges) star(x!, y!, s * 0.05, 4, '#a3245f');
  } else if (room === 'macau') {
    g.fillStyle = '#3a060a';
    g.fillRect(0, 0, s, s);
    g.globalAlpha = 0.35;
    g.strokeStyle = '#a5742a';
    g.lineWidth = 2;
    for (let k = 0; k <= 8; k++) {
      g.beginPath();
      g.moveTo((k * s) / 8, 0);
      g.lineTo((k * s) / 8, s);
      g.moveTo(0, (k * s) / 8);
      g.lineTo(s, (k * s) / 8);
      g.stroke();
    }
    g.globalAlpha = 1;
    for (const [x, y] of [[h, h], ...corners] as const) {
      g.fillStyle = '#b8892f';
      g.beginPath();
      g.arc(x, y, s * 0.16, 0, 2 * Math.PI);
      g.fill();
      ring(x, y, s * 0.13, '#7a5418', 3);
      g.fillStyle = '#3a060a';
      g.fillRect(x - s * 0.045, y - s * 0.045, s * 0.09, s * 0.09);
    }
    // Clouds: three curls on each edge's middle.
    g.strokeStyle = '#b8892f';
    g.lineWidth = 4;
    for (const [x, y] of edges)
      for (const dx of [-1, 0, 1]) {
        g.beginPath();
        g.arc(x! + dx * s * 0.06, y! - (dx ? 0 : s * 0.02), s * 0.04, Math.PI, 2 * Math.PI);
        g.stroke();
      }
  } else if (room === 'velvet') {
    g.fillStyle = '#0a0610';
    g.fillRect(0, 0, s, s);
    const tile = s / 4;
    const lit: Record<string, string> = { '0,1': '#3a0f33', '2,0': '#0d2a3a', '3,2': '#2a1247', '1,3': '#3a0f33' };
    for (let x = 0; x < 4; x++)
      for (let y = 0; y < 4; y++) {
        const colour = lit[`${x},${y}`];
        if (!colour) continue;
        g.fillStyle = colour;
        g.fillRect(x * tile, y * tile, tile, tile);
      }
    g.strokeStyle = '#2a1440';
    g.lineWidth = 2;
    for (let k = 0; k <= 4; k++) {
      g.beginPath();
      g.moveTo(k * tile, 0);
      g.lineTo(k * tile, s);
      g.moveTo(0, k * tile);
      g.lineTo(s, k * tile);
      g.stroke();
    }
  }
}

/** A bet on the layout: a number's cell (`n`) or an outside bet's box (`bet`), its place from the layout's far left corner, in units. */
interface Spot {
  numbers: number[];
  n: number | null;
  bet: OutsideBet | null;
  x: number;
  z: number;
  w: number;
  d: number;
}

/** Where the camera looks from: at `target`, from `distance` away, `elev` over the felt and `az` round from the front (radians). */
interface Shot {
  target: Vector3;
  distance: number;
  elev: number;
  az: number;
}

/**
 * A chip on the layout: its stack (`key`), whether it is another player's,
 * its place, when it falls (`born`), whether it has landed (`hit`) and when
 * it is taken back (`gone`, 0 while it stays).
 */
interface Chip {
  mesh: Mesh;
  key: string;
  stake: bigint;
  other: boolean;
  x: number;
  z: number;
  y: number;
  born: number;
  hit: boolean;
  gone: number;
}

/** A chip in a win's shower: its instance, place and speed, its flip and turn and their speeds, when it starts falling. */
interface Flier {
  part: InstancedMesh;
  index: number;
  at: Vector3;
  v: Vector3;
  flip: number;
  flipSpeed: number;
  turn: number;
  spin: number;
  born: number;
}

const lathe = (points: number[][], segments: number, phiStart = 0, phiLength = 2 * Math.PI) =>
  new LatheGeometry(
    points.map(([r, y]) => new Vector2(r, y)),
    segments,
    phiStart,
    phiLength,
  );
/** A colour of the table's room: its element's, so the room's `[data-room]` colours apply. */
const css = (variable: string) =>
  getComputedStyle(root.value ?? document.documentElement)
    .getPropertyValue(variable)
    .trim() || '#888';
/** A theme colour (a CSS variable, in oklch) as the renderer wants it: painted on a canvas and read back. */
function themeColor(variable: string): Color {
  const g = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
  g.fillStyle = css(variable);
  g.fillRect(0, 0, 1, 1);
  const [r, gr, b] = g.getImageData(0, 0, 1, 1).data;
  return new Color().setRGB(r! / 255, gr! / 255, b! / 255, SRGBColorSpace);
}
function canvas(width: number, height: number) {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  return { c, g: c.getContext('2d')! };
}
const pocketVar = (n: number) => `--casino-${pocketColor(n)}`;
/** A rounded rectangle traced on `path`, corner to corner. */
function roundRect<P extends Path>(path: P, x0: number, y0: number, x1: number, y1: number, r: number): P {
  path.moveTo(x0 + r, y0);
  path.lineTo(x1 - r, y0);
  path.quadraticCurveTo(x1, y0, x1, y0 + r);
  path.lineTo(x1, y1 - r);
  path.quadraticCurveTo(x1, y1, x1 - r, y1);
  path.lineTo(x0 + r, y1);
  path.quadraticCurveTo(x0, y1, x0, y1 - r);
  path.lineTo(x0, y0 + r);
  path.quadraticCurveTo(x0, y0, x0 + r, y0);
  return path;
}
/** A box's eight corners. */
const corners = (box: Box3) =>
  Array.from(
    { length: 8 },
    (_, i) => new Vector3(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z),
  );
/** Sets `font` at `size` pixels, smaller if `text` would run wider than `max`. */
function fitFont(g: CanvasRenderingContext2D, text: string, weight: number, size: number, max: number) {
  g.font = `${weight} ${size}px ${MONO}`;
  const width = g.measureText(text).width;
  if (width > max) g.font = `${weight} ${Math.floor((size * max) / width)}px ${MONO}`;
}

/**
 * A chip's face as the cylinder's cap wraps it: its inserts round the edge
 * (where the edge's are: insert `k` at `k` turns of `spots` from the seam), a
 * ring, the inlay and the stake.
 */
function paintChipFace(g: CanvasRenderingContext2D, look: ChipLook, label: string) {
  const s = g.canvas.width;
  const c = s / 2;
  if (look.body2) {
    const fill = g.createLinearGradient(0, 0, s, s);
    fill.addColorStop(0, look.body);
    fill.addColorStop(1, look.body2);
    g.fillStyle = fill;
  } else g.fillStyle = look.body;
  g.fillRect(0, 0, s, s);
  g.fillStyle = look.insert;
  const width = ((2 * Math.PI) / look.spots) * 0.42;
  for (let k = 0; k < look.spots; k++) {
    const at = (k * 2 * Math.PI) / look.spots;
    if (look.spot === 'diamond') {
      const point = (r: number, a: number) => [c + r * Math.cos(a), c + r * Math.sin(a)] as const;
      g.beginPath();
      for (const [r, a] of [
        [0.98, at],
        [0.87, at + width / 2],
        [0.76, at],
        [0.87, at - width / 2],
      ] as const)
        g.lineTo(...point(r * c, a));
      g.fill();
      continue;
    }
    const stripes = look.spot === 'stripe';
    const w = stripes ? width / 5 : width;
    for (const offset of stripes ? [-0.4, 0, 0.4] : [0]) {
      const a = at + offset * width;
      g.beginPath();
      g.arc(c, c, c, a - w / 2, a + w / 2);
      g.arc(c, c, c * 0.76, a + w / 2, a - w / 2, true);
      g.fill();
    }
  }
  g.strokeStyle = look.insert;
  g.lineWidth = s * 0.025;
  g.beginPath();
  g.arc(c, c, c * 0.68, 0, 2 * Math.PI);
  g.stroke();
  g.fillStyle = look.body;
  g.beginPath();
  g.arc(c, c, c * 0.6, 0, 2 * Math.PI);
  g.fill();
  const shade = g.createRadialGradient(c, c * 0.8, 0, c, c, c * 0.6);
  shade.addColorStop(0, 'rgba(255,255,255,0.16)');
  shade.addColorStop(1, 'rgba(0,0,0,0.18)');
  g.fillStyle = shade;
  g.fill();
  g.fillStyle = look.ink;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  fitFont(g, label, 800, Math.round(s * 0.3), s * 0.9);
  g.fillText(label, c, c + s * 0.015);
}

/** A chip's edge, round it from the seam: the body, its inserts across. */
function paintChipEdge(g: CanvasRenderingContext2D, look: ChipLook) {
  const { width, height } = g.canvas;
  g.fillStyle = look.body;
  g.fillRect(0, 0, width, height);
  g.fillStyle = look.insert;
  const across = (0.42 / look.spots) * width;
  // The first insert straddles the seam: drawn at both ends.
  for (let k = 0; k <= look.spots; k++) {
    const x = (k / look.spots) * width;
    if (look.spot === 'stripe')
      for (const offset of [-0.4, 0, 0.4]) g.fillRect(x + offset * across - across / 10, 0, across / 5, height);
    else g.fillRect(x - across / 2, 0, across, height);
  }
}

// The motion, in degrees clockwise from the top as in `Wheel.vue`; the scene reads it each frame.
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let wheel = 0;
let wheelSpeed = WHEEL_IDLE;
let ball = 0;
let ballSpeed = 0;
let radius = REST;
let hop = 0;
/** The ball is always on the wheel: in 0's pocket until the first draw, then in the last one's. */
let mode: 'rest' | 'run' | 'land' = 'rest';
let pocket = 0;
/**
 * A landing: the ball's angle on the wheel and its distance from the axis
 * when it began, how far back it runs on the wheel, since when, and whether it
 * has left the track and how many of its hops have hit a fret (`ball`).
 */
let landing: { from: number; fromRadius: number; run: number; start: number; dropped: boolean; hops: number } | null =
  null;
let landTimer: ReturnType<typeof setTimeout> | undefined;
/** When the ball came to rest after a landing: its pocket glows a moment, and the close-up holds until `holdUntil`. */
let flashAt = 0;
let holdUntil = 0;
let frame = 0;
let last = 0;
let onScreen = true;
let draw = (_now: number, _dt: number) => {};
/** Once the ball is still: the dolly goes where it rests. */
let afterSpin = () => {};

function rest(n: number) {
  mode = 'rest';
  pocket = n;
  landing = null;
  radius = REST;
  hop = 0;
  ball = wheel + n * (360 / props.ring);
}

/** Draws while there is motion to see: on screen, in a visible tab, and not under reduced motion; once otherwise. */
const running = () => !reduce && onScreen && !document.hidden;
function queue() {
  frame ||= requestAnimationFrame(tick);
}

/** When the last frame was skipped to leave the page an idle moment. */
let skipped = 0;
function tick(now: number) {
  frame = 0;
  const gap = last ? now - last : 0;
  const dt = last && running() ? Math.min(0.05, gap / 1000) : 0;
  last = now;
  // The wheel picks up speed while the ball runs, and slows down after.
  wheelSpeed += ((mode === 'run' ? WHEEL_SPIN : WHEEL_IDLE) - wheelSpeed) * Math.min(1, dt * 0.8);
  wheel = normalizeAngle(wheel + wheelSpeed * dt);
  hop = 0;
  if (mode === 'rest') {
    ball = wheel + pocket * (360 / props.ring);
  } else if (mode === 'run') {
    ballSpeed += (BALL_RUN - ballSpeed) * Math.min(1, dt * 2.5);
    ball = normalizeAngle(ball - ballSpeed * dt);
    radius += (TRACK - radius) * Math.min(1, dt * 6);
  } else if (mode === 'land' && landing) {
    // On the wheel's own turn, so the ball ends in its pocket however the wheel ran meanwhile.
    const s = Math.min(1, Math.max(0, (now - landing.start) / LANDING_MS));
    const q = Math.min(1, Math.max(0, (s - DROP) / (SETTLE - DROP)));
    const k = Math.max(0, (s - SETTLE) / (1 - SETTLE));
    const rock = s > SETTLE ? 0.3 * (360 / props.ring) * Math.sin(k * 4 * Math.PI) * (1 - k) : 0;
    ball = wheel + landing.from - landing.run * easeOut(s) + rock;
    // Up onto the track, round it, then off it: down past the deflectors, three hops on the frets, into the pocket.
    const onTrack = landing.fromRadius + (TRACK - landing.fromRadius) * Math.min(1, s / 0.08);
    const bounce = Math.sin(q * 3 * Math.PI) * (1 - q);
    radius = onTrack + (REST - onTrack) * q * q * (3 - 2 * q) + 0.02 * bounce;
    hop = 0.05 * Math.abs(bounce) * Math.sqrt(1 - q);
    // Each hop ends on a fret, at a third of the way in, two thirds, and in the pocket (one call a frame, after a hidden tab).
    const hops = Math.floor(q * 3);
    if (!landing.dropped && s >= DROP) {
      landing.dropped = true;
      emit('ball', 'drop');
    } else if (hops > landing.hops) {
      landing.hops = hops;
      emit('ball', 'bounce');
    }
  }
  draw(now, dt);
  if (!running()) return;
  // Frames slower than 30 a second leave the page no idle moment (Nuxt's
  // `onNuxtReady` waits for one): skip one then, every half second at most.
  const skip = gap > 34 && now - skipped > 500;
  if (skip) skipped = now;
  frame = requestAnimationFrame(skip ? () => (frame = requestAnimationFrame(tick)) : tick);
}

/** Sends the ball from where it is into pocket `n`, with the speed it has (a fresh throw if it had none). */
function landIn(n: number) {
  pocket = n;
  flashAt = 0;
  clearTimeout(landTimer);
  if (reduce) {
    rest(n);
    queue();
    emit('landed', n);
    afterSpin();
    return;
  }
  if (mode !== 'run') {
    // A throw straight into the landing: the ball leaves its pocket at full speed.
    ballSpeed = BALL_RUN;
  }
  const from = ball - wheel;
  const run = landingRun(from, 0, n * (360 / props.ring), ((ballSpeed + wheelSpeed) * LANDING_MS) / 1000 / 3);
  landing = { from, fromRadius: radius, run, start: performance.now(), dropped: false, hops: 0 };
  mode = 'land';
  // The landing ends on time even while nothing draws it (off screen, a hidden tab).
  landTimer = setTimeout(() => {
    rest(n);
    flashAt = holdUntil = performance.now();
    holdUntil += HOLD_MS;
    queue();
    emit('landed', n);
    afterSpin();
  }, LANDING_MS);
  queue();
}

watch(
  () => props.spinning,
  (spinning) => {
    if (fallback.value) return;
    if (spinning && !reduce && mode !== 'land') {
      mode = 'run';
      flashAt = 0;
    } else if (!spinning && mode === 'run') {
      // No result came (nobody to draw): the ball settles back where it was.
      rest(pocket);
    }
    afterSpin();
    queue();
  },
);

let seen: string | null = null;
watch(
  () => props.result?.key,
  (key) => {
    const result = props.result;
    if (fallback.value || !key || !result || key === seen) return;
    const first = seen === null;
    seen = key;
    // The draw the page opened on is history: the ball is already resting in it.
    if (first && !props.spinning) {
      rest(result.number);
      queue();
      return;
    }
    landIn(result.number);
  },
);

let dispose = () => {};

onMounted(async () => {
  // A `.client` component mounted while the page hydrates shows a placeholder
  // first: its template, and so its refs, arrive on the next tick.
  await nextTick();
  if (!root.value || !host.value) return;
  const result = props.result;
  if (result) {
    seen = result.key;
    rest(result.number);
  }
  if (props.spinning && !reduce) mode = 'run';

  const element = root.value;
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ antialias: true });
  } catch {
    fallback.value = true;
    return;
  }
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  const view = renderer.domElement;
  view.setAttribute('aria-hidden', 'true');
  host.value!.append(view);

  const ring = props.ring;
  const step = (2 * Math.PI) / ring;
  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 100);
  /** The canvas's size in CSS pixels. */
  const size = { w: 0, h: 0 };

  // A soft room's reflections for the chrome, the brass and the lacquer; no tone mapping, so the casino's colours stay true.
  const pmrem = new PMREMGenerator(renderer);
  function surround() {
    const room = new RoomEnvironment();
    scene.environment?.dispose();
    scene.environment = pmrem.fromScene(room, 0.04).texture;
    room.dispose();
  }
  surround();
  scene.environmentIntensity = 0.7;
  // The room round the table, dark: the floor fades into it.
  const dark = themeColor('--casino-wood-deep').multiplyScalar(0.22);
  scene.background = dark;
  // A warm lamp over the table casting the shadows, and a cool light from behind on the rims.
  const LAMP = new Vector3(-1.6, 4, 1.8).normalize();
  const look = ROOM_LOOK[props.room];
  const lamp = new DirectionalLight(look.lamp, 2.2);
  lamp.castShadow = true;
  lamp.shadow.mapSize.set(1024, 1024);
  lamp.shadow.radius = 3;
  lamp.shadow.bias = -0.0004;
  lamp.shadow.normalBias = 0.004;
  const back = new DirectionalLight(look.back, 1);
  back.position.set(1.5, 1.6, -3);
  scene.add(lamp, lamp.target, back);

  const maps: Texture[] = [];
  function texture(source: HTMLCanvasElement) {
    const map = new CanvasTexture(source);
    map.colorSpace = SRGBColorSpace;
    map.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    maps.push(map);
    return map;
  }
  /** A soft round light: `colour` in the middle, fading out. */
  function blob(inner: string, outer: string) {
    const { c, g } = canvas(128, 128);
    const fill = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    fill.addColorStop(0, inner);
    fill.addColorStop(1, outer);
    g.fillStyle = fill;
    g.fillRect(0, 0, 128, 128);
    return texture(c);
  }
  /** Turned wood: the lacquered grain running round, lighter towards the top of each outline. */
  const grain = (() => {
    const { c, g } = canvas(1024, 256);
    const fill = g.createLinearGradient(0, 0, 0, 256);
    fill.addColorStop(0, css('--casino-wood'));
    fill.addColorStop(1, css('--casino-wood-deep'));
    g.fillStyle = fill;
    g.fillRect(0, 0, 1024, 256);
    for (let i = 0; i < 90; i++) {
      const y = Math.random() * 256;
      const waves = 1 + Math.floor(Math.random() * 4);
      const swing = Math.random() * 6;
      const phase = Math.random() * 7;
      g.strokeStyle = `rgba(${Math.random() < 0.6 ? '0,0,0' : '255,214,170'},${0.04 + Math.random() * 0.08})`;
      g.lineWidth = 0.5 + Math.random() * 2;
      g.beginPath();
      // Whole waves across, so the grain meets itself round the seam.
      for (let x = 0; x <= 1024; x += 16) g.lineTo(x, y + swing * Math.sin((x / 1024) * waves * 2 * Math.PI + phase));
      g.stroke();
    }
    return texture(c);
  })();
  /**
   * The lathes' textures run round from the seam (`u`), against the clock, so
   * cell `k` round them is pocket `ring - 1 - k`; the number ring's top (`v`
   * 1) is its inner edge. The numbers read along the spokes, from the rim
   * inwards, as on the flat wheel.
   */
  const NUMBER_CELL = 40;
  const numbersCanvas = canvas(ring * NUMBER_CELL, 88);
  function paintNumbers() {
    const { g, c } = numbersCanvas;
    g.font = FONT;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    for (let k = 0; k < ring; k++) {
      const n = ring - 1 - k;
      g.fillStyle = css(pocketVar(n));
      g.fillRect(k * NUMBER_CELL, 0, NUMBER_CELL, c.height);
      g.fillStyle = css('--casino-brass');
      g.fillRect(k * NUMBER_CELL, 0, 1.5, c.height);
      g.save();
      g.translate((k + 0.5) * NUMBER_CELL, c.height / 2);
      g.rotate(-Math.PI / 2);
      g.fillStyle = css('--casino-ivory');
      g.fillText(String(n), 0, 1);
      g.restore();
    }
  }
  paintNumbers();
  const numbersMap = texture(numbersCanvas.c);
  const pocketsMap = (() => {
    const { c, g } = canvas(ring, 1);
    for (let k = 0; k < ring; k++) {
      g.fillStyle = css(pocketVar(ring - 1 - k));
      g.fillRect(k, 0, 1, 1);
    }
    const map = texture(c);
    map.magFilter = map.minFilter = NearestFilter;
    map.generateMipmaps = false;
    return map;
  })();
  /** Green baize: the felt's colour, speckled, with a fine weave across and down; it tiles every `WEAVE` units. */
  const baize = (() => {
    const s = 256;
    const { c, g } = canvas(s, s);
    g.fillStyle = css('--casino-felt');
    g.fillRect(0, 0, s, s);
    const image = g.getImageData(0, 0, s, s);
    const px = image.data;
    for (let i = 0; i < px.length; i += 4) {
      const k = (Math.random() - 0.5) * 16;
      px[i] = px[i]! + k;
      px[i + 1] = px[i + 1]! + k;
      px[i + 2] = px[i + 2]! + k;
    }
    g.putImageData(image, 0, 0);
    g.globalAlpha = 0.05;
    for (let x = 0; x < s; x += 2) {
      g.fillStyle = x % 4 ? '#000' : '#fff';
      g.fillRect(x, 0, 1, s);
      g.fillRect(0, x, s, 1);
    }
    const map = texture(c);
    map.wrapS = map.wrapT = RepeatWrapping;
    map.repeat.set(1 / WEAVE, 1 / WEAVE);
    return map;
  })();
  const floorMap = blob(
    `#${dark.clone().multiplyScalar(2.2).getHexString(SRGBColorSpace)}`,
    `#${dark.getHexString(SRGBColorSpace)}`,
  );
  const haloMap = blob('rgba(255,255,255,0.9)', 'rgba(255,255,255,0)');
  /** The room's carpet, tiled over the floor (the classic room's floor is bare), and the dark it fades into. */
  const carpetMap = (() => {
    if (props.room === 'classic') return null;
    const { c, g } = canvas(256, 256);
    paintCarpet(g, props.room);
    const map = texture(c);
    map.wrapS = map.wrapT = RepeatWrapping;
    map.repeat.set(60 / CARPET, 60 / CARPET);
    return map;
  })();
  const fadeMap = (() => {
    const { c, g } = canvas(256, 256);
    const room = `#${dark.getHexString(SRGBColorSpace)}`;
    const fill = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    fill.addColorStop(0, `${room}00`);
    fill.addColorStop(0.12, `${room}00`);
    fill.addColorStop(0.3, `${room}ff`);
    g.fillStyle = fill;
    g.fillRect(0, 0, 256, 256);
    return texture(c);
  })();

  // The layout's bets, from its far left corner: the numbers ten to a row, then the outside bets' rows.
  const W = COLS * CELL + LINE;
  const GRID = Math.ceil(ring / COLS) * CELL + LINE;
  const OUTSIDE = HEAD + GRID + GAP;
  const D = OUTSIDE + 2 * ROW + LINE;
  const spots: Spot[] = Array.from({ length: ring }, (_, n) => ({
    numbers: [n],
    n,
    bet: null,
    x: LINE + (n % COLS) * CELL,
    z: HEAD + LINE + Math.floor(n / COLS) * CELL,
    w: CELL - LINE,
    d: CELL - LINE,
  }));
  outsideBets(ring).forEach((row, r) => {
    const pitch = (W - LINE) / row.length;
    row.forEach((bet, i) =>
      spots.push({
        numbers: bet.numbers,
        n: null,
        bet,
        x: LINE + i * pitch,
        z: OUTSIDE + LINE + r * ROW,
        w: pitch - LINE,
        d: ROW - LINE,
      }),
    );
  });
  const spotOf = new Map(spots.map((spot) => [spot.numbers.join(','), spot]));

  /** The layout as printed on the felt: transparent where the felt shows through. */
  const print = canvas(Math.round(W * PX), Math.round(D * PX));
  function paintPrint() {
    const { c, g } = print;
    const p = (u: number) => u * PX;
    const ivory = css('--casino-ivory');
    const brass = css('--casino-brass');
    const lines = css('--casino-brass-deep');
    g.clearRect(0, 0, c.width, c.height);
    g.textBaseline = 'middle';
    // What a number pays, over them; dimmed with the outside bets while bets are closed.
    const dim = props.open ? 1 : 0.55;
    g.globalAlpha = 0.8 * dim;
    g.fillStyle = ivory;
    g.textAlign = 'left';
    fitFont(g, t('roulette.straight').toLocaleUpperCase(locale.value), 600, p(0.072), p(W * 0.7));
    g.fillText(t('roulette.straight').toLocaleUpperCase(locale.value), p(0.03), p(HEAD / 2));
    g.globalAlpha = dim;
    g.fillStyle = brass;
    g.textAlign = 'right';
    g.fillText(odds(1), p(W - 0.03), p(HEAD / 2));
    g.globalAlpha = 1;
    // The numbers on their pockets' colours, with brass between.
    g.fillStyle = lines;
    g.fillRect(0, p(HEAD), p(W), p(GRID));
    g.textAlign = 'center';
    g.font = `600 ${p(0.105)}px ${MONO}`;
    for (const spot of spots) {
      if (spot.n === null) continue;
      g.fillStyle = css(pocketVar(spot.n));
      g.beginPath();
      g.roundRect(p(spot.x), p(spot.z), p(spot.w), p(spot.d), p(0.016));
      g.fill();
      g.fillStyle = ivory;
      g.fillText(String(spot.n), p(spot.x + spot.w / 2), p(spot.z + spot.d / 2 + 0.004));
    }
    // The outside bets: brass-lined boxes of felt (cut out of the brass), each with its name and its odds.
    g.globalAlpha = dim;
    g.fillStyle = lines;
    g.fillRect(0, p(OUTSIDE), p(W), p(2 * ROW + LINE));
    g.globalCompositeOperation = 'destination-out';
    for (const spot of spots) {
      if (!spot.bet) continue;
      g.beginPath();
      g.roundRect(p(spot.x), p(spot.z), p(spot.w), p(spot.d), p(0.016));
      g.fill();
    }
    g.globalCompositeOperation = 'source-over';
    for (const spot of spots) {
      const bet = spot.bet;
      if (!bet) continue;
      const cx = p(spot.x + spot.w / 2);
      const cy = p(spot.z + spot.d / 2);
      if (bet.name === 'red' || bet.name === 'black') {
        // Red and black, as a casino marks them: a diamond of the colour.
        const r = p(0.06);
        g.beginPath();
        g.moveTo(cx, cy - p(0.04) - r);
        g.lineTo(cx + r, cy - p(0.04));
        g.lineTo(cx, cy - p(0.04) + r);
        g.lineTo(cx - r, cy - p(0.04));
        g.closePath();
        g.fillStyle = css(pocketVar(bet.name === 'red' ? 1 : 2));
        g.fill();
        g.strokeStyle = ivory;
        g.lineWidth = p(0.008);
        g.stroke();
      } else {
        const text = nameOf(bet).toLocaleUpperCase(locale.value);
        g.fillStyle = ivory;
        fitFont(g, text, 600, p(0.078), p(spot.w - 0.04));
        g.fillText(text, cx, cy - p(0.045));
      }
      g.fillStyle = brass;
      fitFont(g, odds(bet.numbers.length), 600, p(0.064), p(spot.w - 0.04));
      g.fillText(odds(bet.numbers.length), cx, cy + p(0.065));
    }
    g.globalAlpha = 1;
    printMap.needsUpdate = true;
    queue();
  }
  const printMap = texture(print.c);

  /** The light on the layout, added over it: the bet under the mouse, the numbers it covers, your wins, the drawn number. */
  const glow = canvas(Math.round(W * GLOW_PX), Math.round(D * GLOW_PX));
  const glowMap = texture(glow.c);
  /** The bet under the mouse, and the number the dolly stands on. */
  let hovered: Spot | null = null;
  let dollyAt: number | null = null;
  function paintGlow() {
    const { c, g } = glow;
    const p = (u: number) => u * GLOW_PX;
    const ivory = css('--casino-ivory');
    const brass = css('--casino-brass');
    g.clearRect(0, 0, c.width, c.height);
    const wins = new Set(props.marked);
    props.mine.forEach((win, n) => win > 0n && wins.add(n));
    for (const spot of spots) {
      const n = spot.n;
      const lit = (n !== null && props.lit.has(n)) || (spot === hovered && props.open);
      const win = n !== null && wins.has(n);
      const drawn = n !== null && n === dollyAt;
      if (!lit && !win && !drawn) continue;
      g.beginPath();
      g.roundRect(p(spot.x), p(spot.z), p(spot.w), p(spot.d), p(0.016));
      g.shadowBlur = 0;
      if (lit) {
        g.globalAlpha = 0.24;
        g.fillStyle = ivory;
        g.fill();
      }
      if (win || drawn) {
        g.globalAlpha = drawn ? 0.4 : 0.2;
        g.fillStyle = brass;
        g.fill();
        g.globalAlpha = 1;
        g.strokeStyle = brass;
        g.shadowColor = brass;
        g.shadowBlur = p(0.04);
        g.lineWidth = p(drawn ? 0.026 : 0.018);
        g.stroke();
      }
    }
    g.globalAlpha = 1;
    g.shadowBlur = 0;
    glowMap.needsUpdate = true;
    queue();
  }

  const lacquer = { clearcoat: 1, clearcoatRoughness: 0.1 };
  const additive = {
    transparent: true,
    blending: AdditiveBlending,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  };
  const materials = {
    wood: new MeshPhysicalMaterial({ map: grain, roughness: 0.4, ...lacquer }),
    track: new MeshPhysicalMaterial({ color: themeColor('--casino-wood-deep'), roughness: 0.3, ...lacquer }),
    numbers: new MeshPhysicalMaterial({ map: numbersMap, roughness: 0.45, clearcoat: 0.6, clearcoatRoughness: 0.2 }),
    pockets: new MeshStandardMaterial({ map: pocketsMap, roughness: 0.55 }),
    brass: new MeshStandardMaterial({ color: themeColor('--casino-brass'), metalness: 1, roughness: 0.25 }),
    chrome: new MeshStandardMaterial({ color: 0xf2f2f5, metalness: 1, roughness: 0.06 }),
    ball: new MeshPhysicalMaterial({ color: themeColor('--casino-ivory'), roughness: 0.2, ...lacquer }),
    ballGlow: new SpriteMaterial({
      map: haloMap,
      color: themeColor('--casino-ivory'),
      opacity: 0.6,
      transparent: true,
      blending: AdditiveBlending,
      depthWrite: false,
    }),
    marks: new MeshBasicMaterial({ color: themeColor('--casino-brass'), opacity: 0.4, ...additive }),
    lights: new MeshBasicMaterial({ color: themeColor('--casino-ivory'), opacity: 0.22, ...additive }),
    flash: new MeshBasicMaterial({ color: themeColor('--casino-ivory'), opacity: 0, ...additive }),
    felt: new MeshStandardMaterial({ map: baize, roughness: 1 }),
    leather: new MeshPhysicalMaterial({
      color: themeColor('--casino-wood-deep').multiplyScalar(0.7),
      roughness: 0.5,
      clearcoat: 0.4,
      clearcoatRoughness: 0.35,
    }),
    floor: new MeshBasicMaterial({ map: carpetMap ?? floorMap, color: carpetMap ? 0x707070 : 0xffffff }),
    fade: new MeshBasicMaterial({ map: fadeMap, transparent: true, depthWrite: false }),
    neon: new MeshBasicMaterial({ color: look.pools[0] ?? 0xffffff }),
    neonHalo: new MeshBasicMaterial({ color: look.pools[0] ?? 0xffffff, opacity: 0.22, ...additive }),
    neonGlow: new MeshBasicMaterial({ map: haloMap, color: look.pools[0] ?? 0xffffff, opacity: 0.5, ...additive }),
    lantern: new MeshStandardMaterial({
      color: themeColor('--casino-red'),
      emissive: themeColor('--casino-red'),
      emissiveIntensity: 0.9,
      roughness: 0.6,
    }),
    lanternGlow: new SpriteMaterial({
      map: haloMap,
      color: 0xff7a3d,
      opacity: 0.55,
      transparent: true,
      blending: AdditiveBlending,
      depthWrite: false,
    }),

    print: new MeshStandardMaterial({
      map: printMap,
      roughness: 0.85,
      transparent: true,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
    glow: new MeshBasicMaterial({ map: glowMap, ...additive }),
    halo: new MeshBasicMaterial({ map: haloMap, color: themeColor('--casino-brass'), opacity: 0, ...additive }),
    flare: new MeshBasicMaterial({ map: haloMap, color: themeColor('--casino-brass'), opacity: 0, ...additive }),
    crystal: new MeshPhysicalMaterial({
      color: themeColor('--casino-ivory'),
      emissive: themeColor('--casino-brass').multiplyScalar(0.25),
      roughness: 0.04,
      clearcoat: 1,
      transparent: true,
      opacity: 0.85,
      envMapIntensity: 2,
    }),
  };

  function mesh(geometry: BufferGeometry, material: Material, parent: Object3D, cast = false, receive = false) {
    const part = new Mesh(geometry, material);
    part.castShadow = cast;
    part.receiveShadow = receive;
    parent.add(part);
    return part;
  }
  const brassRing = (r: number, y: number, tube: number) => {
    const part = mesh(new TorusGeometry(r, tube, 8, 160).rotateX(Math.PI / 2), materials.brass, rotor, true);
    part.position.y = y;
  };

  // The wheel, set into the table: its wooden housing, the bowl with its ball track and deflectors, which stand still.
  const wheelGroup = new Group();
  scene.add(wheelGroup);
  mesh(lathe(HOUSING, 128), materials.wood, wheelGroup, false, true);
  mesh(lathe(BOWL, 128), materials.wood, wheelGroup, true);
  mesh(lathe(TRACK_SLOPE, 128), materials.track, wheelGroup, false, true);
  const place = new Object3D();
  const deflectors = new InstancedMesh(new OctahedronGeometry(1), materials.chrome, 8);
  deflectors.castShadow = true;
  for (let i = 0; i < 8; i++) {
    const at = (i * Math.PI) / 4 + Math.PI / 8;
    place.position.set(Math.sin(at) * 0.865, -0.05, -Math.cos(at) * 0.865);
    // Lying on the slope, a long one and a wide one in turn.
    place.rotation.set(-Math.atan(0.045 / 0.095), Math.PI - at, 0, 'YXZ');
    const [wide, long] = i % 2 ? [0.05, 0.018] : [0.018, 0.05];
    place.scale.set(wide, 0.012, long);
    place.updateMatrix();
    deflectors.setMatrixAt(i, place.matrix);
  }
  wheelGroup.add(deflectors);

  // The head, which turns: the number ring, the pockets and their frets, the cone and the turret.
  const rotor = new Group();
  wheelGroup.add(rotor);
  mesh(lathe(NUMBERS, ring * 2, Math.PI + step / 2), materials.numbers, rotor, false, true);
  mesh(lathe(POCKETS, ring * 2, Math.PI + step / 2), materials.pockets, rotor, false, true);
  mesh(lathe(CONE, 96), materials.wood, rotor, false, true);
  brassRing(0.83, -0.075, 0.006);
  brassRing(0.74, -0.09, 0.004);
  brassRing(0.595, -0.095, 0.004);
  const frets = new InstancedMesh(new BoxGeometry(0.003, 0.025, 0.15), materials.brass, ring);
  frets.castShadow = true;
  for (let i = 0; i < ring; i++) {
    const at = (i - 0.5) * step;
    place.position.set(Math.sin(at) * 0.6675, -0.1125, -Math.cos(at) * 0.6675);
    place.rotation.set(0, Math.PI - at, 0);
    place.scale.setScalar(1);
    place.updateMatrix();
    frets.setMatrixAt(i, place.matrix);
  }
  rotor.add(frets);
  // The turret and its cross, in one piece of chrome.
  const cross = (() => {
    const arm = new CylinderGeometry(0.007, 0.011, 0.2, 12).rotateX(Math.PI / 2).translate(0, 0.105, 0.1);
    const knob = new SphereGeometry(0.02, 16, 12).translate(0, 0.105, 0.215);
    const parts = [
      lathe(TURRET, 48),
      ...[0, 1, 2, 3].flatMap((k) => [arm, knob].map((p) => p.clone().rotateY((k * Math.PI) / 2))),
    ];
    const merged = mergeGeometries(parts);
    for (const part of [...parts, arm, knob]) part.dispose();
    return merged;
  })();
  mesh(cross, materials.chrome, rotor, true);
  // The pockets that would win you something (gold), the ones the bet under the mouse covers, and the one the ball just came to rest in.
  const sector = lathe(SECTOR, 6, Math.PI - step / 2, step);
  const sectors = (material: Material) => {
    const part = new InstancedMesh(sector, material, ring);
    part.count = 0;
    part.frustumCulled = false;
    rotor.add(part);
    return part;
  };
  const marks = sectors(materials.marks);
  const lights = sectors(materials.lights);
  const flash = mesh(sector, materials.flash, rotor);
  flash.visible = false;
  const matrix = new Matrix4();
  function light(part: InstancedMesh, numbers: Iterable<number>) {
    let count = 0;
    for (const n of numbers) if (n >= 0 && n < ring) part.setMatrixAt(count++, matrix.makeRotationY(-n * step));
    part.count = count;
    part.instanceMatrix.needsUpdate = true;
  }

  const ballMesh = mesh(new SphereGeometry(BALL, 32, 16), materials.ball, wheelGroup, true);
  // A soft light round it, so the ball reads from the table's frame.
  const ballGlow = new Sprite(materials.ballGlow);
  ballGlow.scale.setScalar(BALL * 7);
  ballMesh.add(ballGlow);

  // The layout, printed on the felt, its glow over it; the chips and the dolly stand on it.
  const layout = new Group();
  scene.add(layout);
  const sheet = new PlaneGeometry(W, D).rotateX(-Math.PI / 2);
  const printMesh = mesh(sheet, materials.print, layout, false, true);
  printMesh.position.y = 0.001;
  printMesh.renderOrder = 1;
  const glowMesh = mesh(sheet, materials.glow, layout);
  glowMesh.position.y = 0.002;
  glowMesh.renderOrder = 2;
  /** A place on the layout, from its far left corner, in the layout's frame. */
  const local = (x: number, z: number) => [x - W / 2, z - D / 2] as const;

  // The dolly: a brass foot and stem, a crystal on it turning slowly, a soft light under it.
  const dolly = new Group();
  dolly.visible = false;
  layout.add(dolly);
  mesh(lathe(DOLLY, 40), materials.brass, dolly, true);
  const crystal = mesh(new OctahedronGeometry(0.045).scale(1, 1.5, 1), materials.crystal, dolly, true);
  crystal.position.y = 0.088 + 0.065;
  crystal.renderOrder = 3;
  const halo = mesh(new PlaneGeometry(0.36, 0.36).rotateX(-Math.PI / 2), materials.halo, layout);
  halo.position.y = 0.003;
  halo.renderOrder = 2;
  let dollyBorn = 0;

  // The table: the felt with the wheel's hole, the padded rail round it, the floor under it. Shaped by `arrange`.
  const felt = mesh(new BufferGeometry(), materials.felt, scene, false, true);
  const rail = mesh(new BufferGeometry(), materials.leather, scene, false, true);
  const floor = mesh(new PlaneGeometry(60, 60).rotateX(-Math.PI / 2), materials.floor, scene);
  floor.position.y = FLOOR;

  // The room round the table, laid out by `arrange`: its carpet fading into
  // the dark, the rail's trim, the lanterns, the lights far off, the pools of light.
  const fade = mesh(new PlaneGeometry(40, 40).rotateX(-Math.PI / 2), materials.fade, scene);
  fade.position.y = FLOOR + 0.002;
  fade.visible = !!carpetMap;
  const trim = mesh(new BufferGeometry(), look.trim === 'neon' ? materials.neon : materials.brass, scene, true);
  trim.visible = !!look.trim;
  /** The neon's glow: round the rail's tube, and on the floor under the table. */
  const neonGlow = mesh(new BufferGeometry(), materials.neonHalo, scene);
  const underGlow = mesh(new PlaneGeometry(1, 1).rotateX(-Math.PI / 2), materials.neonGlow, scene);
  neonGlow.visible = underGlow.visible = look.trim === 'neon';
  neonGlow.renderOrder = underGlow.renderOrder = 1;
  const lanterns = (look.lanterns ? LANTERN_SPOTS : []).map((_, i) => {
    const group = new Group();
    const body = mesh(lathe(LANTERN, 24), materials.lantern, group);
    body.scale.set(1, 0.85, 1);
    for (const y of [-0.11, 0.11])
      mesh(new CylinderGeometry(0.05, 0.05, 0.025, 20), materials.brass, group).position.y = y;
    mesh(new CylinderGeometry(0.004, 0.012, 0.14, 8), materials.brass, group).position.y = -0.19;
    mesh(new CylinderGeometry(0.003, 0.003, 2.4, 4), materials.brass, group).position.y = 1.32;
    const glow = new Sprite(materials.lanternGlow);
    glow.scale.setScalar(0.75);
    group.add(glow);
    group.userData.phase = i * 1.7;
    scene.add(group);
    return group;
  });
  const poolMaterials = look.pools.map(
    (colour) => new MeshBasicMaterial({ map: haloMap, color: colour, opacity: 0.35, ...additive }),
  );
  const pools = poolMaterials.map((material) => {
    const pool = mesh(new PlaneGeometry(3.2, 3.2).rotateX(-Math.PI / 2), material, scene);
    pool.position.y = FLOOR + 0.004;
    pool.renderOrder = 1;
    return pool;
  });
  /** Where the room's props stand round: the table's middle, and its half sizes. */
  const roomAt = { x: 0, z: 0, w: 1, d: 1 };

  // The chips on the bets: the other players', then yours placed, then yours about to be placed, one per tap.
  const chipGeometry = new CylinderGeometry(CHIP_R, CHIP_R, CHIP_H, 40);
  const chipLooks = new Map<string, { edge: MeshPhysicalMaterial; face: MeshPhysicalMaterial; paint: () => void }>();
  /** A chip's materials, in the cashier's room the theme is; another player's are darker, so yours stand out on a shared stack. */
  function chipMaterials(stake: bigint, other = false): Material[] {
    const look = lookOf(Number(stake), chipTheme.value);
    const label = chipLabel(stake);
    const key = `${chipTheme.value}:${look.value}:${label}:${other}`;
    let found = chipLooks.get(key);
    if (!found) {
      const face = canvas(128, 128);
      const edge = canvas(256, 16);
      paintChipFace(face.g, look, label);
      paintChipEdge(edge.g, look);
      const coat = { roughness: 0.45, clearcoat: 0.6, clearcoatRoughness: 0.25, color: other ? 0x6c6c74 : 0xffffff };
      const faceMap = texture(face.c);
      found = {
        edge: new MeshPhysicalMaterial({ map: texture(edge.c), ...coat }),
        face: new MeshPhysicalMaterial({ map: faceMap, ...coat }),
        paint: () => {
          paintChipFace(face.g, look, label);
          faceMap.needsUpdate = true;
        },
      };
      chipLooks.set(key, found);
    }
    return [found.edge, found.face, found.face];
  }
  /** The chips on each bet, bottom first, and the ones taken back, lifting away. */
  const stacks = new Map<string, Chip[]>();
  const leaving: Chip[] = [];
  function retire(chip: Chip) {
    if (reduce) layout.remove(chip.mesh);
    else {
      chip.gone = performance.now();
      leaving.push(chip);
    }
  }
  /** The stacks as the bets and taps are: the chips both have stay, the others are taken back, the new ones drop on. */
  function syncChips() {
    const wanted = new Map<string, { stake: bigint; other: boolean }[]>();
    const others = props.others.map((tap) => ({ tap, other: true }));
    for (const { tap, other } of [
      ...others,
      ...[...props.placed, ...props.taps].map((tap) => ({ tap, other: false })),
    ]) {
      const key = tap.numbers.join(',');
      if (spotOf.has(key)) wanted.set(key, [...(wanted.get(key) ?? []), { stake: tap.stake, other }]);
    }
    const now = performance.now();
    let dropped = 0;
    for (const key of new Set([...stacks.keys(), ...wanted.keys()])) {
      const have = stacks.get(key) ?? [];
      const want = wanted.get(key) ?? [];
      let same = 0;
      while (
        same < have.length &&
        same < want.length &&
        have[same]!.stake === want[same]!.stake &&
        have[same]!.other === want[same]!.other
      )
        same++;
      for (const chip of have.slice(same)) retire(chip);
      const kept = have.slice(0, same);
      const spot = spotOf.get(key)!;
      const [x, z] = local(spot.x + spot.w / 2, spot.z + spot.d / 2);
      for (const { stake, other } of want.slice(same)) {
        const chipMesh = new Mesh(chipGeometry, chipMaterials(stake, other));
        chipMesh.castShadow = chipMesh.receiveShadow = true;
        chipMesh.rotation.y = Math.random() * 2 * Math.PI;
        chipMesh.visible = false;
        layout.add(chipMesh);
        const jitter = () => (Math.random() - 0.5) * 0.012;
        kept.push({
          mesh: chipMesh,
          key,
          stake,
          other,
          x: x + jitter(),
          z: z + jitter(),
          y: FALL,
          born: reduce ? 0 : now + STAGGER * dropped++,
          hit: reduce,
          gone: 0,
        });
      }
      if (kept.length) stacks.set(key, kept);
      else stacks.delete(key);
    }
    queue();
  }

  // A win's shower: chips of every denomination raining round its number, one InstancedMesh per denomination.
  let shower: { fliers: Flier[]; parts: InstancedMesh[]; start: number; jackpot: boolean } | null = null;
  /** The win waiting for the ball to be still. */
  let party: { number: number; jackpot: boolean } | null = null;
  const flare = mesh(new PlaneGeometry(1, 1).rotateX(-Math.PI / 2), materials.flare, scene);
  flare.visible = false;
  flare.renderOrder = 2;
  function endShower() {
    if (!shower) return;
    for (const part of shower.parts) {
      scene.remove(part);
      part.dispose();
    }
    shower = null;
    flare.visible = false;
  }
  function rain(n: number, jackpot: boolean, start: number) {
    endShower();
    const spot = spots[n];
    if (!spot) return;
    const [lx, lz] = local(spot.x + spot.w / 2, spot.z + spot.d / 2);
    const x = layout.position.x + lx;
    const z = layout.position.z + lz;
    const count = jackpot ? JACKPOT_SHOWER : SHOWER;
    const spread = jackpot ? JACKPOT_SPREAD : SPREAD;
    const values = Array.from(
      { length: count },
      () => DENOMINATIONS[Math.floor(Math.random() * DENOMINATIONS.length)]!.value,
    );
    const parts = new Map<number, InstancedMesh>();
    for (const value of new Set(values)) {
      const part = new InstancedMesh(
        chipGeometry,
        chipMaterials(BigInt(value)),
        values.filter((v) => v === value).length,
      );
      part.castShadow = true;
      part.frustumCulled = false;
      part.userData.next = 0;
      scene.add(part);
      parts.set(value, part);
    }
    const fliers = values.map((value): Flier => {
      const part = parts.get(value)!;
      const a = Math.random() * 2 * Math.PI;
      const r = spread * Math.sqrt(Math.random());
      return {
        part,
        index: part.userData.next++,
        at: new Vector3(x + r * Math.cos(a), 0.9 + Math.random() * 1.2, z + r * Math.sin(a)),
        v: new Vector3(Math.cos(a) * 0.3 * Math.random(), -0.6, Math.sin(a) * 0.3 * Math.random()),
        flip: Math.random() * Math.PI,
        flipSpeed: (Math.random() - 0.5) * 18,
        turn: Math.random() * 2 * Math.PI,
        spin: (Math.random() - 0.5) * 8,
        born: start + Math.random() * (jackpot ? JACKPOT_SHOWER_MS : SHOWER_MS),
      };
    });
    shower = { fliers, parts: [...parts.values()], start, jackpot };
    flare.position.set(x, 0.005, z);
    queue();
  }

  /**
   * Once the ball is still: the dolly goes where it rests, and a win waiting
   * rains its chips, both as the camera comes back to the table.
   */
  afterSpin = () => {
    if (props.spinning || mode === 'run' || mode === 'land') return;
    const now = performance.now();
    const back = reduce ? 0 : Math.max(now, holdUntil + 400);
    if (party) {
      rain(party.number, party.jackpot, back);
      party = null;
    }
    const n = props.drawn !== null && props.drawn >= 0 && props.drawn < ring ? props.drawn : null;
    if (n === dollyAt) return;
    dollyAt = n;
    if (n !== null) {
      const spot = spots[n]!;
      const [x, z] = local(spot.x + spot.w / 2, spot.z + spot.d / 2);
      dolly.position.set(x, 0, z);
      halo.position.set(x, halo.position.y, z);
      dollyBorn = back;
    }
    paintGlow();
  };

  // The arrangement: the wheel beside the layout or above it, the table round them, and the camera's frames.
  let wide: boolean | null = null;
  const wheelBox = new Box3();
  const layoutBox = new Box3();
  const tableBox = new Box3();
  /** Where a shower's chips may land: on the felt round the layout, clear of the wheel and the rail. */
  const bounds = new Box3();
  function arrange(next: boolean) {
    wide = next;
    endShower();
    if (next) {
      const span = 2 * HOUSE + SEP + W;
      wheelGroup.position.set(-span / 2 + HOUSE, 0, 0);
      layout.position.set(span / 2 - W / 2, 0, 0);
    } else {
      const span = 2 * HOUSE + SEP + D;
      wheelGroup.position.set(0, 0, -span / 2 + HOUSE);
      layout.position.set(0, 0, span / 2 - D / 2);
    }
    const w = wheelGroup.position;
    const l = layout.position;
    wheelBox.set(new Vector3(w.x - HOUSE, -0.1, w.z - HOUSE), new Vector3(w.x + HOUSE, 0.2, w.z + HOUSE));
    layoutBox.set(new Vector3(l.x - W / 2, 0, l.z - D / 2), new Vector3(l.x + W / 2, 0.15, l.z + D / 2));
    tableBox.copy(wheelBox).union(layoutBox);
    bounds.copy(layoutBox).expandByScalar(0.25);
    // Shapes are drawn on the felt's plane with y for -z, then laid down.
    const [x0, x1, y0, y1] = [tableBox.min.x - PAD, tableBox.max.x + PAD, -tableBox.max.z - PAD, -tableBox.min.z + PAD];
    const top = roundRect(new Shape(), x0, y0, x1, y1, CORNER);
    top.holes.push(new Path().absarc(w.x, -w.z, HOLE, 0, 2 * Math.PI, true));
    felt.geometry.dispose();
    felt.geometry = new ShapeGeometry(top, 16).rotateX(-Math.PI / 2);
    // The rail's walls stand `BEVEL` out of its outline: its hole is the felt's edge grown by that much.
    const band = roundRect(new Shape(), x0 - RAIL, y0 - RAIL, x1 + RAIL, y1 + RAIL, CORNER + RAIL);
    band.holes.push(roundRect(new Path(), x0 - BEVEL, y0 - BEVEL, x1 + BEVEL, y1 + BEVEL, CORNER + BEVEL));
    rail.geometry.dispose();
    rail.geometry = new ExtrudeGeometry(band, {
      depth: RAIL_DEPTH,
      bevelEnabled: true,
      bevelThickness: BEVEL,
      bevelSize: BEVEL,
      bevelSegments: 5,
      curveSegments: 16,
    })
      .rotateX(-Math.PI / 2)
      .translate(0, RAIL_TOP - RAIL_DEPTH - BEVEL, 0);
    const centre = tableBox.getCenter(new Vector3());
    floor.position.set(centre.x, FLOOR, centre.z);
    fade.position.set(centre.x, fade.position.y, centre.z);
    roomAt.x = centre.x;
    roomAt.z = centre.z;
    roomAt.w = (x1 - x0) / 2 + RAIL;
    roomAt.d = (y1 - y0) / 2 + RAIL;
    // The trim runs along the middle of the rail's top; the neon's glow, a band of light on either side of it.
    if (look.trim) {
      const m = BEVEL + (RAIL - BEVEL) / 2;
      const outline = roundRect(new Path(), x0 - m, y0 - m, x1 + m, y1 + m, CORNER + m)
        .getSpacedPoints(240)
        .map((p) => new Vector3(p.x, RAIL_TOP + 0.004, -p.y));
      const curve = new CatmullRomCurve3(outline, true);
      trim.geometry.dispose();
      trim.geometry = new TubeGeometry(curve, 480, look.trim === 'neon' ? 0.014 : 0.01, 8, true);
      neonGlow.geometry.dispose();
      neonGlow.geometry = new TubeGeometry(curve, 240, 0.06, 6, true);
      underGlow.position.set(centre.x, FLOOR + 0.003, centre.z);
      underGlow.scale.set(2 * roomAt.w + 1.6, 1, 2 * roomAt.d + 1.6);
    }
    // The lanterns hang behind the table and down its sides, never between it and the camera.
    lanterns.forEach((lantern, i) => {
      const [u, v] = LANTERN_SPOTS[i]!;
      lantern.position.set(
        centre.x + u! * (roomAt.w + LANTERN_OUT),
        0.75 + 0.15 * Math.sin(i * 2.1),
        centre.z + v! * (roomAt.d + LANTERN_OUT),
      );
    });
    // The lamp's shadows cover the table's contents, as tight as they fit in its view.
    lamp.position.copy(centre).addScaledVector(LAMP, 8);
    lamp.target.position.copy(centre);
    lamp.target.updateMatrixWorld();
    const lampView = new Matrix4().lookAt(lamp.position, centre, UP).setPosition(lamp.position).invert();
    const reach = new Box3();
    const shaded = tableBox.clone().expandByScalar(0.12);
    shaded.max.y = FALL + 0.3;
    for (const corner of corners(shaded)) reach.expandByPoint(corner.applyMatrix4(lampView));
    Object.assign(lamp.shadow.camera, {
      left: reach.min.x,
      right: reach.max.x,
      bottom: reach.min.y,
      top: reach.max.y,
      near: Math.max(0.1, -reach.max.z - 0.5),
      far: -reach.min.z + 0.5,
    });
    lamp.shadow.camera.updateProjectionMatrix();
  }

  /** Points `cam` at `shot`, turned a little further (`dElev`, `dAz`, radians). */
  function aim(cam: PerspectiveCamera, shot: Shot, dElev = 0, dAz = 0) {
    const e = shot.elev + dElev;
    const a = shot.az + dAz;
    cam.position
      .set(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e))
      .multiplyScalar(shot.distance)
      .add(shot.target);
    cam.lookAt(shot.target);
  }
  /**
   * The shot from `elev` and `az` (degrees) that fits `box` in the free band
   * with a margin: aimed at its middle from far, then moved over and in by
   * what the box's corners show on screen, until they fit.
   */
  const probe = new PerspectiveCamera(FOV, 1, 0.1, 100);
  function fit(shot: Shot, box: Box3, elev: number, az: number) {
    const points = corners(box);
    const top = 1 - (2 * (props.inset?.top ?? 0)) / size.h;
    const bottom = -1 + (2 * (props.inset?.bottom ?? 0)) / size.h;
    const room = { x: 2 - 2 * MARGIN, y: Math.max(0.2, top - bottom - 2 * MARGIN) };
    const tan = Math.tan((FOV * DEG) / 2);
    probe.aspect = size.w / size.h;
    probe.updateProjectionMatrix();
    shot.elev = elev * DEG;
    shot.az = az * DEG;
    box.getCenter(shot.target);
    shot.distance = (box.getSize(new Vector3()).length() / tan) * 1.5;
    const at = new Vector3();
    const across = new Vector3();
    const up = new Vector3();
    for (let i = 0; i < 10; i++) {
      aim(probe, shot);
      probe.updateMatrixWorld();
      let [x0, x1, y0, y1] = [Infinity, -Infinity, Infinity, -Infinity];
      for (const point of points) {
        at.copy(point).project(probe);
        x0 = Math.min(x0, at.x);
        x1 = Math.max(x1, at.x);
        y0 = Math.min(y0, at.y);
        y1 = Math.max(y1, at.y);
      }
      const half = shot.distance * tan;
      across.setFromMatrixColumn(probe.matrixWorld, 0);
      up.setFromMatrixColumn(probe.matrixWorld, 1);
      shot.target
        .addScaledVector(across, ((x0 + x1) / 2) * half * probe.aspect)
        .addScaledVector(up, ((y0 + y1) / 2 - (top + bottom) / 2) * half);
      shot.distance *= Math.max((x1 - x0) / room.x, (y1 - y0) / room.y);
    }
  }
  const shots: Record<'table' | 'close', Shot> = {
    table: { target: new Vector3(), distance: 1, elev: 0, az: 0 },
    close: { target: new Vector3(), distance: 1, elev: 0, az: 0 },
  };
  /**
   * How high the camera stands over the layout alone: `TABLE_TALL`, or lower
   * where the band is too short for the layout to fill its width from there,
   * so seen flatter it does (as far down as `TABLE_LOW`).
   */
  function tallElevation(box: Box3) {
    const band = size.h - (props.inset?.top ?? 0) - (props.inset?.bottom ?? 0);
    const ratio = (band - MARGIN * size.h) / ((1 - MARGIN) * size.w);
    const { x, z } = box.getSize(new Vector3());
    return Math.min(TABLE_TALL, Math.max(TABLE_LOW, Math.asin(Math.min(1, (ratio * x) / z)) / DEG));
  }
  /** The table's frame (on a tall screen, the layout alone) and the close-up on the wheel. */
  function frameShots() {
    const table = (wide ? tableBox.clone() : layoutBox.clone()).expandByScalar(0.06);
    fit(shots.table, table, wide ? TABLE_WIDE : tallElevation(table), 0);
    fit(shots.close, wheelBox, CLOSE, CLOSE_TURN);
  }

  function relayout() {
    const { clientWidth: w, clientHeight: h } = element;
    if (!w || !h) return;
    size.w = w;
    size.h = h;
    renderer.setPixelRatio(Math.min(devicePixelRatio, w > 1600 ? 1.5 : 2));
    // The stylesheet sizes the canvas.
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const band = Math.max(1, h - (props.inset?.top ?? 0) - (props.inset?.bottom ?? 0));
    // Side by side only on a landscape table: a portrait phone's band, squeezed by what floats over it, stacks.
    const next = w > h && w / band >= WIDE;
    if (next !== wide) arrange(next);
    frameShots();
    queue();
  }

  // Each frame: the wheel and the ball, the camera, the chips and the dolly, the dish over the turret.
  const shot: Shot = { target: new Vector3(), distance: 1, elev: 0, az: 0 };
  /** How far the camera is from the table's frame (0) to the close-up (1); unset until the first frame. */
  let closeness = -1;
  const projected = new Vector3();
  const edge = new Vector3();
  let dishStyle = '';
  /** When the first load's flight began. */
  let introAt = 0;
  const euler = new Euler();
  const quaternion = new Quaternion();
  const scale = new Vector3();
  draw = (now, dt) => {
    rotor.rotation.y = -wheel * DEG;
    const at = ball * DEG;
    ballMesh.position.set(Math.sin(at) * radius, heightAt(radius) + hop, -Math.cos(at) * radius);
    const k = flashAt ? (now - flashAt) / FLASH_MS : 1;
    flash.visible = mode === 'rest' && k >= 0 && k < 1;
    if (flash.visible) {
      flash.rotation.y = -pocket * step;
      // Two pulses, fading.
      materials.flash.opacity = 0.9 * Math.abs(Math.sin(2 * Math.PI * k)) * (1 - k * 0.6);
    }
    // Your wins on the layout breathe.
    materials.glow.opacity = reduce ? 1 : 0.85 + 0.15 * Math.sin(now / 450);

    // The camera: on the table, or close on the wheel while the ball runs and lands and a moment after.
    const close = !reduce && (props.spinning || mode === 'run' || mode === 'land' || now < holdUntil) ? 1 : 0;
    closeness = closeness < 0 || reduce ? close : closeness + (close - closeness) * (1 - Math.exp(-dt * EASE));
    const s = closeness * closeness * (3 - 2 * closeness);
    shot.target.lerpVectors(shots.table.target, shots.close.target, s);
    shot.distance = shots.table.distance + (shots.close.distance - shots.table.distance) * s;
    shot.elev = shots.table.elev + (shots.close.elev - shots.table.elev) * s;
    shot.az = shots.table.az + (shots.close.az - shots.table.az) * s;
    // The first load: flown in from high over the table, easing into its frame.
    if (!reduce && size.w) {
      introAt ||= now;
      const k = easeOut((now - introAt) / INTRO_MS);
      if (k < 1) {
        const from = shots.table;
        shot.distance = from.distance * INTRO_FAR + (shot.distance - from.distance * INTRO_FAR) * k;
        shot.elev = INTRO_ELEV * DEG + (shot.elev - INTRO_ELEV * DEG) * k;
        shot.az = from.az + INTRO_TURN * DEG + (shot.az - from.az - INTRO_TURN * DEG) * k;
      }
    }
    aim(camera, shot, 0, s * ORBIT * Math.sin(now / 5000) * DEG);
    camera.updateMatrixWorld();

    // The chips: dropping on with a bounce, the stack's bottom ones hidden past `STACK`, the taken-back ones lifting away.
    for (const list of stacks.values()) {
      const hidden = Math.max(0, list.length - STACK);
      list.forEach((chip, i) => {
        const level = (i - hidden + 0.5) * CHIP_H;
        const p = (now - chip.born) / CHIP_DROP_MS;
        chip.mesh.visible = i >= hidden && p >= 0;
        if (!chip.hit && p >= 1 / 3) {
          chip.hit = true;
          emit('chip');
        }
        if (p >= 1) chip.y += (level - chip.y) * (reduce ? 1 : Math.min(1, dt * 14));
        else if (p >= 0) chip.y = level + FALL * Math.abs(Math.cos(1.5 * Math.PI * p)) * (1 - p) ** 2;
        chip.mesh.position.set(chip.x, chip.y, chip.z);
        chip.mesh.rotation.x = p < 1 / 3 ? 0.35 * (1 - 3 * Math.max(0, p)) : 0;
      });
    }
    for (let i = leaving.length - 1; i >= 0; i--) {
      const chip = leaving[i]!;
      const p = (now - chip.gone) / CHIP_LEAVE_MS;
      if (p >= 1) {
        layout.remove(chip.mesh);
        leaving.splice(i, 1);
        continue;
      }
      chip.mesh.position.y = chip.y + 0.15 * easeOut(p);
      chip.mesh.scale.setScalar(1 - p);
    }

    // The dolly drops in, its crystal turning, its light swelling under it.
    const fell = dollyAt === null ? -1 : (now - dollyBorn) / DOLLY_MS;
    dolly.visible = fell >= 0;
    halo.visible = fell >= 0;
    if (fell >= 0) {
      const q = Math.min(1, fell);
      dolly.position.y = DOLLY_FALL * Math.abs(Math.cos(1.5 * Math.PI * q)) * (1 - q) ** 2;
      crystal.rotation.y = reduce ? 0 : now / 1400;
      materials.halo.opacity = q * (reduce ? 0.8 : 0.7 + 0.15 * Math.sin(now / 500));
    }

    // A win's shower: each chip falls tumbling, bounces off the felt once or twice, lies flat, then fades.
    if (shower) {
      let alive = false;
      for (const f of shower.fliers) {
        const age = (now - f.born) / 1000;
        const fade = Math.min(1, Math.max(0, (age - LIFE) / 0.4));
        alive ||= fade < 1;
        if (age >= 0) {
          f.v.y -= GRAVITY * dt;
          f.at.addScaledVector(f.v, dt);
          f.at.x = Math.min(bounds.max.x, Math.max(bounds.min.x, f.at.x));
          f.at.z = Math.min(bounds.max.z, Math.max(bounds.min.z, f.at.z));
          if (f.at.y > CHIP_H / 2) f.flip += f.flipSpeed * dt;
          else {
            f.at.y = CHIP_H / 2;
            if (f.v.y < -0.6) {
              f.v.set(f.v.x * 0.6, -f.v.y * RESTITUTION, f.v.z * 0.6);
              f.flipSpeed *= 0.4;
            } else {
              // Lying: flat on one face or the other, sliding to a stop.
              f.v.set(f.v.x * Math.exp(-dt * 8), 0, f.v.z * Math.exp(-dt * 8));
              f.flip += (Math.round(f.flip / Math.PI) * Math.PI - f.flip) * Math.min(1, dt * 12);
            }
            f.spin *= Math.exp(-dt * 4);
          }
          f.turn += f.spin * dt;
        }
        euler.set(f.flip, f.turn, 0, 'YXZ');
        f.part.setMatrixAt(
          f.index,
          matrix.compose(f.at, quaternion.setFromEuler(euler), scale.setScalar(age < 0 ? 0 : 1 - fade)),
        );
      }
      for (const part of shower.parts) part.instanceMatrix.needsUpdate = true;
      // The jackpot's flare: a brass light swelling round the number, pulsing as it fades.
      const k = (now - shower.start) / FLARE_MS;
      flare.visible = shower.jackpot && k >= 0 && k < 1;
      if (flare.visible) {
        flare.scale.setScalar(0.5 + 4 * easeOut(k));
        materials.flare.opacity = (1 - k) * (0.55 + 0.45 * Math.abs(Math.sin(k * 3 * Math.PI)));
      }
      if (!alive) endShower();
    }

    // The dish over the turret, a circle as wide as the dish's tilted ellipse is on average.
    const centre = wheelGroup.position;
    projected.set(centre.x, 0.02, centre.z).project(camera);
    const x = ((projected.x + 1) / 2) * size.w;
    const y = ((1 - projected.y) / 2) * size.h;
    edge.setFromMatrixColumn(camera.matrixWorld, 0).multiplyScalar(DISH).add(centre).setY(0.02).project(camera);
    const rx = (Math.abs(edge.x - projected.x) / 2) * size.w;
    edge.set(Math.sin(shot.az), 0, Math.cos(shot.az)).multiplyScalar(DISH).add(centre).setY(0.02).project(camera);
    const ry = (Math.abs(edge.y - projected.y) / 2) * size.h;
    const style = `${x.toFixed(1)},${y.toFixed(1)},${(2 * Math.sqrt(rx * ry)).toFixed(1)}`;
    if (style !== dishStyle && projected.z < 1) {
      dishStyle = style;
      element.style.setProperty('--dish-x', `${x.toFixed(1)}px`);
      element.style.setProperty('--dish-y', `${y.toFixed(1)}px`);
      element.style.setProperty('--dish-size', `${(2 * Math.sqrt(rx * ry)).toFixed(1)}px`);
      element.style.setProperty('--dish-shown', 'visible');
    }
    // The room: the lanterns swaying, the pools of light sweeping the floor, the neon breathing.
    const t = reduce ? 0 : now / 1000;
    for (const lantern of lanterns) lantern.rotation.z = 0.04 * Math.sin(t * 0.8 + lantern.userData.phase);
    pools.forEach((pool, i) => {
      const a = t * (0.25 + 0.07 * i) + (i * 2 * Math.PI) / pools.length;
      pool.position.x = roomAt.x + Math.cos(a) * (roomAt.w + 0.6);
      pool.position.z = roomAt.z + Math.sin(a * 1.3) * (roomAt.d + 0.6);
    });
    if (look.trim === 'neon') materials.neonGlow.opacity = 0.42 + 0.08 * Math.sin(t * 2.2);
    renderer.render(scene, camera);
  };

  // The pointer: a ray from the camera to the felt finds the bet under it.
  const raycaster = new Raycaster();
  const ndc = new Vector2();
  const hit = new Vector3();
  const surface = new Plane(UP, -0.001);
  function spotAt(event: PointerEvent): Spot | null {
    const rect = view.getBoundingClientRect();
    ndc.set(((event.clientX - rect.left) / rect.width) * 2 - 1, 1 - ((event.clientY - rect.top) / rect.height) * 2);
    raycaster.setFromCamera(ndc, camera);
    if (!raycaster.ray.intersectPlane(surface, hit)) return null;
    const u = hit.x - layout.position.x + W / 2;
    const v = hit.z - layout.position.z + D / 2;
    // The lines between belong to the bets on either side.
    const m = LINE / 2;
    return (
      spots.find((spot) => u >= spot.x - m && u < spot.x + spot.w + m && v >= spot.z - m && v < spot.z + spot.d + m) ??
      null
    );
  }
  function hover(spot: Spot | null) {
    if (spot === hovered) return;
    hovered = spot;
    emit('hover', spot ? [...spot.numbers] : null);
    view.style.cursor = spot && props.open ? 'pointer' : '';
    paintGlow();
  }
  /** The press under way: a tap if it ends on the bet it began on, without moving far (a scroll). */
  let press: { id: number; x: number; y: number; spot: Spot | null } | null = null;
  function onDown(event: PointerEvent) {
    if (event.button !== 0) return;
    const spot = spotAt(event);
    press = { id: event.pointerId, x: event.clientX, y: event.clientY, spot };
    if (event.pointerType !== 'mouse' && spot && props.open) {
      const text = spot.bet ? `${nameOf(spot.bet)} · ${odds(spot.numbers.length)}` : `${spot.n} · ${odds(1)}`;
      const [lx, lz] = local(spot.x + spot.w / 2, spot.z);
      projected.set(lx, 0, lz).add(layout.position).project(camera);
      tip.value = { text, x: ((projected.x + 1) / 2) * size.w, y: ((1 - projected.y) / 2) * size.h };
    }
  }
  function onMove(event: PointerEvent) {
    if (press?.id === event.pointerId && Math.hypot(event.clientX - press.x, event.clientY - press.y) > SLOP) {
      press = null;
      tip.value = null;
    }
    if (event.pointerType === 'mouse') hover(spotAt(event));
  }
  function onUp(event: PointerEvent) {
    const pressed = press;
    press = null;
    tip.value = null;
    if (!pressed || pressed.id !== event.pointerId || !pressed.spot || !props.open) return;
    if (spotAt(event) === pressed.spot) emit('add', [...pressed.spot.numbers]);
  }
  function onCancel() {
    press = null;
    tip.value = null;
  }
  function onLeave(event: PointerEvent) {
    if (event.pointerType === 'mouse') hover(null);
  }
  const listeners = [
    ['pointerdown', onDown],
    ['pointermove', onMove],
    ['pointerup', onUp],
    ['pointercancel', onCancel],
    ['pointerleave', onLeave],
  ] as const;
  for (const [name, listener] of listeners) view.addEventListener(name, listener);

  const resize = new ResizeObserver(relayout);
  resize.observe(element);
  const sight = new IntersectionObserver(([entry]) => {
    onScreen = !!entry?.isIntersecting;
    queue();
  });
  sight.observe(element);
  document.addEventListener('visibilitychange', queue);
  // A lost context comes back empty: three uploads the rest again, the room's light is drawn anew.
  const onRestored = () => (surround(), queue());
  view.addEventListener('webglcontextrestored', onRestored);

  let gone = false;
  // The numbers are painted in the page's mono font (the chips' stakes in its bold): again once it has loaded.
  Promise.all([document.fonts.load(FONT), document.fonts.load(BOLD)])
    .then(() => {
      if (gone) return;
      paintNumbers();
      numbersMap.needsUpdate = true;
      paintPrint();
      for (const look of chipLooks.values()) look.paint();
      queue();
    })
    .catch(() => {});

  paintPrint();
  light(marks, props.marked);
  light(lights, props.lit);
  syncChips();
  afterSpin();
  relayout();
  /** The last win celebrated: the one the page opened on is history. */
  let celebrated = props.celebrate?.key ?? null;

  const stops = [
    watch(
      () => [...props.marked].join(),
      () => (light(marks, props.marked), paintGlow()),
    ),
    watch(
      () => [...props.lit].join(),
      () => (light(lights, props.lit), paintGlow()),
    ),
    watch(() => props.mine.join(), paintGlow),
    watch(
      () => [props.edgeBps, props.open, locale.value],
      () => {
        view.style.cursor = hovered && props.open ? 'pointer' : '';
        paintPrint();
        paintGlow();
      },
    ),
    watch(() => [props.taps, props.placed, props.others], syncChips),
    // Another theme, another room's chips: the ones on the felt change with it.
    watch(chipTheme, () => {
      for (const chip of [...stacks.values()].flat()) chip.mesh.material = chipMaterials(chip.stake, chip.other);
      queue();
    }),
    watch(() => props.drawn, afterSpin),
    watch(() => [props.inset?.top, props.inset?.bottom], relayout),
    // A new win rains its chips once the ball is still (at once if it is), never under reduced motion.
    watch(
      () => props.celebrate?.key,
      (key) => {
        const win = props.celebrate;
        if (!key || !win || key === celebrated) return;
        celebrated = key;
        if (reduce) return;
        party = { number: win.number, jackpot: win.jackpot };
        afterSpin();
      },
    ),
  ];

  dispose = () => {
    gone = true;
    for (const stop of stops) stop();
    resize.disconnect();
    sight.disconnect();
    document.removeEventListener('visibilitychange', queue);
    view.removeEventListener('webglcontextrestored', onRestored);
    for (const [name, listener] of listeners) view.removeEventListener(name, listener);
    draw = () => {};
    afterSpin = () => {};
    const geometries = new Set<BufferGeometry>([chipGeometry]);
    const used = new Set<Material>([...Object.values(materials), ...poolMaterials]);
    for (const look of chipLooks.values()) used.add(look.edge).add(look.face);
    scene.traverse((part) => {
      if (part instanceof InstancedMesh) part.dispose();
      if (part instanceof Mesh) geometries.add(part.geometry);
    });
    for (const geometry of geometries) geometry.dispose();
    for (const material of used) material.dispose();
    for (const map of maps) map.dispose();
    scene.environment?.dispose();
    pmrem.dispose();
    renderer.dispose();
    view.remove();
  };
  queue();
});

onBeforeUnmount(() => {
  cancelAnimationFrame(frame);
  clearTimeout(landTimer);
  dispose();
});
</script>

<template>
  <div ref="root" class="absolute inset-0 overflow-hidden" dir="ltr" :style="free">
    <!-- Without WebGL: the flat wheel beside the felt, or above it. -->
    <div v-if="fallback" class="flat absolute inset-0 overflow-y-auto">
      <div
        class="mx-auto grid min-h-full max-w-6xl items-center gap-5 p-4 landscape:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]"
      >
        <div class="mx-auto w-full max-w-[26rem]">
          <RouletteWheel
            :ring="ring"
            :spinning="spinning"
            :result="result"
            :marked="marked"
            @landed="emit('landed', $event)"
          >
            <slot />
          </RouletteWheel>
        </div>
        <RouletteFelt
          :ring="ring"
          :edge-bps="edgeBps"
          :mine="mine"
          :taps="taps"
          :open="open"
          :drawn="drawn"
          :lit="lit"
          @add="emit('add', $event)"
          @hover="emit('hover', $event)"
        />
      </div>
    </div>
    <template v-else>
      <div ref="host" class="scene absolute inset-0" />
      <!-- The dish over the turret: the clock, the call, the number the ball stopped on. -->
      <div
        v-if="$slots.default"
        class="dish grid place-items-center rounded-full bg-default/75 text-center shadow-(--neu-in-sm) backdrop-blur-sm"
        dir="auto"
      >
        <slot />
      </div>
      <p
        v-if="tip"
        class="tip font-mono shadow-(--neu-sm)"
        :style="{ left: `${tip.x}px`, top: `${tip.y}px` }"
        aria-hidden="true"
      >
        {{ tip.text }}
      </p>
      <!-- The felt for the keyboard and screen readers: out of sight, over the table while a bet on it has focus. -->
      <div class="keys sr-only focus-within:not-sr-only">
        <RouletteFelt
          :ring="ring"
          :edge-bps="edgeBps"
          :mine="mine"
          :taps="taps"
          :open="open"
          :drawn="drawn"
          :lit="lit"
          @add="emit('add', $event)"
          @hover="emit('hover', $event)"
        />
      </div>
    </template>
  </div>
</template>

<style scoped>
.flat {
  padding-top: var(--free-top);
  padding-bottom: var(--free-bottom);
}

.scene :deep(canvas) {
  display: block;
  width: 100%;
  height: 100%;
  /* Taps and a mouse are the scene's; a finger sliding up or down still scrolls the page. */
  touch-action: pan-y;
}

/* The dish follows the wheel's centre on screen (set each frame the camera moves). */
.dish {
  position: absolute;
  left: var(--dish-x, 50%);
  top: var(--dish-y, 50%);
  width: var(--dish-size, 0);
  aspect-ratio: 1;
  translate: -50% -50%;
  visibility: var(--dish-shown, hidden);
}

/* The number under the finger, over it while pressed. */
.tip {
  position: absolute;
  z-index: 2;
  min-width: 3rem;
  padding: 0.4rem 0.6rem;
  border-radius: calc(var(--ui-radius) * 1.5);
  background: var(--casino-felt-deep);
  color: var(--casino-ivory);
  font-size: 1.25rem;
  font-weight: 600;
  line-height: 1;
  text-align: center;
  white-space: nowrap;
  translate: -50% calc(-100% - 0.5rem);
  pointer-events: none;
}

/* The felt, raised over the table in the free band while the keyboard is on it. */
.keys:focus-within {
  position: absolute;
  inset-inline: 0.75rem;
  top: calc(var(--free-top) + 0.75rem);
  z-index: 3;
  max-width: 36rem;
  max-height: calc(100% - var(--free-top) - var(--free-bottom) - 1.5rem);
  margin-inline: auto;
  padding: 0.5rem;
  overflow-y: auto;
  border-radius: calc(var(--ui-radius) * 4);
  background: var(--ui-bg);
  box-shadow: var(--neu-lg);
}
</style>
