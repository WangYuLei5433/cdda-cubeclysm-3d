// Bottles, jars, cans of paint, gas bottles, barrels and kegs.
import { BLACK, BRASS, STEEL, cl, fill, gl, me, pat, pix, pl, recipes, shade, stripes, tag, wd } from './redo-kit.js';
import { art, cap, dot, wrap } from './redo-goods-kit.js';

const PET = gl(0xc4dcdc);
/** o: sec (outline), m, inner [section, material], cap [y, r, h, colour], label [r, y0, y1, material, sides, r1]. */
const bottle = (o) => (k) => {
  const n = o.n ?? 16;
  k.lathe(o.sec, o.m, { n }); if (o.inner) k.lathe(o.inner[0], o.inner[1], { n });
  if (o.cap) cap(k, 0, o.cap[0], 0, o.cap[1], o.cap[2], o.cap[3]);
  if (o.label) wrap(k, o.label[0], o.label[1], o.label[2], o.label[3], { n, sides: o.label[4] ?? 6, r1: o.label[5] });
  o.more?.(k);
};
const pill = (m, capC, label) => bottle({ sec: [[0, 0], [26, 0], [28, 2], [28, 66], [23, 74], [23, 80]], m, cap: [76, 27, 22, capC], label: [28, 14, 60, label, 8] });
const glue = (R, H, word, tip) => bottle({ sec: [[0, 0], [R - 2, 0], [R, 3], [R, H * .66], [R * .42, H * .76], [R * .42, H * .79]], m: pl(0xf2f0e8), label: [R, H * .12, H * .6, art(0x2c62b0, word, 0xffffff, (c, x, y, w, h) => { fill(c, x, y + h * .5, w, h * .12, 0xe88a28); fill(c, x + w * .15, y + h * .72, w * .7, 1, 0xffffff); fill(c, x + w * .15, y + h * .84, w * .5, 1, 0xffffff); }, .4), 10], more: (k) => { k.lathe([[R * .5, H * .78], [R * .5, H * .84], [R * .3, H * .87], [R * .1, H], [0, H]], pl(tip), { n: 12 }); } });

