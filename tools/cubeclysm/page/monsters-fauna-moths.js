// Butterflies and moths, their caterpillars and cocoons.
import { V, area, blob, blotches, chain, flat, fur, ink, limb, line, picture, plain, plate, shade, sides, skinPoint, spots, warp, wrap } from './monsters-fauna-kit.js';
import { antenna, facetEye, grub, walk, legPaint, wing } from './monsters-fauna-bug-kit.js';

// Wing outlines in fractions [along, across]: across .5 = front edge.
const FORE = { round: [[0, .06], [.25, .30], [.60, .48], [.90, .50], [1, .36], [.97, .05], [.86, -.24], [.62, -.42], [.30, -.44], [.05, -.16]],
  hooked: [[0, .06], [.25, .32], [.62, .50], [.92, .48], [1, .30], [.92, .06], [.90, -.18], [.72, -.40], [.32, -.46], [.05, -.16]],
  long: [[0, .08], [.3, .32], [.7, .48], [1, .42], [.98, .22], [.84, -.10], [.60, -.32], [.28, -.42], [.04, -.18]] };
const HIND = { round: [[0, .10], [.35, .40], [.75, .44], [.98, .20], [1, -.12], [.86, -.40], [.55, -.50], [.22, -.38], [.03, -.12]],
  scallop: [[0, .10], [.35, .42], [.70, .46], [.90, .32], [.88, .20], [.99, .08], [.94, -.04], [1, -.18], [.88, -.24], [.86, -.42], [.70, -.38], [.55, -.50], [.24, -.38], [.03, -.12]],
  tailed: [[0, .10], [.30, .34], [.50, .36], [.58, .14], [.66, .02], [.88, .06], [1, .16], [1.0, .02], [.90, -.10], [.66, -.18], [.52, -.40], [.28, -.44], [.03, -.14]] };
/** Rows of moon spots along the outer edge. */
const edge = (color, dots, n = 5, u = .90) => (g) => { for (let j = 0; j < g.h; j++) for (let i = Math.round(u * g.w - g.r() * 2); i < g.w; i++) g.px(i, j, color); if (dots) for (let k = 0; k < n; k++) g.dot((u + 1) / 2, (k + .5) / n, 1.2, dots); };
const eyeSpot = (u, v, r, ...rings) => (g) => rings.forEach((c, i) => g.dot(u, v, g.h * r * (1 - i / rings.length), c));

/**
 * wings: [fore, hind] = { shape, span, width, lift, sweep, paint, ragged } spread to the sides;
 * rest: moth roof (wings swept back and low).
 */
