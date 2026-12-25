// Drawn by animals or driven round a golf course: prairie wagons, a stagecoach, a gig, a horse
// trailer, golf carts and the carts built on them.
import { V } from './lowpoly.js';
import { AMBER, ANY, CHROME, COAT, LAMP, LINER, RAIL, RED, RUBBER, STEEL, TRIM, lerp } from './vehicle-core.js';
import { METAL, TAU, arc, cloth, grain, matte, wood } from './parts-kit.js';
import { FRAME_IDS, LEATHER, body, guard, lamp, round0, steer, vehicle, wheelSlot } from './other-kit.js';
import { roadWheel, spinning, woodWheel } from './parts-wheels.js';

const FILE = 'other-wagons.js', BLACK = matte(0x1c1d20), PALE = wood(0xb08a58), OAK = wood(0x8a6238), DARK = wood(0x6b4a2c), CANVAS = grain(0xd8cfb6, .3, .05), IRON = grain(0x4a4d51, .4, .12), HIDE = grain(0x5b3a24, .3, .1), BRASS = grain(0xc9a13a, .25, .06), GUN = grain(0x3a3d42, .3, .1), WHITE = grain(0xe3e2da, .15, .03), GOLD = matte(0xd0a84a), PLATE = matte(0xd9d6c4);
const WOODEN = 'wheel_wood_b wheel_wood wheel_wood_b_spoked wheel_wood_spoked', MOUNT = 'wheel_mount_wood wheel_mount_wood_steerable';
const clamp = (v, w) => Math.max(-w, Math.min(w, v));

/** A yoke for one draught animal: the pole from z1 (the wagon) to z0, crossbar, bows and traces. */
function yoke(q, z0, z1, y1) {
  const m = lerp(z0, z1, .35);
  q.tube('pole', [[0, y1, z1], [0, .74, lerp(z0, z1, .55)], [0, .82, z0]], .034, DARK, { n: 7 }); q.cyl('tip', 'z', [0, .82, z0 + .02], .042, .08, 8, IRON, METAL);
  q.tube('beam', [[-.46, 1.1, m], [-.24, 1.19, m], [0, 1.12, m], [.24, 1.19, m], [.46, 1.1, m]], .042, OAK, { n: 7 }); q.tube('hanger', [[0, .77, m], [0, 1.1, m]], .018, IRON);
  for (const x of [-.24, .24]) q.tube('bow', [[x - .13, 1.15, m], [x - .14, .86, m], [x - .07, .7, m], [x + .07, .7, m], [x + .14, .86, m], [x + .13, 1.15, m]], .016, HIDE, { n: 5 });
  for (const x of [-.44, .44]) q.tube('trace', [[x, 1.1, m], [x * .9, .84, lerp(z0, z1, .7)], [x * .8, y1 + .02, z1]], .012, HIDE, { n: 4 });
}
const reins = (q, x, z, y) => { for (const s of [-1, 1]) q.tube('rein', [[x + s * .05, y, z], [x + s * .2, y - .1, z - .4], [x + s * .34, y + .08, z - 1.1]], .011, HIDE, { n: 4 }); };

/**
 * A prairie wagon, `n` tiles either side of the middle column, bed from row `r1` (front) to `r0`.
 * The bed is a planked box on two axles, its sides painted; the wheels stand outside it.
 */
