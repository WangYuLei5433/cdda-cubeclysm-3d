// How a surface is dressed: each style lays its material over any curved surface of gap-armor-kit.js.
import { DARK, GRADES, LEATHER, V, bits, cardP, clothP, denimP, fill, flat, furP, knitP, layers, lerp, mailP, metalP, panel, plasticP, ripple, rubberP, shade, speckle, steelP, sub, woodP } from './gap-armor-kit.js';
import { bevel } from './lowpoly.js';
import { rng } from './paint.js';

const even = (n, k) => (n === 1 ? .5 : k / (n - 1));
export const CLOTHS = { canvas: 0xb7a27a, nylon: 0x5d6d52, wool: 0x8d8078, plain: 0xa9a294, kevlar: 0xb89f4c, denim: 0x4f6f94, nomex: 0x8f8a55, cotton: 0xbdb5a2 };
export const clothOf = (id) => (/canvas/.test(id) ? 'canvas' : /nylon/.test(id) ? 'nylon' : /wool/.test(id) ? 'wool' : /^k_|kevlar/.test(id) ? 'kevlar' : 'plain');
export const fabricP = (kind, hex = CLOTHS[kind] ?? CLOTHS.plain) => (kind === 'wool' ? knitP(hex) : kind === 'nylon' ? plasticP(hex) : kind === 'denim' ? denimP(hex) : clothP(hex));

/** Seam or hem bands along the ends (and the sides) of a surface. */
export function hems(p, s, paint, { ends = [0, 1], sides = false, w = .014, t = .004, nv = 8, nu = 4, lift = 0, name = 'bound edge' } = {}) {
  const b = bits(s), du = w / s.su, dv = w / s.sv;
  for (const e of ends) b.band(e ? 1 - du : 0, e ? 1 : du, 0, 1, { t, a: lift, nv });
  if (sides) for (const e of [0, 1]) b.band(du, 1 - du, e ? 1 - dv : 0, e ? 1 : dv, { t, a: lift, nv: 1, nu });
  b.put(p, name, paint);
}

