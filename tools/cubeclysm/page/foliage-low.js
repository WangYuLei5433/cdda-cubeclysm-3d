// Low plants (shrubs, flowers, grass, crops): a few thin stems and pictures of leaves with holes,
// on cards, cones and bent strips. A picture is painted once, in pixels, and every card of the plant
// that shows it points at the same place in the atlas, so a plant is a few hundred triangles.
import { Vector3 } from 'three';

import { mix, rng, shade } from './paint.js';

export { mix, rng, shade };
export const TAU = 2 * Math.PI, GOLD = 2.39996, UP = new Vector3(0, 1, 0), PPM = 96;
export const v = (x, y, z) => new Vector3(x, y, z);
export const sum = (a, b, k = 1) => a.clone().addScaledVector(b, k);
export const polar = (a, r, y = 0) => v(Math.cos(a) * r, y, Math.sin(a) * r);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
/** A tone of a [dark, middle, light] palette, k from 0 to 1. */
export const tone = (pal, k) => (k < .5 ? mix(pal[0], pal[1], clamp(k * 2)) : mix(pal[1], pal[2], clamp(k * 2 - 1)));
export const tones = (hex) => [shade(hex, .68), hex, mix(shade(hex, 1.18), 0xffffff, .1)];

// --- pictures --------------------------------------------------------------------------------------------------

/** Half width of a leaf or petal along its length: t from the stalk (0) to the tip (1). */
export const SHAPES = {
  oval: (t) => Math.sin(Math.PI * t ** .85) ** .75,
  lance: (t) => Math.sin(Math.PI * t ** .6) ** .9,
  spoon: (t) => Math.sin(Math.PI * t ** 1.7) ** .7,
  strap: (t) => Math.min(1, .45 + t * 3) * (1 - t ** 4) ** .8,
  heart: (t) => (t < .22 ? .7 + t * 1.36 : ((1 - t) / .78) ** .72),
  round: (t) => Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2)),
  saw: (t, px) => Math.sin(Math.PI * t ** .7) ** .75 * (Math.floor(px) % 3 === 2 ? .74 : 1),
  lobed: (t) => (.5 + .5 * Math.abs(Math.cos(t * Math.PI * 2.6))) * Math.sin(Math.PI * clamp(t, .08, .97) ** .8) ** .5,
  petal: (t) => Math.sin(Math.PI * clamp(t, 0, .93) ** 1.15) ** .6,
  dent: (t, px) => Math.sin(Math.PI * clamp(t, 0, .97) ** 1.35) ** .6 * (1 - .55 * ((px % 5) / 5) * (t < .85 ? 1 : 0)),
  notch: (t) => Math.min(1, .3 + t * 1.1) * (t > .92 ? .7 : 1),
};

/** Drawing in whole pixels on a w × h picture; the angle 0 points up, clockwise. */
export function pen(ctx, x, y, w, h) {
  const g = {
    w, h,
    dot(px, py, hex) { px = Math.floor(px); py = Math.floor(py); if (px < 0 || py < 0 || px >= w || py >= h) return; ctx.fillStyle = `#${hex.toString(16).padStart(6, '0')}`; ctx.fillRect(x + px, y + py, 1, 1); },
    line(x0, y0, x1, y1, hex, thick = 1) { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let i = 0; i <= n; i++) for (let k = 0; k < thick; k++) g.dot(x0 + (x1 - x0) * i / n + k, y0 + (y1 - y0) * i / n, hex); },
    /** A leaf from its stalk: lit on its left half, a rib if it is wide enough. */
    leaf(bx, by, a, len, wide, shape, pal, k, { rib = wide >= 4, veins = false, tip } = {}) {
      const dx = Math.sin(a), dy = -Math.cos(a), f = typeof shape === 'function' ? shape : SHAPES[shape], R = len + wide, lit = dx > .25 ? -1 : 1;
      const mid = tone(pal, k), hi = shade(tone(pal, k + .16), 1.04), lo = shade(tone(pal, k - .22), .9), ribc = tone(pal, k + .42);
      for (let j = Math.floor(by - R); j <= by + R; j++) for (let i = Math.floor(bx - R); i <= bx + R; i++) {
        const u = i + .5 - bx, q = j + .5 - by, t = (u * dx + q * dy) / len, s = u * -dy + q * dx; // s: to the right of the way it points
        if (t < 0 || t > 1) continue;
        const half = Math.max(.55, wide / 2 * f(t, t * len)); if (Math.abs(s) > half) continue;
        let c = s * lit < 0 ? hi : mid; if (s * lit > half - 1 && half > 1.4) c = lo;
        if (veins && Math.abs(s) > .6 && Math.floor(t * len + Math.abs(s) * .7) % 4 === 0) c = mix(c, lo, .6);
        if (rib && Math.abs(s) <= .5 && t < .88) c = ribc;
        if (tip !== undefined && t > .72) c = mix(c, tip, (t - .72) * 2.6);
        g.dot(i, j, c);
      }
    },
    /** A ball lit from above and the left (berry, bud). */
    ball(cx, cy, r, pal, shine = true) { for (let j = Math.floor(cy - r); j <= cy + r; j++) for (let i = Math.floor(cx - r); i <= cx + r; i++) { const u = (i + .5 - cx) / r, q = (j + .5 - cy) / r, d = u * u + q * q; if (d > 1.05) continue; g.dot(i, j, tone(pal, .62 - (u + q) * .34 - d * .16)); } if (shine && r >= 1.8) g.dot(cx - r * .45, cy - r * .5, mix(pal[2], 0xffffff, .55)); },
  };
  return g;
}

