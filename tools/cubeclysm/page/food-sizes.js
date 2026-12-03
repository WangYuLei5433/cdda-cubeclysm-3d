// Metres. A listed game longest side wins over every art estimate, including defaults for
// container families. Charge volumes describe servings and are never used as bottle capacities.
const specific={
  marloss_berry:.087, mycus_fruit:.091, honey_ant:.072, honeycomb:.126, egg_roach_plague:.086,
  brussels_sprout_stalk:.25, plantain:.212, plantain_cooked:.131, dry_bottle_gourd:.246,
  cattail_rhizome:.198, corn_on_cob:.194, raw_edamame:.104, fiddlehead_raw:.103,
  wild_garlic:.176, dry_garlic:.048, rehydrated_garlic:.058, garlic_roasted:.074,
  raw_dandelion:.145, seaweed:.119, seaweed_pile:.291, kelp_sugar:.251, bladderwrack:.191,
  earthworm:.097, earthworm_dried:.047, snail_garden:.041, swarm_bees:.166,
  onigiri:.086, sashimi:.178, sushi_fishroll:.147, sushi_meatroll:.149,
  gateau_st_honore:.186, religieuse_au_chocolat:.101, baklava:.096, crepe:.171,
  Dana_sourdough_bread:.254, landough_calrisean:.132, milk_cream_jar:.298,
  pumpkin_yeast_bread:.221, pumpkin_muffins:.127, johnnycake:.087, soggy_hardtack:.080,
  coffee_bean:.043, roasted_coffee_bean:.043, almond:.079, pistachio:.069,
  raw_butter:.066, vegan_butter:.091, ghee:.084,
  foodplace_snack_bar:.095, foodplace_food:.137, candy3gator:.097, candy5:.095,
  can_salmon:.087, fish_canned:.090, lobster_canned:.093, canned_liver:.087, canned_heart:.085,
  coconut_water:.155, cereal_fp2:.248, cereal_fp4:.246, energy_drink_atomic:.159,
  grapeade_powder:.093, orangeade_powder:.093, brandied_fruit:.258, kompot:.259,
  acid_soaked_hide:.382, gelatin_extracted:.382, human_brain_embalmed:.172,
  eggnog_spiked:.132, blood:.173, animal_blood:.120, gravy_prepared:.087,
  plain_mead:.260, hopped_mead:.260, spiced_mead:.260, rehydration_drink:.172,
  fermenting_yogurt:.161, fermenting_yogurt_active:.161, brew_soy_sauce:.132, soy_sauce_unstrained:.132,
  hickory_nut_ambrosia:.156, maple_sap:.286, young_yeast:.074,
};

const ranges={
  vegetable:[.066,.266,2.40], fruit:[.070,.202,2.27], nuts:[.051,.157,2.61], grain:[.073,.247,2.79],
  stalk:[.165,.412,3.38], dryLoose:[.044,.213,2.47], honey:[.065,.137,1.76],
  meat:[.054,.266,2.53], sausage:[.075,.195,2.96], animalFeed:[.101,.285,2.34],
  bowl:[.155,.298,3.47], pasta:[.192,.256,3.46], noodle:[.158,.228,3.18],
  breakfast:[.124,.234,3.29], toast:[.103,.141,2.43], pastry:[.076,.254,2.66],
  deliRoll:[.115,.212,2.86], foldedDough:[.108,.253,3.45],
  sandwich:[.107,.254,2.87], fries:[.153,.222,3.22],
  dairySolid:[.065,.182,2.17], dessert:[.070,.143,1.92], mold:[.124,.175,2.51],
  candy:[.062,.142,2.72], snail:[.042,.174,2.83], wildCritter:[.056,.169,2.22],
  token:[.091,.148,1.90], seasoning:[.073,.173,1.95],
};
export function foodSpan(d){
  if(d.mm>0)return d.mm/1000;
  const ref=specific[d.id];
  if(ref)return ref;
  const {form,id,pack,ml}=d;
  if(form==='drink'){
    if(pack==='can_drink')return .122;
    if(pack.startsWith('jar'))return pack.includes('3l')?.260:.139;
    if(/coffee|tea|hot_chocolate|mex_chocolate/.test(id)&&!id.includes('syrup'))return .118;
    if(pack==='jug_plastic')return ml>=500?.211:.164;
    if(/wine|sherry|madeira|vermouth/.test(id))return .294;
    if(/brandy|whis|tequila|triple_sec|^rum$|^gin$/.test(id))return .221;
    if(/syrup|sauce/.test(id))return ml>125?.166:.126;
    return ml>=500?.195:.158;
  }
  if(form==='cocktail')return /gintonic|sunrise|long_island|bloody|screwdriver|rumcola/.test(id)?.157:.119;
  if(form==='preserve')return pack.startsWith('can')||id.startsWith('can_')||id.endsWith('_canned')?.102:.125;
  if(form==='ferment')return /sourdough|dandelion/.test(id)?.141:ml>500?.137:ml>=250?.115:.092;
  if(form==='ration')return ml<100?.124:ml>=250?.194:.161;
  if(form==='specimen')return ml>=10000?.382:.172;
  const [min,max,mult]=ranges[form];
  return Math.min(max,Math.max(min,Math.cbrt(ml/1e6)*mult));
}

export function foodDimensions(d,span){
  if(d.form==='drink'&&d.pack==='can_drink'){
    const diameter=span*(d.id==='energy_drink_atomic'?.42:.541);
    return [diameter,span,diameter];
  }
  if(d.id==='onigiri')return [span,.027,.079];
  if(d.id==='corn_on_cob')return [span,.047,.045];
  if(d.id==='cereal_fp2'||d.id==='cereal_fp4')return [.174,span,.062];
  if(d.id==='coconut_water')return [.063,span,.052];
  if(d.id==='large_bone')return [span,.151,.193];
  if(d.id==='acid_soaked_hide'||d.id==='gelatin_extracted')return [.285,span,.283];
  if(/^(eggs_ferment|pickles_ferment|sauerkraut_ferment|flask_yeast)/.test(d.id))return [.087,span,.087];
  if(/^milk_cream_(jar|rising)/.test(d.id))return [.159,span,.159];
}
