// Crops at every stage, in the ground and in planters, and plants in pots.
import { GOLD, TAU, UP, blades, face, leafAt, leafPic, polar, rng, shade, soil, stalk, sum, tone, tones, v } from './foliage-low.js';
import { plant } from './low-shrubs.js';

const crops = (id, build, more) => plant(id, build, { source: 'tools/cubeclysm/page/low-crops.js', ...more }), CROP = [0x2c5726, 0x4d8434, 0x93bf58], WILT = [0x5a4422, 0x94743a, 0xcaa862];
/** A vine crop on its stake: lobed leaves all the way up, small yellow flowers, fruit green, ripe (1) or none; `dead`: hanging and brown. */
export function crop(L, { c = v(0, 0, 0), h = .56, k = 1, ripe = 0, fruit = 7, ground = true, dead = false, leaves = [8, 5, 5], segs = 2, flowers = !dead } = {}) {
  const P = leafPic(L, dead ? 'wilted' : 'crop', .2, .12, 'lobed', dead ? WILT : CROP), hex = ripe ? 0xe03c24 : 0x9ab848, F = L.pic('blossom', 10, 10, face({ rings: [{ n: 5, wide: 3, shape: 'petal', pal: tones(0xf0c428), k: .6 }], eye: 0xc88a18, er: .2 }));
  const skin = L.pic(`fruit${hex}`, 12, 8, (g) => { const Q = tones(hex); for (let j = 0; j < 8; j++) for (let i = 0; i < 12; i++) g.dot(i, j, j === 0 && i % 2 ? 0x4a7a34 : shade(Q[j < 3 ? 2 : j < 6 ? 1 : 0], i % 4 === 0 ? .9 : 1)); g.dot(3, 2, 0xffffff); });
  if (ground) soil(L, .34, .05); const o = ground ? sum(c, UP, .035) : c;
  leaves.forEach((m, s) => {
    const b = s * TAU / 3 + L.r(), H = h * k * (s ? .74 : .92), at = stalk(L, sum(o, polar(b, .02)), H, { hex: dead ? 0x8a6c3c : 0x5f8a40, thick: .011 * Math.sqrt(k), bend: (s ? .16 : .03) * (dead ? 1.6 : 1), a: b, segs });
    for (let j = 0; j < m; j++) { const t = .2 + .78 * j / (m - 1), a = b + j * GOLD, len = .21 * k * (1.08 - t * .4); leafAt(L, at(t), a, len * (dead ? .75 : 1), len * .66, P[Math.min(2, Math.floor(t * 2.8))], { up: dead ? .03 : .05, end: dead ? -.13 * k : -.03 + t * .05, segs }); }
    for (let j = 0; j < fruit / 3; j++) { const t = .3 + j * .2, a = b + j * GOLD + 1.2, q = sum(sum(at(t), polar(a, (ripe ? .085 : .06) * k)), UP, -.035 * k), R = (ripe ? .042 : .03 + L.r() * .01) * k; L.drop(q, UP, [[-R, 0], [-R * .5, R * .85], [R * .4, R * .95], [R * .85, 0]], skin, { sides: 5, turn: j }); }
    if (flowers) { const q = sum(at(.88), polar(b + 4, .05)); L.cone(q, sum(UP, polar(b + 4, 1)), .036, .15, F, { sides: 5 }); }
  });
}
/** Two seed leaves and the first true pair, on a little hill. */
function seedling(L, c = v(0, 0, 0), k = 1, hill = true) {
  if (hill) soil(L, .13, .035, 0x5a4430, c); const P = leafPic(L, 'seedleaf', .07, .035, 'oval', [0x4a8a30, 0x7cba48, 0xc0e47c]), o = sum(c, UP, hill ? .025 : 0), at = stalk(L, o, .1 * k, { hex: 0x9ac468, thick: .006, bend: .012, segs: 1 }), a = L.r() * TAU;
  for (const [t, d, l] of [[.6, 0, .075], [.6, Math.PI, .07], [1, 1.5, .06], [1, 4.7, .055]]) leafAt(L, at(t), a + d, l * k, l * .5 * k, P[t < 1 ? 1 : 2], { up: .012, end: t < 1 ? .01 : .035, segs: 2 });
}
const hill = (L, c, R = .07) => { soil(L, R, R * .45, 0x6a5038, c); const S = L.pic('seed', 6, 4, (g) => { for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) g.dot(i, j, shade(0xe0c284, 1.1 - j * .14)); }); for (const a of [.4, 2.8]) L.drop(sum(sum(c, UP, R * .42), polar(a, R * .3)), polar(a + 1, 1, .3), [[-.013, 0], [0, .008], [.014, 0]], S, { sides: 4 }); };
/** A bed gone wild: grass and weeds over what is left of the crop. */
function overgrown(L, { R = .3, y = 0, dead = false } = {}) {
  const G = [0, 1, 2].map((i) => L.pic(`weeds${i}`, 30, 34 + i * 9, blades(`${L.seed}w${i}`, { n: 15, pal: dead ? WILT : i === 1 ? [0x5a6a2c, 0x8f9a48, 0xd0c880] : [0x34602a, 0x5c8c3a, 0xa0c866], minH: .4, heads: i === 1 ? 0x9a7ab0 : 0xc8c07a })));
  L.both(() => { for (let i = 0; i < 22; i++) { const c = polar(i * GOLD, R * Math.sqrt((i + .5) / 22), y), h = [.38, .5, .62][i % 3] * (dead ? .75 : 1) * (.85 + L.r() * .3); L.tuft(c, L.r() * TAU, .34, h, G[i % 3], { lean: (L.r() - .5) * .3, flip: i % 2 > 0, normal: UP }); } });
}

