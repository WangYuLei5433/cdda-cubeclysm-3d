import { pile } from './item-kit.js';
import { bevel, cyl, fill, path, shade, top } from './common-loot-kit.js';
import { cutShape, oval, profile } from './item-workshop-kit.js';
import { foodPaint, morsel, dish, drinkSurface, ivory, crust, dark, leaf, tin, productArt, wrapProduct } from './food-finish.js';
import { can } from './item-kit.js';

function meat(p,d){
  const {id}=d;
  const cooked=/smoked|cooked|fried|grill|glazed|tandoori/.test(id);
  const dry=/dry_|jerky|salted|smoked/.test(id);
  const color=/tainted|mutant_bug/.test(id)?0x847d68:cooked?0x9d674e:dry?0x875844:0xb27366;
  const skin=foodPaint(color,'fiber');
  const accent=foodPaint(cooked?0xbe895d:0xd5b496,'fiber');
  if(/fatty_meat/.test(id)){
    for(const [i,z] of [-.142,.112].entries()){
      const outline=[[-.398,z-.105],[-.251,z-.125],[.285,z-.098],[.402,z-.047],[.352,z+.095],[-.305,z+.113]];
      cutShape(p,'pork belly lean layer',outline,.067,foodPaint(0xa46f63,'fiber'),.016+i*.019);
      cutShape(p,'pale fat layer',outline,.033,foodPaint(0xd1ad92,'fiber'),.084+i*.019);
      cutShape(p,'upper cured layer',outline,.041,foodPaint(0xa96d5f,'fiber'),.115+i*.019);
    }
  }else if(id.includes('tallow')){
    bevel(p,'smooth pale block of rendered fat',[-.391,.014,-.221,.39,.173,.221],.022,foodPaint(0xe2d3b8));
  }else if(id==='nl_flesh_powerbox'){
    bevel(p,'unsettling cubic organic block',[-.322,.012,-.322,.322,.649,.322],.018,foodPaint(0x94665d,'fiber'));
  }else if(id==='nether_huntsman_organ'){
    path(p,'leathery tubular form',[[ -.37,.114,-.079],[-.188,.128,-.121],[.022,.146,-.069],[.206,.132,.083],[.351,.068,.145]],.080,foodPaint(0x92746a,'fiber'));
  }else if(id==='large_bone'){
    path(p,'long wide bone shaft',[[-.329,.088,-.058],[-.191,.092,-.051],[.114,.074,.018],[.326,.088,.079]],.063,ivory);
    for(const x of [-.35,.35])for(const z of [-.053,.063])morsel(p,'rounded joint end',[x,.103,z+x*.18],[.112,.106,.095],0xcbbc9a);
  }else if(id==='mutant_bug_hydrogen_sacs'){
    for(const [i,[x,z]] of [[-.24,-.134],[.016,-.176],[.212,-.078],[-.175,.148],[.101,.143],[.311,.146]].entries()){
      morsel(p,'pale translucent-looking sac',[x,.081+i%3*.034,z],[.085,.077,.079],0xa3b5a6);
    }
  }else if(/stomach|lung|brain|sweetbread|offal|innards|organ|nether_huntsman/.test(id)){
    const lung=id.includes('lung'), brain=id.includes('brain');
    if(lung){
      for(const z of [-.153,.153])morsel(p,'separate lung lobe',[.038,.118,z],[.30,.112,.132],skin);
      path(p,'pale bronchial stem',[[-.353,.139,0],[-.21,.152,0],[-.101,.181,.129]],.027,accent);
    }else if(brain){
      for(const z of [-.11,.11]){
        morsel(p,'one rounded folded lobe',[0,.122,z],[.275,.111,.13],skin);
        for(const x of [-.126,.038,.169])path(p,'shallow folded ridge',[[x-.051,.185,z-.058],[x,.207,z-.026],[x+.021,.206,z+.046]],.017,accent);
      }
    }else if(id.includes('stomach')){
      morsel(p,'curved closed casing',[-.016,.123,0],[.342,.115,.224],skin);
      path(p,'curled narrow end',[[.279,.117,0],[.37,.103,.023],[.417,.118,.076]],.041,skin);
    }else for(const [i,[x,z]] of [[-.23,-.098],[.116,-.124],[.278,.014],[-.071,.182],[.139,.187]].entries()){
      morsel(p,'irregular organ cut',[x,.088+(i%2)*.035,z],[.124,.082,.101],shade(color,.85+i*.06));
    }
  }else if(/bacon|jerky|rehydrated_meat/.test(id)){
    for(const z of [-.166,.014,.192]){
      cutShape(p,'long wavy strip',[[-.416,z-.074],[-.208,z-.091],[.051,z-.063],[.287,z-.077],[.419,z-.025],[.408,z+.068],[.183,z+.062],[-.102,z+.091],[-.392,z+.062]],dry?.046:.068,skin,.014);
      path(p,'fine alternating strand',[[-.351,.073,z],[ -.183,.072,z+.027],[.093,.078,z],[.343,.074,z+.023]],.013,accent);
    }
  }else if(/lobster|clam|mollusk|oyster/.test(id)){
    for(const [i,[x,z]] of [[-.235,-.099],[.109,-.187],[.226,.087],[-.126,.168]].entries()){
      const c=/lobster/.test(id)?cooked?0xc48669:0xb58c7b:id.includes('smoked')?0x9b7853:cooked?0xc5ac85:0xbca990;
      const parent=p.group('turned seafood portion',{at:[x,.03,z],rotY:i*.79});
      cutShape(p,'curved seafood meat',[[-.139,-.025],[-.086,-.105],[.067,-.09],[.145,-.031],[.116,.084],[.039,.116],[-.084,.07]],.090,foodPaint(c,'fiber'),.012,[],{parent});
      if(/clam|oyster/.test(id))for(let z2=-.049;z2<.08;z2+=.042)path(p,'ridged shell edge',[[-.109,.081,z2],[-.008,.113,z2+.015],[.096,.076,z2+.017]],.010,dark,{parent});
    }
  }else if(/froglegs|poultry|wings|chicken/.test(id)){
    const crumb=id.includes('wings')?0xb56a49:/fchicken|buttermilk/.test(id)?0xbf8f56:id.includes('tandoori')?0xa86349:color;
    for(const [i,z] of [-.14,.137].entries()){
      const x=i%2*.091;
      morsel(p,'largest part of cut',[x-.13,.133,z],[.201,.12,.125],foodPaint(crumb,'crumb'));
      if(/frogleg/.test(id))path(p,'bent slim frog leg',[[x-.019,.102,z],[x+.131,.083,z+(.09-i*.15)],
        [x+.237,.070,z-.023],[x+.302,.05,z-.041]],.037,foodPaint(crumb,'crumb'));
      else if(!/poultry_(smoked|scrap)/.test(id))path(p,'tapered end of poultry portion',[
        [x-.012,.117,z],[x+.172,.080,z-.016],[x+.242,.074,z-.033]],.049,foodPaint(crumb,'crumb'));
    }
  }else if(/fat|marrow/.test(id)){
    const fatColor=/marrow/.test(id)?0xb9a287:0xd5b78d;
    for(const [x,z] of [[-.213,-.078],[.107,.105],[.243,-.12]])morsel(p,'separate pale fat or marrow',[x,.098,z],[.163,.086,.133],fatColor);
  }else if(id==='meatball_raw'){
    for(const [x,z] of [[-.192,-.103],[.168,-.127],[.012,.167]])morsel(p,'coarse minced ball',[x,.132,z],[.151,.130,.135],skin);
  }else{
    const fish=/fish|lutefisk/.test(id);
    const h=dry?.065:fish?.113:.175;
    const outline=fish?[[-.445,-.104],[-.257,-.239],[.115,-.183],[.444,-.063],[.458,.064],[.191,.161],[-.167,.214],[-.369,.159]]:
      [[-.418,-.157],[-.214,-.292],[.156,-.262],[.414,-.095],[.382,.206],[.114,.268],[-.211,.251],[-.393,.132]];
    cutShape(p,fish?'skin on tapered fillet':'uneven meat portion',outline,h,skin,.017);
    const detail=foodPaint(fish?cooked?0xcba17b:0xb6aa92:/fried_spam/.test(id)?0xae7560:shade(color,1.14),'fiber');
    cutShape(p,'visible cut top',outline.map(([x,z])=>[x*.91,z*.85]),.012,detail,h+.014);
    for(let i=0;i<4;i++){
      const z=(i-1.5)*.062;
      path(p,cooked?'seared cut marks':'meat fiber marks',[[ -.252,h+.026,z],[ -.031,h+.027,z+.032],[.226,h+.024,z-.008]],.009,cooked?dark:accent);
    }
  }
}
function sausage(p,d){
  const caseOnly=d.id.includes('casings');
  const raw=/raw|casings/.test(d.id);
  const paint=foodPaint(caseOnly?0xd2b99b:raw?0xac7167:d.id.includes('blut')?0x70473e:0x9f6249,'fiber');
  if(d.id==='currywurst'){
    dish(p,0xd9ccb8,true);
    for(let i=0;i<6;i++){
      const x=(i%3-1)*.208,z=(Math.floor(i/3)-.5)*.229;
      cyl(p,'cut sausage coin','y',[x,.192,z],.084,.096,11,paint);
      cyl(p,'red sauce coating','y',[x,.245,z],.068,.017,10,foodPaint(0xb05b3e));
    }
    return;
  }
  for(const z of [-.16,.037,.205]){
    path(p,caseOnly?'folded empty casing':'curved cased sausage',[[-.38,.069,z],[-.217,.086,z-.058],[.091,.089,z-.036],[.333,.076,z+.013]],caseOnly?.025:.068,paint);
    if(!caseOnly)morsel(p,'pinched sealed end',[.353,.078,z+.012],[.047,.029,.036],0xb18a73);
  }
}
function snail(p,d){
  const raw=d.id==='snail_garden';
  if(!raw)dish(p,0xc9c1a8,true);
  for(const [x,z] of raw?[[0,0]]:[[-.168,-.116],[.149,-.048],[.026,.177]]){
    const y=raw?0:.121;
    morsel(p,'rounded shell',[x,y+.133,z],[raw?.24:.116,raw?.13:.08,raw?.191:.104],0x886e50,'fiber');
    const whorl=Array.from({length:13},(_,i)=>{
      const t=i*.48,r=(raw?.17:.09)*(1-i*.055);return [x+Math.cos(t)*r,y+(raw?.232:.183),z+Math.sin(t)*r];
    });
    path(p,'shell spiral',whorl,.011,crust);
    if(raw)morsel(p,'snail body and foot',[x+.17,.044,z+.016],[.21,.041,.093],0x8d896b);
  }
}
function wildCritter(p,d){
  const bees=d.id==='swarm_bees';
  for(let i=0;i<(d.id==='earthworm'?1:bees?10:5);i++){
    const a=i*2.4,x=Math.cos(a)*.29,z=Math.sin(a)*.27;
    if(bees){
      morsel(p,'small striped insect',[x,.055+(i%3)*.037,z],[.043,.033,.027],0x9a7745);
      for(const sign of [-1,1])morsel(p,'tiny folded wing',[x,.08+(i%3)*.037,z+sign*.027],[.031,.012,.024],0xbaba9b);
    }else{
      path(p,'curved invertebrate',[ [x-.133,.03,z-.019],[x-.064,.049,z-.076],[x+.028,.049,z-.063],[x+.114,.039,z+.032] ],d.id==='nether_grub'?.041:.023,
        foodPaint(/fried|boiled/.test(d.id)?0x8d6751:0x9c7468,'fiber'));
    }
  }
}
function dessert(p,d){
  const id=d.id;
  const frozen=/snowcone|sundae/.test(id);
  const gelatin=/gelatin/.test(id);
  const cream=/mascarpone|cream|cheese/.test(id);
  const color=id.includes('snowcone')?0x9c718b:id.includes('fruit')?0xb96b70:gelatin?0xb99360:0xe9dbb7;
  profile(p,frozen?'tapered dessert cup':gelatin?'rounded jelly cup':'shallow cream tub',[
    [0,0],[.215,0],[.242,.037],[.333,frozen?.49:.271],[.333,frozen?.51:.283],
    [.307,frozen?.51:.283],[.261,.071],[0,.052],
  ],foodPaint(frozen?0xccbfa9:0xd8cdb0),{sides:16});
  if(id==='sundae_cup'){
    for(const [x,c] of [[-.141,0xe5d6ae],[.141,0x80553e]])morsel(p,'half of two-tone sundae',[x,.51,0],[.166,.095,.248],c);
  }else if(id.startsWith('cottage_cheese')){
    drinkSurface(p,0xdcd3b5,.283,.258);
    for(let i=0;i<22;i++){
      const a=i*2.399,r=.218*Math.sqrt(i/22);
      morsel(p,'loose soft curd in whey',[Math.cos(a)*r,.271+(i%3)*.011,Math.sin(a)*r],
        [.048,.028,.042],i%2?0xf0e5c9:0xe8dbbd,'grain');
    }
  }else if(frozen||cream){
    morsel(p,'soft swirled topping',[0,frozen?.534:.302,0],[.274,.142,.262],color,'crumb');
    morsel(p,'smaller second fold',[.011,frozen?.638:.429,-.025],[.145,.086,.139],shade(color,1.09),'crumb');
  }else drinkSurface(p,color,.283,.264);
  if(/fruit|savory/.test(id))for(const [x,z] of [[-.101,-.076],[.087,-.063],[.071,.121]]){
    morsel(p,'visible fruit or vegetable bits',[x,.305,z],[.061,.033,.047],id.includes('savory')?0x83975a:0xb46d63);
  }
}
function mold(p,d){
  const paint=foodPaint(d.id.startsWith('meat')?0xa27655:0x9f9760);
  profile(p,'set aspic ring',[[.126,.032],[.356,.032],[.399,.059],[.362,.214],[.312,.264],[.123,.264],[.093,.219],[.095,.078],[.126,.032]],paint,{sides:14});
  for(let i=0;i<10;i++){
    const a=i*.628;
    morsel(p,'visible set ingredient',[Math.cos(a)*.222,.257,Math.sin(a)*.222],[.047,.023,.042],i%2?0xc4a474:0x819352);
  }
}
function dairySolid(p,d){
  const tofu=d.id.includes('tofu');
  const cheese=d.id.includes('cheese');
  if(d.id==='cheese_rehydrated'||d.id==='tofu_stirfry'){
    dish(p);
    drinkSurface(p,d.id==='cheese_rehydrated'?0xc7a464:0xb59a60,.343,.152);
    if(tofu)for(const [x,z] of [[-.17,-.12],[.15,-.12],[.005,.16]]){
      bevel(p,'fried tofu cube',[x-.076,.155,z-.071,x+.076,.233,z+.072],.016,ivory);
      morsel(p,'green vegetable garnish',[x,.233,z],[.061,.022,.02],leaf);
    }
  }else if(cheese){
    for(const [x,z] of [[-.134,-.108],[.132,.129]])morsel(p,'smoked cheese ball',[x,.129,z],[.205,.126,.172],0xc4a777);
  }else{
    const blocks=tofu&&d.id!=='dry_tofu'?[-.23,0,.24]:[0];
    for(const x of blocks)bevel(p,tofu?'firm tofu slab':'small wrapped butter pat',
      [x-(blocks.length>1?.098:.38),.013,-.183,x+(blocks.length>1?.106:.382),.174,.182],.023,
      foodPaint(d.id==='tofu_fried'?0xb38f56:tofu?0xd4c6a5:0xe4cf91,'grain'));
  }
}
function candy(p,d){
  const id=d.id;
  if(/grahm/.test(id)){
    for(const [x,z] of [[-.185,-.043],[.205,.078]]){
      bevel(p,'baked cracker', [x-.171,.009,z-.2,x+.171,.067,z+.197],.012,crust);
      for(const a of [-.089,.009,.092])for(const b of [-.124,0,.122])cyl(p,'pressed dot','y',[x+a,.068,z+b],.013,.005,7,dark);
    }
    return;
  }
  const colors=[0xc17670,0xd1ac64,0x8da26d,0x957c9c];
  for(let i=0;i<6;i++){
    const a=i*2.4,r=.293*Math.sqrt(i/6),x=Math.cos(a)*r,z=Math.sin(a)*r;
    const color=id==='marshmallow'?0xe2d7c1:/maple|sugar/.test(id)?0xc69857:colors[i%4];
    if(id==='marshmallow')cyl(p,'soft powdered marshmallow','y',[x,.077,z],.083,.145,12,foodPaint(color,'crumb'));
    else if(id==='maple_candy')cutShape(p,'leaf-shaped maple sweet',[
      [x-.078,z],[x-.053,z-.028],[x-.076,z-.071],[x-.019,z-.041],[x,z-.095],[x+.024,z-.043],[x+.069,z-.069],
      [x+.055,z-.023],[x+.079,z+.012],[x+.033,z+.035],[x+.001,z+.079],[x-.032,z+.033],
    ],.055,foodPaint(color),.025);
    else {
      morsel(p,'shaped chewy sweet',[x,.061,z],[.091,.049,.063],color);
      if(id.includes('gator'))morsel(p,'a raised reptile-shaped head',[x+.077,.062,z-.018],[.039,.040,.039],color);
    }
  }
}
function animalFeed(p,d){
  if(/^(catfood|dogfood)$/.test(d.id)){
    can(p,{r:.291,h:.454,label:wrapProduct(d,'PET FOOD',14),ring:true});
  }else if(d.id==='cattlefodder_medium'){
    pile(p,'loose forage mound',.40,.223,foodPaint(0x8d8050,'fiber'),d.id);
    for(let i=0;i<12;i++){const a=i*2.4;path(p,'dry forage stem',[[Math.cos(a)*.07,.179,Math.sin(a)*.073],[Math.cos(a)*.341,.069,Math.sin(a)*.326]],.013,crust);}
  }else {
    pile(p,'minced meat portion',.37,.184,foodPaint(0xa36c58,'grain'),d.id);
    if(d.id.startsWith('dog'))for(const x of [-.161,0,.154])morsel(p,'mince with greens',[x,.149,.072],[.064,.028,.045],0x889359);
  }
}
function token(p,d) {
  const meal=d.id.startsWith('camp_meal');
  const paint=foodPaint(meal?0x777d56:0x887263);
  cutShape(p,'editor inventory marker',oval(0,0,.36,.36,8),.064,paint,.012);
  top(p,'distinct marker icon',[-.21,-.21,.21,.21],.078,
    (c,x,y,w,h)=>{fill(c,x,y,w,h,0x6e694f);fill(c,x+w*.18,y+h*.426,w*.64,h*.15,0xd3bd85);fill(c,x+w*.425,y+h*.18,w*.15,h*.64,0xd3bd85);});
}
export const foodSpecial={meat,sausage,snail,wildCritter,dessert,mold,dairySolid,candy,animalFeed,token};
