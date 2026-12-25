// Vehicles put together from their CDDA parts. A body style is one continuous surface (its
// outline in plan, its beltline, its roof); the surface is cut along the vehicle's mounts, so
// every CDDA part owns the piece of car standing on its tile: take the part off and its piece is
// gone, break it and its piece is dented. Neighbouring pieces meet exactly, being cut from one
// surface.
//
// Space: 1 unit = one tile, the front −Z, right +X, the ground y = 0, the origin the middle of
// the layout. A sedan is 6 × 4 tiles; its body is 5.75 × 2.4 × 1.69 m, a real sedan × 1.25: it
// keeps the tiles' length and a 1.8 m person's proportions, and stands inside the outer columns.
//
// Nodes, and how a program shows a car with them. A slot is one place of the body
// (`<slot>@<mount x>,<mount y>`, extras { slot, mount }; with `swing` [axis, angle] its origin is
// a hinge). Under it are its looks, each with extras { parts, state, open? }: a look shows when
// one of `parts` (CDDA part ids; `*` at the end: any ending) is installed on that mount, in
// `state` ('ok' | 'broken' | 'any') and, for curtains, `open`. So one door slot covers a door, an
// opaque or heavy-duty one, a board or fixed glass welded into the doorway, and the glass can
// be gone while the door stays. The node `kit` holds the rest: `finish` (parts whose painted
// surfaces are wood, cloth… instead of the car's colour), `slide` (doors that slide) and `seats`
// (where people sit).

import { flat, layers } from './props.js';
import { fill } from './paint.js';
import { V, bevel, cyl } from './lowpoly.js';
import {
  AHEAD, AMBER, ANY, ASTERN, CARPET, CHROME, COAT, DOORS, DOORS_BLANK, DOORS_GLASS, ENGINES, FLOOR, FRAMES, FULL, GLAZED, HEAVY, LAMP, LIDS, LINER, LOW, METAL, Piece, RAIL, RED, ROAD_WHEELS, SEATS, STEEL, TRIM, UP, curve, kitOf, lerp, out, rivets, shareSwatches, steering, strap, wheel,
} from './vehicle-core.js';
import { benchSeat, recliningSeat } from './car-seats.js';

// --- the sedan's surface ------------------------------------------------------------------------

const W = 1.2, FRONT = -2.88, REAR = 2.85, SILL = .24;
const R = .39, ARCH = .465, AXLES = [-1.76, 1.64], TRACK = 1.055;
const EDGE = .93 * W; // the shoulder: where the body's side turns into the deck or the glass
const TOP = .87; // the glasshouse's half width at the roof
const HOOD = .84; // half width of the bonnet and the boot lid
const COWL = -1.72, WIND = -.93, BACK = .98, DECK = 1.74;
const BELT = [[-2.88, .77], [-2.62, .84], [-2.2, .895], [-1.72, .95], [-1.12, .965], [0, .98], [1.05, 1.0], [1.74, 1.035], [2.45, 1.03], [2.85, .99]];
const belt = curve(BELT);
const RAIL_Y = [[-.93, 1.525], [-.5, 1.585], [.2, 1.605], [.6, 1.59], [.98, 1.535]];
const rail = curve(RAIL_Y);
const crown = (u) => 1 - u * u;

const archAt = (z) => {
  const c = AXLES.find((a) => Math.abs(z - a) < ARCH);
  return c === undefined ? SILL : Math.max(SILL, R + Math.sqrt(ARCH ** 2 - (z - c) ** 2));
};
/** Nose and tail: rounded in plan (the corners swept back and drawn in). */
function warp(p) {
  const u = p.x / W;
  if (p.z < -2.05) { const t = (-2.05 - p.z) / .83; p.z += t * .24 * u * u; p.x *= 1 - .085 * t * t; }
  if (p.z > 2.2) { const t = (p.z - 2.2) / .65; p.z -= t * .15 * u * u; p.x *= 1 - .06 * t * t; }
  return p;
}
/** The body's side at z, bottom to top: sill, lower door, crease, shoulder, edge. */
function side(s, z) {
  const b = belt(z), a = archAt(z);
  return [[.90, SILL], [.968, .37], [1, Math.min(.68, b - .17)], [.982, Math.min(.86, b - .075)], [.93, b]]
    .map(([k, y], i) => V(s * W * k, i < 4 && a > SILL ? Math.max(y, a + i * .017) : y, z));
}
/** The deck (bonnet, boot) at half width x. */
const deck = (x, z) => V(x, belt(z) + .055 * crown(Math.min(1, Math.abs(x) / EDGE)) + (Math.abs(x) > .2 && Math.abs(x) < .6 && z < 0 ? .014 : 0), z);
/** The side of the glasshouse: t 0 at the belt, 1 at the roof. */
const house = (s, z, t) => V(s * lerp(EDGE, TOP, t), lerp(belt(z), rail(z), t), z);
const roofAt = (x, z) => V(x, rail(z) + .085 * crown(Math.min(1, Math.abs(x) / TOP)), z);
/** Windscreen (front) and rear window: u −1…1 across, t 0 at the deck, 1 at the roof. */
const screen = (front, u, t) => {
  const [z0, z1, bow] = front ? [COWL, WIND, -1] : [DECK, BACK, 1];
  const lo = deck(u * EDGE, z0), hi = roofAt(u * TOP, z1);
  lo.z += bow * .09 * crown(u); hi.z += bow * .05 * crown(u);
  return lo.lerp(hi, t);
};

