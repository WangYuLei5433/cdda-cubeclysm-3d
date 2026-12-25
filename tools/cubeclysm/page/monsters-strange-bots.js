// Drones, hacks and unmanned ground vehicles. They match the inactive robot items (tool-drones.js,
// tool-robots.js), switched on: rotors turning, lights lit, their real weapons and payloads mounted.
import { DRONE_BUILDERS } from './tool-drones.js';
import { ROBOT_BUILDERS } from './tool-robots.js';
import { E, F, GL, M, P, S, TAU, both, box, creature, drum, embed, fx, grooves, line, loft, look, moving, oct, polar, rect, ringY, rod, slab, spot, tint, tube, turn, within } from './monsters-strange-kit.js';
import { bolts, cable, lens, mountGun } from './monsters-strange-turrets.js';

const SRC = 'monsters-strange-bots.js';
const rotorSpin = (b) => (/propeller blade/.test(b.name) ? { name: 'rotor', anim: { spin: ['y', 9] } } : null);
/** One of the inactive robot items, standing here switched on. */
const item = (c, id, o = {}) => embed(c, (p) => (DRONE_BUILDERS[id.toLowerCase()] ?? ROBOT_BUILDERS[id])(p, { id: id.toLowerCase(), key: 7 }), { spin: rotorSpin, ...o });
/** A propeller of two blades turning about (x, y, z), with a faint disc of blur. */
function propeller(c, x, y, z, r, turns = 9, a = 0, m = F(0x2a3036)) {
  moving(c, 'rotor', [x, y, z], { spin: ['y', turns] }, () => { for (const q of [0, Math.PI]) within(c, { at: [x, y, z], ry: a + q }, () => loft(c, 'blade', m, [[r * .08, r * .07, 4], [r * .45, r * .16, 5], [r * .94, r * .07, 1]].map(([u, w, t]) => [[u, -t, -w], [u, t, -w * .3], [u, t * .4, w]]), { crisp: true, solid: true })); });
  look(c, { haze: true, novol: true }, () => turn(c, 'rotor blur', F(0xaab4b8), [[-1, r * .93], [1, r * .93]], { at: [x, y, z], n: 14 }));
}

// --- the hacks: palm-sized quadcopters round their payload -------------------------------------------

