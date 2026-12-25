// Shared pieces of the monsters-human-*.js recipes: the recipe maker (names, description and source
// from monsters-human-data.js), slanted sticks for tentacles and stalks, growths scattered over any
// body, coats painted over finished blocks, arm poses solved from where the hands hold a weapon.
import * as THREE from 'three';

import { block } from './atlas.js';
import { BODIES, FX, GEAR, POSES, ground } from './humanoid.js';
import { HUMAN_DATA } from './monsters-human-data.js';
import { band, blobs, fill, rng, shade, veins, wounds } from './paint.js';
import { variant } from './recipes.js';

export const V = (x, y, z) => new THREE.Vector3(x, y, z);
const DATA = new Map(HUMAN_DATA.map(([id, en, zh_CN, ml, desc]) => [id, { names: { en, zh_CN }, ml, desc }]));
export const dataOf = (id) => DATA.get(id);

const made = new Map();
/** The recipe of `id`, starting from `base` (an id of recipes.js or of an earlier make(), or a recipe). */
export function make(id, base, o = {}) {
  const d = DATA.get(id);
  if (!d) throw new Error(`No data for ${id}`);
  const recipe = { ...variant(made.get(base) ?? base, { id, ...o }), grounded: true, names: d.names, desc: d.desc, bound: true, source: 'tools/cubeclysm/page/monsters-human.js' };
  made.set(id, recipe);
  return recipe;
}

/** A body type scaled by `k` as a whole (volume × k³), with single measures overridden by `o`. */
export function scaled(body, k, o = {}) {
  const b = { ...BODIES.standard, ...BODIES[body] };
  return { ...Object.fromEntries(Object.entries(b).map(([n, v]) => [n, v * k])), ...o };
}

/** Skin tones of the living. */
export const LIVE = { light: 0xf0cdb0, fair: 0xe4b892, medium: 0xc8946a, tan: 0xa8744e, brown: 0x80563a, dark: 0x5a3c2a };

// ── Painters ───────────────────────────────────────────────────────────────────────────────
/** One colour with darker and lighter specks. */
export const rough = (hex, key, n = 0.16, dark = 0.8, light = 1.16) => (ctx, x, y, w, h, side) => {
  const r = rng(`${key}|${side}|${w}`), s = Math.max(2, Math.round(Math.min(w, h) / 12));
  fill(ctx, x, y, w, h, hex);
  for (let i = 0; i < (w * h * n) / (s * s); i++) fill(ctx, x + Math.floor(r() * w / s) * s, y + Math.floor(r() * h / s) * s, s, s, shade(hex, r() < 0.6 ? dark : light));
};
/** Metal: a light edge, a dark edge, a few scratches; `stain` adds spots of that colour. */
export const steel = (hex, key = 's', stain = null) => (ctx, x, y, w, h, side) => {
  const r = rng(`${key}|${side}|${w}`);
  fill(ctx, x, y, w, h, hex);
  fill(ctx, x, y, w, Math.max(1, h * 0.1), shade(hex, 1.25)); fill(ctx, x, y + h * 0.9, w, h * 0.1, shade(hex, 0.72));
  for (let i = 0; i < 3; i++) fill(ctx, x + r() * w * 0.8, y + r() * h, Math.max(2, w * 0.2), 1, shade(hex, 0.7));
  if (stain !== null) blobs(ctx, x, y, w, h, stain, 2, Math.min(w, h) * 0.4, r);
};
/** Flesh: the skin with veins and festering spots. */
export const flesh = (skin, key, k = 1, sores = 1) => (ctx, x, y, w, h, side) => {
  const r = rng(`${key}|${side}|${w}`);
  fill(ctx, x, y, w, h, shade(skin, k));
  blobs(ctx, x, y, w, h, shade(skin, k * 0.85), 2, Math.min(w, h) * 0.22, r);
  veins(ctx, x, y, w, h, shade(skin, 0.6), 1, r);
  if (sores && r() < 0.5) wounds(ctx, x, y, w, h, sores, r);
};
/** Ringed flesh (tentacles, tubes): bands across the length. */
export const ringed = (hex, key, n = 4) => (ctx, x, y, w, h, side) => {
  fill(ctx, x, y, w, h, hex);
  for (let i = 0; i < n; i++) band(ctx, x, y, w, h, shade(hex, 0.74), (i + 0.4) / n, 0.22 / n);
  blobs(ctx, x, y, w, h, shade(hex, 1.2), 1, Math.min(w, h) * 0.2, rng(`${key}|${side}`));
};