/**
 * The way a plant puts out its leaves: { len, wide, shape, step (px between leaves), set: 'alt' | 'pair' |
 * 'whorl' | 'comb', shoots, open (rad, half the fan), veins }. A picture of it is a fan of leafy
 * shoots from the middle of the lower edge, the dark ones behind.
 */
export function sprig(seed, leaf, pal, light = 1, { flowers } = {}) {
  const { len = 8, wide = 5, shape = 'oval', step = 3.4, set = 'alt', shoots = 6, open = 1.05, veins, lean = .95, from = .22 } = leaf, P = pal.map((c) => shade(c, light));
  return (g) => {
    const r = rng(seed), bx = g.w / 2, by = g.h * .96, order = Array.from({ length: shoots }, (_, i) => i).sort((a, b) => Math.abs(b - (shoots - 1) / 2) - Math.abs(a - (shoots - 1) / 2) + (r() - .5));
    order.forEach((i, z) => {
      const a = shoots > 1 ? (i / (shoots - 1) - .5) * 2 * open + (r() - .5) * .25 : 0, k = .12 + .62 * (z / Math.max(1, shoots - 1)), bow = (r() - .5) * .5 + a * .22;
      const reach = Math.min((g.h - len * .6) * (.84 + r() * .16), (g.w / 2 - 1) / Math.max(.3, Math.abs(Math.sin(a + bow * .6)))) - len * .35, at = (t) => { const b = a + bow * t; return [bx + Math.sin(b) * reach * t, by - Math.cos(b) * reach * t, b]; };
      for (let t = 0; t < .8; t += .04) { const [p, q] = at(t); g.dot(p, q, shade(mix(P[0], 0x5a4632, .55), .9)); }
      const n = Math.max(2, Math.round(reach * (1 - from) / step));
      for (let j = 0; j <= n; j++) {
        const t = from + (1 - from) * j / n, [p, q, b] = at(t), kk = k + (r() - .5) * .3 + (t - .5) * .22, l = len * (.82 + r() * .3) * (j === n ? 1 : .92), one = (d, m = 1) => { const wd = wide * (.85 + r() * .25), k2 = kk + (r() - .5) * .12, ex = p + Math.sin(b + d) * l * m, ey = q - Math.cos(b + d) * l * m, e = wd * .3; if (ex > e && ex < g.w - e && ey > e && ey < g.h - e) g.leaf(p, q, b + d, l * m, wd, shape, P, k2, { veins }); };
        if (j === n) { if (set === 'whorl') for (const d of [-1.5, 1.5, -.75, .75]) one(d, .95); one((r() - .5) * .3); } else if (set === 'pair') { one(-lean); one(lean); } else if (set === 'whorl') for (const d of [-1.7, 1.7, -.8, .8]) one(d, .8); else one((j % 2 ? 1 : -1) * lean * (.8 + r() * .35));
      }
      if (flowers) { const [p, q] = at(1); flowers(g, p, q, r); }
    });
  };
}

