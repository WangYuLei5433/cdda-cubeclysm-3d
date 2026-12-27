// Turrets: the CROWS II family with its real guns (guns.js), the riot platform, searchlights, the
// loudspeaker, the Exodii and Hub 01 turrets.
import { DRONE_BUILDERS } from './tool-drones.js';
import { GUNS } from './guns.js';
import { E, F, GL, M, P, S, TAU, both, box, creature, embed, fx, grooves, line, loft, look, moving, oct, panel, polar, rect, ringY, rod, slab, spot, stain, tint, tube, turn, within } from './monsters-strange-kit.js';

const SRC = 'monsters-strange-turrets.js';
const byId = new Map(GUNS.map((g) => [g.id, g]));

/** A real gun of the library, upright, its middle at `at`, the muzzle to the front (−z). */
export function mountGun(c, id, at, { rx = 0, ry = 0, scale = 1, ...o } = {}) {
  const g = byId.get(id);
  within(c, { at, rx, ry }, () => embed(c, g.build, { rz: -Math.PI / 2, scale, id, ...o }));
}
/** A round lens in a housing, facing the front. */
export const lens = (c, x, y, z, r, hex = 0x3f8fb0, ring = M.black, lit = false) => {
  turn(c, 'lens bezel', ring, [[0, r * 1.25], [-r * .5, r * 1.25], [-r * .5, r * .95], [-r * .15, r * .9]], { at: [x, y, z], axis: 'z', n: 12 });
  turn(c, 'lens', (lit ? GL : F)(hex), [[-r * .3, r * .3], [-r * .16, r * .92]], { at: [x, y, z], axis: 'z', n: 12 });
  if (!lit) turn(c, 'lens glint', F(0xd8f0f4), [[-r * .36, r * .16], [-r * .3, r * .16]], { at: [x - r * .35, y + r * .38, z], axis: 'z', n: 5 });
};
/** Bolt heads as painted spots. */
export const bolts = (list, r = 7) => (pic) => { for (const [u, v] of list) { spot(u, v, r, .55)(pic); spot(u - r * .2, v + r * .2, r * .55, 1.35)(pic); } };
export const cable = (c, pts, r = 9, hex = 0x24262a) => tube(c, 'cable', F(hex), pts, r, { n: 5 });