function wagon(k, { n, r0, r1, bed, wheels, seatRow, covered }) {
  const slot = round0(k, -.5, 0), Y = .5, W = bed, top = 1.12, WX = W + .17;
  const side = (q, s, z0, z1, h = top) => { // three flared boards and their stakes
    for (let i = 0; i < 3; i++) { const y0 = Y - .08 + ((h - Y + .08) * i) / 3 + .004, y1 = Y - .08 + ((h - Y + .08) * (i + 1)) / 3 - .004, x = (y) => s * (W - .06 + (y - Y) * .16); q.hull('board', [z0, z1].flatMap((z) => [[x(y0), y0, z], [x(y0) + s * .035, y0, z], [x(y1), y1, z], [x(y1) + s * .035, y1, z]]), COAT); }
    const m = (z0 + z1) / 2, x = (y) => s * (W - .06 + (y - Y) * .16 + .035); q.hull('stake', [[x(Y - .1), Y - .1], [x(h + .05), h + .05]].flatMap(([a, y]) => [[a, y, m - .04], [a + s * .035, y, m - .04], [a, y, m + .04], [a + s * .035, y, m + .04]]), DARK);
    q.hull('rail', [z0, z1].flatMap((z) => [[x(h) - s * .05, h - .005, z], [x(h) + s * .02, h - .005, z], [x(h) - s * .05, h + .035, z], [x(h) + s * .02, h + .035, z]]), DARK);
  };
  const across = (q, a, b, z, out) => { for (let i = 0; i < 3; i++) { const h = (top - Y + .08) / 3; q.box('end', [a, Y - .08 + i * h + .004, z, b, Y - .08 + (i + 1) * h - .004, z + out * .035], COAT); } };
  for (let mx = r0; mx <= r1; mx++) for (let my = -n; my <= n; my++) {
    const z0 = -(mx + 1), z1 = -mx, a = clamp(my - .5, W), b = clamp(my + .5, W), low = mx === r1 && covered;
    slot('frame', mx, my)('bed', FRAME_IDS, (q) => {
      const boards = 4; for (let i = 0; i < boards; i++) q.box('plank', [lerp(a, b, i / boards) + .004, Y - .035, z0, lerp(a, b, (i + 1) / boards) - .004, Y, z1], i % 2 ? PALE : OAK);
      if (Math.abs(my) === n) side(q, Math.sign(my), z0, z1, low ? .78 : top);
      if (mx === r0 && !(covered && my === 0)) across(q, a, b, z1 - .035, 1);
      if (mx === r1) { q.hull('dashboard', [a, b].flatMap((x) => [[x, Y - .06, z0], [x, Y - .06, z0 + .03], [x, .92, z0 - .16], [x, .92, z0 - .13]]), COAT); }
      if (my === 0) q.box('reach', [-.05, Y - .15, z0, .05, Y - .06, z1], DARK); q.box('joist', [a, Y - .08, (z0 + z1) / 2 - .05, b, Y - .035, (z0 + z1) / 2 + .05], DARK);
    }, { bend: .025 });
  }
  for (const [mx, r] of wheels) for (const s of [-1, 1]) {
    const z = -(mx + .5);
    slot('mount', mx, s * n)('axle', MOUNT, (q) => { q.box('axle', [0, r - .06, z - .055, s * WX, r + .05, z + .055], DARK, .01); q.box('bolster', [s * .2, r + .05, z - .08, s * (W - .08), Y - .035, z + .08], OAK); q.tube('strut', [[s * (W - .3), Y - .06, z + .4], [s * (W - .15), r, z + .05]], .018, IRON); }, ANY);
    wheelSlot(k.slot, mx, s * n, [-.5 + s * WX, r, z], [['wood', WOODEN, r, (q) => woodWheel(q, r, { w: .042, spokes: 12 })]]);
  }
  slot('reins', seatRow, 0)('reins', 'reins_tackle', (q) => { reins(q, 0, -(seatRow + .75), Y + .72); q.tube('brake', [[.62, Y, -(seatRow + .85)], [.66, 1.3, -(seatRow + .75)]], .018, DARK); }, ANY);
  for (const s of [-1, 1]) slot('yoke', r1 + 1, s)('yoke', 'yoke_harness', (q0) => yoke(q0.sub([s, 0, 0]), -(r1 + 2), -(r1 + 1) - .1, .6));
  if (!covered) return;
  // The tilt: canvas over hoops, one arch from side to side, lifted a little over the ends.
  const H0 = 1.1, HX = W + .12, arch = (x, z) => H0 + 1.62 * Math.sqrt(Math.max(0, 1 - (x / HX) ** 2)) + .012 * z * z;
  const rows = [r0, r1 - 1], za = -(rows[1] + 1), zb = -rows[0], mid = (za + zb) / 2;
  for (let mx = rows[0]; mx <= rows[1]; mx++) for (let my = -n; my <= n; my++) {
    const z0 = -(mx + 1), z1 = -mx, a = clamp(my - .5, HX), b = clamp(my + .5, HX), out = Math.abs(my) === n ? 6 : 4;
    slot('roof', mx, my)('canvas', 'roof_cloth roof_wood roof hdroof', (q) => {
      const xs = Array.from({ length: out + 1 }, (_, i) => { const t = i / out, e = my < 0 && out > 4 ? 1 - (1 - t) ** 1 : t; return lerp(a, b, e); }).map((x) => (out > 4 ? Math.sign(x) * (HX - (HX - Math.abs(x)) ** 1.6 / (HX - Math.min(Math.abs(a), Math.abs(b))) ** .6) : x));
      q.skin('canvas', [z0, (z0 + z1) / 2, z1].map((z, i) => xs.map((x) => V(x, arch(x, z - mid) - (i === 1 ? 0 : .035), z))), (v) => V(v.x * .5, v.y - .6, 0), CANVAS, { inner: CANVAS, thick: .008 });
      q.tube('hoop', xs.map((x) => [x * .992, arch(x, 0) - .035 + .012 * ((z0 + z1) / 2 - mid) ** 2, (z0 + z1) / 2]), .02, PALE, { n: 4 });
    });
    const wall = (name, draw) => slot('wall', mx, my)(name, 'clothboard board halfboard woodboard woodhalfboard', draw);
    if (Math.abs(my) === n) wall('side', (q) => { const s = Math.sign(my), pts = [z0, z0 + .25, z0 + .5, z0 + .75, z1]; q.skin('canvas', [.86, 1.12, 1.32].map((y, i) => pts.map((z, j) => V(s * (HX + (y < 1.2 ? .02 : -.02) + (j % 2 ? .025 : 0) * (2 - i)), y, z))), V(s, 0, 0), CANVAS, { inner: CANVAS, thick: .008 }); for (const z of [z0 + .25, z0 + .75]) q.tube('tie', [[s * (HX + .03), .88, z], [s * (W + .04), .74, z]], .009, HIDE, { n: 4 }); if (mx === rows[0] || mx === rows[1]) endWall(q, mx, my, a, b); });
    else if (my && (mx === rows[0] || mx === rows[1])) wall('end', (q) => endWall(q, mx, my, a, b));
  }
  function endWall(q, mx, my, a, b) { // gathered canvas with an oval opening in the middle
    const front = mx === rows[1], z = front ? za + .02 : zb - .02, n0 = 5, hole = (x) => 1.02 + 1.1 * Math.sqrt(Math.max(0, 1 - (x / 1.0) ** 2)) * (Math.abs(x) < 1 ? 1 : 0), xs = Array.from({ length: n0 + 1 }, (_, i) => lerp(a, b, i / n0));
    q.skin('canvas', [xs.map((x, i) => V(x, Math.abs(x) < 1 ? hole(x) : .9, z + (i % 2 ? .02 : -.02))), xs.map((x) => V(x, Math.max(arch(x, z - mid) - .03, 1.0), z))], V(0, 0, front ? -1 : 1), CANVAS, { inner: CANVAS, thick: .008 });
  }
}
const covered = vehicle('covered_wagon', 'covered_wagon', 'Covered wagon: a painted plank bed, a canvas tilt over bent hoops, a bench in front, wooden wheels and two yokes.', { floor: .5, top: 2.75, skip: ['wooden_aisle'] }, (k) => wagon(k, { n: 2, r0: -3, r1: 2, bed: 2.05, wheels: [[2, .56], [-2, .68]], seatRow: 2, covered: true }), FILE);
const farm = vehicle('uncovered_wagon', 'uncovered_wagon', 'Farm wagon: a plank bed with flared sides, a bench in front, wooden wheels and two yokes.', { floor: .5, skip: ['wooden_aisle'], spots: { '1,-1': [-1.32, -1.5], '1,1': [.32, -1.5], '-2,-1': [-1.3, 1.5], '-2,1': [.3, 1.5], '0,-1': [-1.3, -.5], '0,1': [.3, -.5], '-1,-1': [-1.3, .5], '-1,1': [.3, .5] } }, (k) => wagon(k, { n: 1, r0: -2, r1: 1, bed: 1.2, wheels: [[1, .54], [-2, .66]], seatRow: 1, covered: false }), FILE);

// --- the stagecoach -----------------------------------------------------------------------------

