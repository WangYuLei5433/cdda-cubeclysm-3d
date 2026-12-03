// Parts for the gun models (guns.js): receivers, barrels, stocks, grips, magazines, sights,
// actions, launcher tubes, bows. Every part is built in the gun's own frame — bore along z with
// the muzzle toward −z, up = +y, the right side toward +x — and widens the gun's bounds, so that
// lay() can put the finished gun on the ground on its left side (right side up, as a gun set
// down on a table) with the origin at the centre of its footprint.
//
// The style is the library's: blocky low poly, the silhouette carried by real geometry (front
// and rear sights, hammer, bolt handle, lever, charging handle, cylinder, magazine) and the
// small detail (serrations, checkering, rivets, markings) painted.
import { V, bevel, cyl, flat, hull, layers, speckle, fill, shade, rng } from './item-kit.js';
import { add } from './lowpoly.js';
import { cutShape } from './item-workshop-kit.js';
import { css } from './paint.js';

// --- finishes -----------------------------------------------------------------------------------

export const C = {
  blued: 0x2a2d33, black: 0x1f2023, park: 0x3b3d3a, gray: 0x4a4d52, steel: 0x9aa0a6, stainless: 0xb9bec3,
  nickel: 0xc9ccce, brass: 0xb8923e, polymer: 0x232427, fde: 0xa98f64, od: 0x4c513f, tan: 0xc2a77a,
  walnut: 0x5e3a22, wood: 0x84552f, birch: 0xb08350, laminate: 0x6f5640, red: 0x9a2a24, orange: 0xe2661c,
  white: 0xd8dadb, sand: 0xb7a27c, rust: 0x7a4a2c, pipe: 0x8e9496, alu: 0xa9b0b6, rubber: 0x18191b,
  wire: 0x6a6e70, copper: 0xb06a3c, cord: 0xd8ccb0, glowRed: 0xff3a2a, glowBlue: 0x5ac8ff, glowGreen: 0x6cff8a,
  alien: 0x5d6b5a, bone: 0xd9ceb0, hide: 0x7b5a3c,
};

const paints = new Map();
const memo = (key, make) => { if (!paints.has(key)) paints.set(key, make()); return paints.get(key); };
/** Gun metal: a faint speckle and a light top edge. */
export const metalP = (hex) => memo(`m${hex}`, () => layers(speckle(`gm${hex}`, hex, [shade(hex, 1.15), shade(hex, .84)], .28), (ctx, x, y, w, h, side) => {
  const random = rng(`metal:${hex}:${w}:${h}:${side}`);
  for (let i = 0; i < w * h / 95; i++) {
    const px = x + Math.floor(random() * w);
    fill(ctx, px, y + Math.floor(random() * h), Math.min(x + w - px, 2 + Math.floor(random() * w * .19)), 1, shade(hex, random() > .65 ? 1.3 : .77));
  }
}));
/** Molded polymer: a fine stipple. */
export const polyP = (hex) => memo(`p${hex}`, () => speckle(`gp${hex}`, hex, [shade(hex, 1.12), shade(hex, .9)], .3));
/** Wood with grain running along the part. */
export const woodP = (hex) => memo(`w${hex}`, () => layers(speckle(`gw${hex}`, hex, [shade(hex, 1.1), shade(hex, .88)], .3), (ctx, x, y, w, h) => {
  const r = rng(`gwg${hex}${w}${h}`);
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  for (let j = 1; j < h; j += 2) {
    const wave = r() * Math.PI * 2, amplitude = 1 + r() * h * .12;
    ctx.strokeStyle = css(shade(hex, j % 4 === 1 ? .72 : 1.21));
    ctx.lineWidth = j % 6 === 1 ? 1 : .65;
    ctx.beginPath();
    for (let i = 0; i <= w; i += 2) {
      const row = y + j + Math.sin(wave + i / Math.max(w, 1) * 7) * amplitude;
      if (i === 0) ctx.moveTo(x, row);
      else ctx.lineTo(x + i, row);
    }
    ctx.stroke();
  }
  ctx.restore();
}));
/** Checkering or stippling on a grip panel. */
export const gripP = (hex) => memo(`g${hex}`, () => layers(flat(hex), (ctx, x, y, w, h) => { for (let j = 0; j < h; j += 2) for (let i = j % 4 ? 0 : 1; i < w; i += 2) fill(ctx, x + i, y + j, 1, 1, shade(hex, .7)); }));
/** Slide serrations: dark vertical lines over the metal. */
export const serrP = (hex) => memo(`s${hex}`, () => layers(metalP(hex), (ctx, x, y, w, h) => { for (let i = 1; i < w; i += 3) fill(ctx, x + i, y, 1, h, shade(hex, .55)); }));
/** A Picatinny rail: cross slots. */
export const railP = (hex) => memo(`r${hex}`, () => layers(flat(hex), (ctx, x, y, w, h) => { for (let i = 1; i < w; i += 4) fill(ctx, x + i, y, 2, h, shade(hex, .6)); }));
/** Vent holes (handguards, shrouds, jackets): a row of dark slots. */
export const ventP = (hex) => memo(`v${hex}`, () => layers(metalP(hex), (ctx, x, y, w, h) => { for (let i = 2; i < w - 2; i += 5) fill(ctx, x + i, y + Math.round(h * .3), 2, Math.max(1, Math.round(h * .4)), 0x101010); }));
export const flatP = (hex) => memo(`f${hex}`, () => flat(hex));
/** A painted marking (a stripe, a band, text-like dashes) across a part. */
export const markP = (base, hex) => memo(`k${base}${hex}`, () => layers(metalP(base), (ctx, x, y, w, h) => { fill(ctx, x + Math.round(w * .3), y + Math.round(h * .4), Math.max(2, Math.round(w * .4)), Math.max(1, Math.round(h * .2)), hex); }));
/** A glowing lens or emitter. */
export const glowP = (hex) => memo(`l${hex}`, () => flat(hex));
/** Case hardening: mottled blues, straws and browns over steel. */
export const caseP = () => memo('case', () => speckle('casehard', 0x6a6f7a, [0x3e5a8a, 0xa88a4a, 0x7a5a3a, 0x8a96a8, 0x2e3e5a], .7));

const paintOf = (f) => (typeof f === 'number' ? metalP(f) : f);

/** Continuous artwork on the side of a casing; the underlying bevel is still the silhouette. */
function sideArtwork(f, name, x, y0, y1, z0, z1, paint) {
  const faces = [
    { p: [V(x, y0, z1), V(x, y0, z0), V(x, y1, z0), V(x, y1, z1)], side: 'right', wm: z1 - z0, hm: y1 - y0 },
    { p: [V(-x, y0, z0), V(-x, y0, z1), V(-x, y1, z1), V(-x, y1, z0)], side: 'left', wm: z1 - z0, hm: y1 - y0 },
  ];
  add(f.p, name, faces, paint, { parent: f.g, ppm: 960 });
  grow(f, faces.flatMap(face => face.p));
}

function casingArt(base, title, { slide = false, accent, port = false } = {}) {
  return layers(metalP(base), (ctx, x, y, w, h, side) => {
    const rear = side === 'right' ? .04 : .79;
    if (slide) {
      for (let i = 0; i < 6; i++) {
        const left = x + w * (rear + i * .025);
        fill(ctx, left, y + h * .12, Math.max(1, w * .013), h * .76, shade(base, .47));
        fill(ctx, left + Math.max(1, w * .013), y + h * .12, 1, h * .76, shade(base, 1.42));
      }
    } else {
      fill(ctx, x + w * .04, y + h * .22, w * .92, 1, shade(base, .6));
      fill(ctx, x + w * .04, y + h * .22 + 1, w * .92, 1, shade(base, 1.36));
    }
    for (const t of [.27, .73]) {
      const px = x + w * t, py = y + h * .76;
      ctx.fillStyle = css(shade(base, .55));
      ctx.beginPath(); ctx.arc(px, py, Math.max(1, h * .095), 0, Math.PI * 2); ctx.fill();
      fill(ctx, px - h * .05, py, h * .1, 1, shade(base, 1.42));
    }
    if (port && side === 'right') {
      fill(ctx, x + w * .34, y + h * .18, w * .26, h * .34, shade(base, .43));
      fill(ctx, x + w * .34, y + h * .52, w * .26, 1, shade(base, 1.33));
    }
    if (title && h >= 12 && w >= 37) {
      ctx.save();
      ctx.font = `bold ${Math.max(6, Math.min(11, Math.floor(h * .32)))}px monospace`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = css(accent ?? shade(Math.max(base, 0x43474b), 1.43));
      ctx.fillText(title, x + w * .51, y + h * .62, w * .46);
      ctx.restore();
    }
  });
}

// --- the gun frame ------------------------------------------------------------------------------

/**
 * Start a gun: a group whose parts are placed in the gun's own frame. `upright` keeps it standing
 * (mounted weapons on a carriage or tripod) instead of laying it on its side.
 */
export function frame(p, name, { upright = false } = {}) {
  const g = p.group(name);
  return { p, g, upright, min: V(Infinity, Infinity, Infinity), max: V(-Infinity, -Infinity, -Infinity), parts: [] };
}
const grow = (f, pts) => { for (const q of pts) { f.min.min(q); f.max.max(q); } };

/** A box [x0, y0, z0, x1, y1, z1], edges chamfered (bevel `b`, default a fifth of the thinnest side). */
export function box(f, name, b6, paint, b) {
  const [x0, y0, z0, x1, y1, z1] = b6;
  const t = Math.min(x1 - x0, y1 - y0, z1 - z0);
  bevel(f.p, name, b6, b ?? Math.min(t * .2, .006), paintOf(paint), { parent: f.g, metal: isMetal(paint), glow: glowing(paint) });
  grow(f, [V(x0, y0, z0), V(x1, y1, z1)]);
}
/** A box centred on x = 0, `w` wide: [y0, y1] × [z0, z1]. */
export const slab = (f, name, w, y0, y1, z0, z1, paint, b) => box(f, name, [-w / 2, y0, z0, w / 2, y1, z1], paint, b);
/** A round bar along z from z0 to z1 at (x, y), radius r (r1 at z1). */
export function rodZ(f, name, x, y, z0, z1, r, paint, sides = 8, r1 = r) {
  cyl(f.p, name, 'z', [x, y, (z0 + z1) / 2], r, z1 - z0, sides, paintOf(paint), { parent: f.g, metal: isMetal(paint), glow: glowing(paint) }, r1);
  grow(f, [V(x - Math.max(r, r1), y - Math.max(r, r1), z0), V(x + Math.max(r, r1), y + Math.max(r, r1), z1)]);
}
/** A round bar from a to b (any direction). */
export function rod(f, name, a, b, r, paint, sides = 6, r1 = r) {
  const A = V(...a), B = V(...b), axis = B.clone().sub(A).normalize();
  const u = Math.abs(axis.y) < .9 ? V(0, 1, 0).cross(axis).normalize() : V(1, 0, 0).cross(axis).normalize();
  const w = axis.clone().cross(u);
  const ring = (c, r) => Array.from({ length: sides }, (_, k) => { const t = (k * 2 * Math.PI) / sides; return c.clone().addScaledVector(u, Math.cos(t) * r).addScaledVector(w, Math.sin(t) * r); });
  const pts = [...ring(A, r), ...ring(B, r1)];
  hull(f.p, name, pts, paintOf(paint), { parent: f.g, metal: isMetal(paint), glow: glowing(paint) });
  grow(f, pts);
}
/** A cylinder across x (wheels, cylinders seen from the side, cams): centre c, radius r, width w. */
export function discX(f, name, c, r, w, paint, sides = 10) {
  cyl(f.p, name, 'x', c, r, w, sides, paintOf(paint), { parent: f.g, metal: isMetal(paint), glow: glowing(paint) });
  grow(f, [V(c[0] - w / 2, c[1] - r, c[2] - r), V(c[0] + w / 2, c[1] + r, c[2] + r)]);
}
/** A cylinder standing along y (tanks, posts): centre c, radius r, height h. */
export function discY(f, name, c, r, h, paint, sides = 10) {
  cyl(f.p, name, 'y', c, r, h, sides, paintOf(paint), { parent: f.g, metal: isMetal(paint), glow: glowing(paint) });
  grow(f, [V(c[0] - r, c[1] - h / 2, c[2] - r), V(c[0] + r, c[1] + h / 2, c[2] + r)]);
}
/** A side profile [[y, z], …] (convex) extruded `w` wide about x = xc. */
export function profile(f, name, pts, w, paint, xc = 0) {
  const all = pts.flatMap(([y, z]) => [V(xc - w / 2, y, z), V(xc + w / 2, y, z)]);
  hull(f.p, name, all, paintOf(paint), { parent: f.g, metal: isMetal(paint), glow: glowing(paint) });
  grow(f, all);
}
/** Free points (convex hull). */
export function blob(f, name, pts, paint) {
  const all = pts.map((q) => V(...q));
  hull(f.p, name, all, paintOf(paint), { parent: f.g, metal: isMetal(paint), glow: glowing(paint) });
  grow(f, all);
}
/** A chain of profile segments: a bent part (a bow limb, a sling cord, a lever loop) through [[y, z], …]. */
export function bend(f, name, pts, w, t, paint) {
  for (let i = 1; i < pts.length; i++) {
    const [y0, z0] = pts[i - 1], [y1, z1] = pts[i];
    const dy = y1 - y0, dz = z1 - z0, n = Math.hypot(dy, dz) || 1, ny = (-dz / n) * t / 2, nz = (dy / n) * t / 2;
    profile(f, `${name}${i}`, [[y0 + ny, z0 + nz], [y0 - ny, z0 - nz], [y1 + ny, z1 + nz], [y1 - ny, z1 - nz]], w, paint);
  }
}

const METAL = new Set(Object.values({ a: C.blued, b: C.black, c: C.park, d: C.gray, e: C.steel, f: C.stainless, g: C.nickel, h: C.brass, i: C.alu, j: C.pipe, k: C.copper, l: C.wire }));
const isMetal = (paint) => typeof paint === 'number' && METAL.has(paint);
const GLOW = new Set([C.glowRed, C.glowBlue, C.glowGreen]);
const glowing = (paint) => typeof paint === 'number' && GLOW.has(paint);