// --- planters: a slatted box of earth ---------------------------------------------------------------------------------
const TOP = .36;
function box(L) {
  const W = 0x9a7648, slats = L.pic('slats', 86, 40, (g) => { const r = rng('slats'), tint = [.94, 1.06, .88]; for (let j = 0; j < 40; j++) { const k = Math.floor(j / 13.4), e = j - Math.floor(k * 13.4); for (let i = 0; i < 86; i++) g.dot(i, j, e < 1 && k ? 0x2c2018 : shade(W, tint[k] * (e < 3 ? 1.16 : e > 11 ? .82 : 1) * (.93 + r() * .12) * ((i * 7 + k * 31) % 23 === 0 ? .88 : 1))); for (const i of [6, 79]) if (e === 6) { g.dot(i, j, 0x4a4440); g.dot(i, j - 1, 0xb0aaa0); } } });
  const rim = L.pic('rim', 86, 5, (g) => { const r = rng('rim'); for (let j = 0; j < 5; j++) for (let i = 0; i < 86; i++) g.dot(i, j, shade(W, (j ? 1.12 : 1.26) * (.92 + r() * .13))); }), post = L.pic('post', 6, 42, (g) => { const r = rng('post'); for (let j = 0; j < 42; j++) for (let i = 0; i < 6; i++) g.dot(i, j, shade(0x7c5c36, (i ? 1 : 1.2) * (j < 1 ? 1.25 : 1) * (.9 + r() * .16))); });
  const earth = L.pic('earth', 80, 80, (g) => { const r = rng('earth'), P = tones(0x5e4632); for (let j = 0; j < 80; j++) for (let i = 0; i < 80; i++) g.dot(i, j, tone(P, .42 + .2 * Math.sin(j / 80 * TAU * 5) + (r() - .5) * .35)); for (let i = 0; i < 70; i++) g.ball(r() * 80, r() * 80, .8 + r() * 1.6, P, false); });
  const at = (a, x, y, z) => v(Math.cos(a) * x + Math.sin(a) * z, y, -Math.sin(a) * x + Math.cos(a) * z);
  for (let s = 0; s < 4; s++) { const a = s * Math.PI / 2, q = (x0, y0, z0, x1, y1, z1, pic) => L.quad([at(a, x0, y0, z0), at(a, x1, y0, z0), at(a, x1, y1, z1), at(a, x0, y1, z1)], pic);
    q(-.44, .02, .44, .44, .42, .44, slats); q(-.44, .42, .44, .44, .42, .4, rim); L.quad([at(a, .4, .34, .4), at(a, -.4, .34, .4), at(a, -.4, .42, .4), at(a, .4, .42, .4)], rim);
    for (const [x0, z0, x1, z1] of [[.41, .455, .455, .455], [.455, .455, .455, .41]]) L.quad([at(a, x0, 0, z0), at(a, x1, 0, z1), at(a, x1, .44, z1), at(a, x0, .44, z0)], post);
    L.quad([at(a, .41, .44, .455), at(a, .455, .44, .455), at(a, .455, .44, .41), at(a, .41, .44, .41)], post, undefined, [[0, .1], [1, .1], [1, 0], [0, 0]]); }
  L.quad([v(-.41, TOP, .41), v(.41, TOP, .41), v(.41, TOP, -.41), v(-.41, TOP, -.41)], earth);
}
const FOUR = [[-.19, -.19], [.2, -.17], [-.17, .2], [.19, .19]].map(([x, z]) => v(x, TOP, z));

