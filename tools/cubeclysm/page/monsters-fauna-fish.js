// The fish of New England's waters and their mutants, each by its own measurements and markings.
import { V, area, bars, bead, blob, blotches, chain, eye, flat, fur, hull, ink, ivory, limb, line, picture, plain, plate, scales, shade, sides, skinPoint, spots, squiggles, stripes, tones, warp, wrap } from './monsters-fauna-kit.js';
import { drawFish, finPaint } from './monsters-fauna-fish-kit.js';

const adipose = { at: [.76, .82], h: [.004, .040, .030], lean: 1.1 };
const salmonid = (o) => ({
  build: 'trout', depth: .125, width: .070, tail: ['notched', .17, .13], mouth: .11,
  dorsal: [{ at: [.42, .56], h: [.02, .095, .075, .035], lean: .5 }, { ...adipose, color: o.adipose ?? o.fin, spines: false }],
  anal: [{ at: [.72, .82], h: [.02, .070, .030], lean: .6 }],
  pect: { len: .15, w: .065 }, pelv: { t: .53, len: .10 }, eye: { t: .095, r: .018 }, ...o,
});
// Deep-bodied sunfish: one long dorsal, spiny in front and soft behind.
const sunfish = (o) => ({
  build: 'sunfish', depth: .235, width: .078, tail: ['notched', .20, .17], mouth: .055, mouthV: .50, gill: .27,
  dorsal: [{ at: [.31, .60], h: [.045, .085, .092, .085, .075, .065], spines: true, lean: .25 }, { at: [.60, .84], h: [.075, .125, .115, .040], lean: .55 }],
  anal: [{ at: [.60, .84], h: [.050, .110, .100, .035], lean: .55 }],
  pect: { t: .31, len: .20, w: .075, v: -.18 }, pelv: { t: .36, len: .14 }, eye: { t: .125, r: .028, iris: 0xc08a3a, up: .30 }, ...o,
});
const earTab = (u, v, r, color, edge) => (g) => { if (edge !== undefined) g.dot(u + .012, v, r + 1.2, edge); g.dot(u, v, r, color); };
const basses = (o) => ({
  build: 'perch', depth: .150, width: .078, tail: ['notched', .17, .145], mouth: .13, jaw: { len: .13, open: .012 },
  dorsal: [{ at: [.33, .57], h: [.045, .088, .092, .080, .060, .040], spines: true, lean: .25 }, { at: [.60, .80], h: [.05, .100, .090, .035], lean: .5 }],
  anal: [{ at: [.66, .80], h: [.035, .085, .035], lean: .6 }],
  pect: { len: .14, w: .065 }, pelv: { t: .32, len: .12 }, eye: { t: .11, r: .020 }, ...o,
});
const catfish = (o) => ({
  build: 'catfish', depth: .105, width: .082, tail: ['forked', .19, .14], mouth: .06, mouthV: .60, gill: .22,
  dorsal: [{ at: [.31, .41], h: [.10, .085, .035], lean: .45 }, { ...adipose, h: [.004, .050, .030] }],
  anal: [{ at: [.60, .84], h: [.020, .070, .070, .025], lean: .45 }],
  pect: { t: .22, len: .13, w: .055, v: -.45, out: .85, drop: .12 }, pelv: { t: .53, len: .08 }, eye: { t: .105, r: .012, up: .55 }, ...o,
});
// Eight whiskers: two long at the corners of the mouth, two at the nostrils, four under the chin.
const whiskers = (dark, chin, k = 1) => [
  { t: .035, y: -.10, x: .95, to: [.10 * k, -.075, .13 * k], r: .010, color: dark },
  { t: .03, y: .38, x: .5, to: [.030, .065 * k, .015], r: .006, color: dark },
  { t: .06, y: -.45, x: .55, to: [.035, -.075 * k, .055], r: .007, color: chin },
  { t: .06, y: -.48, x: .22, to: [.010, -.080 * k, .035], r: .006, color: chin },
];
const pikes = (o) => ({
  build: 'pike', depth: .078, width: .058, tail: ['forked', .15, .115], mouth: .14, mouthV: .52, gill: .275,
  jaw: { len: .15, open: .014, fwd: .012, teeth: 6, tooth: .016, width: .95 },
  dorsal: [{ at: [.76, .90], h: [.035, .092, .085, .030], lean: .4 }], anal: [{ at: [.78, .90], h: [.03, .080, .03], lean: .5 }],
  pect: { t: .29, len: .11, w: .05, v: -.55 }, pelv: { t: .54, len: .09 }, eye: { t: .155, r: .016, iris: 0xc9b04a, up: .58 }, bend: .22, ...o,
});
const carps = (o) => ({
  build: 'sucker', depth: .155, width: .088, tail: ['forked', .19, .16], mouth: .05, mouthV: .62,
  dorsal: [{ at: [.36, .72], h: [.105, .090, .062, .055, .045], lean: .45 }], anal: [{ at: [.74, .83], h: [.075, .060, .030], lean: .5 }],
  pect: { len: .15, w: .07 }, pelv: { t: .43, len: .12 }, eye: { t: .11, r: .016 }, ...o,
});
const cods = (o) => ({
  build: 'cod', depth: .125, width: .078, tail: ['square', .15, .125], mouth: .08, mouthV: .60, gill: .245,
  dorsal: [{ at: [.27, .39], h: [.06, .100, .060, .015], lean: .5 }, { at: [.42, .64], h: [.055, .078, .055, .015], lean: .5 }, { at: [.67, .86], h: [.045, .060, .040, .012], lean: .5 }],
  anal: [{ at: [.45, .65], h: [.035, .065, .045, .012], lean: .5 }, { at: [.68, .86], h: [.035, .055, .035, .012], lean: .5 }],
  pect: { len: .13, w: .055, v: -.05 }, pelv: { t: .22, len: .10 }, eye: { t: .10, r: .024, iris: 0xc9bd8a, up: .42 }, ...o,
});
const giantSalmon = (o) => salmonid({
  fin: 0x5c5560, belly: 0xd7c9cd, mouth: .16, mouthV: .50, depth: .150, width: .092,
  jaw: { len: .17, open: .040, fwd: .012, teeth: 6, tooth: .030, thick: .40 }, eye: { t: .11, r: .018, iris: 0xd9b23c }, ...o,
});
// A hooked spawning jaw: the kype.
const kype = (color) => (p, { Z, s }) => limb(p, 'kype', [[0, s.depth * .10, Z(.03)], [0, s.depth * .06, Z(-.035)], [0, -s.depth * .26, Z(-.050)]], [.026, .022, .006], flat(color), 6);

