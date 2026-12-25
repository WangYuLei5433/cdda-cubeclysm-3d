// Motorhomes and buses: long flat-sided bodies with the driver behind an upright screen.
import { flat } from './props.js';
import { rng } from './paint.js';
import { AMBER, BLACK, CHROME, COAT, METAL, RAIL, RED, STEEL, TRIM, V, WHITE, beam, drum, knob, lettering, onSide, picture, road, rod, stripe, truckMirror } from './road-body.js';
import { banner, doorBits, twoLines } from './road-boxes.js';
import { amber, clear, red } from './road-cars.js';
import { spare } from './road-large.js';
import { boxLamp, cornerLamps } from './road-vans.js';
import { ANY, lerp } from './vehicle-core.js';

const FILE = 'road-buses.js';
const rows = (n, from = -1) => Object.fromEntries(Array.from({ length: n }, (_, i) => [from - i, -(from - i) - 1]));

/** The long flat body: `f` its nose, `l` its tail; the screen stands a hand behind the nose. */
const coach = (f, l, { h = 2.92, belt = 1.40, W = 1.64, slope = .34, ...more } = {}) => ({
  W, FRONT: f, REAR: l, COWL: f + .16, WIND: f + .16 + slope, BACK: l - .03, DECK: l - .005, TOP: W * .93, SILL: .50, ARCH: .57, archPow: 2.8, edge: .985, rear: 'wall', tailU: .84, tailSill: .74, hoodU: .70, glassU: .60,
  sec: [[.965, 0], [1, .1], [1, .9], [.985, 1]], belt, rail: [[f + .16 + slope, h - .06], [f + 1.2, h], [l - .03, h]], crownRoof: .11, roofPow: 3.2, crownDeck: .03, bow: [.10, .08], lip: { w: .05, proud: .015, paint: TRIM }, tailPost: .10, tailHigh: .12, tailLow: .06, post: .06, headIn: .10, sillIn: .05,
  nose: { from: f + 1.1, bow: .16, taper: .03, lean: [[.5, .06], [1, 0], [1.4, .02]] }, tail: { from: l - .8, bow: .06, taper: .02 }, wiperRise: .10, cowlDeep: .2, ...more,
});
/** A window let into a closed wall, with its rim and a blind. */
const pane = (q, S, s, z0, z1, y0, y1, { rim = TRIM, glass = 0x33424a, blind = null, k = .3 } = {}) => {
  const P = (z, y, o) => S.wall(s, z, y).add(V(s * o, 0, 0)), n = V(s, .1, 0), i = .045, quad = (a, b, c, d, o) => [[P(a, c, o), P(b, c, o), P(b, d, o), P(a, d, o)]];
  q.skin('window-rim', quad(z0, z1, y0, y1, .008), n, rim, { back: null }); q.skin('window-pane', quad(z0 + i, z1 - i, y0 + i, y1 - i, .013), n, q.broken ? TRIM : flat(glass), { back: null });
  if (blind && !q.broken) q.skin('blind', quad(z0 + i, z1 - i, lerp(y1, y0, k), y1 - i, .016), n, flat(blind), { back: null });
};
/** A wave of colour along the side: heights by z, cut to each piece. */
const wave = (q, { S, s, a, b }, lo, hi, paint) => { if (q.broken) return; const n = Math.max(2, Math.ceil((b - a) / .25)), polys = []; for (let i = 0; i < n; i++) { const p = lerp(a, b, i / n), r = lerp(a, b, (i + 1) / n), at = (z, y) => S.wall(s, z, Math.max(S.archAt(z) + .04, y)).add(V(s * .007, 0, 0)); if (hi(p) - lo(p) + hi(r) - lo(r) < .02) continue; polys.push([at(p, lo(p)), at(r, lo(r)), at(r, hi(r)), at(p, hi(p))]); } if (polys.length) q.skin('wave', polys, V(s, 0, 0), paint, { back: null }); };
/** An air conditioner on the roof. */
const aircon = (q, S, z, x = 0, [w, h, l] = [.42, .12, .5]) => { const v = S.roof(x / S.TOP, z); knob(q, 'aircon', v.clone().add(V(0, h, 0)), [w, h, l], .05, WHITE); for (let i = 0; i < 4; i++) knob(q, 'aircon-slat', v.clone().add(V(0, h * 1.1, l + .003)).add(V(-w * .6 + i * w * .4, 0, 0)), [w * .13, h * .45, .006], .002, TRIM); };
const ladder = (q, S, x, y0, y1, z) => { for (const d of [-.17, .17]) rod(q, 'ladder', V(x + d, y0, z), V(x + d, y1, z), .03, CHROME); const n = Math.round((y1 - y0) / .28); for (let i = 0; i < n; i++) rod(q, 'rung', V(x - .17, lerp(y0, y1, (i + .5) / n), z), V(x + .17, lerp(y0, y1, (i + .5) / n), z), .025, CHROME); };
const steps = (q, S, s, a, b) => beam(q, 'step', [s * (S.W - .06), .36, a + .12, s * (S.W + .14), .41, b - .12], STEEL);
const wrapBumper = (paint, o = {}) => ({ bumper: (f) => f.wrap('bumper', [.44, .72], .1, paint, { ease: .035, len: .4, ...o }).plate(.52, .112), tailBumper: (f) => f.wrap('bumper', [.44, .70], .1, paint, { ease: .035, len: .34, ...o }).plate(.50, .112) });

// --- motorhomes ------------------------------------------------------------------------------------------

