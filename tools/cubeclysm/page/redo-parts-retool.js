// Caliber conversions: complete upper receivers, quick-change barrels, pistol and SMG kits, HWP modules.
import { BLACK, BRASS, DARK, GUN, H, HWP, IRON, OD, POLY, RUBBER, STEEL, T, TAN, me, pl, rail, rect, ribs, sd, shade, slots, tubeX, word } from './redo-parts-gunkit.js';
import { recipes } from './redo-kit.js';

const MUZZLE = {
  cage: (k, x, r) => { tubeX(k, [[x, r + 3], [x + 40, r + 3], [x + 44, r + 1]], r * .6, GUN); for (let i = 0; i < 5; i++) k.at([x + 26, 0, 0], [i * T / 5 + .3, 0, 0], () => k.box(0, r + 2.4, 0, 22, 1.2, 2.6, BLACK, { b: 0 })); return 44; },
  bare: (k, x, r) => { tubeX(k, [[x, r * .8], [x + 14, r * .8]], r * .4, STEEL); for (let i = 0; i < 4; i++) tubeX(k, [[x + 2 + i * 3, r * .95], [x + 3.4 + i * 3, r * .95]], r * .5, STEEL, { n: 10 }); return 14; },
  can: (k, x, r) => { tubeX(k, [[x, r + 9], [x + 4, r + 13], [x + 96, r + 13], [x + 100, r + 10]], r * .7, me(0x2c3034), { n: 16 }); for (const q of [10, 86]) tubeX(k, [[x + q, r + 14], [x + q + 5, r + 14]], r, GUN, { n: 16 }); return 100; },
  brake: (k, x, r) => { for (let i = 0; i < 3; i++) k.box(x + 9 + i * 18, -r - 5, 0, 9, r * 2 + 10, r * 2 + 16, GUN, { b: 2 }); tubeX(k, [[x, r + 2], [x + 52, r + 2]], r * .6, DARK); return 52; },
  fins: (k, x, r) => { tubeX(k, [[x, r + 5], [x + 56, r + 5]], r * .6, GUN); for (let i = 0; i < 4; i++) k.box(x + 9 + i * 12, r + 3, 0, 6, 3, r * 1.4, BLACK, { b: 0 }); return 56; },
  crown: (k, x, r) => { tubeX(k, [[x, r + 6], [x + 34, r + 6]], r * .85, GUN, { n: 16 }); for (let i = 0; i < 8; i++) k.at([x + 38, 0, 0], [i * T / 8, 0, 0], () => k.hull([[-6, r + .6, -3], [-6, r + .6, 3], [-6, r + 6, -3], [-6, r + 6, 3], [8, r + 2.6, 0], [8, r + 4.6, 0]], GUN)); return 46; },
};
/** An AR upper: receiver with port, charging handle and rail, handguard, barrel, muzzle device. */
const upper = (L, cal, { r = 8, hg = GUN, muzzle = 'cage', guard = .62, sight, port = 46, bolt = STEEL } = {}) => (k) => {
  const RL = L < 300 ? 130 : 185, ml = { cage: 44, bare: 14, can: 100, brake: 52, fins: 56 }[muzzle], b0 = RL / 2, end = b0 + L - RL - ml, g1 = b0 + (end - b0) * guard;
  sd(k, [[-RL / 2, -16], [-RL / 2, 22], [RL / 2, 22], [RL / 2, -10], [RL / 2 - 14, -16]], 34, GUN); k.box(-4, -20, 0, RL * .86, 7, 26, me(0x343a40), { b: 1.4 }); rail(k, -RL / 2, RL / 2, 22);
  for (const x of [-RL * .4, RL * .42]) { sd(k, [[x - 8, -30], [x - 10, -16], [x + 10, -16], [x + 8, -30]], 11, GUN); k.lie('z', x, -23, 0, 3, 12, BLACK, { n: 8 }); }
  k.box(8, -6, -17.4, port, 17, 1.4, BLACK, { b: 0 }); k.box(6, -4, -18, port - 8, 12, 1, bolt, { b: 0 }); k.box(8, -12, -20, port, 6, 3, GUN, { b: .8 }); k.at([-RL * .3, 0, -20], [0, .5, 0], () => k.lie('z', 0, 0, 0, 7, 14, GUN, { n: 10 }));
  k.box(-RL / 2 - 8, 13, 0, 18, 8, 16, DARK, { b: 1 }); k.box(-RL / 2 - 14, 13, 0, 10, 7, 44, DARK, { b: 2 });
  if (g1 - b0 > 8) { const m = hg, q = (b0 + g1) / 2, w = g1 - b0; k.at([0, 2, 0], [Math.PI / 8, 0, 0], () => k.lie('x', q, 0, 0, 25, w, m, { n: 8 })); rail(k, b0 + 2, g1, 22, m); for (let x = b0 + 20; x < g1 - 14; x += 32) for (const s of [-1, 1]) k.box(x, -4, s * 23, 20, 10, 1.6, BLACK, { b: 0 }); tubeX(k, [[g1 - .5, 23], [g1 + 1, 20]], r, BLACK, { y: 2 }); }
  tubeX(k, [[b0, r + 2], [g1 + 6, r + 2], [g1 + 10, r], [end, r]], r * .5, GUN); if (sight) { sd(k, [[g1 + 14, 4], [g1 + 30, 56], [g1 + 38, 56], [g1 + 44, 4]], 9, GUN); k.box(g1 + 29, -10, 0, 30, 18, 22, GUN, { b: 2 }); }
  MUZZLE[muzzle](k, end, r); word(k, cal, -RL * .3, 4, -17.6, 46, 11);
};
/** A barrel on its own with its bolt lying in front of it. */
const barrel = (L, r, { cal, muzzle = 'bare', flute, taper = .72, ext = 'lugs', gas, m = GUN, boltR = 11, boltL = 60, body } = {}) => (k) => {
  const ml = { cage: 44, bare: 14, can: 100, brake: 52, fins: 56, crown: 46 }[muzzle], a = -L / 2, e = L / 2 - ml; k.at([0, r + 6, 0], [0, 0, 0], () => {
    tubeX(k, [[a, r * 1.25], [a + 26, r * 1.25], [a + 28, r * 1.5], [a + 36, r * 1.5], [a + 38, r * 1.3], [a + L * .26, r * 1.25], [a + L * .4, r * (1 + taper) / 2 * 1.08], [e, r * taper]], r * .45, m, { n: 16, name: 'barrel' }); for (let i = 0; i < 3; i++) tubeX(k, [[a + 4 + i * 6, r * 1.36], [a + 7 + i * 6, r * 1.36]], r, STEEL, { n: 14 });
    if (flute) for (let i = 0; i < 6; i++) k.at([0, 0, 0], [i * T / 6 + .5, 0, 0], () => k.box(a + L * .52, r * .84, 0, L * .4, r * .16, r * .26, BLACK, { b: 0 }));
    if (gas) { k.box(a + L * gas, -r - 3, 0, 26, r * 2 + 12, r * 2 + 6, GUN, { b: 2 }); k.lie('x', a + L * gas * .5 + 10, r + 7, 0, 3.4, L * gas - 30, STEEL, { n: 8 }); }
    MUZZLE[muzzle](k, e, r * taper); body?.(k, a, e, r); if (cal) word(k, cal, a + L * .17, -r * .7, -r * 1.26, Math.min(80, L * .2), r * 1.4);
  });
  k.at([a + L * .3, 0, -r * 2 - boltR * 1.6], [0, .12, 0], () => { k.at([0, boltR, 0], [0, 0, 0], () => { tubeX(k, [[-boltL / 2, boltR * .8], [boltL * .22, boltR * .8], [boltL * .24, boltR * .55], [boltL * .34, boltR * .55], [boltL * .35, boltR], [boltL / 2, boltR]], boltR * .3, STEEL, { n: 14 }); if (ext === 'lugs') for (let i = 0; i < 7; i++) k.at([boltL * .43, 0, 0], [i * T / 7, 0, 0], () => k.box(0, boltR * .8, 0, boltL * .13, boltR * .4, boltR * .34, STEEL, { b: .4 })); k.box(-boltL * .1, boltR * .5, 0, boltL * .4, boltR * .36, boltR * .5, DARK, { b: .6 }); }); });
};
const deagle = (cal, bore, m) => (k) => { // barrel with its rib, bolt, magazine
  k.at([0, 17, 12], [0, 0, 0], () => { sd(k, [[-76, 0], [-76, 14], [-62, 18], [76, 18], [76, 8], [68, -14], [18, -14], [12, -4], [-50, -4], [-56, 0]], 26, m, { name: 'barrel' }); sd(k, [[-60, 18], [-58, 23], [72, 23], [76, 18]], 14, m); for (let i = 0; i < 9; i++) k.box(-44 + i * 13, 22.6, 0, 6, 2, 12, DARK, { b: 0 }); k.lie('x', 76.4, 3, 0, 9, 1.4, STEEL, { n: 14 }); k.lie('x', 77, 3, 0, bore, 1.2, BLACK, { n: 12 }); sd(k, [[66, 23], [70, 31], [75, 31], [76, 23]], 4, BLACK); word(k, cal, 20, 2, -13.3, 74, 11, 0xf0f0e8); });
  k.at([-34, 0, -34], [0, .1, 0], () => { k.lie('x', 0, 11, 0, 11, 52, STEEL, { n: 12 }); for (let i = 0; i < 4; i++) k.at([24, 11, 0], [i * H + .78, 0, 0], () => k.box(0, 8, 0, 8, 6, 6, STEEL, { b: .8 })); k.lie('x', 27, 11, 0, 4, 2, BLACK, { n: 10 }); });
  k.at([44, 0, -40], [0, -.08, 0], () => { k.box(0, 0, 0, 86, 18, 28, GUN, { b: 2 }); k.box(-45, 0, 0, 7, 20, 32, BLACK, { b: 1.4 }); k.turn([[42, bore * .95], [50, bore * .95], [56, bore * .5]], me(0xb06a3c), { y: 11, n: 10 }); for (let i = 0; i < 4; i++) k.box(-20 + i * 14, 17.6, -5, 5, .8, 5, BLACK, { b: 0 }); });
};
const ump = (cal, bore, mag, curve) => (k) => {
  k.at([0, 16, 14], [0, 0, 0], () => { tubeX(k, [[-76, 14], [-52, 14], [-50, 10], [-10, 10], [-8, 13], [2, 13], [4, 9], [54, 8.6], [56, 12], [60, 12], [62, 8.6], [76, 8.6]], bore, GUN, { n: 16 }); for (let i = 0; i < 3; i++) k.at([68, 0, 0], [i * T / 3, 0, 0], () => k.box(0, 8, 0, 9, 3.4, 4, GUN, { b: .5 })); });
  k.at([-22, 0, -28], [0, .06, 0], () => { k.box(0, 0, 0, 92, 30, 26, STEEL, { b: 3 }); k.box(-14, 29, 0, 56, 9, 17, STEEL, { b: 2 }); k.box(40, 6, -13.2, 20, 14, 1, BLACK, { b: 0 }); k.lie('x', 47, 14, 0, 7, 3, DARK, { n: 12 }); word(k, cal, -12, 9, -13.2, 52, 13, 0x20262a); });
  k.at([52, 0, -34], [0, -.3, 0], () => { k.hull([[-30, 0, -13], [-30, 0, 13], [44, 0, -13 - curve], [44, 0, 13 - curve], [-30, mag, -12], [-30, mag, 12], [44, mag, -12 - curve], [44, mag, 12 - curve]], pl(0x4a5254)); k.box(-33, 0, 0, 7, mag + 2, 30, BLACK, { b: 1.4 }); for (let i = 0; i < 5; i++) k.box(-14 + i * 11, mag - .4, -curve * .1 * i, 4, .9, 18 - i, BLACK, { b: 0 }); });
};
/** HWP module: quick-swap collar, sleeve with its stencilled name, barrel and what makes it special. */
const hwp = (L, r, cal, { muzzle = 'cage', sleeve = .5, c = 0x4c6268, vent = true, extra } = {}) => (k) => {
  const m = me(c), d = me(shade(c, .7)), a = -L / 2, ml = { cage: 44, bare: 14, can: 100, brake: 52, fins: 56, crown: 46 }[muzzle], e = L / 2 - ml, s = a + 40 + (L - 40) * sleeve, W = r * 2 + 26;
  k.lie('x', a + 10, 0, 0, W * .42, 22, STEEL, { n: 14 }); for (let i = 0; i < 6; i++) k.at([a + 5, 0, 0], [i * T / 6, 0, 0], () => k.box(0, W * .36, 0, 9, 7, 8, STEEL, { b: 1 })); k.box(a + 32, -W * .56, 0, 26, W * 1.1, W * 1.04, d, { b: 5 }); k.box(a + 32, W * .5, 0, 14, 7, 12, pl(0xd87830), { b: 1.4 });
  k.box((a + 44 + s) / 2, -W / 2, 0, s - a - 44, W, W * .94, m, { b: W * .2 }); rail(k, a + 46, s - 4, W / 2 - 1, d, { w: 18 }); if (vent) for (let x = a + 66 + 78; x < s - 14; x += 24) for (const q of [-1, 1]) k.at([x, 0, q * W * .47], [0, 0, .35], () => k.box(0, -W * .22, 0, 9, W * .44, 1.4, BLACK, { b: 0 }));
  word(k, cal, a + 92, -W * .2, -W * .478, 84, W * .36, 0xf0ece0); tubeX(k, [[s - 1, r + 5], [s + 12, r + 5], [s + 14, r], [e, r]], r * .55, GUN); MUZZLE[muzzle](k, e, r); extra?.(k, { a, s, e, W, r, m, d });
};
const FDE = pl(0xa08c66), SHOT = (k, { a, s, W, r, m }) => { tubeX(k, [[s, 14], [L2(s), 14], [L2(s) + 6, 11]], 4, me(0x3a4046), { y: -r - 17 }); k.box(s + 40, -r - 32, 0, 62, 28, 34, m, { b: 6 }); ribs(k, s + 18, s + 62, 11, -r - 33, 3, 30, BLACK); };
const L2 = (s) => s + 96;
const kits = {
  retool_ar15_22: [600, upper(600, '.22', { r: 6, muzzle: 'bare', guard: .5, bolt: BRASS, port: 34 })],
  retool_ar15_223rem: [480, upper(480, '.223', { guard: .66, sight: true, hg: POLY })], retool_ar15_223rem_extended: [584, upper(584, '.223', { guard: .54, sight: true, hg: POLY })], retool_ar15_223rem_medium: [445, upper(445, '.223', { guard: .8 })],
  retool_ar15_223rem_pistol: [435, upper(300, '.223', { guard: .7, hg: POLY })], retool_ar15_223rem_short: [337, upper(337, '.223', { guard: .86 })],
  retool_ar15_300blk: [480, upper(480, '300BLK', { muzzle: 'can', hg: OD, guard: .84 })], retool_ar15_300blk_medium: [342, upper(400, '300BLK', { muzzle: 'can', hg: OD, guard: .9 })], retool_ar15_300blk_short: [240, upper(290, '300BLK', { muzzle: 'can', hg: OD, guard: .8 })],
  retool_ar15_450: [533, upper(533, '.450', { r: 12, muzzle: 'fins', hg: TAN, port: 60 })], retool_ar15_450_medium: [342, upper(390, '.450', { r: 12, muzzle: 'fins', hg: TAN, port: 60, guard: .8 })], retool_ar15_450_short: [240, upper(270, '.450', { r: 12, muzzle: 'fins', hg: TAN, port: 60, guard: .7 })],
  retool_ar15_50beowulf: [533, upper(533, '12.7', { r: 14, muzzle: 'brake', port: 64 })], retool_ar15_50beowulf_medium: [480, upper(450, '12.7', { r: 14, muzzle: 'brake', port: 64, guard: .7 })], retool_ar15_50beowulf_short: [240, upper(270, '12.7', { r: 14, muzzle: 'brake', port: 64, guard: .7 })],
  retool_ar15_762: [480, upper(480, '7.62', { r: 9, muzzle: 'bare', hg: pl(0x8a5a34), sight: true, guard: .6 })],
  retool_axmc_300win: [610, barrel(610, 15, { cal: '.300 WM', muzzle: 'brake', flute: true, boltR: 13, boltL: 90 })], retool_axmc_308win: [610, barrel(610, 13, { cal: '.308 WIN', muzzle: 'bare', flute: true, boltR: 11, boltL: 90 })], retool_axmc_338lapua: [686, barrel(686, 17, { cal: '.338 LM', muzzle: 'brake', flute: true, m: TAN, boltR: 15, boltL: 96 })],
  retool_cz600_223rem: [406, barrel(406, 11, { cal: '.223', taper: .62, boltR: 9, boltL: 70 })], retool_cz600_762: [406, barrel(406, 13, { cal: '7.62x39', taper: .8, boltR: 11, boltL: 70, m: me(0x54504a) })],
  retool_deagle_357: [152, deagle('.357 MAGNUM', 5, me(0x3a4046))], retool_deagle_44: [152, deagle('.44 MAGNUM', 6.2, me(0xaab0b4))], retool_deagle_50: [152, deagle('.50 AE', 7.6, me(0xc8a040))],
  retool_ump_40: [152, ump('.40 S&W', 5.4, 25, 0)], retool_ump_45: [152, ump('.45 ACP', 6.4, 29, 0)], retool_ump_9: [152, ump('9x19', 4.4, 22, 12)],
  robofac_gun_57: [400, hwp(400, 7, '5.7 PDW', { sleeve: .64, muzzle: 'cage', extra: (k, { a, W, d }) => k.box(a + 130, W / 2 + 6, 0, 130, 12, 24, d, { b: 3 }) })],
  robofac_gun_ar: [450, hwp(450, 8, '5.56 ASSAULT', { sleeve: .55, muzzle: 'fins' })],
  robofac_gun_dmr: [550, hwp(550, 11, '7.62 DMR', { sleeve: .46, muzzle: 'brake', extra: (k, { s, e, r }) => { for (let i = 0; i < 6; i++) k.at([0, 0, 0], [i * T / 6, 0, 0], () => k.box((s + e) / 2 + 6, r - .8, 0, e - s - 50, 1.8, 3.4, BLACK, { b: 0 })); } })],
  robofac_gun_exodii: [550, hwp(550, 15, '12.3 EXOTIC', { sleeve: .5, c: 0x6a6a4a, muzzle: 'bare', extra: (k, { s, W, d }) => { k.box(s - 24, -W / 2 - 12, 0, 34, 14, 40, d, { b: 3 }); for (const q of [-1, 1]) { k.path([[s - 24, -W / 2 - 8, q * 16], [s + 10, -W / 2 - 60, q * 46], [s + 20, -W / 2 - 100, q * 62]], 6, GUN, { n: 8 }); k.box(s + 21, -W / 2 - 110, q * 64, 26, 10, 18, RUBBER, { b: 3 }); } } })],
  robofac_gun_shotgun: [500, hwp(500, 13, '00 CQC', { sleeve: .3, muzzle: 'bare', vent: false, extra: SHOT })], robofac_gun_shotgun_breach: [420, hwp(420, 13, '00 BREACH', { sleeve: .34, muzzle: 'crown', vent: false, extra: SHOT })],
  robofac_gun_smg: [400, hwp(400, 8, '9MM PDW', { sleeve: .5, muzzle: 'can' })],
  xedra_gun_ar: [450, hwp(450, 8, '5.56 ASSAULT', { sleeve: .36, muzzle: 'fins', c: 0x3a3e44, extra: (k, { a, W }) => k.box(a + 32, -W * .3, -W * .54, 16, W * .6, 1, pl(0x7a4ab0), { b: 0 }) })], xedra_gun_shotgun: [500, hwp(500, 14, '00 CQC', { sleeve: .28, muzzle: 'bare', vent: false, c: 0x3a3e44, extra: (k, { a, W }) => k.box(a + 32, -W * .3, -W * .54, 16, W * .6, 1, pl(0x7a4ab0), { b: 0 }) })],
};
for (const [s, L] of [['', 508], ['_medium', 406], ['_short', 292]]) { kits[`retool_mdrx_223rem${s}`] = [L, barrel(L, 10, { cal: '.223', muzzle: 'fins', gas: .55, boltR: 10, boltL: 76 })]; if (s !== '_short') kits[`retool_mdrx_308win${s}`] = [L, barrel(L, 13, { cal: '.308', muzzle: 'fins', gas: .55, taper: .8, boltR: 13, boltL: 84, m: me(0x54504a) })]; }
kits.retool_mdrx_300blk = [406, barrel(406, 12, { cal: '300BLK', muzzle: 'fins', gas: .3, taper: .85, boltR: 10, boltL: 76, m: OD })];
export const RETOOL = recipes(kits, 'redo-parts-retool.js');
