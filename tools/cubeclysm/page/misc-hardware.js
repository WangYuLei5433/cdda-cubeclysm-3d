// Exterior-only geometry for small hardware, optics and conversion-kit inventory props.
import { V, bevel, clothP, cyl, flat, path, plasticP, rubber, steelP, tube } from './common-loot-kit.js';
import { blob, woodP } from './item-kit.js';
import { cutShape, oval } from './item-workshop-kit.js';

const frame = steelP(0x596267);
const dark = plasticP(0x34383a);
const edge = steelP(0x909ca0);
const opticGlass = flat(0x426c77);
const wood = woodP(0x8c6140);

function bar(p,name,a,b,r,paint = frame) {
  tube(p,name,V(...a),V(...b),r,r*.94,8,paint);
}
function ring(p,name,x,y,z,r,depth,paint = frame) {
  cyl(p,name,'x',[x,y,z],r,depth,12,paint);
}
function rail(p,x0,x1,y,z,w) {
  bevel(p,'slotted mounting rail',[x0,y,z-w,x1,y+.046,z+w],.011,frame);
  for(let x=x0+.025;x<x1-.012;x+=.054) p.box('rail groove',[x,y+.046,z-w*.93,x+.015,y+.049,z+w*.93],dark);
}
function lens(p,x,y,r,sign) {
  ring(p,'lens rim',x,y,0,r*1.12,.030,frame);
  ring(p,'recessed tinted glass',x+sign*.016,y,0,r*.81,.006,opticGlass);
}

function optic(p,d) {
  const {id}=d;
  if(id==='bow_sight_pin'){
    path(p,'thin aluminum mounting bracket',[[-.35,.047,-.087],[-.324,.153,-.088],[.032,.152,-.089],[.034,.267,-.091]],.018,frame);
    bar(p,'single aiming pin',[.033,.254,-.089],[.326,.254,.107],.012,edge);
    blob(p,'bright pin tip',[.025,.022,.022],[.338,.253,.112],plasticP(0xc2955c),{},3,7);
    return;
  }
  if (/^(improve_sights|offset_sights)$/.test(id)) {
    for(const x of [-.27,.20]) {
      bevel(p,'sight foot',[x-.084,.01,-.12,x+.084,.095,.12],.018,frame);
      for(const z of [-.09,.09]) p.box('notch ear',[x-.035,.086,z-.023,x+.035,.184,z+.023],dark);
    }
    p.box('front bead',[.171,.099,-.018,.225,.204,.018],edge);
    return;
  }
  if(id==='bow_sight'||id==='red_dot_sight'||id==='holo_sight') {
    const shape=id==='bow_sight'?oval(0,0,.17,.19,12):[[-.17,-.17],[.17,-.17],[.23,-.09],[.23,.12],[.14,.18],[-.14,.18],[-.21,.1],[-.21,-.1]];
    const parent=p.group('window frame',{at:[-.13,.26,0],rotZ:Math.PI/2});
    cutShape(p,'open optical shroud',shape,.15,frame,-.075,[oval(0,.002,.129,.134,10)],{parent});
    if(id==='bow_sight'){
      for(const z of [-.070,0,.070]) p.box('fiber pin',[-.169,.24+z*.42,z-.009,-.091,.257+z*.42,z+.009],flat(0xc4ac65));
    } else {
      p.box('tinted sight window',[-.147,.129,-.114,-.134,.390,.114],opticGlass,{glass:true});
    }
    rail(p,-.41,.44,.02,0,.106);
    bevel(p,'control base',[-.39,.063,-.121,.35,.156,.121],.022,dark);
    return;
  }
  if(/acog|hybrid|riv_scope/.test(id)){
    const digital=id==='riv_scope';
    bevel(p,'angled optical housing',[-.40,.101,-.139,.40,.335,.139],digital?.031:.060,digital?plasticP(0x647378):dark);
    lens(p,.416,.213,.115,1);
    lens(p,-.415,.213,.083,-1);
    rail(p,-.34,.24,.039,0,.108);
    if(id==='hybrid_sight_4x')bevel(p,'closed upper mount',[-.092,.334,-.092,.227,.376,.095],.011,frame);
    return;
  }
  const short=id==='holo_magnifier';
  const wide=/rifle|type99|bow_scope/.test(id)? .112:.088;
  const center=.187;
  ring(p,'scope body',0,center,0,short?.107:.079,.78,dark);
  ring(p,'objective bell',.323,center,0,wide,.181,frame);
  ring(p,'eyepiece housing',-.331,center,0,.096,.141,dark);
  lens(p,.416,center,wide,1);
  lens(p,-.415,center,.086,-1);
  for(const x of [-.203,.153]) bevel(p,'mount saddle',[x-.043,.025,-.082,x+.043,.134,.082],.013,frame);
  cyl(p,'large top dial','y',[.045,.29,0],.063,.072,12,dark);
  if(id.includes('hybrid')||id.includes('high_end')) rail(p,-.29,.34,.024,0,.088);
}

