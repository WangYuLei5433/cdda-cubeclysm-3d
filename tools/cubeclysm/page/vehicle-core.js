// What every vehicle kit is drawn with: paints, the Piece (a piece of body that can be broken),
// glass, panels, bars and curtains for any window, road wheels, the steering wheel, and the
// slots and looks a program shows a vehicle by. The rules are in docs/vehicle-kits.zh.md.
import { flat, layers, speckle } from './props.js';
import { css, fill, rng, shade } from './paint.js';
import { V, add, bevel, cyl, hull } from './lowpoly.js';

// --- materials ----------------------------------------------------------------------------------

export const PAINT = 0xe9e9e6; // neutral: engines multiply it by the vehicle's colour (opts.tint)
export const COAT = speckle('kit-coat', PAINT, [shade(PAINT, .975), shade(PAINT, 1.02)], .12);
/** The coat after a crash: scratches to the primer, bare metal, creases. */
export const WRECKED = layers(speckle('kit-wreck', shade(PAINT, .86), [shade(PAINT, .74), shade(PAINT, .94)], .35), (ctx, x, y, w, h, side) => {
  const r = rng(`kit-scratch:${side}:${w}x${h}`);
  for (let k = 0; k < Math.max(1, (w * h) / 130); k++) {
    let cx = x + r() * w, cy = y + r() * h;
    ctx.fillStyle = css([0x4c4640, 0x77716a, 0x5d4334][Math.floor(r() * 3)]);
    for (let s = 0; s < 3 + r() * 9; s++) { ctx.fillRect(Math.floor(cx), Math.floor(cy), 1, 1); cx += 1; cy += r() < .35 ? 1 : 0; }
  }
});
export const TRIM = flat(0x24262a), LINER = speckle('kit-liner', 0x2c2d30, [0x313236, 0x27282b], .3);
export const CARPET = speckle('kit-carpet', 0x35363a, [0x3c3d42, 0x2f3034], .5);
export const STEEL = speckle('kit-steel', 0x8d9196, [0x969a9f, 0x83878c], .25), CHROME = flat(0xc9cdd1), RAIL = speckle('kit-rail', 0x4a4d52, [0x53565c, 0x424549], .3);
export const RUBBER = speckle('kit-tyre', 0x232427, [0x2a2b2e, 0x1e1f21], .3);
export const CLOTH = speckle('kit-curtain', 0x8f8a78, [0x99947f, 0x857f6e], .3);
export const GLASS = flat(0x7d979f), LAMP = flat(0xf1eedd), RED = flat(0xb3261e), AMBER = flat(0xd98a2b);
export const METAL = { metal: true };

/** Piecewise linear through [z, value] knots. */
export const curve = (knots) => (z) => {
  if (z <= knots[0][0]) return knots[0][1];
  for (let i = 1; i < knots.length; i++) if (z <= knots[i][0]) {
    const [a, va] = knots[i - 1], [b, vb] = knots[i];
    return va + ((vb - va) * (z - a)) / (b - a);
  }
  return knots[knots.length - 1][1];
};
export const lerp = (a, b, t) => a + (b - a) * t;

/** Where a mount stands: CDDA's [forward, right] → the middle of its tile, [x, z]. The same for every vehicle. */
export const spot = (mx, my) => [my - .5, -(mx + .5)];
export const FLOOR = .27;

// --- drawing ------------------------------------------------------------------------------------

/**
 * One piece being drawn: the prop, the node, the node's origin and whether it is broken. Points
 * are given on the straight car; they are warped (`warp`: the nose and tail drawn in, say), dented
 * when broken and moved to the node here, so all pieces agree along their edges.
 */
export class Piece {
  constructor(p, node, origin, broken, seed, warp = (v) => v) { Object.assign(this, { p, node, origin: V(...origin), broken, seed, warp }); }

  opts(o) { return { parent: this.node, ppm: 44, ...o }; }

