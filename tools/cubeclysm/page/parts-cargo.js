// Parts library, what a vehicle carries and lives with: floors, boxes and baskets, beds, tables,
// kitchens, workshops, white goods, stalls.
import { layers } from './props.js';
import { fill } from './paint.js';
import { V } from './lowpoly.js';
import { ANY, CARPET, CHROME, COAT, FLOOR, LINER, RAIL, RED, RUBBER, STEEL, TRIM } from './vehicle-core.js';
import { GLOW, METAL, TAU, cloth, grain, matte, mesh, round, rusty, wood } from './parts-kit.js';

const F = FLOOR, H = .5, PALE = wood(0xb08a58), OAK = wood(0x8a6238), DARK = wood(0x6b4a2c), GREY = grain(0x6f747a), BLACK = matte(0x1c1d20), WHITE = grain(0xe3e2da, .15, .03), INOX = grain(0xb9bec2, .25, .04), CREAM = grain(0xcfcabb, .2, .04);
const WIRE = mesh(0xc8ccd0, 5), OPEN = { cutout: true, ppm: 84 }, DARKGLASS = matte(0x24333a);
const louvres = layers(matte(0x24262a), (ctx, x, y, w, h) => { for (let j = 0; j < h; j += 2) fill(ctx, x, y + j, w, 1, 0x4a4d52); });
const lamp = (q, name, b, hex) => q.box(name, b, matte(hex), 0, GLOW);

/** Four walls of a box open at the top, t thick. */
export function bin(q, [x0, y0, z0, x1, y1, z1], t, paint, { floor = paint, o } = {}) {
  q.box('side', [x0, y0, z0, x1, y1, z0 + t], paint, 0, o); q.box('side', [x0, y0, z1 - t, x1, y1, z1], paint, 0, o); q.box('side', [x0, y0, z0 + t, x0 + t, y1, z1 - t], paint, 0, o); q.box('side', [x1 - t, y0, z0 + t, x1, y1, z1 - t], paint, 0, o);
  if (floor) q.box('bottom', [x0 + t, y0, z0 + t, x1 - t, y0 + t, z1 - t], floor, 0, o);
}
/** A tapering wire basket: bottom and top rings, wire walls, rods round the rim. */
export function wireBasket(q, B, T, { rod = .008, paint = CHROME, floor = true } = {}) {
  const b = B.map((v) => V(...v)), t = T.map((v) => V(...v));
  const wall = (name, c) => q.emit(name, [{ p: c, side: 'wire', wm: Math.max(c[0].distanceTo(c[1]), .05), hm: Math.max(c[1].distanceTo(c[2]), .05) }], WIRE, OPEN);
  if (floor) wall('floor', b);
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; wall('wall', [b[i], b[j], t[j], t[i]]); q.tube('post', [b[i], t[i]], rod * .8, paint, { n: 4, ...METAL }); }
  q.tube('rim', t, rod, paint, { closed: true, n: 5, ...METAL }); q.tube('foot', b, rod * .8, paint, { closed: true, n: 4, ...METAL });
}
const doorOf = (q, [x0, y0, x1, y1], z, paint, { hinge = 1 } = {}) => { q.box('door', [x0, y0, z - .035, x1, y1, z], paint, .012); q.box('seal', [x0 + .01, y0 + .01, z, x1 - .01, y1 - .01, z + .012], BLACK); const hx = hinge > 0 ? x0 + .035 : x1 - .035; q.box('handle', [hx - .012, (y0 + y1) / 2 - .02, z - .07, hx + .012, y1 - .06, z - .052], CHROME, 0, METAL); for (const y of [(y0 + y1) / 2 - .02, y1 - .08]) q.box('stand', [hx - .008, y, z - .055, hx + .008, y + .02, z - .035], CHROME); };

function floors(shelf) {
  const s = (name, ids, draw, o) => shelf(name, 'tile')(name, ids, draw, o);
  const runner = layers(grain(0x3c3f44), (ctx, x, y, w, h) => { for (let j = 1; j < h; j += 4) for (let i = j % 8 === 1 ? 1 : 3; i < w; i += 4) fill(ctx, x + i, y + j, 2, 1, 0x5a5e64); });
  s('aisle', 'aisle', (q) => { q.box('mat', [-H, F, -H, H, F + .012, H], RAIL); q.decal('studs', [[-.42, F + .013, -H], [.42, F + .013, -H], [.42, F + .013, H], [-.42, F + .013, H]], [0, 1, 0], runner); for (const x of [-.45, .45]) q.box('edge', [x - .02, F + .012, -H, x + .02, F + .018, H], matte(0xc9a13a)); }, ANY);
  s('wooden_aisle', 'wooden_aisle foldable_aisle', (q) => { for (let i = 0; i < 6; i++) q.box('plank', [-H, F, -H + i / 6 + .004, H, F + .018, -H + (i + 1) / 6 - .004], i % 3 === 1 ? OAK : PALE); }, ANY);
  s('trunk_floor', 'trunk_floor', (q) => { q.box('mat', [-H, F, -H, H, F + .012, H], CARPET); q.box('frame', [-.38, F + .012, -.38, .38, F + .02, .38], RAIL); q.box('hatch', [-.35, F + .02, -.35, .35, F + .032, .35], GREY); q.tube('ring', round(8, .04).map(([x, z]) => [x, F + .04, .24 + z]), .008, CHROME, { closed: true, n: 4, ...METAL }); for (const x of [-.25, .25]) q.box('hinge', [x - .05, F + .03, -.38, x + .05, F + .042, -.33], STEEL, 0, METAL); }, ANY);
  s('cargo_space', 'cargo_space', (q) => {
    q.box('bed', [-H, F, -H, H, F + .02, H], GREY); for (let i = 0; i < 5; i++) q.box('rib', [-.42 + i * .21 - .03, F + .02, -H, -.42 + i * .21 + .03, F + .034, H], STEEL, 0, METAL);
    for (const x of [-.4, .4]) for (const z of [-.4, .4]) q.tube('ring', round(6, .035).map(([a, b]) => [x + a, F + .05, z + b]), .007, matte(0xd2a02e), { closed: true, n: 4 });
  }, ANY);
  s('rack', 'cargo_space_external', (q) => { for (const y of [F + .02, F + .3]) q.tube('rail', [[-.46, y, -.44], [.46, y, -.44], [.46, y, .44], [-.46, y, .44]], .016, RAIL, { closed: true }); for (const x of [-.46, .46]) for (const z of [-.44, .44]) q.tube('post', [[x, F, z], [x, F + .3, z]], .016, RAIL); for (let i = 0; i < 6; i++) q.box('slat', [-.46, F + .02, -.4 + i * .15, .46, F + .035, -.35 + i * .15], STEEL, 0, METAL); });
}

