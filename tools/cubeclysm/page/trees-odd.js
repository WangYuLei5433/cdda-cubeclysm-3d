// Trees that are not simply a species in leaf: dead, warped, fungal, alien and glass ones, treetops, cut
// timber, and the tree furniture. Drawn with foliage.js; TREES (trees.js) holds the species.
import { block, card, curtainPaint, grow, limb, lobe, needlePaint, picture, rootFlare, spray } from './foliage.js';
import { vitrify } from './gap-terrain-fx.js';
import { rng, shade } from './paint.js';
import { B, LEAF_PPM, SPECIES, TREES, WOOD_PPM, boleAt, broadleaf, conifer, dots, globe, seedOf, settle, sized, v } from './trees.js';

const TAU = 2 * Math.PI, GOLD = 2.39996, UP = v(0, 1, 0), WOOD = 0xb9966c;
const sum = (a, b, k = 1) => a.clone().addScaledVector(b, k), polar = (a, r, y = 0) => v(Math.cos(a) * r, y, Math.sin(a) * r);
const span = (n) => Array.from({ length: n + 1 }, (_, i) => i / n);
/** Wood and leaves in hand, then blocks of the prop. */
const model = (draw) => (p, old) => { const wood = [], leaves = [], glow = []; draw({ p, wood, leaves, glow, r: rng(seedOf(p)), old }); block(p, 'wood', wood, WOOD_PPM, {}); block(p, 'leaves', leaves, LEAF_PPM); block(p, 'glow', glow, WOOD_PPM, { glow: true }); };
const lerp3 = (pts, t) => { const f = Math.min(pts.length - 1.001, t * (pts.length - 1)), i = Math.floor(f), k = f - i; return pts[i].map((a, j) => a + (pts[i + 1][j] - a) * k); };

const DEAD = B(0x5d4c3e, 'dead', { light: 0x8a7158, dark: 0x3a2f27 }), SNAG = B(0x8a7d6b, 'shaggy', { light: 0xb3a284, dark: 0x5c5243 }), FUNGAL = B(0x8d8a86, 'ridged', { light: 0xaeaaa4, dark: 0x5e5b58, moss: 0xb9b2a4 }), DARK = B(0x46323a, 'ridged', { light: 0x6a4c50, dark: 0x2a1c20, moss: 0 });
const RED = [0x521419, 0x86242a, 0xbe4a42];

/** Bare limbs forking twice; returns the branches. */
function bare({ p, wood, r }, { h, w, d = .21, bark, limbs = 7, from = .34, bend = .34, angle = .85, trunkBend = .22, twigs = 3, pull = .5, len = .55, top = .9, end = 'point', least = .013, rooted = true }) {
  const made = grow(r, { dir: v((r() - .5) * .2, 1, (r() - .5) * .2), radius: d, levels: [
    { len: h * top, parts: 6, bend: trunkBend, pull: .5, taper: end === 'cut' ? .62 : .9 },
    { n: limbs, start: from, angle, len: w * len, thick: .66, bend, pull, parts: 4, taper: .85, shape: (t) => 1.05 - .5 * t },
    { n: twigs, start: .35, angle: .75, len: w * len * .5, thick: .62, bend: .3, pull: .3, parts: 2, taper: .85 },
  ] });
  // A tree stands over its own foot: most of the trunk's lean is taken back.
  const [tx, ty, tz] = made[0].points.at(-1); for (const b of made) for (const q of b.points) { const t = Math.min(1, q[1] / ty) * .8; q[0] -= tx * t; q[2] -= tz * t; }
  let x = .01, y = 0;
  for (const b of made) for (const q of b.points) { x = Math.max(x, Math.abs(q[0]), Math.abs(q[2])); y = Math.max(y, q[1]); }
  for (const b of made) { b.points = b.points.map((q) => [q[0] * w / 2 / x, q[1] * h / y, q[2] * w / 2 / x, Math.max(b.level === 2 ? least : least * 1.6, q[3])]); limb(p, wood, b.points, bark, { sides: [8, 5, 3][b.level], ground: !b.level, foot: rooted && !b.level, end: b.level ? 'point' : end }); }
  if (rooted) rootFlare(p, wood, bark, d);
  return made;
}
/** Pale splinters standing up from a break. */
const splinters = ({ p, wood, r }, [x, y, z, q], n, high) => { for (let i = 0; i < n; i++) { const a = i * TAU / n + r(), e = q * .66; limb(p, wood, [[x + Math.cos(a) * e, y - .05, z + Math.sin(a) * e, q * .3], [x + Math.cos(a) * e * 1.1, y + high * (.4 + r() * .6), z + Math.sin(a) * e * 1.1, .006]], B(WOOD, 'dead', { moss: 0 }), { sides: 3, key: 'split' }); } };