  /** Quads or triangles facing `out`; `back`: the paint of the inside face (null: none);
   *  `coarse`: a fine grid already, not divided further to be dented. */
  skin(name, polys, out, paint, { back = LINER, thick = .018, flatIn = false, coarse = false, ...o } = {}) {
    const outer = [], inner = [], dir = out.clone().normalize();
    const body = paint === COAT;
    for (const poly of polys) {
      for (const q of this.broken && !o.glass && !coarse ? split(poly, 2) : [poly]) {
        const pts = q.map((v) => this.dent(this.warp(v.clone()), dir, flatIn ? 0 : 1).sub(this.origin));
        for (const tri of this.broken && pts.length === 4 ? [[pts[0], pts[1], pts[2]], [pts[0], pts[2], pts[3]]] : [pts]) {
          if (area(tri) < 1e-6) continue;
          outer.push(face(tri, dir));
          if (back) { const n = normal(tri, dir); inner.push(face(tri.map((v) => v.clone().addScaledVector(n, -thick)), dir.clone().negate())); }
        }
      }
    }
    add(this.p, name, outer, body && this.broken ? WRECKED : paint, this.opts({ tint: body, ...o }));
    if (inner.length) add(this.p, `${name}-in`, inner, o.glass ? paint : back, this.opts({ glass: o.glass }));
  }

  /** A grid of points (rows of equal length) as quads. */
  sheet(name, rows, out, paint, o) {
    const polys = [];
    for (let i = 1; i < rows.length; i++) for (let j = 1; j < rows[i].length; j++) polys.push([rows[i - 1][j - 1], rows[i][j - 1], rows[i][j], rows[i - 1][j]]);
    this.skin(name, polys, out, paint, o);
  }

  /** A bar across the car following the nose or tail: x stops, the section's box, its edges eased. */
  bar(name, xs, [y0, y1], [z0, z1], paint, { ease = .02, ...o } = {}) {
    for (let i = 1; i < xs.length; i++) {
      const pts = [];
      for (const x of [xs[i - 1], xs[i]]) for (const [y, z] of [[y0 + ease, z0], [y1 - ease, z0], [y0, (z0 + z1) / 2], [y1, (z0 + z1) / 2], [y0 + ease, z1], [y1 - ease, z1]]) {
        pts.push(this.dent(this.warp(V(x, y, z)), V(0, 0, Math.sign(-z0) || 1), .6).sub(this.origin));
      }
      hull(this.p, name, pts, paint === COAT && this.broken ? WRECKED : paint, this.opts({ tint: paint === COAT, ...o }));
    }
  }

  box(name, b, e, paint, o) {
    const [ox, oy, oz] = this.origin.toArray();
    bevel(this.p, name, [b[0] - ox, b[1] - oy, b[2] - oz, b[3] - ox, b[4] - oy, b[5] - oz], e, paint, this.opts(o));
  }

  /** Glass, or when broken the splinters left round the edge of the pane. */
  pane(name, corners, out) {
    if (!this.broken) { this.skin(name, corners.length > 4 ? fan(corners) : [corners], out, GLASS, { glass: true, thick: .008 }); return; }
    const r = rng(`${this.seed}:${name}`), mid = corners.reduce((a, v) => a.add(v), V(0, 0, 0)).multiplyScalar(1 / corners.length);
    const shards = [];
    corners.forEach((a, i) => {
      const b = corners[(i + 1) % corners.length], n = Math.max(2, Math.round(a.distanceTo(b) / .16));
      for (let k = 0; k < n; k++) {
        if (r() < .25) continue;
        const p0 = a.clone().lerp(b, k / n), p1 = a.clone().lerp(b, (k + 1) / n);
        shards.push([p0, p1, p0.clone().lerp(p1, r()).lerp(mid, .1 + r() * .3)]);
      }
    });
    this.skin(name, shards, out, GLASS, { glass: true, thick: .008 });
  }

