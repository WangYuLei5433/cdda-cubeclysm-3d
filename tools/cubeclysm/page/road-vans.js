// Vans on the four-column layout: people carriers, delivery and camping vans, and the animal
// control truck with its compartments.
import { flat } from './props.js';
import { AMBER, BLACK, CHROME, COAT, METAL, STEEL, TRIM, V, WHITE, beam, drum, knob, lettering, onSide, road, rod, sign, stripe } from './road-body.js';
import { amber, clear, outline, red } from './road-cars.js';
import { lerp } from './vehicle-core.js';

const FILE = 'road-vans.js';
const rub = (h = .1) => (q, { S, s, a, b }) => stripe(q, S, s, a, b, S.SILL + .005, S.SILL + h, TRIM, .014);
/** Tall lamps on the rear corner posts: x from, x to, heights bottom to top. */
export const cornerLamps = (x, y, o = .016) => (f) => {
  const at = (t) => lerp(y[0], y[1], t);
  f.pair('lamp', x, y, o, TRIM); const i = [x[0] + .015, x[1] - .015];
  f.pair('tail-light', i, [at(.52), at(.97)], o + .012, red(f)); f.pair('indicator', i, [at(.28), at(.49)], o + .012, amber(f)); f.pair('reverse', i, [at(.04), at(.25)], o + .012, clear(f));
};
export const boxLamp = (x, y, k = .72, rim = CHROME) => (f, s) => {
  const a = (p, q) => (s < 0 ? [-q, -p] : [p, q]), m = lerp(x[0], x[1], k);
  f.bar('housing', a(...x), y, .026, rim, { metal: rim !== TRIM, ease: .015 });
  f.lens('lens', a(x[0] + .025, m - .01), [y[0] + .025, y[1] - .025], .04); f.lens('indicator', a(m + .015, x[1] - .02), [y[0] + .025, y[1] - .025], .04, AMBER);
};

const minivan = road('minivan', 'Minivan', FILE, {
  skip: ['door_motor'],
  floor: .34, axles: { 1: -1.78, [-3]: 2.56 }, wheel: { kind: 'alloy', r: .39, w: .13 },
  lamp: outline([[.56, .70], [1.14, .74], [1.13, .92], [.60, .86]], [[.59, .72], [.95, .745], [.95, .885], [.63, .845]], [[.965, .75], [1.12, .76], [1.115, .905], [.965, .885]]),
  sections: [{
    W: 1.23, FRONT: -2.88, REAR: 3.84, COWL: -2.02, WIND: -.86, BACK: 3.44, DECK: 3.80, TOP: .92, SILL: .28, rear: 'hatch', tailU: .78, tailSill: .62, edge: .95,
    belt: [[-2.88, .86], [-2.5, .97], [-2.02, 1.07], [0, 1.12], [3.84, 1.18]], rail: [[-.86, 1.76], [-.3, 1.86], [1.4, 1.90], [3.44, 1.84]], crownRoof: .08,
    cuts: { 1: -2.3, 0: -1.12, [-1]: 0, [-2]: 1.08, [-3]: 2.02, [-4]: 3.10 },
    nose: { from: -2.0, bow: .30, taper: .10, lean: [[.26, .05], [.6, 0], [.9, .06]] }, tail: { from: 3.0, bow: .13, taper: .05 },
    prow: (f) => f.poly('grille', [[-.50, .72], [.50, .72], [.56, .82], [-.56, .82]], .018, TRIM).slats('slat', [-.5, .5], [.73, .81], 2, .03, CHROME, .3).disc('badge', 0, .77, .05, -.02, .045, CHROME, METAL),
    bumper: (f) => f.wrap('bumper', [.36, .65], .075, COAT, { ease: .045 }).bar('intake', [-.66, .66], [.40, .53], .083, BLACK, { ease: .015 }).wrap('lip', [.24, .37], .05, TRIM, { ease: .015, proud: .004 }).discs('fog', .88, .47, .055, -.02, .085, clear(f)).plate(.56, .087),
    stern: (f) => { cornerLamps([1.0, 1.15], [.80, 1.16])(f); f.plate(.82).bar('garnish', [-.36, .36], [.93, .96], .018, CHROME, { ease: .006, metal: true }); },
    tailBumper: (f) => f.wrap('bumper', [.36, .64], .08, COAT, { ease: .04 }).bar('step', [-.9, .9], [.62, .65], .085, TRIM, { ease: .008 }).wrap('valance', [.24, .37], .05, TRIM, { ease: .015, proud: .004 }),
    trim: (q, d) => { rub(.08)(q, d); if (d.mx <= -1 && d.mx > -4) { const y = d.S.belt((d.a + d.b) / 2) - .07; stripe(q, d.S, d.s, d.a, d.b, y, y + .022, BLACK, .008); } },
    roofTrim: (q, { S, us, z0, z1, brow, stern }) => { for (const u of us) if (Math.abs(u) > .7) { const s = Math.sign(u); rod(q, 'roof-rail', S.roof(s * .86, z0 + (brow ? .5 : 0)).add(V(0, .05, 0)), S.roof(s * .86, z1 - (stern ? .2 : 0)).add(V(0, .05, 0)), .035, TRIM); if (brow || stern) rod(q, 'rail-foot', S.roof(s * .86, brow ? z0 + .52 : z1 - .22).add(V(0, -.02, 0)), S.roof(s * .86, brow ? z0 + .52 : z1 - .22).add(V(0, .05, 0)), .035, TRIM); } },
  }],
});

