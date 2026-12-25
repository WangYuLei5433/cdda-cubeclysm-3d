// Long and tall cars: town car, limousine, hearse, SUVs, the off-roader and the survivor's car.
import { flat } from './props.js';
import { rng } from './paint.js';
import { AMBER, BLACK, CHROME, COAT, LAMP, METAL, PLATE, RAIL, STEEL, TRIM, V, beam, carMirror, drum, knob, onDeck, onSide, rams, road, rod, stripe } from './road-body.js';
import { amber, clear, doorWhite, outline, red, roofRails } from './road-cars.js';
import { WHEELS } from './road-wheels.js';
import { Piece, lerp } from './vehicle-core.js';

const FILE = 'road-large.js';

// --- town car, limousine, hearse: formal lines, chrome, an upright grille ----------------------------

const formalFace = (w = .34) => ({
  prow: (f) => { f.bar('grille-rim', [-w, w], [.47, .845], .055, CHROME, { ease: .02, metal: true }).bar('grille', [-w + .035, w - .035], [.50, .815], .062, BLACK, { ease: .01 }).teeth('slat', [-w + .04, w - .04], [.505, .81], 13, .074, CHROME, .3); f.bar('ornament', [-.012, .012], [.845, .93], .03, CHROME, { ease: .004, metal: true, depth: 0 }); f.pair('chrome', [w, 1.16], [.795, .812], .012, CHROME, { ease: .004, metal: true }); },
  bumper: (f) => f.wrap('bumper', [.36, .52], .085, CHROME, { ease: .035, metal: true, len: .34 }).wrap('bumper-top', [.515, .545], .07, COAT, { ease: .01, len: .34 }).wrap('valance', [.22, .365], .04, COAT, { ease: .02, proud: .004 }).plate(.40, .095).pair('guard', [.40, .47], [.34, .55], .105, TRIM, { ease: .015 }),
  stern: (f) => { f.bar('panel', [-1.2, 1.2], [.70, .88], .006, CHROME, { ease: .01, metal: true }); f.pair('tail-light', [.46, 1.19], [.715, .865], .02, red(f)); f.pair('reverse', [.36, .44], [.715, .865], .02, clear(f)); f.plate(.735, .022); },
  tailBumper: (f) => f.wrap('bumper', [.38, .54], .085, CHROME, { ease: .035, metal: true, len: .34 }).wrap('valance', [.22, .39], .04, COAT, { ease: .02, proud: .004 }).pair('guard', [.40, .47], [.36, .57], .105, TRIM, { ease: .015 }),
});
const formalLamp = (x0, x1) => (f, s) => {
  const a = (p, r) => (s < 0 ? [-r, -p] : [p, r]), at = (t) => lerp(x0, x1, t);
  f.bar('housing', a(x0, x1), [.585, .775], .03, CHROME, { metal: true, ease: .015 });
  f.lens('lens', a(x0 + .025, at(.43)), [.61, .75], .042); f.lens('lens', a(at(.47), at(.80)), [.61, .75], .042); f.lens('indicator', a(at(.83), x1 - .02), [.61, .75], .042, AMBER);
};
const chromeLine = (q, { S, s, a, b }) => { stripe(q, S, s, a, b, (z) => S.belt(z) - .03, (z) => S.belt(z) - .008, CHROME, .008); stripe(q, S, s, a, b, S.SILL + .015, S.SILL + .07, CHROME, .008); };
const vinyl = (q, { zs, stops, at }, paint) => { if (!q.broken) q.sheet('vinyl', zs.map((z) => stops.map((u) => at(u, z).add(V(0, .007, 0)))), V(0, 1, 0), paint, { back: null }); };

