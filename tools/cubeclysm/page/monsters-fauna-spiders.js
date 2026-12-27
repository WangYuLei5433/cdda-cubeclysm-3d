// Spiders of every size, a spider's lost leg, and the centipedes.
import { V, area, bead, blob, blotches, bonePlate, chain, flat, fur, gash, ink, ivory, limb, line, moldPatch, mushroom, picture, placed, plain, pose, rings, shade, sides, skinPoint, spots, stripes, tendril, warp, wrap, parts } from './monsters-fauna-kit.js';
import { chitin, facetEye, leg, legPaint, tergites } from './monsters-fauna-bug-kit.js';

/**
 * ceph [w, h, half length], abd [w, h, length, raise], leg { span, knee, r, bands, fore (thicker
 * front pair), hair }, eyes [[x, y, z, r]…] on the front of the head, fang size, marks for the abdomen.
 */
function arachnid(p, id, { color, belly = shade(color, .8), ceph = [.17, .13, .22], abd = [.21, .19, .50, .02], y = .36, legs: L, eyes, fang = 1, marks = [], headMarks = [], hair = 0, hairColor = shade(color, 1.35), palp = 1, eyeColor = 0x1c181c }) {
  const [cw, ch, cl] = ceph, [aw, ah, al, up] = abd, zc = -.16;
  wrap(p, 'fore-body', [[0, y - ch * .05, zc - cl, cw * .52, ch * .55], [0, y + ch * .10, zc - cl * .86, cw * .66, ch * .80], [0, y + ch * .05, zc - cl * .35, cw * .88, ch * .92], [0, y, zc + cl * .35, cw, ch * .80], [0, y - ch * .1, zc + cl, cw * .45, ch * .45]], picture(id + 'c', plain(color, .12), area([0, 1, .7, 1], belly), ...headMarks), 12);
  const z0 = zc + cl * .92;
  wrap(p, 'abdomen', [[0, y - .01, z0, aw * .22, ah * .24], [0, y + up * .4, z0 + al * .14, aw * .68, ah * .68], [0, y + up * .8, z0 + al * .36, aw * .98, ah * .98], [0, y + up, z0 + al * .58, aw, ah], [0, y + up * .8, z0 + al * .82, aw * .68, ah * .68], [0, y + up * .5, z0 + al, aw * .18, ah * .20]], picture(id + 'a', plain(color, .12), area([0, 1, .72, 1], belly), ...marks), 14);
  for (const s of sides) {
    for (let i = 0; i < 4; i++) {
      const f = i === 0 ? L.fore ?? 1 : 1, sp = L.span * [1.02, .92, .88, 1.05][i], a = [-.95, -.30, .32, .92][i], o = [Math.cos(a), Math.sin(a)], r = L.r * f, x0 = cw * .75, z = zc - cl * .45 + i * cl * .32;
      const kn = [x0 + sp * .34 * o[0], y + L.knee * (i === 0 ? L.foreKnee ?? 1 : 1), z + sp * .36 * o[1]], sh = [x0 + sp * .70 * o[0], y * .52 + L.knee * .30, z + sp * .74 * o[1]], toe = [x0 + sp * .92 * o[0], .010, z + sp * o[1]];
      leg(p, `leg${s}${i}`, s, [[x0 * .8, y - ch * .2, z], kn, sh, toe], [r * 1.1, r, r * .66, r * .26], legPaint(id + 'l', L.color ?? color, { bands: L.bands ?? 0, band: L.band }), { facets: L.facets ?? 6, claw: L.claw ?? 0 });
      if (L.hair) for (let j = 0; j < L.hair; j++) { const t = (j + .5) / L.hair, q = kn.map((v, k) => v + (sh[k] - v) * t); chain(p, `leg-hair${s}${i}${j}`, [[s * q[0], q[1] + r * .5, q[2]], [s * (q[0] + r * 1.1), q[1] + r * 2.1, q[2] + r * (j % 2 ? 1.2 : -.6)]], [r * .22, .001], flat(hairColor), 4); }
    }
    // Palps and fangs.
    limb(p, 'palp' + s, [[s * cw * .40, y - ch * .35, zc - cl * .92], [s * cw * .62, y - ch * .05, zc - cl * 1.22], [s * cw * .55, y - ch * .85, zc - cl * 1.50]], [L.r * .75 * palp, L.r * .72 * palp, L.r * .62 * palp], legPaint(id + 'p', L.color ?? color, { joints: [.5] }), 6);
    limb(p, 'fang-base' + s, [[s * cw * .24, y - ch * .1, zc - cl * .92], [s * cw * .27, y - ch * .35, zc - cl * (1.08 + .06 * fang)], [s * cw * .25, y - ch * (.65 + .25 * fang), zc - cl * (1.08 + .05 * fang)]], [ch * .32 * fang, ch * .36 * fang, ch * .24 * fang], fur(shade(color, .7), id + 'f'), 8);
    chain(p, 'fang' + s, [[s * cw * .25, y - ch * (.62 + .25 * fang), zc - cl * (1.08 + .05 * fang)], [s * cw * .27, y - ch * (.72 + .55 * fang), zc - cl * (1.18 + .05 * fang)], [s * cw * .10, y - ch * (.80 + .85 * fang), zc - cl * 1.08]], [ch * .17 * fang, ch * .12 * fang, .002], ink, 6);
    limb(p, 'spinneret' + s, [[s * aw * .10, y + up * .5, z0 + al * .97], [s * aw * .18, y + up * .5 + .02, z0 + al * 1.09]], [aw * .10, aw * .04], fur(shade(color, .75), id), 5);
  }
  eyes.forEach(([x, h, z, r], i) => { for (const s of sides) { const c = [s * x * cw, y + h * ch, zc - cl * z]; blob(p, `eye${s}${i}`, [r, r, r * .8], c, fur(eyeColor, id + 'e'), {}, 4, 8); if (r > .028) blob(p, `glint${s}${i}`, [r * .28, r * .28, r * .22], [c[0] - r * .2, c[1] + r * .42, c[2] - r * .62], flat(0xe6e2dc), {}, 2, 5); } });
  for (let i = 0; i < hair; i++) { const part = i % 4 === 0 ? 'fore-body' : 'abdomen', h = skinPoint(p, part, .10 + (i * .618) % .82, -85 + (i * 47) % 170); if (h) chain(p, 'hair' + i, [h.at.toArray(), h.at.clone().addScaledVector(h.n, .055 + (i % 3) * .015).add(V(0, 0, .035)).toArray()], [.012, .001], flat(hairColor), 4); }
  return { y, zc, cl, z0, al, aw, ah };
}
const EIGHT = (k = 1) => [[.22, .72, 1.00, .030 * k], [.52, .66, .95, .022 * k], [.24, .38, 1.04, .020 * k], [.56, .36, .98, .018 * k]];
const JUMP = (k = 1) => [[.27, .30, .98, .072 * k], [.70, .36, .86, .046 * k], [.74, .74, .52, .022 * k], [.70, .72, .18, .034 * k]];
const WOLF = (k = 1) => [[.24, .55, .98, .050 * k], [.44, .95, .72, .036 * k], [.20, .15, 1.02, .018 * k], [.46, .18, .97, .018 * k]];
/** Spiderlings: big head, small abdomen, stubby pale legs. */
const young = (o, k = 1) => ({ ...o, ceph: [.19 * k, .17 * k, .20 * k], abd: [.17 * k, .16 * k, .34 * k, .03], y: .26, legs: { ...o.legs, span: o.legs.span * .72, r: o.legs.r * .92, hair: 0 }, hair: 0, fang: (o.fang ?? 1) * .75 });

