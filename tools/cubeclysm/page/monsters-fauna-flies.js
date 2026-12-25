// Cockroaches, flies, mosquitoes, moth flies, dragonflies and fireflies, with their larvae.
import { V, area, bars, bead, blob, blotches, chain, flat, fur, hull, ink, limb, picture, placed, plain, plate, pose, rings, shade, sides, skinPoint, spots, stripes, warp, wrap } from './monsters-fauna-kit.js';
import { antenna, chitin, facetEye, grub, leg, legPaint, tergites, veinFan, walk, wing, wingPaint } from './monsters-fauna-bug-kit.js';

// --- cockroaches ----------------------------------------------------------------------------------
function roach(p, id, { color, wings = true, swollen = 0, y = .17, long = 1, shield = shade(color, .78), pad, legColor = shade(color, 1.15), marks = [] }) {
  const L = .50 * long, w = .235;
  const rows = [[y, -.20, w * .92, .085], [y, -.06, w * 1.0, .095]];
  for (let i = 1; i <= 6; i++) rows.push([y + swollen * .10 * Math.sin(i * .5), -.06 + i * (L + .06) / 6 * (1 + swollen * .25), w * (1.02 - i * i * .014) * (1 + swollen * .42 * Math.sin(i * .52)), (.095 - i * .008) * (1 + swollen * 1.3 * Math.sin(i * .52)), .06 * (1 + swollen * .7)]);
  tergites(p, 'segment', rows, (i) => chitin(id + i, wings && !swollen ? shade(color, .9) : i % 2 ? color : shade(color, .84), ...marks), { lap: .35 });
  wrap(p, 'head', [[0, y - .07, -.47, .050, .03], [0, y - .035, -.44, .095, .060], [0, y - .01, -.34, .11, .06]], chitin(id + 'h', shade(color, .6)), 9);
  // The shield over head and neck.
  wrap(p, 'shield', [[0, y + .015, -.445, .10, .028], [0, y + .030, -.39, .200, .052], [0, y + .035, -.27, .260, .066], [0, y + .030, -.155, .235, .060], [0, y + .020, -.135, .15, .04]], picture(id + 's', plain(shield, .1), area([.08, .92, .55, 1], shade(color, 1.35)), ...(wings || pad ? [] : []), (g) => { g.dot(.5, .24, g.h * .16, shade(shield, .55)); }), 14);
  if (wings) for (const s of sides) plate(p, 'wing-case' + s, [[-.17, .02], [-.16, .22], [.0, .262], [.25, .245], [L * .98, .16], [L * 1.10, .05], [L * 1.08, -.02], [.1, -.04]], (z, x) => [s * x, y + .125 - Math.abs(x) * .22 - Math.max(0, z) * .10 + (s > 0 ? .008 : 0) + swollen * .14 * Math.sin(Math.max(0, z) * 5), z], .014, picture(id + 'w' + s, plain(shade(color, 1.12), .10), (g) => { for (let k = 0; k < 7; k++) g.line([[.05, .92 - k * .05], [.5, .85 - k * .12], [1, .75 - k * .10]], .4, shade(color, .7)); }));
  for (const s of sides) {
    facetEye(p, 'eye' + s, [s * .088, y - .015, -.435], [.022, .032, .034], 0x201a1c);
    antenna(p, 'antenna' + s, [[s * .05, y - .02, -.47], [s * .16, y + .09, -.60], [s * .34, y + .16, -.78], [s * .50, y + .13, -1.02]], .015, shade(color, 1.1));
    chain(p, 'palp' + s, [[s * .04, y - .08, -.46], [s * .08, y - .11, -.52], [s * .06, y - .15, -.53]], [.014, .011, .005], fur(legColor, id), 4);
    chain(p, 'cercus' + s, [[s * .06, y - .01, rows.at(-1)[1] - .02], [s * .12, y + .01, rows.at(-1)[1] + .10], [s * .15, y + .015, rows.at(-1)[1] + .17]], [.020, .015, .002], fur(legColor, id), 5);
  }
  const lp = legPaint(id + 'l', legColor);
  for (const s of sides) [[-.26, -.09, .9], [-.10, .04, 1.05], [.06, .20, 1.3]].forEach(([z, dz, k], i) => leg(p, `leg${s}${i}`, s, [[.10, y - .06, z], [.24 * k + .06, y + .015, z + dz * .6], [.33 * k + .08, .055, z + dz * 1.8], [.37 * k + .10, .006, z + dz * 2.7 - .02]], [.040, .030, .018, .006], lp, { spines: 4, spine: .055, color: shade(color, .5) }));
  return { rows, y, w };
}
const pustules = (p, test, list, color, r = .03, opts) => list.forEach(([z, a, k = 1], i) => { const h = skinPoint(p, test, z, a); if (h) { bead(p, 'pustule' + test + i, h, r * k, color, opts); if (i % 2 === 0) bead(p, 'pustule-head' + test + i, { at: h.at.clone().addScaledVector(h.n, r * k * .95), n: h.n }, r * k * .38, 0xe6dc9a); } });