/** A tuft of blades from the middle of the lower edge, inside the triangle of a tuft card. */
export function blades(seed, { n = 12, pal, wide = 2, heads, minH = .4, stiff = .5, foot = .12, saw, fluff, knots }) {
  return (g) => {
    const r = rng(seed);
    for (let i = 0; i < n; i++) {
      const z = i / n, h = (minH + (1 - minH) * r() ** .8) * (i === n - 1 ? 1 : .98) * g.h, side = (r() - .5) * 2, spread = side * g.w / 2 * (h / g.h) * .94, base = g.w / 2 + side * g.w * foot / 2, kk = .1 + .5 * z + (r() - .5) * .3, curl = 1 + r() * 1.3;
      const at = (t) => [base + (spread - side * g.w * foot / 2) * (stiff * t + (1 - stiff) * t ** (1 + curl)), g.h - h * t];
      const steps = Math.ceil(h * 1.3);
      for (let j = 0; j <= steps; j++) {
        const t = j / steps, [px, py] = at(t), c = tone(pal, kk * .45 + t * .62), wd = Math.max(1, Math.round(wide * (1.1 - t)));
        for (let k = 0; k < wd; k++) g.dot(px + k - wd / 2 + .5, py, k === 0 && wd > 1 ? shade(c, 1.12) : c);
        if (saw && j % 4 === 0) g.dot(px + (j % 8 ? 1 + wd / 2 : -1 - wd / 2), py, shade(c, 1.15));
        if (knots && j % 7 === 0) for (let k = -1; k <= wd; k++) g.dot(px + k - wd / 2 + .5, py, shade(c, .62));
        if (fluff && t > .62 && j % 2) { const q = 1.5 + r() * 3; g.line(px, py, px + q, py - q * .7, shade(c, 1.12)); g.line(px, py, px - q, py - q * .7, shade(c, 1.06)); }
      }
      if (heads && h > g.h * .74) { const [, py] = at(1); for (let j = 0; j < 7; j++) { const [hx] = at(1 - j * 1.1 / h); g.dot(hx + (j % 2 ? 1 : -1) * (j > 1 && j < 6), py + 1 + j, shade(heads, .85 + r() * .35)); g.dot(hx, py + 1 + j, shade(heads, .95)); } }
    }
  };
}

/** A flower seen from above: rings of petals [{ n, r0, r1 (of the half width), wide (px), shape, pal, turn, k }], a middle. */
export function face({ rings, eye, er = .16, eyePal, dots }, seed = 'face') {
  return (g) => {
    const r = rng(seed), c = g.w / 2, R = g.w / 2;
    for (const q of rings) for (let pass = 0; pass < 2; pass++) for (let i = pass; i < q.n; i += 2) {
      const a = (q.turn ?? 0) + i * TAU / q.n, r0 = (q.r0 ?? .05) * R; g.leaf(c + Math.sin(a) * r0, c - Math.cos(a) * r0, a, (q.r1 ?? 1) * R - r0, q.wide, q.shape ?? 'petal', q.pal, (q.k ?? .5) + (pass ? .12 : -.08) + (r() - .5) * .12, { rib: q.rib ?? false, tip: q.tip, veins: q.veins });
    }
    if (eye !== undefined || eyePal) { const E = eyePal ?? tones(eye), q = er * R; g.ball(c, c, q, E, false); for (let i = 0; i < (dots ?? q * q * .7); i++) { const a = r() * TAU, d = Math.sqrt(r()) * q * .9; g.dot(c + Math.cos(a) * d, c + Math.sin(a) * d, shade(E[1], r() < .5 ? .72 : 1.35)); } }
  };
}

/** One leaf (or petal) filling its picture, the stalk at the lower edge. */
export const single = (shape, pal, { k = .5, veins = true, rib = true, tip } = {}) => (g) => g.leaf(g.w / 2, g.h, 0, g.h - .01, g.w, shape, pal, k, { veins, rib, tip });

/** A frond: leaflets on both sides of a midrib, `fine`: leaflets of their own again. */
export function frond(pal, { gap = 3, wide = 3, taper = .8, fine = false, fan = .55, k = .45, rib, start = .1 } = {}, seed = 'frond') {
  return (g) => {
    const r = rng(seed), c = g.w / 2;
    for (let j = 1; j * gap < g.h * (1 - start); j++) {
      const y = j * gap, t = 1 - y / g.h, reach = (g.w / 2 - .5) * Math.min(1, .35 + t * 2.4 * taper) * (1 - (1 - y / g.h > start ? 0 : .3)) * Math.min(1, (y + 2) / (g.h * .55)) ** .8;
      for (const s of [-1, 1]) { const kk = k + (s < 0 ? .14 : -.06) + (r() - .5) * .2, a = s * (Math.PI / 2 - fan);
        if (fine) { g.line(c, y, c + Math.sin(a) * reach, y - Math.cos(a) * reach, tone(pal, kk - .15)); for (let q = 1.5; q < reach; q += 2) for (const m of [-1, 1]) g.dot(c + Math.sin(a) * q, y - Math.cos(a) * q + m, tone(pal, kk + m * -.12)); } else g.leaf(c, y, a, reach, wide, 'lance', pal, kk, { rib: false }); }
    }
    for (let y = 1; y < g.h; y++) g.dot(c, y, rib ?? tone(pal, .85));
  };
}