/** Stations between a and b: every knot of the curves and samples round the wheel arches. */
function stations(a, b) {
  const zs = [a, b, ...BELT.map(([z]) => z)];
  for (const c of AXLES) for (let i = 0; i <= 10; i++) zs.push(c - Math.cos((i * Math.PI) / 10) * ARCH);
  return [...new Set(zs.filter((z) => z >= a && z <= b).map((z) => +z.toFixed(4)))].sort((p, q) => p - q);
}

/** The body's side between two seams. */
function flank(q, s, a, b, paint = COAT, o) {
  q.sheet('side', stations(a, b).map((z) => side(s, z)), out(s), paint, o);
}
/** A ring of trim on the edge of a wheel arch. */
function archLip(q, s, c) {
  const at = (i, r, x) => { const a = (i * Math.PI) / 12; return V(s * x, Math.max(SILL, R + Math.sin(a) * r), c - Math.cos(a) * r); };
  const polys = [];
  for (let i = 0; i < 12; i++) polys.push([at(i, ARCH - .012, W * .992), at(i + 1, ARCH - .012, W * .992), at(i + 1, ARCH + .03, W * 1.004), at(i, ARCH + .03, W * 1.004)]);
  q.skin('arch-lip', polys, V(s, 0, 0), TRIM, { back: null });
}

// --- the pieces, by what the part is and where it sits ------------------------------------------

const SEAM = .007;
const strip = (s, xs) => xs.map((x) => s * x);

const doorSpan = (front) => [(front ? -1.12 : 0) + SEAM, (front ? 0 : 1.05) - SEAM];
/** The outline of a door's window: [z, height in the glasshouse] corners. */
const doorGlass = (front) => {
  const [a, b] = doorSpan(front);
  return front ? [[a + .055, .07], [a + .055, .70], [-.885, .895], [b - .06, .895], [b - .06, .07]] : [[a + .06, .07], [a + .06, .895], [.875, .895], [b - .075, .07]];
};

