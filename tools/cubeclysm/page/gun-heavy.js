// Grenade launchers, rocket launchers, rotary guns, flamethrowers and tripod guns, in millimetres
// (gun-draw.js).
import {
  M, bar, block, checker, cuts, disc, drop, finish, flat, glow, grooves, gun, hold, line, loft, onL, onR, pin, poly, port, rect, rod, shade, side, steel, text,
} from './gun-draw.js';
import { bipod, flip, foregrip, grip, guard, leaf, post, rail, redDot, scope, sling, trigger } from './gun-parts.js';
import { stock } from './gun-rifles.js';

const tint = (m, k) => ({ ...m, hex: shade(m.hex, k) });
/** A 40 mm barrel: thin wall, a rolled lip at the muzzle, a dark bore. */
const tube40 = (c, m, y, z0, z1, x = 0) => { bar(c, 'barrel', m, y, z0 + 4, z1, 22.5, { n: 16, x }); bar(c, 'muzzle lip', tint(m, 1.15), y, z0, z0 + 14, 24.5, { n: 16, x, open: 20.2 }); };
const ladder = (c, z, y, m = M.dark, x = 0) => side(c, 'leaf sight', 24, m, [[z, y], [z + 62, y], [z + 62, y + 7], [z + 12, y + 9], [z + 10, y + 34, 3], [z, y + 34, 3]], { x });

/** M79: the fat short barrel on a walnut stock, breaking at the receiver. */
export function m79(p, s) {
  const c = gun(p, s), L = c.L, st = M.park, w = M.walnut, b = 368;
  tube40(c, st, 0, 0, b); side(c, 'front sight', 12, M.dark, [[14, 22], [46, 22], [40, 46, 3], [30, 46, 3]]); ladder(c, 190, 22);
  loft(c, 'forend', w, [[178, -6, -34, 44, .6], [190, 0, -44, 56, .55], [b - 20, 2, -46, 56, .5], [b - 4, 0, -42, 50, .5]], { marks: [line([[190, -14], [b - 10, -14]], .7, 1.6)] });
  side(c, 'receiver', 50, st, [[b - 6, -40, 4], [b - 6, 22, 4], [b + 34, 26, 6], [b + 78, 14, 10], [b + 92, -4], [b + 88, -44, 6]], { bev: 6, marks: [disc2(b + 6, -26), line([[b - 2, 4], [b + 74, 4]], .6), pin(b + 58, -20, 4)] });
  side(c, 'barrel latch', 14, M.dark, [[b + 44, 18], [b + 80, 10], [b + 104, 20, 3], [b + 100, 28, 3], [b + 48, 30, 4]]); guard(c, b + 12, b + 84, -40, { d: 36, w: 13, m: st, front: 12, rear: 14 });
  loft(c, 'buttstock', w, [[b + 84, 4, -44, 44, .7], [b + 116, -8, -52, 40, .85], [b + 146, -14, -70, 42, .9], [b + 186, -10, -92, 46, .7], [L - 18, -20, -146, 48, .6]], { marks: [line([[b + 170, -30], [L - 24, -44]], .8)] }); side(c, 'butt pad', 48, M.rubber, [[L - 19, -19, 4], [L, -22, 6], [L, -146, 6], [L - 19, -147, 4]]);
  sling(c, 184, -36); sling(c, L - 90, -122); hold(c, b + 124, -36); finish(c);
}
const disc2 = (z, y) => (pic) => { pin(z, y, 9, .7)(pic); pin(z, y, 4, 1.4)(pic); };

/** The M203 and M320 modules, and the launchers built on them. spec.kind: m203 | m320 | m320s | crude */
export function under40(p, s) {
  const c = gun(p, s), L = c.L, k = s.kind, st = M.black, d = M.dark, m = M.poly, b = k === 'm203' || k === 'crude' ? 305 : 280;
  tube40(c, k === 'crude' ? M.park : st, 0, 0, b);
  if (k === 'm203' || k === 'crude') {
    side(c, 'barrel grip', 54, m, [[b - 196, -27, 8], [b - 188, 14, 6], [b - 14, 14, 5], [b - 14, -29, 6]], { bev: 14, marks: [cuts(b - 180, -24, b - 24, 10, 11, { m: .66, fill: .4 })] });
    side(c, 'receiver', 48, st, [[b - 16, -26, 4], [b - 16, 24, 4], [b + 70, 24, 6], [b + 70, -10, 5], [b + 52, -26, 5]], { bev: 6, marks: [pin(b + 4, -14, 4), pin(b + 46, 8, 4), rect(b + 10, -8, b + 36, 12, .8), onL(text(b + 24, 14, 8, 'M203A1', 1.7))] });
    side(c, 'mount rail', 26, d, [[60, 22], [b + 64, 23], [b + 58, 34, 4], [66, 34, 4]], { marks: [cuts(70, 25, b + 50, 31, 14, { m: .5 })] }); for (const z of [84, b - 60]) side(c, 'barrel clamp', 34, d, [[z, 20], [z + 22, 20], [z + 22, 42, 5], [z, 42, 5]], { marks: [pin(z + 11, 34, 3)] });
    block(c, 'barrel latch', 8, M.gray, b - 30, 4, b + 4, 12, { x: -28 }); guard(c, b + 2, b + 62, -23, { d: 38, w: 13, m: st, front: 10 });
  } else {
    side(c, 'receiver', 50, m, [[b - 74, -26, 6], [b - 70, 26, 5], [b + 26, 28, 5], [b + 26, -22, 6]], { bev: 7, marks: [pin(b - 56, -10, 6, .6), pin(b + 14, 14, 4), rect(b - 40, -10, b + 8, 12, .84), onL(text(b - 16, 16, 9, 'M320', 1.8))] });
    side(c, 'mount', 26, d, [[b - 170, 22], [b + 20, 26], [b + 16, 37, 3], [b - 164, 34, 4]], { marks: [cuts(b - 156, 26, b + 8, 32, 9, { m: .5 })] }); bar(c, 'barrel sleeve', m, 0, b - 210, b - 72, 25.5, { n: 16, ribs: 12 });
    guard(c, b - 58, b, -24, { d: 34, w: 13, m, front: 10 }); grip(c, 'hk', b - 2, -20, m, { k: .9 });
  }
  if (k === 'm203') { // The magazine it hangs from serves as the grip; here a stub pistol grip.
    grip(c, 'slim', b + 54, -14, m, { k: .82 });
  } else if (k === 'm320s') {
    foregrip(c, 118, -24, d, 72); side(c, 'folded stock arm', 20, d, [[b + 20, 8, 4], [L - 10, 4, 4], [L - 10, -14, 4], [b + 20, -12, 4]]); side(c, 'butt pad', 40, M.rubber, [[L - 14, 24, 5], [L, 20, 6], [L, -84, 7], [L - 12, -88, 5]]); flip(c, b - 150, 34, 26); flip(c, b + 2, 36, 24);
  } else if (k === 'm320') ladder(c, b - 90, 36, d);
  else if (k === 'crude') {
    // Bolted by straps and a steel angle to a sawn rifle stock.
    side(c, 'steel angle', 30, M.pipe, [[b + 40, -22], [b + 40, 26], [b + 130, 14], [b + 130, -30]], { marks: [pin(b + 58, 4, 6, 1.4), pin(b + 86, 0, 6, 1.4), pin(b + 114, -6, 6, 1.4), rect(b + 96, -26, b + 126, -14, 0x7a5238)] }); ladder(c, 90, 34);
    loft(c, 'buttstock', M.birch, [[b + 92, 10, -36, 40, .6], [b + 122, 0, -50, 38, .8], [b + 156, -10, -76, 40, .85], [b + 210, -8, -96, 44, .7], [L - 8, -18, -140, 46, .6]]); side(c, 'butt plate', 47, M.gray, [[L - 9, -17, 3], [L, -18, 3], [L, -142, 3], [L - 9, -141, 3]]);
    for (const z of [b + 66, b + 176]) loft(c, 'tape wrap', flat(0x8a8c88), [[z, 18 - (z - b) * .14, -36 - (z - b) * .3, 44, .7], [z + 22, 15 - (z - b) * .14, -44 - (z - b) * .3, 46, .7]]); hold(c, b + 136, -36);
  }
  finish(c);
}

