// Rifles in wooden (or moulded) one-piece stocks, drawn in millimetres (gun-draw.js): bolt
// actions, service rifles, lever and pump actions, rimfires, air guns, muzzle-loaders, pipe rifles.
import {
  M, bar, block, checker, cuts, disc, finish, flat, grooves, gun, hold, line, loft, onL, onR, patch, pin, poly, port, rect, rod, shade, side, steel, text,
} from './gun-draw.js';
import { bipod, boltHandle, butt, guard, leaf, mag, muzzle, post, rail, scope, sling, trigger, winged } from './gun-parts.js';
import { flintlock } from './gun-revolvers.js';

const tint = (m, k) => ({ ...m, hex: shade(m.hex, k) });

/** The forend and belly of a one-piece stock from its tip z0 to the wrist at e. */
function forend(c, z0, f, e, m, { w = 42, top = -2, tip = 20, belly = -36, round = true, marks = [], cap } = {}) {
  loft(c, 'forend', m, [[z0, top - 1, top - tip + 3, w * .68, .6], [z0 + (round ? 14 : 3), top, top - tip, w * .78, .62], [f - 40, top, belly + 6, w * .94, .62], [f, top + 1, belly, w, .6], [e - 60, top + 1, belly - 2, w, .6], [e + 1, top + 6, -34, w * .84, .62]], { marks });
  if (cap) block(c, 'forend cap', w * .72, cap, z0 - 6, top - tip + 2, z0 + 14, top - 1, { bev: 5 });
}

/**
 * A bolt-action rifle. spec: m (stock), metal, bm (bolt), al (action length), fore (forend length),
 * mil (a full-length military stock, its tip this far from the muzzle), bands ([z from the tip]),
 * box / mosin (magazine), straight (bolt handle), style (butt), sights: 'irons' | 'service' |
 * 'aperture' | null, scope, bipod, brake, rail, br, heel / toe, pad, cover, rod, bayonet.
 */
export function bolt(p, s) {
  const c = gun(p, s), L = c.L, m = s.m ?? M.walnut, st = s.metal ?? M.blued, al = s.al ?? 196, e = L - (s.back ?? 318), f = e - al;
  const h0 = s.mil !== undefined ? s.mil : f - (s.fore ?? 220), br = s.br ?? 8, zb = s.brake ? 52 : 0;
  bar(c, 'barrel', st, 0, zb ? zb - 6 : 0, f + 4, br, { n: s.octagon ? 8 : 12, r1: br * 1.75, open: zb ? 0 : s.bore ?? 4 });
  if (zb) muzzle(c, 'brake', 0, zb, br + 5);
  const checks = s.check === false || s.mil !== undefined ? [] : [checker([[f - 130, -8], [f - 30, -8], [f - 40, -28], [f - 120, -24]])];
  forend(c, h0, f, e, m, { tip: s.mil !== undefined ? 22 : 24, marks: checks, w: s.w ?? 42, cap: s.cap });
  if (s.mil !== undefined) {
    const r0 = h0 + 8, r1 = f - 62;
    loft(c, 'handguard', m, [[r0, 13, -3, 26, .7], [r0 + 8, 15, -3, 30, .7], [r1 - 6, 19, -3, 36, .7], [r1, 17, -3, 33, .7]]);
    for (const z of s.bands ?? [16, (r1 - r0) * .5]) side(c, 'barrel band', 38, st, [[h0 + z, -27, 2], [h0 + z + 13, -27, 2], [h0 + z + 13, 17, 3], [h0 + z, 17, 3]], { bev: 5 });
    if (s.nose) side(c, 'nose cap', 40, st, [[h0 - 18, -26, 4], [h0 + 22, -26], [h0 + 22, 18, 3], [h0 + 4, 18], [h0 - 12, 26, 3], [h0 - 18, 14]], { marks: [pin(h0 + 4, -10, 3)], bev: 4 });
    if (s.rod) { rod(c, 'cleaning rod', M.bare, [0, -14, s.rod], [0, -14, h0 + 8], 2.6); rod(c, 'rod tip', M.bare, [0, -14, s.rod - 6], [0, -14, s.rod + 2], 4); }
    for (const z of s.slots ?? []) side(c, 'sling slot', 44, M.brass, [[z, -18, 5], [z + 34, -18, 5], [z + 34, -8, 5], [z, -8, 5]], { bev: 0, marks: [rect(z + 5, -15, z + 29, -11, 0x101010)] });
  }
  // The action: round receiver, the bridge, the bolt body with its shroud.
  bar(c, 'receiver', st, 0, f, f + al * .34, 15.5, { n: 12 });
  bar(c, 'receiver bridge', st, 0, e - al * .3, e - 12, 15.5, { n: 12 });
  side(c, 'receiver rail', 30, st, [[f + al * .3, -10], [e - al * .28, -10], [e - al * .28, 2, 2], [f + al * .3, 2, 2]]);
  bar(c, 'bolt body', s.bm ?? M.bare, 2, f + al * .3, e + 6, 9.4, { n: 10 });
  bar(c, 'bolt shroud', tint(st, .85), 2, e - 8, e + 22, 10.5, { n: 10, r1: 7 });
  boltHandle(c, e - al * .3 + 26, 3, s.straight ? { out: 58, down: 2, back: 0, knob: 9, m: s.bm ?? M.bare } : { out: 40, down: 34, back: 10, knob: 9, m: s.bm ?? M.bare });
  if (s.cover) { loft(c, 'dust cover', tint(st, 1.15), [[f + 8, 20, 6, 30, .8], [e - 30, 20, 6, 30, .8]], { marks: [cuts(f + 20, 8, e - 40, 19, 6, { m: .7, fill: .3 })] }); }
  // Guard, floorplate, magazine.
  const g0 = e - 74;
  side(c, 'floorplate', 19, st, [[f + 10, -36, 2], [g0 + 4, -38], [g0 + 4, -42, 2], [f + 10, -41, 2]]);
  guard(c, g0, e - 12, -38, { d: 29, w: 13, m: st, front: 14, rear: 12, t: 3 });
  if (s.box) mag(c, f + 34, -34, { d: 72, len: 52, w: 25, m: M.dark, ribs: 1, base: 5, ...s.box });
  if (s.mosin) side(c, 'magazine', 20, st, [[f + 48, -34], [g0 + 6, -34], [g0 + 6, -44, 3], [g0 - 18, -76, 5], [g0 - 42, -80, 5], [f + 50, -40]], { marks: [pin(g0 - 26, -58, 3), line([[f + 58, -40], [g0 - 36, -72]], .6)] });
  // Sights.
  if (s.sights === 'irons') { post(c, 14, br - 1, 13, { foot: 24 }); leaf(c, f - 78, f - 46, br * 1.5, 11, { w: 12 }); }
  if (s.sights === 'service') { winged(c, s.nose ? h0 - 4 : 16, br + (s.nose ? 14 : -1), 16, { hood: s.hood }); side(c, 'tangent sight', 16, st, [[f - 74, 14], [f + 4, 14], [f + 4, 27, 3], [f - 8, 28], [f - 66, 20]], { marks: [cuts(f - 60, 15, f - 4, 20, 8, { m: .6 })] }); }
  if (s.sights === 'aperture') { winged(c, s.nose ? h0 - 4 : 16, br + (s.nose ? 14 : -1), 16, { hood: s.hood }); side(c, 'aperture sight', 14, st, [[e - 40, 12], [e - 6, 12], [e - 6, 40, 4], [e - 18, 40, 4], [e - 22, 24]], {}); }
  if (s.rail) rail(c, f + 4, e - 20, 14, { h: 9 });
  if (s.bases) for (const z of [f + 14, e - 40]) block(c, 'scope base', 14, M.dark, z, 13, z + 26, 21);
  if (s.scope) { const q = s.scope === true ? {} : s.scope; const z0 = q.z ?? f - 40; if (!s.rail) for (const z of [f + 14, e - 40]) block(c, 'scope base', 14, M.dark, z, 13, z + 26, 21, { x: q.x ?? 0 }); scope(c, z0, z0 + (q.len ?? 320), s.rail ? 23 : 20, { r: 14, bell: 1.55, ...q }); }
  if (s.bipod) bipod(c, h0 + 40, -26, Math.min(230, h0 + 20));
  if (s.bayonet) { rod(c, 'folded bayonet', M.bare, [21, -6, 34], [21, -6, 350], 4.5, { n: 4, r1: 6 }); block(c, 'bayonet hinge', 14, st, 18, -12, 40, 6, { x: 14 }); }
  // Butt.
  if (s.obrez) {
    side(c, 'butt', 38, m, [[e - 2, 6, 4], [e + 40, -4, 10], [L - 40, -52, 8], [L - 54, -84, 6], [e + 30, -56, 14], [e - 2, -34]], { bev: 7 }); hold(c, e + 34, -34);
    const z = L - 40, y = -70;
    disc(c, 'mace head', M.gray, z, y, 30, -26, 26, 8); disc(c, 'mace collar', M.dark, z, y, 17, -30, 30, 10);
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; for (const x of [-15, 15]) rod(c, 'mace spike', M.bare, [x, y + Math.sin(a) * 26, z + Math.cos(a) * 26], [x * 1.2, y + Math.sin(a) * 40, z + Math.cos(a) * 40], 6, { n: 4, r1: .8 }); }
    for (const x of [-22, 22]) block(c, 'side plate', 4, M.gray, f + 10, -30, e + 4, -4, { x, marks: [pin(f + 20, -10, 3), pin(f + 20, -24, 3), pin(e - 8, -10, 3), pin(e - 8, -24, 3), line([[f + 34, -8], [e - 24, -26]], .7, 2)] });
  } else {
    butt(c, e, L, m, { y0: 5, style: s.style ?? 'pistol', w: s.w ?? 42, heel: s.heel ?? -28, toe: s.toe ?? -148, pad: s.pad ?? (s.mil !== undefined ? st : M.rubber), padW: s.mil !== undefined ? 6 : 16, check: s.mil === undefined && s.check !== false });
    if (s.slingLoops !== false) { sling(c, L - 86, s.mil !== undefined ? -128 : -126); sling(c, s.mil !== undefined ? h0 + 110 : h0 + 50, -26); }
  }
  finish(c);
}

