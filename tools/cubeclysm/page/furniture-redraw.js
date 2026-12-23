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

const DRAWN = { ...HOME, ...SEATS, ...KITCHEN, ...STORE, ...YARD, ...PLAY, ...HEAPS, ...MEDICAL };
export const FURNITURE_REDRAW = Object.entries(DRAWN).map(([id, [builder, { ppm = 192, ...spec }]]) => {
  const { en, desc, ...flags } = FURNITURE_DATA[id];
  return { id, names: { en }, desc, ...flags, dir: 'furniture', source: 'tools/cubeclysm/page/furniture-redraw.js', ppm, preciseBounds: true, batchByMaterial: true, build: (p) => builder(p, spec) };
});