/** Milkor MGL: six chambers in the big drum, foregrip, collapsing stock, reflex sight. */
export function mgl(p, s) {
  const c = gun(p, s), L = c.L, st = M.black, d = M.dark, m = M.poly, z0 = 228, z1 = 356, cy = -34, R = 62;
  tube40(c, st, 0, 0, z0 - 4); bar(c, 'barrel shroud', m, 0, 96, z0 - 8, 27, { n: 14, ribs: 14 }); foregrip(c, 128, -24, m, 88);
  bar(c, 'cylinder', tint(st, .92), cy, z0, z1, R, { n: 18 }); bar(c, 'cylinder band', tint(st, 1.35), cy, z0 + 14, z0 + 22, R + 1.5, { n: 18 }); bar(c, 'cylinder band', tint(st, 1.35), cy, z1 - 24, z1 - 16, R + 1.5, { n: 18 });
  for (let i = 0; i < 6; i++) { const a = Math.PI / 2 + (i * Math.PI) / 3; bar(c, 'chamber', M.hole, cy + Math.sin(a) * 36, z0 - .8, z0 + 2, 15, { x: Math.cos(a) * 36, n: 12 }); const q = a + Math.PI / 6; rod(c, 'cylinder flute', d, [Math.cos(q) * (R - 3), cy + Math.sin(q) * (R - 3), z0 + 28], [Math.cos(q) * (R - 3), cy + Math.sin(q) * (R - 3), z1 - 30], 9, { n: 8 }); }
  for (const [a, b] of [[z0 - 14, z0 - 3], [z1 + 2, z1 + 20]]) side(c, 'frame plate', 92, st, [[a, -92, 14], [a, 26, 10], [b, 26, 6], [b, -92, 10]], { bev: 4 }); side(c, 'top strap', 30, st, [[z0 - 14, 24], [z1 + 20, 24], [z1 + 14, 38, 4], [z0 - 8, 38, 4]]); block(c, 'lower strap', 26, st, z0 - 10, -104, z1 + 16, -94, { bev: 3 }); rail(c, z0 - 6, z1 + 12, 38, { h: 7 }); redDot(c, z0 + 34, 45, { r: 18, len: 70 });
  side(c, 'rear frame', 40, m, [[z1 + 16, -48, 5], [z1 + 16, 12, 6], [z1 + 74, 4, 8], [z1 + 76, -40, 6]], { bev: 6, marks: [pin(z1 + 32, -10, 4), pin(z1 + 58, -26, 4)] }); grip(c, 'ar', z1 + 28, -44, m);
  side(c, 'trigger guard', 13, m, [[z1 + 18, -92, 4], [z1 + 22, -102, 6], [z1 + 60, -92, 6], [z1 + 58, -84], [z1 + 26, -92]], { bev: 0 }); trigger(c, z1 + 24, -46, 26);
  for (const x of [-9, 9]) rod(c, 'stock rod', d, [x, -8, z1 + 70], [x, -10, L - 12], 6, { n: 8 }); side(c, 'buttstock', 34, m, [[L - 92, -22, 5], [L - 88, 8, 5], [L - 12, 10, 5], [L - 10, -96, 6], [L - 34, -96, 8], [L - 48, -34, 12]], { marks: [line([[L - 82, -6], [L - 18, -6]], .7)] }); side(c, 'butt pad', 38, M.rubber, [[L - 13, 9, 4], [L, 6, 5], [L, -94, 5], [L - 13, -96, 4]]);
  finish(c);
}

/** The Hub 01 FSP: black aluminium, blue furniture and an enormous box of 40 mm. */
export function fsp(p, s) {
  const c = gun(p, s), L = c.L, st = M.black, b = poly(0x2d5c9e), d = M.dark, f = 170, e = L - 236;
  tube40(c, st, 0, 0, f + 6); side(c, 'handguard', 66, b, [[f - 100, -32, 8], [f - 92, 30, 8], [f + 110, 34, 5], [f + 110, -36, 5], [f - 70, -36, 8]], { bev: 14, marks: [cuts(f - 72, -12, f + 90, 10, 6, { m: .42, fill: .62 }), line([[f - 86, 22], [f + 104, 24]], .7, 2)] });
  side(c, 'receiver', 62, st, [[f + 106, -38, 4], [f + 106, 36, 5], [e, 34, 8], [e, -30, 8], [f + 250, -40, 4]], { bev: 7, marks: [onR(port(f + 134, -12, f + 226, 22)), line([[f + 112, -22], [e - 10, -20]], .6, 2), pin(f + 122, -30, 5, 1.4), pin(e - 20, 20, 5, 1.4), onL(text(f + 190, 2, 13, '40X46 LV', 1.8)), rect(e - 64, -12, e - 18, -4, 0x5a9ae0)] });
  side(c, 'magazine well', 70, b, [[f + 112, -34], [f + 226, -34], [f + 224, -76, 6], [f + 114, -76, 6]], { bev: 6 }); side(c, 'magazine', 60, M.polyDark, [[f + 118, -70], [f + 220, -70], [f + 208, -212, 6], [f + 106, -204, 6]], { bev: 7, marks: [cuts(f + 122, -190, f + 204, -86, 4, { m: .74, fill: .3 }), text(f + 160, -140, 16, '40', 2.4)] });
  rail(c, f - 70, e - 14, 35); redDot(c, e - 150, 43, { r: 19, len: 72 }); grip(c, 'ar', e - 76, -34, b, { k: 1.05 }); guard(c, f + 226, e - 70, -36, { d: 36, w: 14, m: d, front: 6 }); stock(c, 'hk', e - 4, b); foregrip(c, f - 40, -34, b, 70); finish(c);
}

