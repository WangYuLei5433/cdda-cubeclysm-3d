// Armour and rain sheets for cows, horses and dogs, standing in the shape of the animal that would wear it.
import { BLACK, BRASS, STEEL, cl, fill, gl, me, pat, pix, pl, recipes, shade, tag } from './redo-kit.js';

/** Section of the shell at a station [z, top, half width, hem]: nine points from the left hem over the back to the right one. */
const section = ([z, y, w, b], t) => [[-1, 0], [-1.04, .4], [-.98, .74], [-.6, .95], [0, 1], [.6, .95], [.98, .74], [1.04, .4], [1, 0]].map(([x, f]) => [x * (w + t), b + (y - b) * f + (f > .7 ? t : f === 0 ? -t * .2 : 0), z]);
/** Panels between stations; m(i, j) picks the material (or null: open). Overlapping bands when `lap`. */
function shell(k, st, m, { t = 0, d = 1.4, gap = 0, lap = 0, name = 'cover' } = {}) {
  for (let j = 0; j + 1 < st.length; j++) {
    const A = [section(st[j], t + lap), section(st[j], t + lap - d)], B = [section(st[j + 1], t), section(st[j + 1], t - d)];
    for (let i = 0; i < 8; i++) {
      const q = m(i, j); if (!q) continue;
      const mix2 = (a, b, f) => a.map((v, n) => v + (b[n] - v) * f), P = [];
      for (const s of [0, 1]) for (const [f, g] of [[gap, gap], [1 - gap, gap], [gap, 1 - gap], [1 - gap, 1 - gap]]) P.push(mix2(mix2(A[s][i], A[s][i + 1], f), mix2(B[s][i], B[s][i + 1], f), g));
      k.hull(P, q, { name });
    }
  }
}
const BODY = {
  horse: { body: [[66, 74, 12, 34], [56, 90, 23, 12], [30, 94, 27, 8], [2, 90, 27, 8], [-24, 91, 26, 10], [-44, 95, 20, 22]], neck: [[-36, 98, 18, 50], [-52, 116, 13.6, 70], [-66, 133, 10.6, 98]], head: [[-68, 134, -.95], [[2, 12, 8.4, -5], [-18, 11, 8.6, -5], [-34, 9, 6.6, -3], [-46, 7.4, 6.4, -2]]], chest: [40, 78, -47, 17] },
  cow: { body: [[68, 84, 14, 36], [58, 98, 29, 12], [30, 100, 35, 8], [0, 97, 36, 8], [-26, 98, 33, 10], [-46, 100, 25, 24]], neck: [[-40, 101, 21, 46], [-54, 105, 17, 54], [-68, 108, 13.6, 70]], head: [[-68, 106, -.72], [[2, 12, 12, -6], [-14, 12, 11.6, -6], [-30, 10, 8.6, -4], [-42, 8.6, 9, -3]]], chest: [30, 82, -49, 21] },
  dog: { body: [[34, 42, 9, 24], [24, 47, 14, 17], [4, 48, 16, 13], [-14, 50, 16.4, 12], [-28, 53, 14, 18]], neck: [[-24, 55, 12, 26], [-32, 60, 9.6, 34], [-38, 65, 8.6, 42]], head: null, chest: [14, 42, -31, 11] },
};
const quilt = (c) => pat(c, (x, a, y, w, h) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if ((i + j) % 7 === 0 || (i - j + 700) % 7 === 0) fill(x, a + i, y + j, 1, 1, shade(c, .74)); });
const mail = pat(0x6e767c, (x, a, y, w, h) => { for (let j = 0; j < h; j += 2) for (let i = (j / 2) % 2; i < w; i += 2) fill(x, a + i, y + j, 1, 1, j % 4 ? 0xb4bcc2 : 0x3a4046); }, { metal: true });
const mesh = pat(0x3a3c34, (x, a, y, w, h) => { for (let j = 0; j < h; j += 3) fill(x, a, y + j, w, 1, 0x5c5e50); for (let i = 0; i < w; i += 3) fill(x, a + i, y, 1, h, 0x5c5e50); });
const mottled = (c, metal) => pat(c, (x, a, y, w, h) => { for (let i = 0; i < w * h / 16; i++) fill(x, a + (i * 31) % w, y + (i * 47 + (i >> 2)) % h, 2, 1, shade(c, i % 3 ? .82 : 1.22)); fill(x, a, y, w, 1, shade(c, 1.3)); }, metal ? { metal: true } : {});
const hide = (c) => pat(c, (x, a, y, w, h) => { for (let i = 1; i < w; i += 3) { fill(x, a + i, y + 1, 2, 1, shade(c, 1.35)); fill(x, a + i, y + h - 2, 2, 1, shade(c, 1.35)); } for (let i = 0; i < w * h / 30; i++) fill(x, a + (i * 37) % w, y + (i * 23) % h, 2, 1, shade(c, .84)); });
const BONE = pl(0xe4dac0);
const DRAGON = ['....gg.........rr.......', '...gggy.......rrrr..r...', '..yyggg......rrrrrr.rr..', '...gggg.gg..rr.rrr...rr.', '....gggggg.rrrrrrr..rrr.', '..gggggggggr.rrrrrrrrr..', '.gg.ggggg.....rrrrrrr...', 'gg..gg.gg.....rr..rr.r..', '....y...y.....r....r..rr'];

