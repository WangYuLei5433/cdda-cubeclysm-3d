// Mutated human limbs (goods lane), lying on the ground along X (cm).
import { pl, recipes } from './redo-kit.js';
import { sp } from './redo-food-kit.js';
import { hose, smooth, soft } from './redo-wear-kit.js';

const SKIN = sp(0xc99a78, [0xb07c62, 0xd8b090, 0x9a7a78], .14), WART = pl(0xa8655c), MEAT = pl(0x8e2f2a), BONE = pl(0xe8dcc0), NAIL = pl(0x5a4a3c);
const lerpR = (rs) => (t) => { const f = t * (rs.length - 1), i = Math.min(rs.length - 2, Math.floor(f)); return rs[i] + (rs[i + 1] - rs[i]) * (f - i); };
const stump = (k, x, y, z, r, turn) => k.at([x, y, z], [0, turn, 0], (q) => { q.lie('x', 0, 0, 0, r * .9, 1, MEAT, { n: 12, name: 'cut flesh' }); q.lie('x', -.7, 0, 0, r * .36, 1.4, BONE, { n: 9, name: 'bone' }); });
const warts = (k, list) => { for (const [x, y, z, r] of list) k.lump(x, y, z, r, r * .8, r, WART, { name: 'growth' }); };
const LIMBS = {
  arm: [620, (k) => {
    hose(k, smooth([[-30, 5.4, 5], [-20, 5.6, 1], [-8, 4.8, -5], [2, 4.6, -4], [12, 4.2, 1], [22, 3, 4]], 3), lerpR([5.2, 6.2, 5.4, 4.6, 6, 5, 2.9]), SKIN, { n: 12, name: 'twisted arm' }); stump(k, -30.4, 5.4, 5.2, 5.2, .38);
    soft(k, [26.5, .6, 5], [5.4, 4.2, 4.8], SKIN, { eh: .7, nu: 5, nv: 12, name: 'palm' });
    for (const [z, a, L, r] of [[1, -.35, 9, 1.35], [3.4, -.1, 13, 1.3], [6, .12, 11, 1.5], [8.6, .4, 7, 1.2]]) k.at([30, 2.6, z], [0, -a, 0], (q) => { hose(q, smooth([[-1, 0, 0], [L * .4, 1.8, 0], [L * .8, .4, 0], [L, -1, 0]], 2), lerpR([r * 1.1, r, r * 1.15, r * .7]), SKIN, { n: 7, name: 'finger' }); q.rod([L - .6, -.5, 0], [L + 2, -1.7, 0], .6, NAIL, { r1: .12, n: 5, name: 'claw' }); });
    hose(k, smooth([[24, 2.6, 1.4], [25, 3, -3.4], [28.6, 1.6, -6]], 2), lerpR([1.9, 1.7, 1]), SKIN, { n: 7, name: 'thumb' });
    hose(k, smooth([[3, 7, -6], [2, 7, -11], [5, 5, -14]], 2), lerpR([1.8, 1.3, .6]), SKIN, { n: 7, name: 'extra finger' });
    warts(k, [[-18, 11, 0, 2.4], [-13, 9.4, -5, 1.6], [9, 9, -2, 2.2], [13, 8, 2.6, 1.4], [-24, 9, -1, 1.5]]);
  }],
  leg: [860, (k) => {
    hose(k, smooth([[-42, 9.4, 4], [-28, 9.6, 1], [-12, 8.4, -5], [0, 8, -7], [14, 7.4, -2], [28, 5.6, 4], [35, 5, 6]], 3), lerpR([9.4, 10.2, 9, 6.8, 7, 8.4, 6, 4.2, 4.2]), SKIN, { n: 13, name: 'bent leg' }); stump(k, -42.6, 9.4, 4.2, 9.2, .2);
    k.ball(1, 11.5, -9.6, 5.4, 4.6, 5, SKIN, { k: 5, n: 10, name: 'swollen knee' });
    // The foot lies on its side, toes towards −z.
    hose(k, smooth([[37, 5, 11], [38.6, 4.8, 6], [39.4, 4, -1], [39.4, 3.4, -8]], 2), lerpR([3.6, 5, 4.4, 4.6]), SKIN, { n: 10, sq: .85, name: 'foot' });
    for (const [x, L, r] of [[35.8, 3, 1.3], [38, 5, 1.6], [41, 4, 1.5], [43.6, 6, 2]]) { hose(k, smooth([[x, 3.4, -7], [x + .3, 4, -8 - L * .6], [x + .4, 2.4, -8 - L]], 2), lerpR([r, r * 1.1, r * .7]), SKIN, { n: 7, name: 'toe' }); k.ball(x + .4, 3, -8.2 - L, r * .6, .5, .8, NAIL, { k: 3, n: 6, name: 'toenail' }); }
    warts(k, [[-26, 18.6, -3, 3.6], [-20, 16.6, -8, 2.4], [-33, 17.6, 0, 2.2], [15, 14.6, -3, 3], [21, 12.6, 1, 2]]);
  }],
};
export const HELP_LIMBS = recipes(LIMBS, 'redo-wear-help-limbs.js');
