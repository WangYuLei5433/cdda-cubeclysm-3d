// Lobster, crayfish of every size, razorclaws and woodlice.
import { V, area, bead, blob, blotches, bonePlate, chain, flat, fur, hull, ink, limb, picture, plain, plate, shade, sides, skinPoint, spots, wrap } from './monsters-fauna-kit.js';
import { antenna, chitin, leg, legPaint, tergites } from './monsters-fauna-bug-kit.js';

const METAL = { metal: true };

/** A pincer: palm and two fingers. o: root, dir (turn), len, wide, open, teeth ('molar' | 'saw' | 'spine'). */
function pincer(p, name, s, [x, y, z], { len = .42, wide = .11, thick = .075, open = .10, inward = .12, teeth = 'saw', color, tip = shade(color, 1.35), n = 5, opts = {} }) {
  const palm = [[x, y, z, wide * .34, thick * .5], [x + s * .010, y, z - len * .10, wide * .72, thick * .86], [x - s * inward * .2, y + .005, z - len * .32, wide, thick], [x - s * inward * .45, y, z - len * .52, wide * .82, thick * .86]];
  wrap(p, name + '-palm', palm, chitin(name, color, spots(18, [.7, 1.2], shade(color, .66), [.1, 1, 0, .6])), 10, opts);
  const e = [x - s * inward * .45, y, z - len * .52];
  for (const f of [-1, 1]) { // outer (fixed) and inner (moving) finger
    const o = e[0] + s * f * wide * .46, out = s * f * open;
    const j = [[o, e[1], e[2] + len * .05], [o + out * .55, y, e[2] - len * .20], [o + out * .45, y - .004, e[2] - len * .36], [o - s * f * wide * .30 + out * .1, y - .012, e[2] - len * .50]];
    limb(p, name + '-finger' + f, j, [wide * .42, wide * .32, wide * .20, wide * .03], chitin(name + f, color, area([.8, 1, 0, 1], tip)), 7, opts);
    for (let i = 0; i < n; i++) {
      const t = (i + .4) / n, a = j[0].map((q, k) => q + (j[2][k] - q) * t), r = teeth === 'molar' ? wide * .13 : wide * .09;
      const c = [a[0] - s * f * wide * (.36 - t * .16) + out * .12, a[1], a[2]];
      if (teeth === 'molar') blob(p, `${name}-molar${f}${i}`, [r, r, r], c, flat(0xd9cfb4), {}, 3, 6);
      else chain(p, `${name}-tooth${f}${i}`, [c, [c[0] - s * f * wide * .22, c[1], c[2] - .006]], [r, .001], flat(0xd9cfb4), 4);
    }
  }
}

