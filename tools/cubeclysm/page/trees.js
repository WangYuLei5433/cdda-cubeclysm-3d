// The trees: every species a row of a table (form, bark, leaf, fruit) over foliage.js. Branches are
// grown, then pressed into the species' height and width; the leaves are cut-out tufts at their ends.
// Real heights are compressed into CDDA's two levels (tree + treetop, 2 m each): h = 4.0 × (H / 22 m)^0.6,
// at least 2.7; the crown's width follows the species' spread, at most 3.6. A tree whose fruit has been
// taken is the same tree (same seed) without it.
import { Vector3 } from 'three';

import { block, card, curtainPaint, grow, limb, lobe, needlePaint, picture, rootFlare, spray } from './foliage.js';
import { mix, rng, shade } from './paint.js';

const TAU = 2 * Math.PI, GOLD = 2.39996, UP = new Vector3(0, 1, 0);
export const v = (x, y, z) => new Vector3(x, y, z), sum = (a, b, k = 1) => a.clone().addScaledVector(b, k), polar = (a, r, y) => v(Math.cos(a) * r, y, Math.sin(a) * r);
export const B = (base, kind, more) => ({ base, kind, ...more });
export const seedOf = (p) => p.seed ?? p.id;
export const LEAF_PPM = 58, WOOD_PPM = 64;

/**
 * Habits: how the limbs leave the trunk. In units of the tree: lengths of limbs in crown widths,
 * `top` how far up the trunk goes; `lobes` sizes of the leaf lobes at limb and twig ends (crown widths).
 */
const HABITS = {
  // A short trunk that breaks into heavy, wandering limbs: as wide as it is high.
  spread: { top: .74, limbs: 7, angle: 1.12, len: .46, bend: .2, pull: .52, shape: (t) => 1 - .5 * t, twigs: 2, twigLen: .2, lobes: [.17, .13], flat: .66 },
  round: { top: .8, limbs: 8, angle: .95, len: .42, bend: .14, pull: .3, shape: (t) => .8 + .5 * Math.sin(Math.min(1, t * 1.3) * 2.2) - .55 * t, twigs: 2, twigLen: .2, lobes: [.17, .135], flat: .78 },
  // Limbs that climb close to the trunk, shorter towards the top.
  upright: { top: .88, limbs: 10, angle: .8, len: .5, bend: .12, pull: .5, shape: (t) => 1.05 - .72 * t, twigs: 1, twigLen: .24, lobes: [.2, .16], flat: .8 },
  // A few open tiers with sky between them.
  airy: { top: .88, limbs: 9, angle: 1.0, len: .5, bend: .16, pull: .35, shape: (t) => 1 - .55 * t, twigs: 2, twigLen: .2, lobes: [.14, .11], flat: .66 },
  // The elm's vase: limbs that rise steeply and arch over at their ends.
  vase: { top: .5, limbs: 7, angle: .5, len: .82, bend: .08, pull: -.5, shape: (t) => 1 - .1 * t, twigs: 2, twigLen: .24, lobes: [.17, .13], flat: .6 },
};

/** The branches and lobes of a broad-leaved tree of height `h` and width `w`, in place. */
export function skeleton(r, { h, w, d, bare, form, trunks = 1, habit = {} }) {
  const f = { ...HABITS[form], ...habit }, branches = [], lobes = [], firsts = [];
  for (let s = 0; s < trunks; s++) {
    const a = s * TAU / trunks + r(), many = trunks > 1, tall = h * f.top * (many ? .8 + r() * .25 : 1), start = Math.min(.8, bare / f.top);
    const made = grow(r, {
      origin: many ? polar(a, d * .9, 0) : v(0, 0, 0), dir: many ? polar(a, .3, 1) : v((r() - .5) * .1, 1, (r() - .5) * .1), radius: many ? d * .62 : d,
      levels: [
        { len: tall, parts: 5, bend: f.trunkBend ?? .1, pull: .25, taper: .84 },
        { n: Math.max(2, Math.round(f.limbs / (many ? trunks * .7 : 1))), start, angle: f.angle, len: w * f.len, thick: .5, bend: f.bend, pull: f.pull, parts: 3, taper: .72, shape: f.shape },
        { n: many ? 1 : f.twigs, start: .42, angle: .75, len: w * f.twigLen, thick: .62, bend: .16, pull: .2, parts: 1, taper: .8 },
      ],
    });
    branches.push(...made), firsts.push(made[0]);
    for (const b of made) {
      if (form === 'vase' && !b.level) continue; // the trunk ends in the fork
      const [x, y, z] = b.points.at(-1), size = w * (many ? 1.15 : b.level ? 1 : 1.45) * (f.lobes[b.level === 2 ? 1 : 0]) * (.82 + r() * .42);
      lobes.push({ c: v(x, y, z), s: v(size, size * f.flat, size * (.85 + r() * .25)), level: b.level });
    }
  }
  // No leader stands out of the crown like a mast: it is lowered, or filled in below.
  if (trunks === 1 && form !== 'vase') { const top = lobes[0], q = firsts[0].points, high = Math.max(...lobes.slice(1).map((l) => l.c.y)) + top.s.y * .45; if (top.c.y > high) { top.c.y = Math.max(high, q.at(-2)[1] + .08); q.at(-1)[1] = top.c.y; }
    const peak = lobes.reduce((a, b) => (b.c.y > a.c.y ? b : a)), near = lobes.filter((l) => l.c.y > peak.c.y - peak.s.y * 1.1 && Math.hypot(l.c.x - peak.c.x, l.c.z - peak.c.z) < peak.s.x * 2.4).length, a0 = r() * 3;
    if (near < 4) for (let i = near; i < 4; i++) { const a = a0 + i * 2.1, z = Math.max(peak.s.x, w * .15); lobes.push({ c: v(peak.c.x + Math.cos(a) * z * .85, peak.c.y - peak.s.y * (.6 + r() * .4), peak.c.z + Math.sin(a) * z * .85), s: v(z, z * f.flat, z), level: 2 }); } }
  // Press it into its height and width: the trunk's foot stays where it is.
  let x0 = 0, x1 = 0, z0 = 0, z1 = 0, y1 = 0;
  for (const { c, s } of lobes) { x0 = Math.min(x0, c.x - s.x); x1 = Math.max(x1, c.x + s.x); z0 = Math.min(z0, c.z - s.z); z1 = Math.max(z1, c.z + s.z); y1 = Math.max(y1, c.y + s.y); }
  const ky = h / y1, kx = w / (x1 - x0), kz = w * (.92 + r() * .08) / (z1 - z0), mx = -(x0 + x1) / 2 * kx, mz = -(z0 + z1) / 2 * kz;
  // The crown is centred over the trunk; a limb moves over the more, the higher it is.
  const place = (x, y, z) => { const t = Math.min(1, y * ky / (h * .6)) ** 1.5; return [x * kx + mx * t, y * ky, z * kz + mz * t]; };
  for (const b of branches) b.points = b.points.map(([x, y, z, q]) => [...place(x, y, z), q]);
  for (const l of lobes) { l.c = v(...place(l.c.x, l.c.y, l.c.z)); l.s = v(l.s.x * kx, l.s.y * ky, l.s.z * kz); }
  return { branches, lobes };
}

