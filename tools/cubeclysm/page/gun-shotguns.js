// Shotguns, drawn in millimetres (gun-draw.js): pumps, autoloaders, break-actions, bullpups and
// the under-barrel guns.
import {
  M, bar, block, checker, cuts, disc, finish, flat, grooves, gun, hold, line, loft, onL, onR, pin, poly, port, rect, rod, shade, side, steel, text,
} from './gun-draw.js';
import { bipod, boltHandle, butt, flip, foregrip, grip, guard, leaf, mag, post, rail, sling, trigger } from './gun-parts.js';
import { stock } from './gun-rifles.js';

const tint = (m, k) => ({ ...m, hex: shade(m.hex, k) });

/**
 * Pumps and autoloaders over a tube magazine. spec: m (furniture), metal, pump (bool), tube
 * (where the magazine cap is, from the muzzle), r (barrel radius), rib, sights: 'bead' | 'ghost' |
 * 'rifle', shape: 'rem' | 'moss' | 'ithaca' | 'a5' | 'benelli' | 'win97', stock: 'butt' | 'tac' (pistol
 * grip on a full stock) | 'm4' | 'birds' (bird's head grip), shield, box (detachable magazine), bayonet.
 */
export function repeater(p, s) {
  const c = gun(p, s), L = c.L, m = s.m ?? M.walnut, st = s.metal ?? M.blued, r = s.r ?? 11.5, bay = s.bayonet ?? 0, sh = s.shape ?? 'rem';
  const back = { butt: 330, tac: 300, m4: 250, birds: 128 }[s.stock ?? 'butt'], e = L - back, f = e - (s.al ?? 205), t0 = s.tube ?? f - 300, ty = -r - 15;
  bar(c, 'barrel', st, 0, 0, f + 6, r, { n: 14, r1: r + 2, open: r * .8 });
  if (s.rib) { side(c, 'vent rib', 7, tint(st, .85), [[4, r + 2], [f + 2, r + 2], [f + 2, r + 6], [4, r + 6]], { bev: 0 }); for (let i = 0; i <= 8; i++) { const z = 8 + ((f - 16) * i) / 8; block(c, 'rib post', 5, tint(st, .85), z, r - 1, z + 8, r + 3, { bev: 0 }); } }
  const top = r + (s.rib ? 6 : 0);
  if (!s.box) { bar(c, 'magazine tube', st, ty, t0, f + 4, 12.4, { n: 14 }); bar(c, 'magazine cap', tint(st, 1.25), ty, t0 - 16, t0 + 3, 13.6, { n: 14, ribs: 4 }); block(c, 'barrel lug', 12, st, t0 + 4, ty, t0 + 26, 0); }
  else bar(c, 'pump guide tube', st, ty, f - 270, f + 4, 11, { n: 14 });
  // Forend: a ribbed pump, or the long handguard of an autoloader.
  const pump = s.pump !== false, h1 = pump ? f - (s.gap ?? 62) : f + 1, h0 = h1 - (pump ? s.pl ?? 168 : s.pl ?? 250);
  if (pump) loft(c, 'pump forend', m, [[h0, ty + 16, ty - 17, 36, .6], [h0 + 10, ty + 20, ty - 21, 46, .62], [h1 - 12, ty + 20, ty - 21, 46, .62], [h1, ty + 16, ty - 17, 38, .6]], { marks: [s.knurl ? checker([[h0 + 22, ty + 12], [h1 - 22, ty + 12], [h1 - 22, ty - 14], [h0 + 22, ty - 14]]) : cuts(h0 + 16, ty - 18, h1 - 16, ty + 16, 13, { m: .7, fill: .36 })] });
  else loft(c, 'handguard', m, [[h0, 0, ty - 13, 36, .6], [h0 + 16, 4, ty - 17, 46, .62], [h1 - 40, 6, ty - 17, 48, .62], [h1, 6, ty - 13, 44, .55]], { marks: [s.knurl ? checker([[h0 + 40, ty + 14], [h1 - 40, ty + 16], [h1 - 50, ty - 10], [h0 + 50, ty - 10]]) : grooves(h0 + 24, ty - 10, h1 - 20, ty + 14, 4, .68)] });
  if (pump) for (const x of [-11, 11]) rod(c, 'action bar', M.bare, [x, ty + 8, h1 - 4], [x, ty + 8, f + 4], 2.6, { n: 4 });
  // Receivers.
  const bot = ty - 15, tt = r + 7, P = [onR(port(f + 66, -8, f + 140, 11)), pin(e - 62, bot + 14, 2.8), pin(e - 104, bot + 14, 2.8), onL(text((f + e) / 2, 2, 11, s.title ?? '', 1.65))];
  const shapes = {
    rem: [[f, bot + 2, 3], [f, tt, 3], [e - 40, tt, 8], [e - 8, 6, 12], [e, 3], [e, bot + 6], [e - 30, bot]],
    moss: [[f, bot + 2, 3], [f, tt, 3], [e - 20, tt, 14], [e, 5, 5], [e, bot + 6], [e - 30, bot]],
    ithaca: [[f, bot + 6, 6], [f, tt, 3], [e - 60, tt, 10], [e - 12, 5, 14], [e, 3], [e, bot + 6], [e - 60, bot, 6]],
    a5: [[f, bot + 2, 3], [f, tt + 1, 3], [e - 26, tt + 3, 3], [e - 6, tt - 10, 14], [e, -6, 5], [e, bot + 6], [e - 30, bot]],
    benelli: [[f, bot + 2, 3], [f, tt, 3], [e - 50, tt - 1, 14], [e, 4, 6], [e, bot + 8], [e - 60, bot - 2, 6]],
    win97: [[f, bot + 2, 3], [f, tt, 3], [e - 54, tt, 6], [e - 30, 6, 8], [e, 4], [e, bot + 6], [e - 30, bot]],
  };
  side(c, 'receiver', s.w ?? 36, s.recM ?? st, shapes[sh], { marks: sh === 'ithaca' ? P.slice(1) : P, bev: 5 });
  if (!pump || s.semi) rod(c, 'charging handle', M.bare, [14, 2, f + 124], [36, 4, f + 128], 5, { n: 8 });
  if (sh === 'win97') side(c, 'hammer', 10, tint(st, 1.25), [[e - 40, 4], [e - 26, 2], [e - 20, 20, 3], [e - 6, 28, 2], [e - 9, 34, 2], [e - 30, 28, 5]], { bev: 1 });
  if (s.box) mag(c, f + 14, bot + 4, { d: 72, len: 120, w: 30, m: M.polyDark, ribs: 2, ...s.box });
  guard(c, e - 86, e - 20, bot + 1, { d: 30, w: 13, m: s.guardM ?? tint(st, .85), front: 12, rear: 10, t: 3.4 });
  // Stock.
  const y0 = 3, hs = -bot - 2;
  if (s.stock === 'tac') {
    grip(c, 'hk', e - 14, bot + 6, m); loft(c, 'buttstock', m, [[e - 2, 3, bot + 6, 32, .55], [e + 60, -2, bot - 2, 34, .6], [e + 130, -4, -74, 40, .6], [L - 18, -8, -138, 42, .6]]); side(c, 'butt pad', 43, M.rubber, [[L - 19, -7, 4], [L, -9, 6], [L, -140, 6], [L - 19, -139, 4]]);
  } else if (s.stock === 'm4') { grip(c, 'hk', e - 14, bot + 6, m); block(c, 'stock hinge', 32, M.dark, e - 2, bot + 8, e + 16, 6); stock(c, 'm4', e + 10, m); }
  else if (s.stock === 'birds') { side(c, 'grip', 35, m, [[e - 2, 3, 4], [e + 34, -4, 14], [L - 10, -62, 14], [L, -92, 10], [L - 26, -104, 12], [L - 50, -96, 12], [e + 30, -58, 20], [e - 2, bot + 4]], { bev: 6, marks: [checker([[e + 34, -22], [L - 26, -62], [L - 40, -84], [e + 32, -48]], 4)] }); hold(c, e + 62, -56); }
  else butt(c, e, L, m, { y0, h0: Math.min(46, hs), w: 41, heel: -40, toe: -164, pad: s.pad ?? M.rubber, padW: s.pad ? 5 : 18, style: s.style ?? 'pistol', check: s.check !== false });
  // Sights and the rest.
  if (s.sights === 'ghost') { post(c, 14, top - 1, 15, { foot: 26 }); rail(c, f + 8, e - 56, tt - 1, { h: 7 }); side(c, 'ghost ring', 18, M.dark, [[e - 76, tt + 4], [e - 58, tt + 4], [e - 58, tt + 26, 5], [e - 76, tt + 26, 5]]); }
  else if (s.sights === 'rifle') { post(c, 14, top - 1, 13, { foot: 26 }); leaf(c, f - 60, f - 24, r, 10); }
  else rod(c, 'front bead', M.brass, [0, top - 1, 8], [0, top + 4, 8], 2.8);
  if (s.shield) side(c, 'heat shield', r * 2 + 9, tint(st, 1.12), [[60, -2], [h0 - 6 + 120, -2], [h0 - 6 + 120, r + 5, 4], [60, r + 5, 4]], { marks: [cuts(70, 2, h0 + 106, r + 1, 12, { m: .3, fill: .55 })], bev: 5 });
  if (s.shells) { block(c, 'shell carrier', 4, M.dark, f + 20, -36, e - 60, -8, { x: -21 }); for (let i = 0; i < 5; i++) { const z = f + 32 + i * 22; rod(c, 'spare shell', { ...M.red, kind: 'flat', hex: 0xa82c22 }, [-31, -44, z], [-31, 8, z], 9.4, { n: 10 }); rod(c, 'shell head', M.brass, [-31, -54, z], [-31, -43, z], 9.8, { n: 10 }); } }
  if (s.bayonet) { /* the 1917 sword bayonet on its lug, ahead of the muzzle */ block(c, 'bayonet lug', 30, st, 26, -44, 82, 4, { marks: [cuts(34, -36, 76, 0, 3, { m: .4 })] }); side(c, 'bayonet handle', 22, M.walnut, [[20, -58, 4], [124, -58, 4], [124, -34, 4], [20, -34, 4]], { marks: [line([[50, -58], [50, -34]], .5, 2), line([[90, -58], [90, -34]], .5, 2)] }); side(c, 'bayonet guard', 26, M.dark, [[12, -62], [22, -62], [22, -12], [12, -12]]); side(c, 'bayonet blade', 5, M.stainless, [[14, -56], [14, -38], [-416, -39], [-430, -46], [-410, -55]], { bev: 1.6, marks: [line([[4, -45], [-380, -45]], .7, 3)] }); }
  if (s.slings !== false && !s.stock) { sling(c, L - 80, -140); if (!s.box) sling(c, t0 - 4, ty - 12); }
  finish(c);
}

