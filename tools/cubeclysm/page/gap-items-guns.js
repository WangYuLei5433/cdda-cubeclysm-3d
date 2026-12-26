// Guns the main gun set (guns.js) left out: older items that still turn up in saves. They reuse its
// builders (gun-*.js, only imported); each line is [id, builder, spec, note].
import { COPPER, DARK, STEEL, bk, gl, gw, me, pl, recipes, wd } from './gap-items-kit.js';
import { M, bar, block, cuts, disc, finish, glow, gun, hold, line, loft, onL, onR, pin, poly, port, rod, shade, side, steel, text } from './gun-draw.js';
import { butt, grip, guard, leaf, mag, post, rail, winged } from './gun-parts.js';
import { AUTOS } from './gun-autos.js';
import { CLASSICS } from './gun-classics.js';
import { HEAVY } from './gun-heavy.js';
import { ODD } from './gun-odd.js';
import { PISTOLS } from './gun-pistols.js';
import { REVOLVERS } from './gun-revolvers.js';
import { RIFLES } from './gun-rifles.js';
import { SHOTGUNS } from './gun-shotguns.js';

const tint = (m, k) => ({ ...m, hex: shade(m.hex, k) });
const RIV = { up: steel(0x3a4350), lo: poly(0x23272e), accent: 0x3aa0d0 };
const as = (t, id, o) => [t[id][0], { ...t[id][1], ...o }];

