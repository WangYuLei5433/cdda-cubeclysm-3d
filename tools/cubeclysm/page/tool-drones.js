// Inactive unmanned platforms. Chassis details come from the corresponding active CDDA
// descriptions as well as the inventory item. All fittings are decorative game geometry.
import { V, bevel, cyl, flat, front, hull, label, path, plasticP, rubber, steelP, top, tube } from './common-loot-kit.js';
import { cutShape, profile } from './item-workshop-kit.js';

const metal = steelP(0x99a4a4);
const iron = steelP(0x536066);
const dark = flat(0x263239);
const housing = plasticP(0x424b51);
const ivory = plasticP(0xd0d4ca);
const optic = flat(0x61929b);
const amber = flat(0xd6a256);
const indicator = flat(0x9f5249);

function camera(p, x, y, z, radius, glass = optic) {
  cyl(p, 'sensor bezel', 'z', [x,y,z], radius*1.20, .032, 12, iron);
  cyl(p, 'lens', 'z', [x,y,z-.019], radius, .012, 12, glass);
  cyl(p, 'dark center', 'z', [x,y,z-.027], radius*.53, .008, 10, dark);
}

function rotor(p, x, y, z, radius, guard, accent, angle) {
  cyl(p, 'motor bell', 'y', [x,y-.030,z], radius*.32, .060, 10, iron);
  cyl(p, 'rotor hub', 'y', [x,y+.012,z], radius*.18, .025, 10, metal);
  const pivot=p.group('parked rotor', { at:[x,y+.008,z], rotY:angle });
  for(const side of [-1,1]){
    cutShape(p, 'stationary propeller blade', [
      [side*.009,-.014], [side*radius*.49,-.026], [side*radius*.87,.000],
      [side*radius*.95,.017], [side*radius*.37,.024], [side*.01,.011],
    ], .011, dark, 0, [], { parent:pivot });
  }
  if(guard){
    const duct=p.group('rotor guard', { at:[x,y,z] });
    profile(p, 'open protective ring', [
      [radius*.97,-.020], [radius*1.06,-.026], [radius*1.13,-.008],
      [radius*1.12,.024], [radius*1.02,.035], [radius*.97,.019], [radius*.97,-.020],
    ], accent, { sides:14, parent:duct });
  }
}

const securityColors = {
  bm:[0x3f6189, 'BM'], bm2:[0x478c9a,'BM2'], bs:[0x666d70,'BS'],
  gm:[0x669977,'GM'], gr:[0x879d62,'LGR'], ym:[0xcd9a52,'OM'],
};
const hackColors = {
  bot_manhack:[0x9b5043,'M'], bot_tazer_hack:[0x5e9c99,'T'],
  bot_emp_hack:[0x897897,'E'], bot_c4_hack:[0xa66a52,'C'],
  bot_flashbang_hack:[0xd1b86a,'F'], bot_gasbomb_hack:[0x77936d,'G'],
  bot_grenade_hack:[0x7b8475,'D'],
};

function scout(p) {
  const trim=plasticP(0xa5846d);
  const deck=[
    [-.088,-.232],[.088,-.232],[.135,-.153],[.112,.210],[.067,.266],
    [-.067,.266],[-.112,.210],[-.135,-.153],
  ];
  cutShape(p,'tapered belly shell',deck,.071,housing,.066);
  hull(p,'sculpted ivory flight shell',[
    ...deck.map(([x,z])=>V(x,.134,z)),
    V(-.079,.219,-.167),V(.079,.219,-.167),V(-.063,.192,.177),V(.063,.192,.177),
  ],ivory);
  bevel(p,'brown battery door',[-.057,.178,.018,.057,.208,.210],.013,trim);
  for (const x of [-1,1]) for (const z of [-1,1]) {
    const nose = z < 0;
    const mx = x*(nose?.293:.232);
    const mz = z*(nose?.244:.265);
    const arm = [
      [x*.085,z*.102],[mx*.72,mz*.76],[mx-x*.016,mz-z*.034],
      [mx+x*.034,mz-z*.014],[mx+x*.025,mz+z*.030],[x*.085,z*.170],
    ];
    cutShape(p,'swept rotor arm',arm,.040,nose?ivory:trim,.125);
    rotor(p,mx,.194,mz,nose?.141:.119,false,trim,z*.58+x*.50);
    cyl(p,'landing foot','y',[mx,.091,mz],.034,.086,8,rubber);
  }
  bevel(p,'camera swivel housing',[-.096,.069,-.254,.096,.145,-.160],.032,dark);
  camera(p,0,.101,-.254,.047);
  for (const x of [-1,1]) {
    path(p,'antenna array upright',[[x*.080,.176,.146],[x*.151,.273,.201],[x*.199,.296,.228]],.009,iron);
  }
  path(p,'antenna array crossbar',[[-.158,.270,.202],[.158,.270,.202]],.009,iron);
}

