// Passenger cars. Each is a drawing for road-body.js: numbers for the surface, and what lies on its
// nose and tail. A sedan (vehicle-kit.js) is 5.75 × 2.4 × 1.69 m; the others keep to its scale.
import { flat } from './props.js';
import { AMBER, BLACK, CHROME, COAT, LAMP, LINER, METAL, RAIL, RED, STEEL, TRIM, V, WHITE, carMirror, deckBand, drum, fittings, knob, onDeck, onSide, lettering, road, rod, sign, stripe } from './road-body.js';

const FILE = 'road-cars.js';
const flip = (s, pts) => pts.map(([x, y]) => [s * x, y]);
const red = (f) => (f.broken ? TRIM : RED), amber = (f) => (f.broken ? TRIM : AMBER), clear = (f) => (f.broken ? TRIM : LAMP);
/** A headlight as an outline on the nose: housing, lens and indicator. */
const outline = (housing, lens, indicator, o = .02) => (f, s) => {
  f.poly('housing', flip(s, housing), o, TRIM);
  if (f.broken) return;
  f.poly('lens', flip(s, lens), o + .014, LAMP);
  if (indicator) f.poly('indicator', flip(s, indicator), o + .012, AMBER);
};
const low = (y = -.36, z = -.36) => ({ '0,0': { at: [-.5, y, z], drive: true }, '0,1': { at: [.5, y, z] } });
/** Roof rails of an estate or an SUV: on the roof tiles' own edges. */
export const roofRails = (paint = RAIL, h = .07) => (q, { S, us, z0, z1, brow, stern }) => {
  for (const s of [-1, 1]) if (Math.abs(us[s < 0 ? 0 : 1] - s) < .35 && Math.abs(us[s < 0 ? 0 : 1]) > .7) {
    const at = (z, y) => S.roof(s * .88, z).add(V(0, y, 0)), a = z0 + (brow ? .22 : 0), b = z1 - (stern ? .16 : 0);
    rod(q, 'roof-rail', at(a, h), at(b, h), .04, paint);
    for (const z of [a + .03, b - .03]) rod(q, 'rail-foot', at(z, -.01), at(z, h), .035, paint);
  }
};
/** A wing on the boot lid, drawn column by column. */
const spoiler = (h, z, w, paint = COAT, depth = .2) => (q, { S, us }) => {
  const lo = Math.min(...us) * S.EDGE, hi = Math.max(...us) * S.EDGE, y = S.belt(z) + h, a = Math.max(lo, -w), b = Math.min(hi, w);
  if (b - a < .05) return;
  q.bar('wing', [a, (a + b) / 2, b], [y, y + .035], [z - depth / 2, z + depth / 2], paint, { ease: .008 });
  const x = (Math.abs(a) > Math.abs(b) ? a : b) * .72;
  rod(q, 'wing-post', V(x, S.belt(z) + .03, z), V(x, y + .01, z), .05, TRIM, {});
};

// --- everyday cars --------------------------------------------------------------------------------

const hatch = road('hatch', 'Hatchback', FILE, {
  axles: { 1: -1.72, [-2]: 1.42 }, wheel: { kind: 'steel', r: .37, w: .12 },
  lamp: outline([[.58, .62], [1.10, .64], [1.11, .80], [.60, .775]], [[.62, .64], [.94, .65], [.95, .785], [.63, .765]], [[.96, .655], [1.09, .66], [1.095, .785], [.97, .78]]),
  sections: [{
    W: 1.17, FRONT: -2.84, REAR: 1.95, COWL: -1.70, WIND: -.95, BACK: 1.52, DECK: 1.92, TOP: .87, ARCH: .45,
    belt: [[-2.84, .80], [-2.5, .87], [-1.7, .96], [0, 1.0], [1.95, 1.07]], rail: [[-.95, 1.565], [-.4, 1.64], [.6, 1.66], [1.52, 1.61]],
    cuts: { 1: -2.2, 0: -1.12, [-1]: 0, [-2]: .94 }, rear: 'hatch', tailU: .74, tailSill: .60,
    nose: { from: -2.1, bow: .24, taper: .09, lean: [[.24, .05], [.55, 0], [.8, .05]] }, tail: { from: 1.2, bow: .14, taper: .06 },
    prow: (f) => f.bar('grille', [-.54, .54], [.665, .755], .016, TRIM, { ease: .012 }).slats('slat', [-.52, .52], [.67, .75], 2, .026, CHROME, .25).disc('badge', 0, .71, .045, -.02, .036, CHROME, METAL),
    bumper: (f) => f.wrap('bumper', [.33, .58], .07, COAT, { ease: .04 }).bar('intake', [-.62, .62], [.36, .49], .078, TRIM, { ease: .012 }).wrap('lip', [.21, .335], .045, TRIM, { ease: .015, proud: .004 }).discs('fog', .84, .44, .055, -.02, .08, clear(f)).plate(.5, .085),
    stern: (f) => { f.polys('lamp', [[.80, .74], [1.09, .74], [1.07, 1.03], [.84, 1.03]], .016, TRIM); f.polys('tail-light', [[.83, .87], [1.08, .87], [1.06, 1.01], [.855, 1.01]], .028, red(f)); f.polys('reverse', [[.82, .76], [1.08, .76], [1.08, .855], [.83, .855]], .028, amber(f)); f.plate(.76); f.disc('badge', 0, .97, .045, -.02, .02, CHROME, METAL); },
    tailBumper: (f) => f.wrap('bumper', [.34, .60], .075, COAT, { ease: .04 }).wrap('valance', [.21, .345], .05, TRIM, { ease: .015, proud: .004 }).bar('rub', [-1.0, 1.0], [.47, .505], .088, TRIM, { ease: .006 }),
    roofTrim: (q, { S, stern, us, mx }) => { if (stern) { const at = (u, z, y) => S.roof(u, z).add(V(0, y, 0)); q.sheet('lip', [at, at].map((_, i) => us.map((u) => at(u, S.BACK + (i ? .13 : -.04), i ? -.005 : .012))), V(0, 1, .2), COAT, { thick: .02 }); }; },
  }],
});

