// Heavy lorries: fire engines, flatbeds, army trucks, the long-nosed tractor with its trailer, the
// tow truck, and the oddities: the sausage car, the solar racer, a bare chassis and a field gun.
import { flat } from './props.js';
import { AMBER, BLACK, CHROME, COAT, LAMP, METAL, RAIL, RED, STEEL, TRIM, V, WHITE, beam, drum, knob, lettering, onDeck, onSide, pontoon, rivets, road, rod, sideTank, stripe, truckMirror } from './road-body.js';
import { frontRow } from './road-armour.js';
import { banner, box, boxTail, cab, cabStep, chromeFace, doorBits, guard, railed, squareLamp } from './road-boxes.js';
import { amber, clear, red } from './road-cars.js';
import { cornerLamps } from './road-vans.js';
import { ANY, FRAMES, LOW, lerp } from './vehicle-core.js';

const FILE = 'road-trucks.js';
const GOLD = flat(0xc9a03a), WOOD = flat(0x8a6a42);

// --- fire engines -----------------------------------------------------------------------------------------

/** A closed equipment locker: a roller shutter in a bright frame, from the sill to the shoulder. */
const locker = (q, S, s, a, b, y0, y1) => {
  const P = (z, y, o) => S.wall(s, z, y).add(V(s * o, 0, 0)), n = V(s, 0, 0), quad = (z0, z1, h0, h1, o) => [[P(z0, h0, o), P(z1, h0, o), P(z1, h1, o), P(z0, h1, o)]];
  q.skin('locker-rim', quad(a, b, y0, y1, .008), n, CHROME, { back: null });
  const m = Math.round((y1 - y0) / .09); for (let i = 0; i < m; i++) q.skin('locker-slat', quad(a + .04, b - .04, lerp(y0 + .04, y1 - .04, (i + .08) / m), lerp(y0 + .04, y1 - .04, (i + .92) / m), .014), n, STEEL, { back: null });
  knob(q, 'locker-bar', P((a + b) / 2, y0 + .09, .02), [.015, .018, (b - a) * .32], .006, TRIM);
};
/** The pump's panel: gauges, valves and hose couplings. */
const pump = (q, S, s, a, b) => {
  const P = (z, y, o) => S.wall(s, z, y).add(V(s * o, 0, 0)); onSide(q, S, s, 'panel', [[a + .06, .80], [b - .06, .80], [b - .06, 1.86], [a + .06, 1.86]], .02, STEEL, METAL);
  for (let i = 0; i < 6; i++) { const v = P(lerp(a + .2, b - .2, (i % 3) / 2), 1.70 - Math.floor(i / 3) * .2, .03); drum(q, 'gauge', 'x', v, .07, .03, 10, BLACK); if (!q.broken) drum(q, 'gauge-face', 'x', v.clone().add(V(s * .016, 0, 0)), .055, .01, 10, WHITE); }
  for (let i = 0; i < 3; i++) { const z = lerp(a + .22, b - .22, i / 2); knob(q, 'valve', P(z, 1.28, .05), [.05, .04, .02], .01, i % 2 ? GOLD : RED); drum(q, 'coupling', 'x', P(z, 1.02, .07), .085, .12, 10, i === 1 ? GOLD : CHROME, METAL); drum(q, 'coupling-cap', 'x', P(z, 1.02, .14), .06, .03, 8, BLACK); }
};
const ladderOn = (q, S, x, z0, z1, h, w = .22) => { for (const d of [-w, w]) beam(q, 'ladder', [x + d - .025, h, z0, x + d + .025, h + .08, z1], STEEL); const n = Math.max(2, Math.round((z1 - z0) / .3)); for (let i = 0; i < n; i++) { const z = lerp(z0, z1, (i + .5) / n); rod(q, 'rung', V(x - w, h + .04, z), V(x + w, h + .04, z), .03, STEEL); } };
const fireBand = (q, { S, s, a, b }) => { stripe(q, S, s, a, b, 1.22, 1.38, WHITE, .008); stripe(q, S, s, a, b, 1.24, 1.26, GOLD, .012); stripe(q, S, s, a, b, 1.34, 1.36, GOLD, .012); };
const fireBar = (q, { S, s, x, paint, z: at }) => { const z = at < 1.5 ? S.WIND + .34 : at, front = at < 1.5, xx = Math.abs(x) < .1 ? 0 : s * (front ? .84 : 1.1), v = S.roof(xx / S.TOP, z); knob(q, 'bar-foot', v.clone().add(V(0, .04, 0)), [.38, .05, .12], .014, STEEL, METAL); if (!q.broken) { knob(q, 'bar-light', v.clone().add(V(0, .13, 0)), [front ? .39 : .16, .07, .13], .045, paint); if (front) knob(q, 'bar-lamp', v.add(V(0, .13, 0)), [.06, .072, .133], .012, LAMP); } };

const firetruck = road('firetruck', 'Fire truck', FILE, {
  floor: .82, axles: { 1: -1.40, [-6]: 5.42 }, wheel: { kind: 'truck', r: .52, w: .18 }, paints: { '*': 0xb3231c }, dash: { drop: .34, z: -1.26, console: false, big: 1.2, tilt: -.7 }, spots: { '0,0': [-1, -.72], '0,2': [1, -.72] }, mirror: truckMirror({ y: .5, h: .22, z: .1, chrome: true }), beacon: fireBar,
  lamp: (f, s, S, x) => { if (Math.abs(x) > 1.5) { f.round(s * 1.40, 1.22, .105, .05); return; } f.bar('housing', s < 0 ? [-1.30, -.86] : [.86, 1.30], [.96, 1.20], .04, CHROME, { ease: .02, metal: true }); f.round(s * 1.0, 1.08, .085, .055); f.lens('indicator', s < 0 ? [-1.27, -1.12] : [1.12, 1.27], [.99, 1.17], .055, AMBER); },
  sections: [{
    rows: [2, -3], W: 1.64, FRONT: -2.95, REAR: 2.96, COWL: -2.78, WIND: -2.42, BACK: 2.96, DECK: 2.96, TOP: 1.52, SILL: .54, ARCH: .62, archPow: 2.6, edge: .985, rear: 'none', hoodU: .70, glassU: .60, sec: [[.965, 0], [1, .1], [1, .9], [.985, 1]], ring: BLACK, belt: 1.60, rail: [[-2.42, 2.78], [-1.6, 2.86], [2.96, 2.88]], crownRoof: .10, roofPow: 3.2, crownDeck: .02, bow: [.10, .08], wiperRise: .12, cowlDeep: .2,
    lip: { w: .06, proud: .02, paint: CHROME }, nose: { from: -1.9, bow: .16, taper: .03, lean: [[.5, .05], [1, 0], [1.6, .02]] }, cuts: { 1: -2.36, 0: -.74, [-1]: .16, [-2]: .98 }, hoodLines: [],
    prow: (f) => { f.bar('band', [-1.64, 1.64], [1.36, 1.56], .008, f.broken ? COAT : WHITE, { ease: .003 }); f.bar('grille-rim', [-.62, .62], [.84, 1.30], .04, CHROME, { ease: .03, metal: true }).bar('grille', [-.57, .57], [.89, 1.25], .05, BLACK, { ease: .012 }).teeth('slat', [-.55, .55], [.90, 1.24], 11, .062, CHROME, .3); },
    // A deep front bumper with a hose tray, a siren and a bell.
    bumper: (f) => { f.wrap('bumper', [.48, .78], .34, CHROME, { ease: .04, metal: true, len: .3 }).bar('tray', [-1.2, 1.2], [.775, .80], .30, STEEL, { ease: .004, metal: true, depth: 0 }).plate(.56, .352); f.disc('siren', .92, .92, .13, .06, .26, CHROME, { metal: true, r1: .09 }); f.disc('siren', .92, .92, .09, .25, .27, BLACK); f.disc('bell', -.92, .90, .06, .08, .30, GOLD, { metal: true, r1: .13 }); },
    trim: (q, d) => { const { S, s, a, b, mx } = d; fireBand(q, d); if (mx === -1) { onSide(q, S, s, 'locker', [[a + .06, .62], [b - .06, .62], [b - .06, 1.14], [a + .06, 1.14]], .012, STEEL, METAL); } if (mx === -3) pump(q, S, s, a, b); if (mx === 0 || mx === -2) { beam(q, 'step', [s * (S.W - .06), .36, a + .06, s * (S.W + .10), .42, b - .06], STEEL); beam(q, 'step', [s * (S.W - .06), .60, a + .10, s * (S.W + .05), .64, b - .10], STEEL); } if ((mx === 0 || mx === -1) && !q.broken) banner(q, d, [-.62, .84], [.80, 1.16], lettering('FIRE', '#d9b64a', { k: .98 })); },
    wallTrim: (q, d) => { if (d.mx === -1) { const { S, s, a, b } = d, P = (z, y, o) => S.wall(s, z, y).add(V(s * o, 0, 0)); q.skin('window', [[P(a + .1, 1.74, .01), P(b - .1, 1.74, .01), P(b - .1, 2.56, .01), P(a + .1, 2.56, .01)]], V(s, 0, 0), q.broken ? TRIM : flat(0x33424a), { back: null }); } },
    fittings: (q, d) => { doorBits(q, d); const { S, s, b } = d; rod(q, 'grab', S.wall(s, b - .04, 1.1).add(V(s * .07, 0, 0)), S.wall(s, b - .04, 2.2).add(V(s * .07, 0, 0)), .03, CHROME); },
  }, {
    ...box(3.0, 7.92, [-4, -7]), W: 1.68, TOP: 1.66, SILL: .66, belt: 1.62, rail: 2.90, ARCH: .62, archPow: 2.6, lip: { w: .06, proud: .02, paint: CHROME }, crownRoof: .02, cuts: { [-5]: 3.98, [-6]: 4.72, [-7]: 6.12 },
    trim: (q, d) => { const { S, s, a, b, mx } = d; if (mx !== -6) locker(q, S, s, a + .06, b - .06, .74, 1.58); else fireBand(q, d); beam(q, 'step', [s * (S.W - .02), S.SILL - .02, a, s * (S.W + .05), S.SILL + .04, b], STEEL); if (d.last) stripe(q, S, s, b - .10, b, .7, 1.6, GOLD, .012); },
    wallTrim: (q, d) => { const { S, s, a, b, mx } = d; if (mx === -6) { banner(q, d, [4.8, 6.04], [1.86, 2.56], lettering('E 41', '#d9b64a', { k: .9 })); return; } locker(q, S, s, a + .06, b - .06, 1.68, 2.70); },
    stern: (f) => { f.pair('lamp', [1.42, 1.62], [.86, 1.52], .02, CHROME, METAL); f.pair('tail-light', [1.44, 1.60], [1.32, 1.50], .034, red(f)); f.pair('indicator', [1.44, 1.60], [1.10, 1.28], .034, amber(f)); f.pair('reverse', [1.44, 1.60], [.88, 1.06], .034, clear(f)); if (!f.broken) for (let i = 0; i < 7; i++) f.polys('chevron', [[.05 + i * .2, .80], [.15 + i * .2, .80], [-.15 + i * .2 + .2, 1.10], [-.25 + i * .2 + .2, 1.10]], .012, i % 2 ? GOLD : RED); },
    tailBumper: (f) => f.bar('step', [-1.66, 1.66], [.52, .66], .40, STEEL, { ease: .02, metal: true, depth: 0 }).plate(.54, .41),
    endTrim: (q, { S, end, c }) => { if (end > 0 && c.my !== 1) { const x = (c.my - 1) * 1.02; rod(q, 'grab', V(x, 1.2, S.REAR + .08), V(x, 2.7, S.REAR + .08), .035, CHROME); for (const y of [1.25, 2.65]) rod(q, 'grab-foot', V(x, y, S.REAR), V(x, y, S.REAR + .08), .03, CHROME); } },
    // Ladders on the left, a hose bed on the right, the deck gun amidships.
    roofTrim: (q, { S, c, mx, z0, z1 }) => {
      const h = S.rail(z0) + .04; if (c.my === 0) ladderOn(q, S, -.98, z0, z1, h + .10, .24); if (c.my === 0) ladderOn(q, S, -.98, z0 + (mx === -4 ? .4 : 0), z1, h + .22, .18);
      if (c.my === 2) { for (let i = 0; i < 4; i++) beam(q, 'hose', [.62 + i * .18, h, z0 + (mx === -4 ? .2 : 0), .77 + i * .18, h + .14 + (i % 2) * .05, z1 - (mx === -7 ? .15 : 0)], flat(i % 2 ? 0xd9c9a0 : 0xc9b488), {}); beam(q, 'hose-wall', [1.36, h, z0, 1.42, h + .26, z1], STEEL); }
      if (c.my === 1 && mx === -4) { const v = S.roof(0, z0 + .5); drum(q, 'gun-foot', 'y', v.clone().add(V(0, .14, 0)), .12, .28, 10, RED, METAL); drum(q, 'gun-neck', 'x', v.clone().add(V(0, .32, 0)), .09, .3, 10, STEEL, METAL); rod(q, 'gun', v.clone().add(V(0, .34, .16)), v.clone().add(V(0, .50, -.66)), .12, CHROME); drum(q, 'gun-mouth', 'z', v.add(V(0, .51, -.72)), .08, .12, 10, BLACK); }
      if (mx === -7 && Math.abs(c.my - 1) === 1 && !q.broken) knob(q, 'rear-beacon', S.roof((c.my - 1) * .82, z1 - .14).add(V(0, .08, 0)), [.12, .08, .1], .03, RED);
    },
  }],
});

