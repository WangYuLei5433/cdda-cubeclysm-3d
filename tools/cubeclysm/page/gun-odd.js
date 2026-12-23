// Energy weapons, pistol-calibre carbines and one-offs, in millimetres (gun-draw.js).
import {
  M, bar, block, checker, cuts, disc, finish, flat, glow, grooves, gun, hold, line, loft, onL, onR, pin, poly, port, rect, rod, shade, side, steel, text,
} from './gun-draw.js';
import { flip, foregrip, grip, guard, mag, post, rail, redDot, scope, sling, trigger, winged } from './gun-parts.js';
import { stock } from './gun-rifles.js';

const tint = (m, k) => ({ ...m, hex: shade(m.hex, k) });
const RED = 0xff4a38, BLUE = 0x5ec8f0;

/** Aerial Labs rifles, white shells over black frames: the A7 laser and the XM34 EMP projector. */
export function aerial(p, s) {
  const c = gun(p, s), L = c.L, w = M.white, d = M.dark, m = M.polyDark, g = glow(s.glow), emp = s.kind === 'emp', e = L - 226, f = 250;
  if (emp) { bar(c, 'emitter core', M.gray, 0, 26, f + 10, 9, { n: 12 }); rod(c, 'emitter tip', g, [0, 0, 30], [0, 0, 0], 8, { n: 10, r1: 2 }); for (let i = 0; i < 5; i++) { bar(c, 'coil', M.copper, 0, 52 + i * 38, 76 + i * 38, 24 - i * .6, { n: 16, ribs: 3 }); bar(c, 'coil spacer', d, 0, 76 + i * 38, 82 + i * 38, 27, { n: 16 }); } for (const x of [-26, 26]) rod(c, 'coil rail', d, [x, 0, 50], [x, 0, f + 8], 4.6); }
  else { bar(c, 'emitter', d, 0, 0, 60, 20, { n: 16, open: 14 }); bar(c, 'emitter lens', g, 0, -.8, 4, 13, { n: 16 }); bar(c, 'beam tube', M.gray, 0, 56, f + 10, 13, { n: 14 }); side(c, 'beam shroud', 40, w, [[70, -8, 5], [84, 26, 8], [f + 8, 32], [f + 8, 4], [110, 4]], { bev: 9, marks: [cuts(100, 10, f - 16, 20, 5, { m: .35, fill: .6 })] }); }
  side(c, 'upper shell', 56, w, [[f, -8, 6], [f + 12, 34, 12], [e - 40, 40, 12], [e + 6, 24, 10], [e + 6, -14, 6], [f + 160, -20, 10]], { bev: 12, marks: [line([[f + 14, 12], [f + 130, 12], [f + 150, 2], [e, 2]], .62, 2), rect(f + 170, 16, e - 60, 22, s.glow), cuts(f + 26, 18, f + 120, 28, 7, { m: .4 }), text(f + 90, -2, 13, s.title, .4), onL(text(e - 60, -10, 9, 'AERIAL LABS', .45))] });
  side(c, 'lower frame', 40, m, [[f + 20, -10], [e + 4, -10], [e - 6, -36, 8], [f + 170, -46, 6], [f + 150, -30, 10], [f + 40, -30, 10]], { bev: 6, marks: [pin(f + 190, -32, 4, 1.6), pin(e - 30, -22, 4, 1.6)] });
  side(c, 'power cell', 36, d, [[f + 60, -26], [f + 148, -26], [f + 142, -92, 6], [f + 54, -88, 6]], { bev: 5, marks: [rect(f + 74, -74, f + 126, -66, s.glow), rect(f + 76, -58, f + 128, -50, s.glow), line([[f + 60, -38], [f + 146, -38]], 1.6)] });
  block(c, 'light strip', 57.5, g, f + 172, 26, e - 70, 30, { bev: 0 }); rail(c, f + 40, e - 60, 38); redDot(c, e - 190, 46, { r: 17 }); flip(c, f + 60, 46, 24);
  grip(c, 'ar', e - 76, -36, m); guard(c, f + 170, e - 70, -40, { d: 34, w: 13, m: d, front: 8 });
  side(c, 'stock', 44, w, [[e, -14, 5], [e, 22, 8], [L - 14, 30, 8], [L - 14, -100, 8], [L - 56, -96, 14], [e + 60, -30, 20]], { bev: 9, holes: [[[e + 60, -12, 6], [L - 52, -12, 6], [L - 46, -58, 8]]], marks: [line([[e + 10, 8], [L - 22, 12]], .7, 2)] }); side(c, 'butt pad', 46, M.rubber, [[L - 15, 29, 5], [L, 24, 7], [L, -94, 7], [L - 15, -100, 5]]); finish(c);
}

