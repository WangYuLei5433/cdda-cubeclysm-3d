// Armoured cars and carriers: flat plate, square arches, small panes.
import { flat } from './props.js';
import { AMBER, BLACK, COAT, LAMP, METAL, PLATES, RAIL, STEEL, TRIM, V, beam, drum, knob, onDeck, onSide, road, rod, stripe } from './road-body.js';
import { amber, red } from './road-cars.js';
import { ANY, FRAMES, lerp } from './vehicle-core.js';

const FILE = 'road-armour.js';
/** A searchlight on the roof, `x` from the middle. */
export const searchlight = (x, z, r = .1) => (q, S) => { const v = S.roof(x / S.TOP, z); rod(q, 'light-foot', v, v.clone().add(V(0, .12, 0)), .04, RAIL); drum(q, 'light', 'z', v.clone().add(V(0, .12 + r * .8, 0)), r, .15, 12, RAIL, METAL); if (!q.broken) drum(q, 'light-lens', 'z', v.clone().add(V(0, .12 + r * .8, -.085)), r * .84, .02, 12, LAMP); };
/** The bumper on a row of its own ahead of the nose: a beam on the frame, and its armour. */
export const frontRow = (r, mx, { y = [.56, .80], z = .10, k = .96, draw = null } = {}) => {
  const S = r.sections[0].S, W = S.W * k, n = r.mys.length, zz = S.FRONT - z;
  r.mys.forEach((my, i) => {
    const a = lerp(-W, W, i / n), b = lerp(-W, W, (i + 1) / n), m = (a + b) / 2;
    r.slot(S, 'bumper', mx, my)('frame', FRAMES, (q) => {
      q.bar('bumper', [a, b], y, [zz - .07, zz + .05], RAIL, { ease: .02, metal: true });
      if (i % 2) beam(q, 'bumper-arm', [m - .05, y[0] + .04, zz, m + .05, y[1] - .04, S.FRONT + .2], RAIL);
      draw?.(q, { S, i, n, a, b, m, z: zz, y });
    }, ANY);
    r.slot(S, 'bumper-plate', mx, my)('plating', PLATES, (q) => {
      q.bar('plate', [a + .015, b - .015], [y[0] - .06, y[1] + .06], [zz - .115, zz - .06], COAT, { ease: .015 });
      for (const x of [a + .08, b - .08]) for (const h of [y[0], y[1]]) knob(q, 'bolt', V(x, h, zz - .118), [.016, .016, .01], .004, STEEL, METAL);
    });
  });
};
const camo = (q, S, s, list, paint) => { if (!q.broken) for (const pts of list) onSide(q, S, s, 'camo', pts, .006, paint); };