const HACKS = { EMP_hack: 0x897897, c4_hack: 0xa66a52, flashbang_hack: 0xd1b86a, gasbomb_hack: 0x77936d, grenade_hack: 0x7b8475, manhack: 0x9b5043, tazer_hack: 0x5e9c99 };
/** Drawn ten times life size: four ducted rotors on a dark hull, a payload cage below, a red eye. */
export function hack(c, kind, { still = false } = {}) {
  const trim = E(HACKS[kind]), hull = P(0x3c444a), y = 640;
  loft(c, 'hull', hull, [ringY(-150, -190, 150, 190, 60, y - 60), ringY(-190, -240, 190, 230, 70, y), ringY(-140, -180, 140, 180, 60, y + 70)], { crisp: true, wrap: true });
  loft(c, 'coloured cowl', trim, [ringY(-150, -190, 150, 170, 60, y + 40), ringY(-120, -150, 120, 140, 50, y + 100), ringY(-60, -90, 60, 80, 30, y + 118)], { crisp: true, wrap: true, T: [line([[-70, 0], [70, 0]], 0xe8e2d0, 22)] });
  both((qx) => both((qz) => {
    const x = qx * 350, z = qz * 330;
    tube(c, 'arm', hull, [[qx * 130, y + 10, qz * 130], [x, y, z]], [46, 34], { n: 4, crisp: true });
    turn(c, 'duct', kind === 'manhack' ? S(0x59626a) : trim, [[-40, 236], [-52, 252], [-20, 268], [36, 262], [44, 246], [10, 236], [-40, 236]], { at: [x, y, z], n: 14 });
    turn(c, 'motor', M.black, [[-46, 44], [10, 52], [30, 30]], { at: [x, y, z], n: 8 });
    if (!still) propeller(c, x, y + 34, z, 232, qx * qz > 0 ? 9 : -9, .6 * qx);
  }));
  box(c, 'eye housing', M.black, [-80, y - 70, -310, 80, y + 40, -200], { b: 24 }); lens(c, 0, y - 14, -310, 36, 0xff3a28, M.gray, true);
  both((q) => { rod(c, 'cage rail', M.dark, [q * 150, y - 40, -170], [q * 190, y - 440, -140], 13, { n: 4 }); rod(c, 'cage rail', M.dark, [q * 150, y - 40, 170], [q * 190, y - 440, 140], 13, { n: 4 }); rod(c, 'landing skid', M.dark, [q * 190, y - 440, -260], [q * 190, y - 440, 250], 16, { n: 5 }); });
  if (kind === 'manhack') PAYLOAD.manhack(c); else within(c, { at: [0, y - 215, -70], scale: 1.4 }, () => PAYLOAD[kind](c, 0));
}
const PAYLOAD = {
  EMP_hack(c, y) { // a blue grenade body wound with copper, crackling
    turn(c, 'EMP grenade', E(0x4a6ea8), [[-190, 60], [-160, 96], [150, 96], [180, 60]], { at: [0, y, 0], axis: 'z', n: 12, wrap: true, L: [line([[-150, y], [140, y]], 0xe8e2d0, 24)], R: [line([[-150, y], [140, y]], 0xe8e2d0, 24)] });
    for (const z of [-120, -50, 20, 90]) turn(c, 'copper winding', M.copper, [[0, 112], [28, 112]], { at: [0, y, z], axis: 'z', n: 12 });
    fx(c, 'spark', [0, y, -30], { color: 0x8fc8ff, size: 34, spread: 170, n: 4 });
  },
  c4_hack(c, y) { // tan blocks, taped, with a detonator and wires
    for (const [x, k] of [[-58, 0xd0c49a], [58, 0xc6ba90]]) box(c, 'C-4 block', P(k), [x - 56, y - 70, -190, x + 56, y + 70, 190], { b: 10, F: [line([[x - 40, y], [x + 40, y]], 0x5a5a3a, 9)], L: [line([[-150, y + 10], [150, y + 10]], 0x5a5a3a, 12), line([[-150, y - 20], [60, y - 20]], 0x5a5a3a, 9)] });
    for (const z of [-110, 110]) box(c, 'black tape', F(0x202224), [-120, y - 76, z - 22, 120, y + 76, z + 22], { b: 3 });
    box(c, 'detonator', M.dark, [-50, y - 128, -60, 50, y - 66, 60], { b: 8, D: [spot(0, 0, 18, 0xff3a28)], F: [rect(-34, y - 116, 34, y - 82, 0xd83020)] });
    cable(c, [[-30, y - 90, -60], [-90, y - 100, -150], [-60, y - 20, -210]], 10, 0xd0382c); cable(c, [[30, y - 90, -60], [90, y - 110, -150], [60, y - 10, -210]], 10, 0x3a68b8);
  },
  flashbang_hack(c, y) { // a grey perforated tube with a light band and hex ends
    turn(c, 'flashbang body', S(0x8a9094), [[-150, 84], [150, 84]], { at: [0, y, 0], axis: 'z', n: 12, wrap: true, ...Object.fromEntries(['L', 'R'].map((k) => [k, [-90, -30, 30, 90].flatMap((z) => [spot(z, y + 30, 16, 0x18191c), spot(z + 20, y - 30, 16, 0x18191c)])])) });
    for (const z of [-186, 150]) turn(c, 'hex end', S(0xb8bec2), [[0, 100], [36, 100]], { at: [0, y, z], axis: 'z', n: 6 }); turn(c, 'pale band', E(0xe6e2c8), [[-14, 88], [14, 88]], { at: [0, y, 0], axis: 'z', n: 12 });
    turn(c, 'fuze', M.brass, [[186, 46], [230, 40]], { at: [0, y, 0], axis: 'z', n: 8 }); fx(c, 'spark', [0, y, -200], { color: 0xffffe0, size: 40, spread: 60, n: 2 });
  },
  gasbomb_hack(c, y) { // a tall grey can with a red band, leaking
    turn(c, 'gas canister', E(0x8c968c), [[-190, 70], [-176, 90], [170, 90], [184, 70]], { at: [0, y, 0], axis: 'z', n: 12, wrap: true, L: [grooves(60, y - 60, 150, y + 60, 4)], R: [grooves(60, y - 60, 150, y + 60, 4)] });
    turn(c, 'red band', E(0xc03a30), [[-120, 93], [-70, 93]], { at: [0, y, 0], axis: 'z', n: 12 }); turn(c, 'valve', M.brass, [[184, 30], [230, 30], [236, 44], [250, 44]], { at: [0, y, 0], axis: 'z', n: 7 });
    fx(c, 'puff', [0, y, 240], { color: 0xd8dcb0, size: 130, rise: 260, n: 3, haze: true });
  },
  grenade_hack(c, y) { // an olive ball grenade with its lever and ring
    turn(c, 'grenade', E(0x56603c), [[-124, 40], [-86, 104], [0, 128], [86, 104], [124, 40]], { at: [0, y, 0], axis: 'z', n: 12, wrap: true, L: [line([[-60, y], [60, y]], 0xd8b84c, 14)], R: [line([[-60, y], [60, y]], 0xd8b84c, 14)] });
    turn(c, 'fuze', M.bare, [[120, 46], [170, 46], [176, 34], [204, 34]], { at: [0, y, 0], axis: 'z', n: 8 }); slab(c, 'safety lever', M.gray, 'x', [[196, y + 40], [196, y + 58], [60, y + 150], [-60, y + 140], [-60, y + 126], [60, y + 134]], -20, 20, { b: 2 });
    tube(c, 'pull ring', M.bare, oct(9, (a) => [70 + Math.cos(a) * 44, y + 10 + Math.sin(a) * 44, 186]), 8, { closed: true, n: 4 });
  },
  tazer_hack(c, y) { // a yellow taser strapped to the front
    box(c, 'taser grip', P(0x24282c), [-44, y - 100, -40, 44, y + 60, 90], { b: 14 }); box(c, 'taser body', E(0xe0bc30), [-60, y + 20, -330, 60, y + 130, 70], { b: 16, L: [line([[-300, y + 50], [40, y + 50]], 0x24282c, 16)], R: [line([[-300, y + 50], [40, y + 50]], 0x24282c, 16)] });
    box(c, 'cartridge', P(0x24282c), [-54, y + 26, -390, 54, y + 120, -326], { b: 8 }); both((q) => rod(c, 'electrode', M.bare, [q * 32, y + 72, -390], [q * 32, y + 72, -440], 10, { n: 5 }));
    for (const z of [-180, 30]) box(c, 'strap', F(0x24282c), [-140, y + 128, z - 20, 140, y + 160, z + 20], { b: 3 }); fx(c, 'spark', [0, y + 72, -450], { color: 0xa8e0ff, size: 34, spread: 60, n: 4 });
  },
  manhack(c) { // no payload: a whirling ring of blades about the whole craft
    moving(c, 'blades', [0, 640, 0], { spin: ['y', 7] }, () => { turn(c, 'blade ring', S(0x7a848a), [[-14, 610], [-14, 650], [14, 650], [14, 610], [-14, 610]], { at: [0, 640, 0], n: 20 }); for (let i = 0; i < 10; i++) within(c, { at: [0, 640, 0], ry: i * TAU / 10 }, () => slab(c, 'cutting blade', S(0xc8d0d4), 'y', [[-90, 636], [70, 630], [100, 690], [30, 860], [-10, 780]], -9, 9, { b: 4, T: [line([[30, 850], [96, 690]], 1.4, 14)] })); });
    box(c, 'battery', E(0x9b5043), [-100, 380, -160, 100, 520, 160], { b: 20 }); 
  },
};