/** Steyr Scout: the moulded grey stock with its built-in bipod, the scope far forward. */
export function scout(p, s) {
  const c = gun(p, s), L = c.L, m = M.polyLight, e = L - 300, f = e - 190, h0 = f - 235;
  bar(c, 'barrel', M.black, 0, 0, f, 7.8, { r1: 13, open: 4, ribs: 5 });
  side(c, 'stock', 46, m, [[h0, -20, 8], [h0 + 6, 0, 5], [f, 6], [e - 6, 8, 6], [e + 26, -6, 16], [e + 80, 2, 14], [L - 16, 0, 5], [L - 16, -122, 6], [L - 70, -112, 20], [e + 96, -76, 20], [e + 42, -104, 10], [e + 18, -104, 8], [e - 4, -62, 14], [e - 10, -40, 6], [f + 30, -40, 4], [f - 20, -34, 14], [h0 + 30, -30, 10]], { bev: 8, marks: [line([[h0 + 12, -14], [f - 40, -20]], .62, 1.6), checker([[e + 14, -44], [e + 38, -40], [e + 50, -88], [e + 28, -94]], 4), rect(L - 96, -90, L - 60, -60, .82), pin(h0 + 20, -16, 3)] }); hold(c, e + 28, -58);
  loft(c, 'receiver', M.black, [[f - 90, 18, -2, 30, .7], [f, 22, -4, 36, .7], [e - 16, 22, -4, 36, .7], [e + 8, 14, -2, 26, .7]], { marks: [onR(port(f + 66, 2, f + 132, 18))] });
  rail(c, f - 90, e - 24, 18); boltHandle(c, e - 26, 4, { x: 16 }); mag(c, f + 44, -36, { d: 74, len: 34, w: 27, m: M.polyDark, base: 5 }); mag(c, L - 118, -92, { d: 60, len: 26, w: 24, m: M.polyDark, base: 4, name: 'spare magazine' });
  guard(c, f + 124, e - 6, -39, { d: 32, w: 13, m }); scope(c, f - 150, f + 80, 26, { r: 13, bell: 1.25 });
  for (const x of [-19, 19]) block(c, 'folded bipod leg', 7, tint(m, .8), h0 + 4, -31, f - 40, -20, { x }); side(c, 'butt pad', 45, M.rubber, [[L - 17, 0, 4], [L, -3, 6], [L, -120, 6], [L - 17, -124, 4]]);
  finish(c);
}

/**
 * Semi-automatic service rifles in wood: Garand, M14/M1A, M1 and M2 carbines, Mini-14, SKS.
 * spec: kind, m, metal, back (butt length), al (receiver length), h0 (forend tip), mag.
 */