function stock(p,{id,color}) {
  const folded=id.endsWith('_folded');
  const wire=/wire|under_folding/.test(id);
  if(id.startsWith('sub2000')){
    cyl(p,'compact rounded hinge','x',[-.026,.117,0],.102,.241,12,frame);
    const angle=folded?.86:0;
    const exit=p.group('hinged half of mechanism',{rotY:angle,at:[.061,.020,0]});
    bevel(p,'flat connection shell',[.029,.006,-.117,.333,.16,.116],.024,frame,{parent:exit});
    bevel(p,'rear connection shell',[-.366,.032,-.117,-.126,.174,.11],.024,dark);
    return;
  }
  if(id==='stock_none'){
    cutShape(p,'sawn wooden heel',[[-.44,-.15],[.14,-.12],[.40,-.074],[.39,.099],[-.45,.178]],.19,wood,.02);
    p.box('rough end grain',[-.449,.028,-.137,-.436,.19,.159],woodP(0xa98661));
    return;
  }
  if(id==='butt_hook'){
    path(p,'curved padded cheek support',[[.367,.071,-.05],[.139,.078,-.045],[-.133,.083,-.042],
      [-.345,.101,-.019],[-.394,.129,.112],[-.327,.128,.254]],.031,frame);
    bar(p,'padded end',[-.394,.132,.112],[-.315,.131,.264],.052,rubber);
    return;
  }
  if(id==='cheek_pad') {
    bevel(p,'contoured padded saddle',[-.35,.026,-.157,.35,.15,.157],.035,clothP(0x5c5c4e));
    for(const x of [-.23,.22]) p.box('fastening band',[x-.038,.129,-.147,x+.038,.163,.147],rubber);
    return;
  }
  const heel=folded?-.29:-.46;
  const finish=/scout|recoil/.test(id)?plasticP(color):dark;
  const hinge=folded?.16:.36;
  bevel(p,'attachment hinge',[hinge-.09,.064,-.102,hinge+.10,.214,.102],.025,frame);
  if(folded&&!wire){
    const profile=[[-.39,-.087],[-.27,-.168],[.014,-.145],[.215,-.08],[.193,.072],[-.113,.112],[-.389,.064]];
    cutShape(p,'angular folded stock shell',profile,.105,finish,.05);
    bevel(p,'hooked rubber end plate',[-.405,.042,-.104,-.297,.179,.089],.013,rubber);
    return;
  }
  if(wire) {
    for(const z of [-.09,.09]) bar(p,'tubular folded frame',[heel,.14,z],[hinge,.14,z*.89],.025,edge);
    bar(p,'heel crossbar',[heel,.14,-.09],[heel,.14,.09],.043,rubber);
    if(folded) bar(p,'offset hinge arm',[heel,.14,.13],[hinge,.11,.18],.022,frame);
  }else{
    const profile=[[-.46,-.15],[-.39,-.19],[.15,-.103],[.40,-.072],[.40,.074],[.15,.12],[-.39,.19],[-.46,.14]];
    const opening=/adjustable|folding|scout|tail_hook/.test(id)?[[[-.31,-.067],[.10,-.034],[.13,.034],[-.32,.065]]]:[];
    cutShape(p,'stock body',profile,.105,finish,.045,opening);
    bevel(p,'rubber butt plate',[-.48,.024,-.163,-.412,.174,.163],.018,rubber);
    if(id.includes('m26')) bar(p,'contoured grip',[.17,.085,0],[.09,.30,-.03],.052,dark);
  }
}

