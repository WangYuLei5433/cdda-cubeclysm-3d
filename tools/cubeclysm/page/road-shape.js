// The surface of a road vehicle's body, from numbers: a side section swept along the body, a
// beltline, a deck (bonnet, boot), a glasshouse with its screens and a roof, wheel arches, and a
// nose and tail bent into shape. road-body.js cuts it along the CDDA mounts.
//
// Coordinates here are the straight body's: x from the body's middle, u = x as a fraction (−1…1),
// z along the vehicle (front −), t the glasshouse's height (0 the beltline, 1 the roof's edge).
// `warp` bends the nose and tail (every piece goes through it, so lamps and bumpers follow) and
// moves the body to its tiles.
import { V } from './lowpoly.js';
import { curve, lerp, out } from './vehicle-core.js';

export const crown = (u, n = 2) => 1 - Math.min(1, Math.abs(u)) ** n;
/** [z, value] knots, or one value everywhere. */
const along = (k, one = 1) => (Array.isArray(k) ? curve(k) : () => k ?? one);
const knots = (k) => (Array.isArray(k) ? k.map(([z]) => z) : []);

/** A sedan's side: [half width, height between sill and belt]. */
export const SEDAN = [[.90, 0], [.968, .18], [1, .60], [.982, .85], [.93, 1]];
/** A van's or bus's: nearly upright. */
export const SLAB = [[.955, 0], [.985, .12], [1, .5], [.99, 1]];
/** Pressed sheet: a truck's box. */
export const PLANK = [[1, 0], [1, 1]];

export class Shape {
  /**
   * W half width · SILL, FRONT, REAR · COWL, WIND the windscreen's foot and head (z) · BACK, DECK the
   * rear window's head and foot · belt, rail heights by z · edge the shoulder (fraction of W) · TOP the
   * roof's half width · wide, topWide plan outlines (fractions by z) · sec the side section · crownDeck,
   * crownRoof (a number or knots by z), roofPow · hood(u, z) extra height of the deck · bulge of the glasshouse's side · bow of
   * the screens [foot, head] · nose, tail { from, bow, taper, lean: [[y, dz]…] } · R tyre, ARCH arch
   * radius, archPow (2 round, 5 square), axles [z…] · cx the middle of the body in the vehicle.
   */
  constructor(s) {
    Object.assign(this, { SILL: .24, edge: .93, sec: SEDAN, crownDeck: .055, crownRoof: .085, roofPow: 2, deckPow: 2, bulge: 0, bow: [.09, .05], R: .39, ARCH: .465, archPow: 2, axles: [], cx: 0, hood: () => 0 }, s);
    this.belt = along(s.belt); this.rail = along(s.rail); this.wide = along(s.wide); this.topWide = along(s.topWide); this.crownAt = along(s.crownRoof, this.crownRoof);
    this.EDGE = this.edge * this.W;
    this.TOP ??= .8 * this.W;
    this.zs = [...knots(s.belt), ...knots(s.wide), ...(s.knots ?? [])];
    this.tops = [...knots(s.rail), ...knots(s.topWide), ...knots(s.crownRoof), ...knots(s.belt), ...knots(s.wide)];
    for (const [k, end] of [[s.nose, this.FRONT], [s.tail, this.REAR]]) if (k) for (const f of [.33, .66, 1]) this.zs.push(lerp(end, k.from, f));
    this.noseLean = along(s.nose?.lean, 0); this.tailLean = along(s.tail?.lean, 0);
    this.warp = this.warp.bind(this);
  }

  warp(p) {
    const u = p.x / this.W, { nose, tail } = this;
    if (nose && p.z < nose.from) {
      const t = (nose.from - p.z) / (nose.from - this.FRONT), y = p.y;
      p.z += t * (nose.bow ?? 0) * u * u + t * t * this.noseLean(y);
      p.x *= 1 - (nose.taper ?? 0) * t * t;
      p.y += t * t * (nose.lift ?? 0) * Math.max(0, 1 - y / .8);
    }
    if (tail && p.z > tail.from) {
      const t = (p.z - tail.from) / (this.REAR - tail.from), y = p.y;
      p.z += -t * (tail.bow ?? 0) * u * u + t * t * this.tailLean(y);
      p.x *= 1 - (tail.taper ?? 0) * t * t;
      p.y += t * t * (tail.lift ?? 0) * Math.max(0, 1 - y / .8);
    }
    p.x += this.cx;
    return p;
  }