const coach = vehicle('stagecoach', 'stagecoach', 'Stagecoach: a round-bellied cabin slung on thoroughbraces, leather blinds, a high box for the driver, luggage on the roof and a boot behind.', {
  floor: .62, top: 2.58, seats: { '0,0': { at: [-.42, .84, -.42], drive: true }, '0,1': { at: [.42, .84, -.42] } }, spots: { '-2,0': [-.5, 1.4], '-4,0': [-.5, 3.5] },
}, (k) => {
  const slot = k.slot, FY = .62, HW = 1.5, RT = 2.5, SH = 1.4, YEL = matte(0xd0a84a);
  // The body: its flank (half width by height) and its belly line along z (1 … 5).
  const bulge = (y) => HW - .02 + .1 * Math.sin(Math.min(1, Math.max(0, (y - .5) / 1.0)) * Math.PI) - Math.max(0, y - SH) * .06, belly = (z) => .5 + .2 * Math.abs((z - 3) / 2) ** 2.2;
  const flank = (q, s, z0, z1, y0, y1, paint, d = 0) => { const zs = [z0, (z0 + z1) / 2, z1], n = Math.max(1, Math.round((y1 - (y0 ?? .5)) / .22)); q.skin('flank', Array.from({ length: n + 1 }, (_, i) => zs.map((z) => { const y = lerp(y0 ?? belly(z), y1, i / n); return V(s * (bulge(y) + d), y, z); })), V(s, 0, 0), paint, { inner: LINER, thick: .03 }); };
  const line = (q, s, y, z0, z1, r = .012) => q.tube('line', [[s * (bulge(y) + .006), y, z0], [s * (bulge(y) + .006), y, z1]], r, YEL, { n: 4 });
  for (let mx = -5; mx <= -1; mx++) for (const my of [-1, 0, 1, 2]) {
    const z0 = -(mx + 1), z1 = -mx, s = my < 1 ? -1 : 1, outer = my === -1 || my === 2, a = my === -1 ? -HW : my === 2 ? 1 : my - 1, b = my === -1 ? -1 : my === 2 ? HW : my;
    slot('frame', mx, my)('floor', FRAME_IDS, (q) => { for (let i = 0; i < 3; i++) q.box('plank', [lerp(a, b, i / 3) + .003, FY - .035, z0, lerp(a, b, (i + 1) / 3) - .003, FY, z1], i % 2 ? PALE : OAK); if (outer) { q.tube('brace', [[s * 1.15, .42 + .05 * Math.abs(z0 - 3), z0], [s * 1.15, .42 + .05 * Math.abs(z1 - 3), z1]], .045, HIDE, { n: 5 }); } else q.box('perch', [s * .06 - .06, .36, z0, s * .06 + .06, .44, z1], DARK); }, { bend: .02 });
    slot('roof', mx, my)('roof', 'roof_wood roof roof_cloth hdroof', (q) => {
      const y = (x) => RT - .1 * (x / HW) ** 2, xs = [a, (a + b) / 2, b].map((x) => (Math.abs(x) > 1.45 ? Math.sign(x) * (HW + .06) : x));
      q.skin('roof', [z0 - (mx === -1 ? .12 : 0), z1 + (mx === -5 ? .12 : 0)].map((z) => xs.map((x) => V(x, y(x), z))), V(0, 1, 0), DARK, { inner: PALE, thick: .05 }); if (outer) q.box('cornice', [s * (HW - .02), RT - .16, z0, s * (HW + .06), RT - .09, z1], YEL);
      if (outer) { q.tube('rail', [[s * 1.3, RT + .2, z0], [s * 1.3, RT + .2, z1]], .014, BRASS, METAL); q.tube('post', [[s * 1.3, RT - .1, (z0 + z1) / 2], [s * 1.3, RT + .2, (z0 + z1) / 2]], .012, BRASS, METAL); }
      if (mx === -5) q.tube('rail', [[a * .87, RT + .2, z1], [b * .87, RT + .2, z1]], .014, BRASS, METAL);
      const bag = { '-3,0': [[-.75, -.35, .05, .35], grain(0x6b4a2c, .3, .1)], '-3,1': [[.1, -.4, .85, .28], grain(0x3f5b46, .3, .1)], '-4,1': [[.15, -.35, .75, .3], grain(0x8c6b48, .3, .1)], '-4,0': [[-.8, -.3, -.1, .35], cloth(0x7d6a55)] }[`${mx},${my}`];
      if (bag) { const [[x0, d0, x1, d1], p] = bag, c = (z0 + z1) / 2, h = my ? .34 : .27; q.box('trunk', [x0, RT - .02, c + d0, x1, RT + h, c + d1], p, .02); for (const t of [.25, .75]) q.box('strap', [lerp(x0, x1, t) - .02, RT - .02, c + d0 - .006, lerp(x0, x1, t) + .02, RT + h + .006, c + d1 + .006], HIDE); }
    });
    const panel = (q) => {
      if (outer) {
        flank(q, s, z0, z1, null, SH, COAT); line(q, s, SH, z0, z1, .016); line(q, s, .86, z0, z1);
        for (const [c0, c1] of [[z0, z0 + .1], [z1 - .1, z1]]) flank(q, s, c0, c1, SH, RT - .1, COAT); flank(q, s, z0 + .1, z1 - .1, RT - .28, RT - .1, COAT); flank(q, s, z0 + .1, z1 - .1, SH, RT - .28, HIDE, -.03); // the blind, let down
        for (const y of [1.6, 1.85, 2.08]) q.tube('blind-rib', [[s * (bulge(y) - .025), y, z0 + .1], [s * (bulge(y) - .025), y, z1 - .1]], .009, DARK, { n: 4 });
      }
      if (mx === -1 || mx === -5) { const f = mx === -1, z = f ? z0 : z1, d = f ? 1 : -1; q.box('end', [a, .72, z, b, SH, z + d * .035], COAT); q.box('end', [a, SH, z, b, RT - .08, z + d * .035], f ? COAT : DARK); q.box('strip', [a, SH - .015, z - d * .008, b, SH + .015, z + d * .02], YEL); if (!outer) for (let i = 0; i < 2; i++) q.box('moulding', [lerp(a, b, .12 + i * .44), 1.6, z - d * .01, lerp(a, b, .44 + i * .44), 2.2, z + d * .01], HIDE); }
    };
    if (outer ? mx !== -3 : mx === -1 || mx === -5) slot('wall', mx, my)('panel', 'woodboard board woodhalfboard halfboard clothboard hdboard', panel);
    if (outer && mx === -3) {
      slot('doorway', mx, my)('frame', 'door_wood door_wood_opaque door door_opaque woodboard', (q) => { for (const z of [z0, z1 - .06]) flank(q, s, z, z + .06, null, RT - .1, COAT); flank(q, s, z0, z1, RT - .2, RT - .1, COAT); q.box('step', [s * 1.35, .3, 2.72, s * 1.75, .33, 3.28], IRON); for (const z of [2.75, 3.25]) q.tube('step-iron', [[s * 1.35, .6, z], [s * 1.72, .32, z]], .013, IRON); }, ANY);
      const door = slot('door', mx, my, { at: [s * (HW + .03), 0, z0 + .06], swing: ['y', s * 1.15] });
      door('door', 'door_wood door_wood_opaque door door_opaque woodboard', (q) => { flank(q, s, z0 + .065, z1 - .065, .55, SH, COAT, .005); for (const [c0, c1] of [[z0 + .065, z0 + .15], [z1 - .15, z1 - .065]]) flank(q, s, c0, c1, SH, RT - .21, COAT, .005); flank(q, s, z0 + .15, z1 - .15, RT - .34, RT - .21, COAT, .005); line(q, s, SH, z0 + .07, z1 - .07, .016); line(q, s, .86, z0 + .07, z1 - .07); q.box('handle', [s * (bulge(1.2) + .01), 1.18, z1 - .2, s * (bulge(1.2) + .05), 1.21, z1 - .1], BRASS, 0, METAL); });
      door('blind', 'door_wood_opaque door_opaque woodboard', (q) => flank(q, s, z0 + .15, z1 - .15, SH, RT - .34, HIDE, -.02));
      door('roll', 'door_wood door', (q) => q.lathe('blind', 'z', [s * (bulge(2.1) - .04), RT - .37, 2.5], [[-.35, 0], [-.35, .05], [.35, .05], [.35, 0]], 8, HIDE));
    }
  }
  for (const my of [0, 1]) {
    const s = my ? 1 : -1;
    slot('frame', 0, my)('box', FRAME_IDS, (q) => { q.box('floor', [Math.min(0, s), 1.02, -.98, Math.max(0, s), 1.06, 0], OAK); q.hull('footboard', [[0, 1.0, -1.0], [s, 1.0, -1.0], [0, 1.04, -.96], [s, 1.04, -.96], [0, 1.36, -1.28], [s, 1.36, -1.28], [0, 1.38, -1.24], [s, 1.38, -1.24]], DARK); q.hull('side', [[s * .97, .5, -.05], [s, .5, -.05], [s * .97, 1.06, -1.0], [s, 1.06, -1.0], [s * .97, 1.5, -.55], [s, 1.5, -.55], [s * .97, 1.5, 0], [s, 1.5, 0], [s * .97, .9, -.9], [s, .9, -.9]], COAT); q.box('boot', [Math.min(0, s * .97), .55, -.62, Math.max(0, s * .97), 1.02, 0], HIDE); lamp(q, [s * 1.12, 1.55, -.3], .07, LAMP, { shell: BRASS }); q.box('lamp-arm', [s * .98, 1.5, -.33, s * 1.12, 1.53, -.27], IRON); });
    slot('seat', 0, my)('bench', 'seat_wood seat_wood_bench seat_wood_flimsy', (q) => { q.box('box', [Math.min(0, s * .95), 1.06, -.6, Math.max(0, s * .95), 1.5, -.08], DARK); q.box('cushion', [Math.min(0, s * .93), 1.5, -.64, Math.max(0, s * .93), 1.61, -.08], HIDE, .02); q.box('back', [Math.min(0, s * .95), 1.61, -.1, Math.max(0, s * .95), 1.9, -.05], DARK); q.tube('arm', [[s * .95, 1.6, -.1], [s * .95, 1.82, -.15], [s * .95, 1.82, -.5], [s * .95, 1.6, -.6]], .014, IRON, METAL); });
    slot('frame', -6, my)('boot', FRAME_IDS, (q) => { q.box('floor', [Math.min(0, s * 1.2), .58, 5, Math.max(0, s * 1.2), .62, 5.9], OAK); q.box('lip', [Math.min(0, s * 1.2), .5, 5.88, Math.max(0, s * 1.2), .8, 5.92], COAT); q.box('side', [s * 1.17, .55, 5, s * 1.2, .8, 5.9], COAT); q.tube('chain', [[s * 1.18, .8, 5.88], [s * 1.0, 1.7, 5.04]], .012, IRON); });
    for (const [my2, zz] of [[my, 0]]) for (const mx of [1, 2]) slot('yoke', mx, my2)('yoke', 'yoke_harness', (q) => { const e = q.sub([s * .55, 0, 0]); yoke(e, -(mx + 1), -mx + zz, .72); }, {});
  }
  slot('reins', 0, 0)('reins', 'reins_tackle', (q) => { reins(q, -.42, -.75, 1.75); q.tube('brake', [[.0, 1.06, -.8], [.04, 1.75, -.9]], .02, DARK); q.tube('whip', [[-.05, 1.2, -.7], [-.06, 2.0, -.85], [-.06, 2.6, -1.3]], [.014, .01, .005], HIDE, { n: 5 }); }, ANY);
  for (const [mx, r, z] of [[-1, .6, .62], [-5, .76, 4.62]]) for (const my of [-1, 2]) {
    const s = my < 0 ? -1 : 1;
    slot('mount', mx, my)('axle', MOUNT, (q) => { q.box('axle', [0, r - .06, z - .06, s * 1.8, r + .05, z + .06], DARK, .01); q.tube('spring', [[s * 1.15, r, z - .5], [s * 1.15, r - .14, z], [s * 1.15, r, z + .5]], .03, IRON, { n: 4 }); }, ANY);
    wheelSlot(slot, mx, my, [s * 1.82, r, z], [['wood', WOODEN, r, (q) => woodWheel(q, r, { w: .045, spokes: mx === -1 ? 12 : 14, paint: grain(0xd0a84a, .25, .06), dark: grain(0x9a7430, .3, .08) })]]);
  }
}, FILE);