// The full-size van: a short bonnet, a long square body.
const vanShape = {
  W: 1.26, FRONT: -2.88, REAR: 3.88, COWL: -2.12, WIND: -1.36, BACK: 3.78, DECK: 3.86, TOP: 1.05, SILL: .36, ARCH: .50, archPow: 2.4, rear: 'wall', tailU: .84, tailSill: .60, edge: .965, roofPow: 2.6,
  belt: [[-2.88, 1.10], [-2.5, 1.18], [-2.12, 1.24], [3.88, 1.28]], rail: [[-1.36, 2.02], [-.9, 2.09], [3.78, 2.08]], crownRoof: .10, crownDeck: .06,
  sec: [[.95, 0], [.985, .12], [1, .5], [.99, .84], [.965, 1]], lip: { w: .035, proud: .01, paint: TRIM },
  cuts: { 1: -2.3, 0: -1.16, [-1]: 0, [-2]: 1.02, [-3]: 1.96, [-4]: 3.06 }, nose: { from: -2.2, bow: .15, taper: .06, lean: [[.36, .06], [.7, 0], [1.1, .04]] }, tail: { from: 3.5, bow: .04, taper: .015 },
};
const vanFace = {
  prow: (f) => f.bar('grille-rim', [-.62, .62], [.80, 1.06], .024, CHROME, { ease: .02, metal: true }).bar('grille', [-.59, .59], [.825, 1.035], .032, BLACK, { ease: .012 }).slats('slat', [-.57, .57], [.835, 1.025], 4, .044, TRIM, .4),
  bumper: (f) => f.wrap('bumper', [.46, .68], .1, CHROME, { ease: .035, metal: true, len: .34 }).plate(.52, .112).wrap('valance', [.30, .47], .05, COAT, { ease: .02, proud: .004 }).bar('intake', [-.5, .5], [.34, .43], .058, BLACK, { ease: .01 }),
  stern: (f) => { cornerLamps([1.07, 1.19], [.80, 1.22])(f); f.plate(.70); },
  tailBumper: (f) => f.wrap('bumper', [.44, .60], .1, CHROME, { ease: .03, metal: true, len: .3 }).bar('step', [-.7, .7], [.59, .61], .105, TRIM, { ease: .006 }).wrap('valance', [.30, .45], .04, TRIM, { ease: .015, proud: .004 }),
};
const fullvan = road('fullvan', 'Full-size van', FILE, {
  skip: ['door_motor'], floor: .42, axles: { 1: -1.82, [-3]: 2.50 }, wheel: { kind: 'steel', r: .41, w: .14 }, lamp: boxLamp([.68, 1.17], [.83, 1.03]),
  sections: [{
    ...vanShape, ...vanFace, rear: 'hatch', DECK: 3.84, BACK: 3.62, tailSill: .66, tailOpen: 'up',
    trim: (q, d) => { rub()(q, d); const { S, s, a, b } = d; stripe(q, S, s, a, b, .86, .89, CHROME, .01); },
    // Flutes pressed into the long roof.
    roofTrim: (q, { S, z0, z1, brow, stern, c }) => { for (const x of c.my <= 0 ? [-.7, -.35, 0] : [.35, .7]) if (!q.broken) beam(q, 'flute', [x - .02, S.roof(x, z0).y - .01, z0 + (brow ? .4 : 0), x + .02, S.roof(x, z0).y + .018, z1 - (stern ? .2 : 0)], COAT, {}); },
  }],
});

