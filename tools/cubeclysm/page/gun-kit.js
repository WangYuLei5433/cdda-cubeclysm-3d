// Bows, crossbows, slings, spearguns and siege pieces for guns.js (firearms are drawn with
// gun-draw.js). Every part is built in the gun's own frame — bore along z with
// the muzzle toward −z, up = +y, the right side toward +x — and widens the gun's bounds, so that
// lay() can put the finished gun on the ground on its left side (right side up, as a gun set
// down on a table) with the origin at the centre of its footprint.
//
// The style is the library's: blocky low poly, the silhouette carried by real geometry and the
// small detail painted.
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
/** A Picatinny rail: cross slots. */
export const railP = (hex) => memo(`r${hex}`, () => layers(flat(hex), (ctx, x, y, w, h) => { for (let i = 1; i < w; i += 4) fill(ctx, x + i, y, 2, h, shade(hex, .6)); }));
/** Vent holes (handguards, shrouds, jackets): a row of dark slots. */
export const ventP = (hex) => memo(`v${hex}`, () => layers(metalP(hex), (ctx, x, y, w, h) => { for (let i = 2; i < w - 2; i += 5) fill(ctx, x + i, y + Math.round(h * .3), 2, Math.max(1, Math.round(h * .4)), 0x101010); }));
export const flatP = (hex) => memo(`f${hex}`, () => flat(hex));
const paintOf = (f) => (typeof f === 'number' ? metalP(f) : f);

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

// --- gun families -------------------------------------------------------------------------------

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
}

/** More families (launchers, bows, crossbows, slings, spearguns, odd guns) are registered here. */
export const MORE = { bow, bowBundle, xbow, slinger, speargun, mounted };
