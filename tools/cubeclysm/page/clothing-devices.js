import { blob, clothP, fill, plasticP, steelP, woodP } from './item-kit.js';
import { bevel, cyl, front, label, path, top, tube, V } from './common-loot-kit.js';
import { marketWear } from './item-market-wear.js';
import { cutShape, oval, profile } from './item-workshop-kit.js';
import { buckle, dark, glass, gold, leather, metal, patch, ring, stitch, translucent, white, wood } from './clothing-kit.js';

const sage=plasticP(0x646e5d);
const ochre=plasticP(0xc19255);
const red=plasticP(0xa05b50);
const teal=plasticP(0x57958a);
const pale=plasticP(0xc5c2a9);

function loop(p,name,x,y,z,rx,rz,paint,width=.024){
  const q=oval(x,z,rx,rz,18);
  path(p,name,[...q,q[0]].map(([a,b])=>[a,y,b]),width,paint);
}
function indicator(p,x,y,z,enabled,tone=0x71cca9){
  cyl(p,'indicator status diode','y',[x,y,z],.019,.017,9,plasticP(enabled?tone:0x515957),{glow:enabled});
}
function sceneStamp(scene){
  return (ctx,x,y,w,h)=>{
    fill(ctx,x,y,w,h,0x767989);
    for(const [i,v] of [.31,.54,.69,.84].entries()) fill(ctx,x,y+h*v,w,h*(.18-i*.015),[0x969895,0xb3ada3,0xa5a19e,0x7b8083][i]);
    for(const [a,b,d] of [[.2,.34,.16],[.45,.23,.2],[.72,.43,.25],[.81,.37,.18]]){
      ctx.fillStyle=a<.5?'#535d6a':'#636775';
      ctx.beginPath();ctx.moveTo(x+w*(a-d),y+h*.62);ctx.lineTo(x+w*a,y+h*b);ctx.lineTo(x+w*(a+d),y+h*.61);ctx.fill();
    }
    for(const x0 of [.27,.45,.58,.74]) fill(ctx,x+w*x0,y+h*.56,w*.032,h*.145,0x494b59);
  };
}

