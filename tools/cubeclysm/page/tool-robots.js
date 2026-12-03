// Dormant robot inventory props. Limbs and fittings are decorative, static meshes.
import { V, bevel, cyl, flat, front, hull, path, plasticP, rubber, steelP, top, tube } from './common-loot-kit.js';
import { cutShape } from './item-workshop-kit.js';

const frame = steelP(0x505d62);
const joint = steelP(0x768388);
const dark = flat(0x242e33);
const ivory = plasticP(0xd7d7c8);
const blue = plasticP(0x517e91);
const orange = plasticP(0xc57b40);
const bone = plasticP(0xb0a184);
const gold = steelP(0xb59656);
const quartz = plasticP(0xb2b7c8);

function link(p, name, from, to, width, paint, opts) {
  tube(p,name,V(...from),V(...to),width,width*.78,8,paint,opts);
}

function faceplate(p, mode, parent) {
  const cyborg = mode === 'broken' || mode === 'prototype';
  const face = mode === 'surgery' ? bone : plasticP(mode === 'broken' ? 0x8b8271 : cyborg ? 0x9a7e71 : 0xc9b1a1);
  const opts = { parent };
  bevel(p,'head shell',[-.114,1.12,-.093,.114,1.38,.100],.043,cyborg?frame:ivory,opts);
  bevel(p,'molded face',[-.092,1.145,-.117,.092,1.349,-.064],.024,face,opts);
  if (mode === 'surgery') {
    bevel(p,'clouded face shield',[-.104,1.223,-.141,.104,1.352,-.097],.018,plasticP(0x779a9c),opts);
    bevel(p,'surgical mask',[-.084,1.143,-.136,.084,1.235,-.099],.013,blue,opts);
    for (const y of [1.164,1.183,1.202]) {
      p.box('mask pleat',[-.062,y,-.138,.062,y+.004,-.135],flat(0x8fb3b7),opts);
    }
    return;
  }
  for (const x of [-.044,.044]) {
    p.box('face eye slit',[x-.017,1.265,-.120,x+.017,1.276,-.113],dark,opts);
  }
  const z = -.120;
  const ends = mode === 'grocery' ? 1.207 : 1.193;
  path(p,'mouth seam',[[-.035,ends,z],[-.018,1.193,z],[.018,1.193,z],[.035,ends,z]],.004,dark,opts);
  if (cyborg) {
    bevel(p,'asymmetric temple casing',[.054,1.234,-.130,.116,1.329,.016],.014,frame,opts);
    for (const x of [.069,.086,.104]) {
      path(p,'exposed temple wiring',[[x,1.311,-.132],[x,1.343,-.113],[x,1.365,-.040]],.005,orange,opts);
    }
  }
}

function arm(p, side, level, paint, parent, { damaged = false, lower = false } = {}) {
  const opts = { parent };
  const shoulder = [side*.190,level,.007];
  const elbow = [side*(lower?.340:.245),level-.113,lower?.016:-.028];
  const wrist = [side*(lower?.334:damaged?.272:.215),level-(damaged?.150:.254),lower?-.057:-.126];
  cyl(p,'shoulder joint','x',shoulder,.057,.074,10,joint,opts);
  link(p,'upper arm shell',shoulder,elbow,.048,paint,opts);
  cyl(p,'elbow joint','x',elbow,.034,.066,10,frame,opts);
  link(p,damaged?'exposed arm link':'forearm shell',elbow,wrist,damaged?.021:.045,damaged?joint:paint,opts);
  if (damaged) return;
  link(p,'palm',wrist,[wrist[0],wrist[1]-.047,wrist[2]-.016],.038,paint,opts);
  for (const offset of [-.019,0,.019]) {
    const x = wrist[0]+offset;
    link(p,'parked finger',[x,wrist[1]-.039,wrist[2]-.013],[x,wrist[1]-.072,wrist[2]-.030],.009,joint,opts);
  }
}

