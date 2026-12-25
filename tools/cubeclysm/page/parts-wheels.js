// Wheels, for the parts library and for the vehicles that are not cars. Each is drawn round its axle
// in a child group `spin` (the program turns it), both sides alike: the library does not know on
// which side of a vehicle a wheel stands.
import { V, hull } from './lowpoly.js';
import { ANY, CHROME, RAIL, RUBBER, STEEL, TRIM, face } from './vehicle-core.js';
import { METAL, Pen, TAU, cloth, grain, matte, rusty, wood } from './parts-kit.js';

const IRON = grain(0x4b4d50, .4, .12), WHITEWALL = matte(0xd9d4c6);

/** Runs `draw` with a pen round the axle at `at`; broken: the tyre is flat and the wheel sinks. */
export function spinning(q, at, r, draw, { sink = .16, flat = true } = {}) {
  const from = q.p.blocks.length, low = q.broken && flat ? sink * r : 0, g = q.group('spin', [at[0], at[1] - low, at[2]]);
  const pen = new Pen(q.p, g.node, V(0, 0, 0), q.broken); // the wheel's own space: the axle is its origin
  draw(pen);
  if (low) for (const b of q.p.blocks.slice(from)) for (const f of b.faces) f.p = f.p.map((v) => { const y = -r + low; return v.y >= y ? v : V(v.x * (1 + (y - v.y) * 2.2), y, v.z); });
  return pen;
}