const dead = model((m) => { bare(m, { h: 3.0, w: 2.1, bark: DEAD }); });
const hickoryDead = model((m) => {
  const made = bare(m, { h: 3.6, w: 1.6, d: .2, bark: SNAG, limbs: 5, twigs: 1, from: .42, trunkBend: .1, angle: .7, end: 'cut' });
  splinters(m, made[0].points.at(-1), 5, .24);
  // Long strips of bark come away from the trunk.
  for (let i = 0; i < 7; i++) { const a = i * GOLD, [x, y, z, q] = boleAt(made, .7 + i * .24), pt = (k, dy) => [x + Math.cos(a) * q * k, y + dy, z + Math.sin(a) * q * k]; limb(m.p, m.wood, [[...pt(.95, .12), .045], [...pt(1.15, -.1), .04], [...pt(1.7, -.34), .012]], B(0x6e6252, 'shaggy', { moss: 0 }), { sides: 3, key: 'strip' }); }
});
const veryDead = model((m) => {
  const { p, wood, r } = m, path = [[0, 0, 0, .24], [.03, .35, 0, .19], [.12, .9, -.05, .165], [.05, 1.5, .03, .14], [.1, 2.05, .02, .12], [.06, 2.32, .04, .11]];
  limb(p, wood, path, DEAD, { sides: 8, ground: true, foot: true, end: 'cut' }); rootFlare(p, wood, DEAD, .24, 6); splinters(m, path.at(-1), 7, .36);
  for (const [a, t, L, up] of [[.4, .5, .4, .2], [2.6, .66, .5, .12], [4.4, .42, .24, .1], [5.6, .8, .34, .26], [1.6, .86, .2, .1]]) { const [x, y, z, q] = lerp3(path, t), e = [x + Math.cos(a) * (q + L), y + up, z + Math.sin(a) * (q + L), .045]; limb(p, wood, [[x, y - .04, z, .08], [x + Math.cos(a) * (q + L * .5), y + up * .25, z + Math.sin(a) * (q + L * .5), .06], e], DEAD, { sides: 6, end: 'cut' }); splinters(m, e, 3, .07); }
  for (const [x, y, z, q, a] of [[.13, .75, -.18, .07, 0], [-.07, 1.25, -.1, .055, 0]]) limb(p, wood, [[x, y, z + .1, q * 1.3], [x, y, z - .02, q * 1.15], [x, y, z - .03, q * .7]], DEAD, { sides: 7, end: 'cut', key: `knot${a}` });
  for (let i = 0; i < 5; i++) { const a = 1 + i * 1.35, c = polar(a, .5 + r() * .12), b = a + 1.2 + r(), L = .22 + r() * .14; limb(p, wood, [[c.x - Math.cos(b) * L, .035, c.z - Math.sin(b) * L, .032], [c.x, .045, c.z, .03], [c.x + Math.cos(b + .4) * L, .03, c.z + Math.sin(b + .4) * L, .01]], DEAD, { sides: 5 }); }
});
const PINEBARK = B(0x77614e, 'plated', { light: 0x94795f });
/** A dead pine: the whorls bare, a few brown tufts left. */
const deadPine = model(({ p, wood, leaves, r }) => {
  const h = 4.7, bole = [[0, 0, 0, .19], [.01, .3, 0, .155], [.02, 1.5, 0, .125], [.02, 3, 0, .08], [0, h, 0, .01]]; limb(p, wood, bole, PINEBARK, { sides: 8, ground: true, foot: true }); rootFlare(p, wood, PINEBARK, .19);
  for (let i = 0; i < 9; i++) { const t = i / 8, y = 1.0 + t * 3.35, n = i > 6 ? 3 : 4; for (let k = 0; k < n; k++) {
    const a = i * 1.1 + k * TAU / n + (r() - .5) * .5, L = (1.02 - t * .72) * (r() < .22 ? .35 : .85 + r() * .25), e = polar(a, L, y - .06 - L * .16), mid = polar(a, L * .55, y + .02);
    limb(p, wood, [[...polar(a, .03, y).toArray(), .034 - t * .014], [...mid.toArray(), .022 - t * .008], [...e.toArray(), .006]], PINEBARK, { sides: 3 });
    if (L > .45) for (const s of [-1, 1]) limb(p, wood, [[...mid.toArray(), .014], [...polar(a + s * .36, L * .86, y - .1).toArray(), .005]], PINEBARK, { sides: 3 });
    if (r() < .3) lobe(p, leaves, r, sum(e, UP, -.02), [.16, .1, .16], [0x6a3f20, 0x96602e, 0xc08c46], { style: 'needles', n: 2, cross: 1, metres: .5, high: .7, full: .55 });
  } }
});
/** Sierpinski's triangles for branches: the big ones of wood, the ever smaller ones painted within. */
const sierpinski = model(({ p, wood, leaves, r }) => {
  const h = 4.5; limb(p, wood, [[0, 0, 0, .19], [.01, .3, 0, .155], [.03, 1.6, 0, .115], [.03, 3, 0, .075], [.02, h, 0, .01]], PINEBARK, { sides: 8, ground: true, foot: true }); rootFlare(p, wood, PINEBARK, .19);
  const lace = (ctx, x, y, w, hh) => { const put = (i, j, c) => { if (i >= 0 && j >= 0 && i < w && j < hh) { ctx.fillStyle = `#${c.toString(16).padStart(6, '0')}`; ctx.fillRect(x + Math.round(i), y + Math.round(j), 1, 1); } }, line = (a, b, c) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])); for (let k = 0; k <= n; k++) put(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, c); }, tri = (a, b, c, d) => { const q = [a, b, c], m = (e, f) => [(e[0] + f[0]) / 2, (e[1] + f[1]) / 2], hex = [0x5e4a3a, 0x77614e, 0x8e755c, 0xa88c6c][d]; q.forEach((e, i) => line(e, q[(i + 1) % 3], hex)); if (d < 3) { tri(a, m(a, b), m(a, c), d + 1); tri(m(a, b), b, m(b, c), d + 1); tri(m(a, c), m(b, c), c, d + 1); } }; tri([0, hh - 1], [w - 1, hh - 1], [w / 2, 0], 0); };
  for (let i = 0; i < 9; i++) {
    const t = i / 8, a = i * GOLD, u = polar(a, 1), up = UP.clone().multiplyScalar(i % 2 ? .82 : -.82).addScaledVector(polar(a + 1.57, 1), (r() - .5) * .9).normalize(), s = 1.25 - t * .72, o = sum(v(.02, 1.2 + t * 2.75, 0), u, .05), P = [o, sum(o, u, s), sum(sum(o, u, s / 2), up, s * .866)], M = [0, 1, 2].map((k) => P[k].clone().lerp(P[(k + 1) % 3], .5)), q = .02 - t * .006;
    for (let k = 0; k < 3; k++) { const b = P[(k + 1) % 3]; limb(p, wood, [[...P[k].toArray(), q], [...b.toArray(), q * .8]], PINEBARK, { sides: 3, end: 'none' }); limb(p, wood, [[...M[k].toArray(), q * .7], [...M[(k + 1) % 3].toArray(), q * .6]], PINEBARK, { sides: 3, end: 'none' }); }
    const n = u.clone().cross(up).normalize(), of = picture(p, leaves, 'lace', 1.1, .95, lace);
    for (const s2 of [1, -1]) leaves.push({ p: s2 > 0 ? P : [P[1], P[0], P[2]], side: 'lace', of, uv: s2 > 0 ? [[0, 1], [1, 1], [.5, 0]] : [[1, 1], [0, 1], [.5, 0]], normals: P.map(() => n.clone().multiplyScalar(s2).add(v(0, .6, 0)).normalize()) });
  }
});
/** Limbs wound into spirals. */
const spiral = model(({ p, wood }) => {
  const h = 2.95, bole = (t) => { const a = t * 9, k = .09 * Math.sin(t * Math.PI); return [Math.cos(a) * k, t * h, Math.sin(a) * k, .2 * (1 - t * .9)]; }; limb(p, wood, span(9).map(bole), DEAD, { sides: 7, ground: true, foot: true }); rootFlare(p, wood, DEAD, .21);
  // A ridge of bark climbs round the trunk with the twist.
  limb(p, wood, span(12).map((t) => { const [x, y, z, q] = bole(t * .8), a = t * 11; return [x + Math.cos(a) * q, y, z + Math.sin(a) * q, .045 * (1 - t * .7)]; }), DEAD, { sides: 3 });
  for (let i = 0; i < 8; i++) { const t0 = .34 + i * .078, a0 = i * GOLD, [bx, by, bz] = bole(t0), R = .36 - i * .024, out = .34 + (8 - i) * .035, c = [bx + Math.cos(a0) * out, bz + Math.sin(a0) * out], s = i % 2 ? 1 : -1; limb(p, wood, [[bx, by - .05, bz, .07], ...span(11).map((t) => { const a = a0 + Math.PI * .8 + s * t * 9.4, q = R * (1 - t * .82); return [c[0] + Math.cos(a) * q, by + .06 + t * .5, c[1] + Math.sin(a) * q, .05 * (1 - t * .78)]; })], DEAD, { sides: 4 }); }
});