const homeRun = { floor: .74, mirror: truckMirror({ y: .42, h: .24, z: .1 }), dash: { drop: .34, z: -1.35, reach: .28, console: false, big: 1.15, tilt: -.7 }, wheel: { kind: 'truck', r: .46, w: .16 } };
/** An awning rolled up under the roof's edge, over the door's side. */
const rolled = (q, S, z0, z1, ends, paint = WHITE) => { const y = S.rail(z0) - .02, x = S.TOP + .10; drum(q, 'awning', 'z', V(x, y, (z0 + z1) / 2), .065, z1 - z0, 9, paint); for (const [on, z] of [[ends[0], z0 + .03], [ends[1], z1 - .03]]) if (on) { knob(q, 'awning-end', V(x, y, z), [.075, .08, .03], .01, TRIM); rod(q, 'awning-arm', V(S.W + .03, y, z), V(S.W + .02, 1.1, z), .03, STEEL); } };
const rv = road('rv', 'Motorhome', FILE, {
  ...homeRun, paints: { '*': 0xe4dcc8 }, axles: { 1: -1.70, [-4]: 3.48, [-5]: 4.62 }, spots: { '0,0': [-1, -.78], '0,2': [1, -.78] },
  lamp: (f, s, S, x) => { if (Math.abs(x) < .1) { f.bar('badge-lamp', [-.12, .12], [1.10, 1.18], .03, clear(f), { ease: .01 }); return; } boxLamp([.86, 1.46], [.86, 1.10])(f, s); },
  sections: [{
    ...coach(-2.94, 6.92, { h: 2.98 }), cuts: { ...rows(6, 0), 1: -2.3, 0: -1.12, [-4]: 2.86, [-5]: 4.05, [-6]: 5.24 },
    prow: (f) => { f.bar('grille', [-.66, .66], [.84, 1.06], .014, BLACK, { ease: .02 }).slats('slat', [-.64, .64], [.86, 1.04], 3, .03, CHROME, .3); f.bar('band', [-1.62, 1.62], [1.22, 1.30], .008, f.broken ? COAT : flat(0xb5622c), { ease: .003 }); },
    ...wrapBumper(CHROME, { metal: true }), stern: (f) => { cornerLamps([1.40, 1.56], [.84, 1.34])(f); },
    trim: (q, d) => { stripe(q, d.S, d.s, d.a, d.b, .80, .94, flat(0x6b3f22), .008); stripe(q, d.S, d.s, d.a, d.b, .97, 1.10, flat(0xb5622c), .008); stripe(q, d.S, d.s, d.a, d.b, 1.13, 1.18, flat(0xe0a544), .008); if (d.mx === 0 || (d.mx === -2 && d.s > 0)) steps(q, d.S, d.s, d.a, d.b); if (d.mx === -3 && d.s < 0) { onSide(q, d.S, -1, 'hatch', [[d.a + .15, .56], [d.b - .15, .56], [d.b - .15, .76], [d.a + .15, .76]], .012, COAT); } },
    wallTrim: (q, d) => { const { S, s, a, b, mx } = d; if (mx === -1) return; if (mx === -2 && s > 0) { pane(q, S, s, a + .3, b - .3, 1.95, 2.45, { rim: STEEL }); return; } if (mx === -5) pane(q, S, s, a + .25, b - .25, 2.0, 2.5, { rim: STEEL, blind: 0xc9b48a }); else if (mx !== -6 || s < 0) pane(q, S, s, a + .1, b - .1, 1.66, 2.46, { rim: STEEL, blind: 0xc9b48a }); },
    fittings: doorBits,
    endTrim: (q, { S, end, c, u0, u1 }) => { if (end < 0) return; if (c.my === 0) ladder(q, S, (u0 + u1) / 2 * S.EDGE, 1.1, S.rail(0) + .22, S.REAR + .1); if (c.my === 1 && !q.broken) { q.bar('rim', [-.42, .42], [1.95, 2.50], [S.REAR - .01, S.REAR + .01], STEEL, { ease: .01, metal: true }); q.bar('pane', [-.38, .38], [1.99, 2.46], [S.REAR, S.REAR + .016], flat(0x33424a), { ease: .004 }); } },
    roofTrim: (q, d) => { const { S, mx, c, z0, z1 } = d; if (c.my === 1 && (mx === -1 || mx === -4)) aircon(q, S, (z0 + z1) / 2); if (c.my === 2 && mx === -3) { knob(q, 'roof-vent', S.roof(.45, (z0 + z1) / 2).add(V(0, .04, 0)), [.2, .05, .2], .02, WHITE); } if (mx <= -2 && mx >= -5 && c.my === 2) rolled(q, S, z0 + .01, z1 - .01, [mx === -2, mx === -5], flat(0xb5622c)); if (c.my === 0 && mx <= -4) { rod(q, 'rack', S.roof(-.82, z0).add(V(0, .16, 0)), S.roof(-.82, z1 - .04).add(V(0, .16, 0)), .03, CHROME); rod(q, 'rack-foot', S.roof(-.82, z1 - .1), S.roof(-.82, z1 - .1).add(V(0, .16, 0)), .03, CHROME); } },
  }],
});