/** Spread steel feet, a pedestal and the slewing ring. */
function pedestal(c, m, { h = 520, spread = 430, legs = 4, r = 105, turnA = Math.PI / 4 } = {}) {
  for (let i = 0; i < legs; i++) {
    const a = turnA + (i / legs) * TAU, [x, , z] = polar(a, spread);
    loft(c, 'outrigger', m, [ringY(-46, -30, 46, 30, 6, 0), ringY(-46, -30, 46, 30, 6, 1)].map((ring, k) => ring.map(([u, , v]) => (k ? [x * .96 + u * .7, 62 + v, z * .96] : [Math.cos(a) * 60 + u, 190 + v * 2, Math.sin(a) * 60]))), { crisp: true });
    turn(c, 'foot pad', M.dark, [[0, 78], [22, 78], [34, 44], [66, 30]], { at: [x, 0, z], n: 10 });
    turn(c, 'foot screw', M.bare, [[60, 13], [128, 13], [130, 24], [142, 24]], { at: [x, 0, z], n: 7 });
  }
  turn(c, 'pedestal', m, [[110, r * 1.5], [150, r * 1.55], [178, r * 1.1], [h - 60, r], [h - 40, r * 1.35], [h, r * 1.35]], { n: 12, wrap: true, all: [bolts(oct(6, (a, i) => [-r + i * r * .4, h - 22]), 8), line([[-r, h * .5], [r, h * .5]], .7, 6)] });
  turn(c, 'slewing ring', M.dark, [[h, r * 1.7], [h + 34, r * 1.7], [h + 40, r * 1.5]], { n: 16, wrap: true, all: [grooves(-r * 1.7, h, r * 1.7, h + 34, 14)] });
  cable(c, [[r * .8, h - 90, r * .8], [r * 1.5, h - 60, r * 1.5], [r * 1.3, h + 60, r * 1.4]], 11);
}
/** The M153 CROWS II weapon station on its pedestal, with a gun in the cradle. */
function crows(c, id, s) {
  const m = E(s.paint), d = tint(m, .78), h = s.h ?? 520, y = h + 40, gy = y + 300;
  pedestal(c, m, { h, spread: s.spread ?? 430, r: s.heavy ? 125 : 105 });
  box(c, 'turntable', m, [-190, y, -170, 190, y + 60, 210], { b: 16, F: [bolts([[-150, y + 30], [150, y + 30]])], R: [panel(-120, y + 12, 160, y + 48)], L: [panel(-120, y + 12, 160, y + 48)] });
  both((q) => {
    slab(c, 'yoke arm', d, 'x', [[-120, y + 50], [160, y + 50], [110, y + 240, 20], [60, gy + 60, 30], [-40, gy + 60, 30], [-80, y + 230, 20]], q > 0 ? 118 : -158, q > 0 ? 158 : -118, { b: 7, all: [bolts([[-80, y + 80], [110, y + 80], [0, y + 180]])] });
    turn(c, 'trunnion', M.gray, [[0, 46], [q * 22, 46], [q * 30, 30]], { at: [q * 158, gy, 10], axis: 'x', n: 12 });
  });
  box(c, 'cradle', M.dark, [-62, gy - 112, -260, 62, gy - 62, 230], { b: 8, L: [grooves(-230, gy - 104, 200, gy - 70, 9)], R: [grooves(-230, gy - 104, 200, gy - 70, 9)] });
  both((q) => box(c, 'cradle cheek', M.dark, [q > 0 ? 48 : -118, gy - 100, -40, q > 0 ? 118 : -48, gy + 26, 60], { b: 8 }));
  mountGun(c, s.gun, [0, gy + (s.gunY ?? 0), s.gunZ ?? -120], { rx: .05 });
  // Sights on the left: day camera, thermal imager, laser rangefinder.
  box(c, 'sight head', m, [-372, gy - 90, -150, -172, gy + 130, 150], { b: 18, F: [panel(-350, gy - 70, -194, gy + 110)], L: [panel(-110, gy - 60, 110, gy + 100), bolts([[-120, gy + 105], [120, gy + 105]])], T: [grooves(-350, -100, -200, 110, 6)] });
  lens(c, -304, gy + 62, -154, 42, 0x3f8fb0); lens(c, -224, gy + 66, -154, 24, 0x8c5fb8); lens(c, -262, gy - 34, -154, 34, 0xb8503c);
  box(c, 'sun shade', d, [-366, gy + 116, -214, -178, gy + 136, -130], { b: 5 });
  rod(c, 'sight axle', M.gray, [-180, gy, 10], [-130, gy, 10], 34, { n: 10 });
  // The ammunition box on the right and its belt into the receiver.
  const [bw, bh, bd] = s.ammo ?? [150, 210, 330];
  box(c, 'ammunition box', s.can ? E(s.can) : d, [176, gy - 150, -bd / 2 + 60, 176 + bw, gy - 150 + bh, bd / 2 + 60], { b: 9, R: [panel(-bd / 2 + 90, gy - 130, bd / 2 + 30, gy - 170 + bh), line([[-bd / 2 + 110, gy - 60], [bd / 2, gy - 60]], 0xd8b84c, 16)], F: [line([[190, gy - 170 + bh], [160 + bw, gy - 170 + bh]], .5, 7)] });
  box(c, 'box lid', M.dark, [170, gy - 152 + bh, -bd / 2 + 54, 182 + bw, gy - 132 + bh, bd / 2 + 66], { b: 5 });
  tube(c, 'feed chute', M.gray, [[230, gy - 130 + bh, 40], [214, gy + 128, 20], [130, gy + 130, 0], [56, gy + 44, -10]], [46, 44, 40, 34], { n: 4, crisp: true });
  // Electronics behind, whip aerial.
  box(c, 'fire control box', d, [-140, y + 58, 150, 140, gy - 40, 290], { b: 14, B: [grooves(-110, y + 90, 110, y + 160, 8), spot(80, gy - 80, 12, 0x5fd06a), spot(50, gy - 80, 12, 0xd8a03a)] });
  tube(c, 'aerial', M.black, [[-110, gy - 44, 250], [-116, gy + 210, 270], [-104, gy + 470, 310]], [9, 6, 3], { n: 5 });
  cable(c, [[-100, y + 150, 290], [-250, y + 190, 270], [-290, gy - 84, 100]], 12);
  s.more?.(c, { y, gy, m, d });
  return gy;
}
const plates = (c, { gy, y }) => {
  // Home-made armour: thick mismatched plates welded and bolted round the station.
  const st = [S(0x7b7f7c), S(0x8b6a4e), S(0x646a6e), S(0x9a9484)], weld = (pts) => line(pts, 0xc9b26a, 9);
  slab(c, 'gun shield', st[0], 'z', [[-420, y + 40], [-70, y + 40], [-70, gy + 90], [70, gy + 90], [70, y + 40], [420, y + 40], [400, gy + 200], [250, gy + 290], [-250, gy + 290], [-400, gy + 200]], -330, -300, { b: 6, F: [bolts([[-370, y + 90], [370, y + 90], [-350, gy + 170], [350, gy + 170], [-130, gy + 250], [130, gy + 250]], 15), weld([[-200, y + 40], [-200, gy + 280]]), weld([[200, y + 40], [200, gy + 280]]), stain(-400, y, 400, gy + 280, 0x7a4428, 14, { r: 60 }), rect(-330, gy + 40, -210, gy + 84, 0x15181a)] });
  both((q) => { slab(c, 'side plate', st[q > 0 ? 1 : 2], 'x', [[-316, y + 20], [260, y + 20], [260, gy + 100], [60, gy + 230], [-316, gy + 200]], q > 0 ? 392 : -424, q > 0 ? 424 : -392, { b: 6, all: [bolts([[-260, y + 70], [210, y + 70], [-260, gy + 150], [200, gy + 60]], 15), weld([[-20, y + 20], [-20, gy + 200]]), stain(-300, y, 250, gy + 200, 0x7a4428, 10, { r: 50 })] }); rod(c, 'brace', M.rust, [q * 380, y + 100, 100], [q * 150, y + 80, 60], 16); });
  both((q) => rod(c, 'plate strut', M.rust, [q * 90, 330, -80], [q * 170, 330, -176], 20, { n: 4 }));
  box(c, 'pedestal plate', st[3], [-240, 150, -210, 240, 440, -170], { b: 8, F: [bolts([[-205, 185], [205, 185], [-205, 405], [205, 405]], 15), weld([[-240, 296], [240, 296]])] });
};

