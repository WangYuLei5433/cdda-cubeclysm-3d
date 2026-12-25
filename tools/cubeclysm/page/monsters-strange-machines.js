// Big and odd machines: the Boeing-Daewoo mech suits, the Exodii quadruped, the Hub 01 prototype, the
// labyrinth warlord, the Yrax and the mutinous little factory of the LS lab.
import { E, F, GL, M, P, S, TAU, V, THREE, ball, both, box, creature, curve, fang, flesh, fx, grooves, line, limb, loft, look, moving, oct, panel, polar, put, rect, ringY, rod, slab, spot, stain, tint, tube, turn, within } from './monsters-strange-kit.js';
import { bolts, cable, lens, mountGun } from './monsters-strange-turrets.js';

const SRC = 'monsters-strange-machines.js';

// --- shared machinery ---------------------------------------------------------------------------------

/** A hydraulic ram between two points. */
const ram = (c, a, b, r = 22) => { const m = V.mix(a, b, .55); rod(c, 'ram barrel', M.dark, a, m, r, { n: 7 }); rod(c, 'ram piston', M.chrome, m, b, r * .6, { n: 6 }); };
/** An armoured limb segment: an oblong shell along a → b, w wide (x), d deep. */
const shell = (c, name, m, a, b, w0, d0, w1, d1, o) => flesh(c, name, m, [[a, w0 * .7, d0 * .7], [V.mix(a, b, .12), w0, d0], [V.mix(a, b, .8), w1, d1], [b, w1 * .7, d1 * .7]], [1, 0, 0], 8, o);
const jointX = (c, [x, y, z], r, w, m = M.gray) => { turn(c, 'joint', m, [[-w / 2, r * .7], [-w / 2 + 8, r], [w / 2 - 8, r], [w / 2, r * .7]], { at: [x, y, z], axis: 'x', n: 12 }); turn(c, 'joint cap', M.dark, [[-w / 2 - 8, r * .45], [w / 2 + 8, r * .45]], { at: [x, y, z], axis: 'x', n: 8 }); };

// --- the mech suits: 2.5 m, an open seat in the chest, legs with backward ankles ----------------------------

function mech(c, s) {
  const m = E(s.paint), d = tint(m, .74), k = s.bulk, hip = 1050, top = 1050 + 640 * (s.tall ?? 1), X = 230 * k;
  // Legs.
  both((q) => {
    const H = [q * X * .9, hip, 20], K = [q * X * 1.08, 610, -130], A = [q * X * 1.1, 190, 90];
    jointX(c, H, 120 * k, 170 * k); shell(c, 'thigh armour', m, V.add(H, [0, -10, 0]), K, 105 * k, 120 * k, 82 * k, 90 * k, { wrap: true, F: [line([[-9e3, 830], [9e3, 830]], .55, 8)] });
    jointX(c, K, 88 * k, 180 * k); shell(c, 'shin armour', m, K, A, 88 * k, 105 * k, 62 * k, 66 * k, { wrap: true }); ram(c, V.add(H, [q * 30, -120, 110]), V.add(K, [q * 20, -60, 120]), 24 * k); ram(c, V.add(K, [0, -80, 130]), V.add(A, [0, 40, 90]), 20 * k);
    jointX(c, A, 62 * k, 130 * k);
    slab(c, 'foot', d, 'x', [[-270 * k, 0], [170 * k, 0], [180 * k, 50], [90, 150], [-60, 160], [-270 * k, 70]], q * X * 1.1 - 95 * k, q * X * 1.1 + 95 * k, { b: 12, all: [line([[-250 * k, 40], [160 * k, 40]], .6, 8)] });
    for (const o of [-1, 1]) box(c, 'toe', M.dark, [q * X * 1.1 + o * 55 * k - 34 * k, 0, -350 * k, q * X * 1.1 + o * 55 * k + 34 * k, 56, -240 * k], { b: 10 });
    slab(c, 'knee guard', tint(m, 1.1), 'x', [[-250, 540], [-190, 520], [-190, 720], [-240, 700]], q * X * 1.08 - 70 * k, q * X * 1.08 + 70 * k, { b: 8 });
  });
  box(c, 'pelvis', M.dark, [-X * .9, hip - 90, -120, X * .9, hip + 80, 170], { b: 30 }); turn(c, 'waist ring', M.gray, [[hip + 60, 190 * k], [hip + 130, 190 * k]], { n: 12 });
  // Torso: a cage of armour round an open seat, the battery behind.
  const w = 300 * k; loft(c, 'back armour', m, [ringY(-w * .8, 60, w * .8, 330 * k, 60, hip + 110), ringY(-w, 20, w, 380 * k, 80, hip + 330), ringY(-w, 0, w, 370 * k, 80, top - 60), ringY(-w * .72, 40, w * .72, 300 * k, 60, top + 40)], { crisp: true, wrap: true, B: [panel(-w * .6, hip + 200, w * .6, top - 90), grooves(-w * .4, hip + 230, w * .4, hip + 330, 7)] });
  both((q) => slab(c, 'seat side', m, 'x', [[-230 * k, hip + 130, 30], [90, hip + 110], [90, top - 20], [-60, top + 10, 30], [-250 * k, top - 190, 40]], q > 0 ? w * .74 : -w * .96, q > 0 ? w * .96 : -w * .74, { b: 14, all: [line([[-190, hip + 300], [80, hip + 300]], .6, 8), bolts([[-180, hip + 180], [40, hip + 180], [40, top - 80]], 10)] }));
  box(c, 'seat', F(0x24272a), [-w * .7, hip + 110, -40, w * .7, hip + 200, 80], { b: 14 }); box(c, 'seat back', F(0x2c3034), [-w * .6, hip + 190, 30, w * .6, top - 80, 90], { b: 18, F: [grooves(-w * .5, hip + 230, w * .5, top - 130, 6, 1.5)] });
  both((q) => { slab(c, 'harness', F(0xb8542c), 'x', [[14, hip + 210], [26, hip + 210], [26, top - 120], [14, top - 120]], q * 70 - 22, q * 70 + 22, { b: 2 }); rod(c, 'control stick', M.dark, [q * w * .56, hip + 200, -110], [q * w * .56, hip + 330, -140], 14); turn(c, 'grip', F(0x18191b), [[0, 20], [60, 22], [70, 12]], { at: [q * w * .56, hip + 320, -142], n: 7 }); });
  slab(c, 'lap guard', d, 'z', [[-w * .9, hip + 120], [w * .9, hip + 120], [w * .7, hip + 250, 20], [-w * .7, hip + 250, 20]], -250 * k, -210 * k, { b: 8, F: [line([[-w * .7, hip + 190], [w * .7, hip + 190]], s.mark, 18)] });
  tube(c, 'roll bar', M.gray, [[-w * .84, top - 120, -200 * k], [-w * .7, top + 90, -120], [w * .7, top + 90, -120], [w * .84, top - 120, -200 * k]], 26, { n: 7, crisp: true });
  box(c, 'battery pack', E(0x3a4148), [-w * .55, hip + 260, 340 * k, w * .55, top - 90, 460 * k], { b: 20, B: [spot(-w * .3, top - 150, 22, 0x5fd06a), spot(0, top - 150, 22, 0x5fd06a), spot(w * .3, top - 150, 22, 0xd8a03a), line([[-w * .4, hip + 340], [w * .4, hip + 340]], 0xd8b84c, 20)] });
  both((q) => jointX(c, [q * (w + 60 * k), top - 90, 90], 120 * k, 150 * k)); // shoulders
  s.top(c, { m, d, w, top, hip, k });
}
/** An arm from the shoulder: elbow and wrist points; returns nothing, `m` its shell. */
const arm = (c, m, sh, el, wr, r) => { shell(c, 'upper arm', m, sh, el, r, r * 1.05, r * .8, r * .85); jointX(c, el, r * .85, r * 2); shell(c, 'forearm', m, el, wr, r * .9, r * .95, r * .75, r * .75); ram(c, V.add(sh, [0, -60, 90]), V.add(el, [0, 60, 90]), r * .22); };
const pincer = (c, m, [x, y, z], k, open = .3) => { turn(c, 'wrist', M.gray, [[0, 70 * k], [60 * k, 80 * k]], { at: [x, y, z - 60 * k], axis: 'z', n: 10 }); for (const [q, a] of [[-1, 0], [1, 0]]) { slab(c, 'claw finger', m, 'y', [[x + q * 40 * k, z - 50 * k], [x + q * 95 * k, z - 90 * k], [x + q * (110 + open * 90) * k, z - 230 * k], [x + q * (50 + open * 60) * k, z - 360 * k], [x + q * (36 + open * 60) * k, z - 330 * k], [x + q * (66 + open * 70) * k, z - 220 * k], [x + q * 30 * k, z - 130 * k]], y - 45 * k + a, y + 45 * k + a, { b: 8 }); } slab(c, 'claw thumb', m, 'x', [[z - 50 * k, y - 60 * k], [z - 90 * k, y - 120 * k], [z - 240 * k, y - 130 * k], [z - 330 * k, y - 60 * k], [z - 220 * k, y - 80 * k], [z - 100 * k, y - 40 * k]], x - 36 * k, x + 36 * k, { b: 8 }); };

