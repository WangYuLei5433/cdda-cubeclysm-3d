// Parts library, appliances: what stands on the floor of a building, plugged into its grid (CDDA
// keeps each as a vehicle of one part, `ap_…`). Drawn from the ground (y = 0), front −Z.
//
//   furnished()  is the model of the same furniture (furniture-*.js), drawn into the look;
//   moved()      is another part of this library, set on the ground or on a stand;
//   the rest is drawn here.
import { Vector3 } from 'three';
import { FURNITURE_REDRAW as FURNITURE } from './furniture-redraw.js';
import { fill } from './paint.js';
import { cabinParts } from './parts-cabin.js';
import { cargoParts } from './parts-cargo.js';
import { GLOW, METAL, TAU, grain, matte, mesh, rusty, wood } from './parts-kit.js';
import { powerParts } from './parts-power.js';
import { layers } from './props.js';
import { roofParts } from './parts-roof.js';
import { toolParts } from './parts-tools.js';
import { AMBER, ANY, CHROME, FLOOR as F, LAMP, RAIL, RED, RUBBER, STEEL, TRIM } from './vehicle-core.js';

const BLACK = matte(0x1c1d20), DARK = grain(0x383c40, .3, .1), GREY = grain(0x7d8388, .3, .08), GALV = grain(0xa2a9ac, .35, .1), WHITE = grain(0xe3e2da, .15, .03), COPPER = grain(0xb0683c, .3, .1), OLIVE = grain(0x515a38, .3, .08), ORANGE = grain(0xd4672a, .2, .05), GREEN = grain(0x3f6b52, .25, .07), YELLOW = grain(0xd2a22e, .2, .06), BLUE = grain(0x3c638f, .2, .06), HOT = matte(0xff9a3a), LED = matte(0x6fe07a);
const slats = layers(matte(0x24262a), (ctx, x, y, w, h) => { for (let j = 0; j < h; j += 2) fill(ctx, x, y + j, w, 1, 0x4a4d52); });
const camo = layers(OLIVE, (ctx, x, y, w, h) => { for (let i = 0; i < Math.max(2, (w * h) / 90); i++) { const u = (i * 37 + 11) % 83 / 83, v = (i * 53 + 7) % 71 / 71, s = 4 + (i * 7) % 6, k = i % 3 ? (i % 3 === 1 ? 0x2f3426 : 0x7a6a48) : 0x5d4a33; for (let j = 0; j < 4; j++) { const X = Math.floor(u * w) + ((j * 5 + i) % 3) - 1, Y = Math.floor(v * h) + j; if (X >= 0 && Y < h) fill(ctx, x + X, y + Y, Math.min(s - (j === 0 || j === 3 ? 2 : 0), w - X), 1, k); } } });

/** Appliance → the furniture it is, once it is plugged in. */
const AS_FURNITURE = {
  ap_apartment_fridge: 'f_fridge', ap_minifridge: 'f_minifridge', ap_big_portable_fridge: 'f_heavy_duty_fridge', ap_heavy_duty_fridge: 'f_heavy_duty_fridge', ap_glass_fridge: 'f_glass_fridge', ap_glass_fridge_double: 'f_glass_fridge_double', ap_display_fridge: 'f_display_fridge',
  ap_minifreezer: 'f_minifreezer', ap_chest_minifreezer: 'f_chest_minifreezer', ap_chest_freezer: 'f_freezer', ap_heavy_duty_freezer: 'f_heavy_duty_freezer', ap_big_portable_freezer: 'f_heavy_duty_freezer', ap_glass_freezer: 'f_glass_freezer', ap_display_freezer: 'f_display_freezer',
  ap_oven: 'f_oven', ap_deep_fryer: 'f_deep_fryer', ap_dishwasher: 'f_dishwasher', ap_washing_machine: 'f_washer', ap_autoclave: 'f_autoclave', ap_water_purifier: 'f_water_purifier', ap_oxygen_concentrator: 'f_oxygen_concentrator', ap_arcade_machine: 'f_arcade_machine',
  ap_arc_furnace: 'f_arcfurnace_empty', f_steel_kiln: 'f_steel_kiln', ap_power_hammer: 'f_power_hammer', ap_hydraulic_press: 'f_hydraulic_press', ap_oil_press_industrial: 'f_oil_press_industrial', ap_catalytic_cracking_reactor: 'f_catalytic_cracking_reactor', ap_nl_safehouse_boiler: 'f_nl_safehouse_boiler', ap_compact_ASRG_containment: 'f_compact_ASRG_containment',
  ap_drill_press: 'f_drill_press', ap_tablesaw: 'f_tablesaw', ap_mitresaw: 'f_mitresaw', ap_bandsaw: 'f_bandsaw', ap_router: 'f_router', ap_planer: 'f_planer', ap_jointer: 'f_jointer', ap_lathe: 'f_heavy_lathe', ap_mill: 'f_mill_vertical', ap_air_compressor: 'f_air_compressor', ap_hd_compressor_unit: 'f_hd_compressor_unit',
  ap_standing_lamp: 'f_floor_lamp', ap_exodii_lamp: 'f_exodii_lamp', ap_nl_exodii_lamp: 'f_nl_exodii_lamp',
};
/** Light enough to be drawn a second time, broken. */
const TWICE = new Set(['f_fridge', 'f_minifridge', 'f_heavy_duty_fridge', 'f_minifreezer', 'f_chest_minifreezer', 'f_freezer', 'f_heavy_duty_freezer', 'f_oven', 'f_dishwasher', 'f_steel_kiln', 'f_floor_lamp']);

