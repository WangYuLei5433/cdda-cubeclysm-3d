// Submachine guns and machine guns, drawn in millimetres (gun-draw.js).
import {
  M, bar, block, checker, cuts, disc, finish, flat, grooves, gun, hold, line, loft, onL, onR, pin, poly, port, rect, rod, shade, side, steel, text,
} from './gun-draw.js';
import { bipod, flip, foregrip, grip, guard, leaf, mag, muzzle, post, rail, redDot, sling, trigger, winged } from './gun-parts.js';
import { stock } from './gun-rifles.js';

const tint = (m, k) => ({ ...m, hex: shade(m.hex, k) });

/** The Thompson: finned barrel, Cutts compensator, the deep milled receiver, walnut furniture. */
export function thompson(p, s) {
  const c = gun(p, s), L = c.L, st = M.blued, w = M.walnut, e = L - 262, f = e - 236;
  bar(c, 'compensator', st, 0, 0, 52, 12.5, { n: 12, r1: 14, open: 7 }); for (let i = 0; i < 4; i++) block(c, 'compensator slot', 13, M.hole, 9 + i * 9, 9, 13 + i * 9, 14.6, { bev: 0 }); post(c, 38, 12, 14, { foot: 18 });
  bar(c, 'barrel', st, 0, 50, f + 4, 9, { n: 12, r1: 11 }); bar(c, 'cooling fins', tint(st, 1.1), 0, f - 130, f - 2, 15.5, { n: 14, ribs: 6 });
  side(c, 'foregrip', 33, w, [[f - 116, -14, 4], [f - 34, -14, 4], [f - 40, -28, 5], [f - 48, -40, 4], [f - 42, -54, 5], [f - 50, -66, 4], [f - 44, -80, 5], [f - 52, -92, 4], [f - 50, -110, 6], [f - 84, -114, 8], [f - 92, -60, 14], [f - 100, -30, 8]], { bev: 6 });
  side(c, 'receiver', 42, st, [[f, -26, 3], [f, 26, 6], [e - 20, 26, 6], [e, 16, 10], [e, -26, 3]], { bev: 7, marks: [onR(port(f + 28, 0, f + 78, 16)), line([[f + 90, 6], [e - 18, 6]], .6, 1.6), onL(text(f + 140, -4, 11, 'THOMPSON', 1.7)), pin(e - 20, -14, 3.4)] });
  block(c, 'cocking slot', 11, M.hole, f + 40, 25, f + 150, 27, { bev: 0 }); rod(c, 'cocking knob', M.bare, [0, 25, f + 50], [0, 38, f + 50], 7, { n: 10 }); side(c, 'rear sight', 15, M.dark, [[e - 44, 25], [e - 12, 25], [e - 12, 44, 3], [e - 22, 44, 3], [e - 30, 32]]);
  side(c, 'trigger frame', 32, tint(st, .86), [[f + 84, -24], [e + 6, -24], [e + 6, -38, 4], [e - 60, -46, 5], [f + 92, -46, 4]], { marks: [pin(e - 70, -34, 5, 1.4), pin(e - 100, -34, 5, 1.4)] });
  mag(c, f + 42, -22, { d: 38, len: 172, w: 23, m: M.dark, ribs: 1 }); side(c, 'magazine catch', 36, st, [[f + 78, -40], [f + 92, -40], [f + 92, -48, 3], [f + 80, -48, 3]]);
  guard(c, e - 116, e - 52, -44, { d: 32, w: 12, m: st, front: 14, rear: 12 });
  side(c, 'grip', 32, w, [[e - 58, -40], [e - 14, -36], [e - 10, -58, 10], [e + 6, -118, 6], [e - 4, -130, 8], [e - 32, -126, 6], [e - 32, -112, 4], [e - 40, -100, 4], [e - 36, -88, 4], [e - 45, -76, 4], [e - 42, -64, 4]], { bev: 6 }); hold(c, e - 26, -82);
  loft(c, 'buttstock', w, [[e - 6, 2, -36, 30, .5], [e + 30, -2, -44, 34, .6], [e + 90, -12, -68, 38, .6], [L - 5, -34, -152, 42, .6]]); side(c, 'butt plate', 43, st, [[L - 6, -33, 3], [L, -35, 4], [L, -154, 4], [L - 6, -153, 3]]);
  finish(c);
}

