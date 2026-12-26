// Trees and shrubs of the coverage gap: species as rows of a table (form, bark, leaf, fruit) over the
// pieces of gap-terrain-plantkit.js. A harvested plant is the same plant (same seed) without its fruit.
import { TREES } from './vegetation.js';
import { barks, blade, bough, cluster, colors, fern, fit, leafPaint, part, polar, roots, shell, shoot, stem, sum, v } from './gap-terrain-plantkit.js';
import { mix, rng, shade } from './paint.js';

const TAU = 2 * Math.PI, SRC = 'tools/cubeclysm/page/gap-terrain-plants.js';
export const plant = (id, build, seed = id) => ({ id, build: (p) => { p.seed = seed; build(p); }, batchMesh: true, dir: 'terrain', source: SRC });
export const tones = (hex) => [shade(hex, .8), hex, shade(hex, 1.24)];

/** A berry: eight facets, two tones. */
export function berry(p, name, c, r, hex, squash = 1) {
  const q = [v(r, 0, 0), v(0, 0, r), v(-r, 0, 0), v(0, 0, -r)].map((a) => sum(c, a)), up = sum(c, v(0, r * squash, 0)), dn = sum(c, v(0, -r * squash, 0)), faces = [];
  for (let i = 0; i < 4; i++) { const a = q[i], b = q[(i + 1) % 4]; faces.push({ p: [b, a, up], side: 'up', wm: r, hm: r }, { p: [a, b, dn], side: 'dn', wm: r, hm: r }); }
  part(p, name, faces, (ctx, x, y, w, h, side) => { ctx.fillStyle = `#${shade(hex, side === 'up' ? 1.12 : .78).toString(16).padStart(6, '0')}`; ctx.fillRect(x, y, w, h); }, 24);
}
/** Points over a lobe's skin, looking out: [centre, half sizes] → where fruit or flowers show. */
export const skin = (r, [c, s], lo = -.75, hi = .55) => { const a = r() * TAU, y = lo + r() * (hi - lo), k = Math.sqrt(1 - y * y); return sum(c, v(Math.cos(a) * s[0] * k * .99, y * s[1] * .96, Math.sin(a) * s[2] * k * .99)); };

