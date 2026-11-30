import { blob, flat, lump, plasticP, rng, shade, speckle } from './item-kit.js';
import { cyl, path } from './common-loot-kit.js';
import { cutShape, oval, profile } from './item-workshop-kit.js';

const white = plasticP(0xf4e9cc);
const yolk = plasticP(0xefad37);
const slate = plasticP(0x656b65);
const leaf = plasticP(0x638551);
const gel = { glass: true };
const dark = plasticP(0x3b393d);

function eggShape(p, name, paint, [x,y,z], [rx,ry,rz], opts = {}) {
  profile(p,name,[
    [0,y],[rx*.59,y+ry*.12],[rx*.93,y+ry*.36],[rx,y+ry*.67],[rx*.94,y+ry*1.04],
    [rx*.72,y+ry*1.49],[rx*.45,y+ry*1.80],[0,y+ry*2],
  ],paint,{at:[x,z],scale:[1,rz/rx],sides:10,...opts});
}

const shellColors = {
  egg_chickadee:0xe5ddd0, egg_chicken:0xe0b88a, egg_cormorant:0xb7c7af, egg_duck_domestic:0xbecb9b,
  egg_goose:0xe6dbc1, egg_goose_canadian:0xd9d3ba, egg_guinea_fowl:0xbfb391, egg_moorhen:0xcabb99,
  egg_pheasant:0xa8aa77, egg_pigeon:0xe1dfdb, egg_skink_fivelined:0xf2e4c9, egg_turkey:0xcbb49c,
  egg_turkey_domestic:0xdbbdab, egg_turtle_painted:0xd9cfbc, egg_turtle_snapping_common:0xe5dfcd,
  egg_waxwing:0x9baaa9, egg_woodpecker:0xf1e4d9, egg_wormsnake:0xc2b49f,
};

function shell(p,id) {
  const col = shellColors[id] ?? (id==='pickled_egg' ? 0xf0e7c8 : 0xe3d2b6);
  const freckles = /chickadee|turkey|guinea|moorhen|waxwing/.test(id);
  const rounded = id.includes('turtle');
  const narrow = id.includes('skink') || id.includes('snake');
  const paint = speckle(id,col,[shade(col,freckles ? .65 : .94),shade(col,1.06)],freckles ? .27 : .09);
  const parent = p.group('egg resting at a slight angle',{at:[0,.319,0],rotZ:narrow ? .94 : rounded ? .15 : .67});
  eggShape(p,id==='pickled_egg'?'smooth peeled surface':'unbroken shell',id==='pickled_egg'?white:paint,
    [0,-.36,0],[narrow ? .235 : rounded ? .346 : .301,narrow ? .465 : .381,.304],{parent});
}

function roe(p,{id,key}) {
  const cured=id.includes('cur');
  const darkRoe = cured || id.includes('sturgeon') || id.includes('razorclaw');
  const colour = darkRoe ? 0x634b47 : /salmon|trout/.test(id) ? 0xdd7c46 : [0xd99d64,0xc9a172,0xd9ac78,0xce8d67,0xc7b685][key%5];
  const rand=rng(id);
  if (cured) {
    profile(p,'shallow container',[[0,0],[.334,0],[.4,.077],[.438,.214],[.389,.214],[.365,.095],[0,.095]],slate,{sides:14});
  } else {
    blob(p,'connected roe base',[.329,.075,.287],[0,.076,0],plasticP(shade(colour,.85)),{},3,12);
  }
  const spots=[[0,0],...oval(0,0,.125,.109,7),...oval(.01,0,.284,.229,13)];
  for (const [i,[a,b]] of spots.entries()) {
    const radius=.049+rand()*.031, x=a+(rand()-.5)*.07, z=b+(rand()-.5)*.047;
    const centerY=(cured?.081:.034)+radius+(i<8 ? .076 : .034)*rand();
    blob(p,'rounded individual fish egg',[radius,radius*.92,radius*.94],[x,centerY,z],plasticP(shade(colour,.88+rand()*.26)),{},5,8);
  }
  if (id==='curing_roe_active') for (const [x,z] of [[-.12,.18],[.15,-.12],[.11,.05],[-.2,-.072]]) {
    lump(p,'visible salt crystals',[.036,.022,.038],white,id+x,{},[x,.211,z]);
  }
}