const cellar = { color: 0xa58a66, belly: 0xc9b48c, ceph: [.105, .080, .115], abd: [.095, .098, .46, .01], y: .74, eyes: [[.30, .75, .92, .022], [.62, .55, .86, .019], [.60, .15, .96, .015]], legs: { span: 1.16, knee: .38, r: .024, bands: 5, band: 0x5a4632, claw: 0 }, marks: [blotches(7, 2, [0x6d5438, 0x7d6446], [.1, .9, 0, .5]), stripes([.02], 0x5a4632, { u0: .05, r: .8 })], fang: .9 };
const graspers = (p, id, span, y, r = .016, c = 0x6d5438) => { for (const s of sides) for (let i = 0; i < 4; i++) { const sp = span * [1.02, .92, .88, 1.05][i], a = [-.95, -.30, .32, .92][i], q = [s * (.079 + sp * .92 * Math.cos(a)), .012, -.16 - .052 + i * .037 + sp * Math.sin(a)]; for (const k of [-1, 0, 1]) { const b = a + k * .75; chain(p, `grasper${s}${i}${k}`, [[q[0], .035, q[2]], [q[0] + s * Math.cos(b) * .075, .050, q[2] + Math.sin(b) * .075], [q[0] + s * Math.cos(b) * .125, .004, q[2] + Math.sin(b) * .125]], [r, r * .8, .001], fur(c, id), 4); } } };
const wolf = { color: 0x7d5a3e, belly: 0xa38460, ceph: [.17, .15, .25], abd: [.18, .17, .46, .01], y: .36, eyes: WOLF(), legs: { span: .78, knee: .26, r: .047, bands: 4, band: 0x4f3826, hair: 4 }, hair: 16, headMarks: [stripes([.10, .52], 0x3f2c20, { u0: 0, r: 1.5 }), stripes([0], 0xb8976a, { u0: 0, r: 1 })], marks: [stripes([.12], 0x3f2c20, { u0: .0, u1: .9, r: 1.6, broken: .15 }), (g) => { for (let k = 0; k < 5; k++) { g.line([[.30 + k * .13, 0], [.38 + k * .13, .20]], .8, 0xc9a878); } }, spots(16, [.7, 1.2], 0x3f2c20, [.1, .95, .25, .7])] };
const jumper = { color: 0x4a4048, belly: 0x8c8088, ceph: [.21, .18, .24], abd: [.19, .18, .42, .02], y: .30, eyes: JUMP(), eyeColor: 0x1a1c22, legs: { span: .62, knee: .17, r: .046, fore: 1.6, foreKnee: 1.3, bands: 3, band: 0xd9d4cc, hair: 3 }, hair: 18, hairColor: 0xd9d4cc, palp: 1.25, headMarks: [area([0, .10, .3, 1], 0xd9d4cc), stripes([.44], 0xd9d4cc, { u0: 0, r: 1 })], marks: [(g) => { g.line([[.12, .05], [.18, .5]], 1.6, 0xefeae0); for (const [u, v, r] of [[.42, .12, 2.6], [.66, .16, 2], [.82, .08, 1.6]]) g.dot(u, v, r, 0xefeae0); }] };
const trap = { color: 0x45322a, belly: 0x5f4638, ceph: [.23, .17, .26], abd: [.22, .20, .44, .01], y: .30, eyes: [[.10, .95, .66, .030], [.24, .90, .70, .026], [.12, .98, .50, .020]], legs: { span: .62, knee: .16, r: .062, hair: 2 }, fang: 1.45, hair: 10, headMarks: [area([.42, .50, 0, .4], 0x241a18)], marks: [(g) => { for (let k = 0; k < 6; k++) g.line([[.2 + k * .13, 0], [.27 + k * .13, .42]], .8, 0x2a1e1a); }] };
const widow = { color: 0x232129, belly: 0x18161c, ceph: [.12, .10, .17], abd: [.255, .27, .50, .09], y: .42, eyes: EIGHT(.8), eyeColor: 0x8a8690, legs: { span: .90, knee: .33, r: .032 }, fang: 1, marks: [spots(8, [.6, 1], 0x4a4652, [.2, .8, .1, .4])] };
const web = { color: 0xb3b1aa, belly: 0xd2cfc6, ceph: [.14, .12, .23], abd: [.17, .16, .56, .02], y: .42, eyes: EIGHT(), legs: { span: 1.0, knee: .30, r: .032, bands: 5, band: 0x85827a, hair: 2 }, hair: 8, headMarks: [stripes([.14, .5], 0x7a766c, { u0: 0, r: 1.3 })], marks: [stripes([.16], 0x7a766c, { u0: 0, r: 1.4, broken: .1 }), (g) => { for (let k = 0; k < 6; k++) g.line([[.18 + k * .13, .26], [.12 + k * .13, .55]], .7, 0x8f8b80); }] };
function hourglass(p, id, size, at = .42) { // two triangles, tip to tip, on top of the bulb where the player sees them
  const pts = []; for (let k = 0; k <= 6; k++) { const t = k / 6, h = skinPoint(p, 'abdomen', at - size * .5 + size * t, 0), w = Math.abs(t - .5) * 2 * .110 + .018; pts.push([h.at.x, h.at.y - .012, h.at.z, w, .030, .02]); }
  wrap(p, 'red-hourglass', pts, picture(id + 'hg', plain(0xd02c28, .06)), 8);
}
/** Spiderling riding somewhere: a bead with eight threads. */
const baby = (p, id, name, at, r, c) => { blob(p, name, [r, r * .85, r * 1.15], at, fur(c, name), {}, 3, 7); blob(p, name + '-head', [r * .6, r * .55, r * .6], [at[0], at[1] + r * .1, at[2] - r * 1.3], fur(shade(c, .8), name), {}, 3, 6); for (const s of sides) for (let i = 0; i < 3; i++) chain(p, `${name}-leg${s}${i}`, [[at[0] + s * r * .4, at[1], at[2] - r * .8 + i * r * .5], [at[0] + s * r * 1.5, at[1] + r * .9, at[2] - r * 1.3 + i * r * 1.0], [at[0] + s * r * 2.1, at[1] - r * .4, at[2] - r * 1.5 + i * r * 1.3]], [r * .18, r * .14, .001], flat(shade(c, .8)), 4); };
/** A cellar leg that forks and forks again. */
function branch(p, id, name, from, dir, length, r, depth, color, turn = 1) {
  const a = V(...from), d = V(...dir).normalize(), mid = a.clone().addScaledVector(d, length * .5).add(V(0, length * .10, 0)), end = a.clone().addScaledVector(d, length);
  if (end.y < .012) end.y = .012;
  limb(p, name, [a.toArray(), mid.toArray(), end.toArray()], [r, r * .92, r * .72], legPaint(id + 'b' + depth, color, { bands: 3, band: shade(color, .6) }), 5);
  if (depth === 0) { for (const k of [-1, 0, 1]) { const e = d.clone().applyAxisAngle(V(0, 1, 0), k * .8); chain(p, name + 'claw' + k, [end.toArray(), end.clone().addScaledVector(e, r * 5).setY(Math.max(.004, end.y - r * 2)).toArray()], [r * .7, .001], fur(shade(color, .5), id), 4); } return; }
  for (const k of [-1, 1]) { const e = d.clone().applyAxisAngle(V(0, 1, 0), k * .52 * turn + .12); e.y = depth === 1 ? -Math.max(.2, end.y / length * 1.35) : e.y - .45; branch(p, id, name + (k > 0 ? 'a' : 'b'), end.toArray(), e.toArray(), length * .74, r * .72, depth - 1, color, -turn); }
}