/** What hangs in the crown, drawn at a point of its skin. */
export const FRUIT = {
  ball: (p, n, c, f) => cluster(p, n, c, [f.r, f.r * (f.long ?? 1), f.r], tones(f.hex), .6, { sides: 6, style: 'fruit' }),
  berries: (p, n, c, f, r) => { for (let i = 0; i < (f.k ?? 5); i++) berry(p, `${n}-${i}`, sum(c, v((r() - .5) * f.r * 3.4, -r() * f.r * 3.6, (r() - .5) * f.r * 3.4)), f.r, i % 2 ? f.hex : shade(f.hex, 1.18)); },
  pair: (p, n, c, f) => { for (const q of [-1, 1]) { const at = sum(c, v(q * f.r * 1.1, -f.r * 2.4, 0)); berry(p, `${n}${q}`, at, f.r, f.hex); blade(p, `${n}s${q}`, c, at, f.r * .22, 0x6d8a3e); } },
  pod: (p, n, c, f) => { const t = sum(c, v(f.r * .3, -f.r * 2.4, 0)); blade(p, n, c, t, f.r * .5, f.hex); blade(p, `${n}b`, sum(c, v(.02, 0, .02)), sum(t, v(.05, .03, .04)), f.r * .42, shade(f.hex, 1.2)); },
  bunch: (p, n, c, f, r) => { for (let j = 0; j < 4; j++) for (let i = 0; i < 4 - j; i++) { const a = i * TAU / (4 - j) + j; berry(p, `${n}-${j}-${i}`, sum(c, v(Math.cos(a) * f.r * (1.5 - j * .4), -j * f.r * 1.5, Math.sin(a) * f.r * (1.5 - j * .4))), f.r, shade(f.hex, .88 + r() * .34)); } },
  umbel: (p, n, c, f, r) => { cluster(p, n, c, [f.r, f.r * .34, f.r], tones(f.hex), .5 + r() * .4, { sides: 7, style: 'birch' }); },
  panicle: (p, n, c, f) => { for (let j = 0; j < 4; j++) cluster(p, `${n}-${j}`, sum(c, v(0, j * f.r * .95, 0)), [f.r * (1 - j * .22), f.r * .72, f.r * (1 - j * .22)], tones(j % 2 ? f.hex : shade(f.hex, 1.12)), .5, { sides: 6, style: 'shrub', angle: j }); },
  rose: (p, n, c, f) => { cluster(p, n, c, [f.r, f.r * .7, f.r], tones(f.hex), .4, { sides: 7, style: 'shrub' }); cluster(p, `${n}-heart`, sum(c, v(0, f.r * .42, 0)), [f.r * .5, f.r * .52, f.r * .5], tones(shade(f.hex, 1.3)), .5, { sides: 5, style: 'fruit' }); },
  catkin: (p, n, c, f) => { for (const q of [-1, 0, 1]) { const at = sum(c, v(q * .035, -f.r * 3.4 + Math.abs(q) * .03, q * .02)); shoot(p, `${n}${q}`, [[c.x + q * .01, c.y, c.z, f.r * .35], [at.x, at.y + f.r, at.z, f.r * .5], [at.x, at.y, at.z, f.r * .2]], { base: f.hex, light: shade(f.hex, 1.2), dark: shade(f.hex, .8) }, { sides: 4 }); } },
  burr: (p, n, c, f, r) => { cluster(p, n, c, [f.r, f.r, f.r], tones(f.hex), .6, { sides: 6, style: 'pine' }); for (let i = 0; i < 5; i++) { const a = r() * TAU, y = r() * 1.6 - .8; blade(p, `${n}t${i}`, c, sum(c, v(Math.cos(a) * f.r * 1.6, y * f.r * 1.5, Math.sin(a) * f.r * 1.6)), f.r * .16, shade(f.hex, 1.3)); } },
};
const bear = (p, f, lobes, name = 'fruit') => { const r = rng(`${p.seed}:${name}`); for (let i = 0; i < f.n; i++) FRUIT[f.kind](p, `${name}-${i}`, skin(r, lobes[i % lobes.length], f.lo, f.hi), f, r); };

