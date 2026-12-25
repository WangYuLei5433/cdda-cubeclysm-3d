// Parts library, the cabin: seats, belts, controls, instruments, comforts. Places in the tile:
// the seat a little behind the middle, the dashboard on the front edge with the wheel before it,
// small boxes under the dash, batteries on the left sill and cans on the right (parts-power.js).
import { layers } from './props.js';
import { fill } from './paint.js';
import { V } from './lowpoly.js';
import { ANY, CHROME, FLOOR, LINER, Piece, RAIL, RUBBER, STEEL, TRIM, steering } from './vehicle-core.js';
import { GLOW, METAL, TAU, cloth, grain, matte, wood } from './parts-kit.js';

const F = FLOOR, SCREEN = matte(0x0d1014), GREY = grain(0x6f747a), BONE = grain(0xcfcabb, .2, .04);
/** Two round dials on a dark face. */
const dials = layers(matte(0x0c0d10), (ctx, x, y, w, h) => { for (const k of [.27, .73]) { fill(ctx, x + Math.round(w * k) - 2, y + 1, 5, Math.max(1, h - 2), 0x3a4048); fill(ctx, x + Math.round(w * k), y + 1, 1, Math.max(1, h - 3), 0xe06a3a); } });
/** A lit picture: a map, rows of figures. */
const readout = (hex) => layers(matte(0x0b1418), (ctx, x, y, w, h) => { for (let j = 1; j < h - 1; j += 2) fill(ctx, x + 1, y + j, 2 + ((j * 7) % Math.max(2, w - 4)), 1, hex); });

/** A car seat: runners, a cushion with bolsters, a back leaning by `lean`, a headrest. */
export function carSeat(q, { fabric, trim = LINER, lean = .2, head = true, w = .25, z = .06, lever = false, pipe } = {}) {
  for (const s of [-1, 1]) q.box('runner', [s * .17 - .015, F, z - .2, s * .17 + .015, F + .05, z + .22], RAIL);
  q.box('base', [-w + .03, F + .05, z - .2, w - .03, F + .1, z + .2], TRIM);
  q.hull('cushion', [[-w + .07, F + .1, z - .25], [w - .07, F + .1, z - .25], [-w + .07, F + .215, z - .24], [w - .07, F + .215, z - .24], [-w + .07, F + .235, z - .15], [w - .07, F + .235, z - .15], [-w + .07, F + .1, z + .2], [w - .07, F + .1, z + .2], [-w + .07, F + .2, z + .2], [w - .07, F + .2, z + .2]], fabric);
  for (const s of [-1, 1]) q.hull('bolster', [[s * (w - .075), F + .1, z - .23], [s * w, F + .1, z - .22], [s * (w - .075), F + .235, z - .22], [s * (w - .015), F + .25, z - .2], [s * (w - .075), F + .1, z + .2], [s * w, F + .1, z + .2], [s * (w - .075), F + .235, z + .2], [s * (w - .015), F + .25, z + .2]], trim);
  const b = q.sub([0, F + .17, z + .19], [lean, 0, 0]);
  b.hull('back', [[-w + .06, 0, 0], [w - .06, 0, 0], [-w + .06, .58, .02], [w - .06, .58, .02], [-w + .06, 0, .11], [w - .06, 0, .11], [-w + .09, .6, .09], [w - .09, .6, .09]], fabric);
  for (const s of [-1, 1]) b.hull('wing', [[s * (w - .07), .02, -.045], [s * w, .02, -.03], [s * (w - .07), .5, -.02], [s * (w - .02), .52, 0], [s * (w - .07), .02, .1], [s * w, .02, .1], [s * (w - .07), .55, .1], [s * (w - .03), .54, .1]], trim);
  for (const y of [.18, .36]) b.box('seam', [-w + .075, y, -.004, w - .075, y + .008, .02], TRIM);
  if (head) { for (const s of [-.06, .06]) b.tube('post', [[s, .57, .055], [s, .68, .055]], .008, CHROME, { n: 5, ...METAL }); b.box('headrest', [-.14, .645, .005, .14, .82, .1], trim, .035); }
  if (lever) q.box('lever', [w, F + .09, z + .02, w + .022, F + .125, z + .2], TRIM, .006);
  if (pipe) for (const s of [-1, 1]) b.box('piping', [s * (w - .073), .05, -.03, s * (w - .063), .54, .0], pipe);
}
/** A tile of bench: full width, so benches join. */
export function bench(q, fabric, trim) {
  const z = .06, H = .5;
  q.box('plinth', [-H, F, z - .16, H, F + .1, z + .22], TRIM);
  q.hull('cushion', [-H, H].flatMap((x) => [[x, F + .1, z - .25], [x, F + .2, z - .26], [x, F + .235, z - .2], [x, F + .2, z + .2], [x, F + .1, z + .2]]), fabric);
  const b = q.sub([0, F + .17, z + .19], [.2, 0, 0]);
  b.hull('back', [-H, H].flatMap((x) => [[x, 0, 0], [x, .5, .01], [x, .54, .05], [x, .5, .1], [x, 0, .11]]), fabric);
  for (const x of [-.25, .25]) { b.box('welt', [x - .006, .02, -.006, x + .006, .5, .02], trim); q.box('welt', [x - .006, F + .2, z - .24, x + .006, F + .238, z + .15], trim); }
  b.box('top', [-H, .5, .0, H, .555, .1], trim, .02);
}
/** A plank seat with or without a back. */
function plankSeat(q, { back = true, w = .3, thin = false } = {}) {
  const P = wood(0xb08a58), D = wood(0x6b4a2c), z = .06, y = F + .21, n = 3;
  for (const s of [-1, 1]) for (const d of [-.17, .19]) q.box('leg', [s * (w - .06), F, z + d - .025, s * (w - .01), y - .02, z + d + .025], D);
  for (let i = 0; i < n; i++) q.box('slat', [-w, y - .025, z - .22 + i * .15, w, y + (thin ? -.008 : .01), z - .085 + i * .15], P);
  q.box('rail', [-w + .02, y - .09, z - .19, w - .02, y - .03, z - .15], D);
  if (back) { const b = q.sub([0, y, z + .2], [.16, 0, 0]); for (const s of [-1, 1]) b.box('stile', [s * (w - .06), -.05, 0, s * (w - .01), .5, .035], D); for (const h of [.1, .32]) b.box('slat', [-w, h, -.018, w, h + .14, .004], P); }
}
const SAT = [0, -.29, .1];

