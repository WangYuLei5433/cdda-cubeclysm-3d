// Low-poly bodies that are nothing like a man: the flesh-raptors (three stretched hands for wings,
// a jagged spike between them, hovering) and the shelled mutant.
import * as THREE from 'three';

import { monster } from './fauna.js';
import { V, blade, chain, flat, fur, hull, shade, sides } from './fauna-kit.js';
import { blob, fill, rng, speckle, tube } from './item-kit.js';
import { dataOf } from './monsters-human-kit.js';

const SOURCE = 'tools/cubeclysm/page/monsters-human.js';
const recipe = (id, draw) => { const d = dataOf(`mon_${id}`); return monster(id, d.names.en, d.names.zh_CN, d.ml, d.desc, draw, SOURCE); };
/** The same, hanging `y` metres over the ground. */
const hovering = (r, y) => ({ ...r, build(p) { const root = p.root, g = new THREE.Group(); g.name = 'hover'; g.position.y = y; root.add(g); p.root = g; r.build(p); p.root = root; } });

const FLESH = (c, key) => (ctx, x, y, w, h, side) => { const r = rng(`${key}${side}`); fill(ctx, x, y, w, h, c); for (let i = 0; i < w * h * 0.12; i++) fill(ctx, x + Math.floor(r() * w), y + Math.floor(r() * h), 1, 1, shade(c, 0.84 + r() * 0.3)); for (let i = 0; i < 2; i++) { let px = r() * w, py = 0; while (py < h) { fill(ctx, x + Math.max(0, Math.min(w - 1, px)), y + py, 1, 2, shade(c, 0.68)); py += 2; px += (r() - 0.5) * 3; } } };
/** One wing: a wrist, a palm, five fingers drawn out long, skin between them; `d` out, `u` across, both unit vectors. */
function handWing(p, key, d, u, o) {
  const n = d.clone().cross(u).normalize(), P = (a, b, c = 0) => d.clone().multiplyScalar(a).addScaledVector(u, b).addScaledVector(n, c), arr = (q) => [q.x, q.y, q.z], F = FLESH(o.skin, key), W = FLESH(o.web, `${key}w`);
  chain(p, `wrist-${key}`, [arr(P(0.02, 0)), arr(P(0.16, 0, 0.02))], [0.045, 0.04], F, 7);
  hull(p, `palm-${key}`, [P(0.14, -0.05, -0.012), P(0.14, 0.05, -0.012), P(0.31, -0.095, -0.012), P(0.31, 0.085, -0.012), P(0.14, -0.05, 0.03), P(0.14, 0.05, 0.03), P(0.31, -0.095, 0.026), P(0.31, 0.085, 0.026)], F);
  // Roots and tips of the fingers, the thumb first.
  const root = [P(0.17, 0.06, 0.01), P(0.31, 0.075, 0.01), P(0.32, 0.025, 0.01), P(0.32, -0.03, 0.01), P(0.3, -0.08, 0.01)], tip = [P(0.34, 0.27, 0.0), P(0.66, 0.24, -0.03), P(0.76, 0.06, -0.045), P(0.7, -0.13, -0.035), P(0.54, -0.28, 0.0)];
  const mid = root.map((q, i) => q.clone().lerp(tip[i], 0.52).addScaledVector(n, 0.035));
  root.forEach((q, i) => { chain(p, `finger-${key}${i}`, [q, mid[i], tip[i]].map(arr), [0.03, 0.025, 0.013], F, 6); blob(p, `knuckle-${key}${i}`, [0.03, 0.026, 0.03], arr(mid[i]), FLESH(shade(o.skin, 1.08), `kn${i}`), {}, 3, 5); hull(p, `nail-${key}${i}`, [tip[i], tip[i].clone().addScaledVector(d, 0.045), tip[i].clone().addScaledVector(u, 0.012), tip[i].clone().addScaledVector(n, 0.012), tip[i].clone().addScaledVector(u, -0.012)], flat(o.nail)); });
  for (let i = 0; i < 4; i++) { const a = root[i], b = root[i + 1], ma = mid[i], mb = mid[i + 1], ea = ma.clone().lerp(tip[i], 0.12), eb = mb.clone().lerp(tip[i + 1], 0.12); blade(p, `web-a-${key}${i}`, arr(a), arr(ma), arr(mb), arr(b), W, 0.008); blade(p, `web-b-${key}${i}`, arr(ma), arr(ea), arr(eb), arr(mb), W, 0.007); }
  // Thin hairs over the back of it.
  if (o.hair !== null) { const r = rng(`${key}hair`); for (let i = 0; i < 12; i++) { const q = P(0.12 + r() * 0.36, (r() - 0.5) * 0.17, 0.028); chain(p, `hair-${key}${i}`, [arr(q), arr(q.clone().addScaledVector(n, 0.045).addScaledVector(d, 0.03 + r() * 0.03))], [0.0028, 0.001], flat(o.hair), 3); } }
}
const WINGS = [[V(-1, 0.28, -0.12), V(0, 0.05, -1)], [V(1, 0.28, -0.12), V(0, 0.05, -1)], [V(0, 0.62, 1), V(1, 0, 0)]];
function raptor(o) {
  return (p) => {
    const F = FLESH(o.skin, 'hub');
    blob(p, 'hub', [0.075, 0.06, 0.085], [0, 0, 0], F, {}, 5, 9); blob(p, 'hub-fold', [0.05, 0.045, 0.05], [0, 0.045, 0.02], FLESH(shade(o.skin, 0.88), 'hf'), {}, 4, 7);
    WINGS.forEach(([d, u], i) => { const D = d.clone().normalize(), U = u.clone().addScaledVector(D, -u.dot(D)).normalize().multiplyScalar(i === 0 ? -1 : 1); if (i === 0) U.multiplyScalar(-1); handWing(p, `w${i}`, D, i === 1 ? U.clone() : U, o); });
    // The spike: sheer, notched all along.
    const S = o.spikePaint ?? speckle('spike', o.spike, [shade(o.spike, 0.75), shade(o.spike, 1.2)], 0.3), opt = o.glow ? { glow: true } : {};
    const J = [[0, -0.02, -0.05], [0.012, -0.03, -0.17], [-0.01, -0.035, -0.32], [0.006, -0.045, -0.47], [0, -0.05, -0.64]], R = [0.058, 0.045, 0.032, 0.02, 0.002];
    for (let i = 1; i < J.length; i++) tube(p, `spike${i}`, V(...J[i - 1]), V(...J[i]), R[i - 1], R[i] , 5, S, opt);
    for (let i = 0; i < 7; i++) { const t = 0.12 + i * 0.12, z = -0.05 - t * 0.58, y = -0.02 - t * 0.03, s = i % 2 ? 1 : -1, r = 0.056 * (1 - t); hull(p, `barb${i}`, [V(0, y, z), V(0, y, z - 0.05), V(s * (r + 0.035), y + 0.02 * s, z - 0.045), V(0, y + 0.018, z - 0.02), V(0, y - 0.018, z - 0.02)], S, opt); }
    o.extra?.(p, F);
    if (o.fx) p.faunaFx = o.fx;
  };
}
const SKIN = { skin: 0xc49a88, web: 0xb07a70, nail: 0xd8c8a8, hair: 0x4a3830, spike: 0xd8ccb0 };
const cap = (p, name, [x, y, z], h, r, c, stem) => { chain(p, `${name}-stem`, [[x, y - 0.02, z], [x + h * 0.1, y + h * 0.55, z], [x, y + h, z]], [r * 0.34, r * 0.3, r * 0.26], stem, 6); blob(p, `${name}-cap`, [r, r * 0.55, r], [x, y + h, z], c, {}, 4, 8); };
const DUST = speckle('dust', 0xb8b8ac, [0xd0d0c4, 0x98988c, 0xa8a89c], 0.6);
const crust = (p, n, k, key) => { const r = rng(key); for (let i = 0; i < n; i++) { const [d, u] = WINGS[i % 3], D = d.clone().normalize(), a = 0.06 + r() * 0.42, q = D.multiplyScalar(a).addScaledVector(u, (r() - 0.5) * 0.18), s = k * (0.7 + r() * 0.7); blob(p, `${key}${i}`, [s, s * 0.42, s], [q.x, q.y + 0.028, q.z], DUST, {}, 3, 6); } };
const RAPTORS = [
  ['spawn_raptor', raptor(SKIN)],
  ['spawn_raptor_shady', raptor({ skin: 0x17171e, web: 0x101016, nail: 0x24242e, hair: null, spike: 0x202028, extra(p) { const r = rng('shr'); for (let i = 0; i < 14; i++) { const [d] = WINGS[i % 3], q = d.clone().normalize().multiplyScalar(0.1 + r() * 0.45); chain(p, `wisp${i}`, [[q.x, q.y, q.z], [q.x + (r() - 0.5) * 0.08, q.y - 0.07, q.z + 0.04], [q.x + (r() - 0.5) * 0.14, q.y - 0.16 - r() * 0.08, q.z + 0.1]], [0.014, 0.009, 0.001], flat(0x0c0c12), 4); } }, fx: { kind: 'puff', points: [[-0.35, 0, 0], [0.35, 0, 0], [0, 0.1, 0.35], [0, -0.08, 0]], color: 0x16161e, size: 0.16, rise: 0.14, n: 2 } })],
  ['spawn_raptor_unstable', raptor({ ...SKIN, skin: 0xb8a070, web: 0xa8884e, spike: 0xc8b888, extra(p) { const P = FLESH(0xc0a45a, 'belly'); blob(p, 'belly', [0.15, 0.16, 0.18], [0, -0.17, 0.05], P, {}, 6, 11); blob(p, 'belly-sag', [0.11, 0.09, 0.12], [0.02, -0.29, 0.07], FLESH(0xa8a040, 'sag'), {}, 5, 9); const r = rng('cyst'); for (let i = 0; i < 9; i++) { const a = r() * 6.28; blob(p, `cyst${i}`, [0.022, 0.022, 0.022], [Math.sin(a) * 0.14, -0.16 - r() * 0.12, 0.05 + Math.cos(a) * 0.16], flat(0xd8d860), {}, 3, 6); } }, fx: { kind: 'puff', points: [[0, -0.3, 0.1], [0.12, -0.2, 0]], color: 0xb8b848, size: 0.11, rise: 0.2, n: 3 } })],
  ['spawn_raptor_electric', raptor({ ...SKIN, skin: 0x9aa0b0, web: 0x7a88a4, spike: 0x9ae4ff, glow: true, spikePaint: speckle('zap', 0x8adcff, [0xe8fbff, 0x4ab0f0], 0.4), extra(p) { const r = rng('arc'); WINGS.forEach(([d, u], k) => { const D = d.clone().normalize(); let q = V(0, 0.02, 0); const pts = [q]; for (let i = 1; i < 7; i++) { q = D.clone().multiplyScalar(i * 0.075).addScaledVector(u, (r() - 0.5) * 0.09).add(V(0, 0.045, 0)); pts.push(q); } for (let i = 1; i < pts.length; i++) tube(p, `arc${k}${i}`, pts[i - 1], pts[i], 0.005, 0.005, 4, flat(0xbff0ff), { glow: true }); }); }, fx: { kind: 'spark', points: [[0, -0.05, -0.5], [0, -0.03, -0.25], [0.3, 0.12, 0], [-0.3, 0.12, 0]], color: 0xbfe8ff, size: 0.03, n: 3 } })],
  ['spawn_raptor_dusted', raptor({ skin: 0xa8a498, web: 0x9c988c, nail: 0xb8b4a4, hair: 0x8a867a, spike: 0xc0bcae, extra(p) { crust(p, 26, 0.03, 'dst'); }, fx: { kind: 'flake', points: [[-0.3, 0, 0], [0.3, 0, 0], [0, 0.1, 0.3]], color: 0xc4c4b8, size: 0.022, drop: 0.3, n: 3 } })],
  ['spawn_raptor_fungalize', raptor({ ...SKIN, skin: 0xb8a496, web: 0xa48c82, extra(p) { crust(p, 9, 0.024, 'fz'); cap(p, 'stalk', [0, 0.05, -0.01], 0.2, 0.062, speckle('cp', 0x98968a, [0xb0aea0, 0x7c7a70], 0.4), flat(0xc8c6b8)); cap(p, 'bud', [0.04, 0.05, 0.02], 0.08, 0.026, flat(0xa8a698), flat(0xc8c6b8)); } })],
  ['fungal_raptor', raptor({ skin: 0x9c9a8a, web: 0x8c8e78, nail: 0xb8b49c, hair: null, spike: 0xa8a48c, extra(p) { crust(p, 44, 0.042, 'fr'); const C = speckle('cq', 0x8e8a7c, [0xb4b0a0, 0x6e6a60], 0.45), T = flat(0xd0ccba), r = rng('frc'); for (let i = 0; i < 13; i++) { const [d, u] = WINGS[i % 3], q = d.clone().normalize().multiplyScalar(0.05 + r() * 0.36).addScaledVector(u, (r() - 0.5) * 0.14); cap(p, `cap${i}`, [q.x, q.y + 0.02, q.z], 0.05 + r() * 0.08, 0.028 + r() * 0.026, C, T); } for (let i = 0; i < 6; i++) { const q = WINGS[i % 3][0].clone().normalize().multiplyScalar(0.15 + r() * 0.3); chain(p, `rootlet${i}`, [[q.x, q.y - 0.01, q.z], [q.x + 0.02, q.y - 0.1, q.z + 0.02], [q.x - 0.01, q.y - 0.17, q.z]], [0.01, 0.007, 0.002], T, 4); } }, fx: { kind: 'puff', points: [[-0.25, 0.1, 0], [0.25, 0.1, 0], [0, 0.2, 0.25]], color: 0xc4c4b4, size: 0.07, rise: 0.18, n: 2 } })],
];

