// Hand-drawn guns whose shape the generic families (gun-kit.js) cannot carry: the P90 / PS90,
// the AUG, the Chiappa Rhino and the S&W 460XVR, the Luger P08 and the Mauser C96, the MP 40
// (and its semi-auto replica) and the Thompson. Each is drawn from its real side outline, in
// millimetres from the muzzle (z grows toward the butt, y up from the bore), at the official
// length, with two tools the families lack:
//
// Lofts carry continuous curved housings. Beveled outlines give the smaller details a single
// closed surface, including concave grips and guards.
//
// Parts that sit next to each other get different values (frame, shroud, cylinder, brake,
// grip) so the blocks read apart, as the library's style asks.
import { ExtrudeGeometry, Shape, Vector2 } from 'three';
import { C, frame, lay, rod, rodZ, discX, trigger, flatP } from './gun-kit.js';
import { add, V } from './lowpoly.js';
import { layers, fill, shade } from './item-kit.js';
import { css } from './paint.js';

const mm = (v) => v / 1000;

function satin(hex, contrast) {
  return (ctx, x, y, w, h, side) => {
    if (side.startsWith('end') || side === 'cap' || side === 'loft') {
      fill(ctx, x, y, w, h, hex);
      return;
    }
    const gradient = ctx.createLinearGradient(x, y, x, y + h);
    gradient.addColorStop(0, css(shade(hex, 1 + contrast)));
    gradient.addColorStop(.5, css(hex));
    gradient.addColorStop(1, css(shade(hex, 1 - contrast)));
    ctx.fillStyle = gradient;
    ctx.fillRect(x, y, w, h);
  };
}
const metalP = (hex) => satin(hex, .20);
const polyP = (hex) => satin(hex, .10);
const woodP = (hex) => satin(hex, .12);
const gripP = (hex) => satin(hex, .10);
const ventP = (hex) => layers(metalP(hex), (ctx, x, y, w, h, side) => {
  if (side.startsWith('end')) return;
  for (let i = 3; i < w - 3; i += 8) fill(ctx, x + i, y + h * .26, 2, h * .48, shade(hex, .51));
});

/** A gun drawn in millimetres from the muzzle: `at(z, y)` gives the frame's coordinates. */
function canvas(p, s) {
  const f = frame(p, s.id);
  const L = s.L * 1000;
  return { f, L, Z: (z) => mm(z - L / 2), Y: mm };
}

/** An octagonal section at z: y from b to t, w wide, corners cut by `ch` of the smaller half-size. */
function section(c, z, t, b, w, ch = .35, x = 0) {
  const h = (t - b) / 2, hw = w / 2, k = Math.min(h, hw) * ch, zz = c.Z(z);
  return [[x - hw + k, t], [x + hw - k, t], [x + hw, t - k], [x + hw, b + k], [x + hw - k, b], [x - hw + k, b], [x - hw, b + k], [x - hw, t - k]]
    .map(([xx, yy]) => V(mm(xx), mm(yy), zz));
}

function facet(p, side) {
  return { p, side, wm: Math.max(.006, p[0].distanceTo(p[1])), hm: Math.max(.006, p[1].distanceTo(p[2])) };
}

/** A body swept through sections [z, top, bottom, width, chamfer?], with caps only at its ends. */
function loft(c, name, secs, paint, x = 0) {
  const rings = secs.map(([z, t, b, w, k]) => section(c, z, t, b, w, k, x));
  const faces = [];
  for (let i = 1; i < rings.length; i++) {
    const a = rings[i - 1], b = rings[i];
    for (let j = 0; j < a.length; j++) {
      const k = (j + 1) % a.length;
      faces.push(facet([a[j], b[j], b[k]], 'loft'), facet([a[j], b[k], a[k]], 'loft'));
    }
  }
  for (const [ring, reversed] of [[rings[0], false], [rings.at(-1), true]]) {
    for (let i = 1; i < ring.length - 1; i++) {
      const triangle = [ring[0], ring[i], ring[i + 1]];
      faces.push(facet(reversed ? triangle.reverse() : triangle, 'end'));
    }
  }
  add(c.f.p, name, faces, paint, { parent: c.f.g });
  for (const point of rings.flat()) { c.f.min.min(point); c.f.max.max(point); }
}