// --- fruit and flowers ------------------------------------------------------------------------------------------
export const dots = (seed, hex, spots) => (ctx, x, y, w, h) => {
  const r = rng(seed), put = (i, j, c) => { if (i >= 0 && j >= 0 && i < w && j < h) { ctx.fillStyle = `#${c.toString(16).padStart(6, '0')}`; ctx.fillRect(x + i, y + j, 1, 1); } };
  ctx.fillStyle = `rgba(${hex >> 16}, ${(hex >> 8) & 255}, ${hex & 255}, .12)`; ctx.fillRect(x, y, w, h);
  spots(put, w, h, r);
};
const ball = (put, i, j, q, hex) => { for (let a = -q; a <= q; a++) for (let b = -q; b <= q; b++) if (a * a + b * b <= q * q + .6) put(Math.round(i + a), Math.round(j + b), shade(hex, a + b < -q * .4 ? 1.3 : a + b > q * .8 ? .66 : 1)); };
const stalk = (put, i0, j0, i1, j1, hex) => { const n = Math.max(1, Math.round(Math.hypot(i1 - i0, j1 - j0))); for (let k = 0; k <= n; k++) put(Math.round(i0 + (i1 - i0) * k / n), Math.round(j0 + (j1 - j0) * k / n), hex); };
/** Small fruit as painted sprigs [width, height in metres, picture]. */
const SPRIGS = {
  // Berries crowded under a few stalks.
  berries: (f) => [.24, .24, (put, w, h, r) => { for (let k = 0; k < 13; k++) { const i = w * (.18 + r() * .64), j = h * (.3 + r() * .56); stalk(put, w / 2, 0, i, j, 0x6d7a3e); ball(put, i, j, f.q ?? 1.4, shade(f.hex, .8 + r() * .5)); } }],
  // Long bunches (mulberries, pistachios).
  bunch: (f) => [.18, .3, (put, w, h, r) => { for (let j = 0; j < 9; j++) for (let k = 0; k < 3; k++) ball(put, w / 2 + (k - 1) * (3.4 - j * .28) + r() - .5, 3 + j * h * .095, f.q ?? 1.2, shade(f.hex, .78 + r() * .55)); stalk(put, w / 2, 0, w / 2, 4, 0x6d7a3e); }],
  pair: (f) => [.2, .22, (put, w, h) => { for (const [i, j] of [[.24, .74], [.74, .8], [.52, .62]]) { stalk(put, w * .5, 0, w * i, h * j - 2, 0x7d9a46); ball(put, w * i, h * j, 1.9, f.hex); } }],
  catkin: (f) => [.2, .28, (put, w, h, r) => { for (const i of [.2, .5, .8]) { const n = h * (.7 + r() * .28); for (let j = 0; j < n; j++) for (const s of [-1, 0, 1]) if (s === 0 || r() < .8) put(Math.round(w * i + s), j, shade(f.hex, .74 + r() * .5)); } }],
  umbel: (f) => [.32, .32, (put, w, h, r) => { for (let k = 0; k < 46; k++) { const a = r() * TAU, d = Math.sqrt(r()) * .44; ball(put, w * (.5 + Math.cos(a) * d), h * (.5 + Math.sin(a) * d), 1, shade(f.hex, .75 + r() * .7)); } }],
  pod: (f) => [.24, .3, (put, w, h) => { for (const [i, t, n] of [[.25, -.1, .8], [.55, .06, .95], [.8, .12, .7]]) for (let j = 2; j < h * n; j++) for (const s of [-1, 0, 1]) put(Math.round(w * i + t * j + s), j, shade(f.hex, s < 0 ? 1.4 : s > 0 ? .7 : j % 4 === 0 ? .8 : 1.05)); }],
  // A cluster of two or three nuts among small bracts.
  nuts: (f) => [.18, .18, (put, w, h) => { for (const [i, j] of [[.3, .5], [.7, .44], [.5, .72]]) { stalk(put, w / 2, 0, w * i, h * j, 0x6d7a3e); ball(put, w * i, h * j, f.q ?? 1.7, f.hex); if (f.cap) for (let k = -2; k <= 2; k++) { put(Math.round(w * i + k), Math.round(h * j - 2), f.cap); put(Math.round(w * i + k), Math.round(h * j - 1), shade(f.cap, .8)); } } }],
};
/** A round fruit with a lit cheek; `fine`: one more ring, for the big ones. */
export function globe(p, faces, key, c, q, hex, { long = 1, sides = 5, spin = 0, cheek, fine = false } = {}) {
  const of = picture(p, faces, key, .16, .16, (ctx, x, y, w, h) => { const r = rng(key); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const t = j / h; ctx.fillStyle = `#${shade(cheek && i < w * .3 ? mix(hex, cheek, .45) : hex, 1.22 - t * .5 + (r() - .5) * .14).toString(16).padStart(6, '0')}`; ctx.fillRect(x + i, y + j, 1, 1); } });
  const at = ([y, k], i) => sum(c, v(Math.cos(spin + i * TAU / sides) * q * k, y * q * long, Math.sin(spin + i * TAU / sides) * q * k)), n = (z) => { const m = z.clone().sub(c).normalize(); m.y += .25; return m.normalize(); };
  const top = sum(c, v(0, q * long, 0)), dn = sum(c, v(0, -q * long, 0)), face = (pts, uv) => faces.push({ p: pts, side: key, of, uv, normals: pts.map(n) });
  const rings = fine ? [[.68, .73], [0, 1], [-.68, .73]] : [[.42, .94], [-.42, .9]], down = ([y]) => .5 - y * .5;
  for (let i = 0; i < sides; i++) {
    const u = i / sides, u2 = (i + 1) / sides, first = rings[0], last = rings.at(-1);
    face([at(first, i + 1), at(first, i), top], [[u2, down(first)], [u, down(first)], [(u + u2) / 2, 0]]);
    for (let k = 1; k < rings.length; k++) { const hi = rings[k - 1], lo = rings[k]; face([at(lo, i + 1), at(lo, i), at(hi, i), at(hi, i + 1)], [[u2, down(lo)], [u, down(lo)], [u, down(hi)], [u2, down(hi)]]); }
    face([at(last, i), at(last, i + 1), dn], [[u, down(last)], [u2, down(last)], [(u + u2) / 2, 1]]);
  }
}
/** Hang `n` fruits out of the lobes' lower flanks, where they are seen from the side and from above. */
export function bear(p, wood, leaves, lobes, f, name) {
  const r = rng(`${seedOf(p)}:${name}`), outer = [...lobes].sort((a, b) => Math.hypot(b.c.x, b.c.z) + b.c.y * .3 - Math.hypot(a.c.x, a.c.z) - a.c.y * .3).slice(0, Math.max(6, Math.ceil(lobes.length * .7))).sort((a, b) => Math.atan2(a.c.z, a.c.x) - Math.atan2(b.c.z, b.c.x));
  for (let i = 0; i < f.n; i++) {
    const l = outer[Math.floor(i * outer.length / f.n) % outer.length], a = Math.atan2(l.c.z, l.c.x) + (r() - .5) * 2.6, y = (f.lo ?? -.5) + r() * ((f.hi ?? .75) - (f.lo ?? -.5)), k = Math.sqrt(1 - y * y) * .87, at = sum(l.c, v(Math.cos(a) * l.s.x * k, y * l.s.y * .86, Math.sin(a) * l.s.z * k));
    if (f.kind === 'ball' || f.kind === 'burr') { globe(p, wood, `${name}${f.hex}`, at, f.r * (.9 + r() * .2), f.hex, { long: f.long, spin: r() * 3, cheek: f.cheek }); if (f.kind === 'ball') continue; }
    const [w, h, spots] = f.kind === 'burr' ? [.3, .3, (put, W, H, q) => { for (let s = 0; s < 40; s++) { const t = q() * TAU, e = W * (.36 + q() * .13); stalk(put, W / 2 + Math.cos(t) * W * .2, H / 2 + Math.sin(t) * H * .2, W / 2 + Math.cos(t) * e, H / 2 + Math.sin(t) * e, shade(f.hex, .8 + q() * .6)); } }] : SPRIGS[f.kind](f);
    const up = f.kind === 'umbel', key = `${name}-${f.kind}`, big = f.big ?? 1.15, look = up ? v(Math.cos(a) * .6, .8, Math.sin(a) * .6).normalize() : v(Math.cos(a), .45, Math.sin(a)).normalize(), lit = (q) => q.clone().sub(l.c).normalize().add(v(0, .5, 0)).normalize();
    for (let s = 0; s < (up ? 1 : 2); s++) card(p, leaves, key, dots(`${seedOf(p)}${key}`, f.hex, spots), sum(at, look, .03), s ? look.clone().applyAxisAngle(UP, 1.4) : look, UP, w * big, h * big, lit, null, [w, h]);
  }
}

