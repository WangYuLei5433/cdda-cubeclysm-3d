// The dog-shaped things of the nether: a feral dog that is not one, the hounds of Tindalos, the kreck,
// the tentacle dog, the spearfisher.
import { E, F, GL, P, TAU, V, both, creature, curve, eyeball, fang, fx, limb, look, moving, oct, polar, rod, turn, tube, within } from './monsters-strange-kit.js';
import { blots, bands, dots, end, fibres, hide, legged, lump, membrane, more, segs, strip, vessels, wet, worm } from './monsters-strange-skin.js';

const SRC = 'monsters-strange-hounds.js', IVORY = P(0xe2d8b8), BLACK = F(0x14100f);
/**
 * A quadruped's body: barrel, four legs with hocks and paws. `lean` 0 (sturdy) – 1 (starved), `legs` length factor,
 * `splay` how far the feet stand out. Returns the points things hang on.
 */
function body(c, h, { lean = 0, legs = 1, splay = 0, paw = h, claws = 0, ribs = false, arch = 0, thick = 1, wild = 0 } = {}) {
  const y = 560 * legs, w = 1 - lean * .42;
  worm(c, 'body', h, [[0, y + 30, -300], [0, y + 10, -210], [0, y + arch * .6, -40], [0, y + 26 + arch, 150], [0, y + 10 + arch * .4, 290], [0, y - 20, 350]], [[70 * w, 84], [104 * w, 136], [102 * w, 122 - lean * 10], [78 * w, 92 - lean * 34], [92 * w, 104 - lean * 20], [50 * w, 60]], { n: 12 });
  if (ribs) for (let i = 0; i < 6; i++) both((q) => limb(c, 'rib ridge', P(0x7a3430), [[q * 14, y + 128, -190 + i * 44], [q * 82 * w * 1.35, y + 60, -180 + i * 44], [q * 70 * w * 1.3, y - 70, -200 + i * 40]], 9, 4, { n: 4, k: 2 }));
  both((q) => {
    const o = splay * q, j = (k) => wild * Math.sin(q * 5 + k * 3) * 60;
    legged(c, 'foreleg', h, [[q * 74 * w, y + 10, -215], [q * 86 * w + o * .6, y * .56, -170 + j(1)], [q * 82 * w + o * .9, y * .16, -205 + j(2)], [q * 82 * w + o, 26, -215 + j(2)]].map((p) => p), [62 * thick, 40 * thick, 24 * thick, 24 * thick]);
    legged(c, 'hind leg', h, [[q * 66 * w, y + 10 + arch * .3, 245], [q * 92 * w + o * .6, y * .6, 190 + j(3)], [q * 86 * w + o * .9, y * .3, 330 + j(4)], [q * 84 * w + o, 26, 290 + j(4)]], [80 * thick, 50 * thick, 24 * thick, 24 * thick]);
    for (const [x, z] of [[82 * w, -240 + j(2)], [84 * w, 265 + j(4)]]) { lump(c, 'paw', paw, [q * x + o, 24, z], [34 * Math.max(.7, thick), 26, 48], { n: 8, rings: 4 }); for (const k of [-1, 0, 1]) fang(c, 'claw', claws ? IVORY : BLACK, [q * x + o + k * 20, 20, z - 36], [q * x + o + k * (24 + claws * .2), 4, z - 58 - claws], 7 + claws * .06, [0, claws * .14, 0]); }
  });
  return { y, w, neck: [0, y + 60, -290], rump: [0, y + 30 + arch * .4, 330] };
}
const FUR = hide(0xcfc6b4, [fibres(70, [.72, .85, 1.18]), strip(0, .14, 0xa89a84), blots(7, [0x8a7a64, 0xe6dfd0], { size: .07, a: .7 }), blots(4, 0x5a4a38, { size: .04, a: .5 })]);

