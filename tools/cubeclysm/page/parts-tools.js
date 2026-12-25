// Parts library, what a vehicle works with and what hangs on its outside: headlights, mirrors,
// cranes, forks, farm implements, rams and spikes, harness. Tools face forward (−Z); what guards
// an edge stands on the tile's free edges.
import { V } from './lowpoly.js';
import { AMBER, ANY, CHROME, COAT, FLOOR, LAMP, RAIL, RED, RUBBER, STEEL, TRIM } from './vehicle-core.js';
import { GLOW, METAL, TAU, cloth, grain, matte, mesh, round, rusty, wood } from './parts-kit.js';

const F = FLOOR, H = .5, YELLOW = grain(0xd2a02e, .25, .05), IRON = grain(0x4a4d51, .4, .12), GREY = grain(0x6f747a), RUST = rusty(0x6d6a64), REDFARM = grain(0xa8332a, .3, .07), GREENFARM = grain(0x3f6b3a, .3, .08), PALE = wood(0xb08a58), DARK = wood(0x6b4a2c), BLACK = matte(0x1c1d20), LEATHER = grain(0x5b3a24, .3, .1);

function lights(shelf) {
  const s = (name, ids, draw, o) => shelf(name, 'tile')(name, ids, draw, o);
  /** Round lamps before the tile's front edge, so they show on a board standing there. */
  const lamp = (q, x, y, r, z = -.53) => { q.lathe('bowl', 'z', [x, y, z], [[-.05, r], [-.03, r * 1.12], [.05, r * .9], [.07, 0]], 14, CHROME, METAL); q.lathe('lens', 'z', [x, y, z], [[-.06, 0], [-.045, r]].reverse(), 14, LAMP, { inside: true }); };
  s('headlight', 'headlight wide_headlight', (q) => { for (const d of [-.3, .3]) { q.box('surround', [d - .15, .635, -.535, d + .15, .895, -.49], BLACK, .015); lamp(q, d - Math.sign(d) * .02, .765, .1, -.55); q.box('indicator', [d + Math.sign(d) * .115 - .02, .66, -.55, d + Math.sign(d) * .115 + .02, .87, -.52], AMBER, .006); } });
  s('headlight-wide', 'wide_headlight wide_headlight_reinforced', (q) => { q.box('bar', [-.14, .73, -.545, .14, .8, -.49], BLACK, .008); q.box('led', [-.13, .74, -.552, .13, .79, -.544], LAMP); });
  s('headlight-guard', 'headlight_reinforced wide_headlight_reinforced', (q) => { for (const d of [-.3, .3]) { q.box('surround', [d - .15, .635, -.535, d + .15, .895, -.49], BLACK, .015); lamp(q, d, .765, .1, -.55); for (const k of [-.06, 0, .06]) q.box('bar', [d + k - .006, .645, -.645, d + k + .006, .885, -.632], RAIL, 0, METAL); q.tube('guard', [[d - .13, .645, -.5], [d - .13, .645, -.64], [d - .13, .885, -.64], [d - .13, .885, -.5]], .01, RAIL, { n: 4 }); q.tube('guard', [[d + .13, .645, -.5], [d + .13, .645, -.64], [d + .13, .885, -.64], [d + .13, .885, -.5]], .01, RAIL, { n: 4 }); } });
  s('headlight-motorcycle', 'motorcycle_headlight', (q) => { lamp(q, 0, .92, .1, -.42); for (const x of [-.115, .115]) q.box('ear', [x - .008, .72, -.44, x + .008, .96, -.36], CHROME, 0, METAL); q.box('foot', [-.12, .7, -.42, .12, .73, -.36], RAIL); });
  s('mirror', 'wing_mirror', (q) => { q.tube('arm', [[-H, 1.02, .1], [0, 1.08, 0], [H, 1.02, .1]], .013, BLACK); q.box('head', [-.12, 1.04, -.05, .12, 1.34, .03], COAT, .02); if (!q.broken) q.box('glass', [-.1, 1.06, .03, .1, 1.32, .036], matte(0x9fb4bb)); });
  s('horn', 'horn_car', (q) => { for (const [x, l] of [[-.42, .16], [-.32, .13]]) q.lathe('horn', 'z', [x, .36, -.42], [[-l * .5, .05], [-l * .2, .022], [l * .4, .016], [l * .5, .035], [l * .7, .035], [l * .7, 0]], 9, matte(0xb3261e)); q.box('bracket', [-.45, F, -.39, -.29, F + .08, -.36], RAIL); }, ANY);
  s('horn-bicycle', 'horn_bicycle', (q) => { q.lathe('trumpet', 'z', [.2, .98, -.3], [[-.16, .05], [-.1, .025], [.04, .012]], 9, CHROME, METAL); q.lathe('bulb', 'z', [.2, .98, -.3], [[.04, .012], [.07, .035], [.11, .038], [.15, 0]], 8, BLACK); q.tube('stem', [[.2, F, -.3], [.2, .97, -.3]], .01, STEEL, METAL); }, ANY);
  s('beeper', 'beeper', (q) => { q.box('case', [.32, .3, .43, .44, .42, .48], BLACK, .01); q.cyl('horn', 'z', [.38, .36, .485], .04, .012, 10, matte(0xd98a2b)); }, ANY);
  s('kickstand', 'motorcycle_kickstand', (q) => { q.tube('leg', [[-.1, .3, .05], [-.26, .02, .12]], .014, STEEL, METAL); q.box('foot', [-.31, 0, .09, -.22, .02, .16], STEEL); }, ANY);
  s('motor', 'door_motor', (q) => { q.box('case', [-.4, 1.62, .3, -.12, 1.74, .44], GREY, .012); q.tube('arm', [[-.14, 1.66, .3], [.12, 1.66, .14]], .013, STEEL); }, ANY);
  s('scoop', 'vehicle_scoop', (q) => { q.hull('hood', [[-.47, .2, -.3], [.47, .2, -.3], [-.47, .2, .4], [.47, .2, .4], [-.47, .07, -.42], [.47, .07, -.42], [-.47, .07, .4], [.47, .07, .4]], YELLOW); for (const x of [-.24, .24]) { q.cyl('brush', 'y', [x, .05, -.36], .19, .06, 14, IRON); q.cyl('bristles', 'y', [x, .025, -.36], .235, .045, 14, grain(0xd98a2b, .6, .18)); } q.box('lip', [-.47, .02, -.44, .47, .07, -.4], RUBBER); q.box('hopper', [-.32, .2, -.1, .32, .262, .38], GREY); }, ANY);
}