// The foam tender: a sloping screen over the whole front, a water cannon at each corner of its roof.
const LIME = flat(0xd6d43a);
const fireengine = road('fireengine', 'Fire engine', FILE, {
  floor: .86, axles: { 1: -1.22, [-3]: 2.40, [-4]: 3.84 }, wheel: { kind: 'terrain', r: .58, w: .20, paint: STEEL }, paints: { '*': 0xb3231c }, dash: { drop: .3, z: -1.16, console: false, big: 1.15, tilt: -.7, half: 1.3 }, tank: null, beacon: fireBar, tops: { '1,-2': 2.80, '1,2': 2.80 }, spots: { '1,-2': [-1.15, -1.06], '1,2': [1.15, -1.06] },
  lamp: (f, s) => { f.bar('housing', s < 0 ? [-1.44, -.92] : [.92, 1.44], [.98, 1.22], .03, BLACK, { ease: .02 }); f.round(s * 1.06, 1.10, .09, .045); f.round(s * 1.27, 1.10, .07, .045); },
  sections: [{
    ...guard, rows: [1, -5], W: 1.70, FRONT: -1.98, REAR: 5.94, COWL: -1.88, WIND: -1.42, BACK: 5.88, DECK: 5.92, TOP: 1.46, SILL: .66, ARCH: .68, archPow: 2.6, belt: 1.46, rail: [[-1.42, 2.72], [-1.0, 2.78], [5.88, 2.78]], crownRoof: .05, ring: BLACK, post: .06, sillIn: .06, headIn: .1, glassU: .62, hoodU: .72, splitScreen: false, nose: { from: -1.2, bow: .22, taper: .10, lean: [[.6, .14], [1.0, 0], [1.46, .02]] }, tail: null, tailSill: .82, tailOpen: 'up', curvy: true, tailBlind: true, bow: [.12, .10],
    lip: { w: .08, proud: .03, paint: BLACK }, cuts: { 0: -.52, [-1]: .22, [-2]: 1.06, [-3]: 1.74, [-4]: 3.12, [-5]: 4.60 }, hoodLines: [],
    prow: (f) => { f.bar('band', [-1.70, 1.70], [1.24, 1.42], .008, f.broken ? COAT : LIME, { ease: .003 }); f.bar('grille', [-.70, .70], [.86, 1.18], .02, BLACK, { ease: .02 }).slats('slat', [-.68, .68], [.88, 1.16], 4, .036, STEEL, .3); },
    bumper: (f) => { f.wrap('bumper', [.56, .82], .18, BLACK, { ease: .04, len: .34 }).plate(.62, .192).pair('fog', [1.0, 1.2], [.64, .74], .19, clear(f), { ease: .01 }); f.disc('nozzle', 0, .92, .07, .05, .34, CHROME, { metal: true, r1: .05 }); f.disc('nozzle', 0, .92, .055, .33, .345, BLACK); },
    stern: cornerLamps([1.46, 1.62], [.92, 1.42]), tailBumper: (f) => f.bar('step', [-1.64, 1.64], [.60, .80], .24, BLACK, { ease: .02, depth: 0 }).plate(.64, .25),
    trim: (q, d) => { const { S, s, a, b, mx } = d; stripe(q, S, s, a, b, 1.18, 1.40, LIME, .008); if (mx === -2 || mx === -5) locker(q, S, s, a + .06, b - .06, .74, 1.14); if (mx === 0 || mx === -1) beam(q, 'step', [s * (S.W - .06), .46, a + .05, s * (S.W + .10), .52, b - .05], STEEL); },
    wallTrim: (q, d) => { const { S, s, a, b, mx } = d; if (mx === -2 || mx === -5) locker(q, S, s, a + .06, b - .06, 1.52, 2.60); else banner(q, d, [1.9, 4.5], [1.70, 2.36], lettering('FIRE RESCUE', '#e4e4df', { k: .8, italic: true })); },
    fittings: doorBits,
    endTrim: (q, { S, end, c }) => { if (end > 0) for (const y of [1.7, 1.9, 2.1, 2.3]) q.bar('slat', [((c.my) * .92) - .34, ((c.my) * .92) + .34], [y, y + .05], [S.REAR - .10, S.REAR - .02], BLACK, { ease: .006 }); },
    roofTrim: (q, d) => {
      const { S, mx, c, z0, z1, us } = d; if (mx > -2) return;
      for (const u of us) if (Math.abs(u) > .95) { const s = Math.sign(u), at = (z, h) => S.roof(s * .92, z).add(V(0, h, 0)); rod(q, 'fence', at(z0, .24), at(z1, .24), .035, STEEL); rod(q, 'fence-post', at(z1 - .1, 0), at(z1 - .1, .24), .035, STEEL); }
      if (c.my === 0) ladderOn(q, S, -.35, z0, z1, S.rail(z0) + .10, .22); if (c.my === 1 && mx === -2) { drum(q, 'hatch', 'y', S.roof(.45, (z0 + z1) / 2).add(V(0, .06, 0)), .3, .1, 14, STEEL, METAL); }
    },
  }],
});

// --- open lorries --------------------------------------------------------------------------------------------