/** Lay the finished gun down: on its left side (or standing, if upright), centred on the origin. */
export function lay(f) {
  const { g, min, max } = f;
  if (f.upright) {
    g.position.set(-(min.x + max.x) / 2, -min.y, -(min.z + max.z) / 2);
  } else {
    // A quarter turn about z: up (+y) goes to −x, the left side (−x) to the ground.
    g.rotation.z = Math.PI / 2;
    g.position.set((min.y + max.y) / 2, -min.x, -(min.z + max.z) / 2);
  }
  return g;
}
export const extent = (f) => [f.max.x - f.min.x, f.max.y - f.min.y, f.max.z - f.min.z];

// --- common parts --------------------------------------------------------------------------------

/** A trigger and its guard under the receiver, the trigger at z (the guard runs forward of it). */
export function trigger(f, z, y, { guard = true, metal = C.black, len = .055, drop = .034, depth = .006, rear = z + len * .32 } = {}) {
  const forward = z - len * .67;
  const hook = [[y + .004, z - .006], [y + .004, z + .004], [y - drop * .42, z + .003],
    [y - drop * .68, z - .001], [y - drop * .77, z - .007], [y - drop * .61, z - .01], [y - drop * .24, z - .005]];
  const parent = f.p.group('trigger side plane', { rotZ: Math.PI / 2, parent: f.g });
  cutShape(f.p, 'curved trigger', hook, .007, metalP(C.gray), -.0035, [], { parent, metal: true });
  grow(f, hook.flatMap(([a, b]) => [V(-.0035, a, b), V(.0035, a, b)]));
  if (!guard) return;
  const outer = [[y + .003, forward], [y + .003, rear], [y - drop * .51, rear - .001],
    [y - drop * .88, rear - .009], [y - drop, rear - .02], [y - drop, forward + .014],
    [y - drop * .83, forward + .006], [y - drop * .56, forward]];
  const cy = y - drop * .47, cz = (forward + rear) / 2;
  const inner = outer.map(([a, b]) => [cy + (a - cy) * .73, cz + (b - cz) * .77]);
  cutShape(f.p, 'continuous trigger guard', outer, depth * 2, paintOf(metal), -depth, [inner], { parent, metal: isMetal(metal) });
  grow(f, outer.flatMap(([a, b]) => [V(-depth, a, b), V(depth, a, b)]));
}
/** A pistol grip below the receiver, raked back: its top front at (y, z), `h` long. */
export function pistolGrip(f, y, z, { h = .11, d = .045, w = .032, rake = .35, paint = C.polymer, cap = true } = {}) {
  const back = d, sz = Math.sin(rake) * h, sy = Math.cos(rake) * h;
  profile(f, 'grip', [[y, z], [y, z + back], [y - sy, z + sz], [y - sy, z + sz + back * .95]], w, typeof paint === 'number' ? gripP(paint) : paint);
  if (cap) profile(f, 'grip cap', [[y - sy, z + sz - .002], [y - sy, z + sz + back], [y - sy - .006, z + sz], [y - sy - .006, z + sz + back * .95]], w * 1.04, flatP(shade(typeof paint === 'number' ? paint : C.polymer, .7)));
  return { bottom: y - sy, z: z + sz };
}
/** A box magazine hanging below the receiver from (y, z): straight or curved forward, `len` long. */
export function boxMag(f, y, z, { len = .2, d = .06, w = .026, curve = 0, paint = C.black, base = true } = {}) {
  const n = curve ? 3 : 1;
  let yy = y, zz = z;
  for (let i = 0; i < n; i++) {
    const seg = len / n, ang = curve * (i + .5) / n, dy = Math.cos(ang) * seg, dz = -Math.sin(ang) * seg;
    const t = curve * (i + 1) / n, pdz = -Math.sin(t) * d * 0;
    profile(f, `magazine${i}`, [[yy, zz], [yy, zz + d], [yy - dy, zz + dz + pdz], [yy - dy, zz + dz + d]], w, paint);
    yy -= dy; zz += dz;
  }
  if (base) profile(f, 'magazine base', [[yy + .002, zz - .003], [yy + .002, zz + d + .003], [yy - .008, zz - .002], [yy - .008, zz + d + .002]], w * 1.12, flatP(shade(typeof paint === 'number' ? paint : C.black, .7)));
  return { bottom: yy - .008, z: zz };
}
/** Iron sights: a front post at zf and a rear notch at zr, on top at height y. */
export function irons(f, y, zf, zr, { h = .018, paint = C.black } = {}) {
  slab(f, 'front sight', .007, y - .004, y + h, zf - .006, zf + .006, paint);
  slab(f, 'rear sight', .018, y, y + h * .7, zr - .006, zr + .006, paint);
  slab(f, 'rear sight notch', .006, y + h * .45, y + h * .72, zr - .0065, zr + .0065, flatP(0x101010));
}
/** A telescopic sight on rings over (y, z0…z1). `r` the tube radius; bells at both ends. */
export function scope(f, y, z0, z1, { r = .015, paint = C.black, ring = C.black, glow = false } = {}) {
  const len = z1 - z0, cy = y + r + .012;
  rodZ(f, 'scope tube', 0, cy, z0 + len * .18, z1 - len * .2, r, paint, 10);
  rodZ(f, 'scope objective', 0, cy, z0, z0 + len * .2, r * 1.45, paint, 10, r);
  rodZ(f, 'scope eyepiece', 0, cy, z1 - len * .22, z1, r * 1.05, paint, 10, r * 1.3);
  rodZ(f, 'scope lens', 0, cy, z0 - .002, z0, r * 1.25, flatP(glow ? 0x3a6fa8 : 0x1c2f45), 10);
  slab(f, 'scope turret', .012, cy + r * .6, cy + r + .012, z0 + len * .48, z0 + len * .56, paint);
  for (const k of [.33, .68]) slab(f, 'scope ring', r * 2.3, y, cy + r * .2, z0 + len * k - .008, z0 + len * k + .008, ring);
  return cy + r * 1.45;
}
/** A red-dot or holographic sight block over (y, z). */
export function dot(f, y, z, { len = .07, paint = C.black } = {}) {
  slab(f, 'optic base', .03, y, y + .012, z - len / 2, z + len / 2, paint);
  slab(f, 'optic hood', .034, y + .012, y + .042, z - len / 2, z - len / 2 + .012, paint);
  slab(f, 'optic hood', .034, y + .012, y + .042, z + len / 2 - .012, z + len / 2, paint);
  slab(f, 'optic roof', .034, y + .036, y + .044, z - len / 2, z + len / 2, paint);
  slab(f, 'optic window', .026, y + .014, y + .034, z - len / 2 + .006, z - len / 2 + .009, flatP(0x6aa9c9));
}
/** A muzzle device on the barrel end at z (toward −z): brake, flash hider, suppressor, compensator. */
export function muzzle(f, kind, y, z, r) {
  if (kind === 'brake') { slab(f, 'muzzle brake', r * 3.2, y - r * 1.4, y + r * 1.4, z - r * 5, z, ventP(C.black)); return z - r * 5; }
  if (kind === 'flash') { rodZ(f, 'flash hider', 0, y, z - r * 4.5, z, r * 1.3, ventP(C.black), 8); return z - r * 4.5; }
  if (kind === 'suppressor') { rodZ(f, 'suppressor', 0, y, z - .17, z + .01, r * 2.3, polyP(C.black), 10); return z - .17; }
  if (kind === 'comp') { slab(f, 'compensator', r * 2.8, y - r * 1.3, y + r * 1.6, z - r * 3.5, z, ventP(C.black)); return z - r * 3.5; }
  return z;
}
/** A folding bipod under the barrel at z, legs folded forward along it. */
export function bipod(f, y, z, { len = .2 } = {}) {
  slab(f, 'bipod yoke', .04, y - .02, y, z - .02, z + .02, C.black);
  for (const x of [-.014, .014]) rod(f, 'bipod leg', [x, y - .016, z], [x, y - .03, z - len], .005, C.black);
  for (const x of [-.014, .014]) box(f, 'bipod foot', [x - .006, y - .04, z - len - .01, x + .006, y - .024, z - len + .004], C.rubber, .002);
}
/** A sling swivel loop. */
export function swivel(f, y, z) { slab(f, 'sling swivel', .004, y - .012, y, z - .008, z + .008, C.black); }
/** A rifle stock behind the receiver: from (y0 top, z0) to the butt at z1, with drop and comb. */
export function rifleStock(f, y, z0, z1, { h0 = .045, h1 = .13, drop = .035, w = .04, paint = C.walnut, pad = true, wrist = .03, thumbhole = false } = {}) {
  const P = typeof paint === 'number' ? woodP(paint) : paint;
  const L = z1 - z0, zw = z0 + L * .22;
  // The wrist (small of the stock) and the butt.
  profile(f, 'stock wrist', [[y, z0], [y - h0, z0], [y - drop * .5, zw + wrist], [y - drop * .5 - h0 * .9, zw]], w * .9, P);
  profile(f, 'stock butt', [[y - drop * .5, zw], [y - drop * .5 - h0 * .9, zw], [y - drop, z1], [y - drop - h1, z1]], w, P);
  if (thumbhole) profile(f, 'thumbhole', [[y - drop * .5 - h0 * .25, zw + .01], [y - drop * .5 - h0 * .25, zw + .05], [y - drop * .5 - h0 * .6, zw + .015], [y - drop * .5 - h0 * .6, zw + .05]], w * 1.02, flatP(0x0c0c0c));
  if (pad) slab(f, 'butt pad', w * 1.05, y - drop - h1 - .002, y - drop + .002, z1, z1 + .014, flatP(C.rubber));
}
/** An AR-style buffer tube and collapsible (or fixed) stock behind the receiver at (y, z0). */
export function arStock(f, y, z0, { len = .24, paint = C.black, fixed = false } = {}) {
  rodZ(f, 'buffer tube', 0, y, z0, z0 + len * .85, .015, C.black, 8);
  if (fixed) {
    profile(f, 'stock', [[y + .018, z0 + .02], [y - .03, z0 + .02], [y + .022, z0 + len], [y - .11, z0 + len]], .038, paint);
  } else {
    profile(f, 'stock', [[y + .02, z0 + len * .55], [y - .035, z0 + len * .55], [y + .022, z0 + len], [y - .1, z0 + len]], .042, paint);
    slab(f, 'stock latch', .008, y - .055, y - .03, z0 + len * .58, z0 + len * .7, paint);
  }
  slab(f, 'butt pad', .044, y - .1, y + .024, z0 + len, z0 + len + .012, flatP(C.rubber));
}
/** A skeleton or wire stock: two bars down to a butt plate. */
export function wireStock(f, y, z0, { len = .26, drop = .05, paint = C.black, folded = false } = {}) {
  if (folded) {
    // Folded forward along the right side of the receiver.
    for (const yy of [y + .01, y - .04]) rod(f, 'folded stock bar', [.02, yy, z0], [.02, yy, z0 - len * .8], .005, paint);
    slab(f, 'folded butt plate', .01, y - .05, y + .02, z0 - len * .82, z0 - len * .78, paint);
    return;
  }
  rod(f, 'stock bar top', [0, y, z0], [0, y - drop * .4, z0 + len], .005, paint);
  rod(f, 'stock bar bottom', [0, y - .05, z0], [0, y - drop - .05, z0 + len], .005, paint);
  slab(f, 'butt plate', .04, y - drop - .07, y - drop * .4 + .015, z0 + len, z0 + len + .01, paint);
}
/** A tubular magazine under the barrel from z0 (front) to z1, with an end cap. */
export function tubeMag(f, y, z0, z1, r = .011, paint = C.blued) {
  rodZ(f, 'magazine tube', 0, y, z0, z1, r, paint, 8);
  rodZ(f, 'magazine cap', 0, y, z0 - .012, z0, r * 1.15, paint, 8);
}
/** A pump forend around the magazine tube. */
export function pump(f, y, z0, z1, { paint = C.polymer, w = .042, h = .045 } = {}) {
  slab(f, 'pump forend', w, y - h / 2, y + h / 2, z0, z1, typeof paint === 'number' ? layers(polyP(paint), (ctx, x, yy, ww, hh) => { for (let i = 2; i < ww; i += 3) fill(ctx, x + i, yy, 1, hh, shade(paint, .7)); }) : paint);
}
/** A bolt handle sticking out to the right at (y, z), turned down. */
export function boltHandle(f, y, z, { ball = true, paint = C.blued, len = .055 } = {}) {
  rod(f, 'bolt handle', [.012, y, z], [.012 + len, y - .022, z + .006], .0045, paint);
  if (ball) rod(f, 'bolt knob', [.012 + len - .008, y - .02, z + .006], [.012 + len + .008, y - .028, z + .006], .009, paint, 8);
}
/** A lever-action loop behind the trigger, below the receiver at (y, z). */
export function lever(f, y, z, { paint = C.blued, big = false } = {}) {
  const r = big ? .045 : .032;
  bend(f, 'lever', [[y, z - .01], [y - .03, z], [y - .035, z + .03], [y - .03, z + .03 + r], [y - .012, z + .03 + r * 1.3]], .009, .007, paint);
}
/** An exposed hammer at the back of the action, cocked back a little. */
export function hammer(f, y, z, { paint = C.blued, size = 1 } = {}) {
  profile(f, 'hammer', [[y - .004, z], [y - .004, z + .012 * size], [y + .016 * size, z + .016 * size], [y + .02 * size, z + .026 * size], [y + .012 * size, z + .028 * size]], .007, paint);
}

// --- gun families -------------------------------------------------------------------------------

/**
 * A semi-automatic pistol: slide over a frame, a raked grip with the magazine in it.
 * L total length, B barrel (m); slide/frame finishes, grip finish; options for the hammer,
 * rail, compensator, extended magazine, ported slide, a two-tone slide.
 */