const town = road('town', 'Town car', FILE, {
  skip: ['horn_car'], spots: { '0,0': [-.8, -.5], '0,2': [.8, -.5], '-1,0': [-.78, .5], '-1,2': [.78, .5] },
  axles: { 1: -1.80, [-2]: 1.56 }, wheel: { kind: 'classic', r: .4, w: .125 }, lamp: formalLamp(.46, 1.24),
  sections: [{
    W: 1.40, FRONT: -2.86, REAR: 2.84, COWL: -1.56, WIND: -.86, BACK: 1.02, DECK: 1.62, TOP: 1.06, glassU: .60, hoodU: .78, crownDeck: .04, crownRoof: .075,
    belt: [[-2.86, .86], [-2.5, .915], [-1.56, .965], [0, .99], [1.62, 1.03], [2.84, .985]], rail: [[-.86, 1.56], [-.4, 1.625], [.6, 1.635], [1.02, 1.585]],
    sec: [[.90, 0], [.965, .18], [1, .58], [.99, .86], [.93, 1]], cuts: { 1: -2.28, 0: -1.18, [-1]: 0, [-2]: 1.04, [-3]: 2.08 },
    nose: { from: -2.3, bow: .12, taper: .04, lean: [[.24, .08], [.5, 0], [.85, .02]] }, tail: { from: 2.2, bow: .1, taper: .04, lean: [[.24, -.06], [.6, 0], [1, -.03]] },
    ...formalFace(.36), trim: chromeLine,
    // A vinyl top over the rear seats.
    roofTrim: (q, d) => { if (d.mx === -1) vinyl(q, d, flat(0x2a2a2c)); },
  }],
});

const limousine = road('limousine', 'Limousine', FILE, {
  // The door motors are inside the doors.
  skip: ['door_motor', 'horn_car'], spots: { '-6,0': [-.5, 5.12], '-6,1': [.5, 5.12] },
  axles: { 1: -1.80, [-6]: 5.40 }, wheel: { kind: 'spokes', r: .4, w: .125 }, paints: { '*': 0x17181b }, lamp: formalLamp(.44, 1.10), mirror: carMirror,
  sections: [{
    W: 1.22, FRONT: -2.88, REAR: 6.86, COWL: -1.66, WIND: -.92, BACK: 5.02, DECK: 5.66, TOP: .92, rear: 'hatch', tailU: .78, tailSill: .56, crownDeck: .045, crownRoof: .075, top: .95,
    belt: [[-2.88, .84], [-2.5, .90], [-1.66, .96], [0, .985], [5.0, 1.01], [6.0, 1.03], [6.86, .98]], rail: [[-.92, 1.575], [-.4, 1.64], [2, 1.66], [4.5, 1.65], [5.02, 1.595]],
    cuts: { 1: -2.28, 0: -1.14, [-6]: 4.9, [-7]: 5.92 },
    nose: { from: -2.2, bow: .16, taper: .05, lean: [[.24, .08], [.5, 0], [.85, .02]] }, tail: { from: 6.1, bow: .12, taper: .05, lean: [[.24, -.06], [.6, 0], [1, -.03]] },
    ...formalFace(.32), trim: chromeLine,
    roofTrim: (q, { S, stern, c }) => { if (stern && c.my === 0) { const v = S.roof(-.3, 4.95); drum(q, 'aerial-foot', 'y', v, .03, .04, 8, CHROME, METAL); rod(q, 'aerial', v, v.clone().add(V(0, .34, .16)), .014, CHROME); } },
  }],
});