// The flower bus: a split screen over a bluff nose, the engine at the back.
const HIPPIE = '#e8e2cf', hippieBand = (q, { S, s, a, b }) => { const y = (z) => S.belt(z) - (z < -2.3 ? (z + 2.3) * -.35 : 0); stripe(q, S, s, a, b, (z) => y(z) - .025, (z) => S.belt(z) + .0, CHROME, .012); };
/** A flower or a peace sign on the side. */
const flower = (petal, heart) => (ctx, x, y, w, h) => { ctx.clearRect(x, y, w, h); const r = Math.min(w, h) / 2; ctx.fillStyle = petal; for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; ctx.beginPath(); ctx.arc(x + w / 2 + Math.cos(a) * r * .55, y + h / 2 + Math.sin(a) * r * .55, r * .4, 0, 7); ctx.fill(); } ctx.fillStyle = heart; ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, r * .32, 0, 7); ctx.fill(); };
const peace = (ink) => (ctx, x, y, w, h) => { ctx.clearRect(x, y, w, h); const r = Math.min(w, h) * .42, cx = x + w / 2, cy = y + h / 2; ctx.strokeStyle = ink; ctx.lineWidth = r * .22; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.moveTo(cx, cy - r); ctx.lineTo(cx, cy + r); ctx.moveTo(cx, cy); ctx.lineTo(cx - r * .7, cy + r * .7); ctx.moveTo(cx, cy); ctx.lineTo(cx + r * .7, cy + r * .7); ctx.stroke(); };
const hippie = road('hippie', 'Hippie van', FILE, {
  floor: .40, axles: { 1: -1.62, [-3]: 2.40 }, wheel: { kind: 'classic', r: .39, w: .125 }, paints: { '*': 0x3f8f9c }, dash: { drop: .24, z: -1.42, reach: .26, console: false, big: 1.15, tilt: -.75 }, spots: { '0,0': [-.5, -.62], '0,1': [.5, -.62] },
  lamp: (f, s) => { f.round(s * .74, .92, .13, .05); f.disc('indicator', s * .74, 1.12, .05, -.02, .04, amber(f)); },
  sections: [{
    W: 1.18, FRONT: -2.70, REAR: 3.72, COWL: -2.58, WIND: -2.26, BACK: 3.42, DECK: 3.66, TOP: .98, SILL: .30, ARCH: .44, edge: .95, glassU: .5, splitScreen: true, engineBay: { z: -2.0, top: .8 }, hoodLines: [], cowlDeep: .1, wiperRise: .3,
    rear: 'hatch', tailU: .74, tailSill: .98, tailLow: .06, belt: [[-2.70, 1.24], [3.72, 1.26]], rail: [[-2.26, 1.86], [-1.8, 1.94], [3.0, 1.95], [3.42, 1.88]], crownRoof: .15, crownDeck: .02, bow: [.10, .06], sillIn: .08, headIn: .08, post: .07,
    sec: [[.93, 0], [.985, .15], [1, .4], [.99, .8], [.95, 1]], lip: { w: .02, proud: .004, paint: COAT }, cuts: { 1: -2.2, 0: -1.12, [-1]: 0, [-2]: 1.02, [-3]: 1.98, [-4]: 2.98 },
    nose: { from: -1.9, bow: .34, taper: .10, lean: [[.30, .16], [.7, 0], [1.24, .05]] }, tail: { from: 3.0, bow: .16, taper: .06, lean: [[.3, -.08], [.8, 0]] },
    // Cream above a V that comes down the nose.
    prow: (f) => { const w = (x) => 1.24 - .56 * (1 - Math.min(1, Math.abs(x) / 1.02)); for (const [a, b] of [[0, .3], [.3, .6], [.6, 1.0]]) f.polys('vee', [[a, w(a)], [b, w(b)], [b, 1.235], [a, 1.235]], .008, f.broken ? COAT : flat(0xe8e2cf)); for (const [a, b] of [[0, .3], [.3, .6], [.6, 1.0]]) f.polys('vee-trim', [[a, w(a) - .03], [b, w(b) - .03], [b, w(b)], [a, w(a)]], .018, CHROME, METAL); f.disc('badge', 0, .98, .13, -.02, .03, CHROME, METAL).disc('badge', 0, .98, .10, -.02, .035, COAT).disc('badge', 0, .98, .055, -.02, .04, CHROME, METAL); },
    bumper: (f) => f.wrap('bumper', [.38, .54], .1, flat(0xe8e2cf), { ease: .045, len: .5, proud: .05 }).pair('guard', [.36, .43], [.36, .64], .12, CHROME, { ease: .02, metal: true }).plate(.42, .112),
    stern: (f) => { f.discs('lamp', .96, .92, .085, -.02, .02, CHROME, METAL); f.discs('tail-light', .96, .92, .068, -.02, .035, red(f)); f.bar('hatch-line', [-.46, .46], [.60, .605], .003, TRIM); f.plate(.80); f.bar('plate-lamp', [-.12, .12], [.91, .94], .05, CHROME, { ease: .01, metal: true }); },
    tailBumper: (f) => { f.wrap('bumper', [.38, .54], .1, flat(0xe8e2cf), { ease: .045, len: .4, proud: .04 }).pair('guard', [.36, .43], [.36, .62], .12, CHROME, { ease: .02, metal: true }); f.bar('lid', [-.52, .52], [.60, .92], .014, COAT, { ease: .012 }); for (const x of [-.34, 0, .34]) f.slats('vent', [x - .12, x + .12], [.66, .74], 3, .02, TRIM, .4); },
    trim: (q, d) => {
      hippieBand(q, d);
      const { S, s, mx, a, b } = d;
      if (mx === -3) for (let i = 0; i < 6; i++) onSide(q, S, s, 'vent', [[a + .3 + i * .1, 1.08], [a + .345 + i * .1, 1.08], [a + .345 + i * .1, 1.18], [a + .3 + i * .1, 1.18]], .012, TRIM);
      if (q.broken) return;
      const at = (z, y, r, draw) => sign(q, S, s, [z - r, z + r], [y - r, y + r], draw, { ppm: 90 });
      if (mx === 0) at(a + .42, .74, .15, flower('#e8a43a', '#8a3a2a'));
      if (mx === -1) at((a + b) / 2, .80, .26, peace(HIPPIE));
      if (mx === -2) { at(a + .28, .66, .16, flower('#d8639a', '#e8d23a')); at(b - .3, .92, .14, flower('#e8e2cf', '#e8a43a')); }
      if (mx === -4) at(a + .36, .74, .15, flower('#e8d23a', '#d8639a'));
    },
    wallTrim: (q, { S, s, a, b, mx }) => { // A window in every wall, as the classic had.
      const zs = [a + .1, b - .1], y0 = .14, y1 = .84, P = (z, t, o) => S.house(s, z, t).add(V(s * o, o * .2, 0)), n = V(s, .2, 0);
      if (mx < -3) return;
      q.skin('window-rim', [[P(zs[0], y0, .008), P(zs[1], y0, .008), P(zs[1], y1, .008), P(zs[0], y1, .008)]], n, TRIM, { back: null });
      q.skin('window-blind', [[P(zs[0] + .035, y0 + .06, .013), P(zs[1] - .035, y0 + .06, .013), P(zs[1] - .035, y1 - .06, .013), P(zs[0] + .035, y1 - .06, .013)]], n, q.broken ? TRIM : flat(0xc98a4a), { back: null });
      if (!q.broken) for (const k of [.2, .4, .6, .8]) { const z = lerp(zs[0], zs[1], k); q.skin('fold', [[P(z - .012, y0 + .06, .016), P(z + .012, y0 + .06, .016), P(z + .012, y1 - .06, .016), P(z - .012, y1 - .06, .016)]], n, flat(0xa86f38), { back: null }); }
    },
    // The upper body is cream: the roof is painted over, and carries a rack.
    roofTrim: (q, { S, zs, stops, at, z0, z1, stern, c }) => {
      if (!q.broken) q.sheet('cream', zs.map((z) => stops.map((u) => at(u, z).add(V(0, .008, 0)))), V(0, 1, 0), flat(0xe8e2cf), { back: null });
      if (z1 < .2) return;
      const s = c.my <= 0 ? -1 : 1, a = Math.max(z0, .3), b = z1 - (stern ? .3 : 0), h = (u, z, y) => S.roof(u, z).add(V(0, y, 0));
      rod(q, 'rack', h(s * .84, a, .14), h(s * .84, b, .14), .03, CHROME); for (const z of [a + .04, b - .04]) { rod(q, 'rack-foot', h(s * .84, z, 0), h(s * .84, z, .14), .03, CHROME); rod(q, 'rack-bar', h(s * .84, z, .12), h(0, z, .05), .03, CHROME); }
      if (z0 > .9 && z0 < 1.2 && !q.broken) { if (s < 0) { knob(q, 'suitcase', h(-.4, 1.5, .16), [.24, .09, .34], .02, flat(0x7a4f2c)); knob(q, 'strap', h(-.4, 1.4, .162), [.245, .094, .03], .004, flat(0x3f2c1c)); } else drum(q, 'bedroll', 'z', h(.4, 1.5, .18), .12, .7, 10, flat(0xc9563f)); }
    },
  }],
});