const recon = (c) => mech(c, { paint: 0x5f6f74, mark: 0x9fd0e0, bulk: .82, tall: 1.05, top(b, { m, d, w, top }) {
  // Scout-sniper: laser rifle on the right arm, a mast of optics, folded cloak of netting, slim arms.
  const sh = (q) => [q * (w + 70), top - 90, 90];
  arm(b, m, sh(1), [w + 110, top - 400, 40], [w + 90, top - 330, -230], 78); mountGun(b, 'recon_mech_laser', [w + 100, top - 290, -520], { scale: 1.35 }); box(b, 'rifle clamp', M.dark, [w + 40, top - 400, -330, w + 160, top - 300, -180], { b: 10 });
  arm(b, m, sh(-1), [-w - 120, top - 410, 60], [-w - 60, top - 420, -220], 74); pincer(b, d, [-w - 60, top - 420, -220], .62);
  tube(b, 'optics mast', M.gray, [[-90, top + 80, 60], [-90, top + 250, 20]], 24); loft(b, 'optics head', m, [ringY(-230, -140, 60, 90, 40, top + 240), ringY(-250, -160, 80, 110, 40, top + 330), ringY(-200, -110, 30, 80, 40, top + 390)], { crisp: true, wrap: true });
  lens(b, -170, top + 310, -165, 52, 0x4ab8f0, M.black, true); lens(b, -50, top + 320, -162, 32, 0xe05a3a, M.black, true); lens(b, 20, top + 280, -160, 20, 0x9adf6a, M.black, true); lens(b, -40, top + 268, -160, 17, 0xe8c850, M.black, true);
  tube(b, 'aerial', M.black, [[200, top + 30, 260], [220, top + 420, 300], [205, top + 640, 330]], [12, 8, 3]); tube(b, 'aerial', M.black, [[150, top + 30, 270], [155, top + 330, 310]], [10, 3]);
  both((q) => box(b, 'thermal cloak roll', F(0x46504c), [q > 0 ? w - 90 : -w - 40, top - 10, 180, q > 0 ? w + 40 : 90 - w, top + 90, 340], { b: 40 }));
} });
const combat = (c) => mech(c, { paint: 0x5a6444, mark: 0xb83a2c, bulk: 1.12, top(b, { m, d, w, top }) {
  // Fire support: the Gatling laser on the right arm, a shield plate and missile box, thick plates.
  const sh = (q) => [q * (w + 80), top - 90, 90];
  arm(b, m, sh(1), [w + 130, top - 420, 60], [w + 120, top - 400, -230], 118); mountGun(b, 'gatling_mech_laser', [w + 130, top - 390, -560], { scale: 1.45 }); box(b, 'gun cradle', M.dark, [w + 20, top - 510, -340, w + 240, top - 420, -160], { b: 12 });
  tube(b, 'power feed', F(0x2a2d31), curve([[w + 200, top - 420, -160], [w + 330, top - 480, 150], [w + 200, top - 300, 420], [w * .5, top - 300, 480]]), 34, { n: 8, crisp: true });
  arm(b, m, sh(-1), [-w - 140, top - 430, 60], [-w - 110, top - 420, -240], 114); pincer(b, d, [-w - 110, top - 420, -240], .86, .1);
  slab(b, 'arm shield', m, 'x', [[-420, top - 660], [10, top - 700], [80, top - 420], [20, top - 180], [-360, top - 200], [-450, top - 420]], -w - 290, -w - 250, { b: 10, all: [line([[-400, top - 430], [40, top - 430]], .6, 10), line([[-300, top - 330], [-100, top - 330]], 0xb83a2c, 24)] }); box(b, 'shield bracket', M.dark, [-w - 256, top - 470, -190, -w - 170, top - 370, -70], { b: 8 });
  both((q) => loft(b, 'pauldron', m, [ringY(q * (w + 80) - 140, -60, q * (w + 80) + 140, 240, 50, top - 60), ringY(q * (w + 80) - 150, -70, q * (w + 80) + 150, 250, 50, top + 40), ringY(q * (w + 80) - 90, -10, q * (w + 80) + 90, 190, 40, top + 100)], { crisp: true, wrap: true }));
  slab(b, 'head guard', m, 'z', [[-190, top + 60], [190, top + 60], [170, top + 250, 40], [-170, top + 250, 40]], -170, -120, { b: 12, F: [rect(-150, top + 140, 150, top + 180, 0xff5038), bolts([[-160, top + 90], [160, top + 90]], 11)] }); box(b, 'lit visor', GL(0xff6a40), [-140, top + 146, -176, 140, top + 172, -168], { b: 2 }); box(b, 'head box', d, [-160, top + 70, -130, 160, top + 230, 60], { b: 20 });
  box(b, 'smoke rack', M.dark, [-w * .7, top + 30, 180, -w * .1, top + 170, 340], { b: 10, F: [spot(-w * .55, top + 100, 26, 0x101214), spot(-w * .4, top + 100, 26, 0x101214), spot(-w * .25, top + 100, 26, 0x101214)] });
} });
const lifter = (c) => mech(c, { paint: 0xd88a2c, mark: 0x24272a, bulk: 1.06, top(b, { m, w, top, hip }) {
  // Load handler: two great clamps, fork tines, work lamps, hazard stripes.
  const black = E(0x2a2d30), haz = (u0, v0, u1, v1) => Array.from({ length: 6 }, (_, i) => line([[u0 + i * (u1 - u0) / 5 - 30, v0], [u0 + i * (u1 - u0) / 5 + 30, v1]], 0x24272a, 26));
  both((q) => { arm(b, m, [q * (w + 80), top - 90, 90], [q * (w + 190), top - 480, 60], [q * (w + 130), top - 640, -260], 128); pincer(b, black, [q * (w + 130), top - 640, -260], 1.25, .55); box(b, 'forearm stripe', E(0xe8c030), [q * (w + 160) - 140, top - 640, -140, q * (w + 160) + 140, top - 540, -20], { b: 12, F: haz(q * (w + 160) - 130, top - 640, q * (w + 160) + 130, top - 540), L: haz(-130, top - 640, -30, top - 540), R: haz(-130, top - 640, -30, top - 540) }); });
  both((q) => { rod(b, 'lamp post', M.gray, [q * w * .6, top + 90, -110], [q * w * .6, top + 150, -120], 16); lens(b, q * w * .6, top + 200, -150, 62, 0xfff0c0, M.black, true); });
  slab(b, 'roof grille', black, 'y', [[-w * .75, -140], [w * .75, -140], [w * .8, 300], [-w * .8, 300]], top + 96, top + 120, { b: 5, T: [grooves(-w * .6, -100, w * .6, 260, 9, .4)] });
  moving(b, 'beacon', [0, top + 170, 200], { flicker: { k: 3, duty: .5 } }, () => turn(b, 'beacon', GL(0xffa030), [[0, 44], [60, 40], [80, 16]], { at: [0, top + 118, 200], n: 10 }));
  both((q) => { box(b, 'exhaust', M.dark, [q * w * .7 - 40, top - 40, 330, q * w * .7 + 40, top + 180, 410], { b: 14 }); }); box(b, 'counterweight', black, [-w * .8, hip + 90, 430, w * .8, hip + 250, 600], { b: 24, B: haz(-w * .7, hip + 100, w * .7, hip + 240) });
} });

// --- the Exodii quadruped --------------------------------------------------------------------------------

