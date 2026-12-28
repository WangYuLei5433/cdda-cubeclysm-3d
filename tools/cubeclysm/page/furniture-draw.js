// The drawing board for furniture. Everything is in millimetres in the model's own space: x to the
// right, y up from the floor, z to the back (the front faces −z), the origin at the tile's centre.
// Solids:
//
//   box()     a box with chamfered edges;
//   slab()    any outline cut from a plate, along x, y or z, with holes and chamfered edges;
//   turn()    a turned body (bowls, posts, tanks), its profile listed from the outside bottom up,
//             over the rim and down the inside;
//   loft()    a body through rings of points; pillow() a stuffed cushion;
//   tube()    a round bar along a path, mitred at its corners; bend() rounds the path first.
//
// Every solid carries up to six pictures, one per direction it is seen from (F front, B back, L
// and R the −x and +x sides, T top, D bottom), painted in the same millimetres as the solid, so a
// drawer line or a dial is placed by its real position: marks on F and B take (x, y), on L and R
// (z, y), on T and D (x, z). Slanted facets get one flat tone. within() places a group of parts.
import { Euler, Matrix4, ShapeUtils, Vector2, Vector3 } from 'three';
import { add } from './lowpoly.js';
import { css, rng, shade } from './paint.js';
import { area, inset, inside, line, patch, rect, rounded } from './gun-draw.js';

export { shade };
export { checker, cuts, grooves, line, patch, pin, rect, rounded, text } from './gun-draw.js';

// --- materials ------------------------------------------------------------------------------------

const mat = (kind, edge = 1.12) => (hex, more) => ({ hex, kind, edge, ...more });
export const steel = mat('steel', 1.22), enamel = mat('enamel', 1.1), plastic = mat('plastic', 1.12), wood = mat('wood', 1.14), cloth = mat('cloth', 1.05);
export const leather = mat('leather', 1.12), stone = mat('stone', 1.1), flat = mat('flat', 1.08), glow = mat('glow', 1), glass = mat('glass', 1.2);
export const M = {
  black: steel(0x2c2f33), dark: steel(0x41464b), gray: steel(0x6a7076), bare: steel(0x8f969b), chrome: steel(0xb4babe), alu: steel(0xa5acb0), brass: steel(0xb08c3e), copper: steel(0xa9643a), rust: steel(0x7d4f35), galv: steel(0x8b9498),
  white: enamel(0xdcdedb), cream: enamel(0xd6d0bf), blackEnamel: enamel(0x26282b), red: enamel(0xa8302a), blue: enamel(0x2f5488), green: enamel(0x3f6b4c), yellow: enamel(0xd3a32c), orange: enamel(0xcf6a25),
  porcelain: enamel(0xe4e6e2), plasticBlack: plastic(0x2a2c2f), plasticGray: plastic(0x7b8084), plasticWhite: plastic(0xd4d5cf), rubber: flat(0x1f2022),
  oak: wood(0xa4733f), pine: wood(0xc0935a), walnut: wood(0x6b4429), dark_wood: wood(0x4c3022), birch: wood(0xcaa671), ply: wood(0xbd9560), gray_wood: wood(0x7d7364),
  linen: cloth(0xd8d3c4), canvas: cloth(0x8c8566), rope: flat(0xa58d5c), concrete: stone(0x96958f), granite: stone(0x7c7d7c), marble: stone(0xcfcdc6), brick: stone(0x99503c), sand: stone(0xc2a56f),
  hole: flat(0x141516), glass: glass(0xb9d3d8), mirror: steel(0xaec0c6), water: glass(0x6f9fae), screen: flat(0x15201f),
};
/** The same material in another tone. */
export const tint = (m, k) => ({ ...m, hex: shade(m.hex, k) });

// --- the board --------------------------------------------------------------------------------------

export const board = (p, id = p.id) => ({ p, id, at: null, dots: new Map() });
const P = (x, y, z) => new Vector3(x, y, z);

/** Draw parts in a frame of their own: at [x, y, z], then turned by rx, ry, rz (radians). */
export function within(c, { at = [0, 0, 0], rx = 0, ry = 0, rz = 0, scale = 1 }, draw) {
  const old = c.at, m = new Matrix4().makeRotationFromEuler(new Euler(rx, ry, rz, 'YXZ')).scale(P(scale, scale, scale)).setPosition(...at);
  c.at = old ? old.clone().multiply(m) : m;
  draw();
  c.at = old;
}

/** Draw parts into a node of the model that engines move by itself (a door's leaf), hung at `x`;
 *  drawn at rest, `dx` and `ry` then move the node. Calls with one name share the node. */