/** The furniture `id` drawn into a look: its solids in the look's node, its pictures a little coarser. */
function furnish(q, node, id) {
  const recipe = FURNITURE.find((r) => r.id === id), { p } = q;
  if (!recipe) throw new Error(`no furniture ${id}`);
  const from = p.blocks.length, child = (name, o = {}) => p.group(name, { parent: node, ...o });
  recipe.build({ id, ppm: 44, root: node, blocks: p.blocks, r: p.r, group: child, box: (name, b, paint, o = {}) => p.box(name, b, paint, { parent: node, ppm: 44, ...o }) });
  if (q.broken) for (const b of p.blocks.slice(from)) {
    if (b.faces && !b.glass) for (const f of b.faces) f.p = f.p.map((v) => v.clone().add(dent(v)));
    b.paint = battered(b.paint); b.glow = false;
  }
}
/** Broken furniture keeps its pictures: dented a little, dirtied and scratched. */
const dent = (v) => new Vector3(Math.sin(v.y * 5.3 + v.z * 6.7) * .02, -Math.abs(Math.sin(v.x * 5.7 + v.z * 4.4)) * .015 * Math.min(1, v.y * 2), Math.sin(v.x * 6.3 - v.y * 4.9) * .02);
const battered = (paint) => layers(paint, (ctx, x, y, w, h) => {
  ctx.fillStyle = 'rgba(38,28,20,.3)'; ctx.fillRect(x, y, w, h);
  for (let i = 0; i < (w * h) / 160; i++) { const u = (i * 61) % 97 / 97, v = (i * 43) % 89 / 89; fill(ctx, x + Math.floor(u * w), y + Math.floor(v * h), 1 + (i % 4), 1, i % 3 ? 0x5d4636 : 0x3a3430); }
});

/** The looks of the other shelves, by part: { draw, place, o }. */
function borrowed() {
  const found = {};
  const shelf = (slot, place) => (name, parts, draw, o) => { for (const id of typeof parts === 'string' ? parts.split(' ') : parts) found[id] ??= { draw, place, o }; };
  for (const draw of [cabinParts, powerParts, cargoParts, roofParts, toolParts]) draw(shelf);
  return found;
}

const rods = (q, name, list, r, paint, o = {}) => { for (const pts of list) q.tube(name, pts, r, paint, { n: 6, ...o }); };
/** A frame of square bars along a box's edges. */
function crate(q, [x0, y0, z0, x1, y1, z1], t, paint) {
  for (const x of [x0, x1]) for (const z of [z0, z1]) q.box('post', [x - t, y0, z - t, x + t, y1, z + t], paint);
  for (const y of [y0 + t, y1 - t]) { for (const z of [z0, z1]) q.box('rail', [x0 + t, y - t, z - t, x1 - t, y + t, z + t], paint); for (const x of [x0, x1]) q.box('rail', [x - t, y - t, z0 + t, x + t, y + t, z1 - t], paint); }
}
/** A pressure vessel standing up, its ends domed. */
const vessel = (q, name, x, z, y, r, h, paint, n = 14) => q.lathe(name, 'y', [x, y, z], [[0, 0], [.02, r * .6], [r * .45, r], [h - r * .45, r], [h - .02, r * .6], [h, 0]], n, paint, METAL);
const flange = (q, x, z, y, r, paint = STEEL) => q.cyl('flange', 'y', [x, y, z], r, .025, 14, paint, METAL);
function gauge(q, x, y, z, r = .035) { q.cyl('gauge', 'z', [x, y, z], r, .03, 12, BLACK); q.cyl('gauge face', 'z', [x, y, z - .016], r * .8, .004, 12, WHITE); q.box('needle', [x - .004, y - .002, z - .021, x + .004, y + r * .65, z - .018], RED); }
function cabinet(q, [x0, y0, z0, x1, y1, z1], paint, lamps = 3) {
  q.box('cabinet', [x0, y0, z0, x1, y1, z1], paint, .012); q.box('cabinet door', [x0 + .025, y0 + .03, z0 - .008, x1 - .025, y1 - .03, z0], DARK, .003);
  for (let i = 0; i < lamps; i++) { const x = x0 + ((i + 1) * (x1 - x0)) / (lamps + 1); q.cyl('lamp', 'z', [x, y1 - .07, z0 - .013], .014, .014, 8, [LED, AMBER, RED][i % 3], GLOW); }
  q.box('switch', [(x0 + x1) / 2 - .03, y0 + .06, z0 - .02, (x0 + x1) / 2 + .03, y0 + .13, z0 - .006], RED, .004);
}
const cord = (q, x, z) => q.tube('cord', [[x, .12, z], [x + .03, .03, z + .03], [x + .1, .012, z + .06], [x + .16, .012, z + .01], [x + .22, .012, z + .05]], .009, RUBBER, { n: 5 });