/**
 * Break actions. spec: n (barrels), layout: 'side' | 'over' | 'triple' | 'combo' | 'single', r, m, metal, recM,
 * hammers, short (a cut stock), vent, octagon, style, scroll (engraving), exo (Exodii heavy pieces).
 */
export function breakOpen(p, s) {
  const c = gun(p, s), L = c.L, m = s.m ?? M.walnut, st = s.metal ?? M.blued, rm = s.recM ?? st, r = s.r ?? 11.6, lay = s.layout, back = s.back ?? 340, e = L - back, f = e - 74;
  const at = { side: [[-r, 0], [r, 0]], over: [[0, 0], [0, -r * 2]], triple: [[-r, 0], [r, 0], [0, -r * 1.75]], combo: [[-r, -r * 1.75], [r, -r * 1.75], [0, 0]], single: [[0, 0]] }[lay];
  const low = Math.min(...at.map((q) => q[1])) - r, wide = Math.max(...at.map((q) => q[0])) * 2 + r * 2;
  at.forEach(([x, y], i) => { const small = lay === 'combo' && i === 2, rr = small ? r * .82 : r; bar(c, `barrel${i}`, st, y, 0, f + 6, rr, { x, n: s.octagon ? 8 : 14, r1: rr * 1.14, open: small ? 3.9 : rr * .8 }); });
  if (lay === 'side') side(c, 'barrel rib', 7, tint(st, .8), [[2, r * .5], [f, r * .7], [f, r + 2], [2, r + 1]], { bev: 0 });
  if (lay === 'over' && s.vent) { side(c, 'vent rib', 7, tint(st, .8), [[3, r + 2], [f + 4, r + 3], [f + 4, r + 7], [3, r + 6]], { bev: 0 }); for (let i = 0; i <= 8; i++) { const z = 6 + ((f - 14) * i) / 8; block(c, 'rib post', 5, tint(st, .8), z, r - 1, z + 8, r + 4, { bev: 0 }); } }
  if (lay === 'over') block(c, 'barrel web', r * 1.1, tint(st, .8), 30, -r * 1.35, f, -r * .65, { bev: 0 });
  rod(c, 'front bead', M.brass, [0, r + (s.vent ? 5 : 0), 8], [0, r + (s.vent ? 10 : 4), 8], 2.8);
  // Forend iron and wood.
  const h0 = f - (s.fl ?? 230), w = Math.max(40, wide * .92);
  loft(c, 'forend', m, [[h0, low + r * .8, low - 6, w * .66, .6], [h0 + 18, low + r * 1.1, low - 12, w * .9, .62], [f - 26, low + r * 1.3, low - 15, w, .6], [f - 1, low + r * 1.3, low - 13, w * .94, .55]], { marks: s.check === false ? [] : [checker([[h0 + 40, low + r * .7], [f - 30, low + r * .9], [f - 40, low - 9], [h0 + 50, low - 7]])] });
  // Action body: the rounded breech balls, the fences, top lever, engraving.
  const b = low - 13;
  side(c, 'receiver', Math.max(36, wide * .96), rm, [[f, b, 4], [f, 6], [f + 44, 8], [f + 48, r + 5, 5], [f + 60, r + 4, 6], [e + 4, 6, 12], [e + 14, 2], [e + 10, -34], [e - 30, b - 2, 6]], { bev: 5, marks: [pin(f + 14, b + 10, 4), pin(e - 24, b + 12, 2.6), line([[f + 46, 6], [f + 46, b + 2]], .55), ...(s.scroll ? [line([[f + 14, -8], [f + 26, -2], [f + 38, -12], [f + 26, -20], [f + 18, -14]], .5), line([[f + 52, -6], [e - 14, -4], [e - 8, -16], [f + 58, -20], [f + 52, -6]], .55)] : [])] });
  side(c, 'top lever', 9, tint(rm, .85), [[f + 54, r + 2], [f + 66, r + 2], [e + 22, 9, 3], [e + 22, 4], [f + 70, r - 4]], { bev: 1 });
  if (s.hammers) for (const x of at.length > 1 ? [-15, 15] : [0]) side(c, 'hammer', 8, tint(st, 1.25), [[f + 50, 0], [f + 64, -2], [f + 68, 20, 3], [f + 82, 30, 2], [f + 78, 35, 2], [f + 58, 28, 5]], { x, bev: 1 });
  guard(c, f + 26, e + 6, b, { d: 29, w: 11, m: st, front: 14, rear: 12, t: 3 }); if (at.length > 1) trigger(c, f + 48, b, 18);
  // Stock.
  if (s.short) { side(c, 'grip', 35, m, [[e + 6, 4], [e + 30, 0, 12], [L - 8, -66, 12], [L, -90, 8], [L - 22, -108, 10], [L - 52, -100, 12], [e + 40, -60, 20], [e + 8, b + 4]], { bev: 6, marks: [checker([[e + 34, -20], [L - 24, -68], [L - 38, -88], [e + 38, -48]], 4)] }); hold(c, e + 56, -52); }
  else if (s.wire) {
    side(c, 'grip', 33, m, [[e - 6, 2], [e + 12, 2, 8], [e + 32, -26, 10], [e + 66, -100, 6], [e + 60, -110, 6], [e + 26, -108, 6], [e + 2, -50, 12], [e - 12, b + 2]], { bev: 5, marks: [checker([[e + 6, -36], [e + 28, -32], [e + 54, -94], [e + 32, -98], [e + 14, -58]], 4)] }); hold(c, e + 28, -58);
    for (const x of [-wide / 2 - 4, wide / 2 + 4]) rod(c, 'collapsed stock wire', M.bare, [x, -r, 60], [x, -r, e + 30], 3); rod(c, 'stock butt wire', M.bare, [-wide / 2 - 4, -r, e + 30], [wide / 2 + 4, -r, e + 30], 3); for (const x of [-wide / 2 - 4, wide / 2 + 4]) rod(c, 'stock butt wire', M.bare, [x, -r, e + 30], [x, -r + 34, e + 44], 3);
    side(c, 'ladder sight', 16, M.dark, [[f - 34, r], [f - 24, r], [f - 24, r + 40, 3], [f - 34, r + 40, 3]], { holes: [[[f - 31, r + 8], [f - 27, r + 8], [f - 27, r + 35], [f - 31, r + 35]]], bev: 1 });
  } else butt(c, e + 6, L, m, { y0: 3, h0: Math.min(46, -b), w: 41, heel: -42, toe: -164, style: s.style ?? 'pistol', pad: s.pad ?? M.rubber, padW: 14, check: s.check !== false });
  finish(c);
}

