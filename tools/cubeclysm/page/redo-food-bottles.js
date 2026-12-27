// Drinks, syrups, sauces and medicines in cans, bottles, jars, tins and cups; units are cm.
import { ALU, BLACK, RUBBER, STEEL, WHITE, fd, fill, flat, gl, me, pl, pp, recipes, shade, sp, wrap, bowl } from './redo-food-kit.js';

const N = 12;
/** Drinks can: painted all round, bright rims, pull tab. */
const can = (c, L, { h = 12.2, R = 3.3, m = 7 } = {}) => (k) => {
  const p = me(c);
  k.lathe([[0, 0], [R * .78, 0], [R * .84, .3]], ALU, { n: N }); k.lathe([[R * .84, .3], [R, 1.1], [R, h - 1.7], [R * .82, h - .5]], p, { n: N, name: 'can' });
  k.lathe([[R * .82, h - .5], [R * .86, h - .25], [R * .86, h], [R * .78, h], [R * .76, h - .35], [0, h - .35]], ALU, { n: N, name: 'lid' });
  k.ring(0, h - .2, -.55, .75, .16, STEEL, { n: 8 }); k.box(0, h - .33, .5, .9, .2, 1.2, STEEL); k.plate([[-.7, 1.1], [.7, 1.1], [.5, 2], [-.5, 2]], h - .35, .05, me(0x8a9096));
  wrap(k, R, 1.3, h - 1.9, { bg: c, ...L }, { m, n: N });
};
/** Food tin: steel rims and ribs, paper label all round the front. */
const tin = (L, { h = 11, R = 3.7, m = 7, side = L.band ?? L.bg } = {}) => (k) => {
  k.lathe([[0, .2], [R * .93, .2], [R * .95, 0], [R * 1.03, 0], [R * 1.03, .4], [R, .5]], STEEL, { n: N });
  k.lathe([[R, .5], [R, h - .5]], pp(side), { n: N, name: 'can' });
  k.lathe([[R, h - .5], [R * 1.03, h - .4], [R * 1.03, h], [R * .95, h], [R * .93, h - .3], [R * .7, h - .3], [R * .68, h - .2], [0, h - .2]], STEEL, { n: N, name: 'lid' });
  k.ring(0, h - .05, -R * .5, R * .25, R * .05, ALU, { n: 8 }); k.box(0, h - .2, -R * .1, R * .2, .2, R * .4, ALU);
  wrap(k, R, .7, h - .7, L, { m, n: N });
};
/** Turned bottle from its section; o.y0, y1: the label; clear glass shows `liquid`. */
const bottle = (sec, c, L, { cap = 0x2a2d30, clear, y0, y1, m = 5, scale, extra, capH = 1.3, capR, foil, res } = {}) => (k) => {
  const S = scale ? { n: N, scale } : { n: N }, [rt, yt] = sec.at(-1);
  if (clear != null) { k.lathe([[0, 0], ...sec], gl(clear), { ...S, name: 'glass' }); const f = sec.filter(([, y]) => y < yt * .74).map(([r, y]) => [r * .9, y + .25]); k.lathe([[0, .25], ...f, [0, f.at(-1)[1]]], pl(c), { ...S, name: 'liquid' }); }
  else k.lathe([[0, 0], ...sec], pl(c), { ...S, name: 'bottle' });
  if (foil != null) k.lathe([[rt * 1.12, yt - 4.5], [rt * 1.12, yt], [0, yt]], pl(foil), S);
  else k.lathe([[capR ?? rt * 1.18, yt - capH * .55], [capR ?? rt * 1.18, yt + capH * .45], [(capR ?? rt * 1.18) * .85, yt + capH * .6], [0, yt + capH * .6]], Array.isArray(cap) ? cap : pl(cap), { ...S, name: 'cap' });
  const R = Math.max(...sec.map((q) => q[0]));
  if (L) wrap(k, R, y0, y1, L, { m, n: N, scale: scale ?? [1, 1], res });
  extra?.(k, R, yt);
};
const LONG = [[2.7, 0], [3.05, .5], [3.05, 13], [2.6, 15], [1.4, 18], [1.25, 22.4]];
const beer = (glass, L, cap = 0xc8a040, neck) => bottle(LONG, glass, L, { cap: me(cap), capH: 1, y0: 3.5, y1: 11.5, extra: (k) => neck != null && wrap(k, 1.62, 17.2, 19.6, { bg: neck, word: '' }, { m: 5, r1: 1.4 }) });
const BORD = [[3.4, 0], [3.7, .6], [3.7, 18.5], [3.2, 20.4], [1.6, 22.3], [1.4, 29.5]], BURG = [[3.9, 0], [4.2, .6], [4.2, 13], [3.4, 17.5], [1.8, 21.5], [1.45, 29]], FLUTE = [[3.2, 0], [3.5, .6], [3.5, 15], [2.7, 20], [1.6, 26], [1.4, 33]];
const wine = (sec, glass, L, foil, o = {}) => bottle(sec, glass, L, { foil, y0: 4.5, y1: 13, ...o });
/** Clear plastic bottle, ribbed below. */
const pet = (c, L, cap = 0xe8e8e8, o = {}) => bottle([[2.6, 0], [3.2, .8], [3.2, 2.6], [2.95, 3], [3.2, 3.4], [2.95, 4], [3.2, 4.5], [3.2, 13], [2.9, 14.6], [1.5, 17.6], [1.35, 19]], c, L, { cap, capR: 1.6, capH: 1.7, y0: 5.4, y1: 12.2, m: 7, ...o });
/** Glass jug-shouldered juice bottle with a wide mouth. */
const juiceB = (c, L, cap, o = {}) => bottle([[3.6, 0], [4, .7], [4, 11], [3.6, 13], [2.2, 15.4], [2.1, 17]], c, L, { clear: 0xd4e4e2, cap: me(cap), capR: 2.5, capH: 1.6, y0: 2.4, y1: 9.8, ...o });
/** Medicine bottle, oval, with a dosing cup for a cap. */
const med = (c, L, cap = 0xe8e8e0) => (k) => { bottle([[3, 0], [3.5, .5], [3.5, 9.4], [2.8, 11], [1.5, 12], [1.5, 12.6]], c, L, { cap, scale: [1.12, .72], y0: 1.2, y1: 8.8, m: 6 })(k); k.lathe([[1.9, 12.2], [2.25, 15], [2, 15], [1.8, 13.4], [0, 13.4]], pl(cap), { n: N, name: 'cap' }); };
const RIM = (k, R, h, c) => k.lathe([[R, h - 1.6], [R, h - .15], [R * .94, h], [0, h]], c, { n: 16, name: 'lid' });
/** Glass jar: contents visible above and below the label; o.bits draws pieces inside. */
const jar = (c, L, lid = 0xb4babf, { h = 11, R = 3.9, paint, top = .86, y0 = .22, y1 = .72, bits, lab = 5 } = {}) => (k) => {
  k.lathe([[0, 0], [R * .94, 0], [R, .5], [R, h * .78], [R * .84, h * .87], [R * .84, h - 1]], gl(0xd4e4e2), { n: N, name: 'glass' });
  k.lathe([[0, .3], [R * .9, .3], [R * .94, .8], [R * .94, h * .76], [R * .8, h * top], [0, h * top]], paint ?? fd(c, .3), { n: N, name: 'contents' }); bits?.(k, R, h);
  if (lid != null) RIM(k, R * .93, h, typeof lid === 'number' ? me(lid) : lid);
  if (L) wrap(k, R, h * y0, h * y1, L, { m: lab, n: N });
};
/** Milkshake cup: clear cup, shake inside, dome lid, a swirl of cream and a real standing straw. */
const shake = (c, { cream = 0xf8f4ea, straw = 0xd04a4a, tops, cherry, paper, dome = true, L, h = 12 } = {}) => (k) => {
  const cup = [[0, 0], [2.7, 0], [2.9, .4], [4, h]];
  if (paper != null) { k.lathe([...cup, [4.2, h], [4.2, h + .4], [3.8, h + .4]], pl(paper), { n: 14, name: 'cup' }); wrap(k, 3.22, h * .25, h * .75, L, { m: 5, r1: 3.75, n: 14 }); }
  else { k.lathe(cup, gl(0xe4ecea), { n: 14, name: 'cup' }); k.lathe([[0, .3], [2.6, .3], [3.75, h - .4], [0, h - .4]], fd(c, .25, 1.05, .94), { n: 14, name: 'shake' }); k.ring(0, h, 0, 4, .22, gl(0xe4ecea), { n: 14 }); }
  if (dome) for (const [r, y, rr] of [[2.5, h - .2, 1.3], [1.5, h + 1.3, 1.1], [.6, h + 2.5, .8]]) { k.ball(0, y + .5, 0, r + rr * .6, rr, r + rr * .6, fd(cream, .15, 1.03, .95), { n: 9 }); }
  else k.lathe([[4.3, h + .3], [4.3, h + .9], [3.6, h + 1.1], [0, h + 1.1]], WHITE, { n: 14, name: 'lid' });
  k.rod([1.2, h - 2, .6], [2.6, h + 6.5, 1.6], .42, pl(straw), { n: 8, name: 'straw' }); k.rod([2.02, h + 3, 1.19], [2.18, h + 4, 1.3], .45, WHITE, { n: 8 });
  tops?.(k, h); if (cherry) { k.ball(-.3, h + 4, -.3, .85, .8, .85, pl(0xb81e2c)); k.path([[-.3, h + 4.6, -.3], [-.9, h + 6, -.6]], .1, pl(0x5a7a30)); }
};
/** Cocktail glasses. */
const G = gl(0xdcebea);
const coupe = (c, tops) => (k) => { k.lathe([[0, 0], [3.4, 0], [3.3, .3], [.5, .7], [.35, 1.4], [.35, 7], [1, 7.6], [3.6, 8.8], [4.9, 12]], G, { n: 16, name: 'glass' }); k.lathe([[0, 7.7], [3.3, 8.9], [4.45, 11.2], [0, 11.2]], pl(c), { n: 16, name: 'drink' }); tops?.(k); };
const rocks = (c, tops, { R = 4, h = 9.5, foam } = {}) => (k) => { k.lathe([[0, 0], [R * .86, 0], [R, h]], G, { n: 14, name: 'glass' }); k.lathe([[0, .8], [R * .82, .8], [R * .93, h * .72], [0, h * .72]], pl(c), { n: 14, name: 'drink' }); if (foam != null) k.lathe([[R * .93, h * .72], [R * .95, h * .82], [0, h * .82]], fd(foam, .3), { n: 14, name: 'foam' }); k.ring(0, h, 0, R, .16, G, { n: 14 }); tops?.(k, R, h); };
const wedge = (k, x, y, z, c, a = 0) => k.at([x, y, z], [0, a, 0], () => { k.lie('z', 0, 0, 0, 1.7, .5, pl(c), { n: 12 }); k.lie('z', 0, 0, 0, 1.4, .56, fd(0xfaf0b8), { n: 12 }); k.lie('z', 0, 0, 0, 1.15, .62, fd(shade(c, 1.12)), { n: 8 }); });