export function service(p, s) {
  const c = gun(p, s), L = c.L, k = s.kind, m = s.m ?? M.walnut, st = s.metal ?? M.park, e = L - (s.back ?? 310), f = e - (s.al ?? 210), h0 = s.h0 ?? 190, small = k === 'carbine', w = small ? 36 : 42;
  const mz = k === 'm14' ? 78 : 0;
  bar(c, 'barrel', st, 0, mz, f + 6, small ? 7 : 8, { n: 12, r1: small ? 9 : 12, open: mz ? 0 : 4 });
  forend(c, h0, f, e, m, { w, tip: small ? 18 : 22, belly: small ? -30 : -36 });
  const g1 = f - (k === 'garand' ? 34 : 4);
  if (k !== 'sks') loft(c, 'handguard', k === 'm14' ? poly(0x4a3020) : m, [[h0 + 10, 14, -3, w * .66, .75], [g1, 19, -3, w * .82, .75]], { marks: k === 'm14' ? [cuts(h0 + 30, 5, g1 - 30, 12, 8, { m: .4, fill: .6 })] : [] });
  // Gas systems and front ends.
  if (k === 'garand') { side(c, 'gas cylinder', 22, st, [[26, -24, 4], [h0 - 26, -26, 3], [h0 - 26, 10], [40, 10], [26, 6]], { marks: [pin(34, -14, 5)] }); block(c, 'front band', 32, st, h0 - 28, -26, h0 + 6, 17, { bev: 5 }); winged(c, 26, 8, 22, { w: 14 }); sling(c, h0 + 4, -25); }
  if (k === 'm14') { muzzle(c, 'birdcage', 0, 88, 11, { m: st }); winged(c, 100, 8, 22, { w: 14 }); bar(c, 'gas cylinder', st, -15, h0 - 74, h0 + 4, 9.5, { n: 10 }); block(c, 'front band', 32, st, h0 - 6, -26, h0 + 12, 15, { bev: 5 }); }
  if (small) { winged(c, 18, 6, 16, { w: 13, foot: 18 }); block(c, 'barrel band', 28, st, h0 - 4, -22, h0 + 24, 14, { bev: 4 }); }
  if (k === 'mini') { winged(c, 16, 7, 15, { w: 12 }); block(c, 'gas block', 26, st, h0 - 4, -24, h0 + 26, 12, { bev: 4 }); }
  if (k === 'sks') {
    winged(c, 24, 7, 20, { hood: true, w: 14 }); const q = h0 + 30; side(c, 'gas block', 17, st, [[h0 - 6, -12, 2], [q, -12], [q, 28, 4], [h0 + 14, 28, 6]]); bar(c, 'gas tube', st, 19, q - 4, q + 22, 8.5);
    loft(c, 'handguard', m, [[q + 16, 28, 6, 30, .75], [f - 34, 30, 6, 34, .75]], { marks: [] }); side(c, 'tangent sight', 17, st, [[f - 38, 10], [f + 22, 10], [f + 22, 34, 3], [f + 14, 36], [f - 30, 30]]);
    side(c, 'folded bayonet', 6, M.bare, [[34, -17], [h0 + 14, -17], [h0 + 14, -27], [40, -24], [24, -20]], { bev: 1 }); block(c, 'bayonet lug', 15, st, 26, -20, 52, -6);
  }
  // Receiver, bolt, operating rod.
  loft(c, 'receiver', st, [[f, 18, -4, w * .8, .6], [f + 12, 20, -4, w * .86, .6], [e - 30, 20, -4, w * .86, .6], [e - 2, 10, -4, w * .6, .7]], { marks: [onR(port(f + 44, 4, f + (small ? 88 : 108), 18), rect(f + 48, 6, f + 84, 13, 0x8a9096)), line([[f + 8, 1], [e - 20, 1]], .62)] });
  rod(c, 'operating handle', M.bare, [w * .4, 6, f + 46], [w * .4 + 18, 10, f + 42], 5, { n: 8 });
  if (k !== 'sks' && k !== 'mini') block(c, 'operating rod', 6, st, h0 + 20, -5, f + 50, 4, { x: w * .43 });
  if (k !== 'sks') { side(c, 'aperture sight', 17, st, [[e - 44, 18], [e - 12, 16], [e - 12, 32, 4], [e - 32, 34, 4]], { marks: [pin(e - 24, 25, 2.4, .3)] }); disc(c, 'sight knob', st, e - 26, 24, 7, -15, 15); }
  // Trigger group and magazine.
  guard(c, e - 76, e - 14, small ? -31 : -37, { d: 30, w: 13, m: st, front: 14, rear: 12, t: 3 });
  if (k === 'garand') side(c, 'floorplate', 26, st, [[f + 26, -36], [e - 74, -38], [e - 74, -44, 3], [f + 26, -40, 3]]);
  if (k === 'sks') side(c, 'fixed magazine', 25, st, [[f + 34, -34], [e - 74, -36], [e - 78, -56, 4], [e - 96, -72, 6], [f + 36, -46, 5]], { marks: [line([[f + 42, -42], [e - 88, -66]], .62, 1.6)] });
  if (s.mag) mag(c, e - 80 - (s.mag.d ?? 60) - 4, small ? -26 : -32, { m: M.dark, ribs: 2, ...s.mag });
  butt(c, e, L, m, { y0: 5, h0: small ? 36 : 40, style: 'mil', w, heel: small ? -30 : -34, toe: small ? -138 : -152, pad: k === 'mini' ? M.rubber : st, padW: k === 'mini' ? 14 : 5, check: false, marks: small ? [rect(L - 130, -92, L - 60, -64, .62)] : [] });
  finish(c);
}

/**
 * Lever actions. spec: kind: 'win' | 'marlin' | 'brass' (toggle-link flat brass or cased receivers) |
 * 'blr' | 'bb', recM, m, fl (forend length), octagon, bands, loop (a big loop), tube (length of
 * the magazine ahead of the forend, false for none), sights, rail, br.
 */
