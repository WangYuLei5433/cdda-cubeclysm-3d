// Parts library, the shell: the curved body of a vehicle that has no model of its own (one a player
// builds). Drawn like the modelled cars: one section swept round the vehicle (sill, crease, shoulder,
// glass leaning in to the roof), round corners, wheel arches, a bonnet falling to the nose, raked
// screens. It is cut into the pieces a tile can own; kit-rules.js names the piece each tile shows
// (`cell`), so every combination of tiles closes into one body.
//
// Cells: `<zone>/<side>/<corner at start><corner at end>/<arch, or for F and B: the body goes on>`
// for a side of a tile, along its run (F left to right, then R, B, L); a corner is 1 of the whole
// body, 2 of the glasshouse only; `<zone>/deck/<sides>` for a bonnet or boot lid; `roof/<sides>`,
// `canopy/<sides>` (on posts) and `under/<sides>` (the frame), the sides being those where the body
// ends. A shelf may serve several cells: `a|b`. All of it is drawn a tile wide; kit-rules.js draws
// it at the width of its column (half a tile at the flanks), so depths across the flanks count half.
import { V } from './lowpoly.js';
import {
  AMBER, ANY, CARPET, CHROME, COAT, DOORS, DOORS_BLANK, DOORS_GLASS, FULL, GLAZED, HEAVY, LAMP, LIDS, LINER, LOW, METAL, RAIL, RED, STEEL, TRIM, UP, fan, lerp,
} from './vehicle-core.js';
import { grain } from './parts-kit.js';

const BELT = .97, NOSE = .78, EAVES = 1.46, ROOF = 1.545, WHEEL_Y = .39, ARCH = .455, SEAM = .006;
const LEVELS = [.24, .37, .66, .88, 1]; // of the wall; the last is the belt
const INSET = { L: [.06, .02, 0, .012, .05], F: [.07, .015, 0, .02, .07], B: [.07, .015, 0, .012, .05] };
/** How far the glass leans in from belt to eaves. */
const LEAN = { L: [.05, .46], F: [.07, .62], B: [.05, .4] };
const RADIUS = { nose: .27, cab: .13, bed: .12, boot: .2 };
const SIDES = {
  F: { o: [0, -1], a: [1, 0], prev: 'L', next: 'R' }, R: { o: [1, 0], a: [0, 1], prev: 'F', next: 'B' },
  B: { o: [0, 1], a: [-1, 0], prev: 'R', next: 'L' }, L: { o: [-1, 0], a: [0, -1], prev: 'B', next: 'F' },
};
const as = (side) => (side === 'R' ? 'L' : side);

/** One side of a tile: points on it by run (u −.5….5), level and height. */
class Edge {
  constructor(zone, side, start, end, arch) {
    Object.assign(this, { zone, side, start, end, arch, ...SIDES[side] });
    this.out = V(this.o[0], .1, this.o[1]);
    this.r = RADIUS[zone];
  }

  /** `d(side)`: how far each side is drawn in at this level. Points from corner to corner. */
  line(d, us, y) {
    const mine = d(this.side), u0 = this.start ? -.5 + d(this.prev) : -.5, u1 = this.end ? .5 - d(this.next) : .5, r = this.r, pts = [];
    const put = (u, v) => { const p = V(this.a[0] * u + this.o[0] * (v), 0, this.a[1] * u + this.o[1] * (v)); p.y = y(p, u); p.u = u; pts.push(p); };
    const v = .5 - mine, a = u0 + (this.start ? r : 0), b = u1 - (this.end ? r : 0);
    if (this.start) for (const k of [45, 30, 15]) { const f = (k * Math.PI) / 180; put(a - Math.sin(f) * r, v - r + Math.cos(f) * r); }
    for (const u of us) put(Math.min(b, Math.max(a, u)), v);
    if (this.end) for (const k of [15, 30, 45]) { const f = (k * Math.PI) / 180; put(b + Math.sin(f) * r, v - r + Math.cos(f) * r); }
    return pts;
  }

  /** The straight run between the corners, at the widest level. */
  get run() { return [-.5 + (this.start ? this.r + .06 : 0), .5 - (this.end ? this.r + .06 : 0)]; }