const hearse = road('hearse', 'Hearse', FILE, {
  axles: { 1: -1.80, [-3]: 2.62 }, wheel: { kind: 'classic', r: .4, w: .125 }, paints: { '*': 0x141518 }, lamp: formalLamp(.44, 1.10),
  sections: [{
    W: 1.22, FRONT: -2.88, REAR: 3.86, COWL: -1.62, WIND: -.90, BACK: 3.36, DECK: 3.80, TOP: .94, rear: 'hatch', tailU: .80, tailSill: .56, crownDeck: .045, crownRoof: .10, tailPost: .09,
    belt: [[-2.88, .84], [-2.5, .90], [-1.62, .96], [0, .985], [3.86, 1.03]], rail: [[-.90, 1.62], [-.4, 1.74], [.6, 1.83], [2.6, 1.84], [3.36, 1.78]],
    cuts: { 1: -2.28, 0: -1.16, [-1]: .12, [-2]: 1.0, [-3]: 2.08, [-4]: 3.12 },
    nose: { from: -2.2, bow: .16, taper: .05, lean: [[.24, .08], [.5, 0], [.85, .02]] }, tail: { from: 3.2, bow: .1, taper: .05 },
    ...formalFace(.32),
    stern: (f) => { f.pair('lamp', [.99, 1.14], [.66, 1.0], .016, CHROME, METAL); f.pair('tail-light', [1.005, 1.13], [.74, .985], .028, red(f)); f.pair('reverse', [1.005, 1.13], [.675, .73], .028, clear(f)); f.plate(.70); f.bar('garnish', [-.4, .4], [.84, .86], .014, CHROME, { ease: .005, metal: true }); },
    trim: (q, d) => {
      chromeLine(q, d);
      const { S, s, a, b, mx } = d;
      // The landau bar on the closed panel: an S of chrome.
      if (mx !== -1 || q.broken) return;
      const at = (k, t) => S.house(s, lerp(a, b, k), t).add(V(s * .02, 0, 0)), p = [[.12, .82], [.2, .9], [.34, .8], [.5, .5], [.66, .2], [.8, .12], [.88, .22]].map(([k, t]) => at(k, t));
      for (let i = 1; i < p.length; i++) rod(q, 'landau', p[i - 1], p[i], .04, CHROME);
      drum(q, 'landau-knob', 'x', at(.5, .5), .05, .04, 10, CHROME, METAL);
    },
    roofTrim: (q, d) => { if (d.mx < 0) vinyl(q, d, flat(0x232326)); },
  }],
});

// --- SUVs -------------------------------------------------------------------------------------------

