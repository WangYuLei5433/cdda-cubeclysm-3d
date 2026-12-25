// The smallest cars: city cars, microcars, narrow tandem cabins and the Beetle.
import { AMBER, BLACK, CHROME, COAT, LAMP, METAL, RAIL, STEEL, TRIM, V, WHITE, carMirror, drum, onDeck, onSide, pontoon, road, rod, stripe } from './road-body.js';
import { amber, low, outline, red } from './road-cars.js';

const FILE = 'road-small.js';

// A cheerful upright town car: round lamps, a chrome lip, a contrasting roof.
const mini = road('mini', 'City car', FILE, {
  axles: { 1: -1.80, [-1]: .40 }, wheel: { kind: 'classic', r: .34, w: .11 },
  lamp: (f, s) => { f.round(s * .74, .74, .135, .03); f.disc('indicator', s * .74, .53, .05, -.02, .03, amber(f)); },
  sections: [{
    W: 1.06, FRONT: -2.62, REAR: .93, COWL: -1.90, WIND: -1.26, BACK: .62, DECK: .90, TOP: .82, ARCH: .41, edge: .94, tailU: .76, tailSill: .56, tailOpen: 'up',
    belt: [[-2.62, .84], [-2.4, .93], [-1.9, 1.0], [0, 1.03], [.93, 1.06]], rail: [[-1.26, 1.64], [-.8, 1.71], [.1, 1.72], [.62, 1.66]], crownRoof: .08, crownDeck: .08, bow: [.1, .05],
    cuts: { 1: -2.26, 0: -1.36, [-1]: -.04 }, rear: 'hatch', nose: { from: -2.1, bow: .22, taper: .12, lean: [[.24, .08], [.5, .02], [.9, .07]] }, tail: { from: .3, bow: .14, taper: .08, lean: [[.24, -.06], [.6, 0]] },
    prow: (f) => f.bar('moustache', [-.42, .42], [.74, .762], .014, CHROME, { ease: .005, metal: true }).disc('badge', 0, .75, .055, -.02, .03, CHROME, METAL),
    bumper: (f) => f.wrap('bumper', [.32, .50], .055, COAT, { ease: .045, len: .2 }).bar('chrome', [-.7, .7], [.455, .485], .066, CHROME, { ease: .008, metal: true }).bar('intake', [-.5, .5], [.33, .42], .062, TRIM, { ease: .012 }).wrap('lip', [.21, .33], .035, TRIM, { ease: .015, proud: .004, len: .16 }).plate(.37, .066),
    stern: (f) => { f.polys('lamp', [[.80, .72], [.99, .72], [.99, .98], [.80, .98]], .014, CHROME, METAL); f.polys('tail-light', [[.815, .80], [.98, .80], [.98, .965], [.815, .965]], .026, red(f)); f.polys('indicator', [[.815, .735], [.98, .735], [.98, .785], [.815, .785]], .026, amber(f)); f.plate(.66); f.bar('garnish', [-.3, .3], [.78, .80], .014, CHROME, { ease: .005, metal: true }); },
    tailBumper: (f) => f.wrap('bumper', [.32, .55], .055, COAT, { ease: .045, len: .2 }).wrap('valance', [.21, .33], .035, TRIM, { ease: .015, proud: .004, len: .16 }),
    roofTrim: (q, { zs, stops, at }) => { q.sheet('roof-paint', zs.map((z) => stops.map((u) => at(u, z).add(V(0, .006, 0)))), V(0, 1, 0), q.broken ? STEEL : WHITE, { back: null }); },
  }],
});