/** PPSh-41: slotted jacket with its slanted muzzle, the hinged receiver, the drum, the club stock. */
function ppsh(p, s) {
  const c = gun(p, s), L = c.L, st = M.blued, w = M.birch, f = 270, e = L - 330;
  bar(c, 'barrel', M.gray, 0, 14, f, 8, { n: 12, open: 4 }); side(c, 'barrel jacket', 34, st, [[0, -4, 3], [22, 20, 4], [f + 6, 20], [f + 6, -18], [10, -18, 4]], { bev: 7, marks: [cuts(40, -8, f - 14, 8, 5, { m: 0x111214, fill: .6 }), line([[12, -12], [f, -12]], .6, 1.4)] });
  side(c, 'receiver', 38, st, [[f, -20, 3], [f, 21, 5], [e - 6, 21, 8], [e + 8, 8, 8], [e + 8, -20, 3]], { bev: 8, marks: [onR(port(f + 60, 6, f + 124, 19)), line([[f + 8, -4], [e, -4]], .6, 1.6), pin(f + 12, -10, 4)] });
  winged(c, 34, 20, 20, { hood: true, w: 13 }); leaf(c, f + 22, f + 62, 21, 12); rod(c, 'cocking handle', M.bare, [16, 4, f + 118], [40, 4, f + 118], 5.6, { n: 8 });
  disc(c, 'drum', M.dark, f + 58, -74, 74, -20, 20, 22); disc(c, 'drum face', tint(M.dark, 1.25), f + 58, -74, 50, -23, 23, 18); disc(c, 'drum hub', M.gray, f + 58, -74, 12, -26, 26, 10);
  loft(c, 'stock', w, [[f + 94, -8, -34, 38, .5], [e - 60, -8, -40, 40, .5], [e + 10, 2, -38, 36, .5], [e + 60, -14, -56, 34, .6], [e + 130, -18, -86, 36, .6], [L - 6, -26, -140, 42, .6]]); side(c, 'butt plate', 43, M.gray, [[L - 7, -25, 4], [L, -28, 4], [L, -142, 4], [L - 7, -141, 4]]);
  guard(c, e - 88, e - 22, -36, { d: 32, w: 12, m: st, front: 12, rear: 10 }); hold(c, e + 20, -44); finish(c);
}
/** American-180: a long thin barrel, wooden furniture and the flat pan magazine on top of the receiver. */
function a180(p, s) {
  const c = gun(p, s), L = c.L, st = M.blued, w = M.walnut, f = 400, e = L - 270;
  bar(c, 'barrel', st, 0, 0, f + 4, 7, { n: 12, r1: 9, open: 3 }); post(c, 16, 6, 14, { foot: 22, w: 5 });
  side(c, 'receiver', 36, st, [[f, -26, 4], [f, 18, 5], [e, 18, 6], [e + 4, -26, 4]], { bev: 6, marks: [onR(port(f + 60, -8, f + 100, 6)), onL(text(f + 110, -10, 10, 'AMERICAN 180', 1.7)), pin(e - 16, -14, 3)] });
  for (const [y0, y1, r, m] of [[17, 23, 40, M.gray], [23, 44, 80, M.dark], [44, 48, 66, tint(M.dark, 1.3)], [48, 55, 15, M.bare]]) rod(c, 'pan magazine', m, [0, y0, f + 82], [0, y1, f + 82], r, { n: 24 });
  for (let i = 0; i < 12; i++) { const a = i * .5236; rod(c, 'pan rib', tint(M.dark, .7), [Math.cos(a) * 24, 48.6, f + 82 + Math.sin(a) * 24], [Math.cos(a) * 62, 48.6, f + 82 + Math.sin(a) * 62], 1.8, { n: 4 }); }
  side(c, 'forend', 36, w, [[f - 150, -10, 6], [f - 144, 2], [f + 2, 6], [f + 2, -30, 6], [f - 130, -28, 10]], { bev: 7, marks: [cuts(f - 120, -24, f - 20, -8, 6, { m: .7, fill: .3 })] });
  leaf(c, e - 40, e - 12, 18, 12); side(c, 'grip', 32, w, [[e - 60, -24], [e - 18, -24], [e - 12, -46, 10], [e + 6, -112, 7], [e - 30, -118, 7], [e - 44, -70, 10]], { bev: 6, marks: [cuts(e - 44, -104, e - 10, -46, 6, { m: .7, fill: .3, lean: -10 })] }); hold(c, e - 26, -70);
  guard(c, e - 118, e - 54, -26, { d: 32, w: 12, m: st, front: 12, rear: 10 }); butt(c, e + 2, L, w, { y0: 8, h0: 34, w: 38, style: 'straight', heel: -22, toe: -138, check: false }); finish(c);
}
/** PPA-5: the shoulder-fired plasma accelerator, a torus chamber in capacitor banks. */
function ppa5(p, s) {
  const c = gun(p, s), L = c.L, d = M.dark, a = M.alu, g = glow(0x74d8ff), o = steel(0x5b665a), e = L - 250;
  bar(c, 'muzzle', d, 0, 0, 70, 40, { n: 18, r1: 34, open: 28 }); bar(c, 'accelerator', a, 0, 60, 400, 27, { n: 16 }); for (let i = 0; i < 6; i++) { bar(c, 'field coil', M.copper, 0, 86 + i * 50, 112 + i * 50, 36, { n: 18, ribs: 4 }); bar(c, 'coil collar', d, 0, 112 + i * 50, 118 + i * 50, 39, { n: 18 }); } bar(c, 'plasma', g, 0, 3, 6, 26, { n: 18 });
  bar(c, 'torus chamber', a, 0, 392, 520, 62, { n: 20 }); bar(c, 'torus window', g, 0, 440, 472, 63.4, { n: 20 }); for (const z of [388, 516]) bar(c, 'torus flange', d, 0, z, z + 12, 68, { n: 20 });
  side(c, 'capacitor housing', 92, o, [[516, -58, 8], [516, 54, 10], [e, 54, 14], [e + 20, 20, 10], [e + 20, -40, 8], [e - 60, -58, 8]], { bev: 10, marks: [cuts(540, 18, e - 30, 42, 9, { m: .45, fill: .5 }), text(620, -10, 24, 'PPA-5', 1.9), onL(text(620, -36, 11, 'LOCKHEED MARTIN', 1.7)), pin(530, -44, 5), pin(e - 10, -30, 5)] });
  for (const x of [-38, 38]) for (let i = 0; i < 3; i++) rod(c, 'capacitor', i % 2 ? M.gray : d, [x, 52, 552 + i * 58], [x, 76, 552 + i * 58], 18, { n: 12 }); rail(c, 560, e - 30, 58);
  rod(c, 'power cable', M.rubber, [0, -52, e - 40], [0, -84, 470], 7); rod(c, 'power cable', M.rubber, [0, -84, 470], [0, -34, 380], 7);
  side(c, 'forward grip', 32, M.poly, [[300, -36], [346, -36], [350, -120, 8], [312, -122, 8]], { marks: [cuts(308, -110, 344, -52, 6, { m: .7 })] }); side(c, 'battery', 60, M.polyDark, [[e - 150, -56], [e - 74, -56], [e - 80, -128, 7], [e - 154, -124, 7]], { marks: [cuts(e - 142, -112, e - 90, -70, 5, { m: 0x74d8ff, fill: .3 })] });
  grip(c, 'ar', e - 56, -52, M.poly); guard(c, e - 116, e - 50, -56, { d: 32, w: 13, m: d }); side(c, 'stock', 46, M.poly, [[e + 10, -30, 6], [e + 10, 24, 8], [L - 16, 20, 8], [L - 16, -110, 8], [L - 60, -106, 12], [e + 70, -40, 16]], { bev: 8 }); side(c, 'butt pad', 48, M.rubber, [[L - 17, 20, 5], [L, 16, 6], [L, -106, 6], [L - 17, -111, 5]]); finish(c);
}
/** Two M1911s in one: one frame, two slides' worth of barrel, two magazines on one base. */
function twin(p, s) {
  const [b, spec] = PISTOLS.m1911a1_38super, root = p.root.children.length;
  for (const k of [0, 1]) { // the gun lies on its side, so its width is y
    const n0 = p.blocks.length; b(p, { ...spec, ...s, title: 'AF2011-A1', slide: M.stainless });
    if (k) { const seen = new Set(); for (const bl of p.blocks.slice(n0)) for (const f of bl.faces) for (const q of f.p) if (!seen.has(q)) { seen.add(q); q.y += .022; } }
  }
  p.root.children.splice(root + 1); // one grip point is enough
}
/** KSG-25: the KSG with its tubes and barrel run far out ahead of the pump. */
function ksg25(p, s) {
  const c = gun(p, s), L = c.L, m = M.poly, d = M.polyDark, st = M.dark, f = 430, dn = -28;
  bar(c, 'barrel', st, 0, 0, f + 200, 11.8, { n: 14, open: 9.4 }); for (const x of [-13, 13]) bar(c, 'magazine tube', M.black, dn, 34, f + 220, 12.5, { x, n: 14 }); block(c, 'muzzle plate', 54, st, 30, dn - 15, 46, 16, { bev: 5 }); block(c, 'barrel clamp', 54, st, 200, dn - 15, 216, 16, { bev: 5 });
  side(c, 'body', 54, m, [[f + 70, -48, 6], [f + 70, 20, 5], [L - 90, 30, 8], [L - 12, 26, 12], [L - 8, -98, 9], [L - 60, -106, 10], [L - 120, -72, 24], [f + 190, -58, 6], [f + 90, -54, 5]], { bev: 9, marks: [line([[f + 80, -8], [L - 20, -6]], .66, 1.8), text(L - 150, 8, 12, 'KSG-25', 1.7), pin(f + 96, -36, 4), pin(L - 60, -40, 4)] });
  loft(c, 'pump forend', d, [[f - 130, -12, -50, 56, .5], [f - 118, -8, -54, 64, .5], [f + 34, -8, -54, 64, .5], [f + 44, -12, -50, 56, .5]], { marks: [cuts(f - 108, -48, f + 26, -14, 11, { m: .66, fill: .4 })] });
  side(c, 'forward grip', 28, d, [[f - 90, -52], [f - 52, -52], [f - 54, -128, 7], [f - 86, -128, 7]], { marks: [cuts(f - 84, -120, f - 58, -62, 6, { m: .7 })] }); rail(c, 230, L - 120, 18, { h: 10 });
  grip(c, 'hk', f + 116, -52, d); guard(c, f + 64, f + 122, -53, { d: 34, w: 13, m: d, front: 10 }); post(c, 38, 12, 16, { foot: 14 }); side(c, 'butt pad', 52, M.rubber, [[L - 12, 24, 5], [L, 20, 6], [L, -94, 8], [L - 12, -99, 5]]); finish(c);
}

