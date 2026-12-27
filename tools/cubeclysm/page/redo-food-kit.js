// Shared helpers of the food lane: wrapped labels, small label pictures, eggs, heaps, dishes. Units: cm.
import { add } from './lowpoly.js';
import { css, fill, flat, pl, gl, gr, me, pat, rng, shade, speckle, layers, V, WHITE, STEEL, ALU } from './redo-kit.js';
export * from './redo-kit.js';

const TAU = Math.PI * 2;
/** Matte food colour with mottling. */
export const fd = (hex, d = .35, a = 1.1, b = .88) => [speckle(`food${hex}`, hex, [shade(hex, a), shade(hex, b)], d), {}];
/** Base colour with spots of other colours. */
export const sp = (hex, tones, d = .12) => [speckle(`spot${hex}${tones[0]}`, hex, [tones].flat(), d), {}];

const el = (c, x, y, rx, ry, hex, rot = 0) => { c.fillStyle = css(hex); c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); };
const poly = (c, pts, hex) => { c.fillStyle = css(hex); c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.fill(); };
const line = (c, pts, w, hex) => { c.strokeStyle = css(hex); c.lineWidth = w; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); };
/** Little pictures for labels: (ctx, centre x, centre y, half size, colour). */
export const ICON = {
  fruit: (c, x, y, s, h) => { el(c, x, y + s * .1, s * .8, s * .75, h); line(c, [[x, y - s * .5], [x + s * .15, y - s]], Math.max(1, s * .14), 0x5a4028); el(c, x + s * .45, y - s * .75, s * .35, s * .16, 0x4a8a3a, -.4); },
  citrus: (c, x, y, s, h) => { el(c, x, y, s * .9, s * .9, h); el(c, x, y, s * .72, s * .72, 0xfaf0c8); for (let i = 0; i < 6; i++) { const a = i * TAU / 6; el(c, x + Math.cos(a) * s * .4, y + Math.sin(a) * s * .4, s * .24, s * .16, h, a); } },
  grapes: (c, x, y, s, h) => { [[-.5, -.3], [0, -.35], [.5, -.3], [-.25, .1], [.25, .1], [0, .55]].forEach(([a, b]) => el(c, x + a * s, y + b * s, s * .3, s * .3, h)); el(c, x + s * .3, y - s * .8, s * .4, s * .2, 0x4a8a3a); },
  berry: (c, x, y, s, h) => { el(c, x - s * .4, y + s * .2, s * .45, s * .45, h); el(c, x + s * .4, y + s * .2, s * .45, s * .45, h); el(c, x, y - s * .55, s * .5, s * .2, 0x4a8a3a); },
  leaf: (c, x, y, s, h) => { el(c, x, y, s * .9, s * .42, h, -.6); line(c, [[x - s * .75, y + s * .52], [x + s * .7, y - s * .48]], 1, shade(h, .65)); },
  hop: (c, x, y, s, h) => { for (let j = 0; j < 4; j++) for (const i of [-1, 1]) el(c, x + i * s * (.34 - j * .06), y - s * .55 + j * s * .38, s * .36, s * .26, shade(h, 1.1 - j * .1), i * .5); },
  wheat: (c, x, y, s, h) => { line(c, [[x, y + s], [x, y - s * .6]], Math.max(1, s * .1), shade(h, .7)); for (let j = 0; j < 4; j++) for (const i of [-1, 1]) el(c, x + i * s * .26, y - s * .7 + j * s * .32, s * .28, s * .13, h, i * -.8); },
  drop: (c, x, y, s, h) => { el(c, x, y + s * .3, s * .6, s * .6, h); poly(c, [[x - s * .54, y + s * .05], [x, y - s], [x + s * .54, y + s * .05]], h); },
  bubbles: (c, x, y, s, h) => [[-.5, .4, .35], [.2, .1, .45], [-.2, -.6, .25], [.6, -.6, .2], [.6, .7, .2]].forEach(([a, b, r]) => el(c, x + a * s, y + b * s, r * s, r * s, h)),
  bolt: (c, x, y, s, h) => poly(c, [[x + s * .3, y - s], [x - s * .55, y + s * .15], [x, y + s * .15], [x - s * .3, y + s], [x + s * .6, y - s * .2], [x + s * .05, y - s * .2]], h),
  fish: (c, x, y, s, h) => { el(c, x - s * .15, y, s * .75, s * .4, h); poly(c, [[x + s * .4, y], [x + s, y - s * .45], [x + s, y + s * .45]], h); el(c, x - s * .6, y - s * .08, s * .09, s * .09, 0x202020); },
  bean: (c, x, y, s, h) => [[-.35, -.3], [.35, 0], [-.3, .45]].forEach(([a, b]) => el(c, x + a * s, y + b * s, s * .45, s * .25, h, .4)),
  corn: (c, x, y, s, h) => { el(c, x, y - s * .1, s * .4, s * .9, h); el(c, x - s * .35, y + s * .45, s * .2, s * .6, 0x4a8a3a, .3); el(c, x + s * .35, y + s * .45, s * .2, s * .6, 0x4a8a3a, -.3); },
  cow: (c, x, y, s, h) => { el(c, x, y, s * .6, s * .7, h); el(c, x, y + s * .45, s * .5, s * .32, 0xe8a8a0); el(c, x - s * .75, y - s * .4, s * .3, s * .15, h, .4); el(c, x + s * .75, y - s * .4, s * .3, s * .15, h, -.4); el(c, x - s * .25, y - s * .1, s * .1, s * .1, 0x202020); el(c, x + s * .25, y - s * .1, s * .1, s * .1, 0x202020); },
  bee: (c, x, y, s, h) => { el(c, x - s * .1, y - s * .5, s * .3, s * .45, 0xf0f0f0, .5); el(c, x + s * .3, y - s * .5, s * .3, s * .45, 0xf0f0f0, -.3); el(c, x, y + s * .15, s * .8, s * .45, h); for (const i of [-.3, .1, .5]) fill(c, x + i * s, y - s * .2, s * .16, s * .7, 0x202020); },
  hill: (c, x, y, s, h) => { poly(c, [[x - s, y + s * .7], [x - s * .2, y - s * .7], [x + s * .6, y + s * .7]], h); poly(c, [[x, y + s * .7], [x + s * .5, y - s * .1], [x + s, y + s * .7]], shade(h, .75)); poly(c, [[x - s * .42, y - s * .3], [x - s * .2, y - s * .7], [x + s * .02, y - s * .3]], 0xf4f4f0); },
  crown: (c, x, y, s, h) => poly(c, [[x - s * .8, y + s * .5], [x - s * .9, y - s * .5], [x - s * .4, y], [x, y - s * .8], [x + s * .4, y], [x + s * .9, y - s * .5], [x + s * .8, y + s * .5]], h),
  star: (c, x, y, s, h) => poly(c, Array.from({ length: 10 }, (_, i) => { const a = i * TAU / 10 - TAU / 4, r = i % 2 ? .42 : 1; return [x + Math.cos(a) * r * s, y + Math.sin(a) * r * s]; }), h),
  cross: (c, x, y, s, h) => { fill(c, x - s * .28, y - s * .85, s * .56, s * 1.7, h); fill(c, x - s * .85, y - s * .28, s * 1.7, s * .56, h); },
  moon: (c, x, y, s, h) => { el(c, x, y, s * .9, s * .9, h); el(c, x + s * .4, y - s * .2, s * .75, s * .75, 0x283058); },
  sun: (c, x, y, s, h) => { for (let i = 0; i < 8; i++) { const a = i * TAU / 8; line(c, [[x, y], [x + Math.cos(a) * s, y + Math.sin(a) * s]], Math.max(1, s * .15), h); } el(c, x, y, s * .6, s * .6, h); },
  chili: (c, x, y, s, h) => { poly(c, [[x - s * .5, y - s * .55], [x + s * .1, y - s * .6], [x + s * .35, y + s * .1], [x + s * .9, y + s * .75], [x, y + s * .5]], h); fill(c, x - s * .4, y - s * .95, s * .35, s * .4, 0x4a8a3a); },
  nut: (c, x, y, s, h) => { el(c, x - s * .4, y, s * .5, s * .42, h); el(c, x + s * .4, y, s * .5, s * .42, h); el(c, x, y, s * .3, s * .28, h); },
  cabbage: (c, x, y, s, h) => { el(c, x, y, s * .9, s * .85, h); for (const i of [-.5, 0, .5]) line(c, [[x, y + s * .8], [x + i * s, y - s * .6]], 1, shade(h, 1.4)); },
  carrot: (c, x, y, s, h) => { poly(c, [[x - s * .4, y - s * .4], [x + s * .4, y - s * .4], [x, y + s]], h); for (const i of [-.3, 0, .3]) line(c, [[x, y - s * .4], [x + i * s, y - s]], Math.max(1, s * .15), 0x4a8a3a); },
  lobster: (c, x, y, s, h) => { el(c, x, y + s * .15, s * .28, s * .7, h); el(c, x - s * .55, y - s * .55, s * .28, s * .35, h, .4); el(c, x + s * .55, y - s * .55, s * .28, s * .35, h, -.4); line(c, [[x - s * .5, y - s * .3], [x, y + s * .1], [x + s * .5, y - s * .3]], Math.max(1, s * .15), h); },
  clam: (c, x, y, s, h) => { poly(c, [[x, y + s * .7], [x - s * .95, y - s * .1], [x - s * .55, y - s * .65], [x, y - s * .8], [x + s * .55, y - s * .65], [x + s * .95, y - s * .1]], h); for (const i of [-.5, 0, .5]) line(c, [[x, y + s * .6], [x + i * s, y - s * .55]], 1, shade(h, .65)); },
  hen: (c, x, y, s, h) => { el(c, x, y + s * .2, s * .7, s * .5, h); el(c, x - s * .55, y - s * .4, s * .3, s * .35, h); poly(c, [[x + s * .4, y], [x + s, y - s * .6], [x + s * .7, y + s * .4]], h); el(c, x - s * .5, y - s * .8, s * .2, s * .15, 0xc03028); poly(c, [[x - s * .8, y - s * .45], [x - s * 1.05, y - s * .3], [x - s * .8, y - s * .25]], 0xe0a030); },
  pig: (c, x, y, s, h) => { el(c, x, y, s * .85, s * .75, h); el(c, x, y + s * .2, s * .35, s * .25, shade(h, .8)); el(c, x - s * .35, y - s * .15, s * .1, s * .1, 0x202020); el(c, x + s * .35, y - s * .15, s * .1, s * .1, 0x202020); poly(c, [[x - s * .8, y - s * .3], [x - s * .75, y - s], [x - s * .3, y - s * .6]], h); poly(c, [[x + s * .8, y - s * .3], [x + s * .75, y - s], [x + s * .3, y - s * .6]], h); },
  steak: (c, x, y, s, h) => { el(c, x, y, s * .95, s * .65, 0xf0dcc0, -.3); el(c, x, y, s * .78, s * .5, h, -.3); el(c, x - s * .35, y + s * .1, s * .16, s * .14, 0xf0dcc0); },
  bowl: (c, x, y, s, h) => { el(c, x, y, s * .9, s * .3, h); poly(c, [[x - s * .9, y], [x + s * .9, y], [x + s * .45, y + s * .7], [x - s * .45, y + s * .7]], 0xe8e4d8); },
  pasta: (c, x, y, s, h) => { for (let j = 0; j < 4; j++) line(c, Array.from({ length: 7 }, (_, i) => [x - s * .9 + i * s * .3, y - s * .6 + j * s * .4 + (i % 2 ? s * .16 : 0)]), Math.max(1, s * .16), h); },
  mushroom: (c, x, y, s, h) => { fill(c, x - s * .22, y, s * .44, s * .8, 0xeee2c8); el(c, x, y - s * .1, s * .85, s * .5, h); fill(c, x - s * .85, y + s * .1, s * 1.7, s * .3, 0xeee2c8); },
  slice: (c, x, y, s, h) => { poly(c, [[x - s * .8, y - s * .6], [x + s * .8, y - s * .6], [x, y + s]], h); fill(c, x - s * .85, y - s * .85, s * 1.7, s * .3, 0xb87838); el(c, x - s * .25, y - s * .2, s * .18, s * .18, 0xb03a2a); el(c, x + s * .25, y - s * .1, s * .18, s * .18, 0xb03a2a); },
  cake: (c, x, y, s, h) => { fill(c, x - s * .8, y - s * .5, s * 1.6, s * 1.1, h); fill(c, x - s * .8, y - s * .6, s * 1.6, s * .3, 0xf4e8dc); fill(c, x - s * .8, y + s * .1, s * 1.6, s * .14, 0xf4e8dc); },
  sausage: (c, x, y, s, h) => { for (const i of [-.35, .35]) { el(c, x, y + i * s, s * .9, s * .24, h); } },
  potato: (c, x, y, s, h) => { for (let i = 0; i < 5; i++) fill(c, x - s * .8 + i * s * .34, y - s * (.5 + (i % 2) * .3), s * .22, s * 1.4, h); },
  jar: (c, x, y, s, h) => { fill(c, x - s * .6, y - s * .5, s * 1.2, s * 1.3, h); fill(c, x - s * .5, y - s * .8, s, s * .25, 0x8a9096); },
  tree: (c, x, y, s, h) => { fill(c, x - s * .1, y + s * .3, s * .2, s * .7, 0x5a4028); poly(c, [[x, y - s], [x + s * .7, y + s * .4], [x - s * .7, y + s * .4]], h); },
};
/** Label paint: ground, optional bands, picture above or beside the word. */
export const label = ({ bg = 0xefe6cc, word = '', ink = 0x2a2a2a, icon, ic = 0xc04030, band, wide = false, y0 = .1, rim }) => (c, x, y, w, h) => {
  fill(c, x, y, w, h, bg);
  if (rim != null) { fill(c, x, y, w, Math.max(1, h * .05), rim); fill(c, x, y + h - Math.max(1, h * .05), w, Math.max(1, h * .05), rim); }
  if (band != null) fill(c, x, y + h * .8, w, h * .2, band);
  const words = word.split('\n'), tall = icon && !wide;
  const boxH = h * (tall ? .4 : .55), f = Math.max(5, Math.floor(Math.min(boxH / words.length, (w * (wide && icon ? .6 : .9)) / Math.max(...words.map((q) => q.length)) * 1.65)));
  c.font = `bold ${f}px monospace`; c.fillStyle = css(ink); c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  const cx = x + w * (wide && icon ? .66 : .5);
  words.forEach((q, i) => c.fillText(q, cx, y + h * y0 + f * (i + .85), w * (wide && icon ? .62 : .94)));
  c.textAlign = 'left';
  if (icon) wide ? ICON[icon](c, x + w * .18, y + h * .45, Math.min(w * .15, h * .32), ic) : ICON[icon](c, x + w / 2, y + h * (y0 + .02) + f * words.length + (h * (band != null ? .8 : .97) - h * y0 - f * words.length) / 2, Math.min(w * .3, (h * (band != null ? .74 : .9) - h * y0 - f * words.length) / 2), ic);
};
/** A label wrapped round a turned body of n sides, centred on the front; m facets wide, radius r → r1. */
export const wrap = (k, r, y0, y1, o, { n = 12, m = 5, r1 = r, scale = [1, 1], res = 1.6 } = {}) => {
  const draw = typeof o === 'function' ? o : label(o), start = n / 4 * 3 + m / 2; // facet edges at multiples of 360°/n
  for (let i = 0; i < m; i++) {
    const a = TAU * (Math.floor(start) - i) / n, b = TAU * (Math.floor(start) - i - 1) / n;
    const q = (R, y, t) => V(R * 1.012 * Math.cos(t) * scale[0], y, R * 1.012 * Math.sin(t) * scale[1]), p = [q(r, y0, a), q(r, y0, b), q(r1, y1, b), q(r1, y1, a)];
    add(k.p, k._('label'), [{ side: 'front', p, wm: p[0].distanceTo(p[1]), hm: y1 - y0 }], (c, x, y, w, h) => { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); draw(c, x - i * w, y, w * m, h); c.restore(); }, {});
    k.res(res);
  }
  return k;
};

