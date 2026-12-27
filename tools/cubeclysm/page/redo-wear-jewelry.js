// Jewelry: the gem pieces reuse the cuts and settings of item-detail-jewelry.js, chains, lockets, studs and medals are drawn here.
import { ALU, BLACK, BRASS, COPPER, GOLD, NAMES, WHITE, cl, me, pl, recipes, speckle, wd } from './redo-kit.js';
import { jewel } from './item-detail-jewelry.js';
import { arc, smooth, strap } from './redo-wear-kit.js';

const SILVER = me(0xaebdc5), PLAT = me(0xdddbd8), metalOf = (id) => (id.includes('gold') ? GOLD : id.includes('platinum') ? PLAT : id.includes('copper') ? COPPER : SILVER);
const gem = (k, id) => jewel(k.p, { id, name: NAMES[id][0] });
const GEMS = Object.fromEntries(['alexandrite', 'amethyst', 'aquamarine', 'blue_topaz', 'citrine', 'diamond', 'emerald', 'garnet', 'onyx', 'opal', 'pearl', 'peridot', 'ruby', 'sapphire', 'tourmaline'].flatMap((g) => ['gold', 'platinum', 'silver'].map((m) => `${g}_${m}_earring`)).filter((id) => NAMES[id]).map((id) => [id, [26, gem]]));