const cladding = (q, { S, s, a, b }) => stripe(q, S, s, a, b, S.SILL + .005, S.SILL + .14, TRIM, .014);
const suvShape = {
  W: 1.27, FRONT: -2.86, REAR: 3.82, COWL: -1.66, WIND: -1.02, BACK: 3.40, DECK: 3.76, TOP: .97, SILL: .38, ARCH: .53, rear: 'hatch', tailU: .78, tailSill: .74, edge: .94,
  belt: [[-2.86, 1.06], [-2.5, 1.13], [-1.66, 1.20], [0, 1.22], [3.82, 1.26]], rail: [[-1.02, 1.90], [-.5, 1.97], [1.5, 2.0], [3.40, 1.94]], crownRoof: .07, crownDeck: .06,
  sec: [[.92, 0], [.975, .16], [1, .55], [.985, .84], [.94, 1]], lip: { w: .07, proud: .02, paint: TRIM },
  cuts: { 1: -2.36, 0: -1.16, [-1]: 0, [-2]: 1.06, [-3]: 2.0, [-4]: 3.12 },
  nose: { from: -2.2, bow: .2, taper: .07, lean: [[.38, .08], [.7, 0], [1.06, .03]] }, tail: { from: 3.0, bow: .12, taper: .05 },
};
const suvFace = {
  prow: (f) => f.bar('grille-rim', [-.58, .58], [.82, 1.04], .022, CHROME, { ease: .02, metal: true }).bar('grille', [-.55, .55], [.845, 1.015], .03, BLACK, { ease: .012 }).slats('slat', [-.53, .53], [.85, 1.01], 3, .042, CHROME, .3),
  bumper: (f) => f.wrap('bumper', [.50, .79], .085, COAT, { ease: .04 }).bar('intake', [-.66, .66], [.54, .66], .094, BLACK, { ease: .015 }).discs('fog', .90, .62, .065, -.02, .10, clear(f)).wrap('skid', [.34, .51], .06, TRIM, { ease: .03, proud: .006 }).bar('skid-plate', [-.45, .45], [.35, .47], .075, STEEL, { ease: .02, metal: true }).plate(.685, .096),
  stern: (f) => { f.pair('lamp', [.99, 1.19], [.86, 1.23], .016, TRIM); f.pair('tail-light', [1.005, 1.18], [1.03, 1.215], .03, red(f)); f.pair('indicator', [1.005, 1.18], [.95, 1.02], .03, amber(f)); f.pair('reverse', [1.005, 1.18], [.875, .94], .03, clear(f)); f.plate(.94).bar('garnish', [-.34, .34], [1.05, 1.08], .02, CHROME, { ease: .006, metal: true }); },
  tailBumper: (f) => f.wrap('bumper', [.50, .76], .085, COAT, { ease: .04 }).bar('step', [-.95, .95], [.735, .775], .09, TRIM, { ease: .01 }).wrap('skid', [.34, .51], .06, TRIM, { ease: .03, proud: .006 }).pair('reflector', [.8, 1.0], [.55, .60], .094, red(f), { ease: .008 }),
};
const suvLamp = outline([[.62, .82], [1.17, .84], [1.18, 1.06], [.64, 1.05]], [[.65, .845], [.99, .855], [.99, 1.035], [.665, 1.025]], [[1.01, .86], [1.155, .865], [1.165, 1.04], [1.01, 1.035]], .02);
const suv = road('suv', 'SUV', FILE, {
  floor: .42, axles: { 1: -1.76, [-3]: 2.56 }, wheel: { kind: 'alloy', r: .45, w: .15 }, lamp: suvLamp,
  sections: [{ ...suvShape, ...suvFace, trim: cladding, roofTrim: roofRails(RAIL, .08) }],
});
/** A spare wheel facing back or ahead at a point of the vehicle, on its bracket. */
export const spare = (r, mx, my, at, turn, parts, kind, size, reach) => {
  r.kit.slot('spare', mx, my, { at })('spare', parts, (q, node) => { const g = r.p.group('spare-wheel', { parent: node }); g.rotation.y = turn; WHEELS[kind](new Piece(r.p, g, [0, 0, 0], q.broken, 'spare'), 1, size); });
  r.kit.slot('spare-arm', mx, my, { at })('arm', [...parts, 'wheel_mount*'], (q) => { const z = at[2]; q.box('spare-arm', [at[0] - .1, at[1] - .1, Math.min(z, z + reach), at[0] + .1, at[1] + .1, Math.max(z, z + reach)], .02, RAIL, METAL); }, { states: ['any'] });
};
const policesuv = road('policesuv', 'Police SUV', FILE, {
  floor: .42, axles: { 1: -1.76, 2: -1.76, [-3]: 2.56 }, wheel: { kind: 'steel', r: .45, w: .15 }, wheelAt: { 2: { skip: true } }, lamp: suvLamp, paints: { '*': 0x1b1d22 },
  sections: [{
    ...suvShape, ...suvFace,
    bumper: (f) => { suvFace.bumper(f); f.bar('push-bar', [-.62, .62], [.58, .65], .22, BLACK, { depth: -.14, ease: .02 }).bar('push-top', [-.62, .62], [1.0, 1.07], .22, BLACK, { depth: -.14, ease: .02 }); for (const x of [-.5, .5]) f.bar('push-post', [x - .05, x + .05], [.52, 1.12], .24, BLACK, { depth: -.12, ease: .02 }); },
    trim: (q, d) => { cladding(q, d); doorWhite(q, d, ['POLICE', '#1b2a4a'], { y0: .56 }); },
  }],
  // The K9 transport carries a spare on its push bar (CDDA mounts a wheel there).
  extra: (r) => spare(r, 2, 2, [r.cx + .62, .78, r.sections[0].S.FRONT - .36], Math.PI / 2, ['wheel', 'wheel_wide', 'wheel_wide_or', 'wheel_armor', 'wheel_slick'], 'steel', { r: .4, w: .12 }, .3),
});