function crayfish(p, id, o) {
  const { color, under = shade(color, 1.4), limbColor = shade(color, 1.12), claws, high = .20, stout = 1, tail = 1, whip = 1, bumps = 0, eyes = 1, legR = 1 } = o;
  const y = high, shell = chitin(id, color, ...(o.marks ?? []), (g) => g.line([[.62, .02], [.66, .30], [.60, .62]], .8, shade(color, .55)));
  wrap(p, 'carapace', [[0, y + .015, -.46, .018, .016], [0, y + .010, -.36, .058 * stout, .050], [0, y, -.26, .115 * stout, .100, .085], [0, y, -.08, .150 * stout, .135, .095], [0, y - .004, .08, .150 * stout, .125, .090], [0, y - .010, .17, .122 * stout, .100, .075]], shell, 12);
  chain(p, 'rostrum', [[0, y + .055, -.30], [0, y + .058, -.44], [0, y + .075, -.55]], [.042, .026, .002], fur(shade(color, 1.1), id + 'r'), 5);
  const rows = [[y - .012, .13, .120 * stout, .095, .070]];
  for (let i = 1; i <= 6; i++) rows.push([y - .012 - i * .006 * tail, .13 + i * .075 * tail, (.128 - i * .009) * stout, .092 - i * .007, .065 - i * .004]);
  tergites(p, 'tail-segment', rows, (i) => chitin(id + i, i % 2 ? color : shade(color, .88), ...(o.marks ?? [])), { lap: .35 });
  const [ey, ez] = rows.at(-1);
  const fan = chitin(id + 'fan', shade(color, 1.05), (g) => { for (let i = 2; i < g.w; i += 4) g.line([[i / g.w, .1], [i / g.w, 1]], .4, shade(color, .7)); });
  plate(p, 'telson', [[0, -.040], [.10, -.055], [.17, -.040], [.185, 0], [.17, .040], [.10, .055], [0, .040]], (a, b) => [b * stout, ey - a * .25, ez + a], .020, fan);
  for (const s of sides) {
    for (const [k, turn] of [[0, .45], [1, .95]]) plate(p, `tail-fan${s}${k}`, [[0, -.02], [.07, -.055], [.15, -.055], [.18, -.005], [.15, .040], [.06, .035], [0, .02]], (a, b) => [s * (.045 * stout + a * Math.sin(turn) + b * Math.cos(turn)), ey - .006 - a * .22 - k * .008, ez - .015 + a * Math.cos(turn) - b * Math.sin(turn)], .016, fan);
    for (let i = 0; i < 4; i++) blob(p, `swimmeret${s}${i}`, [.018, .040, .014], [s * .060 * stout, y - .085, .20 + i * .075 * tail], fur(under, id), {}, 3, 6);
    limb(p, 'eye-stalk' + s, [[s * .045, y + .045, -.35], [s * .080, y + .070, -.40]], [.018 * eyes, .021 * eyes], fur(limbColor, id), 6);
    blob(p, 'eye' + s, [.026 * eyes, .026 * eyes, .026 * eyes], [s * .086, y + .075, -.41], ink, {}, 4, 8);
    blob(p, 'eye-glint' + s, [.007 * eyes, .007 * eyes, .006 * eyes], [s * .096, y + .088, -.430], flat(0xd9dadb), {}, 2, 5);
    antenna(p, 'long-antenna' + s, [[s * .055, y + .010, -.38], [s * .16, y + .10, -.52], [s * .34 * whip, y + .26, -.46], [s * .50 * whip, y + .24, -.16], [s * .60 * whip, y + .13, .16 * whip]], .017, o.whipColor ?? limbColor);
    for (const k of [0, 1]) antenna(p, `antennule${s}${k}`, [[s * .025, y + .020, -.42], [s * (.04 + k * .03), y + .06 + k * .02, -.54], [s * (.06 + k * .05), y + .07 + k * .04, -.64]], .009, limbColor);
    plate(p, 'antenna-scale' + s, [[0, -.018], [.10, -.028], [.13, 0], [.10, .024], [0, .018]], (a, b) => [s * (.055 + b + a * .3), y + .008, -.36 - a], .012, fur(limbColor, id));
    // Great claws on an arm of three joints.
    const c = Array.isArray(claws) ? claws[s < 0 ? 0 : 1] : claws, k = c.arm ?? 1;
    const w = [s * (.23 * k + .05), y + (c.lift ?? .02), -.50 * k];
    limb(p, 'claw-arm' + s, [[s * .10 * stout, y - .035, -.18], [s * .21 * k, y - .03, -.24], [s * (.27 * k + .01), y + .015, -.36 * k], w], [.030 * legR, .040 * legR, .040 * legR, .036 * legR], legPaint(id + 'arm', limbColor), 7);
    pincer(p, 'claw' + s, s, w, { color, ...c });
    for (let i = 0; i < 4; i++) {
      const z = -.13 + i * .080, r = (i - 1.2) * .12;
      leg(p, `walking-leg${s}${i}`, s, [[.10 * stout, y - .045, z], [.23 + .02 * i, y + .045 * (o.stance ?? 1), z + r * .4], [.33 + .015 * i, y * .42, z + r * .8], [.36 + .02 * i, .008, z + r * 1.1]], [.024 * legR, .021 * legR, .015 * legR, .005], legPaint(id + i, limbColor), i < 2 ? { claw: .030 } : {});
    }
  }
  if (bumps) for (let i = 0; i < bumps; i++) { const h = skinPoint(p, i % 3 ? 'carapace' : 'claw' + (i % 2 ? 1 : -1) + '-palm', .25 + (i * .618) % .65, -70 + (i * 47) % 140); if (h) o.bump(p, h, i); }
  o.more?.(p, y);
}

