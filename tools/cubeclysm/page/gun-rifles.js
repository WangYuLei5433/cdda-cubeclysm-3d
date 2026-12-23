// Modern rifles and carbines, drawn in millimetres (gun-draw.js): the AR and AK families, the
// roller-locked HKs, FAL, SCAR and other piston rifles, bullpups, precision rifles in chassis.
// Every platform keeps its receiver, grip and stock at their real size; the barrel takes the rest
// of the gun's length.
import {
  M, bar, block, checker, cuts, disc, drop, finish, flat, grooves, gun, hold, line, loft, onL, onR, patch, pin, poly, port, rect, rod, shade, side, steel, text,
} from './gun-draw.js';
import { bipod, boltHandle, butt, drum, flankRails, flip, foregrip, grip, guard, holo, leaf, mag, muzzle, post, rail, redDot, scope, sling, trigger, winged } from './gun-parts.js';

const tint = (m, k) => ({ ...m, hex: shade(m.hex, k) });

// --- stocks and handguards of the modern rifles -------------------------------------------------------

/** Stocks behind a receiver ending at z = e (the bore line at y = 0), reaching the butt at L. */
export function stock(c, kind, e, m = M.poly) {
  const L = c.L, tube = () => bar(c, 'buffer tube', M.dark, 0, e - 2, L - 34, 14.5, { n: 12 });
  if (kind === 'm4') {
    tube();
    const s = Math.max(e + 26, L - 176);
    side(c, 'stock', 38, m, [[s, -20, 5], [s, 17, 5], [L - 26, 21, 5], [L - 6, 21], [L - 6, -112, 6], [L - 34, -112, 6], [L - 66, -58, 12], [s + 40, -28, 6]], { holes: [[[L - 74, -26, 4], [L - 30, -26, 4], [L - 30, -84, 5]]], marks: [grooves(s + 12, 2, L - 34, 16, 3, .7), line([[s + 12, -8], [L - 12, -8]], .6)] });
    side(c, 'stock latch', 12, M.dark, [[s + 12, -24], [s + 52, -28], [s + 48, -38, 4], [s + 14, -33, 4]]);
    block(c, 'butt pad', 40, M.rubber, L - 7, -114, L, 22, { marks: [grooves(L - 7, -110, L, 18, 14, 1.6)] });
  } else if (kind === 'a2') {
    side(c, 'stock', 40, m, [[e, -17, 4], [e, 18, 5], [L - 8, 19, 4], [L - 8, -116, 5], [L - 24, -116, 6], [L - 60, -88, 30], [e + 30, -22, 30]], { marks: [line([[e + 20, 4], [L - 14, 4]], .75), grooves(L - 40, -98, L - 10, 12, 1, .8), pin(L - 60, -18, 3)], bev: 5 });
    block(c, 'butt plate', 41, M.dark, L - 9, -117, L, 20, { marks: [grooves(L - 9, -112, L, 16, 12, 1.5)] });
    sling(c, L - 44, -104);
  } else if (kind === 'moe') {
    tube();
    side(c, 'stock', 40, m, [[e + 34, -18, 4], [e + 34, 17, 5], [L - 12, 22, 5], [L - 8, -104, 5], [L - 30, -108, 8], [L - 52, -62, 20], [e + 66, -40, 10]], { holes: [[[e + 78, -20, 4], [L - 40, -20, 4], [L - 34, -52, 6], [e + 92, -32, 6]]], marks: [line([[e + 40, 0], [L - 16, 4]], .65)] });
    side(c, 'butt pad', 41, M.rubber, [[L - 12, 21, 4], [L, 20, 4], [L, -102, 5], [L - 10, -105, 4]]);
  } else if (kind === 'hk') {
    tube();
    side(c, 'stock', 44, m, [[e + 40, -17, 4], [e + 40, 12, 4], [e + 70, 26, 8], [L - 10, 26, 5], [L - 8, -104, 6], [L - 40, -104, 6], [L - 60, -46, 20], [e + 76, -24, 8]], { marks: [rect(L - 78, -14, L - 30, 14, .82), line([[e + 50, -4], [L - 90, -4]], .6), pin(L - 24, -80, 4)] });
    side(c, 'butt pad', 45, M.rubber, [[L - 10, 25, 5], [L, 22, 6], [L, -98, 6], [L - 10, -103, 4]]);
  } else if (kind === 'precision') {
    side(c, 'stock', 34, m, [[e, -18], [e, 12], [e + 50, 14], [e + 60, 22, 4], [L - 30, 22, 5], [L - 22, 10], [L - 22, -106, 5], [L - 60, -108, 8], [L - 78, -70, 10], [e + 60, -34, 14], [e + 16, -28, 6]], { holes: [[[e + 66, -12, 4], [L - 44, -12, 4], [L - 44, -76, 6], [L - 60, -60, 6], [e + 72, -26, 5]]], marks: [pin(e + 20, -6, 5, .7), pin(L - 34, 6, 4)] });
    loft(c, 'cheek rest', M.polyDark, [[e + 62, 38, 20, 30], [e + 72, 42, 22, 38], [L - 48, 42, 22, 38], [L - 38, 38, 20, 32]]);
    for (const z of [e + 82, L - 62]) block(c, 'cheek post', 8, M.gray, z, 8, z + 8, 24);
    for (const y of [-14, -84]) block(c, 'spacer rod', 10, M.gray, L - 24, y, L - 12, y + 10);
    side(c, 'butt pad', 40, M.rubber, [[L - 14, 24, 4], [L, 22, 5], [L, -104, 5], [L - 14, -108, 4]], { marks: [grooves(L - 14, -100, L, 18, 11, 1.5)] });
    disc(c, 'stock knob', M.gray, L - 52, 4, 8, 14, 23);
  } else if (kind === 'brace') {
    tube();
    side(c, 'stock', 44, m, [[L - 126, 20, 4], [L - 6, 22, 5], [L, 12, 5], [L, -82, 6], [L - 40, -86, 10], [L - 60, -40, 14], [L - 126, -22, 5]], { marks: [rect(L - 100, -14, L - 14, 10, .8), line([[L - 104, -2], [L, -2]], .5, 3), line([[L - 50, 22], [L - 44, -84]], .5, 5)] });
  } else if (kind === 'wire') {
    for (const x of [-13, 13]) { rod(c, 'stock strut', M.black, [x, 4, e - 6], [x, 2, L - 8], 4.6); rod(c, 'stock strut low', M.black, [x, -28, L - 70], [x, 0, e + 24], 4); }
    side(c, 'butt plate', 36, M.dark, [[L - 12, 14, 3], [L, 14, 3], [L, -96, 5], [L - 10, -96, 4], [L - 14, -30, 6]], { marks: [grooves(L - 12, -90, L, 8, 10, 1.4)] });
    rod(c, 'stock brace', M.black, [0, -6, L - 80], [0, -72, L - 9], 5);
  }
}

/** Handguards from z0 to z1 round the bore. */
export function handguard(c, kind, z0, z1, m = M.poly, { top = 28 } = {}) {
  const n = Math.max(3, Math.round((z1 - z0) / 26));
  if (kind === 'm4') loft(c, 'handguard', m, [[z0, 17, -17, 34, .6], [z0 + 8, 25, -25, 50, .62], [z0 + 40, 26, -27, 54, .62], [z1 - 10, 27, -29, 56, .62], [z1, 24, -25, 50, .62]], { marks: [cuts(z0 + 14, 15, z1 - 16, 21, n * 2, { m: .4 }), cuts(z0 + 14, -23, z1 - 16, -17, n * 2, { m: .4 }), grooves(z0 + 12, -10, z1 - 12, 10, 4, .72)] });
  if (kind === 'a2') { loft(c, 'handguard', m, [[z0, 18, -18, 36, .7], [z0 + 6, 25, -25, 50, .72], [z1 - 12, 28, -28, 56, .72], [z1, 25, -25, 50, .72]], { marks: [cuts(z0 + 8, -26, z1 - 8, 26, Math.round((z1 - z0) / 9), { m: .7, fill: .4 }), line([[z0, 0], [z1, 0]], .5, 1.6)] }); }
  if (kind === 'quad') {
    side(c, 'handguard', 40, m, [[z0, -20, 3], [z0, 21, 2], [z1, 21], [z1, -20]], { marks: [cuts(z0 + 8, 12, z1 - 8, 17, n, { m: .3, fill: .6 }), cuts(z0 + 8, -17, z1 - 8, -12, n, { m: .3, fill: .6 })] });
    flankRails(c, z0 + 3, z1 - 3, 0, 22, tint(m, .84));
    rail(c, z0 + 2, z1 - 2, -19, { m: tint(m, .84), down: true });
    rail(c, z0, z1, 20, { m: tint(m, .84), h: top - 20 });
  }
  if (kind === 'mlok') {
    side(c, 'handguard', 40, m, [[z0, -21, 5], [z0 + 4, 16, 3], [z0, 22], [z1, 22], [z1, -21]], { marks: Array.from({ length: Math.max(2, Math.floor((z1 - z0 - 14) / 44)) }, (_, i) => [rect(z0 + 14 + i * 44, -3.6, z0 + 46 + i * 44, 3.6, .3), rect(z0 + 14 + i * 44, -16, z0 + 46 + i * 44, -10, .42)]).flat(), bev: 9 });
    rail(c, z0, z1, 21, { m: tint(m, .84), h: top - 21 });
  }
}

// --- the AR family ---------------------------------------------------------------------------------------

/**
 * AR-15, AR-10 and their kin. spec: hand (handguard kind) and hz (its length), stock and stockLen,
 * sight: 'carry' | 'dot' | 'holo' | 'irons' | 'scope' | null, fsb (A-frame front sight), furn, recM
 * (receivers), big (the .308 frame), mag (options for mag()), muzzle, foregrip, bipod, title.
 */
