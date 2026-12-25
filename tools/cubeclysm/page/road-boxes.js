// Lorries with a box: movers, reefers, ambulances, vans that sell food, and the armoured kind.
import { flat } from './props.js';
import { AMBER, BLACK, CHROME, COAT, LAMP, METAL, RAIL, RED, STEEL, TRIM, V, WHITE, beam, drum, knob, lettering, onSide, picture, rivets, road, rod, sign, stripe, truckMirror } from './road-body.js';
import { amber, clear, outline, red } from './road-cars.js';
import { searchlight } from './road-armour.js';
import { cornerLamps } from './road-vans.js';
import { lerp } from './vehicle-core.js';

const FILE = 'road-boxes.js', PLANKS = [[1, 0], [1, 1]];
const paint = (f, p) => (f.broken ? COAT : p);

// --- a bonneted cab before a box of its own ---------------------------------------------------------

export const cab = {
  rows: [2, 0], W: 1.44, FRONT: -2.92, REAR: .02, COWL: -1.80, WIND: -1.14, BACK: .02, DECK: .02, rear: 'none', TOP: 1.16, SILL: .48, ARCH: .56, archPow: 2.6, edge: .955, hoodU: .74,
  belt: [[-2.92, 1.24], [-2.5, 1.32], [-1.80, 1.40], [.02, 1.42]], rail: [[-1.14, 2.20], [-.6, 2.28], [.02, 2.28]], crownRoof: .09, crownDeck: .07, roofPow: 2.6,
  sec: [[.94, 0], [.985, .14], [1, .5], [.985, .84], [.955, 1]], lip: { w: .05, proud: .015, paint: TRIM }, cuts: { 1: -2.36, 0: -1.20 },
  nose: { from: -2.3, bow: .20, taper: .07, lean: [[.48, .05], [.9, 0], [1.24, .05]] },
};
/** The box behind it: planks front to back, corner posts, a step and lamps at its tail. */
export const box = (z0, z1, rows, more = {}) => ({
  rows, W: 1.66, FRONT: z0, COWL: z0, WIND: z0, REAR: z1, BACK: z1, DECK: z1, front: 'wall', rear: 'wall', TOP: 1.64, SILL: .66, ARCH: .55, archPow: 3.2, edge: 1, tailU: .86, tailSill: .74, sec: PLANKS, bow: [0, 0], curvy: false,
  belt: 1.62, rail: 3.10, crownRoof: .03, roofPow: 8, sillIn: .03, headIn: .06, tailLow: .02, tailHigh: .04, tailPost: .03, lip: { w: .04, proud: .015, paint: TRIM }, ring: COAT, doorSwing: 1.5, ...more,
});
/** Bright rails round a box: along its foot and its roof's edge, up its corners. */
export const railed = (q, { S, s, a, b, first, last }, p = STEEL) => {
  stripe(q, S, s, a, b, S.SILL + .01, S.SILL + .10, p, .014); stripe(q, S, s, a, b, S.rail(a) - .08, S.rail(a) - .004, p, .014);
  for (const [on, z] of [[first, a + .035], [last, b - .035]]) if (on) stripe(q, S, s, z - .035, z + .035, S.SILL + .01, S.rail(a) - .004, p, .02);
};
/** Little lamps along the front or rear edge of a box's roof. */
export const markers = (q, { S, c, brow, stern }, both = true) => { if (q.broken) return; for (const [on, z, p] of [[brow, S.FRONT, AMBER], [stern && both, S.REAR, RED]]) if (on) for (const x of { [-1]: [-1.45], 0: [], 1: [-.22, 0, .22], 2: [], 3: [1.45] }[c.my] ?? []) q.box('marker', [S.cx + x - .05, S.rail(z) - .055, z - .025, S.cx + x + .05, S.rail(z) - .02, z + .025], .008, p); };
export const skirt = (q, { S, s, a, b }) => { if (S.axles.some((z) => z + S.ARCH > a && z - S.ARCH < b)) return; beam(q, 'guard-rail', [s * (S.W - .08), .44, a, s * (S.W - .03), .52, b], STEEL); rod(q, 'guard-post', V(s * (S.W - .06), .48, (a + b) / 2), V(s * (S.W - .06), S.SILL + .02, (a + b) / 2), .05, RAIL); };
export const boxTail = {
  stern: (f) => { f.pair('lamp', [1.46, 1.62], [.80, 1.22], .016, TRIM); f.pair('tail-light', [1.48, 1.60], [1.05, 1.20], .03, red(f)); f.pair('indicator', [1.48, 1.60], [.93, 1.03], .03, amber(f)); f.pair('reverse', [1.48, 1.60], [.82, .91], .03, clear(f)); },
  tailBumper: (f) => f.bar('bumper', [-1.62, 1.62], [.56, .72], .16, RAIL, { ease: .02, metal: true, depth: 0 }).pair('chevron', [.5, 1.1], [.60, .68], .166, red(f), { ease: .006 }).plate(.60, .17).pair('reflector', [1.42, 1.54], [.60, .68], .166, red(f), { ease: .006 }),
};
export const chromeFace = {
  prow: (f) => f.bar('grille-rim', [-.68, .68], [.86, 1.20], .03, CHROME, { ease: .025, metal: true }).bar('grille', [-.64, .64], [.89, 1.17], .038, BLACK, { ease: .012 }).slats('slat', [-.62, .62], [.90, 1.16], 4, .05, CHROME, .3),
  bumper: (f) => f.wrap('bumper', [.52, .80], .11, CHROME, { ease: .035, metal: true, len: .4 }).plate(.60, .122).wrap('valance', [.42, .54], .05, TRIM, { ease: .02, proud: .004 }).discs('fog', .86, .66, .07, -.02, .125, clear(f)),
};
export const plainFace = {
  prow: (f) => f.poly('grille', [[-.60, .90], [.60, .90], [.68, 1.16], [-.68, 1.16]], .014, BLACK).slats('slat', [-.62, .62], [.92, 1.14], 3, .03, TRIM, .45).disc('badge', 0, 1.03, .08, -.02, .045, CHROME, METAL),
  bumper: (f) => f.wrap('bumper', [.48, .82], .09, TRIM, { ease: .045 }).bar('intake', [-.62, .62], [.54, .68], .098, BLACK, { ease: .015 }).plate(.71, .1).discs('fog', .92, .62, .065, -.02, .1, clear(f)),
};
export const squareLamp = (f, s) => { const a = (p, r) => (s < 0 ? [-r, -p] : [p, r]); f.bar('housing', a(.74, 1.36), [.90, 1.16], .03, CHROME, { metal: true, ease: .015 }); f.lens('lens', a(.77, 1.12), [.925, 1.135], .044); f.lens('indicator', a(1.15, 1.335), [.925, 1.135], .044, AMBER); };
export const sweptLamp = outline([[.78, .88], [1.36, .92], [1.35, 1.24], [.86, 1.18]], [[.81, .905], [1.17, .93], [1.17, 1.20], [.885, 1.155]], [[1.185, .94], [1.34, .945], [1.33, 1.215], [1.185, 1.205]]);
export const cabStep = (q, { S, s, a, b, mx }) => { stripe(q, S, s, a, b, S.SILL + .005, S.SILL + .09, TRIM, .014); if (mx === 0) { beam(q, 'step', [s * (S.W - .06), .40, a + .1, s * (S.W + .12), .45, b - .04], STEEL); beam(q, 'step-back', [s * (S.W - .06), .40, a + .1, s * (S.W - .02), S.SILL, b - .04], RAIL); } };
const small = { floor: .74, axles: { 1: -1.80, [-4]: 4.42 }, wheel: { kind: 'truck', r: .46, w: .16 }, dash: { drop: .38 }, mirror: truckMirror({ z: -.05 }), lamp: squareLamp };
/** One picture running over several pieces of a box's side: `span` its z's, `ys` its heights. */
export const banner = (q, { S, s, a, b }, [z0, z1], ys, draw, ppm = 60) => { const p = Math.max(a, z0), r = Math.min(b, z1); if (r - p > .05 && !q.broken) sign(q, S, s, [p, r], ys, draw, { whole: [z0, z1], ppm, off: .02 }); };
export const twoLines = (a, b, ink, ink2 = ink) => (ctx, x, y, w, h) => { ctx.clearRect(x, y, w, h); lettering(a, ink, { k: .9 })(ctx, x, y, w, h * .62); lettering(b, ink2, { k: .8 })(ctx, x, y + h * .66, w, h * .34); };