// --- broad-leaved trees -------------------------------------------------------------------------------------------
export function broadleaf(p, spec) {
  const { d, bark, leaf, style, trunks = 1, fruit, flower, fruitless, extra, n = 5, size, full, twigged = 3 } = spec;
  const r = rng(seedOf(p)), { branches, lobes } = skeleton(r, spec), wood = [], leaves = [];
  for (const b of branches) limb(p, wood, b.points, bark, { sides: [trunks > 1 ? 6 : 7, 5, twigged][b.level], ground: b.level === 0, foot: b.level === 0 });
  if (d > .1) rootFlare(p, wood, bark, trunks > 1 ? d * .8 : d);
  const lo = Math.min(...lobes.map((l) => l.c.y - l.s.y)), hi = Math.max(...lobes.map((l) => l.c.y + l.s.y)), heart = v(0, lo + (hi - lo) * .4, 0);
  if (leaf) for (const l of lobes) lobe(p, leaves, r, l.c, [l.s.x, l.s.y, l.s.z], leaf, { style, n: l.level === 2 ? n : n + 2, heart, high: (l.c.y - lo) / (hi - lo), size, full });
  if (flower && !fruitless) bear(p, wood, leaves, lobes, flower, 'flower');
  if (fruit && !fruitless) bear(p, wood, leaves, lobes, fruit, 'fruit');
  extra?.(p, wood, leaves, { branches, lobes, r });
  block(p, 'wood', wood, WOOD_PPM, {});
  block(p, 'leaves', leaves, LEAF_PPM);
}