export function ar(p, s) {
  const c = gun(p, s), L = c.L, k = s.big ? 1.1 : 1, furn = s.furn ?? M.poly, rec = s.rec ?? M.black, dark = tint(rec, .82);
  const e = L - (s.stockLen ?? 215), f = e - 200 * k, md = s.magD ?? (s.big ? 76 : 62), hz = f - (s.hz ?? 178), mz = s.can ? 190 : s.muzzle === null ? 0 : 42;
  // Barrel and gas block.
  bar(c, 'barrel', M.dark, 0, mz ? mz - 6 : 0, f, s.br ?? 8.4, { n: 12, open: mz ? 0 : 4 });
  if (s.can) muzzle(c, 'can', 0, 196, 19, { m: s.canM ?? M.dark });
  else if (mz) muzzle(c, s.muzzle ?? 'birdcage', 0, 44, 11);
  if (s.fsb) {
    side(c, 'gas block', 17, M.dark, [[hz - 34, -11, 2], [hz + 1, -11, 2], [hz + 1, 11], [hz - 6, 18], [hz - 14, 60], [hz - 22, 60], [hz - 28, 14], [hz - 34, 11]], { holes: [[[hz - 21, 20], [hz - 11, 20], [hz - 17, 48]]] });
    block(c, 'front post', 3, M.dark, hz - 20, 58, hz - 16, 67, { bev: 0 });
    side(c, 'bayonet lug', 9, M.dark, [[hz - 32, -10], [hz - 12, -10], [hz - 14, -20], [hz - 30, -20]]);
  } else if (hz > mz + 30 && s.hand !== 'mlok') bar(c, 'gas block', M.dark, 2, hz - 24, hz - 2, 13, { n: 10 });
  handguard(c, s.hand ?? 'm4', hz, f, s.handM ?? furn);
  if (s.hand === 'm4' || s.hand === 'a2' || !s.hand) bar(c, 'delta ring', dark, 0, f - 10, f + 2, 27, { n: 14, ribs: 4 });
  // Upper receiver: the tube, the port with its open cover, brass deflector, forward assist.
  side(c, 'upper receiver', 28 * k, rec, [[f, -15], [f, 21], [e - 2, 21, 4], [e, 14, 3], [e, -15]], { marks: [
    onR(port(f + 58, -9, f + 58 + 56 * k, 8), line([[f + 56, -12], [f + 118 * k, -12]], .5, 2), patch([[f + 62 + 56 * k, 8], [f + 74 + 56 * k, -2], [f + 62 + 56 * k, -8]], .72)),
    line([[f + 2, 15], [e - 6, 15]], .7), pin(f + 14, -8, 2.4), pin(e - 12, -9, 2.4)], bev: 4 });
  if (!s.plain) rod(c, 'forward assist', dark, [12, -1, e - 34], [21, 4, e - 24], 6.5, { n: 8 });
  // Lower receiver: the flared magazine well, the bridge over the trigger, the tower at the back.
  const w0 = f + 18, w1 = w0 + md + 8;
  side(c, 'lower receiver', 25 * k, rec, [[f + 3, -14], [e, -14], [e + 6, -8, 3], [e + 7, -20, 5], [e - 10, -36, 8], [e - 26, -44, 4], [w1 + 6, -42, 4], [w1 + 1, -72], [w0 - 5, -66], [w0 - 3, -40, 6], [f + 8, -28, 5]], { marks: [
    pin(f + 12, -20, 3), pin(e - 14, -22, 3), pin(w1 + 22, -26, 2.2), pin(w1 + 46, -28, 2.2), line([[w0 - 2, -62], [w1 + 1, -67]], .6), line([[w1 + 4, -18], [w1 + 4, -44]], .7),
    onL(text((w0 + w1) / 2, -40, 9, s.title ?? '5.56', 1.8), pin(w1 + 58, -21, 4), line([[w1 + 58, -21], [w1 + 48, -18]], .4, 2)), onR(pin(w1 + 9, -34, 4.4), text((w0 + w1) / 2, -38, 7, s.title ?? '', 1.6))] });
  grip(c, 'ar', e - 62, -40, s.gripM ?? furn);
  guard(c, w1 + 3, e - 56, -40, { d: 30, w: 11, m: rec, front: 4, rear: 6, t: 3.4 });
  if (s.drum) drum(c, w0 + md / 2, -66, 62, 40);
  else mag(c, w0, -62, { d: md, len: 118, curve: s.big ? 0 : .3, straight: .35, w: 22 * k, m: M.gray, ...s.mag });
  rail(c, f, e - 14, 20, { m: dark });
  side(c, 'charging handle', 34, dark, [[e - 18, 14], [e + 6, 14], [e + 9, 19, 2], [e - 16, 20]]);
  // Sights.
  if (s.sight === 'carry') {
    side(c, 'carry handle', 17, rec, [[f + 6, 24], [e - 10, 24], [e - 10, 52, 5], [e - 20, 64, 4], [e - 48, 64, 3], [e - 56, 56, 5], [f + 28, 54, 8], [f + 14, 34, 10]], { holes: [[[f + 34, 30, 5], [e - 50, 30, 5], [e - 54, 46, 6], [f + 40, 46, 8]]], marks: [pin(e - 28, 50, 5, .7)] });
    disc(c, 'windage knob', dark, e - 20, 52, 7, 6, 14);
  } else if (s.sight === 'dot') { redDot(c, f + 74, 27); flip(c, e - 30, 27); }
  else if (s.sight === 'holo') { holo(c, f + 78, 27); flip(c, e - 30, 27); }
  else if (s.sight === 'scope') scope(c, f - 44, f + 250, 27, { r: 15, bell: 1.55 });
  else if (s.sight === 'irons') flip(c, e - 34, 27);
  if (!s.fsb && s.sight !== 'scope' && s.sight) flip(c, hz + 14, 28);
  if (s.foregrip) foregrip(c, hz + 46, -26, s.gripM ?? furn);
  if (s.bipod) bipod(c, hz + 34, -26, Math.min(190, hz + 10));
  stock(c, s.stock ?? 'm4', e, s.stockM ?? furn);
  finish(c);
}

// --- the AK family ---------------------------------------------------------------------------------------

/**
 * Kalashnikovs. spec: furn, stock: 'wood' | 'poly' | 'skeleton' | 'm4', mag (options), brake: 'slant' |
 * '74' | 'ak308' | 'flash', sideRail, shot (a 12-gauge Saiga), rails (picatinny furniture), plain sights.
 */
