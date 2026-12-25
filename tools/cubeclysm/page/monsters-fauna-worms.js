// Earthworms and their halves, graboids, the dark wyrm, the leech, slugs, snails, and the tadpole
// constrictor: soft bodies drawn along a curve.
import { V, area, bead, blob, blotches, chain, fur, flat, hit, hull, ink, ivory, limb, picture, plain, plate, rings, rng, shade, sides, skinPoint, spots, stripes, wrap } from './monsters-fauna-kit.js';
import { CatmullRomCurve3 } from 'three';

/** Rings along a smooth curve: radius(t) → r or [w, up, down]. */
function along(points, n, radius) {
  const c = new CatmullRomCurve3(points.map((q) => V(...q)));
  return Array.from({ length: n + 1 }, (_, i) => { const t = i / n, q = c.getPointAt(t), r = radius(t); return [q.x, q.y, q.z, ...(Array.isArray(r) ? r : [r, r])]; });
}
const PINK = 0xc07a74;
const wormSkin = (seed, color, n, ...ops) => picture(seed, plain(color, .08), area([0, 1, 0, .30], shade(color, .84), .8), area([0, 1, .76, 1], shade(color, 1.20), .7), rings(n, shade(color, .62), .75, 1), ...ops);
/** The raw end of a severed worm: ragged skin, red flesh, the dark gut. */
function cutEnd(p, name, [x, y, z], dir, r, seed) {
  const d = V(...dir).normalize(), c = V(x, y, z), u = V(0, 1, 0).cross(d).normalize(), v = d.clone().cross(u), rand = rng(seed);
  const q = (k, s) => { const e = c.clone().addScaledVector(d, k); return [e.x, e.y, e.z, r * s, r * s]; };
  wrap(p, name + '-flesh', [q(-r * .2, .97), q(r * .10, .90), q(r * .16, .60), q(-r * .02, .30)], picture(name, plain(0x9c2f30, .16), area([.55, 1, 0, 1], 0xc85a50), area([.86, 1, 0, 1], 0x3a1216)), 10);
  for (let i = 0; i < 9; i++) { const a = i * .698 + rand() * .3, e = c.clone().addScaledVector(u, Math.cos(a) * r * .92).addScaledVector(v, Math.sin(a) * r * .92); const f = e.clone().addScaledVector(d, r * (.25 + rand() * .35)).addScaledVector(e.clone().sub(c).normalize(), r * .06); chain(p, name + '-tatter' + i, [e.clone().addScaledVector(d, -r * .1).toArray(), f.toArray()], [r * .20, r * .03], fur(i % 2 ? 0xb06560 : 0x8a3032, name), 5); }
}
/** Turned earth: a ring of clods round a hole. */
function mound(p, r, h, seed, color = 0x5a4130, n = 13) {
  const rand = rng(seed);
  const top = []; for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6, s = r * (.92 + rand() * .2); top.push(V(Math.cos(a) * s, 0, Math.sin(a) * s), V(Math.cos(a) * s * .60, h * (.55 + rand() * .3), Math.sin(a) * s * .60)); }
  hull(p, 'earth', top, fur(color, seed));
  for (let k = 0; k < n; k++) { const a = k * 2.4, s = r * (.55 + rand() * .52), q = r * (.10 + rand() * .11); hull(p, 'clod' + k, Array.from({ length: 9 }, () => V(Math.cos(a) * s + (rand() - .5) * q * 2, Math.max(0, h * .62 * (1 - s / r * .55) + (rand() - .35) * q * 1.7), Math.sin(a) * s + (rand() - .5) * q * 2)), fur(shade(color, .8 + rand() * .45), seed + k)); }
}
const clods = (p, test, spec, r, color = 0x503a2a) => spec.forEach(([z, a], i) => { const h = skinPoint(p, test, z, a); if (h) hull(p, 'stuck-earth' + i, Array.from({ length: 9 }, (_, k) => { const b = k * .7 + i; return h.at.clone().add(V(Math.cos(b) * r * (.7 + (k % 3) * .25), Math.sin(k * 1.9) * r * .5, Math.sin(b) * r * (.7 + (k % 2) * .3))); }), fur(shade(color, .9 + (i % 3) * .1), 'clod' + i)); });

// --- snails and slugs -----------------------------------------------------------------------------

