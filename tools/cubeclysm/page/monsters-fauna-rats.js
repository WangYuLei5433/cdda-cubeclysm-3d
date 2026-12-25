// Rats and mice on four feet: vermin, the lab animal and their mutants.
import { V, blob, blotches, chain, flat, fur, gash, ivory, limb, picture, plain, pose, rings, shade, sides, skinPoint, warp } from './monsters-fauna-kit.js';
import { beast, spread, tufts } from './monsters-fauna-beast-kit.js';

const scaly = (id, c) => picture(id + 'tail', plain(c, .10), rings(24, shade(c, .72), .8));
/** A long bare tail from the rump: L long, curling to side s. */
const bare = (L, s = 1, r = .030, up = 0) => Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [s * Math.sin(t * 3.3) * L * .22, -.10 - (up ? -Math.sin(t * 2.4) * up : t < .3 ? t * .45 : .135), t * L, r * (1 - t * .86)]; });
function whiskers(p, q, color, L = .16) { for (const s of sides) for (let i = 0; i < 3; i++) chain(p, `whisker${s}${i}`, [[q.hx + s * q.r * q.mw * .8, q.ny + .006 - i * .014, q.nz + .05], [q.hx + s * (q.r * q.mw + L), q.ny + .05 - i * .045, q.nz + .03 + i * .02]], [.005, .0015], flat(color), 4); }
function incisors(p, q, L, c = 0xe6c86a, low = false) { for (const s of sides) { limb(p, 'incisor' + s, [[q.hx + s * q.r * .10, q.ny - .005, q.nz + .008], [q.hx + s * q.r * .10, q.ny - L * .55, q.nz - .004], [q.hx + s * q.r * .09, q.ny - L, q.nz + .016]], [q.r * .095, q.r * .09, q.r * .05], flat(c), 5); if (low) { const a = q.swing(V(q.hx + s * q.r * .07, q.ny - q.r * q.mh * .3, q.nz + .03)), b = q.swing(V(q.hx + s * q.r * .07, q.ny - q.r * q.mh * .3 + L * .8, q.nz + .02)); limb(p, 'low-incisor' + s, [a.toArray(), b.toArray()], [q.r * .085, q.r * .05], flat(c), 5); } } }
const points = (p, name) => p.blocks.filter((b) => b.name === name).flatMap((b) => b.faces).flatMap((f) => f.p);
const rat = { h: .235, w: .165, d: .175, len: .30, arch: .055, tuck: 1.05, neck: { rise: .005, out: .10, r: .115 }, head: { r: .115, hh: .105, muzzle: .115, mw: .60, mh: .58, drop: .028 }, ears: { kind: 'round', size: .115, inner: 0xb5827c }, eyes: { color: 0x16131a, r: .024, up: .22 }, nose: 0xb57a78, legs: { r: .040, paw: .95, claws: .018, toes: 4, step: .03, color: 0xb58a84 } };