const cargoShape = { ...vanShape, W: 1.27, COWL: -2.24, WIND: -1.42, TOP: 1.10, roofPow: 3.4, belt: [[-2.88, 1.04], [-2.56, 1.18], [-2.24, 1.28], [3.88, 1.32]], rail: [[-1.42, 2.16], [-1.0, 2.36], [3.78, 2.38]], crownRoof: .07, nose: { from: -2.0, bow: .24, taper: .08, lean: [[.36, .04], [.7, 0], [1.1, .08]] } };
const cargoFace = {
  prow: (f) => f.poly('grille', [[-.52, .78], [.52, .78], [.60, .99], [-.60, .99]], .016, BLACK).slats('slat', [-.52, .52], [.80, .97], 3, .028, TRIM, .45).disc('badge', 0, .885, .075, -.02, .042, CHROME, METAL),
  bumper: (f) => f.wrap('bumper', [.38, .74], .08, TRIM, { ease: .045 }).bar('intake', [-.62, .62], [.44, .58], .088, BLACK, { ease: .015 }).discs('fog', .88, .52, .06, -.02, .09, clear(f)).plate(.62, .092).wrap('lip', [.28, .39], .05, BLACK, { ease: .015, proud: .004 }),
  stern: (f) => { cornerLamps([1.08, 1.20], [.92, 1.44])(f); f.plate(.70); },
  tailBumper: (f) => f.wrap('bumper', [.40, .60], .09, TRIM, { ease: .03, len: .34 }).bar('step', [-.75, .75], [.59, .615], .1, STEEL, { ease: .006, metal: true }),
};
const cargoLamp = outline([[.68, .76], [1.16, .80], [1.15, 1.09], [.76, 1.03]], [[.71, .785], [1.0, .81], [1.0, 1.05], [.785, 1.01]], [[1.015, .82], [1.145, .825], [1.135, 1.07], [1.015, 1.055]]);
const ribs = (q, { S, s, a, b, mx }, from = -1) => { // Pressed panels of a delivery van.
  if (mx > from || mx < -4) return;
  const m = .1, y0 = .80, y1 = S.belt(a) + .02; onSide(q, S, s, 'panel', [[a + m, y0], [b - m, y0], [b - m, y1 - .06], [a + m, y1 - .06]], .008, COAT);
};
const cargovan = road('cargovan', 'Cargo van', FILE, {
  floor: .46, axles: { 1: -1.80, [-3]: 2.50 }, wheel: { kind: 'steel', r: .42, w: .14 }, paints: { '*': 0xdadad4 }, lamp: cargoLamp, dash: { drop: .34 },
  sections: [{
    ...cargoShape, ...cargoFace,
    trim: (q, d) => { stripe(q, d.S, d.s, d.a, d.b, .60, .72, TRIM, .02); rub(.06)(q, d); ribs(q, d); },
    wallTrim: (q, { S, s, a, b }) => onSide(q, S, s, 'panel', [[a + .12, S.belt(a) + .1], [b - .12, S.belt(a) + .1], [b - .12, 2.2], [a + .12, 2.2]], .008, COAT),
    roofTrim: (q, { S, z0, z1, brow, c }) => { if (q.broken) return; for (const x of c.my <= 0 ? [-.75, -.4, 0] : [.4, .75]) beam(q, 'flute', [x - .025, S.roof(x / S.TOP, z1 - .02).y - .01, z0 + (brow ? .6 : 0), x + .025, S.roof(x / S.TOP, z1 - .02).y + .014, z1], COAT, {}); },
  }],
});