const species = {
  // Golden brown, black and red spots in pale rings; barely spotted square tail.
  fish_brown_trout: salmonid({
    fin: 0xa5793f, adipose: 0xb0503a, belly: 0xd9bd78, tail: ['square', .16, .13], depth: .135,
    paint: [tones([0, 0x6b5330], [.22, 0x94733a], [.55, 0xc09a50], [.80, 0xdcc081]), spots(46, [1, 1.6], 0x2f2519, [.06, .95, .02, .55], 0xbf9f60), spots(15, [.9, 1.2], 0xb23a28, [.26, .92, .34, .64], 0xe0cfa0)],
  }),
  // Pale bean spots all over a grey-green body, deeply forked tail, white edges to the lower fins.
  fish_lake_trout: salmonid({
    fin: 0x7d7f63, belly: 0xd8d6c4, tail: ['forked', .18, .14], depth: .115,
    paint: [tones([0, 0x475145], [.45, 0x6a745f], [.78, 0xc9c8b2]), spots(95, [.8, 1.4], [0xcfcfae, 0xb9bd99], [.05, 1, 0, .74])],
    finMarks: { dots: 0xc6c7a5 }, anal: [{ at: [.72, .82], h: [.02, .07, .03], lean: .6, edge: 0xf2efe0 }], pect: { len: .15, w: .065, edge: 0xf2efe0 }, pelv: { t: .53, len: .10, edge: 0xf2efe0 },
  }),
  // The pink band along the flank; small black spots up into the tail.
  fish_rainbow_trout: salmonid({
    fin: 0x7c8a66, belly: 0xe6e1d6, depth: .130,
    paint: [tones([0, 0x4c6a4e], [.26, 0x7b9270], [.40, 0xb9b8a8], [.74, 0xe4dfd4]), stripes([.44, .49, .54], 0xd0607a, { u0: .10, r: 1.3, alpha: .8 }), stripes([.40, .58], 0xdc96a2, { u0: .12, r: .9, broken: .4 }), spots(70, [.6, .9], 0x272d26, [.05, 1, 0, .46])],
    finMarks: { dots: 0x353c30 }, tailMarks: { dots: 0x353c30 },
  }),
  // Spawning red with a green head and hooked jaw, slender and small.
  fish_kokanee_salmon: salmonid({
    fin: 0x7b3a33, belly: 0xb9473c, tail: ['forked', .17, .13], depth: .135, eye: { t: .095, r: .018, iris: 0xd9c25a }, tailColor: 0x6b5a45,
    paint: [tones([0, 0x92322b], [.25, 0xb8362b], [.68, 0xc65345], [.88, 0xcf8a78]), area([0, .20, 0, .62], 0x55694b), area([0, .19, .62, 1], 0xd0cdb6), spots(12, [.6, .8], 0x3e2320, [.3, .8, 0, .16])],
    jaw: { len: .13, open: .012, color: 0x76806a }, more: kype(0x55694b),
  }),
  // A cigar: round in section, pointed little snout, no spots, bronze back.
  fish_whitefish_round: salmonid({
    fin: 0xb9a777, belly: 0xe8e5d8, depth: .088, width: .078, tail: ['forked', .18, .12], mouth: .045, mouthV: .66, eye: { t: .08, r: .017, iris: 0xd9cf9a },
    paint: [tones([0, 0x71684a], [.24, 0xa39d82], [.42, 0xd3d2c5], [.75, 0xece9de]), scales(0x8b8871, 4, .5)],
  }),
  // Bronze-green with upright bars, bars also on the cheek, red eye, jaw short of the eye.
  fish_sbass: basses({
    fin: 0x6d6a42, belly: 0xd6cdac, eye: { t: .11, r: .021, iris: 0xb5442c },
    paint: [tones([0, 0x4f5130], [.28, 0x7a7443], [.62, 0xa99c64], [.82, 0xd8cfae]), bars(9, 0x474727, { u0: .29, u1: .95, v0: .06, v1: .70, width: .036, ragged: 2 }), line([[.12, .34], [.21, .30]], 0x474727, .9), line([[.11, .46], [.22, .48]], 0x474727, .9), line([[.10, .54], [.20, .64]], 0x474727, .9)],
  }),
  // Seven or eight unbroken black lines on silver, two separate dorsal fins, forked tail.
  fish_pbass: basses({
    fin: 0x6f7a72, belly: 0xeeeee6, depth: .125, tail: ['forked', .18, .15], jaw: { len: .13, open: .008, fwd: .012 },
    dorsal: [{ at: [.32, .50], h: [.05, .100, .095, .070, .035], spines: true, lean: .25 }, { at: [.57, .76], h: [.075, .090, .060, .022], lean: .5 }], anal: [{ at: [.63, .77], h: [.035, .085, .030], lean: .6 }],
    paint: [tones([0, 0x52665c], [.16, 0x8c9c93], [.34, 0xd2d8d2], [.70, 0xf0f0e8]), stripes([.14, .22, .30, .38, .46, .54, .62], 0x2c3533, { u0: .23, r: .62 })],
  }),
  // Yellow with six or seven dark saddles tapering down; orange lower fins.
  fish_perch: basses({
    fin: 0x9b8a3c, belly: 0xf0e6bf, depth: .140, mouth: .085, jaw: undefined, tail: ['notched', .17, .13],
    dorsal: [{ at: [.29, .54], h: [.05, .105, .110, .095, .070, .035], spines: true, lean: .2, color: 0x7e7a3e }, { at: [.59, .78], h: [.055, .085, .065, .025], lean: .5 }], anal: [{ at: [.66, .77], h: [.04, .080, .03], lean: .6, color: 0xd9702c }],
    pect: { len: .14, w: .06, color: 0xd9913a }, pelv: { t: .32, len: .13, color: 0xe0702a },
    paint: [tones([0, 0x5b6029], [.16, 0xb39a34], [.35, 0xdab946], [.74, 0xefe3b4]), bars(7, 0x3f4a24, { u0: .27, u1: .92, v1: .66, width: .062, taper: .75, ragged: 2 })],
  }),
  // Olive-gold flecked back, white belly, great glassy eye, dark blot at the end of the first dorsal, white tail tip.
  fish_walleye: basses({
    fin: 0x8c8149, belly: 0xeeebdd, depth: .108, width: .070, mouth: .15, mouthV: .52, jaw: { len: .15, open: .012, teeth: 5, tooth: .014 }, tail: ['forked', .17, .13],
    dorsal: [{ at: [.30, .52], h: [.05, .098, .100, .088, .060, .025], spines: true, lean: .2, color: 0x6d6a42 }, { at: [.57, .77], h: [.065, .088, .065, .02], lean: .5, dots: 0x4b4a2c }],
    eye: { t: .12, r: .029, iris: 0xdfe6dc, up: .42 }, tailMarks: { dots: 0x4b4a2c },
    paint: [tones([0, 0x55552f], [.30, 0x807843], [.56, 0xb8a660], [.72, 0xefecde]), bars(6, 0x474828, { u0: .3, u1: .88, v1: .36, width: .05, taper: .4, ragged: 3 }), spots(90, [.5, .8], [0xc9ad4c, 0x3d3f25], [.2, .98, .06, .62])],
    more: (p, { ring, Z }) => {
      const t = .505, y = ring(t).top;
      plate(p, 'dorsal-blot', [[Z(t) - .030, y - .005], [Z(t) + .018, y - .005], [Z(t) + .022, y + .022], [Z(t) - .018, y + .044]], (z, b) => [0, b, z], .018, flat(0x25241c));
      plate(p, 'white-tail-tip', [[0, 0], [.040, -.022], [.042, -.048], [.008, -.036]], (a, b) => [0, b - .072, .5 + .080 + a], .018, flat(0xf3f1e6));
    },
  }),
  // Tiny, round-tailed, olive with dark upright bands and pale flecks.
  fish_sunfish: sunfish({
    fin: 0x4b4d38, belly: 0xb9b286, depth: .215, tail: ['round', .19, .17], eye: { t: .125, r: .034, iris: 0xa88b44 }, mouth: .045,
    paint: [tones([0, 0x4b5136], [.35, 0x7a7c50], [.76, 0xbdb68a]), bars(7, 0x33382a, { u0: .22, u1: .95, v1: .86, width: .058, ragged: 1.5 }), spots(40, [.5, .9], [0xc9bd78, 0x8fb0a0], [.2, .95, .1, .8]), line([[.125, .22], [.12, .62]], 0x2c3024, 1), earTab(.262, .46, 2, 0x201f1a, 0xb9a45e)],
  }),
  // Orange belly, wavy turquoise lines on the cheek, black ear tab with a red half moon.
  fish_pumpkinseed: sunfish({
    fin: 0x8a8a4e, belly: 0xe58a2c, finMarks: { dots: 0x6a4a24 }, pect: { t: .31, len: .22, w: .07, v: -.18, color: 0xc0a860 }, pelv: { t: .36, len: .14, color: 0xe08a34 },
    paint: [tones([0, 0x4f5a34], [.30, 0x8b8b4a], [.56, 0xcf9c40], [.74, 0xe98f30]), spots(60, [.7, 1.2], [0xb8571f, 0x3f8f92, 0xd9bb50], [.28, .97, .08, .72]), ...[.36, .47, .58, .69].map((v) => line([[.03, v + .02], [.10, v - .025], [.17, v + .03], [.245, v - .01]], 0x35a5b0, .7)), earTab(.268, .45, 2.2, 0x17161a, 0xd8d2b0), (g) => g.dot(.292, .45, 1.5, 0xe03a1f)],
  }),
  // Purple-blue cheek, black ear flap without a rim, dark chain bars, copper breast, blot in the soft dorsal.
  fish_bluegill: sunfish({
    fin: 0x4f5a55, belly: 0xc9823c, depth: .245,
    paint: [tones([0, 0x3a4f4a], [.36, 0x5f7a6c], [.62, 0x98925c], [.76, 0xcb8640]), bars(7, 0x2f423f, { u0: .32, u1: .93, v1: .66, width: .040, ragged: 2, alpha: .85 }), (g) => { g.dot(.145, .76, g.h * .20, 0x4f77b4, .9); g.dot(.085, .70, g.h * .12, 0x4f77b4, .9); }, earTab(.272, .44, 3, 0x10131c)],
    more: (p, { ring, Z }) => { const t = .775, y = ring(t).top; plate(p, 'dorsal-spot', [[Z(t) - .02, y + .008], [Z(t) + .035, y + .004], [Z(t) + .055, y + .042], [Z(t) + .01, y + .062]], (z, b) => [0, b, z], .018, flat(0x1a2024)); },
  }),
  // Brilliant red-orange breast, blue streaks on the cheek and a long narrow black ear flap.
  fish_redbreast: sunfish({
    fin: 0xa66b3a, belly: 0xe2502a, depth: .205, tailColor: 0xb0623a, eye: { t: .125, r: .026, iris: 0xb4442a },
    paint: [tones([0, 0x42564a], [.34, 0x6f8568], [.55, 0xb99b52], [.68, 0xe4562c]), spots(55, [.6, 1], [0xb4502c, 0x5f9aa0], [.3, .95, .12, .60]), line([[.02, .46], [.13, .42], [.24, .46]], 0x3f9fc0, .7), line([[.03, .56], [.14, .58], [.23, .55]], 0x3f9fc0, .7)],
    more: (p, { ring, Z }) => { for (const s of sides) limb(p, 'ear-flap' + s, [[s * ring(.24).w * .93, .030, Z(.24)], [s * ring(.31).w * 1.03, .038, Z(.31)], [s * ring(.37).w * 1.05, .046, Z(.375)]], [.020, .026, .012], flat(0x17161a), 6); },
  }),
  // Thick bass-like body and big mouth, blue-green flecks, yellow fin edges, dark blot at the dorsal's end.
  fish_green_sunfish: sunfish({
    fin: 0x5d6b42, belly: 0xd2b65c, depth: .180, width: .088, mouth: .11, mouthV: .52, finMarks: { edge: 0xe8b83c }, tailMarks: { edge: 0x5d6b42 }, tailColor: 0x6c774c, jaw: { len: .11, open: .006, color: 0x9a9a58 },
    paint: [tones([0, 0x38533c], [.34, 0x587a54], [.70, 0xa0a058], [.84, 0xd6bb62]), spots(80, [.5, .9], 0x4fc0b4, [.22, .97, .08, .74]), ...[.36, .48, .60].map((v) => line([[.05, v], [.12, v - .03], [.23, v + .01]], 0x49bfc4, .6)), earTab(.268, .45, 2.4, 0x16191a, 0xd6c48e)],
    more: (p, { ring, Z }) => { const t = .775, y = ring(t).top; plate(p, 'dorsal-blot', [[Z(t), y], [Z(t) + .045, y], [Z(t) + .07, y + .050], [Z(t) + .03, y + .055]], (z, b) => [0, b, z], .018, flat(0x24302a)); },
  }),
  // Camouflage blotches, rows of dark dots, red eyes.
  fish_rock_bass: sunfish({
    fin: 0x7b7048, belly: 0xcabf94, depth: .185, width: .088, mouth: .105, jaw: { len: .11, open: .006, color: 0xb0a470 }, finMarks: { dots: 0x4b4229 }, eye: { t: .125, r: .034, iris: 0xd8281c },
    paint: [tones([0, 0x5a5532], [.34, 0x8d8250], [.72, 0xc9bd8e]), blotches(13, 5, [0x443f28, 0x524a2e, 0x6b613a], [.24, .97, 0, .62]), ...[.40, .47, .54, .61, .68].map((v) => stripes([v], 0x3a3422, { u0: .28, r: .65, broken: .62 }))],
  }),
  // Silver, peppered irregularly with black; both long fins alike, a fan above and below.
  fish_calico_bass: sunfish({
    fin: 0xaab09a, belly: 0xe6e7dc, depth: .215, width: .066, mouth: .10, mouthV: .48, jaw: { len: .10, open: .008, fwd: .010 }, finMarks: { dots: 0x2f342f },
    dorsal: [{ at: [.40, .56], h: [.030, .075, .100, .115], spines: true, lean: .3 }, { at: [.55, .83], h: [.110, .150, .130, .045], lean: .5 }], anal: [{ at: [.50, .84], h: [.060, .135, .140, .110, .045], lean: .5 }], eye: { t: .115, r: .028, iris: 0xc7b56a },
    paint: [tones([0, 0x4b5a4d], [.22, 0x9aa695], [.45, 0xcdd2c6], [.76, 0xeaebe2]), spots(110, [.7, 1.5], [0x20271f, 0x343d33], [.20, .98, .03, .80])],
  }),
  // Stout and mottled brown, red-brown lines fanning back from a red eye, big mouth.
  fish_warmouth: sunfish({
    fin: 0x6c5a38, belly: 0xc8a350, depth: .190, width: .092, mouth: .12, jaw: { len: .115, open: .010, color: 0xa08848 }, finMarks: { dots: 0x3a2e1f }, eye: { t: .125, r: .029, iris: 0xb8321f },
    paint: [tones([0, 0x4a3d25], [.36, 0x7a6638], [.74, 0xc4a052]), blotches(16, 4, [0x35301f, 0x564a2a, 0x93804a], [.26, .98, .04, .76]), ...[.34, .46, .60].map((v) => line([[.13, .40], [.245, v]], 0x7c2d20, 1)), earTab(.268, .45, 2, 0x18160f, 0xa8713a)],
  }),
  // Yellow-olive with a blunt square tail and white chin whiskers.
  fish_bullhead_yellow: catfish({
    fin: 0x7a6a34, belly: 0xeadb8e, tail: ['round', .15, .115], depth: .115, width: .095, anal: [{ at: [.55, .86], h: [.02, .062, .070, .060, .02], lean: .3 }],
    paint: [tones([0, 0x5c5228], [.36, 0x8c7c38], [.64, 0xcdb75c], [.80, 0xeee096])], barbels: whiskers(0x4d4426, 0xf5efcf),
  }),
  // Slim, blue-grey and spotted, deeply forked tail, long whiskers.
  fish_channel_catfish: catfish({
    fin: 0x6a747a, belly: 0xe2e2da, depth: .092, tail: ['forked', .24, .17],
    paint: [tones([0, 0x4b565e], [.42, 0x7f8a90], [.68, 0xb9bebc], [.82, 0xe6e6de]), spots(26, [.7, 1.1], 0x262c30, [.22, .95, .05, .58])], barbels: whiskers(0x353c40, 0xd9d8cc, 1.6),
  }),
  // Very broad pale head on a short body, moderately forked tail, white chin whiskers.
  fish_white_catfish: catfish({
    build: [[0, .16, .22, .95], [.05, .40, .40, 1.28], [.15, .72, .60, 1.45], [.27, 1, .94, 1.22], [.43, .96, 1, .94], [.60, .80, .80, .64], [.77, .58, .54, .40], [.90, .42, .40, .24], [1, .42, .42, .13]],
    fin: 0x8d949a, belly: 0xf6f5ef, depth: .115, width: .092, tail: ['forked', .16, .13], tailMarks: {},
    paint: [tones([0, 0x7d8890], [.38, 0xa9b2b6], [.58, 0xf4f3ec])], barbels: whiskers(0x646c70, 0xffffff, 1.1),
  }),
  // Green-gold with a dark chain net and a bar under the eye.
  fish_pickerel: pikes({
    fin: 0x7d7a40, belly: 0xe8e2bf,
    paint: [tones([0, 0x3f4c26], [.26, 0x7d8436], [.70, 0xb6aa52], [.84, 0xece6c8]), (g) => { for (let k = 0; k < 11; k++) for (const [v, o] of [[.24, 0], [.46, .5], [.67, 0]]) { const u = .29 + (k + o) * .063; g.line([[u, v], [u + .030, v - .085], [u + .063, v], [u + .030, v + .095], [u, v]], .55, 0x2f3b1e); } }, line([[.15, .40], [.150, .78]], 0x1f2716, .9)],
  }),
  // Small and stubby, snout short, dark wavy bars, orange lower fins.
  fish_pickerel_american: pikes({
    build: [[0, .20, .26, .54], [.06, .36, .38, .70], [.15, .60, .58, .80], [.26, .92, .88, 1], [.45, 1, 1, 1], [.66, .96, .96, .90], [.80, .70, .66, .56], [.91, .44, .44, .32], [1, .44, .44, .18]],
    fin: 0xc06a34, belly: 0xe6d9a8, depth: .092, width: .068, tail: ['round', .14, .105], tailColor: 0x8d7a42, jaw: { len: .12, open: .008, teeth: 4, tooth: .013 }, gill: .25, eye: { t: .125, r: .021, iris: 0xd2ae3c, up: .52 },
    dorsal: [{ at: [.75, .90], h: [.035, .095, .080, .03], lean: .4, color: 0x7e7640 }],
    paint: [tones([0, 0x4d4d28], [.30, 0x77733a], [.80, 0xe4d8a8]), bars(17, 0x33361d, { u0: .27, u1: .96, v0: .12, v1: .78, width: .020, ragged: 2, lean: .02 }), line([[.12, .42], [.105, .80]], 0x22240f, 1), stripes([.05], 0xa39a56, { u0: .15, r: .8 })],
  }),
  // Longest of all: pale silver-green flanks with dark bars, red-tinted sharply forked tail, a row of big teeth.
  fish_muskellunge: pikes({
    fin: 0x8c4b36, belly: 0xeae7d8, depth: .070, width: .056, tail: ['forked', .16, .125], jaw: { len: .16, open: .026, fwd: .014, teeth: 9, tooth: .022, width: 1 }, finMarks: { dots: 0x4d2a20 }, bend: .30,
    paint: [tones([0, 0x55603f], [.24, 0x8f9a72], [.52, 0xb7ba96], [.80, 0xecead9]), bars(19, 0x3a4630, { u0: .28, u1: .96, v0: .10, v1: .74, width: .013, ragged: 1.6 }), spots(30, [.5, .8], 0x3a4630, [.3, .95, .5, .78])],
  }),
  // Streamlined, brassy olive, with a round fleshy sucker mouth on the underside.
  fish_white_sucker: carps({
    fin: 0xa98f55, belly: 0xf1ecdd, depth: .105, width: .080, mouth: .001, mouthV: .97, dorsal: [{ at: [.42, .56], h: [.085, .085, .060, .030], lean: .5 }], anal: [{ at: [.78, .85], h: [.085, .075, .030], lean: .55 }], tail: ['forked', .17, .13], pelv: { t: .55, len: .10 },
    paint: [tones([0, 0x5f5838], [.34, 0x94875a], [.60, 0xc5b886], [.78, 0xf2eddf]), scales(0x6d6440, 4, .45)],
    more: (p, { ring, Z }) => {
      const y = -ring(.03).bot * .9;
      wrap(p, 'sucker-lips', [[0, y + .018, Z(.060), .030, .032], [0, y - .006, Z(.054), .037, .036], [0, y - .018, Z(.050), .031, .030], [0, y - .014, Z(.051), .016, .015]], picture('lips', plain(0xd9a38f, .08), area([.80, 1, 0, 1], 0x4c2c2c)), 10);
    },
  }),
  // Golden, big netted scales, two pairs of barbels, long dorsal fin.
  fish_carp: carps({
    fin: 0xa9742e, belly: 0xf0d38a, tailColor: 0xb06c2c, anal: [{ at: [.74, .83], h: [.075, .060, .030], lean: .5, color: 0xc0692a }],
    paint: [tones([0, 0x7c6228], [.26, 0xb98d34], [.62, 0xd9b04c], [.84, 0xf1d894]), scales(0x5d451d, 5, .62), area([0, .22, 0, .5], 0x9c7930, .5)],
    barbels: [{ t: .03, y: -.20, x: .8, to: [.022, -.045, -.005], r: .007, color: 0xc79a4c }, { t: .055, y: -.24, x: .85, to: [.035, -.060, .020], r: .008, color: 0xc79a4c }],
  }),
  // A long torpedo: short dorsal, no barbels, blunt broad head, dark-edged scales.
  fish_grass_carp: carps({
    build: 'trout', fin: 0x6f6a4c, belly: 0xefe6c2, depth: .118, width: .088, mouth: .05, mouthV: .50, eye: { t: .10, r: .014, up: .05 }, gill: .22, dorsal: [{ at: [.44, .54], h: [.095, .085, .055, .025], lean: .5 }], anal: [{ at: [.80, .87], h: [.065, .055, .025], lean: .5 }], pelv: { t: .47, len: .10 }, tail: ['forked', .19, .15],
    paint: [tones([0, 0x6c6335], [.24, 0xa39250], [.58, 0xd0bb74], [.82, 0xf1e8c6]), scales(0x4b431f, 5, .70)],
  }),
  // A stout cylinder with a wavy fin along the whole back, round tail with a ringed black eyespot, bony head.
  fish_bowfin: {
    build: [[0, .30, .30, .62], [.05, .56, .54, .86], [.15, .82, .82, 1], [.28, 1, 1, 1], [.48, 1, 1, .96], [.68, .86, .84, .78], [.84, .68, .64, .52], [.94, .56, .52, .32], [1, .52, .48, .20]],
    depth: .088, width: .078, fin: 0x55663c, belly: 0xd9cfa4, mouth: .13, mouthV: .54, tail: ['round', .16, .16], gill: .25, eye: { t: .085, r: .013 }, jaw: { len: .13, open: .012, teeth: 4, tooth: .013 },
    dorsal: [{ at: [.32, .95], h: [.045, .068, .060, .068, .060, .066, .058, .035], lean: .3 }], anal: [{ at: [.66, .76], h: [.045, .060, .025], lean: .5 }], pect: { len: .12, w: .06, color: 0x6fa05a }, pelv: { t: .50, len: .09, color: 0x6fa05a },
    paint: [tones([0, 0x3d4326], [.40, 0x646a3c], [.72, 0xa9a066], [.86, 0xdcd2a8]), squiggles(34, 0x33381f, [.26, .98, .04, .72], .8, 9), stripes([.42, .54], 0x2f351f, { u0: .06, u1: .24, r: .9 })],
    more: (p, { id }) => {
      const spot = (r, c, k) => plate(p, 'tail-eye' + k, Array.from({ length: 9 }, (_, i) => [Math.cos(i * .698) * r, Math.sin(i * .698) * r]), (a, b) => [0, b + .042, .5 + .018 + a], .018 + k * .004, flat(c));
      spot(.024, 0xe08a2e, 0); spot(.015, 0x14140f, 1);
      for (const s of sides) limb(p, 'nostril-tube' + s, [[s * .024, .040, -.495], [s * .030, .056, -.515]], [.007, .004], flat(0x55663c), 5);
    },
  },
  // A lance: snout twice the head's length lined with needles, diamond armour, fins set far back.
  fish_gar_longnose: {
    build: [[0, .13, .10, .16], [.10, .16, .12, .20], [.22, .24, .20, .30], [.27, .60, .56, .72], [.36, .90, .88, 1], [.55, 1, 1, 1], [.74, .94, .92, .92], [.88, .66, .62, .56], [1, .50, .48, .22]],
    depth: .056, width: .048, fin: 0x9a8a55, belly: 0xefecdc, gill: .345, mouth: .24, mouthV: .60, eye: { t: .275, r: .013, up: .35, iris: 0xd0c070 }, bend: .26, tail: ['round', .13, .095],
    dorsal: [{ at: [.86, .95], h: [.030, .080, .060, .02], lean: .5 }], anal: [{ at: [.82, .91], h: [.030, .078, .058, .02], lean: .5 }], pect: { t: .37, len: .08, w: .045, v: -.4 }, pelv: { t: .62, len: .08 }, finMarks: { dots: 0x39351f },
    paint: [tones([0, 0x5e6040], [.40, 0x8e8c5e], [.68, 0xd5d0ae], [.82, 0xf1eedf]), scales(0x474a30, 4, .75, [.35, 1, .02, .80]), spots(26, [.9, 1.4], 0x2c2e1c, [.40, 1, .08, .56])],
    more: (p, { Z }) => {
      limb(p, 'lower-snout', [[0, -.030, Z(.29)], [0, -.022, Z(.20)], [0, -.020, Z(.09)], [0, -.019, Z(.008)]], [.022, .011, .008, .006], flat(0xc8c19a), 6);
      for (const s of sides) for (let i = 0; i < 13; i++) { const t = .012 + i * .0165; chain(p, 'needle-tooth' + s + i, [[s * (.007 + t * .012), -.004, Z(t)], [s * (.009 + t * .012), -.021, Z(t)]], [.0036, .001], ivory, 4); }
      blob(p, 'snout-tip', [.011, .010, .012], [0, .001, Z(.004)], flat(0x6d6a48), {}, 3, 7);
    },
  },
  // Between a catfish and an eel: flat head, one chin barbel, long low fins to a small round tail.
  fish_burbot: {
    build: 'eel', depth: .078, width: .070, fin: 0x6b5a38, belly: 0xd8c79a, mouth: .085, mouthV: .60, gill: .20, eye: { t: .075, r: .011, up: .6 }, bend: .34, tail: ['round', .10, .058],
    dorsal: [{ at: [.31, .41], h: [.02, .050, .042, .012], lean: .3 }, { at: [.45, .97], h: [.040, .056, .056, .056, .050, .035], lean: .2 }], anal: [{ at: [.50, .96], h: [.030, .050, .050, .045, .03], lean: .2 }], finMarks: { dots: 0x3d331f }, pect: { t: .22, len: .10, w: .06, v: -.1 }, pelv: { t: .17, len: .09 },
    paint: [tones([0, 0x5a4a2c], [.60, 0x8a7446], [.80, 0xdccca0]), blotches(30, 4, [0x2f2717, 0x3d3220, 0xb59c62], [.05, 1, 0, .72])],
    more: (p, { ring, Z }) => limb(p, 'chin-barbel', [[0, -ring(.05).bot * .9, Z(.05)], [0, -ring(.05).bot - .045, Z(.045)], [0, -ring(.05).bot - .075, Z(.07)]], [.008, .006, .002], flat(0xb59c62), 5),
  },
  // Slender cyprinid: silver, black-edged big scales, forked tail, small barbel-less mouth.
  fish_fallfish: carps({
    build: 'trout', fin: 0xa8987a, belly: 0xf1f0ea, depth: .105, width: .070, mouth: .07, mouthV: .52, eye: { t: .095, r: .022, iris: 0xd9c98a }, dorsal: [{ at: [.46, .56], h: [.10, .090, .055, .025], lean: .5 }], anal: [{ at: [.70, .79], h: [.080, .065, .030], lean: .5 }], pelv: { t: .49, len: .11 }, tail: ['forked', .20, .15],
    paint: [tones([0, 0x59583f], [.22, 0xa6a89c], [.46, 0xdadcd6], [.8, 0xf3f2ec]), (g) => { for (let k = 0; k < 22; k++) for (let j = 0; j < 6; j++) { const u = .26 + (k + (j % 2) * .5) * .034, v = .08 + j * .10; g.line([[u, v - .035], [u + .010, v], [u, v + .035]], .5, 0x4c4d44, .75); } }],
  }),

  // Steel back with black wavy bars, silver belly, a row of finlets above and below.
  fish_mackerel: {
    build: 'tuna', depth: .100, width: .072, fin: 0x5d6b6c, belly: 0xf0f2ee, mouth: .08, tail: ['forked', .16, .13], eye: { t: .085, r: .019, iris: 0xcfd6cc }, bend: .2,
    dorsal: [{ at: [.31, .46], h: [.05, .095, .070, .035, .01], spines: true, lean: .5 }, { at: [.60, .70], h: [.045, .055, .025, .012], lean: .7 }], anal: [{ at: [.62, .72], h: [.035, .050, .025, .012], lean: .7 }], pect: { len: .09, w: .045, v: .15 }, pelv: { t: .31, len: .07 }, finlets: { from: .74, n: 5, h: .020, color: 0x5d6b6c },
    paint: [tones([0, 0x1f5f66], [.22, 0x3f8c88], [.44, 0xa9c4c0], [.54, 0xeef1ed]), squiggles(26, 0x142a30, [.20, .96, 0, .46], .85, 14, true), stripes([.47], 0x3a5558, { u0: .24, r: .6 })],
  },
  // Blue-green above, silver below, heavy head and an underslung jaw of blades.
  fish_bluefish: basses({
    fin: 0x6a8278, belly: 0xeef0ea, depth: .122, width: .074, tail: ['forked', .20, .165], tailColor: 0x55695f, mouth: .15, mouthV: .50, jaw: { len: .16, open: .030, fwd: .022, teeth: 8, tooth: .024, thick: .40 },
    dorsal: [{ at: [.31, .43], h: [.025, .042, .040, .02], spines: true, lean: .3 }, { at: [.48, .84], h: [.085, .070, .045, .035, .02], lean: .5 }], anal: [{ at: [.54, .84], h: [.075, .062, .042, .030, .018], lean: .5 }], eye: { t: .115, r: .020, iris: 0xd8c65a },
    paint: [tones([0, 0x2f6a6c], [.20, 0x5a9490], [.40, 0xa9c5bf], [.58, 0xeff1eb]), (g) => g.dot(.262, .52, 2.2, 0x24474a)],
  }),
  // Deep, small-mouthed, silver with blue glints and faint purple bars.
  fish_porgy: sunfish({
    fin: 0x7e7d8c, belly: 0xf3f2f2, depth: .215, width: .068, tail: ['forked', .22, .20], mouth: .045, mouthV: .60, eye: { t: .15, r: .026, iris: 0xd9cba0, up: .48 },
    dorsal: [{ at: [.30, .84], h: [.060, .100, .098, .088, .078, .070, .062, .035], spines: true, lean: .25 }], anal: [{ at: [.60, .85], h: [.05, .060, .055, .025], lean: .4 }], pect: { t: .31, len: .27, w: .065, v: -.2 },
    paint: [tones([0, 0x76748c], [.22, 0xb3b1c4], [.48, 0xdedde4], [.80, 0xf5f4f4]), bars(5, 0x8a7cab, { u0: .34, u1: .88, v1: .62, width: .055, ragged: 1, alpha: .45 }), spots(75, [.5, .8], 0x55a4dc, [.22, .96, .05, .60]), line([[.10, .38], [.18, .30]], 0x4a90d0, .8)],
  }),
  // Robust and nearly black, pale centres to the scales, white-marked long dorsal, trailing tail tips.
  fish_blackfish: sunfish({
    build: 'perch', fin: 0x3e4552, belly: 0x5b6472, depth: .175, width: .092, tail: ['round', .19, .165], mouth: .12, jaw: { len: .125, open: .010, color: 0x434a57 }, finMarks: { dots: 0x98a3b0 }, eye: { t: .13, r: .024, iris: 0xc8a348, up: .5 },
    dorsal: [{ at: [.29, .58], h: [.055, .095, .100, .095, .085, .080], spines: true, lean: .25 }, { at: [.58, .84], h: [.080, .115, .120, .055], lean: .55 }],
    paint: [tones([0, 0x20242d], [.42, 0x333a47], [.78, 0x5b6472]), (g) => { for (let k = 0; k < 20; k++) for (let j = 0; j < 8; j++) g.dot(.27 + (k + (j % 2) * .5) * .036, .06 + j * .098, .55, 0x7f8ca0); }, blotches(7, 5, 0x151820, [.28, .95, .05, .6], .55)],
    more: (p) => { for (const s of [1, -1]) limb(p, 'tail-streamer' + s, [[0, s * .095, .58], [0, s * .125, .68], [0, s * .118, .75]], [.008, .006, .002], flat(0x3e4552), 5); },
  }),
  // Three dorsals, two anals, chin barbel, honey-brown speckles and a pale curved side line.
  fish_cod: cods({
    fin: 0x86784f, belly: 0xefe9d6, depth: .135, width: .092,
    paint: [tones([0, 0x5f5836], [.38, 0x8f8455], [.64, 0xc3b98c], [.78, 0xf0ead8]), spots(130, [.7, 1.3], [0x5a4526, 0x74592e], [.06, .97, 0, .66]), line([[.25, .24], [.42, .30], [.56, .46], [.98, .50]], 0xf2ecd6, 1)],
    more: (p, { ring, Z }) => limb(p, 'chin-barbel', [[0, -ring(.05).bot * .9, Z(.05)], [0, -ring(.05).bot - .040, Z(.052)], [0, -ring(.05).bot - .062, Z(.075)]], [.008, .006, .002], flat(0xd8cca4), 5),
  }),
  // Purple-grey, black side line, the "thumbprint" above the breast fin, tall pointed first dorsal.
  fish_haddock: cods({
    fin: 0x5f5a68, belly: 0xf1eff0, depth: .125, width: .076, tail: ['notched', .16, .14], dorsal: [{ at: [.26, .39], h: [.07, .165, .080, .015], lean: .55 }, { at: [.42, .64], h: [.055, .080, .055, .015], lean: .5 }, { at: [.67, .86], h: [.045, .065, .040, .012], lean: .5 }],
    paint: [tones([0, 0x4f4a5a], [.34, 0x8b8894], [.54, 0xcac8cc], [.76, 0xf3f1f2]), line([[.25, .26], [.45, .32], [.60, .44], [.99, .50]], 0x17161a, .9), blotches(3, 4, 0x1c1a20, [.305, .335, .44, .50])],
  }),
  // Greenish, jaw jutting, no barbel, pale straight side line, forked tail.
  fish_pollock: cods({
    fin: 0x4e5b48, belly: 0xe6e7dc, depth: .118, width: .074, tail: ['forked', .18, .145], mouthV: .46, jaw: { len: .10, open: .006, fwd: .022, color: 0xb9bda6 },
    paint: [tones([0, 0x2f4030], [.40, 0x54674c], [.60, 0x9aa388], [.78, 0xe9eadf]), stripes([.44], 0xe9ecd8, { u0: .23, r: .9 })],
  }),
  // Warm-blooded spindle: midnight back, silver flank, sickle fins, yellow finlets, keeled narrow tail root.
  fish_bluefin_tuna: {
    build: 'tuna', depth: .140, width: .105, fin: 0x2c3a52, belly: 0xeef0f0, mouth: .07, gill: .25, tail: ['lunate', .17, .15], eye: { t: .085, r: .017, iris: 0xb8c0c4 }, bend: .10,
    dorsal: [{ at: [.30, .50], h: [.075, .065, .045, .030, .01], lean: .5, color: 0x42536c }, { at: [.53, .62], h: [.030, .110, .040, .012], lean: 1.0, color: 0x7a6a3c }], anal: [{ at: [.57, .66], h: [.030, .105, .038, .012], lean: 1.0, color: 0xb9a860 }], pect: { t: .28, len: .15, w: .045, v: .1, out: .35, drop: .1 }, pelv: { t: .30, len: .06 }, finlets: { from: .67, n: 8, h: .018, color: 0xe8c22e },
    paint: [tones([0, 0x15233f], [.22, 0x24406a], [.36, 0x6f8ba6], [.46, 0xcdd5da], [.80, 0xf1f3f3]), bars(9, 0xeef2f4, { u0: .32, u1: .88, v0: .56, v1: .86, width: .010, ragged: 1, alpha: .6 })],
    more: (p) => { for (const s of sides) plate(p, 'tail-keel' + s, [[-.075, .0], [-.02, .030], [.02, .024], [.045, 0]], (a, b) => [s * (.012 + b), 0, .46 + a], .012, flat(0x24406a)); },
  },
  // Sturgeons: see `sturgeon`.
  fish_sturgeon_lake: null, fish_sturgeon_shortnose: null,

  // Death is the gift of the carp god: huge, scowling, thick-lipped, torn fins.
  mutant_carp: carps({
    fin: 0xb2574c, belly: 0xe8c3a8, depth: .185, width: .115, mouth: .07, mouthV: .58, eye: { t: .115, r: .024, iris: 0xf0a020, up: .46 }, tail: ['forked', .22, .20],
    dorsal: [{ at: [.30, .74], h: [.150, .110, .125, .085, .095, .060, .050], spines: true, lean: .4 }],
    paint: [tones([0, 0x7d4a52], [.28, 0xa9766c], [.62, 0xcf9f84], [.84, 0xeac9ae]), scales(0x5a2f3c, 6, .8), blotches(9, 5, [0x5d3040, 0xd8b6a6], [.3, .95, 0, .6], .8), line([[.06, .22], [.16, .32]], 0x371a24, 1.4)],
    barbels: [{ t: .03, y: -.25, x: .8, to: [.045, -.090, -.02], r: .014, color: 0xc08a6a }, { t: .055, y: -.30, x: .85, to: [.085, -.110, .05], r: .015, color: 0xc08a6a }],
    jaw: { len: .13, open: .046, fwd: .010, teeth: 5, tooth: .026, thick: .42, color: 0xcf9a86 },
    more: (p, { ring, Z }) => { for (const s of sides) limb(p, 'scowling-brow' + s, [[s * ring(.07).w * .62, ring(.07).top * .62, Z(.075)], [s * ring(.115).w * .84, ring(.115).top * .62, Z(.118)], [s * ring(.17).w * .80, ring(.17).top * .72, Z(.175)]], [.014, .020, .008], fur(0x6d3c46, 'brow'), 6); },
  }),
  // Person-sized: hooked jaw, blotched spawning colours.
  mutant_salmon: giantSalmon({
    paint: [tones([0, 0x47525c], [.30, 0x7d7f8a], [.58, 0xc69aa6], [.80, 0xdccfd2]), spots(34, [1, 1.7], 0x23262e, [.06, .95, 0, .44]), blotches(8, 4, 0xb45a78, [.3, .9, .3, .75], .7)], more: kype(0x4c5762),
  }),
  // Alligator-sized: deep, humped, scarred, a mouth full of fangs.
  mutant_salmon_huge: giantSalmon({
    build: [[0, .16, .24, .30], [.06, .46, .56, .74], [.15, .74, .84, .98], [.28, 1.32, 1, 1.04], [.42, 1.30, 1.04, 1], [.60, .92, .90, .84], [.77, .62, .62, .56], [.90, .44, .42, .30], [1, .42, .42, .16]],
    depth: .165, width: .118, fin: 0x55373f, tail: ['notched', .19, .18], jaw: { len: .20, open: .055, fwd: .03, teeth: 9, tooth: .042, thick: .5 }, mouth: .19,
    dorsal: [{ at: [.44, .58], h: [.03, .115, .100, .045], lean: .5, spines: true }, adipose],
    paint: [tones([0, 0x4a2f3a], [.30, 0x7f4656], [.60, 0xb87482], [.82, 0xd9c0c0]), blotches(16, 6, [0x3a2430, 0x9a4d60, 0xcf9aa0], [.2, .95, 0, .7], .85), line([[.36, .30], [.52, .44]], 0xe3c0bc, 1.2), line([[.40, .24], [.55, .37]], 0xe3c0bc, 1.2), line([[.66, .52], [.74, .30]], 0xe3c0bc, 1)], more: (p, k) => { kype(0x4a2f3a)(p, k); for (let i = 0; i < 5; i++) { const t = .20 + i * .045, y = k.ring(t).top; hull(p, 'hump-spine' + i, [V(-.012, y - .01, k.Z(t)), V(.012, y - .01, k.Z(t)), V(0, y - .01, k.Z(t) + .045), V(0, y + .045, k.Z(t) + .038)], fur(0x3a2430, 'hump')); } },
  }),
  // The leaper: sleek and arched, with a pair of fleshy water jets under the breast fins.
  mutant_salmon_mega: giantSalmon({
    depth: .135, width: .098, fin: 0x4c6070, tail: ['forked', .25, .21], pect: { t: .28, len: .26, w: .10, v: -.05, out: .85, drop: .05 }, jaw: { len: .17, open: .035, fwd: .012, teeth: 7, tooth: .030, thick: .38 },
    paint: [tones([0, 0x2f4557], [.30, 0x5a7688], [.54, 0xb9b3bd], [.80, 0xe4dbdc]), spots(40, [.9, 1.5], 0x1a2430, [.06, .96, 0, .40]), stripes([.50, .54], 0xc46a86, { u0: .24, r: 1.2, alpha: .7 })],
    more: (p, k) => {
      kype(0x2f4557)(p, k);
      for (const s of sides) {
        const x = s * k.ring(.4).w * .86, y = -k.ring(.4).bot * .62;
        wrap(p, 'water-jet' + s, [[x * .86, y + .01, k.Z(.31), .016, .016], [x, y, k.Z(.36), .036, .034], [x * 1.02, y - .004, k.Z(.50), .042, .038], [x * 1.0, y - .006, k.Z(.60), .034, .032], [x * 1.05, y - .008, k.Z(.645), .044, .042]], picture('jet', plain(0xd09a8c, .10), ...[.2, .4, .6, .8].map((u) => line([[u, 0], [u, 1]], 0xa86a62, .8))), 9);
        blob(p, 'jet-mouth' + s, [.034, .032, .008], [x * 1.05, y - .008, k.Z(.647)], flat(0x3a1c20), {}, 3, 9);
      }
      warp(p, () => true, (q) => V(q.x, q.y - .7 * q.z * q.z, q.z)); // arched in the leap
    },
  }),
  // Shimmering green mutant carp, mouth agape with three jagged rows of teeth.
  sewer_fish: carps({
    build: 'perch', fin: 0x3f7a4a, belly: 0xbccf8e, depth: .180, width: .105, mouth: .15, mouthV: .50, tail: ['forked', .20, .18], eye: { t: .14, r: .026, iris: 0xe6e04a, up: .5 },
    dorsal: [{ at: [.30, .74], h: [.075, .130, .110, .100, .085, .070, .045], spines: true, lean: .3 }],
    paint: [tones([0, 0x2f6a3e], [.30, 0x4f9a55], [.62, 0x86bd68], [.84, 0xc2d596]), scales(0x1f4a30, 5, .7), spots(60, [.6, 1], [0xb9f08a, 0x8fe8b0], [.24, .97, .05, .75])],
    jaw: { len: .20, open: .085, fwd: .020, teeth: 7, tooth: .034, rows: 3, thick: .52, width: 1, color: 0x5f8f58 },
    more: (p, { ring, Z }) => { const r = ring(.05); wrap(p, 'gullet', [[0, -r.bot * .9, Z(.02), r.w * .7, .03, .05], [0, -r.bot * .9, Z(.09), r.w * .95, .04, .06], [0, -r.bot * .8, Z(.17), r.w * .8, .03, .05]], picture('gullet', plain(0x5a2428, .15)), 8); },
  }),
};

