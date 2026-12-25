// Parts library, what drives a vehicle and what feeds it. Engines stand in the middle of the tile
// and stay under .6 m above the floor (a bonnet closes over them), alternators on the right in
// front, batteries on the left sill, cans on the right sill, flat tanks and silencers under the
// floor.
import { layers } from './props.js';
import { fill } from './paint.js';
import { V } from './lowpoly.js';
import { ANY, CHROME, FLOOR, LINER, RAIL, RED, RUBBER, STEEL, TRIM } from './vehicle-core.js';
import { GLOW, METAL, TAU, arc, cloth, grain, matte, round, rusty, wood } from './parts-kit.js';

const F = FLOOR, IRON = grain(0x4a4d51, .4, .12), ALU = grain(0x9da2a6, .25, .06), BLACK = matte(0x1c1d20), YELLOW = grain(0xd2a02e, .25, .05), BRASS = grain(0xb08a45, .3, .08), GREY = grain(0x6f747a);
const fins = layers(matte(0x1c1d20), (ctx, x, y, w, h) => { for (let i = 0; i < w; i += 2) fill(ctx, x + i, y, 1, h, 0x4a4d52); });

const belts = (q, z, ps) => { for (const [x, y, r] of ps) q.cyl('pulley', 'z', [x, y, z], r, .035, 12, STEEL, METAL); };
/** A radiator fan: a boss and six pitched blades. */
const fan = (q, y, z, r) => { q.cyl('boss', 'z', [0, y, z], r * .3, .03, 8, STEEL, METAL); for (let i = 0; i < 6; i++) q.sub([0, y, z], [0, 0, (i * TAU) / 6]).hull('blade', [[-.02, r * .2, -.008], [.02, r * .2, .008], [-.042, r, -.014], [.042, r, .014], [-.02, r * .2, -.004], [.042, r, .018]], BLACK); };
/** Exhaust runners from ports along a bank into one pipe. */
const manifold = (q, x, y, zs, s, r = .018) => { for (const z of zs) q.tube('runner', [[x, y, z], [x + s * .07, y - .02, z], [x + s * .09, y - .1, z + .03]], r, rusty(0x6a5a4c, .2), { n: 5 }); q.tube('collector', [[x + s * .09, y - .11, zs[0]], [x + s * .09, y - .12, zs[zs.length - 1] + .12]], r * 1.5, rusty(0x6a5a4c, .2), { n: 6 }); };
function sump(q, w, z0, z1, y0 = F + .03) { q.hull('sump', [[-w * .8, y0, z0 + .06], [w * .8, y0, z0 + .06], [-w * .8, y0, z1 - .06], [w * .8, y0, z1 - .06], [-w, y0 + .1, z0], [w, y0 + .1, z0], [-w, y0 + .1, z1], [w, y0 + .1, z1]], IRON); for (const z of [z0 + .08, z1 - .08]) q.box('mount', [-w - .08, F, z - .03, w + .08, F + .05, z + .03], RAIL); }
/** Cylinders in one row. */
export function inline(q, n, { diesel = false, len = .1 * n + .1, cover = diesel ? GREY : RED, k = 1 } = {}) {
  const z0 = -len / 2, z1 = len / 2, w = .13 * k, y = F + .12;
  sump(q, w, z0, z1);
  q.box('block', [-w, y, z0, w, y + .2 * k, z1], diesel ? grain(0x3f5a4c, .3, .08) : ALU, .015, METAL);
  q.box('head', [-w * .85, y + .2 * k, z0 + .01, w * .85, y + .29 * k, z1 - .01], IRON, .01);
  q.box('cover', [-w * .7, y + .29 * k, z0 + .02, w * .7, y + .35 * k, z1 - .02], cover, .02);
  for (let i = 0; i < n; i++) { const z = z0 + (len * (i + .5)) / n; if (diesel) q.tube('injector', [[-w * .3, y + .35 * k, z], [-w * .3, y + .385 * k, z], [-w * 1.15, y + .24 * k, z0 + .06]], .007, STEEL, { n: 4 }); else q.box('coil', [-.025, y + .35 * k, z - .02, .025, y + .375 * k, z + .02], BLACK); }
  manifold(q, w, y + .24 * k, Array.from({ length: n }, (_, i) => z0 + (len * (i + .5)) / n), 1);
  q.box('intake', [-w - .1, y + .2 * k, z0 + .04, -w, y + .29 * k, z1 - .04], diesel ? IRON : ALU, .02);
  belts(q, z0 - .02, [[0, y + .02, .075], [-.09, y + .16, .04], [.02, y + .2, .055]]);
  fan(q, y + .12, z0 - .055, .15 * k);
  if (diesel) q.cyl('filter', 'y', [-w - .05, y + .1, z1 - .1], .045, .14, 9, YELLOW);
}
/** Two banks of n/2 cylinders. */
export function vee(q, n, { diesel = false, cover = diesel ? GREY : RED, k = 1 } = {}) {
  const m = n / 2, len = Math.min(.92, .12 * m + .14) * k, z0 = -len / 2, z1 = len / 2, y = F + .12;
  sump(q, .13 * k, z0, z1);
  q.hull('block', [z0, z1].flatMap((z) => [[-.13 * k, y, z], [.13 * k, y, z], [-.2 * k, y + .14 * k, z], [.2 * k, y + .14 * k, z], [-.07, y + .2 * k, z], [.07, y + .2 * k, z]]), diesel ? grain(0x3f5a4c, .3, .08) : IRON, METAL);
  q.both((b) => {
    const h = b.sub([.13 * k, y + .13 * k, 0], [0, 0, -.72]);
    h.box('head', [-.075 * k, 0, z0 + .01, .075 * k, .12 * k, z1 - .01], ALU, .01, METAL); h.box('cover', [-.06 * k, .12 * k, z0 + .02, .06 * k, .17 * k, z1 - .02], cover, .018);
    for (let i = 0; i < m; i++) h.box('rib', [-.05 * k, .17 * k, z0 + (len * (i + .5)) / m - .012, .05 * k, .182 * k, z0 + (len * (i + .5)) / m + .012], diesel ? STEEL : CHROME);
    manifold(b, .2 * k, y + .11, Array.from({ length: m }, (_, i) => z0 + (len * (i + .5)) / m), 1, .015);
  });
  q.box('plenum', [-.085, y + .24 * k, z0 + .06, .085, y + .33 * k, z1 - .06], diesel ? IRON : ALU, .025);
  if (!diesel) q.cyl('air-filter', 'y', [0, y + .37 * k, 0], .125 * k, .06, 14, CHROME, METAL); else for (const z of m > 3 ? [-.15, .15] : [0]) q.lathe('turbo', 'z', [0, y + .37 * k, z], [[-.07, .02], [-.05, .065], [.0, .07], [.03, .05], [.07, .05], [.07, 0]], 10, STEEL, METAL);
  belts(q, z0 - .02, [[0, y + .02, .08], [-.12, y + .17, .045], [.12, y + .17, .045], [0, y + .2, .05]]);
  fan(q, y + .11, z0 - .055, .15 * k);
}
/** An air-cooled cylinder with its cooling fins, along y. */
export const finned = (q, r, h, n = 5) => { q.cyl('barrel', 'y', [0, h / 2, 0], r * .72, h, 9, IRON, METAL); for (let i = 0; i < n; i++) q.cyl('fin', 'y', [0, (h * (i + .5)) / n, 0], r, h / n / 2.6, 9, ALU, METAL); q.cyl('head', 'y', [0, h + r * .2, 0], r * .92, r * .4, 9, IRON, METAL); q.cyl('plug', 'y', [0, h + r * .55, 0], r * .14, r * .4, 6, matte(0xe9e6da)); };
export function single(q, k = 1, { diesel = false } = {}) {
  q.cyl('case', 'x', [0, F + .13 * k, 0], .11 * k, .2 * k, 12, ALU, METAL); q.box('foot', [-.12 * k, F, -.1 * k, .12 * k, F + .035, .1 * k], RAIL);
  finned(q.sub([0, F + .2 * k, 0], [-.25, 0, 0]), .085 * k, .17 * k);
  q.cyl('flywheel', 'x', [.125 * k, F + .13 * k, 0], .1 * k, .05 * k, 12, BLACK); q.cyl('starter', 'x', [.155 * k, F + .13 * k, 0], .07 * k, .02, 8, diesel ? GREY : RED);
  q.box('carburettor', [-.045 * k, F + .27 * k, .05 * k, .045 * k, F + .35 * k, .15 * k], diesel ? BRASS : STEEL, .008);
  q.tube('exhaust', [[0, F + .3 * k, -.12 * k], [0, F + .28 * k, -.21 * k], [.03, F + .1 * k, -.22 * k], [.08, F + .06, .1 * k]], .02 * k, rusty(0x6a5a4c, .2));
}
export function vtwin(q, k = 1) {
  q.cyl('case', 'x', [0, F + .14 * k, 0], .13 * k, .2 * k, 14, ALU, METAL); q.cyl('clutch', 'x', [.11 * k, F + .13 * k, .06 * k], .085 * k, .04, 12, CHROME, METAL); q.box('gearbox', [-.08 * k, F + .04, .05 * k, .08 * k, F + .22 * k, .25 * k], ALU, .02, METAL);
  for (const a of [-.42, .42]) { const c = q.sub([0, F + .2 * k, Math.sin(a) * .06], [a, 0, 0]); finned(c, .075 * k, .19 * k, 6); }
  q.lathe('air-filter', 'x', [.1 * k, F + .37 * k, 0], [[-.03, 0], [-.03, .055 * k], [.02, .06 * k], [.03, .045 * k], [.03, 0]], 12, CHROME, METAL);
  for (const [z0, y] of [[-.13 * k, .1], [.12 * k, .06]]) q.tube('exhaust', [[-.03, F + .36 * k, z0], [-.1 * k, F + .3 * k, z0 - .05], [-.12 * k, F + y, z0 + .06], [-.12 * k, F + y, .36 * k]], .021 * k, CHROME, METAL);
}
/** An electric motor lying along `axis`: a finned drum, end bells, a terminal box. */
export function motor(q, r, len, { paint = grain(0x4a6f8f, .25, .06), y = F + r + .03, fins: n = 10, orange = true, axis = 'x' } = {}) {
  const m = axis === 'x' ? q : q.sub([0, 0, 0], [0, Math.PI / 2, 0]);
  m.lathe('drum', 'x', [0, y, 0], [[-len / 2, 0], [-len / 2, r * .7], [-len * .4, r * .92], [len * .4, r * .92], [len / 2, r * .7], [len / 2, 0]], 14, paint, METAL);
  for (let i = 0; i < n; i++) { const a = (i * TAU) / n, c = Math.cos(a), s = Math.sin(a); m.hull('fin', [-len * .36, len * .36].flatMap((x) => [[x, y + c * r * .9 - s * .008, s * r * .9 + c * .008], [x, y + c * r * .9 + s * .008, s * r * .9 - c * .008], [x, y + c * r * 1.04, s * r * 1.04]]), paint, METAL); }
  m.cyl('shaft', 'x', [len / 2 + .04, y, 0], r * .16, .1, 8, CHROME, METAL);
  m.box('terminals', [-len * .2, y + r * .9, -r * .35, len * .2, y + r * 1.22, r * .35], BLACK, .01);
  if (orange) for (const z of [-.12, .12]) m.tube('cable', [[-len * .1, y + r * 1.1, z * r * 3], [-len * .34, y + r * 1.1, z * r * 5], [-len * .5, y, r * 1.15 * Math.sign(z)], [-len * .5, F + .02, r * 1.2 * Math.sign(z)]], Math.max(.007, r * .07), matte(0xe0782a), { n: 5 });
  for (const s of [-1, 1]) m.box('cradle', [s * len * .3 - .025, F, -r * .85, s * len * .3 + .025, y - r * .5, r * .85], RAIL);
}
/** A gas turbine along z: intake cone, compressor case, burner, exhaust. */
export function turbine(q, r, len, { y = F + r + .06, paint = ALU } = {}) {
  const at = (t) => -len / 2 + len * t;
  q.lathe('case', 'z', [0, y, 0], [[at(0), r * .86], [at(.03), r], [at(.3), r * .92], [at(.36), r * .7], [at(.52), r * .68], [at(.58), r * .86], [at(.74), r * .84], [at(.82), r * .66], [at(1), r * .6]], 18, paint, METAL);
  q.lathe('duct', 'z', [0, y, 0], [[at(0), r * .86], [at(.06), r * .8], [at(.06), 0]], 18, BLACK, { inside: true });
  q.lathe('cone', 'z', [0, y, 0], [[at(-.02), 0], [at(.04), r * .2], [at(.06), r * .28]], 12, STEEL, { inside: false, ...METAL });
  for (let i = 0; i < 12; i++) { const a = (i * TAU) / 12, b = a + .3; q.decal('blade', [[Math.cos(a) * r * .25, y + Math.sin(a) * r * .25, at(.03)], [Math.cos(b) * r * .8, y + Math.sin(b) * r * .8, at(.055)], [Math.cos(b - .12) * r * .8, y + Math.sin(b - .12) * r * .8, at(.03)]], [0, 0, -1], CHROME, METAL); }
  q.lathe('nozzle', 'z', [0, y, 0], [[at(1), r * .6], [at(.9), r * .5], [at(.9), 0]].reverse(), 18, matte(0x2a2422), { inside: true });
  for (const t of [.3, .55, .76]) q.lathe('flange', 'z', [0, y, 0], [[at(t), r * .7], [at(t), r * .98], [at(t + .02), r * .98], [at(t + .02), r * .7]], 18, STEEL, METAL);
  for (let i = 0; i < 5; i++) { const a = -.4 + i * .95; q.tube('line', [[Math.cos(a) * r * .95, y + Math.sin(a) * r * .95, at(.2)], [Math.cos(a) * r * .86, y + Math.sin(a) * r * .86, at(.45)], [Math.cos(a) * r * .9, y + Math.sin(a) * r * .9, at(.66)]], r * .035, i % 2 ? BRASS : STEEL, { n: 4 }); }
  q.box('gearbox', [-r * .45, y - r * 1.1, at(.36), r * .45, y - r * .6, at(.56)], IRON, .02);
  for (const t of [.14, .66]) for (const s of [-1, 1]) q.tube('strut', [[s * r * .75, y - r * .55, at(t)], [s * r * .9, F, at(t)]], r * .06, RAIL);
}
/** A boiler with its funnel, a cylinder and a flywheel. */
export function steam(q, k, { makeshift = false } = {}) {
  const P = makeshift ? rusty(0x6d6a64) : grain(0x2f3b34, .3, .1), y = F + .34 * k, r = .24 * k;
  q.lathe('boiler', 'z', [-.06, y, 0], [[-.44 * k, 0], [-.44 * k, r], [.2 * k, r], [.2 * k, 0]], 16, P, METAL);
  for (const z of [-.4, -.15, .1]) q.lathe('band', 'z', [-.06, y, z * k], [[-.012, r], [-.012, r * 1.05], [.012, r * 1.05], [.012, r]], 16, makeshift ? IRON : BRASS, METAL);
  q.box('firebox', [-.06 - r * 1.02, F + .04, .18 * k, -.06 + r * 1.02, y + r * 1.05, .46 * k], P, .02); q.box('fire-door', [-.06 - r * .5, F + .16, .455 * k, -.06 + r * .5, y - .02, .48 * k], IRON, .01); q.decal('fire', [[-.06 - r * .35, F + .2, .482 * k], [-.06 + r * .35, F + .2, .482 * k], [-.06 + r * .35, F + .25, .482 * k], [-.06 - r * .35, F + .25, .482 * k]], [0, 0, 1], matte(0xf08a2c), GLOW);
  q.lathe('funnel', 'y', [-.06, y + r * .9, -.32 * k], [[0, .06 * k], [.34 * k, .055 * k], [.38 * k, .085 * k], [.46 * k, .075 * k], [.46 * k, 0]], 12, IRON, METAL);
  q.lathe('dome', 'y', [-.06, y + r * .9, -.02], [[0, .085 * k], [.07 * k, .085 * k], [.13 * k, .05 * k], [.14 * k, 0]], 12, makeshift ? IRON : BRASS, METAL);
  const x = -.06 + r * 1.3;
  q.cyl('cylinder', 'z', [x, y - .06, -.27 * k], .075 * k, .2 * k, 12, makeshift ? IRON : BRASS, METAL); q.tube('steam-pipe', [[x, y, -.27 * k], [x, y + .16 * k, -.2 * k], [-.02, y + r * 1.1, -.02]], .014 * k, BRASS, { n: 5 });
  q.tube('rod', [[x, y - .06, -.17 * k], [x + .03, y - .1, .16 * k]], .013 * k, CHROME, METAL);
  q.lathe('flywheel', 'x', [x + .05, y - .06, .16 * k], [[-.02, .15 * k], [-.02, .2 * k], [.02, .2 * k], [.02, .15 * k], [-.02, .15 * k]], 18, IRON, METAL); for (let i = 0; i < 3; i++) { const a = (i * Math.PI) / 3; q.tube('spoke', [[x + .05, y - .06 + Math.cos(a) * .16 * k, .16 * k + Math.sin(a) * .16 * k], [x + .05, y - .06 - Math.cos(a) * .16 * k, .16 * k - Math.sin(a) * .16 * k]], .012 * k, IRON, { n: 4, caps: false }); }
  q.cyl('gauge', 'z', [.02, y + r * 1.15, .47 * k], .04, .02, 10, matte(0xe9e6da));
  for (const s of [-1, 1]) q.box('foot', [-.06 + s * r * .8 - .03, F, -.36 * k, -.06 + s * r * .8 + .03, y - r * .5, .1 * k], IRON);
}

