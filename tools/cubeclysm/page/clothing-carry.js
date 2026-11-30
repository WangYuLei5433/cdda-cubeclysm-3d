import { blob, clothP, plasticP, steelP, woodP } from './item-kit.js';
import { bevel, cyl, front, label, path, top, tube } from './common-loot-kit.js';
import { cutShape, oval, profile } from './item-workshop-kit.js';
import { buckle, dark, edge, leather, metal, patch, ring, slider, stitch, textile, wood } from './clothing-kit.js';

const olive=clothP(0x626d54);
const red=clothP(0x8d5c50);
const hide=plasticP(0x967558);
const canvas=clothP(0x8e8268);
const nylon=clothP(0x505d58);

function track(p,name,paint,x,z,rx,rz,y=.034,width=.025){
  const points=oval(x,z,rx,rz,16);
  path(p,name,[...points,points[0]].map(([a,b])=>[a,y,b]),width,paint);
}
function molle(p,x,y,z,width,rows,paint){
  for(let i=0;i<rows;i++){
    const q=z+i*.049;
    patch(p,'horizontal webbing row',x,y,q,width,.027,paint);
    for(let j=1;j<5;j++) stitch(p,'bar tack at attachment cell',[[x-width/2+j*width/5,y+.028,q-.01],[x-width/2+j*width/5,y+.028,q+.01]],olive,.004);
  }
}

function pouch(p,{x=0,z=0,w=.253,depth=.371,h=.155,paint=olive,trim=nylon,flap=true,shape='soft',y=0}={}){
  if(shape==='bottle'){
    profile(p,'open-mouth shaped pouch',[[0,y],[w*.79,y],[w,y+.036],[w,y+h],[w*.87,y+h],[w*.83,y+.04],[0,y+.026]],paint,{at:[x,z],scale:[1,depth/w],sides:12});
    path(p,'compressing bottle retention cord',[[x-w*.8,y+h+.005,z+.049],[x,y+h+.04,z-depth*.73],[x+w*.8,y+h+.005,z+.049]],.019,trim);
    return;
  }
  bevel(p,'soft-sided pouch body',[x-w,y,z-depth,x+w,y+h,z+depth],Math.min(.039,h*.25,w*.35),paint);
  if(flap){
    cutShape(p,'folded closure flap',[[x-w*.87,z-depth*.75],[x+w*.87,z-depth*.75],[x+w*.76,z-depth*.16],[x,z+depth*.099],[x-w*.76,z-depth*.157]],.025,trim,y+h-.002);
    buckle(p,x,y+h+.024,z+depth*.062,Math.min(.036,w*.43));
  }else slider(p,x,y+h+.003,z-depth*.69,z+depth*.73,trim);
}

function scabbard(p,base,x,z,width,length,paint,trim){
  const gun=/holster|stock/.test(base), strap=gun?.132:.1;
  const shape=[[x-width,z-length],[x+width,z-length],[x+width*.92,z-length*.57],[x+width*.53,z+length*.58],[x+.021,z+length],[x-width*.53,z+length*.86],[x-width*.81,z-length*.31]];
  const opening=oval(x,z-length*.68,width*.69,length*.18,10);
  cutShape(p,gun?'molded open holster':'open-ended sheath',shape,.081,paint,.018,[opening]);
  cutShape(p,'closed lower wall beneath slot',shape.map(([a,b])=>[x+(a-x)*.968,z+(b-z)*.98]),.025,trim);
  stitch(p,'edge seam',[[x-width*.82,.103,z-length*.899],[x-width*.64,.104,z-length*.26],[x-width*.46,.104,z+length*.78]],trim);
  path(p,'mount strap',[[x-width+.00,.057,z-length*.48],[x-width-strap,.047,z-length*.57],[x-width-strap,.043,z-length*.25],[x-width+.009,.056,z-length*.3]],.023,trim);
  if(gun){
    path(p,'open retention tab',[[x+width*.82,.096,z-length*.749],[x+width*1.07,.142,z-length*.884],[x+width*1.29,.139,z-length*.71]],.02,paint);
    cyl(p,'retention snap','y',[x+width*1.27,.151,z-length*.72],.021,.017,8,metal);
  }
}