/** The dog that is one of them. An ordinary mongrel, a shade too attentive. */
function dog(c) {
  const b = body(c, FUR, { thick: 1 }), dark = hide(0x8a7a64, [fibres(20, [.7, 1.2])]);
  worm(c, 'neck', FUR, [b.neck, [0, b.y + 170, -350], [0, b.y + 220, -390]], [96, 78, 72], { n: 9 }); lump(c, 'head', FUR, [0, b.y + 240, -430], [80, 76, 92], { bump: .03 });
  worm(c, 'muzzle', more(FUR, end(0, .5, 0xe6dfd0, .2)), [[0, b.y + 200, -620], [0, b.y + 208, -560], [0, b.y + 222, -480]], [[30, 28], [38, 36], [54, 48]], { n: 8, k: 1 }); lump(c, 'nose', hide(0x201a18), [0, b.y + 222, -628], [18, 14, 12], { n: 7, rings: 4 }); worm(c, 'lower jaw', dark, [[0, b.y + 168, -590], [0, b.y + 172, -480]], [[22, 10], [38, 20]], { n: 6, k: 1 });
  both((q) => { eyeball(c, [q * 40, b.y + 258, -506], 15, [q * .4, .1, -1], { white: 0x3a2618, iris: 0x7a4a20, vein: 0 }); membrane(c, 'ear', dark, [[[q * 34, b.y + 304, -410], [q * 84, b.y + 286, -390]], [[q * 60, b.y + 356, -420], [q * 100, b.y + 320, -404]], [[q * 104, b.y + 318, -446], [q * 112, b.y + 306, -440]]]); });
  worm(c, 'tail', more(FUR, end(.75, 1, 0xf0eade)), [b.rump, [0, b.y + 70, 430], [0, b.y + 170, 500], [0, b.y + 290, 490]], [30, 34, 36, 10], { n: 7 });
}
function headless(c, r) {
  const h = hide(0x7a6652, [fibres(80, [.6, 1.3, .8]), strip(0, .15, 0x4c4038), blots(5, 0x966656, { size: .06 })]), t = hide(0x3c3848, [segs(18, .55), fibres(20, [1.6, .65]), wet(16)]);
  const b = body(c, h, { lean: .2 }); worm(c, 'neck', h, [b.neck, [0, b.y + 160, -370], [0, b.y + 190, -430]], [98, 84, 80], { n: 9 }); lump(c, 'open stump', hide(0x5a1e24, [fibres(12), wet(6)]), [0, b.y + 194, -440], [76, 72, 46]);
  for (let i = 0; i < 13; i++) { const a = i * 2.4, q = .3 + (i / 13) * .8, u = Math.cos(a) * q, v = Math.sin(a) * q, L = 300 + r() * 300; moving(c, 'tentacle', [0, b.y + 194, -440], { sway: .1, phase: i / 13 }, () => worm(c, 'ropey tentacle', t, [[u * 46, b.y + 194 + v * 46, -440], [u * 170, b.y + 200 + v * 170, -580], [u * 300, b.y + 170 + v * 250, -560 - L * .5], [u * 260 + (r() - .5) * 120, b.y + 120 + v * 330 - r() * 100, -480 - L]], [30, 25, 18, 4], { n: 6 })); }
  worm(c, 'tail', h, [b.rump, [0, b.y - 60, 420], [20, b.y - 210, 440]], [28, 22, 7], { n: 6 });
}
/** Lean, angular, long-necked, its skull-like head near the ground. */
function kreck(c, r) {
  const h = hide(0x8c2f2c, [fibres(90, [.55, 1.35, .75]), vessels(5, 0x4a1014, { along: true }), strip(.82, 1, 0x5a1c1e), wet(10)]), bone = hide(0xcdbd9a, [fibres(16, [.75, 1.15]), blots(4, 0x8a3a30, { size: .1, a: .5 })]);
  const b = body(c, h, { lean: .9, legs: 1.12, ribs: true, arch: 80, thick: .8, claws: 40, paw: hide(0x6a2422, [fibres(8)]) });
  for (let i = 0; i < 11; i++) { const z = -260 + i * 56, y = b.y + 138 + Math.sin((i / 10) * 3) * 52 - (i > 8 ? 30 : 0); fang(c, 'vertebra', P(0x6a2220), [0, y - 40, z], [0, y + 34, z + 26], 17); }
  worm(c, 'long neck', h, [b.neck, [0, b.y + 80, -480], [0, b.y - 60, -640], [0, b.y - 290, -740], [0, 170, -800]], [80, 58, 46, 42, 46], { n: 8 });
  worm(c, 'skull', bone, [[0, 60, -1080], [0, 80, -1010], [0, 116, -900], [0, 150, -800], [0, 170, -740]], [[20, 16], [34, 26], [54, 40], [66, 58], [40, 40]], { n: 8, k: 1 }); worm(c, 'jaw', bone, [[0, 34, -1060], [0, 46, -920], [0, 90, -800]], [[16, 8], [38, 13], [44, 22]], { n: 6, k: 1 });
  both((q) => { turn(c, 'eye socket', BLACK, [[-12, 20], [10, 24]], { at: [q * 50, 158, -858], axis: 'x', n: 8 }); lump(c, 'ember eye', hide(0xff5030, [], { glow: true }), [q * 56, 158, -862], 9, { n: 6, rings: 4 }); for (let i = 0; i < 6; i++) { fang(c, 'tooth', IVORY, [q * (18 + i * 6), 62 + i * 7, -1070 + i * 30], [q * (18 + i * 6), 30 + i * 6, -1074 + i * 30], 6); } });
  worm(c, 'bony tail', h, [b.rump, [0, b.y + 30, 460], [30, b.y - 110, 580], [10, b.y - 160, 720]], [24, 17, 11, 3], { n: 5 });
  look(c, { haze: true, novol: true }, () => moving(c, 'flicker', [0, b.y, 0], { jitter: 60 }, () => { for (const o of [-70, 80]) { worm(c, 'after-image', hide(0x6a1c1c), [[o, b.y + 40, -300], [o, b.y + 90, 100], [o, b.y + 30, 330]], [60, 80, 50], { n: 7, k: 2 }); } }));
}