function engines(shelf) {
  // A broken engine is the same engine in its own oil, smoked black: one look for all of them.
  const all = [], e = (ids, draw) => { all.push(...ids.split(' ')); shelf('engine', 'tile')('engine', ids, draw, ANY); };
  e('engine_1cyl', (q) => single(q, .95)); e('engine_1cyl_small', (q) => single(q, .7)); e('engine_1cyl_med', (q) => single(q, 1.1)); e('engine_1cyl_large', (q) => single(q, 1.3));
  e('engine_1cyl_diesel_large diesel_engine_inline1', (q) => single(q, 1.35, { diesel: true }));
  e('engine_vtwin', (q) => vtwin(q));
  e('engine_inline4', (q) => inline(q, 4)); e('diesel_engine_inline4', (q) => inline(q, 4, { diesel: true, k: 1.08 }));
  e('diesel_engine_i6', (q) => inline(q, 6, { diesel: true, k: 1.2, len: .84 }));
  e('diesel_engine_multifuel_i6', (q) => { inline(q, 6, { diesel: true, k: 1.15, len: .84, cover: grain(0x4d5340) }); q.box('data-plate', [.153, F + .2, -.1, .158, F + .26, .1], BRASS); });
  e('engine_v6', (q) => vee(q, 6, { cover: matte(0x3a5f8a) })); e('diesel_engine_v6', (q) => vee(q, 6, { diesel: true }));
  e('engine_v8', (q) => vee(q, 8, { k: 1.08 })); e('diesel_engine_v8', (q) => vee(q, 8, { diesel: true, k: 1.12 }));
  e('engine_v12', (q) => vee(q, 12, { k: 1.06, cover: matte(0xd2a02e) })); e('diesel_engine_v12', (q) => vee(q, 12, { diesel: true, k: 1.18 }));
  e('engine_aero_light', (q) => {
    q.box('case', [-.1, F + .14, -.24, .1, F + .36, .26], ALU, .03, METAL);
    for (const s of [-1, 1]) for (const z of [-.12, .12]) finned(q.sub([s * .1, F + .25, z], [0, 0, s * -Math.PI / 2]), .095, .19, 6);
    q.lathe('spinner', 'z', [0, F + .27, -.24], [[-.16, 0], [-.1, .055], [0, .07]], 12, CHROME, METAL); for (const s of [-1, 1]) q.tube('exhaust', [[s * .3, F + .2, -.12], [s * .28, F + .07, 0], [s * .1, F + .05, .3]], .022, rusty(0x6a5a4c, .2));
    for (const [x, z] of [[-.12, -.2], [.12, -.2], [-.12, .22], [.12, .22]]) q.box('foot', [x - .02, F, z - .02, x + .02, F + .16, z + .02], RAIL);
  });
  e('engine_electric_tiny', (q) => motor(q, .07, .14, { fins: 8, orange: false, paint: ALU })); e('engine_electric_small', (q) => motor(q, .1, .22));
  e('engine_electric', (q) => motor(q, .14, .34)); e('engine_electric_large', (q) => motor(q, .19, .46, { fins: 14 }));
  e('engine_electric_enhanced', (q) => { motor(q, .18, .36, { fins: 14, paint: grain(0x9da2a6, .25, .06) }); q.box('inverter', [-.2, F + .43, -.16, .12, F + .54, .16], matte(0xb3261e), .02); });
  e('engine_electric_super', (q) => { motor(q, .23, .52, { fins: 18, paint: grain(0x33373d) }); q.box('inverter', [-.24, F + .5, -.2, .18, F + .6, .2], matte(0xd2a02e), .02); });
  e('engine_electric_train', (q) => { motor(q, .34, .86, { fins: 20, paint: grain(0x55695c, .3, .08) }); q.box('blower', [-.22, F + .7, -.24, .22, F + .95, .24], grain(0x55695c, .3, .08), .03); q.decal('louvre', [[-.18, F + .74, .242], [.18, F + .74, .242], [.18, F + .91, .242], [-.18, F + .91, .242]], [0, 0, 1], fins); });
  e('engine_turbine_small', (q) => turbine(q, .2, .78)); e('engine_turbine_medium', (q) => turbine(q, .26, .96)); e('engine_turbine_large', (q) => turbine(q, .36, 1.0, { paint: grain(0x7f868c, .3, .08) }));
  e('engine_steam_makeshift', (q) => steam(q, .85, { makeshift: true })); e('engine_steam_small', (q) => steam(q, .95)); e('engine_steam_medium', (q) => steam(q, 1.12));
  e('xedra_genset', (q) => {
    q.box('case', [-.24, F + .04, -.3, .24, F + .4, .3], BLACK, .03); q.box('panel', [-.18, F + .4, -.22, .18, F + .43, .02], ALU, .01, METAL); q.decal('grille', [[.242, F + .1, -.2], [.242, F + .1, .2], [.242, F + .3, .2], [.242, F + .3, -.2]], [1, 0, 0], fins);
    q.tube('pipe', [[-.12, F + .4, .14], [-.12, F + .5, .16], [.1, F + .5, .16], [.1, F + .4, .14]], .025, BRASS); q.box('led', [-.14, F + .43, -.18, -.1, F + .44, -.14], matte(0x58d070), 0, GLOW); q.box('label', [-.1, F + .16, -.304, .12, F + .28, -.298], matte(0xe9e6da));
  });
  shelf('engine', 'tile')('spill', all, (q) => {
    q.extrude('oil', 'y', round(11, .42, .34).map(([x, z], i) => [x * (i % 2 ? 1 : .78), z * (i % 3 ? 1 : .8)]), F + .002, F + .007, BLACK); q.extrude('oil', 'y', round(7, .1).map(([x, z]) => [x + .36, z - .34]), F + .002, F + .006, BLACK);
    q.tube('hose', [[.2, F + .2, -.36], [.3, F + .1, -.42], [.34, F + .02, -.3], [.42, F + .02, -.12]], .016, RUBBER); q.sub([-.32, F + .02, .3], [0, .7, .1]).box('cover', [-.1, 0, -.06, .1, .03, .06], rusty(0x55524c), .008); q.sub([.3, F + .012, .34], [0, .4, 0]).cyl('bolt', 'x', [0, 0, 0], .012, .08, 6, STEEL);
  }, { states: ['broken'], bend: 0 });
  // Muscle.
  shelf('engine', 'tile')('pedals', 'foot_pedals', (q) => { q.box('post', [-.03, F, -.3, .03, F + .18, -.24], STEEL, 0, METAL); crank(q, [0, F + .2, -.27]); }, ANY);
  shelf('engine', 'tile')('rims', 'hand_rims', (q) => { for (const s of [-1, 1]) q.tube('rim', round(18, .25, .25, [.1, .3]).map(([z, y]) => [s * .36, y, z]), .011, CHROME, { closed: true, n: 5, ...METAL }); }, ANY);
  shelf('engine', 'tile')('oars', 'hand_paddles', (q) => { for (const s of [-1, 1]) oar(q, [s * .2, F + .3, .2], [s * 1.05, F + .16, -.35]); }, ANY);
  shelf('engine', 'tile')('sail', 'sail', (q) => {
    q.tube('mast', [[0, F, 0], [0, 4.2, 0]], [.05, .03], wood(0x8a6238), { n: 8 }); q.tube('boom', [[0, 1.5, .02], [0, 1.45, 1.5]], .028, wood(0x8a6238));
    const row = (t) => [0, .25, .5, .75, 1].map((u) => { const l = 1.45 * (1 - t) * u; return V(Math.sin(u * Math.PI) * .22 * (1 - t * .5), 1.52 + t * 2.5, .05 + l); });
    q.skin('sail', [0, .2, .4, .6, .8, .98].map(row), V(1, 0, 0), cloth(0xd9d3bf), { inner: cloth(0xd9d3bf), thick: .008 });
  });
  shelf('engine', 'tile')('reins', 'reins_tackle', (q) => { const L = grain(0x5b3a24, .3, .1); for (const s of [-1, 1]) q.tube('rein', [[s * .05, F + .55, -.2], [s * .16, F + .42, -.42], [s * .2, F + .5, -.7]], .011, L, { n: 4 }); q.tube('loop', [[-.05, F + .55, -.2], [0, F + .53, -.14], [.05, F + .55, -.2]], .011, L, { n: 4 }); q.box('hook', [-.07, F + .5, -.24, .07, F + .54, -.19], IRON, .008); }, ANY);
}
/** Bicycle cranks and pedals round a point. */
export function crank(q, c, { r = .15, w = .1, ring = .085, a = .5, chain = true } = {}) {
  const [x, y, z] = c;
  if (chain) q.lathe('chainring', 'x', [x + w * .45, y, z], [[-.004, ring * .7], [-.004, ring], [.004, ring], [.004, ring * .7], [-.004, ring * .7]], 16, STEEL, METAL);
  for (let i = 0; i < 5 && chain; i++) { const b = (i * TAU) / 5; q.tube('web', [[x + w * .45, y, z], [x + w * .45, y + Math.cos(b) * ring * .75, z + Math.sin(b) * ring * .75]], .007, STEEL, { n: 3 }); }
  q.cyl('spindle', 'x', [x, y, z], .018, w * 1.3, 8, CHROME, METAL);
  for (const s of [-1, 1]) { const d = a + (s > 0 ? 0 : Math.PI), py = y + Math.sin(d) * r, pz = z - Math.cos(d) * r; q.tube('crank', [[x + s * w * .62, y, z], [x + s * w * .68, py, pz]], .011, STEEL, { n: 4, ...METAL }); q.box('pedal', [x + s * w * .7, py - .012, pz - .04, x + s * (w * .7 + .09), py + .012, pz + .04], RUBBER, .004); }
}
/** An oar from its grip to its blade. */
export function oar(q, a, b, paint = wood(0xb08a58), { blade = .42, w = .075 } = {}) {
  const A = V(...a), B = V(...b), d = B.clone().sub(A).normalize(), C = B.clone().addScaledVector(d, -blade), side = V(0, 1, 0).addScaledVector(d, -d.y).normalize();
  q.tube('loom', [A, C], .019, paint, { n: 6 });
  const n = d.clone().cross(side).multiplyScalar(.008), e = (t, k) => [1, -1].flatMap((s) => [1, -1].map((u) => C.clone().addScaledVector(d, t).addScaledVector(side, s * k).addScaledVector(n, u)));
  q.hull('blade', [...e(0, .016), ...e(blade * .45, w), ...e(blade, w * .9)], paint);
}