const GRIME = (seed, base = '#8d8468') => { const r = rng(seed); return (ctx, x, y, w, h) => { ctx.fillStyle = base; ctx.fillRect(x, y, w, h); for (let i = 0; i < (w * h) / 12; i++) { ctx.fillStyle = ['#6b5a3e', '#7a6b4a', '#99906f', '#5d5238'][Math.floor(r() * 4)]; ctx.fillRect(x + Math.floor(r() * w), y + Math.floor(r() * h), 1 + Math.floor(r() * 2), 1 + Math.floor(r() * 4)); } }; };
const PLY = flat(0x9a7a4c);
/** A window boarded up from outside. */
const boarded = (q, S, s, z0, z1, y0, y1, seed) => { const r = rng(seed); pane(q, S, s, z0, z1, y0, y1); for (let i = 0; i < 3; i++) { const y = lerp(y0, y1, (i + .5) / 3), t = (r() - .5) * .12, h = .09; onSide(q, S, s, 'board', [[z0 - .05, y - h - t], [z1 + .05, y - h + t], [z1 + .05, y + h + t], [z0 - .05, y + h - t]], .035, PLY); } };
const methlab = road('methlab', 'Drug lab motorhome', FILE, {
  ...homeRun, paints: { '*': 0xb9ae8e }, axles: { 1: -1.70, [-4]: 3.48, [-5]: 4.62 }, wheel: { kind: 'steel', r: .45, w: .15 }, spots: { '0,0': [-1, -.78], '0,2': [1, -.78] },
  lamp: (f, s) => { f.round(s * 1.14, 1.0, .13, .04, STEEL); f.disc('indicator', s * 1.42, 1.0, .055, -.02, .03, amber(f)); },
  sections: [{
    ...coach(-2.90, 6.90, { h: 2.78, W: 1.60, belt: 1.36, slope: .5 }), TOP: 1.36, crownRoof: .22, roofPow: 2.6, sec: [[.93, 0], [1, .2], [1, .85], [.985, 1]], cuts: { ...rows(6, 0), 1: -2.3, 0: -1.12, [-4]: 2.86, [-5]: 4.05, [-6]: 5.24 },
    prow: (f) => { f.bar('grille', [-.74, .74], [.86, 1.12], .014, RAIL, { ease: .03, metal: true }).slats('slat', [-.7, .7], [.88, 1.10], 5, .028, STEEL, .3); f.bar('patch', [.2, .62], [.76, .98], .03, GRIME('nose', '#7a6a50'), { ease: .008 }); },
    ...wrapBumper(STEEL, { metal: true }), stern: cornerLamps([1.36, 1.52], [.84, 1.30]),
    trim: (q, d) => {
      const { S, s, a, b, mx } = d; stripe(q, S, s, a, b, S.SILL + .01, .72, GRIME(`g${mx},${s}`), .006); stripe(q, S, s, a, b, 1.02, 1.12, flat(0x5f7a72), .008); stripe(q, S, s, a, b, 1.15, 1.18, flat(0x5f7a72), .008); if (mx === 0 || (mx === -2 && s > 0)) steps(q, S, s, a, b);
      // Streaks of what was poured out of the windows.
      if (mx === -5 && s < 0 && !q.broken) for (const [z, w, y, c] of [[a + .25, .06, .8, 0x4f6b3a], [a + .42, .09, .7, 0x7a8a3a], [a + .62, .05, .9, 0x3a4a30]]) onSide(q, S, s, 'streak', [[z - w * .6, y], [z + w * .6, y], [z + w, 1.36], [z - w, 1.36]], .014, flat(c));
      if (mx === -3) onSide(q, S, s, 'patch', [[a + .2, .60], [b - .3, .64], [b - .26, .98], [a + .24, .94]], .02, GRIME('p' + s, '#6d6a64'), METAL);
    },
    wallTrim: (q, d) => { const { S, s, a, b, mx } = d; if (mx === -1 || (mx === -2 && s > 0)) return; if (mx === -6) { const v = S.wall(s, (a + b) / 2, 2.1); drum(q, 'exhaust', 'x', v.clone().add(V(s * .06, 0, 0)), .16, .14, 12, STEEL, METAL); drum(q, 'exhaust-fan', 'x', v.add(V(s * .135, 0, 0)), .13, .02, 6, BLACK); return; } boarded(q, S, s, a + .12, b - .12, 1.64, 2.24, `w${mx},${s}`); },
    fittings: doorBits,
    endTrim: (q, { S, end, c, u0, u1 }) => { if (end > 0 && c.my === 0) ladder(q, S, (u0 + u1) / 2 * S.EDGE, 1.0, S.rail(0) + .2, S.REAR + .1); },
    // Stove pipes and a tarpaulin over a leak.
    roofTrim: (q, { S, mx, c, z0, z1 }) => {
      const z = (z0 + z1) / 2; if (c.my === 0 && (mx === -4 || mx === -5)) { const v = S.roof(-.5, z); drum(q, 'pipe', 'y', v.clone().add(V(0, .28, 0)), .07, .6, 9, STEEL, METAL); drum(q, 'pipe-hood', 'y', v.add(V(0, .62, 0)), .14, .09, 9, RAIL, METAL, .05); }
      if (mx === -2 && Math.abs(c.my - 1) === 1 && !q.broken) { const s = c.my - 1; q.sheet('tarp', [z0 + .08, z, z1 - .06].map((zz) => [.06, .4, .8].map((u) => S.roof(s * u, zz).add(V(0, .02 + (zz === z ? .015 : 0), 0)))), V(0, 1, 0), flat(0x2f5f94), { back: null }); }
      if (mx === -3 && c.my === 1) knob(q, 'vent', S.roof(0, z).add(V(0, .08, 0)), [.3, .1, .3], .03, STEEL, METAL);
    },
  }],
});

