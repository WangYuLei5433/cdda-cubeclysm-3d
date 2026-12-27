// A small drawing kit for the items lane: shapes in any unit (the recipe scales the finished prop to
// its longest side), y = 0 the ground, front = −Z. Materials are [paint, options]; a bare number is plastic.
import { Matrix4, Euler, Quaternion, Vector3 } from 'three';
import { add, bevel, cyl, hull, V } from './lowpoly.js';
import { barkP, blob, clothP, denimP, knitP, lump, paperP, pile, plasticP, steelP, stoneP, tube, woodP } from './item-kit.js';
import { cutShape, profile } from './item-workshop-kit.js';
import { flat, layers, speckle } from './props.js';
import { css, fill, mix, rng, shade } from './paint.js';
import { NAMES } from './gap-items-names.js';

export { V, flat, fill, layers, speckle, rng, shade, mix, css, NAMES };
export const me = (hex = 0xb4babf) => [steelP(hex), { metal: true }];
export const pl = (hex) => [plasticP(hex), {}];
export const gl = (hex = 0xb8d4d6) => [flat(hex), { glass: true }];
export const gw = (hex) => [flat(hex), { glow: true }];
export const hz = (hex) => [flat(hex), { haze: true }];
export const wd = (hex = 0x9a7248) => [woodP(hex), {}];
export const bk = (hex = 0x6a5038) => [barkP(hex), {}];
export const cl = (hex) => [clothP(hex), {}];
export const kn = (hex) => [knitP(hex), {}];
export const dn = (hex) => [denimP(hex), {}];
export const st = (hex) => [stoneP(hex), {}];
export const pp = (hex = 0xeae6d8) => [paperP(hex), {}];
/** Crystalline or granular: strong light and dark pixels. */
export const gr = (hex) => [speckle(`grain${hex}`, hex, [shade(hex, 1.25), shade(hex, .78), shade(hex, .9)], .6), {}];
/** Stripes, checks and other pixel patterns over a base. */
export const pat = (hex, fn, opts = {}) => [layers(flat(hex), fn), opts];
export const stripes = (a, b, n = 6, vertical = true, opts = {}) => pat(a, (c, x, y, w, h) => { const L = vertical ? w : h, s = Math.max(1, Math.round(L / n / 2)); for (let i = 0; i < L; i += s * 2) vertical ? fill(c, x + i, y, s, h, b) : fill(c, x, y + i, w, s, b); }, opts);
export const STEEL = me(0xb4babf), DARK = me(0x5a6066), IRON = me(0x73777a), BRASS = me(0xc09a4a), COPPER = me(0xb8703e), GOLD = me(0xd8b03a), ALU = me(0xc8ced2), LEAD = me(0x6a6e78), BRONZE = me(0x96703a);
export const BLACK = pl(0x2a2d30), GREY = pl(0x7c8286), WHITE = pl(0xe6e4dc), RUBBER = pl(0x34373a), PCB = pat(0x2c6a48, (c, x, y, w, h) => { for (let j = 2; j < h; j += 5) fill(c, x + 1, y + j, w * .7, 1, 0x4a9a68); for (let i = 3; i < w; i += 7) fill(c, x + i, y + 2, 1, h * .6, 0x4a9a68); });
const M = (m) => (Array.isArray(m) ? m : pl(m));

