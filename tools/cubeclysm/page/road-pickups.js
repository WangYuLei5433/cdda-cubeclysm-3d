// Pickups: a cab, and a bed within the body's sides whose last row carries the tailgate.
import { flat } from './props.js';
import { AMBER, BLACK, CHROME, COAT, LAMP, METAL, RAIL, STEEL, TRIM, V, WHITE, ahead, beam, deckBand, drum, knob, lettering, onDeck, rams, road, rod, sign, stripe } from './road-body.js';
import { amber, clear, outline, red } from './road-cars.js';
import { lerp } from './vehicle-core.js';

const FILE = 'road-pickups.js';
const sill = (h = .12) => (q, { S, s, a, b }) => stripe(q, S, s, a, b, S.SILL + .005, S.SILL + h, TRIM, .014);
/** The seam between cab and bed, a step under the cab, a fuel door. */
const cabGap = (q, { S, s, a, b, mx }, back) => {
  if (a <= back && b > back) { const z = back + .02, y = [S.SILL + .02, S.belt(z) - .01]; stripe(q, S, s, z - .018, z + .018, ...y, BLACK, .012); }
  if (mx === 0) beam(q, 'step', [s * (S.W - .05), .34, a + .04, s * (S.W + .12), .39, b], RAIL);
};
const base = {
  W: 1.24, FRONT: -2.90, REAR: 3.86, COWL: -1.70, WIND: -1.06, BACK: .74, DECK: .96, TOP: 1.0, SILL: .42, ARCH: .53, archPow: 2.6, edge: .955, rear: 'bed', tailU: .80,
  belt: [[-2.90, 1.10], [-2.5, 1.16], [-1.7, 1.21], [3.86, 1.23]], rail: [[-1.06, 1.87], [-.5, 1.94], [.74, 1.90]], crownRoof: .06, crownDeck: .055,
  sec: [[.94, 0], [.985, .14], [1, .5], [.985, .84], [.955, 1]], lip: { w: .05, proud: .012, paint: TRIM },
  cuts: { 1: -2.34, 0: -1.18, [-1]: .02, [-2]: 1.0, [-3]: 1.98, [-4]: 3.06 }, nose: { from: -2.3, bow: .13, taper: .045, lean: [[.42, .06], [.8, 0], [1.1, .02]] },
};
const tail = () => ({
  stern: (f) => {
    f.pair('lamp', [1.0, 1.16], [.72, 1.16], .014, TRIM); f.pair('tail-light', [1.015, 1.15], [.95, 1.145], .026, red(f)); f.pair('indicator', [1.015, 1.15], [.86, .935], .026, amber(f)); f.pair('reverse', [1.015, 1.15], [.735, .845], .026, clear(f));
    f.bar('gate-handle', [-.12, .12], [1.08, 1.13], .02, TRIM, { ease: .008 });
  },
  tailBumper: (f) => f.wrap('bumper', [.48, .68], .1, CHROME, { ease: .03, metal: true, len: .3 }).bar('step', [-.3, .3], [.665, .69], .105, TRIM, { ease: .006 }).plate(.54, .112).bar('hitch', [-.05, .05], [.38, .47], .16, RAIL, { ease: .012, metal: true }).wrap('valance', [.38, .49], .03, TRIM, { ease: .015, proud: .004, len: .3 }),
});

const pickup = road('pickup', 'Pickup', FILE, {
  floor: .48, axles: { 1: -1.78, [-3]: 2.52 }, wheel: { kind: 'steel', r: .44, w: .15 },
  lamp: (f, s) => { const a = (p, q) => (s < 0 ? [-q, -p] : [p, q]); f.bar('housing', a(.66, 1.17), [.82, 1.05], .03, CHROME, { metal: true, ease: .015 }); f.lens('lens', a(.69, 1.0), [.845, 1.025], .044); f.lens('indicator', a(1.03, 1.145), [.845, 1.025], .044, AMBER); },
  sections: [{
    ...base, ...tail(),
    prow: (f) => f.bar('grille-rim', [-.66, .66], [.78, 1.08], .03, CHROME, { ease: .02, metal: true }).bar('grille', [-.63, .63], [.81, 1.05], .038, BLACK, { ease: .012 }).slats('slat', [-.61, .61], [.82, 1.04], 3, .05, CHROME, .28).teeth('tooth', [-.6, .6], [.82, 1.04], 3, .052, CHROME, .06),
    bumper: (f) => f.wrap('bumper', [.50, .72], .1, CHROME, { ease: .03, metal: true, len: .34 }).bar('intake', [-.5, .5], [.55, .64], .108, BLACK, { ease: .01 }).plate(.55, .114).wrap('valance', [.36, .52], .05, TRIM, { ease: .02, proud: .004 }).discs('fog', .82, .44, .06, -.02, .07, clear(f)),
    trim: (q, d) => { sill()(q, d); stripe(q, d.S, d.s, d.a, d.b, (z) => d.S.belt(z) - .20, (z) => d.S.belt(z) - .175, CHROME, .008); cabGap(q, d, .98); },
  }],
});

