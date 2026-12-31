// Surfaces an engine draws on its own geometry: plain walls (a one-block model whose front and top
// the engine takes as textures, meshset `surfaceFaces`) and the tops of ground, floor and roof tiles.
// Pictures are drawn in millimetres, y up, light from above and the left, and join their own copy
// at the tile's edges: every picture is drawn again a tile to each side.
import { css, mix, rng, shade } from './paint.js';

export { mix, rng, shade };
export const span = (a, b, n) => Array.from({ length: n }, (_, i) => a + ((b - a) * i) / Math.max(1, n - 1));

/** A pen in mm over a canvas already scaled to them. */
const pen = (ctx, k = 0, layer = 0, run = false) => {
  let at = 0;
  const path = (pts, close) => { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); if (close) ctx.closePath(); };
  const ink = (hex, a) => { ctx.globalAlpha = at === layer ? a : 0; ctx.fillStyle = ctx.strokeStyle = typeof hex === 'number' ? css(hex) : hex; };
  const g = {
    ctx,
    /** Which metre of the run this is (0…3); see `picture`. */
    k,
    /** False on a tile that joins only itself: what comes once in several metres stays away. */
    run,
    /** What follows lies over the neighbours too, or their ground would cut off what reaches onto them. */
    layer() { at++; },
    rect(x0, y0, x1, y1, hex, a = 1) { ink(hex, a); ctx.fillRect(x0, y0, x1 - x0, y1 - y0); },
    poly(pts, hex, a = 1) { ink(hex, a); path(pts, true); ctx.fill(); },
    line(pts, hex, w, a = 1, close = false) { ink(hex, a); ctx.lineWidth = w; ctx.lineJoin = ctx.lineCap = 'round'; path(pts, close); ctx.stroke(); },
    oval(x, y, rx, ry, hex, a = 1, turn = 0) { ink(hex, a); ctx.beginPath(); ctx.ellipse(x, y, rx, ry, turn, 0, 7); ctx.fill(); },
    ring(x, y, r, hex, w, a = 1) { ink(hex, a); ctx.lineWidth = w; ctx.beginPath(); ctx.ellipse(x, y, r, r, 0, 0, 7); ctx.stroke(); },
    /** A soft spot: full in the middle, nothing at its edge. */
    blot(x, y, r, hex, a = .2) { const s = ctx.createRadialGradient(x, y, 0, x, y, r), c = [hex >> 16, (hex >> 8) & 255, hex & 255]; s.addColorStop(0, `rgba(${c},${a})`); s.addColorStop(1, `rgba(${c},0)`); ink(s, 1); ctx.fillRect(x - r, y - r, 2 * r, 2 * r); },
    /** A band shaded across its height: stops [[t, hex, alpha]…] from y0 to y1 (or across x with `flat`). */
    fade(x0, y0, x1, y1, stops, across = false) { const s = across ? ctx.createLinearGradient(x0, 0, x1, 0) : ctx.createLinearGradient(0, y0, 0, y1); for (const [t, h, a = 1] of stops) s.addColorStop(t, `rgba(${h >> 16},${(h >> 8) & 255},${h & 255},${a})`); ink(s, 1); ctx.fillRect(x0, y0, x1 - x0, y1 - y0); },
    /** A raised panel (or sunk, with `d` negative): lit top and left edges, shaded bottom and right. */
    bevel(x0, y0, x1, y1, d, a = .35) { const k = Math.abs(d), [li, da] = d > 0 ? [0xffffff, 0x000000] : [0x000000, 0xffffff], b = d > 0 ? a : a * .7;
      g.poly([[x0, y1], [x1, y1], [x1 - k, y1 - k], [x0 + k, y1 - k]], li, b); g.poly([[x0, y0], [x0, y1], [x0 + k, y1 - k], [x0 + k, y0 + k]], li, b * .55);
      g.poly([[x0, y0], [x1, y0], [x1 - k, y0 + k], [x0 + k, y0 + k]], da, a); g.poly([[x1, y0], [x1, y1], [x1 - k, y1 - k], [x1 - k, y0 + k]], da, a * .6); },
    grit(r, n, [x0, y0, x1, y1], tones, s = [5, 11], a = .5) { for (let i = 0; i < n; i++) { const q = s[0] + r() * (s[1] - s[0]); ink(tones[Math.floor(r() * tones.length)], a * (.5 + r() * .5)); ctx.fillRect(x0 + r() * (x1 - x0), y0 + r() * (y1 - y0), q, q); } },
    crack(r, x, y, len, a = .55, dir = -1.4, hex = 0x000000) { const pts = [[x, y]]; for (let l = 0; l < len;) { const s = 22 + r() * 36; dir += (r() - .5) * 1.1; x += Math.cos(dir) * s; y += Math.sin(dir) * s; l += s; pts.push([x, y]); if (r() < .16) g.line([[x, y], [x + Math.cos(dir + 1) * 46, y + Math.sin(dir + 1) * 46]], hex, 4, a * .7); } g.line(pts.map(([u, v]) => [u + 5, v - 5]), 0xffffff, 4, a * .3); g.line(pts, hex, 6, a); },
    /** A round fixing (bolt head, tie plug) of radius q; `sunk` for a hole. */
    bolt(x, y, q, hex, sunk = false) { g.oval(x + q * .3, y - q * .35, q * 1.15, q * 1.15, sunk ? 0xffffff : 0, sunk ? .22 : .35); g.oval(x, y, q, q, hex); g.oval(x - q * .25, y + q * .3, q * .5, q * .5, sunk ? 0 : 0xffffff, sunk ? .4 : .35); },
    /** Wood along x: grain, a few long figures and a knot. */
    grain(r, x0, y0, x1, y1, hex, n = 9, knot = .35) { const h = y1 - y0; for (let i = 0; i < n; i++) { const y = y0 + h * (.08 + r() * .84), a = x0 + r() * (x1 - x0) * .7, l = (x1 - x0) * (.2 + r() * .6), b = Math.min(x1, a + l), k = r() < .7 ? .74 : 1.22; g.line([[a, y], [(a + b) / 2, y + (r() - .5) * h * .1], [b, y]], shade(hex, k), 4 + r() * 4, .4); } if (r() < knot) { const x = x0 + (x1 - x0) * (.12 + r() * .76), y = y0 + h * (.3 + r() * .4), q = Math.min(26, h * .16); g.oval(x, y, q * 2.1, q * 1.35, shade(hex, .8), .5); g.oval(x, y, q * 1.2, q * .8, shade(hex, .48), .9); g.oval(x, y, q * .5, q * .35, shade(hex, .3)); } },
    grainUp(r, x0, y0, x1, y1, hex, n = 9, knot = .35) { ctx.save(); ctx.transform(0, 1, 1, 0, 0, 0); g.grain(r, y0, x0, y1, x1, hex, n, knot); ctx.restore(); },
  };
  return g;
};

