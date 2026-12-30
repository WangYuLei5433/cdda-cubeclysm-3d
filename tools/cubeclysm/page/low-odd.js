// Woodland tangle, bamboo, and the bushes of other worlds: fungal, wired, woven, plastic, giant ferns.
import { GOLD, TAU, UP, blades, bush, crossed, face, frond, leafAt, leafPic, mix, polar, rng, shade, single, skirtOf, stalk, sum, tone, tones, v } from './foliage-low.js';
import { fern } from './low-grass.js';
import { fruits, plant } from './low-shrubs.js';

const odd = (id, build, more) => plant(id, build, { source: 'tools/cubeclysm/page/low-odd.js', ...more });
/** The skin of fungus sacks and caps. */
const skinPic = (L, name, hex, { w = 14, h = 12, spots, veins } = {}) => L.pic(name, w, h, (g) => { const r = rng(name), P = tones(hex); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) g.dot(i, j, tone(P, .85 - j / h * .7 + (r() - .5) * .3)); if (spots) for (let i = 0; i < 7; i++) g.dot(r() * w, r() * h * .7, spots); if (veins) for (let i = 1; i < w; i += 4) g.line(i, h, i + (r() - .5) * 4, 0, veins); });

// --- the forest floor -------------------------------------------------------------------------------------------------
/** A low bush, a fern, a leafy seedling, fallen leaves and mushrooms; searched, only the plants, thinned. */
const underbrush = (picked) => (L) => {
  bush(L, { h: .5, w: .62, clumps: 4, n: picked ? 4 : 5, size: .3, skirt: 0, foot: .12, thick: .011, pal: [0x35552a, 0x5c8238, 0x9aba5a], leaf: { len: 10, wide: 7, step: 5.5, shoots: 4 } });
  fern(L, { n: 5, inner: 2, len: .3, h: .27, wide: .13, origin: v(-.3, 0, .24), curls: 0, picked: true });
  const P = leafPic(L, 'dock', .22, .09, 'oval', [0x3c6a2c, 0x669a40, 0xa8ca66]); for (let i = 0; i < (picked ? 4 : 7); i++) leafAt(L, v(.3, .01, .27), i * GOLD, .2 - i * .012, .085, P[i % 3], { up: .07, end: .02 + i * .018 });
  skirtOf(L, .42, 8);
  const litter = L.pic('litter', 24, 24, (g) => { const r = rng('litter'); for (let i = 0; i < 9; i++) { const x = r() * 24, y = r() * 24; g.leaf(x, y, r() * TAU, 6, 4, 'oval', [[0x6a4422, 0x94643a, 0xc09058], [0x7a5a24, 0xa88034, 0xd4b05a]][i % 2], .3 + r() * .5); } });
  for (let i = 0; i < 5; i++) { const c = polar(i * GOLD + 1, .3 + L.r() * .1, .008 + i * .001); L.card(c, UP, polar(L.r() * 6, 1), .26, .26, litter); }
  if (picked) return;
  const cap = skinPic(L, 'cap', 0xb8683a, { spots: 0xe8c890 }), foot = L.bark(0xe0d4bc); for (const [x, z, k] of [[.06, .4, 1], [.13, .36, .7], [-.02, .35, .6]]) { L.tube([[x, 0, z, .012 * k], [x, .075 * k, z, .01 * k]], foot, 4); L.drop(v(x, .06 * k, z), UP, [[0, .045 * k], [.022 * k, .038 * k], [.042 * k, 0]], cap, { sides: 6 }); }
};