function seats(shelf) {
  const seat = (ids, draw, sit = SAT, o) => shelf('seat', 'tile', { sit })('seat', ids, draw, o);
  seat('seat', (q) => carSeat(q, { fabric: cloth(0x4a4d55), trim: cloth(0x34363c), lean: .16 }));
  seat('seat_leather', (q) => carSeat(q, { fabric: grain(0x7a4b30, .25, .06), trim: grain(0x4f2f1e, .25, .06), lean: .16 }));
  seat('reclining_seat', (q) => carSeat(q, { fabric: cloth(0x565047), trim: cloth(0x2f3136), lean: .34, lever: true }));
  seat('reclining_seat_leather', (q) => carSeat(q, { fabric: grain(0x2b2522, .25, .08), trim: grain(0x1d1a19, .2, .08), lean: .34, lever: true, pipe: matte(0xb3261e) }));
  seat('seat_back', (q) => bench(q, cloth(0x4d5058), cloth(0x34363c)));
  seat('seat_back_leather', (q) => bench(q, grain(0x7a4b30, .25, .06), grain(0x4f2f1e, .25, .06)));
  seat('saddle', (q) => {
    // On a post of its own: a bicycle's or a motorcycle's frame has its own saddle.
    q.tube('post', [[0, F, .06], [0, .8, .12]], .022, CHROME, METAL); q.box('foot', [-.1, F, -.04, .1, F + .02, .16], STEEL, 0, METAL);
    q.hull('pad', [[-.035, .8, -.2], [.035, .8, -.2], [-.03, .87, -.19], [.03, .87, -.19], [-.13, .82, .2], [.13, .82, .2], [-.12, .9, .22], [.12, .9, .22], [-.05, .88, 0], [.05, .88, 0], [-.05, .8, 0], [.05, .8, 0]], grain(0x26272a, .3, .1));
    for (const s of [-.07, .07]) q.cyl('spring', 'y', [s, .8, .15], .022, .07, 7, CHROME, METAL);
  }, [0, .09, .06]);
  seat('folding_seat', (q) => {
    const c = cloth(0x3f5f86), z = .06;
    for (const s of [-1, 1]) { q.tube('leg', [[s * .24, F, z - .2], [s * .24, F + .24, z + .18], [s * .24, F + .74, z + .27]], .013, CHROME, { n: 5, ...METAL }); q.tube('leg', [[s * .24, F, z + .2], [s * .24, F + .26, z - .2]], .013, CHROME, { n: 5, ...METAL }); }
    q.skin('sling', [[-.24, F + .25], [-.12, F + .215], [0, F + .205], [.12, F + .215], [.24, F + .25]].map(([x, y]) => [V(x, y, z - .2), V(x, y - .015, z + .17)]), V(0, 1, 0), c, { inner: c, thick: .01 });
    q.skin('back', [-.24, -.12, 0, .12, .24].map((x) => [V(x, F + .34, z + .2 + (.24 - Math.abs(x)) * .12), V(x, F + .74, z + .27 + (.24 - Math.abs(x)) * .12)]), V(0, 0, -1), c, { inner: c, thick: .01 });
  });
  seat('metal_bench', (q) => {
    q.box('bench', [-.5, F + .19, -.17, .5, F + .23, .28], STEEL, .01, METAL); q.box('back', [-.5, F + .23, .25, .5, F + .75, .28], STEEL, .01, METAL);
    for (const x of [-.42, .42]) q.box('leg', [x - .03, F, -.1, x + .03, F + .19, .22], RAIL);
    for (const x of [-.2, .2]) { q.tube('cuff', Array.from({ length: 8 }, (_, i) => [x + Math.cos(i * .785) * .045, F + .24 + .02, -.08 + Math.sin(i * .785) * .045]), .009, CHROME, { closed: true, n: 4, ...METAL }); q.box('plate', [x - .06, F + .23, -.13, x + .06, F + .245, -.03], RAIL); q.tube('ankle', Array.from({ length: 8 }, (_, i) => [x + Math.cos(i * .785) * .05, F + .03, -.26 + Math.sin(i * .785) * .05]), .009, CHROME, { closed: true, n: 4, ...METAL }); }
  });
  seat('seat_wood', (q) => plankSeat(q)); seat('seat_wood_flimsy', (q) => plankSeat(q, { back: false, w: .2, thin: true })); seat('seat_wood_bench', (q) => plankSeat(q, { w: .5 }));

  const belt = matte(0x2a2c30), strap = (q, pts, w, paint) => q.skin('strap', pts.map(([x, y, z, dx = 0, dy = w]) => [V(x - dx / 2, y - dy / 2, z), V(x + dx / 2, y + dy / 2, z)]), V(0, .3, -1), paint, { inner: paint, thick: .005 });
  const look = shelf('belt', 'tile');
  look('belt', 'seatbelt', (q) => {
    strap(q, [[-.24, F + .27, .1, .02, .05], [0, F + .275, -.02, 0, .05], [.24, F + .27, .1, .02, .05]], .05, belt);
    strap(q, [[-.22, F + .28, .1, .05, .03], [0, F + .52, .205, .05, .04], [.2, F + .8, .33, .06, .03]], .05, belt);
    q.box('buckle', [.2, F + .2, .06, .25, F + .31, .12], matte(0xb3261e), .008); q.box('reel', [.23, F + .78, .3, .29, F + .88, .38], TRIM, .01);
  }, ANY);
  look('harness', 'seatbelt_heavyduty', (q) => {
    const red = matte(0xa32a22);
    for (const s of [-1, 1]) { strap(q, [[s * .03, F + .3, .02, .05, 0], [s * .07, F + .5, .19, .05, 0], [s * .1, F + .76, .27, .05, 0]].map(([x, y, z, dx]) => [x, y, z, dx, .001]), .05, red); strap(q, [[s * .04, F + .28, .01, 0, .05], [s * .24, F + .25, .12, 0, .05]], .05, red); }
    strap(q, [[0, F + .27, 0, .045, .001], [0, F + .24, -.18, .045, .001]], .05, red);
    q.cyl('buckle', 'z', [0, F + .29, 0], .042, .03, 10, CHROME, METAL);
  }, ANY);
}

