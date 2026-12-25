// Proportions of the species behind the mutant, undead and fungal mammals, and parts they share.
import { V, blob, bonePlate, chain, flat, fur, gash, hull, ink, limb, parts, picture, plain, plate, shade, sides, skinPoint, warp } from './monsters-fauna-kit.js';
import { beast, spread } from './monsters-fauna-beast-kit.js';

/** Tail curves from the rump: [x, y, z, r]. */
export const TAIL = {
  whip: (L = .5, r = .034, up = .1) => Array.from({ length: 6 }, (_, i) => { const t = i / 5; return [Math.sin(t * 2) * .05, -t * t * .28 + Math.sin(t * 3) * up, t * L, r * (1.15 - t * .95)]; }),
  wag: (L = .46, r = .036, s = 1) => Array.from({ length: 6 }, (_, i) => { const t = i / 5; return [s * t * t * .24, Math.sin(t * 1.9) * .24, t * L * (1 - t * .3), r * (1.15 - t * .9)]; }),
  brush: (L = .56, r = .078, up = 0) => [[0, 0, 0, r * .45], [.01, -.02 + up * .4, L * .18, r * .7], [.02, -.10 + up * .8, L * .42, r], [.035, -.22 + up, L * .68, r * .98], [.045, -.33 + up, L * .88, r * .55], [.05, -.38 + up, L, r * .06]],
  hang: (L = .4, r = .030) => [[0, 0, 0, r], [0, -.05, .08, r], [.01, -.22, .13, r * .85], [.02, -L, .12, r * .4]],
  cat: (L = .62, r = .030) => [[0, 0, 0, r * 1.1], [.01, -.03, L * .22, r], [.03, -.04, L * .46, r], [.05, .05, L * .68, r * .95], [.04, .19, L * .76, r * .9], [.02, .28, L * .68, r * .4]],
  bob: (r = .05) => [[0, 0, 0, r], [0, .02, .05, r * 1.1], [0, .01, .11, r * .2]],
};
export const SPECIES = {
  dog: { h: .66, w: .165, d: .185, len: .45, tuck: .74, neck: { rise: .16, out: .15, r: .110 }, head: { r: .135, muzzle: .155, mw: .58, mh: .56, drop: .035 }, ears: { kind: 'flop', size: .155 }, legs: { r: .052, claws: .022 } },
  coyote: { h: .66, w: .140, d: .170, len: .45, tuck: .68, neck: { rise: .14, out: .16, r: .105 }, head: { r: .125, muzzle: .19, mw: .48, mh: .48, drop: .035 }, ears: { kind: 'point', size: .20 }, legs: { r: .042, claws: .020 }, color: 0x9a7f5e, belly: 0xdcccb0 },
  wolf: { h: .74, w: .175, d: .20, len: .50, tuck: .72, neck: { rise: .13, out: .17, r: .130 }, head: { r: .150, muzzle: .205, mw: .54, mh: .52, drop: .035 }, ears: { kind: 'point', size: .165 }, legs: { r: .055, claws: .026 } },
  cat: { h: .43, w: .120, d: .130, len: .33, arch: .012, tuck: .88, neck: { rise: .115, out: .085, r: .082 }, head: { r: .110, hh: .100, muzzle: .030, mw: .56, mh: .50, drop: .032 }, ears: { kind: 'point', size: .115, y: .70 }, eyes: { color: 0xa8b83c, r: .028, slit: true, front: .52, up: .20 }, nose: 0xb0706e, legs: { r: .036, claws: 0 } },
  cougar: { h: .72, w: .19, d: .20, len: .56, tuck: .80, neck: { rise: .08, out: .15, r: .135 }, head: { r: .150, hh: .135, muzzle: .080, mw: .66, mh: .60, drop: .038 }, ears: { kind: 'round', size: .10, y: .66 }, legs: { r: .066, claws: .03 } },
  tiger: { h: .80, w: .23, d: .24, len: .62, tuck: .84, neck: { rise: .06, out: .16, r: .175 }, head: { r: .185, hh: .165, muzzle: .100, mw: .68, mh: .60, drop: .045 }, ears: { kind: 'round', size: .115, y: .66 }, legs: { r: .082, claws: .035 } },
  bear: { h: .74, w: .29, d: .29, len: .54, tuck: 1.0, hump: .055, neck: { rise: .05, out: .15, r: .195 }, head: { r: .195, hh: .175, muzzle: .150, mw: .56, mh: .52, drop: .050 }, ears: { kind: 'round', size: .115, y: .66 }, legs: { r: .110, claws: .06, clawColor: 0xd9cfb4, toes: 4 } },
  boar: { h: .60, w: .215, d: .245, len: .48, tuck: .96, hump: .07, neck: { rise: -.03, out: .12, r: .175 }, head: { r: .170, hh: .160, muzzle: .27, mw: .50, mh: .54, drop: .075 }, ears: { kind: 'point', size: .14 }, nose: 0x8a5a58, legs: { r: .056, hoof: 0x2c2626 } },
  horse: { h: 1.16, w: .235, d: .265, len: .60, tuck: .92, neck: { rise: .50, out: .24, r: .145 }, head: { r: .135, hh: .150, muzzle: .33, mw: .66, mh: .60, drop: .13 }, ears: { kind: 'point', size: .15, y: .85 }, legs: { r: .068, hoof: 0x2c2626, step: .10 }, eyes: { r: .030, front: .2 } },
  moose: { h: 1.24, w: .24, d: .28, len: .58, tuck: .88, hump: .11, neck: { rise: .13, out: .24, r: .170 }, head: { r: .150, hh: .155, muzzle: .40, mw: .84, mh: .98, drop: .10 }, ears: { kind: 'leaf', size: .20 }, legs: { r: .066, hoof: 0x2c2626, step: .09 }, eyes: { r: .028, front: .2 } },
  deer: { h: 1.00, w: .150, d: .185, len: .46, tuck: .82, neck: { rise: .36, out: .15, r: .090 }, head: { r: .110, hh: .105, muzzle: .185, mw: .54, mh: .54, drop: .055 }, ears: { kind: 'leaf', size: .21, y: .55 }, eyes: { color: 0x2a1c18, r: .030, front: .25 }, legs: { r: .040, hoof: 0x2a2424 } },
  reindeer: { h: 1.04, w: .195, d: .23, len: .52, tuck: .90, hump: .04, neck: { rise: .22, out: .19, r: .140 }, head: { r: .125, hh: .125, muzzle: .23, mw: .62, mh: .60, drop: .06 }, ears: { kind: 'leaf', size: .17, y: .55 }, eyes: { color: 0x2a1c18, r: .028, front: .25 }, legs: { r: .052, hoof: 0x2a2424 } },
  beaver: { h: .30, w: .225, d: .215, len: .34, arch: .06, tuck: 1.08, neck: { rise: .015, out: .08, r: .150 }, head: { r: .145, hh: .130, muzzle: .080, mw: .66, mh: .66, drop: .035 }, ears: { kind: 'round', size: .070, y: .66 }, eyes: { color: 0x17131a, r: .022, up: .3 }, legs: { r: .056, claws: .035, toes: 4, step: .02 } },
  raccoon: { h: .36, w: .165, d: .170, len: .30, arch: .05, tuck: 1.02, neck: { rise: .04, out: .09, r: .110 }, head: { r: .130, hh: .110, muzzle: .100, mw: .42, mh: .46, drop: .035 }, ears: { kind: 'round', size: .110, y: .62 }, eyes: { color: 0x17131a, r: .024 }, legs: { r: .040, claws: .025, toes: 4, step: .03 } },
};
/** A species with changes, nested proportions merged. */
export const of = (name, o = {}) => { const b = SPECIES[name], m = { ...b, ...o }; for (const k of ['neck', 'head', 'ears', 'eyes', 'legs']) m[k] = { ...b[k], ...o[k] }; return m; };
/** Young: short, big-headed, thick-pawed, round-bellied. */
export const pup = (o) => ({ ...o, h: o.h * .58, w: o.w * .86, d: o.d * .80, len: o.len * .66, tuck: 1.02, neck: { rise: o.neck.rise * .55, out: o.neck.out * .62, r: o.neck.r * .84 }, head: { ...o.head, r: o.head.r * 1.02, hh: (o.head.hh ?? o.head.r * .9) * 1.05, muzzle: o.head.muzzle * .48, drop: o.head.drop * 1.1 }, ears: { ...o.ears, size: o.ears.size * .82 }, eyes: { color: 0x2f3f52, r: o.head.r * .22, up: .12, front: .52, ...o.eyes }, legs: { ...o.legs, r: o.legs.r * .92, paw: (o.legs.paw ?? 1) * 1.10, claws: (o.legs.claws ?? 0) * .4, step: .025 } });