// --- the plant ---------------------------------------------------------------------------------------------------

/** A plant under construction. Its faces hang on two blocks: `solid` double-sided cut-outs, `lit` ones lit the same from both sides. */
export class Low {
  constructor(p) { this.p = p; this.seed = p.seed ?? p.id; this.r = rng(this.seed); this.pics = new Map(); this.faces = []; this.lit = []; this.glow = []; this.cur = this.faces; }

  /** A picture w × h pixels, painted by draw(pen); called again with the same key it is the same one. */
  pic(key, w, h, draw) { if (!this.pics.has(key)) this.pics.set(key, { key: `pic-${key}`, w: Math.round(w), h: Math.round(h), draw }); return this.pics.get(key); }
  /** Bark or stalk: a strip shaded across, darker at the foot. */
  bark(hex, { ring = 0, foot = .72 } = {}) { return this.pic(`bark${hex}${ring}`, 6, 32, (g) => { const r = rng(`b${hex}`); for (let j = 0; j < g.h; j++) for (let i = 0; i < g.w; i++) g.dot(i, j, shade(hex, (foot + (1.08 - foot) * (1 - j / g.h)) * [1.14, 1.05, 1, .92, .86, .96][i] * (r() < .22 ? .84 : 1) * (ring && j % ring === 0 ? .7 : 1))); }); }

  /** Corners as seen from the front, anticlockwise from the lower left; uv: [across, down] fractions. */
  quad(q, pic, normals, uv = [[0, 1], [1, 1], [1, 0], [0, 0]]) {
    const n = normals ?? (() => { const a = q[1].clone().sub(q[0]).cross(q[q.length - 1].clone().sub(q[0])).normalize(); return q.map(() => a); })();
    const put = (Q, N, V) => { const f = { p: Q, side: pic.key, normals: N, uv: V }; if (pic.first) f.of = pic.first; else { pic.first = f; f.wm = pic.w / PPM; f.hm = pic.h / PPM; f.paint = pic.draw; } this.cur.push(f); };
    put(q, n, uv);
    if (this.cur === this.lit) { const back = [...q.keys()].reverse(); put(back.map((i) => q[i].clone()), back.map((i) => n[i]), back.map((i) => uv[i])); }
  }

  /** A stalk through [[x, y, z, radius]…]; no ends. */
  tube(path, pic, sides = 3) {
    const P = path.map(([x, y, z]) => v(x, y, z)), spine = P.at(-1).clone().sub(P[0]).normalize(), guide = Math.abs(spine.y) > .8 ? v(1, 0, 0) : UP, L = P.length - 1;
    const rings = P.map((c, i) => { const d = P[Math.min(L, i + 1)].clone().sub(P[Math.max(0, i - 1)]).normalize(), a = guide.clone().cross(d).normalize(), b = d.clone().cross(a); return Array.from({ length: sides + 1 }, (_, j) => { const t = j * TAU / sides, n = a.clone().multiplyScalar(Math.cos(t)).addScaledVector(b, Math.sin(t)); return [sum(c, n, path[i][3]), sum(n, UP, .25).normalize()]; }); });
    for (let i = 0; i < L; i++) for (let j = 0; j < sides; j++) { const [A, B] = [rings[i], rings[i + 1]], u0 = j / sides, u1 = (j + 1) / sides, y0 = 1 - i / L, y1 = 1 - (i + 1) / L; this.quad([A[j][0], A[j + 1][0], B[j + 1][0], B[j][0]], pic, [A[j][1], A[j + 1][1], B[j + 1][1], B[j][1]], [[u0, y0], [u1, y0], [u1, y1], [u0, y1]]); }
  }

  /** A flat card round `c` (or standing on it), its front along `n`, its top towards `up`. */
  card(c, n, up, w, h, pic, { foot = false, normal, flip = false } = {}) {
    let side = up.clone().cross(n); if (side.lengthSq() < 1e-6) side = v(1, 0, 0); side.normalize(); const top = n.clone().cross(side).normalize(), lo = foot ? 0 : -h / 2, at = (a, b) => sum(sum(c, side, a), top, b);
    const q = [at(-w / 2, lo), at(w / 2, lo), at(w / 2, lo + h), at(-w / 2, lo + h)]; this.quad(q, pic, normal && q.map(normal), flip ? [[1, 1], [0, 1], [0, 0], [1, 0]] : undefined);
  }