/** Bullpup shotguns: KSG (twin tubes), DP-12 (twin barrels), TS12 (three rotating tubes). */
export function bullShot(p, s) {
  const c = gun(p, s), L = c.L, k = s.kind, m = M.poly, d = M.polyDark, st = M.dark, f = 150, two = k === 'dp12', dn = two ? -30 : -28;
  if (two) for (const x of [-13, 13]) bar(c, 'barrel', st, 2, 0, f + 200, 11.5, { x, n: 14, open: 9.2 }); else bar(c, 'barrel', st, 0, 0, f + 200, 11.8, { n: 14, open: 9.4 });
  for (const x of k === 'ts12' ? [-20, 0, 20] : [-13, 13]) bar(c, 'magazine tube', M.black, dn - (k === 'ts12' && x ? -4 : 0), 34, f + 220, k === 'ts12' ? 13 : 12.5, { x, n: 14 });
  block(c, 'muzzle plate', two ? 58 : k === 'ts12' ? 66 : 54, st, 30, dn - 15, 46, 16, { bev: 5 });
  side(c, 'body', two ? 62 : 54, m, [[f + 70, -48, 6], [f + 70, 20, 5], [L - 100, 30, 8], [L - 12, 26, 12], [L - 8, -98, 9], [L - 60, -106, 10], [L - 120, -72, 24], [f + 190, -58, 6], [f + 90, -54, 5]], { bev: 9, marks: [line([[f + 80, -8], [L - 20, -6]], .66, 1.8), k === 'ksg' ? rect(L - 220, -70, L - 130, -54, .5) : onR(port(L - 190, 0, L - 120, 18)), pin(f + 100, -34, 4), pin(L - 40, -50, 4), text(f + 230, 8, 13, s.title, 1.6), ...(k === 'ts12' ? [cuts(L - 180, -50, L - 50, -20, 4, { m: .7, fill: .3, lean: 10 })] : [])] });
  if (k === 'ts12') side(c, 'forend', 72, d, [[60, -50, 6], [70, -8, 6], [f + 74, -8], [f + 74, -52, 6]], { bev: 8, marks: [cuts(80, -44, f + 60, -16, 5, { m: .66, fill: .4, lean: 8 })] });
  else { loft(c, 'pump forend', d, [[64, -12, -50, 56, .5], [76, -8, -54, two ? 72 : 64, .5], [f + 34, -8, -54, two ? 72 : 64, .5], [f + 44, -12, -50, 56, .5]], { marks: [cuts(84, -48, f + 26, -14, 9, { m: .66, fill: .4 })] }); foregrip(c, 104, -52, d, 80); }
  rail(c, 40, L - 120, two ? 20 : 18, { h: 10 });
  grip(c, 'hk', f + 116, -52, d); guard(c, f + 64, f + 122, -53, { d: 34, w: 13, m: d, front: 10 });
  flip(c, 66, two ? 28 : 26); flip(c, f + 200, two ? 28 : 26); side(c, 'butt pad', 52, M.rubber, [[L - 12, 24, 5], [L, 20, 6], [L, -94, 8], [L - 12, -99, 5]]);
  finish(c);
}