  /** The shoulder's height: the bonnet falls to the nose on the foremost tile. */
  belt(p) {
    const falls = this.zone === 'nose' && (this.side === 'F' || (this.side === 'L' && this.end) || (this.side === 'R' && this.start));
    return falls ? lerp(NOSE, BELT, Math.min(1, p.z + .5)) : BELT;
  }

  stations() {
    const us = [-.5, -.25, 0, .25, .5];
    if (this.arch) for (let i = 0; i <= 12; i++) us.push(-Math.cos((i * Math.PI) / 12) * ARCH);
    return [...new Set(us.map((u) => +u.toFixed(4)))].sort((a, b) => a - b);
  }

  /** The wall at level k (0 the sill … 4 the belt), `off` proud of it. */
  wall(k, us = this.stations(), off = 0, height = null) {
    return this.line((s) => INSET[as(s)][k] - off, us, (p, u) => {
      const b = this.belt(p), y = height ?? (k === 4 ? b : Math.min(LEVELS[k], b - (4 - k) * .045));
      const arch = this.arch && Math.abs(u) < ARCH ? WHEEL_Y + Math.sqrt(ARCH ** 2 - u * u) + k * .012 : 0;
      return Math.max(y, Math.min(arch, b - .015 * (4 - k)));
    });
  }

  /** The glasshouse at t (0 the belt, 1 the eaves). */
  glass(t, us = [-.5, 0, .5]) {
    return this.line((s) => lerp(...LEAN[as(s)], t), us, () => lerp(BELT, EAVES, t));
  }

  /** The part of a line from its i-th to its j-th run point; −1 / Infinity: with the corner. */
  part(line, i, j) { const k = this.start ? 3 : 0; return line.slice(i < 0 ? 0 : k + i, j === Infinity ? undefined : k + j + 1); }

  /** A point of the glasshouse's straight part. */
  at(u, t) { return this.glass(t, [u]).at(this.start ? 3 : 0); }
}

/** A band along an edge between two heights, `off` proud of the wall. */
function band(q, name, e, y0, y1, off, paint, { us = [-.5, -.25, 0, .25, .5], from = -9, to = 9, ...o } = {}) {
  const row = (y, d) => { const k = y < .37 ? 0 : y < .66 ? 1 : 2; return e.line((s) => lerp(INSET[as(s)][k], INSET[as(s)][k + 1], (y - LEVELS[k]) / (LEVELS[k + 1] - LEVELS[k])) - d, us, () => y); };
  // The same points in every row: chosen on one, by their place along the run.
  const pick = row(y0, off).map((p) => p.u >= from - 1e-6 && p.u <= to + 1e-6), keep = (l) => l.filter((_, i) => pick[i]);
  if (pick.filter(Boolean).length < 2) return;
  const a = keep(row(y0, -.02)), b = keep(row(y0 + .015, off)), c = keep(row(y1 - .015, off)), d = keep(row(y1, -.02));
  q.sheet(name, [b, c], e.out, paint, { back: null, coarse: true, tint: paint === COAT, ...o });
  q.sheet(`${name}-top`, [c, d], UP, paint, { back: null, coarse: true, tint: paint === COAT, ...o });
  q.sheet(`${name}-foot`, [a, b], V(0, -1, 0), paint, { back: null, coarse: true, tint: paint === COAT, ...o });
  for (const [k, side] of [[0, -1], [b.length - 1, 1]]) q.skin(`${name}-end`, [[a[k], b[k], c[k], d[k]]], V(e.a[0] * side, 0, e.a[1] * side), paint, { back: null, coarse: true, ...o });
}

