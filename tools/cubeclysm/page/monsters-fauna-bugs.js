// Mantises, crickets, locusts, aphids, water bugs, cicadas, antlions and beetles, with their young.
import { V, area, bars, blob, blotches, bonePlate, chain, flat, fur, hit, hull, ink, ivory, limb, line, picture, plain, plate, rings, shade, sides, skinPoint, spots, stripes, wrap } from './monsters-fauna-kit.js';
import { antenna, chitin, facetEye, grub, leg, legPaint, tergites, veinFan, walk, wing, wingPaint } from './monsters-fauna-bug-kit.js';

// --- mantises ---------------------------------------------------------------------------------------
function mantis(p, id, { color, under = shade(color, 1.25), bulk = 1, neck = 1, wings = 'folded', arm = 1, spikes = 6, curl = 0, eye = 0xd9d48a, plates }) {
  const y = .50, top = y + .52 * neck, nz = -.36 - .10 * neck;
  // Long raised fore-body on a low walking hind part.
  limb(p, 'fore-body', [[0, y - .01, .02], [0, y + .08, -.10], [0, y + .30 * neck, -.25], [0, top - .07, nz + .05], [0, top - .01, nz]], [.075 * bulk, .082 * bulk, .058 * bulk, .082 * bulk, .042 * bulk], picture(id + 'n', plain(color, .08), stripes([.04], shade(color, .66), { u0: 0, r: .8 }), area([0, 1, .74, 1], under)), 9);
  const ab = []; for (let i = 0; i <= 7; i++) { const t = i / 7; ab.push([y - .02 - t * .06 + curl * t * t * .42, .02 + t * (.86 - curl * .28), (.078 + .075 * Math.sin(Math.PI * Math.min(1, t * .86 + .10))) * bulk, (.062 + .050 * Math.sin(Math.PI * Math.min(1, t * .86 + .10))) * bulk, (.07 + .06 * Math.sin(Math.PI * Math.min(1, t * .86 + .10))) * bulk]); }
  tergites(p, 'abdomen', ab, (i) => chitin(id + 'a' + i, i % 2 ? under : color), { lap: .2, flare: 1.05 });
  hull(p, 'head', [V(-.155, top + .085, nz - .02), V(.155, top + .085, nz - .02), V(-.10, top + .11, nz + .03), V(.10, top + .11, nz + .03), V(-.115, top + .01, nz - .06), V(.115, top + .01, nz - .06), V(-.028, top - .115, nz - .085), V(.028, top - .115, nz - .085), V(0, top + .055, nz - .095), V(0, top - .03, nz + .05)], fur(color, id + 'h'));
  for (const s of sides) {
    facetEye(p, 'eye' + s, [s * .140, top + .065, nz - .035], [.052, .076, .062], eye);
    blob(p, 'false-pupil' + s, [.012, .014, .008], [s * .150, top + .062, nz - .094], ink, {}, 3, 6);
    antenna(p, 'antenna' + s, [[s * .035, top + .085, nz - .07], [s * .09, top + .24, nz - .16], [s * .17, top + .33, nz - .32]], .009, shade(color, .7));
    chain(p, 'mandible' + s, [[s * .024, top - .10, nz - .085], [s * .030, top - .145, nz - .105], [s * .004, top - .16, nz - .10]], [.016, .013, .002], fur(shade(color, .55), id), 5);
    // Folded raptor arm: coxa down, spiked femur up and out, sickle tibia hooked back over it.
    const a = [s * .07 * bulk, top - .12 * neck, nz + .07], b = [s * .20, top - .33 * arm, nz - .15], c = [s * .27, top - .01, nz - .44 * arm], d = [s * .20, top - .30 * arm, nz - .56 * arm], e = [s * .17, top - .43 * arm, nz - .47 * arm];
    limb(p, 'arm-coxa' + s, [a, b], [.042 * arm * bulk, .036 * arm * bulk], legPaint(id + 'c', color, { joints: [] }), 7);
    limb(p, 'arm-femur' + s, [b, [0, 1, 2].map((i) => b[i] * .6 + c[i] * .4), c], [.036 * arm * bulk, .066 * arm * bulk, .034 * arm * bulk], picture(id + 'f', plain(color, .08), area([.3, .55, .5, 1], 0x2f2a28), area([0, 1, .8, 1], under)), 8);
    limb(p, 'arm-sickle' + s, [c, d, e], [.032 * arm * bulk, .026 * arm * bulk, .002], picture(id + 's', plain(shade(color, .85)), area([.65, 1, 0, 1], 0x3a241c)), 6);
    for (let i = 0; i < spikes; i++) {
      const t = .12 + i * .80 / spikes, q = b.map((v, k) => v + (c[k] - v) * t), r = c.map((v, k) => v + (d[k] - v) * t);
      chain(p, `femur-spike${s}${i}`, [[q[0], q[1] - .035 * arm, q[2] - .02], [q[0] - s * .012, q[1] - .115 * arm, q[2] - .075 * arm]], [.014 * arm, .001], ivory, 4);
      if (i < spikes - 1) chain(p, `sickle-spike${s}${i}`, [r, [r[0], r[1] + .02, r[2] + .062 * arm]], [.010 * arm, .001], ivory, 4);
    }
    if (wings === 'folded') {
      wing(p, 'wing-case' + s, [s * .035, y + .10 * bulk, .02], [s * .13 * bulk, y + .02, .96], [s * -.02, .02, .0].map((v, i) => [s * .19 * bulk, -.07, 0][i]), [[0, .20], [.3, .46], [.8, .44], [1, .06], [.9, -.30], [.5, -.48], [.1, -.30]], wingPaint(id + 'w', shade(color, 1.08), shade(color, .68), veinFan(6, 5)), { thick: .014 });
    } else if (wings === 'threat') for (const k of [0, 1]) {
      const root = [s * .06, y + .10, .02 + k * .08], O = k ? [[0, .06], [.3, .50], [.7, .52], [1, .20], [.96, -.20], [.6, -.52], [.2, -.42]] : [[0, .08], [.4, .40], [.9, .36], [1, 0], [.86, -.34], [.4, -.42], [.05, -.18]];
      wing(p, 'raised-wing' + s + k, root, [root[0] + s * (.58 - k * .16), root[1] + .52 - k * .12, root[2] + .34 + k * .18], [s * -.15, .05, .26 + k * .14], O, wingPaint(id + 'w' + k, k ? 0xb8493c : color, shade(k ? 0xb8493c : color, .55), veinFan(7, 5), ...(k ? [(g) => { g.dot(.6, .5, g.h * .17, 0xe9d48a); g.dot(.6, .5, g.h * .10, 0x1c1618); }] : [])), { thick: .014 });
    } else if (wings === 'pads') plate(p, 'wing-pad' + s, [[0, .02], [.02, .075], [.16, .095], [.22, .05], [.12, .02]], (z, x) => [s * x, y + .095 - x * .3 - z * .1, z], .014, fur(shade(color, .8), id));
  }
  walk(p, [
    [[.05, y - .03, -.05], [.32, y + .20, -.20], [.50, .22, -.34], [.58, .008, -.46]], [[.05, y - .04, .06], [.34, y + .20, .30], [.50, .20, .56], [.58, .008, .78]],
  ], [.034 * bulk, .028 * bulk, .017 * bulk, .006], legPaint(id + 'l', color, { bands: wings === 'pads' ? 6 : 0, band: shade(color, .7) }), { spines: bulk > 1.2 ? 4 : 0, spine: .06, color: 0x2f2a28 });
  if (plates) for (let i = 0; i < 6; i++) { const h = skinPoint(p, 'fore-body', .22 + i * .12, i % 2 ? 40 : -40); if (h) bonePlate(p, 'neck-plate' + i, h, .062, plates, { lift: .3 }); }
}