// Two seats and four wheels at the corners: a dark safety cell round coloured panels.
const cell = (q, { S, s, a, b, mx, last }) => {
  if (mx === 0) stripe(q, S, s, a + .005, b - .005, S.SILL + .01, .40, BLACK);
  if (last) onSide(q, S, s, 'cell', [[a + .01, S.belt(a) - .04], [a + .16, S.belt(a) - .04], [a + .10, .74], [a + .01, .74]], .008, BLACK);
};
const micro = road('micro', 'Microcar', FILE, {
  spots: { '-1,-1': [-.38, .22], '-1,2': [.38, .22] },
  axles: { 1: -1.40, [-1]: .44 }, wheel: { kind: 'aero', r: .34, w: .105 }, dash: { z: -1.02, front: -1.45, wheel: [-.5, 1.0, -.8] },
  lamp: outline([[.52, .74], [.98, .72], [1.0, .90], [.62, .92]], [[.55, .755], [.84, .74], [.86, .895], [.64, .90]], [[.87, .74], [.965, .735], [.98, .885], [.885, .89]]),
  sections: [{
    engineBay: { 1: { z: -1.28, long: .7 } }, W: 1.05, FRONT: -1.90, REAR: .92, COWL: -1.50, WIND: -.72, BACK: .52, DECK: .88, TOP: .80, ARCH: .40, tailU: .78, tailSill: .62, tailOpen: 'up', cowlDeep: .4,
    belt: [[-1.90, .97], [-1.5, 1.04], [0, 1.06], [.92, 1.10]], rail: [[-.72, 1.76], [-.3, 1.83], [.3, 1.82], [.52, 1.78]], crownRoof: .07, crownDeck: .07,
    cuts: { 0: -.94, [-1]: .04 }, rear: 'hatch', nose: { from: -1.4, bow: .2, taper: .12, lean: [[.24, .10], [.55, 0], [.97, .12]] }, tail: { from: .3, bow: .15, taper: .1, lean: [[.24, -.06], [.6, 0]] },
    prow: (f) => f.bar('grille', [-.40, .40], [.68, .78], .014, BLACK, { ease: .015 }).slats('slat', [-.38, .38], [.69, .77], 2, .022, STEEL, .2).disc('badge', 0, .86, .05, -.02, .018, CHROME, METAL),
    bumper: (f) => f.wrap('bumper', [.36, .62], .05, COAT, { ease: .045, len: .12 }).bar('intake', [-.62, .62], [.38, .50], .057, BLACK, { ease: .015 }).wrap('lip', [.22, .365], .03, BLACK, { ease: .015, proud: .004, len: .12 }).plate(.52, .058, .17),
    stern: (f) => { for (const y of [.74, .90]) f.discs('ring', .90, y, .075, -.03, .012, BLACK).discs('tail-light', .90, y, .062, -.02, .022, y > .8 ? red(f) : amber(f)); f.plate(.70); },
    tailBumper: (f) => f.wrap('bumper', [.34, .61], .05, COAT, { ease: .045, len: .12 }).wrap('valance', [.22, .35], .03, BLACK, { ease: .015, proud: .004, len: .12 }),
    trim: cell,
  }],
});