function support(p,{id}) {
  const mono=id.includes('monopod'), tripod=id.includes('tripod');
  const open=id.endsWith('deployed')||id==='bipod'||tripod;
  if(mono){
    const crown=open?.372:.108;
    cyl(p,'rounded saddle band','x',[-.123,crown,0],.067,.067,12,frame);
    const foot=open?[.152,.026]:[.374,.061];
    path(p,'continuous folded wire support',[
      [-.126,crown-.022,-.041],[foot[0]-.020,foot[1]+.016,-.035],[foot[0],foot[1],-.021],
      [foot[0],foot[1],.021],[foot[0]-.020,foot[1]+.016,.035],[-.126,crown-.022,.041],
    ],.012,edge);
    return;
  }
  bevel(p,'support saddle',[-.09,.157,-.11,.10,.259,.11],.023,frame);
  const feet=tripod?[[.35,.032,0],[-.27,.032,-.37],[-.27,.032,.37]]:
    [[open?.06:.39,.027,open?-.239:-.058],[open?.06:.39,.027,open?.239:.058]];
  for(const foot of feet){
    const root=[-.061,.197,foot[2]*.18];
    bar(p,'main support leg',root,foot,.038,edge);
    bar(p,'rubber shoe',foot,[foot[0]+.079,foot[1],foot[2]],.038,rubber);
  }
}

function tubePart(p,{id}) {
  const slim=/barrel/.test(id), squat=/brake|choke|weight|compensator/.test(id);
  const r=slim?.059:squat?.22:id.includes('filter')?.20:id.includes('shot')?.156:.123;
  if(id.includes('weight')){
    bevel(p,'underslung rectangular weight',[-.401,.017,-.157,.387,.206,.157],.029,frame);
    cutShape(p,'mount saddle',[[-.28,-.092],[.25,-.088],[.31,.092],[-.29,.092]],.049,dark,.201);
    return;
  }
  ring(p,'cylindrical housing',-.012,r+.011,0,r,.81, id.includes('crafted')?edge:frame);
  for(const x of [-.418,.387]) ring(p,'end cap',x,r+.011,0,r*1.08,.071,dark);
  ring(p,'shadowed end recess',.424,r+.011,0,r*.52,.009,dark);
  if(id.includes('filter')) {
    for(const x of [-.32,-.21,-.10,.01,.12,.23]) ring(p,'pressed case rib',x,r+.011,0,r*1.02,.016,edge);
  } else if(squat||id.includes('ported')) {
    for(const x of [.02,.12,.22]) p.box('dark upper recess',[x,r*2+.009,-r*.55,x+.037,r*2+.014,r*.55],dark);
  }
}

