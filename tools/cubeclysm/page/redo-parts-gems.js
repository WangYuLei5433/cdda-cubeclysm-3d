// Cut stones: every gem its own cut and colour, resting on its pavilion.
import { fill, flat, gl, gw, pat, pl, recipes, shade } from './redo-kit.js';

const T = 2 * Math.PI;
/** Outline by cut: points on the girdle, radius 1 along the long side. */
const oval = (n, a, b, p = 1) => Array.from({ length: n }, (_, i) => { const t = (i + .5) * T / n, c = Math.cos(t), s = Math.sin(t); return [Math.sign(c) * Math.abs(c) ** p * a, Math.sign(s) * Math.abs(s) ** p * b]; });
const CUT = {
  round: oval(12, 10, 10), oval: oval(12, 11, 8), cushion: oval(12, 10, 9, .6), princess: [[-9, -9], [9, -9], [9, 9], [-9, 9]],
  step: [[-11, -5], [-8, -8], [8, -8], [11, -5], [11, 5], [8, 8], [-8, 8], [-11, 5]], baguette: [[-12, -4], [-10.6, -5.6], [10.6, -5.6], [12, -4], [12, 4], [10.6, 5.6], [-10.6, 5.6], [-12, 4]],
  pear: [[13, 0], [7, -5], [1, -8], [-5, -7.6], [-8.6, -4], [-9.6, 0], [-8.6, 4], [-5, 7.6], [1, 8], [7, 5]], marquise: [[14, 0], [8, -4.6], [0, -6.6], [-8, -4.6], [-14, 0], [-8, 4.6], [0, 6.6], [8, 4.6]],
  trillion: [[11, 0], [4, -6], [-6, -10], [-8.6, 0], [-6, 10], [4, 6]], hex: oval(6, 10, 10), heart: [[-10, 0], [-2, -7], [5, -10], [9, -7], [8, -2], [6, 0], [8, 2], [9, 7], [5, 10], [-2, 7]],
};
const lay = (k, fn, a = .3) => k.at([0, 0, 0], [-.42, a, .12], () => fn());
/** Facets one by one, each its own shade, so that a small stone sparkles without a mirror. */
const cut = (shape, hex, { table = .58, crown = 3.4, deep = 8, step = 0, alt = null } = {}) => (k) => lay(k, () => {
  const P = CUT[shape], n = P.length, at = (i, s, y) => [P[i % n][0] * s, y, P[i % n][1] * s];
  const rows = step ? [[table, crown], [.8, crown * .6], [1, 0], [1, -.8], [.72, -deep * .5], [.3, -deep]] : [[table, crown], [1, 0], [1, -.8], [.5, -deep * .56], [.04, -deep]];
  rows.slice(1).forEach(([s1, y1], j) => { const [s0, y0] = rows[j]; for (let i = 0; i < n; i++) { const f = [.72, 1.28, .92, 1.5, .82, 1.1][(i * 5 + j * 2) % 6], c = shade(alt && (i + j) % 3 === 0 ? alt : hex, f); k.hull([at(i, s0, y0), at(i + 1, s0, y0), at(i, s1, y1), at(i + 1, s1, y1), [0, (y0 + y1) / 2 * .8, 0]], pl(c), { name: 'facet' }); } });
  k.hull(P.flatMap((_, i) => [at(i, table, crown), at(i, table * .9, crown + .12), at(i, table * .9, 0)]), pat(shade(hex, 1.2), (c, x, y, w, h) => { for (let i = 0; i < w; i++) { fill(c, x + i, y + (i * .6 | 0) % h, 2, 2, shade(hex, 1.9)); } }), { name: 'table' });
});
const dome = (rx, rz, h, m, more) => (k) => k.at([0, 0, 0], [-.3, .3, 0], () => { k.lathe([[0, 0], [9.4, 0], [10, 1], [9.4, h * .5], [7.4, h * .82], [4, h * .97], [0, h]], m, { n: 16, scale: [rx / 10, rz / 10] }); k.ball(-rx * .3, h * .86, -rz * .34, 1.7, .5, 1, pl(0xffffff), { n: 7, k: 3 }); more?.(k); });
const spots = (cs) => (c, x, y, w, h) => { for (let i = 0; i < w * h / 7; i++) fill(c, x + (i * 29) % w, y + (i * 17 + (i >> 3)) % h, 2, 2, cs[i % cs.length]); };
const bands = (cs) => (c, x, y, w, h) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) fill(c, x + i, y + j, 1, 1, cs[Math.floor((j + Math.sin(i * .5) * 1.4 + 20) / 1.6) % cs.length]); };
export const GEMS = recipes({
  diamond: [18, cut('round', 0xdcecf4, { table: .56, alt: 0xb0d0f0 }), 48], ruby: [18, cut('oval', 0xd01838)], sapphire: [18, cut('cushion', 0x2050c8)], emerald: [18, cut('step', 0x18a058, { step: 1, table: .6 })],
  citrine: [18, cut('pear', 0xf0b828)], garnet: [18, cut('hex', 0x8a1826)], peridot: [18, cut('trillion', 0x9ccc38)], alexandrite: [18, cut('cushion', 0x2c8a70, { alt: 0x8a3c90 })], amethyst: [18, cut('heart', 0x8a48c8)], aquamarine: [18, cut('baguette', 0x80dce0, { step: 1, table: .7, deep: 6 })],
  blue_topaz: [18, cut('princess', 0x50a8f0)], tourmaline: [18, cut('marquise', 0xf06a94, { alt: 0x58b070 })],
  malachite: [18, dome(11, 8.6, 6, pat(0x1c8a58, bands([0x1c8a58, 0x46b87c, 0x0e5c3a, 0x2ca068])))], opal: [18, dome(11, 8, 6, pat(0xf0ece4, spots([0xf0ece4, 0x9ce0d0, 0xf0ece4, 0xf4b0c0, 0xe0ecf4, 0xf0e0a0, 0xa8c4f4])))], onyx: [18, dome(9, 9, 5, pl(0x1a1a20), (k) => k.ring(0, 1.4, 0, 9.4, .7, pl(0xd8d4cc), { n: 16, k: 4 }))],
  pearl: [12, (k) => { k.ball(0, 9, 0, 9, 9, 9, pl(0xf4ece4), { n: 16, k: 10 }); k.ball(3, 14.6, -5.4, 2, 1.6, 1, pl(0xffffff), { n: 8, k: 3 }); }],
  ephemeral_gem: [32, (k) => { const v = gl(0x050508), V0 = [flat(0x050508), { glow: true }], e = gw(0x7a60c8), P = CUT.hex; k.at([0, 0, 0], [.15, .3, .1], () => { const r = (s, y) => P.map(([x, z]) => [x * s, y, z * s]), R = [r(.45, 12), r(1, 4), r(1, -3), r(.3, -15)]; for (let j = 0; j < 3; j++) k.hull([...R[j], ...R[j + 1]], V0, { name: 'void' }); for (const q of R) q.forEach((a, i) => k.rod(a, q[(i + 1) % 6], .28, e, { n: 4 })); for (let j = 0; j < 3; j++) R[j].forEach((a, i) => { if ((i + j) % 2) k.rod(a, R[j + 1][i], .24, e, { n: 4 }); }); for (const i of [0, 2, 4]) { const a = R[1][i], b = R[2][i], c = [(a[0] + b[0]) / 2, .5, (a[2] + b[2]) / 2]; k.ball(...c, .8, 1.6, .8, e, { n: 5, k: 3 }); } }); void v; }],
  black_glass_shard: [75, (k) => { const g = pl(0x101218), s = pl(0x2c3444), e = pl(0x5a6a88); k.at([0, 0, 0], [0, .35, 0], () => { k.hull([[-38, 0, 4], [-20, 0, -10], [14, 0, -9], [40, 0, 2], [8, 0, 11], [-34, 3, 4], [-18, 7, -4], [12, 8, -2], [10, 5, 6]], g); k.hull([[-18, 7.05, -4], [12, 8.05, -2], [-34, 3.05, 4], [-17, 7.3, -3.4], [11, 8.3, -1.6]], s); k.rod([-20, .6, -10], [14, .6, -9], .5, e, { n: 4 }); k.rod([14, .6, -9], [40, .5, 2], .5, e, { n: 4 }); k.rod([12, 8, -2], [40, .5, 2], .4, e, { n: 4 }); }); k.at([20, 0, 20], [0, -.5, 0], () => k.hull([[-10, 0, 2], [0, 0, -5], [9, 0, 1], [-1, 3, 0], [0, 0, 5]], g)); }],
}, 'redo-parts-gems.js');