function mp5(c) {
  // A powered trolley chassis with a home-made mount: servo pan head, webcam, taped control box.
  const m = E(0x737e68), al = S(0x9aa2a4);
  box(c, 'motorized chassis', m, [-230, 90, -250, 230, 230, 250], { b: 22, F: [panel(-190, 110, 190, 210), bolts([[-205, 160], [205, 160]])], L: [panel(-200, 112, 200, 208)], R: [panel(-200, 112, 200, 208)], T: [grooves(-160, 60, 160, 210, 7)] });
  both((x) => both((z) => { turn(c, 'wheel', M.rubber, [[-34, 80], [-24, 96], [24, 96], [34, 80]], { at: [x * 262, 96, z * 160], axis: 'x', n: 14 }); turn(c, 'hub', al, [[x * 30, 44], [x * 40, 40], [x * 44, 18]], { at: [x * 262, 96, z * 160], axis: 'x', n: 8 }); }));
  turn(c, 'motor', M.copper, [[0, 54], [130, 54]], { at: [-70, 140, 200], axis: 'x', n: 10 });
  turn(c, 'pan servo', M.dark, [[230, 120], [262, 120], [270, 70], [330, 62]], { n: 12 });
  both((q) => slab(c, 'bent bracket', al, 'x', [[-50, 320], [60, 320], [44, 505, 16], [-34, 505, 16]], q > 0 ? 40 : -48, q > 0 ? 48 : -40, { b: 2, all: [spot(5, 470, 15, .5), spot(5, 350, 8, .5)] }));
  box(c, 'bracket floor', al, [-60, 322, -60, 60, 334, 70], { b: 3 });
  mountGun(c, 'hk_mp5', [0, 478, -70], { rx: .03 });
  box(c, 'trigger solenoid', M.gray, [-54, 350, 60, -14, 420, 130], { b: 5 });
  // The control box: a plastic case with a board, a battery and a webcam on a stalk.
  box(c, 'control box', P(0x3c4650), [72, 236, -40, 214, 372, 176], { b: 10, R: [rect(-20, 250, 156, 356, 0x2f7a4c), line([[0, 270], [120, 270], [120, 340]], 0xd8c060, 5), rect(30, 296, 80, 330, 0x22262a), spot(136, 340, 9, 0xe04a3a)], F: [spot(100, 340, 9, 0x5fd06a)] });
  box(c, 'battery', E(0xb03a30), [-220, 232, 60, -100, 336, 210], { b: 6, L: [line([[70, 300], [200, 300]], 0xe8e2d0, 20)] });
  rod(c, 'camera stalk', al, [150, 370, 0], [150, 540, -20], 9);
  box(c, 'webcam', P(0x24282c), [106, 536, -66, 194, 596, 0], { b: 14 }); lens(c, 150, 566, -66, 20, 0x4ab0d0);
  cable(c, [[150, 370, 60], [100, 440, 120], [10, 400, 110]], 8, 0xc24a32); cable(c, [[-150, 336, 120], [-60, 380, 160], [80, 330, 176]], 8, 0x2a2c30); cable(c, [[-130, 336, 120], [-90, 300, 0], [-60, 280, -20]], 8, 0x4a78b0);
  box(c, 'tape', F(0xb8bcbc), [70, 300, -44, 216, 318, 180], { b: 2 });
}