// --- the off-roader: flat panels, round lamps, wings outside, a spare on the tail ----------------------

const jeep = road('jeep', 'Off-road car', FILE, {
  floor: .50, axles: { 1: -1.80, [-2]: 1.60 }, wheel: { kind: 'terrain', r: .5, w: .165 }, dash: { drop: .3 },
  lamp: (f, s) => { f.disc('lamp-bezel', s * .86, 1.02, .19, -.03, .018, BLACK); f.round(s * .86, 1.02, .15, .03); f.bar('indicator', s < 0 ? [-1.14, -1.05] : [1.05, 1.14], [.93, 1.05], .03, amber(f), { ease: .012 }); },
  extra: (r) => { rams(r, 3, { y: [.52, .98] }); spare(r, -4, 1, [r.cx + .28, 1.12, r.sections[0].S.REAR + .16], -Math.PI / 2, ['mounted_spare_tire'], 'terrain', { r: .44, w: .13 }, -.18); },
  sections: [{
    W: 1.17, FRONT: -2.80, REAR: 3.70, COWL: -1.62, WIND: -1.36, BACK: 3.62, DECK: 3.68, TOP: 1.06, SILL: .52, ARCH: .60, archPow: 3.6, edge: .985, rear: 'hatch', tailU: .82, tailSill: .74, tailOpen: 'side', tailPost: .14, tailLow: .12, tailHigh: .12, sillIn: .08, headIn: .09, post: .09, ring: COAT,
    belt: [[-2.80, 1.20], [-1.62, 1.26], [3.70, 1.28]], rail: [[-1.36, 2.02], [3.62, 2.04]], crownRoof: .045, roofPow: 5, crownDeck: .05, deckPow: 4, bow: [.02, .01],
    sec: [[.985, 0], [1, .1], [1, .9], [.985, 1]], lip: { w: .11, proud: .13, paint: TRIM }, hood: (u, z) => (z < -1.6 && u < .62 ? .035 : 0), hoodLines: [.60, .64],
    cuts: { 1: -2.42, 0: -1.18, [-1]: .02, [-2]: .96, [-3]: 2.24 }, nose: { from: -2.6, bow: .03, taper: .01 }, wiperRise: .06,
    prow: (f) => f.bar('grille', [-.62, .62], [.86, 1.16], .012, BLACK, { ease: .01 }).slats('slat', [-.58, .58], [.88, 1.14], 5, .026, STEEL, .3),
    bumper: (f) => f.bar('bumper', [-1.24, 1.24], [.56, .72], .16, RAIL, { depth: -.02, ease: .02, metal: true }).pair('horn', [.52, .60], [.60, .80], .19, RAIL, { depth: -.04, ease: .015, metal: true }).pair('tow', [.3, .36], [.52, .62], .2, red(f), { ease: .012 }).plate(.60, .17),
    hoodTrim: (q, { S, c }) => { const s = c.my <= 0 ? -1 : 1; onDeck(q, S, 'latch', [[s * .66, -2.3], [s * .72, -2.3], [s * .72, -2.16], [s * .66, -2.16]], .03, BLACK); if (s > 0) onDeck(q, S, 'intake', [[.06, -1.96], [.4, -1.96], [.4, -1.8], [.06, -1.8]], .03, BLACK); },
    stern: (f) => { f.pair('tail-light', [1.0, 1.13], [.98, 1.18], .03, red(f), { ease: .012 }).pair('indicator', [1.0, 1.13], [.84, .96], .03, amber(f), { ease: .012 }); f.bar('plate', [-.92, -.56], [.84, .95], .02, PLATE, { ease: .004 }); },
    tailBumper: (f) => f.bar('bumper', [-1.24, 1.24], [.56, .72], .1, RAIL, { ease: .02, metal: true }).bar('hitch', [-.07, .07], [.48, .58], .17, RAIL, { ease: .015, metal: true }),
    trim: (q, { S, s, a, b, mx, roofed }) => {
      stripe(q, S, s, a, b, (z) => S.belt(z) - .16, (z) => S.belt(z) - .13, TRIM, .012);
      if (mx === 0 || mx === -1) beam(q, 'step', [s * (S.W - .02), .42, a + .04, s * (S.W + .14), .47, b - .02], RAIL);
      if (mx === 1 && s > 0) { const x = S.W + .05; rod(q, 'snorkel', V(x, 1.12, -1.86), V(x, 1.14, -1.55), .1, BLACK, {}); rod(q, 'snorkel', V(x, 1.12, -1.56), V(x - .06, 2.1, -1.30), .09, BLACK, {}); knob(q, 'snorkel-head', V(x - .06, 2.13, -1.32), [.07, .07, .1], .02, BLACK); }
      if (roofed && !q.broken) for (const z of [a + .06, b - .06]) knob(q, 'hinge', V(s * (S.W + .008), 1.02, z), [.012, .035, .03], .005, TRIM);
    },
    roofTrim: (q, { S, us, z0, z1, brow }) => {
      for (const u of us) if (Math.abs(u) > .7) {
        const s = Math.sign(u), at = (k, z, h) => S.roof(s * k, z).add(V(0, h, 0));
        rod(q, 'rack', at(.9, z0 + (brow ? .2 : 0), .1), at(.9, z1, .1), .04, RAIL);
        for (const z of [z0 + .3, z1 - .15]) { rod(q, 'rack-foot', at(.9, z, -.01), at(.9, z, .1), .035, RAIL); rod(q, 'rack-bar', at(.9, z, .1), at(0, z, .065), .03, RAIL); }
      }
    },
  }],
});

