// Parts the gun platforms share, in the millimetres of gun-draw.js: grips, trigger guards,
// magazines, rails, sights, muzzle devices, bipods, slings, wooden stocks.
import { M, bar, block, checker, cuts, disc, drop, grooves, hold, line, loft, pin, rod, shade, side } from './gun-draw.js';

/** The grips: sections [down, front, back, width] from the top front corner. */
const GRIPS = {
  ar: [[0, 0, 46, 28], [-14, 4, 44, 27], [-30, 13, 49, 28], [-44, 17, 57, 30], [-52, 24, 62, 30], [-84, 38, 76, 31], [-98, 43, 77, 30]],
  ak: [[0, 0, 40, 28], [-20, 4, 42, 27], [-50, 17, 53, 29], [-84, 30, 67, 31], [-96, 34, 70, 30]],
  hk: [[0, 0, 52, 31], [-18, 3, 48, 29], [-46, 13, 55, 31], [-80, 25, 69, 33], [-102, 32, 80, 34], [-108, 36, 80, 32]],
  mg: [[0, 0, 48, 32], [-30, 8, 50, 31], [-90, 28, 72, 34], [-104, 32, 76, 33]],
  slim: [[0, 0, 38, 26], [-40, 8, 44, 27], [-88, 20, 58, 28], [-94, 22, 58, 27]],
};
/** A pistol grip whose top front corner is at (z, y); it is where the hand holds the gun. */
export function grip(c, kind, z, y, m = M.poly, { k = 1, marks = true } = {}) {
  const secs = GRIPS[kind], low = secs.at(-1)[0] * k;
  const at = (d) => { const i = secs.findIndex((s) => s[0] <= d); const a = secs[Math.max(0, i - 1)], b = secs[i]; const t = a === b ? 0 : (d - a[0]) / (b[0] - a[0]); return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
  const [f0, b0] = at(-30), [f1, b1] = at(-80);
  drop(c, 'grip', m, secs.map(([d, f, b, w]) => [y + d * k, z + f * k, z + b * k, w, .55]), {
    marks: marks ? [checker([[z + (f0 + 7) * k, y - 30 * k], [z + (b0 - 6) * k, y - 30 * k], [z + (b1 - 6) * k, y - 80 * k], [z + (f1 + 7) * k, y - 80 * k]], 4, .72)] : [],
  });
  const [f, b] = at(-46);
  hold(c, z + ((f + b) / 2) * k, y - 46 * k);
  return y + low;
}

/** The trigger, its pivot at (z, y): a curved blade, `h` long. */
export const trigger = (c, z, y, h = 24, m = M.gray) => side(c, 'trigger', 6, m, [[z - 4, y + 3], [z + 5, y + 3], [z + 3, y - h * .4], [z - 2, y - h * .72], [z - 8, y - h, 1], [z - 10, y - h * .85], [z - 6, y - h * .5]], { bev: .6 });
/** A trigger guard from z0 to z1 under y, `d` deep, with the trigger in it. */
export function guard(c, z0, z1, y, { d = 34, w = 12, m = M.black, t = 3.6, at = .62, front = 10, rear = 8, tm } = {}) {
  z0 = Math.min(z0, z1 - 48); // room for a finger
  const o = [[z0, y + 4], [z1, y + 4], [z1, y - d + rear, rear], [z1 - rear, y - d, 6], [z0 + front, y - d, 10], [z0, y - d + front + 4, 8]];
  const h = [[z0 + t, y], [z1 - t, y], [z1 - t, y - d + rear + 2, rear], [z1 - rear - t, y - d + t, 5], [z0 + front + t * .6, y - d + t, 8], [z0 + t, y - d + front + 5, 6]];
  side(c, 'trigger guard', w, m, o, { holes: [h], bev: .8 });
  trigger(c, z0 + (z1 - z0) * at, y, d * .74, tm);
}

/**
 * A box magazine, its top front corner at (z, y): `d` deep (along z), `len` long, `curve` the angle
 * (radians) it bends forward after a straight first part; `lean` its slant where it leaves the gun.
 */
export function mag(c, z, y, { d = 60, len = 180, curve = 0, lean = 0, straight = .3, w = 23, m = M.gray, ribs = 2, base = 6, witness = false, name = 'magazine' } = {}) {
  const n = curve ? 6 : 1, front = [], back = [];
  let a = lean, fz = z, fy = y;
  const put = () => { front.push([fz, fy]); back.push([fz + Math.cos(a) * d, fy + Math.sin(a) * d]); };
  put();
  if (curve) { fz -= Math.sin(-a) * len * straight; fy -= Math.cos(a) * len * straight; put(); }
  for (let i = 0; i < n; i++) {
    const seg = (len * (curve ? 1 - straight : 1)) / n;
    a += -curve / n;
    fz += Math.sin(a) * seg; fy -= Math.cos(a) * seg; put();
  }
  const along = (t) => front.map(([q, v], i) => [q + (back[i][0] - q) * t, v + (back[i][1] - v) * t]);
  const marks = [];
  for (let i = 0; i < ribs; i++) { const t = (i + 1) / (ribs + 1); marks.push(line(along(t), .6, 2), line(along(t + .035), 1.3, 1)); }
  if (witness) { const t = along(.78); marks.push(...t.slice(1, -1).map(([q, v]) => pin(q, v, 1.8, 0xb8923e))); }
  side(c, name, w, m, [...front, ...[...back].reverse()], { marks });
  if (!base) return fy;
  const [bz, by] = back.at(-1), nx = Math.sin(a) * base, ny = -Math.cos(a) * base, ex = Math.cos(a) * 2.5, ey = Math.sin(a) * 2.5;
  side(c, 'floorplate', w + 3, { ...m, hex: shade(m.hex, .78) }, [[fz - ex, fy - ey], [bz + ex, by + ey], [bz + ex + nx, by + ey + ny], [fz - ex + nx, fy - ey + ny]]);
  return fy - base;
}
/** A drum magazine under (z, y). */
export function drum(c, z, y, r, w, m = M.black) {
  disc(c, 'drum', m, z, y - r, r, -w / 2, w / 2, 14);
  disc(c, 'drum hub', { ...m, hex: shade(m.hex, 1.35) }, z, y - r, r * .3, -w / 2 - 3, w / 2 + 3, 10);
}

/** An accessory rail along the top (or, `down`, the bottom) at height y: chunky cross slots. */
export function rail(c, z0, z1, y, { w = 21, h = 8, m = M.dark, down = false, pitch = 16 } = {}) {
  const s = down ? -1 : 1, pts = [[z0, y]], n = Math.max(1, Math.round((z1 - z0) / pitch)), q = (z1 - z0) / n;
  for (let i = 0; i < n; i++) { const a = z0 + i * q; pts.push([a, y + s * h], [a + q * .6, y + s * h], [a + q * .6, y + s * h * .45], [a + q, y + s * h * .45]); }
  pts.push([z1, y]);
  side(c, 'rail', w, m, pts, { bev: 0 });
}
/** Accessory rail on both flanks at height y. */
export function flankRails(c, z0, z1, y, x, m = M.dark) {
  for (const s of [-1, 1]) block(c, 'side rail', 7, m, z0, y - 9, z1, y + 9, { x: s * x, marks: [cuts(z0, y - 9, z1, y + 9, Math.round((z1 - z0) / 12), { m: .5 })], bev: 1.2 });
}

/** Front post: a blade on a foot at (z, y). */
export const post = (c, z, y, h, { m = M.dark, w = 5, foot = 18 } = {}) => side(c, 'front sight', w, m, [[z - foot / 2, y - 2], [z + foot / 2, y - 2], [z + foot * .16, y + h], [z - foot * .16, y + h]], { bev: .6 });
/** A post between two protecting ears (or, `hood`, under a ring). */
export function winged(c, z, y, h, { m = M.dark, foot = 22, w = 16, hood = false } = {}) {
  block(c, 'sight base', w, m, z - foot / 2, y - 2, z + foot / 2, y + h * .3);
  block(c, 'sight post', 3, m, z - 3, y, z + 3, y + h * .85, { bev: 0 });
  if (hood) { bar(c, 'sight hood', m, y + h * .72, z - foot * .36, z + foot * .36, h * .42, { n: 10 }); return; }
  for (const x of [-w / 2 + 1.5, w / 2 - 1.5]) side(c, 'sight ear', 3, m, [[z - foot / 2, y], [z + foot / 2, y], [z + foot * .28, y + h], [z - foot * .28, y + h]], { x, bev: 0 });
}
/** A rear leaf sight, a ramp rising to its notch at the back. */
export const leaf = (c, z0, z1, y, h, { m = M.dark, w = 15 } = {}) => side(c, 'rear sight', w, m, [[z0, y - 2], [z1, y - 2], [z1, y + h], [z1 - 5, y + h], [z0 + (z1 - z0) * .3, y + h * .35]], { bev: .8 });
/** A folding aperture sight on a rail. */
export function flip(c, z, y, h = 30, m = M.dark) {
  block(c, 'sight base', 20, m, z - 9, y, z + 11, y + 9);
  side(c, 'sight tower', 13, m, [[z - 3, y + 6], [z + 6, y + 6], [z + 4, y + h], [z - 2, y + h]], { bev: 1 });
}

/** A telescopic sight above the rail at y, from z0 (objective) to z1 (eyepiece). r: tube radius. */
export function scope(c, z0, z1, y, { r = 14, bell = 1.7, rise = 8, m = M.dark, ring = M.black, x = 0 } = {}) {
  const l = z1 - z0, v = y + rise + r * bell, R = r * bell, e = r * 1.38;
  bar(c, 'scope objective', m, v, z0, z0 + l * .2, R, { x, n: 12 });
  bar(c, 'scope objective taper', m, v, z0 + l * .2, z0 + l * .33, R, { x, n: 12, r1: r });
  bar(c, 'scope tube', m, v, z0 + l * .33, z1 - l * .26, r, { x, n: 12 });
  bar(c, 'scope eyepiece taper', m, v, z1 - l * .26, z1 - l * .19, r, { x, n: 12, r1: e });
  bar(c, 'scope zoom ring', { ...m, hex: shade(m.hex, 1.3) }, v, z1 - l * .19, z1 - l * .15, e * 1.06, { x, n: 12, ribs: 2.5 });
  bar(c, 'scope eyepiece', m, v, z1 - l * .15, z1, e, { x, n: 12 });
  bar(c, 'scope front lens', M.lens, v, z0 - .4, z0 + 1, R * .84, { x, n: 12 });
  bar(c, 'scope rear lens', M.lens, v, z1 - 1, z1 + .4, e * .78, { x, n: 12 });
  const t = z0 + l * .5;
  bar(c, 'scope turret block', m, v, t - 13, t + 13, r * 1.16, { x, n: 12 });
  rod(c, 'elevation turret', { ...m, hex: shade(m.hex, 1.25) }, [x, v + r * .8, t], [x, v + r + 13, t], 9, { n: 10 });
  rod(c, 'windage turret', { ...m, hex: shade(m.hex, 1.25) }, [x + r * .8, v, t], [x + r + 12, v, t], 9, { n: 10 });
  for (const k of [.38, .66]) {
    const q = z0 + l * k;
    bar(c, 'scope ring', ring, v, q - 8, q + 8, r + 3, { x, n: 12 });
    block(c, 'scope mount', r * 1.5, ring, q - 9, y - 1, q + 9, v - r * .7, { x });
  }
  return v + r;
}
/** A tube red-dot sight on a riser. */
export function redDot(c, z, y, { rise = 16, r = 17, len = 62, m = M.dark } = {}) {
  const v = y + rise + r;
  side(c, 'optic riser', 20, m, [[z - 20, y - 1], [z + 20, y - 1], [z + 16, v - r + 4], [z - 16, v - r + 4]]);
  bar(c, 'optic body', m, v, z - len / 2, z + len / 2, r, { n: 12 });
  for (const q of [z - len / 2 + 5, z + len / 2 - 5]) bar(c, 'optic rim', { ...m, hex: shade(m.hex, 1.3) }, v, q - 5, q + 5, r + 2, { n: 12 });
  for (const [a, b] of [[z - len / 2 - .4, z - len / 2 + 1], [z + len / 2 - 1, z + len / 2 + .4]]) bar(c, 'optic lens', M.lens, v, a, b, r * .82, { n: 12 });
  rod(c, 'optic knob', m, [r - 4, v, z], [r + 9, v, z], 8, { n: 8 });
}
/** A holographic sight: a hooded window on a flat box. */
export function holo(c, z, y, { len = 84, m = M.dark } = {}) {
  block(c, 'optic base', 34, m, z - len / 2, y - 1, z + len / 2, y + 17, { marks: [pin(z + len * .3, y + 8, 3), pin(z + len * .42, y + 8, 2)] });
  side(c, 'optic hood', 40, m, [[z - len * .36, y + 14], [z + len * .16, y + 14], [z + len * .1, y + 52, 5], [z - len * .3, y + 52, 5]], { holes: [[[z - len * .29, y + 19], [z + len * .09, y + 19], [z + len * .04, y + 46], [z - len * .24, y + 46]]] });
  block(c, 'optic window', 33, M.lens, z - len * .12, y + 16, z - len * .1, y + 49, { bev: 0 });
}

/** A muzzle device ending at z1 on a barrel at height y; returns nothing (it starts at z0). */
export function muzzle(c, kind, z0, z1, r, { y = 0, m = M.dark } = {}) {
  if (kind === 'birdcage') { bar(c, 'flash hider', m, y, z0, z1, r, { ribs: 0, open: r * .55 }); bar(c, 'flash hider slots', M.hole, y, z0 + (z1 - z0) * .22, z0 + (z1 - z0) * .72, r + .5, { n: 5 }); bar(c, 'flash hider rim', m, y, z0 + (z1 - z0) * .2, z0 + (z1 - z0) * .74, r + 1, { n: 10, turn: 0, ribs: 1e3 }); }
  if (kind === 'prong') { bar(c, 'flash hider', m, y, z0 + 14, z1, r, { open: r * .5 }); for (const x of [-r * .7, r * .7]) block(c, 'flash hider prong', 4, m, z0, y - 4, z0 + 18, y + 4, { x }); }
  if (kind === 'brake') side(c, 'muzzle brake', r * 2.3, m, [[z0, y - r], [z1 - 6, y - r], [z1, y - r * .7], [z1, y + r * .7], [z1 - 6, y + r], [z0, y + r]], { marks: [cuts(z0 + 4, y - r * .62, z1 - 8, y + r * .62, 3, { m: 0x101112, fill: .55 })] });
  if (kind === 'bigbrake') {
    const l = z1 - z0;
    side(c, 'muzzle brake', r * 2.7, m, [[z0, y - r * .8], [z0 + l * .3, y - r], [z0 + l * .42, y - r * .7], [z0 + l * .7, y - r], [z1, y - r * .6], [z1, y + r * .6], [z0 + l * .7, y + r], [z0 + l * .42, y + r * .7], [z0 + l * .3, y + r], [z0, y + r * .8]], { marks: [rectPort(z0 + l * .12, y, l * .14, r), rectPort(z0 + l * .5, y, l * .14, r)] });
  }
  if (kind === 'can') { bar(c, 'suppressor', m, y, z0, z1, r, { n: 12, open: r * .32 }); bar(c, 'suppressor collar', { ...m, hex: shade(m.hex, 1.3) }, y, z1 - 16, z1 - 2, r + 1.2, { n: 12, ribs: 3 }); }
}
const rectPort = (z, y, w, r) => cuts(z, y - r * .5, z + w, y + r * .5, 1, { m: 0x101112, fill: 1 });

/** A bipod folded forward under the barrel from its yoke at (z, y). */
export function bipod(c, z, y, len = 200, { m = M.dark, spread = 14, down = 10 } = {}) {
  block(c, 'bipod yoke', 34, m, z - 14, y - 16, z + 14, y);
  for (const x of [-spread, spread]) {
    rod(c, 'bipod leg', m, [x, y - 10, z], [x, y - 10 - down * .6, z - len * .6], 5.5);
    rod(c, 'bipod leg extension', { ...m, hex: shade(m.hex, 1.5) }, [x, y - 10 - down * .6, z - len * .6], [x, y - 10 - down, z - len], 3.8);
    block(c, 'bipod foot', 12, M.rubber, z - len - 8, y - 17 - down, z - len + 8, y - 3 - down, { x });
  }
}
/** A sling loop hanging under (z, y). */
export const sling = (c, z, y, m = M.dark) => side(c, 'sling swivel', 4, m, [[z - 9, y + 1], [z + 9, y + 1], [z + 7, y - 9, 3], [z - 7, y - 9, 3]], { holes: [[[z - 5, y - 1], [z + 5, y - 1], [z + 4, y - 6], [z - 4, y - 6]]], bev: 0 });
/** A vertical or angled foregrip under (z, y). */
export const foregrip = (c, z, y, m = M.poly, h = 78) => drop(c, 'foregrip', m, [[y, z - 19, z + 19, 28], [y - 10, z - 15, z + 15, 26], [y - h * .5, z - 14, z + 14, 27], [y - h * .92, z - 16, z + 16, 29], [y - h, z - 13, z + 13, 25]], { marks: [grooves(z - 14, y - h * .8, z + 14, y - h * .25, 5)] });

/** A bolt handle: root at (z, y) on the right side, turned down (or straight), with its knob. */
export function boltHandle(c, z, y, { out = 38, down = 34, back = 8, x = 14, r = 4, knob = 8, m = M.bare } = {}) {
  rod(c, 'bolt handle', m, [x - 6, y, z], [x + out * .45, y - down * .18, z + back * .3], r);
  rod(c, 'bolt arm', m, [x + out * .42, y - down * .15, z + back * .3], [x + out * .72, y - down, z + back], r * .95);
  const k = [x + out * .74, y - down, z + back];
  rod(c, 'bolt knob', m, [k[0] - 1, k[1] + knob * .9, k[2]], [k[0] + 1, k[1], k[2]], knob * .6, { n: 8, r1: knob });
  rod(c, 'bolt knob', m, [k[0] + 1, k[1], k[2]], [k[0] + 2, k[1] - knob * .9, k[2]], knob, { n: 8, r1: knob * .5 });
}

/**
 * The buttstock of a traditional rifle, from the wrist at z0 (top y0, `h0` tall) to the butt at
 * z1: heel height `heel`, toe height `toe`. style: 'pistol' (a curved wrist), 'straight'
 * (English), 'mil' (a semi-pistol service stock), 'monte' (a raised comb and cheek piece).
 */
export function butt(c, z0, z1, m, { y0 = 6, h0 = 40, heel = -34, toe = -158, w = 42, style = 'pistol', pad = M.rubber, padW = 16, check = true, marks = [] } = {}) {
  const l = z1 - z0, b = y0 - h0, hump = style === 'monte' ? 12 : 0, end = pad ? z1 - padW : z1;
  const at = (t, a, d) => a + (d - a) * t;
  const secs = {
    pistol: [[0, y0, b, .8], [.1, y0 - 7, b - 6, .8], [.19, at(.12, y0, heel) - 6, b - 26, .82], [.27, at(.2, y0, heel), b - 44, .86], [.33, at(.28, y0, heel) + 3 + hump * .5, b - 42, .9], [.42, at(.4, y0, heel) + 5 + hump, at(.42, b - 26, toe), .95], [.7, at(.7, y0, heel) + 3 + hump * .8, at(.72, b - 20, toe), 1], [1, heel, toe, 1]],
    straight: [[0, y0, b, .78], [.12, y0 - 9, b - 5, .74], [.26, at(.22, y0, heel) - 3, b - 12, .78], [.36, at(.36, y0, heel) + 3, at(.32, b, toe), .9], [.7, at(.7, y0, heel) + 2, at(.7, b, toe), 1], [1, heel, toe, 1]],
    mil: [[0, y0, b, .85], [.1, y0 - 8, b - 6, .8], [.2, at(.16, y0, heel) - 5, b - 20, .8], [.28, at(.26, y0, heel), b - 28, .85], [.38, at(.4, y0, heel) + 2, at(.36, b - 8, toe), .92], [.7, at(.7, y0, heel) + 1, at(.7, b - 8, toe), 1], [1, heel, toe, 1]],
  }[style === 'monte' ? 'pistol' : style];
  const g0 = z0 + l * .05, g1 = z0 + l * .25;
  if (check) marks = [...marks, checker(style === 'straight' ? [[g0, y0 - 12], [z0 + l * .22, y0 - 17], [z0 + l * .2, b - 1], [g0 + 4, b + 3]] : [[g0 + 6, y0 - 14], [z0 + l * .2, y0 - 20], [z0 + l * .235, b - 24], [z0 + l * .18, b - 16], [g0 + 4, b + 2]])];
  loft(c, 'buttstock', m, secs.map(([t, top, bot, k]) => [z0 + t * (end - z0), top, bot, w * k, .62]), { marks });
  if (pad) side(c, 'butt pad', w + 1, pad, [[end - 1, heel + 1, 4], [z1, heel + 2, 5], [z1, toe - 1, 5], [end - 1, toe, 4]]);
  hold(c, z0 + l * .15, (y0 - 7 + b - 14) / 2);
  return g1;
}