/** SRM 1216: a fat four-tube magazine that turns under the barrel. */
export function srm(p, s) {
  const c = gun(p, s), L = c.L, e = L - 240, f = e - 200, m = M.poly;
  bar(c, 'barrel', M.dark, 0, 0, f, 11.8, { n: 14, open: 9.4 });
  side(c, 'receiver', 46, m, [[f - 110, -18, 5], [f - 104, 26, 6], [e - 8, 28, 6], [e, 18, 6], [e, -36], [e - 70, -46, 5], [f + 60, -40], [f + 50, -18]], { bev: 6, marks: [onR(port(f + 70, -6, f + 146, 14)), text(f + 20, 4, 12, 'SRM 1216', 1.6), pin(e - 20, -14, 4)] });
  const y = -48; for (const [dx, dy] of [[-15, 0], [15, 0], [0, 15], [0, -15]]) bar(c, 'magazine tube', M.black, y + dy, f - 300, f + 44, 13.5, { x: dx, n: 14 });
  for (const z of [f - 304, f - 140, f + 34]) bar(c, 'magazine ring', M.gray, y, z, z + 14, 31, { n: 16 }); bar(c, 'magazine hub', M.dark, y, f - 316, f - 300, 14, { n: 8 });
  rail(c, f - 100, e - 20, 26); grip(c, 'hk', e - 60, -42, m); guard(c, e - 116, e - 54, -43, { d: 32, w: 13, m }); for (const x of [-22, 22]) rod(c, 'charging handle', M.dark, [x, 12, f + 40], [x * 1.7, 12, f + 40], 5.4, { n: 8 });
  flip(c, f - 80, 33); flip(c, e - 44, 33); stock(c, 'm4', e, m); finish(c);
}