const swoosh = (at, h, k = .5) => [(z) => at + Math.sin((z + 1) * k) * .16, (z) => at + h * (.65 + .35 * Math.sin((z + 2.4) * k * .9)) + Math.sin((z + 1) * k) * .16];
const luxrv = road('luxrv', 'Luxury motorhome', FILE, {
  ...homeRun, paints: { '*': 0xd9cfb8 }, wheel: { kind: 'truck', r: .48, w: .17 }, axles: { 1: -1.16, [-7]: 6.38, [-8]: 7.56 }, dash: { drop: .34, z: -1.10, reach: .26, console: false, big: 1.15, tilt: -.7 }, spots: { '0,0': [-1, -.52], '0,2': [1, -.52] },
  mirror: truckMirror({ y: .55, h: .24, z: .12, chrome: true }),
  lamp: (f, s) => { const a = (p, r) => (s < 0 ? [-r, -p] : [p, r]); f.poly('housing', [[.78, .86], [1.48, .92], [1.46, 1.16], [.90, 1.08]].map(([x, y]) => [s * x, y]), .016, BLACK); f.lens('lens', a(.98, 1.18), [.90, 1.08], .03); f.lens('lens', a(1.22, 1.38), [.92, 1.10], .03); f.lens('indicator', a(1.40, 1.46), [.94, 1.12], .03, AMBER); },
  sections: [{
    ...coach(-1.97, 9.94, { h: 3.18, W: 1.66, belt: 1.46, slope: .5 }), sec: [[.95, 0], [1, .15], [1, 1]], edge: 1, crownRoof: .09, cuts: { ...rows(9, 0), 0: -.72, [-1]: .16, [-2]: 1.0, [-7]: 5.8, [-8]: 6.97, [-9]: 8.14 }, ring: BLACK,
    prow: (f) => { f.poly('grille', [[-.62, .72], [.62, .72], [.52, 1.0], [-.52, 1.0]], .014, BLACK).slats('slat', [-.54, .54], [.76, .98], 3, .026, CHROME, .25); f.disc('badge', 0, 1.18, .09, -.02, .02, CHROME, METAL); f.pair('brow', [.02, 1.66], [1.38, 1.44], .008, BLACK, { ease: .002 }); },
    ...wrapBumper(COAT), stern: (f) => { cornerLamps([1.42, 1.58], [.90, 1.70])(f); f.bar('engine-grille', [-.9, .9], [.92, 1.30], .012, BLACK, { ease: .012 }).slats('slat', [-.88, .88], [.94, 1.28], 6, .022, RAIL, .4); },
    trim: (q, d) => { wave(q, d, ...swoosh(.92, .34), flat(0x3a2c24)); wave(q, d, ...swoosh(1.22, .10, .55), flat(0xa87838)); stripe(q, d.S, d.s, d.a, d.b, d.S.SILL + .01, d.S.SILL + .08, CHROME, .008); if (d.mx === -2 && d.s > 0) steps(q, d.S, d.s, d.a, d.b); if (d.mx <= -3 && d.mx >= -5) onSide(q, d.S, d.s, 'hatch', [[d.a + .04, .62], [d.b - .04, .62], [d.b - .04, .80], [d.a + .04, .80]], .01, BLACK); },
    wallTrim: (q, d) => { const { S, s, a, b, mx } = d; stripe(q, S, s, a, b, S.rail(5) - .14, S.rail(5) - .06, flat(0x3a2c24), .008); if (mx === -1 || (mx === -2 && s > 0)) return; pane(q, S, s, a + .06, b - .06, mx === -2 || mx === -9 ? 2.1 : 1.72, 2.64, { rim: BLACK, glass: 0x222b30 }); },
    fittings: doorBits,
    endTrim: (q, { S, end, u0, u1, c }) => { if (end > 0 && !q.broken) { q.bar('rear-pane', [u0 * S.EDGE, u1 * S.EDGE], [1.86, 2.58], [S.REAR - .01, S.REAR + .012], flat(0x222b30), { ease: .004 }); if (c.my === 1) q.bar('camera', [-.08, .08], [2.76, 2.84], [S.REAR - .02, S.REAR + .08], TRIM, { ease: .01 }); } },
    roofTrim: (q, { S, mx, c, z0, z1 }) => { const z = (z0 + z1) / 2; if (c.my === 1 && (mx === -2 || mx === -6)) aircon(q, S, z, 0, [.46, .11, .56]); if (mx <= -3 && mx >= -6 && c.my === 2) rolled(q, S, z0 + .01, z1 - .01, [mx === -3, mx === -6], flat(0x3a2c24)); if (c.my === 0 && mx === -4) { const v = S.roof(-.45, z); drum(q, 'dome-foot', 'y', v.clone().add(V(0, .04, 0)), .24, .08, 14, WHITE); drum(q, 'dome', 'y', v.clone().add(V(0, .18, 0)), .24, .2, 14, WHITE, {}, .13); drum(q, 'dome', 'y', v.add(V(0, .30, 0)), .13, .05, 14, WHITE, {}, .04); } },
  }],
});

