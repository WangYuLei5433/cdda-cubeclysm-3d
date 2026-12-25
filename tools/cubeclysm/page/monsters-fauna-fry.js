// Fish and crustacean larvae: glassy bodies a few centimetres long, with big eyes, a yolk sac, a spine
// and gut showing through, one fin fold round the tail and the first hints of the grown animal.
import { V, blob, chain, flat, fur, ink, limb, picture, plain, plate, shade, sides, warp, wrap } from './monsters-fauna-kit.js';

const GLASS = { glass: true };
// tint: the glassy flesh; ink: pigment cells; marks: [kind, count]; yolk: [colour, size, place along the body];
// deep/long: body proportions; eye: radius; tail: 'round' | 'fork' | 'point'; hint: what the species already shows.
const larvae = {
  brown_trout: { tint: 0xd9c59a, ink: 0x5b3e24, marks: ['parr', 8], yolk: [0xe9913c, .070, .33], eye: .040, deep: .062, hint: 'red' },
  brook_trout: { tint: 0xc7cda6, ink: 0x3a4630, marks: ['parr', 7], yolk: [0xe8a540, .062, .34], eye: .038, deep: .058, hint: 'worm' },
  lake_trout: { tint: 0xc6cfd0, ink: 0x55616a, marks: ['parr', 10], yolk: [0xd9b45a, .058, .33], eye: .036, deep: .052, tail: 'fork' },
  rainbow_trout: { tint: 0xc9d8b8, ink: 0x4c5a40, marks: ['dots', 26], yolk: [0xf0a050, .048, .34], eye: .038, deep: .060, hint: 'pink' },
  salmon: { tint: 0xd6cdc2, ink: 0x4a4a55, marks: ['parr', 11], yolk: [0xf27a2e, .088, .32], eye: .041, deep: .060 },
  kokanee_salmon: { tint: 0xd8cfd4, ink: 0x5a4a55, marks: ['parr', 9], yolk: [0xee5a3a, .076, .32], eye: .043, deep: .054, hint: 'silver' },
  whitefish: { tint: 0xdfe3dc, ink: 0x6d7468, marks: ['back', 9], yolk: [0xe9d58a, .034, .30], eye: .034, deep: .040, long: 1.15 },
  whitefish_round: { tint: 0xdcd8c4, ink: 0x7a6d4a, marks: ['lateral', 12], yolk: [0xe2c878, .040, .32], eye: .030, deep: .044, long: 1.18 },
  lbass: { tint: 0xc4cda0, ink: 0x2c3626, marks: ['stripe', 1], yolk: [0xd5b85a, .052, .30], eye: .044, deep: .078 },
  sbass: { tint: 0x5f5a4c, ink: 0x1f1c18, marks: ['dots', 34], yolk: [0xc79a4a, .056, .30], eye: .044, deep: .082, hint: 'tricolour' },
  pbass: { tint: 0xd3dcd9, ink: 0x3f4a4c, marks: ['lateral', 14], yolk: [0xd6cf96, .044, .26], eye: .040, deep: .056 },
  perch: { tint: 0xdfd490, ink: 0x55562c, marks: ['bars', 7], yolk: [0xe6d070, .036, .30], eye: .040, deep: .058 },
  walleye: { tint: 0xd9d6a8, ink: 0x6b6236, marks: ['back', 7], yolk: [0xe2c054, .046, .28], eye: .058, deep: .052, iris: 0xe6ece2, hint: 'jaw' },
  sunfish: { tint: 0xc9c79c, ink: 0x3a4030, marks: ['bars', 6], yolk: [0xd9c06a, .046, .33], eye: .046, deep: .090, long: .84, tail: 'round' },
  pumpkinseed: { tint: 0xe2c188, ink: 0x8a5a30, marks: ['dots', 18], yolk: [0xf0902e, .052, .34], eye: .044, deep: .098, long: .86, hint: 'cheek' },
  bluegill: { tint: 0xb9cbd0, ink: 0x35505e, marks: ['bars', 8], yolk: [0xd8b87a, .046, .34], eye: .043, deep: .104, long: .86 },
  redbreast: { tint: 0xe0b9a0, ink: 0x8f3f2c, marks: ['dots', 14], yolk: [0xe85a34, .054, .34], eye: .042, deep: .092, long: .88 },
  green_sunfish: { tint: 0xb4d0b4, ink: 0x2f6a5c, marks: ['dots', 22], yolk: [0xe0cb60, .046, .32], eye: .042, deep: .084, long: .92, hint: 'mouth' },
  rock_bass: { tint: 0xbfb48a, ink: 0x3a321e, marks: ['blotch', 7], yolk: [0xc9a24c, .050, .32], eye: .048, deep: .092, long: .90, iris: 0xd8352c },
  calico_bass: { tint: 0xd5dccf, ink: 0x2c342c, marks: ['dots', 40], yolk: [0xd6d096, .036, .30], eye: .044, deep: .086, long: .92, hint: 'tallfin' },
  warmouth: { tint: 0xc3a677, ink: 0x46301c, marks: ['blotch', 9], yolk: [0xb9843a, .054, .32], eye: .042, deep: .090, long: .90, hint: 'mouth' },
  bullhead: { tint: 0x4c4338, ink: 0x17130f, marks: ['dots', 30], yolk: [0xc9b060, .062, .30], eye: .024, deep: .062, wide: 1.7, tail: 'round', hint: 'barbels' },
  bullhead_yellow: { tint: 0xc9b25e, ink: 0x5b4a1e, marks: ['back', 8], yolk: [0xf0d860, .068, .30], eye: .024, deep: .064, wide: 1.6, tail: 'round', hint: 'barbels' },
  channel_catfish: { tint: 0xb6bcc0, ink: 0x3b444a, marks: ['dots', 9], yolk: [0xe8c85c, .058, .28], eye: .025, deep: .052, wide: 1.5, tail: 'fork', long: 1.1, hint: 'barbels' },
  white_catfish: { tint: 0xeceae2, ink: 0x8d9296, marks: ['back', 5], yolk: [0xf2e5a0, .064, .28], eye: .024, deep: .062, wide: 2.0, tail: 'fork', hint: 'barbels' },
  pike: { tint: 0xc4c98c, ink: 0x45502c, marks: ['bars', 11], yolk: [0xd9c05c, .034, .40], eye: .032, deep: .042, long: 1.30, hint: 'snout' },
  pickerel: { tint: 0xb9c078, ink: 0x33401e, marks: ['chain', 9], yolk: [0xc9b84c, .032, .40], eye: .032, deep: .044, long: 1.22, hint: 'snout' },
  pickerel_american: { tint: 0xc9b27c, ink: 0x3f3418, marks: ['bars', 14], yolk: [0xc99a48, .036, .38], eye: .036, deep: .052, long: 1.06, hint: 'snout' },
  muskellunge: { tint: 0xd3d5b4, ink: 0x5a5232, marks: ['back', 13], yolk: [0xe0cf7a, .030, .42], eye: .030, deep: .038, long: 1.42, hint: 'snout' },
  white_sucker: { tint: 0xdcd2ae, ink: 0x6d6240, marks: ['lateral', 16], yolk: [0xe6d28c, .038, .42], eye: .030, deep: .046, long: 1.16, hint: 'under' },
  carp: { tint: 0xe2c988, ink: 0x74551f, marks: ['lateral', 10], yolk: [0xe8b64a, .054, .38], eye: .036, deep: .066, hint: 'whisker' },
  grass_carp: { tint: 0xd3d2a0, ink: 0x6a6a34, marks: ['lateral', 7], yolk: [0xe0d070, .060, .42], eye: .034, deep: .058, long: 1.10 },
  goldfish: { tint: 0xe9b67a, ink: 0x9c4f1c, marks: ['dots', 12], yolk: [0xf08c2a, .058, .36], eye: .042, deep: .082, long: .88, hint: 'twintail' },
  bowfin: { tint: 0x45483a, ink: 0x14160f, marks: ['dots', 20], yolk: [0xb99a48, .068, .32], eye: .030, deep: .066, wide: 1.2, tail: 'round', hint: 'longfin' },
  gar_longnose: { tint: 0xa9a076, ink: 0x2c2416, marks: ['stripe', 2], yolk: [0x5fa05a, .064, .34], eye: .026, deep: .046, long: 1.34, hint: 'needle' },
  burbot: { tint: 0xc7b48e, ink: 0x4c3c22, marks: ['blotch', 10], yolk: [0xd9b964, .040, .24], eye: .036, deep: .052, long: 1.12, hint: 'chin', tail: 'point' },
  sturgeon_lake: { tint: 0x6e685c, ink: 0x25211b, marks: ['stripe', 1], yolk: [0xc9b67a, .066, .30], eye: .020, deep: .050, long: 1.20, hint: 'scutes', tail: 'shark' },
  sturgeon_shortnose: { tint: 0x5a4a3c, ink: 0x1d1712, marks: ['blotch', 8], yolk: [0xd6a75a, .072, .30], eye: .020, deep: .056, long: 1.04, hint: 'scutes', tail: 'shark' },
  fallfish: { tint: 0xdadbd0, ink: 0x4f5048, marks: ['stripe', 1], yolk: [0xe2ce8c, .034, .38], eye: .042, deep: .050, long: 1.05, tail: 'fork' },
  mackerel: { tint: 0xb6d4d4, ink: 0x1f4a52, marks: ['back', 12], yolk: [0xd8e0b0, .034, .26], eye: .046, deep: .054, tail: 'fork', hint: 'jaw' },
  flounder: { tint: 0xd9cba4, ink: 0x6d5836, marks: ['blotch', 9], yolk: [0xe2c980, .034, .24], eye: .034, deep: .130, long: .86, wide: .55, tail: 'round', hint: 'flat' },
  blackfish: { tint: 0x6d7482, ink: 0x171a22, marks: ['stripe', 1], yolk: [0xc6b072, .044, .28], eye: .044, deep: .076, tail: 'round' },
  porgy: { tint: 0xd5d3e4, ink: 0x6a6494, marks: ['bars', 5], yolk: [0xe0d6b0, .038, .28], eye: .042, deep: .100, long: .88, tail: 'fork' },
  bluefish: { tint: 0xaed0cc, ink: 0x2c5c62, marks: ['back', 10], yolk: [0xd6dcae, .034, .26], eye: .048, deep: .060, tail: 'fork', hint: 'jaw' },
  cod: { tint: 0xd4cba6, ink: 0x51462a, marks: ['bars', 4], yolk: [0xe0d8b0, .040, .22], eye: .046, deep: .054, hint: 'chin', tail: 'point' },
  haddock: { tint: 0xd0cdd6, ink: 0x2c2a34, marks: ['lateral', 18], yolk: [0xdcd6ba, .040, .22], eye: .046, deep: .056, tail: 'point', hint: 'thumb' },
  bluefin_tuna: { tint: 0xa9c0d8, ink: 0x1f355c, marks: ['back', 5], yolk: [0xe6de9a, .032, .24], eye: .052, deep: .086, long: .92, tail: 'fork', hint: 'bighead' },
  halibut: { tint: 0xbab296, ink: 0x3d3826, marks: ['dots', 24], yolk: [0xe6e0c4, .050, .26], eye: .030, deep: .110, long: 1.02, wide: .5, tail: 'fork', hint: 'flat' },
  pollock: { tint: 0xb4c6ae, ink: 0x2c4230, marks: ['lateral', 9], yolk: [0xd8d6aa, .038, .22], eye: .045, deep: .050, long: 1.06, tail: 'point', hint: 'jaw' },
  // Far larger than the rest: teeth, three-lobed yolk and bony spines already, veins through the flesh.
  mutant_salmon: { tint: 0xd6aeb0, ink: 0x6d3044, marks: ['veins', 7], yolk: [0xe85a3a, .095, .33], eye: .050, deep: .092, tail: 'fork', iris: 0xe6b93c, hint: 'mutant' },
};
const tailShapes = {
  fork: [[0, .05], [.10, .11], [.20, .17], [.13, .01], [.20, -.17], [.10, -.11], [0, -.05]], round: [[0, .07], [.08, .11], [.16, .09], [.20, 0], [.16, -.09], [.08, -.11], [0, -.07]],
  point: [[0, .07], [.09, .075], [.22, 0], [.09, -.075], [0, -.07]], shark: [[0, .045], [.12, .09], [.26, .14], [.15, .02], [.10, -.08], [0, -.05]],
};

