// Revolvers, derringers and muzzle-loading pistols, drawn in millimetres (gun-draw.js). The
// rear of the gun (grip, frame, cylinder) keeps its real size; the barrel takes the rest of the length.
import {
  M, bar, block, checker, cuts, disc, finish, flat, grooves, gun, hold, line, onL, onR, patch, pin, port, rect, rod, shade, side, steel, text,
} from './gun-draw.js';
import { guard, post, trigger } from './gun-parts.js';

/** The cylinder between z0 and z1 at height y: n flutes cut in its front half, a ratchet star. */
function cylinder(c, m, y, z0, z1, r, n, { flutes = true, notches = true } = {}) {
  bar(c, 'cylinder', m, y, z0, z1, r, { n: 14 });
  const dark = { ...m, hex: shade(m.hex, .5) }, k = Math.min(n, 8);
  for (let i = 0; i < k; i++) {
    const a = ((i + .5) / k) * Math.PI * 2, x = Math.cos(a), v = Math.sin(a);
    if (flutes) rod(c, 'cylinder flute', dark, [x * (r - 1.4), y + v * (r - 1.4), z0 - .3], [x * (r - 1.2), y + v * (r - 1.2), z0 + (z1 - z0) * .6], 2.9, { n: 6, r1: 1.4 });
    rod(c, 'chamber', M.hole, [x * r * .64, y + v * r * .64, z0 - .5], [x * r * .64, y + v * r * .64, z0 + 1], r * .22, { n: 6 });
    if (notches) rod(c, 'cylinder notch', dark, [x * (r - 1), y + v * (r - 1), z1 - 13], [x * (r - 1), y + v * (r - 1), z1 - 8], 1.6, { n: 4 });
  }
}
/** A spur hammer whose foot stands at (z, y). */
const hammer = (c, z, y, m, h = 1) => side(c, 'hammer', 8, m, [[z - 8, y - 8], [z + 5, y - 9], [z + 6, y + 8 * h, 4], [z + 18, y + 17 * h, 2], [z + 17, y + 21 * h, 2], [z + 2, y + 18 * h, 4], [z - 8, y + 11 * h, 3]], { bev: 1 });

/**
 * A double-action revolver with a swing-out cylinder. spec: metal, cyl (cylinder material), grip
 * (material), n, r (cylinder radius), cl (cylinder length), lug: 'full' | 'half' | 'none', rib:
 * 'vent' | 'solid' | null, br (barrel radius), brake, ported, hammer (false: concealed), g (grip
 * size), rubber (finger-grooved rubber grip).
 */