// --- fungus ---------------------------------------------------------------------------------------------------------------
/** A shelf or cap of fungus: a flat lump, pale on top, gilled below. */
const cap = (p, faces, c, q, hex, long = .4, spin = 0) => globe(p, faces, `cap${hex}`, c, q, hex, { long, sides: 6, spin });
/** Tendrils winding up the trunk. */
const tendrils = ({ p, wood }, n, y1, q0, q1, hex = 0xc4bdb0) => { for (let i = 0; i < n; i++) { const a0 = i * TAU / n; limb(p, wood, span(8).map((t) => { const q = q0 + (q1 - q0) * t, a = a0 + t * 3.4; return [Math.cos(a) * q, .03 + t * y1, Math.sin(a) * q, .034 * (1 - t * .7)]; }), B(hex, 'smooth', { moss: 0 }), { sides: 3, key: 'tendril' }); } };
/** Hyphae hanging from twigs: rags of grey threads. */
const rags = { w: .34, h: .46, paint: dots('rags', 0xa8a298, (put, w, h, r) => { for (let i = 1; i < w; i += 2) { const n = h * (.25 + r() * .7); for (let j = 0; j < n; j++) { const c = shade(0xb2aca0, .66 + r() * .5); put(i + Math.round(Math.sin(j * .5 + i)), j, c); if (j < 5) put(i + 1, j, shade(c, .9)); } } }) };
const rag = (p, leaves, at, a, k = 1) => { for (const s of [0, Math.PI]) { const n = polar(a + s, 1); card(p, leaves, 'rags', rags.paint, sum(sum(at, UP, -rags.h * .42 * k), n, .01), n, UP, rags.w * k, rags.h * k, () => n.clone().add(v(0, .5, 0)).normalize()); } };
const fungalTree = model((m) => {
  const { p, wood, leaves, r } = m, made = bare(m, { h: 4.0, w: 3.2, d: .26, bark: FUNGAL, limbs: 7, twigs: 3, trunkBend: .12, from: .36, angle: .8, len: .5 }); tendrils(m, 4, 1.9, .27, .19);
  for (let i = 0; i < 9; i++) { const y = .35 + i * .2, a = i * GOLD, [x, , z, q] = boleAt(made, y); cap(p, wood, v(x + Math.cos(a) * q * 1.05, y, z + Math.sin(a) * q * 1.05), .15 - i * .005, [0xb8b1a4, 0xa79f92][i % 2], .32, a); }
  made.filter((b) => b.level).forEach((b, i) => { const e = b.points.at(-1), at = v(e[0], e[1], e[2]); if (i % 3 === 0) cap(p, wood, at, .07 + r() * .04, 0xb8b1a4, .5); else if (i % 3 === 1) { const q = lerp3(b.points, .6); rag(p, leaves, v(q[0], q[1], q[2]), r() * 3); } });
});
const fungalYoung = model((m) => {
  const { p, wood, leaves, r } = m, made = bare(m, { h: 1.95, w: .85, d: .055, bark: FUNGAL, limbs: 7, twigs: 1, from: .3, angle: .9, len: .55, trunkBend: .16 });
  made.forEach((b, i) => { const e = b.points.at(-1); if (b.level === 1 || !i) cap(p, wood, v(e[0], e[1], e[2]), .075 + r() * .04, [0xb8b1a4, 0xa79f92][i % 2], .5, r() * 3); else if (i % 2) rag(p, leaves, v(e[0], e[1] + .02, e[2]), r() * 3, .5); });
  for (let i = 0; i < 5; i++) { const y = .08 + i * .17, a = i * 1.9, [x, , z, q] = boleAt(made, y); cap(p, wood, v(x + Math.cos(a) * q, y, z + Math.sin(a) * q), .085 - i * .006, 0xa79f92, .42, a); }
});
const marloss = sized((p) => broadleaf(p, { h: 3.8, w: 3.0, d: .22, bare: .32, form: 'round', bark: FUNGAL, leaf: [0xb0849c, 0xe2bccb, 0xfdf1f3], style: 'cottonwood', fruit: { kind: 'ball', hex: 0xe23f8c, cheek: 0xff9ac4, n: 12, r: .095, long: 1.25, lo: -.8, hi: .5 }, extra: (q, wood, leaves, { branches }) => { for (let i = 0; i < 7; i++) { const y = .15 + i * .17, a = i * GOLD, [x, , z, d] = boleAt(branches, y); cap(q, wood, v(x + Math.cos(a) * d, y, z + Math.sin(a) * d), .11, 0xb8b1a4, .36, a); } } }), 3.8, 3.0);

