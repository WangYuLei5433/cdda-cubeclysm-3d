// The guns: one model per CDDA gun item (pistols, revolvers, rifles, shotguns, submachine guns,
// launchers, bows, crossbows, slings, spearguns and the odd ones). gun-data.js holds the official
// data (name, Chinese name, longest side, volume, barrel, description); gun-specs.js says for each
// id which family builds it and which features its description and default mods ask for. The
// families in gun-kit.js build every gun at its official length unless the spec says otherwise
// (`L`, with a `note` on why).
import * as KIT from './gun-kit.js';
import { GUN_DATA } from './gun-data.js';
import { GUN_SPECS } from './gun-specs.js';
import { GUN_REDESIGNS } from './gun-redesigns.js';

const FAMILIES = { pistol: KIT.pistol, revolver: KIT.revolver, long: KIT.longGun, ...KIT.MORE };

export const GUNS = GUN_DATA.filter(([id]) => GUN_SPECS[id]).map(([id, en, zh, len, vol, barrel, desc]) => {
  const { family, note, L, B, ...spec } = GUN_SPECS[id];
  const length = (L ?? len) / 1000, bar = (B ?? barrel) / 1000 || undefined;
  const artTitle = en.replace(/\s+(?:pistol|rifle|handgun|shotgun|submachine gun|carbine)$/i, '').slice(0, 24);
  const redesigned = GUN_REDESIGNS[id];
  return {
    id,
    names: { en, ...(zh && { zh_CN: zh }) },
    desc: `${desc} (Official longest side ${len} mm, ${vol} ml${barrel ? `, barrel ${barrel} mm` : ''}.${note ? ` ${note}` : ''})`,
    group: 'items',
    // Keep multi-metre props within the editable PNG atlas size.
    ppm: length > 1.6 ? Math.ceil(232 / length) : 512,
    ...(redesigned && { longestSide: length, preciseBounds: true, centerItem: true }),
    source: 'tools/cubeclysm/page/guns.js',
    build: (p) => (redesigned ?? FAMILIES[family])(p, { id, artTitle, ...spec, L: length, ...(bar && { B: bar }) }),
  };
});
