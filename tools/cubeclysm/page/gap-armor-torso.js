// Vests, cuirasses, coats and whole suits laid out on their backs: neck towards −z.
import { DARK, GRADES, LEATHER, V, bits, cardP, clothP, curve, dome, fill, flat, furP, gradeOf, knitP, layers, limb, mailP, metalP, panel, plasticP, ripple, shade, speckle, steelP, sub, surf, torso, torsoBack } from './gap-armor-kit.js';
import { CLOTHS, clothOf, dress, fabricP, hems, tail } from './gap-armor-style.js';
import { HUB, chitin, exoOf, hubOf, sheetG, starSlab } from './gap-armor-limbs.js';
import { bevel, cyl, hull } from './lowpoly.js';
import { blob, tube } from './item-kit.js';
import { top } from './common-loot-kit.js';

const WAIST = [[0, .165], [.22, .148], [.42, .2], [.72, .178], [1, .2]];
const SOFT = [[0, .175], [.2, .165], [.4, .205], [1, .2]];
const COAT = [[0, .17], [.14, .155], [.28, .2], [.5, .175], [1, .29]];
const CUT = [[0, .125], [.25, .12], [.45, .185], [1, .185]];
const text = (word, ink, ground) => (ctx, x, y, w, h) => { fill(ctx, x, y, w, h, ground); ctx.save(); ctx.fillStyle = `#${ink.toString(16).padStart(6, '0')}`; ctx.font = `bold ${Math.floor(Math.min(h * .95, w / word.length * 1.7))}px monospace`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(word, x + w / 2, y + h * .54, w * .96); ctx.restore(); };

/** Lettering on a small stiff panel that sits on the crown of the chest. */
function sign(p, s, [u0, u1, v0, v1], word, ink, ground, lift = .01) {
  const a = s.at(u0, v0), b = s.at(u1, v1), y = Math.max(...[u0, u1].map((u) => s.at(u, .5).y)) + lift, z0 = Math.min(a.z, b.z), z1 = Math.max(a.z, b.z);
  bevel(p, 'lettered panel', [Math.min(a.x, b.x), Math.min(a.y, b.y) - .01, z0, Math.max(a.x, b.x), y, z1], .006, plasticP(ground));
  top(p, `${word} lettering`, [Math.min(a.x, b.x) + .006, z0 + .005, Math.max(a.x, b.x) - .006, z1 - .005], y + .001, text(word, ink, ground), { ppm: 190 });
}
/** Front and back panels in a style; returns the front surface for whatever goes on top. */
function trunk(p, style, o = {}, { nu = 7, nv = 10, back } = {}) {
  const s = torso(o);
  dress(p, s, style, { nu, nv });
  panel(p, 'back panel', torsoBack(o), [3, 6], .012, back ?? fabricP('plain', 0x4b463f));
  return s;
}
const soft = (hex, base = 'cotton', more = {}) => ({ kind: 'sewn', base, hex, seams: [.24, .76], ...more });
const Z0 = -.55;
/** A sleeve running out from the shoulder, or a trouser leg from the hips. */
const armS = (k, { len = .5, r = [[0, .078], [.5, .066], [1, .05]], out = .33, flatY = .62 } = {}) => limb({ x: k * .15, toX: k * out, z: Z0 + .03, len, r: curve(r), arc: 1, flatY });
const legS = (k, { len = .74, z = .02, r = [[0, .1], [.2, .098], [1, .062]], out = .15, flatY = .55 } = {}) => limb({ x: k * .085, toX: k * out, z, len, r: curve(r), arc: 1, flatY });
/** Hard plates that sit on a sleeve or leg: [u0, u1] ranges. */
const over = (p, s, ranges, style, { lift = .006, v = .17, nv = 6 } = {}) => ranges.forEach(([a, b], i) => dress(p, sub(s, a, b, v, 1 - v, lift), { ...style, seed: `p${i}`, bare: true }, { nu: 2, nv }));
/**
 * A whole outfit. top, arm, leg: styles of the base layer (null: absent). plates: hard layer over all.
 */
export function outfit(p, { top, arm = top, leg = top, shape = {}, armO = {}, legO = {}, back, hands, feet, hood, fine = 6 }) {
  const o = { z: Z0, len: leg ? .6 : .62, w: SOFT, dome: .1, neck: .07, ...shape }, s = trunk(p, top, o, { back });
  const arms = [], legs = [];
  for (const k of [-1, 1]) {
    if (arm) { const a = armS(k, armO); dress(p, a, { ...arm, seed: `a${k}` }, { nu: fine, nv: 10 }); arms.push(a); if (hands) mitt(p, k, armO, hands); }
    if (leg) { const l = legS(k, legO); dress(p, l, { ...leg, seed: `l${k}` }, { nu: fine, nv: 10 }); legs.push(l); if (feet) shoe(p, k, legO, feet); }
  }
  if (hood) { const c = dome({ rx: .1, rz: .085, h: .12, z: Z0 - .075, y: 0 }); dress(p, sub(c, 0, 1, 0, 1), hood, { nu: 5, nv: 10 }); }
  return { s, arms, legs, o };
}
function mitt(p, k, { len = .5, out = .33 } = {}, paint) { const x = k * out, z = Z0 + .03 + len; bevel(p, 'glove', [x - .045, .004, z - .015, x + .045, .055, z + .11], .016, paint); bevel(p, 'thumb', [x - k * .07 - .014, .006, z + .005, x - k * .07 + .034, .045, z + .065], .012, paint); }
function shoe(p, k, { len = .74, z = .02, out = .15 } = {}, paint) { const x = k * out, q = z + len; bevel(p, 'boot', [x - .055, 0, q - .03, x + .055, .085, q + .15], .024, paint); bevel(p, 'sole', [x - .058, 0, q + .13, x + .058, .075, q + .165], .012, plasticP(DARK)); }

// --- things put on a torso ----------------------------------------------------------------------

export const zip = (p, s, u0 = .06, u1 = .97, hex = 0xa8adad, lift = .012, v = .5) => bits(s).band(u0, u1, v - .007 / s.sv, v + .007 / s.sv, { t: .003, a: lift, nv: 1, nu: 5 }).tile([[u0, v - .02], [u0, v + .02], [u0 + .05, v + .012], [u0 + .05, v - .012]], .006, lift).put(p, 'front zipper', steelP(hex));
const pocket = (p, s, list, hex, { lift = .01, t = .018, flap = true, mat = clothP } = {}) => { const b = bits(s), f = bits(s); for (const [u, v, h = .14, w = .16] of list) { b.band(u, u + h, v - w / 2, v + w / 2, { t, a: lift, nv: 2 }); if (flap) f.band(u - .01, u + h * .36, v - w / 2 - .01, v + w / 2 + .01, { t: t + .006, a: lift, nv: 2 }); } b.put(p, 'pockets', mat(hex)); f.put(p, 'pocket flaps', mat(shade(hex, .78))); };
export const belt = (p, s, u, hex, { w = .035, lift = .014, buckle = 0xb7b2a2 } = {}) => { bits(s).band(u - w / 2 / s.su, u + w / 2 / s.su, 0, 1, { t: .006, a: lift, nv: 10 }).put(p, 'belt', plasticP(hex)); if (buckle) bits(s).band(u - w * .7 / s.su, u + w * .7 / s.su, .465, .535, { t: .014, a: lift, nv: 1 }).put(p, 'belt buckle', steelP(buckle)); };
const lacing = (p, s, u0, u1, hex, n = 6, lift = .014) => { const b = bits(s); for (let k = 0; k < n; k++) { const a = u0 + (u1 - u0) * k / n, c = u0 + (u1 - u0) * (k + .9) / n; b.strap([[a, .46], [c, .54]], .008, .004, lift).strap([[a, .54], [c, .46]], .008, .004, lift); } b.put(p, 'laces', clothP(hex)); };
const webbing = (p, s, rows, hex, v0 = .16, v1 = .84, lift = .012) => { const b = bits(s); for (const u of rows) b.band(u, u + .025, v0, v1, { t: .005, a: lift, nv: 8 }); b.put(p, 'MOLLE webbing', plasticP(hex)); };
const shoulders = (p, s, style, { w = .07, r = .085, len = .2, y = 0 } = {}) => { for (const k of [-1, 1]) dress(p, limb({ x: k * (.175 + w * .5), toX: k * (.2 + w), z: (Z0 ?? 0) - .005, len, r: curve([[0, r * .72], [.4, r], [1, r * .98]]), arc: .5, y: .006 + y }), style, { nu: 3, nv: 6 }); };
const collar = (p, o, paint, h = .05) => { const z = (o.z ?? Z0) + .012, w = o.neck ?? .07; const s = surf((u, v) => { const a = (v - .5) * Math.PI * 1.9; return V(Math.sin(a) * (w + .012), .02 + h * u + (1 - Math.abs(2 * v - 1)) * .025, z - Math.cos(a) * -.05); }, (u) => V(0, .02 + h * u, z)); panel(p, 'stand collar', s, [1, 10], .01, paint); };

/** Riveted steel tassets over a mail or cloth skirt. */
function skirt(p, style, { z = Z0 + .52, n = 4, len = .17, w0 = .185, w1 = .235, h = .1 } = {}) {
  const s = surf((u, v) => { const t = 2 * v - 1, w = w0 + (w1 - w0) * u; return V(t * w, .012 + h * (1 - .25 * u) * Math.sqrt(Math.max(0, 1 - Math.abs(t) ** 2.6)), z + u * len); }, (u) => V(0, -.4, z + u * len));
  dress(p, s, style, { nu: 3, nv: 10 });
  return s;
}

// --- mail and plate suits -----------------------------------------------------------------------