export function vest(p,d){
  const {base,color}=d;
  const lam=base.includes('lamellar'), pipe=base==='armor_pipe_vest', carpet=base==='carpet_cuirass';
  const load=/bearing|tacvest/.test(base), heavy=base.startsWith('heavy'), metalLam=lam&&/_c[hs]|_lc/.test(base);
  const industrial=base.includes('makeshift_metal')||base.includes('crude_plastic');
  const c=metalLam?0x727e82:lam?0x906947:carpet?0x856b65:industrial?0x5e757a:load?0x62694e:color;
  const paint=carpet?textile(base,c,'fur'):load?clothP(c):lam?leather:industrial?plasticP(c):clothP(c);
  if(carpet){
    const outer=[[-.338,-.354],[.296,-.362],[.322,.333],[.185,.388],[-.312,.36]];
    cutShape(p,'rectangular carpet with head cutout',outer,.063,paint,0,[oval(0,-.192,.107,.083,12)]);
    path(p,'tied waist cord',[[-.297,.058,.193],[-.013,.074,.212],[.271,.057,.202],[.34,.044,.288],[.267,.035,.326]],.023,canvas);
    return;
  }
  const strap=edge(c), y=heavy?.092:.061;
  cutShape(p,'body armor vest with shaped arm and neck openings',
    [[-.31,-.22],[-.267,-.374],[-.127,-.379],[-.083,-.223],[.087,-.219],[.137,-.373],[.267,-.374],[.31,-.228],[.27,-.101],[.332,.299],[.26,.411],[-.274,.409],[-.333,.292],[-.273,-.121]],
    y,pipe?canvas:paint);
  if(lam){
    const strip=metalLam?steelP(base.endsWith('_ch')?0x637790:0x9ca4a2):plasticP(0xad8050);
    for(let row=0;row<6;row++)for(let j=0;j<6;j++){
      const x=(j-2.5)*.087+(row%2?.012:-.006),z=-.188+row*.092;
      patch(p,'overlapping laced lamellar plate',x,y+row*.006,z,.081,.111,strip);
      const cordY=y+.029+row*.006;
      stitch(p,'short lacing stitches',[[x-.023,cordY,z-.013],[x-.023,cordY,z+.022]],strap,.0045);
      stitch(p,'short lacing stitches',[[x+.021,cordY,z-.013],[x+.021,cordY,z+.022]],strap,.0045);
    }
  }
  if(pipe){
    for(const x of [-.235,-.141,-.05,.047,.139,.23]){
      const parent=p.group('open tube axis',{at:[x,.094,-.179],rotX:Math.PI/2});
      profile(p,'reclaimed hollow pipe section',[[.038,0],[.046,0],[.044,.5],[.034,.5],[.038,0]],metal,{parent,sides:9});
    }
    for(const z of [-.105,.182]) path(p,'rope binding across pipes',[[ -.287,.085,z],[0,.149,z],[.29,.085,z]],.024,wood);
  }
  if(industrial){
    for(const x of [-.151,.15]){
      const plate=base.includes('metal')?metal:plasticP(0x536a62);
      cutShape(p,'salvaged body panel',[[x-.128,-.17],[x+.139,-.151],[x+.115,.276],[x-.138,.264]],.038,plate,.051);
      path(p,'rough join',[ [x-.105,.094,-.137],[x+.11,.095,.185],[x+.091,.096,.23]],.014,base.includes('metal')?clothP(0x537694):canvas);
    }
  }
  if(load){
    for(const x of [-.142,.142]) molle(p,x,y+.005,-.09,.242,8,strap);
    if(base.includes('sling')||base.includes('breacher')){
      path(p,'attached diagonal sling',[[-.225,y+.039,-.355],[-.147,y+.065,-.181],[.124,y+.062,.07],[.313,y+.042,.299]],.027,dark);
      buckle(p,.181,y+.069,.121);
    } else for(const x of [-.198,0,.198]) pouch(p,{x,z:.218,w:.076,depth:.124,h:.075,y:y+.024,paint:olive});
  }
}