const cube = road('cube', 'Cube van', FILE, {
  ...small, paints: { '*': 0xe2e0d8 },
  sections: [{ ...cab, ...chromeFace, trim: (q, d) => { cabStep(q, d); stripe(q, d.S, d.s, d.a, d.b, 1.02, 1.12, flat(0xd9772b), .008); } },
    box(.10, 5.90, [-1, -5], {
      ...boxTail, cuts: { [-2]: 1.04, [-3]: 2.1, [-4]: 3.2, [-5]: 4.98 },
      trim: (q, d) => { railed(q, d); skirt(q, d); const { S, s, a, b } = d; stripe(q, S, s, a, b, 1.02, 1.12, flat(0xd9772b), .008); stripe(q, S, s, a, b, 1.15, 1.18, flat(0x2f5c86), .008); },
      wallTrim: (q, { S, s, a, b, mx }) => { banner(q, { S, s, a, b }, [.5, 4.9], [1.86, 2.76], twoLines('HAUL IT', 'MOVE IT YOURSELF', '#d9772b', '#2f5c86')); if (mx === -5) for (let i = 0; i < 3; i++) { const z = b - .75 + i * .2; onSide(q, S, s, 'chevron', [[z, 1.8], [z + .1, 1.8], [z + .34, 2.3], [z + .24, 2.3]], .02, flat(0xd9772b)); onSide(q, S, s, 'chevron', [[z + .24, 2.3], [z + .34, 2.3], [z + .1, 2.8], [z, 2.8]], .02, flat(0xd9772b)); } },
      roofTrim: markers,
    })],
});

const SNOW = (ctx, x, y, w, h) => { ctx.clearRect(x, y, w, h); ctx.strokeStyle = '#2f7fb0'; ctx.lineWidth = w * .07; ctx.lineCap = 'round'; const cx = x + w / 2, cy = y + h / 2, r = w * .44; ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3 + Math.PI / 2, p = (k, d) => [cx + Math.cos(a + d) * r * k, cy + Math.sin(a + d) * r * k]; ctx.moveTo(cx, cy); ctx.lineTo(...p(1, 0)); for (const d of [-.32, .32]) { ctx.moveTo(...p(.55, 0)); ctx.lineTo(...p(.86, d)); } } ctx.stroke(); };
const fridge = road('fridge', 'Refrigerated truck', FILE, {
  ...small, paints: { '*': 0xe6ecee }, lamp: sweptLamp,
  sections: [{ ...cab, ...plainFace, trim: cabStep },
    box(.10, 5.90, [-1, -5], {
      ...boxTail, cuts: { [-2]: 1.04, [-3]: 2.1, [-4]: 3.2, [-5]: 4.98 },
      trim: (q, d) => { railed(q, d, WHITE); skirt(q, d); const { S, s, a, b } = d; stripe(q, S, s, a, b, .84, 1.10, flat(0x2f7fb0), .008); stripe(q, S, s, a, b, 1.13, 1.17, flat(0x9fd0e0), .008); },
      wallTrim: (q, d) => { banner(q, d, [.45, 1.35], [1.75, 2.65], SNOW); banner(q, d, [1.6, 5.4], [1.86, 2.66], twoLines('FRESH FROZEN', 'KEEP BELOW ZERO', '#2f7fb0')); },
      // The cooling unit over the cab.
      endTrim: (q, { S, end, c }) => { if (end > 0) { if (c.my !== 1) knob(q, 'lock-bar', V((c.my - 1) * .95, 2.1, S.REAR + .03), [.018, .85, .02], .008, STEEL, METAL); return; } if (c.my !== 1) return; q.box('unit', [S.cx - .82, 2.42, S.FRONT - .46, S.cx + .82, 3.04, S.FRONT - .01], .05, WHITE); for (const x of [-.4, .4]) { drum(q, 'fan', 'z', V(x, 2.76, S.FRONT - .465), .2, .03, 14, BLACK); drum(q, 'fan-hub', 'z', V(x, 2.76, S.FRONT - .485), .05, .02, 8, STEEL, METAL); } for (let i = 0; i < 4; i++) q.box('unit-slat', [S.cx - .7, 2.46 + i * .025, S.FRONT - .475, S.cx + .7, 2.47 + i * .025, S.FRONT - .45], .002, TRIM); },
      roofTrim: markers,
    })],
});