  /** Crash dents: pushed in by a smooth field of the place, so neighbouring facets stay joined. */
  dent(v, dir, k = 1) {
    if (!this.broken || !k) return v;
    const f = (a, b, c) => Math.sin(v.x * a + v.y * b + v.z * c);
    const d = .5 + .5 * f(5.1, 7.3, 6.7) * f(3.3, -6.1, 9.2);
    v.addScaledVector(dir, -(.015 + .085 * d) * k);
    v.y -= .02 * k * (1 + f(8, 3, 5));
    return v;
  }
}

export function normal(pts, dir) {
  const n = pts[1].clone().sub(pts[0]).cross(pts[2].clone().sub(pts[0])).normalize();
  return n.dot(dir) < 0 ? n.negate() : n;
}
export const area = (pts) => { let a = 0; for (let i = 2; i < pts.length; i++) a += pts[i - 1].clone().sub(pts[0]).cross(pts[i].clone().sub(pts[0])).length(); return a; };
export function face(points, out) {
  let pts = points.filter((v, i) => v.distanceTo(points[(i + 1) % points.length]) > 1e-4);
  if (pts.length < 3) pts = points;
  const n = pts[1].clone().sub(pts[0]).cross(pts[2].clone().sub(pts[0]));
  if (n.dot(out) < 0) pts = [...pts].reverse();
  const [a, b, c, d = c] = pts;
  return { p: pts, side: 'skin', wm: Math.max(a.distanceTo(b), c.distanceTo(d), .02), hm: Math.max(b.distanceTo(c), a.distanceTo(d), .02) };
}
export const fan = (c) => c.slice(2).map((_, i) => [c[0], c[i + 1], c[i + 2]]);
/** A quad cut into n × n (a triangle into four). */
export function split(q, n) {
  if (q.length === 3) {
    const [a, b, c] = q, m = (u, v) => u.clone().lerp(v, .5), ab = m(a, b), bc = m(b, c), ca = m(c, a);
    return [[a, ab, ca], [ab, b, bc], [ca, bc, c], [ab, bc, ca]];
  }
  const at = (u, v) => q[0].clone().lerp(q[1], u).lerp(q[3].clone().lerp(q[2], u), v), out = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) out.push([at(i / n, j / n), at((i + 1) / n, j / n), at((i + 1) / n, (j + 1) / n), at(i / n, (j + 1) / n)]);
  return out;
}

export const UP = V(0, 1, 0), AHEAD = V(0, 0, -1), ASTERN = V(0, 0, 1);
export const out = (s) => V(s, .12, 0);

/** The steering wheel at the driver's tile; the node's origin is the hub. */
export function steering(q) {
  const at = (a, r, z) => V(Math.cos(a) * r, Math.sin(a) * r, z), tau = Math.PI * 2;
  for (let k = 0; k < 14; k++) {
    const a0 = (k * tau) / 14, a1 = ((k + 1) * tau) / 14;
    hull(q.p, 'rim', [a0, a1].flatMap((a) => [at(a, .19, 0), at(a, .163, 0), at(a, .177, .016), at(a, .177, -.016)]), TRIM, q.opts());
  }
  bevel(q.p, 'spoke', [-.17, -.018, -.008, .17, .018, .008], .004, LINER, q.opts());
  bevel(q.p, 'spoke-down', [-.02, -.17, -.008, .02, 0, .008], .004, LINER, q.opts());
  cyl(q.p, 'hub', 'z', [0, 0, 0], .055, .035, 10, TRIM, q.opts());
}