// --- flies ----------------------------------------------------------------------------------------
function fly(p, id, { thorax, belly, eye, bulk = 1, abdomen = 1, spread = 0, wingColor = 0xc9cfc4, bristles = 10, legR = 1, headK = 1, tatter, stripesOn = true, plump = 1 }) {
  const y = .34, T = thorax;
  wrap(p, 'thorax', [[0, y + .01, -.25, .085, .09], [0, y + .05, -.17, .165 * bulk, .15 * bulk, .13], [0, y + .06, -.04, .185 * bulk, .17 * bulk, .14], [0, y + .04, .10, .150 * bulk, .14 * bulk, .11], [0, y + .01, .16, .08, .08]], picture(id + 't', plain(T, .10), area([0, 1, .7, 1], shade(T, .72)), ...(stripesOn ? [stripes([.07, .24], shade(T, .45), { u0: .08, u1: .9, r: 1.1 })] : [])), 12);
  const ab = [[y + .0, .13, .10, .09], [y - .01, .20, .155 * abdomen, .135 * abdomen, .12 * plump * abdomen]];
  for (let i = 1; i <= 4; i++) ab.push([y - .02 - i * .022, .20 + i * .085 * (1 + (abdomen - 1) * .7), (.165 - i * i * .0075) * abdomen, (.145 - i * i * .0066) * abdomen, (.13 - i * i * .006) * plump * abdomen]);
  tergites(p, 'abdomen', ab, (i) => picture(id + 'a' + i, plain(i % 2 ? belly : shade(belly, .86), .1), area([.62, 1, 0, .7], shade(belly, .5)), area([0, 1, .74, 1], shade(belly, 1.3), .7)), { flare: 1.03, lap: .2 });
  const hz = -.33, hk = headK;
  wrap(p, 'head', [[0, y + .01, hz - .085 * hk, .06 * hk, .08 * hk], [0, y + .03, hz - .04 * hk, .125 * hk, .125 * hk], [0, y + .035, hz + .03, .13 * hk, .13 * hk], [0, y + .03, hz + .08, .07, .07]], picture(id + 'h', plain(shade(T, .8)), area([0, .4, .2, .8], 0xb9b49a)), 10);
  limb(p, 'proboscis', [[0, y - .06, hz - .05], [0, y - .15, hz - .09], [0, y - .20, hz - .07], [0, y - .24, hz - .08]], [.032, .024, .022, .048], fur(0x3a3230, id), 7);
  for (const s of sides) {
    facetEye(p, 'eye' + s, [s * .095 * hk, y + .055, hz - .025], [.066 * hk, .108 * hk, .094 * hk], eye);
    chain(p, 'antenna' + s, [[s * .022, y + .055, hz - .10 * hk], [s * .032, y + .005, hz - .15 * hk]], [.017, .013], ink, 5);
    chain(p, 'arista' + s, [[s * .03, y + .03, hz - .13 * hk], [s * .07, y + .06, hz - .21 * hk]], [.006, .001], ink, 4);
    const up = .06 + spread * .30, outw = .34 + spread * .22, back = .56 - spread * .34;
    const root = [s * .12, y + .15 * bulk, -.03];
    const line = tatter ? [[0, .03], [.3, .42], [.55, .47], [.66, .30], [.78, .44], [.94, .25], [1, -.02], [.86, -.18], [.78, -.02], [.66, -.40], [.45, -.30], [.36, -.46], [.12, -.22]] : [[0, .03], [.30, .42], [.62, .50], [.90, .30], [1, 0], [.86, -.32], [.55, -.48], [.22, -.38], [.05, -.12]];
    wing(p, 'wing' + s, root, [root[0] + s * outw, root[1] + up, root[2] + back], [s * -.10, -.02 - spread * .05, .27 + spread * .05], line, wingPaint(id + 'w', wingColor, shade(wingColor, .45), veinFan(6, 3), area([0, .1, .3, .7], 0x9a8a5a)), { glass: true, thick: .008 });
    chain(p, 'haltere' + s, [[s * .13 * bulk, y + .05, .10], [s * .21 * bulk, y + .04, .14]], [.008, .022], fur(0xe0d49a, id), 5);
    for (let i = 0; i < bristles; i++) { const h = skinPoint(p, 'thorax', .18 + (i % 5) * .16, s * (18 + (i % 3) * 26)); if (h) chain(p, `bristle${s}${i}`, [h.at.toArray(), h.at.clone().addScaledVector(h.n, .075).add(V(0, .01, .05)).toArray()], [.0075 * bulk, .001], ink, 4); }
  }
  walk(p, [
    [[.09, y - .05, -.16], [.25, y + .03, -.28], [.33, .13, -.36], [.36, .008, -.47]], [[.10, y - .06, -.03], [.31, y + .04, -.02], [.43, .12, .02], [.50, .008, .05]], [[.09, y - .05, .08], [.27, y + .05, .22], [.36, .12, .38], [.43, .008, .52]],
  ], [.036 * legR, .028 * legR, .018 * legR, .007 * legR], legPaint(id + 'l', shade(T, .62)), { spines: 4, spine: .05, color: 0x17151a, claw: .025 });
  return { y };
}

// --- mosquitoes -------------------------------------------------------------------------------------
function mosquito(p, id, { color, belly, full = 0, legR = 1, spear = 1, barbs = 0, band = 0xe2ded0, wingK = 1, feather = true }) {
  const y = .52, dark = shade(color, .7);
  wrap(p, 'thorax', [[0, y - .02, -.17, .045, .05], [0, y + .05, -.10, .095, .10], [0, y + .07, .0, .115, .13], [0, y + .03, .10, .08, .09], [0, y, .14, .04, .05]], picture(id + 't', plain(color, .12), stripes([.02, .22, .40], band, { u0: .1, u1: .9, r: .8 })), 10);
  blob(p, 'head', [.060, .062, .060], [0, y - .05, -.215], fur(dark, id), {}, 4, 9);
  const seg = 7, rows = []; for (let i = 0; i <= seg; i++) { const t = i / seg, f = full * Math.sin(Math.PI * Math.min(1, .12 + t * .95)); rows.push([y - .01 - t * (.10 + full * .10), .12 + t * (.52 + full * .10), .048 * (1 - t * .35) + f * .20, .050 * (1 - t * .35) + f * .16, .05 * (1 - t * .3) + f * .25]); }
  tergites(p, 'abdomen', rows, (i) => picture(id + 'a' + i, plain(full ? belly : shade(belly, i % 2 ? 1 : .8), .1), area([.72, 1, 0, 1], full ? dark : band)), { flare: full ? 1.01 : 1.06, lap: .15, facets: full ? 12 : 9 });
  const tip = [0, y - .05 - .34 * spear, -.32 - .42 * spear];
  limb(p, 'spear', [[0, y - .07, -.255], [0, y - .12, -.33], tip.map((q, i) => q + [0, .03, .03][i]), tip], [.020 * Math.sqrt(spear), .015 * Math.sqrt(spear), .012 * Math.sqrt(spear), .001], picture(id + 'p', plain(0x2c2226), area([.80, 1, 0, 1], 0x8a2c2c)), 6);
  for (let i = 0; i < barbs; i++) for (const s of sides) { const t = .45 + i * .14, a = [0, y - .12 + (tip[1] - y + .12) * t, -.33 + (tip[2] + .33) * t]; chain(p, `barb${s}${i}`, [a, [s * .045, a[1] + .03, a[2] + .045]], [.013, .001], flat(0x2c2226), 4); }
  for (const s of sides) {
    facetEye(p, 'eye' + s, [s * .042, y - .035, -.225], [.032, .046, .042], 0x3d6b52);
    antenna(p, 'antenna' + s, [[s * .025, y - .01, -.255], [s * .08, y + .06, -.38], [s * .13, y + .05, -.50]], .010, dark);
    if (feather) for (let k = 0; k < 5; k++) { const t = .2 + k * .17, a = [s * (.025 + .105 * t), y - .01 + .07 * Math.sin(t * 2.2), -.255 - .245 * t]; for (const f of [-1, 1]) chain(p, `antenna-hair${s}${k}${f}`, [a, [a[0] + f * .035, a[1] + .02, a[2] - .025]], [.004, .001], flat(shade(color, 1.2)), 4); }
    chain(p, 'palp' + s, [[s * .02, y - .07, -.26], [s * .035, y - .14, -.36]], [.010, .004], fur(dark, id), 4);
    const root = [s * .07, y + .12, .02];
    wing(p, 'wing' + s, root, [root[0] + s * .62 * wingK, root[1] + .30, root[2] + .26], [s * -.03, -.03, .17 * wingK], [[0, .06], [.3, .36], [.7, .46], [.93, .28], [1, 0], [.88, -.30], [.5, -.46], [.15, -.28]], wingPaint(id + 'w', 0xcfcabb, 0x5a4a3c, veinFan(6, 3), area([0, 1, 0, .10], 0x6d5a48)), { glass: true, thick: .006 });
    [[[.05, y - .05, -.10], [.24, y + .16, -.28], [.38, .20, -.46], [.44, .006, -.62]], [[.06, y - .06, .0], [.32, y + .20, -.02], [.54, .20, -.04], [.64, .006, .0]], [[.05, y - .05, .09], [.25, y + .20, .28], [.42, .30, .52], [.50, .16, .82]]].forEach((j, i) => leg(p, `thin-leg${s}${i}`, s, i === 2 && !full ? [...j.slice(0, 3), [.47, .42, .86]] : i === 2 ? [...j.slice(0, 3), [.52, .006, .74]] : j, [.020 * legR, .015 * legR, .010 * legR, .004 * legR], legPaint(id + 'l', dark, { bands: 6, band }), { facets: 5 }));
  }
  return { y };
}

