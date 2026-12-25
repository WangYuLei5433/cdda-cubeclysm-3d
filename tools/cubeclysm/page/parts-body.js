// Parts library, the body: frames, boards, doors, glass, roofs, plating, boat hulls. Panels stand
// on the front edge of the tile (z = −.5) and are mitred, so two of them meet at a corner; every
// roof is a full tile with ribs running fore and aft, so roofs join into one.
import { layers } from './props.js';
import { fill } from './paint.js';
import { V } from './lowpoly.js';
import { ANY, CARPET, CHROME, COAT, DOORS, FLOOR, LINER, RAIL, RUBBER, STEEL, TRIM } from './vehicle-core.js';
import { METAL, cloth, grain, matte, mesh, rusty, wood } from './parts-kit.js';

const Y0 = .2, Y1 = 1.79, LOW = 1.0, H = .5, T = .045; // panels: foot, top under the roof, top of a half board, thickness
const PALE = wood(0xb08a58), OAK = wood(0x8a6238), DARKWOOD = wood(0x6b4a2c), CANVAS = cloth(0xb3a98c);
const CHEQUER = grain(0x7b8086, .45, .1), DARK = grain(0x3b3e43);

/** A mitred slab on the tile's front edge between heights y0 and y1. */
const slab = (q, name, y0, y1, paint, { z = -H, t = T, w = H, o } = {}) => q.hull(name, [y0, y1].flatMap((y) => [[-w, y, z], [w, y, z], [-w + t, y, z + t], [w - t, y, z + t]]), paint, o);
const rivet = (q, x, y, z = -H - .012, paint = TRIM) => q.box('rivet', [x - .013, y - .013, z, x + .013, y + .013, z + .014], paint);

// What every panel shares, so that a row of them reads as one body: a sill, a rub strip, a moulding
// under the shoulder, two swages above it, all at the same heights and running from edge to edge.
/** A strip along the panel, mitred round corners. */
const strip = (q, name, y0, y1, d, paint) => slab(q, name, y0, y1, paint, { z: -H - d, t: d + .01, w: H + d });
const lines = (q, y1) => {
  strip(q, 'sill', Y0, .285, .014, TRIM); strip(q, 'rub', .56, .6, .012, TRIM); strip(q, 'moulding', .93, .955, .01, TRIM);
  if (y1 > 1.2) for (const y of [1.2, 1.46]) strip(q, 'swage', y, y + .07, .01, COAT);
};
/** Sheet metal up to y1. */
function sheetMetal(q, y1) { slab(q, 'board', Y0, y1, COAT); lines(q, y1); }
/** A half board's rounded top edge; the bonnet lies level with it. */
const cap = (q, paint = COAT) => { slab(q, 'cap', LOW - .001, LOW + .02, paint, { z: -H - .008, t: T + .02, w: H + .008 }); };
/** Bolted armour plate over sheet metal. */
function plate(q, y1, paint = STEEL) {
  const b = y1 > 1.2 ? 1.16 : .91, z = -H - .03;
  q.hull('plate', [[-.47, .3, -H], [.47, .3, -H], [.47, b, -H], [-.47, b, -H], [-.45, .32, z], [.45, .32, z], [.45, b - .02, z], [-.45, b - .02, z]], paint, METAL);
  const at = [-.4, 0, .4].flatMap((x) => [.38, b - .07].map((y) => [x, y]));
  if (y1 > 1.2) { q.hull('plate', [[-.47, 1.19, -H], [.47, 1.19, -H], [.47, 1.72, -H], [-.47, 1.72, -H], [-.45, 1.21, z], [.45, 1.21, z], [.45, 1.7, z], [-.45, 1.7, z]], paint, METAL); for (const x of [-.4, 0, .4]) for (const y of [1.26, 1.65]) at.push([x, y]); }
  for (const [x, y] of at) rivet(q, x, y, z - .012);
}
function planked(q, y1) {
  const n = y1 > 1.2 ? 8 : 4, h = (y1 - Y0) / n;
  for (let i = 0; i < n; i++) slab(q, 'plank', Y0 + i * h + .006, Y0 + (i + 1) * h - .006, i % 2 ? PALE : OAK, { t: .035 });
  for (const x of [-.36, .36]) q.box('batten', [x - .045, Y0, -H - .022, x + .045, y1, -H], DARKWOOD);
}
/** Cloth hung over the tile's edge, in soft folds. */
function hung(q, y0, y1, paint, { x0 = -H, x1 = H, deep = .03, n = 10, z = -H + .03 } = {}) {
  const row = (y, k) => Array.from({ length: n + 1 }, (_, i) => V(x0 + ((x1 - x0) * i) / n, y, z + (i % n === 0 ? 0 : (i % 2 ? deep : -deep) * k)));
  q.skin('cloth', [row(y0, 1.2), row((y0 + y1) / 2, 1), row(y1, .3)], V(0, 0, -1), paint, { inner: paint, thick: .006 });
}