function assembly(p,{id,color}) {
  if(id==='staff_sling_grenade_cradle'){
    blob(p,'slung cloth cradle',[.18,.072,.148],[0,.092,0],clothP(0x81715a),{},4,9);
    for(const x of [-.13,.131]){
      path(p,'coiled canvas line',[[x,.089,0],[x*2.3,.046,.13],[x*2.7,.041,.239],[x*1.6,.052,.30]],.018,clothP(0xa28c67));
    }
    return;
  }
  const upper=/retool_ar15/.test(id);
  const compact=/_short|_pistol/.test(id);
  const foreEnd=compact?.352:id.endsWith('extended')?.210:.286;
  const short=/deagle|ump/.test(id);
  const hub=/robofac|xedra/.test(id);
  const muzzle=/shotgun|exodii|338|breach/.test(id)?.056:.039;
  const bodyEnd=upper?-.027:hub?.03:short?.07:-.09;
  const paint=hub?plasticP(/robofac/.test(id)?0xbeb8a2:color):frame;
  bevel(p,'rear collar or case',[-.43,.046,-.097,bodyEnd,.180,.097],.024,paint);
  ring(p,'long dark front tube',.108,.101,0,muzzle,.69,dark);
  ring(p,'front end cap',.450,.101,0,muzzle*1.14,.028,frame);
  if(upper||hub||short) {
    bevel(p,'profiled forepiece',[bodyEnd-.02,.031,-.081,foreEnd,.166,.081],.020,paint);
    for(const z of [-.067,.067]) for(let x=bodyEnd+.036;x<foreEnd-.021;x+=.054){
      p.box('recessed ventilation slot',[x,.164,z-.009,x+.029,.168,z+.009],dark);
    }
    rail(p,-.415,upper?foreEnd-.017:bodyEnd+.10,.180,0,.046);
  } else {
    bevel(p,'paired rear block',[-.392,.013,.15,-.122,.104,.266],.016,edge);
  }
}

