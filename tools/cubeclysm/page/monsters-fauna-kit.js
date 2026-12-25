// Shapes and painters shared by the animals of monsters-fauna*.js: bodies and fins that carry one
// continuous picture (a trout's spots, a moth's wing), and growths set on a body's surface.
import { ShapeUtils, Vector2, Vector3 } from 'three';
import { add } from './lowpoly.js';
import { V, blob, chain, flat, fur, hull, shade, sides } from './fauna-kit.js';
import { css, mix, rng } from './paint.js';

export { V, add, blob, chain, flat, fur, hull, mix, rng, shade, sides };
export { blade, eye, ink, ivory } from './fauna-kit.js';

// --- pictures -----------------------------------------------------------------------------------

/**
 * A painter of one picture in fractions: u along the body (0 = nose), v from the back (0) down to the
 * belly (1). `ops` are the marks below, or any (g) => …, painted in order.
 */
export const picture = (seed, ...ops) => (ctx, x, y, w, h) => {
  const rect = (u, v, du, dv, color, alpha = 1) => {
    ctx.globalAlpha = alpha; ctx.fillStyle = css(color);
    const a = Math.round(u * w), b = Math.round(v * h);
    ctx.fillRect(x + a, y + b, Math.max(1, Math.round(du * w)), Math.max(1, Math.round(dv * h)));
    ctx.globalAlpha = 1;
  };
  const g = { w, h, r: rng(`${seed}`), rect, px: (i, j, color, alpha = 1) => { ctx.globalAlpha = alpha; ctx.fillStyle = css(color); ctx.fillRect(x + i, y + j, 1, 1); ctx.globalAlpha = 1; } };
  // A round (blocky) dot of radius r pixels.
  g.dot = (u, v, r, color, alpha) => {
    const cx = u * w, cy = v * h;
    for (let j = Math.floor(cy - r); j <= cy + r; j++) for (let i = Math.floor(cx - r); i <= cx + r; i++) {
      if (i >= 0 && j >= 0 && i < w && j < h && Math.hypot(i + .5 - cx, j + .5 - cy) <= Math.max(.71, r)) g.px(i, j, color, alpha);
    }
  };
  // A line through points [u, v], `r` pixels thick (half).
  g.line = (points, r, color, alpha) => {
    for (let k = 1; k < points.length; k++) {
      const [a, b] = [points[k - 1], points[k]], n = Math.ceil(Math.max(Math.abs(a[0] - b[0]) * w, Math.abs(a[1] - b[1]) * h, 1));
      for (let i = 0; i <= n; i++) g.dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, r, color, alpha);
    }
  };
  for (const op of ops) op(g);
};