function frames(shelf) {
  const floor = (q, paint, o) => q.box('floor', [-H, FLOOR - .01, -H, H, FLOOR, H], paint, 0, o); // thin, so that its edge does not cross the wheels
  shelf('frame', 'tile')('frame', 'frame frame_concrete_mix', (q) => {
    floor(q, CHEQUER);
    for (const x of [-.32, .32]) q.box('rail', [x - .045, .195, -H, x + .045, FLOOR - .01, H], RAIL, 0, METAL);
    for (const z of [-.3, .3]) q.box('cross', [-.32, .205, z - .03, .32, FLOOR - .01, z + .03], RAIL);
  }, { bend: .02 });
  shelf('hdframe', 'tile')('frame', 'hdframe', (q) => {
    floor(q, grain(0x5d6268, .4, .1));
    for (const x of [-.32, .32]) { q.box('web', [x - .02, .13, -H, x + .02, FLOOR - .03, H], DARK, 0, METAL); q.box('flange', [x - .075, .1, -H, x + .075, .135, H], DARK, 0, METAL); }
    for (const z of [-.33, 0, .33]) q.box('cross', [-H, .15, z - .035, H, FLOOR - .03, z + .035], RAIL);
    for (const x of [-.42, .42]) for (const z of [-.42, .42]) q.box('bolt', [x - .025, FLOOR, z - .025, x + .025, FLOOR + .012, z + .025], CHROME, 0, METAL);
  }, { bend: .015 });
  shelf('improvised_frame', 'tile')('frame', 'improvised_frame', (q) => {
    q.box('floor', [-H, FLOOR - .025, -H, .06, FLOOR - .004, H], rusty(0x6d6a64)); q.box('floor-2', [.02, FLOOR - .02, -H, H, FLOOR, H], CHEQUER);
    for (const [x, p] of [[-.36, rusty(0x55524c)], [.3, RAIL]]) q.box('rail', [x - .04, .15, -H, x + .04, FLOOR - .025, H], p, 0, METAL);
    q.box('angle', [-H, .17, -.06, H, FLOOR - .025, .02], rusty(0x5d574e));
    for (const z of [-.35, -.1, .2, .4]) q.box('weld', [.03, FLOOR, z, .08, FLOOR + .01, z + .09], RAIL);
  }, { bend: .02 });
  const pipe = (q, paint, r = .017) => {
    q.tube('hoop', [[-.47, .23, -.47], [.47, .23, -.47], [.47, .23, .47], [-.47, .23, .47]], r, paint, { closed: true, ...METAL });
    for (const [x, z] of [[-.47, 0], [.47, 0], [0, -.47], [0, .47]]) q.tube('stub', x ? [[x, .23, 0], [Math.sign(x) * H, .23, 0]] : [[0, .23, z], [0, .23, Math.sign(z) * H]], r, paint, METAL);
    for (const z of [-.16, .16]) q.tube('rung', [[-.47, .23, z], [.47, .23, z]], r * .8, paint, METAL);
  };
  shelf('xlframe', 'tile')('frame', 'xlframe', (q) => { pipe(q, STEEL); q.box('tray', [-.46, .246, -.46, .46, FLOOR, .46], grain(0xa3a8ac)); }, { bend: .03 });
  shelf('folding_frame', 'tile')('frame', 'folding_frame foldxlframe folding_wooden_frame', (q) => {
    pipe(q, CHROME, .014);
    for (const s of [-1, 1]) { q.tube('scissor', [[s * .4, .1, -.4], [s * .4, .25, .4]], .012, STEEL, METAL); q.tube('scissor', [[s * .4, .1, .4], [s * .4, .25, -.4]], .012, STEEL, METAL); }
    q.box('slats', [-.45, .246, -.45, .45, .262, -.02], cloth(0x4b5563)); q.box('slats', [-.45, .246, .02, .45, .262, .45], cloth(0x4b5563));
    for (const x of [-.47, .47]) q.cyl('hinge', 'x', [x, .23, 0], .032, .04, 8, matte(0xb3261e));
  }, { bend: .03 });
  const boards = (q, n, paints, y = FLOOR) => { for (let i = 0; i < n; i++) q.box('plank', [-H + (i + .03) / n, y - .035, -H, -H + (i + .97) / n, y, H], paints[i % paints.length]); };
  shelf('frame_wood', 'tile')('frame', 'frame_wood', (q) => {
    boards(q, 5, [PALE, OAK, PALE]);
    for (const x of [-.34, .34]) q.box('beam', [x - .05, .13, -H, x + .05, FLOOR - .035, H], DARKWOOD);
    for (const z of [-.3, .3]) q.box('cross', [-H, .16, z - .045, H, FLOOR - .035, z + .045], OAK);
  }, { bend: .025 });
  shelf('frame_wood_light', 'tile')('frame', 'frame_wood_light travois', (q) => {
    for (const x of [-.45, -.15, .15, .45]) q.tube('pole', [[x, .2, -H], [x + .01, .215, 0], [x, .2, H]], .022, PALE, { n: 5 });
    for (const z of [-.4, -.13, .13, .4]) { q.box('slat', [-.48, .222, z - .05, .48, .25, z + .05], OAK); for (const x of [-.45, .45]) q.box('lashing', [x - .035, .17, z - .03, x + .035, .258, z + .03], cloth(0xc9b98c)); }
  }, { bend: .03 });
  shelf('deck', 'tile')('frame', 'frame_wood_deck', (q) => {
    q.extrude('deck', 'y', [...Array.from({ length: 9 }, (_, i) => [Math.cos(Math.PI + (i * Math.PI) / 8) * .12, -.3 + Math.sin(Math.PI + (i * Math.PI) / 8) * .12]), ...Array.from({ length: 9 }, (_, i) => [Math.cos((i * Math.PI) / 8) * .12, .3 + Math.sin((i * Math.PI) / 8) * .12])], .11, .125, grain(0x2b2b2e), { edge: PALE });
  }, ANY);
  const handles = (q, paint, grip, r) => {
    for (const s of [-1, 1]) {
      q.tube('handle', [[s * .3, .2, -.45], [s * .3, .22, .1], [s * .3, .62, .36], [s * .28, .86, .5]], r, paint, { n: 6, ...(paint === STEEL ? METAL : {}) });
      q.tube('grip', [[s * .287, .78, .455], [s * .278, .885, .515]], r * 1.45, grip);
    }
    q.tube('brace', [[-.3, .22, .1], [.3, .22, .1]], r, paint); q.tube('brace', [[-.3, .2, -.42], [.3, .2, -.42]], r, paint);
    q.box('plate', [-.28, .215, -.42, .28, .235, .1], paint === STEEL ? CHEQUER : OAK);
  };
  shelf('frame_handle', 'tile')('handles', 'frame_handle', (q) => handles(q, STEEL, RUBBER, .018));
  shelf('frame_wood_handle', 'tile')('handles', 'frame_wood_handle frame_wood_light_handle', (q) => handles(q, PALE, cloth(0x6b4a2c), .024));
  shelf('cart_handle', 'tile')('handle', 'cart_handle', (q) => {
    q.tube('bar', [[-.28, .25, -.45], [-.28, .92, -.12], [.28, .92, -.12], [.28, .25, -.45]], .016, STEEL, METAL);
    q.tube('grip', [[-.24, .92, -.12], [.24, .92, -.12]], .026, matte(0xb3261e), { n: 8 });
  });
}