/** A lattice or box jib from a to b. */
const jib = (q, a, b, w0, w1, paint) => { const A = V(...a), B = V(...b), d = B.clone().sub(A).normalize(), s = V(1, 0, 0), u = d.clone().cross(s).normalize(); q.hull('jib', [[A, w0], [B, w1]].flatMap(([c, w]) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => c.clone().addScaledVector(s, i * w * .8).addScaledVector(u, j * w))), paint); };
const ram = (q, a, b, r, k = .55) => { const A = V(...a), B = V(...b), m = A.clone().lerp(B, k); q.tube('ram', [A, m], r, IRON, { n: 8 }); q.tube('rod', [m, B], r * .55, CHROME, { n: 7, ...METAL }); };
const hook = (q, x, y, z, k = 1) => { q.box('block', [x - .04 * k, y - .06 * k, z - .03 * k, x + .04 * k, y + .06 * k, z + .03 * k], RED, .008); q.tube('hook', [[x, y - .06 * k, z], [x, y - .11 * k, z], [x, y - .16 * k, z - .05 * k], [x, y - .21 * k, z], [x, y - .17 * k, z + .05 * k]], .014 * k, STEEL, { n: 5, ...METAL }); };
export const CRANES = { jib, ram, hook };

function cranes(shelf) {
  const s = (name, ids, draw, o) => shelf(name, 'tile')(name, ids, draw, { bend: .05, ...o });
  s('crane', 'crane_medium crane_medium_internal', (q) => {
    q.cyl('turntable', 'y', [0, F + .06, 0], .34, .12, 16, IRON, METAL); q.box('column', [-.17, F + .12, -.14, .17, F + 1.2, .2], YELLOW, .02); jib(q, [0, F + 1.22, .1], [0, F + 2.35, -1.65], .11, .07, YELLOW); jib(q, [0, F + 2.2, -1.42], [0, F + 2.62, -2.1], .065, .05, GREY); ram(q, [0, F + .55, -.18], [0, F + 1.72, -.78], .05);
    q.cyl('winch', 'x', [0, F + .95, .28], .1, .26, 12, IRON, METAL); for (const x of [-.14, .14]) q.box('cheek', [x - .012, F + .8, .18, x + .012, F + 1.1, .4], YELLOW); q.cyl('sheave', 'x', [0, F + 2.62, -2.12], .07, .05, 12, STEEL, METAL); q.tube('cable', [[0, F + 1.04, .3], [0, F + 1.36, .16], [0, F + 2.7, -2.1], [0, F + 1.75, -2.18]], .009, BLACK, { n: 4 }); hook(q, 0, F + 1.7, -2.18, 1.2);
  });
  s('crane-small', 'crane_small', (q) => {
    q.box('foot', [-.2, F, -.16, .2, F + .05, .24], IRON, .01); q.box('mast', [-.05, F + .05, .06, .05, F + 1.2, .16], REDFARM, .006); jib(q, [0, F + 1.2, .14], [0, F + 1.52, -.85], .05, .035, REDFARM); q.cyl('pin', 'x', [0, F + 1.18, .12], .03, .16, 8, STEEL, METAL); ram(q, [0, F + .3, .04], [0, F + 1.28, -.18], .042); for (const y of [1.3, 1.4]) q.cyl('stop', 'x', [0, F + y, -.55 + (1.4 - y) * 3], .012, .11, 6, STEEL);
    q.tube('chain', [[0, F + 1.5, -.84], [0, F + 1.18, -.84]], .012, STEEL, { n: 4 }); hook(q, 0, F + 1.12, -.84); q.tube('handle', [[.04, F + .4, .05], [.2, F + .62, .02]], .012, STEEL);
  });
  s('crane-tiny', 'crane_tiny', (q) => { for (const x of [-.24, .24]) q.box('rail', [x - .025, F, .24, x + .025, F + 1.1, .29], GREY, .005); q.box('carriage', [-.26, F + .3, .2, .26, F + .42, .24], RED, .006); for (const x of [-.18, .18]) q.box('tine', [x - .05, F + .28, -.45, x + .05, F + .31, .22], STEEL, 0, METAL); q.box('top', [-.27, F + 1.08, .23, .27, F + 1.13, .3], GREY); ram(q, [0, F, .27], [0, F + .36, .27], .03, .4); q.cyl('winch', 'x', [0, F + 1.0, .3], .055, .5, 10, IRON); q.tube('cable', [[0, F + .96, .24], [0, F + .42, .22]], .008, BLACK, { n: 4 }); });
  s('forks', 'forklift_fork', (q) => forks(q));
  s('rockwheel', 'rockwheel', (q) => {
    for (const x of [-.2, .2]) q.hull('arm', [[x - .04, .42, .5], [x + .04, .42, .5], [x - .04, .62, .5], [x + .04, .62, .5], [x - .04, .44, -.05], [x + .04, .44, -.05], [x - .04, .56, -.05], [x + .04, .56, -.05]], YELLOW);
    const c = [0, .5, -.1]; q.lathe('wheel', 'x', c, [[-.07, 0], [-.07, .42], [-.05, .46], [.05, .46], [.07, .42], [.07, 0]], 20, IRON, METAL); q.cyl('hub', 'x', c, .13, .3, 12, STEEL, METAL);
    for (let i = 0; i < 16; i++) { const a = (i * TAU) / 16, d = V(0, Math.cos(a), Math.sin(a)), t = V(0, -Math.sin(a), Math.cos(a)), o = (r, k, x) => V(...c).addScaledVector(d, r).addScaledVector(t, k).add(V(x, 0, 0)), x = [-.045, 0, .045][i % 3]; q.hull('pick', [o(.44, -.04, x - .025), o(.44, -.04, x + .025), o(.44, .04, x - .025), o(.44, .04, x + .025), o(.5, .05, x - .018), o(.5, .05, x + .018), o(.56, .075, x)], CHROME, METAL); }
    q.lathe('hood', 'x', c, [[-.16, .6], [.16, .6]], 8, YELLOW, { span: [-.5, 1.5] }); q.lathe('hood-in', 'x', c, [[-.16, .585], [.16, .585]], 8, TRIM, { span: [-.5, 1.5], inside: true });
  });
  s('jack', 'air_jack', (q) => { for (const y of [.06, .115, .17]) q.lathe('bellow', 'y', [0, y, 0], [[-.026, .1], [0, .15], [.026, .1]], 12, RUBBER); q.cyl('plate', 'y', [0, .02, 0], .17, .025, 12, STEEL, METAL); q.cyl('top', 'y', [0, .212, 0], .12, .025, 12, STEEL, METAL); }, ANY);
}
/** A mast and two arms; `x`: the arms' distance from the middle. */
export function forks(q, { x = .24, mast = 1.75, z = .3, low = .05, arm = 1.0 } = {}) {
  for (const s of [-1, 1]) { q.box('channel', [s * (x + .08) - .035, .08, z - .05, s * (x + .08) + .035, mast, z + .06], IRON, .008); q.box('inner', [s * (x + .02) - .02, .1, z - .03, s * (x + .02) + .02, mast - .08, z + .03], STEEL, 0, METAL); }
  for (const y of [.35, mast - .05]) q.box('tie', [-x - .11, y, z + .02, x + .11, y + .08, z + .07], IRON);
  q.box('carriage', [-x - .13, low + .14, z - .11, x + .13, low + .24, z - .05], IRON); q.box('carriage', [-x - .13, low + .46, z - .11, x + .13, low + .55, z - .05], IRON); for (let i = 0; i < 4; i++) { const k = -x - .1 + (i * (2 * x + .2)) / 3; q.box('backrest', [k - .012, low + .5, z - .1, k + .012, low + 1.0, z - .07], IRON); } q.box('backrest', [-x - .12, low + .98, z - .1, x + .12, low + 1.01, z - .07], IRON);
  for (const s of [-1, 1]) q.extrude('fork', 'x', [[z - .11, low + .58], [z - .15, low + .58], [z - .15, low + .04], [z - .15 - arm * .7, low + .025], [z - .15 - arm, low + .008], [z - .15 - arm, low], [z - .11, low]], s * x - .055, s * x + .055, STEEL, METAL);
  q.tube('lift', [[0, .12, z], [0, mast * .6, z]], .045, IRON, { n: 8 }); q.tube('lift-rod', [[0, mast * .6, z], [0, mast - .08, z]], .026, CHROME, { n: 7, ...METAL }); for (const s of [-1, 1]) q.tube('chain', [[s * .07, low + .5, z - .06], [s * .07, mast - .1, z - .02]], .009, BLACK, { n: 4 });
}