/** The six-tube M203 array of the TALON. */
export function array(p, s) {
  const c = gun(p, s), L = c.L, st = M.black, d = M.dark;
  for (const x of [-30, 30]) for (const y of [-60, 0, 60]) { tube40(c, st, y, 0, 305, x); block(c, 'breech', 50, M.park, 300, y - 25, L - 28, y + 25, { x, bev: 6, marks: [pin(320, y, 5), rect(334, y - 12, L - 40, y + 12, .8)] }); rod(c, 'firing solenoid', M.copper, [x, y, L - 30], [x, y, L - 4], 9, { n: 10 }); }
  for (const z of [70, 226]) side(c, 'tube clamp', 122, d, [[z, -90, 8], [z, 90, 8], [z + 24, 90, 8], [z + 24, -90, 8]], { bev: 8, marks: [pin(z + 12, 30, 4, 1.6), pin(z + 12, -30, 4, 1.6)] });
  side(c, 'back plate', 118, d, [[L - 14, -84, 6], [L - 14, 84, 6], [L - 4, 84, 4], [L - 4, -84, 4]]); block(c, 'mount spine', 26, M.od, 60, -104, L - 20, -88, { marks: [cuts(76, -101, L - 40, -91, 9, { m: .6 })] }); rod(c, 'cable', flat(0x1c1d1f), [0, 84, L - 10], [0, 98, 250], 5); block(c, 'connector', 22, M.gray, 232, 86, 256, 106); c.hold = [L - 40, 0]; finish(c);
}

// --- rockets ------------------------------------------------------------------------------------------