export function pistol(p, s) {
  const f = frame(p, s.id);
  const L = s.L, B = s.B ?? L * .5;
  const sh = s.slideH ?? Math.max(.026, L * .13), sw = s.slideW ?? Math.max(.022, L * .12);
  const front = -L / 2, back = L / 2;
  // The hammer spur and a compensator stay within the official length.
  const slideBack = back - (s.tail ?? (s.hammer ? .02 : .006));
  const gripH = s.gripH ?? Math.min(.12, Math.max(.06, L * .42));
  const fy = -sh * .75; // frame below the slide
  // Barrel just poking out of the slide (or under a long slide).
  const muzzleZ = front + (s.barrelOut ?? 0) + (s.comp ? .028 : 0);
  rodZ(f, 'barrel', 0, -sh * .3, muzzleZ - .002, muzzleZ + .02, s.bore ?? .0065, C.black, 8);
  const slideColor = s.slide ?? C.black, slideP = s.slideP ?? metalP(slideColor);
  if (s.toggle) {
    // Luger: a slim barrel ahead of a narrow receiver; the toggle joint with its knurled knobs on top at the back.
    const rz = muzzleZ + (slideBack - muzzleZ) * .45;
    rodZ(f, 'barrel', 0, 0, muzzleZ, rz, sh * .22, metalP(s.slide ?? C.blued), 8);
    box(f, 'receiver', [-sw * .4, -sh * .5, rz, sw * .4, sh * .3, slideBack], slideP, .003);
    box(f, 'toggle', [-sw * .35, sh * .3, rz + (slideBack - rz) * .35, sw * .35, sh * .55, slideBack - .004], metalP(s.slide ?? C.blued), .002);
    for (const x of [-sw * .42, sw * .42]) rodZ(f, 'toggle knob', x, sh * .45, slideBack - .022, slideBack - .008, sh * .18, gripP(s.slide ?? C.blued), 8);
  } else if (s.tubular) {
    // Ruger Standard: a round receiver tube with the bolt's ears at the back, a long tapered barrel.
    const rz = muzzleZ + (slideBack - muzzleZ) * .5;
    rodZ(f, 'barrel', 0, 0, muzzleZ, rz, sh * .3, metalP(s.slide ?? C.blued), 8, sh * .4);
    rodZ(f, 'receiver', 0, 0, rz, slideBack, sh * .45, metalP(s.slide ?? C.blued), 10);
    for (const sign of [-1, 1]) {
      const x = sh * sign * .37;
      box(f, 'bolt ear', [x - .005, -sh * .12, slideBack - .012, x + .005, sh * .17, slideBack - .002], s.slide ?? C.blued, .002);
    }
  } else if (s.openTop) {
    // Beretta / Walther P38: the slide's top is cut away over the front, showing the barrel.
    const cut = muzzleZ + (slideBack - muzzleZ) * .45;
    box(f, 'slide', [-sw / 2, -sh * .5, cut, sw / 2, sh * .5, slideBack], slideP, .003);
    box(f, 'slide front', [-sw / 2, -sh * .5, muzzleZ, sw / 2, sh * .05, cut], slideP, .003);
    rodZ(f, 'barrel', 0, sh * .1, muzzleZ + .002, cut, sh * .26, metalP(s.barrelHex ?? C.blued), 8);
  } else {
    box(f, 'slide', [-sw / 2, -sh * .5, muzzleZ, sw / 2, sh * .5, slideBack], slideP, .003);
  }
  if (!s.toggle && !s.tubular && !s.slideP) {
    const faceZ = s.openTop ? muzzleZ + (slideBack - muzzleZ) * .45 : muzzleZ;
    sideArtwork(f, 'painted slide engraving', sw / 2 + .0002, -sh * .5 + .004, sh * .5 - .004,
      faceZ + .005, slideBack - .005, casingArt(slideColor, s.artTitle, { slide: true, accent: s.mark, port: !s.openTop }));
  }
  if (s.ported) for (let k = 0; k < 3; k++) slab(f, 'slide port', sw * 1.01, sh * .1, sh * .42, muzzleZ + .02 + k * .018, muzzleZ + .03 + k * .018, flatP(0x0c0c0c));
  slab(f, 'ejection port', sw * .6, sh * .1, sh * .505, slideBack - (slideBack - muzzleZ) * .55, slideBack - (slideBack - muzzleZ) * .35, flatP(shade(s.slide ?? C.black, .5)));
  // Frame and dust cover (a rail under the front when the gun has one).
  // Luger and Ruger Standard: the frame ends under the receiver, the barrel stands free ahead of it.
  const frameFront = front + (s.frameShort ?? (s.toggle || s.tubular ? (slideBack - muzzleZ) * .42 : L * .08));
  const frameTop = s.tubular ? -sh * .39 : s.toggle ? -sh * .45 : -sh * .46;
  box(f, 'frame', [-sw * .45, fy - sh * .45, frameFront, sw * .45, frameTop, back - .012], s.frameP ?? polyP(s.frame ?? C.polymer), .003);
  if (s.rail) slab(f, 'accessory rail', sw * .5, fy - sh * .55, fy - sh * .42, frameFront + .006, frameFront + L * .2, railP(s.frame ?? C.polymer));
  if (s.comp) muzzle(f, 'comp', -sh * .1, muzzleZ, .008);
  // Sights.
  if (s.sights !== false) {
    const sy = s.tubular ? sh * .39 : s.toggle ? sh * .26 : sh * .48;
    const frontY = s.tubular ? sh * .28 : s.toggle ? sh * .19 : s.openTop ? sh * .32 : sy;
    slab(f, 'front sight', .004, frontY, frontY + .008, muzzleZ + .006, muzzleZ + .012, s.tubular ? s.slide ?? C.blued : C.black);
    slab(f, 'rear sight', sw * .7, sy, sy + (s.adjSights ? .01 : .007), slideBack - .014, slideBack - .006, C.black);
    if (s.dots) slab(f, 'sight dots', .0045, frontY + .005, frontY + .008, muzzleZ + .0065, muzzleZ + .009, flatP(s.dots));
  }
  // Grip with the magazine in it, raked back; trigger guard in front.
  const gripD = s.gripD ?? Math.min(.05, Math.max(.036, L * .19)), rake = s.rake ?? .22;
  // The grip's lower back corner stays within the gun's length (the beavertail line).
  const gz = back - .004 - gripD - Math.sin(rake) * gripH;
  const g = pistolGrip(f, fy - sh * .3, gz, { h: gripH, d: gripD, w: sw * 1.05, rake, paint: s.grip ?? C.polymer, cap: false });
  if (s.extMag) boxMag(f, g.bottom + .004, g.z + .004, { len: s.extMag, d: gripD * .8, w: sw * .9, paint: C.black });
  else slab(f, 'magazine base', sw * 1.1, g.bottom - .006, g.bottom + .001, g.z - .002, g.z + gripD + .002, flatP(0x18191b));
  trigger(f, gz - .01, fy - sh * .43, { metal: s.frame ?? C.polymer, len: Math.min(.06, Math.max(.036, L * .19)), drop: Math.min(.026, gripH * .36), rear: gz + .014, depth: sw * .33 });
  if (s.hammer) hammer(f, sh * .1, slideBack - .004, { paint: s.slide ?? C.black, size: .8 });
  if (s.safety) slab(f, 'safety lever', .006, sh * .05, sh * .2, slideBack - .03, slideBack - .012, s.slide ?? C.black);
  return lay(f);
}

/**
 * A revolver: barrel, cylinder in a frame with a top strap, hammer, curved grip.
 * B barrel length, n chambers (painted on the cylinder face), shroud: full-length lug under the barrel.
 */
export function revolver(p, s) {
  const f = frame(p, s.id);
  const cylL = s.cylL ?? .042, cylR = s.cylR ?? .019, gh = s.gripH ?? .09;
  // The barrel takes what the cylinder, frame and grip leave of the official length.
  const B = Math.max(.03, s.L - cylL - .042 - gh * .38);
  const z0 = -s.L / 2, zc0 = z0 + B, zc1 = zc0 + cylL;
  const metal = s.metal ?? C.blued;
  const bR = s.barrelR ?? .009;
  // The Rhino fires from the bottom chamber: its barrel sits low on the frame.
  const by = s.rhino ? -cylR * 1.05 : 0;
  rodZ(f, 'barrel', 0, by, z0, zc0, bR, metal, s.octagonal ? 8 : 8, bR);
  if (s.brake) slab(f, 'muzzle brake', bR * 2.6, by - bR * 1.1, by + bR * 1.4, z0, z0 + .03, ventP(C.black));
  if (s.loadLever) { rodZ(f, 'loading lever', 0, by - bR * 1.8, z0 + B * .25, zc0 + .004, bR * .45, metal, 6); slab(f, 'lever latch', bR * 1.2, by - bR * 2.2, by - bR * .8, z0 + B * .25 - .008, z0 + B * .25, metal); }
  if (s.ejectorRod) rodZ(f, 'ejector housing', bR * .9, by - bR * 1.1, z0 + B * .35, zc0, bR * .5, metal, 6);
  if (s.shroud) slab(f, 'ejector shroud', bR * 1.9, -bR * 2.4, -bR * .2, z0 + (s.shroud === 'half' ? B * .55 : .004), zc0, metal);
  if (s.rib) slab(f, 'barrel rib', bR * 1.2, bR * .4, bR * 1.6, z0 + .004, zc0, s.rib === 'vent' ? ventP(metal) : metal);
  if (s.ported) slab(f, 'ports', bR * 1.3, bR * .5, bR * 1.7, z0 + .004, z0 + .03, flatP(0x0c0c0c));
  slab(f, 'front sight', .005, bR * .6, bR + .006, z0 + .004, z0 + .016, metal);
  // Frame around the cylinder.
  slab(f, 'frame top strap', .02, cylR * .7, cylR * 1.1, zc0 - .008, zc1 + .012, metal);
  slab(f, 'frame', .022, -cylR * 1.5, -cylR * .6, zc0 - .012, zc1 + .02, metal);
  slab(f, 'recoil shield', .03, -cylR * 1.2, cylR * .9, zc1, zc1 + .012, metal);
  rodZ(f, 'cylinder', 0, -cylR * .1, zc0 + .002, zc1, cylR, s.hexCyl ? metalP(s.cylMetal ?? metal) : layers(metalP(s.cylMetal ?? metal), (ctx, x, y, w, h) => { const n = s.n ?? 6; for (let k = 0; k < n; k++) fill(ctx, x + Math.round(((k + .5) / n) * w), y + 2, 1, h - 4, shade(s.cylMetal ?? metal, .55)); }), s.hexCyl ? 6 : s.n ?? 6);
  if (!s.rhino) rodZ(f, 'cylinder pin', 0, -cylR * 1.05, z0 + B * .75, zc0, .0035, metal, 6);
  if (s.hammer !== false) hammer(f, cylR * .45, zc1 + .006, { paint: metal, size: s.big ? .8 : .6 });
  if (s.capNipples) slab(f, 'percussion caps', .024, -cylR * .2, cylR * .4, zc1 - .004, zc1 + .002, flatP(C.copper));
  // Grip curving down and back.
  const gz = zc1 + .01, gy = -cylR * 1.3;
  const gp = s.grip ?? C.walnut;
  profile(f, 'grip', [[gy, gz], [gy, gz + .03], [gy - gh, gz + .03 + gh * .38], [gy - gh, gz + gh * .38 + .002], [gy - gh * .5, gz + .005]], .032, typeof gp === 'number' ? (s.rubberGrip ? gripP(gp) : woodP(gp)) : gp);
  slab(f, 'grip frame', .02, gy - gh * .55, gy + .004, gz + .02, gz + .034, metal);
  trigger(f, zc1 + .004, -cylR * 1.5, { metal: s.guardHex ?? metal, len: .043, drop: .023, rear: gz + .014, guard: !s.spur });
  if (s.loadingGate) slab(f, 'loading gate', .022, -cylR * .4, cylR * .2, zc1 + .001, zc1 + .007, metal);
  return lay(f);
}

/**
 * A long gun: barrel, receiver, stock, grip, magazine, sights, action, handguard. The layout
 * runs from the muzzle (−z) to the butt (+z) and is fitted to the official length L.
 * s.stock: 'rifle' | 'ar' | 'arfixed' | 'wire' | 'wirefold' | 'none' | 'brace' | 'bullpup' | 'thumbhole' | 'mil' (full-length military)
 * s.grip: 'wrist' (in the stock) | 'pistol'
 * s.mag: 'box' | 'curved' | 'drum' | 'tube' | 'none' | 'side' | 'top' | 'belt' | 'rotary' | 'stick'
 * s.action: 'bolt' | 'lever' | 'pump' | 'semi' | 'break' | 'flint' | 'falling'
 * s.sight: 'iron' | 'scope' | 'dot' | 'carry' | 'none' | 'ghost'
 * s.hand: 'wood' | 'poly' | 'rail' | 'mlok' | 'none' | 'jacket' (vented barrel jacket)
 */
