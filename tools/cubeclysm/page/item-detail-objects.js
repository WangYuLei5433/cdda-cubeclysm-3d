import { blob, clothP, lump, paperP, plasticP, rng, steelP, stoneP, woodP } from './item-kit.js';
import { bevel, cyl, front, label, path, top, tube, V } from './common-loot-kit.js';
import { cutShape, oval, profile } from './item-workshop-kit.js';

const dark = plasticP(0x35393e);
const steel = steelP(0xb2babc);
const brass = steelP(0xb59a63);
const red = plasticP(0xad4b45);
const ivory = paperP(0xe6dec9);
const canvas = clothP(0x686d56);
const glass = { glass:true };
const metal = { metal:true };

function openTray(p, w, z, h, paint) {
  bevel(p,'tray base',[-w,0,-z,w,.053,z],.012,paint);
  for(const x of [-w+.023,w-.023]) bevel(p,'raised end wall',[x-.022,.036,-z,x+.022,h,z],.012,paint);
  for(const a of [-z+.024,z-.024]) bevel(p,'raised side wall',[-w+.012,.036,a-.024,w-.012,h,a+.024],.012,paint);
}

export function kit(p, {id,key}) {
  if (id==='oxy_torch') {
    openTray(p,.428,.305,.204,canvas);
    bevel(p,'reinforced tote bottom',[-.432,0,-.309,.432,.062,.306],.026,dark);
    for (const x of [-.276,.263]) {
      path(p,'stitched upright handle',[[x,.049,-.31],[x,.244,-.31],[x,.361,-.202],[x,.37,.16],[x,.24,.297],[x,.057,.306]],.019,clothP(0x837259));
    }
    path(p,'bright brass torch neck',[[-.23,.182,-.023],[.014,.175,-.02],[.237,.161,-.039],[.34,.151,-.121]],.037,brass);
    cyl(p,'ribbed torch handle','x',[-.197,.157,-.022],.062,.30,12,dark);
    cyl(p,'control collar','x',[.009,.165,-.027],.072,.04,12,brass);
    for(const z of [-.096,.059]) cyl(p,'hand valve knob','z',[.016,.19,z],.051,.059,10,z<0?red:plasticP(0x52706b));
    path(p,'detached cutting attachment',[[.308,.09,.18],[.181,.116,.129],[-.044,.118,.132],[-.145,.118,.178]],.027,brass);
    path(p,'coiled hose tucked into tote',[[.364,.117,-.172],[.106,.099,-.221],[-.231,.091,-.21],[-.343,.094,-.093],[-.309,.102,.174],[-.22,.1,.209],[.256,.087,.21]],.026,red);
    front(p,'workshop tote sewn tag',[-.123,.094,.147,.172],-.307,label(0x665043,'TORCH KIT',key));
    return;
  }
  if (id==='nailgun') {
    const body=plasticP(0xb68b48);
    bevel(p,'horizontal framing nailer motor housing',[-.36,.173,-.14,.215,.394,.143],.058,body);
    bevel(p,'air cap',[-.457,.166,-.117,-.323,.365,.118],.036,dark);
    bevel(p,'nailer shoe plate',[.18,.218,-.072,.454,.286,.075],.012,steel);
    bevel(p,'nailer slotted nose',[.325,.195,-.062,.467,.324,.063],.013,dark);
    const grip=p.group('clear sloping pistol-grip profile',{at:[-.172,.225,0],rotZ:-.39});
    bevel(p,'rubber overmolded grip',[-.085,-.258,-.088,.09,.044,.088],.033,dark,{parent:grip});
    path(p,'raised grip treads',[[-.1,-.22,-.09],[.025,-.155,-.09],[.076,-.116,-.09]],.012,steel,{parent:grip});
    path(p,'closed trigger guard',[[.107,.256,0],[.095,.152,0],[.021,.106,0],[-.164,.108,0]],.023,body);
    path(p,'short trigger',[[.035,.249,0],[.01,.177,0],[-.047,.158,0]],.019,steel);
    bevel(p,'narrow lower nail magazine',[-.294,0,-.055,.348,.091,.055],.018,steel);
    path(p,'magazine feed rails',[[.05,.047,-.056],[.266,.074,-.056],[.371,.213,-.056]],.022,dark);
    path(p,'magazine feed rails',[[.05,.047,.056],[.266,.074,.056],[.371,.213,.056]],.022,dark);
    front(p,'maker badge',[-.299,.232,.149,.353],-.143,label(0x605238,'NAILER',key));
    p.root.rotation.x=Math.PI/2;
    return;
  }
  const labGlass=plasticP(0xa9c3bf);
  bevel(p,'lab stand heavy base',[-.406,0,-.283,.364,.049,.283],.018,dark);
  cyl(p,'retort stand rod','y',[-.283,.421,.189],.024,.793,10,steel);
  blob(p,'round boiling flask',[.143,.107,.126],[-.207,.163,-.121],labGlass,glass,5,12);
  cyl(p,'vertical fractionating column','y',[-.207,.437,-.121],.042,.475,12,labGlass,glass);
  for(const y of [.29,.359,.428,.497,.566]) cyl(p,'inner column baffle','y',[-.207,y,-.121],.032,.018,8,plasticP(0x729694));
  const a=V(-.174,.643,-.121), b=V(.266,.325,-.121);
  tube(p,'water jacket',a,b,.062,.062,10,labGlass,glass);
  tube(p,'inner condenser tube',a,b,.022,.022,10,plasticP(0x779b94));
  path(p,'cooling jacket stubs',[[.041,.486,-.119],[.075,.574,-.119],[.157,.572,-.119]],.019,labGlass,glass);
  path(p,'support clamp',[[-.282,.346,.177],[-.231,.349,-.09]],.021,steel);
  path(p,'condenser support clip',[[-.279,.501,.173],[-.031,.504,.129],[.087,.508,-.10]],.016,steel);
  profile(p,'fraction collection beaker',[[0,0],[.082,0],[.101,.023],[.111,.144],[.096,.144],[.088,.027],[0,.027]],labGlass,{at:[.301,-.136],sides:12,...glass});
  cyl(p,'small distillate collection','y',[.301,.053,-.136],.09,.039,12,plasticP(0xa5b9a6));
}