function boards(shelf) {
  for (const [name, y1, ids, heavy] of [['board', Y1, 'board stowboard hdboard hdstowboard', 'hdboard hdstowboard'], ['halfboard', LOW, 'halfboard hdhalfboard', 'hdhalfboard']]) {
    const look = shelf(name, 'edge');
    look('panel', ids, (q) => { sheetMetal(q, y1); if (y1 < 1.2) cap(q); });
    look('plate', heavy, (q) => plate(q, y1));
    if (y1 > 1.2) look('locker', 'stowboard hdstowboard', (q) => {
      const y = FLOOR + .02;
      q.box('locker', [-.42, y, -H + T, .42, 1.42, -H + .24], LINER, .015);
      for (const x of [-.21, .21]) { q.box('leaf', [x - .195, y + .04, -H + .24, x + .195, 1.38, -H + .255], grain(0x6f747a)); q.box('catch', [x - Math.sign(x) * .15 - .02, 1.16, -H + .255, x - Math.sign(x) * .15 + .02, 1.24, -H + .275], CHROME, 0, METAL); }
    });
  }
  shelf('xlhalfboard', 'edge')('panel', 'xlhalfboard', (q) => {
    q.tube('rail', [[-H, .985, -.48], [H, .985, -.48]], .02, STEEL, METAL);
    for (const x of [-.47, 0, .47]) q.tube('post', [[x, .24, -.475], [x, .98, -.475]], .014, STEEL, METAL);
    q.tube('rail', [[-H, .28, -.48], [H, .28, -.48]], .02, STEEL, METAL);
    slab(q, 'skin', .3, .965, COAT, { z: -H + .004, t: .012 });
    for (const y of [.5, .72]) strip(q, 'swage', y, y + .03, .003, COAT);
  });
  shelf('woodhalfboard', 'edge')('panel', 'woodhalfboard', (q) => { planked(q, LOW - .03); slab(q, 'cap', LOW - .03, LOW + .02, DARKWOOD, { z: -H - .025, t: .085, w: H + .025 }); });
  shelf('woodboard', 'edge')('panel', 'woodboard', (q) => planked(q, Y1));
  shelf('clothboard', 'edge')('panel', 'clothboard', (q) => {
    hung(q, .22, 1.76, CANVAS, { deep: .012, n: 6 });
    for (const x of [-.48, .48]) q.box('pole', [x - .02, .2, -.49, x + .02, Y1, -.45], PALE);
    q.box('rod', [-H, 1.74, -.49, H, Y1, -.45], PALE);
    for (let i = 0; i < 6; i++) q.box('lace', [-.44 + i * .165, 1.67, -.505, -.4 + i * .165, 1.79, -.445], cloth(0x6e6146));
  });
  shelf('counterweight', 'tile')('weight', 'counterweight', (q) => {
    q.hull('iron', [[-.48, .3, -.36], [.48, .3, -.36], [-.48, .3, .3], [.48, .3, .3], [-.48, .46, .48], [.48, .46, .48], [-.48, .86, .46], [.48, .86, .46], [-.46, 1.0, .3], [.46, 1.0, .3], [-.46, 1.0, -.36], [.46, 1.0, -.36]], COAT);
    q.box('slot', [-.2, .56, .44, .2, .72, .482], TRIM); q.cyl('pin', 'y', [0, .64, .47], .03, .22, 8, STEEL, METAL);
  }, { bend: .015 });
}