function larva(p, id, o) {
  const { tint, ink: dark, marks: [kind, n], yolk: [yolkColor, yr, yt], eye, deep: d, long = 1, wide = 1, tail = 'round', hint } = o;
  const w = d * .62 * wide, snout = hint === 'snout' ? .085 : hint === 'needle' ? .13 : 0, big = hint === 'bighead' ? 1.35 : hint === 'mutant' ? 1.2 : 1;
  const Z = (t) => (t - .5) * long, r = (t) => (t < .12 ? .62 + t * 3.1 : t < .45 ? 1 : 1 - (t - .45) * 1.35) * (t < .3 ? 1 + (big - 1) * (1 - t / .3) : 1);
  const sway = (z) => .05 * Math.sin(z * 5.2 + 1) - .04;
  const body = [[-snout, .30], [.02, .60], [.08, .92], [.18, 1.05], [.32, 1], [.50, .82], [.68, .56], [.84, .36], [1, .16]].map(([t, k]) => [0, 0, Z(t), w * k * (t < .3 ? 1.12 * big : .9), d * k * (t < .25 ? big : 1)]);
  // Muscle blocks show through the clear flesh.
  const flesh = picture(id, plain(tint, .06), (g) => { for (let k = 6; k < 30; k++) g.line([[k / 31, .12], [k / 31 + .018, .45], [k / 31, .80]], .5, shade(tint, .78), .7); }, (g) => { for (let i = 0; i < 26; i++) g.dot(g.r(), g.r() * .3, .6, dark, .8); });
  wrap(p, 'clear-body', body, flesh, 10, GLASS);
  limb(p, 'spine', [[0, d * .18, Z(.12)], [0, d * .14, Z(.45)], [0, d * .04, Z(.75)], [0, 0, Z(.99)]], [d * .13, d * .11, d * .08, d * .03], fur(shade(tint, .62), id), 5);
  limb(p, 'gut', [[0, -d * .25, Z(.16)], [0, -d * .52, Z(.36)], [0, -d * .58, Z(.60)], [0, -d * .72, Z(.66)]], [d * .20, d * .26, d * .12, d * .06], fur(shade(yolkColor, .66), id), 6);
  blob(p, 'yolk-sac', [Math.min(yr * .82, w * 1.5), yr, yr * 1.35], [0, -d * .62 - yr * .35, Z(yt)], picture(id + 'y', plain(yolkColor, .08)), {}, 5, 9);
  blob(p, 'head', [w * .66 * big, d * .56 * big, .062], [0, d * .22, Z(.095)], fur(shade(tint, .88), id + 'h'), {}, 4, 8);
  // Fin fold: one membrane over the back, round the tail and back to the vent.
  const fold = finMembrane(id, tint, dark), high = hint === 'tallfin' ? .11 : hint === 'longfin' ? .075 : .050;
  const top = (t) => d * (t < .25 ? 1 : r(t)), at = (z, y) => [0, y, z];
  plate(p, 'fold-back', [[Z(.34), top(.34) * .7], [Z(.62), top(.62) * .5], [Z(.99), 0], [Z(.99), high * .9], [Z(.82), top(.82) + high], [Z(.62), top(.62) + high * 1.2], [Z(.46), top(.46) + high * .7]], at, .006, fold, GLASS);
  plate(p, 'fold-belly', [[Z(.66), -top(.66) * .5], [Z(.99), 0], [Z(.99), -high * .9], [Z(.84), -top(.84) - high * .9], [Z(.72), -top(.72) - high * .8]], at, .006, fold, GLASS);
  if (hint === 'twintail') for (const s of sides) plate(p, 'tail' + s, tailShapes.fork.map(([a, b]) => [a * 1.15, b * 1.1]), (a, b) => [s * (a * .42 + .004), b, Z(.97) + a], .006, fold, GLASS);
  else plate(p, 'tail', tailShapes[tail], (a, b) => [0, b * .8, Z(.965) + a * .9], .006, fold, GLASS);
  for (const s of sides) {
    // The silver eye, big for the body.
    const flatEye = hint === 'flat', e = flatEye ? [w * 1.10, d * (s > 0 ? .30 : .74), Z(s > 0 ? .08 : .12)] : [s * w * big * (wide > 1.3 ? .92 : .80), d * .30, Z(.075 + snout * .2)], k = flatEye ? 1 : s;
    blob(p, 'eye' + s, [eye * .62, eye, eye], e, flat(o.iris ?? 0xc9ccb8), {}, 5, 10);
    blob(p, 'pupil' + s, [eye * .36, eye * .66, eye * .66], [e[0] + k * eye * .34, e[1], e[2]], ink, {}, 4, 8);
    blob(p, 'glint' + s, [eye * .12, eye * .16, eye * .16], [e[0] + k * eye * .66, e[1] + eye * .28, e[2] - eye * .22], flat(0xf4f4ee), {}, 2, 5);
    plate(p, 'fin-bud' + s, [[0, .028], [.05, .044], [.085, .012], [.06, -.028], [0, -.020]], (a, b) => [s * (w * .92 + a * .75), -d * .22 - a * .25 + b, Z(.255) + a * .7], .005, fold, GLASS);
    // Pigment on the flank.
    const spot = (t, v, rr, long2 = 1, c = dark) => { const q = r(t), x = w * q * Math.sqrt(Math.max(.05, 1 - v * v)) * .93; blob(p, `pigment${s}${t.toFixed(3)}${v.toFixed(2)}`, [rr * .5, rr, rr * long2], [s * x, d * q * v, Z(t)], flat(c), {}, 2, 6); };
    if (kind === 'parr') for (let i = 0; i < n; i++) spot(.26 + i * .60 / n, .02, .021, .62);
    if (kind === 'bars') for (let i = 0; i < n; i++) { spot(.24 + i * .66 / n, .52, .018, .5); spot(.24 + i * .66 / n, .02, .018, .5); }
    if (kind === 'back') for (let i = 0; i < n; i++) spot(.18 + i * .72 / n, .84, .013, 1.2);
    if (kind === 'lateral') for (let i = 0; i < n; i++) spot(.24 + i * .70 / n, -.02, .009, 1.3);
    if (kind === 'chain') for (let i = 0; i < n; i++) spot(.24 + i * .66 / n, i % 2 ? .42 : -.12, .013, 1.5);
    if (kind === 'dots') for (let i = 0; i < n; i++) spot(.16 + ((i * .618) % 1) * .72, -.15 + ((i * .377) % 1) * 1.0, .0085);
    if (kind === 'blotch') for (let i = 0; i < n; i++) spot(.20 + ((i * .618) % 1) * .66, .05 + ((i * .41) % 1) * .75, .019 + (i % 3) * .005, 1.3);
    if (kind === 'stripe') for (let j = 0; j < n; j++) limb(p, 'dark-stripe' + s + j, [.12, .3, .5, .7, .9].map((t) => [s * w * r(t) * .92, d * r(t) * (.10 + j * .5), Z(t)]), [.010, .013, .013, .010, .005], flat(dark), 5);
    if (kind === 'veins') for (let i = 0; i < n; i++) { const t = .2 + i * .09; limb(p, 'vein' + s + i, [[s * w * r(t) * .8, d * r(t) * .55, Z(t)], [s * w * r(t) * .98, d * r(t) * .05, Z(t + .03)], [s * w * r(t) * .8, -d * r(t) * .5, Z(t + .01)]], [.006, .008, .003], flat(dark), 4); }
    // First hints of the grown fish.
    if (hint === 'barbels') { limb(p, 'whisker' + s, [[s * w * .7, -d * .25, Z(.02)], [s * w * 1.5, -d * .55, Z(.03)], [s * w * 1.9, -d * .8, Z(.12)]], [.009, .006, .002], flat(shade(tint, .7)), 4); limb(p, 'chin-whisker' + s, [[s * w * .35, -d * .5, Z(.03)], [s * w * .5, -d * 1.25, Z(.03)]], [.006, .002], flat(shade(tint, .8)), 4); }
    if (hint === 'whisker') limb(p, 'lip-barbel' + s, [[s * w * .4, -d * .4, Z(.01)], [s * w * .7, -d * .9, Z(-.005)]], [.006, .002], flat(shade(tint, .7)), 4);
    if (hint === 'cheek') limb(p, 'blue-cheek-line' + s, [[s * w * .78, -d * .30, Z(.04)], [s * w * 1.12, -d * .36, Z(.13)], [s * w * 1.12, -d * .24, Z(.2)]], [.007, .008, .004], flat(0x3f9fb0), 4);
    if (hint === 'thumb') spot(.27, .42, .022, 1);
    if (hint === 'red') for (let i = 0; i < 4; i++) spot(.33 + i * .13, .42, .010, 1, 0xc23a28);
    if (hint === 'pink' || hint === 'silver') limb(p, 'flank-band' + s, [.18, .4, .62, .84].map((t) => [s * w * r(t) * .90, d * r(t) * .02, Z(t)]), [.012, .018, .016, .008], flat(hint === 'pink' ? 0xd98a98 : 0xe6e8ea), 5);
    if (hint === 'worm') for (let i = 0; i < 6; i++) limb(p, 'worm-track' + s + i, [[s * w * r(.3 + i * .09) * .45, d * r(.3 + i * .09) * .92, Z(.3 + i * .09)], [s * w * r(.34 + i * .09) * .62, d * r(.34 + i * .09) * .78, Z(.34 + i * .09)]], [.007, .006], flat(0xe2ddb0), 4);
    if (hint === 'tricolour') for (const [t, c] of [[.99, 0xd98a34], [.92, 0x16140f]]) blob(p, 'tail-band' + s + c, [.008, .036, .018], [s * .006, 0, Z(t + .02)], flat(c), {}, 2, 6);
    if (hint === 'scutes') for (let i = 0; i < 8; i++) spot(.24 + i * .082, .30, .012, 1.1, 0xcbbf9e);
    if (hint === 'mutant') for (let i = 0; i < 4; i++) chain(p, 'needle' + s + i, [[s * w * (.30 + i * .13), -d * .42, Z(.0 + i * .02)], [s * w * (.30 + i * .13), -d * .42 + .026, Z(-.004 + i * .02)]], [.006, .001], flat(0xefe6cf), 4);
  }
  // Mouths and snouts.
  const jaw = hint === 'mouth' || hint === 'jaw' || hint === 'mutant';
  if (jaw || snout) limb(p, 'lower-jaw', [[0, -d * .42, Z(-.018 - snout)], [0, -d * .58, Z(.05)], [0, -d * .70, Z(.13)]], [snout ? .010 : w * .34, w * .46, w * .30], fur(shade(tint, .85), id + 'j'), 6);
  else blob(p, 'mouth', [w * .34, .008, .012], [0, hint === 'under' ? -d * .62 : -d * .22, Z(hint === 'under' ? .05 : -.004)], flat(0x5a3b38), {}, 2, 6);
  if (hint === 'needle') { limb(p, 'needle-snout', [[0, -.002, Z(-.13)], [0, 0, Z(-.02)], [0, .004, Z(.05)]], [.007, .011, .026], fur(shade(tint, .8), id + 'n'), 6); limb(p, 'thread-tail', [[0, .02, Z(.96)], [0, .06, Z(1.08)], [0, .055, Z(1.17)]], [.012, .008, .002], flat(dark), 5); }
  if (hint === 'chin') limb(p, 'chin-barbel', [[0, -d * .55, Z(.03)], [0, -d * 1.05, Z(.04)]], [.008, .002], flat(shade(tint, .7)), 4);
  if (hint === 'mutant') for (let i = 0; i < 5; i++) chain(p, 'back-spine' + i, [[0, d * r(.24 + i * .09) * .85, Z(.24 + i * .09)], [0, d * r(.24 + i * .09) + .055, Z(.30 + i * .09)]], [.012, .001], flat(dark), 4);
  warp(p, () => true, (q) => V(q.x + sway(q.z), q.y, q.z));
}
const finMembrane = (id, tint, dark) => picture(id + 'fold', plain(shade(tint, 1.12), .05), (g) => { for (let i = 0; i < g.w; i += 3) for (let j = 0; j < g.h; j++) g.px(i, j, shade(tint, .8), .6); }, (g) => { for (let i = 0; i < 8; i++) g.dot(g.r(), g.r(), .6, dark, .5); });

