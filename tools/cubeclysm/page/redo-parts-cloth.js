// Sheets of cloth, leather, fur and rubber as they lie on a shelf: folded squares, rolled lengths, patches.
import { STEEL, cl, dn, fill, flat, kn, layers, me, mix, pat, pl, recipes, rng, shade } from './redo-kit.js';

const T = Math.PI * 2;
const weave = (a, b, step = 2) => pat(a, (x, i0, y, w, h) => { for (let j = 0; j < h; j++) for (let i = j % 2; i < w; i += step) fill(x, i0 + i, y + j, 1, 1, b); });
const twill = (a, b) => pat(a, (x, i0, y, w, h) => { for (let j = 0; j < h; j++) for (let i = j % 4; i < w; i += 4) fill(x, i0 + i, y + j, 2, 1, b); });
const furry = (c, spots) => pat(c, (x, a, y, w, h) => { for (let j = 0; j < h; j += 2) for (let i = (j * 3) % 5; i < w; i += 3) fill(x, a + i, y + j, 1, 2, spots && (Math.floor(i / 9) + Math.floor(j / 7)) % 3 === 0 ? spots : shade(c, [.7, 1.25, .85][(i + j) % 3])); });
const grainy = (c) => pat(c, (x, a, y, w, h) => { const r = rng(`g${c}`); for (let i = 0; i < w * h / 14; i++) fill(x, a + Math.floor(r() * w), y + Math.floor(r() * h), 2, 1, shade(c, r() > .5 ? 1.12 : .86)); });
const ribbed = (c) => pat(c, (x, a, y, w, h) => { for (let i = 0; i < w; i += 3) fill(x, a + i, y, 1, h, shade(c, 1.18)); });
const ripstop = (c) => pat(c, (x, a, y, w, h) => { for (let i = 0; i < w; i += 6) fill(x, a + i, y, 1, h, shade(c, 1.25)); for (let j = 0; j < h; j += 6) fill(x, a, y + j, w, 1, shade(c, 1.25)); });
/** Squares of odd offcuts, stitched. */
const quilt = (cs) => pat(cs[0], (x, a, y, w, h) => { const n = 4, m = 3; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const X = Math.round(a + i * w / n), Y = Math.round(y + j * h / m), W = Math.ceil(w / n), H = Math.ceil(h / m); fill(x, X, Y, W, H, cs[(i * 2 + j * 3 + i * j) % cs.length]); for (let q = 1; q < H; q += 3) fill(x, X, Y + q, 1, 1, 0xf0e8d0); for (let q = 1; q < W; q += 3) fill(x, X + q, Y, 1, 1, 0xf0e8d0); } });

