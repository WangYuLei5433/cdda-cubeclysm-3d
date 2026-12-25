// One fish from its measurements: a body along z (nose at −.5, tail root at .5, length 1), fins that
// follow its outline, tail, jaws, eyes, barbels. The species are in monsters-fauna-fish.js.
import { V, area, bars, blob, chain, flat, ink, ivory, limb, line, picture, plate, shade, sides, tones, warp, wrap } from './monsters-fauna-kit.js';

// Outline of a body as fractions of its half depth: [t, above the axis, below it, width].
export const builds = {
  trout: [[0, .16, .20, .22], [.05, .48, .46, .60], [.14, .76, .72, .86], [.28, .97, .92, 1], [.44, 1, 1, .98], [.62, .86, .86, .80], [.78, .62, .60, .52], [.90, .43, .42, .28], [1, .42, .42, .16]],
  perch: [[0, .10, .26, .22], [.06, .44, .56, .62], [.16, .82, .82, .92], [.30, 1.10, .94, 1], [.46, 1.06, .96, .94], [.64, .82, .80, .72], [.80, .50, .48, .42], [.92, .34, .34, .24], [1, .35, .35, .15]],
  sunfish: [[0, .06, .20, .22], [.06, .40, .48, .60], [.17, .82, .80, .92], [.32, 1.05, 1, 1], [.50, 1.06, 1, .86], [.67, .80, .80, .62], [.82, .42, .44, .36], [.93, .29, .29, .20], [1, .30, .30, .12]],
  catfish: [[0, .20, .24, .72], [.04, .42, .40, 1.02], [.13, .70, .58, 1.18], [.26, 1.0, .92, 1.08], [.42, .96, 1, .88], [.60, .80, .80, .62], [.77, .60, .56, .40], [.90, .44, .42, .24], [1, .42, .42, .13]],
  pike: [[0, .16, .22, .54], [.07, .28, .30, .66], [.17, .50, .48, .74], [.28, .86, .84, .98], [.46, 1, 1, 1], [.66, .98, .98, .92], [.80, .70, .66, .58], [.91, .42, .42, .32], [1, .42, .42, .18]],
  cod: [[0, .28, .10, .40], [.05, .56, .40, .76], [.15, .84, .82, 1.04], [.29, 1.02, 1.04, 1.06], [.44, .92, 1, .90], [.62, .62, .62, .58], [.78, .38, .36, .34], [.90, .24, .24, .20], [1, .24, .24, .12]],
  tuna: [[0, .10, .14, .16], [.06, .46, .46, .52], [.17, .84, .84, .92], [.33, 1.04, 1.02, 1.04], [.48, .96, .96, .98], [.66, .68, .68, .70], [.82, .32, .32, .36], [.93, .13, .13, .22], [1, .13, .13, .10]],
  sucker: [[0, .30, .16, .52], [.05, .56, .40, .78], [.15, .84, .66, .98], [.30, 1, .86, 1.04], [.48, .94, .90, .96], [.66, .76, .74, .70], [.81, .54, .54, .46], [.92, .42, .42, .28], [1, .42, .42, .16]],
  eel: [[0, .24, .22, .60], [.05, .52, .44, 1], [.13, .80, .78, 1.12], [.24, .96, 1.04, 1.06], [.38, .92, .94, .84], [.56, .80, .74, .58], [.74, .62, .56, .40], [.89, .42, .38, .24], [1, .28, .28, .12]],
};

const tails = {
  forked: [[0, .17], [.45, .56], [1, 1], [.93, .70], [.52, .07], [.52, -.07], [.93, -.70], [1, -1], [.45, -.56], [0, -.17]],
  lunate: [[0, .10], [.20, .36], [.62, 1.0], [1, 1.32], [.80, .82], [.50, .30], [.40, 0], [.50, -.30], [.80, -.82], [1, -1.32], [.62, -1.0], [.20, -.36], [0, -.10]],
  notched: [[0, .20], [.45, .56], [.98, .84], [.99, .62], [.84, .05], [.84, -.05], [.99, -.62], [.98, -.84], [.45, -.56], [0, -.20]],
  square: [[0, .21], [.42, .52], [.95, .72], [1, .38], [.98, 0], [1, -.38], [.95, -.72], [.42, -.52], [0, -.21]],
  round: [[0, .26], [.30, .56], [.68, .64], [.94, .42], [1.04, 0], [.94, -.42], [.68, -.64], [.30, -.56], [0, -.26]],
  shark: [[0, .12], [.40, .42], [1.10, 1.02], [1.36, 1.20], [1.06, .72], [.52, .10], [.60, -.30], [.62, -.62], [.34, -.46], [0, -.12]],
};