function farm(shelf) {
  const s = (name, ids, draw, o) => shelf(name, 'tile')(name, ids, draw, { bend: .04, ...o });
  const toolbar = (q, y, paint, z = .1) => { q.box('bar', [-.49, y, z - .05, .49, y + .1, z + .05], paint, .012); q.box('hitch', [-.05, y + .02, -.5, .05, y + .08, z], IRON); };
  s('plow', 'plow', (q) => {
    toolbar(q, .52, REDFARM, .05); for (const x of [-.32, 0, .32]) {
      const z = .02 + x * .55; q.hull('beam', [[x - .025, .56, .0], [x + .025, .56, .0], [x - .025, .6, .12], [x + .025, .6, .12], [x - .02, .2, z + .12], [x + .02, .2, z + .12], [x - .02, .2, z + .04], [x + .02, .2, z + .04]], REDFARM);
      const row = (t) => [0, .5, 1].map((u) => V(x - .03 + t * .2 * (.4 + u * .7), .03 + u * .26, z - .16 + t * .34 + u * .05)); q.skin('mouldboard', [0, .35, .7, 1].map(row), V(-.8, .3, -.8), STEEL, { inner: STEEL, thick: .014, ...METAL }); q.hull('share', [[x - .05, .02, z - .24], [x - .03, .06, z - .14], [x + .07, .02, z + .02], [x + .07, .07, z + .04], [x - .04, .02, z - .1]], STEEL, METAL);
    }
    for (const x of [-.44, .44]) q.lathe('coulter', 'x', [x, .2, -.2], [[-.012, 0], [-.004, .17], [.004, .17], [.012, 0]], 14, STEEL, METAL), q.box('stem', [x - .015, .2, -.03, x + .015, .54, .01], IRON), q.tube('arm', [[x, .2, -.2], [x, .4, -.05]], .014, IRON);
  });
  const drill = (paint, advanced) => (q) => {
    toolbar(q, .5, paint); q.hull('hopper', [[-.47, .66, -.1], [.47, .66, -.1], [-.47, .66, .2], [.47, .66, .2], [-.49, 1.02, -.24], [.49, 1.02, -.24], [-.49, 1.02, .32], [.49, 1.02, .32]], paint); q.box('lid', [-.495, 1.02, -.25, .495, 1.05, .33], advanced ? matte(0xe3e2da) : GREY, .008); for (const x of [-.4, .4]) q.box('post', [x - .03, .58, .02, x + .03, .68, .1], IRON);
    for (let i = 0; i < 5; i++) { const x = -.38 + i * .19; q.tube('tube', [[x, .66, .05], [x, .42, .14], [x, .16, .2]], .02, BLACK, { n: 5 }); q.lathe('disc', 'x', [x, .15, .12], [[-.012, 0], [-.003, .14], [.003, .14], [.012, 0]], 12, STEEL, METAL); q.tube('press-arm', [[x, .5, .12], [x, .1, .38]], .013, IRON, { n: 4 }); q.cyl('press', 'x', [x, .09, .4], .09, .04, 10, RUBBER); }
    if (advanced) { q.box('unit', [-.14, 1.05, -.12, .14, 1.17, .14], GREY, .015); q.box('led', [-.08, 1.1, -.126, .08, 1.13, -.118], matte(0x58d070), 0, GLOW); q.tube('mast', [[.4, 1.05, .2], [.4, 1.4, .2]], .01, STEEL); q.cyl('gps', 'y', [.4, 1.42, .2], .06, .04, 10, matte(0xe3e2da)); }
  };
  s('drill', 'seed_drill', drill(GREENFARM, false)); s('drill-advanced', 'seed_drill_advanced', drill(REDFARM, true));
  const reaper = (paint, advanced) => (q) => {
    q.box('deck', [-.49, .16, -.2, .49, .2, .3], GREY); q.box('back', [-.49, .16, .28, .49, .72, .32], paint); for (const x of [-.49, .455]) q.extrude('divider', 'x', [[.32, .7], [.32, .1], [-.42, .08], [-.3, .24], [-.1, .56]], x, x + .035, paint);
    for (let i = 0; i < 9; i++) q.hull('finger', [[-.44 + i * .11 - .02, .12, -.2], [-.44 + i * .11 + .02, .12, -.2], [-.44 + i * .11, .17, -.2], [-.44 + i * .11, .13, -.34]], STEEL, METAL); q.box('knife', [-.46, .165, -.27, .46, .172, -.2], CHROME, 0, METAL); q.cyl('auger', 'x', [0, .32, .12], .06, .92, 10, STEEL, METAL); for (let i = 0; i < 8; i++) q.sub([-.42 + i * .12, .32, .12], [0, 0, .3]).cyl('flight', 'x', [0, 0, 0], .11, .012, 12, STEEL, METAL);
    const c = [0, .62, -.14], n = advanced ? 6 : 5; const g = q.group('reel', c); for (let i = 0; i < n; i++) { const a = (i * TAU) / n, y = c[1] + Math.cos(a) * .27, z = c[2] + Math.sin(a) * .27; g.box('bat', [-.45, y - .012, z - .03, .45, y + .012, z + .03], advanced ? matte(0xd2a02e) : PALE); for (const x of [-.42, 0, .42]) g.tube('spoke', [[x, c[1], c[2]], [x, y, z]], .011, IRON, { n: 4 }); if (advanced) for (let k = 0; k < 5; k++) g.tube('tine', [[-.36 + k * .18, y, z], [-.36 + k * .18, y - .1, z + .02]], .005, STEEL, { n: 3 }); } g.cyl('shaft', 'x', c, .022, .96, 8, STEEL, METAL);
    for (const s2 of [-1, 1]) q.tube('reel-arm', [[s2 * .475, .66, .3], [s2 * .475, .62, -.14]], .018, IRON); q.box('hitch', [-.06, .36, .32, .06, .46, .5], IRON);
  };
  s('reaper', 'reaper', reaper(REDFARM, false)); s('reaper-advanced', 'reaper_advanced', reaper(GREENFARM, true));
  const yoke = (paint, heavy) => (q) => {
    // The pole runs through the tile; the yoke lies across it over the animal's neck.
    q.tube('pole', [[0, .62, .5], [0, .66, -.5]], heavy ? .04 : .032, paint, { n: 7 }); q.tube('beam', [[-.48, 1.06, -.1], [-.26, 1.14, -.1], [0, 1.08, -.1], [.26, 1.14, -.1], [.48, 1.06, -.1]], heavy ? .05 : .04, paint, { n: 7 }); q.tube('hanger', [[0, .66, -.1], [0, 1.06, -.1]], .02, IRON);
    for (const x of [-.26, .26]) q.tube('bow', [[x - .13, 1.1, -.1], [x - .14, .82, -.1], [x - .07, .66, -.1], [x + .07, .66, -.1], [x + .14, .82, -.1], [x + .13, 1.1, -.1]], heavy ? .022 : .016, heavy ? STEEL : LEATHER, { n: 5 }); for (const x of [-.45, .45]) q.tube('trace', [[x, 1.05, -.1], [x * .9, .8, .2], [x * .8, .62, .5]], .012, LEATHER, { n: 4 });
  };
  s('yoke', 'yoke_harness', yoke(wood(0x8a6238), false)); s('yoke-heavy', 'yoke_harness_heavyduty', yoke(IRON, true));
}