export const WHEEL_R = .39;
/** A road wheel round the origin, its outside towards s; flat when broken. `r`: radius, `w`: half width. */
export function wheel(q, s, { r: size = WHEEL_R, w = .125 } = {}) {
  const n = 18, k0 = size / WHEEL_R, tau = Math.PI * 2;
  const ring = (r, x) => Array.from({ length: n }, (_, i) => {
    const a = ((i + .5) * tau) / n, v = V(s * x, Math.cos(a) * r, Math.sin(a) * r);
    if (q.broken && v.y < -.29 * k0) { v.x += Math.sign(v.x) * (-.29 * k0 - v.y) * .45; v.y = -.29 * k0; }
    return v;
  });
  const loops = [ring(.27 * k0, -w), ring(.37 * k0, -w), ring(size, -w * .72), ring(size, w * .72), ring(.37 * k0, w), ring(.27 * k0, w)];
  const quads = (a, b) => a.map((v, i) => [v, b[i], b[(i + 1) % n], a[(i + 1) % n]]);
  for (let k = 1; k < loops.length; k++) for (const f of quads(loops[k - 1], loops[k])) {
    const m = f.reduce((t, v) => t.add(v), V(0, 0, 0)).multiplyScalar(.25);
    const o = k === 1 ? V(-s, 0, 0) : k === 5 ? V(s, 0, 0) : V(k === 2 ? -s * .15 : k === 4 ? s * .15 : 0, m.y, m.z);
    add(q.p, 'tyre', [face(f, o)], RUBBER, q.opts());
  }
  // Rim: a dish, five double spokes and a hub.
  const cylOpts = q.opts(METAL);
  const lip = ring(.275 * k0, w * .9), well = ring(.235 * k0, w * .25);
  if (q.broken) for (const v of [...lip, ...well]) if (v.y < -.27 * k0) v.y = -.27 * k0;
  for (const f of quads(lip, well)) { const m = f[0].clone().add(f[2]).multiplyScalar(.5); add(q.p, 'rim-dish', [face(f, V(s * .5, -m.y, -m.z))], CHROME, cylOpts); }
  cyl(q.p, 'rim-back', 'x', [s * w * .1, 0, 0], .25 * k0, .03, n, flat(0x3a3c40), cylOpts);
  for (let k = 0; k < 5; k++) {
    const a = (k * tau) / 5, dir = V(0, Math.cos(a), Math.sin(a)), t = V(0, -Math.sin(a), Math.cos(a));
    const pts = [];
    for (const [r, h, x] of [[.05 * k0, .05 * k0, .8], [.262 * k0, .038 * k0, .72]]) for (const y of [-1, 1]) for (const e of [0, 1]) pts.push(dir.clone().multiplyScalar(r).addScaledVector(t, y * h).add(V(s * w * (x - e * .3), 0, 0)));
    hull(q.p, 'spoke', pts, STEEL, cylOpts);
  }
  cyl(q.p, 'hub', 'x', [s * w * .62, 0, 0], .062 * k0, .06, 10, CHROME, cylOpts);
}

// --- openings: glass, panels, bars and curtains, on any four- or five-cornered window -----------

/** A strip of `width` along points, standing `off` proud of the surface. */
export function strap(q, name, points, out, across, width = .06, { off = .02, paint = STEEL } = {}) {
  const n = out.clone().normalize(), w = across.clone().normalize().multiplyScalar(width / 2);
  q.sheet(name, points.map((v) => [v.clone().sub(w).addScaledVector(n, off), v.clone().add(w).addScaledVector(n, off)]), out, paint, { back: RAIL, thick: off + .008, metal: true });
}
/** Rivets on a strap. */
export function rivets(q, points, out, off = .03) {
  const n = out.clone().normalize();
  for (const v of points) {
    const c = q.dent(q.warp(v.clone()), n).addScaledVector(n, off).toArray();
    q.box('rivet', [...c.map((k) => k - .011), ...c.map((k) => k + .011)], .004, TRIM);
  }
}

/** A window: corners [bottom near, top near…, top far, bottom far]; `quad` its four outer corners. */
export const quadOf = (c) => [c[0], c[c.length - 1], c[c.length - 2], c[c.length === 5 ? 2 : 1]];
export const onQuad = ([a, b, c, d], u, v) => a.clone().lerp(b, u).lerp(d.clone().lerp(c, u), v);