/** The revolving shotgun: a shotgun barrel on a fist-sized six-shot cylinder. */
export function revolving(p, s) {
  const c = gun(p, s), L = c.L, st = M.dark, w = M.walnut, e = L - 210, cy = -26, z0 = e - 100, z1 = e - 22;
  bar(c, 'barrel', st, 0, 0, z0, 11.8, { n: 14, r1: 13, open: 9.4 }); loft(c, 'forend', w, [[z0 - 150, -6, -34, 34, .6], [z0 - 138, -4, -40, 44, .6], [z0 - 20, -4, -46, 46, .6], [z0 - 8, -8, -42, 38, .6]], { marks: [cuts(z0 - 128, -38, z0 - 26, -10, 8, { m: .72, fill: .35 })] });
  side(c, 'frame', 22, st, [[z0 - 12, cy - 38, 4], [z0 - 12, 24, 4], [e, 24, 6], [e + 18, 0, 10], [e + 14, cy - 32], [e - 20, cy - 44, 6]], { holes: [[[z0 - 1, cy - 33], [z1 + 1, cy - 33], [z1 + 1, 16], [z0 - 1, 16]]], marks: [pin(e - 8, 4, 3), pin(e, cy - 24, 3)] });
  bar(c, 'cylinder', M.gray, cy, z0, z1, 37, { n: 18 }); for (let i = 0; i < 6; i++) { const a = ((i + .5) / 6) * Math.PI * 2, x = Math.cos(a), y = Math.sin(a); rod(c, 'cylinder flute', M.dark, [x * 36, cy + y * 36, z0 - .5], [x * 36, cy + y * 36, z0 + 46], 5, { n: 6, r1: 3 }); rod(c, 'chamber', M.hole, [x * 25, cy + y * 25, z0 - .6], [x * 25, cy + y * 25, z0 + 1], 9.5, { n: 10 }); }
  side(c, 'hammer', 10, M.bare, [[e - 6, 12], [e + 8, 8], [e + 12, 24, 3], [e + 26, 32, 2], [e + 22, 37, 2], [e, 30, 5]], { bev: 1 }); guard(c, e - 52, e + 8, cy - 43, { d: 30, w: 11, m: st });
  side(c, 'grip', 33, w, [[e + 2, cy - 36], [e + 16, 4, 6], [e + 30, 4, 8], [e + 38, -30, 12], [e + 62, -128, 6], [e + 54, -138, 6], [e + 22, -134, 6], [e + 10, -90, 14]], { bev: 5, marks: [checker([[e + 14, -58], [e + 38, -56], [e + 54, -122], [e + 30, -124]], 4)] }); hold(c, e + 32, -88);
  side(c, 'stock', 34, w, [[e + 26, -2, 5], [L - 14, -8, 5], [L - 14, -104, 6], [e + 36, -38, 14]], { bev: 7 }); side(c, 'butt pad', 35, M.rubber, [[L - 15, -7, 4], [L, -8, 5], [L, -106, 5], [L - 15, -105, 4]]); rod(c, 'front bead', M.brass, [0, 10, 8], [0, 16, 8], 2.8); finish(c);
}