const J = 0xf4eeda, K = 0x2a2a2a, W = 0xf8f8f4;
export const DRINKS = recipes({
  purple_drink: [122, can(0x6a2a8a, { word: 'GRAPE', ink: W, icon: 'grapes', ic: 0xb070d8 })],
  rootbeer: [122, can(0x4a2a1a, { word: 'ROOT\nBEER', ink: 0xf0d090, icon: 'jar', ic: 0xc08040 })],
  zerocola: [122, can(0x1e1e22, { word: 'COLA', ink: 0xe03038, icon: 'bubbles', ic: 0xd8d8d8 })],
  colamdew: [122, can(0x6aa82a, { word: 'MIST', ink: W, icon: 'hill', ic: 0x1e5a2a })],
  drink_hard_seltzer: [156, can(0xe8eaea, { word: 'HARD', ink: 0xc04870, icon: 'berry', ic: 0xc04870, band: 0xe890a8 }, { h: 15.6, R: 2.9 })],
  zeroorange: [122, can(0x22201e, { word: 'ORANGE', ink: 0xf08020, icon: 'citrus', ic: 0xf08020, band: 0xf08020 })],
  orangesoda: [122, can(0xe87818, { word: 'ORANGE', ink: W, icon: 'citrus', ic: 0xe87818, band: 0x2a7a3a })],
  foodplace_zero_drink: [122, can(0xd86a5a, { bg: 0xf4eee0, word: 'DRINK', ink: 0x3a5a7a, icon: 'drop', ic: 0xd86a5a, band: 0x3a5a7a })],
  lemonlime: [122, can(0x2a8a4a, { word: 'LEMON', ink: 0xf4e040, icon: 'citrus', ic: 0xf0d838, band: 0xc8e050 })],
  creamsoda: [122, can(0xe0c088, { word: 'CREAM', ink: 0x7a3a1a, icon: 'bubbles', ic: 0xfaf4e0, band: 0x7a3a1a })],
  zerotropical: [122, can(0x1e9a80, { word: 'TROPIC', ink: 0xf8e050, icon: 'sun', ic: 0xf8c030, band: 0xe85a80 })],
  zeromdew: [122, can(0x1a5aa8, { word: 'MIST', ink: 0x70e0f0, icon: 'hill', ic: 0x70e0f0, band: 0x101828 })],
  energy_drink: [168, can(0x1a1a20, { word: 'NRG', ink: 0xe848c0, icon: 'bolt', ic: 0xe848c0 }, { h: 16.8, R: 2.7 })],
  sparkling_peach: [122, can(0xeef0ee, { word: 'PEACH', ink: 0xe07848, icon: 'fruit', ic: 0xf0986a, band: 0xf0b090 })],
  sparkling_pomegranate: [122, can(0xeef0ee, { word: 'POME', ink: 0xa01e40, icon: 'fruit', ic: 0xb02848, band: 0xb02848 })],
  V8: [122, can(0x2a6a34, { word: 'V8', ink: W, icon: 'fruit', ic: 0xd83a28, band: 0xc83028 }, { h: 11 })],
  vodka: [290, bottle([[3.4, 0], [3.7, .5], [3.7, 19], [3, 21], [1.5, 22.6], [1.4, 28]], 0xdfeaec, { bg: 0xf4f6f8, word: 'VODKA', ink: 0x1e3a78, icon: 'crown', ic: 0xb02030, rim: 0x1e3a78 }, { clear: 0xd4e4ea, cap: 0xb02030, y0: 6, y1: 16, capH: 2.6 })],
  tomato_juice: [170, juiceB(0xb82a1c, { bg: J, word: 'TOMATO', ink: 0x9a2018, icon: 'fruit', ic: 0xd83a28 }, 0xe8e8e0)],
  india_pale_ale: [230, beer(0x5a3418, { bg: 0xe8a038, word: 'IPA', ink: 0x2a4a22, icon: 'hop', ic: 0x4a8a30, rim: 0x2a4a22 }, 0x3a6a2a, 0xe8a038)],
  wine_barley: [230, beer(0x4a2a14, { bg: 0x5a1a1e, word: 'BARLEY', ink: 0xf0d090, icon: 'wheat', ic: 0xe0b050, rim: 0xd0a040 }, 0x5a1a1e, 0x5a1a1e)],
  imperial_stout: [230, beer(0x2a1a12, { bg: 0x1a1a1e, word: 'IMPERIAL\nSTOUT', ink: 0xe0b850, icon: 'crown', ic: 0xe0b850, rim: 0xe0b850 }, 0x1a1a1e, 0x1a1a1e)],
  stout: [230, beer(0x2a1a12, { bg: J, word: 'STOUT', ink: K, icon: 'jar', ic: 0x2a1a12, rim: K }, 0x8a8a8a, J)],
  european_pilsner: [230, beer(0x2a6a38, { bg: 0xf0f0ea, word: 'PILS', ink: 0xb02028, icon: 'star', ic: 0xb02028, band: 0x2a6a38 }, 0xb02028, 0xf0f0ea)],
  belgian_ale: [230, bottle([[3.4, 0], [3.8, .6], [3.8, 9], [3, 13], [1.5, 16.5], [1.35, 20.5]], 0x5a3014, { bg: 0xe8dcc0, word: 'ABBEY', ink: 0x7a1e1e, icon: 'cross', ic: 0x7a1e1e, rim: 0x7a1e1e }, { cap: me(0xc8a040), y0: 1.8, y1: 8.6, capH: 1.1 })],
  hb_beer: [240, bottle(LONG, 0x5a3418, { bg: 0xf0ead8, word: 'HOME\nBREW', ink: 0x3a3a6a, icon: 'hop', ic: 0x5a8a3a }, { cap: WHITE, y0: 4, y1: 11, extra: (k) => { k.ring(0, 20.6, 0, 1.45, .14, STEEL, { n: 10 }); for (const x of [-1.5, 1.5]) k.path([[x, 20.6, 0], [x * 1.25, 21.8, -.6], [x * .7, 23.2, 0]], .13, STEEL); } })],
  mead: [260, bottle([[3.8, 0], [4.2, .6], [4.2, 9], [3.4, 12.5], [1.6, 16], [1.4, 23]], 0xd89a28, { bg: 0xf4e4b0, word: 'MEAD', ink: 0x6a3a10, icon: 'bee', ic: 0xe8b030, rim: 0x6a3a10 }, { clear: 0xe8d8a8, cap: fd(0xb08a5a), y0: 1.8, y1: 9, capH: 2 })],
  dandelion_wine: [300, wine(FLUTE, 0xd8c048, { bg: 0xf4f0d8, word: 'DANDELION', ink: 0x5a6a1a, icon: 'sun', ic: 0xf0c020, rim: 0x8a9a2a }, 0xe8c830, { clear: 0xd8e0b8, y0: 4, y1: 12.5 })],
  fruit_wine: [300, wine(BORD, 0x5a1a30, { bg: J, word: 'FRUIT', ink: 0x7a1e38, icon: 'berry', ic: 0xa02848, rim: 0x7a1e38 }, 0xa02848)],
  wine_chardonnay: [300, wine(BURG, 0x9a9a40, { bg: 0xfaf6e8, word: 'CHARDONNAY', ink: 0x4a4a1a, icon: 'grapes', ic: 0xb8b840, rim: 0xc8a840 }, 0xc8a840)],
  wine_riesling: [330, wine(FLUTE, 0x3a6a4a, { bg: 0xf0f0e8, word: 'RIESLING', ink: 0x1e4a3a, icon: 'hill', ic: 0x5a9a6a, rim: 0x3a6a8a }, 0x3a6a8a)],
  // A flat pint of fortified wine, still in its paper bag.
  bum_wine: [260, (k) => {
    bottle([[2.9, 0], [3, .4], [3, 15], [1.6, 18.5], [1.45, 24]], 0x7a1420, null, { cap: 0xd8d8d0, capH: 2 })(k); const p = pp(0xb8905c);
    k.lathe([[0, -.1], [3.9, -.1], [4.2, 5], [3.8, 9], [4.1, 13], [3.3, 15.5], [3.8, 17.4], [3.3, 17.2], [2.8, 15.4]], p, { n: 9, name: 'bag' }); for (const a of [.6, 2, 3.9, 5.2]) k.rod([Math.cos(a) * 3.9, 12.6, Math.sin(a) * 3.9], [Math.cos(a + .3) * 3.5, 15.6, Math.sin(a + .3) * 3.5], .3, p);
  }],
  moonshine: [170, jar(0xe6eeec, { bg: 0xe8dcc0, word: 'XXX', ink: K, y0: .3 }, 0xb4babf, { h: 15, R: 4.3, paint: gl(0xc8dce0), y0: .28, y1: .56 })],
  water_mineral: [205, pet(0xb4dcea, { bg: 0x2a6ab0, word: 'MINERAL', ink: W, icon: 'hill', ic: 0xd8ecf8, wide: false }, 0x2a6ab0, { clear: 0xd0e8f0 })],
  sparkling: [235, bottle([[3.3, 0], [3.6, .5], [3.6, 11], [3, 14], [1.5, 18], [1.35, 22.4]], 0x3a8a5a, { bg: W, word: 'SPARKLING', ink: 0x2a7a4a, icon: 'bubbles', ic: 0x6ac0d8, rim: 0x2a7a4a }, { clear: 0x8accA0, cap: me(0x4aa8c8), y0: 3, y1: 10.5 })],
  sports_drink: [215, bottle([[3.2, 0], [3.6, .6], [3.6, 4], [3, 6], [3.6, 8], [3.6, 13], [3, 15.4], [1.9, 16.8], [1.9, 18]], 0xe84a3a, { bg: 0x2a2a30, word: 'SPORT', ink: W, icon: 'bolt', ic: 0xf0c020, wide: true, y0: .25 }, { clear: 0xf0d0c8, cap: 0xf07020, capR: 2.2, capH: 1.8, y0: 8.4, y1: 12.8, m: 7, extra: (k) => k.cyl(0, 18.8, 0, .9, 1.7, WHITE, { r1: .75 }) })],
  pineapple_juice: [170, juiceB(0xf0c838, { bg: J, word: 'PINEAPPLE', ink: 0x8a5a10, icon: 'sun', ic: 0xe0a020, band: 0x3a8a3a }, 0x3a8a3a)],
  cranberry_juice: [215, pet(0xa81a30, { bg: W, word: 'CRANBERRY', ink: 0xa01a2e, icon: 'berry', ic: 0xc02038 }, 0xf0f0ea, { clear: 0xe0c0c4 })],
  crispycran: [215, pet(0xe88aa0, { bg: 0x2a8a4a, word: 'CRISPY\nCRAN', ink: W, icon: 'berry', ic: 0xe04060 }, 0x2a8a4a, { clear: 0xf0d4da })],
  juice_pasteurized: [170, juiceB(0xd85a38, { bg: J, word: 'JUICE', ink: 0x2a5a8a, icon: 'fruit', ic: 0xe07030, band: 0x2a5a8a }, 0x2a5a8a)],
  juice: [150, bottle([[3.3, 0], [3.6, .5], [3.2, 6], [3.6, 11], [2.6, 13.4], [2.3, 14]], 0xe0603a, { bg: J, word: 'FRESH', ink: 0xc04a28, icon: 'citrus', ic: 0xf09030 }, { clear: 0xdce8e4, cap: 0xe8a030, capR: 2.7, capH: 1.6, y0: 3.4, y1: 9, m: 5 })],
  lemonade: [190, bottle([[3.6, 0], [4, .6], [4, 9], [3.5, 11.6], [1.5, 14.8], [1.4, 18]], 0xf0e078, { bg: 0xfaf8e0, word: 'LEMONADE', ink: 0x7a7a10, icon: 'citrus', ic: 0xf0d020, rim: 0xe8c820 }, { clear: 0xe4ece0, cap: 0xf0d020, capH: 1.8, y0: 1.8, y1: 8.8 })],
  // Cider in a big-bellied jug with a finger loop.
  apple_cider: [230, bottle([[5.4, 0], [6, .8], [6, 10], [5, 14], [2, 18], [1.7, 21]], 0xb8681e, { bg: J, word: 'CIDER', ink: 0x7a2a1a, icon: 'fruit', ic: 0xc83028, rim: 0x7a2a1a }, { clear: 0xe0d4b8, cap: fd(0xc8b088), capH: 2, y0: 2, y1: 10, extra: (k) => k.ring(2.7, 18.2, 0, 1.3, .38, gl(0xd8c8a0), { axis: 'z', n: 10 }) })],
  cooking_oil: [260, bottle([[3.6, 0], [4, .7], [4, 9], [3.4, 11], [3.4, 14], [4, 16], [3.6, 18.6], [1.7, 21.4], [1.6, 23.4]], 0xe8c038, { bg: 0xf4eec8, word: 'OIL', ink: 0x2a6a2a, icon: 'sun', ic: 0xf0b020, band: 0x2a6a2a }, { clear: 0xf0e8b8, cap: 0xe8b820, capR: 2, capH: 2.2, y0: 1.6, y1: 8.6 })],
  soysauce: [165, bottle([[3.3, 0], [3.5, .5], [3.2, 4], [2.2, 9], [1.4, 11.5], [1.5, 13]], 0x1e120c, { bg: 0xe8d8a0, word: 'SOY', ink: 0xa02018, icon: 'bean', ic: 0x9a6a30 }, { cap: 0xc02820, capR: 1.9, capH: 2.8, y0: 1, y1: 4.2, m: 5, extra: (k) => { k.rod([0, 13.6, -1.6], [0, 14.2, -2.8], .45, pl(0xc02820)); k.rod([0, 13.6, 1.6], [0, 14.2, 2.8], .45, pl(0xc02820)); } })],
  syrup: [200, bottle([[3.9, 0], [4.3, .6], [4.3, 8], [3.4, 12], [1.7, 15], [1.5, 18]], 0x7a3410, { bg: 0xf0e4c0, word: 'MAPLE', ink: 0x8a2a18, icon: 'leaf', ic: 0xc84a20, rim: 0x8a2a18 }, { clear: 0xd8b088, cap: 0x8a2a18, capH: 2, y0: 1.6, y1: 8, extra: (k) => k.ring(2.8, 14.6, 0, 1.5, .35, gl(0xc89060), { axis: 'z', n: 10 }) })],
  // Honey in the plastic bear.
  honey_bottled: [180, (k) => {
    const h = [flat(0xe8a020), { glass: true }], s = pl(0xd88e18); k.lathe([[0, 0], [3.4, 0], [3.9, 1.4], [3.7, 6], [2.5, 8.6]], s, { n: 12, scale: [1, .85], name: 'body' }); k.ball(0, 10.2, 0, 2.7, 2.4, 2.5, s, { n: 10 });
    for (const x of [-1, 1]) { k.ball(x * 2, 12.2, 0, 1, 1, .6, s); k.ball(x * .95, 10.7, -2.25, .3, .35, .25, BLACK); k.path([[x * 3, 6.6, -.4], [x * 3.4, 5, -2.4], [x * 1.9, 4.2, -3.2]], .95, s, { n: 7 }); k.ball(x * 2, .9, -2.6, 1.3, .9, 1.3, s); }
    k.ball(0, 9.7, -2.4, 1.05, .8, .8, pl(0xf0b84a)); k.ball(0, 10.05, -3.15, .35, .28, .25, BLACK); k.cyl(0, 12.2, 0, 1.6, 1.5, pl(0xf4c820)); k.cyl(0, 13.7, 0, 1.2, 2.4, pl(0xf4c820), { r1: .3 }); k.decal('front', [-1.5, 1.4, 1.5, 4], -3.42, [(c, x, y, w, hh) => { fill(c, x, y, w, hh, 0xfaf0c8); fill(c, x + w * .15, y + hh * .3, w * .7, hh * .4, 0xb86a10); }, {}]);
  }],
  vinegar: [270, bottle([[3.1, 0], [3.4, .5], [3.4, 15], [2.8, 17.6], [1.4, 20.5], [1.35, 25]], 0xf0eed8, { bg: 0xf0f0e8, word: 'VINEGAR', ink: 0x2a5a3a, icon: 'drop', ic: 0x8ab8c8, band: 0x2a5a3a }, { clear: 0xdce8e4, cap: 0x2a5a3a, capH: 2.2, y0: 3.5, y1: 12.5 })],
  disinfectant: [215, (k) => { bottle([[3.2, 0], [3.6, .5], [3.6, 11], [3, 13], [1.5, 14.4], [1.5, 15.4]], 0x8ad0dc, { bg: W, word: 'ANTISEPTIC', ink: 0x1e6a9a, icon: 'cross', ic: 0xd03038, band: 0x1e6a9a }, { clear: 0xd8ecf0, cap: WHITE, capR: 1.8, y0: 1.8, y1: 10 })(k); k.box(0, 15.8, -.8, 2, 2, 4.2, WHITE); k.box(0, 16.4, -3.3, .8, .8, 1, pl(0x1e6a9a)); k.at([0, 16.2, -1.6], [-.35, 0, 0], () => k.box(0, -2.8, 0, .8, 3, .4, pl(0x1e6a9a))); }],
  pepto: [160, med(0xec7aa4, { bg: 0xf8f0d8, word: 'STOMACH\nRELIEF', ink: 0xb01e5a, icon: 'drop', ic: 0xec5a90, band: 0xf0c830 }, 0xf0c8d8)],
  dayquil: [160, med(0xf0782a, { bg: 0xf8f4e8, word: 'DAY', ink: 0xc84a10, icon: 'sun', ic: 0xf0a020, band: 0xf0782a }, 0xf0f0ea)],
  nyquil: [160, med(0x1e3a7a, { bg: 0x283058, word: 'NIGHT', ink: W, icon: 'moon', ic: 0xf0e8a0, band: 0x4a9a5a }, 0x8a90a8)],
  mushroom_ketchup: [250, bottle([[2.9, 0], [3.2, .5], [3.2, 13], [2.6, 15.6], [1.4, 18.6], [1.3, 23]], 0x3a2012, { bg: J, word: 'MUSHROOM\nKETCHUP', ink: 0x5a2a18, icon: 'mushroom', ic: 0x9a6a40, rim: 0x5a2a18 }, { cap: fd(0xc8a878), capH: 2, y0: 3, y1: 11.5 })],
  coffee_syrup: [230, bottle([[3, 0], [3.3, .5], [3.3, 14], [2.7, 16], [1.4, 18], [1.35, 21]], 0x24120a, { bg: 0xd8b888, word: 'COFFEE', ink: 0x3a1e0e, icon: 'bean', ic: 0x4a2812, rim: 0x3a1e0e }, { cap: 0xe8e4d8, capH: 1.6, y0: 3, y1: 12, extra: (k) => { k.cyl(0, 21.8, 0, .5, 1.6, WHITE); k.rod([0, 23.2, .3], [0, 23.2, -2.6], .4, WHITE); } })],
  hot_sauce: [180, bottle([[2.1, 0], [2.3, .4], [2.3, 9], [1.8, 10.6], [.95, 12], [.9, 15.6]], 0xc82a14, { bg: 0xf8e8b0, word: 'HOT', ink: 0xb01e10, icon: 'chili', ic: 0xd02818, rim: 0x2a6a2a }, { clear: 0xecc8b8, cap: 0x2a7a30, capR: 1.15, capH: 2.6, y0: 1.6, y1: 8.6 })],
  syrup_corn: [215, bottle([[3.4, 0], [3.8, .6], [3.8, 9], [3, 11.5], [3.4, 14], [1.7, 17.4], [1.6, 19]], 0xe8c050, { bg: 0xf4f0d8, word: 'CORN', ink: 0x2a5a2a, icon: 'corn', ic: 0xf0c020, band: 0xc83a28 }, { clear: 0xf0e8c8, cap: 0xc83a28, capH: 2, y0: 1.8, y1: 8.8 })],
  morphine: [40, (k) => { k.lathe([[0, 0], [1.2, 0], [1.3, .15], [1.3, 2.4], [.75, 3], [.75, 3.3]], gl(0xdce8ec), { n: 14, name: 'glass' }); k.lathe([[0, .15], [1.18, .15], [1.18, 1.9], [0, 1.9]], pl(0xe8eee8), { n: 14 }); k.lathe([[1.05, 3.2], [1.05, 4], [.6, 4], [.55, 3.9], [0, 3.9]], me(0xb8bec4), { n: 14, name: 'cap' }); k.cyl(0, 3.88, 0, .5, .12, pl(0xa84a5a)); wrap(k, 1.3, .3, 1.7, { bg: W, word: 'MORPHINE', ink: 0xa02030, band: 0xa02030, y0: .15 }, { m: 7, n: 14 }); }],
  chem_hydrogen_peroxide: [170, bottle([[3.2, 0], [3.5, .5], [3.5, 10.6], [2.7, 13], [1.5, 14], [1.5, 15.4]], 0x5a3014, { bg: W, word: 'PEROXIDE', ink: 0x1e4a8a, icon: 'bubbles', ic: 0x6ab8d8, band: 0xd03038 }, { cap: WHITE, capR: 1.9, capH: 2, y0: 1.6, y1: 9.6 })],
}, 'redo-food-bottles.js');

