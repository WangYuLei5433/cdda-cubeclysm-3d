// The drawing kit of the parts library and of the vehicles that are not cars: a Pen with the solids
// a machine is made of (boxes, pipes along a path, turned and cut-out shapes, skins), paints that
// share swatches, and one way to break anything: `wreck` bends a finished drawing by a smooth
// field of the place and scratches its paint, so a broken look needs no drawing of its own.
import { Euler, Matrix4, Quaternion, ShapeUtils, Vector2, Vector3 } from 'three';
import { flat, layers, speckle } from './props.js';
import { css, fill, rng, shade } from './paint.js';
import { V, add, bevel, cyl, hull } from './lowpoly.js';
import { COAT, GLASS, LINER, WRECKED, area, face, kitOf, shareSwatches } from './vehicle-core.js';

// --- paints -------------------------------------------------------------------------------------

const SWATCH = new Map(), made = new Map(), wornOf = new Map();
const keep = (key, size, make) => { if (!made.has(key)) { const m = make(); made.set(key, m); SWATCH.set(m, size); } return made.get(key); };
/** One even colour (plastic, enamel). */
export const matte = (hex) => keep(`m${hex}`, .1, () => flat(hex));
/** Colour with a fine grain (cast metal, rubber, dusty paint). */
export const grain = (hex, k = .3, by = .07) => keep(`g${hex}:${k}:${by}`, .7, () => speckle(`pk${hex}`, hex, [shade(hex, 1 + by), shade(hex, 1 - by)], k));
/** Woven cloth and leather. */
export const cloth = (hex) => grain(hex, .5, .11);
/** Wood: the grain runs along a facet's first edge (Pen.box lays it along the longer side). */
export const wood = (hex = 0x9a7146) => keep(`w${hex}`, 1, () => layers(flat(hex), (ctx, x, y, w, h, side) => {
  const r = rng(`wood${hex}${side}`);
  for (let k = 0; k < (w * h) / 14; k++) fill(ctx, x + Math.floor(r() * w), y + Math.floor(r() * h), 2 + Math.floor(r() * 7), 1, shade(hex, r() < .55 ? .87 : 1.08));
}));
/** Rust over a colour: old farm machines, wrecks. */
export const rusty = (hex, k = .3) => keep(`r${hex}:${k}`, 1.4, () => layers(speckle(`ru${hex}`, hex, [shade(hex, .9), shade(hex, 1.06)], .3), (ctx, x, y, w, h, side) => {
  const r = rng(`rust${hex}${side}`);
  for (let n = 0; n < (w * h * k) / 9; n++) { ctx.fillStyle = css([0x7a4a2c, 0x8d5733, 0x5f3b26][Math.floor(r() * 3)]); const cx = x + r() * w, cy = y + r() * h; ctx.fillRect(Math.floor(cx), Math.floor(cy), 1 + Math.floor(r() * 3), 1 + Math.floor(r() * 2)); }
}));
/** A paint after a crash. Pictures (gauges, wire mesh) stay as they are. */
export function worn(paint) {
  if (paint === COAT) return WRECKED;
  if (paint === WRECKED || !(SWATCH.has(paint) || CORE.has(paint))) return paint;
  if (!wornOf.has(paint)) {
    const w = layers(paint, (ctx, x, y, cw, h, side) => {
      const r = rng(`worn${wornOf.size}${side}`);
      for (let k = 0; k < Math.max(2, (cw * h) / 60); k++) {
        let cx = x + r() * cw, cy = y + r() * h;
        ctx.fillStyle = css([0x3b342e, 0x6d665e, 0x6a4632][Math.floor(r() * 3)]);
        for (let s = 0; s < 2 + r() * 7; s++) { ctx.fillRect(Math.floor(cx), Math.floor(cy), 1, 1); cx += 1; cy += r() < .35 ? 1 : 0; }
      }
    });
    wornOf.set(paint, w); SWATCH.set(w, 1);
  }
  return wornOf.get(paint);
}
import { AMBER, CARPET, CHROME, CLOTH, LAMP, RAIL, RED, RUBBER, STEEL, TRIM } from './vehicle-core.js';
const CORE = new Set([AMBER, CARPET, CHROME, CLOTH, LAMP, LINER, RAIL, RED, RUBBER, STEEL, TRIM]);