/** Curb links lying along closed points [x, z]: every other one on its edge. */
const links = (k, pts, len, m) => { const n = pts.length; pts.forEach(([x, z], i) => { const [a, b] = pts[(i + 1) % n], [c, d] = pts[(i + n - 1) % n], t = Math.atan2(-(b - d), a - c); k.at([x, i % 2 ? len * .28 : len * .14, z], [i % 2 ? .5 : 0, t, 0], (q) => q.box(0, 0, 0, len * 1.15, len * .34, len * .7, m, { b: len * .1, name: 'link' })); }); };
/** A necklace dropped on the ground: a slack loop that comes to a point at the front (−z). */
const LOOP = [[0, -9], [3.4, -6.4], [6, -2.4], [7, 2.2], [5, 6.4], [1.4, 7.6], [-2.4, 7.4], [-6, 5.4], [-7, 1], [-5.6, -3.4], [-3, -7], [0, -9]];
const even = (pts, n) => { const c = smooth(pts, 10), d = [0]; for (let i = 1; i < c.length; i++) d.push(d[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1])); let j = 0; return Array.from({ length: n }, (_, i) => { const w = d.at(-1) * i / n; while (d[j + 1] < w) j++; const t = (w - d[j]) / (d[j + 1] - d[j]); return [0, 1].map((q) => c[j][q] + (c[j + 1][q] - c[j][q]) * t); }); };
const chain = (k, m, n = 46) => { links(k, even(LOOP, n), 47 / n, m); k.box(.6, 0, 7.8, 1.7, .55, .8, m, { name: 'clasp' }); };
const heart = (s, z) => arc(0, 0, 1, 1, 0, 1, 20).map(([x, y]) => { const t = Math.atan2(y, x); return [s * 1.02 * Math.sin(t) ** 3, z - s / 16 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]; });
const locket = (shape) => (k, id) => {
  const m = metalOf(id), p = shape === 'copper' ? [speckle('tarnish', 0xb8703e, [0x9c5c34, 0xc98652, 0x4f8a6c, 0x5f9a78], .3), { metal: true }] : m, z = -12.4;
  chain(k, m); k.ring(0, .5, -9.6, .7, .22, m, { n: 8 });
  const out = (s) => (shape === 'gold' ? heart(s * 3.3, z - .3) : shape === 'silver' ? arc(0, z, 2.4 * s, 3.1 * s, 0, 1, 16) : shape === 'copper' ? arc(0, z, 2.9 * s, 2.9 * s, 0, 1, 16) : [[-2.1, -2.2], [-1.5, -2.8], [1.5, -2.8], [2.1, -2.2], [2.1, 2.2], [1.5, 2.8], [-1.5, 2.8], [-2.1, 2.2]].map(([x, y]) => [x * s, z + y * s]));
  k.plate(out(1), 0, .5, p, { name: 'locket back' }); k.plate(out(.94), .5, .16, BLACK, { name: 'locket seam' }); k.plate(out(1), .64, .5, p, { name: 'locket lid' }); k.plate(out(.66), 1.12, .18, p, { name: 'raised front' });
  k.box(-2.75 * (shape === 'silver' || shape === 'platinum' ? .84 : 1), .3, z, .5, .7, 1.4, m, { name: 'hinge' });
};
const stud = (nose) => (k, id) => {
  const m = metalOf(id);
  k.ball(-4, 2.6, 0, 2.7, 2.6, 2.7, m, { k: 6, n: 12, name: 'stud ball' });
  if (nose) k.path([[-2, 2.4, 0], [3.4, 2.2, 0], [5.6, 1.6, 1.2], [6, .8, 3.8]], .75, m, { n: 8, name: 'bent post' }); else { k.lie('x', 1.2, 2.6, 0, .75, 7, m, { n: 8, name: 'post' }); k.lie('x', 5.1, 2.6, 0, 2.6, .8, m, { n: 14, name: 'flat back' }); }
};
const charms = (kind) => (k) => {
  const m = kind === 'bat' ? SILVER : GOLD, ring = even([[0, -7], [5, -5], [7, 0], [5, 5], [0, 7], [-5, 5], [-7, 0], [-5, -5], [0, -7]], 44), red = pl(0xb02a2e), dark = pl(0x35303a);
  links(k, ring, 1, m); k.box(0, 0, 7, 1.6, .5, .8, m, { name: 'clasp' });
  const bat = [[0, -.5], [.4, -1.1], [.7, -.5], [1.5, -.9], [3, -1.1], [2.6, .1], [1.9, -.1], [1.5, .8], [.8, .5], [0, 1.6], [-.8, .5], [-1.5, .8], [-1.9, -.1], [-2.6, .1], [-3, -1.1], [-1.5, -.9], [-.7, -.5], [-.4, -1.1]];
  const drop = [[0, -1.5], [.9, .1], [.9, .9], [.4, 1.5], [-.4, 1.5], [-.9, .9], [-.9, .1]];
  const petals = arc(0, 0, 1, 1, 0, 1, 20).map(([x, z], i) => { const r = [1, 1.9, 1.9, 1][i % 4]; return [x * r, z * r]; });
  const cols = [0xe06a9a, 0xe8c040, 0x7a6ad0, 0xe8e4dc, 0x4a9ad0, 0xe07a3a, 0xc04a5a];
  for (let i = 0; i < 7; i++) { const a = (i / 7 - .25) * 2 * Math.PI + .2, x = Math.cos(a) * 9, z = Math.sin(a) * 9; k.at([x, .1, z], [0, Math.PI / 2 * 3 - a + (kind === 'bat' ? Math.PI : 0), 0], (q) => { if (kind === 'bat') i % 2 ? q.plate(drop, 0, .5, red) : q.plate(bat, 0, .5, dark); else { q.plate(petals, 0, .4, pl(cols[i])); q.cyl(0, .3, 0, .7, .4, pl(i === 1 ? 0x8a5a30 : 0xf0d050), { n: 8 }); } }, kind === 'bat' ? 1 : 1.15); }
};
const medal = (metal, ribbon, stripe, place) => (k) => {
  for (const s of [-1, 1]) { strap(k, [[s * .3, -.5, .3], [s * 2.6, 9, .25], [s * 1.8, 14, .2], [-s * .6, 16.6, s > 0 ? .2 : .5]], 2.5, .25, cl(ribbon), { name: 'neck ribbon' }); strap(k, [[s * .3, -.5, .56], [s * 2.6, 9, .51], [s * 1.8, 14, .46]], .8, .06, cl(stripe), { name: 'ribbon stripe' }); }
  k.ring(0, .6, -1.4, .9, .25, metal, { n: 10 }); k.cyl(0, 0, -6, 4.6, .7, metal, { n: 20, name: 'medal' });
  k.lathe([[4.6, .7], [4.6, 1.05], [4, 1.05], [4, .7]], metal, { n: 20, z: -6, name: 'raised rim' });
  k.plate({ 1: [[-.9, -2.2], [0, -2.9], [.7, -2.9], [.7, 1.9], [1.6, 1.9], [1.6, 2.7], [-1.6, 2.7], [-1.6, 1.9], [-.6, 1.9], [-.6, -1.6]], 2: [[-1.7, -1.6], [-1.1, -2.6], [.9, -2.8], [1.8, -1.9], [1.7, -.7], [-.3, 1.7], [1.8, 1.7], [1.8, 2.6], [-1.8, 2.6], [-1.8, 1.7], [.6, -1.1], [.4, -1.8], [-.6, -1.7], [-.9, -1.1]], 3: [[-1.6, -2.7], [1.6, -2.7], [1.6, -1.9], [.4, -.5], [1.6, .1], [1.7, 1.6], [.8, 2.6], [-.9, 2.7], [-1.8, 1.8], [-1.1, 1.2], [-.4, 1.8], [.5, 1.6], [.6, .7], [-.9, .1], [-.9, -.5], [.3, -1.9], [-1.6, -1.9]] }[place].map(([x, z]) => [-x, -z - 6]), .7, .5, metal, { name: 'place number' });
};

