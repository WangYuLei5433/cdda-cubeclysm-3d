// Cutlery, redrawn so that a small icon still tells fork, spoon and knife and steel, plastic and wood apart:
// broad heads, waisted necks, wide handle ends, hollows and slots drawn dark. Head toward −X, handle toward +X.
import { add } from './lowpoly.js';
import { BLACK, V, me, pl, recipes, shade, wd } from './redo-kit.js';

/**
 * A curved flat piece along X from rows [x, y of the underside at the rim, half width, thickness, sag]:
 * the middle hangs `sag` below the rim. `inner` is the paint of its top when that is not `m`. o.z shifts it.
 */
const strip = (k, rows, m, o = {}) => {
  const N = o.n ?? (rows.some((r) => r[4]) ? 6 : 1), faces = [], top = [], z0 = o.z ?? 0;
  const at = ([x, y, w, t, sag = 0], j, up) => { const u = N === 1 ? j * 2 - 1 : -Math.cos(j / N * Math.PI); return V(x, y - sag * (1 - u * u) + (up ? t : 0), (Array.isArray(z0) ? z0[0] + (x - rows[0][0]) * z0[1] : z0) + u * w); };
  const quad = (out, side, a, b, c, d) => {
    const size = (p, q) => p.distanceTo(q);
    if (size(a, b) + size(c, d) < 1e-4 || size(b, c) + size(d, a) < 1e-4) return;
    out.push({ side, p: [a, b, c, d], wm: Math.max(size(a, b), size(c, d)), hm: Math.max(size(b, c), size(d, a)) });
  };
  rows.slice(1).forEach((b, i) => {
    const a = rows[i];
    for (let j = 0; j < N; j++) {
      quad(top, 'top', at(b, j, 1), at(a, j, 1), at(a, j + 1, 1), at(b, j + 1, 1));
      quad(faces, 'bottom', at(a, j), at(b, j), at(b, j + 1), at(a, j + 1));
    }
    quad(faces, 'front', at(b, 0), at(a, 0), at(a, 0, 1), at(b, 0, 1));
    quad(faces, 'back', at(a, N), at(b, N), at(b, N, 1), at(a, N, 1));
  });
  for (let j = 0; j < N; j++) {
    const a = rows[0], b = rows.at(-1);
    quad(faces, 'left', at(a, j), at(a, j + 1), at(a, j + 1, 1), at(a, j, 1));
    quad(faces, 'right', at(b, j + 1), at(b, j), at(b, j, 1), at(b, j + 1, 1));
  }
  const inner = o.inner ?? m;
  add(k.p, k._(o.name ?? 'strip'), faces, m[0], k.o(m));
  add(k.p, k._(o.name ?? 'strip'), top, inner[0], k.o(inner));
};
/** A convex outline [[x, z]…] between two heights. */
const slab = (k, pts, y0, y1, m, o) => k.hull(pts.flatMap(([x, z]) => [[x, y0, z], [x, y1, z]]), m, o);
/** A bowl from x0 to x1, half width w, `deep` below its rim: an egg, widest toward the tip, with a bright lip. */
const bowl = (k, x0, x1, w, deep, y, t, m, inner) => {
  const sag = (u) => deep * Math.sin(Math.PI * u) ** .7, wide = [.3, .7, .92, 1, .97, .86, .66, .4], at = [0, .07, .2, .36, .52, .7, .86, 1];
  strip(k, at.map((u, i) => [x0 + (x1 - x0) * u, y, w * wide[i], t, sag(u)]), m, { name: 'head' });
  strip(k, at.slice(1, -1).map((u, i) => [x0 + (x1 - x0) * (.5 + (u - .5) * .92), y + t * .55 + .35, w * wide[i + 1] * .8, t * .5, sag(u) * .97]), inner, { name: 'head' });
};
/** Prongs from x0 (root) to x1 (tip), at offsets zs, each `w` half wide. */
const prongs = (k, x0, x1, zs, w, y0, y1, t, m, fan = 0) => { for (const z of zs) strip(k, [[x1, y1 + t * .4, w * .35, t * .5], [x1 + (x0 - x1) * .18, y1 * .8 + y0 * .2, w * .85, t * .9], [x1 + (x0 - x1) * .6, y0 + (y1 - y0) * .12, w, t], [x0, y0, w, t]], m, { name: 'tip', z: [z * (1 + fan), -z * fan / (x0 - x1)] }); };