// --- pots --------------------------------------------------------------------------------------------------------------
/** A dried-up house plant: brown leaves hanging over the pot's rim, some on the earth; `yellow`: its last flower nods. */
function potted(L, yellow) {
  const hex = yellow ? 0xe2e2dc : 0xb85c3a, C = L.pic('pot', 40, 22, (g) => { const r = rng('pot'), P = tones(hex); for (let j = 0; j < 22; j++) for (let i = 0; i < 40; i++) g.dot(i, j, tone(P, (j < 6 ? .72 : .5) - (j === 6 ? .4 : 0) + (j < 1 ? .2 : 0) + (r() - .5) * .12)); if (yellow) for (let k = 0; k < 9; k++) g.dot(13 + k * .6, 8 + k, 0x8a8a86); });
  L.drop(v(0, 0, 0), UP, [[0, .115], [.2, .16], [.2, .18], [.26, .185]], C, { sides: 9 }); L.drop(v(0, .26, 0), v(0, -1, 0), [[0, .162], [.04, .154]], C, { sides: 9 }); soil(L, .18, .012, 0x4e3a2a, v(0, .222, 0));
  const P = leafPic(L, 'dry', .24, yellow ? .06 : .045, yellow ? 'oval' : 'lance', WILT, { veins: yellow }), o = v(0, .23, 0);
  for (let i = 0; i < 8; i++) { const a = i * GOLD, len = .17 + L.r() * .07; if (yellow) leafAt(L, o, a, len, .065, P[i % 3], { up: .06 + (i % 3) * .03, end: -.01 - L.r() * .06, segs: 3 }); else { const at = stalk(L, o, .14 + (i % 4) * .055, { hex: 0x8a6e40, thick: .005, bend: .07, a, segs: 2 }); leafAt(L, at(1), a, len * .85, .05, P[i % 3], { up: .035, end: -.13, segs: 3 }); if (i % 2) leafAt(L, at(.6), a + 2, len * .6, .04, P[(i + 1) % 3], { up: .02, end: -.09, segs: 2 }); } }
  if (yellow) { const a = 1.3, F = L.pic('last', 20, 20, face({ rings: [{ n: 9, wide: 4, pal: [0xa87818, 0xdcb030, 0xf6dc78], k: .4 }, { n: 7, r1: .7, wide: 3.4, pal: [0xa87818, 0xdcb030, 0xf6dc78], k: .65, turn: .3 }], eye: 0x6a4a20, er: .22 })), T = (t) => sum(sum(o, polar(a, (.11 * t * t))), UP, .34 * Math.sin(t * 2)); L.tube([0, .35, .7, 1].map((t) => [...T(t), .006]), L.bark(0x8f8448)); L.cone(T(1), sum(polar(a, 1), UP, .45), .065, .1, F, { sides: 7, both: true }); }
  const fallen = polar(2.4, .2, .006); leafAt(L, fallen, .6, .13, .05, P[1], { up: .012, end: 0, segs: 2 });
}

export const LOW_CROPS = [
  crops('f_plant_seed', (L) => { soil(L, .3, .05); for (const [x, z] of [[-.1, -.07], [.12, -.03], [0, .13]]) hill(L, v(x, .03, z)); }),
  crops('f_plant_seedling', (L) => seedling(L)), crops('f_plant_mature', (L) => crop(L)), crops('f_plant_harvest', (L) => crop(L, { ripe: 1, fruit: 9, h: .6, leaves: [7, 4, 4], flowers: false }), { seed: 'f_plant_mature' }),
  crops('f_plant_unharvested_overgrown', (L) => { soil(L, .36, .04); crop(L, { ground: false, fruit: 3, k: .85, leaves: [6, 4, 4] }); overgrown(L, { y: .015 }); }),
  crops('f_planter', box), crops('f_planter_seed', (L) => { box(L); for (const c of [...FOUR, v(0, TOP, 0)]) hill(L, c); }), crops('f_planter_seedling', (L) => { box(L); for (const c of FOUR) seedling(L, c, 1.35); }),
  ...[['f_planter_mature', 0], ['f_planter_harvest', 1]].map(([id, ripe]) => crops(id, (L) => { box(L); for (const c of FOUR) crop(L, { c, ground: false, k: .78, ripe, fruit: ripe ? 5 : 3, leaves: [6, 3], segs: 1, flowers: !ripe }); }, { seed: 'f_planter_mature' })),
  crops('f_planter_unharvested_overgrown', (L) => { box(L); for (const c of FOUR) crop(L, { c, ground: false, k: .74, fruit: 0, dead: true, leaves: [6, 3], segs: 1 }); overgrown(L, { R: .36, y: TOP - .005, dead: true }); }),
  crops('f_indoor_plant', (L) => potted(L, false)), crops('f_indoor_plant_y', (L) => potted(L, true)),
];