// --- moth flies --------------------------------------------------------------------------------------
function mothFly(p, id, { color, k = 1, marks, fluff = 10 }) {
  const y = .22, w = picture(id + 'w', plain(color, .14), ...marks, (g) => { for (let i = 0; i < 9; i++) g.line([[0, .5], [1, i / 8]], .4, shade(color, .72), .7); }, (g) => { for (let i = 0; i < g.w; i++) { g.px(i, 0, 0xd9d2c4); g.px(i, g.h - 1, 0xd9d2c4); } });
  wrap(p, 'furry-body', [[0, y + .02, -.24, .06, .06], [0, y + .05, -.16, .13, .13, .10], [0, y + .04, -.02, .14, .13, .11], [0, y, .18, .105, .10], [0, y - .03, .34, .05, .05]], picture(id, plain(shade(color, .85), .2), spots(40, [.6, 1], shade(color, 1.35), [0, 1, 0, 1])), 10);
  blob(p, 'head', [.085, .080, .07], [0, y, -.27], fur(shade(color, .7), id), {}, 4, 9);
  for (let i = 0; i < fluff; i++) { const h = skinPoint(p, 'furry-body', .10 + (i * .618) % .7, -75 + (i * 53) % 150); if (h) chain(p, 'fluff' + i, [h.at.toArray(), h.at.clone().addScaledVector(h.n, .055 * k).add(V(0, .01, .035)).toArray()], [.022, .003], fur(i % 2 ? shade(color, 1.35) : shade(color, .8), id + i), 5); }
  for (const s of sides) {
    facetEye(p, 'eye' + s, [s * .062, y + .01, -.295], [.030, .042, .036], 0x1d1a20);
    // String-of-beads feelers.
    limb(p, 'feeler' + s, Array.from({ length: 7 }, (_, i) => [s * (.04 + i * .034), y + .06 + Math.sin(i * .5) * .055, -.31 - i * .030]), Array(7).fill(.007), fur(shade(color, .75), id), 4);
    for (let i = 0; i < 7; i++) blob(p, `bead${s}${i}`, [.017 - i * .0012, .017 - i * .0012, .017 - i * .0012], [s * (.04 + i * .034), y + .06 + Math.sin(i * .5) * .055, -.31 - i * .030], fur(i % 2 ? 0xd8cfbc : shade(color, .75), id + i), {}, 3, 7);
    // Broad leaf wings held like a roof, fringed with hair.
    const O = [[0, .06], [.18, .34], [.45, .50], [.72, .44], [.92, .22], [1, 0], [.90, -.26], [.66, -.46], [.36, -.46], [.12, -.26]];
    const root = [s * .07, y + .13, -.10], tip = [s * .36 * k, y - .02, .56], ch = [s * -.30, .13, .10];
    wing(p, 'leaf-wing' + s, root, tip, ch, O, w, { thick: .012 });
    O.slice(1, 9).forEach(([u, v], i) => { const at = (m) => root.map((q, j) => q + (tip[j] - q) * u - ch[j] * v * m + (tip[j] - q) * (m - 1) * .5 * u); chain(p, `fringe${s}${i}`, [at(.97), at(1.16)], [.022, .003], fur(0xd9d2c4, id), 4); });
  }
  walk(p, [[[.07, y - .06, -.14], [.17, y - .02, -.22], [.22, .06, -.28], [.25, .006, -.33]], [[.08, y - .06, -.03], [.21, y - .02, -.03], [.28, .06, .0], [.32, .006, .02]], [[.07, y - .06, .08], [.19, y - .02, .14], [.25, .06, .22], [.28, .006, .29]]], [.022, .018, .012, .005], legPaint(id + 'l', shade(color, .6), { bands: 5, band: 0xd9d2c4 }), { facets: 5 });
}