/** A cab whose back wall stands over the chassis, seats in one row. */
const dayCab = (z, more = {}) => ({ ...cab, rows: [2, -1], REAR: z, BACK: z - .03, DECK: z - .005, rear: 'wall', tailU: .80, tailSill: .80, tailHigh: .12, tailPost: .08, tail: null, cuts: { 1: -2.36, 0: -1.20, [-1]: .04 }, rail: [[-1.14, 2.24], [-.6, 2.32], [z, 2.32]], ...more });
const flaps = (q, x, z, y = .74) => { knob(q, 'mudflap', V(x, y - .24, z), [.2, .22, .012], .006, BLACK); };
const flatbed = road('flatbed', 'Flatbed truck', FILE, {
  floor: .90, axles: { 1: -1.80, [-7]: 6.40 }, wheel: { kind: 'truck', r: .47, w: .17 }, lamp: squareLamp, dash: { drop: .38 }, paints: { '*': 0x3f6a8a }, tank: sideTank(.60, .21, .80),
  sections: [dayCab(.96, {
    ...chromeFace, SILL: .56, belt: [[-2.92, 1.30], [-2.5, 1.38], [-1.80, 1.46], [.96, 1.48]], rail: [[-1.14, 2.30], [-.6, 2.38], [.96, 2.38]],
    trim: (q, d) => { cabStep(q, d); stripe(q, d.S, d.s, d.a, d.b, 1.06, 1.16, WHITE, .008); }, fittings: (q, d) => { doorBits(q, d); if (d.front) truckMirror({ z: 0, chrome: true })(q, d.S, d.s); },
    roofTrim: (q, { S, brow, c }) => { if (brow && c.my === 1 && !q.broken) for (const x of [-.7, -.35, 0, .35, .7]) knob(q, 'clearance', S.roof(x / S.TOP, S.WIND + .14).add(V(0, .02, 0)), [.05, .025, .03], .008, AMBER); },
  }), {
    kind: 'bed', rows: [-2, -8], W: 1.62, y0: .92, h: .30, z0: 1.06, z1: 8.92, style: 'wood', top: 1.5, cuts: { [-3]: 2.1, [-4]: 3.2, [-5]: 4.3, [-6]: 5.4, [-7]: 6.6, [-8]: 7.8 },
    frameTrim: (q, { S, c, a, b, first, last }) => {
      // The headboard behind the cab; lamps under the tail; tool boxes along the side.
      if (first) { const x = (c.my - 1) * .66; for (const d of [-.3, 0, .3]) rod(q, 'headboard', V(x + d, .92, a + .04), V(x + d, 2.1, a + .04), .045, RAIL); q.bar('headboard-top', [x - .33, x + .33], [2.08, 2.14], [a + .01, a + .07], RAIL, { ease: .01, metal: true }); q.bar('headboard-top', [x - .33, x + .33], [1.48, 1.53], [a + .01, a + .07], RAIL, { ease: .01, metal: true }); }
      if (last && c.outer) { const s = c.s; q.box('lamp-box', [S.cx + s * 1.30 - .2, .72, b - .06, S.cx + s * 1.30 + .2, .84, b + .02], .012, TRIM); if (!q.broken) { q.box('tail-light', [S.cx + s * 1.36 - .1, .74, b + .015, S.cx + s * 1.36 + .1, .82, b + .035], .006, RED); q.box('indicator', [S.cx + s * 1.18 - .06, .74, b + .015, S.cx + s * 1.18 + .06, .82, b + .035], .006, AMBER); } }
      if (last && c.my === 1) { q.box('plate', [S.cx - .19, .60, b - .02, S.cx + .19, .70, b + .01], .004, flat(0xd9d6c4)); q.box('under-bar', [S.cx - 1.3, .50, b - .12, S.cx + 1.3, .58, b - .04], .01, RAIL, METAL); }
      if (c.outer && a > 2 && a < 3) q.box('toolbox', [S.cx + c.s * 1.24 - .3, .42, a + .15, S.cx + c.s * 1.24 + .3, .78, b - .1], .02, STEEL, METAL);
      if (c.outer && a > 6.5 && a < 7.7) flaps(q, c.s * 1.42, 7.06);
    },
  }],
});

const armyLamp = (f, s) => { f.round(s * 1.02, 1.36, .12, .05, RAIL); f.disc('blackout', s * .76, 1.36, .06, -.02, .04, BLACK); for (const d of [-.05, .05]) f.bar('guard', [s * 1.02 + d - .008, s * 1.02 + d + .008], [1.22, 1.50], .11, RAIL, { ease: .003, metal: true, depth: 0 }); };
const armyCab = dayCab(.94, {
  W: 1.52, FRONT: -2.92, COWL: -1.62, WIND: -1.36, SILL: .82, ARCH: .66, archPow: 3, edge: .985, TOP: 1.34, hoodU: .62, ring: COAT, post: .09, sillIn: .10, headIn: .10, curvy: false, sec: [[.97, 0], [1, .1], [1, .9], [.985, 1]], roofPow: 6, crownRoof: .03, crownDeck: .05, deckPow: 4, tailSill: 1.06, splitScreen: true, wiperRise: .08,
  belt: [[-2.92, 1.60], [-1.62, 1.78], [.94, 1.80]], rail: [[-1.36, 2.62], [.94, 2.64]], wide: [[-2.92, .98], [-1.6, 1]], nose: { from: -2.7, bow: .02, taper: .02 }, bow: [.02, .02], lip: { w: .07, proud: .03, paint: COAT }, hoodLines: [], cuts: { 1: -1.80, 0: -1.16, [-1]: .02 },
});
const canvasBags = (q, S, s, z) => { knob(q, 'bag', S.wall(s, z, 1.36).add(V(s * .07, 0, 0)), [.07, .16, .2], .04, flat(0x6b6446)); };
const military = road('military', 'Military cargo truck', FILE, {
  floor: 1.06, axles: { 2: -2.22, [-3]: 2.72, [-4]: 4.02 }, wheel: { kind: 'terrain', r: .54, w: .16, paint: flat(0x4c5238) }, paints: { '*': 0x59603f }, lamp: armyLamp, dash: { drop: .34, console: false, big: 1.2, tilt: -.6 },
  extra: (r) => frontRow(r, 3, { y: [.76, 1.0], z: .12 }),
  muffler: (q, S, { s }) => { const x = s * (S.W + .06); rod(q, 'stack', V(x, 1.0, .72), V(x, 2.7, .72), .1, RAIL); drum(q, 'stack-guard', 'y', V(x, 1.9, .72), .09, .8, 10, STEEL, METAL); rod(q, 'stack-end', V(x, 2.68, .72), V(x, 2.8, .84), .09, BLACK, {}); },
  sections: [{
    ...armyCab,
    prow: (f) => { f.bar('grille', [-.60, .60], [1.02, 1.52], .012, BLACK, { ease: .012 }).teeth('slat', [-.62, .62], [1.0, 1.54], 9, .035, COAT, .4); f.pair('indicator', [1.24, 1.36], [1.30, 1.42], .03, amber(f), { ease: .012 }); },
    trim: (q, d) => { const { S, s, a, b, mx } = d; if (mx === 0) { beam(q, 'step', [s * (S.W - .10), .50, a + .1, s * (S.W + .06), .56, b - .1], RAIL); rod(q, 'step-arm', V(s * (S.W - .04), .53, a + .16), V(s * (S.W - .04), .86, a + .16), .04, RAIL); rod(q, 'step-arm', V(s * (S.W - .04), .53, b - .16), V(s * (S.W - .04), .86, b - .16), .04, RAIL); } if (mx === -1 && s < 0) canvasBags(q, S, s, .34); if (mx === 0 && !q.broken) { const z = a + .5, v = S.wall(s, z, 1.34).add(V(s * .012, 0, 0)), star = Array.from({ length: 10 }, (_, i) => { const t = (i * Math.PI) / 5, r = i % 2 ? .075 : .19; return v.clone().add(V(0, Math.cos(t) * r, Math.sin(t) * r)); }); q.skin('star', star.map((p, i) => [p, star[(i + 1) % 10], v]), V(s, 0, 0), WHITE, { back: null }); } },
    fittings: (q, d) => { doorBits(q, d); const { S, s, a, front } = d; if (front) { const x = S.W + .16; rod(q, 'mirror-arm', V(s * (S.W - .05), 1.86, a + .02), V(s * x, 2.1, a - .02), .03, RAIL); if (!q.broken) knob(q, 'mirror', V(s * (x + .02), 2.14, a - .02), [.08, .17, .03], .012, BLACK); } },
    hoodTrim: (q, { S, c, a }) => { if (c.my !== 1 || a > -2.5) return; for (let i = 0; i < 5; i++) onDeck(q, S, 'vent', [[-.22, -2.6 + i * .12], [.22, -2.6 + i * .12], [.22, -2.55 + i * .12], [-.22, -2.55 + i * .12]], .016, BLACK); },
  }, {
    kind: 'bed', rows: [-2, -5], W: 1.62, y0: 1.10, h: .62, z0: 1.04, z1: 5.92, style: 'wood', top: 1.6, floorPaint: RAIL, cuts: { [-3]: 2.06, [-4]: 3.37, [-5]: 4.7 },
    frameTrim: (q, { S, c, a, b, last }) => {
      if (c.outer && last) { const s = c.s; q.box('lamp-box', [S.cx + s * 1.34 - .14, .84, b - .05, S.cx + s * 1.34 + .14, .98, b + .03], .012, RAIL); if (!q.broken) q.box('tail-light', [S.cx + s * 1.34 - .10, .87, b + .025, S.cx + s * 1.34 + .10, .95, b + .045], .006, RED); flaps(q, s * 1.36, 4.72, .92); }
      if (c.outer && a < 1.5) q.box('locker', [S.cx + c.s * 1.24 - .3, .60, a + .06, S.cx + c.s * 1.24 + .3, .94, b - .1], .02, COAT, { tint: true });
      if (last && c.my === 1) { q.box('pintle', [S.cx - .09, .74, b - .05, S.cx + .09, .92, b + .16], .02, RAIL, METAL); }
      // Hoops for the canvas stand bare over the bed.
      if (c.outer) { const s = c.s, z = a + .06, p = [[1.56, 1.72], [1.52, 2.5], [1.2, 2.82], [0, 2.94]].map(([x, y]) => V(s * x, y, z)); for (let i = 1; i < 4; i++) rod(q, 'hoop', p[i - 1], p[i], .045, RAIL); }
    },
  }],
});