// The camper: a high-top conversion with an awning, a side window blind and brown bands.
const camper = road('camper', 'Camper van', FILE, {
  skip: ['door_motor'], floor: .44, axles: { 1: -1.82, [-3]: 2.50 }, wheel: { kind: 'steel', r: .42, w: .15 }, paints: { '*': 0xe0d8c2 }, lamp: boxLamp([.68, 1.17], [.83, 1.03]),
  sections: [{
    ...vanShape, ...vanFace, crownRoof: [[-1.36, .10], [-1.0, .30], [-.5, .56], [3.4, .56], [3.78, .48]], roofPow: 3.6, tailHigh: .1,
    trim: (q, d) => { rub()(q, d); const { S, s, a, b } = d; for (const [y0, y1, c] of [[.80, .90, 0x6b3f22], [.92, 1.0, 0xc0692a], [1.02, 1.07, 0xe0a544]]) stripe(q, S, s, a, b, y0, y1, flat(c), .008); },
    roofTrim: (q, d) => {
      const { S, z0, z1, brow, c, mx } = d, s = c.my <= 0 ? -1 : 1;
      // The seam where the plastic top meets the steel.
      for (const u of d.us) if (Math.abs(u) > .95) beam(q, 'top-seam', [Math.sign(u) * (S.TOP - .02), S.rail(z0) - .01, z0 + (brow ? .4 : 0), Math.sign(u) * (S.TOP + .02), S.rail(z0) + .035, z1], TRIM, {});
      if (mx <= -1 && s > 0 && mx >= -3) { const y = S.rail(0) + .11; drum(q, 'awning', 'z', V(S.TOP + .05, y, (z0 + z1) / 2), .06, z1 - z0, 9, WHITE); if (mx !== -2) knob(q, 'awning-end', V(S.TOP + .05, y, mx === -1 ? z0 + .03 : z1 - .03), [.07, .075, .03], .01, TRIM); }
      if (mx === -2 && !q.broken) { knob(q, 'roof-vent', S.roof(s * .3, (z0 + z1) / 2).add(V(0, .04, 0)), [.2, .05, .22], .02, WHITE); }
    },
    wallTrim: (q, { S, s, a, b, mx }) => { // Camper windows with rounded alloy rims.
      if (mx === -4) return;
      const P = (z, t, o) => S.house(s, z, t).add(V(s * o, 0, 0)), n = V(s, .1, 0), zs = [a + .13, b - .13];
      q.skin('window-rim', [[P(zs[0], .26, .008), P(zs[1], .26, .008), P(zs[1], .80, .008), P(zs[0], .80, .008)]], n, STEEL, { back: null });
      q.skin('window-pane', [[P(zs[0] + .04, .31, .013), P(zs[1] - .04, .31, .013), P(zs[1] - .04, .75, .013), P(zs[0] + .04, .75, .013)]], n, q.broken ? TRIM : flat(0x3c4a50), { back: null });
      if (!q.broken) q.skin('blind', [[P(zs[0] + .04, .60, .016), P(zs[1] - .04, .60, .016), P(zs[1] - .04, .75, .016), P(zs[0] + .04, .75, .016)]], n, flat(0xc9b48a), { back: null });
    },
    stern: (f) => { vanFace.stern(f); },
    // The ladder to the roof, on the left door's post.
    tailUpper: (q, S, s) => { if (s > 0) return; const x = -(S.EDGE - .07), y0 = 1.3, y1 = S.rail(3.7) + .1; for (const d of [-.13, .10]) rod(q, 'ladder', V(x + d, y0, S.REAR + .07), V(x + d, y1, S.REAR + .02), .025, CHROME); for (let i = 0; i < 4; i++) { const y = lerp(y0, y1, (i + .5) / 4); rod(q, 'rung', V(x - .13, y, S.REAR + .06), V(x + .10, y, S.REAR + .06), .022, CHROME); } },
  }],
});