/** Core's shareSwatches, then the same for the paints made here. */
export function share(p) {
  shareSwatches(p);
  const masters = new Map(), r = rng('pen-swatch');
  for (const b of p.blocks) {
    const size = SWATCH.get(b.paint);
    if (!size || !b.faces || b.cutout) continue;
    let m = masters.get(b.paint);
    const first = !m;
    if (first) { const c = b.faces[0].p[0]; masters.set(b.paint, m = { p: [c.clone(), c.clone().add(V(.0005, 0, 0)), c.clone().add(V(0, 0, .0005))], side: 'swatch', wm: size, hm: size }); }
    for (const f of b.faces) {
      const w = Math.min(1, f.wm / size), h = Math.min(1, f.hm / size), u = r() * (1 - w), v = r() * (1 - h);
      f.of = m; f.uv = [[u, v + h], [u + w, v + h], [u + w, v], [u, v]];
    }
    if (first) b.faces.push(m);
  }
}

/** Wire mesh for cut-out panels: a wire every `step` pixels. */
export const mesh = (hex, step = 5) => keep(`wire${hex}:${step}`, 0, () => (ctx, x, y, w, h) => {
  ctx.clearRect(x, y, w, h);
  for (let i = 0; i < w; i += step) fill(ctx, x + i, y, 1, h, hex);
  for (let j = 0; j < h; j += step) fill(ctx, x, y + j, w, 1, hex);
  fill(ctx, x, y + h - 1, w, 1, hex); fill(ctx, x + w - 1, y, 1, h, hex);
});

export const METAL = { metal: true }, TINT = { tint: true }, GLOW = { glow: true };
export const TAU = Math.PI * 2;
/** Points of a regular polygon / ellipse: [cos, sin] · radii round a centre. */
export const round = (n, rx, ry = rx, [cx, cy] = [0, 0], turn = 0) => Array.from({ length: n }, (_, i) => [cx + Math.cos(turn + (i * TAU) / n) * rx, cy + Math.sin(turn + (i * TAU) / n) * ry]);
/** Points of an arc from angle a to b. */
export const arc = (n, r, a, b, [cx, cy] = [0, 0]) => Array.from({ length: n + 1 }, (_, i) => { const t = a + ((b - a) * i) / n; return [cx + Math.cos(t) * r, cy + Math.sin(t) * r]; });

// --- the pen ------------------------------------------------------------------------------------

/**
 * Draws solids into one look. Points are the vehicle's (or the tile's); `sub` gives a pen with its
 * own moved, turned or mirrored space. Everything ends in `emit`.
 */
export class Pen {
  constructor(p, node, origin, broken, m = new Matrix4()) { Object.assign(this, { p, node, origin, broken, m, flip: m.determinant() < 0 }); }

  /** A pen in its own space: moved to `at`, turned rx, ry, rz, scaled (a number or [x, y, z]; −1 mirrors). */
  sub(at = [0, 0, 0], [rx, ry, rz] = [0, 0, 0], k = 1) {
    const s = typeof k === 'number' ? V(k, k, k) : V(...k);
    return new Pen(this.p, this.node, this.origin, this.broken, this.m.clone().multiply(new Matrix4().compose(V(...at), new Quaternion().setFromEuler(new Euler(rx, ry, rz)), s)));
  }
  /** The same drawing on both sides (x mirrored). */
  both(draw) { draw(this, 1); draw(this.sub([0, 0, 0], [0, 0, 0], [-1, 1, 1]), -1); }
  /** A pen drawing into a child group (something that turns by itself), its origin at `at`. */
  group(name, at) {
    const g = this.p.group(name, { at: V(...at).applyMatrix4(this.m).sub(this.origin).toArray(), parent: this.node });
    return new Pen(this.p, g, V(...at).applyMatrix4(this.m), this.broken, this.m);
  }

  place(from) {
    for (const b of this.p.blocks.slice(from)) for (const f of b.faces) {
      f.p = f.p.map((v) => v.clone().applyMatrix4(this.m).sub(this.origin));
      if (this.flip) f.p.reverse();
    }
  }
  opts(o) { return { parent: this.node, ppm: 44, ...o }; }
  emit(name, faces, paint, o = {}) { const n = this.p.blocks.length; add(this.p, name, faces, paint, this.opts({ tint: paint === COAT, ...o })); this.place(n); }
  via(draw) { const n = this.p.blocks.length; draw(); this.place(n); }

