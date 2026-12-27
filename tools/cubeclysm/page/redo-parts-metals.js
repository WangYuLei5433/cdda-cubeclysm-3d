// Loose metal: torn plate offcuts (chunks), crucible buttons (lumps), handfuls of scrap, small precious metal.
import { ALU, BLACK, BRASS, COPPER, DARK, GOLD, LEAD, gr, me, pl, recipes, shade, speckle } from './redo-kit.js';

const T = Math.PI * 2;
/** Grade: [metal colour, paint mark]. Budget steel is rusty and unmarked. */
const GRADE = { budget_steel: [0x8a7e74, null], ch_steel: [0x66727e, 0x2c3a4a], hc_steel: [0x8c98a6, 0x3a68c0], lc_steel: [0xb0b2ac, 0xe0c040], mc_steel: [0x9aa2a6, 0x3aa050], qt_steel: [0x827f98, 0x7a4ab0], steel: [0xa8aeb2, null] };
const rust = (c) => [speckle(`rust${c}`, c, [0x9a5a34, 0x7a4a30, shade(c, 1.2)], .5), { metal: true }];
const rough = (c) => [gr(c)[0], { metal: true }];

/** A torch-cut offcut of thick plate: ragged on two sides, a bolt hole and a cut notch, a sliver beside it. */
const chunk = (c, mark, i, m = me(c)) => (k) => {
  const s = i % 2 ? -1 : 1, w = 4 + i % 3 * 3;
  k.at([0, 0, 0], [0, .3 * s, 0], () => {
    k.plate([[-38 * s, -24], [16 * s, -26], [22 * s, -17], [31 * s, -19], [34 * s, -4], [26 * s, 3], [33 * s, 14 + w], [12 * s, 18], [8 * s, 27], [-14 * s, 22], [-22 * s, 28], [-40 * s, 23]], 0, 15, m, { holes: [Array.from({ length: 10 }, (_, j) => [-20 * s + Math.cos(-j * T / 10) * 7, -4 + Math.sin(-j * T / 10) * 7])] });
    k.box(-27 * s, 14.6, -4, 2.4, .9, 38, me(shade(c, 1.35)), { b: 0 });
    for (const [x, z, a] of [[15, 14, .5], [22, -12, -.4], [6, 20, .2]]) k.at([x * s, 11, z], [.3, a, .3 * s], () => k.box(0, 0, 0, 12, 6, 9, me(shade(c, 1.12)), { b: 1.6 }));
    if (mark != null) k.box(4 * s, 14.5, -14, 14, 1, 9, pl(mark), { b: .2 });
  });
  k.at([44 * s, 0, 22], [0, .9, 0], () => k.hull([[-9, 0, -6], [8, 0, -4], [6, 0, 6], [-7, 0, 5], [-6, 8, -3], [5, 9, 0]], m));
};
/** A hammered billet: a short thick bar, bulging, facetted by the hammer, one end sawn clean. */
const lump = (c, mark, m = me(c)) => (k) => k.at([0, 0, 0], [0, .12, 0], () => {
  const P = []; [[-40, .8], [-34, .97], [-12, 1.04], [12, .97], [32, 1.03], [40, .86]].forEach(([x, q], i) => { for (const [z, y] of [[-22, 5], [-17, 0], [17, 0], [22, 5], [23, 26], [17, 34], [-17, 34], [-23, 26]]) P.push([x + (y > 20 ? i % 2 * 2 : 0), y > 20 ? 17 + (y - 17) * q : y, z * q]); });
  k.hull(P, m);
  [[-24, -5, .15], [-4, 7, -.1], [14, -8, .08], [28, 6, -.12]].forEach(([x, z, a], i) => k.at([x, 33.6, z], [a, i * .7, a * .5], () => k.box(0, -1, 0, 15, 2.4, 13, me(shade(c, i % 2 ? 1.14 : .86)), { b: .8 })));
  k.hull([[40, 4, -17], [40, 4, 17], [40, 28, 17], [40, 28, -17], [41.4, 5, -16], [41.4, 5, 16], [41.4, 27, 16], [41.4, 27, -16]], me(shade(c, 1.3)));
  if (mark != null) k.box(41.4, 9, 0, .8, 12, 16, pl(mark), { b: .2 });
  k.at([-46, 0, -24], [0, .7, 0], () => k.hull([[-7, 0, -4], [7, 0, -4], [6, 0, 5], [-6, 0, 4], [-4, 4, -2], [4, 5, 0]], m));
});
const curl = (k, x, z, r, m, a) => k.at([x, 0, z], [0, a, 0], () => { for (let i = 0; i < 9; i++) { const t = i * .55, u = t + .55, R = r * (1 - i * .06), Q = r * (1 - (i + 1) * .06); k.hull([[Math.cos(t) * R, 0, Math.sin(t) * R], [Math.cos(u) * Q, 0, Math.sin(u) * Q], [Math.cos(t) * R, r * .7, Math.sin(t) * R], [Math.cos(u) * Q, r * .7, Math.sin(u) * Q], [Math.cos(t) * R * .88, 0, Math.sin(t) * R * .88], [Math.cos(u) * Q * .88, 0, Math.sin(u) * Q * .88], [Math.cos(t) * R * .88, r * .7, Math.sin(t) * R * .88], [Math.cos(u) * Q * .88, r * .7, Math.sin(u) * Q * .88]], m); } });
const stub = (k, x, z, r, L, m, a) => k.at([x, 0, z], [0, a, 0], () => k.at([0, r, 0], [0, 0, -Math.PI / 2], () => k.lathe([[r * .78, -L / 2], [r, -L / 2], [r, L / 2], [r * .78, L / 2], [r * .78, -L / 2]], m, { n: 12 })));
const strip = (k, x, y, z, w, d, m, a, t = 0) => k.at([x, y, z], [t, a, t * .7], () => k.hull([[-w, 0, -d], [w, 0, -d * .7], [w * .9, 0, d], [-w * .8, 0, d * .8], [-w, 1.8, -d], [w, 1.8, -d * .7], [w * .9, 1.8, d], [-w * .8, 1.8, d * .8]], m));