/** An open-frame generator of w × h × d: tank on top, engine and alternator below. */
function openGenerator(q, { w, h, d, tank, panel, wheels }) {
  const X = w / 2, Z = d / 2, y0 = wheels ? .07 : .03;
  for (const x of [-X, X]) q.tube('hoop', [[x, y0, -Z], [x, h - .06, -Z], [x, h, -Z + .06], [x, h, Z - .06], [x, h - .06, Z], [x, y0, Z]], .016, BLACK, { n: 6, closed: true });
  for (const [y, z] of [[y0, -Z], [y0, Z], [h, -Z + .06], [h, Z - .06]]) q.tube('cross bar', [[-X, y, z], [X, y, z]], .014, BLACK);
  q.box('bed', [-X + .01, y0, -Z * .6, X - .01, y0 + .025, Z * .6], DARK);
  q.box('tank', [-X + .04, h - .03 - h * .24, -Z + .035, X - .04, h - .02, Z - .035], tank, .045); q.cyl('filler cap', 'y', [X * .35, h - .005, 0], .035, .035, 12, BLACK);
  q.lathe('alternator', 'x', [-X * .75, y0 + h * .3, .01], [[0, 0], [0, h * .17], [.02, h * .19], [w * .3, h * .19], [w * .3, 0]], 14, GREY, METAL);
  q.box('crankcase', [-X * .1, y0 + .025, -Z * .45, X * .55, y0 + h * .34, Z * .5], GALV, .02, METAL);
  for (let i = 0; i < 5; i++) q.box('cooling fin', [-X * .06, y0 + h * (.36 + i * .045), -Z * .34, X * .45, y0 + h * (.38 + i * .045), Z * .4], GALV, 0, METAL);
  q.cyl('recoil starter', 'x', [X * .7, y0 + h * .25, 0], h * .16, .05, 14, BLACK); q.box('pull', [X * .82, y0 + h * .33, -.03, X * .88, y0 + h * .37, .03], RED, .004);
  q.cyl('muffler', 'x', [X * .15, y0 + h * .42, Z * .68], h * .08, w * .42, 10, rusty(0x77706a), METAL);
  q.box('panel', [-X + .05, y0 + .05, -Z - .01, X * .32, y0 + h * .38, -Z * .72], BLACK, .008);
  for (let i = 0; i < panel; i++) { const x = -X + .1 + i * .085; q.box('socket', [x, y0 + h * .1, -Z - .017, x + .055, y0 + h * .1 + .055, -Z - .009], WHITE, .004); }
  gauge(q, -X + .1, y0 + h * .3, -Z - .02, .026); q.box('switch', [-X + .16, y0 + h * .27, -Z - .018, -X + .19, y0 + h * .33, -Z - .009], RED);
  if (wheels) { for (const x of [-X - .035, X + .035]) { q.cyl('wheel', 'x', [x, .09, Z * .7], .09, .045, 16, RUBBER); q.cyl('hub', 'x', [x, .09, Z * .7], .045, .05, 10, GALV, METAL); } for (const x of [-X * .8, X * .8]) q.box('foot', [x - .025, 0, -Z, x + .025, y0, -Z + .05], RUBBER); }
  else for (const x of [-X, X]) for (const z of [-Z * .7, Z * .7]) q.box('foot', [x - .025, 0, z - .025, x + .025, y0, z + .025], RUBBER);
}

/** A closed generator set on its skid. */
function boxGenerator(q, { w, h, d, paint, army }) {
  const X = w / 2, Z = d / 2;
  for (const z of [-Z + .07, Z - .07]) q.box('skid', [-X, 0, z - .05, X, .1, z + .05], DARK, .012);
  q.box('housing', [-X + .02, .1, -Z + .02, X - .02, h - .06, Z - .02], paint, .02); q.box('lid', [-X, h - .075, -Z, X, h, Z], paint, .03);
  q.decal('louvre', [[-X + .07, .2, -Z + .017], [-X + .07, h * .72, -Z + .017], [-.03, h * .72, -Z + .017], [-.03, .2, -Z + .017]], [0, 0, -1], slats);
  for (const s of [-1, 1]) q.decal('side louvre', [[s * (X - .017), .22, -Z + .1], [s * (X - .017), .22, Z - .1], [s * (X - .017), h * .7, Z - .1], [s * (X - .017), h * .7, -Z + .1]], [s, 0, 0], slats);
  q.box('panel', [.04, h * .4, -Z + .004, X - .07, h * .84, -Z + .022], BLACK, .006); for (let i = 0; i < 3; i++) gauge(q, .11 + i * .09, h * .73, -Z - .006, .032);
  for (let i = 0; i < 4; i++) q.cyl('button', 'z', [.1 + i * .07, h * .57, -Z - .002], .014, .016, 8, [LED, RED, AMBER, WHITE][i]);
  for (let i = 0; i < 2; i++) { q.box('power socket', [.07 + i * .16, h * .43, -Z - .008, .17 + i * .16, h * .52, -Z + .005], army ? DARK : YELLOW, .006); q.cyl('socket hole', 'z', [.12 + i * .16, h * .475, -Z - .01], .026, .006, 10, BLACK); }
  q.tube('exhaust', [[-X + .14, h - .02, Z * .4], [-X + .14, h + .13, Z * .4], [-X + .09, h + .17, Z * .4]], .028, rusty(0x6a6058), { n: 8 }); q.cyl('fuel cap', 'y', [X - .15, h + .012, Z * .3], .045, .03, 12, army ? DARK : RED);
  for (const s of [-1, 1]) q.tube('lifting eye', [[s * X * .3 - .05, h - .01, -Z * .3], [s * X * .3 - .04, h + .05, -Z * .3], [s * X * .3 + .04, h + .05, -Z * .3], [s * X * .3 + .05, h - .01, -Z * .3]], .01, STEEL, { n: 5 });
  if (army) q.box('data plate', [-X + .12, h * .78, -Z + .012, -X + .3, h * .84, -Z + .021], GALV); else q.box('stripe', [-X + .015, h * .8, -Z + .015, .02, h * .84, Z - .015], BLACK);
}

/** The universal charger let into a lid: four bays, each with its lamp. */
function bays(q, y, w, d) {
  q.box('charger', [-w / 2, y, -d / 2, w / 2, y + .025, d / 2], BLACK, .008);
  for (let i = 0; i < 4; i++) { const x = -w / 2 + ((i + .5) * w) / 4; q.box('bay', [x - w * .09, y + .025, -d * .3, x + w * .09, y + .034, d * .22], GREY); q.box('contact', [x - .012, y + .034, -d * .2, x + .012, y + .039, d * .1], COPPER); q.box('led', [x - .01, y + .025, d * .29, x + .01, y + .034, d * .37], i < 3 ? LED : AMBER, 0, GLOW); }
}

