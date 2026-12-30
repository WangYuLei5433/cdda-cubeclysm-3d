// Shrubs: branching stems and cards of leaves with holes, then what each bears. A harvested one is
// the same bush (same seed) without its fruit and flowers.
import { GOLD, Low, SHAPES, TAU, UP, bush, canes, face, mix, polar, rng, shade, sum, tone, tones, v } from './foliage-low.js';

const SRC = 'tools/cubeclysm/page/low-shrubs.js';
export const plant = (id, build, { seed = id, source = SRC, ...more } = {}) => ({ id, source, ...more, build: (p) => { p.seed = seed; const L = new Low(p); build(L, p); L.done(); } });

// --- what a bush bears: each drawn at a point of its skin, looking out ------------------------------------------------
/** Round fruit scattered in a picture, each on its stalk from the middle of the upper edge. */
const bunch = (seed, { r, k, hex, dust, tight = 1, stalk = 0x5d6b38 }) => (g) => {
  const q = rng(seed), P = tones(hex), pts = [];
  for (let n = 0; pts.length < k && n < 400; n++) { const a = q() * TAU, d = Math.sqrt(q()) * tight, x = g.w / 2 + Math.cos(a) * d * (g.w / 2 - r - .5), y = g.h * .56 + Math.sin(a) * d * (g.h * .42 - r); if (pts.every(([X, Y]) => Math.hypot(X - x, Y - y) > r * 1.55)) pts.push([x, y]); }
  pts.sort((a, b) => a[1] - b[1]); for (const [x, y] of pts) g.line(g.w / 2, 0, x, y - r * .5, stalk);
  pts.forEach(([x, y], i) => { g.ball(x, y, r, P.map((c) => shade(c, i % 3 ? 1 : 1.14))); if (dust) g.dot(x, y + r * .4, dust); });
};
/** A cone of florets, broad below: lilac. */
const florets = (seed, pal) => (g) => { const q = rng(seed); for (let i = 0; i < g.w * g.h * .5; i++) { const y = g.h * (1 - (i / (g.w * g.h * .5)) ** 1) * .96, t = 1 - y / g.h, w = g.w / 2 * Math.min(1, .55 + t * 3) * (1 - t ** 1.6) + .8, x = g.w / 2 + (q() - .5) * 2 * w, k = .2 + q() * .6 - (x / g.w - .5) * .5; const c = tone(pal, k); g.dot(x, y, c); g.dot(x + 1, y, shade(c, .92)); g.dot(x, y + 1, shade(c, .86)); } };
const cross = (L, c, axis, w, h, pic, n = 2, turn = 0) => { const u = axis.clone().normalize(), a = (Math.abs(u.y) > .9 ? v(1, 0, 0) : UP).clone().cross(u).normalize(); for (let i = 0; i < n; i++) { const f = a.clone().applyAxisAngle(u, turn + i * Math.PI / n); L.both(() => L.card(c, f, u, w, h, pic, { normal: () => sum(UP, u, .5).normalize() })); } };