// --- the alien meadow ---------------------------------------------------------------------------------------------------------
/** A node of leaves on a branch: a whorl round it. */
const node = ({ p, leaves, r }, at, q, pal = RED, high = .6) => lobe(p, leaves, r, at, [q, q * .72, q], pal, { style: 'lance', n: 4, cross: 1, heart: sum(at, UP, -.6), high, metres: .5, size: 1.5, full: .8 });
/** Several trunks wound round one another; `fused`: thick ones half grown together, the boughs drooping. */
const twined = (fused) => model((m) => {
  const { p, wood } = m, N = fused ? 4 : 5, R = fused ? .17 : .15;
  for (let i = 0; i < N; i++) {
    const a = i * TAU / N, turn = fused ? 1.3 : 4.8, pt = (t) => { const k = R * (1.7 - t * .9) + (t > .72 ? (t - .72) * 1.9 : 0); return v(Math.cos(a + t * turn) * k, t * 2.65, Math.sin(a + t * turn) * k); };
    limb(p, wood, span(7).map((t) => [...pt(t).toArray(), (fused ? .2 : .115) * (1 - t * .66)]), DARK, { sides: 5, ground: true, foot: true, end: 'none' });
    const foot = polar(a, R * 1.7); limb(p, wood, [[foot.x, .22, foot.z, .09], [...polar(a + .3, R * 1.7 + .22, .07).toArray(), .06], [...polar(a + .6, R * 1.7 + .44, 0).toArray(), .015]], DARK, { sides: 4 });
    const top = pt(1), out = Math.atan2(top.z, top.x);
    for (let j = 0; j < 3; j++) { const b = out + (j - 1) * .72, L = fused ? 1.35 : 1.1, bp = (t) => v(top.x + Math.cos(b) * L * t, top.y + (fused ? 1.2 * t - 2.1 * t * t : .95 * Math.sin(t * 1.7)), top.z + Math.sin(b) * L * t); limb(p, wood, span(3).map((t) => [...bp(t).toArray(), .058 * (1 - t * .86)]), DARK, { sides: 4 }); for (const t of [.36, .68, 1]) node(m, bp(t), .21 - (t === .36 ? .05 : 0), RED, .3 + t * .5); }
  }
});
/** The willow whose hanging branches have rooted. */
const YELLOW = [0x9a7a1e, 0xd0ac34, 0xf4dc74];
const rooted = model(({ p, wood, leaves, r }) => {
  const bark = B(0x7a5a4a, 'shaggy', { moss: 0 }), heart = v(0, 2.2, 0); limb(p, wood, [[0, 0, 0, .25], [.03, .3, 0, .2], [-.03, 1.4, .02, .16], [.02, 2.5, 0, .11], [0, 3.1, 0, .04]], bark, { sides: 8, ground: true, foot: true }); rootFlare(p, wood, bark, .25);
  lobe(p, leaves, r, v(0, 3.22, 0), [.52, .32, .5], YELLOW, { style: 'willow', n: 8, heart, high: .9 });
  for (let i = 0; i < 8; i++) {
    const a = i * TAU / 8 + .2, g = i % 2 === 0, R = g ? 1.3 : 1.12, pt = (t) => v(Math.cos(a) * R * Math.sin(Math.min(1, t * 1.15) * 1.57), 2.0 + 1.15 * Math.sin(t * 2.5) - (g ? 2.7 : 1.7) * t * t, Math.sin(a) * R * Math.sin(Math.min(1, t * 1.15) * 1.57)), end = pt(1);
    limb(p, wood, span(7).map((t) => { const q = pt(t); return [q.x, Math.max(0, q.y), q.z, g ? .085 - .045 * Math.sin(t * 3.1) : .06 * (1 - t * .85)]; }), bark, { sides: 5, end: g ? 'none' : 'point' });
    if (g) for (let s = 0; s < 4; s++) { const e = polar(a + s * 1.6, .24); limb(p, wood, [[end.x, .2, end.z, .055], [end.x + e.x * .5, .06, end.z + e.z * .5, .035], [end.x + e.x, 0, end.z + e.z, .01]], bark, { sides: 3 }); }
    for (const t of [.3, .5]) lobe(p, leaves, r, sum(pt(t), UP, .04), [.36, .22, .36], YELLOW, { style: 'willow', n: 3, cross: 1, heart, high: .8 });
    for (let j = 0; j < 7; j++) { const q = pt(.28 + j * .085), b = a + (r() - .5) * 2.4, L = .55 + r() * .5, n = polar(b, 1), key = `strings${j % 2}`; if (q.y - L < .12) continue; const paint = STRINGS(p, key); for (const s of [1, -1]) card(p, leaves, key, paint, sum(sum(q, UP, -L * .48), n, s * .01), n.clone().multiplyScalar(s), UP, .34, L, (z) => n.clone().multiplyScalar(s).add(v(0, .7 + (z.y - q.y) * .3, 0)).normalize(), null, [.4, 1]); }
  }
});
const STRINGS = (p, key) => curtainPaint(`${seedOf(p)}:${key}`, YELLOW, 1, { strings: 4 });
/** The trunk stands on its roots; globes hang among the leaves. */
const globes = (picked) => model((m) => {
  const { p, wood, leaves, r } = m, heart = v(0, 2.3, 0); limb(p, wood, [[0, .74, 0, .15], [.02, 1.0, 0, .175], [.05, 1.6, 0, .145], [.08, 2.3, .03, .11], [.04, 3.1, 0, .03]], DARK, { sides: 8 });
  for (let i = 0; i < 9; i++) { const a = i * TAU / 9, R = .5 + r() * .24, b = a + .25; limb(p, wood, [[Math.cos(a) * .05, 1.02, Math.sin(a) * .05, .095], [...polar(a, R * .62, .78).toArray(), .07], [...polar(b, R * .95, .34).toArray(), .05], [...polar(b, R * 1.08, 0).toArray(), .036]], DARK, { sides: 5, end: 'none' }); }
  const g = rng(`${seedOf(p)}:globes`);
  for (let i = 0; i < 8; i++) {
    const a = i * GOLD, t = i / 7, R = 1.12 - t * .42, y = 2.1 + t * .95, tip = polar(a, R, y + .2); limb(p, wood, [[.05, 1.6 + t * .9, 0, .08 - t * .03], [...polar(a, R * .5, y + .06).toArray(), .05], [...tip.toArray(), .02]], DARK, { sides: 5 });
    lobe(p, leaves, r, sum(tip, UP, .06), [.4 - t * .06, .25, .38 - t * .06], RED, { style: 'oak', n: 5, heart, high: .35 + t * .6 }); lobe(p, leaves, r, polar(a + .5, R * .55, y + .34), [.3, .2, .3], RED, { style: 'oak', n: 3, cross: 1, heart, high: .4 + t * .6 });
    if (!picked && i < 7) { const c = polar(a, R * (.9 + g() * .15), y - .3 - g() * .1); limb(p, wood, [[...tip.toArray(), .02], [c.x, c.y + .14, c.z, .014]], DARK, { sides: 3 }); globe(p, wood, 'globe', c, .175, 0x8a1a22, { long: 1.05, sides: 8, cheek: 0xc8483e, fine: true }); }
  }
  lobe(p, leaves, r, v(.04, 3.2, 0), [.4, .28, .4], RED, { style: 'oak', n: 6, heart, high: 1 });
});
/** Roots breaking the ground, one of them lifted. */
const roots = model(({ p, wood, r }) => { for (let i = 0; i < 10; i++) { const a = r() * TAU, x0 = (r() - .5) * .5, z0 = (r() - .5) * .5, L = .3 + r() * .22, up = i % 4 === 0 ? .13 : .045, keep = (q) => Math.max(-.48, Math.min(.48, q)); limb(p, wood, span(8).map((t) => { const s = (t - .5) * 2 * L, w = Math.sin(t * 7 + i) * .07; return [keep(x0 + Math.cos(a) * s - Math.sin(a) * w), t % 1 === 0 ? -.03 : Math.max(0, Math.sin(t * 8 + i) * up + .025), keep(z0 + Math.sin(a) * s + Math.cos(a) * w), (.022 + .024 * Math.sin(t * 2.6 + .3)) * (1 - t * .5)]; }), DARK, { sides: 5 }); } });

