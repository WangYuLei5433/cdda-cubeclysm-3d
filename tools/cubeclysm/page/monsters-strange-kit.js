// Shared kit of the strange monsters (monsters-strange*.js). They are drawn on the furniture board
// (furniture-draw.js: millimetres, front to −z) at any handy size; creature() then scales the whole
// thing to CDDA's official volume, sets it on y = 0 and turns the moving parts into fx_* nodes.
import * as THREE from 'three';
import { FX_CLIP, effects } from './fx.js';
import { buildHumanoid } from './humanoid.js';
import { Prop } from './props.js';
import { board, enamel, flat, glow, line, loft, plastic, rng, shade, stain, steel, tube, turn, within } from './furniture-draw.js';
import { V, flesh } from './furniture-vitrified-redraw.js';
import { STRANGE_DATA } from './monsters-strange-data.js';

export * from './furniture-draw.js';
export { V, flesh, THREE };
export const TAU = Math.PI * 2;
export const oct = (n, f) => Array.from({ length: n }, (_, i) => f((i / n) * TAU, i));
export const F = flat, P = plastic, S = steel, E = enamel, GL = glow;
export const pick = (r, l) => l[Math.floor(r() * l.length)];
export const polar = (a, q, y = 0) => [Math.cos(a) * q, y, Math.sin(a) * q];
/** Mirror a part list: draw(side) for side −1 (left) and 1 (right). */
export const both = (draw) => { draw(-1); draw(1); };

const DATA = new Map(STRANGE_DATA.map(([id, en, zh, ml, desc]) => [id, { en, zh, ml, desc }]));
// Sum of the canonical zombie's body block volumes, in game metres (CDDA 62.5 L), as in fauna.js.
const ZOMBIE = .16974544895;

// --- drawing helpers that know about nodes and materials --------------------------------------------

/** Set flags (haze, glow, cutout, glass, metal, novol: not part of the body's volume) on every part drawn inside. */
export function look(c, flags, draw) {
  const from = c.p.blocks.length;
  draw();
  for (const b of c.p.blocks.slice(from)) Object.assign(b, flags);
}
/**
 * A part that moves in the FX loop, drawn in place; it turns and swells about `at`.
 * anim: spin [axis, turns per loop], pulse, jitter (mm), bob (mm), sway, flicker {k, duty}, nod [axis, radians], phase.
 */
export function moving(c, name, at, anim, draw) {
  const from = c.p.blocks.length;
  draw();
  const q = new THREE.Vector3(...at), taken = new Set(c.p.nodes.flatMap((n) => n.blocks));
  if (c.at) q.applyMatrix4(c.at);
  // (nodes do not nest: a part already moving on its own keeps its node)
  c.p.nodes.push({ name, at: q.divideScalar(1000), anim, blocks: c.p.blocks.slice(from).filter((b) => !taken.has(b)) });
}
/** A looping effect of fx.js (drip, flake, puff, flame, spark) at `at`; sizes in drawing millimetres. glow: lit by itself. */
export function fx(c, kind, at, { size, drop, rise, spread, ...o } = {}) {
  const q = new THREE.Vector3(...at);
  if (c.at) q.applyMatrix4(c.at);
  const s = c.at ? c.at.getMaxScaleOnAxis() : 1, mm = Object.fromEntries(Object.entries({ size, drop, rise, spread }).filter(([, v]) => v !== undefined).map(([n, v]) => [n, v * s]));
  c.p.fxs.push({ kind, at: q.divideScalar(1000), mm, o });
}

