// The drawing board for the guns. Every gun is drawn from its real side view, in millimetres:
// z runs from the muzzle (0) to the butt (the gun's length L), y up from the bore line, x to the
// gun's right. Three solids make every part:
//
//   side()  a side outline [[z, y, cut?], …] cut from a plate `w` thick, edges chamfered, with
//           holes (trigger guards, carry handles, skeleton stocks); `cut` rounds a corner;
//   loft()  a body swept along z through sections [z, top, bottom, width, chamfer?] (stocks, shells);
//   drop()  a body swept downward through sections [y, front z, back z, width] (grips);
//   bar()   a round bar along z (barrels, tubes, scopes), rod() one between two points.
//
// The two flat sides of a part carry one picture each, painted in the gun's own coordinates, so
// marks (ejection port, pins, serrations, panel lines) are placed in the same millimetres as the
// outline. Edges get one flat, lighter tone. finish() lays the gun on its left side on the ground
// and leaves an empty node, `grip_point`, where the firing hand holds it (read by grips.mjs).
import { Group, ShapeUtils, Vector2 } from 'three';
import { add, V } from './lowpoly.js';
import { css, rng, shade } from './paint.js';

export { shade };

// --- materials ----------------------------------------------------------------------------------

const mat = (kind, edge) => (hex) => ({ hex, kind, edge });
export const steel = mat('steel', 1.24), poly = mat('poly', 1.16), wood = mat('wood', 1.1), flat = mat('flat', 1);
/** Case-hardened steel: mottled blues and straws. */
export const cased = () => ({ hex: 0x7c7a74, kind: 'cased', edge: 1.15 });
export const glow = (hex) => ({ hex, kind: 'glow', edge: 1 });
/** The shared palette. Black guns are several greys, so their parts read apart. */
export const M = {
  black: steel(0x34373c), dark: steel(0x282a2e), blued: steel(0x363d48), park: steel(0x4b4f4d), gray: steel(0x5a5f65),
  bare: steel(0x838a90), stainless: steel(0x9da4aa), nickel: steel(0xb4b9bd), brass: steel(0xb8923e), pipe: steel(0x8a9091), alu: steel(0xa3abb0),
  poly: poly(0x33363a), polyDark: poly(0x25272a), polyLight: poly(0x474b50), fde: poly(0xab9268), fdeDark: poly(0x8d7752), od: poly(0x565c44), odDark: poly(0x434835), white: poly(0xd3d6d7),
  walnut: wood(0x6d4327), wood: wood(0x8a5a32), birch: wood(0xa9743f), red: wood(0x7c3a1e), laminate: wood(0x7a5b41),
  rubber: flat(0x1c1d1f), hole: flat(0x0d0e0f), lens: flat(0x28527a), orange: flat(0xe2661c), copper: steel(0xb06a3c),
};
const isMetal = (m) => m.kind === 'steel' || m.kind === 'cased';

// --- the sheet ------------------------------------------------------------------------------------

/** Start a gun of the recipe `s` ({ id, L (m) }). */
export function gun(p, s) {
  return { p, id: s.id, L: s.L * 1000, parts: [], min: V(1e9, 1e9, 1e9), max: V(-1e9, -1e9, -1e9), hold: null };
}
const mm = (x, y, z) => V(x / 1000, y / 1000, z / 1000);

/** Wind a facet (and its uv) so that it faces `out`. */
function facing(points, uv, out) {
  const n = points[1].clone().sub(points[0]).cross(points[2].clone().sub(points[0]));
  return n.dot(out) < 0 ? [[...points].reverse(), uv && [...uv].reverse()] : [points, uv];
}
const DOT = .0001; // a plain facet: the smallest rectangle bake() gives (2 px)

function push(c, name, faces, m, paint) {
  add(c.p, name, faces, paint, { metal: isMetal(m), glow: m.kind === 'glow', glass: m.kind === 'glass' });
  for (const f of faces) for (const q of f.p) { c.min.min(q); c.max.max(q); }
  c.parts.push(faces);
}