function boxes(shelf) {
  const s = (name, ids, draw, o) => shelf(name, 'tile')(name, ids, draw, o);
  s('box', 'box', (q) => {
    // A steel locker with two lids; low enough to see over.
    q.box('body', [-.46, F, -.44, .46, F + .44, .44], GREY, .012); for (const x of [-.23, .23]) { q.box('lid', [x - .225, F + .44, -.45, x + .225, F + .475, .45], STEEL, .01, METAL); q.box('latch', [x - .035, F + .36, -.462, x + .035, F + .45, -.44], CHROME, 0, METAL); q.box('grip', [x - .06, F + .2, -.455, x + .06, F + .225, -.438], TRIM); }
    for (const x of [-.4, .4]) q.box('corner', [x - .05, F, -.448, x + .05, F + .05, .448], RAIL);
  });
  const crate = (q, { fold = false } = {}) => { for (let i = 0; i < 3; i++) bin(q, [-.42, F + .03 + i * .15, -.42, .42, F + .165 + i * .15, .42], .025, i % 2 ? OAK : PALE, { floor: i ? null : PALE }); for (const x of [-.4, .4]) for (const z of [-.4, .4]) q.box('post', [x - .035, F, z - .035, x + .035, F + .48, z + .035], DARK); if (fold) for (const y of [F + .165, F + .315]) for (const z of [-.44, .44]) for (const x of [-.25, .25]) q.box('hinge', [x - .03, y - .025, z - .008, x + .03, y + .04, z + .008], CHROME, 0, METAL); };
  s('wood-box', ['wood box'], (q) => crate(q)); s('folding-box', ['folding wood box'], (q) => crate(q, { fold: true }));
  // A boot: a carpeted well with a lid that lifts.
  shelf('trunk', 'tile')('well', 'trunk trunk_sedan', (q) => { bin(q, [-.49, F, -.49, .49, F + .42, .49], .035, COAT, { floor: CARPET }); q.box('lining', [-.452, F + .035, -.452, .452, F + .05, .452], CARPET); });
  shelf('trunk-lid', 'tile', { at: [0, F + .42, -.48], swing: ['x', -1.15] })('lid', 'trunk trunk_sedan', (q) => { q.box('lid', [-.495, F + .42, -.495, .495, F + .46, .495], COAT, .015); q.box('lining', [-.45, F + .412, -.45, .45, F + .42, .45], LINER); q.box('lock', [-.05, F + .4, .49, .05, F + .45, .512], CHROME, .006, METAL); });
  s('bag', 'cargo_bag', (q) => { const c = cloth(0x5b6148); q.lathe('bag', 'x', [0, F + .19, 0], [[-.4, 0], [-.39, .13], [-.33, .19], [.33, .19], [.39, .13], [.4, 0]], 10, c); for (const x of [-.18, .18]) q.lathe('strap', 'x', [x, F + .19, 0], [[-.02, .197], [.02, .197]], 10, DARK); q.tube('handle', [[-.18, F + .37, -.05], [-.08, F + .44, -.05], [.08, F + .44, -.05], [.18, F + .37, -.05]], .012, DARK, { n: 5 }); });
  s('tray', 'metal_tray', (q) => { for (const y of [F + .06, F + .55]) { q.box('tray', [-.4, y, -.28, .4, y + .015, .28], INOX, 0, METAL); bin(q, [-.4, y, -.28, .4, y + .06, .28], .012, INOX, { floor: null, o: METAL }); } for (const x of [-.39, .39]) for (const z of [-.27, .27]) q.tube('post', [[x, F, z], [x, F + .62, z]], .012, CHROME, METAL); });
  const basket = (q, dy = 0) => wireBasket(q, [[-.24, F + .12 + dy, -.36], [.24, F + .12 + dy, -.36], [.24, F + .12 + dy, .3], [-.24, F + .12 + dy, .3]], [[-.3, F + .62 + dy, -.42], [.3, F + .62 + dy, -.42], [.32, F + .62 + dy, .4], [-.32, F + .62 + dy, .4]]);
  s('basket', 'basketlg basketlg_external', (q) => { basket(q); for (const x of [-.23, .23]) for (const z of [-.33, .27]) q.tube('leg', [[x, F, z], [x, F + .12, z]], .012, CHROME, METAL); });
  s('basket-folding', 'basketlg_folding', (q) => { basket(q); for (const s2 of [-1, 1]) { q.tube('x', [[s2 * .24, F, -.3], [s2 * .24, F + .14, .26]], .012, STEEL, METAL); q.tube('x', [[s2 * .24, F, .26], [s2 * .24, F + .14, -.3]], .012, STEEL, METAL); q.cyl('hinge', 'x', [s2 * .24, F + .07, -.02], .025, .03, 8, RED); } });
  s('basket-small', 'basketsm basketsm_external', (q) => { wireBasket(q, [[-.15, F + .3, -.12], [.15, F + .3, -.12], [.15, F + .3, .12], [-.15, F + .3, .12]], [[-.19, F + .54, -.15], [.19, F + .54, -.15], [.19, F + .54, .15], [-.19, F + .54, .15]], { rod: .007 }); q.tube('stay', [[-.14, F, 0], [-.14, F + .3, 0]], .01, STEEL, METAL); q.tube('stay', [[.14, F, 0], [.14, F + .3, 0]], .01, STEEL, METAL); });
  s('bike_rack', 'bike_rack', (q) => { q.box('beam', [-.05, F, -.45, .05, F + .06, .45], RAIL); for (const x of [-.24, .24]) { q.tube('hoop', [[x, F + .03, -.34], [x, F + .62, -.3], [x, F + .72, -.1], [x, F + .62, .1], [x, F + .03, .14]], .017, matte(0xb3261e)); q.box('channel', [x - .05, F + .04, -.45, x + .05, F + .06, .45], STEEL, 0, METAL); } q.tube('cross', [[-.24, F + .7, -.1], [.24, F + .7, -.1]], .015, matte(0xb3261e)); });
  s('spare', 'mounted_spare_tire', (q) => { q.box('arm', [-.05, F, -.05, .05, F + .62, .05], RAIL, .008); q.lathe('tyre', 'z', [0, F + .5, -.13], [[-.12, .27], [-.12, .37], [-.09, .39], [.09, .39], [.12, .37], [.12, .27]], 16, RUBBER); for (const s2 of [-1, 1]) q.lathe('disc', 'z', [0, F + .5, -.13], s2 > 0 ? [[.08, .28], [.05, .1], [.09, 0]] : [[-.09, 0], [-.05, .1], [-.08, .28]], 14, STEEL, METAL); for (let i = 0; i < 5; i++) { const a = (i * TAU) / 5; q.cyl('nut', 'z', [Math.cos(a) * .07, F + .5 + Math.sin(a) * .07, -.2], .012, .04, 6, CHROME); } });
  s('nose_plate', 'nose_plate', (q) => { q.box('toe', [-.26, .02, -.42, .26, .035, -.12], INOX, 0, METAL); q.box('back', [-.24, .02, -.13, .24, .3, -.115], INOX, 0, METAL); for (const x of [-.18, .18]) q.box('skid', [x - .02, .03, -.11, x + .02, .5, -.09], RUBBER); q.box('strap', [-.25, .62, -.13, .25, .66, -.12], matte(0xb3261e)); }, ANY);
  s('trashcan', 'integrated_trashcan', (q) => trashBin(q, F));
  s('mixer', 'drum_concrete_mix', (q) => { const O = matte(0xd98a2b); const m = q.sub([0, F + .44, 0], [-.5, 0, 0]); m.lathe('drum', 'z', [0, 0, 0], [[.3, 0], [.28, .18], [.08, .3], [-.12, .28], [-.34, .16], [-.34, .13]], 14, O); m.lathe('inside', 'z', [0, 0, 0], [[-.34, .14], [-.1, .2], [-.1, 0]], 14, GREY, { inside: true }); m.lathe('gear', 'z', [0, 0, .02], [[-.02, .3], [-.02, .325], [.02, .325], [.02, .3]], 20, RAIL); for (const s2 of [-1, 1]) q.tube('stand', [[s2 * .3, F, -.25], [s2 * .33, F + .45, 0], [s2 * .3, F, .25]], .02, RAIL); q.box('motor', [.33, F + .3, -.1, .46, F + .52, .14], GREY, .012); });
}
/** A two-wheeled bin's tub and lid from height y. */
export function trashBin(q, y, hex = 0x2e5a3a) {
  const G = grain(hex, .25, .1), D = grain(hex - 0x0a100c, .2, .08);
  q.hull('body', [[-.27, y, -.27], [.27, y, -.27], [-.27, y, .25], [.27, y, .25], [-.34, y + .84, -.36], [.34, y + .84, -.36], [-.34, y + .84, .33], [.34, y + .84, .33]], G);
  for (const x of [-.17, 0, .17]) q.hull('rib', [[x - .025, y + .05, -.27], [x + .025, y + .05, -.27], [x - .025, y + .72, -.35], [x + .025, y + .72, -.35], [x - .015, y + .05, -.29], [x + .015, y + .05, -.29], [x - .015, y + .72, -.37], [x + .015, y + .72, -.37]], D);
  q.box('rim', [-.36, y + .81, -.38, .36, y + .87, .35], D, .012); q.hull('lid', [[-.36, y + .87, -.4], [.36, y + .87, -.4], [-.36, y + .87, .36], [.36, y + .87, .36], [-.3, y + .94, -.32], [.3, y + .94, -.32], [-.32, y + .96, .3], [.32, y + .96, .3]], G);
  q.tube('handle', [[-.27, y + .84, .34], [-.27, y + .88, .43], [.27, y + .88, .43], [.27, y + .84, .34]], .018, D); q.box('label', [-.13, y + .5, -.352, .13, y + .62, -.325], WHITE);
}