function exodiiQuad(c) {
  const br = S(0x9a7038), st = S(0x5a666c), ru = S(0x7a5240), te = E(0x3e7a78), cr = E(0xb8a884);
  const body = 1180;
  loft(c, 'barrel hull', st, [[-560, 150, 130], [-520, 260, 220], [-200, 330, 270], [200, 320, 270], [500, 250, 220], [560, 150, 120]].map(([z, w, h]) => oct(10, (a) => [Math.cos(a) * w, body + Math.sin(a) * h, z])), { crisp: true, wrap: true, all: [stain(-600, 900, 600, 1500, 0x7a3e22, 18, { r: 70 }), line([[-200, 900], [-200, 1500]], 0xc9b26a, 10), line([[200, 900], [200, 1500]], 0xc9b26a, 10)], T: [bolts([[-150, -100], [150, -100], [-150, 100], [150, 100]], 16)] });
  slab(c, 'foreign plate', te, 'x', [[-380, 1080], [60, 1040], [120, 1250], [-60, 1390], [-360, 1330]], 318, 352, { b: 8, all: [bolts([[-330, 1110], [20, 1080], [60, 1240], [-320, 1300]], 15), line([[-250, 1190], [-60, 1160], [-20, 1260]], 0xe8d070, 14)] });
  slab(c, 'patched plate', cr, 'x', [[-100, 1030], [400, 1060], [380, 1300], [-40, 1360]], -354, -320, { b: 8, all: [bolts([[-60, 1060], [360, 1090], [340, 1270], [0, 1320]], 15), stain(-100, 1030, 400, 1340, 0x7a3e22, 8)] });
  // Four heavy legs, each from different machines, treading softly.
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([qx, qz], i) => {
    const H = [qx * 330, body - 40, qz * 380], K = [qx * 610, 820 + (i % 2) * 60, qz * 560], A = [qx * 560, 210, qz * (640 + (i === 0 ? 140 : 0))], ms = [br, st, ru, te][i], m2 = [st, br, cr, ru][i];
    turn(c, 'hip drum', M.gray, [[-90, 120], [-70, 150], [70, 150], [90, 120]], { at: H, axis: 'x', n: 12 }); flesh(c, 'thigh casting', ms, [[H, 90, 90], [V.mix(H, K, .3), 130, 130], [K, 90, 100]], [0, 0, 1], 7); turn(c, 'knee drum', M.dark, [[-100, 90], [-80, 116], [80, 116], [100, 90]], { at: K, axis: 'x', n: 10 });
    flesh(c, 'shin casting', m2, [[K, 86, 90], [V.mix(K, A, .4), 104, 110], [A, 60, 64]], [0, 0, 1], 6); ram(c, V.add(H, [qx * 40, -90, qz * 110]), V.add(K, [0, -120, qz * 90]), 34); cable(c, [V.add(H, [0, 100, 0]), V.add(V.mix(H, K, .6), [qx * 40, 170, 0]), V.add(K, [qx * 60, 40, 0])], 20, [0xa04030, 0x2f6a88, 0x3a3c40, 0x8a7a3a][i]);
    turn(c, 'ankle', M.gray, [[-70, 60], [70, 60]], { at: A, axis: 'x', n: 9 }); turn(c, 'broad foot', M.dark, [[0, 210], [60, 210], [110, 130], [200, 80]], { at: [A[0], 0, A[2]], n: 8, wrap: true, all: [line([[A[0] - 210, 60], [A[0] + 210, 60]], .5, 10)] });
  });
  // Head: a cluster of mismatched eyes on a short neck.
  tube(c, 'neck', M.dark, [[0, 1240, -480], [0, 1330, -680]], [120, 100], { n: 8, crisp: true }); loft(c, 'head casing', br, [ringY(-190, -900, 190, -620, 50, 1210), ringY(-230, -960, 230, -600, 60, 1330), ringY(-170, -900, 170, -630, 50, 1450)], { crisp: true, wrap: true, F: [bolts([[-190, 1240], [190, 1240]], 13)] });
  lens(c, -80, 1350, -965, 76, 0xffb040, st, true); lens(c, 90, 1380, -955, 40, 0x6fd8e0, st, true); lens(c, 120, 1280, -955, 30, 0xe04a3a, st, true); lens(c, 20, 1262, -960, 24, 0xe8e0a0, st, true);
  // The arsenal on its back.
  turn(c, 'gun ring', M.dark, [[1430, 230], [1480, 230], [1490, 190]], { n: 14 }); box(c, 'gun house', ru, [-190, 1480, -170, 190, 1700, 230], { b: 40, F: [line([[-180, 1590], [180, 1590]], .55, 10)] });
  both((q) => { turn(c, 'heavy barrel', M.black, [[-900, 40], [-880, 58], [-760, 58], [-750, 42], [-150, 50]], { at: [q * 90, 1600, 0], axis: 'z', n: 9 }); turn(c, 'bore', F(0x0a0b0c), [[-906, 24], [-898, 30]], { at: [q * 90, 1600, 0], axis: 'z', n: 7 }); });
  within(c, { at: [330, 1500, 120], ry: -.1, rx: .3 }, () => { box(c, 'rocket pod', cr, [-120, -110, -230, 120, 110, 230], { b: 16, F: [-60, 60].flatMap((x) => [-54, 54].map((y) => spot(x, y, 38, 0x14161a))) }); [-60, 60].forEach((x) => [-54, 54].forEach((y) => turn(c, 'rocket', E(0xb83a2c), [[-250, 6], [-226, 26]], { at: [x, y, 0], axis: 'z', n: 7 }))); });
  box(c, 'pod arm', M.dark, [180, 1400, 60, 330, 1470, 180], { b: 12 }); tube(c, 'plasma tube', S(0x8a9aa0), [[-330, 1420, 260], [-330, 1450, -520]], [90, 70], { n: 9, crisp: true }); for (let i = 0; i < 4; i++) turn(c, 'plasma coil', M.copper, [[0, 104], [40, 104]], { at: [-330, 1436 - i * 4, -330 + i * 140], axis: 'z', n: 9 }); turn(c, 'plasma mouth', GL(0x7ae0ff), [[-12, 40], [4, 56]], { at: [-330, 1450, -520], axis: 'z', n: 9 }); rod(c, 'tube strut', M.dark, [-330, 1420, 60], [-210, 1300, 60], 34);
  tube(c, 'mast', br, [[-120, 1650, 200], [-150, 1980, 260], [-130, 2160, 250]], [26, 18, 8]); turn(c, 'dish', cr, [[0, 24], [30, 110], [80, 160], [66, 140], [20, 60]], { at: [-150, 1980, 230], axis: 'z', n: 10 }); both((q) => tube(c, 'exhaust', M.rust, [[q * 150, 1330, 440], [q * 170, 1580, 520]], [44, 50], { n: 8, crisp: true })); for (const q of [-1, 1]) fx(c, 'puff', [q * 170, 1610, 520], { color: 0x7a7a78, size: 130, rise: 500, n: 2, haze: true });
}

// --- Hub 01's prototype ---------------------------------------------------------------------------------------

function prototype(c) {
  const w = P(0xd8dad4), fr = S(0x59646a), o = E(0xd87a30);
  both((q) => {
    const H = [q * 110, 960, 10], K = [q * 126, 540, -70], A = [q * 130, 110, 40]; tube(c, 'leg frame', fr, [H, K, A], [44, 38, 30], { n: 6, crisp: true }); jointX(c, H, 66, 110); jointX(c, K, 56, 120); jointX(c, A, 40, 100); ram(c, V.add(H, [0, -60, 80]), V.add(K, [0, -60, 90]), 17);
    if (q > 0) shell(c, 'thigh plate', w, V.add(H, [0, -70, -16]), V.add(K, [0, 60, -16]), 74, 70, 60, 58); else for (const o2 of [-24, 0, 24]) cable(c, [V.add(H, [o2, -60, -50]), V.add(V.mix(H, K, .5), [o2, 0, -76]), V.add(K, [o2, 50, -46])], 9, [0xd0402c, 0x2a2c30, 0x3a6ab0][(o2 + 24) / 24]);
    if (q < 0) shell(c, 'shin plate', w, V.add(K, [0, -60, -10]), V.add(A, [0, 70, -10]), 66, 70, 48, 50); else cable(c, [V.add(K, [30, -40, 40]), V.add(V.mix(K, A, .5), [50, 0, 60]), V.add(A, [30, 40, 30])], 11, 0x2a2c30);
    slab(c, 'foot', M.dark, 'x', [[-160, 0], [110, 0], [110, 40], [40, 100], [-40, 100], [-160, 40]], q * 130 - 62, q * 130 + 62, { b: 8 });
  });
  box(c, 'pelvis', fr, [-150, 930, -80, 150, 1040, 100], { b: 20 }); tube(c, 'spine', M.gray, [[0, 1030, 40], [0, 1200, 50], [0, 1480, 40]], 48, { n: 8 }); for (const y of [1070, 1120, 1170]) turn(c, 'vertebra', M.dark, [[0, 68], [26, 68]], { at: [0, y, 44], n: 8 });
  for (const [x, k] of [[-70, 0xd0402c], [-46, 0x3a6ab0], [60, 0x2a2c30], [84, 0xd8b030]]) cable(c, [[x, 1030, -30], [x * 1.4, 1120, -80], [x, 1230, -60]], 11, k);
  // The chest: ribs, a turning core, plates on one side only.
  for (const y of [1240, 1310, 1380, 1450]) both((q) => tube(c, 'rib', fr, [[0, y, 90], [q * 170, y + 6, 60], [q * 190, y, -60], [q * 60, y - 10, -120]], 14, { n: 5, crisp: true })); turn(c, 'core', GL(0xff9a40), [[1290, 30], [1310, 50], [1400, 50], [1420, 30]], { n: 9 }); turn(c, 'core cage', M.copper, [[1270, 60], [1290, 66]], { n: 9 }); turn(c, 'core cage', M.copper, [[1420, 66], [1440, 60]], { n: 9 });
  loft(c, 'half chest plate', w, [[1200, 150, 100], [1300, 210, 150], [1440, 226, 160], [1510, 170, 110]].map(([y, x, z]) => [[-14, y, -z - 12], [x * .7, y, -z], [x, y, -z * .4], [x * .96, y, -z * .3], [x * .66, y, -z + 24], [-14, y, -z + 14]]), { crisp: true, wrap: true, F: [line([[0, 1340], [220, 1340]], o.hex, 18)] }); box(c, 'back pack', w, [-130, 1240, 100, 130, 1480, 200], { b: 24, B: [grooves(-90, 1270, 90, 1350, 6)] });
  tube(c, 'collar', fr, [[-230, 1500, 20], [230, 1500, 20]], 40, { n: 7 });
  both((q) => { const Sx = [q * 260, 1490, 10], El = [q * 330, 1200, 50], Wr = q > 0 ? [250, 1130, -240] : [-320, 960, -90]; jointX(c, Sx, 74, 110); tube(c, 'arm frame', fr, [Sx, El, Wr], [40, 34, 28], { n: 6, crisp: true }); jointX(c, El, 50, 100); if (q > 0) { shell(c, 'arm plate', w, V.add(Sx, [10, -60, 0]), V.add(El, [0, 50, 0]), 62, 62, 52, 52); mountGun(c, 'hk_mp5k', [250, 1150, -350], { scale: 1.2 }); box(c, 'gun socket', M.dark, [200, 1090, -290, 300, 1180, -190], { b: 10 }); } else { turn(c, 'shoulder cap', w, [[-70, 60], [-40, 96], [10, 100]], { at: Sx, axis: 'x', n: 10 }); cable(c, [V.add(Sx, [-20, -40, 60]), V.add(El, [-70, 60, 60]), V.add(El, [-20, -60, 30])], 11, 0xd0402c); for (const a of [-1, 0, 1]) limb(c, 'finger', M.gray, [V.add(Wr, [a * 26, 0, -10]), V.add(Wr, [a * 40, -80, -40]), V.add(Wr, [a * 34, -140, -90])], 15, 6, { k: 1, n: 5 }); } });
  // One glowing eye.
  tube(c, 'neck', M.dark, [[0, 1510, 10], [0, 1590, -10]], 42, { n: 8 }); loft(c, 'head shell', w, [ringY(-92, -110, 92, 100, 40, 1580), ringY(-120, -150, 120, 120, 50, 1660), ringY(-104, -130, 104, 110, 50, 1770), ringY(-50, -70, 50, 60, 30, 1810)], { crisp: true, wrap: true, F: [rect(-110, 1650, 110, 1740, 0x1c2024)] }); turn(c, 'eye ring', M.black, [[-190, 58], [-190, 70], [-130, 70]], { at: [0, 1696, 0], axis: 'z', n: 12 }); turn(c, 'glowing eye', GL(0xff5a28), [[-200, 22], [-186, 54]], { at: [0, 1696, 0], axis: 'z', n: 12 });
  slab(c, 'missing panel', M.dark, 'x', [[-60, 1640], [60, 1640], [60, 1750], [-60, 1750]], -128, -112, { b: 4, all: [line([[-40, 1660], [-40, 1730], [40, 1730]], 0xd8b030, 9), spot(20, 1680, 14, 0xd0402c)] }); fx(c, 'spark', [-120, 1300, -80], { color: 0xffc060, size: 22, spread: 80, n: 3 });
}