  /** A tuft on one triangle standing on its point, leaning by `lean` along its front. */
  tuft(c, a, w, h, pic, { lean = 0, flip = false, normal } = {}) {
    const side = polar(a, 1), out = polar(a + Math.PI / 2, 1), top = sum(sum(c, UP, h), out, lean * h), q = [c, sum(top, side, -w / 2), sum(top, side, w / 2)], n = normal ?? sum(UP, out, .18).normalize();
    this.quad([q[0], q[1], q[2]], pic, q.map(() => n), flip ? [[.5, 1], [0, 0], [1, 0]] : [[.5, 1], [1, 0], [0, 0]]);
  }

  /** A strip along `path` (points), `w(t)` wide, lying across `side`: a leaf, petal or frond that bends. */
  strip(path, w, pic, { side, normal, fold = 0, t0 = 0 } = {}) {
    const L = path.length - 1, W = typeof w === 'function' ? w : () => w, at = path.map((c, i) => { const d = path[Math.min(L, i + 1)].clone().sub(path[Math.max(0, i - 1)]).normalize(), s = side ? side.clone() : d.clone().cross(UP).normalize(); if (s.lengthSq() < .5) s.set(1, 0, 0); const n = s.clone().cross(d).normalize(), h = W(i / L) / 2; return { c, n, l: sum(sum(c, s, -h), n, fold * h), r: sum(sum(c, s, h), n, fold * h) }; });
    for (let i = 0; i < L; i++) { const a = at[i], b = at[i + 1], y0 = 1 - t0 - (1 - t0) * i / L, y1 = 1 - t0 - (1 - t0) * (i + 1) / L, N = (q) => normal ?? q.n;
      if (!fold) this.quad([a.l, a.r, b.r, b.l], pic, [N(a), N(a), N(b), N(b)], [[0, y0], [1, y0], [1, y1], [0, y1]]);
      else { this.quad([a.l, a.c, b.c, b.l], pic, undefined, [[0, y0], [.5, y0], [.5, y1], [0, y1]]); this.quad([a.c, a.r, b.r, b.c], pic, undefined, [[.5, y0], [1, y0], [1, y1], [.5, y1]]); } }
  }

  /** A picture seen from above on a cone: the rim stands `cup` × its radius over the middle. */
  cone(c, axis, R, cup, pic, { sides = 6, turn = 0, soft = .6, both = false } = {}) {
    if (both) { this.both(() => this.cone(c, axis, R, cup, pic, { sides, turn, soft })); return; }
    const n = axis.clone().normalize(), a = (Math.abs(n.y) > .9 ? v(1, 0, 0) : UP).clone().cross(n).normalize(), b = n.clone().cross(a), K = 1 / Math.cos(Math.PI / sides), rim = Array.from({ length: sides + 1 }, (_, i) => { const t = turn + i * TAU / sides, s = Math.cos(t), z = Math.sin(t); return { p: sum(sum(sum(c, a, s * R * K), b, z * R * K), n, cup * R), uv: [.5 + s * K / 2, .5 + z * K / 2].map((q) => clamp(q)) }; });
    for (let i = 0; i < sides; i++) { const q = [c, rim[i].p, rim[i + 1].p], f = q[1].clone().sub(q[0]).cross(q[2].clone().sub(q[0])).normalize().lerp(n, soft).normalize(); this.quad(q, pic, [f, f, f], [[.5, .5], rim[i].uv, rim[i + 1].uv]); }
  }

  /** A solid drop: rings [[height, radius]…] round `axis`, closed where the radius is 0. */
  drop(c, axis, rings, pic, { sides = 5, turn = 0 } = {}) {
    const n = axis.clone().normalize(), a = (Math.abs(n.y) > .9 ? v(1, 0, 0) : UP).clone().cross(n).normalize(), b = n.clone().cross(a), y0 = rings[0][0], Y = rings.at(-1)[0] - y0, P = rings.map(([y, q]) => Array.from({ length: sides + 1 }, (_, i) => { const t = turn + i * TAU / sides, o = a.clone().multiplyScalar(Math.cos(t)).addScaledVector(b, Math.sin(t)); return [sum(sum(c, n, y), o, q), o]; }));
    for (let k = 0; k + 1 < rings.length; k++) for (let i = 0; i < sides; i++) { const [A, B] = [P[k], P[k + 1]], s = (rings[k][1] - rings[k + 1][1]) / Math.max(1e-4, Math.abs(rings[k + 1][0] - rings[k][0])), N = (o) => sum(o, n, clamp(s, -2, 2)).normalize(), t0 = 1 - (rings[k][0] - y0) / Y, t1 = 1 - (rings[k + 1][0] - y0) / Y, u0 = i / sides, u1 = (i + 1) / sides;
      const q = [A[i], A[i + 1], B[i + 1], B[i]], uv = [[u0, t0], [u1, t0], [u1, t1], [u0, t1]], keep = rings[k][1] < 1e-5 ? [0, 2, 3] : rings[k + 1][1] < 1e-5 ? [0, 1, 2] : [0, 1, 2, 3]; this.quad(keep.map((j) => q[j][0]), pic, keep.map((j) => N(q[j][1])), keep.map((j) => uv[j])); }
  }