// One seat wide: an egg with doors.
const scompact = road('scompact', 'Supercompact car', FILE, {
  spots: { '-1,-1': [.02, .20], '-1,1': [.34, .20] },
  axles: { 1: -1.44, [-1]: .46 }, wheel: { kind: 'aero', r: .31, w: .085 }, dash: { z: -.98, front: -1.4, wheel: [0, 1.0, -.76], console: false, half: .55 }, seats: { '0,0': { at: [0, -.27, -.32], drive: true } },
  lamp: (f, s, S) => { onDeck(f.q, S, 'housing', [[s * .52, -1.80], [s * .84, -1.72], [s * .86, -1.46], [s * .62, -1.54]], .008, BLACK); if (!f.broken) onDeck(f.q, S, 'lens', [[s * .57, -1.76], [s * .81, -1.70], [s * .82, -1.50], [s * .65, -1.56]], .022, LAMP); },
  sections: [{
    engineBay: { 1: { z: -1.24, long: .65 } }, W: .76, FRONT: -1.90, REAR: .92, COWL: -1.44, WIND: -.60, BACK: .34, DECK: .84, TOP: .54, ARCH: .365, glassU: .66, hoodU: .7, tailU: .72, tailSill: .60, tailOpen: 'up', cowlDeep: .42, bulge: .03,
    belt: [[-1.90, .74], [-1.7, .88], [-1.44, .98], [0, 1.02], [.92, 1.0]], rail: [[-.60, 1.66], [-.2, 1.73], [.34, 1.66]], crownRoof: .07, crownDeck: .08, bow: [.12, .07],
    cuts: { 0: -1.0, [-1]: .06 }, rear: 'hatch', nose: { from: -1.3, bow: .24, taper: .2, lean: [[.24, .14], [.5, 0], [.75, .06]] }, tail: { from: .2, bow: .2, taper: .16, lean: [[.24, -.1], [.6, 0]] },
    prow: (f) => f.bar('smile', [-.34, .34], [.585, .62], .012, BLACK, { ease: .012 }).disc('badge', 0, .68, .04, -.02, .014, CHROME, METAL),
    bumper: (f) => f.wrap('bumper', [.32, .53], .035, COAT, { ease: .045, len: .1, proud: .01 }).bar('intake', [-.4, .4], [.34, .43], .043, BLACK, { ease: .015 }).wrap('lip', [.21, .325], .02, BLACK, { ease: .012, proud: .004, len: .1 }).plate(.44, .042, .15),
    stern: (f) => { f.polys('tail-light', [[.55, .74], [.68, .74], [.67, .95], [.58, .95]], .014, red(f)).polys('indicator', [[.55, .67], [.68, .67], [.68, .725], [.55, .725]], .014, amber(f)); f.plate(.68, .012, .15); },
    tailBumper: (f) => f.wrap('bumper', [.32, .59], .035, COAT, { ease: .045, len: .1, proud: .01 }).wrap('valance', [.21, .33], .02, BLACK, { ease: .012, proud: .004, len: .1 }),
    trim: cell,
  }],
});

// --- tandem cabins: two seats behind one another in a drop --------------------------------------------