const PIECES = {
  /** Front centre board: half the bonnet, the grille and the bumper. */
  bonnet(q, s) {
    const xs = [0, .2, .6, HOOD - SEAM];
    q.sheet('bonnet', stations(FRONT, -1.74).map((z) => strip(s, xs).map((x) => deck(x, z))), UP, COAT);
    q.sheet('nose', [.56, .66, .77].map((y) => strip(s, [0, .42, HOOD]).map((x) => (y === .77 ? deck(x, FRONT) : V(x, y, FRONT)))), AHEAD, COAT);
    q.bar('grille', strip(s, [0, .3, .6]), [.575, .745], [FRONT - .022, FRONT + .03], TRIM, { ease: .012 });
    for (let i = 0; i < 4; i++) q.bar('grille-slat', strip(s, [0, .3, .575]), [.592 + i * .037, .606 + i * .037], [FRONT - .034, FRONT - .015], CHROME, { ease: .002, metal: true });
    if (s < 0) q.bar('badge', [-.045, .045], [.63, .69], [FRONT - .05, FRONT - .03], CHROME, { ease: .012, metal: true });
    q.bar('bumper', strip(s, [0, .42, HOOD]), [.33, .56], [FRONT - .075, FRONT + .06], COAT, { ease: .035 });
    q.bar('intake', strip(s, [0, .3, .62]), [.365, .47], [FRONT - .084, FRONT], TRIM, { ease: .012 });
    q.bar('lip', strip(s, [0, .42, HOOD]), [SILL - .02, .335], [FRONT - .05, FRONT + .08], TRIM, { ease: .015 });
    if (s < 0) q.bar('plate', [-.19, .19], [.475, .56], [FRONT - .092, FRONT - .07], flat(0xd9d6c4), { ease: .004 });
  },
  /** Front corner board: wing, bumper corner, indicator. */
  frontCorner(q, s) {
    flank(q, s, FRONT, -2.25 - SEAM);
    q.sheet('wing-top', stations(FRONT, -2.25).map((z) => [deck(s * HOOD, z), deck(s * 1.0, z), V(s * EDGE, belt(z), z)]), UP, COAT);
    q.sheet('nose', [.24, .5, .77].map((y) => strip(s, [HOOD, 1.0, EDGE]).map((x) => (y === .77 ? V(x, Math.abs(x) < EDGE ? deck(x, FRONT).y : belt(FRONT), FRONT) : V(x, y, FRONT)))), AHEAD, COAT);
    q.sheet('nose-corner', side(s, FRONT).map((v) => [V(s * 1.0, v.y, FRONT), v]), AHEAD, COAT);
    q.bar('bumper', strip(s, [HOOD, 1.0, 1.12, W * 1.005]), [.33, .56], [FRONT - .075, FRONT + .06], COAT, { ease: .035 });
    q.bar('lip', strip(s, [HOOD, 1.0, 1.15]), [SILL - .02, .335], [FRONT - .05, FRONT + .08], TRIM, { ease: .015 });
    q.bar('fog', strip(s, [.72, .9]), [.385, .455], [FRONT - .088, FRONT - .04], TRIM, { ease: .01 });
    q.bar('fog-lens', strip(s, [.765, .855]), [.395, .445], [FRONT - .095, FRONT - .07], LAMP, { ease: .008 });
  },
  headlight(q, s) {
    q.bar('housing', strip(s, [.62, .84, 1.0, 1.13]), [.59, .745], [FRONT - .03, FRONT + .09], TRIM, { ease: .015 });
    if (q.broken) return;
    q.bar('lens', strip(s, [.645, .84, .985]), [.608, .728], [FRONT - .044, FRONT + .02], LAMP, { ease: .012 });
    q.bar('indicator', strip(s, [1.0, 1.12]), [.608, .728], [FRONT - .042, FRONT + .07], AMBER, { ease: .012 });
  },
  /** Over a front wheel: the wing with its arch, the screen's outer part and pillar. */
  frontWheel(q, s) {
    flank(q, s, -2.25, -1.12 - SEAM);
    archLip(q, s, AXLES[0]);
    q.sheet('wing-top', stations(-2.25, COWL).map((z) => [deck(s * HOOD, z), deck(s * 1.0, z), V(s * EDGE, belt(z), z)]), UP, COAT);
    q.sheet('cowl', [0, .5].map((k) => [.5, .8, 1].map((u) => screen(true, s * u, 0).add(V(0, .004 - k * .12, -.02 + k * .3)))), UP, TRIM);
  },
  frontPillar(q, s) {
    q.sheet('pillar', [0, .5, 1].map((t) => [screen(true, s * .93, t), screen(true, s, t)]), V(s * .3, .6, -1), COAT);
    q.sheet('pillar-side', [0, .5, 1].map((t) => { const e = screen(true, s, t); return [e, V(e.x, e.y - .012, e.z + .06)]; }), out(s), COAT);
    // The fixed corner behind the pillar, carrying the mirror.
    const tri = [house(s, COWL + .05, 0), house(s, -1.12, 0), house(s, -1.12, .74)];
    q.skin('corner', [tri], out(s), TRIM);
  },
  /** The middle of the windscreen. */
  windscreen(q, s) {
    q.sheet('cowl', [0, .5].map((k) => [0, .25, .5].map((u) => screen(true, s * u, 0).add(V(0, .004 - k * .12, -.02 + k * .3)))), UP, TRIM);
  },
  wiper(q, s) {
    for (const [a, b] of [[.08, .46]]) {
      const p0 = screen(true, s * a, .055), p1 = screen(true, s * b, .10), n = V(0, .012, -.012);
      q.skin('wiper', [[p0.clone().add(n), p1.clone().add(n), p1.clone().add(n).add(V(0, .018, .012)), p0.clone().add(n).add(V(0, .018, .012))]], V(0, .6, -1), TRIM, { back: null });
    }
  },
  /** A door between seams a and b (z); the node's origin is its hinge. */
  door(q, s, front) {
    const [a, b] = doorSpan(front);
    flank(q, s, a, b, COAT, { thick: .085 });
    // Edges, so an open door is a solid thing.
    for (const [z, d] of [[a, AHEAD], [b, ASTERN]]) {
      const e = side(s, z);
      q.sheet('door-edge', [e, e.map((v) => V(v.x - s * .085, v.y, z))], d, COAT, { back: null });
    }
    const top = [side(s, a)[4], side(s, b)[4]];
    q.sheet('door-top', [top, top.map((v) => V(v.x - s * .085, v.y, v.z))], UP, TRIM, { back: null });
  },
  doorFrame(q, s, front) {
    const [a, b] = doorSpan(front), at = ([z, t]) => house(s, z, t), inner = doorGlass(front);
    const ring = front ? [[a, 0], [a, .76], [-.915, .965], [b, .965], [b, 0]] : [[a, 0], [a, .965], [.93, .965], [b, .0]];
    q.skin('frame', ring.map((_, i) => { const j = (i + 1) % ring.length; return [at(ring[i]), at(ring[j]), at(inner[j]), at(inner[i])]; }), out(s), TRIM, { thick: .035, flatIn: true });
  },
  /** What makes it a door: handle, rub strip, armrest, mirror. */
  doorFittings(q, s, front) {
    const [a, b] = doorSpan(front);
    const hz = b - .2, hx = side(s, hz)[3];
    q.box('handle', [Math.min(hx.x, hx.x + s * .03), .815, hz - .085, Math.max(hx.x, hx.x + s * .03), .85, hz + .085], .008, CHROME, METAL);
    const mid = side(s, (a + b) / 2)[1];
    q.box('strip', [Math.min(mid.x + s * .005, mid.x + s * .03), .40, a + .03, Math.max(mid.x + s * .005, mid.x + s * .03), .45, b - (front ? .03 : .06)], .006, TRIM);
    const cx = s * (W * .94 - .1);
    q.box('armrest', [Math.min(cx, cx - s * .09), .68, a + .3, Math.max(cx, cx - s * .09), .735, b - .16], .012, TRIM);
    if (front) {
      const m = house(s, a + .06, .1);
      q.box('mirror-arm', [Math.min(m.x - s * .02, m.x + s * .1), m.y, m.z - .025, Math.max(m.x - s * .02, m.x + s * .1), m.y + .035, m.z + .025], .006, TRIM);
      if (!q.broken) {
        q.box('mirror', [Math.min(m.x + s * .06, m.x + s * .26), m.y - .01, m.z - .055, Math.max(m.x + s * .06, m.x + s * .26), m.y + .125, m.z + .04], .025, COAT, { tint: true });
        q.box('mirror-glass', [Math.min(m.x + s * .08, m.x + s * .24), m.y + .01, m.z + .036, Math.max(m.x + s * .08, m.x + s * .24), m.y + .105, m.z + .046], .003, flat(0x9fb4bb));
      }
    }
  },
  roof(q, s, front) {
    const u = [0, .5, .9, 1], zs = (front ? [WIND, -.5, 0] : [0, .2, .6, BACK]);
    const at = (k, z) => { const v = roofAt(s * k * TOP, z); if (z === WIND) v.z -= .05 * crown(k); if (z === BACK) v.z += .05 * crown(k); return v; };
    q.sheet('roof', zs.map((z) => u.map((k) => at(k, z))), UP, COAT, { thick: .035 });
    q.sheet('gutter', zs.map((z) => [at(1, z), house(s, z, .955)]), out(s), COAT);
  },
  /** Over a rear wheel: the quarter panel, the C-pillar, the rear window's outer part. */
  rearWheel(q, s) {
    flank(q, s, 1.05 + SEAM, 2.15);
    archLip(q, s, AXLES[1]);
    q.sheet('quarter-top', stations(DECK, 2.15).map((z) => [deck(s * HOOD, z), deck(s * 1.0, z), V(s * EDGE, belt(z), z)]), UP, COAT);
    if (s < 0) q.box('fuel-flap', [-W * .99 - .008, .78, 2.0, -W * .97, .90, 2.12], .004, COAT, { tint: true });
  },
  rearPillar(q, s) {
    q.sheet('pillar', [0, .5, 1].map((t) => [screen(false, s * .9, t), screen(false, s, t)]), V(s * .3, .6, 1), COAT);
    const w = [house(s, 1.05 + SEAM, 0), house(s, .945, .955), house(s, BACK, 1), house(s, DECK, 0)];
    q.skin('c-pillar', [w], out(s), COAT);
  },
  rearWindow(q, s) {
    q.sheet('shelf', [BACK + .1, DECK].map((z) => strip(s, [0, .5, .9]).map((x) => V(x, belt(DECK) - .03, z))), UP, LINER);
  },
  bootLid(q, s) {
    const xs = [0, .42, HOOD - SEAM];
    q.sheet('lid', stations(DECK + .02, REAR).map((z) => strip(s, xs).map((x) => deck(x, z))), UP, COAT);
    q.sheet('tail', [.58, .8, .99].map((y) => strip(s, [0, .3, .62]).map((x) => (y === .99 ? deck(x, REAR) : V(x, y, REAR)))), ASTERN, COAT);
    q.sheet('tail-top', [.9, .99].map((y) => strip(s, [.62, HOOD - SEAM]).map((x) => (y === .99 ? deck(x, REAR) : V(x, y, REAR)))), ASTERN, COAT);
    if (s < 0) {
      q.bar('plate', [-.19, .19], [.66, .755], [REAR - .002, REAR + .012], flat(0xd9d6c4), { ease: .004 });
      q.bar('garnish', [-.26, 0, .26], [.79, .82], [REAR - .002, REAR + .022], CHROME, { ease: .006, metal: true });
    }
  },
  rearBumper(q, s) {
    q.bar('bumper', strip(s, [0, .42, HOOD]), [.34, .585], [REAR - .06, REAR + .075], COAT, { ease: .035 });
    q.bar('valance', strip(s, [0, .42, HOOD]), [SILL - .02, .345], [REAR - .08, REAR + .05], TRIM, { ease: .015 });
  },
  rearCorner(q, s) {
    flank(q, s, 2.15 + SEAM, REAR);
    q.sheet('deck', stations(2.15, REAR).map((z) => [deck(s * HOOD, z), deck(s * 1.0, z), V(s * EDGE, belt(z), z)]), UP, COAT);
    q.sheet('tail', [.24, .6, .9, .99].map((y) => strip(s, [.62, HOOD, 1.0, EDGE]).map((x) => (y === .99 ? V(x, Math.abs(x) < HOOD ? .9 : Math.abs(x) < EDGE ? deck(x, REAR).y : belt(REAR), REAR) : V(x, y, REAR)))), ASTERN, COAT);
    q.sheet('tail-corner', side(s, REAR).map((v) => [V(s * 1.0, v.y, REAR), v]), ASTERN, COAT);
    q.bar('bumper', strip(s, [HOOD, 1.0, 1.12, W * 1.005]), [.34, .585], [REAR - .06, REAR + .075], COAT, { ease: .035 });
    q.bar('valance', strip(s, [HOOD, 1.0, 1.15]), [SILL - .02, .345], [REAR - .08, REAR + .05], TRIM, { ease: .015 });
    q.bar('lamp-housing', strip(s, [.63, HOOD, 1.0, 1.135]), [.70, .895], [REAR - .09, REAR + .022], TRIM, { ease: .015 });
    if (q.broken) return;
    q.bar('tail-light', strip(s, [.65, HOOD, 1.0, 1.125]), [.785, .88], [REAR - .06, REAR + .036], RED, { ease: .012 });
    q.bar('reverse-light', strip(s, [.65, .84]), [.715, .775], [REAR - .04, REAR + .034], LAMP, { ease: .008 });
    q.bar('rear-indicator', strip(s, [.86, 1.0, 1.12]), [.715, .775], [REAR - .05, REAR + .034], AMBER, { ease: .008 });
  },
  /** Under everything: the floor of one tile, its rails, the wheel tub, the pillar between doors. */
  frame(q, s, [mx, my]) {
    const z0 = Math.max(FRONT + .1, -mx - 1), z1 = Math.min(REAR - .1, -mx), outer = my < 0 || my > 1;
    const wheel = mx === 1 || mx === -2, x0 = outer ? (wheel ? .70 : HOOD) : 0, x1 = outer ? (wheel ? .76 : mx === 2 || mx === -3 ? .98 : W * .9) : (wheel ? .70 : HOOD);
    const y = mx === 2 ? .3 : FLOOR;
    q.sheet('floor', [z0, z1].map((z) => strip(s, [x0, x1]).map((x) => V(x, y, z))), UP, mx === 0 || mx === -1 || mx === 1 ? CARPET : LINER, { back: RAIL, thick: .05 });
    if (!outer) q.box('rail', [Math.min(s * .52, s * .62), .16, z0, Math.max(s * .52, s * .62), .235, z1], .012, RAIL, METAL);
    else if (mx === 0 || mx === -1) q.box('rocker', [Math.min(s * (W * .9 - .1), s * W * .895), .2, z0, Math.max(s * (W * .9 - .1), s * W * .895), .36, z1], .02, RAIL, METAL);
    if (outer && wheel) {
      // The cabin floor beside the wheel, from the arch to the next tile.
      const [f0, f1] = mx === 1 ? [AXLES[0] + ARCH - .02, -1] : [1, AXLES[1] - ARCH + .02];
      q.sheet('floor-end', [f0, f1].map((z) => strip(s, [.70, W * .9]).map((x) => V(x, FLOOR, z))), UP, CARPET, { back: RAIL, thick: .05 });
      // The wheel tub: an arch over the wheel and its inner wall.
      const c = mx === 1 ? AXLES[0] : AXLES[1], at = (i, x) => V(s * x, Math.max(SILL, R + Math.sin((i * Math.PI) / 8) * (ARCH - .01)), c - Math.cos((i * Math.PI) / 8) * (ARCH - .01));
      const hood = [], wall = [];
      for (let i = 0; i < 8; i++) { hood.push([at(i, .73), at(i + 1, .73), at(i + 1, W * .97), at(i, W * .97)]); wall.push([V(s * .73, SILL, at(i, 0).z), V(s * .73, SILL, at(i + 1, 0).z), at(i + 1, .73), at(i, .73)]); }
      q.skin('tub', hood.map((f) => f), V(0, -1, 0), LINER);
      q.skin('tub-wall', wall, V(s, 0, 0), LINER);
    }
    if (outer && mx === 0) {
      const t = (k) => house(s, 0, k);
      q.sheet('b-pillar', [0, .95].map((k) => [-.05, .05].map((d) => { const v = t(k); return V(v.x - s * .045, v.y, d); })), out(s), TRIM);
      q.box('b-post', [Math.min(s * (EDGE - .12), s * (EDGE - .05)), .3, -.05, Math.max(s * (EDGE - .12), s * (EDGE - .05)), .98, .05], .01, RAIL, METAL);
    }
    if (mx === 2) q.box('cross', [Math.min(s * x0, s * Math.min(x1, .92)), .2, FRONT + .2, Math.max(s * x0, s * Math.min(x1, .92)), .29, FRONT + .3], .012, RAIL, METAL);
    if (mx === 1 && !outer) q.sheet('firewall', [FLOOR, .9].map((h) => strip(s, [0, HOOD]).map((x) => V(x, h, -1.62))), ASTERN, LINER);
    if (mx === -2 && !outer) q.sheet('bulkhead', [FLOOR, .98].map((h) => strip(s, [0, HOOD]).map((x) => V(x, h, 1.12))), AHEAD, LINER);
  },
  engine(q) {
    const c = -.12;
    q.box('block', [c - .27, .32, -2.5, c + .2, .62, -1.95], .03, STEEL, METAL);
    q.box('head', [c - .2, .62, -2.47, c + .13, .72, -1.98], .02, flat(0x3a3d42));
    for (let i = 0; i < 4; i++) q.box('coil', [c - .1, .72, -2.43 + i * .115, c + .03, .745, -2.37 + i * .115], .006, flat(0xb3261e));
    q.box('radiator', [-.5, .32, FRONT + .24, .5, .7, FRONT + .3], .01, layers(flat(0x1c1d20), (ctx, x, y, w, h) => { for (let i = 0; i < w; i += 2) fill(ctx, x + i, y, 1, h, 0x3a3c40); }));
    cyl(q.p, 'fan', 'z', [0, .5, FRONT + .33], .17, .03, 10, TRIM, q.opts());
  },
  battery(q) {
    q.box('battery', [-.74, .4, -2.42, -.5, .6, -2.15], .012, flat(0x222428));
    for (const [z, c] of [[-2.36, 0xb3261e], [-2.21, 0x3a3d42]]) q.box('terminal', [-.65, .6, z - .02, -.6, .63, z + .02], .004, flat(c));
  },
  tank(q) { q.box('tank', [-.68, .17, .95, -.1, .25, 1.45], .03, STEEL, METAL); },
  muffler(q) {
    cyl(q.p, 'muffler', 'x', [-.5, .22, 2.4], .085, .5, 10, STEEL, q.opts(METAL));
    cyl(q.p, 'pipe', 'z', [-.62, .2, 2.68], .032, .36, 8, CHROME, q.opts(METAL));
  },
  dashboard(q) {
    const xs = [-.99, -.5, 0, .5, .99], at = (x, [y, z]) => V(x, y, z);
    const prof = [[.93, -1.62], [.97, -1.36], [.94, -1.24], [.78, -1.2], [.6, -1.3]];
    q.sheet('dash', prof.map((p) => xs.map((x) => at(x, p))), V(0, .7, 1), LINER, { thick: .02 });
    q.box('binnacle', [-.70, .93, -1.36, -.30, 1.03, -1.2], .025, TRIM);
    q.box('gauges', [-.66, .945, -1.203, -.34, 1.01, -1.192], .003, layers(flat(0x0c0d10), (ctx, x, y, w, h) => {
      for (const k of [.27, .73]) { fill(ctx, x + Math.round(w * k) - 2, y + 1, 4, Math.max(1, h - 2), 0x3a4048); fill(ctx, x + Math.round(w * k), y + 1, 1, Math.max(1, h - 3), 0xe06a3a); }
    }));
    q.box('console', [-.13, FLOOR, -1.4, .13, .5, -.35], .03, LINER);
    q.box('gear-knob', [-.03, .5, -.8, .03, .62, -.74], .012, TRIM);
    q.box('vent', [-.16, .84, -1.215, .16, .9, -1.2], .004, TRIM);
  },
  stereo(q) { q.box('screen', [-.14, .69, -1.262, .14, .81, -1.216], .006, TRIM); q.box('display', [-.11, .715, -1.225, .11, .785, -1.208], .002, flat(0x3f8fb0)); },
};

