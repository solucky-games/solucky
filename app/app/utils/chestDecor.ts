import type { ChipTheme } from './chips';

/**
 * The cashier's chests theme by theme (`CHIP_THEMES`): what each is made of,
 * its colours and the motifs painted on it, for `ChipsScene` to build and
 * dress. Everything here paints on 2D canvases, which the scene turns into
 * textures. A panel is painted twice, in colour and as its metal map (green
 * the roughness, blue the metalness), so gold leaf and iron shine where
 * lacquer, wood or paint does not.
 */

/** A chest's body: glossy lacquer, rough wood or brushed steel. */
export type Finish = 'lacquer' | 'wood' | 'steel';

/**
 * A chest's colours: its body (`base` lit, `deep` in shade), its leaf (gold,
 * iron or paint: `light` and `shade` its sheen, `leaf` its metal map), its
 * trim (corners, feet, rims, hasp) and its lining with the thread worked in.
 */
export interface Palette {
  base: string;
  deep: string;
  gold: string;
  light: string;
  shade: string;
  leaf: string;
  trim: string;
  trimMetal: number;
  trimRough: number;
  silk: string;
  thread: string;
}

/** What a motif paints with: its context, its size in pixels and pixels to a unit, the leaf, and the body showing through it. */
export interface Gilding {
  g: CanvasRenderingContext2D;
  w: number;
  h: number;
  u: number;
  gold: string | CanvasGradient;
  cut: string | CanvasGradient;
}

type Motif = (gilt: Gilding) => void;

/**
 * A theme's chests: their finish, every chest's palette then the rare one's,
 * the lid (a temple roof, a sea chest's dome or flat), the motifs of the
 * walls (`end` for the short ones), the lid's band, its top and its inside,
 * the mark struck on the lock (and on the chips), the colours of the light
 * and sparks inside, what else it wears (a tassel, an ingot on the lid,
 * marquee bulbs round it), and the balance's table.
 */
export interface Decor {
  finish: Finish;
  palettes: readonly [Palette, Palette];
  lid: 'roof' | 'dome' | 'flat';
  wall: (gilt: Gilding, end: boolean) => void;
  band: Motif;
  top: Motif;
  inside: Motif;
  mark: (gilt: Gilding, x: number, y: number, r: number) => void;
  glow: string;
  spark: readonly [number, number, number];
  tassel?: boolean;
  ingot?: boolean;
  bulbs?: boolean;
  table: { felt: string; rail: string; line: string };
}

/** Canvas pixels to a unit, for the chests' panels. */
const PX = 150;
const FONT = '"Space Grotesk", system-ui, sans-serif';
const TAU = 2 * Math.PI;

/** A repeatable random sequence, so a panel paints the same every time. */
function random(key: string) {
  let a = 2166136261;
  for (const char of key) a = Math.imul(a ^ char.charCodeAt(0), 16777619);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A canvas `w` by `h` units. */
function sheet(w: number, h: number) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(w * PX);
  canvas.height = Math.round(h * PX);
  return [canvas, canvas.getContext('2d')!] as const;
}

/** Each finish's metal map: lacquer glossy, wood rough, steel brushed metal. */
const BODY_METAL: Record<Finish, string> = {
  lacquer: 'rgb(0,64,0)',
  wood: 'rgb(0,215,0)',
  steel: 'rgb(0,105,235)',
};

