// Hedges, brambles, vines, seaweed and other wild furniture, on our coast and elsewhere.
import { GOLD, TAU, UP, blades, face, leafAt, leafPic, mix, polar, rng, shade, single, soil, sprig, stalk, sum, tone, tones, v } from './foliage-low.js';
import { plant } from './low-shrubs.js';

const wild = (id, build, more) => plant(id, build, { source: 'tools/cubeclysm/page/low-wild.js', ...more });

/** A clipped hedge, a tile wide and deep so that a row joins: a box of drawn leaves, sprigs standing off every face. */
const hedge = (h) => (L) => {
  const pal = [0x23481f, 0x3f7030, 0x7fa84c], leaf = { len: 7, wide: 5, step: 4, shoots: 6 }, W = 96, H = Math.round(h * 96), r = L.r;
  const wall = (name, w, hh, dim) => L.pic(name, w, hh, (g) => { const q = rng(name); for (let j = 0; j < hh; j++) for (let i = 0; i < w; i++) g.dot(i, j, shade(0x1c3318, .8 + q() * .3)); for (let i = 0; i < w * hh / 15; i++) { const x = q() * w, y = q() * hh, t = q() * TAU, l = 6 + q() * 2, k = Math.min(.95, .24 + q() * .55 + i / (w * hh / 15) * .2 - dim * .16); for (const d of [-w, 0, w]) for (const e of name === 'top' ? [-w, 0, w] : [0]) g.leaf(x + d, y + e, t, l, 4.5, 'oval', pal, k); } });
  const S = wall('side', W, H, .5), T = wall('top', W, W, 0), P = [.72, .95, 1.1].map((k, i) => L.pic(`sprig${i}`, 32, 32, sprig(`${L.seed}${i}`, leaf, pal, k)));
  const at = (a, x, y, z) => v(Math.cos(a) * x + Math.sin(a) * z, y, -Math.sin(a) * x + Math.cos(a) * z), Y = h - .05;
  L.quad([v(-.5, Y, .5), v(.5, Y, .5), v(.5, Y, -.5), v(-.5, Y, -.5)], T);
  for (let s = 0; s < 4; s++) {
    const a = s * Math.PI / 2, n = at(a, 0, 0, 1), m = h > 1 ? 13 : 7; L.quad([at(a, -.5, 0, .47), at(a, .5, 0, .47), at(a, .5, Y, .47), at(a, -.5, Y, .47)], S);
    for (let i = 0; i < m; i++) { const x = ((i * .618 + .2) % 1 - .5) * .72, y = .1 + (Y - .16) * (i + .5) / m, z = .24 + r() * .08, t = y / h; L.card(at(a, x, y, .478), sum(n, UP, .35).normalize(), UP, z, z, P[t < .35 ? 0 : 1], { flip: r() < .5, normal: () => sum(n, UP, .45).normalize() }); }
    for (let i = 0; i < 4; i++) { const x = (i - 1.5) * .22 + (r() - .5) * .04, z = .2 + r() * .06; L.card(at(a, x, Y - .01, .42), sum(n, UP, .9).normalize(), UP, z, z, P[2], { flip: i % 2 > 0, normal: () => sum(UP, n, .4).normalize() }); }
  }
  for (let i = 0; i < 18; i++) { const c = v(((i % 4) - 1.5) * .22 + (r() - .5) * .1, Y + .015 + r() * .02, (Math.floor(i / 4) - 2) * .2 + (r() - .5) * .1), z = .24 + r() * .1; L.card(c, sum(UP, polar(r() * TAU, 1), .3).normalize(), polar(r() * TAU, 1), z, z, P[1 + i % 2], { normal: () => UP }); }
};