const gig = vehicle('gig_carriage', 'gig_carriage', 'Gig: a light carriage on two tall wheels, a buttoned seat for two under a folded hood, bent shafts and yokes.', { floor: .62, skip: ['wheel_mount_wood', 'wheel_mount_wood_steerable'], seats: { '0,0': { at: [-.4, .32, -.38], drive: true }, '0,1': { at: [.4, .32, -.38] } } }, (k) => {
  const slot = k.slot, R = .78, YEL = matte(0xd0a84a);
  for (const my of [0, 1]) {
    const s = my ? 1 : -1, x = (a) => s * a;
    slot('frame', 0, my)('body', FRAME_IDS, (q) => {
      q.extrude('side', 'x', [[-1.08, .62], [-.95, .58], [-.6, .58], [-.1, .66], [.12, .95], [.1, 1.5], [-.0, 1.55], [-.12, 1.32], [-.62, 1.28], [-.68, 1.05], [-.95, .74]], x(.84), x(.88), COAT); q.box('floor', [0, .6, -1.02, x(.84), .64, -.05], OAK); q.hull('dash', [[0, .62, -1.02], [x(.84), .62, -1.02], [0, .62, -.99], [x(.84), .62, -.99], [0, 1.2, -1.22], [x(.8), 1.2, -1.22], [0, 1.2, -1.19], [x(.8), 1.2, -1.19]], HIDE); q.box('riser', [0, .64, -.62, x(.84), 1.0, -.58], COAT);
      q.tube('spring', [[x(.7), .52, -1.0], [x(.7), .42, -.5], [x(.7), .52, .1]], .03, IRON, { n: 4 }); q.tube('spring', [[x(.7), .52, -1.0], [x(.7), .6, -.5], [x(.7), .52, .1]], .022, IRON, { n: 4 }); q.tube('edge', [[x(.885), .62, -1.06], [x(.885), .74, -.95], [x(.885), 1.05, -.69], [x(.885), 1.29, -.62], [x(.885), 1.33, -.13], [x(.885), 1.55, -.01]], .012, YEL, { n: 4 }); lamp(q, [x(.96), 1.12, -.72], .055, LAMP, { shell: BRASS });
      q.tube('shaft', [[x(.62), .55, -.2], [x(.62), .6, -.9], [x(.55), .74, -1.3]], .032, DARK, { n: 6 });
    });
    slot('seat', 0, my)('seat', 'seat_wood seat_wood_bench seat_wood_flimsy', (q) => {
      q.hull('cushion', [[0, .98, -.64], [x(.83), .98, -.64], [0, 1.1, -.62], [x(.83), 1.1, -.62], [0, 1.1, -.1], [x(.83), 1.1, -.1], [0, .98, -.05], [x(.83), .98, -.05]], HIDE); q.sub([0, 1.08, -.14], [.22, 0, 0]).box('back', [0, 0, 0, x(.83), .5, .09], HIDE, .02); for (const a of [.2, .5]) for (const y of [1.25, 1.42]) q.box('button', [x(a) - .012, y, -.16 + (y - 1.08) * .22 - .008, x(a) + .012, y + .024, -.13 + (y - 1.08) * .22], BRASS);
      // The hood, folded down behind.
      for (const [i, d] of [0, .1, .19].entries()) q.hull('hood', [[0, 1.34 - d, .08 + d], [x(.9), 1.34 - d, -.02 + d], [0, 1.44 - d, .12 + d], [x(.9), 1.44 - d, .02 + d], [0, 1.32 - d, .16 + d], [x(.9), 1.32 - d, .06 + d]], i % 2 ? HIDE : grain(0x2c2a28, .3, .08));
    });
    slot('yoke', 1, my)('yoke', 'yoke_harness', (q) => yoke(q.sub([x(.5), 0, 0]), -2, -1.15, .72));
  }
  slot('reins', 0, 0)('reins', 'reins_tackle', (q) => { reins(q, -.4, -.72, 1.4); q.tube('whip', [[.0, .9, -1.0], [-.02, 1.7, -1.2], [0, 2.2, -1.65]], [.013, .009, .005], HIDE, { n: 5 }); }, ANY);
  for (const my of [-1, 2]) {
    const s = my < 0 ? -1 : 1;
    slot('frame', 0, my)('step', FRAME_IDS, (q) => { q.tube('axle', [[0, R - .3, -.45], [s * .9, R - .3, -.45], [s * 1.02, R, -.45], [s * 1.2, R, -.45]], .035, IRON, METAL); guard(q, [s * 1.2, R, -.45], R + .09, .09, .35, 2.7, COAT, { n: 9, drop: .3 }); q.tube('guard-stay', [[s * .88, 1.2, -.5], [s * 1.15, R + .84, -.5]], .014, IRON); q.box('step', [s * 1.0, .42, -1.14, s * 1.24, .45, -.94], IRON); q.tube('step-arm', [[s * .86, .62, -1.0], [s * 1.12, .44, -1.04]], .014, IRON); });
    wheelSlot(slot, 0, my, [s * 1.2, R, -.45], [['wood', WOODEN, R, (q) => woodWheel(q, R, { w: .036, spokes: 14, paint: grain(0xd0a84a, .25, .06), dark: grain(0x9a7430, .3, .08) })]]);
  }
}, FILE);