export function longGun(p, s) {
  const f = frame(p, s.id, { upright: s.upright });
  const L = s.L;
  const muzzleZ = -L / 2, buttZ = L / 2;
  const metal = s.metal ?? C.blued, furn = s.furn ?? C.walnut, isWood = s.wood ?? (furn === C.walnut || furn === C.wood || furn === C.birch || furn === C.laminate);
  const furnP = isWood ? woodP(furn) : polyP(furn);
  const bR = s.barrelR ?? (s.bore === 'shot' ? .012 : .009);
  const recH = s.recH ?? .05, recW = s.recW ?? .034;
  // Lengths: stock, receiver, barrel ahead of it.
  const stockLen = s.stockLen ?? ({ rifle: .32, mil: .3, thumbhole: .32, ar: .24, arfixed: .26, wire: .24, wirefold: 0, none: 0, brace: .14, bullpup: 0, tube: .2 }[s.stock ?? 'rifle'] * Math.min(1, L / 1.0) + (s.stock === 'rifle' || s.stock === 'mil' ? .04 : 0));
  const recLen = s.recLen ?? Math.max(.12, Math.min(.26, L * .24));
  const bullpup = s.stock === 'bullpup';
  const recZ1 = bullpup ? buttZ : buttZ - stockLen, recZ0 = recZ1 - recLen;
  const barrelZ1 = recZ0 + .01;
  const y = 0; // bore line
  const top = y + recH * .45, bottom = y - recH * .55;
  // Barrel(s).
  const nb = s.barrels ?? 1;
  const bxs = nb === 2 && !s.overUnder ? [-bR * 1.05, bR * 1.05] : [0];
  const bys = s.overUnder ? [y, y - bR * 2.1] : [y];
  let mz = muzzleZ;
  if (s.muzzle) mz = muzzleZ + ({ brake: bR * 5, flash: bR * 4.5, suppressor: .17, comp: bR * 3.5 }[s.muzzle] ?? 0);
  for (const bx of bxs) for (const by of bys) rodZ(f, 'barrel', bx, by, mz, barrelZ1, bR, metal, s.barrelSides ?? 8, s.taper ? bR * 1.25 : bR);
  if (nb === 3) for (const bx of [-bR * 1.05, bR * 1.05]) rodZ(f, 'barrel', bx, y - bR * 2.05, mz, barrelZ1, bR, metal, 8);
  if (nb > 1) {
    const lower = s.overUnder || nb === 3;
    slab(f, 'joined barrel web', bR * (nb === 3 ? 2.7 : 1), lower ? y - bR * 2.24 : y - bR * .36,
      lower ? y - bR * .55 : y + bR * .36, mz + .003, barrelZ1, metal);
  }
  if (s.muzzle) muzzle(f, s.muzzle, y, mz, bR);
  if (s.flare) rodZ(f, 'flared muzzle', 0, y, muzzleZ, muzzleZ + .07, bR * 2.4, metal, 10, bR);
  // Receiver.
  // No receiver (muzzle-loaders): the wooden stock runs on through the lock.
  if (s.receiver === 'none' && !s.pipeBody) profile(f, 'stock body', [[y + bR * .4, recZ0 - .005], [y - recH * .5, recZ0 - .005], [y + bR * .4, recZ1 + .01], [y - recH * .65, recZ1 + .01]], recW * 1.05, s.wood === false ? polyP(furn) : woodP(furn));
  if (s.receiver !== 'none') {
    box(f, 'receiver', [-recW / 2, bottom, recZ0, recW / 2, top, recZ1], s.recP ?? metalP(s.recMetal ?? metal), .004);
    if (s.port !== false) slab(f, 'ejection port', recW * 1.01, y - recH * .05, y + recH * .3, recZ0 + recLen * .35, recZ0 + recLen * .6, flatP(shade(s.recMetal ?? metal, .45)));
    if (!s.recP && !bullpup) sideArtwork(f, 'painted receiver panel', recW / 2 + .0002, bottom + .006, top - .006,
      recZ0 + .006, recZ1 - .006, casingArt(s.recMetal ?? metal, s.artTitle, { port: s.port !== false }));
  }
  // Handguard / forend.
  const hand = s.hand ?? (isWood ? 'wood' : 'poly');
  const hz0 = s.handZ0 ?? (barrelZ1 - Math.min((barrelZ1 - mz) * (s.handFrac ?? .55), s.handMax ?? .4)), hz1 = recZ0;
  if (hand === 'wood') profile(f, 'forend', [[y + bR * .6, hz0], [y - bR * 2.6, hz0 + .01], [y + bR * .6, hz1], [y - recH * .55, hz1]], recW * .95, woodP(furn));
  else if (hand === 'poly') {
    const width = recW * 1.05, lower = y - bR * 2.4, upper = y + bR * 1.8;
    slab(f, 'handguard', width, lower, upper, hz0, hz1 + .003, polyP(furn));
    if (hz1 - hz0 > .035) sideArtwork(f, 'molded handguard detail', width / 2 + .0002, lower + .004, upper - .004,
      hz0 + .005, hz1 - .005, ventP(furn));
  }
  else if (hand === 'rail' || hand === 'mlok') {
    const width = recW * 1.12, finish = s.railHex ?? C.black;
    slab(f, 'handguard', width, y - bR * 2.5, y + bR * 2, hz0, hz1 + .003, metalP(finish));
    if (hz1 - hz0 > .035) sideArtwork(f, 'recessed handguard detail', width / 2 + .0002, y - bR * 2.5 + .005, y + bR * 2 - .005,
      hz0 + .006, hz1 - .006, hand === 'rail' ? railP(finish) : ventP(finish));
    slab(f, 'top rail', recW * .55, y + bR * 2, y + bR * 2.6, hz0, recZ1 - .01, railP(s.railHex ?? C.black));
  } else if (hand === 'jacket') rodZ(f, 'barrel jacket', 0, y, hz0, hz1, bR * 2.3, ventP(metal), 10);
  else if (hand === 'tube') rodZ(f, 'barrel shroud', 0, y, hz0, hz1, bR * 1.8, metal, 8);
  if (s.gasTube) rodZ(f, 'gas tube', 0, y + bR * 1.9, hz0 - .02, recZ0, bR * .55, metal, 6);
  if (s.gasBlock) slab(f, 'gas block', bR * 2.4, y - bR * 1.2, y + bR * 3.2, hz0 - .03, hz0 - .005, metal);
  // Stock.
  const stockY = s.stockY ?? (s.stock === 'ar' || s.stock === 'arfixed' ? y : y + recH * .3);
  const st = s.stock ?? 'rifle';
  if (st === 'rifle' || st === 'mil' || st === 'thumbhole') rifleStock(f, stockY, recZ1, buttZ - .014, { paint: s.stockP ?? (isWood ? furn : polyP(furn)), w: recW * 1.15, h0: recH * .9, h1: s.buttH ?? .13, drop: s.drop ?? .04, thumbhole: st === 'thumbhole' });
  else if (st === 'ar' || st === 'arfixed') arStock(f, y + recH * .1, recZ1, { len: buttZ - .012 - recZ1, paint: polyP(s.stockHex ?? furn), fixed: st === 'arfixed' });
  else if (st === 'wire') wireStock(f, stockY, recZ1, { len: buttZ - recZ1 - .01, paint: metal });
  else if (st === 'wirefold') wireStock(f, stockY, recZ1, { len: Math.min(.22, recLen * 1.1), paint: metal, folded: true });
  else if (st === 'brace') { rodZ(f, 'buffer tube', 0, y + recH * .1, recZ1, buttZ, .016, C.black, 8); slab(f, 'pistol brace', .05, y - .02, y + .03, buttZ - .1, buttZ, polyP(C.black)); }
  else if (st === 'tube') { rodZ(f, 'buffer tube', 0, y + recH * .1, recZ1, buttZ, .016, C.black, 8); }
  if (bullpup) {
    // The action sits in the stock: a long body back to the butt, the cheek rest over it.
    profile(f, 'bullpup stock', [[top + .01, recZ0], [bottom - .02, recZ0 + .03], [top + .01, buttZ], [bottom - .05, buttZ]], recW * 1.2, polyP(furn));
    slab(f, 'butt pad', recW * 1.25, bottom - .05, top + .01, buttZ - .012, buttZ, flatP(C.rubber));
  }
  // Grip and trigger.
  const grip = s.grip ?? (st === 'ar' || st === 'arfixed' || st === 'wire' || st === 'wirefold' || st === 'none' || st === 'brace' || st === 'tube' || bullpup ? 'pistol' : 'wrist');
  const tz = bullpup ? recZ0 - .03 : recZ1 - .05;
  const gripZ = tz + .006, gripTop = s.pipeBody ? y - bR * 1.05 : bottom;
  const compactPDW = s.id === 'fn_p90' || s.id === 'fn_ps90';
  if (bullpup) slab(f, 'lower housing above trigger', recW * 1.02, bottom - .002, top * .47, tz - .045, recZ0 + .035, polyP(furn));
  if (grip === 'pistol' && !compactPDW) pistolGrip(f, gripTop + .003, gripZ, { h: s.gripLen ?? .1, d: .04, w: recW * .95, paint: s.gripHex ?? (bullpup ? furn : (isWood ? furn : C.polymer)) });
  if (compactPDW) {
    const outer = [[bottom + .007, tz - .039], [bottom + .007, recZ0 + .126], [bottom - .055, recZ0 + .138],
      [bottom - .077, recZ0 + .11], [bottom - .077, tz + .009], [bottom - .048, tz - .035]];
    const opening = [[bottom - .012, tz + .025], [bottom - .012, recZ0 + .085], [bottom - .04, recZ0 + .098],
      [bottom - .061, recZ0 + .08], [bottom - .056, tz + .039], [bottom - .04, tz + .025]];
    const parent = p.group('thumbhole housing orientation', { rotZ: Math.PI / 2, parent: f.g });
    const width = recW * 1.07;
    cutShape(p, 'sculpted thumbhole grip', outer, width, gripP(furn), -width / 2, [opening], { parent });
    grow(f, outer.flatMap(([a, b]) => [V(-width / 2, a, b), V(width / 2, a, b)]));
  }
  trigger(f, tz - .004, gripTop, { metal: bullpup ? furn : metal, len: .057, drop: .027,
    depth: recW * .29, rear: grip === 'pistol' ? gripZ + .014 : tz + .02 });
  // Magazine.
  const mag = s.mag ?? 'none';
  const mz0 = s.magZ ?? (bullpup ? recZ0 + .02 : tz - .085);
  if (mag === 'box' || mag === 'curved' || mag === 'stick') boxMag(f, bottom, mz0, { len: s.magLen ?? .12, d: s.magD ?? .06, w: recW * .78, curve: mag === 'curved' ? (s.magCurve ?? .35) : 0, paint: s.magHex ?? C.black });
  else if (mag === 'drum') { discX(f, 'drum magazine', [0, bottom - (s.drumR ?? .07), mz0 + .04], s.drumR ?? .07, s.drumW ?? .06, s.magHex ?? C.black, 12); }
  else if (mag === 'side') boxMag(f, y + .01, mz0, { len: s.magLen ?? .16, d: .04, w: .024, paint: s.magHex ?? C.black });
  else if (mag === 'tube') tubeMag(f, y - bR * 2.1, s.tubeZ0 ?? hz0 + .02, recZ0, s.tubeR ?? bR * .95, metal);
  else if (mag === 'belt') { slab(f, 'ammo box', .07, bottom - .11, bottom, mz0 - .02, mz0 + .1, s.magHex ?? C.od); slab(f, 'belt', .02, bottom - .005, top - .005, mz0 - .01, mz0 + .02, layers(flatP(C.brass), (ctx, x, yy, w, h) => { for (let j = 0; j < h; j += 3) fill(ctx, x, yy + j, w, 1, 0x6b5320); })); }
  else if (mag === 'top') {
    const base = bullpup ? top + .008 : top - .002, width = recW * .88;
    const finish = s.magHex ?? C.black;
    slab(f, 'top magazine', width, base, base + .025, recZ0 - .036, recZ1 - .01, polyP(finish));
    sideArtwork(f, 'top magazine casing detail', width / 2 + .0002, base + .004, base + .021,
      recZ0 - .03, recZ1 - .015, casingArt(finish, ''));
  }
  else if (mag === 'rotary') discX(f, 'rotary magazine', [0, bottom - .06, mz0 + .04], .075, .06, s.magHex ?? C.black, 12);
  // Action parts.
  const act = s.action ?? 'semi';
  if (act === 'bolt') boltHandle(f, top - .01, recZ1 - .03, { paint: metal, ball: s.ball !== false });
  else if (act === 'lever') { lever(f, bottom, tz - .01, { paint: metal, big: s.bigLoop }); hammer(f, top - .012, recZ1 - .004, { paint: metal }); }
  else if (act === 'pump') pump(f, y - bR * 2.1, Math.max(hz0 + .02, recZ0 - .26), recZ0 - .03, { paint: s.pumpHex ?? (isWood ? woodP(furn) : furn), w: recW * 1.15, h: bR * 4.2 });
  else if (act === 'semi' && s.charge !== false && !s.pipeBody) slab(f, 'charging handle', .012, top - .02, top - .004, recZ0 + recLen * .62, recZ0 + recLen * .72, metal, .002), rod(f, 'charging handle', [recW / 2 - .002, top - .012, recZ0 + recLen * .67], [recW / 2 + .02, top - .012, recZ0 + recLen * .67], .004, metal);
  else if (act === 'break') { slab(f, 'top lever', .012, top, top + .008, recZ1 - .03, recZ1 - .005, metal); if (s.hammers) for (const x of [-.008, .008]) hammer(f, top - .01, recZ1 - .01, { paint: metal }); }
  else if (act === 'flint') {
    slab(f, 'lock plate', .004, y - .015, y + .012, recZ0 + .02, recZ1, metalP(metal));
    profile(f, 'cock', [[y + .005, recZ1 - .03], [y + .03, recZ1 - .04], [y + .038, recZ1 - .03], [y + .012, recZ1 - .018]], .006, metal);
    slab(f, 'frizzen', .008, y + .002, y + .028, recZ0 + .02, recZ0 + .03, metal);
  }
  if (s.hammer && act !== 'lever') hammer(f, top - .01, recZ1 - .006, { paint: metal });
  // Sights.
  const sight = s.sight ?? 'iron';
  const topY = Math.max(top + (bullpup ? .008 : -.002), hand === 'rail' || hand === 'mlok' ? y + bR * 2.55 : top - .002);
  if (sight === 'iron' || sight === 'ghost') irons(f, y + bR, mz + .02, recZ0 + .02, { h: sight === 'ghost' ? .025 : .016 });
  else if (sight === 'bead') {
    // A shotgun's bead on the muzzle, over a vent rib when it has one.
    if (s.rib !== false) slab(f, 'vent rib', bR * .9, y + bR * .8, y + bR * 1.4, mz + .005, recZ0, ventP(metal));
    const beadY = y + bR * (s.rib !== false ? 1.43 : 1.02);
    rodZ(f, 'bead', 0, beadY, mz + .006, mz + .012, .0032, flatP(C.brass), 6);
  }
  else if (sight === 'carry') {
    slab(f, 'carry handle', recW * .5, top, top + .045, recZ0 + .01, recZ1 - .02, metal);
    slab(f, 'front sight post', .01, y, y + .07, hz0 - .03, hz0 - .015, metal);
  } else if (sight === 'scope') {
    const length = s.scopeLen ?? .3, center = recZ0 + recLen * .32;
    const front = center - length / 2;
    slab(f, 'optics mounting rail', recW * .62, topY - .004, topY + .007, Math.min(recZ0 + .006, front + length * .30), center + length * .22, railP(metal));
    scope(f, topY + .006, front, front + length, { r: s.scopeR ?? .016 });
  }
  else if (sight === 'dot') {
    const sightZ = compactPDW ? recZ0 - .008 : recZ0 + recLen * .4;
    slab(f, 'optic mount', recW * .67, compactPDW ? top * .4 : topY - .004, topY + .01, sightZ - .035, sightZ + .035, polyP(furn));
    dot(f, topY + .008, sightZ);
    if (!bullpup) slab(f, 'front sight post', .008, y, y + bR * 2.5 + .02, hz0 + .01, hz0 + .02, C.black);
  }
  if (s.bipod) {
    const mountZ = hz0 + .04, low = y - bR * 2.5;
    slab(f, 'bipod attachment', recW * .72, low - .002, y - bR * .38, mountZ - .016, mountZ + .016, metal);
    bipod(f, low, mountZ, { len: Math.min(.22, (barrelZ1 - mz) * .5, mountZ - muzzleZ - .018) });
  }
  if (s.foregrip) {
    const z = bullpup ? recZ0 - .074 : hz0 + .045;
    const mount = y - bR * 2.45;
    slab(f, 'foregrip attachment', .032, mount - .008, y - bR * .3, z - .012, z + .041, polyP(furn));
    pistolGrip(f, mount + .002, z, { h: .074, d: .031, w: .026, rake: -.15, paint: C.black });
  }
  if (s.bayonet) { slab(f, 'bayonet', .004, y - bR * 3, y - bR, muzzleZ - .2, muzzleZ + .06, metalP(C.steel)); }
  if (s.cleaningRod) rodZ(f, 'ramrod', 0, y - bR * 2.6, muzzleZ + .01, recZ0, .0035, metal, 5);
  // Integral bayonets: the Mosin 44's folds along the right side, the SKS's under the barrel.
  if (s.sideBayonet) { rod(f, 'folded bayonet', [recW * .45, y - bR * 1.8, muzzleZ + .03], [recW * .45, y - bR * 1.8, muzzleZ + .33], .0045, C.steel, 4); slab(f, 'bayonet hinge', .012, y - .01, y + .01, muzzleZ + .02, muzzleZ + .04, metal); }
  if (s.underBayonet) { slab(f, 'folded bayonet', .006, y - bR * 3.4, y - bR * 2.2, muzzleZ + .04, muzzleZ + .32, metalP(C.steel)); slab(f, 'bayonet lug', .016, y - bR * 3.6, y - bR * .8, muzzleZ + .02, muzzleZ + .045, metal); }
  // Sights mounted off the usual place.
  if (s.offsetScope) { const sy = top + .01; rodZ(f, 'offset scope', -recW * .9, sy, recZ0 - .08, recZ0 + .1, .012, C.black, 10); box(f, 'offset scope mount', [-recW * .9, top - .01, recZ0 + .02, -.006, sy + .003, recZ0 + .05], C.black); }
  if (s.scoutScope) { const z0 = hz0 + .02; rodZ(f, 'scout scope', 0, top + .03, z0, z0 + .2, .014, C.black, 10); for (const z of [z0 + .05, z0 + .15]) slab(f, 'scope ring', .03, y + bR * .38, top + .03, z - .007, z + .007, C.black); }
  if (s.digitalScope) { box(f, 'digital scope', [-.022, top + .006, recZ0 - .05, .022, top + .055, recZ0 + .1], polyP(0x2b2f36), .006); slab(f, 'digital scope mount', .025, top - .005, top + .012, recZ0 + .012, recZ0 + .076, C.black); slab(f, 'scope screen', .03, top + .015, top + .048, recZ0 + .1, recZ0 + .103, glowP(C.glowBlue)); slab(f, 'scope lens', .03, top + .015, top + .048, recZ0 - .053, recZ0 - .05, flatP(0x1c2f45)); }
  // The obrez: a mace head on the cut-down butt, metal plates along the sides.
  if (s.mace) { const my = y - .045; rodZ(f, 'mace core', 0, my, buttZ - .045, buttZ, .018, C.gray, 8); for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; box(f, 'mace flange', [Math.cos(a) * .018 - .003, my + Math.sin(a) * .018 - .003, buttZ - .042, Math.cos(a) * .018 + .003, my + Math.sin(a) * .018 + .003, buttZ - .004], C.gray, .001); } }
  if (s.sidePlates) for (const x of [-recW * .55, recW * .55]) box(f, 'side plate', [x - .002, bottom + recH * .15, recZ0 + .01, x + .002, top - recH * .15, recZ1 + .02], metalP(C.gray), .001);
  // Machine guns: a carrying handle on the barrel, a heat shield over it.
  if (s.mgHandle) { rod(f, 'carry handle', [0, y + bR * .45, hz0 + .06], [0, top + .05, hz0 + .1], .006, C.black); rod(f, 'carry handle', [0, top + .05, hz0 + .1], [0, top + .05, hz0 + .2], .006, C.black); rod(f, 'carry handle', [0, top + .05, hz0 + .2], [0, y + bR * .45, hz0 + .24], .006, C.black); }
  if (s.heatShield) slab(f, 'heat shield', bR * 2.8, y + bR * .6, y + bR * 1.6, mz + .06, hz0 + .05, ventP(C.black));
  if (s.feedCover) slab(f, 'feed cover', recW * 1.02, top - .002, top + .014, recZ0 + .01, recZ0 + recLen * .7, metalP(shade(metal, 1.15)));
  // Muzzle-loader trim: the patch box lid on the butt, brass nose cap and butt plate.
  if (s.patchbox) { slab(f, 'patch box', recW * 1.22, stockY - .09, stockY - .05, buttZ - .16, buttZ - .05, flatP(C.brass)); slab(f, 'butt plate', recW * 1.2, stockY - .17, stockY, buttZ - .012, buttZ, flatP(C.brass)); }
  if (s.noseCap) slab(f, 'nose cap', recW, y - bR * 2.6, y + bR * .9, hz0 - .012, hz0, flatP(s.noseCap));
  if (s.tangSight) slab(f, 'tang sight', .006, top, top + .045, recZ1 - .01, recZ1 + .004, metal);
  // The M2: dual spade grips and a perforated barrel support at the front of the box.
  if (s.spadeGrips) { slab(f, 'back plate', recW * 1.1, bottom, top, buttZ - .03, buttZ - .012, metal); for (const yy of [top - .02, bottom + .03]) rod(f, 'spade grip', [0, yy, buttZ - .012], [0, yy, buttZ + .06], .014, gripP(C.black), 8); rod(f, 'spade grip', [0, top - .02, buttZ + .06], [0, bottom + .03, buttZ + .06], .006, C.black); }
  if (s.barrelSupport) rodZ(f, 'barrel support', 0, y, recZ0 - .2, recZ0, bR * 2.6, ventP(metal), 10);
  // Shotgun magazines beyond the single tube: twin tubes (KSG, DP-12), three (Tavor TS12), a revolver cylinder.
  if (s.twinTubes) for (const x of [-bR * 1.15, bR * 1.15]) tubeMag(f, y - bR * 2.3, hz0 + .02, recZ0 + (bullpup ? .1 : 0), bR * 1.05, metal);
  if (s.tripleTubes) for (const a of [0, 1, 2]) { const ang = (a / 3) * Math.PI * 2 + Math.PI / 2; rodZ(f, 'magazine tube', Math.cos(ang) * bR * 2, y - bR * 3.2 + Math.sin(ang) * bR * 2, hz0 + .02, recZ0 + .12, bR, polyP(furn), 8); }
  if (s.revCyl) rodZ(f, 'cylinder', 0, y - bR * .8, recZ0 + recLen * .12, recZ0 + recLen * .72, Math.max(bR * 3.4, recH * .62), layers(metalP(metal), (ctx, x, yy, w, h) => { for (let i = 0; i < 6; i++) fill(ctx, x + Math.round(((i + .5) / 6) * w), yy + 2, 1, h - 4, shade(metal, .5)); }), 6);
  // A magazine through the pistol grip (MAC-10, Luty).
  if (s.gripMag) boxMag(f, bottom - (s.gripLen ?? .1) * .9, tz + .012, { len: s.gripMag, d: .034, w: recW * .7, paint: C.black });
  // The Browning Auto-5's humpbacked receiver.
  if (s.humpback) profile(f, 'humpback', [[top, recZ0 + recLen * .2], [top, recZ1], [top + .025, recZ0 + recLen * .45], [top + .025, recZ1 - .01]], recW * .98, metalP(metal));
  // The trench gun's wooden heat shield and its 17-inch sword bayonet.
  if (s.woodShield) slab(f, 'heat shield', bR * 2.8, y - bR * .2, y + bR * 1.6, mz + .02, hz0 - .01, layers(woodP(C.wood), (ctx, x, yy, w, h) => { for (let i = 3; i < w; i += 6) fill(ctx, x + i, yy, 2, h, 0x2a1a10); }));
  if (s.swordBayonet) { slab(f, 'sword bayonet', .005, y - bR * 2.8, y - bR * .6, muzzleZ - .43, muzzleZ + .04, metalP(C.steel)); slab(f, 'bayonet hilt', .02, y - bR * 3.2, y - bR * .2, muzzleZ + .04, muzzleZ + .1, woodP(C.walnut)); }
  if (s.pumpSling) rod(f, 'pump strap', [0, y - bR * 3.5, hz0 + .05], [0, y - bR * 6, hz0 + .1], .005, flatP(C.black));
  if (s.bands) for (const z of s.bands) slab(f, 'barrel band', recW * 1.02, y - bR * 2.8, y + bR * 1.3, z - .006, z + .006, metal);
  if (s.swivels) { swivel(f, hand === 'none' ? y - bR * .74 : y - bR * 2.5, hz0 + .05); swivel(f, stockY - .1, buttZ - .08); }
  s.extra?.(f, { y, bR, top, bottom, recZ0, recZ1, mz, muzzleZ, buttZ, hz0, recW, recH, metal, furn });
  return lay(f);
}