/** A solid panel where the glass would be. */
export function blank(q, corners, out) { q.skin('panel', corners.length > 4 ? fan(corners) : [corners], out, COAT, { thick: .03 }); }
/** Steel bars before the glass. */
export function bars(q, corners, out) {
  const c = quadOf(corners), across = c[1].clone().sub(c[0]), n = Math.max(2, Math.round(across.length() / .17));
  for (let i = 1; i < n; i++) strap(q, 'bar', [onQuad(c, i / n, .01), onQuad(c, i / n, .99)], out, across, .022, { off: .03, paint: RAIL });
  strap(q, 'bar-across', [onQuad(c, .01, .5), onQuad(c, .99, .5)], out, c[3].clone().sub(c[0]), .026, { off: .034, paint: RAIL });
}
/** A curtain behind the glass: drawn across it, or gathered at its side. */
export function curtain(q, corners, out, open) {
  const c = quadOf(corners), n = out.clone().normalize(), k = open ? 6 : 12, w = open ? .17 : 1;
  const row = (v) => Array.from({ length: k + 1 }, (_, i) => onQuad(c, (i / k) * w + (open ? .01 : 0), v).addScaledVector(n, -.055 - (i % 2 ? (open ? .045 : .028) : 0)));
  q.sheet('curtain', [row(.0), row(.5), row(.97)], out, CLOTH, { back: CLOTH, thick: .004 });
  q.sheet('curtain-rod', [[0, .97], [0, 1.0]].map(([, v]) => [onQuad(c, 0, v), onQuad(c, 1, v)].map((p) => p.addScaledVector(n, -.06))), out, TRIM, { thick: .012, back: TRIM });
}

// --- which CDDA parts a place can take ----------------------------------------------------------

export const GLAZED = ['windshield', 'reinforced_windshield'];
export const LOW = ['halfboard', 'hdhalfboard', 'xlhalfboard', 'woodhalfboard'];
export const FULL = ['board', 'hdboard', 'woodboard', 'clothboard', 'stowboard', 'hdstowboard'];
export const DOORS_GLASS = ['door', 'hddoor', 'door_wood', 'hatch', 'hdhatch'];
export const DOORS_BLANK = ['door_opaque', 'hddoor_opaque', 'door_wood_opaque', 'door_internal', 'door_shutter', 'door_sliding', 'hatch_opaque', 'hdhatch_opaque', 'cloth_flap_door', 'cloth_curtain_door'];
export const DOORS = [...DOORS_GLASS, ...DOORS_BLANK];
export const LIDS = ['trunk_sedan', 'trunk', 'door_trunk', 'hddoor_trunk', 'hatchback_trunk'];
export const HEAVY = ['hdhalfboard', 'xlhalfboard', 'hdboard', 'hdstowboard', 'hddoor', 'hddoor_opaque', 'hdhatch', 'hdhatch_opaque', 'hddoor_trunk', 'hdroof'];
export const BARRED = ['reinforced_windshield', 'hddoor', 'hdhatch'];
export const FRAMES = ['frame', 'hdframe', 'xlframe', 'frame_wood', 'frame_wood_light', 'improvised_frame', 'folding_frame', 'foldxlframe'];
export const ROAD_WHEELS = ['wheel', 'wheel_wide', 'wheel_armor', 'wheel_slick', 'wheel_wide_or'];
export const SEATS = ['seat', 'seat_leather', 'reclining_seat', 'reclining_seat_leather', 'seat_back', 'seat_back_leather'];
export const ENGINES = ['engine_inline4', 'engine_v6', 'engine_v8', 'engine_v12', 'engine_vtwin', 'engine_1cyl*', 'engine_electric*', 'diesel_engine*'];

/** Paint of parts that are not the car's sheet metal (the renderer tints with it instead). */
export const FINISHES = { wood: 0x9a7146, cloth: 0xa89f86 };
export const FINISH = {
  wood: ['woodhalfboard', 'woodboard', 'door_wood', 'door_wood_opaque', 'roof_wood'],
  cloth: ['clothboard', 'cloth_flap_door', 'cloth_curtain_door', 'roof_cloth'],
};