function grip(p,{id}) {
  const paint=id.includes('wood')?wood:id.startsWith('robofac')?plasticP(0xc1b9a3):rubber;
  if(id.includes('handguard')){
    cutShape(p,'wraparound forepiece',[[-.45,-.16],[.38,-.14],[.43,.13],[-.43,.17]],.19,paint,.021);
    rail(p,-.39,.35,.211,0,.09);
    return;
  }
  rail(p,-.33,.33,.019,0,.115);
  const tilt=id.includes('offset')?-.19:.04;
  bar(p,'contoured foregrip',[-.005,.078,0],[tilt,.454,.013],.112,paint);
  ring(p,'grip collar',tilt,.217,.014,.118,.037,frame);
}
function railPart(p,{id}) {
  if(id==='offset_sights'){ optic(p,{id}); return; }
  if(id==='belt_clip'||id==='rail_bayonet_lug'){
    path(p,'bent metal bracket',[[-.4,.04,-.01],[-.38,.157,-.01],[.28,.169,.03],[.37,.087,.03]],.036,edge);
    return;
  }
  bevel(p,'mounting shoe',[-.40,.025,-.146,.38,.104,.146],.026,dark);
  rail(p,-.36,.35,.107,id.includes('offset')?.086:0,.082);
  for(const x of [-.245,.23]) cyl(p,'fastener head','y',[x,.113,-.115],.037,.016,8,edge);
}
function chute(p,{key}) {
  const w=.162+(key%7)*.006;
  cutShape(p,'stamped chute',[[-.45,-w],[.31,-w*.82],[.45,-.074],[.45,.074],[.31,w*.82],[-.45,w]],.038,frame,.025);
  for(const z of [-w,w])bar(p,'raised folded edge',[-.41,.082,z],[.34,.096,z*.76],.027,edge);
  bevel(p,'rear saddle',[-.43,.049,-.082,-.31,.12,.082],.018,dark);
}
function mechanism(p,{id,color}) {
  if(id==='waterproof_gunmod'){
    for(const [x,r] of [[-.219,.163],[.165,.137]]){
      cutShape(p,'loose rubber gasket',oval(x,0,r,r,14),.035,rubber,.016,[oval(x,0,r*.70,r*.7,14)]);
    }
    bevel(p,'flat gasket packet',[-.355,.02,.179,.318,.085,.293],.012,frame);
    return;
  }
  if(id==='condenser_pristine'){
    for(const z of [-.112,.11]) ring(p,'sealed condenser cell',.015,.102,z,.089,.683,frame);
    bevel(p,'painted terminal face',[.339,.026,-.169,.39,.181,.171],.014,edge);
    return;
  }
  const w=id==='glocksear'?.141:.234;
  bevel(p,'opaque component casing',[-.39,.021,-w,.27,.141,w],.035,plasticP(color));
  bevel(p,'contrasting end face',[.22,.028,-w*.74,.388,.128,w*.74],.018,frame);
  p.box('inset paint panel',[-.27,.139,-w*.51,.11,.145,w*.51],dark);
}
function electronics(p,{id,color}) {
  const optics=/lens|scatterer/.test(id);
  if(optics){
    ring(p,'optic cartridge',0,.170,0,.163,.64,frame);
    lens(p,.332,.17,.145,1);
    lens(p,-.332,.17,.145,-1);
  }else{
    bevel(p,'sealed circuit housing',[-.394,.027,-.134,.384,.192,.135],.034,plasticP(color));
    if(id.includes('laser')) lens(p,.386,.112,.060,1);
    else for(const x of [-.214,-.11,0,.11,.214]) p.box('cooling fin',[x,.179,-.097,x+.036,.223,.097],edge);
  }
}
function bowPart(p,{id}) {
  if(id.includes('silencer')){
    for(const z of [-.15,.15]) bevel(p,'adhesive limb pad',[-.31,.02,z-.078,.31,.102,z+.078],.026,id.startsWith('primitive')?clothP(0x8b735f):rubber);
  } else if(id.includes('arrowrest')){
    path(p,'arrow rest bracket',[[-.36,.024,0],[-.36,.162,0],[.16,.162,.026],[.29,.21,.115]],.039,id.endsWith('wood')?wood:frame);
  }else{
    for(const z of id.endsWith('set')?[-.139,0,.139]:[0]){
      bar(p,'stabilizer rod',[-.42,.107,z],[.40,.107,z],.035,frame);
      ring(p,'rubber weight',.33,.107,z,.081,.153,rubber);
    }
  }
}
function catcher(p,{id}) {
  const w=id.startsWith('big')?.306:.21;
  blob(p,'sagging collection bag',[.37,.18,w],[0,.189,.05],clothP(0x6b6d58),{},4,10);
  path(p,'rim',[[-.29,.317,-w*.55],[-.29,.32,w*.67],[.27,.32,w*.67],[.27,.317,-w*.55],[-.29,.317,-w*.55]],.024,frame);
  rail(p,-.23,.19,.319,-w*.59,.038);
}
function launcher(p,{id}) {
  if(id==='mortar_m224'){
    bevel(p,'closed folded pedestal',[-.405,.013,-.196,-.111,.081,.196],.023,frame);
    bar(p,'tilted tube',[-.29,.068,.015],[.396,.414,.012],.046,dark);
    for(const z of [-.17,.17])bar(p,'parked support',[.14,.268,0],[.017,.033,z],.025,edge);
  }else{
    ring(p,'external tube shell',.037,.154,0,.126,.72,dark);
    ring(p,'dark end cover',.419,.154,0,.112,.042,frame);
    bevel(p,'lower rectangular case',[-.417,.017,-.089,.103,.153,.089],.029,frame);
    rail(p,-.36,.35,.257,0,.073);
  }
}
function bayonet(p,{id}) {
  const folded=id.endsWith('folded');
  bevel(p,'hinge and grip',[-.42,.017,-.065,folded?.29:-.15,.105,.065],.014,dark);
  cutShape(p,'silhouette of blade',[
    [folded?-.335:-.22,.054],[.245,.065],[.451,folded?.079:.006],[.253,.123],[folded?-.335:-.22,.127],
  ],.025,edge,.067);
  cyl(p,'hinge pin','y',[-.235,.112,.047],.053,.019,9,frame);
}

export const miscHardware = {
  optic, stock, support, tube:tubePart, conversion:assembly, grip, rail:railPart, chute, mechanism,
  electronics, bowPart, catcher, launcher, bayonet, housing:mechanism,
};