// Flatfish lie on one side: a disc with both eyes on top and a fin running round it.
function flatfish(p, id, { long, wide, right, back, blind, paint, tail, fin, point }) {
  const body = [[0, 0, -.5, .05, .018], [.01, 0, -.43, .115, .036], [0, 0, -.30, .205 * wide, .052], [0, 0, -.08, .275 * wide, .058], [0, 0, .12, .250 * wide, .050], [0, 0, .32, .135 * wide, .036], [0, 0, .44, .062, .026], [0, 0, .5, .055, .018]].map(([x, y, z, w, h]) => [x, y, z * long, w, h]);
  wrap(p, 'flat-body', body, picture(id, tones([0, back], [.52, shade(back, .85)], [.62, blind]), ...paint), 16);
  const half = (z) => { let i = 1; while (i < body.length - 1 && body[i][2] < z) i++; const [a, b] = [body[i - 1], body[i]], k = (z - a[2]) / (b[2] - a[2]); return a[3] + (b[3] - a[3]) * k; };
  for (const s of sides) {
    const z0 = (s === right ? -.26 : -.40) * long, z1 = .42 * long, n = 11, rim = [];
    for (let i = 0; i <= n; i++) { const z = z0 + (z1 - z0) * i / n; rim.push([z, half(z) - .015]); }
    for (let i = n; i >= 0; i--) { const t = i / n, z = z0 + (z1 - z0) * t; rim.push([z + .012, half(z) + .012 + (point ? .115 * Math.max(0, 1 - Math.abs(t - .52) * 1.9) : .085 * Math.sin(Math.PI * (t * .86 + .08)) ** .7) + (i % 2 ? .010 : 0)]); }
    plate(p, 'fringe-fin' + s, rim, (z, x) => [s * x, .004 - .02 * Math.max(0, x - half(z)), z], .010, finPaint(id + 'fringe', fin, { dots: shade(fin, .7) }));
    // Both eyes on the upper side, near one edge of the head.
    const e = [right * (s > 0 ? .070 : -.004), .036, (s > 0 ? -.375 : -.395) * long];
    blob(p, 'raised-eye' + s, [.030, .030, .034], e, fur(shade(back, 1.1), id), {}, 4, 9);
    blob(p, 'eye' + s, [.020, .014, .023], [e[0], e[1] + .022, e[2]], flat(0xd9bf62), {}, 3, 8);
    blob(p, 'pupil' + s, [.007, .008, .014], [e[0], e[1] + .031, e[2]], ink, {}, 3, 6);
  }
  plate(p, 'tail-fin', tail, (a, b) => [b, 0, .47 * long + a], .012, finPaint(id + 'tail', fin, { dots: shade(fin, .7) }));
  // The mouth is a slanted cut at the front, across the flat head.
  limb(p, 'lower-jaw', [[-right * .048, -.004, -.505 * long], [-right * .012, -.012, -.520 * long], [right * .055, -.008, -.445 * long]], [.008, .016, .012], fur(shade(back, 1.12), id + 'jaw'), 6);
  limb(p, 'mouth', [[-right * .046, .008, -.500 * long], [right * .05, .012, -.462 * long]], [.006, .007], flat(0x2a1a18), 5);
  plate(p, 'upper-pectoral', [[0, -.02], [.09, -.035], [.12, 0], [.09, .035], [0, .02]], (a, b) => [right * .03 + b, .058 + a * .35, -.20 * long + a], .008, finPaint(id + 'pect', fin));
  warp(p, () => true, (q) => V(q.x, q.y + .035 * Math.sin(q.z * 7) + .05 * Math.max(0, q.z - .3), q.z));
}
const sturgeon = (p, id, { snout, base, belly, scute, tip }) => {
  drawFish(p, id, {
    build: [[0, .10 + (snout < .1 ? .16 : 0), .10 + (snout < .1 ? .10 : 0), snout < .1 ? .42 : .20], [snout * .55, .30, .22, .52], [snout + .03, .58, .46, .84], [.26, .92, .80, 1], [.42, 1, .84, .98], [.60, .80, .72, .78], [.78, .52, .46, .48], [.92, .32, .28, .26], [1, .26, .22, .15]],
    depth: .086, width: .078, fin: shade(base, .85), belly, gill: .25, mouth: .001, mouthV: .97, tail: ['shark', .15, .14], bend: .26, eye: { t: snout + .045, r: .009, up: .4 },
    dorsal: [{ at: [.76, .87], h: [.030, .085, .050, .015], lean: .6 }], anal: [{ at: [.81, .89], h: [.025, .065, .030], lean: .6 }], pect: { t: .27, len: .15, w: .07, v: -.75, out: .95, drop: .08 }, pelv: { t: .69, len: .08 },
    paint: [tones([0, shade(base, .82)], [.40, base], [.66, shade(base, 1.22)], [.78, belly]), scales(shade(base, .7), 5, .3)],
    barbels: [{ t: snout * .72, y: -.24, x: .55, to: [.006, -.060, .012], r: .005, color: 0xcdbd9c }, { t: snout * .72, y: -.24, x: .18, to: [.002, -.062, .010], r: .005, color: 0xcdbd9c }],
    more: (q, { ring, Z }) => {
      if (tip) blob(q, 'snout-tip', [.012, .010, .016], [0, .004, Z(.004)], fur(shade(base, 1.1), id), {}, 3, 7);
      const y = -ring(snout + .05).bot; wrap(q, 'tube-mouth', [[0, y + .015, Z(snout + .05), .020, .022], [0, y - .014, Z(snout + .055), .023, .024], [0, y - .022, Z(snout + .056), .012, .012]], picture('m', plain(0xd9b8a4), area([.75, 1, 0, 1], 0x5a3a38)), 8);
      // Five rows of bony plates: the back, the flanks and along the belly.
      const row = (n, from, to, place, r) => { for (let i = 0; i < n; i++) { const t = from + (to - from) * i / (n - 1), [x, yy, nx, ny] = place(t), k = r * (1 - .45 * Math.abs(i / (n - 1) - .3)); hull(q, `scute${place.length}${x > 0}${yy > 0}${i}${n}`, [V(x - ny * k, yy + nx * k, Z(t)), V(x + ny * k, yy - nx * k, Z(t)), V(x - nx * .01, yy - ny * .01, Z(t) - k * 1.15), V(x - nx * .01, yy - ny * .01, Z(t) + k * 1.25), V(x + nx * k * .85, yy + ny * k * .85, Z(t) + k * .55)], fur(scute, 'scute')); } };
      row(13, .24, .75, (t) => [0, ring(t).top * .96, 0, 1], .024);
      for (const s of sides) { row(17, .25, .93, (t) => [s * ring(t).w * .98, .008, s, 0], .015); row(8, .32, .66, (t) => [s * ring(t).w * .70, -ring(t).bot * .70, s * .7, -.7], .014); }
    },
  });
};