function securityDrone(p,d) {
  const [color,marking]=securityColors[d.id.split('_').at(-1)];
  const trim=plasticP(color);
  const shape=[
    [-.114,-.253],[.114,-.253],[.181,-.171],[.156,.131],[.099,.242],
    [-.099,.242],[-.156,.131],[-.181,-.171],
  ];
  cutShape(p,'dark chassis',shape,.074,housing,.058);
  hull(p,'angled colored cowl',[
    ...shape.map(([x,z])=>V(x,.133,z)),
    V(-.112,.208,-.156),V(.112,.208,-.156),V(-.062,.199,.147),V(.062,.199,.147),
  ],trim);
  for (const x of [-1,1]) for (const z of [-1,1]) {
    path(p,'recessed motor support',[[x*.109,.12,z*.089],[x*.205,.126,z*.166],[x*.264,.126,z*.208]],.035,housing);
    rotor(p,x*.264,.168,z*.208,.128,true,trim,x*z*.77);
    cyl(p,'motor foot','y',[x*.264,.063,z*.208],.034,.066,10,rubber);
  }
  bevel(p,'recessed sensor fascia',[-.107,.102,-.262,.105,.179,-.217],.015,dark);
  camera(p,-.049,.136,-.265,.029,optic);
  for (const row of [.119,.136,.153]) {
    p.box('speaker port',[.015,row,-.270,.079,row+.007,-.264],iron);
  }
  top(p,'scanner window',[-.084,-.191,.086,-.127],.209,optic);
  top(p,'roof model marking',[-.068,-.056,.068,.098],.210,label(color,marking,d.key));
}

function microDrone(p,d) {
  const [color,marking] = hackColors[d.id];
  const trim=plasticP(color);
  const saw=d.id==='bot_manhack';
  const radius=saw?.295:.266;
  const guard=p.group('perimeter shroud',{at:[0,.126,0]});
  profile(p,'open protective ring',[
    [radius-.038,-.041],[radius-.022,-.064],[radius+.018,-.035],
    [radius+.021,.012],[radius+.001,.040],[radius-.027,.031],[radius-.038,-.041],
  ],saw?iron:trim,{sides:18,parent:guard});
  rotor(p,0,.126,0,radius-.048,false,trim,.63);
  for(const [i,a] of [0,Math.PI*2/3,Math.PI*4/3].entries()) {
    const mount=p.group('radial frame brace',{rotY:a,parent:guard});
    bevel(p,'lower frame rib',[-.026,-.091,.057,.026,-.064,radius-.010],.008,housing,{parent:mount});
    bevel(p,'rubber foot',[-.028,-.113,radius-.072,.028,-.077,radius-.011],.009,rubber,{parent:mount});
    if (saw) {
      cutShape(p,'blunt saw-shaped panel',[
        [-.064,radius-.019],[.032,radius-.022],[.090,radius+.025],[.023,radius+.076],[-.059,radius+.039],
      ],.028,trim,.007,[],{parent:mount});
    } else if(i===0) {
      bevel(p,'closed colored cartridge',[-.074,-.079,.055,.074,-.015,.257],.020,trim,{parent:mount});
    }
  }
  cyl(p,'central rotor cover','y',[0,.175,0],.051,.032,12,housing);
  top(p,'color code inlay',[-.031,-.026,.031,.026],.192,label(color,marking,d.key));
  bevel(p,'nose sensor bracket',[-.060,.064,-radius-.008,.060,.121,-radius+.047],.016,housing);
  camera(p,0,.094,-radius-.007,.025,optic);
}

