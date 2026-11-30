import { colorFor, identity } from './common-loot-kit.js';
import { CLOTHING_DATA } from './clothing-data.js';
import { carry, harness, vest } from './clothing-carry.js';
import { device, relic } from './clothing-devices.js';
import { cloak, cloth, coat, inner, leg, suit, upper } from './clothing-textiles.js';
import { foot, hand, head } from './clothing-wearables.js';

const source='tools/cubeclysm/page/clothing.js';
const builders={carry,cloak,cloth,coat,device,foot,hand,harness,head,inner,leg,relic,suit,upper,vest};
const aspect={carry:2.5,cloak:4.25,cloth:4.15,coat:4.3,device:2.4,foot:2.72,hand:3,harness:3.28,head:2.65,inner:4,leg:4.68,relic:2.77,suit:5.52,upper:4.46,vest:3.38};
// Full-length displays for garments whose longestSide describes their packed dimensions.
const scale={
  beekeeping_suit:1.17, xedra_artifact_cleansuit:1.22, xedra_artifact_cleansuit_on:1.22,
  fur_blanket:1.57, grass_blanket:1.45, grass_sheet:1.28, sleeping_bag_improvised:.67,
  sleeping_bag_fur:2, sleeping_bag_fur_roll:.63, debug_backpack:.31, artifact_energy_shield:.73,
  tefillin_hand_l:.19,tefillin_hand_r:.19,tefillin_head:.20, chaplet:.215,
  crown_golden:.215,crown_golden_survivor:.215, cardboard_crown:.225,cardboard_crown_loose:.249,
  migo_skin:1.05, dog_tag:.42,art_ring:.024,art_bomorrean:.067,badge_cardboard:.086,altered_badge:.071,
};
const printed=new Set(['device','relic']);
export const CLOTHING = Object.entries(CLOTHING_DATA).flatMap(([family,rows])=>rows.map(([id,name,zh,volume,mm,desc])=>{
  const base=id.toLowerCase().replace(/^(xl|xs)_?/,'').replace(/_(xl|xs)$/,'').replace(/_on$/,'');
  const size=/^xl|_xl$/i.test(id)?1:/^xs|_xs$/i.test(id)?-1:0;
  const state=id.endsWith('_on')||/watch.*music/.test(id);
  return {
    id,source,group:'items',names:{en:name,zh_CN:zh},desc,preciseBounds:true,
    longestSide:scale[id]??(mm?mm/1000:Math.cbrt(volume/1e6)*aspect[family]),
    ppm:printed.has(family)?110:64,
    build(p){
      builders[family](p,{id,base,state,color:colorFor(base),key:identity(id)});
      // The catalog shares its longest dimension between these size variants.
      // Use the proportional width for the fit instead of stretching the longest side.
      if (base.includes('lamellar') || base==='mask_gas' || base.startsWith('tourniquet')) {
        p.root.scale.x *= 1 + size * .12;
      }
    },
  };
}));