export function doubleAction(p, s) {
  const c = gun(p, s), L = c.L, m = s.metal ?? M.blued, g = s.g ?? 1, r = s.r ?? 19, cl = s.cl ?? 40, br = s.br ?? 8;
  const reach = 74 * g; // from the recoil shield to the grip's heel
  const cz1 = L - reach, cz0 = cz1 - cl, cy = -(r - 5.5) + 1, top = 13, m2 = { ...m, hex: shade(m.hex, .86) };
  const zb = s.brake ? 34 : 0;
  // Barrel, under-lug, rib.
  bar(c, 'barrel', m, 0, zb, cz0 - 1, br, { r1: br + 1, open: s.bore ?? 4.6 });
  if (s.brake) side(c, 'muzzle brake', br * 2.9, M.black, [[0, -br - 5, 3], [zb + 2, -br - 5], [zb + 2, br + 6], [6, br + 6], [0, br, 3]], { marks: [cuts(5, -br, zb - 4, br + 2, 3, { m: 0x0e0f10, fill: .5 })] });
  const lug = -br - 13, lz = s.lug === 'full' ? zb + 1 : cz0 - 48;
  if (s.lug !== 'none') side(c, 'ejector shroud', br * 1.75, m, [[lz, -2], [cz0 - 1, -2], [cz0 - 1, lug - 2, 2], [lz + (s.lug === 'full' ? 8 : 16), lug, 4], [lz, lug + 7, 5]], { marks: [rect(cz0 - 46, lug + 2.5, cz0 - 2, lug + 6.5, .55)] });
  const nv = Math.max(2, Math.floor((cz0 - zb - 24) / 24)), pv = (cz0 - zb - 24) / nv;
  const vents = Array.from({ length: nv }, (_, i) => { const q = zb + 16 + i * pv; return [[q, br + .4], [q + pv * .55, br + .4], [q + pv * .55, top - 2.4], [q, top - 2.4]]; });
  if (s.rib) side(c, 'barrel rib', br * 1.15, m2, [[zb + 1, br - 3], [cz0 + 2, br - 3], [cz0 + 2, top + 2], [zb + 5, top + 2, 3], [zb + 1, br]], s.rib === 'vent' ? { bev: .8, holes: vents } : { bev: .8 });
  if (s.ported) for (const x of [-4, 4]) for (let i = 0; i < 4; i++) rod(c, 'port', M.hole, [x, top + 1.4, zb + 14 + i * 7], [x, top + 2.6, zb + 14 + i * 7], 2.2);
  side(c, 'front sight', 3.6, s.sight ? flat(s.sight) : M.dark, [[zb + 5, (s.rib ? top : br) - 1], [zb + 26, (s.rib ? top : br) - 1], [zb + 23, (s.rib ? top : br) + 7], [zb + 18, (s.rib ? top : br) + 8]], { bev: 0 });
  // The frame: a window round the cylinder, the recoil shield, the hump down to the grip.
  const bot = cy - r - 4, gz = cz1 + 12;
  const w0 = cz0 - 1.5, w1 = cz1 + 1.5;
  side(c, 'frame', 17, m, [[cz0 - 16, bot + 11, 5], [cz0 - 16, top + 1, 2], [cz1 + 5, top + 1, 2], [gz + 8, top - 4, 6], [gz + 17, cy + 3, 8], [gz + 23, cy - 12, 5], [gz + 13, bot - 8], [gz - 14, bot - 6], [cz1 - 8, bot - 1, 4], [cz0 - 6, bot, 4]], {
    holes: [[[w0, cy - r + 1], [w1, cy - r + 1], [w1, top - 5], [w0, top - 5]]],
    marks: [pin(cz0 - 8, bot + 9, 2), pin(gz + 4, bot + 2, 2.4), onL(patch([[gz + 2, cy - 2], [gz + 14, cy + 1], [gz + 13, cy + 6], [gz + 2, cy + 6]], .6)), onL(text((cz0 + zb) / 2, -2, 5, '', 1))], bev: 2.6,
  });
  side(c, 'recoil shield', r * 1.55, m, [[cz1 + 1, cy - r * .8, 3], [cz1 + 9, cy - r * .75, 6], [cz1 + 12, cy + r * .4, 6], [cz1 + 1, cy + r * .72, 3]]);
  cylinder(c, s.cyl ?? m, cy, cz0, cz1, r, s.n ?? 6, { flutes: s.flutes !== false });
  bar(c, 'crane', m2, cy - r * .58, cz0 - 15, cz0 + 1, 6);
  bar(c, 'ejector rod', M.bare, cy, cz0 - 40, cz0, 2.6);
  side(c, 'rear sight', 12, M.dark, [[cz1 - 14, top], [cz1 + 5, top], [cz1 + 5, top + 6], [cz1, top + 6], [cz1 - 10, top + 2.5]], { bev: .6 });
  if (s.hammer !== false) hammer(c, gz + 6, top - 9, { ...m, hex: shade(m.hex, .8) }, .92);
  guard(c, cz1 - 26, gz + 5, bot, { d: 28 * Math.min(1, g + .1), w: 10, m, front: 12, rear: 10, t: 3.2, at: .62 });
  // The grip.
  const gt = bot + 6, k = g, G = (z, y, q) => [gz + z * k, gt + y * k, q], mg = s.grip ?? M.walnut;
  const wooden = !s.rubber;
  const out = wooden
    ? [G(-6, -6, 3), G(-2, 8, 5), G(12, 16, 6), G(25, 6, 8), G(30, -14, 10), G(50, -76, 8), G(56, -92, 5), G(38, -98, 8), G(20, -94, 8), G(12, -60, 14), G(3, -26, 8)]
    : [G(-8, -8, 4), G(0, 10, 6), G(16, 17, 6), G(28, 4, 8), G(32, -16, 10), G(50, -72, 8), G(57, -96, 5), G(44, -103, 6), G(18, -100, 5), G(18, -78, 5), G(9, -70, 4), G(12, -54, 5), G(3, -44, 4), G(6, -28, 5)];
  side(c, 'grip', wooden ? 31 : 34, mg, out, { bev: 5.5, marks: [checker([G(10, -20), G(24, -18), G(40, -76), G(24, -80), G(16, -50)], 3), pin(gz + 16 * k, gt - 6 * k, 3, 0xb8923e)] });
  hold(c, gz + 18 * k, gt - 42 * k); finish(c);
}