function android(p, { id, wrecked }) {
  const grocery = id.includes('grocery');
  const surgery = id.includes('surgical');
  const nurse = id.includes('nurse');
  const damaged = wrecked || id.includes('busted') || id.includes('broken');
  const mode = grocery ? 'grocery' : surgery ? 'surgery' : nurse ? 'nurse' : damaged ? 'broken' : 'prototype';
  const service = grocery || nurse || surgery;
  const clad = surgery ? bone : service ? ivory : frame;
  const trim = grocery ? plasticP(damaged?0x8d7c5f:0xc38b4c) : surgery ? blue : nurse ? plasticP(0x629a8b) : joint;
  // On its back, with inactive limbs gathered around the body.
  const parent = p.group('reclined android',{rotX:Math.PI/2});
  const opts = { parent };
  bevel(p,'torso frame',[-.181,.578,-.101,.181,1.104,.112],.054,frame,opts);
  bevel(p,'shaped chest shell',[-.173,.719,-.146,.173,1.085,-.034],.053,clad,opts);
  bevel(p,'recessed chest panel',[-.106,.799,-.153,.101,.988,-.119],.022,trim,opts);
  bevel(p,'segmented waist',[-.120,.516,-.076,.120,.740,.081],.032,trim,opts);
  cyl(p,'neck collar','y',[0,1.107,.008],.060,.075,10,joint,opts);
  faceplate(p,mode,parent);

  for (const side of [-1,1]) {
    arm(p,side,1.035,clad,parent,{damaged:damaged && (side === 1 || grocery)});
    if (nurse || surgery) arm(p,side,.770,clad,parent,{lower:true});
  }

  if (surgery) {
    bevel(p,'single bone roller cowl',[-.176,.076,-.126,.176,.547,.121],.059,bone,opts);
    bevel(p,'lower chassis seam',[-.172,.156,-.132,.172,.201,.109],.013,frame,opts);
    for (const x of [-.112,.112]) {
      cyl(p,'parked base roller','x',[x,.106,-.028],.102,.101,12,rubber,opts);
    }
  } else {
    for (const side of [-1,1]) {
      const x = side*.082;
      const knee = [side*.093,.314,-.031];
      const boot = [side*.103,.099,.007];
      link(p,'thigh shell',[x,.565,.009],knee,.076,clad,opts);
      cyl(p,'knee joint','x',knee,.051,.100,10,joint,opts);
      link(p,'shin shell',knee,boot,.057,side===1&&damaged?frame:clad,opts);
      bevel(p,'heel and sole',[boot[0]-.064,.018,-.091,boot[0]+.064,.121,.071],.025,rubber,opts);
    }
  }

  if (grocery) {
    bevel(p,'store service badge',[-.093,.918,-.159,.036,1.017,-.141],.010,orange,opts);
    p.box('badge inset',[-.078,.964,-.161,.016,.984,-.157],ivory,opts);
  } else if (nurse) {
    p.box('medical badge horizontal',[-.051,.886,-.157,.051,.909,-.150],ivory,opts);
    p.box('medical badge vertical',[-.012,.850,-.158,.012,.943,-.150],ivory,opts);
  } else if (!service) {
    for (const x of [-.109,-.076,-.043]) {
      path(p,'torso cable',[[x,1.062,-.135],[x-.01,.969,-.163],[x+.043,.838,-.155],[x,.734,-.096]],.008,orange,opts);
    }
  }
}

function cleaner(p) {
  const paint = plasticP(0x92a499);
  bevel(p,'rubber perimeter bumper',[-.294,.043,-.336,.294,.159,.349],.065,rubber);
  bevel(p,'rounded waste tank',[-.257,.128,-.254,.257,.453,.289],.083,paint);
  bevel(p,'upper service cover',[-.208,.423,-.235,.208,.498,.246],.031,ivory);
  bevel(p,'black sensor band',[-.172,.282,-.279,.172,.365,-.226],.023,dark);
  for (const x of [-.103,.103]) cyl(p,'inset range sensor','z',[x,.322,-.280],.027,.009,12,blue);
  cyl(p,'recessed deck scanner','y',[0,.491,-.135],.068,.040,14,dark);
  top(p,'yellow access marker',[-.110,.048,.110,.187],.500,orange);
  for (const x of [-.177,.177]) cyl(p,'visible base brush','y',[x,.060,-.309],.104,.034,14,joint);
  for (const x of [-.240,.240]) cyl(p,'recessed traction wheel','x',[x,.091,.095],.085,.096,12,rubber);
  path(p,'parked rear service handle',[[-.139,.399,.251],[-.139,.478,.295],[.139,.478,.295],[.139,.399,.251]],.015,frame);
}

