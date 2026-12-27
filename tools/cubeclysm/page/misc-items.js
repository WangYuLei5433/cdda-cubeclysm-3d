import { colorFor, identity, shade } from './common-loot-kit.js';
import { TERRAIN } from './terrain.js';
import { ROBOT_ITEMS } from './robot-items.js';
import { MISC_DATA } from './misc-data.js';
import { miscConstructed, wreckBase } from './misc-constructed.js';
import { miscHardware } from './misc-hardware.js';
import { miscHousehold } from './misc-household.js';
import { miscCurios } from './misc-curios.js';

const builders={...miscConstructed,...miscHardware,...miscHousehold,...miscCurios};
const world=new Map(TERRAIN.filter(r=>r.dir==='furniture').map(r=>[r.id,r.build]));
const robotSpans=new Map(ROBOT_ITEMS.map(r=>[r.id,r.longestSide]));
const colors={
  black:0x48464a, white:0xccc7b7, dark_gray:0x565a5b, light_gray:0x9aa4a3,
  brown:0x937254, red:0x9f5c53, light_red:0xbb7c76, green:0x748350,
  light_green:0x8d9d70, blue:0x5e7f9d, light_blue:0x789ba7, cyan:0x6c9697,
  light_cyan:0x8ba8a9, yellow:0xc2a65e, magenta:0xa07995, pink:0xb3869b,
};

const estimates={
  beanbag:.88, piano:1.50, household_water_heater:1.36, household_water_heater_family:1.63,
  exodii_kiln:1.55, plastic_six_dice:.018, plectrum:.032, cannonball_4lb:.077,
  cigar_punch:.072, polaroid_photo:.108, microscope_slide_soil:.076, microscope_slide_water_murky:.076,
  kevlar_harness:.42, nether_huntsman_statuette:.25,
  bodypillow:.58, makeshift_pillow:.49, fishing_hook_bone:.043, skewer_bone:.19,
  godcotrader_accounting_records_clean:.31, godcotrader_accounting_records_dirty:.31, pouch_autoclave:.225,
  arm:.67, arm_zed:.65, leg:.91, leg_zed:.85, pike_pipe:2.30, simple_pike_pipe:2.30,
  arisaka_monopod:.32, arisaka_monopod_deployed:.42, sub2000_folding_mechanism:.11,
  sub2000_folding_mechanism_folded:.075, folding_stock_folded:.19, high_end_folding_stock_folded:.19,
  under_folding_stock_folded:.17, wire_stock_folded:.17, fema_data:.128, petrified_eye:.087,
  pipe_cleaner:.16, coffee_pod:.047, condom_sealed:.057, menstrual_cup:.071,
  stock_none:.12, barrel_small:.17, riv_scope:.20, scout_bipod:.27, scout_bipod_deployed:.30,
  robofac_test_data:.067, wall_wiring:.18, abstract_hair_dye:.084,
  imperfect_doll_arms:.13, imperfect_doll_legs:.14, imperfect_doll_features:.045, imperfect_doll_complete:.26,
  broken_mech_combat:2.45, broken_mech_lifter:2.42, broken_mech_recon:1.72, broken_exodii_quad:1.94,
  broken_exodii_worker:1.28, broken_exodii_sniper_drone:.91, broken_yrax_triakis:.64,
  skull_human_tainted:.21, skull_bovine:.57, skull_equine:.51, skull_moose:.56, skull_moose_tusked:.68,
  skull_bear:.36, skull_feline_small:.091, skull_canis_medium:.23, skull_canis_small:.13,
  skull_cougar:.22, skull_pig:.33, skull_beaver:.14, skull_beaver_huge:.29, skull_rodent:.047,
  skull_rabbit:.080, skull_skunk:.086, skull_raccoon:.107, skull_opossum:.121,
};
// Three-axis references from item definition comments, in X (width), Y (height), Z (depth).
// Display equipment keeps the authored longest side where the reference machine differs.
const applianceDimensions={
  big_portable_fridge:[.578,1.615,.525], big_portable_freezer:[.578,1.615,.525],
  glass_fridge:[.595,1.980,.640], glass_fridge_double:[1.004,1.998,.759],
  heavy_duty_fridge:[.700,2.150,.810], heavy_duty_freezer:[.850,1.030,.750],
  glass_freezer:[.600,1.855,.585], chest_freezer:[1.030,.850,.750],
  display_freezer:[1.855,.850,.680], display_fridge:[.750,.928,.571],
  military_generator:[1.575,.940,.813], compact_ASRG_containment:[.460,.800,.390],
};
const proportions={
  board:2.53, paper:3.55, plant:2.52, cloth:2.4, net:3.9, longTool:3.65,
  optic:2.6, stock:3.41, tube:2.32, conversion:2.99, support:3.25, grip:2.33,
  bayonet:3.5, cable:2.0, wreck:1.95, pouch:2.1, melee:4.2, skull:1.69,
  barding:2.2, incense:3.0, electronics:1.87, rail:2.98, chute:2.88, bowPart:2.5,
};

function scaleFor(id,form,ml,mm){
  if(mm>0) return mm/1000;
  if(form==='symbol') return .12;
  if(estimates[id]) return estimates[id];
  if(form==='wreck'){
    const intact=robotSpans.get(wreckBase(id));
    if(intact) return intact*.96;
  }
  return Math.cbrt((ml||95)/1e6)*(proportions[form]??1.76);
}

// Pole weapons are drawn one unit long: a two-metre one keeps a haft that a hand closes round (about 43 mm).
const poles=/spear|(^|_)pike|javelin|glaive|halberd|goedendag|poleaxe|qiang|pointy_stick|^ji$|scythe_war|lajatang|staff_pipe/;
const heavy={club_wooden_large:.68,club_wooden_large_bolted:.68,club_wooden_large_nails:.68,mace_pipe_large:.72};
function slimFor(id,form,metres){
  if(form!=='melee') return undefined;
  return heavy[id]??(poles.test(id)&&id!=='goedendag_bat'&&metres>1.02?1.02/metres:undefined);
}

export const MISC_ITEMS=MISC_DATA.map(([id,form,en,zh,ml,mm,color,materials,desc])=>{
  const furnishing=form.startsWith('world:');
  const build=furnishing?world.get(form.slice(6)):builders[form];
  if(!build) throw new Error(`Missing miscellaneous model builder for ${id}: ${form}`);
  const key=identity(id);
  const d={id,en,key,materials,color:colors[color] ? shade(colors[color],.96+(key%11)/100) : colorFor(id)};
  return {
    id, group:'items', preciseBounds:true, centerItem:true,
    source:'tools/cubeclysm/page/misc-items.js',
    names:{en,...(zh&&{zh_CN:zh})},desc,longestSide:scaleFor(id,form,ml,mm),
    itemDimensions:applianceDimensions[id],slim:slimFor(id,form,scaleFor(id,form,ml,mm)),
    ppm:furnishing?62:form==='board'?138:ml<1000?95:64,
    build: prop=>build(prop,d),
  };
});