// Razorclaws hold the front of the body up on stilts of iron-dark chitin; sword blades for pincers.
function razorclaw(p, id, { color, edge, alpha }) {
  const k = alpha ? 1.12 : 1, y = .46, iron = (n, c = color) => chitin(id + n, c, spots(24, [.6, 1.4], shade(c, .62), [0, 1, 0, .7]), area([0, 1, .06, .10], shade(c, 1.45)));
  wrap(p, 'thorax-shell', [[0, y + .20, -.44, .06, .06], [0, y + .17, -.36, .16 * k, .12, .10], [0, y + .10, -.18, .25 * k, .19, .15], [0, y + .01, .04, .26 * k, .18, .15], [0, y - .07, .20, .19 * k, .13, .11]], iron('t'), 12, METAL);
  tergites(p, 'back-plate', [[y - .07, .15, .185 * k, .13, .09], [y - .11, .28, .180 * k, .125, .08], [y - .16, .40, .155 * k, .11, .07], [y - .22, .51, .125 * k, .09, .06], [y - .28, .60, .090 * k, .07, .05]], (i) => iron('b' + i, i % 2 ? color : shade(color, .85)), { flare: 1.12 });
  // Ridge of keels along the back; the alpha's are a crown of horns.
  for (let i = 0; i < (alpha ? 7 : 5); i++) { const z = -.34 + i * .10, h = skinPoint(p, 'thorax-shell', Math.min(.98, .12 + i * .13), 0); if (h) chain(p, 'keel' + i, [[0, h.at.y - .03, z], [0, h.at.y + (alpha ? .10 : .04) + (i % 2) * .02, z + .05], [0, h.at.y + (alpha ? .16 : .055), z + .13]], [.045, .024, .002], fur(edge, id + 'k'), 5); }
  // Screech organ: a throat of ribbed plates below the mouth feelers.
  for (let i = 0; i < 4; i++) wrap(p, 'screech-rib' + i, [[0, y + .11 - i * .045, -.40 + i * .012, .085 - i * .008, .020], [0, y + .10 - i * .045, -.46 + i * .016, .070 - i * .008, .012]], picture(id + 's' + i, plain(shade(edge, .72)), area([.7, 1, 0, 1], 0x2a1720)), 8);
  for (const s of sides) {
    limb(p, 'eye-stalk' + s, [[s * .08, y + .23, -.38], [s * .13, y + .33, -.43]], [.026, .024], fur(shade(color, 1.2), id), 6);
    blob(p, 'eye' + s, [.036, .036, .036], [s * .134, y + .345, -.44], flat(alpha ? 0xf2c63a : 0xd84a7a), {}, 4, 8);
    blob(p, 'pupil' + s, [.014, .024, .012], [s * .140, y + .345, -.470], ink, {}, 3, 6);
    for (let i = 0; i < 3; i++) antenna(p, `mouth-feeler${s}${i}`, [[s * (.03 + i * .025), y + .14, -.43], [s * (.06 + i * .04), y + .06, -.54], [s * (.05 + i * .04), y - .04, -.52 + i * .02]], .017, shade(color, 1.25));
    antenna(p, 'antenna' + s, [[s * .06, y + .21, -.43], [s * .16, y + .42, -.56], [s * .30, y + .50, -.34], [s * .38, y + .42, -.02]], .018, shade(edge, .9));
    // Sword arm: two joints, then a pair of straight blades, the outer one long.
    const wrist = [s * .46 * k, y + .24, -.52];
    limb(p, 'sword-arm' + s, [[s * .20, y + .09, -.24], [s * .40 * k, y + .20, -.16], [s * .50 * k, y + .30, -.34], wrist], [.060, .068, .066, .050], iron('a'), 8, METAL);
    blob(p, 'sword-guard' + s, [.085, .060, .075], wrist, iron('g', shade(color, 1.1)), METAL, 4, 9);
    const L = alpha ? .96 : .70, blade = (n, dx, len, wide) => {
      const a = [wrist[0] + s * dx, wrist[1] - .01, wrist[2] - .03], tip = [a[0] - s * (.10 + dx * 1.1), a[1] - .17, a[2] - len], at = (t) => a.map((q, i) => q + (tip[i] - q) * t);
      const pts = []; for (const [t, w] of [[0, .55], [.16, 1], [.55, .92], [.84, .62]]) { const c = at(t); pts.push(V(c[0], c[1] + wide * w, c[2]), V(c[0], c[1] - wide * w * .7, c[2]), V(c[0] + .020 * w, c[1] + .01, c[2]), V(c[0] - .020 * w, c[1] + .01, c[2])); }
      hull(p, n + s, [...pts, V(...tip)], fur(edge, id + n), METAL);
      for (let i = 0; i < 4; i++) { const c = at(.18 + i * .17); chain(p, `${n}-notch${s}${i}`, [[c[0], c[1] - wide * .52, c[2]], [c[0], c[1] - wide * 1.05, c[2] - .03]], [.016, .001], fur(shade(edge, 1.15), id), 4); }
    };
    blade('long-blade', .035, L, .062); blade('short-blade', -.045, L * .62, .045);
    for (let i = 0; i < 4; i++) {
      const z = -.14 + i * .12, r = (i - 1.3) * .22;
      leg(p, `stilt-leg${s}${i}`, s, [[.19, y - .02, z], [.44, y + .16, z + r * .5], [.60, y * .46, z + r], [.66, .006, z + r * 1.35]], [.040 * k, .036 * k, .026 * k, .004], legPaint(id + 'l' + i, shade(color, 1.08), { dark: shade(edge, .8) }));
    }
    for (let i = 0; i < 3; i++) chain(p, `side-spike${s}${i}`, [[s * .20 * k, y + .08, -.22 + i * .14], [s * (.34 + (alpha ? .06 : 0)) * k, y + .12, -.20 + i * .15]], [.036, .001], fur(edge, id), 5);
  }
  for (const s of sides) chain(p, 'tail-hook' + s, [[s * .05, y - .30, .60], [s * .09, y - .29, .74], [s * .06, y - .18, .84]], [.036, .022, .001], fur(edge, id), 5);
}