/** The body's colours: lacquer shaded, wood in planks (running down the canvas for `vertical`), steel brushed. */
function body(
  g: CanvasRenderingContext2D,
  width: number,
  height: number,
  palette: Palette,
  finish: Finish,
  vertical: boolean,
) {
  const shade = g.createLinearGradient(0, 0, width * 0.3, height);
  shade.addColorStop(0, palette.base);
  shade.addColorStop(1, palette.deep);
  g.fillStyle = shade;
  g.fillRect(0, 0, width, height);
  const next = random(`${palette.base}${width}x${height}`);
  if (finish === 'wood') {
    // Boards of a slightly different tone each, grained, with dark seams.
    const [across, along] = vertical ? [width, height] : [height, width];
    const board = PX * 0.34;
    for (let at = 0; at < across; at += board) {
      g.save();
      if (vertical) g.setTransform(0, 1, 1, 0, 0, 0);
      g.fillStyle = `rgba(${next() < 0.5 ? '0,0,0' : '255,220,170'},${0.04 + next() * 0.1})`;
      g.fillRect(0, at, along, board);
      g.strokeStyle = 'rgba(30,14,4,0.22)';
      g.lineWidth = 1.2;
      for (let k = 0; k < 6; k++) {
        const y = at + board * (0.15 + 0.7 * next());
        const wave = 1.5 + next() * 3;
        g.beginPath();
        for (let x = 0; x <= along; x += 12) g.lineTo(x, y + wave * Math.sin(x / (40 + next() * 30)));
        g.stroke();
      }
      g.fillStyle = 'rgba(20,8,2,0.75)';
      g.fillRect(0, at, along, 2.5);
      g.restore();
    }
  } else if (finish === 'steel') {
    for (let k = 0; k < height * 1.5; k++) {
      g.fillStyle = `rgba(${next() < 0.5 ? '255,255,255' : '0,0,0'},${0.03 + next() * 0.05})`;
      g.fillRect(next() * width * 0.5, next() * height, width * (0.3 + next() * 0.7), 1);
    }
  }
}

/**
 * A panel `w` by `h` units of the chest's body, painted on by `motif` in its
 * leaf: in colour, or as its metal map.
 */
export function paintPanel(
  w: number,
  h: number,
  palette: Palette,
  finish: Finish,
  pass: 'colour' | 'metal',
  motif: Motif,
  vertical = false,
) {
  const [canvas, g] = sheet(w, h);
  const { width, height } = canvas;
  const cut = pass === 'metal' ? BODY_METAL[finish] : palette.deep;
  if (pass === 'metal') {
    g.fillStyle = cut;
    g.fillRect(0, 0, width, height);
  } else body(g, width, height, palette, finish, vertical);
  let gold: string | CanvasGradient = palette.leaf;
  if (pass === 'colour') {
    const leaf = g.createLinearGradient(0, 0, 0, height);
    leaf.addColorStop(0, palette.light);
    leaf.addColorStop(0.4, palette.gold);
    leaf.addColorStop(1, palette.shade);
    gold = leaf;
  }
  g.fillStyle = g.strokeStyle = gold;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  motif({ g, w: width, h: height, u: PX, gold, cut });
  return canvas;
}

/** The lining `w` by `h` units: silk or felt with a lozenge woven in, and `motif` worked over it in thread. */
export function paintLining(w: number, h: number, palette: Palette, motif?: Motif) {
  const [canvas, g] = sheet(w, h);
  const { width, height } = canvas;
  g.fillStyle = palette.silk;
  g.fillRect(0, 0, width, height);
  const sheen = g.createLinearGradient(0, 0, width, height);
  sheen.addColorStop(0, 'rgba(255,255,255,0.12)');
  sheen.addColorStop(0.5, 'rgba(255,255,255,0)');
  sheen.addColorStop(1, 'rgba(0,0,0,0.2)');
  g.fillStyle = sheen;
  g.fillRect(0, 0, width, height);
  g.globalAlpha = 0.16;
  g.fillStyle = palette.thread;
  const step = PX * 0.25;
  for (let row = 0; row * step < height + step; row++)
    for (let x = (row % 2) * (step / 2); x < width + step; x += step) {
      const y = row * step;
      g.beginPath();
      g.moveTo(x, y - step * 0.22);
      g.lineTo(x + step * 0.16, y);
      g.lineTo(x, y + step * 0.22);
      g.lineTo(x - step * 0.16, y);
      g.fill();
    }
  g.globalAlpha = 1;
  if (motif) {
    g.fillStyle = g.strokeStyle = palette.thread;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    motif({ g, w: width, h: height, u: PX, gold: palette.thread, cut: palette.silk });
  }
  return canvas;
}

/**
 * The lock's plate: all leaf, beaded round its edge, the theme's mark struck
 * into it (in the body's colour, the leaf showing through its details).
 */
export function plate(mark: Decor['mark']): Motif {
  return (gilt) => {
    const { g, w } = gilt;
    g.fillRect(0, 0, w, w);
    g.fillStyle = gilt.cut;
    for (let k = 0; k < 24; k++) {
      const a = (k / 24) * TAU;
      g.beginPath();
      g.arc(w / 2 + Math.cos(a) * w * 0.42, w / 2 + Math.sin(a) * w * 0.42, w * 0.015, 0, TAU);
      g.fill();
    }
    g.fillStyle = g.strokeStyle = gilt.cut;
    mark({ ...gilt, gold: gilt.cut, cut: gilt.gold }, w / 2, w / 2, w * 0.3);
    g.fillStyle = g.strokeStyle = gilt.gold;
  };
}