/** The shelled mutant: a segmented grey shell over a carpet of suckered tentacles, three branching eye-limbs held high in front. */
function mollusk(p) {
  const SH = (k) => (ctx, x, y, w, h, side) => { const r = rng(`sh${k}${side}`); fill(ctx, x, y, w, h, k % 2 ? 0x74787a : 0x84888a); for (let i = 0; i < w * h * 0.14; i++) fill(ctx, x + Math.floor(r() * w), y + Math.floor(r() * h), 1, 1, r() < 0.5 ? 0x5c6062 : 0x9ca0a0); fill(ctx, x, y, w, Math.max(1, h * 0.09), 0xa8aca8); fill(ctx, x, y + h * 0.88, w, Math.max(1, h * 0.12), 0x484c4e); }, FL = FLESH(0xa88890, 'foot'), r = rng('mollusk');
  // Seven overlapping rings of shell, highest behind the middle.
  const ring = [[-0.78, 0.4, 0.34], [-0.55, 0.62, 0.55], [-0.28, 0.76, 0.72], [0.02, 0.83, 0.82], [0.32, 0.8, 0.78], [0.6, 0.66, 0.6], [0.84, 0.42, 0.36], [1.02, 0.16, 0.14]];
  for (let i = 0; i < ring.length - 1; i++) { const [z0, w0, h0] = ring[i], [z1, w1, h1] = ring[i + 1], pts = []; for (const [z, w, h] of [[z0 - 0.05, w0 * 1.05, h0 * 1.05], [z1 + 0.02, w1 * 0.96, h1 * 0.96]]) for (let k = 0; k <= 7; k++) { const a = (k / 7) * Math.PI; pts.push(V(Math.cos(a) * w, 0.2 + Math.sin(a) * h, z)); } hull(p, `shell${i}`, pts, SH(i)); for (const s of sides) hull(p, `scute${i}${s}`, [V(s * w0 * 0.42, 0.2 + h0 * 0.93, z0), V(s * w0 * 0.2, 0.2 + h0 * 1.02, z0), V(s * w0 * 0.3, 0.2 + h0 * 1.18, z0 + 0.13), V(s * w0 * 0.32, 0.2 + h0 * 0.94, z0 + 0.17)], SH(i + 1)); }
  hull(p, 'foot', [...Array(12)].flatMap((_, k) => { const a = (k / 12) * 6.283; return [V(Math.cos(a) * 0.68, 0.13, 0.08 + Math.sin(a) * 0.86), V(Math.cos(a) * 0.6, 0.27, 0.08 + Math.sin(a) * 0.78)]; }), FL);
  // The carpet of tentacles, suckers on their undersides turned out.
  const T = [FLESH(0xb08c94, 't1'), FLESH(0x98788a, 't2'), FLESH(0xc09c9c, 't3')], SU = flat(0xe4ccc8);
  for (let i = 0; i < 40; i++) { const a = (i / 40) * 6.283, c = Math.cos(a), s = Math.sin(a), l = 0.2 + r() * 0.24, b = (r() - 0.5) * 0.24, P0 = [c * 0.58, 0.17, 0.08 + s * 0.78], P1 = [c * (0.7 + l * 0.35), 0.1, 0.08 + s * (0.88 + l * 0.35)], P2 = [c * (0.72 + l) - s * b, 0.03, 0.08 + s * (0.9 + l) + c * b], P3 = [P2[0] + (r() - 0.5) * 0.14, 0.05 + r() * 0.1, P2[2] + (r() - 0.5) * 0.14]; chain(p, `tentacle${i}-`, [P0, P1, P2, P3], [0.058, 0.046, 0.028, 0.008], T[i % 3], 5); for (const k of [0.25, 0.7]) blob(p, `sucker${i}${k}`, [0.018, 0.012, 0.018], [P1[0] + (P2[0] - P1[0]) * k, P1[1] + (P2[1] - P1[1]) * k + 0.036, P1[2] + (P2[2] - P1[2]) * k], SU, {}, 2, 5); }
  // Three thick limbs, branching, dotted with eyes.
  const L = FLESH(0xb8949a, 'limb'), eyes = []; const eye = (q, d, s) => eyes.push([q, d, s]);
  const branch = (key, pts, r0, depth) => { const R = pts.map((_, i) => r0 * (1 - (i / (pts.length - 1)) * 0.55)); chain(p, `limb${key}-`, pts.map((q) => [q.x, q.y, q.z]), R, L, 7); for (let i = 1; i < pts.length; i++) for (let k = 0; k < 4 - depth; k++) { const t = r(), q = pts[i - 1].clone().lerp(pts[i], t), a = r() * 6.283, ax = pts[i].clone().sub(pts[i - 1]).normalize(), u = ax.clone().cross(V(0, 0.2, 1)).normalize(), v = ax.clone().cross(u), d = u.multiplyScalar(Math.cos(a)).addScaledVector(v, Math.sin(a)); if (d.z > 0.45) d.z *= -1; eye(q.clone().addScaledVector(d, R[i] * 0.9), d, 0.026 + r() * 0.018); } eye(pts.at(-1), pts.at(-1).clone().sub(pts.at(-2)).normalize(), 0.042); };
  [[-0.24, -0.5], [0.02, 0.0], [0.27, 0.45]].forEach(([x, lean], k) => { const b = V(x, 0.42, -0.72), m = V(x + lean * 0.35, 0.86 + (k === 1 ? 0.16 : 0), -0.98), e = V(x + lean * 0.62, 1.28 + (k === 1 ? 0.24 : 0), -0.94); branch(`${k}`, [b, m, e], 0.085, 0); for (const [f, dx, dy, dz] of [[0.35, -0.26, 0.24, -0.16], [0.62, 0.25, 0.26, -0.12], [0.95, -0.18, 0.26, 0.04], [0.95, 0.2, 0.22, -0.18]]) { const q = m.clone().lerp(e, f); branch(`${k}${f}${dx}`, [q, q.clone().add(V(dx * 0.6, dy * 0.4, dz * 0.7)), q.clone().add(V(dx, dy, dz))], 0.042, 2); } });
  eyes.forEach(([q, d, s], i) => { const c = q.clone().addScaledVector(d, s * 0.4), f = c.clone().addScaledVector(d, s * 0.8); blob(p, `eyeball${i}`, [s, s, s], [c.x, c.y, c.z], flat(0xece4d8), {}, 3, 6); blob(p, `iris${i}`, [s * 0.42, s * 0.42, s * 0.42], [f.x, f.y, f.z], flat([0x4a3a20, 0x2a4a5a, 0x3a4a2a][i % 3]), {}, 2, 5); });
}
export const LOWPOLY_RECIPES = [...RAPTORS.map(([id, draw]) => hovering(recipe(id, draw), 0.42)), recipe('mutant_mollusk', mollusk)];
void fur;