export class Kit {
  constructor(p, id) { this.p = p; this.id = id; this.n = 0; this.r = rng(id); this.info = NAMES[id] ?? []; }
  _(name) { return `${name ?? 'part'}-${this.n++}`; }
  o(m, o = {}) { return { ...m[1], ...o }; }
  /** Box standing on y, centred on x and z. o.b: chamfer. */
  box(x, y, z, w, h, d, m, o = {}) {
    m = M(m); const b = o.b ?? Math.min(w, h, d) * .1;
    if (b <= 0) return this.raw(x, y, z, w, h, d, m, o);
    bevel(this.p, this._(o.name ?? 'box'), [x - w / 2, y, z - d / 2, x + w / 2, y + h, z + d / 2], b, m[0], this.o(m, o)); return this.res(o.res);
  }
  /** Texture density of the block just drawn, relative to the model's. */
  res(r) { if (r) this.p.blocks.at(-1).res = r; return this; }
  raw(x, y, z, w, h, d, m, o = {}) {
    const a = x - w / 2, b = x + w / 2, e = y + h, f = z - d / 2, g = z + d / 2, q = (side, ...c) => ({ side, p: c.map((v) => V(...v)), wm: V(...c[0]).distanceTo(V(...c[1])), hm: V(...c[1]).distanceTo(V(...c[2])) });
    add(this.p, this._(o.name ?? 'box'), [q('front', [b, y, f], [a, y, f], [a, e, f], [b, e, f]), q('back', [a, y, g], [b, y, g], [b, e, g], [a, e, g]), q('right', [b, y, g], [b, y, f], [b, e, f], [b, e, g]), q('left', [a, y, f], [a, y, g], [a, e, g], [a, e, f]), q('top', [b, e, f], [a, e, f], [a, e, g], [b, e, g]), q('bottom', [a, y, f], [b, y, f], [b, y, g], [a, y, g])], m[0], this.o(m, o)); return this.res(o.res);
  }
  /** Upright cylinder from y up. */
  cyl(x, y, z, r, h, m, o = {}) { m = M(m); cyl(this.p, this._(o.name ?? 'cylinder'), 'y', [x, y + h / 2, z], r, h, o.n ?? 12, m[0], this.o(m, o), o.r1 ?? r); return this; }
  /** Lying cylinder centred on (x, y, z) along 'x' or 'z'. */
  lie(axis, x, y, z, r, len, m, o = {}) { m = M(m); cyl(this.p, this._(o.name ?? 'cylinder'), axis, [x, y, z], r, len, o.n ?? 12, m[0], this.o(m, o), o.r1 ?? r); return this; }
  /** Turned body along X: [[x, r], [x, r, material?], …]. */
  turn(rows, m, o = {}) { m = M(m); const y = o.y ?? Math.max(...rows.map((q) => q[1])); rows.slice(1).forEach(([x1, r1, mm], i) => { const [x0, r0] = rows[i], q = M(mm ?? m); if (x1 > x0) cyl(this.p, this._(o.name ?? 'turned'), 'x', [(x0 + x1) / 2, y, o.z ?? 0], r0, x1 - x0, o.n ?? 12, q[0], this.o(q, o), r1); }); return this; }
  rod(a, b, r, m, o = {}) { m = M(m); tube(this.p, this._(o.name ?? 'rod'), V(...a), V(...b), r, o.r1 ?? r, o.n ?? 6, m[0], this.o(m, o)); return this; }
  path(pts, r, m, o = {}) { pts.slice(1).forEach((b, i) => this.rod(pts[i], b, r, m, o)); return this; }
  ball(x, y, z, rx, ry, rz, m, o = {}) { m = M(m); blob(this.p, this._(o.name ?? 'ball'), [rx, ry, rz], [x, y, z], m[0], this.o(m, o), o.k ?? 4, o.n ?? 8); return this; }
  /** Flat traced outline [[x, z]…] from y up to y + h. */
  plate(pts, y, h, m, o = {}) { m = M(m); cutShape(this.p, this._(o.name ?? 'plate'), pts, h, m[0], y, o.holes ?? [], this.o(m, o)); return this; }
  /** Revolve [[r, y]…] round Y. */
  lathe(sec, m, o = {}) { m = M(m); profile(this.p, this._(o.name ?? 'lathe'), sec, m[0], { sides: o.n ?? 14, at: [o.x ?? 0, o.z ?? 0], scale: o.scale ?? [1, 1], ...this.o(m) }); return this; }
  ring(x, y, z, R, r, m, o = {}) { // axis: the hole's direction
    const n = o.n ?? 12, ax = o.axis ?? 'y', q = (a) => { const c = Math.cos(a) * R, s = Math.sin(a) * R * (o.sq ?? 1); return ax === 'y' ? [x + c, y, z + s] : ax === 'z' ? [x + c, y + s, z] : [x, y + s, z + c]; };
    const t0 = o.from ?? 0, t1 = o.to ?? 2 * Math.PI;
    for (let i = 0; i < n; i++) this.rod(q(t0 + (t1 - t0) * i / n), q(t0 + (t1 - t0) * (i + 1) / n), r, m, { n: o.k ?? 5, name: o.name });
    return this;
  }
  lump(x, y, z, rx, ry, rz, m, o = {}) { m = M(m); lump(this.p, this._(o.name ?? 'lump'), [rx, ry, rz], m[0], `${this.id}${this.n}${o.seed ?? ''}`, this.o(m, o), [x, y, z]); return this; }
  pile(r, h, m, o = {}) { m = M(m); const n0 = this.p.blocks.length; pile(this.p, this._(o.name ?? 'pile'), r, h, m[0], `${this.id}${this.n}`, this.o(m)); if (o.x || o.z || o.y) this.move(n0, new Matrix4().makeTranslation(o.x ?? 0, o.y ?? 0, o.z ?? 0)); return this; }
  hull(pts, m, o = {}) { m = M(m); hull(this.p, this._(o.name ?? 'hull'), pts.map((q) => V(...q)), m[0], this.o(m, o)); return this; }
  /** Bits scattered round a heap: n small lumps between radii r0 and r1. */
  bits(n, r0, r1, s, m, o = {}) { for (let i = 0; i < n; i++) { const a = this.r() * 6.283, r = r0 + this.r() * (r1 - r0), k = s * (.6 + this.r() * .8); o.box ? this.box(Math.cos(a) * r, o.y ?? 0, Math.sin(a) * r, k * 2, k * 1.4, k * 1.7, m) : this.lump(Math.cos(a) * r, o.y ?? 0, Math.sin(a) * r, k, k * .7, k, m); } return this; }
  /** A painted decal just proud of a face, readable from the front. face: top | front | right. rect [a0, b0, a1, b1]. */
  decal(face, [a0, b0, a1, b1], at, m, o = {}) {
    m = M(m);
    const c = face === 'top' ? [[a1, at, b0], [a0, at, b0], [a0, at, b1], [a1, at, b1]] : face === 'front' ? [[a1, b0, at], [a0, b0, at], [a0, b1, at], [a1, b1, at]] : [[at, b0, a1], [at, b0, a0], [at, b1, a0], [at, b1, a1]];
    add(this.p, this._(o.name ?? 'label'), [{ side: 'front', p: c.map((q) => V(...q)), wm: Math.abs(a1 - a0), hm: Math.abs(b1 - b0) }], m[0], this.o(m, o)); return this.res(o.res ?? 1.5);
  }
  /** Draw inside fn, then turn (radians) and move everything it drew. */
  at([x, y, z], [rx, ry, rz], fn, s = 1) {
    const n0 = this.p.blocks.length; fn(this);
    return this.move(n0, new Matrix4().compose(new Vector3(x, y, z), new Quaternion().setFromEuler(new Euler(rx, ry, rz)), new Vector3(s, s, s)));
  }
  move(n0, m4) { for (const b of this.p.blocks.slice(n0)) for (const f of b.faces) f.p = f.p.map((q) => q.clone().applyMatrix4(m4)); return this; }
}

