// Armour lying on the ground: every piece is a curved surface (limb, torso, dome …) dressed in a
// style (mail, scales, splints, plates, quilting …). Units are metres; +y up, neck towards −z.
import { V, add } from './lowpoly.js';
import { clothP, denimP, fill, flat, knitP, layers, plasticP, shade, speckle, steelP, woodP } from './item-kit.js';

export { V, clothP, denimP, fill, flat, knitP, layers, plasticP, shade, speckle, steelP, woodP };
export const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (t) => Math.min(1, Math.max(0, t));
/** Piecewise linear curve through [t, value] points. */
export const curve = (pts) => (t) => {
  if (t <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) return lerp(pts[i - 1][1], pts[i][1], (t - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0]));
  return pts.at(-1)[1];
};

// --- surfaces -----------------------------------------------------------------------------------

/** fn(u, v) → Vector3; u runs along the piece, v across it; `centre` is a point (or fn of u) inside. */
export function surf(fn, centre, wrap = false) {
  const inside = typeof centre === 'function' ? centre : () => centre;
  const lim = wrap ? (v) => v : clamp;
  const normal = (u, v) => {
    const e = .012, q = fn(u, v), away = q.clone().sub(inside(u));
    const n = fn(clamp(u + e), v).sub(fn(clamp(u - e), v)).cross(fn(u, lim(v + e)).sub(fn(u, lim(v - e))));
    if (n.length() < 1e-9) return away.normalize();
    n.normalize();
    return n.dot(away) < 0 ? n.negate() : n;
  };
  const at = (u, v, lift = 0) => { const q = fn(u, v); return lift ? q.addScaledVector(normal(u, v), lift) : q; };
  const run = (f) => { let d = 0; for (let k = 0; k < 8; k++) d += f(k / 8).distanceTo(f((k + 1) / 8)); return d; };
  return { fn, at, normal, wrap, inside, su: run((t) => fn(t, .5)), sv: run((t) => fn(.5, t)) };
}
/** Part of a surface, optionally lifted from it by a number or (u, v) → number. */
export function sub(s, u0, u1, v0, v1, lift = 0) {
  const l = typeof lift === 'function' ? lift : () => lift;
  return surf((u, v) => s.at(lerp(u0, u1, u), lerp(v0, v1, v), l(u, v)), (u) => s.inside(lerp(u0, u1, u)), s.wrap && v0 === 0 && v1 === 1);
}
/** Raised channels: n of them, running along u (or along v with dir 'v'). */
export const ripple = (s, n, h, dir = 'u') => sub(s, 0, 1, 0, 1, (u, v) => h * (((dir === 'u' ? v : u) * 2 * n) % 2 > .99 && ((dir === 'u' ? v : u) * 2 * n) % 2 < 1.01 ? 1 : Math.abs(Math.sin(Math.PI * n * (dir === 'u' ? v : u)))));

const quad = (pts, out, side) => {
  const [a, b, c, d = c] = pts, n = c.clone().sub(a).cross(d.clone().sub(b));
  if (n.length() < 1e-12) n.copy(b).sub(a).cross(c.clone().sub(a));
  return { p: n.dot(out) < 0 ? [...pts].reverse() : pts, side, wm: Math.max(a.distanceTo(b), c.distanceTo(d), .01), hm: Math.max(b.distanceTo(c), a.distanceTo(d), .01) };
};
const mean = (pts) => pts.reduce((s, q) => s.add(q), V(0, 0, 0)).multiplyScalar(1 / pts.length);
const tidy = (pts) => pts.filter((q, i) => q.distanceTo(pts[(i + 1) % pts.length]) > 1e-6);