/** The fixed part of a doorway: two posts, a sill and a header; dark above the shoulder, like all the glass. */
function doorway(q, paint, { top = true, upper = paint === COAT ? TRIM : paint } = {}) {
  for (const s of [-1, 1]) {
    q.box('post', [s * H, Y0, -H, s * (H - .05), LOW, -H + .07], paint);
    if (top) q.box('pillar', [s * H, LOW, -H, s * (H - .05), Y1, -H + .07], upper);
  }
  q.box('sill', [-H, Y0, -H - (paint === COAT ? .014 : 0), H, FLOOR + .015, -H + .07], paint === COAT ? TRIM : paint);
  if (top) q.box('header', [-H + .05, Y1 - .06, -H, H - .05, Y1, -H + .07], upper);
}
const A = -.445, B = .445, D0 = FLOOR + .025, D1 = Y1 - .07, WIN = LOW; // a leaf: its sides, foot, head, window sill
function leaf(q, paint, glazed, { z = -H - .006, t = .055, win = WIN, frame = paint === COAT ? TRIM : paint, trim = paint === COAT } = {}) {
  const z1 = z + t;
  if (!glazed) q.box('leaf', [A, D0, z, B, D1, z1], paint, .012);
  else {
    q.box('leaf', [A, D0, z, B, win, z1], paint, .012);
    for (const x of [A, B - .05]) q.box('stile', [x, win, z, x + .05, D1, z1], frame);
    q.box('top', [A + .05, D1 - .05, z, B - .05, D1, z1], frame);
    const w = [[A + .05, win], [A + .05, D1 - .05], [B - .05, D1 - .05], [B - .05, win]].map(([x, y]) => V(x, y, z + .025));
    q.glass('window', w, [0, 0, -1]);
  }
  if (trim) { for (const [y0, y1] of [[.56, .6], [.93, .955]]) q.box('strip', [A, y0, -H - .014, B, y1, z + .01], TRIM); if (!glazed) for (const y of [1.2, 1.46]) q.box('swage', [A, y, -H - .012, B, y + .07, z + .01], COAT); }
}
const handle = (q, y = .9, z = -H - .006) => { q.box('escutcheon', [B - .17, y - .03, z - .012, B - .05, y + .03, z], TRIM); q.box('handle', [B - .16, y - .012, z - .035, B - .06, y + .012, z - .018], CHROME, 0, METAL); q.box('handle-in', [B - .15, y - .015, z + .055, B - .06, y + .015, z + .08], TRIM); };