/** M26 MASS (straight-pull bolt, box magazine), Masterkey and the over-under Hub-style twin. */
export function under(p, s) {
  const c = gun(p, s), L = c.L, k = s.kind, st = M.dark, m = M.poly;
  if (k === 'mass') {
    const alone = s.alone, e = alone ? L - 210 : L - 60, f = e - 170;
    bar(c, 'barrel', st, 0, 0, f + 8, 12, { n: 14, open: 9.4 }); bar(c, 'breacher', M.black, 0, 0, 26, 15, { n: 10, ribs: 8, open: 9.4 });
    side(c, 'receiver', 38, M.black, [[f, -22, 4], [f, 22, 5], [e, 22, 5], [e, -30, 5], [f + 90, -34, 4]], { bev: 5, marks: [onR(port(f + 40, 0, f + 112, 16)), pin(f + 14, -8, 3), text(f + 60, -14, 8, 'M26', 1.7)] }); rail(c, f - 4, e - 6, 21); rail(c, f - 60, f, 12, { h: 8 }); if (f > 100) { block(c, 'forend', 34, m, f - 64, -20, f + 1, 14, { marks: [cuts(f - 56, -12, f - 8, 4, 2, { m: .4 })], bev: 5 }); }
    rod(c, 'bolt handle', M.bare, [-16, 8, f + 80], [-44, 10, f + 82], 5.6, { n: 8 }); mag(c, f + 26, -28, { d: 74, len: 84, w: 31, m: M.polyDark, ribs: 2 }); grip(c, 'ar', e - 40, -28, m); guard(c, f + 104, e - 34, -30, { d: 30, w: 12, m: st });
    if (alone) { stock(c, 'm4', e, m); flip(c, e - 24, 29); flip(c, f - 40, 20); }
  } else if (k === 'key') {
    const e = L, f = e - 150; bar(c, 'barrel', st, 0, 0, f + 6, 11.6, { n: 14, open: 9.2 }); bar(c, 'magazine tube', st, -27, 34, f + 6, 12.4, { n: 14 }); bar(c, 'magazine cap', M.gray, -27, 22, 38, 13.4, { n: 14, ribs: 4 });
    loft(c, 'pump forend', m, [[70, -10, -44, 38, .6], [82, -6, -48, 48, .6], [f - 30, -6, -48, 48, .6], [f - 18, -10, -44, 38, .6]], { marks: [cuts(90, -44, f - 38, -12, 9, { m: .68, fill: .4 })] });
    side(c, 'receiver', 36, M.black, [[f, -42, 4], [f, 18, 4], [e - 10, 18, 5], [e, 8, 6], [e, -40, 4]], { bev: 5, marks: [onR(port(f + 34, -8, f + 100, 11)), pin(e - 24, -30, 3), pin(e - 60, -30, 3)] }); guard(c, e - 74, e - 12, -41, { d: 30, w: 12, m: st }); for (const z of [12, f + 20]) side(c, 'barrel clamp', 30, M.gray, [[z, 6], [z + 26, 6], [z + 26, 34, 5], [z, 34, 5]], { holes: [[[z + 7, 16], [z + 19, 16], [z + 19, 28], [z + 7, 28]]] }); hold(c, e - 80, -30);
  } else {
    const e = L - 40; for (const x of [-12.5, 12.5]) bar(c, 'barrel', st, 0, 0, e - 60, 12, { x, n: 14, open: 9.4 }); block(c, 'barrel web', 26, st, 20, -13, 34, 15, { bev: 4 }); side(c, 'forend', 52, m, [[110, -20, 6], [116, 2], [e - 74, 2], [e - 74, -24, 6]], { bev: 7, marks: [cuts(124, -16, e - 84, -4, 7, { m: .66, fill: .4 })] });
    side(c, 'receiver', 50, M.black, [[e - 78, -30, 5], [e - 78, 16, 5], [e, 16, 6], [L, -4, 8], [L - 6, -34, 6]], { bev: 6, marks: [pin(e - 62, -14, 5), pin(e - 14, -14, 3)] }); rail(c, e - 74, e - 6, 15); grip(c, 'ar', e - 46, -30, m); guard(c, e - 98, e - 40, -31, { d: 30, w: 12, m: st });
  }
  finish(c);
}