export const FISH = Object.fromEntries(Object.entries(species).filter(([, s]) => s).map(([id, s]) => [id, (p) => drawFish(p, id, s)]));
Object.assign(FISH, {
  fish_sturgeon_lake: (p, id) => sturgeon(p, id, { snout: .13, base: 0x716a56, belly: 0xe0d8c2, scute: 0xa39a80, tip: true }),
  fish_sturgeon_shortnose: (p, id) => sturgeon(p, id, { snout: .065, base: 0x5a4a3c, belly: 0xeadfc6, scute: 0xcdbf9e }),
  fish_flounder: (p, id) => flatfish(p, id, {
    long: 1, wide: 1.05, right: -1, back: 0x8a7650, blind: 0xeae4d4, fin: 0x9c8860, tail: [[0, -.055], [.10, -.115], [.18, -.100], [.215, 0], [.18, .100], [.10, .115], [0, .055]],
    paint: [blotches(26, 3, [0x6d5b3a, 0xb09a6c, 0x7a6743], [.05, 1, 0, .5], .9), spots(8, [1.7, 2.2], 0x2f2519, [.3, .9, .08, .42], 0xe0cf9e), spots(40, [.5, .8], 0xd8c89c, [.05, 1, 0, .5])],
  }),
  // The largest flatfish: longer, diamond-shaped fins, plain dark back, hollow-edged tail.
  fish_halibut: (p, id) => flatfish(p, id, {
    long: 1.18, wide: .98, right: 1, point: true, back: 0x4b4636, blind: 0xf0eee8, fin: 0x3f3b2d, tail: [[0, -.055], [.09, -.12], [.20, -.17], [.165, -.05], [.165, .05], [.20, .17], [.09, .12], [0, .055]],
    paint: [blotches(20, 4, [0x3a3629, 0x5d5743], [.05, 1, 0, .5], .7), line([[.22, .10], [.32, .04], [.42, .02], [1, .0]], 0x2c291f, .8)],
  }),
  // A deformed, eyeless piranha: swollen brow, crooked back, needle underbite, pale flesh with magenta veins.
  nether_fish: (p, id) => {
    drawFish(p, id, {
      build: [[0, .34, .30, .50], [.06, .80, .56, .88], [.16, 1.16, .82, 1.06], [.30, 1.02, 1.06, 1], [.48, 1.18, 1, .88], [.66, .74, .82, .64], [.82, .42, .44, .36], [.93, .30, .28, .22], [1, .30, .30, .14]],
      depth: .235, width: .125, fin: 0xb04a86, belly: 0xe6d8dc, eye: null, mouth: .12, mouthV: .60, gill: .27, tail: ['notched', .20, .19], bend: .5,
      dorsal: [{ at: [.36, .52], h: [.03, .120, .060, .085], spines: true, lean: .5 }, { at: [.60, .80], h: [.05, .035, .075, .02], spines: true, lean: .4 }], anal: [{ at: [.58, .84], h: [.03, .095, .050, .070, .02], spines: true, lean: .5 }], pect: { t: .32, len: .16, w: .07 }, pelv: { t: .46, len: .09 },
      paint: [tones([0, 0xb98aa4], [.26, 0xd9c0cc], [.60, 0xe9dde0]), (g) => { for (let k = 0; k < 9; k++) { let u = .18 + g.r() * .7, v = g.r() * .3; const pts = [[u, v]]; for (let i = 0; i < 5; i++) { u += (g.r() - .5) * .10; v += .07 + g.r() * .06; pts.push([u, v]); } g.line(pts, .6, 0xb0307c, .85); } }, area([.06, .13, .28, .42], 0xc792ac, .6)],
      jaw: { len: .17, open: .055, fwd: .030, teeth: 7, tooth: .062, thick: .46, color: 0xd6b4c2 },
    });
    for (const [z, a, r] of [[.16, 70, .034], [.42, 30, .028], [.52, 95, .036], [.68, 60, .022]]) { const h = skinPoint(p, 'body', z, a); if (h) bead(p, 'tumour' + z, h, r, 0xc77aa0); }
    for (const s of sides) limb(p, 'sealed-socket' + s, [[s * .108, .085, -.375], [s * .120, .070, -.345], [s * .124, .072, -.315]], [.008, .012, .006], flat(0x8d3f6c), 5);
  },
});
