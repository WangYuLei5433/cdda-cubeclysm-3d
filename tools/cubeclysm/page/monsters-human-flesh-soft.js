// Soft bodies: the meat cocoons in their black roots, the snail with a man's face, and two blow-up
// Halloween figures.
import { F, M, P, TAU, V, both, eyeball, fang, limb, look, moving, polar, tube, turn } from './monsters-strange-kit.js';
import { bands, blots, dots, end, fibres, hide, leaf, legged, lump, membrane, more, segs, strip, vessels, wet, worm } from './monsters-strange-skin.js';
import { being, hand, head, roots, skin, smooth } from './monsters-human-flesh.js';

const SRC = 'monsters-human-flesh-soft.js';
const ROOT = hide(0x3c3440, [fibres(26, [1.5, .7, 1.25]), wet(8, 0xa89cb4, .7)]);
const PINK = hide(0xdd909a, [blots(9, [0xc06c7c, 0xf0b6b4], { size: .09, a: .6 }), vessels(8, 0x7a2844, { r: .7, len: .7 }), wet(26)]), STRETCH = hide(0xeeb8b2, [vessels(5, 0xa04a5e, { r: .5 }), wet(12)]);
const BAG = (seed) => (t) => 1.06 - t * .24 + Math.sin(t * 9 + seed) * .035;