/** Sets both the fill and the stroke. */
function ink(g: CanvasRenderingContext2D, style: string | CanvasGradient) {
  g.fillStyle = g.strokeStyle = style;
}

/** A double frame, `inset` pixels in. */
function border({ g, w, h, u }: Gilding, inset: number) {
  g.lineWidth = u * 0.03;
  g.strokeRect(inset, inset, w - 2 * inset, h - 2 * inset);
  const inner = inset + u * 0.055;
  g.lineWidth = u * 0.012;
  g.strokeRect(inner, inner, w - 2 * inner, h - 2 * inner);
}

// Chinese.

/** One square spiral of the key fret, in a unit cell, led in from the one before. */
const FRET = [
  [-0.25, 1],
  [0, 1],
  [0, 0],
  [1, 0],
  [1, 0.8],
  [0.25, 0.8],
  [0.25, 0.25],
  [0.75, 0.25],
  [0.75, 0.55],
  [0.5, 0.55],
] as const;

/** The key fret (回纹): a row of square spirals from `x0` to `x1`, `size` pixels high from `y`, between two rules. */
function fret({ g }: Gilding, x0: number, x1: number, y: number, size: number) {
  const count = Math.max(1, Math.round((x1 - x0) / size));
  const step = (x1 - x0) / count;
  g.lineWidth = size * 0.1;
  for (let k = 0; k < count; k++) {
    g.beginPath();
    for (const [a, b] of FRET) g.lineTo(x0 + (k + 0.1 + 0.8 * a) * step, y + b * size);
    g.stroke();
  }
  g.lineWidth = size * 0.07;
  g.beginPath();
  for (const rule of [y - size * 0.22, y + size * 1.22]) {
    g.moveTo(x0, rule);
    g.lineTo(x1, rule);
  }
  g.stroke();
}

/** An auspicious cloud (祥云) of radius about `r`: a scroll curling in, two smaller ones beside it and a trailing stroke under them; `flip` mirrors it. */
function cloud({ g }: Gilding, x: number, y: number, r: number, flip = false) {
  g.save();
  g.translate(x, y);
  if (flip) g.scale(-1, 1);
  g.lineWidth = r * 0.13;
  const scroll = (cx: number, cy: number, size: number, way: number) => {
    g.beginPath();
    for (let i = 0; i <= 40; i++) {
      const a = (i / 40) * Math.PI * 3;
      const radius = size * (1 - 0.75 * (i / 40));
      g.lineTo(cx + way * radius * Math.cos(a), cy - radius * Math.sin(a));
    }
    g.stroke();
  };
  scroll(0, -r * 0.1, r * 0.45, 1);
  scroll(-r * 0.78, r * 0.12, r * 0.3, -1);
  scroll(r * 0.72, r * 0.18, r * 0.24, 1);
  g.beginPath();
  g.moveTo(-r * 1.15, r * 0.42);
  g.quadraticCurveTo(0, r * 0.72, r * 1.05, r * 0.42);
  g.quadraticCurveTo(r * 1.45, r * 0.3, r * 1.7, r * 0.05);
  g.stroke();
  g.restore();
}

/** A coin with its square hole, engraved with a ring, a square and four marks where its characters would be. */
function coin({ g, gold, cut }: Gilding, x: number, y: number, r: number) {
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fill();
  ink(g, cut);
  g.lineWidth = r * 0.06;
  g.beginPath();
  g.arc(x, y, r * 0.84, 0, TAU);
  g.stroke();
  g.strokeRect(x - r * 0.42, y - r * 0.42, r * 0.84, r * 0.84);
  g.fillRect(x - r * 0.28, y - r * 0.28, r * 0.56, r * 0.56);
  for (let k = 0; k < 4; k++) {
    const a = (k * Math.PI) / 2;
    g.save();
    g.translate(x + Math.cos(a) * r * 0.63, y + Math.sin(a) * r * 0.63);
    g.rotate(a);
    g.fillRect(-r * 0.12, -r * 0.05, r * 0.24, r * 0.1);
    g.restore();
  }
  ink(g, gold);
}