/** o: under (cloth or hide), plate(i, j, part) material on top or null, lap, head, more(k, b). */
const gear = (kind, o) => (k) => k.at([0, 0, 0], [0, -.95, 0], () => {
  const b = BODY[kind], under = () => o.under;
  shell(k, b.body, o.skirt ? (i) => (i === 0 || i === 7 ? o.skirt : o.under) : under);
  if (o.neck !== false) shell(k, b.neck, under);
  const [y0, y1, z, w] = b.chest, chest = (g, m, e = 0) => k.hull([[-w - 3 - e, y1 + e, z + 6 - g], [w + 3 + e, y1 + e, z + 6 - g], [-w - e, y0, z + 4 - g], [w + e, y0, z + 4 - g], [-w * .55, (y0 + y1) / 2, z - 3 - g], [w * .55, (y0 + y1) / 2, z - 3 - g], [-w * .5, y0 - 3, z - g], [w * .5, y0 - 3, z - g], [-w * .5, y1, z - 1 - g], [w * .5, y1, z - 1 - g], [-w, y0 + 2, z + 8], [w, y0 + 2, z + 8], [-w - 3, y1 - 1, z + 9], [w + 3, y1 - 1, z + 9]], m, { name: 'chest' });
  chest(0, o.under);
  if (o.plate) { const P = (part) => (i, j) => o.plate(i, j, part); shell(k, b.body, P('body'), { t: 2, d: 1.8, gap: o.gap ?? .06, lap: o.lap ?? 0, name: 'plate' }); if (o.neck !== false) shell(k, b.neck, P('neck'), { t: 1.8, d: 1.6, gap: o.gap ?? .06, lap: o.lap ?? 0, name: 'plate' }); const c = o.plate(3, 0, 'chest'); if (c) chest(1.6, c, -3); }
  if (b.head && o.head !== false) k.at([0, b.head[0][1], b.head[0][0]], [0, 0, 0], () => {}), k.at([0, b.head[0][1] - 8, b.head[0][0]], [b.head[0][2], 0, 0], () => {
    const S = b.head[1], m = o.face ?? o.under; shell(k, S, (i) => (i === 0 || i === 7 ? null : m), { d: 1.6, name: 'face plate' });
    for (const q of [-1, 1]) { k.at([q * (S[1][2] + .4), 5, -11], [0, q * Math.PI / 2, 0], () => { k.ball(0, 0, 0, 3.6, 3, 1.2, BLACK, { n: 8, k: 3, name: 'eye hole' }); k.ring(0, 0, .4, 3.8, .7, o.trim, { axis: 'z', n: 8, k: 4 }); }); if (kind === 'horse') k.hull([[q * 3, 11, 0], [q * 8, 9, 0], [q * 3, 11, 5], [q * 8, 9, 5], [q * 7, 17, 9], [q * 5.4, 16, 9.6]], m, { name: 'ear' }); else k.ring(q * 10, 9.6, 1, 4, 1.2, o.trim, { axis: 'x', n: 8, k: 4 }); }
    k.path([[-S[1][2] - .6, -4, -16], [0, -11, -14], [S[1][2] + .6, -4, -16]], 1, o.strap ?? pl(0x4a3020), { n: 5 });
  });
  if (kind === 'dog') for (const z of [18, -12]) { const s = o.strap ?? pl(0x2a2d32); k.path([[-15.4, 16, z], [-10, 6, z], [0, 3, z], [10, 6, z], [15.4, 16, z]], 1.5, s, { n: 5 }); k.box(-17.4, 17, z, 1.6, 6, 7, STEEL, { b: .4 }); }
  o.more?.(k, b, kind);
});
const belly = (k, b, m, js) => { for (const j of js) { const s = section(b.body[j], 2.6); s.slice(1).forEach((p, i) => k.rod(s[i], p, 1.3, m, { n: 5 })); k.box(s[1][0], s[1][1] - 3, s[1][2], 2, 7, 6, STEEL, { b: .4 }); } };
const side = (k, b, m, w, h, y) => { for (const q of [-1, 1]) k.box(q * (b.body[2][2] * 1.05 + 2.4), y, 12, 1.2, h, w, m, { b: 0, name: 'picture' }); };
const plates = (m, leather) => ({ under: leather, face: m, trim: BRASS, plate: (i, j, p) => (p === 'body' ? ((i + (j % 2)) % 2 === 0 || i === 3 || i === 4 ? m : null) : m), more: (k, b) => { belly(k, b, pl(0x3a2418), [1, 4]); for (const j of [1, 2, 3, 4]) { const s = section(b.body[j], 3); for (const i of [2, 6]) k.ball(...s[i], 1.4, 1.4, 1.4, BRASS, { n: 6, k: 3 }); } } });
const full = (m, leather) => ({ under: leather, face: m, trim: BRASS, lap: 2.6, gap: 0, plate: () => m, more: (k, b, kind) => { const c = section(b.body[0], 2); k.ring(0, c[4][1] - 6, b.body[0][0] - 1, 5, 1.2, BRASS, { axis: 'z', n: 10, k: 4 }); if (kind === 'horse') k.at([0, 126, -78], [-.95, 0, 0], () => k.rod([0, 6, -6], [0, 24, -10], 2, BRASS, { r1: .3, n: 6 })); } });
const chitin = (c) => { const m = mottled(c), e = mottled(shade(c, 1.24)); return { under: mesh, face: m, trim: pl(shade(c, 1.4)), lap: 3, gap: .05, plate: (i, j, p) => (p === 'body' ? (j === 2 ? null : i === 0 || i === 7 ? (j % 2 ? e : null) : (i + j) % 3 ? m : e) : m), more: (k, b, kind) => { const S = kind === 'dog' ? .5 : 1; for (const j of kind === 'dog' ? [1, 3] : [1, 4]) { const s = section(b.body[j], 3); for (const i of [3, 5]) k.rod(s[i], [s[i][0] * 1.3, s[i][1] + 11 * S, s[i][2] + 7 * S], 2.6 * S, e, { r1: .3, n: 6 }); } } }; };
const chain = { under: mail, face: mail, trim: BRASS, strap: pl(0x4a3020), more: (k, b, kind) => { for (const [j, m] of [[b.body.length - 2, pl(0x6a4228)], [1, pl(0x6a4228)]]) belly(k, b, m, [j]); for (const st of [b.body, b.neck]) for (let j = 0; j + 1 < st.length; j++) { const A = section(st[j], .6), B = section(st[j + 1], .6); if (st === b.body) for (const i of [0, 8]) k.rod(A[i], B[i], .9, BRASS, { n: 4 }); } if (kind === 'dog') side(k, b, pix(0x8a2028, ['..........', '....yy....', '..yyyyyy..', '....yy....', '....yy....', '..........'], { y: 0xe8c040 }), 14, 14, 24); } };
const caparison = (bones) => ({ under: hide(bones ? 0x5e3a22 : 0x7a4a2a), face: hide(bones ? 0x4a2c1a : 0x6a3e22), trim: bones ? BONE : BRASS, skirt: bones ? null : cl(0x2c4a7c), gap: .05, plate: (i, j, p) => (p === 'body' && (i < 2 || i > 5) ? null : hide(bones ? 0x4a2c1a : 0x8a5630)), more: (k, b) => {
  if (!bones) { side(k, b, pix(0x2c4a7c, DRAGON, { r: 0xd03828, g: 0xe0b040, y: 0xf4ecd0 }), 58, 34, 17); for (let j = 0; j + 1 < b.body.length; j++) { const A = section(b.body[j], .8), B = section(b.body[j + 1], .8); for (const i of [0, 8]) k.rod(A[i], B[i], 1.2, pl(0xe0b040), { n: 4 }); } return; }
  for (const j of [1, 2, 3, 4]) { const s = section(b.body[j], 4); for (const q of [[1, 2, 3], [7, 6, 5]]) { const P = q.map((i) => s[i]); k.path(P, 2, BONE, { n: 6 }); for (const e of [P[0], P[2]]) k.ball(...e, 3, 3, 3, BONE, { n: 6, k: 3 }); } }
  for (let j = 1; j < 5; j++) k.ball(0, b.body[j][1] + 4, b.body[j][0], 3.4, 4.6, 4.4, BONE, { n: 7, k: 3 });
  const [y0, y1, z] = b.chest; k.at([0, (y0 + y1) / 2, z - 5.6], [0, 0, 0], () => { k.ball(0, 3, 0, 8.6, 8, 5, BONE, { n: 9, k: 5 }); k.box(0, -9, -1, 9, 8, 6, BONE, { b: 1.4 }); for (const q of [-1, 1]) k.ball(q * 3.6, 2.6, -4.2, 2.4, 2.4, 1.4, BLACK, { n: 7, k: 3 }); for (let i = -1; i < 2; i++) k.box(i * 2.6, -9, -4.2, .7, 4, .6, BLACK, { b: 0 }); });
} });
const rain = (c) => { const m = pat(c, (x, a, y, w, h) => { for (let i = 0; i < w; i += 9) fill(x, a + i, y, 1, h, shade(c, 1.2)); fill(x, a, y, w, 1, shade(c, .7)); }); return { under: m, face: m, trim: pl(shade(c, .6)), strap: BLACK, more: (k, b, kind) => { const S = kind === 'dog' ? .45 : 1, e = pl(shade(c, .6)); for (let j = 0; j + 1 < b.body.length; j++) { const A = section(b.body[j], .5), B = section(b.body[j + 1], .5); for (const i of [0, 4, 8]) k.rod(A[i], B[i], 1.1 * S, e, { n: 4 }); } for (const [x, f, j] of [[-1, .9, 2], [-1, .5, 3], [-1, .78, 1], [1, .7, 2], [-.5, .97, 3]]) { const [z, y, w, h] = b.body[j]; k.ball(x * (w + 1.4), h + (y - h) * f * .7, z, 1 * S, 3 * S, 1.8 * S, [gl(0xd4f0ff)[0], { glass: true }], { n: 6, k: 3 }); } } }; };
const kevlar = (kind) => (kind === 'dog'
  ? { under: quilt(0x2a4a8a), trim: BLACK, neck: true, strap: BLACK, gap: .08, plate: (i, j, p) => (p === 'body' && (i === 1 || i === 6) && j > 0 && j < 3 ? pl(0x1c2c50) : null), more: (k, b) => { k.box(0, 48, -8, 6, 3, 26, BLACK, { b: 1 }); k.path([[0, 50, 2], [0, 57, -2], [0, 57, -14], [0, 51, -18]], 1.6, BLACK); side(k, b, tag(0xf0f0e8, 'K9', 0x1c2c50, { lines: 0, size: .8 }), 20, 8, 27); } }
  : { under: quilt(0xc8a850), face: quilt(0xa8803c), trim: pl(0x4a2c1a), gap: .02, plate: (i, j, p) => (p === 'body' && (i < 2 || i > 5) ? quilt(0xd4b868) : null), more: (k, b) => { belly(k, b, pl(0x4a2c1a), [1, 4]); for (let j = 0; j + 1 < b.body.length; j++) { const A = section(b.body[j], 2.4), B = section(b.body[j + 1], 2.4); for (const i of [0, 2, 6, 8]) k.rod(A[i], B[i], 2, pl(0x5a3420), { n: 5 }); } } });