/** MP 40: the tube on its folded frame, the long housing and stick magazine, the stock folded under. */
export function mp40(p, s) {
  const c = gun(p, s), L = c.L, st = M.blued, bk = poly(0x4a2f22), e = L - 28, f = e - 330;
  bar(c, 'barrel', st, 0, 0, f + 4, 9, { n: 12, open: 4.6 }); bar(c, 'muzzle nut', tint(st, 1.2), 0, 0, 20, 11, { n: 12, ribs: 4 }); winged(c, 16, 9, 18, { hood: true, w: 13 });
  if (!s.semi) side(c, 'rest bar', 12, bk, [[30, -7], [f - 20, -7], [f - 30, -16], [62, -16], [54, -28, 4], [42, -28, 4], [40, -14]]);
  bar(c, 'barrel nut', tint(st, .85), 0, f - 6, f + 24, 17, { n: 12 }); bar(c, 'receiver tube', st, 0, f + 20, e + 4, 20, { n: 14 }); bar(c, 'end cap', tint(st, .8), 0, e + 2, e + 24, 21, { n: 14, r1: 17 });
  block(c, 'cocking slot', 3, M.hole, f + 110, 6, e - 50, 13, { x: -18.4, bev: 0 }); rod(c, 'cocking handle', M.bare, [-16, 9, f + 118], [-42, 12, f + 116], 5.4, { n: 8 }); block(c, 'ejection port', 3, M.hole, f + 40, -4, f + 90, 13, { x: 18.6, bev: 0 });
  side(c, 'magazine housing', 34, st, [[f + 34, -12], [f + 86, -12], [f + 84, -74, 4], [f + 36, -74, 4]], { marks: [cuts(f + 40, -68, f + 80, -22, 5, { m: .6, fill: .35 })] }); mag(c, f + 42, -70, { d: 34, len: 142, w: 23, m: M.dark, ribs: 1 });
  side(c, 'lower frame', 31, bk, [[f + 86, -12], [e + 10, -12], [e + 12, -26, 5], [e - 44, -42, 4], [f + 170, -44, 4], [f + 100, -28, 8]], { marks: [line([[f + 100, -18], [e, -18]], .6, 1.4), pin(f + 190, -30, 4)] });
  side(c, 'grip', 32, bk, [[e - 88, -38], [e - 40, -38], [e - 34, -60, 10], [e - 14, -122, 6], [e - 22, -132, 6], [e - 52, -130, 6], [e - 66, -80, 12]], { bev: 5, marks: [cuts(e - 78, -118, e - 26, -56, 7, { m: .7, fill: .3, lean: -14 })] }); hold(c, e - 54, -80);
  guard(c, e - 146, e - 82, -40, { d: 32, w: 11, m: st, front: 12, rear: 8 }); leaf(c, e - 60, e - 32, 19, 10);
  if (!s.semi) { for (const x of [-22, 22]) rod(c, 'folded stock arm', st, [x, -24, e + 6], [x, -50, f + 104], 4.6); disc(c, 'stock hinge', st, e + 6, -22, 11, -25, 25, 10); side(c, 'butt plate', 46, st, [[f + 98, -40, 4], [f + 114, -42, 4], [f + 116, -58, 3], [f + 102, -96, 5], [f + 92, -94, 5]]); }
  finish(c);
}

/** STEN Mk II: a tube with a perforated barrel shroud, the magazine out to the left, a T or loop stock. */
export function sten(p, s) {
  const c = gun(p, s), L = c.L, st = M.park, d = M.dark, e = L - 190, f = e - 290;
  bar(c, 'barrel', M.gray, 0, 0, f, 8, { n: 12, open: 4.6 }); bar(c, 'barrel shroud', d, 0, f - 82, f + 12, 18, { n: 14 }); for (let i = 0; i < 3; i++) for (const a of [0, 1.57, 3.14, 4.71]) rod(c, 'shroud hole', M.hole, [Math.cos(a) * 17, Math.sin(a) * 17, f - 64 + i * 26], [Math.cos(a) * 18.4, Math.sin(a) * 18.4, f - 64 + i * 26], 6.5, { n: 8 });
  bar(c, 'receiver tube', st, 0, f + 10, e, 19, { n: 14 }); bar(c, 'end cap', d, 0, e - 2, e + 14, 20.5, { n: 12 });
  // The magazine housing turns about the tube; the magazine stands straight out to the left.
  bar(c, 'magazine housing', d, 0, f + 24, f + 84, 23, { n: 14 }); block(c, 'magazine well', 40, d, f + 30, -15, f + 78, 15, { x: -38 }); block(c, 'magazine', 130, M.black, f + 36, -11, f + 72, 11, { x: -112, bev: 2 }); block(c, 'floorplate', 6, st, f + 33, -13, f + 75, 13, { x: -178 });
  block(c, 'ejection port', 3, M.hole, f + 34, -6, f + 80, 12, { x: 22.6, bev: 0 }); block(c, 'cocking slot', 3, M.hole, f + 96, 5, e - 50, 12, { x: 17.4, bev: 0 }); rod(c, 'cocking handle', M.bare, [14, 8, f + 120], [44, 8, f + 120], 5.4, { n: 8 });
  side(c, 'trigger housing', 30, st, [[f + 150, -10], [e - 14, -10], [e - 14, -38, 4], [f + 158, -38, 6]], { marks: [pin(f + 170, -26, 4), pin(e - 30, -26, 4)] }); guard(c, e - 90, e - 24, -36, { d: 32, w: 11, m: st });
  rod(c, 'stock tube', st, [0, -8, e + 10], [0, -34, L - 10], 9, { n: 10 }); rod(c, 'grip', st, [0, -10, e + 18], [0, -96, e + 44], 8, { n: 10 }); rod(c, 'stock brace', st, [0, -94, e + 44], [0, -26, e + 122], 6); side(c, 'butt plate', 34, d, [[L - 12, 26, 4], [L, 26, 4], [L, -106, 5], [L - 12, -106, 5]]); hold(c, e + 28, -52);
  post(c, f - 74, 17, 12, { foot: 14 }); side(c, 'rear sight', 18, d, [[e - 30, 17], [e - 18, 17], [e - 18, 38, 4], [e - 30, 38, 4]], {}); finish(c);
}