export function lever(p, s) {
  const c = gun(p, s), L = c.L, k = s.kind, m = s.m ?? M.walnut, st = s.metal ?? M.blued, rm = s.recM ?? st, rl = { win: 158, marlin: 172, brass: 176, blr: 190, bb: 150 }[k], e = L - (s.back ?? 318), f = e - rl, fl = s.fl ?? 210, h0 = f - fl, br = s.br ?? 8.4;
  bar(c, 'barrel', st, 0, 0, f + 4, br, { n: s.octagon ? 8 : 12, r1: br + 1.5, open: s.bore ?? 4.4 });
  if (s.tube !== false) { const t0 = s.half ? h0 - 24 : 14; bar(c, 'magazine tube', st, -19, t0, f + 4, 8, { n: 12 }); bar(c, 'magazine cap', tint(st, 1.25), -19, t0 - 5, t0 + 3, 8.8, { n: 10 }); if (!s.half) block(c, 'tube hanger', 12, st, 34, -20, 42, 2); }
  loft(c, 'forend', m, [[h0, 1, -30, 32, .55], [h0 + 10, 3, -32, 38, .55], [f - 30, 4, -34, 40, .55], [f, 4, -32, 36, .5]], { marks: s.check ? [checker([[h0 + 26, -4], [f - 24, -4], [f - 34, -26], [h0 + 34, -24]])] : [] });
  if (s.bands) { block(c, 'barrel band', 27, st, h0 + 10, -33, h0 + 21, 11, { bev: 5 }); block(c, 'barrel band', 24, st, 52, -28, 63, 10, { bev: 5 }); } else block(c, 'forend cap', 36, s.capM ?? st, h0 - 7, -31, h0 + 7, 2, { bev: 4 });
  // Receivers.
  const gate = onR(patch([[e - 64, -14], [e - 104, -13], [e - 108, -20], [e - 100, -26], [e - 66, -27]], .62), line([[e - 64, -14], [e - 104, -13], [e - 108, -20], [e - 100, -26], [e - 66, -27], [e - 64, -14]], .4));
  if (k === 'win') side(c, 'receiver', 31, rm, [[f, -36, 3], [f, 13, 3], [e - 44, 17, 3], [e - 26, 8, 8], [e, 4, 4], [e, -34], [e - 40, -38]], { marks: [gate, pin(f + 22, -4, 2.6), pin(e - 30, -20, 3), pin(e - 56, 2, 2.6), line([[f + 6, 6], [e - 46, 9]], .7), onR(text(f + 48, -2, 8, s.title ?? '', 1.7))], bev: 3 });
  if (k === 'marlin' || k === 'bb') side(c, 'receiver', 31, rm, [[f, -36, 3], [f, 17, 4], [e - 34, 18, 5], [e - 22, 6, 6], [e, 3, 4], [e, -34], [e - 40, -38]], { marks: [onR(port(f + 38, 0, f + 96, 14), rect(f + 60, 3, f + 94, 11, 0x9aa0a6)), ...(k === 'bb' ? [] : [gate]), pin(f + 18, -20, 2.6), pin(e - 26, -18, 3), onL(text(f + 70, -8, 9, s.title ?? '', 1.7))], bev: 4 });
  if (k === 'brass') side(c, 'receiver', 32, rm, [[f, -36, 2], [f, 18, 2], [e - 40, 18, 2], [e - 24, 4, 4], [e, 4, 4], [e, -34], [e - 30, -37]], { marks: [gate, line([[f + 30, -26], [f + 30, 6], [e - 54, 6], [e - 54, -8]], .6), pin(f + 42, -20, 2.6), pin(f + 42, 0, 2.6), pin(e - 30, -18, 3), text(f + 80, -4, 9, s.title ?? '', .55)], bev: 2 });
  if (k === 'blr') { side(c, 'receiver', 33, rm, [[f, -38, 4], [f, 20, 5], [e - 34, 21, 5], [e - 20, 6, 6], [e, 3, 4], [e, -36], [e - 60, -40]], { marks: [onR(port(f + 58, 0, f + 124, 17)), pin(f + 30, -18, 3), pin(e - 40, -22, 3), onL(text(f + 90, -6, 10, 'BLR', 1.7))], bev: 5 }); mag(c, f + 24, -36, { d: 74, len: 26, w: 25, m: M.dark, base: 4, ribs: 0 }); }
  if (k !== 'blr' && k !== 'bb') block(c, 'bolt', 18, M.bare, f + 40, 15, e - 44, 20, { bev: 2 });
  side(c, 'hammer', 9, tint(st, 1.25), [[e - 30, 2], [e - 18, 0], [e - 14, 18, 3], [e - 2, 26, 2], [e - 4, 31, 2], [e - 20, 26, 5], [e - 28, 16, 3]], { bev: 1 });
  // The lever: guard bow in front, finger loop behind, all one piece.
  const b = -36, big = s.loop ? 16 : 0;
  side(c, 'lever', 11, s.leverM ?? st, [[e - 96, b + 3], [e + 4, b + 2], [e + 18, b - 6, 6], [e + 74 + big, b - 30, 10], [e + 78 + big, b - 46 - big, 12], [e + 58 + big, b - 54 - big, 12], [e - 2, b - 34 - big * .6, 12], [e - 16, b - 26, 8], [e - 46, b - 32, 14], [e - 78, b - 22, 12]], {
    holes: [[[e - 82, b - 2, 4], [e - 26, b - 2, 4], [e - 20, b - 18, 6], [e - 46, b - 27, 12], [e - 74, b - 17, 8]], [[e + 2, b - 6, 4], [e + 22, b - 12, 6], [e + 68 + big, b - 34, 8], [e + 69 + big, b - 43 - big, 8], [e + 54 + big, b - 48 - big, 8], [e + 2, b - 28 - big * .6, 8], [e - 8, b - 20, 6]]], bev: 1.4 });
  trigger(c, e - 44, b, 20, tint(st, 1.4));
  butt(c, e, L, m, { y0: 3, h0: 38, style: s.style ?? 'straight', w: 39, heel: -36, toe: -152, pad: s.pad ?? st, padW: s.pad ? 14 : 5, check: !!s.check });
  if (s.sights === 'ghost') { post(c, 20, br - 1, 15, { foot: 30 }); rail(c, h0 + 40, e - 60, 18, {}); side(c, 'ghost ring', 16, M.dark, [[e - 62, 24], [e - 46, 24], [e - 46, 44, 5], [e - 62, 44, 5]], { holes: [] }); }
  else { post(c, 14, br - 1, 12, { foot: 26, w: 4 }); leaf(c, h0 + 46, h0 + 90, br, 9, { w: 10 }); }
  finish(c);
}