/**
 * A single-action revolver: the plough-handle grip, a loading gate, the ejector rod in its housing
 * along the barrel. `percussion`: cap and ball, a loading lever under the barrel (`open`: no top strap).
 */
export function singleAction(p, s) {
  const c = gun(p, s), L = c.L, m = s.metal ?? M.blued, r = s.r ?? 20, cl = s.cl ?? 42, br = s.br ?? 8, g = s.g ?? 1;
  const mf = s.frame ?? m, trim = s.trim ?? mf, m2 = { ...m, hex: shade(m.hex, 1.2) };
  const cz1 = L - 92 * g, cz0 = cz1 - cl, cy = s.percussion ? -7 : -(r - 6.5), top = 13, bot = cy - r - 3;
  bar(c, 'barrel', m, 0, 0, cz0 - 1, br, { n: s.octagon ? 8 : 12, r1: br + 1, open: s.bore ?? 4.8 });
  post(c, 9, br - 1, 9, { m: s.percussion ? M.brass : M.dark, foot: 14, w: 3.4 });
  if (s.percussion) {
    // The barrel lug with the wedge, the creeping loading lever and its latch.
    side(c, 'barrel lug', 18, m, [[cz0 - 46, 4], [cz0 - 1, 6], [cz0 - 1, bot + 3], [cz0 - 26, bot + 5, 6], [cz0 - 36, -13, 6]], { marks: [pin(cz0 - 14, -8, 2.6), rect(cz0 - 20, -6, cz0 - 11, -2, 1.5)] });
    rod(c, 'loading lever', m2, [0, -br - 6, 30], [0, -18, cz0 - 28], 3.8);
    block(c, 'lever latch', 6, m, 24, -br - 9, 32, -br + 3);
    bar(c, 'rammer', m2, -20, cz0 - 34, cz0 - 4, 4.5);
    cylinder(c, m2, cy, cz0, cz1, r, 6, { flutes: false });
    for (let i = 0; i < 6; i++) { const a = ((i + .5) / 6) * Math.PI * 2; rod(c, 'percussion cap', M.copper, [Math.cos(a) * r * .6, cy + Math.sin(a) * r * .6, cz1 - 2], [Math.cos(a) * r * .72, cy + Math.sin(a) * r * .72, cz1 + 4], 2.6); }
    bar(c, 'cylinder scene', { ...m2, hex: shade(m.hex, .7) }, cy, cz0 + 10, cz0 + 12, r + .3, { n: 14 });
    side(c, 'frame', 19, mf, [[cz0 - 3, bot, 3], [cz0 - 3, bot + 7], [cz1 + 2, bot + 7], [cz1 + 2, 4], [cz1 + 9, 8, 5], [cz1 + 24, -6, 8], [cz1 + 30, bot + 4, 4], [cz1 + 22, bot - 5], [cz0 + 6, bot - 5, 5]], { marks: [pin(cz1 + 14, bot + 5, 2.4), pin(cz1 - 18, bot + 1, 2)] });
  } else {
    const w = [cz0 - 1.5, cz1 + 1.5];
    side(c, 'frame', 18, mf, [[cz0 - 11, bot + 6, 4], [cz0 - 11, top - 1, 2], [cz1 + 6, top, 2], [cz1 + 14, 6, 6], [cz1 + 26, -8, 8], [cz1 + 30, bot + 2, 4], [cz1 + 22, bot - 5], [cz0 + 4, bot - 4, 5]], { holes: [[[w[0], cy - r + 2], [w[1], cy - r + 2], [w[1], top - 5], [w[0], top - 5]]], marks: [pin(cz1 + 12, bot + 4, 2.4), pin(cz1 - 20, bot, 2), pin(cz0 - 6, bot + 9, 2)], bev: 2.4 });
    cylinder(c, s.cyl ?? m, cy, cz0, cz1, r, s.n ?? 6);
    disc(c, 'loading gate', mf, cz1 + 7, cy + 1, 11, 7, 12.5, 10);
    side(c, 'recoil shield', r * 1.5, mf, [[cz1 + 1, cy - r * .8], [cz1 + 7, cy - r * .7, 4], [cz1 + 9, cy + r * .5, 5], [cz1 + 1, cy + r * .75]]);
    rod(c, 'ejector housing', m, [7, -br - 1, cz0 - Math.min(cz0 * .75, 110)], [7, -br - 1, cz0 - 9], 4.6, { n: 8 });
    disc(c, 'ejector button', M.bare, cz0 - Math.min(cz0 * .75, 110) + 14, -br - 5, 4, 6, 13, 8);
    if (s.adj) side(c, 'rear sight', 11, M.dark, [[cz1 - 10, top - 1], [cz1 + 5, top - 1], [cz1 + 5, top + 7], [cz1, top + 7]], { bev: .6 });
  }
  hammer(c, cz1 + 18, s.percussion ? 1 : 3, { ...(s.cased ? M.bare : m2) }, 1.1);
  guard(c, cz1 - 24, cz1 + 24, bot - 4, { d: 26, w: 9, m: trim, front: 14, rear: 14, t: 3, at: .66 });
  // The plough handle: swelling and curling forward at its butt.
  const z = cz1 + 24, y = bot - 1, G = (a, b, q) => [z + a * g, y + b * g, q];
  const shape = [G(-8, -4, 3), G(-3, 13, 5), G(6, 12, 5), G(17, -8, 12), G(41, -46, 16), G(67, -82, 5), G(64, -92, 6), G(44, -93, 6), G(30, -80, 10), G(14, -44, 14), G(1, -14, 6)];
  side(c, 'grip strap', 17, trim, shape.map(([a, b, q]) => [a, b, q]), { bev: 1.5 });
  const mid = shape.reduce((q, [a, b]) => [q[0] + a / shape.length, q[1] + b / shape.length], [0, 0]);
  side(c, 'grip', 31, s.grip ?? M.walnut, shape.map(([a, b, q]) => [a + (mid[0] - a) * .06, b + (mid[1] - b) * .04, q]), { bev: 5.5, marks: [pin(z + 18 * g, y - 28 * g, 2.6, 0xb8923e), ...(s.rubber ? [checker([G(12, -12), G(20, -14), G(50, -72), G(40, -80), G(18, -44)], 3)] : [])] });
  hold(c, z + 24 * g, y - 38 * g); finish(c);
}