// Compact street fixtures share a heavy base and differ by their visible work surface.
function fixture(p, { id }) {
  const light = id.endsWith('searchlight');
  const horn = id.endsWith('speaker');
  const heavy = id.endsWith('antimateriel');
  const wide = id.endsWith('crows_m240');
  const narrow = id.endsWith('rifleturret');
  const riot = id.endsWith('riot');
  const bodyColor = heavy ? 0x606c71 : wide ? 0x787359 : narrow ? 0x5b6867 : riot ? 0x7e879e : 0x737e68;
  const accent = light ? orange : horn ? blue : plasticP(bodyColor);
  cyl(p,'pedestal foot','y',[0,.056,.056],.226,.099,10,frame);
  for (const [x,z] of [[0,-.206],[-.201,.174],[.201,.174]]) {
    link(p,'folded base brace',[x*.4,.103,z*.4],[x,.051,z],.046,frame);
    cyl(p,'base shoe','y',[x,.027,z],.053,.041,8,rubber);
  }
  cyl(p,'closed swivel collar','y',[0,.134,.054],.142,.104,12,joint);
  if (light) {
    for (const x of [-.172,.172]) {
      bevel(p,'lamp cradle cheek',[x-.020,.157,-.054,x+.020,.319,.136],.013,accent);
      cyl(p,'cradle pivot','x',[x,.273,.039],.050,.061,10,frame);
    }
    cyl(p,'deep lamp housing','z',[0,.278,.039],.152,.172,16,frame);
    cyl(p,'lamp reflector rim','z',[0,.278,-.054],.137,.035,16,joint);
    cyl(p,'unlit reflector','z',[0,.278,-.074],.114,.013,16,plasticP(0x9eaaa4));
  } else if (horn) {
    hull(p,'flared speaker shroud',[
      V(-.082,.193,.117),V(.082,.193,.117),V(-.082,.337,.117),V(.082,.337,.117),
      V(-.208,.174,-.147),V(.208,.174,-.147),V(-.208,.347,-.147),V(.208,.347,-.147),
    ],accent);
    bevel(p,'speaker lip',[-.207,.173,-.161,.207,.346,-.131],.013,frame);
    front(p,'recessed speaker aperture',[-.180,.192,.180,.329],-.163,dark);
    for (const y of [.214,.241,.268,.295]) p.box('speaker grille',[-.168,y,-.170,.168,y+.009,-.163],joint);
  } else {
    const w = heavy?.178:wide?.159:riot?.153:narrow?.107:.125;
    const nose = heavy?-.280:wide?-.256:narrow?-.283:riot?-.208:-.222;
    bevel(p,'closed equipment shroud',[-w,.176,nose,w,.363,.212],.039,accent);
    bevel(p,'forward blanked cover',[-w*.76,.211,nose-.008,w*.77,.325,nose+.021],.012,frame);
    bevel(p,'side viewing block',[w-.027,.197,-.153,w+.045,.293,.083],.014,frame);
    bevel(p,'inset inspection window',[w-.016,.223,-.162,w+.030,.269,-.151],.007,blue);
    top(p,'upper inset panel',[-w*.64,-.103,w*.66,.141],.365,frame);
    for (const x of [-w*.42,0,w*.42]) p.box('stamped lid rib',[x-.009,.366,-.093,x+.009,.374,.116],joint);
    if (heavy) {
      bevel(p,'protective rear hood',[-.144,.323,.102,.141,.402,.230],.020,frame);
    }
    if (wide) {
      bevel(p,'asymmetric closed side cover',[-.211,.194,-.082,-.135,.309,.132],.015,accent);
    }
  }
}

function yrax(p, { id }) {
  if (id.endsWith('trifacet')) {
    hull(p,'featureless quartz pyramid',[
      V(-.285,0,.202),V(.285,0,.202),V(0,0,-.332),V(0,.392,.021),
    ],quartz);
  } else if (id.endsWith('delta')) {
    const wing = [[0,-.39],[.271,.159],[.228,.201],[.057,.093],[0,.252],[-.057,.093],[-.228,.201],[-.271,.159]];
    cutShape(p,'dark alloy broadhead',wing,.031,frame,.011);
    hull(p,'faceted center spine',[V(0,.041,-.389),V(-.074,.042,.060),V(0,.062,.213),V(.074,.042,.060),V(0,.096,-.024)],gold);
  } else {
    const foot = [[-.151,-.115],[.116,-.139],[.164,.031],[.037,.143],[-.149,.096]];
    cutShape(p,'carved gold base',foot,.088,gold);
    hull(p,'asymmetric gold monolith',[
      ...foot.map(([x,z])=>V(x,.086,z)), V(-.143,.735,-.087),V(.097,.896,-.121),
      V(.140,.776,.037),V(.042,.850,.122),V(-.116,.660,.091),
    ],gold);
  }
}

const families = [
  [android, 'bot_grocerybot bot_grocerybot_busted bot_broken_cyborg bot_prototype_cyborg'],
  [android, 'bot_nursebot bot_nl_surgicalbot'],
  [cleaner, 'bot_hazmatbot'],
  [fixture, 'bot_antimateriel bot_crows_m240 bot_rifleturret bot_turret bot_turret_riot bot_turret_searchlight bot_turret_speaker'],
  [yrax, 'bot_yrax_trifacet bot_yrax_delta bot_golden_monolith'],
];

export const ROBOT_BUILDERS = Object.fromEntries(
  families.flatMap(([build,ids]) => ids.split(' ').map(id => [id,build])),
);
