// Shared shapes of the redrawn wear items: straps, soft bodies, surfaces and borrowed armour drawings.
import { V, fill, layers, pl, shade } from './redo-kit.js';
import { add } from './lowpoly.js';
import { HEADS } from './gap-armor-heads.js';
import { LIMBS } from './gap-armor-limbs.js';
import { TORSOS } from './gap-armor-torso.js';
import { EXTRAS } from './gap-armor-extras.js';

export { V };
const M = (m) => (Array.isArray(m) ? m : pl(m));
const dist = (a, b) => a.distanceTo(b);
/** A quad turned to face `out`. */
export const face = (pts, out, side = 'front') => {
  const [a, b, c, d = c] = pts, n = c.clone().sub(a).cross(d.clone().sub(b));
  return { p: n.dot(out) < 0 ? [...pts].reverse() : pts, side, wm: Math.max(dist(a, b), dist(c, d), 1e-4), hm: Math.max(dist(b, c), dist(a, d), 1e-4) };
};
const tidy = (pts) => pts.filter((q, i) => dist(q, pts[(i + 1) % pts.length]) > 1e-6);

/**
 * A strap through [x, z, y] points. Lying flat its width w is level; o.stand puts it on edge.
 * o.closed joins the ends; o.w may be a function of 0…1 along it.
 */
export function strap(k, pts, w, t, m, o = {}) {
  m = M(m);
  const n = pts.length, closed = o.closed, P = pts.map(([x, z, y = 0]) => V(x, y, z)), rows = P.map((q, i) => {
    const a = P[closed ? (i + n - 1) % n : Math.max(0, i - 1)], b = P[closed ? (i + 1) % n : Math.min(n - 1, i + 1)];
    const d1 = q.clone().sub(a).setY(0).normalize(), d2 = b.clone().sub(q).setY(0).normalize(), d = d1.clone().add(d2);
    if (d.length() < 1e-6) d.copy(d1.length() ? d1 : d2); d.normalize();
    const s = V(-d.z, 0, d.x), c = Math.max(.5, Math.abs((d1.length() ? d1 : d2).dot(d))), W = (typeof w === 'function' ? w(i / (n - 1)) : w), half = (o.stand ? t : W) / 2 / c, h = o.stand ? W : t;
    const l = q.clone().addScaledVector(s, -half), r = q.clone().addScaledVector(s, half), up = V(0, h, 0);
    return { l, r, L: l.clone().add(up), R: r.clone().add(up), s, d };
  });
  const f = [], Y = V(0, 1, 0);
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = rows[i], b = rows[(i + 1) % n];
    f.push(face([a.L, a.R, b.R, b.L], Y, 'top'), face([a.l, a.r, b.r, b.l], V(0, -1, 0), 'bottom'), face([a.L, b.L, b.l, a.l], a.s.clone().negate(), 'left'), face([a.R, b.R, b.r, a.r], a.s, 'right'));
  }
  if (!closed) for (const [r, e] of [[rows[0], -1], [rows[n - 1], 1]]) f.push(face([r.L, r.R, r.r, r.l], r.d.clone().multiplyScalar(e), 'front'));
  add(k.p, k._(o.name ?? 'strap'), f, m[0], k.o(m)); return k.res(o.res);
}
/** Points of an oval [x, z] from angle a0 to a1 (turns, 0 = +x, .25 = +z). */
export const arc = (cx, cz, rx, rz, a0 = 0, a1 = 1, n = 18, y = 0) => Array.from({ length: Math.abs(a1 - a0) >= 1 ? n : n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * 2 * Math.PI; return [cx + Math.cos(a) * rx, cz + Math.sin(a) * rz, y]; });
/** Smooth curve through control points of any size. */
export const smooth = (pts, per = 4) => { const out = []; for (let i = 0; i < pts.length - 1; i++) { const [a, b, c, d] = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(pts.length - 1, i + 2)]]; for (let j = 0; j < per; j++) { const t = j / per; out.push(b.map((_, q) => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t ** 3))); } } out.push(pts.at(-1)); return out; };