/** Another head on the same shoulders: at [x, y, z], turned by yaw degrees. */
export function extraHead(p, id, o, at, yaw, tag) {
  const n = p.blocks.length; beast(p, id + tag, { ...o, noLegs: true, tail: undefined, head: { ...o.head, at } });
  const mine = p.blocks.splice(n).filter((b) => b.name !== 'trunk'), a = yaw * Math.PI / 180;
  for (const b of mine) { if (b.name !== 'neck') for (const f of b.faces) f.p = f.p.map((q) => { const x = q.x - at[0], z = q.z - at[2] - .05; return V(at[0] + x * Math.cos(a) + z * Math.sin(a), q.y, at[2] + .05 + z * Math.cos(a) - x * Math.sin(a)); }); b.name += tag; p.blocks.push(b); }
}
/** Antlers from the crown. kinds: rack (deer), crown (reindeer), palm (moose), worm (wriggling). */
export function antlers(p, id, q, kind, { color = 0xb39a74, k = 1, tip = 0xd9c9a4 } = {}) {
  const paint = (n) => picture(id + n, plain(color, .12), (g) => { for (let i = 0; i < 6; i++) g.line([[0, g.r()], [1, g.r()]], .35, shade(color, .72)); g.rect(.86, 0, .14, 1, tip); });
  for (const s of sides) {
    const A = V(s * q.r * .46, q.hy + q.hh * .82, q.hz + q.r * .22), P = (x, y, z) => [A.x + s * x * k, A.y + y * k, A.z + z * k];
    if (kind === 'palm') {
      limb(p, 'antler-beam' + s, [P(0, -.03, 0), P(.16, .05, .03), P(.32, .12, .06)], [.050 * k, .046 * k, .050 * k], paint('b'), 8);
      plate(p, 'antler-palm' + s, [[0, -.10], [.12, -.20], [.30, -.24], [.46, -.18], [.52, 0], [.46, .18], [.28, .28], [.10, .16]], (a, b) => P(.26 + a * .88, .10 + a * .46 + Math.abs(b) * .30, .06 + b), .045 * k, paint('p'));
      for (let i = 0; i < 7; i++) { const b = -.24 + i * .085, a = .52 - Math.abs(i - 3) * .045; limb(p, `antler-tine${s}${i}`, [P(.24 + a * .88, .10 + a * .46 + Math.abs(b) * .30, .06 + b), P(.33 + a * .90, .24 + a * .50 + Math.abs(b) * .36, .05 + b * 1.18), P(.35 + a * .90, .38 + a * .50 + Math.abs(b) * .40, .04 + b * 1.3)], [.038 * k, .026 * k, .003], paint('t'), 6); }
      for (let i = 0; i < 2; i++) limb(p, `brow-tine${s}${i}`, [P(.17 + i * .08, .07, .02), P(.21 + i * .10, .13, -.13), P(.20 + i * .11, .23, -.23)], [.034 * k, .024 * k, .003], paint('t'), 6);
    } else if (kind === 'worm') {
      limb(p, 'wriggling-antler' + s, Array.from({ length: 9 }, (_, i) => { const t = i / 8; return P(.02 + t * .26 + Math.sin(t * 9) * .045, t * .52, .06 + Math.sin(t * 7 + 1) * .09); }), Array.from({ length: 9 }, (_, i) => (.036 - i * .0038) * k), paint('w'), 7);
      for (let i = 0; i < 4; i++) { const t = .22 + i * .18, b = [.02 + t * .26 + Math.sin(t * 9) * .045, t * .52, .06 + Math.sin(t * 7 + 1) * .09], d = i % 2 ? 1 : -1; limb(p, `wriggling-tine${s}${i}`, [P(...b), P(b[0] + .07, b[1] + .05, b[2] + d * .08), P(b[0] + .05, b[1] + .13, b[2] + d * .16), P(b[0] + .11, b[1] + .16, b[2] + d * .20), P(b[0] + .08, b[1] + .23, b[2] + d * .22)], [.024 * k, .021 * k, .016 * k, .011 * k, .003], paint('v' + i), 6); }
    } else {
      const big = kind === 'crown', path = big ? [P(0, -.03, 0), P(.12, .16, .14), P(.25, .42, .20), P(.29, .70, .08), P(.22, .90, -.10)] : [P(0, -.03, 0), P(.10, .13, .10), P(.24, .27, .10), P(.28, .42, -.03), P(.22, .53, -.17)];
      limb(p, 'antler-beam' + s, path, [.040 * k, .036 * k, .030 * k, .022 * k, .004], paint('b'), 8);
      (big ? [[1, .02, .08, -.30], [2, .10, .10, .16], [2, .04, .24, -.12], [3, .10, .16, .14], [3, .02, .22, -.10]] : [[1, .0, .14, -.10], [2, .05, .18, .02], [3, .06, .16, .0]]).forEach(([n, x, y, z], i) => { const b = path[n]; limb(p, `antler-tine${s}${i}`, [b, [b[0] + s * x * k * .6, b[1] + y * k * .55, b[2] + z * k * .7], [b[0] + s * x * k, b[1] + y * k, b[2] + z * k]], [.026 * k, .020 * k, .003], paint('t'), 6); if (big && i === 0) plate(p, 'shovel' + s, [[-.05, 0], [.05, 0], [.09, .14], [0, .19], [-.09, .14]], (u, v) => [b[0] + s * x * k + u * .2, b[1] + y * k + u * .9, b[2] + z * k * .8 - v * .5], .02, paint('sh')); });
    }
  }
}