const BEAR = {
  berries: (L, { at, out }, { hex, r = 3, k = 5, size = .13, dust, tight }) => { const px = Math.round(size * 96), P = [0, 1].map((i) => L.pic(`berries${hex}${i}`, px, px, bunch(`${L.seed}${i}`, { r, k, hex, dust, tight }))), c = sum(at, UP, -.02), N = { normal: () => sum(out, UP, .5).normalize() }; L.both(() => { L.card(c, out, UP, size, size, P[0], N); L.card(sum(c, out, -.01), out.clone().applyAxisAngle(UP, 1.5), UP, size, size, P[1], N); }); },
  /** A heavy double rose: three cups of petals, each tighter and lighter, on a green calyx. */
  rose: (L, { at, out }, { hex, R = .075 }) => {
    const P = tones(hex), a = sum(out, UP, .4), petals = { wide: 9, shape: SHAPES.round, pal: P };
    L.cone(at, a, R, .28, L.pic('rose0', 20, 20, face({ rings: [{ ...petals, n: 6, k: .3 }] })), { sides: 5 });
    L.cone(sum(at, out, .01), a, R * .72, .75, L.pic('rose1', 16, 16, face({ rings: [{ ...petals, n: 5, k: .55, turn: .5 }, { ...petals, wide: 6, n: 4, r1: .6, k: .8 }], eyePal: tones(shade(hex, .6)), er: .14 })), { sides: 5, turn: .5 });
  },
  panicle: (L, { at, out }, { hex, size = .24 }) => { const P = L.pic('panicle', 13, 24, florets(L.seed, tones(hex))), a = sum(out, UP, 1.1).normalize(); cross(L, sum(at, a, size * .34), a, size * .56, size, P, 2, at.x * 9); },
  umbel: (L, { at, out }, { hex, R = .08, k = 9, r = 2 }) => { const pal = tones(hex), P = L.pic(`umbel${hex}`, 20, 20, (g) => { const q = rng(`u${hex}`), n = Math.round(k * 2.4); for (let i = 0; i < n; i++) { const a = i * GOLD, d = Math.sqrt(i / n) * (g.w / 2 - r); g.ball(g.w / 2 + Math.cos(a) * d, g.h / 2 + Math.sin(a) * d, r, pal.map((c) => shade(c, .85 + q() * .3)), false); } }); L.cone(sum(at, out, .02), sum(out, UP, .8), R, -.25, P, { sides: 6 }); },
  /** A mophead: a ball of four-petalled florets. */
  globe: (L, { at, out }, { hex, hex2 = hex, R = .11 }) => {
    const P = L.pic('globe', 30, 15, (g) => { const q = rng(`${L.seed}g`); for (let i = 0; i < 70; i++) { const x = q() * g.w, y = q() * g.h, c = mix(shade(hex, .72 + q() * .45), hex2, q() * .6); for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1], [-1, 0], [0, -1]]) g.dot(x + a, y + b, shade(c, a + b > 0 ? .9 : 1.08)); g.dot(x, y, mix(c, 0xffffff, .45)); } }), a = sum(out, UP, .7);
    L.drop(sum(at, out, .01), a, [[-R * .45, R * .5], [0, R], [R * .55, R * .78], [R * .85, 0]], P, { sides: 5, turn: at.x * 7 });
  },
  /** A single fruit with grains or seeds, hanging point down under its cap. */
  drop: (L, { at, out }, { hex, R = .03, long = 1.3, seeds, ground }) => {
    const P = tones(hex), pic = L.pic(`drop${hex}`, 12, 8, (g) => { for (let j = 0; j < g.h; j++) for (let i = 0; i < g.w; i++) g.dot(i, j, seeds ? ((i + (j % 4 ? 0 : 2)) % 4 === 0 && j % 2 === 0 ? seeds : tone(P, .35 + j / g.h * .5)) : tone(P, (i + j) % 2 ? .3 + j * .03 : .62 + j * .04)); }), c = sum(at, out, R * .5); if (ground) c.y = R * long; const d = ground ? sum(out, UP, -.4) : sum(out, UP, -.15);
    L.drop(c, d, [[-R * long * .6, R * .55], [-R * long * .1, R], [R * long, 0]], pic, { sides: 4, turn: at.z * 5 }); const cap = L.pic('cap', 10, 10, face({ rings: [{ n: 5, wide: 3, shape: 'lance', pal: [0x3f6a2c, 0x5a8c3a, 0x86b454] }] })); L.cone(sum(c, d.clone().normalize(), -R * long * .62), d.clone().negate(), R * (ground ? 1.25 : .85), -.35, cap, { sides: 4 });
  },
  /** A round fruit with a shine: marloss pomes, glowberries. */
  pome: (L, { at }, { hex, R = .04, lit }) => {
    const P = tones(hex), pic = L.pic(`pome${hex}`, 12, 9, (g) => { for (let j = 0; j < g.h; j++) for (let i = 0; i < g.w; i++) g.dot(i, j, tone(P, .95 - j / g.h * .75 + ((i * 3 + j) % 5 === 0 ? .08 : 0))); for (const i of [2, 8]) { g.dot(i, 2, 0xffffff); g.dot(i + 1, 2, mix(hex, 0xffffff, .6)); } }), draw = () => L.drop(sum(at, UP, -R * .4), UP, [[-R, R * .25], [-R * .35, R * .95], [R * .45, R * .85], [R * .95, 0]], pic, { sides: 5, turn: at.x * 9 });
    if (lit) L.glows(draw); else draw();
  },
  flower: (L, { at, out }, { hex, R = .035, n = 5, eye = 0xe8c840, wide = 5 }) => L.cone(sum(at, out, .02), sum(out, UP, .6), R, .2, L.pic(`flower${hex}`, 13, 13, face({ rings: [{ n, wide, shape: SHAPES.round, pal: tones(hex), k: .6 }], eye, er: .22 })), { sides: 5 }),
};
export const fruits = (L, list, picked, skin, tips) => { if (!picked) for (const f of list) for (let i = 0; i < f.n; i++) BEAR[f.kind](L, f.tips ? tips[i % tips.length] : f.ground ? { at: polar(i * GOLD, f.ground * (.6 + L.r() * .5)), out: polar(i * GOLD, 1) } : skin(f.lo, f.hi, f.off), f); };