/** Rays and membrane of a fin; edge = colour of its margin, dots = colour of rows of spots. */
export const finPaint = (seed, color, { edge, dots, tip } = {}) => picture(seed, (g) => {
  for (let j = 0; j < g.h; j++) for (let i = 0; i < g.w; i++) {
    let c = i % 3 === 0 ? shade(color, .72) : color;
    if (dots !== undefined && j % 4 === 2 && i % 4 < 2) c = dots;
    if (edge !== undefined && j < Math.max(1, g.h * .16)) c = edge;
    if (tip !== undefined && i > g.w * .72) c = tip;
    g.px(i, j, shade(c, .93 + g.r() * .14));
  }
});

/**
 * s: { build, depth, width (half sizes), paint: [marks], fin, tail: [shape, length, height], dorsal, anal:
 * [{ at: [t0, t1], h: [heights along it], lean, spines, paint }], pect: { t, v, len, w }, pelv: { t, len },
 * eye: { t, r, iris, up }, jaw: { len, open, lip, teeth }, barbels, bend }.
 */
export function drawFish(p, id, s) {
  const base = Array.isArray(s.build) ? s.build : builds[s.build];
  const ring = (t) => {
    let i = 1; while (i < base.length - 1 && base[i][0] < t) i++;
    const [a, b] = [base[i - 1], base[i]], k = Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0])));
    const e = [1, 2, 3].map((q) => a[q] + (b[q] - a[q]) * k);
    return { top: e[0] * s.depth, bot: e[1] * s.depth, w: e[2] * s.width };
  };
  const Z = (t) => t - .5;
  // Gill cover and mouth are part of every flank.
  const gill = s.gill ?? .235, mouth = s.mouth ?? .09, mv = s.mouthV ?? .56, lineColor = shade(s.line ?? 0x4a4640, .8);
  const marks = [...s.paint, line([[gill - .035, .16], [gill, .34], [gill + .004, .56], [gill - .03, .80]], lineColor, .6, .75), line([[0, mv - .04], [mouth, mv + .05]], shade(lineColor, .7), .6)];
  wrap(p, 'body', base.map(([t, up, down, w]) => [0, 0, Z(t), w * s.width, up * s.depth, down * s.depth]), picture(id, ...marks), 14);

  const paint = (f, k) => finPaint(id + k, f.color ?? s.fin, { ...s.finMarks, ...f });
  const row = (f, k, dir) => {
    const [t0, t1] = f.at, n = f.h.length - 1, edge = (t) => dir * (dir > 0 ? ring(t).top : ring(t).bot);
    const root = Array.from({ length: 5 }, (_, i) => { const t = t0 + (t1 - t0) * i / 4; return [Z(t), edge(t) - dir * .018]; });
    const crest = [];
    for (let i = n; i >= 0; i--) {
      const t = t0 + (t1 - t0) * i / n, z = Z(t) + (f.lean ?? .5) * f.h[i];
      crest.push([z, edge(t) + dir * f.h[i]]);
      if (f.spines && i > 0) crest.push([z - (t1 - t0) / n * .45, edge(t) + dir * (f.h[i] + f.h[i - 1]) * .5 * .80]);
    }
    plate(p, k, [...root, ...crest], (z, y) => [0, y, z], f.thick ?? .012, paint(f, k));
  };
  (s.dorsal ?? []).forEach((f, i) => row(f, 'dorsal-fin' + i, 1));
  (s.anal ?? []).forEach((f, i) => row(f, 'anal-fin' + i, -1));
  if (s.finlets) for (const dir of [1, -1]) for (let i = 0; i < s.finlets.n; i++) {
    const t = s.finlets.from + (.95 - s.finlets.from) * i / s.finlets.n, y = dir * (dir > 0 ? ring(t).top : ring(t).bot);
    plate(p, `finlet${dir}${i}`, [[Z(t), y - dir * .01], [Z(t) + .030, y - dir * .008], [Z(t) + .044, y + dir * s.finlets.h]], (z, b) => [0, b, z], .009, flat(s.finlets.color));
  }
  if (s.tail) {
    const [shape, len, high] = s.tail;
    plate(p, 'tail-fin', tails[shape].map(([a, b]) => [a * len, b * high]), (a, b) => [0, b, .5 - .035 + a], .013, finPaint(id + 'tail', s.tailColor ?? s.fin, { ...s.finMarks, ...s.tailMarks }));
  }
  const { t: pt = .27, v: pv = -.32, len = .15, w: pw = .07, out = .62, drop = .30 } = s.pect ?? {};
  const pr = ring(pt), lr = s.pelv && ring(s.pelv.t);
  for (const side of sides) {
    const root = [side * pr.w * .90, pr.bot * pv, Z(pt)];
    plate(p, 'pectoral-fin' + side, [[0, .32], [.42, .62], [.86, .50], [1, .10], [.80, -.32], [.30, -.46], [0, -.22]], (a, b) => [root[0] + side * a * len * out, root[1] - a * len * drop + b * pw * .75, root[2] + a * len * .80 - b * pw * .30], .010, finPaint(id + 'pect', s.pect?.color ?? s.fin, s.pect));
    if (s.pelv) {
      const { len: l = .10, color = s.fin, out: po = .35 } = s.pelv;
      const q = [side * lr.w * .42, -lr.bot * .88, Z(s.pelv.t)];
      plate(p, 'pelvic-fin' + side, [[0, .24], [.6, .42], [1, .16], [.72, -.26], [.10, -.24]], (a, b) => [q[0] + side * (a * l * po), q[1] - a * l * .62 + b * l * .12, q[2] + a * l * .75 + b * l * .5], .010, finPaint(id + 'pelv', color, s.pelv));
    }
    const { t: et = .10, r = .020, iris = 0xb79a4e, up = .30 } = s.eye ?? {}, er = ring(et), ex = side * er.w * Math.sqrt(Math.max(.05, 1 - up * up)) * .96;
    if (s.eye !== null) {
      const c = [ex, er.top * up, Z(et)];
      blob(p, 'eye' + side, [r * .42, r, r], c, flat(iris), {}, 4, 9);
      blob(p, 'pupil' + side, [r * .30, r * .58, r * .58], [c[0] + side * r * .24, c[1], c[2]], ink, {}, 3, 7);
    }
  }
  if (s.jaw) {
    const { len: jl = .14, open = .02, color, fwd = 0, width = .8, thick = .30, teeth = 0, tooth = .02, rows = 1 } = s.jaw, a = ring(.015), b = ring(jl);
    const jaw = [[0, -a.bot * .55 - open, Z(-fwd), a.w * width, .010, .012], [0, -b.bot * .52 - open * .8, Z(jl * .45), b.w * .80 * width, .012, s.depth * thick * .7], [0, -b.bot * .66, Z(jl), b.w * .82 * width, .02, s.depth * thick * .8], [0, -b.bot * .60, Z(jl * 1.35), b.w * .6, .02, .02]];
    wrap(p, 'lower-jaw', jaw, picture(id + 'jaw', tones([0, 0x5f3b3a], [.36, color ?? s.belly ?? 0xd8d0bc])), 10);
    if (teeth) for (const side of sides) for (let r = 0; r < rows; r++) for (let i = 0; i < teeth; i++) {
      const t = i / teeth, z = Z(jl * (.04 + t * .85)) + r * .010, w = a.w + (b.w - a.w) * t, inner = 1 - r * .20;
      const low = -a.bot * .55 - open + (b.bot * .0 + open * .5) * t, up = -ring(jl * t).bot * .10;
      chain(p, `tooth-low${side}${r}${i}`, [[side * w * .72 * width * inner, low + .004, z], [side * w * .74 * inner, low + tooth * (1.1 - t * .5), z - .004]], [tooth * .24, .001], ivory, 4);
      chain(p, `tooth-up${side}${r}${i}`, [[side * w * .84 * inner, up, z + .004], [side * w * .82 * inner, up - tooth * (1.1 - t * .5), z]], [tooth * .24, .001], ivory, 4);
    }
  }
  if (s.jaw?.teeth) for (let i = -1; i <= 1; i++) { // the front row
    const { tooth = .02, open = .02, fwd = 0 } = s.jaw, a = ring(.015), x = i * a.w * .42, y = -a.bot * .55 - open;
    chain(p, 'front-tooth' + i, [[x, y + .003, Z(.008 - fwd)], [x, y + tooth * 1.15, Z(.004 - fwd)]], [tooth * .24, .001], ivory, 4);
  }
  if (s.barbels) for (const side of sides) s.barbels.forEach(({ t, y, x = .8, to, r = .009, color }, i) => {
    const e = ring(t), a = [side * e.w * x, y * s.depth, Z(t)];
    limb(p, `barbel${side}${i}`, [a, [a[0] + side * to[0] * .5, a[1] + to[1] * .35 + .012, a[2] + to[2] * .4], [a[0] + side * to[0], a[1] + to[1], a[2] + to[2]]], [r, r * .7, r * .2], flat(color), 5);
  });
  s.more?.(p, { ring, Z, s, id });
  // A slight sweep of the tail, so it swims.
  const bend = s.bend ?? .16;
  if (bend) warp(p, () => true, (q) => { const t = Math.max(0, q.z + .12); return V(q.x + bend * t * t - bend * .10 * Math.max(0, -.25 - q.z), q.y, q.z); });
}
export { area, bars, line };
