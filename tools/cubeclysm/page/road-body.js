// Builds a road vehicle's kit from a drawing (`spec`): its CDDA layout as a grid of letters and one
// or more body sections (road-shape.js). Every mount gets the piece of body on its tile, with looks
// for all the parts that can be mounted there; docs/vehicle-kits.zh.md has the rules.
//
// Grid: `x` the front row's mount, `y` the left column's; rows from left to right side of the
// vehicle, cells from front to rear. Letters: h low panel, W window, B wall, d glazed door, D solid
// door, S sliding or roller door, T tail door or lid, r roof, O wheel, c controls, s seat, L
// headlight, R U red and blue lights, M wing mirror, m muffler, t tank, E engine, . frame only; - nothing.
import { flat } from './props.js';
import { V, add, cyl, hull } from './lowpoly.js';
import {
  AHEAD, AMBER, ANY, ASTERN, BARRED, CARPET, CHROME, COAT, DOORS, DOORS_BLANK, DOORS_GLASS, FRAMES, FULL, GLAZED, HEAVY, LAMP, LIDS, LINER, LOW, METAL, Piece, RAIL, RED, ROAD_WHEELS, STEEL, TRIM, UP, CLOTH, WRECKED, area, bars, face, kitOf, lerp, normal, onQuad, out, shareSwatches, steering, strap,
} from './vehicle-core.js';
import { Shape, areaOf, region } from './road-shape.js';
import { LAYOUTS } from './road-layouts.js';
import { WHEELS } from './road-wheels.js';

export const ROOFS = ['roof', 'hdroof', 'roof_cloth', 'roof_wood'];
export const PLATES = ['plating_*', 'rebar_plate', 'spring_plate'];
const ALL = [...LOW, ...FULL, ...GLAZED, ...DOORS, ...LIDS];
/** Straps show heavy steel; the light alloy of a sports car looks like any panel. */
const HARD = HEAVY.filter((id) => id !== 'xlhalfboard');
const SEAM = .007;
const has = (c, letters) => [...letters].some((l) => c.includes(l));
const uniq = (l) => [...new Set(l)];
const z1of = (b, S) => Math.min(b, S.BACK);
export const BLACK = flat(0x17181a), PLATE = flat(0xd9d6c4), WHITE = flat(0xe4e4df), YELLOW = flat(0xd9a92e);

// --- small things on a bent body -----------------------------------------------------------------

/** A chamfered box round a point of the straight body. */
export function knob(q, name, v, [dx, dy, dz], e, paint, o) {
  const c = q.warp(v.clone());
  q.box(name, [c.x - dx, c.y - dy, c.z - dz, c.x + dx, c.y + dy, c.z + dz], e, paint, { tint: paint === COAT, ...o });
}
/** A plain box on the straight body, bent with it: rails, sills, bumpers of steel. */
export function beam(q, name, [x0, y0, z0, x1, y1, z1], paint = RAIL, o = METAL) {
  const pts = [];
  for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) pts.push(q.warp(V(x, y, z)).sub(q.origin));
  hull(q.p, name, pts, paint, q.opts({ tint: paint === COAT, ...o }));
}
/** A bar between two points of the straight body, square `w` thick. */
export function rod(q, name, a, b, w, paint = RAIL, o = METAL) {
  const p = q.warp(a.clone()).sub(q.origin), r = q.warp(b.clone()).sub(q.origin), d = r.clone().sub(p).normalize();
  const n = Math.abs(d.y) > .9 ? V(1, 0, 0) : V(0, 1, 0), e = d.clone().cross(n).normalize(), f = d.clone().cross(e).normalize(), pts = [];
  for (const c of [p, r]) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([i, j]) => [(i + j) * .5, (i - j) * .5])) pts.push(c.clone().addScaledVector(e, i * w).addScaledVector(f, j * w));
  hull(q.p, name, pts, paint, q.opts({ tint: paint === COAT, ...o }));
}
/** A sheet painted on both sides, `t` thick. */
function board(q, name, rows, dir, paint, t) {
  const n = dir.clone().normalize().multiplyScalar(-t);
  q.sheet(name, rows, dir, paint, { thick: t * .9 });
  q.sheet(name, rows.map((r) => r.map((v) => v.clone().add(n))), n, paint, { back: null });
}
/** A short cylinder; `axis` 'x' | 'y' | 'z'. */
export function drum(q, name, axis, v, r, len, sides, paint, o = {}, r1 = r) {
  const c = q.warp(v.clone()).sub(q.origin);
  cyl(q.p, name, axis, c.toArray(), r, len, sides, paint, q.opts({ tint: paint === COAT, ...o }), r1);
}

/** Rivets as low studs, all in one mesh: a car has hundreds, so each is five facets. `long` stretches them lengthways. */
export function rivets(q, points, dir, off = .02, { name = 'rivet', r = .013, h = .013, long = 1, paint = TRIM } = {}) {
  const n = dir.clone().normalize(), e = (Math.abs(n.y) > .9 ? V(1, 0, 0) : V(0, 1, 0)).cross(n).normalize(), f = n.clone().cross(e), faces = [];
  const ring = (c, r, h) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => c.clone().addScaledVector(e, i * r * long).addScaledVector(f, j * r).addScaledVector(n, h));
  for (const v of points) {
    const c = q.dent(q.warp(v.clone()), n).sub(q.origin), a = ring(c, r, off), b = ring(c, r * .6, off + h);
    faces.push(face(b, n));
    for (let i = 0; i < 4; i++) { const k = (i + 1) % 4; faces.push(face([a[i], a[k], b[k], b[i]], a[i].clone().add(a[k]).multiplyScalar(.5).sub(c).addScaledVector(n, -off))); }
  }
  add(q.p, name, faces, paint, q.opts());
}
/** A curtain behind a window, drawn or pushed aside; its folds run the whole height. */
function curtain(q, c, dir, open) {
  const n = dir.clone().normalize(), k = open ? 4 : 8, w = open ? .17 : 1;
  const row = (v) => Array.from({ length: k + 1 }, (_, i) => onQuad(c, (i / k) * w + (open ? .01 : 0), v).addScaledVector(n, -.055 - (i % 2 ? (open ? .045 : .034) : 0)));
  q.sheet('curtain', [row(0), row(.97)], dir, CLOTH, { back: CLOTH, thick: .004 });
  q.sheet('curtain-rod', [.97, 1].map((v) => [0, 1].map((u) => onQuad(c, u, v).addScaledVector(n, -.06))), dir, TRIM, { thick: .012, back: TRIM });
}
/**
 * `Piece.skin` for the big sheets of road vehicles: when broken only edges longer than `LONG` get a
 * middle point to dent (neighbours share the edge, so they stay joined), and the inside keeps its facets.
 */
const LONG = .3;
function skin(name, polys, dir, paint, o = {}) {
  if (!this.broken || o.glass) return Piece.prototype.skin.call(this, name, polys, dir, paint, o);
  const { back = LINER, thick = .018, flatIn = false, ...more } = o, n = dir.clone().normalize(), outer = [], inner = [], body = paint === COAT;
  const put = (v) => this.dent(this.warp(v.clone()), n, flatIn ? 0 : 1).sub(this.origin);
  for (const poly of polys) {
    const rim = poly.flatMap((v, i) => { const w = poly[(i + 1) % poly.length]; return name !== 'plate' && v.distanceTo(w) > LONG ? [v, v.clone().add(w).multiplyScalar(.5)] : [v]; }), pts = rim.map(put), added = rim.length - poly.length, tris = [];
    if (added > 1) { const m = put(poly.reduce((a, v) => a.add(v), V(0, 0, 0)).multiplyScalar(1 / poly.length)); pts.forEach((v, i) => tris.push([v, pts[(i + 1) % pts.length], m])); }
    else { const at = added ? rim.findIndex((v) => !poly.includes(v)) : 0, l = [...pts.slice(at), ...pts.slice(0, at)]; for (let i = 2; i < l.length; i++) tris.push([l[0], l[i - 1], l[i]]); }
    for (const t of tris) if (area(t) > 1e-6) outer.push(face(t, n));
    if (!back) continue;
    const c = poly.map(put);
    for (const t of c.slice(2).map((_, i) => [c[0], c[i + 1], c[i + 2]])) if (area(t) > 1e-6) { const m = normal(t, n); inner.push(face(t.map((v) => v.clone().addScaledVector(m, -thick)), n.clone().negate())); }
  }
  add(this.p, name, outer, body ? WRECKED : paint, this.opts({ tint: body, ...more }));
  if (inner.length) add(this.p, `${name}-in`, inner, back, this.opts());
}

/** The front (end −1) or rear (1) face of one column: draws what lies across it, cut to the column. */
class Face {
  constructor(q, S, end, lo, hi, s) { Object.assign(this, { q, S, end, lo, hi, s, z: end < 0 ? S.FRONT : S.REAR, broken: q.broken }); }
  zs(i, o) { const a = this.z + this.end * i, b = this.z + this.end * o; return a < b ? [a, b] : [b, a]; }
  /** Across x0…x1, heights ys, from `depth` inside the face to `o` proud of it. */
  bar(name, [x0, x1], ys, o, paint, { depth = .05, step = .42, ...more } = {}) {
    const a = Math.max(x0, this.lo), b = Math.min(x1, this.hi);
    if (b - a < .008) return this;
    const n = Math.ceil((b - a) / step), xs = Array.from({ length: n + 1 }, (_, i) => lerp(a, b, i / n));
    this.q.bar(name, xs, ys, this.zs(-depth, o), paint, more);
    return this;
  }
  /** A bumper: across the face and back along the body's side, `len` long there. */
  wrap(name, ys, o, paint, { len = .3, proud = .02, width = null, ...more } = {}) {
    const { S, q, z, end } = this, x = width ?? Math.abs(S.sideAt(1, z, (ys[0] + ys[1]) / 2).x) + proud;
    this.bar(name, [-x, x], ys, o, paint, more);
    if (this.s && Math.abs(this.s < 0 ? this.lo : this.hi) > 9 && len) {
      const e = more.ease ?? .02, stops = [0, .5, 1].map((k) => z - end * (k * len - .01));
      for (let i = 1; i < stops.length; i++) {
        const pts = [];
        for (const zz of [stops[i - 1], stops[i]]) for (const [y, d] of [[ys[0] + e, 0], [ys[1] - e, 0], [ys[0], -.03], [ys[1], -.03], [ys[0] + e, -.06], [ys[1] - e, -.06]]) {
          const X = Math.max(x, Math.abs(S.sideAt(1, zz, (ys[0] + ys[1]) / 2).x) + proud) + d;
          pts.push(q.dent(q.warp(V(this.s * X, y, zz)), V(this.s, 0, 0), .6).sub(q.origin));
        }
        hull(q.p, name, pts, paint === COAT && q.broken ? WRECKED : paint, q.opts({ tint: paint === COAT, metal: more.metal }));
      }
    }
    return this;
  }
  /** A convex outline [[x, y]…] lying on the face, `o` proud; `polys` on both sides. */
  poly(name, pts, o, paint, { depth = .04, ...more } = {}) {
    const m = pts.reduce((a, p) => a + p[0], 0) / pts.length;
    if (m < this.lo || m >= this.hi) return this;
    const v = [];
    for (const [x, y] of pts) for (const zz of this.zs(-depth, o)) v.push(this.q.dent(this.q.warp(V(x, y, zz)), V(0, 0, this.end), .6).sub(this.q.origin));
    hull(this.q.p, name, v, paint === COAT && this.broken ? WRECKED : paint, this.q.opts({ tint: paint === COAT, ...more }));
    return this;
  }
  polys(name, pts, ...rest) { return this.poly(name, pts, ...rest).poly(name, pts.map(([x, y]) => [-x, y]), ...rest); }
  /** The same on the left and right. */
  pair(name, [x0, x1], ...rest) { return this.bar(name, [x0, x1], ...rest).bar(name, [-x1, -x0], ...rest); }
  slats(name, xs, [y0, y1], n, o, paint = CHROME, k = .4) {
    const h = (y1 - y0) / n;
    for (let i = 0; i < n; i++) this.bar(name, xs, [y0 + h * (i + .5 - k / 2), y0 + h * (i + .5 + k / 2)], o, paint, { ease: .002, metal: true });
    return this;
  }
  /** Upright slats. */
  teeth(name, [x0, x1], ys, n, o, paint = CHROME, k = .35) {
    const w = (x1 - x0) / n;
    for (let i = 0; i < n; i++) this.bar(name, [x0 + w * (i + .5 - k / 2), x0 + w * (i + .5 + k / 2)], ys, o, paint, { ease: .003, metal: true });
    return this;
  }
  disc(name, x, y, r, i, o, paint, { sides = 14, r1 = r, ...more } = {}) {
    if (x < this.lo - 1e-6 || x >= this.hi) return this;
    const [a, b] = this.zs(i, o);
    drum(this.q, name, 'z', V(x, y, (a + b) / 2), this.end < 0 ? r1 : r, b - a, sides, paint, more, this.end < 0 ? r : r1);
    return this;
  }
  discs(name, x, ...rest) { return this.disc(name, x, ...rest).disc(name, -x, ...rest); }
  plate(y, o = .012, w = .19) { return this.bar('plate', [-w, w], [y, y + .09], o, PLATE, { ease: .004, step: 9 }); }
  /** A round headlight: a bright ring, the lens, a housing `out` proud. */
  round(x, y, r, o = .05, ring = CHROME) {
    this.disc('lamp-ring', x, y, r, -.03, o, ring, METAL);
    if (!this.broken) this.disc('lens', x, y, r * .82, o - .01, o + .018, LAMP, { r1: r * .6 });
    return this;
  }
  lens(name, xs, ys, o, paint = LAMP, more) { if (!this.broken) this.bar(name, xs, ys, o, paint, { ease: .01, ...more }); return this; }
}