export function relic(p,d){
  const {base,key}=d;
  if(base==='art_bomorrean'){
    for(const [x,z,a] of [[-.229,-.019,.64],[0,.052,-.53],[.23,-.008,.51]]){
      const parent=p.group('interlocking angled ring',{at:[x,.147,z],rotZ:a});
      profile(p,'hollow ring',[[.145,0],[.185,0],[.202,.03],[.189,.066],[.145,.067],[.145,0]],steelP(x<0?0x898786:x>0?0x998258:0x817083),{parent,sides:15,scale:[1,.84]});
    }
    return;
  }
  if(base==='art_ring'){
    ring(p,'open gold finger band',0,0,.089,.309,.27,gold,{h:.094,wall:.22});
    cyl(p,'inset amber bezel','y',[0,.092,-.167],.174,.058,13,gold);
    blob(p,'polished warm amber cabochon',[.165,.074,.156],[0,.136,-.17],plasticP(0xc79150),translucent,5,12);
    const points=Array.from({length:16},(_,i)=>{const a=i*Math.PI/3.3,r=.013+i*.008;return [Math.cos(a)*r,.15,-.17+Math.sin(a)*r];});
    path(p,'worm curled in the amber',points,.014,leather);
    return;
  }
  if(base.startsWith('tefillin')){
    const left=base.endsWith('_l'), head=base.endsWith('head'), sign=left?-1:1;
    const x=head?0:sign*.207;
    loop(p,'coiled black leather strap',0,.028,0,.388,head?.308:.242,dark,.021);
    if(!head)loop(p,'additional arm winding',0,.061,-.008,.327,.21,dark,.019);
    bevel(p,'square wood compartment', [x-.148,0,-.211,x+.148,.193,.076],.018,woodP(0x3e3738));
    bevel(p,'square compartment base',[x-.183,.025,-.24,x+.185,.075,.113],.007,dark);
    for(const z of [-.19,-.137,-.08]) patch(p,'pressed box seam',x,.185,z,.254,.015,dark);
    return;
  }
  if(base==='dog_tag'||base==='highland_medallion'){
    const tags=base==='dog_tag',paint=tags?metal:gold;
    loop(p,'beaded pendant chain',0,.028,-.142,.349,.251,paint,.014);
    for(const x of tags?[-.121,.114]:[0]){
      cutShape(p,tags?'oval identification tag':'small gold pendant',oval(x,.218,tags?.108:.159,tags?.188:.155,14),.037,paint,.012,[oval(x,.081,.025,.028,8)]);
      if(tags) top(p,'stamped identification rows',[x-.074,.129,x+.073,.29],.05,label(0x7e8c8b,'ID',key));
      else ring(p,'medallion raised lip',x,.051,.218,.14,.136,gold,{h:.015});
    }
    return;
  }
  if(base==='altered_badge'){
    cutShape(p,'gold shield badge',[[ -.295,-.31],[.296,-.309],[.271,.112],[0,.362],[-.263,.103]],.07,gold);
    for(const x of [-.141,0,.141]){
      blob(p,'blank relief head',[.031,.018,.033],[x,.082,-.097],gold,{},4,8);
      path(p,'long faceless figure',[[x,.082,-.07],[x,.086,.027],[x-.025,.082,.106]],.013,gold);
    }
    for(let j=0;j<4;j++)stitch(p,'scraped out lettering',[[-.189,.071,.131+j*.035],[-.032,.074,.147+j*.032],[.192,.072,.14+j*.032]],dark,.006);
    return;
  }
  bevel(p,'framed landscape miniature',[-.414,0,-.276,.414,.064,.276],.017,wood);
  top(p,'mountains fog and ruins painting',[-.379,-.24,.382,.241],.065,sceneStamp());
}