function frog(p,{id,description,key}) {
  const oranges=description.includes('oranges');
  const spiral=description.includes('spiral');
  const strand=/long strand|buoy-line|short strands/.test(description);
  const few=description.includes('surprisingly few');
  const vegetation=/vegetation|green_frog/.test(description+id);
  const thin=/film|thin sheet/.test(description);
  const polar=/polar|dark brown on top/.test(description);
  const darkEggs=/caviar|black eggs/.test(description);
  const rand=rng(id);
  const paint = plasticP(oranges?0xd98c4f:id==='egg_pickerel_frog'?0xac996e:0x879b87);
  const embryo = plasticP(oranges?0xcb763e:polar?0x533829:darkEggs?0x231d25:[0x292b30,0x353039,0x393327][key%3]);
  let settings;
  if (spiral) settings=Array.from({length:10},(_,i)=>{const t=i/9,a=t*Math.PI*2.4,r=.046+t*.308; return [r*Math.cos(a),r*Math.sin(a),.079+t*.015];});
  else if (strand) {
    const linked=id==='egg_spade_frog';
    settings=Array.from({length:10},(_,i)=>{
      const t=(linked?i%5:i)/(linked?4:9);
      return [(t-.5)*(linked?.55:.76)+(linked&&i>=5?.08:0),Math.sin(t*5)*.078+(linked&&i>=5?.166:0),.081+(i%3)*.01];
    });
  }
  else if (few) settings=[[-.19,.122,.126],[.011,.073,.124],[.187,-.06,.106],[.014,-.16,.116]];
  else settings=[[0,0,.15],...oval(0,0,.24,.206,darkEggs?12:7).map(([x,z])=>[x,z,darkEggs?.096:.127])];
  const line=settings.map(([x,z])=>[x,.055,z]);
  if (vegetation) cutShape(p,'blade of pond vegetation',[[-.48,.15],[-.49,.08],[.07,-.13],[.42,-.28],[.359,-.137],[-.17,.091]],.031,leaf);
  if (id==='egg_spade_frog') {
    path(p,'first short jelly strand',line.slice(0,5),.047,paint,gel);
    path(p,'second short jelly strand',line.slice(5),.047,paint,gel);
  } else if (strand || spiral) path(p,'connected gelatin strand',line,.045,paint,gel);
  else blob(p,'continuous jelly mat',[.312,.055,.268],[0,.052,0],paint,gel,3,10);
  for (const [i,[x,z,r]] of settings.entries()) {
    const h=(thin?.48:.82)*r, y=h+(i===0 && id==='egg_mink_frog' ? .15 : .025);
    const j=.93+rand()*.12;
    if (i===0 && id==='egg_mink_frog') blob(p,'lower egg cluster',[.157,.117,.152],[x,.12,z],paint,gel,4,10);
    if (polar) blob(p,'pale lower pole',[r*.66,h*.36,r*.63],[x,y-h*.22,z],plasticP(0xc3b893),{},4,8);
    blob(p,'pigmented embryo',[r*.624*j,h*.56,r*.59],[x,y+h*.23,z],embryo,{},5,8);
    blob(p,'translucent individual egg capsule',[r*j,h,r*.96],[x,y,z],paint,gel,5,10);
    if (id === 'egg_wood_frog') {
      for(const s of [-1,1]) path(p,'emerging embryo limb',[[x,y+h*.41,z],[x+s*r*.45,y+h*.68,z+r*.24],[x+s*r*.67,y+h*.48,z+r*.42]],.009,embryo);
    }
  }
}

