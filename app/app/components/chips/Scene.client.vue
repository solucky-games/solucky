<script setup lang="ts">
import {
  BackSide,
  BoxGeometry,
  type BufferGeometry,
  CanvasTexture,
  CircleGeometry,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  Group,
  InstancedMesh,
  LatheGeometry,
  type Material,
  Matrix4,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Quaternion,
  Raycaster,
  Scene,
  SRGBColorSpace,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

import { type ChipLook, type ChipView, chipFace, lookOf } from '~/utils/chips';

/**
 * The cashier's chips in 3D: the balance as stacks, each chest open with its
 * chips inside. One renderer draws every picture into the rectangle of its
 * `data-chip-view` box in `scroller`, scissored, so the page keeps a single
 * WebGL context however many pictures it shows. The pictures sway gently, or
 * hold still for reduced motion; without WebGL it emits `unsupported`, and
 * the cashier shows flat chips instead. A click on a stack of the balance
 * lifts its top chip, which turns slowly to show both faces; another click
 * puts it back.
 */
const props = defineProps<{ views: readonly ChipView[]; scroller: HTMLElement | null }>();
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
/** A chest: its size, its walls, the velvet floor its chips stand on, how far its lid opens, and its chips' size. */
const W = 4.4;
const H = 1.6;
const D = 2.8;
const WALL = 0.16;
const FLOOR = 0.9;
const OPEN = (110 * Math.PI) / 180;
const CHEST_CHIP = 0.42;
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

/** One picture: its scene and camera, what sways (`root`) and bobs (`hinge`), the box its camera frames, and its lifted chips. */
interface Picture {
  key: string;
  signature: string;
  scene: Scene;
  camera: PerspectiveCamera;
  root: Group;
  hinge: Group | null;
  meshes: InstancedMesh[];
  width: number;
  height: number;
  target: Vector3;
  from: Vector3;
  phase: number;
  loose: Loose[];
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
        y: (k + 0.5) * thick,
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

let dispose = () => {};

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
  const shapes = {
    bottom: new BoxGeometry(W + 0.06, 0.14, D + 0.06),
    long: new BoxGeometry(W, H, WALL),
    short: new BoxGeometry(WALL, H, D - 2 * WALL),
    floor: new PlaneGeometry(W - 2 * WALL, D - 2 * WALL),
    post: new BoxGeometry(0.14, H, 0.14),
    lock: new BoxGeometry(0.5, 0.55, 0.06),
    lid: new CylinderGeometry(D / 2, D / 2, W, 40, 1, false, 0, Math.PI),
    band: new CylinderGeometry(D / 2 + 0.025, D / 2 + 0.025, 0.14, 40, 1, true, 0, Math.PI),
  };
  /** A chest's wood, gold and velvet; the rare one's black lacquer, richer gold and red velvet. */
  const dresses = [false, true].map((rich) => {
    const velvet = rich ? '#3b0e18' : '#24121a';
    return {
      body: new MeshStandardMaterial(
        rich ? { color: '#141419', roughness: 0.22, metalness: 0.15 } : { color: '#7b4a27', roughness: 0.75 },
      ),
      gold: new MeshStandardMaterial({
        color: rich ? '#f3c04a' : '#d6a12a',
        metalness: rich ? 0.95 : 0.85,
        roughness: rich ? 0.18 : 0.32,
        side: DoubleSide,
      }),
      velvet: new MeshStandardMaterial({ color: velvet, roughness: 1 }),
      lining: new MeshStandardMaterial({ color: velvet, roughness: 1, side: BackSide }),
    };
  });

  /** A texture from a canvas: its colours in sRGB, or plain data (a relief, a metal map). */
  function texture(canvas: HTMLCanvasElement, colour = true) {
    const map = new CanvasTexture(canvas);
    if (colour) map.colorSpace = SRGBColorSpace;
    map.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    return map;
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
  function face(look: ChipLook, pass: Pass) {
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
    g.font = `600 36px ${FONT}`;
    g.fillText('S☉', c, c - 82);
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

  /** Each denomination's materials (rim, top, bottom), made once and shared by every picture: lacquered, the foil in metal. */
  const chipMaterials = new Map<number, MeshPhysicalMaterial[]>();
  const LACQUER = { clearcoat: 0.6, clearcoatRoughness: 0.28, bumpScale: 1.5 };
  function materialsOf(value: number) {
    let found = chipMaterials.get(value);
    if (!found) {
      const look = lookOf(value);
      const metal = look.foil ? texture(face(look, 'metal'), false) : null;
      const top = new MeshPhysicalMaterial({
        ...LACQUER,
        map: texture(face(look, 'colour')),
        bumpMap: texture(face(look, 'relief'), false),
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
      chipMaterials.set(value, found);
    }
    return found;
  }

  /** One InstancedMesh per denomination for `spots`, added to `parent`; each knows its last spot (a stack's top). */
  function instance(spots: Spot[], parent: Group) {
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
      const mesh = new InstancedMesh(chip, materialsOf(value), list.length);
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

  /** An open chest: walls with a gold rim and dark insides, gold trim, a velvet floor and its lid thrown back. */
  function chest(premium: boolean) {
    const { body, gold, velvet, lining } = dresses[premium ? 1 : 0]!;
    const group = new Group();
    const add = (shape: BufferGeometry, material: Material | Material[], x: number, y: number, z: number) => {
      const mesh = new Mesh(shape, material);
      mesh.position.set(x, y, z);
      group.add(mesh);
      return mesh;
    };
    // A box's faces: +x, -x, +y (the rim), -y, +z, -z; each wall's inner face is the velvet's.
    add(shapes.bottom, gold, 0, 0.07, 0);
    add(shapes.long, [body, body, gold, body, body, velvet], 0, H / 2, D / 2 - WALL / 2);
    add(shapes.long, [body, body, gold, body, velvet, body], 0, H / 2, -D / 2 + WALL / 2);
    add(shapes.short, [velvet, body, gold, body, body, body], -W / 2 + WALL / 2, H / 2, 0);
    add(shapes.short, [body, velvet, gold, body, body, body], W / 2 - WALL / 2, H / 2, 0);
    add(shapes.floor, velvet, 0, FLOOR, 0).rotation.x = -Math.PI / 2;
    for (const x of [-W / 2, W / 2]) for (const z of [-D / 2, D / 2]) add(shapes.post, gold, x, H / 2, z);
    add(shapes.lock, gold, 0, H - 0.4, D / 2 + 0.03);
    // The lid turns on the back's top edge: closed, its flat side would rest on the walls.
    const hinge = new Group();
    hinge.position.set(0, H, -D / 2);
    const lid = (shape: BufferGeometry, material: Material, x: number) => {
      const mesh = new Mesh(shape, material);
      // Its axis across the chest, its dome up.
      mesh.rotation.z = Math.PI / 2;
      mesh.position.set(x, 0, D / 2);
      hinge.add(mesh);
    };
    lid(shapes.lid, body, 0);
    lid(shapes.lid, lining, 0);
    lid(shapes.band, gold, -W / 2 + 0.12);
    lid(shapes.band, gold, W / 2 - 0.12);
    hinge.rotation.x = -OPEN;
    group.add(hinge);
    return { group, hinge };
  }

  function build(view: ChipView, signature: string): Picture {
    const scene = new Scene();
    scene.environment = environment;
    scene.environmentIntensity = 0.8;
    const sun = new DirectionalLight(0xffffff, 1.8);
    sun.position.set(-4, 9, 7);
    scene.add(sun);
    const root = new Group();
    scene.add(root);
    const camera = new PerspectiveCamera(30, 1, 0.1, 200);
    const phase = seeded(view.key)() * 2 * Math.PI;
    const base = { key: view.key, signature, scene, camera, root, phase, loose: [] };
    if (!view.chest) {
      const meshes = instance(stackSpots(view), root);
      const width = Math.max(1, view.stacks.length) * 2.35 + 0.6;
      return { ...base, hinge: null, meshes, width, height: 3.3, target: new Vector3(0, 1.1, -0.2), from: STACKS_FROM };
    }
    const { group, hinge } = chest(!!view.premium);
    root.add(group);
    const meshes = instance(chestSpots(view), root);
    return { ...base, hinge, meshes, width: W + 1.2, height: 4.6, target: new Vector3(0, 1, 0.75), from: CHEST_FROM };
  }

  function drop(picture: Picture) {
    for (const mesh of picture.meshes) mesh.dispose();
    picture.scene.clear();
  }

  /** The pictures, rebuilt when what they show changes, kept otherwise. */
  const pictures = new Map<string, Picture>();
  function sync(views: readonly ChipView[]) {
    const keys = new Set(views.map((view) => view.key));
    for (const [key, picture] of pictures) {
      if (keys.has(key)) continue;
      drop(picture);
      pictures.delete(key);
    }
    for (const view of views) {
      const signature = JSON.stringify([view.stacks, view.chest, !!view.premium]);
      const old = pictures.get(view.key);
      if (old?.signature === signature) continue;
      if (old) drop(old);
      pictures.set(view.key, build(view, signature));
    }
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

  /** Sways the picture (and bobs a chest's lid) at `t` seconds, frames it for its box's shape, and places its lifted chips. */
  const aim = new Vector3();
  const show = new Vector3();
  function pose(picture: Picture, t: number, aspect: number) {
    picture.root.rotation.y = 0.07 * Math.sin(t * 0.45 + picture.phase);
    if (picture.hinge) picture.hinge.rotation.x = -OPEN + 0.035 * Math.sin(t * 1.1 + picture.phase);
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
    if (!picture || picture.hinge) return;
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
  function draw(time: number) {
    frame = 0;
    const box = element.getBoundingClientRect();
    const area = props.scroller?.getBoundingClientRect();
    renderer.setScissorTest(false);
    renderer.clear();
    if (area) {
      renderer.setScissorTest(true);
      const t = still() ? 0 : time / 1000;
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
        pose(picture, t, r.width / r.height);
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
  /** The scrolling area: its scroll and its content's size move the boxes, so the pictures follow; its clicks reach the stacks. */
  let followed: HTMLElement | null = null;
  function follow(scroller: HTMLElement | null) {
    followed?.removeEventListener('scroll', queue);
    followed?.removeEventListener('click', pick);
    followed = scroller;
    scroller?.addEventListener('scroll', queue, { passive: true });
    scroller?.addEventListener('click', pick);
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
    followed?.removeEventListener('scroll', queue);
    followed?.removeEventListener('click', pick);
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
    for (const dress of dresses) for (const material of Object.values(dress)) material.dispose();
    environment.dispose();
    pmrem.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  };

  // The faces print their values in the page's font: wait for it.
  await document.fonts.ready;
  if (gone) return;
  stop.push(
    watch(() => props.views, sync, { deep: true, immediate: true }),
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