/** A wall of twisted roots, thorns on them, thin twigs between. */
function brambles(L) {
  const B = [0x745642, 0x8a6a4e, 0x604a3a].map((h) => L.bark(h, { ring: 6 })), r = L.r;
  for (let i = 0; i < 13; i++) { const x0 = -.42 + .84 * ((i * .618) % 1), s = i % 2 ? 1 : -1, H = 1.35 + r() * .42, q = .02 + (i % 3) * .008, w = 2 + r() * 1.4; L.tube([0, .17, .36, .56, .78, 1].map((t) => [Math.max(-.47, Math.min(.47, x0 + s * .22 * Math.sin(t * w * 1.6 + i) * (.3 + t))), H * t, .1 * Math.sin(t * 5 + i * 1.7), q * (1.25 - t * .85)]), B[i % 3]); }
  for (let i = 0; i < 5; i++) { const y = .3 + i * .3, s = i % 2 ? 1 : -1; L.tube([-1, -.35, .3, 1].map((t, k) => [t * .47, y + s * .16 * t + (k % 2) * .07, .07 * Math.sin(k * 2 + i), .014]), B[(i + 1) % 3]); }
  const twigs = L.pic('twigs', 96, 168, (g) => { const q = rng('twigs'); for (let i = 0; i < 26; i++) { let x = q() * 96, y = 167 - (i % 3 ? q() * 90 : 0), a = (q() - .5) * 1.3; const c = [0x4e3a2c, 0x67503c, 0x7c6248][i % 3], turn = (q() - .5) * .16; for (let k = 0; k < 80 && y > 6 + Math.abs(x - 48) * .2 && x > 1 && x < 94; k++) { g.dot(x, y, c); if (k < 40) g.dot(x + 1, y, shade(c, .74)); if (k % 9 === 4) { const s = k % 2 ? 1 : -1; g.dot(x + s * 2, y - 1, 0xa88a68); g.dot(x + s * 3, y - 2, 0xc8ae88); } if (k % 21 === 12) g.leaf(x, y, a + (k % 2 ? 1 : -1), 8, 5, 'saw', [0x35502a, 0x5a7a3a, 0x94a854], .3 + q() * .5); a += turn + (q() - .5) * .3; x += Math.sin(a); y -= Math.cos(a); } } });
  L.both(() => { for (const [z, f, t] of [[.05, false, .06], [-.06, true, -.07]]) L.card(v(0, 0, z), v(t, 0, 1).normalize(), UP, .98, 1.72, twigs, { foot: true, flip: f, normal: () => sum(UP, v(0, 0, 1), .6).normalize() }); });
}
/** A rope of stems up to the ceiling, heart-shaped leaves all the way. */
function vineUp(L) {
  const B = [0x62763a, 0x7c9048, 0x8a744c].map((h) => L.bark(h, { ring: 7 })), P = leafPic(L, 'ivy', .15, .13, 'heart', [0x2c5a26, 0x4c8834, 0x92c056]);
  const at = (i, t) => { const a = t * 9 + i * TAU / 3; return [Math.cos(a) * .034, 1.99 * t, Math.sin(a) * .034]; };
  for (let i = 0; i < 3; i++) L.tube(Array.from({ length: 11 }, (_, k) => [...at(i, k / 10), i ? .024 : .034]), B[i]);
  for (let i = 0; i < 34; i++) { const t = .04 + .94 * i / 33, a = i * GOLD, l = .1 + L.r() * .055; leafAt(L, sum(v(0, 1.99 * t, 0), polar(a, .04)), a, l, l * .9, P[i % 3], { up: .03, end: -.035 - L.r() * .02, segs: 1 }); }
  for (let i = 0; i < 5; i++) { const y = .25 + i * .37, a = i * 2.1; L.tube([[...polar(a, .04, y).toArray(), .006], [...polar(a + .4, .12, y + .1).toArray(), .005], [...polar(a + .9, .1, y + .22).toArray(), .003]], B[0]); }
}
/** Vines like fraying cable: plastic green round copper, split ends. */
function cableVine(L) {
  const B = [0x1f4a34, 0x2c6a44, 0x26303a, 0xb8693a].map((h) => L.bark(h, { foot: .95 })), r = L.r;
  for (let i = 0; i < 9; i++) { const a0 = i * GOLD, R = .07 + (i % 3) * .05; L.tube(Array.from({ length: 7 }, (_, k) => { const t = k / 6, a = a0 + t * (3 + i % 2 * 1.4), q = R * (1 + 1.1 * (2 * t - 1) ** 2); return [Math.cos(a) * q, 2 * t, Math.sin(a) * q, i % 4 === 3 ? .01 : .022 - (i % 3) * .004]; }), B[i % 4]); }
  const fray = L.pic('fray', 26, 26, (g) => { const q = rng('fray'); for (let i = 0; i < 9; i++) { const a = (i / 8 - .5) * 2; let x = 13, y = 25; for (let k = 0; k < 17 + q() * 7; k++) { g.dot(x, y, i % 3 ? 0xc87a44 : 0x3a8a5c); x += Math.sin(a * (.4 + k / 14)) * .9; y -= .9; } } }), P = leafPic(L, 'plastic', .13, .05, 'lance', [0x14603c, 0x2a9a60, 0xa0f0c4]);
  const strands = L.pic('strands', 56, 176, (g) => { const q = rng('strands'); for (let i = 0; i < 20; i++) { const x0 = 28 + (q() - .5) * 22, w = 6 + q() * 12, f = 1.5 + q() * 2, h = q() * 6, c = i % 5 === 0 ? 0xb8693a : [0x1f5a3c, 0x2e7e52, 0x26323c][i % 3]; for (let y = 0; y < 176; y++) { const t = y / 175, x = x0 + Math.sin(t * f * 3 + h) * w * (.35 + Math.abs(2 * t - 1) * .75); g.dot(x, y, c); g.dot(x + 1, y, shade(c, y % 13 < 3 ? 1.9 : .75)); } } });
  L.both(() => { for (const a of [.3, 1.87]) L.card(v(0, 0, 0), polar(a, 1), UP, .58, 1.99, strands, { foot: true, normal: () => sum(UP, polar(a, 1), .7).normalize() }); });
  for (let i = 0; i < 18; i++) { const t = .08 + .86 * i / 17, a = i * GOLD + 1, c = polar(a, .1 + .1 * (2 * t - 1) ** 2, 2 * t); if (i % 3) leafAt(L, c, a, .12, .05, P[i % 3], { up: .02, end: .03, segs: 1 }); else L.both(() => L.card(c, polar(a + 1.57, 1), sum(polar(a, 1), UP, (r() - .3)), .2, .2, fray, { foot: true, normal: () => sum(UP, polar(a, 1), .6).normalize() })); }
}