/** The wall below the belt, with what a car carries there. */
function wall(q, e, inner = false) {
  const { zone, side } = e;
  if (inner) { q.sheet('wall', [0, 4].map((k) => e.line((s) => INSET[as(s)][4], [-.5, .5], () => LEVELS[k])), e.out, COAT, { thick: .03 }); return; }
  q.sheet('wall', [0, 1, 2, 3, 4].map((k) => e.wall(k)), e.out, COAT, { coarse: true });
  if (zone === 'bed') {
    const top = e.wall(4), inner = e.line((s) => INSET[as(s)][4] + .07, e.stations(), () => BELT), foot = e.line((s) => INSET[as(s)][4] + .07, e.stations(), () => .27);
    q.sheet('rail', [top, inner], UP, TRIM, { back: null, coarse: true });
    q.sheet('liner', [inner, foot], V(-e.o[0], 0, -e.o[1]), LINER, { back: null, coarse: true });
  }
  if (e.arch) {
    const us = Array.from({ length: 13 }, (_, i) => -Math.cos((i * Math.PI) / 12)), ring = (r, off) => us.map((c) => { const u = c * r, y = Math.max(.24, WHEEL_Y + Math.sqrt(Math.max(0, r * r - u * u))); return V(e.a[0] * u + e.o[0] * (.5 + off), y, e.a[1] * u + e.o[1] * (.5 + off)); });
    q.sheet('arch-lip', [ring(ARCH - .008, 0), ring(ARCH + .032, .012)], e.out, TRIM, { back: null, coarse: true });
    q.sheet('tub', [ring(ARCH - .012, -.01), ring(ARCH - .012, -.42)], V(0, -1, 0), LINER, { coarse: true });
  }
  const ends = side === 'F' || side === 'B';
  if (ends) {
    band(q, 'bumper', e, .33, .55, .055, COAT);
    band(q, 'lip', e, .22, .335, .035, TRIM);
  } else {
    // The bumpers reach round the corners.
    for (const [corner, from, to] of [[e.start, -9, e.run[0] - .02], [e.end, e.run[1] + .02, 9]]) if (corner) { band(q, 'bumper', e, .33, .55, .055, COAT, { from, to }); band(q, 'lip', e, .22, .335, .035, TRIM, { from, to }); }
    if (!e.arch) band(q, 'rub', e, .4, .45, .014, TRIM, { from: e.run[0], to: e.run[1] });
  }
  if (side === 'F' && zone !== 'bed') {
    const from = e.start ? .46 : -.5, to = e.end ? -.46 : .5;
    band(q, 'grille', e, .575, .73, .008, TRIM, { from, to, us: [-.5, -.25, -.02, .02, .25, .5] });
    for (let i = 0; i < 3; i++) band(q, 'slat', e, .595 + i * .045, .615 + i * .045, .018, CHROME, { from, to, us: [-.5, -.02, .02, .5], ...METAL });
  }
  if (side === 'B' && !q.broken) {
    if (e.start) { band(q, 'tail-light', e, .7, .86, .02, RED, { to: .3, us: [-.5, -.2, .3, .5] }); band(q, 'indicator', e, .62, .69, .02, AMBER, { to: .3, us: [-.5, -.2, .3, .5] }); }
    if (e.end) { band(q, 'tail-light', e, .7, .86, .02, RED, { from: -.3, us: [-.5, -.3, .2, .5] }); band(q, 'indicator', e, .62, .69, .02, AMBER, { from: -.3, us: [-.5, -.3, .2, .5] }); }
  }
}

/** Pillars and rails round a tile's window: the corners are solid, a joint between tiles is thin. */
function pillars(q, e) {
  const [a, b] = post(e), arc = (i, j) => [0, .5, 1].map((t) => e.part(e.glass(t, [-.5, a, b, .5]), i, j));
  q.sheet('pillar', arc(-1, 1), e.out, e.start ? COAT : TRIM, { thick: .04 });
  q.sheet('pillar', arc(2, Infinity), e.out, e.end ? COAT : TRIM, { thick: .04 });
  for (const [t0, t1] of [[0, .05], [.94, 1]]) q.sheet('rail', [t0, t1].map((t) => e.part(e.glass(t, [a, b]), 0, 1)), e.out, TRIM, { thick: .03 });
}
/** The glass between the pillars, by run. The glass leans in at the corners, so they are wider there. */
const post = (e) => [e.start ? -.5 + e.r + .1 : -.5 + (e.side === 'F' ? .008 : .03), e.end ? .5 - e.r - .1 : .5 - (e.side === 'F' ? .008 : .03)];
const pane = (e, a, b, t0 = .05, t1 = .94) => [e.at(a, t0), e.at(a, t1), e.at(b, t1), e.at(b, t0)];

