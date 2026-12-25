// Undead frogs and toads: one frame, very different corpses.
import { V, area, bead, blob, blotches, bonePlate, chain, flat, fur, gash, ink, ivory, limb, picture, plain, plate, shade, sides, skinPoint, spots, stripes, tendril, warp, wrap } from './monsters-fauna-kit.js';
import { darken } from './monsters-fauna-species.js';

/**
 * body [half width, height, length], y centre, head [half width, height, muzzle], gape (degrees the
 * jaw hangs open), hind { r, knee: [out, y, z], long }, fore { r, out }, eyes { r, color, pupil, up }.
 */
function anuran(p, id, { color, belly = shade(color, 1.35), y = .30, body = [.30, .25, .80], head = [.27, .16, .34], gape = 6, marks = [], headMarks = marks, hind = {}, fore = {}, eyes = {}, legColor = color, legMarks = [], arch = 0, pad = 0, mouth = 0x3c1a22, tongue = 0x8c4a52, teeth = 0, feet = true, nostril = true }) {
  const [w, h, L] = body, [hw, hh, hm] = head, zf = -L * .42, zb = L * .58, S = (n, ops) => picture(id + n, plain(color, .13), area([0, 1, .70, 1], belly), ...ops);
  wrap(p, 'body', [[0, y + h * .02, zf - .02, w * .72, h * .66], [0, y + h * .10 + arch * .4, zf + L * .16, w * .92, h * .84], [0, y + h * .06 + arch, zf + L * .42, w, h], [0, y - h * .04 + arch * .7, zf + L * .66, w * .90, h * .84], [0, y - h * .22, zf + L * .88, w * .54, h * .52], [0, y - h * .30, zb, w * .16, h * .18]], S('b', marks), 14);
  const jz = zf + .02, hy = y + h * .10, a = gape * Math.PI / 180, up = a * .32, lo = -a * .68;
  const tilt = (q, t) => { const z = q.z - jz, yy = q.y - (hy - hh * .12); return V(q.x, hy - hh * .12 + yy * Math.cos(t) - z * Math.sin(t), jz + z * Math.cos(t) + yy * Math.sin(t)); };
  wrap(p, 'upper-jaw', [[0, hy - hh * .12, jz - hm, hw * .34, hh * .26, hh * .10], [0, hy - hh * .12, jz - hm * .88, hw * .66, hh * .52, hh * .12], [0, hy - hh * .12, jz - hm * .52, hw * .95, hh * .92, hh * .14], [0, hy - hh * .12, jz - hm * .10, hw * 1.03, hh * 1.18, hh * .2], [0, hy - hh * .1, jz + .10, hw * .8, hh * 1.0, hh * .4]], S('h', [...headMarks, area([0, .9, .52, .58], shade(color, .55))]), 14); warp(p, 'upper-jaw', (q) => tilt(q, up));
  wrap(p, 'lower-jaw', [[0, hy - hh * .30, jz - hm * .95, hw * .34, hh * .08, hh * .20], [0, hy - hh * .30, jz - hm * .82, hw * .66, hh * .10, hh * .36], [0, hy - hh * .30, jz - hm * .45, hw * .93, hh * .10, hh * .56], [0, hy - hh * .28, jz + .02, hw * .92, hh * .2, hh * .74], [0, hy - hh * .2, jz + .12, hw * .6, hh * .3, hh * .6]], picture(id + 'j', plain(belly, .1), area([0, 1, 0, .4], shade(color, .85))), 14); warp(p, 'lower-jaw', (q) => tilt(q, lo));
  if (gape > 12) { wrap(p, 'maw', [[0, hy - hh * .2, jz - hm * .30, hw * .74, hh * (.10 + gape * .012), hh * (.10 + gape * .020)], [0, hy - hh * .2, jz - hm * .05, hw * .86, hh * (.10 + gape * .010), hh * (.15 + gape * .014)], [0, hy - hh * .2, jz + .08, hw * .5, hh * .3]], flat(mouth), 12); if (tongue !== null) { limb(p, 'tongue', [[0, hy - hh * .42, jz - .02], [.01, hy - hh * .40 , jz - hm * .45], [.02, hy - hh * .34, jz - hm * .80]], [hw * .32, hw * .30, hw * .12], fur(tongue, id), 8); warp(p, 'tongue', (q) => { const r = tilt(q, lo); return r.setY(Math.max(r.y, 0)); }); } }
  for (let i = 0; i < teeth; i++) for (const s of sides) { const t = (i + .5) / teeth, x = s * hw * (.25 + .72 * t), z = jz - hm * (.93 - .72 * t * t), n = p.blocks.length; chain(p, `tooth${s}${i}`, [[x, hy - hh * .20, z], [x * 1.02, hy - hh * .52, z - .012]], [.017, .001], ivory, 4); for (const b of p.blocks.slice(n)) for (const f of b.faces) f.p = f.p.map((q) => tilt(q, up)); }
  const { r: er = .070, color: ec = 0xcfd2c6, pupil, up: eu = .55, look = [0, 0], lid = color } = eyes;
  for (const s of sides) {
    const c = tilt(V(s * hw * .66, hy + hh * (.42 + eu * .5), jz - hm * .24), up);
    if (er) { blob(p, 'eye-socket' + s, [er * 1.18, er * 1.02, er * 1.3], [c.x * .96, c.y - er * .35, c.z + er * .22], fur(shade(lid, .92), id + 'es'), {}, 4, 10); blob(p, 'eye' + s, [er * .92, er, er], [c.x, c.y, c.z], picture(id + 'ey', plain(ec, .06)), {}, 5, 10);
      if (pupil !== undefined) { const d = V(s * (.55 + look[s < 0 ? 0 : 1]), .25 - look[s < 0 ? 0 : 1] * .6, -.8).normalize(); blob(p, 'pupil' + s, [er * .34, er * .30, er * .34], c.clone().addScaledVector(d, er * .82).toArray(), flat(pupil), {}, 3, 7); } }
    if (nostril) blob(p, 'nostril' + s, [.014, .010, .014], tilt(V(s * hw * .22, hy + hh * .28, jz - hm * .86), up).toArray(), ink, {}, 2, 6);
    // Hind leg: thigh forward, shin back, long foot forward.
    const { r: hr = .085, knee = [w * 1.42, y * .72, -.02], long = 1 } = hind, hip = [s * w * .62, y - h * .18, zb - L * .30], kn = [s * knee[0], knee[1], knee[2]], an = [s * knee[0] * .96, .055, zb - L * .06 + .06 * long], to = [s * knee[0] * 1.18, .022, an[2] - .30 * long];
    const LP = (n) => picture(id + n, plain(legColor, .13), area([0, 1, .72, 1], shade(belly, .92)), ...legMarks);
    limb(p, 'thigh' + s, [hip, hip.map((v, i) => v * .45 + kn[i] * .55 + (i === 1 ? .02 : 0)), kn], [hr * 1.35, hr * 1.30, hr * .72], LP('t'), 10); limb(p, 'shin' + s, [kn, kn.map((v, i) => v * .55 + an[i] * .45 + (i === 1 ? .015 : 0)), an], [hr * .74, hr * .80, hr * .42], LP('s'), 9);
    const { r: fr = .052, out = w * 1.12, z: fz = zf - .10 } = fore, sh = [s * w * .72, y - h * .15, zf + .08], el = [s * (out + .06), y * .60, zf + .10], ha = [s * out, .035, fz];
    limb(p, 'arm' + s, [sh, el, ha], [fr * 1.25, fr * .95, fr * .62], LP('a'), 8);
    if (feet) {
      limb(p, 'foot' + s, [an, to], [hr * .44, hr * .30], LP('f'), 7);
      for (let i = 0; i < 4; i++) { const o = (i - 1.2) * .085, e = [to[0] + s * o * 1.1, .010, to[2] - .15 * long + Math.abs(i - 1.8) * .035]; limb(p, `toe${s}${i}`, [[to[0], .022, to[2] + .02], [to[0] + s * o * .7, .022, to[2] - .07 * long], e], [hr * .22, hr * .17, .007], LP('f'), 5); if (pad) blob(p, `toe-pad${s}${i}`, [pad, pad * .45, pad], [e[0], .012, e[2]], fur(shade(belly, .95), id), {}, 3, 7); }
      if (!pad) plate(p, 'web' + s, [[-.10, -.10], [.14, -.10], [.02, .02]], (u, v) => [to[0] + s * u, .014, to[2] + v * long], .008, fur(shade(legColor, .8), id + 'w'));
      for (let i = 0; i < 4; i++) { const o = (i - 1.4) * .055, e = [ha[0] + s * o, .008, ha[2] - .115 + Math.abs(i - 1.5) * .022]; chain(p, `finger${s}${i}`, [[ha[0], .034, ha[2]], [ha[0] + s * o * .7, .022, ha[2] - .06], e], [fr * .42, fr * .32, .006], fur(legColor, id + 'fi'), 5); if (pad) blob(p, `finger-pad${s}${i}`, [pad * .8, pad * .4, pad * .8], [e[0], .010, e[2]], fur(shade(belly, .95), id), {}, 3, 7); }
    } else for (const [n, q, r] of [['hind', an, hr * .5], ['fore', ha, fr * .7]]) limb(p, `${n}-stump${s}`, [[q[0], q[1], q[2]], [q[0] * 1.02, .006, q[2] - .02]], [r, r * 1.15], fur(shade(legColor, .8), id), 8);
  }
  return { hy, jz, hw, hh, hm, zf, zb, w, h, L, y, tilt: (q, lower) => tilt(V(...q), lower ? lo : up) };
}
const backSpots = (p, part, n, fn, { from = .08, to = .88, arc = 80, k = 0 } = {}) => { for (let i = 0; i < n; i++) { const h = skinPoint(p, part, from + ((i * .618 + k) % 1) * (to - from), -arc + ((i * 47 + k * 100) % 100) / 50 * arc); if (h) fn(h, i); } };
/** Torn skin: a raw wound and its flap curling away. */
const peel = (p, id, name, h, r, skin, under) => { gash(p, name, h, r, { long: 1.5, raw: skin, inside: under }); const d = V(h.n.z, .1, -h.n.x).normalize(), e = h.at.clone().addScaledVector(d, r); limb(p, name + '-flap', [e.toArray(), e.clone().addScaledVector(h.n, r * .55).addScaledVector(d, r * .25).toArray(), e.clone().addScaledVector(h.n, r * .62).addScaledVector(d, r * 1.05).toArray()], [r * .55, r * .50, r * .22], fur(skin, id + name), 5); };
/** Ribs and spine lying on a wasted trunk. */
function bones(p, id, q, color, n = 5) {
  const pts = []; for (let i = 0; i <= 8; i++) { const h = skinPoint(p, 'body', .06 + i * .108, 0); if (h) pts.push(h); }
  pts.forEach((h, i) => { bonePlate(p, 'vertebra' + i, h, .036, color, { long: 1.2, lift: 1.0, points: 6 }); });
  for (let i = 0; i < n; i++) for (const s of sides) { const arc = [10, 35, 60, 85, 108].map((d) => skinPoint(p, 'body', .20 + i * .105, s * d)).filter(Boolean); if (arc.length > 2) limb(p, `rib${s}${i}`, arc.map((h) => h.at.toArray()), arc.map((_, j) => (j === arc.length - 1 ? .006 : .017)), fur(color, id + i), 5); }
}
const toad = { y: .30, body: [.33, .26, .78], head: [.28, .17, .26], hind: { r: .078, knee: [.42, .22, .02], long: .8 }, fore: { r: .060 } };