function electrics(shelf) {
  const alt = (ids, k) => shelf('alternator', 'tile')('alternator', ids, (q) => {
    const c = [.38, F + .17, -.3]; q.cyl('body', 'z', c, .068 * k, .12 * k, 12, ALU, METAL); for (const d of [-.045, .045]) q.cyl('vents', 'z', [c[0], c[1], c[2] + d * k], .071 * k, .012, 12, BLACK);
    q.cyl('pulley', 'z', [c[0], c[1], c[2] - .085 * k], .04 * k, .03, 10, STEEL, METAL); q.box('bracket', [c[0] - .03, F, c[2] - .03, c[0] + .03, c[1] - .05 * k, c[2] + .03], RAIL);
  }, ANY);
  alt('alternator_bicycle', .55); alt('alternator_motorbike', .8); alt('alternator_car', 1); alt('alternator_truck', 1.35);
  const battery = shelf('battery', 'tile');
  /** A case on the left sill: x from the edge, z from its front. */
  const cell = (ids, name, [w, h, d], paint, more) => battery(name, ids, (q) => {
    const x = -.49, z = .06 - d * .15; q.box('case', [x, F + .005, z, x + w, F + h, z + d], paint, .012);
    for (const [k, c] of [[.2, matte(0xb3261e)], [.8, matte(0x2a2c30)]]) q.box('terminal', [x + w * .5 - .015, F + h, z + d * k - .015, x + w * .5 + .015, F + h + .025, z + d * k + .015], c);
    more?.(q, x, z, w, h, d);
  }, { bend: .015 });
  const label = (hex) => (q, x, z, w, h, d) => { q.box('label', [x + w, F + h * .3, z + d * .15, x + w + .003, F + h * .75, z + d * .85], matte(hex)); q.box('strap', [x - .004, F + h * .85, z + d * .45, x + w + .005, F + h + .008, z + d * .55], RAIL); };
  cell('battery_car', 'car', [.17, .2, .25], matte(0x222428), label(0xd2a02e)); cell('battery_motorbike', 'motorbike', [.1, .15, .16], matte(0x222428), label(0x4a86b8)); cell('battery_motorbike_small', 'motorbike-small', [.08, .11, .12], matte(0x222428), label(0xb3261e));
  const pack = (hex) => (q, x, z, w, h, d) => { const n = Math.max(2, Math.round(d / .12)); for (let i = 0; i < n; i++) q.box('rib', [x + w, F + .03, z + (d * (i + .3)) / n, x + w + .012, F + h - .03, z + (d * (i + .7)) / n], STEEL); q.box('band', [x - .003, F + h - .05, z - .003, x + w + .003, F + h - .03, z + d + .003], matte(hex)); q.box('led', [x + w * .5 - .01, F + h, z + d * .5 - .02, x + w * .5 + .01, F + h + .008, z + d * .5 + .02], matte(0x58d070), 0, GLOW); };
  cell('small_storage_battery', 'small', [.15, .16, .24], GREY, pack(0x4a86b8)); cell('medium_storage_battery', 'medium', [.18, .24, .38], GREY, pack(0x4a86b8)); cell('storage_battery storage_battery_removable', 'storage', [.2, .32, .5], GREY, pack(0xd98a2b)); cell('large_storage_battery large_storage_battery_removable', 'large', [.3, .52, .54], GREY, pack(0xb3261e));
  cell('car_light_minus_battery_cell car_light_battery_cell car_medium_battery_cell', 'tool', [.07, .06, .1], matte(0xd2a02e)); cell('car_heavy_battery_cell car_heavy_plus_battery_cell', 'tool-heavy', [.1, .1, .16], matte(0xd2a02e));
  battery('mount', 'storage_battery_mount', (q) => { q.box('tray', [-.5, F, -.04, -.27, F + .02, .5], RAIL); for (const z of [-.04, .48]) q.box('end', [-.5, F, z, -.27, F + .12, z + .02], YELLOW); q.box('plug', [-.27, F + .02, .2, -.24, F + .1, .28], matte(0xd98a2b)); }, ANY);
  battery('mount-small', 'handheld_battery_mount', (q) => { q.box('dock', [-.5, F, .02, -.38, F + .03, .22], RAIL, .006); q.box('clip', [-.5, F, .2, -.38, F + .09, .22], YELLOW); }, ANY);
  battery('station', 'ap_power_station_portable', (q) => { q.box('case', [-.2, F, -.14, .2, F + .26, .14], GREY, .02); q.box('face', [-.17, F + .05, -.146, .17, F + .21, -.14], BLACK); q.tube('handle', [[-.17, F + .25, 0], [-.17, F + .32, 0], [.17, F + .32, 0], [.17, F + .25, 0]], .014, TRIM); q.box('display', [-.05, F + .14, -.15, .05, F + .19, -.146], matte(0x4fb8c8), 0, GLOW); });
  shelf('battery', 'tile')('asrg', 'compact_ASRG_containment', (q) => { q.lathe('cask', 'y', [0, F, 0], [[0, .26], [.03, .28], [.5, .28], [.56, .22], [.56, 0]], 12, grain(0x8a8f94, .3, .07), METAL); for (let i = 0; i < 8; i++) { const a = (i * TAU) / 8; q.sub([0, 0, 0], [0, a, 0]).box('fin', [.26, F + .05, -.012, .4, F + .48, .012], STEEL, 0, METAL); } q.cyl('trefoil', 'y', [0, F + .565, 0], .11, .01, 12, matte(0xe8c22c)); for (let i = 0; i < 3; i++) { const a = (i * TAU) / 3; q.decal('ray', [[Math.cos(a - .5) * .03, F + .572, Math.sin(a - .5) * .03], [Math.cos(a - .5) * .1, F + .572, Math.sin(a - .5) * .1], [Math.cos(a + .5) * .1, F + .572, Math.sin(a + .5) * .1], [Math.cos(a + .5) * .03, F + .572, Math.sin(a + .5) * .03]], [0, 1, 0], BLACK); } });
}