/** A door in a tile's side: skin, frame, handle; the node's origin is its hinge. */
function leaf(q, e, [a, b]) {
  const us = e.stations().filter((u) => u > a && u < b), row = (k) => e.part(e.wall(k, [a, ...us, b]), 0, us.length + 1);
  const rows = [0, 1, 2, 3, 4].map(row), deep = (v, d = .07) => V(v.x - e.o[0] * d, v.y, v.z - e.o[1] * d);
  q.sheet('door', rows, e.out, COAT, { thick: .06 });
  for (const [k, s] of [[0, -1], [rows[0].length - 1, 1]]) q.sheet('door-edge', [rows.map((r) => r[k]), rows.map((r) => deep(r[k]))], V(e.a[0] * s, 0, e.a[1] * s), COAT, { back: null });
  q.sheet('door-top', [rows[4], rows[4].map((v) => deep(v))], UP, TRIM, { back: null, coarse: true });
  band(q, 'rub', e, .4, .45, .014, TRIM, { from: a, to: b, us: [-.5, a, b, .5] });
  const h = e.start && !e.end ? a + .16 : e.side === 'L' ? a + .16 : b - .16, p = e.line((s) => INSET[as(s)][3] - .02, [h], () => .83).find((v) => Math.abs(v.u - h) < 1e-4);
  if (p) { const w = [Math.abs(e.a[0]) * .08 + .012, .018, Math.abs(e.a[1]) * .08 + .012]; q.box('handle', [p.x - w[0], p.y - w[1], p.z - w[2], p.x + w[0], p.y + w[1], p.z + w[2]], .006, CHROME, METAL); }
}
function leafFrame(q, e, [a, b]) {
  const o = [[a, 0], [a, .985], [b, .985], [b, 0]], i = [[a + .055, .06], [a + .055, .92], [b - .055, .92], [b - .055, .06]], P = ([u, t]) => e.at(u, t);
  q.skin('frame', o.map((_, k) => { const j = (k + 1) % 4; return [P(o[k]), P(o[j]), P(i[j]), P(i[k])]; }), e.out, TRIM, { thick: .035, flatIn: true });
}