function track(p,x,length,radius) {
  const cy=radius+.016;
  const spacing=length*.75;
  const ends=[-spacing/2,spacing/2];
  const wheels=[ends[0],-spacing*.16,spacing*.16,ends[1]];
  for(const z of wheels){
    const end=ends.includes(z);
    const wheelRadius=end?radius:radius*.78;
    const y=end?cy:wheelRadius+.020;
    cyl(p, end?'drive wheel':'road wheel', 'x', [x,y,z], wheelRadius,.094,12,iron);
    cyl(p, 'exposed wheel hub', 'x', [x+Math.sign(x)*.048,y,z], wheelRadius*.46,.014,10,metal);
  }
  bevel(p,'side bogie rail',[x-.052,.067,ends[0],x+.052,cy+.037,ends[1]],.012,housing);
  for(const y of [.017,cy+radius]){
    p.box('continuous rubber track', [x-.063,y-.015,ends[0],x+.063,y+.014,ends[1]], rubber);
    for(let i=0;i<9;i++) {
      const z=ends[0]+.013+i*(spacing-.026)/8;
      bevel(p,'transverse tread lug',[x-.068,y-.016,z-.010,x+.068,y+.016,z+.011],.004,iron);
    }
  }
  for(const end of [-1,1]) {
    const z=end*spacing/2;
    for(let i=0;i<7;i++){
      const theta=i*Math.PI/6;
      const pivot=p.group('track turning around drive wheel', {
        at:[x,cy+Math.cos(theta)*(radius+.007),z+end*Math.sin(theta)*(radius+.007)],
        rotX:end*theta,
      });
      p.box('curved track shoe',[-.066,-.014,-.025,.066,.014,.025],rubber,{parent:pivot});
      p.box('turning lug',[-.068,.011,-.010,.068,.019,.010],iron,{parent:pivot});
    }
  }
}

function talon(p,d) {
  const id=d.id;
  const liberty=id.endsWith('liberty');
  const pod=id.includes('m202');
  const paint=plasticP(liberty?0x7c8074:0x666d57);
  track(p,-.191,.638,.080);
  track(p,.191,.638,.080);
  bevel(p,'low protected track chassis',[-.152,.092,-.315,.152,.207,.305],.037,paint);
  hull(p,'angled upper drive housing',[
    V(-.161,.164,-.218),V(.161,.164,-.218),V(-.153,.164,.287),V(.153,.164,.287),
    V(-.103,.271,-.101),V(.103,.271,-.101),V(-.114,.247,.234),V(.114,.247,.234),
  ],paint);
  bevel(p,'unpainted maintenance hatch',[-.100,.221,.119,.104,.252,.273],.010,housing);
  bevel(p,'sloping nose bumper',[-.156,.051,-.363,.155,.140,-.268],.024,iron);
  for(const x of [-.142,.142]){
    camera(p,x,.172,-.310,.027);
    bevel(p,'track side fender',[x-.083,.195,-.285,x+.083,.238,.271],.016,paint);
  }
  for(let i=0;i<5;i++) p.box('rear grille',[-.088+i*.039,.137,.338,-.067+i*.039,.188,.346],dark);
  cyl(p,'rotating equipment deck','y',[0,.258,.004],.102,.065,12,iron);
  path(p,'folded sensor strut',[[.055,.264,-.043],[.097,.322,-.087],[.097,.371,-.133]],.023,metal);
  camera(p,.097,.369,-.132,.025);
  if(pod || liberty) {
    bevel(p,'closed stylized equipment pod',[-.092,.299,-.198,.071,.408,.157],.023,housing);
    if(liberty) {
      p.box('red upper fairing',[-.081,.399,-.172,.059,.425,.126],plasticP(0x955d51));
      p.box('blue lower stripe',[-.093,.309,-.180,-.081,.341,.139],plasticP(0x526687));

      top(p,'Liberty striped decal',[-.118,-.252,.108,-.138],.225,(c,x,y,w,h)=>{
        for(let i=0;i<7;i++) {
          c.fillStyle=i%2?'#ded9c9':'#a76359';
          c.fillRect(x,y+h*i/7,w,h/7);
        }
        c.fillStyle='#546582';
        c.fillRect(x,y,w*.43,h*.55);
      });
    } else {
      p.box('slate asset ID panel',[-.070,.408,-.083,.052,.418,.116],iron);
      for(const x of [-.057,.026]) p.box('pod face plate',[x-.023,.325,-.203,x+.023,.376,-.193],dark);
    }
  } else {
    bevel(p,'compact abstract equipment mount',[-.044,.290,-.202,.052,.366,.154],.016,housing);
    bevel(p,'equipment nose fairing',[-.028,.305,-.258,.029,.345,-.183],.009,iron);
  }
  path(p,'rear aerial',[[-.09,.213,.22],[-.095,.350,.252],[-.112,.447,.291]],.006,iron);
}