/** M3 "grease gun": a fat stamped tube, a slim barrel, the wire stock. */
export function grease(p, s) {
  const c = gun(p, s), L = c.L, st = M.park, d = M.dark, e = L - 206, f = e - 268;
  bar(c, 'barrel', d, 0, 0, f, 9, { n: 12, open: 6 }); bar(c, 'barrel nut', tint(st, .8), 0, f - 22, f + 4, 17, { n: 12, ribs: 6 });
  loft(c, 'receiver', st, [[f, 20, -20, 40, .75], [f + 10, 28, -30, 54, .75], [e - 14, 28, -30, 54, .75], [e, 20, -24, 42, .75]], { marks: [line([[f + 12, -12], [e - 12, -12]], .55, 2.2), onR(port(f + 60, 4, f + 128, 24)), line([[f + 144, 20], [e - 20, 20]], .7)] });
  side(c, 'port cover', 34, tint(st, 1.15), [[f + 58, 25, 3], [f + 132, 25, 3], [f + 128, 33, 3], [f + 62, 33, 3]]);
  side(c, 'magazine housing', 34, st, [[f + 66, -24], [f + 122, -24], [f + 120, -62, 3], [f + 68, -62, 3]]); mag(c, f + 74, -58, { d: 38, len: 162, w: 27, m: d, ribs: 1 });
  side(c, 'grip', 34, st, [[e - 84, -26], [e - 26, -26], [e - 20, -50, 12], [e - 6, -120, 6], [e - 12, -128, 5], [e - 50, -128, 5], [e - 60, -70, 12]], { bev: 5, marks: [cuts(e - 72, -116, e - 14, -46, 8, { m: .7, fill: .3, lean: -10 })] }); hold(c, e - 40, -72); guard(c, e - 142, e - 70, -28, { d: 36, w: 13, m: st });
  for (const x of [-22, 22]) { rod(c, 'stock wire', M.gray, [x, -8, f + 40], [x, -8, L - 6], 4); rod(c, 'butt wire', M.gray, [x, -8, L - 6], [x, -104, L - 4], 4); } rod(c, 'butt wire', M.gray, [-22, -104, L - 4], [22, -104, L - 4], 4);
  post(c, f + 16, 27, 11, { foot: 18 }); side(c, 'rear sight', 16, d, [[e - 34, 26], [e - 14, 26], [e - 16, 44, 3], [e - 30, 44, 3]]); finish(c);
}

/** MAC-10 and MAC-11: a small welded box, the magazine in the grip, the stock pushed in, a strap. */
export function mac(p, s) {
  const c = gun(p, s), k = s.k ?? 1, L = c.L, st = M.park, d = M.dark, f = 32, e = L - 12;
  bar(c, 'barrel', d, 0, 0, f + 6, 10 * k, { n: 12, ribs: 4, open: 5.4 * k });
  side(c, 'upper receiver', 48 * k, st, [[f, -8], [f, 26 * k, 3], [e, 26 * k, 3], [e, -8]], { bev: 3, marks: [onR(port(f + 74 * k, 2, f + 128 * k, 20 * k)), line([[f + 4, -2], [e - 4, -2]], .6), onL(text(f + 70 * k, 8, 10 * k, s.title, 1.6))] });
  side(c, 'lower receiver', 46 * k, tint(st, .84), [[f + 8, -6], [e - 2, -6], [e - 2, -32 * k, 4], [f + 8, -32 * k, 4]], { bev: 3, marks: [pin(f + 22, -20 * k, 4), pin(e - 16, -18 * k, 4)] });
  block(c, 'cocking slot', 12, M.hole, f + 40, 26 * k - .4, f + 150 * k, 26 * k + .6, { bev: 0 }); rod(c, 'cocking knob', M.bare, [0, 25 * k, f + 60], [0, 25 * k + 13, f + 60], 8 * k, { n: 10 });
  const gz = f + 96 * k; side(c, 'grip', 36 * k, d, [[gz, -30 * k], [gz + 54 * k, -30 * k], [gz + 54 * k, -108 * k, 4], [gz, -108 * k, 4]], { bev: 4, marks: [checker([[gz + 7, -42 * k], [gz + 46 * k, -42 * k], [gz + 46 * k, -100 * k], [gz + 7, -100 * k]], 4)] }); mag(c, gz + 7, -106 * k, { d: 40 * k, len: 58 * k, w: 26 * k, m: M.black, ribs: 1 }); hold(c, gz + 27 * k, -62 * k);
  guard(c, gz - 62 * k, gz + 2, -31 * k, { d: 34 * k, w: 13, m: st, front: 6, rear: 5 });
  for (const x of [-16 * k, 16 * k]) rod(c, 'stock rod', M.bare, [x, -14 * k, e - 60], [x, -14 * k, L - 3], 3.6); side(c, 'folded butt', 40 * k, M.bare, [[L - 8, -10 * k, 2], [L, -10 * k, 2], [L, -40 * k, 3], [L - 8, -40 * k, 3]]);
  post(c, f + 8, 26 * k, 9, { foot: 14 }); block(c, 'rear sight', 22 * k, d, e - 12, 24 * k, e - 4, 26 * k + 11); side(c, 'front strap', 22, flat(0x4a4e42), [[f + 6, -30 * k], [f + 16, -30 * k], [f + 34, -94 * k, 5], [f + 24, -96 * k, 5]], { bev: 0 }); finish(c);
}