/**
 * A derringer: barrels stacked over a small frame, a spur trigger without a guard, a short
 * bird's-head grip. `pipe`: crude pipe barrels hose-clamped to a wooden handle (2-shot special).
 */
export function derringer(p, s) {
  const f = frame(p, s.id);
  const L = s.L, metal = s.metal ?? C.stainless, gh = s.gripH ?? Math.min(.09, L * .5);
  const back = L / 2, front = -L / 2, bl = L - gh * .55 - .02;
  const bR = s.barrelR ?? .009;
  for (const y of [0, -bR * 2.1]) rodZ(f, 'barrel', 0, y, front, front + bl, bR, s.pipe ? C.pipe : metal, 8);
  if (s.pipe) for (const z of [front + bl * .3, front + bl * .75]) slab(f, 'hose clamp', bR * 2.6, -bR * 3.3, bR * 1.2, z - .005, z + .005, flatP(C.steel));
  box(f, 'frame', [-.011, -bR * 3.4, front + bl - .02, .011, bR * 1.1, back - gh * .45], metal, .003);
  hammer(f, bR * .9, front + bl + .012, { paint: metal, size: .7 });
  profile(f, 'grip', [[-bR * 3, back - gh * .55], [-bR * 3, back - gh * .2], [-bR * 3 - gh * .75, back - .005], [-bR * 3 - gh * .8, back - gh * .3]], .026, s.pipe ? woodP(C.wood) : gripP(s.grip ?? C.rubber));
  profile(f, 'spur trigger', [[-bR * 3.3, back - gh * .62], [-bR * 3.3, back - gh * .56], [-bR * 3.3 - .015, back - gh * .58]], .005, metal);
  return lay(f);
}

/** The Mauser C96: magazine ahead of the trigger, a long barrel, the round "broom handle" grip. */
export function c96(p, s) {
  const f = frame(p, s.id);
  const L = s.L, front = -L / 2, back = L / 2, metal = C.blued;
  rodZ(f, 'barrel', 0, 0, front, front + L * .42, .008, metal, 8, .01);
  box(f, 'receiver', [-.013, -.018, front + L * .42, .013, .014, back - .02], metalP(metal), .003);
  rodZ(f, 'bolt', 0, .006, back - .06, back - .006, .007, gripP(metal), 8);
  hammer(f, .004, back - .008, { paint: metal, size: .7 });
  slab(f, 'tangent sight', .012, .014, .024, front + L * .4, front + L * .48, metal);
  slab(f, 'front sight', .004, .008, .018, front + .004, front + .012, metal);
  box(f, 'magazine', [-.014, -.048, front + L * .44, .014, -.016, front + L * .58], metalP(metal), .003);
  trigger(f, front + L * .62, -.018, { metal, len: .05, drop: .028 });
  // The broom handle: a round wooden grip, grooved, with the red 9 burned into it.
  const gz = back - .05;
  profile(f, 'grip', [[-.016, gz], [-.016, gz + .036], [-.11, gz + .02], [-.11, gz + .052]], .03, layers(woodP(C.walnut), (ctx, x, y, w, h) => { for (let j = 2; j < h; j += 4) fill(ctx, x, y + j, w, 1, shade(C.walnut, .65)); fill(ctx, x + Math.round(w * .35), y + Math.round(h * .3), Math.max(2, Math.round(w * .3)), Math.max(3, Math.round(h * .35)), C.red); }));
  slab(f, 'lanyard ring', .004, -.122, -.11, gz + .03, gz + .045, metal);
  return lay(f);
}