  /** A box, corners in any order; `e`: its edges eased by so much (0: a plain box, a quarter of the facets). */
  box(name, b, paint, e = 0, o = {}) {
    const c = [0, 1, 2].map((i) => Math.min(b[i], b[i + 3])).concat([0, 1, 2].map((i) => Math.max(b[i], b[i + 3])));
    if (e > 0) { const k = Math.min(e, (c[3] - c[0]) * .45, (c[4] - c[1]) * .45, (c[5] - c[2]) * .45); this.via(() => bevel(this.p, name, c, k, paint, this.opts({ tint: paint === COAT, ...o }))); return; }
    const [x0, y0, z0, x1, y1, z1] = c, P = (i) => V(i & 1 ? x1 : x0, i & 2 ? y1 : y0, i & 4 ? z1 : z0);
    const skip = o.skip ?? '';
    const sides = [['l', [0, 4, 6, 2], [-1, 0, 0]], ['r', [1, 5, 7, 3], [1, 0, 0]], ['d', [0, 1, 5, 4], [0, -1, 0]], ['u', [2, 3, 7, 6], [0, 1, 0]], ['f', [0, 1, 3, 2], [0, 0, -1]], ['b', [4, 5, 7, 6], [0, 0, 1]]];
    this.emit(name, sides.filter(([k]) => !skip.includes(k)).map(([, q, n]) => long(q.map(P), V(...n))), paint, o);
  }
  hull(name, points, paint, o = {}) { this.via(() => hull(this.p, name, points.map((v) => (v.isVector3 ? v : V(...v))), paint, this.opts({ tint: paint === COAT, ...o }))); }
  cyl(name, axis, c, r, len, n, paint, o = {}, r1 = r) { this.via(() => cyl(this.p, name, axis, c, r, len, n, paint, this.opts({ tint: paint === COAT, ...o }), r1)); }

  /** A pipe of radius r (a number or one per point) along points, its joints mitred. */
  tube(name, points, r, paint, { n = 6, closed = false, caps = !closed, flat: squash = 1, ...o } = {}) {
    const ps = points.map((v) => (v.isVector3 ? v.clone() : V(...v))), N = ps.length, rs = (i) => (Array.isArray(r) ? r[i] : r);
    const dir = (i) => (i < 0 || i >= N - 1) && !closed ? null : ps[(i + 1) % N].clone().sub(ps[(i + N) % N]).normalize();
    let side = null;
    const rings = ps.map((v, i) => {
      const a = dir(closed ? (i + N - 1) % N : i - 1), b = dir(i), d0 = a ?? b, d1 = b ?? a, t = d0.clone().add(d1).normalize();
      if (!side) { side = Math.abs(t.y) < .9 ? V(0, 1, 0) : V(1, 0, 0); }
      side = side.clone().addScaledVector(t, -side.dot(t)).normalize();
      const up = t.clone().cross(side), k = 1 / Math.max(.45, t.dot(d0)), bend = d1.clone().sub(d0);
      bend.addScaledVector(t, -bend.dot(t));
      if (bend.length() > 1e-3) bend.normalize(); else bend.set(0, 0, 0);
      return Array.from({ length: n }, (_, j) => {
        const w = ((j + .5) * TAU) / n, q = side.clone().multiplyScalar(Math.cos(w) * rs(i)).addScaledVector(up, Math.sin(w) * rs(i) * squash);
        return v.clone().add(q).addScaledVector(bend, q.dot(bend) * (k - 1));
      });
    });
    const faces = [];
    for (let i = 0; i < (closed ? N : N - 1); i++) {
      const A = rings[i], B = rings[(i + 1) % N], c = ps[i].clone().add(ps[(i + 1) % N]).multiplyScalar(.5);
      for (let j = 0; j < n; j++) { const q = [A[j], B[j], B[(j + 1) % n], A[(j + 1) % n]]; faces.push(face(q, mid(q).sub(c))); }
    }
    if (caps) for (const [i, d] of [[0, dir(0).negate()], [N - 1, dir(N - 2)]]) for (let j = 1; j < n - 1; j++) faces.push(face([rings[i][0], rings[i][j], rings[i][j + 1]], d));
    this.emit(name, faces, paint, o);
  }

  /** A turned shape: [along, radius] points spun round an axis through c. `span`: part of a turn [a, b]. */
  lathe(name, axis, c, profile, n, paint, { span, inside = false, turn = Math.PI / n, ...o } = {}) {
    const at = (t, r, a) => { const u = Math.cos(a) * r, w = Math.sin(a) * r; return axis === 'x' ? V(c[0] + t, c[1] + u, c[2] + w) : axis === 'y' ? V(c[0] + u, c[1] + t, c[2] + w) : V(c[0] + u, c[1] + w, c[2] + t); };
    const [a0, a1] = span ?? [turn, turn + TAU], faces = [];
    // Which way is outside: from the profile's winding, so that hollow shapes come out right too.
    for (let i = 1; i < profile.length; i++) {
      const [t0, r0] = profile[i - 1], [t1, r1] = profile[i];
      for (let k = 0; k < n; k++) {
        const u = a0 + ((a1 - a0) * k) / n, v = a0 + ((a1 - a0) * (k + 1)) / n, m = (u + v) / 2;
        const q = [at(t0, r0, u), at(t0, r0, v), at(t1, r1, v), at(t1, r1, u)];
        const d = at(-(r1 - r0), t1 - t0, m).sub(V(...c));
        if (inside) d.negate();
        faces.push(...(r0 < 1e-4 ? [face([q[0], q[2], q[3]], d)] : r1 < 1e-4 ? [face([q[0], q[1], q[2]], d)] : [face(q, d)]));
      }
    }
    this.emit(name, faces, paint, o);
  }