// --- the shore --------------------------------------------------------------------------------------------------------------
const stone = (L, R = .1, c = v(0, 0, 0)) => { const S = L.pic('stone', 14, 8, (g) => { const r = rng('stone'), P = tones(0x7c7a72); for (let j = 0; j < 8; j++) for (let i = 0; i < 14; i++) g.dot(i, j, tone(P, .8 - j * .08 + (r() - .5) * .35)); }); L.drop(c, UP, [[0, R], [R * .3, R * .85], [R * .45, 0]], S, { sides: 7 }); };
/** Tufts of thin ribbons from one stone. */
const algae = (pal) => (L) => { stone(L, .11); const T = [0, 1, 2].map((i) => L.pic(`weed${i}`, 26, 20 + i * 2, blades(`${L.seed}${i}`, { n: 15, pal, minH: .45, wide: 2.6, foot: .3 }))); L.both(() => { for (let i = 0; i < 22; i++) { const d = i / 22; L.tuft(polar(i * GOLD, .12 * Math.sqrt(d), .035 * (1 - d)), i * GOLD + 1.57, .2, .155 + (i % 3) * .02, T[i % 3], { lean: -.7 * Math.sqrt(d), flip: i % 2 > 0, normal: UP }); } }); };
/** Thin crumpled sheets, bright at the wavy rim. */
function seaLettuce(L) {
  const pal = [0x3c8a28, 0x72c03c, 0xc4f078], P = [0, 1, 2].map((k) => L.pic(`sheet${k}`, 24, 22, (g) => { const r = rng(`s${k}`); for (let j = 0; j < 22; j++) for (let i = 0; i < 24; i++) { const x = (i + .5 - 12) / 12, y = 1 - (j + .5) / 22, w = Math.min(1, .25 + y * 1.5), top = .93 - .1 * Math.abs(Math.sin(i * .9 + k)) - Math.abs(x) ** 3 * .35; if (Math.abs(x) > w * (.93 + .07 * Math.sin(j * 1.3)) || y > top) continue; const rim = y > top - .12 || Math.abs(x) > w - .14; g.dot(i, j, rim ? tone(pal, .92) : tone(pal, .15 + y * .5 + .16 * Math.sin(i * .8 + y * 3) + (r() - .5) * .12)); } }));
  L.both(() => { for (let i = 0; i < 17; i++) { const t = i / 17, a = i * GOLD, o = polar(a, 1), R = .05 + .13 * Math.sqrt(t), h = .21 * (1.05 - t * .45); L.strip([0, .5, 1].map((s) => sum(polar(a, .012 + R * s ** 1.4), UP, .005 + h * Math.sin(s * (1.6 + t * .7)))), (s) => .12 + .1 * s, P[i % 3], { side: polar(a + Math.PI / 2, 1).multiplyScalar(-1).applyAxisAngle(o, (L.r() - .5) * .7), normal: sum(UP, o, .4).normalize() }); } });
}
/** Flat forked fronds with a midrib and pairs of air bladders. */
function bladderwrack(L) {
  const pal = [0x4c4a18, 0x86802c, 0xc4b858], P = [0, 1].map((k) => L.pic(`wrack${k}`, 34, 32, (g) => { const r = rng(`w${k}`); const grow = (x, y, a, l, d) => { const X = x + Math.sin(a) * l, Y = y - Math.cos(a) * l; g.leaf(x, y, a, l + 2.5, 5, 'strap', pal, .3 + r() * .4); if (d < 3) for (const s of [-1, 1]) g.ball(x + (X - x) * .6 + Math.cos(a) * s * 2.2, y + (Y - y) * .6 + Math.sin(a) * s * 2.2, 1.7, tones(0xa89c40)); if (!d) { g.ball(X, Y, 2.2, tones(0xb8a848)); return; } for (const s of [-1, 1]) grow(X, Y, a + s * (.42 + r() * .16), l * .82, d - 1); }; grow(17, 31.5, 0, 9, 2); }));
  stone(L, .09); for (let i = 0; i < 15; i++) { const t = i / 15, a = i * GOLD, o = polar(a, 1); L.both(() => L.strip([0, .5, 1].map((s) => sum(polar(a, .01 + (.05 + .13 * t) * s), UP, .025 + .23 * Math.sin(s * (1.55 + t * .8)) * (1 - t * .25))), .23, P[i % 2], { side: polar(a + Math.PI / 2, 1).multiplyScalar(-1).applyAxisAngle(UP, (L.r() - .5) * .8), normal: sum(UP, o, .4).normalize() })); }
}
/** Long single blades, crimped down the middle, waved along the rim, on a claw. */
function kelp(L) {
  const pal = [0x5a4a14, 0x98802a, 0xd4bc5c], P = L.pic('kelp', 20, 160, (g) => { for (let j = 0; j < 160; j++) for (let i = 0; i < 20; i++) { const t = 1 - j / 160, x = Math.abs(i + .5 - 10), w = 9.8 * Math.min(1, .16 + t * 6) * (t > .82 ? Math.sqrt(1 - ((t - .82) / .18) ** 2) : 1) - 1.1 * Math.abs(Math.sin(j * .33 + (i < 10 ? 0 : 1.4))); if (x > w) continue; g.dot(i, j, x > w - 1.4 ? tone(pal, .9) : x < 3.4 ? tone(pal, .4 + .35 * Math.sin(j * .9) * (i < 10 ? 1 : .6)) : tone(pal, .35 + .2 * Math.sin(j * .4 + i))); } });
  stone(L, .1); const B = L.bark(0x6a5420); for (let i = 0; i < 6; i++) L.tube([[0, .07, 0, .012], [...polar(i * 1.05, .1, .01).toArray(), .006]], B);
  for (const [i, h, w] of [[0, 2.24, .2], [1, 1.6, .17], [2, 1.05, .14], [3, .7, .11]]) { const a = i * GOLD + .4, o = polar(a, 1); L.tube([[0, .05, 0, .011], [o.x * .03, .16, o.z * .03, .008]], B); L.both(() => L.strip(Array.from({ length: 9 }, (_, k) => { const t = k / 8; return sum(sum(polar(a, .03 + .1 * t * (i + 1) * .6), polar(a, 1), .055 * Math.sin(t * 9 + i)), UP, .14 + (h - .14) * t); }), w, P, { side: polar(a + 1.57 + .5, 1), normal: sum(UP, o, .8).normalize() })); }
}
/** What the tide left: strands and scraps lying flat, a shell or two, a crab's claw, a bottle, a bit of rope. */
function driftline(L) {
  const heap = (k, pal, wide) => L.pic(`drift${k}`, 56, 34, (g) => { const r = rng(`d${k}`); for (let i = 0; i < 17; i++) { let x = 6 + r() * 44, y = 8 + r() * 18, a = 1.57 + (r() - .5) * 1.6 + (i % 2) * Math.PI; const c = tone(pal, r()), turn = (r() - .5) * .22; for (let q = 0; q < 24; q++) { if (x > 1 && x < 54 && y > 1 && y < 32) { for (let s = 0; s < wide; s++) g.dot(x, y + s, shade(c, s ? .8 : 1.1)); if (q % 6 === 3) g.leaf(x, y, a + (q % 4 ? 1 : -1), 6, 3, 'lance', pal, r()); } a += turn + (r() - .5) * .4; x += Math.sin(a); y -= Math.cos(a); } } });
  const K = [heap(0, [0x4c4016, 0x7e6c28, 0xb0a04c], 2), heap(1, [0x5a2430, 0x8e3e44, 0xc87068], 2), heap(2, [0x2e5a28, 0x4e8a3a, 0x90c060], 1)];
  for (const [x, z, k, a, y] of [[-.13, -.06, 0, .3, .01], [.14, .07, 0, 2.9, .014], [.02, -.13, 1, -.4, .018], [-.17, .13, 2, .8, .012], [.2, -.1, 2, 2, .02], [.0, .1, 1, 3.4, .022]]) L.card(v(x, y, z), UP, polar(a, 1), .46, .28, K[k]);
  const P = leafPic(L, 'scrap', .16, .045, 'strap', [0x5a4a18, 0x907c30, 0xc8b45c], { veins: false }); for (let i = 0; i < 9; i++) leafAt(L, polar(i * GOLD, .05 + i * .022, .01), i * 1.9, .15, .042, P[i % 3], { up: .018, end: 0, segs: 2 });
  const S = L.pic('shell', 13, 13, (g) => { for (let j = 0; j < 13; j++) for (let i = 0; i < 13; i++) { const x = i - 6, y = 12 - j, d = Math.hypot(x, y); if (d > 12 || Math.abs(x) > y * .9 + 1.5) continue; g.dot(i, j, Math.floor(Math.atan2(x, y + 1) * 9 + 20) % 2 ? 0xf0dcc8 : mix(0xe0a890, 0xf4e8dc, d / 12)); } });
  for (const [x, z, a] of [[-.24, -.03, 1], [.2, .17, 2.6], [.07, -.2, 4]]) L.card(v(x, .03, z), sum(UP, polar(a, 1), .45).normalize(), polar(a, -1), .065, .065, S);
  const G = L.pic('bottle', 6, 20, (g) => { for (let j = 0; j < 20; j++) for (let i = 0; i < 6; i++) g.dot(i, j, j < 2 ? 0xe8e8e0 : shade(0x5c9ab0, [1.3, 1.1, 1, .85, .8, 1][i] * (j > 7 && j < 13 ? 1.25 : 1))); }); L.drop(v(.1, .024, .2), v(1, 0, .4), [[-.07, .022], [.045, .024], [.065, .009], [.09, .009]], G, { sides: 6 });
  L.tube([[-.28, .012, .1, .008], [-.18, .016, .2, .008], [-.05, .012, .16, .008], [.0, .014, .25, .008]], L.bark(0x3f86a0, { ring: 3, foot: 1 })); L.tube([[-.18, .02, -.2, .014], [.02, .035, -.24, .012], [.2, .018, -.2, .007]], L.bark(0xb8ac9a, { ring: 9 }), 4);
}