/** A point of the body's side at height y. */
function sideAt(s, z, y) {
  const c = side(s, z);
  for (let i = 1; i < c.length; i++) if (y <= c[i].y) return c[i - 1].clone().lerp(c[i], Math.max(0, (y - c[i - 1].y) / Math.max(1e-4, c[i].y - c[i - 1].y)));
  return c[c.length - 1].clone();
}
/** Heavy-duty plating along the body's side. */
function flankPlating(q, s, a, b) {
  for (const y of [.56, .76]) {
    const zs = stations(a, b).filter((z) => archAt(z) < y - .05);
    for (const [from, to] of runs(zs)) {
      const line = zs.slice(from, to + 1).map((z) => sideAt(s, z, y));
      if (line.length < 2) continue;
      strap(q, 'plate', line, out(s), UP);
      const ends = [line[0].clone().lerp(line[1], .3), line[line.length - 1].clone().lerp(line[line.length - 2], .3)];
      rivets(q, ends, out(s));
    }
  }
}
/** Index runs of stations next to one another (a wheel arch in between splits a strap). */
function runs(zs) {
  const all = [];
  zs.forEach((z, i) => { if (!i || z - zs[i - 1] > .6) all.push([i, i]); else all[all.length - 1][1] = i; });
  return all;
}
/** Heavy-duty plating on a deck between stations a and b. */
function deckPlating(q, s, a, b, xs) {
  for (const x of xs) {
    const line = stations(a, b).map((z) => deck(s * x, z));
    strap(q, 'plate', line, UP, V(1, 0, 0), .07);
    rivets(q, [line[0].clone().lerp(line[line.length - 1], .06), line[0].clone().lerp(line[line.length - 1], .94)].map((v) => deck(v.x, v.z)), UP);
  }
}