/** Six blunt arms: the sign of an ambulance. */
const STAR = (ctx, x, y, w, h) => { ctx.clearRect(x, y, w, h); ctx.fillStyle = '#2456b8'; ctx.save(); ctx.translate(x + w / 2, y + h / 2); for (let i = 0; i < 3; i++) { ctx.rotate(Math.PI / 3); ctx.fillRect(-w * .11, -h * .46, w * .22, h * .92); } ctx.restore(); };
const boxBeacon = (q, { S, s, x, paint: p, mx }) => {
  const front = mx > -3, zz = front ? S.FRONT - .05 : S.REAR + .05, y = 2.93, xx = Math.abs(x) < .1 ? 0 : s * (front ? 1.05 : 1.2);
  knob(q, 'beacon-foot', V(xx, y, zz + (front ? .03 : -.03)), [.3, .09, .04], .012, TRIM); if (!q.broken) knob(q, 'beacon', V(xx, y, zz), [.26, .065, .06], .02, p);
};
const ambulance = road('ambulance', 'Ambulance', FILE, {
  ...small, paints: { '*': 0xeeeeea }, lamp: sweptLamp, beacon: boxBeacon,
  sections: [{
    ...cab, ...plainFace,
    trim: (q, d) => { cabStep(q, d); stripe(q, d.S, d.s, d.a, d.b, 1.0, 1.18, RED, .008); stripe(q, d.S, d.s, d.a, d.b, 1.21, 1.24, flat(0x2456b8), .008); },
    hoodTrim: (q, { S, c, b }) => { if (c.my !== 1 || b < -2 || q.broken) return; const P = (x, z) => { const v = S.deck(x / S.EDGE, z); v.y += .012; return v; }; picture(q, 'hood-star', [P(.17, -2.18), P(-.17, -2.18), P(-.17, -1.88), P(.17, -1.88)], STAR, 90, { cutout: true }); },
  }, box(.10, 5.90, [-1, -5], {
    ...boxTail, W: 1.62, TOP: 1.56, rail: 2.98, belt: 1.60, cuts: { [-2]: 1.04, [-3]: 2.1, [-4]: 3.2, [-5]: 4.98 },
    trim: (q, d) => { const { S, s, a, b } = d; stripe(q, S, s, a, b, S.SILL + .01, S.SILL + .1, STEEL, .014); stripe(q, S, s, a, b, 1.0, 1.18, RED, .008); stripe(q, S, s, a, b, 1.21, 1.24, flat(0x2456b8), .008); skirt(q, d); },
    wallTrim: (q, d) => {
      banner(q, d, d.s < 0 ? [.4, 1.3] : [.12, .98], d.s < 0 ? [1.78, 2.68] : [1.80, 2.66], STAR); banner(q, d, [2.2, 5.5], [2.44, 2.80], lettering('AMBULANCE', '#b3261e', { k: .95 }));
      const { S, s, a, b, mx } = d; if (mx === -3) { const P = (z, y) => S.wall(s, z, y).add(V(s * .016, 0, 0)), z0 = a + .16, z1 = b - .16; q.skin('window', [[P(z0, 1.80), P(z1, 1.80), P(z1, 2.32), P(z0, 2.32)]], V(s, 0, 0), q.broken ? TRIM : flat(0x9fb4bb), { back: null }); q.skin('cross-bar', [[P(z0, 2.05), P(z1, 2.05), P(z1, 2.07), P(z0, 2.07)].map((v) => v.add(V(s * .004, 0, 0)))], V(s, 0, 0), TRIM, { back: null }); }
      if (!q.broken) for (const z of mx === -1 ? [a + .2] : mx === -5 ? [b - .2] : []) knob(q, 'side-lamp', S.wall(s, z, 2.86).add(V(s * .02, 0, 0)), [.025, .05, .12], .01, z < 2 ? RED : AMBER);
    },
    endTrim: (q, { S, end, c }) => { if (end > 0 && !q.broken && c.my !== 1) picture(q, 'star', [[-1, 0], [1, 0], [1, 1], [-1, 1]].map(([i, j]) => V((c.my - 1) * .95 + i * .2, 1.9 + j * .4, S.REAR + .014)), STAR, 72, { cutout: true }); },
    tailTrim: (q, { S, u0, u1 }) => q.bar('stripe', [u0 * S.W, u1 * S.W], [1.0, 1.18], [S.REAR - .01, S.REAR + .008], paint(q, RED), { ease: .002 }),
  })],
});

// --- walk-in vans that sell from a window -------------------------------------------------------------