const humvee = road('humvee', 'Humvee', FILE, {
  floor: .60, spots: { '-2,0': [-.92, 1.5], '-2,2': [.92, 1.5] }, axles: { 2: -2.36, [-3]: 2.78 }, wheel: { kind: 'terrain', r: .52, w: .18, paint: flat(0x5c5a44) }, paints: { '*': 0x7d7452 }, dash: { drop: .32 },
  lamp: (f, s, S, x) => { f.disc('lamp-housing', x, .98, .15, -.03, .02, BLACK); f.round(x, .98, .11, .035, RAIL); f.disc('indicator', x + s * .26, .98, .055, -.02, .03, amber(f)); },
  spotlight: { '1,0': searchlight(-.62, -1.35) },
  extra: (r) => frontRow(r, 3, { y: [.56, .78], draw: (q, { S, i, a, b, z }) => {
    if (i === 2) { drum(q, 'winch', 'x', V(0, .87, z), .07, b - a - .1, 9, RAIL, METAL); for (const x of [a + .08, b - .08]) q.box('winch-cheek', [S.cx + x - .02, .78, z - .08, S.cx + x + .02, .97, z + .08], .01, RAIL, METAL); }
    if (i === 1 || i === 3) drum(q, 'shackle', 'x', V((a + b) / 2, .62, z - .14), .055, .05, 8, STEEL, METAL);
  } }),
  sections: [{
    rows: [2, -3], W: 1.52, FRONT: -2.92, REAR: 3.80, COWL: -1.78, WIND: -1.56, BACK: 2.18, DECK: 3.72, TOP: 1.20, SILL: .60, ARCH: .66, archPow: 3.2, edge: .985, rear: 'hatch', tailU: .86, tailSill: .86, hoodU: .66, ring: COAT, post: .1, sillIn: .12, headIn: .12, curvy: false, tailBlind: false, tailPost: .12, tailLow: .5, tailHigh: .3,
    sec: [[.94, 0], [1, .12], [1, .9], [.985, 1]], belt: [[-2.92, 1.14], [-1.78, 1.36], [2.18, 1.40], [3.80, 1.34]], rail: [[-1.56, 2.0], [2.18, 2.0]], crownRoof: .03, roofPow: 6, crownDeck: .03, deckPow: 4, bow: [0, 0], lip: { w: .09, proud: .03, paint: COAT },
    cuts: { 1: -1.80, 0: -1.14, [-1]: 0, [-2]: 1.06, [-3]: 2.06 }, engineBay: { z: -2.35 }, wiperRise: .06, splitScreen: true, hoodLines: [.46],
    prow: (f) => { f.bar('grille', [-.62, .62], [.80, 1.10], .012, BLACK, { ease: .01 }).teeth('slat', [-.66, .66], [.78, 1.12], 8, .035, COAT, .42).bar('grille-top', [-.66, .66], [1.09, 1.13], .035, COAT, { ease: .008 }).bar('grille-top', [-.66, .66], [.77, .81], .035, COAT, { ease: .008 }); },
    hoodTrim: (q, { S, c, a, b }) => { if (a > -2.9 && b < -2) return; if (c.my === 1) for (let i = 0; i < 5; i++) onDeck(q, S, 'vent', [[-.24, -2.62 + i * .1], [.24, -2.62 + i * .1], [.24, -2.57 + i * .1], [-.24, -2.57 + i * .1]], .016, BLACK); else { const s = Math.sign(c.my - 1); onDeck(q, S, 'latch', [[s * .56, -2.7], [s * .62, -2.7], [s * .62, -2.55], [s * .56, -2.55]], .04, RAIL); onDeck(q, S, 'lift-ring', [[s * .50, -2.05], [s * .56, -2.05], [s * .56, -1.95], [s * .50, -1.95]], .06, RAIL); } },
    stern: (f) => { f.pair('lamp', [1.22, 1.42], [1.02, 1.22], .03, RAIL, { ease: .015 }); f.pair('tail-light', [1.24, 1.32], [1.06, 1.18], .045, red(f)); f.pair('indicator', [1.33, 1.40], [1.06, 1.18], .045, amber(f)); },
    tailBumper: (f) => f.bar('bumper', [-1.42, 1.42], [.62, .80], .12, RAIL, { ease: .02, metal: true }).bar('hitch', [-.09, .09], [.54, .66], .24, RAIL, { ease: .015, metal: true }).pair('shackle', [.62, .72], [.58, .72], .18, STEEL, { ease: .02, metal: true }),
    trim: (q, d) => {
      const { S, s, a, b, mx } = d;
      camo(q, S, s, mx === 0 ? [[[a + .12, .8], [a + .6, .74], [a + .82, 1.0], [a + .4, 1.22], [a + .1, 1.06]]] : mx === -1 ? [[[a + .5, .7], [b - .1, .72], [b - .14, 1.12], [a + .66, 1.2]]] : mx === -2 ? [[[a + .1, 1.0], [a + .56, .92], [a + .62, 1.24], [a + .2, 1.3]]] : [], flat(0x55593c));
      if (mx === 0 || mx === -1) beam(q, 'step', [s * (S.W - .06), .50, a + .05, s * (S.W + .1), .55, b - .05], RAIL);
      if (mx === 1 && s > 0) { rod(q, 'snorkel', V(S.W - .12, 1.36, -1.95), V(S.W - .12, 2.12, -1.88), .11, BLACK, {}); knob(q, 'snorkel-head', V(S.W - .12, 2.14, -1.9), [.09, .07, .1], .025, BLACK); }
      if (mx === -3 && !q.broken) { drum(q, 'aerial-foot', 'y', S.deck(s * .9, 3.6).add(V(0, .04, 0)), .035, .09, 8, RAIL, METAL); if (s < 0) rod(q, 'aerial', S.deck(-.9, 3.6), S.deck(-.9, 3.6).add(V(0, 1.5, .2)), .018, BLACK); }
    },
    fittings: (q, { S, s, a, b, doorish, front }) => {
      if (!doorish) return;
      knob(q, 'handle', V(s * (S.W + .015), 1.22, b - .2), [.02, .025, .08], .008, BLACK); for (const y of [.86, 1.24]) knob(q, 'hinge', V(s * (S.W + .012), y, a + .05), [.02, .05, .05], .008, RAIL, METAL);
      onSide(q, S, s, 'plate', [[a + .16, .80], [b - .16, .80], [b - .16, 1.14], [a + .16, 1.14]], .02, COAT);
      if (front) { const x = S.W + .12; rod(q, 'mirror-arm', V(s * (S.W - .05), 1.42, a + .02), V(s * x, 1.6, a - .02), .03, RAIL); if (!q.broken) knob(q, 'mirror', V(s * (x + .02), 1.66, a - .02), [.08, .13, .03], .012, BLACK); }
    },
    // The gunner's ring and hatch plates.
    roofTrim: (q, { S, mx, c, z0, z1 }) => { if (mx === -1 && c.my === 1) { const v = S.roof(0, (z0 + z1) / 2); drum(q, 'ring', 'y', v.clone().add(V(0, .025, 0)), .46, .07, 16, RAIL, METAL); } if (mx === -2 && !q.broken) knob(q, 'stowage', S.roof(0, (z0 + z1) / 2).add(V(c.my - 1, .09, 0)).setX((c.my - 1) * .72), [.32, .09, .36], .03, flat([0x5a5c40, 0x6b6446, 0x55593c][(c.my + 3) % 3])); },
  }],
});