/** The bonnet or boot lid of a tile: its outline at the shoulder, closed flat. */
function deck(q, zone, sides) {
  const pts = [];
  for (const side of 'FRBL') {
    const S = SIDES[side], start = sides.includes(S.prev), end = sides.includes(S.next), e = new Edge(zone, side, start, end, false);
    if (sides.includes(side)) pts.push(...e.wall(4, [-.5, 0, .5]));
    else for (const u of [start ? -.5 + INSET[as(S.prev)][4] : -.5, end ? .5 - INSET[as(S.next)][4] : .5]) pts.push(V(S.a[0] * u + S.o[0] * .5, 0, S.a[1] * u + S.o[1] * .5));
  }
  const falls = zone === 'nose' && sides.includes('F'), high = (z) => (falls ? lerp(NOSE, BELT, Math.min(1, z + .5)) : BELT);
  for (const p of pts) p.y = high(p.z);
  // It reaches on under the glass, whose round corners would leave a gap.
  for (const p of pts) if (zone === 'nose' ? p.z > .499 : p.z < -.499) { p.z += zone === 'nose' ? .2 : -.2; p.x *= Math.abs(p.x) < .4999 ? .9 : 1; }
  const ring = pts.filter((p, i) => p.distanceTo(pts[(i + 1) % pts.length]) > 1e-3), mid = V(0, high(0) + 0, 0);
  q.skin('deck', ring.map((p, i) => [mid, p, ring[(i + 1) % ring.length]]), UP, COAT, { thick: .03 });
}
/** A roof tile; `canopy`: on posts, not on walls. */
function roof(q, sides, canopy = false) {
  const inset = canopy ? { F: .1, L: .1, R: .1, B: .1 } : { F: LEAN.F[1], L: LEAN.L[1], R: LEAN.L[1], B: LEAN.B[1] };
  const d = (more) => (s) => (sides.includes(s) ? inset[s] + (s === 'L' || s === 'R' ? 1.8 : 1) * more : 0), edge = (side, more, y) => new Edge('cab', side, sides.includes(SIDES[side].prev), sides.includes(SIDES[side].next), false).line(d(more), [-.5, 0, .5], () => y);
  const all = [...'FRBL'].flatMap((side) => (sides.includes(side) ? edge(side, .07, ROOF) : [[-.5, SIDES[side].prev], [.5, SIDES[side].next]].map(([u, s]) => { const S = SIDES[side], v = u + (u < 0 ? 1 : -1) * d(.07)(s); return V(S.a[0] * v + S.o[0] * .5, ROOF, S.a[1] * v + S.o[1] * .5); })));
  const ring = all.filter((p, i) => p.distanceTo(all[(i + 1) % all.length]) > 1e-3), mid = ring.reduce((m, p) => m.add(p), V(0, 0, 0)).multiplyScalar(1 / ring.length);
  q.skin('roof', ring.map((p, i) => [mid, p, ring[(i + 1) % ring.length]]), UP, COAT, { thick: .03 });
  for (const side of sides) q.sheet('eaves', [edge(side, 0, EAVES), edge(side, .025, EAVES + .055), edge(side, .07, ROOF)], V(SIDES[side].o[0], .8, SIDES[side].o[1]), COAT, { thick: .03 });
  if (canopy) for (const side of sides) if (sides.includes(SIDES[side].next)) {
    const S = SIDES[side], N = SIDES[S.next], at = (v) => [(S.o[0] + N.o[0]) * v, (S.o[1] + N.o[1]) * v], [x0, z0] = at(.42), [x1, z1] = at(.36);
    const rows = [[x0, .27, z0], [x0, BELT, z0], [x1, EAVES + .03, z1]], w = .03;
    for (const [nx, nz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) q.sheet('post', rows.map(([x, y, z]) => [-w, w].map((t) => V(x + (nx ? nx * w * 1.6 : t * 1.6), y, z + (nz ? nz * w : t)))), V(nx, 0, nz), TRIM, { back: null, coarse: true });
  }
}
/** The frame under a tile, drawn in under the sills, and its floor. */
function under(q, sides) {
  const d = (s) => (sides.includes(s) ? .11 : 0), x0 = -.5 + d('L'), x1 = .5 - d('R'), z0 = -.5 + d('F'), z1 = .5 - d('B'), c = .16;
  const pts = [];
  for (const [x, z, a, b] of [[x0, z0, 'L', 'F'], [x1, z0, 'F', 'R'], [x1, z1, 'R', 'B'], [x0, z1, 'B', 'L']]) {
    if (!sides.includes(a) || !sides.includes(b)) { pts.push([x, z]); continue; }
    const sx = -Math.sign(x) * c, sz = -Math.sign(z) * c, along = [[x, z + sz], [x + sx, z]];
    pts.push(...(a === 'L' || a === 'R' ? along : along.reverse()));
  }
  const at = (y) => pts.map(([x, z]) => V(x, y, z));
  q.skin('floor', fan(at(.27)), UP, CARPET, { back: null });
  q.skin('belly', fan(at(.2)), V(0, -1, 0), RAIL, { back: null });
  const lo = at(.2), hi = at(.27);
  for (let i = 0; i < pts.length; i++) { const j = (i + 1) % pts.length, m = hi[i].clone().add(hi[j]); if (Math.abs(m.x) < .999 && Math.abs(m.z) < .999) q.skin('edge', [[lo[i], lo[j], hi[j], hi[i]]], V(m.x, 0, m.z), RAIL, { back: null }); }
}
/** Armour plates bolted on below the belt. */
function plates(q, e, paint, spans) {
  if (e.arch && e.zone === 'nose') return;
  for (const [from, to] of spans) band(q, 'armour', e, e.arch ? .885 : .36, e.arch ? .955 : e.zone === 'nose' ? .74 : .84, .05, paint, { from, to, us: [-.5, from, to, .5], tint: false });
}
const PLATES = [['plating_military', 0x5a6045], ['plating_steel plating_spiked spring_plate', 0x8d9196], ['plating_hard', 0x565b62], ['plating_superalloy', 0x8f9fb0], ['rebar_plate', 0x7a5a48], ['plating_chitin plating_acidchitin', 0x6b4a35], ['plating_wood', 0x9a7146]];
const PLATED = PLATES.flatMap(([ids]) => ids.split(' '));
const armour = (look, e, spans) => {
  look('straps', HEAVY, (q) => { for (const y of e.zone === 'nose' ? (e.arch ? [] : [.47]) : e.arch ? [.9] : [.47, .8]) for (const [from, to] of spans) band(q, 'strap', e, y, y + .05, .022, STEEL, { from, to, us: [-.5, from, to, .5], tint: false, ...METAL }); }, ANY); for (const [ids, hex] of PLATES) look(`armour-${ids.split(' ')[0]}`, ids.split(' '), (q) => plates(q, e, grain(hex), spans), ANY); };

const ROOFS = ['roof', 'hdroof', 'roof_cloth', 'roof_wood'], subsets = (letters) => Array.from({ length: 2 ** letters.length }, (_, i) => [...letters].filter((_, k) => i & (1 << k)).join(''));

/** Puts the shell on the library's shelves; `kit`: kitOf's. */
export function shellParts(kit) {
  const { shelf, opening } = kit, REAR = ['door_trunk', 'hddoor_trunk', 'hatchback_trunk'], LEAVES = [...DOORS, ...REAR], flags = [false, true];
  /** Every cell with these corners; `at`: the figures a corner may have. */
  const cells = (zone, side, a, b, xs) => a.flatMap((i) => b.flatMap((j) => xs.map((x) => `${zone}/${side}/${i}${j}/${+x}`))).join('|');
  for (const zone of ['nose', 'cab', 'bed', 'boot']) for (const side of 'FRBL') {
    if ((zone === 'nose' && side === 'B') || (zone === 'boot' && side === 'F')) continue;
    const S = SIDES[side], cab = zone === 'cab', flank = side === 'L' || side === 'R', whole = (on) => (on ? [1] : cab ? [0, 2] : [0]), round = (on) => (on ? [1, 2] : [0]);
    const panels = cab ? [...GLAZED, ...FULL, ...LOW] : [...LOW, ...LIDS, ...FULL, ...PLATED, 'trunk_floor'];
    if (cab && !flank) shelf('shell', 'shell', { cell: cells(zone, side, [0, 2], [0, 2], [1]) })('wall', [...panels, ...LEAVES], (q) => wall(q, new Edge(zone, side, false, false, false), true), ANY);
    for (const start of flags) for (const end of flags) {
      // The nose has no corner behind, the boot none before: the cabin stands there.
      if (zone === 'nose' && ((start && S.prev === 'B') || (end && S.next === 'B'))) continue;
      if (zone === 'boot' && ((start && S.prev === 'F') || (end && S.next === 'F'))) continue;
      for (const arch of flank ? flags : [false]) {
        const e = new Edge(zone, side, start, end, arch), look = shelf('shell', 'shell', { cell: cells(zone, side, whole(start), whole(end), [arch]), leaf: cab ? false : undefined });
        look('wall', panels, (q) => wall(q, e));
        armour(look, e, start || end ? [[Math.max(e.run[0], -.47), Math.min(e.run[1], .47)]] : [[-.47, -.02], [.02, .47]]);
      }
      if (!cab) continue;
      const e = new Edge(zone, side, start, end, false), [a, b] = post(e), glass = shelf('glass', 'shell', { cell: cells(zone, side, round(start), round(end), flags), leaf: false });
      glass('pillars', panels, (q) => pillars(q, e), ANY);
      opening(glass, pane(e, a, b), V(e.o[0], .35, e.o[1]), GLAZED, FULL);
      // A doorway: the wall's corners stay, the leaf swings on its leading edge.
      const span = [start ? e.run[0] + (S.prev === 'F' ? .3 : 0) : -.5 + SEAM, end ? e.run[1] - (S.next === 'F' ? .3 : 0) : .5 - SEAM];
      const cell = cells(zone, side, round(start), round(end), flags);
      if (start || end) shelf('shell', 'shell', { cell, leaf: true })('jamb', LEAVES, (q) => {
        const us = [-.5, ...span, .5];
        for (const [i, j] of [start && [-1, 1], end && [2, Infinity]].filter(Boolean)) { q.sheet('wall', [0, 1, 2, 3, 4].map((k) => e.part(e.wall(k, us), i, j)), e.out, COAT, { coarse: true }); q.sheet('pillar', [0, .5, 1].map((t) => e.part(e.glass(t, us), i, j)), e.out, COAT, { thick: .04 }); }
      }, ANY);
      const hinge = side === 'L' ? span[1] : span[0], far = side === 'L' ? -1 : 1, at = e.line((s) => INSET[as(s)][3], [hinge], () => 0).find((p) => Math.abs(p.u - hinge) < 1e-3) ?? V(0, 0, 0);
      const dir = [S.a[0] * far, S.a[1] * far], turn = Math.sign(dir[1] * S.o[0] - dir[0] * S.o[1]);
      const door = shelf('door', 'shell', { cell, leaf: true, at: [at.x, 0, at.z], swing: ['y', turn * 1.05] });
      door('body', LEAVES, (q) => leaf(q, e, span));
      door('frame', LEAVES, (q) => leafFrame(q, e, span));
      opening(door, pane(e, span[0] + .055, span[1] - .055, .06, .92), V(e.o[0], .35, e.o[1]), [...DOORS_GLASS, ...REAR], DOORS_BLANK);
      armour(door, e, [[span[0] + .04, span[1] - .04]]);
    }
  }
  for (const zone of ['nose', 'boot']) for (const sides of subsets(zone === 'nose' ? 'FRL' : 'RBL')) {
    shelf('deck', 'shell', { cell: `${zone}/deck/${sides}`, at: [0, BELT, zone === 'nose' ? .5 : -.5], swing: ['x', zone === 'nose' ? 0 : -1] })('deck', [...LOW, ...LIDS, ...FULL, ...PLATED, 'trunk*'], (q) => deck(q, zone, sides));
  }
  for (const sides of subsets('FRBL')) {
    shelf('roof', 'shell', { cell: `roof/${sides}` })('roof', ROOFS, (q) => roof(q, sides));
    if (sides) shelf('roof', 'shell', { cell: `canopy/${sides}` })('roof', ROOFS, (q) => roof(q, sides, true));
    shelf('frame', 'shell', { cell: `under/${sides}` })('frame', ['frame', 'hdframe', 'xlframe', 'improvised_frame'], (q) => under(q, sides), ANY);
  }
  shelf('floor', 'shell', { cell: 'bed/floor' })('liner', ['trunk', 'trunk_floor'], (q) => { q.box('liner', [-.49, .27, -.5, .49, .285, .5], .004, LINER); for (const x of [-.4, -.2, 0, .2, .4]) q.box('rib', [x - .04, .285, -.5, x + .04, .3, .5], .004, LINER); }, ANY);
  // Headlights sit in the nose, out towards the corners.
  for (const zone of ['nose', 'cab', 'bed']) for (const [start, end] of [[false, false], [true, false], [false, true], [true, true]]) {
    const e = new Edge(zone, 'F', start, end, false);
    shelf('lamp', 'shell', { cell: `${zone}/F/${+start}${+end}/0` })('headlight', ['headlight*', 'wide_headlight*'], (q) => {
      for (const [from, to] of start === end ? [[-.42, -.12], [.12, .42]] : start ? [[-.2, .42]] : [[-.42, .2]]) {
        band(q, 'housing', e, .575, .745, .022, TRIM, { from, to, us: [-.5, from, to, .5] });
        if (!q.broken) band(q, 'lens', e, .592, .728, .034, LAMP, { from: from + .03, to: to - .03, us: [-.5, from + .03, to - .03, .5] });
      }
      if (start !== end && !q.broken) band(q, 'indicator', e, .592, .728, .02, AMBER, start ? { to: -.22, us: [-.5, -.22, .5] } : { from: .22, us: [-.5, .22, .5] });
    });
  }
}