/**
 * The Chiappa Rhino: a flat-sided barrel shroud with the bore at its foot, a rail beneath and a
 * rib above, a hexagonal cylinder, a cocking spur in place of a hammer.
 */
export function rhino(p, s) {
  const c = gun(p, s), L = c.L, m = M.black, d = M.dark, cz1 = L - 86, cz0 = cz1 - 42, y0 = 12;
  side(c, 'barrel shroud', 20, m, [[0, -9, 3], [0, 24, 6], [cz0 + 1, 30, 2], [cz0 + 1, -13], [8, -13, 5]], { marks: [patch([[34, 8], [44, 20], [cz0 - 18, 22], [cz0 - 12, 8]], .55), line([[6, 1], [cz0 - 4, 1]], .6), onL(text(cz0 * .5, -7, 6, 'RHINO', 1.7))] });
  for (let i = 0; i < 4; i++) block(c, 'rib slot', 12, M.hole, 18 + i * 24, 24 + i * 1, 30 + i * 24, 30.2 + i * .2, { bev: 0 });
  bar(c, 'bore', M.hole, -3, -.4, 2, 5); bar(c, 'crown', d, -3, -.2, 3, 7.5);
  post(c, 14, 24, 8, { m: flat(0xe2661c), w: 4 });
  side(c, 'frame', 21, d, [[cz0 - 10, -18, 4], [cz0 - 10, 29], [cz1 + 8, 32, 2], [cz1 + 26, 26, 6], [cz1 + 34, 8, 8], [cz1 + 30, -20], [cz1 + 4, -26], [cz0, -24, 5]], { holes: [[[cz0 - 1, -11], [cz1 + 1, -11], [cz1 + 1, 26], [cz0 - 1, 26]]], marks: [pin(cz1 + 12, 10, 3), pin(cz1 + 20, -10, 2.4)] });
  bar(c, 'cylinder', { ...M.gray }, y0 - 5, cz0, cz1, 21, { n: 6 });
  for (const v of [-.5, .5]) for (const x of [-1, 1]) rod(c, 'cylinder groove', M.hole, [x * 18.6, y0 - 5 + v * 9, cz0 + 4], [x * 18.6, y0 - 5 + v * 9, cz1 - 14], 1.5, { n: 4 });
  side(c, 'recoil shield', 32, d, [[cz1 + 1, -8, 3], [cz1 + 9, -8, 6], [cz1 + 10, 22, 6], [cz1 + 1, 24, 3]]);
  side(c, 'cocking spur', 8, M.gray, [[cz1 + 14, 28], [cz1 + 26, 24], [cz1 + 40, 34, 2], [cz1 + 38, 39, 2], [cz1 + 20, 37, 5]]);
  guard(c, cz1 - 26, cz1 + 24, -22, { d: 29, w: 11, m: d, front: 10, rear: 9 });
  side(c, 'grip', 33, M.walnut, [[cz1 + 20, -20, 4], [cz1 + 30, 8, 8], [cz1 + 42, 10, 8], [cz1 + 48, -14, 10], [cz1 + 76, -92, 6], [cz1 + 72, -103, 5], [cz1 + 44, -101, 6], [cz1 + 42, -80, 5], [cz1 + 33, -72, 4], [cz1 + 35, -56, 5], [cz1 + 26, -46, 4]], { bev: 5, marks: [checker([[cz1 + 36, -24], [cz1 + 48, -22], [cz1 + 66, -82], [cz1 + 50, -86], [cz1 + 42, -56]], 3)] });
  hold(c, cz1 + 46, -46); finish(c);
}