const tyre = (q, r, w, inner, n, paint = RUBBER) => q.lathe('tyre', 'x', [0, 0, 0], [[-w, inner], [-w, r * .94], [-w * .72, r], [w * .72, r], [w, r * .94], [w, inner]], n, paint);
/** Blocks round the tread; `chevron`: long bars from the middle to the shoulder (tractor tyres). */
function lugs(q, r, w, n, { chevron = false, h = .05 } = {}) {
  for (let k = 0; k < n; k++) for (const s of [-1, 1]) {
    const a = ((k + (s > 0 ? .5 : 0)) * TAU) / n, at = (t, rr, x) => V(x, Math.cos(a + t) * rr, Math.sin(a + t) * rr), t = (chevron ? .3 : .36) * (TAU / n), lean = chevron ? TAU / n * .75 : 0;
    q.hull('lug', [[-t / 2, r * .97, s * w * .04], [t / 2, r * .97, s * w * .04], [-t / 2 + lean, r * .97, s * w * 1.02], [t / 2 + lean, r * .97, s * w * 1.02], [-t / 2, r * (1 + h), s * w * .08], [t / 2, r * (1 + h), s * w * .08], [-t / 2 + lean, r * (1 + h * .6), s * w], [t / 2 + lean, r * (1 + h * .6), s * w]].map(([d, rr, x]) => at(d, rr, x)), RUBBER);
  }
}
/** A pressed or cast road wheel. */
export function roadWheel(q, r, w, { n = 18, spokes = 5, rim = .7, disc = false, paint = CHROME, tread, hub = STEEL } = {}) {
  const k = r * rim;
  tyre(q, r, w, k, n);
  if (tread) lugs(q, r, w, tread.n ?? 14, tread);
  for (const s of [-1, 1]) {
    q.lathe('rim', 'x', [0, 0, 0], s > 0 ? [[w * .9, k * 1.01], [w * .92, k * .94], [w * .35, k * .86]] : [[-w * .35, k * .86], [-w * .92, k * .94], [-w * .9, k * 1.01]], n, paint, METAL);
    if (disc) {
      q.lathe('disc', 'x', [0, 0, 0], s > 0 ? [[w * .35, k * .87], [w * .6, k * .55], [w * .5, k * .3], [w * .5, 0]] : [[-w * .5, 0], [-w * .5, k * .3], [-w * .6, k * .55], [-w * .35, k * .87]], n, disc === true ? paint : disc, METAL);
      for (let i = 0; i < 6; i++) { const a = (i * TAU) / 6; q.cyl('nut', 'x', [s * w * .54, Math.cos(a) * k * .36, Math.sin(a) * k * .36], r * .035, w * .16, 6, CHROME, METAL); }
    } else for (let i = 0; i < spokes; i++) {
      const a = (i * TAU) / spokes, d = V(0, Math.cos(a), Math.sin(a)), t = V(0, -Math.sin(a), Math.cos(a)), pts = [];
      for (const [rr, h, x] of [[.12 * k, .17 * k, .8], [.96 * k, .13 * k, .72]]) for (const y of [-1, 1]) for (const e of [0, 1]) pts.push(d.clone().multiplyScalar(rr).addScaledVector(t, y * h).add(V(s * w * (x - e * .35), 0, 0)));
      q.hull('spoke', pts, hub, METAL);
    }
    q.cyl('hub', 'x', [s * w * .62, 0, 0], k * .22, w * .42, 10, CHROME, METAL);
  }
  if (!disc) q.cyl('brake', 'x', [0, 0, 0], k * .8, w * .3, n, matte(0x3a3c40));
}
/** A wheel with thin crossed spokes: bicycles, old motorcycles, wheelchairs. */
export function wireWheel(q, r, { tube = .02, spokes = 16, n = 24, rim = CHROME, tread, hub = .022, hubLong = .045, wall, wire = .0035, drum = 0 } = {}) {
  q.lathe('tyre', 'x', [0, 0, 0], [[-tube, r - tube * 1.9], [-tube * .95, r - tube * .75], [-tube * .4, r], [tube * .4, r], [tube * .95, r - tube * .75], [tube, r - tube * 1.9], [-tube, r - tube * 1.9]], n, RUBBER);
  if (wall) for (const s of [-1, 1]) q.lathe('wall', 'x', [0, 0, 0], s > 0 ? [[tube * 1.02, r - tube * .8], [tube * 1.02, r - tube * 1.7]] : [[-tube * 1.02, r - tube * 1.7], [-tube * 1.02, r - tube * .8]], n, WHITEWALL);
  if (tread) lugs(q, r, tube, tread.n ?? 22, tread);
  const ri = r - tube * 1.9;
  q.lathe('rim', 'x', [0, 0, 0], [[-tube * .8, ri - tube * .9], [-tube * .8, ri], [tube * .8, ri], [tube * .8, ri - tube * .9], [-tube * .8, ri - tube * .9]], n, rim, METAL);
  for (let i = 0; i < spokes; i++) {
    const s = i % 2 ? 1 : -1, a = (i * TAU) / spokes, b = a + (Math.floor(i / 2) % 2 ? .9 : -.9);
    q.tube('spoke', [[s * hubLong * .8, Math.cos(b) * hub * 1.2, Math.sin(b) * hub * 1.2], [0, Math.cos(a) * (ri - tube * .6), Math.sin(a) * (ri - tube * .6)]], wire, CHROME, { n: 3, caps: false, ...METAL });
  }
  q.cyl('hub', 'x', [0, 0, 0], hub, hubLong * 2, 8, CHROME, METAL);
  if (drum) for (const s of [-1, 1]) q.cyl('drum', 'x', [s * hubLong * .7, 0, 0], drum, hubLong * .35, 12, STEEL, METAL);
}
/** A cartwright's wheel: felloes, tapered spokes, a turned nave; `iron`: tyred and banded with iron. */
export function woodWheel(q, r, { w = .04, spokes = 12, iron = true, paint = wood(0x8a6238), dark = wood(0x6b4a2c), n = 24 } = {}) {
  q.lathe('felloe', 'x', [0, 0, 0], [[-w, r * .84], [-w, r * .97], [w, r * .97], [w, r * .84], [-w, r * .84]], n, paint);
  q.lathe('tyre', 'x', [0, 0, 0], [[-w * 1.05, r * .965], [-w * 1.05, r], [w * 1.05, r], [w * 1.05, r * .965]], n, iron ? IRON : dark, iron ? METAL : {});
  for (let i = 0; i < spokes; i++) {
    const a = (i * TAU) / spokes;
    q.tube('spoke', [[0, Math.cos(a) * r * .1, Math.sin(a) * r * .1], [0, Math.cos(a) * r * .5, Math.sin(a) * r * .5], [0, Math.cos(a) * r * .85, Math.sin(a) * r * .85]], [r * .05, r * .036, r * .042], paint, { n: 5, caps: false });
  }
  q.lathe('nave', 'x', [0, 0, 0], [[-w * 3, 0], [-w * 3, r * .09], [-w * 1.6, r * .15], [w * 1.6, r * .15], [w * 3, r * .09], [w * 3, 0]], 12, dark);
  if (iron) for (const s of [-1, 1]) { q.cyl('band', 'x', [s * w * 1.5, 0, 0], r * .158, w * .5, 12, IRON, METAL); q.cyl('cap', 'x', [s * w * 3, 0, 0], r * .06, w * .7, 8, IRON, METAL); }
}
/** A small solid wheel (casters, hand trucks). */
export const solidWheel = (q, r, w, core = grain(0xa3a8ac)) => { const n = r < .1 ? 10 : 14; q.lathe('tyre', 'x', [0, 0, 0], [[-w, r * .62], [-w, r * .95], [-w * .5, r], [w * .5, r], [w, r * .95], [w, r * .62]], n, RUBBER); q.lathe('core', 'x', [0, 0, 0], [[-w * .8, 0], [-w * .8, r * .64], [w * .8, r * .64], [w * .8, 0]], n, core); q.cyl('bolt', 'x', [0, 0, 0], r * .16, w * 2.1, 6, CHROME, METAL); };
/** A flanged rail wheel, the flange on the side towards `s`. */
export function railWheel(q, r, w, s = 1, { n = 22, paint = IRON } = {}) {
  q.lathe('tread', 'x', [0, 0, 0], [[-w, r * .82], [-w, r], [w * .5, r], [w * .55, r * 1.13], [w * .95, r * 1.12], [w, r * .82]].map(([x, y]) => [x * s, y]).sort((a, b) => a[0] - b[0]), n, STEEL, METAL);
  for (const d of [-1, 1]) q.lathe('disc', 'x', [0, 0, 0], d > 0 ? [[w * .95, r * .84], [w * .35, r * .72], [w * .35, r * .34], [w * 1.05, r * .26], [w * 1.05, 0]] : [[-w * 1.05, 0], [-w * 1.05, r * .26], [-w * .35, r * .34], [-w * .35, r * .72], [-w * .95, r * .84]], n, paint, METAL);
  for (let i = 0; i < 5; i++) { const a = (i * TAU) / 5; q.cyl('hole', 'x', [0, Math.cos(a) * r * .53, Math.sin(a) * r * .53], r * .09, w * .82, 8, TRIM); }
}
/** A swivelling castor: fork, crown and wheel; its top at `top`. */
export function caster(q, x, z, r, w, top, { trail = r * .4 } = {}) {
  spinning(q, [x, r, z + trail], r, (s) => solidWheel(s, r, w), { flat: false });
  for (const s of [-1, 1]) q.hull('fork', [[x + s * (w + .006), r - .012, z + trail - .012], [x + s * (w + .006), r - .012, z + trail + .012], [x + s * (w + .012), r - .012, z + trail], [x + s * (w + .006), top - .012, z - .03], [x + s * (w + .006), top - .012, z + .03], [x + s * (w + .012), top - .012, z]], CHROME, METAL);
  q.cyl('crown', 'y', [x, top - .006, z], w + .022, .014, 8, STEEL, METAL);
}
const corners = [[-.38, -.38], [.38, -.38], [-.38, .38], [.38, .38]];