const survrv = road('survrv', "Survivor's motorhome", FILE, {
  ...homeRun, paints: { '*': 0x59604a }, wheel: { kind: 'terrain', r: .52, w: .18 }, floor: .82, axles: { 1: -1.14, [-7]: 6.30, [-8]: 7.58 }, dash: { drop: .34, z: -1.10, reach: .26, console: false, big: 1.15, tilt: -.7 }, spots: { '0,0': [-1, -.52], '0,1': [0, -.5], '0,2': [1, -.52] },
  mirror: truckMirror({ y: .5, h: .22, z: .12 }),
  lamp: (f, s) => { f.bar('housing', s < 0 ? [-1.42, -.86] : [.86, 1.42], [.90, 1.16], .02, BLACK, { ease: .015 }); for (const d of [-.13, .13]) f.round(s * 1.14 + d, 1.03, .1, .035, STEEL); for (const d of [-.24, -.08, .08, .24]) f.bar('guard', [s * 1.14 + d - .01, s * 1.14 + d + .01], [.88, 1.18], .09, RAIL, { ease: .003, metal: true, depth: 0 }); },
  sections: [{
    ...coach(-1.97, 9.94, { h: 3.06, W: 1.64, belt: 1.48, slope: .36 }), SILL: .58, ARCH: .63, sec: [[.96, 0], [1, .1], [1, 1]], edge: 1, ring: RAIL, curvy: false, post: .10, cuts: { ...rows(9, 0), 0: -.66, [-1]: .18, [-2]: 1.02, [-7]: 5.64, [-8]: 6.94, [-9]: 8.24 },
    prow: (f) => { f.bar('grille', [-.66, .66], [.80, 1.18], .014, BLACK, { ease: .015 }).teeth('mesh', [-.64, .64], [.82, 1.16], 9, .03, RAIL, .2).slats('mesh', [-.64, .64], [.82, 1.16], 3, .034, RAIL, .14); },
    bumper: (f) => { f.wrap('bumper', [.46, .74], .14, RAIL, { ease: .025, metal: true, len: .3 }); for (const x of [-1.2, -.72, -.24, .24, .72, 1.2]) f.disc('spike', x, .60, .055, .12, .42, STEEL, { sides: 5, r1: .004, metal: true }); },
    stern: cornerLamps([1.40, 1.56], [.92, 1.40]), tailBumper: (f) => f.bar('bumper', [-1.58, 1.58], [.50, .72], .14, RAIL, { ease: .02, metal: true }).plate(.56, .15),
    trim: (q, d) => { const { S, s, a, b, mx } = d; if (mx <= -2 && mx >= -6) onSide(q, S, s, 'plate', [[a + .03, .66], [b - .03, .66], [b - .03, 1.40], [a + .03, 1.40]], .03, mx % 2 ? COAT : GRIME(`s${mx},${s}`, '#6d6a64')); for (const z of [a + .1, b - .1]) for (const y of [.72, 1.34]) if (mx <= -2 && mx >= -6) knob(q, 'bolt', S.wall(s, z, y).add(V(s * .035, 0, 0)), [.012, .022, .022], .006, STEEL, METAL); if (mx === 0 || (mx === -2 && s > 0)) steps(q, S, s, a, b); },
    wallTrim: (q, d) => { const { S, s, a, b, mx } = d; if (mx === -1 || (mx === -2 && s > 0)) { if (s < 0 || mx === -1) onSide(q, S, s, 'plate', [[a + .1, 1.6], [b - .1, 1.6], [b - .1, 2.7], [a + .1, 2.7]], .02, GRIME(`w${mx},${s}`, '#5d5f55')); return; } if (mx <= -6) { onSide(q, S, s, 'slit', [[a + .16, 2.2], [b - .16, 2.2], [b - .16, 2.42], [a + .16, 2.42]], .012, BLACK); onSide(q, S, s, 'slit-lid', [[a + .12, 2.44], [b - .12, 2.44], [b - .12, 2.62], [a + .12, 2.62]], .05, RAIL, METAL); } },
    fittings: doorBits,
    endTrim: (q, { S, end, c, u0, u1 }) => { if (end > 0 && c.my === 0) ladder(q, S, (u0 + u1) / 2 * S.EDGE, 1.1, S.rail(0) + .26, S.REAR + .1); if (end > 0 && c.my === 2) for (const y of [1.2, 1.62]) { knob(q, 'jerrycan', V((u0 + u1) / 2 * S.EDGE, y + .16, S.REAR + .1), [.2, .17, .085], .03, flat(y < 1.5 ? 0x8a2f24 : 0x4c5a38)); q.bar('can-rail', [(u0 + u1) / 2 * S.EDGE - .24, (u0 + u1) / 2 * S.EDGE + .24], [y + .06, y + .10], [S.REAR, S.REAR + .2], RAIL, { ease: .006, metal: true }); } },
    // A fence of rails and stowage round the roof.
    roofTrim: (q, d) => { const { S, mx, c, z0, z1, us } = d; if (mx === 1) return; const z = (z0 + z1) / 2; for (const u of us) if (Math.abs(u) > .95) { const s = Math.sign(u), at = (zz, h) => S.roof(s * .94, zz).add(V(0, h, 0)); rod(q, 'fence', at(z0, .34), at(z1, .34), .035, RAIL); rod(q, 'fence', at(z0, .18), at(z1, .18), .025, RAIL); rod(q, 'fence-post', at(z, 0), at(z, .36), .035, RAIL); } if (mx === -3 && c.my === 0 && !q.broken) { knob(q, 'crate', S.roof(-.5, z).add(V(0, .16, 0)), [.3, .15, .36], .02, flat(0x7a6a48)); } if (mx === -3 && c.my === 2 && !q.broken) knob(q, 'tarp', S.roof(.5, z).add(V(0, .13, 0)), [.32, .13, .38], .08, flat(0x4c5a38)); if (mx === -5 && c.my === 0) spareFlat(q, S.roof(-.5, z).add(V(0, .12, 0))); },
  }],
});
/** A wheel lying on a roof. */
function spareFlat(q, v) { drum(q, 'spare', 'y', v, .42, .2, 14, flat(0x1b1b1d)); drum(q, 'spare-rim', 'y', v.clone().add(V(0, .02, 0)), .22, .18, 10, STEEL, METAL); }