/** Looks that do not differ when broken. */
export const ANY = { states: ['any'] };

/**
 * Starts a kit: the node `kit` with what a program must know (`extras`), and the two ways to add to
 * it. `slot(name, mx, my, { at, swing })` makes a place of the vehicle and returns
 * `look(name, parts, draw(q, node), { states, open })`; `opening(look, corners, out, glazed, blanks)`
 * gives a slot everything that can fill a window. `warp`: see Piece.
 */
export function kitOf(p, extras = {}, warp = undefined) {
  const kit = p.group('kit');
  kit.userData = {
    kit: 1, finishes: FINISHES, finish: Object.fromEntries(Object.entries(FINISH).flatMap(([name, ids]) => ids.map((id) => [id, name]))),
    slide: ['door_sliding', 'door_shutter'], ...extras,
  };
  const looks = (g, name, at, seed) => (look, parts, draw, { states = ['ok', 'broken'], open } = {}) => {
    for (const state of states) {
      const node = p.group([look, state === 'ok' || state === 'any' ? '' : state, open === undefined ? '' : open ? 'open' : 'closed'].filter(Boolean).join('-'), { parent: g });
      node.userData = { parts, state, ...(open === undefined ? {} : { open }) };
      draw(new Piece(p, node, at, state === 'broken', seed, warp), node);
    }
  };
  const slot = (name, mx, my, { at = [0, 0, 0], swing } = {}) => {
    const g = p.group(`${name}@${mx},${my}`, { at });
    g.userData = { slot: name, mount: [mx, my], ...(swing && { swing }) };
    return looks(g, name, at, `${name}${mx},${my}`);
  };
  /** A slot of the parts library: no mount; `place` says how a program puts it on one. */
  const shelf = (name, place, { at = [0, 0, 0], swing, ...more } = {}) => {
    const g = p.group(`${name}@${place}`, { at });
    g.userData = { slot: name, place, ...(swing && { swing }), ...more };
    return looks(g, name, at, name);
  };
  const opening = (look, corners, out, glazed, blanks) => {
    look('glass', glazed, (q) => q.pane('glass', corners, out));
    look('panel', blanks, (q) => blank(q, corners, out));
    look('bars', BARRED.filter((id) => glazed.includes(id)), (q) => bars(q, corners, out), ANY);
    for (const open of [true, false]) look('curtain', ['v_curtain'], (q) => curtain(q, corners, out, open), { ...ANY, open });
  };
  return { slot, shelf, opening };
}

/** Paints without a picture of their own: all their facets show places of one swatch. */
const SWATCHES = new Map([[CLOTH, .8], [COAT, 1.5], [WRECKED, 2.2], [LINER, 1], [CARPET, 1], [STEEL, .8], [RAIL, .8], [RUBBER, .8], [TRIM, .1], [CHROME, .1], [GLASS, .1], [LAMP, .1], [RED, .1], [AMBER, .1]]);
export function shareSwatches(p) {
  const masters = new Map(), r = rng('kit-swatch');
  for (const b of p.blocks) {
    const size = SWATCHES.get(b.paint);
    if (!size || !b.faces) continue;
    let m = masters.get(b.paint);
    const first = !m;
    if (first) {
      // The swatch's own facet: a speck inside the first block (every rectangle needs one).
      const c = b.faces[0].p[0];
      masters.set(b.paint, m = { p: [c.clone(), c.clone().add(V(.0005, 0, 0)), c.clone().add(V(0, 0, .0005))], side: 'swatch', wm: size, hm: size });
    }
    for (const f of b.faces) {
      const w = Math.min(1, f.wm / size), h = Math.min(1, f.hm / size), u = r() * (1 - w), v = r() * (1 - h);
      f.of = m;
      f.uv = [[u, v + h], [u + w, v + h], [u + w, v], [u, v]];
    }
    if (first) b.faces.push(m);
  }
}