/** Where the trunk is at height `y`: [x, y, z, radius]. */
export const boleAt = (branches, y) => { const q = branches[0].points, i = Math.max(0, Math.min(q.length - 2, q.findIndex((a) => a[1] > y) - 1)), t = (y - q[i][1]) / (q[i + 1][1] - q[i][1]); return q[i].map((a, k) => a + (q[i + 1][k] - a) * t); };
/** Bark taken off the trunk from `y0` to `y1`: pale wood, and strips curling away at its upper edge. */
export const stripped = (y0, y1, wood = 0xd6b17c) => (p, faces, leaves, { branches }) => {
  const at = [0, .06, .94, 1].map((t, i) => { const q = boleAt(branches, y0 + (y1 - y0) * t); q[3] *= i % 3 ? 1.07 : .96; return q; });
  limb(p, faces, at, B(wood, 'smooth'), { sides: 8, key: 'bare-wood', end: 'none' });
  for (const a of [.5, 1.7, 3.1, 4.6]) { const [x, y, z, q] = boleAt(branches, y1 + .02), pt = (k, dy) => [x + Math.cos(a) * q * k, y + dy, z + Math.sin(a) * q * k]; limb(p, faces, [[...pt(1, .03), q * .22], [...pt(1.4, -.08), q * .2], [...pt(1.75, -.24), q * .05]], B(shade(wood, .78), 'smooth'), { sides: 4, key: 'curl' }); }
};