// --- the labyrinth warlord ------------------------------------------------------------------------------------

const BRASS = S(0xc09a48), BRASS2 = S(0xa07a34), IRON = S(0x3c4046);
/** One tall leg of lapped brass plates from a hip to its iron spike. */
function warlordLeg(c, H, K, A, foot, k = 1) {
  tube(c, 'leg core', IRON, [H, K, A, foot], [70 * k, 62 * k, 48 * k, 14 * k], { n: 7, crisp: true });
  for (const [a, b, r0, r1, n] of [[H, K, 120, 84, 4], [K, A, 96, 60, 5]]) for (let i = 0; i < n; i++) { const p = V.mix(a, b, (i + .06) / n), q = V.mix(a, b, (i + .98) / n), r = (r0 + (r1 - r0) * i / n) * k; flesh(c, 'brass plate', i % 2 ? BRASS2 : BRASS, [[p, r * 1.12, r * 1.06], [q, r * .84, r * .8]], Math.abs(p[0] - q[0]) > Math.abs(p[2] - q[2]) ? [0, 0, 1] : [1, 0, 0], 8, { wrap: true }); }
  ball(c, 'knee boss', BRASS, K, [130 * k, 130 * k, 130 * k], { bump: 0, n: 10 }); for (const o of [-1, 1]) turn(c, 'knee rivet', M.brass, [[o * 126 * k, 40 * k], [o * 144 * k, 26 * k]], { at: K, axis: 'x', n: 8 }); ball(c, 'ankle boss', IRON, A, [76 * k, 76 * k, 76 * k], { bump: 0, n: 8 });
}
function warlord(c) {
  const Y = 1500;
  for (let i = 0; i < 3; i++) { const a = Math.PI / 2 + i * TAU / 3; warlordLeg(c, polar(a, 250, Y - 60), polar(a, 760, Y + 60), polar(a, 860, 420), polar(a, 930, 0)); }
  // The hull: a lapped brass drum; the aperture eye fills its front.
  turn(c, 'hull drum', IRON, [[Y - 220, 260], [Y - 160, 380], [Y + 260, 380], [Y + 340, 250]], { n: 14 }); for (const [y, r] of [[-150, 410], [10, 420], [170, 408]]) turn(c, 'hull plate', y ? BRASS : BRASS2, [[Y + y, r + 8], [Y + y + 130, r - 14]], { n: 14, wrap: true, all: [bolts(oct(12, (_, k) => [-380 + k * 69, Y + y + 30]), 13), stain(-420, Y + y, 420, Y + y + 130, 0x5e4a24, 10)] }); turn(c, 'crown', BRASS2, [[Y + 330, 270], [Y + 390, 200], [Y + 470, 60], [Y + 620, 12]], { n: 10 });
  const ez = -330, ey = Y + 60; turn(c, 'eye barrel', BRASS, [[ez - 190, 250], [ez - 190, 300], [ez - 140, 320], [ez + 120, 330]], { at: [0, ey, 0], axis: 'z', n: 18, open: true }); turn(c, 'iris backing', GL(0xffb44a), [[ez - 134, .5], [ez - 134, 252]], { at: [0, ey, 0], axis: 'z', n: 18, open: true });
  for (let i = 0; i < 9; i++) { const a = i * TAU / 9, p = (t, q) => [Math.cos(a + t) * q, ey + Math.sin(a + t) * q]; slab(c, 'aperture blade', i % 2 ? M.gray : S(0x747c82), 'z', [p(0, 258), p(.75, 256), p(1.18, 96)], ez - 156 + i * 1.5, ez - 146 + i * 1.5, { b: 0 }); } turn(c, 'pupil lens', GL(0xfff2d0), [[ez - 172, 14], [ez - 158, 74]], { at: [0, ey, 0], axis: 'z', n: 12 }); both((q) => slab(c, 'eye lid', BRASS2, 'z', [[-330, ey + 60], [-300, ey + 220], [0, ey + 350], [300, ey + 220], [330, ey + 60], [250, ey + 180], [0, ey + 280], [-250, ey + 180]].map(([x, y]) => [x, q > 0 ? y : 2 * ey - y]), ez - 200, ez - 170, { b: 6 }));
  // The arsenal under the eye.
  box(c, 'weapon rack', IRON, [-330, Y - 330, -330, 330, Y - 210, 200], { b: 20 }); rod(c, 'rack post', IRON, [0, Y - 200, 0], [0, Y - 280, 0], 130, { n: 9 });
  const barrels = (x, y, n, R, r, len, m) => { for (let i = 0; i < n; i++) { const [u, , v] = polar(i * TAU / n, R); turn(c, 'barrel', m, [[-len, r], [-300, r]], { at: [x + u, y + v, 0], axis: 'z', n: 6 }); } for (const z of [-len + 60, -len * .55]) turn(c, 'barrel clamp', BRASS, [[z, R + r * 1.6], [z + 34, R + r * 1.6]], { at: [x, y, 0], axis: 'z', n: 12 }); turn(c, 'gun breech', IRON, [[-340, R + r * 1.4], [-120, R + r * 1.7], [60, R + r]], { at: [x, y, 0], axis: 'z', n: 10 }); };
  barrels(-240, Y - 400, 6, 52, 19, 900, M.black); barrels(240, Y - 400, 1, 0, 62, 1000, M.dark); turn(c, 'cannon mouth', BRASS, [[-1010, 60], [-1040, 90], [-930, 84]], { at: [240, Y - 400, 0], axis: 'z', n: 10 }); turn(c, 'bore', F(0x0a0a0c), [[-1046, 40], [-1036, 56]], { at: [240, Y - 400, 0], axis: 'z', n: 8 });
  box(c, 'launcher box', BRASS2, [-110, Y - 470, -560, 110, Y - 320, 40], { b: 12, F: [-54, 0, 54].flatMap((x) => [spot(x, Y - 430, 20, 0x100c08), spot(x, Y - 366, 20, 0x100c08)]) }); tube(c, 'ammunition belt', M.brass, curve([[-240, Y - 330, -100], [-420, Y - 330, 60], [-330, Y - 190, 180]]), 30, { n: 4, crisp: true });
  fx(c, 'puff', [120, Y + 420, 160], { color: 0xc8c0b0, size: 150, rise: 520, n: 2, haze: true });
}

// --- the Yrax ------------------------------------------------------------------------------------------------------