/** A continuous, beveled side outline [[z, y], …]. */
function outline(c, name, pts, w, paint, x = 0) {
  const edge = pts.reduce((min, [z, y], i) => {
    const [nextZ, nextY] = pts[(i + 1) % pts.length];
    return Math.min(min, Math.hypot(nextZ - z, nextY - y));
  }, Infinity);
  const bevel = Math.min(1.65, w * .13, edge * .19);
  const geometry = new ExtrudeGeometry(new Shape(pts.map(([z, y]) => new Vector2(z, y))), {
    depth: w - 2 * bevel, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 1, steps: 1,
  });
  const pos = geometry.getAttribute('position');
  const faces = [];
  for (let i = 0; i < pos.count; i += 3) {
    const p = [i, i + 1, i + 2].map((j) => V(mm(x + w / 2 - bevel - pos.getZ(j)), mm(pos.getY(j)), c.Z(pos.getX(j))));
    const normal = p[1].clone().sub(p[0]).cross(p[2].clone().sub(p[0]));
    if (normal.lengthSq() < 1e-18) continue;
    const isCap = Math.abs(normal.normalize().x) > .998;
    faces.push(facet(p, isCap ? 'cap' : 'edge'));
    for (const point of p) { c.f.min.min(point); c.f.max.max(point); }
  }
  geometry.dispose();
  add(c.f.p, name, faces, paint, { parent: c.f.g });
}

function gripMark(c, z0, z1, y0, y1, x, base, label) {
  const sides = [-1, 1].map((sign) => {
    const [left, right] = sign > 0 ? [z1, z0] : [z0, z1];
    const point = (z, y) => V(mm(x * sign), mm(y), c.Z(z));
    return facet([point(left, y0), point(right, y0), point(right, y1), point(left, y1)], 'grip mark');
  });
  add(c.f.p, 'painted walnut grip detail', sides, layers(woodP(base), (ctx, x, y, w, h) => {
    ctx.strokeStyle = css(shade(base, .76));
    ctx.lineWidth = .65;
    for (let i = 2; i < h - 1; i += 3) {
      ctx.beginPath(); ctx.moveTo(x, y + i);
      ctx.bezierCurveTo(x + w * .24, y + i - 2, x + w * .62, y + i + 3, x + w, y + i - 1);
      ctx.stroke();
    }
    ctx.fillStyle = '#a94533';
    ctx.font = `bold ${Math.max(7, Math.floor(h * .68))}px monospace`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(label, x + w / 2, y + h / 2, w * .78);
  }), { parent: c.f.g, ppm: 1200 });
  for (const { p: points } of sides) {
    for (const point of points) { c.f.min.min(point); c.f.max.max(point); }
  }
}

/** A round bar along z (mm). */
const bar = (c, name, x, y, z0, z1, r, paint, sides = 10, r1 = r) => rodZ(c.f, name, mm(x), mm(y), c.Z(z0), c.Z(z1), mm(r), paint, sides, mm(r1));
/** A bar between two points (mm). */
const strut = (c, name, [x0, y0, z0], [x1, y1, z1], r, paint, sides = 6) => rod(c.f, name, [mm(x0), mm(y0), c.Z(z0)], [mm(x1), mm(y1), c.Z(z1)], mm(r), paint, sides);
/** A disc across x (knobs, wheels) at (z, y), radius r, w wide (mm). */
const knob = (c, name, z, y, r, w, paint, x = 0, sides = 10) => discX(c.f, name, [mm(x), mm(y), c.Z(z)], mm(r), mm(w), paint, sides);

// --- paints ---------------------------------------------------------------------------------------