// A crayfish or lobster larva is no small adult: a round carapace, great stalked eyes, a thorn on the brow,
// feathery swimming legs and a thin tail curled under.
function zoea(p, id) {
  const shell = 0xd9a98c, clear = picture(id, plain(shell, .08), (g) => { for (let i = 0; i < 20; i++) g.dot(g.r(), g.r() * .6, .8, 0xa8482e); });
  wrap(p, 'clear-carapace', [[0, .21, -.18, .05, .05], [0, .22, -.12, .10, .095, .10], [0, .215, .0, .125, .12, .12], [0, .20, .10, .10, .09, .10], [0, .19, .16, .055, .05]], clear, 10, GLASS);
  blob(p, 'yolk', [.070, .062, .085], [0, .205, .0], flat(0xc9713c), {}, 4, 8);
  chain(p, 'brow-thorn', [[0, .235, -.16], [0, .245, -.28], [0, .238, -.33]], [.020, .010, .001], fur(shell, 'thorn'), 5);
  chain(p, 'back-thorn', [[0, .315, .02], [0, .395, .06], [0, .43, .12]], [.020, .011, .001], fur(shell, 'thorn'), 5);
  const tail = [[0, .19, .14], [0, .185, .23], [0, .15, .32], [0, .085, .36], [0, .035, .32]];
  for (let i = 1; i < tail.length; i++) wrap(p, 'tail-ring' + i, [[...tail[i - 1], .052 - i * .006, .042 - i * .005], [...tail[i], .046 - i * .006, .036 - i * .005]], picture(id + i, plain(shade(shell, i % 2 ? 1 : .86))), 8);
  for (const s of sides) {
    limb(p, 'eye-stalk' + s, [[s * .05, .24, -.13], [s * .115, .265, -.17]], [.020, .024], fur(shell, 'stalk'), 6);
    blob(p, 'stalked-eye' + s, [.045, .045, .045], [s * .125, .272, -.185], ink, {}, 5, 9);
    blob(p, 'eye-glint' + s, [.012, .012, .010], [s * .140, .292, -.222], flat(0xe8e8e0), {}, 2, 5);
    limb(p, 'antenna' + s, [[s * .04, .20, -.17], [s * .10, .20, -.29], [s * .17, .215, -.36]], [.012, .008, .002], fur(shell, 'ant'), 5);
    for (let i = 0; i < 4; i++) {
      const z = -.08 + i * .06, knee = [s * (.17 + i * .008), .13, z - .03], foot = [s * (.215 + i * .01), .045, z + .015];
      limb(p, 'swimming-leg' + s + i, [[s * .07, .15, z], knee, foot], [.017, .013, .004], fur(shell, 'leg'), 5);
      for (let k = 0; k < 3; k++) chain(p, 'leg-plume' + s + i + k, [[knee[0] + (foot[0] - knee[0]) * k * .3, knee[1] + (foot[1] - knee[1]) * k * .3, knee[2]], [knee[0] + s * (.06 + k * .01), knee[1] - k * .03 + .012, knee[2] + .035]], [.005, .001], flat(0xe9cdb9), 4);
    }
    plate(p, 'tail-fan' + s, [[0, -.012], [.05, -.03], [.075, .0], [.05, .028], [0, .012]], (a, b) => [s * (a * .8 + .004) + b * .4, .036, .315 - a * .8], .006, fur(shell, 'fan'));
  }
  blob(p, 'tail-tip', [.024, .014, .024], [0, .034, .305], fur(shell, 'fan'), {}, 3, 7);
}

export const FRY = Object.fromEntries(Object.entries(larvae).map(([key, o]) => [`fry_${key}`, (p, id) => larva(p, id, o)]));
FRY.fry_crayfish = zoea;