function rams(shelf) {
  const s = (name, ids, draw, o) => shelf(name, 'edge')(name, ids, draw, { bend: .03, ...o });
  /** A wedge of plate before the edge on two brackets. */
  const wedge = (q, paint, o = METAL) => { q.hull('ram', [[-.5, .16, -.5], [.5, .16, -.5], [-.47, .14, -.62], [.47, .14, -.62], [-.45, .44, -.74], [.45, .44, -.74], [-.48, .74, -.6], [.48, .74, -.6], [-.5, .78, -.5], [.5, .78, -.5]], paint, o); for (const x of [-.3, .3]) q.box('bracket', [x - .04, .3, -.52, x + .04, .6, -.42], RAIL); };
  const bolts = (q) => { for (const x of [-.34, 0, .34]) for (const [y, z] of [[.3, -.688], [.6, -.68]]) q.box('bolt', [x - .02, y - .02, z - .02, x + .02, y + .02, z + .02], TRIM); };
  s('ram', 'ram_steel', (q) => { wedge(q, STEEL); bolts(q); }); s('ram-hard', 'ram_hardsteel', (q) => { wedge(q, grain(0x565b62)); bolts(q); q.box('edge', [-.46, .42, -.765, .46, .47, -.72], CHROME, 0, METAL); }); s('ram-alloy', 'ram_alloy', (q) => { wedge(q, grain(0x8f9fb0, .2, .05)); bolts(q); });
  s('ram-military', 'ram_military', (q) => { wedge(q, grain(0x5c6148), {}); for (const x of [-.25, .25]) q.box('tile', [x - .19, .33, -.775, x + .19, .55, -.7], grain(0x4d5340), .012); });
  s('ram-spiked', 'ram_spiked', (q) => { wedge(q, STEEL); for (const x of [-.34, -.11, .11, .34]) q.cyl('spike', 'z', [x, .44, -.86], 0, .28, 6, CHROME, METAL, .045); for (const x of [-.22, 0, .22]) q.cyl('spike', 'z', [x, .62, -.78], 0, .24, 6, CHROME, METAL, .04); });
  s('ram-wood', 'ram_wood', (q) => { for (let i = 0; i < 4; i++) { q.lathe('log', 'x', [0, .24 + i * .15, -.59 + (i % 2) * .01], [[-.5, 0], [-.5, .078], [.5, .078], [.5, 0]], 8, i % 2 ? PALE : DARK); } for (const x of [-.35, .35]) q.box('rope', [x - .03, .15, -.68, x + .03, .78, -.5], cloth(0xc9b98c)); });
  s('ram-chitin', 'ram_chitin ram_acidchitin', (q) => { wedge(q, grain(0x5a4030, .4, .15), {}); for (const x of [-.28, .28]) q.hull('horn', [[x - .06, .42, -.7], [x + .06, .42, -.7], [x - .05, .54, -.68], [x + .05, .54, -.68], [x * 1.1, .66, -1.0]], grain(0x3d2c22, .4, .15)); });
  s('ram-mattress', 'ram_mattress', (q) => { q.box('mattress', [-.48, .2, -.7, .48, 1.0, -.51], cloth(0xd9d3bf), .05); for (const y of [.4, .8]) q.box('rope', [-.485, y - .015, -.707, .485, y + .015, -.5], cloth(0x8a6a45)); for (const x of [-.24, .24]) q.box('stripe', [x - .05, .22, -.706, x + .05, .98, -.69], cloth(0x6f8aa8)); });
  s('blade', 'blade', (q) => { q.extrude('blade', 'y', [[-.45, -.5], [-.3, -.82], [.35, -.86], [.45, -.5]], .5, .512, CHROME, METAL); q.hull('edge', [[-.31, .497, -.81], [.36, .497, -.85], [-.31, .515, -.81], [.36, .515, -.85], [-.32, .506, -.88], [.37, .506, -.92]], STEEL, METAL); for (const x of [-.3, .3]) q.box('weld', [x - .06, .46, -.54, x + .06, .5, -.46], RUST); }, ANY);
  s('spike', 'spike', (q) => { for (const x of [-.25, .25]) { q.cyl('spike', 'z', [x, .52, -.7], 0, .46, 6, STEEL, METAL, .05); q.box('base', [x - .08, .44, -.51, x + .08, .6, -.47], RUST); } }, ANY);
  s('spike-wood', 'spike_wood', (q) => { for (const [x, y] of [[-.3, .45], [0, .56], [.3, .45]]) { q.tube('stake', [[x, y - .1, -.42], [x * 1.05, y + .06, -.82], [x * 1.08, y + .1, -.95]], [.032, .028, .002], PALE, { n: 6 }); } q.box('rail', [-.45, .4, -.53, .45, .48, -.47], DARK); }, ANY);
  s('tearer', 'tearer', (q) => { q.box('arm', [-.36, .42, -.62, -.3, .54, -.42], RAIL); q.box('arm', [.3, .42, -.62, .36, .54, -.42], RAIL); q.cyl('drum', 'x', [0, .48, -.68], .11, .64, 12, IRON, METAL); for (let i = 0; i < 12; i++) { const a = (i * TAU) / 4 + i * .4, x = -.28 + i * .051, c = Math.cos(a), d = Math.sin(a); q.hull('tooth', [[x - .012, .48 + c * .1 - d * .03, -.68 + d * .1 + c * .03], [x + .012, .48 + c * .1 - d * .03, -.68 + d * .1 + c * .03], [x - .012, .48 + c * .1 + d * .03, -.68 + d * .1 - c * .03], [x + .012, .48 + c * .1 + d * .03, -.68 + d * .1 - c * .03], [x, .48 + c * .22 + d * .05, -.68 + d * .22 - c * .05]], CHROME, METAL); } });
  s('aisle-curtain', 'aisle_curtain', (q) => { q.tube('rail', [[-.5, 1.74, 0], [.5, 1.74, 0]], .012, STEEL, METAL); const c = cloth(0x7d8f9a), row = (y, k) => Array.from({ length: 11 }, (_, i) => V(-.48 + i * .096, y, (i % 2 ? .03 : -.03) * k)); q.skin('curtain', [row(.42, 1.2), row(1.1, 1), row(1.73, .5)], V(0, 0, -1), c, { inner: c, thick: .006 }); }, ANY);
}

export function toolParts(shelf) { lights(shelf); cranes(shelf); farm(shelf); rams(shelf); }