function dispatch(p,d) {
  const military=d.id.endsWith('military');
  const color=military?0x475942:0x69935b;
  const shell=plasticP(color), stripe=plasticP(military?0x7c795b:0xd2b45c);
  track(p,-.213,.731,.096);
  track(p,.213,.731,.096);
  bevel(p,'dispatch carrier underbody',[-.173,.111,-.382,.173,.252,.391],.043,iron);
  if(d.wrecked){
    for(const x of [-.154,.155]){
      bevel(p,'buckled bay wall',[x-.029,.23,-.237,x+.029,.421,.319],.010,shell);
      for(const z of [-.165,-.104,-.045,.014,.074,.133,.193,.253]){
        p.box('exposed bay mesh rib',[x-.031,.252,z-.007,x+.032,.422,z+.008],iron);
      }
    }
    bevel(p,'severed back panel',[-.145,.233,.241,.148,.403,.332],.014,housing);
    for(const [x,z] of [[-.053,-.095],[.056,.075],[-.044,.185]]){
      const mount=p.group('scorched drone in cargo bay',{at:[x,.301,z],rotY:z*7,rotZ:.18});
      profile(p,'scorched rotor ring',[[.042,0],[.057,0],[.061,.025],[.051,.034],[.042,.031],[.042,0]],
        plasticP(0x745b55),{sides:12,parent:mount});
      p.box('fried drone center',[-.018,0,-.04,.018,.032,.04],dark,{parent:mount});
    }
  }else{
    hull(p,'armored cargo housing',[
      V(-.187,.220,-.260),V(.187,.220,-.260),V(-.183,.220,.343),V(.183,.220,.343),
      V(-.144,.436,-.176),V(.144,.436,-.176),V(-.157,.436,.271),V(.157,.436,.271),
    ],shell);
    bevel(p,'rear service door',[-.136,.257,.277,.136,.378,.328],.021,housing);
    bevel(p,'dark recessed cargo hatch frame',[-.152,.419,-.202,.152,.448,.262],.016,dark);
  }
  bevel(p,'front ram nose',[-.179,.143,-.432,.179,.272,-.249],.041,shell);
  for(const x of [-.11,.11]) {
    camera(p,x,.207,-.420,.026,amber);
    bevel(p,'reinforced skirt',[x-.103,.206,-.341,x+.103,.259,.313],.017,stripe);
  }
  if(!d.wrecked){
    for(const x of [-.091,.09]) {
      bevel(p,'closed drone bay hatch',[x-.073,.435,-.182,x+.073,.462,.251],.011,shell);
      p.box('hinge',[x-.051,.452,-.176,x+.053,.472,-.146],iron);
    }
    p.box('central seam',[-.014,.447,-.197,.014,.461,.241],dark);
  }
  front(p,'guard or military panel',[-.133,.289,.133,.382],-.246,label(color,military?'NR V05':'NR 031',d.key));
  for(const x of [-.126,.126]){
    path(p,'radio antenna',[[x,.390,.261],[x*1.12,.517,.303],[x*1.27,.534,.327]],.009,iron);
  }
}

function walkerLeg(p, hip, knee, foot, paint, radius) {
  tube(p,'upper leg fairing',V(...hip),V(...knee),radius,radius*.73,8,paint);
  tube(p,'lower articulated link',V(...knee),V(...foot),radius*.52,radius*.37,8,iron);
  cyl(p,'knee joint','x',knee,radius*.86,radius*1.15,10,metal);
  const [x,y,z]=foot;
  bevel(p,'parking foot',[x-radius*.54,y-radius*.57,z-radius*.67,x+radius*.54,y+radius*.34,z+radius*.67],radius*.19,rubber);
}