/** A coin between four clouds, in a frame. */
function medallion(gilt: Gilding) {
  const { w, h, u } = gilt;
  border(gilt, u * 0.08);
  coin(gilt, w / 2, h / 2, u * 0.3);
  cloud(gilt, w / 2 - u * 0.95, h / 2 + u * 0.05, u * 0.32, true);
  cloud(gilt, w / 2 + u * 0.95, h / 2 + u * 0.05, u * 0.32);
  cloud(gilt, w / 2 - u * 0.35, h / 2 - u * 0.55, u * 0.2);
  cloud(gilt, w / 2 + u * 0.35, h / 2 + u * 0.6, u * 0.2, true);
}

// Vegas.

/** A five-pointed star. */
function star({ g }: Gilding, x: number, y: number, r: number) {
  g.beginPath();
  for (let k = 0; k < 10; k++) {
    const a = -Math.PI / 2 + (k * Math.PI) / 5;
    const radius = k % 2 ? r * 0.42 : r;
    g.lineTo(x + radius * Math.cos(a), y + radius * Math.sin(a));
  }
  g.closePath();
  g.fill();
}

/** A star in a ring: the Vegas mark. */
function starMark(gilt: Gilding, x: number, y: number, r: number) {
  const { g } = gilt;
  g.lineWidth = r * 0.1;
  g.beginPath();
  g.arc(x, y, r * 0.95, 0, TAU);
  g.stroke();
  star(gilt, x, y, r * 0.72);
}

/** A playing card's suit: 0 spades, 1 hearts, 2 clubs, 3 diamonds. */
function suit({ g }: Gilding, kind: number, x: number, y: number, r: number) {
  g.beginPath();
  if (kind === 3) {
    g.moveTo(x, y - r);
    g.lineTo(x + r * 0.7, y);
    g.lineTo(x, y + r);
    g.lineTo(x - r * 0.7, y);
  } else if (kind === 2) {
    for (const [dx, dy] of [
      [0, -0.45],
      [-0.45, 0.15],
      [0.45, 0.15],
    ] as const) {
      g.moveTo(x + dx * r + r * 0.4, y + dy * r);
      g.arc(x + dx * r, y + dy * r, r * 0.4, 0, TAU);
    }
  } else {
    // A heart, pointing down; a spade is one upside down.
    const way = kind === 1 ? 1 : -1;
    g.moveTo(x, y + way * r);
    g.bezierCurveTo(x - r * 1.2, y + way * r * 0.1, x - r * 0.7, y - way * r * 0.9, x, y - way * r * 0.35);
    g.bezierCurveTo(x + r * 0.7, y - way * r * 0.9, x + r * 1.2, y + way * r * 0.1, x, y + way * r);
  }
  g.fill();
  if (kind === 0 || kind === 2) {
    g.beginPath();
    g.moveTo(x, y + r * 0.1);
    g.lineTo(x + r * 0.3, y + r);
    g.lineTo(x - r * 0.3, y + r);
    g.fill();
  }
}

/** A row of lozenges from `x0` to `x1`, `size` pixels high from `y`, filled and outlined in turn. */
function lozenges({ g }: Gilding, x0: number, x1: number, y: number, size: number) {
  const count = Math.max(1, Math.round((x1 - x0) / (size * 0.75)));
  const step = (x1 - x0) / count;
  g.lineWidth = size * 0.08;
  for (let k = 0; k < count; k++) {
    const x = x0 + (k + 0.5) * step;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + step * 0.42, y + size / 2);
    g.lineTo(x, y + size);
    g.lineTo(x - step * 0.42, y + size / 2);
    g.closePath();
    if (k % 2) g.stroke();
    else g.fill();
  }
}

/** An art deco sunburst: `count` rays from (x, y), from `r0` out to `r1`. */
function sunburst({ g }: Gilding, x: number, y: number, r0: number, r1: number, count: number) {
  for (let k = 0; k < count; k++) {
    const a = (k / count) * TAU;
    g.lineWidth = k % 2 ? r1 * 0.012 : r1 * 0.03;
    g.beginPath();
    g.moveTo(x + r0 * Math.cos(a), y + r0 * Math.sin(a));
    g.lineTo(x + r1 * Math.cos(a), y + r1 * Math.sin(a));
    g.stroke();
  }
}