const PAN = 0x8d969d, DISH = 0x6c757d;
/** Table steel: a waisted handle with a broad rounded end and an engraved panel. */
const handle = (k, x0, x1, m, { neck = 5, end = 11.5, y = 3, t = 3.4, panel = me(PAN), lift = 6 } = {}) => {
  const L = x1 - x0, q = (u) => x0 + L * u;
  strip(k, [[q(0), y, neck + 1, t], [q(.14), y + lift, neck, t + .6], [q(.45), y + lift * .8, neck + (end - neck) * .42, t], [q(.8), y * .4, end * .95, t], [q(.9), 0, end, t], [q(.97), 0, end * .8, t], [q(1), 0, end * .42, t]], m, { name: 'grip' });
  if (panel) strip(k, [[q(.5), y + lift * .68 + t, neck * .62, .5], [q(.8), y * .4 + t, end * .58, .5], [q(.9), t, end * .6, .5], [q(.945), t, end * .34, .5]], panel, { name: 'grip' });
};
/** Moulded plastic: a flat handle with raised rims either side of a trough. */
const moulded = (k, x0, x1, c, { neck = 6.5, end = 9.5, t = 2.4, y = 2 } = {}) => {
  const m = pl(c), L = x1 - x0, q = (u) => x0 + L * u, rows = [[q(0), y, neck], [q(.18), y + 2, neck], [q(.9), 0, end], [q(1), 0, end * .72]];
  strip(k, rows.map(([x, h, w]) => [x, h, w, t]), m, { name: 'grip', inner: pl(shade(c, .72)) });
  for (const s of [-1, 1]) strip(k, rows.slice(0, 3).map(([x, h, w]) => [x, h + t * .5, 1.5, t + 1.2]), m, { name: 'grip', z: [s * (neck - 1.2), s * (end - neck) / (L * .9)] });
  strip(k, [[q(.86), .4, end * .98, t + 1.4], [q(.94), 0, end * .9, t + 1.4], [q(1), 0, end * .72, t + 1.2]], m, { name: 'grip' });
};

