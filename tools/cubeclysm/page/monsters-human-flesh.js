// Human parts for the flesh monsters (monsters-human-flesh-*.js): heads with a painted face, arms with
// hands, legs with feet, guts and organs, all low-poly under one painted skin. Millimetres, front to −z.
import { TAU, V, creature, polar, within } from './monsters-strange-kit.js';
import { blots, dots, end, fibres, hide, lump, more, segs, shade, vessels, wet, worm } from './monsters-strange-skin.js';

/**
 * creature() of the strange kit, with every facet of more than four corners cut into triangles: the
 * atlas draws only the first four corners, which left the round ends of limbs open.
 */
export const being = (id, draw, source, opts) => creature(id, (c, r, k) => {
  draw(c, r, k);
  for (const b of c.p.blocks) b.faces = b.faces?.flatMap((f) => (f.p.length <= 4 || !f.uv ? [f] : f.p.slice(2).map((_, i) => ({ ...f, p: [f.p[0], f.p[i + 1], f.p[i + 2]].map((q) => q.clone()), uv: [f.uv[0], f.uv[i + 1], f.uv[i + 2]] }))));
}, source, opts);

/** Dead skin in one tone: bruises, vessels, sores. */
export const skin = (hex, sore = 0x9a3a34) => hide(hex, [blots(5, [shade(hex, .78), shade(hex, 1.12)], { size: .09, a: .6 }), vessels(3, shade(hex, .62), { a: .6 }), blots(3, sore, { size: .045, a: .85 })]);
export const SKINS = [0xc9a083, 0xa8a884, 0xd8b69c, 0x9c7458, 0xb48c86, 0x8f9a86].map((k) => skin(k));
/** Take most of the grain out of a hide: smooth plastic. */
export const smooth = (a = .7) => (g) => { for (let j = 0; j < g.h; j++) for (let i = 0; i < g.w; i++) { const v = j / g.h; g.px(i, j, shade(g.hex, v < .2 ? 1.05 : v > .85 ? .86 : 1), a); } };
export const RAW = hide(0xb5443c, [fibres(46, [.66, 1.38, .82, 1.2]), blots(4, 0xdcaa88, { size: .05, a: .7 }), wet(14)]);
export const GORE = hide(0xa23a38, [blots(12, [0x762630, 0xcc6a5c, 0xd89a80], { size: .07, a: .75 }), vessels(6, 0x561826), wet(20)]);
export const BONE = hide(0xded0a8, [fibres(24, [.76, 1.14]), blots(3, 0xb89a68, { size: .04, a: .5 })]);
export const GUT = hide(0xd8968a, [segs(15, .7), vessels(3, 0x9a3a44, { a: .7 }), wet(12)]);
export const ORGANS = {
  liver: hide(0x8a3c34, [blots(5, [0x6a2a28, 0xa85046], { size: .09 }), wet(9)]), lung: hide(0xdc929a, [dots(26, [0xb8606e, 0xeeb8b8], { r: [.01, .03] }), vessels(4, 0x9a3a50)]), stomach: hide(0xd8a878, [vessels(5, 0xa04a3c), wet(8)]),
  heart: hide(0xb23034, [blots(4, 0xe0b070, { size: .07 }), vessels(6, 0x4a3a72, { r: .9 }), wet(10)]), kidney: hide(0x9a4438, [wet(7), blots(2, 0xc87860, { size: .08 })]), fat: hide(0xe4c67e, [dots(24, [0xc8a456, 0xf2dc9c], { r: [.012, .03] })]),
};
/** Cloth over the first part of a limb, in a ragged end. */
export const sleeve = (h, k, to = .5) => more(h, end(0, to, k, .03));