export function ak(p, s) {
  const c = gun(p, s), L = c.L, furn = s.furn ?? M.wood, m = s.metal ?? M.dark, m2 = tint(m, 1.25), big = s.big ? 6 : 0;
  const e = L - (s.stockLen ?? 262), f = e - 232 - big * 2; // receiver, rear trunnion to front
  const g1 = f - 26, g0 = g1 - (s.guardLen ?? 140), fs = s.shot ? 40 : 62; // handguard, front sight
  bar(c, 'barrel', m, 0, s.brake === null ? 0 : 20, f, s.shot ? 12 : 8, { n: 12, open: s.brake === null ? (s.shot ? 9 : 4) : 0 });
  // Front sight block, gas block, gas tube, cleaning rod.
  if (s.brake === 'slant') side(c, 'muzzle brake', 20, m, [[0, -10, 2], [24, -10, 2], [24, 10, 2], [14, 10]], {});
  if (s.brake === '74') { bar(c, 'muzzle brake', m, 0, 0, 62, 12.5, { n: 12, open: 4.5 }); block(c, 'brake port', 26, M.hole, 9, -8, 22, 8, { bev: 1 }); bar(c, 'brake collar', m2, 0, 52, 62, 13.5, { n: 12 }); }
  if (s.brake === 'flash') muzzle(c, 'birdcage', 0, 40, 11, { m });
  if (s.brake === 'ak308') muzzle(c, 'brake', 0, 46, 12, { m });
  const fz = s.brake === '74' ? 84 : fs;
  side(c, 'front sight block', 16, m, [[fz - 14, -11, 3], [fz + 12, -11, 3], [fz + 12, 10], [fz + 5, 20], [fz + 5, 38, 3], [fz - 7, 38, 3], [fz - 7, 18], [fz - 14, 10]], { holes: [[[fz - 4, 24], [fz + 2, 24], [fz + 2, 34], [fz - 4, 34]]], marks: [] });
  block(c, 'front post', 3, m, fz - 2, 30, fz + 1, 42, { bev: 0 });
  const gb = g0 - 34;
  side(c, 'gas block', 17, m, [[gb - 16, -11, 2], [gb + 14, -11, 2], [gb + 14, 28, 3], [gb + 2, 28, 3], [gb - 16, 8]]);
  if (!s.shot) rod(c, 'cleaning rod', M.gray, [0, -14, fz + 6], [0, -14, g0 + 4], 2.6);
  bar(c, 'gas tube', m, 20, gb + 8, f - 8, 8.6, { n: 10 });
  // Handguards: the lower with its swells, the upper on the gas tube.
  if (s.rails) {
    side(c, 'lower handguard', 42, furn, [[g0, -24, 4], [g0, 6, 2], [g1, 8], [g1, -26, 3]], { marks: [cuts(g0 + 8, -6, g1 - 8, 2, 5, { m: .4, fill: .7 })] });
    flankRails(c, g0 + 8, g1 - 8, -8, 23, tint(furn, .85)); rail(c, g0 + 4, g1 - 4, -23, { m: tint(furn, .85), down: true });
    side(c, 'upper handguard', 36, furn, [[g0 + 4, 9], [g1, 9], [g1, 33, 3], [g0 + 4, 33, 4]]); rail(c, g0 + 6, g1 - 2, 32, { m: tint(furn, .85) });
  } else {
    loft(c, 'lower handguard', furn, [[g0, 6, -20, 34, .55], [g0 + 14, 8, -23, 42, .55], [(g0 + g1) / 2, 8, -30, 47, .6], [g1 - 18, 8, -27, 43, .55], [g1, 8, -24, 40, .5]], { marks: s.ribbed ? [grooves(g0 + 12, -22, g1 - 12, 0, 4, .66)] : [line([[g0 + 20, -4], [g1 - 14, -4]], .72, 3)] });
    loft(c, 'upper handguard', furn, [[g0 + 14, 27, 11, 28, .7], [g0 + 22, 32, 10, 33, .7], [g1 - 10, 33, 10, 34, .7], [g1 + 2, 30, 11, 30, .7]], { marks: [cuts(g0 + 34, 17, g1 - 22, 25, 4, { m: .3, fill: .6 })] });
  }
  bar(c, 'handguard cap', m, -8, g0 - 5, g0 + 3, 19, { n: 12 });
  // Rear sight block and leaf.
  side(c, 'rear sight block', 24, m, [[g1, -16], [f + 4, -16], [f + 4, 26], [f - 4, 32, 2], [g1, 28, 3]]);
  leaf(c, g1 + 2, f + 30, 31, 8, { m, w: 12 });
  // Receiver with its rivets and the selector lever; the ribbed dust cover.
  const b = -38 - big;
  side(c, 'receiver', 30, m, [[f, b, 2], [f, 12], [e - 6, 12], [e, 2, 3], [e, b + 6, 3], [e - 24, b, 3]], { marks: [
    pin(f + 10, -4, 2.6), pin(f + 10, -26, 2.6), pin(f + 22, -30, 2.4), pin(e - 14, -8, 2.6), pin(e - 14, -24, 2.6), pin(f + 140, -20, 2.6), pin(f + 164, -20, 2.6), rect(f + 34, b + 8, f + 88, b + 20, .84),
    onR(port(f + 38, 0, f + 106, 13), rect(f + 106, 8, f + 150, 12, .5)), onL(text(f + 50, -16, 8, s.title ?? '', 1.8), ...(s.sideRail === false ? [] : [rect(f + 104, -22, f + 156, -6, 1.3)]))] });
  side(c, 'selector', 3, m2, [[f + 92, -8, 2], [f + 170, -3, 3], [f + 176, -12, 4], [f + 166, -20, 3], [f + 150, -14], [f + 96, -17, 3]], { x: 16.4, bev: .6 });
  loft(c, 'dust cover', tint(m, 1.12), [[f + 2, 28, 10, 26, .7], [f + 8, 32, 11, 31, .7], [e - 16, 31, 11, 31, .7], [e - 5, 24, 11, 26, .7]], { marks: s.smooth ? [] : [cuts(f + 110, 12, e - 18, 30, 6, { m: .72, fill: .3 })] });
  rod(c, 'charging handle', M.bare, [12, 6, f + 90], [33, 6, f + 92], 4.6, { n: 8 });
  if (s.rails) rail(c, f + 6, e - 18, 31, { m });
  // Grip, guard, magazine.
  grip(c, 'ak', e - 44, b + 4, s.gripM ?? furn);
  const w0 = f + 30, md = s.shot ? 78 : s.magD ?? 62;
  guard(c, w0 + md + 14, e - 40, b + 2, { d: 34, w: 10, m, front: 4, rear: 6, t: 3, at: .7 });
  side(c, 'magazine catch', 8, m, [[w0 + md + 2, b + 4], [w0 + md + 12, b + 4], [w0 + md + 12, b - 16, 2], [w0 + md + 5, b - 16, 2]]);
  mag(c, w0, b + 12, { d: md, len: 205, curve: .72, lean: .02, straight: .12, w: s.shot ? 30 : 25, m: tint(M.dark, 1.15), ribs: 3, ...s.mag });
  if (s.scope) { scope(c, f + 10, f + 238, 40, { r: 13, bell: 1.4, x: -4 }); block(c, 'side mount', 8, m, f + 104, -10, f + 150, 46, { x: -19 }); }
  // Stock.
  if (s.stock === 'm4') { side(c, 'stock hinge', 30, m, [[e - 2, -20, 3], [e - 2, 12, 3], [e + 16, 14, 3], [e + 16, -16, 4]]); stock(c, 'hk', e + 8, furn); }
  else if (s.stock === 'thumbhole') {
    side(c, 'stock', 40, furn, [[e - 40, b + 3, 3], [e - 6, 6], [e + 40, -6, 12], [L - 20, -14, 4], [L - 20, -128, 5], [e + 96, -112, 16], [e + 42, -112, 10], [e + 4, -108, 8], [e - 12, -100, 8], [e - 24, -64, 10]], { holes: [[[e + 30, -34, 10], [e + 84, -36, 12], [e + 92, -86, 12], [e + 48, -92, 10], [e + 34, -66, 10]]], bev: 6 });
    side(c, 'butt pad', 41, M.rubber, [[L - 21, -13, 3], [L, -14, 5], [L, -130, 5], [L - 21, -129, 3]]);
    hold(c, e + 12, -66);
  } else if (s.stock === 'skeleton') {
    side(c, 'stock', 30, furn, [[e - 4, -24, 3], [e - 4, 6, 3], [e + 24, 6, 5], [L - 12, -4, 4], [L - 10, -122, 6], [L - 34, -124, 6], [e + 30, -34, 14]], { holes: [[[e + 44, -14, 5], [L - 36, -20, 5], [L - 34, -92, 6]]], marks: [line([[e + 10, -4], [L - 18, -12]], .6)] });
    block(c, 'butt pad', 31, M.rubber, L - 12, -123, L, -3);
  } else {
    loft(c, 'buttstock', furn, [[e - 8, 2, -30, 27, .5], [e + 18, 0, -34, 31, .6], [e + 90, -8, -58, 36, .6], [L - 60, -22, -128, 41, .6], [L - 5, -28, -146, 42, .6]], { marks: s.stock === 'poly' ? [grooves(e + 40, -40, e + 160, -18, 2, .7), rect(L - 70, -100, L - 20, -60, .88)] : [] });
    side(c, 'butt plate', 43, m, [[L - 6, -27, 3], [L, -28, 4], [L, -148, 4], [L - 6, -147, 3]]);
    sling(c, L - 80, -118, m);
  }
  finish(c);
}

// --- roller-locked HKs -----------------------------------------------------------------------------------

/**
 * The HK stamped-receiver family: G3 and the MP5s. The cocking tube over the barrel with its
 * handle, the hooded front sight, the ribbed receiver, the drum rear sight.
 * spec: size 'g3' | 'mp5', hand: 'slim' | 'wide' | 'k' | 'sd', stock: 'fixed' | 'folding' | 'cap', mag.
 */
export function hk(p, s) {
  const c = gun(p, s), L = c.L, g3 = s.size === 'g3', m = s.metal ?? M.black, d = M.dark, furn = s.furn ?? M.polyDark;
  const stockLen = { fixed: g3 ? 262 : 208, folding: 190, cap: 16, retract: 150 }[s.stock ?? 'fixed'];
  const e = L - stockLen, rl = g3 ? 252 : s.hand === 'k' ? 176 : 196, f = e - rl, t = g3 ? 2 : 0;
  const w0 = f + (g3 ? 26 : 10), md = g3 ? 78 : 36, h1 = f + 6;
  const hl = { slim: g3 ? 218 : 176, wide: 176, k: 96, sd: 176 }[s.hand], h0 = Math.max(h1 - hl, 34), tube = s.hand === 'sd' ? h0 - 6 : Math.max(22, h0 - (g3 ? 60 : 36));
  if (s.hand === 'sd') muzzle(c, 'can', 0, h0 + 10, 21, { m: d });
  else bar(c, 'barrel', d, 0, g3 ? 40 : s.hand === 'k' ? 0 : 8, h1, g3 ? 8 : 7.5, { n: 12, open: g3 ? 0 : 4.5 });
  if (g3) muzzle(c, 'birdcage', 0, 44, 11); else if (s.hand !== 'sd' && s.hand !== 'k') bar(c, 'muzzle lugs', d, 0, 6, 20, 9.4, { n: 6 });
  bar(c, 'cocking tube', m, 21, tube, f + 4, 9.5, { n: 12 });
  side(c, 'front sight block', 15, m, [[tube - 3, -10, 3], [tube + 16, -10, 3], [tube + 18, 30], [tube + 14, 38], [tube, 38], [tube - 3, 28]]);
  bar(c, 'front sight hood', m, 44, tube - 1, tube + 15, 9.6, { n: 12, open: 7 }); block(c, 'front post', 2.4, M.bare, tube + 6, 36, tube + 8, 45, { bev: 0 });
  rod(c, 'cocking handle', d, [-7, 25, tube + 32], [-34, 31, tube + 29], 5, { n: 8 });
  // Forend.
  if (s.hand === 'k') {
    loft(c, 'handguard', furn, [[h0 - 4, 12, -20, 32, .5], [h0 + 6, 14, -24, 40, .5], [h1, 14, -26, 42, .5]], { marks: [grooves(h0 + 8, -18, h1 - 10, 6, 4, .66)] });
    side(c, 'foregrip', 30, furn, [[h0 + 4, -20], [h0 + 42, -22], [h0 + 40, -44, 6], [h0 + 42, -84, 6], [h0 + 12, -84, 6], [h0 + 10, -50, 8]], { bev: 4, marks: [grooves(h0 + 10, -78, h0 + 42, -36, 6, .66)] });
    side(c, 'hand stop', 26, furn, [[h0 - 4, -16], [h0 + 6, -22], [h0 - 2, -44, 4], [h0 - 10, -42, 4]]);
  } else loft(c, 'handguard', s.handM ?? furn, s.hand === 'slim'
    ? [[h0, 9, -18, 34, .55], [h0 + 10, 11, -22, 40, .55], [h1 - 20, 13, -26, 44, .55], [h1, 13, -24, 42, .5]]
    : [[h0, 10, -20, 42, .6], [h0 + 12, 13, -28, 54, .62], [h1 - 60, 13, -32, 56, .62], [h1 - 14, 13, -26, 46, .6], [h1, 13, -24, 40, .5]], { marks: [grooves(h0 + 16, -20, h1 - 24, 4, 5, .68)] });
  // Receiver: a stamped shell with its long rib, the trigger housing clipped under it.
  side(c, 'receiver', g3 ? 33 : 30, m, [[f, -22 - t, 3], [f, 30, 4], [e - 4, 30, 5], [e, 22, 4], [e, -20 - t, 3], [w0 + md + 8, -22 - t], [w0 + md + 5, -46], [w0 - 3, -44], [w0 - 5, -22 - t]], { marks: [
    line([[f + 6, 12], [e - 8, 12]], .55, 2.4), line([[f + 6, 9.4], [e - 8, 9.4]], 1.35, 1), onR(port(w0 + 4, 14, w0 + (g3 ? 78 : 58), 27)), line([[w0 - 2, -26], [w0 + md + 5, -26]], .6), pin(e - 10, -12, 3.4), pin(e - 10, 12, 3), onL(text(w0 + md / 2, -36, 7, s.title ?? '', 1.8))], bev: 4.5 });
  side(c, 'trigger housing', g3 ? 29 : 27, furn, [[w0 + md + 12, -20], [e - 3, -20], [e - 4, -36, 5], [e - 20, -46, 4], [w0 + md + 14, -44, 4]], { marks: [pin(e - 58, -30, 6, 1.5), onL(rect(e - 60, -32, e - 40, -28, 1.7)), pin(e - 28, -26, 3)] });
  grip(c, 'hk', e - 62, -42, furn, { k: g3 ? 1 : .96 });
  guard(c, w0 + md + 16, e - 58, -43, { d: 30, w: 12, m: furn, front: 6, rear: 7, t: 3.6 });
  side(c, 'magazine catch', 9, d, [[w0 + md + 5, -40], [w0 + md + 12, -40], [w0 + md + 13, -62, 2], [w0 + md + 7, -62, 2]]);
  mag(c, w0, -44, g3 ? { d: 76, len: 118, w: 25, m: M.dark, ribs: 3, ...s.mag } : { d: 34, len: 168, curve: .34, straight: .35, w: 21, m: M.dark, ribs: 1, ...s.mag });
  // Rear sight drum.
  block(c, 'rear sight base', 20, m, e - 44, 28, e - 14, 36); bar(c, 'drum sight', d, 42, e - 38, e - 20, 11, { n: 10 });
  if (s.scope) scope(c, f - 10, f + 220, 34, {});
  // Stock.
  const kind = s.stock ?? 'fixed';
  if (kind === 'fixed') {
    loft(c, 'stock', s.stockM ?? furn, [[e - 1, 28, -24, 34, .5], [e + 12, 28, -32, 38, .55], [e + stockLen * .4, 28, -46, 40, .55], [L - 26, 27, -96, 42, .55], [L - 9, 25, -106, 42, .5]], { marks: [line([[e + 14, 8], [L - 30, 8]], .72, 2), pin(e + 34, -8, 3.4)] });
    side(c, 'butt pad', 43, M.rubber, [[L - 10, 26, 4], [L, 24, 5], [L, -104, 6], [L - 10, -107, 4]]);
  } else if (kind === 'cap') {
    side(c, 'end cap', 30, d, [[e - 1, -20, 3], [e - 1, 28, 4], [L, 26, 5], [L, -16, 5]]); sling(c, L - 8, -18);
  } else {
    if (kind === 'folding') { side(c, 'stock', 24, furn, [[e, -8, 4], [e, 22, 4], [L - 10, 22, 4], [L - 8, -96, 5], [L - 28, -96, 6], [L - 46, -22, 12]], { holes: [[[e + 20, 2, 3], [L - 40, 2, 3], [L - 30, -10, 4], [L - 30, 12, 4], [e + 20, 14, 3]]] }); side(c, 'butt pad', 34, M.rubber, [[L - 10, 24, 4], [L, 22, 4], [L, -96, 5], [L - 10, -98, 4]]); }
    else { for (const x of [-15, 15]) rod(c, 'stock rail', d, [x, 4, f + 90], [x, 4, L - 8], 4.6); side(c, 'end cap', 32, d, [[e - 1, -20, 3], [e - 1, 28, 4], [e + 16, 26, 5], [e + 16, -16, 5]]); side(c, 'butt pad', 40, M.polyDark, [[L - 14, 20, 4], [L, 18, 5], [L, -96, 6], [L - 10, -98, 5]]); }
  }
  finish(c);
}

