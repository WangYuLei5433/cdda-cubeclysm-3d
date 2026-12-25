// Ants, wasps, bees and dermatiks: grubs, pupae, queens and super soldiers, and their fungal hosts.
import { V, area, bead, blob, blotches, bounds, chain, flat, fur, gash, ink, limb, moldPatch, mushroom, parts, picture, plain, plate, pose, rings, shade, sides, skinPoint, spots, tendril, warp, wrap } from './monsters-fauna-kit.js';
import { chitin, facetEye, grub, legPaint, tergites, veinFan, walk, wing, wingPaint } from './monsters-fauna-bug-kit.js';
import { arthropod } from './fauna-arthropods.js';

const WING = [[0, .06], [.25, .26], [.65, .46], [.92, .42], [1, .12], [.94, -.18], [.60, -.42], [.25, -.36], [.03, -.12]];
/** A wasp or ant body with its proportions free. */
function hymen(p, id, { color, accent = color, y = .52, head = [.17, .16, .13], thorax = [.19, .19], waist = .05, gaster = [.22, .21, .70, .10], jaw = {}, legs = {}, wings, hair = 0, hairLen = .062, hairColor = shade(color, 1.4), eye = 0x2b2226, eyeR = .05, headDrop = .02, stinger = 0, bandsOf, neckGap = 0, feel = 1 }) {
  const [hw, hh, hl] = head, [tw, th] = thorax, [gw, gh, gl, droop] = gaster;
  wrap(p, 'thorax', [[0, y - .01, -.38, tw * .45, th * .50], [0, y + .03, -.28, tw * .95, th * .92], [0, y + .035, -.14, tw, th], [0, y + .01, .02, tw * .78, th * .74], [0, y - .02, .11, tw * .38, th * .40]], chitin(id + 't', color), 12);
  limb(p, 'waist', [[0, y - .02, .06], [0, y + .015, .15], [0, y - .01, .24]], [waist, waist * 1.35, waist], fur(shade(color, .75), id + 'w'), 8);
  const rows = [[y - .01, .19, gw * .30, gh * .32]]; for (let i = 1; i <= 6; i++) { const t = i / 6, k = Math.sin(Math.PI * Math.min(1, t * .80 + .16)); rows.push([y + .01 - droop * t * t, .19 + gl * t, gw * k * (t === 1 ? .45 : 1), gh * k * (t === 1 ? .45 : 1)]); }
  tergites(p, 'gaster', rows, (i) => (bandsOf ? bandsOf(i) : chitin(id + 'g' + i, color, area([.62, 1, 0, .72], accent))), { lap: .2, flare: 1.05 });
  const hz = -.40 - hl * .7 - neckGap, hy = y - headDrop;
  wrap(p, 'head', [[0, hy - hh * .25, hz - hl, hw * .45, hh * .45], [0, hy, hz - hl * .55, hw * .92, hh * .88], [0, hy + hh * .1, hz + hl * .15, hw, hh], [0, hy, hz + hl * .75, hw * .60, hh * .58]], chitin(id + 'h', shade(color, .95)), 12);
  const { len = .22, r = .045, teeth = 2, out = 1, color: jc = shade(color, .5) } = jaw;
  for (const s of sides) {
    facetEye(p, 'eye' + s, [s * hw * .90, hy + hh * .28, hz - hl * .15], [eyeR * .65, eyeR, eyeR * .8], eye);
    limb(p, 'antenna' + s, [[s * hw * .35, hy + hh * .5, hz - hl * .7], [s * (hw * .7 + .10), hy + hh * .8 + .16 * feel, hz - hl - .10], [s * (hw * .8 + .15), hy + hh * .4 + .10 * feel, hz - hl - .30 * feel], [s * (hw * .7 + .14), hy + hh * .1, hz - hl - .42 * feel]], [.020, .017, .015, .008], picture(id + 'an', plain(shade(color, .8)), rings(12, shade(color, .5))), 5);
    const a = [s * hw * .55, hy - hh * .45, hz - hl * .75], b = [s * (hw * .75 + len * .42 * out), hy - hh * .52, hz - hl - len * .42], c = [s * hw * .55, hy - hh * .58, hz - hl - len * .92], d = [s * .008, hy - hh * .62, hz - hl - len];
    limb(p, 'mandible' + s, [a, b, c, d], [r, r * 1.15, r * .8, .003], picture(id + 'm', plain(jc, .12), area([.7, 1, 0, 1], shade(jc, .55))), 8);
    for (let i = 0; i < teeth; i++) { const t = .15 + i * .75 / teeth, q = b.map((v, k) => v + (c[k] - v) * t); chain(p, `jaw-tooth${s}${i}`, [q, [q[0] - s * (r * .9 + len * .16), q[1], q[2] - len * .06]], [r * .42, .001], fur(shade(jc, .6), id), 5); }
  }
  const lr = legs.r ?? .034, sp = legs.span ?? .44, kn = legs.knee ?? .14;
  walk(p, [[[tw * .6, y - th * .5, -.30], [sp * .55, y + kn, -.44], [sp * .85, y * .42, -.58], [sp, .012, -.68]], [[tw * .7, y - th * .55, -.17], [sp * .65, y + kn * 1.1, -.15], [sp * .97, y * .42, -.13], [sp * 1.12, .012, -.10]], [[tw * .6, y - th * .5, -.03], [sp * .58, y + kn * 1.1, .15], [sp * .90, y * .42, .36], [sp * 1.05, .012, .52]]], [lr * 1.15, lr, lr * .65, lr * .3], legPaint(id + 'l', legs.color ?? shade(color, .95)), { claw: lr, spines: legs.spines ?? 0, spine: .05, color: hairColor });
  if (wings) wings.forEach((w, k) => { for (const s of sides) { const root = [s * tw * .55, y + th * (.85 - k * .12), -.24 + k * .12]; wing(p, `wing${s}${k}`, root, [root[0] + s * w.span[0], root[1] + w.span[1], root[2] + w.span[2]], w.chord.map((v, j) => (j ? v : s * v)), w.shape ?? WING, w.paint, { glass: w.glass ?? true, thick: .010, droop: w.droop ?? .04 }); } });
  const e = rows.at(-1); if (stinger) chain(p, 'stinger', [[0, e[0], e[1]], [0, e[0] - .03, e[1] + stinger * .5], [0, e[0] - .10, e[1] + stinger]], [gw * .24, gw * .12, .002], ink, 7);
  for (let i = 0; i < hair; i++) { const part = ['thorax', 'gaster', 'head', 'gaster'][i % 4], h = skinPoint(p, part, .12 + (i * .618) % .78, -95 + (i * 53) % 190); if (h) chain(p, 'hair' + i, [h.at.clone().addScaledVector(h.n, -.01).toArray(), h.at.clone().addScaledVector(h.n, hairLen * (1 + (i % 3) * .3)).add(V(0, 0, .03)).toArray()], [.013, .001], flat(hairColor), 4); }
  return { hy, hz, hl, hw, end: e };
}