/** Ribs or grooves across a part (stamped housings, grip grooves). */
const ribbed = (base, hex, step = 4) => layers(base, (ctx, x, y, w, h) => { for (let i = 1; i < w; i += step) fill(ctx, x + i, y, 1, h, hex); });
/** Lengthwise flutes (cylinders). */
const fluted = (hex, n = 6) => layers(metalP(hex), (ctx, x, y, w, h) => { for (let k = 0; k < n; k++) fill(ctx, x + Math.round(((k + .5) / n) * w) - 1, y + 2, 2, h - 4, shade(hex, .45)); });
/** See-through smoke polymer (P90 and AUG magazines): rounds showing through. */
const smoke = (hex) => layers(polyP(hex), (ctx, x, y, w, h) => {
  for (let i = 3; i < w - 2; i += 7) fill(ctx, x + i, y + Math.round(h * .35), 2, Math.max(1, Math.round(h * .32)), 0x887449);
});
const PORT = flatP(0x0b0b0b);

// --- P90 / PS90 -------------------------------------------------------------------------------------

/**
 * FN P90 and PS90: a one-piece smooth polymer shell that swells at the stock and waists at the
 * grip, the thumbhole grip flowing out of it, the translucent 50-round magazine lying along the
 * top, the ring sight. The P90's nose is short and blunt; the PS90's 16-inch barrel stands well
 * clear of it with a flash hider.
 */
function pdw(p, s) {
  const c = canvas(p, s), long = s.id === 'fn_ps90';
  const body = polyP(long ? C.od : 0x2a2c2f), lower = polyP(long ? 0x4e5442 : 0x222427);
  const z0 = long ? c.L - 505 : 6; // where the shell begins (the barrel runs ahead of it)
  const Zs = (z) => z0 + z;        // shell coordinates: 0 at its nose, 505 at the butt
  // Barrel: a stub with a flash hider (P90), or long and slim (PS90).
  bar(c, 'barrel', 0, 6, 0, Zs(40), long ? 8 : 9, metalP(C.black), 10);
  bar(c, 'flash hider', 0, 6, 0, long ? 42 : 14, long ? 11 : 12, ventP(C.black), 10);
  // The shell: a blunt rounded nose, swelling over the action, waisted at the grip, full at the stock.
  loft(c, 'shell', [
    [Zs(10), 22, -8, 40, .7], [Zs(28), 42, -26, 50, .6], [Zs(70), 52, -36, 54, .5],
    [Zs(150), 54, -38, 50, .45], [Zs(230), 54, -38, 44, .45], [Zs(300), 55, -42, 50, .45],
    [Zs(420), 55, -62, 58, .45], [Zs(490), 52, -64, 58, .55], [Zs(505), 40, -56, 52, .7],
  ], body);
  // The thumbhole grip, all one with the shell: the front finger loop, the bottom of the loop, the rear grip.
  outline(c, 'finger loop', [[Zs(62), -36], [Zs(112), -36], [Zs(106), -70], [Zs(96), -104], [Zs(80), -108], [Zs(64), -96], [Zs(58), -66]], 40, lower);
  outline(c, 'grip loop', [[Zs(84), -94], [Zs(96), -104], [Zs(250), -112], [Zs(262), -98], [Zs(250), -88], [Zs(100), -88]], 38, lower);
  outline(c, 'rear grip', [[Zs(210), -38], [Zs(292), -40], [Zs(284), -80], [Zs(262), -112], [Zs(240), -110], [Zs(228), -78]], 42, gripP(long ? 0x4e5442 : 0x222427));
  trigger(c.f, c.Z(Zs(124)), mm(-36), { guard: false });
  // The magazine along the top, the ring sight on it, the charging handles at its sides.
  loft(c, 'magazine', [[Zs(36), 56, 48, 44, .3], [Zs(60), 70, 50, 46, .3], [Zs(320), 70, 50, 46, .3], [Zs(338), 64, 50, 44, .3]], smoke(0x6a6a62));
  loft(c, 'sight base', [[Zs(300), 76, 54, 30, .3], [Zs(360), 78, 54, 30, .3]], body);
  knob(c, 'ring sight', Zs(330), 92, 15, 26, polyP(0x1c1d1f), 0, 12);
  knob(c, 'ring sight window', Zs(330), 92, 9, 28, flatP(0x55757b), 0, 12);
  for (const x of [-27, 27]) bar(c, 'charging handle', x, 30, Zs(150), Zs(168), 4, polyP(0x1c1d1f), 6);
  bar(c, 'butt pad', 0, -10, Zs(500), Zs(505), 20, flatP(C.rubber), 8);
  return lay(c.f);
}