function larva(p,id,radius) {
  const segments = [[-.147,.137,.043],[-.096,.151,-.065],[.008,.163,-.084],[.115,.157,-.012],[.113,.165,.079]];
  for (const [j,[x,y,z]] of segments.entries()) {
    const r=radius*(1-j*.058);
    blob(p,'curled inhabitant',[r,r*.68,r*.84],[x,y,z],plasticP(j===0?0x9c7450:0xc0aa87),{},3,8);
  }
  if (id==='egg_centipede' || id==='egg_grasshopper') {
    for (const [x,y,z] of segments.slice(1,id==='egg_grasshopper'?2:5)) for(const s of [-1,1]) {
      path(p,'folded larval leg',[[x,y,z],[x-.003,y+.057,z+s*.077],[x+.057,y+.017,z+s*.1]],.009,dark);
    }
  }
}

function otherEgg(p,{id,description,key}) {
  const silk=id.includes('spider');
  const leafEgg=/egg_(butterfly|moth)$/.test(id);
  if (leafEgg) {
    const shape=[[-.458,.154],[-.244,-.217],[.093,-.254],[.452,-.112],[.292,.103],[-.12,.243]];
    cutShape(p,'attached to leaf',shape,.035,leaf);
    path(p,'leaf midrib',[[-.384,.044,.131],[.001,.052,-.032],[.411,.043,-.121]],.012,plasticP(0x9aab6a));
    for (const [i,[x,z]] of [[-.235,.065],[-.112,-.063],[-.084,.094],[.019,.035],[.076,-.112],[.169,-.022],[.212,-.13]].entries()) {
      eggShape(p,'leaf egg',plasticP(id.endsWith('moth')?0xd9d09c:0xdce6ad),[x,.035,z],[.065,.089+(i%3)*.009,.064]);
    }
    return;
  }
  if (id==='egg_mantis' || /roach/.test(id)) {
    const mantis=id==='egg_mantis';
    const paint=plasticP(mantis?0xa78b5e:0x875743);
    blob(p,'oblong egg case with rounded ends',[.42,.17,.23],[0,.168,0],paint,{},6,14);
    const rib=plasticP(mantis?0xba9769:0x9d6950);
    for(let i=0;i<8;i++){
      const x=(i-3.5)*.095, r=Math.sqrt(1-(x/.425)**2);
      const section=[];
      for(let j=0;j<7;j++){
        const a=Math.PI*(.12+.76*j/6);
        section.push([x,.171+.166*r*Math.sin(a),.228*r*Math.cos(a)]);
      }
      path(p,'raised shell rib tapering into the case',section,.016,rib);
    }
    path(p,'continuous narrow egg-case seam',[[-.36,.256,0],[-.22,.315,0],[0,.344,0],[.217,.317,0],[.365,.249,0]],.01,plasticP(mantis?0x89613c:0x673d31));
    return;
  }
  if (silk) {
    const colour=id.endsWith('widow') ? 0xdcc99f : id.endsWith('wolf') ? 0xbcafa8 : 0xdedbd2;
    const width=/widow|wolf/.test(id)?.347:.32;
    const h=id.endsWith('trapdoor')?.166:.252;
    const paint=speckle(id,colour,[shade(colour,.86),shade(colour,1.075)],.32);
    blob(p,'compact fibrous silk egg sac',[.376,h,width],[0,h,0],paint,{},6,12);
    for(let i=0;i<4;i++){
      const points=Array.from({length:15},(_,j)=>{
        const a=Math.PI*j/14, b=i*Math.PI/4;
        return [.379*Math.cos(a)*Math.cos(b),h+.993*h*Math.sin(a),width*Math.cos(a)*Math.sin(b)];
      });
      path(p,'silk wrapping flush with capsule',points,.01,paint);
    }
    if (id.endsWith('widow')) for(const [x,z] of oval(0,0,.29,.24,9)) {
      path(p,'short projecting silk tuft',[[x,h,z],[x*1.09,h+.048,z*1.12]],.01,paint);
    }
    return;
  }
  if (id==='egg_snail' || id==='egg_slug' || id==='egg_fly' || id==='egg_mosquito') {
    for (const [x,z] of [[-.22,-.113],[-.225,.084],[-.057,.018],[.075,-.13],[.123,.086],[.283,-.02]]) {
      const narrow=/fly|mosquito/.test(id);
      blob(p,'small egg in cluster',[narrow?.068:.119,narrow?.061:.111,.112],[x,narrow?.062:.111,z],plasticP(narrow?0xd1cea7:0xdad4b5),{},4,8);
    }
    return;
  }
  const internal=/larva|something hard|spindly|mutant fish fry|twitching legs/.test(description);
  const yellow=id==='egg_lady_bug';
  const lit=id==='egg_firefly';
  const col=yellow?0xeac24f:lit?0x9dde76:id==='egg_mole_cricket'?0x9a7659:id==='egg_antlion'?0xf3e2bd:id==='ant_egg_acid'?0xa6b976:[0xded2ae,0xc5c3a1,0xe1d0b1,0xd4bba4][key%4];
  const paint=speckle(id,col,[shade(col,.72),shade(col,1.09)],id.includes('cricket')?.42:.13);
  const elongated=/grasshopper|lady_bug|locust|worm|strider|silverfish|cicada/.test(id);
  if (internal) {
    if (id==='egg_antlion') lump(p,'hard core inside white egg',[.17,.081,.134],plasticP(0xb4a181),id,{},[.04,.081,-.036]);
    else if(id==='egg_mutant_salmon') {
      const flesh=plasticP(0xb98170);
      path(p,'curved pink fish fry',[[-.182,.176,.041],[-.09,.18,-.071],[.058,.17,-.074],[.153,.139,.044]],.057,flesh);
      blob(p,'fish fry head',[.112,.074,.069],[-.163,.184,.056],flesh,{},4,8);
      blob(p,'dark eye inside membrane',[.028,.023,.026],[-.19,.236,.018],dark,{},4,8);
      cutShape(p,'embryo tail fin',[[.127,-.008],[.258,.025],[.303,.136],[.145,.093]],.022,flesh,.139);
    } else larva(p,id,.078);
    blob(p,'translucent egg membrane', [elongated?.467:.397,id==='egg_lady_bug'?.135:.209,elongated?.215:.331],[0,id==='egg_lady_bug'?.153:.207,0],paint,gel,6,12);
  } else {
    const parent=p.group('egg on its side',{at:[0,.206,0],rotZ:elongated?1.27:.74});
    eggShape(p,'intact egg casing',paint,[0,-.357,0],[elongated?.202:.308,elongated?.462:.36,elongated?.198:.285],{parent,...(lit?{glow:true}:{})});
    if (lit) blob(p,'subtle pale luminous center',[.137,.079,.126],[.082,.322,.004],plasticP(0xb8df8b),{glow:true},3,8);
  }
}

