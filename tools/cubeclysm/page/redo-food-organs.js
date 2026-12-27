// Hearts, kidneys, livers and the other organs, raw and cooked, of animals, people and mutants.
import { fd, gl, mix, pl, plate, recipes, shade, sp, sweep } from './redo-food-kit.js';

const FAT = 0xf0dcc0, BROWN = 0x7a4a2c;
// whose it is: a tint over the organ's own colour, and growths on the mutants'
const KIN = { animal: (c) => c, human: (c) => mix(c, 0xe8a898, .3), demi: (c) => mix(c, 0x5a5048, .4), mutant: (c) => mix(c, 0x6a3a88, .42), muman: (c) => mix(c, 0xa878a0, .5), bug: (c) => mix(c, 0x5a7a3a, .75) };
const odd = (kin) => kin === 'mutant' || kin === 'muman' || kin === 'bug';
const growths = (k, spots, s = .5) => spots.forEach(([x, y, z], i) => k.ball(x, y, z, s * (1 + i % 2 * .5), s, s, fd(i % 2 ? 0x9ab04a : 0xc8b060), { n: 6, k: 3 }));

const heart = (kin = 'animal', { c = 0xa02a2c, cooked, s = 1, ribs, slices, open } = {}) => (k) => {
  const T = KIN[kin], q = cooked ? mix(BROWN, T(BROWN), .5) : T(c), m = fd(q, .35), dark = fd(shade(q, .7)), pale = fd(cooked ? 0xa8805a : T(0xd87868)), blue = fd(cooked ? 0x6a4a3a : T(0x5a5a8a)), fat = fd(cooked ? 0xc8a068 : FAT);
  k.at([0, 3.1, 0], [1.05, .35, 0], () => {
    k.lathe([[0, -6.4], [.9, -5.8], [2, -3.8], [2.9, -1.2], [3.2, 1], [2.8, 2.8], [1.6, 3.8], [0, 4]], m, { n: 12, scale: [1.05, .88], name: 'heart' });
    k.ball(2.4, 2.6, .2, 1.5, 1.5, 1.4, dark, { n: 7 }); k.ball(-2.3, 2.7, .3, 1.4, 1.3, 1.3, dark, { n: 7 });
    sweep(k, [[.3, 2.6, -.4], [.4, 5.4, -.4], [-.6, 6.8, .1], [-1.9, 6.2, .6], [-2.2, 4.6, .8]], [1, .95, .9, .85, .8], pale); sweep(k, [[-.6, 2.6, -1.1], [-.9, 4.6, -1.3], [.4, 5.4, -1.9], [1.8, 5.2, -1.6]], [.95, .85, .75, .7], blue);
    k.cyl(1.7, 3, .6, .75, 2.4, blue, { n: 8 }); for (const x of [-.7, .1, .8]) k.cyl(x - .3, 6.4, 0, .3, 1.3, pale, { n: 6 });
    sweep(k, [[-1.7, 2.7, -1.9], [-.9, .8, -2.75], [-.4, -1.6, -2.45], [-.2, -4, -1.55]], [.5, .4, .32, .15], fat, { n: 5 }); sweep(k, [[.4, 2.2, -2.3], [1.2, .4, -2.65], [1.6, -1.8, -1.95]], [.35, .25, .1], fat, { n: 5 });
    if (ribs) for (let i = 0; i < 5; i++) k.ring(0, -4.4 + i * 1.6, 0, [1.7, 2.45, 2.9, 3.2, 3.1][i], .32, dark, { n: 12, sq: .88 });
  });
  if (odd(kin)) growths(k, [[2.6, 4.4, -2.4], [-2.6, 4, -3], [1.4, 3.6, -5]], .55);
  if (slices) for (const [x, z] of [[-5.6, -3.4], [-6.6, -.4]]) k.at([x, .2, z], [0, x, 0], () => { k.lathe([[0, 0], [2.2, 0], [2.3, .8], [1, .8], [.9, .3], [0, .3]], m, { n: 10, scale: [1, .85] }); k.ball(1.5, .8, .2, .4, .12, .5, fat); });
  open?.(k);
};
/** Breaded pieces on a sheet of paper. */
const nuggets = (c, spots, cut) => (k) => { spots.forEach(([x, z, r, y = 0], i) => { k.lump(x, y, z, r * 1.15, r * .75, r, sp(c, [shade(c, 1.3), shade(c, .72)], .4)); for (let j = 0; j < 4; j++) k.lump(x + Math.cos(j * 1.7 + i) * r * .8, y + r * .7, z + Math.sin(j * 1.7 + i) * r * .7, r * .3, r * .22, r * .3, fd(shade(c, 1.15))); }); cut?.(k); };