/** The painter of a part: its two side pictures ('R', 'L') and the flat tones of the other facets. */
function painter(c, name, m, box, contours, marks) {
  const [z0, y0, z1, y1] = box;
  return (ctx, x, y, w, h, tone) => {
    if (tone !== 'R' && tone !== 'L') {
      const k = tone === 'edge' ? m.edge : tone === 'under' ? .8 : 1;
      ctx.fillStyle = css(shade(m.hex, k));
      ctx.fillRect(x, y, w, h);
      return;
    }
    const right = tone === 'R', sx = w / (z1 - z0), sy = h / (y1 - y0);
    const X = (z) => x + (right ? z1 - z : z - z0) * sx, Y = (v) => y + (y1 - v) * sy;
    const pic = { ctx, right, X, Y, sx, sy, hex: m.hex, box };
    ctx.fillStyle = css(m.hex);
    ctx.fillRect(x, y, w, h);
    const r = rng(`${c.id}${name}`);
    if (m.kind === 'wood') {
      // Long figure along the stock: a few broad bands, then fine lines that wander together.
      const n = Math.max(3, Math.round((y1 - y0) / 4.5)), slope = (r() - .5) * .12;
      const wave = [r() * 6, r() * 6, 60 + r() * 60];
      for (let i = -3; i < n + 3; i++) {
        const v0 = y0 + ((i + r() * .7) / n) * (y1 - y0), dark = r() < .7;
        ctx.strokeStyle = css(shade(m.hex, dark ? .8 + r() * .1 : 1.1));
        ctx.lineWidth = Math.max(1, (r() < .25 ? 2.4 : .9) * sy);
        ctx.beginPath();
        for (let t = 0; t <= 12; t++) {
          const z = z0 + (t / 12) * (z1 - z0);
          const v = v0 + (z - z0) * slope + Math.sin(z / wave[2] + wave[0]) * 2.2 + Math.sin(z / 31 + wave[1]) * .7;
          if (t) ctx.lineTo(X(z), Y(v)); else ctx.moveTo(X(z), Y(v));
        }
        ctx.stroke();
      }
    } else if (m.kind === 'cased') {
      for (let i = 0; i < (w * h) / 40; i++) {
        ctx.fillStyle = css([0x4e6690, 0xa88f58, 0x7e6146, 0x8f98a4, 0x3c4a62][Math.floor(r() * 5)]);
        ctx.globalAlpha = .5;
        ctx.beginPath(); ctx.ellipse(x + r() * w, y + r() * h, 1 + r() * 4, 1 + r() * 2, r() * 3, 0, 7); ctx.fill();
      }
      ctx.globalAlpha = 1;
    } else if (m.kind !== 'flat' && m.kind !== 'glow') {
      const g = ctx.createLinearGradient(x, y, x, y + h);
      g.addColorStop(0, css(shade(m.hex, 1.1))); g.addColorStop(.45, css(m.hex)); g.addColorStop(1, css(shade(m.hex, .84)));
      ctx.fillStyle = g;
      ctx.fillRect(x, y, w, h);
    }
    // A soft dark line inside the contour: each part keeps its own outline.
    if (m.kind !== 'flat' && m.kind !== 'glow') {
      ctx.strokeStyle = css(shade(m.hex, .74));
      ctx.lineWidth = Math.max(1.6, 1.6 * sx);
      for (const pts of contours) {
        ctx.beginPath();
        pts.forEach(([z, v], i) => (i ? ctx.lineTo(X(z), Y(v)) : ctx.moveTo(X(z), Y(v))));
        ctx.closePath(); ctx.stroke();
      }
    }
    for (const mark of marks) mark(pic);
  };
}

