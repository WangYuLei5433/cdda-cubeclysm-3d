// The guns: one model per CDDA gun item. gun-data.js holds the official data (name, Chinese name,
// longest side, volume, barrel, description).
//
// Firearms are drawn from their real side views with gun-draw.js; each platform module lists its
// ids as [builder, spec]. In a spec `L` (mm) replaces the official length where that cannot be the
// physical gun, with a `note` on why. Bows, crossbows, slings, spearguns and siege pieces come from
// the older families in gun-kit.js, specified in gun-specs.js.
import * as KIT from './gun-kit.js';
import { GUN_DATA } from './gun-data.js';
import { GUN_SPECS } from './gun-specs.js';
import { PISTOLS } from './gun-pistols.js';
import { REVOLVERS } from './gun-revolvers.js';
import { RIFLES } from './gun-rifles.js';
import { CLASSICS } from './gun-classics.js';
import { AUTOS } from './gun-autos.js';
import { HEAVY } from './gun-heavy.js';
import { ODD } from './gun-odd.js';
import { SHOTGUNS } from './gun-shotguns.js';

const DRAWN = { ...PISTOLS, ...REVOLVERS, ...RIFLES, ...CLASSICS, ...SHOTGUNS, ...AUTOS, ...HEAVY, ...ODD };

/** The older families' recipe fields. */
function fromKit(id, en, barrel, len) {
  const { family, note, L, B, ...spec } = GUN_SPECS[id];
  const length = (L ?? len) / 1000, bar = (B ?? barrel) / 1000 || undefined;
  const artTitle = en.replace(/\s+(?:pistol|rifle|handgun|shotgun|submachine gun|carbine)$/i, '').slice(0, 24);
  return { note, length, ppm: length > 1.6 ? Math.ceil(232 / length) : 512, build: (p) => KIT.MORE[family](p, { id, artTitle, ...spec, L: length, ...(bar && { B: bar }) }) };
}
/** A drawn firearm: true to its length, merged into one mesh per material, fine enough to read its marks. */
function drawn(id, len, barrel) {
  const [builder, { L, note, total, ...spec }] = DRAWN[id];
  const length = (L ?? len) / 1000;
  return {
    note, length, ppm: Math.min(1500, Math.floor(1000 / Math.max(length, (total ?? 0) / 1000))), longestSide: (total ?? length * 1000) / 1000, preciseBounds: true, centerItem: true, batchByMaterial: true,
    build: (p) => builder(p, { id, barrel, ...spec, L: length }),
  };
}

export const GUNS = GUN_DATA.filter(([id]) => DRAWN[id] ?? GUN_SPECS[id]).map(([id, en, zh, len, vol, barrel, desc]) => {
  const { note, length, ...recipe } = DRAWN[id] ? drawn(id, len, barrel) : fromKit(id, en, barrel, len);
  return {
    id,
    names: { en, ...(zh && { zh_CN: zh }) },
    desc: `${desc} (Official longest side ${len} mm, ${vol} ml${barrel ? `, barrel ${barrel} mm` : ''}.${note ? ` ${note}` : ''})`,
    group: 'items',
    source: 'tools/cubeclysm/page/guns.js',
    ...recipe,
  };
});