const NUTGREEN = 0x8c9a48, F = (kind, hex, n, more) => ({ kind, hex, n, ...more });
export const SPECIES = {
  oak: { h: 4.0, w: 3.6, d: .27, bare: .3, form: 'spread', bark: B(0x6e5f4e, 'ridged'), leaf: [0x3d6130, 0x567d3b, 0x7d9c4c], style: 'oak', fruit: F('nuts', 0xa87a3e, 14, { cap: 0x6a4a2c }) },
  hickory: { h: 4.3, w: 2.2, d: .19, bare: .36, form: 'upright', bark: B(0x8a8072, 'shaggy'), leaf: [0x49702f, 0x6d9140, 0xa3b253], style: 'hickory', fruit: F('nuts', 0x9a9a55, 11, { q: 2.1 }) },
  blackjack: { h: 2.8, w: 2.2, d: .2, bare: .34, form: 'spread', habit: { bend: .34, trunkBend: .2, top: .5, angle: .95 }, bark: B(0x2b2623, 'blackplates', { dark: 0xa85a28, light: 0x40382f, moss: 0 }), leaf: [0x35512a, 0x4e6c33, 0x7a8a44], style: 'oak' },
  birch: { h: 3.5, w: 1.9, d: .1, bare: .36, form: 'upright', bark: B(0xdedacb, 'birch', { dark: 0x3c3732, light: 0xb4ac98, moss: 0 }), leaf: [0x64893a, 0x8aad49, 0xbccc66], style: 'birch', full: .82 },
  maple: { h: 4.3, w: 3.2, d: .22, bare: .33, form: 'round', bark: B(0x7c7166, 'ridged'), leaf: [0x4f7a2e, 0x779c3c, 0xb0bb52], style: 'maple' },
  beech: { h: 3.8, w: 3.4, d: .24, bare: .28, form: 'round', bark: B(0x9a9a92, 'smooth', { dark: 0x7f7e76, light: 0xb0afa5, moss: 0x7a8a5a }), leaf: [0x3c6842, 0x588a52, 0x86ac62], style: 'beech', fruit: F('nuts', 0x9a6a3e, 14, { q: 1.6 }) },
  cottonwood: { h: 4.8, w: 3.6, d: .27, bare: .32, form: 'round', habit: { limbs: 9, angle: .8 }, bark: B(0x7d7264, 'ridged'), leaf: [0x4a7448, 0x6f9860, 0xb4c496], style: 'cottonwood', fruit: F('catkin', 0xeceadb, 13) },
  elm: { h: 4.3, w: 3.6, d: .21, bare: .26, form: 'vase', bark: B(0x756855, 'ridged'), leaf: [0x476a2c, 0x64893a, 0x8ea54a], style: 'elm' },
  alder: { h: 3.3, w: 2.1, d: .13, trunks: 3, bare: .28, form: 'upright', bark: B(0x7d7a70, 'smooth'), leaf: [0x34583a, 0x4c7a46, 0x74985a], style: 'round', fruit: F('nuts', 0x4e3a28, 9, { q: 1.6 }), flower: F('catkin', 0xb8984c, 7) },
  sassafras: { h: 3.4, w: 2.3, d: .17, bare: .34, form: 'airy', bark: B(0x86543a, 'ridged'), leaf: [0x6b8a34, 0x93ae40, 0xc4b84e], style: 'mitten', flower: F('berries', 0xe2dc62, 12) },
  chestnut: { h: 4.3, w: 3.4, d: .27, bare: .28, form: 'round', bark: B(0x6e5b48, 'ridged'), leaf: [0x3f642c, 0x5b823a, 0x90a84e], style: 'toothed', fruit: F('burr', 0xb4b24c, 10, { r: .06 }) },
  nannyberry: { h: 2.8, w: 2.2, d: .1, trunks: 4, bare: .2, form: 'round', bark: B(0x6f6458, 'plated'), leaf: [0x376234, 0x52843e, 0x80a24c], style: 'beech', fruit: F('berries', 0x2f3a66, 15) },
  basswood: { h: 4.4, w: 2.8, d: .24, bare: .26, form: 'upright', habit: { limbs: 11 }, bark: B(0x776c60, 'ridged'), leaf: [0x427440, 0x5f964c, 0x94bc62], style: 'heart', flower: F('berries', 0xf0e6a0, 16, { q: 1 }) },
  hazelnut: { h: 2.8, w: 2.6, d: .08, trunks: 5, bare: .16, form: 'spread', bark: B(0x8a7356, 'smooth'), leaf: [0x49702f, 0x6a9040, 0x9bb456], style: 'round', fruit: F('nuts', 0xb58a4a, 14, { q: 2.1, cap: 0x8aa04c }) },
  apple: { h: 3.0, w: 3.0, d: .17, bare: .3, form: 'spread', bark: B(0x776553, 'plated'), leaf: [0x426f30, 0x5f8f3d, 0x8db556], style: 'beech', fruit: F('ball', 0xc22f26, 14, { cheek: 0xe0a03a, r: .075 }) },
  elderberry: { h: 2.7, w: 2.4, d: .08, trunks: 5, bare: .18, form: 'spread', bark: B(0x8f8168, 'smooth'), leaf: [0x44733a, 0x639648, 0x92b65e], style: 'leaflets', fruit: F('umbel', 0x3a2a54, 14, { lo: .25, hi: .9 }) },
  mulberry: { h: 3.4, w: 3.1, d: .2, bare: .26, form: 'round', bark: B(0x8a6a48, 'ridged'), leaf: [0x47803a, 0x68a046, 0x9cc45e], style: 'mitten', fruit: F('bunch', 0x6a1f4c, 16, { big: .95 }) },
  crabapple: { h: 2.8, w: 2.6, d: .14, bare: .28, form: 'spread', bark: B(0x6e6158, 'plated'), leaf: [0x4c6a2c, 0x708a3a, 0xa6ac50], style: 'elm', fruit: F('pair', 0xdc6a34, 18) },
  walnut: { h: 4.4, w: 3.3, d: .25, bare: .32, form: 'round', bark: B(0x51463c, 'ridged'), leaf: [0x4f7a34, 0x76a042, 0xaabd58], style: 'leaflets', fruit: F('ball', NUTGREEN, 11, { r: .066 }) },
  butternut: { h: 3.9, w: 3.3, d: .22, bare: .3, form: 'spread', bark: B(0xa09a8c, 'ridged'), leaf: [0x5e8240, 0x86a852, 0xb8c86c], style: 'leaflets', fruit: F('ball', 0xa2a456, 11, { r: .055, long: 1.6 }) },
  cherry: { h: 3.5, w: 2.8, d: .18, bare: .32, form: 'round', bark: B(0x6e3f33, 'birch', { light: 0x96604c, dark: 0x43241d, peel: 0x9a5a44 }), leaf: [0x3a6a2e, 0x558a3a, 0x86ae50], style: 'toothed', fruit: F('pair', 0xc01e28, 17) },
  plum: { h: 2.9, w: 2.5, d: .14, bare: .3, form: 'round', bark: B(0x5b4d46, 'plated'), leaf: [0x446a3a, 0x628a46, 0x90a85a], style: 'beech', fruit: F('ball', 0x63387e, 14, { r: .058, long: 1.2, cheek: 0x9a6ab0 }) },
  apricot: { h: 2.8, w: 2.8, d: .16, bare: .28, form: 'spread', bark: B(0x7a4e38, 'plated'), leaf: [0x4e7c3a, 0x71a048, 0xa6c260], style: 'cottonwood', fruit: F('ball', 0xeb9a38, 14, { r: .06, cheek: 0xd8603a }) },
  pear: { h: 3.7, w: 2.1, d: .17, bare: .28, form: 'upright', bark: B(0x6b6158, 'plated'), leaf: [0x346236, 0x4f8244, 0x7ea456], style: 'beech', fruit: F('ball', 0xc4c04c, 12, { r: .062, long: 1.4, cheek: 0xc89a50 }) },
  peach: { h: 2.7, w: 2.6, d: .14, bare: .26, form: 'spread', bark: B(0x74503e, 'plated'), leaf: [0x548436, 0x7cac4a, 0xb2cc64], style: 'lance', fruit: F('ball', 0xf0a070, 14, { r: .068, cheek: 0xd85a48 }) },
  tupelo: { h: 3.9, w: 2.5, d: .19, bare: .3, form: 'airy', bark: B(0x5e5850, 'plated'), leaf: [0x3f6a36, 0x7e903c, 0xcc7038], style: 'beech', fruit: F('pair', 0x34407a, 13) },
  coffee: { h: 4.0, w: 2.7, d: .21, bare: .36, form: 'airy', bark: B(0x7c7468, 'shaggy'), leaf: [0x528044, 0x78a458, 0xa8c676], style: 'small', full: .85, fruit: F('pod', 0x5a3524, 14) },
  almond: { h: 2.7, w: 2.4, d: .15, bare: .34, form: 'vase', bark: B(0x5a4a42, 'plated'), leaf: [0x5c7e44, 0x82a258, 0xb0c07a], style: 'lance', fruit: F('ball', 0xb2b08a, 13, { r: .042, long: 1.5 }) },
  pecan: { h: 4.7, w: 3.3, d: .26, bare: .36, form: 'vase', habit: { len: .7, angle: .6 }, bark: B(0x857a6c, 'shaggy'), leaf: [0x4d7430, 0x70963e, 0xa4b856], style: 'leaflets', fruit: F('nuts', 0x7a5630, 14, { q: 2 }) },
  pistachio: { h: 2.8, w: 2.9, d: .18, bare: .3, form: 'spread', bark: B(0x8c8478, 'plated'), leaf: [0x54784c, 0x769a5e, 0xa6bc80], style: 'round', fruit: F('bunch', 0xdc9c8c, 15) },
};

