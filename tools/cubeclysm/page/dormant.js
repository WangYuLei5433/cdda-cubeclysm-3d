// Dormant zombies. For every monster flagged GEN_DORMANT the engine makes a "pseudo_dormant_<id>" when it
// loads (monstergenerator.cpp, generate_fake_pseudo_dormant_monster; looks_like corpse_<id>), so they are
// in no JSON file and no catalogue. Each is its own zombie, unchanged, lying on its back like a corpse
// until disturbed. The first three (zombie, fat zombie, child) are in recipes.js.
import { MONSTERS_HUMAN } from './monsters-human.js';
import { RECIPES } from './recipes.js';

const GEN_DORMANT = [
  'mon_child',
  'mon_zombie_brainless',
  'mon_zombie_crawler',
  'mon_zombie_crawler_dusted',
  'mon_zombie_crawler_fungal',
  'mon_zombie_crawler_fungalize',
  'mon_zombie_crawler_pupa',
  'mon_zombie_crawler_pupa_decoy',
  'mon_zombie_fat_dusted',
  'mon_zombie_fat_fungalize',
  'mon_zombie_fat_fungus',
  'mon_zombie_medical_pupa',
  'mon_zombie_prisoner_fat',
  'mon_zombie_prisoner_tough',
  'mon_zombie_pupa',
  'mon_zombie_pupa_decoy',
  'mon_zombie_pupa_decoy_shady',
  'mon_zombie_pupa_medical_decoy',
  'mon_zombie_pupa_shady',
  'mon_zombie_resort_bouncer',
  'mon_zombie_rot',
  'mon_zombie_rot_dusted',
  'mon_zombie_rot_fungal',
  'mon_zombie_rot_fungalize',
  'mon_zombie_rot_grabber',
  'mon_zombie_tough',
  'mon_zombie_tough_dusted',
  'mon_zombie_tough_fungal',
  'mon_zombie_tough_fungalize',
];

const byId = new Map([...RECIPES, ...MONSTERS_HUMAN].map((r) => [r.id, r]));
export const DORMANT = GEN_DORMANT.map((id) => {
  const base = byId.get(id);
  if (!base) throw new Error(`dormant.js: no recipe for ${id}`);
  const { names: _, ids: __, ...recipe } = base;
  return {
    ...recipe, id: `pseudo_dormant_${id}`, source: 'tools/cubeclysm/page/dormant.js', pose: 'supine',
    desc: `Dormant form of ${id} (made by CDDA from it; looks like its corpse): lying on its back like a corpse. ${base.desc ?? ''}`.trim(),
    ...(base.face && { face: { ...base.face, eyes: ['none', 'empty'].includes(base.face.eyes) ? base.face.eyes : 'cloudy' } }),
  };
});