function doors(shelf) {
  const steel = shelf('doorway', 'edge');
  steel('glazed', ['door', 'hddoor', 'door_sliding', 'hatchback_trunk'], (q) => doorway(q, COAT), ANY);
  steel('blank', DOORS.filter((id) => !/wood|cloth|^(hd)?door$|sliding/.test(id)), (q) => doorway(q, COAT, { upper: COAT }), ANY);
  shelf('doorway-wood', 'edge')('frame', 'door_wood door_wood_opaque', (q) => doorway(q, DARKWOOD), ANY);
  shelf('doorway-low', 'edge')('frame', 'door_trunk hddoor_trunk', (q) => doorway(q, COAT, { top: false }), ANY);
  // A hatch has round corners: gussets fill the doorway's square ones.
  shelf('doorway-hatch', 'edge')('gussets', 'hatch hatch_opaque hdhatch hdhatch_opaque', (q) => { for (const s of [-1, 1]) for (const [y, d] of [[FLOOR, 1], [Y1 - .06, -1]]) q.extrude('gusset', 'z', [[s * .45, y], [s * .27, y], [s * .45, y + d * .18]], -H + .005, -H + .035, COAT); }, ANY);
  const at = [A, 0, -H + .02], door = shelf('door', 'edge', { at, swing: ['y', 1.15] });
  const hinges = (q) => { for (const y of [.5, 1.4]) q.box('hinge', [A - .03, y, -H - .025, A + .05, y + .1, -H], TRIM); };
  door('glass', 'door hddoor', (q) => {
    leaf(q, COAT, true); hinges(q); handle(q, .87);
    q.box('armrest', [A + .1, .72, -H + .05, B - .12, .78, -H + .12], LINER, .012);
  });
  door('blank', 'door_opaque hddoor_opaque', (q) => {
    leaf(q, COAT, false); hinges(q); handle(q, .95);
  });
  door('heavy', 'hddoor hddoor_opaque', (q) => {
    q.box('plate', [A + .03, .32, -H - .045, B - .03, .8, -H - .005], STEEL, .012, METAL);
    for (const x of [-.36, .36]) for (const y of [.38, .74]) rivet(q, x, y, -H - .058);
  });
  door('heavy-bars', 'hddoor', (q) => {
    for (const x of [-.24, 0, .24]) q.box('bar', [x - .014, WIN + .01, -H - .03, x + .014, D1 - .02, -H - .008], RAIL, 0, METAL);
    q.box('bar', [A + .04, 1.32, -H - .034, B - .04, 1.36, -H - .01], RAIL, 0, METAL);
  });
  door('internal', 'door_internal', (q) => {
    leaf(q, grain(0xcfcabb, .2, .04), false, { t: .04 }); handle(q, .95);
    for (const [a, b] of [[.4, .85], [1.05, 1.6]]) q.box('field', [-.3, a, -H - .016, .3, b, -H - .004], grain(0xbdb7a6, .2, .04));
  });
  door('wood', 'door_wood', (q) => { leaf(q, PALE, true, { frame: OAK }); woodBraces(q, .94); });
  door('wood-blank', 'door_wood_opaque', (q) => { for (let i = 0; i < 5; i++) q.box('plank', [A + i * .178, D0, -H - .006, A + i * .178 + .17, D1, -H + .04], i % 2 ? PALE : OAK); woodBraces(q, 1.6); });
  function woodBraces(q, y) {
    for (const h of [.4, y - .1]) q.box('brace', [A + .02, h, -H - .03, B - .02, h + .09, -H - .004], DARKWOOD);
    for (const h of [.42, y - .08]) q.box('strap-hinge', [A - .02, h, -H - .042, A + .34, h + .045, -H - .028], DARK, 0, METAL);
    q.box('latch', [B - .15, .86, -H - .045, B - .03, .9, -H - .02], DARK, 0, METAL);
  }
  // A hatch: thick, round-cornered, dogged shut.
  door('hatch', 'hatch hatch_opaque hdhatch hdhatch_opaque', (q) => {
    const w = [[-.42, D0 + .1], [-.34, D0 + .02], [.34, D0 + .02], [.42, D0 + .1], [.42, D1 - .1], [.34, D1 - .02], [-.34, D1 - .02], [-.42, D1 - .1]];
    q.extrude('leaf', 'z', w, -H - .045, -H + .04, COAT);
    q.extrude('lip', 'z', w.map(([x, y]) => [x * .86, (y - 1) * .92 + 1]), -H - .062, -H - .04, COAT);
    hinges(q);
    q.tube('wheel', Array.from({ length: 10 }, (_, i) => [Math.cos(i * .628) * .1, .8 + Math.sin(i * .628) * .1, -H - .1]), .011, CHROME, { closed: true, n: 5, ...METAL });
    q.box('spoke', [-.1, .79, -H - .108, .1, .81, -H - .095], CHROME, 0, METAL); q.box('spoke', [-.01, .7, -H - .108, .01, .9, -H - .095], CHROME, 0, METAL); q.cyl('hub', 'z', [0, .8, -H - .085], .025, .05, 8, STEEL, METAL);
    for (const y of [.5, 1.45]) q.box('dog', [.33, y, -H - .08, .46, y + .05, -H - .05], STEEL, .008, METAL);
  });
  door('hatch-window', 'hatch hdhatch', (q) => {
    q.box('port-frame', [-.24, 1.12, -H - .075, .24, 1.52, -H - .055], TRIM, .02);
    q.glass('port', [[-.2, 1.16, -H - .078], [-.2, 1.48, -H - .078], [.2, 1.48, -H - .078], [.2, 1.16, -H - .078]], [0, 0, -1]);
  });
  door('hatch-heavy', 'hdhatch hdhatch_opaque', (q) => { for (const y of [.42, 1.0, 1.6]) { q.box('rib', [-.38, y, -H - .09, .38, y + .06, -H - .055], STEEL, .012, METAL); } });
  shelf('door', 'edge', { at: [.02, 0, -H + .02], swing: ['y', 0] })('sliding', 'door_sliding', (q) => {
    leaf(q, COAT, true, { z: -H - .035, t: .045, trim: false }); q.box('strip', [A, .56, -H - .042, B, .6, -H - .03], TRIM);
    q.box('rail', [-.45, 1.0 - .12, -H - .05, .45, .9, -H - .035], TRIM); q.box('pull', [.3, .62, -H - .055, .36, .84, -H - .035], CHROME, 0, METAL);
  });
  shelf('door', 'edge', { at: [.02, 0, -H + .02], swing: ['y', 0] })('shutter', 'door_shutter', (q) => {
    for (let i = 0; i < 14; i++) { const y = D0 + i * .101; q.hull('slat', [[A, y, -H + .03], [B, y, -H + .03], [A, y + .098, -H + .03], [B, y + .098, -H + .03], [A, y + .035, -H - .015], [B, y + .035, -H - .015], [A, y + .065, -H - .015], [B, y + .065, -H - .015]], COAT); }
    q.box('foot', [A, D0 - .02, -H - .02, B, D0 + .02, -H + .035], TRIM); q.box('grip', [-.1, .4, -H - .045, .1, .43, -H - .015], CHROME, 0, METAL);
  });
  // Tailgates: a short door falls open, a hatchback lifts.
  shelf('door', 'edge', { at: [0, D0, -H + .02], swing: ['x', -1.45] })('tailgate', 'door_trunk hddoor_trunk', (q) => {
    q.box('leaf', [A, D0, -H - .006, B, LOW, -H + .05], COAT, .012);
    for (const [y0, y1] of [[.56, .6], [.93, .955]]) q.box('strip', [A, y0, -H - .014, B, y1, -H + .01], TRIM);
    q.box('latch', [-.08, .87, -H - .03, .08, .94, -H - .005], TRIM); q.box('pull', [-.06, .895, -H - .04, .06, .915, -H - .028], CHROME, 0, METAL);
  });
  shelf('door', 'edge', { at: [0, D0, -H + .02], swing: ['x', -1.45] })('tailgate-heavy', 'hddoor_trunk', (q) => { q.box('plate', [A + .05, .36, -H - .04, B - .05, .84, -H - .01], STEEL, .01, METAL); for (const x of [-.34, .34]) for (const y of [.42, .78]) rivet(q, x, y, -H - .052); });
  shelf('door', 'edge', { at: [0, D1, -H + .02], swing: ['x', 1.35] })('hatchback', 'hatchback_trunk', (q) => {
    leaf(q, COAT, true, { win: 1.0 });
    q.box('plate', [-.17, .56, -H - .016, .17, .66, -H - .004], matte(0xd9d6c4)); q.box('grip', [-.12, .74, -H - .03, .12, .78, -H - .005], CHROME, 0, METAL);
    q.box('wiper', [-.25, 1.03, -H - .02, .05, 1.045, -H - .005], TRIM);
  });
  const cloths = shelf('cloth_door', 'edge');
  cloths('rail', 'cloth_flap_door cloth_curtain_door', (q) => { q.box('rail', [-H, 1.74, -.49, H, Y1, -.45], PALE); for (const s of [-1, 1]) q.box('post', [s * H, Y0, -.49, s * .46, 1.74, -.45], PALE); }, ANY);
  cloths('flap', 'cloth_flap_door', (q) => { hung(q, .24, 1.76, CANVAS, { deep: .012, n: 6, x0: -.46, x1: .46, z: -.5 }); for (const y of [.5, .9, 1.3]) q.box('toggle', [.38, y, -.53, .46, y + .03, -.5], OAK); }, { open: false });
  cloths('flap-open', 'cloth_flap_door', (q) => { q.lathe('roll', 'x', [0, 1.68, -.5], [[-.46, 0], [-.46, .06], [.46, .06], [.46, 0]], 8, CANVAS); for (const x of [-.25, .25]) q.box('tie', [x - .015, 1.6, -.57, x + .015, 1.79, -.44], cloth(0x6e6146)); }, { open: true });
  cloths('curtain', 'cloth_curtain_door', (q) => hung(q, .24, 1.76, cloth(0x7d6a55), { deep: .035, n: 14, x0: -.46, x1: .46 }), { open: false });
  cloths('curtain-open', 'cloth_curtain_door', (q) => hung(q, .24, 1.76, cloth(0x7d6a55), { deep: .06, n: 8, x0: -.46, x1: -.26 }), { open: true });
  // A curtain hangs behind whatever stands on its edge.
  const curtain = shelf('curtain', 'edge');
  for (const open of [true, false]) curtain('curtain', 'v_curtain', (q) => {
    q.box('rod', [-.47, 1.73, -.42, .47, 1.75, -.4], TRIM);
    hung(q, .96, 1.73, cloth(0x8f8a78), open ? { deep: .035, n: 6, x0: -.46, x1: -.3, z: -.4 } : { deep: .022, n: 14, x0: -.46, x1: .46, z: -.4 });
  }, { ...ANY, open });
}