export function roll(p,{id,key}) {
  if (id.includes('ecig')) {
    const refill=id==='advanced_ecig', body=plasticP(refill?0x455967:0x406d69), w=refill?.134:.091;
    bevel(p,'electronic cigarette battery body',[-.425,0,-w,.26,w*1.82,w],.019,body);
    bevel(p,'flattened black mouthpiece',[.225,.021,-w*.8,.457,w*1.6,w*.79],.031,dark);
    cyl(p,'base indicator lens','x',[-.423,w*.92,0],.033,.008,10,plasticP(0x9fc8b5));
    if(refill) {
      bevel(p,'visible cartridge chamber',[.12,.042,-w*.96,.269,w*1.78,w*.95],.014,plasticP(0x829f9b));
      cyl(p,'round power button','y',[-.086,w*1.85,0],.05,.018,10,dark);
      bevel(p,'charge display',[-.281,w*1.78,-.061,-.164,w*1.88,.061],.007,plasticP(0x9bbabd));
    } else top(p,'disposable unit stripe',[-.352,-w*.76,.143,w*.76],w*1.83,label(0x527a79,'VAPOR',key));
    return;
  }
  const flare=id==='handflare', cigar=id.includes('cigar'), joint=id.includes('joint'), butt=/butt|roach/.test(id);
  if (butt) {
    const r=cigar?.21:.134, body=cigar?woodP(0x77533e):paperP(0xc6bba0);
    cyl(p,'short wrinkled remnant','x',[-.039,r,0],r,.497,10,body,{},r*.92);
    cyl(p,'scorched wrapper','x',[.173,r,0],r*.99,.112,10,plasticP(0x503f36),{},r*.91);
    lump(p,'uneven black ash tip',[.048,r*.86,r*.87],stoneP(0x535052),id,{},[.234,.017,0]);
    for(const [x,z] of [[.281,.114],[.333,-.084],[.315,.063]]) blob(p,'fallen ash flake',[.035,.019,.028],[x,.019,z],stoneP(0x79716b),{},3,6);
    path(p,'crumpled wrapper crease',[[-.237,r*1.91,0],[-.082,r*1.92,.019],[.107,r*1.8,-.021]],.009,ivory);
    return;
  }
  const r=flare?.145:cigar?.104:.064, center=r, body=flare?red:cigar?woodP(0x84583a):ivory;
  cyl(p,flare?'red flare tube':cigar?'rolled tobacco leaf':'paper roll','x',[0,center,0],r,.775,12,body,{},joint?r*.65:r);
  if(flare) {
    cyl(p,'covered striker','x',[-.398,center,0],r*1.05,.114,12,dark);
    cyl(p,'plastic end cap','x',[.397,center,0],r*1.03,.073,12,red);
    top(p,'flare print',[-.293,-.077,.311,.076],r*1.986,label(0x8e423d,'FLARE',key));
    return;
  }
  const end=woodP(cigar?0x5b4033:0x84664c);
  cyl(p,'cut tobacco end','x',[-.389,center,0],r*.943,.008,10,end);
  if (joint) {
    tube(p,'twisted paper tip',V(.355,center,0),V(.437,center,.013),.028,.01,7,ivory);
  } else {
    const filter=cigar?paperP(0xc2a063):paperP(0xbc905f);
    cyl(p,cigar?'decorative band':'cork-pattern filter','x',[.301,center,0],r+.002,cigar?.068:.177,12,filter);
  }
}