/** Knee-high: a dog's muzzle and paws turning over under the skin. */
function tiny(c, r) {
  moving(c, 'wet sack', [0, 0, 0], { pulse: .06 }, () => { lump(c, 'wet sack', PINK, [0, 200, 0], [250, 205, 300], { axis: 'y', n: 14, rings: 9, bump: .05, shape: BAG(0) }); worm(c, 'muzzle under the skin', STRETCH, [[60, 270, -130], [90, 285, -270], [100, 262, -368]], [[92, 86], [64, 56], [38, 32]], { n: 10, blunt: 1 }); both((q) => lump(c, 'ear under the skin', STRETCH, [80 + q * 58, 352, -170], [26, 40, 30], { n: 6, rings: 4 })); worm(c, 'paw under the skin', STRETCH, [[-160, 160, -120], [-260, 170, -190], [-318, 130, -196]], [58, 42, 34], { n: 8, blunt: 1 }); worm(c, 'spine under the skin', more(STRETCH, segs(9, .74)), [[40, 350, -90], [0, 408, 40], [-30, 330, 210]], [40, 38, 30], { n: 8 }); lump(c, 'puckered top', ROOT, [0, 400, 40], [40, 20, 40], { axis: 'y', n: 8, rings: 3 }); });
  roots(c, r, ROOT, 6, 230, 470, 22, { fork: 1 });
}
/** A sack in the middle of a wide net of roots; more than one thing is inside. */
function small(c, r) {
  const hug = (y) => 332 * Math.sqrt(Math.max(.05, 1 - ((y - 330) / 356) ** 2)) * (1.05 - (y / 680) * .24) + 20;
  moving(c, 'shuddering sack', [0, 0, 0], { jitter: 7 }, () => { lump(c, 'flesh sack', PINK, [0, 330, 0], [330, 350, 310], { axis: 'y', n: 16, rings: 11, bump: .05, shape: BAG(2) }); lump(c, 'something inside', STRETCH, [190, 420, -150], [150, 130, 140], { n: 10, rings: 7 }); lump(c, 'something inside', STRETCH, [-210, 250, -120], [130, 160, 150], { n: 10, rings: 7 }); lump(c, 'something inside', STRETCH, [-60, 520, 150], [170, 120, 140], { n: 10, rings: 7 }); worm(c, 'knee under the skin', STRETCH, [[-20, 210, -230], [30, 330, -345], [60, 480, -250]], [52, 48, 40], { n: 8 }); for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + .3; worm(c, 'climbing root', ROOT, [polar(a, 330, 20), polar(a + .15, hug(210), 210), polar(a - .05, hug(400), 400), polar(a + .1, hug(600), 600)], [22, 17, 13, 5], { n: 5 }); } });
  // The net: roots out, rings across.
  roots(c, r, ROOT, 11, 330, 850, 24, { fork: 2, wave: .3 }); for (const [q, w] of [[520, 13], [680, 9]]) worm(c, 'net ring', ROOT, Array.from({ length: 19 }, (_, i) => polar(i * TAU / 18, q * (i % 18 % 3 ? 1 : 1.07), 14)), [w, w * 1.3, w, w * 1.2, w], { n: 4, k: 1 });
}
/** As big as a refrigerator: an arm and a hand press out through the skin. */
function medium(c, r) {
  const shape = (t) => (1.02 - t * .06 + Math.sin(t * 13) * .045) * Math.cos(-1.42 + t * 2.84) ** -.5, hug = (y) => { const t = (Math.asin((y - 610) / 658) + 1.42) / 2.84; return 355 * Math.cos(-1.42 + t * 2.84) * shape(t) + 4; };
  moving(c, 'squirming mass', [0, 0, 0], { pulse: .035 }, () => {
    lump(c, 'flesh mass', PINK, [0, 610, 0], [360, 650, 340], { axis: 'y', n: 16, rings: 14, bump: .06, shape }); lump(c, 'bulge', STRETCH, [-230, 860, -90], [170, 200, 180], { n: 10, rings: 7 }); lump(c, 'bulge', PINK, [220, 330, 110], [210, 230, 210], { n: 10, rings: 7 });
  });
  // The malformed arm in its film of skin, the fingers stretching it.
  moving(c, 'pushing limb', [100, 760, -240], { nod: ['x', .1], phase: .3 }, () => { worm(c, 'arm under the skin', STRETCH, [[60, 620, -210], [170, 760, -350], [150, 940, -470]], [[120, 100], [84, 76], [62, 56]], { n: 10 }); lump(c, 'webbed palm', STRETCH, [148, 990, -500], [92, 100, 46], { n: 10, rings: 6 }); for (let i = 0; i < 4; i++) worm(c, 'finger under the skin', STRETCH, [[92 + i * 36, 1030, -505], [70 + i * 50, 1130 - Math.abs(i - 1.5) * 24, -540]], [31, 17], { n: 6, k: 2, blunt: 1 }); worm(c, 'film', STRETCH, [[110, 900, -250], [140, 1010, -380], [148, 1030, -480]], [[150, 90], [120, 50], [80, 26]], { n: 10 }); });
  lump(c, 'foot under the skin', STRETCH, [-190, 380, -300], [80, 60, 140], { n: 10, rings: 6 });
  for (let i = 0; i < 9; i++) { const a = i * TAU / 9 + .15; worm(c, 'black vein', ROOT, [polar(a, 600, 12), polar(a + .06, 440, 50), polar(a + .2, hug(330), 330), polar(a - .02, hug(660), 660), polar(a + .22, hug(960), 960), polar(a + .1, hug(1190), 1190), polar(a + .3, 60, 1274)], [14, 34, 27, 22, 17, 12, 5], { n: 6 }); }
  roots(c, r, ROOT, 9, 420, 760, 26, { fork: 1 });
}
/** Off-white and rigid, as long as a small car: black cables cut it into swellings. */
function large(c, r) {
  const OFF = hide(0xe0d8c4, [blots(10, [0xc4b49c, 0xeee8da, 0xcaa8a0], { size: .08, a: .6 }), vessels(9, 0x5a4a5a, { r: .7, len: .7 }), wet(8)]), Z = [-680, -270, 210, 640], R = [[590, 480], [760, 690], [800, 640], [600, 470]];
  moving(c, 'shuddering lump', [0, 0, 0], { jitter: 8 }, () => {
    Z.forEach((z, i) => lump(c, 'swelling', OFF, [(i % 2 ? 60 : -50), R[i][1] * .86, z], [R[i][0], R[i][1], [380, 400, 420, 390][i]], { n: 16, rings: 9, bump: .07 }));
    for (let i = 0; i < 5; i++) { const s = [0, 1, 2, 0, 3][i], z = i < 3 ? (Z[i] + Z[i + 1]) / 2 : i === 3 ? Z[0] - 60 : Z[3] + 90, w = i < 3 ? Math.min(R[i][0], R[i + 1][0]) * .95 : R[s][0] * 1.01, h = i < 3 ? Math.min(R[i][1], R[i + 1][1]) * .95 : R[s][1] * 1.01, y = h * .88; for (const o of i === 1 ? [-34, 40] : [0]) worm(c, 'black cable', ROOT, [[w * 1.5, 16, z + o * 3 + 60], [w * 1.12, 110, z + o + 20], [w * 1.03, y, z + o], [w * .72, y + h * .76, z + o], [0, y + h * 1.03, z + o + 14], [-w * .74, y + h * .74, z + o], [-w * 1.03, y, z + o], [-w * 1.12, 110, z + o - 20], [-w * 1.5, 16, z + o * 3 - 60]], [20, 46, 42, 40, 44, 40, 42, 46, 20], { n: 8 }); }
    for (const [a, y, z] of [[1.25, 860, -270], [-1.3, 820, 210], [1.28, 800, 260]]) worm(c, 'crossing vein', ROOT, [[a * 420, y + 120, z - 190], [a * 600, y - 100, z], [a * 560, y - 330, z + 190]], [20, 24, 20], { n: 6 });
  });
  for (let i = 0; i < 14; i++) { const a = i * TAU / 14, p = (q, y) => [Math.cos(a) * q * .82, y, Math.sin(a) * q * 1.12]; worm(c, 'floor tie', ROOT, [p(660, 120), p(840, 50), polar(a + .12, 1090, 24), polar(a + .06, 1260, 8)], [38, 36, 22, 4], { n: 6 }); }
}
/** The shell a coil of brown hide, the face a man's, but for the eyes. */
function snail(c, r) {
  const H = hide(0xc69a80, [blots(8, [0xa87860, 0xdcb8a0], { size: .06, a: .6 }), dots(26, 0xe4c4ac, { r: [.005, .012] }), vessels(5, 0x9a4a48), wet(22)]), SH = hide(0x8a5a3a, [segs(26, .62), bands(1, 0xb88a58, { width: 1, v0: .3, v1: .46 }), bands(1, 0x5e3a28, { width: 1, v0: .62, v1: .7 }), wet(18, 0xf0d8b0, .5)]);
  worm(c, 'crawling foot', more(H, strip(.86, 1, 0xe0b8a0)), [[0, 70, -620], [0, 96, -420], [0, 110, 0], [0, 84, 480], [0, 34, 900]], [[150, 66], [210, 96], [240, 110], [180, 84], [16, 26]], { n: 12 }); for (let i = 0; i < 12; i++) both((q) => { const z = -470 + i * 96; lump(c, 'foot frill', H, [q * (208 - Math.max(0, i - 6) * 20 + (i ? 0 : -20)), 30, z], [42, 26, 62], { n: 6, rings: 4 }); });
  // The spiral, wound outward from its middle and opening over the back.
  const N = 26, cy = 610, cz = 180, coil = Array.from({ length: N }, (_, i) => { const u = i / (N - 1), a = 1.2 - (1 - u) * TAU * 2.15, q = 60 + 290 * u ** 1.25; return [(1 - u) * 64, cy + Math.cos(a) * q * -1, cz + Math.sin(a) * q * -1]; }); worm(c, 'coiled shell', SH, coil, (t) => [70 + 176 * t, 34 + 146 * t], { n: 10, k: 1, up: [0, 1, 0] }); both((q) => lump(c, 'shell heart', SH, [q * 90, cy, cz], [150, 190, 190], { n: 10, rings: 6 }));
  worm(c, 'neck', H, [[0, 120, -330], [0, 230, -560], [0, 420, -690]], [[190, 120], [170, 150], [140, 140]], { n: 12 }); head(c, [0, 560, -740], [0, -.05, -1], 2.05, skin(0xd8ac8c, 0xb06a5c), { eyes: 0, open: .55, n: 14, hair: null });
  both((q) => { const p = [q * 62, 594, -905]; lump(c, 'eyelid', H, p, [46, 40, 32], { n: 8, rings: 5 }); moving(c, 'eyestalk', p, { sway: .06, phase: q > 0 ? .4 : 0 }, () => { worm(c, 'eyestalk', more(H, segs(8, .76)), [p, [q * 96, 720, -1020], [q * 150, 900, -1040]], [31, 24, 27], { n: 8 }); eyeball(c, [q * 156, 936, -1050], 50, [q * .15, .05, -1], { white: 0xf0e8d8, iris: 0x5a7a4a, pupil: 0x15100e, vein: 0xb05048, n: 12 }); }); worm(c, 'brow', H, [[q * 20, 660, -915], [q * 66, 672, -906], [q * 118, 640, -868]], [12, 18, 10], { n: 5 }); });
}

