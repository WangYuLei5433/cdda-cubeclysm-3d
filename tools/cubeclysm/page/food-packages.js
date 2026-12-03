import { can, loop } from './item-kit.js';
import { bevel, cyl, front, plasticP, top } from './common-loot-kit.js';
import { profile } from './item-workshop-kit.js';
import { foodPaint, ivory, tin, productArt, morsel, drinkSurface, wrapProduct } from './food-finish.js';

const ceramic=foodPaint(0xdbd1bb);
const honey=0xbd8843;
const shadeOf=(id,color)=>(
  /soy_sauce|coffee|chocolate|rumcola|kalimotxo|rootbeer/.test(id)?0x634832:
  /brandy|whis/.test(id)?0x8b603b:
  /oat|milk|ayran|eggnog|horchata|pina|yogurt|mycus|ghee|sake_unfiltered/.test(id)?0xe0d2ae:
  /blood|bloody|grenadine|marloss|cherry|scarlet|salca|buffalo_sauce/.test(id)?0xa2474c:
  /wine_noir|wine_cabernet|berry|grape|kompot/.test(id)?0x7f465a:
  /^oj_fresh|orangeade|screwdriver|sunrise/.test(id)?0xd79b49:
  /orange|tequila|honey|maple|whis|mead|brandy|beet|sake_koji|pekmez/.test(id)?honey:
  id==='tea_green'?0x9a9c63:
  /tea|kvass/.test(id)?0xa87848:
  /water|gin|sake|vodka|seltzer/.test(id)?0xbdc9bb:color
);

function bottle(p,d) {
  const paint=foodPaint(shadeOf(d.id,d.color));
  const spirit=/whis|brandy|rum$|tequila|triple_sec/.test(d.id);
  const wine=/wine|madeira|sherry|vermouth/.test(d.id);
  const r=spirit?.255:wine?.188:.208;
  if(d.pack==='jug_plastic'){
    bevel(p,'molded capped jug',[-.248,.012,-.190,.248,.65,.19],.081,paint);
    bevel(p,'swept shoulder',[-.221,.54,-.164,.166,.75,.164],.059,paint);
    cyl(p,'ribbed jug cap','y',[-.123,.781,-.032],.079,.047,12,foodPaint(0x647e82));
    loop(p,'carrying handle',[.147,.676,.019],.101,.022,paint,{},12);
    front(p,'jug face label',[-.191,.148,.193,.452],-.191,productArt(d,'BATCH'));
    return;
  }
  const cap=wine?.077:.086, h=wine?.92:.86;
  profile(p,spirit?'shouldered spirit bottle':'capped bottle',[
    [0,0],[r*.87,0],[r,.045],[r,.60],[r*.97,.65],[r*.78,.715],[cap*.89,.754],[cap*.83,h],[0,h],
  ],paint,{sides:spirit?10:16});
  cyl(p,wine?'sealed neck capsule':'ribbed cap','y',[0,h+.016,0],cap,.048,12,foodPaint(/soy|syrup/.test(d.id)?0xa85745:0x626d6e,'fiber'));
  // A short fitted paper wrap follows the bottle rather than floating in front of its corners.
  cyl(p,'printed paper bottle band','y',[0,.295,0],r+.002,.283,spirit?10:16,
    wrapProduct(d,wine?'CELLAR':spirit?'DISTILLED':'BOTTLED',spirit?10:16),{open:true},r+.002,0);
}