const step = {
  W: 1.62, FRONT: -2.94, REAR: 4.92, COWL: -2.34, WIND: -1.86, BACK: 4.88, DECK: 4.91, TOP: 1.46, SILL: .50, ARCH: .56, archPow: 2.8, edge: .985, rear: 'wall', tailU: .84, tailSill: .70, hoodU: .70, glassU: .60, sec: [[.97, 0], [1, .08], [1, .92], [.985, 1]], ring: TRIM,
  belt: [[-2.94, 1.22], [-2.34, 1.40], [4.92, 1.42]], rail: [[-1.86, 2.72], [-1.4, 2.82], [4.88, 2.84]], crownRoof: .10, roofPow: 3.4, crownDeck: .06, bow: [.06, .04], lip: { w: .05, proud: .015, paint: TRIM }, tailPost: .08, tailHigh: .10,
  cuts: { 1: -2.32, 0: -1.18, [-1]: .02, [-2]: 1.0, [-3]: 2.62, [-4]: 3.92 }, nose: { from: -2.3, bow: .12, taper: .05, lean: [[.5, .04], [.9, 0], [1.2, .03]] }, wipers: true, wiperRise: .12,
};
const stepFace = {
  prow: (f) => f.bar('grille', [-.62, .62], [.84, 1.14], .014, BLACK, { ease: .02 }).slats('slat', [-.6, .6], [.86, 1.12], 5, .03, CHROME, .3),
  bumper: (f) => f.wrap('bumper', [.50, .74], .1, CHROME, { ease: .03, metal: true, len: .36 }).plate(.56, .112), stern: cornerLamps([1.40, 1.55], [.90, 1.40]), tailBumper: (f) => f.bar('bumper', [-1.56, 1.56], [.52, .68], .14, RAIL, { ease: .02, metal: true, depth: 0 }).plate(.56, .15),
};
const stepLamp = (f, s) => { f.disc('indicator', s * 1.22, 1.13, .05, -.02, .03, amber(f)); f.round(s * 1.08, .96, .13, .04); };
const vendor = { floor: .72, axles: { 1: -1.76, [-3]: 3.30 }, wheel: { kind: 'steel', r: .44, w: .15 }, lamp: stepLamp, dash: { drop: .34, z: -1.24 }, mirror: truckMirror({ z: -.02, chrome: true }) };
/** A striped awning over the serving windows, a counter under them; one piece per mount. */
const awning = (q, S, s, a, b, [c0, c1], { first = true, last = true, reach = .52, y = null } = {}) => {
  const top = y ?? S.rail(a) - .06, n = 4, x = (t) => s * (S.TOP + .05 + t * reach), h = (t) => top - .06 - t * .26, w = (b - a) / n;
  for (let i = 0; i < n; i++) {
    const p = a + i * w, r = p + w, col = q.broken ? STEEL : flat(i % 2 ? c1 : c0);
    q.sheet('awning', [[p, r].map((z) => V(x(0), h(0), z)), [p, r].map((z) => V(x(1), h(1), z))], V(s * .4, 1, 0), col, { thick: .012 });
    q.sheet('awning-hem', [[p, r].map((z) => V(x(1), h(1), z)), [p, r].map((z) => V(x(1), h(1) - .09, z))], V(s, 0, 0), col, { thick: .008 });
  }
  for (const [on, z] of [[first, a + .01], [last, b - .01]]) if (on) rod(q, 'awning-arm', V(s * (S.W + .01), 1.95, z), V(x(1) - s * .03, h(1) - .02, z), .022, STEEL);
};
const counter = (q, S, s, a, b) => { q.box('counter', [S.cx + (s > 0 ? S.W - .02 : -S.W - .30), S.belt(a) + .02, a + .02, S.cx + (s > 0 ? S.W + .30 : -S.W + .02), S.belt(a) + .06, b - .02], .01, STEEL, METAL); for (const z of [a + .12, b - .12]) rod(q, 'counter-arm', V(s * (S.W + .25), S.belt(a) + .02, z), V(s * S.W, S.belt(a) - .2, z), .025, RAIL); };
/** A kitchen's vent and gas flue on the roof. */
const vents = (q, S, z) => { const v = S.roof(-.35, z); knob(q, 'vent', v.clone().add(V(0, .12, 0)), [.26, .13, .3], .03, STEEL, METAL); knob(q, 'vent-lid', v.clone().add(V(0, .28, 0)), [.3, .02, .34], .01, RAIL, METAL); const w = S.roof(.4, z + .1); drum(q, 'flue', 'y', w.clone().add(V(0, .2, 0)), .06, .44, 10, STEEL, METAL); drum(q, 'flue-cap', 'y', w.add(V(0, .45, 0)), .1, .05, 10, RAIL, METAL); };
const BURGER = (ctx, x, y, w, h) => { ctx.clearRect(x, y, w, h); const R = (c, u, v, k, l) => { ctx.fillStyle = c; ctx.beginPath(); ctx.roundRect(x + u * w, y + v * h, k * w, l * h, h * .06); ctx.fill(); }; ctx.fillStyle = '#d99a4a'; ctx.beginPath(); ctx.ellipse(x + w * .5, y + h * .44, w * .42, h * .34, 0, Math.PI, 0); ctx.fill(); R('#6fa03c', .05, .44, .9, .1); R('#b3402a', .1, .52, .8, .08); R('#5a3420', .08, .59, .84, .13); R('#e0b040', .1, .55, .8, .05); R('#d99a4a', .1, .72, .8, .16); ctx.fillStyle = '#f0dcae'; for (const [u, v] of [[.32, .28], [.5, .2], [.66, .29], [.42, .34], [.58, .36]]) ctx.fillRect(x + u * w, y + v * h, w * .05, h * .03); };
const food = road('food', 'Food truck', FILE, {
  ...vendor, paints: { '*': 0xc7402f },
  sections: [{
    ...step, ...stepFace,
    trim: (q, d) => { const { S, s, a, b, mx } = d; stripe(q, S, s, a, b, .60, .92, flat(0xf0dcae), .008); stripe(q, S, s, a, b, .94, .97, flat(0x3a2018), .008); if (mx === -2 && s > 0) counter(q, S, s, a, b); if (mx === 0) beam(q, 'step', [s * (S.W - .06), .38, a + .1, s * (S.W + .08), .43, b - .1], STEEL); },
    wallTrim: (q, d) => { if (d.s < 0) { banner(q, d, [.3, 1.4], [1.6, 2.6], BURGER); banner(q, d, [1.6, 4.7], [1.66, 2.56], twoLines('STREET EATS', 'HOT AND FAST', '#f0dcae', '#e0b040')); } else { banner(q, d, [.1, .95], [1.62, 2.42], BURGER); banner(q, d, [2.9, 4.8], [1.76, 2.5], twoLines('STREET', 'EATS', '#f0dcae', '#e0b040')); } },
    roofTrim: (q, { S, mx, c, z0 }) => { if (c.my === 1 && mx === -2) vents(q, S, z0 + .5); },
    fittings: doorBits,
    tailTrim: (q, { S, u0, u1 }) => q.bar('stripe', [u0 * S.W, u1 * S.W], [.72, .92], [S.REAR - .01, S.REAR + .008], paint(q, flat(0xf0dcae)), { ease: .002 }),
  }],
  extra: (r) => awnings(r, [-2], [0xf0dcae, 0xc7402f]),
});
/** The awning hangs on the mount of the serving window, whatever fills that window. */
function awnings(r, rows, colors, o) {
  const sec = r.sections[0], S = sec.S;
  rows.forEach((mx, i) => { const [a, b] = sec.span(mx); r.slot(S, 'awning', mx, 3)('awning', ['windshield', 'reinforced_windshield'], (q) => awning(q, S, 1, a + .01, b - .01, colors, { first: i === 0, last: i === rows.length - 1, ...o })); });
}
export function doorBits(q, { S, s, a, b, doorish }) { const y = S.belt(a); knob(q, 'handle', V(s * (S.W + .012), y - .14, b - .16), [.018, .06, .03], .008, CHROME, METAL); if (doorish) for (const h of [.8, y - .1]) knob(q, 'hinge', V(s * (S.W + .008), h, a + .03), [.012, .05, .03], .006, TRIM); }