function riot(c) {
  // TALON-derived: the tracked hull with a drum-fed 40 mm launcher, police blue and white.
  embed(c, (p) => DRONE_BUILDERS.bot_secubot(p, { id: 'bot_secubot', key: 5 }), { keep: (b) => !/equipment|sensor strut|aerial|bezel|lens|dark center/.test(b.name) || /bezel|lens|dark center/.test(b.name) && b.faces[0].p[0].y < .3 });
  const bl = E(0x3c5a8c), wh = E(0xd8dce0);
  both((q) => box(c, 'police fender', wh, [q > 0 ? 110 : -276, 236, -290, q > 0 ? 276 : -110, 250, 276], { b: 4, T: [line([[q * 115, -10], [q * 270, -10]], 0x3c5a8c, 60)] }));
  turn(c, 'pillar', M.dark, [[250, 110], [300, 110], [310, 70], [420, 66]], { n: 12 });
  slab(c, 'launcher yoke', bl, 'z', [[-130, 400], [130, 400], [130, 560], [92, 560], [92, 450], [-92, 450], [-92, 560], [-130, 560]], -60, 60, { b: 6 });
  turn(c, 'launcher barrel', M.black, [[-430, 44], [-420, 50], [-300, 50], [-298, 40], [-60, 40]], { at: [0, 560, 0], axis: 'z', n: 12 });
  turn(c, 'bore', F(0x0e0f10), [[-432, 30], [-428, 32]], { at: [0, 560, 0], axis: 'z', n: 10 });
  turn(c, 'revolving drum', bl, [[-70, 96], [-50, 104], [110, 104], [130, 96]], { at: [0, 560, 0], axis: 'z', n: 12, wrap: true, F: oct(6, (a) => spot(Math.cos(a) * 62, 560 + Math.sin(a) * 62, 26, 0x14161a)) });
  box(c, 'receiver', M.dark, [-48, 500, 110, 48, 620, 280], { b: 10 });
  box(c, 'orange band', E(0xe07a24), [-52, 512, 190, 52, 624, 216], { b: 3 });
  both((q) => { box(c, 'beacon', GL(q > 0 ? 0xd83a30 : 0x3a6ae0), [q > 0 ? 60 : -120, 640, 120, q > 0 ? 120 : -60, 690, 180], { b: 12 }); lens(c, q * 170, 540, -70, 30, 0x9fd0d8); });
  box(c, 'beacon bar', M.black, [-130, 616, 112, 130, 642, 190], { b: 6 });
  box(c, 'camera housing', M.dark, [-206, 500, -66, -134, 584, 60], { b: 10 }); box(c, 'camera housing', M.dark, [134, 500, -66, 206, 584, 60], { b: 10 });
  slab(c, 'warning board', wh, 'z', [[-120, 252], [120, 252], [110, 396], [-110, 396]], 130, 146, { b: 3, B: [line([[-90, 350], [90, 350]], 0xb83028, 24), line([[-90, 300], [90, 300]], 0x3c5a8c, 14)] });
}

