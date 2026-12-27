// Rubber, plastic, foam, clay and cotton wool; and the thread, yarn and solder on their spools.
import { BLACK, bk, cl, flat, gl, gr, kn, me, pat, pl, pp, recipes, shade, speckle, stripes, tag, wd } from './redo-kit.js';

const T = Math.PI * 2, RUB = pl(0x2e3134);
const tread = (k, n, s) => { for (let i = 0; i < n; i++) for (const z of [-15, 0, 15]) { const a = -.62 + (i + .5) * 1.24 / n; k.at([Math.sin(a) * 74 * s, Math.cos(a) * 74 * s - 52 * s, z * s], [0, z ? z * .012 : 0, -a], () => k.box(0, 0, 0, 11 * s, 6 * s, 11 * s, RUB, { b: 1 })); } };
/** A length of wound thread: a flanged spool upright, the loose end trailing. */
const spool = (c, end, label, h = 60) => (k) => {
  k.cyl(0, 0, 0, 24, 5, end, { n: 16 }); k.cyl(0, h - 5, 0, 24, 5, end, { n: 16 });
  k.cyl(0, 5, 0, 20, h - 10, stripes(c, shade(c, .72), 16, false), { n: 16 });
  k.cyl(0, h, 0, 16, .8, label, { n: 14 }); k.cyl(0, h + .2, 0, 5.4, 1, BLACK, { n: 10 });
  k.path([[18, h * .4, -9], [26, h * .2, -16], [31, 1, -20], [40, 1, -14], [48, 1, -22]], .9, pl(c), { n: 5 });
};
/** A cone of industrial thread. */
const cone = (c, core) => (k) => {
  k.lathe([[25, 0], [27, 4], [15, 66], [11, 69], [9, 69]], stripes(c, shade(c, .74), 18, false), { n: 16, name: 'thread' }); k.lathe([[0, 69], [9, 69], [8.4, 78], [6, 78], [6, 70], [0, 70]], core, { n: 14 }); k.cyl(0, -.1, 0, 25, .4, core, { n: 16 });
  for (let i = 0; i < 5; i++) { const y = 10 + i * 11, r = 27 - (y - 4) * .194; k.at([0, y, 0], [.22 * (i % 2 ? 1 : -1), 0, 0], () => k.ring(0, 0, 0, r + .4, .7, pl(shade(c, 1.12)), { n: 16, k: 4 })); }
  k.path([[14, 60, -8], [24, 38, -16], [31, 2, -18], [42, 1, -8]], .8, pl(c), { n: 5 });
};
const ballOf = (c, r, rough) => (k) => {
  k.ball(0, r, 0, r, r, r, rough ? bk(c) : kn(c), { k: 5, n: 12 });
  for (let q = 0; q < 4; q++) k.at([0, r, 0], [[.3, 1.35, .9, -.8][q], [0, .6, 1.9, 2.8][q], [0, .3, 1, .5][q]], () => { for (let i = -2; i <= 2; i++) { const o = i * r * .17; k.ring(0, o, 0, Math.sqrt(r * r - o * o) * 1.005, r * .065, (rough ? bk : cl)(shade(c, i % 2 ? .82 : 1.1)), { n: 12, k: 3 }); } });
  k.path([[r * .5, r * .34, -r * .62], [r * .8, r * .1, -r * .9], [r * 1.2, r * .07, -r], [r * 1.7, r * .07, -r * .5], [r * 2.2, r * .07, -r * .9]], r * .065, (rough ? bk : cl)(c), { n: 5 });
};
export const SOFT = recipes({
  rubber_tire_chunk: [250, (k) => { k.at([0, 0, 0], [0, .1, 0], () => { const P = []; for (const a of [-.66, -.33, 0, .33, .66]) for (const z of [-24, 24]) P.push([Math.sin(a) * 76, Math.cos(a) * 76 - 52, z], [Math.sin(a) * 58, Math.max(0, Math.cos(a) * 58 - 48), z * .94]); k.hull(P, RUB); tread(k, 7, 1); for (const s of [-1, 1]) k.at([s * 45, 0, 0], [0, 0, 0], () => { for (let i = 0; i < 4; i++) k.rod([s * 1, 5 + i * 2.6, -16 + i * 11], [s * 8, 4 + i * 2.6, -17 + i * 11], .9, me(0xb0a080), { n: 4 }); }); }); }],
  chunk_rubber: [110, (k) => { for (const [x, y, z, a, w] of [[0, 0, 0, .2, 74], [6, 15, -2, -.25, 62], [-4, 29, 3, .1, 48]]) k.at([x, y, z], [0, a, 0], () => k.box(0, 0, 0, w, 15, w * .66, pl(y === 15 ? 0x3c4044 : 0x2c2f33), { b: 3 })); k.at([44, 0, 24], [0, .6, 0], () => k.box(0, 0, 0, 22, 12, 15, pl(0x34383c), { b: 2.6 })); }],
  shredded_rubber: [70, (k) => { k.pile(26, 9, pl(0x26282a)); for (let i = 0; i < 44; i++) { const a = i * 2.4, r = 4.6 * Math.sqrt(i); k.at([Math.cos(a) * r, Math.max(0, 9 - r * .3), Math.sin(a) * r], [i % 5 * .2 - .4, i * 1.3, i % 3 * .3 - .3], () => k.box(0, 0, 0, 9 + i % 4 * 2, 1.8, 2.8, pl([0x2e3134, 0x44484c, 0x36393c][i % 3]), { b: .3 })); } }],
  plastic_chunk: [85, (k) => { const m = pl(0x78b4d8); k.plate([[-38, -22], [8, -26], [14, -14], [26, -20], [38, -4], [24, 8], [28, 22], [2, 18], [-8, 27], [-36, 20]], 0, 6, m); for (const x of [-26, -8]) k.box(x, 5.5, -2, 3, 9, 34, m, { b: .4 }); k.box(-16, 5.5, -14, 24, 6, 3, m, { b: .4 }); k.lathe([[7, 5.5], [7, 15], [4, 15], [4, 6]], m, { n: 12, x: 12, z: 2 }); k.at([38, 0, 24], [0, .8, 0], () => k.plate([[-9, -6], [8, -8], [10, 5], [-4, 9]], 0, 5, pl(0x5c98be))); }],
  material_styrofoam_chunk: [120, (k) => { const m = [speckle('foam', 0xf4f4f0, [0xffffff, 0xd8dcda, 0xe4e6e2], .5), {}]; k.box(-6, 0, 0, 74, 26, 50, m, { b: 2 }); k.box(-14, 25, 6, 44, 14, 30, m, { b: 2 }); for (let i = 0; i < 16; i++) k.ball(29 + i % 4 * 2.6 - (i % 2), 4 + (i * 7) % 21, -20 + (i * 11) % 42, 5, 5, 5, m, { k: 3, n: 7 }); for (let i = 0; i < 9; i++) k.ball(44 + (i * 7) % 20, 2.2, -22 + (i * 17) % 48, 2.4, 2.4, 2.4, m, { k: 3, n: 6 }); }],
  clay_lump: [110, (k) => { const m = pl(0x9a6e50), d = pl(0x7c5640); k.at([0, 0, 0], [0, .15, 0], () => { k.hull([[-34, 0, -22], [32, 0, -24], [35, 0, 22], [-32, 0, 24], [-38, 12, -25], [37, 14, -27], [39, 12, 25], [-36, 14, 27], [-32, 34, -20], [22, 38, -21], [24, 36, 19], [-30, 31, 21]], m); k.hull([[18, 20, -24], [34, 22, -20], [32, 20, 20], [16, 22, 23], [14, 38, -18], [12, 38, 16]], pl(0xa87c5c)); for (let i = 0; i < 4; i++) k.at([-24 + i * 9, 33.6 + i * 1.1, -8 + i % 2 * 3], [0, .2, .06], () => k.ball(0, 0, 0, 3.6, 1.6, 8, d, { k: 3, n: 8 })); }); k.ball(46, 11, 20, 13, 11, 12, m, { k: 4, n: 10 }); k.ball(44, 20, 14, 4, 2.4, 5, d, { k: 3, n: 8 }); }],
  cotton_ball: [75, (k) => { const m = [speckle('wool', 0xf8f8f6, [0xffffff, 0xe2e6ea], .4), {}]; for (const [X, Z, Y] of [[-22, 8, 0], [20, 12, 0], [2, -20, 0], [0, 2, 24]]) for (let i = 0; i < 7; i++) { const a = i * 1.05; const c = i === 6; k.ball(X + (c ? 0 : Math.cos(a) * 7), Y + 15 + (c ? 5 : Math.sin(a * 2) * 3.4), Z + (c ? 0 : Math.sin(a) * 7), c ? 11 : 10, c ? 9 : 10, c ? 11 : 10, m, { k: 4, n: 8 }); } }],
  yarn: [110, ballOf(0xf0ece0, 34), 64], grass_yarn: [130, ballOf(0xb0a25a, 34, true), 64],
  thread_canvas: [95, spool(0xd8c8a0, wd(0xa8804e), pp(0xe8dcc0), 56)], thread_kevlar: [130, cone(0xe8c83a, pl(0x2e3236))], thread_nomex: [130, cone(0xd8d0b8, pl(0xb84a2c))],
  solder_wire: [55, (k) => { const m = pl(0x2a5ab0); k.at([0, 22, 0], [Math.PI / 2, 0, 0], () => { for (const y of [-15, 12]) k.lathe([[8, y], [22, y], [22, y + 3], [8, y + 3], [8, y]], m, { n: 18 }); k.lathe([[17, -12], [17, 12]], stripes(0xd0d4d8, 0x8e959c, 9, false, { metal: true }), { n: 18 }); k.lathe([[8, 15], [8, -15]], m, { n: 14 }); k.ring(0, 15.2, 0, 16, 1.6, pl(0xf0f0e8), { n: 18, k: 4 }); }); k.path([[17, 24, 0], [21, 12, -3], [25, 1.2, -8], [36, 1.2, -16], [44, 1.2, -10]], 1.2, me(0xc8ccd0), { n: 6 }); }],
}, 'redo-parts-soft.js');