// --- crickets, locusts, grasshoppers ------------------------------------------------------------------
function hopper(p, id, { color, second, wings = 'long', bulk = 1, head = 1, thigh = 1, face = shade(color, 1.1), marks = [], crest = 0, spines = 6, eye = 0x5a2f22, feel = 'short', legColor = shade(color, 1.05) }) {
  const y = .30, w = .115 * bulk;
  wrap(p, 'chest', [[0, y, -.26, w * .8, .09], [0, y + .01, -.12, w * 1.05, .125], [0, y, .04, w, .115]], picture(id + 'c', plain(shade(color, .9), .1), ...marks), 10);
  // Saddle shield with a keel.
  wrap(p, 'saddle', [[0, y + .035, -.265, w * .92, .090, .07], [0, y + .045, -.20, w * 1.16, .118, .10], [0, y + .040, -.05, w * 1.18, .120, .09], [0, y + .045, .045, w * .82, .095, .03]], picture(id + 's', plain(color, .1), area([0, 1, .52, 1], shade(second, .95)), stripes([.03], shade(color, .6), { u0: 0, r: .9 }), line([[.35, 0], [.38, .6]], shade(color, .6), .6)), 12);
  if (crest) for (let i = 0; i < crest; i++) chain(p, 'crest' + i, [[0, y + .14, -.22 + i * .07], [0, y + .21 + (i % 2) * .02, -.19 + i * .07]], [.034, .002], fur(shade(color, .7), id), 5);
  const ab = [[y - .005, .03, w * .92, .095, .09]]; for (let i = 1; i <= 7; i++) ab.push([y - .012 - i * .006, .03 + i * .080, w * (1.0 - i * i * .011), .092 - i * i * .0010, .095 - i * i * .0012]);
  tergites(p, 'abdomen', ab, (i) => chitin(id + 'a' + i, i % 2 ? second : shade(second, .84), ...marks), { lap: .2, flare: 1.05 });
  // Long horse face looking down.
  wrap(p, 'head', [[0, y + .115 * head, -.27, .055 * head, .04 * head], [0, y + .085 * head, -.315, .090 * head, .070 * head], [0, y - .02, -.345, .085 * head, .070 * head], [0, y - .125 * head, -.330, .062 * head, .050 * head], [0, y - .16 * head, -.315, .035, .03]], picture(id + 'h', plain(face, .1), line([[.2, .6], [.9, .5]], shade(face, .6), .8)), 10);
  for (const s of sides) {
    facetEye(p, 'eye' + s, [s * .078 * head, y + .070 * head, -.325], [.036 * head, .056 * head, .044 * head], eye);
    antenna(p, 'antenna' + s, feel === 'short' ? [[s * .03, y + .07, -.39], [s * .07, y + .16, -.49], [s * .11, y + .19, -.60]] : [[s * .03, y + .07, -.39], [s * .10, y + .24, -.50], [s * .20, y + .34, -.34], [s * .30, y + .33, .02]], .013, shade(color, .7));
    chain(p, 'palp' + s, [[s * .035, y - .13 * head, -.345], [s * .05, y - .18 * head, -.375], [s * .03, y - .215 * head, -.365]], [.014, .011, .004], fur(shade(face, .8), id), 4);
    if (wings === 'long' || wings === 'ragged') wing(p, 'wing-case' + s, [s * .045, y + .115, .0], [s * .075 * bulk, y + .055, .78], [s * .055, -.12, 0], [[0, .15], [.2, .46], [.75, .42], [.97, .22], [1, -.05], [.9, -.32], [.4, -.46], [.05, -.30]], picture(id + 'w', plain(shade(color, 1.12), .1), blotches(10, 2.4, shade(second, .5), [.08, .95, .1, .9]), (g) => { for (let i = 0; i < 4; i++) g.line([[0, .4 + i * .06], [1, .15 + i * .22]], .4, shade(color, .7)); }), { thick: .013 });
    else if (wings === 'open') { // in flight: straight cases out, fan wings behind
      wing(p, 'wing-case' + s, [s * .07, y + .11, -.10], [s * .74, y + .26, -.02], [0, -.01, .125], [[0, .2], [.3, .46], [.85, .42], [1, .05], [.9, -.34], [.4, -.46], [.02, -.24]], picture(id + 'w', plain(shade(color, 1.12), .1), blotches(12, 2.4, shade(second, .5), [.08, .95, .1, .9])), { thick: .013 });
      wing(p, 'fan-wing' + s, [s * .07, y + .10, .02], [s * .70, y + .24, .22], [s * -.08, -.03, .40], [[0, .06], [.35, .40], [.8, .44], [1, .12], [.94, -.16], [.84, -.20], [.76, -.38], [.62, -.38], [.50, -.50], [.36, -.42], [.20, -.44], [.05, -.16]], wingPaint(id + 'f', 0xd9c67a, 0x7a5c2a, veinFan(8, 2), area([.62, 1, 0, 1], 0x4a3524, .7)), { glass: true, thick: .008 });
    } else if (wings === 'pads') plate(p, 'wing-pad' + s, [[0, .05], [.0, .115], [.12, .125], [.17, .085], [.10, .04]], (z, x) => [s * (x * bulk + .005), y + .135 - x * .55, z + .03], .016, fur(shade(color, .75), id));
    // The great jumping leg.
    const hip = [s * w * .95, y - .02, .03], knee = [s * (.23 + .03 * bulk), y + .25 * thigh, .47 * Math.sqrt(thigh)], foot = [s * (.27 + .04 * bulk), .035, .30], toe = [s * (.29 + .04 * bulk), .008, .46];
    const mid = (t) => hip.map((v, k) => v + (knee[k] - v) * t);
    wrap(p, 'jumping-thigh' + s, [[...hip, .03 * thigh, .045 * thigh], [...mid(.18), .048 * thigh, .085 * thigh], [...mid(.45), .046 * thigh, .078 * thigh], [...mid(.80), .024 * thigh, .034 * thigh], [...knee, .030 * thigh, .036 * thigh]], picture(id + 'th', plain(legColor, .08), (g) => { for (let i = 1; i < 9; i++) g.line([[i / 10, .25], [i / 10 + .045, .5], [i / 10, .75]], .5, shade(legColor, .6)); }, area([.92, 1, 0, 1], shade(second, .5))), 9);
    limb(p, 'jumping-shin' + s, [knee, [0, 1, 2].map((k) => knee[k] * .4 + foot[k] * .6), foot, toe], [.028 * thigh, .020 * thigh, .020 * thigh, .010], picture(id + 'sh', plain(shade(legColor, 1.1)), area([0, .08, 0, 1], shade(second, .5))), 6);
    for (let i = 0; i < spines; i++) { const t = .22 + i * .72 / spines, q = knee.map((v, k) => v + (foot[k] - v) * t); chain(p, `shin-spine${s}${i}`, [q, [q[0] + s * .012, q[1] + .015, q[2] + .055]], [.009 * thigh, .001], flat(shade(second, .4)), 4); }
    [[-.17, -.34, .27], [-.04, .04, .31]].forEach(([z, zz, o], i) => leg(p, `leg${s}${i}`, s, [[w * .75, y - .06, z], [o * .80, y + .03, z + (zz - z) * .4], [o, .10, z + (zz - z) * .8], [o * 1.1, .006, zz]], [.028, .022, .014, .006], legPaint(id + 'l', legColor), { facets: 5, claw: .025 }));
  }
}