/** Shoulder tubes. spec.kind: at4 | law | gustav | flash | pipe | exodii */
export function rocket(p, s) {
  const c = gun(p, s), L = c.L, k = s.kind, od = s.m ?? M.od, d = M.dark, m = M.poly, yellow = flat(0xc9a531);
  if (k === 'at4') {
    const R = 46; bar(c, 'tube', od, 0, 30, L - 96, R, { n: 18 }); bar(c, 'muzzle guard', M.polyDark, 0, 0, 44, R + 8, { n: 18, open: 42 }); bar(c, 'venturi', tint(od, .85), 0, L - 110, L, R, { n: 18, r1: R + 13 }); bar(c, 'rear cap', M.rubber, 0, L - 6, L + 0, R + 7, { n: 18 });
    for (const z of [212, 640]) bar(c, 'marking band', z === 212 ? yellow : M.black, 0, z, z + 20, R + .8, { n: 18 });
    side(c, 'front sight housing', 30, m, [[206, 40], [290, 40], [282, 66, 5], [214, 66, 5]]); side(c, 'rear sight housing', 30, m, [[470, 40], [566, 40], [560, 68, 5], [476, 68, 5]]); block(c, 'firing mechanism', 26, m, 330, 42, 462, 58, { marks: [cuts(340, 45, 450, 55, 6, { m: .6 })] }); rod(c, 'cocking lever', M.bare, [12, 56, 440], [36, 60, 432], 5);
    side(c, 'shoulder stop', 38, m, [[566, -42], [604, -42], [612, -108, 8], [588, -112, 8], [572, -74, 10]]); side(c, 'forward grip', 30, m, [[380, -40], [424, -40], [430, -116, 7], [398, -118, 7]], { marks: [cuts(392, -108, 424, -56, 6, { m: .7, lean: -6 })] }); hold(c, 408, -78);
    side(c, 'instruction label', 94, tint(od, 1.5), [[700, -16], [820, -16], [820, 16], [700, 16]], { bev: 0, marks: [text(760, 4, 14, 'AT4 84MM', .4), cuts(710, -12, 810, -4, 9, { m: .5, fill: .7 })] }); rod(c, 'carry sling', M.odDark, [0, -50, 120], [0, -58, 370], 5); rod(c, 'carry sling', M.odDark, [0, -58, 620], [0, -52, L - 110], 5);
  } else if (k === 'law') {
    const R = 36; bar(c, 'inner tube', tint(od, .75), 0, L * .52, L - 6, R - 4, { n: 16 }); bar(c, 'outer tube', od, 0, 8, L * .56, R, { n: 16 }); bar(c, 'muzzle ring', tint(od, 1.2), 0, 0, 18, R + 4, { n: 16, open: 33 }); bar(c, 'joint collar', M.dark, 0, L * .54, L * .575, R + 3, { n: 16 }); bar(c, 'rear ring', tint(od, 1.2), 0, L - 22, L, R + 1, { n: 16 });
    side(c, 'trigger housing', 26, M.polyDark, [[L * .3, 33], [L * .54, 33], [L * .53, 52, 6], [L * .32, 52, 6]], { marks: [cuts(L * .34, 38, L * .44, 48, 5, { m: .6 })] }); block(c, 'trigger bar', 18, M.bare, L * .42, 51, L * .49, 57); side(c, 'front sight', 26, m, [[70, 32], [80, 32], [82, 92, 3], [72, 92, 3]], { holes: [[[73.5, 46], [78.5, 46], [79.5, 86], [74.5, 86]]] }); side(c, 'rear sight', 22, m, [[L * .5, 48], [L * .5 + 9, 48], [L * .5 + 9, 88, 3], [L * .5, 88, 3]]);
    side(c, 'folded rear cover', 56, tint(od, .9), [[L - 14, -34], [L - 2, -34], [L - 10, -104, 8], [L - 22, -102, 8]]); block(c, 'data label', 74, tint(od, 1.55), 180, -12, 330, 14, { bev: 0, marks: [text(255, 4, 13, 'M72 66MM', .4), cuts(190, -8, 320, -2, 11, { m: .5, fill: .7 })] }); rod(c, 'sling', M.odDark, [0, -40, 40], [0, -50, L * .5], 4.4); hold(c, L * .44, -20);
  } else if (k === 'gustav') {
    const R = 44, a = s.short ? M.black : od; bar(c, 'tube', a, 0, 30, L - 190, R, { n: 18 }); bar(c, 'muzzle', M.dark, 0, 0, 62, R + 6, { n: 18, open: 42 }); bar(c, 'breech ring', M.dark, 0, L - 240, L - 178, R + 11, { n: 18 }); bar(c, 'venturi throat', M.gray, 0, L - 182, L - 150, R + 2, { n: 18, r1: R - 8 }); bar(c, 'venturi', M.gray, 0, L - 152, L, R - 8, { n: 18, r1: R + 23 }); bar(c, 'venturi bore', M.hole, 0, L - 2, L + .4, R + 15, { n: 18 }); block(c, 'venturi lock', 20, d, L - 250, 48, L - 150, 64);
    bar(c, 'barrel wrap', tint(a, .8), 0, 250, 470, R + 3, { n: 18, ribs: 20 }); side(c, 'sight bracket', 18, d, [[430, 42], [560, 42], [540, 66, 4], [450, 66, 4]], { x: -16 }); scope(c, 398, 580, 66, { r: 15, bell: 1.35, rise: 6, x: -16 }); side(c, 'front sight', 12, d, [[196, 42], [222, 42], [214, 78, 3], [204, 78, 3]], { x: -16 });
    side(c, 'grip frame', 28, d, [[330, -42], [590, -42], [586, -56, 5], [336, -56, 5]]); grip(c, 'ar', 470, -52, m); guard(c, 408, 476, -54, { d: 34, w: 13, m: d, front: 10 }); foregrip(c, 360, -50, m, 86); side(c, 'shoulder rest', 58, M.rubber, [[600, -40], [690, -40], [686, -62, 8], [644, -72, 14], [606, -64, 8]]); side(c, 'folded bipod', 16, d, [[560, -54], [580, -54], [596, -120, 4], [584, -122, 4]]); rod(c, 'carry handle', m, [-48, 30, 300], [-62, 36, 300], 6); rod(c, 'carry handle bar', m, [-62, 36, 290], [-62, 36, 390], 9, { n: 8 }); rod(c, 'carry handle', m, [-48, 30, 380], [-62, 36, 380], 6);
  } else if (k === 'flash') {
    const y = [-38, 38]; side(c, 'tube housing', 156, od, [[70, -80, 10], [70, 80, 10], [L - 60, 80, 10], [L - 60, -80, 10]], { bev: 12, marks: [line([[80, 0], [L - 70, 0]], .55, 3), cuts(100, 12, L - 100, 60, 5, { m: .84, fill: .8 }), cuts(100, -60, L - 100, -12, 5, { m: .84, fill: .8 }), text(L * .5, 36, 15, 'M74 ROCKET 66MM', 2)] });
    for (const x of y) for (const v of y) { bar(c, 'tube mouth', tint(od, .8), v, 52, 74, 36, { n: 14, x, open: 32 }); bar(c, 'tube end', tint(od, .8), v, L - 64, L - 46, 36, { n: 14, x }); }
    side(c, 'front cover', 164, tint(od, 1.12), [[0, 84, 5], [8, 92, 4], [76, 96, 4], [76, 84]], { bev: 3 }); side(c, 'rear cover', 164, tint(od, 1.12), [[L - 66, 84], [L - 66, 96, 4], [L - 6, 90, 4], [L, 82, 4]], { bev: 3 });
    side(c, 'sight', 30, m, [[250, 78], [330, 78], [326, 122, 6], [262, 122, 6]], { x: -60, marks: [pin(290, 104, 8, .4)] }); side(c, 'trigger frame', 30, d, [[270, -78], [460, -78], [452, -94, 5], [278, -94, 5]]); grip(c, 'ar', 370, -90, m); guard(c, 308, 376, -92, { d: 34, w: 13, m: d }); side(c, 'shoulder rest', 90, M.rubber, [[440, -78], [530, -78], [524, -98, 8], [486, -108, 12], [448, -100, 8]]);
  } else if (k === 'pipe') {
    const R = 38, g = M.pipe; bar(c, 'pipe', g, 0, 0, L, R, { n: 14, open: 32 }); bar(c, 'pipe collar', tint(g, .7), 0, 6, 40, R + 6, { n: 8 }); bar(c, 'pipe collar', tint(g, .7), 0, L - 48, L - 6, R + 6, { n: 8 }); bar(c, 'heat wrap', flat(0x8b7a58), 0, 330, 520, R + 4, { n: 12, ribs: 16 }); for (const z of [150, 300, 560, 700]) bar(c, 'hose clamp', M.bare, 0, z, z + 11, R + 2, { n: 14 });
    block(c, 'battery box', 44, poly(0x2d5c9e), 560, 40, 680, 78, { bev: 4, marks: [line([[566, 60], [674, 60]], .6, 2), text(620, 48, 9, '+ 9V -', 2.2)] }); block(c, 'circuit board', 40, flat(0x2f6b3c), 420, 44, 534, 49, { bev: 0 }); for (const [z, x, h] of [[436, -8, 0x1c1d1f], [470, 6, 0xb8923e], [500, -6, 0x1c1d1f]]) block(c, 'component', 12, flat(h), z, 48, z + 18, 58, { x });
    rod(c, 'wire', flat(0xb5342a), [8, 50, 540], [10, 46, 566], 2.6); rod(c, 'wire', flat(0xb5342a), [10, 46, 420], [16, 40, 170], 2.6); rod(c, 'pilot light', M.brass, [0, 44, 130], [0, 44, 60], 7, { n: 8 }); rod(c, 'pilot flame', glow(0xf2a33a), [0, 44, 60], [0, 44, 40], 5, { n: 6, r1: 1 }); side(c, 'sight wire', 5, M.bare, [[190, 36], [196, 36], [196, 84], [190, 84]]);
    side(c, 'wooden grip', 30, M.birch, [[404, -38], [450, -38], [474, -138, 6], [434, -142, 6]], { bev: 5 }); hold(c, 440, -86); guard(c, 350, 410, -36, { d: 32, w: 13, m: M.bare }); side(c, 'shoulder pad', 60, flat(0x5d4a3c), [[590, -34], [720, -34], [714, -62, 10], [600, -62, 10]], { bev: 8 });
  } else {
    // The Exodii cannon: a ceremonial tube, its bands and inlay, under bolted-on military fittings.
    const R = 62, a = steel(0x5c6156), br = M.brass; bar(c, 'tube', a, 0, 40, L - 120, R, { n: 16 }); bar(c, 'flared muzzle', br, 0, 0, 60, R + 13, { n: 16, r1: R + 2, open: 54 }); for (const z of [90, 300, 640, 850]) { bar(c, 'cast band', tint(a, .72), 0, z, z + 34, R + 8, { n: 16 }); bar(c, 'inlay', br, 0, z + 13, z + 20, R + 9.4, { n: 16 }); }
    bar(c, 'breech', tint(a, .8), 0, L - 130, L - 30, R + 10, { n: 8 }); bar(c, 'breech knob', br, 0, L - 32, L, 26, { n: 12, r1: 16 }); side(c, 'inlaid panel', 2 * R + 4, br, [[400, -18, 12], [400, 18, 12], [590, 18, 12], [590, -18, 12]], { bev: 0, marks: [cuts(420, -10, 570, 10, 9, { m: .55, fill: .45, lean: 8 })] });
    side(c, 'sight box', 52, M.polyDark, [[420, 58], [560, 58], [556, 112, 8], [436, 112, 8]], { x: -26, bev: 5, marks: [pin(500, 88, 10, .4)] }); rod(c, 'sight lens', glow(0xe08a3a), [-26, 90, 430], [-26, 90, 424], 14, { n: 10 }); rod(c, 'cable', M.copper, [-20, 66, 562], [-20, 66, 850], 5);
    side(c, 'grip frame', 34, d, [[400, -58], [640, -58], [634, -78, 6], [408, -78, 6]], { marks: [pin(430, -68, 4, 1.5), pin(610, -68, 4, 1.5)] }); grip(c, 'mg', 500, -74, m, { k: 1.05 }); guard(c, 436, 506, -76, { d: 38, w: 14, m: d }); foregrip(c, 330, -58, m, 100); side(c, 'shoulder pad', 90, flat(0x4d4238), [[650, -58], [800, -58], [794, -90, 10], [720, -100, 20], [660, -90, 10]], { bev: 9 });
  }
  finish(c);
}