// --- the lab's security drones -------------------------------------------------------------------------

const GUARDS = { GM: 0x5fd080, YM: 0xffb84a, BM: 0x4a8cff, BM2: 0x4ad8e8, GR: 0xb8e060, BS: 0xe8ecf0 };
function guardDrone(kind) {
  return (c) => {
    item(c, `bot_lab_security_drone_${kind}`);
    const k = GUARDS[kind], d = M.dark;
    // On: the lens lit, a beacon in the zone's colour, a scanning fan of light below the nose.
    turn(c, 'lit lens', GL(k), [[-12, 20], [0, 26]], { at: [-49, 136, -286], axis: 'z', n: 10 });
    turn(c, 'speaker cone', d, [[-10, 34], [0, 34]], { at: [47, 136, -268], axis: 'z', n: 10 }); turn(c, 'speaker cap', F(0x9aa4a8), [[-13, 10], [-8, 14]], { at: [47, 136, -270], axis: 'z', n: 8 });
    moving(c, 'beacon', [0, 224, 90], { flicker: { k: 2, duty: .6 } }, () => turn(c, 'beacon', GL(k), [[0, 24], [20, 20], [30, 8]], { at: [0, 208, 110], n: 8 }));
    look(c, { haze: true, glow: true, novol: true }, () => loft(c, 'scan fan', F(k), [[[-52, 134, -290], [-46, 134, -290], [-46, 138, -290], [-52, 138, -290]], [[-150, 10, -470], [52, 10, -470], [52, 14, -474], [-150, 14, -474]]], { crisp: true }));
    const mast = (x, z, h) => { rod(c, 'antenna', d, [x, 195, z], [x, 195 + h, z + 14], 5, { n: 4 }); turn(c, 'antenna tip', GL(k), [[0, 8], [14, 8]], { at: [x, 195 + h, z + 14], n: 6 }); };
    if (kind === 'BM2') { mast(-60, 60, 90); mast(60, 60, 90); } else if (kind === 'BS') { box(c, 'black armour cap', P(0x22262a), [-110, 196, -150, 110, 222, 60], { b: 8 }); mast(0, 40, 120); } else if (kind === 'YM') box(c, 'light bar', GL(k), [-90, 204, -30, 90, 224, 0], { b: 5 }); else if (kind === 'GM') mast(-70, 80, 110); else if (kind === 'GR') both((q) => box(c, 'side pod', P(0x879d62), [q > 0 ? 150 : -190, 96, -60, q > 0 ? 190 : -150, 140, 90], { b: 10 })); else mast(70, 80, 70);
  };
}