function living(shelf) {
  const s = (name, ids, draw, o) => shelf(name, 'tile')(name, ids, draw, o);
  s('bed', 'bed', (q) => {
    // One tile of bed; two joined end to end sleep a grown person. The pillow is on the first.
    q.box('base', [-.46, F, -H, .46, F + .14, H], OAK); q.box('mattress', [-.45, F + .14, -H + .003, .45, F + .31, H - .003], WHITE, .035);
    const B = cloth(0x4f6b86); q.hull('blanket', [[-.47, F + .16, -.12], [.47, F + .16, -.12], [-.47, F + .16, .498], [.47, F + .16, .498], [-.455, F + .33, -.1], [.455, F + .33, -.1], [-.455, F + .33, .498], [.455, F + .33, .498]], B); q.box('fold', [-.468, F + .3, -.2, .468, F + .34, -.1], WHITE, .012); q.box('pillow', [-.3, F + .3, -.46, .3, F + .4, -.22], CREAM, .04);
  });
  const table = (q, top, leg, { y = F + .7, w = .47 } = {}) => { q.box('top', [-w, y, -w, w, y + .035, w], top, .008); for (const x of [-w + .06, w - .06]) for (const z of [-w + .06, w - .06]) q.hull('leg', [[x - .03, y, z - .03], [x + .03, y, z - .03], [x - .03, y, z + .03], [x + .03, y, z + .03], [x - .018, F, z - .018], [x + .018, F, z - .018], [x - .018, F, z + .018], [x + .018, F, z + .018]], leg); };
  s('table', 'veh_table', (q) => { const M = grain(0x5a2f22, .35, .09); table(q, M, M); q.box('apron', [-.4, F + .61, -.4, .4, F + .7, .4], M); q.box('inlay', [-.36, F + .735, -.36, .36, F + .738, .36], matte(0x7a4632)); q.box('runner', [-.47, F + .7355, -.12, .47, F + .741, .12], cloth(0xd9d3bf)); });
  s('table-wood', 'veh_table_wood', (q) => { table(q, OAK, DARK); for (let i = 1; i < 4; i++) q.box('gap', [-.47, F + .7352, -.47 + i * .235 - .004, .47, F + .737, -.47 + i * .235 + .004], DARK); for (const z of [-.41, .41]) q.box('stretcher', [-.4, F + .18, z - .015, .4, F + .24, z + .015], OAK); q.box('stretcher', [-.03, F + .185, -.4, .03, F + .235, .4], OAK); });
  s('table-folding', 'veh_table_foldable', (q) => { q.box('top', [-.45, F + .62, -.45, .45, F + .645, -.004], PALE); q.box('top', [-.45, F + .62, .004, .45, F + .645, .45], PALE); for (const x of [-.38, .38]) { q.tube('leg', [[x, F, -.36], [x, F + .62, .32]], .018, OAK, { n: 4 }); q.tube('leg', [[x, F, .36], [x, F + .62, -.32]], .018, OAK, { n: 4 }); q.box('hinge', [x - .04, F + .645, -.03, x + .04, F + .65, .03], CHROME); } });
  s('kitchen', 'veh_tools_kitchen', (q) => {
    // Counter, two burners, sink with a faucet, a hood on posts, pans.
    q.box('counter', [-.48, F, -.42, .48, F + .8, .36], WHITE, .01); q.box('top', [-.5, F + .8, -.45, .5, F + .84, .4], INOX, .008, METAL); q.box('toe', [-.46, F, -.425, .46, F + .07, -.38], BLACK);
    for (const [x0, x1] of [[-.45, -.02], [.02, .45]]) { q.box('leaf', [x0, F + .1, -.435, x1, F + .72, -.42], CREAM, .005); q.box('pull', [x0 < 0 ? x1 - .06 : x0 + .03, F + .5, -.455, x0 < 0 ? x1 - .03 : x0 + .06, F + .66, -.437], CHROME, 0, METAL); }
    q.box('hob', [-.44, F + .84, -.32, -.02, F + .85, .28], BLACK); for (const z of [-.16, .12]) { q.cyl('burner', 'y', [-.23, F + .857, z], .085, .014, 10, GREY); q.cyl('flame-ring', 'y', [-.23, F + .867, z], .045, .012, 8, RAIL); }
    q.box('sink', [.08, F + .835, -.3, .42, F + .842, .18], BLACK); q.box('sink-in', [.1, F + .843, -.28, .4, F + .845, .16], GREY); q.tube('faucet', [[.25, F + .84, .25], [.25, F + 1.06, .25], [.25, F + 1.09, .18], [.25, F + 1.05, .1]], .013, CHROME, METAL); q.box('tap', [.31, F + .84, .23, .34, F + .89, .27], CHROME);
    for (const x of [-.46, .46]) q.box('post', [x - .015, F + .84, .34, x + .015, F + 1.45, .37], STEEL, 0, METAL); q.hull('hood', [[-.48, F + 1.28, -.2], [.02, F + 1.28, -.2], [-.48, F + 1.28, .37], [.02, F + 1.28, .37], [-.38, F + 1.47, .05], [-.1, F + 1.47, .05], [-.38, F + 1.47, .37], [-.1, F + 1.47, .37]], INOX, METAL); q.box('shelf', [.02, F + 1.2, .18, .48, F + 1.22, .37], INOX, 0, METAL);
    for (const [x, r] of [[.12, .05], [.24, .06], [.37, .045]]) q.cyl('jar', 'y', [x, F + 1.27, .28], r, .1, 8, [matte(0xb3261e), CREAM, OAK][Math.round(x * 4) % 3]); q.lathe('pan', 'y', [-.23, F + .875, .12], [[0, 0], [0, .08], [.05, .1]], 10, BLACK); q.tube('pan-handle', [[-.14, F + .92, .12], [.0, F + .93, .1]], .01, BLACK, { n: 4 });
  });
  const vise = (q, x, y, z) => { const R = grain(0x3f5f86, .3, .08); q.box('vise-base', [x - .05, y, z - .06, x + .05, y + .05, z + .06], R, .008); q.box('jaw', [x - .055, y + .05, z - .02, x + .055, y + .12, z + .02], R, .008); q.box('jaw', [x - .055, y + .05, z - .11, x + .055, y + .12, z - .07], R, .008); q.tube('screw', [[x, y + .07, z + .02], [x, y + .07, z - .17]], .012, CHROME); q.tube('bar', [[x - .06, y + .07, z - .16], [x + .06, y + .07, z - .16]], .007, CHROME, { n: 4 }); };
  const benchOf = (q) => { q.box('top', [-.5, F + .74, -.4, .5, F + .79, .38], OAK, .008); for (const x of [-.45, .45]) for (const z of [-.34, .32]) q.box('leg', [x - .03, F, z - .03, x + .03, F + .74, z + .03], RAIL); q.box('shelf', [-.46, F + .16, -.34, .46, F + .19, .33], GREY); q.box('back', [-.5, F + .79, .35, .5, F + 1.25, .38], GREY); };
  s('workbench', 'workbench workbench_with_recharger', (q) => { benchOf(q); vise(q, -.34, F + .79, -.32); q.box('toolbox', [-.3, F + .19, -.2, .12, F + .38, .06], RED, .015); q.tube('toolbox-grip', [[-.2, F + .38, -.07], [-.2, F + .42, -.07], [.02, F + .42, -.07], [.02, F + .38, -.07]], .009, BLACK, { n: 4 }); for (const [x, l, p] of [[-.38, .22, CHROME], [-.28, .28, CHROME], [-.18, .2, matte(0xd98a2b)], [-.08, .25, CHROME]]) { q.box('tool', [x - .012, F + 1.18 - l, .33, x + .012, F + 1.18, .35], p); q.box('peg', [x - .025, F + 1.16, .325, x + .025, F + 1.19, .35], STEEL); } q.lathe('saw', 'z', [.25, F + 1.03, .34], [[-.006, 0], [-.006, .1], [.006, .1], [.006, 0]], 12, INOX, METAL); });
  s('charger', 'workbench_with_recharger', (q) => { q.box('charger', [.12, F + .79, -.1, .44, F + .93, .16], matte(0xd2a02e), .015); for (const x of [.2, .34]) q.box('cell', [x - .045, F + .93, -.04, x + .045, F + 1.0, .1], BLACK, .008); lamp(q, 'led', [.26, F + .9, -.106, .3, F + .92, -.098], 0x58d070); }, ANY);
  s('workshop', 'veh_tools_workshop', (q) => {
    benchOf(q); vise(q, -.34, F + .79, -.32);
    for (let i = 0; i < 3; i++) { q.box('drawer', [.06, F + .22 + i * .165, -.37, .44, F + .37 + i * .165, .3], RED, .006); q.box('pull', [.16, F + .29 + i * .165, -.39, .34, F + .31 + i * .165, -.37], CHROME, 0, METAL); }
    q.box('welder', [-.38, F + .19, -.22, -.08, F + .44, .16], matte(0x3f6fa5), .02); q.decal('vents', [[-.34, F + .24, -.223], [-.12, F + .24, -.223], [-.12, F + .33, -.223], [-.34, F + .33, -.223]], [0, 0, -1], louvres); q.tube('lead', [[-.1, F + .3, -.23], [.0, F + .22, -.33], [-.02, F + .74, -.42]], .01, BLACK, { n: 5 });
    q.box('press-post', [.27, F + .79, .16, .32, F + 1.3, .21], STEEL, 0, METAL); q.box('press-head', [.21, F + 1.16, -.1, .38, F + 1.32, .24], grain(0x2f5f4a), .02); q.cyl('chuck', 'y', [.295, F + 1.1, -.02], .025, .14, 8, CHROME, METAL); q.box('press-foot', [.18, F + .79, -.12, .41, F + .82, .22], RAIL, .005);
    for (const x of [-.3, -.2, -.1, .0]) q.box('tool', [x - .012, F + .96, .33, x + .012, F + 1.18, .35], x === -.1 ? matte(0xd98a2b) : CHROME);
  });
}