// ── Shapes ─────────────────────────────────────────────────────────────────────────────────
const SIDES = ['front', 'right', 'back', 'left'];
/** A block that is not a box: its faces, and the box round them (for grounding and growths). */
export function facets(H, parent, name, faces, paint, opts) {
  const box = new THREE.Box3();
  for (const f of faces) for (const p of f.p) box.expandByPoint(p);
  const bl = { ...block(parent, name, box, paint, opts), faces, slanted: true };
  H.blocks.push(bl);
  return bl;
}
/** A square stick from a to b, r0 and r1 half as thick as it is at each end. */
export function stick(H, parent, name, a, b, r0, r1, paint, opts) {
  const d = b.clone().sub(a), len = d.length();
  d.normalize();
  const u = (Math.abs(d.y) > 0.95 ? V(1, 0, 0) : V(0, 1, 0)).cross(d).normalize(), v = d.clone().cross(u);
  const ring = (c, r) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([p, q]) => c.clone().addScaledVector(u, p * r).addScaledVector(v, q * r));
  const A = ring(a, r0), Bq = ring(b, r1), faces = [];
  for (let k = 0; k < 4; k++) { const l = (k + 1) % 4; faces.push({ side: SIDES[k], p: [A[k], A[l], Bq[l], Bq[k]], wm: 2 * Math.max(r0, r1), hm: len }); }
  faces.push({ side: 'bottom', p: [...A].reverse(), wm: 2 * r0, hm: 2 * r0 }, { side: 'top', p: Bq, wm: 2 * Math.max(r1, 0.002), hm: 2 * Math.max(r1, 0.002) });
  return facets(H, parent, name, faces, paint, opts);
}
/** Sticks along a line of points, thinning from r0 to r1, each a little longer so the bends close. */
export function chain(H, parent, name, points, r0, r1, paint, opts) {
  const n = points.length - 1, R = (i) => r0 + ((r1 - r0) * i) / n;
  for (let i = 0; i < n; i++) {
    const d = points[i + 1].clone().sub(points[i]).normalize();
    stick(H, parent, name, points[i].clone().addScaledVector(d, i ? -R(i) * 0.6 : 0), points[i + 1].clone().addScaledVector(d, i < n - 1 ? R(i + 1) * 0.6 : 0), R(i), R(i + 1), typeof paint === 'function' ? paint : paint[i % paint.length], opts);
  }
}
/** A flat sheet (3 or 4 corners) `t` thick, both faces painted as one picture. */
export function sheet(H, parent, name, q, t, paint, opts) {
  const n = q[1].clone().sub(q[0]).cross(q[2].clone().sub(q[0])).normalize().multiplyScalar(t / 2), d = q[3] ?? q[2];
  const wm = Math.max(q[0].distanceTo(q[1]), q[2].distanceTo(d), 0.01), hm = Math.max(q[1].distanceTo(q[2]), q[0].distanceTo(d), 0.01);
  const A = q.map((p) => p.clone().add(n)), D = q.map((p) => p.clone().sub(n)), faces = [{ side: 'back', p: A, wm, hm }, { side: 'front', p: [...D].reverse(), wm, hm }];
  for (let i = 0; i < q.length; i++) { const j = (i + 1) % q.length; faces.push({ side: 'edge', p: [D[i], D[j], A[j], A[i]], wm: Math.max(0.01, q[i].distanceTo(q[j])), hm: Math.max(0.005, t) }); }
  return facets(H, parent, name, faces, paint, opts);
}