// --- centipedes ---------------------------------------------------------------------------------------
/** path(t) → [x, z] along the ground, t 0 = head; n segments, legs `reach` long. */
function centipede(p, id, { color, legColor, n = 14, w = .10, h = .055, y = .13, path, reach = .24, r = .017, alt = shade(color, .84), jaw = 1, feel = .55, metal, spikes, lift = () => 0, every = 1, headColor = shade(color, .8), eyeR = .018, tail = .36, drip }) {
  const P = (t) => { const [x, z] = path(t); return V(x, y + lift(t), z); }, W = (t) => w * (1 - .22 * t) * (t < .06 ? .85 : 1);
  const at = [];
  for (let i = 0; i < n; i++) {
    const t = i / n, a = P(t), b = P((i + 1) / n), d = b.clone().sub(a), ww = W(t + .5 / n), c = i % 2 ? alt : color;
    const run = d.clone(), e = (k) => a.clone().addScaledVector(run, k);
    wrap(p, 'plate' + i, [[...e(-.06).toArray(), ww * .82, h * .85, h * .6], [...e(.16).toArray(), ww * .98, h, h * .7], [...e(.82).toArray(), ww * (metal ? 1.12 : 1.04), h * (metal ? 1.18 : 1.04), h * .7], [...e(1.12).toArray(), ww * .80, h * .75, h * .6]], metal ? picture(id + 'p' + i, plain(c, .10), area([.70, .82, 0, .5], shade(c, 1.5)), area([0, .12, 0, 1], shade(c, .55)), spots(4, [.7, 1.4], 0x4a3c34, [.1, .9, .05, .5])) : chitin(id + 'p' + i, c, area([.80, 1, 0, .6], shade(c, .72))), 10, metal ? { metal: true } : {});
    d.setY(0).normalize(); const o = V(d.z, 0, -d.x); // o: right side when heading −z… both signs used anyway
    at.push({ p: e(.5), d, o, w: ww });
    if (i % every === 0) for (const s of sides) {
      const m = e(.5), back = .10 + .45 * (t - .35), q = (out, yy, along) => m.clone().addScaledVector(o, s * out).addScaledVector(d, along).setY(yy).toArray(), L = reach * (.85 + .35 * t), ph = Math.sin(i * 1.15 + (s > 0 ? 1.4 : 0)) * L * .16;
      limb(p, `leg${s}-${i}`, [q(ww * .75, m.y - h * .3, 0), q(ww + L * .45, m.y + L * .22, back * L * .5 + ph * .4), q(ww + L * .85, m.y * .45, back * L + ph), q(ww + L, .004 + lift(t) * .6, back * L * 1.3 + ph)], [r, r * .9, r * .6, .002], legPaint(id + 'l', legColor), 5);
    }
    if (spikes) for (const s of sides) { const m = e(.72); chain(p, `plate-spike${s}${i}`, [m.clone().addScaledVector(o, s * ww * .95).toArray(), m.clone().addScaledVector(o, s * ww * 1.45).addScaledVector(d, ww * .45).toArray()], [h * .42, .002], fur(shade(c, 1.2), id), 5, { metal: !!metal }); }
  }
  const a = P(0), d = P(.03).sub(a).setY(0).normalize(), o = V(d.z, 0, -d.x), Q = (x, yy, back) => a.clone().addScaledVector(o, x).addScaledVector(d, back).add(V(0, yy, 0)).toArray();
  wrap(p, 'head', [[...Q(0, -.01, -w * 1.55), w * .45, h * .5], [...Q(0, 0, -w * 1.2), w * .88, h * .85], [...Q(0, 0, -w * .5), w * 1.02, h], [...Q(0, 0, w * .1), w * .7, h * .85]], chitin(id + 'h', headColor), 10);
  for (const s of sides) {
    blob(p, 'eye' + s, [eyeR, eyeR, eyeR], Q(s * w * .74, h * .45, -w * 1.18), ink, {}, 3, 7);
    limb(p, 'antenna' + s, [Q(s * w * .35, h * .2, -w * 1.5), Q(s * (w * .9 + feel * .22), h + feel * .22, -w * 1.5 - feel * .35), Q(s * (w * 1.1 + feel * .48), h + feel * .16, -w * 1.5 - feel * .75), Q(s * (w * 1.0 + feel * .55), h * .5, -w * 1.5 - feel)], [r * .9, r * .75, r * .5, .002], picture(id + 'an', plain(legColor), rings(10, shade(legColor, .65))), 5);
    // Venom claws under the head.
    const j = [Q(s * w * .75, -h * .5, -w * .6), Q(s * w * 1.35 * Math.sqrt(jaw), -h * .55, -w * 1.5), Q(s * w * .95 * Math.sqrt(jaw), -h * .6, -w * (1.7 + .55 * jaw)), Q(s * w * .10, -h * .65, -w * (1.75 + .65 * jaw))];
    limb(p, 'venom-claw' + s, j, [w * .30 * jaw, w * .27 * jaw, w * .15 * jaw, .002], picture(id + 'v', plain(shade(headColor, .8)), area([.72, 1, 0, 1], 0x1c1418)), 7);
    if (metal) for (let i = 0; i < 3; i++) { const k = .3 + i * .3, b = j[1].map((v, q) => v + (j[2][q] - v) * k); chain(p, `claw-tooth${s}${i}`, [b, V(...b).addScaledVector(o, -s * w * .38).addScaledVector(d, -w * .10).toArray()], [w * .10, .002], ivory, 4); }
    const e = P(1), f = e.clone().sub(P(.97)).setY(0).normalize(), g = V(f.z, 0, -f.x), T = (x, yy, b) => e.clone().addScaledVector(g, s * x).addScaledVector(f, b).add(V(0, yy, 0)).toArray();
    limb(p, 'tail-leg' + s, [T(w * .35, 0, -.02), T(w * .75, h + tail * .12, tail * .42), T(w * 1.05, h * .4, tail * .8), T(w * .9, -h * .3, tail)], [r * 1.25, r * 1.1, r * .8, .002], legPaint(id + 'l', legColor), 5);
    if (drip && s > 0) p.faunaFx = { kind: 'drip', points: [j[3], [-j[3][0], j[3][1], j[3][2]]], color: 0xb8c94a, size: .018, drop: y * .7, n: 2 };
  }
  return { P, at };
}
const swing = (L, amp, k = 6, ph = 0) => (t) => [Math.sin(t * k + ph) * amp - Math.sin(ph) * amp, -L / 2 + t * L];
/** House centipede: short striped barrel, fifteen pairs of whip legs longer than the body. */
function scutiger(p, id, { L = .62, n = 11, w = .070, h = .062, y = .32, reach = .55, r = .014, color = 0xa8865a, pairs = 13, eye = .036, tail = .75 }) {
  const Y = (t) => y + .02 * Math.sin(t * Math.PI);
  tergites(p, 'plate', Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [Y(t), -L / 2 + t * L, w * (.78 + .30 * Math.sin(Math.PI * Math.min(1, t * .9 + .1))), h * (.85 + .2 * Math.sin(Math.PI * t))]; }), (i) => picture(id + i, plain(color, .08), stripes([.02, .42], 0x4a3524, { u0: 0, r: 1.1 }), area([0, 1, .7, 1], 0xd2bb8c)), { lap: .2, flare: 1.10, facets: 10 });
  blob(p, 'head', [w * .92, h * .95, w * .85], [0, y, -L / 2 - w * .55], fur(color, id + 'h'), {}, 4, 10);
  for (const s of sides) {
    facetEye(p, 'eye' + s, [s * w * .82, y + h * .25, -L / 2 - w * .75], eye, 0x2a2024);
    limb(p, 'antenna' + s, [[s * w * .4, y + h * .4, -L / 2 - w * 1.2], [s * w * 2.2, y + h * 2.6, -L / 2 - reach * .45], [s * w * 4.2, y + h * 2.2, -L / 2 - reach * .95], [s * w * 5.2, y + h * .2, -L / 2 - reach * 1.35]], [r * .9, r * .7, r * .4, .001], flat(0x7a5c3a), 4);
    limb(p, 'venom-claw' + s, [[s * w * .7, y - h * .5, -L / 2 - w * .3], [s * w * 1.0, y - h * .8, -L / 2 - w * 1.4], [s * w * .1, y - h * 1.0, -L / 2 - w * 1.9]], [w * .22, w * .20, .002], picture(id + 'v', plain(0x7a5230), area([.7, 1, 0, 1], 0x1c1418)), 6);
    for (let i = 0; i < pairs; i++) {
      const t = (i + .5) / pairs, a = -1.0 + t * 2.05, k = reach * (.80 + .45 * t) * (1 + (i % 2 ? .10 : -.05)), z = -L / 2 + t * L, o = [Math.cos(a), Math.sin(a)], up = y + reach * (.32 + (i % 3) * .06);
      limb(p, `whip-leg${s}-${i}`, [[s * w * .8, y - h * .2, z], [s * (w + k * .36 * o[0]), up, z + k * .36 * o[1]], [s * (w + k * .78 * o[0]), y * .45, z + k * .80 * o[1]], [s * (w + k * 1.02 * o[0]), .004, z + k * 1.10 * o[1]]], [r, r * .85, r * .5, .002], picture(id + 'l' + (i % 3), plain(0xc4a474, .08), rings(9, 0x4a3524, 1, 2)), 4);
    }
    limb(p, 'tail-whip' + s, [[s * w * .4, y, L / 2], [s * w * 2, y + reach * .42, L / 2 + tail * .35], [s * w * 4, y + reach * .2, L / 2 + tail * .8], [s * w * 5, .03, L / 2 + tail * 1.15]], [r, r * .8, r * .5, .001], picture(id + 't', plain(0xc4a474), rings(12, 0x4a3524, 1, 2)), 4);
  }
}