export function casing(p,{id}) {
  const hull=id==='shot_hull';
  const narrow=id==='22_casing', shoulder=id==='223_casing';
  const r=hull?.206:narrow?.101:shoulder?.126:.16;
  const rim=id==='357mag_casing'||narrow;
  const parent=p.group('empty case on its side',{at:[-.438,r*(rim?1.14:1.06),0],rotZ:-Math.PI/2});
  const mouth=shoulder?r*.64:r*.97;
  const sleeve=hull?red:brass;
  profile(p,'closed case head and rim',[[0,0],[r*(rim?1.13:1.03),0],[r*(rim?1.13:1.03),.057],[r*.89,.07],[r*.89,.097],[r,.106],[r,.155],[0,.155]],brass,{parent,sides:12});
  profile(p,'hollow case outside and mouth rim',[
    [r,.129],[r,.56],[mouth,shoulder?.68:.62],[mouth,.862],[mouth*.76,.862],
  ],sleeve,{parent,sides:12});
  profile(p,'dark open case interior',[
    [mouth*.76,.862],[mouth*.76,.737],[r*.77,.55],[r*.76,.157],[0,.157],
  ],hull?plasticP(0x723938):steelP(0x745f3c),{parent,sides:12});
  profile(p,'inset dark spent primer',[[0,-.002],[r*.42,-.002],[r*.42,.009],[0,.009]],dark,{parent,sides:8});
}

const scraps = {
  feces_dog:[0x5b4535,[[-.269,.073,.054],[-.12,.085,-.085],[.047,.078,.007],[.149,.078,.142]]],
  feces_manure:[0x6f593c,[[-.243,.048,.121],[-.203,.068,-.095],[.084,.052,-.133],[.247,.031,.108]]],
};