const armoredcar = road('armoredcar', 'Armored car', FILE, {
  floor: .60, spots: { '0,1': [0, -.62], '-2,0': [-.92, 1.5], '-2,2': [.92, 1.5] }, axles: { 2: -2.36, [-3]: 2.78 }, wheel: { kind: 'terrain', r: .52, w: .18 }, paints: { '*': 0x4b525a }, dash: { drop: .34 },
  lamp: (f, s, S, x) => { f.bar('housing', [x - .2, x + .2], [.92, 1.14], .02, BLACK, { ease: .015 }); f.round(x - s * .05, 1.03, .085, .035, STEEL); f.lens('indicator', s > 0 ? [x + .1, x + .18] : [x - .18, x - .1], [.95, 1.11], .035, AMBER); for (const y of [.97, 1.09]) f.bar('guard', [x - .2, x + .2], [y - .008, y + .008], .075, RAIL, { ease: .002, metal: true, depth: 0 }); },
  spotlight: { '1,0': searchlight(-.7, -1.3, .11) },
  extra: (r) => frontRow(r, 3, { y: [.52, .84], draw: (q, { a, b, m, z, i }) => { q.bar('push-top', [a, b], [1.08, 1.15], [z - .07, z + .02], RAIL, { ease: .015, metal: true }); if (i !== 2) rod(q, 'push-post', V(m, .82, z - .03), V(m, 1.1, z - .03), .07, RAIL); } }),
  sections: [{
    rows: [2, -3], W: 1.50, FRONT: -2.92, REAR: 3.86, COWL: -1.84, WIND: -1.50, BACK: 3.80, DECK: 3.85, TOP: 1.28, SILL: .56, ARCH: .66, archPow: 3, edge: .985, rear: 'wall', tailU: .82, tailSill: .78, hoodU: .68, ring: RAIL, post: .12, sillIn: .14, headIn: .14, curvy: false, tailPost: .12,
    sec: [[.93, 0], [1, .16], [1, .9], [.985, 1]], belt: [[-2.92, 1.20], [-1.84, 1.42], [3.86, 1.44]], rail: [[-1.50, 2.20], [3.80, 2.22]], crownRoof: .04, roofPow: 6, crownDeck: .04, deckPow: 4, bow: [.03, .02], lip: { w: .08, proud: .03, paint: RAIL }, nose: { from: -2.7, bow: .02, taper: .05 },
    cuts: { 1: -1.86, 0: -1.12, [-1]: 0, [-2]: 1.06, [-3]: 2.06 }, wiperRise: .06, splitScreen: true, hoodLines: [.4],
    prow: (f) => f.poly('grille', [[-.56, .86], [.56, .86], [.62, 1.14], [-.62, 1.14]], .014, BLACK).slats('slat', [-.58, .58], [.88, 1.12], 4, .04, COAT, .5),
    stern: (f) => { f.pair('lamp', [1.18, 1.40], [1.02, 1.30], .02, RAIL); f.pair('tail-light', [1.21, 1.37], [1.18, 1.28], .036, red(f)); f.pair('indicator', [1.21, 1.37], [1.05, 1.15], .036, amber(f)); f.bar('step', [-.4, .4], [.80, .83], .1, RAIL, { ease: .006, metal: true }); },
    tailBumper: (f) => f.bar('bumper', [-1.42, 1.42], [.56, .76], .14, RAIL, { ease: .02, metal: true }).plate(.62, .152).pair('shackle', [.62, .72], [.52, .66], .2, STEEL, { ease: .02, metal: true }),
    trim: (q, { S, s, a, b, mx }) => { stripe(q, S, s, a, b, S.SILL + .22, S.SILL + .26, BLACK, .008); if (mx === 0 || mx === -1) beam(q, 'step', [s * (S.W - .06), .46, a + .05, s * (S.W + .1), .51, b - .05], RAIL); },
    // Gun ports with their covers, below thick panes.
    wallTrim: (q, { S, s, a, b }) => { const z = (a + b) / 2, v = S.house(s, z, .5); drum(q, 'port', 'x', v.add(V(s * .012, 0, 0)), .075, .05, 10, RAIL, METAL); drum(q, 'port-lid', 'x', S.house(s, z, .5).add(V(s * .045, .0, 0)), .045, .02, 8, BLACK); },
    fittings: (q, { S, s, a, b, doorish, front }) => {
      if (!doorish) return;
      knob(q, 'handle', V(s * (S.W + .02), 1.28, b - .18), [.025, .03, .09], .008, STEEL, METAL); for (const y of [.86, 1.3]) knob(q, 'hinge', V(s * (S.W + .014), y, a + .06), [.022, .06, .06], .008, RAIL, METAL);
      drum(q, 'port', 'x', V(s * (S.W + .01), 1.14, (a + b) / 2), .07, .05, 10, RAIL, METAL);
      if (front) { const x = S.W + .12; rod(q, 'mirror-arm', V(s * (S.W - .05), 1.5, a + .02), V(s * x, 1.7, a - .02), .03, RAIL); if (!q.broken) knob(q, 'mirror', V(s * (x + .02), 1.76, a - .02), [.08, .15, .03], .012, BLACK); }
    },
    endTrim: (q, { S, end, u0, u1 }) => { if (end > 0) drum(q, 'port', 'z', V((u0 + u1) / 2 * S.EDGE, 1.8, S.REAR), .075, .06, 10, RAIL, METAL); },
    roofTrim: (q, { S, mx, c, z0, z1 }) => { if (mx === -1 && c.my === 1) { const v = S.roof(0, (z0 + z1) / 2); q.box('hatch', [S.cx - .36, v.y - .01, v.z - .36, S.cx + .36, v.y + .05, v.z + .36], .02, COAT, { tint: true }); knob(q, 'hatch-handle', v.add(V(.2, .07, 0)), [.02, .025, .1], .008, STEEL, METAL); } },
  }],
});