export function harness(p,d){
  const {base,state,color}=d;
  const paint=/nylon|tactical|military|sling|triple|molle/.test(base)?nylon:/leather|holster|sheath|scabbard|nomad|baldric|bandolier/.test(base)?leather:clothP(color);
  const trim=paint===leather?plasticP(0x594439):dark;
  if(base==='stock_mauser'){
    const shape=[[-.422,-.12],[-.291,-.142],[.074,-.102],[.285,-.159],[.421,-.196],[.432,.173],[.176,.152],[-.219,.065],[-.428,.08]];
    cutShape(p,'wood stock outer body',shape,.112,wood,0,[oval(-.269,-.008,.114,.062,10)]);
    cutShape(p,'hinged hollow stock backing plate',shape,.018,wood,0);
    patch(p,'dark butt plate',.413,.102,-.011,.063,.329,metal);
    buckle(p,-.352,.116,.028,.039);
    return;
  }
  if(base.startsWith('suspenders')){
    const h=base.includes('holster');
    path(p,'left shoulder webbing and back cross',[[-.23,.028,-.401],[-.181,.048,-.15],[-.065,.051,.038],[.117,.048,.337]],.028,paint);
    path(p,'right shoulder webbing and back cross',[[.229,.029,-.402],[.179,.047,-.15],[.062,.053,.033],[-.124,.047,.339]],.028,paint);
    for(const [x,z] of [[-.23,-.389],[.23,-.389],[-.115,.34],[.115,.34]]) buckle(p,x,.032,z,.044);
    if(h) scabbard(p,base,.154,.189,.094,.191,paint,trim);
    return;
  }
  if(/sling|shoulder_strap/.test(base)){
    const bow=base==='bow_sling';
    const points=oval(0,0,bow?.358:.427,bow?.281:.223,18);
    path(p,'perimeter carry strap',[...points,points[0]].map(([x,z])=>[x,.036,z]),bow?.034:.028,paint);
    if(bow) {
      for(const z of [-.224,.212]) cutShape(p,'padded bow cradle',oval(0,z,.148,.105,10),.048,trim);
      path(p,'secondary retaining strap',[[ -.234,.043,-.04],[-.071,.074,.018],[.158,.062,-.007],[.31,.047,-.06]],.023,paint);
    } else {
      buckle(p,.184,.06,.193,.056);
      if(/front|single/.test(base)) ring(p,'front clip loop',.428,.022,.015,.075,.058,metal);
      else for(const x of [-.404,.404]) ring(p,'sling mounting point',x,.008,0,.056,.041,metal);
    }
    return;
  }
  if(base==='axe_ring'||base.startsWith('belt_loop')){
    const small=base.endsWith('small'), mid=base.endsWith('medium');
    patch(p,'stitched belt or MOLLE tab',0,0,.135,.297,.281,paint);
    ring(p,'fully open tool carrier loop',0,.013,-.105,small?.168:mid?.219:.251,small?.147:.201,base==='axe_ring'?metal:paint,{wall:.24,h:.062});
    for(const x of [-.09,.091]) cyl(p,'recessed retaining rivet','y',[x,.029,.171],.023,.014,9,metal);
    return;
  }
  if(/holster|scabbard|sheath|^baldric$/.test(base)){
    const pairs=/double|shoulder|baldric_holster|leg_sheath6|gartersheath2/.test(base);
    const long=/back_holster|scabbard|^baldric$/.test(base), behind=base.startsWith('fb');
    const garter=base.includes('garter');
    const waist=/belly|bbholster|bholster|western/.test(base);
    const birch=base.includes('birchbark');
    const shell=birch?textile(base,0xc1a17b,'straw'):paint;
    if(waist||pairs||base.includes('garter')||long) track(p,'backing strap around belt or limb',trim,0,.011,waist?.437:.38,waist?.222:.23,.035,waist?.047:.022);
    const count=base==='baldric_holster'||base==='leg_sheath6'?6:pairs&&!base.includes('shoulder')?2:1;
    for(let j=0;j<count;j++){
      const x=count===6?(j%3-1)*.237:count===1?(waist?.159:base.includes('shoulder')?-.181:0):behind?0:(j-.5)*.411;
      const z=count===6?(j<3?-.193:.178):behind?(j-.5)*.441:0;
      scabbard(p,base,x,z,long?.121:garter?.083:count===6?.064:behind?.12:.146,long?.43:garter?.206:count===6?.126:behind?.176:.303,shell,trim);
    }
    if(base.includes('shoulder')) for(const z of [-.112,.119]) pouch(p,{x:.213,z,w:.107,depth:.102,h:.061,paint,trim});
    if(base==='western_holster') for(const x of [-.29,-.208,-.128,-.05,.032,.116]) ring(p,'empty belt cartridge loop',x,.053,.209,.032,.054,paint,{h:.039,wall:.23});
    return;
  }
  if(/bandolier/.test(base)&&!base.startsWith('grenadebandolier')){
    const broad=/pipebomb|torso|shotgun/.test(base), strong=base.includes('pipebomb');
    const waist=base==='bandolier_shotgun', small=base==='bandolier_pistol', rifle=base==='bandolier_rifle';
    const web=strong?nylon:paint;
    const belt=oval(0,0,waist?.416:.423,waist?.219:broad?.322:.246,16);
    path(p,'continuous leather or nylon bandolier',[...belt,belt[0]].map(([x,z])=>[x,.036,z]),strong?.053:broad?.044:.034,web);
    const places=oval(0,0,.351,waist?.188:broad?.271:.199,small?20:rifle?16:strong?9:13).filter(([,z])=>z<.086);
    for(const [x,z] of places) ring(p,'empty sewn bandolier loop',x,.047,z,strong?.067:small?.026:broad?.049:.033,
      strong?.071:small?.041:.05,web,{h:rifle?.118:small?.06:.084,wall:.22});
    buckle(p,.069,.064,.251,.05);
    if(base.includes('pipebomb')) for(const x of [-.178,.178]) path(p,'extra over-shoulder support',[[x,.052,-.259],[x,.029,-.368],[x*1.28,.028,-.407]],.027,paint);
    return;
  }
  if(/nomad_papr|survivor_belt|survivor_vest|robofac_robotrig|chestrig/.test(base)){
    const isBelt=/belt|blower/.test(base);
    track(p,isBelt?'utility belt':'rig shoulder loop',paint,0,.023,.422,isBelt?.31:.327,.037,.036);
    if(!isBelt) for(const x of [-.199,.199])path(p,'padded shoulder strap',[[x,.04,-.323],[x*.57,.067,-.096],[x*.75,.078,.065],[x*1.18,.054,.25]],.038,paint);
    const customShells=base.includes('273');
    if(customShells){
      const long=base.includes('diyua'), c=long?canvas:nylon;
      cutShape(p,'open top loop pouch base',[[ -.252,.081],[.272,.078],[.295,.297],[-.251,.287]],.039,c,.028);
      for(let i=0;i<10;i++)ring(p,'empty textile loop inside the open pouch',(i%5-2)*.101,.063,i<5?.122:.239,.047,.044,c,{h:long?.056:.099,wall:.19});
    }else for(const x of [-.232,0,.228]) pouch(p,{x,z:.101,w:.088,depth:.136,h:.105,paint,trim,y:.032});
    if(base.includes('robotrig')){
      pouch(p,{x:0,z:-.191,w:.181,depth:.111,h:.101,paint:nylon,trim});
      for(const x of [-.242,.244]) ring(p,'maintenance tool clip',x,.036,-.143,.059,.083,metal,{h:.055});
    }
    if(base==='survivor_vest')path(p,'integral tactical sling',[[-.252,.05,-.289],[-.132,.08,-.146],[.106,.111,.097],[.327,.053,.284]],.026,dark);
    if(isBelt){
      if(!base.includes('blower')){
        scabbard(p,'side holster',.302,-.064,.079,.206,leather,trim);
        ring(p,'large empty tool loop',.229,.035,-.253,.083,.085,metal,{h:.05});
      }
      scabbard(p,'dagger sheath',-.308,-.113,.054,.163,leather,trim);
      if(base.includes('blower')){
        patch(p,'powered belt blower module',.273,.032,-.148,.201,.198,dark);
        for(const x of [.212,.271,.33]) patch(p,'belt blower vent',x,.062,-.161,.027,.092,metal);
        cyl(p,'blower lamp','y',[.273,.075,-.075],.016,.013,8,plasticP(state?0x64dcb7:0x56675e),{glow:state});
      }
    }
    return;
  }

  const tactical=/tactical|radio|gadget|sustainment|molle|canteen|h2o|tool|flashlight/.test(base);
  const count=base==='triple_stacker_pouch'?6:base==='cheap_ammo_pouch'||base==='grenadebandolier'?4:1;
  const round=/canteen|h2o|flashlight/.test(base);
  const compact=/flashlight|grenade_pouch|legpouch/.test(base);
  const low=base.includes('tool_pouch');
  const narrow=/radio|shotshell/.test(base);
  const canvasType=/cheap_ammo|sustainment/.test(base);
  for(let j=0;j<count;j++){
    const columns=count===6?3:count, x=(j%columns-(columns-1)/2)*.204;
    const z=count===6?(j<3?-.161:.13):0;
    pouch(p,{x,z,w:count>1?.095:compact?.136:round?.173:narrow?.167:/wide|sustain|belt/.test(base)?.317:.239,
      depth:count>1?.125:compact?.188:narrow?.395:.274,h:low?.096:base.includes('sustain')?.229:compact?.137:.186,
      shape:round?'bottle':'soft',paint:tactical?olive:canvasType?canvas:paint,trim});
  }
  if(/chest|legpouch|satchel|cheap_ammo/.test(base)) track(p,'wearable mounting strap',trim,0,0,.438,.332,.029,.028);
  else {
    const back=count>1?(count===6?.235:.11):compact?.137:narrow?.31:.213;
    for(const x of [-.09,.086]) path(p,'attached rear webbing loop',[[x,.032,back],[x,.032,back+.103],[x+.059,.032,back+.105],[x+.061,.037,back]],.021,paint);
  }
  if(tactical&&!round) molle(p,0,low?.096:compact?.137:base.includes('sustain')?.23:.186,.067,compact?.215:narrow?.268:.328,low?2:3,trim);
  if(base==='radio_pouch')path(p,'one open retention loop',[[-.144,.167,-.303],[-.115,.244,-.329],[.094,.242,-.326],[.145,.173,-.297]],.023,trim);
  if(base==='h2o_pouch') pouch(p,{x:.163,z:.085,w:.079,depth:.125,h:.108,paint,trim});
  if(base.includes('sustainment'))path(p,'drawstring under flap',[[-.184,.207,-.146],[0,.228,-.186],[.18,.21,-.15],[.223,.203,-.212]],.015,trim);
}