/** A shell of `t` thickness over the whole surface. o.solid fills it down to the ground. */
export function panel(p, name, s, [nu, nv], t, paint, o = {}) {
  const outer = [], inner = [];
  for (let i = 0; i <= nu; i++) {
    outer.push([]); inner.push([]);
    for (let j = 0; j <= nv; j++) {
      const q = s.at(i / nu, j / nv); outer[i].push(q);
      inner[i].push(o.solid ? V(q.x, 0, q.z) : s.at(i / nu, j / nv, -t));
    }
  }
  const top = [], under = [];
  const push = (list, pts, out, side) => { const q = tidy(pts); if (q.length > 2) list.push(quad(q, out, side)); };
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const n = s.normal((i + .5) / nu, (j + .5) / nv);
    push(top, [outer[i][j], outer[i][j + 1], outer[i + 1][j + 1], outer[i + 1][j]], n, `o${i}-${j}`);
    if (!o.solid) push(under, [inner[i][j], inner[i][j + 1], inner[i + 1][j + 1], inner[i + 1][j]], n.clone().negate(), `i${i}-${j}`);
  }
  const edge = (a, b, c, d, back) => { const pts = [a, b, c, d]; push(top, pts, mean([a, b]).sub(back), 'edge'); };
  for (let j = 0; j < nv; j++) {
    if (!o.closed) edge(outer[0][j], outer[0][j + 1], inner[0][j + 1], inner[0][j], mean([outer[1][j], outer[1][j + 1]]));
    edge(outer[nu][j], outer[nu][j + 1], inner[nu][j + 1], inner[nu][j], mean([outer[nu - 1][j], outer[nu - 1][j + 1]]));
  }
  if (!s.wrap) for (let i = 0; i < nu; i++) for (const [j, k] of [[0, 1], [nv, nv - 1]]) edge(outer[i][j], outer[i + 1][j], inner[i + 1][j], inner[i][j], mean([outer[i][k], outer[i + 1][k]]));
  add(p, name, top, paint, o);
  if (under.length && !o.bare) add(p, `${name} lining`, under, o.lining ?? paint, o);
}

/** Collects small raised pieces so that a hundred scales stay one part. */
export class Bits {
  constructor(s) { this.s = s; this.faces = []; }
  raise(top, base) {
    const c = mean(top), n = c.clone().sub(mean(base));
    if (top.length > 4) for (let i = 1; i < top.length - 1; i += 2) this.faces.push(quad(tidy([top[0], top[i], top[i + 1], top[Math.min(i + 2, top.length - 1)]]), n, 'top'));
    else this.faces.push(quad(top, n, 'top'));
    top.forEach((q, i) => { const j = (i + 1) % top.length; this.faces.push(quad([q, top[j], base[j], base[i]], mean([q, top[j]]).sub(c), 'rim')); });
    return this;
  }
  /** A flat plate on the uv polygon; lift may differ from the first corner's u to the last. */
  tile(uv, t = .006, a = 0, b = a) {
    const us = uv.map((q) => q[0]), u0 = Math.min(...us), u1 = Math.max(...us);
    const l = (u) => lerp(a, b, (u - u0) / (u1 - u0 || 1));
    return this.raise(uv.map(([u, v]) => this.s.at(clamp(u), this.s.wrap ? v : clamp(v), l(u) + t)), uv.map(([u, v]) => this.s.at(clamp(u), this.s.wrap ? v : clamp(v), Math.min(l(u) - .001, 0))));
  }
  /** A curved band between u0..u1 and v0..v1, bent over nv steps. */
  band(u0, u1, v0, v1, { t = .006, a = 0, b = a, nv = 6, nu = 1 } = {}) {
    const g = (k, l) => Array.from({ length: nu + 1 }, (_, i) => Array.from({ length: nv + 1 }, (_, j) => this.s.at(clamp(lerp(u0, u1, i / nu)), lerp(v0, v1, j / nv), l ? lerp(a, b, i / nu) + t : -.001)));
    const top = g(0, true), base = g(0, false), f = this.faces;
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
      const pts = tidy([top[i][j], top[i][j + 1], top[i + 1][j + 1], top[i + 1][j]]);
      if (pts.length > 2) f.push(quad(pts, mean(pts).sub(mean([base[i][j], base[i][j + 1], base[i + 1][j + 1], base[i + 1][j]])), `t${j}`));
    }
    const side = (x, y, z, w, back) => { const q = tidy([x, y, z, w]); if (q.length > 2) f.push(quad(q, mean([x, y]).sub(back), 'rim')); };
    for (let j = 0; j < nv; j++) {
      side(top[0][j], top[0][j + 1], base[0][j + 1], base[0][j], top[nu][j]);
      side(top[nu][j], top[nu][j + 1], base[nu][j + 1], base[nu][j], top[0][j]);
    }
    if (!(this.s.wrap && v1 - v0 > .999)) for (let i = 0; i < nu; i++) for (const [j, k] of [[0, 1], [nv, nv - 1]]) side(top[i][j], top[i + 1][j], base[i + 1][j], base[i][j], top[i][k]);
    return this;
  }
  stud(u, v, r = .006, h = .006, lift = 0, tip = .55) {
    const { s } = this, n = s.normal(clamp(u), v), c = s.at(clamp(u), v, lift);
    const x = Math.abs(n.z) < .9 ? V(0, 0, 1).cross(n).normalize() : V(1, 0, 0), y = n.clone().cross(x);
    const ring = (rr, l) => [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([i, j]) => c.clone().addScaledVector(x, i * rr).addScaledVector(y, j * rr).addScaledVector(n, l));
    return this.raise(ring(r * tip, h), ring(r, -.001));
  }
  /** A ribbon through uv points. */
  strap(uv, w = .018, t = .004, lift = 0) {
    const pts = uv.map(([u, v]) => ({ q: this.s.at(clamp(u), v, lift), n: this.s.normal(clamp(u), v) }));
    const rows = pts.map(({ q, n }, i) => {
      const d = (pts[i + 1] ?? pts[i]).q.clone().sub((pts[i - 1] ?? pts[i]).q), x = d.cross(n).normalize().multiplyScalar(w / 2);
      return { l: q.clone().sub(x).addScaledVector(n, t), r: q.clone().add(x).addScaledVector(n, t), L: q.clone().sub(x).addScaledVector(n, -.002), R: q.clone().add(x).addScaledVector(n, -.002), n, x };
    });
    for (let i = 1; i < rows.length; i++) {
      const a = rows[i - 1], b = rows[i];
      this.faces.push(quad([a.l, a.r, b.r, b.l], a.n, 'top'), quad([a.l, b.l, b.L, a.L], a.x.clone().negate(), 'rim'), quad([a.r, b.r, b.R, a.R], a.x, 'rim'));
    }
    return this;
  }
  put(p, name, paint, o = {}) { if (this.faces.length) add(p, name, this.faces, paint, o); return this; }
}
export const bits = (s) => new Bits(s);