export function node(c, name, x, draw, { dx = 0, ry = 0 } = {}) {
  const old = c.node, group = ((c.nodes ??= {})[name] ??= c.p.group(name, { at: [(x + dx) / 1000, 0, 0], rotY: ry }));
  c.node = { group, x };
  draw(group);
  c.node = old;
}

/** Draw parts into a node that opens, hung at the point `at` [x, y, z] and drawn shut. How it opens is
 *  kept with the node for engines: `turn` radians about `axis`, or `slide` [x, y, z] in mm,
 *  with `room` for things that stand higher in it than its front (mm). */
export function opening(c, name, at, { axis = 'y', turn = 0, slide, room }, draw) {
  const old = c.node, group = c.p.group(`leaf_${name}`, { at: at.map((v) => v / 1000) });
  group.userData.opens = slide ? { slide: slide.map((v) => v / 1000), ...(room && { room: room / 1000 }) } : { axis, turn };
  c.node = { group, x: at[0], y: at[1], z: at[2] };
  draw(group);
  c.node = old;
}

/** Vitrified furniture: with `p.blackGlass` set, every part drawn turns to dark, glossy glass,
 *  but for materials marked `real`. */
const smoke = (r, g, b) => { const v = Math.round(20 + ((r * 2 + g * 3 + b) / 6) * .2); return [v, v + 1, v + 9]; };
const dark = (hex, k) => { const [r, g, b] = smoke(hex >> 16, (hex >> 8) & 255, hex & 255); return shade((r << 16) | (g << 8) | b, k); };

/** The plane coordinates of a point in each picture, and which way its image runs. */
const VIEW = {
  F: { u: (q) => q.x, v: (q) => q.y, mirror: true }, B: { u: (q) => q.x, v: (q) => q.y }, R: { u: (q) => q.z, v: (q) => q.y, mirror: true }, L: { u: (q) => q.z, v: (q) => q.y },
  T: { u: (q) => q.x, v: (q) => q.z, down: true }, D: { u: (q) => q.x, v: (q) => q.z },
};
const normalOf = (q) => { const n = P(0, 0, 0); for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length]; n.x += (a.y - b.y) * (a.z + b.z); n.y += (a.z - b.z) * (a.x + b.x); n.z += (a.x - b.x) * (a.y + b.y); } return n; };
const facing = (n) => { const [x, y, z] = [Math.abs(n.x), Math.abs(n.y), Math.abs(n.z)]; return y >= x && y >= z ? (n.y > 0 ? 'T' : 'D') : x >= z ? (n.x > 0 ? 'R' : 'L') : n.z > 0 ? 'B' : 'F'; };
const DOT = .0001;
const FIGURED = new Set(['wood', 'stone', 'glass']);

/**
 * Add a part from polygons (wound counter-clockwise seen from outside, 3 or 4 points each, or
 * { q, view } to name the picture). opts: marks per view (F, B, L, R, T, D) or for `all` sides.
 */