function mailSuit(p, { g, sleeves = true, legs = true, head = false, long = false, short = false }) {
  const m = { kind: 'mail', g }, body = { ...m, dag: !legs };
  const { s, o } = outfit(p, { top: body, arm: sleeves ? m : null, leg: legs ? m : null, back: mailP(shade(g.steel, .8)), shape: long ? { len: .86, w: COAT, hem: .02 } : { len: short ? .5 : .62, w: SOFT } });
  if (head) coifFlat(p, g);
  for (const v of [.42, .58]) void v;
  belt(p, s, long ? .5 : .72, g.strap, { lift: .009 });
  collar(p, o, plasticP(g.strap), .025);
  return s;
}
function coifFlat(p, g, z = Z0 - .1) {
  const c = dome({ rx: .1, rz: .1, h: .15, z, cap: .7 });
  dress(p, sub(c, 0, .55, 0, 1), { kind: 'mail', g, dag: false, flat: true, bind: false }, { nu: 6, nv: 12 });
  dress(p, sub(c, .55, 1, .66, 1.34), { kind: 'mail', g, dag: false, flat: true, bind: false }, { nu: 4, nv: 10 });
}
/** Gothic harness: breastplate with faulds, pauldrons, arm and leg plates over an arming layer. */
function plateSuit(p, { g, weight, chest = false, under, nomad = null }) {
  const plate = { kind: 'plate', g, t: { light: .005, mid: .008, heavy: .013 }[weight], flutes: { light: 0, mid: 1, heavy: 3 }[weight] };
  const base = under ?? { kind: 'sewn', base: 'cotton', hex: g.cloth, stitch: false };
  const mark = (s) => { if (weight === 'heavy') dress(p, sub(s, .4, .94, .16, .84, .014), { kind: 'plate', g: { ...g, steel: shade(g.steel, .9) }, t: .01, rivets: true }, { nu: 3, nv: 8 }); };
  if (chest) {
    const o = { z: Z0, len: .5, w: WAIST, dome: .15, neck: .078, ridge: .012 }, s = trunk(p, plate, o, { back: metalP({ ...g, steel: shade(g.steel, .8) }) });
    mark(s); skirt(p, { kind: 'lame', g, n: weight === 'light' ? 2 : 3 }, { z: Z0 + .49, len: weight === 'light' ? .1 : .16, h: .13 });
    if (weight !== 'light') for (const k of [-1, 1]) dress(p, limb({ x: k * .105, toX: k * .125, z: Z0 + .64, len: weight === 'heavy' ? .22 : .16, r: curve([[0, .092], [1, .085]]), arc: .5 }), { ...plate, flutes: 1 }, { nu: 2, nv: 6 });
    shoulders(p, s, { kind: 'lame', g, n: weight === 'heavy' ? 4 : 2 }, { len: weight === 'light' ? .1 : .16, w: .03 });
    for (const k of [-1, 1]) { bits(s).strap([[.02, .5 + k * .33], [.16, .5 + k * .3]], .026, .006, .01).put(p, 'shoulder strap', plasticP(g.strap)); tail(p, k * .18, k * .24, Z0 + .36, g.strap); }
    return s;
  }
  const { arms, legs } = outfit(p, { top: base, shape: { w: WAIST, len: .5 }, back: fabricP('cotton', shade(g.cloth, .8)), fine: 3, hands: metalP(g), feet: metalP(g) });
  const s = torso({ z: Z0, len: .5, w: WAIST, dome: .145, neck: .076, ridge: .012 }); dress(p, s, plate, { nu: 7, nv: 10 }); mark(s);
  skirt(p, { kind: 'lame', g, n: 3 }, { z: Z0 + .49, len: .15, h: .125 });
  shoulders(p, s, { kind: 'lame', g, n: weight === 'heavy' ? 4 : 3 }, { w: .025, len: .17 });
  for (const a of arms) { over(p, a, [[.34, .5], [.62, .98]], plate, { nv: 5 }); over(p, a, [[.49, .63]], { ...plate, flutes: 1, rivets: false }, { lift: .018, nv: 5 }); }
  for (const l of legs) { over(p, l, [[.12, .42], [.56, .98]], plate, { nv: 5 }); over(p, l, [[.41, .57]], { ...plate, flutes: 1, rivets: false }, { lift: .02, nv: 5 }); }
  if (weight === 'heavy') for (const k of [-1, 1]) bevel(p, 'haute-piece', [k * .15 - .008, .09, Z0 - .02, k * .15 + .008, .17, Z0 + .09], .006, metalP(g));
  return { s, arms, legs };
}
/** Powered under-layer: cooling lines and a controller. */
function electronics(p, s, on, list = []) {
  const wire = plasticP(0x24282b), lamp = plasticP(on ? 0x68e0c8 : 0x46585a), o = on ? { glow: true } : {};
  const b = bits(s); for (const k of [-1, 1]) b.strap([[.12, .5 + k * .12], [.3, .5 + k * .2], [.62, .5 + k * .16], [.93, .5 + k * .24]], .012, .008, .012); b.band(.66, .82, .42, .58, { t: .02, a: .012, nv: 2 }); b.put(p, 'cooling lines and controller', wire);
  bits(s).band(.7, .74, .45, .55, { t: .006, a: .032, nv: 1 }).put(p, 'status light', lamp, o);
  for (const l of list) { const c = bits(l); c.strap([[.05, .42], [.35, .46], [.65, .42], [.94, .46]], .011, .009, .008); c.put(p, 'limb cooling line', wire); bits(l).stud(.5, .42, .01, .01, .012).put(p, 'limb sensor', lamp, o); }
}

const FULL = 1.42, HALF = .92;
/** Suit armour made of one material all over, tied at the joints. */
function pieceSuit(p, style, { under = 0x6f6250, strap = LEATHER, mail = null, heavy = false, hands, feet, shape = {}, body = style, ranges = [[[.06, .46], [.58, .96]], [[.08, .44], [.56, .96]]] } = {}) {
  const base = mail ? { kind: 'mail', g: mail } : { kind: 'sewn', base: 'cotton', hex: under, stitch: false };
  const { arms, legs } = outfit(p, { top: base, shape: { w: SOFT }, back: clothP(shade(under, .8)), fine: 3, hands, feet });
  const s = torso({ z: Z0, len: .56, w: SOFT, dome: .128, neck: .078, ...shape });
  dress(p, s, body, { nu: 7, nv: 10 });
  if (heavy) dress(p, sub(s, .16, .84, .14, .86, .016), { ...body, seed: 'second' }, { nu: 4, nv: 8 });
  for (const a of arms) over(p, a, ranges[0], style);
  for (const l of legs) over(p, l, ranges[1], style);
  if (strap) belt(p, s, .84, strap, { lift: heavy ? .02 : .014 });
  return { s, arms, legs };
}

/** Brigandine: vest or coat, with or without lamed shoulders. */
function brigandine(p, id) {
  const g = GRADES[gradeOf(id)], coat = id.includes('coat');
  const o = coat ? { z: Z0, len: .92, w: COAT, dome: .12, hem: .02 } : { z: Z0, len: .6, w: WAIST, dome: .12 };
  const s = trunk(p, { kind: 'brigandine', g, rows: coat ? 13 : 9 }, o, { nv: 12, back: clothP(shade(g.cloth, .75)) });
  const b = bits(s); for (const u of coat ? [.14, .26, .38, .5] : [.18, .38, .58, .78]) b.band(u, u + .024, .42, .58, { t: .006, a: .016, nv: 2 }); b.put(p, 'front buckle straps', plasticP(g.strap));
  const c = bits(s); for (const u of coat ? [.14, .26, .38, .5] : [.18, .38, .58, .78]) c.band(u - .008, u + .032, .485, .52, { t: .009, a: .02, nv: 1 }); c.put(p, 'buckles', steelP(g.rivet));
  if (coat) bits(s).band(.62, 1, .492, .508, { t: .004, a: .014, nv: 1, nu: 3 }).put(p, 'riding slit', flat(shade(g.cloth, .4)));
  if (id.includes('shoulders')) shoulders(p, s, { kind: 'lame', g, n: 4 }, { len: .2, w: .05, r: .09 });
}
/** Aketon (arming jack), gambeson (greatcoat), their vests and thin-sleeved cuts. */
function padded(p, id) {
  const cloth = clothOf(id), hex = CLOTHS[cloth], coat = id.startsWith('gambeson'), vest = id.includes('vest'), thin = id.includes('thinsleeved'), dark = shade(hex, .5);
  const q = { kind: 'quilt', cloth, w: coat ? .055 : .04, puff: coat ? .016 : .009, cross: cloth === 'canvas' ? 7 : cloth === 'nylon' ? 5 : 0 };
  const o = { len: coat ? .98 : .66, w: coat ? COAT : SOFT, dome: coat ? .125 : .1, hem: .015 };
  const { s, arms } = outfit(p, { top: q, arm: vest ? null : { ...q, w: thin ? .03 : q.w, puff: thin ? .004 : q.puff, cross: 0 }, leg: null, shape: o, back: fabricP(cloth, shade(hex, .8)), armO: { r: thin ? [[0, .07], [.5, .05], [1, .038]] : coat ? [[0, .095], [.5, .085], [1, .062]] : undefined } });
  lacing(p, s, .1, coat ? .5 : .9, shade(hex, .35), coat ? 5 : 6, .018);
  collar(p, { ...o, z: Z0, neck: .07 }, fabricP(cloth, shade(hex, .85)), .05);
  if (coat) { belt(p, s, .5, 0x5b3a27, { lift: .02 }); bits(s).band(.6, 1, .485, .515, { t: .004, a: .014, nv: 1, nu: 3 }).put(p, 'skirt vent', flat(dark)); }
  if (vest) { for (const k of [0, 1]) bits(s).band(.02, .3, k ? .95 : 0, k ? 1 : .05, { t: .012, a: .006, nv: 1, nu: 3 }).put(p, 'bound arm hole', plasticP(0x5b3a27)); }
  if (id === 'gambeson') { const b = bits(arms[1]); b.band(.44, .6, .34, .66, { t: .006, a: .014, nv: 3 }); b.put(p, 'mended patch', clothP(0x74664c)); }
}

// --- survivor wear ------------------------------------------------------------------------------