/** hm12: a radar gun's horn at the front of a rectangular white sheet-metal frame. */
export function dazzle(p, s) {
  const c = gun(p, s), L = c.L, w = steel(0xd0d4d5), d = M.dark, g = glow(BLUE);
  bar(c, 'horn', M.white, 0, 0, 90, 62, { n: 18, r1: 50 }); bar(c, 'horn rim', d, 0, -0, 12, 66, { n: 18 }); bar(c, 'dish', g, 0, -1, 4, 56, { n: 18 }); bar(c, 'feed horn', d, 0, -6 + 6, 4, 14, { n: 10 }); bar(c, 'transmitter', M.white, 0, 88, 260, 50, { n: 18 }); bar(c, 'cooling ring', d, 0, 120, 200, 52, { n: 18, ribs: 9 });
  side(c, 'sheet frame', 46, w, [[90, -54, 5], [90, 54, 5], [L, 54, 5], [L, -54, 5]], { holes: [[[266, -34], [266, 34], [L - 220, 34], [L - 220, -34]], [[L - 196, -34], [L - 196, 34], [L - 22, 34], [L - 22, -34]]], bev: 2, marks: [...[110, 280, 440, 600, 760, L - 20].flatMap((z) => [pin(z, 44, 4), pin(z, -44, 4)]), text(L - 330, 44, 11, 'HUB 01  HM12', .4)] });
  side(c, 'electronics box', 38, M.polyDark, [[300, -30, 4], [300, 30, 4], [460, 30, 4], [460, -30, 4]], { marks: [cuts(316, -18, 390, 18, 6, { m: 2 }), rect(410, 4, 446, 18, BLUE), pin(420, -12, 5, 2.2), pin(438, -12, 5, 2.2)] }); rod(c, 'waveguide', M.brass, [0, 0, 256], [0, 0, 304], 14, { n: 10 }); rod(c, 'cable', M.rubber, [0, -10, 456], [0, -30, L - 214], 6);
  grip(c, 'hk', L - 330, -52, M.poly); guard(c, L - 396, L - 326, -52, { d: 34, w: 13, m: d }); foregrip(c, 330, -52, M.poly, 78); side(c, 'aiming display', 60, M.polyDark, [[L - 400, 52], [L - 330, 52], [L - 318, 104, 6], [L - 384, 104, 6]], { bev: 4 }); side(c, 'screen', 48, g, [[L - 327, 60], [L - 324, 60], [L - 314, 98], [L - 317, 98]], { bev: 0 }); side(c, 'shoulder pad', 50, M.rubber, [[L - 10, 50, 4], [L, 48, 5], [L, -84, 6], [L - 10, -86, 5]]); finish(c);
}

/** V29: the big early laser pistol, a finned tube over a full grip. */
export function v29(p, s) {
  const c = gun(p, s), L = c.L, st = steel(0x434a55), m = M.polyDark, g = glow(RED);
  bar(c, 'emitter', M.dark, 0, 0, 34, 14, { n: 14, open: 9.5 }); bar(c, 'emitter lens', g, 0, -.6, 3, 9, { n: 14 });
  side(c, 'body', 36, st, [[20, -18, 7], [28, 20, 7], [L - 26, 22, 8], [L - 4, 10, 8], [L, -8, 6], [L - 10, -20], [84, -26, 8]], { bev: 8, marks: [cuts(36, 4, 104, 16, 7, { m: .38 }), rect(114, 7, L - 30, 11, RED), line([[30, -4], [L - 8, -4]], .6, 1.4), text(L - 60, -12, 8, 'V29', 1.9), pin(100, -16, 3)] }); block(c, 'light strip', 37, g, 114, 7.6, L - 30, 10.4, { bev: 0 });
  side(c, 'battery housing', 30, M.dark, [[48, -16], [104, -22], [98, -42, 5], [54, -36, 5]], { marks: [cuts(56, -34, 96, -24, 4, { m: 1.6, fill: .4 })] }); rail(c, 60, L - 40, 21, { h: 5, pitch: 11 }); post(c, 42, 20, 10, { foot: 12 }); block(c, 'rear sight', 18, M.dark, L - 30, 20, L - 20, 32);
  side(c, 'grip', 34, m, [[L - 74, -18], [L - 6, -14], [L - 8, -34, 6], [L + 0, -108, 6], [L - 42, -114, 6], [L - 58, -50, 8]], { bev: 6, marks: [checker([[L - 56, -40], [L - 14, -38], [L - 8, -96], [L - 38, -98]], 3.4)] }); hold(c, L - 34, -60); guard(c, L - 126, L - 62, -22, { d: 32, w: 11, m: st }); block(c, 'cell base', 36, st, L - 46, -120, L - 0, -108, { marks: [rect(L - 38, -116, L - 22, -112, RED)] }); finish(c);
}

