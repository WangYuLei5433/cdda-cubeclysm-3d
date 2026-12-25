// Parts shared by the arthropods: jointed legs, overlapping back plates, compound eyes, veined wings.
import { V, area, blob, chain, flat, limb, mix, picture, plain, plate, shade, sides, wrap } from './monsters-fauna-kit.js';

/** Chitin: a glossy light edge on the back, darker below, speckled. */
export const chitin = (seed, color, ...ops) => picture(seed, plain(color, .10), area([0, 1, 0, .10], shade(color, 1.18)), area([0, 1, .72, 1], shade(color, .72)), ...ops);
/** Leg picture: dark joints at the fractions `joints`, optional bands. */
export const legPaint = (seed, color, { joints = [.33, .66], dark = shade(color, .62), bands = 0, band = dark } = {}) => picture(seed, plain(color, .10), (g) => {
  for (let k = 0; k < bands; k++) g.rect((k + .5) / bands, 0, .42 / bands, 1, band);
  for (const j of joints) g.rect(j - .02, 0, .04, 1, dark);
  g.rect(.93, 0, .07, 1, dark);
});
/** A jointed leg on side `s`: joints as [out, y, z]; bulges in the first half of every segment. */
export function leg(p, name, s, joints, radii, paint, { spines = 0, spine = .05, color = 0x3a2e28, facets = 6, claw = 0 } = {}) {
  const q = [], r = [];
  joints.forEach((j, i) => {
    if (i) { const a = joints[i - 1]; q.push([s * (a[0] + (j[0] - a[0]) * .35), a[1] + (j[1] - a[1]) * .35, a[2] + (j[2] - a[2]) * .35]); r.push(radii[i - 1] * 1.12); }
    q.push([s * j[0], j[1], j[2]]); r.push(radii[i] ?? radii.at(-1));
  });
  limb(p, name, q, r, paint, facets);
  if (spines) { // along the last long segment, pointing back and down
    const n = joints.length, a = joints[n - 3], b = joints[n - 2], k = flat(color);
    for (let i = 0; i < spines; i++) { const t = (i + .6) / spines, c = [s * (a[0] + (b[0] - a[0]) * t), a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; chain(p, name + '-spine' + i, [c, [c[0] + s * spine * .35, c[1] - spine * .2, c[2] + spine]], [radii[1] * .36, .001], k, 4); }
  }
  if (claw) for (const w of [-1, 1]) { const e = joints.at(-1); chain(p, name + '-claw' + w, [[s * e[0], e[1] + .004, e[2]], [s * e[0] + w * claw * .5, .004, e[2] - claw]], [radii.at(-1) * .9, .001], flat(color), 4); }
}
/** Three pairs of walking legs from a list of [root z, knee [out, y, z], shin…] rows; same on both sides. */
export function walk(p, rows, radii, paint, opts = {}) { for (const s of sides) rows.forEach((row, i) => leg(p, `leg${s}${i}`, s, row, radii, paint, opts)); }

/** Overlapping plates along a body: rings [y, z, half width, height, belly] between which each plate flares back over the next. */
export function tergites(p, name, rows, paint, { flare = 1.07, lap = .3, facets = 12, x = () => 0 } = {}) {
  for (let i = 1; i < rows.length; i++) {
    const [y0, z0, w0, h0, b0 = h0 * .6] = rows[i - 1], [y1, z1, w1, h1, b1 = h1 * .6] = rows[i], d = z1 - z0;
    wrap(p, name + i, [[x(z0), y0, z0, w0 * .94, h0 * .92, b0 * .94], [x(z0), y0, z0 + d * .25, w0 * 1.01, h0 * 1.01, b0], [x(z1), y1, z1, w1 * flare, h1 * flare, b1 * 1.02], [x(z1), y1, z1 + d * lap, w1 * .88, h1 * .80, b1 * .9]], typeof paint === 'function' && paint.length === 1 ? paint(i) : paint, facets);
  }
}
/** A big eye of many facets. */
export function facetEye(p, name, c, r, color = 0x8c2b22, opts = {}) {
  const [rx, ry, rz] = Array.isArray(r) ? r : [r * .7, r, r];
  blob(p, name, [rx, ry, rz], c, (ctx, x, y, w, h, side) => picture(name + side, plain(color, .14), (g) => { for (let j = 0; j < g.h; j += 2) for (let i = (j / 2) % 2; i < g.w; i += 2) g.px(i, j, shade(color, 1.45)); })(ctx, x, y, w, h), opts, 5, 10);
}
export const antenna = (p, name, joints, r, color, facets = 5) => limb(p, name, joints, joints.map((_, i) => Math.max(.0015, r * (1 - i / (joints.length - .7)))), picture(name, plain(color, .12)), facets);

/**
 * Wing membrane with veins: `veins` lines [[u, v], …] in fractions of the wing's picture, cells between.
 */
export const wingPaint = (seed, color, vein, veins, ...ops) => picture(seed, plain(color, .05), ...ops, (g) => { for (const l of veins) g.line(l, .55, vein); });
export const veinFan = (n = 6, cross = 4) => [
  ...Array.from({ length: n }, (_, i) => [[0, .5 + (i / (n - 1) - .5) * .18], [.5, .5 + (i / (n - 1) - .5) * .62], [1, .5 + (i / (n - 1) - .5) * .96]]),
  ...Array.from({ length: cross }, (_, i) => [[.25 + i * .7 / cross, .12], [.28 + i * .7 / cross, .5], [.25 + i * .7 / cross, .88]]),
];
/**
 * A wing in space: outline in fractions [along 0–1, across −.5…+.5] from `root` towards `tip`, `chord`
 * the direction of the trailing edge (its length = the wing's width), sagging by `droop`.
 */
export function wing(p, name, root, tip, chord, outline, paint, { thick = .008, glass = false, droop = 0, opts = {} } = {}) {
  const a = V(...tip).sub(V(...root)), c = V(...chord), r = V(...root);
  plate(p, name, outline, (u, v) => { const q = r.clone().addScaledVector(a, u).addScaledVector(c, -v); return [q.x, q.y - droop * u * u, q.z]; }, thick, paint, { ...(glass ? { glass: true } : {}), ...opts });
}
/** Grubs: soft segments along a curved spine [x, y, z], radii per ring from `radius(t)`, a crease between. */
export function grub(p, name, spine, n, radius, paint, { crease = .84, facets = 12, flat: low = .9 } = {}) {
  const out = [], at = (t) => { const k = t * (spine.length - 1), i = Math.min(spine.length - 2, Math.floor(k)), f = k - i, s = [spine[Math.max(0, i - 1)], spine[i], spine[i + 1], spine[Math.min(spine.length - 1, i + 2)]]; return [0, 1, 2].map((c) => .5 * (2 * s[1][c] + (s[2][c] - s[0][c]) * f + (2 * s[0][c] - 5 * s[1][c] + 4 * s[2][c] - s[3][c]) * f * f + (3 * s[1][c] - s[0][c] - 3 * s[2][c] + s[3][c]) * f ** 3)); };
  for (let i = 0; i < n; i++) for (const [f, k] of [[.02, crease], [.30, 1], [.72, 1]]) { const t = (i + f) / n, r = radius(t) * k; out.push([...at(t), r, r * low]); }
  const r = radius(1) * .5; out.push([...at(1), r, r * low]);
  wrap(p, name, out, paint, facets);
  return (t) => { const q = at(t), b = at(Math.min(1, t + .02)), a = at(Math.max(0, t - .02)); return { at: q, r: radius(t), d: V(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize() }; };
}
export { mix };