/** A standing drum with rolling hoops. */
export function drum(q, c, r, h, paint, { axis = 'y', hoops = [.33, .67], cap = true, n = 16 } = {}) {
  const prof = [[0, 0], [0, r]]; for (const t of hoops) prof.push([h * t - .025, r], [h * t, r * 1.035], [h * t + .025, r]); prof.push([h, r], [h, r * .93], [h - .012, r * .92], [h - .012, 0]);
  q.lathe('drum', axis, c, prof, n, paint);
  if (cap) { const o = axis === 'y' ? [[c[0] + r * .6, c[1] + h, c[2]], [c[0] - r * .6, c[1] + h, c[2]]] : axis === 'x' ? [[c[0] + h, c[1] + r * .6, c[2]]] : [[c[0], c[1] + r * .6, c[2] + h]]; for (const b of o) q.cyl('bung', axis, b, r * .11, .02, 8, STEEL, METAL); }
}
/** A propane bottle: domed ends, a collar and a valve. */
export const bottle = (q, c, r, h, paint) => { q.lathe('bottle', 'y', c, [[.02, 0], [.02, r * .75], [.06, r], [h - r * .7, r], [h - r * .25, r * .72], [h, r * .2], [h, 0]], 14, paint); q.lathe('foot', 'y', c, [[0, r * .85], [.05, r * .85]], 14, STEEL, METAL); q.lathe('collar', 'y', [c[0], c[1] + h - r * .3, c[2]], [[0, r * .55], [r * .75, r * .55]], 12, paint, { span: [.6, 5.2] }); q.lathe('collar-in', 'y', [c[0], c[1] + h - r * .3, c[2]], [[0, r * .54], [r * .75, r * .54]], 12, paint, { span: [.6, 5.2], inside: true }); q.cyl('valve', 'y', [c[0], c[1] + h + .02, c[2]], .018, .06, 7, BRASS, METAL); };