function plumbed(shelf) {
  shelf('ammonia', 'ground')('ammonia-reactor', 'ap_ammonia_machine_reactor', (q) => {
    crate(q, [-.46, 0, -.42, .46, .1, .42], .03, DARK); q.box('deck', [-.46, .07, -.42, .46, .1, .42], mesh(0x5a5f63), 0); q.box('deck plate', [-.44, .06, -.4, .44, .072, .4], DARK);
    vessel(q, 'converter', -.16, .08, .16, .23, 1.62, GREY, 16); for (const y of [.42, .95, 1.42]) flange(q, -.16, .08, y, .255); for (let i = 0; i < 10; i++) { const a = (i * TAU) / 10; q.cyl('flange bolt', 'y', [-.16 + Math.cos(a) * .24, 1.438, .08 + Math.sin(a) * .24], .012, .02, 6, CHROME); }
    for (const a of [.8, 2.4, 3.9, 5.5]) q.box('leg', [-.16 + Math.cos(a) * .2 - .02, .1, .08 + Math.sin(a) * .2 - .02, -.16 + Math.cos(a) * .2 + .02, .34, .08 + Math.sin(a) * .2 + .02], DARK);
    for (const y of [.6, .68, .76]) q.lathe('heating band', 'y', [-.16, y, .08], [[-.02, .232], [-.02, .246], [.02, .246], [.02, .232]], 16, COPPER, METAL);
    vessel(q, 'heat exchanger', .28, .16, .12, .13, 1.1, rusty(0x77736c), 12); flange(q, .28, .16, .95, .15);
    q.tube('hot gas', [[-.16, 1.76, .08], [-.16, 1.88, .08], [.28, 1.88, .16], [.28, 1.2, .16]], .035, COPPER, { n: 8 }); q.tube('feed', [[.28, .3, .03], [.28, .3, -.12], [0, .3, -.12], [-.1, .4, -.08]], .028, STEEL, { n: 8 });
    cabinet(q, [.08, .1, -.38, .42, .72, -.18], GREEN); gauge(q, -.16, 1.12, -.17, .05); gauge(q, -.03, .84, -.14); q.box('warning', [-.27, 1.2, -.168, -.05, 1.34, -.15], YELLOW, .004); q.hull('warning mark', [[-.2, 1.225, -.17], [-.12, 1.225, -.17], [-.16, 1.31, -.17], [-.2, 1.225, -.167], [-.12, 1.225, -.167], [-.16, 1.31, -.167]], BLACK); cord(q, .3, .4);
  });
  shelf('ammonia', 'ground')('ammonia-pipework', 'ap_ammonia_machine_pipework', (q) => {
    q.box('skid', [-.47, 0, -.42, .47, .07, .42], DARK, .01); crate(q, [-.45, .07, .06, .45, 1.5, .4], .022, YELLOW);
    for (const [x, k] of [[-.24, BLUE], [.12, GREEN]]) { q.box('compressor', [x - .13, .07, -.34, x + .13, .3, -.02], k, .03); for (const z of [-.26, -.1]) { q.cyl('cylinder', 'y', [x, .38, z], .06, .16, 12, GALV, METAL); for (let i = 0; i < 3; i++) q.cyl('fin', 'y', [x, .34 + i * .045, z], .077, .012, 12, GALV, METAL); } q.cyl('flywheel', 'x', [x + .15, .2, -.18], .11, .03, 16, BLACK); }
    [-.32, -.16, 0, .16, .32].forEach((x, i) => { const k = [COPPER, STEEL, COPPER, GALV, STEEL][i]; q.tube('thick pipe', [[x, .1, .2], [x, 1.1 + (i % 2) * .2, .2], [x + .06, 1.2 + (i % 2) * .2, .2], [x + .06, 1.44, .3]], .03, k, { n: 8 }); flange(q, x, .2, .45 + (i % 3) * .2, .05); });
    for (const [y, k] of [[.62, COPPER], [.9, STEEL]]) { q.tube('cross pipe', [[-.44, y, .12], [.44, y, .12]], .024, k, { n: 8 }); for (const x of [-.24, .18]) { q.cyl('valve stem', 'z', [x, y, .07], .01, .08, 6, STEEL); q.lathe('hand wheel', 'z', [x, y, .035], [[-.008, .045], [-.008, .06], [.008, .06], [.008, .045]], 10, RED); q.box('spoke', [x - .05, y - .006, .03, x + .05, y + .006, .04], RED); } }
    for (const [x, z] of [[-.24, -.26], [.12, -.26]]) q.tube('delivery', [[x, .46, z], [x, .62, z], [x, .62, .1]], .018, COPPER, { n: 6 });
    for (const s of [0, 1]) q.tube('wiring', [[.3, .3 + s * .06, -.05], [.38, .6, .02], [.4, 1.0 + s * .1, .04]], .008, s ? RED : RUBBER, { n: 4 }); q.box('junction box', [.3, 1.05, .0, .44, 1.28, .07], GREY, .01); gauge(q, -.35, 1.2, .05); gauge(q, -.22, 1.2, .05); cord(q, .25, .42);
  });
  shelf('nitrogen', 'ground')('nitrogen-generator', 'ap_nitrogen_generator', (q) => {
    q.box('skid', [-.47, 0, -.38, .47, .07, .38], DARK, .01); for (const x of [-.3, -.04]) { vessel(q, 'sieve tower', x, .1, .07, .115, 1.38, x < -.1 ? WHITE : GALV, 14); for (const y of [.35, 1.1]) q.lathe('band', 'y', [x, y, .1], [[-.015, .116], [-.015, .124], [.015, .124], [.015, .116]], 14, DARK); }
    q.tube('manifold', [[-.3, 1.44, .1], [-.3, 1.54, .1], [-.04, 1.54, .1], [-.04, 1.44, .1]], .02, COPPER, { n: 8 }); q.tube('outlet', [[-.17, 1.54, .1], [-.17, 1.62, .1], [.27, 1.62, .1], [.27, 1.02, .1]], .018, COPPER, { n: 8 });
    vessel(q, 'buffer', .27, .1, .44, .13, .62, GREEN, 12); q.box('compressor', [.1, .07, -.06, .44, .4, .3], BLUE, .03); q.decal('intake', [[.445, .12, 0], [.445, .12, .24], [.445, .34, .24], [.445, .34, 0]], [1, 0, 0], slats);
    q.tube('air line', [[.1, .22, .1], [-.17, .22, -.02], [-.17, .22, -.08], [-.3, .22, -.08], [-.3, .22, 0]], .016, RUBBER); q.lathe('air filter', 'y', [.3, .4, -.14], [[-.1, 0], [-.1, .06], [.03, .06], [.05, 0]], 10, BLACK);
    cabinet(q, [-.42, .4, -.24, -.12, .82, -.08], GREY); gauge(q, -.04, .9, -.03, .04); gauge(q, .27, .8, -.045, .035); for (const x of [-.4, .04]) q.box('cabinet foot', [x, .07, -.2, x + .03, x < 0 ? .4 : .1, -.17], DARK); cord(q, .2, .36);
  });
  shelf('electrolyzer', 'ground')('electrolyzer', 'ap_electrolyzer_makeshift', (q) => {
    q.box('bench top', [-.46, .6, -.3, .46, .65, .3], wood(), .008); for (const x of [-.42, .42]) for (const z of [-.26, .26]) q.box('leg', [x - .03, 0, z - .03, x + .03, .6, z + .03], wood()); q.box('shelf', [-.42, .16, -.26, .42, .19, .26], wood());
    for (const [x, k] of [[-.27, RED], [-.03, BLACK]]) { q.lathe('cell', 'y', [x, .65, .02], [[0, 0], [0, .1], [.42, .1], [.44, .08]], 14, matte(0xa9ccd4), { glass: true }); q.cyl('lye', 'y', [x, .81, .02], .092, .3, 12, matte(0x8fc3cc)); q.cyl('cell cap', 'y', [x, 1.11, .02], .105, .05, 14, DARK); q.box('electrode', [x - .035, .7, .01, x + .035, 1.17, .025], STEEL, 0, METAL); q.tube('lead', [[x, 1.17, .02], [x + .02, 1.27, -.06], [.2, 1.12, -.12], [.29, .98, -.05]], .009, k, { n: 5 }); }
    q.tube('bridge', [[-.17, .76, .02], [-.13, .76, .02]], .025, STEEL); for (const [x, k, z] of [[-.27, BLUE, .12], [-.03, GREEN, .12]]) { vessel(q, 'gas bottle', x, z, .19, .08, .38, k, 12); q.tube('gas hose', [[x + .05, 1.13, .06], [x + .07, 1.3, .2], [x + .06, 1.0, .33], [x + .04, .62, .34], [x, .56, z]], .01, matte(0xc9c4a8), { n: 5 }); }
    q.box('power supply', [.14, .65, -.14, .4, .97, .2], GREEN, .012); q.decal('vents', [[.402, .7, -.08], [.402, .7, .15], [.402, .88, .15], [.402, .88, -.08]], [1, 0, 0], slats); gauge(q, .21, .87, -.155, .035); gauge(q, .33, .87, -.155, .035); q.cyl('knob', 'z', [.27, .74, -.15], .025, .025, 10, BLACK); cord(q, .3, .3);
  });
  shelf('tank', 'ground')('tank-bank', 'ap_bulk_liquid_tank', (q) => {
    crate(q, [-.47, 0, -.3, .47, 1.3, .3], .018, DARK); for (const z of [-.3, .3]) q.box('mid rail', [-.45, .64, z - .016, .45, .67, z + .016], DARK); for (const y of [.03, .67]) q.box('tray', [-.45, y, -.28, .45, y + .015, .28], DARK);
    for (const [y, f] of [[.045, 0], [.685, 1]]) { for (let i = 0; i < 5; i++) { const x = -.36 + i * .18; q.lathe('steel tank', 'y', [x, y, 0], [[0, 0], [0, .075], [.03, .085], [.45, .085], [.49, .05], [.5, 0]], 12, GALV, METAL); q.cyl('neck', 'y', [x, y + .51, 0], .025, .03, 8, CHROME); q.tube('tap line', [[x, y + .1, -.08], [x, y + .1, -.2]], .012, COPPER); } q.tube('header', [[-.44, y + .1, -.2], [.44, y + .1, -.2]], .018, COPPER, { n: 8 }); if (f) q.tube('riser', [[.44, .145, -.2], [.44, y + .1, -.2]], .018, COPPER, { n: 8 }); }
    q.box('heater', [-.16, .36, -.32, .1, .56, -.2], YELLOW, .012); q.box('heater dial', [-.12, .42, -.327, -.04, .5, -.318], BLACK); q.cyl('heater lamp', 'z', [.04, .47, -.325], .014, .012, 8, AMBER, GLOW); q.tube('spigot', [[.3, .145, -.2], [.3, .145, -.32], [.3, .1, -.35]], .02, CHROME); q.lathe('tap wheel', 'y', [.3, .19, -.29], [[-.006, 0], [-.006, .04], [.006, .04], [.006, 0]], 8, RED); q.cyl('tap stem', 'y', [.3, .165, -.29], .007, .04, 6, STEEL);
  }, ANY);
  shelf('crucible', 'ground')('crucible', 'ap_glassblowers_crucible', (q) => {
    const BRICK = grain(0xb98a63, .5, .16); for (const x of [-.32, .32]) for (const z of [-.28, .28]) q.box('leg', [x - .035, 0, z - .035, x + .035, .16, z + .035], DARK); q.box('base', [-.42, .14, -.36, .42, .2, .36], DARK, .01);
    q.lathe('jacket', 'y', [-.08, .2, 0], [[0, 0], [0, .33], [.5, .33], [.52, .31]], 16, GALV, METAL); q.lathe('firebrick rim', 'y', [-.08, .7, 0], [[0, .32], [.08, .31], [.08, .2], [-.04, .19]], 16, BRICK); q.lathe('pot', 'y', [-.08, .7, 0], [[-.05, .19], [.1, .2], [.1, .175], [0, .165]], 16, WHITE); q.cyl('molten glass', 'y', [-.08, .735, 0], .17, .012, 16, HOT, GLOW);
    for (const y of [.32, .58]) q.lathe('hoop', 'y', [-.08, y, 0], [[-.02, .33], [-.02, .342], [.02, .342], [.02, .33]], 16, DARK); q.box('controller', [.28, .2, -.3, .42, .72, .1], BLUE, .012); q.box('readout', [.3, .58, -.308, .4, .65, -.299], BLACK); q.box('digits', [.315, .6, -.311, .385, .63, -.307], HOT, 0, GLOW); q.cyl('dial', 'z', [.35, .49, -.31], .028, .022, 10, BLACK); for (const y of [.34, .4]) q.tube('element lead', [[.3, y, 0], [.22, y, 0]], .014, COPPER);
    q.tube('blowpipe', [[.12, .2, .345], [.2, 1.2, .345]], .012, STEEL, METAL); q.box('pipe hook', [.13, .6, .3, .2, .63, .36], DARK); cord(q, .3, .3);
  });
}