const SURV = {
  survivor: { hex: 0x5c5647, pad: 0x3d4038, base: 'nylon' }, lsurvivor: { hex: 0x7a8058, pad: 0x5d6346, base: 'wool' }, hsurvivor: { hex: 0x3d4146, pad: 0x9a8748, base: 'canvas' },
  wsurvivor: { hex: 0x5d6673, pad: 0x3e454f, base: 'canvas', fur: 0xb39a78 }, wsurvivor_nofur: { hex: 0x5d6673, pad: 0x3e454f, base: 'canvas', fur: 0xc98fa0 }, fsurvivor: { hex: 0x8f8a55, pad: 0xb0562e, base: 'nomex' }, h20survivor: { hex: 0x2f3a44, pad: 0x3f7f8c, base: 'nylon' },
};
export const survOf = (id) => SURV[(id.match(/[a-z0-9]*survivor/)?.[0] ?? 'survivor') + (id.includes('nofur') ? '_nofur' : '')];
function jumpsuit(p, id) {
  const c = survOf(id), heavy = id.startsWith('hs'), light = id.startsWith('ls');
  const st = soft(c.hex, c.base, { stitchHex: shade(c.hex, 1.35) });
  const { s, arms, legs, o } = outfit(p, { top: st, back: fabricP(c.base, shade(c.hex, .8)), armO: { r: light ? [[0, .066], [.5, .054], [1, .042]] : c.fur ? [[0, .09], [.5, .08], [1, .064]] : undefined } });
  zip(p, s, .1, .96, heavy ? 0xb8a24c : 0xa8adad);
  if (heavy) bits(s).band(.08, .97, .52, .58, { t: .008, a: .008, nv: 1, nu: 4 }).put(p, 'sealed storm flap', plasticP(c.pad)); 
  pocket(p, s, light ? [[.24, .32], [.24, .68]] : [[.22, .3], [.22, .7], [.72, .28], [.72, .72]], c.pad);
  for (const a of arms) { bits(a).band(.42, .62, .32, .68, { t: heavy ? .016 : .009, a: .006, nv: 3 }).put(p, 'elbow reinforcement', plasticP(c.pad)); if (heavy) hems(p, a, plasticP(0xb8a24c), { ends: [1], w: .025, t: .01, nv: 10, name: 'sealed cuff' }); }
  for (const l of legs) { bits(l).band(.42, .62, .3, .7, { t: heavy ? .018 : .01, a: .006, nv: 3 }).put(p, 'knee reinforcement', plasticP(c.pad)); if (!light) bits(l).band(.14, .32, .55, .8, { t: .018, a: .006, nv: 2 }).put(p, 'cargo pocket', clothP(c.pad)); if (heavy) hems(p, l, plasticP(0xb8a24c), { ends: [1], w: .025, t: .01, nv: 10, name: 'sealed ankle' }); }
  if (c.fur) { collarFur(p, o, c.fur); for (const l of [...arms, ...legs]) hems(p, l, furP(c.fur), { ends: [1], w: .04, t: .014, nv: 10, name: 'fur lined cuff' }); } else collar(p, o, fabricP(c.base, shade(c.hex, .8)), heavy ? .06 : .035);
  belt(p, s, .66, shade(c.pad, .7));
}
const collarFur = (p, o, hex) => { for (let k = -4; k <= 4; k++) { const a = k * .36; blob(p, 'fur collar', [.028, .03, .026], [Math.sin(a) * (o.neck ?? .07) * 1.15, .07 + Math.cos(a) * .03, (o.z ?? Z0) + .02 + Math.cos(a) * .05], furP(hex), {}, 3, 6); } };
/** A plate vest worn over a jumpsuit of leather, Nomex, neoprene or cloth. */
function comboSuit(p, id) {
  const kind = id.match(/^(h20|[a-z]?)survivor/)[1], c = { '': { hex: 0x5a3c2a, vest: 0x3f463a, base: 'leather' }, h: { hex: 0x3b2c25, vest: 0x2f3338, base: 'leather', plated: true }, l: { hex: 0x6f7552, vest: 0x3f463a, base: 'cotton' }, w: { hex: 0x6a4a35, vest: 0x46505c, base: 'leather', fur: id.includes('nofur') ? 0xc98fa0 : 0xc2ab88 }, f: { hex: 0x8f8a55, vest: 0x9c4b2b, base: 'nomex' }, h20: { hex: 0x2b343c, vest: 0x3f7f8c, base: 'nylon' } }[kind];
  const { arms, legs, o } = outfit(p, { top: soft(c.hex, c.base), back: fabricP('cotton', shade(c.hex, .8)), feet: undefined });
  const v = torso({ z: Z0 + .035, len: .47, w: [[0, .115], [.25, .12], [.45, .195], [1, .19]], dome: .14, neck: .075 });
  dress(p, v, { kind: 'sewn', base: 'nylon', hex: c.vest, stitch: false }, { nu: 5, nv: 10 });
  webbing(p, v, [.42, .54, .66, .78], shade(c.vest, 1.3), .2, .8, .004);
  pocket(p, v, [[.6, .3, .26], [.6, .5, .26], [.6, .7, .26]], shade(c.vest, .85), { mat: plasticP });
  for (const k of [-1, 1]) bits(v).strap([[.02, .5 + k * .36], [.3, .5 + k * .34]], .03, .006, .006).put(p, 'shoulder strap', plasticP(shade(c.vest, .7)));
  const pad = kind === 'h' ? { kind: 'plate', g: GRADES.iron, rivets: true } : { kind: 'sewn', base: 'nylon', hex: shade(c.vest, .9), stitch: false };
  for (const a of arms) over(p, a, kind === 'h' ? [[.1, .4], [.6, .95]] : [[.45, .6], [.66, .92]].slice(0, kind === 'l' ? 1 : 2), pad, { v: .24, nv: 4 });
  for (const l of legs) over(p, l, kind === 'h' ? [[.12, .4], [.46, .56], [.6, .95]] : [[.42, .56], [.62, .92]].slice(0, kind === 'l' ? 1 : 2), pad, { v: .24, nv: 4 });
  if (c.fur) { collarFur(p, o, c.fur); for (const l of [...arms, ...legs]) hems(p, l, furP(c.fur), { ends: [1], w: .045, t: .015, nv: 10, name: 'fur lining turned out' }); } else collar(p, o, plasticP(shade(c.hex, .75)), .035);
  if (kind === 'h20') for (const l of [...arms, ...legs]) bits(l).band(.05, .95, .74, .8, { t: .006, nv: 1, nu: 4 }).put(p, 'neoprene side stripe', plasticP(0x3f7f8c));
  if (kind === 'f') for (const l of [...arms, ...legs]) bits(l).band(.78, .84, 0, 1, { t: .007, nv: 10 }).put(p, 'reflective band', steelP(0xd9dc9a));
}
/** Jackets and vests with plates fixed on. */
function moddedJacket(p, id) {
  const jean = id.includes('jean'), vest = id.startsWith('vest'), g = id.endsWith('_ch') ? GRADES.ch : GRADES.lc, hex = jean ? 0x557598 : 0x2f2d2f;
  const { s, arms, o } = outfit(p, { top: jean ? soft(hex, 'denim', { stitchHex: 0xc99a55 }) : { kind: 'sewn', hex, stitchHex: 0x5a5658 }, arm: vest ? null : undefined, leg: null, shape: { len: jean ? .54 : .58, w: SOFT }, back: jean ? fabricP('denim', shade(hex, .8)) : plasticP(shade(hex, .8)) });
  zip(p, s, .1, .98, 0xc0c4c4, .01, jean ? .5 : .43);
  if (jean) { const b = bits(s); for (const u of [.2, .4, .6, .8]) b.stud(u, .47, .008, .006, .012); b.put(p, 'brass buttons', steelP(0xc4a255)); }
  for (const k of [-1, 1]) bits(s).tile([[.12, .5 + k * .03], [.02, .5 + k * .24], [.12, .5 + k * .3], [.34, .5 + k * .04]], .009, .008).put(p, 'lapel', jean ? fabricP('denim', shade(hex, .75)) : plasticP(0x3d3a3d));
  if (id.endsWith('bone')) {
    const bone = plasticP(0xdccfae), b = bits(s), e = bits(s);
    for (const k of [-1, 1]) for (let i = 0; i < 6; i++) b.strap([[.34 + i * .1, .5 + k * .05], [.3 + i * .1, .5 + k * .18], [.36 + i * .1, .5 + k * .32]], .02, .012, .008);
    b.put(p, 'carved rib bones', bone); for (let i = 0; i < 7; i++) e.stud(.3 + i * .1, .5, .014, .02, .008); e.put(p, 'carved vertebrae', plasticP(0xc4b48c));
    for (const a of arms) { const c = bits(a); c.strap([[.1, .5], [.42, .5]], .034, .015, .006).strap([[.56, .44], [.92, .46]], .02, .013, .006).strap([[.56, .56], [.92, .54]], .02, .013, .006); c.put(p, 'carved arm bones', bone); const f = bits(a); for (const u of [.16, .24, .32, .64, .74, .84]) f.band(u, u + .018, .46, .54, { t: .004, a: .018, nv: 1 }); f.put(p, 'incised patterns', plasticP(0x6d3b36)); }
  } else if (id.endsWith('tire')) {
    dress(p, sub(s, .3, .9, .1, .4, .01), { kind: 'tire', ties: false }, { nu: 3, nv: 3 }); dress(p, sub(s, .3, .9, .6, .9, .01), { kind: 'tire', ties: false }, { nu: 3, nv: 3 });
    for (const a of arms) over(p, a, [[.04, .4], [.6, .94]], { kind: 'tire', ties: false }, { v: .24, nv: 5 });
  } else {
    const plate = { kind: 'plate', g, rim: true, flutes: 0 };
    for (const q of [[.34, .6, .1, .38], [.34, .6, .62, .9], [.66, .92, .12, .4], [.66, .92, .6, .88]]) dress(p, sub(s, ...q, .01), plate, { nu: 1, nv: 3 });
    for (const a of arms) over(p, a, [[.05, .22], [.26, .42], [.62, .9]], plate, { v: .28, nv: 4, lift: .009 });
  }
  if (!jean) belt(p, s, .96, 0x252325, { lift: .012 }); collar(p, o, jean ? fabricP('denim', shade(hex, .75)) : plasticP(0x3d3a3d), .035);
}

// --- vests and cuirasses ------------------------------------------------------------------------

function carrier(p, { hex, w = CUT, len = .5, molle = true, word, wordHex = 0xe3c23c, pouches = [], cummer = true, steel, dome: d = .13, zipTop = false, thick = .018 }) {
  const o = { z: -.25, len, w, dome: d, neck: .07, scoop: .06 }, s = torso(o), dark = shade(hex, .72);
  panel(p, 'padded front panel', s, [6, 10], thick, fabricP('nylon', hex)); panel(p, 'padded back panel', torsoBack(o), [3, 6], .014, fabricP('nylon', dark));
  hems(p, s, plasticP(dark), { sides: true, w: .014, t: .005, nv: 10, nu: 6, name: 'bound edge' });
  if (molle) webbing(p, s, [.36, .46, .56, .66, .76, .86], shade(hex, 1.28), .2, .8, 0);
  for (const k of [-1, 1]) { bits(s).strap([[0, .5 + k * .33], [.12, .5 + k * .33], [.26, .5 + k * .33]], .042, .01).put(p, 'padded shoulder strap', plasticP(dark)); bits(s).band(.2, .25, .5 + k * .33 - .07, .5 + k * .33 + .07, { t: .018, nv: 2 }).put(p, 'strap buckle', plasticP(0x1f2224)); }
  if (cummer) for (const k of [0, 1]) bits(s).band(.56, .86, k ? .84 : -0, k ? 1 : .16, { t: .02, nv: 2 }).put(p, 'cummerbund', plasticP(dark));
  if (word) sign(p, s, [.3, .5, .3, .7], word, wordHex, shade(hex, .7));
  if (pouches.length) pocket(p, s, pouches, shade(hex, 1.16), { lift: .004, t: .032, mat: plasticP });
  if (steel) { dress(p, sub(s, .24, .92, .24, .76, .006), { kind: 'plate', g: steel, flutes: 0 }, { nu: 4, nv: 6 }); for (const k of [-1, 1]) bits(s).strap([[.2, .5 + k * .16], [.96, .5 + k * .16]], .028, .012, .006).put(p, 'plate retaining strap', plasticP(dark)); }
  return s;
}
function cuirass(p, style, { o = {}, back, straps, pteruges, waist } = {}) {
  const q = { z: -.27, len: .52, w: WAIST, dome: .16, neck: .08, scoop: .07, ...o }, s = trunk(p, style, q, { back });
  if (straps) for (const k of [-1, 1]) { bits(s).strap([[.01, .5 + k * .34], [.18, .5 + k * .31]], .03, .008, .008).put(p, 'shoulder strap', plasticP(straps)); bits(s).band(.14, .19, .5 + k * .31 - .05, .5 + k * .31 + .05, { t: .016, nv: 1 }).put(p, 'strap plate', steelP(0xc0b596)); for (const z of [.02, .14]) tail(p, k * .17, k * .235, z, straps); }
  if (waist) belt(p, s, .93, waist, { lift: .01 });
  if (pteruges) { const e = skirt(p, { kind: 'sewn', hex: pteruges, stitch: false }, { z: q.z + q.len - .02, len: .15, h: .12 }), b = bits(e); for (let k = 0; k < 11; k++) b.band(.05, 1, (k + .1) / 11, (k + .9) / 11, { t: .009, nv: 1, nu: 2 }); b.put(p, 'leather pteruges', plasticP(shade(pteruges, 1.25))); const c = bits(e); for (let k = 0; k < 11; k++) c.stud(.86, (k + .5) / 11, .01, .006, .009); c.put(p, 'pteruges studs', steelP(0xc4a255)); }
  return s;
}
const pecs = (p, s, g) => { const b = bits(s); for (const k of [-1, 1]) b.strap([[.24, .5 + k * .03], [.42, .5 + k * .07], [.46, .5 + k * .22], [.34, .5 + k * .32]], .013, .008, .002); b.strap([[.46, .5], [.9, .5]], .01, .006); for (const u of [.6, .73]) b.strap([[u, .4], [u + .02, .5], [u, .6]], .01, .006); b.put(p, 'modelled musculature', metalP({ steel: shade(g.steel, 1.16) })); };

function mirror(p, id) {
  const g = GRADES[gradeOf(id)], crude = g === GRADES.lc, s = torso({ z: -.27, len: .52, w: WAIST, dome: .09, neck: .08 }), b = bits(s), polished = steelP(shade(g.steel, 1.22));
  if (crude) dress(p, sub(s, .3, .86, .26, .74, .004), { kind: 'sheet', g, seam: false }, { nu: 2, nv: 4 });
  else {
    const f = s.at(.55, .5, .004); cyl(p, 'round mirror plate', 'y', [f.x, f.y + .006, f.z], .125, .018, 18, polished); cyl(p, 'raised ring', 'y', [f.x, f.y + .017, f.z], .096, .01, 18, steelP(g.rivet)); cyl(p, 'polished boss', 'y', [f.x, f.y + .026, f.z], .078, .012, 16, polished, {}, .05);
    const e = bits(s); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; e.stud(.55 + Math.sin(a) * .215, .5 + Math.cos(a) * .24, .008, .01, .022); } e.put(p, 'engraved studs', steelP(g.rivet));
  }
  const rows = crude ? [[.06, .24, .28, .72]] : [[.05, .25, .3, .7], [.86, 1, .3, .7]];
  for (const q of [...rows, [.32, .82, .0, .2], [.32, .82, .8, 1]]) dress(p, sub(s, ...q, .002), { kind: crude ? 'sheet' : 'plate', g: crude ? g : { ...g, steel: shade(g.steel, 1.12) }, seam: false, rivets: true }, { nu: 2, nv: 3 });
  for (const u of [.4, .72]) b.strap([[u, .16], [u, .3]], .024, .005, .004).strap([[u, .7], [u, .84]], .024, .005, .004);
  for (const k of [-1, 1]) b.strap([[0, .5 + k * .34], [.14, .5 + k * .27], [.36, .5 + k * .16]], .026, .005, .004);
  b.put(p, 'joining straps', plasticP(g.strap));
  panel(p, 'rear plate', sub(torsoBack({ z: -.27, len: .52, w: WAIST, dome: .09, neck: .08 }), .1, .95, .06, .94), [2, 5], .012, metalP({ ...g, steel: shade(g.steel, .8) }));
}