// --- mold ---------------------------------------------------------------------------------------------
/** Winds a cord round the axis a→b. */
export function coil(p, name, a, b, r, turns, thick, color) {
  const A = V(...a), d = V(...b).sub(A), n = d.clone().normalize(), u = Math.abs(n.y) < .9 ? V(0, 1, 0).cross(n).normalize() : V(1, 0, 0), v = n.clone().cross(u), k = Math.ceil(turns * 6), pts = [];
  for (let i = 0; i <= k; i++) { const t = i / k, w = t * turns * 6.283; pts.push([...A.clone().addScaledVector(d, t).addScaledVector(u, Math.cos(w) * r).addScaledVector(v, Math.sin(w) * r).toArray()]); }
  limb(p, name, pts, pts.map((_, i) => (i === 0 || i === k ? thick * .35 : thick)), fur(color, name), 4);
}
/** Lumps, caps and tendrils spread over a part. kinds: string of m(ushroom) l(ump) t(endril). */
export function overgrow(p, test, n, { from = .1, to = .9, arc = 80, kinds = 'mlt', size = .10, seed = 0, caps = [0xa79f93, 0x8b8480, 0xc2bcae], mold = 0xa6a99b } = {}) {
  for (let i = 0; i < n; i++) {
    const h = skinPoint(p, test, from + ((i * .618 + seed * .27) % 1) * (to - from), -arc + ((i * 47 + seed * 31) % 100) / 100 * arc * 2), name = `growth${seed}-${i}`, k = kinds[i % kinds.length], z = size * (.75 + (i % 4) * .17);
    if (!h) continue;
    if (k === 'm') mushroom(p, name, h, z * 1.5, { cap: caps[i % caps.length], wide: 1.1, spots: 0xe4e0d2 }); else if (k === 'l') moldPatch(p, name, h, z * .85, i % 2 ? mold : shade(mold, .84), .6); else tendril(p, name, h, z * 2.2, z * .20, shade(mold, 1.12), [Math.sin(i * 2) * .6, .7, Math.cos(i * 2) * .6]);
  }
}
/** Dulls what is drawn so far to a sick grey with mold stains: repaints parts by name. */
export const sicken = (p, test, color, mark) => { for (const b of parts(p, test)) b.paint = picture(b.name, plain(color, .16), blotches(2, 2, mark, [0, 1, 0, 1], .9)); };
export const spores = (p, points, color = 0xb9bda8, more = {}) => { p.faunaFx = { kind: 'puff', points, color, size: .050, n: 4, rise: .30, ...more }; };
/** Cuts the named closed parts along x = 0; each half rolls outward about the belly line. */
function cleave(p, test, degrees, y0, gap = .012) {
  for (const b of parts(p, test)) for (const s of sides) {
    const map = new Map(), faces = b.faces.map((f) => { const g = { ...f, p: f.p.map((q) => { const x = s * Math.max(0, s * q.x), a = -s * degrees * Math.PI / 180, h = q.y - y0; return V(x * Math.cos(a) - h * Math.sin(a) + s * gap, y0 + x * Math.sin(a) + h * Math.cos(a), q.z); }) }; map.set(f, g); return g; });
    for (const g of faces) if (g.of) g.of = map.get(g.of) ?? g.of;
    p.blocks.push({ ...b, name: b.name + '-half' + s, faces });
  }
  const gone = new Set(parts(p, (n) => (typeof test === 'function' ? test(n) : test.test(n)) && !/-half/.test(n))); p.blocks.splice(0, p.blocks.length, ...p.blocks.filter((b) => !gone.has(b)));
}
const jacket = { color: 0x2a262b, accent: 0xe6b63a };
/** Hexagonal paper cell, its mouth towards `dir`; axis from back to mouth. */
function cell(p, id, back, mouth, r, color = 0xb7a688) {
  const A = V(...back), B = V(...mouth), d = B.clone().sub(A).normalize(), u = Math.abs(d.y) < .9 ? V(0, 1, 0).cross(d).normalize() : V(1, 0, 0), v = d.clone().cross(u);
  const at = (k, t, q) => A.clone().lerp(B, t).addScaledVector(u, Math.cos(k * Math.PI / 3) * q).addScaledVector(v, Math.sin(k * Math.PI / 3) * q);
  for (let k = 0; k < 6; k++) { const L = [at(k, 0, r), at(k + 1, 0, r), at(k, 1, r), at(k + 1, 1, r)], o = L[0].clone().add(L[1]).multiplyScalar(.5).sub(A).normalize(), rag = 1 + ((k * 7) % 3 - 1) * .07; plate(p, 'paper-wall' + k, [[0, 0], [1, 0], [1, rag], [.66, rag - .06], [.34, rag + .05], [0, 1 + (((k + 5) * 7) % 3 - 1) * .03]], (a, b) => L[0].clone().lerp(L[1], a).add(L[2].clone().sub(L[0]).multiplyScalar(b)).addScaledVector(o, 0).toArray(), .030, picture(id + 'pw' + k, plain(color, .10), (g) => { for (let j = 0; j < 7; j++) g.rect(0, j / 7, 1, .035, shade(color, j % 2 ? .78 : 1.15)); })); }
  wrap(p, 'cell-floor', [[...A.toArray(), r * .4, r * .4], [...A.clone().addScaledVector(d, .02).toArray(), r * .98, r * .98], [...A.clone().addScaledVector(d, .05).toArray(), r * .98, r * .98]], fur(shade(color, .82), id + 'cf'), 6);
}
const dermatikSkin = { color: 0xd3a79c, accent: 0xb96f70 };
const raw = (id, c = 0xd6aa9e) => (i) => chitin(id + 'g' + i, i % 2 ? c : shade(c, .90), spots(3, [.8, 1.6], 0xb25a5c, [0, 1, 0, .7]));
/** The ovipositor: jointed sheath, needle. */
const ovipositor = (p, id, e, L, c) => { limb(p, 'ovipositor', [[0, e[0], e[1] - .02], [0, e[0] - .02, e[1] + L * .30], [0, e[0] - .09, e[1] + L * .65], [0, e[0] - .20, e[1] + L]], [.050, .036, .022, .002], picture(id + 'ov', plain(c), rings(7, shade(c, .6)), area([.6, 1, 0, 1], 0x3c2228)), 7); };