function powered(shelf) {
  shelf('generator', 'ground')('portable', 'ap_portable_generator', (q) => openGenerator(q, { w: .56, h: .46, d: .42, tank: RED, panel: 2 }), ANY);
  shelf('generator', 'ground')('portable-12kw', 'ap_12000_gasoline_generator', (q) => openGenerator(q, { w: .8, h: .72, d: .6, tank: ORANGE, panel: 4, wheels: true }), ANY);
  shelf('generator', 'ground')('diesel', 'ap_diesel_generator', (q) => boxGenerator(q, { w: .96, h: .9, d: .66, paint: YELLOW }), { bend: .008 });
  shelf('generator', 'ground')('military', 'ap_military_generator', (q) => boxGenerator(q, { w: .96, h: .86, d: .68, paint: camo, army: true }), { bend: .008 });
  shelf('charger', 'ground')('box-charger', 'ap_box_battery_charger', (q) => {
    q.box('compartment', [-.32, .02, -.2, .32, .25, .2], wood(), .008); for (const x of [-.28, .28]) q.box('batten', [x - .025, 0, -.212, x + .025, .25, .212], wood()); q.box('lid', [-.335, .25, -.215, .335, .285, .215], wood(), .006); bays(q, .285, .48, .26);
    for (const x of [-.2, .2]) q.box('hinge', [x - .03, .23, .2, x + .03, .28, .222], STEEL); q.box('hasp', [-.03, .19, -.222, .03, .27, -.2], STEEL, .004, METAL); q.box('finger hole', [-.08, .1, -.204, .08, .14, -.199], BLACK); cord(q, .22, .2);
  });
  shelf('charger', 'ground')('locker-charger', 'ap_foot_locker_recharge_station', (q, node) => { furnish(q, node, 'f_foot_locker'); bays(q, .31, .48, .26); cord(q, .24, .2); }, ANY);
  const heater = (w, h, d, bars) => (q) => {
    const X = w / 2, Z = d / 2; for (const x of [-X + .04, X - .04]) q.box('foot', [x - .025, 0, -Z, x + .025, .035, Z], BLACK, .005); q.box('case', [-X, .035, -Z, X, h, Z], RED, .025); q.box('recess', [-X + .035, .09, -Z - .004, X - .035, h - .12, -Z + .004], CHROME, 0, METAL);
    for (let i = 0; i < bars; i++) q.cyl('element', 'x', [0, .13 + (i * (h - .3)) / Math.max(1, bars - 1), -Z - .014], .011, w - .1, 8, HOT, GLOW); for (let i = 0; i < Math.round(w / .05); i++) { const x = -X + .05 + i * .05; if (x < X - .03) q.tube('guard', [[x, .08, -Z - .002], [x, .09, -Z - .035], [x, h - .125, -Z - .035], [x, h - .11, -Z - .002]], .004, CHROME, { n: 3 }); }
    for (const x of [-X * .5, X * .5]) q.cyl('knob', 'z', [x, h - .06, -Z - .012], .022, .03, 10, BLACK); q.tube('handle', [[-X * .5, h - .01, 0], [-X * .45, h + .045, 0], [X * .45, h + .045, 0], [X * .5, h - .01, 0]], .011, BLACK); cord(q, X * .4, Z);
  };
  shelf('heater', 'ground')('heater-large', 'ap_heater_large', heater(.62, .62, .26, 4)); shelf('heater', 'ground')('heater-small', 'ap_heater_small', heater(.36, .4, .2, 2));
  shelf('microwave', 'ground')('microwave', 'app_microwave', (q) => {
    for (const x of [-.21, .21]) for (const z of [-.14, .14]) q.cyl('foot', 'y', [x, .01, z], .018, .02, 8, RUBBER); q.box('case', [-.26, .02, -.18, .26, .32, .19], WHITE, .014); q.box('door', [-.25, .035, -.205, .12, .308, -.182], BLACK, .01); q.box('window', [-.21, .085, -.208, .06, .26, -.204], matte(0x46535a)); q.hull('glint', [[-.19, .1, -.21], [-.14, .1, -.21], [-.06, .245, -.21], [-.01, .245, -.21], [-.19, .1, -.2075], [-.14, .1, -.2075], [-.06, .245, -.2075], [-.01, .245, -.2075]], matte(0x6b7b83));
    q.tube('handle', [[.095, .08, -.206], [.095, .085, -.235], [.095, .255, -.235], [.095, .26, -.206]], .009, CHROME); q.box('controls', [.135, .035, -.19, .25, .308, -.181], GREY, .004); q.box('clock', [.15, .255, -.194, .235, .29, -.189], BLACK); q.box('digits', [.165, .264, -.196, .22, .281, -.193], LED, 0, GLOW);
    for (let i = 0; i < 9; i++) q.box('key', [.15 + (i % 3) * .03, .12 + Math.floor(i / 3) * .04, -.194, .172 + (i % 3) * .03, .145 + Math.floor(i / 3) * .04, -.189], WHITE); q.box('start', [.15, .055, -.194, .235, .095, -.189], GREEN); cord(q, .12, .2);
  });
  // What hangs on a wall stands at the back edge of its tile.
  shelf('wall', 'ground')('wall-light', 'ap_wall_light', (q) => { q.box('back plate', [-.09, 1.52, .47, .09, 1.82, .495], DARK, .01); q.tube('bracket', [[0, 1.6, .47], [0, 1.58, .38], [0, 1.66, .34]], .014, STEEL); q.cyl('socket', 'y', [0, 1.68, .34], .035, .05, 10, BLACK); q.lathe('shade', 'y', [0, 1.7, .34], [[0, .06], [.02, .1], [.17, .12], [.17, .1], [.04, .08]], 14, LAMP, GLOW); q.box('switch', [-.02, 1.76, .463, .02, 1.8, .47], WHITE); q.tube('conduit', [[0, 1.52, .485], [0, 0, .485]], .012, GALV, { n: 6 }); });
  shelf('wall', 'ground')('wall-wiring', 'ap_wall_wiring', (q) => {
    q.box('fuse box', [-.15, 1.15, .4, .15, 1.6, .495], GREY, .01); q.box('fuse box door', [-.13, 1.17, .393, .13, 1.58, .4], GALV, .004); q.box('danger mark', [-.05, 1.42, .39, .05, 1.52, .394], YELLOW); q.hull('bolt mark', [[-.02, 1.44, .388], [.025, 1.475, .388], [.005, 1.51, .388], [-.02, 1.44, .391], [.025, 1.475, .391], [.005, 1.51, .391]], BLACK); q.box('latch', [.1, 1.34, .384, .12, 1.4, .394], BLACK);
    [[-.09, RUBBER], [-.03, RED], [.03, YELLOW], [.09, BLUE]].forEach(([x, k], i) => { q.tube('wire up', [[x, 1.6, .47], [x, 2.05, .47], [x * 1.2, 2.3, .48]], .011, k, { n: 5 }); q.tube('wire along', [[x, 1.15, .47], [x, .5 - i * .05, .47], [i < 2 ? -.48 : .48, .42 - i * .05, .47]], .011, k, { n: 5 }); });
    for (const y of [1.85, .8]) q.box('clip', [-.12, y, .455, .12, y + .025, .495], STEEL); for (const s of [-1, 1]) { q.box('outlet', [s * .34 - .045, .28, .475, s * .34 + .045, .42, .495], WHITE, .005); for (const x of [-.014, .014]) q.box('slot', [s * .34 + x - .003, .335, .472, s * .34 + x + .003, .365, .476], BLACK); }
  });
}