function flutter(p, id, { body, fuzz, belly = shade(body, 1.3), fat = 1, feel = 'club', fore, hind, tongue = true, eyes = 0x2f2530, y = .34, legs = 1, glass }) {
  wrap(p, 'thorax', [[0, y, -.24, .055 * fat, .06 * fat], [0, y + .015, -.16, .100 * fat, .100 * fat], [0, y + .015, -.02, .098 * fat, .098 * fat], [0, y, .06, .06 * fat, .06 * fat]], fur(fuzz ?? body, id + 't'), 10);
  const ab = [[0, y, .03, .058 * fat, .058 * fat]]; for (let i = 1; i <= 6; i++) { const t = i / 6; ab.push([0, y - t * .06, .03 + t * .50, (.080 - t * t * .055) * fat, (.078 - t * t * .052) * fat]); }
  wrap(p, 'abdomen', ab, picture(id + 'a', plain(body, .12), (g) => { for (let k = 1; k < 7; k++) g.rect(k / 7, 0, .03, .75, shade(body, .6)); }, area([0, 1, .75, 1], belly)), 10);
  blob(p, 'head', [.062 * fat, .062 * fat, .055 * fat], [0, y + .015, -.28], fur(shade(fuzz ?? body, .9), id + 'h'), {}, 4, 9);
  for (const s of sides) {
    facetEye(p, 'eye' + s, [s * .052 * fat, y + .020, -.295], .040 * fat, eyes);
    if (feel === 'club') limb(p, 'antenna' + s, [[s * .02, y + .06, -.32], [s * .10, y + .20, -.46], [s * .17, y + .29, -.60], [s * .18, y + .30, -.63]], [.006, .006, .007, .016], ink, 5);
    else { // feathered
      const q = [[s * .025, y + .055, -.31], [s * .10, y + .14, -.42], [s * .19, y + .17, -.52]]; antenna(p, 'antenna' + s, q, .010, shade(body, .8));
      plate(p, 'feather' + s, [[0, 0], [.18, -.40], [.50, -.50], [.85, -.30], [1, 0], [.85, .30], [.50, .50], [.18, .40]], (u, v) => [s * (.03 + u * .17), y + .06 + u * .12 + (1 - u) * u * .06, -.32 - u * .20 + v * .13], .006, picture(id + 'f', plain(shade(body, 1.1)), (g) => { for (let k = 1; k < 9; k++) g.line([[k / 9 - .06, .5], [k / 9 + .05, 0]], .3, shade(body, .6)), g.line([[k / 9 - .06, .5], [k / 9 + .05, 1]], .3, shade(body, .6)); }));
    }
    for (const [k, w] of [['fore', fore], ['hind', hind]]) {
      const front = k === 'fore', root = [s * .06 * fat, y + (front ? .075 : .055) * fat, front ? -.12 : .02], span = w.span, a = w.sweep ?? (front ? -.12 : .45);
      const tip = [root[0] + s * span * Math.cos(a), root[1] + span * (w.lift ?? .35), root[2] + span * Math.sin(a)], c = [s * -Math.sin(a) * w.width, 0, Math.cos(a) * w.width];
      wing(p, `${k}-wing${s}`, root, tip, c, w.shape, w.paint, { thick: .010, glass, droop: w.droop ?? .05 });
    }
  }
  if (tongue) limb(p, 'coiled-tongue', Array.from({ length: 8 }, (_, i) => { const a = -1.2 + i * .85, r = .058 - i * .006; return [0, y - .075 + Math.sin(a) * r, -.345 - Math.cos(a) * r * .9]; }), Array(8).fill(.008), ink, 4);
  walk(p, [[[.05, y - .06, -.18], [.13, y - .04, -.26], [.16, .10, -.30], [.18, .005, -.36]], [[.05, y - .06, -.09], [.16, y - .05, -.09], [.20, .10, -.07], [.23, .005, -.05]], [[.05, y - .06, .0], [.14, y - .05, .08], [.18, .10, .14], [.20, .005, .20]]], [.016 * legs, .013 * legs, .009 * legs, .004 * legs], legPaint(id + 'l', shade(body, .8)), { facets: 5 });
}
const bark = (id, c, dark, light) => picture(id, plain(c, .14), (g) => {
  for (let k = 0; k < 9; k++) { const v = (k + .5) / 9; g.line(Array.from({ length: 7 }, (_, i) => [i / 6, v + (g.r() - .5) * .07]), .5, k % 3 ? dark : light); }
  g.dot(.55, .40, g.h * .11, dark); g.dot(.55, .40, g.h * .075, c); g.dot(.55, .40, g.h * .035, dark); // a knot
  g.line([[.82, 0], [.76, .3], [.84, .55], [.78, 1]], .9, light); g.line([[.30, 0], [.34, .4], [.27, 1]], .9, dark);
});