/** A printed label: coloured ground, a band, a word, a few lines of small print. */
export const tag = (bg, word = '', ink = 0xf0ead8, { band = null, lines = 2, frame = null, size = .42 } = {}) => [(c, x, y, w, h) => {
  fill(c, x, y, w, h, bg);
  if (frame != null) { fill(c, x, y, w, 1, frame); fill(c, x, y + h - 1, w, 1, frame); fill(c, x, y, 1, h, frame); fill(c, x + w - 1, y, 1, h, frame); }
  if (band != null) fill(c, x, y + h * .72, w, h * .28, band);
  if (word) { const f = Math.max(5, Math.floor(Math.min(h * size, (w * .9) / word.length * 1.6))); c.font = `bold ${f}px monospace`; c.fillStyle = css(ink); c.textBaseline = 'alphabetic'; c.textAlign = 'center'; c.fillText(word, x + w / 2, y + h * .12 + f * .8, w * .94); c.textAlign = 'left'; }
  for (let i = 0; i < lines; i++) fill(c, x + w * .1, y + h * (.62 + i * .13), w * (i % 2 ? .55 : .75), 1, ink);
}, {}];
/** Pixel art: rows of characters, `key` maps a character to a colour ('.' stays the base). */
export const pix = (base, rows, key, opts = {}) => [(c, x, y, w, h) => {
  if (base != null) fill(c, x, y, w, h, base);
  const u = w / rows[0].length, v = h / rows.length;
  rows.forEach((r, j) => [...r].forEach((ch, i) => { if (key[ch] != null) fill(c, x + Math.floor(i * u), y + Math.floor(j * v), Math.ceil(u), Math.ceil(v), key[ch]); }));
}, opts];

/** Recipes from { id: [longest side in mm (0: the catalog's), draw(k, id)] }. */
export const recipes = (table, file, names = NAMES) => Object.entries(table).map(([id, [mm, draw, res = 96]]) => {
  const n = names[id];
  if (!n) throw new Error(`${file}: ${id} has no official name`);
  const L = mm || n[4] || Math.cbrt(n[3]) * 14;
  return {
    id, group: 'items', source: `tools/cubeclysm/page/${file}`, names: { en: n[0], zh_CN: n[1] }, preciseBounds: true, centerItem: true, longestSide: L / 1000,
    build(p) {
      draw(new Kit(p, id), id);
      const lo = V(1e9, 1e9, 1e9), hi = V(-1e9, -1e9, -1e9);
      for (const b of p.blocks) for (const f of b.faces) for (const q of f.p) { lo.min(q); hi.max(q); }
      const d = hi.sub(lo), ppm = res / Math.max(d.x, d.y, d.z);
      for (const b of p.blocks) b.ppm = ppm * (b.res ?? 1);
    },
  };
});