/** The faces that hold a run's metres, left to right: a wall's four sides, a tile's top and its spares (`tileOf`). */
export const RUN = { side: ['right', 'left', 'back', 'front'], top: ['top', 'top1', 'top2', 'top3'] };
/** What `wallOf` and `roofingOf` call those faces to a picture; any other face's picture joins itself. */
export const metreOf = (side) => { const k = Math.max(RUN.side.indexOf(side), RUN.top.indexOf(side)); return k < 0 ? side : `metre${k}`; };
/**
 * A painter (props.js) from draw(pen, random, main, same) on a W × H mm picture; `both`: it joins up and
 * down too. The faces of RUN are four different pictures that join one after the other and the last to
 * the first (up and down, on the one after the next), so an engine can show four metres before anything
 * comes again. `random` differs from metre to metre, `same` does not: what crosses the whole width
 * (a board, a course) takes its height and colour from `same`. A copy is drawn under the one to its right.
 */
export const picture = (seed, draw, { W = 1000, H = 2000, both = false } = {}) => (ctx, x, y, w, h, side) => {
  const run = /^metre\d/.test(side ?? ''), own = run ? +side.slice(5) : 0;
  // From the top row down: roofing overlaps what is below it. (Layers hold across, not down.)
  for (const j of both ? [1, 0, -1] : [0]) for (let layer = 0, more = true; more; layer++) {
    more = false;
    for (const i of [-1, 0, 1]) {
      const k = run ? (own + i + 2 * j + 8) % 4 : 0, g = pen(ctx, k, layer, run);
      ctx.save(); ctx.translate(x, y + h); ctx.scale(w / W, -h / H); ctx.translate(i * W, j * H);
      const deeper = g.layer; let n = 0; g.layer = () => { n++; deeper(); };
      draw(g, rng(`${seed}${k || ''}`), i === 0 && j === 0, rng(`${seed} same`));
      ctx.restore();
      if (n > layer) more = true;
    }
  }
  ctx.globalAlpha = 1;
};
/** The three copies need one ground laid first, or each covers the last one's overhang. */
export const surface = (seed, ground, draw, o = {}) => { const top = picture(seed, draw, o); return (ctx, x, y, w, h, side) => { ctx.fillStyle = css(ground); ctx.fillRect(x, y, w, h); top(ctx, x, y, w, h, side); }; };