function cocoon(p, id, moth) {
  // Butterfly: a hanging-chrysalis shape set on the ground, angular, wings pressed under the skin; moth: a silk spindle with leaves.
  if (!moth) {
    const c = 0xa7ad94, rows = [[0, .26, -.62, .06, .06], [0, .30, -.52, .17, .15], [0, .33, -.34, .25, .27], [0, .33, -.14, .24, .24], [0, .31, .06, .26, .25], [0, .28, .28, .22, .21], [0, .23, .48, .14, .14], [0, .17, .62, .05, .06]];
    wrap(p, 'chrysalis', rows, picture(id, plain(c, .08), area([.62, 1, 0, 1], shade(c, .9)), (g) => { for (let k = 0; k < 6; k++) g.rect(.62 + k * .06, 0, .012, 1, shade(c, .62)); g.line([[.16, .30], [.40, .36], [.66, .62]], .9, shade(c, .6)); g.line([[.16, .30], [.30, .75], [.62, .90]], .9, shade(c, .6)); for (let k = 0; k < 4; k++) g.line([[.22, .36 + k * .04], [.60, .62 + k * .08]], .4, shade(c, .7)); }, spots(7, [1, 1.5], 0xd9b64a, [.12, .5, 0, .2])), 12);
    for (const s of sides) for (let i = 0; i < 4; i++) { const h = skinPoint(p, 'chrysalis', .60 + i * .08, s * 28); if (h) chain(p, `back-point${s}${i}`, [h.at.toArray(), h.at.clone().add(V(s * .02, .055, .02)).toArray()], [.035, .003], fur(0xd9b64a, id), 5); }
    chain(p, 'keel', [[0, .52, -.46], [0, .60, -.30], [0, .52, -.06]], [.06, .075, .05], fur(shade(c, .95), id), 6);
    for (let i = 0; i < 9; i++) { const a = i * 2.4; limb(p, 'silk-pad' + i, [[Math.cos(a) * .04, .16, .60], [Math.cos(a) * .15, .05, .70 + Math.sin(a) * .06], [Math.cos(a) * .27, .005, .74 + Math.sin(a) * .14]], [.018, .012, .005], flat(0xdcdcd2), 4); }
    warp(p, () => true, (q) => V(-q.x, q.y, -q.z)); // segmented tail and its silk to the front
  } else {
    const c = 0xb4a68e;
    wrap(p, 'silk-spindle', [[.02, .20, -.68, .04, .04], [.0, .25, -.55, .16, .15], [-.01, .29, -.32, .27, .26], [0, .30, -.02, .30, .28], [.02, .28, .28, .25, .24], [.02, .23, .50, .13, .13], [.03, .18, .66, .03, .03]], picture(id, plain(c, .14), (g) => { for (let k = 0; k < 34; k++) { const u = g.r(), v = g.r(), t = (g.r() - .5) * .5; g.line([[u, v], [u + .22, v + t]], .35, k % 3 ? shade(c, 1.28) : shade(c, .72)); } }), 12);
    for (let i = 0; i < 6; i++) { // dead leaves spun into the silk
      const h = skinPoint(p, 'silk-spindle', .16 + i * .13, [-58, 40, -20, 72, 8, -66][i]); if (!h) continue;
      const u = V(0, 0, 1).applyAxisAngle(h.n, i * 1.3), v = h.n.clone().cross(u), L = .17;
      plate(p, 'leaf' + i, [[-1, 0], [-.5, .42], [.2, .48], [1, 0], [.3, -.45], [-.5, -.40]], (a, b) => { const q = h.at.clone().addScaledVector(u, a * L).addScaledVector(v, b * L).addScaledVector(h.n, .012 + a * a * .05); return q.toArray(); }, .012, picture(id + 'l' + i, plain([0x7a5a34, 0x8c6c3e, 0x5f4a30][i % 3], .14), line([[0, .5], [1, .5]], 0x3f2e1e, .5), line([[.3, .5], [.6, .1]], 0x3f2e1e, .3), line([[.3, .5], [.6, .9]], 0x3f2e1e, .3)));
    }
    for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1, z = -.55 + i * .10; limb(p, 'anchor-thread' + i, [[s * .13, .20, z], [s * .31, .07, z * 1.08], [s * .44, .004, z * 1.18]], [.013, .008, .004], flat(0xdcd2bc), 4); }
  }
}
function caterpillar(p, id, moth) {
  const c = moth ? 0x4f7a3a : 0xa6c864, n = 12, R = (t) => .150 + .040 * Math.sin(Math.PI * Math.min(1, t * 1.02)) - (t > .93 ? .03 : 0);
  const at = grub(p, 'body', moth ? [[0, .52, -.62], [0, .34, -.46], [0, .20, -.20], [0, .19, .10], [0, .19, .42], [0, .19, .68], [0, .22, .84]] : [[.06, .21, -.78], [.05, .20, -.50], [-.02, .21, -.22], [-.03, .33, .06], [0, .30, .32], [.03, .20, .56], [.03, .20, .82]], n, R,
    moth ? picture(id, plain(c, .1), area([0, 1, .62, 1], shade(c, .74)), (g) => { for (let k = 0; k < 8; k++) { const u = .20 + k * .092; g.line([[u, .62], [u + .055, .30]], 1.0, 0xe9e4cf); g.line([[u + .012, .62], [u + .067, .30]], .5, 0x8a4a86); } for (let k = 0; k < 11; k++) g.dot((k + .5) / 12, .70, 1.1, 0xd9673a); })
      : picture(id, plain(c, .08), (g) => { for (let k = 0; k < n; k++) { g.rect((k + .28) / n, 0, .28 / n, .72, 0x24282a); for (const v of [.12, .36, .58]) g.dot((k + .42) / n, v, 1.6, 0xe2a83a); } }));
  const h = at(0).at, tilt = moth ? .06 : 0;
  blob(p, 'head', [.125, .130, .115], [h[0], h[1] - .01 - tilt, h[2] - .09], fur(moth ? 0x6d8f4a : 0x3a3f36, id + 'h'), {}, 5, 10);
  for (const s of sides) {
    for (let i = 0; i < 3; i++) blob(p, `eye${s}${i}`, [.017, .017, .014], [h[0] + s * (.085 + i * .013), h[1] - tilt + .02 - i * .035, h[2] - .165 + i * .022], ink, {}, 3, 6);
    chain(p, 'jaw' + s, [[h[0] + s * .045, h[1] - tilt - .07, h[2] - .17], [h[0] + s * .005, h[1] - tilt - .115, h[2] - .19]], [.034, .010], fur(0x33241c, id), 5);
    chain(p, 'feeler' + s, [[h[0] + s * .07, h[1] - tilt - .035, h[2] - .18], [h[0] + s * .10, h[1] - tilt - .05, h[2] - .235]], [.013, .005], fur(0xc9b48a, id), 4);
    for (let i = 0; i < 3; i++) { const q = at(.07 + i * .075); chain(p, `true-leg${s}${i}`, [[q.at[0] + s * .08, q.at[1] - .10, q.at[2]], [q.at[0] + s * .12, q.at[1] - .20, q.at[2] - .03], [q.at[0] + s * .06, Math.max(.008, q.at[1] - .27), q.at[2] - .05]], [.036, .024, .004], fur(moth ? 0xb5673a : 0x24282a, id), 5); }
    for (const [i, t] of [.42, .52, .62, .72, .95].entries()) { const q = at(t); if (q.at[1] > .27 && !moth && i < 1) continue; chain(p, `sucker-foot${s}${i}`, [[q.at[0] + s * .10, q.at[1] - .08, q.at[2]], [q.at[0] + s * .125, .035, q.at[2]], [q.at[0] + s * .125, .004, q.at[2]]], [.060, .046, .062], fur(shade(c, .85), id), 7); }
  }
  if (moth) { const q = at(.955); limb(p, 'tail-horn', [[0, q.at[1] + .10, q.at[2] - .03], [0, q.at[1] + .28, q.at[2] + .06], [0, q.at[1] + .38, q.at[2] + .20]], [.045, .028, .003], fur(0xa83f34, id), 6); }
  else for (const [i, t] of [.10, .50, .92].entries()) for (const s of sides) { const q = at(t); limb(p, `soft-horn${i}${s}`, [[q.at[0] + s * .05, q.at[1] + .11, q.at[2]], [q.at[0] + s * .13, q.at[1] + .28, q.at[2] + (i - 1.4) * .05], [q.at[0] + s * .17, q.at[1] + .38 - i * .04, q.at[2] + (i - 1.2) * .16]], [.026, .016, .003], ink, 5); }
}