function woodlouse(p, id, { color, young }) {
  const n = 7, y = .17, L = young ? .37 : .46, seg = (i, m = 1) => { const t = i / n, k = Math.sin(Math.PI * (.16 + t * .70)); return [y, -L + 2 * L * t * .84, (young ? .19 : .25) * k * m, (young ? .13 : .16) * k * m, .05]; };
  const plateP = (i) => chitin(id + i, shade(color, i % 2 ? 1 : .92), (g) => { for (const v of [.18, .36, .54]) g.rect(.45, v, .30, .05, shade(color, 1.3)); }, area([.88, 1, 0, 1], shade(color, young ? .9 : 1.35)));
  const rows = Array.from({ length: n + 1 }, (_, i) => seg(i)); tergites(p, 'back-plate', rows, plateP, { flare: 1.10, lap: .30, facets: 14 });
  const [, z7, w7] = rows.at(-1);
  tergites(p, 'tail-plate', [[y - .01, z7, w7 * .86, .085, .03], [y - .015, z7 + .035, w7 * .74, .072, .03], [y - .020, z7 + .070, w7 * .60, .058, .03], [y - .028, z7 + .105, w7 * .42, .040, .025]], (i) => plateP(i + 9), { flare: 1.08, lap: .4 });
  wrap(p, 'head', [[0, y - .005, -L - .075, .07, .045], [0, y, -L - .045, young ? .118 : .112, .078], [0, y, -L + .03, young ? .115 : .12, .090]], chitin(id + 'h', shade(color, .9)), 10);
  for (const s of sides) {
    // Skirt points of every plate, legs under it.
    for (let i = 0; i < n; i++) {
      const [, z, w] = seg(i + .75);
      hull(p, `side-lobe${s}${i}`, [V(s * w * .90, y + .02, z - .045), V(s * w * .92, y + .025, z + .035), V(s * w * 1.14, y - .055, z - .015), V(s * w * 1.12, y - .060, z + .055), V(s * w * .85, y - .045, z)], fur(shade(color, young ? 1.05 : 1.2), id + i));
      if (young && i === n - 1) continue; // a manca has only six pairs
      leg(p, `leg${s}${i}`, s, [[w * .55, y - .035, z - .02], [w * 1.02, y - .055, z + (i - 3) * .012], [w * 1.22, .045, z + (i - 3) * .030], [w * 1.30, .004, z + (i - 3) * .045]], [.020, .017, .012, .003], legPaint(id + 'l', shade(color, 1.35)), { facets: 5 });
    }
    blob(p, 'eye' + s, [.014, .022, .024], [s * (young ? .112 : .108), y + .025, -L - .030], ink, {}, 3, 7);
    antenna(p, 'elbowed-antenna' + s, [[s * .06, y - .005, -L - .06], [s * .15, y + .045, -L - .11], [s * .20, y + .010, -L - .21], [s * .25, y - .05, -L - .29]], .017, shade(color, .85));
    chain(p, 'tail-prong' + s, [[s * w7 * .22, y - .035, z7 + .09], [s * w7 * .32, y - .05, z7 + .165]], [.022, .004], fur(shade(color, .8), id), 5);
  }
}