// id, English, Chinese, longest side (mm), barrel (mm), builder, spec, note
const LIST = [
  ['af2011a1_38super', 'AF2011A1 .38 Super', 'AF2011A1 双管手枪', 247, 125, twin, {}],
  ['american_180', '.22 caliber submachine gun', '.22 冲锋枪', 905, 470, a180, {}],
  ['colt_lightning', 'Colt Lightning .45 Carbine', '柯尔特 "闪电" .45 卡宾枪', 1106, 660, ...as(CLASSICS, 'rossi_gallery', {})],
  ['glock_31', 'Glock 31', '格洛克 31 手枪', 234, 114, ...as(PISTOLS, 'glock_22', { title: 'G31', slide: M.dark })],
  ['ksg-25', 'extended bullpup shotgun', '加长无托霰弹枪', 971, 775, ksg25, {}],
  ['plasma_gun', 'PPA-5', 'PPA-5 等离子炮', 1100, null, ppa5, {}, 'Drawn at 1100 mm: a 10.5 kg anti-vehicle weapon; the official 160 mm is only derived from its volume.'],
  ['plasma_rifle', 'Boeing XM-P plasma rifle', '波音 XM-P 等离子步枪', 880, null, ...as(ODD, 'emp_gun', { title: 'XM-P', glow: 0x9a7cff }), 'Drawn at 880 mm, a shoulder rifle: the official 160 mm is only derived from its volume.'],
  ['ppsh', 'PPSh-41 submachine gun', 'PPSh-41 冲锋枪', 844, 269, ppsh, {}],
  ['raging_judge', 'Taurus Raging Judge Magnum', '陶鲁斯 "暴怒裁决"马格南手枪', 385, 241, ...as(REVOLVERS, 'raging_bull', { n: 6, cl: 74, metal: M.dark })],
  ['rm120c', 'caseless hunting shotgun', '无壳狩猎霰弹枪', 920, 470, ...as(SHOTGUNS, 'mossberg_590', { m: RIV.lo, metal: RIV.up, title: 'RM120c', shield: false, shells: false })],
  ['rm20', 'RM20 caseless autoshotgun', 'RM20无壳自动霰弹枪', 775, 470, ...as(RIFLES, 'rm51_assault_rifle', { title: 'RM20', big: true, md: 84, rl: 380, muzzle: 'brake', mag: { curve: 0, len: 150, w: 34 } })],
  ['rm228', 'compact caseless shotgun', '紧凑无壳霰弹枪', 330, 150, ...as(AUTOS, 'mac_11', { title: 'RM228' }), 'Drawn at 330 mm with its grip and 20 mm barrel: the official 165 mm could not hold the 66 mm cartridge and the magazine.'],
  ['rm614_lmg', 'caseless LMG', '无壳轻机枪', 935, 406, ...as(RIFLES, 'rm51_assault_rifle', { title: 'RM614', big: true, md: 84, rl: 440, bipod: true, muzzle: 'brake', mag: { curve: 0, len: 128, w: 62, ribs: 3 } })],
  ['rm88_battle_rifle', 'caseless battle rifle', '无壳战斗步枪', 995, 508, ...as(RIFLES, 'rm51_assault_rifle', { title: 'RM88', big: true, md: 74, rl: 440, muzzle: 'brake', sight: 'scope' })],
  ['saiga_410', 'Saiga-410', 'Saiga-410 霰弹枪', 1171, 470, ...as(RIFLES, 'saiga_12', { big: false, furn: M.laminate, stock: 'wood', mag: { d: 46, len: 170, curve: .3, m: M.polyDark, ribs: 2 }, title: 'SAIGA-410' })],
  ['bfg50', 'single-shot .50-caliber rifle', '单发 .50 口径步枪', 1315, 749, ...as(RIFLES, 'tac50', {})],
  ['cz600', 'bolt-action trail carbine', '栓动式卡宾枪', 790, 412, ...as(CLASSICS, 'ruger_arr', { m: M.polyLight, brake: false, br: 8, title: 'CZ 600' }), 'Drawn at 790 mm, the complete CZ 600 Trail: the official 384 mm is its action without barrel and stock.'],
  ['sw_610', '10mm/.40 revolver', '10mm/.40 左轮手枪', 332, 197, ...as(REVOLVERS, 'sw629', { rubber: true })],
  ['LAW_Packed', 'packed disposable rocket launcher', '封装好的一次性火箭发射器', 630, null, law, {}],
];
/** The M72 pushed in: one tube in its covers, the sights folded down. */
function law(p, s) {
  const c = gun(p, s), L = c.L, od = M.od, R = 36; bar(c, 'tube', od, 0, 12, L - 12, R, { n: 16 }); for (const [z, z1] of [[0, 14], [L - 14, L]]) bar(c, 'cover ring', tint(od, 1.2), 0, z, z1, R + 4, { n: 16 }); bar(c, 'front cover', tint(od, .75), 0, -.5, 3, R - 3, { n: 16 }); bar(c, 'rear cover', tint(od, .75), 0, L - 3, L + .5, R - 3, { n: 16 }); bar(c, 'joint band', M.dark, 0, L * .62, L * .65, R + 1.4, { n: 16 });
  side(c, 'sight cover', 30, tint(od, .85), [[60, 32], [L * .6, 32], [L * .59, 50, 5], [70, 50, 5]], { marks: [cuts(90, 38, L * .5, 45, 8, { m: .7, fill: .3 })] }); block(c, 'trigger bar', 18, M.polyDark, L * .42, 48, L * .54, 56); rod(c, 'safety pin', M.bare, [-20, 44, L * .6], [20, 44, L * .6], 2.4); block(c, 'data label', 74, tint(od, 1.55), 180, -12, 340, 14, { bev: 0, marks: [text(260, 4, 13, 'M72 66MM', .4), cuts(190, -8, 330, -2, 11, { m: .5, fill: .7 })] });
  rod(c, 'sling', M.odDark, [0, -38, 20], [0, -50, L * .5], 4.4); rod(c, 'sling', M.odDark, [0, -50, L * .5], [0, -38, L - 20], 4.4); finish(c);
}