const B = (kind, hex, n, more) => ({ kind, hex, n, ...more });
const SHRUBS = {
  t_shrub: { h: 1.0, w: 1.0, pal: [0x35552a, 0x5a8238, 0x93b456], leaf: { len: 11, wide: 6, step: 5, shoots: 5 } },
  t_shrub_blueberry: { h: .62, w: .95, pal: [0x2f5636, 0x4f7f46, 0x8db468], leaf: { len: 9, wide: 5, step: 4.4, shoots: 5 }, size: .3, clumps: 7, bear: [B('berries', 0x4058b4, 16, { r: 2.6, k: 5, size: .13, lo: -.1, hi: .75, dust: 0xa8b6e4 })] },
  t_shrub_rose: { h: 1.0, w: 1.0, pal: [0x244824, 0x427236, 0x86ae52], leaf: { len: 9, wide: 6, step: 5.5, shoots: 5, set: 'pair', lean: 1.1 }, clumps: 5, n: 5, canes: { n: 3, reach: .4, h: 1.0, hex: 0x5f7a40, thorns: 2 }, bear: [B('rose', 0xc0202c, 11, { lo: .1, hi: .95, off: 1.06 }), B('rose', 0xc0202c, 4, { tips: true, R: .065 })] },
  t_shrub_hobblebush: { h: .9, w: 1.1, pal: [0x3c6a2c, 0x639a3e, 0xa4c864], leaf: { len: 17, wide: 13, shape: 'round', step: 9, shoots: 3, set: 'pair', veins: true, open: .9 }, size: .44, clumps: 6, n: 5, bear: [B('umbel', 0xc4283a, 14, { lo: .3, hi: .95, R: .085, k: 8, r: 2 })] },
  t_shrub_strawberry: { h: .3, w: .9, pal: [0x34682a, 0x58923a, 0x9cc85c], leaf: { len: 9, wide: 8, shape: 'saw', step: 9, shoots: 3, set: 'whorl', open: .8 }, size: .24, clumps: 8, n: 4, foot: .1, thick: .008, bear: [B('drop', 0xe02430, 9, { ground: .42, seeds: 0xf4d880, R: .034 }), B('flower', 0xf8f6ee, 7, { lo: .4, hi: .95 })] },
  t_shrub_hydrangea: { h: 1.0, w: 1.05, pal: [0x2c5a30, 0x4a8240, 0x8cb85c], leaf: { len: 14, wide: 9, shape: 'saw', step: 7, shoots: 4, set: 'pair' }, size: .4, clumps: 6, n: 5, bear: [B('globe', 0x5f86dc, 10, { lo: .1, hi: .95, hex2: 0xb48ae0, R: .11 })] },
  t_shrub_chokeberry: { h: 1.2, w: .95, pal: [0x2f5a28, 0x4c7e34, 0x8ab050], leaf: { len: 10, wide: 6, step: 5, shoots: 5 }, clumps: 7, n: 6, bear: [B('berries', 0x2c2438, 16, { r: 2.6, k: 5, lo: -.1, hi: .8, dust: 0x8a84a4 })] },
  t_shrub_raspberry: { h: .85, w: .95, pal: [0x3c682c, 0x629440, 0xa4c468], leaf: { len: 10, wide: 7, shape: 'saw', step: 8, shoots: 4, set: 'whorl' }, clumps: 5, n: 4, size: .42, skirt: 5, canes: { n: 4, reach: .42, h: .95, hex: 0x9a6a4e }, bear: [B('drop', 0xe0305a, 11, { seeds: 0xff9ab0, R: .036, long: 1.15, off: 1.2, lo: .1, hi: .9 })] },
  t_shrub_blackberry: { h: .95, w: 1.05, pal: [0x274c26, 0x406c32, 0x7a9e4a], leaf: { len: 11, wide: 7, shape: 'saw', step: 8, shoots: 4, set: 'whorl' }, clumps: 5, n: 4, size: .43, skirt: 5, canes: { n: 4, reach: .46, h: 1.05, hex: 0x6e3c42 }, bear: [B('drop', 0x2e2042, 8, { seeds: 0x8a78ac, R: .037, long: 1.15, off: 1.2, lo: .1, hi: .9 }), B('drop', 0xb02c40, 3, { seeds: 0xe07080, R: .032, long: 1.15, off: 1.2, lo: .1, hi: .9 })] },
  t_shrub_huckleberry: { h: .72, w: .85, pal: [0x3c5a2c, 0x6e8a3c, 0xb87a4c], leaf: { len: 7, wide: 4, step: 3.6, shoots: 6 }, size: .3, clumps: 7, n: 6, bear: [B('berries', 0x2a2c58, 16, { r: 2.3, k: 3, size: .1, dust: 0x7a80b8 })] },
  t_shrub_peanut: { h: .42, w: .85, pal: [0x3e6e2a, 0x68a03c, 0xb0d064], leaf: { len: 8, wide: 6, step: 5.5, shoots: 4, set: 'pair' }, size: .28, clumps: 7, n: 5, foot: .1, thick: .01, bear: [B('drop', 0xd0a468, 9, { ground: .42, seeds: 0x9a7440, R: .026, long: 1.6 }), B('flower', 0xf4cc34, 7, { lo: .2, hi: .9, R: .03, n: 4 })] },
  t_shrub_spicebush: { h: 1.2, w: 1.1, pal: [0x527a2c, 0x82a63e, 0xc8d86c], leaf: { len: 12, wide: 6, step: 5, shoots: 6 }, size: .46, foot: .1, clumps: 6, n: 7, bear: [B('berries', 0xd02a24, 15, { r: 2.2, k: 3, size: .1 })] },
  t_shrub_autumn_olive: { h: 1.35, w: 1.25, pal: [0x4e6a50, 0x7c9674, 0xccd6b8], leaf: { len: 10, wide: 4, step: 4.4, shoots: 5 }, size: .42, clumps: 7, n: 6, bear: [B('berries', 0xd0483a, 18, { r: 1.9, k: 7, dust: 0xf4b0a0 })] },
  t_shrub_abstract: { h: .9, w: .95, pal: [0x3a5a2c, 0x64883c, 0xa0bc5c], leaf: { len: 9, wide: 7, shape: 'round', step: 5, shoots: 5 } },
  t_alien_meadow_shrub_2: { h: .92, w: .98, pal: [0x35184a, 0x5e2e78, 0xa468b8], bark: 0x4a3444, grass: [0x5a2a30, 0x8a3e42, 0xc06a60], leaf: { len: 11, wide: 6, step: 5, shoots: 5 }, bear: [B('berries', 0xeeeae0, 16, { r: 2.4, k: 6, lo: 0, hi: .85 })] },
  t_marloss: { h: .86, w: .92, pal: [0x86647e, 0xbe98b2, 0xf2dce6], bark: 0x8d8086, grass: false, leaf: { len: 10, wide: 6, step: 4.8, shoots: 5 }, clumps: 6, bear: [B('pome', 0xf0388e, 9, { R: .055, lo: 0, hi: .8, off: 1.08 })], still: true },
  t_shrub_grape: { h: .95, w: 1.0, pal: [0x35552a, 0x57793a, 0x86a552], leaf: { len: 10, wide: 6, step: 5, shoots: 5 }, clumps: 5, n: 4, size: .42, canes: { n: 5, reach: .46, h: 1.05, hex: 0x6a4a34, thick: .012, size: .22, leaf: { len: 14, wide: 13, shape: 'lobed', step: 11, shoots: 3, veins: true, open: 1 }, pal: [0x4c7a2a, 0x7eac3e, 0xc0dc70] }, bear: [B('berries', 0x5a2a7c, 14, { r: 2.4, k: 13, size: .18, tight: .9, dust: 0xa88cd0, lo: -.1, hi: .8, off: 1.2 })] },
  t_shrub_lilac: { h: 1.25, w: 1.15, pal: [0x36602f, 0x568a40, 0x8fba5e], leaf: { len: 12, wide: 8, shape: 'heart', step: 6, shoots: 4, set: 'pair' }, size: .42, clumps: 6, n: 6, bear: [B('panicle', 0xb27acc, 19, { lo: .15, hi: .95, off: .98 })] },
};
export const LOW_SHRUBS = Object.entries(SHRUBS).flatMap(([id, { bear = [], canes: C, still, ...s }]) => { const make = (picked) => (L) => { const skin = bush(L, s), tips = C && canes(L, { leaf: s.leaf, pal: s.pal, ...C }); fruits(L, bear, picked, skin, tips); }; return [plant(id, make(false)), ...(bear.length && !still ? [plant(`${id}_harvested`, make(true), { seed: id })] : [])]; });