/** Three searchlights on a pylon; also the flotilla one (monsters-strange-labyrinth.js brings its own flesh). */
function searchlight(c) {
  const m = E(0x5c6656), h = 900;
  for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * TAU / 4, p = polar(a, 360, 40); tube(c, 'pylon leg', m, [p, polar(a, 120, 460), polar(a, 76, h)], [34, 30, 26], { n: 4, crisp: true }); turn(c, 'foot pad', M.dark, [[0, 80], [30, 74], [44, 40]], { at: [p[0], 0, p[2]], n: 8 }); const b = a + TAU / 4; for (const [r, y] of [[300, 180], [200, 330], [118, 470], [96, 640]]) rod(c, 'lattice', M.gray, polar(a, r, y), polar(b, r, y), 11, { n: 4 }); rod(c, 'diagonal', M.gray, polar(a, 300, 180), polar(b, 118, 470), 9, { n: 4 }); }
  box(c, 'generator', E(0x4a5248), [-130, 60, -110, 130, 300, 130], { b: 14, F: [grooves(-100, 90, 100, 200, 8), spot(80, 260, 14, 0x5fd06a)], L: [panel(-80, 90, 100, 270)] });
  turn(c, 'slewing head', M.dark, [[h - 10, 120], [h + 40, 120], [h + 50, 70], [h + 90, 66]], { n: 12 });
  box(c, 'lamp beam', m, [-520, h + 70, -40, 520, h + 130, 60], { b: 10, F: [bolts([[-300, h + 100], [300, h + 100]], 10)] });
  [[-360, .22, 0], [0, 0, 150], [360, -.22, 0]].forEach(([x, ry, up]) => within(c, { at: [x, h + 290 + up, 0], ry, rx: -.06 }, () => {
    both((q) => slab(c, 'lamp fork', M.dark, 'x', [[-20, -170 - up * .9], [50, -170 - up * .9], [40, 20, 12], [-10, 20, 12]], q > 0 ? 160 : -174, q > 0 ? 174 : -160, { b: 3 }));
    if (up) box(c, 'lamp riser', M.dark, [-174, -200 - up * .5, -20, 174, -160 - up * .5, 50], { b: 4 }); else box(c, 'lamp riser', M.dark, [-174, -180, -20, 174, -160, 50], { b: 4 });
    turn(c, 'lamp housing', m, [[-120, 156], [-90, 160], [60, 150], [150, 96], [170, 40]], { axis: 'z', n: 14, wrap: true, T: [grooves(-150, 20, 150, 120, 6)] });
    turn(c, 'reflector', S(0xd8dcdc), [[-122, 150], [-118, 132], [-70, 60]], { axis: 'z', n: 14, open: true });
    turn(c, 'lit glass', GL(0xfff2c0), [[-128, 118], [-119, 140]], { axis: 'z', n: 14 });
    for (const x of [-70, 0, 70]) rod(c, 'guard bar', M.black, [x, -140 + Math.abs(x) * .5, -134], [x, 140 - Math.abs(x) * .5, -134], 6, { n: 4 });
  }));
  box(c, 'sensor', M.black, [-60, h + 140, -90, 60, h + 210, -20], { b: 10 }); lens(c, 0, h + 175, -90, 24, 0xc04038, M.gray, true);
}

