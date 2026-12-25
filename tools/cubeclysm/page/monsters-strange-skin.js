// Painted hides for the organic strange monsters: low-poly bodies that carry one continuous picture,
// drawn pixel by pixel (grain, segments, blotches, vessels, wet highlights). u runs along the body,
// v from the back (0) down to the belly (1), both flanks alike.
import { add } from './lowpoly.js';
import { css, mix, rng, shade } from './paint.js';
import { THREE, V, curve } from './monsters-strange-kit.js';

export { mix, shade };

// --- pictures --------------------------------------------------------------------------------------

/** A hide: base colour, `ops` painted in order, block flags (haze, glow, glass, metal). */
export const hide = (hex, ops = [], flags = {}) => ({ hide: true, hex, ops, flags });
/** The same hide with more marks, or in another colour. */
export const more = (h, ...ops) => ({ ...h, ops: [...h.ops, ...ops] });
const pic = (seed, hex, ops, even = false) => (ctx, x, y, w, h) => {
  const r = rng(seed), g = { w, h, r, hex };
  g.px = (i, j, k, a = 1) => { if (i < 0 || j < 0 || i >= w || j >= h) return; ctx.globalAlpha = a; ctx.fillStyle = css(k); ctx.fillRect(x + Math.floor(i), y + Math.floor(j), 1, 1); ctx.globalAlpha = 1; };
  g.dot = (u, v, q, k, a) => { const cx = u * w, cy = v * h; for (let j = Math.floor(cy - q); j <= cy + q; j++) for (let i = Math.floor(cx - q); i <= cx + q; i++) if (Math.hypot(i + .5 - cx, j + .5 - cy) <= Math.max(.71, q)) g.px(i, j, k, a); };
  // Base with a coarse grain: clumps of 2 px in four tones, lit back, dark belly.
  for (let j = 0; j < h; j += 2) for (let i = 0; i < w; i += 2) { const v = (j + 1) / h + (r() - .5) * .16, t = [.88, .96, 1.03, 1.12][Math.floor(r() * 4)] * (even ? 1 : v < .16 ? 1.12 : v > .8 ? .76 : v > .6 ? .9 : 1); ctx.fillStyle = css(shade(hex, t)); ctx.fillRect(x + i, y + j, Math.min(2, w - i), Math.min(2, h - j)); }
  for (const op of ops) op(g);
};
const list = (k) => (Array.isArray(k) ? k : [k]);
/** Segment creases across the body, each with a lit edge behind it. */
export const segs = (n, k = .6, a = .85) => (g) => { for (let s = 1; s < n; s++) { const c = (s / n) * g.w; for (let j = 0; j < g.h; j++) { const i = c + (g.r() < .25 ? 1 : 0); g.px(i, j, k > 8 ? k : shade(g.hex, k), a); g.px(i + 1, j, shade(g.hex, 1.28), a * .6); } } };
/** Bands across the body. */
export const bands = (n, k, { from = 0, to = 1, width = .4, v0 = 0, v1 = 1, ragged = .02 } = {}) => (g) => { for (let s = 0; s < n; s++) for (let j = Math.floor(v0 * g.h); j < v1 * g.h; j++) { const c = from + ((s + .5) / n) * (to - from), hw = (width / n) * (to - from) * .5; for (let i = (c - hw + (g.r() - .5) * ragged) * g.w; i < (c + hw) * g.w; i++) g.px(i, j, shade(k, .92 + g.r() * .16)); } };
/** Blotches of overlapping dots in an area [u0, u1, v0, v1]. */
export const blots = (n, k, { size = .06, a = .8, at: [u0, u1, v0, v1] = [0, 1, 0, 1], rim } = {}) => (g) => { const L = Math.max(g.w, g.h) * size, c = list(k); for (let q = 0; q < n; q++) { const u = u0 + g.r() * (u1 - u0), v = v0 + g.r() * (v1 - v0), h = c[q % c.length]; const d = Array.from({ length: 4 }, () => [u + (g.r() - .5) * L * 1.5 / g.w, v + (g.r() - .5) * L * 1.2 / g.h, L * (.35 + g.r() * .45)]); if (rim !== undefined) for (const [x, y, r] of d) g.dot(x, y, r + 1, rim, a); for (const [x, y, r] of d) g.dot(x, y, r, h, a); } };
/** Round spots, optionally ringed. */
export const dots = (n, k, { r: [r0, r1] = [.01, .025], at: [u0, u1, v0, v1] = [0, 1, 0, 1], rim, a = 1 } = {}) => (g) => { const L = Math.max(g.w, g.h), c = list(k); for (let q = 0; q < n; q++) { const u = u0 + g.r() * (u1 - u0), v = v0 + g.r() * (v1 - v0), r = L * (r0 + g.r() * (r1 - r0)); if (rim !== undefined) g.dot(u, v, r + 1, rim, a); g.dot(u, v, r, c[q % c.length], a); } };
/** Branching vessels. */
export const vessels = (n, k, { r = .5, len = .5, a = .9, along = false } = {}) => (g) => { const L = Math.max(g.w, g.h) * len, c = list(k); const go = (x, y, t, l, q, h, d) => { for (let s = 0; s < l; s++) { x += Math.cos(t); y += Math.sin(t); t += (g.r() - .5) * .7; if (along) t *= .9; g.dot(x / g.w, y / g.h, q, h, a); if (d < 2 && g.r() < .05) go(x, y, t + (g.r() < .5 ? .8 : -.8), l * .4, Math.max(.4, q * .7), h, d + 1); } }; for (let i = 0; i < n; i++) go(g.r() * g.w, g.r() * g.h, along ? 0 : g.r() * 6.28, L * (.5 + g.r() * .6), r, c[i % c.length], 0); };
/** Fibres along the body (muscle, bark, stalks). */
export const fibres = (n, ks = [.75, 1.2], a = .6) => (g) => { for (let q = 0; q < n; q++) { let j = g.r() * g.h; const i0 = g.r() * g.w * .7, i1 = i0 + g.w * (.2 + g.r() * .6), k = ks[q % ks.length]; for (let i = i0; i < i1; i++) { if (g.r() < .14) j += g.r() < .5 ? 1 : -1; g.px(i, j, k > 8 ? k : shade(g.hex, k), a); } } };
/** Wet glints near the back. */
export const wet = (n = 10, k = 0xffffff, a = .55) => (g) => { for (let q = 0; q < n; q++) { const u = g.r(), v = g.r() * .42, l = 1 + g.r() * g.w * .05; for (let i = 0; i < l; i++) g.px(u * g.w + i, v * g.h, k, a); } };
/** Overlapping scales or plates: arcs in rows. */
export const plates = (nu, nv, k = .66, lit = 1.25) => (g) => { for (let q = 0; q < nv; q++) for (let s = 0; s <= nu; s++) { const cu = ((s + (q % 2) / 2) / nu) * g.w, cv = (q / nv) * g.h, W = g.w / nu / 2, H = g.h / nv; for (let i = -W; i <= W; i++) { const j = cv + H * Math.sqrt(Math.max(0, 1 - (i / W) ** 2)); g.px(cu + i, j, shade(g.hex, k), .9); g.px(cu + i, j - 1, shade(g.hex, lit), .5); } } };
/** One end (from u0 to u1) in another colour, dithered into the rest. */
export const end = (u0, u1, k, soft = .12) => (g) => { for (let j = 0; j < g.h; j++) for (let i = Math.floor((u0 - soft) * g.w); i < (u1 + soft) * g.w; i++) { const u = i / g.w, t = Math.min(u - u0, u1 - u) / soft; if (u >= 0 && (t > 0 || g.r() < 1 + t)) g.px(i, j, shade(k, .92 + g.r() * .16)); } };
/** A strip along the body between v0 and v1 (belly, back stripe). */
export const strip = (v0, v1, k, soft = .05, a = 1) => (g) => { for (let j = 0; j < g.h; j++) for (let i = 0; i < g.w; i++) { const v = (j + .5) / g.h + (g.r() - .5) * soft * 2; if (v >= v0 && v < v1) g.px(i, j, shade(k, .92 + g.r() * .16), a); } };
/** Suckers: pale rings along the belly. */
export const suckers = (n, k, ring = .6) => (g) => { for (let i = 0; i < n; i++) for (const v of [.84, .97]) { const q = Math.max(1, (g.w / n) * .34 * (1 - (i / n) * .5)); g.dot((i + .5) / n, v, q, shade(k, ring)); g.dot((i + .5) / n, v, q * .55, k); } };