/** An over-under derringer: a tall barrel block, a spur trigger or guard, the bird's-head grip. */
export function derringer(p, s) {
  const c = gun(p, s), L = c.L, k = (L - 78) / 80, m = s.metal ?? M.stainless, bl = L - 78;
  for (const [y, i] of [[2, 0], [-19, 1]]) bar(c, `barrel${i}`, m, y, 0, bl, 10.5, { n: 12, open: s.bore ?? 5.6 });
  side(c, 'barrel web', 15, m, [[1, -19], [bl, -19], [bl, 2], [1, 2]], { marks: [text(bl * .5, -8, 7, s.title ?? '', .5)] });
  post(c, 10, 11, 6, { m: M.dark, foot: 16 });
  side(c, 'frame', 24, { ...m, hex: shade(m.hex, .85) }, [[bl - 2, -32, 3], [bl - 2, 14, 3], [bl + 12, 16, 4], [bl + 22, 6, 8], [bl + 30, -18, 4], [bl + 22, -36], [bl + 4, -38, 4]], { marks: [pin(bl + 6, 6, 3.4), pin(bl + 14, -20, 2.4)] });
  hammer(c, bl + 20, 2, M.gray, 1);
  guard(c, bl - 12, bl + 26, -33, { d: 24, w: 10, m, front: 10, rear: 8, t: 3 });
  side(c, 'grip', 28, s.grip ?? M.polyDark, [[bl + 14, -30, 3], [bl + 20, -8, 6], [bl + 30, -6, 6], [bl + 42, -28, 12], [bl + 74, -70, 6], [bl + 70, -88, 8], [bl + 48, -86, 8], [bl + 30, -54, 10]], { bev: 5, marks: [checker([[bl + 26, -26], [bl + 36, -26], [bl + 64, -72], [bl + 52, -78], [bl + 34, -52]], 3)] });
  hold(c, bl + 40, -48); finish(c); return k;
}