function samurai(p) {
  const lac = 0xa33f38, iron = { steel: 0x33333a, rivet: 0xc4a255, strap: lac, cloth: 0x7c2f2b };
  const rows = (s, n, nv) => { const b = bits(s), c = bits(s); for (let k = 0; k < n; k++) { b.band(k / n, (k + 1.05) / n, 0, 1, { t: .006, a: .002, b: .011, nv }); for (let j = 0; j < nv * 2; j++) c.band((k + .2) / n, (k + .85) / n, (j + .3) / nv / 2, (j + .7) / nv / 2, { t: .004, a: .011, nv: 1 }); } b.put(p, 'lacquered kozane rows', steelP(iron.steel)); c.put(p, 'red silk lacing', clothP(lac)); };
  const { arms, legs } = outfit(p, { top: soft(0x3b4a68, 'cotton', { stitch: false }), shape: { w: SOFT, len: .5 }, back: clothP(0x2d3a54), hands: plasticP(0x33333a) });
  const s = torso({ z: Z0, len: .5, w: WAIST, dome: .14, neck: .078 }); panel(p, 'cuirass backing', s, [6, 10], .008, plasticP(0x2b2b30)); rows(sub(s, .34, 1, 0, 1), 5, 7);
  bits(s).band(.14, .34, .16, .84, { t: .01, nv: 8 }).put(p, 'printed leather breast', plasticP(0xb99a55));
  for (const k of [-1, 1]) { const o = limb({ x: k * .255, z: Z0 - .03, len: .3, r: .098, arc: .3, flatY: 1.05, y: .055 }); panel(p, 'ō-sode shoulder guard', o, [2, 4], .008, plasticP(0x2b2b30)); rows(o, 6, 3); bits(o).band(-0, .08, 0, 1, { t: .014, nv: 4 }).put(p, 'gilt top plate', steelP(0xc4a255)); }
  for (const k of [-1, 0, 1]) { const t = limb({ x: k * .15, z: Z0 + .5, len: .24, r: .085, arc: .42, flatY: .9, y: .04 - Math.abs(k) * .02 }); panel(p, 'kusazuri backing', t, [2, 4], .006, plasticP(0x2b2b30)); rows(t, 4, 3); }
  for (const a of arms) over(p, a, [[.55, .95]], { kind: 'splint', g: iron }, { nv: 6 }); for (const l of legs) over(p, l, [[.5, .95]], { kind: 'splint', g: iron }, { nv: 6 });
  belt(p, s, .97, 0xc4a255, { lift: .02, buckle: 0 });
}
function lorica(p) {
  const g = { steel: 0xa9adae, rivet: 0xb8934a, strap: LEATHER, cloth: 0x8c3a34 };
  const s = cuirass(p, { kind: 'sewn', base: 'cotton', hex: g.cloth, stitch: false }, { back: metalP({ ...g, steel: 0x868b8d }) }), b = bits(s), b2 = bits(s), c = bits(s), d = bits(s);
  for (let k = 0; k < 6; k++) { (k % 2 ? b : b2).band(.36 + k * .105, .36 + k * .105 + .118, 0, 1, { t: .006, a: .003, b: .017, nv: 10 }); c.band(.385 + k * .105, .42 + k * .105, .47, .53, { t: .01, a: .012, nv: 1 }); }
  for (const k of [0, 1]) b.band(.1, .36, k ? .56 : .04, k ? .96 : .44, { t: .008, a: .004, nv: 4 });
  for (const v of [.2, .8]) for (const u of [.16, .28]) d.stud(u, v, .012, .008, .012); d.strap([[.25, .44], [.25, .56]], .012, .006, .012);
  b.put(p, 'iron girdle hoops', metalP(g)); b2.put(p, 'iron girdle hoops', metalP({ ...g, steel: shade(g.steel, .78) })); c.put(p, 'brass hoop ties', steelP(g.rivet)); d.put(p, 'brass rosettes and hinge', steelP(g.rivet));
  for (const k of [-1, 1]) dress(p, limb({ x: k * .185, toX: k * .215, z: -.29, len: .2, r: curve([[0, .062], [.3, .085], [1, .08]]), arc: .5, y: .02 }), { kind: 'lame', g, n: 4 }, { nv: 6 });
}

/** Hub 01 mantle: chest shell and shoulder caps. */
function mantle(p, id) {
  const c = hubOf(id), st = { kind: 'polymer', cloth: 'nylon', ...c, n: id.includes('rubber') ? 5 : 3 }, s = trunk(p, st, { z: Z0, len: .42, w: [[0, .15], [.3, .15], [.6, .2], [1, .175]], dome: .14 }, { back: plasticP(shade(c.hex, .75)) });
  shoulders(p, s, { ...st, n: id.includes('rubber') ? 4 : 2 }, { len: .24, w: .06, r: .098 });
  collar(p, { z: Z0, neck: .078 }, plasticP(c.accent), .05);
  for (const k of [-1, 1]) { bits(s).strap([[.05, .5 + k * .34], [.4, .5 + k * .3], [.96, .5 + k * .32]], .026, .008, .014).put(p, 'webbing strap', plasticP(0x1f2326)); bits(s).band(.62, .72, .5 + k * .31 - .06, .5 + k * .31 + .06, { t: .016, a: .012, nv: 1 }).put(p, 'quick buckle', plasticP(c.accent)); }
}
/** Hub 01 poncho, brown and blue, with the white seal. */
function poncho(p, { anchor, on }) {
  const s = surf((u, v) => { const t = 2 * v - 1, w = .2 + .22 * Math.sin(Math.min(1, u * 1.35) * Math.PI / 2); return V(t * w, .016 + .1 * (1 - u * .5) * Math.sqrt(Math.max(0, 1 - Math.abs(t) ** 2.4)), -.42 + (Math.abs(t) < .22 ? .06 * Math.sqrt(1 - (t / .22) ** 2) : .1 * (Math.abs(t) - .22)) * (1 - u) + u * (.84 - .14 * t * t)); }, (u) => V(0, -.4, -.42 + u * .84));
  panel(p, 'aramid poncho', s, [7, 12], .012, clothP(0x7c5f42)); const b = bits(s); b.band(.36, .5, 0, 1, { t: .003, nv: 12, nu: 1 }).band(.78, .86, 0, 1, { t: .003, nv: 12 }); b.put(p, 'blue stripes', clothP(0x3f6088));
  const seal = (u, v) => { const q = s.at(u, v, .004); cyl(p, 'white seal of Hub 01', 'y', [q.x, q.y, q.z], .05, .008, 14, plasticP(0xe9e9e2)); cyl(p, 'seal mark', 'y', [q.x, q.y + .005, q.z], .026, .006, 6, plasticP(0x3f6088)); };
  if (!anchor) { seal(.26, .5); pocket(p, s, [[.55, .3, .13, .13], [.55, .5, .13, .13], [.55, .7, .13, .13]], 0x5b4631); for (const k of [-1, 1]) { const q = s.at(.62, .5 + k * .38, .03); cyl(p, 'waterproof dry bag', 'z', [q.x, q.y, q.z], .036, .13, 10, plasticP(0x2f4c6e)); } bits(s).band(.52, .54, 0, 1, { t: .008, nv: 12 }).put(p, 'waist drawstring', clothP(0xd8cba6)); return; }
  seal(.8, .28);
  for (const k of [-1, 1]) { const c = bits(s); for (let i = 0; i < 4; i++) c.band(.04 + i * .1, .125 + i * .1, .5 + k * .25 - .07, .5 + k * .25 + .07, { t: .014, a: .003, nv: 2 }); c.put(p, 'ceramic plate skeleton', plasticP(0xd4d3c8)); }
  const q = s.at(.5, .5, 0); bits(s).tile([[.3, .36], [.3, .64], [.36, .68], [.36, .32]], .05, 0).put(p, 'lifted fabric fold', clothP(0x684f37));
  cyl(p, 'disc-shaped device', 'y', [q.x, q.y + .02, q.z], .1, .04, 18, steelP(0x4c5358)); cyl(p, 'device face', 'y', [q.x, q.y + .043, q.z], .076, .01, 18, plasticP(0x2a2f33)); cyl(p, 'prominent switch and lamp', 'y', [q.x, q.y + .052, q.z], .026, .014, 12, plasticP(on ? 0x6fdce0 : 0x8c4038), on ? { glow: true } : {});
}
/** Hub and XEDRA environmental suits; casual = top tied round the waist. */
function enviro(p, id) {
  const xedra = id.startsWith('xedra'), res = id.includes('resonance'), on = id.endsWith('_on'), a = xedra ? 0x73573d : 0x7c5f42, b2 = xedra ? 0xc0722f : 0x3f6088;
  const st = soft(a, 'nylon', { stitchHex: b2 });
  if (id.endsWith('casual')) {
    for (const k of [-1, 1]) { const l = legS(k, { z: -.36 }); dress(p, l, st, { nu: 6, nv: 10 }); bits(l).band(.08, .94, .62, .74, { t: .005, nv: 1, nu: 4 }).put(p, 'coloured side panel', fabricP('nylon', b2)); bits(l).band(.44, .58, .3, .7, { t: .011, nv: 3 }).put(p, 'knee pad', plasticP(shade(a, .65))); shoe(p, k, { z: -.36 }, plasticP(0x35383a)); }
    for (let i = 0; i < 3; i++) bevel(p, 'folded-down upper half', [-.19 + i * .012, .02 + i * .022, -.44 + i * .02, .19 - i * .012, .11 + i * .012, -.3 + i * .012], .024, fabricP('nylon', i % 2 ? b2 : a));
    for (const k of [-1, 1]) { tube(p, 'sleeve tied at the waist', V(k * .15, .11, -.36), V(k * .02, .14, -.31), .035, .03, 8, fabricP('nylon', a)); tube(p, 'hanging sleeve end', V(k * .02, .13, -.3), V(k * .075, .1, -.06), .032, .026, 8, fabricP('nylon', b2)); }
    blob(p, 'sleeve knot', [.05, .034, .04], [0, .145, -.31], fabricP('nylon', a), {}, 4, 8); return;
  }
  const { s, arms, legs, o } = outfit(p, { top: st, back: fabricP('nylon', shade(a, .8)), hands: plasticP(0x35383a), feet: plasticP(0x35383a), hood: res ? { kind: 'sewn', base: 'nylon', hex: a, stitch: false } : undefined });
  bits(s).band(.08, .3, .08, .92, { t: .004, nv: 10 }).put(p, 'blue yoke', fabricP('nylon', b2)); zip(p, s, .1, .97, 0xc8cccc);
  for (const l of [...arms, ...legs]) bits(l).band(.1, .94, .66, .78, { t: .005, nv: 1, nu: 4 }).put(p, 'blue side panel', fabricP('nylon', b2));
  for (const x of arms) { const q = x.at(.18, .5, .003); cyl(p, 'white seal of Hub 01', 'y', [q.x, q.y, q.z], .032, .008, 12, plasticP(0xe9e9e2)); }
  pocket(p, s, [[.74, .28], [.74, .72]], shade(a, .8), { mat: plasticP }); if (!res) collar(p, o, fabricP('nylon', b2), .04);
  if (res) { const g = plasticP(on ? 0x7fe07a : 0x4d5a44), q = on ? { glow: true } : {}; bits(s).band(.36, .62, .3, .7, { t: .05, a: .004, nv: 4 }).put(p, 'large battery pack', plasticP(0x3a4045)); bits(s).band(.42, .46, .36, .64, { t: .006, a: .054, nv: 2 }).put(p, 'charge strip', g, q); for (const l of [...arms, ...legs]) { bits(l).strap([[.02, .36], [.25, .44], [.5, .34], [.75, .46], [.96, .38]], .016, .012, .003).put(p, 'snaking alien wiring', plasticP(0x4d3f63)); const c = bits(l); for (const u of [.25, .5, .75]) c.stud(u, .4, .013, .014, .01); c.put(p, 'node', g, q); } for (const k of [-1, 1]) bits(s).strap([[.4, .5 + k * .2], [.2, .5 + k * .36], [.04, .5 + k * .3]], .018, .014, .004).put(p, 'shoulder wiring', plasticP(0x4d3f63)); }
  if (res) bevel(p, 'hood window', [-.06, .05, Z0 - .172, .06, .1, Z0 - .15], .01, plasticP(0x9fc4c8), { glass: true });
}