/** Colours from back to belly: [v, colour] stops, their edges broken up by a dither. */
export const tones = (...stops) => (g) => {
  for (let j = 0; j < g.h; j++) for (let i = 0; i < g.w; i++) {
    const v = (j + .5) / g.h + (g.r() - .5) * .10;
    let c = stops[0][1];
    for (const [from, color] of stops) if (v >= from) c = color;
    g.px(i, j, shade(c, .93 + g.r() * .13));
  }
};
export const plain = (color, rough = .12) => (g) => { for (let j = 0; j < g.h; j++) for (let i = 0; i < g.w; i++) g.px(i, j, shade(color, 1 - rough + g.r() * rough * 2)); };
/** Dots of radius [min, max] px in the area [u0, u1, v0, v1]; `halo` rings them. */
export const spots = (n, [r0, r1], color, [u0, u1, v0, v1] = [.2, 1, 0, .55], halo) => (g) => {
  for (let k = 0; k < n; k++) {
    const u = u0 + g.r() * (u1 - u0), v = v0 + g.r() * (v1 - v0), r = r0 + g.r() * (r1 - r0);
    if (halo !== undefined) g.dot(u, v, r + 1, halo);
    g.dot(u, v, r, Array.isArray(color) ? color[k % color.length] : color);
  }
};
/** Upright bars. width in fractions of the length; `ragged` px of wobble. */
export const bars = (n, color, { u0 = .25, u1 = .95, v0 = 0, v1 = .7, width = .035, ragged = 1, lean = 0, alpha = 1, taper = 0 } = {}) => (g) => {
  for (let k = 0; k < n; k++) {
    const u = u0 + (u1 - u0) * (n === 1 ? .5 : k / (n - 1)), end = v1 * (.88 + g.r() * .2);
    for (let j = Math.round(v0 * g.h); j < end * g.h; j++) {
      const t = (j / g.h - v0) / Math.max(.01, end - v0), hw = width * .5 * (1 - taper * t) * g.w + (g.r() - .5) * ragged, c = (u + lean * t) * g.w;
      for (let i = Math.round(c - hw); i < c + hw; i++) if (i >= 0 && i < g.w) g.px(i, j, shade(color, .92 + g.r() * .16), alpha);
    }
  }
};
/** Lengthwise stripes at the heights `vs`. */
export const stripes = (vs, color, { u0 = .15, u1 = 1, r = .8, broken = 0, wave = 0, alpha = 1 } = {}) => (g) => {
  for (const v of vs) for (let i = Math.round(u0 * g.w); i < u1 * g.w; i++) {
    if (broken && g.r() < broken) continue;
    g.dot((i + .5) / g.w, v + Math.sin(i * .5 + v * 40) * wave, r, color, alpha);
  }
};
/** Light worm tracks (trout, mackerel): short wriggling lines. */
export const squiggles = (n, color, [u0, u1, v0, v1], r = .7, len = 7, upright = false) => (g) => {
  for (let k = 0; k < n; k++) {
    let i = (u0 + g.r() * (u1 - u0)) * g.w, j = (v0 + g.r() * (v1 - v0)) * g.h, a = g.r() * 6.28;
    for (let s = 0; s < len; s++) {
      g.dot(i / g.w, j / g.h, r, color);
      a += (g.r() - .5) * 1.8;
      i += upright ? Math.cos(a) * .7 : Math.cos(a); j += upright ? 1 : Math.sin(a) * .8;
      if (j > v1 * g.h || j < 0) break;
    }
  }
};
/** Blotches of a few overlapping dots. */
export const blotches = (n, size, color, [u0, u1, v0, v1] = [.1, 1, 0, .8], alpha = 1) => (g) => {
  for (let k = 0; k < n; k++) {
    const u = u0 + g.r() * (u1 - u0), v = v0 + g.r() * (v1 - v0);
    for (let j = 0; j < 4; j++) g.dot(u + (g.r() - .5) * size * 1.6 / g.w, v + (g.r() - .5) * size * 1.2 / g.h, size * (.4 + g.r() * .4), Array.isArray(color) ? color[k % color.length] : shade(color, .94 + g.r() * .12), alpha);
  }
};
/** Fish scales: a faint lattice between u0 and u1. */
export const scales = (color, step = 4, alpha = .35, [u0, u1, v0, v1] = [.24, 1, .05, .85]) => (g) => {
  for (let j = Math.round(v0 * g.h); j < v1 * g.h; j++) for (let i = Math.round(u0 * g.w); i < u1 * g.w; i++) {
    if ((i + j) % step === 0 || (i - j + 1000 * step) % step === 0) g.px(i, j, color, alpha);
  }
};
/** Rings round a long body (worms, larvae): a dark line every 1/n of the length. */
export const rings = (n, color, alpha = .8, r = 1) => (g) => { for (let k = 1; k < n; k++) g.rect(k / n - r / g.w / 2, 0, r / g.w, 1, color, alpha); };
export const area = ([u0, u1, v0, v1], color, alpha = 1) => (g) => {
  for (let j = Math.round(v0 * g.h); j < v1 * g.h; j++) for (let i = Math.round(u0 * g.w); i < u1 * g.w; i++) g.px(i, j, shade(color, .92 + g.r() * .16), alpha);
};
export const line = (points, color, r = .7, alpha) => (g) => g.line(points, r, color, alpha);