/** The two master rectangles of a part's side pictures, and the uv of a point on them. */
function pictures(box) {
  const [z0, y0, z1, y1] = box, wm = (z1 - z0) / 1000, hm = (y1 - y0) / 1000;
  const sheet = (tone) => ({ side: tone, wm, hm, p: null, uv: null });
  return { R: sheet('R'), L: sheet('L'), uv: (right, z, y) => [(right ? z1 - z : z - z0) / (z1 - z0), (y1 - y) / (y1 - y0)] };
}
/** Hand the picture facets over: the first one of each side owns the rectangle, the rest refer to it. */
function onto(sheet, list, faces) {
  if (!list.length) return;
  Object.assign(sheet, { p: list[0].p, uv: list[0].uv });
  faces.push(sheet, ...list.slice(1).map((f) => ({ ...f, side: sheet.side, of: sheet })));
}

// --- outlines ---------------------------------------------------------------------------------------

/** Cut each corner [z, y, cut] back by `cut` mm and round it. */
export function rounded(pts) {
  const out = [];
  pts.forEach(([z, y, cut = 0], i) => {
    if (!cut) { out.push([z, y]); return; }
    const toward = ([a, b]) => { const d = Math.hypot(a - z, b - y), k = Math.min(cut, d * .48) / d; return [z + (a - z) * k, y + (b - y) * k]; };
    const a = toward(pts.at(i - 1)), b = toward(pts[(i + 1) % pts.length]);
    for (const t of cut > 14 ? [0, .25, .5, .75, 1] : cut > 4 ? [0, .33, .67, 1] : [0, 1]) {
      const u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * z + t * t * b[0], u * u * a[1] + 2 * u * t * y + t * t * b[1]]);
    }
  });
  return out.filter(([z, y], i) => { const [a, b] = out.at(i - 1); return Math.hypot(a - z, b - y) > .05; });
}
export const area = (pts) => pts.reduce((s, [z, y], i) => { const [a, b] = pts[(i + 1) % pts.length]; return s + z * b - a * y; }, 0) / 2;
/** Whether a point lies in a contour. */
export function inside([z, y], pts) {
  let hit = false;
  pts.forEach(([a, b], i) => { const [d, e] = pts.at(i - 1); if ((b > y) !== (e > y) && z < ((d - a) * (y - b)) / (e - b) + a) hit = !hit; });
  return hit;
}
/** Move a counter-clockwise contour inward by d (a negative d moves it outward). */
export function inset(pts, d) {
  return pts.map(([z, y], i) => {
    const [az, ay] = pts.at(i - 1), [bz, by] = pts[(i + 1) % pts.length];
    const la = Math.hypot(z - az, y - ay), lb = Math.hypot(bz - z, by - y);
    const n0 = [-(y - ay) / la, (z - az) / la], n1 = [-(by - y) / lb, (bz - z) / lb];
    const m = [n0[0] + n1[0], n0[1] + n1[1]], l = Math.hypot(...m) || 1, k = Math.min(1.6, 1 / Math.max(.3, (m[0] * n0[0] + m[1] * n0[1]) / l)) * d / l;
    return [z + m[0] * k, y + m[1] * k];
  });
}

/**
 * A plate `w` mm thick cut to a side outline [[z, y, cut?], …]. opts: x (its middle), holes
 * (outlines), marks (painters), bev (the chamfer; 0 for none).
 */