// --- conifers --------------------------------------------------------------------------------------------------------
/** Whorls of needle sprays up a straight bole. `droop` < 0 lifts the tips; `gap` between whorls shows the bole. */
export function conifer(p, { h, w, d = .18, whorls = 9, per = 5, bare = .2, pal, bark, droop = .1, lift = .1, wide = .55, reach = (t) => 1 - t * .88, fan = .5, needle = 2.6, fold = .4, stubs = 0, extra, side = true, tufts = 0, picked = 0, flare = true }) {
  const r = rng(seedOf(p)), wood = [], leaves = [], lean = [(r() - .5) * .08, (r() - .5) * .08], bole = (y) => [lean[0] * y / h, y, lean[1] * y / h], heart = v(0, h * .35, 0);
  limb(p, wood, [[...bole(0), d], [...bole(h * .06), d * .82], [...bole(h * .3), d * .66], [...bole(h * .6), d * .42], [...bole(h * .97), .012]], bark, { sides: 8, ground: true, foot: true });
  if (flare) rootFlare(p, wood, bark, d);
  const lit = (q) => { const o = q.clone().sub(heart); o.y = o.y * .35 + .75 * Math.hypot(o.x, o.z) + .3; return o.normalize(); }, tips = [];
  for (let i = 0; i < stubs; i++) { const a = i * GOLD + r(), y = h * (bare * .45 + bare * .5 * i / stubs); limb(p, wood, [[...sum(v(...bole(y)), polar(a, d * .4, 0)).toArray(), .024], [...polar(a, d + .1 + r() * .22, y + .04).toArray(), .006]], bark, { sides: 3 }); }
  for (let i = 0; i < whorls; i++) {
    const t = i / (whorls - 1), y = h * (bare + (.93 - bare) * t ** .85), R = w / 2 * reach(t), n = Math.max(4, per - (t > .75 ? 1 : 0)), a0 = i * 1.13 + r() * .5, gone = i < picked, band = t < .3 ? 0 : t < .68 ? 1 : 2;
    for (let k = 0; k < n; k++) {
      const a = a0 + k * TAU / n + (r() - .5) * .35, L = R * (.82 + r() * .22), dir = polar(a, 1, 0), from = sum(v(...bole(y + (r() - .5) * h * .035)), dir, .02), key = `needles${band}${Math.floor(r() * 2)}`;
      const paint = needlePaint(`${seedOf(p)}:${key}`, pal, [.74, .9, 1.06][band], { fan, needle });
      tips.push({ at: sum(sum(from, dir, L), UP, (lift * 1.2 - droop) * L), a, t, L });
      if (gone) { if (k % 2) limb(p, wood, [[...from.toArray(), .04], [...sum(from, dir, L * .2).toArray(), .034]], bark, { sides: 4, end: 'cut' }); continue; } // sawn off
      if (tufts) {
        // A pine's bough: a limb that turns up at its end, with flat clouds of needles along the outer half.
        const end = sum(sum(from, dir, L * .8), UP, L * lift), two = L > .7, high = .18 + t * .75;
        limb(p, wood, [[...from.toArray(), .042 - t * .02], ...(two ? [[...sum(sum(from, dir, L * .45), UP, L * lift * .2).toArray(), .028 - t * .012]] : []), [...end.toArray(), .01]], bark, { sides: 3 });
        const puff = (c, q, m) => lobe(p, leaves, r, c, [q, q * tufts, q], pal, { style: 'needles', n: m, cross: 1, heart, high, metres: .72, size: 1.75, spread: .25 });
        puff(sum(end, UP, .03), Math.max(.12 * w, L * .43) * (.85 + r() * .3), 4);
        if (two) puff(sum(sum(sum(from, dir, L * .4), UP, L * lift * .3), polar(a + 1.57, 1, 0), (r() - .5) * L * .5), L * .36, 3);
        continue;
      }
      if (L > .5 && t < .6) limb(p, wood, [[...from.toArray(), .03], [...sum(sum(from, dir, L * .55), UP, L * (lift - .02)).toArray(), .008]], bark, { sides: 3 });
      spray(p, leaves, key, paint, from, dir, L, Math.max(.24, L * wide), droop * (.7 + r() * .6), lit, lift * (.7 + r() * .6), { size: [.62, 1.0], fold, under: t > .35 });
      // Side sprays fill the fan of a long bough.
      if (side && L > .62) for (const s of [-1, 1]) { const q = sum(sum(from, dir, L * .3), UP, L * lift * .45); spray(p, leaves, key, paint, q, polar(a + s * .62, 1, 0), L * .62, L * wide * .72, droop * 1.1, lit, lift * .7, { size: [.62, 1.0], fold, under: false }); }
    }
  }
  // The leader: a few upright sprays.
  if (tufts) lobe(p, leaves, r, v(bole(h)[0], h * .935, bole(h)[2]), [.2, h * .075, .2], pal, { style: 'needles', n: 4, heart, high: 1, metres: .72, size: 2 });
  else for (let k = 0; k < 2; k++) for (const s of [1, -1]) { const n = polar(k * Math.PI / 2, s, 0), key = 'leader'; card(p, leaves, key, needlePaint(`${seedOf(p)}:${key}`, pal, 1.06, { fan: 1.1, needle, point: 1 }), v(bole(h)[0] + n.x * .01, h * .925, bole(h)[2] + n.z * .01), n, UP, h * .07 + .06, h * .15, lit, null, [.4, .8]); }
  extra?.(p, wood, leaves, tips, r);
  block(p, 'wood', wood, WOOD_PPM, {});
  block(p, 'needles', leaves, LEAF_PPM);
}
/** Berries among a juniper's scales: most blue, some still green. */
function juniperBerries(p, wood, leaves, tips, r) {
  const f = { kind: 'berries', hex: 0x566aa0, n: 1 }, [w, h, spots] = SPRIGS.berries(f);
  for (let i = 0; i < 22; i++) { const t = tips[Math.floor(r() * tips.length)], n = v(Math.cos(t.a), .5, Math.sin(t.a)).normalize(), green = i % 4 === 0; card(p, leaves, green ? 'green-berries' : 'berries', dots(`${seedOf(p)}${green}`, green ? 0x86a45c : f.hex, green ? SPRIGS.berries({ hex: 0x86a45c })[2] : spots), sum(sum(t.at, n, .13), UP, (r() - .4) * .12), n, UP, w, h, () => n); }
}
/** Cones hanging under the tips. */
const cones = (n, hex, q, long) => (p, wood, leaves, tips, r) => { const low = tips.filter((t) => t.t > .1 && t.t < .85 && t.L > .3); for (let i = 0; i < n; i++) { const t = low[Math.floor(i * low.length / n)]; globe(p, wood, 'cone', sum(sum(t.at, polar(t.a, -t.L * .16, 0)), UP, -q * long * .8), q, hex, { long, sides: 4, spin: r() * 3 }); } };
export const CONIFERS = {
  pine: { h: 4.8, w: 2.2, d: .17, bare: .25, whorls: 7, per: 5, droop: 0, lift: .16, tufts: .56, stubs: 5, reach: (t) => .94 - t * .66, pal: [0x2c5540, 0x4d8058, 0x8fb06c], bark: B(0x7a5642, 'plated'), extra: cones(9, 0x6e4a2e, .034, 1.9) },
  juniper: { h: 3.0, w: 1.5, d: .12, bare: .1, whorls: 8, per: 5, lift: .55, tufts: .95, reach: (t) => .72 + .3 * Math.sin(t * 2.6) - t * .35, pal: [0x39603f, 0x5b8455, 0x9ab086], bark: B(0x84604a, 'shaggy') },
  spruce: { h: 4.8, w: 2.1, d: .17, bare: .13, whorls: 12, per: 6, droop: .42, lift: -.02, wide: .62, side: false, fold: .62, reach: (t) => 1 - t * .76, fan: .5, needle: 2.4, pal: [0x1c4034, 0x35664a, 0x7aa074], bark: B(0x69513f, 'plated'), extra: cones(10, 0x8a5a36, .034, 2.6) },
};