export const ZFROGS = {
  // Bulb of oily flesh, all mouth, on four stumps; white pustules ready to pop.
  frog_mother: (p, id) => {
    const c = 0x33402f, q = anuran(p, id, { color: c, belly: 0x47543a, y: .40, body: [.44, .38, .92], head: [.43, .25, .38], gape: 44, teeth: 5, mouth: 0x2a1420, tongue: 0x5f6a3a, marks: [blotches(10, 4, [0x1c241d, 0x55663f], [0, 1, 0, .9])], hind: { r: .115, knee: [.50, .22, .16], long: .6 }, fore: { r: .090, out: .42 }, eyes: { r: .052, color: 0xd9d8b0, up: .8 }, feet: false });
    backSpots(p, 'body', 15, (h, i) => { const r = .050 + (i % 4) * .014; bead(p, 'pustule' + i, h, r, picture(id + 'pu' + i, plain(0xeeeadb, .05), area([0, 1, 0, .22], 0xd9c98a)), { sink: .22 }); }, { arc: 95 });
    backSpots(p, 'upper-jaw', 5, (h, i) => bead(p, 'brow-pustule' + i, h, .036 + (i % 2) * .012, 0xeeeadb, { sink: .25 }), { from: .3 });
    const drip = []; for (let i = 0; i < 7; i++) { const s = i % 2 ? 1 : -1, h = skinPoint(p, 'body', .2 + i * .09, s * 98); if (!h) continue; const e = h.at; limb(p, 'oil-run' + i, [e.toArray(), [e.x + s * .015, e.y - .10, e.z], [e.x + s * .005, Math.max(.02, e.y - .22 - (i % 3) * .05), e.z]], [.034, .020, .026], flat(0x141a16), 6); drip.push([e.x, e.y - .2, e.z]); }
    wrap(p, 'oil-pool', [[0, .005, q.zf - .12, .22, .008], [0, .008, -.05, .50, .012], [.03, .008, .30, .48, .012], [0, .005, .60, .18, .008]], flat(0x141a16), 10); p.faunaFx = { kind: 'drip', points: drip.slice(0, 5), color: 0x141a16, size: .034, drop: .16, n: 2 };
  },
  zombullfrog: (p, id) => {
    const c = 0x5a6a45; anuran(p, id, { color: c, y: .32, body: [.32, .26, .86], head: [.30, .17, .34], gape: 8, marks: [blotches(8, 3, [0x3f4c34, 0x7a7c52], [0, 1, 0, .7])], eyes: { r: .078, color: 0xe3e4da } });
    backSpots(p, 'body', 8, (h, i) => peel(p, id, 'wound' + i, h, .085 + (i % 3) * .018, i % 2 ? 0x9aa878 : 0x8a9668, 0x120f14), { from: .1, arc: 88 }); for (const s of sides) { const h = skinPoint(p, 'thigh' + s, .5, s * 20); if (h) peel(p, id, 'thigh-wound' + s, h, .045, 0x7d8a5e, 0x120f14); }
    backSpots(p, 'body', 5, (h, i) => { const e = h.at; limb(p, 'goop' + i, [e.toArray(), [e.x * 1.05, e.y - .08, e.z + .01], [e.x * 1.06, e.y - .15, e.z]], [.024, .015, .018], flat(0x120f14), 5); }, { arc: 85, k: .3 });
  },
  // The wailer: mouth thrown open to the sky, thighs like barrels.
  frog_dad: (p, id) => { anuran(p, id, { color: 0x8fae62, belly: 0xc9c48c, y: .42, body: [.36, .29, .82], head: [.32, .18, .36], gape: 58, teeth: 0, mouth: 0x4a1f2a, tongue: 0x9a5a5a, marks: [spots(18, [1.2, 2.4], 0x5f7a3f, [0, 1, 0, .6]), blotches(4, 3, 0x7a4a44, [.2, .9, .1, .6])], hind: { r: .165, knee: [.62, .44, -.08], long: 1.35 }, legMarks: [stripes([.12, .34], 0x5f7a3f, { u0: 0, r: 1.4, broken: .2 })], fore: { r: .075, out: .42 }, eyes: { r: .070, color: 0xd9d6bc, pupil: 0x8a4a3a } }); for (const s of sides) wrap(p, 'wail-sac' + s, [[s * .20, .30, -.52, .02, .02], [s * .25, .31, -.44, .10, .10], [s * .26, .31, -.34, .12, .12], [s * .22, .32, -.24, .04, .05]], picture(id + 'sac', plain(0xc9b98a, .08), (g) => { for (let k = 0; k < 4; k++) g.line([[0, g.r()], [1, g.r()]], .3, 0x9a5a5a); }), 10); backSpots(p, 'thigh', 6, (h, i) => gash(p, 'scar' + i, h, .040, { long: 2.4, raw: 0x8c5a4a, inside: 0x4a2a2a })); },
  toad_zombie: (p, id) => {
    anuran(p, id, { ...toad, color: 0x7d6a4a, belly: 0xa59a74, gape: 14, marks: [blotches(9, 3, [0x5a4a34, 0x6d7048], [0, 1, 0, .8])], eyes: { r: .064, color: 0xb9b48a, pupil: 0x6d3a30, up: .4 } });
    backSpots(p, 'body', 20, (h, i) => bead(p, 'wart' + i, h, .026 + (i % 4) * .009, i % 3 ? 0x8f7a56 : 0x5a4a34, { sink: .3 }), { arc: 75 }); for (const s of sides) { const b = bead; for (let i = 0; i < 3; i++) { const h = skinPoint(p, 'body', .30 + i * .11, s * 78); if (h) { gash(p, `flank-hole${s}${i}`, h, .050, { long: .8, raw: 0x7a3f3a, inside: 0x2b161a, dir: V(0, 1, 0) }); chain(p, `bare-rib${s}${i}`, [h.at.clone().add(V(-s * .02, .075, -.02)).toArray(), h.at.clone().add(V(s * .022, .0, -.02)).toArray(), h.at.clone().add(V(-s * .02, -.075, -.02)).toArray()], [.013, .016, .010], ivory, 5); } } const h = skinPoint(p, 'body', .10, s * 42); if (h) b(p, 'poison-gland' + s, h, .075, 0x8a7048, { sink: .4, stretch: .8 }); }
  },
  frog_shocker: (p, id) => {
    const c = 0x6f9a98, q = anuran(p, id, { color: c, belly: 0xb9cfc4, y: .33, body: [.29, .24, .84], head: [.27, .15, .34], gape: 24, mouth: 0x16323c, tongue: null, marks: [blotches(8, 3, [0x3f605f, 0x8a7a5a], [0, 1, 0, .7]), (g) => { for (let k = 0; k < 5; k++) g.line([[g.r(), g.r() * .5], [g.r(), g.r() * .6]], .4, 0xbdf6ff); }], eyes: { r: .068, color: 0xc9fbff, up: .6 } });
    const zig = (name, a, b, amp) => { const A = V(...a), B = V(...b), n = 6, pts = []; for (let i = 0; i <= n; i++) { const t = i / n, m = A.clone().lerp(B, t), k = i && i < n ? (i % 2 ? amp : -amp) : 0; pts.push([m.x + k * .6, m.y + k + Math.sin(t * 3.14) * amp * 1.4, m.z + k * .5]); } limb(p, name, pts, pts.map((_, i) => (i === 0 || i === n ? .003 : .011)), flat(0xb8f6ff), 4, { glow: true }); };
    for (let i = 0; i < 4; i++) { const x = (i - 1.5) * .11, z = q.jz - q.hm * (.80 - Math.abs(i - 1.5) * .16); zig('lip-arc' + i, q.tilt([x, q.hy - q.hh * .2, z]).toArray(), q.tilt([x * 1.1, q.hy - q.hh * .26, z], true).toArray(), .014); }
    const rods = []; backSpots(p, 'body', 7, (h, i) => { bead(p, 'electric-node' + i, h, .034, flat(0x8fe9ff), { sink: .2, opts: { glow: true } }); rods.push(h.at.clone().addScaledVector(h.n, .03)); }, { arc: 62 });
    for (let i = 0; i + 1 < rods.length; i += 1) zig('skin-arc' + i, rods[i].toArray(), rods[i + 1].toArray(), .030);
    p.faunaFx = { kind: 'spark', points: rods.slice(0, 5).map((v) => v.toArray()), color: 0xb8f6ff, size: .030, n: 3 };
  },
  // Balloon on dragging legs, skin splitting over yellow-brown sludge.
  toad_bloat: (p, id) => {
    const c = 0x4f5638, q = anuran(p, id, { ...toad, color: c, belly: 0x8f8a5a, y: .46, body: [.50, .45, .92], head: [.27, .15, .22], gape: 20, mouth: 0x5a4a1c, tongue: null, marks: [blotches(8, 4, [0x3a4030, 0x6d6e44], [0, 1, 0, .9]), area([0, 1, .55, 1], 0x9a915a, .5)], hind: { r: .062, knee: [.62, .20, .20], long: .7 }, fore: { r: .046, out: .46 }, eyes: { r: .050, color: 0xc9c08a, up: .4 } }), s0 = 0xa8862c;
    for (let i = 0; i < 11; i++) { const a = -80 + (i * 47) % 160, z = .12 + (i * .618) % .60, pts = [0, 1, 2, 3].map((k) => skinPoint(p, 'body', z + k * .055, a + Math.sin(k * 2.4 + i) * 9)).filter(Boolean); if (pts.length > 2) limb(p, 'split' + i, pts.map((h) => h.at.toArray()), pts.map((_, k) => (k % 3 ? .026 : .006)), flat(s0), 5); const h = pts.at(-1); if (h && i % 2) limb(p, 'seep' + i, [h.at.toArray(), [h.at.x * 1.03, h.at.y - .07, h.at.z], [h.at.x * 1.04, h.at.y - .15, h.at.z]], [.020, .013, .018], flat(s0), 5); }
    const m = q.tilt([0, q.hy - q.hh * .30, q.jz - q.hm * .82], true); limb(p, 'sludge-tongue', [[0, m.y + .02, m.z + .10], [0, m.y + .02, m.z - .02], [.01, m.y - .10, m.z - .05], [0, .03, m.z - .05]], [.05, .05, .026, .045], flat(s0), 7); wrap(p, 'sludge-pool', [[0, .005, m.z - .22, .06, .008], [.02, .010, m.z - .06, .20, .014], [0, .006, m.z + .14, .10, .008]], flat(s0), 9);
    p.faunaFx = { kind: 'drip', points: [[0, m.y - .02, m.z - .05], [.42, .40, .1], [-.42, .40, .0]], color: s0, size: .034, drop: .30, n: 2 };
  },
  zombtreefrog: (p, id) => {
    const c = 0x7f9a5c; anuran(p, id, { color: c, belly: 0xcfcab0, y: .40, body: [.21, .18, .80], head: [.23, .13, .27], arch: .03, gape: 5, marks: [blotches(5, 3, [0x5f6a48, 0x9a9a7a], [0, 1, 0, .7]), area([.0, .9, .52, .60], 0xd9cfa0)], hind: { r: .066, knee: [.47, .50, -.16], long: 1.35 }, fore: { r: .038, out: .36, z: -.52 }, eyes: { r: .098, color: 0xe6e4d6, pupil: 0x8c9088, up: .62, look: [-.5, .55] }, pad: .034, legMarks: [stripes([.5], 0xc98a4a, { u0: 0, r: 1.2 })] });
    backSpots(p, 'body', 5, (h, i) => gash(p, 'tear' + i, h, .034, { long: 2, raw: 0x8c6a58, inside: 0x3a2024 }), { arc: 70 });
  },
  // Flat to the floor, long limbs, wrapped in dark.
  frog_shadow: (p, id) => {
    const c = 0x22262a, q = anuran(p, id, { color: c, belly: 0x2c3234, y: .15, body: [.20, .10, .84], head: [.21, .085, .32], gape: 4, marks: [blotches(8, 3, 0x14171a, [0, 1, 0, .9])], hind: { r: .050, knee: [.58, .22, -.24], long: 1.5 }, fore: { r: .034, out: .44, z: -.62 }, eyes: { r: .044, color: 0x9fb58a, pupil: 0x0c0e10, up: .5 }, pad: .026 });
    for (let i = 0; i < 6; i++) { const h = skinPoint(p, 'body', .18 + i * .13, i % 2 ? 40 : -40); if (h) tendril(p, 'shadow-wisp' + i, h, .24, .026, 0x101215, [i % 2 ? .4 : -.4, .1, 1.0]); }
    darken(p, id, [[/^shadow-wisp/, [0x171b1f, 0x20262a, 0x2c3338]], [/^head|^jaw|^lip/, [0x2a3234, 0x39443f, 0x505d55]], [/leg|thigh|shin|arm|foot|toe|hand|finger|pad/, [0x252c2f, 0x343d3e, 0x4a5553]], [/./, [0x1e2427, 0x2b3335, 0x414b4a]]]);
    p.faunaFx = { kind: 'puff', points: [[-.25, .1, .1], [.25, .1, .2], [0, .16, .5], [0, .1, q.jz - .2]], color: 0x15181c, size: .080, n: 3, rise: .20 };
  },
  // Dune-buggy bulk under a bursting mountain range of warts, sludge from both ends.
  toad_wart: (p, id) => {
    const c = 0x6a5b3c, y2 = 0xd0b43a, q = anuran(p, id, { ...toad, color: c, belly: 0x9a8c5c, y: .36, body: [.46, .34, .92], head: [.34, .19, .24], gape: 16, mouth: 0x6a5a1c, tongue: null, marks: [blotches(9, 4, [0x4a4230, 0x6d7040], [0, 1, 0, .8])], hind: { r: .092, knee: [.60, .24, .14], long: .7 }, fore: { r: .080, out: .50 }, eyes: { r: .050, color: 0xc9b85a, pupil: 0x2a1c16, up: .3 } });
    backSpots(p, 'body', 22, (h, i) => { const r = .055 + (i % 5) * .019; bead(p, 'great-wart' + i, h, r, i % 2 ? 0x8a7348 : 0x7a6840, { sink: .22 }); const k = h.at.clone().addScaledVector(h.n, r * 1.30); bead(p, 'wart-head' + i, { at: k, n: h.n }, r * .46, flat(y2), { sink: .3 }); }, { arc: 72 });
    const m = q.tilt([0, q.hy - q.hh * .3, q.jz - q.hm * .85], true); for (const [n, a] of [['mouth', [[0, m.y + .03, m.z + .10], [0, m.y + .02, m.z - .03], [.02, .10, m.z - .08], [.01, .02, m.z - .07]]], ['rear', [[0, .24, q.zb - .10], [0, .22, q.zb + .02], [-.02, .10, q.zb + .06], [0, .02, q.zb + .07]]]]) { limb(p, n + '-sludge', a, [.07, .07, .045, .07], flat(y2), 7); const e = a.at(-1); wrap(p, n + '-pool', [[0, .005, e[2] - .20, .08, .008], [.02, .010, e[2] - .02, .24, .014], [0, .006, e[2] + .18, .09, .008]], flat(y2), 9); }
    p.faunaFx = { kind: 'drip', points: [[0, m.y, m.z - .06], [0, .2, q.zb + .05]], color: y2, size: .045, drop: .20, n: 3 };
  },
  // Skull mask with a jagged beak, sockets deep; back paved with osteoderms.
  toad_bone: (p, id) => {
    const c = 0x4c5640, b = 0xd9cfae, q = anuran(p, id, { ...toad, color: c, y: .34, body: [.36, .28, .84], head: [.29, .17, .27], gape: 10, marks: [blotches(8, 3, [0x343c2e, 0x646a4a], [0, 1, 0, .8])], eyes: { r: 0 }, nostril: false, hind: { r: .092, knee: [.48, .26, .02], long: .85 }, fore: { r: .070 } }), T = (x, y, z) => q.tilt([x, y, z]).toArray(), { hy, jz, hw, hh, hm } = q;
    const mask = picture(id + 'mask', plain(b, .10), (g) => { for (let k = 0; k < 7; k++) g.line([[g.r(), g.r() * .7], [g.r(), g.r() * .7]], .3, 0x8d8468); });
    wrap(p, 'death-mask', [[0, hy - hh * .10, jz - hm * 1.05, hw * .36, hh * .34, hh * .10], [0, hy - hh * .10, jz - hm * .90, hw * .74, hh * .66, hh * .12], [0, hy - hh * .10, jz - hm * .52, hw * 1.06, hh * 1.10, hh * .16], [0, hy - hh * .10, jz - hm * .10, hw * 1.14, hh * 1.42, hh * .24], [0, hy - hh * .05, jz + .07, hw * 1.0, hh * 1.36, hh * .3]], mask, 12); warp(p, 'death-mask', (v) => q.tilt([v.x, v.y, v.z]));
    limb(p, 'bone-beak', [T(0, hy + hh * .15, jz - hm * .86), T(0, hy + hh * .05, jz - hm * 1.20), T(0, hy - hh * .55, jz - hm * 1.38), T(0, hy - hh * .95, jz - hm * 1.30)], [hw * .42, hw * .30, hw * .15, .003], mask, 8);
    for (const s of sides) { const e = V(...T(s * hw * .72, hy + hh * .62, jz - hm * .42)); blob(p, 'socket-rim' + s, [.075, .070, .060], e.toArray(), fur(b, id), {}, 4, 9); blob(p, 'socket' + s, [.052, .048, .040], [e.x + s * .022, e.y + .008, e.z - .034], ink, {}, 3, 9); blob(p, 'dead-eye' + s, [.027, .027, .022], [e.x + s * .030, e.y + .010, e.z - .062], flat(0xc9c49a), {}, 3, 7); chain(p, 'brow-horn' + s, [[e.x, e.y + .05, e.z + .03], [e.x + s * .05, e.y + .15, e.z + .14]], [.050, .004], fur(b, id), 6); for (let i = 0; i < 6; i++) { const t = i / 5, x = s * hw * (.40 + .72 * t), z = jz - hm * (1.0 - .85 * t); chain(p, `jag${s}${i}`, [T(x, hy - hh * .10, z), T(x * 1.02, hy - hh * (.62 + (i % 2) * .22), z - .015)], [.036, .002], fur(b, id), 5); } }
    backSpots(p, 'body', 26, (h, i) => bonePlate(p, 'osteoderm' + i, h, .052 + (i % 4) * .012, i % 3 ? b : 0xb5ab8a, { lift: .75, points: 6 }), { arc: 74 });
  },
  // Dried on a windowsill: paper flat, stiff limbs flung out, ribs through the skin.
  frog_husk: (p, id) => {
    const c = 0x9a8258, q = anuran(p, id, { color: c, belly: 0xb09a70, y: .16, body: [.24, .075, .82], head: [.24, .075, .30], gape: 12, mouth: 0x2c2018, tongue: null, marks: [(g) => { for (let k = 0; k < 16; k++) { const u = g.r(), v = g.r(); g.line([[u, v], [u + .05, v + .12], [u + .02, v + .22]], .35, 0x4a3a26); } }], legMarks: [(g) => { for (let k = 0; k < 7; k++) g.rect(g.r(), 0, .02, 1, 0x4a3a26); }], hind: { r: .040, knee: [.56, .13, .06], long: 1.25 }, fore: { r: .028, out: .46, z: -.52 }, eyes: { r: .036, color: 0x2a1e18, up: .3, lid: 0x7a6442 } });
    bones(p, id, q, 0xc9b68a, 5); for (const s of sides) limb(p, 'hip-bone' + s, [[s * .05, .20, .22], [s * .10, .215, .34], [s * .14, .17, .44]], [.020, .024, .010], fur(0xc9b68a, id), 5);
    p.faunaFx = { kind: 'puff', points: [[-.12, .24, -.05], [.12, .24, .15], [0, .24, .35]], color: 0xb09a6a, size: .042, n: 3, rise: .30 };
  },
  // All bone and tight leather, back hunched, strips of skin hanging, ash trailing.
  frog_mummy: (p, id) => {
    const c = 0x6d5c45, bone = 0xc4b48c, q = anuran(p, id, { color: c, belly: 0x54452f, y: .36, body: [.20, .20, .86], arch: .05, head: [.29, .15, .36], gape: 22, teeth: 4, mouth: 0x1a1210, tongue: null, marks: [stripes([.1, .3, .5], 0x4a3c2a, { u0: 0, r: .8, broken: .25 }), blotches(5, 3, 0x8d7a58, [0, 1, 0, .8])], hind: { r: .046, knee: [.50, .48, -.12], long: 1.2 }, fore: { r: .034, out: .38 }, eyes: { r: .056, color: 0x120d0c, up: .45, lid: bone }, legColor: 0x7d6b50 });
    bones(p, id, q, bone, 6); for (const s of sides) { for (const [i, z] of [[0, 0], [1, .1]]) { const k = p.blocks.find((b) => b.name === `shin${s}`); if (k) { const h = skinPoint(p, `shin${s}`, .35 + i * .25, s * 60); if (h) { limb(p, `hanging-skin${s}${i}`, [h.at.toArray(), [h.at.x + s * .02, h.at.y - .08, h.at.z + z * .1], [h.at.x + s * .01, Math.max(.02, h.at.y - .17), h.at.z + .02]], [.026, .024, .004], fur(0x8d7a58, id), 4); } } } limb(p, 'pelvis' + s, [[s * .05, .50, .16], [s * .11, .47, .30], [s * .13, .34, .42]], [.026, .032, .014], fur(bone, id), 6); limb(p, 'bare-knee' + s, [[s * .47, .46, -.10], [s * .51, .50, -.14], [s * .50, .42, -.10]], [.034, .046, .030], fur(bone, id), 6); }
    p.faunaFx = { kind: 'flake', points: [[-.2, .45, .1], [.2, .45, .2], [0, .5, -.1], [0, .4, .45]], color: 0x4a4541, size: .024, n: 4, drop: .40 };
  },
  // Warped lump: one side shrunk, folds like a dried fruit, smoke from every crease.
  frog_smoker_hulk: (p, id) => {
    const c = 0x57483a; anuran(p, id, { color: c, belly: 0x463a30, y: .42, body: [.42, .36, .90], arch: .03, head: [.32, .19, .28], gape: 18, mouth: 0x1c100c, tongue: null, marks: [(g) => { for (let k = 0; k < 11; k++) { const u = k / 11; g.line([[u, 0], [u + .05, .3], [u - .02, .6], [u + .04, 1]], .7, k % 2 ? 0x2c241e : 0x7d6a54); } }], hind: { r: .125, knee: [.58, .38, -.02], long: .9 }, fore: { r: .095, out: .48 }, eyes: { r: .044, color: 0xd9803a, up: .2 } });
    warp(p, () => true, (v) => { const k = Math.min(1, v.y / .25), t = Math.min(1, v.y / .15); const f = 1 + .10 * Math.sin(v.z * 26 + v.x * 8) * k; return V((v.x < 0 ? v.x * (1 - .20 * k) : v.x * 1.06) * (1 + (f - 1) * t), v.y * (1 + (f - 1) * .8) + (v.x > 0 ? .07 : -.05) * k * Math.min(1, Math.abs(v.x) * 4), v.z + Math.sin(v.x * 9) * .03 * k); });
    for (let i = 0; i < 8; i++) { const arc = [-75, -40, -5, 30, 65].map((d, j) => skinPoint(p, 'body', .10 + i * .10 + Math.sin(j * 1.9 + i) * .025, d)).filter(Boolean); if (arc.length > 3) limb(p, 'dry-fold' + i, arc.map((h) => h.at.toArray()), arc.map((_, j) => (j === 0 || j === arc.length - 1 ? .008 : .034)), fur(i % 2 ? 0x6d5a48 : 0x4a3c30, id + i), 6); }
    const vents = []; backSpots(p, 'body', 5, (h, i) => { gash(p, 'smoke-vent' + i, h, .050, { long: 1.2, raw: 0x2c241e, inside: 0x0f0b0a }); vents.push(h.at.toArray()); }, { arc: 55, k: .4 }); p.faunaFx = { kind: 'puff', points: vents, color: 0x5f5a56, size: .110, n: 4, rise: .75 };
  },
  // Acid weeping from open pores, eaten skin, a gut that drags.
  gastro_bufo: (p, id) => {
    const c = 0x3f4c38, acid = 0xa8d63a, q = anuran(p, id, { ...toad, color: c, belly: 0x7f8a4a, y: .38, body: [.41, .33, .86], head: [.31, .18, .27], gape: 28, mouth: 0x4f6a1c, tongue: 0x7a9a3a, teeth: 3, marks: [blotches(8, 3, [0x2a3428, 0x5f6c42], [0, 1, 0, .8]), spots(10, [.8, 1.4], 0x8fae3a, [0, 1, 0, .7])], hind: { r: .092, knee: [.55, .30, .06], long: .9 }, fore: { r: .074, out: .46 }, eyes: { r: .060, color: 0xc4d66a, pupil: 0x1c2414, up: .4 } }), pts = [];
    wrap(p, 'hanging-gut', [[0, .16, -.22, .16, .06], [0, .13, -.02, .30, .10, .11], [0, .13, .20, .28, .10, .11], [0, .17, .36, .12, .05]], picture(id + 'g', plain(0x8f9a52, .1), (g) => { for (let k = 0; k < 6; k++) g.line([[g.r(), .2], [g.r(), .9]], .4, 0x5a6a2c); }), 12);
    backSpots(p, 'body', 13, (h, i) => { gash(p, 'pore' + i, h, .036 + (i % 3) * .008, { long: 1, raw: 0x6d7a34, inside: acid }); const e = h.at; if (i % 2) { limb(p, 'acid-run' + i, [e.toArray(), [e.x * 1.10, e.y - .10, e.z + .01], [e.x * 1.14, e.y - .19, e.z]], [.024, .015, .020], flat(acid), 5, { glass: true }); pts.push([e.x * 1.1, e.y - .15, e.z]); } }, { arc: 80 });
    for (const [i, [x, z, r]] of [[-.46, .10, .17], [.44, -.16, .15], [.02, q.jz - .34, .17]].entries()) wrap(p, 'acid-pool' + i, [[x, .005, z - r, r * .3, .006], [x + .01, .008, z, r, .011], [x, .005, z + r * .9, r * .4, .006]], flat(acid), 9, { glass: true });
    p.faunaFx = { kind: 'drip', points: pts.slice(0, 5), color: acid, size: .034, drop: .26, n: 2 };
  },
};