// --- powered frames -----------------------------------------------------------------------------

/** Rigid skeletal suits: utility frames, combat exoskeletons and RM13. */
function frame(p, { hex, joint, thick = 0, undersuit, on, helmet, glow = 0x77d7e8, engine, battery, wreck }) {
  const rail = metalP({ steel: hex }), dk = plasticP(joint), g = plasticP(on ? glow : shade(glow, .4)), q = on ? { glow: true } : {};
  if (undersuit) { const st = soft(undersuit, 'nylon'); outfit(p, { top: st, back: fabricP('nylon', shade(undersuit, .8)), shape: { len: .56, dome: .1 }, hands: plasticP(shade(undersuit, .7)), feet: plasticP(shade(undersuit, .7)), fine: 4, legO: { out: .17 } }); }
  const o = { z: Z0, len: .5, w: WAIST, dome: .14 }, s = torso(o), b = bits(s), y = undersuit ? .055 : .035;
  for (const k of [-1, 1]) b.strap([[.03, .5 + k * .3], [.3, .5 + k * .34], [.62, .5 + k * .3], [.98, .5 + k * .34]], .036, .026, .004); b.band(.92, 1, 0, 1, { t: .026, a: .004, nv: 10 }).band(.3, .38, .16, .84, { t: .024, a: .004, nv: 8 }); b.put(p, 'torso frame', rail);
  if (!undersuit) panel(p, 'back frame plate', sub(torsoBack(o), .05, 1, .2, .8), [2, 4], .02, rail);
  const seg = (a, c, r = .02) => tube(p, 'frame strut', V(...a), V(...c), r, r * .85, 6, rail), disc = (x, yy, z, r = .042, k = 1) => { cyl(p, 'joint motor', 'x', [x, yy, z], r, .04, 12, dk); cyl(p, 'joint cap', 'x', [x + k * .023, yy, z], r * .5, .008, 10, g, q); };
  for (const k of [-1, 1]) {
    const sh = [k * .245, .075, Z0 + .05], el = [k * .315, y + .02, Z0 + .3], wr = [k * .37, y, Z0 + .55], hp = [k * .205, .07, Z0 + .53], kn = [k * .215, y + .025, .32], an = [k * .225, y, .7];
    seg([k * .15, .1, Z0 + .05], sh, .026); seg(sh, el); seg(el, wr); seg(hp, kn, .024); seg(kn, an, .022);
    disc(sh[0] + k * .01, sh[1], sh[2], .052, k); disc(el[0] + k * .012, el[1], el[2], .036, k); disc(hp[0] + k * .012, hp[1], hp[2], .054, k); if (!(wreck && k > 0)) disc(kn[0] + k * .012, kn[1], kn[2], .044, k);
    for (const [a, c, t] of [[sh, el, .5], [el, wr, .6], [hp, kn, .45], [kn, an, .55]]) { const m = a.map((v, i) => v + (c[i] - v) * t); bevel(p, 'limb cuff', [Math.min(m[0] - k * .13, m[0] + k * .012), .012, m[2] - .026, Math.max(m[0] - k * .13, m[0] + k * .012), m[1] + .055, m[2] + .026], .014, dk); }
    if (!undersuit) { bevel(p, 'grip hand', [wr[0] - .05, .008, wr[2], wr[0] + .03, .05, wr[2] + .1], .012, dk); }
    bevel(p, 'foot plate', [an[0] - k * .03 - .06, 0, an[2] - .02, an[0] - k * .03 + .06, .035, an[2] + .19], .012, rail);
    if (thick) { const st = { kind: 'exo', thick, hex, accent: shade(hex, .75), n: 1 }; dress(p, limb({ x: k * .24, toX: k * .265, z: Z0 - .01, len: .16, r: curve([[0, .07], [.4, .1], [1, .1]]), arc: .5, y: .03 }), st, { nu: 2, nv: 6 }); }
  }
  if (thick) dress(p, sub(s, .1, .9, .1, .9, .012), { kind: 'exo', thick: thick * .8, hex, accent: shade(hex, .75), n: 2 }, { nu: 3, nv: 8 });
  bits(s).band(.44, .56, .42, .58, { t: .012, a: thick ? thick * 1.5 + .02 : .02, nv: 2 }).put(p, 'status panel', g, q);
  if (engine) { bevel(p, 'combustion engine', [-.1, .1, Z0 + .22, .1, .22, Z0 + .4], .02, metalP({ steel: 0x5e6468 })); for (let k = 0; k < 4; k++) bevel(p, 'cooling fin', [-.108, .12 + k * .024, Z0 + .235, .108, .13 + k * .024, Z0 + .385], .003, steelP(0x9aa0a2)); tube(p, 'exhaust pipe', V(.1, .16, Z0 + .3), V(.17, .22, Z0 + .16), .018, .018, 8, steelP(0x8a5a3c)); cyl(p, 'fuel tank', 'x', [0, .17, Z0 + .16], .05, .17, 12, plasticP(0xa33c33)); }
  if (battery) { bevel(p, 'battery pack', [-.1, .1, Z0 + .2, .1, .19, Z0 + .42], .014, plasticP(0xc99a2e)); for (const x of [-.05, .05]) bevel(p, 'terminal', [x - .014, .185, Z0 + .22, x + .014, .205, Z0 + .26], .004, steelP(0xb0b4b4)); bevel(p, 'charge gauge', [-.07, .186, Z0 + .34, .07, .194, Z0 + .38], .003, g, q); }
  if (helmet) { const c = dome({ rx: .105, rz: .12, h: .19, z: Z0 - .15, cap: .6 }); panel(p, 'sealed helmet', c, [6, 12], .01, metalP({ steel: helmet })); bits(c).band(.4, .66, .33, .67, { t: .01, nv: 6, nu: 2 }).put(p, 'visor', plasticP(on ? glow : 0x2b3a40), q); bits(c).band(.76, .96, .42, .58, { t: .024, nv: 2 }).put(p, 'filter housing', dk); if (wreck) bits(c).strap([[.42, .4], [.5, .5], [.62, .55]], .006, .003, .011).put(p, 'cracked visor', plasticP(0xd9dedb)); }
  if (wreck) { for (const [x, z] of [[.1, -.1], [-.12, .3], [.18, .12]]) { tube(p, 'severed cable', V(x, .1, z), V(x + .05, .14, z + .06), .008, .006, 5, plasticP(0xa33c33)); tube(p, 'severed cable', V(x + .05, .14, z + .06), V(x + .1, .09, z + .07), .006, .005, 5, plasticP(0xc99a2e)); } for (const [u, v] of [[.4, .3], [.7, .64], [.55, .5]]) bits(s).tile([[u, v - .05], [u - .05, v + .03], [u + .06, v + .07], [u + .1, v - .02]], .004, .03).put(p, 'tear and scorch', flat(0x1d1c1b)); }
}
function rm13(p, id) {
  const on = id.endsWith('_on'), st = { kind: 'plate', g: { steel: 0x2c2f35, rivet: 0x5a6068, strap: 0x1f2124, cloth: 0x202226 }, rivets: false }, glow = plasticP(on ? 0xd6493d : 0x4d2826), q = on ? { glow: true } : {};
  const { s, arms, legs } = pieceSuit(p, st, { under: 0x24262a, strap: null, hands: plasticP(0x1d1f22), feet: plasticP(0x1d1f22), body: st });
  shoulders(p, s, { ...st, flutes: 1 }, { len: .16, w: .02 });
  for (const l of [...arms, ...legs]) bits(l).band(.1, .92, .485, .515, { t: .004, a: .012, nv: 1, nu: 4 }).put(p, 'servo seam', glow, q);
  bits(s).band(.36, .5, .3, .7, { t: .016, a: .006, nv: 5 }).put(p, 'angular chest plate', plasticP(0x3a3e45)); bits(s).band(.41, .45, .42, .58, { t: .004, a: .022, nv: 2 }).put(p, 'power light', glow, q);
  const c = dome({ rx: .1, rz: .115, h: .19, z: Z0 - .14, cap: .6 }); panel(p, 'closed helmet', c, [6, 12], .01, metalP(st.g)); bits(c).band(.42, .58, .3, .7, { t: .008, nv: 6 }).put(p, 'narrow visor', glow, q);
  if (id.includes('rebreather')) { bits(c).band(.66, .98, .4, .6, { t: .034, nv: 3 }).put(p, 'deployed rebreather mask', plasticP(0x4a5058)); for (const k of [-1, 1]) { tube(p, 'breathing hose', V(k * .03, .06, Z0 - .27), V(k * .13, .05, Z0 - .2), .016, .016, 7, plasticP(0x4a5058)); tube(p, 'breathing hose', V(k * .13, .05, Z0 - .2), V(k * .13, .06, Z0 + .02), .016, .016, 7, plasticP(0x4a5058)); } }
}
function backFrame(p, on) {
  const s = torso({ z: -.25, len: .5, w: [[0, .2], [.3, .15], [.7, .13], [1, .18]], dome: .06, neck: .05, scoop: .02 }), rail = steelP(0x7d868b), g = plasticP(on ? 0x6fdce0 : 0x39555a), q = on ? { glow: true } : {};
  const b = bits(s); b.band(.02, .98, .455, .545, { t: .03, nv: 1, nu: 6 }).band(.04, .13, 0, 1, { t: .028, nv: 10 }).band(.84, .94, 0, 1, { t: .028, nv: 10 }); for (const k of [-1, 1]) b.strap([[.1, .5 + k * .4], [.45, .5 + k * .08]], .026, .022).strap([[.88, .5 + k * .4], [.55, .5 + k * .08]], .022, .02); b.put(p, 'spine and shoulder frame', rail);
  const v = bits(s), e = bits(s); for (let i = 0; i < 7; i++) v.band(.17 + i * .095, .235 + i * .095, .4, .6, { t: .046, nv: 2 }); v.put(p, 'flexing vertebra blocks', plasticP(0x2d3135)); for (let i = 0; i < 7; i++) e.stud(.2 + i * .095, .5, .013, .006, .046); e.put(p, 'spine lights', g, q);
  for (const [x, z] of [[-.22, -.2], [.22, -.2], [-.2, .2], [.2, .2]]) { cyl(p, 'coupling clip', 'x', [x, .04, z], .034, .04, 10, plasticP(0x2d3135)); cyl(p, 'clip lamp', 'x', [x + Math.sign(x) * .022, .04, z], .014, .006, 8, g, q); }
}

