// Eggs of birds, plain, boiled and pickled.
import { egg, fd, recipes, sp } from './redo-food-kit.js';
// ground colour, spot colours (null: plain), spot density at the thick end, middle, thin end; length : width
const E = (c, s, d = [.3, .12, .05], q = 1.36) => (k) => { const m = (t) => (s ? sp(c, s, t) : fd(c, .15, 1.04, .95)); egg(k, 5 * q, 5, d.slice().reverse().map(m)); };
const B = 0x6a3c22, D = 0x2e2620, O = 0x8a6a40;
export const EGGS = recipes({
  egg_bluejay: [0, E(0xa8aa80, [0x6a5030, 0x7a6a48], [.45, .3, .2]), 56],
  egg_cardinal: [0, E(0xdfe2d4, [0x8a5a3a, 0x9a86a0], [.6, .3, .12]), 56],
  egg_coot: [0, E(0xcdbb94, [D, 0x5a4432], [.14, .12, .1], 1.42), 56],
  egg_crow: [0, E(0x8fae9a, [0x54503a, 0x6a6848], [.5, .28, .16], 1.45), 56],
  egg_duck: [0, E(0xc2cbab, null, [0, 0, 0], 1.38), 56],
  egg_grebe: [0, E(0xe2dcc6, [0xb89a6a, 0xc8b088], [.3, .3, .2], 1.6), 56],
  egg_grouse: [0, E(0xd9bd8c, [0xb8885a], [.06, .05, .03], 1.3), 56],
  egg_hummingbird: [0, E(0xf6f4ee, null, [0, 0, 0], 1.65), 56],
  egg_raven: [0, E(0x7fa39a, [0x3a3a28, 0x5a5a40], [.65, .4, .25], 1.55), 56],
  egg_sparrow: [0, E(0xd2d4cc, [0x6a5646, 0x8a8078], [.55, .45, .3], 1.4), 56],
  egg_robin: [0, E(0x5fb4bc, null, [0, 0, 0], 1.35), 56],
  egg_bird_unfert: [0, E(0xe6cda6, null, [0, 0, 0], 1.28), 56],
  egg_chickadee: [0, E(0xf2eee6, [0xa04a30, 0xb86a4a], [.4, .12, .06], 1.3), 56],
  egg_chicken: [0, E(0xb9774a, null, [0, 0, 0], 1.32), 56],
  egg_cormorant: [0, E(0xb4cfd0, [0xe8ecE4], [.4, .4, .4], 1.65), 56],
  egg_duck_domestic: [0, E(0xeef0e4, null, [0, 0, 0], 1.42), 56],
  egg_goose: [0, E(0xf4f0e6, null, [0, 0, 0], 1.5), 56],
  egg_goose_canadian: [0, E(0xe4dabc, [0xc8b890], [.25, .25, .25], 1.45), 56],
  egg_guinea_fowl: [0, E(0xc69a68, [0x8a5a34], [.2, .2, .2], 1.22), 56],
  egg_moorhen: [0, E(0xd8c094, [0x8a4a30, 0x9a7a70], [.35, .18, .1], 1.44), 56],
  egg_pheasant: [0, E(0x9a9468, null, [0, 0, 0], 1.25), 56],
  egg_pigeon: [0, E(0xfbfaf6, null, [0, 0, 0], 1.48), 56],
  egg_turkey: [0, E(0xe8d8b6, [0xa8683c, 0xb88a5a], [.35, .3, .25], 1.38), 56],
  egg_turkey_domestic: [0, E(0xf0e4d2, [0xc48a6a, 0xd4a88a], [.2, .15, .1], 1.33), 56],
  egg_waxwing: [0, E(0x9db0b8, [0x22242a], [.14, .1, .07], 1.4), 56],
  egg_woodpecker: [0, E(0xffffff, null, [0, 0, 0], 1.2), 56],
  // Boiled: a cracked shell with a patch peeled off the shining white, the chips beside it.
  boiled_egg: [0, (k) => {
    const s = fd(0xe8dcc6, .2), w = fd(0xffffff, .1, 1, .97), q = [w, s, s];
    egg(k, 6.8, 5, q, { tilt: 0, turn: 0 }); const z = [[-1.7, 5.05], [-1, 5.55], [-.3, 4.9], [.5, 5.6], [1.2, 4.95], [1.9, 5.4]];
    k.lathe([[2.42, 4.2], [2.34, 4.6]], s, { n: 12 });
    for (let i = 0; i < 12; i++) k.at([0, 0, 0], [0, i * Math.PI / 6, 0], () => k.hull([[2.36, 4.4, -.55], [2.36, 4.4, .55], [2.12, 5.15 + (i % 3) * .22, 0], [2.0, 4.6, 0]], s));
    for (const [x, zz, a] of [[-3.6, -2, .4], [3.4, -2.6, 1.7], [2.2, -3.6, 2.6]]) k.at([x, 0, zz], [0, a, 0], () => k.hull([[-.7, 0, -.4], [.7, 0, -.5], [.3, 0, .7], [0, .3, 0]], s));
  }],
  // Pickled: peeled and stained, one half cut to the yolk.
  pickled_egg: [0, (k) => {
    const w = fd(0xe6d9b4, .25), y = fd(0xe0a832, .3);
    egg(k, 6, 4.4, [w, w, w], { at: [2.2, 0, 1.4], turn: .3 });
    k.at([-2.3, 0, -1.6], [0, .5, 0], () => { k.lathe([[0, 0], [1.4, .2], [2, 1], [2.2, 2]], w, { n: 14, scale: [1.35, 1] }); k.lathe([[2.2, 2], [1.35, 2.02]], fd(0xf6efd8, .1), { n: 14, scale: [1.35, 1] }); k.lathe([[1.35, 2.02], [1.1, 2.25], [0, 2.35]], y, { n: 12, scale: [1.2, 1], name: 'yolk' }); });
  }],
}, 'redo-food-eggs.js');