// --- AUG -------------------------------------------------------------------------------------------

/**
 * Steyr AUG: one green polymer stock from the butt to the grip — the action and the magazine
 * behind the grip, the big trigger guard enclosing the whole hand — the black barrel with its
 * folding foregrip clamped on, the integral 1.5× optic and carry handle on top.
 */
function aug(p, s) {
  const c = canvas(p, s);
  const green = polyP(0x5c634d), greenDark = polyP(0x4b5140), black = metalP(C.black);
  bar(c, 'barrel', 0, 0, 22, 345, 9, black, 10);
  bar(c, 'flash hider', 0, 0, 0, 30, 12, ventP(C.black), 10);
  bar(c, 'barrel collar', 0, 0, 300, 345, 15, black, 10);
  // The folding foregrip, down at the front of the collar.
  outline(c, 'foregrip', [[302, -12], [324, -12], [328, -100], [322, -112], [306, -112], [300, -100]], 26, gripP(0x4b5140));
  // The stock: a smooth shell from the receiver mouth back to the butt, deepest at the shoulder.
  loft(c, 'stock', [
    [338, 26, -22, 46, .5], [380, 32, -28, 52, .45], [470, 34, -36, 54, .45], [560, 36, -60, 58, .45],
    [650, 38, -86, 58, .45], [700, 36, -98, 56, .5], [715, 26, -94, 50, .7],
  ], green);
  // The trigger guard enclosing the hand: front post, bottom bar, the grip as its rear post.
  outline(c, 'guard front', [[346, -20], [372, -24], [366, -110], [352, -122], [340, -110]], 40, greenDark);
  outline(c, 'guard bottom', [[344, -108], [356, -124], [478, -126], [486, -112], [474, -104], [360, -102]], 38, greenDark);
  outline(c, 'grip', [[438, -26], [482, -30], [490, -110], [478, -124], [460, -122], [446, -100]], 42, gripP(0x4b5140));
  trigger(c.f, c.Z(420), mm(-28), { guard: false });
  // The translucent magazine behind the grip, curving forward.
  outline(c, 'magazine', [[500, -34], [552, -40], [548, -120], [540, -180], [508, -186], [500, -120]], 30, smoke(0x8a9088));
  // Integral optic and carry handle.
  outline(c, 'carry handle', [[360, 30], [386, 30], [400, 52], [540, 52], [556, 34], [580, 34], [560, 66], [372, 66]], 26, black);
  bar(c, 'optic', 0, 80, 384, 556, 16, black, 10);
  bar(c, 'optic objective', 0, 80, 372, 392, 20, black, 10, 16);
  bar(c, 'optic lens', 0, 80, 370, 373, 15, flatP(0x1c2f45), 10);
  bar(c, 'butt pad', 0, -30, 708, 715, 26, flatP(C.rubber), 8);
  return lay(c.f);
}

// --- revolvers ---------------------------------------------------------------------------------------

/**
 * Chiappa Rhino: the barrel fires from the bottom chamber, so the front of the gun is one tall
 * flat-sided shroud with the bore at its foot and a rail along its top; a hexagonal cylinder, a
 * cocking lever standing up behind it, a low grip with finger grooves.
 *
 * S&W 460XVR: a long stainless barrel in a full under-lug with a vent rib, a black muzzle brake,
 * a long fluted cylinder, a big frame, a black rubber grip — each part a different value.
 */