export function side(c, name, w, m, outline, { x = 0, holes = [], marks = [], bev } = {}) {
  const loops = [outline, ...holes].map((pts, i) => {
    const ring = rounded(pts);
    return (area(ring) > 0) === (i === 0) ? ring : ring.reverse(); // the solid is always on the left
  });
  // Around holes the chamfer may not exceed the smallest corner cut, or the inset outline would cross itself.
  const cuts0 = holes.length ? outline.map((q) => q[2]).filter(Boolean) : [];
  const b = Math.min(bev ?? Math.min(1.8, w * .16), ...cuts0);
  // A hole's chamfer spreads outward on the face: narrow it where it would run off the plate.
  const caps = b ? [inset(loops[0], b)] : loops;
  if (b) for (const ring of loops.slice(1)) {
    const cap = [1, .7, .45, .2, 0].map((k) => inset(ring, b * k)).find((q) => q.every((at) => inside(at, caps[0])));
    if (!cap) console.warn(`${c.id}: a hole of ${name} runs off its plate`);
    caps.push(cap ?? ring);
  }
  const zs = loops[0].map((q) => q[0]), ys = loops[0].map((q) => q[1]);
  const box = [Math.min(...zs), Math.min(...ys), Math.max(...zs), Math.max(...ys)];
  const pic = pictures(box), faces = [], shown = { R: [], L: [] };
  const flatPts = caps.flat(), vec = (ring) => ring.map(([z, y]) => new Vector2(z, y));
  const triangles = ShapeUtils.triangulateShape(vec(caps[0]), caps.slice(1).map(vec));
  for (const [tone, s] of [['R', 1], ['L', -1]]) {
    for (const t of triangles) {
      const q = t.map((i) => flatPts[i]);
      const [p, uv] = facing(q.map(([z, y]) => mm(x + (s * w) / 2, y, z)), q.map(([z, y]) => pic.uv(s > 0, z, y)), V(s, 0, 0));
      if (p[1].clone().sub(p[0]).cross(p[2].clone().sub(p[0])).lengthSq() < 1e-16) continue;
      shown[tone].push({ p, uv });
    }
    onto(pic[tone], shown[tone], faces);
  }
  loops.forEach((ring, k) => ring.forEach(([z, y], i) => {
    const j = (i + 1) % ring.length, [z1, y1] = ring[j], cap = caps[k];
    const out = [y1 - y, -(z1 - z)], tone = out[1] < -Math.abs(out[0]) ? 'under' : 'plain';
    const h = w / 2 - b;
    faces.push({ p: facing([mm(x - h, y, z), mm(x - h, y1, z1), mm(x + h, y1, z1), mm(x + h, y, z)], null, V(0, out[1], out[0]))[0], side: tone, wm: DOT, hm: DOT });
    if (b) {
      for (const s of [1, -1]) {
        const q = [mm(x + s * h, y, z), mm(x + s * h, y1, z1), mm(x + (s * w) / 2, cap[j][1], cap[j][0]), mm(x + (s * w) / 2, cap[i][1], cap[i][0])];
        faces.push({ p: facing(q, null, V(s * .01, out[1], out[0]).add(V(s * Math.hypot(...out), 0, 0)))[0], side: tone === 'under' ? 'under' : 'edge', wm: DOT, hm: DOT });
      }
    }
  }));
  push(c, name, faces, m, painter(c, name, m, box, loops, marks));
}