/** H&K G80: twin rails in a black angular shroud, field coils, a magazine of slugs. */
export function railgun(p, s) {
  const c = gun(p, s), L = c.L, m = M.poly, d = M.dark, st = M.gray, g = glow(BLUE), e = L - 240, f = 470;
  for (const y of [-13, 13]) side(c, 'accelerator rail', 22, st, [[0, y - 6], [0, y + 6], [f + 8, y + 6], [f + 8, y - 6]], { bev: 2 }); block(c, 'rail gap', 7, g, 34, -5, f, 5, { bev: 0 }); side(c, 'muzzle block', 42, d, [[0, -24, 5], [0, 24, 5], [48, 24, 5], [48, -24, 5]], { bev: 6, marks: [cuts(8, -14, 42, 14, 2, { m: .4 })] }); block(c, 'bore', 12, M.hole, -.6, -7, 1, 7, { bev: 0 });
  for (let i = 0; i < 5; i++) side(c, 'field clamp', 38, i % 2 ? d : M.black, [[92 + i * 74, -25, 5], [92 + i * 74, 25, 5], [124 + i * 74, 25, 5], [124 + i * 74, -25, 5]], { bev: 6, marks: [pin(108 + i * 74, 0, 6, 1.8)] });
  side(c, 'receiver', 52, m, [[f - 10, -36, 8], [f, 34, 12], [e, 36, 8], [e, -28, 8], [f + 150, -38, 6]], { bev: 9, marks: [line([[f + 6, 14], [e - 8, 14]], .6, 2), cuts(f + 20, -20, f + 110, 4, 6, { m: .4 }), rect(f + 130, 20, e - 24, 25, BLUE), text(e - 60, -4, 15, 'HK G80', 1.9), pin(f + 128, -28, 4, 1.5), onR(port(e - 130, -14, e - 86, 6))] }); block(c, 'charge light', 53, g, f + 130, 20.6, e - 24, 24.4, { bev: 0 });
  mag(c, f + 128, -34, { d: 52, len: 92, w: 28, m: M.polyDark, ribs: 2, lean: .06 }); rail(c, f + 10, e - 10, 35); scope(c, f + 40, e - 30, 43, { r: 15, bell: 1.4, rise: 8 }); grip(c, 'hk', e - 70, -30, m); guard(c, f + 184, e - 64, -34, { d: 34, w: 13, m: d, front: 6 }); side(c, 'handguard', 46, m, [[f - 130, -40, 8], [f - 124, -20, 5], [f, -20], [f, -44, 5], [f - 110, -46, 6]], { bev: 8, marks: [grooves(f - 110, -42, f - 12, -26, 3)] });
  side(c, 'stock', 46, m, [[e - 2, -26, 5], [e - 2, 32, 6], [L - 14, 32, 6], [L - 14, -102, 7], [L - 60, -100, 14], [e + 50, -34, 18]], { bev: 9, marks: [line([[e + 8, 8], [L - 22, 8]], .7, 2), rect(e + 40, -20, L - 60, 0, .8)] }); side(c, 'butt pad', 48, M.rubber, [[L - 15, 31, 5], [L, 27, 7], [L, -96, 7], [L - 15, -102, 5]]); finish(c);
}

/** The homemade coilgun: coils wound on a pipe, capacitors in a tray, a rifle stock, tape and wire. */
export function coilgun(p, s) {
  const c = gun(p, s), L = c.L, g = M.pipe, w = M.birch, e = L - 270, f = 300;
  bar(c, 'barrel pipe', g, 0, 0, e, 9, { n: 12, open: 6 }); for (let i = 0; i < 6; i++) { const z = 34 + i * 44; bar(c, 'coil', M.copper, 0, z, z + 28, 21, { n: 14, ribs: 3 }); for (const q of [z - 4, z + 28]) bar(c, 'coil flange', flat(0x2a2c2e), 0, q, q + 4, 24, { n: 14 }); rod(c, 'coil lead', flat(i % 2 ? 0xb5342a : 0x1c1d1f), [8, -20, z + 14], [8, -34, z + 30], 2.4); }
  side(c, 'wooden rail', 30, w, [[24, -32, 3], [24, -24], [f + 180, -24], [f + 180, -50, 3], [f, -50, 4], [f - 20, -38]], { bev: 3 });
  side(c, 'capacitor tray', 60, M.gray, [[f, -24, 2], [f, -10, 2], [e + 6, -10, 2], [e + 6, -24, 2]], { bev: 0 }); for (let i = 0; i < 4; i++) { rod(c, 'capacitor', flat(0x274f86), [-16, -6, f + 28 + i * 46], [-16, 48, f + 28 + i * 46], 17, { n: 12 }); rod(c, 'capacitor top', M.bare, [-16, 48, f + 28 + i * 46], [-16, 51, f + 28 + i * 46], 14, { n: 12 }); } block(c, 'control board', 4, flat(0x2f6b3c), f + 20, -4, e - 20, 40, { x: 20, bev: 0, marks: [cuts(f + 30, 4, e - 30, 32, 6, { m: .5, fill: .4 }), rect(e - 52, 20, e - 36, 32, 0xb8923e), pin(e - 70, 8, 5, 0xb5342a)] });
  block(c, 'board bracket', 24, M.gray, f + 24, -10, f + 34, 0, { x: 12 }); block(c, 'board bracket', 24, M.gray, e - 40, -10, e - 30, 0, { x: 12 }); rod(c, 'bus wire', flat(0xb5342a), [-16, 54, f + 28], [-16, 54, f + 166], 3); post(c, 20, 8, 16, { foot: 10 });
  side(c, 'grip', 30, w, [[e - 60, -46], [e - 16, -46], [e + 4, -138, 6], [e - 34, -142, 6]], { bev: 5 }); hold(c, e - 28, -90); guard(c, e - 124, e - 54, -48, { d: 32, w: 11, m: M.bare }); loft(c, 'buttstock', w, [[e - 10, -4, -48, 34, .6], [e + 50, -10, -54, 38, .7], [e + 130, -8, -80, 42, .6], [L - 8, -14, -124, 44, .6]]); side(c, 'butt plate', 45, M.gray, [[L - 9, -13, 3], [L, -14, 3], [L, -126, 3], [L - 9, -125, 3]]); loft(c, 'tape wrap', flat(0x8a8c88), [[e + 30, -5, -56, 42, .7], [e + 62, -6, -60, 43, .7]]);
  rod(c, 'UPS cable', M.rubber, [0, -46, e + 10], [0, -78, e + 60], 5); finish(c);
}