export function debris(p,{id}) {
  const rand=rng(id);
  if (id in scraps) {
    const [color,line]=scraps[id], manure=id==='feces_manure';
    for(const [i,[x,y,z]] of line.entries()) blob(p,manure?'pressed organic clod':'dry irregular segment',[
      manure?.223:.136,y,manure?.214:.104,
    ],[x,y,z],stoneP(color+i*0x040302),{},4,8);
    if(manure) for(let i=0;i<7;i++){
      const x=(rand()-.5)*.57,z=(rand()-.5)*.38;
      path(p,'embedded dry straw',[[x,.079,z],[x+.083,.124,z+.044]],.01,woodP(0xa68a51));
    }
    return;
  }
  if(id==='cannabis') {
    const green=clothP(0x638452);
    path(p,'branch stem',[[-.416,.028,0],[-.19,.062,-.015],[.067,.077,.002],[.36,.086,-.017]],.021,woodP(0x858048));
    for(const [cx,cz] of [[-.22,-.019],[.045,.072],[.207,-.104]]) {
      for(let i=0;i<7;i++){
        const a=(i-3)*.41-1.34,l=.11+(.19-.041*Math.abs(i-3));
        const dx=Math.cos(a),dz=Math.sin(a);
        const blade=[[0,0],[l*.35,-.043],[l*.49,-.033],[l*.57,-.047],[l*.68,-.024],[l*.75,-.032],[l,0],[l*.72,.031],[l*.6,.027],[l*.48,.045],[l*.3,.035]];
        cutShape(p,'serrated narrow leaflet',blade.map(([u,v])=>[cx+u*dx-v*dz,cz+u*dz+v*dx]),.015,green,.072);
      }
    }
    return;
  }
  if(id==='wire_barbed') {
    const line=[...oval(0,0,.396,.296,18),[.397,0]];
    for(let j=0;j<2;j++) path(p,'coiled stiff wire',line.map(([x,z])=>[x*(1-j*.16),.043+j*.047,z*(1-j*.16)]),.018,steel);
    for(const [x,z] of line.filter((_,i)=>i%3===1)) {
      path(p,'paired sharp barbs',[[x-.061,.045,z-.043],[x,.058,z],[x+.049,.088,z+.046]],.011,steel);
    }
    return;
  }
  if(id==='storage_line') {
    path(p,'woven gear line',[[-.44,.027,.143],[-.3,.037,-.133],[-.08,.038,-.092],[.163,.031,.136],[.413,.037,.065]],.026,canvas);
    for(const [x,z] of [[-.31,-.122],[-.106,-.09],[.151,.13],[.37,.076]]) {
      cutShape(p,'open carabiner',oval(x,z-.082,.074,.095,10),.028,steel,.018,[oval(x+.01,z-.085,.041,.064,10)]);
      path(p,'carabiner gate',[[x-.043,.052,z-.135],[x-.053,.053,z-.047]],.012,dark);
    }
    return;
  }
  if(id==='seed_potato_raw') {
    cutShape(p,'quartered potato skin',[[0,-.382],[.169,-.28],[.327,-.115],[.342,.117],[.163,.268],[-.184,.06]],.252,woodP(0x9c7750));
    cutShape(p,'two pale potato cut faces',[[0,-.351],[.142,-.249],[.307,-.111],[.317,.1],[.16,.235],[-.141,.058]],.043,ivory,.23);
    for (const [x,z] of [[.106,-.214],[.289,.058],[-.06,.07]]) blob(p,'visible potato eye',[.027,.019,.031],[x,.265,z],woodP(0x85704c),{},3,7);
    return;
  }
  if(id==='spike') {
    tube(p,'slightly off-center steel spike',V(-.397,.088,-.015),V(.388,.039,.03),.091,.008,5,steel);
    bevel(p,'hammered mushroom head',[-.433,0,-.126,-.315,.182,.115],.02,dark);
    return;
  }
  if(id==='fishing_hook_basic') {
    const line=[[-.357,.033,-.174],[-.244,.035,-.17],[.095,.038,-.153],[.282,.038,-.106],[.335,.041,.045],[.23,.039,.166],[.057,.037,.152],[.008,.035,.071]];
    path(p,'curved fishing hook',line,.028,steel);
    path(p,'inward barb',[[.012,.034,.069],[.084,.035,.132],[.058,.035,.058]],.015,steel);
    cutShape(p,'small tie eyelet',oval(-.36,-.172,.058,.061,10),.043,steel,.013,[oval(-.36,-.172,.027,.028,10)]);
    return;
  }
  lump(p,'rounded grey pebble',[.36,.19,.29],stoneP(0x87827c),id);
}