function tanks(shelf) {
  const t = (name, ids, draw, place = 'tile') => shelf('tank', place)(name, ids, draw, { bend: .025 });
  const can = (paint, [w, h, d], z) => (q) => {
    const x = .49; q.extrude('can', 'z', [[x - w, F], [x, F], [x, F + h * .9], [x - w * .35, F + h], [x - w, F + h]], z, z + d, paint); q.box('press', [x - w - .004, F + h * .2, z + d * .15, x - w + .004, F + h * .75, z + d * .85], RAIL);
    for (const k of [.25, .5, .75]) q.box('grip', [x - w * .85, F + h, z + d * k - .008, x - w * .4, F + h + .035, z + d * k + .008], paint); q.cyl('spout', 'y', [x - w * .18, F + h * .97, z + d * .5], .025, .05, 8, BLACK);
  };
  t('little', 'tank_little', can(GREY, [.1, .16, .12], .26)); t('small', 'tank_small', can(grain(0xa8332a, .25, .06), [.16, .34, .24], .18)); t('medium', 'tank_medium', can(grain(0x4d5340, .3, .08), [.19, .46, .34], .1));
  t('flat', 'tank', (q) => { q.hull('tank', [[-.33, .1, -.3], [.33, .1, -.3], [-.33, .1, .3], [.33, .1, .3], [-.36, .13, -.34], [.36, .13, -.34], [-.36, .13, .34], [.36, .13, .34], [-.36, .21, -.34], [.36, .21, -.34], [-.36, .21, .34], [.36, .21, .34]], STEEL, METAL); for (const x of [-.17, .17]) q.box('strap', [x - .025, .092, -.35, x + .025, .22, .35], RAIL); q.tube('filler', [[.3, .19, .3], [.42, F + .06, .4], [.45, F + .3, .44]], .025, BLACK); q.cyl('cap', 'y', [.45, F + .32, .445], .036, .03, 10, STEEL, METAL); });
  const cooled = (r, h, hex) => (q) => { drum(q, [0, F + .1, 0], r, h, grain(0xd4d8da, .2, .04), { hoops: [.5] }); q.box('unit', [-r * .7, F, -r * .7, r * .7, F + .12, r * .7], GREY, .01); q.box('control', [-.08, F + .1 + h * .55, -r - .05, .08, F + .1 + h * .75, -r * .9], BLACK, .006); q.box('band', [-.05, F + .1 + h * .6, -r - .054, .05, F + .1 + h * .7, -r - .048], matte(hex), 0, GLOW); q.cyl('tap', 'z', [0, F + .22, -r - .02], .018, .08, 7, BRASS, METAL); };
  t('cooled', 'fridgetank', cooled(.22, .55, 0x4fb8e8)); t('cooled-large', 'fridgetank_large', cooled(.26, .72, 0x4fb8e8)); t('heated', 'heattank', cooled(.22, .55, 0xf0703a));
  const steelDrum = grain(0x2f5f86, .3, .07), aluDrum = grain(0xb9bec2, .25, .05);
  t('drum', 'tank_55gal_drum', (q) => drum(q, [0, F, 0], .29, .88, steelDrum)); t('drum-alu', 'tank_55gal_drum_aluminum', (q) => drum(q, [0, F, 0], .29, .88, aluDrum));
  t('drum-small', 'tank_30gal_drum', (q) => drum(q, [0, F, 0], .235, .74, steelDrum)); t('drum-small-alu', 'tank_30gal_drum_aluminum', (q) => drum(q, [0, F, 0], .235, .74, aluDrum));
  const cask = (q, c, r, h) => { const W = wood(0x8a6238); q.lathe('staves', 'y', c, [[.03, 0], [.03, r * .8], [0, r * .8], [h * .25, r * .95], [h * .5, r], [h * .75, r * .95], [h, r * .8], [h - .03, r * .8], [h - .03, 0]].slice(2), 16, W); q.cyl('bottom', 'y', [c[0], c[1] + .03, c[2]], r * .78, .02, 16, W); for (const y of [.08, .27, .73, .92]) q.lathe('hoop', 'y', [c[0], c[1] + h * y, c[2]], [[-.02, r * (.83 + .19 * Math.sin(y * Math.PI) - .005)], [.02, r * (.83 + .19 * Math.sin((y + .02) * Math.PI) - .005)]], 16, IRON, METAL); };
  t('cask', 'tank_barrel', (q) => cask(q, [0, F, 0], .32, .9));
  const cradled = (r, h, paint) => (q) => { drum(q, [-h / 2, F + r + .05, 0], r, h, paint, { axis: 'x' }); for (const s of [-1, 1]) { q.hull('cradle', [[s * h * .3 - .03, F, -r * .9], [s * h * .3 + .03, F, -r * .9], [s * h * .3 - .03, F, r * .9], [s * h * .3 + .03, F, r * .9], [s * h * .3 - .03, F + r * .5, -r * .95], [s * h * .3 + .03, F + r * .5, -r * .95], [s * h * .3 - .03, F + r * .5, r * .95], [s * h * .3 + .03, F + r * .5, r * .95]], RAIL); q.lathe('strap', 'x', [s * h * .3, F + r + .05, 0], [[-.02, r * 1.04], [.02, r * 1.04]], 16, STEEL, METAL); } };
  t('outside', 'external_tank', cradled(.29, .88, steelDrum)); t('outside-alu', 'external_tank_aluminum', cradled(.29, .88, aluDrum)); t('outside-small', 'external_tank_small', cradled(.235, .74, steelDrum)); t('outside-small-alu', 'external_tank_small_aluminum', cradled(.235, .74, aluDrum));
  const roof = (draw) => (q) => draw(q.sub([0, -F, 0]));
  t('roof', 'afs_roof_external_tank', roof(cradled(.29, .88, steelDrum)), 'roof'); t('roof-alu', 'afs_roof_external_tank_aluminum', roof(cradled(.29, .88, aluDrum)), 'roof'); t('roof-small', 'afs_small_roof_external_tank', roof(cradled(.235, .74, steelDrum)), 'roof'); t('roof-small-alu', 'afs_small_roof_external_tank_aluminum', roof(cradled(.235, .74, aluDrum)), 'roof');
  const white = grain(0xe3e2da, .2, .04);
  t('gas-small', 'small_pressure_tank', (q) => bottle(q, [.34, F, .26], .1, .32, white)); t('gas-medium', 'medium_pressure_tank', (q) => bottle(q, [0, F, 0], .17, .56, white)); t('gas-large', 'large_pressure_tank', (q) => bottle(q, [0, F, 0], .21, .98, white));
  t('gas-xl', 'xl_pressure_tank', (q) => { q.lathe('tank', 'x', [0, F + .4, 0], [[-.49, 0], [-.46, .2], [-.36, .32], [.36, .32], [.46, .2], [.49, 0]], 18, white); for (const s of [-1, 1]) q.box('saddle', [s * .28 - .04, F, -.24, s * .28 + .04, F + .18, .24], RAIL); q.lathe('dome', 'y', [0, F + .7, 0], [[0, .09], [.07, .09], [.1, .06], [.1, 0]], 12, matte(0xb3261e)); });
  t('bunker', 'fuel_bunker', (q) => {
    const W = grain(0x3f4246, .35, .12); for (const [a, b] of [[[-.4, F, -.4], [.4, F + .55, -.37]], [[-.4, F, .37], [.4, F + .4, .4]], [[-.4, F, -.4], [-.37, F + .5, .4]], [[.37, F, -.4], [.4, F + .5, .4]]]) q.box('side', [...a, ...b], W);
    const r = (i, j) => Math.abs(Math.sin(i * 12.9 + j * 7.7)); q.hull('coal', round(9, .36).flatMap(([x, z]) => [[x, F + .05, z], [x * .9, F + .32, z * .9], [x * .4, F + .43, z * .4]]), grain(0x1d1e20, .5, .3));
    for (let i = 0; i < 9; i++) { const x = -.28 + r(i, 1) * .56, z = -.28 + r(i, 2) * .56, k = .05 + r(i, 3) * .04; q.sub([x, F + .37 + r(i, 4) * .06, z], [i, i * 2, 0]).box('lump', [-k, -k * .7, -k, k, k * .7, k], grain(0x26272a, .5, .3), k * .35); }
  });
  shelf('muffler', 'ground')('muffler', 'muffler', (q) => { q.lathe('can', 'z', [.3, .16, .12], [[-.24, .03], [-.22, .075], [.16, .075], [.18, .03]], 12, STEEL, METAL); q.tube('pipe', [[.3, .16, -.5], [.3, .16, -.1]], .028, rusty(0x6a5a4c, .2)); q.tube('tail', [[.3, .16, .28], [.3, .16, .4], [.32, .14, .54]], .03, CHROME, METAL); }, ANY);
}

export function powerParts(shelf) { engines(shelf); electrics(shelf); tanks(shelf); }