// --- inflatables -------------------------------------------------------------------------------------

/** Blown-up nylon: seams along the panels, sheen on top. */
const nylon = (hex, n = 5) => hide(hex, [smooth(), segs(n, .74), wet(16, 0xffffff, .6)]);
/** The fan box at the back, and the pegs and strings. */
function blower(c, z, R) {
  turn(c, 'blower', M.plasticBlack, [[0, 66], [60, 74], [130, 66]], { at: [0, 0, z], n: 10 }); tube(c, 'mains lead', F(0x2c2e30), [[0, 24, z + 60], [90, 8, z + 130], [230, 8, z + 100]], 7, { n: 4 });
  for (const a of [.75, 2.4, 3.9, 5.5]) { const e = polar(a, R, 10); tube(c, 'guy string', F(0xe8e4d8), [polar(a, R * .5, 260), e], 4, { n: 3 }); fang(c, 'peg', P(0xe0a02a), V.add(e, [0, 40, 0]), V.add(e, [0, -10, 0]), 13); }
}
function dragon(c) {
  const G = nylon(0x36a878, 7), DK = nylon(0x24786a, 4), B = nylon(0xf0b43c, 9), W = nylon(0x8a48b0, 4);
  lump(c, 'round body', G, [0, 380, 40], [270, 330, 270], { axis: 'y', n: 14, rings: 10, bump: 0, shape: (t) => 1.1 - t * .3 }); lump(c, 'belly', B, [0, 350, -80], [200, 270, 190], { axis: 'y', n: 12, rings: 9, bump: 0 }); worm(c, 'neck', G, [[0, 600, 30], [0, 780, 0], [0, 920, -40]], [170, 130, 134], { n: 12 });
  lump(c, 'head', G, [0, 1010, -70], [175, 155, 180], { n: 12, rings: 8, bump: 0 }); worm(c, 'snout', G, [[0, 990, -170], [0, 980, -300], [0, 984, -390]], [[130, 88], [118, 74], [92, 58]], { n: 12, blunt: 1 }); worm(c, 'lower jaw', B, [[0, 912, -170], [0, 880, -290], [0, 872, -360]], [[108, 44], [96, 34], [62, 22]], { n: 10, blunt: 1 }); both((q) => {
    eyeball(c, [q * 82, 1120, -170], 58, [q * .2, .1, -1], { white: 0xf6f2e4, iris: 0xf0a020, pupil: 0x161214, slit: true, vein: 0, n: 12 }); lump(c, 'nostril', hide(0x1c4a44), [q * 44, 1030, -424], [17, 14, 12], { n: 6, rings: 3 }); worm(c, 'soft horn', B, [[q * 90, 1130, -20], [q * 130, 1240, 50], [q * 110, 1330, 130]], [44, 32, 9], { n: 8 }); lump(c, 'cheek frill', W, [q * 180, 1000, 10], [26, 70, 74], { n: 8, rings: 5 }); for (let i = 0; i < 3; i++) worm(c, 'felt fang', hide(0xf4f0e2), [[q * (84 - i * 24), 932, -260 - i * 56], [q * (82 - i * 24), 880, -268 - i * 58]], [19, 4], { n: 5, k: 1 });
    worm(c, 'stub arm', G, [[q * 220, 580, -30], [q * 330, 520, -130], [q * 310, 560, -240]], [76, 62, 58], { n: 10, blunt: 1 }); for (const w of [-1, 0, 1]) worm(c, 'soft claw', B, [[q * 310 + w * 32, 572, -280], [q * 306 + w * 38, 590, -340]], [20, 5], { n: 5, k: 1 }); worm(c, 'sitting leg', G, [[q * 190, 170, 60], [q * 270, 140, -120], [q * 270, 96, -270]], [[130, 150], [116, 124], [104, 88]], { n: 10, blunt: 1 }); for (const w of [-1, 0, 1]) worm(c, 'soft claw', B, [[q * 270 + w * 54, 64, -330], [q * 270 + w * 58, 40, -420]], [28, 6], { n: 5, k: 1 });
    // Bat wings, three blown ribs with nylon between.
    const s = [q * 130, 640, 210], e = [q * 330, 900, 270], tips = [[q * 620, 1010, 330], [q * 660, 760, 330], [q * 520, 560, 310]]; limb(c, 'wing rib', P(0x24786a), [s, e, tips[0]], 40, 14, { n: 8 }); limb(c, 'wing rib', P(0x24786a), [e, V.add(V.mix(e, tips[1], .5), [0, 20, 0]), tips[1]], 28, 12, { n: 6 }); limb(c, 'wing rib', P(0x24786a), [e, V.mix(e, tips[2], .5), tips[2]], 26, 12, { n: 6 }); membrane(c, 'wing', W, [[e, tips[0]], [e, V.add(V.mix(tips[0], tips[1], .5), [-q * 70, 0, 0])], [V.mix(e, tips[1], .1), tips[1]], [e, V.add(V.mix(tips[1], tips[2], .5), [-q * 60, 20, 0])], [V.mix(e, tips[2], .1), tips[2]], [V.mix(e, s, .5), [q * 330, 560, 270]], [s, [q * 180, 540, 230]]]);
  });
  worm(c, 'tail', DK, [[0, 130, 250], [70, 110, 470], [280, 100, 600], [480, 130, 520], [540, 260, 420]], [140, 104, 80, 56, 40], { n: 10 }); worm(c, 'tail arrow', B, [[540, 240, 430], [552, 330, 380], [560, 430, 330]], [[30, 20], [92, 26], [6, 6]], { n: 6, k: 1 });
  [[0, 1175, 0, 62], [0, 1090, 110, 66], [0, 930, 150, 66], [0, 760, 220, 70], [0, 560, 310, 74], [0, 350, 330, 66]].forEach(([x, y, z, w], i) => worm(c, 'back fin', B, [[x, y - 20, z - 20], [x, y + w * .5 - i * 8, z + w * .4 + i * 5], [x, y + w - i * 14, z + w * .6 + i * 9]], [[22, 66], [18, 44], [6, 8]], { n: 6, k: 1, up: [0, 0, 1] })); look(c, { novol: true }, () => blower(c, 640, 760));
}
function ghost(c) {
  const W = hide(0xeef2f4, [smooth(.8), segs(9, .8), wet(20)]), IN = F(0x26262e);
  worm(c, 'blown sheet', W, [[0, 40, 0], [0, 260, 0], [0, 700, 0], [0, 1120, 0], [0, 1420, -10], [0, 1500, -10]], [[340, 320], [276, 256], [206, 192], [186, 172], [204, 188], [200, 184]], { n: 14, up: [0, 0, 1] }); lump(c, 'round crown', W, [0, 1500, -10], [203, 190, 187], { axis: 'y', n: 14, rings: 9, bump: 0 }); for (let i = 0; i < 9; i++) { const a = i * TAU / 9 + .2; lump(c, 'hem scallop', W, polar(a, 320, 70), [96, 76, 78], { n: 8, rings: 5, bump: 0 }); }
  both((q) => { moving(c, 'arm', [q * 190, 1080, 0], { sway: .05, phase: q > 0 ? .5 : 0 }, () => { worm(c, 'raised arm', W, [[q * 140, 1040, 0], [q * 360, 1130, -90], [q * 440, 1310, -190]], [96, 78, 62], { n: 10, blunt: 1 }); for (const w of [-1, 0, 1]) worm(c, 'mitten finger', W, [[q * 440 + w * 34, 1340, -200], [q * 446 + w * 52, 1400, -230]], [27, 13], { n: 6, k: 1, blunt: 1 }); }); lump(c, 'eye', hide(0x2c2c36), [q * 78, 1470, -190], [36, 62, 18], { n: 10, rings: 6, bump: 0 }); lump(c, 'eye shine', hide(0xf4f8fa), [q * 78 - 10, 1500, -206], [10, 15, 8], { n: 5, rings: 3, bump: 0 }); });
  lump(c, 'howling mouth', hide(0x2c2c36), [0, 1290, -196], [56, 82, 18], { n: 10, rings: 6, bump: 0 }); lump(c, 'tongue', hide(0xe07a3a), [0, 1244, -210], [32, 30, 12], { n: 8, rings: 4, bump: 0 });
  // A pumpkin bag for sweets sewn on its front.
  const O = hide(0xe8822a, [segs(2, .8), wet(8)]); for (let i = 0; i < 8; i++) { const a = i * TAU / 8; lump(c, 'pumpkin rib', O, V.add([0, 170, -390], polar(a, 66)), [66, 98, 66], { axis: 'y', n: 8, rings: 6, bump: 0 }); } worm(c, 'stalk', hide(0x5a8a3a), [[0, 250, -390], [10, 300, -390]], [20, 14], { n: 6, k: 1 }); both((q) => lump(c, 'cut eye', hide(0x3a2010), [q * 42, 200, -512], [19, 20, 14], { n: 3, rings: 3, bump: 0 })); lump(c, 'cut grin', hide(0x3a2010), [0, 138, -514], [60, 19, 14], { n: 8, rings: 4, bump: 0 }); look(c, { novol: true }, () => blower(c, 400, 640)); void IN;
}
const t = (id, draw, o) => being(id, draw, SRC, o);
export const SOFT = [t('human_snail', snail), t('halloween_dragon', dragon), t('halloween_ghost', ghost), t('meat_cocoon_tiny', tiny), t('meat_cocoon_small', small), t('meat_cocoon_med', medium), t('meat_cocoon_large', large)];
void end; void leaf; void legged; void hand;