const tatra = road('tatra', 'Off-road cargo truck', FILE, {
  floor: 1.06, axles: { 1: -1.88, [-3]: 2.72, [-4]: 4.02 }, wheel: { kind: 'terrain', r: .54, w: .18, paint: flat(0x8a8d86) }, paints: { '*': 0x5f7350 }, dash: { drop: .34, console: false, big: 1.2, tilt: -.6 },
  lamp: (f, s) => { f.disc('housing', s * 1.10, 1.18, .19, -.04, .04, COAT); f.round(s * 1.10, 1.18, .13, .06); },
  // Two tow hooks and a beam on the frame before the nose.
  extra: (r) => { const S = r.sections[0].S; [0, 1, 2].forEach((my) => r.slot(S, 'bumper', 3, my)('frame', FRAMES, (q) => { const x = (my - 1) * .92, z = S.FRONT - .16; q.bar('bumper', [x - .46, x + .46], [.76, 1.0], [z - .08, z + .06], COAT, { ease: .03 }); if (my !== 1) { drum(q, 'hook', 'x', V(x * .62, .82, z - .13), .06, .06, 8, STEEL, METAL); beam(q, 'arm', [x * .6 - .05, .80, z, x * .6 + .05, .95, S.FRONT + .3], RAIL); } else q.box('plate', [S.cx - .2, .82, z - .095, S.cx + .2, .92, z - .075], .004, flat(0xd9d6c4)); }, ANY)); },
  muffler: (q, S, { s }) => { const x = s * (S.W + .05); rod(q, 'stack', V(x, .9, .74), V(x, 2.72, .74), .1, RAIL); drum(q, 'stack-cap', 'y', V(x, 2.76, .74), .07, .06, 9, STEEL, METAL); },
  sections: [{
    ...armyCab, edge: .95, deckPow: 2, crownDeck: .16, crownRoof: .14, roofPow: 2.6, TOP: 1.22, sec: [[.94, 0], [1, .3], [1, .7], [.95, 1]], curvy: true, COWL: -1.72, WIND: -1.30, nose: { from: -2.2, bow: .30, taper: .12, lean: [[.8, .05], [1.2, 0], [1.6, .10]] }, cuts: { 1: -2.50, 0: -1.18, [-1]: .02 }, lip: { w: .08, proud: .04, paint: TRIM },
    prow: (f) => { f.bar('grille', [-.62, .62], [1.10, 1.44], .02, BLACK, { ease: .05 }).slats('slat', [-.60, .60], [1.13, 1.41], 5, .034, STEEL, .28); f.disc('badge', 0, 1.53, .06, -.02, .02, CHROME, METAL); f.pair('indicator', [1.30, 1.38], [1.12, 1.24], .03, amber(f), { ease: .012 }); },
    trim: (q, d) => { const { S, s, a, b, mx } = d; stripe(q, S, s, a, b, 1.42, 1.47, flat(0x3f4a35), .008); if (mx === 0) beam(q, 'step', [s * (S.W - .12), .54, a + .12, s * (S.W + .05), .60, b - .1], RAIL); },
    fittings: (q, d) => { doorBits(q, d); if (d.front) truckMirror({ y: .3, h: .2 })(q, d.S, d.s); },
    hoodTrim: (q, { S, c, a, b }) => { if (c.my === 1) onDeck(q, S, 'ridge', [[-.03, a + .04], [.03, a + .04], [.03, b - .04], [-.03, b - .04]], .03, COAT); },
  }, {
    kind: 'bed', rows: [-2, -5], W: 1.62, y0: 1.10, h: .60, z0: 1.04, z1: 5.92, style: 'steel', top: 1.42, crown: .42, cuts: { [-3]: 2.06, [-4]: 3.37, [-5]: 4.7 },
    frameTrim: (q, { S, c, a, b, last }) => { if (c.outer && last) { const s = c.s; q.box('lamp-box', [S.cx + s * 1.34 - .16, .84, b - .05, S.cx + s * 1.34 + .16, .98, b + .03], .012, TRIM); if (!q.broken) { q.box('tail-light', [S.cx + s * 1.40 - .09, .87, b + .025, S.cx + s * 1.40 + .09, .95, b + .045], .006, RED); q.box('indicator', [S.cx + s * 1.23 - .04, .87, b + .025, S.cx + s * 1.23 + .04, .95, b + .045], .006, AMBER); } flaps(q, s * 1.36, 4.72, .92); } if (c.outer && a < 1.5) q.box('locker', [S.cx + c.s * 1.24 - .3, .60, a + .06, S.cx + c.s * 1.24 + .3, .94, b - .1], .02, STEEL, METAL); },
    // The canvas laced down over the boards: a hem, and creases between the hoops.
    highTrim: (q, { S, s, a, b }) => { for (let z = a + .12; z < b - .05; z += .24) rod(q, 'lace', V(s * (S.W + .012), S.belt(z) + .05, z), V(s * (S.W + .012), S.belt(z) - .10, z + .05), .016, TRIM, {}); },
  }],
});

// --- the tractor and its trailer --------------------------------------------------------------------------------