function watch(p,d){
  const {base,state,key}=d, exo=base.startsWith('exodii'), rad=base==='rad_monitor', adv=base.includes('adv');
  loop(p,'adjustable wrist band',0,.041,.05,.282,.373,exo?leather:dark,exo?.047:.038);
  const paint=exo?steelP(0x859377):adv?metal:sage;
  bevel(p,'wrist electronics housing',[-.292,.057,-.278,.292,.232,.168],exo?.044:.065,paint);
  bevel(p,'recessed display',[-.222,.187,-.215,.194,.242,.097],.02,dark);
  const screen=exo?'EXODII':rad?'RAD': 'MUSIC';
  top(p,'status display and mode',[-.183,-.178,.149,.071],.243,label(state?0x438277:0x414c4e,screen,key),{glow:state});
  for(const z of [-.16,-.066,.028]) patch(p,'side navigation button',.302,.123,z,.038,.047,metal);
  indicator(p,.224,.237,.05,state);
}
function earKit(p,d){
  const {base,state}=d, comm=base.includes('phase_immersion'), pat=base.startsWith('pat_ear'), wax=base.startsWith('makeshift');
  if(comm){
    path(p,'padded headset arch',[[-.337,.108,.135],[-.321,.256,-.068],[-.156,.332,-.234],[.143,.331,-.232],[.315,.261,-.077],[.34,.113,.149]],.039,sage);
    for(const x of [-.324,.324]) {
      blob(p,'noise suppressing ear cup',[.096,.123,.152],[x,.119,.118],dark,{},4,10);
      cyl(p,'ear cup communications panel','x',[x*1.133,.125,.114],.077,.032,10,metal);
    }
    for(const x of [-.211,-.064,.066,.217]){
      cyl(p,'one of four panoramic vision tubes','z',[x,.193,-.24],.058,.22,12,dark);
      cyl(p,'optical receiver','z',[x,.193,-.354],.043,.02,10,state?teal:glass,{glow:state});
    }
    path(p,'headset microphone boom',[[.331,.132,.116],[.369,.074,.006],[.3,.061,-.126],[.13,.07,-.161]],.018,metal);
    blob(p,'microphone pickup',[.044,.029,.032],[.121,.071,-.162],dark,{},4,8);
    return;
  }
  if(pat){
    blob(p,'single transponder earpiece',[.11,.083,.101],[-.268,.081,-.126],dark,{},4,10);
    bevel(p,'inline radio transponder',[-.137,0,-.102,.137,.141,.201],.037,metal);
    path(p,'radio earpiece cable',[[-.231,.037,-.117],[-.194,.038,-.201],[-.069,.034,-.19],[-.029,.04,-.096]],.016,dark);
    for(const z of [.019,.151])path(p,'AR connector cable',[[.127,.051,z],[.216,.034,z+.025],[.307,.028,z+.017],[.417,.035,z-.025]],.012,dark);
    indicator(p,.04,.145,.122,state);
    return;
  }
  const trim=clothP(wax?0xb09b76:0x546e85);
  path(p,'two ear plugs joined by cord',[[-.296,.055,.027],[-.244,.043,.182],[.015,.029,.307],[.233,.041,.201],[.298,.05,.035]],.019,trim);
  for(const x of [-.292,.292]) {
    blob(p,wax?'shaped wax lump':'industrial earplug',[.089,.074,.113],[x,.067,state?-.018:-.095],wax?ochre:red,{},4,10);
    if(!wax)cyl(p,'narrow in-ear segment','z',[x,.067,-.118],.043,.122,10,ochre);
  }
}
function boxDevice(p,d){
  const {base,key}=d, station=base.includes('weather_station'), hub=base.startsWith('robofac'), seismo=!station;
  const paint=hub?plasticP(0x957862):dark, trim=hub?pale:metal;
  bevel(p,'deployable instrument case',[-.395,0,-.282,.396,.176,.282],.035,paint);
  const lid=p.group('opened retaining lid',{at:[0,.16,.26],rotX:-1.08});
  bevel(p,'rigid case lid',[-.397,0,-.021,.399,.069,.523],.035,trim,{parent:lid});
  for(const x of [-.24,.24]) {
    cyl(p,'briefcase hinge','x',[x,.177,.26],.027,.091,9,metal);
    patch(p,'front retention clasp',x,.117,-.273,.074,.043,metal);
  }
  path(p,'front handle',[[-.123,.085,-.295],[-.096,.083,-.392],[.094,.083,-.391],[.127,.085,-.295]],.027,dark);
  if(seismo){
    cyl(p,'recording drum','x',[.052,.243,.005],.099,.452,14,pale);
    path(p,'recording stylus',[[.279,.155,.014],[.223,.281,-.086],[.06,.337,-.028],[-.057,.331,-.03]],.014,metal);
    for(const x of [-.232,.295]) cyl(p,'drum axle collar','x',[x,.245,.006],.06,.059,10,metal);
  }else {
    bevel(p,'weather analyzer console',[-.329,.169,-.21,.047,.228,.19],.022,dark);
    top(p,'analyzer status screen',[-.29,-.163,.013,.027],.229,label(hub?0x697d64:0x486a73,hub?'HEW-NRE':'XEDRA',key));
    cyl(p,'extendable sensor pole','y',[.201,.363,.092],.027,.434,10,metal);
    for(const [j,[x,z]] of oval(.201,.092,.133,.106,3).entries()){
      tube(p,'instrument wind vane arm',V(.201,.552,.092),V(x,.552,z),.013,.013,6,metal);
      blob(p,'wind sensor cup',[.046,.035,.041],[x,.551,z],trim,{},4,8);
      patch(p,'removable sensor housing',.187,.166,-.159+j*.084,.135,.057,hub?pale:sage);
    }
  }
  front(p,'stencil on field case',[-.293,.061,.278,.139],-.283,label(hub?0x85736c:0x58636d,hub?'HUB 01':'XEDRA',key));
}