function speaker(c) {
  const m = E(0x6f7f8c), y = 520;
  pedestal(c, m, { h: 300, spread: 330, legs: 3, turnA: Math.PI / 2, r: 80 });
  both((q) => slab(c, 'horn fork', M.dark, 'x', [[-40, 330], [60, 330], [40, y + 20, 14], [-20, y + 20, 14]], q > 0 ? 168 : -184, q > 0 ? 184 : -168, { b: 4 })); box(c, 'fork base', M.dark, [-184, 330, -50, 184, 362, 60], { b: 5 });
  const R = (z, w, h) => ringY(-w, -h, w, h, Math.min(w, h) * .4, 0, 3).map(([a, , b]) => [a, y + b, z]);
  loft(c, 'horn', m, [R(150, 70, 60), R(40, 90, 76), R(-90, 170, 130), R(-230, 300, 200), R(-250, 306, 206), R(-240, 280, 184), R(-90, 150, 112), R(20, 70, 58)], { crisp: true, inside: [] });
  turn(c, 'driver', M.black, [[130, 96], [240, 96], [262, 60]], { at: [0, y, 0], axis: 'z', n: 12, wrap: true, T: [grooves(-90, 140, 90, 240, 5)] });
  turn(c, 'phase plug', F(0x20262c), [[-130, 10], [-60, 74], [20, 74]], { at: [0, y, 0], axis: 'z', n: 10 });
  box(c, 'message player', E(0x3f6e8c), [-130, 372, 70, 130, 400, 230], { b: 5 }); box(c, 'amplifier', M.dark, [-140, 120, 110, 140, 290, 260], { b: 10, B: [grooves(-110, 150, 110, 210, 6), spot(90, 250, 11, 0x5fd06a), spot(60, 250, 11, 0xd8a03a)] });
  box(c, 'warning plate', E(0xe0b030), [-70, 206, -118, 70, 286, -100], { b: 3, F: [line([[-50, 262], [50, 262]], 0x20262c, 10), line([[-50, 232], [30, 232]], 0x20262c, 10)] });
  cable(c, [[90, 290, 180], [150, 380, 280], [60, y, 262]], 10);
  // The sound itself: arcs leaving the horn.
  for (const i of [0, 1]) moving(c, 'sound', [0, y, -300], { pulse: .14, phase: i * .5 }, () => look(c, { haze: true, novol: true }, () => both((q) => tube(c, 'sound arc', F(0xf4fafc), Array.from({ length: 9 }, (_, k) => { const t = -.75 + (k / 8) * 1.5; return [q * Math.cos(t) * (340 + i * 90), y + Math.sin(t) * (230 + i * 60), -300 - i * 60]; }), 13, { n: 4 }))));
}