// --- shapes ------------------------------------------------------------------------------------------

/** A closed body through rings of points (index 0 = the back), all sides sharing one picture. */
export function skinned(c, name, h, rings, { caps = true, flags } = {}) {
  const at = c.at, W = (q) => { const v = new THREE.Vector3(...q); if (at) v.applyMatrix4(at); return v.multiplyScalar(.001); }, R = rings.map((r) => r.map(W)), n = R[0].length;
  const mid = R.map((r) => r.reduce((s, q) => s.add(q), new THREE.Vector3()).multiplyScalar(1 / n)), run = [0];
  for (let i = 1; i < R.length; i++) run.push(run[i - 1] + Math.max(1e-5, mid[i].distanceTo(mid[i - 1]) * .6 + (R[i].reduce((s, q, k) => s + q.distanceTo(R[i - 1][k]), 0) / n) * .4));
  const L = run.at(-1), U = run.map((u) => u / L), round = Math.max(...R.map((r) => r.reduce((s, q, k) => s + q.distanceTo(r[(k + 1) % n]), 0))) / 2, faces = [], v = (k) => (k <= n / 2 ? k : n - k) / Math.floor(n / 2);
  const push = (p, uv, out) => { const nn = p[1].clone().sub(p[0]).cross(p[2].clone().sub(p[0])).add(p.length > 3 ? p[2].clone().sub(p[0]).cross(p[3].clone().sub(p[0])) : new THREE.Vector3()); if (nn.length() < 1e-12) return; if (nn.dot(out) < 0) { p.reverse(); uv.reverse(); } const f = { p, uv, side: 'skin' }; faces.push(faces.length ? { ...f, of: faces[0] } : Object.assign(f, { wm: Math.max(.004, L), hm: Math.max(.004, round) })); };
  for (let i = 1; i < R.length; i++) for (let k = 0; k < n; k++) {
    const l = (k + 1) % n, q = [R[i - 1][k], R[i - 1][l], R[i][l], R[i][k]], out = q.reduce((s, e) => s.add(e), new THREE.Vector3()).multiplyScalar(.25).sub(mid[i].clone().add(mid[i - 1]).multiplyScalar(.5)), t = [[U[i - 1], v(k)], [U[i - 1], v(k + 1 === n ? 0 : k + 1)], [U[i], v(k + 1 === n ? 0 : k + 1)], [U[i], v(k)]];
    push([q[0], q[1], q[2]].map((e) => e.clone()), [t[0], t[1], t[2]], out); push([q[0], q[2], q[3]].map((e) => e.clone()), [t[0], t[2], t[3]], out);
  }
  if (caps) for (const [i, j] of [[0, 1], [R.length - 1, R.length - 2]]) { const out = mid[i].clone().sub(mid[j]); if (out.length() < 1e-9) out.set(0, i ? 1 : -1, 0); 
    // A fan from the middle (atlas.js draws triangles and quads only); its picture is the end of the body's, mirrored inward.
    const deep = Math.min(.12, R[i].reduce((s, e) => s + e.distanceTo(mid[i]), 0) / n / L), uc = i ? 1 - deep : deep, ue = i ? .999 : .001;
    for (let k = 0; k < n; k++) push([mid[i].clone(), R[i][k].clone(), R[i][(k + 1) % n].clone()], [[uc, .5], [ue, v(k)], [ue, v((k + 1) % n)]], out);
  }
  if (!faces.length) return;
  add(c.p, name, faces, pic(`${c.id ?? c.p.id}${name}${rings[0][0].map((q) => Math.round(q))}`, h.hex, h.ops), { ...h.flags, ...flags });
}
/**
 * A body along control points: radii a number per point, [half width, half height], or a function of t.
 * k: smoothing steps; up: which way its back faces at the start; blunt: round the ends off.
 */
