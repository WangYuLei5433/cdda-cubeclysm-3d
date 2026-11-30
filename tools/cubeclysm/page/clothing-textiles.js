import { blob, clothP, denimP, fill, knitP, plasticP, speckle, steelP, woodP } from './item-kit.js';
import { bevel, cyl, front, label, path, shade, top, tube } from './common-loot-kit.js';
import { wear } from './common-loot-wear.js';
import { workshopWear } from './item-workshop-wear.js';
import { cutShape, oval, profile } from './item-workshop-kit.js';
import { dark, edge, gold, leather, metal, patch, slider, stitch, textile, translucent, white } from './clothing-kit.js';

const scarlet=clothP(0x9d4038);
const ochre=clothP(0xb78548);
const blue=clothP(0x4e6585);
const gray=clothP(0x737775);

function material({base,color}) {
  if (/denim|jeans/.test(base)) return denimP(0x52718c);
  if (base.includes('faux_fur')) return textile(base,0xad6f86,'fur');
  if (/fur|art_coat/.test(base)) return textile(base,0x947258,'fur');
  if (/leather|bondage/.test(base)) return plasticP(base.includes('bondage')?0x332d35:0x705041);
  if (/wool|corset|turtleneck/.test(base)) return knitP(color);
  if (/wetsuit|poncho_makeshift|flotation/.test(base)) return plasticP(color);
  return clothP(color);
}

const coatColors={coat_gut:0xc8ad85,coat_lab_xedra_mark:0xe2dfd2,ghost_robe:0xdedbd2,
  ghost_robe_sheet:0xe4e0d7,grim_reaper_robe_faceless:0x38363b,wetsuit_jacket:0x383e49,
  hakama:0x584d69,jacket_ninja:0x37363c,kasaya:0xb97932,samghati:0x925137,
  tunic_rag:0x827567,armor_mercenary_top:0x64674f,altered_jacket:0x446281};

export function coat(p,d) {
  const {base,key}=d, c=coatColors[base]??(base.includes('faux_fur')?0xad6f86:/fur|art_coat/.test(base)?0x947258:base.includes('leather')?0x805b47:d.color);
  const paint=material({...d,color:c}), trim=edge(c);
  const long=/robe|duster|trench|kasaya|samghati|tunic|hakama|lab/.test(base);
  const hem=long?.485:.272, ragged=/rag|grim/.test(base);
  if(base==='ghost_robe_sheet'){
    const outline=[[-.184,-.419],[.142,-.417],[.272,-.23],[.418,.337],[.299,.376],[.196,.329],[.049,.412],[-.11,.351],[-.263,.412],[-.407,.348],[-.252,-.21]];
    cutShape(p,'draped white costume sheet and two open eyes',outline,.039,white,0,[oval(-.079,-.247,.038,.042,8),oval(.078,-.247,.038,.042,8)]);
    for(const x of [-.27,-.16,.18,.273]) stitch(p,'hanging white fold',[[x*.27,.038,-.123],[x*.7,.039,.13],[x,.04,.341]],clothP(0xc6c7c4));
    return;
  }
  if(base==='hakama'){
    cutShape(p,'bound hakama waist',[[ -.165,-.372],[.165,-.372],[.189,-.19],[-.185,-.191]],.052,paint);
    for(const side of [-1,1]){
      const outline=[[.01,-.264],[.17,-.264],[.348,.454],[.072,.467],[.024,.084]].map(([x,z])=>[x*side,z]);
      cutShape(p,'wide pleated hakama leg',outline,.046,paint);
      for(const x of [.101,.164,.232,.288]){
        path(p,'pressed hakama pleat',[[side*x*.43,.052,-.289],[side*x*.68,.055,.089],[side*x,.049,.439]],.007,trim);
      }
    }
    path(p,'broad obi belt',[[-.19,.063,-.309],[0,.066,-.332],[.193,.064,-.305]],.031,trim);
    return;
  }
  const body=[[-.209,-.254],[-.083,-.323],[0,-.255],[.083,-.323],[.209,-.254],[.185,-.075],[long?.302:.223,hem-.014],[.112,hem],[-.109,ragged?hem-.049:hem],[-.25,hem-.019],[-.185,-.075]];
  cutShape(p,'coat body and finished hem',body,.062,paint);
  if(base!=='kasaya') for(const s of [-1,1]){
    const sleeve=[[.158,-.249],[.267,-.26],[.389,.066],[.305,.155],[.214,.003],[.169,-.117]].map(([x,z])=>[s*x,z]);
    cutShape(p,'coat sleeve',sleeve,.057,base==='altered_jacket'?white:paint);
    path(p,'stitched cuff',[[s*.316,.056,.141],[s*.381,.056,.077]],.017,trim);
  }
  if(/ghost_robe|grim|coat_gut/.test(base)){
    const opening=oval(0,-.302,.105,.074,10);
    cutShape(p,'open sewn hood',oval(0,-.326,.157,.175,12),.099,paint,.019,[opening]);
    cutShape(p,'hood binding',oval(0,-.307,.117,.084,10),.021,trim,.113,[opening]);
  } else {
    for(const s of [-1,1]) cutShape(p,'folded lapel',[[s*.066,-.297],[s*.16,-.278],[s*.137,-.147],[s*.025,-.09]],.021,trim,.056);
  }
  if(/kasaya|samghati|jacket_ninja|rag/.test(base)){
    path(p,'overlapping wrap seam',[[-.123,.063,-.261],[.05,.07,-.082],[.186,.067,.101],[.219,.061,hem-.015]],.017,trim);
    if(/ninja|rag/.test(base)) path(p,'knotted waist sash',[[-.185,.067,.016],[.146,.077,.013],[.016,.076,.064],[-.026,.058,.15]],.021,base==='jacket_ninja'?dark:ochre);
    else for(const x of [-.15,.08]) path(p,'seam between dyed panels',[[x*.62,.061,-.135],[x,.065,.176],[x*1.25,.066,hem-.025]],.009,ochre);
  } else if(base!=='ghost_robe'&&base!=='grim_reaper_robe_faceless') slider(p,0,.071,-.217,hem-.034,trim);
  if(/fur|duster|lab|mercenary|jacket/.test(base)) for (const x of [-.137,.137]){
    patch(p,'coat slip pocket',x,.062,.139,.103,.11,trim);
    if(/duster|lab|mercenary/.test(base)) patch(p,'breast pocket',x,.062,-.148,.09,.091,trim);
  }
  if(base==='jacket_ninja') for(const x of [-.366,.366]){
    patch(p,'cotton gauntlet',x,.012,.246,.117,.162,trim);
    stitch(p,'gauntlet binding',[[x-.046,.04,.263],[x+.046,.04,.261]],paint);
  }
  if(base==='coat_gut') for(const x of [-.126,.126]) path(p,'translucent gutskin panel seam',[[x,.065,-.216],[x*.83,.065,.05],[x*1.1,.065,.235]],.007,white);
  if(base==='coat_lab_xedra_mark'){
    cutShape(p,'shielding apron liner',[[.014,-.228],[.197,-.235],[.202,.089],[.273,.414],[.019,.432]],.015,clothP(0xa9b1a9),.065);
    top(p,'XEDRA cloth badge',[.069,-.19,.161,-.119],.084,label(0x5e6b68,'XEDRA',key));
  }
  if(base==='armor_mercenary_top') for(const x of [-.12,.12]) for(const z of [.025,.087,.151]){
    patch(p,'stitched MOLLE webbing',x,.092,z,.163,.032,trim);
  }
  if(base==='altered_jacket'){
    top(p,'fractal school crest',[-.173,-.219,-.069,-.103],.064,(ctx,x,y,w,h)=>{
      fill(ctx,x,y,w,h,0xc1a15a);
      for(let i=0;i<3;i++)for(let j=0;j<3;j++)if(i!==1||j!==1)fill(ctx,x+i*w/3+w*.1,y+j*h/3+h*.1,w*.14,h*.14,0x354862);
    });
  }
}