const TACO = (ctx, x, y, w, h) => { ctx.clearRect(x, y, w, h); const half = (c, k, dy) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x + w / 2, y + h * (.84 + dy), w * .46 * k, h * .7 * k, 0, Math.PI, 0); ctx.fill(); }; half('#c98f35', 1, 0); ctx.fillStyle = '#6fa03c'; for (let i = 0; i < 9; i++) { const a = Math.PI + (i + .5) * Math.PI / 9; ctx.beginPath(); ctx.arc(x + w / 2 + Math.cos(a) * w * .43, y + h * .84 + Math.sin(a) * h * .66, w * .08, 0, 7); ctx.fill(); } ctx.fillStyle = '#c7402f'; for (let i = 0; i < 6; i++) { const a = Math.PI + (i + .8) * Math.PI / 6.5; ctx.beginPath(); ctx.arc(x + w / 2 + Math.cos(a) * w * .38, y + h * .84 + Math.sin(a) * h * .6, w * .05, 0, 7); ctx.fill(); } half('#e8b84f', .86, .02); };
const taco = road('taco', 'Taco truck', FILE, {
  ...vendor, axles: { 1: -1.76, [-4]: 4.30 }, paints: { '*': 0xe8b23c },
  sections: [{
    ...step, ...stepFace, REAR: 5.92, BACK: 5.88, DECK: 5.91, belt: [[-2.94, 1.22], [-2.34, 1.40], [5.92, 1.42]], rail: [[-1.86, 2.62], [-1.4, 2.72], [5.88, 2.74]], cuts: { 1: -2.32, 0: -1.18, [-1]: .02, [-2]: 1.02, [-3]: 2.1, [-4]: 3.62, [-5]: 4.92 },
    // A serape's bands along the foot of the body.
    trim: (q, d) => { const { S, s, a, b, mx } = d; [0x2f7f6a, 0xf3ead0, 0xc7402f, 0xe07a2a, 0x2f5c86].forEach((c, i) => stripe(q, S, s, a, b, .60 + i * .075, .665 + i * .075, flat(c), .008)); if ((mx === -2 || mx === -3) && s > 0) counter(q, S, s, a, b); if (mx === 0) beam(q, 'step', [s * (S.W - .06), .38, a + .1, s * (S.W + .08), .43, b - .1], STEEL); },
    wallTrim: (q, d) => { if (d.s < 0) { banner(q, d, [.3, 1.5], [1.56, 2.52], TACO); banner(q, d, [1.8, 5.6], [1.60, 2.5], twoLines('EL TACO LOCO', 'TACOS · BURRITOS', '#c7402f', '#2f7f6a')); } else { banner(q, d, [.1, .98], [1.60, 2.36], TACO); banner(q, d, [3.75, 5.75], [1.62, 2.5], twoLines('TACOS', 'EL TACO LOCO', '#c7402f', '#2f7f6a')); } },
    fittings: doorBits,
    roofTrim: (q, d) => { const { S, mx, c, z0, z1, us } = d; if (c.my === 1 && mx === -3) vents(q, S, z0 + .5); if (!q.broken && mx < 1) for (const u of us) if (Math.abs(u) > .95) for (let i = 0; i < 3; i++) { const z = lerp(z0, z1, (i + .5) / 3); knob(q, 'bulb', V(Math.sign(u) * (S.TOP + .02), S.rail(z) + .02, z), [.03, .04, .03], .012, flat([0xf3ead0, 0xc7402f, 0x2f7f6a][i])); } },
  }],
  extra: (r) => awnings(r, [-2, -3], [0x2f7f6a, 0xf3ead0]),
});