/** A pistol of scrap: one or two pipes wired to a carved handle, a nail and a spring for a lock. */
export function scrapPistol(p, s) {
  const c = gun(p, s), L = c.L, n = s.pipes ?? 1, r = s.r ?? 12, end = L - 92, xs = n === 2 ? [-r - .5, r + .5] : [0];
  for (const [i, x] of xs.entries()) {
    bar(c, `barrel${i}`, M.pipe, 0, 0, end, r, { x, n: 12, open: r * .72 });
    bar(c, `breech pipe${i}`, { ...M.pipe, hex: 0x6f7474 }, 0, end - 96, end + 6, r + 4, { x, n: 12 });
    bar(c, `end cap${i}`, { ...M.pipe, hex: 0x5c6060 }, 0, end - 2, end + 18, r + 6.5, { x, n: 8 });
    bar(c, `firing nail${i}`, M.bare, 0, end + 16, end + 24, 2.4, { x });
  }
  const w = n === 2 ? r * 4 + 8 : r * 2 + 12;
  for (const z of [end - 84, end - 30]) block(c, 'wire wrap', w, M.copper, z, -r - 14, z + 9, r + 5.5, { marks: [cuts(z, -r - 14, z + 9, r + 6, 3, { m: .6 })], bev: 1 });
  side(c, 'fore piece', w * .7, M.wood, [[end - 104, -r - 2, 4], [end + 14, -r - 2], [end + 10, -r - 20], [end - 96, -r - 14, 6]]);
  side(c, 'grip', 32, M.wood, [[end - 14, -r - 8], [end + 24, -r + 6, 5], [end + 40, -r + 2, 8], [end + 58, -r - 34, 14], [L, -r - 88, 6], [L - 8, -r - 102, 6], [L - 42, -r - 98, 6], [end + 26, -r - 48, 12], [end + 10, -r - 24]], { bev: 4, marks: [pin(end + 26, -r - 6, 3, 0x9a9a9a), pin(end + 48, -r - 58, 3, 0x9a9a9a)] });
  for (let i = 0; i < 4; i++) { const t = i / 4, z = end + 44 + t * 30, y = -r - 46 - t * 40; side(c, 'grip tape', 35, flat(0x3a3c3e), [[z - 16, y - 2], [z + 22, y + 8], [z + 25, y], [z - 13, y - 10]], { bev: 1 }); }
  trigger(c, end + 12, -r - 14, 24);
  side(c, 'hammer', 9, M.gray, [[end + 20, -4], [end + 30, -6], [end + 34, 14, 3], [end + 44, 22, 2], [end + 40, 26, 2], [end + 25, 18, 3]]);
  hold(c, end + 48, -r - 52); finish(c);
}

/** The flint lock on the right side: plate, cock with its flint, frizzen and pan, about (z, y). */
export function flintlock(c, z, y, x, m = M.bare, side2 = 1) {
  const X = side2 * x;
  side(c, 'lock plate', 4, m, [[z - 62, y - 3, 5], [z - 50, y - 13, 5], [z + 34, y - 12, 6], [z + 58, y - 5, 4], [z + 36, y + 4, 4], [z - 52, y + 6, 4]], { x: X, bev: .8, marks: [pin(z - 34, y - 5, 2), pin(z + 14, y - 6, 2)] });
  const e = X + side2 * 5;
  side(c, 'cock', 6, m, [[z + 4, y - 9, 4], [z + 18, y - 8, 4], [z + 19, y + 8, 8], [z + 8, y + 24, 6], [z + 12, y + 38, 2], [z + 6, y + 39, 2], [z + 1, y + 30, 2], [z - 10, y + 29, 2], [z - 10, y + 21, 2], [z + 2, y + 17, 5], [z + 7, y + 6, 5]], { x: e, bev: 1 });
  block(c, 'flint', 8, flat(0x4a4038), z - 17, y + 22.5, z - 8, y + 27.5, { x: e, bev: .8 });
  side(c, 'frizzen', 9, { ...m, hex: shade(m.hex, 1.12) }, [[z - 44, y + 4], [z - 18, y + 4], [z - 19, y + 30, 3], [z - 24, y + 31, 2], [z - 27, y + 12, 6], [z - 44, y + 9]], { x: e, bev: .8 });
  side(c, 'pan', 9, M.brass, [[z - 32, y - 2, 3], [z - 12, y - 2, 3], [z - 12, y + 4], [z - 32, y + 4]], { x: e, bev: .8 });
}