const berryBits = (cs) => (k, R, h) => { for (let i = 0; i < 14; i++) { const a = i * 2.4, y = h * (.08 + (i % 5) * .15); k.ball(Math.cos(a) * R * .72, y + .6, Math.sin(a) * R * .72, .8, .8, .8, fd(cs[i % cs.length]), { n: 7, k: 3 }); } };
export const JARS = recipes({
  jam_fruit: [90, jar(0xa01a34, { bg: J, word: 'JAM', ink: 0x8a1a30, icon: 'berry', ic: 0xc02a48 }, 0xc02a48, { h: 9, R: 3.6, bits: berryBits([0xb82040, 0x7a1028]), paint: gl(0xb82840) })],
  mayonnaise: [130, jar(0xf6f0d8, { bg: 0x2a5aa0, word: 'MAYO', ink: W, icon: 'drop', ic: 0xf8f4e0 }, pl(0x2a5aa0), { h: 13 })],
  peanutbutter: [130, jar(0xb87a3c, { bg: 0xd83028, word: 'PEANUT\nBUTTER', ink: 0xf8e8b0, icon: 'nut', ic: 0xe0b068 }, pl(0xd83028), { h: 12.5, R: 4.2 })],
  veggy_pickled: [160, (k) => jar(0xc8d088, { bg: J, word: 'PICKLED', ink: 0x3a6a2a, icon: 'carrot', ic: 0xe07828 }, 0x3a7a3a, { h: 15.5, R: 4.2, paint: gl(0xd0d890), y0: .3, y1: .58, bits: (q, R, h) => { for (let i = 0; i < 11; i++) { const a = i * .571; q.at([Math.cos(a) * R * .74, .5, Math.sin(a) * R * .74], [0, -a, (i % 3 - 1) * .08], () => q.box(0, 0, 0, .8, h * (.6 + (i % 3) * .06), 1.5, fd([0xe08030, 0x7aa040, 0xe8e0b0, 0xc83a2a][i % 4]))); } } })(k)],
  marshmallow_fluff: [125, jar(0xfcfaf4, { bg: 0xc82a3a, word: 'FLUFF', ink: W, icon: 'star', ic: 0xf8f4ea }, pl(0xc82a3a), { h: 11.5, R: 4.8, paint: fd(0xfcfaf6, .1, 1, .97), top: .8 })],
  horseradish: [90, jar(0xeae6d2, { bg: 0x2a6a3a, word: 'HORSERADISH', ink: W, icon: 'carrot', ic: 0xe8dcb8 }, 0xd8d8d0, { h: 9, R: 3.2 })],
  // A squeezable bottle standing on its own cap.
  honey_mustard: [180, (k) => { k.lathe([[0, 0], [1.9, 0], [1.9, 2], [1.4, 2.2]], pl(0xf0f0ea), { n: 12, name: 'cap' }); k.lathe([[1.4, 2.2], [3, 3.6], [3.4, 6], [3.1, 11], [3.4, 15.5], [2.8, 16.6], [0, 16.8]], pl(0xdca028), { n: 12, scale: [1, .75], name: 'bottle' }); wrap(k, 3.45, 6, 14.6, { bg: 0xf4e4a0, word: 'HONEY\nMUSTARD', ink: 0x7a4a10, icon: 'bee', ic: 0xf0b820 }, { m: 5, scale: [1, .75] }); }],
  sauce_red: [190, jar(0xb8301c, { bg: J, word: 'TOMATO\nSAUCE', ink: 0x2a5a2a, icon: 'fruit', ic: 0xd83a28, rim: 0x2a5a2a }, 0x2a5a2a, { h: 16, R: 4.2, y1: .7 })],
  sauce_pesto: [100, jar(0x5a7a26, { bg: 0xf4f0dc, word: 'PESTO', ink: 0x2a5a22, icon: 'leaf', ic: 0x4a9a3a }, 0xc8a840, { h: 10, R: 3.6, paint: sp(0x5a7a26, [0x3a5a18, 0x8a9a3a, 0xd8cc90], .4) })],
  mustard: [120, (k) => { jar(0xd8a818, { bg: 0xf8f0c8, word: 'MUSTARD', ink: 0x8a4a10, icon: 'crown', ic: 0xc8902a }, 0xe8c830, { h: 11, R: 3.7, paint: sp(0xd8a818, [0x7a4a18, 0xf0cc50], .15) })(k); }],
  sauerkraut: [160, jar(0xe0dca8, { bg: J, word: 'SAUERKRAUT', ink: 0x3a5a2a, icon: 'cabbage', ic: 0x8ab04a }, 0xb4babf, { h: 15, R: 4.4, y0: .3, y1: .62, paint: [(c, x, y, w, h) => { fill(c, x, y, w, h, 0xd8d49a); for (let j = 0; j < h; j += 2) for (let i = (j * 3) % 5; i < w; i += 6) fill(c, x + i, y + j, 4, 1, (i + j) % 4 ? 0xf0ecc8 : 0xb8b878); }, {}] })],
  molasses: [150, jar(0x1e0e08, { bg: 0xe8c878, word: 'MOLASSES', ink: 0x3a1a0a, icon: 'drop', ic: 0x2a1208, rim: 0x3a1a0a }, pl(0xe0b838), { h: 14, R: 3.8 })],
  // A single-serve peel-back tub.
  spread_peanutbutter: [60, (k) => { k.lathe([[0, 0], [2, 0], [2.5, 2], [2.9, 2], [2.9, 2.2]], pl(0xe8e4d8), { n: 14, scale: [1.2, .9] }); k.lathe([[0, 2.05], [2.4, 2.05]].reverse(), fd(0xb87a3c, .4), { n: 14, scale: [1.2, .9], name: 'spread' }); k.at([0, 2.2, 1.6], [-.55, 0, 0], () => { k.box(0, 0, 0, 5.4, .06, 3, me(0xd8dce0), { b: 0 }); }); k.lump(-.5, 1.9, -.6, 1.1, .5, .8, fd(0xc88a48)); wrap(k, 2.12, .3, 1.8, { bg: 0xd83028, word: 'PEANUT', ink: 0xf8e8b0, y0: .2 }, { m: 5, n: 14, r1: 2.4, scale: [1.2, .9] }); }],
  human_brain_embalmed: [190, (k) => {
    k.lathe([[0, 0], [7.6, 0], [8, .6], [8, 15], [7.2, 16.4], [7.2, 17.4]], gl(0xd4e4e2), { n: 16, name: 'glass' }); k.lathe([[7.4, 14.4], [0, 14.4]], gl(0xd8dca0), { n: 16, name: 'fluid' }); k.lathe([[7.9, 16.4], [7.9, 18.2], [7.4, 18.6], [0, 18.6]], me(0x5a6066), { n: 16, name: 'lid' });
    const b = fd(0xd87a78, .5), d = fd(0xa04a4a); k.ball(0, 6.6, 1.6, 2.4, 1.6, 2, d); k.path([[0, 5.4, 1], [0, 3, 1.6]], .8, d); for (const x of [-1, 1]) { k.ball(x * 2.2, 8.6, 0, 2.4, 2.9, 4.6, b, { n: 10 }); for (const z of [-3.2, -1.1, 1, 3]) k.path([[x * .6, 11.2 - Math.abs(z) * .25, z], [x * 2.4, 11.5 - Math.abs(z) * .3, z + .7], [x * 4.2, 10, z], [x * 4.75, 8, z + .5]], .5, b); }
    k.decal('front', [-3, 1.2, 3, 4], -8.02, [(c, x, y, w, h) => { fill(c, x, y, w, h, 0xeee6d0); for (const j of [.2, .45, .7]) fill(c, x + w * .1, y + h * j, w * .7, 1, 0x3a3a3a); }, {}]);
  }],
}, 'redo-food-bottles.js');