const LOLLY = (ctx, x, y, w, h) => { ctx.clearRect(x, y, w, h); [['#d8639a', .06], ['#7fc4c9', .38], ['#e8b84f', .70]].forEach(([c, u]) => { ctx.fillStyle = '#d9b98a'; ctx.fillRect(x + (u + .09) * w, y + h * .7, w * .06, h * .28); ctx.fillStyle = c; ctx.beginPath(); ctx.roundRect(x + u * w, y + h * .06, w * .24, h * .68, [w * .12, w * .12, w * .03, w * .03]); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(x + (u + .05) * w, y + h * .2, w * .03, h * .4); }); };
const icecream = road('icecream', 'Ice cream truck', FILE, {
  ...vendor, paints: { '*': 0xf2efe6 },
  sections: [{
    ...step, ...stepFace, sec: [[.96, 0], [1, .12], [1, .85], [.985, 1]], rail: [[-1.86, 2.52], [-1.4, 2.64], [4.88, 2.66]], crownRoof: .16, roofPow: 2.8,
    trim: (q, d) => { // Pink below, with a scalloped edge like dripping cream.
      const { S, s, a, b, mx } = d; stripe(q, S, s, a, b, S.SILL + .02, .98, flat(0xe58fae), .006);
      if (!q.broken) for (let z = Math.ceil(a / .25) * .25; z < b - .02; z += .25) if (z - .1 > a && z + .1 < b && S.archAt(z) < .8) onSide(q, S, s, 'drip', [[z - .1, .985], [z - .085, .90], [z - .03, .85], [z + .03, .85], [z + .085, .90], [z + .1, .985]], .016, COAT);
      if (mx === -2 && s > 0) counter(q, S, s, a, b);
    },
    wallTrim: (q, d) => { if (d.s < 0) { banner(q, d, [.2, 1.3], [1.54, 2.44], LOLLY); banner(q, d, [1.5, 4.7], [1.62, 2.4], lettering('ICE CREAM', '#d8639a', { k: .9, italic: true })); } else { banner(q, d, [.1, .95], [1.56, 2.36], LOLLY); banner(q, d, [2.75, 4.8], [1.62, 2.4], twoLines('ICE CREAM', 'STOP · SMILE', '#d8639a', '#4f9aa0')); } },
    fittings: doorBits,
    // A great cone on the roof.
    roofTrim: (q, { S, mx, c, z0, z1 }) => {
      if (mx === -1 && c.my === 1) { const v = S.roof(0, (z0 + z1) / 2), at = (h) => v.clone().add(V(0, h, 0)); drum(q, 'cone-foot', 'y', at(.02), .3, .06, 12, TRIM); drum(q, 'cone', 'y', at(.36), .08, .66, 12, flat(0xc98a45), {}, .34); drum(q, 'cone-rim', 'y', at(.70), .37, .08, 12, flat(0xb87a38)); if (!q.broken) { drum(q, 'scoop', 'y', at(.84), .34, .22, 12, flat(0xf0a8c0), {}, .27); drum(q, 'scoop', 'y', at(1.02), .27, .16, 12, flat(0xf6e6c4), {}, .16); drum(q, 'scoop', 'y', at(1.17), .16, .16, 12, flat(0xf0a8c0), {}, .03); drum(q, 'cherry', 'y', at(1.28), .055, .1, 8, RED); } }
      if (mx === -3 && c.my === 1) knob(q, 'freezer-vent', S.roof(0, (z0 + z1) / 2).add(V(0, .1, 0)), [.4, .1, .36], .03, STEEL, METAL);
    },
    tailTrim: (q, { S, u0, u1 }) => q.bar('stripe', [u0 * S.W, u1 * S.W], [.71, .98], [S.REAR - .01, S.REAR + .008], paint(q, flat(0xe58fae)), { ease: .002 }),
  }],
  extra: (r) => awnings(r, [-2], [0xe58fae, 0xf6f2e8], { y: 2.60 }),
});

// --- prisoners, money, tactics: one steel body, a cab wall behind the seats -----------------------------