// ── Working on a finished body ─────────────────────────────────────────────────────────────
/** Which way is up in the frame of a body part, for the poses that turn it. */
export function upOf(H, name) {
  const pose = H.recipe.pose ?? (H.recipe.body === 'crawler' ? 'crawl' : 'stand'), arm = /^(upper|fore|hand|biceps|humerus|muscle|shoulder|palm)/.test(name);
  if (pose === 'supine') return V(0, 0, -1);
  if (/^(crawl|creep|prowl|knuckle|scramble)$/.test(pose) && !arm && !/^head/.test(name)) return V(0, 0, 1);
  if ((pose === 'reach' || pose === 'crawl') && arm) return V(0, 0, -1);
  return V(0, 1, 0);
}
const NORMAL = { front: [0, 0, -1], back: [0, 0, 1], left: [-1, 0, 0], right: [1, 0, 0], top: [0, 1, 0], bottom: [0, -1, 0] };
/** A point on a face of a block's box (u, v: 0..1 across and up) and the way the face looks. */
export function onFace(bl, side, u, v) {
  const a = bl.box.min, b = bl.box.max, L = (p, q, t) => p + (q - p) * t, n = V(...NORMAL[side]);
  const at = side === 'front' || side === 'back' ? V(L(a.x, b.x, u), L(a.y, b.y, v), side === 'front' ? a.z : b.z)
    : side === 'left' || side === 'right' ? V(side === 'left' ? a.x : b.x, L(a.y, b.y, v), L(a.z, b.z, u)) : V(L(a.x, b.x, u), side === 'top' ? b.y : a.y, L(a.z, b.z, v));
  return { at, n };
}
/**
 * Scatter `n` growths over the parts whose names match `where`, spread by area, on the given sides,
 * never inside another block of the same joint and at least `gap` apart: draw(parent, at, n, r, name).
 */
export function scatter(H, { key, where, sides = ['front', 'back', 'top'], n, gap = 0.07, edge = 0.12 }, draw) {
  const r = rng(`${H.recipe.id}|${key}`), list = H.blocks.filter((bl) => where.test(bl.name) && !bl.slanted), all = [...H.blocks], spots = [], put = [];
  let total = 0;
  for (const bl of list) for (const side of sides) {
    const s = bl.box.getSize(V(0, 0, 0)), area = side === 'front' || side === 'back' ? s.x * s.y : side === 'top' || side === 'bottom' ? s.x * s.z : s.y * s.z;
    spots.push([bl, side, (total += area)]);
  }
  for (let tries = 0, k = 0; k < n && tries < n * 30 && spots.length; tries++) {
    const t = r() * total, [bl, side] = spots.find((q) => q[2] >= t), { at, n: out } = onFace(bl, side, edge + r() * (1 - 2 * edge), edge + r() * (1 - 2 * edge));
    const probe = at.clone().addScaledVector(out, 0.012);
    if (all.some((o) => o !== bl && o.parent === bl.parent && o.box.containsPoint(probe)) || put.some((q) => q.parent === bl.parent && q.at.distanceTo(at) < gap)) continue;
    put.push({ parent: bl.parent, at }); k++;
    draw(bl.parent, at, out, r, bl.name);
  }
}
/** Repaint every finished block through `over(ctx, x, y, w, h, side, block, cell)`; cell: 1.8 cm in pixels. */
export function coat(H, over) {
  const cover = (bl) => { const under = bl.paint; bl.paint = (ctx, x, y, w, h, side) => { under(ctx, x, y, w, h, side); over(ctx, x, y, w, h, side, bl, Math.max(2, Math.round(bl.ppm * 0.018))); }; };
  for (const bl of H.blocks) if (!bl.glow && !bl.coated) { bl.coated = true; cover(bl); }
  // The joint caps are added later, with part(): coat them the same way.
  const part = H.part;
  H.part = (name, extra) => { const p = part(name, extra); return (ctx, x, y, w, h, side) => { p(ctx, x, y, w, h, side); over(ctx, x, y, w, h, side, { name, ppm: 160 }, 3); }; };
}
/** Keep only the blocks `pred` does not match. */
export const without = (H, pred) => H.remove(pred);
/** Drop shadows of nothing: the size of a body against a standard one (hands, straps, growths). */
export const big = (H) => Math.max(0.6, Math.cbrt((H.b.torsoW * H.b.torsoD * H.b.torsoH) / (0.46 * 0.24 * 0.62)));

