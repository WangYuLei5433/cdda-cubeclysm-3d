// Balanced recoil system (goods lane): counterweight and bolt carrier geared to run against each other (mm).
import { BRASS, DARK, STEEL, me, pl, recipes } from './redo-kit.js';

const RED = pl(0xb0302a);
export const HELP_BARS = recipes({ bars: [180, (k) => {
  for (const x of [-86, 86]) k.box(x, 0, 0, 8, 34, 54, DARK, { b: 2, name: 'end block' });
  for (const z of [-18, 18]) {
    k.lie('x', 0, 17, z, 3.6, 172, STEEL, { n: 8, name: 'guide rod' });
    const pts = Array.from({ length: 49 }, (_, i) => { const a = i / 6 * 2 * Math.PI; return [22 + i * 1.22, 17 + Math.sin(a) * 7.5, z + Math.cos(a) * 7.5]; });
    k.path(pts, 1.3, me(0xd0d6da), { n: 4, name: 'recoil spring' });
  }
  k.box(-54, 4, 0, 42, 27, 52, RED, { b: 4, name: 'counterweight' });
  for (const x of [-66, -54, -42]) k.box(x, 31, 0, 4, 1.4, 40, me(0x7a201c), { b: 0, name: 'groove' });
  k.box(8, 6, 0, 24, 22, 50, STEEL, { b: 3, name: 'carrier' });
  // Two racks with the gear between them.
  for (const [x, z] of [[-14, -7], [-6, 7]]) { k.box(x, 31, z * 1.9, 78, 5, 5, STEEL, { b: .5, name: 'rack' }); for (let i = 0; i < 12; i++) k.box(x - 35 + i * 6.3, 31, z * 1.9 - Math.sign(z) * 3.6, 3, 5, 3, STEEL, { b: 0, name: 'rack tooth' }); }
  k.cyl(-14, 28, 0, 6.6, 9, BRASS, { n: 12, name: 'gear' }); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; k.at([-14 + Math.cos(a) * 7.4, 28, Math.sin(a) * 7.4], [0, -a, 0], (q) => q.box(0, 0, 0, 3.4, 9, 2.4, BRASS, { b: 0, name: 'gear tooth' })); }
  k.cyl(-14, 37, 0, 2.4, 2.4, DARK, { n: 8, name: 'gear pin' });
}] }, 'redo-wear-help-bars.js');