function stands(shelf) {
  const parts = borrowed();
  /** Another part's look set `up` above the ground; `under(q)`: what carries it. */
  const moved = (slot, id, from, { up = 0, tilt = 0, size = 1, under, any } = {}) => { const { draw, place, o } = parts[from], base = place === 'tile' ? -F * size : 0; shelf(slot, 'ground')(id.replace(/^ap_/, '').replaceAll('_', '-'), id, (q, node) => { under?.(q); draw(q.sub([0, up + base, 0], [tilt, 0, 0], size), node); }, any ? ANY : { ...o }); };
  for (const [id, from] of [['small', 'small_storage_battery'], ['medium', 'medium_storage_battery'], ['large', 'large_storage_battery'], ['car', 'battery_car'], ['motorbike', 'battery_motorbike'], ['motorbike_small', 'battery_motorbike_small']]) moved('grid-battery', `ap_battery_${id}`, from);
  moved('grid-battery', 'ap_battery', 'storage_battery');
  moved('forge', 'ap_forge', 'veh_forge'); moved('kiln', 'ap_kiln', 'veh_kiln'); moved('bench', 'ap_workbench_with_recharger', 'workbench_with_recharger', { any: true });
  moved('kitchen', 'ap_veh_tools_kitchen', 'veh_tools_kitchen', { any: true }); moved('workshop', 'ap_veh_tools_workshop', 'veh_tools_workshop', { any: true });
  for (const s of ['', 'xl_']) { moved('water-wheel', `ap_${s}water_wheel`, `${s}water_wheel`, { any: true }); moved('wind', `ap_${s}wind_turbine`, `${s}wind_turbine`, { any: true }); }
  for (const s of ['', 'xedra_', 'robofac_']) moved('weather', `ap_${s}mobile_weather_station`, `veh_${s}mobile_weather_station`, { any: true });

  // Panels lean back on a frame of angle iron, their low edge to the front.
  const rack = (paint) => (q) => { for (const x of [-.4, .4]) { q.tube('rear leg', [[x, 0, .4], [x, .68, .36]], .018, paint, { n: 4 }); q.tube('front leg', [[x, 0, -.4], [x, .2, -.38]], .018, paint, { n: 4 }); q.tube('foot bar', [[x, .015, -.44], [x, .015, .44]], .018, paint, { n: 4 }); } q.tube('brace', [[-.4, .05, .4], [.4, .6, .37]], .012, paint, { n: 4 }); q.tube('tie', [[-.4, .12, .4], [.4, .12, .4]], .012, paint, { n: 4 }); q.box('inverter', [-.12, .12, .36, .12, .36, .43], DARK, .01); q.box('inverter lamp', [-.02, .3, .43, .02, .32, .434], LED, 0, GLOW); };
  const pole = (q) => { q.box('slab', [-.28, 0, -.28, .28, .06, .28], grain(0x8d8c86, .5, .1), .012); q.cyl('pole', 'y', [0, .28, .02], .035, .46, 10, GALV, METAL); q.box('head', [-.3, .42, -.02, .3, .46, .06], GALV, 0, METAL); };
  for (const v of ['', '_v2']) {
    moved('solar', `ap_ground_solar_panel${v}`, `solar_panel${v}`, { up: .43, tilt: -.5, under: rack(GALV) }); moved('solar', `ap_reinforced_solar_panel${v}`, `reinforced_solar_panel${v}`, { up: .43, tilt: -.5, under: rack(DARK) });
    moved('solar', `ap_solar_panel${v}`, `solar_panel${v}`, { up: .46, tilt: -.4, size: .72, under: pole });
  }
  // Folding ones: leaves standing in a zigzag; the suitcase opens in two on its legs.
  const face = (dark) => layers(matte(dark ? 0x15181f : 0x1f3560), (ctx, x, y, w, h) => { for (let i = 0; i <= w; i += 5) fill(ctx, x + i, y, 1, h, dark ? 0x3d434c : 0x7f93b4); for (let j = 0; j <= h; j += 5) fill(ctx, x, y + j, w, 1, dark ? 0x3d434c : 0x7f93b4); });
  shelf('solar', 'ground')('folding', 'ap_folding_solar_panel', (q) => { for (let i = 0; i < 4; i++) { const s = i % 2 ? 1 : -1, l = q.sub([-.36 + i * .24, .09, 0], [0, 0, s * .32]); l.box('leaf', [-.125, 0, -.36, .125, .018, .36], TRIM); l.decal('cells', [[-.115, .02, -.345], [.115, .02, -.345], [.115, .02, .345], [-.115, .02, .345]], [0, 1, 0], face(false)); } for (const x of [-.48, 0, .48]) for (const z of [-.3, .3]) q.box('foot', [x - .02, 0, z - .03, x + .02, .055, z + .03], RUBBER); q.box('regulator', [.3, 0, .38, .42, .05, .47], BLACK, .008); q.box('lamp', [.35, .05, .41, .37, .055, .43], LED, 0, GLOW); }, { bend: .015 });
  shelf('solar', 'ground')('suitcase', 'ap_folding_solar_panel_v2', (q) => { const t = q.sub([0, .3, 0], [-.55, 0, 0]); for (const s of [-1, 1]) { t.box('case half', [s * .015, 0, -.36, s * .47, .035, .36], CHROME, .006, METAL); t.decal('cells', [[s * .24 - .2, .037, -.33], [s * .24 + .2, .037, -.33], [s * .24 + .2, .037, .33], [s * .24 - .2, .037, .33]], [0, 1, 0], face(true)); q.tube('leg', [[s * .4, .45, .24], [s * .43, 0, .4]], .012, STEEL, { n: 5 }); q.tube('leg', [[s * .4, .14, -.27], [s * .4, 0, -.31]], .012, STEEL, { n: 5 }); for (const z of [-.2, .2]) t.box('hinge', [-.02, .03, z - .04, .02, .042, z + .04], STEEL); } t.tube('grip', [[.16, .02, -.36], [.16, .02, -.41], [.32, .02, -.41], [.32, .02, -.36]], .011, BLACK); q.tube('cable', [[.2, .3, .1], [.24, .05, .2], [.3, .012, .34], [.44, .012, .4]], .008, RUBBER, { n: 5 }); }, { bend: .015 });

  const tripod = (q) => { for (const a of [1.571, 3.665, 5.76]) { q.tube('leg', [[Math.cos(a) * .38, .015, Math.sin(a) * .38], [0, .62, 0]], .017, YELLOW, { n: 5 }); q.tube('strut', [[Math.cos(a) * .2, .31, Math.sin(a) * .2], [0, .26, 0]], .009, STEEL, { n: 4 }); q.box('foot', [Math.cos(a) * .38 - .03, 0, Math.sin(a) * .38 - .03, Math.cos(a) * .38 + .03, .025, Math.sin(a) * .38 + .03], RUBBER); } q.cyl('collar', 'y', [0, .62, 0], .035, .08, 10, BLACK); q.tube('mast', [[0, .22, 0], [0, 1.42, 0]], .02, STEEL, { n: 8 }); q.tube('cord', [[.02, 1.35, .03], [.05, .8, .06], [.03, .3, .08], [.12, .012, .2], [.3, .012, .24]], .008, RUBBER, { n: 5 }); };
  moved('stand-light', 'ap_standing_floodlight', 'floodlight', { up: 1.4, under: tripod }); moved('stand-light', 'ap_standing_directed_floodlight', 'directed_floodlight', { up: 1.38, under: tripod });
  // The stereo: a red system between its two speakers.
  shelf('stereo', 'ground')('home-stereo', 'ap_stereo', (q) => { const R = grain(0xa83a32, .2, .05); q.box('deck', [-.19, 0, -.14, .19, .16, .15], R, .012); q.box('front', [-.175, .015, -.147, .175, .145, -.139], BLACK, .004); q.box('display', [-.1, .1, -.151, .06, .13, -.146], LED, 0, GLOW); for (const x of [.11, .15]) q.cyl('knob', 'z', [x, .11, -.155], .016, .02, 10, CHROME); for (let i = 0; i < 6; i++) q.box('key', [-.15 + i * .035, .045, -.152, -.125 + i * .035, .065, -.146], GREY); for (const s of [-1, 1]) { q.box('speaker', [s * .23, 0, -.15, s * .43, .42, .13], R, .012); q.box('baffle', [s * .245, .02, -.156, s * .415, .4, -.149], BLACK, .003); for (const [y, r] of [[.13, .068], [.3, .045]]) { q.cyl('surround', 'z', [s * .33, y, -.158], r, .012, 16, DARK); q.cyl('cone', 'z', [s * .33, y, -.166], r * .82, .006, 16, GREY); q.cyl('dome', 'z', [s * .33, y, -.17], r * .32, .012, 10, CHROME); } } q.tube('antenna', [[.15, .16, .1], [.2, .42, .12]], .004, CHROME, { n: 4 }); });
}

export function applianceParts(shelf) {
  const looks = new Map();
  for (const [id, f] of Object.entries(AS_FURNITURE)) looks.set(f, [...(looks.get(f) ?? []), id]);
  for (const [f, ids] of looks) shelf('appliance', 'ground')(f.slice(2).replaceAll('_', '-'), ids, (q, node) => furnish(q, node, f), TWICE.has(f) ? { bend: 0 } : ANY);
  // The upright freezer is the fridge of the same series, with a snowflake.
  shelf('appliance', 'ground')('upright-freezer', 'ap_apartment_freezer', (q, node) => { furnish(q, node, 'f_fridge'); const z = -.372; for (let i = 0; i < 3; i++) { const c = Math.cos((i * Math.PI) / 3) * .07, s = Math.sin((i * Math.PI) / 3) * .07; q.tube('snowflake', [[-c, .95 - s, z], [c, .95 + s, z]], .007, BLUE, { n: 4 }); } }, { bend: 0 });
  plumbed(shelf); powered(shelf); stands(shelf);
}