// --- shapes -------------------------------------------------------------------------------------

const quad = (points, out, side, uv) => {
  const [a, b, c] = points, n = b.clone().sub(a).cross(c.clone().sub(a));
  const f = n.dot(out) < 0 ? { p: [...points].reverse(), uv: [...uv].reverse() } : { p: points, uv };
  return { ...f, side, wm: .001, hm: .001 };
};
/** All faces of a part share the picture of the first one, `wm` × `hm` metres large. */
function share(faces, wm, hm) {
  const [first, ...rest] = faces;
  Object.assign(first, { wm, hm });
  for (const f of rest) f.of = first;
  return faces;
}

/**
 * A body along rings [x, y, z, half width, height above, height below (= above)], painted with one
 * picture (u: along, v: back to belly, both flanks alike). `facets` round it (even).
 */
export function wrap(p, name, profile, paint, facets = 12, opts = {}) {
  const at = profile.map(([x, y, z]) => V(x, y, z)), n = at.length;
  // The frame is carried along the body, so it never flips where the body stands upright.
  let last = V(1, 0, 0), turn = 0;
  const loops = profile.map(([, , , w, up, down = up], i) => {
    const d = at[Math.min(n - 1, i + 1)].clone().sub(at[Math.max(0, i - 1)]).normalize();
    let h = V(-d.z, 0, d.x);
    if (h.length() < .25) h = last.clone();
    h.addScaledVector(d, -h.dot(d)).normalize();
    if (h.dot(last) < 0) h.negate();
    last = h;
    const v = d.clone().cross(h).normalize();
    if (!turn) turn = v.y < 0 || (Math.abs(v.y) < .05 && v.z > 0) ? -1 : 1;
    v.multiplyScalar(turn);
    return Array.from({ length: facets }, (_, k) => {
      const a = k * Math.PI * 2 / facets, c = Math.cos(a);
      return at[i].clone().addScaledVector(h, Math.sin(a) * w).addScaledVector(v, c * (c > 0 ? up : down));
    });
  });
  const along = [0];
  for (let i = 1; i < n; i++) along.push(along[i - 1] + Math.max(at[i].distanceTo(at[i - 1]), loops[i][0].distanceTo(loops[i - 1][0]) * .5));
  const L = along[n - 1], around = Math.max(...profile.map(([, , , w, up, down = up]) => Math.PI * Math.sqrt((w * w + ((up + down) / 2) ** 2) / 2)));
  const V0 = (k) => { const a = k / facets * 2; return a <= 1 ? a : 2 - a; };
  const faces = [], put = (points, uv) => faces.push({ p: points, uv, side: 'body', wm: .001, hm: .001 });
  // One winding for the whole skin: rings may turn back inside themselves (open mouths, suckers).
  for (let k = 0; k < facets; k++) {
    const l = (k + 1) % facets;
    for (let i = 1; i < n; i++) put([loops[i - 1][k], loops[i - 1][l], loops[i][l], loops[i][k]], [[along[i - 1] / L, V0(k)], [along[i - 1] / L, V0(l)], [along[i] / L, V0(l)], [along[i] / L, V0(k)]]);
    put([at[0], loops[0][l], loops[0][k]], [[0, .5], [0, V0(l)], [0, V0(k)]]);
    put([at[n - 1], loops[n - 1][k], loops[n - 1][l]], [[1, .5], [1, V0(k)], [1, V0(l)]]);
  }
  let volume = 0;
  for (const f of faces) for (let k = 1; k + 1 < f.p.length; k++) volume += f.p[0].clone().sub(at[0]).dot(f.p[k].clone().sub(at[0]).cross(f.p[k + 1].clone().sub(at[0])));
  if (volume < 0) for (const f of faces) { f.p.reverse(); f.uv.reverse(); }
  add(p, name, share(faces, L, around), paint, opts);
}

/**
 * A thin plate (fin, wing) from an outline of [a, b] points, any simple polygon, `to(a, b)` placing
 * it in space. The picture covers the outline's bounds (u: a, v: 0 at the largest b).
 */