/** Exodii Sapra: a stubby large-bore bolt gun in a wire-braced alloy stock, a box magazine, a great muzzle brake. */
export function sapra(p, s) {
  const c = gun(p, s), L = c.L, st = steel(0x565a4e), a = steel(0x8e959b), e = L - 280, f = e - 230;
  bar(c, 'barrel', st, 0, 90, f, 22, { n: 16, r1: 26 }); side(c, 'muzzle brake', 66, tint(st, .75), [[0, -28, 5], [96, -24, 4], [96, 24, 4], [0, 28, 5]], { bev: 7, marks: [cuts(12, -15, 84, 15, 3, { m: 0x0f1011, fill: .56 })] }); bar(c, 'bore', M.hole, 0, -.4, 2, 18, { n: 14 });
  side(c, 'receiver', 58, st, [[f, -36, 5], [f, 32, 6], [e - 30, 32, 8], [e, 14, 10], [e, -36, 5]], { bev: 7, marks: [onR(port(f + 50, -8, f + 160, 22)), pin(f + 20, 10, 4), pin(f + 20, -20, 4), pin(e - 20, -14, 4), onL(text(f + 110, 6, 15, "SAPRA '36", 1.7))] });
  boltHandle(c, e - 46, 8, { x: 26, out: 50, down: 40, knob: 12 }); mag(c, f + 36, -32, { d: 104, len: 104, w: 48, m: tint(st, .7), ribs: 2 }); grip(c, 'mg', e - 56, -32, { ...M.walnut, hex: 0x75603f }); guard(c, f + 152, e - 50, -34, { d: 34, w: 13, m: st });
  side(c, 'forend', 60, { ...M.walnut, hex: 0x75603f }, [[f - 150, -20, 8], [f - 146, -8], [f + 2, -8], [f + 2, -38, 6], [f - 130, -34, 10]], { bev: 9 });
  for (const x of [-16, 16]) { rod(c, 'stock strut', a, [x, 10, e - 6], [x, -4, L - 14], 6); rod(c, 'stock strut low', a, [x, -30, e - 6], [x, -112, L - 14], 6); } side(c, 'butt pad', 48, M.rubber, [[L - 18, 14, 6], [L, 12, 6], [L, -128, 6], [L - 18, -128, 6]]); post(c, 112, 21, 18); leaf(c, f + 6, f + 46, 31, 14, { w: 20 });
  finish(c);
}