export const SPIDERS = {
  spider_cellar_giant: (p, id) => { arachnid(p, id, cellar); graspers(p, id, 1.16, .74); },
  spider_cellar_giant_s: (p, id) => arachnid(p, id, { ...cellar, color: 0xd0bd98, ceph: [.12, .10, .12], abd: [.115, .115, .26, .02], y: .44, legs: { ...cellar.legs, span: .80, knee: .26, r: .018, bands: 4 }, marks: [stripes([.02], 0x8a7450, { u0: .05, r: .8 })] }),
  // A ball of young held in the fangs, big as a head.
  spider_cellar_mom: (p, id) => {
    arachnid(p, id, { ...cellar, color: 0x8f7454, y: .80, abd: [.125, .135, .54, .0], legs: { ...cellar.legs, span: 1.08, knee: .42 } }); graspers(p, id, 1.08, .80, .015);
    const c = V(0, .665, -.45); blob(p, 'silk-ball', [.125, .125, .125], c.toArray(), picture(id + 'ball', plain(0xd9ccae, .10), (g) => { for (let k = 0; k < 10; k++) g.line([[g.r(), g.r()], [g.r(), g.r()]], .3, 0xf0e8d4); }), {}, 6, 12);
    for (let i = 0; i < 11; i++) { const t = 1 - 2 * (i + .5) / 11, a = i * 2.4, k = Math.sqrt(1 - t * t); baby(p, id, 'spiderling' + i, [c.x + Math.cos(a) * k * .135, c.y + t * .135, c.z + Math.sin(a) * k * .135], [.026, .036, .020][i % 3], [0xb89c70, 0x8f7454, 0xd0bd98][i % 3]); }
  },
  // Legs that fork and fork again; a heavy body slung in the tangle; withered legs hanging off the chest.
  spider_cellar_mega: (p, id) => {
    const c = 0x8a6f50; arachnid(p, id, { ...cellar, color: c, ceph: [.22, .17, .22], abd: [.27, .25, .58, .02], y: .66, eyes: EIGHT(1.1), legs: { span: .01, knee: 0, r: .012 }, fang: 1.35, hair: 8 });
    for (const s of sides) for (let i = 0; i < 4; i++) for (const b of p.blocks.filter((q) => q.name.startsWith(`leg${s}${i}`))) p.blocks.splice(p.blocks.indexOf(b), 1);
    for (const s of sides) for (let i = 0; i < 4; i++) { const a = [-.95, -.32, .34, .95][i], o = [Math.cos(a) * s, Math.sin(a)], root = [s * .15, .63, -.27 + i * .075], k = [root[0] + o[0] * .42, 1.00 + (i % 2) * .08, root[2] + o[1] * .42]; limb(p, `thigh${s}${i}`, [root, k], [.052, .040], legPaint(id + 'th', c, { joints: [] }), 6); branch(p, id, `fork${s}${i}`, k, [o[0], -.62, o[1]], .44, .036, 2, c, i % 2 ? 1 : -1); }
    for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1, z = -.33 + i * .05; limb(p, 'dead-leg' + i, [[s * (.06 + (i % 3) * .035), .54, z], [s * (.12 + (i % 3) * .05), .42, z - .04 + (i % 2) * .05], [s * .05, .30, z], [s * (.10 - i * .012), .22 + (i % 3) * .03, z + .04]], [.026, .022, .016, .002], legPaint(id + 'd', 0x6a5642, { bands: 2 }), 5); }
  },
  // The leg alone: raw stump one end, forks and claws groping at the other.
  spider_cellar_leg: (p, id) => {
    const c = 0x8a6f50, pt = legPaint(id, c, { joints: [.5], bands: 5, band: 0x5a4632 });
    limb(p, 'stump', [[-.10, .06, .62], [-.04, .10, .42], [.03, .34, .16], [.02, .48, -.02]], [.062, .070, .060, .046], pt, 8);
    bead(p, 'stump-flesh', { at: V(-.10, .06, .63), n: V(-.1, -.05, 1).normalize() }, .056, 0xb06a5a, { sink: .4 }); for (let i = 0; i < 5; i++) { const a = i * 1.26; chain(p, 'stump-shard' + i, [[-.10 + Math.cos(a) * .048, .06 + Math.sin(a) * .046, .60], [-.10 + Math.cos(a) * .066, .062 + Math.sin(a) * .056, .69 + (i % 2) * .03]], [.022, .002], fur(shade(c, .7), id), 4); }
    branch(p, id, 'fork-leg-a', [.02, .48, -.02], [.75, -.30, -.75], .34, .040, 2, c); branch(p, id, 'fork-leg-b', [.02, .48, -.02], [-.8, .10, -.55], .32, .036, 1, c, -1); branch(p, id, 'fork-leg-c', [.03, .34, .16], [.9, -.3, .5], .26, .028, 1, c);
  },
  spider_jumping_giant: (p, id) => arachnid(p, id, jumper),
  spider_jumping_giant_s: (p, id) => arachnid(p, id, young({ ...jumper, color: 0x7d7078, eyes: JUMP(1.05) }, 1)),
  // Too heavy to leap: chest swollen into a gas-tight dome, hair like straw, a yellow stink leaking.
  spider_jumping_mega: (p, id) => {
    arachnid(p, id, { ...jumper, color: 0x5f5458, ceph: [.27, .24, .27], abd: [.27, .25, .46, .02], y: .36, eyes: JUMP(1.05), legs: { ...jumper.legs, span: .60, knee: .20, r: .066, fore: 1.7, hair: 4 }, hair: 34 });
    wrap(p, 'bloated-chest', [[0, .50, -.26, .10, .08], [0, .53, -.18, .22, .17], [0, .55, -.04, .27, .22], [0, .52, .10, .17, .13]], picture(id + 'b', plain(0x9a8a78, .12), blotches(6, 3, [0xb5a86a, 0x7a6a64], [0, 1, 0, .8]), line([[.1, .3], [.5, .2], [.9, .35]], 0x6a5a58, .5)), 12);
    for (let i = 0; i < 6; i++) { const h = skinPoint(p, 'bloated-chest', .25 + (i % 3) * .24, -50 + i * 20); if (h) bead(p, 'gas-pore' + i, h, .026, 0x3a3030, { sink: .35 }); }
    p.faunaFx = { kind: 'puff', points: [[-.12, .76, -.06], [.12, .76, .0]], color: 0xc2bc62, size: .055, n: 3, rise: .35 };
  },
  spider_trapdoor_small: (p, id) => arachnid(p, id, { ...trap, eyes: [[.13, 1.0, .72, .048], [.36, .92, .74, .038], [.12, 1.02, .46, .026]], fang: 1.75, legs: { ...trap.legs, r: .050, span: .66 }, color: 0x523a30 }),
  // Broader, spade spines on the fangs' brow, soil on its back.
  spider_trapdoor_giant: (p, id) => { arachnid(p, id, { ...trap, color: 0x3f2c26, ceph: [.27, .22, .28], legs: { ...trap.legs, r: .070, claw: .04 }, hair: 22 }); for (const s of sides) for (let i = 0; i < 4; i++) chain(p, `digging-spine${s}${i}`, [[s * (.03 + i * .024), .33 - i * .008, -.46], [s * (.034 + i * .030), .355 - i * .010, -.54]], [.014, .001], ink, 4); for (let i = 0; i < 6; i++) { const h = skinPoint(p, 'abdomen', .2 + i * .12, -40 + (i * 37) % 80); if (h) bonePlate(p, 'soil' + i, h, .040, 0x7a6248, { lift: .5, points: 5 }); } },
  spider_trapdoor_s: (p, id) => arachnid(p, id, young({ ...trap, color: 0x8c6a54, eyes: [[.14, 1.0, .72, .034], [.36, .92, .74, .028]] })),
  // Deathtrap: columns for legs, a shield of a chest, fangs like picks, and armour scutes.
  spider_trapdoor_mega: (p, id) => { arachnid(p, id, { ...trap, color: 0x35261f, ceph: [.33, .26, .31], abd: [.27, .25, .46, .0], y: .34, legs: { span: .62, knee: .20, r: .105, claw: .07, hair: 3 }, fang: 1.65, hair: 26 }); for (let i = 0; i < 9; i++) { const h = skinPoint(p, i < 4 ? 'fore-body' : 'abdomen', i < 4 ? .45 + (i % 2) * .22 : .24 + (i - 4) * .13, [-38, 38, -14, 16, 0, -34, 32, -20, 22][i]); if (h) bonePlate(p, 'scute' + i, h, .095, 0x57423a, { lift: .28 }); } },
  // Long spindly stilts, sheets of web trailing from the spinnerets.
  spider_web_mega: (p, id) => {
    const q = arachnid(p, id, { ...web, color: 0xa9a7a0, ceph: [.17, .15, .26], abd: [.24, .23, .62, .03], y: .72, legs: { ...web.legs, span: 1.16, knee: .40, r: .040, hair: 3 }, hair: 20, fang: 1.15 });
    for (let i = 0; i < 5; i++) { const x = (i - 2) * .11; limb(p, 'web-strand' + i, [[x * .12, .72, q.z0 + q.al * 1.06], [x * .8, .46, q.z0 + q.al + .16], [x * 2.0, .16, q.z0 + q.al + .30], [x * 2.8, .004, q.z0 + q.al + .40]], [.014, .011, .010, .007], flat(0xf2f1ec), 4); }
    for (let j = 1; j < 4; j++) { const t = j / 3.4, yy = .72 * (1 - t) + .02, z = q.z0 + q.al + .06 + t * .30; limb(p, 'web-cross' + j, [-2, -1, 0, 1, 2].map((k) => [k * .11 * (.3 + t * 2.1), yy - Math.abs(k % 2) * .02, z]), Array(5).fill(.009), flat(0xf2f1ec), 4); }
  },
  spider_web_s: (p, id) => arachnid(p, id, young({ ...web, color: 0xd6d3c6, legs: { ...web.legs, r: .026, span: .95 } })),
  spider_widow_giant: (p, id) => { arachnid(p, id, widow); hourglass(p, id, .42); },
  spider_widow_giant_s: (p, id) => { arachnid(p, id, { ...young({ ...widow, color: 0x57505a, eyeColor: 0x1c181c }), abd: [.18, .18, .34, .05], marks: [(g) => { for (let k = 0; k < 4; k++) { g.line([[.25 + k * .17, .05], [.20 + k * .17, .5]], 1.1, 0xe6d9c0); } }] }); hourglass(p, id, .34, .45); },
  // Crushing weight: huge bulb, hooked thorns along thick legs.
  spider_widow_mega: (p, id) => {
    arachnid(p, id, { ...widow, ceph: [.19, .16, .23], abd: [.36, .37, .60, .10], y: .50, legs: { span: .92, knee: .40, r: .060, claw: .06 }, fang: 1.6, eyes: EIGHT(1.2) }); hourglass(p, id, .46);
    for (const s of sides) for (let i = 0; i < 4; i++) { const b = p.blocks.find((q) => q.name === `leg${s}${i}`); if (!b) continue; for (let j = 0; j < 3; j++) { const sp = .92 * [1.02, .92, .88, 1.05][i], a = [-.95, -.30, .32, .92][i], x0 = .1425, z = -.16 - .1035 + i * .0736, kn = [x0 + sp * .34 * Math.cos(a), .90, z + sp * .36 * Math.sin(a)], sh = [x0 + sp * .70 * Math.cos(a), .38, z + sp * .74 * Math.sin(a)], q = kn.map((v, k) => v + (sh[k] - v) * (.05 + j * .32)); chain(p, `thorn${s}${i}${j}`, [[s * q[0], q[1], q[2]], [s * (q[0] + .06), q[1] + .10, q[2]]], [.026, .001], fur(0x3a3640, id), 5); } }
    for (let i = 0; i < 9; i++) { const h = skinPoint(p, 'abdomen', .22 + i * .075, i % 2 ? 58 : -58); if (h) tendril(p, 'back-thorn' + i, h, .11, .030, 0x3a3640, [0, .2, .4]); }
  },
  spider_wolf_giant: (p, id) => arachnid(p, id, wolf),
  spider_wolf_giant_s: (p, id) => arachnid(p, id, young({ ...wolf, color: 0xa88560, eyes: WOLF(1.0) })),
  // Mouthparts split into a second set of jaws; grizzled mane; weight on splayed thick legs.
  spider_wolf_mega: (p, id) => {
    arachnid(p, id, { ...wolf, color: 0x5a4433, ceph: [.24, .21, .29], abd: [.27, .25, .50, .0], y: .42, eyes: WOLF(1.3), legs: { ...wolf.legs, span: .76, knee: .30, r: .070, hair: 5, claw: .05 }, hair: 46, hairColor: 0xa89478, fang: 1.55, palp: 1.2 });
    for (const s of sides) { limb(p, 'outer-jaw' + s, [[s * .13, .36, -.42], [s * .23, .30, -.58], [s * .17, .20, -.72], [s * .03, .15, -.76]], [.062, .060, .040, .002], picture(id + 'j', plain(0x3a2a22), area([.65, 1, 0, 1], 0x17110f)), 7); for (let i = 0; i < 4; i++) chain(p, `jaw-tooth${s}${i}`, [[s * (.21 - i * .035), .27 - i * .03, -.60 - i * .045], [s * (.13 - i * .025), .24 - i * .03, -.61 - i * .045]], [.018, .001], ivory, 4); }
  },
  // On its back, legs curled up over it, wasp-exit holes in the belly, slime from every joint.
  dermatik_incubator_spider: (p, id) => {
    const c = 0x8f8c84; arachnid(p, id, { ...web, color: c, legs: { span: .01, knee: 0, r: .012 }, hair: 4 });
    p.blocks.splice(0, p.blocks.length, ...p.blocks.filter((b) => !/^leg/.test(b.name)));
    for (let i = 0; i < 5; i++) { const h = skinPoint(p, 'abdomen', .20 + i * .15, 180 + [-34, 26, -8, 40, -28][i]); if (h) { gash(p, 'exit-wound' + i, h, .052 + (i % 2) * .014, { long: 1, raw: 0xa58a5a, inside: 0x241c1a }); if (i % 2 === 0) bead(p, 'slime-blob' + i, h, .034, flat(0xc6cf9a), { sink: .3, opts: { glass: true } }); } }
    { const h = skinPoint(p, 'fore-body', .55, 180); if (h) gash(p, 'exit-wound-chest', h, .045, { long: 1.2, raw: 0xa58a5a, inside: 0x241c1a }); }
    placed(p, () => {}, (q) => q); warp(p, () => true, pose({ z: 180, about: [0, .30, 0] })); // roll onto the back
    const lo = Math.min(...parts(p, /^(abdomen|fore-body)$/).flatMap((b) => (b.faces ?? []).flatMap((f) => f.p.map((q) => q.y)))); warp(p, () => true, (q) => q.setY(Math.max(.006, q.y - lo)));
    const y = .20, drops = [];
    for (const s of sides) for (let i = 0; i < 4; i++) { const z = -.26 + i * .07, a = [-.8, -.25, .35, .95][i], o = [Math.cos(a), Math.sin(a)], k = (i + (s > 0)) % 2 ? .86 : 1, kn = [s * (.10 + .26 * o[0]), y + .44 * k, z + .24 * o[1]], sh = [s * (.10 + .20 * o[0]), y + .72 * k, z + .30 * o[1]], toe = [s * (.02 + .06 * o[0]), y + .60 * k, z + .16 * o[1]];
      limb(p, `curled-leg${s}${i}`, [[s * .10, y + .02, z], [s * (.10 + .20 * o[0]), y + .16, z + .16 * o[1]], kn, sh, toe], [.036, .038, .032, .022, .006], legPaint(id + 'l', c, { joints: [.25, .5, .75], bands: 5, band: 0x6d6a60 }), 6); bead(p, `joint-slime${s}${i}`, { at: V(...kn), n: V(s, .1, 0).normalize() }, .036, flat(0xc6cf9a), { sink: .5, stretch: 1.35, opts: { glass: true } }); if (i % 2) drops.push([kn[0] + s * .03, kn[1] - .03, kn[2]]); }
    wrap(p, 'slime-pool', [[.03, .006, -.44, .10, .008], [0, .008, -.25, .30, .012], [-.04, .008, .10, .36, .012], [.02, .008, .42, .26, .012], [0, .006, .62, .06, .008]], flat(0xb4bd86), 10, { glass: true });
    p.faunaFx = { kind: 'drip', points: drops, color: 0xc6cf9a, size: .024, drop: .30, n: 2 };
  },
  // Abdomen lost to blooming fungus and dragged along on failing legs.
  spider_fungus: (p, id) => {
    const q = arachnid(p, id, { ...web, color: 0x9a978c, belly: 0x7d7a70, y: .26, abd: [.24, .20, .52, -.02], legs: { ...web.legs, knee: .26, r: .034, span: .88 }, hair: 0, marks: [blotches(12, 3, [0x6d7066, 0xb8b9a8], [0, 1, 0, .8])] });
    for (let i = 0; i < 11; i++) { const h = skinPoint(p, 'abdomen', .14 + (i * .618) % .74, -78 + (i * 53) % 156); if (!h) continue; if (i % 3 === 2) moldPatch(p, 'lump' + i, h, .085, 0xa9aa9c, .7); else mushroom(p, 'bloom' + i, h, .14 + (i % 4) * .035, { cap: [0x9a8f86, 0xb5b0a2, 0x7f7a78][i % 3], wide: 1.15, spots: 0xe2ded0 }); }
    for (const [i, [zf, a]] of [[.4, -30], [.7, 34]].entries()) { const h = skinPoint(p, 'fore-body', zf, a); if (h) moldPatch(p, 'crust' + i, h, .060, 0xa9aa9c); }
    wrap(p, 'tainted-trail', [[0, .004, .12, .10, .008], [.03, .005, .42, .20, .010], [-.05, .005, .75, .15, .010], [.03, .004, 1.02, .05, .006]], picture(id + 'tr', plain(0x8a8f72, .14)), 8, { glass: true });
  },

  centipede_small: (p, id) => centipede(p, id, { color: 0xd9632e, alt: 0x3a5a4a, legColor: 0xe9c44a, headColor: 0xd0402a, n: 13, w: .085, h: .050, y: .12, path: swing(1.15, .13, 6.5), reach: .20, r: .017, feel: .42 }),
  centipede_giant: (p, id) => { centipede(p, id, { color: 0x4f7a42, alt: 0x3c5f36, legColor: 0xc9b84a, headColor: 0x7a4a2a, n: 17, w: .135, h: .085, y: .17, path: swing(1.50, .17, 7), reach: .27, r: .021, jaw: 1.35, feel: .50, drip: true }); for (const s of sides) for (let i = 0; i < 3; i++) limb(p, `grabbing-arm${s}${i}`, [[s * .06, .13, -.72 + i * .085], [s * (.25 + i * .02), .22, -.86 + i * .06], [s * (.21 + i * .02), .10, -1.04 + i * .07]], [.026, .023, .002], fur(0xd9b43a, id), 5); },
  // Few segments, large head, soft pale plates.
  centipede_larva: (p, id) => centipede(p, id, { color: 0xc6cf96, alt: 0xb2bd82, legColor: 0xdfe0b4, headColor: 0xb8884a, n: 7, w: .098, h: .070, y: .14, path: swing(.72, .06, 5), reach: .17, r: .019, jaw: 1.25, feel: .26, tail: .18, eyeR: .024 }),
  // Fore body reared toward you, hind body coiled round eggs and young.
  centipede_mom: (p, id) => {
    const path = (t) => { if (t < .30) { const k = t / .30; return [.40 - .02 * k, -1.02 + k * .72]; } const a = (t - .30) / .70 * 5.3, r = .42 - .07 * (t - .30); return [Math.cos(a) * r - .04, .02 + Math.sin(a) * r - .30 * Math.max(0, 1 - (t - .30) * 8)]; };
    centipede(p, id, { color: 0x3f6a4a, alt: 0x2f5038, legColor: 0xb8a24a, headColor: 0x6a3f28, n: 20, w: .115, h: .075, y: .17, path, reach: .22, r: .021, jaw: 1.4, feel: .55, tail: .12 });
    for (let i = 0; i < 20; i++) { const a = i * 2.4, r = .055 * Math.sqrt(i); blob(p, 'egg' + i, [.060, .060, .072], [-.04 + Math.cos(a) * r, .065 + Math.max(0, .17 - r * .75), .06 + Math.sin(a) * r], fur(i % 4 ? 0xe9dfae : 0xd6c98a, id + i), {}, 4, 8); }
    [[.0, .29, .04, .9, 0], [-.42, .285, .30, .75, 1.9], [.30, .285, .22, .62, 2.6], [-.22, .27, -.30, .55, -1.2], [.52, .012, .52, .55, 1.1]].forEach(([x, y, z, k, turn], j) => { // young on the clump, on her back and one shaken off
      for (let i = 0; i < 6; i++) { const u = i * .058 - .14, bend = Math.sin(i * .9) * .025, X = x + (Math.cos(turn) * bend + Math.sin(turn) * u) * k, Z = z + (Math.cos(turn) * u - Math.sin(turn) * bend) * k; blob(p, `young${j}-${i}`, [.034 * k, .024 * k, .036 * k], [X, y + .024 * k, Z], fur(i ? (i % 2 ? 0xc6cf96 : 0xaab87a) : 0xb8884a, id + j + i), {}, 3, 7); if (i) for (const s of sides) chain(p, `young-leg${j}-${i}${s}`, [[X, y + .02 * k, Z], [X + s * Math.cos(turn) * .075 * k, y + .004, Z - s * Math.sin(turn) * .075 * k]], [.009 * k, .001], flat(0xdfe0b4), 4); }
    });
  },
  // A runaway train car: riveted grey plates, side spikes, jagged claws.
  centipede_mega: (p, id) => { centipede(p, id, { color: 0x7d838a, alt: 0x656b73, legColor: 0x55504e, headColor: 0x6d737b, n: 13, w: .22, h: .165, y: .30, path: swing(2.0, .14, 5), reach: .30, r: .048, jaw: 1.45, feel: .55, tail: .34, metal: true, spikes: true, eyeR: .030 }); for (let i = 0; i < 3; i++) { const h = skinPoint(p, 'head', .45, -44 + i * 44); if (h) bonePlate(p, 'brow-plate' + i, h, .10, 0x8d949c, { lift: .34 }); } },
  centipede_house_small: (p, id) => scutiger(p, id, { L: .54, n: 9, pairs: 11, reach: .46, y: .27, r: .014, tail: .5 }),
  centipede_house: (p, id) => { scutiger(p, id, { L: .84, n: 13, w: .088, h: .080, pairs: 15, reach: .66, y: .44, r: .017, color: 0x8f6c46, eye: .046, tail: .9 }); for (const s of sides) limb(p, 'reaching-leg' + s, [[s * .06, .42, -.44], [s * .22, .70, -.62], [s * .20, .60, -.92], [s * .10, .42, -1.02]], [.018, .015, .010, .002], picture(id + 'rl', plain(0xc4a474), rings(9, 0x4a3524, 1, 2)), 4); },
  // Hatchlings start with four pairs of legs.
  centipede_house_larva: (p, id) => scutiger(p, id, { L: .30, n: 5, w: .075, h: .072, pairs: 4, reach: .34, y: .20, r: .015, color: 0xd2bc92, eye: .042, tail: .26 }),
};