export function plate(p, name, outline, to, thick, paint, opts = {}) {
  const pts = outline.map(([a, b]) => new Vector2(a, b));
  if (ShapeUtils.area(pts) < 0) pts.reverse();
  const a0 = Math.min(...pts.map((q) => q.x)), a1 = Math.max(...pts.map((q) => q.x)), b0 = Math.min(...pts.map((q) => q.y)), b1 = Math.max(...pts.map((q) => q.y));
  const uv = pts.map((q) => [(q.x - a0) / (a1 - a0), (b1 - q.y) / (b1 - b0)]);
  const at = pts.map((q) => V(...to(q.x, q.y)));
  const tris = ShapeUtils.triangulateShape(pts, []);
  const n = V(0, 0, 0);
  for (const [i, j, k] of tris) n.add(at[j].clone().sub(at[i]).cross(at[k].clone().sub(at[i])));
  n.normalize();
  const A = at.map((q) => q.clone().addScaledVector(n, thick / 2)), B = at.map((q) => q.clone().addScaledVector(n, -thick / 2));
  const faces = [];
  for (const t of tris) { faces.push(quad(t.map((k) => A[k]), n, 'plate', t.map((k) => uv[k]))); faces.push(quad(t.map((k) => B[k]), n.clone().negate(), 'plate', t.map((k) => uv[k]))); }
  const mid = at.reduce((s, q) => s.add(q), V(0, 0, 0)).multiplyScalar(1 / at.length);
  for (let i = 0; i < at.length; i++) {
    const j = (i + 1) % at.length, e = at[j].clone().sub(at[i]);
    faces.push(quad([A[i], A[j], B[j], B[i]], e.lengthSq() ? e.cross(n) : at[i].clone().sub(mid), 'plate', [uv[i], uv[j], uv[j], uv[i]]));
  }
  const P = (a, b) => V(...to(a, b));
  add(p, name, share(faces, Math.max(.004, P(a0, b0).distanceTo(P(a1, b0))), Math.max(.004, P(a0, b0).distanceTo(P(a0, b1)))), paint, opts);
}

/** A jointed limb in one skin: joints [x, y, z], a radius for each. */
export const limb = (p, name, joints, radii, paint, facets = 6, opts = {}) => wrap(p, name, joints.map((q, i) => [...q, radii[i], radii[i]]), paint, facets, opts);

// --- changing and measuring what is drawn ---------------------------------------------------------