/** Material: [paint, thickness of one layer, colour of the back and edges]. */
const MAT = {
  canvas: [weave(0xb0a070, 0x94865a), 3.4, 0x94865a], cotton: [weave(0xe4dcc8, 0xcfc6b0), 2.4, 0xcfc6b0], denim: [twill(0x3e5e8c, 0x6484ae), 4, 0x8ea4c0], faux_fur: [furry(0xd878a8, 0x7a58b8), 9, 0xe8d8e0],
  felt: [grainy(0x4a8a5a), 5, 0x3e764c], fur: [furry(0x8a6444, 0x5c402c), 9, 0xd8b894], kevlar: [weave(0xe0c040, 0xb89628), 3, 0xb89628], leather: [grainy(0x8a5430), 4, 0xc09468],
  lycra: [ribbed(0xc03a5c), 2.2, 0x9a2c48], neoprene: [grainy(0x2a2d32), 7, 0x3a78a0], nomex: [twill(0xc8b48c, 0xb09c74), 3, 0xa89468], nylon: [ripstop(0xd86a28), 2, 0xb45420],
};
const PATCH = {
  canvas: [0xb0a070, 0x94865a, 0xc4b688, 0x8a8c5c], cotton: [0xe4dcc8, 0x9ab4cc, 0xd8a0a0, 0xb8c8a0, 0xe8d090], denim: [0x3e5e8c, 0x6484ae, 0x2a4066, 0x88a4c8], faux_fur: [0xd878a8, 0x58a8c8, 0xe0c050, 0x8a68c8],
  felt: [0x4a8a5a, 0xb84838, 0xd0a83c, 0x40609a], fur: [0x8a6444, 0x5c402c, 0xb89068, 0x6a6460], kevlar: [0xe0c040, 0xb89628, 0xc8b058, 0x9a8430], leather: [0x8a5430, 0x5c3a24, 0xa87244, 0x3c2c24],
  lycra: [0xc03a5c, 0x3a5ac0, 0x40a078, 0x4a3a5a], neoprene: [0x2a2d32, 0x3a78a0, 0x4a4e54, 0xc85a30], nomex: [0xc8b48c, 0x9a8a68, 0x8a9058, 0xb8a078], nylon: [0xd86a28, 0x3a7ac0, 0x5a8a3a, 0xc0b030],
};
/** Folded in half and half again, the fold rounded toward the front, one corner turned back. */
const foldedSheet = (m, t, back, n = 4) => (k) => {
  const b = Math.min(1.6, t * .4), edge = pl(back);
  for (let i = 0; i < n; i++) k.box(i % 2 * 1.4, i * t, (i % 3) * .9, 78 - i * .8, t * .96, 58 - i * .6, i === n - 1 ? m : i % 2 ? edge : m, { b });
  for (let i = 0; i < n; i += 2) k.lie('x', 0, i * t + t, -29, t, 77, m, { n: 8 });
  const y = n * t - .1;
  k.hull([[-39, y, 29], [-15, y, 29], [-39, y, 7], [-18, y + t * .7, 26], [-36, y + t * .7, 10], [-17, y + t * .7, 9]], edge);
};
/** A length rolled up, its loose end lying flat. */
const rolledSheet = (m, t, back) => (k) => {
  const r = 9 + t * 2, e = pl(back);
  k.lie('x', 0, r, 0, r, 92, m, { n: 14 });
  for (const s of [-1, 1]) for (const [q, c] of [[.8, e], [.5, e]]) k.ring(s * 46, r, 0, r * q, .8 + t * .14, c, { axis: 'x', n: 12, k: 4 });
  k.box(0, 0, -(r * .9 + 30) / 2, 92, t, r * .9 + 30, m, { b: Math.min(1, t * .3) });
};
const pinked = (w, d, n = 9) => { const P = [], z = 2.2; const side = (x0, y0, x1, y1, nx, ny) => { for (let i = 0; i < n * 2; i++) { const t = i / (n * 2), q = i % 2 ? z : 0; P.push([x0 + (x1 - x0) * t - nx * q, y0 + (y1 - y0) * t - ny * q]); } }; side(-w, -d, w, -d, 0, -1); side(w, -d, w, d, 1, 0); side(w, d, -w, d, 0, 1); side(-w, d, -w, -d, -1, 0); return P; };
/** One flat patch with pinked edges, a corner curling up. */
const patchOf = (m, t, back) => (k) => { k.plate(pinked(42, 40), 0, t, m); k.hull([[18, t, -40], [42, t, -40], [42, t, -18], [22, t + 8, -22], [26, t + 10, -19], [20, t + 3, -34], [38, t + 3, -16]], pl(back)); };
const hideFold = (c, under, m) => (k) => { // a whole hide folded over: the flank hangs out
  k.plate([[-44, -26], [-20, -32], [16, -29], [44, -31], [50, -12], [40, 4], [47, 26], [18, 30], [-14, 26], [-42, 31], [-48, 8]], 0, 4, under); k.box(0, 3.6, -2, 80, 4.4, 50, m, { b: 1.4 }); k.lie('x', 0, 6, -27, 5, 80, m, { n: 9 }); k.plate([[-40, -26], [40, -26], [43, -6], [34, 8], [38, 22], [8, 18], [-16, 23], [-41, 19], [-36, 0]], 7.6, 4, m);
};
const t = {};
for (const [n, [m, th, back]] of Object.entries(MAT)) {
  const roll = ['canvas', 'neoprene', 'felt', 'leather'].includes(n), id = `sheet_${n}`;
  if (n !== 'fur') t[id] = [roll ? 230 : 210, (roll ? rolledSheet : foldedSheet)(m, th, back)];
  t[`${id}_patchwork`] = [210, foldedSheet(quilt(PATCH[n]), th, back, 3)];
}
export const CLOTH = recipes({
  ...t,
  canvas_patch: [150, patchOf(weave(0xc8ba90, 0xac9e72), 2, 0xac9e72)], felt_patch: [150, patchOf(grainy(0xe8e4dc), 5, 0xd0ccc4)], nylon: [150, patchOf(ripstop(0xe0e4ea), 1.4, 0xc4ccd6)],
  leather: [150, (k) => { k.plate([[-42, -34], [-10, -39], [30, -36], [42, -20], [38, 10], [43, 32], [12, 38], [-24, 34], [-41, 38], [-38, 4]], 0, 4, grainy(0x8a5430)); k.hull([[14, 4, -37], [42, 4, -22], [36, 4, -4], [16, 11, -14], [24, 12, -12], [14, 6, -30]], pl(0xc09468)); }],
  strap_cotton: [240, (k) => { const m = ribbed(0x4a4e54), y = 3; k.box(-4, 0, -22, 96, y, 15, m, { b: .8 }); k.lie('z', 44, 5, -22, 5, 15, m, { n: 9 }); k.box(4, 7, -22, 80, y, 15, m, { b: .8 }); k.at([-36, 7, -22], [0, 0, 0], () => k.hull([[0, 0, -7.5], [0, 0, 7.5], [-10, -5, 26], [4, -5, 32], [0, 3, -7.5], [0, 3, 7.5], [-10, -2, 26], [4, -2, 32]], m)); k.at([-39, 0, 8], [0, -.35, 0], () => k.box(42, 1, 6, 92, y, 15, m, { b: .8 })); k.at([4, 9, -22], [0, 0, 0], () => { const r = 1.5; for (const x of [-10, 0, 10]) k.rod([x, 2.4, -10], [x, 2.4, 10], r, STEEL, { n: 6 }); for (const z of [-10, 10]) k.rod([-10, 2.4, z], [10, 2.4, z], r, STEEL, { n: 6 }); }); }],
  sheet_kevlar_layered: [280, (k) => { const m = weave(0x7a8a3c, 0x647230), e = pl(0xc8b040); for (let i = 0; i < 8; i++) k.plate([[-32, -44], [32, -44], [40, -34], [40, 36], [32, 44], [-32, 44], [-40, 36], [-40, -34]].map(([x, z]) => [x * (1 - i % 2 * .02), z * (1 - i % 2 * .02)]), i * 1.8, 1.7, i === 7 ? m : i % 2 ? e : m); for (const z of [-30, 0, 30]) for (let i = 0; i < 9; i++) k.box(-32 + i * 8, 14.2, z, 5, .7, 1.4, pl(0xe8dca0), { b: 0 }); for (const x of [-34, 34]) for (let i = 0; i < 8; i++) k.box(x, 14.2, -28 + i * 8, 1.4, .7, 5, pl(0xe8dca0), { b: 0 }); }],
  tanned_hide: [260, hideFold(0, grainy(0xc09468), grainy(0x9a6034))], raw_hleather: [230, hideFold(0, pl(0xb8544c), grainy(0xe0a890))], tanned_pelt: [280, (k) => { hideFold(0, grainy(0xd8b894), furry(0x7a5638, 0x5a3e28))(k); for (let i = 0; i < 24; i++) { const x = -34 + (i * 13) % 70, z = -20 + (i * 7) % 38; k.at([x, 11.4, z], [0, i % 5 * .15, 0], () => k.hull([[-5, 0, -4], [6, 0, -3], [6, 0, 3], [-5, 0, 4], [8, 3.4, 0]], furry(i % 2 ? 0x8a6444 : 0x6c4a30))); } }],
}, 'redo-parts-cloth.js');