export function cloak(p,d){
  const {base,state}=d;
  if(base.endsWith('energy_shield')){
    const paint=plasticP(base.startsWith('artifact')?0xa2b1ae:0x749eb4);
    for(const [i,r] of [.31,.39,.48].entries()){
      const points=oval(0,0,r,r*.7,20);
      path(p,'translucent refracted contour',[...points,points[0]].map(([x,z])=>[x,.031+i*.06+z*.32,z]),.013,paint,translucent);
    }
    return;
  }
  if(base==='snuggie'){
    const fleece=knitP(0x9f6d83), seam=edge(0x9f6d83);
    cutShape(p,'full fleece blanket body',[[ -.324,-.416],[.3,-.418],[.353,-.309],[.366,.416],[-.35,.454],[-.367,.37]],.055,fleece);
    for (const s of [-1,1]){
      cutShape(p,'blanket sleeve falling inwards',[[.257,-.356],[.387,-.329],[.236,-.055],[.115,-.037],[.188,-.201]].map(([x,z])=>[x*s,z]),.064,fleece,.041);
      path(p,'open sleeve cuff',[[s*.123,.076,-.046],[s*.205,.088,-.026],[s*.269,.077,-.083]],.018,seam);
    }
    path(p,'linen edge seam',[[-.314,.05,-.24],[-.31,.059,.377],[.306,.057,.378]],.008,seam);
    return;
  }
  const straw=/grass|straw/.test(base), trash=base==='poncho_makeshift', optical=base.startsWith('optical'), holo=base==='holo_cloak';
  const red=base.endsWith('_red'), twoTone=base.startsWith('cloak_vampire');
  const shroud=base.includes('shroud')||base==='art_cloak', hood=/vampire|black|jedi/.test(base), short=/poncho|ruana/.test(base);
  const color=twoTone?(red?0x963d47:0x3a323e):shroud?(base==='highland_shroud'?0x38466c:0xa4977f):
    straw?0x9a8748:/cloak_black|poncho_makeshift/.test(base)?0x3a3941:base==='jedi_cloak'?0x766048:
      base==='cloak_denim'?0x55718a:base==='cape_sci_fi'?0x3c414b:base==='ruana_sci_fi'?0x5e4d68:holo||optical?0x647881:base==='art_robe'?0x685180:d.color;
  const paint=straw?textile(base,color,'straw'):holo||optical||trash?plasticP(color):material({...d,color});
  const end=short?.27:.453;
  const shape=base==='ruana_sci_fi'?[[-.298,-.31],[-.086,-.353],[-.06,.075],[.057,.078],[.107,-.349],[.295,-.274],[.438,.204],[.416,.452],[.141,.371],[-.143,.42],[-.406,.394],[-.434,.254]]:[[-.191,-.288],[-.074,-.354],[.073,-.354],[.205,-.288],[.38,short?-.018:.163],[.445,end-.041],[.287,end+.008],[-.322,end],[-.445,end-.066],[-.377,short?-.025:.149]];
  const neck=oval(0,-.242,.079,.060,12);
  cutShape(p,'draped cloak panel',shape,.038,paint,0,trash?[neck,oval(-.285,-.039,.053,.065),oval(.285,-.039,.053,.065)]:base==='ruana_sci_fi'?[]:[neck]);
  if(base!=='ruana_sci_fi') for(const x of [-.319,-.22,-.115,.106,.22,.315]){
    stitch(p,'drape fold',[[x*.36,.04,-.211],[x*.78,.043,.027],[x,.04,end-.036]],clothP(shade(color,.86)),straw?.016:.007);
  }
  if(hood){
    cutShape(p,'folded hood',oval(0,-.354,.167,.128,12),.07,paint,.026,[oval(0,-.326,.096,.058)]);
    path(p,'hood opening seam',[[-.106,.094,-.363],[0,.101,-.389],[.11,.095,-.36]],.015,twoTone?(red?dark:scarlet):edge(color));
  }
  if(twoTone) for(const s of [-1,1]) path(p,'reversed contrasting cloak lining',[[s*.195,.036,-.277],[s*.322,.035,.037],[s*.415,.038,end-.052]],.022,red?dark:scarlet);
  if(straw) for(let j=0;j<13;j++){
    const x=(j-6)*.058;
    path(p,'overlapping straw tassels',[[x*.63,.038,.02],[x*.94,.052,.213],[x,.035,end-.027+(j%3)*.044]],.014,textile(base+j,shade(color,j%2?.84:1.16),'straw'));
  }
  if(optical||holo) for(const z of [-.084,.057,.199,.338]) for(const x of [-.219,0,.22]) {
    if(holo) cutShape(p,'hexagonal carbide reflector',oval(x,z,.084,.061,6),.012,steelP(0x91a2a1),.039);
    else cyl(p,'optical tile with embedded LED','y',[x,.045,z],.022,.018,8,plasticP(state?0x69cce7:0x445e66),{glow:state});
  }
  if(base==='highland_shroud'){
    const stars=[[-.17,-.12],[.045,-.055],[.018,.075],[.171,.139],[.078,.246],[.242,.307]];
    for(const [x,z] of stars){
      path(p,'silver star stitch',[[x-.022,.042,z],[x+.022,.042,z]],.007,metal);
      path(p,'silver star stitch',[[x,.042,z-.023],[x,.042,z+.022]],.007,metal);
    }
    path(p,'silver constellation thread',stars.map(([x,z])=>[x,.043,z]),.005,metal);
  }
  if(base==='art_cloak'){
    cutShape(p,'faint humanoid impression',[[0,-.119],[.042,-.085],[.037,-.028],[.11,.015],[.126,.174],[.078,.243],[.056,.171],[.035,.386],[-.03,.383],[-.055,.155],[-.116,.225],[-.132,.175],[-.104,.02],[-.039,-.024],[-.048,-.087]],.002,clothP(0x958873),.038);
  }
  if(/cape_sci_fi|ruana_sci_fi/.test(base)){
    for(const [s,z,a] of [[-1,.034,.26],[1,.149,.306],[-1,.263,.38]]){
      cutShape(p,'diagonal metallic woven band',[[s*.12,z-.126],[s*a,z-.015],[s*a,z+.043],[s*.103,z-.064]],.006,s<0?clothP(0xa9b0b1):clothP(0x55567a),.039);
    }
    if(base==='cape_sci_fi') cyl(p,'silver full-moon sigil','y',[0,.048,.064],.088,.014,12,metal);
  }
  if(base==='art_robe'){
    const seal=plasticP(0xb59750);
    cyl(p,'ornate royal seal','y',[0,.044,-.021],.103,.013,14,seal);
    for(const x of [-.028,.028]) for(const z of [-.043,-.004]) cyl(p,'one of four eyes','y',[x,.053,z],.01,.005,7,dark);
    path(p,'gilded border',[[ -.257,.043,end-.04],[0,.047,end-.018],[.287,.043,end-.034]],.012,gold);
  }
}