// ── Hands ──────────────────────────────────────────────────────────────────────────────────
/**
 * Bend an arm so its fist is at `target` (body space), the elbow pushed towards `pole`. Out of
 * reach, the arm points at it.
 */
export function reachTo(H, L, target, pole) {
  const { b, arms, torsoTop } = H, s = L === 'L' ? -1 : 1, S = V(s * (b.torsoW / 2 + b.armW / 2 + 0.004), torsoTop - 0.02, 0);
  const p = b.upperArm, q = b.forearm + b.hand * 0.55, to = target.clone().sub(S), d = Math.min(to.length(), (p + q) * 0.999), dir = to.normalize();
  const cosA = Math.max(-1, Math.min(1, (p * p + d * d - q * q) / (2 * p * d))), side = pole.clone().addScaledVector(dir, -pole.dot(dir)).normalize();
  const u = dir.clone().multiplyScalar(cosA).addScaledVector(side, Math.sqrt(1 - cosA * cosA)).normalize();
  const f = dir.clone().multiplyScalar(d).addScaledVector(u, -p).normalize();
  const y = u.clone().negate(), z = f.clone().addScaledVector(u, -f.dot(u)).negate();
  if (z.lengthSq() < 1e-6) z.set(0, 0, 1).addScaledVector(y, -y.z);
  z.normalize();
  arms[L].upper.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(y.clone().cross(z), y, z));
  arms[L].fore.rotation.set(Math.acos(Math.max(-1, Math.min(1, u.dot(f)))), 0, 0);
}
/** Turn what a hand holds (a node drawn along −z, its back up) so it points along `dir` in body space. */
function aim(H, L, dir, up) {
  const node = H.held?.[L];
  if (!node) return;
  const z = dir.clone().normalize().negate(), x = up.clone().cross(z).normalize(), y = z.clone().cross(x);
  const want = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
  node.quaternion.copy(H.arms[L].upper.quaternion.clone().multiply(H.arms[L].fore.quaternion).invert().multiply(want));
}
/**
 * How the hands hold things: `R` and `L`: { at: [out, up, forward] from that shoulder in arm
 * lengths, dir: where the held thing points [right, up, forward], up, pole }. L.on: metres along
 * what the right hand holds (both hands on one shaft).
 */