/** Small-bore semi-automatics and other light sporters: 10/22, Marlin 60, air rifles, Rascal-size bolts. */
export function rimfire(p, s) {
  const c = gun(p, s), L = c.L, m = s.m ?? M.birch, st = s.metal ?? M.blued, e = L - 310, f = e - (s.al ?? 170), h0 = f - (s.fore ?? 190), br = s.br ?? 7.4;
  bar(c, 'barrel', st, 0, 0, f + 4, br, { n: 12, r1: br + 2.5, open: 3 });
  if (s.tube) { bar(c, 'magazine tube', st, -16, 30, h0 + 20, 5.6); bar(c, 'magazine cap', M.brass, -16, 22, 34, 6.4); block(c, 'tube hanger', 11, st, 60, -20, 70, 2); }
  if (s.air) { bar(c, 'air cylinder', M.dark, -4, h0 - 40, e - 6, 16, { n: 14 }); bar(c, 'front bushing', M.gray, -4, h0 - 46, h0 - 34, 17, { n: 14 }); }
  forend(c, h0, f, e, m, { w: 38, tip: 26, belly: -34, top: s.air ? -8 : -3 });
  loft(c, 'receiver', st, [[f, 17, -4, 30, .6], [f + 8, 20, -4, 34, .62], [e - 26, 20, -4, 34, .62], [e - 4, 10, -4, 26, .7]], { marks: s.air ? [text((f + e) / 2, 8, 9, s.title ?? '', 1.7)] : [onR(port(f + 52, 3, f + 96, 16), rect(f + 56, 6, f + 92, 13, 0x8a9096)), onL(text(f + 80, 8, 9, s.title ?? '', 1.7)), pin(f + 24, 2, 2.4), pin(e - 34, 2, 2.4)] });
  if (!s.air) rod(c, 'charging handle', M.bare, [14, 8, f + 60], [30, 8, f + 58], 4, { n: 8 });
  if (s.mag) mag(c, f + 44, -30, { d: 52, len: 14, w: 26, m: M.polyDark, ribs: 0, base: 4, ...s.mag });
  guard(c, e - 72, e - 12, -34, { d: 28, w: 13, m: s.air ? M.polyDark : st, front: 14, rear: 12, t: 3.2 });
  butt(c, e, L, m, { y0: 4, h0: 38, w: 38, heel: -30, toe: -142, pad: s.pad ?? st, padW: s.pad ? 14 : 5, check: s.check !== false });
  post(c, 14, br - 1, 11, { foot: 22, w: 4 }); leaf(c, f - 60, f - 26, br + 1, 9, { w: 11 });
  finish(c);
}

/** The gallery gun: an exposed hammer, a tiny grooved slide handle, a tube under an octagon barrel. */
export function gallery(p, s) {
  const c = gun(p, s), L = c.L, w = M.walnut, st = M.blued, e = L - 310, f = e - 165;
  bar(c, 'barrel', st, 0, 0, f + 4, 7.4, { n: 12, r1: 9, open: 3 }); bar(c, 'magazine tube', st, -16, 26, f + 4, 5.8); block(c, 'tube hanger', 11, st, 52, -20, 62, 2);
  bar(c, 'pump handle', w, -16, f - 180, f - 60, 15, { n: 12, ribs: 9 });
  side(c, 'receiver', 29, st, [[f, -28, 6], [f, 14, 4], [e - 40, 16, 6], [e - 20, 3, 6], [e, 3, 4], [e, -34], [e - 30, -36], [f + 40, -34, 10]], { marks: [onR(port(f + 44, 0, f + 88, 12)), pin(f + 20, -14, 3), pin(e - 30, -20, 3)], bev: 3 });
  side(c, 'hammer', 8, tint(st, 1.25), [[e - 32, 2], [e - 20, 0], [e - 16, 17, 3], [e - 4, 24, 2], [e - 7, 29, 2], [e - 22, 24, 5]], { bev: 1 });
  guard(c, e - 74, e - 16, -34, { d: 27, w: 10, m: st, front: 14, rear: 12, t: 3 }); butt(c, e, L, w, { y0: 3, h0: 38, w: 37, style: 'straight', heel: -36, toe: -146, pad: st, padW: 5, check: false });
  post(c, 12, 6, 10, { foot: 20, w: 4 }); leaf(c, f - 120, f - 84, 7, 9, { w: 10 }); finish(c);
}

/** Sharps: the heavy octagon barrel, the falling block, the side hammer, the tang sight. */
export function sharps(p, s) {
  const c = gun(p, s), L = c.L, w = M.walnut, rm = { hex: 0x7c7a74, kind: 'cased', edge: 1.15 }, e = L - 330, f = e - 122, h0 = f - 260;
  bar(c, 'barrel', M.blued, 0, 0, f + 4, 11.5, { n: 8, r1: 14, open: 5.8 });
  loft(c, 'forend', w, [[h0, -2, -24, 32, .6], [h0 + 14, 0, -26, 38, .6], [f, 2, -34, 42, .55]]); block(c, 'forend cap', 35, M.dark, h0 - 8, -23, h0 + 8, -3, { bev: 5 });
  side(c, 'receiver', 38, rm, [[f, -38, 3], [f, 16, 4], [f + 74, 19, 6], [e - 18, 6, 10], [e, 5], [e, -35], [f + 60, -44, 6]], { marks: [line([[f + 32, 18], [f + 32, -42]], .5), line([[f + 62, 18], [f + 62, -42]], .5), pin(f + 14, -26, 3)], bev: 3 });
  side(c, 'lock plate', 5, rm, [[f + 44, -20, 8], [f + 60, -8, 6], [e + 6, -10, 8], [e + 34, -20, 6], [e + 6, -28, 8], [f + 60, -30, 8]], { x: 20, bev: 1, marks: [pin(e + 14, -19, 3)] });
  side(c, 'side hammer', 9, M.blued, [[f + 72, -18, 4], [f + 88, -20, 4], [f + 92, 4, 6], [f + 104, 26, 2], [f + 98, 30, 2], [f + 84, 20, 5], [f + 58, 22, 3], [f + 58, 12, 3], [f + 74, 6, 6]], { x: 25, bev: 1.4 });
  side(c, 'finger lever', 10, M.blued, [[f + 20, -38], [e + 4, -34], [e + 58, -40, 8], [e + 62, -48, 4], [e + 6, -52, 10], [f + 100, -64, 14], [f + 58, -62, 12], [f + 40, -44, 6]], { holes: [[[f + 56, -42, 4], [e + 0, -40, 4], [e - 4, -48, 6], [f + 98, -59, 10], [f + 62, -57, 8]]], bev: 1.2 });
  for (const z of [f + 84, f + 100]) trigger(c, z, -40, 17);
  butt(c, e, L, w, { y0: 5, style: 'straight', w: 41, heel: -40, toe: -156, pad: M.blued, padW: 6, check: false });
  post(c, 16, 10, 12, { foot: 26, w: 4 }); leaf(c, f - 90, f - 50, 12, 9, { w: 14 });
  block(c, 'tang sight base', 14, M.blued, e + 6, 0, e + 40, 8); side(c, 'tang sight', 12, M.blued, [[e + 16, 4], [e + 24, 4], [e + 24, 74, 3], [e + 16, 74, 3]], { holes: [[[e + 18, 14], [e + 22, 14], [e + 22, 68], [e + 18, 68]]], bev: 1 });
  finish(c);
}