export const BOTTLES = recipes({
  jar_3l_glass_sealed: [200, bottle({ sec: [[0, 0], [64, 0], [70, 8], [71, 140], [60, 164], [48, 170], [48, 178]], m: gl(0xc2dcd8), label: [71, 40, 110, tag(0xeee6cc, '3L', 0x3a3a34, { lines: 3 }), 4], more: (k) => { k.cyl(0, 172, 0, 53, 20, me(0xc8a850), { n: 20 }); k.cyl(0, 192, 0, 46, 2, me(0xdabb62), { n: 20 }); k.cyl(0, 175, 0, 54.5, 3, me(0xa88a3c), { n: 20 }); } })],
  bottle_glass_seasoning: [180, bottle({ sec: [[0, 0], [34, 0], [36, 4], [36, 118], [28, 134], [28, 142]], m: gl(0xc2d8d4), label: [36, 26, 92, tag(0x4a6a3a, 'SPICE', 0xf0e8cc, { band: 0xd8a038 }), 8], more: (k) => { k.cyl(0, 138, 0, 32, 30, STEEL, { n: 16 }); k.lathe([[32, 168], [28, 176], [0, 178]], STEEL, { n: 16 }); for (let i = 0; i < 7; i++) { const a = i * 1.047, r = i ? 14 : 0; k.cyl(Math.cos(a) * r, 176.6, Math.sin(a) * r, 2.6, 1.6, BLACK, { n: 6 }); } } })],
  bottle_plastic_seasoning: [180, (k) => { const m = gl(0xd4dcd8); k.box(0, 0, 0, 72, 140, 58, m, { b: 9 }); k.hull([[-33, 139, -26], [33, 139, -26], [33, 139, 26], [-33, 139, 26], [-27, 150, -25], [27, 150, -25], [27, 150, 25], [-27, 150, 25]], m); k.box(0, 148, 0, 64, 26, 54, 0xc03028, { b: 6 }); k.box(0, 173, -10, 40, 6, 24, 0xd84438, { b: 2 }); k.box(0, 173, -25, 14, 4, 6, 0xd84438, { b: 1 }); k.decal('front', [-30, 22, 30, 116], -29.6, art(0xd8a838, 'SPICES', 0x5a1a14, (c, x, y, w, h) => { fill(c, x, y + h * .3, w, h * .5, 0xf0e6c8); dot(c, x + w * .4, y + h * .55, w * .18, h * .1, 0xb8402a); dot(c, x + w * .62, y + h * .6, w * .14, h * .08, 0x8a5a24); fill(c, x, y + h * .86, w, 1, 0x5a1a14); }, .22)); }],
  bottle_plastic_pill_painkiller: [100, pill(pl(0xf0eee6), 0xf6f4ee, art(0xc02830, 'PAIN', 0xffffff, (c, x, y, w, h) => { fill(c, x, y + h * .55, w, h * .45, 0xf4f2ea); dot(c, x + w * .35, y + h * .77, w * .07, h * .11, 0xc02830); dot(c, x + w * .5, y + h * .77, w * .07, h * .11, 0xc02830); dot(c, x + w * .65, y + h * .77, w * .07, h * .11, 0xc02830); }, .4))],
  bottle_plastic_pill_prescription: [100, pill(gl(0xd87a20), 0xf4f2ea, tag(0xf4f2ea, 'Rx', 0x28303a, { lines: 3 }))],
  bottle_plastic_pill_supplement: [100, pill(pl(0x2f7a3c), 0x1f5a2c, art(0xe8e2c4, 'VITA', 0x1f5a2c, (c, x, y, w, h) => { dot(c, x + w * .5, y + h * .72, w * .12, h * .16, 0xe89a28); fill(c, x + w * .5, y + h * .5, w * .08, 2, 0x2f7a3c); }, .4))],
  bottle_glass_330ml: [220, bottle({ sec: [[0, 0], [28, 0], [30, 4], [30, 118], [25, 138], [14, 164], [12.5, 206], [14, 207], [14, 214], [11, 216], [10, 206]], m: gl(0x7ab8a8), more: (k) => { k.cyl(0, 211, 0, 14.6, 7, STEEL, { n: 14 }); k.cyl(0, 210.5, 0, 15.8, 2.4, me(0x9aa0a4), { n: 14 }); }, label: [30, 44, 92, tag(0xe6dcb8, 'BREW', 0x3a5a48, { band: 0x3a5a48, lines: 0 }), 8] })],
  bottle_plastic_355ml: [180, bottle({ n: 14, sec: [[0, 2], [22, 0], [29, 6], [30, 44], [27, 54], [30, 64], [30, 110], [14, 146], [13, 158]], m: PET, cap: [156, 16, 16, 0x3a78c0], label: [30, 66, 104, stripes(0x4a90d0, 0xe8f0f4, 3, false), 14] })],
  bottle_liter: [250, bottle({ n: 16, sec: [[0, 3], [30, 0], [40, 8], [41, 60], [36, 70], [41, 82], [41, 160], [30, 192], [17, 214], [16, 226]], m: gl(0x9cd0dc), cap: [224, 20, 20, 0xf2f0e8], label: [41, 88, 150, art(0xe8f2f4, 'WATER', 0x2a6aa8, (c, x, y, w, h) => { for (let i = 0; i < w; i++) fill(c, x + i, y + h * (.7 + .08 * Math.sin(i / w * 25)), 1, h * .4, 0x4aa0d0); }, .36), 16] })],
  bottle_plastic_tiny: [0, bottle({ n: 12, sec: [[0, 0], [15, 0], [16, 2], [16, 36], [8, 43], [8, 46]], m: pl(0xf2f0ea), cap: [44, 10, 11, 0xf8f6f0], label: [16, 8, 30, tag(0xdde6ea, '30ML', 0x3a4a58, { lines: 1 }), 6] })],
  bottle_plastic_tiny_glue: [120, (k) => { k.lathe([[0, 0], [16, 0], [18, 3], [18, 56], [10, 66], [10, 70]], pl(0xf2f0e8), { n: 14 }); wrap(k, 18, 10, 50, tag(0xd83028, 'GLUE', 0xffe040, { lines: 1 }), { n: 14, sides: 8 }); k.lathe([[11, 68], [11, 78], [7, 82], [2.4, 116], [0, 118]], pl(0xd83028), { n: 12 }); }],
  bottle_plastic_small_glue: [140, glue(26, 140, 'GLUE', 0xe88a28)],
  bottle_plastic_glue: [220, glue(34, 220, 'GLUE', 0xe88a28)],
  bottle_twoliter_glue: [310, (k) => { glue(52, 270, 'GLUE', 0xe88a28)(k); k.path([[48, 170, 0], [78, 166, 0], [80, 80, 0], [49, 70, 0]], 8, pl(0xf2f0e8), { n: 8 }); k.lathe([[14, 262], [6, 300], [0, 302]], pl(0xe88a28), { n: 12 }); }],
  jug_plastic_glue: [280, (k) => jug(k, 0xf2f0e8, 0xe88a28, art(0x2c62b0, 'GLUE', 0xffffff, (c, x, y, w, h) => { fill(c, x, y + h * .55, w, h * .14, 0xe88a28); fill(c, x + w * .1, y + h * .82, w * .7, 1, 0xffffff); }, .4), 150)],
  jug_plastic_1892ml: [250, (k) => jug(k, 0xe4ecec, 0x2f70b8, art(0xe8f0f4, 'MILK', 0x2f70b8, (c, x, y, w, h) => fill(c, x, y + h * .7, w, h * .3, 0x2f70b8), .4), 118)],
  thermos: [320, bottle({ sec: [[0, 0], [44, 0], [46, 4], [46, 210], [38, 226], [36, 234]], m: pat(0x2c5a40, (c, x, y, w, h) => fill(c, x, y, w, h * .06, 0x3a7050)), more: (k) => { k.cyl(0, 1, 0, 47, 14, STEEL); k.cyl(0, 196, 0, 47, 8, STEEL, { n: 16 }); k.lathe([[42, 230], [40, 292], [36, 298], [0, 298]], STEEL, { n: 16 }); k.cyl(0, 230, 0, 43.5, 8, BLACK, { n: 16 }); k.path([[45, 180, 0], [74, 172, 0], [74, 90, 0], [45, 80, 0]], 6, BLACK, { name: 'handle' }); } })],
  bottle_metal: [260, bottle({ sec: [[0, 0], [34, 0], [36, 4], [36, 176], [24, 204], [20, 208], [20, 216]], m: me(0xc6ccd0), more: (k) => { k.cyl(0, 212, 0, 23, 24, BLACK, { n: 14 }); k.ring(0, 246, 0, 13, 3.4, BLACK, { axis: 'z', n: 10 }); k.cyl(0, 40, 0, 36.6, 5, me(0x9aa2a8), { n: 16, open: true }); } })],
  bottle_folding: [230, (k) => { const m = gl(0x9ccfe0); k.at([0, 0, 0], [0, 0, 0], () => { k.hull([[-52, 2, -8], [52, 2, -8], [52, 2, 8], [-52, 2, 8], [-58, 60, -13], [58, 60, -13], [58, 60, 13], [-58, 60, 13], [-50, 160, -8], [50, 160, -8], [50, 160, 8], [-50, 160, 8], [-15, 188, -6], [15, 188, -6], [15, 188, 6], [-15, 188, 6]], m); k.box(0, 0, 0, 108, 6, 18, 0x2f8ab0, { b: 1.5 }); for (const s of [-1, 1]) k.rod([s * 53, 4, 0], [s * 57, 60, 0], 2.6, pl(0x2f8ab0)); for (const y of [52, 84, 116]) k.decal('front', [-44, y, 44, y + 2.4], -13.6 + (y - 60) * .045, pl(0x2f8ab0)); }); cap(k, 0, 184, 0, 17, 22, 0x2f8ab0); k.path([[17, 200, 0], [34, 194, 0], [40, 170, 0]], 2.4, pl(0x2a3034)); }],
  oxygen_cylinder: gas(920, 'O2', 0x2a5a98, 0xf4f2ea, 1),
  nitrogen_tank: gas(330, 'N2', 0x23272b, 0xf4f2ea, .8),
  pressure_tank: gas(420, 'GAS', 0x9aa0a4, 0xb03028, 1.1),
  metal_tank_little: [230, (k) => tank(k, 0xa8b0b4, 62, 160)],
  metal_tank: [620, (k) => tank(k, 0x9ea8ac, 190, 480)],
  paint_can_steel: [210, (k) => paintCan(k, null)],
  paint_can_plastic: [210, (k) => { k.lathe([[0, 0], [72, 0], [82, 170], [86, 172], [86, 184], [80, 184]], pl(0x3f8a4a), { n: 20 }); k.cyl(0, 182, 0, 87, 10, pl(0x347040), { n: 20 }); k.cyl(0, 192, 0, 74, 2, pl(0x3f8a4a), { n: 20 }); bail(k, 85, 176, 0xe6e4dc); wrap(k, 74, 34, 140, art(0xf0ede2, 'PAINT', 0x2a5a34, (c, x, y, w, h) => { fill(c, x, y + h * .4, w * .5, h * .6, 0x3f8a4a); fill(c, x + w * .5, y + h * .4, w * .5, h * .6, 0xe0c040); }, .26), { n: 20, sides: 8, r1: 80.5 }); }],
  ...Object.fromEntries(Object.entries({ purple: 0x7a3aa0, green: 0x2f8a40, orange: 0xe07820, red: 0xc42828, pink: 0xe880a8, yellow: 0xecc428, brown: 0x7a4a28, white: 0xf4f2ec, black: 0x26282c, gray: 0x8a8e90, blue: 0x2858b8, cyan: 0x28b0c0 }).map(([c, h]) => [`paint_${c}`, [195, (k) => paintCan(k, h)]])),
  keg: [580, (k) => keg(k, me(0xc6cccf), 0x2a5a98)],
  keg_steel: [590, (k) => keg(k, me(0x8e9498), 0xa83028, true)],
  wooden_barrel: [860, (k) => { const s = [[0, 0], [250, 0], [282, 130], [306, 300], [312, 430], [306, 560], [282, 730], [250, 860], [232, 860], [232, 836], [0, 836]]; k.lathe(s, pat(0x9a6c40, (c, x, y, w, h) => { for (let i = 0; i < w; i += Math.max(3, w / 2)) fill(c, x + i, y, 1, h, 0x5e3f24); }), { n: 18 }); for (const [y, r, r1] of [[20, 257, 263], [110, 279, 287], [250, 301, 306], [560, 307, 302], [700, 289, 281], [800, 265, 259]]) k.cyl(0, y, 0, r, 38, me(0x5c6064), { n: 18, r1, open: true }); k.lie('z', 0, 430, -312, 22, 20, wd(0xc89a60), { n: 10 }); }],
  '30gal_barrel_mutagen': [720, (k) => { const m = pl(0x2f68b0); k.lathe([[0, 0], [222, 0], [232, 14], [232, 200], [242, 212], [232, 226], [232, 460], [242, 472], [232, 486], [232, 660], [214, 690], [214, 700], [196, 700], [196, 682], [0, 682]], m, { n: 20 }); k.cyl(110, 682, 0, 34, 18, BLACK); k.cyl(-110, 682, 0, 22, 14, BLACK); const bio = pix(0xf0c828, ['...........', '....xxx....', '...x...x...', '...x...x...', '....x.x....', '..xxx.xxx..', '.x..xxx..x.', '.x..x.x..x.', '..xx...xx..', '...........'], { x: 0x202020 }); wrap(k, 232, 250, 440, bio, { n: 20, sides: 4 }); const st = [(c, x, y, w, h) => { for (let i = -h; i < w; i += 12) for (let j = 0; j < h; j++) fill(c, x + i + j, y + j, 6, 1, 0x202020); }, {}]; for (const y of [60, 540]) wrap(k, 232, y, y + 80, [(c, x, y0, w, h) => { fill(c, x, y0, w, h, 0xf0c828); st[0](c, x, y0, w, h); }, {}], { n: 20, sides: 20 }); }],
  wine_glass: [200, (k) => { const g = gl(0xc4e0e4); k.lathe([[0, 0], [36, 0], [36, 2], [6, 7], [4, 14], [4, 86], [10, 94], [32, 112], [40, 140], [38, 170], [33, 200], [31.5, 200], [36.4, 170], [38.4, 140], [30, 114], [0, 98]], g, { n: 18 }); }],
  styrofoam_cup: [230, (k) => { k.lathe([[0, 0], [31, 0], [32, 3], [43, 140]], pl(0xf4f2ea), { n: 18 }); k.lathe([[45, 138], [46, 142], [45, 147], [40, 150], [36, 154], [0, 154]], pl(0xe2e6e8), { n: 18 }); k.rod([4, 150, 0], [18, 218, -4], 3.2, stripes(0xf4f2ea, 0xd03030, 5, false), { n: 8 }); k.rod([18, 218, -4], [36, 230, -10], 3.2, pl(0xd03030), { n: 8 }); }],
  sippy_cup: [150, (k) => { k.lathe([[0, 0], [30, 0], [32, 3], [37, 92]], pl(0x58b8d8), { n: 16 }); k.lathe([[40, 90], [40, 104], [34, 112], [0, 114]], pl(0xf0c030), { n: 16 }); k.box(0, 110, -18, 26, 24, 12, 0xf0c030, { b: 4 }); for (const s of [-1, 1]) k.path([[s * 35, 82, 0], [s * 62, 78, 0], [s * 66, 44, 0], [s * 50, 22, 0], [s * 33, 22, 0]], 6, pl(0xf0c030), { n: 8, name: 'handle' }); wrap(k, 33, 28, 70, art(0x58b8d8, '', 0, (c, x, y, w, h) => { for (const [a, b, q] of [[.25, .4, 0xf0f0f0], [.55, .6, 0xe85050], [.8, .35, 0xf0f0f0]]) dot(c, x + w * a, y + h * b, w * .06, h * .13, q); }), { n: 16, sides: 8, r1: 35.4 }); }],
  bowl_clay: [120, (k) => clay(k, [[0, 0], [26, 0], [30, 5], [50, 28], [58, 46]], 58, 46)],
  clay_canister: [130, (k) => clay(k, [[0, 0], [30, 0], [42, 20], [48, 50], [42, 80], [32, 96], [34, 106]], 34, 104)],
  plastic_bucket: [230, (k) => { const m = pl(0xf2efe6), w = 104, q = (y, s) => [[-w * s, y, -w * .86 * s], [w * s, y, -w * .86 * s], [w * s, y, w * .86 * s], [-w * s, y, w * .86 * s]]; k.hull([...q(0, .82), ...q(140, 1)], m); k.box(0, 136, 0, 222, 9, 194, 0xf2efe6, { b: 3 }); k.box(0, 144, 0, 214, 10, 186, 0xd84a6a, { b: 3 }); k.box(0, 154, 0, 180, 3, 152, 0xe86a88, { b: 1 }); k.path([[108, 142, 0], [118, 110, -60], [90, 74, -112], [-90, 74, -112], [-118, 110, -60], [-108, 142, 0]], 2.6, STEEL); k.box(0, 68, -112, 70, 11, 11, 0xf6f4ee, { b: 3 }); k.at([0, 74, -86], [-.115, 0, 0], () => k.decal('front', [-80, 14, 80, 62], -5, art(0xf8f0dc, 'ICE CREAM', 0xb02850, null, .5))); k.at([0, 0, -74], [-.115, 0, 0], () => k.decal('front', [-70, 12, 70, 56], -2.4, art(0xf8f0dc, '', 0, (c, x, y, w, h) => { for (const [a, q] of [[.28, 0x7a4a2a], [.5, 0xf8dfa0], [.72, 0xe880a0]]) dot(c, x + w * a, y + h * .5, w * .12, h * .38, q); }))); }],
  fish_bowl: [260, (k) => { k.lathe([[0, 0], [70, 0], [100, 24], [122, 74], [122, 112], [104, 158], [88, 178], [94, 186]], gl(0xb8dce4), { n: 18 }); k.lathe([[0, 4], [68, 4], [96, 26], [117, 74], [117, 112], [106, 142], [0, 142]], gl(0x74b4d4), { n: 18 }); k.lathe([[0, 5], [66, 5], [86, 20], [70, 28], [0, 32]], pl(0xd8b070), { n: 14 }); const f = pl(0xf07a20); k.ball(-4, 86, -20, 36, 20, 13, f); k.plate([[30, -4], [58, -22], [54, 0], [58, 22]], 0, 3, f); k.at([26, 86, -20], [Math.PI / 2, 0, 0], () => k.plate([[0, -4], [34, -24], [28, 0], [34, 24], [0, 4]], -1.5, 3, f)); k.at([-2, 100, -20], [Math.PI / 2, 0, 0], () => k.plate([[-14, 0], [16, 0], [18, -14], [2, -16]], -1.5, 3, pl(0xe06010))); k.ball(-26, 92, -31, 4, 4, 3, BLACK); for (const s of [-1, 1]) { k.path([[-24, 102, -20 + s * 5], [-28, 114, -20 + s * 12], [-22, 124, -20 + s * 16]], 1.8, pl(0x8a5a30)); k.rod([-28, 114, -20 + s * 12], [-38, 122, -20 + s * 12], 1.6, pl(0x8a5a30)); } wrap(k, 122, 78, 106, tag(0xf0e6c4, 'to Ed', 0x3a3024, { lines: 0, size: .7 }), { n: 18, sides: 2, lift: 1.012, x: 0 }); }],
}, 'redo-goods-bottles.js');