const SIDES = [['right', 1, 0, 0], ['left', -1, 0, 0], ['top', 0, 1, 0], ['bottom', 0, -1, 0], ['back', 0, 0, 1], ['front', 0, 0, -1]];
/** A plain box as facets, the way atlas.js draws it. */
function boxFacets({ min, max }) {
  const s = max.clone().sub(min), m = min.clone().add(max).multiplyScalar(.5);
  return SIDES.map(([side, x, y, z]) => {
    const n = new THREE.Vector3(x, y, z), v = y ? new THREE.Vector3(0, 0, -y) : new THREE.Vector3(0, 1, 0), u = v.clone().cross(n);
    const e = (a) => Math.abs(a.x) * s.x + Math.abs(a.y) * s.y + Math.abs(a.z) * s.z, w = e(u), h = e(v);
    const at = (a, b) => m.clone().addScaledVector(n, e(n) / 2).addScaledVector(u, a * w / 2).addScaledVector(v, b * h / 2);
    return { side, p: [at(-1, -1), at(1, -1), at(1, 1), at(-1, 1)], wm: w, hm: h };
  });
}
/** Turn a model built by blocks on groups into root-space facets (`to`: a further transform). */
function flatten(blocks, to) {
  for (const b of blocks) {
    b.faces ??= boxFacets(b.box);
    b.parent.updateWorldMatrix(true, false);
    const m = to ? to.clone().multiply(b.parent.matrixWorld) : b.parent.matrixWorld.clone(), k = m.getMaxScaleOnAxis(), nm = new THREE.Matrix3().getNormalMatrix(m);
    for (const f of b.faces) {
      f.p = f.p.map((q) => q.clone().applyMatrix4(m));
      if (f.normals) f.normals = f.normals.map((q) => new THREE.Vector3(...q).applyMatrix3(nm).normalize().toArray());
      f.wm *= k; f.hm *= k;
    }
  }
}
/**
 * Put another model of the library into this one (a real gun on a turret): `build(prop)` in metres.
 * `keep(block)` leaves parts out; `spin(block)` names the moving node a part belongs to
 * (its group is the pivot): { name, anim }.
 */
export function embed(c, build, { at = [0, 0, 0], rx = 0, ry = 0, rz = 0, scale = 1, keep, spin, id = c.p.id } = {}) {
  const sub = new Prop(id, 256);
  sub.below = true;
  build(sub);
  const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')).scale(new THREE.Vector3(scale, scale, scale)).setPosition(at[0] / 1000, at[1] / 1000, at[2] / 1000);
  if (c.at) { const q = c.at.clone(); q.elements[12] /= 1000; q.elements[13] /= 1000; q.elements[14] /= 1000; m.premultiply(q); }
  const list = keep ? sub.blocks.filter(keep) : sub.blocks, spins = new Map();
  for (const b of list) {
    const s = spin?.(b);
    if (!s) continue;
    b.parent.updateWorldMatrix(true, false);
    const e = spins.get(b.parent) ?? { ...s, at: new THREE.Vector3().setFromMatrixPosition(b.parent.matrixWorld).applyMatrix4(m), blocks: [] };
    e.blocks.push(b); spins.set(b.parent, e);
  }
  flatten(list, m);
  for (const b of list) b.parent = c.p.root;
  c.p.blocks.push(...list);
  c.p.nodes.push(...spins.values());
}

// --- finishing ----------------------------------------------------------------------------------------