export function device(p,d){
  const {base,key,state}=d;
  if(/watch|wrist_computer|rad_monitor/.test(base)) return watch(p,d);
  if(/ear_plug|earpiece|_cca/.test(base)) return earKit(p,d);
  if(/weather_station|seismograph/.test(base)) return boxDevice(p,d);
  if(/splint|tourniquet|flashlight_mount/.test(base)){
    const splint=base.includes('splint'), mount=base.includes('mount');
    const leg=base.includes('leg')||base.includes('lower'), r=splint?.141:mount?.217:leg?.298:.24;
    if(splint){
      const end=leg?.433:.328;
      cutShape(p,'open curved padded splint',[[ -.208,-end],[-.10,-end-.018],[.14,-end+.016],[.219,-end+.092],[.193,end],[-.186,end]],.069,white);
      for (const x of [-.149,.15])bevel(p,'rigid splint side slat',[x-.036,.059,-end+.025,x+.035,.121,end-.026],.016,metal);
      for(const z of [-end*.75,0,end*.69]){
        path(p,'wide fastening strap',[[ -.21,.038,z],[-.167,.095,z],[0,.116,z],[.173,.095,z],[.222,.043,z]],.026,clothP(0x746957));
        buckle(p,.079,.138,z,.047);
      }
    }else{
      loop(p,'closed flexible band',0,.04,0,r,.306,dark,leg?.045:.032);
      buckle(p,r-.047,.04,.12);
      if(mount) ring(p,'empty cylindrical flashlight cradle',0,.071,0,.134,.201,metal,{h:.086,wall:.36});
      else {
        cutShape(p,'strap base supporting adjustment bar',[[ -.123,-.306],[.139,-.306],[.166,-.203],[-.136,-.203]],.036,dark,.032);
        path(p,'seated twist bar',[[-.189,.094,-.241],[.184,.095,-.259]],.023,metal);
        patch(p,'locking tab',.128,.055,-.247,.148,.095,red);
      }
    }
    return;
  }
  if(base.includes('papr_blower')||base==='basic_papr_belt'){
    const tri=base.startsWith('military'), narrow=base.startsWith('molle'), depth=narrow?.12:.218;
    const outer=tri?[[0,-.355],[.176,-.183],[.332,.22],[.282,.294],[-.286,.287],[-.331,.211],[-.174,-.179]]:
      [[-.395,-depth],[.392,-depth],[.358,depth],[-.349,depth]];
    cutShape(p,'vented respirator blower housing',outer,tri?.162:narrow?.102:.149,tri?sage:dark);
    for(const x of [-.202,-.103,0,.106,.201]){
      patch(p,'raised respirator housing vent',x,tri?.148:narrow?.092:.144,.091,.067,.094,metal);
    }
    loop(p,tri?'back-mounted harness':'flexible belt',0,.036,0,.416,.303,narrow?sage:dark,.025);
    path(p,'attached air hose',[[.183,.095,-.107],[.306,.056,-.191],[.433,.045,-.092],[.411,.046,.141],[.345,.058,.204]],.034,plasticP(0x505753));
    indicator(p,-.236,tri?.171:narrow?.112:.158,.033,true);
    return;
  }
  if(base.startsWith('scuba_regulator')) return marketWear.face(p,{...d,id:'scuba_regulator'});
  if(base==='makeshift_stethoscope'){
    const cord=plasticP(0x5b6e6a);
    path(p,'forked stethoscope tube',[[ -.276,.052,-.32],[-.367,.043,-.194],[-.272,.032,-.005],[0,.05,.075],[.229,.04,-.006],[.347,.041,-.194],[.243,.051,-.315]],.024,cord);
    for(const x of [-.264,.243]) blob(p,'earpiece',[.051,.041,.073],[x,.055,-.321],dark,{},4,8);
    path(p,'main long tube',[[0,.048,.071],[.131,.034,.162],[.055,.031,.311],[-.142,.03,.357]],.032,cord);
    cyl(p,'flat improvised chestpiece','y',[-.201,.045,.349],.104,.09,14,metal);
    return;
  }
  if(/wearable_(big_light|light)/.test(base)){
    const big=base.includes('big'), w=big?.281:.192;
    loop(p,'elastic adjustable headband',0,.038,.051,.399,.292,dark,big?.041:.024);
    bevel(p,'heavy-duty headlamp shell',[-w,.029,-.327,w,.203,-.086],.038,big?ochre:metal);
    for(const x of big?[-.11,.11]:[0]){
      cyl(p,'LED lamp lens housing','z',[x,.112,-.33],big?.094:.071,.107,12,dark);
      cyl(p,'LED lamp front lens','z',[x,.113,-.387],big?.068:.055,.018,12,plasticP(state?0xf0d990:0x899a8f),{glow:state});
    }
    buckle(p,.317,.039,.136);
    return;
  }
  if(base.startsWith('wearable_camera')){
    const pro=base.endsWith('_pro');
    const h=pro?.288:.2;
    loop(p,'camera neck strap',0,.035,.015,.415,.359,clothP(0x5c594e),.021);
    bevel(p,'camera housing',[-.349,0,-.162,.339,h,.183],.044,dark);
    const r=pro?.174:.094;
    for(const [j,z] of (pro?[-.148,-.223,-.342]:[-.151,-.201]).entries()){
      cyl(p,'telescoping lens barrel','z',[.027,h*.53,z],r*(1-j*.10),pro?.133:.074,14,steelP(j%2?0x7d8281:0x5c6367));
    }
    cyl(p,'dark optical glass','z',[.027,h*.53,pro?-.422:-.245],r*.67,.022,14,glass);
    bevel(p,'optical viewfinder',[-.177,h-.008,-.099,.041,h+.076,.098],.031,dark);
    front(p,'small flash window',[-.229,h*.61,-.124,h*.83],-.164,label(0x929186,'',key));
    top(p,'back LCD monitor',[-.242,-.004,.16,.142],h+.001,label(0x5f7372,'PHOTO',key));
    return;
  }
  if(base.includes('rx11')||base.includes('rx12')){
    loop(p,'wearable injector band',0,.031,.052,.346,.329,dark,.025);
    bevel(p,'fictional injector control housing',[-.299,.026,-.205,.318,.185,.186],.037,base.includes('rx11')?metal:sage);
    cyl(p,'opaque dose cartridge','x',[.03,.154,-.103],.049,.429,10,pale);
    patch(p,'actuator panel',.078,.179,.066,.221,.144,dark);
    top(p,'commercial name on casing',[-.241,-.002,-.053,.146],.187,label(0x6b7772,base.includes('rx11')?'RX11':'RX12',key));
    return;
  }
  if(base==='migo_skin'||base==='migo_skin_off'){
    const spread=base==='migo_skin', paint=plasticP(0x78685c);
    if(spread){
      const liquid=plasticP(0x939679);
      const outline=[[-.127,-.291],[-.211,-.252],[-.397,-.03],[-.448,.122],[-.319,.136],[-.226,.065],[-.134,.003],[-.158,.159],[-.248,.389],[-.158,.462],[-.067,.34],[.016,.161],[.091,.35],[.185,.446],[.266,.375],[.166,.153],[.136,.007],[.234,.073],[.338,.155],[.43,.117],[.364,-.057],[.197,-.242],[.111,-.291]];
      cutShape(p,'cohesive translucent liquid skin from the neck down',outline,.039,liquid,.006,[],translucent);
      for(const side of [-1,1]){
        path(p,'viscous film over arm',[[side*.084,.058,-.243],[side*.173,.053,-.143],[side*.318,.028,.03],[side*.382,.031,.097]],.029,liquid,translucent);
        path(p,'viscous film over leg',[[side*.067,.051,.023],[side*.102,.052,.143],[side*.171,.027,.356],[side*.194,.03,.386]],.039,liquid,translucent);
      }
    }
    const z=spread?-.292:0,r=spread?.136:.312,rz=spread?.095:.269,h=spread?.072:.193;
    ring(p,'deep resonating collar',0,0,z,r,rz,paint,{h,wall:.25});
    ring(p,'ridged organic corroded collar rim',0,h*.92,z,r*1.06,rz*1.03,plasticP(0x8e7a64),{h:spread?.029:.047,wall:.31});
    blob(p,'mechanical collar button',[r*.189,h*.181,rz*.23],[0,h*1.075,z-rz*.892],metal,{},4,8);
    return;
  }
  if(base.startsWith('integrated_')||base.startsWith('internal_')){
    if(base==='integrated_ar'){
      for(const x of [-.184,.183]) {
        cutShape(p,'thin transparent implanted lens',oval(x,0,.156,.213,12),.013,glass,0,[],translucent);
        path(p,'overlay reticle',[[x-.079,.017,-.046],[x-.029,.017,-.046],[x-.028,.017,.026],[x+.079,.017,.026]],.008,teal);
      }
    }else if(base.includes('battery')){
      bevel(p,'empty implanted battery tray',[-.359,0,-.218,.356,.064,.216],.03,dark);
      for(const x of [-.24,.24]) bevel(p,'tray side surround',[x-.115,.06,-.222,x+.11,.153,.221],.022,metal);
      for(const x of [-.178,0,.18]) path(p,'exposed contact',[[-.05+x,.072,-.152],[x,.086,-.165],[x+.07,.075,-.143]],.015,gold);
    }else if(base.includes('mp3')){
      for(const x of [-.216,.216]){
        cyl(p,'implanted speaker','y',[x,.075,0],.153,.131,13,metal);
        cyl(p,'speaker diaphragm','y',[x,.15,0],.111,.022,12,dark);
        indicator(p,x,.17,0,true,base.includes('music')?0x7095ad:0xb9a268);
      }
      path(p,'implanted interlink',[[-.18,.057,.08],[-.098,.052,.246],[.095,.052,.247],[.179,.057,.08]],.018,metal);
    }else{
      // Software and subdermal entries have no removable prop. Use their interface motif.
      const shield=base.includes('psyshield'), anchor=base.includes('anchor'), text=shield?'EMF':anchor?'ANCHOR':base.endsWith('radio')?'CALL':'LINK';
      profile(p,shield?'translucent cranial field':'integrated interface glyph',[[0,0],[.248,0],[.311,.035],[.341,.086],[.301,.152],[.089,.181],[0,.179]],shield?glass:plasticP(0x56766f),{scale:[1,.86],sides:12,...translucent});
      top(p,'abstract status pictogram',[-.168,-.104,.178,.104],.183,label(0x487a75,text,key),{glow:state});
      if(anchor) for(const [x,z] of oval(0,0,.28,.23,5))indicator(p,x,.113,z,true);
    }
    return;
  }
  if(base.includes('dimensional_anchor')){
    const broken=base.startsWith('broken');
    loop(p,'sturdy wearable anchor harness',0,.032,0,.407,.318,dark,.03);
    for(const x of [-.193,.193]) path(p,'anchor shoulder strap',[[x,.039,-.3],[x*.76,.085,-.16],[x*.82,.082,.046],[x*1.26,.04,.245]],.029,sage);
    cyl(p,'featureless 5-point anchor disc','y',[0,.105,0],.283,.144,16,broken?steelP(0x777c60):metal);
    top(p,'etched agency marking',[-.153,-.117,.152,.128],.178,label(broken?0x716d4c:0x5f6e6c,'X.E.D.R.A',key));
    indicator(p,-.188,.088,-.264,state);
    return;
  }
  throw new Error(`No clothing device for ${d.id}`);
}