/** The RMES marksman laser, off a mech's arm: no stock, a hardpoint. single = salvaged, wires cut. */
export function mech(p, s) {
  const c = gun(p, s), L = c.L, w = M.white, d = M.dark, g = glow(RED), f = 520;
  bar(c, 'emitter', d, 0, 0, 70, 25, { n: 16, open: 18 }); bar(c, 'emitter lens', g, 0, -.8, 4, 16, { n: 16 }); bar(c, 'beam tube', M.gray, 0, 66, f + 10, 16, { n: 14 }); side(c, 'barrel shroud', 50, w, [[120, -22, 8], [140, 26, 10], [f + 6, 36], [f + 6, -30]], { bev: 12, marks: [cuts(170, -8, f - 30, 12, 8, { m: .35, fill: .62 }), line([[140, 20], [f, 28]], .7, 2)] }); for (const z of [86, 104]) bar(c, 'focus ring', M.copper, 0, z, z + 9, 20, { n: 14 });
  side(c, 'receiver', 76, w, [[f, -44, 12], [f + 16, 46, 16], [L - 80, 50, 14], [L - 40, 30, 10], [L - 40, -46, 12]], { bev: 14, marks: [line([[f + 20, 12], [f + 260, 12], [f + 290, -8], [L - 50, -8]], .62, 3), rect(f + 60, 24, f + 330, 31, RED), cuts(L - 250, -34, L - 90, -16, 8, { m: .4 }), text(f + 150, -16, 26, 'RMES', .4), pin(L - 70, 30, 6)] }); block(c, 'light strip', 77.4, g, f + 60, 25, f + 330, 30, { bev: 0 });
  side(c, 'power pack', 66, d, [[f + 90, -40], [f + 330, -40], [f + 320, -104, 10], [f + 104, -104, 10]], { bev: 9, marks: [cuts(f + 120, -92, f + 300, -56, 7, { m: 1.6, fill: .4 })] }); scope(c, f + 80, f + 380, 48, { r: 20, bell: 1.5, rise: 12, m: M.dark }); block(c, 'hardpoint', 54, M.gray, L - 44, -34, L, 26, { bev: 8, marks: [pin(L - 22, -4, 12, .6)] });
  if (s.single) { for (const [x, y, z, h] of [[14, -76, 40, 0xb5342a], [-12, -92, 70, 0x1c1d1f], [2, -70, 20, 0xc9a531]]) rod(c, 'cut cable', flat(h), [x * .5, -28, L - 14], [x, y, L - z], 4.6); for (const z of [L - 190, L - 110]) rod(c, 'salvage handle', M.pipe, [0, -44, z], [0, -96, z], 8); rod(c, 'salvage handle bar', M.pipe, [0, -96, L - 200], [0, -96, L - 100], 10, { n: 8 }); } hold(c, L - 150, s.single ? -94 : -44); finish(c);
}