// --- trees ----------------------------------------------------------------------------------------------------
const B = (base, kind, light = shade(base, 1.2), dark = shade(base, .68)) => ({ base, light, dark, kind });
/** Crown forms: lobes [x, y, z, half width, half height] in a crown one wide and one high. */
const FORMS = {
  round: (r) => [[0, .8, 0, .36, .22], ...ring(r, 5, .3, .45, .3, .25), ...ring(r, 3, .18, .66, .28, .2)],
  spread: (r) => [[0, .72, 0, .34, .24], ...ring(r, 6, .37, .5, .27, .22), ...ring(r, 3, .2, .7, .27, .22)],
  upright: (r) => [[.02, .86, 0, .24, .16], ...ring(r, 3, .26, .3, .3, .2), ...ring(r, 3, .24, .5, .3, .19), ...ring(r, 3, .16, .7, .27, .17)],
  vase: (r) => [[0, .82, 0, .3, .17], ...ring(r, 6, .38, .72, .24, .16), ...ring(r, 3, .16, .5, .24, .2)],
  airy: (r) => [[.03, .88, 0, .2, .13], ...ring(r, 4, .36, .36, .2, .13), ...ring(r, 4, .33, .58, .2, .13), ...ring(r, 3, .2, .76, .2, .12)],
};
function ring(r, n, rad, y, w, h) { const a0 = r() * TAU; return Array.from({ length: n }, (_, i) => { const a = a0 + i * TAU / n + (r() - .5) * .4, d = rad * (.85 + r() * .25); return [Math.cos(a) * d, y + (r() - .5) * .12, Math.sin(a) * d, w * (.88 + r() * .24), h * (.9 + r() * .25)]; }); }
/** Trunk (or stems, `trunks`) with a fork below every lobe; `bare`: height of the first branches. */
export function tree(p, { h, w, d = .2, bare = .32, form = 'round', bark, leaf, style = 'shrub', trunks = 1, fruit, flower, fruitless, extra }) {
  const r = rng(p.seed), H = h * (1 - bare), stems = Array.from({ length: trunks }, (_, i) => polar(i * TAU / trunks + .5, trunks > 1 ? d * 1.3 : 0, 0)), pal = (Array.isArray(leaf) ? leaf : tones(leaf)).map((c) => mix(c, 0x6c6f58, .2));
  const lobes = FORMS[form](r).map(([x, y, z, a, b]) => [v(x * w * .86, bare * h + y * H, z * w * .86), [a * w * .9, b * H, a * w * .9 * (.86 + r() * .2)]]);
  stems.forEach((at, i) => { const q = trunks > 1 ? d * .62 : d, k = trunks > 1 ? at.clone().multiplyScalar(1.7) : v((r() - .5) * .16, 0, (r() - .5) * .16); shoot(p, `leader${i}`, [[at.x, 0, at.z, q], [at.x + k.x * .2, .25, at.z + k.z * .2, q * .8], [at.x + k.x * .7, h * bare, at.z + k.z * .7, q * .66], [at.x + k.x, h * .72, at.z + k.z, q * .36], [at.x + k.x * .8, h * .92, at.z + k.z * .8, q * .1]], bark, { sides: 8, ground: true }); });
  if (d > .12) roots(p, bark, trunks > 1 ? d * .8 : d);
  lobes.forEach(([c, s], i) => {
    const at = stems[i % trunks], y0 = Math.max(h * bare * .8, Math.min(c.y - .3, h * bare + r() * H * .3)), tip = sum(c, v(0, -.25 * s[1], 0));
    shoot(p, `branch${i}`, [[at.x * 1.6, y0, at.z * 1.6, d * .36], [c.x * .55 + at.x * .5, y0 + (tip.y - y0) * .42, c.z * .55 + at.z * .5, d * .22], [tip.x, tip.y, tip.z, d * .07]], bark);
    cluster(p, `crown${i}`, c, s, pal, .25 + r() * .6, { angle: r() * TAU, style });
    if (i % 2) cluster(p, `sprig${i}`, sum(c, polar(Math.atan2(c.z, c.x) + .5, s[0] * .72, -s[1] * .35)), s.map((q) => q * .46), pal, .2 + r() * .5, { sides: 7, angle: r() * TAU, style });
  });
  if (flower) bear(p, flower, lobes, 'flower'); if (fruit && !fruitless) bear(p, fruit, lobes); extra?.(p, r, lobes);
}
const FR = (kind, hex, r, n, more) => ({ kind, hex, r: r * (kind === 'umbel' ? 1.15 : 1.45), n: Math.round(n * 1.7), ...more });
const NUTGREEN = 0x8c9a48;
/** Real heights are pressed into two levels as in vegetation.js; fruit is drawn two or three times its size to be seen. */
export const SPECIES = {
  alder: { h: 3.3, w: 2.1, d: .13, trunks: 3, bare: .3, form: 'upright', bark: B(0x7d7a70, 'smooth'), leaf: [0x3c5f35, 0x51783f, 0x6c9150], style: 'beech', fruit: FR('ball', 0x4e3a28, .035, 14, { long: 1.4 }), flower: FR('catkin', 0xa88a48, .03, 7) },
  sassafras: { h: 3.4, w: 2.3, d: .17, bare: .34, form: 'airy', bark: B(0x86543a, 'plated'), leaf: [0x6b8a34, 0x8aa640, 0xb0b84e], style: 'maple', flower: FR('ball', 0xd6cf5a, .035, 12) },
  chestnut: { h: 4.3, w: 3.4, d: .27, bare: .28, form: 'round', bark: B(0x6e5b48, 'plated'), leaf: [0x44682f, 0x5d823a, 0x83a04c], style: 'hickory', fruit: FR('burr', 0xb4b24c, .075, 13) },
  nannyberry: { h: 2.8, w: 2.2, d: .1, trunks: 4, bare: .2, form: 'round', bark: B(0x6f6458), leaf: [0x3f6b34, 0x5a873e, 0x7ea04a], style: 'beech', fruit: FR('berries', 0x27304f, .032, 15, { k: 6 }) },
  basswood: { h: 4.4, w: 2.8, d: .24, bare: .26, form: 'upright', bark: B(0x776c60), leaf: [0x4a7a3c, 0x649549, 0x8bb25c], style: 'cottonwood', flower: FR('catkin', 0xe8dd92, .026, 16) },
  hazelnut: { h: 2.8, w: 2.6, d: .08, trunks: 6, bare: .16, form: 'spread', bark: B(0x8a7356, 'smooth'), leaf: [0x4d7332, 0x6a8f3c, 0x8fab50], style: 'elm', fruit: FR('ball', 0xb58a4a, .05, 14) },
  apple: { h: 3.0, w: 3.0, d: .17, bare: .32, form: 'spread', bark: B(0x776553), leaf: [0x4a7434, 0x65903f, 0x8bac54], style: 'beech', fruit: FR('ball', 0xc23a2c, .078, 18) },
  elderberry: { h: 2.7, w: 2.4, d: .08, trunks: 5, bare: .18, form: 'spread', bark: B(0x8f8168), leaf: [0x4c7a38, 0x669545, 0x88b158], style: 'hickory', fruit: FR('umbel', 0x2a2038, .13, 13, { lo: .1, hi: .85 }) },
  mulberry: { h: 3.4, w: 3.1, d: .2, bare: .26, form: 'round', bark: B(0x8a6a48), leaf: [0x51843a, 0x6da046, 0x94bd58], style: 'maple', fruit: FR('berries', 0x4a1a3a, .03, 16, { k: 5 }) },
  crabapple: { h: 2.8, w: 2.6, d: .14, bare: .28, form: 'spread', bark: B(0x6e6158), leaf: [0x55702f, 0x738c3c, 0x9aa850], style: 'elm', fruit: FR('ball', 0xd8783a, .042, 26) },
  walnut: { h: 4.4, w: 3.3, d: .25, bare: .32, form: 'round', bark: B(0x51463c, 'plated'), leaf: [0x567c36, 0x739a40, 0x9cb552], style: 'hickory', fruit: FR('ball', NUTGREEN, .066, 14) },
  butternut: { h: 3.9, w: 3.3, d: .22, bare: .3, form: 'spread', bark: B(0xa09a8c, 'plated'), leaf: [0x64863e, 0x80a24a, 0xa8bd60], style: 'hickory', fruit: FR('ball', 0xa2a456, .052, 14, { long: 1.75 }) },
  cherry: { h: 3.5, w: 2.8, d: .18, bare: .32, form: 'round', bark: B(0x6a3c30, 'birch', 0x8c5a48, 0x4a2820), leaf: [0x41702f, 0x58893a, 0x7ba64a], style: 'beech', fruit: FR('pair', 0xb01c26, .042, 16) },
  plum: { h: 2.9, w: 2.5, d: .14, bare: .3, form: 'round', bark: B(0x5b4d46), leaf: [0x4c7038, 0x668a42, 0x86a354], style: 'beech', fruit: FR('ball', 0x5a3272, .06, 17, { long: 1.2 }) },
  apricot: { h: 2.8, w: 2.8, d: .16, bare: .28, form: 'spread', bark: B(0x7a4e38), leaf: [0x56803a, 0x739d46, 0x9cb958], style: 'cottonwood', fruit: FR('ball', 0xe8993c, .06, 18) },
  pear: { h: 3.7, w: 2.1, d: .17, bare: .28, form: 'upright', bark: B(0x6b6158, 'plated'), leaf: [0x3e6c36, 0x558443, 0x79a052], style: 'beech', fruit: FR('ball', 0xb9b848, .068, 16, { long: 1.5 }) },
  peach: { h: 2.7, w: 2.6, d: .14, bare: .26, form: 'spread', bark: B(0x74503e), leaf: [0x5e8a38, 0x7ba648, 0xa4c25c], style: 'hickory', fruit: FR('ball', 0xec9a6a, .07, 17) },
  tupelo: { h: 3.9, w: 2.5, d: .19, bare: .3, form: 'airy', bark: B(0x5e5850, 'plated'), leaf: [0x457037, 0x7a8f3a, 0xb8703a], style: 'beech', fruit: FR('pair', 0x2c3560, .034, 14) },
  coffee: { h: 4.0, w: 2.7, d: .21, bare: .36, form: 'airy', bark: B(0x7c7468, 'shaggy'), leaf: [0x5c8844, 0x77a254, 0x9cbd6c], style: 'hickory', fruit: FR('pod', 0x5a3524, .1, 17) },
  almond: { h: 2.7, w: 2.4, d: .15, bare: .34, form: 'vase', bark: B(0x5a4a42, 'plated'), leaf: [0x648542, 0x82a152, 0xa8ba6a], style: 'hickory', fruit: FR('ball', 0xa8a878, .046, 18, { long: 1.5 }) },
  pecan: { h: 4.7, w: 3.3, d: .26, bare: .36, form: 'vase', bark: B(0x857a6c, 'shaggy'), leaf: [0x577c34, 0x72973e, 0x99b150], style: 'hickory', fruit: FR('ball', 0x7a5630, .042, 18, { long: 1.9 }) },
  pistachio: { h: 2.8, w: 2.9, d: .18, bare: .3, form: 'spread', bark: B(0x8c8478, 'plated'), leaf: [0x5d7f48, 0x78985a, 0x9cb274], style: 'cottonwood', fruit: FR('berries', 0xd8a088, .034, 15, { k: 7 }) },
};
/** The willow: a short, broad crown and strings of narrow leaves down to near the ground. */
function curtain(p, r, c, rad, y0, y1, pal, n, i) { for (let k = 0; k < n; k++) { const a = r() * TAU, x = c.x + Math.cos(a) * rad, z = c.z + Math.sin(a) * rad, top = y0 + (r() - .5) * .2, bot = y1 + r() * .5, L = 4, pts = Array.from({ length: L + 1 }, (_, j) => { const t = j / L; return v(x + Math.cos(a) * .24 * Math.sin(t * 2), top + (bot - top) * t, z + Math.sin(a) * .24 * Math.sin(t * 2)); }), t2 = mix(pal[0], pal[2], r()); for (let j = 0; j < L; j++) { blade(p, `s${i}-${k}-${j}`, pts[j], sum(pts[j + 1], v(Math.cos(a + 1.4) * .05, -.06, Math.sin(a + 1.4) * .05)), .055 - j * .007, shade(t2, 1.1 - j * .07)); } } }
function willow(p, o = {}) {
  const pal = o.pal ?? [0x7a8c48, 0x94a656, 0xb4c070], bark = o.bark ?? B(0x7a6a52, 'shaggy'), r = rng(p.seed); shoot(p, 'leader', [[0, 0, 0, .27], [.03, .3, 0, .21], [.07, 1.3, -.03, .17], [.02, 2.5, .03, .08], [0, 3.3, 0, .03]], bark, { sides: 8, ground: true }); roots(p, bark, .27);
  const lobes = [[0, 3.35, 0, .85, .5], ...Array.from({ length: 6 }, (_, i) => { const a = i * TAU / 6 + .3; return [Math.cos(a) * 1.05, 2.85 + (i % 2) * .22, Math.sin(a) * 1.05, .66, .42]; })];
  lobes.forEach(([x, y, z, a, b], i) => { shoot(p, `limb${i}`, [[.05, 1.3 + (i % 3) * .2, 0, .1], [x * .5, y * .84, z * .5, .06], [x, y, z, .02]], bark); cluster(p, `crown${i}`, v(x, y, z), [a, b, a], pal, .3 + r() * .5, { angle: i, style: 'pine' }); curtain(p, r, v(x, y, z), a * .82, y - .05, .55 + r() * .35, pal, i ? 11 : 5, i); }); o.extra?.(p, r);
}
/** A patch of trunk where bark has been taken: pale wood under a curled edge. */
const barked = (y0, y1, q, wood = 0xd9b884) => (p) => { shoot(p, 'bare-wood', [[.005, y0, -.0, q * .98], [.01, y0 + .06, 0, q * 1.05], [.02, y1 - .06, 0, q * 1.03], [.02, y1, 0, q * .96]], B(wood, 'smooth'), { sides: 8 }); for (const a of [.4, 2.2, 4.1]) blade(p, `curl${a}`, polar(a, q * 1.02, y1), polar(a, q * 1.7, y1 - .2), .05, shade(wood, .72)); };
/** Conifers: tiers of boughs up a straight bole. */
function conifer(p, { h, w, d = .18, tiers = 7, bare = .22, pal, bark, tip = .45, droop = 0, col }) {
  const r = rng(p.seed); shoot(p, 'leader', [[0, 0, 0, d], [.01, .3, 0, d * .82], [.02, h * .5, 0, d * .5], [.02, h * .95, 0, .015]], bark, { sides: 8, ground: true }); roots(p, bark, d); const keep = [...colors.pine]; colors.pine.splice(0, 3, ...pal);
  const paints = []; for (let i = 0; i < tiers; i++) { const t = i / (tiers - 1), y = h * (bare + (1 - bare - .1) * t), R = (col ? w / 2 * (1 - t * .55) * (i ? 1 : .8) : w / 2 * (1 - t * .86)), n = i < tiers - 2 ? 4 : 3; for (let k = 0; k < n; k++) { const a = i * 1.1 + k * TAU / n + r() * .4, c = polar(a, R * .4, y + (r() - .5) * .1); bough(p, `tier${i}-${k}`, c, R * (.6 + r() * .12), h / tiers * (col ? 1.6 : 1.15), .2 + t * .5 + r() * .2, a); if (droop) for (let j = 0; j < 2; j++) { const q = polar(a + (j - .5) * .7, R * .92, y + .02); blade(p, `cone${i}-${k}-${j}`, q, sum(q, v(0, -.17, 0)), .032, 0x8a5c36); } } bough(p, `core${i}`, v(.02, y + h / tiers * .3, 0), R * .5, h / tiers * 1.2, .4 + t * .4, i); }
  bough(p, 'spire', v(.02, h - tip * (col ? 1.3 : 1), 0), col ? w * .2 : .15, tip * (col ? 1.7 : 1), .9, .3); for (const b of p.blocks) paints.push(b); colors.pine.splice(0, 3, ...keep); return [r, paints];
}
/** Bakes the palette in: leafPaint reads it when painting, after the swap above is undone. */
const own = (p, pal, style) => { for (const b of p.blocks) if (/^(tier|core|spire)/.test(b.name)) b.paint = leafPaint(`${p.seed}:${b.name}`, pal, .3 + rng(b.name)() * .5, style, 2); };
const con = (o) => (p) => { conifer(p, o); own(p, o.pal, 'pine'); if (o.berries) { const r = rng(`${p.seed}b`); for (let i = 0; i < 34; i++) { const t = r(), y = o.h * (.2 + t * .6), a = r() * TAU; berry(p, `jb${i}`, polar(a, o.w / 2 * (1 - t * .5) * .82, y), .032, i % 3 ? 0x4a5a86 : 0x7f9a5a); } } };
const JUNIPER = { h: 3.0, w: 1.5, d: .13, tiers: 6, bare: .1, col: true, pal: [0x4c6e4e, 0x64875c, 0x86a474], bark: B(0x84604a, 'shaggy') };
/** Bare branches forking and forking again. */
export function limbs(p, bark, { from, dir, len, r0, depth, turn = .6, name = 'b', r = rng(`${p.seed}limbs`), n = 2, spiral = 0, bend = .12, up = .3, onTip }) {
  const a = Math.atan2(dir.z, dir.x), at = [[from.x, from.y, from.z, r0]]; let q = from.clone(), d = dir.clone(); for (let i = 1; i <= 3; i++) { d.applyAxisAngle(v(0, 1, 0), spiral + (r() - .5) * bend * 2); d.y += (up - d.y) * .12; d.normalize(); q = sum(q, d, len / 3); at.push([q.x, q.y, q.z, r0 * (1 - i * .2)]); } shoot(p, name, at, bark, { sides: depth > 1 ? 6 : 4 }); void a;
  if (depth <= 1) { onTip?.(q, d, name); return; } for (let k = 0; k < n; k++) { const s = (k - (n - 1) / 2) * turn * 2 + (r() - .5) * .3, e = d.clone().applyAxisAngle(v(0, 1, 0), s); e.y += (r() - .35) * .5; limbs(p, bark, { from: q, dir: e.normalize(), len: len * (.66 + r() * .16), r0: r0 * .42, depth: depth - 1, turn, name: `${name}${k}`, r, n, spiral, bend, up, onTip }); }
}
const bareTrunk = (p, bark, h, d, lean = .06) => { shoot(p, 'leader', [[0, 0, 0, d], [.01, .28, .01, d * .8], [lean, h * .5, -.02, d * .6], [lean * 1.6, h * .8, .02, d * .36], [lean, h, 0, d * .07]], bark, { sides: 8, ground: true }); roots(p, bark, d); };
function deadPine(p) { const bark = B(0x75614e, 'dead'), r = rng(p.seed); bareTrunk(p, bark, 4.7, .19, .03); for (let i = 0; i < 26; i++) { const t = i / 25, y = 1.0 + t * 3.4, a = i * 2.4 + r() * .4, L = (1.12 - t * .82) * (r() < .25 ? .4 : 1); shoot(p, `whorl${i}`, [[...polar(a, .04, y), .032 - t * .014], [...polar(a, L * .55, y - .02), .018], [...polar(a + .1, L, y - .16), .005]], bark, { sides: 4 }); if (L > .5) for (const s of [-1, 1]) shoot(p, `twig${i}${s}`, [[...polar(a, L * .55, y - .02), .012], [...polar(a + s * .32, L * .86, y - .12), .004]], bark, { sides: 3 }); if (r() < .3) cluster(p, `brown${i}`, polar(a, L * .8, y - .08), [.13, .05, .13], [0x7a4e2a, 0x94622f, 0xab7a3e], .5, { needles: true, sides: 6 }); } }
/** Sierpinski's triangles for branches: each outline carries a half-size one at its corners. */
function sierpinski(p) { const bark = B(0x6e5846, 'dead'); bareTrunk(p, bark, 4.5, .19, .02); let n = 0; const tri = (o, u, w, s, k) => { const P = [o, sum(o, u, s), sum(sum(o, u, s / 2), w, s * .866)]; for (let i = 0; i < 3; i++) { const a = P[i], b = P[(i + 1) % 3]; shoot(p, `t${n++}`, [[a.x, a.y, a.z, .008 + k * .008], [b.x, b.y, b.z, .006 + k * .007]], bark, { sides: 3 }); } if (k) for (const q of [P[0], P[0].clone().lerp(P[1], .5), P[0].clone().lerp(P[2], .5)]) tri(q, u, w, s / 2, k - 1); }; for (let i = 0; i < 6; i++) { const t = i / 5, a = i * 2.4, u = polar(a, 1, 0), s = 1.3 - t * .75; tri(sum(v(0, 1.05 + t * 2.7, 0), u, .06), u, v(0, 1, 0).multiplyScalar(i % 2 ? 1 : -.8).addScaledVector(polar(a + 1.57, 1, 0), .45).normalize(), s, 2); } }
function spiralTree(p) { const bark = B(0x5b4a3c, 'dead'); bareTrunk(p, bark, 2.9, .2, .08); for (let i = 0; i < 9; i++) { const y = 1.1 + i * .2, a0 = i * 2.4, R = .95 - i * .065, pts = Array.from({ length: 17 }, (_, j) => { const t = j / 16, a = a0 + t * 7.4, q = R * (t < .35 ? t / .35 : 1 - (t - .35) * 1.35); const c = polar(a0 + .7, R * .55 * Math.min(1, t * 2.2), 0); return [c.x + Math.cos(a) * q * .5, y + t * .55 + Math.sin(t * 3) * .1, c.z + Math.sin(a) * q * .5, .055 * (1 - t * .86)]; }); pts[0] = [.05, y - .1, 0, .06]; shoot(p, `curl${i}`, pts, bark, { sides: 5 }); } }
function brokenTree(p) { const bark = barks.dead, r = rng(p.seed); shoot(p, 'leader', [[0, 0, 0, .23], [.02, .3, 0, .18], [.08, 1.2, -.03, .14], [.04, 2.0, .02, .11], [.02, 2.3, .02, .09]], bark, { sides: 7, ground: true }); roots(p, bark, .23); for (let i = 0; i < 5; i++) { const a = i * 1.3; blade(p, `splinter${i}`, sum(polar(a, .05, 2.2), v(.02, 0, 0)), sum(polar(a, .08, 2.5 + r() * .22), v(.02, 0, 0)), .035, 0xb9966c); } for (const [i, a, y, L] of [[0, .4, 1.3, .34], [1, 2.6, 1.62, .42], [2, 4.4, 1.05, .22], [3, 5.6, 1.86, .3]]) { shoot(p, `stub${i}`, [[...polar(a, .06, y), .06], [...polar(a, L, y + .14), .042]], bark); blade(p, `break${i}`, polar(a, L - .02, y + .14), polar(a, L + .12, y + .2), .03, 0xb9966c); } for (let i = 0; i < 4; i++) { const a = 1 + i * 1.7, c = polar(a, .5, .035); shoot(p, `fallen${i}`, [[c.x - .2, .035, c.z - .1, .03], [c.x + .05, .04, c.z + .03, .026], [c.x + .26, .035, c.z + .16, .01]], bark, { sides: 5 }); } }