export const HOLDS = {
  // One hand, the weapon up and forward, ready to strike.
  ready: { R: { at: [0.16, -0.5, 0.52], dir: [-0.1, 0.8, 0.6] }, L: { at: [0.16, -0.86, 0.12] } },
  // Swung up beside the head.
  raised: { R: { at: [0.3, 0.32, 0.42], dir: [-0.25, 0.75, -0.6], pole: [1, -0.2, 0] }, L: { at: [0.1, -0.5, 0.55] } },
  // Hanging at the side, pointing forward and down.
  low: { R: { at: [0.16, -0.9, 0.16], dir: [0, -0.35, 1] }, L: { at: [0.16, -0.9, 0.1] } },
  // Stabbing: the arm out, the blade level.
  stab: { R: { at: [-0.05, -0.32, 0.78], dir: [-0.1, 0.05, 1] }, L: { at: [0.2, -0.75, 0.25] } },
  // Dragged behind on the ground.
  drag: { R: { at: [0.14, -0.93, -0.2], dir: [0.1, -0.95, -0.44], up: [0, 1, -1] }, L: { at: [0.16, -0.8, 0.3] } },
  // A long shaft across the body in both hands.
  two: { R: { at: [-0.12, -0.72, 0.38], dir: [-0.66, 0.62, 0.42] }, L: { on: 0.38 } },
  // A long shaft levelled at someone, both hands.
  thrust: { R: { at: [0.02, -0.62, 0.22], dir: [-0.22, 0.2, 1] }, L: { on: 0.42 } },
  // A long gun at the shoulder / carried across at the hip.
  rifle: { R: { at: [-0.12, -0.22, 0.42], dir: [-0.06, 0, 1] }, L: { on: 0.3 } },
  hip: { R: { at: [-0.05, -0.68, 0.24], dir: [-0.42, 0.12, 1] }, L: { on: 0.3 } },
  // A pistol: both hands out in front / one hand.
  pistol: { R: { at: [-0.3, -0.12, 0.88], dir: [0, 0, 1] }, L: { on: 0.005 } },
  pistolLow: { R: { at: [0.04, -0.62, 0.5], dir: [-0.05, -0.12, 1] }, L: { at: [-0.2, -0.45, 0.5] } },
  // Two hands of their own: a weapon and a lamp.
  both: { R: { at: [0.18, -0.35, 0.5], dir: [-0.1, 0.8, 0.5] }, L: { at: [0.02, -0.45, 0.6], dir: [0.05, -0.12, 1] } },
};
export function hold(H, name) {
  const { b, torsoTop } = H, A = b.upperArm + b.forearm + b.hand * 0.55, o = typeof name === 'string' ? HOLDS[name] : name;
  const vec = (q, s) => V(s * q[0], q[1], -q[2]);
  let grip, dir;
  for (const [L, s] of [['R', 1], ['L', -1]]) {
    const h = o[L];
    if (!h) continue;
    const at = h.on === undefined ? vec(h.at, s).multiplyScalar(A).add(V(s * (b.torsoW / 2 + b.armW / 2), torsoTop - 0.02, 0)) : grip.clone().addScaledVector(dir, h.on * Math.min(1.3, big(H)));
    reachTo(H, L, at, h.pole ? vec(h.pole, s) : V(s * 0.7, -0.8, 0.45));
    if (h.dir) { const d = V(h.dir[0], h.dir[1], -h.dir[2]).normalize(); if (L === 'R') { grip = at; dir = d; } aim(H, L, d, h.up ? V(...h.up) : Math.abs(d.y) > 0.9 ? V(0, 0, 1) : V(0, 1, 0)); }
  }
}
for (const name of Object.keys(HOLDS)) POSES[`hold_${name}`] = (H) => { hold(H, name); stance(H); };
/** `recipe.stance`: turns of the body and legs under the arms: { lean, tilt, head: [x, y, z], step }. */
export function stance(H) {
  const s = H.recipe.stance ?? {}, { body, head, legs } = H;
  body.rotation.set(-(s.lean ?? 0), s.turn ?? 0, s.tilt ?? 0);
  if (s.head) head.rotation.set(...s.head); else head.rotation.x = s.lean ?? 0;
  if (s.step) for (const [L, k] of [['L', 1], ['R', -1]]) { legs[L].thigh.rotation.x = (s.lean ?? 0) + k * s.step; if (legs[L].shin) legs[L].shin.rotation.x = k > 0 ? -s.step * 0.5 : -s.step * 0.35; }
  else if (s.lean) for (const L of ['L', 'R']) legs[L].thigh.rotation.x = s.lean;
  ground(H);
}
POSES.stance = (H) => { for (const [L, s] of [['L', -1], ['R', 1]]) H.arms[L].upper.rotation.set(H.recipe.stance?.arms ?? 0.1, 0, s * (H.recipe.stance?.out ?? 0.08)); stance(H); };

/** The node on a hand that holds something, made on first use: things are drawn on it along −z. */
export function heldNode(H, L) {
  H.held ??= {};
  if (!H.held[L]) { const g = new THREE.Group(); g.name = `held.${L}`; g.position.set(0, -H.b.hand * 0.55, 0); H.arms[L].hand.add(g); H.held[L] = g; }
  return H.held[L];
}
export { FX, GEAR, POSES };

/**
 * Cords lying on the surface of a body, winding across one face of a part each (raw flesh knitting
 * a wound, fibres, roots): `n` of them, `len` long, r0 thick at the middle.
 */