function exodiiTurret(c, r) {
  const b1 = S(0x9a7038), b2 = S(0x6e5a48), st = S(0x59646a), teal = E(0x3e7a78);
  // Four unequal legs from different machines round a gearbox.
  for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * TAU / 4 + (i % 2) * .12, foot = polar(a, 470 + i * 14, 30); tube(c, 'salvaged leg', [b1, st, b2, st][i], [polar(a, 120, 330), polar(a, 330, 300 - (i % 2) * 40), foot], [52, 44, 30], { n: [6, 4, 8, 4][i], crisp: true }); turn(c, 'foot', M.dark, [[0, 74], [26, 70], [40, 34]], { at: [foot[0], 0, foot[2]], n: 7 + i }); rod(c, 'leg ram', M.bare, polar(a, 110, 210), polar(a, 300, 230), 14); }
  turn(c, 'gearbox', b2, [[180, 130], [210, 190], [330, 190], [370, 150], [380, 210], [420, 210]], { n: 9, wrap: true, all: [bolts(oct(8, (_, i) => [-170 + i * 48, 400]), 11), stain(-200, 180, 200, 420, 0x7a3e22, 12)] });
  loft(c, 'main hull', st, [ringY(-230, -170, 210, 260, 50, 420), ringY(-260, -210, 240, 290, 60, 520), ringY(-250, -200, 220, 280, 60, 700), ringY(-150, -120, 130, 190, 40, 800)], { crisp: true, wrap: true, F: [line([[-250, 600], [230, 640]], 0xc9b26a, 8), bolts([[-200, 500], [170, 500], [-190, 680], [160, 690]], 12)], L: [stain(-200, 420, 280, 780, 0x7a3e22, 10), line([[60, 430], [20, 780]], 0xc9b26a, 8)], R: [stain(-200, 420, 280, 780, 0x7a3e22, 10)] });
  slab(c, 'patch plate', b1, 'z', [[-220, 480], [-60, 470], [-40, 660], [-190, 690]], -232, -212, { b: 4, F: [bolts([[-200, 500], [-80, 494], [-66, 640], [-180, 664]], 9)] });
  slab(c, 'foreign plate', teal, 'x', [[-150, 520], [170, 480], [200, 640], [40, 730], [-140, 690]], 246, 268, { b: 5, all: [bolts([[-120, 540], [150, 510], [160, 640], [-110, 670]], 10), line([[-90, 600], [40, 560], [90, 620]], 0xe8d070, 9)] });
  // A heavy machine gun of odd make: thick finned jacket, side drum.
  turn(c, 'gun jacket', M.dark, [[-620, 50], [-600, 62], [-240, 62], [-230, 74], [-120, 74]], { at: [40, 610, 0], axis: 'z', n: 8, wrap: true });
  for (let i = 0; i < 6; i++) turn(c, 'cooling fin', b1, [[0, 86], [14, 86]], { at: [40, 610, -560 + i * 58], axis: 'z', n: 8 });
  turn(c, 'muzzle brake', st, [[-740, 58], [-690, 70], [-640, 70], [-620, 48]], { at: [40, 610, 0], axis: 'z', n: 6 }); turn(c, 'bore', F(0x0c0d0e), [[-744, 24], [-738, 30]], { at: [40, 610, 0], axis: 'z', n: 7 });
  rod(c, 'gas pipe', M.copper, [40, 706, -580], [40, 700, -160], 17); box(c, 'receiver shroud', b2, [-60, 530, -230, 140, 710, -100], { b: 14 });
  turn(c, 'side drum', b1, [[0, 130], [16, 142], [90, 142], [106, 120]], { at: [262, 560, -40], axis: 'x', n: 12, wrap: true, R: [spot(-40, 560, 60, .7, 12), bolts(oct(6, (a) => [-40 + Math.cos(a) * 95, 560 + Math.sin(a) * 95]), 10)] });
  // The eye cluster: three lenses that do not match.
  box(c, 'eye housing', M.black, [-190, 760, -190, -20, 910, 0], { b: 24 }); lens(c, -110, 850, -190, 44, 0xffb040, b1, true); lens(c, -160, 786, -190, 18, 0x6fd8e0, st, true); lens(c, -58, 792, -190, 22, 0xd84a3a, st, true);
  tube(c, 'mast', b1, [[90, 790, 60], [104, 960, 80], [80, 1060, 76]], [18, 14, 10]); turn(c, 'dish', st, [[0, 14], [20, 70], [46, 96], [40, 84], [14, 40]], { at: [80, 1050, 60], axis: 'z', n: 9 });
  cable(c, [[-200, 720, 100], [-330, 600, 160], [-240, 460, 200]], 15, 0xa04030); cable(c, [[-120, 800, 100], [-60, 880, 160], [60, 800, 180]], 12, 0x2f6a88); cable(c, [[180, 470, 260], [260, 380, 250], [150, 300, 160]], 15, 0x3a3c40);
  fx(c, 'puff', [-130, 800, 180], { color: 0x8a8a88, size: 70, rise: 420, n: 2, haze: true });
}

