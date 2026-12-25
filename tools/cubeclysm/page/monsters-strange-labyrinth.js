// The labyrinth's turrets of bone and sinew, the buoys of the flotilla, and the walkers on stilts.
import { E, F, GL, M, P, S, TAU, V, both, box, creature, curve, fang, fx, grooves, line, look, moving, oct, polar, ringY, loft, rod, slab, spot, stain, tube, turn, within } from './monsters-strange-kit.js';
import { cable, lens, mountGun } from './monsters-strange-turrets.js';
import { blots, bands, dots, fibres, hide, legged, lump, membrane, segs, vessels, wet, worm } from './monsters-strange-skin.js';

const SRC = 'monsters-strange-labyrinth.js';
export const BONE = hide(0xd6c8a0, [fibres(26, [.78, 1.16]), blots(4, 0x8a6a4a, { size: .05, a: .5 })]);
export const SINEW = hide(0xb8504e, [fibres(34, [.66, 1.35, .8]), wet(6)]), FLESH = hide(0xa84a4e, [blots(6, [0x7e2c36, 0xc87068], { size: .1, a: .6 }), vessels(5, 0x5a1a26), wet(12)]);
const CART = hide(0xc9c0b4, [segs(7, .74), blots(3, 0xb07068, { size: .08, a: .5 })]), VINE = hide(0x4f7a34, [fibres(26, [.7, 1.35]), blots(4, 0x2f4a22, { size: .06 })]), WOOD = hide(0x6a5238, [fibres(40, [.62, 1.3])]);