// --- the willow ---------------------------------------------------------------------------------------------------------
export function willow(p, { h = 3.85, w = 3.6, d = .27, pal = [0x5d7a35, 0x8aa348, 0xc0cc72], bark = B(0x72624c, 'shaggy'), style = 'willow', n = 40, low = .45, extra } = {}) {
  const r = rng(seedOf(p)), wood = [], leaves = [], { branches, lobes } = skeleton(r, { h, w: w * .86, d, bare: .32, form: 'spread', habit: { top: .72, limbs: 7, angle: .7, len: .5, pull: -.25, twigs: 1, lobes: [.17, .14], flat: .62 } });
  for (const b of branches) limb(p, wood, b.points, bark, { sides: [8, 5, 3][b.level], ground: !b.level, foot: !b.level });
  rootFlare(p, wood, bark, d);
  const lo = Math.min(...lobes.map((l) => l.c.y)), heart = v(0, lo, 0), hi = h, lit = (q) => { const o = q.clone().sub(heart); o.y = Math.max(0, o.y) + .55; return o.normalize(); };
  for (const l of lobes) lobe(p, leaves, r, l.c, [l.s.x, l.s.y, l.s.z], pal, { style, n: 5, cross: 1, heart, high: .25 + .75 * (l.c.y - lo) / (hi - lo) });
  // Curtains: long cards off the edge of the lobes, bent outwards at the top; the inner ones darker.
  for (let i = 0; i < n; i++) {
    const l = lobes[i % lobes.length], out = Math.atan2(l.c.z, l.c.x), a = out + (r() - .5) * 3, inner = i % 4 === 3, at = sum(l.c, v(Math.cos(a) * l.s.x * (inner ? .4 : .9), -l.s.y * .1, Math.sin(a) * l.s.z * (inner ? .4 : .9))), y1 = low + r() * .75, len = at.y - y1; if (len < .5) continue;
    const key = `curtain${inner ? 0 : 1}${Math.floor(r() * 2)}`, of = picture(p, leaves, key, .5, 1.9, curtainPaint(`${seedOf(p)}:${key}`, pal, inner ? .72 : 1.02, { strings: 5 })), W = .42 + r() * .2, side = v(-Math.sin(a), 0, Math.cos(a)), dir = v(Math.cos(a), 0, Math.sin(a));
    const row = [[0, .1], [.16, -len * .3], [.13 + r() * .12, -len]].map(([o, y]) => sum(sum(at, dir, o), UP, y)), t = [0, .32, 1];
    for (let k = 0; k < 2; k++) { const q = [sum(row[k + 1], side, W / 2), sum(row[k + 1], side, -W / 2), sum(row[k], side, -W / 2), sum(row[k], side, W / 2)]; leaves.push({ p: q, side: key, of, uv: [[0, t[k + 1]], [1, t[k + 1]], [1, t[k]], [0, t[k]]], normals: q.map((z) => lit(z).lerp(dir, .4).normalize()) }); }
  }
  extra?.(p, wood, leaves, { branches, lobes, r });
  block(p, 'wood', wood, WOOD_PPM, {});
  block(p, 'leaves', leaves, LEAF_PPM);
}