const wagonShape = {
  W: 1.2, FRONT: -2.88, REAR: 2.86, COWL: -1.72, WIND: -.93, BACK: 2.3, DECK: 2.8, TOP: .87,
  belt: [[-2.88, .78], [-2.62, .85], [-1.72, .955], [0, .985], [2.86, 1.04]], rail: [[-.93, 1.53], [-.4, 1.60], [1, 1.62], [2.3, 1.57]],
  cuts: { 1: -2.25, 0: -1.12, [-1]: 0, [-2]: 1.05, [-3]: 2.15 }, rear: 'hatch', tailU: .76, tailSill: .60,
  nose: { from: -2.05, bow: .24, taper: .085 }, tail: { from: 2.1, bow: .13, taper: .05 },
};
const wagon = road('wagon', 'Station wagon', FILE, {
  axles: { 1: -1.76, [-2]: 1.64 },
  lamp: (f, s) => { f.bar('housing', s < 0 ? [-1.13, -.6] : [.6, 1.13], [.60, .755], .03, TRIM); f.lens('lens', s < 0 ? [-.98, -.63] : [.63, .98], [.618, .737], .044); f.lens('indicator', s < 0 ? [-1.12, -.995] : [.995, 1.12], [.618, .737], .042, AMBER); },
  sections: [{
    ...wagonShape,
    prow: (f) => f.bar('grille-rim', [-.57, .57], [.60, .765], .02, CHROME, { ease: .012, metal: true }).bar('grille', [-.54, .54], [.62, .745], .03, TRIM, { ease: .01 }).teeth('slat', [-.52, .52], [.63, .735], 14, .04, CHROME, .25),
    bumper: (f) => f.wrap('bumper', [.33, .57], .075, COAT, { ease: .035 }).bar('intake', [-.62, .62], [.365, .46], .084, TRIM, { ease: .012 }).wrap('lip', [.21, .335], .05, TRIM, { ease: .015, proud: .004 }).pair('fog', [.78, .92], [.385, .455], .085, clear(f), { ease: .01 }).plate(.48, .09),
    stern: (f) => { f.pair('lamp', [.88, 1.13], [.70, 1.0], .02, TRIM); f.pair('tail-light', [.9, 1.12], [.84, .985], .034, red(f)); f.pair('indicator', [.9, 1.12], [.775, .832], .034, amber(f)); f.pair('reverse', [.9, 1.12], [.715, .765], .034, clear(f)); f.plate(.74).bar('garnish', [-.32, .32], [.85, .88], .022, CHROME, { ease: .006, metal: true }); },
    tailBumper: (f) => f.wrap('bumper', [.34, .60], .075, COAT, { ease: .035 }).bar('step', [-.85, .85], [.575, .612], .08, TRIM, { ease: .008 }).wrap('valance', [.21, .345], .05, TRIM, { ease: .015, proud: .004 }),
    roofTrim: roofRails(CHROME),
  }],
});