function goods(shelf) {
  const s = (name, ids, draw, o) => shelf(name, 'tile')(name, ids, draw, o);
  const fridge = (w, h, paint, { split = .68, frost } = {}) => (q) => {
    q.box('cabinet', [-w, F + .03, -w * .85, w, F + h, w * .95], paint, .015); q.box('foot', [-w + .02, F, -w * .8, w - .02, F + .03, w * .9], BLACK);
    doorOf(q, [-w, F + .05, w, F + (split ? h * split - .008 : h - .01)], -w * .86, paint); if (split) doorOf(q, [-w, F + h * split + .008, w, F + h - .01], -w * .86, paint);
    if (frost) q.box('badge', [w * .3, F + h - .09, -w * .86 - .04, w * .75, F + h - .06, -w * .86 - .034], matte(frost));
    q.decal('coil', [[-w * .8, F + .1, w * .955], [w * .8, F + .1, w * .955], [w * .8, F + h * .8, w * .955], [-w * .8, F + h * .8, w * .955]], [0, 0, 1], louvres);
  };
  s('minifridge', 'minifridge', fridge(.27, .62, WHITE, { split: 0, frost: 0x3f8fb0 })); s('minifreezer', 'minifreezer', fridge(.27, .62, INOX, { split: 0, frost: 0x2f5fc8 }));
  s('fridge', 'big_portable_fridge', (q) => { fridge(.45, 1.1, INOX, { split: 0, frost: 0x3f8fb0 })(q); for (const y of [F + .3, F + .85]) for (const x of [-.46, .46]) q.box('bumper', [x - .015, y, -.36, x + .015, y + .06, .4], BLACK); lamp(q, 'readout', [-.3, F + 1.0, -.43, -.14, F + 1.05, -.424], 0x4fb8e8); });
  s('freezer', 'big_portable_freezer', (q) => { fridge(.45, 1.1, WHITE, { split: 0, frost: 0x2f5fc8 })(q); for (const y of [F + .3, F + .85]) for (const x of [-.46, .46]) q.box('bumper', [x - .015, y, -.36, x + .015, y + .06, .4], matte(0x2f5fc8)); for (let i = 0; i < 3; i++) { const a = (i * Math.PI) / 3; q.tube('flake', [[Math.cos(a) * .09, F + .8 + Math.sin(a) * .09, -.426], [-Math.cos(a) * .09, F + .8 - Math.sin(a) * .09, -.426]], .009, matte(0x2f5fc8), { n: 4 }); } });
  s('chest', 'chest_minifreezer', (q) => chestFreezer(q, F));
  const front = (w, h, d, paint) => (q) => { q.box('cabinet', [-w, F, -d, w, F + h, d], paint, .012); q.box('panel', [-w + .01, F + h - .13, -d - .012, w - .01, F + h - .015, -d], CREAM, .004); };
  s('washer', 'washing_machine', (q) => { front(.31, .85, .3, WHITE)(q); q.lathe('ring', 'z', [0, F + .4, -.3], [[-.05, .15], [-.05, .2], [0, .22]].map(([t, r]) => [t, r]), 16, CHROME, METAL); q.lathe('glass', 'z', [0, F + .4, -.3], [[-.02, 0], [-.045, .1], [-.05, .155]].reverse(), 14, DARKGLASS, { inside: true }); q.cyl('knob', 'z', [.2, F + .78, -.33], .035, .03, 10, CHROME, METAL); lamp(q, 'readout', [-.04, F + .76, -.316, .1, F + .8, -.311], 0x4fb8e8); q.box('drawer', [-.28, F + .735, -.32, -.1, F + .82, -.31], WHITE); });
  s('dishwasher', 'dishwasher', (q) => { front(.31, .85, .3, INOX)(q); q.box('door', [-.29, F + .08, -.325, .29, F + .7, -.3], INOX, .01, METAL); q.box('handle', [-.22, F + .62, -.36, .22, F + .645, -.34], CHROME, 0, METAL); for (const x of [-.2, .2]) q.box('stand', [x - .01, F + .625, -.345, x + .01, F + .64, -.32], CHROME); for (let i = 0; i < 4; i++) q.box('button', [-.24 + i * .05, F + .76, -.32, -.21 + i * .05, F + .785, -.31], BLACK); lamp(q, 'led', [.2, F + .765, -.32, .23, F + .78, -.311], 0x58d070); });
  s('autoclave', 'autoclave', (q) => { q.box('stand', [-.33, F, -.28, .33, F + .3, .3], GREY, .012); q.lathe('vessel', 'z', [0, F + .55, 0], [[-.3, 0], [-.3, .25], [.34, .25], [.34, 0]], 18, INOX, METAL); q.lathe('door', 'z', [0, F + .55, -.3], [[-.07, 0], [-.05, .2], [0, .27]], 18, CHROME, METAL); q.tube('wheel', round(12, .12).map(([x, y]) => [x, F + .55 + y, -.42]), .011, BLACK, { closed: true, n: 5 }); for (const a of [0, 1.05, 2.1]) q.tube('spoke', [[Math.cos(a) * .12, F + .55 + Math.sin(a) * .12, -.42], [-Math.cos(a) * .12, F + .55 - Math.sin(a) * .12, -.42]], .008, STEEL, { n: 4 }); q.cyl('gauge', 'z', [.22, F + .85, -.2], .045, .04, 10, WHITE); q.tube('pipe', [[.22, F + .72, -.18], [.22, F + .81, -.18]], .012, CHROME); });
  s('forge', 'veh_forge', (q) => { q.box('hearth', [-.42, F + .1, -.38, .42, F + .6, .38], grain(0x4a4d51, .4, .12), .02); for (const x of [-.36, .36]) for (const z of [-.32, .32]) q.box('leg', [x - .035, F, z - .035, x + .035, F + .1, z + .035], RAIL); q.box('rim', [-.44, F + .58, -.4, .44, F + .64, .4], RAIL, .01); lamp(q, 'fire', [-.26, F + .635, -.22, .26, F + .648, .22], 0xf0702a); for (let i = 0; i < 7; i++) q.sub([-.2 + (i % 3) * .19, F + .65, -.14 + Math.floor(i / 3) * .13], [i, i, i]).box('coal', [-.05, -.03, -.05, .05, .03, .05], i % 2 ? matte(0x3a2420) : matte(0x1d1e20), .015); q.hull('hood', [[-.42, F + 1.0, .02], [.42, F + 1.0, .02], [-.42, F + 1.0, .4], [.42, F + 1.0, .4], [-.12, F + 1.3, .2], [.12, F + 1.3, .2], [-.12, F + 1.3, .4], [.12, F + 1.3, .4]], RAIL); for (const x of [-.4, .4]) q.box('post', [x - .02, F + .64, .35, x + .02, F + 1.0, .39], RAIL); lamp(q, 'mouth', [-.2, F + .25, -.386, .2, F + .4, -.379], 0xf0a03a); q.box('switch', [.27, F + .25, -.4, .38, F + .45, -.38], matte(0xd2a02e)); });
  s('kiln', 'veh_kiln', (q) => { const B = grain(0x9c5f45, .5, .14); q.box('body', [-.4, F + .08, -.36, .4, F + .86, .38], B, .02); for (const y of [F + .16, F + .74]) q.box('band', [-.41, y, -.37, .41, y + .05, .39], STEEL, 0, METAL); q.box('door', [-.27, F + .24, -.4, .27, F + .7, -.36], RAIL, .012); lamp(q, 'peep', [-.05, F + .46, -.406, .05, F + .54, -.399], 0xf0a03a); q.box('box', [.41, F + .3, -.2, .49, F + .62, .1], GREY, .008); for (const x of [-.34, .34]) q.box('foot', [x - .05, F, -.32, x + .05, F + .08, .34], RAIL); q.cyl('vent', 'y', [0, F + .92, .15], .07, .14, 10, RAIL); });
  s('recharge', 'recharge_station', (q) => { q.box('rack', [.2, F + .52, .16, .48, F + .82, .48], BLACK, .012); for (let i = 0; i < 3; i++) { q.box('bay', [.225, F + .55 + i * .085, .15, .4, F + .615 + i * .085, .162], GREY); lamp(q, 'led', [.42, F + .57 + i * .085, .15, .45, F + .59 + i * .085, .158], i === 1 ? 0xf0a03a : 0x58d070); } q.box('stripe', [.2, F + .8, .155, .48, F + .815, .165], matte(0xd2a02e)); }, ANY);
  s('battery-charger', 'battery_charger', (q) => { q.box('case', [.28, F + .52, .22, .48, F + .62, .44], matte(0xd2a02e), .012); q.box('slot', [.31, F + .62, .26, .45, F + .63, .4], BLACK); lamp(q, 'led', [.3, F + .56, .212, .33, F + .58, .221], 0x58d070); }, ANY);
  s('purifier', 'water_purifier', (q) => { q.cyl('filter', 'y', [-.36, F + .74, .34], .08, .4, 12, matte(0x4f8fc0)); q.cyl('cap', 'y', [-.36, F + .97, .34], .09, .07, 12, WHITE); q.box('bracket', [-.48, F + .6, .42, -.24, F + .9, .45], STEEL, 0, METAL); q.tube('hose', [[-.36, F + 1.0, .34], [-.24, F + 1.02, .32], [-.22, F + .5, .32]], .012, matte(0x9fc4d8), { n: 5 }); }, ANY);
  s('faucet', 'water_faucet', (q) => { q.tube('pipe', [[-.38, F, -.38], [-.38, F + .62, -.38], [-.38, F + .66, -.44], [-.38, F + .6, -.5]], .016, CHROME, METAL); q.tube('tap', [[-.43, F + .68, -.4], [-.33, F + .68, -.4]], .01, RED); q.box('foot', [-.43, F, -.43, -.33, F + .015, -.33], STEEL); }, ANY);
  s('towels', 'towel_hanger', (q) => { q.tube('rail', [[-.44, F + 1.05, .44], [.0, F + 1.05, .44]], .012, CHROME, METAL); for (const x of [-.44, 0]) q.tube('stay', [[x, F, .44], [x, F + 1.05, .44]], .012, CHROME, METAL); for (const [x, c] of [[-.33, 0x4f86a8], [-.12, 0xd9d3bf]]) for (const z of [.42, .46]) q.box('towel', [x - .08, F + (z < .44 ? .5 : .62), z - .008, x + .08, F + 1.062, z + .008], cloth(c)); }, ANY);
}
/** An ice-cream vendor's freezer: a chest with sliding glass lids, from height y. */
export function chestFreezer(q, y, { w = .44, d = .33, h = .62, paint = WHITE } = {}) {
  q.box('chest', [-w, y, -d, w, y + h, d], paint, .02); q.box('rim', [-w - .01, y + h, -d - .01, w + .01, y + h + .035, d + .01], INOX, .008, METAL);
  for (const s of [-1, 1]) { q.box('lid', [s * .01, y + h + .035 + (s > 0 ? .012 : 0), -d + .03, s * (w - .02), y + h + .045 + (s > 0 ? .012 : 0), d - .03], matte(0x9fc4d8)); q.box('pull', [s * .05 - .012, y + h + .05, -.1, s * .05 + .012, y + h + .075, .1], BLACK); }
  q.box('band', [-w - .003, y + h * .55, -d - .003, w + .003, y + h * .7, d + .003], matte(0x3f8fb0)); q.decal('louvre', [[-w * .6, y + .05, -d - .004], [w * .6, y + .05, -d - .004], [w * .6, y + .17, -d - .004], [-w * .6, y + .17, -d - .004]], [0, 0, -1], louvres);
}

