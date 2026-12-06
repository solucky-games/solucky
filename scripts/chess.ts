/**
 * Queens' 3D pieces and marble board (app/app/components/queens/Board.client.vue),
 * from Poly Haven's Chess Set by Riley Queen (https://polyhaven.com/a/chess_set,
 * CC0: no credit needed). Writes into app/app/assets/queens/:
 *
 * - chess.glb: the board and one piece of each kind (the white ones: the black
 *   ones are the same meshes turned round, with the same UVs), geometry only,
 *   each at its own origin. No materials and no images inside, so the browser
 *   needs no decoder and the CSP no `blob:` (the board paints its own).
 * - <board|white|black>-<diff|arm|nor>.webp: the marble set's maps (colour,
 *   occlusion/roughness/metal, OpenGL normals), the board's at 1024 px, the
 *   pieces' at 512.
 *
 *   bun scripts/chess.ts
 */
import { mkdir, writeFile } from 'node:fs/promises';

import sharp from 'sharp';

const OUT = new URL('../app/app/assets/queens/', import.meta.url).pathname;
/** The nodes kept, by their name in the file. */
const NODES = [
  'board',
  'piece_king_white',
  'piece_queen_white',
  'piece_rook_white_01',
  'piece_bishop_white_01',
  'piece_knight_white_01',
  'piece_pawn_white_01',
];
const ATTRIBUTES = ['POSITION', 'NORMAL', 'TEXCOORD_0'] as const;
const MAPS = { diff: 'diff', arm: 'arm', nor: 'nor_gl' } as const;
const SETS = { board: ['board', 1024], white: ['pieces_white', 512], black: ['pieces_black', 512] } as const;

type Accessor = {
  bufferView: number;
  byteOffset?: number;
  componentType: number;
  count: number;
  type: string;
  min?: number[];
  max?: number[];
};
type BufferView = { byteOffset?: number; byteLength: number; byteStride?: number };
type Gltf = {
  nodes: { name: string; mesh?: number }[];
  meshes: { primitives: { attributes: Record<string, number>; indices?: number }[] }[];
  accessors: Accessor[];
  bufferViews: BufferView[];
};

const COMPONENTS: Record<string, number> = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
const BYTES: Record<number, number> = { 5121: 1, 5123: 2, 5125: 4, 5126: 4 };

const files = (await (await fetch('https://api.polyhaven.com/files/chess_set')).json()) as {
  gltf: { '1k': { gltf: { url: string; include: Record<string, { url: string }> } } };
} & Record<string, Record<string, { jpg: { url: string } }>>;
const { url, include } = files.gltf['1k'].gltf;
const get = async (from: string) => {
  const response = await fetch(from);
  if (!response.ok) throw new Error(`${from}: HTTP ${response.status}`);
  return new Uint8Array(await response.arrayBuffer());
};
const source = JSON.parse(new TextDecoder().decode(await get(url))) as Gltf;
const bin = await get(include['chess_set.bin']!.url);

// The kept meshes' data, copied into one new buffer, 4-byte aligned.
const chunks: Uint8Array[] = [];
let length = 0;
const accessors: Accessor[] = [];
const bufferViews: (BufferView & { buffer: 0; target: number })[] = [];
function copy(index: number, target: number): number {
  const accessor = source.accessors[index]!;
  const view = source.bufferViews[accessor.bufferView]!;
  if (view.byteStride) throw new Error('interleaved data is not handled');
  const start = (view.byteOffset ?? 0) + (accessor.byteOffset ?? 0);
  const size = accessor.count * COMPONENTS[accessor.type]! * BYTES[accessor.componentType]!;
  chunks.push(bin.slice(start, start + size));
  bufferViews.push({ buffer: 0, byteOffset: length, byteLength: size, target });
  length += size;
  const pad = (4 - (length % 4)) % 4;
  if (pad) chunks.push(new Uint8Array(pad));
  length += pad;
  const { componentType, count, type, min, max } = accessor;
  accessors.push({ bufferView: bufferViews.length - 1, componentType, count, type, ...(min && { min, max }) });
  return accessors.length - 1;
}

const nodes = NODES.map((name, mesh) => ({ name, mesh }));
const meshes = NODES.map((name) => {
  const node = source.nodes.find((n) => n.name === name);
  if (node?.mesh === undefined) throw new Error(`no mesh ${name}`);
  return {
    name,
    primitives: source.meshes[node.mesh]!.primitives.map((primitive) => ({
      attributes: Object.fromEntries(ATTRIBUTES.map((a) => [a, copy(primitive.attributes[a]!, 34962)])),
      ...(primitive.indices !== undefined && { indices: copy(primitive.indices, 34963) }),
    })),
  };
});
const json = {
  asset: { version: '2.0', generator: 'scripts/chess.ts', copyright: 'Riley Queen, Poly Haven (CC0)' },
  scene: 0,
  scenes: [{ nodes: nodes.map((_, i) => i) }],
  nodes,
  meshes,
  accessors,
  bufferViews,
  buffers: [{ byteLength: length }],
};

// The GLB container: a header, the JSON (padded with spaces) and the binary chunk.
const text = new TextEncoder().encode(JSON.stringify(json));
const jsonChunk = new Uint8Array(Math.ceil(text.length / 4) * 4).fill(0x20);
jsonChunk.set(text);
const glb = new Uint8Array(12 + 8 + jsonChunk.length + 8 + length);
const view = new DataView(glb.buffer);
view.setUint32(0, 0x46546c67, true); // "glTF"
view.setUint32(4, 2, true);
view.setUint32(8, glb.length, true);
view.setUint32(12, jsonChunk.length, true);
view.setUint32(16, 0x4e4f534a, true); // "JSON"
glb.set(jsonChunk, 20);
const binAt = 20 + jsonChunk.length;
view.setUint32(binAt, length, true);
view.setUint32(binAt + 4, 0x004e4942, true); // "BIN"
let at = binAt + 8;
for (const chunk of chunks) {
  glb.set(chunk, at);
  at += chunk.length;
}

await mkdir(OUT, { recursive: true });
await writeFile(`${OUT}chess.glb`, glb);
console.log(`chess.glb ${(glb.length / 1024).toFixed(0)} KB`);

for (const [set, [name, size]] of Object.entries(SETS)) {
  for (const [map, suffix] of Object.entries(MAPS)) {
    const jpg = await get(files[`${name}_${suffix}`]!['1k']!.jpg.url);
    const webp = await sharp(jpg).resize(size).webp({ quality: 80 }).toBuffer();
    await writeFile(`${OUT}${set}-${map}.webp`, webp);
    console.log(`${set}-${map}.webp ${(webp.length / 1024).toFixed(0)} KB`);
  }
}