export function carry(p,d){
  const {base,state,color,key}=d;
  const frame=/frame_pack|trapper_pack|meteorology_pack/.test(base), trapper=base.includes('trapper');
  const paint=clothP(color), trim=edge(color);
  if(base==='debug_backpack'){
    cutShape(p,'otherworldly iridescent inner pocket',oval(0,0,.323,.257,12),.074,plasticP(0x364064));
    for(const r of [.13,.224,.314]) ring(p,'folded space ring',0,r*.27,0,r,r*.78,plasticP(0x6975a8),{h:.025});
    for(const [x,z] of [[-.14,-.107],[.146,-.106],[.035,.125],[.191,.077]])cyl(p,'point of light','y',[x,.08,z],.02,.006,8,plasticP(0xb0a0d6),{glow:true});
    return;
  }
  if(frame){
    const timber=base.includes('meteorology')?plasticP(0x8b9b85):wood;
    const x=base.startsWith('big')?.327:.272;
    for(const s of [-1,1]){
      path(p,'L-shaped upright pack rail',[[s*x,.084,-.408],[s*x,.073,.243],[s*x,.118,.358],[s*x,.298,.376]],.038,timber);
      path(p,'shoulder leather strap',[[s*x*.91,.092,-.319],[s*x*.52,.157,-.148],[s*x*.52,.162,.111],[s*x*.87,.093,.285]],.029,leather);
    }
    for(const z of [-.339,-.093,.175,.329]) path(p,'exposed pack cross member',[[-x,.076,z],[x,.076,z]],.037,timber);
    if(trapper) {
      pouch(p,{w:x*.83,z:.077,depth:.277,h:.234,paint:canvas,trim:leather,y:.082,flap:false});
      path(p,'waterproof sack drawstring',[[-x*.66,.284,-.175],[0,.323,-.23],[x*.63,.292,-.176],[x*.81,.228,-.242]],.02,leather);
    }
    return;
  }
  if(base==='rope_loop'){
    track(p,'knotted rope loop',wood,0,0,.394,.328,.038,.035);
    blob(p,'sliding knot',[.084,.067,.076],[.37,.074,.043],wood,{},4,10);
    path(p,'free end of rope',[[.374,.061,.038],[.437,.04,.193],[.39,.032,.319]],.033,wood);
    return;
  }
  if(base==='bindle'){
    path(p,'long carrying stick',[[ -.443,.041,-.276],[.348,.086,.31]],.034,wood);
    blob(p,'tied cloth bundle',[.239,.157,.213],[.129,.158,.187],clothP(0xa66e53),{},5,10);
    path(p,'visible knot around end of stick',[[.033,.27,.121],[.185,.277,.169],[.315,.221,.125],[.277,.15,.115]],.03,red);
    return;
  }
  if(base.startsWith('waterskin')){
    const w=base.endsWith('3')?.328:base.endsWith('2')?.279:.236;
    blob(p,'hand-sewn leather waterskin',[w,.117,.323],[0,.119,.059],hide,{},5,13);
    const side=oval(0,.059,w*.97,.312,16);
    path(p,'leather gusset stitch',[...side,side[0]].map(([x,z])=>[x,.121,z]),.009,leather);
    cyl(p,'bottle neck and stopper','z',[.022,.138,-.293],.06,.18,12,wood);
    track(p,'carrying strap around leather flask',trim,0,.04,.395,.366,.025,.022);
    return;
  }
  if(/quiver|javelin/.test(base)){
    const pipes=base.includes('pipe'), three=pipes&&base.includes('large');
    const paint2=pipes?metal:base.includes('birchbark')?textile(base,0xb8a07b,'straw'):paint;
    for(const x of three?[-.183,0,.183]:[0]){
      const parent=p.group('long open quiver axis',{at:[x,.136,-.41],rotX:Math.PI/2});
      const r=three?.086:pipes?.124:base.includes('large')?.196:.165;
      profile(p,'quiver with hollow lip and closed base',
        [[r*.78,0],[r,0],[r*.93,.077],[r*.82,.783],[r*.61,.819],[0,.819]],paint2,{parent,sides:13});
      const interior=pipes?steelP(0x565f61):base.includes('birchbark')?clothP(0x8d765c):trim;
      profile(p,'shadowed deep quiver interior',[[0,.768],[r*.64,.749],[r*.78,0]],interior,{parent,sides:13});
    }
    path(p,'quiver shoulder or belt strap',[[ -.134,.068,-.268],[-.292,.047,-.193],[-.333,.042,.181],[-.15,.069,.33]],.027,leather);
    return;
  }
  if(/laptop|briefcase|boxpack|jerrypack/.test(base)){
    const box=base==='boxpack',jerry=base==='jerrypack', casePaint=box?wood:jerry?plasticP(0x82855a):dark;
    const w=jerry?.289:.39,z=jerry?.381:.263;
    bevel(p,box?'plank box backpack':jerry?'jerrycan backpack':'hard protective case',[-w,0,-z,w,.236,z],box?.022:.048,casePaint);
    path(p,'hard case lid seam',[[-w+.02,.203,-z+.011],[w-.02,.203,-z+.011]],.009,metal);
    path(p,'molded carry handle',[[-.143,.149,-z],[ -.11,.155,-z-.102],[.102,.155,-z-.102],[.145,.152,-z]],.023,casePaint);
    if(box) for(const x of [-.2,.2]) patch(p,'outer box wood slat',x,.232,0,.123,.49,woodP(0x83653f));
    if(jerry){
      for(const s of [-1,1]) stitch(p,'pressed can X reinforcement',[[s*.185,.237,-.26],[0,.244,0],[-s*.172,.237,.251]],dark,.014);
      cyl(p,'jerrycan screw cap','z',[.218,.152,-.387],.059,.074,12,metal);
    } else for(const x of [-.247,.247]) buckle(p,x,.222,-.229,.048);
    if(base!=='hk_briefcase'){
      const rig=box?wood:jerry?olive:nylon;
      for(const x of base.includes('shoulder')?[0]:[-.173,.173]){
        path(p,'mounting strap',[[x,.052,-z*.77],[x+.039,.037,-z-.09],[x+.09,.037,-z*.05],[x+.037,.036,z+.072],[x,.061,z*.71]],box?.021:.033,rig);
      }
    }
    return;
  }
  if(base.includes('rifle_case')){
    const double=base.includes('_2'), paint2=base.includes('leather')?leather:nylon, z=double?.184:.132;
    const body=[[-.442,-z],[-.281,-z-.029],[.313,-z*.76],[.44,-z*.46],[.446,z*.76],[.202,z*.94],[-.408,z]];
    cutShape(p,'long tapered closed soft case',body,double?.162:.107,paint2);
    path(p,'continuous case perimeter zipper',[[-.414,.101,-z+.026],[-.271,.106,-z+.008],[.3,.107,-z*.63],[.418,.106,-z*.31]],.011,metal);
    for(const x of double?[-.269,0,.269]:[.067]) pouch(p,{x,z:.017,w:.087,depth:.091,h:.051,y:double?.159:.105,paint:paint2,trim});
    path(p,'padded case handle',[[-.156,.08,z*.52],[-.112,.081,z+.104],[.153,.08,z+.104],[.183,.08,z*.53]],.024,trim);
    track(p,'shoulder carry strap',trim,.012,.045,.407,.274,.026,.021);
    return;
  }
  if(base==='saddlebag'||base==='legrig_wetsuit'){
    const leg=base.includes('leg');
    for(const x of [-.254,.254]) {
      pouch(p,{x,z:0,w:.152,depth:leg?.194:.267,h:.19,paint:leg?nylon:leather,trim});
      if(leg) track(p,'circumferential neoprene thigh strap',dark,x,0,.191,.254,.027,.023);
    }
    if(!leg) path(p,'connecting saddle leather',[[-.226,.109,-.188],[-.139,.071,-.136],[.128,.07,-.137],[.23,.106,-.195]],.055,leather);
    return;
  }
  if(base.includes('knapsack')){
    for(const x of [-.116,.114]){
      blob(p,'tied pant leg sack',[.176,.136,.319],[x,.132,0],clothP(0x4c6a84),{},5,12);
      path(p,'gathered pant leg drawstring',[[x-.068,.072,-.304],[x,.145,-.35],[x+.065,.063,-.302],[x+.111,.035,-.361]],.023,wood);
    }
    track(p,'waistband and carry string',canvas,0,.103,.308,.342,.027,.022);
    return;
  }
  if(base.includes('net_backpack')){
    const shape=[[-.279,-.331],[.289,-.333],[.344,.298],[.222,.36],[-.21,.338],[-.344,.257]];
    const inside=shape.map(([x,z])=>[x*.88,z*.87]);
    cutShape(p,'open mesh bag frame',shape,.032,canvas,0,[inside]);
    for(let i=-5;i<6;i++) path(p,'woven bag net crossing',[[i*.051,.05,-.319],[i*.059,.19,-.067],[i*.057,.18,.139],[i*.049,.057,.311]],.009,canvas);
    for(let i=-5;i<6;i++)path(p,'underside diagonal net strand',[[i*.047-.023,.035,-.3],[i*.056+.016,.058,.019],[i*.048+.034,.034,.317]],.007,canvas);
    for(const z of [-.28,-.192,-.103,-.009,.085,.174,.256,.313])path(p,'crosswise net strands',[[-.294,.048,z],[-.171,.164,z],[.101,.187,z],[.285,.061,z]],.009,canvas);
    for(const x of [-.237,.237])track(p,'woven carry strap',trim,x,0,.147,.338,.037,.02);
    return;
  }
  if(base.includes('wicker')){
    profile(p,'rounded woven basket body',[[0,0],[.234,0],[.282,.07],[.315,.35],[.329,.403],[.301,.43],[0,.43]],textile(base,0xa38655,'straw'),{sides:14,scale:[1,.82]});
    for(const y of [.089,.154,.221,.286,.349,.419]) profile(p,'visible horizontal wicker ribs',[[.29,y-.016],[.313,y],[.306,y+.02]],woodP(0xb19360),{sides:14,scale:[1,.824]});
    for(const x of [-.216,.216])track(p,'shoulder strap',leather,x,.104,.117,.372,.033,.027);
    return;
  }
  const sack=/hide|swag|makeshift_sling|leather_pouch|ragpouch/.test(base);
  const long=/duffel|messenger|deployment|mbag/.test(base);
  const armored=/survivor/.test(base), harness=base.includes('rig');
  const dry=base.includes('dry'), giant=base.includes('giant');
  const tactical=/deployment|dump|survivor|nomad/.test(base);
  const c=base.includes('tainted')?0x7f7472:base.includes('hide')?0x936d51:base.includes('mbag')?0x746054:color;
  const surface=sack?(base.includes('hide')||base.includes('leather')?plasticP(c):clothP(c)):dry?plasticP(0x788c86):tactical?olive:paint;
  if(harness){
    for(const x of [-.268,-.087,.084,.264]) pouch(p,{x,z:x*.3,w:.077,depth:.097,h:.142,paint:olive,trim:nylon});
    track(p,'distributed harness webbing',trim,0,.023,.402,.325,.035,.035);
    for(const x of [-.266,.266])track(p,'harness thigh straps',trim,x,.099,.156,.284,.037,.023);
    if(state) cyl(p,'active rig device indicator','y',[.084,.143,-.029],.025,.018,8,plasticP(0x65cda7),{glow:true});
    return;
  }
  const w=long?.421:giant?.365:.306,z=long?.228:sack?.312:.385,h=long?.24:giant?.271:.204;
  if(sack){
    const shell=[[-w*.7,-z*.69],[-w*.26,-z*.897],[w*.18,-z],[w*.79,-z*.7],[w,z*.14],[w*.73,z*.82],[w*.07,z],[-w*.64,z*.71],[-w,z*.229]];
    cutShape(p,'gusseted sack body',shell,.064,surface,.016);
    blob(p,'rounded and loosely filled sack',[w*.89,h*.61,z*.84],[0,h*.65,.057],surface,{},6,14);
    for(const a of [-.12,-.04,.05,.135]) stitch(p,'gathered fabric pleat',[[a*.4,h*.88,-z*.76],[a,h*1.25,-z*.29],[a*1.21,h*1.22,-z*.02]],trim,.008);
    path(p,'sack drawstring',[[-.17,.113,-.221],[0,.236,-.317],[.156,.144,-.214],[.231,.127,-.274]],.021,trim);
  } else {
    pouch(p,{w,z:-.009,depth:z,h,paint:surface,trim,flap:false});
    if(dry) bevel(p,'rolled-down waterproof closure',[-w+.016,h-.05,-z-.051,w-.016,h+.053,-z+.011],.029,surface);
    if(armored) for(const x of [-w*.72,w*.72]) patch(p,'reinforced parcel armor strip',x,h-.007,-.061,.113,z*1.35,leather);
    pouch(p,{w:w*.63,z:.074,depth:z*.57,h:.074,paint:surface,trim,y:h-.009});
  }
  if(long||base.includes('sling')) track(p,'long shoulder strap',trim,0,-.011,w*1.15,z*1.37,.031,.027);
  else for(const x of [-w*.69,w*.69]) path(p,'padded backpack straps',[[x,.055,-z+.11],[x*1.25,.044,-z-.058],[x*1.53,.034,0],[x*1.2,.038,z+.067],[x,.061,z-.04]],.032,trim);
  if(tactical) molle(p,0,h+.065,.04,w*.97,3,trim);
  if(giant) front(p,'novelty oversized back pack badge',[-.12,.094,.112,.203],-z-.013,label(0x6f6d87,'GIANT',key));
}
