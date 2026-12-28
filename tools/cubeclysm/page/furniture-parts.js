// Joinery and fittings shared by the redrawn furniture (furniture-draw.js), in millimetres.
import { M, box, opening, corners, drum, enamel, flat, gap, glass, line, loft, panel, pillow, pin, rect, ringY, rod, slab, spot, steel, tint, tube, turn, bend } from './furniture-draw.js';

/** Four legs under a w × d top, h high: square, tapered to the foot and splayed outward by `splay`. */
export function legs4(c, m, w, d, h, { s = 58, foot = s * .62, inset = 12, splay = 0, name = 'leg', cz = 0 } = {}) {
  for (const [x, z] of corners(w / 2 - inset - s / 2, d / 2 - inset - s / 2, 0, cz)) {
    const X = Math.sign(x), Z = Math.sign(z - cz), sq = (r, y, dx) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [x + X * dx + a * r, y, z + Z * dx + b * r]);
    loft(c, name, m, [sq(foot / 2, 0, splay + (s - foot) / 2 * 0), sq(s / 2, h * .82, splay * .18), sq(s / 2, h, 0)], { crisp: true });
  }
}
/** Rails joining four legs just under a top. */
export function apron(c, m, w, d, y0, y1, { t = 22, inset = 26, cz = 0, name = 'apron' } = {}) {
  const X = w / 2 - inset, Z = d / 2 - inset;
  for (const s of [-1, 1]) { box(c, name, m, [-X, y0, cz + s * Z - t / 2, X, y1, cz + s * Z + t / 2], { b: 3, skip: 'T' }); box(c, name, m, [s * X - t / 2, y0, cz - Z, s * X + t / 2, y1, cz + Z], { b: 3, skip: 'T' }); }
}
/** A round knob standing out of a front at z. */
export const knob = (c, m, x, y, z, r = 13) => turn(c, 'knob', m, [[-r * 1.7, 0], [-r * 1.6, r * .7], [-r, r], [-r * .5, r * .55], [2, r * .5]], { at: [x, y, z], axis: 'z', n: 8 });
/** A bar pull: along x, or upright. */
export function pull(c, m, x, y, z, len = 110, { up = false, r = 5, out = 24 } = {}) {
  const e = len / 2, q = (t, o) => (up ? [x, y + t, z - o] : [x + t, y, z - o]);
  tube(c, 'pull', m, bend([q(-e, -2), q(-e, out), q(e, out), q(e, -2)], 9, 2), r, { n: 6 });
}
/** A cup pull (drawer). */
export const cup = (c, m, x, y, z, w = 80) => slab(c, 'cup pull', m, 'x', [[z + 1, y + 16], [z - 20, y + 12, 8], [z - 22, y - 12, 4], [z - 16, y - 12], [z - 14, y + 4], [z + 1, y + 6]], x - w / 2, x + w / 2, { b: 2 });
/** A framed door leaf at front z (its face at z − t): stiles and rails round a sunk panel; `back`: its inside shows too (a door that opens). */
export function leaf(c, m, x0, y0, x1, y1, z, { t = 20, f = 58, pane, marks = [], name = 'door', back = false } = {}) {
  slab(c, `${name} frame`, m, 'z', [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], z - t, z, { holes: [[[x0 + f, y0 + f], [x1 - f, y0 + f], [x1 - f, y1 - f], [x0 + f, y1 - f]]], b: 4, skip: back ? '' : 'B' });
  box(c, `${name} panel`, pane ?? tint(m, .94), [x0 + f - 2, y0 + f - 2, z - t * .45, x1 - f + 2, y1 - f + 2, z - 1], { b: 0, skip: pane?.kind === 'glass' || back ? 'LRTD' : 'LRTDB', F: marks });
}
/** A flat drawer or door front standing proud of a carcass at z. */
export const front = (c, m, x0, y0, x1, y1, z, { t = 18, name = 'drawer', ...opts } = {}) => box(c, name, m, [x0, y0, z - t, x1, y1, z], { b: 5, skip: 'B', ...opts });
/** A cabinet's shell with a dark toe kick; the front plane at z0. */
export function carcass(c, m, x0, z0, x1, z1, h, { kick = 80, inset = 50, y = 0, ...opts } = {}) {
  if (kick) box(c, 'toe kick', tint(m, .45), [x0 + 8, y, z0 + inset, x1 - 8, y + kick + 2, z1 - 8], { b: 0, skip: 'TDB' });
  box(c, 'carcass', m, [x0, y + kick, z0, x1, h, z1], { b: 4, skip: kick ? '' : 'D', ...opts });
}
/** An open cupboard: sides, top, bottom, back and `shelves` heights, seen into from the front. */
export function hollow(c, m, x0, y0, z0, x1, y1, z1, { t = 22, shelves = [], inner = tint(m, .78), back = tint(m, .62), shelf = m, name = 'cabinet' } = {}) {
  for (const s of [0, 1]) box(c, `${name} side`, m, [s ? x1 - t : x0, y0, z0, s ? x1 : x0 + t, y1, z1], { b: 4 });
  box(c, `${name} top`, m, [x0 + t, y1 - t, z0 + 1, x1 - t, y1, z1], { b: 3, skip: 'LR' }); box(c, `${name} bottom`, inner, [x0 + t, y0, z0 + 2, x1 - t, y0 + t, z1], { b: 3, skip: 'LR' });
  box(c, `${name} back`, back, [x0 + t, y0 + t, z1 - 12, x1 - t, y1 - t, z1], { b: 0, skip: 'LRTD' });
  for (const y of shelves) box(c, `${name} shelf`, shelf, [x0 + t, y - 9, z0 + 14, x1 - t, y + 9, z1 - 12], { b: 3, skip: 'LRB' });
}
/** An open-topped chest: walls t thick round a hollow, its bottom raised to `floor` (what lies in it is near the rim). */
export function tub(c, name, m, [x0, y0, z0, x1, y1, z1], { t = 30, floor = y0 + 20, inner = tint(m, .7), ...opts } = {}) {
  const ring = (d) => [[x0 + d, z0 + d], [x1 - d, z0 + d], [x1 - d, z1 - d], [x0 + d, z1 - d]];
  slab(c, name, m, 'y', ring(0), y0, y1, { holes: [ring(t)], b: 6, ...opts });
  slab(c, `${name} lining`, inner, 'y', ring(t - 1), floor - 4, y1 - 8, { holes: [ring(t + 6)], b: 0, skip: 'TD' });
  box(c, `${name} bottom`, inner, [x0 + t - 2, y0, z0 + t - 2, x1 - t + 2, floor, z1 - t + 2], { b: 0, skip: 'LRFB' });
}
/** A drawer with its front at f, drawn shut, that slides `out` mm: a box `depth` deep behind the front, its bottom raised so that the front does not hide what lies in it; draw() adds its handle. */
export function drawer(c, name, m, [x0, y0, x1, y1], f, depth, out, { t = 18, inner = tint(m, .85), ...opts } = {}, fittings) {
  const lip = Math.min(95, (y1 - y0) * .58), y = y1 - lip;
  opening(c, name, [0, 0, f], { slide: [0, 0, -out], room: lip + 8 }, () => {
    box(c, 'drawer', m, [x0, y0, f - t, x1, y1, f], { b: 5, ...opts });
    const a = x0 + 16, b = x1 - 16, h = y + lip * .5;
    box(c, 'drawer bottom', inner, [a, y0 + 10, f - 1, b, y, f + depth], { b: 0 });
    for (const x of [a, b - 12]) box(c, 'drawer side', inner, [x, y0 + 10, f - 1, x + 12, h, f + depth], { b: 0 });
    box(c, 'drawer back', inner, [a, y0 + 10, f + depth - 12, b, h, f + depth], { b: 0 });
    fittings?.();
  });
}
/** Small rubber or metal feet under a base. */
export const feet = (c, w, d, { h = 25, r = 18, m = M.rubber, cz = 0 } = {}) => { for (const [x, z] of corners(w / 2 - r * 1.8, d / 2 - r * 1.8, 0, cz)) drum(c, 'foot', m, [x, 0, z], r, h + 2, { n: 8 }); };
/** A swivel castor: wheel, fork, stem; its top at h. */
export function castor(c, x, z, h = 80, { r = h * .38, m = M.gray } = {}) {
  turn(c, 'castor wheel', M.rubber, [[-r * .35, r * .8], [-r * .25, r], [r * .25, r], [r * .35, r * .8]], { at: [x, r, z], axis: 'x', n: 10 });
  for (const s of [-1, 1]) slab(c, 'castor fork', m, 'x', [[z - r * .3, r * .7], [z + r * .3, r * .7], [z + r * .6, r * 2.1], [z - r * .6, r * 2.1]], x + s * r * .55 - 2, x + s * r * .55 + 2, { b: 0 });
  box(c, 'castor plate', m, [x - r * .7, r * 2.05, z - r * .7, x + r * .7, h, z + r * .7], { b: 1 });
}
/** A louvred vent painted on a face. */
export const louvre = (u0, v0, u1, v1, n = 6, m = .4) => (pic) => { const s = (v1 - v0) / n; for (let i = 0; i < n; i++) { rect(u0, v0 + i * s + s * .2, u1, v0 + i * s + s * .7, m)(pic); line([[u0, v0 + i * s + s * .15], [u1, v0 + i * s + s * .15]], 1.18, 3)(pic); } };
/** A digital display and a row of buttons, on a front. */
export const display = (u0, v0, u1, v1, s, col = 0x7de0b8) => (pic) => { rect(u0, v0, u1, v1, 0x101615)(pic); const { ctx, X, Y, sy } = pic, h = (v1 - v0) * .62; if (h * sy >= 4) { ctx.fillStyle = `#${col.toString(16).padStart(6, '0')}`; ctx.font = `bold ${Math.round(h * sy)}px monospace`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s, X((u0 + u1) / 2), Y((v0 + v1) / 2)); } else rect(u0 + 5, (v0 + v1) / 2 - 4, u1 - 5, (v0 + v1) / 2 + 4, col)(pic); };
/** Screw heads or rivets at places. */
export const rivets = (list, r = 6, m = .55) => (pic) => { for (const [u, v] of list) { spot(u, v, r, m)(pic); spot(u, v + r * .3, r * .5, 1.3)(pic); } };
/** A tap: spout curving toward the user (−z) from (x, y, z), with two handles or a lever. */
export function tap(c, x, y, z, { h = 170, out = 150, m = M.chrome, cross = true, r = 11 } = {}) {
  drum(c, 'tap base', m, [x, y, z], r * 2, 12, { n: 10, b: 3 }); tube(c, 'spout', m, bend([[x, y + 8, z], [x, y + h, z], [x, y + h, z - out], [x, y + h - 45, z - out]], h * .4, 4), r, { n: 8 });
  if (cross) for (const s of [-1, 1]) { drum(c, 'handle stem', m, [x + s * 85, y, z], r * 1.1, 45, { n: 8 }); for (const a of [0, 1]) rod(c, 'cross handle', m, [x + s * 85 - (a ? 0 : 26), y + 42, z - (a ? 26 : 0)], [x + s * 85 + (a ? 0 : 26), y + 42, z + (a ? 26 : 0)], 6); }
  else rod(c, 'lever', m, [x, y + h * .55, z], [x + 70, y + h * .75, z], 6);
}
/** A mattress: soft edges, piping, tufts. */
export function mattress(c, [x0, y0, z0, x1, y1, z1], m = M.linen, { stripe = 0x7c8ea8, tuft = 4 } = {}) {
  const w = 14, quilt = (pic) => { for (const x of Array.from({ length: tuft }, (_, i) => x0 + ((i + .5) / tuft) * (x1 - x0))) for (const z of Array.from({ length: tuft }, (_, i) => z0 + ((i + .5) / tuft) * (z1 - z0))) { spot(x, z, 24, .93)(pic); spot(x, z, 8, .7)(pic); } };
  pillow(c, 'mattress', m, [x0, y0, z0, x1, y1, z1], { r: 45, puff: 10, all: [(pic) => { const [u0, v0, u1, v1] = pic.box; for (let u = u0 + 40; u < u1; u += 90) line([[u, v0], [u, v1]], stripe, 9)(pic); line([[u0, v0 + 16], [u1, v0 + 16]], .7, 6)(pic); line([[u0, v1 - 16], [u1, v1 - 16]], .7, 6)(pic); }], T: [quilt] });
}
/** A bed pillow. */
export const headrest = (c, x, y, z, w = 420, d = 260, m = M.linen) => pillow(c, 'pillow', m, [x - w / 2, y, z - d / 2, x + w / 2, y + 95, z + d / 2], { r: 70, puff: 40, k: 3 });
/** Books standing between x0 and x1 on a shelf at y. */
export function books(c, x0, x1, y, z0, h, r, colors = [0x7c2f2a, 0x2f4a6b, 0x3c5c40, 0xb08b45, 0x4a3a5a, 0xc8bfa8, 0x24323a, 0x8a5a32]) {
  for (let x = x0; x < x1 - 14;) { const w = Math.min(x1 - x, 20 + r() * 30), t = h * (.72 + r() * .28), k = colors[Math.floor(r() * colors.length)]; box(c, 'book', flat(k), [x, y, z0 + r() * 12, x + w - 2, y + t, z0 + 150], { b: 0, skip: 'BD', F: [rect(x + 3, y + t * .7, x + w - 5, y + t * .78, 1.5), rect(x + 3, y + t * .16, x + w - 5, y + t * .2, 1.4)] }); x += w; }
}
/** Diagonal struts, wheels, hinges: plain fittings. */
export const hinge = (c, x, y, z, m = M.brass) => box(c, 'hinge', m, [x - 9, y - 28, z - 5, x + 9, y + 28, z + 2], { b: 1.5, F: [spot(x, y + 16, 4, .5), spot(x, y - 16, 4, .5)] });
export { panel, gap, pin };
/** Lettering on a top face, upright for someone standing in front (−Z). */
export const topText = (x, z, h, s, m = .5) => (pic) => { const { ctx, X, Y, sy } = pic; if (h * sy < 5) return; ctx.save(); ctx.translate(X(x), Y(z)); ctx.rotate(Math.PI); ctx.fillStyle = typeof m === 'string' ? m : m > 1 ? '#e8e4d8' : '#20241f'; ctx.font = `bold ${Math.round(h * sy)}px monospace`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s, 0, 0); ctx.restore(); };