const GOLD = S(0xd8a840), GOLD2 = S(0xb88428), GOLD3 = S(0xf0cc70), QUARTZ = E(0xc8ccdc), Q2 = E(0xa8aec4), Q3 = E(0xe2e6f0);
/** A closed solid from vertices and faces given as index lists; tones cycle over the faces. */
function solid(c, name, ms, verts, faces) {
  const mid = V.mix([0, 0, 0], verts.reduce((a, v) => V.add(a, v), [0, 0, 0]), 1 / verts.length), P3 = (q) => new THREE.Vector3(...q);
  ms.forEach((m, k) => { const polys = faces.filter((_, i) => i % ms.length === k).flatMap((f) => f.slice(2).map((_, i) => [f[0], f[i + 1], f[i + 2]])).map((t) => { const [a, b, d] = t.map((i) => verts[i]), n = V.cross(V.sub(b, a), V.sub(d, a)), out = V.sub(V.mix(V.mix(a, b, .5), d, .333), mid); return (n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? [a, d, b] : [a, b, d]).map(P3); }); put(c, name, m, polys, { crisp: true }); });
}
/** An angular bipyramid-like gem lofted along a path: rings of n points with twist. */
const gem = (c, name, ms, at, prof, n, twist = 0, sq = 1) => { for (let i = 1; i < prof.length; i++) loft(c, name, ms[i % ms.length], [prof[i - 1], prof[i]].map(([y, r], j) => oct(n, (a) => [at[0] + Math.cos(a + (i - 1 + j) * twist) * Math.max(r, .5), at[1] + y, at[2] + Math.sin(a + (i - 1 + j) * twist) * Math.max(r, .5) * sq])), { crisp: true }); };
/** A jointless faceted leg: one skin along a path. */
const facetLeg = (c, ms, pts, w, n = 4) => { const d = V.sub(pts.at(-1), pts[0]); flesh(c, 'faceted limb', ms[0], pts.map((p, i) => [p, w[i], w[i] * .8]), Math.abs(d[0]) > Math.abs(d[2]) ? [0, 0, 1] : [1, 0, 0], n); };

function trifacet(c) {
  const v = [0, 1, 2].map((i) => polar(-Math.PI / 2 + i * TAU / 3, 420, 420)); solid(c, 'quartz pyramid', [QUARTZ, Q2, Q3], [...v, [0, 980, 0]], [[0, 1, 3], [1, 2, 3], [2, 0, 3], [0, 1, 2]]);
  // At each lower corner a module of two legs, folded like shards of the same pyramid.
  v.forEach((_, i) => { const a = -Math.PI / 2 + i * TAU / 3; solid(c, 'leg module', [Q2, Q3], [polar(a, 330, 400), polar(a, 560, 440), polar(a + .22, 440, 380), polar(a - .22, 440, 380), polar(a, 440, 520), polar(a, 440, 330)], [[0, 2, 4], [2, 1, 4], [1, 3, 4], [3, 0, 4], [0, 2, 5], [2, 1, 5], [1, 3, 5], [3, 0, 5]]); both((q) => { const b = a + q * .42; facetLeg(c, [QUARTZ, Q2, Q3], [polar(a + q * .1, 460, 430), polar(b, 640, 640), polar(b + q * .1, 760, 260), polar(b + q * .12, 800, 0)], [34, 52, 34, 4], 4); }); });
  moving(c, 'inner light', [0, 520, 0], { pulse: .2 }, () => turn(c, 'inner light', GL(0xf0f4ff), [[396, 10], [404, 60], [412, 10]], { n: 3 }));
}
function triakis(c) {
  // A triakis tetra-octahedral spiked body held low, four coils of facets under it.
  const base = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], at = (q, k) => [q[0] * k, 330 + q[1] * k * .62, q[2] * k * 1.15], verts = base.map((q) => at(q, 330)), faces = [];
  for (const x of [0, 1]) for (const y of [2, 3]) for (const z of [4, 5]) { verts.push(at(V.unit(V.add(V.add(base[x], base[y]), base[z])), 330 * 1.22)); const n = verts.length - 1; faces.push([x, y, n], [y, z, n], [z, x, n]); }
  solid(c, 'spiked body', [GOLD, GOLD2, GOLD3], verts, faces);
  for (const [q, z, s] of [[-1, -1, 0], [1, -1, 1], [-1, 1, 1], [1, 1, 0]]) { const pts = Array.from({ length: 10 }, (_, i) => { const t = i / 9, a = (z < 0 ? 4 : 2.3) * q * 1 + t * 5.2 * q * z * (s ? 1 : 1), R = 300 * (1 - t * .55); return [q * 330 + Math.cos(a) * R * .55 * (.3 + t) + q * t * 160, 280 - t * 262 + Math.sin(t * 3.1) * 90, z * 260 + z * t * 230 + Math.sin(a) * R * .5 * (.3 + t)]; }); facetLeg(c, [GOLD2, GOLD, GOLD3], [[q * 190, 330, z * 180], ...pts], [70, 74, 72, 68, 64, 58, 50, 42, 34, 24, 4], 4); }
  turn(c, 'sight facet', GL(0xfff0b0), [[-400, 1], [-386, 34]], { at: [0, 340, 0], axis: 'z', n: 3 });
}
function sphenocorona(c, r) {
  // A vast irregular gem hung in the air; the arrays reach out of its facets.
  const pts = [[0, 1500, 0], [0, 2360, 40], ...oct(5, (a, i) => [Math.cos(a) * (520 + (i % 2) * 150), 1760 + (i % 3) * 60, Math.sin(a) * (560 - (i % 3) * 90)]), ...oct(5, (a, i) => [Math.cos(a + .6) * (430 + (i % 3) * 110), 2130 + (i % 2) * 90, Math.sin(a + .6) * (400 + (i % 2) * 120)])], f = [];
  for (let i = 0; i < 5; i++) { const j = (i + 1) % 5; f.push([0, 2 + i, 2 + j], [2 + i, 2 + j, 7 + i], [2 + j, 7 + j, 7 + i], [1, 7 + i, 7 + j]); }
  moving(c, 'hung', [0, 1900, 0], { bob: 60 }, () => {
    solid(c, 'corona', [GOLD, GOLD2, GOLD3, GOLD], pts, f);
    for (let i = 0; i < 7; i++) { const a = i * TAU / 7 + .2, up = i % 3 - 1, st = [Math.cos(a) * 480, 1880 + up * 160, Math.sin(a) * 460], el = V.add(st, [Math.cos(a) * 340, 120 - up * 60, Math.sin(a) * 340]), tip = V.add(el, [Math.cos(a + .5) * 200, -420 - r() * 160, Math.sin(a + .5) * 200]); facetLeg(c, [GOLD2, GOLD3, GOLD], [V.mix(st, [0, 1880, 0], .3), st, el, tip], [96, 80, 46, 24], 4); for (const d of [-.5, 0, .5]) fang(c, 'manipulator', GOLD3, tip, V.add(tip, [Math.cos(a + d) * 90, -170, Math.sin(a + d) * 90]), 18, [Math.cos(a + d) * 50, 0, Math.sin(a + d) * 50], 3); }
  });
  look(c, { haze: true, glow: true, novol: true }, () => turn(c, 'force ring', F(0xffe8a0), [[960, 470], [966, 520], [972, 470], [966, 420], [960, 470]], { n: 16 }));
}
function apeirogon(c) {
  // Endless surfaces sliding over each other: shells of golden plates, each layer turning its own way.
  const Y = 620; gem(c, 'core', [GOLD2, GOLD], [0, Y, 0], [[-380, 4], [-250, 230], [0, 330], [250, 230], [380, 4]], 12, .26);
  for (let k = 0; k < 4; k++) moving(c, 'flowing surfaces', [0, Y, 0], { spin: [[Math.sin(k * 1.9), 1, Math.cos(k * 1.9)], k % 2 ? 1 : -1] }, () => { for (let i = 0; i < 22; i++) { const y = 1 - (2 * (i + .5)) / 22, a = i * 2.4 + k, q = Math.sqrt(1 - y * y), R = 370 + k * 46, n = [Math.cos(a) * q, y, Math.sin(a) * q], u = V.unit(V.cross(n, [0, 1, .01])), w = V.cross(n, u), at = (s, t, h) => V.add(V.add(V.add([0, Y, 0], n, R + h), u, s), w, t), z = 100 - k * 10; solid(c, 'plate', [[GOLD, GOLD2, GOLD3][(i + k) % 3]], [at(-z, -z * .5, 0), at(z * .4, -z, 4), at(z, z * .3, 0), at(-z * .3, z, 4), at(0, 0, 26)], [[0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4], [0, 1, 2, 3]]); } });
  fx(c, 'spark', [0, Y, 0], { color: 0xfff0b0, size: 30, spread: 480, n: 6 });
}
function lune(c, H, out, k = 1) { // a crescent of burnished gold, its points up and down
  const pts = Array.from({ length: 9 }, (_, i) => { const t = i / 8; return V.add(H, [out[0] * Math.sin(t * Math.PI) * 420 * k + out[0] * t * 330 * k, -H[1] * t ** 1.05, out[2] * Math.sin(t * Math.PI) * 420 * k + out[2] * t * 330 * k]); }), w = [30, 90, 140, 160, 150, 120, 86, 46, 6].map((v) => v * k);
  flesh(c, 'gold lune', GOLD, pts.map((p, i) => [p, w[i] * .5, w[i]]), [-out[2], 0, out[0]], 6);
}
function quadraphract(c) {
  const Y = 2100; for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * TAU / 4; lune(c, polar(a, 260, Y + 30), polar(a, 1), .92); }
  gem(c, 'gem body', [GOLD2, GOLD, GOLD3], [0, Y, 0], [[-420, 8], [-250, 260], [-40, 430], [160, 420], [330, 250], [380, 170]], 8, .39);
  moving(c, 'crown', [0, Y + 420, 0], { spin: ['y', 1] }, () => within(c, { at: [0, Y + 370, 0], rz: .1 }, () => { turn(c, 'goblet crown', GOLD, [[0, 120], [50, 70], [120, 80], [260, 220], [420, 270], [410, 240], [260, 180], [130, 40]], { n: 8 }); for (let i = 0; i < 8; i++) { const a = i * TAU / 8; fang(c, 'crown point', GOLD3, polar(a, 252, 400), polar(a, 290, 520), 34, [0, 0, 0], 4); } turn(c, 'crown light', GL(0xfff0c0), [[140, 20], [160, 90]], { n: 8 }); }));
}
const quadLeg = (c) => { lune(c, [0, 1900, 0], [0, 0, -1], 1.5); gem(c, 'socket gem', [GOLD, GOLD3], [0, 1880, 40], [[-130, 60], [0, 170], [150, 110], [230, 6]], 6, .5); };
function delta(c) { // a kite blade, hovering on edge-light
  const v = [[0, 60, -520], [230, 60, 120], [0, 60, 330], [-230, 60, 120], [0, 105, 40], [0, 20, 40]]; solid(c, 'kite blade', [M.gray, S(0xa8b0b8), M.dark], v, [[0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4], [0, 1, 5], [1, 2, 5], [2, 3, 5], [3, 0, 5]]);
  solid(c, 'gold spine', [GOLD, GOLD3], [[0, 92, -440], [44, 100, 30], [0, 96, 280], [-44, 100, 30], [0, 124, 30], [0, 70, 30]], [[0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4], [0, 1, 5], [1, 2, 5], [2, 3, 5], [3, 0, 5]]); look(c, { haze: true, glow: true, novol: true }, () => both((q) => loft(c, 'motion streak', F(0xffe8a0), [[[q * 180, 50, 160], [q * 200, 50, 150], [q * 190, 70, 155]], [[q * 120, 56, 620], [q * 124, 56, 620], [q * 122, 60, 620]]], { crisp: true })));
}
function monolith(c) {
  // Asymmetric carved edges: every corner cut at its own height and slant.
  const base = [[-300, -230], [-60, -290], [250, -240], [330, 60], [120, 290], [-230, 250], [-330, 40]], ring = (y, k, cut) => base.map(([x, z], i) => [x * (k - (cut[i] ?? 0)), y + (i % 2) * 40 * (y > 0 ? 1 : 0), z * (k - (cut[i] ?? 0))]), g = { crisp: true, wrap: true, F: [line([[-120, 200], [-120, 900], [-60, 980], [-60, 1400]], GOLD3.hex, 14), line([[90, 420], [90, 1050], [150, 1120]], .6, 14)], R: [line([[-60, 260], [-60, 860], [40, 960], [40, 1500]], .6, 14)], L: [line([[60, 300], [60, 1180]], GOLD3.hex, 14)] };
  loft(c, 'foot', GOLD2, [ring(0, 1.1, []), ring(120, 1.1, []), ring(150, .98, [])], g); loft(c, 'shaft', GOLD, [ring(130, .96, []), ring(620, .94, [0, .08, 0, 0, .05]), ring(1240, .86, [.1, 0, 0, .14, 0, 0, .1]), ring(1700, .74, [0, .1, 0, 0, .16, .1])], g);
  loft(c, 'slanted head', GOLD3, [ring(1700, .74, [0, .1, 0, 0, .16, .1]), base.map(([x, z], i) => [x * .3 + 60, 2080 + [0, 40, 190, 170, 60, -40, -60][i], z * .3 + 10])], { crisp: true });
  slab(c, 'carved step', GOLD2, 'x', [[-300, 520], [-250, 470], [-250, 1060], [-290, 1000]], 60, 170, { b: 4 }); slab(c, 'carved step', GOLD3, 'z', [[-330, 700], [-270, 640], [-250, 1300], [-300, 1240]], -60, 60, { b: 4 });
}