// The cruiser: a long saloon whose tailgate carries the rear window (CDDA gives it a cargo door).
const cruiserShape = {
  ...wagonShape, W: 1.22, BACK: 1.35, DECK: 2.12, TOP: .88,
  belt: [[-2.88, .80], [-2.62, .87], [-1.72, .965], [0, .99], [1.6, 1.02], [2.5, 1.03], [2.86, .99]], rail: [[-.93, 1.53], [-.4, 1.60], [.6, 1.61], [1.35, 1.53]],
  tailU: .77, tailSill: .60,
};
const cruiserFace = {
  prow: (f) => f.bar('grille', [-.56, .56], [.60, .755], .024, TRIM, { ease: .012 }).slats('slat', [-.53, .53], [.615, .745], 5, .036, TRIM, .35).bar('grille-bar', [-.55, .55], [.752, .772], .03, CHROME, { ease: .005, metal: true }),
  bumper: (f) => f.wrap('bumper', [.33, .57], .08, COAT, { ease: .035 }).bar('intake', [-.7, .7], [.36, .45], .088, TRIM, { ease: .012 }).wrap('lip', [.21, .335], .05, TRIM, { ease: .015, proud: .004 }),
  stern: (f) => { f.pair('lamp', [.60, 1.16], [.74, .93], .016, TRIM); f.pair('tail-light', [.62, 1.15], [.80, .92], .03, red(f)); f.pair('indicator', [.92, 1.15], [.75, .79], .03, amber(f)); f.pair('reverse', [.62, .9], [.75, .79], .03, clear(f)); f.plate(.72); },
  tailBumper: (f) => f.wrap('bumper', [.34, .60], .08, COAT, { ease: .035 }).wrap('valance', [.21, .345], .05, TRIM, { ease: .015, proud: .004 }),
};
const cruiserLamp = outline([[.58, .605], [1.13, .605], [1.14, .775], [.59, .775]], [[.61, .625], [.96, .625], [.96, .757], [.61, .757]], [[.985, .625], [1.115, .625], [1.12, .757], [.985, .757]], .03);
/** A push bar before the grille, each column its own part. */
const pushBar = (f) => {
  f.bar('push-bar', [-.62, .62], [.40, .46], .2, BLACK, { depth: -.14, ease: .02 }).bar('push-top', [-.62, .62], [.74, .80], .2, BLACK, { depth: -.14, ease: .02 });
  for (const x of [-.5, .5]) f.bar('push-post', [x - .05, x + .05], [.36, .86], .22, BLACK, { depth: -.12, ease: .02 }).bar('push-arm', [x - .025, x + .025], [.42, .50], .16, TRIM, { ease: .01 });
};
const police = road('police', 'Police car', FILE, {
  axles: { 1: -1.76, [-2]: 1.64 }, wheel: { kind: 'steel' }, paints: { '*': 0x1b1d22 }, lamp: cruiserLamp,
  sections: [{
    ...cruiserShape, ...cruiserFace,
    bumper: (f) => { cruiserFace.bumper(f); pushBar(f); },
    trim: (q, d) => { doorWhite(q, d, ['POLICE', '#1b2a4a']); },
  }],
});
/** White front and rear doors with lettering across them: police cars. */
export function doorWhite(q, { S, s, a, b, cell }, [text, ink], { y0 = .30, y1 = null } = {}) {
  if (!cell.includes('d')) return;
  const t = (z) => S.belt(z) - .012;
  stripe(q, S, s, a + .012, b - .012, (z) => Math.max(y0, S.archAt(z) + .03), y1 ?? t, WHITE);
  const zs = [-1.1, 1.03], w = [zs[0] + .1, zs[1] - .25];
  if (b > w[0] && a < w[1] && !q.broken) sign(q, S, s, [Math.max(a + .015, w[0]), Math.min(b - .015, w[1])], [.56, .82], lettering(text, ink), { whole: w, off: .016, ppm: 90 });
}
const fbi = road('fbi', 'Unmarked federal car', FILE, {
  axles: { 1: -1.76, [-2]: 1.64, [-3]: 1.64 }, paints: { '*': 0x15161a }, lamp: cruiserLamp,
  // One blue lamp standing on the roof over the front passenger.
  beacon: (q, { S, x, paint }) => { const v = S.roof(x / S.TOP, -.45); drum(q, 'beacon-foot', 'y', v.clone().add(V(0, .015, 0)), .1, .04, 12, TRIM); if (!q.broken) drum(q, 'beacon', 'y', v.add(V(0, .085, 0)), .08, .1, 12, paint, {}, .055); },
  sections: [{ ...cruiserShape, ...cruiserFace, bumper: (f) => cruiserFace.bumper(f).pair('grille-lamp', [.3, .44], [.47, .53], .09, f.broken ? TRIM : flat(0x3a66b8), { ease: .01 }), roofTrim: (q, { S, stern, c }) => { if (stern && c.my === 1) for (const x of [-.2, .1]) rod(q, 'aerial', S.roof(x, 1.0), S.roof(x, 1.0).add(V(0, .3, .1)), .014, TRIM); } }],
});

// --- two doors ------------------------------------------------------------------------------------

const coupeShape = {
  W: 1.17, FRONT: -2.86, REAR: 1.88, COWL: -1.50, WIND: -.66, BACK: .52, DECK: 1.32, TOP: .83, ARCH: .45,
  belt: [[-2.86, .72], [-2.5, .80], [-1.9, .87], [-1.4, .905], [0, .93], [1.32, .985], [1.88, .95]], rail: [[-.66, 1.42], [-.2, 1.475], [.2, 1.475], [.52, 1.43]], crownRoof: .075,
  cuts: { 1: -2.24, 0: -1.12, [-1]: .36, [-2]: 1.36 },
  nose: { from: -2.0, bow: .28, taper: .1, lean: [[.24, .08], [.5, 0], [.75, .06]] }, tail: { from: 1.3, bow: .16, taper: .07 },
};
const coupeAxles = { 1: -1.76, [-1]: .88 };
const coupe = road('coupe', 'Coupe', FILE, {
  axles: coupeAxles, wheel: { kind: 'alloy', r: .38 }, seats: low(-.33, -.30),
  lamp: outline([[.52, .58], [1.03, .60], [1.10, .755], [.56, .69]], [[.56, .60], [.90, .61], [.93, .72], [.585, .68]], [[.93, .615], [1.02, .62], [1.075, .74], [.96, .722]]),
  sections: [{
    ...coupeShape,
    prow: (f) => f.poly('grille', [[-.44, .58], [.0, .56], [.0, .70], [-.48, .70]], .016, TRIM).poly('grille', [[.0, .56], [.44, .58], [.48, .70], [.0, .70]], .016, TRIM).slats('slat', [-.42, .42], [.59, .69], 3, .026, CHROME, .25),
    bumper: (f) => f.wrap('bumper', [.30, .55], .06, COAT, { ease: .045 }).bar('intake', [-.55, .55], [.33, .45], .068, TRIM, { ease: .015 }).wrap('lip', [.2, .31], .05, TRIM, { ease: .015, proud: .004 }).discs('fog', .82, .40, .06, -.02, .07, clear(f)).plate(.46, .075, .17),
    stern: (f) => { f.polys('lamp', [[.52, .72], [1.07, .70], [1.05, .88], [.56, .84]], .012, TRIM); f.polys('tail-light', [[.55, .735], [.86, .725], [.86, .845], [.585, .825]], .026, red(f)); f.polys('indicator', [[.88, .725], [1.05, .715], [1.035, .865], [.88, .85]], .026, amber(f)); f.plate(.63); f.bar('garnish', [-.5, .5], [.87, .885], .016, CHROME, { ease: .004, metal: true }); },
    tailBumper: (f) => f.wrap('bumper', [.32, .56], .07, COAT, { ease: .045 }).wrap('valance', [.2, .33], .045, TRIM, { ease: .015, proud: .004 }),
  }],
});