function walker(p,d) {
  const id=d.id, hound=id.endsWith('hound'), spider=id.endsWith('science_bot'), plated=id.endsWith('skittergun');
  const paint=hound?plasticP(0x747e67):spider?plasticP(0x677b84):plated?ivory:plasticP(0x5d8791);
  if(hound){
    const amberShell=plasticP(0xa4864d);
    bevel(p,'dark spine chassis',[-.114,.199,-.247,.114,.326,.231],.034,housing);
    hull(p,'tapered dorsal fairing',[
      V(-.118,.293,-.220),V(.118,.293,-.220),V(-.102,.293,.227),V(.102,.293,.227),
      V(-.074,.374,-.165),V(.074,.374,-.165),V(-.071,.344,.182),V(.071,.344,.182),
    ],paint);
    bevel(p,'lowered sensor head',[-.077,.212,-.340,.077,.316,-.220],.030,housing);
    bevel(p,'upper sensor eyebrow',[-.073,.285,-.351,.073,.320,-.260],.011,amberShell);
    camera(p,0,.262,-.341,.031);
    for(const x of [-.110,.110])for(const z of [-.183,.165]){
      const s=Math.sign(x);
      const front=z<0;
      cyl(p,'rounded hip pod','x',[s*.127,.245,z],.061,.077,12,amberShell);
      walkerLeg(p,[x,.238,z],[s*.185,.149,z+(front?.103:-.098)],
        [s*.219,.046,z+(front?-.019:.061)],paint,.047);
    }
    for(const z of [.023,.059,.095,.131,.167]) p.box('side speaker vent',[.111,.227,z,.121,.278,z+.013],dark);
    return;
  }
  if(spider){
    bevel(p,'smaller forebody',[-.111,.106,-.258,.111,.222,-.039],.039,housing);
    hull(p,'faceted perforated thorax',[
      V(-.104,.155,-.105),V(.104,.155,-.105),V(-.158,.155,.146),V(.158,.155,.146),
      V(-.096,.155,.258),V(.096,.155,.258),V(-.121,.282,.042),V(.121,.282,.042),
      V(-.101,.282,.184),V(.101,.282,.184),V(0,.254,.237),
    ],paint);
    for(const x of [-.089,-.028,.028,.089])for(const z of [.052,.092,.132,.172]){
      cyl(p,'tiny vent opening','y',[x,.284,z],.011,.008,7,dark);
    }
  }else{
    cutShape(p,'insectoid waist',[
      [-.107,-.206],[.107,-.206],[.153,-.103],[.108,.026],[.148,.141],
      [.072,.226],[-.072,.226],[-.148,.141],[-.108,.026],[-.153,-.103],
    ],.108,housing,.104);
    bevel(p,'arched inspection shell',[-.105,.195,-.150,.105,.273,.201],.034,paint);
    if(plated){
      for(const x of [-.101,.101]) bevel(p,'pale side armor',[x-.061,.174,-.182,x+.061,.259,.191],.023,ivory);
      bevel(p,'enclosed equipment fairing',[-.047,.228,-.191,.055,.311,.083],.020,housing);
    }else bevel(p,'folded equipment arm',[-.065,.205,-.151,.069,.269,.080],.023,iron);
  }
  const legs=spider?[-.182,-.062,.058,.175]:[-.174,0,.172];
  for(const side of [-1,1])for(const z of legs){
    const spread=z*(spider?.61:.32);
    const outer=spider?.351+.070*(1-Math.abs(z)/.182):.299;
    walkerLeg(p,[side*.112,.152,z],[side*(spider?.257:.231),spider?.282:.210,z+spread*.45],
      [side*outer,.043,z+spread],paint,spider?.039:.046);
  }
  const nose=spider?-.257:-.207;
  camera(p,0,.157,nose,.031);
  if (spider) {
    for (const x of [-.061,.061]) camera(p,x,.174,-.251,.016,amber);
  } else if (!plated) {
    for (const x of [-.103,.103]) bevel(p,'forked sensor fairing',[x-.027,.12,-.239,x+.027,.186,-.169],.013,paint);
  }
}

const families = [
  [microDrone, 'bot_manhack bot_emp_hack bot_c4_hack bot_flashbang_hack bot_gasbomb_hack bot_grenade_hack bot_tazer_hack'],
  [securityDrone, 'bot_lab_security_drone_bm bot_lab_security_drone_bm2 bot_lab_security_drone_bs bot_lab_security_drone_gm bot_lab_security_drone_gr bot_lab_security_drone_ym'],
  [scout, 'bot_robofac_camspy'],
  [talon, 'bot_secubot bot_secubot_liberty bot_talon_m202a1'],
  [dispatch, 'bot_dispatch bot_dispatch_military'],
  [walker, 'bot_skitterbot'],
  [walker, 'bot_robofac_skittergun'],
  [walker, 'bot_robofac_hound'],
  [walker, 'bot_science_bot'],
];

export const DRONE_BUILDERS = Object.fromEntries(
  families.flatMap(([build, ids]) => ids.split(' ').map((id) => [id, build])),
);
