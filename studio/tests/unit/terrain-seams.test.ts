// Walls, floors and roofs run on from tile to tile: no line at every tile's edge, and neither picture cut off at
// the next. A wall or roof with `surfaceFaces.run` shows its four pictures one after the other, the rest themselves.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { inflateSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';

const ROOT = resolve(import.meta.dirname, '../../..');
type Rect = [number, number, number, number];
interface Entry { id: string | string[]; file: string; surfaceFaces?: { side?: Rect; top: Rect; run?: Rect[] } }

/** Made of pieces one tile long, or with a mark in the middle of each: the edge is meant to be seen. */
const TILE_LONG = new RegExp(`^t_(${[
  // Paving slabs, plates and sheets a metre across, and what stands or is painted on them.
  'sidewalk.*', 'pavement_(hw_air|bg_dp)', 'elevator.*', 'metal_floor.*', 'metal_pontoon_dp', 'floor_metal_gangway', 'nl_broken_metal_floor', 'broken_metal_floor',
  'sunkenhelicopter_(floor|roof).*', 'highland_.*', 'rad_platform', 'nl_(suspended_)?bridge',
  // Sheets two metres long, the upper course half a sheet along: a joint at every edge, but never over the whole height.
  'wall_metal', 'secretdoor_metal_c',
  // Single pieces: a trailer's corners and joints, a floor half poured, the edge of the surf, a painted sky.
  'bullettrailer_.*(corner|inner_T)', 'strconc_floor_halfway', 'swater_surf', 'nl_sd_2d_sky.*',
].join('|')})$`);

function png(file: string): { w: number; h: number; lum: (x: number, y: number) => number } {
  const b = readFileSync(file), data: Buffer[] = [];
  let w = 0, h = 0, type = 0;
  for (let i = 8; i < b.length;) {
    const n = b.readUInt32BE(i), name = b.toString('latin1', i + 4, i + 8), d = b.subarray(i + 8, i + 8 + n);
    if (name === 'IHDR') [w, h, type] = [d.readUInt32BE(0), d.readUInt32BE(4), d[9]];
    else if (name === 'IDAT') data.push(d);
    i += 12 + n;
  }
  const c = type === 6 ? 4 : 3, raw = inflateSync(Buffer.concat(data)), row = w * c, out = Buffer.alloc(row * h);
  for (let y = 0; y < h; y++) {
    const filter = raw[y * (row + 1)];
    for (let x = 0; x < row; x++) {
      const a = x >= c ? out[y * row + x - c] : 0, u = y ? out[(y - 1) * row + x] : 0, q = x >= c && y ? out[(y - 1) * row + x - c] : 0;
      const p = a + u - q, [pa, pb, pc] = [Math.abs(p - a), Math.abs(p - u), Math.abs(p - q)];
      out[y * row + x] = raw[y * (row + 1) + 1 + x] + [0, a, u, (a + u) >> 1, pa <= pb && pa <= pc ? a : pb <= pc ? u : q][filter];
    }
  }
  return { w, h, lum: (x, y) => { const o = y * row + x * c; return out[o] * 0.3 + out[o + 1] * 0.59 + out[o + 2] * 0.11; } };
}

type Picture = { n: number; m: number; at: (along: number, across: number) => number };
const median = (a: number[]) => [...a].sort((x, y) => x - y)[a.length >> 1];
const mean = (n: number, f: (i: number) => number) => Array.from({ length: n }, (_, i) => f(i)).reduce((s, v) => s + v, 0) / n;

/** How far picture `b` is off where `a` ends, against the most either changes from one line of points to the next. */
function cut(a: Picture, b: Picture): number {
  const most = Math.max(...[a, b].flatMap((p) => Array.from({ length: p.n - 1 }, (_, i) => mean(p.m, (j) => Math.abs(p.at(i, j) - p.at(i + 1, j))))));
  return mean(a.m, (j) => Math.abs(a.at(a.n - 1, j) - b.at(0, j))) / (most + 2);
}

/** How strong a line there is where `a` ends and `b` starts, against what is within them (0: none stronger than that). */
function line(a: Picture, b: Picture): number {
  const e = Math.max(2, Math.round(a.n * 0.05)), ends = [a, b].map((p, second) => {
    const lines = Array.from({ length: p.n }, (_, i) => mean(p.m, (j) => p.at(i, j))), base = Math.max(median(lines), 25), off = lines.map((v) => Math.abs(v - median(lines)) / base);
    const edge = Math.max(...(second ? off.slice(0, e) : off.slice(-e))), inner = Math.max(...off.slice(e, -e));
    return edge > inner * 1.25 && edge > 3 * (median(off) + 1.5 / base) ? edge : 0;
  });
  return Math.max(...ends);
}

const set = JSON.parse(readFileSync(resolve(ROOT, 'meshset.json'), 'utf8')) as { models: Entry[] };
const surfaces = set.models.filter((m) => m.surfaceFaces);

function seams({ file, surfaceFaces }: Entry): string[] {
  const image = png(resolve(ROOT, file.replace(/\.glb$/, '.png'))), { side, top, run } = surfaceFaces!, found: string[] = [];
  const pictures = (run ?? [side ?? top]).map(([x, y, w, h]) => {
    // (The file is drawn larger than the model's own picture, whose metre has 128 points.)
    const [X, Y, W, H] = [x * image.w, y * image.h, w * image.w, h * image.h].map(Math.round), k = Math.max(1, Math.round(W / 128)), at = (i: number, j: number) => image.lum(X + i * k + (k >> 1), Y + j * k + (k >> 1));
    const [n, m] = [Math.floor(W / k), Math.floor(H / k)];
    return { across: { n, m, at }, down: { n: m, m: n, at: (i: number, j: number) => at(j, i) } };
  });
  const N = pictures.length, worst = (list: number[]) => Math.max(...list);
  const cuts = worst(pictures.map((p, i) => cut(p.across, pictures[(i + 1) % N].across)));
  if (cuts > 1.25) found.push(`cut off across (${cuts.toFixed(2)})`);
  // At every tile, not at one in two or four.
  const lines = Math.min(...pictures.map((p, i) => line(p.across, pictures[(i + 1) % N].across)));
  if (lines > 0.12) found.push(`a line at every edge across (${lines.toFixed(2)})`);
  if (!side) {
    // Two north of a picture lies the one after the next: down from picture i is i - 2.
    const down = worst(pictures.map((p, i) => cut(p.down, pictures[(i + 2) % N].down))), rows = Math.min(...pictures.map((p, i) => line(p.down, pictures[(i + 2) % N].down)));
    if (down > 1.25) found.push(`cut off down (${down.toFixed(2)})`);
    if (rows > 0.12) found.push(`a line at every edge down (${rows.toFixed(2)})`);
  }
  return found;
}

describe('terrain surfaces join', () => {
  it('has them all', () => expect(surfaces.length).toBeGreaterThan(450));
  it.each([0, 1, 2, 3])('no seams, part %i of 4', (part) => {
    const bad = surfaces.filter((_, i) => i % 4 === part).flatMap((m) => {
      const id = String([m.id].flat()[0]);
      return TILE_LONG.test(id) ? [] : seams(m).map((why) => `${id}: ${why}`);
    });
    expect(bad).toEqual([]);
  }, 60_000);
});