// --- beetles --------------------------------------------------------------------------------------------
/** Oval beetle: wing cases as two half domes. at(t, a): surface point of the case. */
function wingCases(p, id, { y, z0, z1, w, h, paint, gap = .01, opts = {}, low = .05, peak = .42, split = 0 }) {
  for (const s of sides) {
    const n = 7, pts = [];
    for (let i = 0; i <= n; i++) { const t = i / n, k = Math.sin(Math.PI * (t < peak ? .5 * (.42 + .58 * t / peak) : .5 + .5 * (t - peak) / (1 - peak) * .97)); pts.push([y, z0 + (z1 - z0) * t, w * k, h * k]); }
    const faces = pts.map(([yy, z, a, b], i) => [s * (a * .5 + gap + split * i / n * a), yy - split * .3 * i / n, z, a * .5, b, low]);
    // A half dome: bend the ellipse so the inner edge stands tall and the outer edge falls to the rim.
    const n0 = p.blocks.length;
    wrap(p, 'wing-case' + s, faces, paint, 12, opts);
    for (const b of p.blocks.slice(n0)) for (const f of b.faces) f.p = f.p.map((q) => { const c = faces.reduce((m, r) => (Math.abs(r[2] - q.z) < Math.abs(m[2] - q.z) ? r : m)); const u = Math.max(-1, Math.min(1, (q.x - c[0]) / Math.max(.001, c[3]) * s)); return V(q.x, q.y > c[1] ? c[1] + (q.y - c[1]) * .0 + c[4] * Math.sqrt(Math.max(0, 1 - ((u + 1) / 2) ** 2)) * (q.y - c[1] > .001 ? 1 : 0) : q.y, q.z); });
  }
}
function ladybug(p, id, { color, y = .24, dots, k = 1, fierce = 0, open = 0 }) {
  const black = 0x1f1b1f;
  wrap(p, 'belly', [[0, y - .03, -.28, .16, .05], [0, y - .04, -.10, .29, .07], [0, y - .04, .16, .29, .07], [0, y - .03, .40, .12, .05]], fur(0x2a2326, id), 12);
  const shell = picture(id + 'e', plain(color, .07), area([0, .10, .0, 1], shade(color, .8)), ...dots.map(([u, v, r]) => (g) => g.dot(u, v, g.h * r, black)), spots(4, [1, 1.6], shade(color, 1.45), [.25, .5, .05, .2]));
  wingCases(p, id, { y: y - .02, z0: -.25, z1: .46, w: .335, h: .30, paint: shell, split: open });
  wrap(p, 'neck-shield', [[0, y + .03, -.40, .11, .06, .05], [0, y + .05, -.34, .20, .115, .07], [0, y + .06, -.24, .235, .16, .07], [0, y + .06, -.20, .15, .13, .05]], picture(id + 'n', plain(black, .1), (g) => { g.dot(.35, .52, g.h * .17, 0xefe8d8); }), 12);
  wrap(p, 'head', [[0, y - .02, -.49, .07, .04], [0, y + .0, -.45, .115, .07], [0, y + .01, -.37, .12, .08]], picture(id + 'h', plain(black, .1), (g) => { g.dot(.45, .32, 1.6, 0xefe8d8); }), 10);
  for (const s of sides) {
    facetEye(p, 'eye' + s, [s * .105, y + .010, -.435], .034, 0x3a3034);
    limb(p, 'club-antenna' + s, [[s * .06, y + .02, -.48], [s * .13, y + .05, -.55], [s * .17, y + .04, -.60]], [.011, .010, .021], fur(0x8a5a34, id), 5);
    chain(p, 'jaw' + s, [[s * .05, y - .035, -.48], [s * (.065 + fierce * .05), y - .05, -.54 - fierce * .07], [s * .012, y - .055, -.56 - fierce * .13]], [.024 + fierce * .02, .018 + fierce * .02, .002], fierce ? fur(0x5a4036, id) : ink, 5);
    if (fierce) for (let i = 0; i < 2; i++) chain(p, `jaw-tooth${s}${i}`, [[s * (.095 - i * .03), y - .052, -.59 - i * .05], [s * (.05 - i * .025), y - .056, -.62 - i * .05]], [.016, .001], ivory, 4);
  }
  walk(p, [[[.12, y - .07, -.20], [.31, y - .02, -.31], [.39, .08, -.38], [.42, .006, -.45]], [[.15, y - .08, -.02], [.37, y - .02, -.02], [.45, .08, .0], [.49, .006, .02]], [[.14, y - .08, .15], [.35, y - .02, .24], [.43, .08, .32], [.47, .006, .40]]], [.036 * k, .029 * k, .019 * k, .006], legPaint(id + 'l', 0x2f282c), { claw: .03, spines: fierce ? 3 : 0, spine: .05, color: 0x120e12 });
}
function stag(p, id, { color, k = 1, horn = 1, tines = 2, cracks = 0, soft, paste, plated, legR = 1, eyes = 0xc9a04a }) {
  const y = .26, shell = (n, c = color, ...m) => chitin(id + n, c, spots(16, [.6, 1], shade(c, 1.35), [0, 1, 0, .4]), ...m);
  wrap(p, 'belly', [[0, y - .04, -.10, .18 * k, .07], [0, y - .05, .14, .215 * k, .09], [0, y - .04, .40, .16 * k, .07], [0, y - .03, .54, .06, .04]], fur(shade(color, .7), id), 12);
  wingCases(p, id, { y: y - .01, z0: -.09, z1: .60, w: .245 * k, h: .165 * k, peak: .35, paint: shell('e', color, ...[.25, .5, .75].map((v) => stripes([v], shade(color, .66), { u0: .05, u1: .95, r: .6 })), ...(soft ? [blotches(5, 4, soft, [.4, 1, 0, .8], .9)] : [])) });
  wrap(p, 'thorax', [[0, y + .01, -.31, .17 * k, .08 * k], [0, y + .03, -.26, .235 * k, .115 * k, .08], [0, y + .03, -.15, .250 * k, .125 * k, .09], [0, y + .02, -.09, .19 * k, .10 * k, .07]], shell('t', shade(color, .92)), 12);
  wrap(p, 'head', [[0, y - .005, -.52, .13 * k, .045 * k], [0, y + .01, -.47, .215 * k, .070 * k], [0, y + .02, -.37, .225 * k, .085 * k], [0, y + .01, -.30, .15 * k, .07 * k]], shell('h', shade(color, .85)), 11);
  const hornPaint = (s) => picture(id + 'm' + s, plain(shade(color, .8), .1), area([.7, 1, 0, 1], shade(color, .42)), area([0, 1, 0, .16], shade(color, 1.3)));
  for (const s of sides) {
    facetEye(p, 'eye' + s, [s * .215 * k, y + .015, -.43], [.024, .034, .036], eyes);
    // Antlers of the stag: out, then hooked in, with inner tines.
    const m = [[s * .10 * k, y + .01, -.50], [s * (.20 * k + .06 * horn), y + .03, -.50 - .20 * horn], [s * (.21 * k + .07 * horn), y + .06, -.50 - .42 * horn], [s * (.11 * k + .03 * horn), y + .10, -.50 - .62 * horn], [s * .035, y + .12, -.50 - .66 * horn]];
    const r = .046 * (.75 + .35 * horn) * (plated ? 1.35 : 1); limb(p, 'antler-jaw' + s, m, [r * 1.2, r, r * .92, r * .60, .002], hornPaint(s), 8);
    for (let i = 0; i < tines; i++) { const t = .8 + i * 1.9 / tines, q = Math.floor(t), a = m[q].map((v, j) => v + (m[q + 1][j] - v) * (t - q)); chain(p, `tine${s}${i}`, [a, [a[0] - s * .085 * horn * (1 + (i === 1) * .5), a[1] + .01, a[2] - .045 * horn]], [r * .62, .002], fur(shade(color, .5), id), 5); }
    limb(p, 'comb-antenna' + s, [[s * .16 * k, y + .02, -.49], [s * .29 * k, y + .05, -.55], [s * .33 * k, y + .05, -.66]], [.013, .012, .014], fur(shade(color, .6), id), 5);
    for (let i = 0; i < 3; i++) chain(p, `comb${s}${i}`, [[s * (.31 + i * .008) * k, y + .05, -.60 - i * .025], [s * (.355 + i * .008) * k, y + .045, -.62 - i * .025]], [.011, .012], fur(shade(color, .6), id), 5);
    chain(p, 'golden-palp' + s, [[s * .04, y - .035, -.51], [s * .05, y - .05, -.57]], [.018, .006], fur(0xc98a3a, id), 5);
  }
  walk(p, [[[.15 * k, y - .06, -.22], [.37 * k, y + .02, -.34], [.48 * k, .09, -.44], [.54 * k, .008, -.54]], [[.15 * k, y - .07, .06], [.41 * k, y + .02, .07], [.52 * k, .09, .12], [.58 * k, .008, .17]], [[.14 * k, y - .07, .20], [.38 * k, y + .02, .34], [.49 * k, .09, .48], [.55 * k, .008, .62]]], [.045 * legR, .036 * legR, .024 * legR, .008 * legR], legPaint(id + 'l', shade(color, .85)), { spines: 4, spine: .06, color: shade(color, .35), claw: .045 });
  // Growth splits the shell: raw flesh (or a foul grey paste) in the cracks.
  for (let i = 0; i < cracks; i++) {
    const part = i % 3 === 0 ? 'thorax' : 'wing-case', q = [0, .33, .66, 1].map((t) => skinPoint(p, part, .08 + ((i * .618) % .62) + t * .24, (i % 2 ? 1 : -1) * (12 + (i * 23) % 52) + Math.sin(t * 7 + i) * 12)).filter(Boolean);
    if (q.length > 2) limb(p, 'crack' + i, q.map((h) => h.at.toArray()), q.map((_, j) => (j === 0 || j === q.length - 1 ? .006 : paste ? .030 : .021)), fur(paste ?? 0xc7605a, id + 'cr' + i), 5);
  }
  if (plated) for (let i = 0; i < 15; i++) { const h = skinPoint(p, i % 3 ? 'wing-case' : 'thorax', .12 + (i * .618) % .72, -68 + (i * 41) % 136); if (h) bonePlate(p, 'armour' + i, h, .085, plated, { lift: .34 }); }
}
// Water beetles and bugs keep low and streamlined.
const oar = (p, id, s, name, joints, radii, color, hair) => { leg(p, name + s, s, joints, radii, legPaint(id + name, color)); const a = joints[1], b = joints[3]; for (let i = 0; i < hair; i++) { const t = .2 + i * .75 / hair, q = a.map((v, k) => v + (b[k] - v) * t); chain(p, `${name}-fringe${s}${i}`, [[s * q[0], q[1], q[2]], [s * (q[0] - .01), q[1] - .02, q[2] + .10]], [.010, .002], fur(shade(color, 1.35), id), 4); } };
function waterScorpion(p, id, { young }) {
  const c = young ? 0xa08a5e : 0x5f4d36, y = .16, L = young ? .34 : .56;
  if (young) tergites(p, 'segment', [[y, -.14, .13, .055], [y, -.03, .165, .062], [y, .07, .175, .060], [y - .004, .16, .160, .055], [y - .008, .25, .125, .048], [y - .012, L, .07, .035]], (i) => chitin(id + i, i % 2 ? c : shade(c, .84)), { flare: 1.06 });
  else {
    wrap(p, 'leaf-body', [[0, y, -.16, .15, .055], [0, y + .005, .02, .205, .070], [0, y, .22, .195, .060], [0, y - .005, .42, .125, .045], [0, y - .01, L, .035, .025]], chitin(id, c, blotches(8, 3, [0x443623, 0x7d6748], [0, 1, 0, .8])), 12);
    for (const s of sides) plate(p, 'crossed-wing' + s, [[-.15, .0], [-.14, .15], [.10, .19], [.30, .15], [.52, .02], [.44, -.07], [.10, -.03]], (z, x) => [s * x, y + .072 - Math.abs(x) * .16 - Math.max(0, z) * .05 + (s > 0 ? .010 : 0), z], .010, picture(id + 'w', plain(shade(c, .9), .12), area([.62, 1, 0, 1], shade(c, 1.35)), line([[0, .7], [.5, .5], [.95, .3]], shade(c, .55), .6), line([[0, .3], [.55, .2]], shade(c, .55), .6)));
  }
  wrap(p, 'chest', [[0, y, -.34, .085, .048], [0, y + .008, -.28, .125, .062], [0, y + .010, -.15, .155, .066]], chitin(id + 't', shade(c, .92)), 11);
  wrap(p, 'head', [[0, y - .01, -.455, .022, .022], [0, y, -.42, .050, .038], [0, y + .004, -.34, .060, .044]], chitin(id + 'h', shade(c, .8)), 9);
  chain(p, 'stabbing-beak', [[0, y - .02, -.45], [0, y - .055, -.50], [0, y - .10, -.50]], [.017, .011, .001], ink, 5);
  for (const s of sides) {
    facetEye(p, 'eye' + s, [s * .058, y + .010, -.395], [.030, .030, .032], 0x1f1a1c);
    // Scorpion arms: thick femur, folding hook.
    const a = [s * .10, y - .02, -.30], b = [s * .30, y + .03, -.42], c1 = [s * .27, y + .02, -.66], d = [s * .14, y - .01, -.74];
    limb(p, 'grasping-arm' + s, [a, [s * .20, y + .02, -.35], b, [s * .30, y + .03, -.54], c1], [.030, .050, .052, .038, .026], chitin(id + 'a', shade(c, 1.05)), 7); limb(p, 'hook' + s, [c1, d, [s * .17, y - .02, -.60]], [.024, .018, .001], fur(shade(c, .5), id), 6);
    // Snorkel: two half tubes.
    const tl = young ? .34 : .82; limb(p, 'snorkel' + s, [[s * .010, y - .005, L - .03], [s * .012, y + .015, L + tl * .5], [s * (.012 + (young ? .02 : .012)), y + .045, L + tl]], [.013, .011, .005], fur(shade(c, .6), id), 5);
  }
  walk(p, [[[.13, y - .03, -.10], [.34, y + .05, -.06], [.47, .06, -.03], [.54, .006, .02]], [[.13, y - .03, .02], [.33, y + .05, .16], [.45, .06, .32], [.51, .006, .44]]], [.024, .020, .013, .005], legPaint(id + 'l', shade(c, 1.15), { bands: young ? 5 : 0, band: shade(c, .7) }));
}
const cicadaBlack = 0x39403a;