const treeIds = Object.entries(SPECIES).flatMap(([k, o]) => { const make = (fruitless) => (p) => tree(p, { ...o, fruitless, ...(fruitless && { flower: null, extra: o.fruit ? undefined : barked(.55, 1.05, .15) }) }); return [plant(`t_tree_${k}`, make(false)), plant(`t_tree_${k}_harvested`, make(true), `t_tree_${k}`)]; });
/** A tree of vegetation.js again, under its own seed, with parts left out or added. */
const again = (id, { drop, add: more, then } = {}) => (p) => { const own2 = p.id; p.id = id; TREES.find((t) => t.id === id).build(p); p.id = own2; if (drop) p.blocks = p.blocks.filter((b) => !drop.test(b.name)); more?.(p); then?.(p); };
const scar = (y, a, d) => (p) => { blade(p, 'scar', sum(polar(a, d, y), v(0, .16, 0)), sum(polar(a, d, y), v(0, -.16, 0)), .06, 0xd9b884); };
/** The spigot in a sugar maple with its bucket and lid. */
const spigot = (p) => { const S = B(0xa9b0b2, 'smooth'); shoot(p, 'spile', [[.02, .98, -.17, .018], [.02, .95, -.31, .014], [.02, .91, -.33, .012]], S, { sides: 6 }); shoot(p, 'bucket', [[.02, .5, -.34, .1], [.02, .52, -.34, .115], [.02, .8, -.34, .135], [.02, .82, -.34, .142]], S, { sides: 9 }); shoot(p, 'bucket-lid', [[.02, .825, -.34, .15], [.02, .845, -.34, .145], [.02, .87, -.34, .05]], B(0x8e9699, 'smooth'), { sides: 9 }); };