// --- buses -------------------------------------------------------------------------------------------------

/** Draws without the bends of the nose and tail. */
const square = (q, S, draw) => { const keep = q.warp; q.warp = (v) => { v.x += S.cx; return v; }; draw(); q.warp = keep; };
/** What the front of a bus says it is. */
const headSign = (text, ink = '#e8a43a') => (q, { S, brow, c, mx }) => {
  if (!brow || mx < 0 || q.broken) return;
  if (c.my === 1) square(q, S, () => { q.box('sign-box', [S.cx - .86, S.rail(S.WIND) - .02, S.WIND - .14, S.cx + .86, S.rail(S.WIND) + .26, S.WIND + .3], .03, BLACK); picture(q, 'sign', [[.78, 0], [-.78, 0], [-.78, 1], [.78, 1]].map(([x, t]) => V(x, S.rail(S.WIND) + .02 + t * .19, S.WIND - .145)), lettering(text, ink, { bg: '#0d0e10', k: .86 }), 90); });
};
const busRun = { floor: .78, axles: { 1: -1.66, [-8]: 7.40, [-9]: 8.60 }, wheel: { kind: 'truck', r: .48, w: .17 }, mirror: truckMirror({ y: .55, h: .24, z: .1 }), dash: { drop: .34, z: -1.42, reach: .28, console: false, big: 1.25, tilt: -.8, half: 1.4 }, spots: { '0,0': [-1, -.84] } };
/** The rack for bicycles folded out before the nose. */
const bikeRack = (r) => { const S = r.sections[0].S; r.mys.forEach((my, i) => r.slot(S, 'rack', 2, my)('rack', ['bike_rack'], (q) => { const n = r.mys.length, a = lerp(-1.1, 1.1, i / n), b = lerp(-1.1, 1.1, (i + 1) / n), z = S.FRONT; for (const d of [.2, .42, .62]) q.bar('rack', [a, b], [.62, .66], [z - d - .02, z - d + .02], STEEL, { ease: .006, metal: true }); if (i === 1 || i === 3) q.bar('rack-arm', [(a + b) / 2 - .03, (a + b) / 2 + .03], [.60, .64], [z - .64, z + .05], RAIL, { ease: .006, metal: true }); if (i === 0 || i === 4) { const x = i ? b : a; rod(q, 'rack-hoop', V(x, .64, z - .62), V(x, 1.02, z - .42), .03, STEEL); rod(q, 'rack-hoop', V(x, 1.02, z - .42), V(x, .64, z - .2), .03, STEEL); } }, ANY)); };
const busTail = { stern: (f) => { cornerLamps([1.40, 1.56], [.86, 1.32])(f); f.bar('engine-lid', [-1.0, 1.0], [.80, 1.26], .012, COAT, { ease: .015 }).slats('slat', [-.9, .9], [.86, 1.12], 5, .022, BLACK, .45); } };
const bus = road('bus', 'City bus', FILE, {
  ...busRun, paints: { '*': 0xdfe2e0 }, lamp: boxLamp([.92, 1.50], [.88, 1.10], .72, TRIM), extra: bikeRack,
  sections: [{
    ...coach(-2.95, 11.92, { h: 2.98, belt: 1.44 }), ...busTail, ...wrapBumper(TRIM), cuts: { ...rows(12, 0), 1: -2.3, 0: -1.04, [-8]: 6.82, [-9]: 8.0, [-10]: 9.2 }, tailPost: .06,
    prow: (f) => { f.bar('band', [-1.66, 1.66], [.78, 1.16], .006, f.broken ? COAT : flat(0x2f5c86), { ease: .002 }); f.bar('vent', [-.6, .6], [.84, .94], .016, BLACK, { ease: .006 }); f.disc('badge', 0, 1.27, .08, -.02, .02, CHROME, METAL); },
    trim: (q, d) => { stripe(q, d.S, d.s, d.a, d.b, .58, 1.16, flat(0x2f5c86), .008); stripe(q, d.S, d.s, d.a, d.b, 1.18, 1.23, flat(0xe0a544), .008); if (d.mx === -3 || d.mx === -4 || d.mx === -5) banner(q, d, [2.1, 5.0], [.76, 1.08], lettering('METRO TRANSIT', '#e4e4df', { k: .9 })); },
    fittings: (q, d) => { if (d.doorish) { doorBits(q, d); const z = (d.a + d.b) / 2; q.skin('door-split', [[[-.012, .56], [.012, .56], [.012, 1.42], [-.012, 1.42]].map(([o, y]) => d.S.wall(d.s, z + o, y).add(V(d.s * .012, 0, 0)))], V(d.s, 0, 0), BLACK, { back: null }); } },
    roofTrim: (q, d) => { headSign('12  DOWNTOWN')(q, d); const { S, mx, c, z0, z1 } = d, z = (z0 + z1) / 2; if (c.my === 1 && (mx === -4 || mx === -9)) aircon(q, S, z, 0, [.62, .13, .78]); if (c.my === 1 && (mx === -2 || mx === -6)) knob(q, 'escape-hatch', S.roof(0, z).add(V(0, .03, 0)), [.32, .04, .32], .015, WHITE); },
  }],
});

