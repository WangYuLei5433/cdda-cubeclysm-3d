// Knives, sabres and folding tools.
import { ALU, BLACK, BRASS, COPPER, DARK, GOLD, STEEL, bk, cl, me, pl, recipes, st, wd } from './redo-kit.js';
import { ASH, DARKWOOD, EDGE, PI, RED, arc, band, blade, circle, flat, lash, scales, stick } from './redo-tools-kit.js';

const line = (...p) => p;
const talwar = (m, { disc = true, gold = false, grip = STEEL } = {}) => (k) => {
  const c = Array.from({ length: 13 }, (_, i) => { const t = i / 12; return [t * 470, 70 * t * t - 6 * Math.sin(t * PI)]; });
  blade(k, c, [15, 15, 14, 13, 9, 0], [15, 15, 15, 14, 12, 1], 5, m);
  const g = gold ? GOLD : grip;
  k.box(-4, -9, 0, 14, 18, 84, g, { name: 'guard', b: 5 }); for (const z of [-46, 46]) k.ball(-4, 0, z, 9, 9, 9, g, { name: 'guard' });
  stick(k, [[-88, 8], [-50, 14], [-10, 9]], g, 'grip');
  if (disc) { k.lie('x', -90, 0, 0, 34, 6, g, { n: 14, name: 'pommel' }); k.lie('x', -97, 0, 0, 12, 10, g, { n: 8, r1: 14, name: 'pommel' }); } else k.box(-94, -8, 0, 14, 16, 26, g, { name: 'pommel' });
  k.path([[-4, 0, 44], [-40, 0, 52], [-88, 0, 26]], 3.5, g, { name: 'guard bow' });
};
const kirpan = (g, m, fancy) => (k) => {
  blade(k, line([0, 0], [35, -1], [70, 2], [100, 9], [125, 22]), [9, 9, 8, 5, 0], [9, 10, 11, 9, 1], 4, m);
  k.hull([[0, 5, -16], [0, -5, -16], [0, 5, 16], [0, -5, 16], [-8, 5, -12], [-8, -5, -12], [-8, 5, 12], [-8, -5, 12]], fancy ? BRASS : STEEL, { name: 'guard' });
  stick(k, [[-62, 9], [-40, 7.5], [-8, 8]], g, 'grip'); if (fancy) lash(k, -52, 9.5, 2, BRASS, 4);
  k.hull(arc(-66, 0, 16, PI / 2, PI * 1.5, 5).flatMap(([x, z]) => [[x, 6, z], [x, -6, z]]), fancy ? BRASS : STEEL, { name: 'pommel' });
};
/** A folding knife, half open: scales [length, width, thickness], what opens out of it. */
const fold = (L, W, T, m, tools, extra) => (k) => {
  const body = band([[-L / 2, 0], [L / 2, 0]], W / 2, W / 2), out = [...arc(-L / 2 + W / 2, 0, W / 2, PI / 2, PI * 1.5, 5), ...arc(L / 2 - W / 2, 0, W / 2, -PI / 2, PI / 2, 5)];
  for (const s of [-1, 1]) flat(k, out, T * .28, m, 'grip', { y: s * T * .36 });
  flat(k, out.map(([x, z]) => [x * .985, z * .9]), T * .46, STEEL, 'grip liner');
  for (const x of [-L / 2 + W / 2, L / 2 - W / 2]) k.cyl(x, -T * .56, 0, W * .14, T * 1.12, ALU, { n: 8, name: 'rivet' });
  for (const [end, ang, fn] of tools) k.at([end * (L / 2 - W / 2), 0, 0], [0, ang, 0], () => fn(k, end));
  extra?.(k, body);
};
const dropBlade = (L, W, t = 3) => (k) => blade(k, [[0, 0], [L * .55, 0], [L * .8, 0], [L, W * .15]], [W * .5, W * .5, W * .42, 0], [W * .4, W * .5, W * .45, 0], t, STEEL);
const smallTool = (L, W, tip) => (k) => { flat(k, [[0, -W / 2], [L * .8, -W / 2], [L, -W * tip], [L, W * tip], [L * .8, W / 2], [0, W / 2]], 1.8, STEEL, 'blade small'); };
const cork = (L) => (k) => { k.rod([0, 0, 0], [L * .4, 0, 0], 1.3, STEEL, { name: 'blade corkscrew' }); const p = Array.from({ length: 17 }, (_, i) => [L * .4 + i * L * .038, Math.sin(i * PI / 2) * 3.4, Math.cos(i * PI / 2) * 3.4]); k.path(p, 1.1, STEEL, { n: 4, name: 'blade corkscrew' }); };
const pliers = (m, extra) => (k) => {
  for (const s of [-1, 1]) {
    k.at([0, 0, 0], [0, s * -.3, 0], () => { flat(k, band([[-104, s * 3], [-50, s * 9], [-4, s * 5]], 8, 8), 13, m, 'grip'); flat(k, band([[-96, s * 4], [-50, s * 9], [-12, s * 7]], 3.5, 3.5), 14.4, DARK, 'grip slot'); k.cyl(-97, -8, s * 4, 3, 16, ALU, { n: 8, name: 'rivet' }); });
    flat(k, [[-6, s * 1], [-4, s * 12], [12, s * 11], [46, s * 4], [46, s * .8], [14, s * 1.5]], 9, STEEL, 'head jaw');
  }
  k.cyl(2, -6, 0, 7, 12, DARK, { n: 10, name: 'pivot' }); extra?.(k);
};
const dagger = (k) => {
  flat(k, [[0, -15], [30, -19], [100, -14], [150, 0], [100, 14], [30, 19], [0, 15]], 2.4, EDGE, 'blade edge'); flat(k, [[0, -8], [95, -7], [135, 0], [95, 7], [0, 8]], 6, me(0x8a9298), 'blade');
  k.path([[8, 0, -52], [-4, 0, -26], [-6, 0, 0], [-4, 0, 26], [8, 0, 52]], 6, BRASS, { n: 6, name: 'guard' });
  stick(k, [[-92, 10], [-60, 12], [-10, 9]], pl(0x26201e), 'grip'); for (const x of [-78, -62, -46, -30]) { k.rod([x - 5, 12.4, -4], [x + 5, 12.4, 3], 1.2, GOLD, { n: 4, name: 'rune' }); k.rod([x + 5, 12.4, -4], [x, 12.4, 0], 1.2, GOLD, { n: 4, name: 'rune' }); }
  k.ball(-100, 0, 0, 13, 13, 13, BRASS, { name: 'pommel' }); k.ball(-112, 0, 0, 5, 5, 5, pl(0x8a2030), { name: 'pommel gem' });
};
const boneShiv = (k) => {
  const b = me(0xe4dcc4)[0] && pl(0xe2d8bc), d = pl(0xc4b490);
  for (const z of [-15, 15]) k.ball(-88, 0, z, 17, 14, 15, b, { name: 'grip knuckle' });
  stick(k, [[-82, 17], [-62, 11], [10, 10], [24, 13]], b, 'grip');
  k.hull([[20, 9, -13], [20, -9, -13], [20, 9, 13], [20, -9, 13], [60, 3, -13], [60, -5, -13], [60, 0, 8], [112, -3, -9], [108, -5, -11]], b, { name: 'blade' });
  k.hull([[24, 4, 11], [40, 0, 14], [50, 2, 7], [30, -5, 12], [55, -2, 10]], d, { name: 'blade splinter' });
};
const copperKnife = (k) => { blade(k, [[0, 0], [50, 2], [100, 0], [132, -8]], [13, 15, 11, 1], [13, 16, 14, 1], 5, COPPER, me(0xe0a070)); flat(k, band([[-100, 0], [4, 0]], 8, 8), 5, COPPER, 'tang'); stick(k, [[-108, 13], [-60, 15], [-6, 12]], ASH, 'grip'); lash(k, -20, 14.5, 4); };
const stoneKnife = (k) => {
  const s = st(0x8a8c88); k.hull([[-6, 7, -14], [-6, -7, -14], [-6, 7, 14], [-6, -7, 14], [40, 9, 0], [40, -9, 0], [44, 0, -26], [40, 0, 22], [92, 5, -4], [92, -5, -4], [100, 0, -18], [128, 0, -2]], s, { name: 'blade' });
  for (const [x, z] of [[20, -22], [44, -26], [70, -23], [94, -18]]) k.hull([[x - 9, 3, z + 5], [x + 9, 3, z + 5], [x, 0, z - 2], [x, -3, z + 6], [x, 6, z + 9]], st(0xb8bab4), { name: 'blade flake' });
  stick(k, [[-120, 12], [-60, 15], [0, 17]], bk(0x7a5a3a), 'grip'); lash(k, -28, 18.5, 5);
};
const shiv = (k) => { k.hull([[0, 5, -5], [0, 5, 5], [0, -5, 5], [0, -5, -5], [60, 4, -4], [60, 4, 4], [60, -4, 4], [60, -4, -4], [112, 0, 0]], DARK, { name: 'blade spike' }); k.hull([[30, 0, -8], [30, 2, -3], [30, -2, -3], [104, 0, -2], [104, 1, 0]], EDGE, { name: 'blade edge' }); for (let i = 0; i < 7; i++) k.at([-86 + i * 13, 0, 0], [0, i % 2 ? .22 : -.15, 0], () => k.lie('x', 0, 0, 0, 13 + (i % 3), 14, cl(i % 2 ? 0x9a8a78 : 0xb0a08c), { n: 8, name: 'grip rag' })); k.box(-88, -3, 14, 22, 3, 22, cl(0xa89884), { name: 'rag end' }); };
const karambit = (k) => {
  blade(k, arc(20, -62, 62, PI * .55, -PI * .08, 9).map(([x, z]) => [x, z]), [13, 13, 11, 8, 0], [10, 12, 12, 8, 0], 5, me(0x596066));
  flat(k, band([[-92, -14], [-60, -4], [-25, 2], [14, 0]], [10, 11, 12, 13], [10, 13, 11, 13]), 15, BLACK, 'grip'); for (const x of [-70, -44, -18]) k.cyl(x, -8.5, -3, 3.4, 17, ALU, { n: 8, name: 'rivet' });
  k.ring(-110, 0, -20, 16, 5, me(0x596066), { n: 12, name: 'grip ring' });
};
const machete = (k) => {
  flat(k, [[0, -20], [150, -28], [212, -28], [226, -14], [226, 14], [205, 24], [0, 16]], 4, me(0x7e8c7c), 'blade'); flat(k, [[0, -20], [150, -28], [212, -28], [212, -34], [150, -34], [0, -26]], 1.6, EDGE, 'blade edge'); flat(k, [[226, -14], [240, -14], [240, 14], [226, 14]], 1.8, EDGE, 'blade tip');
  for (let i = 0; i < 13; i++) flat(k, [[16 + i * 14, 15 + i * .5], [30 + i * 14, 15.5 + i * .5], [18 + i * 14, 27 + i * .5]], 2.6, EDGE, 'blade tooth');
  flat(k, [[-108, -22], [-88, -13], [-8, -20], [2, -26], [2, 20], [-10, 15], [-86, 15], [-108, 24]], 22, pl(0x4e6a38), 'grip'); for (const x of [-80, -50, -20]) k.cyl(x, -12, 0, 4, 24, BLACK, { n: 8, name: 'rivet' });
};
const razor = (tape) => (k) => {
  flat(k, [[-19, -9], [-17, -11], [17, -11], [19, -9], [19, 9], [17, 11], [-17, 11], [-19, 9]], .6, STEEL, 'blade', { holes: [[[-13, -1.6], [13, -1.6], [13, 1.6], [-13, 1.6]]] }); flat(k, [[-17, -11], [17, -11], [17, -8.6], [-17, -8.6]], .9, EDGE, 'blade edge'); for (const x of [-9, 0, 9]) k.cyl(x, -.45, 0, 2.8, .9, DARK, { n: 8, name: 'slot' });
  if (tape) { k.box(0, -1.2, 7, 38.6, 2.4, 9, pl(0x8c9296), { b: .3, name: 'grip tape' }); k.box(-14, -1.5, 7, 9, 3, 9.6, pl(0xa4aaae), { b: .3, name: 'grip tape' }); }
};
const bionicRazor = (k) => { flat(k, [[-2, -7], [14, -7], [14, -9], [-2, -9]], 1, EDGE, 'blade edge'); k.box(6, -1.5, -4, 16, 3, 6, ALU, { name: 'blade' }); stick(k, [[-16, 3], [-4, 2], [4, 2]], me(0x8c9aa0), 'grip'); k.box(-14, -3, 0, 8, 6, 8, pl(0xa83a34), { name: 'grip socket' }); for (const z of [-2, 2]) k.rod([-18, 0, z], [-24, 0, z * 2], .7, z < 0 ? RED : BLACK, { name: 'grip lead' }); };
const bioScalpel = (k) => { k.box(-14, -5, 0, 14, 10, 18, me(0x7c868c), { name: 'grip socket' }); for (const [z, a] of [[-6, .35], [0, 0], [6, -.35]]) k.at([-8, 0, z], [0, a, 0], () => { k.rod([0, 0, 0], [16, 0, 0], 1.6, ALU, { name: 'arm' }); k.ball(16, 0, 0, 2.6, 2.6, 2.6, pl(0xa83a34), { name: 'joint' }); blade(k, [[17, 0], [27, 0], [34, 2]], [2.4, 2.4, 0], [2, 3.4, 0], 1.2, STEEL); }); };
const cutter = (k) => {
  flat(k, [[-60, -6], [-54, -9], [44, -9], [56, -5], [56, 8], [-54, 9], [-60, 6]], 9, pl(0xe08a20), 'grip'); flat(k, [[-40, -3], [52, -3], [52, 3], [-40, 3]], 10, DARK, 'grip slot'); k.box(8, 4.6, 0, 18, 5, 9, BLACK, { name: 'slider' }); for (const x of [3, 8, 13]) k.box(x, 9.4, 0, 2, 1, 9, pl(0x50555a), { name: 'slider' });
flat(k, [[50, -7], [80, -7], [96, 7], [50, 7]], 2.4, EDGE, 'blade'); for (const x of [60, 71]) k.rod([x, 1.3, -6.5], [x + 5, 1.3, 6.5], .5, DARK, { n: 4, name: 'blade score' });
};
export const BLADES = recipes({
  art_dagger: [250, dagger], bio_scalpel: [70, bioScalpel], bone_knife: [200, boneShiv], copper_knife: [250, copperKnife], primitive_knife: [250, stoneKnife], makeshift_knife: [230, shiv],
  ch_talwar: [600, talwar(me(0x6c757c))], hc_talwar: [600, talwar(me(0x8f9aa2), { grip: BRASS })], mc_talwar: [600, talwar(me(0x8a8f92), { disc: false, grip: DARK })], qt_talwar: [600, talwar(me(0xaab6be), { gold: true })],
  kirpan: [200, kirpan(pl(0x1f2a4a), STEEL, true)], kirpan_cheap: [200, kirpan(wd(0x7a5230), me(0x8a8e90), false)], karambit: [220, karambit], machete_gimmick: [330, machete], razor_blade_taped: [38, razor(true)], fake_razor: [50, bionicRazor],
  pockknife: [0, fold(100, 22, 14, DARKWOOD, [[1, -.5, dropBlade(76, 16)]], (k) => { for (const x of [-46, 46]) k.box(x, -7.6, 0, 9, 15.2, 20, BRASS, { b: 2, name: 'bolster' }); })],
  knife_folding: [0, fold(92, 20, 11, me(0x9aa2a8), [[1, -.35, dropBlade(72, 17)]], (k) => { k.box(-22, 5.4, 4, 44, 1.6, 7, STEEL, { b: .4, name: 'clip' }); k.box(-2, 5, 4, 6, 3, 7, STEEL, { b: .4, name: 'clip' }); })],
  knife_swissarmy: [0, fold(91, 26, 20, pl(0xc02420), [[1, -.7, dropBlade(64, 14, 2)], [-1, -PI + 1, smallTool(46, 9, .35)], [-1, -PI + .5, smallTool(40, 10, .5)], [1, .9, cork(44)]], (k) => { k.box(0, 9.8, 0, 3.4, 1, 11, pl(0xf0ece4), { b: 0, name: 'cross' }); k.box(0, 9.8, 0, 11, 1, 3.4, pl(0xf0ece4), { b: 0, name: 'cross' }); })],
  utility_knife_folding: [0, fold(96, 24, 18, me(0x59636a), [[1, -.55, dropBlade(74, 18)], [-1, -PI + .9, smallTool(44, 7, .45)], [-1, -PI + .4, (k) => k.rod([0, 0, 0], [40, 0, 0], 2.4, STEEL, { r1: .2, name: 'blade awl' })], [1, .75, (k) => { flat(k, band([[0, 0], [30, 0], [40, -6]], 5, 5), 4, ALU, 'blade prybar'); }]])],
  boxcutter: [150, cutter],
  multitool: [160, pliers(me(0xaab2b6), (k) => k.at([-92, 0, 30], [0, 1.0, 0], () => dropBlade(52, 11, 2)(k)))],
  camping_multitool: [160, pliers(pl(0x5c6a3a), (k) => { k.at([-92, 0, 30], [0, 1.0, 0], () => dropBlade(50, 12, 2)(k)); k.at([-92, 0, -30], [0, -1.0, 0], () => { k.rod([0, 0, 0], [46, 0, 0], 3.6, BLACK, { name: 'firestarter' }); }); k.box(-108, -9, -32, 16, 18, 20, STEEL, { name: 'grip hammer face' }); k.box(-108, -5, 32, 18, 10, 9, pl(0xe08a20), { name: 'grip whistle' }); })],
}, 'redo-tools-blades.js');