const match = (name, test) => (typeof test === 'function' ? test(name) : test instanceof RegExp ? test.test(name) : name.startsWith(test));
/** The parts whose name starts with / matches `test`. */
export const parts = (p, test) => p.blocks.filter((b) => b.faces && match(b.name, test));
/** Move the corners of parts: fn(Vector3) → Vector3. */
export function warp(p, test, fn) {
  const seen = new Set();
  for (const b of parts(p, test)) for (const f of b.faces) f.p = f.p.map((q) => { const r = fn(q.clone()); seen.add(r); return r; });
}
export const repaint = (p, test, paint, opts = {}) => { for (const b of parts(p, test)) Object.assign(b, { paint: typeof paint === 'function' && paint.length === 1 ? paint(b) : paint }, opts); };
/** Draw something, then move only what it drew: fn(Vector3) → Vector3. */
export function placed(p, draw, fn) {
  const n = p.blocks.length; draw();
  for (const b of p.blocks.slice(n)) for (const f of b.faces) f.p = f.p.map((q) => fn(q.clone()));
}
/** Turn (degrees about x, y, z in that order), scale and shift, for `placed`. */
export const pose = ({ x = 0, y = 0, z = 0, k = 1, at = [0, 0, 0], about = [0, 0, 0] }) => {
  const c = V(...about), t = V(...at), d = Math.PI / 180;
  return (q) => q.sub(c).multiplyScalar(k).applyAxisAngle(V(1, 0, 0), x * d).applyAxisAngle(V(0, 1, 0), y * d).applyAxisAngle(V(0, 0, 1), z * d).add(c).add(t);
};
export function drop(p, test) { const gone = new Set(parts(p, test)); p.blocks.splice(0, p.blocks.length, ...p.blocks.filter((b) => !gone.has(b))); }
export function bounds(p, test = () => true) {
  const lo = V(Infinity, Infinity, Infinity), hi = V(-Infinity, -Infinity, -Infinity);
  for (const b of parts(p, test)) for (const f of b.faces) for (const q of f.p) { lo.min(q); hi.max(q); }
  return { lo, hi, mid: lo.clone().add(hi).multiplyScalar(.5), size: hi.clone().sub(lo) };
}
/** Where a ray from outside first meets the named parts: { at, n } (n points out), or null. */
export function hit(p, test, from, dir) {
  const o = from.isVector3 ? from : V(...from), d = (dir.isVector3 ? dir.clone() : V(...dir)).normalize();
  let best = null;
  for (const b of parts(p, test)) for (const f of b.faces) for (let k = 1; k + 1 < f.p.length; k++) {
    const [a, q, r] = [f.p[0], f.p[k], f.p[k + 1]], e1 = q.clone().sub(a), e2 = r.clone().sub(a), h = d.clone().cross(e2), det = e1.dot(h);
    if (Math.abs(det) < 1e-9) continue;
    const s = o.clone().sub(a), u = s.dot(h) / det; if (u < 0 || u > 1) continue;
    const c = s.clone().cross(e1), v = d.dot(c) / det; if (v < 0 || u + v > 1) continue;
    const t = e2.dot(c) / det; if (t < 0 || (best && t >= best.t)) continue;
    const n = e1.clone().cross(e2).normalize(); if (n.dot(d) > 0) n.negate();
    best = { t, at: o.clone().addScaledVector(d, t), n };
  }
  return best;
}
/** Points on a part's skin: for each [z fraction 0–1 front to back, angle] (0 = top, ±90° = flanks). */
export function skinPoint(p, test, zf, degrees) {
  const { lo, hi, mid, size } = bounds(p, test), a = degrees * Math.PI / 180, z = lo.z + (hi.z - lo.z) * zf, R = size.length();
  // Aim at the body's axis at this z: the middle of its own up/down hits.
  const up = hit(p, test, V(mid.x, hi.y + R, z), V(0, -1, 0)), down = hit(p, test, V(mid.x, lo.y - R, z), V(0, 1, 0));
  const c = up && down ? up.at.clone().add(down.at).multiplyScalar(.5) : V(mid.x, mid.y, z), d = V(Math.sin(a), Math.cos(a), 0);
  return hit(p, test, c.clone().addScaledVector(d, R), d.clone().negate());
}
/** Two directions across `n`. */
export function across(n) {
  const u = Math.abs(n.y) < .9 ? V(0, 1, 0).cross(n).normalize() : V(1, 0, 0).cross(n).normalize();
  return [u, n.clone().cross(u)];
}

// --- growths --------------------------------------------------------------------------------------