export const HIVE = {
  // Hanging head down out of its cell, a bead of sweet juice at its mouth.
  wasp_larva: (p, id) => {
    const c = 0xe9e4d6; cell(p, id, [0, 1.02, .02], [0, .58, .02], .27);
    plate(p, 'comb-wall', [[-.42, 0], [.40, 0], [.46, .5], [.38, 1.08], [-.34, 1.10], [-.45, .6]], (x, y) => [x, y, .30], .05, picture(id + 'cw', plain(0xa8977a, .1), (g) => { for (let i = 0; i < 5; i++) for (let j = 0; j < 6; j++) { const u = (i + (j % 2) * .5 + .4) / 5, v = (j + .5) / 6; for (let k = 0; k < 6; k++) g.line([[u + Math.cos(k * 1.047) * .085, v + Math.sin(k * 1.047) * .075], [u + Math.cos(k * 1.047 + 1.047) * .085, v + Math.sin(k * 1.047 + 1.047) * .075]], .4, 0x6d5c44); } }));
    for (const s of sides) limb(p, 'comb-bracket' + s, [[s * .20, 1.0, .06], [s * .24, 1.02, .30]], [.045, .055], fur(0xa8977a, id), 6);
    grub(p, 'body', [[0, .94, .02], [0, .72, .02], [0, .50, -.02], [0, .30, -.10], [0, .20, -.24]], 9, (t) => .115 + .095 * Math.sin(Math.PI * Math.min(1, t * .95 + .05)), picture(id, plain(c, .05), rings(9, 0xbdb29a, .8, 1.2), area([0, 1, .75, 1], 0xf4f0e4)), { facets: 12, flat: 1 });
    limb(p, 'neck', [[0, .23, -.20], [0, .185, -.31]], [.098, .090], fur(c, id), 10); blob(p, 'head', [.105, .098, .085], [0, .185, -.31], fur(0xd9c39a, id + 'h'), {}, 5, 10);
    for (const s of sides) chain(p, 'vestigial-jaw' + s, [[s * .045, .15, -.375], [s * .05, .125, -.415], [s * .008, .115, -.425]], [.026, .018, .003], fur(0x8a5a34, id), 5);
    blob(p, 'sweet-drop', [.028, .036, .028], [0, .088, -.40], flat(0xe6c85a), { glass: true }, 4, 8);
    p.faunaFx = { kind: 'drip', points: [[0, .06, -.40]], color: 0xe6c85a, size: .016, drop: .05, n: 2 };
  },
  // Pale adult, limbs strapped along its belly, wings still sleeves, a skin over all, tail in the cell.
  wasp_pupa: (p, id) => {
    const c = 0xe3dac6, y = .34; cell(p, id, [0, .31, .86], [0, .31, .26], .31);
    wrap(p, 'thorax', [[0, y, -.36, .10, .10], [0, y + .02, -.26, .19, .18], [0, y + .02, -.08, .19, .18], [0, y, .06, .10, .10]], picture(id + 't', plain(c, .06), area([0, 1, 0, .10], 0xc9bda0)), 12);
    tergites(p, 'gaster', [[y, .04, .08, .08], [y, .14, .18, .17], [y - .01, .28, .215, .20], [y - .02, .44, .20, .19], [y - .04, .60, .13, .13], [y - .05, .74, .05, .05]], (i) => picture(id + 'g' + i, plain(c, .05), area([.6, 1, 0, .7], 0xcfbf8e)), {});
    wrap(p, 'head', [[0, y - .10, -.62, .08, .07], [0, y - .04, -.58, .16, .13], [0, y, -.46, .175, .155], [0, y, -.37, .10, .10]], picture(id + 'h', plain(c, .06)), 12);
    for (const s of sides) {
      facetEye(p, 'eye' + s, [s * .155, y + .02, -.49], [.040, .075, .060], 0xa86a5a); limb(p, 'folded-antenna' + s, [[s * .06, y + .05, -.61], [s * .13, y - .10, -.58], [s * .14, y - .17, -.34], [s * .11, y - .19, -.10]], [.020, .019, .016, .010], fur(shade(c, .86), id), 5);
      for (let i = 0; i < 3; i++) limb(p, `strapped-leg${s}${i}`, [[s * (.13 - i * .01), y - .08, -.26 + i * .10], [s * (.21 - i * .03), y - .10, -.38 + i * .12], [s * (.13 - i * .035), y - .19, -.30 + i * .10], [s * (.085 - i * .025), y - .215, .06 + i * .10]], [.036, .036, .028, .012], fur(shade(c, .90), id + i), 6);
      plate(p, 'wing-sleeve' + s, [[-.20, .04], [-.14, .13], [.10, .11], [.26, .02], [.14, -.05], [-.10, -.03]], (z, v) => [s * (.205 - Math.abs(z) * .10), y - .02 + v, z + .02], .035, picture(id + 'w', plain(shade(c, .94)), (g) => { for (let k = 1; k < 5; k++) g.rect(0, k / 5, 1, .03, shade(c, .75)); }));
      chain(p, 'mandible' + s, [[s * .06, y - .12, -.62], [s * .06, y - .16, -.67], [s * .01, y - .17, -.68]], [.030, .024, .004], fur(0xb98a5a, id), 5);
    }
    wrap(p, 'membrane', [[0, y - .06, -.71, .05, .05], [0, y - .03, -.62, .21, .19], [0, y, -.42, .27, .235, .25], [0, y, -.10, .285, .235, .26], [0, y - .01, .24, .25, .23]], picture(id + 'm', plain(0xf0eee6, .03)), 12, { glass: true });
  },
  // Towering queen: long high legs, egg-stretched belly, the threads of unused wings.
  wasp_mega: (p, id) => {
    const q = hymen(p, id, { ...jacket, y: .92, head: [.19, .20, .14], thorax: [.23, .24], gaster: [.32, .31, 1.00, .18], waist: .06, jaw: { len: .20, r: .050, teeth: 3, color: 0xc98a2e }, legs: { r: .045, span: .56, knee: .20, color: 0xd09a34, spines: 3 }, hair: 22, hairColor: 0xd9b45a, eyeR: .095, eye: 0x1e1a20, stinger: .30,
      bandsOf: (i) => picture(id + 'g' + i, plain(0x2a262b, .1), area([.38, 1, 0, 1], i % 2 ? 0xe6b63a : 0xd9a430), (g) => { g.dot(.52, .28, g.h * .055, 0x2a262b); g.dot(.42, .02, g.h * .10, 0x2a262b); }, area([0, .12, 0, 1], 0xf0e4c4, .85)),
      wings: [{ span: [.24, .06, .72], chord: [.20, -.10, .02], paint: wingPaint(id + 'w', 0xc9a86a, 0x6d4a24, veinFan(5, 3)), shape: [[0, .1], [.3, .4], [.62, .46], [.74, .22], [.86, .40], [1, .1], [.82, -.08], [.92, -.24], [.55, -.44], [.2, -.3]], droop: .16 }] });
    for (let i = 0; i < 3; i++) chain(p, 'crown-spot' + i, [[(i - 1) * .055, q.hy + .19, q.hz - .02], [(i - 1) * .06, q.hy + .215, q.hz - .05]], [.026, .016], fur(0xe6b63a, id), 6);
  },

  // Broader and wingless: torn stumps on the back and at the tail, soft nursing feelers.
  dermatik_midwife: (p, id) => {
    const c = 0x4a4038, q = hymen(p, id, { color: c, accent: 0xa3444a, y: .50, head: [.175, .165, .13], thorax: [.235, .22], gaster: [.29, .27, .66, .16], jaw: { len: .16, r: .040, teeth: 2 }, legs: { r: .042, span: .48 }, hair: 10, eyeR: .085, eye: 0x7a3238, bandsOf: (i) => chitin(id + i, i % 2 ? 0xa3444a : c, spots(3, [.8, 1.4], 0x2a2220, [0, 1, 0, .8])) });
    for (const s of sides) for (const k of [0, 1]) { const b = V(s * .13, .69 - k * .02, -.22 + k * .12), n = V(s * .8, .8, .1).normalize(); limb(p, `wing-stump${s}${k}`, [b.toArray(), b.clone().addScaledVector(n, .075).toArray()], [.040, .034], fur(shade(c, .8), id), 7); for (let j = 0; j < 3; j++) chain(p, `chewed-edge${s}${k}${j}`, [b.clone().addScaledVector(n, .06).add(V(0, 0, (j - 1) * .024)).toArray(), b.clone().addScaledVector(n, .105 + (j % 2) * .035).add(V(0, 0, (j - 1) * .038)).toArray()], [.016, .001], fur(0xc9a49a, id), 4); }
    const e = q.end; limb(p, 'ovipositor-stump', [[0, e[0], e[1] - .02], [0, e[0] - .02, e[1] + .07]], [.070, .058], fur(shade(c, .8), id), 8); bead(p, 'scarred-end', { at: V(0, e[0] - .02, e[1] + .07), n: V(0, -.1, 1).normalize() }, .050, 0xa86064, { sink: .45 });
    for (const s of sides) for (let i = 0; i < 2; i++) limb(p, `nursing-palp${s}${i}`, [[s * (.03 + i * .03), .36, -.60], [s * (.05 + i * .05), .29, -.68], [s * (.03 + i * .06), .23, -.72]], [.018, .014, .006], fur(0xb98a80, id), 5);
  },
  // Raw pink, wings crumpled in a tearing skin, stub ovipositor.
  dermatik_juvenile_flightless: (p, id) => {
    const q = hymen(p, id, { ...dermatikSkin, y: .42, head: [.165, .155, .125], thorax: [.18, .18], gaster: [.19, .18, .58, .12], jaw: { len: .10, r: .028, teeth: 1, color: 0x8a4a48 }, legs: { r: .030, span: .42, knee: .10 }, eyeR: .080, eye: 0x9a5a60, bandsOf: raw(id) });
    ovipositor(p, id, q.end, .16, 0xd9b0a4);
    for (const s of sides) { wrap(p, 'bound-wing' + s, [[s * .10, .58, -.26, .03, .03], [s * .20, .67, -.10, .075, .050], [s * .24, .66, .12, .085, .045], [s * .24, .58, .34, .050, .030], [s * .22, .52, .46, .008, .008]], picture(id + 'bw', plain(0xe6d2c4, .06), (g) => { for (let k = 0; k < 6; k++) g.line([[0, g.r()], [.5, g.r()], [1, g.r()]], .4, 0xb98a80); }), 8, { glass: true }); limb(p, 'crumpled-wing' + s, [[s * .12, .60, -.22], [s * .21, .67, -.04], [s * .23, .63, .14], [s * .25, .60, .30]], [.022, .042, .030, .008], fur(0xc9a090, id), 5); for (let j = 0; j < 4; j++) limb(p, `membrane-strand${s}${j}`, [[s * (.20 + j * .02), .66 - j * .03, .00 + j * .13], [s * (.17 + j * .02), .54 - j * .02, .08 + j * .13], [s * .12, .48 - j * .015, .10 + j * .13]], [.013, .009, .006], flat(0xeadbd0), 4, { glass: true }); }
  },
  // Same brood a day later: long pale wings half raised, needle as long as her body.
  dermatik_juvenile: (p, id) => {
    const q = hymen(p, id, { color: 0xc98f86, accent: 0xa3585c, y: .56, head: [.165, .155, .125], thorax: [.19, .185], gaster: [.18, .175, .66, .14], jaw: { len: .13, r: .030, teeth: 2, color: 0x6d3438 }, legs: { r: .030, span: .46, knee: .13, color: 0xb8786f }, eyeR: .085, eye: 0x8a4248, bandsOf: raw(id, 0xc98f86),
      wings: [{ span: [.62, .36, .34], chord: [-.05, -.02, .26], paint: wingPaint(id + 'w', 0xe6dcd4, 0xa3686a, veinFan(6, 4)), droop: .12 }, { span: [.46, .18, .44], chord: [-.08, -.02, .22], paint: wingPaint(id + 'w2', 0xe6dcd4, 0xa3686a, veinFan(5, 3)), droop: .10 }] });
    ovipositor(p, id, q.end, .56, 0xb8787a);
  },

  // Blind yellow grub dripping at both ends, its thin skin eaten in pits.
  ant_acid_larva: (p, id) => {
    const c = 0xe0c04a, at = grub(p, 'body', [[.04, .28, -.50], [.0, .20, -.30], [-.03, .19, .0], [.02, .20, .30], [.06, .26, .52]], 10, (t) => .115 + .085 * Math.sin(Math.PI * Math.min(1, t * .9 + .05)), picture(id, plain(c, .08), rings(10, 0x9a7a24, .8, 1.3), blotches(8, 2, 0x8a7a2a, [.1, .95, 0, .8], .8), area([0, 1, .78, 1], 0xf0dc8a)), { facets: 12 });
    limb(p, 'neck', [[.04, .285, -.42], [.045, .30, -.57]], [.095, .085], fur(c, id), 9); blob(p, 'head', [.100, .090, .085], [.045, .30, -.58], fur(0xb98a34, id), {}, 4, 9);
    for (const s of sides) chain(p, 'soft-jaw' + s, [[.045 + s * .045, .26, -.64], [.045 + s * .06, .24, -.70], [.045 + s * .01, .23, -.72]], [.024, .018, .002], fur(0x6d4a20, id), 5);
    for (let i = 0; i < 5; i++) { const h = skinPoint(p, 'body', .18 + i * .16, -46 + (i * 57) % 100); if (h) gash(p, 'acid-pit' + i, h, .034, { long: 1, raw: 0x8a6a24, inside: 0x4a3a18 }); }
    const e = at(1).at; limb(p, 'mouth-ooze', [[.045, .235, -.66], [.04, .14, -.70], [.05, .03, -.70]], [.022, .012, .020], flat(0xb9d44a), 6, { glass: true }); limb(p, 'tail-ooze', [[e[0], e[1] - .02, e[2] + .05], [e[0] + .01, .12, e[2] + .09], [e[0], .02, e[2] + .09]], [.030, .015, .022], flat(0xb9d44a), 6, { glass: true });
    for (const [i, [x, z, r]] of [[.05, -.72, .12], [e[0], e[2] + .11, .14]].entries()) wrap(p, 'acid-pool' + i, [[x, .006, z - r, r * .3, .006], [x, .008, z, r, .010], [x, .006, z + r * .9, r * .4, .006]], flat(0xa6c43e), 8, { glass: true });
    p.faunaFx = { kind: 'drip', points: [[.045, .22, -.68], [e[0], e[1] - .04, e[2] + .08]], color: 0xb9d44a, size: .020, drop: .20, n: 2 };
  },
  // A glistening white sausage with a ring of working mouthparts.
  ant_larva: (p, id) => {
    const c = 0xf1ede2; grub(p, 'body', [[.0, .33, -.40], [.0, .24, -.28], [.0, .20, -.02], [.02, .19, .24], [.03, .19, .44], [.02, .22, .56]], 8, (t) => .120 + .110 * Math.sin(Math.PI * Math.min(1, t * .85 + .12)), picture(id, plain(c, .04), rings(8, 0xc9bfac, .8, 1.4), (g) => { for (let k = 0; k < 9; k++) g.dot(g.r(), .15 + g.r() * .3, 1.2, 0xffffff); g.line([[.05, .06], [.95, .05]], .9, 0xd9c4b8); }), { crease: .90, facets: 14 });
    limb(p, 'neck', [[0, .30, -.32], [0, .355, -.47]], [.110, .085], fur(c, id), 10); blob(p, 'mouth-disc', [.095, .090, .055], [0, .355, -.47], fur(0xdcae98, id), {}, 4, 10); blob(p, 'gullet', [.045, .045, .022], [0, .355, -.522], fur(0x5a2a28, id), {}, 3, 8);
    for (let i = 0; i < 6; i++) { const a = i * 1.047 + .5, w = i % 2 ? 1.25 : .8; limb(p, 'mouthpart' + i, [[Math.cos(a) * .060, .355 + Math.sin(a) * .058, -.505], [Math.cos(a) * .085 * w, .355 + Math.sin(a) * .085 * w, -.570], [Math.cos(a + .5) * .035, .355 + Math.sin(a + .5) * .035, -.605]], [.020, .016, .002], fur(0xa8623e, id), 5); }
    for (let i = 0; i < 10; i++) { const h = skinPoint(p, 'body', .2 + i * .075, (i % 2 ? 1 : -1) * (35 + (i * 13) % 40)); if (h) chain(p, 'fine-hair' + i, [h.at.toArray(), h.at.clone().addScaledVector(h.n, .045).toArray()], [.007, .001], flat(0xd9cfb8), 4); }
  },
  ant_soldier_mega: (p, id) => hymen(p, id, { color: 0x9c3324, accent: 0x7d271d, y: .56, head: [.34, .30, .25], headDrop: .0, thorax: [.25, .25], waist: .085, gaster: [.27, .26, .62, .08], jaw: { len: .52, r: .098, teeth: 4, out: .8, color: 0x6d2018 }, legs: { r: .068, span: .62, knee: .16, spines: 4 }, hair: 60, hairLen: .10, hairColor: 0xe0925a, eyeR: .055, feel: 1.15 }),
  // Woolly: shaggy tufts, a crested brow, jaws running with acid.
  ant_acid_soldier_mega: (p, id) => {
    const c = 0x6b4a2e, q = hymen(p, id, { color: c, accent: 0x523722, y: .56, head: [.31, .28, .26], headDrop: .03, thorax: [.27, .27], waist: .085, gaster: [.31, .29, .60, .04], jaw: { len: .40, r: .110, teeth: 3, out: 1.15, color: 0x4a3320 }, legs: { r: .070, span: .60, knee: .17 }, hair: 10, hairColor: 0xa8855a, eyeR: .050 });
    for (let i = 0; i < 42; i++) { const part = ['thorax', 'gaster', 'gaster'][i % 3], h = skinPoint(p, part, .10 + (i * .618) % .80, -105 + (i * 53) % 210); if (h) { const o = h.at.clone().addScaledVector(h.n, .045).add(V(0, -.035, .055)); chain(p, 'wool' + i, [h.at.clone().addScaledVector(h.n, -.015).toArray(), h.at.clone().addScaledVector(h.n, .040).add(V(0, 0, .015)).toArray(), o.toArray()], [.046, .034, .003], fur(i % 2 ? 0x8c6844 : 0x7a5838, id + i), 5); } }
    for (const s of sides) limb(p, 'brow-horn' + s, [[s * .14, q.hy + .24, q.hz], [s * .20, q.hy + .40, q.hz + .03], [s * .21, q.hy + .50, q.hz + .16]], [.070, .048, .004], fur(shade(c, .7), id), 7);
    const zj = q.hz - q.hl - .34, yj = q.hy - .17; for (const s of sides) { limb(p, 'acid-string' + s, [[s * .16, yj - .06, zj + .04], [s * .165, yj - .18, zj + .03], [s * .16, yj - .26, zj + .05]], [.030, .013, .026], flat(0xb4cf46), 6, { glass: true }); bead(p, 'acid-film' + s, { at: V(s * .20, yj - .01, zj + .09), n: V(s * .4, .9, 0).normalize() }, .060, flat(0xb4cf46), { sink: .5, stretch: .6, opts: { glass: true } }); }
    p.faunaFx = { kind: 'drip', points: [[-.16, yj - .10, zj + .04], [.16, yj - .10, zj + .04]], color: 0xb4cf46, size: .034, drop: yj - .12, n: 3 };
  },

  // --- fungal hosts ---
  ant_fungus: (p, id) => {
    arthropod(p, 'ant'); sicken(p, () => true, 0xa3a29a, 0x7a7c74); sicken(p, /eye/, 0x5a5a58, 0x7a7c74);
    const cord = 0xd6d0be; coil(p, 'neck-coil', [0, .49, -.46], [0, .50, -.33], .140, 2, .026, cord); coil(p, 'waist-coil', [0, .47, .02], [0, .43, .30], .078, 3.2, .028, cord);
    for (const s of sides) for (let i = 0; i < 3; i++) { const b = bounds(p, `leg-knee${s}${i}`).mid; coil(p, `knee-coil${s}${i}`, [b.x - s * .05, b.y - .02, b.z], [b.x + s * .07, b.y - .07, b.z + (i - 1) * .04], .052, 2, .017, cord); tendril(p, `knee-sprout${s}${i}`, { at: b.clone().add(V(0, .03, 0)), n: V(s * .4, .9, 0).normalize() }, .15, .016, cord, [s * .4, .2, .5]); }
    for (let i = 0; i < 6; i++) { const h = skinPoint(p, i < 3 ? 'segmented-gaster' : 'jointed-thorax', .3 + (i % 3) * .2, -45 + (i * 40) % 100); if (h) { gash(p, 'crack' + i, h, .038, { long: 2.4, raw: 0x6d6e68, inside: cord, dir: V(i % 2 ? .6 : -.5, 0, 1) }); if (i % 2) mushroom(p, 'crack-cap' + i, h, .13, { cap: 0x8d857c }); } }
    spores(p, [[0, .85, .5]], 0xc4c4b4, { n: 2 });
  },
  // Faded stripes torn open on grey rot; wings snapped every which way.
  wasp_small_fungus: (p, id) => {
    arthropod(p, 'wasp_small'); for (const b of parts(p, /segmented-gaster/)) b.paint = picture(b.name, plain(0x6d695f, .14), (g) => { for (let k = 0; k < 4; k++) g.rect(k / 4 + .05, 0, .11, 1, 0xc9bb72); }, blotches(6, 3, [0x9a9c8c, 0x55524a], [0, 1, 0, 1]));
    const root = [[-.13, .89, -.24], [.13, .89, -.24], [-.13, .85, -.06], [.13, .85, -.06]], turn = [{ z: 58, x: -20 }, { z: 96, y: 40 }, { x: 62, z: 30 }, { y: -70, x: -25 }];
    [[-1, 0], [1, 0], [-1, 1], [1, 1]].forEach(([s, k], i) => warp(p, new RegExp(`^wing(-vein)?${s}${k}`), pose({ ...turn[i], about: root[i] })));
    overgrow(p, 'segmented-gaster', 9, { kinds: 'llm', size: .085, seed: 1 }); overgrow(p, 'jointed-thorax', 5, { kinds: 'lt', size: .075, seed: 2 }); overgrow(p, /^head$/, 3, { kinds: 'l', size: .055, seed: 3, from: .4 });
  },
  // Split from brow to tail, the halves fallen open round one big mushroom where the wings were.
  wasp_small_guard_fungus: (p, id) => {
    arthropod(p, 'wasp_small_guard'); p.blocks.splice(0, p.blocks.length, ...p.blocks.filter((b) => !/^wing/.test(b.name)));
    const body = /^(jointed-thorax|segmented-gaster|narrow-petiole|head)/, tops = p.blocks.filter((b) => !body.test(b.name) && !/leg|stinger/.test(b.name)).map((b) => b.name);
    cleave(p, body, 27, .60, .020); for (const n of tops) { const s = /-1/.test(n) ? -1 : 1, a = -s * 27 * Math.PI / 180; warp(p, (m) => m === n, (q) => { const h = q.y - .60; return V(q.x * Math.cos(a) - h * Math.sin(a) + s * .020, .60 + q.x * Math.sin(a) + h * Math.cos(a), q.z); }); }
    wrap(p, 'rotten-core', [[0, .74, -.66, .030, .11], [0, .77, -.55, .085, .13], [0, .77, -.28, .100, .14], [0, .73, -.02, .04, .10], [0, .70, .25, .045, .08], [0, .72, .58, .110, .15], [0, .69, .86, .02, .08]], picture(id + 'core', plain(0xb0a894, .14), blotches(7, 2.5, [0x7a4a48, 0x8f9280], [0, 1, 0, 1])), 8);
    for (let i = 0; i < 5; i++) limb(p, 'stringy-tissue' + i, [[-.13, .82, -.40 + i * .22], [0, .84, -.38 + i * .22], [.13, .82, -.40 + i * .22]], [.010, .015, .010], flat(0xc9c0aa), 4);
    mushroom(p, 'great-mushroom', { at: V(0, .84, -.20), n: V(0, 1, 0) }, .56, { cap: 0xa8705a, stem: 0xd9d2c0, wide: 1.1, spots: 0xe9e2d0 }); mushroom(p, 'side-cap', { at: V(.03, .82, .10), n: V(.3, 1, .3).normalize() }, .20, { cap: 0xb98a70 });
    for (const s of sides) limb(p, 'tear-stain' + s, [[s * .23, .82, -.655], [s * .225, .74, -.665], [s * .19, .67, -.66]], [.014, .012, .004], flat(0xd6cfa8), 4);
  },
  // Buried in grey mold like bread, breath of spores.
  wasp_queen_fungus: (p, id) => {
    arthropod(p, 'wasp_queen'); p.blocks.splice(0, p.blocks.length, ...p.blocks.filter((b) => !/^egg/.test(b.name))); sicken(p, /^(segmented|jointed|narrow|head)/, 0x8d8d78, 0xb8b6a4); sicken(p, /^wing\S*\d$/, 0xa8a798, 0x7a7a70);
    overgrow(p, 'segmented-gaster', 18, { kinds: 'llt', size: .125, seed: 1, arc: 100, mold: 0xb3b4aa }); overgrow(p, 'jointed-thorax', 9, { kinds: 'l', size: .110, seed: 2, mold: 0xb3b4aa }); overgrow(p, /^head$/, 5, { kinds: 'l', size: .070, seed: 3, from: .35, mold: 0xb3b4aa });
    spores(p, [[-.06, .66, -.92], [.06, .66, -.92], [0, .70, -.80]], 0xc4c6b6, { n: 5 });
  },
  // Blue light pulsing in the cracks of the belly, a stinger that gropes ahead.
  wasp_fungus: (p, id) => {
    arthropod(p, 'wasp'); for (const b of parts(p, /segmented-gaster/)) b.paint = picture(b.name, plain(0x3f4a5c, .14), (g) => { for (let k = 0; k < 4; k++) g.rect(k / 4 + .05, 0, .10, 1, 0x8fa06a); });
    for (let i = 0; i < 8; i++) { const q = [0, 1, 2, 3].map((k) => skinPoint(p, 'segmented-gaster', .16 + (i * .618) % .5 + k * .075, -70 + i * 20 + Math.sin(k * 2.2 + i) * 14)).filter(Boolean); if (q.length > 2) limb(p, 'glowing-crack' + i, q.map((h) => h.at.toArray()), q.map((_, k) => (k % 3 ? .016 : .004)), flat(0x6fc6ff), 5, { glow: true }); }
    overgrow(p, 'segmented-gaster', 9, { kinds: 'm', size: .105, seed: 1, caps: [0x9ab0b8, 0xb8a894, 0x7f8a94] }); overgrow(p, 'jointed-thorax', 5, { kinds: 'mt', size: .09, seed: 2 }); overgrow(p, /^head$/, 2, { kinds: 'm', size: .07, seed: 3, from: .5 });
    const e = bounds(p, 'stinger').hi, z = e.z; limb(p, 'groping-stinger', [[.08, .54, z - .06], [.10, .44, z + .10], [-.02, .36, z + .26], [.12, .42, z + .42], [.02, .54, z + .54]], [.034, .032, .028, .020, .002], picture(id + 'gs', plain(0x3a3038), rings(8, 0x8a9a9c)), 6);
    p.faunaFx = { kind: 'puff', points: [[-.12, 1.0, .5], [.12, 1.0, .6]], color: 0x9fd0ea, size: .040, n: 3, rise: .30 };
  },
  // Walks backwards: the swollen sting leads, the body hangs from it like a puppet.
  wasp_guard_fungus: (p, id) => {
    arthropod(p, 'wasp_guard'); p.blocks.splice(0, p.blocks.length, ...p.blocks.filter((b) => !/^stinger/.test(b.name))); sicken(p, /jointed|narrow/, 0x857a66, 0xa9a694);
    warp(p, 'segmented-gaster', pose({ x: -16, about: [0, .72, .30] })); warp(p, /^wing/, (q) => q.setY(q.y - Math.max(0, Math.abs(q.x) - .13) * .75)); warp(p, /^(head|elbowed|compound|mandible)/, pose({ x: 24, about: [0, .77, -.40] }));
    const z = bounds(p, 'segmented-gaster').hi.z, y = .92; wrap(p, 'swollen-sting', [[.03, y, z - .14, .06, .06], [.03, y + .01, z - .02, .15, .15], [.03, y + .01, z + .14, .185, .18], [.03, y, z + .28, .11, .11], [.03, y - .02, z + .46, .035, .035], [.03, y - .05, z + .66, .002, .002]], picture(id + 'st', plain(0xb0685e, .12), (g) => { for (let k = 0; k < 7; k++) g.line([[0, k / 7], [.4, k / 7 + .08], [.8, k / 7 - .03]], .5, 0x6d2f38); }, area([.70, 1, 0, 1], 0x2a2024)), 12);
    for (let i = 0; i < 7; i++) { const h = skinPoint(p, 'swollen-sting', .15 + (i % 4) * .10, i * 51); if (h) bead(p, 'pulsing-pore' + i, h, .034, i % 2 ? 0xd9c48a : 0x8a4048, { sink: .3 }); }
    overgrow(p, 'jointed-thorax', 7, { kinds: 'mlt', size: .10, seed: 2 }); overgrow(p, 'segmented-gaster', 6, { kinds: 'lt', size: .09, seed: 1, to: .7 });
    warp(p, () => true, (q) => V(-q.x, q.y, -q.z)); spores(p, [[-.12, y + .16, -z - .1], [.10, y + .18, -z - .06], [0, y + .16, -z - .25]], 0xc4bfa4, { n: 5 });
  },
  // Silky white queen, head hanging on threads, a rotten clutch beneath.
  wasp_mega_fungus: (p, id) => {
    const c = 0xdeddd6, q = hymen(p, id, { color: c, accent: 0xc2bfb0, y: .86, head: [.19, .20, .14], headDrop: .13, neckGap: .19, thorax: [.23, .24], gaster: [.32, .31, .95, .22], waist: .06, jaw: { len: .18, r: .048, teeth: 2, color: 0x9a8f7c }, legs: { r: .045, span: .56, knee: .18, color: 0xc4c1b4 }, eyeR: .092, eye: 0x4a4a4c, bandsOf: (i) => picture(id + 'g' + i, plain(c, .05), area([.5, .8, 0, .8], 0xcdc7a4), blotches(2, 3, 0xa9aa9c, [0, 1, 0, 1])),
      wings: [{ span: [.30, -.10, .74], chord: [.20, -.12, .02], paint: wingPaint(id + 'w', 0xcfcdc2, 0x8d8c82, veinFan(5, 3)), shape: [[0, .1], [.3, .4], [.55, .30], [.70, .46], [1, .1], [.80, -.05], [.88, -.30], [.5, -.40], [.2, -.3]], droop: .1 }] });
    for (let i = 0; i < 6; i++) { const a = i * 1.05; limb(p, 'neck-thread' + i, [[Math.cos(a) * .07, .86 + Math.sin(a) * .07, -.34], [Math.cos(a) * .035, .80 + Math.sin(a) * .035 - .02, -.45], [Math.cos(a) * .06, q.hy + Math.sin(a) * .06, q.hz + .09]], [.018, .008, .016], flat(0xefeee6), 4); }
    overgrow(p, 'gaster', 9, { kinds: 'ttm', size: .13, seed: 1, mold: 0xd6d4c8 }); overgrow(p, 'thorax', 6, { kinds: 't', size: .13, seed: 2, mold: 0xd6d4c8 });
    for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .055 * Math.sqrt(i) * 1.5, x = Math.cos(a) * r, z = .62 + Math.sin(a) * r * 1.3; blob(p, 'rotten-egg' + i, [.085, .095, .110], [x, .090, z], picture(id + 'e' + i, plain(i % 3 ? 0x8a8668 : 0x6d6a58, .14), (g) => { g.line([[.1, .2], [.4, .45], [.6, .3], [.9, .55]], .7, 0x2f2a24); }), {}, 4, 9); if (i % 3 === 0) tendril(p, 'egg-tendril' + i, { at: V(x, .17, z), n: V(Math.cos(a) * .3, .95, 0).normalize() }, .20, .020, 0xb9b8a0, [.5, .1, -.4]); }
  },
  // Crawling: fur clogged with spore clumps, wings crumpled down.
  bee_small_fungus: (p, id) => {
    arthropod(p, 'bee_small'); sicken(p, /^(segmented|jointed|head)/, 0x8c7a52, 0xa9a68e); warp(p, /^wing/, (q) => q.setY(q.y - Math.max(0, Math.abs(q.x) - .13) * 1.0 + Math.sin(q.z * 20) * .03)); warp(p, /^(wing(-vein)?1)/, pose({ x: 30, y: 25, about: [.13, .65, -.2] }));
    for (let i = 0; i < 34; i++) { const h = skinPoint(p, i % 3 ? 'segmented-gaster' : 'jointed-thorax', .08 + (i * .618) % .84, -100 + (i * 53) % 200); if (!h) continue; const e = h.at.clone().addScaledVector(h.n, .065 + (i % 3) * .015); chain(p, 'thin-hair' + i, [h.at.toArray(), e.toArray()], [.007, .003], flat(0xd9c48a), 4); blob(p, 'spore' + i, [.021, .021, .021], e.toArray(), flat(i % 2 ? 0xd6d8c4 : 0x9ea88a), {}, 2, 6); }
    overgrow(p, 'segmented-gaster', 6, { kinds: 'l', size: .13, seed: 1 }); overgrow(p, 'jointed-thorax', 3, { kinds: 'l', size: .11, seed: 2 });
  },
  // Grey goo from the jaws; a glass-barrelled needle writhing behind.
  bee_fungus: (p, id) => {
    arthropod(p, 'bee'); p.blocks.splice(0, p.blocks.length, ...p.blocks.filter((b) => !/^stinger/.test(b.name))); sicken(p, /^(jointed|head)/, 0x6d6654, 0x97968a);
    const y = .53; for (const s of sides) limb(p, 'goo-jaw' + s, [[s * .07, y - .06, -.68], [s * .09, y - .13, -.76], [s * .02, y - .15, -.79]], [.035, .028, .006], fur(0x3a3230, id), 6);
    limb(p, 'goo-stream', [[0, y - .08, -.68], [.01, y - .20, -.76], [0, y - .36, -.77], [.02, .03, -.77]], [.060, .046, .026, .040], flat(0x9b9b94), 7); wrap(p, 'goo-pool', [[.02, .008, -.95, .05, .01], [.0, .014, -.82, .19, .018], [.03, .012, -.66, .16, .016], [0, .006, -.54, .04, .008]], flat(0x9b9b94), 9);
    const e = [.046, .40, .86]; limb(p, 'syringe-barrel', [[e[0], e[1], e[2] - .02], [e[0], e[1] - .01, e[2] + .16], [.09, e[1] + .02, e[2] + .27]], [.075, .072, .058], picture(id + 'sb', plain(0xc6d0c0, .04), rings(5, 0x5a6058)), 8, { glass: true }); limb(p, 'syringe-dose', [[e[0], e[1], e[2]], [e[0], e[1] - .01, e[2] + .15], [.085, e[1] + .015, e[2] + .24]], [.046, .045, .034], flat(0x9aa05a), 6); limb(p, 'needle', [[.09, e[1] + .02, e[2] + .26], [.17, e[1] + .10, e[2] + .42], [.06, e[1] + .20, e[2] + .58], [.10, e[1] + .34, e[2] + .72]], [.026, .018, .013, .001], fur(0x8d9296, id), 6, { metal: true });
    overgrow(p, 'segmented-gaster', 8, { kinds: 'mlt', size: .11, seed: 1 }); overgrow(p, 'jointed-thorax', 4, { kinds: 'ml', size: .09, seed: 2 }); spores(p, [[-.3, .85, .1], [.3, .85, .1], [0, .95, .5]], 0xc9c6a8, { n: 5, size: .06 });
  },
  // Limbs splintered open round pulsing grey pulp, blue gel in the breaks.
  bee_mega_fungus: (p, id) => {
    arthropod(p, 'bee_mega'); sicken(p, /^(jointed|head)/, 0x4f4c4e, 0x8d8d86); const gel = 0x4aa6e6;
    for (const s of sides) for (let i = 0; i < 3; i++) { const b = bounds(p, `leg-knee${s}${i}`).mid;
      bead(p, `grey-pulp${s}${i}`, { at: b, n: V(s, .2, 0).normalize() }, .062, 0xa9a49c, { sink: .5 }); for (let k = 0; k < 4; k++) { const a = k * 1.57 + i; chain(p, `splinter${s}${i}${k}`, [[b.x - s * .02, b.y + Math.cos(a) * .045, b.z + Math.sin(a) * .045], [b.x + s * (.05 + (k % 2) * .04), b.y + Math.cos(a) * .092, b.z + Math.sin(a) * .092]], [.022, .001], fur(0x2b2730, id), 4); } bead(p, `gel${s}${i}`, { at: b.clone().add(V(s * .05, -.035, 0)), n: V(s * .7, -.7, 0).normalize() }, .046, flat(gel), { sink: .3, stretch: 1.4, opts: { glow: true } }); limb(p, `gel-run${s}${i}`, [[b.x + s * .055, b.y - .06, b.z], [b.x + s * .06, b.y - .16, b.z + .01], [b.x + s * .058, b.y - .24, b.z]], [.022, .013, .016], flat(gel), 5, { glow: true }); }
    overgrow(p, 'segmented-gaster', 10, { kinds: 'mlt', size: .12, seed: 1, caps: [0x8d8d94, 0xb9b8b4, 0x6d7484] }); overgrow(p, 'jointed-thorax', 6, { kinds: 'ltm', size: .10, seed: 2 }); overgrow(p, /^head$/, 4, { kinds: 'lt', size: .07, seed: 3, from: .3 });
    spores(p, [[-.08, .44, -.82], [.08, .44, -.82], [0, .48, -.95], [0, .55, -.80]], 0xc4c9b8, { n: 6, size: .06 });
  },
};