const GUNS = LIST.map(([id, en, zh, len, barrel, build, spec, note]) => {
  const { L, note: _n, total: _t, ...s } = spec, length = len / 1000;
  return { id, group: 'items', names: { en, zh_CN: zh }, source: 'tools/cubeclysm/page/gap-items-guns.js', desc: `${en}. ${len} mm long${barrel ? `, barrel ${barrel} mm` : ''}.${note ? ` ${note}` : ''}`, ppm: Math.min(1500, Math.floor(1000 / length)), longestSide: length, preciseBounds: true, centerItem: true, batchByMaterial: true, build: (p) => build(p, { id, barrel, ...s, L: length }) };
});

const clamp = (k, x) => { k.box(x, 40, 0, 26, 12, 30, me(0x3a3e44), { b: 2 }); for (const s of [-1, 1]) k.lie('z', x + s * 7, 45, 0, 3, 34, STEEL, { n: 6 }); };
export const GUNS2 = [...GUNS, ...recipes({
  gun_crossbow: [560, (k) => { k.box(0, 14, 0, 210, 14, 20, me(0x3a3e44), { b: 3 }); k.box(0, 27.6, 0, 206, 1.6, 6, pl(0x0f1012), { b: 0 }); for (const x of [-40, 66]) clamp(k, x); for (const s of [-1, 1]) { k.hull([[-104, 14, 0], [-84, 14, 0], [-104, 28, 0], [-84, 28, 0], [-92, 15, s * 70], [-80, 15, s * 70], [-92, 26, s * 70], [-80, 26, s * 70]], pl(0x24272b)); k.path([[-86, 20, s * 70], [-66, 20, s * 116], [-34, 20, s * 142]], 5, pl(0x6a4a2a)); k.rod([-34, 21, s * 142], [44, 28, 0], 1.4, bk(0xe0d8c0), { n: 5 }); } k.box(48, 26, 0, 24, 14, 18, STEEL, { b: 2 }); k.box(64, 2, 0, 12, 13, 8, DARK, { b: 1.5 }); k.lie('x', -20, 32, 0, 3.2, 150, wd(0xb08a58), { n: 8 }); k.turn([[-112, .4], [-96, 5]], STEEL, { y: 32, n: 6 }); }],
  combination_gun_shotgun: [610, (k) => { for (const z of [-12, 12]) { k.turn([[-140, 11.4], [100, 12.4]], me(0x3c424c), { y: 14, z, n: 16 }); k.lie('x', -140.6, 14, z, 8.6, 1, pl(0x0d0e0f), { n: 14 }); } k.box(-130, 11, 0, 6, 6, 18, me(0x3c424c)); k.box(-20, 22, 0, 200, 4, 10, me(0x3c424c), { b: 1 }); k.box(112, 2, 0, 34, 26, 48, me(0x8a8478), { b: 3 }); for (const z of [-12, 12]) { k.lie('x', 130, 15, z, 10, 5, me(0xb8923e), { n: 14 }); k.lie('x', 133, 15, z, 3, 1, COPPER, { n: 10 }); } k.box(112, -6, 0, 16, 10, 12, DARK, { b: 2 }); k.box(20, 0, 0, 90, 10, 40, wd(0x6d4327), { b: 4 }); for (let i = 0; i < 8; i++) k.box(-16 + i * 10, 1, 0, 3, 6, 40.8, wd(0x4a2c18), { b: 0 }); }],
  ksg25_aux_shotgun: [780, (k) => { k.turn([[-150, 13], [120, 13]], me(0x34373c), { y: 14, n: 16 }); k.turn([[-162, 11], [-150, 14.6]], me(0x5a5f65), { y: 14, n: 16 }); for (let i = 0; i < 5; i++) k.turn([[-148 + i * 3, 14.4], [-146.6 + i * 3, 14.4]], DARK, { y: 14, n: 16 }); k.box(134, 1, 0, 32, 27, 30, pl(0x25272a), { b: 3 }); k.box(134, 6, -14, 20, 14, 4, me(0x5a5f65), { b: 1 }); for (const x of [-90, 40]) { k.box(x, 0, 0, 12, 32, 30, pl(0x25272a), { b: 2 }); k.lie('z', x, 30, 0, 3, 34, STEEL, { n: 6 }); } for (let i = 0; i < 6; i++) k.box(-60 + i * 14, 22, -10, 4, 3, 5, gw(0xd8a040), { b: 0 }); }],
  rm121aux: [560, (k) => { const u = me(0x3a4350), l = pl(0x23272e); k.turn([[-150, 12], [10, 12]], u, { y: 30, n: 16 }); k.lie('x', -150.6, 30, 0, 9.4, 1, pl(0x0d0e0f), { n: 14 }); k.turn([[-154, 15], [-132, 15]], me(0x282a2e), { y: 30, n: 8 }); k.box(-20, 16, 0, 100, 28, 32, l, { b: 4 }); for (let i = 0; i < 5; i++) k.box(-56 + i * 15, 24, 0, 7, 8, 33, pl(0x0f1114), { b: 0 }); k.box(66, 10, 0, 90, 38, 36, u, { b: 4 }); k.box(66, 26, -18.2, 40, 11, 1.4, pl(0x0d0e0f), { b: 0 }); k.box(66, 20, 0, 70, 2, 36.8, gw(0x3aa0d0), { b: 0 }); for (const x of [-46, 40, 92]) { k.box(x, 47, 0, 18, 8, 24, me(0x282a2e), { b: 1.4 }); k.lie('z', x, 51, 0, 3, 30, STEEL, { n: 6 }); } k.at([52, -44, 0], [0, 0, .06], () => { k.box(0, 0, 0, 40, 58, 26, l, { b: 3 }); k.box(0, 0, 0, 44, 7, 29, me(0x282a2e), { b: 2 }); for (let i = 0; i < 4; i++) k.box(0, 14 + i * 9, 0, 40.8, 2, 26.8, pl(0x15181c), { b: 0 }); }); k.box(104, -8, 0, 5, 19, 9, STEEL, { b: 1.4 }); k.path([[84, 10, 0], [84, -14, 0], [120, -14, 0], [122, 10, 0]], 2.4, me(0x282a2e)); }],
}, 'gap-items-guns.js')];