export function worm(c, name, h, pts, radii, { n = 8, k = 3, up = [0, 1, 0], blunt = 0, bump = 0, flags } = {}) {
  n += n % 2; // (the picture folds over at the belly: an even count)
  const path = k > 1 ? curve(pts, k) : pts, N = path.length, at = typeof radii === 'function' ? radii : (t) => { const f = t * (radii.length - 1), i = Math.min(radii.length - 2, Math.floor(f)), a = [].concat(radii[i]), b = [].concat(radii[i + 1]), [a1, b1] = [a[1] ?? a[0], b[1] ?? b[0]]; let q = f - i; q = q * q * (3 - 2 * q) * .5 + q * .5; return [a[0] + (b[0] - a[0]) * q, a1 + (b1 - a1) * q]; };
  let u = up; const r = rng(`${name}${pts[0]}`), rings = path.map((q, i) => { const d = V.unit(V.add(path[Math.min(N - 1, i + 1)], path[Math.max(0, i - 1)], -1)); let w = V.cross(d, u); if (V.len(w) < .05) w = V.cross(d, [.9, .1, .3]); w = V.unit(w); u = V.unit(V.cross(w, d)); const [a, b = a] = [].concat(at(i / (N - 1))); return Array.from({ length: n }, (_, s) => { const t = (s / n) * Math.PI * 2, m = 1 + (r() - .5) * 2 * bump; return V.add(V.add(q, u, Math.cos(t) * b * m), w, Math.sin(t) * a * m); }); });
  if (blunt) for (const [i, s] of [[0, -1], [N - 1, 1]]) { const o = path[i], d = V.unit(V.add(path[Math.min(N - 1, i + 1)], path[Math.max(0, i - 1)], -1)), q = V.len(V.add(rings[i][0], o, -1)), add1 = rings[i].map((e) => V.add(V.add(o, V.add(e, o, -1), .62), d, s * q * .45 * blunt)); if (i) rings.push(add1); else rings.unshift(add1); }
  skinned(c, name, h, rings, { flags });
}
/** A round body, its picture running along `axis` (z: nose to tail, y: foot to top). Radii [x, y, z]. */
export function lump(c, name, h, [x, y, z], radii, { n = 12, rings = 7, bump = .06, axis = 'z', shape = () => 1, flags } = {}) {
  n += n % 2;
  const [rx, ry = rx, rz = rx] = [].concat(radii), r = rng(`${name}${x | 0},${y | 0},${z | 0}`);
  skinned(c, name, h, Array.from({ length: rings + 1 }, (_, i) => { const t = -1.42 + (i / rings) * 2.84, q = Math.cos(t) * shape(i / rings), e = Math.sin(t); return Array.from({ length: n }, (_, s) => { const a = (s / n) * Math.PI * 2, m = 1 + (r() - .5) * 2 * bump; return axis === 'y' ? [x + Math.sin(a) * rx * q * m, y + e * ry, z + Math.cos(a) * rz * q * m] : [x + Math.sin(a) * rx * q * m, y + Math.cos(a) * ry * q * m, z + e * rz]; }); }), { flags });
}
/** A jointed leg: straight segments bulging near their tops, through `joints`. */
export function legged(c, name, h, joints, radii, { n = 6 } = {}) {
  const q = [], r = [];
  joints.forEach((j, i) => { if (i) { q.push(V.mix(joints[i - 1], j, .35)); r.push(radii[i - 1] * 1.14); } q.push(j); r.push(radii[i]); });
  worm(c, name, h, q, (t) => { const f = t * (r.length - 1), i = Math.min(r.length - 2, Math.floor(f)); return r[i] + (r[i + 1] - r[i]) * (f - i); }, { n, k: 1 });
}
/** A thin sheet with a picture: outline points in space (a fan), both sides drawn. Membranes, leaves, fins. */
export function membrane(c, name, h, strip2, { flags } = {}) {
  // strip2: pairs [[a, b], …]: a along one edge, b along the other
  const t = 4, rings = strip2.map(([a, b], i) => { const [p, q] = strip2[Math.min(strip2.length - 1, i + 1)], [p0, q0] = strip2[Math.max(0, i - 1)], d = V.add(V.mix(p, q, .5), V.mix(p0, q0, .5), -1), n = V.unit(V.cross(d, V.add(b, a, -1))); return [V.add(a, n, t), V.add(b, n, t), V.add(b, n, -t), V.add(a, n, -t)]; });
  const W = c.at, to = (q) => { const v = new THREE.Vector3(...q); if (W) v.applyMatrix4(W); return v.multiplyScalar(.001); }, faces = [], N = rings.length; let first;
  const push = (p, uv) => { const f = { p: p.map(to), uv, side: 'sheet' }; if (first) f.of = first; else { first = f; const L = strip2.slice(1).reduce((s, [a, b], i) => s + V.len(V.add(V.mix(a, b, .5), V.mix(...strip2[i], .5), -1)), 0), H = Math.max(...strip2.map(([a, b]) => V.len(V.add(b, a, -1)))), k = W ? W.getMaxScaleOnAxis() : 1; f.wm = Math.max(.004, L * k / 1000); f.hm = Math.max(.004, H * k / 1000); } faces.push(f); };
  for (let i = 1; i < N; i++) { const [a, b, e, d] = rings[i - 1], [a1, b1, e1, d1] = rings[i], u0 = (i - 1) / (N - 1), u1 = i / (N - 1); for (const [p, uv] of [[[a, b, b1, a1], [[u0, 0], [u0, 1], [u1, 1], [u1, 0]]], [[d, d1, e1, e], [[u0, 0], [u1, 0], [u1, 1], [u0, 1]]], [[a, a1, d1, d], [[u0, .01], [u1, .01], [u1, .02], [u0, .02]]], [[b, e, e1, b1], [[u0, .98], [u0, .99], [u1, .99], [u1, .98]]]]) { push([p[0], p[1], p[2]], [uv[0], uv[1], uv[2]]); push([p[0], p[2], p[3]], [uv[0], uv[2], uv[3]]); } }
  for (const [i, o] of [[0, [0, 3, 2, 1]], [N - 1, [0, 1, 2, 3]]]) push(o.map((k) => rings[i][k]), o.map(() => [i ? .99 : .01, .5]));
  add(c.p, name, faces, pic(`${c.p.id}${name}`, h.hex, h.ops, true), { ...h.flags, ...flags });
}
/** A leaf's or petal's own picture: a pale midrib, side veins, a darker rim. */
export const rib = (k = 1.4, n = 6) => (g) => { for (let i = 0; i < g.w; i++) { g.px(i, g.h / 2, shade(g.hex, k), .95); g.px(i, 0, shade(g.hex, .7)); g.px(i, g.h - 1, shade(g.hex, .7)); } for (let s = 1; s < n; s++) for (let j = 0; j < g.h / 2; j++) { const u = (s / n) * g.w + j * .5; g.px(u, g.h / 2 - j, shade(g.hex, k * .9), .7); g.px(u, g.h / 2 + j, shade(g.hex, k * .9), .7); } };
/** A leaf or petal from `at` along `dir`, `len` long and `w` half wide, bending down by `droop` (up if negative); `at2` where it is broadest. */
export function leaf(c, name, h, at, dir, len, w, droop = .4, { wide = .45, steps = 5, roll = 0, tip = .03, flags } = {}) {
  const d = V.unit(dir); let side = V.cross(d, [0, 1, 0]); if (V.len(side) < .1) side = [1, 0, 0]; side = V.unit(side); const up = V.cross(side, d), s = V.add(V.add([0, 0, 0], side, Math.cos(roll)), up, Math.sin(roll));
  membrane(c, name, h, Array.from({ length: steps + 1 }, (_, i) => { const t = i / steps, p = V.add(V.add(at, d, len * t), [0, -1, 0], len * droop * t * t), q = w * Math.max(i === steps ? tip : .2, t < wide ? Math.sin((t / wide) * Math.PI / 2) : Math.cos(((t - wide) / (1 - wide)) * Math.PI / 2)); return [V.add(p, s, -q), V.add(p, s, q)]; }), { flags });
}