/**
 * Muzzle-loading long arms. spec: kind 'musket' | 'carbine' | 'long' | 'double' | 'blunder', m,
 * trim (furniture), h0 (forend tip), octagon.
 */
export function musket(p, s) {
  const c = gun(p, s), L = c.L, k = s.kind, m = s.m ?? M.walnut, st = s.metal ?? M.bare, trim = s.trim ?? st, e = L - 330, lock = e - 40, h0 = s.h0 ?? 90, two = k === 'double', w = two ? 54 : 42;
  if (k === 'blunder') { bar(c, 'barrel bell', st, 0, 0, 34, 31, { n: 14, r1: 25, open: 25 }); bar(c, 'barrel flare', st, 0, 32, 150, 25, { n: 14, r1: 15 }); bar(c, 'barrel', st, 0, 148, e - 6, 15, { n: 14, r1: 17 }); bar(c, 'muzzle ring', tint(st, 1.15), 0, 2, 9, 32.5, { n: 14 }); }
  else for (const x of two ? [-11, 11] : [0]) bar(c, 'barrel', st, 0, 0, e - 6, s.br ?? 9.6, { x, n: s.octagon ? 8 : 12, r1: (s.br ?? 9.6) + 3.4, open: s.bore ?? 7 });
  forend(c, h0, lock - 60, e, m, { w, top: 1, tip: k === 'long' ? 20 : 24, belly: -30 });
  block(c, 'muzzle cap', w * .78, trim, h0 - 4, -24, h0 + 16, 2, { bev: 6 });
  rod(c, 'ramrod', k === 'musket' ? M.bare : M.wood, [0, -20 - (k === 'long' ? 0 : 3), 12], [0, -26, lock - 120], 3.4); rod(c, 'ramrod head', M.brass, [0, -20 - (k === 'long' ? 0 : 3), 6], [0, -20 - (k === 'long' ? 0 : 3), 18], 5, { r1: 4 });
  if (k === 'musket') for (const t of [.12, .45, .78]) { const z = h0 + (lock - 110 - h0) * t; side(c, 'barrel band', 36, trim, [[z, -29, 3], [z + 18, -30, 3], [z + 18, 12, 4], [z, 12, 4]], { bev: 6 }); }
  else for (const t of [.2, .5, .8]) { const z = h0 + (lock - 110 - h0) * t; block(c, 'ramrod pipe', 11, trim, z, -30, z + 26, -18); }
  flintlock(c, lock, -10, w / 2 + 1, M.bare); if (two) flintlock(c, lock, -10, w / 2 + 1, M.bare, -1);
  side(c, 'barrel tang', 14, st, [[e - 12, 3], [e + 44, -2], [e + 44, -6], [e - 12, -2]], { bev: 1 });
  guard(c, lock - 6, lock + 62, -33, { d: 27, w: 12, m: trim, front: 18, rear: 16, t: 3 }); if (two) trigger(c, lock + 22, -33, 18);
  butt(c, e, L, m, { y0: 5, h0: 38, style: k === 'long' ? 'straight' : 'mil', w: 41, heel: k === 'long' ? -52 : -40, toe: k === 'long' ? -148 : -156, pad: trim, padW: 7, check: false,
    marks: k === 'long' ? [onR(patch([[L - 150, -62], [L - 60, -74], [L - 50, -98], [L - 60, -118], [L - 140, -96], [L - 158, -80]], 0xb8923e), line([[L - 150, -62], [L - 60, -74], [L - 50, -98], [L - 60, -118], [L - 140, -96], [L - 158, -80], [L - 150, -62]], 0x6a4e1c), pin(L - 72, -96, 3, 0x6a4e1c))] : [] });
  if (k !== 'blunder' && !two) { post(c, 22, 8, 7, { m: M.brass, foot: 14, w: 3 }); if (k !== 'musket') leaf(c, lock - 150, lock - 128, 11, 7, { w: 11 }); }
  finish(c);
}

/** Pipe guns: a steel pipe in a sawn plank stock, a door-bolt hammer. spec: r, pipes, shot, title. */
export function pipeGun(p, s) {
  const c = gun(p, s), L = c.L, r = s.r ?? 9, n = s.pipes ?? 1, e = L - 330, xs = n === 2 ? [-r - 1, r + 1] : [0], P = M.pipe, w = n === 2 ? 48 : 38, seat = -r - 1;
  for (const x of xs) { bar(c, 'barrel', P, 0, 0, e - 30, r, { x, n: 12, open: r * .68 }); bar(c, 'pipe coupling', tint(P, .78), 0, e - 122, e - 84, r + 5, { x, n: 8 }); bar(c, 'breech pipe', tint(P, .9), 0, e - 86, e + 2, r + 3, { x, n: 12 }); bar(c, 'breech cap', tint(P, .7), 0, e - 4, e + 16, r + 6, { x, n: 6 }); bar(c, 'rust ring', { ...P, hex: 0x8a5a38 }, 0, e - 142, e - 136, r + .5, { x, n: 12 }); }
  side(c, 'plank stock', w, M.wood, [[s.fore ?? e - 330, seat, 3], [e + 12, seat], [e + 30, -4, 4], [e + 70, -22, 14], [L - 8, -34, 4], [L, -148, 4], [L - 20, -150, 4], [e + 96, -78, 14], [e + 40, -62, 12], [e - 40, seat - 30, 8], [(s.fore ?? e - 330) + 10, seat - 24, 6]], { bev: 4, marks: [pin(e - 60, seat - 12, 3.6, 0x8a8e90), pin(e - 200, seat - 12, 3.6, 0x8a8e90), pin(L - 40, -70, 3.6, 0x8a8e90), line([[L - 90, -60], [L - 6, -76]], .6, 1.4)] });
  for (const z of [(s.fore ?? e - 330) + 26, e - 160]) block(c, 'hose clamp', w + 4, M.bare, z, seat - 28, z + 13, r + 2.5, { bev: 2, marks: [cuts(z, seat - 28, z + 13, r, 2, { m: .75 }), pin(z + 6, seat - 14, 4)] });
  for (const x of xs) side(c, 'hammer', 9, M.gray, [[e + 14, -6], [e + 28, -9], [e + 31, 14, 4], [e + 44, 25, 2], [e + 40, 30, 2], [e + 22, 22, 5]], { x, bev: 1 });
  side(c, 'trigger guard', 10, M.gray, [[e - 34, seat - 24], [e + 36, -58], [e + 34, -66, 4], [e - 6, seat - 60, 8], [e - 36, seat - 48, 6]], { holes: [[[e - 28, seat - 31], [e + 26, -58], [e + 24, -60.5, 3], [e - 4, seat - 54, 6], [e - 30, seat - 45, 4]]], bev: 1 }); trigger(c, e + 6, seat - 30, 20);
  side(c, 'butt tape', w + 2, flat(0x55595a), [[e + 52, -14], [e + 82, -24], [e + 88, -78], [e + 60, -68]], { bev: 1, marks: [cuts(e + 54, -74, e + 86, -16, 4, { m: 1.35, fill: .15, lean: -4 })] });
  if (s.over) bar(c, 'second barrel', P, -r * 2 - 2, 0, 80, r * .7); if (s.sight) post(c, 10, r - 1, 8, { foot: 12 });
  hold(c, e + 66, -44); finish(c);
}