/** Sweep closed rings (all with as many points) into a skin with two ends. */
function skin(c, name, rings, m, marks) {
  const all = rings.flat(), zs = all.map((q) => q.z * 1000), ys = all.map((q) => q.y * 1000);
  const box = [Math.min(...zs), Math.min(...ys), Math.max(...zs), Math.max(...ys)];
  const pic = pictures(box), faces = [], shown = { R: [], L: [] };
  const mid = (ring) => ring.reduce((s, q) => s.add(q), V(0, 0, 0)).multiplyScalar(1 / ring.length);
  const mids = rings.map(mid), n = rings[0].length;
  const put = (q, out) => {
    const nrm = q[1].clone().sub(q[0]).cross(q[2].clone().sub(q[0]));
    if (nrm.lengthSq() < 1e-18) return;
    nrm.normalize(); if (nrm.dot(out) < 0) nrm.negate();
    if (Math.abs(nrm.x) > .33) {
      const right = nrm.x > 0, [p, uv] = facing(q, q.map((v) => pic.uv(right, v.z * 1000, v.y * 1000)), out);
      shown[right ? 'R' : 'L'].push({ p, uv });
    } else faces.push({ p: facing(q, null, out)[0], side: nrm.y < -.5 ? 'under' : nrm.y > .5 ? 'edge' : 'plain', wm: DOT, hm: DOT });
  };
  for (let i = 1; i < rings.length; i++) for (let j = 0; j < n; j++) {
    const k = (j + 1) % n, A = rings[i - 1], B = rings[i];
    const out = A[j].clone().add(A[k]).add(B[j]).add(B[k]).multiplyScalar(.25).sub(mids[i - 1].clone().add(mids[i]).multiplyScalar(.5));
    put([A[j], A[k], B[k]], out); put([A[j], B[k], B[j]], out);
  }
  for (const [e, o] of [[0, 1], [rings.length - 1, rings.length - 2]]) {
    const out = mids[e].clone().sub(mids[o]);
    for (let j = 1; j < n - 1; j++) faces.push({ p: facing([rings[e][0], rings[e][j], rings[e][j + 1]], null, out)[0], side: 'plain', wm: DOT, hm: DOT });
  }
  onto(pic.R, shown.R, faces); onto(pic.L, shown.L, faces);
  push(c, name, faces, m, painter(c, name, m, box, [], marks));
}
/** The corners of a w × h rectangle about (0, 0), each cut by k of the shorter half. */
function octagon(w, h, k) {
  const a = w / 2, b = h / 2, d = Math.min(a, b) * k;
  return [[a, b - d], [a - d, b], [d - a, b], [-a, b - d], [-a, d - b], [d - a, -b], [a - d, -b], [a, d - b]];
}
/** A body swept along z through sections [z, top, bottom, width, chamfer = .4]. */
export function loft(c, name, m, secs, { x = 0, marks = [] } = {}) {
  skin(c, name, secs.map(([z, t, b, w, k = .4]) => octagon(w, t - b, k).map(([u, v]) => mm(x + u, (t + b) / 2 + v, z))), m, marks);
}
/** A body swept downward through sections [y, front z, back z, width, chamfer = .5]. */
export function drop(c, name, m, secs, { x = 0, marks = [] } = {}) {
  skin(c, name, secs.map(([y, f, b, w, k = .5]) => octagon(b - f, w, k).map(([u, v]) => mm(x + v, y, (f + b) / 2 + u))), m, marks);
}

/**
 * A round bar along z at height y, radius r (r1 at its far end). opts: x, n (sides), r1, ribs
 * (a dark ring every `ribs` mm), open (a dark bore of that radius at the muzzle end).
 */