const tourbus = road('tourbus', 'Tour bus', FILE, {
  ...busRun, paints: { '*': 0x2a2230 }, axles: { 1: -1.66, [-6]: 5.52, [-7]: 6.70, [-11]: 9 }, wheelAt: { [-11]: { skip: true } },
  lamp: (f, s) => { const a = (p, r) => (s < 0 ? [-r, -p] : [p, r]); f.bar('housing', a(.92, 1.54), [.84, 1.08], .02, BLACK, { ease: .015 }); f.lens('lens', a(.95, 1.16), [.865, 1.055], .034); f.lens('lens', a(1.19, 1.38), [.865, 1.055], .034); f.lens('indicator', a(1.41, 1.52), [.865, 1.055], .034, AMBER); },
  extra: (r) => spare(r, -11, -1, [r.cx - .95, 1.62, r.sections[0].S.REAR + .14], -Math.PI / 2, ['wheel', 'wheel_wide', 'wheel_wide_or', 'wheel_armor', 'wheel_slick'], 'truck', { r: .44, w: .13 }, -.16),
  sections: [{
    ...coach(-2.95, 11.92, { h: 3.32, W: 1.68, belt: 1.72, slope: .55 }), ...busTail, ...wrapBumper(COAT), sec: [[.95, 0], [1, .12], [1, 1]], edge: 1, ring: BLACK, cuts: { ...rows(12, 0), 1: -2.3, 0: -1.04, [-6]: 4.94, [-7]: 6.12, [-8]: 7.3 },
    prow: (f) => { f.pair('band', [0, 1.68], [1.34, 1.40], .008, f.broken ? COAT : flat(0xc9a03a), { ease: .002 }); f.bar('grille', [-.62, .62], [.80, .98], .014, BLACK, { ease: .02 }).slats('slat', [-.6, .6], [.82, .96], 2, .026, CHROME, .3); },
    trim: (q, d) => { wave(q, d, (z) => .86 + Math.sin(z * .45) * .14, (z) => 1.12 + Math.sin(z * .45 + .5) * .2, flat(0xa8323a)); wave(q, d, (z) => 1.20 + Math.sin(z * .45 + .5) * .2, (z) => 1.27 + Math.sin(z * .45 + .6) * .2, flat(0xc9a03a)); if (d.mx <= -2 && d.mx >= -4) onSide(q, d.S, d.s, 'locker', [[d.a + .04, .58], [d.b - .04, .58], [d.b - .04, .84], [d.a + .04, .84]], .01, COAT); },
    wallTrim: (q, d) => { const { S, s, a, b } = d; if (!q.broken) stripe(q, S, s, a, b, S.belt(a) + .06, S.rail(2) - .14, flat(0x15171b), .006); const w = s < 0 ? [1.2, 4.8] : [3.4, 7.4]; banner(q, d, w, [1.98, 2.86], twoLines('ROAD KINGS', 'WORLD TOUR', '#c9a03a', '#d9d6c4')); },
    fittings: doorBits,
    roofTrim: (q, { S, mx, c, z0, z1 }) => { const z = (z0 + z1) / 2; if (c.my === 1 && (mx === -2 || mx === -8)) aircon(q, S, z, 0, [.6, .12, .7]); if (c.my === 0 && mx === -5) { const v = S.roof(-.4, z); drum(q, 'dome', 'y', v.clone().add(V(0, .1, 0)), .26, .2, 14, WHITE, {}, .16); drum(q, 'dome', 'y', v.add(V(0, .23, 0)), .16, .06, 14, WHITE, {}, .04); } },
  }],
});