/** A straight or bent limb cover. arc in turns (1 = closed tube). bend lets the far end drift in x. */
export function limb({ x = 0, z = 0, len, r, arc = .5, flatY = .85, y = 0, toX = x, squash = 1 }) {
  const rr = typeof r === 'function' ? r : curve(r.length ? [[0, r[0]], [1, r[1]]] : [[0, r], [1, r]]);
  const half = arc * Math.PI, drop = Math.min(0, Math.cos(half));
  const cy = (u) => y - drop * rr(u) * flatY;
  return surf((u, v) => { const a = (v - .5) * 2 * half; return V(lerp(x, toX, u) + Math.sin(a) * rr(u) * squash, cy(u) + Math.cos(a) * rr(u) * flatY, z + u * len); }, (u) => V(lerp(x, toX, u), cy(u), z + u * len), arc >= 1);
}
/** The front of a torso lying on its back: shoulders, neck scoop, arm holes, dome. */
export function torso({ z = -.32, len = .6, w = [[0, .17], [.2, .15], [.42, .205], [.75, .19], [1, .205]], dome = .1, neck = .075, scoop = .075, base = .014, slope = .035, hem = 0, prof = [[0, .35], [.35, 1], [.75, .85], [1, .72]], ridge = 0 } = {}) {
  const W = curve(w), P = curve(prof);
  const nk = neck / W(0);
  return surf((u, v) => {
    const t = 2 * v - 1, a = Math.abs(t);
    const top = a < nk ? scoop * Math.sqrt(1 - (a / nk) ** 2) : slope * (a - nk) / (1 - nk);
    const end = len + hem * (1 - t * t);
    return V(t * W(u), base + dome * P(u) * Math.sqrt(Math.max(0, 1 - a ** 2.6)) + ridge * Math.max(0, 1 - a * 5) * P(u), z + lerp(top, end, u));
  }, (u) => V(0, -.4, z + u * len));
}
/** The matching back: flat on the ground, higher at the neck. */
export const torsoBack = (o = {}) => torso({ ...o, dome: .012, base: .012, scoop: .02, ridge: 0 });
/** A head-shaped dome standing on the ground: u from the crown down to the rim, v once round, .5 = front (−z). */
export function dome({ rx = .105, rz = .125, h = .17, y = 0, cap = .62, flare = 1, prof = null, point = 0, x = 0, z = 0 }) {
  // Fraction of the way round the crown arc, then straight down to the rim.
  const shape = prof ? curve(prof) : null;
  return surf((u, v) => {
    const a = (v - .5) * 2 * Math.PI;
    let r, yy;
    if (shape) { r = shape(u); yy = y + h * (1 - u); } else if (u < cap) { const t = (u / cap) * Math.PI / 2; r = Math.sin(t); yy = y + h * (1 - cap * .8) + h * cap * .8 * Math.cos(t); r = r * (1 - point * (1 - u / cap)); } else { r = lerp(1, flare, (u - cap) / (1 - cap)); yy = y + h * (1 - cap * .8) * (1 - (u - cap) / (1 - cap)); }
    return V(x + Math.sin(a) * r * rx, yy, z - Math.cos(a) * r * rz);
  }, (u) => V(x, y + h * .45, z), true);
}