// --- dragonflies ------------------------------------------------------------------------------------
/** Head, thorax, legs; the abdomen follows `spine`; wings: 'whole' | 'stumps'. */
function dragonfly(p, tag, id, { green, spine, wings = 'whole', eye = null, talons = true, thickTail = 1 }) {
  const y = .42;
  wrap(p, tag + 'thorax', [[0, y, -.25, .06, .07], [0, y + .02, -.18, .115, .13], [0, y + .03, -.04, .13, .16, .14], [0, y + .02, .09, .09, .10], [0, y + .01, .13, .055, .06]], picture(id + 't', plain(green, .1), (g) => { for (const u of [.32, .52, .72]) g.line([[u, .10], [u + .10, .95]], 1.1, shade(green, .42)); }, area([0, 1, .84, 1], 0xc9d28c)), 11);
  const n = spine.length - 1;
  wrap(p, tag + 'abdomen', spine.map(([x, yy, z], i) => { const r = (i === 0 ? .062 : i === 1 ? .058 : i >= n - 1 ? .058 : .043) * thickTail; return [x, yy, z, r, r]; }), picture(id + 'a', plain(shade(green, .92), .1), (g) => { for (let k = 1; k < 10; k++) g.rect(k / 10 - .012, 0, .03, 1, 0x20301c); }, stripes([.04], 0x20301c, { u0: 0, r: 1 }), spots(14, [1, 1.4], 0x6fd0c4, [.1, .95, .25, .5])), 9);
  const e = spine[n], f = spine[n - 1];
  for (const s of sides) chain(p, tag + 'clasper' + s, [[e[0] + s * .02, e[1], e[2]], [e[0] + s * .05, e[1] + (e[1] - f[1]) * .5, e[2] + (e[2] - f[2]) * .6 + .02]], [.018, .003], fur(0x20301c, id), 5);
  blob(p, tag + 'face', [.080, .070, .055], [0, y - .015, -.355], fur(0xd6cf6a, id), {}, 4, 9);
  for (const s of sides) {
    // Two rainbow globes that meet on top of the head.
const sky = eye ?? [0xd8443c, 0xe58a36, 0xdcd048, 0x58b862, 0x3f98cc, 0x6f55b4];
    wrap(p, tag + 'eye' + s, [[-1, .02], [-.86, .52], [-.5, .87], [0, 1], [.5, .87], [.86, .52], [1, .02]].map(([k, r]) => [s * .072, y + .045, -.335 + k * .110, .095 * r, .112 * r]), picture('rainbow', (g) => { for (let j = 0; j < g.h; j++) for (let i = 0; i < g.w; i++) g.px(i, j, shade(sky[Math.min(5, Math.floor((j + .5) / g.h * 6 + (g.r() - .5) * .7) < 0 ? 0 : Math.floor((j + .5) / g.h * 6 + (g.r() - .5) * .7))] ?? sky[5], (i + j) % 2 ? 1.08 : .86)); }), 12);
    chain(p, tag + 'mandible' + s, [[s * .05, y - .06, -.38], [s * .055, y - .11, -.42], [s * .015, y - .13, -.43]], [.028, .020, .002], fur(0x20301c, id), 5);
    chain(p, tag + 'antenna' + s, [[s * .02, y + .05, -.42], [s * .05, y + .09, -.48]], [.007, .001], ink, 4);
    for (const [i, z, back] of [[0, -.10, -.10], [1, .03, .16]]) {
      const root = [s * .07, y + .16, z];
      if (wings === 'whole') wing(p, tag + 'wing' + s + i, root, [root[0] + s * .88, root[1] + .07 - i * .06, root[2] + back], [0, -.01, .19 + i * .05], [[0, .10], [.12, .34], [.5, .44], [.85, .50], [.97, .34], [1, .05], [.90, -.34], [.5, -.48], [.15, -.42 - i * .06], [.02, -.18]], wingPaint(id + 'w' + i, 0xd4e2d6, 0x3b4a38, [...veinFan(7, 9)], area([.80, .87, 0, .14], 0x3a2a22)), { glass: true, thick: .007 });
      else wing(p, tag + 'wing-stump' + s + i, root, [root[0] + s * .26, root[1] + .13 - i * .05, root[2] + back + .06], [0, -.02, .15], [[0, .12], [.4, .44], [.62, .26], [.8, .46], [.88, .12], [1, .02], [.78, -.16], [.86, -.38], [.5, -.30], [.1, -.40]], wingPaint(id + 'w' + i, 0xb9b894, 0x3b4a38, veinFan(5, 3)), { glass: true, thick: .009 });
    }
  }
  const lp = legPaint(id + 'l', 0x26321f);
  for (const s of sides) [[-.16, -.34, .30], [-.08, -.16, .34], [.0, .10, .36]].forEach(([z, zz, o], i) => leg(p, `${tag}leg${s}${i}`, s, [[.07, y - .10, z], [o * .70, y - .08, z + (zz - z) * .6], [o * .82, .16, zz], [o * .74, .05, zz - .05]], [.026, .022, .014, .008], lp, { spines: 4, spine: .05, color: 0x17151a, facets: 5 }));
  if (talons) for (const s of sides) [[-.34, .30], [-.16, .34], [.10, .36]].forEach(([zz, o], i) => { for (const f of [-1, 1]) chain(p, `${tag}talon${s}${i}${f}`, [[s * o * .74, .055, zz - .05], [s * (o * .74 + f * .03), .040, zz - .10], [s * (o * .74 + f * .015), .004, zz - .12]], [.014, .010, .001], flat(0xd6cfa2), 5); });
}

