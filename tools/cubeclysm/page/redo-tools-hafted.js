// Axes, bills, picks, sickles, scythes, forks and hoes.
import { ALU, BLACK, DARK, GREY, IRON, RUBBER, STEEL, bk, cl, me, pl, recipes, st, wd } from './redo-kit.js';
import { ASH, BRONZE2, BRONZE_EDGE, DARKWOOD, EDGE, PI, RED, arc, axeHead, band, blade, circle, flat, lash, pick, stick } from './redo-tools-kit.js';

/** A haft along X with a swell at the grip. */
const haft = (k, L, r, m, { grip = .25, x1 = 0, wavy = 0 } = {}) => {
  const g = Math.max(100, L * grip), x0 = x1 - L;
  if (wavy) { k.path([[x0, 0, wavy * 1.5], [x0 + g * .5, 0, 0], [x0 + g, 0, -wavy * .4]], r * 1.08, m, { n: 8, name: 'grip' }); k.path([[x0 + g, 0, -wavy * .4], [x0 + L * .55, 0, wavy * .3], [x1 - L * .1, 0, 0], [x1, 0, 0]], r, m, { n: 8, name: 'haft' }); } else { stick(k, [[x0, r * 1.1], [x0 + g, r]], m, 'grip'); stick(k, [[x0 + g, r], [x1, r]], m, 'haft'); }
};
const bronzeAxe = (k) => { haft(k, 540, 14, ASH, { wavy: 10 }); axeHead(k, -40, [52, 34], 130, 46, 46, BRONZE2, BRONZE_EDGE, { poll: 22, nw: .8, neck: .45 }); lash(k, -86, 18, 3); lash(k, -10, 17, 2); };
const copperAxe = (k) => { haft(k, 340, 13, wd(0x8a6440)); axeHead(k, -34, [30, 20], 78, 27, 27, me(0xb06a3c), me(0xe4a878), { poll: 24, nw: 1 }); lash(k, -66, 16, 3); lash(k, -14, 16, 2); };
const stoneHead = (k, x, reach, w, t, c = 0x8a8c88) => { k.hull([[x - w * .32, t * .4, 52], [x + w * .32, t * .4, 52], [x - w * .32, -t * .4, 52], [x + w * .32, -t * .4, 52], [x - w * .5, t * .5, -10], [x + w * .5, t * .5, -10], [x - w * .5, -t * .5, -10], [x + w * .5, -t * .5, -10], [x - w * .55, t * .22, -reach * .8], [x + w * .55, t * .22, -reach * .8], [x - w * .55, -t * .22, -reach * .8], [x + w * .55, -t * .22, -reach * .8]], st(c), { name: 'head stone' }); k.hull([[x - w * .55, t * .22, -reach * .8], [x + w * .55, t * .22, -reach * .8], [x - w * .55, -t * .22, -reach * .8], [x + w * .55, -t * .22, -reach * .8], [x - w * .45, 0, -reach], [x + w * .1, 0, -reach * 1.06], [x + w * .45, 0, -reach]], st(0xb4b6b0), { name: 'head edge' }); };
const stoneAxe = (k) => { haft(k, 540, 14, bk(0x7a5a3a), { wavy: 8 }); stoneHead(k, -46, 110, 62, 38); for (const s of [-1, 1]) for (const d of [0, 8]) k.rod([-46 - s * (40 + d), 0, 16], [-46 + s * (40 + d), 22, -18], 3.4, pl(0xc8b48a), { name: 'cord' }); lash(k, -96, 18, 4); lash(k, -14, 18, 3); };
const adze = (k) => {
  haft(k, 500, 14, bk(0x7a5a3a)); k.path([[-20, 0, 0], [6, 0, -4], [14, 0, -30], [2, 0, -100]], 15, bk(0x7a5a3a), { n: 8, name: 'haft knee' });
  k.hull([[14, 26, -44], [14, -26, -44], [32, 24, -44], [32, -24, -44], [6, 30, -120], [6, -30, -120], [26, 28, -120], [26, -28, -120], [0, 32, -150], [0, -32, -150]], st(0x8a8c88), { name: 'head stone' });
  for (const z of [-56, -66, -76, -86]) k.ring(12, 0, z, 27, 3.4, pl(0xc8b48a), { axis: 'z', n: 8, name: 'cord', sq: 1.05 });
};
const clinchCutter = (k) => { flat(k, band([[-300, 0], [-60, 0]], [12, 10], [12, 10]), 13, IRON, 'grip'); flat(k, [[-60, -10], [-30, -12], [-24, -60], [36, -60], [30, -14], [44, 14], [-30, 12], [-60, 10]], 13, IRON, 'head'); flat(k, [[-26, -58], [38, -58], [42, -74], [-30, -74]], 4, EDGE, 'head edge'); k.hull([[30, 6, -8], [30, -6, -8], [30, 6, 10], [30, -6, 10], [96, 0, 34], [94, 2, 30]], IRON, { name: 'head spike' }); };
const crashAxe = (k) => {
  stick(k, [[-330, 16], [-310, 19], [-150, 16]], RUBBER, 'grip'); for (let i = 0; i < 6; i++) k.lie('x', -300 + i * 24, 0, 0, 20, 8, pl(0x1f2224), { n: 8, name: 'grip rib' }); stick(k, [[-150, 10], [0, 10]], STEEL, 'haft');
  flat(k, [[-48, 20], [22, 20], [22, -26], [-48, -26]], 22, me(0x8a9298), 'head'); const q = arc(20, -20, 92, -PI / 2 - 1.1, -PI / 2 + .1, 7); flat(k, [[20, -20], [-46, -20], ...q], 11, me(0x8a9298), 'head'); flat(k, band(q, 9, 5), 4, EDGE, 'head edge'); pick(k, -12, 34, 18, 18, 92, me(0x8a9298), { dx: -12 });
};
const fireAxe = (k) => { haft(k, 880, 17, ASH, { wavy: 16 }); const r = me(0xb8261e); axeHead(k, -48, [64, 34], 155, 52, 58, r, EDGE, { nw: .75, neck: .4 }); pick(k, -48, 44, 28, 16, 135, r, { dx: -14, tw: 3 }); k.box(0, -10, 0, 8, 20, 26, ASH, { name: 'haft' }); };
const axeOnly = (k) => { const m = me(0x6a7076); for (const s of [-1, 1]) k.box(0, -17, s * 16, 46, 34, 9, m, { name: 'head' }); for (const s of [-1, 1]) k.box(s * 19, -17, 0, 9, 34, 26, m, { name: 'head' }); k.box(0, -17, 30, 46, 34, 24, m, { name: 'head poll' }); k.hull([[-23, 17, -18], [23, 17, -18], [-23, -17, -18], [23, -17, -18], [-34, 4, -82], [34, 4, -82], [-34, -4, -82], [34, -4, -82]], m, { name: 'head' }); k.hull([[-34, 4, -82], [34, 4, -82], [-34, -4, -82], [34, -4, -82], [-38, 0, -98], [0, 0, -105], [38, 0, -98]], EDGE, { name: 'head edge' }); };
const upright = (fn) => (k) => k.at([0, 0, 0], [PI / 2, 0, 0], () => fn(k));
const billHead = (m, em, s = 1) => (k) => {
  const c = [[0, 0], [70, 2], [150, 0], [210, -16], [246, -48]].map(([x, z]) => [x * s, z * s]);
  blade(k, c, [16, 17, 17, 13, 1].map((v) => v * s), [18, 24, 26, 20, 1].map((v) => v * s), 7 * s, m, em); stick(k, [[-60 * s, 17], [6 * s, 20]], m, 'head socket');
};
const bill = (L, m, em, hm) => (k) => { haft(k, L, 15, hm, L < 900 ? { x1: -40, wavy: 12 } : { x1: -40 }); billHead(m, em, L < 900 ? 1 : 1.3)(k); };
const pickaxe = (m) => (k) => { haft(k, 880, 18, ASH); const x = -30; k.box(x, -22, 0, 64, 44, 62, m, { name: 'head' }); k.hull([[x - 20, 18, -28], [x + 24, 18, -28], [x - 20, -18, -28], [x + 24, -18, -28], [x - 34, 13, -150], [x - 4, 13, -150], [x - 34, -13, -150], [x - 4, -13, -150]], m, { name: 'head' }); k.hull([[x - 34, 13, -150], [x - 4, 13, -150], [x - 34, -13, -150], [x - 4, -13, -150], [x - 74, 0, -265], [x - 68, 1, -265]], m, { name: 'head point' }); k.hull([[x - 20, 18, 28], [x + 24, 18, 28], [x - 20, -18, 28], [x + 24, -18, 28], [x - 34, 26, 150], [x - 8, 26, 150], [x - 34, -26, 150], [x - 8, -26, 150]], m, { name: 'head' }); k.hull([[x - 34, 26, 150], [x - 8, 26, 150], [x - 34, -26, 150], [x - 8, -26, 150], [x - 62, 34, 245], [x - 62, -34, 245], [x - 56, 34, 245], [x - 56, -34, 245]], m, { name: 'head flat' }); };
const iceAxe = (k) => {
  stick(k, [[-430, 13], [-250, 13]], RUBBER, 'grip'); for (let i = 0; i < 5; i++) k.lie('x', -412 + i * 34, 0, 0, 15, 8, pl(0x1f2224), { n: 8, name: 'grip rib' }); stick(k, [[-250, 11], [0, 11]], pl(0x2f7f96), 'haft'); k.hull([[-430, 8, 0], [-430, -8, 0], [-430, 0, 8], [-430, 0, -8], [-478, 0, 0]], STEEL, { name: 'butt spike' });
  k.box(-6, -13, 0, 40, 26, 40, DARK, { name: 'head' }); blade(k, [[-2, -16], [-6, -70], [-20, -120], [-48, -165]], [13, 11, 9, 1], [13, 11, 9, 1], 8, STEEL, DARK, 'head pick'); for (let i = 0; i < 5; i++) flat(k, [[-18 - i * 5, -78 - i * 15], [-30 - i * 6, -82 - i * 14], [-22 - i * 6, -92 - i * 14]], 6, STEEL, 'head tooth');
  k.box(-6, -9, 40, 22, 18, 46, STEEL, { name: 'head hammer' }); k.box(-6, -15, 72, 32, 30, 22, STEEL, { name: 'head hammer face' }); k.path([[-430, 0, 12], [-460, 0, 40], [-420, 0, 70], [-380, 0, 50], [-400, 0, 14]], 3.2, pl(0xd86a28), { name: 'wrist loop' });
};
const crescent = (r, a0, a1, w, t, m, em, sq = 1) => (k) => { const c = arc(0, -r, r, a0, a1, 12, sq); flat(k, band(c, [w * .5, w * .55, w * .5, w * .3, 0], [w * .3, w * .35, w * .3, w * .15, 0]), t, m, 'blade'); flat(k, band(c, [-w * .2, -w * .22, -w * .2, -w * .1, 0], [w * .5, w * .62, w * .58, w * .4, 0]), t * .4, em, 'blade edge'); };
const sickle = (m, em, leather) => (k) => { stick(k, [[-190, 15], [-150, 17], [-20, 13]], ASH, leather ? 'haft' : 'grip'); if (leather) for (let i = 0; i < 8; i++) k.lie('x', -176 + i * 17, 0, 0, 18, 13, cl(i % 2 ? 0x6a4028 : 0x7a4c30), { n: 8, name: 'grip leather' }); k.lie('x', -12, 0, 0, 16, 18, m, { n: 8, name: 'ferrule' }); flat(k, band([[-10, 0], [40, 6]], 9, 9), 9, m, 'tang'); k.at([40, 0, 6], [0, 0, 0], () => crescent(112, PI / 2, -PI * .72, 40, 7, m, em)(k)); };
const stoneSickle = (k) => { stick(k, [[-190, 14], [-10, 13]], bk(0x7a5a3a), 'grip'); lash(k, -30, 16.5, 5); const c = arc(4, -78, 78, PI / 2, -PI * .5, 9); flat(k, band(c, [18, 18, 14, 1], [8, 10, 8, 1]), 15, st(0x82847f), 'blade stone'); flat(k, band(c, [-6, -7, -5, 0], [18, 22, 18, 1]), 6, st(0xb4b6b0), 'blade edge'); };
const scythe = (m, em, w) => (k) => {
  k.path([[-1180, 0, 40], [-960, 0, 6], [-650, 0, 0], [-300, 0, 24], [0, 0, 0]], 17, w, { n: 8, name: 'haft' });
  for (const [x, z] of [[-1090, 26], [-640, 0]]) { k.lie('x', x, 0, z, 22, 30, DARK, { n: 8, name: 'haft clamp' }); k.rod([x, 0, z], [x + 20, 0, z + 130], 14, w, { n: 8, name: x < -700 ? 'grip' : 'haft grip' }); }
  k.lie('x', -8, 0, 0, 23, 60, DARK, { n: 8, name: 'ring' }); const c = [[6, 14], [0, -40], [-26, -200], [-90, -390], [-190, -560], [-330, -700]]; flat(k, band(c, [22, 26, 24, 18, 11, 1], [16, 12, 8, 6, 3, 0]), 12, m, 'blade'); flat(k, band(c, [12, 48, 46, 38, 24, 1], [-10, -16, -14, -10, -6, 0]), 4, em, 'blade edge');
};
const fork = (k) => { haft(k, 1050, 17, ASH, { x1: 0 }); k.lie('x', 20, 0, 0, 22, 90, IRON, { n: 8, name: 'head socket' }); k.path([[60, 0, 0], [84, 0, 0]], 13, IRON, { name: 'head' }); k.path([[96, 0, -95], [84, 0, -60], [80, 0, 0], [84, 0, 60], [96, 0, 95]], 10, IRON, { name: 'head' }); for (const z of [-95, -32, 32, 95]) { k.path([[Math.abs(z) > 50 ? 94 : 82, 0, z], [170, -14, z], [270, -14, z]], 8, STEEL, { name: 'head tine' }); k.rod([270, -14, z], [345, 4, z], 8, STEEL, { r1: 1.5, name: 'head tine' }); } };
const hoe = (m, em, w, hm) => (k) => { // blade hangs down at right angles: lies on its side
  haft(k, 1330, 16, hm, { x1: 0 }); k.lie('x', -20, 0, 0, 21, 70, m, { n: 8, name: 'head socket' }); k.path([[10, 0, 0], [46, 0, -8], [58, 0, -44]], 10, m, { name: 'head neck' });
  k.hull([[62, w * .42, -40], [62, -w * .42, -40], [54, w * .42, -40], [54, -w * .42, -40], [46, w / 2, -140], [46, -w / 2, -140], [38, w / 2, -140], [38, -w / 2, -140]], m, { name: 'head blade' }); k.hull([[46, w / 2, -140], [46, -w / 2, -140], [38, w / 2, -140], [38, -w / 2, -140], [34, w / 2, -158], [34, -w / 2, -158]], em, { name: 'head edge' });
};
export const HAFTED = recipes({
  bronze_axe: [560, bronzeAxe], copper_ax: [350, copperAxe], primitive_axe: [560, stoneAxe], primitive_adze: [560, adze], clinch_cutter: [360, clinchCutter], crash_axe: [400, crashAxe], fire_ax: [900, fireAxe], makeshift_axe: [150, axeOnly], hand_axe: [150, (k) => stoneHead(k, 0, 90, 80, 44)],
  brush_axe: [800, bill(600, me(0x767d82), EDGE, ASH)], bronze_brush_axe: [800, bill(600, BRONZE2, BRONZE_EDGE, wd(0x8a5a38))], brush_pole: [1500, bill(1180, me(0x767d82), EDGE, ASH)], bronze_brush_pole: [1500, bill(1180, BRONZE2, BRONZE_EDGE, wd(0x8a5a38))],
  bronze_pickaxe: [910, pickaxe(BRONZE2)], iceaxe: [500, iceAxe], bronze_sickle: [500, sickle(BRONZE2, BRONZE_EDGE, true)], sickle_stone: [350, stoneSickle], scythe: [1400, scythe(IRON, EDGE, ASH)], scythe_fake: [1400, scythe(me(0x868a8c), me(0x9ca0a2), wd(0x7e5c44))],
  pitchfork: [1400, fork], hoe: [1400, hoe(IRON, EDGE, 150, ASH)], bronze_hoe: [1400, hoe(BRONZE2, BRONZE_EDGE, 150, wd(0x8a5a38))],
}, 'redo-tools-hafted.js');