// --- paints -------------------------------------------------------------------------------------

/** Steel grades: the metal, its fittings and its straps/lining, told apart at a glance. */
export const GRADES = {
  lc: { steel: 0xa8a69b, rivet: 0x6f675c, strap: 0x9a7348, cloth: 0xa08a68, rust: 0x8d6a4c },
  mc: { steel: 0x98a0a3, rivet: 0xc3cacb, strap: 0x5f4432, cloth: 0x5d6b52 },
  hc: { steel: 0x74838b, rivet: 0xc4a255, strap: 0x33435a, cloth: 0x3c5272 },
  ch: { steel: 0x59646b, rivet: 0xb87f4a, strap: 0x33302f, cloth: 0x7d3a36 },
  qt: { steel: 0x7e7a89, rivet: 0xd8d6cc, strap: 0x5a3040, cloth: 0x54476c, heat: 0xa88a5f },
  bronze: { steel: 0xb08a4a, rivet: 0x7d5f30, strap: 0x6e4b31, cloth: 0x8a4038 },
  iron: { steel: 0x6e6a66, rivet: 0x4a4744, strap: 0x6e4b31, cloth: 0x7b6a52 },
  junk: { steel: 0x8c8074, rivet: 0x5e5148, strap: 0x7a7f82, cloth: 0x6f6a5c, rust: 0x96603c },
  scrap: { steel: 0x8d8780, rivet: 0x55504b, strap: 0xb09a6e, cloth: 0x7d6f58, rust: 0x9a5f3a },
  silver: { steel: 0xd5d9d8, rivet: 0xc4a255, strap: 0x77675a, cloth: 0xe4dcc8 },
};
export const gradeOf = (id) => id.match(/(?:^|_)(lc|mc|hc|ch|qt)(?=_|$)/)?.[1];
export function metalP(g) {
  return speckle(`metal${g.steel}`, g.steel, [shade(g.steel, 1.1), shade(g.steel, .92), shade(g.steel, 1.05), shade(g.steel, .96), g.rust ?? g.heat ?? shade(g.steel, 1.05)], .2);
}
export const mailP = (hex) => (ctx, x, y, w, h) => {
  fill(ctx, x, y, w, h, shade(hex, .5));
  for (let j = 0; j < h; j += 2) for (let i = (j / 2) % 2 ? 1 : 0; i < w; i += 3) { fill(ctx, x + i, y + j, Math.min(2, w - i), 1, shade(hex, 1.12)); if (j + 1 < h) fill(ctx, x + i, y + j + 1, 1, 1, shade(hex, .82)); }
};
export const rubberP = speckle('tyre', 0x36383a, [0x2b2d2f, 0x434648], .4);
export const cardP = (hex = 0xb28d5c) => layers(flat(hex), (ctx, x, y, w, h) => { for (let i = 0; i < w; i += 3) fill(ctx, x + i, y, 1, h, shade(hex, .93)); });
export const furP = (hex) => speckle(`fur${hex}`, hex, [shade(hex, .75), shade(hex, .9), shade(hex, 1.2)], .55);
export const LEATHER = 0x7c5136, DARK = 0x2e3033;
