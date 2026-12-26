// Changes made to a finished model, whatever drew it: another colour, black glass, glowing or dropped
// parts, a swung leaf. They work on the blocks of the prop, so the drawing functions stay untouched.
import { shade } from './paint.js';

/** Run every picture of the blocks picked through `f([r, g, b]) → [r, g, b]`. */
export function repaint(p, f, pick = () => true) {
  for (const b of p.blocks) if (pick(b)) { const old = b.paint; b.paint = (ctx, x, y, w, h, ...rest) => { old(ctx, x, y, w, h, ...rest); const X = Math.floor(x), Y = Math.floor(y), img = ctx.getImageData(X, Y, Math.max(1, Math.ceil(x + w) - X), Math.max(1, Math.ceil(y + h) - Y)), d = img.data; for (let i = 0; i < d.length; i += 4) if (d[i + 3]) [d[i], d[i + 1], d[i + 2]] = f([d[i], d[i + 1], d[i + 2]]); ctx.putImageData(img, X, Y); }; }
}
const rgb = (hex) => [hex >> 16, (hex >> 8) & 255, hex & 255];
/** From one colour to another: each channel is scaled, so light and shade stay. `near`: only pixels like `from`. */
export const recolour = (p, from, to, pick, near = 0) => { const A = rgb(from), B = rgb(to), la = A[0] + A[1] + A[2]; repaint(p, (c) => { if (near) { const l = (c[0] + c[1] + c[2]) / la; if (Math.abs(c[0] - A[0] * l) + Math.abs(c[1] - A[1] * l) + Math.abs(c[2] - A[2] * l) > near * l) return c; } return c.map((q, i) => Math.min(255, q * B[i] / Math.max(8, A[i]))); }, pick); };
/** Any material to one colour by its light and shade (paint over wood); mid: the light that becomes `hex` itself. */
export const coat = (p, hex, mid, pick) => { const q = rgb(hex); repaint(p, ([r, g, b]) => { const l = (r * 3 + g * 6 + b) / 2550 / mid, v = l > 1 ? 1 + (l - 1) * .5 : .25 + l * .75; return q.map((c) => Math.min(255, c * v)); }, pick); };
/** The black glass of the vitrified places, as in furniture-draw.js. */
export function vitrify(p) { repaint(p, ([r, g, b]) => { const v = Math.round(20 + ((r * 2 + g * 3 + b) / 6) * .2); return [v, v + 1, v + 9]; }); for (const b of p.blocks) { b.metal = !b.glass && !b.cutout; b.glow = false; } }
export const glowing = (p, pick) => { for (const b of p.blocks) if (pick.test(b.name)) b.glow = true; };
export const metallic = (p, pick) => { for (const b of p.blocks) if (pick.test(b.name)) b.metal = true; };
export const without = (p, re) => { p.blocks = p.blocks.filter((b) => !re.test(b.name)); rehome(p); };
/** Draw with another model's build under that model's id (its seeds), then go on as this one. */
export const borrow = (p, id, build) => { const own = p.id; p.id = id; build(p); p.id = own; };
/** Flat facets share dots kept by the first part that used them: give the ones left without a keeper a new one. */
export function rehome(p) {
  const kept = new Set(p.blocks.flatMap((b) => b.faces ?? [])), heir = new Map();
  for (const b of p.blocks) for (const f of b.faces ?? []) if (f.of && !kept.has(f.of)) { const own = f.of, h = heir.get(own); if (h) f.of = h; else { heir.set(own, f); delete f.of; Object.assign(f, { side: own.side, wm: own.wm, hm: own.hm }); if (own.picture) f.picture = own.picture; } }
}
/** Only the parts whose names match, out of another model. Returns them. */
export function take(p, id, build, keep) { const n = p.blocks.length; borrow(p, id, build); const own = p.blocks.slice(n).filter((b) => keep.test(b.name)); p.blocks = [...p.blocks.slice(0, n), ...own]; rehome(p); return own; }
export { shade };