/** A closed skin from fn(u, v): u from pole to pole, v once round. o.flip turns it inside out; o.open leaves the ends open. */
export function skin(k, fn, [nu, nv], m, o = {}) {
  m = M(m);
  const g = Array.from({ length: nu + 1 }, (_, i) => Array.from({ length: nv }, (_, j) => V(...fn(i / nu, j / nv)))), f = [];
  const c = V(0, 0, 0); let count = 0; for (const r of g) for (const q of r) { c.add(q); count++; } c.multiplyScalar(1 / count);
  for (let i = 0; i < nu; i++) { const mid = o.axis ? g[i].concat(g[i + 1]).reduce((s, q) => s.add(q), V(0, 0, 0)).multiplyScalar(.5 / nv) : c;
    for (let j = 0; j < nv; j++) {
      const q = tidy([g[i][j], g[i][(j + 1) % nv], g[i + 1][(j + 1) % nv], g[i + 1][j]]); if (q.length < 3) continue;
      const out = q.reduce((s, e) => s.add(e), V(0, 0, 0)).multiplyScalar(1 / q.length).sub(mid); if (o.flip) out.negate();
      f.push(face(q, out, j % 2 ? 'front' : 'back'));
    } }
  if (o.caps) for (const [r, q] of [[g[0], g[1]], [g[nu], g[nu - 1]]]) { const a = r.reduce((s, e) => s.add(e), V(0, 0, 0)).multiplyScalar(1 / nv), b = q.reduce((s, e) => s.add(e), V(0, 0, 0)).multiplyScalar(1 / nv); for (let j = 0; j < nv; j++) f.push(face(tidy([a, r[j], r[(j + 1) % nv]]), a.clone().sub(b), 'top')); }
  add(k.p, k._(o.name ?? 'skin'), f, m[0], k.o(m)); return k.res(o.res);
}
const pw = (x, e) => Math.sign(x) * Math.abs(x) ** e;
/** A soft rounded body standing on y: half sizes rx, rz, height h. e: 1 = round, .3 = boxy (up and round). warp(x, y, z) moves points (relative to the body, y 0…h). */
export function soft(k, [x, y, z], [rx, h, rz], m, { ev = .5, eh = .5, nu = 6, nv = 16, warp, ...o } = {}) {
  return skin(k, (u, v) => { const a = (u - .5) * Math.PI, b = v * 2 * Math.PI, r = Math.max(0, Math.cos(a)) ** ev; const q = [rx * r * pw(Math.cos(b), eh), h / 2 + h / 2 * pw(Math.sin(a), ev), rz * r * pw(Math.sin(b), eh)]; const [X, Y, Z] = warp ? warp(...q) : q; return [x + X, y + Y, z + Z]; }, [nu, nv], m, o);
}
/** A tube of cloth or leather through [x, y, z] points with radii; round, never faceted at the joints. r(t) or number; sq flattens it. */
export function hose(k, pts, r, m, o = {}) {
  const P = pts.map((q) => V(...q)), n = P.length, R = typeof r === 'function' ? r : () => r;
  const f = P.map((q, i) => { const d = P[Math.min(n - 1, i + 1)].clone().sub(P[Math.max(0, i - 1)]).normalize(), s = Math.abs(d.y) > .95 ? V(1, 0, 0) : V(0, 1, 0).cross(d).normalize(), u = d.clone().cross(s).normalize(); return { q, s, u }; });
  return skin(k, (u, v) => { const i = Math.round(u * (n - 1)), a = v * 2 * Math.PI, e = f[i], w = R(i / (n - 1)), p = e.q.clone().addScaledVector(e.s, Math.cos(a) * w).addScaledVector(e.u, Math.sin(a) * w * (o.sq ?? 1)); return [p.x, p.y, p.z]; }, [n - 1, o.n ?? 7], m, { axis: true, caps: true, ...o });
}
/** A flat sheet with a wavy surface: fn(u, v) → [x, y, z], t thick. */
export function cloth(k, fn, [nu, nv], t, m, o = {}) {
  m = M(m); const g = Array.from({ length: nu + 1 }, (_, i) => Array.from({ length: nv + 1 }, (_, j) => V(...fn(i / nu, j / nv)))), f = [], Y = V(0, 1, 0), dn = (q) => q.clone().add(V(0, -t, 0));
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const q = [g[i][j], g[i][j + 1], g[i + 1][j + 1], g[i + 1][j]]; f.push(face(q, Y, 'top'), face(q.map(dn), V(0, -1, 0), 'bottom')); }
  const edge = (a, b, c) => f.push(face([a, b, dn(b), dn(a)], a.clone().sub(c).setY(0), 'edge'));
  for (let i = 0; i < nu; i++) { edge(g[i][0], g[i + 1][0], g[i][1]); edge(g[i][nv], g[i + 1][nv], g[i][nv - 1]); }
  for (let j = 0; j < nv; j++) { edge(g[0][j], g[0][j + 1], g[1][j]); edge(g[nu][j], g[nu][j + 1], g[nu - 1][j]); }
  add(k.p, k._(o.name ?? 'cloth'), f, m[0], k.o(m)); return k.res(o.res);
}
/** A square frame buckle standing (axis 'z' or 'x') or lying ('y'). */
export function buckle(k, x, y, z, w, h, r, m, axis = 'y', o = {}) {
  const q = (a, b) => (axis === 'y' ? [x + a, y, z + b] : axis === 'z' ? [x + a, y + b, z] : [x, y + b, z + a]), a = w / 2, b = h / 2;
  k.path([q(-a, -b), q(a, -b), q(a, b), q(-a, b), q(-a, -b)], r, m, { n: 4, name: 'buckle' }); if (o.prong !== false) k.rod(q(0, -b), q(0, b), r * .8, m, { n: 4, name: 'prong' }); return k;
}
const ROWS = [...HEADS, ...LIMBS, ...TORSOS, ...EXTRAS];
/** The drawing the armour lane made for `id` (metres), for a redrawn relative of it. extra(k) adds to it. */
export const borrow = (id, extra, drop) => (k) => { for (const [test, , draw] of ROWS) { const m = id.match(test); if (m) { draw(k.p, id, m, id); if (drop) for (let i = k.p.blocks.length; i--;) if (drop.test(k.p.blocks[i].name)) k.p.blocks.splice(i, 1); extra?.(k); return; } } throw new Error(`no armour drawing ${id}`); };
/** Leather and cloth with a line of stitches along the edges. */
export const stitched = (hex, thread = shade(hex, 1.5), opts = {}) => [layers(M(hex)[0], (c, x, y, w, h) => { for (let i = 2; i < w - 2; i += 3) { fill(c, x + i, y + 1, 2, 1, thread); fill(c, x + i, y + h - 2, 2, 1, thread); } }), opts];
/** Same recipe for the sizes of an item: 'id' → { id, xl_id, xs_id } scaled. */
export const sizes = (id, mm, draw, names = [`xl_${id}`, `xs_${id}`], res) => ({ [id]: [mm, draw, res], [names[0]]: [mm * 1.1, draw, res], [names[1]]: [mm * .9, draw, res] });
/** Mirrors what was drawn since block n0 left to right. */
export const mirror = (k, n0) => { for (const b of k.p.blocks.slice(n0)) for (const f of b.faces) f.p = f.p.map((q) => V(-q.x, q.y, q.z)).reverse(); };