// The bonneted buses: a lorry's nose, then the long body.
const bonnet = {
  ...coach(-2.95, 8.90, { h: 2.98, belt: 1.50 }), COWL: -1.72, WIND: -1.42, rail: [[-1.42, 2.86], [-.8, 2.98], [8.87, 2.98]], belt: [[-2.95, 1.26], [-2.4, 1.40], [-1.72, 1.50], [8.9, 1.50]], wide: [[-2.95, .74], [-2.2, .80], [-1.80, .87], [-1.44, .995], [-1.2, 1]], crownRoof: .24, roofPow: 2.6, crownDeck: .10, TOP: 1.50,
  nose: { from: -2.3, bow: .16, taper: .08, lean: [[.5, .04], [1, 0], [1.3, .05]] }, cuts: { ...rows(8, 0), 1: -2.15, 0: -1.24, [-5]: 3.84, [-6]: 5.06 }, hoodU: .78, glassU: .62, tailOpen: 'side',
};
const bonnetRun = { floor: .82, axles: { 1: -2.12, [-5]: 4.45 }, wheel: { kind: 'truck', r: .49, w: .17 }, mirror: truckMirror({ y: .3, h: .22, z: .1 }), dash: { drop: .34, z: -1.10, big: 1.2, tilt: -.6, console: false } };
const nosePiece = {
  prow: (f) => f.bar('grille-rim', [-.62, .62], [.80, 1.20], .02, CHROME, { ease: .03, metal: true }).bar('grille', [-.58, .58], [.84, 1.16], .03, BLACK, { ease: .012 }).slats('slat', [-.56, .56], [.85, 1.15], 5, .044, CHROME, .25),
};
const noseLamp = (f, s) => { f.round(s * .90, 1.0, .125, .05); f.disc('indicator', s * 1.10, 1.0, .055, -.02, .03, amber(f)); };
const YEL = '#e8a51e';
const schoolbus = road('schoolbus', 'School bus', FILE, {
  ...bonnetRun, paints: { '*': 0xe8a51e }, lamp: noseLamp,
  sections: [{
    ...bonnet, ...nosePiece, ...wrapBumper(BLACK), stern: (f) => { f.discs('tail-light', 1.30, 1.10, .12, -.02, .03, red(f)); f.discs('indicator', 1.30, .84, .09, -.02, .03, amber(f)); },
    // Black rub rails along the yellow, the name over the screen, lamps in the corners.
    trim: (q, d) => { const { S, s, a, b, mx, roofed } = d; for (const y of [.72, 1.0, 1.36]) stripe(q, S, s, a, b, y, y + .055, BLACK, .016); if (roofed && mx <= -1 && mx >= -7) banner(q, d, [1.2, 6.0], [1.10, 1.32], lettering('DISTRICT 9', '#17181a', { k: .95 })); if (mx === 0 && s < 0) { const v = S.wall(s, a + .5, 1.20); knob(q, 'stop-arm', v.clone().add(V(s * .05, 0, 0)), [.05, .03, .06], .01, STEEL, METAL); drum(q, 'stop', 'x', v.clone().add(V(s * .10, 0, 0)), .22, .02, 8, WHITE); drum(q, 'stop', 'x', v.clone().add(V(s * .10, 0, 0)), .20, .03, 8, q.broken ? STEEL : RED); if (!q.broken) picture(q, 'stop-word', [[.17, -.07], [-.17, -.07], [-.17, .07], [.17, .07]].map(([z, y]) => v.clone().add(V(s * .118, y, -z))), lettering('STOP', '#ffffff', { k: 1 }), 120, { cutout: true }); } },
    roofTrim: (q, d) => {
      const { S, mx, c, brow, stern, z0, z1 } = d, z = (z0 + z1) / 2;
      for (const [on, end, zz] of [[brow, -1, S.WIND], [stern, 1, S.BACK]]) if (on && c.my === 1) square(q, S, () => {
        const y = S.rail(zz) + .02, at = zz + end * .02; q.box('sign-box', [S.cx - 1.0, y, Math.min(at, at - end * .22), S.cx + 1.0, y + .28, Math.max(at, at - end * .22)], .03, COAT, { tint: true });
        if (!q.broken) picture(q, 'sign', [[-.56, .05], [.56, .05], [.56, .24], [-.56, .24]].map(([x, h]) => V(end * x, y + h, at + end * .006)), lettering('SCHOOL BUS', '#17181a', { bg: YEL, k: .95 }), 90);
        for (const x of [-.86, -.68, .68, .86]) { drum(q, 'lamp-ring', 'z', V(x, y + .14, at + end * .005), .085, .03, 12, BLACK); if (!q.broken) drum(q, 'flasher', 'z', V(x, y + .14, at + end * .02), .065, .03, 12, Math.abs(x) > .8 ? RED : AMBER); }
      });
      if (c.my === 1 && (mx === -2 || mx === -6)) knob(q, 'escape-hatch', S.roof(0, z).add(V(0, .03, 0)), [.32, .04, .32], .015, WHITE);
      // Pressed ribs over the roof, on its facets.
      if (!brow && !q.broken) q.sheet('rib', [.05, .10].map((dz) => d.us.map((u) => S.roof(u, z0 + dz).add(V(0, .006, 0)))), V(0, 1, 0), flat(0xc98d12), { back: null });
    },
    fittings: (q, d) => { if (d.doorish) doorBits(q, d); },
  }],
});
const prisonbus = road('prisonbus', 'Prison bus', FILE, {
  ...bonnetRun, paints: { '*': 0x9aa3a8 }, lamp: noseLamp,
  sections: [{
    ...bonnet, ...nosePiece, ...wrapBumper(RAIL, { metal: true }), stern: cornerLamps([1.36, 1.52], [.86, 1.32]), ring: RAIL, crownRoof: .16, roofPow: 3.2,
    trim: (q, d) => { const { S, s, a, b, mx } = d; stripe(q, S, s, a, b, .66, 1.12, flat(0x26313f), .008); stripe(q, S, s, a, b, 1.15, 1.19, flat(0xd9772b), .008); if (mx <= -1 && mx >= -7) banner(q, d, [.4, 3.7], [1.22, 1.46], lettering('STATE CORRECTIONS', '#26313f', { k: .95 })); },
    roofTrim: (q, d) => { headSign('NOT IN SERVICE')(q, d); const { S, mx, c, z0, z1 } = d, z = (z0 + z1) / 2; if (c.my === 1 && (mx === -3 || mx === -6)) knob(q, 'vent', S.roof(0, z).add(V(0, .06, 0)), [.34, .08, .34], .02, STEEL, METAL); if (mx === 0 && Math.abs(c.my - 1) === 1 && !q.broken) { const s = c.my - 1, v = S.roof(s * .62, z0 + .5); knob(q, 'bar-foot', v.clone().add(V(0, .03, 0)), [.26, .03, .09], .01, TRIM); knob(q, 'bar-light', v.add(V(0, .10, 0)), [.25, .05, .1], .03, s < 0 ? flat(0x2456b8) : RED); } },
    fittings: (q, d) => { if (d.doorish) doorBits(q, d); },
  }],
});

export const BUSES = [rv, methlab, luxrv, survrv, bus, tourbus, schoolbus, prisonbus];