/** Exodii 12.3ln rifles: a massive slab receiver, a short thick handguard, a rifle stock with a pistol grip. */
export function pamd(p, s) {
  const c = gun(p, s), L = c.L, st = steel(0x565a4e), d = tint(st, .7), w = { ...M.walnut, hex: 0x75603f }, e = L - 262, f = e - 268, h0 = f - 200;
  bar(c, 'barrel', d, 0, 66, f, 11, { n: 12, r1: 15 }); side(c, 'muzzle brake', 38, d, [[0, -16, 3], [30, -13], [36, -17, 3], [74, -13], [74, 13], [36, 17, 3], [30, 13], [0, 16, 3]], { marks: [cuts(8, -8, 66, 8, 2, { m: 0x101112, fill: .5 })] });
  bar(c, 'gas tube', st, 25, h0 - 50, f + 10, 9.5, { n: 10 }); side(c, 'gas block', 20, st, [[h0 - 66, -13, 3], [h0 - 30, -13, 3], [h0 - 30, 36, 4], [h0 - 54, 36, 4], [h0 - 66, 12]], { marks: [pin(h0 - 44, 24, 4)] });
  loft(c, 'handguard', w, [[h0, 32, -28, 44, .5], [h0 + 12, 36, -32, 54, .55], [f - 6, 38, -36, 58, .55], [f, 36, -34, 52, .5]], { marks: [cuts(h0 + 24, 14, f - 20, 24, 4, { m: .35, fill: .6 }), grooves(h0 + 20, -24, f - 16, 4, 3, .72)] });
  side(c, 'receiver', 46, st, [[f, -44, 4], [f, 30, 4], [f + 30, 40, 6], [e - 20, 40, 6], [e, 22, 8], [e, -36, 4], [e - 40, -46]], { bev: 5, marks: [onR(port(f + 60, 4, f + 170, 28)), pin(f + 18, -4, 4), pin(f + 18, -32, 4), pin(e - 18, -10, 4), pin(e - 18, -30, 4), line([[f + 8, -10], [e - 6, -10]], .6, 2), onL(text(f + 130, 12, 13, s.title ?? 'PA md.68', 1.7)), ...(s.rubik ? [0xc03028, 0xe08a28, 0xe8d23a, 0x3a9a4a, 0x2f62b8, 0xe4e4e0].map((h, i) => rect(f + 40 + i * 22, -34, f + 60 + i * 22, -16, h)) : [])] });
  rod(c, 'charging handle', M.bare, [20, 16, f + 130], [46, 18, f + 126], 6.5, { n: 8 });
  mag(c, f + 44, -40, { d: 98, len: s.short ? 78 : 124, curve: .16, straight: .3, w: 34, m: d, ribs: 3 });
  grip(c, e - 58, -42); guard(c, f + 156, e - 52, -44, { d: 34, w: 13, m: st });
  loft(c, 'buttstock', w, [[e - 2, 22, -34, 38, .5], [e + 24, 18, -42, 42, .6], [e + 120, 8, -74, 45, .6], [L - 18, 0, -128, 47, .6]]); side(c, 'butt pad', 48, M.rubber, [[L - 20, 1, 4], [L, -2, 7], [L, -130, 7], [L - 20, -130, 4]]);
  if (s.scope) { rail(c, f + 40, e - 30, 38); scope(c, f - 10, f + 270, 46, { r: 17, bell: 1.45 }); } else { winged(c, h0 - 48, 34, 20); leaf(c, f + 8, f + 60, 36, 12, { w: 18 }); }
  if (s.bipod) bipod(c, h0 - 76, -10, Math.min(210, h0 - 90), { down: 14 });
  if (s.pintle) { side(c, 'pintle mount', 54, M.gray, [[f + 4, -44], [f + 34, -46], [f + 30, -66], [f + 8, -66]]); rod(c, 'pintle', M.bare, [0, -64, f + 19], [0, -112, f + 19], 9, { n: 10 }); rod(c, 'pintle lock', M.brass, [-34, -56, f + 19], [34, -56, f + 19], 4); }
  finish(c);
  function grip(cc, z, y) { side(cc, 'grip', 32, poly(0x3a3a34), [[z, y + 4], [z + 48, y + 6], [z + 54, y - 20, 10], [z + 80, y - 96, 6], [z + 74, y - 104, 5], [z + 40, y - 102, 6], [z + 22, y - 50, 12]], { bev: 5, marks: [checker([[z + 18, y - 26], [z + 48, y - 26], [z + 70, y - 90], [z + 44, y - 92], [z + 28, y - 50]], 4)] }); hold(cc, z + 44, y - 50); }
}