export function bar(c, name, m, y, z0, z1, r, { x = 0, n = 10, r1 = r, ribs = 0, open = 0, turn = Math.PI / n } = {}) {
  const at = (z, rr, k) => { const a = turn + (k * 2 * Math.PI) / n; return mm(x + Math.cos(a) * rr, y + Math.sin(a) * rr, z); };
  const faces = [];
  const sheet = ribs ? { side: 'ribs', wm: (z1 - z0) / 1000, hm: .004 } : null;
  for (let k = 0; k < n; k++) {
    const a = turn + ((k + .5) * 2 * Math.PI) / n, out = V(Math.cos(a), Math.sin(a), 0);
    const [p, uv] = facing([at(z0, r, k), at(z1, r1, k), at(z1, r1, k + 1), at(z0, r, k + 1)], [[0, 1], [1, 1], [1, 0], [0, 0]], out);
    if (!sheet) faces.push({ p, side: 'plain', wm: DOT, hm: DOT });
    else if (!sheet.p) { Object.assign(sheet, { p, uv }); faces.push(sheet); } else faces.push({ p, uv, side: 'ribs', of: sheet });
  }
  for (const [z, rr, s] of [[z0, r, -1], [z1, r1, 1]]) {
    for (let k = 1; k < n - 1; k++) faces.push({ p: facing([at(z, rr, 0), at(z, rr, k), at(z, rr, k + 1)], null, V(0, 0, s))[0], side: 'plain', wm: DOT, hm: DOT });
  }
  push(c, name, faces, m, (ctx, x0, y0, w, h, tone) => {
    ctx.fillStyle = css(m.hex); ctx.fillRect(x0, y0, w, h);
    if (tone !== 'ribs') return;
    const s = w / (z1 - z0);
    ctx.fillStyle = css(shade(m.hex, .45));
    for (let z = ribs * .6; z < z1 - z0; z += ribs) ctx.fillRect(x0 + Math.round(z * s), y0, Math.max(1, Math.round(ribs * .4 * s)), h);
  });
  if (open) bar(c, 'bore', M.hole, y, z0 - .3, z0 + 1, open, { x, n });
}
/** A bar between two points [x, y, z]. */
export function rod(c, name, m, a, b, r, { n = 6, r1 = r } = {}) {
  const A = mm(...a), B = mm(...b), axis = B.clone().sub(A).normalize();
  const u = (Math.abs(axis.y) < .9 ? V(0, 1, 0) : V(1, 0, 0)).cross(axis).normalize(), v = axis.clone().cross(u);
  const ring = (o, rr) => Array.from({ length: n }, (_, k) => { const t = ((k + .5) * 2 * Math.PI) / n; return o.clone().addScaledVector(u, (Math.cos(t) * rr) / 1000).addScaledVector(v, (Math.sin(t) * rr) / 1000); });
  const P = ring(A, r), Q = ring(B, r1), faces = [];
  const plain = (q, out) => faces.push({ p: facing(q, null, out)[0], side: 'plain', wm: DOT, hm: DOT });
  for (let k = 0; k < n; k++) { const j = (k + 1) % n; plain([P[k], P[j], Q[j], Q[k]], P[k].clone().add(P[j]).multiplyScalar(.5).sub(A)); }
  for (let k = 1; k < n - 1; k++) { plain([P[0], P[k], P[k + 1]], axis.clone().negate()); plain([Q[0], Q[k], Q[k + 1]], axis); }
  push(c, name, faces, m, (ctx, x, y, w, h) => { ctx.fillStyle = css(m.hex); ctx.fillRect(x, y, w, h); });
}
/** A round pin or wheel across the gun at (z, y): radius r, from x0 to x1. */
export const disc = (c, name, m, z, y, r, x0, x1, n = 10) => rod(c, name, m, [x0, y, z], [x1, y, z], r, { n });
/** A plain box [z0, y0, z1, y1] of width w about x. */
export const block = (c, name, w, m, z0, y0, z1, y1, opts) => side(c, name, w, m, [[z0, y0], [z1, y0], [z1, y1], [z0, y1]], opts);

/** Where the firing hand holds the gun (z, y). */
export const hold = (c, z, y) => { c.hold = [z, y]; };

/**
 * Lay the gun down: on its left side, the muzzle toward −z, centred on the origin. `upright`
 * leaves it standing (guns on a tripod).
 */
export function finish(c, { upright = false } = {}) {
  const { min, max } = c, cz = (min.z + max.z) / 2, cy = (min.y + max.y) / 2, cx = (min.x + max.x) / 2;
  const lay = (q) => (upright ? q.set(q.x - cx, q.y - min.y, q.z - cz) : q.set(cy - q.y, q.x - min.x, q.z - cz));
  const seen = new Set();
  for (const faces of c.parts) for (const f of faces) for (const q of f.p) if (!seen.has(q)) { seen.add(q); lay(q); }
  if (c.hold) {
    const g = new Group();
    g.name = 'grip_point';
    g.position.copy(lay(mm(0, c.hold[1], c.hold[0])));
    c.p.root.add(g);
  }
}

// --- marks (painted on the sides) ---------------------------------------------------------------------

