// Arm and leg armour, in pairs side by side: shoulder or hip end towards −z.
import { DARK, GRADES, LEATHER, V, bits, clothP, curve, fill, flat, gradeOf, layers, limb, mailP, metalP, panel, plasticP, shade, steelP, sub, surf, torso, woodP } from './gap-armor-kit.js';
import { CLOTHS, clothOf, dress, fabricP, hems, tail } from './gap-armor-style.js';
import { bevel, cyl, hull } from './lowpoly.js';
import { tube } from './item-kit.js';

// upper segment, joint, lower segment: [z0, z1, radius at z0, radius at z1]
const ARM = { gap: .105, upper: [-.27, -.045, .075, .062], joint: [-.055, .055, .064, .06], lower: [.045, .27, .062, .046], shoulder: [-.36, -.2, .082, .088] };
const LEG = { gap: .135, upper: [-.42, -.06, .108, .08], joint: [-.075, .075, .083, .076], lower: [.065, .42, .078, .056], shoulder: [-.5, -.4, .12, .11] };
const pair = (gap, draw) => { for (const k of [-1, 1]) draw(k * gap, k); };
export const seg = (x, [z0, z1, r0, r1], o = {}) => limb({ x, z: z0, len: z1 - z0, r: curve([[0, r0], [.35, (r0 * .65 + r1 * .35) * (1 + (o.bulge ?? .05))], [1, r1]]), arc: .52, ...o });
/** A cupped elbow or knee plate. */
export const cop = (x, [z0, z1, r0, r1], o = {}) => limb({ x, z: z0, len: z1 - z0, r: curve([[0, r0], [.25, r0 * 1.2], [.5, r0 * 1.38], [.75, r1 * 1.2], [1, r1]]), arc: .5, ...o });
function wing(p, x, k, z, r, g) {
  hull(p, 'fan-shaped side wing', [[-.5, .3], [-.8, .75], [-.45, 1], [0, .82], [.45, 1], [.8, .75], [.5, .3]].flatMap(([a, b]) => [V(x + k * r * .92, .012 + b * r * .75, z + a * r), V(x + k * r * 1.12, .01 + b * r * .75, z + a * r)]), metalP(g));
}