/** An egg lying a little tilted, thick end to the right; c: [thin end, middle, thick end] paints. */
export const egg = (k, L, W, c, { at = [0, 0, 0], tilt = 1.2, turn = .5, n = 12 } = {}) => {
  const P = [[0, 0], [.42, .035], [.74, .14], [.95, .3], [1, .44], [.94, .6], [.77, .76], [.52, .89], [.26, .97], [0, 1]].map(([r, y]) => [r * W / 2, y * L]);
  const lift = Math.max(W / 2, L / 2 * Math.cos(tilt) + W / 2 * Math.sin(tilt) * .93);
  return k.at([at[0], at[1] + lift, at[2]], [0, turn, 0], () => k.at([0, 0, 0], [0, 0, tilt], () => k.at([0, -L / 2, 0], [0, 0, 0], () => {
    k.lathe(P.slice(0, 4), c[2], { n, name: 'egg' }); k.lathe(P.slice(3, 7), c[1], { n, name: 'egg' }); k.lathe(P.slice(6), c[0], { n, name: 'egg' });
  })));
};

/** Seeds, nuts, grains lying in a loose heap: fn(k, r) draws one bit about 1 unit long at the origin on y = 0. */
export const scatter = (k, count, R, fn, { size = 1, layers: L = 2, flatK = .85 } = {}) => {
  // rings: outer ones on the ground, inner ones resting higher
  let left = count;
  for (let l = 0; l < L && left > 0; l++) {
    const rr = R * (1 - l / L) * (l ? .8 : 1), here = l === L - 1 ? left : Math.round(count * (l ? .3 : 1 - .3 * (L - 1))); left -= here;
    for (let i = 0; i < here; i++) {
      const t = i * 2.39996 + k.r() * .3 + l, d = rr * Math.sqrt((i + .5) / here), y = l * size * .42;
      k.at([Math.cos(t) * d, y, Math.sin(t) * d * flatK], [(k.r() - .5) * .3, k.r() * TAU, (k.r() - .5) * .3], () => fn(k, i));
    }
  }
  return k;
};
/** A plate or shallow bowl; returns the height of its floor. */
export const plate = (k, r = 10, m = WHITE, deep = .16) => { const h = r * deep; k.lathe([[0, 0], [r * .55, 0], [r * .62, h * .35], [r, h], [r * .97, h * 1.12], [r * .6, h * .55], [0, h * .5]], m, { n: 16, name: 'plate' }); return h * .5; };
export const bowl = (k, r = 7, h = 5, m = WHITE, fillC = null, lvl = .8) => { k.lathe([[0, 0], [r * .5, 0], [r * .8, h * .4], [r, h], [r * .94, h], [r * .74, h * .42], [r * .4, h * .1], [0, h * .1]], m, { n: 16, name: 'bowl' }); const y = h * lvl; if (fillC) k.lathe([[r * (.72 + .22 * lvl) * 1, y], [0, y]], fillC, { n: 16, name: 'food' }); return y; };