const hunting = { bases: true };
export const CLASSICS = {
  M24: [bolt, { m: M.od, scope: { len: 330 }, bipod: true, rail: true, br: 9.5, bm: M.dark, metal: M.dark, check: false, back: 305 }],
  remington_700: [bolt, { m: M.poly, ...hunting }], remington_700_308: [bolt, { m: M.polyLight, metal: M.park, ...hunting, br: 9 }], remington700_270: [bolt, { m: M.walnut, metal: M.gray, ...hunting, style: 'monte' }],
  win70: [bolt, { m: M.walnut, ...hunting, cap: M.dark }], win70_458: [bolt, { m: M.walnut, sights: 'irons', br: 10.5, bore: 5.8, cap: M.dark }], weatherby_5: [bolt, { m: { ...M.red, hex: 0x8a4420 }, style: 'monte', cap: M.white, bm: M.stainless, ...hunting }],
  ruger_m77: [bolt, { m: M.laminate, metal: M.stainless, sights: 'irons', brake: false }], ruger_arr: [bolt, { m: M.fde, box: { len: 34, d: 66 }, rail: true, check: false, brake: true, back: 300 }], savage112: [bolt, { m: M.laminate, brake: true, br: 11.5, metal: M.stainless, w: 48, bases: true, check: false, slingLoops: false }],
  savage_rascal: [bolt, { m: poly(0x2f62a0), al: 118, fore: 150, back: 262, br: 6.8, bore: 3, sights: 'irons', w: 36, heel: -24, toe: -126, check: false, slingLoops: false }], savage_model_220: [bolt, { m: M.poly, br: 11.5, bore: 7.6, box: { len: 26, d: 74, w: 28 }, bases: true, rail: true }],
  steyr_scout: [scout, {}],
  m1903: [bolt, { mil: 92, metal: M.park, sights: 'service', bands: [6, 210], style: 'mil', cover: false }], mosin91_30: [bolt, { m: M.birch, mil: 96, sights: 'service', hood: true, straight: true, mosin: true, rod: 26, bands: [40, 330], slots: [200] }],
  mosin44: [bolt, { m: M.birch, mil: 74, sights: 'service', hood: true, straight: true, mosin: true, bayonet: true, bands: [28, 190], slots: [130] }], smle_mk3: [bolt, { mil: 24, nose: true, box: { len: 46, d: 66 }, sights: 'service', bands: [200], bm: M.gray }], number4_mki: [bolt, { m: M.wood, mil: 86, box: { len: 46, d: 66 }, sights: 'aperture', bands: [8, 210], metal: M.park }],
  type99: [bolt, { m: M.wood, mil: 100, cover: true, sights: 'service', rod: 40, bands: [6, 220] }], type99_sniper: [bolt, { m: M.wood, mil: 100, sights: 'service', rod: 40, bands: [6, 220], scope: { len: 180, z: 640, x: -14, r: 12, bell: 1.3 } }],
  obrez: [bolt, { m: M.birch, obrez: true, back: 122, al: 150, fore: 46, br: 8, sights: null, straight: true, mosin: true, slingLoops: false, check: false }],
  garand: [service, { kind: 'garand', h0: 214 }], m1a: [service, { kind: 'm14', h0: 246, mag: { d: 76, len: 98, w: 26 } }], m1carbine: [service, { kind: 'carbine', h0: 150, back: 300, al: 160, mag: { d: 42, len: 56, w: 20, ribs: 1 } }], m2carbine: [service, { kind: 'carbine', m: M.birch, h0: 150, back: 300, al: 160, mag: { d: 42, len: 128, curve: .32, w: 20, ribs: 1 } }],
  ruger_mini: [service, { kind: 'mini', metal: M.stainless, h0: 190, al: 180, mag: { d: 58, len: 72, w: 22 } }], sks: [service, { kind: 'sks', m: M.wood, metal: M.dark, h0: 210, al: 190 }],
  '1895sbl': [lever, { kind: 'marlin', metal: M.stainless, m: { ...M.laminate, hex: 0x66635e }, loop: true, sights: 'ghost', style: 'pistol', pad: M.rubber, br: 10, bore: 5.8, title: '1895' }], marlin_336_3030: [lever, { kind: 'marlin', style: 'pistol', pad: M.rubber, check: true, title: '336' }], marlin_9a: [lever, { kind: 'marlin', style: 'pistol', pad: M.rubber, half: true, br: 7.6, bore: 3, fl: 190, title: '39A' }],
  winchester_94_3030: [lever, { kind: 'win', bands: true, title: '94' }], rossi_r92_357_16: [lever, { kind: 'win', bands: true, title: 'R92' }], rossi_r92_357_20: [lever, { kind: 'win', bands: true, title: 'R92', fl: 230 }], rossi_r92_44_16: [lever, { kind: 'win', bands: true, metal: M.stainless, title: 'R92', bore: 5.4 }], rossi_r92_44_20: [lever, { kind: 'win', bands: true, metal: M.stainless, title: 'R92', fl: 230, bore: 5.4 }],
  henry_big_boy: [lever, { kind: 'brass', recM: M.brass, octagon: true, br: 10, capM: M.brass, bands: true, title: 'HENRY' }], henry_golden_boy: [lever, { kind: 'brass', recM: M.brass, octagon: true, br: 8.6, bore: 3, capM: M.brass, title: 'HENRY' }], uberti_1873: [lever, { kind: 'brass', recM: { hex: 0x7c7a74, kind: 'cased', edge: 1.15 }, octagon: true, br: 9.6, title: '1873' }],
  rio_bravo: [lever, { kind: 'marlin', m: M.poly, br: 7.4, bore: 3, bands: true, title: 'RIO BRAVO', pad: M.rubber }], browning_blr: [lever, { kind: 'blr', m: M.poly, tube: false, style: 'pistol', pad: M.rubber, check: true }], bbgun: [lever, { kind: 'bb', recM: M.gray, m: M.wood, br: 8.4, bore: 2.4, bands: true, title: 'BB', half: true, fl: 170 }],
  ruger_1022: [rimfire, { mag: {}, title: '10/22' }], ruger_1022_auto: [rimfire, { mag: { len: 96, d: 48, curve: .45, w: 20, ribs: 1 }, title: '10/22', m: M.laminate }], marlin60: [rimfire, { m: M.walnut, tube: true, title: 'M60' }], varmint_airgun: [rimfire, { m: M.poly, air: true, title: '.177', pad: M.rubber, fore: 150 }],
  rossi_gallery: [gallery, {}], sharps: [sharps, {}],
  rifle_flintlock: [musket, { kind: 'musket', h0: 100 }], carbine_flintlock: [musket, { kind: 'carbine', trim: M.brass, h0: 60 }], carbine_flintlock_double: [musket, { kind: 'double', m: M.wood, metal: M.gray, trim: M.gray, h0: 80 }], longrifle_flintlock: [musket, { kind: 'long', m: { ...M.birch, hex: 0xa0622e }, metal: M.blued, trim: M.brass, octagon: true, h0: 20, br: 10, bore: 5.6 }],
  blunderbuss: [musket, { kind: 'blunder', m: M.wood, metal: M.brass, trim: M.brass, h0: 170 }],
  rifle_22: [pipeGun, { r: 7 }], rifle_38: [pipeGun, { r: 9 }], rifle_44: [pipeGun, { r: 10.5 }], rifle_45_410: [pipeGun, { r: 12 }], pipe_shotgun: [pipeGun, { r: 14 }], pipe_double_shotgun: [pipeGun, { r: 13.5, pipes: 2 }],
  pamd68: [pamd, { bipod: true }], pamd68mountable: [pamd, { pintle: true }], pamd68rubik: [pamd, { bipod: true, rubik: true }], pamd71z: [pamd, { scope: true, short: true, title: 'PA md.71Z' }],
};