const w = M.walnut, pl = M.poly;
export const SHOTGUNS = {
  remington_870: [repeater, { rib: true, title: '870', knurl: true }], remington_870_20: [repeater, { rib: true, title: '870 20GA', r: 10.6, m: M.wood, knurl: true }], remington_870_express: [repeater, { m: pl, metal: M.dark, title: '870', tube: 90, back: 320 }],
  mossberg_500: [repeater, { shape: 'moss', m: pl, metal: M.dark, title: 'M500', rib: true }], mossberg_500_20: [repeater, { shape: 'moss', m: M.wood, metal: M.black, title: 'M500', r: 10.6, rib: true, knurl: true }], mossberg_500_410: [repeater, { shape: 'moss', m: M.walnut, metal: M.black, title: '.410', r: 8.6, rib: true, w: 32, knurl: true }],
  mossberg_590: [repeater, { shape: 'moss', m: pl, metal: M.park, title: '590A1', tube: 46, shield: true, sights: 'ghost', shells: true }], mossberg_590m: [repeater, { shape: 'moss', m: pl, metal: M.dark, title: '590M', box: {}, sights: 'ghost' }], mossberg_590_shockwave: [repeater, { shape: 'moss', m: pl, metal: M.dark, title: '590', stock: 'birds', tube: 60, gap: 40, slings: false }],
  mossberg_930: [repeater, { shape: 'moss', m: pl, metal: M.dark, title: '930', pump: false, tube: 60 }], ithaca37: [repeater, { shape: 'ithaca', title: '37', rib: false }], winchester_1897: [repeater, { shape: 'win97', title: '1897', shield: true, bayonet: true, total: 1419, pad: M.blued, check: false, style: 'mil', note: 'Shown with its 17-inch sword bayonet fixed (a default part): the bayonet adds 430 mm to the official 989 mm.' }],
  browning_a5: [repeater, { shape: 'a5', title: 'A-5', pump: false, knurl: true }], remington_1100: [repeater, { shape: 'rem', title: '1100', pump: false, rib: true, knurl: true }],
  benelli_m4: [repeater, { shape: 'benelli', m: pl, metal: M.dark, title: 'M4', pump: false, stock: 'tac', sights: 'ghost', tube: 150, pl: 200 }], m1014: [repeater, { shape: 'benelli', m: pl, metal: M.dark, title: 'M1014', pump: false, stock: 'm4', sights: 'ghost', tube: 60, pl: 200 }], benelli_tsa: [repeater, { shape: 'benelli', m: M.polyDark, metal: M.black, title: 'M2', pump: false, stock: 'tac', sights: 'ghost', tube: 110, pl: 220 }], benelli_sa: [repeater, { shape: 'benelli', m: M.odDark, metal: M.black, title: 'SBE', pump: false, rib: true, knurl: true }],
  ksg: [bullShot, { kind: 'ksg', title: 'KSG' }], dp_12: [bullShot, { kind: 'dp12', title: 'DP-12' }], tavor_12: [bullShot, { kind: 'ts12', title: 'TS12' }], srm_1216: [srm, {}], revolver_shotgun: [revolving, {}],
  shotgun_s: [breakOpen, { layout: 'single', hammers: true, check: false, pad: M.dark }], shotgun_d: [breakOpen, { layout: 'side', recM: { hex: 0x7c7a74, kind: 'cased', edge: 1.15 }, style: 'straight', pad: M.dark }], browning_citori_20: [breakOpen, { layout: 'over', r: 10.6, vent: true, recM: M.stainless, scroll: true }], shotgun_triple: [breakOpen, { layout: 'triple', recM: M.nickel, metal: M.dark, short: true, back: 150, fl: 190, scroll: true }], combination_gun: [breakOpen, { layout: 'combo', recM: M.stainless, scroll: true, r: 11 }],
  masterkey: [under, { kind: 'key', L: 420, note: 'Drawn at 420 mm, its 254 mm barrel with receiver and trigger: the official 100 mm is the mount alone.' }], u_shotgun: [under, { kind: 'twin', L: 480, note: 'Drawn at 480 mm, its 419 mm barrels with breech and grip: the official 90 mm is the mount alone.' }], m26_mass: [under, { kind: 'mass' }], m26_mass_standalone: [under, { kind: 'mass', alone: true }],
  brogyaga: [breakOpen, { layout: 'over', r: 16, octagon: true, m: { ...w, hex: 0x75603f }, metal: steel(0x565a4e), recM: steel(0x6a6e60), back: 300, fl: 230 }], brogyeki: [breakOpen, { layout: 'over', r: 16, octagon: true, m: { ...w, hex: 0x75603f }, metal: steel(0x565a4e), recM: steel(0x6a6e60), wire: true, back: 76, fl: 130 }],
  sapra: [sapra, {}],
};