const tone = (pic, m, k) => css(typeof m === 'number' && m > 8 ? m : shade(pic.hex, m ?? k));
/** Only on the right side (ejection port, bolt) or only on the left (selector, slide stop). */
export const onR = (...marks) => (pic) => { if (pic.right) for (const m of marks) m(pic); };
export const onL = (...marks) => (pic) => { if (!pic.right) for (const m of marks) m(pic); };
/** A line through [z, y] points; m a tone factor or a colour. */
export const line = (pts, m = .55, w = 1) => (pic) => {
  const { ctx, X, Y, sx } = pic;
  ctx.strokeStyle = tone(pic, m); ctx.lineWidth = Math.max(1, w * sx);
  ctx.beginPath(); pts.forEach(([z, y], i) => (i ? ctx.lineTo(X(z), Y(y)) : ctx.moveTo(X(z), Y(y)))); ctx.stroke();
};
/** A filled polygon. */
export const patch = (pts, m = .5) => (pic) => {
  const { ctx, X, Y } = pic;
  ctx.fillStyle = tone(pic, m);
  ctx.beginPath(); pts.forEach(([z, y], i) => (i ? ctx.lineTo(X(z), Y(y)) : ctx.moveTo(X(z), Y(y)))); ctx.closePath(); ctx.fill();
};
export const rect = (z0, y0, z1, y1, m = .5) => patch([[z0, y0], [z1, y0], [z1, y1], [z0, y1]], m);
/** An opening: dark, with a lit lower lip. */
export const port = (z0, y0, z1, y1, m = 0x121315) => (pic) => { rect(z0, y0, z1, y1, m)(pic); line([[z0, y0], [z1, y0]], 1.5, 1.1)(pic); line([[z0, y1], [z1, y1]], .45, .8)(pic); };
/** A pin or screw head. */
export const pin = (z, y, r = 2.4, m = .5) => (pic) => {
  const { ctx, X, Y, sx } = pic;
  ctx.fillStyle = tone(pic, m); ctx.beginPath(); ctx.arc(X(z), Y(y), Math.max(1.2, r * sx), 0, 7); ctx.fill();
  ctx.fillStyle = css(shade(pic.hex, 1.35)); ctx.beginPath(); ctx.arc(X(z), Y(y) - r * sx * .15, Math.max(.6, r * sx * .5), 0, 7); ctx.fill();
};
/** n upright cuts between z0 and z1 (serrations, vents), leaning by `lean` mm. */
export const cuts = (z0, y0, z1, y1, n, { m = .5, lean = 0, fill = .5 } = {}) => (pic) => {
  const s = (z1 - z0) / n;
  for (let i = 0; i < n; i++) { const z = z0 + (i + (1 - fill) / 2) * s; patch([[z, y0], [z + s * fill, y0], [z + s * fill + lean, y1], [z + lean, y1]], m)(pic); }
};
/** n level cuts (grooves along z). */
export const grooves = (z0, y0, z1, y1, n, m = .62) => (pic) => { for (let i = 0; i < n; i++) { const y = y0 + ((i + .5) / n) * (y1 - y0); line([[z0, y], [z1, y]], m, 1)(pic); } };
/** Checkering: crossed fine lines inside a polygon. */
export const checker = (pts, step = 3.2, m = .68) => (pic) => {
  const { ctx, X, Y, sx } = pic, zs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]);
  const [a, b, d, e] = [Math.min(...zs), Math.min(...ys), Math.max(...zs), Math.max(...ys)], h = e - b;
  ctx.save();
  ctx.beginPath(); pts.forEach(([z, y], i) => (i ? ctx.lineTo(X(z), Y(y)) : ctx.moveTo(X(z), Y(y)))); ctx.closePath(); ctx.clip();
  ctx.strokeStyle = tone(pic, m); ctx.lineWidth = Math.max(1, sx * .8);
  ctx.beginPath();
  for (let z = a - h; z < d + h; z += step) { ctx.moveTo(X(z), Y(b)); ctx.lineTo(X(z + h), Y(e)); ctx.moveTo(X(z), Y(e)); ctx.lineTo(X(z + h), Y(b)); }
  ctx.stroke(); ctx.restore();
  line([...pts, pts[0]], .55, .9)(pic);
};
/** Lettering, `h` mm tall, centred on (z, y). */
export const text = (z, y, h, s, m = 1.6) => (pic) => {
  const { ctx, X, Y, sy } = pic;
  if (h * sy < 5) return;
  ctx.fillStyle = tone(pic, m); ctx.font = `bold ${Math.round(h * sy)}px monospace`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(s, X(z), Y(y));
};