export const guard = {
  W: 1.60, FRONT: -2.94, REAR: 5.92, COWL: -1.92, WIND: -1.46, BACK: 5.88, DECK: 5.91, TOP: 1.44, SILL: .54, ARCH: .60, archPow: 3, edge: .985, rear: 'wall', tailU: .84, tailSill: .72, hoodU: .68, glassU: .60, ring: COAT, post: .1, sillIn: .12, headIn: .14, tailPost: .08, tailHigh: .12, curvy: false,
  sec: [[.95, 0], [1, .14], [1, .9], [.985, 1]], belt: [[-2.94, 1.28], [-1.92, 1.48], [5.92, 1.50]], rail: [[-1.46, 2.56], [-1.1, 2.62], [5.88, 2.64]], crownRoof: .05, roofPow: 6, crownDeck: .05, deckPow: 3, bow: [.04, .03], lip: { w: .07, proud: .03, paint: TRIM },
  cuts: { 1: -1.86, 0: -1.10, [-1]: .02, [-2]: 1.02, [-3]: 2.02, [-4]: 3.1, [-5]: 4.38 }, nose: { from: -2.5, bow: .1, taper: .05, lean: [[.5, .04], [.9, 0], [1.2, .03]] }, wiperRise: .08, splitScreen: true,
};
const guardRun = { floor: .74, axles: { 2: -2.30, [-5]: 5.04 }, wheel: { kind: 'truck', r: .49, w: .17 }, dash: { drop: .36 }, mirror: truckMirror({ z: -.1 }) };
const guardTail = { stern: cornerLamps([1.40, 1.54], [.90, 1.36]), tailBumper: (f) => f.bar('bumper', [-1.56, 1.56], [.54, .72], .16, RAIL, { ease: .02, metal: true, depth: 0 }).plate(.59, .17).bar('step', [-.5, .5], [.70, .73], .30, STEEL, { ease: .008, metal: true, depth: 0 }) };
const roundLamp = (f, s, S, at) => { const x = s * Math.min(1.22, Math.abs(at)); f.bar('housing', [x - .22, x + .22], [.90, 1.18], .02, BLACK, { ease: .015 }); f.round(x - s * .04, 1.04, .1, .035); f.lens('indicator', s > 0 ? [x + .12, x + .2] : [x - .2, x - .12], [.93, 1.15], .035, AMBER); };
const prisoner = road('prisoner', 'Prisoner transport van', FILE, {
  ...guardRun, paints: { '*': 0xe4e4df }, lamp: roundLamp, spotlight: { '1,0': searchlight(-.9, -1.2), '1,2': searchlight(.9, -1.2) },
  sections: [{
    ...guard, ...guardTail,
    prow: (f) => f.bar('grille-rim', [-.60, .60], [.86, 1.20], .02, CHROME, { ease: .02, metal: true }).bar('grille', [-.57, .57], [.89, 1.17], .03, BLACK, { ease: .012 }).teeth('slat', [-.55, .55], [.90, 1.16], 10, .044, CHROME, .3),
    bumper: (f) => { f.wrap('bumper', [.54, .80], .1, TRIM, { ease: .03, len: .3 }).plate(.62, .112).bar('push-bar', [-.7, .7], [.62, .70], .24, BLACK, { depth: -.14, ease: .02 }).bar('push-top', [-.7, .7], [1.20, 1.28], .24, BLACK, { depth: -.14, ease: .02 }); for (const x of [-.55, .55]) f.bar('push-post', [x - .05, x + .05], [.56, 1.32], .26, BLACK, { depth: -.12, ease: .02 }); },
    trim: (q, d) => { const { S, s, a, b } = d; stripe(q, S, s, a, b, .78, 1.12, flat(0x2a3f66), .008); stripe(q, S, s, a, b, 1.15, 1.18, flat(0xc9a03a), .008); },
    // Slit windows high up behind bars.
    wallTrim: (q, d) => {
      const { S, s, a, b, mx } = d, P = (z, y, o) => S.wall(s, z, y).add(V(s * o, 0, 0));
      banner(q, d, [1.2, 5.6], [1.58, 1.98], lettering('DEPT. OF CORRECTIONS', '#2a3f66', { k: .8 }));
      if (mx > -2) return;
      const z0 = a + .16, z1 = b - .16; q.skin('slit', [[P(z0, 2.10, .01), P(z1, 2.10, .01), P(z1, 2.42, .01), P(z0, 2.42, .01)]], V(s, .1, 0), TRIM, { back: null });
      for (let i = 0; i < 5; i++) { const z = lerp(z0, z1, (i + .5) / 5); rod(q, 'bar', P(z, 2.08, .03), P(z, 2.44, .03), .022, STEEL); }
    },
    fittings: doorBits,
    roofTrim: (q, { S, c, mx, z0, z1 }) => { if (mx === 0 && Math.abs(c.my - 1) === 1) { const s = c.my - 1, v = S.roof(0, z0 + .4); knob(q, 'bar-foot', v.clone().add(V(s * .5, .02, 0)), [.4, .03, .09], .012, TRIM); if (!q.broken) knob(q, 'bar-light', v.clone().add(V(s * .5, .09, 0)), [.4, .05, .11], .035, s < 0 ? flat(0x2456b8) : RED); } if (mx < -1 && c.my === 1) knob(q, 'roof-vent', S.roof(0, (z0 + z1) / 2).add(V(0, .05, 0)), [.22, .06, .22], .02, STEEL, METAL); },
  }],
});
const STUD = { r: .018, h: .018, paint: STEEL };
const security = road('security', 'Security van', FILE, {
  ...guardRun, paints: { '*': 0x8d949b }, lamp: roundLamp, spotlight: { '1,0': searchlight(-.9, -1.2), '1,2': searchlight(.9, -1.2) },
  sections: [{
    ...guard, ...guardTail, W: 1.62, TOP: 1.56, edge: 1, sec: [[.97, 0], [1, .1], [1, 1]], rail: [[-1.46, 2.42], [-1.1, 2.46], [5.88, 2.48]], belt: [[-2.94, 1.34], [-1.92, 1.52], [5.92, 1.52]],
    prow: (f) => { f.bar('grille', [-.60, .60], [.88, 1.22], .014, BLACK, { ease: .015 }).slats('slat', [-.62, .62], [.88, 1.22], 5, .04, COAT, .5); },
    bumper: (f) => f.wrap('bumper', [.52, .84], .14, RAIL, { ease: .03, len: .3, metal: true }).plate(.62, .152).pair('tow', [.5, .6], [.56, .70], .2, STEEL, { ease: .02, metal: true }),
    // Plates with rivets, a gold band, gun ports.
    trim: (q, d) => { const { S, s, a, b, mx } = d; stripe(q, S, s, a, b, 1.10, 1.34, flat(0x2b3138), .008); stripe(q, S, s, a, b, 1.35, 1.385, flat(0xc9a03a), .008); if (mx <= -1) for (let i = 0; i < 5; i++) { const z = lerp(a, b, (i + .5) / 5); if (S.archAt(z) < .62) rivets(q, [V(s * S.W, .70, z)], V(s, 0, 0), 0, STUD); } },
    wallTrim: (q, d) => { const { S, s, a, b, mx } = d; banner(q, d, s < 0 ? [1.3, 5.6] : [3.2, 5.7], [1.70, 2.24], lettering(s < 0 ? 'ARMORED TRANSIT' : 'ARMORED', '#c9a03a', { k: .85 })); rivets(q, [0, 1, 2, 3, 4].flatMap((i) => [1.60, 2.40].map((y) => S.wall(s, lerp(a, b, (i + .5) / 5), y))), V(s, 0, 0), 0, STUD); if (mx === -1 || mx === -5) { const v = S.wall(s, (a + b) / 2 - (mx === -5 ? .3 : 0), 1.98); drum(q, 'port', 'x', v.clone().add(V(s * .012, 0, 0)), .085, .05, 10, RAIL, METAL); drum(q, 'port-lid', 'x', v.add(V(s * .045, 0, 0)), .05, .02, 8, BLACK); } },
    fittings: doorBits,
    endTrim: (q, { S, end, c }) => { if (end > 0 && c.my !== 1) drum(q, 'port', 'z', V((c.my - 1) * .9, 1.98, S.REAR + .01), .085, .05, 10, RAIL, METAL); },
    roofTrim: (q, { S, c, mx, z0, z1 }) => { if (c.my === 1 && (mx === -1 || mx === -4)) { knob(q, 'roof-hatch', S.roof(0, (z0 + z1) / 2).add(V(0, .03, 0)), [.36, .04, .34], .015, COAT); knob(q, 'hatch-bar', S.roof(0, (z0 + z1) / 2).add(V(0, .085, 0)), [.03, .02, .24], .006, STEEL, METAL); } },
  }],
});
const swat = road('swat', 'SWAT truck', FILE, {
  ...guardRun, paints: { '*': 0x1d2330 }, wheel: { kind: 'terrain', r: .50, w: .18 }, lamp: roundLamp,
  beacon: (q, { S, s, paint: p }) => { const v = S.roof(0, -1.16).add(V(s * .62, 0, 0)); knob(q, 'bar-foot', v.clone().add(V(0, .03, 0)), [.52, .035, .1], .012, TRIM); if (!q.broken) { knob(q, 'bar-light', v.clone().add(V(0, .11, 0)), [.5, .06, .12], .04, p); knob(q, 'bar-lamp', v.add(V(-s * .48, .11, 0)), [.05, .062, .123], .012, LAMP); } },
  sections: [{
    ...guard, ...guardTail, rail: [[-1.46, 2.62], [-1.1, 2.70], [5.88, 2.72]], TOP: 1.34,
    prow: (f) => f.poly('grille', [[-.56, .88], [.56, .88], [.62, 1.22], [-.62, 1.22]], .014, BLACK).slats('slat', [-.58, .58], [.90, 1.20], 3, .04, COAT, .55),
    bumper: (f) => { f.wrap('bumper', [.52, .82], .14, RAIL, { ease: .03, len: .3, metal: true }).pair('tow', [.5, .6], [.56, .70], .2, STEEL, { ease: .02, metal: true }).bar('ram-beam', [-1.0, 1.0], [.94, 1.06], .34, BLACK, { depth: -.2, ease: .02 }); for (const x of [-.7, .7]) f.bar('ram-post', [x - .06, x + .06], [.54, 1.24], .32, BLACK, { depth: -.16, ease: .02 }).bar('ram-arm', [x - .035, x + .035], [.60, .70], .22, RAIL, { ease: .01 }); },
    trim: (q, d) => { const { S, s, a, b, mx } = d; stripe(q, S, s, a, b, S.SILL + .30, S.SILL + .33, flat(0x8d949b), .008); if (mx <= -2 && mx > -5) beam(q, 'board', [s * (S.W - .04), .44, a, s * (S.W + .20), .49, b], RAIL); if (mx === 0) beam(q, 'step', [s * (S.W - .06), .40, a + .1, s * (S.W + .12), .45, b - .1], RAIL); },
    wallTrim: (q, d) => { const { S, s, a, b } = d; banner(q, d, s < 0 ? [1.4, 4.6] : [2.4, 5.2], [1.66, 2.34], lettering('SWAT', '#e4e4df', { k: .95 })); if (d.mx <= -1) { rod(q, 'grab-rail', S.wall(s, a, 2.50).add(V(s * .07, 0, 0)), S.wall(s, b, 2.50).add(V(s * .07, 0, 0)), .03, STEEL); rod(q, 'grab-foot', S.wall(s, (a + b) / 2, 2.50), S.wall(s, (a + b) / 2, 2.50).add(V(s * .07, 0, 0)), .03, STEEL); } },
    fittings: doorBits,
    endTrim: (q, { S, end, c }) => { if (end > 0 && c.my === 2 && !q.broken) picture(q, 'sign', [[-.3, 0], [.3, 0], [.3, .2], [-.3, .2]].map(([x, y]) => V(.94 + x, 2.1 + y, S.REAR + .012)), lettering('POLICE', '#e4e4df', { k: .9 }), 90, { cutout: true }); if (end > 0 && c.my === 0) for (const x of [-.18, .12]) rod(q, 'ladder', V(-.94 + x, 1.5, S.REAR + .07), V(-.94 + x, 2.76, S.REAR + .05), .03, STEEL); if (end > 0 && c.my === 0) for (let i = 0; i < 5; i++) rod(q, 'rung', V(-1.12, 1.6 + i * .24, S.REAR + .07), V(-.82, 1.6 + i * .24, S.REAR + .07), .025, STEEL); },
    roofTrim: (q, { S, c, mx, z0, z1 }) => { if (c.my === 1 && mx === -2) { const v = S.roof(0, (z0 + z1) / 2); drum(q, 'hatch-ring', 'y', v.clone().add(V(0, .04, 0)), .42, .08, 16, RAIL, METAL); drum(q, 'hatch', 'y', v.clone().add(V(0, .10, 0)), .37, .05, 16, COAT); knob(q, 'hatch-bar', v.add(V(0, .15, 0)), [.03, .025, .2], .006, STEEL, METAL); } },
  }],
});

export const BOXES = [cube, fridge, ambulance, food, taco, icecream, prisoner, security, swat];