/** A flintlock pistol: wooden full stock to near the muzzle, lock, ramrod, a curved butt with a cap. */
export function flintPistol(p, s) {
  const f = frame(p, s.id);
  const L = s.L, front = -L / 2, back = L / 2, metal = s.metal ?? C.steel;
  rodZ(f, 'barrel', 0, 0, front, front + L * .6, .009, metal, 8, .011);
  profile(f, 'stock', [[-.006, front + .03], [-.018, front + .03], [-.006, front + L * .62], [-.03, front + L * .62]], .026, woodP(C.walnut));
  rodZ(f, 'ramrod', 0, -.016, front + .02, front + L * .5, .003, woodP(C.birch), 5);
  slab(f, 'lock plate', .004, -.016, .008, front + L * .5, front + L * .68, metalP(metal));
  profile(f, 'cock', [[.004, front + L * .66], [.03, front + L * .63], [.036, front + L * .655], [.01, front + L * .68]], .006, metal);
  slab(f, 'frizzen', .008, .002, .028, front + L * .55, front + L * .565, metal);
  // The butt curves down to a brass cap; brass inlay along it (the decoration).
  profile(f, 'butt', [[-.004, front + L * .6], [-.034, front + L * .62], [-.07, back - .02], [-.1, back - .045], [-.02, front + L * .72]], .03, layers(woodP(C.walnut), (ctx, x, y, w, h) => { for (let i = 2; i < w; i += 6) fill(ctx, x + i, y + 2, 2, h - 4, C.brass); }));
  slab(f, 'butt cap', .034, -.105, -.065, back - .03, back, flatP(C.brass));
  trigger(f, front + L * .66, -.026, { metal: C.brass, len: .04, drop: .022 });
  for (const z of [front + .035, front + L * .3]) slab(f, 'barrel band', .03, -.02, .012, z - .004, z + .004, flatP(C.brass));
  return lay(f);
}

/** A flare gun: a fat plastic barrel that breaks open, a chunky grip, bright orange. */
export function flaregun(p, s) {
  const f = frame(p, s.id);
  const L = s.L, front = -L / 2, back = L / 2, body = s.body ?? C.orange;
  rodZ(f, 'barrel', 0, 0, front, front + L * .62, .019, polyP(body), 10);
  box(f, 'frame', [-.016, -.022, front + L * .55, .016, .018, back - .02], polyP(body), .004);
  hammer(f, .008, back - .02, { paint: C.black, size: .8 });
  profile(f, 'grip', [[-.018, back - .06], [-.018, back - .02], [-.11, back - .005], [-.11, back - .045]], .03, gripP(body));
  trigger(f, back - .07, -.022, { metal: body, len: .05, drop: .03 });
  return lay(f);
}

/**
 * A launcher tube: rocket launchers and recoilless rifles. s.tubeR, s.color; s.venturi (a flared
 * rear nozzle), s.grips (front and rear grips under the tube), s.sightBox, s.bands, s.tubes (a
 * 2×2 box of tubes, the M202), s.pipe (an improvised launcher: steel pipe with a pilot light,
 * batteries and a circuit board).
 */
export function launcher(p, s) {
  const f = frame(p, s.id, { upright: s.upright });
  const L = s.L, front = -L / 2, back = L / 2, r = s.tubeR ?? .045, col = s.color ?? C.od;
  const P = s.pipe ? metalP(C.pipe) : polyP(col);
  if (s.tubes) {
    // A box of tubes: 2 × 2 (the M202) or s.grid = [columns, rows].
    const [nx, ny] = s.grid ?? [2, 2];
    box(f, 'launcher box', [-r * nx * 1.05, -r * ny * 1.05, front, r * nx * 1.05, r * ny * 1.05, back], polyP(col), .01);
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) rodZ(f, 'tube mouth', (i - (nx - 1) / 2) * r * 2, (j - (ny - 1) / 2) * r * 2, front - .004, front + .002, r * .85, flatP(0x101010), 10);
  } else {
    rodZ(f, 'tube', 0, 0, front + (s.venturi ? .12 : 0), back - (s.venturi ? .08 : 0), r, P, 12);
    rodZ(f, 'muzzle', 0, 0, front - .002, front + .003, r * .82, flatP(0x101010), 12);
    if (s.venturi) { rodZ(f, 'venturi', 0, 0, back - .1, back, r * 1.15, metalP(C.gray), 12, r * 1.4); rodZ(f, 'front tube', 0, 0, front, front + .12, r * 1.08, metalP(C.gray), 12); }
    for (const z of s.bands ?? [front + .02, back - .02]) rodZ(f, 'end cap', 0, 0, z - .015, z + .015, r * 1.08, polyP(shade(col, .75)), 12);
  }
  if (s.grips !== false) {
    pistolGrip(f, -r, front + L * .38, { h: .1, d: .04, w: .03, paint: C.black });
    trigger(f, front + L * .37, -r, { metal: C.black, len: .05, drop: .03 });
    if (s.grips === 2 || s.venturi) pistolGrip(f, -r * .89, front + L * .2, { h: .09, d: .035, w: .028, paint: C.black });
  }
  if (s.sightBox) box(f, 'sight', [-r * .7 - .03, r * .6, front + L * .32, -r * .7 + .01, r + .05, front + L * .45], polyP(C.black), .004);
  if (s.shoulder) slab(f, 'shoulder rest', r * 1.6, -r * 1.6, -r * .4, back - L * .3, back - L * .18, polyP(C.black));
  if (s.pipe) {
    slab(f, 'pilot light', .02, r * .87, r + .03, front + L * .55, front + L * .6, flatP(C.brass));
    box(f, 'batteries', [-.03, -r - .05, front + L * .58, .03, -r * .86, front + L * .72], polyP(0x2a5a9a), .004);
    box(f, 'circuit board', [r * .5, -.02, front + L * .62, r * .5 + .004, .03, front + L * .72], flatP(0x2a6a3a), .001);
  }
  return lay(f);
}

/** A grenade launcher: fat short barrel. s.kind: 'm79' (break-action, wooden stock), 'm320' (side-swing with a stock), 'under' (an underbarrel module), 'mgl' (revolving cylinder), 'crude' (an M203 bolted to a stock). */
export function grenade(p, s) {
  const f = frame(p, s.id);
  const L = s.L, front = -L / 2, back = L / 2, r = s.boreR ?? .024, col = s.color ?? C.black;
  const bl = s.kind === 'under' ? L : s.B ?? L * .5;
  rodZ(f, 'barrel', 0, 0, front, front + bl, r, polyP(s.barrelHex ?? (s.kind === 'm79' ? C.park : col)), 10);
  rodZ(f, 'bore', 0, 0, front - .002, front + .002, r * .8, flatP(0x101010), 10);
  if (s.kind === 'under') {
    slab(f, 'mount', .03, r * .6, r * 1.5, front + .02, front + bl - .02, railP(C.black));
    pistolGrip(f, -r, front + bl - .05, { h: .08, d: .035, w: .028, paint: col });
    trigger(f, front + bl - .055, -r, { metal: col, len: .045, drop: .028 });
    return lay(f);
  }
  if (s.kind === 'mgl') {
    discX(f, 'cylinder', [0, -.01, front + bl + .07], .07, .14, metalP(C.park), 6);
    for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; rodZ(f, 'chamber', Math.cos(a) * .045, -.01 + Math.sin(a) * .045, front + bl, front + bl + .14, .022, metalP(C.park), 8); }
    slab(f, 'frame', .03, .05, .07, front + bl - .02, back - .2, C.black);
    arStock(f, .02, back - .22, { len: .21, paint: polyP(C.black) });
    pistolGrip(f, -.06, back - .26, { h: .09, d: .04, w: .03, paint: C.black });
    trigger(f, back - .27, -.06, { metal: C.black });
    pistolGrip(f, -r * .87, front + .06, { h: .08, d: .035, w: .03, paint: C.black });
    slab(f, 'optic saddle', .025, .064, .078, front + bl - .01, front + bl + .055, C.black);
    dot(f, .074, front + bl + .02, {});
    return lay(f);
  }
  box(f, 'receiver', [-.022, -r * 1.1, front + bl, .022, r * 1.1, front + bl + .08], metalP(C.park), .004);
  if (s.kind === 'm79') {
    rifleStock(f, 0, front + bl + .08, back - .014, { paint: C.wood, w: .042, h0: .045, h1: .12, drop: .02 });
    profile(f, 'forend', [[-r * .6, front + bl * .45], [-r - .02, front + bl * .45], [-r * .6, front + bl], [-r - .02, front + bl]], .045, woodP(C.wood));
    slab(f, 'leaf sight', .026, r, r + .045, front + bl * .55, front + bl * .62, C.park);
    trigger(f, front + bl + .05, -r, { metal: C.park });
  } else {
    if (s.kind === 'crude') rifleStock(f, 0, front + bl + .08, back - .014, { paint: C.wood, w: .04, h0: .04, h1: .11, drop: .025 });
    else arStock(f, .005, front + bl + .08, { len: back - .012 - (front + bl + .08), paint: polyP(col) });
    pistolGrip(f, -r, front + bl + .02, { h: .09, d: .038, w: .03, paint: col });
    trigger(f, front + bl + .01, -r, { metal: col });
    slab(f, 'sight', .006, r, r + .035, front + bl * .6, front + bl * .66, col);
    // The FSP's magwell takes a massive box of 40 mm grenades.
    if (s.bigMag) box(f, 'grenade magazine', [-.03, -r - .16, front + bl - .1, .03, -r, front + bl - .01], polyP(C.black), .006);
  }
  return lay(f);
}

/** Rotating barrels: s.n barrels round an axis, a motor or drive at the back, a feed. s.kind: 'minigun' | 'shotgun' (cloth belts) | 'laser'. */
export function gatling(p, s) {
  const f = frame(p, s.id);
  const L = s.L, front = -L / 2, back = L / 2, n = s.n ?? 6, R = s.ringR ?? .03, br = s.barrelR ?? .009;
  const laser = s.kind === 'laser', recZ0 = back - L * .32;
  for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2; rodZ(f, 'barrel', Math.cos(a) * R, Math.sin(a) * R, front, recZ0, br, laser ? metalP(C.white) : metalP(s.metal ?? C.black), 8); }
  for (const z of [front + .04, front + (recZ0 - front) * .5]) rodZ(f, 'barrel clamp', 0, 0, z - .012, z + .012, R + br * 1.6, metalP(C.gray), 10);
  if (laser) for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2; rodZ(f, 'emitter', Math.cos(a) * R, Math.sin(a) * R, front - .004, front, br * .8, glowP(s.glow ?? C.glowRed), 8); }
  rodZ(f, 'rotor housing', 0, 0, recZ0, recZ0 + .1, R + br * 2.2, metalP(s.body ?? C.park), 10);
  box(f, 'receiver', [-.05, -.06, recZ0 + .1, .05, .06, back - .03], metalP(s.body ?? C.park), .008);
  rodZ(f, 'motor', .06, -.02, recZ0 + .12, recZ0 + .24, .03, metalP(C.gray), 10);
  if (s.kind === 'shotgun') { slab(f, 'cloth belt', .05, -.07, -.06, recZ0 + .08, recZ0 + .2, layers(flatP(0xa89a78), (ctx, x, y, w, h) => { for (let j = 0; j < h; j += 4) fill(ctx, x, y + j, w, 2, 0xb83a2a); })); rod(f, 'drive belt', [.06, .02, recZ0 + .2], [.03, .04, recZ0 + .02], .006, C.rubber); }
  else if (!laser) { rod(f, 'feed chute', [-.04, -.04, recZ0 + .12], [-.1, -.12, recZ0 + .02], .018, metalP(C.black)); }
  else { rod(f, 'coolant line', [.05, .05, recZ0 + .1], [.03, .03, front + .1], .006, flatP(0x3a6aa0)); box(f, 'power coupling', [-.04, -.09, back - .12, .04, -.06, back - .04], metalP(C.gray), .004); }
  if (s.handles !== false) { slab(f, 'handle bar', .12, .04, .055, back - .05, back - .035, C.black); for (const x of [-.06, .06]) rod(f, 'spade handle', [x, .05, back - .04], [x, -.06, back], .012, gripP(C.black)); }
  if (s.crudeMount) box(f, 'mounting plate', [-.07, -.1, recZ0 + .1, .07, -.08, back - .05], metalP(C.rust), .003);
  return lay(f);
}

/** A bow, strung, lying flat. s.kind: 'long' | 'recurve' | 'compound' | 'self' | 'reflex'; s.wood, s.riser. */
export function bow(p, s) {
  const f = frame(p, s.id);
  const H = s.L, half = H / 2, col = s.color ?? C.wood, P = s.glass ? polyP(col) : woodP(col);
  const deep = s.kind === 'compound' ? .06 : s.kind === 'long' || s.kind === 'self' ? .1 : .085;
  const t = s.thick ?? (s.kind === 'long' ? .022 : .018);
  const asym = s.asym ?? 0;
  // Limbs: the bow's back toward +y; the string runs straight between the tips at y = 0.
  const tipY = s.kind === 'recurve' || s.kind === 'reflex' ? -.01 : 0;
  // Recurves: the limbs bow back toward the archer, then the tips curl away again (an S at each end).
  const pts = s.kind === 'recurve' || s.kind === 'reflex'
    ? [[deep * .35, -half], [tipY + .01, -half * .9], [deep * .55, -half * .62], [deep, -half * .28], [deep, half * .28], [deep * .55, half * .62], [tipY + .01, half * .9], [deep * .35, half]]
    : [[0, -half], [deep * .7, -half * .6], [deep, -half * .15 + asym], [deep, half * .15 + asym], [deep * .7, half * .6], [0, half]];
  if (s.kind === 'compound') {
    box(f, 'riser', [-.016, deep - .02, -.32, .016, deep + .05, .32], polyP(s.riser ?? C.black), .006);
    for (const sg of [-1, 1]) {
      bend(f, 'limb', [[deep + .02, sg * .3], [deep * .4, sg * (half - .1)], [.02, sg * (half - .05)]], .03, .016, polyP(col));
      discX(f, 'cam', [0, .02, sg * (half - .04)], .05, .02, metalP(C.gray), 10);
    }
    rodZ(f, 'string', 0, 0, -half + .04, half - .04, .0025, flatP(C.cord), 4);
    rodZ(f, 'cable', .008, .025, -half + .05, half - .05, .002, flatP(C.cord), 4);
    slab(f, 'grip', .03, deep + .05, deep + .1, -.05, .05, gripP(C.black));
    slab(f, 'arrow rest', .02, deep - .03, deep, -.08, -.05, C.gray);
    return lay(f);
  }
  bend(f, 'limb', pts, t * 1.4, t, P);
  slab(f, 'grip', t * 1.8, deep - t * .5, deep + t * 1.6, -.06 + asym, .06 + asym, s.gripWrap ?? woodP(shade(col, .75)));
  if (s.riser) slab(f, 'riser', t * 1.6, deep - t, deep + t * 1.4, -.2, .2, polyP(s.riser));
  const recurved = s.kind === 'recurve' || s.kind === 'reflex', nockZ = recurved ? half * .9 : half;
  for (const sg of [-1, 1]) slab(f, 'nock', t * 1.5, tipY, tipY + .03, sg * nockZ - .012, sg * nockZ + .012, flatP(s.nock ?? C.bone));
  rodZ(f, 'string', 0, tipY + .015, -nockZ + .01, nockZ - .01, .002, flatP(C.cord), 4);
  return lay(f);
}