/** The plain colours a kit mixes itself get one speck of the picture each, whatever their number of facets. */
function shareFlats(p) {
  const source = String(flat(0)), masters = new Map();
  for (const b of p.blocks) {
    if (!b.faces || String(b.paint) !== source || b.faces.some((f) => f.of)) continue;
    let hex; b.paint({ set fillStyle(v) { hex = v; }, fillRect() {} }, 0, 0, 1, 1);
    const key = `${hex}/${b.ppm}`, m = masters.get(key), c = b.faces[0]?.p[0];
    if (!c) continue;
    const own = m ?? { p: [c.clone(), c.clone().add(V(.0005, 0, 0)), c.clone().add(V(0, 0, .0005))], side: 'swatch', wm: .1, hm: .1 };
    for (const f of b.faces) Object.assign(f, { of: own, uv: [[0, 1], [1, 1], [1, 0], [0, 0]] });
    if (!m) { masters.set(key, own); b.faces.push(own); }
  }
}

// --- the builder ----------------------------------------------------------------------------------

export class Road {
  constructor(p, spec) {
    this.p = p; this.spec = spec;
    this.cells = new Map();
    spec.grid.rows.forEach((row, i) => row.trim().split(/\s+/).forEach((c, k) => { if (c !== '-') this.cells.set(`${spec.grid.x - k},${spec.grid.y + i}`, c); }));
    const body = [...this.cells].filter(([, c]) => c !== 'M').map(([k]) => k.split(',').map(Number));
    this.mys = uniq(body.map(([, my]) => my)).sort((a, b) => a - b);
    this.mxs = uniq(body.map(([mx]) => mx)).sort((a, b) => b - a);
    if (spec.columns) this.mys = this.mys.filter((my) => my >= spec.columns[0] && my <= spec.columns[1]);
    this.cx = (this.mys[0] + this.mys[this.mys.length - 1]) / 2 - .5;
    this.sections = spec.sections.map((s) => new (s.kind === 'bed' ? Bed : Section)(this, s));
    const extras = { top: { '*': 1.85 }, spots: {}, ...spec.extras };
    for (const s of this.sections) s.places(extras);
    if (spec.floor) extras.floor = spec.floor;
    if (spec.skip) extras.skip = spec.skip;
    for (const [k, [x, z]] of Object.entries(spec.spots ?? {})) extras.spots[k] = [x + this.cx, z];
    Object.assign(extras.top, spec.tops);
    if (spec.seats) extras.seats = Object.fromEntries(Object.entries(spec.seats).map(([k, v]) => [k, { ...v, at: [v.at[0] + this.cx, v.at[1], v.at[2]] }]));
    if (spec.paints) extras.paints = spec.paints;
    extras.slide = ['door_sliding'];
    this.kit = kitOf(p, extras, this.sections[0].S.warp);
    this.floor = spec.floor ?? .27;
  }
  cell(mx, my) { return this.cells.get(`${mx},${my}`); }
  /** A slot whose pieces follow the given body's bends. */
  slot(S, name, mx, my, o = {}) {
    const look = this.kit.slot(name, mx, my, o);
    return (id, parts, draw, more) => parts.length && look(id, uniq(parts), (q, node) => { q.warp = S.warp; q.skin = skin; draw(q, node); }, more);
  }
  build() {
    for (const s of this.sections) s.draw();
    this.wheels(); this.lights(); this.cabin();
    this.spec.extra?.(this);
    shareSwatches(this.p); shareFlats(this.p);
  }
  section(mx) { return this.sections.find((s) => s.rows.includes(mx)) ?? this.sections[0]; }

  wheels() {
    const { p, spec } = this, w = { kind: 'alloy', r: .39, w: .125, ...spec.wheel };
    for (const [key, c] of this.cells) {
      if (!c.includes('O')) continue;
      const [mx, my] = key.split(',').map(Number), S = this.section(mx).S, middle = my - .5 - this.cx;
      const outer = my === this.mys[0] || my === this.mys[this.mys.length - 1], s = Math.sign(middle) || 1, o = { ...w, ...spec.wheelAt?.[mx] };
      if (o.skip) continue;
      const z = spec.axles?.[mx] ?? -(mx + .5), side = (d) => S.warp(S.sideAt(1, z + d, o.r)).x - S.cx, track = o.track ?? Math.min(S.W, side(o.r * .8), side(-o.r * .8)) - o.w - .015;
      const x = this.cx + (spec.wheelX?.[key] ?? (Math.abs(middle) < .1 ? 0 : outer ? s * track : s * (track - o.w * 2 - .05)));
      const hub = this.kit.slot('wheel', mx, my, { at: [x, o.r, spec.axles?.[mx] ?? -(mx + .5)] });
      hub('mount', ['wheel_mount*'], (q, node) => {
        const at = { parent: node, ppm: 44, ...METAL };
        cyl(p, 'disc', 'x', [-s * .06, 0, 0], .17, .03, 12, STEEL, at);
        cyl(p, 'axle', 'x', [-s * .2, 0, 0], .045, .3, 8, RAIL, at);
        cyl(p, 'bolts', 'x', [-s * .03, 0, 0], .06, .04, 5, CHROME, at);
      }, ANY);
      hub('wheel', o.parts ?? ROAD_WHEELS, (q, node) => {
        const spin = p.group('spin', { parent: node });
        WHEELS[o.kind](new Piece(p, spin, [0, 0, 0], q.broken, 'wheel'), s, o);
        if (q.broken) node.position.y -= o.r * .25;
      });
    }
  }

  lights() {
    const { spec } = this;
    for (const [key, c] of this.cells) {
      const [mx, my] = key.split(',').map(Number), sec = this.section(mx), S = sec.S, middle = my - .5 - this.cx, s = Math.sign(middle) || 1;
      if (c.includes('L')) {
        const spot = spec.spotlight?.[key];
        this.slot(S, spot ? 'roof' : 'lamp', mx, my)('headlight', ['headlight*', 'wide_headlight*'], (q) => (spot ? spot(q, S) : spec.lamp(new Face(q, S, -1, -99, 99, s), s, S, middle)));
      }
      for (const [letter, part, paint] of [['R', 'light_red*', RED], ['U', 'light_blue*', flat(0x2456b8)]]) if (c.includes(letter)) {
        this.slot(S, 'roof', mx, my)(`light-${letter}`, [part], (q) => (spec.beacon ?? barLight)(q, { S, mx, my, x: middle, s, paint, z: -(mx + .5), rear: mx === this.mxs[this.mxs.length - 1] }));
      }
      if (c.includes('E') && sec instanceof Section && sec.s.engineBay !== false) sec.engine(mx, my, middle);
      if (c.includes('M')) this.slot(S, 'mirror', mx, my)('mirror', ['wing_mirror*'], (q) => (spec.mirror ?? carMirror)(q, S, my < this.mys[0] ? -1 : 1));
      if (c.includes('m') && spec.muffler !== null) this.slot(S, 'muffler', mx, my)('muffler', ['muffler*'], (q) => (spec.muffler ?? tailpipe)(q, S, { x: Math.max(-S.W + .4, Math.min(S.W - .4, middle)), s, mx, my, floor: this.floor }), ANY);
      if (c.includes('t') && spec.tank !== null) this.slot(S, 'tank', mx, my)('tank', ['tank', 'tank_small', 'tank_medium', 'tank_little'], (q) => (spec.tank ?? underTank)(q, S, { x: middle, s, z: Math.max(S.FRONT + .5, Math.min(S.REAR - .5, -(mx + .5))), mx, my, floor: this.floor }), ANY);
    }
  }

  /** Dashboard and steering wheel at the driver's tile. */
  cabin() {
    const { p, spec, floor } = this;
    const at = [...this.cells].find(([, c]) => c.includes('c'));
    if (!at || spec.dash === null) return;
    const [mx, my] = at[0].split(',').map(Number), S = this.section(mx).S, zc = -(mx + .5), x = my - .5 - this.cx;
    const d = { z: zc - .7, top: S.belt(S.COWL) + .015, half: S.EDGE - .13, x, drop: .36, tilt: -.38, reach: .3, ...spec.dash };
    d.front = Math.max(S.COWL + .1, d.front ?? S.COWL + .1);
    const wheelAt = d.wheel ?? [d.x, d.top - .05, d.z + d.reach];
    const slot = this.slot(S, 'dashboard', mx, my);
    slot('dashboard', ['dashboard', 'controls'], (q) => (d.draw ?? dashboard)(q, S, d, floor), ANY);
    this.slot(S, 'stereo', mx, my)('stereo', ['stereo'], (q) => {
      knob(q, 'screen', V(d.x > 0 ? -.02 : .0, d.top - .19, d.z - .005), [.14, .06, .02], .006, TRIM);
      knob(q, 'display', V(d.x > 0 ? -.02 : .0, d.top - .19, d.z + .016), [.11, .035, .006], .002, flat(0x3f8fb0));
    }, ANY);
    const hub = S.warp(V(...wheelAt)).toArray();
    this.kit.slot('controls', mx, my, { at: hub })('controls', ['controls', 'controls_electronic', 'drive_by_wire_controls'], (q, node) => {
      node.rotation.x = d.tilt;
      const turn = p.group('steering', { parent: node });
      if (d.yoke) d.yoke(new Piece(p, turn, [0, 0, 0], false, 'controls')); else steering(new Piece(p, turn, [0, 0, 0], false, 'controls'));
      if (d.big) turn.scale.set(d.big, d.big, 1);
      cyl(p, 'column', 'z', [0, 0, -.2], .03, .38, 8, TRIM, { parent: node, ppm: 44 });
    }, ANY);
  }
}

// --- standard fittings ----------------------------------------------------------------------------

function dashboard(q, S, d, floor) {
  const xs = [-1, -.5, 0, .5, 1].map((k) => k * d.half), y = d.top, prof = [[y, d.front], [y + .03, d.z - .16], [y, d.z - .04], [y - .16, d.z], [y - d.drop, d.z - .1]];
  q.sheet('dash', prof.map(([h, z]) => xs.map((x) => V(x, h, z))), V(0, .7, 1), LINER, { thick: .02 });
  knob(q, 'binnacle', V(d.x, y + .045, d.z - .08), [.2, .05, .08], .025, TRIM);
  knob(q, 'gauges', V(d.x, y + .042, d.z + .002), [.16, .032, .006], .003, flat(0x0c0d10));
  for (const k of [-.08, .08]) knob(q, 'dial', V(d.x + k, y + .042, d.z + .008), [.024, .022, .004], .002, flat(0x55606a));
  knob(q, 'vent', V(d.x > 0 ? -.02 : 0, y - .06, d.z - .008), [.16, .03, .012], .004, TRIM);
  if (d.console !== false) {
    knob(q, 'console', V(d.x + (d.x < 0 ? .5 : -.5) * (S.W > 1.4 ? 1 : 1), floor + .115, d.z + .32), [.12, .115, .42], .03, LINER);
    knob(q, 'gear-knob', V(d.x + (d.x < 0 ? .5 : -.5), floor + .28, d.z + .4), [.03, .06, .03], .012, TRIM);
  }
}
function tailpipe(q, S, { x, floor, mx }) {
  const y = Math.max(.16, Math.min(floor - .06, .34)), z = Math.max(-(mx + .5), S.REAR - .75);
  drum(q, 'muffler', 'x', V(x, y, z), .085, .5, 10, STEEL, METAL);
  drum(q, 'pipe', 'z', V(x - .14, y - .02, (z + S.REAR) / 2 + .02), .032, S.REAR - z + .02, 8, CHROME, METAL);
}
function underTank(q, S, { x, z, floor }) {
  const w = S.W - .5, c = Math.max(-w, Math.min(w, x));
  knob(q, 'tank', V(c, floor - .09, z), [.3, .05, .26], .03, STEEL, METAL);
}
/**
 * A wing standing free over a wheel (old cars, lorries): an arc round the axle at [z, y], `r` its
 * inside, `h` how thick it is on top, from x0 at the body to x1; `front`, `rear` stretch its halves
 * lengthways, `a0`, `a1` its ends in degrees (0 ahead, 180 behind).
 */