/** The Kriss Vector: a tall action dropping ahead of the grip, a Glock magazine behind the foregrip. */
export function vector(p, s) {
  const c = gun(p, s), L = c.L, m = M.poly, d = M.polyDark, st = M.black, e = L - 212, f = e - 274;
  bar(c, 'barrel', st, -26, 0, f + 6, 9, { n: 12, open: 5.8 });
  side(c, 'upper receiver', 44, m, [[f, -44, 6], [f + 4, 22, 5], [e, 24, 4], [e, -22, 4], [f + 140, -26, 6]], { bev: 6, marks: [onR(port(f + 86, -16, f + 146, 2)), line([[f + 12, 8], [e - 6, 8]], .6, 1.8), text(f + 190, -8, 12, 'KRISS', 1.6), pin(e - 16, -10, 4)] });
  side(c, 'action housing', 42, d, [[f + 8, -40], [f + 138, -24], [f + 134, -96, 6], [f + 116, -132, 8], [f + 66, -134, 8], [f + 52, -96, 14], [f + 14, -62, 10]], { bev: 6, marks: [pin(f + 66, -52, 4), pin(f + 112, -96, 4), line([[f + 60, -88], [f + 126, -88]], .6), rect(f + 76, -80, f + 118, -48, .8)] });
  mag(c, f + 80, -128, { d: 34, len: 96, w: 26, m: M.dark, ribs: 1, lean: .08 }); foregrip(c, f + 32, -56, d, 74);
  side(c, 'lower receiver', 34, d, [[f + 130, -22], [e + 2, -20], [e + 2, -34, 5], [e - 34, -44, 4], [f + 132, -48]]); grip(c, 'ar', e - 64, -40, d); guard(c, f + 134, e - 58, -42, { d: 34, w: 13, m: d, front: 6 });
  rail(c, f + 8, e - 8, 22); flip(c, f + 26, 30); flip(c, e - 30, 30); block(c, 'stock hinge', 30, st, e - 2, -18, e + 14, 14); stock(c, 'moe', e + 10, m); finish(c);
}

/** B&T APC9K: the smooth clamshell receiver, a short forend, a retracting stock. */
export function apc(p, s) {
  const c = gun(p, s), L = c.L, m = M.black, d = M.polyDark, e = L - 160, f = e - 270;
  bar(c, 'barrel', M.dark, 0, 0, f + 6, 9, { n: 12, open: 4.6 }); bar(c, 'muzzle lugs', M.dark, 0, 10, 26, 11.5, { n: 6 });
  side(c, 'receiver', 38, m, [[f, -20, 5], [f + 4, 24, 5], [e, 26, 5], [e, -18, 4]], { bev: 6, marks: [onR(port(f + 110, -4, f + 166, 13)), line([[f + 8, 16], [e - 6, 16]], .62), cuts(f + 16, -10, f + 84, 4, 3, { m: .34, fill: .64 }), text(e - 50, 2, 10, 'APC9', 1.6)] }); rail(c, f + 6, e - 4, 24);
  const w0 = f + 98; side(c, 'lower receiver', 30, d, [[f + 84, -18], [e + 2, -16], [e, -34, 6], [e - 30, -44, 4], [w0 + 50, -44, 4], [w0 + 46, -72, 3], [w0 - 6, -70, 3], [w0 - 8, -34, 6]], { marks: [pin(e - 40, -28, 5, 1.4), pin(w0 + 20, -30, 3)] }); mag(c, w0, -66, { d: 36, len: 126, curve: .1, w: 23, m: poly(0x5a5e60), ribs: 1, witness: true });
  grip(c, 'ar', e - 60, -40, d); guard(c, w0 + 50, e - 54, -42, { d: 32, w: 12, m: d }); side(c, 'hand stop', 24, d, [[f + 8, -18], [f + 34, -18], [f + 22, -46, 5], [f + 6, -44, 5]]); redDot(c, e - 120, 31); flip(c, f + 26, 31);
  for (const x of [-16, 16]) rod(c, 'stock rail', M.gray, [x, 4, f + 160], [x, 4, L - 10], 4.6); block(c, 'end cap', 40, m, e - 2, -20, e + 14, 24, { bev: 5 }); side(c, 'butt pad', 38, M.rubber, [[L - 16, 22, 5], [L, 20, 6], [L, -92, 7], [L - 10, -94, 6], [L - 16, -40, 8]]); finish(c);
}