function laserTurret(c) {
  const al = S(0xaab2b6), w = P(0xd8dad4);
  for (let i = 0; i < 3; i++) { const a = Math.PI / 2 + i * TAU / 3; tube(c, 'bare leg', al, [polar(a, 60, 150), polar(a, 300, 40)], 18, { n: 4, crisp: true }); box(c, 'leg pad', M.rubber, [polar(a, 300)[0] - 40, 0, polar(a, 300)[2] - 40, polar(a, 300)[0] + 40, 30, polar(a, 300)[2] + 40], { b: 8 }); }
  turn(c, 'swivel platform', al, [[130, 150], [150, 170], [176, 170], [182, 110]], { n: 14, wrap: true, T: [bolts(oct(8, (a) => [Math.cos(a) * 140, Math.sin(a) * 140]), 8)] });
  // Open frame: nothing covered, coils and capacitors in plain view.
  both((q) => { for (const z of [-120, 170]) rod(c, 'frame post', al, [q * 80, 180, z], [q * 80, 420, z], 11, { n: 4 }); rod(c, 'frame rail', al, [q * 80, 420, -180], [q * 80, 420, 220], 11, { n: 4 }); rod(c, 'frame brace', al, [q * 80, 190, 160], [q * 80, 410, -110], 8, { n: 4 }); });
  for (let i = 0; i < 4; i++) turn(c, 'capacitor', E(0x3f6a9c), [[180, 32], [270, 32], [276, 26]], { at: [i % 2 ? 36 : -36, 0, 20 + (i >> 1) * 76], n: 9 });
  box(c, 'driver board', F(0x2f7a4c), [-66, 280, -110, 66, 292, 170], { b: 1, T: [line([[-40, -80], [-40, 100], [30, 100]], 0xd8c060, 6), rect(-10, -60, 40, -10, 0x202428), rect(-10, 20, 40, 60, 0x202428)] });
  turn(c, 'emitter tube', w, [[-420, 60], [-400, 74], [-300, 74], [-290, 58], [130, 58], [140, 82], [240, 82], [250, 50]], { at: [0, 480, 0], axis: 'z', n: 12, wrap: true, L: [line([[-260, 480], [100, 480]], 0xe07a24, 16)], R: [line([[-260, 480], [100, 480]], 0xe07a24, 16)] });
  for (let i = 0; i < 6; i++) turn(c, 'copper coil', M.copper, [[0, 74], [24, 74]], { at: [0, 480, -240 + i * 52], axis: 'z', n: 10 });
  turn(c, 'emitter lens', GL(0xff4a30), [[-450, 26], [-438, 56]], { at: [0, 480, 0], axis: 'z', n: 12 }); turn(c, 'lens collar', M.black, [[-440, 52], [-440, 80], [-404, 80], [-404, 60]], { at: [0, 480, 0], axis: 'z', n: 12 });
  box(c, 'camera', M.dark, [90, 470, -200, 170, 550, -40], { b: 8 }); lens(c, 130, 510, -200, 28, 0x4ab0d0); box(c, 'weld plate', al, [50, 496, -140, 100, 512, -60], { b: 2, T: [line([[60, -140], [60, -60]], 0xc9b26a, 7)] });
  cable(c, [[60, 276, 60], [150, 340, 180], [40, 470, 236]], 10, 0xd0402c); cable(c, [[-60, 276, 60], [-150, 360, 170], [-40, 470, 236]], 10, 0x2a2c30); cable(c, [[130, 470, -60], [150, 380, 20], [60, 292, 40]], 7, 0x3a6ab0);
  fx(c, 'spark', [30, 300, 60], { color: 0x9fe0ff, size: 16, spread: 70, n: 2 });
}

const t = (id, draw, o) => creature(id, draw, SRC, o);
export const TURRETS = [
  t('turret', mp5), t('turret_searchlight', searchlight), t('turret_riot', riot, { ppm: 110 }), t('turret_speaker', speaker), t('exodii_turret', exodiiTurret), t('robofac_laserturret_mk1', laserTurret),
  t('turret_bmg', (c) => crows(c, 'bmg', { gun: 'm2browning', paint: 0x8a8468, heavy: true, h: 560, spread: 500, gunZ: -330, ammo: [190, 250, 400], can: 0x5c6040 })),
  t('turret_rifle', (c) => crows(c, 'rifle', { gun: 'm249', paint: 0x5f6b56, gunZ: -130, can: 0x4a5040 })),
  t('crows_m240', (c) => crows(c, 'm240', { gun: 'm240', paint: 0xa8936a, gunZ: -210, ammo: [170, 230, 360], can: 0x6b6a48, more: (k, { gy }) => box(k, 'spare ammunition can', E(0x5a6044), [180, gy - 150, 262, 330, gy + 30, 400], { b: 8, R: [line([[280, gy - 60], [380, gy - 60]], 0xd8b84c, 14)] }) })),
  t('turret_rifle_balthazar', (c) => crows(c, 'balthazar', { gun: 'm249', paint: 0x4c5560, gunZ: -130, can: 0x8a3c30, h: 470, more: (k, { y, gy, m }) => { box(k, 'data link', M.black, [-90, gy + 70, 150, 90, gy + 130, 250], { b: 10, B: [spot(-40, gy + 100, 12, 0x5fd06a), spot(0, gy + 100, 12, 0x5fd06a), spot(40, gy + 100, 12, 0xd84a3a)] }); box(k, 'data link post', M.dark, [-20, gy - 50, 190, 20, gy + 74, 230], { b: 4 }); box(k, 'unit stripe', E(0xb04a38), [-194, y + 18, -174, 194, y + 42, -168], { b: 2 }); } })),
  t('turret_artisans', (c) => crows(c, 'artisans', { gun: 'm249', paint: 0x5f6b56, gunZ: -230, more: plates })),
];