// --- the highlands and the glass places -------------------------------------------------------------------------------------------
const GOLDEN = B(0xa87e42, 'ridged', { light: 0xdcb468, dark: 0x5e4220, moss: 0xd8a83c });
/** The golden tree: fluted bark, a crown like embers, some of its leaves alight. */
const golden = sized((p) => {
  broadleaf(p, { h: 4.3, w: 3.3, d: .25, bare: .36, form: 'round', bark: GOLDEN, leaf: [0xa85e14, 0xdc9c2a, 0xffdc6c], style: 'maple', extra: (q, wood, leaves, { branches, lobes, r }) => {
    for (let i = 0; i < 8; i++) { const a = i * TAU / 8; limb(q, wood, [.04, .5, 1.1, 1.75].map((y, j) => { const [x, , z, d] = boleAt(branches, y), b = a + j * .1; return [x + Math.cos(b) * d, y, z + Math.sin(b) * d, [.055, .038, .03, .012][j]]; }), GOLDEN, { sides: 3 }); }
    const glow = [], hot = dots('embers', 0xffb030, (put, w, h, s) => { for (let k = 0; k < 16; k++) { const x = s() * w, y = s() * h, c = [0xffc850, 0xff9a2a, 0xfff0a0][k % 3]; for (const [i, j] of [[0, 0], [1, 0], [0, 1], [-1, 0], [0, -1]]) put(Math.round(x + i), Math.round(y + j), c); } });
    lobes.forEach(({ c, s }, i) => { const a = Math.atan2(c.z, c.x) + (r() - .5), n = v(Math.cos(a) * .7, .75, Math.sin(a) * .7).normalize(), at = v(c.x + n.x * s.x * .95, c.y + n.y * s.y * 1.05, c.z + n.z * s.z * .95); if (i % 2 === 0) card(q, glow, 'embers', hot, at, n, UP, s.x * 1.5, s.x * 1.5, () => n, null, [.6, .6]); });
    block(q, 'embers', glow, LEAF_PPM, { glowCut: true });
  } });
}, 4.3, 3.3);
/** The dead holy tree: censers and candlelamps on chains, a sword in the trunk. */
const holy = model((m) => {
  const { p, wood, glow, r } = m, made = bare(m, { h: 3.35, w: 2.8, d: .28, bark: B(0x6a584c, 'dead', { light: 0x927c68, dark: 0x40342c }), limbs: 7, twigs: 2, bend: .6, trunkBend: .34, from: .4, angle: .95, pull: .35 }), gold = B(0xc49a3c, 'smooth', { moss: 0 }), steel = B(0xb4bcc2, 'smooth', { moss: 0 }), G = { key: 'gold' };
  const tips = made.filter((b) => b.level === 1).map((b) => lerp3(b.points, .82));
  tips.forEach(([x, y, z], k) => {
    const L = .34 + r() * .2, y1 = y - L; for (const s of [-1, 1]) limb(p, wood, [[x, y, z, .009], [x + s * .06, y1 + .08, z, .009]], gold, { sides: 3, end: 'none', ...G });
    if (k % 2) { limb(p, wood, [[x, y1 - .07, z, .035], [x, y1 - .03, z, .085], [x, y1 + .04, z, .09], [x, y1 + .07, z, .06], [x, y1 + .13, z, .05], [x, y1 + .18, z, .01]], gold, { sides: 7, ...G }); return; }
    limb(p, wood, [[x, y1 - .02, z, .06], [x, y1 + .02, z, .08], [x, y1 + .021, z, .03]], gold, { sides: 7, ...G }); limb(p, wood, [[x, y1 + .02, z, .028], [x, y1 + .12, z, .024]], B(0xece4cc, 'smooth', { moss: 0 }), { sides: 5, key: 'wax', end: 'cut' }); globe(p, glow, 'flame', v(x, y1 + .17, z), .024, 0xffc04a, { long: 2 });
  });
  // The sword stands out of the trunk to the north, hilt first.
  const [x, , z, q] = boleAt(made, 1.12), at = (o, dy, w) => [x - .02 - o * .04, 1.05 + o * .16 + dy, z - q * .6 - o, w]; limb(p, wood, [at(0, 0, .035), at(.55, 0, .038)], steel, { sides: 4, key: 'steel', end: 'none' }); limb(p, wood, [[at(.55, 0)[0] - .15, ...at(.55, 0, .026).slice(1)], [at(.55, 0)[0] + .15, ...at(.55, 0, .026).slice(1)]], gold, { sides: 5, end: 'cut', key: 'gold' }); limb(p, wood, [at(.55, 0, .024), at(.75, 0, .022)], B(0x5a2e26, 'plated', { moss: 0 }), { sides: 5, key: 'grip' }); globe(p, wood, 'pommel', v(...at(.78, 0)), .036, 0xc49a3c);
});
const glassTree = (p) => { model((m) => { const made = bare(m, { h: 3.8, w: 3.1, d: .23, bark: B(0xa0a8b8, 'smooth', { moss: 0 }), limbs: 9, twigs: 5, from: .34, angle: .8, trunkBend: .14, pull: .8, least: .018 }); made.filter((b) => b.level).forEach((b, i) => { if (i % 2) return; const e = b.points.at(-1); globe(p, m.wood, 'knob', v(e[0], e[1], e[2]), .045, 0xc8d0f0, { sides: 4 }); }); })(p); vitrify(p); };
const glassApple = sized((p) => { broadleaf(p, { ...SPECIES.apple, leaf: [0x505870, 0x9aa6c4, 0xf4f8ff], fruit: { ...SPECIES.apple.fruit, hex: 0xe8eeff, cheek: null } }); vitrify(p); }, 3.0, 3.0);