function stalls(shelf) {
  const s = (name, ids, draw, o) => shelf(name, 'tile')(name, ids, draw, o);
  s('stall', 'livestock_stall', (q) => {
    // Padded rails on both sides, straw, a tie bar in front and a tail bar.
    q.box('mat', [-H, F, -H, H, F + .015, H], RUBBER); const straw = grain(0xc9a95a, .6, .14); for (let i = 0; i < 12; i++) q.sub([Math.sin(i * 5.1) * .34, F + .025, Math.cos(i * 3.7) * .38], [0, i * 1.3, .1]).box('straw', [-.13, -.012, -.045, .13, .016, .045], straw);
    for (const x of [-.47, .47]) { for (const y of [F + .35, F + .68, F + 1.02]) q.tube('rail', [[x, y, -H], [x, y, H]], .022, STEEL, METAL); for (const z of [-.46, .46]) q.tube('post', [[x, F, z], [x, F + 1.1, z]], .026, STEEL, METAL); q.box('pad', [x - Math.sign(x) * .05, F + .62, -.4, x - Math.sign(x) * .02, F + .98, .4], grain(0x7a4b30, .25, .08), .012); }
    q.tube('breast-bar', [[-.47, F + .86, -.46], [.47, F + .86, -.46]], .03, matte(0xb3261e)); q.box('manger', [-.3, F + .5, -.49, .3, F + .72, -.36], GREY, .02);
  });
  s('compartment', 'animal_compartment', (q) => {
    // Two stacked cages behind barred doors.
    q.box('floor', [-.47, F, -.45, .47, F + .03, .45], GREY); for (const y of [F + .5, F + .99]) q.box('deck', [-.47, y, -.45, .47, y + .025, .45], GREY); for (const x of [-.47, .445]) q.box('side', [x, F + .03, -.45, x + .025, F + .99, .45], GREY); q.box('back', [-.445, F + .03, .425, .445, F + .99, .45], GREY);
    for (const y of [F + .03, F + .525]) { for (let i = 0; i < 9; i++) q.box('bar', [-.43 + i * .1075 - .006, y, -.45, -.43 + i * .1075 + .006, y + .465, -.438], CHROME, 0, METAL); q.box('frame', [-.445, y + .2, -.456, .445, y + .225, -.436], STEEL, 0, METAL); q.box('latch', [.3, y + .17, -.475, .38, y + .25, -.45], matte(0xb3261e)); q.box('bedding', [-.44, y, -.42, .44, y + .03, .42], cloth(0x8f8a78)); }
  });
}