/** A wall model: `face` on its sides, `cut` (1000 along × 1000 across the thickness) on its top. */
export const wallOf = (face, cut) => (p) => p.box('wall', [-.5, 0, -.5, .5, 2, .5], (ctx, x, y, w, h, side) => (side === 'top' ? cut : side === 'bottom' ? (c) => { c.fillStyle = '#2a2826'; c.fillRect(x, y, w, h); } : face)(ctx, x, y, w, h, side === 'top' ? side : metreOf(side)), { ppm: 128 });
/** A ground, floor or roof tile: `top` on its upper face, `edge` all round. */
export const tileOf = (top, edge, o = {}) => (p) => p.box('tile', [-.5, 0, -.5, .5, .05, .5], (ctx, x, y, w, h, side) => { if (side === 'top') top(ctx, x, y, w, h, side); else { ctx.fillStyle = css(edge); ctx.fillRect(x, y, w, h); } }, { ppm: 128, ...o });
/** A roofing tile: four tops that join (RUN), three of them only in the picture, for an engine to take by turns. */
export const roofingOf = (top, edge, o = {}) => (p) => p.box('tile', [-.5, 0, -.5, .5, .05, .5], (ctx, x, y, w, h, side) => { if (RUN.top.includes(side)) top(ctx, x, y, w, h, metreOf(side)); else { ctx.fillStyle = css(edge); ctx.fillRect(x, y, w, h); } }, { ppm: 128, spare: RUN.top.slice(1), ...o });
/** A tile picture that joins on all four sides. */
export const ground = (seed, hex, draw) => surface(seed, hex, draw, { H: 1000, both: true });

/**
 * The cut through a wall, seen from above: the finish on both faces, the dark line of the cut and
 * `core(pen, random)` between. An engine shows the middle half of its length, over and over, so
 * the core repeats every 500 along x.
 */
export const cut = (seed, finish, core, back = 0x4a4038) => surface(seed, back, (g, r, main) => {
  if (!main) return;
  for (const x of [-250, 250, 750]) { g.ctx.save(); g.ctx.translate(x, 0); g.ctx.beginPath(); g.ctx.rect(0, 0, 500, 1000); g.ctx.clip(); core(g, rng(`${seed}core`)); g.ctx.restore(); }
  for (const [a, b] of [[0, 70], [930, 1000]]) g.rect(0, a, 1000, b, finish);
  g.rect(0, 70, 1000, 96, 0x17130f, .85); g.rect(0, 904, 1000, 930, 0x17130f, .85);
}, { H: 1000 });
