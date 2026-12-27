// Hard hats and their kin.
import { BLACK, pl, recipes } from './redo-kit.js';

/** A hard hat on its rim, peak to the front (−Z); units are cm. */
export const hardhat = (c) => (k) => {
  const m = pl(c), s = [.86, 1.06];
  k.lathe([[11.6, 2], [11.4, 6], [10, 10], [7, 13], [3.5, 14.6], [0, 15]], m, { n: 18, scale: s, name: 'shell' });
  k.lathe([[12.8, 1.2], [12.8, 1.9], [11.5, 2.4]], m, { n: 18, scale: s, name: 'rim' });
  k.lathe([[11.4, 1.9], [12.8, 1.2]], m, { n: 18, scale: s, name: 'rim under' });
  k.plate([[-8, -9.5], [8, -9.5], [7, -14.5], [4, -17], [-4, -17], [-7, -14.5]], 1.2, .8, m, { name: 'peak' });
  k.path([[0, 3.4, -12.3], [0, 7, -12], [0, 11, -9.6], [0, 14.2, -5.4], [0, 15.6, 0], [0, 14.2, 5.4], [0, 11, 9.6], [0, 7, 12]], .9, m, { n: 6, name: 'ridge' });
  for (const x of [-3.6, 3.6]) k.path([[x, 9.5, -10], [x, 13.2, -5], [x, 14.7, 0], [x, 13.2, 5], [x, 9.5, 10]], .55, m, { n: 6, name: 'ridge' });
  k.lathe([[10.6, .2], [10.6, 2.6], [10, 2.6], [10, .2]], BLACK, { n: 18, scale: s, name: 'headband' });
};
export const HARDHATS = recipes({ hat_hard: [290, hardhat(0xe8b820)] }, 'redo-wear-hardhats.js');