const STYLE = {
  /** Smooth forged plate: rolled rim, medial ridge lines, rivets. */
  plate(p, s, o) {
    const { g, nu, nv, t = .006, rivets = true, rim = true, flutes = 0, engraved = false } = o;
    panel(p, o.name ?? 'forged plate', s, [nu, nv], t, metalP(g), { bare: o.bare, lining: clothP(shade(g.cloth, .8)) });
    if (rim) hems(p, s, steelP(shade(g.steel, 1.18)), { sides: true, w: .011, t: .005, nv, nu, name: 'rolled rim' });
    if (flutes) { const b = bits(s); for (let k = 0; k < flutes; k++) { const v = .5 + (flutes === 1 ? 0 : (k / (flutes - 1) - .5) * .5); b.band(.08, .92, v - .008 / s.sv, v + .008 / s.sv, { t: .007, nv: 1, nu }); } b.put(p, 'raised fluting', metalP({ ...g, steel: shade(g.steel, 1.14) })); }
    if (rivets) { const b = bits(s); for (const u of [.09, .91]) for (const v of [.12, .5, .88]) b.stud(u, v, .006, .009); b.put(p, 'rivets', steelP(g.rivet)); }
    if (engraved) { const b = bits(s); for (const k of [-1, 1]) b.strap([[.2, .5], [.35, .5 + k * .2], [.6, .5 + k * .2], [.78, .5]], .007, .003); b.put(p, 'engraving', steelP(g.rivet)); }
  },
  /** Overlapping transverse lames. */
  lame(p, s, o) {
    const { g, nv, n = Math.max(2, Math.round(s.su / .055)) } = o;
    panel(p, 'arming backing', s, [2, nv], .004, clothP(g.cloth), { bare: o.bare });
    const b = bits(s), r = bits(s);
    for (let k = 0; k < n; k++) { b.band(k / n, Math.min(1, (k + 1.12) / n), .01, .99, { t: .005, a: .002, b: .011, nv }); for (const v of [.1, .9]) r.stud((k + .55) / n, v, .005, .008, .011); }
    b.put(p, 'overlapping lames', metalP(g)); r.put(p, 'lame rivets', steelP(g.rivet));
  },
  /** Riveted mail with a dagged hem and a grade-coloured binding. */
  mail(p, s, o) {
    const { g, nu, nv, dag = true } = o, body = o.flat ? s : ripple(s, o.folds ?? 3, .007);
    panel(p, 'riveted mail', body, [Math.max(2, nu >> 1), o.flat ? nv : (o.folds ?? 3) * 2], .007, mailP(g.steel), { ppm: 150, bare: o.bare, lining: flat(shade(g.steel, .4)) });
    if (dag) { const b = bits(s), n = Math.max(3, Math.round(s.sv / .045)), d = .03 / s.su; for (let k = 0; k < n; k++) b.tile([[1 - d, k / n], [1 - d, (k + 1) / n], [1, (k + .5) / n]], .008, .002); b.put(p, 'dagged brass-ring hem', mailP(g.rivet), { ppm: 150 }); }
    if (o.bind !== false) hems(p, s, plasticP(g.strap), { ends: [0], w: .02, t: .009, nv, name: 'leather binding' });
  },
  /** Rows of overlapping scales. */
  scale(p, s, o) {
    const { color, w = .05, h = .045, nv, backing = LEATHER, seed = 'scales', wild = 0 } = o;
    panel(p, 'leather backing', s, [o.nu, nv], .005, plasticP(backing), { bare: o.bare });
    const rows = Math.max(1, Math.round(s.su / h)), cols = Math.max(2, Math.round(s.sv / w)), r = rng(seed), sets = [0, 1, 2].map(() => bits(s));
    for (let i = 0; i < rows; i++) for (let j = 0; j < cols + (i % 2); j++) {
      const c = (j + (i % 2 ? 0 : .5)) / cols, k = .47 + wild * (r() - .5) * .25, x = 1 / cols * k, u = i / rows, d = (1.32 + wild * (r() - .5) * .5) / rows;
      if (wild && r() < wild * .1) continue;
      sets[Math.floor(r() * 3)].tile([[u, c - x], [u, c + x], [u + d * .66, c + x], [u + d, c + x * (r() - .5) * wild], [u + d * .66, c - x]], .004, .002, .012);
    }
    sets.forEach((b, k) => b.put(p, `scales ${k}`, (o.scaleP ?? plasticP)(shade(color, [.86, 1, 1.14][k]))));
  },
  /** Strips of steel riveted along the limb over cloth. */
  splint(p, s, o) {
    const { g, nu, nv, strip = .026 } = o;
    panel(p, 'stitched cloth base', s, [nu, nv], .008, clothP(g.cloth), { bare: o.bare });
    const n = Math.max(3, Math.round(s.sv / (strip * 1.55))), b = bits(s), r = bits(s);
    for (let k = 0; k < n; k++) { const c = (k + .5) / n, x = .32 / n; b.band(.07, .93, c - x, c + x, { t: .005, a: .002, nv: 1, nu: Math.max(1, nu >> 1) }); for (const u of [.12, .5, .88]) r.stud(u, c, .0055, .007, .005); }
    b.put(p, 'steel splints', metalP(g)); r.put(p, 'splint rivets', steelP(g.rivet));
    hems(p, s, plasticP(g.strap), { sides: true, w: .013, t: .006, nv, nu, name: 'leather binding' });
  },
  /** Cloth faced plates: rows of rivet heads over the hidden plates. */
  brigandine(p, s, o) {
    const { g, nu, nv, rows = Math.max(3, Math.round(s.su / .062)) } = o, plated = sub(s, 0, 1, 0, 1, (u, v) => .006 * Math.abs(Math.sin(Math.PI * rows * u)));
    panel(p, 'cloth facing over plates', plated, [rows * 2, nv], .009, clothP(g.cloth));
    const r = bits(s), cols = Math.max(4, Math.round(s.sv / .05));
    for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) for (const d of [-.22, .22]) r.stud((i + .5) / rows, (j + .5 + d) / cols, .0055, .007, .005);
    r.put(p, 'rivet rows', steelP(g.rivet));
    if (o.show) { const b = bits(s); for (let i = 0; i < rows; i += 2) b.band((i + .82) / rows, (i + 1.1) / rows, .06, .94, { t: .004, a: .002, nv }); b.put(p, 'plate edges', metalP(g)); }
    hems(p, s, plasticP(g.strap), { sides: true, w: .015, t: .01, nv, nu, name: 'leather binding' });
  },
  /** Quilted cloth: raised channels, optionally a laced or bound edge. */
  quilt(p, s, o) {
    const { cloth = 'plain', hex = CLOTHS[cloth], w = .042, puff = .01, dir = 'u', nu } = o, n = Math.max(2, Math.round((dir === 'u' ? s.sv : s.su) / w));
    panel(p, 'quilted channels', ripple(s, n, puff, dir), dir === 'u' ? [nu, n * 2] : [n * 2, o.nv], .01, fabricP(cloth, hex));
    if (o.cross) { const b = bits(s); for (let k = 1; k < o.cross; k++) b.band(k / o.cross - .006, k / o.cross + .006, 0, 1, { t: .002, a: puff * .75, nv: o.nv }); b.put(p, 'cross stitching', clothP(shade(hex, .72))); }
    if (o.bind !== false) hems(p, s, clothP(o.trim ?? shade(hex, .68)), { w: .018, t: .004, lift: puff, nv: o.nv, name: 'bound cloth edge' });
  },
  /** Stitched panels: leather or cloth with patches sewn on. */
  sewn(p, s, o) {
    const { hex = LEATHER, base = 'leather', patches = [], patchHex = LEATHER, nu, nv, stitch = true } = o;
    const paint = base === 'leather' ? plasticP(hex) : fabricP(base, hex);
    panel(p, 'sewn body', s, [nu, nv], .008, paint, { solid: o.solid, bare: o.bare });
    if (patches.length) { const b = bits(s); for (const [u0, u1, v0, v1] of patches) b.band(u0, u1, v0, v1, { t: .008, nv: Math.max(1, Math.round((v1 - v0) * nv)), nu: 2 }); b.put(p, 'sewn patches', (o.patchP ?? plasticP)(patchHex)); }
    if (stitch) { const b = bits(s); for (const v of o.seams ?? [.28, .72]) b.band(.03, .97, v - .003 / s.sv, v + .003 / s.sv, { t: .0025, nv: 1, nu }); b.put(p, 'seam stitching', clothP(o.stitchHex ?? shade(hex, 1.45))); }
    hems(p, s, paint === null ? paint : plasticP(shade(hex, .72)), { w: .014, t: .005, nv });
  },
  /** Blocks of tread cut from a tyre. */
  tire(p, s, o) {
    const { nu, nv, tie = 0xb59a68 } = o;
    panel(p, 'tyre carcass', s, [nu, nv], .013, rubberP, { bare: o.bare });
    const b = bits(s), rows = Math.max(2, Math.round(s.su / .036)), cols = Math.max(2, Math.round(s.sv / .05));
    for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) { const q = (j % 2 ? 1 : -1) * .16 / rows, u0 = (i + .2) / rows, u1 = (i + .82) / rows, v0 = (j + .1) / cols, v1 = (j + .9) / cols; b.tile([[u0 + q, v0], [u0 - q, v1], [u1 - q, v1], [u1 + q, v0]].map(([u, v]) => [Math.min(.99, Math.max(.01, u)), v]), .011); }
    b.put(p, 'tread blocks', plasticP(0x4a4c4e));
    if (o.ties !== false) { const c = bits(s); for (const u of o.at ?? [.2, .8]) c.band(u - .012 / s.su, u + .012 / s.su, 0, 1, { t: .004, a: .012, nv }); c.put(p, o.tape ? 'duct tape' : 'string ties', o.tape ? steelP(0xa7abab) : clothP(tie)); }
  },
  /** Uneven pieces of scrap bolted together. */
  scrap(p, s, o) {
    const { g = GRADES.scrap, nu, nv, seed = 'scrap', size = .09 } = o, r = rng(seed);
    panel(p, 'rag and wire backing', s, [nu, nv], .005, clothP(g.cloth), { bare: o.bare });
    const rows = Math.max(1, Math.round(s.su / size)), cols = Math.max(2, Math.round(s.sv / (size * .85))), sets = [0, 1, 2].map(() => bits(s)), n = bits(s);
    for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) {
      const j4 = () => (r() - .5) * .34, U = (a) => (i + a) / rows, W = (a) => (j + a) / cols, l = .002 + r() * .008;
      sets[Math.floor(r() * 3)].tile([[U(.02 + j4() * .4), W(-.04 + j4() * .4)], [U(.05 + j4() * .5), W(1.02 + j4() * .3)], [U(1.06 + j4() * .5), W(.94 + j4())], [U(1.03 + j4() * .5), W(.06 + j4())]], .005, l, l + .004);
      n.stud(U(.25), W(.25), .006, .007, l + .005).stud(U(.8), W(.75), .006, .007, l + .005);
    }
    const tint = [g.steel, shade(g.rust ?? g.steel, 1.05), shade(g.steel, .74)];
    sets.forEach((b, k) => b.put(p, `scrap plates ${k}`, metalP({ ...g, steel: tint[k] })));
    n.put(p, 'bolts', steelP(g.rivet));
  },
  /** Hammered sheet: flat facets with folded edges, dents and pop rivets. */
  sheet(p, s, o) {
    const { g, nu, nv } = o, r = rng(o.seed ?? 'sheet');
    const dent = Array.from({ length: 40 }, () => (r() - .5) * .007);
    panel(p, 'hammered sheet metal', sub(s, 0, 1, 0, 1, (u, v) => dent[(Math.round(u * nu) * 7 + Math.round(v * nv) * 3) % 40]), [nu, nv], .005, metalP(g), { bare: o.bare, lining: metalP({ ...g, steel: shade(g.steel, .7) }) });
    const b = bits(s), c = bits(s), m = Math.max(2, Math.round(s.su / .1));
    if (o.seam !== false) b.band(.02, .98, .5 - .012 / s.sv, .5 + .012 / s.sv, { t: .006, nv: 1, nu });
    for (let k = 0; k < m; k++) for (const v of [.07, .93]) c.stud((k + .5) / m, v, .007, .008, .002);
    b.put(p, 'folded seam', metalP({ ...g, steel: shade(g.steel, .84) })); c.put(p, 'pop rivets', steelP(g.rivet));
    if (o.g.hard) hems(p, s, steelP(g.rivet), { w: .012, t: .006, nv, name: 'tempered edge' });
  },
  /** Squares of carpet rolled round and tied. */
  carpet(p, s, o) {
    const { nu, nv } = o;
    panel(p, 'rolled carpet', s, [nu, nv], .018, layers(speckle('pile', 0x9a4240, [0x823533, 0xb05450, 0x8d3b3a], .5), (ctx, x, y, w, h) => { fill(ctx, x + w * .1, y + h * .3, w * .8, 1, 0xc9a45c); fill(ctx, x + w * .1, y + h * .7, w * .8, 1, 0xc9a45c); }));
    hems(p, s, clothP(0xcdb98e), { w: .012, t: .003, nv, name: 'fringed edge' });
    const b = bits(s); for (const u of [.25, .75]) b.band(u - .01 / s.su, u + .01 / s.su, 0, 1, { t: .006, nv }); b.put(p, 'string ties', clothP(0xb59a68));
  },
  paper(p, s, o) {
    const { nu, nv } = o, r = rng('paper');
    panel(p, 'stacked paper', s, [nu, nv], .012, layers(flat(0xeceadd), (ctx, x, y, w, h) => { for (let j = 2; j < h - 1; j += 3) fill(ctx, x + 1, y + j, w * .8, 1, 0x9a9d9c); }));
    const b = bits(s); for (let k = 0; k < 4; k++) { const u = .12 + k * .22, v = .2 + r() * .45; b.tile([[u, v - .1], [u + .02, v + .22], [u + .2, v + .18], [u + .18, v - .13]], .003, .002); } b.put(p, 'loose printed sheets', layers(flat(0xf7f5ec), (ctx, x, y, w, h) => { for (let j = 1; j < h - 1; j += 2) fill(ctx, x + 1, y + j, w * .7, 1, 0x7c93b8); }));
    const c = bits(s); for (const u of [.1, .5, .9]) c.band(u - .02 / s.su, u + .02 / s.su, 0, 1, { t: .005, a: .003, nv }); c.put(p, 'duct tape', steelP(0xa7abab));
  },
  card(p, s, o) {
    panel(p, 'corrugated cardboard', s, [o.nu, o.nv], .012, cardP(), { bare: o.bare, lining: cardP(0x9a7748) });
    hems(p, s, cardP(0x8d6b40), { sides: true, w: .01, t: .003, nv: o.nv, nu: o.nu, name: 'cut corrugated edge' });
    const b = bits(s); for (const u of o.tape ?? [.2, .8]) b.band(u - .018 / s.su, u + .018 / s.su, 0, 1, { t: .003, nv: o.nv }); b.put(p, 'packing tape', plasticP(0xc9a86a));
  },
  fur(p, s, o) {
    const { hex = 0x8a6a4c, nu, nv, tuft = .05 } = o, r = rng(o.seed ?? 'fur');
    panel(p, 'fur body', s, [nu, nv], .012, furP(hex));
    const sets = [bits(s), bits(s)], rows = Math.max(2, Math.round(s.su / tuft)), cols = Math.max(2, Math.round(s.sv / tuft));
    for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) { const u = (i + r() * .6) / rows, v = (j + .2 + r() * .6) / cols, x = .36 / cols; sets[(i + j) % 2].tile([[u, v - x], [u, v + x], [u + 1.25 / rows, v + (r() - .5) * x]], .004, .002, .016); }
    sets.forEach((b, k) => b.put(p, `fur tufts ${k}`, furP(shade(hex, k ? 1.16 : .86))));
  },
  /** Hub 01 printed polymer sheets with clips. */
  polymer(p, s, o) {
    const { hex, accent, nu, nv, n = Math.max(2, Math.round(s.su / .09)) } = o;
    panel(p, 'flexible inner sleeve', s, [nu, nv], .006, fabricP(o.cloth ?? 'plain', o.sleeve ?? 0x3a3e42));
    const b = bits(s), c = bits(s);
    for (let k = 0; k < n; k++) { b.band((k + .03) / n, Math.min(1, (k + (o.overlap ? 1.2 : .92)) / n), .04, .96, { t: .008, a: .003, b: o.overlap ? .014 : .004, nv }); c.band((k + .35) / n, (k + .6) / n, .44, .56, { t: .008, a: .011, nv: 1 }); }
    b.put(p, 'printed polymer sheets', layers(flat(hex), (ctx, x, y, w, h) => { for (let j = 0; j < h; j += 2) fill(ctx, x, y + j, w, 1, shade(hex, .93)); })); c.put(p, 'drawstring clips', plasticP(accent));
  },
  /** Thick composite exoskeleton armour with bevelled blocks. */
  exo(p, s, o) {
    const { hex, accent, nu, nv, thick } = o;
    if (o.mail) panel(p, 'chainmail in the gaps', s, [nu, nv], .006, mailP(0x9aa3a6), { ppm: 150 }); else panel(p, 'under frame', s, [nu, nv], .006, plasticP(DARK));
    const b = bits(s), c = bits(s), n = o.n ?? Math.max(1, Math.round(s.su / .17));
    for (let k = 0; k < n; k++) { const m = o.mail ? .16 : .07; b.band((k + (o.mail ? .1 : .05)) / n, (k + (o.mail ? .84 : .93)) / n, m, 1 - m, { t: thick, a: .004, nv }); c.band((k + .3) / n, (k + .68) / n, .36, .64, { t: thick * .5 + .004, a: thick + .003, nv: 2 }); for (const v of [m + .08, .92 - m]) c.stud((k + .5) / n, v, .009, .007, thick + .003); }
    b.put(p, 'composite armour block', metalP({ steel: hex })); c.put(p, 'bolted applique plate', metalP({ steel: accent }));
  },
};
/** Lay `style` over the surface. style: { kind, … }; o: grid steps [nu, nv]. */
export function dress(p, s, style, o = {}) { STYLE[style.kind](p, s, { nu: 4, nv: 8, ...style, ...o }); }

/** A strap end with a buckle lying on the ground beside a piece. */
export function tail(p, x0, x1, z, hex = LEATHER, { w = .02, y = .004, buckle = 0xb7b2a2 } = {}) {
  const [a, b] = [Math.min(x0, x1), Math.max(x0, x1)], s = Math.sign(x1 - x0);
  bevel(p, 'strap end', [a, y - .003, z - w / 2, b, y + .004, z + w / 2], .002, plasticP(hex));
  if (buckle) bevel(p, 'buckle', [x1 - .012 - s * .012, y - .003, z - w * .8, x1 + .012 - s * .012, y + .009, z + w * .8], .003, steelP(buckle));
}