// Long bonnet, short deck, a full-width grille with round lamps, a scoop and two stripes.
const muscle = road('muscle', 'Muscle car', FILE, {
  axles: coupeAxles, wheel: { kind: 'spokes', r: .4, w: .145 }, seats: low(-.33, -.24), dash: { z: -1.02 },
  lamp: (f, s) => { for (const x of [.72, .94]) f.round(s * x, .64, x > .8 ? .095 : .078, .0); },
  sections: [{
    ...coupeShape, W: 1.21, COWL: -1.32, WIND: -.66, BACK: .34, DECK: 1.42, TOP: .84, edge: .92,
    belt: [[-2.86, .78], [-2.4, .855], [-1.4, .90], [-.5, .90], [.5, .97], [.95, 1.02], [1.42, 1.0], [1.88, .96]], rail: [[-.66, 1.43], [-.2, 1.48], [.34, 1.45]],
    wide: [[-2.86, .97], [-1.76, 1], [-.5, .955], [.2, .97], [.88, 1.015], [1.88, .97]], sec: [[.90, 0], [.965, .2], [1, .55], [.99, .82], [.92, 1]], crownDeck: .045, hoodU: .78, hoodLines: [.14, .4],
    hood: (u, z) => (z < -1.4 && u < .42 ? .035 * Math.min(1, (.42 - u) / .1) * Math.min(1, (-1.35 - z) / .3) : 0),
    nose: { from: -2.3, bow: .1, taper: .03, lean: [[.24, .16], [.55, .05], [.8, -.03]] }, tail: { from: 1.4, bow: .06, taper: .03, lean: [[.24, -.1], [.6, 0], [.95, -.04]] },
    prow: (f) => { f.bar('grille', [-1.09, 1.09], [.53, .75], .002, BLACK, { ease: .01 }); f.slats('slat', [-.6, .6], [.55, .73], 4, .012, STEEL, .16); f.bar('grille-rim', [-1.1, 1.1], [.748, .768], .012, CHROME, { ease: .004, metal: true }); f.disc('badge', 0, .64, .05, -.02, .03, RED); },
    bumper: (f) => f.wrap('bumper', [.40, .53], .09, CHROME, { ease: .03, metal: true, len: .22 }).wrap('valance', [.24, .41], .02, COAT, { ease: .02, proud: .004 }).pair('marker', [.72, .92], [.30, .355], .03, amber(f), { ease: .008 }).plate(.30, .035),
    hoodTrim: (q, { S, c }) => {
      const s = c.my <= 0 ? -1 : 1;
      deckBand(q, S, [s * .1, s * .3], -2.85, -1.36, BLACK);
      onDeck(q, S, 'scoop', [[s * .02, -2.0], [s * .24, -2.0], [s * .24, -1.6], [s * .02, -1.6]], .055, COAT);
      onDeck(q, S, 'scoop-mouth', [[s * .03, -2.012], [s * .22, -2.012], [s * .22, -1.95], [s * .03, -1.95]], .045, BLACK);
    },
    roofTrim: (q, { S, us, z0, z1 }) => { if (!q.broken) for (const s of [-1, 1]) if (us[0] <= s * .1 && us[1] >= s * .1 && Math.sign(us[0] + us[1]) === s) q.sheet('stripe', [z0, (z0 + z1) / 2, z1].map((z) => [.12, .36].map((u) => S.roof(s * u, z).add(V(0, .008, 0)))), V(0, 1, 0), BLACK, { back: null }); },
    bootTrim: (q, d) => { spoiler(.075, 1.74, .98)(q, d); const s = d.c.my <= 0 ? -1 : 1; deckBand(q, d.S, [s * .1, s * .3], 1.45, 1.87, BLACK); },
    stern: (f) => { f.bar('panel', [-1.08, 1.08], [.68, .87], .002, BLACK, { ease: .01 }); for (const x of [.62, .8, .98]) f.pair('tail-light', [x - .07, x + .07], [.70, .85], .018, red(f), { ease: .012 }); f.plate(.71, .02); },
    tailBumper: (f) => f.wrap('bumper', [.50, .62], .09, CHROME, { ease: .03, metal: true, len: .22 }).wrap('valance', [.24, .51], .01, COAT, { ease: .02, proud: .004 }).pair('reverse', [.56, .7], [.38, .44], .022, clear(f), { ease: .008 }).discs('exhaust', .72, .25, .05, -.1, .06, CHROME, METAL),
    fittings: (q, d) => { fittings(q, d); if (!q.broken) stripe(q, d.S, d.s, d.a + .01, d.b - .01, .36, .42, BLACK); },
  }],
});