export function suit(p,d){
  const {base,state,key}=d;
  const dive=base.includes('wetsuit'), mail=base.includes('shark_suit'), antique=base.includes('officer'), bee=base==='beekeeping_suit';
  const hazard=base.includes('cleansuit'), phase=base.includes('phase_immersion_suit'), thermal=base.startsWith('thermal');
  const mesh=base.includes('bodyglove')||base.includes('bodymesh')||base.includes('nomex_suit');
  const short=base.includes('spring'), noSleeves=/sleeveless|ski_bib/.test(base);
  const skeletal=base.includes('skeleton'), prisoner=base==='jumpsuit', nomad=base.startsWith('armor_nomad');
  const bodyColor=base.startsWith('string')?0xac9255:bee?0xe5dfd4:hazard?0xb7ac68:phase?0x77858a:mail?0x7e8b8c:dive?0x3c4654:skeletal?0x333139:base==='mil_flight_suit'?0x7e896c:antique?0x424d47:prisoner?0xb77c50:thermal?0x665b66:base==='bondage_suit'?0x36303a:nomad?0x86765b:d.color;
  const paint=mail?(ctx,x,y,w,h)=>{
    fill(ctx,x,y,w,h,0x68737a);
    const step=Math.max(4,Math.round(Math.min(w,h)*.13));
    for(let j=0;j<h;j+=step)for(let i=j%(step*2)?step/2:0;i<w;i+=step){
      fill(ctx,x+i,y+j,step*.7,1,0xaeb9bd);
      fill(ctx,x+i,y+j+step*.25,1,step*.42,0x879294);
    }
  }:dive||hazard||phase?plasticP(bodyColor):material({...d,color:bodyColor});
  const trim=dive?plasticP(base.includes('sleeveless')?0x567b9a:short?0xb36789:0x557888):edge(bodyColor);
  const h=phase||hazard?.085:dive&&base.includes('thick')?.071:bee||mail?.058:mesh?.027:.043;
  const torso=[[-.179,-.352],[-.084,-.4],[-.036,-.344],[.044,-.345],[.09,-.396],[.179,-.347],[.188,-.257],[.125,-.069],[.15,.05],[0,.1],[-.155,.051],[-.12,-.07],[-.184,-.252]];
  cutShape(p,'one-piece suit body',torso,h,paint);
  for(const s of [-1,1]){
    const hem=short?.226:.467;
    const leg=[[.018,.028],[.144,.013],[.168,.137],[.13,hem],[.044,hem+.016],[.042,.153]].map(([x,z])=>[s*x,z]);
    cutShape(p,'tapered suit leg',leg,h*.96,paint);
    if(!noSleeves){
      const cuff=prisoner?.027:.143, wrist=prisoner?.277:.345;
      cutShape(p,'suit sleeve',[[.145,-.351],[.247,-.338],[wrist+.049,cuff-.065],[wrist,cuff+.023],[.225,-.105],[.168,-.218]].map(([x,z])=>[s*x,z]),h*.92,paint);
      path(p,'wrist binding',[[s*wrist,h*.93,cuff+.01],[s*(wrist+.04),h*.95,cuff-.057]],.012,trim);
    }else path(p,'bound arm opening',[[s*.153,h,-.333],[s*.186,h,-.253],[s*.145,h,-.143]],.011,trim);
    path(p,'leg panel seam',[[s*.11,h,.098],[s*.123,h,.22],[s*.109,h,hem-.028]],.006,trim);
    if(bee||hazard||phase||mesh||thermal){
      path(p,'ankle closure',[[s*.051,h,.432],[s*.126,h,.432]],.013,trim);
      if(hazard||phase||mesh||base.includes('outfit')) bevel(p,'enclosed boot cover',[s*.086-.053,0,.431,s*.086+.053,h+.018,.527],.022,trim);
    }
    if(hazard) blob(p,'oversized sealed rubber glove',[.056,.047,.075],[s*.374,.035,.134],dark,{},4,8);
    if(phase||nomad&&!base.endsWith('_light')||mail){
      for(const [z,w] of [[-.304,.12],[.244,.076],[.348,.071]]){
        const plate=phase?(base.startsWith('string')?gold:metal):mail?steelP(0x788485):clothP(0x9a835c);
        patch(p,phase?'interlocking armor panel':'reinforced wear pad',s*(z<0?.096:.092),h-.004,z,w,.096,plate);
      }
    }
  }
  if(skeletal){
    const bone=clothP(0xdcd8c8);
    blob(p,'closed hood with skull print',[.102,.051,.107],[0,.051,-.452],paint,{},4,10);
    cutShape(p,'printed skull',oval(0,-.471,.067,.064,10),.006,bone,.101,[oval(-.023,-.477,.015,.012),oval(.022,-.477,.015,.012)]);
    for(const s of [-1,1]){
      for (const z of [-.27,-.226,-.181,-.139]) stitch(p,'white rib print',[[0,.047,z],[s*.062,.047,z-.017],[s*.11,.047,z+.008]],bone,.0085);
      stitch(p,'printed shin bone',[[s*.092,.047,.201],[s*.096,.048,.406]],bone,.016);
      stitch(p,'white forearm print',[[s*.225,.048,-.206],[s*.302,.047,.014]],bone,.016);
    }
  } else if(base==='ski_bib_unzipped'){
    cutShape(p,'open ski bib facing',[[0,-.272],[.074,-.319],[.157,-.22],[.103,-.094],[.014,-.167]],.023,trim,h);
    path(p,'open twin zipper rails',[[.094,h+.013,-.291],[.022,h+.013,-.174],[0,h+.013,-.092],[-.083,h+.013,-.269]],.009,metal);
  } else slider(p,0,h+.005,-.326,.028,base==='bondage_suit'?metal:trim);
  if(mail&&base.includes('faraday')) for(const x of [-.139,.139]){
    path(p,'conductive mesh bonding strip',[[x,h+.011,-.242],[x*.86,h+.009,-.063],[x*.86,h+.009,.116],[x*.72,h+.009,.439]],.009,metal);
  }
  if(mail) for(const x of [-.141,.141]) for(const z of [-.237,-.169,-.1]) cyl(p,'chainmail seam fastener','y',[x,h+.001,z],.017,.015,7,metal);
  if(bee) patch(p,'wide chest storage pocket',.075,h,-.188,.109,.107,clothP(0xc6c3b4));
  if(bee) for(const x of [-.162,.162]) path(p,'elastic cuff ties',[[x,h,.04],[x*.95,h+.012,.112],[x*.78,h,.134]],.01,white);
  if(antique||base==='mil_flight_suit'){
    if(antique) for(const side of [-1,1]){
      cutShape(p,'tailored officer lapel',[[-.116,-.348],[-.079,-.375],[-.025,-.262],[-.012,-.178],[-.081,-.234]].map(([x,z])=>[x*side,z]),.013,clothP(0x616b5c),h);
      stitch(p,'uniform trouser piping',[[side*.138,h,.172],[side*.135,h,.292],[side*.12,h,.439]],clothP(0xa38c5f),.007);
    }
    for(const x of [-.14,.14]) patch(p,'embroidered shoulder rank',x,h,-.312,.075,.045,antique?gold:trim);
    for(const [j,c] of [0x9f4c46,0x6b80a3,0xb8a556].entries()) p.box('service ribbon',[-.139+j*.036,h,-.227,-.109+j*.036,h+.012,-.203],clothP(c));
    for(const z of [-.165,-.116,-.062]) cyl(p,'uniform button','y',[0,h+.011,z],.012,.011,8,gold);
  }
  if(base==='bondage_suit') for(const x of [-.12,.12]) slider(p,x,h+.01,.102,.222);
  if(base==='nomad_bodyglove_2') for(const x of [-.119,-.082,.08,.119]) for(const z of [-.272,-.193,-.115]){
    stitch(p,'polymer reinforcing lattice',[[x,h+.003,z],[x+.025,h+.006,z+.045]],metal,.004);
  }
  if(hazard){
    for(const x of [-.084,.084]){
      path(p,'wiring running across sealed joints',[[x,h+.02,-.354],[x*2.5,h+.02,-.21],[x*3.43,h+.017,-.013],[x*4.02,h+.013,.11]],.012,dark);
      path(p,'leg temperature-control wiring',[[x*.79,h+.018,.075],[x*.97,h+.026,.252],[x,h+.019,.393]],.009,dark);
      for(const z of [.146,.278,.396]) patch(p,'joint temperature sensor',x,h+.009,z,.062,.046,paint);
    }
    patch(p,'XEDRA prototype battery compartment',.026,h+.006,-.246,.192,.149,metal);
    top(p,'battery compartment badge',[-.039,-.298,.094,-.198],h+.035,label(0x65706b,'S02a',key));
  }
  if(hazard||phase||thermal||nomad){
    patch(p,'power or seal panel',.088,h,-.137,.084,.079,dark);
    cyl(p,'status light','y',[.092,h+.029,-.139],.013,.009,8,plasticP(state?0x76dbc0:0x526964),{glow:state});
  }
  if(/outfit|cleansuit/.test(base)) cutShape(p,'hood collar',oval(0,-.39,.129,.09),.044,paint,.02,[oval(0,-.405,.09,.052)]);
  if(base.startsWith('string')) top(p,'KÁ electronic control nameplate',[.049,-.171,.126,-.101],h+.031,label(0x685d42,'KÁ',key));
  if(phase) path(p,'thick collar and tube fittings',[[-.1,h,-.369],[-.08,h+.058,-.403],[.083,h+.058,-.403],[.1,h,-.369]],.021,metal);
}