export function put(c, name, m, polys, opts = {}) {
  if (c.p.blackGlass && !m.real) m = m.kind === 'glass' ? { ...m, hex: 0x7d8290 } : { ...m, kind: m.kind === 'glow' ? 'enamel' : m.kind };
  const views = {}, faces = [], world = (q) => { const v = q.clone(); if (c.at) v.applyMatrix4(c.at); return v; };
  // Nothing reaches below the floor: what would is pressed flat on it (but with `p.below`: stairs, hatches). `p.shift` [x, z] moves a whole model.
  const [dx, dz] = c.p.shift ?? [0, 0], out = (q) => { const v = world(q); return v.set(v.x + dx - (c.node?.x ?? 0), (c.p.below ? v.y : Math.max(0, v.y)) - (c.node?.y ?? 0), v.z + dz - (c.node?.z ?? 0)).multiplyScalar(.001); };
  const has = (k) => Boolean(opts[k]?.length || (opts.all?.length && k !== 'T' && k !== 'D'));
  for (const item of polys) {
    const q = item.q ?? item, n = normalOf(q), l = n.length();
    if (l < 1e-6) continue;
    const ys = q.map((a) => world(a).y); if (!c.p.below && Math.max(...ys) <= 0 && Math.min(...ys) < -.5) continue;
    n.divideScalar(l);
    const k = item.view ?? facing(n), straight = Math.max(Math.abs(n.x), Math.abs(n.y), Math.abs(n.z)) > .93;
    if ((straight || item.view || (FIGURED.has(m.kind) && !opts.crisp) || opts.wrap) && !(m.kind === 'flat' && !has(k)) && !(m.kind === 'glow' && !has(k))) (views[k] ??= []).push(q);
    else plain(c, faces, m, q.map(out), straight ? (k === 'T' ? 1.06 : k === 'D' ? .7 : 1) : n.y < -.4 ? .8 : m.edge);
  }
  for (const [k, list] of Object.entries(views)) {
    const w = VIEW[k], us = list.flat().map(w.u), vs = list.flat().map(w.v), box = [Math.min(...us), Math.min(...vs), Math.max(...us), Math.max(...vs)], [u0, v0, u1, v1] = box;
    if (!has(k) && Math.min(u1 - u0, v1 - v0) < 26 && !FIGURED.has(m.kind)) { for (const q of list) plain(c, faces, m, q.map(out), k === 'T' ? 1.06 : k === 'D' ? .7 : 1); continue; }
    const sheet = { side: k, wm: Math.max(.004, (u1 - u0) / 1000), hm: Math.max(.004, (v1 - v0) / 1000), picture: { box, edges: rim(list, w) } };
    const uv = (q) => { const a = (w.u(q) - u0) / (u1 - u0 || 1), b = (w.v(q) - v0) / (v1 - v0 || 1); return [w.mirror ? 1 - a : a, w.down ? b : 1 - b]; };
    list.forEach((q, i) => { const f = { p: q.map(out), uv: q.map(uv), side: k }; faces.push(i ? { ...f, of: sheet } : Object.assign(sheet, f)); });
  }
  add(c.p, name, faces, (ctx, x, y, w, h, key) => paint(c, name, m, opts, faces, ctx, x, y, w, h, key), { metal: m.kind === 'steel' || Boolean(c.p.blackGlass && !m.real && m.kind !== 'glass'), glow: m.kind === 'glow', glass: m.kind === 'glass', parent: c.node?.group });
}
/** A facet of one flat tone: all facets of a tone share two pixels. */
function plain(c, faces, m, p, k) {
  const hex = c.p.blackGlass && !m.real && m.kind !== 'glass' ? dark(m.hex, k > 1.02 ? 1.55 : k) : shade(m.hex, k), key = `${hex}|${m.kind}`, own = c.dots.get(key), uv = p.map(() => [.5, .5]);
  if (own) { faces.push({ p, uv, side: 'dot', of: own }); return; }
  const f = { p, uv, side: `#${hex}`, wm: DOT, hm: DOT };
  c.dots.set(key, f); faces.push(f);
}
/** The outline of a picture: the edges only one of its polygons has. */
function rim(list, w) {
  const seen = new Map(), key = (a) => `${Math.round(a[0] * 4)},${Math.round(a[1] * 4)}`;
  for (const q of list) for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length], e = [[w.u(a), w.v(a)], [w.u(b), w.v(b)]], k = [key(e[0]), key(e[1])].sort().join('|'); seen.set(k, seen.has(k) ? null : e); }
  return [...seen.values()].filter(Boolean);
}