  /** A flat outline given thickness: `axis` 'x' takes [z, y] points, 'y' [x, z], 'z' [x, y]; from t0 to t1. */
  extrude(name, axis, poly, t0, t1, paint, { edge = paint, caps = true, ...o } = {}) {
    const at = ([a, b], t) => (axis === 'x' ? V(t, b, a) : axis === 'y' ? V(a, t, b) : V(a, b, t));
    const n = axis === 'x' ? V(1, 0, 0) : axis === 'y' ? V(0, 1, 0) : V(0, 0, 1);
    const pts = poly.map(([a, b]) => new Vector2(a, b)), cw = ShapeUtils.isClockWise(pts), lo = Math.min(t0, t1), hi = Math.max(t0, t1), caps2 = [], rim = [];
    if (caps) for (const [i, j, k] of poly.length === 4 && convex(poly) ? [] : ShapeUtils.triangulateShape(cw ? [...pts].reverse() : pts, []).map((f) => (cw ? f.map((v) => poly.length - 1 - v) : f))) {
      caps2.push(face([poly[i], poly[j], poly[k]].map((v) => at(v, hi)), n), face([poly[i], poly[j], poly[k]].map((v) => at(v, lo)), n.clone().negate()));
    }
    if (caps && !caps2.length) caps2.push(long(poly.map((v) => at(v, hi)), n), long(poly.map((v) => at(v, lo)), n.clone().negate()));
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i], b = poly[(i + 1) % poly.length], d = at([b[1] - a[1], a[0] - b[0]], 0).multiplyScalar(cw ? -1 : 1);
      if (Math.hypot(b[0] - a[0], b[1] - a[1]) > 1e-5) rim.push(long([at(a, lo), at(b, lo), at(b, hi), at(a, hi)], d));
    }
    if (edge === paint) this.emit(name, [...caps2, ...rim], paint, o); else { this.emit(name, caps2, paint, o); this.emit(`${name}-edge`, rim, edge, o); }
  }

  /**
   * A skin through rows of points. `out`: a direction, or a function of a facet's middle. `inner`:
   * the paint of its other side (null: none), `thick` behind it. `glass`: see-through.
   */
  skin(name, rows, out, paint, { inner = LINER, thick = .02, closed = false, ...o } = {}) {
    const outer = [], back = [], m = rows[0].length;
    for (let i = 1; i < rows.length; i++) for (let j = 0; j < (closed ? m : m - 1); j++) {
      const q = [rows[i - 1][j], rows[i][j], rows[i][(j + 1) % m], rows[i - 1][(j + 1) % m]], d = typeof out === 'function' ? out(mid(q)) : out;
      if (area(q) < 1e-6) continue;
      // A bent quad is two facets, or its far corner would stand off its neighbour.
      const n0 = q[1].clone().sub(q[0]).cross(q[2].clone().sub(q[0])).normalize(), bent = Math.abs(n0.dot(q[3].clone().sub(q[0]))) > .004;
      for (const t of bent ? [[q[0], q[1], q[2]], [q[0], q[2], q[3]]] : [q]) {
        if (area(t) < 1e-6) continue;
        const f = face(t, d); outer.push(f);
        if (inner) { const n = f.p[1].clone().sub(f.p[0]).cross(f.p[2].clone().sub(f.p[0])).normalize(); back.push(face(t.map((v) => v.clone().addScaledVector(n, -thick)), n.clone().negate())); }
      }
    }
    this.emit(name, outer, paint, o);
    if (back.length) this.emit(`${name}-in`, back, inner, { glass: o.glass });
  }
  /** A closed body through rings of points, facing away from each ring's middle; `caps` close its ends. */
  loft(name, rings, paint, { caps = true, inner = null, ...o } = {}) {
    const mids = rings.map(mid), near = (v) => mids.reduce((a, b) => (b.distanceTo(v) < a.distanceTo(v) ? b : a));
    this.skin(name, rings, (v) => v.clone().sub(near(v)), paint, { closed: true, inner, ...o });
    if (!caps) return;
    const faces = [];
    for (const [i, j] of [[0, 1], [rings.length - 1, rings.length - 2]]) { const c = mids[i], d = c.clone().sub(mids[j]); rings[i].forEach((v, k) => { const t = [c, v, rings[i][(k + 1) % rings[i].length]]; if (area(t) > 1e-6) faces.push(face(t, d)); }); }
    if (faces.length) this.emit(`${name}-cap`, faces, paint, o);
  }
  /** One flat face showing a picture (gauges, a label). */
  decal(name, corners, out, paint, o = {}) { this.emit(name, [face(corners.map((v) => (v.isVector3 ? v : V(...v))), V(...out))], paint, o); }

  /** A pane through 3+ corners; broken: the splinters left round its edge. */
  glass(name, corners, out, { paint = GLASS, thick = .008 } = {}) {
    const cs = corners.map((v) => (v.isVector3 ? v : V(...v))), d = out.isVector3 ? out : V(...out);
    if (!this.broken) { this.panes(name, cs.slice(2).map((_, i) => [cs[0], cs[i + 1], cs[i + 2]]), d, paint, thick); return; }
    const r = rng(`${name}${cs[0].x}${cs[0].z}`), c = mid(cs), shards = [];
    cs.forEach((a, i) => {
      const b = cs[(i + 1) % cs.length], n = Math.max(2, Math.round(a.distanceTo(b) / .16));
      for (let k = 0; k < n; k++) { if (r() < .3) continue; const p0 = a.clone().lerp(b, k / n), p1 = a.clone().lerp(b, (k + 1) / n); shards.push([p0, p1, p0.clone().lerp(p1, r()).lerp(c, .1 + r() * .3)]); }
    });
    this.panes(name, shards, d, paint, thick);
  }
  panes(name, tris, d, paint, thick) {
    const n = d.clone().normalize().multiplyScalar(thick);
    this.emit(name, [...tris.map((t) => face(t, d)), ...tris.map((t) => face(t.map((v) => v.clone().sub(n)), d.clone().negate()))], paint, { glass: true });
  }
}