function camspy(c) {
  item(c, 'bot_robofac_camspy');
  const w = P(0xe0dcd0), b = P(0x8a684c);
  // The camera dome under the nose and the large antenna array over the tail.
  turn(c, 'dome collar', b, [[70, 74], [92, 86]], { at: [0, 0, -150], n: 14 }); turn(c, 'camera dome', E(0x182430), [[0, 18], [18, 50], [44, 66], [72, 70]], { at: [0, 0, -150], n: 14 }); lens(c, 0, 36, -212, 22, 0x58c8ff, M.gray, true);
  rod(c, 'array mast', b, [0, 190, 150], [0, 400, 190], 12); slab(c, 'array frame', w, 'z', [[-230, 330], [230, 330], [230, 344], [-230, 344]], 176, 200, { b: 2 });
  for (let i = 0; i < 7; i++) { const x = -210 + i * 70, h = 60 + 26 * (3 - Math.abs(i - 3)); rod(c, 'array element', M.gray, [x, 330 - h, 190], [x, 340 + h, 190], 6, { n: 4 }); }
  turn(c, 'dish', w, [[0, 12], [14, 50], [34, 74], [28, 62], [10, 30]], { at: [0, 400, 166], axis: 'z', n: 12 });
}

// --- TALON unmanned ground vehicles -----------------------------------------------------------------------