/** A coiled shell: the tube winds in on itself, its apex to the animal's right. o: turns, r, tube, spire, bands. */
function coil(p, name, [cx, cy, cz], { r = .22, tube = .13, turns = 2.7, spire = .20, grow = .52, paint, facets = 9, lean = .25 }) {
  const n = Math.round(turns * 9), rows = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, a = t * turns * 2 * Math.PI, k = Math.exp(-grow * a / Math.PI / 1.25), R = r * k, w = tube * k;
    // Opening low at the front, winding up over the back.
    rows.push([cx + spire * (1 - k) + lean * R * .2, cy - Math.cos(a) * R + 0, cz - Math.sin(a) * R * -1, w, w]);
  }
  wrap(p, name, rows, paint, facets);
}
const shellPaint = (seed, base, { bands = [], growth = .5, dark = shade(base, .6), extra = [] } = {}) => picture(seed, plain(base, .09), ...bands.map(([v, c, r = 1]) => stripes([v], c, { u0: 0, r })), (g) => { for (let i = 2; i < g.w; i += 4) if (g.r() < growth) g.line([[i / g.w, 0], [(i + 1) / g.w, .5], [i / g.w, 1]], .4, dark, .6); }, ...extra);
/** The foot, neck and horns shared by snails and slugs. o: length, w, high, color, neck lift. */
function gastropod(p, id, { L = .5, w = .13, h = .11, color, sole = shade(color, 1.3), lift = .10, horns = .16, marks = [], tail = 1, mantle, keel, sway = .06, eyes = 0x17151a }) {
  const x = (z) => sway * Math.sin(z * 5);
  const body = [[-L * .98, h * .55 + lift, .34, .42], [-L * .88, h * .60 + lift, .62, .72], [-L * .70, h * .60 + lift * .72, .70, .82], [-L * .46, h * .62 + lift * .25, .84, .92], [-L * .12, h * .60, 1, 1], [L * .28, h * .52, .92, .84], [L * .66 * tail, h * .36, .62, .50], [L * 1.0 * tail, h * .14, .16, .16]];
  wrap(p, 'body', body.map(([z, y, a, b]) => [x(z), y, z, w * a, h * b, h * b * .62]), picture(id, plain(color, .10), ...marks), 14);
  const foot = []; const zs = [-L * .86, -L * .5, 0, L * .45, L * .98 * tail];
  for (const s of [1, -1]) for (const z of s > 0 ? zs : [...zs].reverse()) foot.push([z, x(z) + s * w * (z < -L * .7 ? .55 : z > L * .9 ? .12 : 1.12 - Math.abs(z) * .5 / L)]);
  plate(p, 'foot', foot, (z, b) => [b, z < -L * .7 ? .010 + lift * .3 : .010, z], .016, fur(sole, id + 'sole'));
  for (const s of sides) {
    const hx = x(-L * .92), y0 = h * .62 + lift + h * .5;
    limb(p, 'eye-horn' + s, [[hx + s * w * .26, y0 - .02, -L * .90], [hx + s * w * .48, y0 + horns * .55, -L * .97], [hx + s * w * .66, y0 + horns, -L * 1.02]], [w * .15, w * .10, w * .09], fur(shade(color, 1.1), id), 6);
    blob(p, 'eye' + s, [w * .14, w * .14, w * .14], [hx + s * w * .67, y0 + horns + w * .05, -L * 1.03], flat(eyes), {}, 3, 7);
    limb(p, 'feeler' + s, [[hx + s * w * .20, h * .40 + lift, -L * .97], [hx + s * w * .34, h * .26 + lift, -L * 1.10]], [w * .09, w * .06], fur(shade(color, 1.1), id), 5);
  }
  if (mantle) wrap(p, 'mantle', mantle.map(([z, y, a, b]) => [x(z), y, z, w * a, h * b, h * .3]), picture(id + 'm', plain(shade(color, 1.05), .10), ...marks), 12);
  if (keel) for (let i = 0; i < 6; i++) { const z = L * (.10 + i * .14); const q = hit(p, 'body', V(x(z), 2, z), V(0, -1, 0)); if (q) hull(p, 'keel' + i, [V(x(z) - w * .12, q.at.y - .02, z - L * .08), V(x(z) + w * .12, q.at.y - .02, z - L * .08), V(x(z), q.at.y + keel, z), V(x(z + .06), q.at.y - .03, z + L * .13)], fur(shade(color, 1.1), id)); }
  return { x, h, w, L, lift };
}
const acidDrip = (p, points, color, size, fall) => { p.faunaFx = { kind: 'drip', points, color, size, drop: fall, n: 2 }; };
const fangs = (p, at, n, r, len, color = ivory) => { for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI, c = [at[0] + Math.cos(a) * r, at[1] + Math.sin(a) * r * .8, at[2]]; chain(p, 'fang' + i, [c, [at[0] + Math.cos(a) * r * .55, at[1] + Math.sin(a) * r * .45, at[2] - len]], [len * .22, .001], color, 5); } };