export const BUGS = {
  mantis_small: (p, id) => mantis(p, id, { color: 0x6fae4a }),
  // Heavier, arms spread wide mid-dance, wings half thrown up in threat.
  mantis_giant: (p, id) => { mantis(p, id, { color: 0x4e8f3a, bulk: 1.3, arm: 1.22, spikes: 8, wings: 'threat', neck: 1.05 }); },
  mantis_nymph: (p, id) => mantis(p, id, { color: 0x9fc66a, bulk: .88, neck: .78, arm: .86, spikes: 5, wings: 'pads', curl: 1, eye: 0x7a9a4a }),
  mantis_mega: (p, id) => mantis(p, id, { color: 0x7c3b2c, under: 0x7d9448, bulk: 1.75, arm: 1.5, spikes: 9, neck: .95, plates: 0x5d7a34, eye: 0xd9b83a }),

  // Velvet barrel with shovels: armoured neck shield, feathery tail feelers, short wing cases.
  mole_cricket: (p, id) => {
    const c = 0x6d4b2e, y = .21;
    wrap(p, 'neck-shield', [[0, y, -.44, .11, .10], [0, y + .015, -.36, .185, .150, .13], [0, y + .02, -.18, .205, .165, .14], [0, y + .01, -.03, .17, .14, .12]], picture(id + 's', plain(c, .16), area([0, 1, 0, .14], shade(c, .72)), spots(50, [.6, .9], shade(c, 1.4), [0, 1, 0, 1])), 12);
    const ab = []; for (let i = 0; i <= 8; i++) ab.push([y - .02, -.06 + i * .085, .150 - Math.abs(i - 3) * .008, .120 - Math.abs(i - 3) * .007, .11]); tergites(p, 'abdomen', ab, (i) => chitin(id + i, i % 2 ? shade(c, 1.15) : shade(c, .95)), { lap: .2, flare: 1.04 });
    wrap(p, 'head', [[0, y - .06, -.62, .05, .05], [0, y - .02, -.57, .095, .085], [0, y, -.45, .11, .10]], chitin(id + 'h', shade(c, .75)), 10);
    for (const s of sides) {
      facetEye(p, 'eye' + s, [s * .085, y + .03, -.54], .026, 0x1c181a); antenna(p, 'antenna' + s, [[s * .05, y + .01, -.61], [s * .14, y + .08, -.72], [s * .26, y + .06, -.80]], .015, shade(c, .8));
      chain(p, 'jaw' + s, [[s * .04, y - .08, -.61], [s * .06, y - .11, -.68], [s * .01, y - .12, -.71]], [.028, .020, .002], ink, 5);
      wing(p, 'short-wing' + s, [s * .03, y + .115, -.04], [s * .10, y + .10, .26], [s * .13, -.05, 0], [[0, .3], [.3, .48], [.9, .34], [1, 0], [.8, -.40], [.2, -.48]], wingPaint(id + 'w', shade(c, 1.5), shade(c, .6), veinFan(5, 4)), { thick: .012 });
      limb(p, 'rolled-wing' + s, [[s * .03, y + .10, .22], [s * .04, y + .085, .46], [s * .06, y + .06, .74]], [.020, .014, .004], fur(shade(c, 1.35), id), 5);
      // Shovel: a broad spaded hand with four black tines, elbow out.
      limb(p, 'shovel-arm' + s, [[s * .13, y - .07, -.32], [s * .30, y - .04, -.38], [s * .33, y - .06, -.50]], [.070, .090, .085], chitin(id + 'a', shade(c, 1.1)), 8);
      plate(p, 'shovel' + s, [[0, -.075], [.10, -.105], [.18, -.085], [.20, 0], [.17, .085], [.08, .10], [0, .07]], (a, b) => [s * (.33 - b * .5 + a * .15), y - .06 + b * .85, -.48 - a], .055, fur(shade(c, .9), id));
      for (let i = 0; i < 4; i++) { const b = -.075 + i * .050; chain(p, `shovel-tine${s}${i}`, [[s * (.35 - b * .5), y - .06 + b * .85, -.64], [s * (.38 - b * .6), y - .075 + b * 1.05, -.78 + Math.abs(i - 1.5) * .025]], [.030, .003], ink, 5); }
      limb(p, 'tail-feeler' + s, [[s * .07, y, .60], [s * .14, y + .06, .78], [s * .20, y + .05, .98]], [.024, .016, .003], fur(shade(c, 1.1), id), 6);
      for (let i = 0; i < 4; i++) chain(p, `feeler-hair${s}${i}`, [[s * (.09 + i * .025), y + .03 + i * .008, .66 + i * .07], [s * (.15 + i * .025), y + .05, .69 + i * .07]], [.005, .001], flat(shade(c, .6)), 4);
      leg(p, 'mid-leg' + s, s, [[.13, y - .08, -.10], [.29, y - .02, -.06], [.34, .06, .0], [.36, .006, .06]], [.040, .034, .022, .008], legPaint(id + 'l', c)); leg(p, 'hind-leg' + s, s, [[.12, y - .07, .10], [.30, y + .07, .26], [.34, .06, .40], [.35, .006, .52]], [.052, .048, .024, .008], legPaint(id + 'l', c), { spines: 4, spine: .05, color: 0x1c1512 });
    }
  },
  mole_cricket_nymph: (p, id) => {
    const c = 0xd9ccb2, y = .19;
    wrap(p, 'neck-shield', [[0, y, -.32, .10, .09], [0, y + .015, -.25, .165, .135, .12], [0, y + .015, -.10, .175, .14, .12], [0, y, .0, .14, .11, .10]], picture(id + 's', plain(c, .07), area([0, 1, 0, .15], 0xb59a78, .6)), 12);
    const ab = []; for (let i = 0; i <= 6; i++) ab.push([y - .015, -.02 + i * .066, .135 - i * .011, .105 - i * .009, .10 - i * .008]); tergites(p, 'abdomen', ab, (i) => picture(id + i, plain(i % 2 ? c : shade(c, .92), .06)), { lap: .2, flare: 1.03 });
    blob(p, 'head', [.115, .100, .11], [0, y - .01, -.39], fur(0xc9a67c, id), {}, 5, 10);
    for (const s of sides) {
      facetEye(p, 'eye' + s, [s * .090, y + .025, -.44], .026, 0x3a2a24); antenna(p, 'antenna' + s, [[s * .05, y + .02, -.48], [s * .12, y + .06, -.57]], .013, 0xb59a78);
      limb(p, 'shovel-arm' + s, [[s * .11, y - .06, -.22], [s * .23, y - .04, -.28], [s * .24, y - .06, -.38]], [.052, .062, .060], fur(c, id), 7);
      plate(p, 'shovel' + s, [[0, -.05], [.09, -.07], [.13, 0], [.09, .07], [0, .05]], (a, b) => [s * (.24 - b * .5 + a * .1), y - .06 + b * .85, -.37 - a], .042, fur(0xcbb48e, id));
      for (let i = 0; i < 4; i++) { const b = -.05 + i * .034; chain(p, `shovel-tine${s}${i}`, [[s * (.25 - b * .5), y - .06 + b * .85, -.47], [s * (.265 - b * .55), y - .07 + b, -.55]], [.019, .002], fur(0x8a6240, id), 5); }
      plate(p, 'wing-bud' + s, [[0, .03], [.0, .10], [.09, .10], [.07, .03]], (z, x) => [s * x, y + .125 - x * .3, z - .02], .014, fur(0xc2aa84, id));
      chain(p, 'tail-feeler' + s, [[s * .05, y, .38], [s * .09, y + .03, .49], [s * .12, y + .03, .57]], [.018, .012, .002], fur(c, id), 5);
      leg(p, 'mid-leg' + s, s, [[.11, y - .07, -.06], [.22, y - .02, -.03], [.27, .05, .02], [.28, .005, .06]], [.030, .025, .017, .006], legPaint(id + 'l', shade(c, .95))); leg(p, 'hind-leg' + s, s, [[.10, y - .06, .08], [.24, y + .04, .19], [.27, .05, .29], [.28, .005, .37]], [.040, .036, .018, .006], legPaint(id + 'l', shade(c, .95)));
    }
  },

  locust_small: (p, id) => hopper(p, id, { color: 0xb98f3c, second: 0x8a6236, head: 1.1, marks: [spots(12, [.7, 1.1], 0x4a321e, [0, 1, 0, .6])] }),
  // In the air, fan wings spread.
  locust: (p, id) => hopper(p, id, { color: 0xc09a3e, second: 0x7a5230, bulk: 1.12, thigh: 1.12, wings: 'open', eye: 0x2f2320, marks: [bars(3, 0x4a321e, { u0: .2, u1: .9, v1: .5, width: .08, ragged: 1 })] }),
  // The famine: hunched colossus, staring eyes, saw shins, crested saddle, shears for a mouth.
  locust_mega: (p, id) => { hopper(p, id, { color: 0xa37a2e, second: 0x5a3b24, bulk: 1.62, head: 1.42, thigh: 1.55, crest: 5, spines: 8, wings: 'ragged', eye: 0xd9c23a, marks: [blotches(4, 4, [0x3a2618, 0xc7a24e], [0, 1, 0, .8])] }); for (const s of sides) { blob(p, 'staring-pupil' + s, [.022, .034, .030], [s * .135, .405, -.352], ink, {}, 3, 7); limb(p, 'shear' + s, [[s * .07, .10, -.36], [s * .13, .055, -.43], [s * .07, .02, -.49], [s * .005, .02, -.49]], [.042, .040, .026, .002], fur(0x2c1c14, id), 6); } },
  locust_nymph: (p, id) => hopper(p, id, { color: 0xd2ac4e, second: 0x5f4426, bulk: 1.05, head: 1.28, thigh: .92, wings: 'pads', spines: 4, marks: [spots(16, [.8, 1.2], 0x30221a, [0, 1, 0, .7])] }),
  grasshopper_small: (p, id) => hopper(p, id, { color: 0x79a83c, second: 0xa8b85a, bulk: .92, eye: 0x7a5a34, feel: 'long', legColor: 0x8fb84a, marks: [stripes([.35], 0x5a3e2a, { u0: 0, r: .8 })] }),
  grasshopper_giant: (p, id) => hopper(p, id, { color: 0x4f8f36, second: 0x88a84a, bulk: 1.2, thigh: 1.42, head: 1.08, crest: 3, spines: 8, eye: 0x8c3a2a, legColor: 0x5fa03c, marks: [area([0, 1, .72, 1], 0xd6cc7a)] }),
  grasshopper_nymph: (p, id) => hopper(p, id, { color: 0xa3cc6a, second: 0xc4d98c, bulk: 1.0, head: 1.36, thigh: .86, wings: 'pads', spines: 3, eye: 0x9a6a4a, feel: 'long', marks: [spots(10, [.6, .9], 0x5f8a3a, [0, 1, 0, .6])] }),

  // Pear-shaped sap drinkers with two chimneys on the rump.
  ...Object.fromEntries([['aphid_small', 0xa6cc6a, 0], ['aphid', 0x79b04a, 1]].map(([n, c, big]) => [n, (p, id) => {
    const y = .27;
    wrap(p, 'body', [[0, y - .02, -.32, .07, .06], [0, y, -.26, .115, .10], [0, y + .02, -.12, .155, .14], [0, y + .06, .08, .235 + big * .02, .215, .17], [0, y + .06, .24, .215 + big * .02, .195, .16], [0, y + .03, .37, .11, .10], [0, y + .02, .46, .035, .035]], picture(id, plain(c, .08), area([0, 1, 0, .16], shade(c, 1.2), .7), ...(big ? [stripes([.02], shade(c, .6), { u0: .2, u1: .85, r: 1.4 }), spots(14, [.9, 1.3], shade(c, .6), [.35, .85, .15, .6])] : [spots(8, [.6, .9], 0xe2efb0, [.3, .8, .1, .6])]), (g) => { for (let k = 3; k < 8; k++) g.rect(k / 9, .05, .012, .75, shade(c, .8), .7); }), 13);
    for (const s of sides) {
      facetEye(p, 'eye' + s, [s * .098, y + .035, -.275], .030, 0x7a2a24);
      antenna(p, 'antenna' + s, [[s * .04, y + .06, -.31], [s * .14, y + .24, -.30], [s * .24, y + .30, -.06], [s * .30, y + .26, .22]], .012, shade(c, .75));
      chain(p, 'chimney' + s, [[s * .13, y + .20, .24], [s * .17, y + .31, .34]], [.030, .020], fur(big ? 0x2f3a22 : shade(c, .8), id), 6);
      if (big) blob(p, 'honeydew' + s, [.030, .032, .030], [s * .175, y + .335, .355], flat(0xe6e29a), { glass: true }, 3, 8);
    }
    limb(p, 'sap-needle', [[0, y - .05, -.30], [0, y - .14, -.25], [0, .055, -.14]], [.024, .017, .003], fur(0x4a3a24, id), 6);
    walk(p, [[[.08, y - .06, -.20], [.25, y + .08, -.30], [.33, .09, -.38], [.36, .005, -.44]], [[.10, y - .06, -.08], [.30, y + .09, -.04], [.39, .09, .0], [.43, .005, .04]], [[.10, y - .06, .06], [.30, y + .10, .26], [.38, .10, .42], [.42, .005, .54]]], [.019, .016, .010, .004], legPaint(id + 'l', shade(c, .9)), { facets: 5 });
  }])),

  // Skaters: slim hull, short catching arms, long legs standing on dimples in the water.
  strider_small: (p, id) => strider(p, id, { color: 0x4d5257, k: 1 }),
  strider_giant: (p, id) => strider(p, id, { color: 0x5f6a70, k: 1.25, giant: true }),
  strider_nymph: (p, id) => strider(p, id, { color: 0x9aa39c, k: .8, young: true }),

  // Hunched digger, split-ready back, digging claws like pickaxes.
  cicada_nymph: (p, id) => {
    const c = 0xd6bd94, y = .25;
    wrap(p, 'humped-thorax', [[0, y + .02, -.28, .12, .10], [0, y + .06, -.18, .185, .175, .14], [0, y + .08, -.04, .20, .19, .15], [0, y + .04, .08, .175, .15, .13]], picture(id, plain(c, .08), line([[0, .02], [1, .02]], 0x9a7a4e, .9), blotches(4, 3, 0xb99a6c, [0, 1, .2, .7])), 12);
    const ab = []; for (let i = 0; i <= 6; i++) ab.push([y + .02 - i * .016, .06 + i * .068, .180 - i * i * .0040, .150 - i * i * .0034, .12 - i * i * .002]); tergites(p, 'abdomen', ab, (i) => chitin(id + i, i % 2 ? c : shade(c, .88)), { flare: 1.06 });
    wrap(p, 'head', [[0, y - .07, -.43, .05, .06], [0, y, -.40, .11, .095], [0, y + .02, -.27, .125, .11]], chitin(id + 'h', shade(c, .92)), 10);
    chain(p, 'sucking-beak', [[0, y - .10, -.40], [0, y - .17, -.32], [0, y - .19, -.20]], [.022, .015, .002], fur(0x7a5a38, id), 5);
    for (const s of sides) {
      facetEye(p, 'eye' + s, [s * .120, y + .035, -.355], .044, 0x5a2a22); antenna(p, 'antenna' + s, [[s * .05, y + .04, -.42], [s * .09, y + .07, -.51]], .010, 0x9a7a4e);
      plate(p, 'wing-pad' + s, [[-.10, .05], [-.09, .17], [.12, .185], [.24, .13], [.22, .07], [.05, .05]], (z, x) => [s * (x + .02), y + .265 - x * .75 - Math.max(0, z) * .15, z], .024, picture(id + 'w', plain(shade(c, 1.05)), (g) => { for (let k = 0; k < 4; k++) g.line([[0, .2 + k * .2], [1, .3 + k * .15]], .5, 0x9a7a4e); }));
      limb(p, 'digging-arm' + s, [[s * .12, y - .07, -.25], [s * .28, y - .02, -.34], [s * .28, y - .06, -.50]], [.050, .085, .060], chitin(id + 'a', shade(c, .85)), 8);
      limb(p, 'pick-claw' + s, [[s * .28, y - .05, -.49], [s * .24, y - .09, -.62], [s * .16, y - .20, -.68]], [.052, .036, .002], fur(0x6d4526, id), 6);
      for (let i = 0; i < 3; i++) chain(p, `arm-tooth${s}${i}`, [[s * .27, y - .09, -.36 - i * .055], [s * .25, y - .17, -.40 - i * .055]], [.022, .001], fur(0x6d4526, id), 5);
    }
    walk(p, [[[.13, y - .08, -.10], [.29, y + .01, -.10], [.36, .07, -.08], [.39, .006, -.05]], [[.13, y - .08, .04], [.30, y + .02, .15], [.38, .07, .26], [.41, .006, .34]]], [.036, .030, .020, .007], legPaint(id + 'l', c));
  },
  cicada: (p, id) => {
    const y = .25, c = cicadaBlack;
    wrap(p, 'thorax', [[0, y + .03, -.33, .16, .10], [0, y + .06, -.26, .205, .145, .12], [0, y + .07, -.08, .215, .165, .13], [0, y + .04, .06, .16, .125, .11]], picture(id + 't', plain(c, .12), (g) => { for (const [u, v] of [[.35, .12], [.55, .12], [.45, .34], [.7, .30]]) { g.line([[u, v - .06], [u + .08, v], [u, v + .08]], .9, 0x86a860); } }, area([0, .10, 0, 1], 0x86a860)), 12);
    const ab = []; for (let i = 0; i <= 7; i++) ab.push([y + .02 - i * .012, .05 + i * .068, .165 - i * i * .0025, .125 - i * i * .0018, .11 - i * i * .0015]); tergites(p, 'abdomen', ab, (i) => chitin(id + i, c, area([.75, 1, 0, 1], 0xb9a46a), area([0, 1, .78, 1], 0xc9bfa4)), { flare: 1.05 });
    wrap(p, 'broad-head', [[0, y - .03, -.46, .06, .06], [0, y + .02, -.43, .155, .085], [0, y + .04, -.34, .185, .10]], picture(id + 'h', plain(c, .1), spots(4, [1, 1.6], 0x86a860, [.2, .9, 0, .4])), 11);
    chain(p, 'sucking-beak', [[0, y - .06, -.44], [0, y - .14, -.38], [0, y - .16, -.26]], [.024, .016, .002], fur(0x6d5a3c, id), 5);
    for (const [i, x] of [-.024, 0, .024].entries()) blob(p, 'ruby-eye' + i, [.012, .012, .010], [x, y + .125 - (i === 1) * .012, -.405 - (i === 1) * .02], flat(0xd0342c), {}, 3, 7);
    for (const s of sides) {
      facetEye(p, 'eye' + s, [s * .195, y + .040, -.395], [.052, .058, .058], 0xa83c2c); antenna(p, 'antenna' + s, [[s * .08, y + .06, -.46], [s * .13, y + .08, -.55]], .009, c);
      blob(p, 'drum' + s, [.03, .075, .065], [s * .155, y + .04, .10], picture(id + 'd', plain(0xd6cba6, .05), (g) => { for (let k = 1; k < 5; k++) g.rect(k / 5, 0, .06, 1, 0x7d6d4a); }), {}, 4, 9);
      const O = [[0, .06], [.18, .30], [.52, .50], [.85, .40], [1, .10], [.93, -.22], [.6, -.44], [.25, -.40], [.04, -.16]];
      wing(p, 'fore-wing' + s, [s * .16, y + .17, -.12], [s * .44, y + .00, .92], [s * -.26, .16, .0].map((v) => v), O, wingPaint(id + 'w', 0xd3dccb, 0x4e6a34, veinFan(6, 5), area([0, 1, 0, .07], 0x6d8a44)), { glass: true, thick: .010 });
      wing(p, 'hind-wing' + s, [s * .15, y + .13, .0], [s * .40, y - .02, .52], [s * -.18, .08, .0], O, wingPaint(id + 'w2', 0xd3dccb, 0x4e6a34, veinFan(5, 3)), { glass: true, thick: .008 });
    }
    walk(p, [[[.12, y - .07, -.26], [.29, y - .01, -.38], [.36, .08, -.46], [.39, .006, -.54]], [[.13, y - .08, -.10], [.33, y - .01, -.08], [.41, .08, -.04], [.45, .006, .0]], [[.12, y - .08, .04], [.31, y - .01, .16], [.39, .08, .28], [.43, .006, .38]]], [.040, .034, .021, .007], legPaint(id + 'l', 0x5a6a44), { claw: .03 });
  },

  // Water tiger: long tapered larva, broad flat head with sickle fangs, fringed tail.
  diving_larva: (p, id) => {
    const c = 0x9a8a66, y = .13, rows = []; for (let i = 0; i <= 10; i++) { const t = i / 10; rows.push([y + .012 * Math.sin(t * 6) + t * t * .10, -.36 + t * 1.05, (.055 + .075 * Math.sin(Math.PI * Math.min(1, t * .95 + .12))), (.045 + .045 * Math.sin(Math.PI * Math.min(1, t * .95 + .12)))]); }
    const x = (z) => .07 * Math.sin(z * 4.5 + .6); tergites(p, 'segment', rows, (i) => chitin(id + i, i % 2 ? c : shade(c, .86), area([0, 1, 0, .08], 0x4c4230)), { x, lap: .22, flare: 1.05 });
    wrap(p, 'flat-head', [[x(-.36), y, -.62, .10, .035], [x(-.36), y + .005, -.57, .135, .050], [x(-.36), y + .005, -.46, .110, .050], [x(-.36), y, -.35, .055, .040]], chitin(id + 'h', shade(c, .85), blotches(3, 3, 0x4c4230, [0, 1, 0, .5])), 11);
    const hx = x(-.36);
    for (const s of sides) {
      limb(p, 'sickle-fang' + s, [[hx + s * .085, y, -.60], [hx + s * .165, y + .005, -.70], [hx + s * .13, y, -.83], [hx + s * .015, y - .01, -.88]], [.024, .023, .015, .001], picture(id + 'f', plain(0x4a3020, .1), area([.75, 1, 0, 1], 0x1c1212)), 6);
      for (let i = 0; i < 3; i++) blob(p, `eye${s}${i}`, [.012, .012, .014], [hx + s * (.118 - i * .006), y + .030, -.585 + i * .032], ink, {}, 3, 6);
      antenna(p, 'antenna' + s, [[hx + s * .07, y + .02, -.62], [hx + s * .12, y + .06, -.72]], .008, shade(c, .8));
      for (let i = 0; i < 3; i++) { const z = -.26 + i * .11; leg(p, `leg${s}${i}`, s, [[.07 + s * x(z), y - .03, z], [.22, y + .06, z - .03 + i * .03], [.30, .05, z - .03 + i * .07], [.34, .004, z + i * .09]], [.018, .016, .010, .003], legPaint(id + 'l', shade(c, 1.1)), { facets: 5 }); chain(p, `leg-fringe${s}${i}`, [[s * .26, y + .0, z + i * .05], [s * .28, y - .02, z + .07 + i * .05]], [.010, .001], flat(shade(c, .7)), 4); }
      const e = rows.at(-1); limb(p, 'tail-fork' + s, [[x(e[1]) + s * .02, e[0], e[1]], [x(e[1]) + s * .07, e[0] + .06, e[1] + .10], [x(e[1]) + s * .11, e[0] + .08, e[1] + .19]], [.018, .012, .002], fur(shade(c, .7), id), 5); for (let i = 0; i < 4; i++) chain(p, `fork-hair${s}${i}`, [[x(e[1]) + s * (.035 + i * .02), e[0] + .03 + i * .013, e[1] + .04 + i * .035], [x(e[1]) + s * (.09 + i * .02), e[0] + .02 + i * .013, e[1] + .07 + i * .035]], [.006, .001], flat(shade(c, .7)), 4);
    }
  },
  // Smooth olive hull edged in gold, hind legs as oars.
  diving_beetle_small: (p, id) => {
    const c = 0x3b4a34, gold = 0xc9a24a, y = .19;
    wrap(p, 'keeled-belly', [[0, y - .01, -.30, .17, .06], [0, y - .02, -.05, .255, .10], [0, y - .02, .20, .25, .09], [0, y - .01, .46, .11, .05]], fur(0x8a6a34, id), 12);
    wingCases(p, id, { y: y + .0, z0: -.20, z1: .56, w: .285, h: .155, peak: .38, paint: picture(id + 'e', plain(c, .08), area([0, 1, .40, .52], gold), ...[.10, .20, .30].map((v) => stripes([v], shade(c, .7), { r: .5, broken: .4 })), spots(4, [1, 1.4], shade(c, 1.7), [.2, .5, .05, .15])) });
    wrap(p, 'thorax', [[0, y + .005, -.36, .15, .06], [0, y + .015, -.31, .205, .095, .05], [0, y + .02, -.20, .262, .135, .05], [0, y + .02, -.165, .20, .11, .04]], picture(id + 't', plain(c, .08), area([0, 1, .36, .56], gold), area([0, .12, 0, .5], gold)), 12);
    wrap(p, 'head', [[0, y - .005, -.48, .07, .03], [0, y + .005, -.45, .12, .055], [0, y + .01, -.35, .145, .075]], picture(id + 'h', plain(c, .08), area([0, .22, 0, .6], gold)), 11);
    for (const s of sides) { facetEye(p, 'eye' + s, [s * .125, y + .025, -.42], [.034, .038, .044], 0x1e2420); antenna(p, 'antenna' + s, [[s * .08, y + .0, -.46], [s * .18, y + .03, -.56], [s * .27, y + .02, -.60]], .010, gold); chain(p, 'palp' + s, [[s * .04, y - .025, -.47], [s * .07, y - .04, -.53]], [.010, .004], fur(gold, id), 4); oar(p, id, s, 'oar-leg', [[.12, y - .07, .10], [.38, y - .04, .20], [.52, .07, .40], [.55, .05, .62]], [.050, .048, .034, .010], 0x8a6a34, 9); }
    for (const s of sides) [[-.26, -.42, .30], [-.10, -.08, .36]].forEach(([z, zz, o], i) => leg(p, `leg${s}${i}`, s, [[.12, y - .07, z], [o * .8, y - .02, z + (zz - z) * .5], [o, .06, zz], [o * 1.1, .004, zz - .05]], [.032, .027, .019, .006], legPaint(id + 'l', 0x8a6a34)));
    for (const s of sides) blob(p, 'grip-cup' + s, [.026, .012, .030], [s * .31, .035, -.415], fur(gold, id), {}, 3, 8);
  },
  water_scorpion: (p, id) => waterScorpion(p, id, {}),
  water_scorpion_larva: (p, id) => waterScorpion(p, id, { young: true }),

  // Fat sand-coloured pit digger: no neck to speak of, flat head, caliper jaws with teeth, bristles pointing forward.
  antlion_larva: (p, id) => {
    const c = 0xb79a68, y = .24, rows = []; for (let i = 0; i <= 8; i++) { const t = i / 8, k = Math.sin(Math.PI * Math.min(1, t * .86 + .10)); rows.push([y + .02 * k, -.24 + t * .80, .11 + .195 * k, .06 + .145 * k, .06 + .12 * k]); }
    tergites(p, 'segment', rows, (i) => picture(id + i, plain(i % 2 ? c : shade(c, .9), .14), spots(9, [.9, 1.5], [0x7d6440, 0x5a4730], [0, 1, 0, .8])), { flare: 1.05 });
    limb(p, 'neck', [[0, y - .02, -.20], [0, y - .03, -.32]], [.09, .075], fur(shade(c, .85), id), 8);
    wrap(p, 'flat-head', [[0, y - .02, -.52, .10, .035], [0, y - .015, -.48, .145, .055], [0, y - .015, -.36, .130, .060], [0, y - .02, -.29, .075, .05]], picture(id + 'h', plain(shade(c, .8), .12), blotches(3, 3, 0x4c3a28, [0, 1, 0, .5])), 11);
    for (const s of sides) {
      const j = [[s * .085, y - .015, -.50], [s * .20, y + .0, -.62], [s * .20, y + .02, -.80], [s * .06, y + .04, -.94], [s * .0, y + .045, -.95]]; limb(p, 'caliper-jaw' + s, j, [.034, .032, .027, .014, .001], picture(id + 'j', plain(0x6d4a2c, .1), area([.6, 1, 0, 1], 0x2c1c14)), 7);
      for (let i = 0; i < 3; i++) { const a = j[1].map((v, k) => v + (j[2][k] - v) * (i * .42)); chain(p, `jaw-tooth${s}${i}`, [a, [a[0] - s * .085, a[1], a[2] - .035]], [.017, .001], ink, 5); }
      for (let i = 0; i < 3; i++) blob(p, `eye${s}${i}`, [.012, .014, .012], [s * (.125 - i * .008), y + .030, -.485 + i * .026], ink, {}, 3, 6);
      for (let i = 0; i < 8; i++) { const h = skinPoint(p, 'segment', .10 + i * .11, s * (72 + (i % 2) * 14)); if (h) chain(p, `forward-bristle${s}${i}`, [h.at.toArray(), h.at.clone().add(V(s * .085, .02, -.075)).toArray()], [.013, .001], flat(0x4c3a28), 4); }
    }
    walk(p, [[[.10, y - .09, -.18], [.24, y - .06, -.28], [.30, .06, -.36], [.32, .005, -.43]], [[.14, y - .10, -.04], [.34, y - .06, -.08], [.42, .06, -.10], [.45, .005, -.12]], [[.15, y - .10, .10], [.33, y - .06, .16], [.40, .05, .20], [.42, .005, .24]]], [.028, .023, .015, .005], legPaint(id + 'l', c));
  },
  // Adult: damselfly-slim with long lace wings, clubbed feelers and a cluster of fangs.
  antlion_giant: (p, id) => {
    const c = 0xa88a50, y = .36;
    wrap(p, 'thorax', [[0, y, -.24, .055, .06], [0, y + .02, -.14, .10, .115], [0, y + .02, .02, .105, .12], [0, y, .12, .055, .06]], picture(id + 't', plain(c, .12), stripes([.08, .4], 0x5a4426, { u0: 0, r: 1 }), spots(10, [.7, 1], 0xd8c48c, [0, 1, 0, 1])), 10);
    const rows = []; for (let i = 0; i <= 9; i++) rows.push([y - .005 - i * .012, .09 + i * .098, .050 - i * .002, .050 - i * .002]); tergites(p, 'abdomen', rows, (i) => picture(id + i, plain(i % 2 ? c : shade(c, .8), .1), area([.8, 1, 0, 1], 0xd8b84a)), { facets: 9, lap: .15 });
    blob(p, 'head', [.085, .080, .065], [0, y + .02, -.29], fur(shade(c, .75), id), {}, 4, 9);
    for (const s of sides) {
      facetEye(p, 'eye' + s, [s * .080, y + .035, -.30], [.050, .062, .058], 0x4a6a5a); limb(p, 'club-feeler' + s, [[s * .03, y + .08, -.33], [s * .10, y + .18, -.42], [s * .17, y + .20, -.52], [s * .19, y + .19, -.56]], [.011, .012, .026, .016], fur(0x3c2c1c, id), 6);
      for (const k of [0, 1]) wing(p, 'lace-wing' + s + k, [s * .07, y + .13, -.08 + k * .12], [s * (.84 - k * .06), y + .30 - k * .12, .02 + k * .30], [0, -.01, .21], [[0, .05], [.2, .28], [.6, .46], [.88, .40], [1, .04], [.90, -.24], [.55, -.44], [.2, -.32], [.02, -.10]], wingPaint(id + 'w' + k, 0xdcd4b4, 0x5a4a30, veinFan(6, 12), spots(9, [1, 1.8], 0x5a4426, [.2, .95, .1, .9])), { glass: true, thick: .007 });
      chain(p, 'clasper' + s, [[s * .02, y - .11, .97], [s * .05, y - .10, 1.06]], [.018, .002], fur(0x3c2c1c, id), 5);
    }
    for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .012 + i * .0045; chain(p, 'fang' + i, [[Math.cos(a) * r, y - .035 + Math.sin(a) * r, -.335], [Math.cos(a) * r * 1.7, y - .06 + Math.sin(a) * r * 1.4, -.40 - (i % 3) * .015]], [.012, .001], i % 3 ? ivory : fur(0x3c2c1c, id), 4); }
    walk(p, [[[.06, y - .06, -.16], [.17, y - .02, -.26], [.22, .12, -.32], [.24, .008, -.40]], [[.07, y - .07, -.02], [.23, y - .02, -.02], [.30, .12, .02], [.33, .008, .05]], [[.06, y - .07, .06], [.21, y - .02, .16], [.27, .12, .24], [.30, .008, .32]]], [.022, .018, .011, .005], legPaint(id + 'l', 0x7a5e34), { facets: 5, spines: 3, spine: .04, color: 0x2c2014 });
  },

  lady_bug: (p, id) => ladybug(p, id, { color: 0xd9533c, dots: [[.24, .22, .16], [.45, .52, .17], [.62, .16, .15], [.78, .50, .13]] }),
  // Predator: deep red, many blots, saw jaws, thorned legs, the shell parting over dark wings.
  lady_bug_giant: (p, id) => { ladybug(p, id, { color: 0xa81f1c, y: .28, k: 1.55, fierce: 1, open: .10, dots: [[.16, .20, .15], [.30, .60, .15], [.44, .26, .19], [.60, .60, .14], [.70, .22, .15], [.86, .45, .12]] }); for (const s of sides) wing(p, 'under-wing' + s, [s * .02, .33, .20], [s * .10, .24, .74], [s * .10, -.01, 0], [[0, .2], [.4, .48], [.9, .4], [1, 0], [.8, -.4], [.2, -.44]], wingPaint(id + 'u', 0x4a4038, 0x201a18, veinFan(5, 3)), { thick: .010 }); },
  // Little crocodile: slate armour with tubercles, orange flank spots, splayed legs, tapering tail.
  lady_bug_larva: (p, id) => {
    const c = 0x3c434e, y = .17, rows = []; for (let i = 0; i <= 9; i++) { const t = i / 9, k = Math.sin(Math.PI * Math.min(1, t * .84 + .14)); rows.push([y + .01, -.40 + t * .98, .045 + .150 * k, .035 + .090 * k, .03 + .06 * k]); }
    const x = (z) => .05 * Math.sin(z * 3.4); tergites(p, 'segment', rows, (i) => chitin(id + i, i % 2 ? c : shade(c, .86)), { x, flare: 1.09 });
    blob(p, 'head', [.085, .065, .075], [x(-.4), y, -.45], fur(0x22262c, id), {}, 4, 9);
    rows.slice(1).forEach(([yy, z, w, h], i) => { const zz = z - .055; for (const k of [-2, -1, 1, 2]) { const s = Math.sign(k), o = Math.abs(k) === 2, orange = (o && (i === 3 || i === 4 || i === 5)) || (!o && i === 3); const h1 = hit(p, 'segment', V(x(zz) + s * w * (o ? .74 : .30), 2, zz), V(0, -1, 0)); if (h1) { chain(p, `tubercle${i}${k}`, [h1.at.clone().add(V(0, -.012, 0)).toArray(), h1.at.clone().add(V(s * .012, .042, .012)).toArray()], [.034, .012], fur(orange ? 0xe08a2e : 0x262b33, id), 6); if (o) chain(p, `tubercle-spine${i}${k}`, [h1.at.toArray(), h1.at.clone().add(V(s * .055, .055, .02)).toArray()], [.010, .001], ink, 4); } } });
    for (const s of sides) { chain(p, 'jaw' + s, [[x(-.4) + s * .035, y - .02, -.51], [x(-.4) + s * .045, y - .03, -.56], [x(-.4) + s * .005, y - .03, -.575]], [.018, .013, .001], ink, 5); for (let i = 0; i < 3; i++) { const z = -.32 + i * .115; leg(p, `leg${s}${i}`, s, [[.09, y - .04, z], [.26, y + .02, z - .04 + i * .04], [.34, .06, z - .06 + i * .08], [.38, .004, z - .06 + i * .11]], [.027, .022, .014, .005], legPaint(id + 'l', 0x2c3138)); } }
  },

  stag_beetle_larva: (p, id) => {
    const c = 0xe6d9b8;
    const at = grub(p, 'body', [[.02, .36, -.52], [.0, .42, -.30], [.0, .38, -.02], [.0, .34, .28], [.0, .30, .50], [.04, .20, .58], [.16, .17, .44]], 11, (t) => .190 + .075 * Math.sin(Math.PI * Math.min(1, t * 1.05)) + (t > .78 ? .05 : 0), picture(id, plain(c, .06), area([.78, 1, 0, 1], 0xa99a86, .8), area([0, 1, 0, .18], 0xf4ead0, .7), rings(11, 0xb39c74, .8, 1.4), (g) => { for (let k = 1; k < 10; k++) g.dot((k + .4) / 11, .52, 1.7, 0xa8642e); }), { crease: .82, facets: 14 });
    wrap(p, 'head', [[.02, .26, -.74, .07, .08], [.02, .32, -.70, .145, .145], [.02, .35, -.58, .165, .165], [.02, .36, -.52, .13, .13]], picture(id + 'h', plain(0xb5652c, .09), line([[.3, 0], [.8, .35]], 0x7a3f1a, .8)), 11);
    for (const s of sides) { limb(p, 'gnawing-jaw' + s, [[.02 + s * .09, .24, -.70], [.02 + s * .13, .18, -.80], [.02 + s * .03, .13, -.86]], [.050, .044, .008], fur(0x2c1a14, id), 6); antenna(p, 'antenna' + s, [[.02 + s * .13, .36, -.68], [.02 + s * .20, .37, -.78], [.02 + s * .24, .33, -.84]], .018, 0xb5652c); for (let i = 0; i < 3; i++) leg(p, `stub-leg${s}${i}`, s, [[.11, .26, -.44 + i * .13], [.27, .22, -.52 + i * .13], [.31, .10, -.55 + i * .13], [.28, .02, -.57 + i * .13]], [.044, .036, .025, .006], legPaint(id + 'l', 0xc98a4a)); }
    for (let i = 0; i < 12; i++) { const q = at(.08 + (i * .618) % .85), s = i % 2 ? 1 : -1; chain(p, 'hair' + i, [[q.at[0] + s * q.r * .62, q.at[1] + q.r * .62, q.at[2]], [q.at[0] + s * q.r * .95, q.at[1] + q.r * 1.02, q.at[2] + .03]], [.008, .001], flat(0xa8642e), 4); }
  },
  // Fresh from a molt: chestnut, parts of the shell still pale and soft.
  stag_beetle_small: (p, id) => stag(p, id, { color: 0x7a4426, horn: .85, tines: 1, soft: 0xd9ab84, cracks: 2 }),
  stag_beetle_giant: (p, id) => stag(p, id, { color: 0x4e2a1c, k: 1.10, horn: 1.15, tines: 3, cracks: 16, legR: 1.2 }),
  // An armoured carrier: slab on slab, tree-felling horns, cracks caulked with grey paste.
  stag_beetle_mega: (p, id) => stag(p, id, { color: 0x34292a, k: 1.36, horn: 1.30, tines: 5, cracks: 7, paste: 0x9a9a74, plated: 0x43383a, legR: 1.75, eyes: 0x8c2a22 }),

  // Stink-bug shield, three legs, five feelers: nothing about it is even; pink, gasping.
  nether_unviable_bug: (p, id) => {
    const c = 0xc77a92, y = .24;
    wrap(p, 'belly', [[0, y - .03, -.28, .12, .06], [0, y - .05, .0, .26, .09], [0, y - .04, .34, .10, .06]], fur(0xe0b2bd, id), 11);
    hull(p, 'shield', [[0, .10, -.38], [-.15, .08, -.34], [.15, .08, -.34], [-.36, .06, -.14], [.34, .05, -.17], [-.30, .04, .16], [.29, .04, .16], [-.14, .02, .40], [.14, .02, .40], [0, .02, .46], [0, .19, -.12], [-.12, .16, -.05], [.12, .16, -.06], [0, .15, .20]].map(([x, h, z]) => V(x, y + h, z)), fur(c, id + 's'));
    hull(p, 'back-plate', [[-.16, .15, -.10], [.16, .15, -.11], [0, .23, -.02], [0, .16, .32], [-.08, .13, .22], [.08, .13, .22], [0, .11, -.05]].map(([x, h, z]) => V(x, y + h, z)), picture(id + 'p', plain(0xa9506e, .12), spots(6, [.8, 1.2], 0xf0c4ce, [0, 1, 0, 1])));
    for (const s of sides) for (let i = 0; i < 4; i++) { const h = hit(p, 'shield', V(s * 2, y + .055, -.12 + i * .13), V(-s, 0, 0)); if (h) blob(p, `edge-spot${s}${i}`, [.030, .022, .038], h.at.toArray(), flat(i % 2 ? 0x6d3450 : 0xf0d0d6), {}, 3, 7); }
    wrap(p, 'head', [[0, y + .01, -.52, .05, .035], [0, y + .03, -.46, .095, .06], [0, y + .04, -.34, .12, .075]], fur(shade(c, .85), id), 10);
    for (const [i, [x, z, r]] of [[-.085, -.46, .034], [.080, -.47, .026], [.02, -.44, .020]].entries()) { blob(p, 'eye' + i, [r, r, r], [x, y + .075, z], flat(0x2b1a28), {}, 4, 8); blob(p, 'glint' + i, [r * .3, r * .3, r * .3], [x - .006, y + .075 + r * .6, z - r * .6], flat(0xf6e6ee), {}, 2, 5); }
    [[-.07, -.24, .20, -.72], [-.03, -.10, .32, -.68], [.01, .03, .27, -.80], [.05, .17, .34, -.62], [.08, .27, .16, -.70]].forEach(([x, x1, h, z], i) => limb(p, 'antenna' + i, [[x, y + .05, -.48], [(x + x1) * .5 + (i % 2 ? .05 : -.05), y + h * .9, -.54], [x1, y + h, z], [x1 + (i % 2 ? .05 : -.04), y + h - .07, z - .06]], [.018, .014, .012, .016], picture(id + 'a' + i, plain(0xd99aac, .1), rings(5, 0x8c4a66)), 6));
    const lp = legPaint(id + 'l', 0xb8688a);
    leg(p, 'leg-a', -1, [[.16, y - .06, -.16], [.38, y + .10, -.28], [.48, .10, -.34], [.56, .008, -.42]], [.044, .036, .024, .008], lp, { claw: .05 }); leg(p, 'leg-b', 1, [[.17, y - .06, -.10], [.40, y + .12, -.10], [.52, .10, -.12], [.60, .008, -.18]], [.044, .036, .024, .008], lp, { claw: .05 }); leg(p, 'leg-c', 1, [[.02, y - .08, .18], [.10, y + .06, .48], [.06, .12, .62], [.12, .008, .76]], [.050, .040, .026, .008], lp, { claw: .05 });
  },
};
function strider(p, id, { color: c, k, giant, young }) {
  const y = giant ? .13 : .17, L = young ? .78 : 1;
  wrap(p, 'hull', [[0, y, -.34 * L, .035, .035], [0, y + .008, -.27 * L, .062 * k, .055], [0, y + .010, -.10 * L, .080 * k, .065 * k, .06 * k], [0, y + .005, .12 * L, .080 * k + (giant ? .055 : 0), .055 * k, giant ? .125 : .055], [0, y, .32 * L, .055 * k + (giant ? .035 : 0), .042 * k, giant ? .09 : .045], [0, y + .005, .44 * L, .022, .022]], picture(id, plain(c, .10), area([0, 1, .58, 1], 0xd6dbd8), stripes([.02], shade(c, .6), { u0: .1, r: 1 }), rings(9, shade(c, .7), .5)), 11);
  if (!young) for (const s of sides) plate(p, 'folded-wing' + s, [[-.10, .0], [-.08, .055], [.16, .062], [.38, .02], [.36, -.015], [.05, -.01]], (z, x) => [s * x * k, y + .078 * k - Math.abs(x) * .25 - Math.max(0, z) * .06, z], .008, picture(id + 'w', plain(shade(c, .75), .1), stripes([.3, .6], shade(c, 1.4), { u0: 0, r: .5 })));
  else tergites(p, 'stub-abdomen', [[y + .01, .10, .078, .055], [y + .01, .17, .072, .05], [y + .008, .24, .055, .04], [y + .005, .30, .03, .025]], (i) => chitin(id + i, i % 2 ? shade(c, .8) : c), { facets: 9 });
  blob(p, 'head', [.052 * k, .045 * k, .06], [0, y + .015, -.37 * L], fur(shade(c, .8), id), {}, 4, 9);
  chain(p, 'beak', [[0, y - .005, -.42 * L], [0, y - .04, -.46 * L], [0, y - .075, -.43 * L]], [.016, .011, .001], ink, 5);
  for (const s of sides) {
    facetEye(p, 'eye' + s, [s * .046 * k, y + .025, -.385 * L], (young ? .036 : .030) * k, 0x2b2226); antenna(p, 'antenna' + s, [[s * .02, y + .03, -.42 * L], [s * .09, y + .10, -.52 * L], [s * .15, y + .08, -.62 * L]], .010, shade(c, .8));
    leg(p, 'catching-arm' + s, s, [[.05, y - .02, -.25 * L], [.14, y + .03, -.33 * L], [.13, y - .05, -.46 * L], [.10, y - .07, -.52 * L]], [.022, .022, .015, .005], legPaint(id + 'a', shade(c, .9)), { facets: 5, claw: 0 });
    // Mid legs reach forward and out, hind legs back; the giant's end in paddles.
    [[-.03, [.40, y + .20, -.18], [.72, .05, -.38], [.84, .012, -.50]], [.10, [.36, y + .20, .34], [.62, .05, .70], [.74, .012, .92]]].forEach(([z, a, b, e], i) => {
      const r = young ? .8 : 1; leg(p, `skating-leg${s}${i}`, s, [[.07 * k, y, z * L], [a[0] * r, a[1], a[2] * r], [b[0] * r, b[1], b[2] * r], [e[0] * r, e[1], e[2] * r]], giant ? [.026, .022, .020, .014] : [.020, .016, .011, .006], legPaint(id + 'l', c, { bands: young ? 7 : 0, band: 0x5a625e }), { facets: 5 });
      if (giant) { const d = V(e[0] - b[0], 0, e[2] - b[2]).normalize(), o = V(-d.z, 0, d.x); plate(p, `fin-foot${s}${i}`, [[-.20, -.02], [-.08, -.07], [.10, -.055], [.17, 0], [.10, .055], [-.08, .07], [-.20, .02]], (u, v) => [s * (e[0] + d.x * u + o.x * v), .030 + Math.abs(u) * .02, e[2] + d.z * u + o.z * v], .014, picture(id + 'f', plain(shade(c, 1.2)), (g) => { for (let q = 0; q < 5; q++) g.line([[0, .5], [1, q / 4]], .4, shade(c, .7)); })); }
      else plate(p, `dimple${s}${i}`, Array.from({ length: 8 }, (_, q) => [Math.cos(q * .785) * .085, Math.sin(q * .785) * .085]), (u, v) => [s * e[0] * r + u, .004, e[2] * r + v], .006, flat(0xc9dbe0), { glass: true });
    });
  }
}