/** The volume of a closed part (a one-sided sheet has none). */
function volumeOf({ faces }) {
  const o = faces[0].p[0];
  let v = 0;
  for (const { p } of faces) for (let k = 1; k < p.length - 1; k++) v += p[0].clone().sub(o).dot(p[k].clone().sub(o).cross(p[k + 1].clone().sub(o)));
  return Math.abs(v) / 6;
}
/** Animation tracks for the moving nodes, on top of what fx.js makes. */
function animate(kit, tracks, node, { spin, nod, pulse, jitter, bob, sway, flicker, phase = 0 }, k) {
  const STEPS = 24, times = Array.from({ length: STEPS + 1 }, (_, i) => (i / STEPS) * 2.4), axis = (a) => new THREE.Vector3(...({ x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }[a] ?? a)).normalize();
  const turn1 = (f, a) => tracks.push(new THREE.QuaternionKeyframeTrack(`${node.name}.quaternion`, times, times.flatMap((_, i) => new THREE.Quaternion().setFromAxisAngle(a, f(i / STEPS)).toArray())));
  if (spin) turn1((u) => u * TAU * spin[1], axis(spin[0]));
  if (nod) turn1((u) => Math.sin((u + phase) * TAU) * nod[1], axis(nod[0]));
  if (bob) tracks.push(new THREE.VectorKeyframeTrack(`${node.name}.position`, times, times.flatMap((_, i) => [node.position.x, node.position.y + (.5 - .5 * Math.cos((i / STEPS + phase) * TAU)) * bob / 1000 * k, node.position.z])));
  else if (pulse) kit.pulse(node, { amount: pulse, phase });
  else if (jitter) kit.jitter(node, { amount: jitter / 1000 * k, phase });
  else if (sway) kit.sway(node, { amount: sway, phase });
  else if (flicker) kit.flicker(node, { ...flicker, phase });
}
/** Scale to the official volume, stand on y = 0, hang the moving parts on their nodes and bake the clip. */
function finish(p, ml, { ppm, ppmMax = 700, wide } = {}) {
  // `wide`: a stouter build, so spindly shapes do not come out metres too tall for their volume.
  if (wide) { for (const b of p.blocks) for (const f of b.faces) f.p = f.p.map((q) => q.clone().multiply(new THREE.Vector3(wide, 1, wide))); for (const { at } of [...p.nodes, ...p.fxs]) { at.x *= wide; at.z *= wide; } }
  let volume = 0;
  for (const b of p.blocks) if (!b.novol) volume += volumeOf(b);
  const k = Math.cbrt((ZOMBIE * ml / 62500) / volume);
  if (!Number.isFinite(k) || k <= 0) throw new Error(`Invalid body volume for ${p.id}`);
  const box = new THREE.Box3(), size = new THREE.Vector3();
  for (const b of p.blocks) for (const f of b.faces) for (const q of f.p) box.expandByPoint(q);
  const down = box.min.y, longest = Math.max(...box.getSize(size).toArray()) * k;
  const res = ppm ?? Math.min(ppmMax, Math.max(56, 250 / longest));
  const place = (q) => q.clone().setY(q.y - down).multiplyScalar(k);
  for (const b of p.blocks) {
    b.ppm = res; b.parent = p.root;
    for (const f of b.faces) { f.p = f.p.map(place); f.wm *= k; f.hm *= k; }
  }
  const kit = effects(p.id), tracks = [];
  p.nodes.forEach(({ name, at, anim, blocks }) => {
    const node = kit.node(p.root, name, place(at));
    for (const b of blocks) { b.parent = node; for (const f of b.faces) f.p = f.p.map((q) => q.clone().sub(node.position)); }
    animate(kit, tracks, node, anim, k);
  });
  for (const { kind, at, mm, o } of p.fxs) {
    const from = kit.blocks.length, sizes = Object.fromEntries(Object.entries(mm).map(([n, v]) => [n, (v / 1000) * k]));
    kit[kind](p.root, place(at), { ...o, ...sizes });
    // fx.js draws a particle at 160 px/m: tiny ones still get their two pixels.
    if (o.glow) for (const b of kit.blocks.slice(from)) b.glow = true;
  }
  p.blocks.push(...kit.blocks);
  const clip = kit.clip();
  if (clip || tracks.length) p.clip = new THREE.AnimationClip(FX_CLIP, 2.4, [...(clip?.tracks ?? []), ...tracks]);
}