export function leg(p,d){
  const {base}=d;
  const skirt=/skirt|kilt|antarvasa|loincloth/.test(base);
  const c=base.includes('jeans')?0x527695:base.includes('antarvasa')?0x9a5841:base.includes('police')?0x394d66:base.includes('bostonchan')?0x465a8e:base.includes('wetsuit')?0x3e4652:base.includes('grass')?0x8b874c:d.color;
  const paint=material({...d,color:c}), trim=edge(c);
  if(skirt){
    const loin=base.includes('loincloth'), long=base==='antarvasa', h=long?.421:loin?.213:.301;
    const shape=loin?[[-.121,-.139],[.105,-.14],[.186,.071],[.144,.211],[-.067,.258],[-.139,.092]]:
      long?[[-.156,-.39],[.142,-.39],[.341,h-.062],[.07,h],[-.342,h-.056]]:
      [[-.235,-.222],[.235,-.222],[.346,h],[-.33,h]];
    cutShape(p,'lower garment',shape,.049,paint);
    const waistZ=loin?-.132:long?-.319:-.215;
    path(p,'attached waist binding',[[loin?-.35:-.239,.036,waistZ-.03],[0,.055,waistZ],[loin?.36:.239,.039,waistZ-.029]],.024,trim);
    if(!loin) for(const x of [-.24,-.141,-.051,.058,.148,.244]) stitch(p,'pleat or tied fiber',[[x*.56,.05,-.19],[x*.82,.052,.042],[x,.053,h-.02]],trim,base.includes('grass')?.014:.009);
    if(base==='kilt_utility') patch(p,'utility kilt external pocket',.152,.05,.011,.114,.145,trim);
    return;
  }
  const short=base.includes('short'), end=short?.219:.443, armored=/jeans_mod|mercenary/.test(base);
  const thick=armored?.056:base.includes('thin')?.023:.034;
  const loose=base.endsWith('loose');
  const outer=loose?.236:.214;
  cutShape(p,'waist and seat',[[ -.21,-.4],[.21,-.4],[outer,-.202],[.09,-.125],[-.09,-.125],[-outer,-.202]],thick,paint);
  for(const s of [-1,1]){
    cutShape(p,'separate leg panel',[[.024,-.191],[outer,-.211],[short?.214:.149,end],[.045,end-.009]].map(([x,z])=>[s*x,z]),thick,paint);
    stitch(p,'leg seam',[[s*.183,thick,-.19],[s*.153,thick,.04],[s*(short?.183:.133),thick,end-.035]],trim);
    if(armored){
      patch(p,'hard plastic knee pad',s*.116,thick,.203,.123,.104,dark);
      patch(p,base.endsWith('_ch')?'hardened steel leg sheet':'sewn protective sheet',s*.114,thick,.338,.124,.105,base.includes('mercenary')?clothP(0x5e6258):metal);
    }
    if(/technical|mercenary/.test(base)) patch(p,'large cargo flap pocket',s*.143,thick,-.119,.156,.151,trim);
    if(base==='police_breeches') stitch(p,'motor officer stripe',[[s*.195,thick,-.211],[s*.161,thick,.112],[s*.139,thick,.414]],clothP(0x8e9c9e));
  }
  path(p,'waistband',[[-.177,thick,-.367],[0,thick+.008,-.367],[.179,thick,-.367]],loose?.018:.024,trim);
  if(!base.includes('wetsuit')) slider(p,0,thick+.006,-.331,-.19);
}