export function container(p,{id,key}) {
  if(id==='gun_lock') {
    path(p,'vinyl-coated security cable',[[.18,.071,.08],[.384,.069,.055],[.374,.062,-.24],[.164,.045,-.314],[-.154,.041,-.318],[-.274,.061,-.19],[-.173,.08,.08]],.039,plasticP(0x95615a));
    bevel(p,'lock body',[-.247,0,.025,.255,.162,.267],.042,dark);
    cyl(p,'lock cylinder','z',[0,.081,.271],.063,.014,10,steel);
    bevel(p,'small key and teeth',[.139,.014,.316,.358,.057,.371],.014,brass);
    cyl(p,'small key bow','y',[.133,.033,.345],.062,.039,12,brass);
    return;
  }
  if(id==='box_pistol') {
    const foam=clothP(0x52555c);
    openTray(p,.426,.24,.123,dark);
    for(const x of [-.291,-.116,.06,.235]) for(const z of [-.135,0,.137]) {
      blob(p,'egg-crate foam padding',[.062,.045,.052],[x,.078,z],foam,{},3,6);
    }
    const parent=p.group('hinged raised lid',{at:[0,.12,.215],rotX:-.79});
    bevel(p,'opened clamshell lid',[-.432,0,-.01,.432,.064,.451],.029,dark,{parent});
    bevel(p,'lid foam insert',[-.376,.054,.042,.376,.098,.415],.015,foam,{parent});
    for(const x of [-.251,.252]) {
      cyl(p,'hinge pin','x',[x,.116,.211],.029,.141,10,steel);
      bevel(p,'front case toggle',[x-.055,.062,-.26,x+.055,.115,-.222],.01,steel);
    }
    path(p,'case carrying handle',[[-.135,.06,-.242],[-.14,.068,-.32],[.128,.068,-.32],[.137,.061,-.246]],.028,dark);
    return;
  }
  if(id==='primer_tray') {
    openTray(p,.442,.23,.077,dark);
    for(let i=0;i<7;i++) for(let j=0;j<5;j++) {
      profile(p,'empty molded well',[[.023,.049],[.035,.049],[.035,.077],[.021,.077],[.023,.049]],dark,{at:[(i-3)*.112,(j-2)*.071],sides:7});
    }
    bevel(p,'sliding cardboard sleeve',[.059,.081,-.243,.456,.117,.242],.01,paperP(0xd2b18a));
    top(p,'sleeve product panel',[.069,-.215,.441,.209],.118,label(0x73745c,'TRAY',key));
    return;
  }
  if(id==='bag_body_bag') {
    const tarp=clothP(0x373a40);
    bevel(p,'rectangular heavy plastic bag',[-.465,0,-.167,.466,.075,.166],.024,tarp);
    bevel(p,'central zipper track',[-.417,.069,-.014,.412,.086,.012],.005,steel);
    for(const x of [-.316,.318]) for(const s of [-1,1]) {
      path(p,'woven carrying loop',[[x-.048,.044,s*.146],[x-.078,.023,s*.222],[x+.066,.024,s*.224],[x+.05,.042,s*.145]],.015,tarp);
    }
    bevel(p,'zipper pull',[-.44,.084,-.016,-.38,.102,.016],.006,steel);
    return;
  }
  if(id.startsWith('ammunition_can')) {
    const small=id.endsWith('_30'), paint=steelP(small?0x657359:0x535e4b), z=small?.188:.243;
    bevel(p,'steel ammo can',[-.422,0,-z,.425,.474,z],.024,paint);
    bevel(p,'lapped steel lid',[-.435,.45,-z-.013,.437,.522,z+.013],.009,paint);
    path(p,'small folding carry handle',[[-.186,.523,0],[-.161,.586,0],[.165,.586,0],[.19,.526,0]],.023,steel);
    for(const x of [-.234,.218]) bevel(p,'handle mounting bracket',[x-.032,.505,-.036,x+.04,.547,.044],.009,steel);
    bevel(p,'end clamp',[-.452,.3,-.097,-.419,.469,.1],.009,steel);
    front(p,'faded yellow stencil',[-.298,.093,.31,.333],-z-.001,label(small?0x576353:0x586048,small?'30 CAN':'50 CAN',key));
    return;
  }
  if(id==='gasfilter_sm') {
    const paint=plasticP(0x767c70);
    profile(p,'short mask filter and threaded collar',[[0,0],[.299,0],[.31,.041],[.378,.054],[.42,.129],[.42,.261],[.365,.301],[.181,.301],[.159,.368],[.113,.368],[.117,.32],[0,.294]],paint,{sides:16});
    for(const y of [.319,.343,.363]) cyl(p,'thread ring','y',[0,y,0],.164,.013,12,steel,{open:true});
    for(const [x,z] of oval(0,0,.29,.29,9)) cyl(p,'radial filter inlet','y',[x,.294,z],.026,.025,8,dark);
    return;
  }
  blob(p,'spherical extinguisher canister',[.327,.294,.323],[0,.294,0],red,{},5,12);
  cyl(p,'plastic heat plug','y',[0,.596,0],.099,.083,10,dark);
  top(p,'fire safety marking',[-.172,-.09,.173,.095],.564,label(0xa8413d,'FIRE',key));
  path(p,'pull tab',[[.053,.628,0],[.169,.665,.025],[.196,.62,.018],[.088,.61,.009]],.016,steel);
}