/** The boneclad chem rifle: boxy ribbed bone over black plastic, LEDs, torn sinew and tubes behind. */
export function bone(p, s) {
  const c = gun(p, s), L = c.L, b = flat(0xd8c9a2), bd = flat(0xb39f73), m = M.polyDark, sin = flat(0x8a3f45), e = L - 210, f = 170;
  bar(c, 'nozzle', m, 0, 0, 60, 24, { n: 8, open: 15 }); block(c, 'barrel core', 40, m, 50, -20, f + 40, 20, { bev: 8, marks: [cuts(62, -14, f - 10, 14, 5, { m: 1.7, fill: .3 })] });
  side(c, 'bone shell', 66, b, [[f - 50, -30, 12], [f - 30, 36, 14], [f + 200, 46, 8], [e, 40, 14], [e, -34, 12], [f + 180, -44, 10]], { bev: 13, marks: [line([[f - 20, -4], [e - 10, -2]], .72, 3), cuts(f, 12, f + 190, 32, 6, { m: .82, lean: 6, fill: .3 }), rect(e - 150, -28, e - 40, -14, .7)] });
  for (let i = 0; i < 5; i++) loft(c, 'bone rib', bd, [[f + 10 + i * 58, 50, -46, 72, .5], [f + 24 + i * 58, 54, -50, 76, .5], [f + 34 + i * 58, 50, -46, 72, .5]]); ['ff4a38', 'f2c23a', '58d06a', '5ec8f0'].forEach((h, i) => block(c, 'LED', 78, glow(parseInt(h, 16)), f + 38 + i * 58, 4, f + 54 + i * 58, 11, { bev: 0 }));
  side(c, 'chemical cell', 46, poly(0x5d7a4a), [[f + 130, -44], [f + 230, -44], [f + 224, -104, 10], [f + 136, -104, 10]], { bev: 9, marks: [cuts(f + 144, -96, f + 216, -58, 4, { m: 1.4 })] }); side(c, 'grip', 34, bd, [[e - 90, -32], [e - 40, -32], [e - 16, -128, 9], [e - 56, -134, 9], [e - 80, -80, 12]], { bev: 8 }); hold(c, e - 54, -78); guard(c, e - 150, e - 82, -34, { d: 34, w: 13, m });
  loft(c, 'bone stock', b, [[e - 6, 30, -30, 50, .6], [e + 50, 14, -34, 40, .7], [e + 120, 10, -60, 44, .7], [L - 6, 16, -104, 50, .6], [L, 8, -94, 40, .6]], { marks: [line([[e + 20, 0], [L - 16, -20]], .78, 3)] }); for (const [x, y, z, y1, z1] of [[14, -34, e - 10, -86, e + 34], [-12, -34, e + 10, -104, e + 60], [4, -36, e + 40, -112, e + 86]]) rod(c, 'torn sinew', sin, [x, y, z], [x * 1.6, y1, z1], 5.5, { r1: 2 }); rod(c, 'torn tube', M.rubber, [-20, -30, e - 20], [-34, -96, e + 20], 6); rod(c, 'torn wire', M.copper, [18, -30, e + 20], [28, -84, e + 70], 2.4); finish(c);
}

/** The Caotel Sr2.2: an alien, soot-dark plasma gun; the fan has a slot mouth, the other a round one. */
export function plasma(p, s) {
  const c = gun(p, s), L = c.L, st = steel(0x464a42), pl = tint(st, 1.22), d = M.dark, g = glow(s.fan ? 0xffb04a : 0x7fe0c8), e = L - 230, f = 250;
  if (s.fan) { loft(c, 'fan nozzle', M.gray, [[0, 14, -14, 120, .3], [16, 17, -17, 124, .3], [130, 26, -26, 60, .5]]); block(c, 'fan slot', 108, g, -1, -6, 3, 6, { bev: 0 }); for (const x of [-34, 0, 34]) block(c, 'fan vane', 5, d, -2, -8, 14, 8, { x, bev: 0 }); }
  else { bar(c, 'nozzle', M.gray, 0, 0, 130, 34, { n: 8, r1: 22, open: 20 }); bar(c, 'plasma', g, 0, -1, 3, 17, { n: 12 }); for (const a of [.5, 2.6, 4.7]) rod(c, 'containment prong', d, [Math.cos(a) * 36, Math.sin(a) * 36, 4], [Math.cos(a) * 26, Math.sin(a) * 26, 128], 6); }
  bar(c, 'plasma tube', g, 0, 126, f + 8, 11, { n: 12 }); for (let i = 0; i < 4; i++) bar(c, 'containment ring', i % 2 ? M.copper : d, 0, 132 + i * 30, 146 + i * 30, 28, { n: 12 }); for (const y of [-24, 24]) rod(c, 'ring stay', d, [0, y, 118], [0, y, f + 6], 5);
  side(c, 'body', 70, st, [[f, -44, 14], [f + 20, 44, 20], [f + 200, 56, 16], [e, 36, 14], [e, -40, 12], [f + 180, -52, 10]], { bev: 14, marks: [line([[f + 20, 0], [f + 190, -10], [e - 8, -6]], .5, 3), cuts(f + 40, 14, f + 180, 34, 6, { m: .45, lean: 10 }), rect(f + 220, 6, e - 40, 13, s.fan ? 0xffb04a : 0x7fe0c8), text(e - 90, -24, 14, 'SR2.2', 1.8), pin(f + 28, -30, 5), pin(e - 20, 20, 5)] });
  side(c, 'armour plate', 78, pl, [[f + 60, -34, 8], [f + 76, 0, 8], [f + 170, 0, 8], [f + 186, -34, 8]], { bev: 6, marks: [pin(f + 82, -20, 4), pin(f + 166, -20, 4)] }); bar(c, 'gas canister', M.copper, -74, f + 50, f + 230, 26, { n: 14 }); for (const z of [f + 70, f + 194]) bar(c, 'canister band', d, -74, z, z + 14, 28.5, { n: 14 }); side(c, 'carry handle', 18, d, [[f + 90, 48], [f + 110, 88, 8], [f + 250, 84, 8], [f + 262, 48], [f + 246, 48], [f + 238, 70, 4], [f + 122, 74, 4], [f + 108, 48]], { bev: 4 });
  grip(c, 'mg', e - 80, -38, M.polyDark); guard(c, f + 262, e - 74, -42, { d: 36, w: 13, m: d }); side(c, 'stock', 40, st, [[e - 4, -34, 6], [e - 4, 30, 6], [L - 16, 22, 8], [L - 16, -98, 8], [L - 60, -100, 10], [e + 60, -40, 16]], { bev: 8, holes: [[[e + 50, -18, 5], [e + 50, 6, 5], [L - 44, 2, 5], [L - 44, -66, 8]]] }); side(c, 'butt pad', 44, flat(0x4d4238), [[L - 17, 22, 5], [L, 18, 7], [L, -92, 7], [L - 17, -98, 5]]); finish(c);
}