const sportscoupe = road('sportscoupe', 'Sports coupe', FILE, {
  axles: coupeAxles, wheel: { kind: 'spokes', r: .4, w: .14 }, seats: low(-.38, -.28),
  lamp: outline([[.46, .53], [1.0, .585], [1.10, .70], [.98, .715], [.50, .605]], [[.52, .55], [.88, .59], [.93, .69], [.56, .605]], [[.90, .595], [.99, .605], [1.07, .69], [.95, .695]], .012),
  sections: [{
    ...coupeShape, W: 1.21, COWL: -1.62, WIND: -.62, BACK: .36, DECK: 1.40, TOP: .80,
    belt: [[-2.86, .65], [-2.5, .755], [-1.76, .91], [-1.2, .88], [-.2, .89], [.88, .985], [1.40, .985], [1.88, .95]], rail: [[-.62, 1.36], [-.2, 1.405], [.36, 1.37]], crownRoof: .07,
    wide: [[-2.86, .98], [-1.76, 1.01], [-.7, .965], [0, .975], [.88, 1.02], [1.88, .97]], edge: .9, crownDeck: .04, hoodLines: [.2, .5],
    hood: (u, z) => (z < -1.6 && u > .2 && u < .5 ? .02 : 0),
    nose: { from: -2.1, bow: .36, taper: .1, lean: [[.24, .02], [.42, -.03], [.7, .12]] }, tail: { from: 1.3, bow: .14, taper: .05, lean: [[.24, -.08], [.6, .02], [.95, .02]] },
    prow: (f) => f.bar('nose-slot', [-.4, .4], [.545, .60], .008, TRIM, { ease: .01 }).disc('badge', 0, .575, .04, -.02, .022, CHROME, METAL),
    bumper: (f) => { f.wrap('bumper', [.28, .53], .05, COAT, { ease: .05 }); f.poly('intake', [[-.55, .29], [0, .27], [0, .47], [-.42, .47]], .06, BLACK).poly('intake', [[0, .27], [.55, .29], [.42, .47], [0, .47]], .06, BLACK).slats('mesh', [-.42, .42], [.29, .45], 4, .068, TRIM, .25); f.polys('duct', [[.66, .29], [1.02, .32], [1.02, .42], [.76, .46]], .058, BLACK); f.wrap('splitter', [.17, .24], .1, BLACK, { ease: .01, len: .2, proud: .01 }); },
    bootTrim: spoiler(.13, 1.72, 1.0, COAT, .24),
    stern: (f) => { f.polys('lamp', [[.56, .74], [1.05, .72], [1.05, .86], [.70, .88], [.56, .82]], .008, BLACK); f.discs('tail-light', .72, .795, .055, -.02, .024, red(f)).discs('tail-light', .9, .795, .062, -.02, .024, red(f)); f.plate(.60); },
    tailBumper: (f) => f.wrap('bumper', [.32, .56], .06, COAT, { ease: .045 }).wrap('diffuser', [.18, .33], .04, BLACK, { ease: .012, proud: .004 }).teeth('fin', [-.4, .4], [.18, .31], 5, .06, BLACK, .15).discs('exhaust', .6, .27, .055, -.1, .085, CHROME, METAL),
    trim: (q, { S, s, a, b, cell }) => { if (cell.includes('d')) onSide(q, S, s, 'vent', [[a + .05, .52], [a + .20, .52], [a + .15, .70], [a + .05, .74]], .006, BLACK); },
  }],
});

// --- sports cars ----------------------------------------------------------------------------------

