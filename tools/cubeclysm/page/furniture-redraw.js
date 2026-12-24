// Furniture redrawn from its real shape (furniture-draw.js). Each room module lists its ids as
// [builder, spec]; furniture-data.js holds the official names and descriptions. These recipes
// replace the ones of the same id in the older furniture modules.
import { FURNITURE_DATA } from './furniture-data.js';
import { HOME } from './furniture-home.js';
import { SEATS } from './furniture-seats.js';
import { KITCHEN } from './furniture-kitchen.js';
import { STORE } from './furniture-store.js';
import { YARD } from './furniture-yard.js';
import { PLAY } from './furniture-play.js';
import { HEAPS } from './furniture-heaps.js';
import { MEDICAL } from './furniture-medical-redraw.js';
import { POWER } from './furniture-power.js';
import { WORKS } from './furniture-works.js';
import { SHELTER } from './furniture-shelter.js';
import { VITRIFIED } from './furniture-vitrified-redraw.js';
import { EXODII } from './furniture-exodii.js';
import { WILDS } from './furniture-wilds.js';
import { NETHER } from './furniture-nether.js';

const DRAWN = { ...HOME, ...SEATS, ...KITCHEN, ...STORE, ...YARD, ...PLAY, ...HEAPS, ...MEDICAL, ...POWER, ...WORKS, ...SHELTER, ...VITRIFIED, ...EXODII, ...WILDS, ...NETHER };
/** Poses that lean out of their tile, moved back to its centre: [x, z] in mm. */
const SHIFT = { f_glassedbody_4: [0, -100], f_glassedbody_5: [0, 115], f_glassedbody_6: [175, 0], f_glassedbody_13: [0, 90], f_nl_autodoc_couch: [0, -69] };
export const FURNITURE_REDRAW = Object.entries(DRAWN).map(([id, [builder, { ppm = 192, ...spec }]]) => {
  const { en, desc, ...flags } = FURNITURE_DATA[id];
  return { id, names: { en }, desc, ...flags, dir: 'furniture', source: 'tools/cubeclysm/page/furniture-redraw.js', ppm, preciseBounds: true, batchByMaterial: true, build: (p) => { p.shift = SHIFT[id]; return builder(p, spec); } };
});
