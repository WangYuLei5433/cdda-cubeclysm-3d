// What the vehicles that are not cars share: the recipe round a drawing, rounded bodies made of
// rings, mudguards, wheels as slots, saddles and handlebars.
import { V } from './lowpoly.js';
import { ANY, CHROME, COAT, LINER, Piece, RAIL, STEEL, TRIM, steering } from './vehicle-core.js';
import { METAL, TAU, grain, matte, penKit, share } from './parts-kit.js';
import { spinning } from './parts-wheels.js';

/** A recipe: `draw(kit, p)` gets slot(name, mx, my, { at, swing }) → look(name, parts, draw(pen), { states, open }). */
export const vehicle = (name, ids, desc, extras, draw, source) => ({
  id: `vehicle_${name}_kit`, kit: true, ids: ids.split(' '), desc, dir: 'vehicles', ppm: 44, source: `tools/cubeclysm/page/${source}`, batchByNode: true,
  build(p) { draw(penKit(p, extras), p); share(p); },
});

/** A rounded section across the vehicle at z: half width w, from y0 to y1; `e` < 1 squarer, 1 an ellipse. */
export const ring = (z, w, y0, y1, { n = 12, e = .75, x = 0, lean = 0 } = {}) => Array.from({ length: n }, (_, i) => {
  const a = ((i + .5) * TAU) / n, c = Math.cos(a), s = Math.sin(a), k = (v) => Math.sign(v) * Math.abs(v) ** e, y = (y0 + y1) / 2 + (k(s) * (y1 - y0)) / 2;
  return V(x + k(c) * w, y, z + lean * (y - y0));
});
/** A body through sections [z, w, y0, y1, e?]. */
export const body = (q, name, sections, paint, { n = 12, e = .75, x = 0, ...o } = {}) => q.loft(name, sections.map(([z, w, y0, y1, ee = e]) => ring(z, w, y0, y1, { n, e: ee, x })), paint, o);

/** A mudguard round a wheel's axle [x, y, z]: from angle a0 to a1 (0: straight ahead, π/2: up), w half wide. */
export function guard(q, [x, y, z], r, w, a0, a1, paint, { n = 8, drop = .35, o = {} } = {}) {
  const row = (t) => { const a = a0 + (a1 - a0) * t, at = (rr, k) => V(x + k, y + Math.sin(a) * rr, z - Math.cos(a) * rr); return [at(r - w * drop, -w), at(r, -w * .72), at(r, w * .72), at(r - w * drop, w)]; };
  q.skin('guard', Array.from({ length: n + 1 }, (_, i) => row(i / n)), (v) => V((v.x - x) * .6, v.y - y, v.z - z), paint, { inner: TRIM, thick: .012, ...o });
}
/** A wheel slot at an axle; looks: [name, ids, radius, draw(pen round the axle), options]. */
export function wheelSlot(slot, mx, my, at, looks) {
  const look = slot('wheel', mx, my, { at });
  for (const [name, ids, r, draw, { sink = .16, flat = true, ...o } = {}] of looks) look(name, ids, (q) => spinning(q, at, r, draw, { sink, flat }), { bend: .012, ...o });
  return look;
}
export const FRAME_IDS = ['frame', 'hdframe', 'xlframe', 'foldxlframe', 'frame_wood', 'frame_wood_light', 'improvised_frame', 'folding_frame', 'folding_wooden_frame', 'frame_handle', 'frame_wood_handle', 'frame_wood_light_handle'];
export const LEATHER = grain(0x26272a, .3, .1);

/** Handlebars: the middle at [0, y, z], half width w, rising by `rise`, swept back by `sweep`. */
export function bars(q, [x, y, z], w, { rise = .05, sweep = .12, r = .013, grip = .017, paint = CHROME, levers = true } = {}) {
  q.tube('bar', [[-w, y + rise, z + sweep], [-w * .55, y + rise, z + sweep * .3], [-w * .25, y, z], [w * .25, y, z], [w * .55, y + rise, z + sweep * .3], [w, y + rise, z + sweep]].map(([a, b, c]) => [x + a, b, c]), r, paint, METAL);
  for (const s of [-1, 1]) {
    q.tube('grip', [[x + s * w * .74, y + rise, z + sweep * .58], [x + s * w * 1.02, y + rise, z + sweep * 1.03]], grip, TRIM, { n: 7 });
    if (levers) q.tube('lever', [[x + s * w * .62, y + rise - .012, z + sweep * .3], [x + s * w * .78, y + rise - .02, z + sweep * .4 - .04], [x + s * w * .98, y + rise - .03, z + sweep * .8 - .045]], .006, STEEL, { n: 4 });
  }
}
/** A round lamp facing ahead. */
export function lamp(q, [x, y, z], r, lens, { shell = CHROME, back = false, deep = 1 } = {}) {
  const d = back ? -1 : 1, prof = [[-.05 * deep, r], [-.03 * deep, r * 1.1], [.04 * deep, r * .85], [.07 * deep, 0]];
  q.lathe('lamp', 'z', [x, y, z], back ? prof.map(([t, k]) => [-t, k]).reverse() : prof, 12, shell, METAL);
  q.cyl('lens', 'z', [x, y, z - d * (.05 * deep - .004)], r * .96, .012, 12, lens);
}
export { ANY, COAT, LINER, METAL, RAIL };
/** Slots whose pens draw round a point of the vehicle [x, 0, z]. */
export const round0 = (k, x, z) => (name, mx, my, o) => { const look = k.slot(name, mx, my, o); return (n, ids, draw, oo) => look(n, ids, (q) => draw(q.sub([x, 0, z]), q), oo); };
/** A hoop of tube through points [x, y, z], the same radius all along. */
export const hoop = (q, pts, r, paint = CHROME, o = {}) => q.tube('hoop', pts, r, paint, { closed: true, ...METAL, ...o });
/** A parasol on a pole: `n` gores in two colours, from y (its edge) to y + h. */
export function parasol(q, [x, y0, z], y, r, h, a, b, n = 8) {
  q.cyl('pole', 'y', [x, (y0 + y + h) / 2, z], .02, y + h - y0, 8, CHROME, METAL);
  for (let i = 0; i < n; i++) {
    const at = (k, rr, yy) => V(x + Math.cos((k / n) * Math.PI * 2) * rr, yy, z + Math.sin((k / n) * Math.PI * 2) * rr), p = i % 2 ? a : b;
    q.skin('gore', [[at(i, .01, y + h), at(i + 1, .01, y + h)], [at(i, r * .6, y + h * .55), at(i + 1, r * .6, y + h * .55)], [at(i, r, y), at(i + 1, r, y)], [at(i, r * 1.0, y - .09), at(i + 1, r * 1.0, y - .09)]], (v) => V((v.x - x) * .8, .4, (v.z - z) * .8), p, { inner: p, thick: .008 });
  }
  q.cyl('finial', 'y', [x, y + h + .02, z], .03, .06, 8, b);
}
/** A steering wheel at `at`, tilted back by `tilt`, on a column down to `foot`. A slot's look. */
export function steer(k, mx, my, at, tilt, foot, more) {
  k.slot('controls', mx, my, { at })('wheel', 'controls', (q, node) => {
    const hub = q.p.group('column', { parent: node }); hub.rotation.x = -tilt;
    steering(new Piece(q.p, q.p.group('steering', { parent: hub }), [0, 0, 0], false, 'controls'));
    if (foot) q.tube('column', [at, foot], .024, TRIM, { n: 7 });
    more?.(q);
  }, ANY);
}