function glazing(shelf) {
  const look = shelf('windshield', 'edge');
  look('frame', 'windshield reinforced_windshield', (q) => {
    sheetMetal(q, LOW);
    for (const s of [-1, 1]) q.hull('pillar', [LOW, Y1].flatMap((y) => [[s * H, y, -H], [s * (H - .045), y, -H], [s * (H - T), y, -H + T], [s * (H - T - .02), y, -H + T]]), TRIM);
    slab(q, 'header', Y1 - .05, Y1, TRIM); slab(q, 'gasket', LOW - .001, LOW + .025, TRIM);
  });
  look('glass', 'windshield reinforced_windshield', (q) => q.glass('pane', [[-.47, LOW + .02, -.48], [-.47, Y1 - .045, -.48], [.47, Y1 - .045, -.48], [.47, LOW + .02, -.48]], [0, 0, -1]));
  look('bars', 'reinforced_windshield', (q) => {
    for (let i = 0; i < 5; i++) q.box('bar', [-.35 + i * .175 - .009, .99, -H - .03, -.35 + i * .175 + .009, 1.78, -H - .012], RAIL, 0, METAL);
    for (const y of [1.0, 1.37, 1.74]) q.box('bar', [-.47, y, -H - .036, .47, y + .025, -H - .018], RAIL, 0, METAL);
  }, ANY);
}