const sportsShape = {
  W: 1.22, FRONT: -2.86, REAR: 1.88, COWL: -1.42, WIND: -.50, BACK: .42, DECK: 1.62, TOP: .80, ARCH: .455, hood: (u, z) => (z < -1.1 ? -.055 * Math.min(1, Math.max(0, (.86 - u) / .24)) * Math.min(1, (z + 2.86) / .6) : 0),
  belt: [[-2.86, .62], [-2.4, .75], [-1.76, .905], [-1.1, .85], [0, .87], [1.42, .97], [1.88, .92]], rail: [[-.50, 1.33], [-.1, 1.37], [.42, 1.33]], crownRoof: .065,
  wide: [[-2.86, .98], [-1.76, 1.01], [-.7, .955], [.1, .965], [1.42, 1.02], [1.88, .98]], edge: .9, crownDeck: .045, bow: [.12, .06],
  cuts: { 1: -2.26, 0: -1.06, [-1]: .30, [-2]: .92 }, rear: 'hatch', tailU: .76, tailSill: .56,
  nose: { from: -2.1, bow: .34, taper: .12, lean: [[.24, .02], [.42, -.02], [.7, .14]] }, tail: { from: 1.3, bow: .16, taper: .06, lean: [[.24, -.06], [.6, .02], [.95, -.04]] },
};
const sports = road('sports', 'Sports car', FILE, {
  axles: { 1: -1.74, [-2]: 1.40 }, wheel: { kind: 'spokes', r: .4, w: .15 }, seats: low(-.42, -.18), dash: { z: -1.0 },
  lamp: (f, s, S) => { onDeck(f.q, S, 'housing', [[s * .56, -2.66], [s * .84, -2.56], [s * .88, -2.2], [s * .70, -2.26]], .008, BLACK); if (!f.broken) { onDeck(f.q, S, 'lens', [[s * .60, -2.62], [s * .81, -2.54], [s * .84, -2.26], [s * .71, -2.31]], .02, LAMP); } f.polys('marker', [[.86, .44], [1.04, .44], [1.04, .50], [.88, .50]], .045, amber(f)); },
  sections: [{
    ...sportsShape,
    prow: (f) => f.disc('badge', 0, .56, .045, -.02, .014, CHROME, METAL),
    bumper: (f) => { f.wrap('bumper', [.26, .5], .04, COAT, { ease: .05 }); f.poly('intake', [[-.66, .28], [0, .26], [0, .46], [-.50, .45]], .052, BLACK).poly('intake', [[0, .26], [.66, .28], [.50, .45], [0, .46]], .052, BLACK).slats('mesh', [-.5, .5], [.28, .44], 3, .06, STEEL, .14); f.wrap('splitter', [.17, .225], .08, BLACK, { ease: .01, len: .24, proud: .01 }); },
    hoodTrim: (q, { S, c }) => { const s = c.my <= 0 ? -1 : 1; for (const z of [-1.98, -1.88, -1.78]) onDeck(q, S, 'louvre', [[s * .22, z], [s * .48, z], [s * .48, z + .05], [s * .22, z + .05]], .006, BLACK, { depth: .02 }); },
    tailTrim: (q, { S, u0, u1 }) => spoiler(.10, 1.76, 1.02, COAT, .22)(q, { S, us: [u0, u1] }),
    stern: (f) => { f.discs('ring', .64, .72, .09, -.03, .01, BLACK).discs('ring', .87, .72, .09, -.03, .01, BLACK); f.discs('tail-light', .64, .72, .074, -.02, .022, red(f)).discs('tail-light', .87, .72, .074, -.02, .022, red(f)); f.plate(.60, .012, .17); },
    tailBumper: (f) => f.wrap('bumper', [.32, .54], .05, COAT, { ease: .045 }).wrap('diffuser', [.18, .33], .03, BLACK, { ease: .012, proud: .004 }).teeth('fin', [-.5, .5], [.18, .31], 6, .05, BLACK, .14).discs('exhaust', .18, .30, .055, -.1, .075, CHROME, METAL),
    trim: (q, { S, s, a, b, mx }) => { if (mx === -1) onSide(q, S, s, 'intake', [[a + .06, .52], [b - .16, .60], [b - .16, .74], [a + .06, .70]], .004, BLACK); },
  }],
});

