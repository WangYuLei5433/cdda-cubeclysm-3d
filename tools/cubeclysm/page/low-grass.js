// Grass, moss and ferns. A tile of grass keeps its slab and ground picture; what stands on it is a
// scatter of tufts, each one triangle seen from both sides, uneven in size and distance.
import { GOLD, TAU, UP, blades, frond, polar, rng, shade, tone, tones, sum, v } from './foliage-low.js';
import { plant } from './low-shrubs.js';
import { PICTURE } from './terrain-ground.js';
import { tileOf } from './terrain-paint.js';

const SRC = 'tools/cubeclysm/page/low-grass.js', S = .05;

/** Places on a tile that join over its edges: no two closer than the tile next door allows. */
function scatter(r, n) { const pts = []; for (let i = 0; i < n; i++) { let best = null, far = -1; for (let k = 0; k < 14; k++) { const q = [r() - .5, r() - .5], d = Math.min(...pts.map(([x, z]) => { const a = Math.abs(x - q[0]), b = Math.abs(z - q[1]); return Math.hypot(Math.min(a, 1 - a), Math.min(b, 1 - b)); }), 9); if (d > far) { far = d; best = q; } } pts.push(best); } return pts; }

/** `n` tufts, `h` high: some low and broad, some tall and thin; pictures: how many different ones. */
export const meadow = (h, { n = 18, wide = .3, pictures = 5, look, lean = .16, low = .5, dense = 1, glow, one }) => (L) => {
  const r = L.r, W = wide * (h > 1 ? 1.5 : 1), px = h > 1 ? 72 : 96, pic = Array.from({ length: pictures }, (_, i) => { const k = low + (1 - low) * ((i * .618) % 1), q = L.pic(`tuft${i}`, W * px * (1.15 - k * .25), h * k * px, blades(`${L.seed}${i}`, { ...look, n: Math.round((look.n ?? 12) * dense * (.85 + (i % 3) * .15)), heads: i % 2 ? look.heads : 0 })); return Object.assign(q, { m: [W * (1.15 - k * .25), h * k] }); });
  const draw = () => scatter(r, n).forEach(([x, z], i) => { const q = pic[i % pictures], k = .88 + r() * .24, a = one === undefined ? r() * TAU : one + (r() - .5) * .5; L.tuft(v(x * .96, S - .004, z * .96), a, q.m[0] * k, q.m[1] * k, q, { flip: r() < .5, lean: one === undefined ? (r() - .5) * 2 * lean : lean, normal: sum(UP, polar(a + 1.57, 1), .12).normalize() }); });
  if (glow) L.glows(draw); else L.both(draw);
};
export const field = (id, top, edge, build) => plant(id, (L, p) => { tileOf(top, edge)(p); build(L); }, { source: SRC });

const TURF = [0x3a5a2a, 0x567d3b, 0x81a656], T = PICTURE, DIRT = 0x5a4a2e;
/** Fronds in two rings, the outer ones arching to the ground, and a few still rolled up. */
export function fern(L, { n = 9, inner = 5, len = .46, h = .42, wide = .17, pal = [0x2f5e2c, 0x4f8a3a, 0x93c25a], origin = v(0, 0, 0), fine = true, curls = 3, picked } = {}) {
  const r = L.r, px = 96, P = [0, 1, 2].map((i) => L.pic(`frond${i}`, wide * px * 1.25, len * px * 1.25, frond(pal, { gap: fine ? 4 : 3, fine: false, wide: 4, k: .3 + i * .2, fan: .5 }, `${L.seed}${i}`)));
  L.both(() => { for (let i = 0; i < n + inner; i++) {
    const in_ = i >= n, a = (in_ ? i * GOLD : i * TAU / n) + (r() - .5) * .4, R = len * (in_ ? .55 : 1) * (.85 + r() * .25), H = h * (in_ ? 1.02 : .72) * (.85 + r() * .2), at = (t) => sum(sum(origin, polar(a, R * t ** 1.1 + .01)), UP, H * Math.sin(t * (in_ ? 1.9 : 2.5)));
    L.strip([0, .3, .62, 1].map(at), wide * (.85 + r() * .3), P[(in_ ? 2 : i % 2)], { side: polar(a + Math.PI / 2, 1).multiplyScalar(-1), normal: sum(UP, polar(a, 1), .25).normalize() });
  } });
  if (picked) return; const C = L.pic('curl', 10, 24, (g) => { const c = shade(pal[2], .95); for (let y = 8; y < g.h; y++) g.dot(4, y, shade(c, .6 + .4 * (1 - y / g.h))); for (let t = 0; t < 9; t += .2) g.dot(5 + Math.cos(t + 3.1) * (4 - t * .36), 5 + Math.sin(t + 3.1) * (4 - t * .36), shade(c, 1.1 - t * .05)); });
  for (let i = 0; i < curls; i++) { const c = sum(origin, polar(i * GOLD, .03)), a = r() * TAU; L.both(() => L.card(c, polar(a, 1), UP, .09, .2 + r() * .06, C, { foot: true, normal: () => UP })); }
}

