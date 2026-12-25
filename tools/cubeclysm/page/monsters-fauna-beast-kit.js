// One free quadruped for the mammals of monsters-fauna*.js: every proportion open, one continuous coat.
import { V, area, blob, chain, flat, fur, hull, ink, limb, picture, plain, plate, shade, sides, skinPoint, warp, wrap } from './monsters-fauna-kit.js';

/** Short strokes of lighter and darker hair over a coat colour. */
export const coat = (seed, color, ...ops) => picture(seed, plain(color, .07), (g) => { for (let k = 0; k < g.w * g.h * .035; k++) { const u = g.r(), v = g.r(); g.line([[u, v], [u + 2.5 / g.w, v + .5 / g.h]], .3, shade(color, g.r() < .5 ? .84 : 1.15)); } }, ...ops);

/**
 * h shoulder height, w/d half width/depth of the trunk, len half length; arch lifts the back, tuck
 * narrows the waist; neck { rise, out, r }; head { r, hh, muzzle, mw, mh, drop, gape, at }; ears { kind,
 * size, inner }; eyes { color, r, slit, glow }; legs { r, paw, claws, clawColor, hoof }; tail [[x,y,z,r]…]
 * from the rump. `marks` paint the trunk, `faceMarks` the head.
 */
export function beast(p, id, { color, belly = shade(color, 1.3), h = .66, w = .19, d = .21, len = .49, arch = 0, tuck = .85, hump = 0, marks = [], faceMarks = [], neck = {}, head = {}, ears = {}, eyes = {}, legs = {}, tail, nose = 0x2a2228, face = color, lip, teeth, facets = 12, noLegs = false, socks, tailPaint, mouth = 0x4a1c24, tongue = 0xb5636a }) {
  const Z = len, under = area([0, 1, .70, 1], belly);
  wrap(p, 'trunk', [[0, h + .02, -Z * 1.08, w * .50, d * .55], [0, h + .035 + hump * .4, -Z * .82, w * .90, d * .92], [0, h + .02 + hump, -Z * .48, w, d * 1.02], [0, h + arch, Z * .05, w * .94 * tuck, d * .94, d * tuck * .95], [0, h + .01 + arch * .7, Z * .52, w * .92, d * .92, d * .88], [0, h, Z * .86, w * .74, d * .78], [0, h - .01, Z * 1.04, w * .30, d * .36]], coat(id + 'b', color, under, ...marks), facets);
  const { rise = .15, out = .17, r: nr = .115 } = neck, { r = .145, hh = r * .90, muzzle = .22, mw = .56, mh = .52, drop = .035, gape = 0, at } = head;
  const hx = at?.[0] ?? 0, hy = at?.[1] ?? h + rise, hz = at?.[2] ?? -Z - out, root = -Z * .80;
  wrap(p, 'neck', [[hx * .3, h + .02, root + .10, nr * 1.25, nr * 1.45], [hx * .4, h + .03 + rise * .28, root - .03, nr * 1.20, nr * 1.35], [hx * .75, h + rise * .72, (root + hz) / 2 - .03, nr * 1.02, nr * 1.08], [hx, hy - .005, hz + r * .45, nr * .88, nr * .92]], coat(id + 'n', color, area([0, 1, .74, 1], belly)), facets);
  const nz = hz - r * .55 - muzzle, ny = hy - drop, split = gape > 0, jaw = gape * Math.PI / 180;
  wrap(p, 'head', [[hx, ny, nz, r * mw * .62, r * mh * .55, r * mh * (split ? .12 : .50)], [hx, ny + .004, nz + muzzle * .16, r * mw * .92, r * mh * .86, r * mh * (split ? .16 : .78)], [hx, ny + .012, nz + muzzle * .72, r * mw * 1.06, r * mh * 1.05, r * mh * (split ? .30 : .92)], [hx, hy - drop * .3, hz - r * .50, r * .84, hh * .88, hh * (split ? .55 : .72)], [hx, hy, hz, r, hh, hh * .78], [hx, hy - .004, hz + r * .62, r * .72, hh * .74]], coat(id + 'h', face, area([0, .50, .60, 1], lip ?? shade(belly, .98)), ...faceMarks), facets);
  if (nose !== null) blob(p, 'nose', [r * mw * .40, r * mh * .34, r * .14], [hx, ny + r * mh * .30, nz - r * .02], fur(nose, id), {}, 4, 8);
  const hinge = V(hx, ny - r * mh * .15, hz - r * .35), swing = (q) => { const z = q.z - hinge.z, y = q.y - hinge.y; return V(q.x, hinge.y + y * Math.cos(jaw) + z * Math.sin(jaw), hinge.z + z * Math.cos(jaw) - y * Math.sin(jaw)); };
  if (split) {
    wrap(p, 'jaw', [[hx, ny - r * mh * .34, nz + .015, r * mw * .52, r * mh * .12, r * mh * .22], [hx, ny - r * mh * .34, nz + muzzle * .25, r * mw * .80, r * mh * .14, r * mh * .34], [hx, ny - r * mh * .34, nz + muzzle * .8, r * mw * .98, r * mh * .16, r * mh * .46], [hx, ny - r * mh * .30, hz - r * .2, r * .62, r * mh * .3, r * mh * .5]], coat(id + 'j', lip ?? shade(belly, .98)), 10); warp(p, 'jaw', swing);
    wrap(p, 'mouth', [[hx, ny - r * mh * .22, nz + muzzle * .45, r * mw * .72, r * mh * .10], [hx, ny - r * mh * .22, hz - r * .55, r * mw * .84, r * mh * (.12 + gape * .012)], [hx, ny - r * mh * .22, hz - r * .1, r * mw * .6, r * mh * .3]], flat(mouth), 8);
    if (tongue !== null) { limb(p, 'tongue', [[hx, ny - r * mh * .26, hz - r * .4], [hx, ny - r * mh * .22, nz + muzzle * .45], [hx, ny - r * mh * .26, nz + muzzle * .12]], [r * mw * .34, r * mw * .36, r * mw * .16], fur(tongue, id), 7); warp(p, 'tongue', swing); }
  }
  if (teeth) for (const s of sides) for (let row = 0; row < (teeth.rows ?? 1); row++) for (let i = 0; i < teeth.n; i++) {
    const t = i / teeth.n, x = hx + s * r * mw * (.50 + .50 * Math.min(1, t * 1.8)) * (1 - row * .20), z = nz + .012 + t * muzzle * .95 + row * .012, L = teeth.size * (i === (teeth.fang ?? 1) ? 1.7 : 1) * (1 - row * .15), y = ny - r * mh * (split ? .12 : .30) + row * .006, tr = teeth.size * .30, X = x * .96 + hx * .04;
    hull(p, `tooth${s}${i}-${row}`, [V(x, y + .01, z - tr), V(x, y + .01, z + tr), V(x - s * tr * .7, y + .01, z), V(x + s * (split ? 0 : .010), y - L, z)], flat(teeth.color ?? 0xeae2cc));
    if (split) { const name = `low-tooth${s}${i}-${row}`, yy = ny - r * mh * .30; hull(p, name, [V(X, yy - .01, z), V(X, yy - .01, z + tr * 2), V(X - s * tr * .7, yy - .01, z + tr), V(X, yy + L * .85, z + tr)], flat(teeth.color ?? 0xeae2cc)); warp(p, (m) => m === name, swing); }
  }
  const { color: ec = 0x6d4a2c, r: er = r * .20, slit, glow, up = .16, front = .42, pupil = true } = eyes;
  for (const s of sides) if (er) { const e = V(hx + s * r * .80, hy + hh * up + .010, hz - r * front), n = V(s * .72, .10, -.68).normalize(); blob(p, 'eye' + s, [er * .80, er, er], e.toArray(), picture(id + 'e', plain(ec, .06)), glow ? { glow: true } : {}, 4, 9); if (pupil) blob(p, 'pupil' + s, [er * (slit ? .16 : .46), er * (slit ? .72 : .50), er * (slit ? .22 : .46)], e.clone().addScaledVector(n, er * .66).toArray(), ink, {}, 3, 7); if (pupil) blob(p, 'glint' + s, [er * .20, er * .20, er * .20], e.clone().addScaledVector(V(s * .55, .60, -.62).normalize(), er * .98).toArray(), flat(0xf2eee4), {}, 2, 5); }
  const { kind = 'point', size = .17, inner = 0xa8746c, color: ear = face, y: ey = .72 } = ears;
  for (const s of sides) {
    const a0 = [hx + s * r * .66, hy + hh * ey, hz + r * .22], S = { point: [[-.30, 0], [.30, 0], [.12, .72], [0, 1], [-.16, .68]], round: [[-.30, -.05], [.30, -.05], [.50, .30], [.40, .66], [0, .82], [-.40, .66], [-.50, .30]], leaf: [[-.12, 0], [.14, 0], [.36, .45], [.16, .85], [0, 1], [-.20, .72], [-.26, .30]] }[kind];
    if (S) for (const [n, k, o, c] of [['ear', 1, 0, ear], ['ear-inner', .66, -.011, inner]]) plate(p, n + s, S, (a, b) => { const lean = kind === 'leaf' ? .75 : kind === 'round' ? .35 : .16; return [a0[0] + s * (a * size * .8 * k + b * size * lean), a0[1] + (b * k + (1 - k) * .28) * size * (kind === 'leaf' ? .55 : 1), a0[2] + Math.abs(a) * size * .25 + o * (size / .15) + b * size * .12]; }, .024 * size / .15 * k, fur(c, id + n));
    if (kind === 'flop') limb(p, 'ear' + s, [a0, [a0[0] + s * size * .45, a0[1] + .012, a0[2] - .01], [a0[0] + s * size * .62, a0[1] - size * .52, a0[2] - .03], [a0[0] + s * size * .50, a0[1] - size, a0[2] - .05]], [size * .20, size * .26, size * .30, size * .10], coat(id + 'ea', shade(ear, .85)), 7);
  }
  // Legs: shoulder/hip, elbow/knee, wrist/hock, paw or hoof.
  const { r: lr = .062, paw = 1, claws = 0, clawColor = 0x2a2420, fore = 1, hind = 1, step = .06, color: lc = color, toes = 3, hoof } = legs;
  if (!noLegs) for (const s of sides) for (const back of [false, true]) {
    const k = back ? hind : fore, R = lr * k, z = (back ? Z * .74 : -Z * .66) + s * step * (back ? -1 : 1), x = s * w * .66, X = s * (w * .70 + .015), foot0 = hoof ? .07 : R * .75, n = back ? 'hind' : 'fore';
    const j = back ? [[x, h + .02, z - .02], [X * 1.04, h * .58, z - .085], [X, h * .27, z + .085], [X, foot0, z + .03]] : [[x, h - .01, z + .02], [X * 1.03, h * .56, z + .055], [X, h * .24, z + .01], [X, foot0, z - .01]];
    limb(p, n + '-leg' + s, j, [R * (back ? 1.75 : 1.40), R * (back ? 1.20 : 1.05), R * .66, R * (hoof ? .60 : .72)], coat(id + 'l' + back, lc, ...(socks ? [area([.66, 1, 0, 1], socks)] : [])), 8);
    if (hoof) for (const q of sides) limb(p, `${n}-hoof${s}${q}`, [[X + q * R * .26, foot0 + .02, z + (back ? .03 : -.01)], [X + q * R * .32, .004, z + (back ? .03 : -.01) - R * .55]], [R * .46, R * .56], fur(hoof, id + 'hf'), 7);
    else foot(p, n + '-paw' + s, [X, 0, z + (back ? .03 : -.01) - R * .5], R * paw, { claws, clawColor, toes, color: socks ?? lc, id });
  }
  if (tail) limb(p, 'tail', tail.map(([x, y, z]) => [x, h + d * .35 + y, Z * .92 + z]), tail.map((q) => q[3]), tailPaint ?? coat(id + 't', color), 8);
  return { h, w, d, Z, hx, hy, hz, r, hh, ny, nz, mw, mh, muzzle, swing, nr };
}
/** A paw on the ground with toes and claws. */
export function foot(p, name, [x, , z], R, { claws = 0, clawColor = 0x2a2420, toes = 3, color, id = name }) {
  blob(p, name, [R * .98, R * .68, R * 1.25], [x, R * .66, z], fur(shade(color, .95), id + 'p'), {}, 4, 9);
  for (let i = 0; i < toes; i++) { const o = (i - (toes - 1) / 2) * R * 1.45 / toes; blob(p, `${name}-toe${i}`, [R * .36, R * .42, R * .52], [x + o, R * .42, z - R * 1.05], fur(shade(color, .88), id + 'to'), {}, 3, 7); if (claws) limb(p, `${name}-claw${i}`, [[x + o, R * .50, z - R * 1.35], [x + o * 1.08, R * .46, z - R * 1.45 - claws * .5], [x + o * 1.14, .006, z - R * 1.45 - claws]], [R * .19, R * .15, .002], flat(clawColor), 5); }
}
/** Runs fn(hit, i) at n points spread over a part. */
export function spread(p, part, n, fn, { from = .05, to = .95, arc = 70, k = 0 } = {}) { for (let i = 0; i < n; i++) { const q = skinPoint(p, part, from + ((i * .618 + k) % 1) * (to - from), -arc + ((i * 47 + k * 90) % 100) / 50 * arc); if (q) fn(q, i); } }
/** Hair tufts along a part. */
export function tufts(p, id, part, n, { size = .07, color, lean = [0, -.1, .8], r = .28, ...area0 } = {}) {
  spread(p, part, n, (q, i) => { const L = size * (.8 + (i % 4) * .14), dir = q.n.clone().add(V(...lean)).normalize(); chain(p, `tuft-${part}${area0.k ?? 0}-${i}`, [q.at.clone().addScaledVector(q.n, -L * .15).toArray(), q.at.clone().addScaledVector(dir, L).toArray()], [L * r, .002], fur(shade(color, .84 + (i % 5) * .09), id + i), 4); }, area0);
}
/** Overlapping scales over a part. */
export function scutes(p, id, part, n, { size = .05, color, lift = .010, ...area0 } = {}) {
  spread(p, part, n, (q, i) => { const b = V(0, 0, 1).addScaledVector(q.n, -q.n.z).normalize(), a = q.n.clone().cross(b); plate(p, `scale-${part}${area0.k ?? 0}-${i}`, [[-.5, -.5], [.5, -.5], [.6, .1], [0, .8], [-.6, .1]], (u, v) => q.at.clone().addScaledVector(a, u * size).addScaledVector(b, v * size).addScaledVector(q.n, .003 + (v + .5) * lift).toArray(), .008, fur(shade(color, .82 + (i % 5) * .09), id + 'sc' + i)); }, { arc: 80, ...area0 });
}