/** The recipe of a monster drawn on the board: draw(c, r, id). opts: note (added to desc), ppm. */
export function creature(id, draw, source, opts = {}) {
  const d = DATA.get(id);
  if (!d) throw new Error(`No official data for ${id}`);
  return {
    id: `mon_${id}`, names: { en: d.en, zh_CN: d.zh }, desc: opts.desc ?? d.desc, bound: true,
    source: `tools/cubeclysm/page/${source}`, batchByMaterial: true, batchByNode: true, preciseBounds: true, fx: opts.fx,
    build(p) {
      Object.assign(p, { below: true, nodes: [], fxs: [] });
      draw(board(p), rng(p.id), id);
      finish(p, d.ml, opts);
    },
  };
}
/** The recipe of a human-shaped monster: humanoid.js on the shared rig, then `after({ root, blocks })` (see-through, glowing…). */
export function human(id, recipe, source, after) {
  const d = DATA.get(id), full = { id: `mon_${id}`, names: { en: d.en, zh_CN: d.zh }, desc: recipe.note ? `${d.desc} (${recipe.note})` : d.desc, bound: true, source: `tools/cubeclysm/page/${source}`, wear: {}, ...recipe };
  if (!after) return full;
  return { ...full, build(p) { const h = Object.assign(buildHumanoid(full), { recipe: full }); after(h); p.root = h.root; p.blocks = h.blocks; [p.clip] = h.clips ?? []; } };
}

// --- organic shapes ---------------------------------------------------------------------------------------