/** Pistol-calibre carbines. spec.kind: sub (folded Kel-Tec) | hipoint | ruger */
export function pcc(p, s) {
  const c = gun(p, s), L = c.L, k = s.kind, m = M.poly, d = M.dark, st = M.black, b = M.polyDark;
  if (k === 'sub') {
    // Folded: the barrel and its handguard swung back over the receiver, the muzzle above the butt.
    const h = 44; side(c, 'receiver', 34, m, [[0, -18, 4], [0, 18, 4], [58, 20, 4], [L - 170, 16, 4], [L - 170, -16, 4], [60, -22, 4]], { bev: 5, marks: [line([[6, 4], [L - 180, 4]], .65), pin(20, -8, 4), onR(port(70, -4, 128, 12)), onL(text(110, 4, 10, 'SUB-2000', 1.8))] }); side(c, 'hinge', 30, st, [[0, 12, 4], [0, h + 16, 6], [38, h + 16, 4], [38, 12]], { marks: [pin(18, 22, 7, 1.5)] });
    side(c, 'folded handguard', 36, b, [[36, h - 17, 4], [36, h + 17, 4], [210, h + 15, 5], [210, h - 15, 5]], { bev: 8, marks: [cuts(50, h - 9, 200, h + 9, 7, { m: .6 })] }); bar(c, 'folded barrel', st, h, 206, L - 24, 8, { n: 12 }); side(c, 'front sight', 12, d, [[L - 80, h - 12], [L - 56, h - 12], [L - 60, h + 26, 3], [L - 74, h + 26, 3]]); bar(c, 'muzzle', d, h, L - 34, L - 14, 10, { n: 12 });
    grip(c, 'slim', 96, -14, m, { k: .98 }); mag(c, 104, -92, { d: 32, len: 40, w: 24, m: d, lean: .22, ribs: 1 }); guard(c, 36, 104, -18, { d: 32, w: 11, m }); bar(c, 'stock tube', st, 0, L - 176, L - 20, 14, { n: 12 }); side(c, 'butt', 30, m, [[L - 60, -18, 4], [L - 60, 18, 4], [L - 8, 22, 5], [L, 14, 5], [L, -92, 6], [L - 22, -94, 6]], { bev: 5, marks: [grooves(L - 14, -86, L - 1, 10, 9)] }); side(c, 'muzzle catch', 16, d, [[L - 44, 14], [L - 24, 14], [L - 24, h - 6, 3], [L - 44, h - 6, 3]]);
  } else if (k === 'hipoint') {
    const e = L - 300, f = e - 190; bar(c, 'barrel', st, 0, 0, f + 6, 9, { n: 12, open: 5 }); bar(c, 'muzzle cap', d, 0, 0, 24, 11.5, { n: 12 }); winged(c, 44, 8, 26, { hood: true }); side(c, 'forend', 44, m, [[f - 170, -30, 7], [f - 162, 2, 5], [f + 4, 4], [f + 4, -38, 4], [f - 100, -34, 8]], { bev: 8, marks: [cuts(f - 146, -26, f - 20, -8, 8, { m: .7 })] }); rail(c, f - 150, f - 20, -34, { down: true, h: 7 }); rail(c, f - 150, f - 6, 6, { h: 7 });
    side(c, 'receiver cover', 40, st, [[f, -6], [f + 4, 32, 7], [e - 10, 32, 8], [e + 6, 6]], { bev: 7, marks: [onR(port(f + 60, 4, f + 120, 20)), line([[f + 8, 0], [e, 0]], .55), onL(text(f + 90, 14, 12, '.380 ACP', 1.8))] }); rail(c, f + 16, e - 20, 32, { h: 7 }); block(c, 'aperture sight', 20, d, e - 44, 38, e - 30, 62); rod(c, 'charging handle', M.bare, [-18, 14, f + 40], [-42, 14, f + 40], 5);
    side(c, 'stock', 42, m, [[f, -36, 4], [f, -2], [e + 4, 8, 4], [e + 50, -4, 14], [e + 100, 16, 14], [L - 14, 16, 5], [L - 14, -112, 6], [L - 60, -112, 10], [e + 82, -78, 18], [e + 36, -86, 6], [e + 30, -128, 5], [e - 14, -126, 5], [e - 20, -40, 8]], { bev: 8, holes: [[[e + 66, -24, 7], [L - 60, -20, 7], [L - 56, -84, 10], [e + 84, -58, 10]]], marks: [checker([[e - 6, -52], [e + 26, -52], [e + 22, -112], [e - 6, -112]], 4), line([[e + 110, 4], [L - 22, 4]], .7)] }); mag(c, e - 8, -124, { d: 32, len: 26, w: 24, m: d, ribs: 0 }); hold(c, e + 10, -76); guard(c, e - 86, e - 12, -34, { d: 34, w: 13, m }); side(c, 'butt pad', 43, M.rubber, [[L - 15, 15, 4], [L, 13, 5], [L, -110, 5], [L - 15, -112, 4]]);
  } else {
    const e = L - 330, f = e - 230; bar(c, 'barrel', st, 0, 0, f + 6, 9.5, { n: 12, open: 4.6, r1: 12 }); winged(c, 40, 8, 24); loft(c, 'forend', m, [[f - 160, -2, -32, 36, .6], [f - 146, 2, -40, 46, .55], [f + 4, 2, -44, 48, .55]], { marks: [cuts(f - 130, -32, f - 20, -12, 8, { m: .7 })] }); bar(c, 'takedown collar', M.gray, 0, f - 4, f + 14, 17, { n: 12, ribs: 4 });
    side(c, 'receiver', 38, st, [[f + 6, -28], [f + 6, 20, 6], [e - 14, 20, 10], [e, 4], [e, -28]], { bev: 7, marks: [onR(port(f + 66, -4, f + 124, 12)), line([[f + 12, -14], [e - 4, -14]], .6), onL(text(f + 110, 0, 10, 'PC CARBINE', 1.7)), pin(e - 16, -20, 3)] }); rail(c, f + 24, e - 40, 20); block(c, 'ghost ring', 18, d, e - 34, 20, e - 24, 44); rod(c, 'charging handle', M.bare, [16, 4, f + 74], [42, 6, f + 74], 5);
    side(c, 'chassis', 44, m, [[f + 4, -44, 4], [f + 4, -20], [e, -20], [e, -48, 5], [f + 130, -52, 4]], { bev: 7 }); mag(c, f + 66, -46, { d: 34, len: 112, w: 25, m: d, ribs: 1, lean: .12 }); guard(c, e - 80, e - 12, -44, { d: 32, w: 12, m }); loft(c, 'buttstock', m, [[e - 6, 4, -48, 40, .6], [e + 36, -10, -62, 36, .85], [e + 74, -18, -84, 38, .85], [e + 130, -6, -94, 42, .6], [L - 24, -8, -124, 44, .55]], { marks: [line([[e + 120, -24], [L - 30, -28]], .75)] }); for (const z of [L - 25, L - 17]) block(c, 'stock spacer', 45, d, z, -126, z + 7, -6); side(c, 'butt pad', 45, M.rubber, [[L - 11, -6, 3], [L, -8, 5], [L, -124, 5], [L - 11, -126, 3]]); hold(c, e + 40, -44); sling(c, L - 80, -112);
  }
  finish(c);
}