// --- the LS lab: little scarlet robots, their printers and the arm -------------------------------------------------

const RED = E(0xc8202c), CREAM = E(0xe8e0d0);
/** A little round robot: three bulbous limbs, a swivel eye, two brow arms that show its mood. */
export function littleBot(c, kind, { wild = false } = {}) {
  const y = 420, body = () => {
    ball(c, 'round body', RED, [0, y, 0], [260, 240, 250], { bump: 0, n: 14, rings: 9, wrap: true, crisp: false, F: [spot(0, y - 120, 40, 0xe8e0d0)] }); turn(c, 'body seam', M.dark, [[y - 12, 262], [y + 12, 262]], { n: 14 });
    for (let i = 0; i < 3; i++) { const a = Math.PI / 2 + i * TAU / 3 + (wild ? .3 : 0), hip = polar(a, 200, y - 80), knee = polar(a, 370, y - 90 + (wild && i === 1 ? 210 : 0)), foot = polar(a, 400, wild && i === 1 ? y + 190 : 105); tube(c, 'limb rod', M.gray, [hip, knee, foot], 34, { n: 7 }); ball(c, 'bulbous limb', RED, knee, 78, { bump: 0, n: 9 }); ball(c, 'bulbous foot', kind === 'medbot' ? CREAM : M.rubber, foot, 104, { bump: 0, n: 10 }); }
    within(c, { at: [0, y + 210, -60], ry: wild ? .5 : 0, rz: wild ? .35 : 0 }, () => {
      turn(c, 'swivel', M.dark, [[-20, 130], [30, 120], [50, 80]], { n: 12 }); turn(c, 'eye casing', CREAM, [[-150, 110], [-140, 130], [40, 130], [90, 80]], { at: [0, 130, 0], axis: 'z', n: 14 });
      const k = wild ? 0xff3a28 : { fixbot: 0x5ad8ff, spotbot: 0xfff4c0, medbot: 0x7af0b0 }[kind]; turn(c, 'eye', GL(k), [[-162, 70], [-150, 104]], { at: [0, 130, 0], axis: 'z', n: 14 }); turn(c, 'pupil', F(0x14181c), [[-170, wild ? 16 : 34], [-160, wild ? 24 : 44]], { at: [wild ? 30 : 0, 130, 0], axis: 'z', n: 9 });
      // Brows: set in a determined slant; flung about when haywire.
      both((q) => { const root = [q * 120, 200, 20], el = wild ? [q * 260, 380 + q * 60, 40] : [q * 200, 330, -40], tip = wild ? [q * 330, 260 + q * 190, -90] : [q * 30, 262, -170]; tube(c, 'brow arm', M.gray, [root, el], 22, { n: 6 }); ball(c, 'brow elbow', RED, el, 40, { bump: 0, n: 8 }); slab(c, 'brow', RED, 'z', [[Math.min(el[0], tip[0]), 0], [Math.max(el[0], tip[0]), 0], [Math.max(el[0], tip[0]), 40], [Math.min(el[0], tip[0]), 40]].map(([x, h]) => [x, h + el[1] + ((x - el[0]) / (tip[0] - el[0])) * (tip[1] - el[1]) - 20]), -190, -150, { b: 8 }); rod(c, 'brow link', M.gray, el, [el[0], el[1], -170], 16, { n: 5 }); });
      if (kind === 'spotbot') { turn(c, 'torch hood', M.dark, [[-250, 160], [-150, 126], [-146, 118], [-246, 150]], { at: [0, 130, 0], axis: 'z', n: 14, open: true }); look(c, { haze: true, glow: true, novol: true }, () => turn(c, 'torch beam', F(0xfff4c0), [[-760, 300], [-252, 140]], { at: [0, 130, 0], axis: 'z', n: 14 })); }
    });
    if (kind === 'fixbot') { tube(c, 'tool arm', M.gray, [[230, y + 40, -60], [370, y + 90, -200], [330, y + 30, -340]], 24, { n: 6 }); slab(c, 'spanner', M.chrome, 'x', [[-330, y + 10], [-330, y + 50], [-470, y + 60], [-500, y + 100], [-560, y + 90], [-520, y + 60], [-520, y + 24], [-560, y - 10], [-500, y - 20], [-470, y + 10]], 318, 342, { b: 4 }); tube(c, 'welder arm', M.gray, [[-230, y + 40, -60], [-360, y + 60, -200], [-300, y - 10, -330]], 24, { n: 6 }); fang(c, 'torch tip', M.copper, [-300, y - 10, -330], [-280, y - 40, -430], 22); if (wild) fx(c, 'spark', [-270, y - 50, -450], { color: 0xffe080, size: 40, spread: 160, n: 5 }); }
    if (kind === 'medbot') { box(c, 'cross', CREAM, [-32, y - 170, -262, 32, y + 20, -232], { b: 5 }); box(c, 'cross', CREAM, [-95, y - 107, -262, 95, y - 43, -232], { b: 5 }); tube(c, 'arm', M.gray, [[-230, y + 40, -60], [-370, y + 60, -200], [-320, y + 20, -330]], 24, { n: 6 }); within(c, { at: [-320, y + 20, -330] }, () => { turn(c, 'syringe', P(0xd8f0e8), [[-170, 34], [10, 34]], { axis: 'z', n: 9 }); turn(c, 'plunger', M.chrome, [[10, 12], [70, 12], [72, 32], [84, 32]], { axis: 'z', n: 7 }); fang(c, 'needle', M.chrome, [0, 0, -170], [0, 0, -300], 7); }); box(c, 'dressing roll', CREAM, [170, y + 150, 30, 290, y + 230, 150], { b: 20, F: [line([[180, y + 190], [280, y + 190]], 0xc8202c, 14)] }); }
    if (kind === 'spotbot') both((q) => { rod(c, 'aerial', M.gray, [q * 110, y + 210, 120], [q * 170, y + 420, 200], 9); ball(c, 'aerial ball', GL(0xffb040), [q * 170, y + 420, 200], 22, { bump: 0, n: 6 }); });
  };
  body();
}
/** The jaw of a printer: toothed steel plates about a glowing gullet. */
function printerMouth(c, y, z, w, open) { box(c, 'gullet', F(0x1a1012), [-w, y - open, z, w, y + open, z + 60], { b: 4 }); box(c, 'furnace glow', GL(0xff7a30), [-w * .7, y - open * .6, z - 6, w * .7, y + open * .5, z + 4], { b: 2 }); both((q) => { slab(c, 'jaw', M.dark, 'x', [[z - 210, y + q * open], [z + 40, y + q * open], [z + 40, y + q * (open + 90)], [z - 170, y + q * (open + 70)]], -w - 30, w + 30, { b: 12, F: [bolts([[-w, y + q * (open + 40)], [w, y + q * (open + 40)]], 13)] }); for (let i = 0; i < 7; i++) { const x = -w + 20 + (i * (2 * w - 40)) / 6; fang(c, 'steel tooth', M.chrome, [x, y + q * (open + 4), z - 180], [x, y - q * Math.min(open * .15, 20) + q * open * .45, z - 190], 26, [0, 0, 0], 4); } }); }
function printer(c, r, wild) {
  const m = E(0x4c5a68), H = 1500; turn(c, 'plinth', M.dark, [[0, 420], [60, 420], [120, 340]], { n: 10 });
  within(c, { rz: wild ? .05 : 0 }, () => {
    loft(c, 'pillar', m, [ringY(-280, -260, 280, 260, 80, 110), ringY(-300, -280, 300, 280, 80, 700), ringY(-260, -240, 260, 240, 80, 1100), ringY(-280, -260, 280, 260, 80, H)], { crisp: true, wrap: true, all: [panel(-220, 950, 220, 1090), ...Array.from({ length: 16 }, (_, i) => spot(-200 + (i % 8) * 56, 1010 + (i >> 3) * 44, 13, [0x5fd06a, 0xff4030, 0xffc040, 0x5ad8ff][(i * (wild ? 1 : 3)) % 4]))] });
    printerMouth(c, 520, -290, 220, wild ? 170 : 110);
    box(c, 'screen', M.black, [-170, 1180, -290, 170, 1400, -230], { b: 12 }); box(c, 'screen glass', GL(wild ? 0xb02018 : 0x1c5a4a), [-150, 1200, -296, 150, 1380, -288], { b: 2, F: wild ? [line([[-110, 1330], [-50, 1260]], 0xffe0c0, 14), line([[-50, 1330], [-110, 1260]], 0xffe0c0, 14), line([[50, 1330], [110, 1260]], 0xffe0c0, 14), line([[110, 1330], [50, 1260]], 0xffe0c0, 14)] : [line([[-120, 1300], [-60, 1300], [-30, 1350], [10, 1240], [40, 1300], [120, 1300]], 0xa0ffd0, 10)] });
    // Tracks winding round the pillar with little bots running on them.
    const tr = (a) => { const q = 330 + Math.sin(a * 3) * 14; return [Math.cos(a) * q, 180 + (a / (TAU * 2.4)) * 1180, Math.sin(a) * q]; }; tube(c, 'track', M.chrome, Array.from({ length: 60 }, (_, i) => tr((i / 59) * TAU * 2.4)), 15, { n: 4 }); tube(c, 'track', M.copper, Array.from({ length: 34 }, (_, i) => { const a = -(i / 33) * TAU * 1.3; return [Math.cos(a) * 345, 1420 - i * 24, Math.sin(a) * 345]; }), 13, { n: 4 });
    for (let i = 0; i < 9; i++) { const a = .5 + i * 1.62, p = tr(a), q = V.mix([0, p[1], 0], p, 1.12); ball(c, 'crawling bot', RED, q, 44, { bump: 0, n: 7, rings: 4 }); turn(c, 'bot eye', GL(wild ? 0xff4030 : 0x5ad8ff), [[0, 16], [10, 12]], { at: [q[0], q[1] + 42, q[2]], n: 6 }); for (const s of [-1, 1]) ball(c, 'bot foot', M.dark, [q[0] + Math.sin(a) * 40 * s, q[1] - 30, q[2] - Math.cos(a) * 40 * s], 18, { bump: 0, n: 5, rings: 3 }); }
    turn(c, 'crown gear', M.gray, [[H, 300], [H + 50, 300], [H + 60, 200], [H + 130, 190]], { n: 12 }); for (const [x, z, h] of [[-100, 60, 260], [90, 90, 180], [40, -90, 220]]) { turn(c, 'stack', M.copper, [[H + 120, 40], [H + 120 + h, 40], [H + 130 + h, 54], [H + 160 + h, 54]], { at: [x, 0, z], n: 8 }); }
    if (wild) { slab(c, 'burst panel', m, 'x', [[-160, 720], [60, 700], [70, 960], [-150, 930]], 330, 350, { b: 5 }); tube(c, 'torn cable', F(0xd0402c), curve([[290, 860, 40], [470, 800, 0], [440, 600, -60]]), 16, { n: 5 }); tube(c, 'torn cable', F(0x3a6ab0), curve([[290, 820, -40], [430, 900, -120], [520, 780, -100]]), 16, { n: 5 }); fx(c, 'spark', [440, 640, -60], { color: 0xffe080, size: 50, spread: 170, n: 5 }); fx(c, 'puff', [-100, H + 440, 60], { color: 0x4a4644, size: 150, rise: 560, n: 3, haze: true }); } else fx(c, 'puff', [90, H + 340, 90], { color: 0xc8ccd0, size: 110, rise: 380, n: 2, haze: true });
  });
  // What it has just thrown up: half-made machines before the mouth.
  for (let i = 0; i < (wild ? 9 : 4); i++) { const x = (r() - .5) * (wild ? 900 : 420), z = -560 - r() * (wild ? 460 : 180); ball(c, 'new machine', i % 3 ? RED : M.gray, [x, 48, z], [50 + r() * 14, 48, 50], { bump: .1, n: 7, rings: 4 }); tube(c, 'odd leg', M.gray, [[x + 30, 50, z], [x + 90, 80, z - 20], [x + 110, 4, z - 30]], 10, { n: 4 }); turn(c, 'odd eye', GL(wild ? 0xff4030 : 0x5ad8ff), [[0, 18], [10, 12]], { at: [x, 92, z], n: 6 }); }
}
function ribcage(c, r, wild) {
  // Jagged steel ribs crossing from one half printer to the other, silvered by a tide of tiny robots.
  both((q) => { box(c, 'printer flank', E(0x4c5a68), [q > 0 ? 560 : -760, 0, -260, q > 0 ? 760 : -560, 1000, 260], { b: 30, [q > 0 ? 'L' : 'R']: [grooves(-200, 200, 200, 800, 9)], F: [spot(q * 660, 860, 20, wild ? 0xff4030 : 0x5fd06a), spot(q * 660, 790, 20, 0xffc040)] }); box(c, 'rail', M.copper, [q > 0 ? 540 : -574, 180, -210, q > 0 ? 574 : -540, 900, 210], { b: 6 }); });
  const n = 9; for (let i = 0; i < n; i++) { const y = 200 + i * 82, z = (i % 2 ? 1 : -1) * 130, s = i % 2 ? 1 : -1, bow = 330 * Math.sin(((i + .8) / n) * 3) + 90; const pts = Array.from({ length: 9 }, (_, k) => { const t = k / 8; return [-560 + t * 1120, y + (k % 2 ? 24 : -14) + (s * (t - .5)) * 170, z * (1 - 2 * t) * .5 - Math.sin(t * Math.PI) * bow]; }); tube(c, 'steel rib', i % 3 ? S(0x8a949c) : S(0x646e78), pts, pts.map((_, k) => (k % 2 ? 34 : 22)), { n: 4, crisp: true }); for (const k of [2, 4, 6]) fang(c, 'rib barb', M.chrome, pts[k], V.add(pts[k], [30, 90, -70]), 20, [0, 0, 0], 3); }
  tube(c, 'spine', M.dark, Array.from({ length: 9 }, (_, i) => [Math.sin(i) * 20, 120 + i * 105, 170]), 48, { n: 6, crisp: true });
  // The swarm draws rings and signs on the ribs.
  for (let g = 0; g < 3; g++) moving(c, 'churning symbols', [0, 520, -80], { spin: ['z', g % 2 ? 1 : -1] }, () => { for (let i = 0; i < 26; i++) { const a = i * TAU / 26, R = 150 + g * 110 + (i % (g + 3) ? 0 : 44), x = Math.cos(a) * R, y = 520 + Math.sin(a) * R; box(c, 'tiny robot', i % 3 ? RED : GL(wild ? 0xff8040 : 0x8ae8ff), [x - 13, y - 13, -430 - g * 14 - 13, x + 13, y + 13, -430 - g * 14 + 13], { b: 4 }); } });
  if (wild) for (const [x, y, q] of [[-250, 720, 130], [230, 610, 160], [-60, 330, 110]]) { turn(c, 'eye socket', M.dark, [[-420, q * 1.05], [-430, q * 1.25], [-300, q * 1.1]], { at: [x, y, 0], axis: 'z', n: 14 }); turn(c, 'great glowing eye', GL(0xffd860), [[-470, q * .4], [-450, q * .85], [-410, q]], { at: [x, y, 0], axis: 'z', n: 14 }); turn(c, 'eye slit', F(0x2a0c08), [[-480, q * .2], [-468, q * .34]], { at: [x, y, 0], axis: 'z', n: 7 }); }
  for (let i = 0; i < 12; i++) ball(c, 'fallen robots', RED, [(r() - .5) * 900, 18, -300 - r() * 260], 22, { bump: .1, n: 5, rings: 3 });
}
function robotArm(c) {
  const y = E(0xd8902c), d = M.dark;
  // The conveyor it works over.
  box(c, 'conveyor bed', E(0x4c5a68), [-900, 60, -1300, 900, 250, -760], { b: 14, F: [bolts([[-820, 160], [-410, 160], [0, 160], [410, 160], [820, 160]], 20)] }); box(c, 'conveyor belt', M.rubber, [-890, 246, -1260, 890, 280, -800], { b: 6, T: [grooves(-880, -1250, 880, -810, 5, .6), ...Array.from({ length: 14 }, (_, i) => line([[-840 + i * 130, -1250], [-840 + i * 130, -810]], .55, 12))] }); for (const x of [-700, 0, 700]) both((q) => box(c, 'bed leg', d, [x - 50, 0, -1030 + q * 200 - 40, x + 50, 64, -1030 + q * 200 + 40], { b: 6 })); ball(c, 'half-made robot', RED, [-520, 380, -1030], 100, { bump: 0, n: 9 }); ball(c, 'half-made robot', RED, [560, 380, -1040], 100, { bump: 0, n: 9 });
  turn(c, 'floor plate', d, [[0, 520], [50, 520], [70, 460]], { n: 14, wrap: true, T: [bolts(oct(10, (a) => [Math.cos(a) * 480, Math.sin(a) * 480]), 24)] }); turn(c, 'turntable', y, [[60, 400], [260, 380], [300, 300]], { n: 14, wrap: true, all: [line([[-400, 160], [400, 160]], 0x24272a, 40)] });
  both((q) => slab(c, 'shoulder cheek', y, 'x', [[-200, 280], [230, 280], [170, 760, 60], [-130, 760, 60]], q > 0 ? 150 : -230, q > 0 ? 230 : -150, { b: 14 })); const Sh = [0, 640, 20], El = [0, 1900, 260], Wr = [0, 1560, -760];
  jointX(c, Sh, 170, 520); flesh(c, 'upper boom', y, [[Sh, 130, 170], [V.mix(Sh, El, .5), 150, 150], [El, 120, 140]], [1, 0, 0], 8, { wrap: true, all: [line([[-300, 1300], [400, 1300]], 0x24272a, 30)] }); ram(c, [170, 760, 220], [170, 1560, 330], 48); jointX(c, El, 180, 420); flesh(c, 'forearm boom', y, [[El, 120, 150], [V.mix(El, Wr, .5), 120, 120], [Wr, 96, 96]], [1, 0, 0], 8); cable(c, curve([[-130, 700, 140], [-260, 1300, 360], [-190, 1960, 340], [-150, 1860, -300], [-90, 1640, -640]]), 36, 0x24272a);
  // Rotating wrist, palm with an eye, five over-jointed fingers half closed.
  turn(c, 'wrist ring', d, [[-60, 120], [60, 120]], { at: Wr, axis: 'z', n: 12 }); ball(c, 'palm', d, [0, 1440, -880], [180, 110, 170], { bump: 0, n: 10 }); tube(c, 'wrist stem', M.gray, [Wr, [0, 1450, -860]], 84, { n: 8 });
  for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * .62 + (i === 4 ? .5 : 0), b = V.add([0, 1410, -880], polar(a, 150)), p1 = V.add(b, polar(a, 170, 40 - i * 14)), p2 = V.add(p1, polar(a + .1, 50, -200)), p3 = V.add(p2, polar(a + .5, -70, -180)), p4 = V.add(p3, polar(a + 1, -110, -90 - i * 8)); [[b, p1], [p1, p2], [p2, p3], [p3, p4]].forEach(([u, v], k) => { tube(c, 'finger link', k % 2 ? y : M.gray, [u, v], [50 - k * 8, 44 - k * 8], { n: 6, crisp: true }); if (k < 3) ball(c, 'finger knuckle', d, v, 54 - k * 8, { bump: 0, n: 7, rings: 4 }); }); fang(c, 'finger tip', M.chrome, p4, V.add(p4, [0, -80, 0]), 22); }
  within(c, { at: [0, 1330, -880] }, () => { turn(c, 'palm socket', M.black, [[-10, 90], [30, 100]], { n: 12 }); turn(c, 'palm eye', GL(0xffc040), [[-34, 30], [-12, 72]], { n: 12 }); }); look(c, { haze: true, glow: true, novol: true }, () => turn(c, 'eye light', F(0xffd890), [[290, 330], [1290, 70]], { at: [0, 0, -880], n: 12 }));
  within(c, { at: [0, 1500, -742], rx: -.25 }, () => { turn(c, 'wrist eye housing', M.black, [[-60, 84], [-50, 94], [40, 94]], { at: [0, 130, 0], axis: 'z', n: 12 }); turn(c, 'wrist eye', GL(0xffc040), [[-74, 36], [-58, 74]], { at: [0, 130, 0], axis: 'z', n: 12 }); });
}