// A closed racing car: numbers, a big wing, a splitter, no lamps to speak of.
const number = (n) => (ctx, x, y, w, h) => { ctx.clearRect(x, y, w, h); ctx.fillStyle = '#f2f2ee'; ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, Math.min(w, h) / 2 - 1, 0, 7); ctx.fill(); ctx.fillStyle = '#15161a'; ctx.font = `900 ${Math.round(h * .62)}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(n, x + w / 2, y + h * .54); };
const racing = road('racing', 'Racing car', FILE, {
  axles: { 1: -1.74, [-2]: 1.40 }, wheel: { kind: 'spokes', r: .4, w: .17, dark: true }, seats: low(-.46, -.18), dash: { z: -1.0 },
  lamp: (f, s, S) => { onDeck(f.q, S, 'housing', [[s * .58, -2.62], [s * .84, -2.48], [s * .86, -2.3], [s * .62, -2.42]], .006, BLACK); if (!f.broken) onDeck(f.q, S, 'lens', [[s * .62, -2.57], [s * .81, -2.47], [s * .82, -2.35], [s * .65, -2.44]], .016, flat(0xe7d873)); },
  sections: [{
    ...sportsShape, W: 1.28, ARCH: .455, hood: (u, z) => (z < -1.1 ? -.07 * Math.min(1, Math.max(0, (.86 - u) / .24)) * Math.min(1, (z + 2.86) / .6) : 0), COWL: -1.5, WIND: -.58, BACK: .34, DECK: 1.5, TOP: .76, rail: [[-.58, 1.27], [-.1, 1.30], [.34, 1.27]], SILL: .17,
    belt: [[-2.86, .52], [-2.4, .70], [-1.74, .90], [-1.0, .80], [.2, .82], [1.40, .95], [1.88, .90]],
    prow: (f) => f,
    bumper: (f) => { f.wrap('bumper', [.24, .42], .03, COAT, { ease: .04 }); f.bar('intake', [-.8, .8], [.25, .385], .045, BLACK, { ease: .015 }).slats('mesh', [-.76, .76], [.26, .375], 3, .055, STEEL, .14); f.wrap('splitter', [.12, .165], .2, BLACK, { ease: .01, len: .4, proud: .06 }).polys('dive-plane', [[1.02, .40], [1.2, .46], [1.2, .485], [1.02, .43]], .12, BLACK); },
    hoodTrim: (q, { S, c }) => { const s = c.my <= 0 ? -1 : 1; for (const z of [-2.06, -1.94, -1.82]) onDeck(q, S, 'louvre', [[s * .1, z], [s * .56, z], [s * .56, z + .06], [s * .1, z + .06]], .006, BLACK, { depth: .02 }); deckBand(q, S, [0, s * .07], -2.85, -1.52, WHITE); },
    tailTrim: (q, { S, u0, u1 }) => { spoiler(.46, 1.84, 1.2, BLACK, .34)(q, { S, us: [u0, u1] }); },
    stern: (f) => { f.pair('tail-light', [.62, 1.12], [.74, .78], .014, red(f), { ease: .006 }); f.bar('vent', [-.9, .9], [.60, .70], .004, BLACK, { ease: .01 }).slats('mesh', [-.88, .88], [.605, .695], 3, .012, STEEL, .14); },
    tailBumper: (f) => f.wrap('bumper', [.36, .56], .04, COAT, { ease: .04 }).wrap('diffuser', [.14, .37], .05, BLACK, { ease: .012, proud: .004 }).teeth('fin', [-.8, .8], [.13, .34], 9, .14, BLACK, .1),
    trim: (q, { S, s, a, b, cell, mx, last }) => {
      if (cell.includes('d') && !q.broken) sign(q, S, s, [-.62, -.14], [.32, .78], number('27'), { ppm: 90 });
      if (last) onSide(q, S, s, 'end-plate', [[1.66, .82], [1.9, .80], [1.9, 1.02], [1.7, 1.02]], .02, BLACK);
      if (mx === -1 || cell.includes('d')) stripe(q, S, s, a, b, .17, .25, BLACK, .02);
      if (!q.broken) stripe(q, S, s, a + .01, b - .01, (z) => S.belt(z) - .09, (z) => S.belt(z) - .05, WHITE);
    },
  }],
});

// The engine behind the seats: a wedge with a front luggage lid, side intakes and louvres.
const superCar = road('super', 'Super car', FILE, {
  axles: { 1: -1.80, [-2]: 1.24 }, wheel: { kind: 'spokes', r: .4, w: .165, dark: true }, seats: low(-.47, -.34), dash: { z: -1.24, drop: .3 }, muffler: null,
  lamp: (f, s, S) => { onDeck(f.q, S, 'housing', [[s * .50, -2.70], [s * .86, -2.50], [s * .90, -2.24], [s * .80, -2.34]], .006, BLACK); if (!f.broken) { onDeck(f.q, S, 'lens', [[s * .58, -2.64], [s * .84, -2.49], [s * .87, -2.32], [s * .80, -2.40]], .016, LAMP); } },
  sections: [{
    engineBay: { [-2]: { z: 1.36 } }, W: 1.26, FRONT: -2.86, REAR: 1.88, COWL: -1.94, WIND: -.72, BACK: .06, DECK: .98, TOP: .72, ARCH: .45, SILL: .19, edge: .88, tailSill: .5, roofU: .8,
    belt: [[-2.86, .52], [-2.4, .74], [-1.8, .875], [-1.25, .80], [0, .82], [.7, .94], [1.24, .985], [1.88, .93]], rail: [[-.72, 1.255], [-.3, 1.29], [.06, 1.27]], crownRoof: .055, crownDeck: .02,
    wide: [[-2.86, .96], [-1.8, 1], [-1.0, .93], [-.2, .945], [.5, 1.0], [1.24, 1.02], [1.88, .99]], sec: [[.94, 0], [1, .22], [.955, .50], [1, .78], [.88, 1]], bow: [.16, .06], hoodLines: [.35],
    cuts: { 1: -2.28, 0: -1.24, [-1]: .22, [-2]: .74 }, rearRow: -1, lidSill: .36, hood: (u, z) => (z < -1.3 ? -.075 * Math.min(1, Math.max(0, (.86 - u) / .24)) * Math.min(1, (z + 2.86) / .6) : 0), archPow: 2.4, curvy: true,
    nose: { from: -2.2, bow: .42, taper: .1, lean: [[.19, -.02], [.34, -.04], [.55, .16]] }, tail: { from: 1.4, bow: .12, taper: .04, lean: [[.19, -.14], [.55, .0], [.95, .02]] },
    bumper: (f) => { f.pair('intake', [.46, 1.06], [.23, .37], .014, BLACK, { ease: .02, step: .2 }); f.bar('mouth', [-.3, .3], [.22, .30], .012, BLACK, { ease: .012 }); f.wrap('splitter', [.13, .185], .07, BLACK, { ease: .01, len: .24, proud: .01 }); },
    bootTrim: (q, { S, c }) => { const s = c.my <= 0 ? -1 : 1; for (const z of [1.08, 1.22, 1.36, 1.50]) onDeck(q, S, 'louvre', [[s * .02, z], [s * .46, z], [s * .46, z + .07], [s * .02, z + .07]], .02, BLACK); spoiler(.16, 1.74, 1.08, COAT, .26)(q, { S, us: [Math.min(0, s * .75), Math.max(0, s * .75)] }); },
    stern: (f) => { f.bar('panel', [-1.12, 1.12], [.62, .84], .002, BLACK, { ease: .012 }).slats('mesh', [-.6, .6], [.64, .82], 4, .01, STEEL, .14); f.polys('tail-light', [[.70, .72], [1.10, .76], [1.10, .80], [.70, .775]], .016, red(f)).polys('tail-light', [[.70, .66], [.98, .68], [.98, .715], [.70, .70]], .016, red(f)); },
    tailBumper: (f) => f.bar('plate', [-.17, .17], [.48, .57], .02, WHITE, { ease: .004 }).wrap('diffuser', [.15, .42], .05, BLACK, { ease: .012, proud: .004 }).teeth('fin', [-.7, .7], [.14, .40], 8, .09, BLACK, .12).discs('exhaust', .62, .33, .065, -.1, .11, CHROME, METAL),
    trim: (q, { S, s, a, b, mx, cell }) => { if (mx === -1) { onSide(q, S, s, 'intake', [[a + .04, .36], [b - .02, .54], [b - .02, .82], [a + .04, .78]], .002, BLACK); onSide(q, S, s, 'intake-blade', [[a + .01, .30], [a + .07, .34], [a + .07, .80], [a + .01, .80]], .03, COAT); } if (cell.includes('d')) stripe(q, S, s, a, b, .19, .27, BLACK, .015); },
  }],
});

// --- shooting brakes: a sports car's nose, an estate's tail ---------------------------------------

const brakeFace = {
  prow: (f) => { f.poly('grille', [[-.5, .50], [0, .49], [0, .715], [-.42, .70]], .012, BLACK).poly('grille', [[0, .49], [.5, .50], [.42, .70], [0, .715]], .012, BLACK).slats('slat', [-.42, .42], [.51, .69], 5, .022, CHROME, .18).disc('badge', 0, .60, .05, -.02, .034, CHROME, METAL); },
  bumper: (f) => f.wrap('bumper', [.29, .50], .05, COAT, { ease: .045 }).bar('intake', [-.6, .6], [.31, .42], .058, BLACK, { ease: .015 }).wrap('lip', [.19, .30], .045, TRIM, { ease: .015, proud: .004 }).polys('duct', [[.72, .32], [1.0, .34], [1.0, .43], [.78, .43]], .056, BLACK),
  stern: (f) => { f.polys('lamp', [[.52, .76], [1.10, .78], [1.10, .88], [.62, .90]], .01, BLACK).polys('tail-light', [[.56, .775], [1.09, .79], [1.09, .865], [.64, .885]], .022, red(f)); f.plate(.62).disc('badge', 0, .86, .04, -.02, .018, CHROME, METAL); },
  tailBumper: (f) => f.wrap('bumper', [.32, .57], .055, COAT, { ease: .045 }).wrap('valance', [.19, .33], .04, TRIM, { ease: .015, proud: .004 }).polys('exhaust', [[.56, .22], [.82, .22], [.82, .30], [.56, .30]], .06, CHROME, METAL),
};
const brakeShape = (long) => {
  const d = long ? .98 : 0;
  return {
    W: 1.21, FRONT: -2.86, REAR: 1.88 + d, COWL: -1.44, WIND: -.58, BACK: 1.26 + d, DECK: 1.80 + d, TOP: .80, ARCH: .445, edge: .9,
    belt: [[-2.86, .73], [-2.4, .80], [-1.76, .91], [-1, .90], [0, .915], [1.4 + d, 1.0], [1.88 + d, .99]], rail: [[-.58, 1.40], [-.1, 1.45], [.4 + d * .6, 1.45], [1.26 + d, 1.385]], crownRoof: .07,
    wide: [[-2.86, .98], [-1.76, 1.005], [-.7, .965], [0, .97], [1.42 + d, 1.015], [1.88 + d, .98]], crownDeck: .045,
    cuts: long ? { 1: -2.26, 0: -1.10, [-1]: .24, [-2]: 1.02, [-3]: 1.9 } : { 1: -2.26, 0: -1.10, [-1]: .24, [-2]: .92 }, rear: 'hatch', tailU: .76, tailSill: .57,
    nose: { from: -2.1, bow: .3, taper: .1, lean: [[.24, .02], [.5, 0], [.8, .06]] }, tail: { from: 1.1 + d, bow: .18, taper: .08 },
    ...brakeFace,
    roofTrim: (q, { S, stern, us }) => { if (stern) q.sheet('lip', [-.04, .16].map((z, i) => us.map((u) => S.roof(u * .98, S.BACK + z).add(V(0, i ? 0 : .012, 0)))), V(0, 1, .2), COAT, { thick: .02 }); },
    trim: (q, { S, s, a, cell }) => { if (cell.includes('d')) onSide(q, S, s, 'vent', [[a + .04, .56], [a + .16, .56], [a + .14, .72], [a + .04, .74]], .006, CHROME, METAL); },
  };
};
const brakeLamp = outline([[.58, .57], [1.04, .60], [1.11, .74], [.62, .69]], [[.62, .59], [.92, .61], [.95, .71], [.65, .675]], [[.945, .615], [1.03, .62], [1.085, .725], [.97, .712]], .012);
const brake = road('brake', 'Shooting brake', FILE, { axles: { 1: -1.76, [-2]: 1.40 }, wheel: { kind: 'spokes', r: .4, w: .135 }, seats: low(-.35, -.24), lamp: brakeLamp, sections: [brakeShape(false)] });
const longbrake = road('longbrake', 'Long shooting brake', FILE, { axles: { 1: -1.76, [-3]: 2.38 }, wheel: { kind: 'spokes', r: .4, w: .135 }, seats: { ...low(-.35, -.24), '-1,0': { at: [-.46, -.35, .72] }, '-1,1': { at: [.46, -.35, .72] } }, lamp: brakeLamp, sections: [brakeShape(true)] });

export const CARS = [hatch, wagon, police, fbi, coupe, muscle, sportscoupe, sports, racing, superCar, brake, longbrake];
export { LINER, amber, clear, flip, knob, low, outline, red, carMirror, spoiler };