// --- rotary -------------------------------------------------------------------------------------------

/** M134, the 12-gauge Gatling and the CMES laser. spec.kind: minigun | shotgun | laser; single = salvaged */
export function rotary(p, s) {
  const c = gun(p, s), L = c.L, k = s.kind, las = k === 'laser', b = k === 'minigun' ? 520 : k === 'shotgun' ? 742 : 640, R = las ? 46 : k === 'shotgun' ? 36 : 28, r = las ? 15 : k === 'shotgun' ? 13 : 8.5, bm = las ? M.white : k === 'shotgun' ? M.pipe : M.black, hm = las ? M.white : M.park, d = M.dark;
  for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3 + Math.PI / 6, x = Math.cos(a) * R, y = Math.sin(a) * R; bar(c, 'barrel', bm, y, 0, b, r, { x, n: 10, open: las ? 0 : r * .68 }); if (las) { bar(c, 'emitter', glow(0xff4a38), y, -1, 3, r * .72, { x, n: 10 }); bar(c, 'emitter ring', d, y, 6, 26, r + 3, { x, n: 10 }); } }
  for (const [z, w] of [[34, 16], [b * .5, 22], [b - 40, 30]]) bar(c, 'barrel clamp', d, 0, z, z + w, R + r + 5, { n: 18 }); bar(c, 'spindle', M.gray, 0, 20, b, R - r - 4, { n: 10 });
  if (las) bar(c, 'coolant line', poly(0x2d5c9e), R + r + 14, b * .5, b + 60, 7, { n: 8 });
  const e = L - (k === 'laser' ? 70 : 96), W = 2 * (R + r) + 14; bar(c, 'rotor housing', hm, 0, b - 6, b + 74, W / 2, { n: 18 }); bar(c, 'housing band', d, 0, b + 14, b + 26, W / 2 + 2, { n: 18 });
  if (las) {
    side(c, 'receiver', W + 22, hm, [[b + 60, -66, 14], [b + 66, 70, 14], [e - 30, 70, 14], [e, 44, 10], [e, -60, 10]], { bev: 14, marks: [line([[b + 80, 26], [e - 20, 26]], .62, 3), cuts(b + 90, -44, b + 210, 4, 7, { m: .35, fill: .5 }), rect(e - 120, -40, e - 30, 4, .8), text(e - 76, 42, 20, 'CMES', .4), rect(b + 80, 38, b + 180, 44, 0xd8483a)] });
    bar(c, 'capacitor', d, 74, b + 100, b + 260, 24, { n: 12 }); for (let i = 0; i < 4; i++) bar(c, 'capacitor ring', M.copper, 74, b + 116 + i * 36, b + 126 + i * 36, 26, { n: 12 }); block(c, 'mech socket', 76, d, e - 4, -40, L, 36, { bev: 8, marks: [pin(e + 30, 0, 14, .6)] });
    if (s.single) { rod(c, 'cut cable', flat(0xb5342a), [20, -40, L - 10], [44, -76, L - 30], 5); rod(c, 'cut cable', flat(0x1c1d1f), [-10, -38, L - 14], [-6, -92, L - 44], 6); rod(c, 'cut cable', M.copper, [6, -40, L - 20], [18, -84, L - 60], 3); for (const x of [-40, 40]) rod(c, 'salvage handle', M.pipe, [x, -56, e - 120], [x, -110, e - 110], 8); rod(c, 'salvage handle bar', M.pipe, [-40, -110, e - 110], [40, -110, e - 110], 9); hold(c, e - 110, -106); } else hold(c, e - 100, 0);
  } else {
    side(c, 'receiver', W + 4, hm, [[b + 66, -44, 6], [b + 66, 44, 8], [e, 40, 8], [e, -44, 8]], { bev: 8, marks: [pin(b + 86, 26, 4), pin(b + 86, -28, 4), pin(e - 14, 26, 4), pin(e - 14, -28, 4), rect(b + 104, -24, e - 30, 18, .8), k === 'minigun' ? text((b + e) / 2 + 30, 0, 14, 'M134D-H', 1.7) : cuts(b + 110, -20, e - 40, 14, 5, { m: .5 })] });
    bar(c, 'electric motor', M.gray, 62, b + 40, e - 10, 25, { n: 14 }); bar(c, 'motor cap', d, 62, e - 14, e + 4, 20, { n: 14 }); block(c, 'motor bracket', 34, d, b + 70, 34, b + 100, 66); rod(c, 'power cable', flat(0xb5342a), [10, 62, e], [24, 20, L - 40], 4);
    side(c, 'feeder', 62, d, [[b + 84, -36], [e - 24, -36], [e - 34, -84, 10], [b + 94, -84, 10]], { x: -16, bev: 6, marks: [cuts(b + 100, -76, e - 40, -46, 5, { m: .7 })] });
    if (k === 'shotgun') for (let i = 0; i < 5; i++) { rod(c, 'belt shell', flat(0xa5322a), [-54 - i * 6, -58 - i * 22, b + 96], [-54 - i * 6, -58 - i * 22, b + 146], 10, { n: 10 }); rod(c, 'belt shell base', M.brass, [-54 - i * 6, -58 - i * 22, b + 146], [-54 - i * 6, -58 - i * 22, b + 158], 10.6, { n: 10 }); block(c, 'cloth belt', 26, flat(0x8b7a58), b + 108, -69 - i * 22, b + 134, -48 - i * 22, { x: -57 - i * 6, bev: 0 }); }
    for (const x of [-38, 38]) { rod(c, 'spade arm', d, [x, 26, e - 4], [x, 26, L - 14], 7); rod(c, 'spade arm', d, [x, -52, e - 4], [x, -52, L - 14], 7); rod(c, 'spade grip', k === 'shotgun' ? M.birch : M.rubber, [x, -58, L - 14], [x, 34, L - 14], 13.5, { n: 10 }); } block(c, 'trigger bar', 46, M.gray, L - 40, 8, L - 26, 18); hold(c, L - 14, -12);
  }
  finish(c);
}