export const CUTLERY = recipes({
  fork: [210, (k) => {
    const m = me(0xd2d8dc);
    strip(k, [[-62, 1, 15.5, 3], [-48, 0, 16, 3.2], [-34, 0, 13, 3.4], [-22, 1.6, 7, 3.6], [-12, 4, 5.4, 3.8]], m, { name: 'head' });
    prongs(k, -60, -105, [-13, -4.4, 4.4, 13], 2.7, 1, 9, 3, m);
    handle(k, -14, 105, m, { y: 3.4 });
  }],
  spoon: [190, (k) => {
    const m = me(0xd2d8dc);
    bowl(k, -95, -31, 21, 9, 9.4, 2.4, m, me(DISH));
    strip(k, [[-34, 8.8, 8, 3], [-26, 9, 5.4, 3.6], [-16, 9.4, 5, 3.8]], m, { name: 'head' });
    handle(k, -18, 95, m, { y: 9, lift: 1.4 });
  }],
  knife_butter: [210, (k) => {
    const m = me(0xd2d8dc);
    slab(k, [[-105, -3], [-101, -9.5], [-93, -13], [-30, -11], [2, -6], [2, 6], [-30, 7], [-90, 7], [-101, 4]], 2.4, 4.8, m, { name: 'blade' });
    slab(k, [[-103.5, -5], [-100, -10.3], [-92, -13.3], [-34, -11.4], [-36, -7.4], [-92, -8.6]], 2.2, 5.1, me(0xf4f7f8), { name: 'blade' });
    k.hull([[0, 1, -7], [0, 1, 7], [10, 0, -8], [10, 0, 8], [0, 7, -5], [0, 7, 5], [10, 9, -6], [10, 9, 6]], me(PAN), { name: 'grip' });
    k.hull([[9, 0, -7], [9, 0, 7], [90, 0, -11], [90, 0, 11], [105, 1.5, -7], [105, 1.5, 7], [9, 7.6, -5], [9, 7.6, 5], [90, 8.6, -8.4], [90, 8.6, 8.4], [104, 6.4, -5], [104, 6.4, 5]], m, { name: 'grip' });
    strip(k, [[26, 8.15, 3, .5], [84, 8.55, 5.8, .5], [90, 8.65, 3.6, .5]], me(PAN), { name: 'grip' });
  }],
  spork: [190, (k) => {
    const m = me(0xc4ccd2);
    bowl(k, -72, -20, 22, 9, 9.4, 2.4, m, me(DISH));
    prongs(k, -64, -95, [-13, 0, 13], 4.2, 7.4, 11, 3, m);
    strip(k, [[-24, 8.8, 8, 3], [-14, 9, 5.4, 3.6], [-6, 9.4, 5, 3.8]], m, { name: 'head' });
    handle(k, -8, 95, m, { y: 9, lift: 1.4 });
  }],
  foon: [190, (k) => {
    const m = me(0xd2d8dc), dark = me(DISH);
    bowl(k, -58, -22, 19, 7, 7.6, 2.4, m, dark);
    prongs(k, -46, -95, [-14.5, -4.9, 4.9, 14.5], 3, 5.6, 11, 3, m);
    strip(k, [[-26, 7, 8, 3], [-14, 7.4, 5.4, 3.6], [-6, 7.8, 5, 3.8]], m, { name: 'head' });
    handle(k, -8, 95, m, { y: 7.4, lift: 1.4, panel: dark });
  }],
  plastic_fork: [150, (k) => {
    const c = 0xf1f3f2, m = pl(c);
    strip(k, [[-42, .6, 13.5, 2.4], [-32, 0, 14, 2.4], [-20, .4, 11, 2.4], [-10, 1.8, 7, 2.4]], m, { name: 'head' });
    for (const z of [-4.6, 4.6]) strip(k, [[-40, 2.7, 1, .5], [-18, 2.7, .7, .5]], pl(shade(c, .66)), { name: 'head', z });
    prongs(k, -40, -75, [-10.8, -3.6, 3.6, 10.8], 2.5, .6, 7, 2.4, m);
    moulded(k, -12, 75, c);
  }],
  plastic_spoon: [150, (k) => {
    const c = 0xf1f3f2, m = pl(c);
    bowl(k, -75, -22, 17.5, 7.5, 7.8, 2, m, pl(shade(c, .74)));
    strip(k, [[-26, 7.2, 8, 2.6], [-14, 6.4, 6.6, 2.6], [-8, 5, 6.5, 2.4]], m, { name: 'head' });
    moulded(k, -10, 75, c, { y: 4.4 });
  }],
  plastic_knife: [150, (k) => {
    const c = 0xf1f3f2, m = pl(c);
    slab(k, [[-75, -1], [-70, -6], [-6, -6], [-6, 6.4], [-60, 6.4], [-71, 4]], 1.4, 3.6, m, { name: 'blade' });
    for (let i = 0; i < 9; i++) slab(k, [[-69 + i * 6, -5.4], [-66.6 + i * 6, -9], [-63 + i * 6, -5.4]], 1.4, 3.4, m, { name: 'blade' });
    strip(k, [[-60, 3.45, 1, .6], [-14, 3.45, 1.2, .6]], pl(shade(c, .66)), { name: 'blade', z: 2.4 });
    moulded(k, -9, 75, c);
  }],
  plastic_spoon_kids: [125, (k) => {
    const y = pl(0xffcf38), b = 0x35a8ea;
    bowl(k, -62, -14, 18.5, 8, 9, 2.8, y, pl(0xc88f10));
    strip(k, [[-18, 8, 9, 3.2], [-8, 7, 7, 4], [2, 5, 7, 4]], y, { name: 'head' });
    k.hull([[-3, 2, -7.5], [-3, 2, 7.5], [-3, 11, -6], [-3, 11, 6], [40, 0, -11], [40, 0, 11], [40, 12, -9], [40, 12, 9], [58, 0, -8], [58, 0, 8], [58, 10.5, -7], [58, 10.5, 7], [63, 2, -4], [63, 2, 4], [63, 8, -3.5], [63, 8, 3.5]], pl(b), { name: 'grip' });
    for (const x of [6, 14, 22]) k.box(x, 3, 0, 3, 9.2 + x * .03, 17 + x * .12, pl(shade(b, .68)), { b: 0, name: 'grip' });
    k.cyl(43, 11.4, 0, 6, 1.6, pl(0xffffff), { n: 12, name: 'grip' });
    for (const z of [-2.1, 2.1]) k.cyl(41.6, 12.9, z, .9, .5, BLACK, { n: 6, name: 'grip' });
    k.box(45.6, 12.9, 0, 1.1, .5, 4, BLACK, { b: 0, name: 'grip' });
  }],
  chopsticks: [230, (k) => {
    const w = wd(0xc98f4e), red = pl(0xa8322a);
    for (const [s, a] of [[-1, .055], [1, -.04]]) k.at([0, 0, s * 9], [0, a, 0], () => {
      k.hull([[-114, 0, -1.6], [-114, 0, 1.6], [-114, 3.4, -1.6], [-114, 3.4, 1.6], [28, 0, -4.4], [28, 0, 4.4], [28, 8.4, -4.4], [28, 8.4, 4.4]], w, { name: 'tip' });
      k.box(33, -.2, 0, 10, 9.2, 9.6, red, { b: 0, name: 'grip' });
      k.box(46, 0, 0, 16, 8.6, 9, w, { b: 0, name: 'grip' });
      k.box(56, -.2, 0, 4, 9.2, 9.6, pl(0xe0b040), { b: 0, name: 'grip' });
      k.box(86, 0, 0, 56, 9, 9.4, red, { b: .8, name: 'grip' });
    });
  }],
  carving_fork: [290, (k) => {
    const m = me(0xd0d6da), w = wd(0x7a4a28);
    for (const s of [-1, 1]) k.path([[-145, 15, s * 11], [-128, 9, s * 12.4], [-96, 6, s * 13], [-62, 6, s * 13], [-48, 7, s * 9], [-38, 8, 0]], 3.3, m, { n: 6, name: 'tip' });
    k.rod([-42, 8, 0], [14, 10, 0], 4.6, m, { n: 8, r1: 5.4, name: 'head' });
    k.hull([[10, 1, -9], [10, 1, 9], [10, 19, -9], [10, 19, 9], [22, 0, -11], [22, 0, 11], [22, 20, -11], [22, 20, 11]], me(PAN), { name: 'grip' });
    k.hull([[22, 1, -9.5], [22, 1, 9.5], [22, 19, -9.5], [22, 19, 9.5], [60, 0, -12.5], [60, 0, 12.5], [60, 21, -12.5], [60, 21, 12.5], [104, 2, -9.5], [104, 2, 9.5], [104, 18, -9.5], [104, 18, 9.5], [136, 0, -12.5], [136, 0, 12.5], [136, 20, -12.5], [136, 20, 12.5], [145, 4, -8], [145, 4, 8], [145, 16, -8], [145, 16, 8]], w, { name: 'grip' });
    for (const x of [40, 78, 118]) k.cyl(x, x === 78 ? 19 : 19.6, 0, 3, 1.8, me(0xd8b860), { n: 8, name: 'grip' });
  }],
}, 'redo-goods-cutlery.js');