function roofs(shelf) {
  const ribs = (q, paint, y = 0) => { for (const x of [-.25, .25]) q.hull('rib', [-H, H].flatMap((z) => [[x - .12, y - .002, z], [x + .12, y - .002, z], [x - .08, y + .01, z], [x + .08, y + .01, z]]), paint); };
  const look = shelf('roof', 'roof');
  look('sheet', 'roof hdroof', (q) => { q.box('roof', [-H, -.05, -H, H, 0, H], COAT); ribs(q, COAT); q.box('lining', [-H + .01, -.058, -H + .01, H - .01, -.051, H - .01], grain(0xb9b6ab)); }, { bend: .025 });
  look('plates', 'hdroof', (q) => {
    for (const z of [-.25, .25]) { q.box('plate', [-.46, 0, z - .2, .46, .035, z + .2], STEEL, .012, METAL); for (const x of [-.38, 0, .38]) for (const d of [-.14, .14]) q.box('rivet', [x - .014, .035, z + d - .014, x + .014, .046, z + d + .014], TRIM); }
  });
  look('cloth', 'roof_cloth', (q) => {
    const at = (x, z) => V(x, .02 - Math.abs(x) * .06 - (Math.abs(z) < .4 ? .035 : 0), z);
    q.skin('canvas', [-.5, -.25, 0, .25, .5].map((x) => [-.5, 0, .5].map((z) => at(x, z))), V(0, 1, 0), CANVAS, { inner: CANVAS, thick: .008 });
    for (const z of [-.46, .46]) q.tube('hoop', [[-.5, -.035, z], [0, -.01, z], [.5, -.035, z]], .016, PALE, { n: 5 });
  });
  look('wood', 'roof_wood', (q) => {
    for (let i = 0; i < 5; i++) q.box('plank', [-H, -.05, -H + i * .2 + .004, H, -.015, -H + (i + 1) * .2 - .004], i % 2 ? PALE : OAK);
    for (const x of [-.34, .34]) q.box('batten', [x - .05, -.015, -H, x + .05, .006, H], DARKWOOD);
  });
}

/** Armour laid over the outside of whatever stands on the edge. */
function plating(shelf) {
  const look = shelf('plating', 'edge'), Z = -H - .032;
  const sheet = (q, paint, { gap = 0, t = .03 } = {}) => q.hull('armour', [[-.47, .26, Z], [.47, .26, Z], [.47, .8, Z], [-.47, .8, Z], [-.44, .29, Z - t], [.44, .29, Z - t], [.44, .77, Z - t], [-.44, .77, Z - t]], paint, METAL);
  const bolts = (q, paint = CHROME) => { for (const x of [-.38, 0, .38]) for (const y of [.35, .71]) q.box('bolt', [x - .018, y - .018, Z - .045, x + .018, y + .018, Z - .03], paint, 0, METAL); };
  look('steel', 'plating_steel', (q) => { sheet(q, STEEL); bolts(q); });
  look('hard', 'plating_hard', (q) => { sheet(q, grain(0x565b62)); bolts(q); q.box('band', [-.46, .5, Z - .045, .46, .56, Z - .028], DARK, 0, METAL); });
  look('alloy', 'plating_superalloy', (q) => { sheet(q, grain(0x8f9fb0, .2, .05)); for (const s of [-1, 1]) q.box('seam', [s * .2 - .01, .3, Z - .04, s * .2 + .01, .76, Z - .028], matte(0x5a6a7c)); });
  look('military', 'plating_military', (q) => { for (const s of [-1, 1]) q.hull('tile', [[s * .03, .27, Z], [s * .47, .27, Z], [s * .47, .8, Z], [s * .03, .8, Z], [s * .06, .31, Z - .045], [s * .43, .31, Z - .045], [s * .43, .76, Z - .045], [s * .06, .76, Z - .045]], grain(0x5c6148)); });
  look('spiked', 'plating_spiked', (q) => { sheet(q, STEEL); for (const x of [-.32, 0, .32]) for (const y of [.4, .66]) q.cyl('spike', 'z', [x, y, Z - .12], 0, .2, 5, CHROME, METAL, .035); });
  look('chitin', 'plating_chitin plating_acidchitin', (q) => { for (const [x, y, k] of [[-.24, .38, 1], [.24, .42, 1.05], [0, .64, 1.1]]) q.hull('scute', [[x - .25 * k, y - .1, Z], [x + .25 * k, y - .1, Z], [x - .2 * k, y + .17, Z], [x + .2 * k, y + .17, Z], [x, y + .03, Z - .09], [x - .13, y + .02, Z - .06], [x + .13, y + .02, Z - .06]], grain(0x5a4030, .4, .15)); });
  look('wood', 'plating_wood', (q) => { for (let i = 0; i < 3; i++) q.box('plank', [-.47, .28 + i * .18, Z - .02, .47, .45 + i * .18, Z + .01], i % 2 ? PALE : OAK); for (const x of [-.35, .35]) q.box('batten', [x - .04, .27, Z - .04, x + .04, .82, Z - .02], DARKWOOD); });
  look('rebar', 'rebar_plate', (q) => { for (let i = 0; i < 7; i++) q.tube('rebar', [[-.42 + i * .14, .24, Z - .01], [-.42 + i * .14, .82, Z - .01]], .012, rusty(0x6a5a4c), { n: 5 }); for (const y of [.36, .54, .72]) q.tube('rebar', [[-.48, y, Z - .03], [.48, y, Z - .03]], .012, rusty(0x6a5a4c), { n: 5 }); });
  look('spring', 'spring_plate', (q) => { q.box('scrap', [-.46, .3, Z - .012, .46, .76, Z + .01], rusty(0x6f6c66), 0, METAL); for (const x of [-.3, -.1, .1, .3]) for (let i = 0; i < 4; i++) q.lathe('coil', 'y', [x, .33 + i * .11, Z - .06], [[0, .045], [.025, .062], [.05, .045], [0, .045]], 6, STEEL, METAL); });
}