const drop = {
  engineBay: { 1: { z: -1.20, long: .65 } }, W: .70, FRONT: -1.92, REAR: 1.90, COWL: -1.40, WIND: -.52, BACK: .98, DECK: 1.56, TOP: .46, glassU: .66, hoodU: .7, tailU: .7, cowlDeep: .4, bulge: .04, rear: 'hatch', tailSill: .56,
  belt: [[-1.92, .62], [-1.7, .78], [-1.40, .90], [0, .96], [1.2, .98], [1.90, .82]], rail: [[-.52, 1.54], [0, 1.62], [.5, 1.59], [.98, 1.46]], crownRoof: .07, crownDeck: .09, bow: [.12, .06],
  wide: [[-1.92, .84], [-1.3, .97], [-.4, 1.04], [.6, 1], [1.90, .76]],
  cuts: { 0: -.92, [-1]: .18, [-2]: 1.04 }, nose: { from: -1.3, bow: .3, taper: .16, lean: [[.24, .16], [.45, 0], [.65, .08]] }, tail: { from: 1.1, bow: .2, taper: .12, lean: [[.24, -.2], [.5, 0], [.85, .0]] },
  prow: (f) => f.disc('badge', 0, .52, .04, -.02, .014, CHROME, METAL),
  bumper: (f) => f.wrap('bumper', [.30, .44], .03, COAT, { ease: .04, len: .1, proud: .008 }).bar('intake', [-.3, .3], [.31, .39], .038, BLACK, { ease: .012 }),
  stern: (f) => { f.pair('tail-light', [.20, .46], [.68, .73], .014, red(f), { ease: .01 }).pair('indicator', [.20, .46], [.62, .66], .014, amber(f), { ease: .01 }); f.plate(.59, .012, .14); },
  tailBumper: (f) => f.wrap('valance', [.24, .55], .02, BLACK, { ease: .02, len: .08, proud: .004 }),
  trim: (q, { S, s, a, b, roofed }) => { stripe(q, S, s, a, b, (z) => S.SILL + .01, (z) => .36 + .05 * Math.max(0, z), BLACK); if (roofed && !q.broken) stripe(q, S, s, a, b, (z) => S.belt(z) - .05, (z) => S.belt(z) - .02, STEEL); },
};
const dropLamp = (f, s, S) => { onDeck(f.q, S, 'housing', [[s * .40, -1.84], [s * .80, -1.76], [s * .84, -1.46], [s * .58, -1.54]], .008, BLACK); if (!f.broken) onDeck(f.q, S, 'lens', [[s * .46, -1.80], [s * .76, -1.73], [s * .79, -1.50], [s * .60, -1.56]], .022, LAMP); };
const tandemSeats = { '0,0': { at: [0, -.33, -.30], drive: true }, '-1,0': { at: [0, -.33, .74] } };
const tandemDash = { z: -.98, front: -1.36, wheel: [0, .94, -.74], console: false, half: .5 };
/** A wheel standing free on a strut beside the body, under a small mudguard. */
const cycleWing = (z, r, x0, x1) => (q, { S, s, a, b }) => {
  if (z < a || z > b) return;
  pontoon(q, s, { z, y: r, r: r + .03, h: .035, x0, x1, a0: 20, a1: 165, drop: .03, n: 8 });
  for (const d of [-.1, .1]) rod(q, 'arm', V(s * (S.W * .7), .36, z + d * 1.6), V(s * (x0 + .05), r, z + d * .3), .035, RAIL);
};
const tandem = road('tandem', 'Tandem car', FILE, {
  axles: { 1: -1.40, [-2]: 1.38 }, wheel: { kind: 'aero', r: .31, w: .075, track: .87 }, seats: tandemSeats, dash: tandemDash, lamp: dropLamp, mirror: carMirror,
  sections: [{ ...drop, ARCH: null, trim: (q, d) => { drop.trim(q, d); cycleWing(-1.40, .31, .74, .97)(q, d); cycleWing(1.38, .31, .74, .97)(q, d); } }],
});
/** Two little wheels let down beside a cabin motorcycle at rest. */
const outrigger = (q, d) => { if (d.mx !== -1) return; const { S, s } = d, z = .62; rod(q, 'leg', V(s * S.W * .8, .42, z), V(s * (S.W + .1), .13, z + .06), .05, RAIL); drum(q, 'foot-wheel', 'x', V(s * (S.W + .12), .1, z + .06), .1, .06, 10, BLACK); drum(q, 'foot-hub', 'x', V(s * (S.W + .152), .1, z + .06), .045, .012, 8, STEEL, METAL); };
const tandem2 = road('tandem2', 'Cabin motorcycle', FILE, {
  axles: { 1: -1.46, [-2]: 1.42 }, wheel: { kind: 'spokes', r: .37, w: .085, dark: true, parts: ['wheel_motorbike*', 'wheel', 'wheel_wide', 'wheel_slick'] }, seats: tandemSeats, dash: { ...tandemDash, yoke: (q) => { rod(q, 'handlebar', V(-.24, 0, 0), V(.24, 0, 0), .035, TRIM); for (const s of [-1, 1]) drum(q, 'grip', 'x', V(s * .2, 0, 0), .026, .1, 8, BLACK); } }, lamp: dropLamp, muffler: (q, S, { s }) => { drum(q, 'muffler', 'z', V(s * .44, .34, 1.6), .06, .6, 9, STEEL, METAL, .075); },
  sections: [{
    ...drop, engineBay: { 1: { z: -1.02, long: .6, floor: .36 }, [-2]: { z: 1.06, long: .6, floor: .36 } }, W: .62, TOP: .42, ARCH: null, glassU: .68, wide: [[-1.92, .5], [-1.6, .72], [-1.1, .98], [-.4, 1.06], [.6, 1], [1.90, .52]],
    // The nose and tail lifted clear of the wheels.
    nose: { ...drop.nose, from: -1.0, lift: .52, taper: .1 }, tail: { ...drop.tail, from: .95, lift: .5, taper: .1 },
    trim: (q, d) => { drop.trim(q, d); outrigger(q, d); },
    bumper: null, tailBumper: null, stern: (f) => { f.pair('tail-light', [.05, .3], [.72, .77], .014, red(f), { ease: .01 }).pair('indicator', [.05, .3], [.66, .70], .014, amber(f), { ease: .01 }); },
  }],
});
const tandem3 = road('tandem3', 'Three-wheeled tandem car', FILE, {
  axles: { 1: -1.46, [-2]: 1.36 }, wheel: { kind: 'aero', r: .33, w: .08, parts: ['wheel', 'wheel_wide', 'wheel_slick', 'wheel_motorbike*'] }, wheelAt: { [-2]: { track: .86 } }, seats: tandemSeats, dash: tandemDash, lamp: dropLamp,
  sections: [{
    ...drop, engineBay: { 1: { z: -1.02, long: .6, floor: .36 }, [-2]: { z: 1.4, long: .7 } }, ARCH: null, wide: [[-1.92, .5], [-1.6, .72], [-1.0, .98], [-.4, 1.04], [.6, 1.0], [1.90, .84]], nose: { ...drop.nose, from: -1.0, lift: .52, taper: .1 }, bumper: null,
    trim: (q, d) => { drop.trim(q, d); cycleWing(1.36, .33, .74, .97)(q, d); },
  }],
});