// --- horse trailer ------------------------------------------------------------------------------

const trailer = vehicle('horse_trailer', 'horse_trailer', 'Horse trailer: a V-nosed box on twin axles, slatted windows, side doors, roll-up doors behind, a drawbar with a jockey wheel.', { floor: .45, top: 2.62, spots: Object.fromEntries([-3, -2, -1, 0, 1].flatMap((mx) => [[`${mx},-1`, [-1.25, -(mx + .5)]], [`${mx},2`, [1.25, -(mx + .5)]]])) }, (k) => {
  const slot = k.slot, W = 1.72, B = .45, H = 2.55, SILVER = grain(0xb9bec2, .25, .04), BOARD = 'board hdboard stowboard hdstowboard woodboard clothboard halfboard hdhalfboard xlhalfboard windshield reinforced_windshield';
  const side = (q, s, z0, z1, arch) => {
    const x = s * W, face = (y0, y1, p, d = 0) => q.box('sheet', [x - s * .03, y0, z0, x + s * d, y1, z1], p);
    if (arch !== undefined) { const r = .5, c = arch, pts = arc(8, r, .25, Math.PI - .25, [c, .4]); q.extrude('sheet', 'x', [[z0, B - .1], [pts.at(-1)[0] < z0 ? z0 : pts.at(-1)[0], B - .1], ...[...pts].reverse().filter(([z]) => z >= z0 && z <= z1), [pts[0][0] > z1 ? z1 : pts[0][0], B - .1], [z1, B - .1], [z1, 1.3], [z0, 1.3]].filter((p, i, l) => !i || Math.hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1]) > 1e-3), x - s * .03, x, COAT); }
    else { face(B - .1, 1.3, COAT); q.box('sill', [x - s * .04, B - .12, z0, x + s * .015, B - .04, z1], SILVER, 0, METAL); }
    face(1.3, 1.42, WHITE, .006); face(1.42, 1.66, COAT); face(2.12, H - .04, COAT);
    for (const z of [z0, z1 - .08]) q.box('post', [x - s * .03, 1.66, z, x, 2.12, z + .08], COAT); for (let i = 0; i < 3; i++) q.box('slat', [x - s * .025, 1.7 + i * .15, z0 + .08, x - s * .005, 1.76 + i * .15, z1 - .08], SILVER, 0, METAL);
    q.box('corner', [x - s * .06, H - .08, z0, x + s * .02, H, z1], SILVER, 0, METAL);
  };
  const deck = (q, a, b, z0, z1) => { q.box('deck', [a, B - .03, z0, b, B, z1], GUN); q.box('rail', [Math.sign(a + b) * .9 - .04, B - .13, z0, Math.sign(a + b) * .9 + .04, B - .03, z1], IRON, 0, METAL); };
  for (let mx = -3; mx <= 1; mx++) for (const my of [-1, 0, 1, 2]) {
    const s = my < 1 ? -1 : 1, outer = my === -1 || my === 2, z0 = -(mx + 1), z1 = -mx, a = outer ? s * 1 : 0, b = outer ? s * W : s;
    slot('frame', mx, my)('deck', FRAME_IDS, (q) => deck(q, a, b, z0, z1), { bend: .02 });
    // The rear row has no roof of its own in CDDA: the row before it reaches over the doors.
    if (!outer && mx > -3) slot('roof', mx, my)('roof', 'roof hdroof roof_wood roof_cloth', (q) => { const ze = mx === -2 ? z1 + 1 : z1, xs = [0, s * 1.2, s * (W - .06), s * (W + .01)], ys = [H + .07, H + .055, H + .01, H - .03]; q.skin('roof', [z0, ze].map((z) => xs.map((x, i) => V(x, ys[i], z))), V(0, 1, 0), WHITE, { inner: grain(0xcfcabb, .2, .04), thick: .035 }); q.box('rib', [0, H + .06, (z0 + z1) / 2 - .02, s * 1.2, H + .085, (z0 + z1) / 2 + .02], SILVER, 0, METAL); if (mx === -1) { q.box('vent', [s * .3, H + .06, z0 + .3, s * .75, H + .16, z0 + .75], SILVER, .02); } });
    if (outer && mx !== 0) slot('wall', mx, my)('side', BOARD, (q) => side(q, s, z0, z1, mx === -2 ? 1.5 : mx === -3 ? 2.42 : undefined));
  }
  // The nose: slanted from the corners to a blunt front.
  for (const my of [0, 1]) { const s = my ? 1 : -1; slot('frame', 2, my)('deck', FRAME_IDS, (q) => { q.hull('deck', [B - .03, B].flatMap((y) => [[0, y, -2], [s * W, y, -2], [0, y, -2.9], [s * .8, y, -2.9]]), GUN); q.tube('drawbar', [[s * .95, B - .08, -2.0], [s * .1, B - .08, -3.6]], .05, IRON, METAL); });
    slot('wall', 2, my)('nose', BOARD, (q) => { const pl = [[W, -2], [W * .93, -2.35], [.8, -2.9], [0, -2.97]], band = (y0, y1, p, d = 0) => q.skin('nose', [y0, y1].map((y) => pl.map(([x, z]) => V(s * (x + d * .5), y, z - d - Math.max(0, y - 1.7) * -.35 * (z < -2.05 ? 1 : 0)))), (v) => V(v.x, 0, v.z + 1.4), p, { inner: WHITE, thick: .03 }); band(B - .1, 1.3, COAT); band(1.3, 1.42, WHITE, .006); band(1.42, 1.7, COAT); band(1.7, H - .02, COAT); q.skin('cap', [pl.map(([x, z]) => V(s * x, H - .02, z + (z < -2.05 ? .2975 : 0))), [[W, H - .03], [1.5, H + .025], [.8, H + .062], [0, H + .07]].map(([x, y]) => V(s * x, y, -2))], V(0, 1, -.3), WHITE, { inner: null }); q.glass('window', [[s * .1, 1.78, -2.95], [s * .1, 2.2, -2.8], [s * .7, 2.2, -2.75], [s * .7, 1.78, -2.9]], [0, .3, -1]); q.box('marker', [s * .85, 2.35, -2.62, s * .95, 2.4, -2.55], AMBER); });
    slot('door', -3, my)('shutter', 'door_shutter', (q) => { for (let i = 0; i < 12; i++) q.box('slat', [s * .02, B + i * .168, 2.93, s * (W - .1), B + i * .168 + .16, 2.965], COAT); q.box('foot', [s * .02, B - .01, 2.92, s * (W - .1), B + .04, 2.985], TRIM); q.box('grip', [s * .1, B + .3, 2.965, s * .4, B + .34, 3.0], CHROME, 0, METAL); }, { open: false });
    slot('door', -3, my)('shutter-up', 'door_shutter', (q) => { q.lathe('roll', 'x', [s * (W - .1) / 2, H - .22, 2.86], [[-(W - .14) / 2, 0], [-(W - .14) / 2, .13], [(W - .14) / 2, .13], [(W - .14) / 2, 0]], 10, COAT); q.box('foot', [s * .02, H - .4, 2.92, s * (W - .1), H - .35, 2.98], TRIM); }, { open: true });
    slot('door', -3, my, { at: [s * (W - .08), 0, 2.95], swing: ['y', s * -1.6] })('door', 'door door_opaque hddoor hddoor_opaque board', (q) => { q.box('leaf', [s * .02, B, 2.93, s * (W - .1), H - .1, 2.97], COAT, .01); q.box('bar', [s * .12, .7, 2.97, s * .16, 2.2, 3.0], CHROME, 0, METAL); });
    slot('frame', -3, my)('portal', FRAME_IDS, (q) => { q.box('header', [0, H - .1, 2.9, s * W, H, 2.98], SILVER, 0, METAL); q.box('post', [s * (W - .1), B - .1, 2.9, s * W, H, 2.98], SILVER, 0, METAL); q.box('light', [s * (W - .085), .8, 2.98, s * (W - .015), 1.05, 2.995], RED); q.box('light', [s * (W - .085), 1.07, 2.98, s * (W - .015), 1.15, 2.995], AMBER); q.box('bumper', [0, B - .12, 2.94, s * W, B - .03, 3.0], IRON); if (s < 0) q.box('plate', [-.7, B - .02 - .16, 3.0, -.4, B - .03, 3.008], PLATE); }, ANY);
  }
  // Side doors.
  for (const my of [-1, 2]) { const s = my < 0 ? -1 : 1, x = s * W; slot('doorway', 0, my)('frame', FRAME_IDS, (q) => { q.box('header', [x - s * .04, H - .12, -1, x + s * .01, H, 0], SILVER, 0, METAL); for (const z of [-1, -.05]) q.box('post', [x - s * .04, B - .1, z, x + s * .01, H - .12, z + .05], SILVER, 0, METAL); q.box('step', [x, .3, -.8, x + s * .16, .33, -.2], IRON); q.box('sill', [x - s * .04, B - .12, -1, x + s * .01, B, 0], SILVER, 0, METAL); }, ANY);
    const door = slot('door', 0, my, { at: [x, 0, -.94], swing: ['y', s * 1.3] }); door('door', 'door door_opaque hddoor hddoor_opaque door_wood door_wood_opaque hatch hatch_opaque', (q) => { q.box('leaf', [x - s * .035, B + .01, -.94, x, 1.3, -.06], COAT); q.box('band', [x - s * .03, 1.3, -.94, x + s * .006, 1.42, -.06], WHITE); q.box('leaf', [x - s * .035, 1.42, -.94, x, H - .13, -.06], COAT); q.box('handle', [x, 1.12, -.24, x + s * .035, 1.17, -.1], CHROME, 0, METAL); for (const y of [.6, 1.6, 2.2]) q.box('hinge', [x, y, -.95, x + s * .02, y + .1, -.86], SILVER); });
    door('window', 'door hddoor', (q) => q.glass('window', [[x + s * .004, 1.65, -.8], [x + s * .004, 2.1, -.8], [x + s * .004, 2.1, -.2], [x + s * .004, 1.65, -.2]], [s, 0, 0])); }
  slot('frame', 3, 0)('tongue', FRAME_IDS, (q) => { q.box('beam', [-.07, B - .14, -3.95, .07, B - .02, -3.3], IRON, .01, METAL); q.box('coupler', [-.09, B - .16, -4.1, .09, B - .0, -3.92], STEEL, .015, METAL); q.cyl('jack', 'y', [-.18, .62, -3.55], .04, .5, 10, STEEL, METAL); q.tube('crank', [[-.18, .87, -3.55], [-.18, .9, -3.55], [-.32, .9, -3.55], [-.32, .97, -3.55]], .01, CHROME); q.box('clamp', [-.2, B - .1, -3.6, -.05, B - .03, -3.5], IRON); for (const s of [-1, 1]) q.tube('chain', [[s * .1, B - .15, -3.9], [s * .18, B - .24, -3.98], [s * .1, B - .2, -4.08]], .01, CHROME, { n: 4 }); });
  slot('mount', 3, 0)('fork', 'wheel_mount_light wheel_mount_light_steerable', (q) => { for (const s of [-1, 1]) q.box('fork', [-.18 + s * .055 - .006, .13, -3.58, -.18 + s * .055 + .006, .4, -3.52], STEEL); q.box('crown', [-.245, .37, -3.6, -.115, .4, -3.5], STEEL); }, ANY);
  wheelSlot(slot, 3, 0, [-.18, .14, -3.55], [['jockey', 'wheel_small', .14, (q) => roadWheel(q, .14, .04, { disc: GUN, rim: .55, n: 16 })]]);
  for (const mx of [-2, -3]) for (const my of [-1, 2]) { const s = my < 0 ? -1 : 1, z = mx === -2 ? 1.5 : 2.42; slot('mount', mx, my)('fender', 'wheel_mount_medium wheel_mount_heavy', (q) => { guard(q, [s * (W + .02), .4, z], .5, .16, .1, Math.PI - .1, SILVER, { drop: .15, o: { ...METAL, inner: TRIM } }); q.tube('axle', [[0, .38, z], [s * W, .38, z]], .04, IRON, METAL); }, ANY); wheelSlot(slot, mx, my, [s * (W + .0), .38, z], [['road', 'wheel wheel_wide wheel_slick wheel_armor', .38, (q) => roadWheel(q, .38, .12, { spokes: 6 })]]); }
}, FILE);