function revolver(p, s) {
  const c = canvas(p, s);
  if (s.id === 'chiappa_rhino') {
    const frameP = metalP(0x2a2c30), shroudP = metalP(0x3a3d42);
    outline(c, 'barrel shroud', [[0, -24], [0, 14], [8, 18], [150, 18], [150, -24], [10, -30]], 22, shroudP);
    outline(c, 'top rail', [[14, 18], [148, 18], [148, 24], [14, 24]], 14, flatP(0x1e1f22));
    for (let k = 0; k < 6; k++) outline(c, 'rail slot', [[24 + k * 20, 20], [30 + k * 20, 20], [30 + k * 20, 25], [24 + k * 20, 25]], 15, flatP(0x101010));
    bar(c, 'bore', 0, -12, -1, 1, 6, PORT, 10);
    knob(c, 'shroud lightening', 60, -2, 8, 23, flatP(0x1a1b1e), 0, 6);
    // The hexagonal cylinder, its axis above the bore (the bottom chamber lines up with it).
    bar(c, 'cylinder', 0, 0, 152, 196, 22, metalP(0x4a4e55), 6);
    outline(c, 'frame', [[146, 22], [214, 22], [222, 0], [222, -34], [196, -38], [150, -30]], 26, frameP);
    outline(c, 'cocking lever', [[204, 22], [216, 22], [222, 44], [214, 48], [206, 30]], 8, metalP(C.black));
    outline(c, 'trigger guard', [[160, -32], [176, -34], [180, -52], [212, -52], [216, -36], [222, -34], [222, -58], [208, -66], [170, -64], [158, -52]], 9, frameP);
    trigger(c.f, c.Z(196), mm(-34), { guard: false, drop: .022 });
    // A low grip: the bore sits close above the hand.
    outline(c, 'grip', [[206, -34], [244, -30], [252, -48], [258, -70], [267, -112], [260, -124],
      [238, -125], [231, -121], [225, -103], [220, -96], [221, -86], [216, -76], [216, -62]], 34,
      layers(woodP(0x6a3e24), (ctx, x, y, w, h) => { for (let j = 1; j < h; j += 2) for (let i = j % 4 ? 0 : 1; i < w; i += 2) fill(ctx, x + i, y + j, 1, 1, 0x4a2a16); }));
    bar(c, 'front sight', 0, 25, 6, 16, 3, flatP(C.orange), 6);
    return lay(c.f);
  }
  // S&W 460XVR.
  const steel = metalP(0xc4c8cc), shroud = metalP(0x969ca3), dark = metalP(0x2a2c30);
  outline(c, 'muzzle brake', [[0, -16], [0, 14], [34, 14], [34, -16]], 30, dark);
  for (const z of [6, 16, 26]) outline(c, 'brake port', [[z, -10], [z + 5, -10], [z + 5, 9], [z, 9]], 31, PORT);
  outline(c, 'barrel and lug', [[34, -26], [34, 12], [210, 12], [210, -30], [196, -34], [44, -32]], 24, shroud);
  outline(c, 'vent rib', [[36, 12], [210, 12], [210, 20], [36, 20]], 12, dark);
  for (let k = 0; k < 9; k++) outline(c, 'rib vent', [[46 + k * 18, 13], [54 + k * 18, 13], [54 + k * 18, 19], [46 + k * 18, 19]], 13, PORT);
  bar(c, 'front sight', 0, 21, 40, 50, 3, flatP(C.red), 6);
  bar(c, 'cylinder', 0, 0, 212, 272, 25, fluted(0xd4d8dc, 5), 10);
  outline(c, 'frame', [[204, 26], [292, 26], [300, 6], [300, -36], [270, -42], [206, -34]], 30, steel);
  outline(c, 'hammer', [[288, 18], [298, 18], [310, 38], [300, 42], [292, 28]], 9, dark);
  outline(c, 'trigger guard', [[228, -36], [244, -40], [248, -60], [284, -60], [288, -42], [298, -40], [298, -66], [282, -74], [238, -72], [226, -58]], 10, steel);
  trigger(c.f, c.Z(268), mm(-40), { guard: false, drop: .024 });
  outline(c, 'grip', [[288, -38], [322, -34], [332, -70], [332, -100], [330, -122], [318, -134], [297, -134],
    [286, -128], [281, -112], [277, -104], [279, -93], [274, -84], [276, -70]], 38, gripP(0x21242a));
  return lay(c.f);
}