export const TINS = recipes({
  can_cheese: [180, (k) => { k.lathe([[0, 0], [2.3, 0], [2.4, .4]], STEEL, { n: 14 }); k.lathe([[2.4, .4], [2.4, 13], [1.6, 14]], pl(0xe8a020), { n: 14, name: 'can' }); k.lathe([[1.6, 14], [1.1, 14.6], [.7, 17], [.45, 18], [0, 18]], pl(0xc83028), { n: 10, name: 'nozzle' }); wrap(k, 2.4, 2, 11.6, { bg: 0xe8a020, word: 'CHEESE', ink: 0xc02818, icon: 'slice', ic: 0xf8d850, band: 0xc83028 }, { m: 7, n: 14 }); }],
  can_chicken: [88, tin({ bg: 0xf4eedc, word: 'CHICKEN', ink: 0x2a4a8a, icon: 'hen', ic: 0xd89048, wide: true, y0: .2, band: 0x2a4a8a }, { h: 4.6, R: 4.3 })],
  can_clams: [82, tin({ bg: 0x2a6a8a, word: 'CLAMS', ink: W, icon: 'clam', ic: 0xe8dcc8, wide: true, y0: .2, band: 0xe8dcc8 }, { h: 5, R: 4 })],
  veggy_canned: [110, tin({ bg: 0xf4eedc, word: 'VEGGIES', ink: 0x2a6a2a, icon: 'carrot', ic: 0xe07828, band: 0x3a8a3a })],
  pork_beans: [110, tin({ bg: 0xc87a28, word: 'PORK &\nBEANS', ink: 0x3a1a0a, icon: 'bean', ic: 0x6a2a14, band: 0x3a1a0a })],
  can_tuna: [86, tin({ bg: 0x2a5a9a, word: 'TUNA', ink: W, icon: 'fish', ic: 0x9ac0d8, wide: true, y0: .15 }, { h: 3.6, R: 4.2 })],
  meat_canned: [100, tin({ bg: 0xb02828, word: 'MEAT', ink: W, icon: 'steak', ic: 0x9a2a28 }, { h: 9, R: 4.6 })],
  can_chowder: [110, tin({ bg: 0x24406a, word: 'CHOWDER', ink: 0xf4eedc, icon: 'bowl', ic: 0xf4ecd0, band: 0xf4ecd0 })],
  con_milk: [80, tin({ bg: 0xf4f0e6, word: 'CONDENSED\nMILK', ink: 0x2a4a9a, icon: 'cow', ic: 0xe8e0d0, band: 0xc8a040 }, { h: 8, R: 3.6 })],
  milk_evap: [100, tin({ bg: 0xc83040, word: 'EVAP\nMILK', ink: W, icon: 'cow', ic: 0xf0e8d8, band: 0xf0e8d8 }, { h: 10, R: 3.5 })],
}, 'redo-food-bottles.js');