/** The face, painted on a head standing up (u from chin to crown, v = 1 down the middle of the front). */
const features = ({ open = 1, hair = null, iris = 0x2a1a14, white = 0xf0e8d0, teeth: tk = 0xeadfb8, eyes = 1, dark = 0x3c1416 }) => (g) => {
  const q = g.w, box = (u0, u1, v0, k) => { for (let i = Math.round(u0 * g.w); i < u1 * g.w; i++) for (let j = Math.round(v0 * g.h); j < g.h; j++) g.px(i, j, k); };
  if (hair !== null) for (let i = 0; i < g.w; i++) for (let j = 0; j < g.h; j++) { const u = i / g.w, v = j / g.h; if (u + (g.r() - .5) * .07 > .32 + Math.max(0, v - .34) * .92 && (u > .84 || v < .74)) g.px(i, j, shade(hair, .75 + g.r() * .5)); }
  if (eyes) { g.dot(.57, .84, q * .085, shade(g.hex, .5)); g.dot(.57, .845, q * .056, white); g.dot(.57, .86, q * .026, iris); }
  for (let j = g.h * .74; j < g.h * .95; j++) g.px(.67 * g.w, j, shade(g.hex, .55));
  const u0 = .24 - .1 * open, u1 = .27 + .06 * open; box(u0 - .03, u1 + .03, .84, shade(g.hex, .62)); box(u0, u1, .86, dark);
  for (let j = Math.round(.87 * g.h); j < g.h; j++) if (j % 3) { g.px(u1 * g.w - 1, j, tk); if (open > .5) g.px(u0 * g.w, j, tk); }
};
/** Turn a direction into the frame whose −z looks along it. */
export const facing = (d) => { const [x, y, z] = V.unit(d); return { ry: Math.atan2(-x, -z), rx: Math.asin(Math.max(-1, Math.min(1, y))) }; };
/** A human head, 0.22 m tall at s = 1, looking along `dir`; `roll` tips it sideways. */
export function head(c, at, dir, s, h, { roll = 0, n = 10, ears = true, ...o } = {}) {
  within(c, { at, ...facing(dir), rz: roll, scale: s }, () => {
    lump(c, 'head', more(h, features(o)), [0, 0, 0], [84, 118, 100], { axis: 'y', n, rings: 7, bump: .02, shape: (t) => (t < .3 ? .74 + t * .8 : 1) });
    worm(c, 'nose', h, [[0, 32, -92], [0, 2, -112], [0, -18, -96]], [9, 19, 15], { n: 5, k: 1 });
    if (ears) for (const q of [-1, 1]) lump(c, 'ear', h, [q * 84, 6, 6], [9, 26, 18], { n: 5, rings: 3 });
  });
}
/** A hand at `at`, fingers along `dir`; `curl` 0 flat to 1 closed. */
export function hand(c, at, dir, s, h, { roll = 0, curl = .35, claw = null, n = 4 } = {}) {
  within(c, { at, ...facing(dir), rz: roll, scale: s }, () => {
    lump(c, 'palm', h, [0, 0, -42], [40, 18, 54], { n: 6, rings: 4 });
    for (let i = 0; i < 4; i++) { const x = -31 + i * 21, l = [62, 78, 74, 58][i], z = -88 - l * (1 - curl * .3); worm(c, 'finger', claw === null ? h : more(h, end(.74, 1, claw, .04)), [[x, 4, -78], [x * 1.25, 8 - curl * 10, -78 - l * .55], [x * 1.4, -curl * 62, z - (1 - curl) * 14]], [12, 10, 5], { n, k: 1 }); }
    worm(c, 'thumb', h, [[36, 0, -26], [66, -6 - curl * 14, -58], [70, -12 - curl * 30, -92]], [13, 11, 6], { n, k: 1 });
  });
}
/** An arm through `pts` (shoulder, elbow, wrist, or more), its hand going on past the wrist. */
export function arm(c, pts, s, h, { n = 6, k = 3, hands = true, ...o } = {}) {
  worm(c, 'arm', h, pts, [48, 46, 36, 38, 24].map((q) => q * s), { n, k });
  if (hands) hand(c, pts.at(-1), o.dir ?? V.add(pts.at(-1), pts.at(-2), -1), s, o.skin ?? { ...h, ops: h.ops.slice(0, 3) }, o);
}
/** A leg through `pts` (hip, knee, ankle), the foot along `toe`. */
export function leg(c, pts, s, h, toe = [0, -.1, -1], { n = 7, k = 3, foot = null } = {}) {
  worm(c, 'leg', h, pts, [82, 76, 52, 56, 34].map((q) => q * s), { n, k });
  within(c, { at: pts.at(-1), ...facing(toe), scale: s }, () => { const f = foot ?? { ...h, ops: h.ops.slice(0, 3) }; worm(c, 'foot', f, [[0, 4, 44], [0, 0, -30], [0, -18, -120], [0, -26, -168]], [[34, 40], [40, 42], [48, 24], [42, 12]], { n: 8, k: 1 }); });
}
/** A run of gut through points. */
export const gut = (c, pts, r, h = GUT, o = {}) => worm(c, 'gut', h, pts, Array.from({ length: 5 }, (_, i) => r * (i % 2 ? 1.1 : .92)), { n: 8, k: 3, blunt: 1, ...o });
/** `n` directions spread evenly over a ball, from the lowest height y0 to y1 (−1…1). */
export const spread = (n, y0 = -1, y1 = 1, turn = 0) => Array.from({ length: n }, (_, i) => { const y = y0 + (y1 - y0) * ((i + .5) / n), q = Math.sqrt(1 - y * y), a = i * 2.39996 + turn; return [Math.cos(a) * q, y, Math.sin(a) * q]; });
/** Black roots over the floor from under a body: `n` of them, out to R. */
export function roots(c, r, h, n, R0, R, w, { fork = 2, wave = .5 } = {}) {
  for (let i = 0; i < n; i++) { const a = (i / n) * TAU + (r() - .5) * .3, L = R0 + (R - R0) * (.7 + r() * .3), b = a + (r() - .5) * wave, e = polar(b, L, w * .3), m = polar(a + (r() - .5) * wave, (R0 + L) / 2, w * .75); worm(c, 'root', h, [polar(a, R0 * .75, w * 2.4), polar(a, R0 * 1.05, w * 1.3), m, e], [w * 1.25, w * 1.1, w * .7, w * .15], { n: 5, k: 2 }); for (let j = 0; j < fork; j++) { const g = b + (j % 2 ? 1 : -1) * (.24 + r() * .22), s = V.mix(m, polar(a, R0 * 1.05, w), j * .4); worm(c, 'rootlet', h, [s, polar(g, L * (.78 + j * .02), w * .4), polar(g + (j % 2 ? .12 : -.12), L * (.95 - j * .12), w * .15)], [w * .6, w * .36, w * .08], { n: 4, k: 2 }); } }
}