function fried(p,x,z,y,seasoned) {
  const edges=oval(x,z,.328,.248,12).map(([a,b],i)=>[x+(a-x)*(i%3===0?.87:1),z+(b-z)*(i%4===0?.83:1)]);
  cutShape(p,'scorched egg-white edge',edges,.031,plasticP(0xb97f47),y);
  cutShape(p,'sunny-side-up white',edges.map(([a,b])=>[x+(a-x)*.927,z+(b-z)*.93]),.025,white,y+.026);
  blob(p,'runny golden yolk',[.137,.075,.153],[x-.021,y+.063,z+.028],yolk,{},4,10);
  if(seasoned) for(const [a,b] of [[-.23,-.052],[.165,.032],[.182,-.12],[-.118,.164],[.089,-.147]]) {
    cyl(p,'cracked pepper or herb','y',[x+a,y+.055,z+b],.014,.009,5,leaf);
  }
}

function meal(p,{id}) {
  if (id.includes('sandwich')) {
    const corners=[[-.42,-.31],[.39,-.31],[.4,.34],[-.386,.343]];
    const bread=plasticP(0xaa7146);
    const topHalf=[[-.42,-.308],[.394,-.308],[-.25,.177]];
    cutShape(p,'toasted bottom slice',corners,.093,bread);
    if (id==='caviar_egg_sandwich') {
      for(const [x,z] of [[-.24,.05],[.06,.122],[.222,-.099]]) {
        cyl(p,'sliced boiled egg white','y',[x,.115,z],.114,.055,10,white);
        cyl(p,'boiled yolk disk','y',[x,.145,z],.067,.011,10,yolk);
        for(const [a,b] of oval(x,z,.052,.057,5)) blob(p,'dark roe on sliced egg',[.023,.019,.023],[a,.172,b],dark,{},3,6);
      }
    } else fried(p,0,.026,.092,id.startsWith('deluxe'));
    cutShape(p,'top toast triangle',topHalf,.084,bread,.181);
    cutShape(p,'inner toasted crumb',topHalf.map(([x,z])=>[x*.93-.006,z*.94-.012]),.009,plasticP(0xd0a068),.264);
    return;
  }
  if (id.includes('fried')) {
    fried(p,0,0,0,/seasoned|deluxe/.test(id));
    if (id==='deluxe_fried_eggs') {
      cutShape(p,'fold of melted cheese',[[.158,-.116],[.274,-.201],[.332,-.098],[.264,-.011],[.157,-.04]],.024,plasticP(0xd49240),.055);
      for (const [x,z] of [[.258,-.14],[.31,-.078],[.221,-.067]]) blob(p,'fresh diced garnish',[.037,.027,.03],[x,.087,z],leaf,{},3,7);
    }
    return;
  }
  if (id.includes('omelet')) {
    const outline=[[-.411,.112],[-.388,-.094],[-.24,-.249],[-.032,-.288],[.261,-.213],[.408,-.052],[.423,.136],[.171,.233],[-.079,.252],[-.314,.213]];
    const bottom=plasticP(0xc39149);
    const top=plasticP(0xe5ba62);
    cutShape(p,'lower folded egg sheet',outline,.066,bottom);
    cutShape(p,'top flap pulled back from the filling',outline.map(([x,z])=>[x*.94,z*.83+.069]),.074,top,.139);
    blob(p,'folded hinge of the omelet',[.31,.087,.107],[.01,.091,.164],top,{},5,10);
    for(const [i,[x,z]] of [[-.266,-.156],[-.171,-.193],[-.041,-.224],[.09,-.223],[.211,-.164],[.296,-.095]].entries()){
      const palette=id==='omelet'?[0xd7973e,0xe2b14b]:id==='supreme_omelet'?[0x9e493b,0x879047,0xdfa647]:[0x80914a,0xc07743,0xdcb648];
      blob(p,'filling protruding from the fold',[.078,.048,.067],[x,.106,z],plasticP(palette[i%palette.length]),{},4,7);
    }
    return;
  }
  const sauce=id==='menemen';
  const color=sauce?0xbc6646:id==='egg_salad'?0xe0d0a1:0xe1b857;
  profile(p,'shallow dish',[[0,0],[.29,0],[.41,.129],[.423,.162],[.388,.167],[.333,.074],[0,.073]],slate,{sides:12});
  blob(p,'soft egg mixture',[.326,.083,.295],[0,.115,0],plasticP(color),{},3,12);
  const rand=rng(id);
  for (const [x,z] of [[0,0],...oval(0,0,.18,.152,8),...oval(0,0,.286,.23,12)]) {
    const pal=sauce?[0xe3bd66,0xbf573f,0x80964e]:[0xf1dfac,0xe3b14c,0xefc36a];
    blob(p,'folded egg pieces',[.044+rand()*.053,.035,.049+rand()*.032],[x,.153+rand()*.058,z],flat(pal[Math.floor(rand()*3)]),{},3,6);
  }
}

export function egg(p, d) {
  if (Object.hasOwn(shellColors,d.id) || /^(boiled|pickled)_egg$/.test(d.id)) return shell(p,d.id);
  if (d.name.includes('frog\'s eggs')) return frog(p,d);
  if ((/roe$/.test(d.name) && !d.id.includes('mutant_salmon')) || d.id==='cured_roe') return roe(p,d);
  if ((/^egg_/.test(d.id) && d.id!=='egg_salad') || /^ant_egg/.test(d.id)) return otherEgg(p,d);
  return meal(p,d);
}