/** Press the finished model into `h` × `w` metres and set it on the ground. */
export function settle(p, [h, w]) {
  const pts = new Set(p.blocks.flatMap((b) => b.faces.flatMap((f) => f.p))), hi = [0, 0, 0], lo = [0, 0, 0];
  // Fruit and fittings do not count: the tree is as large without them.
  const own = new Set(p.blocks.flatMap((b) => b.faces.filter((f) => !/^(fruit|flower|steel|curl|berries|green|cone)/.test(f.side)).flatMap((f) => f.p)));
  for (const q of pts) { q.y = Math.max(0, q.y); if (own.has(q)) for (const [i, k] of ['x', 'y', 'z'].entries()) { hi[i] = Math.max(hi[i], q[k]); lo[i] = Math.min(lo[i], q[k]); } }
  const ky = h / hi[1], k = w ? w / Math.max(hi[0] - lo[0], hi[2] - lo[2]) : ky;
  for (const q of pts) q.set(q.x * k, q.y * ky, q.z * k);
}
export const sized = (build, h, w) => (p, old) => { build(p, old); settle(p, [h, w]); };

/** The spigot in a sugar maple with its bucket and lid, on the north side. */
const spigot = (p, faces, leaves, { branches }) => {
  const steel = B(0xa9b0b2, 'smooth', { moss: 0 }), [x, , z, q] = boleAt(branches, 1), at = (y, out, r) => [x, y, z - q - out, r], S = { key: 'steel' };
  limb(p, faces, [at(1.0, -.03, .022), at(.96, .13, .016), at(.91, .15, .013)], steel, { sides: 6, ...S });
  limb(p, faces, [at(.5, .17, .1), at(.8, .17, .135), at(.8, .17, .15), at(.83, .17, .15), at(.87, .17, .05)], steel, { sides: 9, ...S });
};
const tree = (o, more) => sized((p) => broadleaf(p, { ...o, ...more }), o.h, o.w), BARE = { fruitless: true };
const pines = (o, more) => sized((p) => conifer(p, { ...o, ...more }), o.h, o.w), WILLOW = { h: 3.85, w: 3.6 };
/** What a visit takes from trees that bear no fruit: bark, or the lower boughs of a pine. */
const TAKEN = { birch: stripped(.55, 1.15, 0xc98d5a), blackjack: stripped(.6, 1.05), sassafras: stripped(.45, .95), basswood: stripped(.55, 1.05) };
export const TREES = {
  ...Object.fromEntries(Object.entries(SPECIES).flatMap(([k, o]) => { const id = k === 'oak' ? 't_tree' : `t_tree_${k}`; return [[id, tree(o)], ...(o.fruit || TAKEN[k] ? [[`${id}_harvested`, tree(o, { ...BARE, extra: TAKEN[k] })]] : [])]; })),
  t_tree_abstract: tree(SPECIES.oak), t_tree_maple_tapped: tree(SPECIES.maple, { extra: spigot }),
  t_tree_young: tree({ h: 2.6, w: 1.2, d: .045, bare: .38, form: 'upright', habit: { limbs: 6, lobes: [.24, .2] }, bark: B(0x7a6a58, 'smooth'), leaf: [0x4e7a38, 0x74a048, 0xa8c462], style: 'shrub', n: 4 }),
  t_tree_pine: pines(CONIFERS.pine), t_tree_pine_harvested: pines(CONIFERS.pine, { picked: 2, extra: null }),
  t_tree_spruce: pines(CONIFERS.spruce), t_tree_juniper: pines(CONIFERS.juniper, { extra: juniperBerries }), t_tree_juniper_harvested: pines(CONIFERS.juniper),
  t_tree_willow: sized((p) => willow(p), WILLOW.h, WILLOW.w), t_tree_willow_harvested: sized((p) => willow(p, { extra: stripped(.5, 1.1) }), WILLOW.h, WILLOW.w),
};