/** A paintball marker: the anodised body, the hopper on top, the air tank as its stock. */
export function marker(p, s) {
  const c = gun(p, s), L = c.L, b = steel(0x2d5c9e), d = M.dark, m = M.polyDark, e = L - 236, f = e - 170;
  bar(c, 'barrel', M.black, 0, 0, f + 4, 11, { n: 14, open: 8.6 }); bar(c, 'barrel tip', b, 0, 0, 24, 13, { n: 14, open: 8.6 }); for (let i = 0; i < 4; i++) for (const x of [-10, 10]) rod(c, 'barrel port', M.hole, [x, 0, 36 + i * 18], [x * 1.15, 0, 36 + i * 18], 3);
  side(c, 'body', 36, b, [[f, -20, 6], [f, 18, 8], [f + 50, 22, 6], [e - 20, 22, 10], [e, 8, 8], [e, -20, 5]], { bev: 8, marks: [cuts(f + 60, 4, e - 24, 14, 6, { m: .6, lean: 6 }), line([[f + 6, -8], [e - 6, -8]], .6, 1.6), pin(e - 14, -14, 3, 1.6)] }); bar(c, 'body cap', d, 0, e - 2, e + 12, 14, { n: 12 });
  bar(c, 'feed neck', d, 28, f + 30, f + 58, 12, { n: 10 }); rod(c, 'feed neck', d, [0, 16, f + 44], [0, 52, f + 44], 14, { n: 12 }); loft(c, 'hopper', poly(0xc65a24), [[f - 40, 98, 74, 34, .8], [f - 14, 118, 56, 62, .7], [f + 80, 126, 48, 70, .7], [f + 124, 116, 58, 56, .8], [f + 140, 104, 72, 32, .8]], { marks: [line([[f - 34, 88], [f + 134, 88]], .7, 2)] }); block(c, 'hopper lid', 44, M.polyDark, f + 20, 108, f + 100, 128, { bev: 3 });
  grip(c, 'ar', e - 70, -16, m, { k: .95 }); guard(c, e - 136, e - 64, -18, { d: 34, w: 13, m: d }); foregrip(c, f + 14, -16, d, 74); block(c, 'tank adapter', 28, d, e - 40, -134, e + 20, -110, { bev: 4 }); bar(c, 'tank regulator', M.brass, -122, e + 16, e + 44, 13, { n: 10 }); bar(c, 'tank neck', M.gray, -122, e + 40, e + 72, 14, { n: 14, r1: 34 }); bar(c, 'air tank', M.gray, -122, e + 70, L - 26, 34, { n: 16 }); bar(c, 'tank cover', M.rubber, -122, L - 96, L, 36, { n: 16, r1: 26 }); rod(c, 'air line', M.bare, [18, -116, e - 14], [18, -14, f + 20], 3.4); finish(c);
}