  /** Everything drawn by f() is lit the same from both sides (grass, thin upright leaves). */
  both(f) { const old = this.cur; this.cur = this.lit; f(); this.cur = old; }
  glows(f) { const old = this.cur; this.cur = this.glow; f(); this.cur = old; }

  done() {
    for (const [name, faces, flag] of [['plant', this.faces, { cutout: true }], ['blades', this.lit, { cutout: true, oneSided: true }], ['shining', this.glow, { glowCut: true }]]) {
      if (!faces.length) continue; const by = new Map(faces.filter((f) => f.paint).map((f) => [f.side, f.paint]));
      this.p.blocks.push({ parent: this.p.root, name, faces, ppm: PPM, ...flag, paint: (ctx, x, y, w, h, side) => { by.get(side)(pen(ctx, x, y, w, h)); tint(ctx, x, y, w, h); } });
    }
  }
}

/** The holes keep a faint trace of the picture's colour: seen small, the rims do not go black. */
function tint(ctx, x, y, w, h) {
  const img = ctx.getImageData(x, y, w, h), d = img.data; let n = 0; const c = [0, 0, 0];
  for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) { n++; for (let k = 0; k < 3; k++) c[k] += d[i + k]; }
  if (!n || n === w * h) return;
  for (let i = 0; i < d.length; i += 4) if (d[i + 3] < 8) { for (let k = 0; k < 3; k++) d[i + k] = c[k] / n; d[i + 3] = 34; }
  ctx.putImageData(img, x, y);
}

// --- whole growths ------------------------------------------------------------------------------------------------

/**
 * A bush: stems from one foot that fork, and clumps of leaf cards at their ends, each clump light on top and dark
 * below. { h, w, clumps (round the middle one), n (cards in a clump), size (of a card), leaf (see sprig), pal, bark,
 * foot (where the leaves begin, of the height), arch (0 upright … 1 drooping outwards), px }.
 * Returns skin(lo, hi) → { at, out }: a point on a clump's outside, for fruit and flowers.
 */
export function bush(L, { h = 1, w = 1, clumps = 6, n = 7, size = .38, leaf = {}, pal, bark = 0x6d5a44, foot = .16, thick = .016, spread = .62, stems = 0, skirt = 9, grass, shine = false, light = [.66, .86, 1.06] }) {
  const r = L.r, B = L.bark(bark), px = Math.round(size * PPM), turn = r() * TAU, y0 = h * foot, list = [];
  const pics = light.map((k, b) => [0, 1].map((i) => L.pic(`leaf${b}${i}`, px, px, sprig(`${L.seed}${b}${i}`, leaf, pal, k))));
  // Clumps: one on top, the rest round it at two heights, no two of a size.
  const R0 = w * .29, top = h - size * .32; list.push({ c: v((r() - .5) * w * .14, top - R0 * .62, (r() - .5) * w * .14), q: R0 });
  for (let i = 0; i < clumps; i++) { const a = turn + (i + (r() - .5) * .35) * TAU / clumps, low = i % 2, q = R0 * (.78 + r() * .3), d = Math.max(w * .12, w / 2 - q * spread - size * .4); list.push({ c: polar(a, d, low ? y0 + q * .62 : y0 + (top - y0) * (.42 + r() * .2)), q }); }
  const heart = v(0, h * .3, 0), normal = (c) => (p) => sum(p.clone().sub(c).normalize().multiplyScalar(.75), p.clone().sub(heart).normalize(), .5).add(v(0, .42, 0)).normalize();
  list.forEach(({ c, q }, i) => {
    const b = polar(turn + i * GOLD, .02 + r() * .05), m = v(b.x + (c.x - b.x) * .45, c.y * .5, b.z + (c.z - b.z) * .45); L.tube([[b.x, 0, b.z, thick], [m.x, m.y, m.z, thick * .75], [c.x, c.y, c.z, thick * .4]], B);
    for (let k = 0; k < stems; k++) { const e = sum(c, polar(r() * TAU, q * .9, q * (.2 + r() * .5))); L.tube([[m.x, m.y, m.z, thick * .5], [e.x, e.y, e.z, thick * .2]], B); }
    const N = normal(c), m0 = i ? n : n + 2, a0 = r() * TAU;
    L.both(() => { for (let k = 0; k < m0; k++) {
      const t = (k + .5) / m0, y = -.75 + 1.7 * t, a = a0 + k * GOLD, s = Math.sqrt(Math.max(0, 1 - y * y)), dir = v(Math.cos(a) * s, y, Math.sin(a) * s), at = sum(c, v(dir.x, dir.y * .82, dir.z), q * spread * (.85 + r() * .3));
      const look = dir.clone().add(v((r() - .5) * .9, .25 + (r() - .5) * .7, (r() - .5) * .9)).normalize(), up = sum(sum(polar(a, .5 + Math.max(0, y)), UP, 1 - Math.max(0, y) * .75), v(r() - .5, 0, r() - .5), .8);
      const lift = .55 * (y * .5 + .5) + .45 * (at.y - y0) / (h - y0) + (r() - .5) * .16, z = size * (.85 + r() * .35); at.y = Math.max(at.y, z * .45);
      const tier = lift < .4 ? 0 : lift < .68 ? 1 : 2, flip = r() < .5, draw = () => L.card(at, look, up, z, z, pics[tier][k % 2], { normal: N, flip });
      if (shine && tier === 2) L.glows(draw); else draw();
    } });
  });
  if (skirt && grass !== false) skirtOf(L, w * .4, skirt, grass);
  let turnOf = 0; // fruit goes from clump to clump, on the side that looks out
  return (lo = -.2, hi = .95, k = 1) => {
    const i = turnOf++ % list.length, { c, q } = list[i], a = i ? Math.atan2(c.z, c.x) + (r() - .5) * 2.4 : r() * TAU, y = lo + r() * (hi - lo), s = Math.sqrt(1 - y * y), out = v(Math.cos(a) * s, y, Math.sin(a) * s);
    return { at: sum(c, v(out.x, out.y * .85, out.z), (q * spread + size * .16) * k), out: sum(out, UP, .3).normalize(), a };
  };
}