/** Bamboo: jointed culms, sheathed tips on the young ones, leaves in hands on the tall ones. */
function bamboo(L, { n, h, d, tip = true, leaves = 0, pal = [0x4e7a30, 0x86aa48, 0xc4d880], dead = false, reach = .43, minH = .55 }) {
  const C = L.pic('culm', 6, h > .3 ? 64 : 12, (g) => { const gap = h > 1 ? 9 : 6; for (let j = 0; j < g.h; j++) for (let i = 0; i < 6; i++) { const m = j % gap; g.dot(i, j, m === 0 ? shade(pal[0], .8) : m === 1 ? shade(pal[2], 1.04) : tone(pal, [.75, .85, .6, .45, .25, .5][i] - (j / g.h) * .12)); } });
  const sheath = L.pic('sheath', 8, 12, (g) => { for (let j = 0; j < 12; j++) for (let i = 0; i < 8; i++) g.dot(i, j, (i + j) % 4 === 0 ? 0x9a8450 : mix(tone(pal, .5), 0xc8b880, .3 + j / 12 * .6)); });
  const H = L.pic('hand', 30, 26, (g) => { const r = rng('hand'); for (let i = 0; i < 6; i++) g.leaf(15, 25, (i / 5 - .5) * 2.4, 13 + r() * 9, 4, 'lance', pal, .3 + r() * .5); }), mould = dead && L.pic('mould', 12, 12, (g) => { const r = rng('mould'); for (let i = 0; i < 70; i++) { const a = r() * TAU, q = Math.sqrt(r()) * 5; g.dot(6 + Math.cos(a) * q, 6 + Math.sin(a) * q, shade(0xe8e6e0, .8 + r() * .22)); } });
  for (let i = 0; i < n; i++) {
    const c = polar(i * GOLD, reach * Math.sqrt((i + .4) / n)), y = h * (minH + L.r() * (1 - minH)), a = L.r() * TAU, lean = (dead ? .16 : .05) * y * L.r(), e = sum(c, polar(a, lean), 1).setY(y), q = d * (.8 + L.r() * .35) / 2;
    L.tube([[c.x, 0, c.z, q], [e.x, y, e.z, q * (tip ? .85 : .95)]], C, h > 1 ? 3 : 4);
    if (tip) L.drop(e, v(e.x - c.x, y, e.z - c.z), [[0, q * 1.2], [q * 5, 0]], sheath, { sides: 4 }); else L.cone(e, UP, q, 0, L.pic('cut', 8, 8, face({ rings: [], eye: 0xd8d8a0, er: .95 })), { sides: 4 });
    if (h < .3 && tip) for (const s of [0, 2.2]) leafAt(L, v(c.x, y * .4, c.z), a + s, .07, .028, L.pic('bract', 4, 8, single('lance', pal)), { up: .01, end: .045, segs: 1 });
    for (let k = 0; k < leaves; k++) { const t = .42 + .58 * (k + L.r() * .6) / leaves, b = a + k * GOLD, o = polar(b, 1), m = c.clone().lerp(e, t).setY(y * t); L.both(() => L.card(m, sum(UP, o, .55).normalize(), sum(o, UP, .15), .3, .27, H, { foot: true, flip: k % 2 > 0, normal: () => sum(UP, o, .3).normalize() })); }
    if (dead) for (let k = 0; k < 2; k++) { const t = .15 + L.r() * .75, m = c.clone().lerp(e, t).setY(y * t), o = polar(L.r() * TAU, 1); L.card(sum(m, o, q * 1.2), sum(o, UP, .5).normalize(), UP, .08, .08, mould); }
  }
  if (h > .3 && !dead) skirtOf(L, .4, 5, [0x4a5a2a, 0x7a8a40, 0xa8b060], .12);
}
const DEAD = [0x5a4426, 0x94733e, 0xccb074];

// --- ferns as tall as trees ----------------------------------------------------------------------------------------------
/** Several pale trunks and a crown of scarlet fronds with green ribs; the crown is that of t_treetop_giant_fern. */
function megaFern(L) {
  const pal = [0x7a1a1c, 0xc43a34, 0xf07a58], B = L.bark(0xe0cda6, { ring: 5 }), P = [0, 1, 2].map((i) => L.pic(`frond${i}`, 40, 96, frond(pal, { gap: 5, wide: 6, k: .3 + i * .18, fan: .45, rib: 0x7a9a3e }, `mega${i}`)));
  for (let s = 0; s < 4; s++) {
    const a = s * TAU / 3 + .5, main = s === 3, b = polar(a, main ? 0 : .2), H = main ? 3.7 : 2.7 + s * .3, e = polar(a, main ? .05 : .62, H); L.tube([[b.x, 0, b.z, .13], [b.x * 1.2, H * .4, b.z * 1.2, .09], [(b.x + e.x) / 2, H * .75, (b.z + e.z) / 2, .075], [e.x, H, e.z, .05]], B, 5);
    const n = main ? 12 : 8; L.both(() => { for (let i = 0; i < n; i++) { const inner = i >= n * .65, f = i * GOLD + s, R = (inner ? .75 : 1.25) * (.85 + L.r() * .3), at = (t) => sum(sum(e, polar(f, R * t)), UP, (inner ? 1.0 : .62) * R * Math.sin(t * 1.9) - .75 * R * t * t); L.strip([0, .35, .7, 1].map(at), R * .48, P[inner ? 2 : i % 2], { side: polar(f + Math.PI / 2, 1).multiplyScalar(-1), normal: sum(UP, polar(f, 1), .35).normalize() }); } });
  }
  skirtOf(L, .4, 5);
}