/** Luty-pattern guns: square tube, hose clamps, a bent-bar grip, a perforated shroud, weld beads. */
export function luty(p, s) {
  const c = gun(p, s), L = c.L, st = s.m ?? M.gray, b = M.bare, rust = flat(0x7a5238), e = L - 176, f = e - 206;
  bar(c, 'barrel', M.pipe, 0, 0, f + 4, 8.6, { n: 12, open: 5 }); bar(c, 'barrel shroud', tint(st, .8), 0, 48, f + 6, 17, { n: 12 }); for (let i = 0; i < Math.floor((f - 60) / 26); i++) for (const a of [0, 1.57, 4.71, 3.14]) rod(c, 'shroud hole', M.hole, [Math.cos(a) * 16, Math.sin(a) * 16, 64 + i * 26], [Math.cos(a) * 17.6, Math.sin(a) * 17.6, 64 + i * 26], 6, { n: 8 });
  block(c, 'receiver', 42, st, f, -22, e, 22, { bev: 2, marks: [onR(port(f + 44, -4, f + 92, 14)), line([[f + 6, -12], [e - 6, -12]], .6), pin(f + 14, 12, 4), pin(e - 14, 12, 4), pin(f + 14, -14, 4), pin(e - 14, -14, 4), rect(f + 100, -8, f + 160, -2, 0x7a5238), text(f + 130, 10, 10, s.title, .5)] });
  for (const z of [f - 1, e - 7]) block(c, 'weld bead', 45, rust, z, -23.5, z + 7, 23.5, { bev: 3 }); block(c, 'cocking slot', 10, M.hole, f + 40, 21.6, f + 140, 22.6, { bev: 0 }); rod(c, 'cocking bolt', b, [0, 20, f + 60], [0, 40, f + 60], 6, { n: 6 });
  block(c, 'magazine housing', 34, tint(st, .84), f + 36, -62, f + 86, -20, { bev: 1.5 }); mag(c, f + 43, -58, { d: s.md ?? 34, len: s.ml ?? 150, w: 24, m: M.dark, ribs: 1 });
  side(c, 'grip', 30, tint(st, .72), [[e - 62, -20], [e - 24, -20], [e - 8, -112, 3], [e - 44, -114, 3]], { bev: 2, marks: [cuts(e - 60, -106, e - 8, -34, 8, { m: 0x2a2c2e, fill: .8, lean: -12 })] }); hold(c, e - 34, -66);
  side(c, 'trigger guard', 12, b, [[e - 122, -20], [e - 52, -20], [e - 48, -52, 4], [e - 118, -52, 4]], { holes: [[[e - 118, -23], [e - 55, -23], [e - 53, -48], [e - 114, -48]]], bev: 0 }); trigger(c, e - 80, -22, 24);
  for (const x of [-17, 17]) { rod(c, 'stock bar', b, [x, 6, e - 4], [x, 2, L - 8], 4.4); rod(c, 'stock brace', b, [x, -14, e - 4], [x, -86, L - 8], 4.4); } block(c, 'butt plate', 40, st, L - 10, -96, L, 12, { bev: 1.5, marks: [pin(L - 5, -4, 2)] }); finish(c);
}

// --- machine guns ---------------------------------------------------------------------------------------

/** A hanging belt of cartridges from the feed tray at (z, y) down into its box or pouch. */
function belt(c, z, y, n, r = 5.5, len = 52) {
  for (let i = 0; i < n; i++) { const a = [-26 - Math.min(i, 2) * 7, y - i * r * 1.9, 0]; rod(c, 'belt cartridge', M.brass, [a[0], a[1], z], [a[0], a[1], z + len * .72], r, { n: 8 }); rod(c, 'belt bullet', M.copper, [a[0], a[1], z], [a[0], a[1], z - len * .28], r * .72, { n: 8, r1: r * .15 }); block(c, 'belt link', r * 2.2, M.dark, z + len * .2, a[1] - r * .9, z + len * .42, a[1] + r * .9, { x: a[0], bev: 0 }); }
}