function apron(p,d){
  const {base}=d;
  const bib=!base.includes('waist'), long=base.includes('long')||base==='altered_apron', z0=bib?-.36:-.20, z1=long?.464:.303;
  const paint=base==='altered_apron'?speckle(base,0x9e929a,[0x839785,0x9a7f96,0xaba58d],.15):clothP(d.color);
  const panel=bib?[[-.149,z0],[.149,z0],[.204,-.139],[.337,.001],[.335,z1],[-.332,z1],[-.341,.002],[-.205,-.139]]:
    [[-.228,z0],[.229,z0],[.328,z1],[-.332,z1]];
  cutShape(p,'full apron panel',panel,.041,paint);
  if(bib) path(p,'neck loop',[[-.13,.024,z0],[-.132,.023,z0-.08],[-.038,.029,z0-.133],[.102,.025,z0-.105],[.135,.023,z0]],.019,paint);
  const anchor=bib?z0+.267:z0+.03, side=bib?.224:.229;
  for(const s of [-1,1]) path(p,'attached waist tie',[[s*side,.027,anchor],[s*.387,.032,anchor-.026],[s*.443,.026,anchor+.065],[s*.358,.025,anchor+.105]],.016,edge(d.color));
  if(base!=='altered_apron') patch(p,'cotton patch pocket',0,.042,.13,.276,.136,edge(d.color));
}