/** The tracked hull (its item, without the closed weapon box), a mast with sensors and motors, a real weapon. */
function talon(c, s) {
  item(c, 'bot_secubot', { keep: (b) => !/equipment mount|nose fairing|sensor strut/.test(b.name) && !(/bezel|^lens|dark center/.test(b.name) && b.faces[0].p[0].y > .3) });
  const d = M.dark, y = 460;
  if (s.paint) { both((q) => box(c, 'painted fender', E(s.paint), [q > 0 ? 106 : -278, 236, -292, q > 0 ? 278 : -106, 248, 278], { b: 4, T: [line([[q * 110, -200], [q * 276, -200]], 0xb04a38, 34)] })); box(c, 'painted nose', E(s.paint), [-150, 60, -372, 150, 134, -350], { b: 6 }); }
  turn(c, 'weapon mast', M.gray, [[270, 86], [300, 86], [308, 56], [390, 52]], { n: 10 });
  box(c, 'pan motor', d, [-72, 372, -70, 72, 420, 90], { b: 10, B: [grooves(-50, 380, 50, 412, 5)] });
  for (const z of [-46, 66]) turn(c, 'tilt motor', d, [[-104, 34], [-84, 38], [84, 38], [104, 34]], { at: [0, 420, z], axis: 'x', n: 10 });
  s.arm(c, y);
  // The array of sensors beside the weapon.
  box(c, 'sensor block', E(s.sensor ?? 0x3c444a), [-176, y - 34, -110, -84, y + 72, 40], { b: 10 }); lens(c, -146, y + 44, -110, 17, 0x4ab0e0); lens(c, -112, y + 46, -110, 12, 0x9a6ad0); lens(c, -130, y - 2, -110, 22, 0xff5038, M.black, true);
  box(c, 'laser rangefinder', d, [88, y - 20, -80, 128, y + 26, 30], { b: 6 }); lens(c, 108, y + 4, -80, 11, 0xd83a30, M.black, true);
  cable(c, [[-60, 380, 90], [-150, 330, 150], [-120, 262, 180]], 7); s.more?.(c, y);
}
const m16 = (c, y) => { box(c, 'gun clamp', M.dark, [-26, y - 50, -60, 26, y + 26, 60], { b: 5 }); mountGun(c, 'modular_m16a4', [0, y + 22, -60], { scale: .86 }); box(c, 'magazine box', E(0x565c44), [30, y - 60, -30, 100, y + 40, 80], { b: 6 }); };
/** A flag of stripes with a dotted canton. */
const flagOn = (u0, v0, u1, v1) => (pic) => { const h = (v1 - v0) / 7; for (let i = 0; i < 7; i++) rect(u0, v0 + i * h, u1, v0 + (i + 1) * h, i % 2 ? 0xe8e4da : 0xb23a38)(pic); const u = u0 + (u1 - u0) * .42, v = v0 + h * 3; rect(Math.min(u0, u), v, Math.max(u0, u), v1, 0x3a5490)(pic); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) spot(u0 + (u - u0) * (.14 + i * .24), v + h * (.7 + j * 1.25), Math.abs(u - u0) * .05, 0xe8e4da)(pic); };
const flagged = (c) => { box(c, 'flag deck', E(0x7c8074), [-106, 246, 110, 106, 262, 290], { b: 3, T: [flagOn(-98, 280, 98, 120)] }); both((q) => slab(c, 'flag side plate', E(0x7c8074), 'x', [[-250, 262], [230, 262], [200, 360], [-200, 360]], q > 0 ? 262 : -272, q > 0 ? 272 : -262, { b: 2, all: [flagOn(-190, 270, 190, 352)] })); both((q) => { for (const z of [-180, 170]) rod(c, 'plate bracket', M.gray, [q * 200, 236, z], [q * 264, 286, z], 8, { n: 4 }); }); };
const fireworks = (c, y) => { // fireworks tubes welded where the rifle was
  box(c, 'cannon cradle', M.dark, [-74, y - 40, -110, 74, y - 14, 170], { b: 6 });
  [[-44, 0, 0xc23a34], [44, 0, 0x3a5a9c], [-44, 84, 0xe8e4da], [44, 84, 0xc23a34], [0, 158, 0x3a5a9c]].forEach(([x, u, k]) => { turn(c, 'fireworks tube', E(k), [[-270, 38], [-262, 42], [210, 42], [216, 34]], { at: [x, y + 28 + u, 0], axis: 'z', n: 10 }); turn(c, 'tube mouth', F(0x18120e), [[-274, 28], [-268, 32]], { at: [x, y + 28 + u, 0], axis: 'z', n: 10 }); });
  for (const z of [-140, 120]) box(c, 'welded band', S(0x8a7a5c), [-92, y - 20, z - 10, 92, y + 122, z + 10], { b: 3 });
  fx(c, 'spark', [0, y + 70, -300], { color: 0xffd860, size: 22, spread: 90, n: 4 }); fx(c, 'spark', [0, y + 90, -330], { color: 0xff6a58, size: 20, spread: 100, n: 3 });
};

// --- the Dispatch ------------------------------------------------------------------------------------------