/** Long canes that rise and arch over, with leaves along them: [n, reach, height]. Returns their tips. */
export function canes(L, { n, reach, h, hex, thick = .009, leaf, pal, size = .2, thorns = 0 }) {
  const r = L.r, B = L.bark(hex), px = Math.round(size * PPM), P = leaf && [.85, 1.08].map((k, i) => L.pic(`cane${i}`, px, px, sprig(`${L.seed}cane${i}`, { shoots: 3, open: .8, ...leaf }, pal, k))), a0 = r() * TAU, tips = [];
  const T = thorns && L.pic('thorn', 5, 7, (g) => { for (let j = 0; j < g.h; j++) for (let i = 0; i <= j / 2; i++) g.dot(1 + i, j, shade(hex, 1.5 - j * .06)); });
  for (let i = 0; i < n; i++) {
    const a = a0 + i * GOLD, R = reach * (.8 + r() * .35), H = h * (.85 + r() * .25), at = (t) => sum(polar(a + t * .25, R * t), UP, H * Math.sin(Math.min(2.45, t * 2.45)));
    L.tube([0, .22, .5, .78, 1].map((t) => [...at(t), thick * (1 - t * .65)]), B);
    for (let j = 0; j < 4 && leaf; j++) { const t = .42 + j * .19, c = at(Math.min(1, t)), out = polar(a + (j % 2 ? 1 : -1) * .9, 1); L.both(() => L.card(c, sum(UP, out, .5).normalize(), sum(out, UP, .25), size, size, P[j % 2], { foot: true, normal: () => sum(UP, out, .3).normalize() })); }
    for (let j = 0; j < thorns; j++) { const c = at(.2 + j * .7 / thorns), o = polar(a + (j % 2 ? 1.57 : -1.57), 1); L.card(sum(c, o, .012), polar(a, 1), o, .03, .04, T); }
    tips.push({ at: at(.95), out: sum(polar(a, .6), UP).normalize(), a });
  }
  return tips;
}

/** Grass round the foot of a plant, on the dirt the game lays under it. */
export function skirtOf(L, R, n, pal = [0x3c622a, 0x5c8a3e, 0x83b058], h = .17) {
  const old = L.cur; L.cur = L.lit;
  const T = L.pic('skirt', 18, 16, blades(`${L.seed}skirt`, { n: 10, pal, minH: .5 }));
  for (let i = 0; i < n; i++) { const a = i * GOLD + .4, c = polar(a, R * (.82 + (i % 3) * .14)), b = L.r() * Math.PI, k = .8 + L.r() * .5; L.tuft(c, b, .19 * k, h * k, T, { normal: UP }); L.tuft(c, b + 1.7, .18 * k, h * k * .9, T, { normal: UP, flip: true }); }
  L.cur = old;
}

// --- herbs ------------------------------------------------------------------------------------------------------------