// --- treetops and timber ---------------------------------------------------------------------------------------------------------------
const OAK = SPECIES.oak;
const topLeaf = model((m) => {
  const { p, wood, leaves, r } = m, heart = v(0, .4, 0); limb(p, wood, [[0, 0, 0, .1], [.05, .22, .02, .075], [.14, .5, .08, .045], [.26, .74, .16, .015]], OAK.bark, { sides: 7, ground: true });
  for (const [x, y, z, y0, q] of [[-.36, .5, -.08, .16, .24], [.3, .72, .2, .4, .25], [.2, .5, -.34, .24, .22], [-.12, .62, .34, .3, .21]]) { limb(p, wood, [[.05, y0, .02, .05], [x * .55, y * .72, z * .55, .034], [x, y, z, .01]], OAK.bark, { sides: 5 }); lobe(p, leaves, r, v(x, y + .04, z), [q, q * .72, q], OAK.leaf, { style: 'oak', n: 6, heart, high: y }); }
});
const topEvergreen = sized((p) => conifer(p, { ...CONIFERS.pine, h: 1.4, w: .95, d: .07, bare: .12, whorls: 6, tufts: .8, flare: false, bark: { ...CONIFERS.pine.bark, moss: 0 }, stubs: 0, extra: null }), 1.4, .95);
const topDead = model((m) => { bare(m, { rooted: false, h: 1.05, w: 1.35, d: .09, bark: DEAD, limbs: 6, twigs: 3, from: .16, angle: .95, least: .009, len: .6 }); });
/** The crown of the giant fern: red fronds arching from a pale stalk. */
const giantFern = model(({ p, wood, leaves, r }) => {
  const stalk = B(0xcbb489, 'ridged', { light: 0xe0cda6, dark: 0xa08a60, moss: 0 }), pal = [0x7a1a1c, 0xc43a34, 0xf07a58]; limb(p, wood, [[0, 0, 0, .13], [.01, .16, 0, .105], [.02, .4, 0, .06]], stalk, { sides: 7, ground: true });
  for (let i = 0; i < 13; i++) { const inner = i > 8, a = i * GOLD, L = (inner ? .5 : .72) * (.9 + r() * .2), key = `frond${i % 3}`, n = 5, W = inner ? .24 : .32, pt = (t) => v(Math.cos(a) * L * t, .36 + (inner ? .75 : .85) * Math.sin(t * 1.9) * L - .42 * t * t * L, Math.sin(a) * L * t), side = polar(a + Math.PI / 2, 1), paint = needlePaint(`${seedOf(p)}${key}`, pal, 1, { fan: .4, gap: 4, needle: 2.4, point: 1.6 }), of = picture(p, leaves, key, .34, .9, paint);
    limb(p, wood, [0, .4, .8].map((t) => [...sum(pt(t), UP, -.012).toArray(), .02 - t * .016]), B(0x6f8a3e, 'smooth', { moss: 0 }), { sides: 3, key: 'rib' });
    for (let k = 0; k < n; k++) for (const s of [-1, 1]) for (const face of [1, -1]) { const A = pt(k / n), C = pt((k + 1) / n), rim = (q) => sum(sum(q, side, s * W / 2), UP, .045), up = (z) => v(z.x, .55, z.z).normalize().multiplyScalar(1), q = s > 0 ? [A, rim(A), rim(C), C] : [rim(A), A, C, rim(C)], u = s > 0 ? [.5, 1, 1, .5] : [0, .5, .5, 0], uv = u.map((x, j) => [x, 1 - (j < 2 ? k : k + 1) / n]); if (face < 0) { if (k < 2) continue; q.reverse(); uv.reverse(); } leaves.push({ p: q.map((z) => z.clone()), side: key, of, uv, normals: q.map(face > 0 ? up : (z) => v(z.x, .1, z.z).normalize()) }); }
  }
});
const stump = model(({ p, wood, leaves, r }) => {
  const bark = { ...OAK.bark, wood: 0xd0aa74 }; limb(p, wood, [[0, 0, 0, .33], [0, .1, 0, .275], [.01, .28, 0, .245], [.01, .42, 0, .24]], bark, { sides: 12, ground: true, foot: true, end: 'cut' }); rootFlare(p, wood, bark, .27, 6, 1.15, .75);
  // The hinge where the trunk tore off as it fell, chips on the ground, a shoot and shelf fungus on the side.
  for (let i = 0; i < 6; i++) { const t = i / 5 - .5; limb(p, wood, [[-.13, .4, t * .3, .024], [-.14 - r() * .02, .47 + r() * .09, t * .3, .005]], B(0xc49a60, 'dead', { moss: 0 }), { sides: 3, key: 'split' }); }
  for (let i = 0; i < 7; i++) { const c = polar(r() * TAU, .36 + r() * .1, .012), a = r() * 6; limb(p, wood, [[c.x, .012, c.z, .022], [c.x + Math.cos(a) * .07, .014, c.z + Math.sin(a) * .07, .012]], B(0xd8b47e, 'smooth', { moss: 0 }), { sides: 3, key: 'chip' }); }
  for (const [a, y, q] of [[-1.2, .24, .075], [-.85, .17, .06], [-1.5, .13, .05]]) globe(p, wood, 'shelf', polar(a, .262, y), q, 0xc08a50, { long: .3, sides: 6, cheek: 0xe8d2a0 });
  limb(p, wood, [[.17, .1, .19, .012], [.21, .4, .24, .006]], B(0x7a8a4a, 'smooth', { moss: 0 }), { sides: 3, key: 'shoot' }); lobe(p, leaves, r, v(.21, .4, .24), [.09, .1, .09], OAK.leaf, { style: 'oak', n: 3, cross: 1, high: .8, metres: .3 });
});
const trunk = model(({ p, wood, leaves, r }) => {
  const bark = { ...OAK.bark, wood: 0xd0aa74 }; limb(p, wood, [[-.5, .262, 0, .255], [0, .26, .005, .245], [.5, .25, 0, .232]], bark, { sides: 12, end: 'cut' }); limb(p, wood, [[-.47, .262, 0, .255], [-.5, .262, 0, .255]], bark, { sides: 12, end: 'cut' });
  limb(p, wood, [[.1, .4, -.1, .075], [.14, .5, -.2, .058], [.16, .56, -.25, .05]], bark, { sides: 7, end: 'cut' }); limb(p, wood, [[-.26, .3, .15, .06], [-.28, .36, .27, .045]], bark, { sides: 6, end: 'cut' });
  // Moss lies along the top in flat cushions, with shelf fungus below it.
  const moss = [0x41602c, 0x648a3c, 0x97b458]; for (let i = 0; i < 7; i++) { const x = -.42 + i * .13, a = (r() - .5) * .9, n = v(0, Math.cos(a), Math.sin(a)); card(p, leaves, `moss${i % 2}`, dots(`moss${i % 2}`, moss[1], (put, w, h, s) => { for (let k = 0; k < w * h * .8; k++) { const b = s() * TAU, d = Math.sqrt(s()) * .5 * (.8 + .2 * Math.cos(b * 5)); put(Math.round(w * (.5 + Math.cos(b) * d)), Math.round(h * (.5 + Math.sin(b) * d)), shade(moss[Math.floor(s() * 3)], .85 + s() * .3)); } }), v(x, .26 + Math.cos(a) * .256, Math.sin(a) * .256), n, v(0, -n.z, n.y), .2 + r() * .1, .2 + r() * .08, () => n, null, [.24, .24]); }
  for (const [x, y, q] of [[-.1, .3, .07], [0, .22, .06], [-.2, .2, .05]]) globe(p, wood, 'shelf', v(x, y, -.25), q, 0xc08a50, { long: .3, sides: 6, cheek: 0xe8d2a0 });
});
/** The tree the bees live in: a hollow oak; the hollow, combs and bees are the older drawing's. */
const hive = (p, old) => { old(p); p.blocks = p.blocks.filter((b) => /^(hollow|comb|bee|wing)/.test(b.name)); const own = p.blocks; p.blocks = []; sized((q) => broadleaf(q, { ...OAK, h: 4.1, w: 3.2, d: .33, bare: .44, fruit: null, habit: { trunkBend: .02, top: .66 } }), 4.1, 3.2)(p); p.blocks.push(...own); };