  /** Height of the body's lower edge at z: the sill, or a wheel arch. */
  archAt(z) {
    let y = this.SILL;
    for (const c of this.axles) {
      const d = Math.abs(z - c) / this.ARCH;
      if (d < 1) y = Math.max(y, this.R + this.ARCH * (1 - d ** this.archPow) ** (1 / this.archPow));
    }
    return y;
  }
  /** A point on an arch's edge, a from 0 (front) to π. */
  archPoint(c, a, r = this.ARCH) {
    const n = 2 / this.archPow, co = Math.cos(a), si = Math.sin(a);
    return [c - Math.sign(co) * Math.abs(co) ** n * r, Math.max(this.SILL, this.R + Math.abs(si) ** n * r)];
  }
  /** The body's side at z, bottom to top. */
  side(s, z) {
    const b = this.belt(z), a = this.archAt(z), w = s * this.W * this.wide(z), n = this.sec.length;
    return this.sec.map(([k, f], i) => {
      const y = lerp(this.SILL, b, f);
      return V(w * (i === n - 1 ? this.edge : k), i < n - 1 && a > this.SILL ? Math.min(b, Math.max(y, a + i * .017)) : y, z);
    });
  }
  sideAt(s, z, y) {
    const c = this.side(s, z);
    for (let i = 1; i < c.length; i++) if (y <= c[i].y) return c[i - 1].clone().lerp(c[i], Math.max(0, (y - c[i - 1].y) / Math.max(1e-4, c[i].y - c[i - 1].y)));
    return c[c.length - 1].clone();
  }
  /** The deck at u (−1…1 between the shoulders). */
  deck(u, z) { return V(u * this.EDGE * this.wide(z), this.belt(z) + this.crownDeck * crown(u, this.deckPow) + this.hood(Math.abs(u), z), z); }
  /** The glasshouse's side. */
  house(s, z, t) { return V(s * (lerp(this.EDGE * this.wide(z), this.TOP * this.topWide(z), t) + this.bulge * 4 * t * (1 - t)), lerp(this.belt(z), this.rail(z), t), z); }
  roof(u, z) { return V(u * this.TOP * this.topWide(z), this.rail(z) + this.crownAt(z) * crown(u, this.roofPow), z); }
  /** The windscreen (front) or rear window: t 0 at the deck, 1 at the roof. */
  screen(front, u, t) {
    const [z0, z1, d] = front ? [this.COWL, this.WIND, -1] : [this.DECK, this.BACK, 1];
    const lo = this.deck(u, z0), hi = this.roof(u, z1);
    lo.z += d * this.bow[0] * crown(u); hi.z += d * this.bow[1] * crown(u);
    return lo.lerp(hi, t);
  }
  /** Any point of the side, the body's or the glasshouse's, by its height. */
  wall(s, z, y) {
    const b = this.belt(z);
    return y <= b ? this.sideAt(s, z, y) : this.house(s, z, Math.min(1, (y - b) / Math.max(.01, this.rail(z) - b)));
  }

  /** z stations between a and b: every knot of the outline, and samples round the arches. */
  stations(a, b, list = this.zs) {
    const zs = [a, b, ...list];
    if (list === this.zs) for (const c of this.axles) for (let i = 0; i <= 10; i++) zs.push(this.archPoint(c, (i * Math.PI) / 10)[0]);
    const r = [...new Set(zs.filter((z) => z >= a - 1e-6 && z <= b + 1e-6).map((z) => +z.toFixed(4)))].sort((p, q) => p - q);
    return r.filter((z, i) => !i || i === r.length - 1 || z - r[i - 1] > .012);
  }
  /** Where the floor of a wheel row is open to its wheels. */
  gaps(a, b) {
    let list = [[a, b]];
    for (const c of this.axles) list = list.flatMap(([p, q]) => (c + this.ARCH <= p || c - this.ARCH >= q ? [[p, q]] : [[p, c - this.ARCH], [c + this.ARCH, q]].filter(([m, n]) => n - m > .03)));
    return list;
  }
}

// --- convex windows in (h, T): h along the wall, T the metric height ------------------------------

/** Half planes [tag, nh, nt, c]: nh·h + nt·T ≤ c, cut from a big square; corners tagged by the edge that starts at them. */
export function region(planes) {
  let poly = [[-99, -99, ''], [99, -99, ''], [99, 99, ''], [-99, 99, '']];
  for (const [tag, nh, nt, c] of planes) {
    const next = [], d = poly.map(([h, t]) => nh * h + nt * t - c);
    poly.forEach((p, i) => {
      const j = (i + 1) % poly.length, q = poly[j], cut = () => { const k = d[i] / (d[i] - d[j]); return [lerp(p[0], q[0], k), lerp(p[1], q[1], k)]; };
      if (d[i] <= 1e-9) { next.push(p); if (d[j] > 1e-9) next.push([...cut(), tag]); } else if (d[j] <= 1e-9) next.push([...cut(), p[2]]);
    });
    poly = next.filter((p, i) => { const q = next[(i + 1) % next.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-4; });
    if (poly.length < 3) return [];
  }
  return poly;
}
export const areaOf = (poly) => Math.abs(poly.reduce((a, p, i) => { const q = poly[(i + 1) % poly.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
export { out };