// --- flame and chemicals ----------------------------------------------------------------------------------

/** The backpack flamethrowers: the wand on top, two fuel tanks and a pressure bottle in their frame. */
export function flamer(p, s) {
  const c = gun(p, s), L = c.L, mod = s.modern, t = mod ? steel(0x5a6050) : M.od, w = mod ? M.black : tint(M.od, .8), d = M.dark;
  // The wand.
  bar(c, 'wand tube', w, 0, 40, 440, 12, { n: 12 }); bar(c, 'nozzle', d, 0, 0, 74, 21, { n: 12, open: 13 }); bar(c, 'nozzle shroud', tint(w, 1.2), 0, 60, 150, 17, { n: 12, ribs: 9 }); rod(c, 'igniter', M.brass, [0, 24, 12], [0, 24, 90], 6, { n: 8 }); rod(c, 'pilot flame', glow(mod ? 0x5ec8f0 : 0xf2a33a), [0, 24, 12], [0, 24, -0], 5, { n: 6, r1: 1 });
  foregrip(c, 206, -10, mod ? M.poly : M.odDark, 78); side(c, 'valve body', 36, d, [[330, -20, 5], [330, 20, 6], [456, 20, 6], [456, -20, 5]], { marks: [pin(350, 0, 6, 1.4), rect(376, -10, 436, 10, .75)] }); grip(c, 'ar', 392, -16, mod ? M.poly : M.odDark, { k: .9 }); guard(c, 338, 398, -18, { d: 32, w: 13, m: d });
  // The pack, hung below the wand.
  const T = [-196, -338], r = 62; for (const y of T) { const z0 = 74, z1 = L; bar(c, 'fuel tank', t, y, z0 + 34, z1 - 34, r, { n: 16 }); bar(c, 'tank shoulder', tint(t, .9), y, z0, z0 + 36, r * .5, { n: 16, r1: r }); bar(c, 'tank end', tint(t, .9), y, z1 - 36, z1, r, { n: 16, r1: r * .55 }); for (const z of [z0 + 80, z1 - 100]) bar(c, 'tank band', mod ? d : tint(t, .62), y, z, z + 20, r + 3, { n: 16 }); bar(c, 'tank valve', M.brass, y, z0 - 26, z0 + 4, 12, { n: 8 }); }
  bar(c, 'pressure bottle', mod ? M.polyDark : tint(t, 1.3), -267, 130, L - 40, 34, { n: 14, x: 56 }); bar(c, 'bottle valve', M.brass, -267, 100, 134, 11, { n: 8, x: 56 }); rod(c, 'manifold', M.brass, [0, T[0], 56], [0, T[1], 56], 6, { n: 8 }); rod(c, 'bottle line', M.copper, [56, -267, 104], [0, -267, 58], 5);
  for (const z of [140, L - 90]) block(c, 'frame cross bar', 14, M.gray, z, -410, z + 22, -124, { x: -66 }); for (const y of [-150, -390]) block(c, 'frame rail', 14, M.gray, 96, y, L - 20, y + 18, { x: -70 });
  for (const y of [-200, -330]) side(c, 'shoulder strap', 12, flat(mod ? 0x25272a : 0x5d5a3e), [[120, y - 16, 6], [150, y + 24, 6], [L - 60, y + 24, 6], [L - 40, y - 16, 6]], { x: -80, bev: 3, marks: [line([[150, y + 14], [L - 66, y + 14]], .7), line([[136, y - 8], [L - 52, y - 8]], .7)] });
  if (mod) block(c, 'data plate', 126, M.stainless, 260, -218, 380, -176, { bev: 0, marks: [text(320, -198, 16, 'XM-451', .4)] }); else block(c, 'stencil', 125, tint(t, 1.02), 250, -216, 400, -174, { bev: 0, marks: [text(325, -196, 18, 'M9-7', 2.2)] });
  for (const [a, b] of [[[0, 0, 456], [0, -40, 520]], [[0, -40, 520], [0, -110, 540]], [[0, -110, 540], [0, -150, 520]]]) rod(c, 'fuel hose', M.rubber, a, b, 10, { n: 8 }); finish(c);
}

/** The makeshift chemical thrower: a plumbing wand, a shoulder tube and a red bottle under it. */
export function chem(p, s) {
  const c = gun(p, s), L = c.L, g = M.pipe, red = steel(0x9a3a2a), e = L - 330;
  bar(c, 'spray pipe', g, 0, 60, e + 40, 11, { n: 12 }); bar(c, 'spray cone', M.brass, 0, 0, 70, 26, { n: 14, r1: 12, open: 21 }); for (const z of [250, 430]) bar(c, 'pipe coupling', tint(g, .7), 0, z, z + 34, 17, { n: 6 }); bar(c, 'grip wrap', flat(0x1c1d1f), 0, 300, 420, 15, { n: 12, ribs: 9 }); 
  side(c, 'conversion box', 78, M.gray, [[e - 210, -44, 4], [e - 210, 46, 4], [e + 10, 46, 4], [e + 10, -44, 4]], { bev: 4, marks: [pin(e - 200, 36, 4), pin(e, 36, 4), pin(e - 200, -34, 4), pin(e, -34, 4), cuts(e - 80, -26, e - 14, 26, 6, { m: .4 }), rect(e - 190, -20, e - 110, 24, 0xc9a531), text(e - 150, 4, 13, 'CHEM', .3)] });
  disc(c, 'pressure gauge', M.bare, e - 150, 66, 22, -10, 12, 16); disc(c, 'gauge face', flat(0xe4e2d8), e - 150, 66, 17, 11, 13.5, 16); rod(c, 'gauge stem', M.brass, [0, 40, e - 150], [0, 50, e - 150], 7); rod(c, 'valve wheel stem', M.brass, [0, 44, e - 40], [0, 70, e - 40], 6); rod(c, 'valve wheel', red, [0, 66, e - 40], [0, 73, e - 40], 24, { n: 12 });
  bar(c, 'chemical bottle', red, -100, e - 230, e + 50, 50, { n: 16 }); bar(c, 'bottle neck', tint(red, .85), -100, e - 276, e - 228, 18, { n: 16, r1: 50 }); bar(c, 'bottle valve', M.brass, -100, e - 306, e - 272, 14, { n: 8 }); bar(c, 'bottle base', M.dark, -100, e + 46, e + 60, 52, { n: 16 }); for (const z of [e - 190, e + 0]) { bar(c, 'bottle strap', M.bare, -100, z, z + 16, 52, { n: 16 }); }
  rod(c, 'bottle hose', M.rubber, [0, -100, e - 304], [0, -60, e - 330], 9, { n: 8 }); rod(c, 'bottle hose', M.rubber, [0, -60, e - 330], [0, -8, e - 296], 9, { n: 8 }); side(c, 'grip', 32, M.birch, [[e + 6, -36], [e + 56, -30], [e + 86, -132, 6], [e + 48, -140, 6]], { x: 0, bev: 5 }); hold(c, e + 50, -86); block(c, 'grip bracket', 30, M.gray, e, -46, e + 64, -8); trigger(c, e + 2, -44, 24, M.bare);
  rod(c, 'stock pipe', g, [0, 0, e + 6], [0, -4, L - 20], 11, { n: 10 }); side(c, 'butt board', 44, M.birch, [[L - 24, 34, 4], [L, 34, 4], [L, -92, 4], [L - 24, -92, 4]]); rod(c, 'stock brace', g, [0, -84, L - 22], [0, -8, e + 130], 8); finish(c);
}