// --- other military and piston rifles -------------------------------------------------------------------------

/** FN FAL: the long flat-sided receiver, the folding carry handle, the gas tube over the barrel. */
export function fal(p, s) {
  const c = gun(p, s), L = c.L, m = M.black, w = M.walnut, e = L - 280, f = e - 236;
  bar(c, 'barrel', M.dark, 0, 60, f, 8.5, { n: 12 }); muzzle(c, 'birdcage', 0, 66, 11);
  bar(c, 'gas tube', m, 20, 182, f + 4, 7.5, { n: 10 });
  side(c, 'gas block', 17, m, [[158, -10, 3], [186, -10, 3], [188, 30, 3], [176, 34], [172, 58, 2], [166, 58, 2], [162, 26]], {});
  const h0 = f - 246; loft(c, 'handguard', w, [[h0, 12, -22, 36, .5], [h0 + 14, 14, -25, 44, .55], [f - 60, 16, -28, 46, .55], [f, 14, -26, 40, .5]], { marks: [cuts(h0 + 30, 2, f - 70, 9, 5, { m: .32, fill: .7 })] });
  side(c, 'upper receiver', 28, m, [[f, -20], [f, 22, 3], [e - 14, 24, 5], [e, 14, 6], [e, -20]], { marks: [onR(port(f + 70, -2, f + 142, 16)), line([[f + 4, -14], [e - 6, -14]], .6), pin(f + 26, 0, 3.4), text(f + 44, 8, 7, 'FN', 1.7)], bev: 3 });
  side(c, 'lower receiver', 26, tint(m, .9), [[f + 114, -18], [e + 4, -18], [e + 8, -32, 6], [e - 20, -52, 5], [f + 120, -48, 3]], { marks: [pin(f + 150, -28, 3), pin(e - 24, -34, 4)] });
  side(c, 'magazine well', 30, m, [[f + 24, -18], [f + 116, -18], [f + 114, -46], [f + 28, -42]]);
  mag(c, f + 32, -40, { d: 76, len: 128, lean: -.06, w: 25, m: M.dark, ribs: 2 });
  grip(c, 'ak', e - 48, -48, M.polyDark); guard(c, f + 124, e - 44, -48, { d: 34, w: 11, m });
  side(c, 'carry handle', 13, w, [[f + 26, 46, 4], [f + 122, 46, 4], [f + 122, 58, 5], [f + 26, 58, 5]], { bev: 3 }); for (const [a, b] of [[f + 34, f + 40], [f + 40, f + 114]]) rod(c, 'handle strut', m, [0, 20, a], [0, 48, b], 2.6);
  leaf(c, e - 44, e - 8, 23, 13, { m });
  rod(c, 'charging handle', m, [-13, 10, f + 40], [-28, 10, f + 40], 6, { n: 8 });
  loft(c, 'buttstock', w, [[e - 2, 14, -28, 32, .5], [e + 24, 12, -34, 36, .6], [e + 110, 4, -56, 38, .6], [L - 14, -6, -126, 40, .6]]); side(c, 'butt pad', 41, M.rubber, [[L - 15, -5, 3], [L, -6, 5], [L, -128, 5], [L - 15, -127, 3]]);
  finish(c);
}

/**
 * The square-shouldered piston rifles: SCAR, Bren 2, SIG 556, MCX, the Hub and Rivtech rifles.
 * One long upper with a full rail, a polymer lower. spec: up / lo (materials), rl (upper length),
 * mag, md, stock, stockLen, fore: 'rails' | 'mlok' | 'smooth', big, sight, title, accent, muzzle, bolt side.
 */