function dispatch(military) {
  return (c) => {
    const shell = E(military ? 0x3e5038 : 0x5fae48), stripe = E(military ? 0x7c795b : 0xf0c830);
    item(c, military ? 'bot_dispatch_military' : 'bot_dispatch', { keep: (b) => !/drone bay hatch|hinge|central seam|skirt|cargo housing|ram nose/.test(b.name) });
    loft(c, 'cargo housing', shell, [ringY(-187, -262, 187, 343, 20, 220), ringY(-187, -262, 187, 343, 20, 300), ringY(-150, -190, 150, 285, 20, 432)], { crisp: true, wrap: true, L: [line([[-240, 330], [320, 330]], stripe.hex, 26)], R: [line([[-240, 330], [320, 330]], stripe.hex, 26)] });
    box(c, 'ram nose', shell, [-179, 143, -432, 179, 272, -249], { b: 34, F: [line([[-170, 236], [170, 236]], stripe.hex, 22)] });
    both((q) => { box(c, 'track skirt', stripe, [q > 0 ? 122 : -290, 236, -341, q > 0 ? 290 : -122, 262, 313], { b: 8 }); lens(c, q * 110, 200, -434, 24, military ? 0xff4030 : 0xffc040, M.black, true); });
    // The bay is open: hatches up, one drone waiting inside, one just leaving.
    both((q) => within(c, { at: [q * 152, 440, 30], rz: -q * 1.05 }, () => box(c, 'open hatch', shell, [q > 0 ? 0 : -150, 0, -200, q > 0 ? 150 : 0, 16, 210], { b: 5, D: [grooves(q > 0 ? 12 : -138, -180, q > 0 ? 138 : -12, 190, 6)] })));
    box(c, 'launch bay', F(0x181c1e), [-140, 436, -180, 140, 446, 240], { b: 0 });
    const kinds = military ? ['grenade_hack', 'manhack'] : ['flashbang_hack', 'tazer_hack'];
    within(c, { at: [0, 400, 130], scale: .15 }, () => hack(c, kinds[0], { still: true })); 
    moving(c, 'launched', [0, 560, -80], { bob: 60 }, () => within(c, { at: [0, 520, -90], scale: .15 }, () => hack(c, kinds[1], { still: true })));
    if (military) { box(c, 'armour plate', tint(shell, .85), [-150, 280, -300, 150, 392, -262], { b: 8, F: [bolts([[-130, 300], [130, 300], [-130, 374], [130, 374]], 9), rect(-60, 322, 60, 352, 0xb8ac80)] }); both((q) => turn(c, 'smoke launcher', M.dark, [[0, 22], [66, 22]], { at: [q * 166, 330, -300], axis: 'z', n: 8 })); }
    else { moving(c, 'beacon', [0, 480, 300], { flicker: { k: 3, duty: .5 } }, () => turn(c, 'beacon', GL(0xffb030), [[0, 26], [30, 24], [42, 10]], { at: [0, 440, 270], n: 9 })); slab(c, 'guard board', E(0xf0c830), 'z', [[-120, 300], [120, 300], [104, 372], [-104, 372]], -290, -262, { b: 4, F: [line([[-86, 350], [86, 350]], 0x24282a, 9), line([[-86, 322], [50, 322]], 0x24282a, 9)] }); }
  };
}

// --- walkers ------------------------------------------------------------------------------------------------