/** Chassis rails and cross members on bare frames behind a cab. */
const rails = (r, rows, { y0 = .56, y1 = .84, x = .46, end = null, draw = null } = {}) => {
  const S = r.sections[0].S; for (const mx of rows) for (const my of r.mys) {
    if (!r.cell(mx, my)) continue;
    const a = -(mx + 1) - .02, b = mx === rows[rows.length - 1] && end !== null ? end : -mx + .02, m = my - .5 - r.cx, inner = Math.abs(m) < 1.6;
    r.slot(S, 'floor', mx, my)('frame', FRAMES, (q) => {
      q.warp = (v) => { v.x += S.cx; return v; };
      if (Math.abs(m) < .1) { for (const s of [-1, 1]) beam(q, 'rail', [s * x - .05, y0, a, s * x + .05, y1, b], RAIL); beam(q, 'cross', [-x, y0 + .06, (a + b) / 2 - .05, x, y1 - .06, (a + b) / 2 + .05], RAIL); }
      draw?.(q, { S, mx, my, m, a, b, inner, s: Math.sign(m) });
    }, ANY);
  }
};
/** A tapered steel wing over a pair of wheels, a flap behind them. */
const halfWing = (q, s, z, r) => { pontoon(q, s, { z, y: r + .02, r: r + .08, h: .03, x0: .84, x1: 1.60, a0: 40, a1: 150, drop: .04, paint: CHROME, n: 6 }); };
const semi = road('semi', 'Semi-trailer truck', FILE, {
  floor: 1.0, axles: { 1: -2.06, [-5]: 4.42, [-6]: 5.62 }, wheel: { kind: 'truck', r: .52, w: .17, deep: .35 }, wheelAt: { 1: { track: 1.32 }, [-5]: { track: 1.40, deep: .55 }, [-6]: { track: 1.40, deep: .55 } }, paints: { '*': 0x2f4a86 }, dash: { drop: .36, big: 1.25, tilt: -.6 }, mirror: truckMirror({ y: .42, h: .24, reach: .3, chrome: true }), tank: sideTank(.68, .30, .86),
  lamp: (f, s, S) => { // Twin lamps on a bracket beside the narrow bonnet.
    const { q } = f, v = V(s * 1.16, 1.18, S.FRONT + .10); rod(q, 'lamp-arm', V(s * .92, 1.18, S.FRONT + .16), v.clone().add(V(0, 0, .06)), .06, CHROME); q.bar('housing', s < 0 ? [-1.42, -.98] : [.98, 1.42], [1.07, 1.29], [v.z - .05, v.z + .12], CHROME, { ease: .03, metal: true });
    if (!f.broken) for (const d of [-.10, .10]) drum(q, 'lens', 'z', v.clone().add(V(s * .04 + d, 0, -.06)), .075, .04, 12, LAMP);
  },
  extra: (r) => {
    rails(r, [-4, -5, -6], { y0: .66, y1: .96, end: 6.28, draw: (q, { mx, m, a, b, s }) => {
      if (mx === -4 && Math.abs(m) < .1) { beam(q, 'deck-plate', [-.8, .965, a + .06, .8, .99, b - .3], STEEL); drum(q, 'air-line', 'z', V(.2, 1.3, a + .06), .05, .1, 8, RED); drum(q, 'air-line', 'z', V(-.2, 1.3, a + .06), .05, .1, 8, flat(0x2456b8)); }
      if (Math.abs(m) < .1 && mx === -5) { // The fifth wheel, its jaw open to the rear.
        for (const e of [-1, 1]) { const xs = [e * .10, e * .46], pts = [[xs[0], 4.55], [xs[1], 4.55], [xs[1], 5.0], [e * .30, 5.42], [e * .22, 5.42], [xs[0], 5.05]]; q.skin('fifth-wheel', [pts.map(([x, z]) => V(x, 1.13, z))], V(0, 1, 0), RAIL, { thick: .06, metal: true }); }
        beam(q, 'fifth-top', [-.46, 1.07, 4.40, .46, 1.13, 4.62], RAIL); for (const e of [-1, 1]) beam(q, 'fifth-foot', [e * .34 - .06, .94, 4.6, e * .34 + .06, 1.08, 5.0], STEEL);
      }
      if (Math.abs(m) > .5 && mx < -4) { const z = mx === -5 ? 4.42 : 5.62, x = s * (Math.abs(m) > 1.5 ? 1.0 : .7); beam(q, 'axle', [x - .28, .47, z - .06, x + .28, .57, z + .06], RAIL); if (Math.abs(m) > 1.5) { halfWing(q, s, z, .52); if (mx === -6) { flaps(q, s * 1.24, 6.26, .80); q.box('lamp', [r.cx + s * .70 - .16, .74, 6.24, r.cx + s * .70 + .16, .86, 6.30], .01, TRIM); if (!q.broken) q.box('tail-light', [r.cx + s * .70 - .13, .76, 6.295, r.cx + s * .70 + .13, .84, 6.315], .006, RED); } } }
      if (Math.abs(m) < .1 && mx === -6) beam(q, 'end-beam', [-.9, .68, 6.20, .9, .94, 6.28], RAIL);
    } });
  },
  sections: [{
    ...cab, rows: [2, -3], ARCH: null, W: 1.54, FRONT: -2.96, REAR: 3.02, COWL: -1.34, WIND: -1.02, BACK: 2.98, DECK: 3.0, rear: 'wall', tailU: .82, tailSill: 1.06, SILL: .98, TOP: 1.40, floorIn: .76, edge: .985, sec: [[.97, 0], [1, .1], [1, .9], [.985, 1]], belt: [[-2.96, 1.66], [-1.34, 1.82], [3.0, 1.82]], hoodU: .74, glassU: .60, splitScreen: true,
    wide: [[-2.96, .58], [-1.90, .64], [-1.50, .76], [-1.24, .985], [-1.0, 1]], rail: [[-1.02, 2.72], [-.6, 2.80], [.02, 2.82], [.9, 3.26], [2.98, 3.30]], topWide: [[-1.02, 1], [3, 1]], crownRoof: .08, crownDeck: .13, tail: null, cuts: { 1: -2.36, 0: -1.12, [-1]: .04, [-2]: 1.04, [-3]: 2.04 }, engineBay: { z: -2.1, top: 1.56 }, hoodFloor: 1.0, posts: true,
    nose: { from: -2.7, bow: .05, taper: .03, lean: [[1, .06], [1.6, 0]] }, hoodLines: [.03], wiperRise: .1,
    prow: (f) => { f.bar('grille-rim', [-.74, .74], [.84, 1.68], .05, CHROME, { ease: .04, metal: true }).bar('grille', [-.66, .66], [.92, 1.60], .058, BLACK, { ease: .02 }).teeth('slat', [-.64, .64], [.93, 1.59], 15, .072, CHROME, .34); f.bar('crest', [-.09, .09], [1.60, 1.72], .075, CHROME, { ease: .02, metal: true }); },
    bumperSlot: (sec, mx, c) => { if (c.my !== -1 && c.my !== 3) return; sec.slot('bumper', mx, c)('body', LOW, (q) => { const s = c.s; q.bar('bumper', s < 0 ? [-1.56, -.72] : [.72, 1.56], [.50, .86], [-3.16, -3.0], CHROME, { ease: .03, metal: true }); if (!q.broken) knob(q, 'fog', V(s * 1.16, .68, -3.17), [.12, .05, .02], .01, AMBER); }); },
    bumper: (f) => f.bar('bumper', [-.73, .73], [.50, .86], .20, CHROME, { ease: .03, metal: true, depth: -.02 }).plate(.62, .212).bar('bumper-arm', [-.5, .5], [.56, .78], .1, RAIL, { ease: .01, metal: true }),
    // Free-standing wings with a step behind, chrome stacks and air cleaners, bright visors.
    trim: (q, d) => {
      const { S, s, a, b, mx } = d;
      if (mx === 1) { pontoon(q, s, { z: -2.06, y: .54, r: .60, h: .09, x0: .92, x1: 1.60, front: 1.02, rear: 1.06, a0: 12, a1: 190, drop: .09, n: 11, foot: .5 }); drum(q, 'air-cleaner', 'y', V(s * 1.34, 1.72, -1.30), .16, .66, 14, CHROME, METAL); drum(q, 'air-cap', 'y', V(s * 1.34, 2.09, -1.30), .18, .08, 14, CHROME, METAL); }
      if (mx === 0) { for (const [y, o] of [[.46, .06], [.78, .02]]) beam(q, 'step', [s * (S.W - .30), y, a + .06, s * (S.W + o), y + .06, b - .04], CHROME); beam(q, 'step-back', [s * (S.W - .32), .46, a + .06, s * (S.W - .28), 1.0, b - .04], RAIL); }
      if (mx === -1) { const x = s * (S.W + .11), z = a + .14; drum(q, 'stack', 'y', V(x, 2.0, z), .075, 2.0, 12, CHROME, METAL); drum(q, 'stack-shield', 'y', V(x, 1.9, z), .115, .9, 12, STEEL, METAL); drum(q, 'stack-top', 'y', V(x, 3.24, z), .08, .52, 12, CHROME, METAL); rod(q, 'stack-end', V(x, 3.48, z), V(x, 3.62, z + .12), .12, CHROME); for (const y of [1.3, 2.4]) rod(q, 'stack-clamp', V(s * (S.W - .06), y, z), V(x, y, z), .04, STEEL); }
      if (mx <= 0) { stripe(q, S, s, a, b, 1.18, 1.42, flat(0xd9d6c4), .008); stripe(q, S, s, a, b, 1.44, 1.48, RED, .008); }
      if (mx === -3) beam(q, 'fairing', [s * (S.W - .05), .52, a + .06, s * S.W, 1.0, b - .1], COAT, {});
    },
    wallTrim: (q, d) => { const { S, s, a, b, mx } = d, P = (z, y, o) => S.wall(s, z, y).add(V(s * o, 0, 0)); if (mx !== -2) return; q.skin('window-rim', [[P(a + .2, 2.10, .008), P(b - .2, 2.10, .008), P(b - .2, 2.62, .008), P(a + .2, 2.62, .008)]], V(s, .1, 0), CHROME, { back: null }); q.skin('window', [[P(a + .25, 2.15, .013), P(b - .25, 2.15, .013), P(b - .25, 2.57, .013), P(a + .25, 2.57, .013)]], V(s, .1, 0), q.broken ? TRIM : flat(0x33424a), { back: null }); },
    fittings: doorBits,
    roofTrim: (q, { S, brow, c }) => { if (!brow) return; if (c.my === 1 && !q.broken) for (const x of [-.8, -.4, 0, .4, .8]) knob(q, 'clearance', S.roof(x / S.TOP, -.82).add(V(0, .035, 0)), [.055, .035, .07], .014, AMBER); if (c.my === 1) { const at = (u, dy, dz) => S.screen(true, u, 1).add(V(0, dy, dz)); q.sheet('visor', [[.0, .02], [-.10, -.26]].map(([dy, dz]) => [-.94, -.5, 0, .5, .94].map((u) => at(u, dy, dz))), V(0, 1, -.4), COAT, { thick: .02 }); } },
  }],
});

const trailer = road('trailer', 'Truck trailer', FILE, {
  floor: 1.16, axles: { [-1]: .74, [-2]: 1.96 }, wheel: { kind: 'truck', r: .50, w: .17, deep: .5 }, wheelAt: { [-1]: { track: 1.42 }, [-2]: { track: 1.42 } }, paints: { '*': 0xdcdcd6 },
  sections: [{
    ...box(-5.94, 3.94, [5, -4]), ...boxTail, ARCH: null, W: 1.68, TOP: 1.66, SILL: 1.08, belt: 2.20, rail: 3.84, tailSill: 1.12, floorIn: .76,
    trim: (q, d) => { const { S, s, a, b } = d; railed(q, d); stripe(q, S, s, a, b, 1.34, 1.42, flat(0xb3231c), .008); if (!q.broken) for (let z = Math.ceil(a / .5) * .5; z < b - .1; z += .5) onSide(q, S, s, 'reflector', [[z, 1.10], [z + .24, 1.10], [z + .24, 1.15], [z, 1.15]], .03, Math.round(z * 2) % 2 ? RED : WHITE); },
    // Corrugated plank walls, and one big arrow running to the front.
    wallTrim: (q, d) => { const { S, s, a, b } = d; banner(q, d, [-5.5, 3.5], [2.42, 3.44], (ctx, x, y, w, h) => { ctx.clearRect(x, y, w, h); lettering('INTERSTATE FREIGHT', '#b3231c', { k: .82, italic: true })(ctx, x, y, w, h); }, 40); for (let i = 1; i < 3; i++) { const z = lerp(a, b, i / 3); beam(q, 'rib', [s * (S.W - .005), 1.2, z - .012, s * (S.W + .012), 3.74, z + .012], COAT, {}); } },
    endTrim: (q, { S, end, c }) => { if (end < 0 && c.my === -1) { q.box('glad-hand', [S.cx - .3, 1.36, S.FRONT - .05, S.cx + .3, 1.56, S.FRONT], .01, RAIL, METAL); for (const [x, p] of [[-.16, RED], [.16, flat(0x2456b8)]]) drum(q, 'coupling', 'z', V(x, 1.46, S.FRONT - .07), .05, .08, 8, p); } },
    roofTrim: (q, d) => { const { S, c, stern, brow } = d; if (!q.broken) for (const [on, z, p] of [[brow, S.FRONT, AMBER], [stern, S.REAR, RED]]) if (on) for (const x of c.my === -1 ? [-.22, 0, .22] : Math.abs(c.my + 1) === 2 ? [(c.my + 1) * .74] : []) q.box('marker', [S.cx + x - .05, S.rail(z) - .055, z - .025, S.cx + x + .05, S.rail(z) - .02, z + .025], .008, p); },
    tailBumper: (f) => f.bar('sill', [-1.66, 1.66], [1.0, 1.12], .02, RAIL, { ease: .01, metal: true }).bar('under-bar', [-1.2, 1.2], [.52, .62], .0, RED, { ease: .01, depth: .1 }).pair('under-post', [.7, .78], [.56, 1.06], -.01, RAIL, { ease: .008, metal: true, depth: .08 }).plate(.70, .012),
    // Below: rails, landing legs, the sliding bogie, flaps, side guards.
    frameTrim: (q, { S, c, mx, a, b }) => {
      if (c.my === -1) for (const s of [-1, 1]) beam(q, 'chassis', [s * .5 - .05, .82, a, s * .5 + .05, 1.08, b], RAIL);
      if (c.my === -1 && mx === 4) { drum(q, 'king-pin', 'y', V(0, .98, a + .5), .05, .22, 8, STEEL, METAL); beam(q, 'plate', [-.6, 1.02, a, .6, 1.07, b], STEEL); }
      if (!c.outer && c.my !== -1 && mx === 2) { const s = c.my < -1 ? -1 : 1, x = s * .86, z = (a + b) / 2; beam(q, 'leg', [x - .07, .42, z - .07, x + .07, 1.1, z + .07], RAIL); beam(q, 'leg-inner', [x - .05, .08, z - .05, x + .05, .5, z + .05], STEEL); beam(q, 'leg-foot', [x - .16, .02, z - .16, x + .16, .08, z + .16], STEEL); rod(q, 'leg-brace', V(x, .5, z), V(x * .6, 1.0, z + .5), .05, RAIL); if (s > 0) rod(q, 'leg-shaft', V(-.86, .8, z), V(.86, .8, z), .04, STEEL); }
      if (!c.outer && c.my !== -1 && (mx === -1 || mx === -2)) { const s = c.my < -1 ? -1 : 1, z = mx === -1 ? .74 : 1.96; beam(q, 'axle', [s * .1, .44, z - .06, s * 1.2, .56, z + .06], RAIL); beam(q, 'spring', [s * .62 - .05, .62, z - .45, s * .62 + .05, .70, z + .45], STEEL); }
      if (c.outer && mx === -2) flaps(q, c.s * 1.36, b - .38, .86);
      if (c.outer && mx <= 1 && mx >= 0) { beam(q, 'side-guard', [c.s * 1.56, .56, a, c.s * 1.60, .64, b], STEEL); beam(q, 'side-guard', [c.s * 1.56, .82, a, c.s * 1.60, .90, b], STEEL); beam(q, 'guard-post', [c.s * 1.52, .54, b - .5, c.s * 1.58, 1.1, b - .44], RAIL); }
    },
  }],
});