export const MOTHS = {
  // Painted-lady orange with black and white tips.
  butterfly: (p, id) => {
    const o = 0xe2843a, k = 0x2a2328; flutter(p, id, { body: 0x4a3a34, fuzz: 0x7a5a3e, y: .32,
      fore: { shape: FORE.round, span: .62, width: .46, lift: .55, paint: picture(id + 'f', plain(o, .08), area([0, .24, 0, 1], 0xa3643a), area([.70, 1, 0, 1], k), blotches(5, 3, k, [.3, .7, .1, .8]), spots(6, [1.4, 2.2], 0xf4efe2, [.76, .95, .1, .6])) },
      hind: { shape: HIND.round, span: .46, width: .46, lift: .42, paint: picture(id + 'h', plain(o, .08), area([0, .28, 0, 1], 0xa3643a), edge(k, 0xf4efe2), (g) => { for (let i = 0; i < 4; i++) g.dot(.74, .16 + i * .22, 2, k); }) } });
  },
  // Swallowtail: yellow panels in black, blue band, tails.
  butterfly_giant: (p, id) => {
    const yl = 0xe9d46a, k = 0x23212a; flutter(p, id, { body: 0x2a2830, belly: 0xe0c85a, fat: .82, y: .34,
      fore: { shape: FORE.long, span: .92, width: .48, lift: .30, paint: picture(id + 'f', plain(yl, .06), area([0, .10, 0, 1], k), (g) => { for (const u of [.24, .42, .60]) g.line([[u, 0], [u - .05, .55]], 1.4, k); }, edge(k, yl, 7, .82), (g) => { for (let j = 0; j < 8; j++) g.line([[.1, .3], [1, j / 7]], .3, k); }) },
      hind: { shape: HIND.tailed, span: .82, width: .54, lift: .14, sweep: .85, paint: picture(id + 'h', plain(yl, .06), area([.38, 1, 0, 1], k), blotches(5, 2.4, 0x4a7ed0, [.42, .56, .1, .85]), (g) => g.dot(.42, .88, 2.4, 0xd0483a)) } });
  },
  // Emperor: purple velvet, gold filigree and eye spots, a crown of long feelers; drops gold dust.
  butterfly_titan: (p, id) => {
    const v = 0x5a2f8c, gold = 0xe6b93e, deep = 0x2c1a4a; flutter(p, id, { body: 0x4a2f3a, fuzz: 0xd9b25a, belly: gold, fat: 1.12, y: .38,
      fore: { shape: FORE.hooked, span: .98, width: .74, lift: .42, paint: picture(id + 'f', plain(v, .1), area([0, .3, 0, 1], 0x7a3a9c), edge(deep, gold, 8, .88), line([[.84, 0], [.86, 1]], gold, .7), (g) => { for (let i = 0; i < 6; i++) g.line([[0, .4], [.84, i / 5]], .4, gold); }, eyeSpot(.62, .36, .15, gold, deep, 0xe9e0f4, 0x3f7ac9)) },
      hind: { shape: HIND.scallop, span: .78, width: .76, lift: .24, sweep: .62, paint: picture(id + 'h', plain(v, .1), edge(deep, gold, 8, .86), (g) => { for (let i = 0; i < 6; i++) g.line([[0, .4], [.84, i / 5]], .4, gold); }, eyeSpot(.56, .52, .19, gold, deep, 0xd0483a, 0xf4e6b0)) } });
    p.faunaFx = { kind: 'flake', points: [[-.5, .5, .1], [.5, .5, .1], [-.35, .45, .45], [.35, .45, .45]], color: 0xf0cf62, size: .022, n: 3, drop: .5 };
  },
  // Moths at rest: wings swept back like a roof, in wood grain.
  moth: (p, id) => { const c = 0x8c7354; flutter(p, id, { body: 0x9a8264, fuzz: 0xb09a78, feel: 'feather', fat: 1.35, tongue: false, y: .26, eyes: 0x3a2a20,
    fore: { shape: FORE.long, span: .74, width: .46, lift: -.10, sweep: .80, droop: .06, paint: bark(id + 'f', c, 0x4c3a28, 0xc4ac84) },
    hind: { shape: HIND.round, span: .50, width: .40, lift: -.12, sweep: 1.05, droop: .05, paint: picture(id + 'h', plain(0xb8a082, .1), edge(0x6d5438)) } }); },
  // Great moth: broad flat wings with owl eyes in bark.
  moth_giant: (p, id) => { const c = 0x7d7166; flutter(p, id, { body: 0x857868, fuzz: 0xa89a86, feel: 'feather', fat: 1.35, tongue: false, y: .36, eyes: 0x2a2220,
    fore: { shape: FORE.hooked, span: .98, width: .60, lift: .16, sweep: .06, paint: bark(id + 'f', c, 0x3f362e, 0xb8a994) },
    hind: { shape: HIND.scallop, span: .72, width: .62, lift: .06, sweep: .62, paint: picture(id + 'h', plain(shade(c, 1.1), .12), edge(0x3f362e, 0xb8a994, 7, .86), eyeSpot(.50, .50, .24, 0x2c2420, 0xd9b45a, 0x1c181a, 0x8a94a0), line([[.76, 0], [.72, .5], [.78, 1]], 0x3f362e, .8)) } }); },
  // Luna: pale green sails with long twisted tails, maroon leading edge, moon eyes; drops glittering dust.
  moth_titan: (p, id) => { const c = 0xb9e2cd; flutter(p, id, { body: 0xeeeae0, fuzz: 0xf6f3ea, belly: 0xf6f3ea, feel: 'feather', fat: 1.35, tongue: false, y: .42, eyes: 0x3a4a5a,
    fore: { shape: FORE.hooked, span: .92, width: .64, lift: .30, paint: picture(id + 'f', plain(c, .05), area([0, 1, 0, .07], 0x8a5a86), line([[.90, .1], [.86, 1]], 0x8fc4b8, .8), eyeSpot(.52, .30, .10, 0x7a5a86, 0xf0e2a0, 0x4a6a8c, 0xf6f6f0), (g) => { for (let i = 0; i < 5; i++) g.line([[0, .4], [.9, .1 + i * .2]], .3, 0x9ad0be); }) },
    hind: { shape: HIND.tailed, span: 1.12, width: .62, lift: -.10, sweep: 1.08, droop: .08, paint: picture(id + 'h', plain(c, .05), eyeSpot(.32, .50, .11, 0x7a5a86, 0xf0e2a0, 0x4a6a8c, 0xf6f6f0), area([.68, 1, 0, 1], 0xa6d8cf), (g) => g.line([[.55, .55], [1, .40]], .5, 0x8a7aa0)) } });
    p.faunaFx = { kind: 'flake', points: [[-.5, .5, .1], [.5, .5, .1], [-.3, .4, .7], [.3, .4, .7]], color: 0xdff4ff, size: .020, n: 3, drop: .5 }; },
  caterpillar_butterfly: (p, id) => caterpillar(p, id, false),
  caterpillar_moth: (p, id) => caterpillar(p, id, true),
  butterfly_cocoon: (p, id) => cocoon(p, id, false),
  moth_cocoon: (p, id) => cocoon(p, id, true),
  // Barely there: veil wings with holes and hanging rags, a thread of a body, scraps drifting off.
  nether_unviable_butterfly: (p, id) => {
    const c = 0xe0b6c0, veil = (n) => picture(id + n, plain(c, .10), (g) => { for (let i = 0; i < 7; i++) g.line([[0, .45], [.6, i / 6], [1, .1 + i * .13]], .3, 0xf4e2e6); }, blotches(5, 2, 0xc48c9e, [.2, 1, 0, 1]));
    flutter(p, id, { body: 0xd4a4b0, fat: .62, y: .40, eyes: 0xf4e2e6, tongue: false, legs: .8, glass: true,
      fore: { shape: [[0, .06], [.25, .30], [.45, .42], [.50, .22], [.60, .46], [.92, .50], [1, .30], [.80, .16], [.94, .0], [.86, -.24], [.66, -.20], [.62, -.44], [.46, -.26], [.30, -.44], [.05, -.16]], span: .80, width: .58, lift: .50, paint: veil('f') },
      hind: { shape: [[0, .10], [.35, .40], [.62, .44], [.60, .20], [.98, .20], [.80, .02], [1.1, -.10], [.72, -.18], [.86, -.44], [.55, -.30], [.40, -.50], [.22, -.30], [.03, -.12]], span: .66, width: .60, lift: .08, sweep: .75, paint: veil('h') } });
    for (const s of sides) for (let i = 0; i < 3; i++) { const x = s * (.30 + i * .15), z = .06 + i * .07, top = .52 + i * .09; limb(p, `veil-rag${s}${i}`, [[x, top, z], [x + s * .02, top - .16, z + .05], [x - s * .01, top - .30 - i * .04, z + .08]], [.020, .016, .003], flat(0xe9ccd4), 4, { glass: true }); }
    p.faunaFx = { kind: 'flake', points: [[-.6, .7, 0], [.6, .7, 0], [-.4, .4, .4], [.4, .4, .4]], color: 0xf0d2da, size: .030, n: 4, drop: .6 };
  },
};