// --- period pistols -------------------------------------------------------------------------------

/**
 * Luger P08: a slender barrel well ahead of a narrow frame, the toggle hump on top with its two
 * knurled knobs, the grip raked back steeply, a round trigger guard.
 * Mauser C96: a long barrel, the stepped receiver — the magazine well dropping in front of the
 * trigger, the tangent sight, the ring hammer — and the round wooden broom-handle grip.
 */
function periodPistol(p, s) {
  const c = canvas(p, s);
  const blued = metalP(0x2b2f37), bright = metalP(0x3a404a);
  if (s.id === 'p08') {
    bar(c, 'barrel', 0, 4, 0, 104, 7.5, bright, 10, 8.5);
    outline(c, 'front sight', [[4, 10], [12, 10], [10, 18], [6, 18]], 4, blued);
    outline(c, 'receiver', [[100, -8], [100, 14], [112, 20], [236, 20], [240, 6], [240, -8]], 18, blued);
    // The toggle: its hump and the round knurled knobs at the back.
    outline(c, 'toggle', [[150, 20], [170, 30], [214, 32], [232, 24], [236, 20]], 14, bright);
    for (const x of [-11, 11]) knob(c, 'toggle knob', 224, 26, 11, 6, gripP(0x3a404a), x, 12);
    outline(c, 'frame', [[94, -8], [240, -8], [240, -26], [148, -30], [112, -26], [98, -18]], 20, blued);
    outline(c, 'trigger guard', [[112, -28], [124, -28], [132, -48], [154, -50], [160, -30], [168, -30], [164, -56], [148, -62], [124, -60], [112, -46]], 7, blued);
    trigger(c.f, c.Z(142), mm(-28), { guard: false, drop: .02 });
    // The steeply raked grip with its checkered walnut panel.
    outline(c, 'grip frame', [[164, -26], [214, -26], [248, -116], [242, -128], [214, -128], [196, -80]], 22, blued);
    outline(c, 'grip panel', [[176, -34], [210, -34], [238, -112], [220, -120], [200, -76]], 25, gripP(0x6a3e22));
    outline(c, 'magazine base', [[212, -126], [246, -126], [246, -134], [210, -134]], 20, woodP(0x8a5a30));
    return lay(c.f);
  }
  // Mauser C96.
  bar(c, 'barrel', 0, 12, 0, 140, 7, bright, 10, 9);
  outline(c, 'front sight', [[4, 18], [12, 18], [11, 26], [6, 26]], 4, blued);
  // The stepped receiver: the magazine well drops ahead of the trigger.
  outline(c, 'receiver', [[134, 24], [276, 24], [280, 12], [280, -6], [212, -6], [206, -40], [134, -40]], 26, blued);
  outline(c, 'magazine well flats', [[144, -6], [200, -6], [200, -34], [144, -34]], 27, metalP(0x323844));
  outline(c, 'tangent sight', [[136, 24], [176, 24], [176, 32], [140, 30]], 14, bright);
  outline(c, 'bolt', [[228, 24], [280, 24], [280, 12], [228, 12]], 20, gripP(0x3a404a));
  // The ring hammer at the back.
  for (let k = 0; k < 8; k++) { const a0 = (k / 8) * Math.PI * 2, a1 = ((k + 1) / 8) * Math.PI * 2; strut(c, 'ring hammer', [0, 30 + Math.sin(a0) * 9, 288 + Math.cos(a0) * 9], [0, 30 + Math.sin(a1) * 9, 288 + Math.cos(a1) * 9], 2.4, blued); }
  outline(c, 'trigger guard', [[210, -6], [222, -6], [228, -26], [250, -28], [256, -8], [264, -8], [260, -36], [244, -42], [222, -40], [208, -26]], 7, blued);
  trigger(c.f, c.Z(238), mm(-6), { guard: false, drop: .02 });
  const walnut = 0x714832;
  outline(c, 'rounded walnut grip', [[258, -6], [278, -5], [289, -11], [293, -26], [292, -50], [297, -78],
    [305, -102], [304, -115], [296, -121], [277, -122], [270, -116], [267, -105], [268, -78], [262, -40]], 35, woodP(walnut));
  gripMark(c, 274, 290, -103, -72, 17.55, walnut, '9');
  outline(c, 'grip strap', [[262, -6], [280, -6], [306, -100], [296, -118], [284, -110], [270, -40]], 24, blued);
  knob(c, 'lanyard ring', 294, -124, 7, 3, blued, 0, 8);
  return lay(c.f);
}