/** Branching vessels over a surface picture. */
export const veins = (k, n = 9, w = 5) => (pic) => { const q = rng(`v${pic.key}${k}`), [a, b, d, e] = pic.box, L = Math.max(d - a, e - b); for (let i = 0; i < n; i++) { let u = a + q() * (d - a), v = b + q() * (e - b), t = q() * TAU; const pts = [[u, v]]; for (let j = 0; j < 6; j++) { t += (q() - .5) * 1.1; u += Math.cos(t) * L * .08; v += Math.sin(t) * L * .08; pts.push([u, v]); } line(pts, k, w * (.6 + q() * .7))(pic); } };
/** Blotches over the whole picture. */
export const mottle = (k, n = 14, r = 50, alpha = .45) => (pic) => stain(...pic.box, k, n, { r, alpha, seed: `m${k}` })(pic);
/** An uneven round body: one radius or [rx, ry, rz], `bump` how uneven, `soft` see furniture-draw. */
export function ball(c, name, m, [x, y, z], radii, { n = 10, rings = 6, bump = .08, seed = name, ...o } = {}) {
  const [rx, ry = rx, rz = rx] = [].concat(radii);
  const r = rng(`${c.p.id}${seed}${x | 0}${y | 0}${z | 0}`);
  loft(c, name, m, Array.from({ length: rings + 1 }, (_, i) => { const t = -1.45 + (i / rings) * 2.9, q = Math.cos(t), h = Math.sin(t); return oct(n, (a) => { const k = 1 + (r() - .5) * 2 * bump; return [x + Math.cos(a) * rx * q * k, y + h * ry * (1 + (r() - .5) * bump * .5), z + Math.sin(a) * rz * q * k]; }); }), { crisp: true, soft: true, ...o });
}
/** A smooth path through control points (Catmull–Rom), `k` steps per span. */
export function curve(pts, k = 3) {
  const out = [], at = (i) => pts[Math.max(0, Math.min(pts.length - 1, i))];
  for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < k; j++) { const t = j / k, [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; out.push([0, 1, 2].map((a) => .5 * (2 * p1[a] + (p2[a] - p0[a]) * t + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * t * t + (3 * p1[a] - p0[a] - 3 * p2[a] + p3[a]) * t ** 3))); }
  out.push(pts.at(-1));
  return out;
}
/** A tapering limb along control points: radius r0 at the start to r1 at the tip (`fat`: how late it thins). */
export function limb(c, name, m, pts, r0, r1, { k = 3, n = 6, fat = 1, ...o } = {}) {
  const path = k > 1 ? curve(pts, k) : pts;
  tube(c, name, m, path, path.map((_, i) => r0 + (r1 - r0) * (i / (path.length - 1)) ** fat), { n, crisp: true, ...o });
}
/** A spike or fang from a to b, bent by `bow` ([x, y, z] at its middle). */
export const fang = (c, name, m, a, b, r, bow = [0, 0, 0], n = 4) => tube(c, name, m, [a, V.add(V.mix(a, b, .5), bow), b], [r, r * .66, Math.max(.6, r * .06)], { n, crisp: true });
/** A ring of teeth in the plane across `dir` round `at`: they lean inward and forward. */
export function teeth(c, m, at, dir, R, n, len, r, { inward = .5, from = 0, to = TAU, squash = 1, name = 'tooth' } = {}) {
  const d = V.unit(dir), u = V.unit(V.cross(Math.abs(d[1]) < .9 ? [0, 1, 0] : [1, 0, 0], d)), w = V.cross(d, u);
  for (let i = 0; i < n; i++) { const a = from + ((i + .5) / n) * (to - from), e = V.add(V.add([0, 0, 0], u, Math.cos(a)), w, Math.sin(a) * squash), b = V.add(at, e, R); fang(c, name, m, b, V.add(V.add(b, d, len * (1 - inward * .5)), e, -len * inward), r); }
}
/** An eyeball looking along `dir`: white, iris, pupil (`slit`: a cat's). */
export function eyeball(c, at, r, dir = [0, 0, -1], { white = 0xe8e2d2, iris = 0xc8a030, pupil = 0x15100e, slit = false, glowing = false, vein = 0xb05048, n = 9 } = {}) {
  const d = V.unit(dir), ry = Math.atan2(-d[0], -d[2]), rx = Math.asin(d[1]), mk = glowing ? glow : flat;
  within(c, { at, ry, rx }, () => {
    turn(c, 'eyeball', plastic(white), [[-r * .93, r * .36], [-r * .6, r * .8], [0, r], [r * .6, r * .8], [r * .93, r * .36]], { axis: 'z', n, soft: true, ...(vein && r > 40 ? { wrap: true, L: [veins(vein, 5, r * .03)], R: [veins(vein, 5, r * .03)], T: [veins(vein, 5, r * .03)] } : {}) });
    turn(c, 'iris', mk(iris), [[-r * 1.02, r * .4], [-r * .86, r * .56]], { axis: 'z', n });
    if (slit) turn(c, 'pupil', flat(pupil), [[-r * 1.07, .1], [-r * 1.05, r * .2], [-r * 1, r * .22]], { axis: 'z', n: 4, phase: 0 });
    else turn(c, 'pupil', flat(pupil), [[-r * 1.08, r * .19], [-r * 1, r * .24]], { axis: 'z', n: 7 });
  });
}
/** A mouth opening in a body: dark hollow in a lip, facing `dir`. */
export function maw(c, at, dir, r, { lip = plastic(0x8a3a3c), inner = flat(0x2a0c10), squash = 1, depth = .3, n = 11 } = {}) {
  const d = V.unit(dir), ry = Math.atan2(-d[0], -d[2]), rx = Math.asin(d[1]);
  within(c, { at, ry, rx }, () => {
    const ring = (z, q) => oct(n, (a) => [Math.cos(a) * r * q, Math.sin(a) * r * q * squash, z * r]);
    loft(c, 'lip', lip, [ring(depth, 1.12), ring(-.04, 1.18), ring(-.16, 1.02), ring(-.05, .86), ring(depth * .6, .8)], { crisp: true, caps: false });
    loft(c, 'throat', inner, [ring(depth * .55, .84), ring(depth * .7, .5)], { crisp: true });
  });
}
/** A jagged chunk of material. */
export function chunk(c, name, m, [x, y, z], [w, h, d], r, { n = 6, tilt = .5 } = {}) {
  within(c, { at: [x, y, z], ry: r() * TAU, rx: (r() - .5) * tilt, rz: (r() - .5) * tilt }, () => loft(c, name, m, [-.5, .1, .5].map((t, i) => oct(n, (a) => { const q = [.75, 1, .6][i] * (.75 + r() * .4) / 2; return [Math.cos(a) * w * q, t * h, Math.sin(a) * d * q]; })), { crisp: true }));
}
/** Tones of one colour for repeated parts. */
export const tones = (hex, mk = plastic) => [mk(hex), mk(shade(hex, 1.14)), mk(shade(hex, .87))];