export const TREE_GAPS = [
  ...treeIds,
  plant('t_tree_willow', willow), plant('t_tree_willow_harvested', (p) => willow(p, { extra: barked(.5, 1.1, .2) }), 't_tree_willow'),
  plant('t_tree_juniper', con({ ...JUNIPER, berries: true })), plant('t_tree_juniper_harvested', con(JUNIPER), 't_tree_juniper'),
  plant('t_tree_spruce', con({ h: 4.8, w: 2.1, tiers: 9, bare: .13, droop: 1, pal: [0x274a3c, 0x376149, 0x527c5c], bark: B(0x6e5546, 'plated') })),
  plant('t_tree_deadpine', deadPine), plant('t_tree_deadpine_warped', sierpinski), plant('t_tree_dead_warped', spiralTree), plant('t_tree_very_dead', brokenTree),
  plant('t_tree_harvested', again('t_tree', { drop: /^fruit/ })), plant('t_tree_hickory_harvested', again('t_tree_hickory', { drop: /^fruit/ })), plant('t_tree_beech_harvested', again('t_tree_beech', { drop: /^fruit/ })), plant('t_tree_cottonwood_harvested', again('t_tree_cottonwood', { drop: /^fruit/ })),
  plant('t_tree_blackjack_harvested', again('t_tree_blackjack', { add: scar(.8, 4.7, .19) })), plant('t_tree_birch_harvested', again('t_tree_birch', { add: barked(.5, 1.15, .1, 0xc98d5a) })),
  plant('t_tree_pine_harvested', again('t_tree_pine', { drop: /^(tier|whorl)-[01]/ })), plant('t_tree_maple_tapped', again('t_tree_maple', { add: spigot })), plant('t_tree_abstract', again('t_tree')),
];
void fern; void fit; void shell; void stem;