/** A long bone with knuckled ends. */
export const longBone = (c, a, b, r, h = BONE) => worm(c, 'long bone', h, [a, V.mix(a, b, .1), V.mix(a, b, .3), V.mix(a, b, .7), V.mix(a, b, .9), b], [r * 1.5, r * 1.7, r, r, r * 1.6, r * 1.4], { n: 6, k: 1 });
/** Ribs, joints and tendons heaped round an axis, from y0 up to y1. */
function pile(c, r, R, y0, y1, n = 16) {
  lump(c, 'packed flesh', FLESH, [0, (y0 + y1) / 2, 0], [R * .8, (y1 - y0) * .54, R * .8], { axis: 'y', bump: .14 });
  for (let i = 0; i < n; i++) { const a = (i / n) * TAU * 2.4, y = y0 + (y1 - y0) * (.08 + .84 * r()), q = R * (.86 + r() * .16), b = a + .6 + r() * .5, e = y + (r() - .5) * (y1 - y0) * .5; if (i % 3 === 0) longBone(c, polar(a, q, y), polar(b, q, e), 17 + r() * 9); else if (i % 3 === 1) lump(c, 'cartilage knuckle', CART, polar(a, q * .95, y), [46 + r() * 30, 40 + r() * 20, 46 + r() * 20], { n: 8, rings: 5, bump: .1 }); else worm(c, 'tendon', SINEW, [polar(a, q * .8, y0 + 10), polar(a + .3, q * 1.12, y), polar(b, q * .8, y1 - 10)], [20, 13, 18], { n: 5 }); }
}
/** The rotating foot under a labyrinth gun: bone feet round a drum of cartilage. */
function footing(c) {
  turn(c, 'rusted base ring', M.rust, [[0, 330], [50, 330], [80, 270]], { n: 14, wrap: true, T: [stain(-300, -300, 300, 300, 0x4a2c1c, 12, { r: 60 })] });
  for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + .3; legged(c, 'bone foot', BONE, [polar(a, 170, 230), polar(a, 380, 210), polar(a, 470, 14)], [42, 36, 16]); worm(c, 'foot tendon', SINEW, [polar(a, 130, 300), polar(a + .1, 330, 250), polar(a, 440, 60)], [16, 11, 8], { n: 5 }); }
}
/** A fishing-net buoy of scrap: barrels, a plank ring, tyres, bright plastic. */
function buoy(c, r, breathing) {
  const raft = () => { turn(c, 'float', E(0xc8642c), [[0, 380], [60, 470], [200, 500], [300, 420], [330, 300]], { n: 16, wrap: true, all: [line([[-600, 190], [600, 190]], 0xe6ddc8, 60), stain(-500, 0, 500, 300, 0x6a4028, 14, { r: 60 })] }); };
  if (breathing) moving(c, 'breathing buoy', [0, 0, 0], { pulse: .05 }, () => { lump(c, 'breathing float', FLESH, [0, 190, 0], [500, 200, 500], { axis: 'y', n: 16, bump: .05 }); for (let i = 0; i < 9; i++) { const a = i * TAU / 9; worm(c, 'float rib', BONE, [polar(a, 250, 380), polar(a, 470, 300), polar(a, 520, 170), polar(a, 420, 30)], [20, 26, 24, 14], { n: 5 }); } }); else raft();
  for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + .2, k = [E(0x3f6a94), M.rust, E(0xd0c8b0), E(0x4a7a58), M.galv, E(0xb83c30)][i]; within(c, { at: polar(a, 520, 150), ry: -a }, () => (i % 2 ? turn(c, 'lashed drum', k, [[-150, 80], [-140, 96], [140, 96], [150, 80]], { axis: 'z', n: 10, wrap: true, L: [line([[-50, 0], [-50, 300]], .7, 9), line([[50, 0], [50, 300]], .7, 9)], R: [line([[-50, 0], [-50, 300]], .7, 9), line([[50, 0], [50, 300]], .7, 9)] }) : box(c, 'scrap plate', k, [-30, -110, -170, 30, 120, 170], { b: 8, all: [stain(-170, -100, 170, 120, 0x6a3c24, 6, { r: 40 })] }))); }
  tube(c, 'lashing', F(0xa58d5c), oct(14, (a) => polar(a, 560, 170 + Math.sin(a * 3) * 16)), 14, { n: 5, closed: true });
}
function boneGun(c, r, y) { // what looks like scrap is cartilage and bone
  within(c, { at: [0, y, 0] }, () => {
    lump(c, 'breech', CART, [0, 0, 60], [130, 120, 190], { bump: .1 }); for (let i = 0; i < 5; i++) both((q) => worm(c, 'breech rib', BONE, [[0, 128, -60 + i * 58], [q * 120, 80, -70 + i * 58], [q * 136, -40, -60 + i * 58], [q * 40, -120, -50 + i * 58]], [13, 17, 15, 9], { n: 5 }));
    worm(c, 'bone barrel', BONE, [[0, 10, -90], [0, 14, -300], [0, 14, -480], [0, 14, -640]], [62, 46, 40, 58], { n: 9, k: 1 }); turn(c, 'muzzle', F(0x1a0f10), [[-650, 34], [-630, 38]], { at: [0, 14, 0], axis: 'z', n: 9 }); both((q) => { worm(c, 'barrel tendon', SINEW, [[q * 70, 40, 60], [q * 74, 40, -200], [q * 40, 20, -540]], [22, 16, 8], { n: 5 }); longBone(c, [q * 60, -60, -60], [q * 40, -20, -420], 16); });
    lens(c, 0, 150, -110, 34, 0xff8a30, M.rust, true); lump(c, 'eye socket', FLESH, [0, 140, -40], [62, 58, 80], { n: 8, rings: 5 });
  });
}
function fleshTurret(c, r) { footing(c); moving(c, 'turning mass', [0, 0, 0], { nod: ['y', .5] }, () => { pile(c, r, 220, 70, 520, 18); boneGun(c, r, 640); worm(c, 'neck', SINEW, [[0, 470, 0], [0, 600, 20]], [110, 90], { n: 8 }); }); }
function fleshBuoy(c, r) {
  buoy(c, r); moving(c, 'turning mass', [0, 0, 0], { nod: ['y', .5] }, () => {
    pile(c, r, 230, 310, 760, 18); mountGun(c, 'm249', [0, 850, -120], { scale: 1.05 }); lump(c, 'grip of flesh', FLESH, [0, 850, 40], [120, 130, 180], { bump: .12 });
    for (let i = 0; i < 4; i++) { const q = i % 2 ? 1 : -1; tube(c, 'copper tube', M.copper, curve([[q * 140, 560 + i * 30, 60], [q * 250, 800, 40 - i * 20], [q * 130, 930, -60 - i * 50], [q * 24, 880, -200 - i * 60]]), 14, { n: 6 }); cable(c, [[q * 120, 520, -140], [q * 200, 700, -230 - i * 20], [q * 26, 830, -240 - i * 60]], 13, [0x2a2c30, 0xb03c2c, 0x3a5a8a, 0x2a2c30][i]); worm(c, 'sinew', SINEW, [[q * 90, 720, -160], [q * 110, 820, -260], [q * 20, 850, -330 - i * 40]], [24, 15, 9], { n: 5 }); }
  });
}
function cannon(c, r, y) {
  moving(c, 'turning cannon', [0, y, 0], { nod: ['y', .4] }, () => {
    turn(c, 'turning platform', M.rust, [[y, 330], [y + 50, 340], [y + 70, 290]], { n: 14, wrap: true, T: [grooves(-300, -300, 300, 300, 8)] }); pile(c, r, 240, y + 50, y + 420, 15);
    within(c, { at: [0, y + 520, 30], rx: .12 }, () => {
      worm(c, 'immense tube', hide(0xcabb96, [segs(9, .55), fibres(30, [.78, 1.15]), vessels(5, 0x8a3a3c)]), [[0, 0, 330], [0, 0, 240], [0, 0, 0], [0, 0, -300], [0, 0, -640], [0, 0, -860], [0, 0, -900]], [130, 200, 190, 160, 150, 190, 196], { n: 12, k: 1 }); turn(c, 'bore', F(0x1a0c0e), [[-908, 118], [-890, 150]], { axis: 'z', n: 12 });
      for (const z of [180, -60, -330, -620]) tube(c, 'bone hoop', P(0xe0d3b0), oct(12, (a) => [Math.cos(a) * (190 + z * .06), Math.sin(a) * (190 + z * .06), z]), 24, { n: 5, closed: true }); both((q) => worm(c, 'cannon tendon', SINEW, [[q * 170, 60, 280], [q * 220, 90, -100], [q * 170, 70, -560], [q * 150, 40, -840]], [40, 30, 22, 10], { n: 6 }));
      for (let i = 0; i < 9; i++) fang(c, 'muzzle tooth', P(0xe0d3b0), [Math.cos(i * TAU / 9) * 170, Math.sin(i * TAU / 9) * 170, -880], [Math.cos(i * TAU / 9) * 150, Math.sin(i * TAU / 9) * 150, -1000], 26);
      box(c, 'sight box', M.rust, [-50, 190, -60, 50, 270, 120], { b: 10 }); lens(c, 0, 232, -70, 30, 0xff8a20, M.dark, true); look(c, { glow: true, novol: true }, () => rod(c, 'orange laser', GL(0xff8a20), [0, 232, -80], [0, 180, -1500], 4, { n: 4 }));
    });
  });
}
function searchlights(c, r) {
  buoy(c, r, true); for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + .4; tube(c, 'pylon leg', M.rust, [polar(a, 260, 330), polar(a + .5, 110, 1350)], [34, 24], { n: 4 }); for (let j = 0; j < 4; j++) rod(c, 'pylon brace', M.copper, polar(a + j * .12, 235 - j * 36, 460 + j * 220), polar(a + TAU / 4 + (j + 1) * .12, 210 - j * 34, 640 + j * 220), 11, { n: 4 }); }
  worm(c, 'spine of bone', hide(0xd6c8a0, [segs(14, .5)]), [[0, 330, 0], [20, 800, 0], [0, 1400, 0]], [70, 54, 60], { n: 7 });
  for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + (i - 1) * 1.15, y = [1330, 1560, 1330][i], p = polar(a, i === 1 ? 170 : 260, y); worm(c, 'light arm', BONE, [[0, y - 160, 0], polar(a, 120, y - 90), p], [40, 34, 30], { n: 6 }); moving(c, 'searchlight', p, { nod: ['y', .3], phase: i / 3 }, () => within(c, { at: p, ry: -a - Math.PI / 2, rx: -.12 }, () => {
    turn(c, 'lamp can', M.copper, [[180, 60], [140, 130], [-60, 170], [-90, 190], [-90, 172], [-70, 160]], { axis: 'z', n: 12 }); turn(c, 'lit lens', GL(0xfff2c0), [[-88, 120], [-74, 162]], { axis: 'z', n: 12 }); for (let k = 0; k < 6; k++) { const t = k * TAU / 6; worm(c, 'bone claw', BONE, [[Math.cos(t) * 90, Math.sin(t) * 90, 190], [Math.cos(t) * 190, Math.sin(t) * 190, 20], [Math.cos(t) * 180, Math.sin(t) * 180, -130]], [15, 17, 6], { n: 5 }); } both((q) => tube(c, 'copper twist', M.copper, curve([[q * 40, -40, 190], [q * 150, -120, 230], [q * 100, -220, 120]]), 16, { n: 5 }));
    look(c, { haze: true, glow: true, novol: true }, () => turn(c, 'beam', F(0xfff2c0), [[-900, 300], [-92, 150]], { axis: 'z', n: 12 }));
  })); }
}
function vineTurret(c, r) {
  loft(c, 'ceiling slab', M.concrete, [ringY(-420, -400, 420, 400, 60, 1900), ringY(-440, -420, 440, 420, 60, 1980)], { crisp: true, wrap: true, D: [stain(-400, -400, 400, 400, 0x4a5a30, 10, { r: 80 })] });
  moving(c, 'hanging tangle', [0, 1900, 0], { nod: ['y', .5] }, () => {
    lump(c, 'knot of vines', hide(0x466a30, [fibres(60, [.6, 1.4]), blots(8, [0x7a2a2c, 0x8a9a30], { size: .06 })]), [0, 1250, 0], [270, 330, 250], { axis: 'y', bump: .16, n: 12 });
    for (let i = 0; i < 18; i++) { const a = i * TAU / 18 * 3.1, q = 180 + r() * 200, h = i % 4 === 0 ? WOOD : i % 5 === 0 ? SINEW : VINE; worm(c, 'hanging vine', h, [polar(a, q, 1910), polar(a + .5, q * .9, 1600), polar(a + 1.2, 240 + r() * 60, 1250 + r() * 100), polar(a + 1.8, 180 + r() * 90, 980), polar(a + 2.1, 120 + r() * 180, 500 + r() * 300)], [30, 26, 34, 24, 5], { n: 5, k: 2 }); }
    for (let i = 0; i < 10; i++) { const a = r() * TAU, y = 1000 + r() * 700, p = polar(a, 260 + r() * 60, y); membrane(c, 'leaf', hide(0x5f9a3c, [fibres(9, [.7, 1.3])]), [[p, p], [V.add(p, polar(a + .5, 60, 20)), V.add(p, polar(a - .5, 60, 20))], [V.add(p, polar(a + .3, 130, -20)), V.add(p, polar(a - .3, 130, -20))], [V.add(p, polar(a, 200, -80)), V.add(p, polar(a, 200, -80))]]); }
    mountGun(c, 'm249', [0, 830, -140], { rx: -.15, scale: 1.15 }); for (let i = 0; i < 5; i++) { const q = i % 2 ? 1 : -1; worm(c, 'gun sling', i % 2 ? VINE : SINEW, [[q * 120, 1050, 60 - i * 60], [q * 80, 900, -20 - i * 90], [0, 780, -40 - i * 90], [-q * 70, 900, -30 - i * 90]], [24, 20, 17, 12], { n: 5 }); } both((q) => { tube(c, 'copper tube', M.copper, curve([[q * 160, 1300, -200], [q * 230, 1050, -260], [q * 40, 860, -200]]), 15, { n: 6 }); cable(c, [[q * 60, 1400, -240], [q * 150, 1100, -330], [q * 30, 880, -320]], 13, q > 0 ? 0xb03c2c : 0x2a2c30); });
    lens(c, 0, 1150, -262, 40, 0xb8ff60, M.rust, true);
  });
  fx(c, 'drip', [60, 700, -60], { color: 0x8a1a20, size: 40, drop: 640, n: 2 }); fx(c, 'drip', [-120, 620, 80], { color: 0xb8c838, size: 40, drop: 560, n: 2 }); turn(c, 'pool of ichor', F(0x5a1a1c), [[0, 210], [8, 190]], { n: 11 });
}
/** Four tall legs, a loosely human torso high above: stiltwalker (bladed steel) and vinewalker (thorny tendrils). */
function walker(c, r, vine) {
  const wire = hide(0x7a4c34, [fibres(70, [.55, 1.45, 1.1]), blots(8, [0x9a6038, 0x4a3026], { size: .06 })]), meat = vine ? hide(0x5c4a38, [fibres(50, [.6, 1.4]), blots(8, [0x4f7a34, 0x7a3a30], { size: .08 })]) : wire;
  worm(c, 'low back', meat, [[0, 1500, 330], [0, 1560, 120], [0, 1580, -90], [0, 1700, -190], [0, 1960, -210], [0, 2110, -200]], [[90, 80], [130, 120], [120, 110], [130, 105], [190, 120], [110, 90]], { n: 10 });
  for (let i = 0; i < (vine ? 26 : 120); i++) { const t = r(), low = t < .4, p = low ? [(r() - .5) * 220, 1540 + r() * 120, 320 - t * 1000] : [(r() - .5) * 340, 1650 + (t - .4) * 720, -200 + (r() - .5) * 230]; if (vine) tube(c, 'loose wire', M.rust, curve([p, V.add(p, [(r() - .5) * 300, 60, (r() - .5) * 300]), V.add(p, [(r() - .5) * 340, -160 - r() * 160, (r() - .5) * 300])], 2), 6, { n: 4 }); else { const o = V.unit([p[0], (r() - .2) * 60, (p[2] + (low ? -100 : 200)) * 1.2]); fang(c, 'wire fur', i % 3 ? M.rust : S(0x8a5a3c), V.add(p, o, -20), V.add(V.add(p, o, 90 + r() * 50), [0, -50, 40]), 7, [0, 12, 0], 3); } }
  for (const [q, z] of [[-1, -120], [1, -120], [-1, 250], [1, 250]]) {
    const o = z < 0 ? -1 : 1, hip = [q * 100, 1560, z], knee = [q * 420, 1720 - (z > 0 ? 90 : 0), z + o * 180], foot = [q * 520, 0, z + o * 420], mid = V.mix(knee, foot, .5);
    if (vine) { worm(c, 'thorned tendril', VINE, [hip, V.mix(hip, knee, .6), knee, V.add(mid, [q * 70, 0, 0]), V.add(foot, [-q * 30, 140, 0]), V.add(foot, [q * 60, 14, o * 90])], [60, 56, 50, 40, 28, 8], { n: 7 }); worm(c, 'twining tube', hide(0x8aa048, [segs(9, .7)]), [hip, V.add(knee, [0, -40, 40]), V.add(mid, [-q * 40, 0, 40]), V.add(foot, [0, 200, 0])], [30, 24, 20, 8], { n: 5 }); for (let i = 0; i < 9; i++) { const p = V.mix(knee, foot, .08 + i * .1), a = i * 2.4; fang(c, 'thorn', P(0xb8a878), p, V.add(p, [Math.cos(a) * 110, 30, Math.sin(a) * 110]), 17); } } else {
      legged(c, 'stilt thigh', wire, [hip, knee], [62, 44]); lump(c, 'stilt knee', hide(0x5a5048, [blots(6, 0x8a5030, { size: .12 })]), knee, 62, { n: 8, rings: 5 });
      const d = V.unit(V.add(foot, knee, -1)), w = V.unit(V.cross(d, [0, 0, 1])); loft(c, 'blade leg', S(0x9aa0a0), [[knee, 46], [mid, 40], [V.mix(knee, foot, .85), 28], [foot, 2]].map(([p, k]) => [V.add(p, w, k * .35), V.add(p, [0, 0, 1], k * 1.7), V.add(p, w, -k * .35), V.add(p, [0, 0, 1], -k * .8)]), { crisp: true });
    }
  }
  both((q) => { const sh = [q * 190, 2010, -210], el = [q * 290, 1720, -260], ha = [q * 230, 1470, -420]; if (vine) { worm(c, 'tube arm', VINE, [sh, el, ha, [q * 200, 1330, -480]], [44, 34, 26, 8], { n: 6 }); worm(c, 'tube arm', hide(0x8aa048, [segs(9, .7)]), [sh, V.add(el, [q * 50, 0, 40]), ha], [22, 20, 8], { n: 5 }); } else { legged(c, 'wire arm', wire, [sh, el, ha], [46, 36, 24]); for (const k of [-1, 0, 1]) fang(c, 'blade finger', S(0x9aa0a0), ha, V.add(ha, [k * 46, -190, -70]), 15); } });
  worm(c, 'neck', meat, [[0, 2090, -205], [0, 2200, -240]], [54, 46], { n: 7 });
  if (vine) { for (let i = 0; i < 3; i++) moving(c, 'foul lung', [0, 2260, -240], { pulse: .12, phase: i / 3 }, () => lump(c, 'lung of dead vines', hide([0x6a5a3a, 0x59663a, 0x7a4a3c][i], [vessels(7, 0x33281c), fibres(20, [.7, 1.3])]), [(i - 1) * 84, 2260 + (i === 1 ? 50 : 0), -250], [80, 130, 92], { axis: 'y', n: 9, bump: .1 })); for (let i = 0; i < 16; i++) { const a = r() * TAU, p = polar(a, 110, 2330); worm(c, 'hanging strand', i % 3 ? hide(0x6a5a3a, [fibres(9)]) : VINE, [[p[0] * .5, 2370, p[2] * .5 - 250], [p[0] * 1.3, 2280, p[2] * 1.2 - 250], [p[0] * 1.5, 2030 - r() * 160, p[2] * 1.4 - 260]], [13, 11, 4], { n: 4, k: 2 }); } fx(c, 'drip', [0, 2050, -320], { color: 0x8aa030, size: 36, drop: 900, n: 2 }); return; }
  // A polished hollow mask: the holes are open darkness behind it.
  lump(c, 'dark of the mask', hide(0x120f10), [0, 2320, -250], [104, 140, 70], { axis: 'y', n: 10, bump: 0 }); const m = S(0xd8d8d0), ov = (q, z) => oct(14, (a) => [Math.cos(a) * 128 * q * (Math.sin(a) < 0 ? .86 : 1), 2320 + Math.sin(a) * 172 * q, z]);
  loft(c, 'polished mask', m, [ov(.98, -250), ov(1, -290), ov(.88, -345), ov(.5, -376)], { crisp: true, wrap: true, F: [] }); for (const [x, y, w, h] of [[-52, 2356, 30, 24], [52, 2356, 30, 24], [0, 2240, 26, 44]]) turn(c, 'mask hole', F(0x0a0808), [[-384, w], [-340, w]], { at: [x, y, 0], axis: 'z', n: 9 });
}
const t = (id, draw, o) => creature(id, draw, SRC, o);
export const LABYRINTH = [
  t('labyrinth_turret_1_1', fleshTurret), t('labyrinth_buoy_turret_1_1', fleshBuoy),
  t('labyrinth_turret_1_2', (c, r) => { for (let i = 0; i < 6; i++) { const a = i * TAU / 6; legged(c, 'platform bone', BONE, [polar(a, 240, 190), polar(a, 400, 170), polar(a, 470, 14)], [44, 38, 20]); } turn(c, 'platform foot', M.rust, [[0, 300], [180, 260]], { n: 12 }); cannon(c, r, 180); }),
  t('labyrinth_buoy_turret_1_2', (c, r) => { buoy(c, r); cannon(c, r, 320); }),
  t('nl_turret_searchlight_1_1', searchlights), t('overgrown_labyrinth_turret_2_1', vineTurret),
  t('stiltwalker_1_1', (c, r) => walker(c, r, false)), t('vinewalker_2_1', (c, r) => walker(c, r, true)),
];