/** A takedown bow, broken down: two limbs and the riser bundled side by side. */
export function bowBundle(p, s) {
  const f = frame(p, s.id);
  const L = s.L;
  box(f, 'riser', [-.016, 0, -L / 2, .016, .05, L / 2 - .02], polyP(C.black), .006);
  for (const y of [.06, .1]) bend(f, 'limb', [[y, -L / 2 + .02], [y + .02, 0], [y, L / 2]], .03, .012, polyP(s.color ?? C.od));
  rodZ(f, 'coiled string', 0, .03, -.05, .05, .02, flatP(C.cord), 8);
  for (const z of [-L * .31, L * .31]) {
    for (const x of [-.015, .015]) box(f, 'bundle strap side', [x - .004, .032, z - .014, x + .004, .12, z + .014], polyP(C.od));
    slab(f, 'bundle strap end', .037, .117, .124, z - .014, z + .014, polyP(C.od));
  }
  return lay(f);
}

/** A crossbow: stock, prod (or cams), string. s.kind: 'composite' | 'compound' | 'pistol' | 'heavy' | 'repeating' | 'bullet'. */
export function xbow(p, s) {
  // Crossbows stand on the ground as the library's wooden crossbow does: prod flat, tiller upright.
  const f = frame(p, s.id, { upright: true });
  const L = s.L, front = -L / 2, back = L / 2, col = s.color ?? C.wood;
  const span = s.span ?? L * .75, P = s.kind === 'compound' ? polyP(C.black) : woodP(col);
  const pistol = s.kind === 'pistol';
  // Stock (tiller) along z; the prod across x at the front, lying flat (its span along x).
  slab(f, 'tiller', .045, -.02, .02, front + .02, back - (pistol ? .042 : .28), P);
  if (pistol) pistolGrip(f, -.017, back - .08, { h: .1, d: .04, w: .03, paint: woodP(col) });
  else profile(f, 'butt', [[.02, back - .3], [-.02, back - .3], [.03, back], [-.1, back]], .04, P);
  const py = .028;
  if (s.kind === 'compound') {
    for (const sg of [-1, 1]) { rod(f, 'limb', [sg * .03, py, front + .06], [sg * span / 2, py, front + .14], .01, polyP(C.black)); discY(f, 'cam', [sg * span / 2, py, front + .15], .025, .02, metalP(C.gray), 10); }
    slab(f, 'rail', .02, .02, .03, front + .02, back - .3, railP(C.gray));
  } else {
    const limb = s.kind === 'composite' ? layers(woodP(col), (ctx, x, y, w, h) => { for (let i = 3; i < w; i += 7) fill(ctx, x + i, y, 2, h, C.bone); }) : s.kind === 'heavy' ? metalP(C.steel) : woodP(shade(col, .85));
    for (const sg of [-1, 1]) { rod(f, 'prod', [0, py, front + .04], [sg * span / 2 * .55, py, front + .05], .014, limb); rod(f, 'prod', [sg * span / 2 * .55, py, front + .05], [sg * span / 2, py, front + .1], .01, limb); }
    slab(f, 'prod lashing', .05, -.025, .04, front + .025, front + .06, flatP(C.cord));
  }
  const tip = (sg) => [sg * span / 2, py, front + .1];
  for (const sg of [-1, 1]) rod(f, 'string', tip(sg), [0, py, front + L * .42], .002, flatP(C.cord), 4);
  if (s.kind === 'bullet') slab(f, 'stone pouch', .03, py - .01, py + .012, front + L * .42 - .01, front + L * .42 + .02, flatP(C.hide));
  slab(f, 'nut', .03, .02, .036, front + L * .42, front + L * .46, woodP(shade(col, .7)));
  trigger(f, front + L * .52, -.02, { metal: C.steel, guard: s.kind === 'compound' || pistol });
  if (s.kind === 'heavy') { discX(f, 'windlass', [0, .02, back - .08], .045, .1, metalP(C.steel), 8); rod(f, 'crank handle', [.046, .02, back - .08], [.06, .08, back - .05], .006, C.steel); }
  if (s.kind === 'repeating') { box(f, 'bolt magazine', [-.02, .03, front + .12, .02, .09, front + L * .55], woodP(shade(col, .9)), .004); rod(f, 'cocking lever', [0, .09, front + L * .5], [0, -.04, back - .2], .009, woodP(col)); }
  if (s.cockingRope) rodZ(f, 'cocking rope', .023, .0, back - .285, back - .18, .006, flatP(C.cord), 6);
  return lay(f);
}

/** Slings and slingshots. s.kind: 'sling' (a coiled leather sling), 'staff' (a staff with the sling at its head), 'slingshot', 'wrist' (with a wrist brace), 'atlatl'. */
export function slinger(p, s) {
  const f = frame(p, s.id);
  const L = s.L;
  if (s.kind === 'sling') {
    // Coiled for carrying: two loops of cord round the leather pouch.
    const R = L * .42;
    for (const rr of [R, R * .82]) for (let k = 0; k < 10; k++) { const a0 = (k / 10) * Math.PI * 2, a1 = ((k + 1) / 10) * Math.PI * 2; rod(f, 'cord', [0, Math.sin(a0) * rr, Math.cos(a0) * rr], [0, Math.sin(a1) * rr, Math.cos(a1) * rr], .004, flatP(C.cord), 5); }
    box(f, 'pouch', [-.012, -R * .55, -R * .72, .012, R * .55, R * .72], flatP(C.hide), .003);
    slab(f, 'finger loop', .006, R * .8, R * 1.2, -.006, .006, flatP(C.cord));
    return lay(f);
  }
  if (s.kind === 'staff') {
    rodZ(f, 'staff', 0, 0, -L / 2, L / 2, .014, woodP(C.wood), 8);
    rod(f, 'sling cord', [0, .01, -L / 2 + .02], [0, .06, -L / 2 + .2], .0025, flatP(C.cord), 4);
    box(f, 'pouch', [-.012, .05, -L / 2 + .18, .012, .07, -L / 2 + .26], flatP(C.hide), .002);
    return lay(f);
  }
  if (s.kind === 'atlatl') {
    slab(f, 'board', .045, -.012, .012, -L / 2, L / 2 - .08, woodP(C.wood));
    profile(f, 'hook', [[.006, -L / 2], [.03, -L / 2 + .004], [.03, -L / 2 + .02], [.006, -L / 2 + .03]], .012, woodP(shade(C.wood, .8)));
    for (const x of [-.02, .02]) slab(f, 'finger loop', .006, -.012, .012, L / 2 - .1 + x, L / 2 - .08 + x, flatP(C.cord));
    slab(f, 'grip wrap', .03, -.009, .009, L / 2 - .12, L / 2, flatP(C.hide));
    return lay(f);
  }
  // Slingshots: a fork (wood, or a metal frame with a wrist brace), the band, the pouch.
  const wrist = s.kind === 'wrist', P = wrist ? metalP(C.black) : woodP(C.wood);
  const H = wrist ? L * .62 : L, fork = H * .45, handle = H - fork;
  const off = wrist ? -(L - H) / 2 : 0;
  rodZ(f, 'handle', 0, 0, off + H / 2 - handle, off + H / 2, wrist ? .012 : .014, wrist ? gripP(C.black) : P, 8);
  for (const sg of [-1, 1]) { rod(f, 'fork', [0, 0, off + H / 2 - handle], [0, sg * fork * .45, off - H / 2 + .01], wrist ? .006 : .011, P, 6); rod(f, 'band', [0, sg * fork * .45, off - H / 2 + .015], [0, sg * .012, off - H / 2 + fork * .9], .0035, flatP(wrist ? 0x3a7a3a : 0xc8a070), 4); }
  box(f, 'pouch', [-.006, -.015, off - H / 2 + fork * .85, .006, .015, off - H / 2 + fork * 1.05], flatP(C.hide), .002);
  if (wrist) { rod(f, 'wrist brace', [0, 0, off + H / 2 - .01], [0, 0, L / 2 - .02], .006, metalP(C.black), 6); slab(f, 'brace pad', .05, -.012, .012, L / 2 - .05, L / 2, flatP(C.rubber)); }
  return lay(f);
}

/** A speargun: a barrel (rail or tube), a spear on top, rubber bands (or a pump). */
export function speargun(p, s) {
  const f = frame(p, s.id);
  const L = s.L, front = -L / 2, back = L / 2;
  const tubeR = s.pneumatic ? .026 : .024;
  rodZ(f, 'barrel', 0, 0, front + .05, back - .16, tubeR, s.pneumatic ? metalP(C.alu) : woodP(s.wood ?? C.wood), s.pneumatic ? 10 : 6);
  rodZ(f, 'spear', 0, tubeR + .006, front, back - .2, .0035, metalP(C.stainless), 6);
  profile(f, 'spear tip', [[tubeR + .006, front - .03], [tubeR + .016, front + .01], [tubeR - .004, front + .01]], .004, metalP(C.stainless));
  for (let k = 0; k < (s.bands ?? (s.pneumatic ? 0 : 1)); k++) {
    const x = .012 + k * .008;
    for (const sg of [-1, 1]) rod(f, 'rubber band', [sg * x, 0, front + .05], [sg * x * .3, tubeR + .008, front + L * .45 + k * .05], .006, flatP(0x2a5a8a), 6);
  }
  slab(f, 'muzzle head', .04, -tubeR, tubeR + .01, front + .04, front + .07, polyP(C.black));
  rodZ(f, 'butt', 0, 0, back - .16, back, tubeR * .9, polyP(C.black), 8);
  pistolGrip(f, -tubeR, back - .14, { h: .1, d: .038, w: .03, paint: C.black });
  trigger(f, back - .15, -tubeR, { metal: C.black });
  if (s.pneumatic) {
    rodZ(f, 'hand pump', 0, -tubeR - .03, front + .1, front + .4, .012, metalP(C.gray), 8);
    for (const z of [front + .14, front + .34]) slab(f, 'pump storage clip', .023, -tubeR - .026, -tubeR + .009, z - .009, z + .009, polyP(C.black));
    slab(f, 'pump handle', .05, -tubeR - .05, -tubeR - .015, front + .4, front + .42, C.black);
  }
  return lay(f);
}

/**
 * Energy and exotic weapons: a sleek body over the emitter. s.kind: 'laser' (Aerial Labs: white
 * body, red lens), 'emp' (coils on the barrel), 'radar' (HM12: a radar-gun head on a white
 * sheet-metal frame), 'rail' (G80: two rails along the barrel), 'coil' (homemade: copper coils on
 * a rail, a UPS lead), 'pistol' (V29), 'bone' (boneclad chem rifle: bone and plastic, LEDs, tubes
 * hanging), 'plasma' (Exodii Caotel: battered, a glowing chamber), 'mech' (RMES: long, white).
 */