/** A flintlock horse pistol: full stock to near the muzzle, ramrod, brass butt cap. */
export function flintPistol(p, s) {
  const c = gun(p, s), L = c.L, w = M.walnut, b = L - 128;
  bar(c, 'barrel', M.bare, 0, 0, b + 22, 9.5, { n: 12, r1: 12, open: 6.6 });
  side(c, 'stock', 32, w, [[18, -5, 3], [18, -14, 5], [b - 34, -20], [b - 8, -26, 6], [b + 28, -26, 8], [b + 62, -50, 14], [L - 32, -92, 10], [L - 8, -86, 6], [L - 4, -66, 8], [b + 78, -22, 18], [b + 46, 3, 10], [b + 24, 7], [b + 16, -4]], { bev: 6 });
  side(c, 'butt cap', 34, M.brass, [[L - 36, -84, 4], [L - 30, -98, 6], [L - 6, -93, 8], [L, -72, 8], [L - 8, -62, 3]], { bev: 4 });
  bar(c, 'ramrod', M.wood, -19, 10, b - 20, 3); for (const z of [40, b - 60]) block(c, 'ramrod pipe', 11, M.brass, z, -23, z + 16, -12);
  side(c, 'muzzle band', 30, M.brass, [[18, -16, 4], [28, -17], [28, 0], [18, 0]]);
  flintlock(c, b + 8, -8, 16.5);
  guard(c, b - 12, b + 42, -25, { d: 26, w: 9, m: M.brass, front: 16, rear: 16, t: 3 });
  side(c, 'grip', 27, { ...w, hex: shade(w.hex, 1.08) }, [[b + 46, -20, 6], [b + 66, -20, 8], [b + 92, -48, 8], [b + 78, -58, 8], [b + 58, -42, 8]], { bev: 1 });
  hold(c, b + 72, -42); finish(c);
}

/** A break-open signal pistol: a fat orange barrel on a plastic frame. */
export function flare(p, s) {
  const c = gun(p, s), L = c.L, o = { ...M.orange, kind: 'poly' };
  bar(c, 'barrel', o, 0, 0, L - 84, 17, { n: 14, open: 13.4 }); bar(c, 'muzzle ring', { ...o, hex: shade(o.hex, .8) }, 0, 2, 12, 18.6, { n: 14 });
  side(c, 'frame', 26, M.polyDark, [[L - 128, -26, 4], [L - 128, -14], [L - 86, -14], [L - 86, 18, 4], [L - 58, 18, 8], [L - 44, -4, 8], [L - 40, -26], [L - 80, -32]], { marks: [pin(L - 116, -20, 3.4), pin(L - 62, -4, 3), text(L - 66, 9, 7, '12GA', 2.4)] });
  side(c, 'hammer', 9, M.gray, [[L - 58, 8], [L - 47, 4], [L - 38, 20, 3], [L - 32, 26, 2], [L - 38, 30, 2], [L - 54, 21, 4]]);
  guard(c, L - 104, L - 56, -28, { d: 32, w: 11, m: M.polyDark });
  side(c, 'grip', 31, M.polyDark, [[L - 62, -24, 3], [L - 44, -16, 6], [L - 32, -26, 8], [L - 4, -108, 5], [L - 10, -116, 4], [L - 40, -114, 5], [L - 54, -60, 10]], { marks: [grooves(L - 60, -104, L - 6, -36, 9, .62)], bev: 4 });
  hold(c, L - 38, -66); finish(c);
}