// --- heaps --------------------------------------------------------------------------------------------------------
/** Autumn leaves blown together: a mound of drawn leaves, single ones curling off it and lying round it. */
function leafPile(L) {
  const C = [[0x8a3a14, 0xc8622a, 0xf09a4a], [0x8f6414, 0xd09a28, 0xf4cc5c], [0x6a2a18, 0xa8402a, 0xe07048], [0x5a4020, 0x8c6838, 0xc49c60]];
  const M = L.pic('mound', 160, 44, (g) => { const r = rng('mound'); for (let j = 0; j < 44; j++) for (let i = 0; i < 160; i++) g.dot(i, j, 0x5a3418); for (let i = 0; i < 620; i++) g.leaf(r() * 160, r() * 44, r() * TAU, 9, 6, i % 3 ? 'oval' : 'lobed', C[i % 4], .15 + r() * .7); });
  L.drop(v(0, 0, 0), UP, [[0, .37], [.1, .345], [.2, .24], [.28, .1], [.3, 0]], M, { sides: 10 });
  const P = C.map((pal, i) => L.pic(`leaf${i}`, 11, 13, single(i % 2 ? 'lobed' : 'oval', pal, { k: .5 }))); for (let i = 0; i < 74; i++) { const t = (i + .5) / 74, a = i * GOLD, R = .43 * Math.sqrt(t), y = Math.max(.008, .31 * (1 - (R / .385) ** 2.2)), o = polar(a, 1), slope = R < .37 ? R * 2.2 : 0, n = sum(sum(UP, o, slope + (L.r() - .5) * .8), polar(a + 1.57, 1), (L.r() - .5) * .8).normalize(); L.card(sum(polar(a, R), UP, y + .014), n, polar(L.r() * TAU, 1), .1, .12, P[i % 4], { normal: () => sum(n, UP, .6).normalize() }); }
}
/** A flower the fungus took: grey hanging petals in two whorls, tendrils round the stem; `bulb`: the marloss's bright heart. */
const fungalFlower = (bulb) => (L) => {
  const pal = [0x7c7874, 0xb4afaa, 0xeae6e0], P = L.pic('petal', 11, 24, single('oval', pal, { k: .55 })), Q = leafPic(L, 'dead', .2, .08, 'lance', pal), at = stalk(L, v(0, 0, 0), .44, { hex: 0x9a948e, thick: .017, bend: .05, a: 1.2, segs: 3 }), top = at(1);
  for (let k = 0; k < 3; k++) L.tube(Array.from({ length: 8 }, (_, i) => { const t = i / 7, a = t * 8 + k * 2.1, c = at(t * .9), q = .024 + .012 * Math.sin(t * 9 + k); return [c.x + Math.cos(a) * q, c.y + .01, c.z + Math.sin(a) * q, .006]; }), L.bark(0xd0ccc6, { ring: 3, foot: 1 }));
  for (let i = 0; i < 7; i++) leafAt(L, at(.02 + i * .05), i * GOLD, .19 - i * .012, .075, Q[i % 3], { up: .07, end: -.01, segs: 2 });
  for (let i = 0; i < 13; i++) { const inner = i > 7, a = i * (inner ? TAU / 5 : TAU / 8) + (inner ? .3 : 0), R = inner ? .1 : .17, side = polar(a + Math.PI / 2, 1).multiplyScalar(-1); L.both(() => L.strip([0, .45, 1].map((t) => sum(sum(top, polar(a, .01 + R * t)), UP, (inner ? .12 : .1) * Math.sin(t * (inner ? 1.8 : 2.9)))), (t) => .05 + .06 * Math.sin(t * 2.8), P, { side, normal: sum(UP, polar(a, 1), .5).normalize() })); }
  if (bulb) { const B = L.pic('bulb', 14, 10, (g) => { for (let j = 0; j < 10; j++) for (let i = 0; i < 14; i++) g.dot(i, j, tone([0x0c6a80, 0x18b4cc, 0x9cf8ff], .95 - j * .09 + ((i * 5 + j * 3) % 7 === 0 ? .2 : 0))); }); L.glows(() => L.drop(sum(top, UP, .015), UP, [[0, .02], [.035, .055], [.08, .05], [.115, 0]], B, { sides: 7 })); } else { const C = L.pic('pores', 14, 14, face({ rings: [], eye: 0x8a847e, er: .92, dots: 40 })); L.cone(sum(top, UP, .03), UP, .045, .3, C); }
  const F = L.pic('felt', 20, 12, blades('felt', { n: 12, pal, minH: .4 })); L.both(() => { for (let i = 0; i < 7; i++) L.tuft(polar(i * GOLD, .05 + i * .013), i * 1.9, .15, .07, F, { normal: UP }); });
};
/** Knee-high coils of red and yellow stalk, saw-edged leaves out of them all round. */
function coilWeed(L) {
  const B = [0xc87a28, 0xa8442a].map((h) => L.bark(h, { ring: 4 })), pal = [0x8e2a18, 0xd86428, 0xffc060], P = leafPic(L, 'jag', .3, .075, 'saw', pal);
  for (let k = 0; k < 4; k++) L.tube(Array.from({ length: 13 }, (_, i) => { const t = i / 12, a = t * 11 + k * TAU / 4, q = .035 + .07 * Math.sin(t * 2.7); return [Math.cos(a) * q, .46 * t, Math.sin(a) * q, .02 * (1.1 - t * .75)]; }), B[k % 2]);
  for (let i = 0; i < 26; i++) { const t = i / 25, a = i * GOLD, len = .26 * (1.05 - Math.abs(t - .4) * .6); leafAt(L, polar(a, .05, .03 + .42 * t), a, len, .07, P[i % 3], { up: .05, end: .03 + t * .14, segs: 2 }); }
}
/** One hollow, ringed, dark red trunk under a tuft of thick leaves. */
function trunkWeed(L) {
  const T = L.pic('trunk', 24, 80, (g) => { const r = rng('trunk'), P = tones(0x7c2028); for (let j = 0; j < 80; j++) for (let i = 0; i < 24; i++) g.dot(i, j, j % 10 === 0 ? 0x3e0c14 : j % 10 === 1 ? 0xb84a48 : tone(P, .5 + .16 * Math.sin(i * 1.05) + (r() - .5) * .25 - (j / 80) * .15)); });
  L.drop(v(0, 0, 0), UP, [[0, .11], [.06, .082], [.8, .066], [.84, .078], [.85, .05]], T, { sides: 9 }); L.cone(v(0, .845, 0), UP, .062, 0, L.pic('hollow', 8, 8, face({ rings: [], eye: 0x2a060c, er: 1 })), { sides: 7 });
  const P = leafPic(L, 'thick', .26, .1, 'spoon', [0x6e1a24, 0xb43a38, 0xf08a6c]); for (let i = 0; i < 13; i++) { const a = i * GOLD, inner = i > 7; leafAt(L, polar(a, .05, .84), a, inner ? .12 : .2, inner ? .075 : .095, P[inner ? 2 : i % 2], { up: inner ? .09 : .1, end: inner ? .17 : .02, segs: 3 }); }
  for (let i = 0; i < 6; i++) L.tube([[...polar(i * 1.05, .08, .05).toArray(), .02], [...polar(i * 1.05 + .2, .17, .004).toArray(), .006]], L.bark(0x5a1820));
}

export const LOW_WILD = [
  wild('f_hedge_short', hedge(.9)), wild('f_hedge_tall', hedge(2)), wild('f_brambles', brambles), wild('f_vine_up', vineUp), wild('f_nl_climbing_vine', cableVine),
  wild('f_algae_green', algae([0x2c6a20, 0x56a434, 0xb0e468])), wild('f_algae_red', algae([0x5e1620, 0xa03038, 0xe88a78])), wild('f_sea_lettuce', seaLettuce), wild('f_bladderwrack', bladderwrack), wild('f_kelp_sugar', kelp), wild('f_beach_seaweed', driftline),
  wild('f_leaves_pile', leafPile), wild('f_flower_fungal', fungalFlower(false)), wild('f_flower_marloss', fungalFlower(true), { seed: 'f_flower_fungal' }), wild('f_alien_weed_1', coilWeed), wild('f_alien_weed_3', trunkWeed),
];