/** M249, M240 and M60, the belt-fed guns. spec: kind, title, box (magazine box material). */
export function beltFed(p, s) {
  const c = gun(p, s), L = c.L, k = s.kind, st = M.black, d = M.dark, m = M.poly, e = L - (k === 'm60' ? 250 : k === 'm240' ? 262 : 240), f = e - (k === 'm249' ? 300 : 350), h = k === 'm249' ? 0 : 5, bz = Math.max(150, f - (k === 'm240' ? 330 : 280));
  muzzle(c, k === 'm249' ? 'birdcage' : 'prong', 0, 52, 13); bar(c, 'barrel', d, 0, 46, f + 6, 9.6, { n: 12, r1: 13 });
  side(c, 'front sight base', 16, d, [[64, -11], [92, -11], [90, 12], [84, 44, 3], [74, 44, 3], [66, 12]]); block(c, 'front post', 3, d, 77, 42, 81, 54, { bev: 0 });
  // Gas tube under the barrel.
  bar(c, 'gas tube', st, -26, k === 'm60' ? 210 : bz - 6, f + 10, k === 'm60' ? 13 : 10.5, { n: 12 }); side(c, 'gas block', 24, d, [[bz - 24, -38, 4], [bz + 16, -38, 4], [bz + 16, 14, 4], [bz - 18, 14, 4]], { marks: [pin(bz - 4, -26, 5)] });
  // Forend.
  const h0 = f - (k === 'm60' ? 210 : 176);
  if (k === 'm249') { side(c, 'handguard', 46, m, [[h0, -38, 7], [h0 + 6, -10, 5], [f + 4, -8], [f + 4, -46, 4], [h0 + 20, -46, 10]], { bev: 8, marks: [cuts(h0 + 20, -40, f - 14, -18, 8, { m: .68, fill: .4 })] }); side(c, 'heat shield', 30, d, [[h0 - 40, 8, 4], [f, 8], [f, 20, 4], [h0 - 36, 20, 4]], { marks: [cuts(h0 - 30, 11, f - 10, 17, 11, { m: .35, fill: .6 })] }); }
  if (k === 'm60') { side(c, 'handguard', 58, m, [[h0, -44, 8], [h0 + 4, 14, 8], [f + 2, 18, 4], [f + 2, -52, 6], [h0 + 14, -52, 8]], { bev: 12, marks: [cuts(h0 + 20, -4, f - 14, 8, 7, { m: .32, fill: .6 }), grooves(h0 + 16, -44, f - 12, -16, 4, .68)] }); }
  if (k === 'm240') { bar(c, 'barrel jacket ring', d, 0, h0 + 120, h0 + 134, 15, { n: 12 }); block(c, 'heat shield', 24, d, h0 - 20, 11, f - 6, 20, { marks: [cuts(h0 - 10, 12, f - 16, 18, 12, { m: .35, fill: .55 })] }); }
  // Receiver, feed tray cover, rear sight.
  const b = -52 - h, t = 26;
  side(c, 'receiver', k === 'm249' ? 46 : 54, st, [[f, b, 4], [f, t], [e, t], [e, b + 6, 5], [e - 90, b, 3]], { bev: 4, marks: [line([[f + 6, -14], [e - 6, -14]], .55, 2), rect(f + 130, -34, e - 20, -22, .82), pin(f + 18, -34, 4), pin(f + 18, 6, 4), ...[0, 1, 2, 3, 4].map((i) => pin(f + 60 + i * 44, b + 9, 2.6)), pin(e - 16, -6, 4), onR(port(f + 88, -8, f + 156, 10)), text(e - 70, 6, 13, s.title, 1.7)] });
  side(c, 'feed cover', k === 'm249' ? 48 : 56, tint(st, 1.16), [[f + 16, t - 2], [f + 20, t + 24, 8], [f + 180, t + 26, 6], [f + 220, t + 12, 6], [e - 30, t + 8, 4], [e - 30, t - 2]], { bev: 6, marks: [cuts(f + 40, t + 3, f + 170, t + 19, 5, { m: .72, fill: .35 }), pin(f + 28, t + 8, 4)] });
  block(c, 'feed tray', 70, d, f + 56, 12, f + 146, 19, { x: -14 }); if (k === 'm249') rail(c, f + 40, f + 170, t + 25, { h: 8 });
  leaf(c, e - 86, e - 44, t + 7, 18, { w: 22 }); rod(c, 'cocking handle', d, [24, -20, f + 200], [46, -20, f + 196], 6, { n: 8 });
  // Ammunition.
  if (k === 'm249') { side(c, 'ammunition box', 78, s.box ?? M.od, [[f + 40, b + 2, 4], [f + 178, b + 2, 4], [f + 172, b - 112, 10], [f + 52, b - 112, 10]], { x: -8, bev: 6, marks: [line([[f + 48, b - 22], [f + 172, b - 22]], .62, 2), text(f + 110, b - 58, 12, '5.56 NATO', 1.7), cuts(f + 60, b - 104, f + 164, b - 84, 7, { m: .78, fill: .3 })] }); belt(c, f + 78, 12, 7, 4.6, 46); }
  else { belt(c, f + 74, 14, 9, 6, 60); side(c, 'belt pouch', 60, s.box ?? M.od, [[f + 40, -76, 6], [f + 150, -76, 6], [f + 156, -158, 14], [f + 36, -158, 14]], { x: -36, bev: 10, marks: [line([[f + 42, -98], [f + 152, -98]], .6, 2), rect(f + 86, -112, f + 106, -90, .7)] }); }
  // Carry handle, bipod.
  const cz = k === 'm60' ? h0 + 60 : f - 80; side(c, 'carry handle', 13, d, [[cz, 10], [cz + 12, 10], [cz + 22, 62], [cz + 116, 62], [cz + 116, 80, 6], [cz + 14, 80, 8]], { bev: 1.5 }); side(c, 'carry handle grip', 22, m, [[cz + 30, 59, 4], [cz + 114, 59, 4], [cz + 114, 82, 6], [cz + 30, 82, 6]], { bev: 6 });
  bipod(c, bz + 4, -36, Math.min(240, bz - 20), { down: 16 });
  // Grip and stock.
  grip(c, 'mg', e - 72, b + 6, m); guard(c, e - 134, e - 66, b + 3, { d: 36, w: 13, m: st, front: 10 });
  if (k === 'm60') { side(c, 'stock', 46, m, [[e - 2, -50, 4], [e - 2, 26, 4], [e + 50, 28, 8], [L - 12, 26, 5], [L - 10, -92, 6], [L - 50, -94, 10], [e + 80, -54, 20]], { bev: 9, marks: [line([[e + 10, -6], [L - 20, -6]], .7, 2)] }); side(c, 'shoulder rest', 34, d, [[L - 40, 24], [L - 2, 24], [L, 32, 3], [L - 40, 32, 3]]); }
  else if (k === 'm240') side(c, 'stock', 46, m, [[e - 2, -46, 4], [e - 2, 20, 4], [e + 40, 20, 8], [e + 110, 6, 14], [L - 12, 10, 5], [L - 10, -104, 6], [L - 60, -100, 12], [e + 90, -58, 14]], { bev: 9, marks: [rect(L - 80, -74, L - 30, -20, .84)] });
  else side(c, 'stock', 44, m, [[e - 2, -44, 4], [e - 2, 18, 4], [e + 40, 16, 8], [L - 12, 14, 5], [L - 10, -100, 6], [L - 46, -100, 10], [L - 78, -62, 16], [e + 40, -46, 10]], { bev: 8, marks: [line([[e + 10, -8], [L - 18, -8]], .7, 2), pin(L - 40, -40, 5)] });
  side(c, 'butt pad', 47, M.rubber, [[L - 13, k === 'm60' ? 26 : 12, 4], [L, k === 'm60' ? 22 : 8, 6], [L, -90, 6], [L - 13, -99, 4]]); finish(c);
}