// --- on tripods ---------------------------------------------------------------------------------------------

const legs = (c, z, y, foot, m, spread = 340) => { for (const [x, dz] of [[-spread, -spread * .55], [spread, -spread * .55], [0, spread * 1.2]]) { rod(c, 'tripod leg', m, [x * .06, y, z + dz * .06], [x, foot + 10, z + dz], 17, { n: 8 }); block(c, 'tripod shoe', 60, M.dark, z + dz - 30, foot, z + dz + 30, foot + 16, { x }); } bar(c, 'tripod head', M.dark, y - 6, z - 38, z + 38, 34, { n: 12 }); };

export function mk19(p, s) {
  const c = gun(p, s), L = c.L, st = M.park, d = M.dark, e = L - 90, f = 380;
  bar(c, 'flash hider', d, 0, 0, 74, 31, { n: 16, open: 21, r1: 27 }); bar(c, 'barrel', d, 0, 70, f + 10, 27, { n: 16, r1: 34 }); for (let i = 0; i < 4; i++) bar(c, 'barrel ring', tint(d, 1.4), 0, 200 + i * 42, 214 + i * 42, 36, { n: 16 });
  side(c, 'receiver', 170, st, [[f, -84, 6], [f, 60, 6], [e, 60, 8], [e, -84, 6]], { bev: 8, marks: [line([[f + 10, -30], [e - 10, -30]], .55, 3), rect(f + 60, -10, f + 330, 34, .82), ...[0, 1, 2, 3, 4, 5].map((i) => pin(f + 40 + i * 96, -66, 6)), text(e - 150, 10, 26, 'MK 19 MOD 3', 1.7)] });
  side(c, 'top cover', 150, tint(st, 1.14), [[f + 30, 56], [f + 40, 96, 12], [f + 380, 96, 12], [f + 400, 56]], { bev: 10, marks: [cuts(f + 70, 66, f + 350, 88, 6, { m: .75 })] }); side(c, 'rear sight', 40, d, [[f + 430, 58], [f + 520, 58], [f + 516, 116, 5], [f + 500, 116, 5], [f + 490, 76]]); post(c, f + 20, 58, 50, { foot: 40, w: 9 });
  for (const x of [-60, 60]) { for (const y of [34, -58]) rod(c, 'spade arm', d, [x, y, e - 4], [x, y, L - 16], 8); rod(c, 'spade grip', M.rubber, [x, -64, L - 16], [x, 42, L - 16], 15, { n: 10 }); } block(c, 'trigger', 70, M.gray, L - 52, 4, L - 34, 18); hold(c, L - 16, -10);
  side(c, 'ammunition can', 170, M.od, [[f + 40, -190, 8], [f + 40, 20, 8], [f + 330, 20, 8], [f + 330, -190, 8]], { x: -190, bev: 6, marks: [line([[f + 46, -10], [f + 324, -10]], .6, 4), text(f + 185, -90, 34, '40MM', 1.9), cuts(f + 60, -176, f + 310, -140, 8, { m: .8 })] });
  for (let i = 0; i < 2; i++) { rod(c, 'belt grenade', M.gray, [-100 - i * 46, 32 + i * 5, f + 150], [-100 - i * 46, 32 + i * 5, f + 214], 20, { n: 12 }); rod(c, 'belt grenade nose', flat(0xc9a531), [-100 - i * 46, 32 + i * 5, f + 150], [-100 - i * 46, 32 + i * 5, f + 112], 19, { n: 12, r1: 8 }); }
  side(c, 'cradle', 90, M.od, [[f + 90, -84], [f + 360, -84], [f + 330, -130, 10], [f + 120, -130, 10]], { bev: 6 }); rod(c, 'pintle', d, [0, -126, f + 210], [0, -176, f + 210], 24, { n: 10 }); legs(c, f + 210, -176, -520, M.od, 330); finish(c, { upright: true });
}

export function tow(p, s) {
  const c = gun(p, s), L = c.L, od = M.od, d = M.dark;
  bar(c, 'launch tube', od, 0, 30, L - 30, 78, { n: 20 }); bar(c, 'tube mouth', tint(od, .75), 0, 0, 54, 86, { n: 20, open: 72 }); bar(c, 'tube end', tint(od, .75), 0, L - 64, L, 86, { n: 20 }); for (const z of [330, 700]) bar(c, 'missile band', z === 330 ? flat(0xc9a531) : d, 0, z, z + 26, 80, { n: 20 }); block(c, 'tube stencil', 158, tint(od, 1.02), 430, -14, 640, 24, { bev: 0, marks: [text(535, 4, 24, 'BGM-71E', 2.2)] });
  side(c, 'traversing unit', 150, tint(od, .85), [[430, -190, 10], [440, -76, 10], [690, -76, 10], [700, -190, 10]], { bev: 10, marks: [pin(470, -120, 10), pin(660, -120, 10), rect(510, -160, 620, -106, .8)] });
  side(c, 'optical sight', 110, M.polyDark, [[380, -150, 12], [380, 40, 12], [620, 40, 12], [660, -10, 12], [660, -150, 12]], { x: 140, bev: 10, marks: [cuts(520, -130, 640, -50, 6, { m: .7 }), pin(440, -60, 20, .6), text(500, 16, 16, 'TAS-4', 1.8)] }); disc(c, 'sight mount', d, 540, -120, 26, 60, 100, 12); rod(c, 'day lens', M.lens, [122, -10, 382], [122, -10, 376], 24, { n: 14 }); rod(c, 'night lens', M.lens, [152, -96, 382], [152, -96, 376], 34, { n: 14 }); bar(c, 'eyepiece', M.rubber, -10, 650, 724, 22, { n: 12, x: 140 });
  for (const x of [-70, 70]) { rod(c, 'control arm', d, [x, -150, 690], [x, -160, 780], 9); rod(c, 'control handle', M.rubber, [x, -200, 780], [x, -110, 780], 16, { n: 10 }); } hold(c, 780, -155);
  rod(c, 'pintle', d, [0, -186, 565], [0, -236, 565], 40, { n: 12 }); legs(c, 565, -236, -560, od, 340); finish(c, { upright: true });
}