export const WORMS = {
  // Peeking out of the earth: an arch of pink rings with the pale saddle, in no hurry.
  worm: (p, id) => {
    mound(p, .62, .22, id);
    const body = along([[.02, .06, .20], [.0, .52, .16], [-.03, .94, .0], [.02, 1.02, -.32], [.10, .74, -.58], [.18, .46, -.74], [.22, .37, -.96]], 26, (t) => (t < .05 ? .165 : .172 * (t > .86 ? Math.cos((t - .86) * 9.2) * .98 : 1)) || .02);
    wrap(p, 'body', body, wormSkin(id, PINK, 30, area([.34, .52, 0, .82], 0xdba395), area([.34, .52, 0, .15], 0xc98f83)), 12);
    clods(p, 'body', [[.50, 40], [.42, -60], [.62, 20], [.86, -45]], .055);
  },
  // Out on the ground, whole, writhing in a loose S, wet earth sticking to it.
  worm_small: (p, id) => {
    const body = along([[-.50, .16, -.98], [-.26, .115, -.80], [.18, .11, -.70], [.42, .11, -.40], [.12, .11, -.12], [-.34, .11, .10], [-.40, .11, .46], [.02, .11, .62], [.40, .11, .80], [.52, .20, 1.05]], 40, (t) => .118 * Math.min(1, .35 + t * 7, .22 + (1 - t) * 5.5));
    wrap(p, 'body', body, wormSkin(id, 0xb86d66, 48, area([.22, .33, 0, 1], 0xdca08e), spots(40, [.8, 1.6], 0x57402f, [0, 1, 0, 1])), 12);
    clods(p, 'body', [[.10, 20], [.22, -50], [.36, 35], [.50, -20], [.63, 60], [.78, -15], [.92, 30]], .062);
  },
  // The front half, thrashing upright on its torn stump.
  halfworm: (p, id) => {
    const body = along([[.30, .185, .62], [.05, .18, .52], [-.26, .20, .24], [-.18, .30, -.10], [.12, .50, -.28], [.24, .78, -.42], [.10, .98, -.66], [-.04, .92, -.88]], 24, (t) => .182 * (t > .88 ? .32 + (1 - t) * 5.6 : 1));
    wrap(p, 'body', body, wormSkin(id, PINK, 26, area([.40, .56, 0, .85], 0xdba395), blotches(6, 4, 0x8c3a3a, [0, .22, 0, 1], .7)), 12);
    cutEnd(p, 'cut', [.36, .185, .645], [1, 0, .4], .178, id);
  },
  // The tail end of a smaller worm, curled into a C, tapering, both rings of raw flesh showing.
  halfworm_small: (p, id) => {
    const body = along([[-.34, .15, -.42], [.0, .14, -.52], [.34, .14, -.36], [.46, .14, .0], [.28, .14, .36], [-.06, .14, .46], [-.30, .19, .34], [-.38, .30, .20]], 24, (t) => .148 * (1 - t * .28) * (t > .9 ? .3 + (1 - t) * 7 : 1));
    wrap(p, 'body', body, wormSkin(id, 0xb86d66, 28, blotches(7, 3, 0x7c3232, [0, .3, 0, 1], .7), spots(20, [.8, 1.4], 0x57402f, [0, 1, 0, 1])), 12);
    cutEnd(p, 'cut', [-.35, .150, -.417], [-1, 0, .29], .145, id);
    clods(p, 'body', [[.2, 30], [.7, -30], [.85, 50]], .05);
  },
  worm_larva: (p, id) => {
    const body = along([[-.22, .15, -.52], [-.10, .060, -.38], [.16, .058, -.24], [.10, .058, -.04], [-.14, .058, .10], [-.04, .058, .30], [.18, .075, .42]], 26, (t) => .060 * Math.min(1, .4 + t * 6, .15 + (1 - t) * 4.5));
    wrap(p, 'body', body, picture(id, plain(0xe9e3d3, .06), area([0, 1, 0, .22], 0xf6f2e6, .8), rings(24, 0xb9ac98, .7), stripes([.62], 0xc99a80, { u0: .08, u1: .9, r: 1.2, alpha: .5 })), 10);
    blob(p, 'head-lobe', [.030, .026, .034], [-.224, .152, -.526], flat(0xd9b8a2), {}, 3, 8);
  },
  // Only the head shows: a column bursting from cracked earth, armoured beak, side mandibles, grasping tongues.
  graboid: (p, id) => {
    mound(p, 1.05, .34, id, 0x6b5138, 18);
    const body = along([[0, .05, .34], [0, .55, .30], [0, 1.00, .12], [0, 1.30, -.22], [0, 1.36, -.62]], 14, (t) => .46 - .04 * Math.sin(t * 3) + (t > .8 ? -.05 : 0));
    wrap(p, 'body', body, picture(id, plain(0xa06a5c, .12), area([0, 1, 0, .3], 0x7d5248, .8), area([0, 1, .7, 1], 0xc99a86, .8), rings(11, 0x5c3830, .9, 1.6), blotches(16, 4, [0x8a5a4c, 0x6d4940], [0, 1, 0, 1], .7)), 14);
    // Beak: one great upper shield, a lower jaw and two hinged side mandibles round a dark throat.
    const horn = picture(id + 'h', plain(0x5a4a42, .14), area([.7, 1, 0, 1], 0x3a302c), spots(24, [.8, 1.4], 0x7f6c5e, [0, .8, 0, .6]));
    wrap(p, 'upper-beak', [[0, 1.46, -.40, .47, .36, .04], [0, 1.50, -.72, .44, .34, .03], [0, 1.44, -1.04, .33, .27, .03], [0, 1.30, -1.30, .16, .17, .03], [0, 1.14, -1.42, .03, .04, .02]], horn, 12);
    wrap(p, 'throat', [[0, 1.30, -.55, .37, .24], [0, 1.27, -.85, .30, .20], [0, 1.25, -.90, .10, .08]], picture(id + 't', plain(0x6d2a2e, .15), area([.55, 1, 0, 1], 0x2a1014)), 12);
    wrap(p, 'lower-jaw', [[0, 1.08, -.40, .40, .06, .20], [0, 1.02, -.76, .32, .05, .16], [0, .99, -1.08, .18, .04, .11], [0, 1.01, -1.24, .03, .02, .03]], horn, 10);
    for (const s of sides) {
      limb(p, 'side-mandible' + s, [[s * .40, 1.24, -.48], [s * .58, 1.18, -.82], [s * .50, 1.14, -1.10], [s * .22, 1.13, -1.30]], [.15, .13, .09, .015], horn, 7);
      for (let i = 0; i < 4; i++) { chain(p, `beak-tooth${s}${i}`, [[s * (.36 - i * .07), 1.42 - i * .02, -.78 - i * .14], [s * (.33 - i * .07), 1.26 - i * .02, -.80 - i * .14]], [.040, .002], ivory, 5); }
      // Blunt spines down the sides that push it through soil.
      for (let k = 0; k < 4; k++) { const h = hit(p, 'body', V(s * 3, .52 + k * .20, .30 - k * .10), V(-s, 0, 0)); if (h) chain(p, `side-spine${s}${k}`, [h.at.toArray(), h.at.clone().add(V(s * .19, .02, .10)).toArray()], [.075, .012], fur(0x4b3c35, id), 6); }
    }
    for (const [i, [x, y]] of [[-.16, -.06], [.02, .10], [.17, -.02]].entries()) {
      const q = [[x * .7, 1.26 + y, -.82], [x * 1.3, 1.22 + y * 1.6, -1.22], [x * 2.0, 1.12 + y * 2.4, -1.56]];
      limb(p, 'tongue' + i, [...q, [x * 2.3, 1.10 + y * 2.8, -1.74]], [.062, .056, .064, .03], picture(id + 'tg' + i, plain(0xb04a4c, .12), area([.6, .78, 0, 1], 0xd98a78)), 7);
      for (const f of [-1, 1]) chain(p, `tongue-fang${i}${f}`, [[x * 2.3, 1.10 + y * 2.8 + f * .02, -1.72], [x * 2.35, 1.10 + y * 2.8 + f * .055, -1.86]], [.020, .001], ivory, 4);
    }
  },
  // A trunk of the same hide lying open at both ends, spines digging, one end lifted.
  halfworm_graboid: (p, id) => {
    const body = along([[-.30, .52, -.95], [-.05, .42, -.58], [.18, .40, -.10], [.02, .40, .40], [-.32, .40, .78], [-.52, .44, 1.12]], 16, (t) => .40 + .03 * Math.sin(t * 9));
    wrap(p, 'body', body, picture(id, plain(0xa06a5c, .12), area([0, 1, 0, .3], 0x7d5248, .8), area([0, 1, .7, 1], 0xc99a86, .8), rings(12, 0x5c3830, .9, 1.6), blotches(14, 5, [0x8a5a4c, 0x7a2f2c], [0, 1, 0, 1], .7)), 14);
    cutEnd(p, 'front-cut', [-.32, .535, -.99], [-.55, .28, -1], .40, id);
    cutEnd(p, 'rear-cut', [-.55, .445, 1.16], [-.5, .1, 1], .39, id + 'b');
    for (const s of sides) for (let k = 0; k < 6; k++) { const z = -.62 + k * .28, h = hit(p, 'body', V(s * 3, .40, z), V(-s, 0, 0)); if (h) chain(p, `side-spine${s}${k}`, [h.at.toArray(), h.at.clone().add(V(s * .18, -.05, .12)).toArray()], [.075, .012], fur(0x4b3c35, id), 6); }
  },
  // Reared up: a round gaping mouth ringed with daggers, slick blue-black flesh, slime bubbling and dripping.
  dark_wyrm: (p, id) => {
    const body = along([[.42, .16, 1.22], [.02, .17, 1.10], [-.34, .19, .78], [-.18, .20, .36], [.22, .24, .12], [.20, .48, -.16], [.0, .82, -.30], [-.03, .98, -.62]], 26, (t) => (t < .3 ? .05 + t * .48 : .194 + .02 * Math.sin(t * 14)) + (t > .9 ? (t - .9) * .55 : 0));
    wrap(p, 'body', body, picture(id, plain(0x26365c, .14), area([0, 1, 0, .22], 0x3c5c96, .8), area([0, 1, .74, 1], 0x4a5a86, .8), rings(24, 0x131a30, .9, 1.2), spots(50, [.7, 1.3], 0x6fa6e6, [0, 1, 0, .7])), 14);
    const c = [-.035, .985, -.66];
    wrap(p, 'mouth-ring', [[c[0], c[1], c[2] + .06, .245, .245], [c[0], c[1] - .008, c[2] - .03, .262, .262], [c[0], c[1] - .012, c[2] - .07, .215, .215], [c[0], c[1] - .008, c[2] - .02, .165, .165]], picture(id + 'm', plain(0x4a6aa8, .10), area([.62, 1, 0, 1], 0x5a2036)), 14);
    blob(p, 'gullet', [.185, .185, .02], [c[0], c[1] - .008, c[2] - .048], flat(0x12080f), {}, 4, 12);
    for (const [ring, r, len, n] of [[0, .205, .16, 12], [1, .150, .11, 9]]) for (let i = 0; i < n; i++) { const a = (i + ring * .5) / n * 2 * Math.PI; chain(p, `dagger${ring}${i}`, [[c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, c[2] - .058], [c[0] + Math.cos(a) * r * .62, c[1] + Math.sin(a) * r * .62, c[2] - .058 - len]], [len * .16, .001], ivory, 5); }
    for (const [i, [z, a, r]] of [[.10, 0, .045], [.22, 40, .055], [.30, -50, .04], [.42, 15, .06], [.55, -35, .05], [.66, 55, .045], [.78, -10, .05], [.88, 30, .035]].entries()) { const h = skinPoint(p, 'body', z, a); if (h) bead(p, 'slime-bubble' + i, h, r, flat(0x6fb0f0), { sink: .25, opts: { glass: true } }); }
    for (const [i, s] of [-1, 1, 0].entries()) limb(p, 'slime-string' + i, [[c[0] + s * .15, c[1] - .20, c[2] - .02], [c[0] + s * .16, c[1] - .32, c[2] - .03], [c[0] + s * .15, c[1] - .42 + Math.abs(s) * .05, c[2] - .02]], [.026, .016, .020], flat(0x4f8fdc), 6);
    acidDrip(p, [[c[0] - .15, c[1] - .42, c[2] - .02], [c[0], c[1] - .42, c[2] - .02]], 0x4f8fdc, .035, .45);
  },
  // Five feet of wet pink ribbon: suckers at both ends, the front one raised and searching.
  nether_leech: (p, id) => {
    const body = along([[.16, .11, .96], [-.16, .13, .70], [-.26, .15, .34], [.06, .16, .02], [.22, .20, -.32], [.04, .40, -.56], [-.06, .56, -.74]], 24, (t) => { const w = t < .12 ? .10 + t * .9 : .215 - (t - .12) * .13; return [w, w * .62, w * .55]; });
    wrap(p, 'body', body, picture(id, plain(0xc9718a, .09), area([0, 1, 0, .16], 0x9c4766, .8), area([0, 1, .72, 1], 0xe6a8b4, .8), stripes([.26, .44], 0x7d3352, { u0: .04, r: .9 }), rings(38, 0xa24f6c, .5), spots(26, [.7, 1.2], 0xf2ccd6, [0, 1, 0, .6])), 14);
    const c = [-.075, .585, -.775];
    wrap(p, 'mouth-sucker', [[c[0], c[1] - .01, c[2] + .05, .11, .08], [c[0], c[1], c[2] - .01, .150, .125], [c[0], c[1], c[2] - .035, .115, .095], [c[0], c[1], c[2] - .005, .070, .055]], picture(id + 's', plain(0xe09aaa, .08), area([.62, 1, 0, 1], 0x5e1c30)), 12);
    fangs(p, [c[0], c[1], c[2] - .012], 3, .060, .055);
    wrap(p, 'tail-sucker', [[.18, .10, .98, .07, .06], [.24, .055, 1.05, .13, .05], [.25, .020, 1.06, .16, .02]], picture(id + 't', plain(0xb35d78, .08)), 12);
    // The slime it is covered in, and the puddle it leaves.
    plate(p, 'slime-puddle', [[-1.0, -.10], [-.6, -.30], [-.1, -.30], [.4, -.42], [.9, -.24], [1.12, .06], [.84, .30], [.3, .12], [-.2, .32], [-.55, .22]], (z, x) => [x, .010, z * .92], .016, flat(0xf0c6d4), { glass: true });
    for (const [i, [z, a]] of [[.2, 0], [.36, 60], [.5, -50], [.66, 25], [.82, -30]].entries()) { const h = skinPoint(p, 'body', z, a); if (h) bead(p, 'slime' + i, h, .045, flat(0xf6d6e0), { sink: .3, opts: { glass: true } }); }
  },
  // No natural maggot: a fat brown grub heaving in waves, jaws like shears, hooks under the body.
  carrion_grub: (p, id) => {
    const wave = [1.12, .92, 1.16, .94, 1.12, .90, 1.02, .82, .62], z0 = -.62;
    wave.forEach((k, i) => {
      const z = z0 + i * .165, r = .245 * k, y = .235 + .02 * Math.sin(i * 1.7), x = .05 * Math.sin(i * .8);
      wrap(p, 'segment' + i, [[x, y, z - .10, r * .72, r * .70], [x, y, z - .045, r, r * .96], [x, y, z + .045, r * .98, r * .94], [x, y, z + .10, r * .70, r * .68]], picture(id + i, plain(i % 2 ? 0x7a5233 : 0x916440, .12), area([0, 1, 0, .20], 0x5b3b25, .8), area([0, 1, .76, 1], 0xb88f66, .8), spots(8, [.9, 1.5], 0x4a2e1d, [.1, .9, .1, .6])), 12);
      for (const s of sides) { chain(p, `ground-hook${s}${i}`, [[x + s * r * .62, y - r * .62, z], [x + s * r * .86, y - r * .98, z - .03], [x + s * r * .70, .004, z - .07]], [.034, .022, .002], fur(0x35231a, id), 5); if (i % 2 === 0) chain(p, `bristle${s}${i}`, [[x + s * r * .7, y + r * .60, z], [x + s * r * 1.15, y + r * 1.05, z + .04]], [.014, .001], ink, 4); }
      if (i % 2) blob(p, 'vent' + i, [.02, .034, .034], [x + r * .93, y + .04, z], fur(0xc98a4a, id), {}, 3, 7);
    });
    wrap(p, 'head', [[0, .24, -.93, .08, .07], [0, .25, -.86, .15, .14], [0, .25, -.74, .175, .165]], picture(id + 'h', plain(0x4b2d1c, .12)), 10);
    for (const s of sides) { limb(p, 'shear' + s, [[s * .08, .21, -.90], [s * .20, .19, -1.02], [s * .13, .17, -1.16], [s * .01, .165, -1.18]], [.050, .046, .026, .003], fur(0x20140f, id), 6); blob(p, 'eye' + s, [.018, .024, .022], [s * .125, .30, -.87], flat(0xd9963a), {}, 3, 7); }
    for (let i = 0; i < 6; i++) { const a = i * 1.047; chain(p, 'gore-fang' + i, [[Math.cos(a) * .055, .215 + Math.sin(a) * .045, -.92], [Math.cos(a) * .03, .215 + Math.sin(a) * .025, -.985]], [.013, .001], ivory, 4); }
  },
  // Slick black-green, no eyes, no mouth; three long pseudopods throw it along, steam pours off.
  tadpole_grabber: (p, id) => {
    wrap(p, 'body', along([[0, .30, -.46], [0, .32, -.34], [0, .33, -.10], [0, .30, .16], [.02, .27, .44], [.07, .28, .74], [.05, .34, 1.02]], 16, (t) => { const r = .175 * Math.min(1, .30 + t * 4.2) * (t > .42 ? 1 - (t - .42) * 1.52 : 1); return [r * .9, r, r]; }), picture(id, plain(0x24352a, .16), area([0, 1, 0, .12], 0x4f7a5a, .8), area([0, 1, .74, 1], 0x435a41, .8), spots(30, [.6, 1.1], 0x6d9a72, [0, 1, 0, .7])), 12);
    plate(p, 'tail-fin', [[.36, -.09], [.70, -.17], [1.10, -.10], [1.26, .06], [1.10, .16], [.74, .15], [.36, .09]], (z, y) => [.02 + .05 * Math.max(0, z - .3), .29 + y, z], .012, picture(id + 'f', plain(0x35503c, .12), (g) => { for (let i = 1; i < g.w; i += 4) g.rect(i / g.w, 0, 1 / g.w, 1, 0x1d2b22, .7); }));
    const arm = picture(id + 'a', plain(0x2c4032, .14), area([0, 1, 0, .16], 0x5a8a66, .7), rings(16, 0x18241c, .8), area([.86, 1, 0, 1], 0x5a7a58));
    [[[.08, .30, -.22], [.34, .52, -.42], [.60, .34, -.66], [.70, .05, -.92], [.62, .035, -1.14], [.44, .05, -1.22]], [[-.08, .30, -.20], [-.38, .48, -.26], [-.66, .24, -.36], [-.84, .035, -.58], [-1.00, .035, -.42]], [[0, .24, .06], [-.24, .34, .28], [-.44, .20, .52], [-.62, .032, .80], [-.52, .032, 1.04]]].forEach((q, i) => wrap(p, 'pseudopod' + i, along(q, 14, (t) => .066 * (1 - t * .72) + (t > .85 ? .012 : 0)), arm, 8));
    p.faunaFx = { kind: 'puff', points: [[0, .52, -.12], [.05, .46, .28], [-.40, .50, -.24]], color: 0xdfe6e2, size: .11, rise: .50, n: 3 };
  },

  // --- molluscs ---
  // Olive pond snail: rounded short-spired shell with a horny trapdoor, thin feelers with eyes at their base.
  snail_river: (p, id) => {
    gastropod(p, id, { color: 0x6c6250, L: .36, w: .105, h: .10, lift: .02, horns: .035, tail: .85, marks: [spots(24, [.6, 1], 0x3d382c, [0, 1, 0, .6])] });
    for (const s of sides) antenna(p, 'thread-feeler' + s, [[s * .04, .13, -.35], [s * .14, .17, -.50], [s * .17, .12, -.62]], .016, 0x6c6250);
    coil(p, 'shell', [-.03, .30, .03], { r: .13, tube: .155, turns: 3.2, spire: .30, grow: .42, paint: shellPaint(id, 0x857448, { bands: [[.25, 0x4a4a2a, 1.4], [.5, 0x4a4a2a, 1]], dark: 0x3f4a2a, growth: .8 }) });
    blob(p, 'operculum', [.085, .018, .070], [-.02, .125, .27], fur(0x8a5a34, id), {}, 3, 9);
  },
  // Woodland snail: tan spiral with a dark band and a white lip.
  snail_forest: (p, id) => {
    gastropod(p, id, { color: 0x9a8468, L: .54, w: .125, h: .11, lift: .15, horns: .19, marks: [(g) => { for (let j = 0; j < g.h; j += 3) for (let i = (j % 2) * 2; i < g.w; i += 4) g.px(i, j, 0x7b6750, .8); }] });
    coil(p, 'shell', [-.03, .36, .10], { r: .165, tube: .150, turns: 2.9, spire: .20, paint: shellPaint(id, 0xb98a52, { bands: [[.18, 0x5c351d, 1.6], [.46, 0x7a4a28, .9]], extra: [area([0, .035, 0, 1], 0xf0e2c8)] }) });
  },
  // As large as a person: whorls worn and chipped, acid running from mouth and sole.
  snail_small: (p, id) => {
    const acid = flat(0xa9c23e);
    gastropod(p, id, { color: 0x7d6a4c, L: .62, w: .165, h: .135, lift: .26, horns: .21, marks: [blotches(14, 4, [0x5f4e37, 0x96825e], [0, 1, 0, .8]), area([0, 1, .84, 1], 0xa3b04a)] });
    coil(p, 'shell', [-.05, .46, .18], { r: .20, tube: .185, turns: 2.8, spire: .24, paint: shellPaint(id, 0x7a4f34, { bands: [[.2, 0x40261a, 2], [.62, 0xa87a4a, 1.2]], growth: .9, extra: [blotches(10, 3, 0x9c8460, [0, 1, 0, 1], .6)] }) });
    fangs(p, [0, .315, -.625], 7, .060, .055);
    blob(p, 'mouth', [.070, .052, .02], [0, .315, -.612], flat(0x2c1a18), {}, 3, 9);
    for (const [i, [x, y, z, l]] of [[-.04, .27, -.62, .12], [.05, .27, -.62, .17], [-.17, .05, -.1, .04], [.18, .05, .12, .04]].entries()) limb(p, 'acid-string' + i, [[x, y, z], [x * 1.03, y - l * .6, z], [x * 1.03, y - l, z]], [.018, .011, .017], acid, 5);
    plate(p, 'acid-pool', [[-.66, -.10], [-.4, -.26], [.1, -.29], [.5, -.18], [.62, .06], [.4, .24], [-.1, .30], [-.5, .20]], (z, x) => [x, .006, z], .010, acid, { glass: true });
    acidDrip(p, [[-.04, .15, -.62], [.05, .10, -.62]], 0xa9c23e, .030, .10);
  },
  // Just out of the egg: a glassy cap of a single whorl on a pale body with a large head.
  snail_larva: (p, id) => {
    gastropod(p, id, { color: 0xc3b294, L: .30, w: .115, h: .105, lift: .06, horns: .13, tail: .8, marks: [spots(16, [.6, .9], 0x9a8a6c, [0, 1, 0, .6])] });
    coil(p, 'shell', [-.02, .235, .05], { r: .070, tube: .135, turns: 1.55, spire: .12, grow: .38, paint: shellPaint(id, 0xd9b783, { growth: .3, bands: [[.3, 0xb98c56, 1]] }), facets: 10 });
    blob(p, 'yolk', [.05, .045, .05], [.05, .33, .04], fur(0xe8d39c, id), {}, 3, 8);
  },
  // House-sized shell: ridged and thorned whorls overgrown with moss, a wall of a foot, acid behind it.
  snail_giant: (p, id) => {
    gastropod(p, id, { color: 0x5b4c3c, L: .66, w: .205, h: .15, lift: .18, horns: .20, marks: [blotches(20, 5, [0x43382c, 0x74634c], [0, 1, 0, .8])] });
    coil(p, 'shell', [-.07, .54, .16], { r: .245, tube: .230, turns: 3.0, spire: .32, paint: shellPaint(id, 0x5d4a3a, { bands: [[.12, 0x8c7a5a, 1.4], [.36, 0x382a22, 2.4], [.7, 0x8c7a5a, 1.2]], growth: 1, extra: [blotches(16, 4, [0x5f7240, 0x4b5f35], [0, 1, 0, .55])] }) });
    for (let i = 0; i < 11; i++) { const a = -.7 + i * .42, h = hit(p, 'shell', V(-.10 + (i % 2) * .16, .54 + Math.cos(a) * 2, .16 + Math.sin(a) * 2), V(0, -Math.cos(a), -Math.sin(a))); if (h && h.at.y > .25) chain(p, 'shell-thorn' + i, [h.at.toArray(), h.at.clone().addScaledVector(h.n, .13).toArray()], [.055, .004], fur(0x9a8562, id), 6); }
    fangs(p, [.02, .265, -.665], 9, .075, .06);
    blob(p, 'mouth', [.085, .060, .02], [.02, .265, -.650], flat(0x2c1a18), {}, 3, 9);
    plate(p, 'acid-trail', [[-.5, -.22], [.2, -.32], [.8, -.24], [1.25, -.14], [1.32, .08], [.9, .22], [.2, .34], [-.45, .26]], (z, x) => [x, .006, z * .84], .010, flat(0xa9c23e), { glass: true });
    for (const [i, [x, z]] of [[-.10, .72], [.10, .86], [0, 1.0]].entries()) blob(p, 'acid-bubble' + i, [.045, .03, .045], [x, .012, z], flat(0xc6dc5a), {}, 3, 8);
    acidDrip(p, [[-.20, .10, -.1], [.21, .10, .15]], 0xa9c23e, .028, .08);
  },
  slug_forest: (p, id) => gastropod(p, id, {
    color: 0x8f5f38, L: .60, w: .125, h: .125, lift: .06, horns: .15, sole: 0xc99a6a, tail: 1.05, keel: 0,
    marks: [(g) => { for (let j = 1; j < g.h; j += 3) for (let i = 0; i < g.w; i++) if ((i + j) % 5) g.px(i, j, 0x6d4528, .7); }], mantle: [[-.44, .145, .60, .70], [-.34, .150, .92, .95], [-.16, .140, 1.02, 1.02], [-.02, .120, .90, .90], [.03, .115, .60, .70]],
  }),
  // Man-sized: ropes of mucus, venom running from a slit mouth.
  slug_small: (p, id) => {
    gastropod(p, id, { color: 0x6a5230, L: .66, w: .185, h: .175, lift: .14, horns: .19, sole: 0xa88a52, keel: .05, marks: [stripes([.30, .52], 0x3d2d1b, { u0: .3, r: 1.4, wave: .02 }), blotches(12, 4, [0x4a3821, 0x8a7046], [.2, 1, 0, .7])], mantle: [[-.48, .235, .62, .72], [-.36, .225, .94, .96], [-.16, .175, 1.05, 1.02], [0, .150, .94, .92], [.06, .140, .60, .70]] });
    blob(p, 'breathing-hole', [.02, .040, .048], [.182, .20, -.10], flat(0x1f150f), {}, 3, 8);
    blob(p, 'mouth', [.085, .040, .025], [-.02, .185, -.650], flat(0x33191c), {}, 3, 9);
    for (const s of sides) { limb(p, 'venom' + s, [[s * .05 - .02, .165, -.655], [s * .055 - .02, .10, -.66], [s * .05 - .02, .055, -.655]], [.016, .010, .015], flat(0x7fb04a), 5); chain(p, 'mouth-hook' + s, [[s * .06 - .02, .205, -.655], [s * .035 - .02, .15, -.70]], [.018, .001], ivory, 5); }
    for (const [i, [z, a, r]] of [[.25, 20, .05], [.42, -45, .06], [.56, 30, .05], [.68, -20, .055], [.80, 10, .04]].entries()) { const h = skinPoint(p, 'body', z, a); if (h) bead(p, 'mucus' + i, h, r, flat(0xd8d6a0), { sink: .32, opts: { glass: true } }); }
    acidDrip(p, [[-.07, .06, -.655], [.03, .06, -.655]], 0x7fb04a, .026, .05);
  },
  // Pale, glassy, stubby: gut line showing through, no mantle fold yet.
  slug_larva: (p, id) => { gastropod(p, id, { color: 0xcdbfa8, L: .34, w: .115, h: .110, lift: .035, horns: .085, tail: .9, marks: [stripes([.34], 0x9a7f62, { u0: .15, r: 1.6, alpha: .7 }), spots(10, [.6, .9], 0xa8957a, [0, 1, 0, .4])] }); blob(p, 'forming-mantle', [.085, .050, .10], [0, .125, -.08], fur(0xe0d5c2, id), {}, 4, 9); },
  // Leopard slug grown to a vehicle: black rosettes and streaks, a fanged maw held open, glittering trail.
  slug_giant: (p, id) => {
    gastropod(p, id, { color: 0xa58e6c, L: .72, w: .215, h: .19, lift: .20, horns: .20, sole: 0xd8c7a2, keel: .06, sway: .10, marks: [stripes([.10, .28, .46, .62], 0x2b221b, { u0: .46, r: 1.6, broken: .30, wave: .02 }), blotches(14, 3, 0x2b221b, [.04, .46, 0, .6])], mantle: [[-.50, .300, .58, .70], [-.36, .270, .94, .96], [-.14, .200, 1.05, 1.02], [.04, .165, .94, .92], [.10, .150, .60, .70]] });
    const c = [-.035, .275, -.735];
    wrap(p, 'maw', [[c[0], c[1], c[2] + .10, .125, .115], [c[0], c[1], c[2] + .01, .140, .130], [c[0], c[1], c[2] - .02, .110, .100], [c[0], c[1], c[2] + .03, .070, .060]], picture(id + 'm', plain(0xb08f74, .1), area([.52, 1, 0, 1], 0x4a1a22)), 12);
    fangs(p, [c[0], c[1], c[2] - .010], 10, .100, .085);
    plate(p, 'slime-trail', [[-.4, -.24], [.2, -.30], [.9, -.22], [1.5, -.12], [1.55, .10], [.9, .24], [.2, .32], [-.4, .26]], (z, x) => [x + .05 * Math.sin(z * 4), .006, z * .86], .010, picture(id + 't', plain(0xdfe3c8, .10), spots(20, [.6, 1], 0xffffff, [0, 1, 0, 1])), { glass: true });
    for (const s of sides) limb(p, 'venom' + s, [[c[0] + s * .07, c[1] - .09, c[2] - .02], [c[0] + s * .075, c[1] - .18, c[2] - .02], [c[0] + s * .07, c[1] - .235, c[2] - .015]], [.018, .011, .017], flat(0x7fb04a), 5);
    acidDrip(p, sides.map((s) => [c[0] + s * .07, c[1] - .235, c[2] - .015]), 0x7fb04a, .030, .04);
  },
};
function antenna(p, name, joints, r, color) { limb(p, name, joints, joints.map((_, i) => r * (1 - i * .4)), fur(color, name), 5); }