const taser = (c, x, y, z) => { box(c, 'taser', E(0xe0bc30), [x - 22, y - 20, z - 90, x + 22, y + 22, z + 40], { b: 7, L: [line([[z - 70, y - 6], [z + 30, y - 6]], 0x24282c, 7)] }); box(c, 'taser cartridge', P(0x24282c), [x - 20, y - 18, z - 112, x + 20, y + 18, z - 88], { b: 4 }); both((q) => rod(c, 'electrode', M.bare, [x + q * 11, y, z - 112], [x + q * 11, y, z - 132], 4, { n: 4 })); fx(c, 'spark', [x, y, z - 136], { color: 0xa8e0ff, size: 13, spread: 26, n: 3 }); };
function skitterbot(c) {
  item(c, 'bot_skitterbot');
  both((q) => { rod(c, 'taser arm', M.gray, [q * 70, 210, -120], [q * 108, 236, -190], 14); taser(c, q * 108, 240, -210); });
  turn(c, 'lit eye', GL(0xff8a30), [[-10, 20], [0, 26]], { at: [0, 157, -238], axis: 'z', n: 10 });
  tube(c, 'inspection antenna', M.dark, [[-40, 260, 120], [-52, 380, 170], [-40, 450, 230]], [7, 5, 2]); tube(c, 'inspection antenna', M.dark, [[40, 260, 120], [52, 380, 170], [40, 450, 230]], [7, 5, 2]);
}
function skittergun(c) {
  item(c, 'bot_robofac_skittergun', { keep: (b) => !/enclosed equipment/.test(b.name) });
  const w = P(0xe4e4dc), y = 420;
  for (const z of [-150, 24, 190]) both((q) => slab(c, 'leg armour', w, 'z', [[q * 150, 214], [q * 250, 268], [q * 300, 200], [q * 262, 176], [q * 216, 226], [q * 150, 184]].map(([x, h]) => [x, h]), z - 34, z + 34, { b: 6 }));
  loft(c, 'dorsal armour', w, [ringY(-150, -190, 150, 220, 40, 240), ringY(-120, -160, 120, 190, 40, 292), ringY(-70, -110, 70, 130, 30, 306)], { crisp: true, wrap: true, T: [line([[-110, 60], [110, 60]], 0xd87a30, 16)] });
  rod(c, 'cam arm', M.gray, [0, 300, 70], [0, y - 40, 30], 24); box(c, 'arm wrist', M.dark, [-40, y - 60, -20, 40, y - 4, 90], { b: 8 });
  mountGun(c, 'scar_h', [0, y + 40, -90], { scale: .9 });
  box(c, 'old camera', M.dark, [54, y - 30, -80, 116, y + 40, 20], { b: 8 }); lens(c, 85, y + 6, -80, 19, 0xff5038, M.black, true); tube(c, 'belt', M.brass, [[-40, y + 20, 30], [-110, y, 60], [-100, 300, 80]], 15, { n: 4 }); box(c, 'ammunition pack', w, [-150, 280, 40, -56, 366, 190], { b: 10 });
}
function scienceBot(c) {
  item(c, 'bot_science_bot');
  // The thorax: a dome riddled with holes, manhacks buzzing behind them.
  turn(c, 'thorax dome', P(0x677b84), [[236, 170], [280, 178], [350, 150], [410, 90], [430, 20]], { at: [0, 0, 110], n: 14, wrap: true, T: Array.from({ length: 34 }, (_, i) => { const q = Math.sqrt((i + .5) / 34) * 150, a = i * 2.4; return spot(Math.cos(a) * q, 110 + Math.sin(a) * q, 10, 0x0e1214); }), all: span2(-150, 150, 9).flatMap((u) => [spot(u, 260, 10, 0x0e1214), spot(u + 15, 296, 10, 0x0e1214), spot(u, 332, 9, 0x0e1214)]) });
  for (let i = 0; i < 9; i++) { const a = i * 2.4, q = 60 + (i % 3) * 40; turn(c, 'hole rim', M.black, [[0, 15], [8, 13]], { at: [Math.cos(a) * q, 424 - q * q * .0042, 110 + Math.sin(a) * q], n: 7 }); }
  turn(c, 'eye', GL(0xff5a30), [[-12, 24], [0, 30]], { at: [0, 157, -290], axis: 'z', n: 10 });
  for (let i = 0; i < 4; i++) moving(c, 'buzzing', [0, 0, 0], { jitter: 26, phase: i / 4 }, () => { const a = i * 1.7, [x, , z] = polar(a, 150); box(c, 'tiny drone', M.dark, [x - 16, 440 + i * 26, 110 + z - 16, x + 16, 456 + i * 26, 110 + z + 16], { b: 5 }); box(c, 'tiny light', GL(0xff5a30), [x - 6, 446 + i * 26, 92 + z, x + 6, 452 + i * 26, 96 + z], { b: 0 }); });
}
const span2 = (a, b, n) => Array.from({ length: n }, (_, i) => a + ((i + .5) / n) * (b - a));
function hound(c) {
  item(c, 'bot_robofac_hound');
  // Noise-generator horns on the shoulders, the taser in the jaw, a lit eye and an antenna tail.
  both((q) => within(c, { at: [q * 70, 388, 10], ry: -q * .5 }, () => { turn(c, 'noise horn', P(0x747e67), [[-90, 66], [-84, 72], [-40, 44], [20, 26], [50, 26]], { axis: 'z', n: 10 }); turn(c, 'horn throat', F(0x14181a), [[-94, 50], [-90, 62]], { axis: 'z', n: 10 }); turn(c, 'horn plug', M.gray, [[-104, 12], [-92, 18]], { axis: 'z', n: 7 }); }));
  taser(c, 0, 210, -360); turn(c, 'lit eye', GL(0xff5a30), [[-10, 22], [0, 28]], { at: [0, 262, -372], axis: 'z', n: 10 });
  tube(c, 'antenna tail', M.dark, [[0, 320, 220], [0, 430, 300], [0, 500, 330]], [10, 6, 3]); box(c, 'maker plate', E(0xe0dcd0), [-60, 372, 90, 60, 384, 170], { b: 3, T: [line([[-44, 116], [44, 116]], 0x24282c, 9), line([[-44, 144], [20, 144]], 0x24282c, 9)] });
}
function sanitron(c) {
  item(c, 'bot_hazmatbot', { keep: (b) => !/base brush|range sensor/.test(b.name) });
  both((q) => { lens(c, q * 103, 322, -280, 30, 0x5fe0c0, M.gray, true); moving(c, 'brush', [q * 177, 60, -309], { spin: ['y', q * 3] }, () => { turn(c, 'brush hub', M.gray, [[40, 46], [76, 40]], { at: [q * 177, 0, -309], n: 10 }); for (let i = 0; i < 12; i++) { const a = i * TAU / 12, [x, , z] = polar(a, 40), [x1, , z1] = polar(a + .25, 116); tube(c, 'bristle', F(0xe0b030), [[q * 177 + x, 56, -309 + z], [q * 177 + x1, 4, -309 + z1]], [13, 9], { n: 4 }); } }); });
  box(c, 'hazard band', E(0xe0b030), [-262, 380, -200, 262, 420, 240], { b: 8, all: Array.from({ length: 12 }, (_, i) => line([[-280 + i * 50, 376], [-250 + i * 50, 424]], 0x24282c, 18)) });
  // A vacuum hose on an arm and the waste drum behind.
  tube(c, 'suction hose', F(0x2c3236), [[120, 480, 120], [200, 640, 40], [250, 520, -240], [230, 210, -400], [230, 70, -430]], [34, 32, 30, 30, 34], { n: 8, crisp: true }); turn(c, 'suction nozzle', M.gray, [[0, 80], [22, 80], [70, 36]], { at: [230, 6, -440], n: 8 });
  turn(c, 'waste drum', E(0xe0b030), [[470, 120], [480, 128], [650, 128], [664, 110]], { at: [-80, 0, 110], n: 12, wrap: true, all: [line([[-220, 560], [60, 560]], 0x24282c, 26), spot(-80, 610, 24, 0x24282c)] }); drum(c, 'spray bottle', E(0x4a9ac0), [140, 470, 220], 40, 150, { n: 9 });
  moving(c, 'beacon', [130, 520, -130], { flicker: { k: 2, duty: .5 } }, () => turn(c, 'beacon', GL(0xffa030), [[496, 34], [540, 30], [552, 14]], { at: [130, 0, -130], n: 9 }));
}