export function piston(p, s) {
  const c = gun(p, s), L = c.L, up = s.up ?? M.black, lo = s.lo ?? M.poly, d = tint(up, .8), k = s.big ? 1.06 : 1;
  const e = L - (s.stockLen ?? 232), rl = s.rl ?? 330, u0 = e - rl, md = s.md ?? 62, w0 = e - 172 * k, w1 = w0 + md + 8, mz = s.muzzle === null ? 0 : s.can ? 180 : 44;
  bar(c, 'barrel', M.dark, 0, mz ? mz - 6 : 0, u0 + 10, 8.6, { n: 12, open: mz ? 0 : 4 });
  if (s.can) muzzle(c, 'can', 0, 186, 19); else if (mz) muzzle(c, s.muzzle ?? 'birdcage', 0, 46, 11.5);
  if (u0 > mz + 50) side(c, 'gas block', 18, M.dark, [[u0 - 34, -10, 3], [u0 + 2, -12], [u0 + 2, 24], [u0 - 20, 24, 4], [u0 - 34, 10, 4]], { marks: [pin(u0 - 18, 14, 3)] });
  const top = 32;
  side(c, 'upper receiver', 38 * k, up, [[u0, -20, 4], [u0 + 5, 24, 5], [u0 + 14, top], [e, top], [e, -14], [w0 - 6, -14], [w0 - 14, -20, 3]], { marks: [
    onR(port(w0 + 6, 4, w0 + 74, 20)), line([[u0 + 8, 24], [e - 4, 24]], .62, 1.4), rect(w0 - 60, 14, e - 40, 17, .4),
    ...(s.fore === 'mlok' ? [cuts(u0 + 20, -4, w0 - 20, 5, Math.max(2, Math.round((w0 - u0 - 40) / 42)), { m: .32, fill: .72 })] : s.fore === 'smooth' ? [cuts(u0 + 22, -10, w0 - 24, 14, 4, { m: .7, lean: 10, fill: .3 })] : [cuts(u0 + 18, 10, w0 - 40, 18, 4, { m: .35, fill: .6 })]),
    pin(w0 - 2, -6, 3), pin(e - 14, -6, 3), ...(s.accent ? [rect(u0 + 14, -14, e - 6, -10.5, s.accent)] : []), text(w0 - 50, 6, 9, s.title ?? '', s.accent ?? 1.7)], bev: 5 });
  if ((s.fore ?? 'rails') === 'rails') { flankRails(c, u0 + 10, w0 - 22, -4, 20, d); rail(c, u0 + 10, w0 - 20, -19, { m: d, down: true }); }
  rail(c, u0 + 10, e - 4, top - 1, { m: d });
  for (const x of s.ambi === false ? [1] : [-1, 1]) rod(c, 'charging handle', M.dark, [x * 17, 15.5, w0 - 30], [x * 33, 15.5, w0 - 30], 5.4, { n: 8 });
  side(c, 'lower receiver', 28 * k, lo, [[w0 - 12, -12], [e, -12], [e + 2, -26, 6], [e - 24, -44, 5], [w1 + 8, -44, 4], [w1 + 2, -70, 2], [w0 - 6, -66, 2], [w0 - 6, -38, 5]], { marks: [pin(e - 60, -26, 4, 1.4), pin(e - 14, -22, 3), line([[w0 - 4, -60], [w1 + 1, -64]], .65), line([[w0 + 4, -30], [w1, -30]], .75), onL(text((w0 + w1) / 2, -44, 8, s.cal ?? '', s.accent ?? 1.7))] });
  grip(c, 'ar', e - 62, -40, s.gripM ?? lo); guard(c, w1 + 4, e - 56, -41, { d: 31, w: 12, m: lo, front: 5, rear: 6 });
  mag(c, w0, -62, { d: md, len: 122, curve: s.big ? 0 : .3, straight: .35, w: 23 * k, m: M.dark, ...s.mag });
  const y = top + 7;
  if (s.sight === 'scope') scope(c, u0 + 60, u0 + 350, y, { r: 15, bell: 1.55 });
  else if (s.sight === 'holo') { holo(c, w0 + 24, y); flip(c, e - 28, y); } else if (s.sight === 'dot') { redDot(c, w0 + 20, y); flip(c, e - 28, y); } else if (s.sight !== null) flip(c, e - 36, y);
  if (s.sight !== 'scope' && s.sight !== null) flip(c, u0 + 26, y);
  if (s.foregrip) foregrip(c, u0 + 50, -26, lo);
  if (s.bipod) bipod(c, u0 + 30, -26, Math.min(200, u0 + 10));
  if (s.laser) block(c, 'laser module', 24, M.dark, u0 + 18, -44, u0 + 84, -24, { marks: [pin(u0 + 74, -34, 4), rect(u0 + 24, -40, u0 + 50, -30, .7)] });
  // Stocks: the SCAR's folding "boot", or the shared ones.
  if (s.stock === 'scar') {
    side(c, 'stock hinge', 34, lo, [[e - 1, -20, 3], [e - 1, 26, 3], [e + 22, 26, 3], [e + 22, -24, 4]], { marks: [pin(e + 10, 2, 4)] });
    side(c, 'stock', 38, lo, [[e + 20, -22, 4], [e + 20, 24, 3], [L - 44, 26, 4], [L - 36, 20], [L - 9, 18, 4], [L - 9, -106, 7], [L - 40, -110, 8], [L - 74, -64, 24], [e + 60, -32, 10]], { marks: [line([[e + 28, 8], [L - 50, 8]], .62, 2), rect(L - 96, -22, L - 44, 2, .8), line([[L - 38, 18], [L - 42, -106]], .6, 2)], bev: 4 });
    loft(c, 'cheek rest', tint(lo, 1.1), [[e + 46, 38, 24, 26], [e + 56, 41, 24, 32], [L - 56, 41, 24, 32], [L - 46, 38, 24, 26]]);
    side(c, 'butt pad', 39, M.rubber, [[L - 10, 18, 4], [L, 15, 5], [L, -100, 7], [L - 10, -107, 4]]);
  } else { if (s.stock !== 'wire') block(c, 'stock adapter', 30, d, e - 1, -18, e + 10, 22); stock(c, s.stock ?? 'm4', e + 6, s.stockM ?? lo); }
  finish(c);
}

/** HK's polymer guns: UMP, USC, SL8. A deep moulded receiver; `skeleton` the sporting stock. */
export function hkPoly(p, s) {
  const c = gun(p, s), L = c.L, m = s.m ?? M.poly, d = tint(m, .82), sl = s.kind === 'sl8';
  const e = L - (s.stockLen ?? 300), f = e - (sl ? 300 : 260), md = s.md ?? 42, w0 = f + (sl ? 118 : 84), w1 = w0 + md + 8;
  bar(c, 'barrel', M.dark, 0, 0, f + 6, sl ? 10 : 8.6, { n: 12, open: 5.4 });
  if (!sl) bar(c, 'muzzle collar', M.dark, 0, f - 16, f, 13, { n: 12 });
  side(c, 'receiver', 40, m, [[f, -20, 6], [f + 4, 30, 6], [e - 6, 34, 4], [e, 26, 4], [e, -24, 4], [e - 20, -40, 4], [w1 + 6, -40, 4], [w1 + 3, -66, 2], [w0 - 6, -62, 2], [w0 - 10, -30, 8], [f + 8, -28, 8]], { marks: [
    onR(port(w0 - 2, 2, w0 + 62, 20)), cuts(f + 14, -8, w0 - 24, 4, 3, { m: .35, fill: .66 }), line([[f + 8, 14], [e - 4, 16]], .65, 1.6), pin(e - 50, -20, 5, 1.4), pin(w1 + 16, -30, 3), pin(e - 12, 4, 3), text((w0 + e) / 2, 24, 7, s.title ?? '', 1.7), line([[w0 - 6, -54], [w1 + 2, -58]], .65)], bev: 5 });
  rod(c, 'charging handle', M.dark, [-17, 22, f + 56], [-32, 22, f + 54], 5.4, { n: 8 });
  rail(c, sl ? f - 6 : f + 60, e - 14, 32, { m: M.dark });
  if (sl) side(c, 'forend', 44, m, [[f - 156, -14, 6], [f - 150, 18, 8], [f + 8, 26, 4], [f + 8, -26, 4], [f - 140, -24, 8]], { marks: [cuts(f - 130, -4, f - 20, 10, 5, { m: .35, fill: .6 })], bev: 6 });
  else flankRails(c, f + 8, w0 - 24, -10, 21, d);
  mag(c, w0, -58, { d: md, len: 130, w: 24, m: M.dark, ribs: 1, witness: true, ...s.mag });
  flip(c, e - 34, 39); flip(c, sl ? f + 6 : f + 74, 39);
  if (s.stock === 'skeleton') {
    side(c, 'stock', 38, m, [[e - 64, -38, 3], [e - 2, -24], [e - 2, 24, 4], [e + 40, 20, 14], [e + 70, 30, 8], [L - 16, 30, 5], [L - 16, -100, 6], [e + 70, -106, 12], [e + 30, -116, 8], [e - 14, -118, 8], [e - 32, -100, 8], [e - 48, -60, 10]], { holes: [[[e + 14, -26, 8], [e + 34, -10, 10], [L - 52, -10, 10], [L - 52, -72, 10], [e + 58, -82, 12], [e + 26, -84, 10]]], bev: 5, marks: [checker([[e - 40, -50], [e - 6, -44], [e + 8, -94], [e - 20, -96]], 4)] });
    side(c, 'butt pad', 39, M.rubber, [[L - 17, 30, 4], [L, 27, 6], [L, -98, 6], [L - 17, -102, 4]]); hold(c, e - 16, -72);
  } else {
    grip(c, 'hk', e - 66, -38, m);
    if (s.stock === 'folded') { side(c, 'stock hinge', 34, d, [[e - 2, -20, 4], [e - 2, 24, 4], [L, 22, 4], [L, -16, 5]]); side(c, 'folded stock', 9, d, [[L - 4, 18, 4], [e - 190, 18, 5], [e - 200, -70, 6], [e - 180, -74, 6], [e - 158, -14, 10], [L - 4, -8, 4]], { x: 25, holes: [[[e - 20, 10, 3], [e - 150, 10, 3], [e - 160, -2, 3], [e - 20, -2, 3]]] }); }
  }
  guard(c, w1 + 6, e - 60, -39, { d: 32, w: 13, m, front: 6, rear: 6 });
  finish(c);
}

// --- bullpups -----------------------------------------------------------------------------------------------

/** The AUG: a green one-piece stock, the hand-size guard, the folding foregrip, the scope handle. */
export function aug(p, s) {
  const c = gun(p, s), L = c.L, g = s.m ?? M.od, d = tint(g, .84), r0 = L - 420;
  bar(c, 'barrel', M.dark, 0, 34, r0 + 20, 8.6, { n: 12 }); muzzle(c, 'birdcage', 0, 42, 11);
  bar(c, 'gas cylinder', M.black, 12, r0 - 66, r0 + 10, 9, { n: 10 }); block(c, 'barrel collar', 22, M.black, r0 - 62, -12, r0 - 28, 20);
  foregrip(c, r0 - 40, -12, d, 98);
  side(c, 'receiver', 30, M.black, [[r0 - 8, -14, 3], [r0 - 4, 26, 4], [r0 + 200, 30], [r0 + 200, 12], [r0 + 196, -14]], { marks: [line([[r0, 8], [r0 + 196, 10]], .6)] });
  side(c, 'stock', 48, g, [[r0 + 20, -18, 6], [r0 + 26, 10, 6], [r0 + 196, 16, 10], [r0 + 214, 30, 8], [L - 12, 30, 8], [L - 6, 14, 5], [L - 6, -104, 8], [L - 60, -108, 14], [L - 96, -76, 16], [L - 128, -56, 4], [r0 + 202, -52, 6], [r0 + 176, -50, 6], [r0 + 184, -118, 7], [r0 + 172, -132, 8], [r0 + 40, -122, 14], [r0 + 28, -100, 12], [r0 + 34, -40, 10]], {
    holes: [[[r0 + 56, -30, 8], [r0 + 134, -34, 8], [r0 + 142, -106, 10], [r0 + 58, -102, 12]]], bev: 8,
    marks: [onR(port(L - 172, -12, L - 104, 12)), line([[r0 + 200, -26], [L - 14, -26]], .74), pin(r0 + 150, -22, 5, .65), checker([[r0 + 152, -58], [r0 + 172, -58], [r0 + 178, -112], [r0 + 156, -112]], 4)] });
  trigger(c, r0 + 116, -28, 34, M.dark);
  side(c, 'butt pad', 47, M.rubber, [[L - 7, 14, 4], [L, 10, 4], [L, -100, 6], [L - 7, -104, 4]]);
  mag(c, L - 188, -46, { d: 56, len: 128, curve: .3, w: 24, m: { ...poly(0x7d8474) }, ribs: 1, witness: true });
  side(c, 'scope bracket', 18, M.black, [[r0 + 8, 24], [r0 + 176, 28], [r0 + 160, 52, 6], [r0 + 30, 50, 6]], { holes: [[[r0 + 44, 32, 4], [r0 + 146, 34, 4], [r0 + 142, 46, 4], [r0 + 48, 44, 4]]] });
  bar(c, 'scope tube', M.black, 64, r0 - 2, r0 + 190, 15, { n: 12, r1: 13 }); bar(c, 'scope objective', M.dark, 64, r0 - 10, r0 + 22, 18, { n: 12 }); bar(c, 'scope eyepiece', M.dark, 64, r0 + 176, r0 + 200, 16, { n: 12 });
  bar(c, 'scope front lens', M.lens, 64, r0 - 10.6, r0 - 9, 14.6, { n: 12 }); bar(c, 'scope rear lens', M.lens, 64, r0 + 199, r0 + 200.6, 12.6, { n: 12 });
  rod(c, 'charging handle', M.black, [-14, 6, r0 + 32], [-32, 8, r0 + 30], 5, { n: 8 });
  hold(c, r0 + 160, -82); finish(c);
}