/** Robot steering gear, the perambulator, water wheels and the like. */
function odd(shelf) {
  const s = (name, ids, draw, o, place = 'tile') => shelf(name, place)(name, ids, draw, o);
  s('robot', 'robot_controls', (q) => { q.box('cabinet', [-.3, F, -.28, .3, F + .62, .28], WHITE, .02); q.box('visor', [-.24, F + .4, -.292, .24, F + .54, -.276], BLACK, .006); for (const x of [-.1, .1]) q.cyl('eye', 'z', [x, F + .47, -.296], .032, .012, 10, matte(0x4fb8e8), GLOW); q.decal('vents', [[-.2, F + .1, -.283], [.2, F + .1, -.283], [.2, F + .3, -.283], [-.2, F + .3, -.283]], [0, 0, -1], louvres); q.tube('servo', [[.2, F + .62, 0], [.2, F + .78, -.05], [0, F + .84, -.2]], .022, GREY); q.cyl('joint', 'x', [.2, F + .78, -.05], .04, .07, 10, matte(0xd98a2b)); q.box('beacon', [-.2, F + .62, .1, -.12, F + .7, .18], matte(0xd98a2b), .015); });
  s('perambulator', 'dimensional_perambulator', (q) => { const C = grain(0xb08a45, .3, .1); q.box('plinth', [-.3, F, -.3, .3, F + .16, .3], BLACK, .03); for (let i = 0; i < 3; i++) { const m = q.sub([0, F + .72, 0], [i * 1.05, i * .7, i * 1.4]); m.tube('ring', round(20, .36 - i * .07).map(([x, y]) => [x, y, 0]), .018, [C, CHROME, C][i], { closed: true, n: 5, ...METAL }); } q.lathe('core', 'y', [0, F + .72, 0], [[-.12, 0], [-.07, .09], [.07, .09], [.12, 0]], 8, matte(0x8f5fe0), GLOW); for (const a of [.8, 2.4, 3.9, 5.5]) q.tube('strut', [[Math.cos(a) * .24, F + .14, Math.sin(a) * .24], [Math.cos(a) * .33, F + .45, Math.sin(a) * .33]], .02, C, METAL); }, { bend: .03 });
  const waterWheel = (r, w) => (q) => { const n = 12; for (const s2 of [-1, 1]) q.lathe('rim', 'x', [s2 * w, r, 0], [[-.025, r * .8], [-.025, r * .97], [.025, r * .97], [.025, r * .8], [-.025, r * .8]], 20, OAK); for (let i = 0; i < n; i++) { const a = (i * TAU) / n, c = Math.cos(a), d = Math.sin(a); q.tube('spoke', [[0, r, 0], [0, r + c * r * .85, d * r * .85]], .022, DARK, { n: 4, caps: false }); q.hull('paddle', [-w, w].flatMap((x) => [[x, r + c * r * .78 - d * .012, d * r * .78 + c * .012], [x, r + c * r * .78 + d * .012, d * r * .78 - c * .012], [x, r + c * r - d * .012, d * r + c * .012], [x, r + c * r + d * .012, d * r - c * .012]]), PALE); } q.cyl('axle', 'x', [0, r, 0], .05, w * 2 + .2, 8, RAIL, METAL); };
  s('water-wheel', 'water_wheel', waterWheel(.7, .35), undefined, 'ground'); s('water-wheel-xl', 'xl_water_wheel', waterWheel(1.25, .45), undefined, 'ground');
}

export function cargoParts(shelf) { floors(shelf); boxes(shelf); living(shelf); goods(shelf); stalls(shelf); odd(shelf); }
