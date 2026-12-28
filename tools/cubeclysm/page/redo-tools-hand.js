// The everyday hand tools: hammers, adjustable wrenches, pliers, screwdriver, flashlights, saws and prying bars.
import { BLACK, BRASS, DARK, IRON, RUBBER, STEEL, gl, gw, me, pl, recipes, fill, pat, shade, st } from './redo-kit.js';
import { BRONZE2, BRONZE_EDGE, CORD, EDGE, PI, RED, arc, band, circle, flat, lash, stick } from './redo-tools-kit.js';

const FORGED = me(0x868e94), CHROME = me(0xc2c9ce), SLOT = pl(0x1b1d1f);
/** Turned wood: the grain runs along the haft, not round it. */
const grain = (hex) => pat(hex, (c, x, y, w, h) => { for (let i = 0; i < w; i += 1) { const v = (i * 7 + (i % 3) * 5) % 11; if (v < 3) fill(c, x + i, y + (h * (v * .17)), 1, h * (.55 + v * .13), shade(hex, v === 1 ? 1.12 : .84)); } });
const HICKORY = grain(0xb9854c), ASH = grain(0xa8855a), DARKWOOD = grain(0x6a4630);
/** A bar through sections [x, z, half width, half thickness, y?]: smooth tapers for claws, jaws and bent bars. */
const loft = (k, rows, m, name) => {
  const n = rows.length, cut = rows.map(([x, z, w, t, y = 0], i) => { const a = rows[Math.max(0, i - 1)], b = rows[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, u = -dz / l * w, v = dx / l * w; return [[x + u, y + t, z + v], [x + u, y - t, z + v], [x - u, y + t, z - v], [x - u, y - t, z - v]]; });
  for (let i = 1; i < n; i++) k.hull([...cut[i - 1], ...cut[i]], m, { name });
};
/** A flat piece with chamfered faces: a full outline and a slightly smaller, thicker one. */
const forged = (k, pts, t, m, name, o = {}) => {
  const c = pts.reduce((s, p) => [s[0] + p[0] / pts.length, s[1] + p[1] / pts.length], [0, 0]), s = o.s ?? .9;
  flat(k, pts, t * .72, m, name, o); flat(k, pts.map(([x, z]) => [c[0] + (x - c[0]) * (o.sx ?? s), c[1] + (z - c[1]) * s]), t, m, name, o);
};

const HAFT = [[-150, 9], [-146, 13.5], [-128, 15], [-90, 13.5], [-40, 10.5], [40, 9.5], [98, 11]];
/** Steel claw hammer: round face on a neck to −Z, a split claw curving back to +Z. */
const clawHammer = (k) => {
  stick(k, HAFT, HICKORY, 'grip', { n: 10 });
  stick(k, [[90, 11], [130, 11]], HICKORY, 'haft', { n: 10 }); k.box(131, -8, 0, 2, 16, 4, STEEL, { b: 0, name: 'head wedge' });
  k.box(112, -14, 0, 31, 28, 34, FORGED, { b: 4, name: 'head' });
  k.lie('z', 112, 0, -26, 10.5, 22, FORGED, { n: 12, r1: 13, name: 'head neck' });
  k.lie('z', 112, 0, -44, 17, 18, FORGED, { n: 14, name: 'head poll' });
  k.lie('z', 112, 0, -54.5, 15, 3, EDGE, { n: 14, name: 'head face' });
  loft(k, [[112, 12, 14, 13], [111, 30, 11, 15], [107, 42, 9, 16]], FORGED, 'head claw');
  for (const s of [-1, 1]) loft(k, [[107, 40, 9, 7, s * 9], [99, 58, 7, 6.6, s * 10.5], [85, 74, 4.6, 6, s * 12], [68, 85, 1.2, 5, s * 13]], CHROME, 'head claw');
};
/** Cast bronze: a plain round-faced head with a wedge peen, bound to a dark haft. */
const bronzeHammer = (k) => {
  stick(k, HAFT, DARKWOOD, 'grip', { n: 8 }); stick(k, [[90, 11], [136, 10]], DARKWOOD, 'haft');
  lash(k, -128, 16, 9, CORD, 7);
  k.box(112, -17, 0, 36, 34, 40, BRONZE2, { b: 5, name: 'head' });
  k.lie('z', 112, 0, -34, 18, 30, BRONZE2, { n: 10, r1: 15, name: 'head poll' }); k.lie('z', 112, 0, -51, 16, 5, BRONZE_EDGE, { n: 10, name: 'head face' });
  loft(k, [[112, 16, 17, 16], [112, 40, 16, 10], [112, 62, 15, 3]], BRONZE2, 'head peen'); loft(k, [[112, 60, 15, 3.4], [112, 65, 15, 1.4]], BRONZE_EDGE, 'head edge');
};
/** A knobbly branch, as the haft of the makeshift tools. */
const branch = (k) => { k.path([[-150, 0, 5], [-70, 0, -4], [20, 0, 4], [138, 0, 0]], 11, ASH, { n: 7, name: 'grip' }); k.rod([-20, 0, 0], [-6, 6, 17], 5, ASH, { r1: 4, name: 'haft twig' }); k.ball(-70, 0, -4, 13, 12.5, 12.5, ASH, { name: 'haft knot' }); };
/** Cord crossed over a head and wound round the haft either side of it. */
const bound = (k, x, w, h, d, m) => { lash(k, x - w - 22, 13.5, 4, m, 5); lash(k, x + w + 3, 13.5, 2, m, 5); for (const s of [-1, 1]) for (const y of [-1, 1]) k.path([[x - w - 5, y * 12, -s * 9], [x - w * .5, y * h, -s * d * .5], [x + w * .5, y * h, s * d * .5], [x + w + 5, y * 12, s * 9]], 3.2, m, { n: 5, name: 'head cord' }); };
const scrapHammer = (k) => {
  branch(k); const rust = me(0x8a6a56);
  k.box(104, -20, 4, 40, 40, 104, IRON, { b: 3, name: 'head' }); k.box(104, -23, -42, 46, 46, 18, FORGED, { b: 4, name: 'head face' });
  k.box(104, -20.6, 34, 41.2, 41.2, 22, rust, { b: 3, name: 'head rust' }); k.cyl(104, 19, 44, 6, 2.4, SLOT, { n: 8, name: 'head bolt hole' });
  bound(k, 104, 20, 22, 30, pl(0x9a9ea2));
};
const stoneHammer = (k) => {
  branch(k); const s = st(0x85837c);
  k.hull([[84, -16, -46], [122, -18, -50], [128, 12, -44], [88, 18, -48], [80, -24, -12], [128, -26, -16], [132, 22, -10], [78, 26, -14], [80, -24, 26], [126, -25, 22], [130, 21, 28], [80, 24, 24], [92, -15, 58], [118, -13, 60], [120, 11, 56], [90, 14, 58]], s, { name: 'head' });
  bound(k, 105, 25, 27, 34, CORD);
};

/** Crescent wrench, handle along X: the head tilted, a fixed jaw, a sliding jaw and the knurled worm. */
const adjustable = ({ from = -170, w = 13, open = 30, m = CHROME, big }) => (k) => {
  const L = -34, W = w * 1.22, e = from + W, hole = circle(e + 2, 0, W * .46, 10);
  flat(k, [...arc(e, 0, W, PI / 2, PI * 1.5, 8), [e + 40, -w], [L, -w * .86], [L + 14, -w * 1.25], [L + 14, w * 1.25], [L, w * .86], [e + 40, w]], 13, m, 'grip', { holes: [hole] });
  for (const s of [-1, 1]) flat(k, [[e + 46, -w * .55], [L - 16, -w * .5], [L - 10, 0], [L - 16, w * .5], [e + 46, w * .55], [e + 40, 0]], 1.2, me(0x7d868c), 'grip panel', { y: s * 6.6 });
  k.at([0, 0, 0], [0, .36, 0], () => {
    const a = -open * .62, b = open * .38;
    flat(k, [[-36, -12], [-26, -27], [-6, a - 22], [22, a - 24], [48, a - 17], [60, a - 6], [60, a], [20, a], [10, a + 6], [10, b + 8], [18, b + 16], [16, b + 26], [0, b + 32], [-22, 26], [-36, 13]], 18, m, 'head');
    flat(k, [[-26, -9], [-16, -20], [0, a - 13], [22, a - 15], [40, a - 10], [18, a - 6], [2, a + 2], [0, b], [-14, 12]], 20, m, 'head');
    flat(k, [[12, b], [60, b], [60, b + 7], [46, b + 19], [24, b + 25], [6, b + 24], [6, b + 8]], 15, FORGED, 'head jaw');
    flat(k, [[-12, b + 7], [6, b + 7], [6, b + 24], [-12, b + 24]], 20.6, SLOT, 'head window');
    k.lie('z', -3, 0, b + 15.5, 11.6, 15, FORGED, { n: 10, name: 'head worm' }); for (let i = 0; i < 3; i++) k.lie('z', -3, 0, b + 10.5 + i * 5, 13.4, 2.6, EDGE, { n: 10, name: 'head worm' });
    if (big) for (let i = 0; i < 4; i++) k.box(-20 + i * 5, 10, -6, 2, .8, 9, DARK, { b: 0, name: 'head scale' });
  });
};
/** L-shaped wheel wrench: a long rod, the short end bent 90° with a hexagonal socket, a flat prying tip. */
const lug = (k) => {
  const m = me(0x9aa2a8);
  k.path([[-205, 0, 0], [196, 0, 0], [211, 0, -5], [218, 0, -18], [218, 0, -70]], 9.5, m, { n: 10, name: 'grip' }); k.ball(211, 0, -5, 9.6, 9.6, 9.6, m, { name: 'bend' });
  loft(k, [[-200, 0, 9, 9], [-222, 0, 12, 5], [-242, 0, 13, 1.4]], m, 'tip');
  k.lie('z', 218, 0, -74, 19, 14, m, { n: 12, r1: 11, name: 'head socket' }); k.lie('z', 218, 0, -98, 19, 36, CHROME, { n: 12, name: 'head socket' }); k.lie('z', 218, 0, -116.4, 13, 1.2, SLOT, { n: 6, name: 'head socket hole' });
};

/** Slip-joint pliers: dipped, swelling handles and a rounded toothed nose. */
const pliers = (k) => {
  const g = pl(0xc23a30);
  for (const s of [-1, 1]) {
    loft(k, [[8, s * -6, 9, 5.5], [-14, s * 9, 7.5, 5.5], [-34, s * 17, 6, 5.2]], CHROME, 'rein');
    loft(k, [[-26, s * 14.5, 7.6, 7], [-46, s * 21, 8.4, 7.6], [-78, s * 26.5, 8.8, 7.8], [-108, s * 25, 8, 7.4], [-124, s * 20, 6, 6], [-129, s * 18, 3, 4]], g, 'grip');
    flat(k, [[-10, s * 5], [-10, s * -12], [6, s * -17.5], [26, s * -17], [50, s * -12], [66, s * -7.5], [68, s * -1], [44, s * -1], [38, s * -4.5], [24, s * -5], [18, s * -1], [6, s * 5]], 14, CHROME, 'head jaw');
    for (let i = 0; i < 5; i++) k.box(47 + i * 4.4, -7.4, s * -1.4, 1.8, 14.8, 2, DARK, { b: 0, name: 'head tooth' });
  }
  k.cyl(0, -9, 0, 9.5, 18, FORGED, { n: 12, name: 'pivot' }); k.cyl(0, 8.6, 0, 5.4, 1.4, DARK, { n: 6, name: 'pivot nut' });
};
const boltcutters = (k) => {
  for (const s of [-1, 1]) {
    k.path([[-60, 0, s * 26], [-150, 0, s * 44], [-390, 0, s * 66]], 11, RED, { n: 8, name: 'rein' }); k.path([[-290, 0, s * 57], [-392, 0, s * 66]], 15.5, RUBBER, { n: 8, name: 'grip' });
    flat(k, [[-74, s * 14], [-70, s * 38], [-34, s * 34], [6, s * 24], [10, s * 4], [-30, s * 2]], 22, FORGED, 'head link');
    flat(k, [[-10, s * 26], [14, s * 31], [50, s * 28], [84, s * 12], [88, s * 1], [64, s * 1], [48, s * 9], [28, s * 9], [18, s * 3], [-10, s * 3]], 20, me(0x4c5358), 'head jaw');
    flat(k, [[62, s * .6], [89, s * .6], [87, s * 8], [70, s * 8]], 12, EDGE, 'blade edge');
    k.cyl(-52, -14, s * 24, 8, 28, STEEL, { n: 10, name: 'pivot' }); k.cyl(8, -14, s * 17, 7, 28, STEEL, { n: 10, name: 'pivot' });
  }
  for (const y of [-13.5, 13.5]) flat(k, [[-2, -26], [18, -26], [24, 0], [18, 26], [-2, 26], [-8, 0]], 4, STEEL, 'head plate', { y });
};
/** Phillips screwdriver: a fluted amber handle, a round shank and a cross tip. */
const screwdriver = (k, _id, hex = 0xe0a820) => {
  const y = pl(hex);
  stick(k, [[-62, 9], [-58, 13], [-48, 14.5], [-20, 14.5], [-10, 11], [-4, 10.5], [2, 12.5], [6, 9]], y, 'grip', { n: 12 });
  for (let i = 0; i < 6; i++) { const a = i * PI / 3 + PI / 6; k.rod([-50, Math.cos(a) * 14, Math.sin(a) * 14], [-20, Math.cos(a) * 14, Math.sin(a) * 14], 2.6, BLACK, { n: 5, name: 'grip flute' }); }
  stick(k, [[6, 7], [10, 7]], STEEL, 'collar', { n: 10 }); stick(k, [[10, 4], [62, 4]], CHROME, 'shaft', { n: 10 });
  stick(k, [[62, 4], [74, 1.4]], DARK, 'tip', { n: 8 }); k.box(68, -3.6, 0, 11, 7.2, 1.6, DARK, { b: 0, name: 'tip' }); k.box(68, -.8, 0, 11, 1.6, 7.2, DARK, { b: 0, name: 'tip' });
};

/** The front of a torch at x: a bright dish round the bulb behind glass; lit: the whole lens glows. */
const lens = (k, x, r, on, warm = 0xfff2c4) => {
  if (on) { k.lie('x', x, 0, 0, r, 2, gw(warm), { n: 16, name: 'lens' }); k.lie('x', x + 1.2, 0, 0, r * .5, 1.4, gw(0xffffff), { n: 12, name: 'bulb' }); return; }
  k.lie('x', x - 1, 0, 0, r, 1.6, me(0xdfe5e8), { n: 16, name: 'reflector' }); k.lie('x', x + .1, 0, 0, r * .62, 1, me(0x9da6ac), { n: 14, name: 'reflector' }); k.lie('x', x + .9, 0, 0, r * .26, 1.4, pl(0xf4e6a8), { n: 10, name: 'bulb' });
};
/** Household torch: ribbed blue plastic, a flared head with a bright rim, a slide switch. */
const flashlight = (on) => (k) => {
  const b = pl(0x2a62b4), d = pl(0x1e4684);
  stick(k, [[-76, 13], [-72, 17], [-62, 17]], d, 'cap', { n: 14 });
  stick(k, [[-62, 15.5], [22, 15.5]], b, 'grip', { n: 14 });
  for (let i = 0; i < 6; i++) k.lie('x', -54 + i * 8.5, 0, 0, 16.6, 3.6, d, { n: 14, name: 'grip rib' });
  stick(k, [[22, 16.5], [28, 17.5], [48, 26], [64, 27]], b, 'head', { n: 16 }); stick(k, [[62, 28.4], [73, 28.4]], CHROME, 'head rim', { n: 16 });
  lens(k, 73.4, 24.5, on);
  k.box(10, 13.5, 0, 25, 4.4, 11, BLACK, { b: 1.4, name: 'switch' }); k.box(on ? 15 : 5, 17, 0, 10, 4, 8, RED, { b: 1.2, name: 'switch' });
  k.ring(-80, 0, 0, 6, 1.5, BLACK, { n: 8, name: 'loop' });
};
/** Rescue torch: a thick dark blue polymer body, a rubber-toothed bezel and the spring clip along its top. */
const heavyFlashlight = (on) => (k) => {
  const b = pl(0x2c4870), y = pl(0xe8a020);
  stick(k, [[-84, 19], [-78, 25], [-62, 25]], RUBBER, 'cap', { n: 12 }); stick(k, [[-62, 23], [18, 23]], b, 'grip', { n: 12 });
  for (let i = 0; i < 4; i++) k.lie('x', -46 + i * 13, 0, 0, 25, 6.5, RUBBER, { n: 12, name: 'grip rib' });
  stick(k, [[18, 25], [26, 25], [42, 35], [58, 35]], b, 'head', { n: 14 }); stick(k, [[20, 26.4], [25, 26.4]], y, 'head band', { n: 14 });
  stick(k, [[56, 38], [74, 38]], RUBBER, 'head bezel', { n: 14 }); for (let i = 0; i < 7; i++) { const a = i * 2 * PI / 7; k.at([65, 0, 0], [a, 0, 0], () => k.box(0, 35, 0, 20, 6, 12, RUBBER, { b: 1.4, name: 'head bezel' })); }
  lens(k, 74.4, 32, on, 0xf4f8ff); if (!on) for (let i = 0; i < 3; i++) { const a = i * 2 * PI / 3; k.lie('x', 75.4, Math.cos(a) * 17, Math.sin(a) * 17, 5, 1.6, pl(0xf4e6a8), { n: 8, name: 'bulb' }); }
  k.box(8, 21, 0, 17, 6, 15, y, { b: 1.6, name: 'switch' });
  k.at([0, 0, 0], [PI / 2, 0, 0], () => { k.box(-66, 22, 0, 9, 13, 16, STEEL, { b: 1, name: 'clip' }); k.box(-33, 32, 0, 72, 3.2, 16, STEEL, { b: 1, name: 'clip' }); k.box(1, 28.5, 0, 6, 5, 16, STEEL, { b: 1, name: 'clip' }); });
};

/** Diving torches: sealed tubes with a lanyard; slim aluminium, a finned high-power head, or a fat plastic body with a power dial. */
const diving = (kind, on) => (k) => {
  const c = kind === 'dial' ? pl(0x2f6fc0) : kind === 'power' ? me(0x2c4c86) : me(0x4a86c8), w = kind === 'dial' ? 17 : 11, R = { slim: 15, power: 19, dial: 25 }[kind], warm = on === 1 ? 0xd8b468 : on === 2 ? 0xf2d890 : 0xfff6d8;
  stick(k, [[-60, w * .8], [-56, w], [-46, w]], BLACK, 'cap', { n: 12 }); stick(k, [[-46, w * .92], [18, w * .92]], c, 'grip', { n: 12 });
  for (let i = 0; i < 7; i++) k.lie('x', -38 + i * 6.4, 0, 0, w, 3, c, { n: 12, name: 'grip knurl' });
  k.lie('x', 11, 0, 0, w * 1.02, 3, pl(0xd84a30), { n: 12, name: 'seal ring' });
  stick(k, [[18, w], [30, R], [50, R]], c, 'head', { n: 14 }); stick(k, [[50, R * 1.07], [58, R * 1.07]], BLACK, 'head bezel', { n: 14 }); lens(k, 58.4, R * .92, on, warm);
  if (kind === 'power') for (let i = 0; i < 4; i++) k.lie('x', 31 + i * 5, 0, 0, R * 1.12, 2.2, me(0x223a66), { n: 14, name: 'head fin' });
  if (kind === 'dial') { k.lie('x', 40, 0, 0, R * 1.1, 13, BLACK, { n: 10, name: 'head dial' }); k.box(40, R * 1.02, 0, 11, 3, 3.4, pl(0xf0c030), { b: 0, name: 'dial mark' }); for (let i = 0; i < 3; i++) k.box(24, R * .82, (i - 1) * 6, 3, 2.4, 2.6 + i, on > i ? gw(0xffe060) : pl(0xf0e8d0), { b: 0, name: 'power mark' }); }
  k.path([[-59, 0, 0], [-68, -4, 8], [-64, -8, 24], [-44, -9, 28], [-30, -9, 22], [-40, -9, 17], [-60, -6, 10]], 1.5, BLACK, { n: 5, name: 'lanyard' });
};
/** Weapon light: a short black aluminium tube on a rail clamp with its thumb screw. */
const mounted = (on) => (k) => {
  const b = me(0x3a3f44);
  stick(k, [[-32, 7], [-30, 9.5], [-22, 9.5]], RUBBER, 'cap', { n: 12 }); stick(k, [[-22, 9], [12, 9]], b, 'grip', { n: 12 }); for (let i = 0; i < 4; i++) k.lie('x', -17 + i * 3.4, 0, 0, 9.8, 1.6, DARK, { n: 12, name: 'grip knurl' });
  stick(k, [[12, 9], [18, 12.5], [30, 12.5]], b, 'head', { n: 14 }); for (let i = 0; i < 5; i++) { const a = i * 2 * PI / 5; k.at([30, 0, 0], [a, 0, 0], () => k.box(0, 9.6, 0, 3.4, 3.4, 5, b, { b: .4, name: 'head bezel' })); } lens(k, 30.6, 10.6, on, 0xf4f8ff);
  k.box(-2, 7, 0, 22, 5, 14, DARK, { b: 1, name: 'mount' }); for (const s of [-1, 1]) k.box(-2, 11, s * 8, 22, 6, 4, DARK, { b: .8, name: 'mount jaw' }); k.lie('z', -2, 14, 13, 4.4, 6, BRASS, { n: 8, name: 'mount screw' });
};
/** An open tray of black plastic with a coloured rim and wells, w × d. */
const tray = (k, w, d, c = pl(0xd8a020)) => { k.box(0, 0, 0, w, 10, d, BLACK, { b: 2, name: 'case' }); for (const s of [-1, 1]) { k.box(0, 0, s * (d / 2 + 2), w + 14, 26, 8, c, { b: 2, name: 'case rim' }); k.box(s * (w / 2 + 3), 0, 0, 8, 26, d, c, { b: 2, name: 'case rim' }); } k.box(0, 8, -d / 2 - 8, 46, 11, 8, DARK, { b: 1.6, name: 'case latch' }); };
/** Sockets standing in a row, growing along X. */
const sockets = (k, n, x0, dx, z, r0, dr) => { for (let i = 0; i < n; i++) { const r = r0 + i * dr, x = x0 + i * dx; k.cyl(x, 10, z, r, 20, CHROME, { n: 12, name: 'socket' }); k.cyl(x, 30, z, r * .68, .8, SLOT, { n: 6, name: 'socket hole' }); } };
const ratchet = (k) => { stick(k, [[-105, 10], [-98, 14], [-30, 13], [-20, 9]], pl(0xc23a30), 'grip', { n: 10 }); stick(k, [[-20, 6.5], [70, 6.5]], CHROME, 'shaft', { n: 10 }); flat(k, [[62, -7], [76, -18], [96, -20], [110, -10], [112, 0], [110, 10], [96, 20], [76, 18], [62, 7]], 19, CHROME, 'head'); k.cyl(92, 9, 0, 11, 3, DARK, { n: 12, name: 'head dial' }); k.box(80, 9.5, 0, 14, 4, 6, STEEL, { b: 1, name: 'head switch' }); };
const socketSet = (k) => { tray(k, 250, 150); k.at([4, 24, -32], [0, 0, 0], ratchet); sockets(k, 7, -106, 34, 18, 9, .7); sockets(k, 6, -100, 40, 53, 13, .8); };
const socketDriver = (k) => { tray(k, 260, 140); k.at([-18, 25, -30], [0, 0, 0], () => screwdriver(k), 1.45); sockets(k, 7, -110, 36, 20, 8, .8); for (let i = 0; i < 8; i++) { k.cyl(-108 + i * 30, 10, 50, 5, 12, CHROME, { n: 6, name: 'bit' }); k.cyl(-108 + i * 30, 22, 50, 3, 8, DARK, { n: 6, r1: 1, name: 'bit tip' }); } };
/** Four drivers side by side, long to short, each handle its own colour. */
const driverSet = (k) => { tray(k, 216, 172); [[0xc23a30, 1.5, -60], [0xe0a820, 1.35, -16], [0x2f6fc0, 1.2, 23], [0x3a8a4a, 1, 57]].forEach(([c, s, z]) => k.at([-102 + 62 * s, 10 + 14 * s, z], [0, 0, 0], () => screwdriver(k, '', c), s)); };

/** Steel toolbox: a red tub, a lid with sloping sides, two latches and a carrying handle on top. */
const toolbox = (k) => {
  const r = me(0xc23830), d = me(0x9a2a26), w = 205, z = 92;
  k.box(0, 0, 0, w * 2, 112, z * 2, r, { b: 5, name: 'body' }); k.box(0, 5, 0, w * 2 + 4, 9, z * 2 + 4, d, { b: 2, name: 'body rib' }); k.box(0, 104, 0, w * 2 + 8, 10, z * 2 + 8, d, { b: 3, name: 'rim' });
  k.hull([-1, 1].flatMap((a) => [-1, 1].flatMap((b) => [[a * (w + 3), 114, b * (z + 3)], [a * (w + 3), 128, b * (z + 3)], [a * (w + 3), 168, b * 34]])), r, { name: 'lid' });
  for (const a of [-1, 1]) { k.box(a * 118, 82, -z - 6, 34, 44, 7, STEEL, { b: 1.6, name: 'latch' }); k.box(a * 118, 116, -z - 10, 24, 11, 6, DARK, { b: 1.4, name: 'latch hook' }); k.box(a * 74, 164, 0, 20, 20, 30, STEEL, { b: 2, name: 'handle foot' }); }
  k.path([[-74, 178, 0], [-68, 204, 0], [68, 204, 0], [74, 178, 0]], 6, STEEL, { n: 8, name: 'handle' }); k.lie('x', 0, 204, 0, 11, 112, BLACK, { n: 10, name: 'handle grip' });
};
/** Workshop chest: a wide red box with drawers under a lid, side handles. */
const workshopBox = (k) => {
  const r = me(0xb03a34), d = me(0x7c2826), w = 330, z = 160;
  k.box(0, 0, 0, w * 2, 250, z * 2, r, { b: 7, name: 'body' }); k.box(0, 0, 0, w * 2 + 6, 16, z * 2 + 6, BLACK, { b: 3, name: 'foot' }); k.box(0, 252, 0, w * 2 + 8, 66, z * 2 + 8, r, { b: 14, name: 'lid' }); k.box(0, 246, 0, w * 2 - 8, 10, z * 2 - 8, BLACK, { b: 0, name: 'lid gap' });
  for (const [y, h] of [[24, 96], [128, 54], [190, 48]]) { k.box(0, y, -z - 4, w * 2 - 44, h, 10, d, { b: 2, name: 'drawer' }); k.box(0, y + h - 18, -z - 14, w * 2 - 60, 9, 14, CHROME, { b: 2, name: 'drawer pull' }); }
  for (const a of [-1, 1]) { k.box(a * 210, 232, -z - 9, 40, 50, 9, STEEL, { b: 2, name: 'latch' }); k.path([[a * w, 170, -62], [a * (w + 30), 160, -62], [a * (w + 30), 160, 62], [a * w, 170, 62]], 8, STEEL, { n: 6, name: 'side handle' }); }
  k.path([[-90, 316, 0], [-82, 348, 0], [82, 348, 0], [90, 316, 0]], 9, BLACK, { n: 8, name: 'handle' }); k.box(0, 282, -z - 8, 90, 20, 5, CHROME, { b: 1, name: 'plate' });
};

/** A row of saw teeth along X from x0 to x1, pointing to +Z. */
const teeth = (k, x0, x1, z, n, d, t, m = EDGE) => { const w = (x1 - x0) / n, p = [[x0, z - 1.5]]; for (let i = 0; i < n; i++) p.push([x0 + i * w, z], [x0 + (i + .7) * w, z + d]); p.push([x1, z], [x1, z - 1.5]); flat(k, p, t, m, 'blade tooth'); };
const hacksaw = (k) => {
  const r = pl(0xc8402c);
  flat(k, [[-150, -22], [-138, -40], [-104, -42], [-92, -30], [-92, -8], [-100, 8], [-100, 34], [-92, 50], [-104, 62], [-136, 60], [-150, 44]], 24, r, 'grip', { holes: [[[-134, -22], [-114, -24], [-114, 40], [-132, 42]]] });
  k.path([[-96, 0, -34], [132, 0, -34], [150, 0, -18], [150, 0, 46]], 7, FORGED, { n: 8, name: 'frame' }); k.ball(132, 0, -34, 7, 7, 7, FORGED, { name: 'frame' }); k.ball(150, 0, -18, 7, 7, 7, FORGED, { name: 'frame' });
  k.box(26, -.9, 45, 246, 1.8, 11, CHROME, { b: 0, name: 'blade' }); teeth(k, -90, 142, 50.5, 26, 4, 1.8);
  for (const x of [-93, 146]) k.cyl(x, -6, 45, 5, 12, BRASS, { n: 8, name: 'blade pin' }); k.lie('x', 163, 0, 45, 5, 14, STEEL, { n: 8, name: 'wing nut' }); k.box(168, -3, 45, 5, 6, 24, STEEL, { b: 1, name: 'wing nut' });
};
const woodSaw = (k) => {
  flat(k, [[-134, -44], [-60, -46], [330, -10], [336, 24], [-134, 48]], 3, CHROME, 'blade'); flat(k, [[-110, -45], [-60, -47], [330, -11], [330, -5], [-60, -40], [-110, -38]], 5, FORGED, 'blade back'); teeth(k, -112, 334, 0, 34, 8, 3);
  flat(k, [[-250, -30], [-236, -52], [-204, -54], [-190, -44], [-140, -50], [-104, -34], [-96, 0], [-110, 34], [-150, 42], [-182, 40], [-200, 58], [-236, 62], [-250, 42], [-236, 6]], 24, HICKORY, 'grip', { holes: [[[-212, -30], [-176, -28], [-160, -10], [-164, 16], [-190, 24], [-212, 32], [-206, 0]]] });
  for (const [x, z] of [[-128, -26], [-116, 4], [-134, 24]]) k.cyl(x, -13, z, 6, 26, BRASS, { n: 10, name: 'grip bolt' });
};
/** Prying bars: a hooked, split claw at one end and a flat chisel tip at the other. */
const crowbar = (k) => {
  const c = me(0x4a5056);
  k.path([[-190, 0, 0], [150, 0, 0]], 10.5, c, { n: 6, name: 'grip' });
  loft(k, [[-186, 0, 10, 9.5], [-208, 3, 13, 6], [-232, 12, 15, 1.6]], c, 'tip'); 
  const hook = arc(150, -34, 34, PI / 2, -PI * .42, 7); loft(k, [...hook.map(([x, z], i) => [x, z, 10.5 - i * .5, 9.5 + i * .5])], c, 'head hook');
  const [ex, ez] = hook.at(-1); for (const s of [-1, 1]) loft(k, [[ex, ez, 7, 6, s * 7], [ex - 20, ez + 2, 5, 5.6, s * 9], [ex - 42, ez + 12, 1.4, 5, s * 11]], EDGE, 'head claw');
};
const heavyCrowbar = (k) => {
  const r = pl(0xb03a2e);
  stick(k, [[-740, 9], [-728, 17], [420, 17]], r, 'grip', { n: 8 }); k.lie('x', -330, 0, 0, 20, 260, RUBBER, { n: 8, name: 'grip sleeve' });
  loft(k, [[415, 0, 16, 16], [600, 0, 20, 17], [700, 0, 24, 11], [770, 0, 27, 2]], FORGED, 'head'); loft(k, [[752, 0, 27, 4.4], [782, 0, 27.4, 1]], EDGE, 'head edge');
};
/** Cold chisel: an octagonal bar, a mushroomed striking end and a ground edge. */
const chisel = (k) => {
  stick(k, [[-80, 11], [-76, 14], [-70, 14], [-64, 11]], me(0x9aa2a8), 'grip end', { n: 8 }); stick(k, [[-64, 11], [30, 11]], me(0x59636a), 'grip', { n: 8 });
  loft(k, [[28, 0, 10.6, 10.6], [58, 0, 15, 6], [74, 0, 16.5, 4]], me(0x7d868c), 'head'); loft(k, [[73, 0, 16.5, 4], [86, 0, 17, .5]], EDGE, 'head edge');
};

export const HAND = recipes({
  hammer: [0, clawHammer], hammer_bronze: [0, bronzeHammer], makeshift_hammer: [0, scrapHammer], primitive_hammer: [0, stoneHammer],
  wrench: [0, adjustable({})], wrench_small: [0, adjustable({ from: -134, w: 12, open: 26 })], wrench_large: [0, adjustable({ from: -270, w: 14, open: 40, m: me(0xaab2b8), big: true })], lug_wrench: [0, lug],
  pliers: [0, pliers], boltcutters: [0, boltcutters], screwdriver: [0, screwdriver],
  flashlight: [0, flashlight(false)], flashlight_on: [0, flashlight(true)], heavy_flashlight: [0, heavyFlashlight(false)], heavy_flashlight_on: [0, heavyFlashlight(true)],
  diving_flashlight_small: [0, diving('slim', 0)], diving_flashlight_small_on: [0, diving('slim', 3)], diving_flashlight_small_hipower: [0, diving('power', 0)], diving_flashlight_small_hipower_on: [0, diving('power', 3)],
  diving_flashlight_variable: [0, diving('dial', 0)], diving_flashlight_variable_on_low: [0, diving('dial', 1)], diving_flashlight_variable_on_med: [0, diving('dial', 2)], diving_flashlight_variable_on_hi: [0, diving('dial', 3)],
  mounted_flashlight: [0, mounted(0)], mounted_flashlight_on: [0, mounted(1)],
  socket_wrench_set: [0, socketSet], socket_screwdriver_set: [0, socketDriver], screwdriver_set: [0, driverSet],
  toolbox_empty: [0, toolbox], toolbox_workshop_empty: [0, workshopBox],
  hacksaw: [0, hacksaw], saw: [0, woodSaw], crowbar: [0, crowbar], heavy_crowbar: [0, heavyCrowbar], chisel: [160, chisel],
}, 'redo-tools-hand.js');
