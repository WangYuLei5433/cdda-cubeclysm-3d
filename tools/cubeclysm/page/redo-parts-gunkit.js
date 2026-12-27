// Shared pieces for loose gun parts: millimetres, muzzle to +X, up is +Y, seen from −Z.
import { BLACK, BRASS, DARK, IRON, RUBBER, STEEL, fill, gl, gw, me, pat, pl, shade } from './redo-kit.js';

export const POLY = pl(0x33383c), GUN = me(0x3c4248), TAN = pl(0xa08c66), OD = pl(0x5a6444), HWP = me(0x4c6268), H = Math.PI / 2, T = Math.PI * 2;
/** An outline in the side view [[x, y]…], w thick across z. */
export const sd = (k, pts, w, m, { z = 0, holes = [], name } = {}) => k.at([0, 0, z + w / 2], [-H, 0, 0], () => k.plate(pts, 0, w, m, { holes, name }));
export const rect = (x, y, w, h) => [[x, y], [x, y + h], [x + w, y + h], [x + w, y]];
/** A tube along X (hollow at the ends): rows [[x, r]…], bore radius b. */
export const tubeX = (k, rows, b, m, { y = 0, z = 0, n = 14, name } = {}) => k.at([0, y, z], [0, 0, -H], () => k.lathe([[b, rows[0][0]], ...rows.map(([x, r]) => [r, x]), [b, rows.at(-1)[0]], [b, rows[0][0]]], m, { n, name }));
/** A Picatinny rail along X, its base at y. */
export const rail = (k, x0, x1, y, m = GUN, { z = 0, w = 21, up = 1 } = {}) => { const s = up < 0 ? -4 : 0; k.box((x0 + x1) / 2, y + s, z, x1 - x0, 4, w * .72, m, { b: 0 }); for (let x = x0 + 5; x < x1 - 2; x += 10) k.box(x, y + (up < 0 ? -8 : 3.6), z, 5.2, 4.4, w, m, { b: .8 }); };
/** The clamp under a rail accessory. */
export const clamp = (k, x, y, L, m = GUN, w = 30) => { k.box(x, y, 0, L, 7, w, m, { b: 1.4 }); for (const s of [-1, 1]) k.box(x, y - 6, s * (w / 2 - 3), L, 8, 5, m, { b: 1 }); k.lie('z', x, y + 1, -w / 2 - 2, 5, 6, STEEL, { n: 8 }); };
export const slots = (k, xs, y, w, h, z, m = BLACK) => { for (const x of xs) for (const s of [-1, 1]) k.box(x, y, s * z, w, h, 1, m, { b: 0 }); };
export const ribs = (k, x0, x1, step, y, h, w, m) => { for (let x = x0; x <= x1; x += step) k.box(x, y, 0, step * .5, h, w, m, { b: .5 }); };
export const word = (k, s, x, y, z, w, h, ink = 0xe0e0d8, bg = null) => k.decal('front', [x - w / 2, y, x + w / 2, y + h], z, [(c, a, b, W, HH) => { if (bg != null) fill(c, a, b, W, HH, bg); c.font = `bold ${Math.floor(Math.min(HH * .95, W / s.length * 1.6))}px monospace`; c.fillStyle = `#${ink.toString(16).padStart(6, '0')}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, a + W / 2, b + HH / 2, W * .96); c.textAlign = 'left'; c.textBaseline = 'alphabetic'; }, bg == null ? { cutout: true } : {}], { res: 2 });
export { BLACK, BRASS, DARK, IRON, RUBBER, STEEL, fill, gl, gw, me, pat, pl, shade };