export function energy(p, s) {
  const f = frame(p, s.id);
  const L = s.L, front = -L / 2, back = L / 2, body = s.body ?? C.white, glow = s.glow ?? C.glowRed;
  const k = s.kind;
  if (k === 'pistol') {
    box(f, 'body', [-.018, -.022, front + .02, .018, .025, back - .01], polyP(body), .006);
    rodZ(f, 'emitter', 0, 0, front, front + .03, .012, metalP(C.gray), 10);
    rodZ(f, 'lens', 0, 0, front - .002, front, .009, glowP(glow), 10);
    slab(f, 'energy cells', .039, .005, .015, front + .06, back - .04, glowP(glow));
    pistolGrip(f, -.022, back - .065, { h: .1, d: .045, w: .034, paint: C.black });
    trigger(f, back - .075, -.022, { metal: polyP(body) });
    return lay(f);
  }
  if (k === 'radar') {
    // A rectangular frame of white sheet metal, the radar-gun head on top of it.
    for (const y of [-.05, .03]) slab(f, 'frame rail', .03, y, y + .012, front + .1, back - .02, metalP(C.white));
    for (const z of [front + .1, back - .02]) slab(f, 'frame end', .03, -.05, .042, z - .012, z, metalP(C.white));
    box(f, 'radar head', [-.05, .042, front, .05, .13, front + .28], polyP(0xc8ccd0), .01);
    rodZ(f, 'dish', 0, .086, front - .02, front, .05, glowP(C.glowBlue), 12);
    pistolGrip(f, -.05, back - .2, { h: .1, d: .04, w: .03, paint: C.black });
    trigger(f, back - .21, -.05, { metal: C.white });
    return lay(f);
  }
  if (k === 'coil') {
    slab(f, 'rail', .02, -.01, .01, front, back - .25, metalP(C.steel));
    for (let i = 0; i < 6; i++) { const z = front + .04 + i * .07; rodZ(f, 'coil', 0, .018, z, z + .05, .024, layers(flatP(C.copper), (ctx, x, y, w, h) => { for (let j = 0; j < h; j += 2) fill(ctx, x, y + j, w, 1, 0x7a4424); }), 10); }
    rodZ(f, 'bore tube', 0, .018, front, front + .48, .008, metalP(C.gray), 8);
    box(f, 'capacitor box', [-.03, -.04, back - .3, .03, .04, back - .16], metalP(C.gray), .004);
    rod(f, 'UPS lead', [.03, -.02, back - .2], [.06, -.08, back - .05], .004, flatP(C.black));
    rifleStock(f, .02, back - .16, back - .012, { paint: C.wood, w: .036, h1: .1 });
    pistolGrip(f, -.04, back - .22, { h: .09, d: .035, w: .028, paint: C.black });
    return lay(f);
  }
  if (k === 'bone') {
    box(f, 'bone body', [-.035, -.05, front + .1, .035, .05, back - .2], layers(flatP(C.bone), (ctx, x, y, w, h) => { for (let i = 2; i < w; i += 9) fill(ctx, x + i, y, 1, h, 0xa89878); }), .01);
    box(f, 'barrel', [-.022, -.022, front, .022, .025, front + .12], flatP(0x4a4a48), .005);
    for (let i = 0; i < 6; i++) slab(f, 'LED', .046, .016, .024, front + .02 + i * .05, front + .035 + i * .05, glowP([C.glowRed, C.glowGreen, C.glowBlue][i % 3]));
    for (const [x, len] of [[-.02, .12], [.0, .18], [.02, .09]]) rod(f, 'dangling tube', [x, -.05, back - .24], [x + .01, -.05 - len, back - .2], .005, flatP(0x8a5a5a), 5);
    profile(f, 'stock', [[.03, back - .2], [-.04, back - .2], [.02, back], [-.08, back]], .05, flatP(C.bone));
    pistolGrip(f, -.05, back - .26, { h: .09, d: .04, w: .03, paint: 0x5a5a58 });
    box(f, 'battery socket', [-.02, -.07, back - .34, .02, -.05, back - .28], flatP(0x2a2a2a), .003);
    return lay(f);
  }
  if (k === 'plasma') {
    box(f, 'casing', [-.04, -.05, front + .18, .04, .06, back - .25], metalP(0x4a4e46), .01);
    rodZ(f, 'emitter', 0, .005, front, front + .2, .025, metalP(C.gray), 8, .035);
    rodZ(f, 'plasma chamber', 0, .005, front + .22, front + .4, .034, glowP(s.glow ?? 0x8af0ff), 10);
    slab(f, 'patch plate', .084, .02, .055, front + .45, front + .55, metalP(C.rust));
    profile(f, 'stock', [[.04, back - .25], [-.05, back - .25], [.03, back], [-.09, back]], .045, metalP(0x3a3e38));
    pistolGrip(f, -.05, back - .3, { h: .1, d: .04, w: .034, paint: 0x3a3e38 });
    if (s.fan) for (const sg of [-1, 1]) rod(f, 'fan vane', [0, .005, front + .02], [sg * .05, .005, front - .03], .006, metalP(C.gray));
    return lay(f);
  }
  // Rifles: laser, emp, rail, mech.
  const bodyLen = k === 'mech' ? .55 : .45;
  box(f, 'body', [-.03, -.04, back - .2 - bodyLen, .03, .05, k === 'mech' ? back : back - .2], polyP(body), .008);
  if (k === 'emp') { rodZ(f, 'barrel', 0, .005, front, back - .2 - bodyLen, .012, metalP(C.gray), 8); for (let i = 0; i < 4; i++) rodZ(f, 'coil', 0, .005, front + .04 + i * .06, front + .08 + i * .06, .026, flatP(C.copper), 10); }
  else if (k === 'rail') { for (const y of [-.01, .02]) slab(f, 'rail', .03, y, y + .012, front, back - .2 - bodyLen, metalP(C.gray)); box(f, 'muzzle block', [-.022, -.018, front, .022, .038, front + .04], metalP(C.black), .004); }
  else { box(f, 'barrel shroud', [-.022, -.02, front + .02, .022, .035, back - .2 - bodyLen], polyP(body), .006); rodZ(f, 'lens', 0, .008, front, front + .022, .014, glowP(glow), 10); }
  slab(f, 'status strip', .062, .02, .03, back - .2 - bodyLen * .8, back - .26, glowP(glow));
  if (s.mag) slab(f, 'magazine', .03, -.12, -.04, back - .2 - bodyLen * .6, back - .2 - bodyLen * .4, polyP(C.black));
  if (k === 'mech') { box(f, 'mount', [-.04, -.08, back - .2 - bodyLen * .5, .04, -.04, back - .25], metalP(s.single ? C.rust : C.gray), .004); if (s.scope !== false) scope(f, .05, back - .2 - bodyLen * .7, back - .3, { r: .016, paint: polyP(body) }); }
  else { profile(f, 'stock', [[.04, back - .2], [-.04, back - .2], [.035, back], [-.1, back]], .05, polyP(body)); pistolGrip(f, -.04, back - .26, { h: .1, d: .04, w: .032, paint: C.black }); trigger(f, back - .27, -.04, { metal: polyP(body) }); }
  if (s.single) for (const z of [back - .1, back - .4]) rod(f, 'hanging cable', [-.02, -.04, z], [-.03, -.12, z + .04], .004, flatP(C.black));
  return lay(f);
}

/**
 * Mounted heavy weapons, standing on their own supports. s.kind: 'cannon' (a rifled barrel on a
 * two-wheeled carriage), 'ballista' (frame, two torsion arms, a slide, a crank), 'tripod' (a
 * weapon on a tripod: the TOW, the Mk 19), 'monitor' (a fire-truck water cannon on its swivel).
 */
export function mounted(p, s) {
  const f = frame(p, s.id, { upright: true });
  const L = s.L, front = -L / 2, back = L / 2;
  if (s.kind === 'cannon') {
    const axleY = .58, wr = .58;
    for (const x of [-.36, .36]) { discX(f, 'wheel', [x, wr, front + L * .45], wr, .06, woodP(0x6a4a2a), 12); discX(f, 'hub', [x, wr, front + L * .45], .08, .12, metalP(C.black), 8); }
    discX(f, 'axle', [0, axleY, front + L * .45], .037, .76, metalP(C.black), 8);
    profile(f, 'trail', [[axleY + .05, front + L * .4], [axleY - .06, front + L * .42], [.08, back], [0, back - .05]], .16, woodP(C.od));
    rodZ(f, 'barrel', 0, axleY + .14, front, front + L * .62, .07, metalP(C.blued), 12, .09);
    rodZ(f, 'muzzle', 0, axleY + .14, front - .002, front + .002, .045, flatP(0x101010), 12);
    rod(f, 'elevating screw', [0, axleY + .06, front + L * .6], [0, axleY - .1, front + L * .62], .02, metalP(C.black));
    return lay(f);
  }
  if (s.kind === 'ballista') {
    const y0 = .5;
    for (const z of [front + .5, back - .4]) slab(f, 'trestle crossbeam', .55, y0 - .032, y0 + .025, z - .034, z + .034, woodP(C.wood));
    for (const x of [-.25, .25]) { rod(f, 'leg', [x, y0, front + .5], [x * 1.3, 0, front + .3], .03, woodP(C.wood)); rod(f, 'leg', [x, y0, back - .4], [x * 1.3, 0, back - .2], .03, woodP(C.wood)); }
    slab(f, 'slide', .08, y0, y0 + .06, front + .1, back - .05, woodP(C.wood));
    box(f, 'torsion frame', [-.35, y0, front + .17, .35, y0 + .2, front + .25], woodP(shade(C.wood, .85)), .01);
    for (const x of [-.22, .22]) discY(f, 'torsion spring', [x, y0 + .125, front + .21], .06, .27, flatP(C.cord), 10);
    for (const sg of [-1, 1]) rod(f, 'arm', [sg * .22, y0 + .13, front + .21], [sg * .62, y0 + .13, front + .42], .028, woodP(C.wood));
    for (const sg of [-1, 1]) rod(f, 'string', [sg * .62, y0 + .13, front + .43], [0, y0 + .1, back - .3], .006, flatP(C.cord), 4);
    discX(f, 'winch', [0, y0 + .04, back - .15], .07, .2, woodP(C.wood), 8);
    rod(f, 'crank', [.095, y0 + .04, back - .15], [.12, y0 + .2, back - .1], .012, metalP(C.steel));
    rodZ(f, 'bolt', 0, y0 + .1, front + .05, back - .3, .012, woodP(C.birch), 6);
    return lay(f);
  }
  if (s.kind === 'monitor') {
    discY(f, 'base flange', [0, .02, .02], .1, .04, metalP(C.red), 10);
    rod(f, 'riser', [0, .04, .02], [0, .13, .02], .07, metalP(C.red), 10);
    box(f, 'monitor body', [-.075, .1, -.06, .075, .23, .1], metalP(C.red), .02);
    rodZ(f, 'nozzle', 0, .165, front, -.06, .055, metalP(C.brass), 10, .035);
    rod(f, 'tiller', [0, .2, .08], [0, .23, back], .014, metalP(C.steel));
    return lay(f);
  }
  // A tripod with the weapon on top.
  const h = s.h ?? .45;
  for (const [x, z] of [[-.35, -.25], [.35, -.25], [0, .4]]) rod(f, 'tripod leg', [0, h, 0], [x, 0, z], .022, metalP(C.od));
  discY(f, 'cradle', [0, h + .02, 0], .06, .05, metalP(C.od), 8);
  if (s.weapon === 'tow') {
    slab(f, 'tube saddle', .13, h + .035, h + .075, -.09, .1, metalP(C.od));
    rodZ(f, 'launch tube', 0, h + .12, front, back, .075, polyP(C.od), 12);
    box(f, 'sight unit', [.059, h + .06, -.12, .2, h + .22, .12], polyP(C.od), .01);
    rodZ(f, 'optic hood', .147, h + .17, -.17, -.103, .044, polyP(C.black), 10);
    rodZ(f, 'optic', .147, h + .17, -.172, -.167, .034, flatP(0x1c2f45), 10);
    slab(f, 'handles', .5, h + .05, h + .08, back - .2, back - .16, C.black);
  } else {
    box(f, 'receiver', [-.1, h + .06, -.25, .1, h + .26, back - .05], metalP(C.park), .01);
    rodZ(f, 'barrel', 0, h + .16, front, -.25, .03, metalP(C.black), 10, .035);
    rodZ(f, 'barrel jacket', 0, h + .16, front + .15, -.25, .05, ventP(C.park), 10);
    box(f, 'ammo can', [.1, h - .12, -.15, .28, h + .18, .15], polyP(C.od), .01);
    for (const x of [-.08, .08]) rod(f, 'spade grip', [x, h + .2, back - .05], [x, h + .2, back + .06], .015, gripP(C.black));
    slab(f, 'feed tray', .2, h + .26, h + .3, -.15, .15, metalP(C.park));
  }
  return lay(f);
}

/** A flamethrower set: the backpack frame with its cylinders, the hose and the wand lying beside. */
export function flamer(p, s) {
  const f = frame(p, s.id);
  const L = s.L, col = s.color ?? C.od, modern = s.modern;
  const tankP = modern ? polyP(0x5a6050) : metalP(col);
  for (const x of [-.13, 0, .13]) if (x || !modern) rodZ(f, x ? 'fuel tank' : 'pressure tank', x, .11, -L / 2 + .03, L / 2 - .05, x ? .1 : .06, tankP, 12);
  slab(f, 'backpack frame', .4, .0, .03, -L / 2, L / 2 - .02, metalP(col));
  for (const z of [-L / 4, L / 4]) slab(f, 'canvas strap', .44, -.005, .02, z - .03, z + .03, flatP(modern ? 0x3a3e34 : 0x6a6a48));
  rod(f, 'hose', [.13, .2, L / 2 - .05], [.25, .26, -L / 2 + .2], .016, flatP(C.rubber), 6);
  rodZ(f, 'wand', .25, .26, -L / 2 - .02, -L / 2 + .35, .018, metalP(modern ? C.gray : col), 8);
  box(f, 'wand grips', [.226, .2, -L / 2 + .25, .274, .253, -L / 2 + .3], gripP(C.black));
  rodZ(f, 'igniter', .25, .282, -L / 2 - .02, -L / 2 + .06, .012, modern ? glowP(C.glowBlue) : metalP(C.brass), 8);
  return lay(f);
}

/** A hard-sided briefcase with an MP5K inside: a handle with a trigger in it, a muzzle hole in the side. */
export function briefcase(p, s) {
  const f = frame(p, s.id);
  const L = s.L, w = .11, h = .33;
  box(f, 'case', [-w / 2, -h, -L / 2, w / 2, 0, L / 2], polyP(0x1e1f22), .01);
  slab(f, 'case seam', w + .002, -.12, -.11, -L / 2, L / 2, flatP(0x3a3b3e));
  for (const z of [-L / 3, L / 3]) slab(f, 'latch', w + .004, -.03, -.01, z - .02, z + .02, metalP(C.steel));
  for (const z of [-.06, .06]) slab(f, 'handle post', .025, 0, .03, z - .01, z + .01, metalP(C.black));
  slab(f, 'handle', .03, .03, .05, -.07, .07, gripP(C.black));
  slab(f, 'trigger in handle', .008, .02, .03, -.01, .01, metalP(C.steel));
  // The concealed muzzle hole on the end (the gun's line of fire).
  rodZ(f, 'muzzle hole', 0, -.09, -L / 2 - .002, -L / 2 + .002, .012, flatP(0x080808), 10);
  return lay(f);
}

/** More families (launchers, bows, crossbows, slings, spearguns, odd guns) are registered here. */
export const MORE = { derringer, c96, flintPistol, flaregun, launcher, grenade, gatling, bow, bowBundle, xbow, slinger, speargun, energy, mounted, flamer, briefcase };