function paint(c, name, m, opts, faces, ctx, x, y, w, h, key) {
  if (key[0] === '#') { ctx.fillStyle = css(+key.slice(1)); ctx.fillRect(x, y, w, h); return; }
  const { box: [u0, v0, u1, v1], edges } = faces.find((f) => f.picture && f.side === key).picture, view = VIEW[key], sx = w / (u1 - u0 || 1), sy = h / (v1 - v0 || 1);
  const X = (u) => x + (view.mirror ? u1 - u : u - u0) * sx, Y = (v) => y + (view.down ? v - v0 : v1 - v) * sy;
  const k0 = key === 'T' ? 1.06 : key === 'D' ? .72 : 1, hex = shade(m.hex, k0), pic = { ctx, X, Y, sx, sy, hex, key, box: [u0, v0, u1, v1] };
  ctx.fillStyle = css(hex); ctx.fillRect(x, y, w, h);
  const r = rng(`${c.id}${name}${key}`), upright = key !== 'T' && key !== 'D';
  if (upright && m.kind !== 'flat' && m.kind !== 'glow') {
    const g = ctx.createLinearGradient(x, y, x, y + h), s = m.kind === 'steel' || m.kind === 'enamel' ? 1.07 : 1.04;
    g.addColorStop(0, css(shade(hex, s))); g.addColorStop(.5, css(hex)); g.addColorStop(1, css(shade(hex, .85)));
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  }
  if (m.kind === 'wood') grain(ctx, x, y, w, h, hex, r, m.dir ? m.dir === 'u' : w >= h, m.board ? m.board * (w >= h ? sy : sx) : 0);
  if (m.kind === 'stone') for (let i = 0, n = 5 + Math.min(40, (w * h) / 500); i < n; i++) { ctx.globalAlpha = .35; ctx.fillStyle = css(shade(hex, r() < .5 ? .88 : 1.1)); ctx.beginPath(); ctx.ellipse(x + r() * w, y + r() * h, 2 + r() * 14, 2 + r() * 8, r() * 3, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
  if (m.kind === 'glass') { ctx.strokeStyle = css(shade(hex, 1.25)); for (const t of [.25, .33, .7]) { ctx.lineWidth = t === .33 ? 1 : 3; ctx.beginPath(); ctx.moveTo(x + w * t - h * .3, y + h * .8); ctx.lineTo(x + w * t + h * .15, y + h * .2); ctx.stroke(); } }
  if (m.kind !== 'flat' && m.kind !== 'glow' && m.kind !== 'glass' && !opts.soft) {
    ctx.strokeStyle = css(shade(hex, m.kind === 'cloth' ? .82 : .72)); ctx.lineWidth = Math.max(1.5, 5 * sx); ctx.beginPath();
    for (const [a, b] of edges) { ctx.moveTo(X(a[0]), Y(a[1])); ctx.lineTo(X(b[0]), Y(b[1])); }
    ctx.stroke();
  }
  for (const mark of [...(upright ? opts.all ?? [] : []), ...(opts[key] ?? [])]) mark(pic);
  if (c.p.blackGlass && !m.real && m.kind !== 'glass') { const img = ctx.getImageData(x, y, w, h), d = img.data; for (let i = 0; i < d.length; i += 4) [d[i], d[i + 1], d[i + 2]] = smoke(d[i], d[i + 1], d[i + 2]); ctx.putImageData(img, x, y); }
}
/** Wood figure along the board: a few broad bands and fine lines that wander together; `board` px wide planks. */
function grain(ctx, x, y, w, h, hex, r, along, board) {
  const len = along ? w : h, wide = along ? h : w, at = (t, s) => (along ? [x + t, y + s] : [x + s, y + t]), n = Math.max(2, Math.round(wide / 5)), p1 = r() * 6, p2 = r() * 6;
  const run = (s, lw, k, amp) => { ctx.strokeStyle = css(shade(hex, k)); ctx.lineWidth = lw; ctx.beginPath(); for (let i = 0; i <= 10; i++) { const t = (i / 10) * len; const q = at(t, s + (Math.sin(t / 47 + p1) + Math.sin(t / 21 + p2) * .4) * amp); if (i) ctx.lineTo(...q); else ctx.moveTo(...q); } ctx.stroke(); };
  for (let i = 0; i < n / 3; i++) run(r() * wide, 2 + r() * 3, r() < .6 ? .93 : 1.05, 1.5);
  for (let i = 0; i < n; i++) run(((i + r()) / n) * wide, 1, .8 + r() * .1, 1.2);
  if (board) for (let s = board; s < wide - 2; s += board) { ctx.strokeStyle = css(shade(hex, .58)); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(...at(0, s)); ctx.lineTo(...at(len, s)); ctx.stroke(); }
}

// --- solids -------------------------------------------------------------------------------------------

/** A box [x0, y0, z0, x1, y1, z1]. opts: b (chamfer), skip (views left out, e.g. 'D'), marks per view. */
export function box(c, name, m, [x0, y0, z0, x1, y1, z1], opts = {}) {
  const small = Math.min(x1 - x0, y1 - y0, z1 - z0), b = Math.min(opts.b ?? Math.min(7, small * .2), small * .49), skip = opts.skip ?? '', X = [x0, x1], Y = [y0, y1], Z = [z0, z1], s = [1, -1], polys = [];
  const at = (i, j, k, ax) => P(X[i] + (ax === 0 ? 0 : s[i] * b), Y[j] + (ax === 1 ? 0 : s[j] * b), Z[k] + (ax === 2 ? 0 : s[k] * b)), mid = P((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  const push = (q, view) => { const n = normalOf(q), m0 = q.reduce((a, v) => a.add(v), P(0, 0, 0)).divideScalar(q.length).sub(mid), w = n.dot(m0) < 0 ? [...q].reverse() : q; polys.push(view ? { q: w, view } : w); };
  for (const i of [0, 1]) {
    if (!skip.includes('LR'[i])) push([at(i, 0, 0, 0), at(i, 1, 0, 0), at(i, 1, 1, 0), at(i, 0, 1, 0)], 'LR'[i]);
    if (!skip.includes('DT'[i])) push([at(0, i, 0, 1), at(1, i, 0, 1), at(1, i, 1, 1), at(0, i, 1, 1)], 'DT'[i]);
    if (!skip.includes('FB'[i])) push([at(0, 0, i, 2), at(1, 0, i, 2), at(1, 1, i, 2), at(0, 1, i, 2)], 'FB'[i]);
    if (b > .5) for (const j of [0, 1]) {
      push([at(i, j, 0, 0), at(i, j, 1, 0), at(i, j, 1, 1), at(i, j, 0, 1)]); push([at(i, 0, j, 0), at(i, 1, j, 0), at(i, 1, j, 2), at(i, 0, j, 2)]); push([at(0, i, j, 1), at(1, i, j, 1), at(1, i, j, 2), at(0, i, j, 2)]);
      for (const k of [0, 1]) push([at(i, j, k, 0), at(i, j, k, 1), at(i, j, k, 2)]);
    }
  }
  put(c, name, m, polys, { crisp: true, ...opts });
}

/** Where an outline point lies: along x it is [z, y], along y [x, z], along z [x, y]. */
const PLANE = { x: (t, u, v) => P(t, v, u), y: (t, u, v) => P(u, t, v), z: (t, u, v) => P(u, v, t) };
/** A plate cut to an outline [[u, v, round?], …] between a0 and a1 on `axis`. opts: holes, b, marks. */
export function slab(c, name, m, axis, outline, a0, a1, opts = {}) {
  const loops = [outline, ...(opts.holes ?? [])].map((pts, i) => { const ring = rounded(pts); return (area(ring) > 0) === (i === 0) ? ring : ring.reverse(); });
  const cut = opts.holes ? outline.map((q) => q[2]).filter(Boolean) : [], b = Math.min(opts.b ?? Math.min(6, (a1 - a0) * .2), (a1 - a0) * .49, ...cut), caps = b ? [inset(loops[0], b)] : loops, polys = [];
  if (b) for (const ring of loops.slice(1)) caps.push([1, .7, .45, .2, 0].map((k) => inset(ring, b * k)).find((q) => q.every((at) => inside(at, caps[0]))) ?? ring);
  const on = PLANE[axis], all = caps.flat(), vec = (ring) => ring.map(([u, v]) => new Vector2(u, v)), views = { x: 'LR', y: 'DT', z: 'FB' }[axis], dir = { x: P(1, 0, 0), y: P(0, 1, 0), z: P(0, 0, 1) }[axis];
  const push = (q, out, view) => { const w = normalOf(q).dot(out) < 0 ? [...q].reverse() : q; polys.push(view ? { q: w, view } : w); };
  for (const t of ShapeUtils.triangulateShape(vec(caps[0]), caps.slice(1).map(vec))) for (const [a, k] of [[a0, 0], [a1, 1]]) if (!opts.skip?.includes(views[k])) push(t.map((i) => on(a, ...all[i])), k ? dir : dir.clone().negate(), views[k]);
  loops.forEach((ring, k) => ring.forEach(([u, v], i) => {
    const j = (i + 1) % ring.length, [u1, v1] = ring[j], cap = caps[k], out = on(0, v1 - v, -(u1 - u));
    push([on(a0 + b, u, v), on(a0 + b, u1, v1), on(a1 - b, u1, v1), on(a1 - b, u, v)], out);
    if (b) for (const [a, e, s] of [[a0 + b, a0, -1], [a1 - b, a1, 1]]) push([on(a, u, v), on(a, u1, v1), on(e, ...cap[j]), on(e, ...cap[i])], out.clone().addScaledVector(dir, s * out.length()));
  }));
  put(c, name, m, polys, { crisp: true, ...opts });
}

/** A body through rings of points [[x, y, z], …] (each ring as many). opts: caps, wrap, marks. */
export function loft(c, name, m, rings, opts = {}) {
  const R = rings.map((ring) => ring.map((q) => P(...q))), mids = R.map((ring) => ring.reduce((a, q) => a.add(q), P(0, 0, 0)).divideScalar(ring.length)), n = R[0].length, polys = [];
  // Every strip winds the same way, so one sign (from the first strip that faces outward) serves the
  // whole skin: a rim that folds over and runs down inside keeps facing the hollow.
  const strip = (i, j) => { const k = (j + 1) % n; return [R[i - 1][j], R[i - 1][k], R[i][k], R[i][j]]; };
  let sign = 0;
  for (let i = 1; i < R.length && !sign; i++) { let sum = 0, all = 0; for (let j = 0; j < n; j++) { const q = strip(i, j), out = q.reduce((a, v) => a.add(v), P(0, 0, 0)).multiplyScalar(.25).sub(mids[i - 1].clone().add(mids[i]).multiplyScalar(.5)), nn = normalOf(q); sum += nn.dot(out); all += nn.length() * out.length(); } if (Math.abs(sum) > .05 * all) sign = Math.sign(sum); }
  // Strips facing the hollow are painted apart, so their edges do not print through on the outside.
  const inner = [], facing = (i) => { let sum = 0; for (let j = 0; j < n; j++) { const q = strip(i, j); sum += normalOf(q).dot(q.reduce((a, v) => a.add(v), P(0, 0, 0)).multiplyScalar(.25).sub(mids[i - 1].clone().add(mids[i]).multiplyScalar(.5))); } return sum * (sign || 1); };
  let into = polys;
  const push = (q) => into.push(sign < 0 ? [...q].reverse() : q);
  for (let i = 1; i < R.length; i++) for (let j = 0; j < n; j++) {
    if (!j) into = !opts.solid && facing(i) < -1 ? inner : polys;
    const q = strip(i, j), bend1 = normalOf([q[0], q[1], q[2]]).normalize(), bend2 = normalOf([q[0], q[2], q[3]]).normalize();
    if (bend1.dot(bend2) > .995 || !bend1.length() || !bend2.length()) push(q); else { push([q[0], q[1], q[2]]); push([q[0], q[2], q[3]]); }
  }
  into = polys;
  if (opts.caps !== false) for (let j = 1; j < n - 1; j++) { push([R[0][0], R[0][j + 1], R[0][j]]); push([R.at(-1)[0], R.at(-1)[j], R.at(-1)[j + 1]]); }
  if (inner.length) { const { F, B, L, R: _r, T, D, all, ...plain } = opts; put(c, `${name} inside`, m, inner, { ...plain, T: opts.inside }); }
  put(c, name, m, polys, opts);
}
/** A rounded rectangle as a ring at height y: k points per corner. */
export function ringY(x0, z0, x1, z1, r, y, k = 2) {
  const out = [], q = Math.min(r, (x1 - x0) / 2, (z1 - z0) / 2);
  for (const [cx, cz, a] of [[x1 - q, z1 - q, 0], [x0 + q, z1 - q, 1], [x0 + q, z0 + q, 2], [x1 - q, z0 + q, 3]]) for (let i = 0; i < k; i++) { const t = ((a + i / (k - 1 || 1)) * Math.PI) / 2; out.push([cx + Math.cos(t) * q, y, cz + Math.sin(t) * q]); }
  return out;
}
/** A stuffed cushion filling a box; `puff` crowns its faces across the thin axis. */
export function pillow(c, name, m, [x0, y0, z0, x1, y1, z1], { r = 30, puff = 12, axis = 'y', k = 3, ...opts } = {}) {
  const swap = { y: (q) => q, z: ([x, y, z]) => [x, z, y], x: ([x, y, z]) => [y, x, z] }[axis], [a0, b0, d0] = swap([x0, y0, z0]), [a1, b1, d1] = swap([x1, y1, z1]), h = b1 - b0, e = Math.min(r, h / 2.2), w = Math.min(a1 - a0, d1 - d0);
  const ring = (y, i, rr) => ringY(a0 + i, d0 + i, a1 - i, d1 - i, rr, y, k).map(swap);
  loft(c, name, m, [ring(b0 - 0, e + w * .12, r), ring(b0 + puff * .6, e * .5, r * 1.2), ring(b0 + e, 0, r * 1.5), ring(b1 - e, 0, r * 1.5), ring(b1 - puff * .6, e * .5, r * 1.2), ring(b1, e + w * .12, r)], opts);
}
/** A turned body: profile [[h, r], …] about an axis through `at`. opts: axis, n sides, sweep (radians), marks. */
export function turn(c, name, m, profile, { at = [0, 0, 0], axis = 'y', n = 12, phase = Math.PI / n, wrap = false, ...opts } = {}) {
  const on = { y: (h, a, b) => P(at[0] + a, at[1] + h, at[2] + b), z: (h, a, b) => P(at[0] + a, at[1] + b, at[2] + h), x: (h, a, b) => P(at[0] + h, at[1] + a, at[2] + b) }[axis], polys = [];
  const pt = ([h, r], i) => { const t = phase + (i * 2 * Math.PI) / n; return on(h, Math.cos(t) * r, Math.sin(t) * r); };
  const prof = [...profile]; if (prof[0][1] > .01 && !opts.open) prof.unshift([prof[0][0], 0]); if (prof.at(-1)[1] > .01 && !opts.open) prof.push([prof.at(-1)[0], 0]);
  for (let j = 1; j < prof.length; j++) {
    const a = prof[j - 1], b = prof[j], dh = b[0] - a[0], dr = b[1] - a[1];
    if (Math.abs(dh) + Math.abs(dr) < .01) continue;
    for (let i = 0; i < n; i++) {
      const t = phase + ((i + .5) * 2 * Math.PI) / n, o = on(0, 0, 0), out = on(-dr, Math.cos(t) * dh, Math.sin(t) * dh).sub(o), q = [pt(a, i), pt(a, i + 1), pt(b, i + 1), pt(b, i)].filter((v, k, all) => k === 0 || v.distanceTo(all[k - 1]) > .01);
      if (q.length > 3 && q[0].distanceTo(q.at(-1)) < .01) q.pop();
      if (q.length >= 3) polys.push(normalOf(q).dot(out) < 0 ? q.reverse() : q);
    }
  }
  put(c, name, m, polys, { wrap, ...opts });
}
/** Round the corners of a path [[x, y, z], …] by radius r. */
export function bend(path, r = 40, k = 3) {
  return path.flatMap((q, i) => {
    if (!i || i === path.length - 1) return [q];
    const A = P(...path[i - 1]), B = P(...q), C = P(...path[i + 1]), d = Math.min(r, A.distanceTo(B) * .49, C.distanceTo(B) * .49), a = B.clone().add(A.sub(B).setLength(d)), e = B.clone().add(C.sub(B).setLength(d));
    return Array.from({ length: k + 1 }, (_, j) => { const t = j / k; return a.clone().multiplyScalar((1 - t) ** 2).addScaledVector(B, 2 * t * (1 - t)).addScaledVector(e, t * t).toArray(); });
  });
}
/** A round bar along a path. r may be a list, one per point. opts: n sides, closed (a loop). */
export function tube(c, name, m, path, r, { n = 6, closed = false, ...opts } = {}) {
  const Q = path.map((q) => P(...q)), L = Q.length, R = Array.isArray(r) ? r : Q.map(() => r), polys = [], rings = [];
  const dir = (i) => { const a = closed ? Q[(i - 1 + L) % L] : Q[Math.max(0, i - 1)], b = Q[i], e = closed ? Q[(i + 1) % L] : Q[Math.min(L - 1, i + 1)], u = b.clone().sub(a).normalize(), v = e.clone().sub(b).normalize(); return u.add(v).normalize(); };
  let up = null;
  for (let i = 0; i < L; i++) {
    const t = dir(i); up ??= Math.abs(t.y) < .9 ? P(0, 1, 0) : P(1, 0, 0);
    const s = up.clone().addScaledVector(t, -up.dot(t)).normalize(), w = t.clone().cross(s), next = Q[Math.min(L - 1, i + 1)], prev = Q[Math.max(0, i - 1)]; up = s;
    const seg = (i ? Q[i].clone().sub(prev) : next.clone().sub(Q[i])).normalize(), k = Math.min(1.5, 1 / Math.max(.6, Math.abs(seg.dot(t))));
    rings.push(Array.from({ length: n }, (_, j) => { const a = ((j + .5) * 2 * Math.PI) / n; return Q[i].clone().addScaledVector(s, Math.cos(a) * R[i] * k).addScaledVector(w, Math.sin(a) * R[i] * k); }));
  }
  const push = (q, out) => polys.push(normalOf(q).dot(out) < 0 ? [...q].reverse() : q);
  for (let i = 0; i < (closed ? L : L - 1); i++) { const A = rings[i], B = rings[(i + 1) % L], mid = Q[i].clone().add(Q[(i + 1) % L]).multiplyScalar(.5); for (let j = 0; j < n; j++) { const k = (j + 1) % n, q = [A[j], A[k], B[k], B[j]]; push(q, q.reduce((a, v) => a.add(v), P(0, 0, 0)).multiplyScalar(.25).sub(mid)); } }
  if (!closed) for (const [ring, a, b] of [[rings[0], 0, 1], [rings[L - 1], L - 1, L - 2]]) { const out = Q[a].clone().sub(Q[b]); for (let j = 1; j < n - 1; j++) push([ring[0], ring[j], ring[j + 1]], out); }
  put(c, name, m, polys, opts);
}
export const rod = (c, name, m, a, b, r, opts) => tube(c, name, m, [a, b], r, opts);
/** A round body between two heights or depths: r1 at its far end. */
export const drum = (c, name, m, at, r, len, { r1 = r, b = 0, ...opts } = {}) => turn(c, name, m, b ? [[0, r - b], [b, r], [len - b, r1], [len, r1 - b]] : [[0, r], [len, r1]], { at, ...opts });
/** A one-sided sheet of 3 or 4 corners (paper, a label), facing `out` [x, y, z]. */
export function sheet(c, name, m, corners, out, opts = {}) {
  const q = corners.map((v) => P(...v)), n = normalOf(q); put(c, name, m, [n.dot(P(...out)) < 0 ? q.reverse() : q], { wrap: true, ...opts });
}
/** Points on the four corners of a rectangle about (cx, cz). */
export const corners = (w, d, cx = 0, cz = 0) => [[cx - w, cz - d], [cx + w, cz - d], [cx - w, cz + d], [cx + w, cz + d]];

// --- marks ------------------------------------------------------------------------------------------------

/** A recessed or raised panel: shadow on one pair of edges, light on the other. */
export const panel = (u0, v0, u1, v1, { m, raised = false, w = 5 } = {}) => (pic) => { if (m !== undefined) rect(u0, v0, u1, v1, m)(pic); const a = raised ? 1.25 : .62, b = raised ? .62 : 1.2; line([[u0, v0], [u0, v1], [u1, v1]], a, w)(pic); line([[u0, v0], [u1, v0], [u1, v1]], b, w)(pic); };
/** A gap between doors or drawers. */
export const gap = (u0, v0, u1, v1, w = 6) => line([[u0, v0], [u1, v1]], .38, w);
/** Courses of masonry, l × h units with joints of tone j. */
export const masonry = (u0, v0, u1, v1, { l = 215, h = 72, j = 0xb8ae9e, w = 10, vary = .14, seed = 'm' } = {}) => (pic) => {
  const r = rng(`${seed}${pic.key}`);
  for (let v = v0, row = 0; v < v1 - 1; v += h, row++) for (let u = u0 - (row % 2 ? l / 2 : 0); u < u1; u += l) rect(Math.max(u0, u), v, Math.min(u1, u + l), Math.min(v1, v + h), 1 - vary + r() * vary * 2)(pic);
  for (let v = v0, row = 0; v < v1 - 1; v += h, row++) { line([[u0, v], [u1, v]], j, w)(pic); for (let u = u0 + (row % 2 ? l / 2 : l); u < u1 - 1; u += l) line([[u, v], [u, Math.min(v1, v + h)]], j, w)(pic); }
};
/** A disc or ring of radius r (mm); w a line width, 0 to fill. */
export const spot = (u, v, r, m = .5, w = 0) => ({ ctx, X, Y, sx, hex }) => { ctx.beginPath(); ctx.arc(X(u), Y(v), Math.max(.8, r * sx), 0, 7); const s = css(m > 8 ? m : shade(hex, m)); if (w) { ctx.strokeStyle = s; ctx.lineWidth = Math.max(1, w * sx); ctx.stroke(); } else { ctx.fillStyle = s; ctx.fill(); } };
/** Soft dirt or rust: n blots of a colour in a rectangle. */
export const stain = (u0, v0, u1, v1, m, n = 8, { r = 40, alpha = .3, seed = 's' } = {}) => ({ ctx, X, Y, sx, hex, key }) => { const q = rng(`${seed}${key}${u0}`); ctx.fillStyle = css(m > 8 ? m : shade(hex, m)); ctx.globalAlpha = alpha; for (let i = 0; i < n; i++) { ctx.beginPath(); ctx.ellipse(X(u0 + q() * (u1 - u0)), Y(v0 + q() * (v1 - v0)), r * (.3 + q()) * sx, r * (.2 + q() * .6) * sx, q() * 3, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; };
/** Rust runs down from (u, v). */
export const run = (u, v, len, m = 0x7a4a2c, w = 8) => (pic) => { const { ctx } = pic; ctx.globalAlpha = .5; patch([[u - w / 2, v], [u + w / 2, v], [u + w / 5, v - len], [u - w / 5, v - len]], m)(pic); ctx.globalAlpha = 1; };
/** Cracks from a point over a radius (broken glass, screens). */
export const shatter = (u, v, r, m = 0xe6eeee, n = 8, seed = 'c') => (pic) => { const q = rng(`${seed}${u}`); for (let i = 0; i < n; i++) { const a = (i / n) * 6.28 + q() * .5, l = r * (.5 + q() * .5); line([[u, v], [u + Math.cos(a) * l * .5, v + Math.sin(a) * l * .5 + q() * r * .1], [u + Math.cos(a + .15) * l, v + Math.sin(a + .15) * l]], m, 2)(pic); } };
/** Repeat a mark at each of a list of places. */
export const each = (list, make) => (pic) => list.forEach((q, i) => make(q, i)(pic));
export const span = (a, b, n) => Array.from({ length: n }, (_, i) => a + ((i + .5) / n) * (b - a));
export { rng };