// Pirate.

/** A rivet's dome: leaf, ringed in the body's colour. */
function rivet({ g, cut, gold }: Gilding, x: number, y: number, r: number) {
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fill();
  ink(g, cut);
  g.lineWidth = r * 0.3;
  g.stroke();
  ink(g, gold);
}

/** An iron strap from (x, y), `w` by `h` pixels, riveted along its length. */
function strap(gilt: Gilding, x: number, y: number, w: number, h: number) {
  const { g } = gilt;
  g.fillRect(x, y, w, h);
  const along = w > h;
  const length = along ? w : h;
  const thick = along ? h : w;
  const count = Math.max(2, Math.round(length / (thick * 2.2)));
  for (let k = 0; k < count; k++) {
    const at = (k + 0.5) * (length / count);
    rivet(gilt, along ? x + at : x + w / 2, along ? y + h / 2 : y + at, thick * 0.16);
  }
}

/** A skull over crossed bones. */
function skull(gilt: Gilding, x: number, y: number, r: number) {
  const { g, cut, gold } = gilt;
  g.lineWidth = r * 0.2;
  for (const way of [-1, 1]) {
    g.beginPath();
    g.moveTo(x - r * 0.9, y + r * (way < 0 ? -0.05 : 0.85));
    g.lineTo(x + r * 0.9, y + r * (way < 0 ? 0.85 : -0.05));
    g.stroke();
    for (const [ex, ey] of [
      [-0.9, way < 0 ? -0.05 : 0.85],
      [0.9, way < 0 ? 0.85 : -0.05],
    ] as const)
      for (const side of [-1, 1]) {
        g.beginPath();
        g.arc(x + ex * r + side * r * 0.1, y + ey * r + side * r * 0.08, r * 0.13, 0, TAU);
        g.fill();
      }
  }
  g.beginPath();
  g.arc(x, y - r * 0.22, r * 0.58, 0, TAU);
  g.fill();
  g.fillRect(x - r * 0.32, y + r * 0.1, r * 0.64, r * 0.42);
  ink(g, cut);
  for (const side of [-1, 1]) {
    g.beginPath();
    g.arc(x + side * r * 0.24, y - r * 0.2, r * 0.16, 0, TAU);
    g.fill();
  }
  g.beginPath();
  g.moveTo(x, y + r * 0.02);
  g.lineTo(x + r * 0.08, y + r * 0.16);
  g.lineTo(x - r * 0.08, y + r * 0.16);
  g.fill();
  g.lineWidth = r * 0.05;
  for (const dx of [-0.16, 0, 0.16]) {
    g.beginPath();
    g.moveTo(x + dx * r, y + r * 0.3);
    g.lineTo(x + dx * r, y + r * 0.52);
    g.stroke();
  }
  ink(g, gold);
}

// Bitcoin.