// --- triffid and other worlds -----------------------------------------------------------------------------------------------
/** Thin branches with a hand of thick, large leaves at every joint. */
function triffidLeaves(L) {
  const pal = [0x2a6430, 0x46964a, 0x92d07a], P = leafPic(L, 'big', .36, .2, 'oval', pal, { veins: true });
  for (let s = 0; s < 8; s++) { const a = s * GOLD, h = 1.7 - s * .13, at = stalk(L, polar(a, .07), h, { hex: 0x6f7a3a, thick: .017, bend: .12 + s * .03, a, segs: 2 }), m = 5; for (let j = 0; j < m; j++) { const t = .32 + .68 * j / (m - 1), k = 1.05 - t * .25; leafAt(L, at(t), a + j * GOLD, .34 * k, .19 * k, P[Math.min(2, Math.floor(at(t).y * 1.7))], { up: .05, end: -.06 + t * .1, segs: 2 }); } }
}
/** Drooping branches without a leaf, hung with fleshy grey sacks. */
function fungal(L) {
  const B = L.bark(0xb4b0a8, { ring: 4 }), S = [0xe2ddd6, 0xc4beb8].map((h, i) => skinPic(L, `sack${i}`, h, { veins: shade(h, .72), spots: 0xe0dcd8 }));
  for (let i = 0; i < 9; i++) { const a = i * GOLD, R = .2 + .26 * Math.sqrt(i / 9), H = .85 * (1 - i * .035), at = (t) => sum(polar(a + t * .3, .03 + R * t), UP, H * Math.sin(t * 2.25)); L.tube([0, .3, .65, 1].map((t) => [...at(t), .022 * (1 - t * .65)]), B); for (const [t, k] of [[1, 1], [.72, .75]].slice(0, 1 + i % 2)) { const q = at(t), g = .062 * k * (.85 + L.r() * .35); L.drop(q, v(0, -1, 0), [[-g * .2, g * .25], [g * .5, g * .9], [g * 1.3, g], [g * 2, 0]], S[i % 2], { sides: 5, turn: i }); } }
  const felt = L.pic('felt', 20, 14, blades('felt', { n: 12, pal: [0x7a7672, 0xa8a4a0, 0xdad6d0], minH: .4 })); L.both(() => { for (let i = 0; i < 9; i++) L.tuft(polar(i * GOLD, .12 + i * .025), i * 1.9, .17, .1, felt, { normal: UP }); });
}
/** Leaves woven to a hollow ball, holes bitten through it, shining faintly from within. */
function woven(L) {
  const pal = [0x144a54, 0x24808a, 0x6cc4c4], c = v(0, .5, 0), R = .46;
  const W = L.pic('weave', 132, 66, (g) => { const r = rng('weave'); for (let pass = 0; pass < 2; pass++) for (let j = -1; j < 8; j++) for (let i = -1; i < 14; i++) { if ((i + j + pass) % 2) continue; g.leaf(i * 11 + (pass ? 0 : 13), j * 10 + 12, pass ? 1.05 : -1.05, 17, 7, 'lance', pal, .3 + r() * .5); } });
  const whole = W.draw, holes = [[20, 22, 8], [58, 38, 10], [96, 18, 7], [118, 44, 8], [80, 52, 5]]; W.draw = (g) => whole({ ...g, leaf: (...a) => leafThrough(g, (x, y) => holes.every(([p, q, d]) => Math.hypot(x - p, y - q) > d + 1.6 * Math.sin(Math.atan2(y - q, x - p) * 5)), ...a) });
  const ball = [[-R, .08], [-R * .7, R * .72], [0, R], [R * .7, R * .72], [R, 0]]; L.both(() => L.drop(c, UP, ball, W, { sides: 9 }));
  const I = L.pic('inside', 8, 8, (g) => { for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) g.dot(i, j, shade(0x1c7c80, .62 + ((i * 5 + j * 3) % 7) * .05)); }); L.glows(() => L.drop(c, UP, ball.map(([y, q]) => [y * .72, q * .72]), I, { sides: 6 }));
  const P = leafPic(L, 'loose', .2, .075, 'lance', pal); for (let i = 0; i < 26; i++) { const y = -.75 + 1.7 * (i + .5) / 26, a = i * GOLD, s = Math.sqrt(Math.max(0, 1 - y * y)), o = v(Math.cos(a) * s, y, Math.sin(a) * s), q = sum(c, o, R * .97); leafAt(L, q, a + 1.1, .17, .07, P[i % 3], { up: .02, end: (y > 0 ? -.03 : .06), segs: 1 }); }
  for (let i = 0; i < 4; i++) L.tube([[...polar(i * 1.57, .1).toArray(), .02], [...polar(i * 1.57 + .5, .16, .16).toArray(), .012]], L.bark(0x2a4a4c));
}
/** A leaf with its ribs, drawn only where keep(x, y). */
const leafThrough = (g, keep, bx, by, a, len, wide, shape, pal, k) => { const dx = Math.sin(a), dy = -Math.cos(a); for (let j = Math.floor(by - len); j <= by + len; j++) for (let i = Math.floor(bx - len); i <= bx + len; i++) { const u = i + .5 - bx, q = j + .5 - by, t = (u * dx + q * dy) / len, s = u * -dy + q * dx; if (t < 0 || t > 1 || !keep(i, j)) continue; const half = wide / 2 * Math.sin(Math.PI * t ** .7); if (Math.abs(s) > half) continue; g.dot(i, j, Math.abs(s) < .5 ? tone(pal, k + .4) : shade(tone(pal, s < 0 ? k + .12 : k - .1), Math.abs(s) > half - 1 ? .7 : 1)); } };