export function upper(p,d){
  const {base,key}=d;
  if(base.includes('apron')) return apron(p,d);
  if(base==='flotation_vest_ms'){
    cutShape(p,'hide flotation vest',[[-.298,-.262],[-.124,-.348],[0,-.18],[.121,-.348],[.299,-.262],[.37,.313],[-.369,.314]],.103,leather);
    for(const x of [-.2,.2]) blob(p,'inflated sewn animal-skin bladder',[.144,.122,.273],[x,.091,-.023],plasticP(0xaa7952),{},5,10);
    for(const z of [-.128,.133]) path(p,'knotted tie cord',[[-.31,.13,z],[-.08,.14,z+.021],[.131,.128,z+.033],[.296,.13,z]],.017,edge(0xa68260));
    return;
  }
  if(/turtleneck|altered_shirt|wetsuit_top|wetsuit_jacket/.test(base)){
    const turtle=/turtleneck/.test(base), water=/wetsuit/.test(base);
    const c=water?0x414c58:base==='altered_shirt'?0x798b63:d.color;
    const short=!turtle&&!base.includes('sleeved')&&!base.includes('jacket');
    const shape=[[-.245,-.284],[-.108,-.324],[-.065,-.236],[.061,-.235],[.118,-.327],[.245,-.284],[.202,.365],[-.202,.365]];
    cutShape(p,'upper garment torso',shape,.05,material({...d,color:c}));
    for(const s of [-1,1]){
      cutShape(p,'attached sleeve',[[.196,-.284],[.264,-.274],[.411,short?-.124:.128],[.327,short?-.057:.198],[.212,-.112]].map(([x,z])=>[x*s,z]),.045,material({...d,color:c}));
      path(p,'sleeve panel seam',[[s*.227,.047,-.251],[s*.317,.048,-.169],[s*.37,.046,short?-.108:.128]],.011,water?clothP(0x617c96):edge(c));
    }
    if(turtle) cutShape(p,'rolled knitted neck',oval(0,-.285,.122,.073),.043,knitP(shade(c,1.13)),.047,[oval(0,-.295,.078,.045)]);
    if(base==='altered_shirt'){
      slider(p,0,.056,-.226,.341,clothP(0x646c5d));
      for(const x of [-.134,.135]) for(const z of [-.139,.015,.17,.278]){
        const j=(key+Math.round((x+z)*70))%2;
        cutShape(p,'printed tropical foliage',[[x-.056,z+.026],[x-.059,z-.019],[x+.016,z-.037],[x+.061,z-.017],[x+.034,z+.012],[x,z+.044]],.001,clothP(j?0xb8a267:0x557f72),.051);
      }
    }
    if(base==='wetsuit_jacket') slider(p,0,.055,-.227,.34);
    return;
  }
  const maid=base.startsWith('maid'), santa=base.startsWith('santa'), ninja=base==='ninja_dress';
  const gown=base==='gown', short=base.includes('short')||ninja, bunny=base==='bunny_suit_playboy', robes=base==='uttarasanga';
  const c=maid?(short?0x383341:0x3e5878):santa?0xa74b47:ninja?0x35323a:bunny?0x453c52:robes?0xb5793a:d.color;
  const paint=material({...d,color:c}), trim=edge(c);
  const hem=gown?.48:robes?.28:short?.224:.371, w=gown?.349:robes?.19:short?.277:.3;
  const lower=bunny?[[.132,.052],[.052,.245],[-.057,.248],[-.131,.051]]:[[w,hem-.036],[w*.65,hem],[-w*.74,hem],[-w,hem-.029]];
  const bodice=[[-.162,-.294],[-.074,-.338],[0,bunny?-.244:-.274],[.076,-.339],[.16,-.294],[.159,-.161],[.111,-.074],...lower,[-.111,-.071],[-.158,-.164]];
  cutShape(p,bunny?'shiny fitted costume bodice':'fitted bodice and skirt',bodice,.047,bunny?plasticP(c):paint);
  if(!bunny&&!robes) for(const x of [-.21,-.103,.099,.21]) stitch(p,'fold in skirt',[[x*.33,.05,-.042],[x*.64,.052,hem*.46],[x,.051,hem-.023]],trim);
  if(base.includes('sleeved')||santa&&!short||maid||ninja) for(const s of [-1,1]) {
    const end=short||maid?-.12:.025;
    cutShape(p,'dress sleeve',[[s*.143,-.293],[s*.224,-.276],[s*.326,end],[s*.246,end+.068],[s*.151,-.167]],.044,paint);
    if(maid||santa) path(p,'bright sleeve trim',[[s*.251,.048,end+.048],[s*.315,.049,end+.008]],.016,white);
  }
  if(santa||maid){
    path(p,'frilled white hem',[[-w+.016,.049,hem-.036],[-w*.64,.049,hem-.013],[w*.65,.049,hem-.013],[w-.017,.049,hem-.038]],.019,white);
    if(maid){
      cutShape(p,'white bib and frilled apron',[[-.071,-.279],[.069,-.279],[.119,-.089],[.205,hem-.07],[.15,hem-.04],[-.167,hem-.044],[-.204,hem-.073],[-.12,-.083]],.012,white,.045);
      path(p,'apron sash',[[-.141,.059,-.069],[.143,.059,-.072]],.014,white);
    }
  }
  if(ninja){
    path(p,'red diagonal sash',[[-.135,.051,-.284],[.091,.053,-.092],[.222,.052,.147]],.017,scarlet);
    path(p,'embroidered dragon curl',[[.043,.052,.119],[-.048,.053,.124],[-.069,.052,.071],[.026,.053,.024],[.075,.052,.055],[.031,.053,.074]],.01,gold);
  }
  if(gown) for(const x of [-.071,.075]) stitch(p,'satin beadwork seam',[[x,.051,-.263],[x*.6,.051,-.12],[x*.82,.05,-.073]],gold,.007);
}

