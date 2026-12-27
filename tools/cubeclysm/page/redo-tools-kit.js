// Shapes shared by the redrawn tools. Hand tools lie flat round y = 0, the grip at −X, the working end at +X; units are mm.
import { me, pl, wd } from './redo-kit.js';

export const PI = Math.PI;
export const EDGE = me(0xdfe5e8), BRONZE2 = me(0xb08440), BRONZE_EDGE = me(0xdcb468), ASH = wd(0xb08a58), DARKWOOD = wd(0x6a4630), CORD = pl(0xc8b48a), RED = pl(0xb83430);
export const arc = (cx, cz, r, a0, a1, n = 8, sq = 1) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + Math.cos(a) * r, cz + Math.sin(a) * r * sq]; });
export const circle = (cx, cz, r, n = 12, sq = 1) => arc(cx, cz, r, 0, 2 * PI * (n - 1) / n, n - 1, sq);
export const at = (list, t) => { if (!Array.isArray(list)) return list; const f = t * (list.length - 1), i = Math.min(list.length - 2, Math.floor(f)); return list[i] + (list[i + 1] - list[i]) * (f - i); };
/** The outline of a band along a line of points: a and b are the offsets to its left and right (a number, or values spread along it). */
export function band(pts, a, b) {
  const n = pts.length, side = (w, s) => pts.map((p, i) => { const q = pts[Math.max(0, i - 1)], r = pts[Math.min(n - 1, i + 1)], dx = r[0] - q[0], dz = r[1] - q[1], l = Math.hypot(dx, dz) || 1, o = at(w, i / (n - 1)) * s; return [p[0] - dz / l * o, p[1] + dx / l * o]; });
  return [...side(a, 1), ...side(b, -1).reverse()];
}
/** A flat piece centred on y (0). */
export const flat = (k, pts, t, m, name, o = {}) => k.plate(pts, (o.y ?? 0) - t / 2, t, m, { ...o, name });
/** A blade along a line of points, sharp on the left (−a) side: a thick back and a thin bright edge. */
export function blade(k, pts, back, edge, t, m, em = EDGE, name = 'blade') {
  flat(k, band(pts, back, Array.isArray(edge) ? edge.map((v) => v * .45) : edge * .45), t, m, name);
  flat(k, band(pts, Array.isArray(edge) ? edge.map((v) => -v * .4) : -edge * .4, edge), t * .35, em, `${name} edge`);
}
/** A round stick along X; rows [[x, r], …]. */
export const stick = (k, rows, m, name = 'haft', o = {}) => k.turn(rows, m, { y: 0, n: 8, name, ...o });
/** Turns of cord round a stick lying along X. */
export const lash = (k, x, r, n, m = CORD, w = 5) => { for (let i = 0; i < n; i++) k.lie('x', x + i * w * 1.15, 0, 0, r, w, m, { n: 8, name: 'cord' }); };
/** An axe head round the haft at x: eye [length, thickness], cutting to z = −reach with an edge from x − lo to x + hi. */
export function axeHead(k, x, [ew, et], reach, lo, hi, m, em = EDGE, { neck = .4, nw = .8, bow = .1, poll = 0 } = {}) {
  const z1 = -reach * neck, zb = -reach * .86, w = ew * nw / 2;
  k.box(x, -et / 2, poll / 2, ew, et, et * 1.3 + poll, m, { name: 'head', b: et * .12 });
  k.hull([...[-ew / 2, ew / 2].flatMap((a) => [[x + a, et / 2, -et * .5], [x + a, -et / 2, -et * .5]]), ...[-w, w].flatMap((a) => [[x + a, et * .32, z1], [x + a, -et * .32, z1]])], m, { name: 'head' });
  const curve = (z, k1, t) => [-1, -.5, 0, .5, 1].flatMap((s) => { const a = s < 0 ? s * lo * k1 : s * hi * k1, c = z - reach * bow * (1 - s * s); return t ? [[x + a, t, c], [x + a, -t, c]] : [[x + a, 0, c]]; });
  k.hull([...[-w, w].flatMap((a) => [[x + a, et * .32, z1], [x + a, -et * .32, z1]]), ...curve(zb, .93, et * .1)], m, { name: 'head' });
  k.hull([...curve(zb, .93, et * .1), ...curve(-reach, 1, 0)], em, { name: 'head edge' });
}
/** A spike from the head at x to z (either side). */
export const pick = (k, x, w, t, z0, z1, m, { dx = 0, tw = 2 } = {}) => k.hull([[x - w / 2, t / 2, z0], [x + w / 2, t / 2, z0], [x - w / 2, -t / 2, z0], [x + w / 2, -t / 2, z0], [x + dx - tw, 1, z1], [x + dx + tw, 1, z1], [x + dx - tw, -1, z1], [x + dx + tw, -1, z1]], m, { name: 'head spike' });
/** Two flat scales and rivets round a tang from x0 to x1. */
export function scales(k, pts, t, m, rivets = [], rm = me(0xc8ced2)) { flat(k, pts, t, m, 'grip'); for (const [x, z, r = 3] of rivets) k.cyl(x, -t / 2 - .6, z, r, t + 1.2, rm, { n: 8, name: 'rivet' }); }