/** The BAR: a long slab receiver in walnut, the gas tube, the bottom magazine, the muzzle bipod. */
export function bar1918(p, s) {
  const c = gun(p, s), L = c.L, st = M.blued, w = M.walnut, e = L - 292, f = e - 300, h0 = f - 196;
  bar(c, 'flash hider', M.dark, 0, 0, 62, 12.5, { n: 12, open: 6 }); bar(c, 'barrel', st, 0, 58, f + 4, 9, { n: 12, r1: 14 }); bar(c, 'gas tube', st, -24, 210, f + 6, 10, { n: 12 }); side(c, 'gas block', 24, st, [[206, -36, 4], [244, -36, 4], [244, 13, 4], [212, 13, 4]]); winged(c, 90, 8, 24, { w: 16 });
  loft(c, 'forend', w, [[h0, -2, -44, 42, .55], [h0 + 14, 2, -50, 52, .55], [f - 30, 4, -52, 54, .55], [f, 2, -48, 48, .5]], { marks: [checker([[h0 + 30, -10], [f - 30, -8], [f - 36, -42], [h0 + 36, -40]], 4)] });
  side(c, 'receiver', 44, st, [[f, -50, 3], [f, 18, 4], [f + 40, 24, 6], [e - 60, 24, 10], [e - 10, 8, 14], [e, 4], [e, -44, 4], [e - 60, -52]], { bev: 4, marks: [onR(port(f + 88, -6, f + 170, 14)), line([[f + 6, -20], [e - 8, -20]], .55, 2), pin(f + 20, -34, 4), pin(e - 30, -34, 4), onL(text(f + 130, -4, 13, 'M1918A2', 1.7))] });
  mag(c, f + 70, -48, { d: 82, len: 118, w: 27, m: M.dark, ribs: 2 }); guard(c, e - 104, e - 34, -50, { d: 34, w: 13, m: st, front: 12, rear: 12 }); leaf(c, e - 64, e - 14, 20, 26, { w: 18 }); rod(c, 'charging handle', M.bare, [-20, 6, f + 60], [-44, 6, f + 60], 6, { n: 8 });
  side(c, 'grip', 34, w, [[e - 36, -46], [e - 2, -30], [e + 20, -34, 10], [e + 36, -108, 8], [e + 24, -120, 8], [e - 2, -114, 8], [e - 14, -70, 12]], { bev: 6, marks: [checker([[e - 10, -58], [e + 18, -54], [e + 26, -102], [e + 4, -104]], 3.6)] }); hold(c, e + 8, -78);
  loft(c, 'buttstock', w, [[e - 4, 6, -44, 38, .5], [e + 40, 2, -54, 42, .6], [e + 120, -10, -84, 44, .6], [L - 10, -26, -150, 46, .6]]); side(c, 'butt plate', 47, st, [[L - 11, -25, 4], [L, -28, 5], [L, -152, 5], [L - 11, -151, 4]]); side(c, 'shoulder rest', 30, st, [[L - 30, -24], [L - 2, -26], [L, -18, 3], [L - 30, -16, 3]]);
  block(c, 'bipod collar', 36, st, 66, -18, 84, 16, { bev: 6 }); for (const x of [-20, 20]) { rod(c, 'bipod leg', st, [x, -14, 76], [x * 1.4, -44, 286], 5.4); block(c, 'bipod foot', 16, st, 280, -54, 300, -36, { x: x * 1.4 }); } finish(c);
}