export function inner(p,d){
  const {base}=d;
  if(base.includes('corset')) return workshopWear.corset(p,{...d,id:base.includes('waist')?'corset_waist':'corset'});
  const paint=material(d), trim=edge(d.color);
  if(base.includes('warmer')){
    const wide=base.includes('xlf')||base.includes('furs');
    for(const x of [-.214,.214]){
      const parent=p.group('worn sleeve opening',{at:[x,.15,-.375],rotX:Math.PI/2});
      const r=wide?.151:.113;
      profile(p,'long open knitted tube',[[r*.81,0],[r,0],[r*.94,.09],[r*.82,.58],[r,.72],[r*.79,.72],[r*.72,.58],[r*.77,.09],[r*.81,0]],paint,{parent,sides:12});
      for(const z of [-.29,.263]) path(p,'elastic sleeve rib',[[x-r*.75,.243,z],[x,.271,z],[x+r*.75,.242,z]],.012,trim);
    }
    return;
  }
  if(base.includes('wrap')){
    const belly=base.startsWith('belly'), z=belly?.154:.23;
    for(let j=0;j<3;j++){
      const x=(j-1)*.033,y=j*.022,shift=(j-1)*.092;
      cutShape(p,'overlapping wrap swatch',[[x-.395,shift-z],[x+.344,shift-z-.018],[x+.361,shift+z],[x-.333,shift+z+.022]],.036,paint,y);
    }
    path(p,'tied end of the wrap',[[.251,.081,-.073],[.396,.067,-.051],[.446,.047,.064],[.371,.048,.019]],.014,trim);
    return;
  }
  if(/binder|undertop/.test(base)){
    cutShape(p,'sleeveless support top',[[ -.295,-.28],[-.169,-.389],[-.078,-.413],[-.058,-.238],[.06,-.238],[.078,-.41],[.169,-.384],[.287,-.282],[.2,-.081],[.24,.3],[-.24,.3],[-.2,-.081]],.049,paint);
    path(p,'wide support hem',[[-.238,.048,.278],[.238,.048,.278]],.015,trim);
    return;
  }
  if(base==='boy_shorts'||base==='boxer_briefs'){
    const hem=base==='boxer_briefs'?.285:.178;
    cutShape(p,'briefs with two leg openings',[[-.35,-.269],[.349,-.269],[.322,hem],[.093,hem],[0,.091],[-.091,hem],[-.32,hem]],.042,paint);
    path(p,'elastic waist',[[-.338,.046,-.242],[.335,.046,-.242]],.02,trim);
    if(base==='boxer_briefs') stitch(p,'stitched fly',[[.058,.047,-.161],[-.039,.048,-.059],[.018,.047,.077]],trim);
    return;
  }
  if(base==='sports_bra'){
    cutShape(p,'single nylon sports bra front',[[ -.357,-.224],[-.208,-.334],[-.123,-.333],[-.099,-.147],[.098,-.147],[.124,-.331],[.208,-.331],[.357,-.221],[.285,.171],[-.286,.17]],.056,plasticP(d.color));
    path(p,'long elastic underband',[[-.287,.049,.147],[0,.055,.16],[.284,.049,.146]],.024,trim);
    return;
  }
  return wear.intimates(p,d);
}

