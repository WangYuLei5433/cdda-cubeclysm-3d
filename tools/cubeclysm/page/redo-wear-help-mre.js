// MRE entrees (food lane): the brown pouch slit open like a tray, each with its own dish in it (cm).
import { fd, sp } from './redo-food-kit.js';
import { me, pl, recipes, shade } from './redo-kit.js';
import { cloth, hose, skin, smooth, soft } from './redo-wear-kit.js';

const POUCH = pl(0x9a8260), FOIL = me(0xc4c8c8), SPOON = pl(0x6a4a34);
const pw = (x, e) => Math.sign(x) * Math.abs(x) ** e;
const ringAt = (v, rx, rz, e = .42) => { const a = v * 2 * Math.PI; return [rx * pw(Math.cos(a), e), rz * pw(Math.sin(a), e)]; };
/** The opened pouch: brown outside, foil inside, the cut flap folded back, a brown spoon. */
const pouch = (k, sauce, { fill = 1.75, spoon = true } = {}) => {
  skin(k, (u, v) => { const [x, z] = ringAt(v, 8.6 + u * 1, 5.6 + u * .9); return [x, u * 2.3 + (u ? Math.sin(v * 44) * .14 : 0), z]; }, [1, 24], POUCH, { axis: true, name: 'pouch' });
  skin(k, (u, v) => { const [x, z] = ringAt(v, 8.4 + u * 1.1, 5.4 + u * 1); return [x, .3 + u * 2.02 + (u ? Math.sin(v * 44) * .14 : 0), z]; }, [1, 24], FOIL, { axis: true, flip: true, caps: false, name: 'foil lining' });
  k.plate(Array.from({ length: 24 }, (_, i) => ringAt(i / 24, 8.6, 5.6)), 0, .3, POUCH, { name: 'pouch bottom' });
  for (const s of [-1, 1]) k.box(s * 10.3, 1.9, 0, 1.9, .28, 11.4, POUCH, { b: .05, name: 'sealed end' });
  cloth(k, (u, v) => [(v - .5) * 17.4, 2.3 + Math.sin(u * 2.6) * 2.4 - u * 1.2, 6 + u * 5.6 + Math.sin(v * 9) * .25], [4, 6], .22, FOIL, { name: 'folded flap' });
  if (sauce) k.plate(Array.from({ length: 24 }, (_, i) => ringAt(i / 24, 8.95, 5.92)), 1.25, fill - 1.25, sauce, { name: 'sauce' });
  if (spoon) { k.at([-1, 0, -9.4], [0, .06, 0], (q) => { q.box(3.4, .25, 0, 11, .35, .9, SPOON, { b: .1, name: 'spoon handle' }); soft(q, [-3.6, .1, 0], [2.3, .75, 1.35], SPOON, { eh: 1, nu: 4, nv: 10, name: 'spoon bowl' }); }); }
};
/** n places spread over the tray without a visible grid. */
const spots = (k, n, rx = 7.2, rz = 4.4) => Array.from({ length: n }, (_, i) => { const a = i * 2.39996 + 1, r = Math.sqrt((i + .5) / n); return [Math.cos(a) * r * rx + (k.r() - .5) * .8, Math.sin(a) * r * rz + (k.r() - .5) * .6, k.r() * 6.28, k.r()]; });
const Y = 1.7;
// Pieces: (k, x, z, turn, chance)
const P = {
  chunk: (m, s = 1) => (k, x, z, a, r) => k.at([x, Y - .3, z], [0, a, .15], (q) => q.box(0, 0, 0, 2.3 * s, (1.2 + r * .4) * s, 1.7 * s, m, { b: .32 * s, name: 'chunk' })),
  strip: (m) => (k, x, z, a, r) => k.at([x, Y + .3, z], [0, a, .1], (q) => hose(q, [[-2.2, 0, 0], [-.7, .5 + r * .3, .4], [.8, .4, -.2], [2.2, 0, .3]], .75, m, { n: 6, sq: .55, name: 'strip' })),
  bean: (m) => (k, x, z, a) => k.at([x, Y + .1, z], [0, a, 0], (q) => { q.ball(-.32, 0, 0, .55, .45, .45, m, { k: 3, n: 7, name: 'bean' }); q.ball(.32, 0, .16, .55, .45, .45, m, { k: 3, n: 7, name: 'bean' }); }),
  ball: (m, s = 1) => (k, x, z) => k.ball(x, Y + .7 * s, z, 1.55 * s, 1.4 * s, 1.55 * s, m, { k: 5, n: 10, name: 'ball' }),
  pea: (m, s = .55) => (k, x, z) => k.ball(x, Y + .1, z, s, s * .9, s, m, { k: 3, n: 7, name: 'pea' }),
  dice: (m, s = .9) => (k, x, z, a) => k.at([x, Y - .1, z], [.2, a, .1], (q) => q.box(0, 0, 0, s, s * .8, s, m, { b: .1, name: 'diced' })),
  slice: (m, rim, R = 1.25) => (k, x, z, a, r) => k.at([x, Y, z], [.25 * (r - .5), 0, .3], (q) => { q.cyl(0, 0, 0, R, .4, rim, { n: 12, name: 'slice rim' }); q.cyl(0, .38, 0, R * .82, .08, m, { n: 12, name: 'slice' }); }),
  leaf: (m) => (k, x, z, a) => k.at([x, Y + .35, z], [0, a, .2], (q) => q.plate([[-1.1, 0], [-.3, -.6], [.6, -.5], [1.2, 0], [.5, .5], [-.4, .55]], 0, .16, m, { name: 'leaf' })),
  mac: (m) => (k, x, z, a) => k.at([x, Y + .3, z], [0, a, .1], (q) => q.ring(0, 0, 0, .85, .42, m, { from: 0, to: 3.4, n: 4, k: 6, name: 'macaroni' })),
  penne: (m) => (k, x, z, a, r) => k.at([x, Y + .3, z], [0, a, r * .5 - .25], (q) => { q.lie('x', 0, 0, 0, .55, 2.6, m, { n: 7, name: 'penne' }); for (const s of [-1, 1]) q.lie('x', s * 1.32, 0, 0, .34, .06, pl(shade(0xe8c878, .55)), { n: 7, name: 'penne hole' }); }),
  tort: (m) => (k, x, z, a) => k.at([x, Y + .4, z], [0, a, 0], (q) => { q.ring(0, 0, 0, .95, .52, m, { n: 8, k: 6, name: 'tortellini' }); q.hull([[-1, 0, .9], [1, 0, .9], [0, .1, 2.1], [0, .7, 1.1]], m, { name: 'tortellini fold' }); }),
  ravi: (m, sauce) => (k, x, z, a, r) => k.at([x, Y - .1, z], [.08, a * .1 - .3, r * .3 - .15], (q) => { q.box(0, 0, 0, 3.5, .34, 3.5, m, { b: .05, name: 'ravioli edge' }); soft(q, [0, .1, 0], [1.3, 1.1, 1.3], m, { eh: .5, nu: 4, nv: 12, name: 'ravioli pillow' }); q.ball(.2, 1.1, 0, .9, .2, .6, sauce, { k: 3, n: 8, name: 'sauce' }); }),
  tail: (m) => (k, x, z, a) => k.at([x, Y + .2, z], [0, a, 0], (q) => q.ring(0, .2, 0, 1.1, .58, m, { from: 0, to: 4.3, n: 6, k: 7, name: 'curled tail meat' })),
};
const mix = (...list) => (k) => { const all = list.flatMap(([n, fn]) => Array.from({ length: n }, (_, i) => [(i + .5) / n, fn])).sort((a, b) => a[0] - b[0]), s = spots(k, all.length); all.forEach(([, fn], i) => fn(k, ...s[i])); };
/** Long noodles in loops; flat for fettuccine. */
const noodles = (m, n, r, sq = 1) => (k) => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, x = Math.cos(a) * 2.8, z = Math.sin(a) * 1.4, R = 3.2 + (i % 3) * .7, y = Y + .1 + (i % 4) * .34; hose(k, Array.from({ length: 8 }, (_, j) => { const b = a + j * .74; return [x + Math.cos(b) * R, y + Math.sin(j * 1.7) * .2, z + Math.sin(b) * R * .62]; }), r, m, { n: 5, sq, name: 'noodle' }); } };
const all = (...f) => (k) => f.forEach((q) => q(k));
const heap = (m, h = 1.3, rx = 6.4, rz = 3.8) => (k) => k.lump(0, Y - .3, 0, rx, h, rz, m, { name: 'heap' });
const C = { beef: fd(0x6a3f28), roast: fd(0x7a4a30), chicken: fd(0xe0c294), carrot: pl(0xe07a2c), pea: pl(0x6a9a3c), pepper: pl(0xc23a2a), green: pl(0x4c8a36), corn: pl(0xf0c83c), black: pl(0x33262a), kidney: pl(0x7a2a22), pinto: pl(0xb07a50), potato: pl(0xe4cc88), mush: pl(0xcdb494), stem: pl(0x9a7c5c), rice: pl(0xf0ead8), pasta: pl(0xeccd84), white: pl(0xf0ece0), lemon: pl(0xf2dc4a), onion: pl(0xe8e0c8) };
const S = { tomato: fd(0xb23a22), chili: fd(0x8a3420), brown: fd(0x5c3820), gravy: fd(0x8a6038), bbq: fd(0x5a2416), cream: fd(0xeee2c0), green: fd(0x7f9a44), cheese: fd(0xe8a63c), broth: fd(0xd8b060), soy: fd(0x4a2c18), pesto: fd(0x5f8a38) };
/** A square of pizza lying in the pouch. */
const pizza = (tops) => (k) => { k.box(0, .5, 0, 14.4, 1.3, 9, fd(0xd09a54), { b: .4, name: 'crust' }); k.box(0, 1.75, 0, 12.8, .22, 7.5, S.tomato, { b: .05, name: 'tomato' }); k.plate(Array.from({ length: 22 }, (_, i) => { const [x, z] = ringAt(i / 22, 5.9 + (i % 3) * .22, 3.3 + (i % 2) * .25, .5); return [x, z]; }), 1.95, .3, sp(0xf2cc6a, [0xd89a40, 0xf8e09a], .25), { name: 'melted cheese' }); tops(k); };
const disc = (list, m, r = 1.15) => (k) => { for (const [x, z] of list) { k.cyl(x, 2.24, z, r, .24, m, { n: 12, name: 'topping' }); for (const [a, b] of [[.3, .3], [-.4, .1], [.1, -.5]]) k.box(x + a * r, 2.46, z + b * r, .22, .06, .22, pl(0xe08a6a), { b: 0, name: 'fat fleck' }); } };
/** Soft tacos: tortilla folded over a filling. */
const taco = (fillings) => (k) => { for (const z of [-2.5, 2.6]) k.at([z * .2, Y - .2, z], [0, .08, 0], (q) => { const m = sp(0xecd49a, [0xc89858, 0xf4e4b8], .15); for (const s of [-1, 1]) q.at([0, 0, s * .2], [s * .42, 0, 0], (w) => w.at([0, 0, 0], [Math.PI / 2, 0, 0], (p) => p.plate(Array.from({ length: 13 }, (_, i) => { const a = i / 12 * Math.PI; return [Math.cos(a) * 5.4, -Math.sin(a) * 3.6]; }), 0, .28, m, { name: 'tortilla' }))); for (let i = 0; i < 12; i++) { const x = -4.2 + i * .76, y = Math.sqrt(1 - (x / 5.2) ** 2) * 2.9; q.lump(x, y - .3, (i % 3 - 1) * .5, .8, .75, .75, fillings[i % fillings.length], { name: 'filling' }); } }); };
const DISH = {
  mre_asianbeef: [S.soy, mix([7, P.strip(C.beef)], [5, P.leaf(C.green)], [5, P.dice(C.pepper, 1.2)], [4, P.slice(C.carrot, C.carrot, .9)])],
  mre_bbqbeef: [S.bbq, all(heap(S.bbq, 1.4), mix([15, P.strip(fd(0x7a3420))]))],
  mre_beef: [S.gravy, (k) => { for (let i = 0; i < 5; i++) k.at([-5 + i * 2.5, Y - .3, 0], [0, .1, .32], (q) => { q.box(0, 0, 0, 2.9, .7, 7.2, C.roast, { b: .2, name: 'brisket slice' }); q.box(0, .06, -3.5, 2.7, .6, .6, pl(0xe4cfa8), { b: .1, name: 'fat edge' }); q.box(0, .1, 3.5, 2.8, .64, .5, C.beef, { b: .1, name: 'bark edge' }); }); }],
  mre_beefstew: [S.gravy, mix([7, P.chunk(C.beef)], [4, P.chunk(C.potato, .9)], [5, P.slice(C.carrot, C.carrot, 1)], [6, P.pea(C.pea)])],
  mre_beeftaco: [S.chili, taco([C.beef, C.beef, pl(0xf0b83c), C.beef, C.pepper])],
  mre_veggy: [S.tomato, taco([C.corn, C.black, C.green, C.pepper])],
  mre_cheesepizza: [null, pizza((k) => { for (const [x, z, a] of [[-3, -1.4, .3], [2.4, 1.2, 1.4], [4, -1.6, .9], [-1, 1.8, 2.2]]) k.lump(x, 2.2, z, 1, .3, .8, pl(0xf8e8b0), { name: 'melted cheese' }); })],
  mre_pizza: [null, pizza(disc([[-4, -1.7], [-.6, -1.9], [3.2, -1.6], [-2.4, 1.5], [1.4, 1.4], [4.7, 1.5]], pl(0xb03020)))],
  mre_cheesetort: [S.tomato, mix([9, P.tort(C.pasta)])],
  mre_chicken: [S.broth, all(mix([13, P.chunk(C.chicken, .95)]), (k) => { k.lie('x', 1, 1, -12.2, .85, 15, fd(0x6a2c1c), { n: 9, name: 'beef stick' }); for (const s of [-1, 1]) k.ball(1 + s * 7.5, 1, -12.2, .7, .75, .75, fd(0x6a2c1c), { name: 'beef stick end' }); })],
  mre_chickenburritobowl: [C.rice, mix([6, P.chunk(C.chicken, .8)], [7, P.bean(C.black)], [6, P.pea(C.corn, .45)], [5, P.dice(C.pepper, .9)], [12, P.pea(C.rice, .4)])],
  mre_chickennoodle: [S.broth, all(noodles(C.pasta, 5, .4, .5), mix([5, P.chunk(C.chicken, .8)], [6, P.slice(C.carrot, C.carrot, .8)], [4, P.pea(C.pea)]))],
  mre_chickenpesto: [S.pesto, mix([11, P.penne(pl(0xb8c068))], [5, P.chunk(C.chicken, .85)], [4, P.leaf(C.green)])],
  mre_chilibeans: [S.chili, mix([20, P.bean(C.kidney)], [5, P.dice(C.beef, 1)], [3, P.dice(C.pepper, .8)])],
  mre_chilimac: [S.chili, mix([14, P.mac(C.pasta)], [6, P.dice(C.beef, 1)], [4, P.bean(C.kidney)])],
  mre_hashbrownbacon: [C.potato, (k) => { for (const x of [-4.6, .2]) { k.box(x, Y - .3, .9, 4.5, 1.3, 7, sp(0xd8a04c, [0xb87c30, 0xf0cc80], .4), { b: .45, name: 'hash brown' }); for (let i = 0; i < 6; i++) k.at([x + (k.r() - .5) * 3, Y + 1, .9 + (k.r() - .5) * 5], [0, k.r() * 3, 0], (q) => q.box(0, 0, 0, 1.6, .2, .28, pl(0xf0d088), { b: 0, name: 'potato shred' })); } for (const x of [4.4, 6.8]) { cloth(k, (u, v) => [x + (v - .5) * 2, Y + .7 + Math.sin(u * 15) * .45, (u - .5) * 9], [12, 1], .3, [(c, X, y, w, h) => { [0x8a2c20, 0xe4b08c, 0xa03a28, 0xe8bc98, 0x8a2c20].forEach((q, i) => { c.fillStyle = `#${q.toString(16).padStart(6, '0')}`; c.fillRect(X + w * i / 5, y, w / 5 + 1, h); }); }, {}], { name: 'bacon' }); } }],
  mre_hotdog: [S.tomato, all(mix([16, P.bean(C.pinto)]), (k) => { for (let i = 0; i < 4; i++) { const z = -3.6 + i * 2.4; hose(k, smooth([[-6.6, 2.9, z], [-6.1, 2.9, z], [0, 3.05, z + .25], [6.1, 2.9, z], [6.6, 2.9, z]], 2), (t) => (t < .02 || t > .98 ? .5 : 1), fd(0xb4543a), { n: 9, name: 'frankfurter' }); } })],
  mre_lemontuna: [pl(0xe8dcae), all(mix([12, P.chunk(pl(0xd8b494), .85)], [18, P.dice(pl(0x2f2a26), .26)]), (k) => { for (const [x, z] of [[-4.6, -2], [3.8, 1.4]]) k.at([x, Y + 1.5, z], [-.25, 0, .1], (q) => { q.cyl(0, 0, 0, 1.9, .35, C.lemon, { n: 14, name: 'lemon slice' }); q.cyl(0, .34, 0, 1.6, .05, pl(0xfaf4d0), { n: 14, name: 'lemon pith' }); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; q.ball(Math.cos(a) * .95, .38, Math.sin(a) * .95, .42, .1, .42, C.lemon, { k: 3, n: 6, name: 'lemon segment' }); } }); })],
  mre_lobstermedley: [S.cream, mix([5, P.tail(sp(0xf2b8a0, [0xd8482e], .4))], [5, P.chunk(sp(0xf6e8dc, [0xe06a48], .3), .85)], [4, P.slice(C.white, C.white, 1)], [5, P.leaf(C.green)])],
  mre_macaronimarinara: [S.tomato, mix([20, P.mac(C.pasta)], [4, P.leaf(C.green)])],
  mre_maplesausage: [fd(0x8a4a18), (k) => { for (const [x, z] of [[-4.4, 0], [.4, .3], [5, -.1]]) { k.cyl(x, Y - .2, z, 2.6, 1.2, sp(0x8a5232, [0x6a3a22, 0xa87048], .4), { n: 14, name: 'sausage patty' }); k.lump(x + .3, Y + .9, z - .3, 1.6, .28, 1.2, [fd(0xc87420)[0], {}], { name: 'maple syrup' }); } }],
  mre_meatball: [S.tomato, mix([8, P.ball(sp(0x7a4426, [0x5c3018, 0x94583a], .4), 1.05)], [4, P.leaf(C.green)])],
  mre_mexicanchickenstew: [fd(0xc05a24), mix([7, P.chunk(C.chicken, .9)], [6, P.bean(C.black)], [6, P.pea(C.corn)], [5, P.dice(C.green, 1)])],
  mre_mushroomfettuccine: [S.cream, all(noodles(C.pasta, 7, .62, .25), mix([7, (k, x, z, a) => k.at([x, Y + 1.3, z], [0, a * .3, 0], (q) => { q.plate([[-1.5, 0], [-1.3, -.8], [-.5, -1.3], [.5, -1.3], [1.3, -.8], [1.5, 0], [.45, 0], [.5, 1.3], [-.5, 1.3], [-.45, 0]], 0, .4, C.stem, { name: 'mushroom slice' }); q.plate([[-1.2, -.15], [-1, -.75], [0, -1.1], [1, -.75], [1.2, -.15], [.28, -.1], [.3, 1.1], [-.3, 1.1], [-.28, -.1]], .38, .08, C.white, { name: 'mushroom flesh' }); })]))],
  mre_pepperjackbeef: [S.gravy, (k) => { for (const [x, z] of [[-3.8, .1], [3.8, -.1]]) { k.cyl(x, Y - .3, z, 3.6, 1.3, sp(0x6e4028, [0x52301c, 0x8a5838], .4), { n: 16, name: 'beef patty' }); k.at([x, Y + 1.02, z], [0, .5, 0], (q) => q.box(0, 0, 0, 5, .3, 5, sp(0xf4e2a4, [0xc83a2a, 0x4c8a36], .1), { b: .1, name: 'pepper jack slice' })); } }],
  mre_ratatouille: [S.tomato, (k) => { const m = [[pl(0xe8e4b0), C.green], [pl(0xe8d4a4), pl(0x4a2a4c)], [pl(0xd8492e), pl(0xa8281c)], [pl(0xf0d060), pl(0xc89a28)]]; for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) { const [a, b] = m[(i + r) % 4]; k.at([-6.2 + i * 1.5, Y + .2, -2.4 + r * 4.6], [0, 0, .75], (q) => { q.cyl(0, 0, 0, 2.1, .5, b, { n: 12, name: 'vegetable rim' }); q.cyl(0, .48, 0, 1.75, .07, a, { n: 12, name: 'vegetable slice' }); }); } }],
  mre_ravioli: [S.tomato, (k) => { [[-5, -1.9], [-1, -2.1], [3, -1.8], [6.2, 1.2], [-3.6, 2], [1.5, 2.1]].forEach(([x, z], i) => P.ravi(C.pasta, S.tomato)(k, x, z, i, (i * .37) % 1)); }],
  mre_sfettuccine: [S.cream, all(noodles(pl(0x8fae5a), 8, .62, .25), mix([7, P.leaf(pl(0x2f6a30))], [4, P.dice(C.white, .8)]))],
  mre_southwestbeef: [fd(0x9a4822), mix([6, P.chunk(C.beef, .9)], [8, P.bean(C.black)], [7, P.pea(C.corn)], [5, P.dice(C.pepper, 1)])],
  mre_spaghetti: [S.tomato, all(noodles(C.pasta, 9, .32), (k) => { k.lump(0, Y + .9, 0, 4, 1.4, 2.6, sp(0xb23a22, [0x6a3f28, 0xc85030], .4), { name: 'meat sauce' }); })],
};
const TABLE = { mre_chocolate_cake: [140, (k) => { cloth(k, (u, v) => [(v - .5) * 14, .35 + Math.abs(Math.sin(v * 11)) * .5 * (Math.abs(u - .5) > .4 ? 1 : .2) + (Math.abs(v - .5) > .45 ? .9 : 0), (u - .5) * 11.5], [8, 10], .15, FOIL, { name: 'opened foil wrapper' }); k.box(.3, .5, .2, 10.4, 1.3, 7.6, sp(0xd0964e, [0xb87c38, 0xe4b470], .3), { b: .35, name: 'pastry' }); k.box(.3, 1.76, .2, 8.4, .25, 5.6, pl(0x5a2f1c), { b: .1, name: 'chocolate icing' }); for (let i = 0; i < 14; i++) k.at([.3 + (k.r() - .5) * 7.4, 2, .2 + (k.r() - .5) * 4.6], [0, k.r() * 3, 0], (q) => q.box(0, 0, 0, .7, .14, .2, pl([0xf0e8d8, 0xd86a5a, 0xe8c040][i % 3]), { b: 0, name: 'sprinkle' })); for (const z of [-3.1, 3.5]) for (let i = 0; i < 9; i++) k.box(-4.3 + i * 1.15, 1.76, z, .4, .06, .6, pl(0xa06a30), { b: 0, name: 'crimp' }); k.at([-5.2, .55, -3.6], [0, .5, 0], (q) => q.box(0, 0, 0, 2, .9, 1.6, pl(0x3e2014), { b: .3, name: 'filling crumb' })); }] };
for (const [id, [sauce, draw]] of Object.entries(DISH)) TABLE[id] = [210, (k) => { pouch(k, sauce, { spoon: id !== 'mre_chicken' }); draw(k); }];
export const HELP_MRE = recipes(TABLE, 'redo-wear-help-mre.js');