const TIND = hide(0x5c4a5e, [fibres(60, [.6, 1.4]), blots(6, [0x8a4a58, 0x33283a], { size: .06 }), vessels(4, 0x9a5a6a, { along: true })]);
/** Head of an abyssal fish: a huge underslung jaw, needle teeth, milk eyes, a lure. */
function fishHead(c, [x, y, z], k, h) {
  within(c, { at: [x, y, z], scale: k }, () => {
    worm(c, 'fish skull', h, [[0, 60, -190], [0, 90, -120], [0, 90, -20], [0, 40, 80], [0, 0, 150]], [[60, 26], [104, 60], [116, 90], [92, 90], [56, 60]], { n: 9 }); worm(c, 'underslung jaw', h, [[0, -70, -250], [0, -98, -170], [0, -70, -40], [0, -10, 70]], [[54, 14], [98, 26], [104, 40], [70, 40]], { n: 8 }); lump(c, 'gullet', hide(0x4a1420, [fibres(9)]), [0, -10, -40], [84, 64, 110], { n: 9, rings: 5 });
    for (let i = 0; i < 9; i++) { const a = -1.3 + (i / 8) * 2.6, u = Math.sin(a) * 88, w = -150 - Math.cos(a) * 80; fang(c, 'needle tooth', P(0xdce6e4), [u, -82, w], [u * .92, 20 + (i % 3) * 34, w - 20], 9, [0, 0, 14]); if (i % 2) fang(c, 'upper needle', P(0xdce6e4), [u * .9, 60, w + 50], [u * .9, -46, w + 34], 8); }
    both((q) => eyeball(c, [q * 96, 110, -100], 30, [q, .2, -.6], { white: 0xd8e4da, iris: 0xf0f8d0, pupil: 0x40504a, vein: 0, glowing: true })); limb(c, 'lure stalk', P(0x6a5a6a), [[0, 150, -30], [0, 290, -90], [0, 300, -220], [0, 230, -290]], 9, 4, { n: 5 }); lump(c, 'lure', hide(0x9affe0, [], { glow: true }), [0, 216, -298], 22, { n: 7, rings: 5 });
  });
}
function houndOfTindalos(c, r, { ghost = 0 } = {}) {
  const h = ghost ? { ...TIND, hex: 0x9a7aa8, flags: { haze: true } } : TIND, b = body(c, h, { lean: .95, legs: 1.15, thick: .72, arch: 90, splay: 40, wild: .8, claws: 60, ribs: !ghost });
  worm(c, 'neck', h, [b.neck, [0, b.y + 120, -400], [0, b.y + 110, -500]], [76, 60, 62], { n: 8 }); fishHead(c, [0, b.y + 110, -600], .95, h);
  for (let i = 0; i < 9; i++) { const z = -270 + i * 66, y = b.y + 150 + Math.sin((i / 8) * 3) * 50; fang(c, 'angular spine', ghost ? P(0x9a7aa8) : P(0x8a6a88), [0, y - 40, z], [(i % 2 ? 1 : -1) * 24, y + 90, z + 50], 18); }
  worm(c, 'whip tail', h, [b.rump, [0, b.y + 130, 470], [50, b.y + 40, 620], [-40, b.y + 160, 740]], [24, 18, 12, 2], { n: 5 });
  // Limbs that duplicate, merge and vanish.
  look(c, { haze: true, novol: true }, () => { for (const [k, o] of [[0, 110], [1, -120], [2, 220]]) moving(c, 'limb echo', [0, b.y, 0], { flicker: { k: 2, duty: .5 }, phase: k / 3 }, () => both((q) => { for (const z of [-215, 245]) legged(c, 'echoed limb', { ...TIND, hex: 0xa87ab0 }, [[q * 50, b.y, z], [q * (130 + k * 50), b.y * .62, z + o], [q * (110 + k * 40), b.y * .28, z - o * .4], [q * (170 + k * 60), 14, z + o * .8]], [44, 28, 15, 7], { n: 5 }); })); });
}
function afterimage(c, r) {
  // Nothing but the echoes: two frames of the same leap, each fainter.
  for (const [i, [x, z, k]] of [[0, 0, 1], [170, 330, .9]].entries()) look(c, { haze: true, glow: i === 1, ...(i ? { novol: true } : {}) }, () => moving(c, 'echo', [x, 500, z], { flicker: { k: 2, duty: .65 }, phase: i / 2 }, () => within(c, { at: [x, 0, z], scale: k, ry: i * .16 }, () => houndCore(c, [0x8a5a98, 0xa87ab8, 0xc8a0d8][i]))));
}
function houndCore(c, hex) { const h = { ...TIND, hex }, b = body(c, h, { lean: .95, legs: 1.15, thick: .72, arch: 90, splay: 50, wild: 1.2, claws: 60 }); worm(c, 'neck', h, [b.neck, [0, b.y + 120, -400], [0, b.y + 110, -500]], [76, 60, 62], { n: 8 }); fishHead(c, [0, b.y + 110, -600], .95, h); worm(c, 'whip tail', h, [b.rump, [0, b.y + 130, 470], [50, b.y + 40, 620], [-40, b.y + 160, 740]], [24, 18, 12, 2], { n: 5 }); }
/** Star-crowned hound: vast and infinitely narrow, folded out of paper-thin edges, a crown of stars. */
function starHound(c, r) {
  const m = [0x7a6cac, 0x9280c8, 0xae9ce0], sheetOf = (pts, i, th = 6) => { const n = V.unit(V.cross(V.add(pts[1], pts[0], -1), V.add(pts[2], pts[0], -1))), f = pts.map((p) => V.add(p, n, th)); skinSheet(c, f, m[i % 3]); };
  const S0 = [0, 900, -260], H0 = [0, 1060, 160], R0 = [0, 820, 480]; sheetOf([S0, H0, R0, [0, 720, 120]], 0); sheetOf([[-150, 880, -200], H0, [150, 880, -200], [0, 740, -100]], 1); sheetOf([[-120, 850, 420], H0, [120, 850, 420]], 2);
  both((q) => { for (const [i, [a, k, f]] of [[S0, [q * 420, 1080, -460], [q * 620, 0, -720]], [[0, 880, 0], [q * 560, 1160, 60], [q * 860, 0, 40]], [R0, [q * 380, 1080, 700], [q * 600, 0, 900]]].entries()) { sheetOf([V.add(a, [0, 60, 0]), k, V.add(a, [0, -70, 60])], i + 1); sheetOf([V.add(k, [0, 20, -46]), V.add(k, [0, -30, 60]), f], i); tube(c, 'lit edge', GL(0xb8a8ff), [k, f], 5, { n: 4 }); } });
  sheetOf([S0, [0, 1180, -560], [0, 980, -480]], 1); sheetOf([[-90, 1190, -540], [90, 1190, -540], [0, 1060, -980]], 2); sheetOf([[0, 1260, -520], [0, 1060, -980], [0, 1050, -560]], 0); sheetOf([[-70, 1070, -560], [70, 1070, -560], [0, 960, -880]], 1); both((q) => turn(c, 'star eye', GL(0xfff0b0), [[-8, 3], [8, 24]], { at: [q * 52, 1176, -640], axis: 'z', n: 4 })); sheetOf([R0, [0, 1000, 720], [0, 1380, 980]], 2);
  moving(c, 'crown', [0, 1400, -540], { spin: ['y', 1] }, () => { for (let i = 0; i < 9; i++) { const a = i * TAU / 9, p = V.add(polar(a, 230, 1400 + (i % 3) * 40), [0, 0, -540]); for (const e of [[1, 0, 0], [0, 1, 0], [0, 0, 1]]) for (const s of [-1, 1]) fang(c, 'star ray', GL(i % 2 ? 0xfff4c0 : 0xffd0f0), p, V.add(p, e, s * (e[1] ? 62 : 40)), 12); } });
  for (const p of [[240, 700, -300], [-300, 500, 300], [100, 1200, 500]]) fx(c, 'spark', p, { color: 0xe8d8ff, size: 26, spread: 260, n: 2 });
}
function skinSheet(c, f, hex) { const h = hide(hex, [dots(7, [0xf0e8ff, 0xb8a8ff], { r: [.004, .012] }), fibres(10, [.7, 1.5])]); if (f.length === 3) { membrane(c, 'edge plane', h, [[f[0], f[2]], [f[1], V.mix(f[1], f[2], .06)]]); } else membrane(c, 'edge plane', h, [[f[0], f[3]], [f[1], f[2]]]); }
/** Lanky, gaping, with a long spike jointed on its back. */
function spearfisher(c, r) {
  const h = hide(0xc88a86, [fibres(50, [.75, 1.2]), blots(9, [0x9a5458, 0xe0b0a4], { size: .06 }), vessels(5, 0x8a3a4a), wet(10)]), b = body(c, h, { lean: .7, legs: 1.6, thick: .8, arch: 60, splay: 120, claws: 50 }), y = b.y;
  worm(c, 'thick neck', h, [b.neck, [0, y + 60, -400], [0, y + 30, -480]], [110, 100, 120], { n: 10 }); worm(c, 'upper jaw', h, [[0, y + 170, -800], [0, y + 180, -680], [0, y + 110, -520], [0, y + 40, -440]], [[60, 26], [110, 40], [130, 70], [100, 90]], { n: 9 }); worm(c, 'lower jaw', h, [[0, y - 210, -720], [0, y - 190, -620], [0, y - 90, -500], [0, y + 10, -430]], [[50, 20], [96, 32], [120, 50], [96, 80]], { n: 9 }); lump(c, 'gaping maw', hide(0x5a1622, [fibres(14), wet(6)]), [0, y + 10, -520], [100, 120, 90]);
  for (let i = 0; i < 9; i++) { const a = -1.4 + i * .35, u = Math.sin(a) * 96, w = Math.cos(a); fang(c, 'fang', IVORY, [u, y + 140, -660 - w * 120], [u * .9, y + 30, -650 - w * 120], 13); fang(c, 'fang', IVORY, [u * .85, y - 170, -600 - w * 100], [u * .8, y - 70, -620 - w * 100], 12); } both((q) => { for (const [x, z, e] of [[70, -590, 20], [96, -530, 14]]) eyeball(c, [q * x, y + 190, z], e, [q, .6, -.6], { white: 0x2a1418, iris: 0xe8c040, vein: 0, n: 7 }); });
  // The spike, cocked in its socket.
  lump(c, 'spike joint', hide(0x9a4a50, [fibres(12), wet(5)]), [0, y + 170, 90], [84, 76, 92]); moving(c, 'launching spike', [0, y + 190, 100], { nod: ['x', .12] }, () => { worm(c, 'spike arm', h, [[0, y + 180, 100], [0, y + 420, 260], [0, y + 560, 180]], [50, 38, 42], { n: 7 }); worm(c, 'back spike', hide(0xd8c8a0, [segs(9, .7), end(.8, 1, 0x6a2a28, .15), fibres(14, [.75, 1.2])]), [[0, y + 570, 230], [0, y + 560, 100], [0, y + 500, -260], [0, y + 420, -760]], [40, 46, 27, 2], { n: 6, k: 2 }); }); worm(c, 'stub tail', h, [b.rump, [0, y + 10, 420], [0, y - 60, 470]], [38, 26, 8], { n: 6 });
}

const t = (id, draw, o) => creature(id, draw, SRC, o);
export const NETHER_HOUNDS = [
  t('dog_thing', dog), t('headless_dog_thing', headless), t('kreck', kreck), t('hound_tindalos', (c, r) => houndOfTindalos(c, r)), t('hound_tindalos_afterimage', afterimage),
  t('tindalos', starHound, { wide: .8 }), t('nether_spearfisher', spearfisher),
];