/** The bitcoin mark: a disc with its B, barred top and bottom, leaning a little. */
function bitcoin(gilt: Gilding, x: number, y: number, r: number) {
  const { g, cut, gold } = gilt;
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fill();
  ink(g, cut);
  g.save();
  g.translate(x, y);
  g.rotate((14 * Math.PI) / 180);
  g.font = `700 ${Math.round(r * 1.25)}px ${FONT}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('B', r * 0.04, r * 0.06);
  for (const dx of [-0.12, 0.12])
    for (const dy of [-0.62, 0.48]) g.fillRect(dx * r - r * 0.05, dy * r, r * 0.1, r * 0.16);
  g.restore();
  ink(g, gold);
}

/** Circuit traces: runs of right angles and diagonals, each ending in a pad. */
function circuit(gilt: Gilding, key: string, count: number) {
  const { g, w, h, u } = gilt;
  const next = random(key);
  g.lineWidth = u * 0.014;
  for (let k = 0; k < count; k++) {
    let [x, y] = [next() * w, next() * h];
    g.beginPath();
    g.moveTo(x, y);
    for (let leg = 0; leg < 3; leg++) {
      const length = u * (0.1 + next() * 0.35);
      if (leg % 2) {
        const way = next() < 0.5 ? -1 : 1;
        x += length * 0.7;
        y += way * length * 0.7;
      } else x += (next() < 0.5 ? -1 : 1) * length;
      g.lineTo(x, y);
    }
    g.stroke();
    g.beginPath();
    g.arc(x, y, u * 0.03, 0, TAU);
    g.fill();
  }
}

/** A hex bolt head. */
function bolt({ g, cut, gold }: Gilding, x: number, y: number, r: number) {
  g.beginPath();
  for (let k = 0; k < 6; k++) g.lineTo(x + r * Math.cos((k * Math.PI) / 3), y + r * Math.sin((k * Math.PI) / 3));
  g.fill();
  ink(g, cut);
  g.beginPath();
  g.arc(x, y, r * 0.45, 0, TAU);
  g.fill();
  ink(g, gold);
}

/** Each theme's chests. */
export const CHEST_DECOR: Record<ChipTheme, Decor> = {
  // Cinnabar lacquer under gold leaf, a temple roof for a lid; the rare one black lacquer lined in imperial yellow.
  chinese: {
    finish: 'lacquer',
    palettes: [
      {
        base: '#a3121b',
        deep: '#4f060b',
        gold: '#e0a845',
        light: '#fff0b8',
        shade: '#7c4d0e',
        leaf: 'rgb(0,84,255)',
        trim: '#e0a845',
        trimMetal: 1,
        trimRough: 0.28,
        silk: '#6a0d16',
        thread: '#d9a441',
      },
      {
        base: '#2a1a1c',
        deep: '#050203',
        gold: '#f1c45c',
        light: '#fff6cf',
        shade: '#8f5f14',
        leaf: 'rgb(0,70,255)',
        trim: '#f1c45c',
        trimMetal: 1,
        trimRough: 0.2,
        silk: '#c3911f',
        thread: '#8c1414',
      },
    ],
    lid: 'roof',
    wall: (gilt, end) => {
      const { w, h, u } = gilt;
      border(gilt, u * 0.08);
      fret(gilt, u * 0.22, w - u * 0.22, u * 0.24, u * 0.13);
      fret(gilt, u * 0.22, w - u * 0.22, h - u * 0.37, u * 0.13);
      if (end) coin(gilt, w / 2, h / 2, u * 0.24);
      else {
        cloud(gilt, w * 0.24, h * 0.54, u * 0.34);
        cloud(gilt, w * 0.76, h * 0.54, u * 0.34, true);
      }
    },
    band: (gilt) => fret(gilt, gilt.u * 0.1, gilt.w - gilt.u * 0.1, gilt.h * 0.3, gilt.h * 0.4),
    top: medallion,
    inside: medallion,
    mark: coin,
    glow: '#ffb347',
    spark: [1, 0.78, 0.38],
    tassel: true,
    ingot: true,
    table: { felt: '#6e0c14', rail: '#3a0a0f', line: '#e0a845' },
  },
  // Black lacquer and gold in art deco, green felt inside, marquee bulbs round the lid; the rare one in purple and red velvet.
  vegas: {
    finish: 'lacquer',
    palettes: [
      {
        base: '#1c161f',
        deep: '#060407',
        gold: '#e7b955',
        light: '#fff1c2',
        shade: '#8a5f16',
        leaf: 'rgb(0,70,255)',
        trim: '#e7b955',
        trimMetal: 1,
        trimRough: 0.22,
        silk: '#0e5a3a',
        thread: '#e7b955',
      },
      {
        base: '#3d0a45',
        deep: '#12031a',
        gold: '#f6d36b',
        light: '#fff6d6',
        shade: '#9a6a1a',
        leaf: 'rgb(0,60,255)',
        trim: '#f6d36b',
        trimMetal: 1,
        trimRough: 0.18,
        silk: '#6a0f22',
        thread: '#f6d36b',
      },
    ],
    lid: 'flat',
    wall: (gilt, end) => {
      const { w, h, u } = gilt;
      border(gilt, u * 0.08);
      lozenges(gilt, u * 0.22, w - u * 0.22, u * 0.2, u * 0.16);
      lozenges(gilt, u * 0.22, w - u * 0.22, h - u * 0.36, u * 0.16);
      if (end) starMark(gilt, w / 2, h / 2, u * 0.26);
      else for (let k = 0; k < 4; k++) suit(gilt, k, w * (0.14 + 0.24 * k), h * 0.53, u * 0.2);
    },
    band: (gilt) => lozenges(gilt, gilt.u * 0.1, gilt.w - gilt.u * 0.1, gilt.h * 0.62, gilt.h * 0.26),
    top: (gilt) => {
      const { w, h, u } = gilt;
      border(gilt, u * 0.08);
      sunburst(gilt, w / 2, h / 2, u * 0.45, Math.min(w, h) * 0.45, 32);
      starMark(gilt, w / 2, h / 2, u * 0.36);
    },
    inside: (gilt) => {
      const { w, h, u } = gilt;
      border(gilt, u * 0.08);
      sunburst(gilt, w / 2, h / 2, u * 0.45, Math.min(w, h) * 0.42, 24);
      starMark(gilt, w / 2, h / 2, u * 0.36);
    },
    mark: starMark,
    glow: '#ff7ad9',
    spark: [1, 0.82, 0.45],
    bulbs: true,
    table: { felt: '#0d5a36', rail: '#1a1416', line: '#e7b955' },
  },
  // Sea-worn planks bound in riveted iron under a domed lid, red velvet inside; the rare one dark wood bound in brass.
  pirate: {
    finish: 'wood',
    palettes: [
      {
        base: '#7a4a22',
        deep: '#3b2210',
        gold: '#4a4743',
        light: '#9a968f',
        shade: '#1c1b1a',
        leaf: 'rgb(0,140,235)',
        trim: '#3d3b38',
        trimMetal: 0.9,
        trimRough: 0.55,
        silk: '#4a0d12',
        thread: '#c9952b',
      },
      {
        base: '#3a2414',
        deep: '#130a05',
        gold: '#c9952b',
        light: '#fff0c0',
        shade: '#6b4a10',
        leaf: 'rgb(0,80,255)',
        trim: '#c9952b',
        trimMetal: 1,
        trimRough: 0.3,
        silk: '#123d52',
        thread: '#e0b450',
      },
    ],
    lid: 'dome',
    wall: (gilt, end) => {
      const { w, h, u } = gilt;
      const thick = u * 0.16;
      strap(gilt, 0, u * 0.08, w, thick);
      strap(gilt, 0, h - u * 0.08 - thick, w, thick);
      for (const x of end ? [0.5] : [0.22, 0.78]) strap(gilt, w * x - thick / 2, 0, thick, h);
    },
    band: (gilt) => strap(gilt, 0, 0, gilt.w, gilt.h),
    // The dome: its planks run along the chest, its straps round it.
    top: (gilt) => {
      const { w, h, u } = gilt;
      const thick = u * 0.18;
      for (const y of [0.2, 0.8]) strap(gilt, 0, h * y - thick / 2, w, thick);
    },
    inside: (gilt) => {
      const { w, h, u } = gilt;
      border(gilt, u * 0.08);
      skull(gilt, w / 2, h / 2, u * 0.45);
    },
    mark: skull,
    glow: '#ffb347',
    spark: [1, 0.8, 0.4],
    table: { felt: '#4a2e17', rail: '#24150a', line: '#c9952b' },
  },
  // A vault of brushed steel painted with orange circuits; the rare one black steel.
  bitcoin: {
    finish: 'steel',
    palettes: [
      {
        base: '#4a4e57',
        deep: '#1b1d21',
        gold: '#f7931a',
        light: '#ffc06b',
        shade: '#b35f00',
        leaf: 'rgb(0,95,0)',
        trim: '#a7adb8',
        trimMetal: 1,
        trimRough: 0.35,
        silk: '#15171b',
        thread: '#f7931a',
      },
      {
        base: '#202024',
        deep: '#050506',
        gold: '#ffb02e',
        light: '#ffe0a3',
        shade: '#c46a00',
        leaf: 'rgb(0,95,0)',
        trim: '#f7931a',
        trimMetal: 0.6,
        trimRough: 0.3,
        silk: '#2a1600',
        thread: '#ffb02e',
      },
    ],
    lid: 'flat',
    wall: (gilt, end) => {
      const { g: context, w, h, u } = gilt;
      context.lineWidth = u * 0.015;
      context.strokeRect(u * 0.1, u * 0.1, w - u * 0.2, h - u * 0.2);
      circuit(gilt, `wall${w}${end}`, end ? 7 : 14);
      for (const [x, y] of [
        [0.18, 0.18],
        [w / u - 0.18, 0.18],
        [0.18, h / u - 0.18],
        [w / u - 0.18, h / u - 0.18],
      ] as const)
        bolt(gilt, x * u, y * u, u * 0.06);
      if (end) bitcoin(gilt, w / 2, h / 2, u * 0.28);
    },
    band: (gilt) => {
      const { g: context, w, h, u } = gilt;
      context.lineWidth = u * 0.015;
      context.setLineDash([u * 0.12, u * 0.06]);
      context.beginPath();
      context.moveTo(0, h / 2);
      context.lineTo(w, h / 2);
      context.stroke();
      context.setLineDash([]);
    },
    top: (gilt) => {
      const { w, h, u } = gilt;
      circuit(gilt, `top${w}`, 22);
      bitcoin(gilt, w / 2, h / 2, u * 0.42);
    },
    inside: (gilt) => {
      const { w, h, u } = gilt;
      border(gilt, u * 0.08);
      bitcoin(gilt, w / 2, h / 2, u * 0.42);
    },
    mark: bitcoin,
    glow: '#f7931a',
    spark: [1, 0.58, 0.12],
    table: { felt: '#16181c', rail: '#0a0a0c', line: '#f7931a' },
  },
};

/** A soft round light, white fading out: the chests' glow, their sparks and, in black, their shadows. */
export function softDot() {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const context = canvas.getContext('2d')!;
  const light = context.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  light.addColorStop(0, 'rgba(255,255,255,1)');
  light.addColorStop(0.35, 'rgba(255,255,255,0.45)');
  light.addColorStop(1, 'rgba(255,255,255,0)');
  context.fillStyle = light;
  context.fillRect(0, 0, size, size);
  return canvas;
}

/** Beams of light round a cylinder: soft stripes, rising from nothing at the foot and fading out at the top. */
export function beamsOf() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const context = canvas.getContext('2d')!;
  const image = context.createImageData(size, size);
  const next = random('beams');
  const beams = Array.from({ length: 9 }, () => ({
    at: next() * size,
    width: 4 + next() * 14,
    power: 0.4 + next() * 0.6,
  }));
  for (let x = 0; x < size; x++) {
    let a = 0;
    for (const beam of beams) {
      const d = Math.min(Math.abs(x - beam.at), size - Math.abs(x - beam.at));
      a += beam.power * Math.exp(-((d / beam.width) ** 2));
    }
    for (let y = 0; y < size; y++) {
      // The canvas's top is the cylinder's.
      const up = 1 - y / size;
      const i = (y * size + x) * 4;
      image.data.fill(255, i, i + 3);
      image.data[i + 3] = 255 * Math.min(1, a) * Math.min(1, up * 6) * (1 - up) ** 1.6;
    }
  }
  context.putImageData(image, 0, 0);
  return canvas;
}

/**
 * The balance's table's fade, for a disc's texture (its middle at the
 * canvas's): opaque near the edge, gone toward the middle, and gone too
 * toward the ends of the sector it covers, `reach` either side of the front
 * (the alpha map reads the green).
 */
export function tableFade(reach: number) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const context = canvas.getContext('2d')!;
  const image = context.createImageData(size, size);
  const smooth = (from: number, to: number, x: number) => Math.min(1, Math.max(0, (x - from) / (to - from)));
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      // The canvas's foot is the disc's front (its uv's v is up the canvas, toward the back).
      const [dx, dy] = [(x + 0.5) / size - 0.5, 0.5 - (y + 0.5) / size];
      const r = Math.hypot(dx, dy) * 2;
      const off = Math.abs(Math.atan2(dx, -dy));
      const a = smooth(0.7, 0.86, r) * smooth(reach, reach * 0.7, off);
      const i = (y * size + x) * 4;
      image.data.fill(Math.round(255 * a), i, i + 3);
      image.data[i + 3] = 255;
    }
  context.putImageData(image, 0, 0);
  return canvas;
}

/** A fade along a texture's width, gone at both ends: the table's rail and line taper away. */
export function endsFade() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 4;
  const context = canvas.getContext('2d')!;
  const fade = context.createLinearGradient(0, 0, 256, 0);
  fade.addColorStop(0, '#000');
  fade.addColorStop(0.25, '#fff');
  fade.addColorStop(0.75, '#fff');
  fade.addColorStop(1, '#000');
  context.fillStyle = fade;
  context.fillRect(0, 0, 256, 4);
  return canvas;
}