/** The Browning M2: the great box receiver, the perforated barrel support, spade grips, a belt. */
export function m2hb(p, s) {
  const c = gun(p, s), L = c.L, st = M.park, d = M.dark, e = L - 110, f = e - 560;
  bar(c, 'flash hider', d, 0, 0, 90, 24, { n: 14, r1: 16, open: 17 }); bar(c, 'barrel', d, 0, 80, f - 200, 15, { n: 14, r1: 19 }); bar(c, 'barrel support', st, 0, f - 210, f + 6, 30, { n: 14 }); for (let i = 0; i < 4; i++) for (let a = 0; a < 6; a++) { const q = (a * Math.PI) / 3; rod(c, 'support hole', M.hole, [Math.cos(q) * 29, Math.sin(q) * 29, f - 180 + i * 46], [Math.cos(q) * 30.6, Math.sin(q) * 30.6, f - 180 + i * 46], 9, { n: 10 }); }
  side(c, 'barrel carrier', 14, d, [[f - 330, 14], [f - 318, 14], [f - 300, 74], [f - 190, 74], [f - 190, 92, 6], [f - 312, 92, 8]], { bev: 2 });
  side(c, 'receiver', 92, st, [[f, -78, 4], [f, 42, 4], [e, 42, 4], [e, -78, 4]], { bev: 5, marks: [line([[f + 8, -34], [e - 8, -34]], .55, 2.4), line([[f + 8, 20], [e - 8, 20]], .6, 2), ...Array.from({ length: 10 }, (_, i) => pin(f + 26 + i * 56, -66, 5)), ...Array.from({ length: 6 }, (_, i) => pin(f + 26 + i * 100, 32, 4)), onR(port(f + 130, -12, f + 250, 14), rect(f + 290, -20, e - 30, -6, .5)), onL(text(f + 420, -8, 24, 'CAL .50 M2', 1.6))] });
  side(c, 'feed cover', 84, tint(st, 1.15), [[f + 60, 40], [f + 66, 72, 8], [f + 330, 72, 8], [f + 350, 40]], { bev: 7, marks: [cuts(f + 90, 47, f + 310, 64, 6, { m: .74, fill: .3 })] }); side(c, 'rear sight', 40, d, [[f + 380, 40], [f + 470, 40], [f + 470, 74, 4], [f + 452, 78, 4], [f + 440, 54]]); post(c, f + 20, 40, 34, { foot: 34, w: 8 });
  rod(c, 'charging handle', d, [44, -14, e - 180], [86, -14, e - 180], 10, { n: 10 }); rod(c, 'charging grip', M.wood, [84, -14, e - 180], [112, -14, e - 180], 13, { n: 10 });
  block(c, 'back plate', 100, d, e - 2, -78, e + 14, 40, { bev: 4 }); bar(c, 'buffer tube', st, -10, e + 12, e + 60, 24, { n: 14 }); for (const x of [-42, 42]) { for (const y of [32, -70]) rod(c, 'spade grip arm', d, [x, y, e + 8], [x, y, L - 14], 7); rod(c, 'grip', M.wood, [x, -58, L - 14], [x, 20, L - 14], 14, { n: 12 }); for (const y of [22, -66]) rod(c, 'spade grip collar', d, [x, y, L - 14], [x, y + 8, L - 14], 13, { n: 12 }); }
  block(c, 'trigger plate', 34, M.gray, e + 14, 8, e + 42, 22, { bev: 3 }); hold(c, L - 14, -20);
  for (let i = 0; i < 6; i++) { rod(c, 'belt cartridge', M.brass, [-58 - i * 20, 22 - i * i * 1.6, f + 186], [-58 - i * 20, 22 - i * i * 1.6, f + 290], 9.4, { n: 10 }); rod(c, 'belt bullet', M.copper, [-58 - i * 20, 22 - i * i * 1.6, f + 186], [-58 - i * 20, 22 - i * i * 1.6, f + 144], 6.4, { n: 8, r1: 1 }); } finish(c);
}

export const AUTOS = {
  tommygun: [thompson, {}], mp40: [mp40, {}], mp40semi: [mp40, { semi: true }], sten: [sten, {}], greasegun: [grease, {}],
  mac_10: [mac, { L: 270, title: 'M10', note: 'Drawn at 270 mm, the MAC-10 with its stock pushed in.' }], mac_11: [mac, { L: 230, k: .86, title: 'M11', note: 'Drawn at 230 mm, the MAC-11 with its stock pushed in.' }],
  TDI: [vector, {}], bt_apc9k: [apc, {}], smg_9mm: [luty, { title: '9x19' }], smg_40: [luty, { title: '.40', m: steel(0x6a6e70), md: 36, ml: 140 }], smg_45: [luty, { title: '.45', m: steel(0x565248), md: 38, ml: 130 }],
  m249: [beltFed, { kind: 'm249', title: 'M249' }], m249_semi: [beltFed, { kind: 'm249', title: 'M249S', box: poly(0x6a6452) }], m240: [beltFed, { kind: 'm240', title: 'M240' }], m60: [beltFed, { kind: 'm60', title: 'M60' }], m60_semi: [beltFed, { kind: 'm60', title: 'M60', box: poly(0x6a6452) }],
  m1918: [bar1918, {}], m2browning: [m2hb, {}],
};