/** New growth on an older tile: its ground stays, its crossed sprites (and what `drop` names) go. */
const over = (id, build, drop = /^c\d+[ab]$/) => plant(id, (L, p) => { p.blocks = p.blocks.filter((b) => !drop.test(b.name)); build(L); }, { source: SRC, over: true });
/** Cushions of moss on a mossy tile: low domes with a ragged rim, tiny stalks on the larger ones. */
const cushions = (hex, n = 9) => (L) => {
  const P = [0, 1, 2].map((k) => L.pic(`moss${k}`, 26, 26, (g) => { const r = rng(`${L.seed}${k}`), pal = tones(shade(hex, .95 + k * .1)); for (let j = 0; j < 26; j++) for (let i = 0; i < 26; i++) { const x = i - 12.5, y = j - 12.5, d = Math.hypot(x, y) / 13, a = Math.atan2(y, x); if (d > .78 + .1 * Math.sin(a * 5 + k) + .08 * Math.sin(a * 9) + (r() - .5) * .12) continue; g.dot(i, j, tone(pal, .85 - d * .6 + (r() - .5) * .5)); } }));
  scatter(L.r, n).forEach(([x, z], i) => { const R = [.2, .11, .15][i % 3] * (.85 + L.r() * .3), h = .022 + R * .22; const m = 1.04 - R * 2; L.cone(v(x * m, S + h, z * m), UP, R, -(h + .004) / R, P[i % 3], { sides: 4, turn: L.r() * 3, soft: .75 }); });
};
const CYBER = [0x0a4430, 0x187c56, 0x6cc49e], ALIEN = [0x7a2c30, 0xb8504a, 0xf0a48e], DARKRED = [0x4e1418, 0x982a2c, 0xd8685a], BLACKRED = [0x2a0c10, 0x64161c, 0xa84044], GOLDEN = [0x9a7420, 0xdcae38, 0xfff0a0], STRAW = [0x66633a, 0x9a8c54, 0xc6b680], NIGHT = [0x14141c, 0x3a3a48, 0xb4b8cc];
const long = (h, look, more) => meadow(h, { wide: .5, look: { n: 22, minH: .4, foot: .2, ...look }, low: .62, ...more }), high = (h, look, more) => meadow(h, { wide: .42, look: { n: 15, minH: .45, stiff: .7, foot: .3, ...look }, low: .55, lean: .08, ...more });
const cyber = { glow: true, n: 30 }, frondy = { fluff: true, wide: 2, n: 11 };
/** The roots of the tree that traps, lying half out of the ground. */
const trapRoots = (L) => { const B = L.bark(0x5c3c40, { ring: 5 }), edge = (x) => Math.max(-.48, Math.min(.48, x)); for (let i = 0; i < 9; i++) { const a = i * GOLD, x = (L.r() - .5) * .5, z = (L.r() - .5) * .5, R = .3 + L.r() * .2; L.tube([0, 1, 2, 3, 4, 5].map((k) => { const s = (k / 2.5 - 1) * R, w = Math.sin(k * 1.4 + i) * .07; return [edge(x + Math.cos(a) * s - Math.sin(a) * w), S + .015 + .045 * Math.max(0, Math.sin(k * 1.9 + i)), edge(z + Math.sin(a) * s + Math.cos(a) * w), .042 * (1 - k * .14)]; }), B); } };
/** Loose wires winding up through the tallest cybergrass. */
const wires = (L) => { for (let i = 0; i < 7; i++) { const a = i * GOLD, B = L.bark([0x34383c, 0xb06a38, 0x3a5a48][i % 3]); L.tube([0, 1, 2, 3, 4, 5].map((k) => { const t = k / 5; return [Math.cos(a + t * 3) * (.34 + .1 * Math.sin(k * 2 + i)), .04 + t * 1.92, Math.sin(a + t * 3) * (.34 + .1 * Math.cos(k * 2 + i)), .013]; }), B); } };