/** Places for the stems of a clump, the taller ones towards the middle: f(origin, scale, i). */
export function clump(L, n, spread, f) { const t = L.r() * TAU; for (let i = 0; i < n; i++) { const d = spread * Math.sqrt((i + .35) / n); f(polar(t + i * GOLD + (L.r() - .5) * .4, d), 1.12 - .3 * (d / spread) + (L.r() - .5) * .14, i); } }

/** One leaf bent once or twice from `c` along bearing `a`: rises by `up`, ends `end` over its foot (m). */
export function leafAt(L, c, a, len, wide, pic, { up = .1, end = 0, segs = 2, roll = 0, lit = true, fold = 0 } = {}) {
  const at = (t) => sum(sum(c, polar(a, len * t)), UP, up * 4 * t * (1 - t) + end * t), side = polar(a + Math.PI / 2, 1).multiplyScalar(-1).applyAxisAngle(polar(a, 1), roll), draw = () => L.strip(Array.from({ length: segs + 1 }, (_, i) => at(i / segs)), wide, pic, { side, fold, normal: lit ? sum(UP, polar(a, 1), .35).normalize() : undefined });
  if (lit) L.both(draw); else draw();
}

/** A leaf picture of `len` × `wide` metres, in two tones by `i`. */
export const leafPic = (L, name, len, wide, shape, pal, o = {}) => [0, 1, 2].map((i) => L.pic(`${name}${i}`, Math.max(3, wide * PPM), len * PPM, single(shape, pal, { k: .3 + i * .2, ...o })));

/** A rosette or bush of leaves from the ground: { n, len, wide, shape, pal, up, end, spread }. */
export function basal(L, { n = 10, len = .2, wide = .05, shape = 'lance', pal, up = .05, end = .02, spread = .02, c = v(0, .005, 0), name = 'basal', segs = 2, lit = false, ...o }) {
  const P = leafPic(L, name, len, wide, shape, pal, o), t = L.r() * TAU;
  for (let i = 0; i < n; i++) { const a = t + i * GOLD, k = .75 + L.r() * .4, in_ = 1 - (i / n) * .55; leafAt(L, sum(c, polar(a, spread * L.r())), a, len * k * in_, wide * (.85 + L.r() * .3), P[Math.min(2, Math.floor(i / n * 2.99))], { up: up * k * (1 + i / n), end: end * k + (i / n) * len * .45, segs, lit }); }
}

/** A stalk from `o` with a slight bend, returning at(t) along it. */
export function stalk(L, o, h, { hex = 0x5f8a3e, thick = .006, bend = .05, segs = 2, a = L.r() * TAU } = {}) { const at = (t) => sum(sum(o, polar(a, bend * t * t)), UP, h * t); L.tube(Array.from({ length: segs + 1 }, (_, i) => [...at(i / segs), thick * (1 - .45 * i / segs)]), L.bark(hex)); return at; }

/** Bare earth round a planted stem, ragged at the rim. */
export function soil(L, R = .3, h = .05, hex = 0x5a4430, c = v(0, 0, 0)) {
  const P = L.pic(`soil${hex}`, 56, 56, (g) => { const r = rng(`${L.seed}soil`), P = tones(hex); for (let j = 0; j < 56; j++) for (let i = 0; i < 56; i++) { const x = i + .5 - 28, y = j + .5 - 28, d = Math.hypot(x, y) / 28, a = Math.atan2(y, x); if (d > .84 + .07 * Math.sin(a * 5 + 1) + .05 * Math.sin(a * 11) + r() * .05) continue; g.dot(i, j, tone(P, .5 + (r() - .5) * .3 - (d > .75 ? .15 : 0))); } for (let i = 0; i < 40; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 22; g.ball(28 + Math.cos(a) * d, 28 + Math.sin(a) * d, 1 + r() * 1.5, P, false); } });
  L.cone(sum(c, UP, h), UP, R, -h / R, P, { sides: 9, soft: .4 });
}

/** Cards crossed on an axis from `c`: a spike of florets, a feathery stem. */
export function crossed(L, c, axis, w, h, pic, { n = 2, turn = 0, foot = true, up = .5 } = {}) { const u = axis.clone().normalize(), a = (Math.abs(u.y) > .9 ? v(1, 0, 0) : UP).clone().cross(u).normalize(); L.both(() => { for (let i = 0; i < n; i++) L.card(c, a.clone().applyAxisAngle(u, turn + i * Math.PI / n), u, w, h, pic, { foot, normal: (q) => sum(sum(q.clone().sub(c).normalize().multiplyScalar(.35), u, up), UP, .6).normalize() }); }); }