const mid = (vs) => vs.reduce((a, v) => a.add(v), V(0, 0, 0)).multiplyScalar(1 / vs.length);
/** A quad whose first edge is its longer one, so that wood grain runs along it. */
function long(q, out) { return face(q[0].distanceTo(q[1]) >= q[1].distanceTo(q[2]) ? q : [q[1], q[2], q[3], q[0]], out); }
function convex(q) { let s = 0; for (let i = 0; i < 4; i++) { const [a, b, c] = [q[i], q[(i + 1) % 4], q[(i + 2) % 4]], k = Math.sign((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0])); if (k && s && k !== s) return false; s ||= k; } return true; }

// --- breaking -----------------------------------------------------------------------------------

const bend = (v, k) => {
  const f = (a, b, c) => Math.sin(v.x * a + v.y * b + v.z * c);
  return V(f(4.1, 5.3, 6.7) * .9 + f(9.2, 2.1, -3.7) * .4, -Math.abs(f(5.7, 3.1, 4.4)) * .8, f(6.3, -4.9, 5.1) * .9 + f(-2.7, 8.8, 3.3) * .4).multiplyScalar(k);
};
/** Bends and scratches the blocks drawn since `from`; `k`: how far, in metres. */
export function wreck(p, from, origin, k = .035) {
  for (const b of p.blocks.slice(from)) {
    if (!b.glass) for (const f of b.faces) f.p = f.p.map((v) => v.clone().add(bend(v.clone().add(origin), k)));
    b.paint = worn(b.paint);
    if (b.glow) b.glow = false;
  }
}

/**
 * kitOf with pens: `slot` and `shelf` return `look(name, parts, draw(pen, node), { states, open, bend })`.
 * Broken looks are the same drawing, wrecked.
 */
export function penKit(p, extras) {
  const kit = kitOf(p, extras);
  const pens = (look) => (name, parts, draw, { bend: k = .035, ...o } = {}) => look(name, typeof parts === 'string' ? parts.split(' ') : parts, (q, node) => {
    const from = p.blocks.length;
    draw(new Pen(p, node, q.origin, q.broken), node);
    if (q.broken && k) wreck(p, from, q.origin, k);
  }, o);
  return { slot: (...a) => pens(kit.slot(...a)), shelf: (...a) => pens(kit.shelf(...a)), opening: kit.opening, core: kit };
}
export { Vector3 };