/** A mushroom growing from `at` along `n` (bent upward). */
export function mushroom(p, name, { at, n }, size, { cap = 0xa8a49c, stem = 0xd2cdc0, tall = 1, wide = 1, spots: dots } = {}) {
  const d = n.clone().add(V(0, .55, 0)).normalize(), base = at.clone().addScaledVector(n, -size * .12);
  const mid = base.clone().addScaledVector(n, size * .45 * tall), top = mid.clone().addScaledVector(d, size * .55 * tall);
  const t = (q, r, k = 0) => { const s = q.clone().addScaledVector(d, k); return [s.x, s.y, s.z, r, r]; };
  wrap(p, name + '-stem', [t(base, size * .17), t(mid, size * .12), t(top, size * .13)], picture(name, plain(stem)), 6);
  wrap(p, name + '-cap', [t(top, size * .42 * wide, -size * .06), t(top, size * .50 * wide, size * .04), t(top, size * .36 * wide, size * .24), t(top, size * .10 * wide, size * .34)],
    picture(name + 'c', plain(cap), area([0, .2, 0, 1], shade(cap, .62)), ...(dots ? [spots(6, [.8, 1.4], dots, [.3, .9, 0, 1])] : [])), 8);
}
/** A crust of mold: a flat lumpy patch hugging the surface at a hit. */
export function moldPatch(p, name, { at, n }, r, color = 0x9b9f94, height = .28) {
  const [u, v] = across(n), rand = rng(name), pts = [];
  for (let k = 0; k < 8; k++) {
    const a = k * Math.PI / 4 + rand() * .4, s = r * (.75 + rand() * .45);
    pts.push(at.clone().addScaledVector(u, Math.cos(a) * s).addScaledVector(v, Math.sin(a) * s).addScaledVector(n, -r * .16));
    pts.push(at.clone().addScaledVector(u, Math.cos(a) * s * .62).addScaledVector(v, Math.sin(a) * s * .62).addScaledVector(n, r * height * (.6 + rand() * .7)));
  }
  hull(p, name, pts, fur(color, name));
}
/** A bead sitting on the surface (orb, blister, wart, egg). */
export function bead(p, name, { at, n }, r, paint, { sink = .3, stretch = 1, opts = {} } = {}) {
  const c = at.clone().addScaledVector(n, r * (1 - sink * 2));
  blob(p, name, [r, r * stretch, r], [c.x, c.y, c.z], typeof paint === 'number' ? fur(paint, name) : paint, opts, 4, 8);
}
/** A tapering tendril or thorn leaving the surface, curling by `curl`. */
export function tendril(p, name, { at, n }, length, r, paint, curl = [0, .5, 0], facets = 5) {
  const pts = [], c = V(...curl);
  let q = at.clone().addScaledVector(n, -r), d = n.clone();
  for (let i = 0; i <= 4; i++) { pts.push([q.x, q.y, q.z, Math.max(.002, r * (1 - i * .23)), Math.max(.002, r * (1 - i * .23))]); d.addScaledVector(c, .45).normalize(); q = q.clone().addScaledVector(d, length / 4); }
  wrap(p, name, pts, typeof paint === 'number' ? picture(name, plain(paint)) : paint, facets);
}
/** A plate of bone (or chitin) lying on the surface, a ragged polygon with a keel. */
export function bonePlate(p, name, { at, n }, r, paint, { long = 1, dir = V(0, 0, 1), lift = .22, points = 7 } = {}) {
  const v = dir.clone().addScaledVector(n, -dir.dot(n)).normalize(), u = n.clone().cross(v), rand = rng(name), pts = [];
  for (let k = 0; k < points; k++) {
    const a = k * 2 * Math.PI / points + rand() * .35, s = r * (.8 + rand() * .35);
    const e = at.clone().addScaledVector(u, Math.cos(a) * s).addScaledVector(v, Math.sin(a) * s * long);
    pts.push(e.clone().addScaledVector(n, -r * .30), e.clone().lerp(at, .22).addScaledVector(n, r * lift));
  }
  pts.push(at.clone().addScaledVector(n, r * lift * 1.5));
  hull(p, name, pts, typeof paint === 'number' ? fur(paint, name) : paint);
}
/** A gash: a raw rim with a dark inside, along `dir`. */
export function gash(p, name, h, r, { long = 2, raw = 0x7f3b3d, inside = 0x2b1a22, dir } = {}) {
  bonePlate(p, name + '-rim', h, r, raw, { long, dir, lift: .10 });
  bonePlate(p, name + '-inside', { at: h.at.clone().addScaledVector(h.n, r * .06), n: h.n }, r * .62, inside, { long, dir, lift: .12 });
}

/** Pixels per metre so that small animals still show their markings. */
export const sharpness = (ml) => Math.max(60, Math.min(1500, 64 * Math.cbrt(38000 / ml)));
export { Vector3 };