/** A smooth tube through points (Catmull–Rom, `seg` steps a span) with radii along it; closed ends. sq: height / width. */
export const sweep = (k, pts, rs, m, { n = 8, seg = 3, sq = 1, name = 'tube' } = {}) => {
  const P = pts.map((q) => V(...q)), C = [], R = [], g = (i) => P[Math.max(0, Math.min(P.length - 1, i))], rr = (i) => (Array.isArray(rs) ? rs[Math.max(0, Math.min(rs.length - 1, i))] : rs);
  for (let i = 0; i < P.length - 1; i++) for (let s = 0; s < seg || (i === P.length - 2 && s === seg); s++) {
    const t = s / seg, a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2), h = (A, B, D, E) => .5 * (2 * B + (D - A) * t + (2 * A - 5 * B + 4 * D - E) * t * t + (3 * B - A - 3 * D + E) * t * t * t);
    C.push(V(h(a.x, b.x, c.x, d.x), h(a.y, b.y, c.y, d.y), h(a.z, b.z, c.z, d.z))); R.push(rr(i) + (rr(i + 1) - rr(i)) * (t * t * (3 - 2 * t)));
  }
  let u = null; const rings = C.map((q, i) => {
    const T = C[Math.min(i + 1, C.length - 1)].clone().sub(C[Math.max(i - 1, 0)]).normalize();
    if (!u) { u = Math.abs(T.y) > .9 ? V(1, 0, 0) : V(0, 1, 0); } u = u.clone().sub(T.clone().multiplyScalar(u.dot(T))).normalize(); const w = T.clone().cross(u);
    return Array.from({ length: n }, (_, j) => { const a = TAU * j / n; return q.clone().addScaledVector(u, Math.cos(a) * R[i] * sq).addScaledVector(w, Math.sin(a) * R[i]); });
  });
  const F = [], f = (p, i) => F.push({ side: `t${i}`, p, wm: Math.max(p[0].distanceTo(p[1]), .01), hm: Math.max(p[1].distanceTo(p[2]), .01) });
  for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < n; j++) { const j1 = (j + 1) % n; f([rings[i][j], rings[i][j1], rings[i + 1][j1], rings[i + 1][j]], `${i}-${j}`); }
  for (const [ring, e] of [[rings[0], 0], [rings.at(-1), 1]]) for (let j = 1; j < n - 1; j += 2) { const q = [ring[0], ring[j], ring[j + 1], ring[Math.min(j + 2, n - 1)]]; const p = j + 2 > n - 1 ? q.slice(0, 3) : q; f(e ? p : p.reverse(), `e${e}${j}`); }
  // rings turn from u towards w = T × u, so the walls face outwards as built
  add(k.p, k._(name), F, m[0], k.o(m)); return k;
};