export const FLIES = {
  // Sickly and blotched, scraps of zombie flesh in its jaws, sores between the plates.
  skittering_plague: (p, id) => {
    const r = roach(p, id, { color: 0x6d5236, marks: [blotches(5, 3, [0x7f8a4a, 0x4a3a2c], [0, 1, 0, .8], .8)], legColor: 0x86683f, shield: 0x5e5a32 });
    pustules(p, 'wing-case', [[.35, 25, 1], [.5, -30, 1.2], [.7, 12, .9], [.62, -12, .7], [.82, 35, .8]], 0x9aa052, .034);
    pustules(p, 'shield', [[.5, 45, .9], [.6, -35, 1]], 0x9aa052, .030);
    limb(p, 'scrap-of-flesh', [[-.05, r.y - .12, -.50], [.02, r.y - .15, -.545], [.10, .055, -.55], [.14, .02, -.50]], [.022, .034, .028, .010], fur(0x8d4a48, id), 6);
    chain(p, 'cracked-shell', [[.06, r.y + .125, .02], [.10, r.y + .115, .12], [.05, r.y + .115, .22], [.09, r.y + .09, .34]], [.012, .014, .012, .004], flat(0xb9c05a), 5);
  },
  // No wings yet: short and rounded, dead-grey plates with pus lines.
  plague_nymph: (p, id) => {
    roach(p, id, { color: 0x7a6a4c, wings: false, long: .66, shield: 0x6b6a45, legColor: 0x9a8a66, marks: [stripes([.22, .5], 0xa6ad58, { u0: 0, r: .9 })] });
    pustules(p, 'segment', [[.45, 20, 1], [.6, -45, 1.1], [.72, 40, .8]], 0xa3a85a, .032); pustules(p, 'shield', [[.55, -20, 1]], 0xa3a85a, .036);
    limb(p, 'corpse-rag', [[.02, .09, -.49], [-.03, .06, -.54], [-.09, .02, -.52]], [.018, .026, .008], fur(0x7c4a4c, id), 6);
  },
  // Chaos: extra legs from the thorax, a tumour hump, a second head's worth of jaws.
  plague_vector: (p, id) => {
    const r = roach(p, id, { color: 0x553726, shield: 0x4a4028, legColor: 0x7a4c34, marks: [blotches(4, 3, [0x7c8444, 0x3a241a], [0, 1, 0, .8], .8)] });
    const extra = legPaint(id + 'x', 0x9a6a5a);
    [[-1, -.30, 60, .9], [1, -.20, 45, 1.1], [1, -.32, 80, .7], [-1, -.12, 38, 1.2], [-1, -.22, 85, .8]].forEach(([s, z, a, k], i) => { const c = [s * .16, r.y + .06, z]; leg(p, 'sprouting-leg' + i, s, [[.14, c[1], z], [.14 + .20 * k * Math.cos(a / 57), c[1] + .26 * k, z - .06], [.20 + .34 * k * Math.cos(a / 57), c[1] + .16 * k + .10, z - .24 * k], [.22 + .36 * k * Math.cos(a / 57), c[1] - .02, z - .34 * k]], [.036 * k, .028 * k, .018 * k, .004], extra, { spines: 3, spine: .05, color: 0x2a1a14 }); });
    for (const [i, [x, yy, z, q]] of [[-.06, .30, -.20, .10], [.09, .29, -.10, .085], [.0, .33, -.04, .075], [-.13, .26, -.02, .07], [.15, .25, -.24, .06]].entries()) blob(p, 'growth' + i, [q, q * .85, q], [x, yy, z], fur(i % 2 ? 0x8f5a4a : 0x7d8048, id + i), {}, 4, 9);
    pustules(p, 'growth', [[.3, 10, 1], [.7, -20, 1]], 0xb8b860, .035);
    for (const s of sides) limb(p, 'overgrown-jaw' + s, [[s * .06, r.y - .06, -.46], [s * .16, r.y - .07, -.56], [s * .10, r.y - .08, -.70], [s * .01, r.y - .08, -.72]], [.040, .038, .024, .002], fur(0x2a1712, id), 6);
    pustules(p, 'wing-case', [[.5, 30, 1], [.66, -25, 1.3], [.8, 15, .9]], 0x9aa052, .034);
  },
  giant_cockroach_nymph: (p, id) => { roach(p, id, { color: 0x9a5c34, wings: false, long: .62, shield: 0x7c4526, legColor: 0xb87a4a, marks: [area([.0, .22, 0, 1], 0xd9b07a, .8)] }); for (const s of sides) plate(p, 'wing-bud' + s, [[-.14, .06], [-.13, .22], [.02, .235], [.05, .12], [-.02, .05]], (z, x) => [s * x, .29 - Math.abs(x) * .22, z], .016, fur(0x7c4526, id)); },
  // The abdomen swollen past its wing cases, eggs showing between stretched plates, a purse of them behind.
  pregnant_giant_cockroach: (p, id) => {
    const r = roach(p, id, { color: 0x6e3f2a, swollen: 1, y: .23, legColor: 0x8a5638, marks: [area([.70, 1, 0, 1], 0xd8b48c)] });
    const z = r.rows.at(-1)[1], y = r.rows.at(-1)[0];
    wrap(p, 'egg-purse', [[0, y - .03, z - .06, .09, .08], [0, y - .04, z + .05, .115, .085], [0, y - .06, z + .20, .11, .080], [0, y - .07, z + .27, .06, .05]], picture(id + 'e', plain(0x7a4626, .1), (g) => { for (let k = 1; k < 9; k++) g.rect(k / 9, 0, .02, 1, 0x4a2816); }), 10);
    for (const s of sides) for (let i = 0; i < 5; i++) { const h = skinPoint(p, 'segment', .46 + i * .085, s * (82 + (i % 2) * 14)); if (h) bead(p, `egg${s}${i}`, h, .042, 0xe9dcb8, { sink: .3 }); }
  },

  fly_small: (p, id) => fly(p, id, { thorax: 0x6e746a, belly: 0xb3a35a, eye: 0xa8322a, spread: 1, headK: 1.18, bristles: 6, legR: .85 }),
  fly: (p, id) => fly(p, id, { thorax: 0x4e5a4a, belly: 0x6f8a4c, eye: 0x8c241f, bulk: 1.1, abdomen: 1.12, bristles: 12 }),
  // Cow-sized: a gut like a hull, bristles thick as stakes, ragged wings, legs like props.
  fly_mega: (p, id) => { fly(p, id, { thorax: 0x3c4a3c, belly: 0x5d8a4a, eye: 0x6d1c22, bulk: 1.30, abdomen: 1.62, plump: 1.2, bristles: 14, legR: 1.7, headK: 1.05, tatter: true, spread: .5, wingColor: 0xb9c2a4 }); warp(p, 'bristle', (q) => q); for (let i = 0; i < 9; i++) { const h = skinPoint(p, 'abdomen', .25 + (i % 5) * .15, -70 + (i * 61) % 140); if (h) chain(p, 'gut-spike' + i, [h.at.toArray(), h.at.clone().addScaledVector(h.n, .11).add(V(0, 0, .06)).toArray()], [.022, .001], ink, 5); } },
  // Maggot: a pale green cone, mouth hooks at the thin end, two breathing plates at the blunt one.
  fly_larva: (p, id) => {
    const at = grub(p, 'body', [[.04, .10, -.62], [-.03, .13, -.36], [.03, .17, -.05], [.0, .19, .25], [-.02, .19, .50]], 11, (t) => .055 + .145 * Math.sin(Math.min(1, t * 1.18) * Math.PI / 2) ** 1.2, picture(id, plain(0xc3cf9c, .07), area([0, 1, 0, .2], 0xdbe2ba, .7), area([0, 1, .8, 1], 0x98a86e, .6), rings(11, 0x8d9c62, .7), (g) => g.line([[.12, .5], [.5, .42], [.9, .5]], 1.4, 0x8a7a4c, .5)));
    for (const s of sides) { chain(p, 'mouth-hook' + s, [[s * .02 + .04, .10, -.60], [s * .035 + .04, .06, -.70], [s * .01 + .04, .02, -.70]], [.024, .016, .001], ink, 5); blob(p, 'spiracle' + s, [.034, .040, .012], [s * .052 - .02, .22, .502], flat(0x5d4424), {}, 3, 8); blob(p, 'spiracle-slit' + s, [.010, .026, .010], [s * .052 - .02, .22, .512], ink, {}, 2, 6); }
    for (let i = 2; i < 10; i++) { const q = at((i + .5) / 11); for (let k = -2; k <= 2; k++) chain(p, `creeping-welt${i}${k}`, [[q.at[0] + k * q.r * .24, q.at[1] - q.r * .80, q.at[2]], [q.at[0] + k * q.r * .26, q.at[1] - q.r * 1.04, q.at[2] + .02]], [.014, .002], flat(0x7a7a44), 4); }
  },

  mosquito_small: (p, id) => mosquito(p, id, { color: 0x6b5644, belly: 0x8a7358, spear: .8 }),
  mosquito_giant: (p, id) => mosquito(p, id, { color: 0x4a3a34, belly: 0x6e3a30, spear: 1.35, barbs: 2, legR: 1.35, full: .22, wingK: 1.08 }),
  mosquito_mega: (p, id) => { // the abdomen is a stretched tank of blood
    mosquito(p, id, { color: 0x3d2c2a, belly: 0x9c1f24, full: 1, legR: 2.1, spear: 1.55, barbs: 3, wingK: 1.35, band: 0xc9b7a2 });
    for (const s of sides) for (let i = 0; i < 3; i++) { const h = [0, .25, .5, .75, 1].map((t) => skinPoint(p, 'abdomen', .18 + t * .55, s * (35 + i * 32) + Math.sin(t * 5 + i) * 8)).filter(Boolean); if (h.length > 2) limb(p, `blood-vein${s}${i}`, h.map((q) => q.at.toArray()), h.map((_, k) => .013 - k * .002), flat(0x4d0d14), 4); }
  },
  // Hangs head down: hairy thorax, wriggling segments, breathing tube at the tail.
  mosquito_larva: (p, id) => {
    const c = 0x8a7452;
    blob(p, 'head', [.105, .080, .095], [0, .13, -.40], fur(shade(c, .72), id), {}, 4, 10);
    wrap(p, 'thorax', [[0, .15, -.33, .07, .06], [0, .17, -.25, .155, .13], [0, .19, -.14, .16, .135], [0, .20, -.05, .09, .08]], picture(id, plain(c, .1), spots(14, [.7, 1.1], shade(c, .55), [0, 1, 0, .6])), 10);
    const q = Array.from({ length: 8 }, (_, i) => [.05 * Math.sin(i * .9), .20 + i * .028, -.06 + i * .085]);
    for (let i = 1; i < 8; i++) wrap(p, 'segment' + i, [[...q[i - 1], .052 - i * .002, .048 - i * .002], [...q[i - 1].map((v, k) => (v + q[i][k]) / 2), .070 - i * .004, .064 - i * .004], [...q[i], .050 - i * .003, .046 - i * .003]], picture(id + i, plain(i % 2 ? c : shade(c, 1.14), .1), area([.8, 1, 0, 1], shade(c, .6))), 9);
    const e = q[7]; limb(p, 'breathing-tube', [e, [e[0], e[1] + .11, e[2] + .06], [e[0], e[1] + .20, e[2] + .09]], [.034, .032, .024], fur(shade(c, .6), id), 7);
    for (let i = 0; i < 4; i++) plate(p, 'gill-leaf' + i, [[0, -.02], [.06, -.03], [.13, 0], [.06, .03], [0, .02]], (a, b) => [e[0] + b + (i - 1.5) * .025, e[1] - a * .5 + .02, e[2] + a + .01], .008, fur(0xc9b58c, id));
    for (const s of sides) { facetEye(p, 'eye' + s, [s * .088, .14, -.42], .030, 0x1a171c); limb(p, 'mouth-brush' + s, [[s * .05, .10, -.475], [s * .075, .075, -.555], [s * .02, .06, -.58]], [.026, .034, .008], fur(0xc2a878, id), 6); for (let i = 0; i < 9; i++) { const z = i < 3 ? -.26 + i * .08 : q[i - 2][2], y = i < 3 ? .17 : q[i - 2][1], x = i < 3 ? .14 : q[i - 2][0] * s + .055; for (const f of [-1, 0, 1]) chain(p, `hair${s}${i}${f}`, [[s * x, y, z], [s * (x + (i < 3 ? .13 : .08)), y + f * .035 + .01, z + f * .02]], [.007, .001], flat(shade(c, .6)), 4); } }
  },

  moth_fly_small: (p, id) => mothFly(p, id, { color: 0x9a9690, marks: [spots(12, [.8, 1.2], 0x5a5652, [.2, 1, 0, 1])], fluff: 8 }),
  moth_fly: (p, id) => mothFly(p, id, { color: 0x6f6660, k: 1.18, fluff: 20, marks: [bars(3, 0xb9ae9f, { u0: .35, u1: .85, v1: 1, width: .05, ragged: 2 }), blotches(5, 3, 0x37302e, [.2, 1, 0, 1]), spots(9, [.8, 1.1], 0xe6dfd0, [.9, 1, 0, 1])] }),
  // A dark-headed red worm with a saddle plate on every segment and a tail tube.
  moth_fly_larva: (p, id) => {
    const at = grub(p, 'body', [[.10, .075, -.52], [-.05, .07, -.30], [-.08, .07, -.02], [.07, .07, .24], [.05, .09, .50]], 12, (t) => .072 * Math.min(1, .75 + t * 1.6, .55 + (1 - t) * 3), picture(id, plain(0xb0483c, .08), area([0, 1, .72, 1], 0xd98a70, .7), rings(12, 0x7c2c26, .7)), { facets: 10 });
    for (let i = 0; i < 12; i++) { const q = at((i + .5) / 12); blob(p, 'saddle' + i, [q.r * .68, q.r * .30, .017], [q.at[0], q.at[1] + q.r * .74, q.at[2]], fur(0x3c2220, id), {}, 3, 8); for (const s of sides) chain(p, `hair${s}${i}`, [[q.at[0] + s * q.r * .85, q.at[1] + .01, q.at[2]], [q.at[0] + s * q.r * 1.75, q.at[1] + .045, q.at[2] + .02]], [.006, .001], ink, 4); }
    blob(p, 'head', [.054, .048, .062], [.108, .080, -.56], fur(0x33201d, id), {}, 4, 9);
    for (const s of sides) chain(p, 'feeler' + s, [[.108 + s * .03, .10, -.60], [.108 + s * .055, .115, -.65]], [.008, .002], ink, 4);
    limb(p, 'tail-tube', [[.05, .10, .50], [.045, .135, .58], [.04, .17, .63]], [.034, .028, .018], fur(0x3c2220, id), 7);
  },

  // Squat hunter of the pond bottom, its folded lower lip flung out as a barbed spear.
  dragonfly_naiad: (p, id) => {
    const c = 0x7b7a5c, y = .17;
    wrap(p, 'thorax', [[0, y, -.28, .08, .07], [0, y + .015, -.20, .14, .10], [0, y + .02, -.06, .165, .12], [0, y + .015, .04, .15, .11]], picture(id + 't', plain(c, .1), blotches(8, 3, 0x4e4c38, [0, 1, 0, .7])), 11);
    tergites(p, 'abdomen', [[y + .01, .02, .15, .10], [y + .01, .11, .185, .115], [y + .005, .20, .205, .12], [y, .29, .205, .115], [y - .01, .38, .185, .105], [y - .02, .47, .145, .09], [y - .03, .55, .09, .065]], (i) => chitin(id + i, i % 2 ? c : shade(c, .85), spots(5, [.8, 1.2], 0x4a4834, [0, 1, 0, .6])), { flare: 1.08 });
    wrap(p, 'head', [[0, y - .01, -.42, .10, .055], [0, y + .005, -.36, .145, .075], [0, y + .01, -.28, .11, .07]], chitin(id + 'h', shade(c, .9)), 10);
    for (const s of sides) {
      facetEye(p, 'eye' + s, [s * .125, y + .040, -.365], [.048, .052, .056], 0x55704a);
      chain(p, 'mandible' + s, [[s * .07, y - .03, -.42], [s * .085, y - .04, -.49], [s * .02, y - .045, -.52]], [.028, .020, .002], fur(0x2d2a20, id), 5);
      antenna(p, 'antenna' + s, [[s * .05, y + .045, -.42], [s * .10, y + .08, -.50]], .010, shade(c, .7));
      plate(p, 'wing-pad' + s, [[-.04, .03], [-.03, .13], [.12, .16], [.24, .12], [.25, .07], [.10, .03]], (z, x) => [s * x, y + .155 - x * .25 - Math.max(0, z) * .06, z], .016, picture(id + 'w', plain(shade(c, 1.2)), (g) => { for (let k = 0; k < 4; k++) g.line([[0, .2 + k * .2], [1, .1 + k * .25]], .5, shade(c, .6)); }));
      for (let i = 2; i < 6; i++) chain(p, `side-thorn${s}${i}`, [[s * [0, 0, .20, .205, .19, .15][i], y - .01, .11 + (i - 1) * .09], [s * ([0, 0, .20, .205, .19, .15][i] + .045), y - .015, .16 + (i - 1) * .09]], [.018, .001], fur(shade(c, .6), id), 5);
      chain(p, 'tail-spike' + s, [[s * .05, y - .03, .57], [s * .075, y - .02, .74]], [.024, .001], fur(shade(c, .7), id), 5);
    }
    chain(p, 'tail-spike', [[0, y, .57], [0, y + .015, .71]], [.026, .001], fur(shade(c, .7), id), 5);
    limb(p, 'lip-arm', [[0, y - .075, -.30], [0, y - .115, -.40], [0, y - .085, -.55], [0, y - .06, -.70]], [.034, .030, .026, .030], fur(shade(c, 1.25), id), 7);
    chain(p, 'lip-spear', [[0, y - .062, -.68], [0, y - .055, -.78], [0, y - .04, -.98]], [.040, .034, .001], fur(0xd6cda6, id), 6);
    for (const s of sides) for (let i = 0; i < 3; i++) chain(p, `spear-barb${s}${i}`, [[s * .018, y - .053 + i * .003, -.90 + i * .065], [s * .060, y - .05, -.84 + i * .065]], [.014, .001], flat(0xd6cda6), 4);
    walk(p, [[[.08, y - .05, -.18], [.22, y + .06, -.26], [.32, .07, -.36], [.35, .006, -.44]], [[.10, y - .05, -.08], [.27, y + .07, -.05], [.40, .07, -.02], [.45, .006, .0]], [[.10, y - .05, .02], [.26, y + .08, .16], [.39, .07, .33], [.45, .006, .44]]], [.030, .025, .016, .006], legPaint(id + 'l', shade(c, 1.1), { bands: 5, band: 0x4e4c38 }));
  },
  dragonfly_giant: (p, id) => dragonfly(p, '', id, { green: 0x58b848, spine: [[0, .435, .11], [0, .425, .20], [0, .43, .34], [0, .44, .55], [0, .44, .76], [0, .43, .95], [0, .42, 1.06], [0, .415, 1.13]] }),
  // Two bodies grown together at head and tail in a heart, hauling a sac of wing, gut and eggs.
  dragonfly_mega: (p, id) => {
    const heart = (s) => [[0, .435, .11], [s * .10, .53, .20], [s * .28, .82, .24], [s * .34, 1.12, .26], [s * .24, 1.36, .28], [s * .04, 1.40, .30], [s * -.14, 1.24, .32], [s * -.24, 1.02, .34]];
    for (const s of sides) placed(p, () => dragonfly(p, s < 0 ? 'left-' : 'right-', id + s, { green: s < 0 ? 0x4fa342 : 0x7ba23c, spine: heart(s), wings: 'stumps', thickTail: 1.75 }), pose({ y: s * -13, at: [s * .27, 0, 0] }));
    blob(p, 'fused-thorax', [.26, .15, .19], [0, .44, -.02], fur(0x5f8c3c, id), {}, 5, 11);
    // The sac: a bulging membrane between and behind them, eggs crowding inside, wings pasted to it.
    blob(p, 'sac-core', [.30, .24, .36], [0, .30, .58], fur(0x9a8a52, id + 'c'), {}, 5, 11);
    blob(p, 'sac-membrane', [.42, .335, .50], [0, .335, .60], flat(0xd8dba6), { glass: true }, 6, 12);
    for (let i = 0; i < 22; i++) { const a = i * 2.4, t = -.85 + 1.7 * i / 21, k = Math.sqrt(1 - t * t); blob(p, 'sac-egg' + i, [.062, .062, .080], [Math.cos(a) * k * .33, Math.max(.07, .335 + Math.sin(a) * k * .26), .60 + t * .40], fur(i % 3 ? 0xe6e0a2 : 0xc9d884, id + i), {}, 4, 8); }
    for (const [i, [x, y, z, r]] of [[-.27, .545, .50, 30], [.25, .565, .70, -40], [.02, .60, .86, 10]].entries()) placed(p, () => plate(p, 'pasted-wing' + i, [[0, -.02], [.15, -.08], [.42, -.07], [.52, .0], [.42, .07], [.1, .06]], (a, b) => [a - .25, 0, b], .010, wingPaint(id + 'pw', 0xc9ccaa, 0x4a5538, veinFan(5, 6))), pose({ y: r, z: x * -110, x: 24, at: [x, y, z] }));
    for (const [i, [x, z]] of [[.16, 1.12], [-.10, 1.20], [.04, 1.32], [-.24, 1.02], [.26, 1.30]].entries()) blob(p, 'dropped-egg' + i, [.055, .050, .070], [x, .050, z], fur(0xe6e0a2, id + i), {}, 4, 8);
    for (const s of sides) for (let i = 0; i < 2; i++) limb(p, `sac-strand${s}${i}`, [[s * .20, .42, .06], [s * (.32 + i * .04), .44 - i * .14, .24], [s * .30, .40 - i * .12, .42]], [.05, .032, .055], fur(0xb8a868, id), 6);
  },

  // Hood of rose and black over the head, straw-edged wing cases ajar, lantern alight behind.
  firefly: (p, id) => {
    const y = .27;
    wrap(p, 'body', [[0, y, -.26, .08, .07], [0, y + .01, -.16, .125, .09], [0, y + .01, .08, .135, .10], [0, y - .005, .26, .125, .095]], chitin(id, 0x4a3326), 11);
    [[.27, .115], [.36, .105], [.45, .080]].forEach(([z, r], i) => wrap(p, 'lantern' + i, [[0, y - .012 - i * .012, z - .015, r * .85, r * .68], [0, y - .014 - i * .012, z + .03, r * 1.05, r * .85], [0, y - .018 - i * .012, z + .080, r * .82, r * .62]], picture(id + 'g' + i, plain(0xe9f26a, .06), area([0, .16, 0, 1], 0xb9c83c)), 11, { glow: true }));
    wrap(p, 'hood', [[0, y + .045, -.445, .06, .02], [0, y + .055, -.39, .130, .032], [0, y + .060, -.28, .175, .042], [0, y + .055, -.19, .165, .038], [0, y + .045, -.17, .10, .02]], picture(id + 'h', plain(0xe6c988, .06), (g) => { g.dot(.52, .02, g.h * .34, 0xd2604c); g.dot(.52, .02, g.h * .19, 0x1f191a); }), 13);
    blob(p, 'head', [.075, .055, .07], [0, y - .01, -.37], fur(0x2a2020, id), {}, 4, 9);
    for (const s of sides) {
      facetEye(p, 'eye' + s, [s * .060, y - .005, -.39], .036, 0x18151a);
      antenna(p, 'antenna' + s, [[s * .03, y + .01, -.43], [s * .11, y + .06, -.55], [s * .20, y + .05, -.67], [s * .28, y + .03, -.74]], .013, 0x3a2a24);
      wing(p, 'wing-case' + s, [s * .06, y + .115, -.17], [s * .27, y + .23, .38], [s * -.17, -.02, .05], [[0, .34], [.2, .48], [.7, .50], [.95, .30], [1, 0], [.95, -.28], [.6, -.48], [0, -.42]], picture(id + 'e', plain(0x33262a, .12), area([0, 1, 0, .12], 0xe0c070), area([0, 1, .90, 1], 0xe0c070), stripes([.4, .6], 0x5a4540, { u0: 0, r: .5 })), { thick: .018 });
      wing(p, 'flight-wing' + s, [s * .06, y + .10, -.06], [s * .58, y + .19, .22], [s * -.03, -.01, .24], [[0, .06], [.4, .42], [.85, .40], [1, 0], [.8, -.42], [.35, -.46], [.05, -.15]], wingPaint(id + 'w', 0xa09a90, 0x4a4038, veinFan(5, 3)), { glass: true });
    }
    walk(p, [[[.07, y - .06, -.18], [.18, y - .03, -.28], [.23, .09, -.34], [.26, .006, -.41]], [[.08, y - .06, -.05], [.23, y - .03, -.04], [.30, .09, .0], [.34, .006, .04]], [[.08, y - .06, .08], [.21, y - .02, .18], [.28, .09, .28], [.31, .006, .38]]], [.026, .021, .013, .005], legPaint(id + 'l', 0x4a3428));
  },
  // Armoured strip of plates like a trilobite, sickle jaws, two lamps under the tail.
  firefly_larva: (p, id) => {
    const y = .10, n = 11, seg = (i) => { const t = i / n, k = Math.sin(Math.PI * (.20 + t * .68)); return [y, -.50 + t * 1.02, .165 * k, .072 * k, .05]; };
    for (let i = 0; i < n; i++) {
      const [, z0, w0] = seg(i), [, z1, w1] = seg(i + 1);
      hull(p, 'plate' + i, [V(-w0 * .7, y + .02, z0), V(w0 * .7, y + .02, z0), V(-w1 * 1.18, y - .015, z1 + .025), V(w1 * 1.18, y - .015, z1 + .025), V(-w1 * .9, y - .03, z0 + .02), V(w1 * .9, y - .03, z0 + .02), V(0, y + .075, z0 + .02), V(0, y + .062, z1 + .01), V(-w1 * .7, y + .045, z1), V(w1 * .7, y + .045, z1)], i % 2 ? fur(0x4a3a30, id + i) : fur(0x5c4636, id + i));
      for (const s of sides) blob(p, `pink-corner${s}${i}`, [.022, .012, .020], [s * w1 * 1.02, y + .004, z1 + .010], flat(0xd98a6a), {}, 3, 7);
    }
    limb(p, 'belly', [[0, y - .03, -.46], [0, y - .035, 0], [0, y - .03, .50]], [.07, .085, .04], fur(0xc7a98a, id), 8);
    blob(p, 'head', [.045, .035, .06], [0, y - .005, -.54], fur(0x2b2020, id), {}, 4, 8);
    for (const s of sides) {
      chain(p, 'sickle-jaw' + s, [[s * .025, y - .01, -.58], [s * .060, y - .015, -.64], [s * .012, y - .02, -.69]], [.017, .012, .001], ink, 5);
      antenna(p, 'antenna' + s, [[s * .035, y + .01, -.57], [s * .08, y + .03, -.62]], .010, 0x6a4c3c);
      blob(p, 'lamp' + s, [.032, .024, .045], [s * .055, y - .040, .44], flat(0xe6f25a), { glow: true }, 4, 8);
      blob(p, 'lamp-top' + s, [.020, .012, .030], [s * .050, y + .045, .43], flat(0xe6f25a), { glow: true }, 3, 7);
      for (let i = 0; i < 3; i++) leg(p, `leg${s}${i}`, s, [[.06, y - .04, -.36 + i * .13], [.15, y + .005, -.38 + i * .14], [.19, .035, -.39 + i * .15], [.205, .004, -.38 + i * .16]], [.018, .015, .010, .003], legPaint(id + 'l', 0x6a4c3c), { facets: 5 });
    }
    blob(p, 'holdfast', [.030, .030, .035], [0, y - .05, .55], fur(0xe0cdb4, id), {}, 3, 7);
  },
};