/** The Exodii naval rifle: a ship's gun on a field tripod, with a buttstock and a scope for one. */
export function naval(p, s) {
  const c = gun(p, s), L = c.L, st = steel(0x565b52), d = M.dark, br = M.brass, f = 2030, e = 2890;
  side(c, 'muzzle brake', 150, d, [[0, -58, 10], [0, 58, 10], [190, 58, 10], [220, 44, 8], [220, -44, 8], [190, -58, 10]], { bev: 18, marks: [cuts(26, -36, 180, 36, 3, { m: 0x101112, fill: .55 })] }); bar(c, 'bore', M.hole, 0, -.4, 2, 29, { n: 16 });
  bar(c, 'barrel', st, 0, 210, 1320, 41, { n: 18, r1: 52 }); bar(c, 'barrel step', tint(st, .85), 0, 1300, f + 10, 66, { n: 18, r1: 74 }); bar(c, 'barrel hoop', br, 0, 1296, 1330, 71, { n: 18 }); bar(c, 'barrel hoop', d, 0, 1660, 1700, 77, { n: 18 }); for (const y of [104, -104]) { bar(c, 'recoil cylinder', tint(st, 1.2), y, 1560, f + 80, 30, { n: 12 }); bar(c, 'recoil rod', M.bare, y, 1480, 1564, 15, { n: 10 }); } side(c, 'recoil yoke', 90, d, [[1470, -140, 14], [1470, 140, 14], [1512, 140, 14], [1512, -140, 14]], { bev: 8 });
  side(c, 'receiver', 190, st, [[f, -130, 14], [f, 130, 20], [e - 90, 130, 30], [e, 80, 20], [e, -100, 20], [e - 60, -130, 14]], { bev: 16, marks: [line([[f + 20, -50], [e - 20, -50]], .55, 7), onR(port(f + 250, -20, f + 520, 70)), pin(f + 60, 90, 14), pin(f + 60, -92, 14), pin(e - 90, 70, 14), pin(e - 90, -86, 14), onL(text(f + 360, 20, 60, 'REE 33', 1.7)), rect(f + 580, -20, e - 110, 40, .8)] });
  block(c, 'breech block', 150, M.bare, e - 330, 124, e - 190, 168, { bev: 10 }); rod(c, 'breech lever', d, [80, 100, e - 250], [170, 180, e - 200], 16, { n: 8 }); rod(c, 'breech lever knob', br, [160, 172, e - 206], [186, 196, e - 192], 28, { n: 10 });
  side(c, 'top magazine', 120, tint(st, .8), [[f + 210, 124], [f + 210, 330, 14], [f + 440, 350, 14], [f + 470, 124]], { bev: 10, marks: [cuts(f + 240, 160, f + 430, 310, 4, { m: .7, fill: .25 })] }); side(c, 'scope bracket', 70, d, [[f + 420, 60, 8], [f + 640, 60, 8], [f + 630, 100, 8], [f + 430, 100, 8]], { x: -120 }); scope(c, f + 300, f + 760, 100, { r: 34, bell: 1.45, rise: 60, x: -140 });
  side(c, 'grip', 62, flat(0x4d4238), [[e - 170, -126], [e - 96, -126], [e - 62, -300, 14], [e - 128, -310, 14]], { bev: 14, marks: [cuts(e - 150, -290, e - 80, -160, 8, { m: .7, lean: -20 })] }); hold(c, e - 116, -210); guard(c, e - 330, e - 164, -126, { d: 80, w: 28, m: d, t: 9, front: 24, rear: 14 });
  bar(c, 'recoil stock tube', M.bare, 0, e - 6, L - 110, 40, { n: 14 }); bar(c, 'stock spring', d, 0, e + 40, L - 190, 54, { n: 14, ribs: 26 }); side(c, 'shoulder piece', 150, flat(0x4d4238), [[L - 130, 110, 24], [L, 90, 30], [L, -190, 30], [L - 90, -200, 20], [L - 130, -60, 30]], { bev: 24, marks: [line([[L - 112, 90], [L - 100, -180]], .7, 5)] });
  side(c, 'cradle', 120, d, [[f + 60, -130], [f + 460, -130], [f + 400, -210, 16], [f + 120, -210, 16]], { bev: 12 }); rod(c, 'pintle', M.gray, [0, -200, f + 260], [0, -320, f + 260], 50, { n: 12 });
  for (const [x, z] of [[-420, f - 120], [420, f - 120], [0, f + 780]]) { rod(c, 'tripod leg', st, [x * .08, -320, f + 260 + (z - f - 260) * .08], [x, -880, z], 32, { n: 10 }); rod(c, 'tripod brace', d, [x * .55, -626, f + 260 + (z - f - 260) * .55], [0, -470, f + 260], 14); block(c, 'tripod shoe', 130, d, z - 65, -900, z + 65, -868, { x, bev: 8 }); } bar(c, 'tripod head', d, -330, f + 180, f + 340, 66, { n: 14 }); rod(c, 'tripod column', d, [0, -330, f + 260], [0, -490, f + 260], 26, { n: 10 }); finish(c, { upright: true });
}

export const HEAVY = {
  m79: [m79, {}], m320: [under40, { kind: 'm320s' }], m320_mod: [under40, { kind: 'm320', L: 330, note: 'Drawn at 330 mm, its 280 mm barrel and grip: the official 80 mm is the mount alone.' }], m203: [under40, { kind: 'm203', L: 380, note: 'Drawn at 380 mm, its 305 mm barrel and receiver: the official 80 mm is the mount alone.' }], crude_40mm: [under40, { kind: 'crude' }],
  mgl: [mgl, {}], robofac_gun_40mm: [fsp, {}], pseudo_m203: [array, {}],
  AT4: [rocket, { kind: 'at4' }], LAW: [rocket, { kind: 'law' }], m3_carlgustav: [rocket, { kind: 'gustav' }], m4_carlgustav: [rocket, { kind: 'gustav', short: true }], m202_flash: [rocket, { kind: 'flash' }], surv_rocket_launcher: [rocket, { kind: 'pipe' }], khuunaofaai: [rocket, { kind: 'exodii' }],
  m134: [rotary, { kind: 'minigun' }], bigun: [rotary, { kind: 'shotgun' }], gatling_mech_laser: [rotary, { kind: 'laser' }], gatling_mech_laser_single: [rotary, { kind: 'laser', single: true }],
  flamethrower: [flamer, {}], rm451_flamethrower: [flamer, { modern: true }], chemical_thrower: [chem, {}],
  mark19: [mk19, {}], atgm_launcher: [tow, {}], ree_33: [naval, {}],
};