// --- the tow truck ---------------------------------------------------------------------------------------------------

const HAZARD = (ctx, x, y, w, h) => { ctx.fillStyle = '#e0a51e'; ctx.fillRect(x, y, w, h); ctx.fillStyle = '#17181a'; for (let i = -h; i < w + h; i += h * 1.2) { ctx.beginPath(); ctx.moveTo(x + i, y + h); ctx.lineTo(x + i + h * .6, y + h); ctx.lineTo(x + i + h * 1.4, y); ctx.lineTo(x + i + h * .8, y); ctx.fill(); } };
const tow = road('tow', 'Tow truck', FILE, {
  floor: .90, axles: { 1: -1.80, [-4]: 3.40 }, wheel: { kind: 'truck', r: .48, w: .17 }, lamp: squareLamp, dash: { drop: .38 }, paints: { '*': 0xe0a51e }, mirror: truckMirror({ z: -.05, chrome: true }), tank: sideTank(.60, .21, .76),
  beacon: (q, { S, s, x, paint }) => { const xx = Math.abs(x) < .1 ? 0 : s * .72, v = S.roof(xx / S.TOP, .52); knob(q, 'bar-foot', v.clone().add(V(0, .04, 0)), [.33, .04, .1], .012, TRIM); if (!q.broken) knob(q, 'bar-light', v.add(V(0, .125, 0)), [.32, .06, .11], .04, Math.abs(x) < .1 ? AMBER : paint); },
  sections: [dayCab(.96, {
    ...chromeFace, SILL: .56, belt: [[-2.92, 1.30], [-2.5, 1.38], [-1.80, 1.46], [.96, 1.48]], rail: [[-1.14, 2.30], [-.6, 2.38], [.96, 2.38]],
    trim: (q, d) => { cabStep(q, d); const { S, s, a, b, mx } = d; stripe(q, S, s, a, b, 1.02, 1.12, BLACK, .008); if (mx === 0 || mx === -1) banner(q, d, [-1.0, .84], [1.15, 1.40], lettering('24H TOWING', '#17181a', { k: .95 })); }, fittings: doorBits,
  }), {
    kind: 'bed', rows: [-2, -4], W: 1.60, y0: .92, h: .4, z0: 1.04, z1: 4.40, style: 'steel', top: 1.5, cuts: { [-3]: 2.1, [-4]: 2.86 }, floorPaint: STEEL,
    frameTrim: (q, { S, c, a, b, first, last, mx }) => {
      // Lockers along both sides with the wheel arch between, a hazard stripe across the tail.
      if (c.outer) { const s = c.s, x = [s * 1.14, s * 1.60].sort((m, n) => m - n); if (mx !== -4) { q.box('locker', [S.cx + x[0], .56, a + .01, S.cx + x[1], 1.34, b - .01], .02, COAT, { tint: true }); q.box('locker-lid', [S.cx + (s > 0 ? 1.60 : -1.62), .64, a + .08, S.cx + (s > 0 ? 1.62 : -1.60), 1.26, b - .08], .006, COAT, { tint: true }); q.box('latch', [S.cx + s * 1.625 - .012, 1.12, (a + b) / 2 - .06, S.cx + s * 1.625 + .012, 1.16, (a + b) / 2 + .06], .004, CHROME, METAL); } else { pontoon(q, s, { z: 3.40, y: .50, r: .56, h: .08, x0: 1.02, x1: 1.62, a0: 0, a1: 180, drop: .10 }); rod(q, 'work-post', V(s * 1.5, 1.0, b - .12), V(s * 1.5, 1.9, b - .12), .05, CHROME); if (!q.broken) knob(q, 'work-lamp', V(s * 1.5, 1.95, b - .08), [.09, .07, .05], .02, AMBER); } }
      if (last) { const w = c.outer ? [c.s * 1.0, c.s * 1.60].sort((m, n) => m - n) : [(c.my - 1) * .66 - .34, (c.my - 1) * .66 + .34]; q.bar('hazard', w, [.72, .88], [b - .02, b + .02], q.broken ? COAT : HAZARD, { ease: .004 }); if (c.outer && !q.broken) q.bar('tail-light', [c.s * 1.34 - .12, c.s * 1.34 + .12], [.74, .86], [b, b + .04], RED, { ease: .01 }); }
      if (first && c.my === 1) { for (const e of [-1, 1]) drum(q, 'winch', 'x', V(e * .3, 1.12, a + .28), .15, .42, 12, RAIL, METAL); for (const x of [-.54, 0, .54]) q.box('winch-cheek', [S.cx + x - .03, .92, a + .08, S.cx + x + .03, 1.34, a + .48], .01, COAT, { tint: true }); }
    },
  }],
  // The boom over the deck, raised to the rear, with sheaves and hooks; the underlift folded at the tail.
  extra: (r) => {
    const S = r.sections[1].S, P = (t, x) => V(x, lerp(1.24, 2.30, t), lerp(1.70, 4.10, t));
    for (const [mx, t0, t1] of [[-2, 0, .5], [-3, .5, 1]]) r.slot(S, 'boom', mx, 1)('boom', LOW, (q) => {
      for (const x of [-.26, .26]) rod(q, 'boom', P(t0, x), P(t1, x), .15, COAT, {}); rod(q, 'boom-cross', P((t0 + t1) / 2, -.26), P((t0 + t1) / 2, .26), .08, COAT, {});
      if (mx === -2) { for (const x of [-.26, .26]) knob(q, 'boom-foot', V(x, 1.10, 1.74), [.08, .20, .12], .02, RAIL, METAL); for (const x of [-.26, .26]) rod(q, 'cable', V(x, 1.26, 1.4), P(1, x).add(V(0, .12, 0)), .015, STEEL); }
      if (mx === -3) { for (const x of [-.26, .26]) { rod(q, 'strut', V(x, .94, 2.5), P(.72, x), .10, STEEL); drum(q, 'sheave', 'x', P(1, x).add(V(0, .02, .04)), .13, .06, 12, RAIL, METAL); rod(q, 'cable', P(1, x).add(V(0, 0, .16)), V(x, 1.56, 4.26), .016, STEEL); drum(q, 'hook-block', 'x', V(x, 1.52, 4.26), .07, .07, 9, RED); drum(q, 'hook', 'x', V(x, 1.40, 4.26), .06, .03, 8, STEEL, METAL); } }
    });
    r.slot(S, 'underlift', -4, 1)('underlift', ['crane_medium_internal'], (q) => { beam(q, 'stinger', [-.10, .40, 3.6, .10, .56, 4.86], RAIL); beam(q, 'stinger-cross', [-.72, .36, 4.80, .72, .50, 4.94], COAT, {}); for (const s of [-1, 1]) { beam(q, 'cradle', [s * .62 - .16, .34, 4.94, s * .62 + .16, .40, 5.24], RAIL); beam(q, 'cradle-stop', [s * .62 - .16, .34, 5.20, s * .62 + .16, .56, 5.26], RAIL); } beam(q, 'upright', [-.12, .44, 4.32, .12, 1.10, 4.48], COAT, {}); rod(q, 'ram', V(0, 1.0, 3.9), V(0, .52, 4.7), .09, STEEL); });
  },
});

// --- the sausage car ----------------------------------------------------------------------------------------------------