// --- undead parts ---
/** Ribs as arcs lying on the trunk, and the knobs of the spine. */
export function cage(p, id, color, { n = 7, from = .14, to = .62, r = .017, reach = 118, spine = 13, knob = .034 } = {}) {
  for (let i = 0; i < n; i++) for (const s of sides) { const z = from + (to - from) * i / (n - 1), arc = [6, 30, 55, 80, 100, reach].map((d, j) => skinPoint(p, 'trunk', z + j * .008, s * d)).filter(Boolean); if (arc.length > 3) limb(p, `rib${s}${i}`, arc.map((h) => h.at.clone().addScaledVector(h.n, r * .35).toArray()), arc.map((_, j) => r * (1.1 - j * .13)), fur(shade(color, .94 + (i % 3) * .05), id + i), 6); }
  for (let i = 0; i < spine; i++) { const h = skinPoint(p, 'trunk', .05 + i * .90 / spine, 0); if (h) hull(p, 'vertebra' + i, [[-1, 0, -.6], [1, 0, -.6], [-1, 0, .6], [1, 0, .6], [-.45, 1.0, -.35], [.45, 1.0, -.35], [0, 1.5, .55]].map(([x, y, z]) => V(h.at.x + x * knob, h.at.y + (y - .25) * knob, h.at.z + z * knob)), fur(color, id + 'v')); }
}
/** Wounds with a raw rim over a part. */
export const wounds = (p, part, n, r, o = {}) => spread(p, part, n, (h, i) => gash(p, `wound-${part}${i}`, h, r * (.8 + (i % 3) * .2), { long: 1.5, raw: o.raw ?? 0x8a4644, inside: o.inside ?? 0x351a22, dir: V((i % 3 - 1) * .6, .2, 1) }), { arc: 88, from: .1, to: .88, ...o });
/** Torn hide: a flap hanging from the skin. */
export const flaps = (p, id, part, n, size, color, o = {}) => spread(p, part, n, (h, i) => { const s = Math.sign(h.n.x) || 1, a = h.at; limb(p, `hide-flap-${part}${i}`, [a.clone().addScaledVector(h.n, -size * .1).toArray(), [a.x + s * size * .25, a.y - size * .55, a.z + size * .1], [a.x + s * size * .18, a.y - size * 1.25, a.z + size * .22]], [size * .34, size * .30, size * .04], fur(shade(color, .85 + (i % 3) * .1), id + i), 5); }, { arc: 85, ...o });
/** Bone plates grown over a part. */
export const plates = (p, part, n, r, color, o = {}) => spread(p, part, n, (h, i) => bonePlate(p, `bone-plate-${part}${o.k ?? 0}-${i}`, h, r * (.75 + (i % 4) * .16), shade(color, .90 + (i % 4) * .05), { lift: o.lift ?? .40, long: 1.15, points: 7 }), o);
/** Thick runs of a fluid down from points of a part. */
export const runs = (p, part, n, L, r, color, o = {}) => { const out = []; spread(p, part, n, (h, i) => { const s = Math.sign(h.n.x) || 1, a = h.at; limb(p, `run-${part}${i}`, [a.toArray(), [a.x + s * r * .5, a.y - L * .5, a.z], [a.x + s * r * .4, a.y - L, a.z + r * .3]], [r, r * .6, r * .8], flat(color), 5, o.opts ?? {}); out.push([a.x + s * r * .4, a.y - L, a.z]); }, { arc: 88, ...o }); return out; };
/** Fluid from the open mouth. */
export function drool(p, q, color, L = .16, opts = {}) { const m = q.swing(V(q.hx, q.ny - q.r * q.mh * .30, q.nz + .03)), out = []; for (const [i, x] of [-.7, .1, .75].entries()) { const X = m.x + x * q.r * q.mw * .7, l = L * [1, .7, 1.25][i]; limb(p, 'drool' + i, [[X, m.y + .012, m.z + .02], [X, m.y - .005, m.z - .012], [X, m.y - l * .6, m.z - .012], [X, m.y - l, m.z - .008]], [.016, .015, .008, .013], flat(color), 5, opts); out.push([X, m.y - l, m.z - .01]); } return out; }
/** Oily tracks under the eyes. */
export const tears = (p, q, color) => { for (const s of sides) limb(p, 'eye-track' + s, [[q.hx + s * q.r * .86, q.hy + q.hh * .12, q.hz - q.r * .50], [q.hx + s * q.r * .86, q.hy - q.hh * .22, q.hz - q.r * .60], [q.hx + s * q.r * .70, q.hy - q.hh * .62, q.hz - q.r * .74]], [q.r * .10, q.r * .085, q.r * .02], flat(color), 5); };
/** Cords of muscle over a limb or trunk between surface points. */
export function sinews(p, id, part, n, r, color, { arc = 80, from = .1, to = .9 } = {}) { for (let i = 0; i < n; i++) { const a = -arc + 2 * arc * i / (n - 1), q = [0, .33, .66, 1].map((t) => skinPoint(p, part, from + (to - from) * t, a + Math.sin(t * 4 + i * 1.7) * 11)).filter(Boolean); if (q.length > 2) limb(p, `sinew-${part}${i}`, q.map((h) => h.at.toArray()), q.map((_, j) => (j === 0 || j === q.length - 1 ? r * .25 : r)), picture(id + part + i, plain(shade(color, .84 + (i % 4) * .11), .08), (g) => { for (let k = 1; k < 4; k++) g.rect(0, k / 4, 1, .04, shade(color, .62)); }), 6); } }
/** Lowers everything so it stands on y = 0. */
export const settle = (p) => { let lo = 9; for (const b of parts(p, () => true)) for (const f of b.faces) for (const v of f.p) lo = Math.min(lo, v.y); warp(p, () => true, (v) => v.setY(v.y - lo)); };
/** An extra eye on the skull. */
export function brow(p, name, at, r, color, dir = V(0, .35, -.94), lid) { const n = dir.clone().normalize(); blob(p, name, [r, r, r * .8], at, picture(name, plain(color, .06)), {}, 4, 9); blob(p, name + '-pupil', [r * .46, r * .5, r * .4], V(...at).addScaledVector(n, r * .62).toArray(), ink, {}, 3, 7); blob(p, name + '-glint', [r * .2, r * .2, r * .2], V(...at).addScaledVector(n, r * .95).add(V(r * .25, r * .3, 0)).toArray(), flat(0xf4f0e6), {}, 2, 5); if (lid !== undefined) for (const k of sides) chain(p, `${name}-lid${k}`, [[at[0] - r * 1.35, at[1], at[2] + r * .25], [at[0], at[1] + k * r * 1.0, at[2] - r * .25], [at[0] + r * 1.35, at[1], at[2] + r * .25]], [r * .22, r * .40, r * .22], fur(lid, name), 6); }
/** Near-black fur that still shows its form: pixel grain from three tones, a paler back (v 0) and a darker underside. */
export const dusk = (seed, [dark, mid, light]) => picture(seed, (g) => {
  for (let j = 0; j < g.h; j++) for (let i = 0; i < g.w; i++) { const k = g.r() + .28 - j / g.h * .56; g.px(i, j, k > .86 ? light : k > .34 ? mid : dark); }
  for (let k = 0; k < g.w * g.h * .02; k++) { const u = g.r(), v = g.r(); g.line([[u, v], [u + 2.5 / g.w, v + .5 / g.h]], .3, v < .5 ? light : dark); }
});
/** Repaints everything but the eyes in dusk; tones: [[name pattern, tones], …], first match wins. */
export const darken = (p, id, tones) => { for (const b of p.blocks) if (b.faces && !/^(eye|pupil|glint)/.test(b.name)) { const m = tones.find(([re]) => re.test(b.name)); if (m) b.paint = dusk(id + b.name, m[1]); } };