/** Forged harness: light = plain plates; standard adds wings and a pauldron; heavy adds lames and a haute-piece. */
function harness(p, { id, leg, g, weight }) {
  const L = leg ? LEG : ARM, style = { kind: 'plate', g, t: weight === 'heavy' ? .009 : .005, flutes: { light: 0, mid: 1, heavy: 3 }[weight] };
  pair(L.gap, (x, k) => {
    dress(p, seg(x, L.upper), style); dress(p, seg(x, L.lower), style);
    dress(p, cop(x, L.joint), { kind: 'plate', g, rivets: false, flutes: 1, t: .006 }, { nu: 4 });
    if (weight !== 'light') { wing(p, x, k, 0, L.joint[2], g); for (const z of [-1, 1]) dress(p, limb({ x, z: z * L.joint[1] * 1.12 - .014, len: .028, r: L.joint[2] * 1.12, arc: .5 }), { kind: 'plate', g, rim: false, rivets: false }, { nu: 1 }); }
    if (!leg && weight !== 'light') dress(p, limb({ x: x + k * .012, z: -.4, len: .17, r: curve([[0, .055], [.3, .1], [1, .102]]), arc: .5 }), { kind: 'lame', g, n: weight === 'heavy' ? 4 : 3 });
    if (weight === 'heavy') {
      if (leg) dress(p, limb({ x, z: -.52, len: .12, r: curve([[0, .124], [1, .114]]), arc: .5 }), { kind: 'lame', g, n: 2 });
      else hull(p, 'standing haute-piece', [-1, -.5, 0, .5, 1].flatMap((t) => [V(x - k * .05, .055, -.32 + t * .06), V(x - k * .062, .05, -.32 + t * .06), V(x - k * .06, .145 - t * t * .06, -.32 + t * .05)]), metalP(g));
    }
    for (const z of [(L.upper[0] + L.upper[1]) / 2, (L.lower[0] + L.lower[1]) / 2]) tail(p, x + k * L.lower[2] * .9, x + k * (L.lower[2] + .06), z, g.strap);
  });
}
/** Separate half shells tied on: which = any of upper, joint, lower, shoulder. */
function shells(p, { leg, which, style, strap = LEATHER, buckle, arc = .5, bulge }) {
  const L = leg ? LEG : ARM;
  pair(L.gap, (x, k) => {
    for (const w of which) {
      const a = L[w], s = w === 'joint' ? cop(x, a, { arc }) : seg(x, a, { arc, bulge });
      dress(p, s, { seed: `${w}${k}`, ...style }, { nu: w === 'joint' ? 4 : 3 });
      const z = (a[0] + a[1]) / 2, r = a[2] * .95;
      if (strap && arc < .8) for (const d of w === 'joint' ? [0] : [-.28, .28]) tail(p, x + k * r, x + k * (r + .055), z + d * (a[1] - a[0]), strap, { buckle });
    }
  });
}
/** Closed soft sleeves or stockings, slightly flattened. */
function sleeves(p, { leg, style, len = leg ? .84 : .56, r = leg ? [[0, .12], [.5, .092], [1, .07]] : [[0, .088], [.5, .072], [1, .056]], extra }) {
  const L = leg ? LEG : ARM;
  pair(leg ? .14 : .11, (x, k) => {
    const s = limb({ x, z: -len / 2, len, r: curve(r), arc: 1, flatY: .62 });
    dress(p, s, { ...style, seed: `${k}` }, { nu: 6, nv: 12 });
    extra?.(x, k, s);
  });
}
/** Trousers lying flat: waist and seat run into two legs. */
export function trousers(p, { style, len = .98, flatY = .42, wide = 1, waist = true, belt = LEATHER, extra, cut = 0 }) {
  const L = len - cut;
  for (const k of [-1, 1]) {
    const s = limb({ x: k * .085 * wide, toX: k * .125 * wide, z: -len / 2, len: L, r: curve([[0, .098 * wide], [.16, .118 * wide], [.3, .102 * wide], [1, (cut ? .085 : .07) * wide]]), arc: 1, flatY });
    dress(p, s, { ...style, seed: `leg${k}` }, { nu: 7, nv: 12 });
    extra?.(s, k);
  }
  if (waist) {
    const w = .186 * wide, y = .09 * wide;
    bevel(p, 'waistband', [-w, .006, -len / 2 - .018, w, y, -len / 2 + .026], .014, plasticP(shade(belt, .92)));
    bevel(p, 'belt buckle', [-.026, y - .02, -len / 2 - .022, .026, y + .006, -len / 2 + .03], .004, steelP(0xc0b596));
  }
}
/** Loose hip plates hanging from a belt. */
function hip(p, { n, style, strap, len = .3, r = .23, belt = .04, taper = 1.18, gap = .06 }) {
  // A cone standing on its hem, open at the back.
  const s = surf((u, v) => { const a = (v - .5) * Math.PI * 1.72, q = r * (1 + (taper - 1) * u); return V(Math.sin(a) * q, len * (1 - u), -Math.cos(a) * q * .8); }, (u) => V(0, len * (1 - u), 0));
  for (let k = 0; k < n; k++) dress(p, sub(s, .1, 1, (k + gap) / n, (k + 1 - gap) / n), { ...style, seed: `hip${k}` }, { nu: 3, nv: 3 });
  bits(s).band(0, belt / len + .05, 0, 1, { t: .012, a: .001, nv: 14 }).put(p, 'waist belt', plasticP(strap));
  const c = bits(s); for (let k = 0; k < n; k++) c.band(.02, .2, (k + .42) / n, (k + .58) / n, { t: .006, a: .013, nv: 1 }); c.put(p, 'hanging straps', plasticP(shade(strap, .75)));
}