function hulls(shelf) {
  // Boat hulls: a boarded or moulded bottom under the frame, turned up at the tile's free edges.
  const bottom = (q, paint, inner) => { q.box('bottom', [-H, .06, -H, H, .13, H], paint); q.box('keel', [-.05, .0, -H, .05, .06, H], paint); q.box('inside', [-H, .13, -H, H, .16, H], inner); };
  const side = (q, paint, rail, ribbed) => {
    q.hull('strake', [[-H, .05, -H + .01], [H, .05, -H + .01], [-H + .05, .05, -H + .06], [H - .05, .05, -H + .06], [-H, .3, -H - .04], [H, .3, -H - .04], [-H, .62, -H - .06], [H, .62, -H - .06], [-H + .04, .62, -H - .01], [H - .04, .62, -H - .01]], paint);
    q.box('gunwale', [-H - .06, .61, -H - .08, H + .06, .67, -H + .01], rail);
    if (ribbed) for (const y of [.28, .45]) q.box('lap', [-H, y, -H - .062, H, y + .02, -H - .03], rail);
  };
  const kinds = [['boat_board raft_board', OAK, PALE, DARKWOOD, true], ['metal_boat_hull', COAT, grain(0x8f9498), RAIL, false], ['aluminum_boat_hull', grain(0xb9bec2, .25, .04), grain(0xa9aeb2), STEEL, true], ['plastic_boat_hull', COAT, matte(0x3a3d42), RUBBER, false], ['carbonfiber_boat_hull', grain(0x2c2f34, .5, .2), matte(0x26282c), matte(0x55595f), false]];
  const tile = shelf('hull', 'ground'), edge = shelf('hull-side', 'edge');
  for (const [ids, paint, inner, rail, ribbed] of kinds) { tile(ids.split(' ')[0], ids, (q) => bottom(q, paint, inner), ANY); edge(ids.split(' ')[0], ids, (q) => side(q, paint, rail, ribbed)); }
  const rubber = grain(0x4f5a63, .3, .05);
  shelf('inflatable', 'ground')('floor', 'inflatable_section', (q) => { q.box('floor', [-H, .1, -H, H, .16, H], rubber); for (const x of [-.25, 0, .25]) q.box('seam', [x - .01, .16, -H, x + .01, .168, H], matte(0x39424a)); }, ANY);
  shelf('inflatable-side', 'edge')('tube', 'inflatable_airbag', (q) => {
    q.lathe('tube', 'x', [0, .28, -.32], [[-.5, .18], [.5, .18]], 10, q.broken ? grain(0x424b53) : COAT);
    q.tube('rope', [[-.45, .34, -.51], [-.22, .27, -.525], [0, .34, -.51], [.22, .27, -.525], [.45, .34, -.51]], .009, cloth(0xd8d2c0), { n: 4 });
  }, { bend: .07 });
}

export function bodyParts(shelf) { frames(shelf); boards(shelf); doors(shelf); glazing(shelf); roofs(shelf); plating(shelf); hulls(shelf); }