// --- the Beetle -----------------------------------------------------------------------------------

// Round roof, sloping lid, four separate wings with the lamps in them, running boards; the engine behind.
const beetle = road('beetle', 'Beetle', FILE, {
  skip: ['horn_car'], spots: { '-1,0': [-.14, .20] },
  axles: { 1: -1.82, [-1]: .30 }, wheel: { kind: 'classic', r: .36, w: .1, track: .97 }, muffler: null, seats: low(-.27, -.42), dash: { z: -1.2, front: -1.42, half: .62, console: false },
  lamp: (f, s, S) => {
    const c = V(s * .95, .73, -2.29);
    drum(f.q, 'lamp-pod', 'z', c.clone().add(V(0, -.01, .1)), .115, .26, 14, COAT, {}, .165); drum(f.q, 'lamp-ring', 'z', c.clone().add(V(0, 0, -.035)), .13, .03, 16, CHROME, METAL);
    if (!f.broken) drum(f.q, 'lens', 'z', c.clone().add(V(0, 0, -.055)), .075, .035, 14, LAMP, {}, .11);
    drum(f.q, 'indicator', 'z', V(s * .97, .93, -2.08), .03, .13, 8, f.broken ? TRIM : AMBER, {}, .045);
  },
  sections: [{
    W: .84, FRONT: -2.60, REAR: .92, COWL: -1.50, WIND: -1.14, BACK: .06, DECK: .40, TOP: .62, ARCH: null, edge: .95, glassU: .56, hoodU: .62, bulge: .035, top: .95, cowlDeep: .22,
    sec: [[.92, 0], [.98, .2], [1, .5], [.99, .8], [.95, 1]], SILL: .28,
    belt: [[-2.60, .50], [-2.52, .68], [-2.36, .84], [-2.1, .96], [-1.8, 1.035], [-1.50, 1.075], [0, 1.10], [.40, 1.08], [.60, .98], [.78, .80], [.88, .62], [.92, .50]],
    rail: [[-1.14, 1.56], [-.9, 1.655], [-.55, 1.70], [-.25, 1.675], [.06, 1.57]], crownRoof: .08, crownDeck: .10,
    wide: [[-2.60, .56], [-2.45, .66], [-2.1, .80], [-1.6, .95], [-1.1, 1], [.1, 1], [.5, .92], [.92, .70]], topWide: [[-1.14, .95], [-.6, 1], [.06, .88]], bow: [.05, .09],
    cuts: { 1: -2.3, 0: -1.2, [-1]: -.08 }, rearRow: -1, tailSill: .46, lidSill: .47,
    prow: (f) => f,
    bumper: (f) => { f.bar('bumper', [-.92, .92], [.37, .455], .16, CHROME, { depth: -.10, ease: .03, metal: true, step: .3 }); for (const x of [-.36, .36]) f.bar('guard', [x - .03, x + .03], [.33, .56], .18, CHROME, { depth: -.10, ease: .025, metal: true }); f.plate(.27, .168); f.pair('bracket', [.3, .36], [.38, .43], .12, TRIM, { ease: .01 }); },
    hoodTrim: (q, { S, c }) => { if (c.my === 0) { onDeck(q, S, 'crest', [[-.05, -2.44], [.05, -2.44], [.05, -2.32], [-.05, -2.32]], .02, CHROME, METAL); onDeck(q, S, 'handle', [[-.06, -2.56], [.06, -2.56], [.06, -2.53], [-.06, -2.53]], .03, CHROME, METAL); onDeck(q, S, 'spear', [[-.012, -2.3], [.012, -2.3], [.012, -1.54], [-.012, -1.54]], .012, CHROME, METAL); } },
    bootTrim: (q, { S, c }) => { const s = c.my <= 0 ? -1 : 1; for (const z of [.44, .475, .51, .545, .58]) onDeck(q, S, 'louvre', [[s * .04, z], [s * .44, z], [s * .44, z + .014], [s * .04, z + .014]], .012, BLACK); if (s < 0) onDeck(q, S, 'plate-lamp', [[-.1, .74], [.1, .74], [.1, .77], [-.1, .77]], .05, CHROME, METAL); if (s < 0) onDeck(q, S, 'plate', [[-.2, .80], [.2, .80], [.2, .86], [-.2, .86]], .02, WHITE); },
    tailBumper: (f) => { f.bar('bumper', [-.92, .92], [.35, .435], .12, CHROME, { depth: -.05, ease: .03, metal: true, step: .3 }); for (const x of [-.36, .36]) f.bar('guard', [x - .03, x + .03], [.31, .52], .14, CHROME, { depth: -.05, ease: .025, metal: true }); f.discs('exhaust', .22, .27, .032, -.3, .12, CHROME, METAL); },
    trim: (q, { S, s, a, b, mx, roofed }) => {
      if (mx === 1) pontoon(q, s, { z: -1.82, y: .36, r: .415, h: .15, x0: .66, x1: 1.12, front: 1.12, rear: 1.3, a0: -14, a1: 176, drop: .05, n: 12, foot: .3 });
      if (mx === -1) { pontoon(q, s, { z: .30, y: .36, r: .415, h: .15, x0: .66, x1: 1.12, front: 1.15, rear: 1.2, a0: 4, a1: 188, drop: .05, n: 12, foot: .3 }); drum(q, 'lamp-ring', 'z', V(s * .96, .62, .84), .085, .05, 12, CHROME, METAL, .07); if (!q.broken) drum(q, 'tail-light', 'z', V(s * .96, .62, .87), .066, .03, 12, red(q)); }
      if (mx === 0) { q.box('running-board', [Math.min(s * .80, s * 1.10), .27, a - .02, Math.max(s * .80, s * 1.10), .315, b + .02], .015, BLACK); q.box('board-trim', [Math.min(s * 1.09, s * 1.105), .275, a, Math.max(s * 1.09, s * 1.105), .312, b], .003, CHROME, METAL); }
      if (roofed) stripe(q, S, s, a, b, (z) => S.belt(z) - .115, (z) => S.belt(z) - .095, CHROME, .009);
    },
  }],
});

export const SMALL = [mini, micro, scompact, tandem, tandem2, tandem3, beetle];