const t = (id, draw, o) => creature(id, draw, SRC, o);
export const MACHINES = [
  t('mech_recon', recon, { wide: 1.22 }), t('mech_combat', combat, { wide: 1.08 }), t('mech_lifter', lifter), t('exodii_quad', exodiiQuad), t('robofac_prototype', prototype, { wide: 1.3 }),
  t('wells_machine', warlord), t('wells_machine_leg', (c) => { warlordLeg(c, [0, 1900, 200], [0, 1500, -420], [0, 480, -330], [0, 0, -420], 1.45); ball(c, 'hip boss', BRASS2, [0, 1900, 200], 230, { bump: 0, n: 10 }); turn(c, 'hip socket', IRON, [[-260, 130], [260, 130]], { at: [0, 1900, 200], axis: 'x', n: 10 }); tube(c, 'steam pipe', M.copper, curve([[190, 1900, 160], [230, 1620, -260], [170, 1150, -520], [120, 700, -440]]), 26, { n: 6 }); }),
  t('yrax_trifacet', trifacet), t('yrax_triakis', triakis), t('yrax_sphenocorona', sphenocorona), t('golden_monolith', monolith), t('yrax_apeirogon', apeirogon), t('yrax_quadraphract', quadraphract), t('yrax_quadraphract_leg', quadLeg), t('yrax_delta', delta),
  t('LS_fixbot', (c) => littleBot(c, 'fixbot')), t('LS_spotbot', (c) => littleBot(c, 'spotbot')), t('LS_medbot', (c) => littleBot(c, 'medbot')), t('LS_fixbot_haywire', (c) => within(c, { at: [0, 60, 0], rz: .5 }, () => littleBot(c, 'fixbot', { wild: true }))),
  t('LS_robot_arm', robotArm), t('LS_sparkgenerator', (c, r) => printer(c, r, false)), t('LS_sparkgenerator_haywire', (c, r) => printer(c, r, true)), t('LS_sparkgenerator_aux', (c, r) => ribcage(c, r, false)), t('LS_sparkgenerator_aux_haywire', (c, r) => ribcage(c, r, true)),
];