export const LOW_GRASS = [
  field('t_grass', T.grass, DIRT, meadow(.17, { n: 26, wide: .3, pictures: 6, look: { n: 19, pal: TURF, minH: .35, foot: .3 }, low: .5, lean: .22 })),
  field('t_grass_long', T.grass, DIRT, meadow(.44, { wide: .5, look: { n: 24, pal: TURF, minH: .4, heads: 0xc8c07a, foot: .2 }, low: .62 })),
  field('t_grass_tall', T.grass, DIRT, meadow(1.68, { wide: .42, look: { n: 17, pal: TURF, minH: .45, heads: 0xc8c07a, stiff: .7, foot: .3 }, low: .55, lean: .08 })),
  plant('t_fern', (L) => fern(L), { source: SRC }), plant('t_fern_harvested', (L) => fern(L, { n: 5, inner: 0, picked: true, h: .3 }), { source: SRC, seed: 't_fern' }),
  over('t_grass_dead', long(.36, { pal: STRAW, heads: 0xc2ad74, n: 26, minH: .3, foot: .3 }, { n: 24, wide: .44, pictures: 6, lean: .34, low: .45 })),
  over('t_grass_white', (L) => { L.both(() => L.quad([[-.5, .5], [.5, .5], [.5, -.5], [-.5, -.5]].map(([x, z]) => v(x, S + .005, z)), L.pic('paint', 96, 96, (g) => { const r = rng('paint'); for (let i = 0; i < 1900; i++) { const x = r() * 96, y = r() * 96, n = 2 + r() * 4, c = shade(0xe6eae0, .84 + r() * .2); for (let k = 0; k < n; k++) g.dot((x + k * .4) % 96, (y + k) % 96, c); } }))); meadow(.17, { n: 16, wide: .34, look: { n: 17, pal: [0x5a7e46, 0xd4dacb, 0xffffff], minH: .45 } })(L); }),
  over('t_grass_grazed', meadow(.085, { wide: .24, look: { n: 13, pal: TURF, minH: .5, stiff: .8, foot: .6 } })),
  over('t_grass_alien', long(.42, { pal: [0x6e1a1c, 0xc03436, 0xff9a80], wide: 3, saw: true, n: 12 })),
  over('t_string_grass_alien', long(.44, { pal: [0x86260e, 0xd8501e, 0xffb070], fluff: true, n: 11, stiff: .8 }, { one: .35, lean: .38 })),
  over('t_alien_meadow_grass', meadow(.27, { wide: .42, look: { n: 11, pal: ALIEN, wide: 4, minH: .5 } })),
  ...['t_alien_meadow_grass_long', 't_alien_meadow_tree_trap_roots_long_grass'].map((id, i) => over(id, (L) => { long(.84, { pal: DARKRED, ...frondy })(L); if (i) trapRoots(L); }, /^(c\d+[ab]|root\d+)$/)),
  ...['t_alien_meadow_grass_tall', 't_alien_meadow_tree_trap_roots_tall_grass'].map((id, i) => over(id, (L) => { high(1.75, { pal: BLACKRED, ...frondy, n: 12 })(L); if (i) trapRoots(L); }, /^(c\d+[ab]|root\d+)$/)),
  over('t_highland_holy_grass', meadow(.34, { wide: .5, look: { n: 32, pal: GOLDEN, minH: .4 }, lean: .3 })),
  over('t_highland_holy_grass_tall', high(1.72, { pal: GOLDEN, n: 19, heads: 0xf8e08a })),
  ...['t_nl_grass', 't_nl_metal_floor_grass'].map((id) => over(id, meadow(.21, { look: { n: 12, pal: CYBER, minH: .45 }, ...cyber }))),
  ...['t_nl_grass_long', 't_nl_metal_floor_grass_long'].map((id) => over(id, long(.46, { pal: CYBER }, cyber))),
  ...['t_nl_grass_tall', 't_nl_metal_floor_grass_tall'].map((id) => over(id, high(1.75, { pal: CYBER }, { glow: true, n: 22 }))),
  over('t_nl_grass_very_tall', (L) => { high(1.96, { pal: CYBER, n: 18 }, { glow: true, n: 22 })(L); wires(L); }, /^(c\d+[ab]|wire\d+)$/),
  over('t_nl_metal_floor_overgrown', meadow(.13, { n: 10, wide: .22, look: { n: 9, pal: CYBER, minH: .4 }, glow: true })),
  over('t_vitrified_grass', long(.36, { pal: NIGHT, stiff: .85 })),
  over('t_moss', cushions(0x86ac44)), over('t_moss_underground', cushions(0x6c8e38)), over('t_radiosphere_moss', cushions(0x4a9cb0)),
];