const bean = (k, m, at, turn, s = 1, half) => k.at(at, [0, turn, 0], () => {
  sweep(k, [[-2.4, 1.5, 1.7], [-2.9, 1.55, .2], [-1.9, 1.6, -1.2], [0, 1.6, -1.75], [1.9, 1.6, -1.2], [2.9, 1.55, .2], [2.4, 1.5, 1.7]].map(([x, y, z]) => [x, half ? .8 : y, z]), [.75, 1.4, 1.62, 1.55, 1.62, 1.4, .75], m, { n: 10, seg: 2, sq: half ? .5 : .95, name: 'kidney' });
}, s);
const kidney = (kin = 'animal', { cooked } = {}) => (k) => {
  const T = KIN[kin], c = cooked ? 0x7a4630 : T(0x8a2a30), m = fd(c, .3), fat = fd(cooked ? 0xd0a878 : T(0xeed8c0));
  bean(k, m, [-2, 0, -1.6], .15); if (cooked) { // the second one is halved to show the pale core
    bean(k, m, [2.8, 0, 2.6], 2.6, .95, true); k.at([2.8, 0, 2.6], [0, 2.6, 0], () => { sweep(k, [[-1.9, 1.42, .6], [-1.2, 1.5, -.7], [0, 1.52, -1], [1.2, 1.5, -.7], [1.9, 1.42, .6]], [.5, .7, .75, .7, .5], fat, { n: 7, seg: 2, sq: .3 }); });
  } else bean(k, m, [2.4, 0, 2.8], -.35, .95);
  k.lump(-1.9, .9, .1, 1.2, .8, .9, fat); sweep(k, [[-1.8, 1.4, 0], [-1.4, 1.2, 1.8], [-2.4, .5, 3.2], [-4, .35, 3.6]], [.55, .42, .35, .3], fat, { n: 6 });
  if (!cooked) { k.lump(2.5, .9, 4.2, 1.1, .7, .8, fat); }
  if (odd(kin)) growths(k, [[-3, 2.8, -2.6], [-.4, 3, -3.2], [3.6, 2.8, 1.6]], .5);
};
const liver = (kin = 'animal', { cooked } = {}) => (k) => {
  const T = KIN[kin], c = cooked ? 0x74452e : T(0x6e2222), m = fd(c, .2, 1.18, .86);
  if (cooked) { for (let i = 0; i < 3; i++) k.at([(i - 1) * 3.6, i * .35, (i - 1) * -.9], [0, .3, .12], () => { k.plate([[-1.8, -3.6], [.8, -4], [2, -1.6], [1.9, 2.4], [.2, 4], [-1.6, 3]], 0, 1, m); for (const z of [-2, 0, 2]) k.at([0, 1, z], [0, .5, 0], () => k.box(0, -.03, 0, 3, .1, .35, fd(0x3a2014), { b: 0 })); }); if (odd(kin)) growths(k, [[-3, 1.2, 2], [1, 1.6, -3], [4, 1.8, 1]], .5); return; }
  k.hull([[-6, 0, .5], [-5, 0, -3], [-1.5, 0, -4.6], [.6, 0, -3.4], [.8, 0, 3], [-3, 0, 4], [-5.4, 1.4, 1], [-4.6, 2.6, -1.8], [-1.6, 3.2, -2.6], [.4, 2.8, -1.4], [.4, 2.4, 2], [-2.6, 2.6, 2.8]], m, { name: 'liver' });
  k.hull([[.2, 0, -3.6], [2.6, 0, -3.8], [6.4, 0, -1.4], [5, 0, 1], [1, 0, 2.6], [.3, 2.6, -2], [2.6, 2.3, -2.2], [5.2, 1, -.8], [1, 2.3, 1.6]], fd(shade(c, 1.1), .2), { name: 'liver' });
  k.at([.4, .6, -4.2], [0, .3, 0], () => { k.ball(0, .6, -.2, .9, .85, 1.5, fd(kin === 'mutant' ? 0xb08a2a : 0x5a7a30)); }); sweep(k, [[.4, 1.4, -3.4], [.6, 2.4, -1.4], [.8, 3, .4]], .32, fd(FAT), { n: 5 });
  if (odd(kin)) growths(k, [[-3.4, 3, 0], [-1.6, 3.4, 1.4], [3, 2.3, .4]], .6);
};
const brain = (kin = 'animal', { cooked } = {}) => (k) => {
  const T = KIN[kin], c = cooked ? 0xb88a58 : T(0xe0a49c), m = fd(shade(c, .8), .2), g = fd(c, .25, 1.08, .92);
  for (const x of [-1, 1]) {
    k.ball(x * 1.95, 2.4, 0, 1.95, 2.3, 4, m, { n: 10, k: 5, name: 'brain' });
    // folded ridges
    for (const [z, a] of [[-2.9, 0], [-1.5, 1], [0, 0], [1.5, 1], [2.9, 0]]) { const w = Math.sqrt(1 - (z / 4.3) ** 2), P = []; for (let i = 0; i < 7; i++) { const t = .25 + i * .36; P.push([x * (1.95 - Math.cos(t) * 1.9 * w), 2.4 + Math.sin(t) * 2.3 * w, z + ((i + a) % 2 ? .45 : -.45)]); } sweep(k, P, .48, g, { n: 6, seg: 2 }); }
  }
  k.ball(0, 1.3, 3.2, 2, 1.2, 1.3, fd(shade(c, .9), .5)); sweep(k, [[0, 1.2, 3.2], [0, .8, 4.8], [.3, .6, 5.8]], [.8, .65, .5], fd(shade(c, 1.08)));
  if (odd(kin)) growths(k, [[2.6, 4.7, -1.4], [-2.4, 4.8, 1], [-3.6, 3.2, -2]], .55);
};
const lung = (kin = 'animal', { cooked } = {}) => (k) => {
  const T = KIN[kin], c = cooked ? 0x966a50 : T(0xe89a98), m = sp(c, [shade(c, .8), shade(c, 1.12)], .45), t = fd(cooked ? 0xc8a47c : T(0xf0dcc8));
  for (const x of [-1, 1]) {
    k.at([x * 2.7, 0, .4], [0, x * -.12, 0], () => {
      k.hull([[-1.2 * x, 0, -4], [1 * x, 0, -3.6], [2.3 * x, 0, .6], [2.2 * x, 0, 3.8], [-1.5 * x, 0, 3.4], [-1.7 * x, 0, -1.6], [-.8 * x, 1.6, -3.2], [.9 * x, 1.7, -2], [1.4 * x, 2.4, 1], [1.1 * x, 2.3, 3], [-1 * x, 2.4, 2.4], [-1.1 * x, 2.4, -.6]], m, { name: 'lung' });
      for (const z of x < 0 ? [.2] : [-.8, 1.4]) sweep(k, [[-1.7 * x, 1.7, z - .4], [-.2 * x, 2.55, z], [1.5 * x, 2.05, z + .7], [2.4 * x, .8, z + 1]], .12, fd(shade(c, .6)), { n: 4 });
    });
    sweep(k, [[0, 2, -3], [x * 1, 2, -1.8], [x * 1.9, 1.8, -.8]], [.6, .55, .45], t);
  }
  sweep(k, [[0, 1.8, -7], [0, 2, -5], [0, 2, -3]], .75, t); for (const z of [-6.7, -5.9, -5.1, -4.3, -3.5]) k.ring(0, 1.95, z, .76, .16, fd(cooked ? 0xe0c098 : 0xfaf0e0), { axis: 'z', n: 8, k: 4 });
  if (odd(kin)) growths(k, [[3, 2.6, 2], [-3.2, 2.6, 1], [2.4, 2.4, -1]], .5);
};
const stomach = (kin = 'animal', { boiled, large } = {}) => (k) => {
  const T = KIN[kin], c = boiled ? mix(T(0xd8c8a8), 0xd8c8a8, .5) : T(0xd07a72), m = fd(c, .3), L = large ? 1 : 0, f = fd(shade(c, boiled ? .86 : .76));
  sweep(k, [[-5.4, 1.6, -4.2], [-3.8, 1.9, -3], [-3.4, 2.4, -.6], [-1.6, 2.7, 1.8], [1.2, 2.2, 2.2], [3.4, 1.6, .6], [4.4, 1.3, -1.6]], [.75, 1, 2.5 + L * .5, 2.9 + L * .6, 2.3 + L * .3, 1.35, .8], m, { n: 12, sq: .85, name: 'stomach' });
  sweep(k, [[4.4, 1.3, -1.6], [5.2, 1.1, -3], [6.8, .9, -3.2], [7.6, .8, -2]], [.85, .9, .85, .75], fd(shade(c, 1.12)));
  for (const [x, z] of [[-5.4, -4.2], [7.6, -2]]) k.at([x, x < 0 ? 1.6 : .8, z], [x < 0 ? .7 : 0, 0, 0], () => k.ring(0, 0, 0, .72, .22, f, { axis: 'z', n: 8 }));
  const y = 4.9 + L * .55; for (let i = 0; i < (large ? 4 : 2); i++) sweep(k, [[-3.8 + i * .5, y - .9 + i * .02, -1.6 + i * .8], [-2 + i * .4, y + .05, .4 + i * .7], [.2, y - .7, 1.2 + i * .75], [2 - i * .2, y - 1.8, .8 + i * .8]], .16, f, { n: 5 });
  if (large) k.ball(-1.4, 2.4, 4.2, 2.4, 2, 1.8, sp(c, [shade(c, .7)], .35), { n: 9 });
  if (kin === 'demi') for (const x of [-3, -1, 1]) k.ball(x, y - .6, 2.6 - Math.abs(x) * .3, .35, .3, .35, f, { n: 6, k: 3 });
};
const sweetbread = (kin = 'animal', { cooked } = {}) => (k) => {
  const c = cooked ? 0xc08a4c : KIN[kin](0xecc0b0); [[-2.2, -.6, 1.7], [.2, -1.6, 1.6], [2.4, -.8, 1.5], [-1, 1.2, 1.6], [1.4, 1, 1.7], [-3.4, 1, 1.2], [3.4, 1.2, 1.1], [.2, -.2, 1.5, 1.4], [-1.6, 0, 1.1, 1.6]].forEach(([x, z, r, y = 0], i) => k.lump(x, y, z, r, r * .8, r, fd(shade(c, .94 + (i % 3) * .06), .3)));
  if (cooked) for (const [x, z] of [[-1, -1.8], [1.6, -1.4], [.4, 1]]) k.lump(x, 1.9, z, .8, .25, .6, fd(0x7a4a22)); else { sweep(k, [[-3.4, 1.7, .8], [-1.4, 2.7, -.6], [.6, 2.8, -.2], [2.6, 2.3, .2]], .16, fd(0xb03a3a), { n: 5 }); k.lump(.6, 1.2, 2.6, 1.6, .5, .8, fd(FAT)); }
};
const marrow = (kin = 'animal', { cooked } = {}) => (k) => {
  const b = fd(cooked ? 0xcaa878 : KIN[kin](0xeee2cc), .3), c = fd(cooked ? 0xe0b060 : KIN[kin](0xd87a70), .5), out = fd(cooked ? 0x9a6a40 : KIN[kin](0xe0c4ae), .4);
  const bone = (h) => { k.lathe([[2.1, 0], [2.3, h * .5], [2.1, h]], out, { n: 12, scale: [1.1, 1], name: 'bone' }); k.lathe([[2.1, h], [1.35, h]], b, { n: 12, scale: [1.1, 1], name: 'bone' }); k.lathe([[2.1, 0], [0, 0]].reverse(), b, { n: 12, scale: [1.1, 1] }); k.lathe([[1.36, h - .02], [.9, h + .22], [0, h + .3]], c, { n: 10, scale: [1.1, 1], name: 'marrow' }); };
  k.at([-2.4, 0, -1], [0, .4, 0], () => bone(3.2)); k.at([2.5, 0, -1.6], [0, 1, 0], () => bone(2)); k.at([.8, 2.2, 3], [-1.57, 0, .3], () => k.at([0, -1.6, 0], [0, 0, 0], () => bone(3)));
  if (odd(kin)) growths(k, [[-2.2, 3.4, -1.4], [-4.4, 1.6, -1.6], [2.4, 2.2, -2]], .4);
};
const fat = (kin = 'animal') => (k) => { const c = KIN[kin](0xf6e4cc); for (const [x, z, r, y = 0] of [[-2.3, -.4, 1.7], [.2, -1.2, 1.8], [2.4, .1, 1.6], [-.8, 1.2, 1.7], [1.3, 1.3, 1.5], [0, 0, 1.6, 1.3]]) k.lump(x, y, z, r * 1.15, r * .72, r, fd(shade(c, .95 + (r * 10 % 3) * .04), .2, 1.05, .94)); k.lump(-1.2, .1, -2.4, 1.6, .5, .5, fd(KIN[kin](0xc04a48), .4)); sweep(k, [[-2.4, 2.1, -.6], [-.4, 3.3, -.5], [2.2, 2.1, -.4]], .14, fd(0xc05a54), { n: 5 }); if (odd(kin)) growths(k, [[1.4, 2.5, 1], [-2, 2.3, 1.2]], .45); };
/** Pork rinds: fat puffed strips curled into hooks and rings, swollen here and pinched there. */
const rinds = (c, kin = 'animal') => (k) => {
  const T = KIN[kin], q = mix(c, T(c), .35);
  // x, z, turn, how far it curls, radius of the curl, height, lean
  [[-3.1, -1.7, .3, 4.3, 1.5, 0, .25], [1.7, -2.7, 2.6, 2.6, 2.3, 0, .1], [3.5, 1.1, 1.2, 4.8, 1.35, 0, -.2], [-1.6, 2.5, -.5, 3, 2.1, 0, .15], [.3, .2, .9, 4.4, 1.5, 1.35, .3]].forEach(([x, z, turn, arc, R, y, lean], i) => k.at([x * .84, y, z * .84], [0, turn, lean], () => {
    const N = 6, P = Array.from({ length: N + 1 }, (_, j) => { const a = j * arc / N, r = R * (1 + j * .05); return [Math.cos(a) * r, .85 + ((j * 2 + i) % 3) * .22, Math.sin(a) * r]; });
    sweep(k, P, P.map((_, j) => (j === 0 || j === N ? .5 : [.95, .68, 1.05, .74][(i + j) % 4])), sp(shade(q, .96 + (i % 3) * .07), [shade(q, 1.3), shade(q, .72)], .3), { n: 7, seg: 2, name: 'rind' });
    for (let j = 1; j < N; j++) { const [px, py, pz] = P[j], a = j * arc / N, out = j % 2 ? .45 : -.4, r = .5 + ((i + j * 2) % 3) * .1; k.ball(px + Math.cos(a) * out, py + .5, pz + Math.sin(a) * out, r, r * .85, r, sp(shade(q, 1.18), [shade(q, 1.35), shade(q, .95)], .2), { n: 6, k: 3 }); }
  }));
};
/** A tangle of gut with a kidney and a scrap of liver. */
const offal = (c, l, kc, { drip, sacs } = {}) => (k) => {
  const P = []; for (let i = 0; i < 5; i++) { const x = -3.4 + i * 1.7, s = i % 2 ? 1 : -1; P.push([x, .9, s * 2.5], [x, .9, 0], [x, .9, -s * 2.5]); if (i < 4) P.push([x + .85, .9, -s * 3.4]); }
  sweep(k, P, .82, fd(c, .3), { n: 8, seg: 2, name: 'gut' }); sweep(k, [[-3.6, 1.6, 1.8], [-2.6, 2.5, -.6], [-.6, 2.6, -1.4], [1.2, 2.5, .2], [-.2, 2.6, 1.6], [2.4, 2.4, 2.2], [3.8, 1.4, 3.4]], .75, fd(shade(c, 1.1), .3), { n: 8, name: 'gut' });
  bean(k, fd(kc, .3), [4.6, 0, -3.6], .3, .6); k.hull([[-6.4, 0, 0], [-4.4, 0, -3.4], [-2.6, 0, -3.6], [-2.6, 0, .4], [-4.8, 1.8, -.4], [-3.4, 2.2, -2.4]], fd(l, .25));
  if (sacs) for (const [x, y, z, r] of [[1, 3, .4, 1.3], [-1.6, 2.8, -1.8, 1], [3.4, 1.4, 3, 1.1]]) k.ball(x, y, z, r, r, r, fd(sacs, .3), { n: 9 }); if (drip) { k.plate([[-6.4, -2], [-3, -4.8], [2, -4.2], [5.6, -3.6], [6, 1], [3, 4.2], [-2, 3.8], [-6, 2.4]], 0, .15, fd(drip, .5)); }
};
const RAW = 0xd87a76, K2 = { human: 'human', demihuman: 'demi', mutant: 'mutant', mutant_human: 'muman' };
const T = {};
for (const [p, kin] of Object.entries({ '': 'animal', ...K2 })) {
  const id = (s) => (p ? `${p}_${s}` : s);
  Object.assign(T, { [id('heart')]: [0, heart(kin)], [id('kidney')]: [0, kidney(kin)], [id('liver')]: [0, liver(kin)], [id('brain')]: [0, brain(kin)], [id('lung')]: [0, lung(kin)], [p ? id('marrow') : 'bone_marrow']: [0, marrow(kin)], [id('fat')]: [0, fat(kin)], [id('cracklins')]: [0, rinds(p.startsWith('mutant') ? 0xb8803a : 0xd89a50, kin)], [id('sweetbread')]: [0, sweetbread(kin)] });
}
for (const i of ['mutant_human_kidney', 'mutant_human_liver', 'mutant_human_brain', 'mutant_human_lung', 'mutant_human_sweetbread', 'mutant_sweetbread']) delete T[i];
export const ORGANS = recipes({
  ...T,
  heart_cooked: [0, heart('animal', { cooked: true, slices: true })], mutant_heart_cooked: [0, heart('mutant', { cooked: true, slices: true })],
  flesh_golem_heart: [0, heart('animal', { c: 0x5a1a20, ribs: true })],
  jabberwock_heart: [0, (k) => { heart('animal', { c: 0x4a2a34, ribs: true })(k); growths(k, [[2.6, 4.6, -2], [-2.8, 4.2, -2.6], [.8, 4, -5], [0, 5.8, .6]], .7); for (const [x, z] of [[-4, -3], [3.6, -4.6]]) k.lump(x, 0, z, 1.6, .2, 1.1, pl(0x3a0a12)); }],
  // Slit open, drained and dried: a leathery strip with curled edges.
  jabberwock_heart_desiccated: [0, (k) => { const c = 0x4a2226; for (let i = 0; i < 9; i++) { const t = i - 4; k.at([t * 1.5, .3 + Math.sin(i * 1.3) * .35 + (Math.abs(t) > 3 ? .5 : 0), Math.sin(i * .8) * .5], [Math.sin(i) * .1, Math.cos(i) * .12, Math.sin(i * 1.7) * .2], () => { k.box(0, 0, 0, 1.75, .55, 3.6 - Math.abs(t) * .35, fd(shade(c, .9 + (i % 2) * .2), .5)); k.rod([-.9, .55, -1.2], [.9, .6, -1], .16, fd(0x7a4a42)); k.rod([-.9, .55, .7], [.9, .55, .9], .16, fd(0x2a1014)); for (const z of [-1, 1]) k.box(0, .3, z * (1.75 - Math.abs(t) * .17), 1.7, .6, .35, fd(shade(c, .7))); }); } }],
  fried_heart: [0, nuggets(0xc8843a, [[-2.4, -1, 1.6], [.8, -2, 1.7], [2.8, .8, 1.5], [-.8, 1.6, 1.6], [.2, -.2, 1.3, 1.5]], (k) => k.at([-3.4, 0, 2.4], [0, .5, 0], () => { k.lathe([[0, 0], [1.4, 0], [1.6, .8]], fd(0xc8843a), { n: 9 }); k.lathe([[1.6, .8], [1.25, .8]], fd(0xe0a858), { n: 9 }); k.lathe([[1.25, .8], [.4, .8], [.4, .4], [0, .4]], fd(0x7a3e30), { n: 9 }); }))],
  fried_livers: [0, nuggets(0xb87430, [[-3, -.6, 1.4], [-.6, -2, 1.5], [2.2, -1.4, 1.6], [-1.4, 1.4, 1.5], [1.4, 1.2, 1.4], [3.8, .8, 1.1], [.2, -.4, 1.2, 1.5]])],
  stuffed_heart: [0, heart('animal', { cooked: true, open: (k) => { for (let i = 0; i < 16; i++) k.lump(Math.cos(i * 2.4) * (.3 + i * .11), 4 + (i % 3) * .5, -1.4 + Math.sin(i * 2.4) * (.3 + i * .16), .65, .5, .6, fd([0xe08030, 0x5a9a38, 0xe8d8a8, 0xc84a30][i % 4])); for (const z of [-4, -2.6, -1.2, .2]) k.rod([-1.9, 5, z], [1.9, 5, z + .5], .13, fd(0xf0e8d8)); } })],
  kidney_cooked: [0, kidney('animal', { cooked: true })], mutant_kidney_cooked: [0, kidney('mutant', { cooked: true })],
  deviled_kidney: [0, (k) => { const y = plate(k, 6); k.lathe([[4.6, y], [4.2, y + .5], [0, y + .55]], fd(0xc86a20, .5), { n: 14 }); for (const [x, z, a] of [[-1.8, -1.2, .2], [1.7, -.8, 2.2], [0, 1.9, 4]]) bean(k, fd(0x8a4a24, .4), [x, y + .2, z], a, .6, true); for (let i = 0; i < 12; i++) k.box(Math.cos(i * 2.4) * (1 + i * .25), y + 1, Math.sin(i * 2.4) * (1 + i * .25), .4, .15, .4, fd(i % 2 ? 0x4a8a30 : 0xd83a20)); }],
  liver_cooked: [0, liver('animal', { cooked: true })], mutant_liver_cooked: [0, liver('mutant', { cooked: true })],
  liver_onion: [0, (k) => { const y = plate(k, 8); k.at([0, y, 0], [0, 0, 0], () => liver('animal', { cooked: true })(k), .95); for (const [x, z, a] of [[-2.6, -2, 0], [.8, 1, .3], [3, -2.4, .1], [-3.6, 2, .2], [1.4, -3.4, 0]]) { k.at([x, y + 1.7 + a, z], [a, 0, a], () => { k.ring(0, 0, 0, 1.3, .22, fd(0xe8c88a), { n: 10, k: 4 }); k.ring(.1, .1, 0, .8, .2, fd(0xd8a858), { n: 8, k: 4 }); }); } }],
  brain_cooked: [0, brain('animal', { cooked: true })], mutant_brain_cooked: [0, brain('mutant', { cooked: true })], lung_cooked: [0, lung('animal', { cooked: true })], mutant_lung_cooked: [0, lung('mutant', { cooked: true })],
  cooked_marrow: [0, marrow('animal', { cooked: true })], sweetbread_cooked: [0, sweetbread('animal', { cooked: true })],
  stomach: [0, stomach()], stomach_large: [0, stomach('animal', { large: true })], stomach_boiled: [0, stomach('animal', { large: true, boiled: true })], small_stomach_boiled: [0, stomach('animal', { boiled: true })],
  hstomach: [0, stomach('human')], hstomach_large: [0, stomach('human', { large: true })], hstomach_boiled: [0, stomach('human', { large: true, boiled: true })], small_hstomach_boiled: [0, stomach('human', { boiled: true })],
  demihuman_stomach: [0, stomach('demi')], demihuman_stomach_large: [0, stomach('demi', { large: true })], demihuman_stomach_boiled: [0, stomach('demi', { large: true, boiled: true })], small_demihuman_stomach_boiled: [0, stomach('demi', { boiled: true })],
  offal: [0, offal(0xe09a90, 0x6e2222, 0x8a2a30)], offal_cooked: [0, offal(0xb8804e, 0x5a3220, 0x6a3a24)],
  tainted_innards: [0, offal(0x7a7a58, 0x3a2e2a, 0x4a3a3a, { drip: 0x3a3a1e, sacs: 0x9aa04a })], tainted_innards_human: [0, offal(0x9a7a70, 0x4a2a30, 0x5a4a30, { drip: 0x4a1e20 })],
  mutant_bug_organs: [0, offal(0x9ab060, 0x4a5a2a, 0x7a8a3a, { sacs: 0xd8c050 })], mutant_bug_organs_cooked: [0, offal(0x9a7a40, 0x4a3a1e, 0x6a4a28, { sacs: 0xb08038 })],
  // Book lungs: leaves stacked in a pouch.
  mutant_bug_lungs: [0, (k) => { for (const x of [-1, 1]) k.at([x * 2.8, 0, 0], [0, x * .15, 0], () => { for (let i = 0; i < 8; i++) k.at([0, .3 + Math.sin(i * .45) * .3, -3.2 + i * .9], [-.5, 0, 0], () => k.plate([[-2.2, 0], [-1.6, -1.8], [0, -2.5], [1.6, -1.8], [2.2, 0]].map(([a, b]) => [a * (1 - Math.abs(i - 3.5) * .07), b * 1.2]), 0, .3, fd(i % 2 ? 0xb8c080 : 0x8a9a5a))); }); sweep(k, [[0, .6, -4.4], [0, .8, -1], [0, .8, 2.6], [.4, .5, 4.6]], [.6, .8, .7, .4], fd(0x6a7a3a)); }],
  mutant_bug_hydrogen_sacs: [0, (k) => { const m = gl(0xc8dcd4); [[0, 1.6, 0, 1.7], [2.6, 1.4, -.6, 1.4], [-2.5, 1.3, .4, 1.3], [.6, 1.3, -2.6, 1.3], [-1, 1.3, 2.5, 1.3], [1.6, 3.6, .3, 1.5], [-1.2, 3.7, -.8, 1.4], [2.2, 1.2, 2.2, 1.2], [.2, 5.4, .2, 1.3], [-2.4, 1.1, -2.2, 1.1]].forEach(([x, y, z, r], i) => { k.ball(x, y, z, r, r, r, m, { n: 9 }); k.ball(x, y - r * .5, z, r * .25, r * .25, r * .25, fd(0xb88a80)); }); sweep(k, [[0, .3, 0], [.4, 2.6, -.2], [0, 4.4, 0]], .3, fd(0xc08a80), { n: 5 }); }],
  // A ridged tube like an accordion.
  nether_huntsman_organ: [0, (k) => { const c = 0x54303a; for (let i = 0; i < 9; i++) { const x = -4 + i, y = 2.6 + Math.sin(i * .5) * .5; k.lie('x', x - .25, y, 0, 1.6, .5, fd(shade(c, .7)), { r1: 2.5, n: 10 }); k.lie('x', x + .25, y, 0, 2.5, .5, fd(c, .4), { r1: 1.6, n: 10 }); } sweep(k, [[-4.4, 2.8, 0], [-5.6, 2.8, -.4], [-7, 1.6, -1]], [1.5, 1, .7], fd(0x7a4a50)); sweep(k, [[4.4, 2.2, 0], [5.6, 2, .4], [6.6, 1.4, 1.6], [6.6, .8, 2.8]], [1.5, 1, .8, .7], fd(0x7a4a50)); }],
}, 'redo-food-organs.js');