// --- the survivor's car: an old estate under welded plate, mesh and rust --------------------------------

const RUST = (seed) => { const r = rng(seed); return (ctx, x, y, w, h) => { ctx.fillStyle = '#6d6a64'; ctx.fillRect(x, y, w, h); for (let i = 0; i < (w * h) / 14; i++) { ctx.fillStyle = ['#7a4a2c', '#8a5a36', '#5d5a55', '#7d7a73'][Math.floor(r() * 4)]; ctx.fillRect(x + Math.floor(r() * w), y + Math.floor(r() * h), 1 + Math.floor(r() * 3), 1); } }; };
/** A plate cut from scrap and bolted over a panel. */
const scrap = (q, S, s, seed, a, b, y0, y1) => {
  const r = rng(seed), pts = [[a + .1, y0], [b - .1, y0 + r() * .06], [b - .1 - r() * .1, y1], [a + .1 + r() * .1, y1 - r() * .08]], m = [(a + b) / 2, (y0 + y1) / 2];
  onSide(q, S, s, 'scrap', pts, .02, RUST(seed), METAL);
  for (const [z, y] of pts) { const p = [z - .04 * Math.sign(z - m[0]), y - .04 * Math.sign(y - m[1])]; onSide(q, S, s, 'bolt', [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [p[0] + i * .014, p[1] + j * .014]), .034, BLACK); }
};
const survivor = road('survivor', "Survivor's car", FILE, {
  floor: .38, axles: { 1: -1.76, [-2]: 1.66 }, spots: { '0,1': [.32, -.38] }, wheel: { kind: 'terrain', r: .46, w: .15 },
  lamp: (f, s) => { f.round(s * .84, .86, .13, .02, STEEL); if (!f.broken) for (const d of [-.05, .05]) f.bar('guard', [s * .84 + d - .01, s * .84 + d + .01], [.72, 1.0], .06, RAIL, { ease: .003, metal: true }); },
  extra: (r) => rams(r, 3, { y: [.42, .86], mys: [0, 1] }),
  sections: [{
    W: 1.22, FRONT: -2.80, REAR: 2.80, COWL: -1.70, WIND: -.96, BACK: 2.28, DECK: 2.72, TOP: .90, SILL: .34, ARCH: .53, archPow: 2.6, rear: 'hatch', tailU: .78, tailSill: .66, tailOpen: 'up', ring: RAIL, sillIn: .07,
    belt: [[-2.80, .96], [-2.4, 1.02], [-1.70, 1.09], [0, 1.11], [2.80, 1.15]], rail: [[-.96, 1.68], [-.4, 1.75], [1, 1.77], [2.28, 1.72]], crownRoof: .06, crownDeck: .045,
    cuts: { 1: -2.32, 0: -1.16, [-1]: .02, [-2]: 1.08, [-3]: 2.22 }, nose: { from: -2.2, bow: .16, taper: .05 }, tail: { from: 2.1, bow: .1, taper: .04 }, lip: { w: .06, proud: .02, paint: RAIL },
    prow: (f) => f.bar('grille', [-.60, .60], [.70, .92], .01, BLACK, { ease: .012 }).slats('mesh', [-.58, .58], [.71, .91], 4, .02, RAIL, .3).teeth('mesh', [-.58, .58], [.71, .91], 10, .024, RAIL, .16),
    bumper: (f) => f.wrap('bumper', [.44, .62], .08, RUST('bumper'), { ease: .02, len: .2 }).bar('lip', [-1.1, 1.1], [.32, .45], .03, TRIM, { ease: .015 }).pair('hook', [.36, .44], [.50, .60], .15, RAIL, { ease: .015, metal: true }),
    stern: (f) => { f.pair('lamp', [.95, 1.14], [.78, 1.08], .014, TRIM); f.pair('tail-light', [.97, 1.12], [.92, 1.06], .028, red(f)); f.pair('indicator', [.97, 1.12], [.80, .90], .028, amber(f)); },
    tailBumper: (f) => f.wrap('bumper', [.44, .62], .08, RUST('bumper2'), { ease: .02, len: .2 }).bar('valance', [-1.1, 1.1], [.32, .45], .03, TRIM, { ease: .015 }),
    trim: (q, { S, s, a, b, mx, roofed }) => {
      if (roofed && (mx === 0 || mx === -1)) scrap(q, S, s, `scrap${mx},${s}`, a, b, S.SILL + .1, S.belt(a) - .14);
      if (mx === -1 && s > 0) for (const h of [1.2, 1.36, 1.52]) { const p = [a + .04, b - .04].map((z) => S.wall(s, z, h).add(V(s * .035, 0, 0))); rod(q, 'window-bar', p[0], p[1], .025, RAIL); }
    },
    roofTrim: (q, { S, z0, z1, brow, stern, c, mx }) => {
      const s = c.my <= 0 ? -1 : 1, a = z0 + (brow ? .16 : 0), b = z1 - (stern ? .12 : 0), at = (u, z, h) => S.roof(u, z).add(V(0, h, 0));
      rod(q, 'rack', at(s * .84, a, .14), at(s * .84, b, .14), .04, RAIL);
      for (const z of [a + .05, b - .05]) { rod(q, 'rack-foot', at(s * .84, z, -.01), at(s * .84, z, .14), .04, RAIL); rod(q, 'rack-bar', at(s * .84, z, .1), at(0, z, .06), .035, RAIL); }
      if (mx === 0 && brow && !q.broken) for (const u of [.2, .55]) { drum(q, 'spot', 'z', at(s * u, a + .02, .19), .085, .1, 12, BLACK); drum(q, 'spot-lens', 'z', at(s * u, a - .035, .19), .07, .02, 12, LAMP); }
      if (mx === -1 && s < 0) knob(q, 'crate', at(s * .42, (a + b) / 2, .24), [.26, .15, .3], .02, flat(0x5a6242));
      if (mx === -1 && s > 0) for (const d of [-.17, .17]) knob(q, 'jerrycan', at(s * .42, (a + b) / 2, .27).add(V(d, 0, 0)), [.07, .19, .15], .03, flat(d < 0 ? 0x4c5a38 : 0x8a2f24));
    },
  }],
});

export const LARGE = [town, limousine, hearse, suv, policesuv, jeep, survivor];