const LEATHER = hide(0x5a3822), T = {};
/** Cow and horse gear is life size, the size it is worn at, not the 600 mm the catalog works out from its volume (the user's choice, 2026-12-29). */
const both = (id, o) => { T[`${id}_armor_cow`] = [2100, gear('cow', o)]; T[`${id}_armor_horse`] = [2100, gear('horse', o)]; };
both('acidchitin', chitin(0x5fa070)); both('chitin', chitin(0x6e6236)); both('bronze', plates(mottled(0xb8803a, true), LEATHER)); both('iron', plates(mottled(0x5c5652, true), hide(0x6a4a30))); both('steel', full(me(0xb4bcc2), LEATHER));
both('chainmail', chain); both('kevlar', kevlar('horse')); both('leather', caparison(false)); both('leatherbone', caparison(true)); both('rubber', rain(0x4a8a4a));
const dog = (id, o) => { T[id] = [300, gear('dog', o)]; };
dog('acidchitin_harness_dog', chitin(0x5fa070)); dog('chitin_harness_dog', chitin(0x6e6236)); dog('chainmail_harness_dog', chain); dog('kevlar_harness', kevlar('dog')); dog('rubber_harness_dog', rain(0x3c4248));
const strapped = (bones) => ({ under: hide(bones ? 0x5e3a22 : 0x8a5630), trim: BRASS, strap: pl(0x3a2418), gap: .07, plate: (i, j) => (i > 0 && i < 7 && j % 2 === 0 ? hide(bones ? 0x4a2c1a : 0x6a3e22) : null), more: (k, b) => {
  k.ring(0, b.body[2][1] + 4, 6, 3.4, .8, STEEL, { axis: 'z', n: 9, k: 4 }); for (const j of [1, 3]) for (const i of [2, 6]) k.ball(...section(b.body[j], 2.4)[i], 1.1, 1.1, 1.1, BRASS, { n: 6, k: 3 });
  if (bones) { for (const j of [1, 2, 3]) { const s = section(b.body[j], 2.6); for (const q of [[1, 2, 3], [7, 6, 5]]) k.path(q.map((i) => s[i]), 1.2, BONE, { n: 6 }); } k.at([0, 58, -44], [-.15, 0, 0], () => { k.ball(0, 6, 0, 8, 7, 8, BONE, { n: 9, k: 5 }); k.hull([[-5, 1, -4], [5, 1, -4], [-5, 8, -5], [5, 8, -5], [-3, 0, -18], [3, 0, -18], [-2.6, 5, -18], [2.6, 5, -18]], BONE); for (const q of [-1, 1]) { k.ball(q * 5.4, 7, -5.4, 2.4, 2.4, 1.8, BLACK, { n: 7, k: 3 }); k.rod([q * 2.4, 1, -16], [q * 2.4, -5, -16.6], .9, BONE, { r1: .2, n: 5 }); k.path([[q * 7, 3, 3], [q * 8.6, -2, 8]], .9, pl(0x3a2418), { n: 5 }); } k.ball(0, 3.4, -18, 1.8, 1.4, .8, BLACK, { n: 6, k: 3 }); }); }
} });
dog('leather_harness_dog', strapped(false)); dog('leatherbone_harness_dog', strapped(true));
export const BARDING = recipes(Object.fromEntries(Object.entries(T).map(([id, [mm, f]]) => [id, [mm, f, 128]])), 'redo-parts-barding.js');