function planks(p, leg) {
  const L = leg ? .4 : .28, W = leg ? .05 : .042;
  pair(leg ? .14 : .11, (x, k) => {
    for (const [j, [dx, rot]] of [[-1, .05], [0, -.03], [1, .04]].entries()) {
      const parent = p.group(`split plank ${j}`, { at: [x + dx * W * 1.12, 0, rot * .2], rotY: rot * .6, rotZ: -dx * .42 });
      hull(p, 'broken plank', [[-W / 2, -L / 2], [W / 2, -L / 2 + .02], [W / 2, L / 2 - .05 * (j === 1)], [0, L / 2 + .02], [-W / 2, L / 2 - .03]].flatMap(([a, b]) => [V(a, .035 + (dx ? 0 : .018), b), V(a, .062 + (dx ? 0 : .018), b)]), woodP([0xa5814f, 0xb18f5e, 0x957143][j]), { parent });
    }
    for (const z of [-L * .28, L * .26]) dress(p, limb({ x, z: z - .02, len: .04, r: W * 2, arc: .55, flatY: 1.04 }), { kind: 'sewn', base: 'cotton', hex: k * z > 0 ? 0xb5a98d : 0x8f6f62, stitch: false }, { nu: 1 });
    for (const z of [-L * .28, L * .26]) { tube(p, 'string knot', V(x - .02, W * 2.15, z), V(x + .045, W * 1.9, z + .03), .004, .004, 5, clothP(0xd3c193)); tube(p, 'string end', V(x, W * 2.15, z), V(x - .05, W * 1.8, z + .02), .004, .004, 5, clothP(0xd3c193)); }
  });
}

/** Hub 01 colour ways: prototype, ballistic, soldier, turnout, kinetic. */
export const HUB = {
  basic: { hex: 0xb9bdba, accent: 0xd08a3c, sleeve: 0x4a4f52 }, kevlar: { hex: 0x4b5560, accent: 0xb89f4c, sleeve: 0xb89f4c },
  military: { hex: 0x4e5a45, accent: 0x1f2326, sleeve: 0x2f332f }, nomex: { hex: 0xa5563c, accent: 0xe2c74e, sleeve: 0x8f8a55 },
  rubber: { hex: 0x34373b, accent: 0x5ba0a8, sleeve: 0x565b60, overlap: true },
};
export const hubOf = (id) => HUB[Object.keys(HUB).find((k) => id.includes(k))];

export const EXO = { light: [.012, 0x9aa394, 0x707a6c], medium: [.022, 0x7d8a8f, 0x59666c], heavy: [.036, 0x6a6e66, 0x464a45] };
export const exoOf = (id) => { const [thick, hex, accent] = EXO[id.match(/light|medium|heavy/)?.[0] ?? 'light']; return { kind: 'exo', thick, hex, accent, mail: id.includes('reinforced') }; };

function exoLimb(p, id, leg) {
  const st = exoOf(id), L = leg ? LEG : ARM, w = st.thick;
  pair(L.gap * (1.15 + w * 5), (x, k) => {
    dress(p, seg(x, L.upper, { arc: .56 }), st, { nv: 6 }); dress(p, seg(x, L.lower, { arc: .56 }), st, { nv: 6 });
    dress(p, cop(x, L.joint), { ...st, n: 1 }, { nv: 6 });
    cyl(p, 'joint actuator', 'x', [x + k * L.joint[2] * 1.25, .04, 0], .034, .028, 10, steelP(0x3c4043));
    if (!leg) dress(p, limb({ x: x + k * .01, z: -.4, len: .15, r: curve([[0, .07], [.35, .1], [1, .1]]), arc: .52 }), { ...st, n: 1 }, { nv: 6 });
    else { bevel(p, 'armoured boot', [x - .055, 0, .42, x + .055, .06 + w, .6], .018, metalP({ steel: st.hex })); bevel(p, 'toe cap', [x - .058, 0, .54, x + .058, .045 + w, .62], .014, metalP({ steel: st.accent })); }
  });
}
function motionFrame(p, { leg, on }) {
  const L = leg ? LEG : ARM, frame = steelP(0x7d868b), dark = plasticP(0x2d3135), glow = plasticP(on ? 0x6fdce0 : 0x39555a), o = on ? { glow: true } : {};
  pair(leg ? .15 : .12, (x, k) => {
    for (const s of [-1, 1]) { tube(p, 'frame rail', V(x + s * .05, .035, L.upper[0]), V(x + s * .045, .05, 0), .012, .012, 6, frame); tube(p, 'frame rail', V(x + s * .045, .05, 0), V(x + s * .034, .03, L.lower[1]), .012, .01, 6, frame); cyl(p, 'joint motor', 'x', [x + s * .055, .05, 0], .034, .026, 10, dark); cyl(p, 'joint light', 'x', [x + s * .071, .05, 0], .015, .006, 8, glow, o); }
    for (const z of [L.upper[0] + .05, -.09, .1, L.lower[1] - .04]) dress(p, limb({ x, z: z - .014, len: .028, r: .062, arc: .56 }), { kind: 'sewn', base: 'nylon', hex: 0x34383c, stitch: false }, { nu: 1, nv: 6 });
    if (leg) { bevel(p, 'metal foot plate', [x - .05, 0, L.lower[1], x + .05, .022, L.lower[1] + .2], .008, frame); tube(p, 'hip clasp', V(x - .06, .05, L.upper[0]), V(x + .06, .05, L.upper[0]), .014, .014, 6, dark); }
    else { bevel(p, 'framework glove', [x - .042, .004, L.lower[1], x + .042, .04, L.lower[1] + .09], .012, dark); for (let j = 0; j < 4; j++) tube(p, 'finger rail', V(x - .032 + j * .021, .03, L.lower[1] + .085), V(x - .034 + j * .023, .012, L.lower[1] + .17), .008, .006, 5, frame); }
  });
}