const SAUSAGE = flat(0xb5502c), MUSTARD = flat(0xe8b62a), SEED = flat(0xf0dcae), BUN = 0xd9a45a;
const wiener = road('wiener', 'Wienermobile', FILE, {
  floor: .56, skip: ['chimes', 'horn_car', 'beeper'], axles: { 0: -.86, [-5]: 4.42 }, wheel: { kind: 'classic', r: .44, w: .15 }, paints: { '*': BUN }, dash: { drop: .3, z: -1.14, console: false, tilt: -.6 }, spots: { '0,0': [-.95, -.5], '0,2': [.95, -.5], '-5,0': [-.8, 4.46], '-5,2': [.8, 4.46] }, mirror: truckMirror({ y: .22, h: .12, reach: .2, z: .1, chrome: true }),
  lamp: (f, s) => { f.round(s * 1.05, .92, .13, .05); f.disc('indicator', s * 1.30, .92, .055, -.02, .03, amber(f)); },
  sections: [{
    W: 1.62, FRONT: -1.98, REAR: 6.92, COWL: -1.52, WIND: -.96, BACK: 6.2, DECK: 6.76, TOP: 1.22, SILL: .34, ARCH: .55, edge: .93, rear: 'wall', tailU: .74, tailSill: .62, hoodU: .70, glassU: .58, bulge: .06, sec: [[.84, 0], [.95, .16], [1, .46], [.985, .78], [.93, 1]], ring: TRIM, partitions: true,
    belt: [[-1.98, 1.02], [-1.7, 1.16], [-1.2, 1.24], [5.8, 1.26], [6.92, 1.12]], rail: [[-.96, 1.98], [-.4, 2.08], [5.4, 2.08], [6.2, 1.96]], wide: [[-1.98, .84], [-1.4, .95], [-.6, 1], [5.6, 1], [6.92, .84]], topWide: [[-.96, .94], [0, 1], [5.4, 1], [6.2, .92]], crownRoof: .14, crownDeck: .10,
    nose: { from: -.9, bow: .46, taper: .10, lean: [[.34, .22], [.8, 0], [1.1, .10]] }, tail: { from: 5.4, bow: .50, taper: .12, lean: [[.34, -.22], [.8, 0], [1.2, -.16]] }, cuts: { 0: -1.44, [-1]: -.22, [-2]: .92, [-3]: 2.0, [-4]: 2.96, [-5]: 3.80, [-6]: 5.04 }, lip: { w: .03, proud: .008, paint: CHROME },
    prow: (f) => { f.bar('grille', [-.62, .62], [.66, .80], .02, CHROME, { ease: .03, metal: true }).bar('grille-in', [-.56, .56], [.69, .77], .03, BLACK, { ease: .012 }); },
    bumper: (f) => f.wrap('bumper', [.36, .54], .08, CHROME, { ease: .04, metal: true, len: .4 }).plate(.40, .092), tailBumper: (f) => f.wrap('bumper', [.36, .54], .08, CHROME, { ease: .04, metal: true, len: .4 }).plate(.40, .092),
    stern: (f) => { f.discs('tail-light', 1.12, .86, .11, -.02, .03, red(f)); f.discs('indicator', .86, .86, .07, -.02, .03, amber(f)); },
    // Sesame on the bun, a ribbon of colour along it.
    trim: (q, d) => { const { S, s, a, b, mx } = d; stripe(q, S, s, a, b, .84, .92, flat(0xb3231c), .010); stripe(q, S, s, a, b, .78, .82, MUSTARD, .010); if (mx <= -1 && mx >= -4) banner(q, d, [.0, 3.7], [.95, 1.20], lettering('HOT DOG!', '#b3231c', { k: .98, italic: true })); if (mx === -2 && s > 0) beam(q, 'step', [s * (S.W - .08), .28, a + .1, s * (S.W + .08), .33, b - .1], CHROME); },
    wallTrim: (q, { S, s, a, b, mx }) => { if (q.broken) return; const at = []; for (let i = 0; i < 6; i++) { const z = lerp(a + .12, b - .12, ((i * 7 + mx * -3) % 11) / 10), t = .2 + ((i * 5) % 7) / 10; if (z < S.BACK - .05) at.push(S.house(s, z, t)); } rivets(q, at, V(s, .1, 0), 0, { name: 'sesame', r: .024, h: .02, long: 1.9, paint: SEED }); },
    fittings: doorBits,
    // The sausage lies along the roof, one slice per mount, and runs out over both ends.
    roofTrim: (q, d) => {
      const { S, c, brow, stern, z0, z1 } = d;
      if (c.my !== 1) return;
      const r = .80, y0 = 2.28, A = brow ? -2.62 : z0, B = stern ? 7.50 : z1, mid = 2.44, half = 5.06, n = Math.max(2, Math.round((B - A) / .36)), m = 14;
      const R = (z) => { const t = Math.abs(z - mid) / half; return r * (t < .82 ? 1 : Math.sqrt(Math.max(0, 1 - ((t - .82) / .18) ** 2))); }, Y = (z) => y0 + .34 * ((z - mid) / half) ** 4 + .02 * Math.sin(z * 3), ring = (z) => Array.from({ length: m + 1 }, (_, i) => { const a = (i / m) * Math.PI * 2, k = Math.max(.02, R(z)); return V(Math.sin(a) * k, Y(z) + r * .4 + Math.cos(a) * k, z); });
      const zs = Array.from({ length: n + 1 }, (_, i) => lerp(A, B, i / n)); if (brow) zs.splice(1, 0, lerp(zs[0], zs[1], .2), lerp(zs[0], zs[1], .55)); if (stern) zs.splice(zs.length - 1, 0, lerp(zs[zs.length - 2], zs[zs.length - 1], .45), lerp(zs[zs.length - 2], zs[zs.length - 1], .8));
      const rings = zs.map(ring), paint = q.broken ? COAT : SAUSAGE, keep = q.warp; q.warp = (v) => { v.x += S.cx; return v; };
      for (let j = 0; j < m; j++) { const a = ((j + .5) / m) * Math.PI * 2; q.sheet('sausage', rings.map((g) => [g[j], g[j + 1]]), V(Math.sin(a), Math.cos(a), 0), paint, { back: null }); }
      if (!q.broken) { const at = (z) => { const a = Math.sin(z * 3.6) * .52, k = R(z) + .035; return V(Math.sin(a) * k, Y(z) + r * .4 + Math.cos(a) * k, z); }, from = Math.max(A, -2.2), to = Math.min(B, 7.1), w = Math.max(3, Math.round((to - from) / .16)); for (let i = 0; i < w; i++) rod(q, 'mustard', at(lerp(from, to, i / w)), at(lerp(from, to, (i + 1.1) / w)), .11, MUSTARD, {}); }
      q.warp = keep; 
    },
  }],
});

// --- the solar racer ---------------------------------------------------------------------------------------------------

const solar = road('solar', 'Solar car', FILE, {
  columns: [-1, 1], floor: .34, axles: { 0: -.52, [-5]: 4.5 }, wheel: { kind: 'aero', r: .32, w: .085 }, paints: { '*': 0xe9ebec }, wheelAt: { 0: { track: .80 } }, dash: { drop: .2, z: -.98, reach: .22, half: .5, console: false, yoke: (q) => { q.box('yoke', [-.17, -.05, -.02, .17, .02, .02], .012, TRIM); for (const s of [-1, 1]) q.box('grip', [s * .17 - .025, -.09, -.025, s * .17 + .025, .09, .025], .012, BLACK); q.box('screen', [-.09, -.03, .02, .09, .05, .03], .004, flat(0x3f8fb0)); } }, spots: { '0,0': [0, -.42], '-1,0': [0, .5] },
  tops: Object.fromEntries([[-1, -2], [-1, 2], [-2, -2], [-2, 2], [-3, -2], [-3, 2]].map(([x, y]) => [`${x},${y}`, .70]).concat([-3, -4, -5].flatMap((x) => [-1, 0, 1].map((y) => [`${x},${y}`, .86 - (-x - 3) * .04])))),
  lamp: null, spotlight: { '-1,0': (q, S) => { for (const s of [-1, 1]) if (!q.broken) knob(q, 'headlight', S.wall(s, -1.55, .56).add(V(s * .012, 0, 0)), [.02, .03, .14], .01, LAMP); } },
  extra: (r) => { // The wing of cells: a thin deck on every bare mount, a fairing on its rear wheel.
    const S = r.sections[0].S; for (const key of r.cells.keys()) {
      const [mx, my] = key.split(',').map(Number); if (mx > -3 && Math.abs(my) < 2) continue;
      const side = Math.abs(my) === 2, y = side ? .68 : .84 - (-mx - 3) * .04, x0 = my - 1 + (my === -2 ? .10 : 0), x1 = my - (my === 2 ? .10 : 0), z0 = -(mx + 1) + (side && mx === -1 ? .16 : 0), z1 = -mx - (mx === -5 || (side && mx === -3) ? .06 : 0);
      r.slot(S, 'floor', mx, my)('frame', FRAMES, (q) => {
        q.box('deck', [x0, y - .09, z0, x1, y, z1], .02, COAT, { tint: true }); if (mx === -5) q.box('tail-edge', [x0, y - .07, z1 - .01, x1, y - .03, z1 + .05], .01, TRIM);
        if (side) rod(q, 'spar', V(my < 0 ? -.8 : .8, .52, (z0 + z1) / 2), V((x0 + x1) / 2 - r.cx, y - .06, (z0 + z1) / 2), .05, TRIM, {});
        if (mx === -5 && my === 0) { q.box('fairing', [-.66, .34, z0 + .1, -.60, y - .06, z1 - .1], .02, COAT, { tint: true }); q.box('fairing', [-.40, .34, z0 + .1, -.34, y - .06, z1 - .1], .02, COAT, { tint: true }); if (!q.broken) q.box('tail-light', [-.80, y - .075, z1 + .04, -.20, y - .035, z1 + .065], .006, RED); }
        if (!side && mx > -5 && my === 0) q.box('spine', [-.72, .44, z0, -.28, y - .06, z1], .03, COAT, { tint: true })
      }, ANY);
    }
  },
  sections: [{
    rows: [1, -2], W: .98, FRONT: -2.30, REAR: 2.02, COWL: -1.30, WIND: -.52, BACK: .96, DECK: 1.86, TOP: .50, SILL: .24, ARCH: null, rear: 'boot', hoodU: .66, glassU: .56, edge: .90, sec: [[.74, 0], [.95, .3], [1, .62], [.90, 1]], belt: [[-2.30, .50], [-1.6, .70], [-.6, .82], [1.0, .88], [2.02, .84]], rail: [[-.52, 1.22], [0, 1.34], [.96, 1.26]], crownRoof: .12, crownDeck: .06, wipers: false, ring: COAT, post: .035, curvy: true,
    wide: [[-2.30, .52], [-1.7, .82], [-1.0, 1], [1.2, 1], [2.02, .94]], nose: { from: -1.4, bow: .40, taper: .10, lean: [[.24, .36], [.5, 0]] }, cuts: { 0: -1.02, [-1]: .02, [-2]: 1.0 }, lip: null, posts: false,
    trim: (q, d) => { stripe(q, d.S, d.s, d.a, d.b, (z) => d.S.belt(z) - .15, (z) => d.S.belt(z) - .11, flat(0xe07a2a), .006); if (d.mx === 0) { const s = d.s, S = d.S; q.box('spat', [s * .80 - .13 + S.cx, .52, -.98, s * .80 + .13 + S.cx, .70, -.06], .05, COAT, { tint: true }); if (!q.broken) banner(q, d, [-1.0, 0], [.40, .66], lettering('88', '#e07a2a', { k: .95 })); } },
    prow: (f) => f.pair('lamp', [.18, .34], [.36, .41], .012, clear(f), { ease: .008 }), fittings: () => {},
  }],
});