function jar(p,d,open=false) {
  const paint=foodPaint(shadeOf(d.id,d.color),'grain');
  const r=/3l|milk_cream/.test(d.id+d.pack)?.278:.288;
  const h=/milk_cream|3l/.test(d.id+d.pack)?.85:.66;
  const neck=r*.89;
  profile(p,'clear preserving jar',[[0,0],[.93*r,0],[r,.046],[r,h-.129],[neck,h-.044],[neck,h],[neck*.88,h],[neck*.88,h-.055],[r*.92,h-.147],[r*.92,.075],[0,.038]],foodPaint(0xb5c7b9),{sides:16,glass:true});
  const chunks=/fruit|pickle|sauerkraut|sake_koji|eggs|acid_soaked|embalmed|curing_roe/.test(d.id);
  const contentHeight=chunks?h-.237:h-.19;
  cyl(p,'distinct contents behind glass','y',[0,contentHeight/2+.048,0],r*.89,contentHeight,16,paint,{glass:chunks});
  if(chunks){
    for(const [x,z,y] of [[0,.112,.192],[.123,-.111,.306],[-.13,-.096,.22],[.029,.10,h-.174],[-.103,.10,.41]]) {
      const color=/pickle|kraut/.test(d.id)?0x8f9e5b:/egg/.test(d.id)?0xede0c0:d.id.includes('acid')?0xab896d:0xbe8872;
      const size=d.id.includes('egg')?[.077,.092,.074]:d.id.includes('acid')?[.115,.045,.092]:[.061,.057,.052];
      morsel(p,'visible preserved piece',[x,y,z],size,color);
    }
  }
  cyl(p,open?'rim with jar left open':'sealed canning band','y',[0,h+.01,0],neck*1.06,.039,16,tin,{open});
  if(!open)top(p,'original lid label',[-.155,-.145,.155,.145],h+.031,productArt(d,'PRESERVE'));
  else drinkSurface(p,shadeOf(d.id,d.color),neck*.90,h-.064,true);
}

function mug(p,d) {
  const paint=foodPaint(/coffee/.test(d.id)?0xc2c8b7:/chocolate/.test(d.id)?0xc6a38a:0xd2c1a3);
  profile(p,'thick-walled handled mug',[
    [0,0],[.209,0],[.231,.038],[.244,.478],[.235,.515],[.205,.515],[.202,.468],[.180,.072],[0,.068],
  ],paint,{sides:16});
  const handle=p.group('upright ear of mug',{at:[.256,.29,0],rotX:Math.PI/2});
  loop(p,'ceramic handle',[0,0,0],.112,.033,paint,{parent:handle},12);
  drinkSurface(p,shadeOf(d.id,0x99704d),.20,.449,/milk|hot_chocolate|mex_chocolate|eggnog/.test(d.id));
}

function cocktail(p,d) {
  const stem=/martini|beeknees|pinacolada/.test(d.id);
  const tall=/gintonic|sunrise|long_island|bloody|screwdriver|rumcola/.test(d.id);
  const r=stem?.288:tall?.18:.225;
  const base=stem?.24:.025, rim=stem?.577:tall?.708:.427;
  if(stem){
    cyl(p,'stemware foot','y',[0,.022,0],.176,.045,16,foodPaint(0xb6c8bd),{glass:true});
    cyl(p,'stem of cocktail glass','y',[0,.159,0],.027,.255,10,foodPaint(0xc6d4cc));
  }
  profile(p,'clear serving glass',[[0,base],[r*.56,base],[r*.64,base+.045],[r,rim],[r*.93,rim],[r*.91,rim-.036],[r*.54,base+.035],[0,base+.032]],foodPaint(0xb6c7bc),{sides:16,glass:true});
  const paint=foodPaint(shadeOf(d.id,d.color));
  profile(p,'visible drink body',[[0,base+.028],[r*.52,base+.028],[r*.82,rim-.095],[0,rim-.095]],paint,{sides:16});
  if(/gintonic|rumcola|sunrise|long_island|screwdriver|martini/.test(d.id)) {
    morsel(p,'citrus or olive garnish',[r*.68,rim-.030,.076],[.071,.025,.061],/martini|gintonic/.test(d.id)?0x859b59:0xd5a655);
  }
}

function pouch(p,d){
  const theme=d.id.startsWith('mre')?'FIELD RATION':d.id.includes('freeze')?'FREEZE DRIED':'PANTRY';
  const paper=foodPaint(d.id.startsWith('mre')?0x82774d:d.color);
  const t=d.ml<60?.119:.173;
  bevel(p,'filled packet belly',[-.43,.02,-.286,.431,t,.286],.051,paper);
  for(const x of [-.436,.418])bevel(p,'pressed seal',[x-.020,.022,-.268,x+.021,.080,.268],.01,paper);
  top(p,'illustrated front and lot mark',[-.35,-.235,.349,.235],t+.002,productArt(d,theme));
}