const quad = (p, side) => ({ side, p, wm: Math.max(p[0].distanceTo(p[1]), .01), hm: Math.max(p[1].distanceTo(p[2]), .01) });
/** A two-sided sheet from a grid of points g[row][column]. */
export const sheetOf = (k, g, m, name = 'leaf') => { const F = []; for (let i = 0; i < g.length - 1; i++) for (let j = 0; j < g[i].length - 1; j++) { const p = [g[i][j], g[i][j + 1], g[i + 1][j + 1], g[i + 1][j]].map((q) => V(...q)); F.push(quad(p, `a${i}-${j}`), quad(p.map((q) => q.clone()).reverse(), `b${i}-${j}`)); } add(k.p, k._(name), F, m[0], k.o(m)); return k; };
/** A leaf along +X from the origin. w(t): half width 0…1; curl: rise at the tip; cup: rise of the edges; ruffle: wavy edge. */
export const leaf = (k, { L = 5, W = 1.6, c = 0x4a8a3a, w = (t) => Math.sin(Math.PI * Math.min(1, t * .9 + .08)) ** .8, curl = .5, cup = .25, ruffle = 0, n = 7, rib = 1.3, stem = 0, m, lift = .15, ribW = .1 } = {}) => {
  const y = (t) => lift + curl * t * t + .25 * Math.sin(t * Math.PI), g = [];
  for (let i = 0; i <= n; i++) { const t = i / n, h = W * w(t), r = ruffle * (i % 2 ? 1 : -1); g.push([[t * L, y(t) + cup * h + r, -h], [t * L, y(t) + cup * h * .3, -h * .5], [t * L, y(t), 0], [t * L, y(t) + cup * h * .3, h * .5], [t * L, y(t) + cup * h - r, h]]); }
  sheetOf(k, g, m ?? fd(c, .25)); if (rib) k.path([[-stem, lift * .6, 0], ...[0, .3, .6, .9].map((t) => [t * L, y(t) + .04, 0])], ribW, fd(shade(c, rib)), { n: 4 }); return k;
};
/** Turned body with lobes: section [[r, y]…] outside from the bottom up, `lobes` ribs of depth d. */
export const ribbedBody = (k, sec, lobes, d, m, { per = 4, name = 'body', groove } = {}) => {
  const n = lobes * per, F = [], pt = ([r, y], j) => { const a = TAU * j / n; const q = r * (1 - d * (1 - Math.abs(Math.sin(a * lobes / 2)) ** .7)); return V(Math.cos(a) * q, y, Math.sin(a) * q); };
  for (let i = 0; i < sec.length - 1; i++) for (let j = 0; j < n; j++) { const p = [pt(sec[i], j + 1), pt(sec[i], j), pt(sec[i + 1], j), pt(sec[i + 1], j + 1)]; if (sec[i][0] < .001) p.splice(0, 1); else if (sec[i + 1][0] < .001) p.pop(); F.push(quad(p, `r${i}-${j}`)); }
  add(k.p, k._(name), F, m[0], k.o(m)); return k;
};