/** Where people sit: mount → [x, y, z] of their feet's origin on the car, `drive`: at the wheel. */
const PLACES = { '0,0': { at: [-.5, -.29, -.38], drive: true }, '0,1': { at: [.5, -.29, -.38] }, '-1,0': { at: [-.46, -.29, .66] }, '-1,1': { at: [.46, -.29, .66] } };

/** CDDA's `car_sedan` body, place by place. */
function drawSedan(p) {
  const { slot, opening } = kitOf(p, { seats: PLACES }, warp);

  for (const my of [-1, 0, 1, 2]) {
    const s = my <= 0 ? -1 : 1, outer = my < 0 || my > 1;
    for (let mx = 2; mx >= -3; mx--) slot('floor', mx, my)('frame', FRAMES, (q) => PIECES.frame(q, s, [mx, my]), ANY);

    const nose = slot(outer ? 'corner' : 'bonnet', 2, my);
    nose('body', [...LOW, ...FULL], (q) => PIECES[outer ? 'frontCorner' : 'bonnet'](q, s));
    nose('plating', HEAVY.filter((id) => LOW.includes(id) || FULL.includes(id)), (q) => (outer ? flankPlating(q, s, FRONT + .5, -2.27) : deckPlating(q, s, FRONT + .1, -1.8, [.3, .68])));

    const front = slot('screen', 1, my), glassAt = (f, u0, u1) => [screen(f, s * u0, .03), screen(f, s * u0, .97), screen(f, s * u1, .97), screen(f, s * u1, .03)];
    front('body', [...GLAZED, ...FULL, ...LOW], (q) => PIECES[outer ? 'frontWheel' : 'windscreen'](q, s));
    if (outer) front('pillar', [...GLAZED, ...FULL], (q) => PIECES.frontPillar(q, s));
    else front('wiper', GLAZED, (q) => PIECES.wiper(q, s), { states: ['ok'] });
    opening(front, outer ? glassAt(true, .5, .93) : glassAt(true, 0, .5), V(0, .6, -1), GLAZED, FULL);

    const rear = slot('screen', -2, my);
    rear('body', [...GLAZED, ...FULL, ...LOW], (q) => PIECES[outer ? 'rearWheel' : 'rearWindow'](q, s));
    if (outer) rear('pillar', [...GLAZED, ...FULL], (q) => PIECES.rearPillar(q, s));
    opening(rear, outer ? glassAt(false, .5, .9) : glassAt(false, 0, .5), V(0, .6, 1), GLAZED, FULL);

    if (outer) {
      for (const mx of [0, -1]) {
        const first = mx === 0, [a, b] = doorSpan(first);
        const door = slot('door', mx, my, { at: [s * W * .93, 0, first ? -1.12 : 0], swing: ['y', s * 1.05] });
        door('body', [...DOORS, ...GLAZED, ...FULL, ...LOW], (q) => PIECES.door(q, s, first));
        door('frame', [...DOORS, ...GLAZED, ...FULL], (q) => PIECES.doorFrame(q, s, first));
        door('fittings', DOORS, (q) => PIECES.doorFittings(q, s, first));
        door('plating', HEAVY.filter((id) => id !== 'hdroof' && id !== 'hddoor_trunk'), (q) => flankPlating(q, s, a + .03, b - .03));
        opening(door, doorGlass(first).map(([z, t]) => house(s, z, t)), out(s), [...DOORS_GLASS, ...GLAZED], [...DOORS_BLANK, ...FULL]);
      }
      const tail = slot('corner', -3, my);
      tail('body', [...LOW, ...FULL], (q) => PIECES.rearCorner(q, s));
      tail('plating', HEAVY.filter((id) => LOW.includes(id) || FULL.includes(id)), (q) => flankPlating(q, s, 2.2, REAR - .25));
      slot('lamp', 2, my)('headlight', ['headlight*', 'wide_headlight*'], (q) => PIECES.headlight(q, s));
      for (const mx of [1, -2]) {
        const hub = slot('wheel', mx, my, { at: [s * TRACK, R, mx === 1 ? AXLES[0] : AXLES[1]] });
        hub('mount', ['wheel_mount*'], (q, node) => {
          const o = { parent: node, ppm: 44, ...METAL };
          cyl(p, 'disc', 'x', [-s * .06, 0, 0], .17, .03, 14, STEEL, o);
          cyl(p, 'axle', 'x', [-s * .2, 0, 0], .045, .3, 8, RAIL, o);
          cyl(p, 'bolts', 'x', [-s * .03, 0, 0], .06, .04, 5, CHROME, o);
        }, ANY);
        hub('wheel', ROAD_WHEELS, (q, node) => {
          const spin = p.group('spin', { parent: node });
          wheel(new Piece(p, spin, [0, 0, 0], q.broken, 'wheel', warp), s);
          if (q.broken) node.position.y -= .1;
        });
      }
    } else {
      for (const mx of [0, -1]) {
        const top = slot('roof', mx, my);
        top('body', ['roof', 'hdroof', 'roof_cloth', 'roof_wood'], (q) => PIECES.roof(q, s, mx === 0));
        top('plating', ['hdroof'], (q) => {
          for (const z of mx === 0 ? [-.72, -.2] : [.22, .74]) {
            const line = [0, .3, .6, .9].map((u) => roofAt(s * u * TOP, z));
            strap(q, 'plate', line, UP, V(0, 0, 1), .07);
            rivets(q, [line[1], line[3]], UP);
          }
        });
        slot('seat', mx, my)('seat', SEATS, (q, node) => {
          // Real-size seats (car-seats.js), at the size of this cabin.
          const k = 1.12, back = mx === -1, sub = Object.create(p);
          node.position.set((my - .5) * (back ? .92 : 1), FLOOR - .3 * k, back ? .62 : -.42);
          node.scale.set(back ? 1.55 : k, k, k);
          sub.root = node; sub.ppm = 48;
          (back ? benchSeat : recliningSeat)(sub);
        }, ANY);
      }
      const lid = slot('lid', -3, my, { at: [0, belt(DECK) + .03, DECK + .02], swing: ['x', -1.05] });
      lid('body', [...LIDS, ...LOW, ...FULL], (q) => PIECES.bootLid(q, s));
      lid('plating', HEAVY.filter((id) => LOW.includes(id) || FULL.includes(id) || LIDS.includes(id)), (q) => deckPlating(q, s, DECK + .08, REAR - .06, [.3, .66]));
      slot('bumper', -3, my)('body', [...LIDS, ...LOW, ...FULL], (q) => PIECES.rearBumper(q, s));
    }
  }

  slot('engine', 2, 0)('engine', ENGINES, (q) => PIECES.engine(q), ANY);
  slot('battery', 2, 0)('battery', ['battery_car', 'battery_motorbike*'], (q) => PIECES.battery(q), ANY);
  slot('tank', -2, -1)('tank', ['tank*'], (q) => PIECES.tank(q), ANY);
  slot('muffler', -3, 0)('muffler', ['muffler'], (q) => PIECES.muffler(q), ANY);
  slot('dashboard', 0, 0)('dashboard', ['dashboard', 'controls'], (q) => PIECES.dashboard(q), ANY);
  slot('stereo', 0, 0)('stereo', ['stereo'], (q) => PIECES.stereo(q), ANY);
  slot('controls', 0, 0, { at: [-.5, .90, -.90] })('controls', ['controls', 'controls_electronic', 'drive_by_wire_controls'], (q, node) => {
    node.rotation.x = -.38;
    const turn = p.group('steering', { parent: node });
    steering(new Piece(p, turn, [0, 0, 0], false, 'controls', warp));
    cyl(p, 'column', 'z', [0, 0, -.2], .03, .38, 8, TRIM, { parent: node, ppm: 44 });
  }, ANY);
}

export const VEHICLE_KITS = [{
  id: 'vehicle_sedan_kit', kit: true,
  ids: 'car_sedan car_sedan_diesel_i4 car_sedan_diesel_v6 car_sedan_electric car_sedan_luxury_electric car_sedan_luxury_v6 car_sedan_sports_electric car_sedan_sports_v12 car_sedan_sports_v6 car_sedan_v8'.split(' '),
  desc: 'Sedan (car_sedan), put together from its CDDA parts: every part its own node, cut from one body surface.',
  dir: 'vehicles', ppm: 44, source: 'tools/cubeclysm/page/vehicle-kit.js', batchByNode: true,
  build(p) {
    drawSedan(p);
    shareSwatches(p);
  },
}];