export function snakes(H, { key, where, sides = ['front', 'back', 'left', 'right'], n, len = 0.3, t = 0.02, steps = 6, paint, name = 'cord', wild = 1.1 }) {
  scatter(H, { key, where, sides, n, gap: 0.05 }, (parent, at, out, r) => {
    const bl = H.blocks.find((b) => b.parent === parent && b.box.distanceToPoint(at) < 1e-4) ?? H.blocks[0], lo = bl.box.min, hi = bl.box.max;
    const s = (Math.abs(out.y) > 0.5 ? V(1, 0, 0) : V(0, 1, 0).cross(out)).normalize(), u = s.clone().cross(out).normalize(), lift = out.clone().multiplyScalar(t * 0.35);
    let a = r() * 6.28; const pts = [at.clone().add(lift)];
    for (let i = 0; i < steps; i++) {
      a += (r() - 0.5) * wild * 2;
      const p = pts.at(-1).clone().addScaledVector(s, (Math.cos(a) * len) / steps).addScaledVector(u, (Math.sin(a) * len) / steps);
      // Stay on this face of the part: turn back at its edge.
      const q = p.clone().clamp(lo, hi).add(lift);
      if (Math.abs(out.x) > 0.5) q.x = pts[0].x; else if (Math.abs(out.y) > 0.5) q.y = pts[0].y; else q.z = pts[0].z;
      if (q.distanceTo(pts.at(-1)) < 0.012) { a += 2; continue; }
      pts.push(q);
    }
    if (pts.length > 1) chain(H, parent, name, pts, t, t * 0.55, paint(`${key}${a.toFixed(2)}`));
  });
}
/** Cut the named parts into slices of their own, `shift(i, key)` moving each (x, z in metres); the paint runs on across them. */
export function slices(H, where, thick, shift, tint) {
  for (const bl of H.blocks.filter((b) => where.test(b.name) && !b.slanted)) {
    const { min, max } = bl.box, hh = max.y - min.y, n = Math.max(2, Math.round(hh / thick)), under = bl.paint;
    H.blocks.splice(H.blocks.indexOf(bl), 1);
    for (let i = 0; i < n; i++) {
      const y1 = max.y - (hh * i) / n, y0 = max.y - (hh * (i + 1)) / n, [dx, dz] = shift(i, bl.name);
      const s = H.add(bl.parent, bl.name, new THREE.Box3(V(min.x + dx, y0, min.z + dz), V(max.x + dx, y1, max.z + dz)), (ctx, x, y, w, h, side) => { if (side === 'top' || side === 'bottom') under(ctx, x, y, w, h, side); else under(ctx, x, y - h * i, w, h * n, side); tint?.(ctx, x, y, w, h, side, i, bl.name); }, { ppm: bl.ppm, glow: bl.glow, metal: bl.metal });
      s.cut = true;
    }
  }
}
/** A faint copy of the body beside it, `at` metres away, on a node of its own (H.ghosts). */
export function ghost(H, at, color, name = 'ghost', where = /^(torso|head|neck|upper_arm|forearm|hand|thigh|shin|foot)(\.|$)/) {
  H.ghosts ??= [];
  for (const bl of [...H.blocks].filter((b) => where.test(b.name) && !b.haze)) {
    // One node per joint, turned with it.
    H.ghostNodes ??= new Map();
    const id = `${name}|${bl.parent.uuid}`;
    let n = H.ghostNodes.get(id);
    if (!n) { n = H.fx.node(bl.parent, name, V(...at)); H.ghostNodes.set(id, n); H.ghosts.push(n); }
    const c = { ...block(n, name, bl.box, (ctx, x, y, w, h, side) => { ctx.globalAlpha = 0.8; fill(ctx, x, y, w, h, color); ctx.globalAlpha = 1; fill(ctx, x, y, w, Math.max(1, h * 0.03), shade(color, 1.4)); void side; }, { haze: true, ppm: 40 }), slanted: true };
    if (bl.faces) c.faces = bl.faces.map((f) => ({ side: f.side, wm: f.wm, hm: f.hm, p: f.p.map((q) => q.clone()) }));
    H.blocks.push(c);
  }
}