/** Branches that split into hair-fine tendrils, bulbs at their ends holding yellow leaves to the sun. */
function floaty(L) {
  const B = L.bark(0x9a8a4a), P = [0, 1].map((k) => L.pic(`spray${k}`, 48, 44, (g) => { const r = rng(`spray${k}`), ends = []; const grow = (x, y, a, l, d) => { const X = x + Math.sin(a) * l, Y = y - Math.cos(a) * l; g.line(x, y, X, Y, d > 1 ? 0x8a7c40 : 0xb4a860); if (d === 0) { ends.push([X, Y]); return; } for (const s of [-1, 1]) grow(X, Y, a * .85 + s * (.28 + r() * .2), l * .78, d - 1); }; grow(24, 43, 0, 11.5, 3); for (const [x, y] of ends) { for (const s of [-.9, 0, .9]) g.leaf(x, y, s, 7, 4, 'oval', [0xb8901c, 0xeec838, 0xfff08a], .35 + r() * .5); g.ball(x, y, 1.8, tones(0xd8e4c0)); } }));
  for (let i = 0; i < 9; i++) { const a = i * GOLD, R = .12 + .36 * Math.sqrt(i / 9), H = .78 + L.r() * .2 - i * .025, e = polar(a, R, H), m = polar(a, R * .4, H * .5); L.tube([[0, 0, 0, .014], [m.x, m.y, m.z, .009], [e.x, e.y, e.z, .005]], B); const u = sum(UP, polar(a, 1), .45).normalize(); crossed(L, sum(e, u, -.03), u, .44, .4, P[i % 2], { turn: i, up: .8 }); }
  skirtOf(L, .2, 4, [0x6a3a30, 0x9a5a48, 0xc88a70]);
}
/** Copper wire and steel pipe in a tangle, blue moss all over it. */
function wireBush(L) {
  const C = [L.bark(0xb8693a, { ring: 3 }), L.bark(0xd08448), L.bark(0x3a4a8a)], S = L.bark(0x8f979c, { ring: 9 });
  for (let i = 0; i < 9; i++) { const u = polar(i * GOLD, 1), n = sum(UP, u, .5 + (i % 3) * .7).normalize(), a = n.clone().cross(polar(i * GOLD + 1.2, 1)).normalize(), b = n.clone().cross(a), R = .34 + (i % 4) * .04, c = v(0, .45 + (i % 3 - 1) * .06, 0); L.tube(Array.from({ length: 9 }, (_, k) => { const t = k * TAU / 8 * .97 + i, w = R * (1 + .12 * Math.sin(t * 3 + i)), q = sum(sum(c, a, Math.cos(t) * w), b, Math.sin(t) * w); return [q.x, Math.max(.015, q.y), q.z, .012]; }), C[i % 3]); }
  for (const [a, b] of [[[-.4, 0, .1], [.3, .8, -.15]], [[.35, 0, .3], [-.2, .72, -.25]], [[.05, 0, -.42], [.1, .85, .3]]]) L.tube([[...a, .026], [...b, .026]], S, 5);
  const M = [0, 1].map((k) => L.pic(`moss${k}`, 28, 28, (g) => { const r = rng(`wm${k}`), P = tones(0x4a9cb0); for (let i = 0; i < 260; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 13 * (.75 + .25 * Math.sin(a * 5 + k)); g.ball(14 + Math.cos(a) * d, 14 + Math.sin(a) * d, 1.2, P.map((c) => shade(c, .7 + r() * .5)), false); } }));
  L.both(() => { for (let i = 0; i < 22; i++) { const y = -.6 + 1.55 * (i + .5) / 22, a = i * GOLD, s = Math.sqrt(1 - y * y), o = v(Math.cos(a) * s, y, Math.sin(a) * s), z = .2 + L.r() * .13; L.card(sum(v(0, .44, 0), v(o.x, o.y * .95, o.z), .36), sum(o, UP, .3).normalize(), Math.abs(o.y) > .8 ? v(1, 0, 0) : UP, z, z, M[i % 2], { normal: () => sum(o, UP, .7).normalize() }); } });
}
/** A plastic bush lit like an old tube, copper wires for roots; its berries look real. */
const glowberry = (picked) => (L) => {
  const skin = bush(L, { h: .92, w: .96, clumps: 5, n: 6, size: .42, shine: true, light: [.62, .85, .62], grass: false, pal: [0x127044, 0x22a864, 0x90eeb8], bark: 0x2f7a50, leaf: { len: 12, wide: 8, shape: 'spoon', step: 6.5, shoots: 4, set: 'pair' } });
  for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + .3, R = .3 + L.r() * .14; L.tube([[Math.cos(a) * .03, .1, Math.sin(a) * .03, .012], [Math.cos(a + .5) * R * .5, .035, Math.sin(a + .5) * R * .5, .011], [Math.cos(a + .1) * R * .8, .05, Math.sin(a + .1) * R * .8, .009], [Math.cos(a + .5) * R, .008, Math.sin(a + .5) * R, .007]], L.bark(0xc87840, { ring: 3 })); }
  fruits(L, [{ kind: 'pome', hex: 0xe8443c, n: 9, R: .042, lo: 0, hi: .85, off: 1.02 }], picked, skin);
};