const technical = road('technical', 'Technical', FILE, {
  floor: .50, axles: { 1: -1.78, [-2]: 1.62 }, wheel: { kind: 'terrain', r: .46, w: .155 }, paints: { '*': 0x9a865c },
  lamp: (f, s) => { f.bar('housing', s < 0 ? [-1.1, -.72] : [.72, 1.1], [.84, 1.04], .02, BLACK, { ease: .015 }); f.round(s * .91, .94, .085, .03, STEEL); },
  extra: (r) => rams(r, 3, { y: [.50, .92] }),
  sections: [{
    ...base, REAR: 2.86, BACK: .44, DECK: .62, belt: [[-2.90, 1.08], [-2.5, 1.12], [-1.7, 1.15], [2.86, 1.16]], rail: [[-1.06, 1.84], [-.5, 1.90], [.44, 1.87]], cuts: { 1: -2.34, 0: -1.18, [-1]: .02, [-2]: 1.0, [-3]: 2.2 }, ring: COAT, lip: { w: .08, proud: .03, paint: TRIM }, ...tail(),
    prow: (f) => f.bar('grille', [-.68, .68], [.82, 1.05], .014, BLACK, { ease: .012 }).slats('slat', [-.66, .66], [.84, 1.03], 4, .026, STEEL, .25),
    bumper: (f) => f.wrap('bumper', [.50, .68], .08, RAIL, { ease: .02, len: .2, metal: true }).wrap('valance', [.38, .52], .03, TRIM, { ease: .02, proud: .004 }).pair('tow', [.36, .43], [.46, .56], .14, red(f), { ease: .012 }),
    tailBumper: (f) => f.bar('bumper', [-1.1, 1.1], [.48, .62], .08, RAIL, { ease: .02, metal: true }).plate(.51, .09),
    trim: (q, d) => { sill(.08)(q, d); cabGap(q, d, .64); if (d.mx === 0 && !q.broken) sign(q, d.S, d.s, [d.a + .2, d.b - .3], [.66, .96], lettering('07', '#e6dcc0', { k: .9 }), { ppm: 90 }); },
    // A roof rack with lamps over the screen, and bed rolls behind it.
    roofTrim: (q, { S, brow, c, z0, z1 }) => {
      const s = c.my <= 0 ? -1 : 1, at = (u, z, h) => S.roof(u, z).add(V(0, h, 0));
      rod(q, 'rack', at(s * .88, Math.max(z0, -.9), .12), at(s * .88, z1 - .06, .12), .04, RAIL); rod(q, 'rack-bar', at(s * .88, z1 - .1, .12), at(0, z1 - .1, .07), .04, RAIL);
      if (!brow) return;
      rod(q, 'rack-bar', at(s * .88, -.9, .12), at(0, -.9, .07), .04, RAIL); for (const z of [-.88, z1 - .1]) rod(q, 'rack-foot', at(s * .88, z, -.01), at(s * .88, z, .12), .04, RAIL);
      if (!q.broken) for (const u of [.25, .65]) { drum(q, 'spot', 'z', at(s * u, -.92, .17), .08, .1, 12, BLACK); drum(q, 'spot-lens', 'z', at(s * u, -.975, .17), .066, .02, 12, LAMP); }
      drum(q, 'bedroll', 'x', at(s * .42, -.4, .16), .11, .7, 9, flat(s < 0 ? 0x5a6242 : 0x7a5a3a));
    },
  }],
});