// --- furniture -------------------------------------------------------------------------------------------------------------------------------
/** Two trunks twist into one body with a head and raised arms. */
const mutant = (h, thin = 1) => model((m) => {
  const { p, wood, leaves, r } = m, k = h / 2.5, q = (l) => l.map(([x, y, z, w]) => [x * k, y * k, z * k, w * k * thin]), bark = B(0x6b5a48, 'dead', { light: 0x917a60, dark: 0x40342a }), pal = [0x3c6430, 0x5c8a40, 0x92b256], heart = v(0, 1.6 * k, 0), L = (path, sides) => limb(p, wood, q(path), bark, { sides });
  for (let i = 0; i < 7; i++) { const a = i * .9; L([[Math.cos(a) * .06, .12, Math.sin(a) * .04, .055], [Math.cos(a) * .17, .05, Math.sin(a) * .12, .036], [Math.cos(a + .3) * .3, 0, Math.sin(a + .3) * .22, .01]], 4); }
  L([[-.1, 0, .01, .09], [-.13, .34, -.03, .072], [-.05, .72, .05, .078], [.05, 1.0, .02, .08]], 6); L([[.11, 0, -.02, .085], [.13, .38, .03, .068], [.05, .72, -.05, .075], [-.05, 1.0, -.02, .08]], 6);
  L([[0, .84, 0, .1], [.02, 1.0, .01, .12], [-.01, 1.24, 0, .135], [0, 1.44, 0, .15], [.006, 1.58, -.01, .07], [.02, 1.7, -.02, .088], [0, 1.82, -.01, .08], [.01, 1.92, 0, .03]], 8);
  // A ridge of twisted grain across the body, and hollows where a face would be.
  L(span(6).map((t) => [Math.cos(t * 5) * .125, .8 + t * .62, Math.sin(t * 5) * .125, .034 * (1 - t * .5)]), 3);
  for (const [x, y, w] of [[-.028, 1.745, .017], [.05, 1.74, .017], [.01, 1.665, .024]]) { const at = v(x * k, y * k, -.098 * k); globe(p, wood, 'hollow', at, w * k, 0x16100c, { sides: 6, long: w > .02 ? 1.5 : 1 }); }
  const puff = (x, y, z, w, high) => lobe(p, leaves, r, v(x * k, y * k, z * k), [w * k, w * .62 * k, w * k], pal, { style: 'elm', n: 4, cross: 1, heart, high, metres: .5, size: 1.4 });
  for (const s of [-1, 1]) { const hand = s > 0 && thin < 1 ? 2.12 : 2.22; L([[s * .1, 1.42, 0, .075], [s * .25, 1.52, -.03, .056], [s * .33, 1.78, -.01, .048], [s * .26, 2.04, .02, .042], [s * .3, hand, 0, .034]], 6); for (let i = 0; i < 5; i++) { const a = (i - 2) * .44 + s * .1, e = [s * .29 + Math.sin(a) * .2, hand + Math.cos(a) * .22 - (i % 2) * .04, (i - 2) * .045]; L([[s * .3, hand - .02, 0, .024], [(s * .3 + e[0]) / 2 + Math.sin(a) * .03, (hand + e[1]) / 2, e[2] * .4, .017], [...e, .004]], 3); if (i % 2 === 0) puff(e[0], e[1] - .02, e[2], .115, .85); } }
  for (let i = 0; i < 6; i++) { const a = i * GOLD, e = [Math.cos(a) * .15, 1.99 + r() * .1, Math.sin(a) * .1]; L([[0, 1.86, 0, .018], [...e, .004]], 3); puff(...e, .1, .7); }
});
const sprout = model(({ p, wood, leaves }) => {
  const soil = B(0x5e4430, 'smooth', { moss: 0 }), green = B(0x7f9850, 'smooth', { moss: 0 }), pal = [0x47702f, 0x6a9a40, 0xa4c662]; limb(p, wood, [[0, 0, 0, .12], [0, .012, 0, .1], [0, .028, 0, .045], [0, .034, 0, .01]], soil, { sides: 9, ground: true, key: 'soil' }); for (let i = 0; i < 6; i++) globe(p, wood, 'clod', polar(i * 1.1, .085 + (i % 2) * .02, .014), .016, 0x6b5038, { sides: 4 });
  limb(p, wood, [[0, .02, 0, .013], [.012, .09, 0, .011], [-.008, .17, .006, .009], [.004, .25, 0, .005]], green, { sides: 5, key: 'stem' });
  const leafy = dots('sprout', pal[1], (put, w, h, s) => { for (let j = 0; j < h; j++) { const t = 1 - j / (h - 1), half = Math.sin(Math.min(1, t * 1.02) ** .72 * Math.PI) * w * .47; for (let i = -Math.round(half); i <= Math.round(half); i++) { const vein = i === 0 || (Math.abs(i) + j) % 5 === 0; put(Math.round(w / 2 + i), j, shade(vein ? pal[2] : i < 0 ? pal[1] : shade(pal[1], .86), .94 + s() * .12)); } } });
  const paint = (ctx, x, y, w, h) => leafy(ctx, x, y, w, h);
  for (const [y, a, L] of [[.245, .4, .14], [.24, 3.5, .13], [.17, 1.9, .1], [.15, 5, .1], [.25, 2.1, .06]]) { const from = v(0, y, 0), lit = (q) => q.clone().setY(.14).normalize().add(v(0, .8, 0)).normalize(); spray(p, leaves, 'leaf', paint, from, polar(a, 1), L, L * .52, .22, lit, .34, { size: [.24, .46], fold: -.16 }); }
});
/** The holiday tree: dark spruce boughs over the older drawing's pot, star and presents, with baubles and tinsel. */
const holiday = (p, old) => {
  old(p); const own = p.blocks.filter((b) => /pot|soil|star|present|bow/.test(b.name)); p.blocks = [];
  const tips = []; conifer(p, { h: 1.42, w: .86, d: .036, bare: .06, whorls: 9, per: 6, droop: .3, lift: 0, wide: .7, side: false, fold: .5, fan: .5, needle: 2.2, reach: (t) => 1 - t * .78, flare: false, pal: [0x1d4a30, 0x35704a, 0x70a068], bark: B(0x5a4030, 'ridged', { moss: 0 }), extra: (q, wood, leaves, t) => tips.push(...t) });
  settle(p, [1.42, .86]); for (const b of p.blocks) for (const f of b.faces) for (const q of new Set(f.p)) if (!q.up) { q.y += .2; q.up = true; }
  const deco = [], bright = [], hues = [0xc0302a, 0xe0b030, 0x3f74b0, 0xd4dade]; tips.filter((t, i) => t.t < .92 && t.at.y > .1 && i % 2 === 0).forEach((t, i) => globe(p, deco, `bauble${i % 4}`, v(t.at.x * .97, t.at.y + .165, t.at.z * .97), .03, hues[i % 4], { sides: 5 }));
  const line = span(46).map((t) => { const a = t * TAU * 4.5, y = .34 + t * 1.12, q = .4 * (1 - t * .8) + .02; return [Math.cos(a) * q, y - (Math.round(t * 46) % 2) * .02, Math.sin(a) * q, .008]; }); limb(p, deco, line, B(0xe0b848, 'smooth', { moss: 0 }), { sides: 3, key: 'tinsel' });
  for (let i = 0; i < 16; i++) { const [x, y, z] = line[2 + i * 2 + (i % 2)]; globe(p, bright, 'light', v(x * 1.06, y - .02, z * 1.06), .013, [0xffe08a, 0xff8a6a, 0x9ad0ff][i % 3], { sides: 3 }); }
  block(p, 'deco', deco, WOOD_PPM, {}); block(p, 'lights', bright, WOOD_PPM, { glow: true }); p.blocks.push(...own);
};

