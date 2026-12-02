import { colorFor, identity } from './common-loot-kit.js';
import { TOOL_DATA } from './tool-catalog-data.js';
import { TOOL_DIMENSIONS_MM } from './tool-dimensions.js';
import { buildFishingTool, isFishingTool } from './tool-fishing.js';
import { handTools } from './tool-hand.js';
import { machineTools } from './tool-machine.js';
import { smallTools } from './tool-small.js';
import { TOOL_REDRAWS } from './tool-redraw.js';
import { TOOL_PROP_REDRAWS } from './tool-redraw-props.js';

const builders = { ...handTools, ...machineTools, ...smallTools };
const source = 'tools/cubeclysm/page/tool-catalog.js';
const aspect = {
  bar: 5.5, blade: 4.9, cast: 2.1, cloth: 3.4, cord: 3.5, data: 2.4,
  electronic: 2.1, flash: 2.7, foldedVehicle: 2.3, funnel: 2.4, haft: 5.6,
  instrument: 2.8, kit: 2.05, light: 3.0, pliers: 3.8, power: 2.5,
  rack: 2.45, rod: 5.7, saw: 2.8,
};
const finishes = {
  bronze: 0x9e7545, copper: 0xb07457, gold: 0xc4a151, brass: 0xb29554,
  bone: 0xcbbd9c, stone: 0x77746e, silver: 0xb7b9b2, clay: 0xa86e51,
};

export const CATALOG_TOOLS = TOOL_DATA.map(([id, form, en, zh_CN, ml, mm, materials, desc]) => {
  const fishing = isFishingTool(id);
  const build = fishing ? (prop) => buildFishingTool(prop, id, mm / 1000) : TOOL_REDRAWS[id] ?? TOOL_PROP_REDRAWS[id] ?? builders[form];
  if (!build) throw new Error(`Missing tool form: ${form} (${id})`);
  const finish = Object.keys(finishes).find((name) => id.toLowerCase().includes(name) || materials.includes(name));
  const key = identity(id);
  const options = {
    id: id.toLowerCase(), en, material: finish, key,
    color: finish ? finishes[finish] : colorFor(id.replace(/_(?:on(?:_hi|_med|_low)?|off|lit|act|filled)$/i, '')),
    active: /(?:_on(?:_hi|_med|_low)?|_lit|_act|_active|_filled)$/i.test(id),
  };
  // For the two internal IDs without a declared volume, use a folded frame and a pocket-sized pick.
  const volume = ml || (form === 'foldedVehicle' ? 32000 : 75);
  const reference = TOOL_DIMENSIONS_MM[id];
  const referenceSpan = reference && Math.max(...reference);
  const estimatedSide = Math.cbrt(volume / 1e6) * (aspect[form] ?? 1.8);
  const longestSide = mm ? mm / 1000 : (referenceSpan ? referenceSpan / 1000 : estimatedSide);
  const itemDimensions = reference?.map((side) => side * longestSide / referenceSpan);
  // CDDA has UPS_OFF and UPS_off. Keep their files distinct on case-insensitive systems.
  const fileId = id === 'UPS_off' ? 'UPS_off_catalog' : id;
  return {
    id: fileId, ...(fileId !== id && { ids: [id] }),
    group: 'items', source: fishing ? 'tools/cubeclysm/page/tool-fishing.js' : source, desc, names: { en, ...(zh_CN && { zh_CN }) },
    preciseBounds: true, centerItem: true, longestSide, itemDimensions,
    ppm: fishing ? 145 : volume <= 500 ? 112 : volume < 10000 ? 78 : 55,
    build: (prop) => build(prop, options),
  };
});