/** P90 and PS90: the shell with its thumbhole, the clear magazine flat along the top, the ring sight. */
export function p90(p, s) {
  const c = gun(p, s), L = c.L, m = s.m ?? M.poly, a = L - 480, d = tint(m, .82);
  bar(c, 'barrel', M.dark, 2, 0, a + 30, 8, { n: 12, open: 3.4 }); muzzle(c, 'birdcage', 0, 36, 11.5, { y: 2 });
  side(c, 'body', 50, m, [[a + 4, -10, 8], [a + 14, 24, 10], [a + 60, 34, 5], [L - 8, 34, 6], [L - 2, 10, 5], [L - 2, -90, 8], [L - 40, -98, 12], [L - 110, -80, 20], [a + 262, -88, 8], [a + 250, -112, 10], [a + 214, -118, 10], [a + 196, -100, 10], [a + 172, -76, 14], [a + 150, -90, 8], [a + 134, -112, 10], [a + 78, -106, 14], [a + 52, -78, 14], [a + 46, -38, 14]], {
    holes: [[[a + 84, -40, 10], [a + 132, -40, 10], [a + 124, -76, 10], [a + 90, -80, 10]], [[a + 262, -26, 14], [a + 306, -24, 14], [a + 304, -60, 14], [a + 254, -66, 14]]], bev: 9,
    marks: [line([[a + 40, 10], [L - 10, 10]], .68, 1.6), line([[L - 90, 32], [L - 90, -80]], .72, 1.4), pin(L - 60, -40, 4), onL(text(a + 380, -10, 9, 'FN P90', 1.6)), checker([[a + 206, -60], [a + 240, -58], [a + 238, -100], [a + 212, -102]], 4)] });
  trigger(c, a + 150, -34, 30, M.dark);
  side(c, 'magazine', 40, { ...poly(0x77796d) }, [[a + 70, 32, 3], [a + 74, 50, 5], [a + 348, 50, 4], [a + 352, 32]], { marks: [cuts(a + 84, 36, a + 340, 46, 26, { m: 0xa98448, fill: .55 })] });
  block(c, 'magazine lip', 42, d, a + 336, 32, a + 356, 52);
  side(c, 'sight base', 30, M.dark, [[a + 88, 48], [a + 236, 48], [a + 226, 62, 4], [a + 100, 62, 6]]);
  bar(c, 'ring sight', M.dark, 78, a + 150, a + 204, 18, { n: 14 }); for (const [q, w] of [[a + 149.4, a + 151], [a + 203, a + 204.6]]) bar(c, 'ring sight lens', M.lens, 78, q, w, 14.6, { n: 14 });
  for (const x of [-27, 27]) block(c, 'charging handle', 6, M.dark, a + 62, 14, a + 84, 26, { x });
  side(c, 'butt pad', 44, M.rubber, [[L - 3, 8, 3], [L, 6, 2], [L, -86, 4], [L - 3, -88, 3]]);
  hold(c, a + 226, -72); finish(c);
}

/**
 * Bullpups with a pistol grip ahead of the action: Tavor, RDB, RFB, MDRX, Rivtech RM11B, Saiga-type
 * GFY-1. spec: m, up (upper/rail material), md, mag, magZ (from the butt), fore, sight, title, can,
 * drop (belly shape), gripGuard (a hand-size guard, as on the Tavor).
 */
export function bullpup(p, s) {
  const c = gun(p, s), L = c.L, m = s.m ?? M.poly, d = tint(m, .8), md = s.md ?? 62, w0 = L - (s.magZ ?? 210), w1 = w0 + md + 6, gz = w0 - (s.gripGap ?? 118), f0 = gz - (s.foreLen ?? 170), mz = s.muzzle === null ? 0 : 42;
  bar(c, 'barrel', M.dark, 0, mz ? 34 : 0, f0 + 14, s.br ?? 8.8, { n: 12, open: mz ? 0 : 6 });
  if (s.can) muzzle(c, 'can', 0, Math.max(40, f0 + 6), 18); else if (mz) muzzle(c, s.muzzle ?? 'birdcage', 0, 42, 11.5);
  const top = 32;
  side(c, 'body', 48, m, [[gz - 26, -18, 5], [gz - 22, 26, 6], [L - 90, top, 5], [L - 8, top - 2, 10], [L - 6, -96, 8], [L - 46, -104, 10], [w1 + 26, -62, 14], [w1 + 6, -58, 3], [w0 - 6, -56, 3], [w0 - 26, -36, 10], [gz + 44, -34, 4]], { marks: [
    onR(port(w0 + 2, 0, w0 + 70, 18)), line([[gz - 18, 12], [L - 12, 14]], .66, 1.6), line([[w1 + 24, 28], [w1 + 14, -56]], .72, 1.4), pin(L - 34, -50, 4), pin(w0 - 20, -10, 3.4), pin(gz + 60, -14, 5, 1.35), text((gz + w0) / 2 + 26, 0, 9, s.title ?? '', s.accent ?? 1.7), ...(s.accent ? [rect(gz - 10, -28, w0 - 30, -24.5, s.accent)] : [])], bev: 7 });
  side(c, 'forend', 46, s.fm ?? d, [[f0, -14, 6], [f0 + 6, 24, 6], [gz - 20, 26], [gz - 20, -28, 4], [f0 + 16, -26, 8]], { marks: [cuts(f0 + 18, -8, gz - 34, 8, 4, { m: .4, fill: .66, lean: s.fore === 'lean' ? 8 : 0 })], bev: 7 });
  rail(c, f0 + 8, L - 96, top - 2, { m: M.dark });
  grip(c, 'hk', gz - 8, -30, d);
  if (s.gripGuard) side(c, 'hand guard', 26, m, [[gz - 74, -20, 6], [gz - 58, -20], [gz - 60, -92, 14], [gz + 6, -118, 6], [gz + 46, -122, 5], [gz + 42, -134, 5], [gz - 8, -130, 8], [gz - 76, -104, 18]], { bev: 4 }), trigger(c, gz - 24, -26, 28);
  else guard(c, gz - 66, gz + 2, -29, { d: 34, w: 13, m: d, front: 12, rear: 6 });
  mag(c, w0, -52, { d: md, len: 130, curve: .3, straight: .35, w: 24, m: M.dark, ...s.mag });
  rod(c, 'charging handle', M.dark, [-20, 18, f0 + 60], [-36, 18, f0 + 58], 5.4, { n: 8 });
  if (s.sight === 'scope') scope(c, gz - 60, gz + 180, top + 5, { r: 16, bell: 1.5 });
  else if (s.sight === 'digital') { side(c, 'digital scope', 44, M.dark, [[gz - 62, top + 5], [gz + 96, top + 5], [gz + 96, top + 48, 6], [gz + 30, top + 60, 8], [gz - 62, top + 54, 6]], { marks: [rect(gz - 40, top + 20, gz + 20, top + 40, .75), text(gz - 10, top + 30, 9, 'RM', s.accent ?? 1.8), pin(gz + 60, top + 28, 5)] }); bar(c, 'scope front lens', M.lens, top + 30, gz - 64, gz - 60, 17, { n: 12 }); block(c, 'scope screen', 30, flat(0x4fb2d8), gz + 95, top + 16, gz + 97, top + 40, { bev: 0 }); }
  else if (s.sight === 'dot') { redDot(c, gz + 20, top + 5); } else { flip(c, f0 + 24, top + 5); flip(c, gz + 90, top + 5); }
  side(c, 'butt pad', 47, M.rubber, [[L - 9, top - 6, 4], [L, top - 10, 5], [L, -92, 7], [L - 9, -96, 4]], { marks: [grooves(L - 9, -86, L, 18, 9, 1.5)] });
  finish(c);
}

// --- precision rifles in a chassis --------------------------------------------------------------------------