// --- golf carts ---------------------------------------------------------------------------------

const golf = vehicle('golf_cart', 'golf_cart golf_cart_4seat cart_animal_compartment cart_livestock_stall', 'Golf cart: a sloping cowl, a bench, a flat canopy on thin posts; bags, a second bench or cages behind.', {
  floor: .5, top: 2.02, spots: { '-1,0': [-.45, .5], '-1,1': [.45, .5] }, skip: ['engine_electric', 'storage_battery', 'wheel_mount_light', 'wheel_mount_light_steerable'],
  seats: { '0,0': { at: [-.4, -.05, -.4], drive: true }, '0,1': { at: [.4, -.05, -.4] }, '-1,0': { at: [-.4, -.02, .42] }, '-1,1': { at: [.4, -.02, .42] } },
}, (k) => {
  const W = .78, CREAM = grain(0xd9d0b8, .2, .04), R = .25, FZ = -1.48, RZ = .52;
  const seat = (q, z, back) => { // half of a bench: cushion top .73
    q.hull('cushion', [[0, .6, z - .27], [.72, .6, z - .27], [0, .73, z - .27], [.7, .73, z - .25], [0, .6, z + .22], [.72, .6, z + .22], [0, .71, z + .22], [.7, .71, z + .22]], CREAM); const b = q.sub([0, .72, z + .2], [back, 0, 0]); b.hull('back', [[0, .06, 0], [.7, .06, 0], [0, .46, 0], [.66, .46, 0], [0, .06, .09], [.7, .06, .09], [0, .46, .07], [.66, .46, .07]], CREAM); b.box('welt', [.02, .24, -.006, .68, .25, .01], TRIM); q.tube('arm', [[.72, .62, z + .2], [.74, .9, z + .2], [.74, .9, z - .12], [.73, .7, z - .16]], .014, BLACK); };
  for (const my of [0, 1]) {
    const M = (q) => (my ? q : q.sub([0, 0, 0], [0, 0, 0], [-1, 1, 1]));
    k.slot('cowl', 1, my)('cowl', 'halfboard hdhalfboard xlhalfboard woodhalfboard', (q0) => { const q = M(q0);
      const sec = [[-1.98, .36, .42, .5], [-1.92, .5, .34, .66], [-1.72, .66, .56, .84], [-1.45, .74, .62, .95], [-1.2, .76, .58, 1.03], [-1.1, .76, .56, 1.04]];
      q.skin('cowl', sec.map(([z, w, y0, y1]) => [V(0, y1 + .02, z), V(w * .55, y1, z), V(w * .92, y1 - .09, z), V(w, y1 - .22, z), V(w, y0, z)]), (v) => V(v.x * 1.4, .5, -.6), COAT, { inner: LINER, thick: .02 }); q.hull('nose', [[0, .3, -1.99], [.36, .3, -1.99], [0, .52, -1.99], [.36, .5, -1.98], [0, .3, -1.9], [.52, .32, -1.86], [.5, .62, -1.9], [0, .6, -1.92]], COAT);
      q.hull('dash', [[0, 1.05, -1.12], [.76, .8, -1.12], [.72, .98, -1.12], [0, .74, -1.05], [.74, .74, -1.05], [0, 1.0, -1.0], [.7, .95, -1.0], [0, .76, -.98], [.74, .78, -.98]], LINER); q.hull('lamp', [[.36, .6, -1.93], [.52, .62, -1.87], [.38, .69, -1.88], [.54, .7, -1.8], [.45, .64, -1.85]], LAMP); q.box('bumper', [0, .3, -2.0, .5, .38, -1.93], BLACK, .015); guard(q, [.66, R, FZ], .34, .12, .35, 2.75, BLACK, { drop: .2, n: 7 }); });
    k.slot('frame', 1, my)('front', FRAME_IDS, (q0) => { const q = M(q0); q.box('floor', [0, .3, -1.2, .74, .335, -1.0], LINER); q.hull('toe', [[0, .3, -1.2], [.72, .3, -1.2], [0, .62, -1.45], [.6, .62, -1.45], [0, .3, -1.23], [.72, .3, -1.23], [0, .62, -1.48], [.6, .62, -1.48]], LINER); q.box('rail', [.3, .2, -1.8, .38, .3, -1], IRON, 0, METAL); q.tube('axle', [[0, R, FZ], [.62, R, FZ]], .022, IRON, METAL); });
    k.slot('frame', 0, my)('middle', FRAME_IDS, (q0) => { const q = M(q0); q.box('floor', [0, .3, -1, .74, .335, -.62], LINER); q.box('mat', [.06, .335, -.98, .68, .345, -.66], RUBBER); q.hull('pedestal', [[0, .3, -.64], [.76, .3, -.64], [0, .6, -.7], [.74, .6, -.7], [0, .3, 0], [.76, .3, 0], [0, .6, 0], [.74, .6, 0]], COAT); q.box('sill', [.7, .26, -1, .77, .335, 0], BLACK); q.box('rail', [.3, .2, -1, .38, .3, 0], IRON, 0, METAL); q.box('grille', [.752, .38, -.45, .765, .5, -.15], BLACK); });
    k.slot('frame', -1, my)('rear', FRAME_IDS, (q0) => { const q = M(q0); q.skin('body', [0, .16, .3, .74, .88, .99].map((z, i) => [V(.76, .5, z), V(.785, [.34, .4, .5, .5, .4, .36][i] - .004, z)]), V(1, 0, 0), COAT, { inner: BLACK, thick: .02 }); q.box('deck', [0, .47, 0, .76, .5, .99], COAT); q.box('tail', [0, .3, .96, .76, .49, 1.0], COAT, .012); q.box('light', [.6, .38, .998, .72, .45, 1.01], RED); q.box('rail', [.3, .2, 0, .38, .3, .96], IRON, 0, METAL); q.tube('axle', [[0, R, RZ], [.62, R, RZ]], .03, IRON, METAL); guard(q, [.66, R, RZ], .34, .12, .1, Math.PI - .1, BLACK, { drop: .2, n: 7 }); });
    k.slot('seat', 0, my)('bench', 'seat seat_leather seat_back seat_back_leather reclining_seat reclining_seat_leather', (q0) => seat(M(q0), -.36, .2));
    k.slot('seat', -1, my)('bench', 'seat seat_leather seat_back seat_back_leather', (q0) => { const q = M(q0); q.box('pedestal', [0, .5, .22, .7, .6, .68], BLACK); seat(q, .42, .2); });
    k.slot('box', -1, my)('bags', 'box', (q0) => { const q = M(q0), P = my ? grain(0x3f5b6b, .3, .08) : grain(0x7d2f34, .3, .08); q.box('well', [0, .5, .42, .72, .62, .94], BLACK); q.tube('hoop', [[0, 1.12, .3], [.7, 1.12, .3]], .014, CHROME, METAL); q.tube('hoop-leg', [[.7, .5, .2], [.7, 1.12, .3]], .014, CHROME, METAL); const b = q.sub([.36, .62, .66], [-.22, 0, 0]); b.lathe('bag', 'y', [0, 0, 0], [[0, 0], [0, .16], [.72, .17], [.76, .18], [.8, .17], [.8, 0]], 10, P); b.box('pocket', [-.1, .1, .1, .1, .45, .2], P, .02); b.tube('strap', [[.12, .7, .12], [.2, .45, .16], [.12, .2, .14]], .014, BLACK); for (const [i, [x, z]] of [[-.07, -.06], [.06, -.08], [0, .02], [-.08, .07], [.08, .06]].entries()) { b.tube('club', [[x, .78, z], [x * 1.3, 1.04 + (i % 3) * .05, z * 1.3]], .008, CHROME, METAL); b.box('head', [x * 1.3 - .03, 1.03 + (i % 3) * .05, z * 1.3 - .06, x * 1.3 + .03, 1.09 + (i % 3) * .05, z * 1.3 + .02], i % 2 ? BLACK : CHROME, .008); } });
    k.slot('cage', -1, my)('cages', 'animal_compartment', (q0) => { const q = M(q0), G = grain(0x6f747a); // doors to the rear and the side
      for (const y of [.5, .97, 1.44]) q.box('deck', [0, y, .06, .76, y + .03, .94], G); q.box('front', [0, .53, .06, .76, 1.44, .085], G); q.box('partition', [0, .53, .06, .012, 1.44, .94], G); q.box('post', [.73, .53, .91, .76, 1.44, .94], G);
      for (const y of [.53, 1.0]) { for (let i = 0; i < 7; i++) { q.box('bar', [.05 + i * .1, y, .925, .062 + i * .1, y + .44, .937], CHROME, 0, METAL); q.box('bar', [.742, y, .16 + i * .115, .754, y + .44, .172 + i * .115], CHROME, 0, METAL); } q.box('latch', [.6, y + .18, .935, .68, y + .27, .965], RED); q.box('rail', [.02, y + .21, .934, .74, y + .235, .944], G); q.box('bedding', [.02, y, .09, .74, y + .03, .9], grain(0xc9a95a, .6, .14)); } });
    const canopy = (q, z0, z1) => { q.skin('canopy', [z0, z1].map((z) => [V(0, 2.0, z), V(.5, 1.99, z), V(.74, 1.96, z), V(.8, 1.9, z)]), V(0, 1, 0), COAT, { inner: CREAM, thick: .03 }); };
    k.slot('roof', 0, my)('canopy', 'roof hdroof roof_wood roof_cloth', (q0) => { const q = M(q0); canopy(q, -1.12, 0); q.hull('lip', [[0, 2.0, -1.12], [.74, 1.96, -1.12], [0, 1.93, -1.17], [.76, 1.9, -1.16], [0, 1.95, -1.1], [.76, 1.92, -1.1]], COAT); q.tube('post', [[.7, 1.0, -1.1], [.72, 1.94, -.98]], .018, BLACK, METAL); q.tube('post', [[.73, .6, -.03], [.73, 1.94, -.03]], .018, BLACK, METAL); q.glass('screen', [[0, 1.04, -1.12], [.68, 1.0, -1.1], [.7, 1.88, -.99], [0, 1.92, -1.01]], [0, .1, -1]); });
    k.slot('roof', -1, my)('canopy', 'roof hdroof roof_wood roof_cloth', (q0) => { const q = M(q0); canopy(q, 0, .98); q.tube('post', [[.73, .5, .9], [.73, 1.94, .9]], .018, BLACK, METAL); });
    for (const [mx, z] of [[1, FZ], [-1, RZ]]) wheelSlot(k.slot, mx, my, [(my ? 1 : -1) * .67, R, z], [['small', 'wheel_small wheel wheel_wide', R, (q) => roadWheel(q, R, .085, { disc: WHITE, rim: .55, n: 18 })]]);
  }
  steer(k, 0, 0, [-.4, 1.0, -.84], .5, [-.4, .8, -1.08], (q) => { for (const x of [-.48, -.33]) q.box('pedal', [x - .04, .36, -1.02, x + .04, .46, -.99], RUBBER); });
}, FILE);

export const WAGONS = [covered, farm, coach, gig, trailer, golf];