/** The operational briefcase: a hard black case, a hole in its end, a trigger in the handle. */
export function briefcase(p, s) {
  const c = gun(p, s), L = c.L, lea = poly(0x2b2826), H = 340, d = M.dark, br = M.brass;
  side(c, 'case', 104, lea, [[0, -H, 14], [0, 0, 14], [L, 0, 14], [L, -H, 14]], { bev: 8, marks: [line([[20, -20], [L - 20, -20], [L - 20, -H + 20], [20, -H + 20], [20, -20]], .6, 2), cuts(30, -H + 30, L - 30, -30, 60, { m: .93, fill: .4 })] });
  side(c, 'case seam', 7, M.gray, [[-1, -H - 1, 14], [-1, 1, 14], [L + 1, 1, 14], [L + 1, -H - 1, 14]], { bev: 1 }); for (const z of [0, L - 34]) for (const y of [-34, -H]) block(c, 'corner guard', 107, br, z - .8, y - .8, z + 34.8, y + 34.8, { bev: 9 });
  for (const z of [96, L - 136]) { block(c, 'latch', 34, br, z, -6, z + 40, 5, { bev: 1.5, x: 10 }); block(c, 'latch plate', 4, br, z + 4, -34, z + 36, -2, { x: 52.5, bev: .8, marks: [pin(z + 20, -20, 5, .5)] }); }
  for (const z of [L / 2 - 82, L / 2 + 66]) side(c, 'handle mount', 24, br, [[z, -1], [z + 16, -1], [z + 16, 26, 4], [z, 26, 4]]); side(c, 'handle', 26, M.black, [[L / 2 - 84, 20, 5], [L / 2 - 70, 46, 10], [L / 2 + 70, 46, 10], [L / 2 + 84, 20, 5], [L / 2 + 66, 20], [L / 2 + 58, 30, 5], [L / 2 - 58, 30, 5], [L / 2 - 66, 20]], { bev: 6 }); block(c, 'trigger', 10, M.bare, L / 2 - 40, 22, L / 2 - 14, 31, { bev: 2 });
  bar(c, 'muzzle hole rim', d, -92, -1.6, 4, 13, { n: 14 }); bar(c, 'muzzle hole', M.hole, -92, -2, 0, 9, { n: 14 }); hold(c, L / 2, 38); finish(c);
}

export const ODD = {
  laser_rifle: [aerial, { kind: 'laser', glow: RED, title: 'A7' }], emp_gun: [aerial, { kind: 'emp', glow: BLUE, title: 'XM34' }], hm12: [dazzle, {}], v29: [v29, {}], hk_g80: [railgun, {}], coilgun: [coilgun, {}],
  recon_mech_laser: [mech, {}], recon_mech_laser_single: [mech, { single: true }], nl_chem_thrower: [bone, {}], exodii_plasma_projectile: [plasma, {}], exodii_plasma_fan: [plasma, { fan: true }],
  ksub2000: [pcc, { kind: 'sub' }], hpt3895: [pcc, { kind: 'hipoint' }], rugerpcc: [pcc, { kind: 'ruger' }],
  paintballgun: [marker, { L: 560, note: 'Drawn at 560 mm, a common paintball marker with its air tank: the official 110 mm is shorter than its barrel.' }], briefcase_smg: [briefcase, {}],
};