/** A bolt action in an aluminium chassis: M2010, MRAD, AXMC, Ruger Precision, AI. */
export function chassis(p, s) {
  const c = gun(p, s), L = c.L, m = s.m ?? M.poly, d = tint(m, .82), e = L - 282, f = e - 232, md = s.md ?? 84, w0 = f + 66, h0 = f - (s.foreLen ?? 250), b = 86;
  bar(c, 'barrel', s.barrelM ?? M.dark, 0, b - 8, f, s.br ?? 10, { n: 12, r1: 14 });
  if (s.can) muzzle(c, 'can', 0, 190, 21); else muzzle(c, s.muzzle ?? 'bigbrake', 0, b, 14);
  if (s.fluted) for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; rod(c, 'barrel flute', M.hole, [Math.cos(a) * 9.6, Math.sin(a) * 9.6, b + 40], [Math.cos(a) * 11, Math.sin(a) * 11, h0 - 20], 1.6, { n: 4 }); }
  if (s.tube) loft(c, 'forend', m, [[h0, 24, -26, 50, .7], [f + 6, 26, -30, 52, .6]], { marks: [cuts(h0 + 16, -8, f - 14, 10, 7, { m: .35, fill: .62 })] });
  else side(c, 'forend', 46, m, [[h0, -20, 6], [h0 + 4, 14, 4], [f + 6, 18], [f + 6, -30], [h0 + 14, -28, 6]], { marks: [cuts(h0 + 14, -12, f - 14, 0, 6, { m: .36, fill: .66 })], bev: 7 });
  side(c, 'receiver', 36, s.recM ?? M.black, [[f - 2, -14], [f - 2, 24, 4], [e - 26, 26, 4], [e - 6, 18, 8], [e - 6, -14]], { marks: [onR(port(f + 64, -2, f + 150, 18)), pin(f + 22, 6, 3), line([[f + 4, -6], [e - 12, -6]], .6), onL(text(f + 100, 8, 10, s.title ?? '', 1.7))], bev: 5 });
  rail(c, s.tube ? h0 + 10 : f + 2, e - 30, 24, { m: M.dark });
  side(c, 'chassis', 34, m, [[f, -12], [e + 2, -12], [e + 4, -30, 6], [e - 22, -46, 5], [w0 + md + 10, -46, 4], [w0 + md + 8, -62, 2], [w0 - 8, -58, 2], [w0 - 12, -36, 6], [f, -32]], { marks: [pin(f + 20, -22, 4), pin(e - 14, -24, 4), line([[w0 - 4, -52], [w0 + md + 6, -55]], .65)] });
  bar(c, 'bolt shroud', M.dark, 4, e - 8, e + 22, 12, { n: 10, r1: 9 });
  boltHandle(c, e - 32, 2, { x: 17, out: 40, down: 32, knob: 10, m: M.gray });
  mag(c, w0, -50, { d: md, len: s.magLen ?? 58, w: 27, m: M.dark, ribs: 2 });
  grip(c, 'ar', e - 58, -42, s.gripM ?? d); guard(c, w0 + md + 12, e - 54, -43, { d: 30, w: 12, m, front: 6, rear: 6 });
  if (s.scope) scope(c, f - 30, f + 290, 31, { r: 17, bell: 1.7 });
  if (s.bipod) bipod(c, h0 + 26, -27, Math.min(230, h0 + 10));
  stock(c, 'precision', e, m);
  finish(c);
}

/** M14 EBR: the old action in a railed alloy chassis with a telescoping stock. */
export function ebr(p, s) {
  const c = gun(p, s), L = c.L, m = M.gray, e = L - 196, f = e - 262;
  bar(c, 'barrel', M.dark, 0, 60, f + 10, 8.6, { n: 12 }); muzzle(c, 'birdcage', 0, 84, 11.5); winged(c, 98, 8, 22);
  bar(c, 'gas cylinder', M.dark, -14, f - 184, f - 100, 9.5, { n: 10 });
  handguard(c, 'quad', f - 196 + 60, f + 20, m);
  side(c, 'receiver', 34, M.black, [[f, -4], [f, 24, 4], [e - 40, 26, 4], [e - 8, 10, 10], [e - 8, -4]], { marks: [onR(port(f + 60, 6, f + 150, 22))] }); rail(c, f + 14, f + 120, 24);
  rod(c, 'operating handle', M.bare, [14, 8, f + 84], [34, 12, f + 78], 6, { n: 8 });
  side(c, 'chassis', 38, m, [[f - 30, -28, 4], [f - 30, -2], [e, -2], [e + 4, -20, 6], [e - 26, -46, 6], [f + 150, -44, 4], [f + 146, -56], [f + 48, -52], [f + 40, -30, 5]], { marks: [cuts(f - 16, -20, f + 34, -10, 2, { m: .4, fill: .6 }), pin(f + 170, -20, 4), pin(e - 20, -20, 4), line([[f + 40, -12], [e - 6, -12]], .62)] });
  mag(c, f + 56, -48, { d: 82, len: 118, w: 26, m: M.dark, ribs: 2 }); grip(c, 'ar', e - 62, -42, M.poly); guard(c, f + 152, e - 56, -43, { d: 30, w: 12, m });
  leaf(c, e - 54, e - 20, 26, 14); stock(c, 'm4', e, M.poly); finish(c);
}

/**
 * The .50s: AS50, M107A1, TAC-50. spec: kind 'as50' | 'm107' | 'tac50'.
 */
export function fifty(p, s) {
  const c = gun(p, s), L = c.L, k = s.kind, fde = M.fde, up = k === 'm107' ? steel(0x9a8462) : k === 'as50' ? M.gray : M.black, e = L - (k === 'm107' ? 150 : 300), f = e - 330, h0 = f - (k === 'm107' ? 250 : 210);
  bar(c, 'barrel', M.dark, 0, 80, f, 14, { n: 12, r1: 17 });
  side(c, 'muzzle brake', 50, M.dark, k === 'm107' ? [[0, -14, 4], [8, -24, 3], [34, -14, 4], [42, -26, 3], [78, -16, 4], [96, -14, 3], [96, 14, 3], [78, 16, 4], [42, 26, 3], [34, 14, 4], [8, 24, 3], [0, 14, 4]] : [[0, -20, 5], [80, -20, 5], [96, -14], [96, 14], [80, 20, 5], [0, 20, 5]], { marks: [cuts(10, -9, 78, 9, k === 'm107' ? 2 : 4, { m: 0x101112, fill: .45 })] });
  if (k === 'tac50') {
    const m = M.fde;
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; rod(c, 'barrel flute', M.hole, [Math.cos(a) * 14, Math.sin(a) * 14, 150], [Math.cos(a) * 16, Math.sin(a) * 16, f - 200], 1.8, { n: 4 }); }
    side(c, 'stock', 56, m, [[h0 + 60, -12, 8], [h0 + 66, 6, 4], [f, 8], [e - 10, 8], [e + 24, -2, 14], [e + 60, 12, 20], [L - 24, 10, 5], [L - 24, -132, 6], [L - 90, -118, 20], [e + 70, -72, 20], [e + 38, -120, 10], [e + 6, -122, 10], [e - 14, -96, 10], [e - 34, -48, 12], [f + 230, -44, 4], [f + 90, -46, 4], [f, -40], [h0 + 80, -34, 14]], { bev: 9, marks: [checker([[e - 18, -40], [e + 14, -36], [e + 28, -92], [e - 2, -96]], 4), pin(f + 60, -20, 4), pin(e - 30, -20, 4)] }); hold(c, e + 6, -68);
    loft(c, 'receiver', M.black, [[f - 4, 26, 0, 46, .7], [e - 20, 26, 0, 46, .7], [e + 4, 20, 2, 36, .7]], { marks: [onR(port(f + 110, 6, f + 230, 22))] }); mag(c, f + 98, -40, { d: 120, len: 62, w: 34, m: M.dark });
    boltHandle(c, e - 34, 8, { x: 22, out: 46, down: 40, knob: 12 }); guard(c, f + 226, e - 24, -44, { d: 34, w: 13, m: M.dark }); side(c, 'butt pad', 57, M.rubber, [[L - 25, 11, 4], [L, 8, 6], [L, -130, 6], [L - 25, -133, 4]]);
    rail(c, f + 10, e - 20, 24); scope(c, f - 30, f + 330, 31, { r: 17, bell: 1.7 }); bipod(c, h0 + 90, -34, 240);
  } else {
    side(c, 'receiver', 56, up, [[h0, -20, 8], [h0, 26, 8], [e - 10, 30, 6], [e, 18, 6], [e, -34, 4], [f + 210, -44], [f + 60, -40], [f, -34, 10]], { bev: 8, marks: [cuts(h0 + 16, -4, f - 10, 12, k === 'm107' ? 6 : 5, { m: .3, fill: .55 }), onR(port(f + 84, -4, f + 214, 18)), line([[f, -14], [e - 6, -14]], .62, 1.6), pin(f + 30, -26, 5), pin(e - 30, -18, 5), text(f + 250, 8, 13, k === 'm107' ? 'M107A1' : 'AS50', 1.6)] });
    rail(c, h0 + 60, e - 40, 29); rod(c, 'charging handle', M.dark, [24, 6, f + 130], [48, 8, f + 128], 7, { n: 8 });
    mag(c, f + 78, -40, { d: 126, len: 92, w: 36, m: M.dark, ribs: 2 }); grip(c, 'mg', e - 70, -36, M.poly); guard(c, f + 208, e - 64, -38, { d: 34, w: 13, m: M.dark });
    scope(c, f - 10, f + 330, 36, { r: 17, bell: 1.7 }); bipod(c, h0 + 26, -20, 270, { spread: 22 });
    if (k === 'm107') { side(c, 'stock', 40, up, [[e - 2, -30, 4], [e - 2, 24, 4], [L - 20, 24, 4], [L - 20, -34, 4]], { marks: [line([[e + 4, 0], [L - 24, 0]], .6)] }); side(c, 'butt pad', 52, M.rubber, [[L - 24, 34, 6], [L, 32, 6], [L, -96, 6], [L - 24, -98, 6]], { marks: [grooves(L - 24, -90, L, 28, 10, 1.5)] }); side(c, 'monopod', 14, M.dark, [[L - 60, -32], [L - 36, -32], [L - 40, -100, 4], [L - 56, -100, 4]]); }
    else stock(c, 'precision', e, M.poly);
  }
  finish(c);
}

// --- the list -------------------------------------------------------------------------------------------------