const da = (o) => [doubleAction, o], sa = (o) => [singleAction, o];
const ss = M.stainless, rub = { grip: M.polyDark, rubber: true };
export const REVOLVERS = {
  model_10_revolver: da({ metal: M.blued, lug: 'none', br: 8 }),
  colt_python: da({ metal: steel(0x2f3a4c), lug: 'full', rib: 'vent', sight: 0x9a2a24 }),
  chiappa_rhino: [rhino, {}],
  colt_anaconda_4: da({ metal: ss, ...rub, lug: 'full', rib: 'vent', r: 21, cl: 44, sight: 0x9a2a24 }), colt_anaconda_6: da({ metal: ss, ...rub, lug: 'full', rib: 'vent', r: 21, cl: 44, sight: 0x9a2a24 }), colt_anaconda_8: da({ metal: ss, ...rub, lug: 'full', rib: 'vent', r: 21, cl: 44, sight: 0x9a2a24 }),
  sw629: da({ metal: ss, lug: 'half', rib: 'solid', r: 21, cl: 44, sight: 0x9a2a24 }), sw_619: da({ metal: ss, ...rub, lug: 'half', n: 7 }), sw617: da({ metal: ss, ...rub, lug: 'full', rib: 'solid', n: 10, bore: 3 }),
  sw_500: da({ metal: ss, ...rub, lug: 'full', rib: 'solid', brake: true, n: 5, r: 24.5, cl: 58, br: 11, bore: 6.4, g: 1.1, sight: 0xe2661c }), '460_xvr': da({ metal: ss, ...rub, lug: 'full', rib: 'vent', brake: true, n: 5, r: 24.5, cl: 60, br: 10, bore: 5.8, g: 1.08, sight: 0x9a2a24 }),
  raging_bull: da({ metal: ss, grip: { ...M.polyDark, hex: 0x8a2a22 }, rubber: true, lug: 'full', rib: 'vent', ported: true, n: 5, r: 23, cl: 48, br: 10, bore: 5.8, g: 1.05 }), taurus_judge: da({ metal: M.dark, ...rub, lug: 'full', n: 5, r: 20.5, cl: 72, br: 9, bore: 5.8, sight: 0xe2661c }),
  rp63: da({ metal: ss, ...rub, lug: 'full', rib: 'solid', g: .84 }), sw642: da({ metal: ss, ...rub, lug: 'half', hammer: false, n: 5, r: 16.6, cl: 38, br: 7, g: .82 }),
  ruger_lcr_38: da({ metal: M.dark, cyl: ss, ...rub, lug: 'full', hammer: false, n: 5, r: 16.6, cl: 38, br: 7, g: .84 }), ruger_lcr_22: da({ metal: M.black, cyl: M.gray, ...rub, lug: 'full', hammer: false, n: 8, r: 16.6, cl: 38, br: 7, bore: 3, g: .84 }),
  rough_rider_pistol: sa({ r: 17, cl: 38, br: 7, bore: 3, grip: M.red }), rough_rider_pistol_9: sa({ r: 17, cl: 38, br: 7, bore: 3, grip: M.red }),
  colt_saa: sa({ L: 330, frame: steel(0x5c6370), trim: M.blued, note: 'Drawn at 330 mm, a Single Action Army with the official 231 mm barrel: the official longest side (208 mm) is shorter than that barrel.' }),
  bfr: sa({ metal: ss, grip: M.polyDark, rubber: true, r: 22.5, cl: 78, br: 10.5, bore: 5.8, adj: true, n: 5 }),
  colt_army: sa({ percussion: true, trim: M.brass, frame: steel(0x6e6a62), r: 20.5, cl: 48, bore: 5.6 }), colt_navy: sa({ percussion: true, octagon: true, trim: M.brass, frame: steel(0x6e6a62), r: 19, cl: 46, bore: 4.8 }),
  bond_410: [derringer, { title: 'BOND ARMS' }], '2_shot_special': [scrapPistol, { pipes: 2, r: 8.5 }],
  ashot: [scrapPistol, { r: 13.5 }],
  pistol_flintlock: [flintPistol, {}], flaregun: [flare, { L: 220, note: 'Drawn at 220 mm, a common flare pistol: the official 80 mm cannot hold a signal flare cartridge.' }],
};