export const LOW_ODD = [
  odd('t_underbrush', underbrush(false)), odd('t_underbrush_harvested', underbrush(true), { seed: 't_underbrush' }),
  odd('t_bamboo', (L) => bamboo(L, { n: 16, h: .15, d: .036 })), odd('t_bamboo_harvested', (L) => bamboo(L, { n: 16, h: .1, d: .036, tip: false }), { seed: 't_bamboo' }),
  odd('t_bamboo_long', (L) => bamboo(L, { n: 17, h: .4, d: .034 })), odd('t_bamboo_tall', (L) => bamboo(L, { n: 13, h: 1.9, d: .036, leaves: 5, minH: .75 })),
  odd('t_bamboo_dead', (L) => bamboo(L, { n: 15, h: 1.05, d: .032, pal: DEAD, dead: true, leaves: 1 })),
  odd('t_mega_fern', megaFern), odd('t_triffid_leaves', triffidLeaves), odd('t_shrub_fungal', fungal), odd('t_radiosphere_bush', wireBush),
  odd('t_alien_meadow_shrub_1', woven), odd('t_alien_meadow_shrub_3', floaty),
  odd('t_nl_shrub_glowberries', glowberry(false)), odd('t_nl_shrub_glowberries_harvested', glowberry(true), { seed: 't_nl_shrub_glowberries' }),
];