export const CRUSTACEANS = {
  fish_lobster: (p, id) => crayfish(p, id, {
    color: 0x35503f, limbColor: 0x4a5a3c, whipColor: 0xb0472c, high: .19, tail: 1.05, marks: [blotches(10, 3, [0x1e3230, 0x6a5a34], [.1, 1, 0, .6]), area([0, 1, .80, 1], 0xb06a3a)],
    // A heavy crusher and a slimmer cutter.
    claws: [{ len: .60, wide: .135, thick: .092, teeth: 'molar', n: 5, open: .085, tip: 0xb5562f, arm: 1.05 }, { len: .58, wide: .098, thick: .068, teeth: 'saw', n: 8, open: .070, tip: 0xb5562f, arm: 1.05 }],
  }),
  fish_crayfish: (p, id) => crayfish(p, id, {
    color: 0x8f4630, limbColor: 0xb06a45, high: .165, stout: .84, tail: 1.10, whip: 1.15, marks: [spots(26, [.6, .9], 0x4a241c, [.1, 1, 0, .6])], claws: { len: .38, wide: .066, thick: .046, open: .055, tip: 0xe0843c, n: 6, arm: .92 },
  }),
  // Brown, long feelers, claws held ready.
  crayfish_small: (p, id) => crayfish(p, id, {
    color: 0x6f4a2c, limbColor: 0x8d6440, whipColor: 0xc08a58, high: .22, stance: 1.3, whip: 1.45, marks: [blotches(12, 3, [0x4c311d, 0x96714a], [.05, 1, 0, .6])], claws: { len: .46, wide: .092, thick: .064, open: .085, lift: .08, tip: 0xc77a3c, n: 6 },
  }),
  // Walks on land: thick legs, spined shoulders and huge open claws raised high.
  giant_crayfish: (p, id) => crayfish(p, id, {
    color: 0xa03a28, limbColor: 0xb8543a, high: .30, stance: 1.6, stout: 1.12, legR: 1.5, whip: 1.1, marks: [blotches(14, 4, [0x6d2420, 0xc4653f], [.05, 1, 0, .6]), spots(22, [.8, 1.3], 0xe0a070, [.1, .9, .3, .6])], claws: { len: .62, wide: .145, thick: .098, open: .15, lift: .16, tip: 0x3a1c1a, n: 6, arm: 1.12 },
    bumps: 16, bump: (q, h, i) => chain(q, 'thorn' + i, [[h.at.x, h.at.y, h.at.z], h.at.clone().addScaledVector(h.n, .055).add(V(0, .01, -.02)).toArray()], [.018, .001], flat(0xd9a27a), 5),
  }),
  // Grey bulk: barnacles, slabs of armour, pincers like excavators, a short tail.
  crayfish_mega: (p, id) => crayfish(p, id, {
    color: 0x767a7c, limbColor: 0x8a8d8c, whipColor: 0x9c8f7e, high: .28, stance: 1.35, stout: 1.42, legR: 2.0, tail: .86, whip: 1.0, eyes: .8, marks: [blotches(18, 5, [0x565b60, 0x8f928c, 0x66705f], [0, 1, 0, .8])], claws: { len: .74, wide: .205, thick: .145, open: .14, lift: .04, inward: .22, tip: 0x3c3d42, teeth: 'molar', n: 6, arm: 1.18 },
    bumps: 26, bump: (q, h, i) => (i % 2 ? bonePlate(q, 'slab' + i, h, .058, 0x8c9092, { lift: .25 }) : (chain(q, 'barnacle' + i, [h.at.clone().addScaledVector(h.n, -.01).toArray(), h.at.clone().addScaledVector(h.n, .030).toArray()], [.030, .016], fur(0xc9c5b4, 'barn' + i), 7), bead(q, 'barnacle-hole' + i, { at: h.at.clone().addScaledVector(h.n, .026), n: h.n }, .010, flat(0x2b2a2a)))),
  }),
  // A hatchling: swollen head with a yolk hump, huge eyes, thin limbs, curled translucent tail without a fan.
  crayfish_giant_larva: (p, id) => {
    const c = 0xd98f74, y = .24;
    wrap(p, 'swollen-carapace', [[0, y - .02, -.27, .05, .05], [0, y, -.21, .12, .10, .10], [0, y + .03, -.08, .185, .20, .14], [0, y + .02, .07, .165, .18, .12], [0, y - .01, .16, .09, .09]], picture(id, plain(c, .08), spots(20, [.7, 1.1], 0xa8402c, [0, 1, 0, .6]), area([.35, .75, 0, .34], 0xe8b04a)), 12);
    chain(p, 'bent-brow-thorn', [[0, y + .05, -.24], [0, y + .01, -.36], [0, y - .04, -.38]], [.028, .016, .002], fur(c, id), 5);
    const t = [[0, y - .01, .13], [0, y + .0, .24], [0, y - .04, .34], [0, y - .11, .39], [0, y - .175, .36], [0, y - .20, .28]];
    for (let i = 1; i < t.length; i++) wrap(p, 'tail-ring' + i, [[...t[i - 1], .085 - i * .009, .070 - i * .008], [...t[i], .080 - i * .010, .062 - i * .008]], picture(id + i, plain(shade(c, i % 2 ? 1.12 : .96))), 9);
    blob(p, 'tail-paddle', [.050, .016, .055], [0, y - .205, .235], fur(shade(c, 1.15), id), {}, 3, 8);
    for (const s of sides) {
      limb(p, 'eye-stalk' + s, [[s * .07, y + .06, -.20], [s * .14, y + .09, -.26]], [.030, .036], fur(c, id), 6);
      blob(p, 'great-eye' + s, [.062, .062, .062], [s * .155, y + .10, -.285], ink, {}, 5, 10); blob(p, 'glint' + s, [.016, .016, .012], [s * .180, y + .128, -.335], flat(0xf0f0ea), {}, 2, 5);
      antenna(p, 'stub-antenna' + s, [[s * .05, y - .01, -.25], [s * .12, y, -.38], [s * .20, y + .05, -.44]], .015, c);
      limb(p, 'thin-claw-arm' + s, [[s * .12, y - .07, -.12], [s * .22, y - .10, -.20], [s * .22, y - .09, -.34]], [.022, .022, .026], fur(shade(c, 1.1), id), 6);
      for (const f of [-1, 1]) chain(p, 'hooked-finger' + s + f, [[s * .22 + f * .012, y - .09, -.33], [s * .22 + f * .034, y - .09, -.40], [s * .22 + f * .004, y - .12, -.46]], [.018, .013, .001], fur(shade(c, 1.1), id), 5);
      for (let i = 0; i < 4; i++) leg(p, `thin-leg${s}${i}`, s, [[.10, y - .09, -.06 + i * .055], [.21, y - .06, -.08 + i * .08], [.27, .07, -.08 + i * .10], [.28, .004, -.07 + i * .11]], [.017, .014, .010, .003], legPaint(id + i, shade(c, 1.1)), { facets: 5 });
    }
  },
  razorclaw: (p, id) => razorclaw(p, id, { color: 0x4b4350, edge: 0x9a8fa6 }),
  alpha_razorclaw: (p, id) => razorclaw(p, id, { color: 0x8c1a1c, edge: 0xc9b3a8, alpha: true }),
  woodlouse: (p, id) => woodlouse(p, id, { color: 0x5f5a55 }),
  woodlouse_manca: (p, id) => woodlouse(p, id, { color: 0xddd6c8, young: true }),
};