const t = (id, draw, o) => creature(id, draw, SRC, o);
export const BOTS = [
  ...Object.keys(HACKS).map((id) => t(id, (c) => hack(c, id))),
  ...Object.keys(GUARDS).map((k) => t(`lab_security_drone_${k}`, guardDrone(k))),
  t('robofac_camspy', camspy),
  t('secubot', (c) => talon(c, { arm: m16 }), { ppm: 88 }),
  t('secubot_balthazar', (c) => talon(c, { arm: m16, paint: 0x4c5560, sensor: 0x8a3c30, more: (k, y) => { box(k, 'data link', M.black, [-64, y + 100, 40, 64, y + 140, 130], { b: 8, B: [spot(-24, y + 120, 8, 0x5fd06a), spot(24, y + 120, 8, 0xd84a3a)] }); rod(k, 'link post', M.gray, [0, y - 40, 84], [0, y + 104, 84], 12); } }), { ppm: 88 }),
  t('talon_m202a1', (c) => talon(c, { arm: (k, y) => { box(k, 'launcher saddle', M.dark, [-90, y - 40, -90, 90, y - 6, 110], { b: 6 }); mountGun(k, 'm202_flash', [0, y + 62, -40], { scale: .86 }); } }), { ppm: 88 }),
  t('secubot_america', (c) => talon(c, { arm: fireworks, more: flagged }), { ppm: 88 }),
  t('secubot_america_refurbished', (c) => talon(c, { arm: m16, more: (k, y) => { flagged(k); for (const [x, z] of [[-60, 130], [60, 130]]) turn(k, 'cut tube stub', E(x < 0 ? 0xc23a34 : 0x3a5a9c), [[0, 40], [60, 40]], { at: [x, y - 34, z], axis: 'z', n: 10 }); box(k, 'new bracket', S(0xb8c0c4), [-46, y - 46, 60, 46, y - 10, 110], { b: 4 }); } }), { ppm: 88 }),
  t('dispatch', dispatch(false), { ppm: 88 }), t('dispatch_military', dispatch(true), { ppm: 88 }),
  t('skitterbot', skitterbot), t('robofac_skittergun', skittergun), t('science_bot', scienceBot), t('robofac_hound', hound), t('hazmatbot', sanitron),
];