function carton(p,d){
  const print=foodPaint(d.color);
  const cereal=d.id.startsWith('cereal');
  bevel(p,'printed folded carton',[-.239,0,-.139,.239,.732,.139],.019,print);
  bevel(p,'folded top seam',[-.236,.722,-.07,.237,.796,.07],.015,print);
  if(!cereal)cyl(p,'capped pour spout','y',[.132,.808,-.022],.057,.038,12,ivory);
  front(p,'custom printed front',[-.22,.05,.22,.69],-.141,productArt(d,cereal?'CEREAL':'CARTON'));
  top(p,'top panel',[-.193,-.052,.191,.052],.798,productArt(d,'LOT'));
}

function canned(p,d){
  const drink=d.pack==='can_drink';
  const r=drink?.198:.286,h=drink?.825:.642;
  can(p,{r,h,label:wrapProduct(d,drink?'CHILLED':'CANNED',14)});
  cyl(p,'stamped inset lid panel','y',[0,h-.002,0],r*.87,.007,16,foodPaint(0x979f9e));
  loop(p,'stamped pull ring',[0,h+.009,.021],r*.29,.010,tin,{},12);
  cyl(p,'small lid rivet','y',[0,h+.010,-.043],.019,.009,9,tin);
}

function ferment(p,d){
  const starter=/sourdough|soak.*dandelion|soaked_dandelion/.test(d.id);
  if(starter){
    profile(p,'small uncovered fermenting bowl',[[0,0],[.22,0],[.268,.044],[.337,.245],[.325,.263],[.296,.263],[.241,.065],[0,.048]],ceramic,{sides:16});
    drinkSurface(p,/dandelion/.test(d.id)?0xa99655:0xc6b88d,.293,.204,true);
    return;
  }
  const active=/_active$/.test(d.id);
  const autoSeal=/eggs|pickles|sauerkraut|cream_rising/.test(d.id);
  jar(p,d,(autoSeal&&!active)||/crystallizing_sugar/.test(d.id));
}

function drink(p,d){
  if(d.pack==='can_drink')return canned(p,d);
  if(d.pack==='carton_sealed')return carton(p,d);
  if(d.pack.startsWith('jar'))return jar(p,d);
  if(/coffee|tea|hot_chocolate|mex_chocolate/.test(d.id)&&!d.id.includes('syrup'))return mug(p,d);
  if(d.id==='single_malt_whiskey')return cocktail(p,d);
  if(d.id==='curing_roe'){jar(p,d,true);return;}
  if(/(^|_)blood$|_blood_|animal_blood/.test(d.id)){
    beverageVial(p,d);return;
  }
  bottle(p,d);
}
function beverageVial(p,d){
  const tint=foodPaint(/blood/.test(d.id)?0x85454a:shadeOf(d.id,d.color));
  if(d.pack==='bag_iv'){
    bevel(p,'flat translucent sample pouch',[-.245,.019,-.364,.249,.087,.358],.032,foodPaint(0xc5bcac));
    bevel(p,'filled inner part',[-.221,.058,-.319,.223,.124,.307],.027,tint);
    cyl(p,'sealed bag port','z',[.071,.068,-.384],.044,.10,10,ivory);
    top(p,'small medical sample marking',[-.156,-.12,.153,.145],.128,productArt(d,'SAMPLE'));
    return;
  }
  bevel(p,'sealed sample container',[-.21,.018,-.124,.21,.563,.124],.058,tint);
  cyl(p,'opaque sample cap','y',[0,.566,0],.096,.072,12,ceramic);
  front(p,'small sample marking',[-.152,.216,.151,.429],-.125,productArt(d,'SAMPLE'));
}

export const foodPackages={
  drink, cocktail, ferment,
  preserve(p,d){if(d.pack.startsWith('can')||d.id.startsWith('can_')||d.id.endsWith('_canned'))canned(p,d);else jar(p,d);},
  ration(p,d){if(d.id.startsWith('cereal'))carton(p,d);else pouch(p,d);},
  seasoning(p,d){if(d.id==='gravy_prepared')mug(p,d);else beverageVial(p,d);},
  specimen(p,d){jar(p,d,true);},
};
