import { identity } from './common-loot-kit.js';
import { ITEM_DETAIL_DATA } from './item-detail-data.js';
import { egg } from './item-detail-eggs.js';
import { jewel } from './item-detail-jewelry.js';
import { casing, container, debris, kit, pipe, roll } from './item-detail-objects.js';
import { ammunitionPackage, liquid, powder } from './item-detail-packages.js';

const source = 'tools/cubeclysm/page/item-detail.js';
const builders = { casing, case:container, debris, egg, jewel, kit, liquid, package:ammunitionPackage, pipe, powder, roll };

// Lengths where a serving, a thin shape or a charge-counted liquid has a misleading volume.
const lengths = {
  '9mm_casing':.021, '22_casing':.017, '223_casing':.046,
  '40_casing':.023, '45_casing':.024, '357mag_casing':.033, shot_hull:.069,
  bag_body_bag:1.93, chem_methanol:.069, chem_ethanol:.071, denat_alcohol:.072,
  cig:.083, cigar:.138, cigar_butt:.029, joint:.096, joint_roach:.025,
  ecig:.105, advanced_ecig:.142, fishing_hook_basic:.034, handflare:.25,
  egg_worm:.114, ant_egg:.106, ant_egg_acid:.106, oxy_torch:.318, wire_barbed:.345,
};
const aspect = { case:1.96, debris:1.92, egg:1.52, jewel:2.58, kit:2.14, liquid:1.96, package:2.02, pipe:2.65, powder:2.24 };
const printed = new Set(['case','liquid','package','roll']);

export const ITEM_DETAIL = Object.entries(ITEM_DETAIL_DATA).flatMap(([family,rows]) =>
  rows.map(([id,name,zh,volume,mm,description]) => ({
    id, group:'items', preciseBounds:true, source, desc:description, names:{en:name,...(zh ? {zh_CN:zh} : {})},
    longestSide: mm ? mm/1000 : lengths[id] ?? Math.cbrt(volume/1e6)*(aspect[family] ?? 1.95),
    ppm:printed.has(family) ? 175 : 58,
    build: (prop) => builders[family](prop,{id,name,volume,description,key:identity(id)}),
  }))
);