export const RATS = {
  // Sheer black, back to belly, a mangy patch on the flank.
  black_ratkin: (p, id) => { const q = beast(p, id, { ...rat, color: 0x24222a, belly: 0x34303a, w: .145, d: .155, len: .32, head: { ...rat.head, muzzle: .13 }, ears: { ...rat.ears, size: .135, inner: 0x7a5a60 }, legs: { ...rat.legs, color: 0x5a4a50 }, tail: bare(.92, 1, .028), tailPaint: scaly(id, 0x5a4c50) }); whiskers(p, q, 0x8d8890); incisors(p, q, .040); tufts(p, id, 'trunk', 14, { size: .05, color: 0x2a2830, arc: 60 }); for (const s of sides) { const h = skinPoint(p, 'trunk', .68, s * 62); if (h) gash(p, 'mange' + s, h, .036, { long: 1.3, raw: 0x8a6a66, inside: 0x9a7672 }); } },
  // Sitting up to sniff: white, pink eyes, ears and feet, a numbered ear tag.
  lab_ratkin: (p, id) => {
    beast(p, id, { ...rat, color: 0xf0ede6, belly: 0xf6f3ee, w: .17, d: .18, len: .27, neck: { rise: .035, out: .09, r: .115 }, ears: { ...rat.ears, size: .12, color: 0xe3b9b0, inner: 0xd99a94 }, eyes: { color: 0xd63a48, r: .025, up: .22 }, nose: 0xe08a8c, noLegs: true });
    const a = 48; warp(p, () => true, pose({ x: a, about: [0, .12, .22] }));
    const hc = points(p, 'head'), c = hc.reduce((m, v) => m.add(v), V(0, 0, 0)).multiplyScalar(1 / hc.length); warp(p, /^(head|nose|eye|pupil|glint|ear)/, pose({ x: -a + 8, about: c.toArray() }));
    const tip = points(p, 'nose').reduce((m, v) => (v.z < m.z ? v : m)); for (const s of sides) for (let i = 0; i < 3; i++) chain(p, `whisker${s}${i}`, [[s * .05, tip.y - .012 - i * .012, tip.z + .05], [s * .21, tip.y + .03 - i * .045, tip.z + .05]], [.005, .0015], flat(0xcfc6bc), 4);
    for (const s of sides) limb(p, 'incisor' + s, [[s * .012, tip.y - .03, tip.z + .02], [s * .012, tip.y - .075, tip.z + .025]], [.012, .008], flat(0xe9d690), 5);
    const tag = points(p, 'ear1').reduce((m, v) => (v.x > m.x ? v : m)); blob(p, 'ear-tag', [.020, .020, .010], [tag.x - .012, tag.y, tag.z - .012], flat(0x3f86c9), {}, 3, 8);
    const zt = points(p, 'trunk').filter((v) => Math.abs(v.y - .33) < .06).reduce((m, v) => Math.min(m, v.z), 9);
    for (const s of sides) { limb(p, 'held-arm' + s, [[s * .10, .37, zt + .06], [s * .125, .29, zt - .015], [s * .045, .285, zt - .085]], [.036, .027, .016], fur(0xf0ede6, id), 7); for (let i = 0; i < 4; i++) chain(p, `finger${s}${i}`, [[s * .045, .285, zt - .082], [s * (.052 - i * .013), .272 - (i % 2) * .012, zt - .118]], [.009, .003], fur(0xe3a9a2, id), 4); limb(p, 'haunch' + s, [[s * .11, .15, .22], [s * .19, .15, .06], [s * .16, .04, .16]], [.105, .085, .034], fur(0xf0ede6, id + 'ha'), 9); limb(p, 'long-foot' + s, [[s * .16, .026, .17], [s * .165, .020, -.06]], [.030, .024], fur(0xe3a9a2, id + 'f'), 7); for (let i = 0; i < 4; i++) chain(p, `toe${s}${i}`, [[s * .165 + (i - 1.5) * .010, .018, -.05], [s * .165 + (i - 1.5) * .024, .008, -.115]], [.011, .003], fur(0xe3a9a2, id), 4); }
    limb(p, 'tail', [[0, .09, .25], [0, .06, .33], [.06, .035, .48], [.20, .025, .60], [.36, .022, .58], [.44, .018, .42], [.40, .012, .28]], [.036, .034, .028, .022, .016, .011, .004], scaly(id, 0xe3b0a8), 8);
  },
  // Cat-sized and hissing: back up, hackles, mouth open on long yellow teeth.
  big_rat: (p, id) => { const q = beast(p, id, { ...rat, color: 0x4f4a4c, belly: 0x8a8078, h: .30, w: .185, d: .20, len: .36, arch: .11, hump: .02, neck: { rise: -.035, out: .11, r: .125 }, head: { r: .13, hh: .115, muzzle: .14, mw: .60, mh: .60, drop: .015, gape: 30 }, ears: { ...rat.ears, size: .105, y: .60 }, eyes: { color: 0x1a1418, r: .026 }, legs: { ...rat.legs, r: .048, claws: .030, color: 0x8a6a66 }, tail: bare(.80, -1, .038, .28), tailPaint: scaly(id, 0x9a7672) }); whiskers(p, q, 0xb5aca4); incisors(p, q, .075, 0xe0b84a, true); tufts(p, id, 'trunk', 26, { arc: 38, size: .10, color: 0x4a4548, lean: [0, .7, .5] }); },
  // Albino mouse: huge ears, thin body, hair on end, sparks.
  zap_rat: (p, id) => {
    const q = beast(p, id, { ...rat, color: 0xf0eeee, belly: 0xffffff, w: .15, d: .155, len: .25, arch: .07, h: .24, head: { ...rat.head, r: .125, hh: .115, muzzle: .085 }, neck: { rise: .045, out: .09, r: .10 }, ears: { kind: 'round', size: .215, inner: 0xe6aaa8, y: .62 }, eyes: { color: 0xe0404e, r: .032, up: .2, glow: true }, nose: 0xe08a8c, legs: { ...rat.legs, color: 0xe3a9a2 }, tail: bare(.85, 1, .024, .34), tailPaint: scaly(id, 0xe3b0a8) }); whiskers(p, q, 0xe6f4ff, .19); incisors(p, q, .036, 0xf0e6c0);
    tufts(p, id, 'trunk', 30, { arc: 80, size: .10, color: 0xf0eeee, lean: [0, .1, .1], r: .18 });
    const pts = []; for (let i = 0; i < 6; i++) { const h = skinPoint(p, 'trunk', .15 + i * .14, i % 2 ? 48 : -44); if (!h) continue; const e = h.at.clone().addScaledVector(h.n, .13), m = h.at.clone().addScaledVector(h.n, .06); pts.push(e.toArray()); limb(p, 'arc' + i, [h.at.toArray(), [m.x + .025, m.y - .02, m.z + .03], [m.x - .02, m.y + .035, m.z - .02], [e.x + .02, e.y, e.z + .025]], [.010, .009, .008, .002], flat(0x9fdcff), 4, { glow: true }); }
    p.faunaFx = { kind: 'spark', points: pts, color: 0xbfe8ff, size: .020, n: 2 };
  },
  // A mass of claws and teeth: mole shoulders, fangs beyond counting, small eyes.
  tunnel_rat: (p, id) => {
    const q = beast(p, id, { ...rat, color: 0x5d5236, belly: 0x7d6d4c, h: .36, w: .25, d: .24, len: .42, arch: .02, hump: .05, neck: { rise: -.04, out: .14, r: .175 }, head: { r: .165, hh: .14, muzzle: .17, mw: .78, mh: .70, drop: .02, gape: 34 }, ears: { ...rat.ears, size: .085, y: .55 }, eyes: { color: 0xd9a33a, r: .020 }, nose: 0x9a6a62, legs: { r: .070, paw: 1.15, claws: .13, fore: 1.25, clawColor: 0xd6cba6, toes: 4, color: 0x6d5a44, step: .05 }, tail: bare(.50, 1, .046), tailPaint: scaly(id, 0x8a6a5a), teeth: { n: 7, size: .042, fang: 2 }, marks: [blotches(6, 3, [0x7a6844, 0x453c28], [0, 1, 0, .7])] });
    incisors(p, q, .13, 0xdcb860, true); whiskers(p, q, 0xa89a7a); tufts(p, id, 'trunk', 26, { arc: 60, size: .09, color: 0x4f4630 }); spread(p, 'trunk', 5, (h, i) => gash(p, 'scar' + i, h, .026, { long: 2.6, raw: 0x8a6a58, inside: 0x5a3a34 }), { arc: 75, k: .3 });
    for (const s of sides) for (let i = 0; i < 2; i++) limb(p, `cheek-tusk${s}${i}`, [[s * (.10 + i * .02), q.ny - .03, q.nz + .10 + i * .06], [s * (.18 + i * .02), q.ny - .06, q.nz + .04 + i * .06], [s * (.17 + i * .03), q.ny + .05, q.nz - .02 + i * .06]], [.026, .020, .002], ivory, 6);
  },
};