function jug(k, c, capC, label, w) {
  const m = pl(c), H = w * 1.36, d = w * .9;
  k.box(0, 0, 0, w, H, d, m, { b: w * .11 });
  k.hull([[-w * .42, H - 2, -d * .4], [w * .42, H - 2, -d * .4], [w * .42, H - 2, d * .4], [-w * .42, H - 2, d * .4], [-w * .14, H + w * .28, -w * .14], [w * .14, H + w * .28, -w * .14], [w * .14, H + w * .28, w * .14], [-w * .14, H + w * .28, w * .14]], m);
  k.path([[-w * .08, H + w * .24, 0], [-w * .42, H + w * .26, 0], [-w * .56, H + w * .1, 0], [-w * .56, H - w * .42, 0], [-w * .42, H - w * .5, 0]], w * .075, m, { n: 8, name: 'handle' });
  cap(k, 0, H + w * .26, 0, w * .17, w * .16, capC); k.decal('front', [-w * .36, w * .22, w * .36, H * .8], -d / 2 - .6, label);
}
function gas(L, word, c, ink, fat) {
  return [L, (k) => {
    const R = 100 * fat, H = 700, m = me(c); k.lathe([[0, 0], [R - 6, 0], [R, 10], [R, H - 120], [R * .86, H - 60], [R * .5, H - 14], [R * .28, H]], m, { n: 18 });
    k.cyl(0, 0, 0, R + 4, 40, BLACK, { n: 18 }); k.cyl(0, H - 6, 0, R * .3, 40, BRASS, { n: 10 }); k.lie('x', R * .42, H + 30, 0, 12, R * .6, BRASS, { n: 8 }); k.cyl(0, H + 32, 0, 9, 26, STEEL, { n: 8 });
    k.ring(0, H + 62, 0, 34, 7, pl(0x2f7a40), { n: 12 }); for (const s of [0, 1]) k.rod(s ? [0, H + 62, -34] : [-34, H + 62, 0], s ? [0, H + 62, 34] : [34, H + 62, 0], 5, pl(0x2f7a40));
    wrap(k, R, 300, 460, tag(c, word, ink, { lines: 0, size: .8 }), { n: 18, sides: 6 }); k.cyl(0, H - 134, 0, R + 1.5, 16, pl(ink), { n: 18, open: true });
  }];
}
function tank(k, c, R, H) {
  const m = me(c); k.lathe([[0, R * .16], [R * .7, R * .16], [R, R * .5], [R, H - R * .4], [R * .72, H - R * .08], [0, H]], m, { n: 18 });
  for (const y of [R * .5, H - R * .46]) k.cyl(0, y, 0, R * 1.02, R * .07, me(shade(c, .8)), { n: 18 });
  k.lathe([[R * .74, 0], [R * .8, R * .3]], me(shade(c, .7)), { n: 18 });
  k.cyl(0, H - R * .06, 0, R * .24, R * .22, me(shade(c, .85))); k.cyl(0, H + R * .14, 0, R * .28, R * .12, pl(0xb03028));
  k.path([[-R * .7, H - R * .14, 0], [-R * .66, H + R * .3, 0], [-R * .34, H + R * .3, 0], [-R * .3, H - R * .06, 0]], R * .055, me(shade(c, .7)), { name: 'handle' });
  k.cyl(0, H * .5, 0, R * 1.012, R * .03, me(shade(c, .8)), { n: 18 });
}
function bail(k, R, y, grip) { k.path([[R, y, 0], [R + 4, y - 40, -R * .5], [R * .72, y - 76, -R * .92], [0, y - 88, -R - 8], [-R * .72, y - 76, -R * .92], [-R - 4, y - 40, -R * .5], [-R, y, 0]], 2.4, STEEL); if (grip) k.lie('x', 0, y - 88, -R - 9, 6, 60, pl(grip), { n: 8 }); for (const s of [-1, 1]) k.lie('x', s * R, y, 0, 9, 6, STEEL, { n: 8 }); }
function paintCan(k, c) {
  k.lathe([[0, 0], [80, 0], [82, 3], [82, 172], [85, 176], [85, 184], [74, 184], [74, 178], [0, 178]], me(0xb8bec2), { n: 20 });
  k.cyl(0, 0, 0, 84.5, 5, me(0x9aa0a4), { n: 20 });
  if (c == null) { k.cyl(0, 178, 0, 72, 4, me(0xccd2d4), { n: 20 }); k.cyl(0, 182, 0, 50, 1.6, me(0xb0b6ba), { n: 20 }); bail(k, 84, 158, null); return; }
  k.cyl(0, 176, 0, 73, 4, pl(c), { n: 20 }); wrap(k, 82, 24, 156, art(0xf0ede2, 'PAINT', 0x33383c, (cc, x, y, w, h) => { fill(cc, x, y + h * .34, w, h * .66, c); for (let i = 0; i < 9; i++) fill(cc, x + w * i / 9, y + h * .34, w / 18, h * (.06 + (i * 7 % 5) * .035), 0xf0ede2); }, .28), { n: 20, sides: 20 });
  const q = pl(c); for (const [a, l] of [[-1.9, 34], [-1.65, 60], [-1.35, 24]]) k.rod([Math.cos(a) * 85, 184, Math.sin(a) * 85], [Math.cos(a) * 85, 184 - l, Math.sin(a) * 85], 5, q, { n: 6 }); bail(k, 84, 158, null);
}
function keg(k, m, stripe, heavy) {
  k.lathe([[180, 0], [188, 8], [188, 70], [180, 80], [194, 100], [194, 190], [201, 200], [194, 210], [194, 340], [201, 350], [194, 360], [194, 440], [180, 462], [188, 472], [188, 545], [180, 553], [172, 545], [172, 470], [120, 474], [0, 478]], m, { n: 20 });
  k.cyl(0, 474, 0, 38, 14, me(0x7c8286)); k.cyl(0, 486, 0, 24, 6, BLACK); k.lathe([[0, 40], [172, 30], [172, 4], [180, 0]], m, { n: 20 });
  for (const a of [0, Math.PI]) for (const y of [504]) k.at([0, y, 0], [0, a, 0], () => { k.box(0, 0, -186, 110, 26, 8, BLACK, { b: 4 }); });
  wrap(k, 194, 222, 326, tag(stripe, heavy ? 'BEER' : 'ALE', 0xf4f0e0, { lines: 0, size: .7 }), { n: 20, sides: heavy ? 20 : 6 });
}
function clay(k, sec, r, y) {
  k.lathe(sec, pat(0xb0643c, (c, x, yy, w, h) => { for (let j = 2; j < h; j += 5) fill(c, x, yy + j, w, 1, 0x9a5430); }), { n: 18 });
  const h = cl(0xc8a878); k.lathe([[r + 5, y - 13], [r + 3, y + 1], [r * .6, y + 5], [0, y + 3]], h, { n: 18 }); for (let i = 0; i < 9; i++) { const a = i * .698; k.hull([[Math.cos(a - .2) * (r + 4), y - 10, Math.sin(a - .2) * (r + 4)], [Math.cos(a + .2) * (r + 4), y - 10, Math.sin(a + .2) * (r + 4)], [Math.cos(a) * (r + 8), y - 20, Math.sin(a) * (r + 8)], [Math.cos(a) * (r + 2), y - 9, Math.sin(a) * (r + 2)]], h); }
  k.ring(0, y - 8, 0, r + 5.6, 2, pl(0x5a3a22), { n: 18 }); k.rod([4, y - 8, -r - 6], [14, y - 22, -r - 8], 1.6, pl(0x5a3a22)); k.rod([-2, y - 8, -r - 6], [-8, y - 20, -r - 8], 1.6, pl(0x5a3a22));
}