// --- carriers on eight wheels ---------------------------------------------------------------------------

const hull = {
  W: 1.62, FRONT: -5.92, REAR: 1.94, COWL: -4.78, WIND: -4.20, BACK: 1.88, DECK: 1.93, TOP: 1.24, SILL: .62, ARCH: .53, archPow: 3.4, edge: 1, rear: 'wall', tailU: .82, tailSill: .80, hoodU: .62, glassU: .60, ring: COAT, curvy: false, post: .2, sillIn: .16, headIn: .16, tailPost: .06,
  sec: [[.76, 0], [.98, .62], [1, .70], [1, 1]], belt: [[-5.92, 1.06], [-4.78, 1.52], [1.94, 1.52]], rail: [[-4.20, 2.14], [1.88, 2.14]], crownRoof: .02, roofPow: 8, crownDeck: .015, deckPow: 6, bow: [0, 0], roofStops: [-.8, 0, .8], hoodLines: [], lip: { w: .06, proud: .02, paint: RAIL }, wipers: false, cowlDeep: .04,
  nose: { from: -4.9, bow: .02, taper: .16, lean: [[.62, .52], [1.06, 0]] }, cuts: { 4: -4.80, 3: -4.20, 2: -3.10, 1: -2.06, 0: -.98, [-1]: .10, [-2]: 1.0 },
};
const eight = { axles: { 3: -3.62, 2: -2.50, 1: -1.36, 0: -.24 }, wheel: { kind: 'terrain', r: .52, w: .17 } };
const hullLamp = (f, s, S, x) => { const m = s * Math.max(.72, Math.abs(x)); f.disc('lamp-housing', m, .94, .13, -.05, .05, RAIL); f.round(m, .94, .1, .06, RAIL); };
/** Tools, rails, smoke launchers: what hangs on a carrier's side. */
const hullTrim = (q, { S, s, a, b, mx }) => {
  if (mx === 0 || mx === 2) { const y = 1.36, z = (a + b) / 2, x = S.W + .03; rod(q, 'tool', V(s * x, y, z - .42), V(s * x, y, z + .42), .035, flat(0x8a6a42), {}); knob(q, 'tool-head', V(s * x, y, z - .44), [.03, .07, .1], .01, STEEL, METAL); for (const d of [-.25, .25]) knob(q, 'clamp', V(s * (x - .01), y, z + d), [.03, .035, .02], .006, RAIL); }
  if (mx === -1) { knob(q, 'bin', V(s * (S.W + .07), 1.20, (a + b) / 2), [.09, .16, .36], .02, COAT); knob(q, 'bin-latch', V(s * (S.W + .165), 1.26, (a + b) / 2), [.01, .03, .03], .004, RAIL); }
};
const hullStern = { stern: (f) => { f.pair('lamp', [1.36, 1.56], [1.18, 1.40], .03, RAIL); f.pair('tail-light', [1.38, 1.46], [1.22, 1.36], .045, red(f)); f.pair('indicator', [1.47, 1.54], [1.22, 1.36], .045, amber(f)); }, tailBumper: (f) => f.pair('shackle', [.8, .92], [.64, .78], .1, STEEL, { ease: .02, metal: true }).bar('step', [-.45, .45], [.62, .66], .22, RAIL, { ease: .01, metal: true }) };
/** Square plates with a rim on the slanting upper side. */
const hatchRing = (q, S, u, z, r = .34) => { const v = S.roof(u, z); drum(q, 'hatch-ring', 'y', v.clone().add(V(0, .03, 0)), r, .06, 14, RAIL, METAL); drum(q, 'hatch', 'y', v.clone().add(V(0, .075, 0)), r * .88, .04, 14, COAT); knob(q, 'hatch-handle', v.add(V(r * .4, .11, 0)), [.02, .02, .08], .006, STEEL, METAL); };
/** Spare fuel in drums strapped across the tail. */
const drums = (r) => { const S = r.sections[0].S; for (const [my, s] of [[-2, -1], [2, 1]]) r.slot(S, 'tank', -3, my)('drum', ['external_tank', 'external_tank_small'], (q) => {
  const x = s * 1.02, y = 1.02, z = S.REAR + .32; drum(q, 'drum', 'x', V(x, y, z), .25, .86, 14, COAT);
  for (const d of [-.26, .26]) { drum(q, 'strap', 'x', V(x + d, y, z), .262, .05, 14, RAIL, METAL); rod(q, 'bracket', V(x + d, y - .26, S.REAR - .03), V(x + d, y - .26, z + .1), .05, RAIL); }
  drum(q, 'cap', 'y', V(x + s * .2, y + .26, z), .05, .05, 8, STEEL, METAL);
}); };
const apc = road('apc', 'Armored personnel carrier', FILE, {
  floor: .74, spots: { '3,-1': [-.78, -3.5], '1,-1': [-.92, -1.5] }, ...eight, paints: { '*': 0x5d6447 }, lamp: hullLamp, dash: { drop: .24, console: false }, skip: ['alternator_truck'], extra: drums,
  sections: [{
    ...hull, ...hullStern, rows: [5, -2],
    prow: (f) => { f.pair('tow-eye', [.38, .48], [.78, .92], .08, STEEL, { ease: .02, metal: true }); f.bar('splash', [-1.1, 1.1], [1.0, 1.04], .05, COAT, { ease: .008 }); f.pair('guard', [.6, .62], [.82, 1.08], .12, RAIL, { ease: .004, metal: true }); },
    hoodTrim: (q, { S, c }) => { if (c.my === 1) for (let i = 0; i < 6; i++) onDeck(q, S, 'louvre', [[.24, -5.5 + i * .1], [.54, -5.5 + i * .1], [.54, -5.45 + i * .1], [.24, -5.45 + i * .1]], .02, BLACK); if (c.my === 0) onDeck(q, S, 'plate', [[-.16, -5.6], [.16, -5.6], [.16, -5.0], [-.16, -5.0]], .02, COAT); },
    trim: (q, d) => { hullTrim(q, d); const { S, s, a, b, mx } = d; camo(q, S, s, { 4: [[[a + .1, 1.2], [b - .1, 1.12], [b - .06, 1.46], [a + .24, 1.42]]], 2: [[[a + .3, 1.16], [b - .1, 1.2], [b - .2, 1.48], [a + .1, 1.44]]], [-1]: [[[a + .1, .9], [a + .5, .96], [a + .4, 1.4], [a + .06, 1.36]]] }[mx] ?? [], flat(0x3f4a35)); },
    wallTrim: (q, { S, s, a, b, mx }) => { if (mx === 3) for (let i = 0; i < 4; i++) { const z = a + .3 + i * .15, v = S.house(s, z, .6); rod(q, 'smoke', v, v.clone().add(V(s * .16, .14, -.03)), .07, RAIL); } else if (mx < 3 && mx > -2) { const z = (a + b) / 2; q.skin('port', [[[-.13, .5], [.13, .5], [.13, .78], [-.13, .78]].map(([d, t]) => S.house(s, z + d, t).add(V(s * .012, .012, 0)))], V(s, .6, 0), q.broken ? TRIM : flat(0x26343a), { back: null }); } },
    roofTrim: (q, { S, mx, c, z0, z1 }) => { const z = (z0 + z1) / 2; if (mx === 3 && c.my === -1) hatchRing(q, S, -.62, z, .3); if ((mx === 1 || mx === -1) && c.my === 0) { knob(q, 'roof-hatch', S.roof(0, z).add(V(0, .03, 0)), [.42, .035, .4], .015, COAT); knob(q, 'hatch-bar', S.roof(0, z).add(V(0, .075, 0)), [.03, .015, .3], .006, RAIL); } if (mx === -1 && c.my === -1 && !q.broken) rod(q, 'aerial', S.roof(-.86, z + .3), S.roof(-.86, z + .3).add(V(0, 1.5, .3)), .02, BLACK); },
  }],
});
const aapc = road('aapc', 'Assault carrier', FILE, {
  floor: .74, spots: { '3,-1': [-.78, -3.5], '1,-1': [-.92, -1.5] }, ...eight, wheel: { ...eight.wheel, paint: flat(0x8f7f5a) }, paints: { '*': 0xa8946a }, lamp: hullLamp, dash: { drop: .24, console: false }, skip: ['alternator_truck'], extra: drums,
  sections: [{
    ...hull, ...hullStern, rows: [5, -2], sec: [[.86, 0], [1, .3], [1, 1]], TOP: 1.46, belt: [[-5.92, 1.16], [-4.78, 1.50], [1.94, 1.50]], rail: [[-4.20, 2.24], [1.88, 2.24]], COWL: -4.86, WIND: -4.24, lip: { w: .04, proud: .03, paint: COAT },
    nose: { from: -4.9, bow: .02, taper: .10, lean: [[.62, .40], [1.16, -.02]] },
    // The board that folds up before the bow when it swims.
    prow: (f) => { f.bar('wave-board', [-1.28, 1.28], [.98, 1.14], .07, COAT, { ease: .015 }); f.pair('tow-eye', [.38, .48], [.74, .88], .1, STEEL, { ease: .02, metal: true }); },
    hoodTrim: (q, { S, c }) => { if (c.my === 0) onDeck(q, S, 'board', [[-.58, -5.72], [.58, -5.72], [.58, -5.08], [-.58, -5.08]], .05, COAT); else for (let i = 0; i < 3; i++) { const u = Math.sign(c.my) * .30, z = -5.0 + i * .06; onDeck(q, S, 'rib', [[u - .1, z], [u + .1, z], [u + .1, z + .03], [u - .1, z + .03]], .02, RAIL); } },
    // Bricks of extra armour over the side, and a rail of rucksacks.
    trim: (q, d) => {
      const { S, s, a, b, mx } = d;
      if (mx <= 4 && mx >= -2) { const n = 2; for (let i = 0; i < n; i++) { const p = lerp(a, b, i / n) + .03, r = lerp(a, b, (i + 1) / n) - .03; onSide(q, S, s, 'brick', [[p, 1.18], [r, 1.18], [r, 1.44], [p, 1.44]], .06, COAT); } }
      if (mx === -1) stripe(q, S, s, a, b, .8, 1.12, flat(0x7a6c4c));
    },
    wallTrim: (q, { S, s, a, b, mx }) => { if (mx < 4) { const P = (z, t, o) => S.house(s, z, t).add(V(s * o, 0, 0)); for (const t of [.2, .5, .8]) rod(q, 'cage', P(a, t, .13), P(b, t, .13), .025, RAIL); for (const z of [a + .1, b - .1]) { rod(q, 'cage-post', P(z, .1, .12), P(z, .9, .12), .03, RAIL); rod(q, 'cage-arm', P(z, .5, 0), P(z, .5, .13), .03, RAIL); } if (!q.broken && (mx === 0 || mx === 2)) knob(q, 'rucksack', P((a + b) / 2, .32, .075), [.055, .17, .26], .04, flat(mx ? 0x5a6242 : 0x7a6a48)); } },
    roofTrim: (q, { S, mx, c, z0, z1 }) => { const z = (z0 + z1) / 2; if (mx === 3 && c.my === -1) hatchRing(q, S, -.6, z, .3); if (mx === 1 && c.my === 0) hatchRing(q, S, 0, z, .4); if (mx === -1 && c.my !== 0 && !q.broken) { knob(q, 'crate', S.roof(c.my * .6, z).add(V(0, .12, 0)), [.32, .12, .3], .02, flat(0x5a6242)); if (c.my > 0) rod(q, 'aerial', S.roof(.9, z + .4), S.roof(.9, z + .4).add(V(0, 1.6, .3)), .02, BLACK); } },
  }],
});

export const ARMOUR = [humvee, armoredcar, apc, aapc];