const hub = (p, id) => mantle(p, id);
const tunic = (len = .6) => ({ len, w: SOFT });
const cloth4 = [0x8c5a52, 0x5f7590, 0x9a8a4e, 0x6d7f5a];
const patchwork = (p, s, seed = 0) => cloth4.forEach((hex, i) => bits(s).band(.16 + i * .2, .33 + i * .2, .14 + ((i + seed) % 2) * .38, .48 + ((i + seed) % 2) * .38, { t: .012, a: .004, nv: 4 }).put(p, 'patch of odd cloth', clothP(hex)));

/** [test, longest side in metres, draw(p, id, match)] */
export const TORSOS = [
  // mail
  [/^(..|)_?chainmail_(junk_)?hauberk$/, .92, (p, id) => mailSuit(p, { g: GRADES[gradeOf(id) ?? 'junk'], legs: false, long: true })],
  [/^(..)_chainmail_jumpsuit$/, FULL, (p, id) => zip(p, mailSuit(p, { g: GRADES[gradeOf(id)] }), .08, .7, GRADES[gradeOf(id)].rivet, .009)],
  [/^(..)_chainmail_sjumpsuit$/, FULL, (p, id) => zip(p, mailSuit(p, { g: GRADES[gradeOf(id)], sleeves: false }), .08, .7, GRADES[gradeOf(id)].rivet, .009)],
  [/^(..)_chainmail_suit$|^chainmail_junk_suit$/, 1.55, (p, id) => mailSuit(p, { g: GRADES[gradeOf(id) ?? 'junk'], head: true })],
  [/^(..)_chainmail_vest$|^chainmail_junk_vest$/, .56, (p, id) => mailSuit(p, { g: GRADES[gradeOf(id) ?? 'junk'], sleeves: false, legs: false, short: true })],
  [/^chainmail_suit_faraday$/, 1.55, (p) => { const g = { ...GRADES.mc, rivet: 0xb87f4a, strap: 0xb87f4a }, s = mailSuit(p, { g, head: true }); for (const k of [-1, 1]) bits(s).strap([[.05, .5 + k * .2], [.95, .5 + k * .2]], .014, .006, .008).put(p, 'copper bonding braid', steelP(0xb87f4a)); for (let k = -3; k <= 3; k++) tube(p, 'face cage bar', V(k * .02, .02, Z0 - .205), V(k * .02, .11, Z0 - .195), .004, .004, 5, steelP(0xb87f4a)); for (const y of [.03, .065, .1]) tube(p, 'face cage rail', V(-.07, y, Z0 - .2), V(.07, y, Z0 - .2), .005, .005, 5, steelP(0xb87f4a)); }],
  [/^string_dimension_chainmail_suit$/, 1.55, (p) => { const g = GRADES.silver, s = mailSuit(p, { g, head: true }), b = bits(s); for (let k = 0; k < 9; k++) b.stud(.2, .1 + k * .1, .012, .01, .009); b.put(p, 'ceremonial gold bosses', steelP(g.rivet)); }],
  [/^armor_nomad_chainmail(_on)?$/, FULL, (p, id, m) => { const s = mailSuit(p, { g: { ...GRADES.mc, cloth: 0x2f3438, strap: 0x2f3438, rivet: 0x6f7a80 } }); electronics(p, s, !!m[1]); }],
  // plate
  [/^armor_(..)_(heavy|light)?plate$/, FULL, (p, id, m) => plateSuit(p, { g: GRADES[m[1]], weight: m[2] ?? 'mid' })],
  [/^armor_junk_lightplate$/, FULL, (p) => { const { s } = plateSuit(p, { g: GRADES.junk, weight: 'light' }), b = bits(s); b.tile([[.5, .3], [.46, .42], [.62, .46], [.66, .32]], .003, .006).tile([[.7, .6], [.68, .72], [.86, .7], [.84, .58]], .003, .006); b.put(p, 'rust-eaten patches', plasticP(0x7c4427)); }],
  [/^armor_nomad_(heavy|light)?plate(_on)?$/, FULL, (p, id, m) => { const r = plateSuit(p, { g: { steel: 0x8b979b, rivet: 0x4a5358, strap: 0x2f3438, cloth: 0x2f3438 }, weight: m[1] ?? 'mid', under: { kind: 'sewn', base: 'nylon', hex: 0x2f3438, stitch: false } }); electronics(p, r.s, !!m[2], [...r.arms, ...r.legs]); }],
  [/^armor_(..)_(?:(heavy|light)_)?chestplate$/, .74, (p, id, m) => plateSuit(p, { g: GRADES[m[1]], weight: m[2] ?? 'mid', chest: true })],
  [/^cuirass_lightplate$/, .6, (p) => { const g = { ...GRADES.mc, steel: 0xa9aeb0 }, s = cuirass(p, { kind: 'plate', g, flutes: 1, engraved: false }, { back: metalP({ ...g, steel: 0x868c8e }), straps: 0x5f4432, o: { ridge: .02 } }); skirt(p, { kind: 'lame', g, n: 2 }, { z: .22, len: .09, h: .14 }); void s; }],
  [/^(ch_)?armor_(ch_)?metal_sheets(_chain)?(_heavy)?$/, FULL, (p, id, m) => pieceSuit(p, { kind: 'sheet', g: sheetG(id) }, { strap: sheetG(id).strap, mail: m[3] ? (id.includes('_ch_') ? GRADES.ch : GRADES.lc) : null, heavy: !!m[4], under: 0x6f6250 })],
  [/^(ch_)?chestguard_metal_sheets(_heavy|_light)?$/, (id) => (id.includes('light') ? .5 : .62), (p, id, m) => { const g = sheetG(id), light = m[2] === '_light'; const s = cuirass(p, { kind: 'sheet', g }, { o: { len: light ? .32 : .54, w: light ? [[0, .16], [.35, .15], [.7, .2], [1, .2]] : SOFT, dome: .13 }, back: metalP({ ...g, steel: shade(g.steel, .75) }), straps: g.strap }); if (m[2] === '_heavy') dress(p, sub(s, .2, .94, .1, .9, .016), { kind: 'sheet', g: { ...g, steel: shade(g.steel, .9) }, seed: 'over' }, { nu: 5, nv: 8 }); }],
  // brigandine and padding
  [/^armor_.*brigandine/, (id) => (id.includes('coat') ? .95 : .64), brigandine],
  [/^(gambeson|aketon)(_canvas|_nylon|_wool)?(_vest|_thinsleeved)?$/, (id) => (id[0] === 'g' ? 1.02 : .7), padded],
  [/^armor_aztec$/, .7, (p) => { const q = { kind: 'quilt', cloth: 'cotton', hex: 0xddd3b8, w: .075, puff: .022, cross: 7, bind: false }, s = trunk(p, q, { z: Z0, len: .68, w: [[0, .18], [.2, .165], [.4, .22], [1, .225]], dome: .13 }, { back: clothP(0xb9ae92) }); hems(p, s, plasticP(0x7c5136), { sides: true, w: .022, t: .022, nv: 10, nu: 6, name: 'leather edging' }); bits(s).band(.86, .92, .02, .98, { t: .02, nv: 10 }).put(p, 'painted border', clothP(0xa5432f)); lacing(p, s, .08, .3, 0x7c5136, 3, .024); }],
  [/^bite_suit$/, 1.3, (p) => { const q = { kind: 'quilt', cloth: 'plain', hex: 0xa98d5c, w: .07, puff: .02, dir: 'v', trim: 0x3c3f42 }; const { s, o } = outfit(p, { top: { ...q, dir: 'u' }, arm: { ...q, dir: 'u' }, leg: { ...q, dir: 'u' }, back: clothP(0x86704a), armO: { r: [[0, .1], [.5, .1], [1, .09]], flatY: .8, len: .44 }, legO: { r: [[0, .12], [.4, .12], [1, .1]], flatY: .75, len: .6, out: .17 }, shape: { dome: .15, w: [[0, .19], [.3, .2], [1, .22]] } }); zip(p, s, .1, .96, 0x3c3f42, .022); collar(p, o, clothP(0x3c3f42), .07); webbing(p, s, [.2], 0x3c3f42, .25, .75, .02); }],
  // leather, fur and salvage suits
  [/^armor_larmor$/, FULL, (p) => { const st = { kind: 'sewn', hex: LEATHER, patches: [[.1, .9, .3, .7]], patchHex: 0x67422c }; const { s } = pieceSuit(p, st, { under: 0x8a6a48, body: { ...st, patches: [[.2, .55, .14, .46], [.2, .55, .54, .86], [.62, .8, .14, .86]] }, strap: 0x3f2a1e }); shoulders(p, s, { kind: 'sewn', hex: 0x67422c, stitch: true }, { len: .15, w: .02 }); }],
  [/^armor_blarmor$/, FULL, (p) => { const g = { steel: 0x5b3a27, rivet: 0xb08a4a, strap: 0x2d1f18, cloth: 0x8a6a48 }, { s } = pieceSuit(p, { kind: 'lame', g, n: 3 }, { under: 0x8a6a48, body: { kind: 'lame', g, n: 7 }, strap: 0x2d1f18 }); shoulders(p, s, { kind: 'lame', g, n: 3 }, { len: .17, w: .02 }); }],
  [/^armor_plarmor$/, FULL, (p) => { const st = { kind: 'sewn', hex: 0x6e4830 }, pl = { kind: 'plate', g: GRADES.mc }; const { s, arms, legs } = pieceSuit(p, st, { under: 0x8a6a48, strap: 0x3f2a1e }); for (const q of [[.22, .54, .12, .46], [.22, .54, .54, .88], [.6, .78, .3, .7]]) dress(p, sub(s, ...q, .01), pl, { nu: 2, nv: 4 }); for (const l of [...arms, ...legs]) over(p, l, [[.14, .4], [.64, .9]], pl, { lift: .018, v: .3, nv: 4 }); shoulders(p, s, { kind: 'lame', g: GRADES.mc, n: 3 }, { len: .15, w: .02 }); }],
  [/^armor_(faux_)?farmor$/, FULL, (p, id, m) => { const hex = m[1] ? 0xa77d8c : 0x80603f, st = { kind: 'fur', hex }; const { s } = outfit(p, { top: { ...st, tuft: .07 }, arm: { ...st, tuft: .075 }, leg: { ...st, tuft: .085 }, back: furP(shade(hex, .8)), shape: { dome: .14 }, armO: { r: [[0, .095], [.5, .085], [1, .07]] }, legO: { r: [[0, .115], [.4, .11], [1, .085]] } }); belt(p, s, .78, m[1] ? 0x4d4a55 : 0x4c3322, { lift: .022, w: .05 }); if (!m[1]) for (const k of [-1, 1]) bits(s).strap([[.02, .5 + k * .32], [.76, .5 - k * .3]], .03, .006, .02).put(p, 'crossed thong', plasticP(0x4c3322)); else zip(p, s, .1, .74, 0xc8cccc, .02); }],
  [/^armor_(acid)?chitin$/, FULL, (p, id) => { const st = { ...chitin(id), w: .072, h: .066 }; const { s } = pieceSuit(p, st, { under: 0x5b4a34, body: { ...st, w: .08, h: .07 }, strap: 0x3f2a1e }); shoulders(p, s, st, { len: .16, w: .02 }); }],
  [/^armor_chitin_vest$/, .6, (p, id) => cuirass(p, { ...chitin(id), w: .075, h: .07 }, { o: { w: SOFT }, back: plasticP(LEATHER), straps: 0x5b3a27 })],
  [/^armor_scrapsuit$/, FULL, (p) => pieceSuit(p, { kind: 'scrap', size: .085 }, { under: 0xa8987a, strap: 0xb09a6e, body: { kind: 'scrap', size: .11 } })],
  [/^armor_tiresuit$/, FULL, (p) => pieceSuit(p, { kind: 'tire', ties: false }, { under: 0x857a68, strap: 0xb59a68, body: { kind: 'tire', at: [.3, .6] } })],
  [/^armor_cardboard$/, FULL, (p) => { const st = { kind: 'card' }; const { s } = pieceSuit(p, st, { under: 0xd9d4c4, strap: null, body: { ...st, tape: [.3, .62, .92] } }); shoulders(p, s, st, { len: .16, w: .03, r: .1 }); skirt(p, { ...st, tape: [.5] }, { z: Z0 + .5, len: .17, h: .13 }); }],
  [/^armor_cardboard_cuirass$/, .6, (p) => { const s = cuirass(p, { kind: 'card', tape: [.32, .9] }, { o: { w: SOFT, dome: .13 }, back: cardP(0x8d6b40) }); dress(p, sub(s, .36, .84, .16, .84, .014), { kind: 'card', tape: [] }, { nu: 3, nv: 7 }); sign(p, s, [.48, .62, .28, .72], 'FRAGILE', 0x5b4326, 0xb28d5c, .03); for (const k of [-1, 1]) bits(s).strap([[0, .5 + k * .33], [.2, .5 + k * .32]], .04, .005, .004).put(p, 'duct tape strap', steelP(0xa7abab)); }],
  [/^armor_samurai$/, FULL, samurai],
  [/^armor_thessalonian$/, 1.05, (p) => { const g = GRADES.bronze, sc = { kind: 'scale', color: 0xb58a48, scaleP: steelP, backing: 0x5b3a27, w: .062, h: .056 }; const { s } = outfit(p, { top: sc, arm: { ...sc, w: .07 }, leg: null, shape: { len: .84, w: COAT, dome: .12, hem: .02 }, back: plasticP(0x5b3a27), armO: { len: .34, out: .28, r: [[0, .085], [1, .07]] } }); belt(p, s, .5, 0x6e4b31, { lift: .018 }); bits(s).band(.02, .1, .18, .82, { t: .02, nv: 8 }).put(p, 'bronze gorget plate', metalP(g)); bits(s).strap([[.24, .3], [.36, .42]], .008, .004, .018).put(p, 'battle damage', flat(0x4d3a22)); }],
  // survivor wear
  [/^[a-z]*survivor_jumpsuit(_nofur)?$/, FULL, jumpsuit],
  [/^(h20|[a-z]?)survivor_suit(_nofur)?$/, FULL, comboSuit],
  [/^lsurvivor_armor$/, .72, (p) => { const { arms } = outfit(p, { top: soft(0x7a8058, 'cotton'), leg: null, shape: tunic(), back: clothP(0x5f6444) }); for (const a of arms) over(p, a, [[.06, .3], [.44, .6], [.68, .92]], { kind: 'sewn', base: 'nylon', hex: 0x4c5238, stitch: false }, { v: .24, nv: 4 }); const v = torso({ z: Z0 + .03, len: .46, w: [[0, .115], [.25, .12], [.45, .195], [1, .19]], dome: .135, neck: .075 }); dress(p, v, { kind: 'sewn', base: 'nylon', hex: 0x4a5040, seams: [.5] }, { nu: 5, nv: 10 }); pocket(p, v, [[.3, .3, .16, .2], [.3, .7, .16, .2], [.6, .26, .24], [.6, .42, .24], [.6, .58, .24], [.6, .74, .24]], 0x5d6448, { mat: plasticP }); }],
  [/^(jacket|vest)_(jean|leather)_(mod|bone|tire)(_ch)?$/, (id) => (id[0] === 'v' ? .56 : .68), moddedJacket],
  [/^cloth_(shirt|vest)_padded$/, (id) => (id.includes('vest') ? .6 : .7), (p, id) => { const vest = id.includes('vest'); const { s, arms, o } = outfit(p, { top: soft(vest ? 0xc7bfae : 0x9b9da0, 'cotton', { stitch: false }), arm: vest ? null : undefined, leg: null, shape: tunic(), back: clothP(0x86888b) }); patchwork(p, s); arms.forEach((a, i) => cloth4.slice(i, i + 3).forEach((hex, k) => bits(a).band(.08 + k * .3, .32 + k * .3, .28 + k * .06, .66 + k * .04, { t: .01, a: .004, nv: 3 }).put(p, 'patch of odd cloth', clothP(hex)))); hems(p, sub(s, .92, 1, 0, 1), knitP(0x74767a), { ends: [0, 1], w: .02, t: .01, nv: 10, name: 'ribbed hem' }); collar(p, o, knitP(0x74767a), .02); }],
  [/^survivor_adhoc_leather_(shirt|torso)$/, (id) => (id.endsWith('torso') ? .6 : .7), (p, id) => { const no = id.endsWith('torso'), lp = [[.2, .5, .12, .46], [.2, .5, .54, .88], [.56, .88, .12, .46], [.56, .88, .54, .88]]; const { s, arms, o } = outfit(p, { top: { ...soft(CLOTHS.cotton), stitch: false, patches: lp, patchHex: 0x5c3d2c }, arm: no ? null : { ...soft(CLOTHS.cotton), stitch: false, patches: [[.05, .4, .22, .78], [.6, .94, .22, .78]], patchHex: 0x5c3d2c }, leg: null, shape: tunic(), back: clothP(0x9a937f) }); const b = bits(s); for (const [u0, u1, v0, v1] of lp) for (let k = 0; k < 4; k++) { b.stud(u0 + (u1 - u0) * (k + .5) / 4, v0 + .02, .004, .005, .008).stud(u0 + (u1 - u0) * (k + .5) / 4, v1 - .02, .004, .005, .008); } b.put(p, 'whip stitches', clothP(0xd8c79a)); void arms; collar(p, o, clothP(0xa39c89), .02); }],
  [/^fencing_jacket$/, .7, (p) => { const { s, o } = outfit(p, { top: soft(0xece9df, 'cotton', { stitchHex: 0xc2beb2 }), leg: null, shape: { len: .6, w: SOFT, hem: .05 }, back: clothP(0xd0ccc0) }); zip(p, s, .08, .97, 0xaeb3b3, .008, .66); collar(p, o, clothP(0xded9cc), .055); bits(s).strap([[.97, .3], [.99, .5], [.97, .7]], .02, .006, .006).put(p, 'crotch strap', clothP(0xc9c4b6)); }],
  [/^lame_(saber|foil)$/, (id) => (id.endsWith('foil') ? .6 : .7), (p, id) => { const foil = id.endsWith('foil'), weave = layers(speckle('lame', 0xa9afb0, [0xc6cccd, 0x8e9597, 0xdadfdf], .5), (ctx, x, y, w, h) => { for (let j = 0; j < h; j += 3) fill(ctx, x, y + j, w, 1, 0xd3d8d8); }); const { s, arms, o } = outfit(p, { top: { kind: 'sewn', hex: 0xa9afb0, base: 'cotton', stitchHex: 0xe4e8e8 }, arm: foil ? null : undefined, leg: null, shape: { len: foil ? .54 : .5, w: foil ? CUT : SOFT, hem: foil ? .07 : 0 }, back: weave }); bits(s).band(.02, .98, .03, .97, { t: .004, a: .002, nv: 10, nu: 6 }).put(p, 'conductive steel weave', weave); for (const a of arms) bits(a).band(.03, .97, .1, .9, { t: .004, a: .002, nv: 8, nu: 4 }).put(p, 'conductive steel weave', weave); if (!foil) zip(p, s, .08, .97, 0x6a7072, .008); collar(p, o, weave, .045); bits(s).band(.93, .99, .84, .9, { t: .012, nv: 1 }).put(p, 'body cord clip tab', steelP(0xb87f4a)); }],
  [/^plastron_cotton$/, .44, (p) => { const s = torso({ z: -.2, len: .4, w: [[0, .15], [.25, .16], [1, .15]], dome: .05, neck: .06 }); panel(p, 'half jacket front', sub(s, 0, 1, .36, 1), [5, 7], .012, clothP(0xece9df)); hems(p, sub(s, 0, 1, .36, 1), clothP(0xc9c4b6), { sides: true, w: .012, t: .004, nv: 7, nu: 5 }); const a = limb({ x: .135, toX: .22, z: -.18, len: .2, r: [.062, .056], arc: 1, flatY: .55 }); dress(p, a, soft(0xe2ded2, 'cotton', { stitchHex: 0xbfbbae }), { nu: 3, nv: 10 }); tube(p, 'elastic back strap', V(-.04, .02, .1), V(-.16, .008, .02), .008, .008, 5, clothP(0xb9b5a8)); tube(p, 'elastic back strap', V(-.16, .008, .02), V(-.1, .008, -.15), .008, .008, 5, clothP(0xb9b5a8)); }],
  [/^plastron_plastic$/, .36, (p) => { const s = torso({ z: -.17, len: .32, w: [[0, .115], [.3, .14], [.6, .15], [1, .12]], dome: .06, neck: .07, hem: .02 }); panel(p, 'rigid white shell', s, [6, 10], .008, plasticP(0xf0f0ea)); hems(p, s, plasticP(0xcfd1cc), { sides: true, w: .009, t: .004, nv: 10, nu: 6 }); for (const k of [-1, 1]) { const q = s.at(.52, .5 + k * .23, -.012); blob(p, 'molded cup', [.055, .036, .052], [q.x, q.y, q.z], plasticP(0xf0f0ea), {}, 5, 12); } bits(s).strap([[.7, .02], [.7, .0]], .02, .004).put(p, 'strap slot', plasticP(0x8a8d8c)); for (const k of [-1, 1]) tail(p, k * .14, k * .2, .07, 0xdadbd6); }],
  [/^jacket_eod_light$/, .78, (p) => { const hex = 0x5f6a4c; const { s, arms, o } = outfit(p, { top: soft(hex, 'nylon', { stitchHex: 0x7d8865 }), leg: null, shape: { len: .62, w: [[0, .19], [.3, .2], [1, .22]], dome: .15 }, armO: { r: [[0, .105], [.5, .092], [1, .072]] }, back: clothP(0x4a533b) }); dress(p, sub(s, .16, .92, .14, .86, .008), { kind: 'quilt', cloth: 'nylon', hex: 0x4c563d, w: .1, puff: .012, dir: 'v' }, { nu: 5, nv: 8 }); for (const a of arms) { bits(a).band(.05, .32, .26, .74, { t: .02, a: .004, nv: 4 }).put(p, 'deltoid plate pocket', clothP(0x4c563d)); bits(a).band(.5, .66, .28, .72, { t: .014, a: .004, nv: 4 }).put(p, 'forearm padding', clothP(0x4c563d)); } collar(p, { ...o, neck: .085 }, clothP(0x4c563d), .09); webbing(p, s, [.5, .62], 0x33382b, .3, .7, .026); }],
  [/^entry_suit$/, 1.5, (p) => { const st = soft(0xb9bcb6, 'nylon', { stitchHex: 0x8c908b }); const { s, arms, legs } = outfit(p, { top: st, back: fabricP('nylon', 0x92958f), hands: plasticP(0xa9ada7), feet: plasticP(0x3a3d3f), hood: { kind: 'sewn', base: 'nylon', hex: 0xb9bcb6, stitch: false }, armO: { r: [[0, .09], [.5, .08], [1, .065]] }, legO: { r: [[0, .11], [.4, .1], [1, .08]] } }); bevel(p, 'gold hood window', [-.066, .045, Z0 - .172, .066, .105, Z0 - .148], .012, steelP(0xc79a3a)); zip(p, s, .06, .97, 0x6a6e6c, .01, .6); for (const l of [...arms, ...legs]) { bits(l).band(.7, .76, 0, 1, { t: .006, nv: 10 }).put(p, 'reflective trim', plasticP(0xd8dc4f)); } bits(s).band(.5, .56, 0, 1, { t: .006, a: .005, nv: 10 }).put(p, 'reflective trim', plasticP(0xd8dc4f)); }],
  // vests
  [/^kevlar$/, .55, (p) => { const s = carrier(p, { hex: 0x3f4a5c, w: [[0, .13], [.25, .13], [.45, .2], [1, .195]], molle: false, cummer: true, dome: .11 }); bits(s).band(.36, .9, .22, .78, { t: .012, nv: 6, nu: 3 }).put(p, 'soft aramid panel pocket', fabricP('nylon', 0x4a566b)); }],
  [/^ballistic_vest_light(_pouches)?$/, .5, (p, id, m) => carrier(p, { hex: 0x77705a, len: .4, w: [[0, .11], [.25, .115], [.45, .15], [1, .15]], pouches: m[1] ? [[.52, .5, .34, .44]] : [[.56, .26, .34, .12], [.56, .42, .34, .12], [.56, .58, .34, .12], [.56, .74, .34, .12]] })],
  [/^ballistic_vest(_lc|_qt)?$/, .58, (p, id, m) => carrier(p, { hex: 0x56604a, steel: m[1] ? GRADES[m[1].slice(1)] : null, pouches: m[1] ? [] : [[.62, .3, .22, .2], [.62, .7, .22, .2]] })],
  [/^fbi_armor_vest$/, .56, (p) => carrier(p, { hex: 0x5a644a, word: 'FBI', pouches: [[.62, .3, .24, .24]] })],
  // cuirasses
  [/^cuirass_bronze$/, .6, (p) => cuirass(p, { kind: 'plate', g: GRADES.bronze, flutes: 0, t: .01 }, { back: metalP({ ...GRADES.bronze, steel: 0x8a6a36 }), straps: 0x5b3a27, waist: 0x5b3a27 })],
  [/^armor_cuirass$/, .6, (p) => { const g = { steel: 0xb8924e, rivet: 0x7d5f30, cloth: 0x8a4038, strap: 0x5b3a27 }, s = cuirass(p, { kind: 'plate', g, rivets: false }, { back: metalP({ ...g, steel: 0x8a6a36 }), straps: 0x5b3a27, o: { w: [[0, .165], [.22, .148], [.42, .198], [.8, .165], [.9, .18], [1, .225]] } }); pecs(p, s, g); }],
  [/^cuirass_scrap$/, .52, (p) => cuirass(p, { kind: 'scrap', size: .1 }, { o: { w: SOFT }, back: clothP(0x7d6f58), straps: 0xb09a6e })],
  [/^cuirass_tire$/, .54, (p) => cuirass(p, { kind: 'tire', at: [.32, .62, .9] }, { o: { w: SOFT }, back: plasticP(0x2f3133), straps: 0xb59a68 })],
  [/^tireplate$/, .58, (p) => { const s = cuirass(p, { kind: 'tire', tape: true, at: [.3, .55, .8] }, { o: { w: SOFT }, back: plasticP(0x2f3133) }); for (const k of [-1, 1]) dress(p, limb({ x: k * .19, toX: k * .215, z: -.29, len: .17, r: .08, arc: .5, y: .02 }), { kind: 'tire', tape: true, at: [.5] }, { nu: 2, nv: 5 }); void s; }],
  [/^bookplate$/, .56, (p) => { const s = cuirass(p, { kind: 'paper' }, { o: { w: SOFT }, back: steelP(0x8d9191) }), b = bits(s); for (const [u, v] of [[.34, .3], [.34, .7], [.66, .3], [.66, .7]]) b.band(u - .12, u + .12, v - .15, v + .15, { t: .022, a: .006, nv: 3 }); b.put(p, 'stacks of pages', layers(flat(0xe9e4d2), (ctx, x, y, w, h) => { for (let j = 1; j < h; j += 2) fill(ctx, x + 1, y + j, w * .8, 1, 0xb5b0a0); })); const c = bits(s); for (const v of [.3, .7]) c.band(.12, .94, v - .04, v + .04, { t: .004, a: .028, nv: 1, nu: 5 }); c.band(.47, .54, 0, 1, { t: .005, a: .028, nv: 10 }); c.put(p, 'duct tape bands', steelP(0xa7abab)); }],
  [/^(..)_mirror_armor$/, .6, mirror],
  [/^string_dimension_mirror_cuirass$/, .62, (p) => { const st = steelP(0xdfe3e2), link = (a, b, k) => tube(p, 'chain link', V(...a), V(...b), .011, .011, 6, steelP(k % 2 ? 0x9aa1a3 : 0x6d7577)); for (const [x, z, r] of [[0, -.15, .15], [.02, .2, .14]]) { cyl(p, 'thick round plate', 'y', [x, .024, z], r, .048, 22, st, {}, r * .93); cyl(p, 'gilt ring', 'y', [x, .053, z], r * .74, .012, 22, steelP(0xc4a255)); cyl(p, 'mirror face', 'y', [x, .06, z], r * .64, .014, 20, st, {}, r * .55); for (const a of [.5, 2.64]) cyl(p, 'chain ring', 'y', [x + Math.cos(a) * r * 1.02, .03, z + Math.sin(a) * r * (z < 0 ? 1 : -1)], .018, .016, 8, steelP(0xc4a255)); } for (const s of [-1, 1]) { const pts = Array.from({ length: 11 }, (_, i) => { const t = i / 10; return [s * (.135 + .09 * Math.sin(t * Math.PI)) + .02 * t, .012 + (i % 2) * .006, -.08 + t * .21]; }); pts.slice(1).forEach((b, k) => link(pts[k], b, k)); const q = Array.from({ length: 8 }, (_, i) => { const t = i / 7; return [s * (.07 + .11 * t), .012 + (i % 2) * .006, -.29 - .05 * Math.sin(t * Math.PI * 1.2) + .1 * t * t]; }); q.slice(1).forEach((b, k) => link(q[k], b, k)); } }],
  [/^armor_larmor_chest$/, .62, (p) => { const s = cuirass(p, { kind: 'sewn', hex: LEATHER, patches: [[.24, .56, .14, .47], [.24, .56, .53, .86], [.62, .86, .14, .86]], patchHex: 0x67422c }, { back: plasticP(0x67422c), straps: 0x3f2a1e }); for (const k of [-1, 1]) dress(p, limb({ x: k * .19, toX: k * .22, z: -.29, len: .18, r: curve([[0, .06], [.3, .084], [1, .08]]), arc: .5, y: .02 }), { kind: 'lame', g: { steel: 0x67422c, rivet: 0xb08a4a, cloth: 0x3f2a1e }, n: 3 }, { nv: 6 }); void s; }],
  [/^armor_lorica$/, .6, lorica],
  [/^armor_star_samurai_torso$/, .62, (p) => { const o = { z: -.28, len: .54, w: SOFT, dome: .17, neck: .08 }, s = torso(o); starSlab(p, s, { bands: 5, nv: 10 }); starSlab(p, torsoBack(o), { bands: 0 }); }],
  [/^armor_star_samurai$/, .42, (p) => { const s = surf((u, v) => { const a = (v - .5) * Math.PI * 2; return V(Math.sin(a) * .19, .085 * (1 - u), -Math.cos(a) * .13); }, (u) => V(0, .085 * (1 - u), 0), true); panel(p, 'strange belt', s, [1, 20], .012, plasticP(0x2c2b36)); const b = bits(s), c = bits(s), d = bits(s); for (let k = 0; k < 24; k++) for (const u of [.22, .5, .78]) (((k + u * 9) | 0) % 2 ? b : c).stud(u, (k + .5) / 24, .0105, .012, 0, .8); for (const u of [.36, .64]) d.band(u - .03, u + .03, 0, 1, { t: .004, nv: 20 }); b.put(p, 'banded metal discs', steelP(0x8c93a0)); c.put(p, 'banded metal discs', steelP(0xb77a3e)); d.put(p, 'circuit traces', plasticP(0x4f9fa8), { glow: true }); bevel(p, 'control buckle', [-.05, .008, -.158, .05, .088, -.13], .01, steelP(0x26262f)); bevel(p, 'vibrating core', [-.018, .03, -.168, .018, .066, -.15], .006, plasticP(0x9a4f86), { glow: true }); }],
  // Hub 01, powered frames
  [/^robofac_\w+_mantle$/, .72, hub],
  [/^robofac_armor_(anchor|rig)(_on)?$/, .92, (p, id, m) => poncho(p, { anchor: m[1] === 'anchor', on: !!m[2] })],
  [/^robofac_enviro_suit|^xedra_enviro_suit|^robofac_resonance_suit/, (id) => (id.endsWith('casual') ? 1.05 : 1.52), enviro],
  [/^string_dimension_biosuit$/, FULL, (p) => { const gold = layers(speckle('biosuit', 0xe6d9ae, [0xf3efe0, 0xd2b45c, 0xdcc684], .4), (ctx, x, y, w, h) => { for (let j = 0; j < h; j += 4) for (let i = (j / 4) % 2 ? 3 : 0; i < w; i += 6) fill(ctx, x + i, y + j, 2, 1, 0xc49c3f); }); const q = { kind: 'quilt', cloth: 'nylon', hex: 0xe6d9ae, w: .045, puff: .011, trim: 0xc49c3f }; const { s, arms, legs } = outfit(p, { top: q, back: gold }); for (const l of [s, ...arms, ...legs]) { const b = bits(l); for (const v of [.3, .5, .7]) b.band(.04, .96, v - .012, v + .012, { t: .003, a: .008, nv: 1, nu: 5 }); b.put(p, 'gold lattice', steelP(0xc9a03c)); } bits(s).band(.02, .1, .2, .8, { t: .016, nv: 8 }).put(p, 'sealed neck ring', steelP(0xe9e9e4)); }],
  [/^combat_exoskeleton_armor_torso_/, .66, (p, id) => { const st = exoOf(id), o = { z: -.28, len: .54, w: WAIST, dome: .15, neck: .085 }, s = torso(o); dress(p, s, { ...st, n: 3 }, { nu: 6, nv: 10 }); panel(p, 'back armour block', torsoBack(o), [3, 6], .03, metalP({ steel: shade(st.hex, .8) })); bits(s).band(.1, .3, .3, .7, { t: st.thick * 1.6 + .01, nv: 4 }).put(p, 'sloped upper chest', metalP({ steel: st.accent })); for (const k of [-1, 1]) cyl(p, 'frame coupling', 'x', [k * .19, .06, -.17], .04, .04, 10, steelP(0x3c4043)); }],
  [/^combat_exoskeleton_(light|medium|heavy)(_on|_salvaged)?$/, 1.75, (p, id, m) => frame(p, { hex: { light: 0x9aa394, medium: 0x7d8a8f, heavy: 0x6a6e66 }[m[1]], joint: 0x33383b, undersuit: { light: 0x4c5a48, medium: 0x3d4a5a, heavy: 0x575142 }[m[1]], thick: { light: .006, medium: .012, heavy: .022 }[m[1]], on: m[2] === '_on', helmet: { light: 0x8a9384, medium: 0x6f7b80, heavy: 0x5c6058 }[m[1]], glow: { light: 0x8fe08a, medium: 0x77d7e8, heavy: 0xf0a63c }[m[1]], wreck: m[2] === '_salvaged' })],
  [/^(ice_)?utility_exoskeleton_(on|off)$/, 1.7, (p, id, m) => frame(p, { hex: m[1] ? 0xa8792e : 0x6f7d86, joint: 0x2d3135, on: m[2] === 'on', engine: !!m[1], battery: !m[1], glow: m[1] ? 0xf0a63c : 0x77d7e8 })],
  [/^rm13_armor/, 1.68, rm13],
  [/^integrated_bio_robofac_xmback(_on)?$/, .56, (p, id, m) => backFrame(p, !!m[1])],
];
