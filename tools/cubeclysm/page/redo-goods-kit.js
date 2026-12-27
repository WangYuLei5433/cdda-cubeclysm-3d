// Goods lane: surfaces that carry one picture across several facets (labels round bottles, printed
// pillow bags), and the few bodies most goods are made of. Units are mm, front = −Z.
import { add, V } from './lowpoly.js';
import { fill, me, pl, shade, tag } from './redo-kit.js';

const M = (m) => (Array.isArray(m) ? m : pl(m));
/** A surface pos(u, v) → [x, y, z] of nu × nv quads, one picture across all of it. u runs left to right and v upwards as seen from outside. */
export function grid(k, nu, nv, pos, m, o = {}) {
  m = M(m); const faces = [];
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => V(...pos(a / nu, b / nv)));
    const p = q.filter((a, n) => a.distanceTo(q[(n + 1) % 4]) > 1e-6); if (p.length < 3) continue;
    faces.push({ p, side: `g${i}-${j}`, wm: Math.max(q[0].distanceTo(q[1]), q[3].distanceTo(q[2]), .01), hm: Math.max(q[1].distanceTo(q[2]), q[0].distanceTo(q[3]), .01) });
  }
  const px = m[0].px && ((c, x, y, w, h, s) => { const [i, j] = s.slice(1).split('-').map(Number); for (let a = 0; a < w; a++) for (let b = 0; b < h; b++) fill(c, x + a, y + b, 1, 1, m[0].px((i + (a + .5) / w) / nu, (j + 1 - (b + .5) / h) / nv)); });
  const paint = px || ((c, x, y, w, h, s) => { const [i, j] = s.slice(1).split('-').map(Number); m[0](c, x - i * w, y - (nv - 1 - j) * h, w * nu, h * nv, 'front'); });
  add(k.p, k._(o.name ?? 'surface'), faces, paint, { ...m[1], ...o }); return k.res(o.res);
}
/** A label glued round a lathe body of the same n: `sides` facets of it, centred on the front. */
export const wrap = (k, r, y0, y1, m, { n = 16, sides = 6, r1 = r, scale = [1, 1], lift = 1.01, res = 1.4, x = 0, z = 0 } = {}) => {
  if (n % 4 === 2 && sides % 2 === 0 && sides < n) sides++; // a facet, not an edge, faces the front
  const step = 2 * Math.PI / n, a0 = -Math.PI / 2 + sides * step / 2;
  return grid(k, sides, 1, (u, v) => { const a = a0 - u * sides * step, q = (r + (r1 - r) * v) * lift; return [x + Math.cos(a) * q * scale[0], y0 + (y1 - y0) * v, z + Math.sin(a) * q * scale[1]]; }, m, { res, name: 'label' });
};
/** A round ball: colour(x, y, z) of the point on the unit sphere, or a plain material. u = .5 faces the front. */
export const sphere = (k, R, colour, { nu = 16, nv = 10, x = 0, y = R, z = 0, res = 1.7, opts = {}, sq = 1 } = {}) => {
  const at = (u, v) => { const a = Math.PI / 2 - u * 2 * Math.PI, e = (v - .5) * Math.PI; return [Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)]; };
  return grid(k, nu, nv, (u, v) => { const p = at(u, v); return [x + p[0] * R, y + p[1] * R * sq, z + p[2] * R]; }, typeof colour === 'function' ? [{ px: (u, v) => colour(...at(u, v)) }, opts] : colour, { res: typeof colour === 'function' ? res : 1, name: 'ball' });
};
/** A stuffed or crumpled bag lying flat: w × d, h thick, printed on top. bulge(u, v) 0…1 overrides the pillow shape. */
export function cushion(k, w, d, h, m, o = {}) {
  const { nu = 6, nv = 6, p = .55, y = 0, under = m, flat = .25, wave = 0, res, cx = 0, cz = 0, shape = null } = o;
  const f = (t) => Math.sin(Math.PI * t) ** p, g = o.bulge ?? ((u, v) => f(u) * f(v));
  const n = Array.from({ length: (nu + 1) * (nv + 1) }, () => k.r() - .5), jit = (u, v) => wave * n[Math.round(u * nu) * (nv + 1) + Math.round(v * nv)] * Math.min(1, g(u, v) * 3);
  const sq = shape ?? ((u, v) => [w * (.5 - u), d * (v - .5)]);
  const top = (u, v) => { const [x, z] = sq(u, v); return [cx + x, y + h * flat + h * (1 - flat) * g(u, v) + h * jit(u, v), cz + z]; };
  const bot = (u, v) => { const [x, z] = sq(1 - u, v); return [cx + x, y + h * flat - h * flat * Math.min(1, g(1 - u, v) * 1.6), cz + z]; };
  grid(k, nu, nv, top, m, { res, name: o.name ?? 'bag' }); grid(k, nu, nv, bot, under, { name: o.name ?? 'bag' });
  return k;
}
/** A screw cap with ribs. */
export const cap = (k, x, y, z, r, h, c) => { k.cyl(x, y, z, r, h, pl(c), { n: 14 }); k.cyl(x, y + h * .08, z, r * 1.05, h * .12, pl(shade(c, .8)), { n: 14 }); k.cyl(x, y + h, z, r * .8, h * .06, pl(shade(c, 1.15)), { n: 14 }); return k; };
/** Print with a coloured block, a word and a simple picture under it. */
export const art = (bg, word, ink, draw, size = .3, top = .06) => [(c, x, y, w, h) => { fill(c, x, y, w, h, bg); draw?.(c, x, y, w, h); if (word) { const f = Math.max(5, Math.floor(Math.min(h * size, w * .9 / word.length * 1.6))); c.font = `bold ${f}px monospace`; c.fillStyle = `#${ink.toString(16).padStart(6, '0')}`; c.textBaseline = 'alphabetic'; c.textAlign = 'center'; c.fillText(word, x + w / 2, y + h * top + f * .8, w * .92); c.textAlign = 'left'; } }, {}];
/** A filled disc or ellipse in label pixels. */
export const dot = (c, x, y, rx, ry, hex) => { for (let j = -Math.ceil(ry); j <= ry; j++) { const q = Math.floor(rx * Math.sqrt(Math.max(0, 1 - (j / ry) ** 2))); if (q > 0) fill(c, x - q, y + j, q * 2, 1, hex); } };
export { M, tag };