export const SHAKES = recipes({
  milkshake: [180, shake(0xf4ecd8)],
  milkshake_choc: [180, shake(0x7a4a30, { straw: 0xe8e0d0 })],
  frozen_lemonade: [150, shake(0xf4ea90, { dome: false, straw: 0x3a9a4a, tops: (k, h) => wedge(k, -3.6, h + .8, -1.6, 0xf0d830, .5) })],
  milkshake_deluxe: [185, shake(0xf0c0c4, { cherry: true, tops: (k, h) => { for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 1.4 + (i % 3) * .7; k.box(Math.cos(a) * r, h + 3.2 - r * .75, Math.sin(a) * r, .7, .3, .3, pl([0xe04a5a, 0x4a9ad0, 0xf0c030, 0x5ab050][i % 4])); } } })],
  milkshake_deluxe_choc: [185, shake(0x6a3c24, { cherry: true, straw: 0xe8e0d0, tops: (k, h) => { for (const [x, z] of [[-2, -1.6], [.6, -2.6], [2.4, -.6]]) k.at([x, h + 1.4, z], [.5, x, .4], () => k.box(0, 0, 0, 1.1, 1.8, .5, fd(0x3a1e10))); k.path([[-2.8, h + .9, -2], [-1, h + 2.4, -2], [1, h + 1.6, -2.9], [2.6, h + .7, -2.3]], .22, pl(0x3a1a0c)); } })],
  milkshake_fastfood: [185, shake(0xf4ecd8, { paper: 0xc83028, dome: false, L: { bg: 0xf8e8c0, word: 'SHAKE', ink: 0xc83028, icon: 'star', ic: 0xf0b020 } })],
  // A gym shaker bottle.
  protein_shake: [200, (k) => { k.lathe([[0, 0], [3.4, 0], [3.7, .5], [4.3, 14]], gl(0xc8d4d8), { n: 14, name: 'cup' }); k.lathe([[0, .4], [3.3, .4], [3.95, 11], [0, 11]], fd(0xd8b4a4), { n: 14, name: 'shake' }); k.lathe([[4.5, 13.6], [4.5, 16], [3.8, 17], [0, 17]], RUBBER, { n: 14, name: 'lid' }); k.cyl(-1.6, 16.8, -1, 1.1, 1.8, pl(0xd83028)); k.box(.4, 17, 0, 6, .6, 1.4, pl(0xd83028)); k.ring(2.6, 18, 0, 1.6, .35, RUBBER, { axis: 'z', n: 10 }); wrap(k, 3.85, 3, 9, { bg: 0xe8e8e4, word: 'PROTEIN', ink: 0xc02820, icon: 'bolt', ic: 0x2a2a2a }, { m: 5, n: 14, r1: 4.1 }); }],
  drink_beeknees: [160, coupe(0xf0c850, (k) => { k.path([[-2, 11.4, -2], [0, 11.6, -3], [2, 11.4, -2.4]], .28, pl(0xf4e060)); wedge(k, 4.6, 12, -.6, 0xf0d030, 1.2); })],
  drink_grog: [110, rocks(0x8a4a1c, (k, R, h) => { for (let i = 0; i < 3; i++) k.at([(i - 1) * 1.6, h * .66, (i % 2) * 1.6 - .6], [.2, i, .3], () => k.box(0, 0, 0, 1.5, 1.4, 1.5, gl(0xe4f0f0))); wedge(k, R, h, 0, 0x8ab830, 1.4); }, { R: 3.9, h: 10 })],
  drink_virgin_mary: [215, rocks(0xb82a1a, (k, R, h) => { k.at([-1.4, h * .5, .6], [.1, 0, .22], () => { k.box(0, 0, 0, 1.3, h * .78, 1, fd(0x9ac050)); for (const q of [-.8, 0, .8]) k.ball(q, h * .82, 0, .9, .7, .6, fd(0x5a9a38)); }); wedge(k, R * .95, h, 0, 0xf0d830, 1.4); for (let i = 0; i < 10; i++) k.box(Math.cos(i * 2.4) * (1 + i * .15), h * .72, Math.sin(i * 2.4) * (1 + i * .15), .25, .06, .25, BLACK, { b: 0 }); }, { R: 3.3, h: 15 })],
  drink_wsour: [105, rocks(0xe0a838, (k, R, h) => { wedge(k, -1.4, h * .92, .4, 0xf09a28, .3); k.ball(1.2, h * .88, -.6, .85, .8, .85, pl(0xa01828)); k.path([[1.2, h * .95, -.6], [1.7, h * 1.15, -.4]], .09, pl(0x5a4020)); }, { foam: 0xf8f0d8 })],
}, 'redo-food-bottles.js');