export function cloth(p,d){
  const {base,state}=d;
  const roll=base.endsWith('_roll')||base==='sleeping_bag_improvised', bag=base.includes('sleeping_bag'), green=base.includes('grass');
  const fur=base.includes('fur'), foam=base.includes('electric'), metallic=base.includes('robofac');
  const col=fur?0x977759:green?0x8c8057:foam?0x8c7774:metallic?0x7f8b91:bag?0x505c4b:0x617f85;
  const paint=fur?textile(base,col,'fur'):green?textile(base,col,'straw'):clothP(col);
  const seam=edge(col);
  if(roll){
    cyl(p,'rolled sleeping bag','x',[0,.222,0],.217,.775,14,paint);
    for(const radius of [.071,.13,.187]) cyl(p,'visible spiral layers in the roll','x',[.389,.222,0],radius,.012,14,
      radius===.13?seam:fur?textile(base,0xb08e6c,'fur'):textile(base,0x97895d,'straw'),{open:true});
    if(!fur) for(const [a,z] of [[.19,-.09],[.28,.066],[.31,-.13]]) path(p,'dry plant fiber at the rolled edge',[[.372,a,z],[.443,a+.035,z+.04]],.006,woodP(0x999060));
    for(const x of [-.235,.235]) cyl(p,'rolled carrying compression strap','x',[x,.222,0],.224,.049,14,seam,{open:true});
    path(p,'carry loop',[[-.217,.415,-.006],[-.11,.471,-.013],[.102,.471,-.012],[.207,.413,-.006]],.022,seam);
    return;
  }
  const z=bag?.45:base.includes('sheet')?.308:.326;
  const outline=[[-.284,-z],[.261,-z-.013],[.333,-z+.1],[.313,z-.045],[.229,z],[-.283,z+.01],[-.339,z-.063],[-.32,-z+.051]];
  cutShape(p,bag?'unrolled sleep sack':'shaped blanket',outline,bag?.083:.045,paint);
  if(bag){
    cutShape(p,'folded bag opening',[[ -.281,-z+.034],[.252,-z+.014],[.307,-z+.157],[.227,-z+.204],[-.217,-z+.166]],.045,fur?textile('lining',0xb4916e,'fur'):clothP(0x827762),.077);
    path(p,'long bag zipper',[[.26,.084,-z+.104],[.297,.086,.092],[.267,.086,z-.048]],.012,metal);
  } else for(const a of [-.196,-.091,.012,.113,.211]) stitch(p,green?'crosswise woven thread':'stitched quilt channel',
    [[-.294,.046,a],[0,.05,a+.008],[.295,.046,a-.013]],seam,.01);
  if(foam){
    patch(p,'heated blanket controller',.282,.048,.176,.121,.133,dark);
    cyl(p,'active heating status','y',[.282,.08,.169],.019,.01,9,plasticP(0xda8963),{glow:state});
  }
  if(metallic) path(p,'reflective liner seam',[[-.218,.047,-.261],[.231,.048,-.244],[.219,.047,.247],[-.231,.048,.271]],.011,metal);
}