function dash(shelf) {
  shelf('dashboard', 'tile')('dashboard', 'dashboard', (q) => {
    const xs = [-.5, .5], prof = [[.64, -.47], [.64, -.36], [.8, -.31], [.93, -.36], [.97, -.43], [.95, -.5]];
    q.hull('dash', xs.flatMap((x) => prof.map(([y, z]) => [x, y, z])), LINER);
    for (const s of [-1, 1]) q.box('leg', [s * .44, F, -.48, s * .48, .66, -.42], RAIL);
    q.hull('binnacle', [[-.22, .84, -.32], [.22, .84, -.32], [-.2, 1.02, -.4], [.2, 1.02, -.4], [-.22, .9, -.46], [.22, .9, -.46]], TRIM);
    q.decal('gauges', [[-.19, .87, -.337], [.19, .87, -.337], [.175, .985, -.387], [-.175, .985, -.387]], [0, .3, 1], dials);
    for (const s of [-1, 1]) q.box('vent', [s * .3, .83, -.32, s * .45, .88, -.305], TRIM);
    q.box('strip', [-.5, .775, -.322, .5, .79, -.306], CHROME, 0, METAL);
  });
  const controls = shelf('controls', 'tile');
  controls('wheel', 'controls', (q, node) => {
    const at = [0, .86, -.24], hub = q.p.group('column', { parent: node, at });
    hub.rotation.x = -.42;
    const turn = q.p.group('steering', { parent: hub });
    steering(new Piece(q.p, turn, [0, 0, 0], false, 'controls'));
    q.tube('column', [[0, .85, -.265], [0, .73, -.46]], .026, TRIM, { n: 8 });
    q.box('stalk', [.03, .82, -.3, .15, .835, -.285], TRIM); q.box('stalk', [-.15, .82, -.3, -.03, .835, -.285], TRIM);
    for (const [x, w] of [[-.17, .09], [-.02, .09], [.12, .05]]) { q.box('pedal', [x, F + .05, -.43, x + w, F + .16, -.405], RUBBER); q.box('arm', [x + w / 2 - .01, F + .1, -.46, x + w / 2 + .01, F + .3, -.44], STEEL); }
    q.box('gear', [.27, F, -.06, .33, F + .12, .04], TRIM); q.tube('lever', [[.3, F + .1, -.01], [.3, F + .33, -.05]], .01, CHROME, METAL); q.box('knob', [.275, F + .32, -.08, .325, F + .37, -.03], TRIM, .012);
  }, ANY);
  controls('joystick', 'drive_by_wire_controls', (q) => {
    q.box('armrest', [.27, F + .3, -.2, .36, F + .37, .18], LINER, .015); q.box('post', [.29, F, -.02, .34, F + .3, .04], RAIL);
    q.tube('stick', [[.315, F + .37, -.13], [.315, F + .5, -.15]], .017, TRIM); q.box('button', [.305, F + .5, -.165, .325, F + .51, -.145], matte(0xb3261e));
    q.box('screen', [-.2, .9, -.36, .2, 1.12, -.335], TRIM, .01); q.decal('display', [[-.18, .92, -.333], [.18, .92, -.333], [.18, 1.1, -.333], [-.18, 1.1, -.333]], [0, 0, 1], readout(0x4fb8c8), GLOW);
  });
  controls('hand', 'hand_controls', (q) => { for (const s of [-1, 1]) { q.tube('rod', [[s * .1, F + .12, -.42], [s * .24, .72, -.24]], .009, CHROME, METAL); q.tube('grip', [[s * .23, .69, -.25], [s * .255, .79, -.21]], .018, RUBBER); } }, ANY);
  controls('blocks', 'pedal_extenders pedal_extenders_makeshift', (q) => { for (const [x, w] of [[-.17, .09], [-.02, .09], [.12, .05]]) q.box('block', [x, F + .055, -.405, x + w, F + .155, -.33], RUBBER, .008); }, ANY);
  // Boxes on and under the dash, each with a place of its own.
  const box = shelf('electronics', 'tile');
  box('switches', 'controls_electronic', (q) => {
    q.box('panel', [-.47, .68, -.335, -.25, .79, -.3], TRIM, .008);
    for (let i = 0; i < 4; i++) { q.box('switch', [-.455 + i * .05, .7, -.302, -.425 + i * .05, .74, -.29], [matte(0xb3261e), matte(0xd98a2b), BONE, BONE][i]); q.cyl('knob', 'z', [-.44 + i * .05, .765, -.295], .012, .02, 7, CHROME, METAL); }
  }, ANY);
  box('stereo', 'stereo', (q) => { q.box('unit', [.24, .665, -.335, .46, .765, -.3], TRIM, .006); q.decal('display', [[.29, .69, -.298], [.41, .69, -.298], [.41, .74, -.298], [.29, .74, -.298]], [0, 0, 1], matte(0x3f8fb0), GLOW); for (const x of [.265, .435]) q.cyl('knob', 'z', [x, .715, -.29], .015, .025, 8, CHROME, METAL); }, ANY);
  box('alarm', 'vehicle_alarm', (q) => { q.box('module', [.36, .975, -.45, .46, 1.0, -.38], TRIM, .005); q.box('led', [.4, 1.0, -.425, .42, 1.012, -.405], matte(0xff3322), 0, GLOW); }, ANY);
  box('screen', 'cam_control', (q) => { q.tube('arm', [[.3, .95, -.44], [.32, 1.12, -.4]], .012, RAIL); q.box('monitor', [.16, 1.06, -.4, .48, 1.27, -.365], TRIM, .012); q.decal('picture', [[.18, 1.08, -.363], [.46, 1.08, -.363], [.46, 1.25, -.363], [.18, 1.25, -.363]], [0, 0, 1], layers(matte(0x2b3d3f), (c, x, y, w, h) => { fill(c, x, y + Math.round(h * .6), w, Math.ceil(h * .4), 0x46524a); fill(c, x + Math.round(w / 2), y, 1, h, 0x0b1418); fill(c, x, y + Math.round(h / 2), w, 1, 0x0b1418); }), GLOW); }, ANY);
  box('turret', 'controls_turret', (q) => { q.box('case', [-.48, .99, -.45, -.2, 1.2, -.38], grain(0x4d5340), .012); q.decal('sight', [[-.45, 1.03, -.378], [-.23, 1.03, -.378], [-.23, 1.17, -.378], [-.45, 1.17, -.378]], [0, 0, 1], layers(matte(0x16301c), (c, x, y, w, h) => { fill(c, x + (w >> 1), y, 1, h, 0x6fe08a); fill(c, x, y + (h >> 1), w, 1, 0x6fe08a); }), GLOW); q.tube('stick', [[-.34, .97, -.36], [-.34, 1.0, -.3]], .012, TRIM); }, ANY);
  box('computer', 'programmable_autopilot smart_engine_controller', (q) => { q.box('case', [.28, F + .26, -.47, .47, F + .33, -.3], GREY, .006); for (let i = 0; i < 5; i++) q.box('fin', [.29 + i * .036, F + .33, -.46, .305 + i * .036, F + .35, -.31], STEEL); q.box('led', [.3, F + .28, -.302, .32, F + .295, -.292], matte(0x58d070), 0, GLOW); }, ANY);
  box('clock', 'vehicle_clock', (q) => { q.cyl('clock', 'z', [-.34, .99, -.42], .05, .03, 12, CHROME, METAL); q.cyl('face', 'z', [-.34, .99, -.402], .04, .006, 12, BONE); q.box('hand', [-.344, .99, -.398, -.336, 1.02, -.395], TRIM); q.box('hand', [-.34, .986, -.398, -.315, .994, -.395], TRIM); }, ANY);
  box('black-box', 'black_box', (q) => { q.box('case', [-.2, F, .26, .2, F + .17, .46], matte(0xd8622a), .02); for (const x of [-.12, .12]) q.box('stripe', [x - .02, F + .005, .255, x + .02, F + .172, .465], BONE); q.cyl('beacon', 'x', [0, F + .2, .36], .035, .22, 8, GREY); }, ANY);
  // What blows warm and cold air, under the dash.
  box('heater', 'integrated_heater_small', (q) => { q.box('core', [-.44, F + .05, -.46, -.22, F + .2, -.34], grain(0x9a6a45), .01, METAL); q.box('grille', [-.42, F + .07, -.341, -.24, F + .18, -.33], TRIM); for (const x of [-.39, -.27]) q.tube('hose', [[x, F + .19, -.42], [x, F + .32, -.45]], .015, RUBBER, { n: 5 }); }, ANY);
  box('cooler', 'integrated_cooler', (q) => { q.box('unit', [.22, F + .03, -.47, .46, F + .22, -.34], BONE, .012); for (let i = 0; i < 4; i++) q.box('louvre', [.24, F + .06 + i * .035, -.342, .44, F + .078 + i * .035, -.33], GREY); }, ANY);
  box('binoculars', 'veh_binoculars', (q) => { q.tube('arm', [[.34, .95, -.42], [.34, 1.2, -.3]], .01, RAIL); for (const s of [-1, 1]) q.cyl('barrel', 'z', [.34 + s * .035, 1.22, -.28], .028, .16, 8, TRIM, {}, .02); }, ANY);
  shelf('mirror', 'edge')('inboard', 'inboard_mirror', (q) => { q.tube('stalk', [[0, 1.74, -.44], [0, 1.66, -.4]], .009, TRIM); q.box('mirror', [-.12, 1.6, -.405, .12, 1.67, -.38], TRIM, .012); q.box('glass', [-.105, 1.612, -.381, .105, 1.658, -.376], matte(0x9fb4bb)); }, ANY);
}

export function cabinParts(shelf) { seats(shelf); dash(shelf); }