export function pontoon(q, s, { z, y, r, h = .1, x0, x1, front = 1, rear = 1, a0 = 0, a1 = 180, drop = .08, paint = COAT, n = 10, foot = 0 }) {
  const P = (a, d, x) => { const c = Math.cos(a), k = c > 0 ? front : rear; return V(s * x, Math.max(foot || -9, y + Math.sin(a) * (r + d)), z - c * (r + d) * k); };
  const prof = (a) => { const t = h * (.55 + .45 * Math.sin(Math.max(0, a))); return [P(a, t, x0), P(a, t * 1.02, lerp(x0, x1, .55)), P(a, t * .72, lerp(x0, x1, .88)), P(a, t * .2, x1), P(a, -drop, x1 - .01)]; };
  const rows = Array.from({ length: n + 1 }, (_, i) => prof(((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180));
  for (let i = 1; i <= n; i++) {
    const a = ((a0 + ((a1 - a0) * (i - .5)) / n) * Math.PI) / 180, up = V(s * .5, Math.sin(a), -Math.cos(a));
    q.sheet('wing', [rows[i - 1], rows[i]], up, paint);
  }
  for (const [row, d] of [[rows[0], -1], [rows[n], 1]]) { const m = row[0].clone().setX(s * lerp(x0, x1, .5)); m.y -= .02; q.skin('wing-end', row.slice(1).map((v, i) => [row[i], v, m]), V(0, d > 0 && a1 >= 180 ? -.2 : 0, d), paint); }
}
/** Rams bolted before the nose, one piece for each of the columns `mys`, which share the car's width. */
export function rams(road, mx, { y = [.38, .78], z = null, half = null, mys = road.mys } = {}) {
  const S = road.sections[0].S, zz = z ?? S.FRONT - .16, W = half ?? S.W * .98, n = mys.length;
  mys.forEach((my, i) => {
    const a = lerp(-W, W, i / n), b = lerp(-W, W, (i + 1) / n);
    for (const [id, spiked] of [['ram_steel', 0], ['ram_spiked', 1]]) road.slot(S, 'ram', mx, my)(`ram-${id}`, [id, ...(spiked ? [] : ['ram_*wood', 'ram_hardsteel', 'ram_military', 'ram_alloy*'])], (q) => {
      q.bar('ram', [a, b], [y[0], y[0] + .1], [zz - .05, zz + .05], STEEL, { ease: .025, metal: true });
      q.bar('ram', [a, b], [y[1] - .1, y[1]], [zz - .05, zz + .05], STEEL, { ease: .025, metal: true });
      for (const x of [lerp(a, b, .25), lerp(a, b, .75)]) { rod(q, 'ram-post', V(x, y[0], zz), V(x, y[1], zz), .05, RAIL); rod(q, 'ram-arm', V(x, y[0] + .05, zz), V(x * .9, y[0] + .05, S.FRONT + .14), .05, RAIL); }
      if (spiked) for (const f of [.2, .5, .8]) for (const h of [y[0] + .05, y[1] - .05]) drum(q, 'spike', 'z', V(lerp(a, b, f), h, zz - .16), 0, .24, 5, STEEL, METAL, .03);
    });
  });
}
/** A lorry's round side tank. */
export const sideTank = (y = .5, r = .2, len = .84) => (q, S, { s, z, x }) => {
  if (Math.abs(x) < S.W - .7) return underTank(q, S, { x, z, floor: y + .3 });
  const c = V(s * (S.W - r - .06), y, z);
  drum(q, 'tank', 'z', c, r, len, 12, STEEL, METAL);
  for (const k of [-.3, .3]) drum(q, 'tank-strap', 'z', c.clone().add(V(0, 0, k * len)), r + .008, .035, 12, RAIL, METAL);
  drum(q, 'tank-cap', 'x', c.clone().add(V(s * r * .7, r * .74, -len * .32)), .04, .06, 8, CHROME, METAL);
};
/** Half a light bar on the roof. */
export function barLight(q, { S, x, s, paint, z, rear }) {
  const zz = rear ? S.BACK - .12 : Math.max(S.WIND + .34, z), y = S.roof(x / S.TOP, zz).y;
  knob(q, 'bar-foot', V(x, y + .015, zz), [.4, .03, .085], .012, TRIM);
  if (!q.broken) { knob(q, 'bar-light', V(x + s * .03, y + .085, zz), [.42, .05, .1], .035, paint); knob(q, 'bar-lamp', V(x - s * .36, y + .085, zz), [.045, .052, .103], .012, LAMP); }
}
/** A convex outline [[u, z]…] lying on the deck, `o` proud. */
export function onDeck(q, S, name, pts, o, paint, { depth = .03, ...more } = {}) {
  hull(q.p, name, pts.flatMap(([u, z]) => [o, -depth].map((d) => q.dent(q.warp(S.deck(u, z).add(V(0, d, 0))), UP).sub(q.origin))), paint === COAT && q.broken ? WRECKED : paint, q.opts({ tint: paint === COAT, ...more }));
}
/** A painted band on the deck from u0 to u1, following it from z a to b. */
export function deckBand(q, S, [u0, u1], a, b, paint, off = .007) {
  a = Math.max(a, S.FRONT); b = Math.min(b, S.REAR);
  if (q.broken || b - a < .02) return;
  q.sheet('band', S.stations(a, b).map((z) => [u0, (u0 + u1) / 2, u1].map((u) => S.deck(u, z).add(V(0, off, 0)))), UP, paint, { back: null });
}
/** A convex outline [[z, y]…] lying on the side. */
export function onSide(q, S, s, name, pts, o, paint, { depth = .03, ...more } = {}) {
  hull(q.p, name, pts.flatMap(([z, y]) => [o, -depth].map((d) => q.dent(q.warp(S.wall(s, z, y).add(V(s * d, 0, 0))), out(s)).sub(q.origin))), paint === COAT && q.broken ? WRECKED : paint, q.opts({ tint: paint === COAT, ...more }));
}
/** A car's mirror at the foot of the front pillar. */
export function carMirror(q, S, s) {
  const m = S.house(s, lerp(S.COWL, S.WIND, .68), .12);
  knob(q, 'mirror-arm', V(m.x + s * .05, m.y + .02, m.z), [.07, .018, .025], .006, TRIM);
  if (!q.broken) { knob(q, 'mirror', V(m.x + s * .16, m.y + .06, m.z), [.1, .068, .048], .025, COAT); knob(q, 'mirror-glass', V(m.x + s * .16, m.y + .06, m.z + .046), [.08, .05, .006], .003, flat(0x9fb4bb)); }
}
/** A lorry's tall mirror on two arms, `z` ahead of the door. */
export const truckMirror = ({ y = .35, h = .2, reach = .26, z = 0, chrome = false } = {}) => (q, S, s) => {
  const zz = lerp(S.COWL, S.WIND, .5) + z, a = S.house(s, zz, .1), x = a.x + s * reach, yc = a.y + y;
  for (const k of [-1, 1]) rod(q, 'mirror-arm', V(a.x - s * .04, yc + k * h * .8, zz + .04), V(x, yc + k * h * .85, zz), .026, chrome ? CHROME : TRIM);
  rod(q, 'mirror-post', V(x, yc - h * .9, zz), V(x, yc + h * .9, zz), .024, chrome ? CHROME : TRIM);
  if (!q.broken) { knob(q, 'mirror', V(x + s * .03, yc, zz + .015), [.085, h, .035], .015, chrome ? CHROME : TRIM); knob(q, 'mirror-glass', V(x + s * .03, yc, zz + .051), [.07, h - .02, .004], .003, flat(0x9fb4bb)); }
};

// --- a body section -------------------------------------------------------------------------------

export class Section {
  constructor(road, s) {
    this.road = road; this.s = { front: 'nose', rear: 'boot', hoodU: .75, glassU: road.mys.length === 5 ? .62 : road.mys.length === 3 ? .42 : .5, tailU: (s.rear ?? 'boot') === 'boot' ? s.hoodU ?? .75 : .8, roofU: .74, ring: TRIM, top: .955, floorIn: .76, doorThick: .06, ...s };
    const { mxs, mys, spec } = road;
    this.rows = s.rows ? mxs.filter((mx) => mx <= s.rows[0] && mx >= s.rows[1]) : mxs;
    this.cols = mys.map((my, i) => ({ my, i: i - 1, n: mys.length - 2, s: i === 0 ? -1 : i === mys.length - 1 ? 1 : 0, outer: i === 0 || i === mys.length - 1 }));
    // Arches where the section has wheels, unless its wheels stand free under it.
    this.axles = s.ARCH === null ? [] : uniq(this.rows.filter((mx) => ['', ...mys].some((my) => road.cell(mx, my)?.includes('O')) && !spec.wheelAt?.[mx]?.skip).map((mx) => spec.axles?.[mx] ?? -(mx + .5)));
    this.S = new Shape({ cx: road.cx, ...s, ARCH: s.ARCH ?? .465, R: spec.wheel?.r ?? .39, axles: this.axles });
    const inner = (mx, l) => this.cols.some((c) => !c.outer && has(road.cell(mx, c.my) ?? '', l));
    this.screenRow = this.s.front === 'nose' ? s.screenRow ?? this.rows.find((mx) => inner(mx, 'W')) : null;
    this.last = this.rows[this.rows.length - 1]; this.first = this.rows[0];
    const { S } = this;
    this.rearRow = this.s.rear === 'boot' || this.s.rear === 'bed' ? s.rearRow ?? this.rows.find((mx) => (S.BACK + S.DECK) / 2 < this.span(mx)[1]) : null;
    this.floor = s.floor ?? road.floor ?? spec.floor ?? .27;
  }
  /** A row's z, front to rear. */
  span(mx) {
    const { cuts = {} } = this.s, { S } = this, at = (k) => cuts[k] ?? -(k + 1);
    return [mx === this.first ? S.FRONT : at(mx), mx === this.last ? S.REAR : at(mx - 1)];
  }
  /** u range of an inner column when the inner columns share −k…k; the outer ones take the rest. */
  across(c, k) { return c.outer ? [c.s * k, c.s] : [k * (-1 + (2 * c.i) / c.n), k * (-1 + (2 * (c.i + 1)) / c.n)]; }
  cell(mx, c) { return this.road.cell(mx, c.my); }
  slot(name, mx, c, o) { return this.road.slot(this.S, name, mx, c.my, o); }
  at(v) { return this.S.warp(v).toArray(); }

  /** Where library parts stand: the roof's height, tiles drawn in where the body is narrower. */
  places(extras) {
    const { S, road } = this;
    for (const mx of this.rows) for (const c of this.cols) {
      if (!this.cell(mx, c)) continue;
      const [a, b] = this.span(mx), z = Math.min(b - (mx === this.last && !c.outer && /wall|hatch|bed/.test(this.s.rear) ? .56 : .3), Math.max(a + .3, -(mx + .5))), key = `${mx},${c.my}`;
      let x = c.my - .5 - road.cx;
      // Clear of the wheels where there is an arch.
      const arched = S.axles.some((ax) => ax + S.ARCH > z - .5 && ax - S.ARCH < z + .5), room = S.W - (c.outer ? Math.max(this.s.spotIn ?? .62, arched ? .8 : 0) : arched ? .76 : .47);
      if (Math.abs(x) > room) x = Math.sign(x) * room;
      // Under the bonnet things stand clear of the grille.
      const zz = mx === this.first && this.s.front === 'nose' ? Math.max(z, S.FRONT + .84) : z, w = S.warp(V(x, .5, zz));
      if (Math.hypot(w.x - (c.my - .5), w.z + mx + .5) > .02) extras.spots[key] = [+w.x.toFixed(3), +w.z.toFixed(3)];
      const covered = zz > S.WIND - .2 && zz < S.BACK + .2;
      extras.top[key] = +(covered ? S.roof(Math.max(-1, Math.min(1, x / S.TOP)), Math.max(S.WIND, Math.min(S.BACK, zz))).y + .005 : zz <= S.WIND - .2 ? S.deck(Math.max(-1, Math.min(1, x / S.EDGE)), zz).y : this.s.rear === 'bed' ? this.floor : S.deck(Math.max(-1, Math.min(1, x / S.EDGE)), zz).y).toFixed(3);
    }
  }

  draw() {
    for (const mx of this.rows) for (const c of this.cols) {
      const cell = this.cell(mx, c);
      if (!cell) continue;
      this.slot('floor', mx, c)('frame', FRAMES, (q) => this.frame(q, mx, c, cell), ANY);
      if (c.outer) this.sidePiece(mx, c, cell);
      else this.innerPiece(mx, c, cell);
      this.roofPiece(mx, c, cell);
    }
  }

  // --- faces and decks ---

  /** One column of the front or rear face, from height y0 up to the deck's edge (or y1). */
  endFace(q, end, c, k, { y0 = 0, y1 = 9, name = 'face', paint = COAT } = {}) {
    const { S } = this, z = end < 0 ? S.FRONT : S.REAR, pts = S.side(1, z), top = S.belt(z), W = S.EDGE * S.wide(z), [u0, u1] = this.across(c, k);
    let ys = pts.map((v) => v.y);
    if (y0 > ys[0]) ys = [y0, ...ys.filter((y) => y > y0 + .01)];
    if (y1 < top) ys = [...ys.filter((y) => y < y1 - .01), y1];
    const us = c.outer ? [u0, lerp(u0, u1, .5), u1] : [u0, (u0 + u1) / 2, u1];
    q.sheet(name, ys.map((y) => us.map((u, i) => {
      const x = c.outer && i === 2 ? c.s * S.sideAt(1, z, y).x : u * W;
      return V(x, y > top - 1e-4 ? S.deck(u, z).y : y, z);
    })), end < 0 ? AHEAD : ASTERN, paint);
  }
  face(q, end, c, k) {
    const { S } = this, W = S.EDGE * S.wide(end < 0 ? S.FRONT : S.REAR), [u0, u1] = this.across(c, k), lo = Math.min(u0, u1) * W, hi = Math.max(u0, u1) * W;
    return new Face(q, S, end, c.outer && c.s < 0 ? -99 : lo, c.outer && c.s > 0 ? 99 : hi, c.s);
  }
  /** The deck of a column between z's: bonnet, boot, wing tops. */
  deck(q, c, k, a, b, name) {
    if (b - a < .012) return;
    const [u0, u1] = this.across(c, k), { S } = this, lines = (this.s.hoodLines ?? [.25]).flatMap((u) => [u, -u]);
    const e = SEAM / S.EDGE, lo = Math.min(u0, u1), hi = Math.max(u0, u1);
    const us = c.outer ? [u0, lerp(u0, u1, .55), u1] : uniq([Math.abs(lo + k) < 1e-6 ? lo + e : lo, ...lines.filter((u) => u > lo + .02 && u < hi - .02), Math.abs(hi - k) < 1e-6 ? hi - e : hi]).sort((x, y) => x - y);
    q.sheet(name, S.stations(a, b).map((z) => us.map((u) => S.deck(u, z))), UP, COAT);
  }

  // --- sides ---

  flank(q, s, a, b, o) { q.sheet('side', this.S.stations(a, b).map((z) => this.S.side(s, z)), out(s), COAT, o); }
  archLip(q, s, a, b) {
    const { S, s: { lip = {} } } = this, { w = .03, proud = .004, paint = TRIM } = lip;
    if (lip === false || this.s.lip === null) return;
    for (const c of S.axles) {
      const polys = [], n = 12;
      for (let i = 0; i < n; i++) {
        const A = [(i * Math.PI) / n, ((i + 1) * Math.PI) / n];
        const [p, r] = A.map((t) => [S.archPoint(c, t, S.ARCH - .012), S.archPoint(c, t, S.ARCH + w)]);
        if ((p[0][0] + r[0][0]) / 2 < a - .02 || (p[0][0] + r[0][0]) / 2 > b + .02) continue;
        const X = ([z, y], k) => V(s * (Math.abs(S.sideAt(s, z, Math.min(y + .03, S.belt(z)))?.x ?? S.W) + k), y, z);
        polys.push([X(p[0], proud - .004), X(r[0], proud - .004), X(r[1], proud), X(p[1], proud)]);
      }
      if (polys.length) q.skin('arch-lip', polys, V(s, .2, 0), paint, { back: null });
    }
  }
  /** The window or wall above the belt between a and b. */
  sideBay(s, a, b, { near = .055, far = .055 } = {}) {
    const { S, s: o } = this, zm = (Math.max(a, S.WIND) + Math.min(b, S.BACK)) / 2, H = Math.max(.05, S.rail(zm) - S.belt(zm)), t = o.top;
    const front = [-H, S.WIND - S.COWL], back = [H, S.DECK - S.BACK], fl = Math.hypot(...front), bl = Math.hypot(...back);
    const planes = (i) => [['bottom', 0, -1, -(i ? o.sillIn ?? .05 : 0)], ['top', 0, 1, H * t - (i ? o.headIn ?? .045 : 0)], ['near', -1, 0, -a - (i ? near : 0)], ['far', 1, 0, b - (i ? far : 0)],
      ['front', front[0] / fl, front[1] / fl, (-H * S.COWL) / fl - (i ? .05 : 0)], ['back', back[0] / bl, back[1] / bl, (H * S.DECK) / bl - (i ? .06 : 0)]];
    return { H, outer: region(planes(0)), inner: region(planes(1)), at: (h, T) => S.house(s, h, T / H), out: out(s) };
  }
  /** The bay of an end wall between u's. */
  endBay(end, u0, u1, { near = .05, far = .05, low = .05, high = .05 } = {}) {
    const { S } = this, W = S.EDGE, H = S.screen(end < 0, 0, 0).distanceTo(S.screen(end < 0, 0, 1)), front = end < 0;
    const [a, b] = [Math.min(u0, u1), Math.max(u0, u1)];
    const planes = (i) => [['bottom', 0, -1, -(i ? low : 0)], ['top', 0, 1, H - (i ? high : 0)], ['near', -1, 0, -a * W - (i ? near : 0)], ['far', 1, 0, b * W - (i ? far : 0)]];
    return { H, outer: region(planes(0)), inner: region(planes(1)), at: (h, T) => S.screen(front, h / W, T / H), out: V(0, .25, end) };
  }
  /** Everything that can fill a bay: frame and glass, panels, whole walls, bars, curtains. */
  fill(look, bay, { glazed = GLAZED, doors = true, walls = FULL, ring = this.s.ring, thick = .03, curtains = true, wall = null, blanks = DOORS_BLANK } = {}) {
    if (areaOf(bay.outer) < .02) return;
    const { outer, inner, at, out: dir } = bay, p = ([h, t]) => at(h, t), framed = uniq([...glazed, ...(doors ? [...DOORS_GLASS, ...blanks] : [])]);
    const wallLook = (q) => { const m = outer.reduce((c, v) => [c[0] + v[0] / outer.length, c[1] + v[1] / outer.length], [0, 0]); q.skin('wall', outer.length === 4 ? [outer.map(p)] : outer.map((v, i) => [p(v), p(outer[(i + 1) % outer.length]), p(m)]), dir, COAT); wall?.(q, bay); };
    if (areaOf(inner) < .03 || inner.length < 3) {
      // Too small for a window: a filler.
      look('corner', [...framed], (q) => q.skin('corner', outer.length === 4 ? [outer.map(p)] : outer.slice(2).map((_, i) => [p(outer[0]), p(outer[i + 1]), p(outer[i + 2])]), dir, ring));
      look('wall', walls, wallLook);
      return;
    }
    const edge = (poly, tag) => { const i = poly.findIndex((v) => v[2] === tag); return i < 0 ? null : [poly[i], poly[(i + 1) % poly.length]]; };
    const near = (v) => inner.reduce((m, w) => (Math.hypot(w[0] - v[0], w[1] - v[1]) < Math.hypot(m[0] - v[0], m[1] - v[1]) ? w : m));
    look('frame', framed, (q) => {
      const polys = [];
      outer.forEach((v, i) => {
        const w = outer[(i + 1) % outer.length], e = edge(inner, v[2]) ?? [near(v), near(v)];
        const n = this.s.curvy !== false && (v[2] === 'bottom' || v[2] === 'top') ? 2 : 1, mix = (x, y, k) => [lerp(x[0], y[0], k), lerp(x[1], y[1], k)];
        for (let k = 0; k < n; k++) polys.push([p(mix(v, w, k / n)), p(mix(v, w, (k + 1) / n)), p(mix(e[0], e[1], (k + 1) / n)), p(mix(e[0], e[1], k / n))]);
      });
      q.skin('frame', polys, dir, ring, { thick, flatIn: ring !== COAT });
    });
    const pts = inner.map(p), byH = [...inner].sort((x, y) => x[1] - y[1]), T0 = byH[0][1], T1 = byH[byH.length - 1][1], on = (T) => inner.filter((v) => Math.abs(v[1] - T) < .02).sort((x, y) => x[0] - y[0]);
    const lo = on(T0), hi = on(T1), quad = [lo[0], hi[0], hi[hi.length - 1], lo[lo.length - 1]].map(p);
    look('glass', uniq([...glazed, ...(doors ? DOORS_GLASS : [])]), (q) => q.pane('glass', pts, dir));
    if (doors) look('panel', blanks, (q) => q.skin('panel', pts.length === 4 ? [pts] : pts.slice(2).map((_, i) => [pts[0], pts[i + 1], pts[i + 2]]), dir, COAT, { thick: .03 }));
    if (doors && wall) look('panel-trim', blanks, (q) => wall(q, bay));
    look('wall', walls, wallLook);
    look('bars', BARRED.filter((id) => glazed.includes(id) || doors), (q) => bars(q, quad, dir), ANY);
    if (curtains) for (const open of [true, false]) look('curtain', ['v_curtain'], (q) => curtain(q, quad, dir, open), { ...ANY, open });
  }

  sidePiece(mx, c, cell) {
    const { S, s: o, road } = this, { s } = c, [a, b] = this.span(mx), first = mx === this.first, last = mx === this.last;
    const roofed = Math.min(b, S.BACK) - Math.max(a, S.WIND) > .15, screen = mx === this.screenRow, rear = mx === this.rearRow, arched = S.axles.some((z) => z + S.ARCH > a && z - S.ARCH < b);
    const doorish = roofed && has(cell, 'dDS'), bay = this.sideBay(s, a + (first ? 0 : SEAM), b - (last ? 0 : SEAM), { near: o.post ?? .055, far: o.post ?? .055 });
    const swing = doorish ? { at: this.at(V(s * S.EDGE * S.wide(a), 0, a)), swing: ['y', s * (o.doorSwing ?? 1.05)] } : {};
    const name = doorish ? 'door' : screen ? 'screen' : roofed ? 'side' : 'corner';
    const look = this.slot(name, mx, c, swing), low = o.lowEdge?.(mx, c) ?? null;
    const a1 = a + (first ? 0 : SEAM), b1 = b - (last ? 0 : SEAM);
    look('body', ALL, (q) => {
      this.flank(q, s, a1, b1, doorish ? { thick: o.doorThick } : undefined);
      if (arched) this.archLip(q, s, a, b);
      if (o.front === 'nose' && a < S.COWL) this.deck(q, c, o.hoodU, a, Math.min(b, S.COWL), 'wing-top');
      if ((o.rear === 'boot' || o.rear === 'hatch') && b > S.DECK) this.deck(q, c, o.rear === 'boot' ? o.hoodU : o.tailU, Math.max(a, S.DECK), b, 'quarter-top');
      if (o.rear === 'bed' && b > S.DECK) this.bedWall(q, s, Math.max(a, S.DECK + .03), b1, last);
      if (first) { this.endFace(q, -1, c, o.front === 'nose' ? o.hoodU : o.tailU); o.prow?.(this.face(q, -1, c, o.front === 'nose' ? o.hoodU : o.tailU), S); }
      if (last) { this.endFace(q, 1, c, o.tailU); o.stern?.(this.face(q, 1, c, o.tailU), S); o.tailBumper?.(this.face(q, 1, c, o.tailU), S); }
      if (first) o.bumper?.(this.face(q, -1, c, o.front === 'nose' ? o.hoodU : o.tailU), S);
      o.trim?.(q, { S, s, a: a1, b: b1, mx, first, last, roofed, cell, my: c.my });
    });
    if (doorish || (roofed && !arched && !screen)) look('edges', DOORS, (q) => {
      const t = o.doorThick, top = S.stations(a1, b1).map((z) => S.side(s, z)[S.sec.length - 1]);
      for (const [z, d] of [[a1, AHEAD], [b1, ASTERN]]) { const e = S.side(s, z); q.sheet('door-edge', [e, e.map((v) => V(v.x - s * t, v.y, z))], d, COAT, { back: null }); }
      q.sheet('door-top', [top, top.map((v) => V(v.x - s * t, v.y, v.z))], UP, TRIM, { back: null });
    }, ANY);
    if (screen) {
      look('cowl', ALL, (q) => this.cowl(q, c));
      look('pillar', [...GLAZED, ...FULL], (q) => this.pillar(q, true, s));
      this.fill(look, this.endBay(-1, s * o.glassU, s * (o.pillarU ?? .93), { near: s < 0 ? .0 : 0, far: 0, low: .02, high: .02 }), { doors: false, wall: null, ring: COAT });
    }
    if (rear && o.rear === 'boot') {
      const h = has(cell, 'h') ? LOW : [];
      look('pillar', [...GLAZED, ...FULL, ...h], (q) => this.pillar(q, false, s));
      this.fill(look, this.endBay(1, s * o.glassU, s * (o.pillarU ?? .93), { near: 0, far: 0, low: .02, high: .02 }), { doors: false, ring: COAT, glazed: [...GLAZED, ...h] });
    }
    if (roofed || screen || rear) {
      const solid = o.solid?.(mx, c, cell);
      this.fill(look, bay, solid ? { glazed: [], doors: true, walls: [...FULL, ...LOW, ...GLAZED], ring: COAT, blanks: DOORS } : { glazed: [...GLAZED, ...(has(cell, 'h') ? LOW : [])], wall: o.wallTrim && ((q) => o.wallTrim(q, { S, s, a: a1, b: b1, mx })), ring: has(cell, 'DS') && !has(cell, 'd') ? COAT : o.ring, thick: doorish ? .035 : .03 });
    }
    if (last && (o.rear === 'hatch' || o.rear === 'wall')) look('tail-pillar', ALL, (q) => this.tailPillar(q, s));
    if (first && o.front === 'wall') look('front-pillar', ALL, (q) => q.sheet('front-pillar', [0, .5, 1].map((t) => [o.tailU, 1].map((u) => S.screen(true, s * u, t))), AHEAD, COAT));
    if (o.rear === 'bed' && a >= S.DECK - .3) this.highSide(look, s, Math.max(a1, S.DECK + .05), b1);
    if (roofed && (!arched || doorish)) look('fittings', DOORS, (q) => (o.fittings ?? fittings)(q, { S, s, a: a1, b: b1, mx, front: (mx === this.screenRow - 1 || (this.screenRow === null && first)) && !road.cell(mx + 1, c.my + s)?.includes('M') && !road.cell(mx, c.my + s)?.includes('M'), doorish, cell }));
    if (roofed && has(cell, 'S')) look('rail', ['door_sliding'], (q) => { const b2 = Math.min(S.REAR - .3, b1 + .8), m = [a1, b2].map((z) => S.wall(s, z, S.belt(z) - .08)); rod(q, 'slide-rail', m[0], m[1], .03, TRIM); }, ANY);
    look('plating', [...HARD.filter((id) => id !== 'hdroof' && id !== 'hddoor_trunk'), ...(has(cell, 'dDSBhW') ? PLATES : [])], (q) => this.plating(q, s, a1, b1, roofed), ANY);
    if (first && o.bumperSlot) o.bumperSlot(this, mx, c);
  }
  cowl(q, c) {
    const { S, s: o } = this, [u0, u1] = c.outer ? [c.s * o.glassU, c.s] : this.across(c, o.glassU), deep = o.cowlDeep ?? .3;
    q.sheet('cowl', [[-.02, .004], [deep, -.06]].map(([dz, dy]) => [u0, (u0 + u1) / 2, u1].map((u) => S.screen(true, u, 0).add(V(u === c.s ? -c.s * dz * .1 : 0, dy, dz)))), UP, TRIM);
  }
  pillar(q, front, s) {
    const { S, s: o } = this, k = o.pillarU ?? .93;
    q.sheet('pillar', [0, .5, 1].map((t) => [S.screen(front, s * k, t), S.screen(front, s, t)]), V(s * .3, .6, front ? -1 : 1), COAT);
    q.sheet('pillar-side', [0, .5, 1].map((t) => { const e = S.screen(front, s, t); return [e, V(e.x, e.y - .006, e.z + (front ? .05 : -.05))]; }), out(s), COAT);
  }
  tailPillar(q, s) {
    const { S, s: o } = this;
    q.sheet('tail-pillar', [0, .33, .66, 1].map((t) => [o.tailU, lerp(o.tailU, 1, .5), 1].map((u) => S.screen(false, s * u, t))), ASTERN, COAT);
    o.tailUpper?.(q, S, s);
  }
  /** Straps bolted along the body, two on the lower side, one beside the window. */
  plating(q, s, a, b, roofed) {
    const { S } = this, lo = S.SILL, hi = Math.min(S.belt(a), S.belt(b)), m = .06;
    for (const f of [.42, .78]) {
      const y = lerp(lo, hi, f), zs = S.stations(a + m, b - m).filter((z) => S.archAt(z) < y - .05), runs = [];
      zs.forEach((z, i) => { if (!i || S.axles.some((c) => c > zs[i - 1] && c < z && S.archAt(c) > y - .05)) runs.push([]); runs[runs.length - 1].push(z); });
      for (const run of runs) {
        if (run.length < 2 || run[run.length - 1] - run[0] < .12) continue;
        const pts = [run[0], ...run.slice(1, -1).filter((_, i) => i % 3 === 1), run[run.length - 1]].map((z) => S.sideAt(s, z, y));
        strap(q, 'plate', pts, out(s), UP, .09);
        rivets(q, [pts[0].clone().lerp(pts[pts.length - 1], .07), pts[0].clone().lerp(pts[pts.length - 1], .93)], out(s));
      }
    }
  }

  // --- the bonnet, the screens, the tail and the roof ---

  innerPiece(mx, c, cell) {
    const { S, s: o } = this, [a, b] = this.span(mx), first = mx === this.first, last = mx === this.last, screen = mx === this.screenRow;
    const nose = o.front === 'nose', hood = nose && (this.screenRow === undefined || mx > this.screenRow), k = o.hoodU;
    const hoodEnd = (this.rows[this.rows.indexOf(this.screenRow) - 1] === mx || screen) ? S.COWL - .02 : b;
    if (hood || (screen && first)) {
      const lid = has(cell, 'T'), at = lid ? { at: this.at(V(0, S.belt(S.COWL) + .02, S.COWL - .02)), swing: ['x', 1.0] } : {}, look = this.slot(lid ? 'lid' : 'bonnet', mx, c, at), parts = screen ? [...GLAZED, ...FULL, ...LOW] : ALL;
      look('body', parts, (q) => {
        this.deck(q, c, k, a, hoodEnd, 'bonnet');
        if (first && !lid) { this.endFace(q, -1, c, k); o.prow?.(this.face(q, -1, c, k), S); }
        if (first && lid) { const y0 = o.lidSill ?? lerp(S.SILL, S.belt(S.FRONT), .72); this.endFace(q, -1, c, k, { y0 }); }
        o.hoodTrim?.(q, { S, c, a, b: hoodEnd, us: this.across(c, k) });
      });
      if (lid && first) this.slot('bumper', mx, c)('body', parts, (q) => { const y1 = o.lidSill ?? lerp(S.SILL, S.belt(S.FRONT), .72); this.endFace(q, -1, c, k, { y1 }); o.prow?.(this.face(q, -1, c, k), S); o.bumper?.(this.face(q, -1, c, k), S); });
      else if (first) this.slot('bumper', mx, c)('body', parts, (q) => o.bumper?.(this.face(q, -1, c, k), S));
      look('plating', [...HARD.filter((id) => LOW.includes(id) || FULL.includes(id)), ...PLATES], (q) => {
        const [u0, u1] = this.across(c, k), u = (u0 + u1) / 2, za = a + (first ? .1 : .03), zb = hoodEnd - .06;
        if (zb - za < .2) return;
        const pts = S.stations(za, zb).filter((_, i, l) => i % 2 === 0 || i === l.length - 1).map((z) => S.deck(u, z));
        strap(q, 'plate', pts, UP, V(1, 0, 0), .16); rivets(q, [pts[0].clone().lerp(pts[1], .3), pts[pts.length - 1].clone().lerp(pts[pts.length - 2], .3)], UP);
      }, ANY);
    }
    if (screen) {
      const look = this.slot('screen', mx, c), [u0, u1] = this.across(c, o.glassU);
      look('cowl', [...GLAZED, ...FULL, ...LOW], (q) => this.cowl(q, c));
      if (o.wipers !== false) look('wiper', GLAZED, (q) => {
        const f = lerp(u0, u1, .15), g = lerp(u0, u1, .92), n = V(0, .012, -.014), h = o.wiperRise ?? .1, p0 = S.screen(true, f, .04).add(n), p1 = S.screen(true, g, h).add(n);
        q.skin('wiper', [[p0, p1, p1.clone().add(V(0, .02, .006)), p0.clone().add(V(0, .02, .006))]], V(0, .4, -1), TRIM, { back: null });
      }, { states: ['ok'] });
      const split = o.splitScreen && c.n > 0;
      this.fill(look, this.endBay(-1, u0, u1, { near: split ? .02 : 0, far: split ? .02 : 0, low: .02, high: .02 }), { doors: false, ring: split ? TRIM : COAT });
    }
    if (nose === false && first) this.endWall(-1, mx, c, cell);
    if (mx === this.rearRow) {
      const look = this.slot('screen', mx, c), [u0, u1] = this.across(c, o.glassU);
      if (o.rear === 'boot') look('shelf', [...GLAZED, ...FULL, ...LOW], (q) => q.sheet('shelf', [S.BACK + (S.DECK - S.BACK) * .13, S.DECK].map((z) => [u0 * .9, u1 * .9].map((u) => V(u * S.EDGE, S.belt(S.DECK) - .03, z))), UP, LINER));
      else look('back', ALL, (q) => q.sheet('cab-back', [S.SILL + .06, S.belt(S.DECK)].map((y) => [u0, u1].map((u) => V((u / o.glassU) * S.EDGE * .97, y, S.DECK + .004))), ASTERN, COAT));
      this.fill(look, o.rear === 'boot' ? this.endBay(1, u0, u1, { near: 0, far: 0, low: .02, high: .02 }) : this.endBay(1, u0 / o.glassU * .94, u1 / o.glassU * .94, { near: u0 < -.4 ? .16 : .012, far: u1 > .4 ? .16 : .012, low: .06, high: .06 }), { doors: o.rear !== 'boot', ring: COAT, walls: FULL, glazed: [...GLAZED, ...(has(cell, 'h') ? LOW : [])] });
    }
    if (o.rear === 'boot' && last) this.bootLid(mx, c, cell);
    if (o.rear === 'boot' && !last && mx < this.rearRow && b > S.DECK) this.slot('lid', mx, c)('body', ALL, (q) => this.deck(q, c, k, Math.max(a, S.DECK + .02), b, 'deck'));
    if ((o.rear === 'hatch' || o.rear === 'wall') && last) this.endWall(1, mx, c, cell);
    if (o.rear === 'bed' && last) this.tailgate(mx, c);
    // Plates laid inside: over the floor, where no outer panel takes them.
    if (!hood && !last && !(first && !nose)) this.slot('floor', mx, c)('plating', PLATES, (q) => q.sheet('floor-plate', [a + .06, b - .06].map((z) => this.across(c, .7).map((u) => V(u * S.W, this.floor + .012, z))), UP, STEEL, { back: null, metal: true }), ANY);
    const ends = (first && !nose) || screen || (nose && this.screenRow !== null && mx > this.screenRow) || mx === this.rearRow || (last && o.rear !== 'none');
    if (!ends && has(cell, 'WBdDS') && o.partitions !== false) this.partition(mx, c, cell);
    if (z1of(b, S) - Math.max(a, S.WIND) > .3) this.slot('roof', mx, c)('aisle-light', ['aisle_lights'], (q) => { const z = (Math.max(a, S.WIND) + z1of(b, S)) / 2, u = this.across(c, .9).reduce((m, v) => m + v / 2, 0), v = S.roof(u, z).add(V(0, q.broken ? -.12 : 0, 0)); const lamp = (name, h, [x, y, l], paint, o) => beam(q, name, [v.x - x, v.y + h - y, v.z - l, v.x + x, v.y + h + y, v.z + l], paint, o); lamp('lamp-base', -.05, [.07, .016, .3], TRIM, {}); if (!q.broken) lamp('lamp', -.072, [.05, .012, .27], LAMP, {}); });
  }
  /** A wall or door inside the body: across it, or lengthways when its neighbours ahead or behind go on with it. */
  partition(mx, c, cell) {
    const { S, floor: F } = this, z = -(mx + .5), wall = (m, my) => has(this.road.cell(m, my) ?? '', 'WBdDS'), side = [-1, 1].some((d) => this.cols.some((e) => !e.outer && e.my === c.my + d) && wall(mx, c.my + d));
    const along = !side && (wall(mx + 1, c.my) || wall(mx - 1, c.my)) && c.n > 1, W = S.W, [a, b] = this.span(mx), [u0, u1] = this.across(c, 1), um = (u0 + u1) / 2, zc = Math.max(a + .1, Math.min(b - .1, z));
    const half = (y, zz) => Math.abs(S.wall(1, zz, Math.min(y, S.rail(zz))).x) - .045, top = (u, zz) => S.roof(u * .96, zz).y - .04, H = (along ? top(um, zc) : Math.min(top(u0, zc), top(u1, zc))) - F, low = Math.max(.55, Math.min(H - .5, S.belt(zc) - F));
    const at = (h, t) => { const u = along ? um : h / W, zz = along ? h : zc, y = F + (t / H) * (top(u, zz) - F); return V(u * half(y, zz), y, zz); }, out = along ? V(1, 0, 0) : V(0, 0, 1), [h0, h1] = along ? [a, b] : [u0 * W, u1 * W];
    const door = has(cell, 'dDS'), look = this.slot(door ? 'door' : 'wall', mx, c, door ? { at: this.at(at(h0, 0)), swing: ['y', along ? -1.4 : 1.4] } : {}), e = door ? .01 : 0, box = (d, t0) => [[h0 + e + d, t0 + d, 'near'], [h0 + e + d, H - d, 'top'], [h1 - e - d, H - d, 'far'], [h1 - e - d, t0 + d, 'bottom']];
    look('body', ALL, (q) => { board(q, 'partition', [0, low].map((t) => [h0 + e, h1 - e].map((h) => at(h, t + .02))), out, COAT, .04); if (door) knob(q, 'knob', at(h1 - .1, low - .06), [.03, .03, .06], .01, CHROME, METAL); });
    this.fill(look, { H, outer: box(0, low), inner: box(.06, low), at, out }, { ring: COAT, walls: FULL });
  }
  bootLid(mx, c, cell) {
    const { S, s: o } = this, [a] = this.span(mx), k = o.hoodU, y1 = o.tailSill ?? lerp(S.SILL, S.belt(S.REAR), .46), lid = has(cell, 'T'), from = Math.max(S.DECK + .02, this.rows[this.rows.length - 2] === this.rearRow ? S.DECK + .02 : a);
    const look = this.slot('lid', mx, c, lid ? { at: this.at(V(0, S.belt(from) + .03, from)), swing: ['x', -1.05] } : {});
    look('body', ALL, (q) => { this.deck(q, c, k, from, S.REAR, 'lid'); this.endFace(q, 1, c, k, { y0: y1 }); o.stern?.(this.face(q, 1, c, k), S); o.bootTrim?.(q, { S, c, us: this.across(c, k) }); });
    look('plating', [...HARD, ...PLATES], (q) => { const [u0, u1] = this.across(c, k), pts = [from + .06, S.REAR - .06].map((z) => S.deck((u0 + u1) / 2, z)); strap(q, 'plate', pts, UP, V(1, 0, 0), .14); rivets(q, [pts[0].clone().lerp(pts[1], .15), pts[0].clone().lerp(pts[1], .85)], UP); }, ANY);
    this.slot('bumper', mx, c)('body', ALL, (q) => { this.endFace(q, 1, c, k, { y1, name: 'valance' }); o.tailBumper?.(this.face(q, 1, c, k), S); });
  }
  /** An upright end: a wall, a door, or a hatch, below and above the belt. */
  endWall(end, mx, c, cell) {
    const { S, s: o } = this, rear = end > 0, k = o.tailU, y1 = rear ? o.tailSill ?? S.SILL + .3 : S.SILL, [u0, u1] = this.across(c, k), W = S.EDGE, z = rear ? S.REAR : S.FRONT;
    const swings = rear && has(cell, 'TdDS'), up = o.tailOpen === 'up' || (has(cell, 'T') && o.tailOpen !== 'side'), roller = has(cell, 'S');
    const left = (u0 + u1) / 2 < .01, hinge = up ? [0, S.rail(S.BACK) + S.crownAt(S.BACK), S.BACK] : [(left ? u0 : u1) * W, 0, z];
    const look = this.slot(rear ? (swings ? 'door' : 'side') : 'side', mx, c, swings && !roller ? { at: this.at(V(...hinge)), swing: up ? ['x', -1.35] : ['y', left ? -1.9 : 1.9] } : {});
    const e = swings ? SEAM / W : 0, U0 = u0 + e, U1 = u1 - e, parts = ALL, fixed = roller ? parts.filter((id) => id !== 'door_shutter') : parts;
    look('body', fixed, (q) => { this.endFace(q, end, c, k, { y0: y1, name: 'end' }); if (rear && S.REAR - S.DECK > .06) this.deck(q, c, k, S.DECK, S.REAR, 'lid'); (rear ? o.stern : o.prow)?.(this.face(q, end, c, k), S); if (rear) o.tailTrim?.(q, { S, c, u0: U0, u1: U1, cell }); });
    const joined = up && this.cols.filter((d) => !d.outer && has(this.cell(mx, d) ?? '', 'Td')).length > 1, post = (u) => (joined && Math.abs(Math.abs(u) - k) > .02 ? 0 : o.tailPost ?? .06), e2 = joined ? 0 : e;
    const bay = this.endBay(end, u0 + (Math.abs(Math.abs(u0) - k) < .02 ? e : e2), u1 - (Math.abs(Math.abs(u1) - k) < .02 ? e : e2), { near: post(u0), far: post(u1), low: o.tailLow ?? .05, high: o.tailHigh ?? .07 });
    this.fill(look, bay, { glazed: [...GLAZED, ...(has(cell, 'T') && !o.tailBlind ? LIDS : []), ...(rear && has(cell, 'h') ? LOW : [])], blanks: [...DOORS_BLANK.filter((id) => !roller || id !== 'door_shutter'), ...(o.tailBlind ? LIDS : [])], ring: o.tailRing ?? (has(cell, 'BD') ? COAT : o.ring), walls: [...FULL, ...(rear && has(cell, 'h') ? [] : LOW)], wall: o.endTrim && ((q) => o.endTrim(q, { S, c, end, u0, u1 })) });
    if (roller) for (const open of [false, true]) look('roller', ['door_shutter'], (q) => {
      const n = open ? 3 : 14, lo = y1, hi = S.rail(z) - .02, y = (i) => (open ? hi - .28 + (i * .28) / n : lerp(lo, hi, i / n));
      for (let i = 0; i < n; i++) q.sheet('slat', [[y(i), 0], [lerp(y(i), y(i + 1), .5), .02], [y(i + 1), 0]].map(([h, d]) => [U0, U1].map((u) => V(u * W, h, z - .02 + d))), ASTERN, COAT, { back: null });
      q.sheet('slat-back', [y(0), y(n)].map((h) => [U0, U1].map((u) => V(u * W, h, z - .03))), AHEAD, LINER, { back: null });
      knob(q, 'handle', V((u0 + u1) / 2 * W, y(0) + .06, z + .01), [.09, .015, .02], .006, CHROME, METAL);
    }, { states: ['ok', 'broken'], open });
    if (rear && swings && !roller) look('fittings', [...DOORS, ...LIDS], (q) => {
      const inner = up ? (u0 + u1) / 2 : left ? u1 - .1 / W : u0 + .1 / W, y = o.tailHandle ?? (up ? y1 + .1 : S.belt(z) - .1), v = up ? V(inner * W, y, z) : V(inner * W, y, z);
      knob(q, 'handle', v.add(V(0, 0, .02)), up ? [.09, .02, .015] : [.02, .08, .02], .008, o.handle ?? CHROME, METAL);
      if (!up) for (const f of [.2, .5, .8]) { const h = lerp(y1, S.rail(z), f), hx = (left ? u0 : u1) * W; if (h < S.belt(z) + .01 || S.BACK > z - .1) knob(q, 'hinge', V(hx + (left ? .02 : -.02), h, z + .012), [.045, .03, .014], .006, TRIM); }
    }, ANY);
    look('plating', [...HARD, ...PLATES], (q) => { for (const f of [.35, .8]) { const y = lerp(y1, S.belt(z), f), pts = [U0 + .03, U1 - .03].map((u) => V(u * W, y, z)); strap(q, 'plate', pts, V(0, 0, end), UP, .09); rivets(q, [pts[0].clone().lerp(pts[1], .1), pts[0].clone().lerp(pts[1], .9)], V(0, 0, end)); } }, ANY);
    if (rear) this.slot('bumper', mx, c)('body', ALL, (q) => { this.endFace(q, 1, c, k, { y1, name: 'valance' }); o.tailBumper?.(this.face(q, 1, c, k), S); });
    else this.slot('bumper', mx, c)('body', ALL, (q) => o.bumper?.(this.face(q, -1, c, k), S));
  }
  roofPiece(mx, c, cell) {
    const { S, s: o } = this, [a, b] = this.span(mx), z0 = Math.max(a, S.WIND), z1 = Math.min(b, S.BACK);
    if (z1 - z0 < .03 || o.roofless) { if (cell.includes('r')) this.slot('roof', mx, c)('none', ROOFS, () => {}, ANY); return; }
    const row = this.cols.map((d) => [d, this.cell(mx, d) ?? '']), innerRoof = row.some(([d, l]) => !d.outer && l.includes('r')), own = cell.includes('r');
    if (c.outer && !own && innerRoof) return;
    const outerDrawn = (s) => { const [, l] = row[s < 0 ? 0 : row.length - 1]; return l.includes('r') || !innerRoof; };
    const [f0, f1] = c.outer ? [c.s * o.roofU, c.s] : this.across(c, 1).map((u) => u), side = (u) => (Math.abs(u) > .999 ? (outerDrawn(Math.sign(u)) ? Math.sign(u) * o.roofU : u) : u * (o.roofU));
    const u0 = c.outer ? f0 : side(f0), u1 = c.outer ? f1 : side(f1), edges = [u0, u1].filter((u) => Math.abs(u) > .999);
    const lo = Math.min(u0, u1), hi = Math.max(u0, u1), us = uniq([lo, ...[...(o.roofStops ?? (S.roofPow > 3 ? [-.92, -.8, 0, .8, .92] : [-.9, -.5, 0, .5, .9])), -o.roofU, o.roofU].sort((m, n) => m - n).filter((u) => u > lo + .02 && u < hi - .02), hi]).filter((u, i, l) => !i || i === l.length - 1 || u - l[i - 1] > .03);
    const brow = z0 <= S.WIND + 1e-6, stern = z1 >= S.BACK - 1e-6;
    const at = (u, z) => { const v = S.roof(u, z), k = 1 - Math.min(1, Math.abs(u)) ** 2; if (z === z0 && brow) v.z -= S.bow[1] * k; if (z === z1 && stern) v.z += S.bow[1] * k; return v; };
    const zs = S.stations(z0, z1, o.curvy === false ? [] : S.tops);
    zs[0] = z0; zs[zs.length - 1] = z1;
    const bare = has(cell, 'hWBdDST') ? [] : FRAMES, parts = own ? ROOFS : innerRoof && !c.outer ? [...ROOFS, ...ALL, ...bare] : [...ALL, ...ROOFS, ...bare];
    const look = this.slot('roof', mx, c);
    look('body', parts, (q) => {
      q.sheet('roof', zs.map((z) => us.map((u) => at(u, z))), UP, COAT, { thick: .035 });
      // Under a high crown the end walls stop short of the curve.
      for (const [on, z, d, end] of [[stern && /wall|hatch/.test(o.rear), z1, -.03, ASTERN], [brow && o.front === 'wall', z0, .03, AHEAD]]) if (on && S.crownAt(z) > .06) q.sheet('gable', [1, 0].map((t) => us.map((u) => { const v = at(u, z); v.y = lerp(v.y - .015, S.rail(z) - .02, t); v.z = z + d; return v; })), end, COAT);
      for (const u of edges) q.sheet('gutter', zs.map((z) => [at(u, z), S.house(Math.sign(u), z, o.top)]), out(Math.sign(u)), COAT);
      o.roofTrim?.(q, { S, mx, c, us: [lo, hi], stops: us, zs, z0, z1, brow, stern, at });
    });
    look('plating', ['hdroof'], (q) => { for (const f of [.25, .75]) { const z = lerp(z0, z1, f), pts = [lo + .02, ...us.slice(1, -1), hi - .03].map((u) => S.roof(u, z)); strap(q, 'plate', pts, UP, V(0, 0, 1), .08); if (!q.broken) rivets(q, [pts[0].clone().lerp(pts[1], .3), pts[pts.length - 1].clone().lerp(pts[pts.length - 2], .3)], UP); } });
  }

  // --- a bed inside the body's sides (pickups) ---

  bedWall(q, s, a, b, last) {
    const { S, s: o } = this, x = (z) => s * (S.W * .93 - .11), y = (z) => S.belt(z), zs = S.stations(a, b);
    q.sheet('bed-rail', zs.map((z) => [S.side(s, z)[S.sec.length - 1], V(x(z), y(z), z)]), UP, o.railPaint ?? COAT);
    q.sheet('bed-inner', [a, b].map((z) => [V(x(z), y(z), z), V(x(z), this.floor + .02, z)]), V(-s, 0, 0), COAT);
    if (last) q.sheet('bed-post', [this.floor, S.belt(b)].map((h) => [V(x(b), h, b), V(s * S.EDGE, h, b)]), ASTERN, COAT);
  }
  /** A wall, window or door put up on a bed's side. */
  highSide(look, s, a, b) {
    const { S } = this, y0 = S.belt((a + b) / 2), H = (this.s.highTop ?? S.rail(S.BACK)) - y0, x = s * (S.EDGE - .04), i = .06, box = (d) => [[a + d, d, 'near'], [a + d, H - d, 'top'], [b - d, H - d, 'far'], [b - d, d, 'bottom']];
    this.fill(look, { H, outer: box(0), inner: box(i), at: (h, T) => V(x, S.belt(h) + T, h), out: V(s, 0, 0) }, { ring: COAT, curtains: false });
  }
  /** The gate shows whatever stands on the last row: a trunk there means a closed bed. */
  tailgate(mx, c) {
    const { S, s: o } = this, k = o.tailU, [u0, u1] = this.across(c, k), y0 = o.gateSill ?? this.floor + .02, z = S.REAR, W = S.EDGE, e = SEAM / W;
    const look = this.slot('lid', mx, c, { at: this.at(V(0, y0, z)), swing: ['x', 1.5] });
    look('body', [...ALL, 'trunk', 'cargo_space'], (q) => {
      const y1 = S.belt(z), us = [Math.abs(u0 + k) < 1e-6 ? u0 + e : u0, (u0 + u1) / 2, Math.abs(u1 - k) < 1e-6 ? u1 - e : u1];
      board(q, 'gate', [y0, lerp(y0, y1, .5), y1].map((y) => us.map((u) => V(u * W, y, z))), ASTERN, COAT, .05);
      q.sheet('gate-top', [z - .05, z].map((zz) => us.map((u) => V(u * W, y1, zz))), UP, COAT);
      o.stern?.(this.face(q, 1, c, k), S);
    });
    look('plating', [...HARD, ...PLATES], (q) => { const y = lerp(y0, S.belt(z), .5), pts = [u0 + .04, u1 - .04].map((u) => V(u * W, y, z)); strap(q, 'plate', pts, ASTERN, UP, .1); rivets(q, [pts[0].clone().lerp(pts[1], .1), pts[0].clone().lerp(pts[1], .9)], ASTERN); }, ANY);
    this.slot('bumper', mx, c)('body', FRAMES, (q) => { this.endFace(q, 1, c, k, { y1: y0 - .01, name: 'valance' }); o.tailBumper?.(this.face(q, 1, c, k), S); });
  }

  // --- the engine, built to the height of its bay ---

  engine(mx, my, x) {
    const { S } = this, c = { my }, bay = this.s.engineBay?.[mx] ?? this.s.engineBay ?? {}, hood = this.screenRow !== null && mx > this.screenRow, F = bay.floor ?? (hood ? Math.min(this.floor, this.s.hoodFloor ?? Math.max(.3, S.SILL + .04)) : this.floor);
    const z = bay.z ?? (hood ? S.FRONT + .84 : -(mx + .5)), cx = Math.abs(x) < .1 ? 0 : x * (bay.k ?? .42);
    const under = (h) => Math.min(...[-1, 0, 1].map((k) => (z + k * h < S.COWL || z + k * h > S.DECK ? S.deck(Math.min(1, (Math.abs(cx) + .3) / S.EDGE), Math.max(S.FRONT, Math.min(S.REAR, z + k * h))).y : 9)));
    const top = bay.top ?? Math.min(F + .56, under(.4 * (bay.long ?? 1)) - .07), slot = this.slot('engine', mx, c), y = (t) => lerp(F, top, t);
    const kinds = [
      ['inline', ['engine_inline4', 'diesel_engine_inline*', 'diesel_engine_i6', 'diesel_engine_multifuel*', 'engine_1cyl*', 'engine_vtwin'], (q) => {
        knob(q, 'block', V(cx, y(.42), z), [.16, (y(.8) - y(.04)) / 2, .3], .03, STEEL, METAL); knob(q, 'head', V(cx, y(.88), z), [.12, (y(.98) - y(.78)) / 2, .29], .02, flat(0x3a3d42));
        for (let i = 0; i < 4; i++) knob(q, 'coil', V(cx, y(.99), z - .2 + i * .13), [.05, .014, .03], .006, flat(0xb3261e)); knob(q, 'intake', V(cx + .2, y(.66), z), [.06, .05, .24], .02, flat(0x6d7278), METAL);
      }],
      ['vee', ['engine_v*', 'diesel_engine_v*'], (q) => {
        knob(q, 'block', V(cx, y(.36), z), [.2, (y(.7) - y(.04)) / 2, .33], .03, STEEL, METAL);
        for (const s of [-1, 1]) { knob(q, 'bank', V(cx + s * .17, y(.76), z), [.085, (y(.94) - y(.58)) / 2, .31], .025, flat(0x8a2f24)); for (let i = 0; i < 3; i++) drum(q, 'pipe', 'x', V(cx + s * .27, y(.5), z - .2 + i * .2), .025, .1, 6, RAIL, METAL); }
        drum(q, 'air-filter', 'y', V(cx, y(.93), z), .14, Math.max(.03, y(1) - y(.86)), 12, flat(0x26282c));
      }],
      ['electric', ['engine_electric*'], (q) => {
        drum(q, 'motor', 'x', V(cx, y(.36), z), Math.min(.19, (y(.7) - y(0)) / 2), .46, 12, STEEL, METAL); knob(q, 'inverter', V(cx, y(.85), z), [.24, Math.max(.03, (y(1) - y(.7)) / 2), .2], .03, flat(0xb9bec3), METAL);
        for (const s of [-1, 0, 1]) drum(q, 'cable', 'z', V(cx + s * .08, y(.8), z + .27), .018, .18, 6, flat(0xd9772b));
      }],
    ];
    for (const [name, parts, draw] of kinds) slot(name, parts, (q, node) => {
      draw(q); drum(q, 'fan', 'z', V(cx, y(.45), z - .42), Math.min(.16, (y(.9) - y(0)) / 2), .03, 9, TRIM);
      // Shortened about its middle for a small bay.
      if (bay.long) { node.scale.z = bay.long; node.position.z = S.warp(V(cx, y(.5), z)).z * (1 - bay.long); }
    }, ANY);
  }

  // --- under it all ---

  frame(q, mx, c, cell) {
    const { S, s: o } = this, [a, b] = this.span(mx), first = mx === this.first, last = mx === this.last, hood = this.screenRow !== null && mx > this.screenRow, F = this.floor, m = (a + b) / 2;
    const y = hood ? Math.min(F, o.hoodFloor ?? Math.max(.3, S.SILL + .04)) : F, k = o.floorIn, wOut = S.W * (first || last ? .84 : .93), paint = hood || o.rear === 'bed' && m > S.DECK ? LINER : o.carpet ?? CARPET;
    const arched = c.outer && S.axles.some((z) => z + S.ARCH > a && z - S.ARCH < b), xs = c.outer ? [c.s * S.W * k * (arched ? .82 : 1), c.s * wOut] : this.across(c, k).map((u) => u * S.W);
    const z0 = first ? a + .1 : a, z1 = last ? b - .08 : b;
    if (arched) {
      const tubIn = Math.abs(xs[0]);
      q.sheet('floor', [z0, z1].map((z) => [V(c.s * S.W * k, y, z), V(c.s * tubIn, y, z)]), UP, paint, { back: RAIL, thick: .05 });
      for (const [p, r] of S.gaps(z0, z1)) q.sheet('floor-end', [p, r].map((z) => [V(c.s * tubIn, y, z), V(c.s * wOut, y, z)]), UP, paint, { back: RAIL, thick: .05 });
      for (const ax of S.axles) {
        const hoodPolys = [], wall = [], n = 8, P = (i) => { const [z, h] = S.archPoint(ax, (i * Math.PI) / n, S.ARCH - .01); return [Math.max(a, Math.min(b, z)), Math.min(h, S.belt(z) - .03)]; }, rim = ([z, h]) => S.sideAt(1, z, h + .03).x - .012;
        for (let i = 0; i < n; i++) {
          const [p, r] = [P(i), P(i + 1)];
          if (r[0] - p[0] < 1e-4) continue;
          hoodPolys.push([V(c.s * tubIn, p[1], p[0]), V(c.s * tubIn, r[1], r[0]), V(c.s * rim(r), r[1], r[0]), V(c.s * rim(p), p[1], p[0])]);
          wall.push([V(c.s * tubIn, S.SILL, p[0]), V(c.s * tubIn, S.SILL, r[0]), V(c.s * tubIn, r[1], r[0]), V(c.s * tubIn, p[1], p[0])]);
        }
        // A dark lining round the tyre: whatever stands in the tile behind it stays out of sight.
        const lining = [], L = (i, r) => { const [z, h] = S.archPoint(ax, (i * Math.PI) / n, r); return V(c.s * Math.min(S.W - .1, S.sideAt(1, z, Math.min(h + .03, S.belt(z))).x - .05), Math.min(h, S.belt(z) - .03), z); };
        for (let i = 0; i < n; i++) if (P(i + 1)[0] - P(i)[0] > 1e-4) lining.push([L(i, S.R + .01), L(i + 1, S.R + .01), L(i + 1, S.ARCH + .01), L(i, S.ARCH + .01)]);
        if (lining.length) q.skin('arch-lining', lining, out(c.s), TRIM, { back: null });
        if (hoodPolys.length) { q.skin('tub', hoodPolys, V(0, -1, 0), LINER); q.skin('tub-wall', wall, V(c.s, 0, 0), LINER); }
      }
    } else q.sheet('floor', [z0, z1].map((z) => xs.map((x) => V(x, y, z))), UP, paint, { back: RAIL, thick: .05 });
    if (!c.outer && Math.abs(xs[0] + xs[1]) > .1 || c.n === 1 && !c.outer) for (const s of c.n === 1 ? [-1, 1] : [Math.sign(xs[0] + xs[1])]) beam(q, 'rail', [s * S.W * .43, F - .11, z0, s * S.W * .52, F - .035, z1]);
    if (c.outer && !arched && !hood && m < (o.rear === 'bed' || o.rear === 'boot' ? S.DECK : 99)) {
      const x = (z) => c.s * (S.sideAt(1, z, S.SILL + .02).x - .02), pts = [];
      for (const z of [z0, z1]) for (const y of [S.SILL - .03, S.SILL + .1]) for (const d of [0, .1]) pts.push(q.warp(V(x(z) - c.s * d, y, z)).sub(q.origin));
      hull(q.p, 'rocker', pts, RAIL, q.opts(METAL));
    }
    // The post between two doors.
    const next = this.cell(mx + 1, c), prev = this.rows.includes(mx + 1) ? this.span(mx + 1) : null;
    if (c.outer && prev && next && a > S.WIND + .1 && a < S.BACK - .1 && o.posts !== false && (has(cell, 'dDS') || has(next, 'dDS'))) {
      q.sheet('post', [0, .5, .95].map((t) => [-.045, .045].map((d) => { const v = S.house(c.s, a + d, t); v.x -= c.s * .045; return v; })), out(c.s), TRIM);
      const x = c.s * (S.EDGE - .06); q.box('post-foot', [S.cx + Math.min(x, x - c.s * .06), F, a - .045, S.cx + Math.max(x, x - c.s * .06), S.belt(a), a + .045], .01, RAIL, METAL);
    }
    if (mx === this.screenRow && !c.outer && !first) q.sheet('firewall', [F, S.belt(S.COWL) - .05].map((h) => this.across(c, .8).map((u) => V(u * S.W, h, S.COWL + .1))), ASTERN, LINER);
    if (mx === this.rearRow && o.rear === 'boot' && !c.outer) q.sheet('bulkhead', [F, S.belt(S.DECK) - .05].map((h) => this.across(c, .8).map((u) => V(u * S.W, h, lerp(S.BACK, S.DECK, .2)))), AHEAD, LINER);
    o.frameTrim?.(q, { S, c, mx, a, b, first, last });
  }
}

/** Handle, rub strip, armrest, mirror of a side door. */
export function fittings(q, { S, s, a, b, front, doorish }) {
  const z = b - .2, h = S.sideAt(s, z, S.belt(z) - .12), mid = (a + b) / 2;
  knob(q, 'handle', h.clone().add(V(s * .012, 0, 0)), [.018, .017, .08], .008, CHROME, METAL);
  if (S.strip !== false) { const y = lerp(S.SILL, S.belt(mid), .24), p = [a + .04, b - .05].filter((v) => S.archAt(v) < y).map((v) => S.sideAt(s, v, y)); if (p.length === 2) strap(q, 'strip', p, out(s), UP, .045, { off: .012, paint: TRIM }); }
  const x = s * (S.EDGE * .97 - .1);
  if (doorish) knob(q, 'armrest', V(x, lerp(S.SILL, S.belt(mid), .66), (a + b) / 2 + .06), [.05, .028, (b - a) * .27], .012, TRIM);
  if (front) carMirror(q, S, s);
}

// --- an open load bed of its own (lorries) --------------------------------------------------------

export class Bed {
  /** W half width · y0 the floor's top · h height of its sides · z0, z1 · rows · style: 'steel' | 'wood' | 'flat' | 'plain' · bare: only the places, drawn by the kit's `extra`. */
  constructor(road, s) {
    this.road = road; this.s = { h: .55, style: 'steel', thick: .07, top: 1.5, ...s };
    this.rows = road.mxs.filter((mx) => mx <= s.rows[0] && mx >= s.rows[1]);
    this.S = new Shape({ cx: road.cx, W: s.W, FRONT: s.z0, REAR: s.z1, SILL: s.y0 - .1, belt: s.y0 + (s.h ?? .55), rail: s.y0 + (s.top ?? 1.5), COWL: s.z0, WIND: s.z0, BACK: s.z1, DECK: s.z1, sec: [[1, 0], [1, 1]], edge: 1, TOP: s.W * (s.roofIn ?? 1), crownDeck: 0, crownRoof: s.crown ?? .3, roofPow: 2.4, bow: [0, 0], axles: [] });
    this.cols = road.mys.map((my, i) => ({ my, i: i - 1, n: road.mys.length - 2, s: i === 0 ? -1 : i === road.mys.length - 1 ? 1 : 0, outer: i === 0 || i === road.mys.length - 1 }));
  }
  span(mx) { const { z0, z1, cuts = {} } = this.s, at = (k) => cuts[k] ?? -(k + 1); return [mx === this.rows[0] ? z0 : at(mx), mx === this.rows[this.rows.length - 1] ? z1 : at(mx - 1)]; }
  across(c, k) { return Section.prototype.across.call(this, c, k); }
  places(extras) {
    for (const mx of this.rows) for (const c of this.cols) {
      if (!this.road.cell(mx, c.my)) continue;
      const [a, b] = this.span(mx), x = c.my - .5 - this.road.cx, key = `${mx},${c.my}`, r = this.road.cell(mx, c.my).includes('r');
      extras.spots[key] = [this.road.cx + (c.outer ? c.s * Math.min(Math.abs(x), this.s.W - .5) : x), b - a < 1 ? (a + b) / 2 : Math.max(a + .5, Math.min(b - .5, -(mx + .5)))];
      extras.top[key] = r ? this.S.roof(Math.max(-1, Math.min(1, x / this.S.TOP)), a).y : this.s.y0;
    }
  }
  draw() {
    const { road, s: o, S } = this;
    if (o.bare) return;
    for (const mx of this.rows) for (const c of this.cols) {
      const cell = road.cell(mx, c.my), [a, b] = this.span(mx), last = mx === this.rows[this.rows.length - 1], first = mx === this.rows[0];
      if (!cell) continue;
      const k = 1 - .6 / o.W, xs = c.outer ? [c.s * k * o.W, c.s * (o.W - (has(cell, 'hB') ? .01 : 0))] : this.across(c, k).map((u) => u * o.W), x0 = Math.min(...xs), x1 = Math.max(...xs);
      road.slot(S, 'floor', mx, c.my)('frame', FRAMES, (q) => {
        const paint = o.style === 'wood' ? flat(0x8a6a42) : o.floorPaint ?? RAIL;
        q.sheet('bed-floor', [a, b].map((z) => [V(x0, o.y0, z), V(x1, o.y0, z)]), UP, paint, { back: RAIL, thick: .06 });
        if (o.style !== 'plain') for (let x = Math.ceil(x0 / .22) * .22; x < x1 - .03; x += .22) q.sheet('bed-plank', [a + .004, b - .004].map((z) => [V(x - .012, o.y0 + .004, z), V(x + .012, o.y0 + .004, z)]), UP, TRIM, { back: null });
        if (c.outer) q.box('side-rail', [S.cx + Math.min(c.s * o.W, c.s * (o.W - .08)), o.y0 - .13, a, S.cx + Math.max(c.s * o.W, c.s * (o.W - .08)), o.y0 - .005, b], .015, o.railPaint ?? RAIL, METAL);
        q.box('cross', [S.cx + x0, o.y0 - .12, (a + b) / 2 - .04, S.cx + x1, o.y0 - .06, (a + b) / 2 + .04], .01, RAIL, METAL);
        if (last) q.box('end-rail', [S.cx + x0, o.y0 - .13, b - .07, S.cx + x1, o.y0 - .005, b], .015, o.railPaint ?? RAIL, METAL);
        o.frameTrim?.(q, { S, c, mx, a, b, last, first });
      }, ANY);
      this.chassis(mx, c, a, b);
      if (c.outer) {
        const look = road.slot(S, 'side', mx, c.my);
        look('body', ALL, (q) => this.board(q, [V(c.s * o.W, 0, a + SEAM), V(c.s * o.W, 0, b - SEAM)], V(c.s, 0, 0)));
        const i = .05, H = S.rail(0) - S.belt(0), box = (d) => [[a + SEAM + d, d, 'near'], [a + SEAM + d, H - d, 'top'], [b - SEAM - d, H - d, 'far'], [b - SEAM - d, d, 'bottom']];
        Section.prototype.fill.call({ s: { ring: COAT, curvy: false } }, look, { H, outer: box(0), inner: box(i), at: (h, T) => S.house(c.s, h, T / H), out: V(c.s, 0, 0) }, { curtains: false, wall: o.highTrim && ((q) => o.highTrim(q, { S, s: c.s, a, b })) });
        look('plating', [...HARD.filter((id) => id !== 'hdroof'), ...PLATES], (q) => { const pts = [a + .08, b - .08].map((z) => V(c.s * o.W, o.y0 + o.h * .5, z)); strap(q, 'plate', pts, V(c.s, 0, 0), UP, .12, { off: .035 }); }, ANY);
      }
      if ((last || first) && !c.outer && has(cell, 'hBTdDSW')) {
        const end = last ? 1 : -1, z = last ? o.z1 : o.z0, look = road.slot(S, 'lid', mx, c.my, last ? { at: S.warp(V(0, o.y0, z)).toArray(), swing: ['x', 1.5] } : {});
        look('body', ALL, (q) => this.board(q, [V(x0 / k, 0, z), V(x1 / k, 0, z)], V(0, 0, end)));
      }
      if (cell.includes('r')) {
        const look = road.slot(S, 'roof', mx, c.my), [u0, u1] = c.outer ? [c.s * k, c.s] : this.across(c, k), lo = Math.min(u0, u1), hi = Math.max(u0, u1), us = [lo, ...[-.85, -.5, 0, .5, .85].filter((u) => u > lo + .02 && u < hi - .02), hi];
        look('body', ROOFS, (q) => {
          board(q, 'canopy', [a, (a + b) / 2, b].map((z, i) => us.map((u) => S.roof(u, z).add(V(0, i === 1 ? -.025 : 0, 0)))), UP, COAT, .012);
          for (const z of [a, ...(last ? [b] : [])]) strap(q, 'hoop', us.map((u) => S.roof(u, Math.min(b - .02, Math.max(a + .02, z)))), UP, V(0, 0, 1), .05, { off: .012, paint: RAIL });
          o.roofTrim?.(q, { S, c, mx, a, b, last, first, us });
        });
      }
    }
  }
  /** One side board: posts and planks or a pressed panel. */
  board(q, [p, r], dir) {
    const { s: o } = this, y0 = o.y0 - .02, y1 = o.y0 + o.h, t = o.thick, n = dir.clone().multiplyScalar(-t), at = (v, y, d) => { const w = v.clone().addScaledVector(n, d); w.y = y; return w; };
    const wood = o.style === 'wood', rows = wood ? 3 : 1;
    for (let i = 0; i < rows; i++) {
      const a = lerp(y0, y1, i / rows) + (i ? .012 : 0), b = lerp(y0, y1, (i + 1) / rows) - (i < rows - 1 ? .012 : 0);
      q.sheet('board', [a, b].map((y) => [at(p, y, 0), at(r, y, 0)]), dir, COAT, { back: null });
      q.sheet('board-in', [a, b].map((y) => [at(p, y, 1), at(r, y, 1)]), dir.clone().negate(), COAT, { back: null });
      q.sheet('board-top', [[at(p, b, 0), at(r, b, 0)], [at(p, b, 1), at(r, b, 1)]], UP, COAT, { back: null });
    }
    for (const [v, w] of [[p, r], [r, p]]) q.sheet('board-end', [y0, y1].map((y) => [at(v, y, 0), at(v, y, 1)]), v.clone().sub(w), COAT, { back: null });
    const m = p.distanceTo(r), k = m > .7 ? [.08, .5, .92] : [.12, .88];
    for (const f of k) { const v = p.clone().lerp(r, f), e = r.clone().sub(p).normalize().multiplyScalar(.035); q.sheet('stake', [y0 - .05, y1 + .01].map((y) => [at(v.clone().sub(e), y, -.35), at(v.clone().add(e), y, -.35)]), dir, o.stake ?? COAT, { back: null }); for (const g of [-1, 1]) q.sheet('stake-side', [y0 - .05, y1 + .01].map((y) => [at(v.clone().addScaledVector(e, g), y, -.35), at(v.clone().addScaledVector(e, g), y, 0)]), e.clone().multiplyScalar(g), o.stake ?? COAT, { back: null }); }
  }
  chassis(mx, c, a, b) {
    const { s: o, S, road } = this;
    if (c.outer || o.chassis === false) return;
    const x = c.my - .5 - road.cx;
    road.slot(S, 'chassis', mx, c.my)('rails', FRAMES, (q) => { for (const s of x < -.1 ? [-1] : x > .1 ? [1] : []) q.box('chassis', [S.cx + s * .52 - .05, o.y0 - .34, a, S.cx + s * .52 + .05, o.y0 - .12, b], .015, RAIL, METAL); if (Math.abs(x) < .1) q.box('cross-member', [S.cx - .5, o.y0 - .3, (a + b) / 2 - .05, S.cx + .5, o.y0 - .18, (a + b) / 2 + .05], .012, RAIL, METAL); }, ANY);
  }
}

// --- paint on the body ----------------------------------------------------------------------------

/** A stripe along the side between z's, from height y0 to y1 (numbers or functions of z). */
export function stripe(q, S, s, a, b, y0, y1, paint, off = .006) {
  const f = (y) => (typeof y === 'function' ? y : () => y), lo = f(y0), hi = f(y1), zs = S.stations(a, b), polys = [];
  const at = (z, y) => S.wall(s, z, y).add(V(s * off, off * .3, 0));
  for (let i = 1; i < zs.length; i++) {
    const [z0, z1] = [zs[i - 1], zs[i]], arch = Math.max(S.archAt(z0 + .001), S.archAt(z1 - .001)) + (S.axles.some((c) => Math.abs((z0 + z1) / 2 - c) < S.ARCH + .02) ? .035 : 0), y = Math.max(lo((z0 + z1) / 2), arch), top = hi((z0 + z1) / 2);
    if (top - y < .01) continue;
    // Cut at the bends of the section, so the stripe lies on it.
    const L = (z) => { const l = Math.max(lo(z), arch), h = Math.max(l, hi(z)), side = S.side(s, z).map((v) => v.y); return [l, h, side]; }, [l0, h0, k0] = L(z0), [l1, h1, k1] = L(z1);
    const cuts = uniq([0, 1, ...k0.map((v, j) => ((v + k1[j]) / 2 - (l0 + l1) / 2) / ((h0 + h1) / 2 - (l0 + l1) / 2)).filter((t) => t > .04 && t < .96)]).sort((m, n) => m - n);
    for (let j = 1; j < cuts.length; j++) polys.push([at(z0, lerp(l0, h0, cuts[j - 1])), at(z1, lerp(l1, h1, cuts[j - 1])), at(z1, lerp(l1, h1, cuts[j])), at(z0, lerp(l0, h0, cuts[j]))]);
  }
  if (polys.length) q.skin('stripe', polys, out(s), paint, { back: null });
}
/** A picture on four corners: bottom left, bottom right, top right, top left as seen. */
export function picture(q, name, corners, paint, ppm = 72, o = {}) {
  const p = corners.map((v) => q.dent(q.warp(v.clone()), V(0, 0, 1), 0).sub(q.origin));
  add(q.p, name, [{ p, side: 'skin', wm: p[0].distanceTo(p[1]), hm: p[1].distanceTo(p[2]) }], paint, q.opts({ ppm, ...o }));
}
/** A picture on the side, from z a (front) to b, heights y0 to y1; `whole` [a, b] of a picture running over several pieces. */
export function sign(q, S, s, [a, b], [y0, y1], draw, { ppm = 72, whole = null, off = .009, cutout = true } = {}) {
  if (q.broken) return;
  const at = (z, y) => S.wall(s, z, y).add(V(s * off, 0, 0)), L = s < 0 ? a : b, R = s < 0 ? b : a, [w0, w1] = whole ?? [a, b];
  // One strip per facet of the side's section, so the picture lies on it.
  const ys = [y0, ...uniq([...S.side(s, (a + b) / 2).map((v) => v.y)]).filter((y) => y > y0 + .02 && y < y1 - .02), y1];
  for (let i = 1; i < ys.length; i++) picture(q, 'sign', [at(L, ys[i - 1]), at(R, ys[i - 1]), at(R, ys[i]), at(L, ys[i])], (ctx, x, y, w, h) => {
    const k = w / (b - a), full = (w1 - w0) * k, dx = s < 0 ? (a - w0) * k : (w1 - b) * k, v = h / (ys[i] - ys[i - 1]);
    draw(ctx, x - dx, y - (y1 - ys[i]) * v, full, (y1 - y0) * v);
  }, ppm, { cutout });
}
/** Bold capitals to fill a height. */
export const lettering = (text, color, { bg = null, k = .8, italic = false, font = 'sans-serif' } = {}) => (ctx, x, y, w, h) => {
  if (bg === null) ctx.clearRect(x, y, w, h); else { ctx.fillStyle = bg; ctx.fillRect(x, y, w, h); }
  ctx.fillStyle = color; ctx.font = `${italic ? 'italic ' : ''}900 ${Math.round(h * k)}px ${font}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, x + w / 2, y + h * .54, w * .96);
};
export { AMBER, CHROME, COAT, Face, LAMP, LINER, METAL, RAIL, RED, STEEL, TRIM, V, face };

/** A section moved `n` mounts ahead: the same drawing for a layout that starts further forward. */
export function ahead(s, n) {
  const r = { ...s }, move = (k) => (Array.isArray(k) ? k.map(([z, ...v]) => [z - n, ...v]) : k);
  for (const k of ['FRONT', 'REAR', 'COWL', 'WIND', 'BACK', 'DECK']) r[k] = s[k] - n;
  for (const k of ['belt', 'rail', 'wide', 'topWide', 'crownRoof']) if (s[k] !== undefined) r[k] = move(s[k]);
  for (const k of ['nose', 'tail']) if (s[k]) r[k] = { ...s[k], from: s[k].from - n };
  r.cuts = Object.fromEntries(Object.entries(s.cuts ?? {}).map(([k, z]) => [+k + n, z - n]));
  return r;
}
/** A kit recipe from a drawing; the layout's name is the kit's. */
export const road = (name, desc, file, spec) => {
  const { ids, grid } = LAYOUTS[name];
  return {
    id: `vehicle_${name}_kit`, kit: true, ids: ids.split(' '), desc: `${desc} (${ids.split(' ')[0]}), put together from its CDDA parts.`,
    dir: 'vehicles', ppm: 44, source: `tools/cubeclysm/page/${file}`, batchByNode: true,
    build(p) { const r = new Road(p, { grid, ...spec }); r.build(); return r; },
  };
};