// --- MP 40 and Thompson ---------------------------------------------------------------------------------

/**
 * MP 40: a round receiver tube on a stamped steel lower with a bakelite grip, the ribbed
 * magazine housing and the long straight magazine, the rest bar under the muzzle, the stock
 * folded forward under the gun (the semi-auto replica has none and a longer barrel).
 * Thompson: the finned barrel and Cutts compensator, the boxy rounded receiver with the cocking
 * knob on top, a walnut vertical foregrip, pistol grip and buttstock shaped with finger grooves,
 * comb and toe, the stick magazine.
 */
function periodSmg(p, s) {
  const c = canvas(p, s);
  const blued = metalP(0x2b2f37), steel = metalP(0x3a3f46), bakelite = gripP(0x3a2a22);
  if (s.id === 'tommygun') {
    const walnut = woodP(0x7a4a2a), walnutDark = woodP(0x5e3820);
    bar(c, 'compensator', 0, 2, 0, 56, 14, ribbed(metalP(0x2b2f37), 0x0b0b0b, 6), 10);
    bar(c, 'barrel', 0, 2, 56, 300, 9, blued, 10);
    bar(c, 'cooling fins', 0, 2, 70, 210, 16, ribbed(metalP(0x2b2f37), 0x15171a, 3), 12);
    // The foregrip, with three finger grooves on its back.
    outline(c, 'foregrip', [[148, -6], [196, -6], [200, -30], [194, -44], [200, -58], [194, -72], [200, -86], [198, -108], [178, -116], [154, -110], [150, -60]], 36, walnut);
    // The receiver: rounded top, cocking knob slot, rear sight.
    loft(c, 'receiver', [[296, 22, -22, 40, .4], [310, 32, -24, 46, .45], [520, 32, -24, 46, .45], [532, 26, -24, 42, .5]], blued);
    outline(c, 'cocking slot', [[330, 31], [430, 31], [430, 34], [330, 34]], 10, PORT);
    knob(c, 'cocking knob', 340, 38, 7, 12, blued, 0, 10);
    outline(c, 'rear sight', [[486, 30], [508, 30], [506, 50], [488, 50]], 10, steel);
    outline(c, 'front sight', [[60, 16], [70, 16], [68, 26], [62, 26]], 4, blued);
    outline(c, 'trigger frame', [[340, -22], [530, -22], [530, -44], [470, -46], [350, -40]], 38, steel);
    outline(c, 'trigger guard', [[420, -40], [430, -42], [434, -60], [458, -60], [462, -44], [470, -44], [466, -68], [450, -74], [430, -72], [418, -58]], 9, steel);
    trigger(c.f, c.Z(446), mm(-42), { guard: false, drop: .02 });
    outline(c, 'magazine', [[344, -22], [380, -22], [378, -200], [342, -200]], 22, ribbed(metalP(0x2b2f37), 0x1a1c20, 6));
    outline(c, 'pistol grip', [[472, -40], [516, -44], [524, -70], [522, -120], [508, -132], [486, -130], [480, -110], [484, -94], [476, -84], [480, -70]], 34, walnutDark);
    // The buttstock: comb nearly level, the toe dropping to a full butt plate.
    loft(c, 'buttstock', [[528, 20, -36, 36, .45], [570, 18, -48, 38, .45], [700, 12, -96, 40, .45], [820, 6, -124, 42, .45], [826, 6, -126, 42, .5]], walnut);
    outline(c, 'butt plate', [[824, 8], [832, 8], [832, -128], [824, -128]], 44, steel);
    return lay(c.f);
  }
  // MP 40 / MP 40 replica.
  const semi = s.id === 'mp40semi', B = semi ? 274 : 251;
  bar(c, 'barrel', 0, 0, 0, B, 9, blued, 10);
  bar(c, 'muzzle nut', 0, 0, 0, 12, 11, blued, 10);
  if (!semi) outline(c, 'rest bar', [[18, -7], [46, -7], [44, -24], [20, -24]], 14, steel);
  outline(c, 'front sight hood', [[6, 10], [20, 10], [20, 22], [6, 22]], 10, blued);
  bar(c, 'barrel nut', 0, 0, B - 6, B + 20, 15, steel, 10);
  bar(c, 'receiver tube', 0, 0, B + 20, B + 300, 20, steel, 12);
  bar(c, 'end cap', 0, 0, B + 300, B + 318, 21, blued, 12);
  outline(c, 'rear sight', [[B + 250, 18], [B + 272, 18], [B + 270, 28], [B + 252, 28]], 10, blued);
  // The ribbed magazine housing and the long straight magazine.
  outline(c, 'magazine housing', [[B + 22, -14], [B + 70, -14], [B + 70, -78], [B + 22, -78]], 34, ribbed(metalP(0x3a3f46), 0x22262b, 4));
  outline(c, 'magazine', [[B + 28, -78], [B + 64, -78], [B + 64, -198], [B + 60, -203], [B + 28, -203]], 24, ribbed(metalP(0x2b2f37), 0x22262c, 9));
  // The lower: stamped steel frame running back from the housing, the bakelite grip, the guard.
  outline(c, 'lower frame', [[B + 70, -16], [B + 300, -16], [B + 300, -34], [B + 230, -40], [B + 120, -40], [B + 70, -30]], 30, metalP(0x2e3239));
  outline(c, 'grip', [[B + 208, -38], [B + 250, -38], [B + 262, -126], [B + 252, -136], [B + 226, -134], [B + 214, -96]], 34, bakelite);
  outline(c, 'trigger guard', [[B + 150, -38], [B + 162, -40], [B + 166, -60], [B + 196, -60], [B + 200, -40], [B + 210, -40], [B + 206, -66], [B + 190, -74], [B + 164, -72], [B + 150, -58]], 9, metalP(0x2e3239));
  trigger(c.f, c.Z(B + 182), mm(-40), { guard: false, drop: .02 });
  if (!semi) {
    // The stock folded forward under the gun: two struts from the hinge, the butt plate hanging below.
    for (const x of [-14, 14]) strut(c, 'folded stock', [x, -34, B + 300], [x, -52, B + 84], 4.5, steel);
    outline(c, 'stock hinge', [[B + 290, -26], [B + 314, -26], [B + 314, -46], [B + 290, -46]], 34, blued);
    outline(c, 'butt plate', [[B + 74, -40], [B + 92, -40], [B + 92, -96], [B + 74, -96]], 40, metalP(0x2e3239));
  } else {
    outline(c, 'rear cap', [[B + 300, -16], [B + 318, -16], [B + 318, -40], [B + 300, -40]], 30, blued);
  }
  return lay(c.f);
}

export const GUN_REDESIGNS = {
  fn_p90: pdw, fn_ps90: pdw, steyr_aug: aug,
  chiappa_rhino: revolver, '460_xvr': revolver,
  p08: periodPistol, mauser_c96: periodPistol,
  mp40: periodSmg, mp40semi: periodSmg, tommygun: periodSmg,
};
