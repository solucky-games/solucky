/**
 * three.js pieces the card scenes share: the theme's colours as the renderer
 * wants them, a soft room's reflections, and a poker table with its cards and
 * its chips, painted on canvases in the casino's colours (poker's card room,
 * `components/poker/Room.client.vue`, and its table, `Scene.client.vue`). The
 * chips are painted as the roulette's (`roulette/Scene.client.vue`).
 *
 * Scene units are metres, more or less: the table's top is at y = 0, the
 * camera's side of it is +z.
 */
import {
  BoxGeometry,
  CanvasTexture,
  Color,
  CylinderGeometry,
  DynamicDrawUsage,
  EllipseCurve,
  ExtrudeGeometry,
  Group,
  InstancedMesh,
  type Material,
  Matrix4,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Path,
  PMREMGenerator,
  Quaternion,
  type Scene,
  Shape,
  ShapeGeometry,
  SRGBColorSpace,
  Vector3,
  type WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

import { type ChipLook, type ChipTheme, chipFace, DENOMINATIONS, lookOf, toChips } from './chips';

/** The page's mono font, which the scenes letter their chips and felts in. */
const MONO = '"JetBrains Mono", ui-monospace, monospace';

/** A CSS variable's value, on `element` (the page by default). */
export const cssValue = (variable: string, element: Element = document.documentElement) =>
  getComputedStyle(element).getPropertyValue(variable).trim() || '#888';

/** A theme colour (a CSS variable, in oklch) as the renderer wants it: painted on a canvas and read back. */
export function sceneColor(variable: string, element?: Element): Color {
  const g = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
  g.fillStyle = cssValue(variable, element);
  g.fillRect(0, 0, 1, 1);
  const [r, gr, b] = g.getImageData(0, 0, 1, 1).data;
  return new Color().setRGB(r! / 255, gr! / 255, b! / 255, SRGBColorSpace);
}

/** A canvas to paint a texture on, and its context. */
export function paintCanvas(width: number, height: number) {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  return { c, g: c.getContext('2d')! };
}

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

/** A rounded rectangle traced on `g` (or a `Path`) from its top left corner. */
function roundRect(g: CanvasRenderingContext2D | Path, x: number, y: number, w: number, h: number, r: number) {
  g.moveTo(x + r, y);
  g.lineTo(x + w - r, y);
  g.quadraticCurveTo(x + w, y, x + w, y + r);
  g.lineTo(x + w, y + h - r);
  g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  g.lineTo(x + r, y + h);
  g.quadraticCurveTo(x, y + h, x, y + h - r);
  g.lineTo(x, y + r);
  g.quadraticCurveTo(x, y, x + r, y);
}

const PIPS: Record<string, string> = { s: '♠', h: '♥', d: '♦', c: '♣' };

/** A card's face (`'As'`, `'Td'`…) as `Card.vue` draws it: ivory, its rank and suit in two corners and its suit large. */
function paintCardFace(g: CanvasRenderingContext2D, card: string) {
  const { width: w, height: h } = g.canvas;
  const [rank, suit] = card;
  g.clearRect(0, 0, w, h);
  g.beginPath();
  roundRect(g, 0, 0, w, h, w * 0.09);
  g.fillStyle = cssValue('--casino-ivory');
  g.fill();
  const shade = g.createLinearGradient(0, 0, w, h);
  shade.addColorStop(0, 'rgba(0,0,0,0)');
  shade.addColorStop(1, 'rgba(0,0,0,0.1)');
  g.fillStyle = shade;
  g.fill();
  g.fillStyle = cssValue(suit === 'h' || suit === 'd' ? '--casino-red' : '--casino-black');
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const label = rank === 'T' ? '10' : rank!;
  const pip = PIPS[suit!] ?? '';
  const corner = (x: number, y: number, turn: number) => {
    g.save();
    g.translate(x, y);
    g.rotate(turn);
    g.font = `800 ${w * 0.24}px ${MONO}`;
    g.fillText(label, 0, 0);
    g.font = `${w * 0.2}px serif`;
    g.fillText(pip, 0, w * 0.22);
    g.restore();
  };
  corner(w * 0.17, h * 0.12, 0);
  corner(w * 0.83, h * 0.88, Math.PI);
  g.font = `${w * 0.56}px serif`;
  g.fillText(pip, w / 2, h / 2 + w * 0.04);
}

/** A card's back: red glass under a brass lattice, the sun in the middle. */
function paintCardBack(g: CanvasRenderingContext2D) {
  const { width: w, height: h } = g.canvas;
  const brass = cssValue('--casino-brass');
  g.clearRect(0, 0, w, h);
  g.beginPath();
  roundRect(g, 0, 0, w, h, w * 0.09);
  g.fillStyle = cssValue('--casino-red');
  g.fill();
  g.save();
  g.clip();
  g.strokeStyle = brass;
  g.globalAlpha = 0.35;
  g.lineWidth = w * 0.012;
  for (let k = -h; k < w + h; k += w * 0.09) {
    g.beginPath();
    g.moveTo(k, 0);
    g.lineTo(k - h, h);
    g.moveTo(k, 0);
    g.lineTo(k + h, h);
    g.stroke();
  }
  g.restore();
  g.globalAlpha = 1;
  g.strokeStyle = brass;
  g.lineWidth = w * 0.025;
  g.beginPath();
  roundRect(g, w * 0.06, w * 0.06, w * 0.88, h - w * 0.12, w * 0.06);
  g.stroke();
  g.fillStyle = brass;
  g.beginPath();
  g.arc(w / 2, h / 2, w * 0.17, 0, 2 * Math.PI);
  g.fill();
  g.fillStyle = cssValue('--casino-red');
  g.beginPath();
  g.arc(w / 2, h / 2, w * 0.12, 0, 2 * Math.PI);
  g.fill();
  g.fillStyle = brass;
  g.beginPath();
  g.arc(w / 2, h / 2, w * 0.045, 0, 2 * Math.PI);
  g.fill();
}

/** The sun of S☉Lucky in gold on a disc: the house's face at the tables. */
export function paintSun(g: CanvasRenderingContext2D) {
  const s = g.canvas.width;
  const c = s / 2;
  const gold = g.createLinearGradient(0, 0, s, s);
  gold.addColorStop(0, cssValue('--casino-brass'));
  gold.addColorStop(1, cssValue('--casino-brass-deep'));
  g.clearRect(0, 0, s, s);
  g.fillStyle = gold;
  g.beginPath();
  g.arc(c, c, c, 0, 2 * Math.PI);
  g.fill();
  g.strokeStyle = cssValue('--casino-black');
  g.lineWidth = s * 0.07;
  g.beginPath();
  g.arc(c, c, c * 0.52, 0, 2 * Math.PI);
  g.stroke();
  g.fillStyle = cssValue('--casino-black');
  g.beginPath();
  g.arc(c, c, c * 0.14, 0, 2 * Math.PI);
  g.fill();
}

/** A table's half sizes along x and z: the felt's oval, and the padded rail round it. */
export interface TableSize {
  rx: number;
  rz: number;
}
export const WIDE_TABLE: TableSize = { rx: 1.25, rz: 0.72 };
const RAIL = 0.12;

/**
 * Where place `p` of `n` is round a table, `out` of the way from its middle
 * to the felt's edge (1 is the edge): place 0 nearest the camera, then
 * clockwise seen from above, as `Table.vue` lays its seats out.
 */
export function around(size: TableSize, p: number, n: number, out: number) {
  const a = Math.PI / 2 + (2 * Math.PI * p) / n;
  return { x: size.rx * out * Math.cos(a), z: size.rz * out * Math.sin(a), a };
}

/** An oval's outline. */
function oval(path: Path, rx: number, rz: number, clockwise = false) {
  const points = new EllipseCurve(0, 0, rx, rz, 0, 2 * Math.PI, clockwise).getPoints(96);
  path.setFromPoints(points);
  return path;
}

/** A card: its width, length and thickness. */
export const CARD = { w: 0.11, h: 0.155, t: 0.002 };
/** A chip: its radius and thickness; the most shown in one column. */
export const CHIP = { r: 0.026, h: 0.008, column: 14 };

/** A pile of chips somewhere on the table: where it is, where it goes, how big it is now. */
export interface Pile {
  chips: [value: number, count: number][];
  at: Vector3;
  to: Vector3;
  /** It shrinks to nothing as it leaves (`gone`). */
  scale: number;
  gone: boolean;
}

/**
 * What a scene makes and gives back when it goes: the soft room's
 * reflections (no tone mapping, so the casino's colours stay true), its
 * textures and materials, a poker table, cards and chips.
 */
export function sceneKit(renderer: WebGLRenderer, scene: Scene, light = 0.7) {
  const pmrem = new PMREMGenerator(renderer);
  /** Lights the scene with a soft room: again after a lost context comes back. */
  function surround() {
    const room = new RoomEnvironment();
    scene.environment?.dispose();
    scene.environment = pmrem.fromScene(room, 0.04).texture;
    room.dispose();
  }
  surround();
  scene.environmentIntensity = light;

  const owned = new Set<{ dispose(): void }>();
  const own = <T extends { dispose(): void }>(thing: T): T => (owned.add(thing), thing);
  function texture(source: HTMLCanvasElement) {
    const map = own(new CanvasTexture(source));
    map.colorSpace = SRGBColorSpace;
    map.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    return map;
  }

  // Cards: a slab with the back on top (+y) and the face below (-y), turned over about x to show it.
  const cardGeometry = own(new BoxGeometry(CARD.w, CARD.t, CARD.h));
  const cardEdge = own(new MeshStandardMaterial({ color: sceneColor('--casino-ivory'), roughness: 0.6 }));
  const back = paintCanvas(256, 360);
  paintCardBack(back.g);
  const cardBack = own(
    new MeshPhysicalMaterial({ map: texture(back.c), alphaTest: 0.5, roughness: 0.35, clearcoat: 0.5 }),
  );
  const faces = new Map<string, Material>();
  /** A card's materials: face down (`null`) its back on both sides. */
  function cardMaterials(card: string | null): Material[] {
    let face = card ? faces.get(card) : cardBack;
    if (!face) {
      const paint = paintCanvas(256, 360);
      paintCardFace(paint.g, card!);
      face = own(new MeshStandardMaterial({ map: texture(paint.c), alphaTest: 0.5, roughness: 0.55 }));
      faces.set(card!, face);
    }
    return [cardEdge, cardEdge, cardBack, face, cardEdge, cardEdge];
  }
  const card = (code: string | null) => {
    const mesh = new Mesh(cardGeometry, cardMaterials(code));
    mesh.castShadow = true;
    return mesh;
  };

  // Chips: one instanced mesh per denomination holds every chip of it on the table.
  const chipGeometry = own(new CylinderGeometry(CHIP.r, CHIP.r, CHIP.h, 32));
  const chipMeshes = new Map<number, InstancedMesh>();
  const chipPaints: ((theme?: ChipTheme) => void)[] = [];
  const CAPACITY = 600;
  for (const { value } of DENOMINATIONS) {
    const face = paintCanvas(128, 128);
    const edge = paintCanvas(256, 16);
    const faceMap = texture(face.c);
    const edgeMap = texture(edge.c);
    chipPaints.push((theme) => {
      const look = lookOf(value, theme);
      paintChipFace(face.g, look, chipFace(value));
      paintChipEdge(edge.g, look);
      faceMap.needsUpdate = edgeMap.needsUpdate = true;
    });
    const coat = { roughness: 0.45, clearcoat: 0.6, clearcoatRoughness: 0.25 };
    const faceMaterial = own(new MeshPhysicalMaterial({ map: faceMap, ...coat }));
    const edgeMaterial = own(new MeshPhysicalMaterial({ map: edgeMap, ...coat }));
    const mesh = own(new InstancedMesh(chipGeometry, [edgeMaterial, faceMaterial, faceMaterial], CAPACITY));
    mesh.instanceMatrix.setUsage(DynamicDrawUsage);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.count = 0;
    mesh.frustumCulled = false;
    chipMeshes.set(value, mesh);
  }
  /** Paints the chips in a cashier's room (the theme's, `useTheme().chips`), or the site's. */
  const paintChips = (theme?: ChipTheme) => chipPaints.forEach((paint) => paint(theme));
  paintChips();
  const place = new Matrix4();
  const spot = new Vector3();
  const size = new Vector3();
  const still = new Quaternion();
  /** Stacks every pile's chips, a column per denomination side by side, and sets the meshes' counts. */
  function stackPiles(piles: Iterable<Pile>) {
    const counts = new Map<number, number>();
    for (const pile of piles) {
      if (pile.scale < 0.02) continue;
      pile.chips.forEach(([value, count], column) => {
        const mesh = chipMeshes.get(value);
        if (!mesh) return;
        const side = (column - (pile.chips.length - 1) / 2) * CHIP.r * 2.15 * pile.scale;
        const shown = Math.min(count, CHIP.column);
        for (let k = 0; k < shown; k++) {
          const n = counts.get(value) ?? 0;
          if (n >= CAPACITY) return;
          spot.set(pile.at.x + side, pile.at.y + (k + 0.5) * CHIP.h * pile.scale, pile.at.z);
          size.setScalar(pile.scale);
          mesh.setMatrixAt(n, place.compose(spot, still, size));
          counts.set(value, n + 1);
        }
      });
    }
    for (const [value, mesh] of chipMeshes) {
      mesh.count = counts.get(value) ?? 0;
      mesh.instanceMatrix.needsUpdate = true;
    }
  }
  const pileOf = (chips: number) => toChips(BigInt(Math.max(0, Math.floor(chips))));

  /**
   * A poker table of `seats` seats: the felt (`felt`, painted on a canvas,
   * or plain), the padded rail with its brass line, its pedestal, and a
   * chair at each seat.
   */
  function table(tableSize: TableSize, seats: number, felt?: (g: CanvasRenderingContext2D) => void) {
    const { rx, rz } = tableSize;
    const group = new Group();
    const top = new Shape();
    oval(top, rx, rz);
    const feltGeometry = own(new ShapeGeometry(top, 96).rotateX(-Math.PI / 2));
    let feltMaterial: MeshStandardMaterial;
    if (felt) {
      const paint = paintCanvas(1024, Math.round((1024 * rz) / rx));
      felt(paint.g);
      const map = texture(paint.c);
      // The shape's own coordinates are its UVs: brought to 0…1 across the oval.
      map.repeat.set(1 / (2 * rx), 1 / (2 * rz));
      map.offset.set(0.5, 0.5);
      feltMaterial = own(new MeshStandardMaterial({ map, roughness: 0.95 }));
    } else feltMaterial = own(new MeshStandardMaterial({ color: sceneColor('--casino-felt'), roughness: 0.95 }));
    const cloth = new Mesh(feltGeometry, feltMaterial);
    cloth.receiveShadow = true;
    cloth.userData.table = true;
    group.add(cloth);

    const ring = new Shape();
    oval(ring, rx + RAIL, rz + RAIL);
    ring.holes.push(oval(new Path(), rx - 0.01, rz - 0.01, true));
    const railGeometry = own(
      new ExtrudeGeometry(ring, {
        depth: 0.05,
        bevelEnabled: true,
        bevelThickness: 0.025,
        bevelSize: 0.03,
        bevelSegments: 4,
        curveSegments: 96,
      }).rotateX(-Math.PI / 2),
    );
    const leather = own(
      new MeshPhysicalMaterial({
        color: sceneColor('--casino-wood-deep'),
        roughness: 0.5,
        clearcoat: 0.4,
        clearcoatRoughness: 0.4,
      }),
    );
    const rail = new Mesh(railGeometry, leather);
    rail.castShadow = true;
    rail.receiveShadow = true;
    rail.userData.table = true;
    group.add(rail);

    const line = new Shape();
    oval(line, rx + 0.005, rz + 0.005);
    line.holes.push(oval(new Path(), rx - 0.012, rz - 0.012, true));
    const brass = own(
      new MeshPhysicalMaterial({ color: sceneColor('--casino-brass'), metalness: 0.9, roughness: 0.3 }),
    );
    const trim = new Mesh(own(new ShapeGeometry(line, 96).rotateX(-Math.PI / 2)), brass);
    trim.position.y = 0.002;
    group.add(trim);

    const wood = own(new MeshStandardMaterial({ color: sceneColor('--casino-wood'), roughness: 0.6 }));
    const pedestal = new Mesh(own(new CylinderGeometry(0.22, 0.34, 0.72, 32)), wood);
    pedestal.position.y = -0.4;
    pedestal.castShadow = true;
    group.add(pedestal);

    // The chairs: a seat and a back, facing the table.
    const chairSeat = own(new CylinderGeometry(0.17, 0.15, 0.06, 24));
    const chairBack = own(new BoxGeometry(0.3, 0.32, 0.05));
    const chairLeg = own(new CylinderGeometry(0.025, 0.04, 0.42, 12));
    const upholstery = own(
      new MeshPhysicalMaterial({ color: sceneColor('--casino-red').multiplyScalar(0.55), roughness: 0.6, sheen: 0.6 }),
    );
    const chairs: Group[] = [];
    for (let p = 0; p < seats; p++) {
      const at = around({ rx: rx + RAIL, rz: rz + RAIL }, p, seats, 1);
      const out = new Vector3(Math.cos(at.a), 0, Math.sin(at.a)).multiplyScalar(0.3);
      const chair = new Group();
      const seat = new Mesh(chairSeat, upholstery);
      seat.position.y = -0.3;
      const rest = new Mesh(chairBack, upholstery);
      rest.position.set(0, -0.12, 0.17);
      const leg = new Mesh(chairLeg, wood);
      leg.position.y = -0.53;
      for (const part of [seat, rest, leg]) part.castShadow = true;
      chair.add(seat, rest, leg);
      chair.position.set(at.x + out.x, 0, at.z + out.z);
      chair.lookAt(0, 0, 0);
      chair.rotateY(Math.PI);
      chairs.push(chair);
      group.add(chair);
    }
    return { group, chairs };
  }

  return {
    own,
    texture,
    surround,
    card,
    cardMaterials,
    chipMeshes: [...chipMeshes.values()],
    paintChips,
    stackPiles,
    pileOf,
    table,
    dispose() {
      for (const thing of owned) thing.dispose();
      scene.environment?.dispose();
      pmrem.dispose();
    },
  };
}

export type SceneKit = ReturnType<typeof sceneKit>;