export function wheelParts(shelf) {
  const one = (name, ids, r, draw, o) => shelf('wheel', 'ground')(name, ids, (q) => spinning(q, [0, r, 0], r, draw), { bend: .012, ...o });
  one('road', 'wheel', .39, (q) => roadWheel(q, .39, .125));
  one('wide', 'wheel_wide', .42, (q) => roadWheel(q, .42, .16, { spokes: 6, paint: STEEL }));
  one('slick', 'wheel_slick', .38, (q) => { roadWheel(q, .38, .165, { spokes: 10, rim: .74, hub: matte(0x3a3c40) }); for (const s of [-1, 1]) q.lathe('stripe', 'x', [0, 0, 0], s > 0 ? [[.168, .345], [.168, .325]] : [[-.168, .325], [-.168, .345]], 18, matte(0xd9a52b)); });
  one('armour', 'wheel_armor', .47, (q) => { roadWheel(q, .47, .17, { disc: grain(0x5c6148), rim: .6, tread: { n: 14 } }); for (const s of [-1, 1]) q.cyl('plate', 'x', [s * .165, 0, 0], .2, .02, 8, grain(0x5c6148), METAL); });
  one('offroad', 'wheel_wide_or', .47, (q) => roadWheel(q, .47, .17, { disc: matte(0xc9a13a), rim: .58, tread: { n: 13, chevron: true, h: .07 } }));
  one('small', 'wheel_small', .24, (q) => roadWheel(q, .24, .075, { disc: grain(0xb6babd), rim: .6, n: 14 }));
  one('bicycle', 'wheel_bicycle wheel_unicycle', .35, (q) => wireWheel(q, .35, { tube: .018 }));
  one('bicycle-offroad', 'wheel_bicycle_or', .35, (q) => wireWheel(q, .35, { tube: .03, rim: matte(0x2a2c30), tread: { n: 24, h: .035 } }));
  one('motorbike', 'wheel_motorbike', .33, (q) => wireWheel(q, .33, { tube: .062, spokes: 20, hub: .05, hubLong: .08, wire: .005, drum: .085 }));
  one('motorbike-offroad', 'wheel_motorbike_or', .35, (q) => wireWheel(q, .35, { tube: .058, spokes: 20, hub: .05, hubLong: .08, wire: .005, drum: .08, rim: matte(0x2a2c30), tread: { n: 20, h: .06 } }));
  one('barrow', 'wheel_barrow', .2, (q) => roadWheel(q, .2, .045, { disc: grain(0xb6babd), rim: .62, n: 12 }));
  one('wood', 'wheel_wood', .48, (q) => woodWheel(q, .48, { iron: false, spokes: 10 }), { bend: .03 });
  one('wood-banded', 'wheel_wood_b', .5, (q) => woodWheel(q, .5), { bend: .03 });
  one('rail', 'rail_wheel rail_wheel_steerable', .4, (q) => { railWheel(q, .355, .07, 1); q.cyl('axle', 'x', [0, 0, 0], .05, .9, 8, RAIL, METAL); }, ANY);
  shelf('wheel', 'ground')('rail-pair', 'rail_wheel_small_pair', (q) => spinning(q, [0, .17, 0], .17, (w) => { for (const s of [-1, 1]) railWheel(w.sub([s * .3, 0, 0]), .15, .035, -s, { n: 14 }); w.cyl('axle', 'x', [0, 0, 0], .025, .7, 8, RAIL, METAL); }, { flat: false }), ANY);
  shelf('wheel', 'ground')('casters', 'wheel_caster', (q) => { for (const [x, z] of corners) caster(q, x, z, .05, .014, .15); }, ANY);
  shelf('wheel', 'ground')('casters-large', 'wheel_caster_large', (q) => { for (const [x, z] of corners) caster(q, x, z, .075, .018, .19); }, ANY);
  shelf('wheel', 'ground')('solid', 'wheel_10', (q) => { for (const [x, z] of corners) caster(q, x, z, .115, .028, .25, { trail: .02 }); }, ANY);
  shelf('wheel', 'ground')('skateboard', 'wheel_skateboard', (q) => { for (const z of [-.24, .24]) spinning(q, [0, .035, z], .035, (w) => { for (const s of [-1, 1]) w.cyl('wheel', 'x', [s * .09, 0, 0], .035, .035, 12, matte(0xe6dfc8)); }, { flat: false }); }, ANY);
  shelf('wheel', 'ground')('tricycle', 'wheel_tricycle', (q) => {
    spinning(q, [0, .2, -.34], .2, (w) => { w.lathe('wheel', 'x', [0, 0, 0], [[-.03, 0], [-.02, .15], [-.03, .2], [.03, .2], [.02, .15], [.03, 0]], 16, matte(0x2a2c30)); w.cyl('hub', 'x', [0, 0, 0], .09, .064, 10, matte(0xe0b52c)); }, { flat: false });
    spinning(q, [0, .12, .32], .12, (w) => { for (const s of [-1, 1]) { w.cyl('wheel', 'x', [s * .24, 0, 0], .12, .045, 14, matte(0x2a2c30)); w.cyl('hub', 'x', [s * .24, 0, 0], .05, .05, 8, matte(0xe0b52c)); } w.cyl('axle', 'x', [0, 0, 0], .012, .46, 6, STEEL, METAL); }, { flat: false });
  }, ANY);
  shelf('wheel', 'ground')('wheelchair', 'wheel_wheelchair', (q) => {
    spinning(q, [0, .3, .1], .3, (w) => { for (const s of [-1, 1]) wireWheel(w.sub([s * .31, 0, 0]), .3, { tube: .015, spokes: 12, n: 20 }); w.cyl('axle', 'x', [0, 0, 0], .012, .6, 6, STEEL, METAL); }, { flat: false });
    for (const s of [-1, 1]) caster(q, s * .24, -.3, .07, .014, .24);
  }, { bend: .015 });
  shelf('wheel', 'ground')('mixer', 'wheel_set_concrete_mix', (q) => spinning(q, [0, .15, .2], .15, (w) => { for (const s of [-1, 1]) solidWheel(w.sub([s * .28, 0, 0]), .15, .035, matte(0xd98a2b)); w.cyl('axle', 'x', [0, 0, 0], .014, .56, 6, STEEL, METAL); }, { flat: false }), ANY);
  // A steel drum the width of the tile: neighbouring drums make one roller.
  shelf('wheel', 'ground')('drum', 'roller_drum', (q) => spinning(q, [0, .48, 0], .48, (w) => { w.lathe('drum', 'x', [0, 0, 0], [[-.5, .4], [-.5, .48], [.5, .48], [.5, .4]], 26, STEEL, METAL); for (const s of [-1, 1]) w.lathe('web', 'x', [0, 0, 0], s > 0 ? [[.44, .41], [.44, .12], [.5, .1], [.5, 0]] : [[-.5, 0], [-.5, .1], [-.44, .12], [-.44, .41]], 20, IRON, METAL); }, { flat: false }), ANY);

  // Mounts. A car's hub carries a wheel arch, so the wheel does not stand open in the cabin.
  // It stands at the vehicle's side, so it keeps within the wheel's own width.
  const hub = (q, { r, w, arch, y, paint, bolts }) => {
    q.cyl('hub', 'x', [0, y, 0], r * .4, w * 1.6, 10, STEEL, METAL);
    const at = (a, x, k = 0) => V(x, Math.max(y + Math.sin(a) * (arch + k), .27), -Math.cos(a) * (arch + k)), rows = Array.from({ length: 11 }, (_, i) => .05 + (i * (Math.PI - .1)) / 10);
    q.skin('arch', rows.map((a) => [at(a, -w), at(a, w)]), (v) => V(0, v.y - y, v.z), paint, { inner: TRIM, thick: .02 });
    for (const s of [-1, 1]) q.skin('arch-side', rows.map((a) => [at(a, s * w), at(a, s * w, -.05)]), V(s, 0, 0), paint, { inner: TRIM, thick: .012 });
    q.box('strut', [-.05, y + arch - .01, -.05, .05, y + arch + .05, .05], RAIL, .01);
    if (bolts) for (const a of [.7, 2.44]) for (const s of [-1, 1]) { const v = at(a, s * w * .7, .01); q.box('bolt', [v.x - .02, v.y - .015, v.z - .02, v.x + .02, v.y + .015, v.z + .02], CHROME); }
  };
  const mount = shelf('mount', 'ground');
  mount('hub', 'wheel_mount_medium wheel_mount_medium_steerable', (q) => hub(q, { r: .39, w: .158, arch: .45, y: .4, paint: grain(0x3c3f44) }), { bend: .02 });
  mount('hub-heavy', 'wheel_mount_heavy wheel_mount_heavy_steerable', (q) => hub(q, { r: .47, w: .175, arch: .5, y: .46, paint: grain(0x54595f), bolts: true }), { bend: .02 });
  mount('fork', 'wheel_mount_light wheel_mount_light_steerable', (q) => {
    // Low, so that a cart's floor stays clear of it: two trailing arms and their springs.
    for (const s of [-1, 1]) { q.hull('arm', [[s * .1, .2, -.03], [s * .13, .2, -.03], [s * .1, .27, -.03], [s * .13, .27, -.03], [s * .1, .19, .44], [s * .13, .19, .44], [s * .1, .235, .44], [s * .13, .235, .44]], STEEL, METAL); q.cyl('spring', 'y', [s * .16, .2, .2], .03, .1, 7, matte(0xd9a52b)); q.cyl('nut', 'x', [s * .14, .24, 0], .03, .03, 6, CHROME, METAL); }
    q.cyl('axle', 'x', [0, .24, 0], .014, .26, 6, CHROME, METAL); q.box('cross', [-.14, .19, .4, .14, .235, .46], STEEL, 0, METAL);
  });
  mount('fork-wood', 'wheel_mount_wood wheel_mount_wood_steerable', (q) => { q.box('axle', [-H1, .44, -.05, H1, .55, .05], wood(0x6b4a2c), .01); for (const s of [-1, 1]) q.box('bolster', [s * .22, .27, -.09, s * .46, .46, .09], wood(0x8a6238)); });
  mount('trucks', 'wheel_mount_skateboard', (q) => { for (const z of [-.24, .24]) { q.box('base', [-.04, .098, z - .05, .04, .11, z + .05], STEEL, 0, METAL); q.hull('hanger', [[-.075, .03, z - .012], [.075, .03, z - .012], [-.075, .04, z + .012], [.075, .04, z + .012], [-.02, .1, z - .02], [.02, .1, z + .02]], STEEL, METAL); } }, ANY);
  mount('mixer', 'wheel_mount_concrete_mix', (q) => { q.box('beam', [-.26, .2, .16, .26, .25, .24], matte(0xd98a2b)); for (const s of [-1, 1]) q.box('drop', [s * .2, .13, .17, s * .23, .22, .23], matte(0xd98a2b)); }, ANY);
}
const H1 = .5;