const DRAW = {
  // a cracked piece of a cast flange, bolt hole and all
  chunk_cast_iron: [85, (k) => { const m = rough(0x55585c), P = []; for (let i = 0; i <= 8; i++) { const a = -1.1 + i * .27; P.push([Math.cos(a) * 46, Math.sin(a) * 46]); } for (const a of [.85, .45, .1, -.35, -.75]) P.push([Math.cos(a) * (18 + (a > 0 ? 5 : 0)), Math.sin(a) * 18]); k.plate(P, 0, 9, m, { holes: [Array.from({ length: 9 }, (_, j) => [35 + Math.cos(-j * T / 9) * 5, 2 + Math.sin(-j * T / 9) * 5])] }); k.ring(0, 13, 0, 20, 5, m, { from: -.7, to: .75, n: 6, k: 6 }); k.lump(4, 0, 30, 9, 8, 8, m); }],
  lump_cast_iron: [90, lump(0x4a4d50, null, rough(0x4a4d50))],
  material_aluminium_ingot: [85, (k) => { chunk(0xd0d6da, null, 2)(k); k.at([2, 15, -4], [0, .7, .06], () => k.box(0, 0, 0, 34, 9, 20, ALU, { b: 2 })); }],
  scrap_brass: [75, (k) => { stub(k, -16, -6, 11, 30, BRASS, .5); k.at([18, 0, 6], [0, .3, 0], () => { k.plate(Array.from({ length: 6 }, (_, i) => [Math.cos(i * T / 6) * 13, Math.sin(i * T / 6) * 13]), 0, 11, BRASS, { holes: [Array.from({ length: 10 }, (_, j) => [Math.cos(-j * T / 10) * 7.5, Math.sin(-j * T / 10) * 7.5])] }); }); strip(k, 2, 0, -24, 17, 6, me(0xa8843c), .3); k.lump(-12, 0, 22, 9, 8, 8, BRASS); }],
  scrap_bronze: [75, (k) => { const m = me(0x96683a); k.at([-8, 0, -6], [0, .4, 0], () => k.ring(0, 6, 0, 22, 6, m, { from: 0, to: 2.5, n: 7, k: 6 })); k.at([14, 0, 12], [0, -.5, 0], () => { k.box(0, 0, 0, 34, 9, 14, m, { b: 1.4 }); k.box(12, 8, 0, 8, 8, 13, m, { b: 1 }); }); k.lump(-14, 0, -8, 9, 9, 8, me(0x7e5630)); strip(k, -20, 0, 20, 11, 6, me(0xa87844), .8); }],
  scrap_cast_iron: [60, (k) => { const m = rough(0x55585c); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 4 + i * 2.7; k.at([Math.cos(a) * r, i < 4 ? i * 2 : 0, Math.sin(a) * r], [i % 3 * .2, a, i % 2 * .3], () => k.hull([[-8, 0, -5], [7, 0, -7], [9, 0, 4], [-5, 0, 7], [-7, 6, -4], [6, 6.5, -5], [7, 5.6, 4], [-4, 6, 6]], i % 3 ? m : rough(0x74787c))); } }],
  scrap_copper: [70, (k) => { stub(k, -8, -12, 7, 44, COPPER, .25); k.at([10, 0, 10], [0, -.4, 0], () => { k.hull([[-24, 0, -8], [22, 0, -9], [22, 0, 8], [-24, 0, 7], [-23, 5, -7], [20, 3, -8], [20, 3, 7], [-23, 5, 6]], COPPER); k.path([[-16, 5, -7], [-10, 6, 6], [2, 5, -7], [10, 5, 6]], .8, me(0x8a5030)); }); k.path([[-26, 1.6, 10], [-18, 1.6, 20], [-4, 1.6, 24], [2, 6, 27], [8, 9, 22]], 1.6, me(0xc88050)); k.lump(-22, 0, 6, 7, 7, 6, me(0x5a8a74)); }],
  scrap_tin: [65, (k) => { const m = me(0xc2ccca); curl(k, -14, -8, 13, m, 0); strip(k, 12, 0, -10, 16, 8, m, .4, .08); strip(k, 6, 2, 10, 13, 9, me(0xa8b2b0), -.6, .14); strip(k, -14, 0, 16, 11, 5, me(0xd4dcda), 1); for (let i = 0; i < 5; i++) k.lump(-20 + i * 11, 0, 24 - i % 2 * 5, 3.6, 3, 3.4, m); }],
  slag: [45, (k) => { const m = gr(0x3c3a3e); k.lump(0, 0, 0, 24, 14, 18, m); k.lump(18, 0, 9, 11, 9, 10, gr(0x4c4646)); k.lump(-20, 0, -8, 9, 7, 9, m); for (let i = 0; i < 12; i++) { const a = i * 2.4, r = 3 + i * 1.3; k.ball(Math.cos(a) * r, 22 - r * .62, Math.sin(a) * r * .8, 2.8, 2, 2.8, i % 4 ? pl(0x1c1a1e) : pl(0x7a4a34), { k: 3, n: 7 }); } k.path([[-10, 24, -4], [2, 26, 2], [10, 20, 8]], 1.8, [pl(0x5a6a70)[0], {}]); }],
  lead: [28, (k) => { for (const [x, z, r] of [[-9, -5, 6], [6, -8, 5], [0, 7, 6.6], [13, 5, 4.4]]) { k.lathe([[0, 0], [r, 0], [r * 1.05, r * .4], [r * .7, r * .95], [0, r * 1.1]], LEAD, { n: 11, x, z }); } strip(k, -12, 0, 10, 8, 3.4, me(0x80848e), .5); }],
  copper: [28, (k) => { for (let i = 0; i < 7; i++) { const a = i * 1.9, r = i * 1.7; k.at([Math.cos(a) * r, i % 3 * 1.4, Math.sin(a) * r], [0, a * 1.3, 0], () => k.path([[-7, 1.4, 0], [0, 1.4 + i % 2 * 1.5, 1.6], [7, 1.4, 0]], 1.3, i % 3 ? COPPER : me(0xd08a5a), { n: 7 })); } }],
  gold_small: [24, (k) => { for (const [x, y, z, a, b, c] of [[0, 5, 0, 9, 5, 7], [7, 4, 3, 6, 4, 5], [-7, 4, -3, 5, 4, 5], [2, 8, -2, 5, 4, 4], [-3, 4, 6, 5, 3.6, 4], [5, 3, -6, 4, 3, 4]]) k.ball(x, y, z, a, b, c, GOLD, { k: 4, n: 9 }); k.ball(-14, 2, 8, 3, 2, 2.6, GOLD, { k: 4, n: 8 }); k.ball(13, 1.6, 10, 2, 1.6, 2, GOLD, { k: 3, n: 7 }); }],
  silver_small: [26, (k) => { for (let i = 0; i < 13; i++) { const a = i * 2.4, r = 3.4 * Math.sqrt(i), q = 2.6 + i % 3 * .5; k.ball(Math.cos(a) * r, (i < 4 ? 4.6 : 1.7), Math.sin(a) * r, q, 1.8, q, me(i % 4 ? 0xe0e4e6 : 0xc4cacc), { k: 4, n: 9 }); } }],
  platinum_small: [22, (k) => { const m = me(0xd2d2da); k.hull([[-11, 0, -7], [11, 0, -7], [11, 0, 7], [-11, 0, 7], [-10, 4, -6], [10, 4, -6], [10, 4, 6], [-10, 4, 6]], m); k.box(0, 3.8, 0, 14, .5, 7, me(0xb0b0bc), { b: 0 }); k.at([5, 4.2, -1], [0, .7, .1], () => k.hull([[-10, 0, -5], [9, 0, -5], [9, 0, 5], [-10, 0, 5], [-9, 3, -4], [8, 3, -4], [8, 3, 4], [-9, 3, 4]], me(0xe2e2ea))); }],
};
Object.entries(GRADE).forEach(([g, [c, mark]], i) => { const m = g === 'budget_steel' ? rust(c) : me(c); DRAW[`${g}_chunk`] = [90, chunk(c, mark, i, m)]; DRAW[`${g}_lump`] = [95, lump(c, mark, m)]; });
export const METALS = recipes(DRAW, 'redo-parts-metals.js');
export { curl, strip, stub };