// --- a bare chassis, a field gun -------------------------------------------------------------------------------------------

const chassis = road('chassis', 'Car chassis', FILE, {
  axles: { [-2]: 1.62 }, wheel: { kind: 'steel', r: .37, w: .12 }, floor: .36, wheelAt: { [-2]: { track: 1.04 } }, paints: { '*': 0x6d6a64 },
  tank: (q) => { knob(q, 'tank', V(-.62, .40, .92), [.26, .10, .34], .03, STEEL, METAL); },
  sections: [{ kind: 'bed', bare: true, rows: [2, -3], W: 1.2, y0: .36, z0: -2.9, z1: 2.9 }],
  extra: (r) => {
    const S = r.sections[0].S, bar = (q, a, b, w = .09) => rod(q, 'tube', a, b, w, RAIL), RUST = flat(0x7a4a2c);
    for (const [key] of r.cells) {
      const [mx, my] = key.split(',').map(Number), m = my - .5 - r.cx, s = Math.sign(m), outer = Math.abs(m) > 1, a = -(mx + 1), b = -mx, zc = (a + b) / 2, k = (z) => (z < -1.4 || z > 1.1 ? .50 : .62), y = (z) => (z > 1.2 && z < 2.1 ? .52 : z < -1.3 ? .42 : .34);
      r.slot(S, 'floor', mx, my)('frame', FRAMES, (q) => {
        if (!outer) { // The two long rails, swept up over the axles, with cross members.
          const zs = [a, zc, b].map((z) => Math.max(-2.8, Math.min(2.8, z))); for (let i = 1; i < 3; i++) if (zs[i] - zs[i - 1] > .02) bar(q, V(s * k(zs[i - 1]), y(zs[i - 1]), zs[i - 1]), V(s * k(zs[i]), y(zs[i]), zs[i]), .13);
          bar(q, V(0, y(zc), zc), V(s * k(zc), y(zc), zc), .08); for (const z of zs) knob(q, 'rivet', V(s * k(z), y(z) + .06, z), [.02, .012, .02], .005, STEEL, METAL);
          if (mx === 2) { bar(q, V(0, .46, -2.74), V(s * .56, .46, -2.74), .12); rod(q, 'engine-mount', V(s * .48, .42, -2.3), V(s * .24, .60, -2.3), .06, RUST); }
          if (mx === 1) { bar(q, V(s * .06, .50, -1.9), V(s * .54, .50, -1.9), .06); if (s < 0) { rod(q, 'steering-column', V(-.44, .52, -1.6), V(-.44, .98, -.78), .04, STEEL); drum(q, 'steering-box', 'y', V(-.44, .5, -1.62), .06, .1, 8, RAIL, METAL); } }
          if (mx <= -1 && s > 0) rod(q, 'exhaust', V(.24, .30, a), V(.24, mx === -2 ? .36 : .30, b), .06, RUST);
          if (mx === -2) { rod(q, 'axle', V(0, .37, 1.62), V(s * .92, .37, 1.62), .09, RAIL); if (s < 0) { drum(q, 'differential', 'x', V(0, .37, 1.62), .15, .2, 12, STEEL, METAL); } }
          if (mx <= 1 && mx > -2 && s < 0) rod(q, 'prop-shaft', V(0, .40, a), V(0, .38, mx === -1 ? 1.6 : b), .07, STEEL);
        } else {
          rod(q, 'outrigger', V(s * k(zc), y(zc), zc), V(s * 1.10, .34, zc), .06, RAIL); bar(q, V(s * 1.10, .34, Math.max(a, -2.7)), V(s * 1.10, .34, Math.min(b, 2.7)), .07);
          if (mx === 1) { rod(q, 'arm', V(s * .5, .36, -1.9), V(s * 1.0, .36, -1.74), .06, RUST); rod(q, 'arm', V(s * .5, .36, -1.5), V(s * 1.0, .36, -1.74), .06, RUST); drum(q, 'hub', 'x', V(s * 1.04, .37, -1.74), .13, .08, 12, STEEL, METAL); drum(q, 'brake-disc', 'x', V(s * 1.0, .37, -1.74), .19, .025, 14, RAIL, METAL); drum(q, 'coil', 'y', V(s * .84, .56, -1.74), .07, .3, 8, STEEL, METAL); }
          if (mx === -2) { for (const z of [1.62]) { drum(q, 'coil', 'y', V(s * .74, .58, z), .07, .26, 8, STEEL, METAL); knob(q, 'leaf-spring', V(s * .74, .45, z), [.04, .02, .42], .01, RUST); } }
        }
      }, ANY);
    }
  },
});

const cannon = road('cannon', 'Field gun', FILE, {
  floor: .27, tops: { '0,0': .86 }, axles: { 0: -.5 }, wheel: { kind: 'wooden', r: .72, w: .06, parts: ['wheel_wood*'] }, wheelAt: { 0: { track: 1.02 } }, dash: null, paints: { '*': 0x7a5a37 },
  sections: [{ kind: 'bed', bare: true, rows: [0, 0], W: 1.2, y0: .6, z0: -1, z1: 0 }],
  // The carriage: an axle tree under each wheel's mount, the trail with its cheeks in the middle.
  extra: (r) => { const S = r.sections[0].S; for (const my of r.mys) { const s = Math.sign(my), z = -.5; r.slot(S, 'floor', 0, my)('frame', FRAMES, (q) => {
    if (my) { beam(q, 'axle-tree', [s * .42, .63, z - .09, s * .92, .80, z + .09], WOOD, {}); rod(q, 'axle', V(s * .85, .72, z), V(s * 1.12, .72, z), .08, RAIL); beam(q, 'axle-band', [s * .62 - .03, .62, z - .10, s * .62 + .03, .81, z + .10], RAIL); return; }
    beam(q, 'axle-tree', [-.44, .63, z - .09, .44, .80, z + .09], WOOD, {});
    for (const e of [-1, 1]) { const out = [[-.86, .70], [-.86, .84], [-.10, .84], [.30, .66], [.30, .52]], P = (o) => out.map(([zz, y]) => V(e * (.17 + o), y, zz)); q.skin('cheek', [P(.05)], V(e, 0, 0), WOOD, { thick: .08 }); knob(q, 'cheek-bolt', V(e * .23, .76, -.5), [.012, .03, .03], .006, RAIL, METAL); }
    rod(q, 'trail', V(0, .66, -.1), V(0, .17, 1.24), .20, WOOD, {}); knob(q, 'trail-shoe', V(0, .11, 1.30), [.12, .06, .14], .02, RAIL, METAL); drum(q, 'lunette', 'x', V(0, .16, 1.48), .08, .04, 10, RAIL, METAL); for (const e of [-1, 1]) rod(q, 'handspike', V(e * .11, .34, .8), V(e * .30, .38, .88), .03, RAIL);
    rod(q, 'screw', V(0, .62, -.18), V(0, .92, -.18), .05, STEEL);
  }, ANY); }
    // The barrel lies in the cheeks: its own look, for the library's gun stands on a turntable.
    const gun = r.slot(S, 'turret', 0, 0); gun('mount', ['turret_mount*'], (q) => { for (const e of [-1, 1]) drum(q, 'trunnion-cap', 'x', V(e * .21, .94, -.56), .07, .09, 10, RAIL, METAL); }, ANY);
    gun('barrel', ['turret_cannon_3in*', 'plugged_3in_ordnance_rifle'], (q) => { const y = (z) => .96 - (z + .56) * .06, at = (z, r0, r1, len, name = 'barrel') => drum(q, name, 'z', V(0, y(z), z), r0, len, 14, BLACK, METAL, r1); drum(q, 'trunnion', 'x', V(0, .96, -.56), .045, .46, 10, BLACK, METAL); at(-.36, .115, .13, .62); at(-1.16, .078, .112, 1.0); at(-1.69, .09, .09, .08, 'muzzle'); drum(q, 'bore', 'z', V(0, y(-1.735), -1.735), .042, .012, 10, TRIM); drum(q, 'breech', 'z', V(0, y(-.02), -.02), .13, .07, 14, BLACK, METAL, .08); drum(q, 'knob', 'z', V(0, y(.06), .06), .045, .10, 10, BLACK, METAL); rod(q, 'sight', V(0, 1.04, -.1), V(0, 1.16, -.08), .02, GOLD); }); },
});

export const TRUCKS = [fireengine, firetruck, flatbed, military, tatra, semi, trailer, tow, wiener, solar, chassis, cannon];
