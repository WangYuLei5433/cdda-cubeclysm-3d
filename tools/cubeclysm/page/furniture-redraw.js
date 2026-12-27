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
/**
 * Goods drawn into furniture that shows what is really on it: left out. The game puts the actual
 * items there (Cataclysm-Vox src/render/surfaces.ts), so an empty shelf has to be empty.
 */
const GOODS = Object.fromEntries(Object.entries({
  utility_shelf: 'parts bin|paint tin|coiled hose|carton', utility_shelf_string_warped: 'tool case|paint tin', warehouse_shelf: 'carton', bookcase: 'book|lying book|leaning book|vase',
  rack: 'tin|packet', rack_wood: 'tin|packet', rack_l: 'goods', rack_coat: 'hanging coat|sleeve|hat|hat band', clothing_rail: 'hanger|garment', entertainment_center: 'book|vase|speaker',
  displaycase: 'gold cup|jewel box|ring|gem|watch|watch case|watch strap', displaycase_o: 'gold cup|jewel box|ring|gem|watch|watch case|watch strap', glass_cabinet: 'porcelain vase|trophy|figurine|figurine base|plate|book|keepsake box|bowl',
  ...Object.fromEntries(['glass_fridge', 'glass_fridge_double', 'display_fridge', 'glass_freezer'].map((id) => [id, 'carton|tin|bottle'])), display_freezer: 'frozen box',
  gunsafe_o: 'rifle stock|receiver|barrel|ammunition box', safe_o: 'bank notes|papers|gold bar|jewel case', metal_crate_o: 'stores',
  ...Object.fromEntries(['fireman_cabinet', 'fireman_cabinet_b', 'fireman_cabinet_o'].map((id) => [id, 'axe haft|axe head|axe edge|extinguisher|valve|lever|hose'])),
  workbench: 'tool box|oil can|hammer haft|hammer head|spanner', desk: 'paper|pencil pot|pencil', coffee_table: 'magazine|board game|art book|mug|coffee|mug handle|remote', lab_bench: 'flask|flask liquid|beaker|beaker liquid|test tube rack|test tube|reagent bottle|stopper',
  styling_station: 'comb jar|blue fluid|comb|spray can|hair dryer|dryer handle|rolled towel|bottle', shower: 'shampoo|bottle cap', bullettrailer_desk: 'book|radio|note pad', bullettrailer_table_top: 'coaster|tin mug', bullettrailer_table_bottom: 'napkin box|sauce bottle',
}).map(([id, names]) => [`f_${id}`, new RegExp(`^(${names})([-_ ]?\\d+)*$`)]));
const withoutGoods = (p, id) => {
  if (!GOODS[id]) return;
  const kept = p.blocks.filter((b) => !GOODS[id].test(b.name)), used = new Set(kept.flatMap((b) => (b.faces ?? []).flatMap((f) => f.of ?? [])));
  // What is left may share a picture painted for what goes: that facet stays, shrunk to nothing.
  const pictures = p.blocks.filter((b) => !kept.includes(b) && b.faces?.some((f) => used.has(f)));
  const inside = kept.find((b) => b.faces).faces[0].p[0];
  for (const b of pictures) { b.faces = b.faces.filter((f) => used.has(f)); for (const f of b.faces) f.p = f.p.map(() => inside.clone()); }
  p.blocks.splice(0, p.blocks.length, ...kept, ...pictures);
};
export const FURNITURE_REDRAW = Object.entries(DRAWN).map(([id, [builder, { ppm = 192, ...spec }]]) => {
  const { en, desc, ...flags } = FURNITURE_DATA[id];
  return { id, names: { en }, desc, ...flags, dir: 'furniture', source: 'tools/cubeclysm/page/furniture-redraw.js', ppm, preciseBounds: true, batchByMaterial: true, build: (p) => { p.shift = SHIFT[id]; builder(p, spec); withoutGoods(p, id); } };
});