export const JEWELRY = recipes({
  ...GEMS,
  ...Object.fromEntries(['blue_topaz_silver', 'citrine_silver', 'emerald_silver', 'onyx_platinum', 'onyx_silver', 'ruby_platinum', 'ruby_silver', 'tourmaline_platinum'].map((g) => [`${g}_pendant_necklace`, [63, gem]])),
  blue_topaz_silver_bracelet: [55, gem], ruby_silver_bracelet: [55, gem], onyx_silver_ring: [25, gem], onyx_silver_tiara: [119, gem], ruby_silver_tiara: [119, gem],
  bead_ear: [32, (k) => { for (const x of [-3, 3]) { k.ring(x, .3, -4, 1.5, .18, BRASS, { n: 10, from: -2.6, to: 1.9 }); k.rod([x, .5, -2.4], [x, .5, 5.4], .16, cl(0x8a7458), { name: 'string' }); [[-1.6, .8, 0x8a5a34], [.3, 1.15, 0xb5834c], [2.6, 1.3, 0x6b4228], [4.7, .8, 0xb5834c]].forEach(([z, r, c]) => k.ball(x, r, z, r, r, r, wd(c), { k: 5, n: 10, name: 'bead' })); } }],
  gold_lip_ring_stud: [14, stud(false)], silver_lip_ring_stud: [14, stud(false)], silver_nose_ring_stud: [13, stud(true)],
  ...Object.fromEntries(['copper', 'gold', 'silver', 'platinum'].flatMap((m) => [[`${m}_necklace`, [90, (k, id) => chain(k, metalOf(id), { copper: 54, silver: 48, gold: 40, platinum: 44 }[m])]], [`${m}_locket`, [100, locket(m)]]])),
  bead_necklace: [110, (k) => { even(LOOP, 34).forEach(([x, z], i) => { const r = i === 0 ? 1.1 : i % 3 ? .62 : .8; k.ball(x, r, z, r, r, r, wd([0x8a5a34, 0xb5834c, 0x6b4228][i % 3]), { k: 4, n: 8, name: 'bead' }); }); }],
  ring_signet: [24, (k) => { k.lathe([[8.6, 0], [9, .8], [9, 3], [8.6, 3.8], [7.6, 3.8], [7.6, 0]], SILVER, { n: 20, name: 'band' }); k.box(0, 0, -8.8, 8, 4.4, 3, SILVER, { b: 1, name: 'shoulder' }); k.lie('z', 0, 3.2, -11, 5.6, 1.8, GOLD, { n: 16, name: 'stamp' }); k.lie('z', 0, 3.2, -12, 4.5, .5, me(0xa88428), { n: 16, name: 'worn face' }); k.box(-1.2, 2.6, -12.3, 3.4, .8, .4, GOLD, { b: 0 }); k.box(1, 1.4, -12.3, .9, 2.4, .4, GOLD, { b: 0 }); for (const s of [-1, 1]) k.box(s * 5.6, .4, -6.6, 2.6, 3, 3, GOLD, { b: .8, name: 'gold inlay' }); }],
  bat_anklet: [85, charms('bat')], flower_anklet: [85, charms('flower')],
  bronze_medal: [150, medal(BRASS, 0x3a5a9a, 0xe8e4dc, 3)], silver_medal: [150, medal(ALU, 0xb03a40, 0xe8e4dc, 2)], gold_medal: [150, medal(GOLD, 0x2f5a9a, 0xb83a3a, 1)],
  small_relic: [70, (k) => { // a glass-fronted reliquary with a finger bone inside
    k.plate(arc(0, 0, 4, 5.4, 0, 1, 18), 0, 1, SILVER, { name: 'reliquary case' }); k.plate(arc(0, 0, 3.1, 4.4, 0, 1, 18), 1, .15, cl(0x8a2430), { name: 'velvet bed' });
    for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283; k.ball(Math.cos(a) * 3.6, 1.2, Math.sin(a) * 4.9, .5, .45, .5, GOLD, { k: 3, n: 6, name: 'beaded rim' }); }
    k.rod([0, 1.7, -2], [.2, 1.7, 1.8], .42, WHITE, { n: 7, name: 'bone' }); k.ball(-.35, 1.7, -2.4, .65, .5, .6, WHITE); k.ball(.4, 1.7, -2.4, .65, .5, .6, WHITE); k.ball(-.2, 1.7, 2.2, .65, .5, .6, WHITE); k.ball(.6, 1.7, 2.2, .6, .5, .6, WHITE);
    k.box(0, 0, 6, 2, 1, 1.4, SILVER); k.box(0, .2, 8, .8, .7, 3, SILVER, { name: 'cross' }); k.box(0, .2, 8, 2.6, .7, .8, SILVER, { name: 'cross' });
  }],
}, 'redo-wear-jewelry.js');