const crew = ahead({
  ...base, BACK: 1.66, DECK: 1.86, REAR: 4.86, rail: [[-1.06, 1.88], [-.5, 1.96], [.8, 1.97], [1.66, 1.92]], belt: [[-2.90, 1.12], [-2.5, 1.19], [-1.7, 1.24], [4.86, 1.27]],
  cuts: { 1: -2.34, 0: -1.18, [-1]: .02, [-2]: 1.06, [-3]: 2.0, [-4]: 3.0, [-5]: 4.06 }, sec: [[.94, 0], [.985, .12], [1, .46], [.99, .72], [.985, .86], [.955, 1]],
}, 1);
const crewpickup = road('crewpickup', 'Four-door pickup', FILE, {
  floor: .50, axles: { 2: -2.78, [-3]: 2.52 }, wheel: { kind: 'alloy', r: .45, w: .155 },
  lamp: outline([[.70, .82], [1.17, .84], [1.18, 1.10], [.74, 1.08]], [[.73, .845], [1.0, .855], [1.0, 1.075], [.76, 1.06]], [[1.02, .865], [1.155, .87], [1.165, 1.08], [1.02, 1.075]], .02),
  sections: [{
    ...crew, ...tail(),
    prow: (f) => f.poly('grille-rim', [[-.68, .82], [.68, .82], [.74, 1.10], [-.74, 1.10]], .026, COAT).poly('grille', [[-.62, .85], [.62, .85], [.67, 1.07], [-.67, 1.07]], .036, BLACK).slats('slat', [-.62, .62], [.87, 1.05], 2, .05, TRIM, .35).disc('badge', 0, .96, .07, -.02, .062, CHROME, METAL),
    bumper: (f) => f.wrap('bumper', [.50, .76], .09, COAT, { ease: .04 }).bar('intake', [-.62, .62], [.54, .68], .098, BLACK, { ease: .015 }).wrap('skid', [.36, .52], .06, TRIM, { ease: .03, proud: .006 }).bar('skid-plate', [-.45, .45], [.37, .49], .075, STEEL, { ease: .02, metal: true }).discs('fog', .86, .60, .06, -.02, .10, clear(f)).plate(.70, .1),
    tailBumper: (f) => f.wrap('bumper', [.50, .72], .1, COAT, { ease: .03, len: .3 }).bar('step', [-.95, .95], [.70, .725], .105, TRIM, { ease: .006 }).plate(.57, .112).wrap('valance', [.38, .51], .04, TRIM, { ease: .015, proud: .004, len: .3 }),
    trim: (q, d) => { sill()(q, d); cabGap(q, d, .88); if (d.mx === 1) beam(q, 'step', [d.s * (d.S.W - .05), .34, d.a, d.s * (d.S.W + .12), .39, d.b - .04], RAIL); },
    hoodTrim: (q, { S, c }) => { const s = c.my <= 0 ? -1 : 1; onDeck(q, S, 'hood-dome', [[s * .06, -3.7], [s * .46, -3.7], [s * .40, -2.84], [s * .06, -2.84]], .03, COAT); },
  }],
});

const longpickup = road('longpickup', 'Long-bed pickup', FILE, {
  floor: .54, axles: { 2: -2.80, [-3]: 2.56 }, wheel: { kind: 'classic', r: .47, w: .16 },
  lamp: (f, s) => { const x = s * .92; f.bar('housing', s < 0 ? [-1.16, -.68] : [.68, 1.16], [.86, 1.13], .02, CHROME, { metal: true, ease: .02 }); for (const d of [-.11, .11]) f.round(x + d, 1.0, .095, .035); },
  sections: [{
    ...crew, REAR: 4.86, SILL: .46, ARCH: .56, belt: [[-3.90, 1.18], [-3.5, 1.25], [-2.7, 1.29], [4.86, 1.31]], rail: [[-2.06, 1.93], [-1.5, 2.0], [-.2, 2.01], [.66, 1.96]], sec: [[.96, 0], [.985, .1], [1, .3], [.975, .48], [1, .66], [.985, .88], [.955, 1]], ...tail(),
    cuts: { ...crew.cuts, [-4]: 3.1, [-5]: 4.0 },
    prow: (f) => f.bar('grille-rim', [-.66, .66], [.80, 1.17], .03, CHROME, { ease: .025, metal: true }).bar('grille', [-.62, .62], [.84, 1.13], .038, BLACK, { ease: .012 }).teeth('slat', [-.6, .6], [.85, 1.12], 11, .052, CHROME, .32),
    bumper: (f) => f.wrap('bumper', [.52, .78], .11, CHROME, { ease: .035, metal: true, len: .36 }).plate(.60, .122).pair('guard', [.42, .50], [.50, .84], .13, TRIM, { ease: .015 }).wrap('valance', [.40, .54], .05, TRIM, { ease: .02, proud: .004 }),
    // Two-tone: a white band between two chrome lines.
    trim: (q, d) => { const { S, s, a, b } = d, y = (z) => lerp(S.SILL, S.belt(z), .3), t = (z) => lerp(S.SILL, S.belt(z), .66); stripe(q, S, s, a, b, y, t, WHITE); stripe(q, S, s, a, b, (z) => y(z) - .015, (z) => y(z) + .012, CHROME, .012); stripe(q, S, s, a, b, (z) => t(z) - .012, (z) => t(z) + .015, CHROME, .012); cabGap(q, d, .88); },
    hoodTrim: (q, { S, us, a, b }) => { for (const u of us) if (Math.abs(u) > .7) deckBand(q, S, [Math.sign(u) * .68, Math.sign(u) * .71], a, b, CHROME); },
    // Clearance lamps along the cab's brow.
    roofTrim: (q, { S, brow, c }) => { if (brow) for (const x of c.my === 0 ? [-.6, -.3, 0] : [.3, .6]) if (!q.broken) knob(q, 'clearance', S.roof(x, -1.92).add(V(0, .012, 0)), [.05, .02, .03], .008, AMBER); },
  }],
});

export const PICKUPS = [pickup, technical, crewpickup, longpickup];