function bowl(p,name,x,z,y,r,paint,opts={}) {
  profile(p,name,[[0,y],[r*.5,y],[r*.89,y+.093],[r,y+.22],[r*.76,y+.22],[r*.64,y+.106],[0,y+.081]],paint,{at:[x,z],sides:12,...opts});
}

export function pipe(p,{id}) {
  const wooden=id==='pipe_tobacco', water=id==='pipe_water', slim=id==='crackpipe';
  const paint=wooden?woodP(0x875b41):plasticP(water?0x84b0ae:0xa6c3c4), opts=wooden?{}:glass;
  if(water) {
    profile(p,'clear bulb and vertical mouth tube',[
      [0,0],[.246,0],[.279,.058],[.276,.197],[.194,.322],[.13,.39],[.129,.748],[.147,.769],
      [.144,.807],[.112,.807],[.105,.397],[.162,.319],[.218,.223],[.216,.054],[0,.054],
    ],paint,{sides:14,...opts});
    cyl(p,'small seated water volume','y',[0,.113,0],.212,.105,14,plasticP(0x8caeab),opts);
    path(p,'side tube',[[.171,.18,-.13],[.292,.272,-.24],[.378,.372,-.3]],.044,plasticP(0x7dada9),opts);
    bowl(p,'open sea-green glass side bowl',.382,-.302,.319,.124,plasticP(0x66938d),opts);
    return;
  }
  const r=wooden?.183:slim?.112:.154;
  bowl(p,wooden?'carved wooden pipe bowl':'hand blown bowl',-.244,.055,0,r,paint,opts);
  const line=[[-.231,.082,-.027],[-.075,.068,-.044],[.143,.062,-.061],[.362,.125,-.069]];
  if(slim) path(p,'fine straight glass stem',[[-.231,.082,.034],[.422,.082,.034]],.039,paint,opts);
  else {
    path(p,'curved pipe stem',line,wooden?.048:.073,wooden?dark:paint,opts);
    bevel(p,'flattened mouthpiece',[.306,.093,-.112,.432,.143,-.024],.014,wooden?dark:paint,opts);
  }
}