export const GROWN = {
  ...TREES,
  t_tree_dead: sized(dead, 3.0, 2.0), t_tree_hickory_dead: sized(hickoryDead, 3.7, 1.5), t_tree_very_dead: veryDead, t_tree_deadpine: deadPine, t_tree_deadpine_warped: sierpinski, t_tree_dead_warped: spiral,
  t_tree_fungal: fungalTree, t_tree_fungal_young: fungalYoung, t_marloss_tree: marloss,
  t_alien_meadow_tree_1: sized(twined(false), 3.5, 3.6), t_alien_meadow_tree_trap: sized(twined(true), 3.0, 4.0), t_alien_meadow_tree_2: rooted, t_alien_meadow_tree_3: globes(false), t_alien_meadow_tree_3_harvested: globes(true), t_alien_meadow_tree_trap_roots_obvious: roots,
  t_highland_dream_tree: golden, t_highland_holy_tree: holy, t_vitrified_tree: glassTree, t_tree_apple_vitrified: glassApple,
  t_treetop: topLeaf, t_treetop_evergreen: topEvergreen, t_treetop_dead: topDead, t_treetop_giant_fern: giantFern, t_stump: stump, t_trunk: trunk, t_beehive_natural: hive,
  f_mutant_tree_adult: mutant(2.45), f_mutant_tree_sapling: mutant(1.42, .72), f_mutant_tree_sprout: sprout, f_decorative_tree: holiday,
};