const chitinTone = (id) => (id.includes('acid') ? { color: 0x7f8f4e, backing: 0x5b4a34 } : { color: 0x76512f, backing: LEATHER });
export const chitin = (id) => ({ kind: 'scale', ...chitinTone(id), w: .062, h: .055, wild: 1 });
const hard = (g) => ({ ...g, hard: true });
export const sheetG = (id) => (id.startsWith('ch_') || /_ch_/.test(id) ? hard(GRADES.ch) : GRADES.lc);

/** [test, longest side in metres, draw] */
export const LIMBS = [
  [/^armor_(..)_(heavy|light)?armguard$/, .66, (p, id, [, , w]) => harness(p, { id, g: GRADES[gradeOf(id)], weight: w ?? 'mid' })],
  [/^armor_(..)_(?:(heavy|light)_)?leg_guard$/, .95, (p, id, [, , w]) => harness(p, { id, leg: true, g: GRADES[gradeOf(id)], weight: w ?? 'mid' })],
  [/^armguard_(..)_brigandine$/, .56, (p, id) => shells(p, { which: ['upper', 'joint', 'lower'], style: { kind: 'splint', g: GRADES[gradeOf(id)] }, strap: GRADES[gradeOf(id)].strap, arc: .62 })],
  [/^(..)_vambrace_brigandine$/, .27, (p, id) => shells(p, { which: ['lower'], style: { kind: 'splint', g: GRADES[gradeOf(id)] }, strap: GRADES[gradeOf(id)].strap, arc: .66 })],
  [/^legguard_(..)_brigandine$/, .86, (p, id) => shells(p, { leg: true, which: ['upper', 'joint', 'lower'], style: { kind: 'splint', g: GRADES[gradeOf(id)], strip: .032 }, strap: GRADES[gradeOf(id)].strap, arc: .62 })],
  [/^(..)_greaves_brigandine$/, .4, (p, id) => shells(p, { leg: true, which: ['lower'], style: { kind: 'splint', g: GRADES[gradeOf(id)], strip: .032 }, strap: GRADES[gradeOf(id)].strap, arc: .66 })],
  [/^(..)_(elbow|knee)_guards$/, (id) => (id.includes('knee') ? .4 : .32), (p, id) => { const g = GRADES[gradeOf(id)], leg = id.includes('knee'), L = leg ? LEG : ARM; shells(p, { leg, which: ['joint'], style: { kind: 'plate', g, flutes: 1 }, strap: g.strap }); pair(L.gap, (x) => { for (const z of [-1, 1]) dress(p, limb({ x, z: z * L.joint[1] * 1.15 - .017, len: .034, r: L.joint[2] * 1.05, arc: .5 }), { kind: 'plate', g, rim: false }, { nu: 1 }); }); }],
  [/^(..)_chainmail_arms$|^chainmail_junk_arms$/, .56, (p, id) => { const g = GRADES[gradeOf(id) ?? 'junk']; sleeves(p, { style: { kind: 'mail', g } }); for (const z of [-.25, -.2]) bevel(p, 'strap joining the sleeves', [-.09, .06, z - .01, .09, .075, z + .01], .003, plasticP(g.strap)); }],
  [/^(..)_chainmail_legs$|^chainmail_junk_legs$/, .9, (p, id) => { const g = GRADES[gradeOf(id) ?? 'junk']; trousers(p, { len: .92, flatY: .5, style: { kind: 'mail', g }, belt: g.strap }); }],
  [/^(..)_chainmail_half_legs$/, .84, (p, id) => { const g = GRADES[gradeOf(id)]; pair(.13, (x, k) => { const s = limb({ x, z: -.42, len: .84, r: curve([[0, .115], [.5, .09], [1, .07]]), arc: .66, flatY: .7 }); dress(p, s, { kind: 'mail', g }, { nu: 6, nv: 10 }); for (let j = 0; j < 7; j++) tube(p, 'zigzag lace', V(x - .07, .006, -.36 + j * .1), V(x + .07, .006, -.31 + j * .1), .005, .005, 4, clothP(shade(g.strap, 1.4))); tail(p, x + k * .1, x + k * .17, -.4, g.strap); }); }],
  [/^gambeson_sleeve$|^k_gambeson_sleeve$/, .56, (p, id) => sleeves(p, { style: { kind: 'quilt', cloth: clothOf(id), w: id[0] === 'k' ? .06 : .04, cross: id[0] === 'k' ? 5 : 0, trim: id[0] === 'k' ? 0x34383c : undefined }, extra: (x, k, s) => bits(s).strap([[.03, .5], [.12, .5]], .02, .014).put(p, 'pointing lace', clothP(0x6d4b35)) })],
  [/^cloth_arms_padded$/, .56, (p) => sleeves(p, { style: { kind: 'sewn', base: 'cotton', hex: CLOTHS.cotton, patches: [[.06, .24, .3, .7], [.28, .44, .34, .74], [.58, .76, .28, .66], [.8, .95, .36, .7]], patchHex: 0x8d9299, patchP: clothP } })],
  [/^survivor_adhoc_leather_sleeves$/, .56, (p) => sleeves(p, { style: { kind: 'sewn', base: 'cotton', hex: CLOTHS.cotton, patches: [[.05, .4, .22, .78], [.6, .94, .22, .78]], patchHex: 0x5c3d2c } })],
  [/^armguard_soft$/, .5, (p) => sleeves(p, { len: .5, style: { kind: 'sewn', base: 'nylon', hex: 0x3a4148, seams: [.3, .7], stitchHex: 0x5f8f9f }, extra: (x, k, s) => bits(s).band(.42, .6, .34, .66, { t: .008, nv: 4, nu: 2 }).put(p, 'elbow pad', plasticP(0x55606a)) })],
  [/^armguard_hard$/, .54, (p) => { shells(p, { which: ['upper', 'joint', 'lower'], style: { kind: 'plate', g: { steel: 0x33373b, rivet: 0x70777c, strap: 0x2a2c2f, cloth: 0x4a4f54 }, flutes: 3, t: .009 }, strap: 0x2a2c2f, buckle: 0x55595d, arc: .58 }); }],
  [/^(armguard|legguard)_(acid)?chitin$/, (id) => (id[0] === 'l' ? .86 : .55), (p, id) => shells(p, { leg: id[0] === 'l', which: ['upper', 'joint', 'lower'], style: chitin(id), arc: .64 })],
  [/^(armguard|legguard)_bronze$/, (id) => (id[0] === 'l' ? .46 : .3), (p, id) => shells(p, { leg: id[0] === 'l', which: id[0] === 'l' ? ['joint', 'lower'] : ['lower'], style: { kind: 'plate', g: GRADES.bronze, flutes: id[0] === 'l' ? 1 : 0, engraved: true, t: .008 }, arc: .58, bulge: .16 })],
  [/^legguard_metal$/, .46, (p) => shells(p, { leg: true, which: ['joint', 'lower'], style: { kind: 'plate', g: GRADES.iron, flutes: 1, t: .008 }, arc: .58, bulge: .14 })],
  [/^(armguard|legguard)_larmor$/, (id) => (id[0] === 'l' ? .84 : .54), (p, id) => shells(p, { leg: id[0] === 'l', which: ['upper', 'joint', 'lower'], style: { kind: 'sewn', hex: LEATHER, patches: [[.12, .88, .3, .7]], patchHex: 0x5b3a27 }, arc: .62 })],
  [/^vambrace_larmor$/, .26, (p) => { shells(p, { which: ['lower'], style: { kind: 'sewn', hex: 0x93633f, seams: [.5] }, strap: null, arc: .62 }); pair(ARM.gap, (x, k) => { const s = seg(x, ARM.lower, { arc: .62 }), b = bits(s); for (const u of [.18, .38, .58, .78]) b.strap([[u, .38], [u + .1, .62]], .008, .004).strap([[u + .1, .38], [u, .62]], .008, .004); b.put(p, 'archer lacing', clothP(0xdccb9f)); }); }],
  [/^(ch_)?armguard_metal$|^(ch_)?legguard_metal_sheets$/, (id) => (id.includes('leg') ? .84 : .54), (p, id) => shells(p, { leg: id.includes('leg'), which: ['upper', 'lower'], style: { kind: 'sheet', g: sheetG(id) }, strap: sheetG(id).strap })],
  [/^(ch_)?armguard_metal_sheets_bracer$|^(ch_)?legguard_metal_sheets_greaves$/, (id) => (id.includes('leg') ? .37 : .26), (p, id) => shells(p, { leg: id.includes('leg'), which: ['lower'], style: { kind: 'sheet', g: sheetG(id) }, strap: sheetG(id).strap, arc: .55 })],
  [/^(ch_)?armguard_metal_sheets_elbows$|^(ch_)?legguard_metal_sheets_knees$/, (id) => (id.includes('leg') ? .38 : .3), (p, id) => { const leg = id.includes('leg'), L = leg ? LEG : ARM, g = sheetG(id); pair(L.gap, (x, k) => { dress(p, limb({ x, z: -.055, len: .11, r: L.joint[2] * 1.05, arc: .5 }), { kind: 'sheet', g }, { nu: 2, nv: 6 }); for (const z of [-.03, .03]) tail(p, x + k * L.joint[2], x + k * (L.joint[2] + .05), z, g.strap); }); }],
  [/^(ch_)?armguard_metal_sheets_shoulders$/, .36, (p, id) => { const g = sheetG(id); pair(.115, (x, k) => { dress(p, limb({ x, z: .04, len: .13, r: .078, arc: .5 }), { kind: 'sheet', g }, { nv: 6 }); dress(p, limb({ x, z: -.12, len: .19, r: curve([[0, .1], [1, .092]]), arc: .5, flatY: 1.05 }), { kind: 'sheet', g, seed: `s${k}` }, { nv: 6 }); tail(p, x + k * .08, x + k * .145, .1, g.strap); }); }],
  [/^(ch_)?legguard_metal_sheets_hip$/, .5, (p, id) => hip(p, { n: 4, style: { kind: 'sheet', g: sheetG(id), seam: false }, strap: sheetG(id).strap, gap: .09 })],
  [/^(armguard|legguard)_paper$/, (id) => (id[0] === 'l' ? .8 : .5), (p, id) => shells(p, { leg: id[0] === 'l', which: ['upper', 'lower'], style: { kind: 'paper' }, strap: null, arc: .56 })],
  [/^(armguard|legguard)_scrap$/, (id) => (id[0] === 'l' ? .84 : .3), (p, id) => shells(p, { leg: id[0] === 'l', which: id[0] === 'l' ? ['upper', 'lower'] : ['lower'], style: { kind: 'scrap', size: .075 }, strap: 0xb09a6e, buckle: 0, arc: .54 })],
  [/^(armguard|legguard)_tire$/, (id) => (id[0] === 'l' ? .84 : .54), (p, id) => shells(p, { leg: id[0] === 'l', which: ['upper', 'joint', 'lower'], style: { kind: 'tire' }, strap: 0xb59a68, buckle: 0, arc: .52 })],
  [/^improvised_(arm|leg)guard_tire$/, (id) => (id.includes('leg') ? .8 : .5), (p, id) => shells(p, { leg: id.includes('leg'), which: ['upper', 'lower'], style: { kind: 'tire', tape: true, at: [.15, .5, .85] }, strap: null, arc: .5 })],
  [/^carpet_(bracers|greaves)$/, (id) => (id.includes('gr') ? .36 : .24), (p, id) => shells(p, { leg: id.includes('gr'), which: ['lower'], style: { kind: 'carpet' }, strap: null, arc: 1 })],
  [/^carpet_(armguards|legguards)$/, (id) => (id.includes('leg') ? .84 : .54), (p, id) => shells(p, { leg: id.includes('leg'), which: ['upper', 'lower'], style: { kind: 'carpet' }, strap: null, arc: 1 })],
  [/^2by(arm|shin)_guard$/, (id) => (id.includes('shin') ? .44 : .31), (p, id) => planks(p, id.includes('shin'))],
  [/^combat_exoskeleton_armor_(arm|leg)_/, (id) => (id.includes('_leg_') ? 1.05 : .68), (p, id) => exoLimb(p, id, id.includes('_leg_'))],
  [/^integrated_bio_robofac_xm(arm|leg)(_on)?$/, (id) => (id.includes('leg') ? 1.02 : .72), (p, id, m) => motionFrame(p, { leg: m[1] === 'leg', on: !!m[2] })],
  [/^robofac_\w+_vambraces$/, .3, (p, id) => shells(p, { which: ['lower'], style: { kind: 'polymer', cloth: id.includes('kevlar') ? 'kevlar' : 'nylon', ...hubOf(id), n: id.includes('rubber') ? 5 : 2 }, strap: 0x22262a, buckle: hubOf(id).accent, arc: .72 })],
  [/^robofac_\w+_greaves$/, .48, (p, id) => shells(p, { leg: true, which: ['joint', 'lower'], style: { kind: 'polymer', cloth: id.includes('kevlar') ? 'kevlar' : 'nylon', ...hubOf(id) }, strap: 0x22262a, buckle: hubOf(id).accent, arc: .64 })],
  [/^robofac_\w+_skirt$/, .54, (p, id) => hip(p, { n: 6, len: .3, r: .22, taper: 1.24, gap: .03, style: { kind: 'polymer', cloth: 'nylon', ...hubOf(id), n: id.includes('rubber') ? 4 : 2 }, strap: 0x2a2e32 })],
  [/^(aketon|gambeson)_pants/, .98, (p, id) => { const thick = /^gambeson_pants_/.test(id), cloth = clothOf(id); trousers(p, { flatY: thick ? .62 : .42, wide: thick ? 1.1 : 1, style: { kind: 'quilt', cloth, w: thick ? .06 : .04, puff: thick ? .016 : .009, cross: thick ? 6 : 0 }, belt: shade(CLOTHS[cloth], .55) }); }],
  [/^canvas_pants_padded$/, .98, (p) => trousers(p, { style: { kind: 'sewn', base: 'canvas', hex: 0x9c8a62, stitch: false }, belt: 0x6b5f45, extra: (s, k) => { const b = bits(s); for (const [u, v] of [[.2, .4], [.45, .52], [.7, .46]]) b.strap([[u - .09, v - .1], [u + .09, v + .1]], .04, .009).strap([[u + .09, v - .1], [u - .09, v + .1]], .04, .012); b.put(p, 'crossed cotton padding', clothP(0xd6cfbd)); } })],
  [/^survivor_adhoc_leather_pants$/, .98, (p) => trousers(p, { style: { kind: 'sewn', base: 'canvas', hex: 0x9c8a62, patches: [[.16, .44, .28, .72], [.6, .94, .28, .72]], patchHex: 0x5c3d2c }, belt: 0x4c3527 })],
  [/^fencing_pants$/, .62, (p) => trousers(p, { len: .62, flatY: .4, style: { kind: 'sewn', base: 'cotton', hex: 0xe9e6dc, seams: [.5], stitchHex: 0xbfbbb0 }, belt: 0xd8d4c8, extra: (s, k) => { bits(s).band(.93, 1, 0, 1, { t: .007, nv: 12 }).put(p, 'elastic knee cuff', clothP(0xcfcabd)); if (k > 0) bits(s).band(.05, .3, .74, .78, { t: .006, nv: 1, nu: 2 }).put(p, 'side zipper', steelP(0x9aa0a2)); } })],
  [/^trousers_eod_light$/, 1, (p) => trousers(p, { flatY: .66, wide: 1.12, style: { kind: 'sewn', base: 'nylon', hex: 0x5f6a4c, patches: [[.18, .42, .22, .78], [.5, .63, .26, .74], [.68, .95, .24, .76]], patchHex: 0x4c563d, patchP: clothP, seams: [.18, .82], stitchHex: 0x7d8865 }, belt: 0x33382b, extra: (s) => bits(s).band(.52, .61, .36, .64, { t: .016, a: .008, nv: 3 }).put(p, 'knee block', plasticP(0x2e322b)) })],
  [/^leggings_thessalonian$/, .92, (p) => trousers(p, { len: .92, flatY: .5, style: { kind: 'scale', color: 0xb58a48, scaleP: steelP, backing: 0x5b3a27, w: .062, h: .052 }, belt: 0x6e4b31 })],
  [/^armor_star_samurai_legs$/, .62, (p) => starCone(p, { r0: .13, r1: .27, len: .44 })],
  [/^armor_star_samurai_shoulder$/, .52, (p) => pair(.14, (x, k) => { const s = limb({ x, z: -.24, len: .46, r: curve([[0, .11], [1, .125]]), arc: .42, flatY: .62 }); starSlab(p, s); tail(p, x + k * .1, x + k * .155, -.12, 0x5d3f6b); tail(p, x + k * .1, x + k * .155, .1, 0x5d3f6b); })],
  [/^deltoid_plates$/, .3, (p) => pair(.085, (x) => { const s = limb({ x, z: -.14, len: .28, r: .105, arc: .27, flatY: .8 }); panel(p, 'concave polyethylene plate', sub(s, 0, 1, 0, 1), [2, 6], .018, plasticP(0x3c4238)); hems(p, s, plasticP(0x272b26), { sides: true, w: .012, t: .003, nu: 2 }); bits(s).band(.34, .56, .2, .8, { t: .002, nv: 4 }).put(p, 'STRIKE FACE print', layers(flat(0x272b26), (ctx, a, b, w, h) => { for (const k of [.2, .6]) for (let q = 0; q < 6; q++) fill(ctx, a + w * (.08 + q * .15), b + h * k, Math.max(1, w * .1), Math.max(1, h * .22), 0xe2dfcc); })); })],
  [/^armor_riot_leg$/, .52, (p) => shells(p, { leg: true, which: ['joint', 'lower'], style: { kind: 'plate', g: { steel: 0x2c2f33, rivet: 0x6b7176, strap: 0x3c4147, cloth: 0x565c62 }, flutes: 3, t: .01 }, strap: 0x3c4147, buckle: 0x55595d, arc: .56, bulge: .1 })],
  [/^gaiter_boot(_makeshift)?$/, .36, (p, id, m) => pair(.115, (x, k) => { const s = limb({ x, z: -.16, len: .32, r: curve([[0, .068], [.6, .055], [1, .076]]), arc: 1, flatY: .7 }); dress(p, s, m[1] ? { kind: 'sewn', base: 'plain', hex: 0x55584f, patches: [[.15, .4, .35, .6], [.55, .8, .45, .7]], patchHex: 0x74664c, patchP: clothP } : { kind: 'sewn', base: 'nylon', hex: 0x26282b, seams: [.3], stitchHex: 0x53585d }, { nv: 10 }); if (m[1]) for (const u of [.2, .75]) bits(s).band(u, u + .06, 0, 1, { t: .009, nv: 10 }).put(p, 'cord binding', clothP(0xb59a68)); else { bits(s).band(.02, .98, .62, .7, { t: .008, nv: 1, nu: 3 }).put(p, 'velcro front', plasticP(0x4a4e52)); bits(s).strap([[1, .3], [.98, .5], [1, .7]], .014, .01).put(p, 'lace hook', steelP(0xa9aeb0)); } })],
];

const ALLOY = [0x4f9fa8, 0xb77a3e, 0x9a4f86, 0x8fae4c];
/** Ryūsei plates: dark mirror slabs banded with coloured alloy. */
export function starSlab(p, s, { bands = 4, nv = 6 } = {}) {
  panel(p, 'dark reflective slab', s, [3, nv], .03, steelP(0x26262f));
  for (let k = 0; k < bands; k++) { const u = (k + .6) / (bands + .2); bits(s).band(u - .014 / s.su, u + .014 / s.su, 0, 1, { t: .009, nv }).put(p, 'iridescent alloy band', steelP(ALLOY[k % 4])); }
}
export function starCone(p, { r0, r1, len }) {
  const s = surf((u, v) => { const a = (v - .5) * 2 * Math.PI, q = r0 + (r1 - r0) * u; return V(Math.sin(a) * q, len * (1 - u), -Math.cos(a) * q * .85); }, (u) => V(0, len * (1 - u), 0), true);
  starSlab(p, s, { bands: 5, nv: 9 });
}