const lower = (n, what) => `Drawn at ${n} mm, ${what}: the official figure is the lower receiver alone.`;
const pmag = { m: M.polyDark, ribs: 2 }, fdeMag = { m: M.fdeDark, ribs: 2 };
export const RIFLES = {
  modular_ar15: [ar, { L: 890, hand: 'm4', hz: 178, fsb: true, sight: 'carry', title: 'AR-15', note: lower(890, 'a complete 16-inch AR-15') }],
  modular_m16_auto_rifle: [ar, { L: 1000, hand: 'a2', hz: 308, fsb: true, sight: 'carry', stock: 'a2', stockLen: 262, title: 'M16', note: lower(1000, 'a complete M16') }],
  modular_m16a4: [ar, { L: 1000, hand: 'quad', hz: 308, fsb: true, sight: 'dot', stock: 'a2', stockLen: 262, title: 'M16A4', note: lower(1000, 'a complete M16A4 (flat top, rail handguard)') }],
  modular_m4_carbine: [ar, { L: 840, hand: 'm4', hz: 178, fsb: true, sight: 'dot', title: 'M4', note: lower(840, 'a complete M4 with its stock half extended') }],
  modular_m27_assault_rifle: [ar, { L: 940, hand: 'quad', hz: 270, sight: 'holo', stock: 'hk', stockLen: 230, furn: M.fde, handM: M.black, mag: fdeMag, foregrip: true, title: 'M27', note: lower(940, 'a complete HK416 A5') }],
  modular_ar_pistol: [ar, { L: 650, hand: 'mlok', hz: 200, sight: 'irons', stock: 'brace', stockLen: 200, mag: pmag, title: 'AR', note: lower(650, 'a complete AR pistol with its padded brace') }],
  mp_15: [ar, { hand: 'm4', hz: 178, fsb: true, sight: 'irons', mag: pmag, title: 'M&P15' }], mp_15_22: [ar, { hand: 'quad', hz: 270, sight: 'irons', rec: M.polyDark, mag: { ...pmag, len: 140, curve: 0, d: 50 }, title: '.22LR', plain: true }],
  ar10: [ar, { big: true, hand: 'a2', hz: 300, fsb: true, sight: 'carry', stock: 'a2', stockLen: 262, title: 'AR-10' }], mk47: [ar, { hand: 'mlok', hz: 320, sight: 'irons', stock: 'moe', muzzle: 'brake', mag: { ...pmag, len: 180, curve: .6, straight: .15 }, title: 'MK47' }],
  hk417_13: [ar, { big: true, hand: 'quad', hz: 250, sight: 'irons', stock: 'hk', stockLen: 236, title: 'HK417', mag: pmag }], m110a1: [ar, { big: true, hand: 'mlok', hz: 180, sight: 'scope', stock: 'hk', stockLen: 236, can: true, canM: M.black, bipod: true, furn: M.fde, rec: steel(0x8d7752), handM: steel(0x8d7752), title: 'M110A1', mag: fdeMag }],
  ar12_shotgun: [ar, { big: true, hand: 'mlok', hz: 260, sight: 'irons', stock: 'moe', magD: 80, br: 12, muzzle: 'brake', mag: { m: M.polyDark, len: 170, curve: .5, straight: .1, w: 30 }, title: '12GA' }],
  colt_ro635: [ar, { hand: 'm4', hz: 150, fsb: true, sight: 'carry', stockLen: 196, magD: 40, mag: { d: 36, len: 170, w: 21, ribs: 1 }, title: '9mm' }],
  m14ebr: [ebr, {}],
  ak47: [ak, { brake: 'slant', furn: M.wood, title: 'AKM' }], aksemi: [ak, { brake: null, furn: M.laminate, smooth: true, title: 'AK' }], ak74_semi: [ak, { brake: '74', furn: poly(0x4c2a26), stock: 'poly', ribbed: true, magD: 56, mag: { len: 195, curve: .5, m: poly(0x6e3526) }, title: '5.45' }],
  ak556: [ak, { brake: '74', furn: M.walnut, stock: 'wood', magD: 58, mag: { len: 180, curve: .28, straight: .4, m: M.polyDark }, title: 'ZPAP' }], ak308: [ak, { big: true, brake: 'ak308', furn: M.walnut, magD: 74, mag: { len: 130, curve: .1, m: M.polyDark }, title: '.308' }],
  kord: [ak, { brake: '74', furn: M.polyDark, stock: 'm4', stockLen: 262, rails: true, magD: 56, mag: { len: 195, curve: .5, m: M.polyDark }, title: '6P67' }], psl: [ak, { brake: 'flash', furn: M.laminate, stock: 'thumbhole', guardLen: 220, scope: true, magD: 76, mag: { len: 92, curve: .08, m: M.dark, ribs: 3 }, stockLen: 300, title: 'PSL' }],
  saiga_12: [ak, { shot: true, brake: null, furn: M.polyDark, stock: 'skeleton', guardLen: 170, big: true, mag: { len: 180, curve: .42, m: M.polyDark, ribs: 2 }, title: 'SAIGA-12' }],
  hk_g3: [hk, { size: 'g3', hand: 'slim', title: 'G3', furn: M.polyDark, handM: M.od, stockM: M.od }],
  hk_mp5: [hk, { size: 'mp5', hand: 'wide', title: 'MP5A2' }], hk_mp5sd: [hk, { size: 'mp5', hand: 'sd', stock: 'retract', title: 'MP5SD' }],
  hk_mp5k: [hk, { L: 377, size: 'mp5', hand: 'k', stock: 'cap', title: 'MP5K' }], hk_mp5_semi_pistol: [hk, { L: 377, size: 'mp5', hand: 'k', stock: 'cap', title: 'SP5K', metal: M.dark }],
  fn_fal_semi: [fal, {}],
  scar_l: [piston, { up: steel(0xa08a62), lo: M.fde, stock: 'scar', title: 'SCAR-L' }], scar_16s: [piston, { up: M.black, lo: M.poly, stock: 'scar', title: '16S' }], scar_h: [piston, { up: steel(0xa08a62), lo: M.fde, stock: 'scar', big: true, md: 76, title: 'SCAR-H', rl: 350 }], scar_17s: [piston, { up: M.black, lo: M.poly, stock: 'scar', big: true, md: 76, title: '17S', rl: 350 }],
  scar_h_mk20: [piston, { up: steel(0xa08a62), lo: M.fde, stock: 'precision', stockLen: 270, big: true, md: 76, title: 'MK 20', rl: 420, sight: 'scope', bipod: true, muzzle: 'brake' }],
  bren2_556: [piston, { up: M.dark, lo: M.polyDark, stock: 'm4', title: 'BREN 2', fore: 'mlok', muzzle: 'brake' }], sig_assault_rifle: [piston, { up: M.gray, lo: M.poly, stock: 'moe', title: 'SIG 556', fore: 'smooth', rl: 370 }], sig_mcx_rattler_sbr: [piston, { up: M.black, lo: M.dark, stock: 'wire', stockLen: 265, title: 'MCX', fore: 'mlok', rl: 400 }],
  rm51_assault_rifle: [piston, { up: steel(0x3a4350), lo: poly(0x23272e), stock: 'hk', stockLen: 240, title: 'RM51', fore: 'smooth', rl: 420, accent: 0x3aa0d0, md: 68, mag: { curve: 0, len: 112 }, sight: 'dot' }],
  rm2000_smg: [piston, { up: steel(0x3a4350), lo: poly(0x23272e), stock: 'm4', stockLen: 196, title: 'RM2000', fore: 'smooth', rl: 300, accent: 0x3aa0d0, md: 38, mag: { curve: 0, len: 150, d: 36, ribs: 1 }, sight: 'dot' }],
  robofac_gun: [piston, { L: 820, up: M.black, lo: poly(0x2d5c9e), stock: 'hk', stockLen: 240, title: 'MULTI CALIBER', fore: 'mlok', rl: 360, accent: 0x5a9ae0, sight: 'holo', laser: true, note: 'Drawn at 820 mm with its handguard and stock (default mods): the official 500 mm is the bare platform.' }],
  xedra_gun: [piston, { L: 820, up: M.black, lo: poly(0x6e4c30), stock: 'hk', stockLen: 240, title: 'XE', fore: 'mlok', rl: 360, accent: 0xc89a5a, sight: 'holo', laser: true, note: 'Drawn at 820 mm with its handguard and stock (default mods): the official 500 mm is the bare platform.' }],
  hk_usc45: [hkPoly, { stock: 'skeleton', md: 40, mag: { len: 108 }, title: 'USC .45', m: M.polyLight }], sl8: [hkPoly, { kind: 'sl8', stock: 'skeleton', md: 62, mag: { len: 70, w: 24 }, title: 'SL8', m: M.polyLight }], modular_ump: [hkPoly, { stock: 'folded', stockLen: 20, md: 40, mag: { len: 160, curve: .06 }, title: 'UMP45' }],
  steyr_aug: [aug, {}], fn_p90: [p90, {}], fn_ps90: [p90, { m: M.od }],
  iwi_tavor_x95_300blk: [bullpup, { title: 'X95', gripGuard: true, mag: { m: M.polyDark }, foreLen: 150 }], rdb_223: [bullpup, { title: 'RDB', foreLen: 190, magZ: 230, gripGap: 110, m: M.polyDark }], rfb_308: [bullpup, { title: 'RFB', md: 76, foreLen: 190, magZ: 230, mag: { curve: 0, len: 104 }, m: M.polyLight }],
  mdrx: [bullpup, { L: 680, title: 'MDRX', m: M.fde, foreLen: 180, mag: { m: M.polyDark }, muzzle: 'brake', note: 'Drawn at 680 mm, the MDRX with its 16-inch barrel: the official 402 mm is shorter than the bullpup itself.' }],
  rm11b_sniper_rifle: [bullpup, { title: 'RM11B', m: poly(0x2b3038), accent: 0x3aa0d0, md: 44, mag: { d: 40, len: 130, curve: 0, ribs: 1 }, can: true, sight: 'digital', fore: 'lean' }],
  gfy_1: [bullpup, { title: '12GA', md: 80, br: 12.5, muzzle: null, mag: { d: 78, len: 150, curve: .35, straight: .1, w: 30 }, foreLen: 160, magZ: 240 }],
  m2010: [chassis, { m: M.fde, scope: true, bipod: true, can: true, tube: true, title: 'M2010' }], tac338: [chassis, { m: M.od, scope: true, bipod: true, md: 92, title: '.338 LM' }], mrad_smr: [chassis, { m: poly(0x9a8462), recM: steel(0x8d7752), md: 92, tube: true, title: 'MRAD' }], ruger_pr: [chassis, { m: M.poly, md: 78, tube: true, magLen: 76, muzzle: 'brake', title: 'RPR' }],
  axmc: [chassis, { L: 1200, m: M.od, md: 92, title: 'AXMC', fluted: true, note: 'Drawn at 1200 mm, the AXMC with its folding stock open: the official 564 mm is shorter than its 27-inch barrel.' }],
  as50: [fifty, { kind: 'as50' }], m107a1: [fifty, { kind: 'm107' }], tac50: [fifty, { kind: 'tac50' }],
};