// Animal control: a pickup's cab before a steel body with a louvred door for every kennel.
const paw = (ink) => (ctx, x, y, w, h) => { ctx.clearRect(x, y, w, h); ctx.fillStyle = ink; const dot = (u, v, r, k = 1) => { ctx.beginPath(); ctx.ellipse(x + u * w, y + v * h, r * w, r * h * k, 0, 0, 7); ctx.fill(); }; dot(.5, .68, .22, .85); dot(.2, .42, .1, 1.25); dot(.4, .22, .1, 1.3); dot(.62, .22, .1, 1.3); dot(.82, .42, .1, 1.25); };
const animalctrl = road('animalctrl', 'Animal control truck', FILE, {
  floor: .46, axles: { 1: -1.80, [-3]: 2.50 }, wheel: { kind: 'steel', r: .43, w: .145 }, paints: { '*': 0xdfe1dd }, lamp: boxLamp([.68, 1.17], [.83, 1.03], .72, TRIM), spots: { '-2,0': [-.6, 1.5], '-2,1': [.6, 1.5], '-3,0': [-.6, 2.5], '-3,1': [.6, 2.5] },
  sections: [{
    ...vanShape, rows: [2, 0], W: 1.24, REAR: .10, COWL: -1.72, WIND: -1.08, BACK: .10, DECK: .10, rear: 'none', tail: null, TOP: 1.0, belt: [[-2.88, 1.10], [-2.5, 1.16], [-1.72, 1.21], [.1, 1.22]], rail: [[-1.08, 1.87], [-.55, 1.94], [.1, 1.94]], crownRoof: .06, SILL: .40, cuts: { 1: -2.3, 0: -1.18 }, nose: { from: -2.3, bow: .13, taper: .045, lean: [[.4, .06], [.8, 0], [1.1, .02]] },
    prow: (f) => f.bar('grille', [-.62, .62], [.80, 1.06], .018, BLACK, { ease: .015 }).slats('slat', [-.6, .6], [.82, 1.04], 4, .03, TRIM, .4).bar('grille-bar', [-.62, .62], [.915, .945], .04, CHROME, { ease: .005, metal: true }),
    bumper: (f) => f.wrap('bumper', [.48, .70], .09, TRIM, { ease: .035, len: .34 }).plate(.54, .102).wrap('valance', [.36, .49], .05, BLACK, { ease: .02, proud: .004 }),
    trim: (q, d) => { rub(.08)(q, d); const { S, s, a, b } = d; stripe(q, S, s, a, b, .80, .92, flat(0x2f5c86), .008); stripe(q, S, s, a, b, .94, .965, flat(0xc9a03a), .008); },
  }, {
    rows: [-1, -4], W: 1.32, FRONT: .14, REAR: 3.90, front: 'wall', rear: 'wall', COWL: .14, WIND: .14, BACK: 3.90, DECK: 3.90, TOP: 1.30, SILL: .44, ARCH: .52, archPow: 3, edge: 1, tailU: .84, tailSill: .60, sec: [[1, 0], [1, 1]], bow: [0, 0], curvy: false,
    belt: 1.22, rail: 1.98, crownRoof: .04, roofPow: 6, cuts: { [-2]: 1.02, [-3]: 2.0, [-4]: 2.98 }, sillIn: .02, headIn: .05, lip: { w: .05, proud: .02, paint: TRIM }, doorSwing: 1.5,
    trim: (q, d) => {
      const { S, s, a, b, mx } = d;
      stripe(q, S, s, a, b, .80, .92, flat(0x2f5c86), .008); stripe(q, S, s, a, b, .94, .965, flat(0xc9a03a), .008);
      if (mx === -1 && !q.broken) sign(q, S, s, [a + .16, b - .16], [1.02, 1.02 + (b - a - .32)], paw('#2f5c86'));
    },
    // Louvres in every kennel door: air for what is in it.
    wallTrim: (q, d) => { if (d.mx === -4 && !q.broken) sign(q, d.S, d.s, [d.a + .05, d.b - .05], [1.36, 1.72], (ctx, x, y, w, h) => { ctx.clearRect(x, y, w, h); lettering('ANIMAL', '#2f5c86', { k: .85 })(ctx, x, y, w, h / 2); lettering('CONTROL', '#2f5c86', { k: .85 })(ctx, x, y + h / 2, w, h / 2); }, { ppm: 90 }); },
    fittings: (q, d) => { const { S, s, a, b } = d; for (let i = 0; i < 6; i++) onSide(q, S, s, 'louvre', [[a + .2, 1.38 + i * .07], [b - .2, 1.38 + i * .07], [b - .2, 1.41 + i * .07], [a + .2, 1.41 + i * .07]], .02, TRIM); knob(q, 'latch', V(s * (S.W + .02), 1.14, b - .14), [.02, .05, .035], .01, CHROME, METAL); for (const y of [.7, 1.8]) knob(q, 'hinge', V(s * (S.W + .012), y, a + .05), [.015, .04, .04], .006, STEEL, METAL); },
    stern: (f) => { cornerLamps([1.12, 1.26], [.66, 1.06])(f); f.plate(.66); },
    tailBumper: (f) => f.bar('bumper', [-1.32, 1.32], [.44, .60], .14, STEEL, { ease: .02, metal: true, depth: 0 }),
    endTrim: (q, { S, end, u0, u1 }) => { if (end > 0) for (let i = 0; i < 5; i++) q.bar('louvre', [lerp(u0, u1, .15) * S.W, lerp(u0, u1, .85) * S.W], [1.4 + i * .08, 1.44 + i * .08], [S.REAR - .02, S.REAR + .02], TRIM, { ease: .006 }); },
    // An amber light bar at the head of the body.
    roofTrim: (q, { S, brow, c }) => { if (!brow) return; const s = c.my <= 0 ? -1 : 1, y = S.roof(.3, .4).y; knob(q, 'bar-foot', V(s * .38, y + .03, .42), [.38, .03, .1], .01, TRIM); if (!q.broken) knob(q, 'bar-light', V(s * .38, y + .10, .42), [.37, .05, .09], .03, AMBER); },
  }],
});

export const VANS = [minivan, fullvan, hippie, cargovan, camper, animalctrl];
