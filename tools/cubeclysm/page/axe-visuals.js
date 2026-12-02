// Stylized inventory props. Profiles describe the displayed silhouettes in the XZ plane.
import { V, bevel, fill, layers, plasticP, shade, steelP } from './common-loot-kit.js';
import { speckle, stoneP, woodP } from './item-kit.js';
import { cutShape } from './item-workshop-kit.js';
import { add } from './lowpoly.js';

const steel = steelP(0x3d464b);
const satinFinish = (color) => speckle(`satin${color}`,color,[shade(color,1.04),shade(color,.97)],.18);
const satin = satinFinish(0x9ea9ae);
const castIron = steelP(0x4a4843);
const fireEnamel = steelP(0x9e382d);
const finishedWood = (color) => layers(plasticP(color), (ctx,x,y,w,h) => {
  for (let i = 2; i < w-1; i += 3) fill(ctx,x+i,y,1,h,shade(color,.94));
});
const wood = finishedWood(0xa97a53);
const paleWood = finishedWood(0xbe9464);
const darkWood = finishedWood(0x795b42);
const roughWood = woodP(0x795b42);
const rubber = plasticP(0x34393a);
const cord = plasticP(0x6b604e);
const iceAlloy = steelP(0x557d82);
const safetyOchre = plasticP(0xbc873e);
const centerY = .048;

const variants = {
  ax:'wood', hatchet:'hatchet', fire_ax:'fire', crash_axe:'crash', iceaxe:'ice',
  pickaxe:'pick', bronze_pickaxe:'bronzePick', clinch_cutter:'clinch',
  bronze_axe:'bronze', copper_ax:'copper', primitive_axe:'stone',
  primitive_adze:'adze', hand_axe:'stoneHead', makeshift_axe:'metalHead',
  brush_axe:'bill', bronze_brush_axe:'bronzeBill', bronze_brush_pole:'bronzePole',
  brush_handaxe:'shortBill', bronze_brush_handaxe:'shortBronzeBill', bill_hook:'poleBill',
  throwing_axe:'throwing', halberd:'halberd', halberd_fake:'fakeHalberd', halberd_crude:'crudeHalberd',
};
for (const id of ['battleaxe','ch_battleaxe','hc_battleaxe','lc_battleaxe','mc_battleaxe','qt_battleaxe','battleaxe_fake','battleaxe_inferior']) {
  variants[id] = 'battle';
}

// x, lateral center, half width, half height at each cross section of the curved handles.
const timberHaft = [
  [-.49,-.039,.021,.019],[-.476,-.041,.034,.024],[-.438,-.033,.037,.025],
  [-.354,-.016,.029,.022],[-.23,-.026,.022,.020],[-.11,-.029,.020,.020],
  [.055,-.019,.022,.021],[.235,.006,.026,.024],[.39,.004,.029,.025],
];
const campHaft = [
  [-.49,-.051,.018,.018],[-.469,-.050,.037,.025],[-.416,-.033,.037,.025],
  [-.30,-.009,.029,.022],[-.195,-.004,.025,.022],[-.025,-.018,.024,.022],
  [.157,-.015,.026,.024],[.37,.001,.031,.025],
];
const rescueHaft = [
  [-.49,-.056,.019,.017],[-.466,-.056,.036,.024],[-.405,-.030,.033,.023],
  [-.277,-.009,.025,.020],[-.205,-.009,.023,.019],[.048,-.021,.021,.019],
  [.225,-.013,.025,.021],[.365,0,.033,.024],
];
const iceHaft = [
  [-.49,.010,.008,.008],[-.448,.012,.017,.016],[-.402,.011,.020,.018],
  [-.243,.005,.020,.019],[-.215,.002,.018,.016],[.010,-.035,.017,.014],
  [.137,-.047,.017,.014],[.247,-.034,.017,.015],[.365,-.004,.020,.018],
];
const oldHaft = [
  [-.49,0,.016,.016],[-.463,0,.024,.022],[-.352,.004,.025,.022],
  [-.252,.004,.022,.021],[.042,.005,.021,.020],[.259,0,.025,.023],[.368,0,.025,.023],
];
const handHaft = [
  [-.49,0,.030,.022],[-.461,0,.041,.026],[-.384,-.007,.037,.025],
  [-.255,-.008,.032,.021],[-.173,-.004,.037,.024],[-.140,0,.042,.025],[.14,0,.022,.017],
];

function face(points, outward, side) {
  const [a,b,c,d=c] = points;
  const normal = b.clone().sub(a).cross(c.clone().sub(a));
  return {
    p: normal.dot(outward) < 0 ? [...points].reverse() : points,
    side,
    wm: Math.max(a.distanceTo(b), c.distanceTo(d), .01),
    hm: Math.max(b.distanceTo(c), a.distanceTo(d), .01),
  };
}

function handleSection(p, name, stations, finish) {
  const rings = stations.map(([x,z,width,height]) =>
    Array.from({length:8}, (_,i) => {
      const angle = (i+.5)*Math.PI/4;
      return V(x,centerY+height*Math.sin(angle),z+width*Math.cos(angle));
    }));
  const faces = [];
  for (let i = 0; i < rings.length-1; i++) {
    for (let j = 0; j < 8; j++) {
      const next = (j+1)%8;
      const angle = (j+1)*Math.PI/4;
      faces.push(face(
        [rings[i][j],rings[i][next],rings[i+1][next],rings[i+1][j]],
        V(0,Math.sin(angle),Math.cos(angle)), `shaft-${i}-${j}`,
      ));
    }
  }
  for (const [ring,sign] of [[rings[0],-1],[rings.at(-1),1]]) {
    for (let j = 1; j < 7; j++) {
      faces.push(face([ring[0],ring[j],ring[j+1]],V(sign,0,0),`end-${sign}-${j}`));
    }
  }
  add(p,name,faces,finish);
}

function haft(p, style) {
  const split = (stations, at, grip, shaft) => {
    handleSection(p,'contoured grip',stations.slice(0,at+1),grip);
    handleSection(p,'shaft',stations.slice(at),shaft);
  };
  switch (style) {
    case 'wood': return handleSection(p,'curved wooden haft',timberHaft,paleWood);
    case 'hatchet': return handleSection(p,'curved wooden haft',campHaft,wood);
    case 'fire': return handleSection(p,'curved wooden haft',rescueHaft,paleWood);
    case 'crash':
      handleSection(p,'safety heel cap',rescueHaft.slice(0,2),safetyOchre);
      return split(rescueHaft.slice(1),3,rubber,steel);
    case 'ice': return split(iceHaft,4,rubber,iceAlloy);
    case 'clinch': return split(campHaft,4,rubber,castIron);
    case 'shortBill': return handleSection(p,'wooden grip',handHaft.slice(0,6),wood);
    case 'shortBronzeBill': return handleSection(p,'wooden grip',handHaft.slice(0,6),darkWood);
    case 'bill':
    case 'bronzeBill': return handleSection(p,'wooden haft',[...timberHaft.slice(0,7),[.17,.004,.021,.016]],wood);
    case 'bronzePole':
    case 'poleBill': return handleSection(p,'wooden haft',[...oldHaft.slice(0,5),[.245,.001,.021,.016]],wood);
    case 'pick': return handleSection(p,'wooden haft',rescueHaft,wood);
    case 'stone':
    case 'adze': return handleSection(p,'rough wooden haft',oldHaft,roughWood);
    case 'battle':
    case 'throwing': return split(oldHaft,3,cord,darkWood);
    default: return handleSection(p,'wooden haft',oldHaft,wood);
  }
}

// The bevel joins the cheeks at full depth and narrows to a thin rim at the outline.
function blade(p, name, spine, edge, thickness, body, highlight, inset) {
  const inner = edge.map(([x,z]) => [x+inset[0],z+inset[1]]);
  const cheek = thickness/2;
  const tread = inner.map(([x,z],i) => [
    (x+edge[i][0])/2,(z+edge[i][1])/2,
  ]);
  const bevelShoulder = thickness*.40;
  const rim = thickness*.12;
  const vertex = ([x,z],height) => V(x,centerY+height,z);
  const facets = [];
  cutShape(p,name,[...spine,...inner],thickness,body,centerY-cheek);
  for (let i = 0; i < edge.length-1; i++) {
    const j = i+1;
    const [a,b] = [inner[i],inner[j]];
    const [c,d] = [edge[i],edge[j]];
    for (const sign of [-1,1]) {
      const A = vertex(a,sign*cheek);
      const B = vertex(b,sign*cheek);
      const C = vertex(tread[i],sign*bevelShoulder);
      const D = vertex(tread[j],sign*bevelShoulder);
      facets.push(face([A,B,D,C],V(0,sign,0),`shoulder-${sign}-${i}`));
      facets.push(face([C,D,vertex(d,sign*rim),vertex(c,sign*rim)],V(0,sign,0),`bevel-${sign}-${i}`));
    }
    facets.push(face([vertex(c,-rim),vertex(d,-rim),vertex(d,rim),vertex(c,rim)],
      V(-inset[0],0,-inset[1]),`edge-${i}`));
  }
  for (const [i,j] of [[0,1],[edge.length-1,edge.length-2]]) {
    const [x,z] = edge[i];
    const outward = V(x-edge[j][0],0,z-edge[j][1]);
    const A = vertex(tread[i],-bevelShoulder);
    const B = vertex(tread[i],bevelShoulder);
    facets.push(face([vertex(inner[i],-cheek),A,B,vertex(inner[i],cheek)],outward,`shoulder-end-${i}`));
    facets.push(face([A,vertex(edge[i],-rim),vertex(edge[i],rim),B],outward,`bevel-end-${i}`));
  }
  add(p,'bright blade face',facets,highlight);
}

// The edge runs from the toe to the heel. Distinct profiles also read clearly in the inventory.
const bits = {
  wood: {
    spine:[[.290,-.018],[.401,-.021],[.419,.066]],
    edge:[[.461,.203],[.405,.221],[.342,.228],[.281,.224],[.225,.208]],
    inset:[.006,-.036],
  },
  hatchet: {
    spine:[[.303,-.013],[.419,-.011],[.439,.061]],
    edge:[[.465,.149],[.412,.187],[.344,.199],[.274,.199],[.218,.179]],
    inset:[.007,-.031],
  },
  fire: {
    spine:[[.287,-.022],[.428,-.020],[.445,.061]],
    edge:[[.465,.175],[.425,.208],[.37,.23],[.308,.235],[.252,.222]],
    inset:[.005,-.040],
  },
  crash: {
    spine:[[.283,-.021],[.386,-.019],[.444,.038]],
    edge:[[.443,.099],[.415,.144],[.371,.176],[.315,.194],[.258,.193]],
    inset:[-.009,-.029],
  },
  battle: {
    spine:[[.299,-.010],[.407,-.008],[.415,.089],[.445,.155]],
    edge:[[.475,.206],[.426,.249],[.359,.273],[.286,.272],[.213,.241],[.178,.198]],
    inset:[.013,-.039],
  },
  halberd: {
    spine:[[.287,-.013],[.406,-.013],[.407,.070]],
    edge:[[.436,.145],[.386,.189],[.329,.212],[.265,.219],[.189,.191]],
    inset:[.010,-.031],
  },
  throwing: {
    spine:[[.327,-.012],[.430,-.020],[.427,.071]],
    edge:[[.469,.162],[.417,.190],[.357,.202],[.287,.188]],
    inset:[.005,-.034],
  },
  clinch: {
    spine:[[.301,-.013],[.420,-.014],[.422,.068]],
    edge:[[.431,.145],[.381,.164],[.329,.167],[.276,.158]],
    inset:[0,-.025],
  },
  bronze: {
    spine:[[.300,-.012],[.402,-.012],[.427,.060]],
    edge:[[.458,.156],[.413,.194],[.352,.213],[.288,.208],[.229,.184]],
    inset:[.007,-.034],
  },
  stone: {
    spine:[[.295,-.009],[.416,-.019],[.441,.069]],
    edge:[[.453,.133],[.411,.184],[.339,.190],[.289,.173],[.249,.126]],
    inset:[.012,-.028],
  },
};

function axeBit(p, style, side, body, edge) {
  const profile = bits[style] ?? (/halberd/i.test(style) ? bits.halberd : bits.bronze);
  const mirror = (points) => points.map(([x,z]) => [x,z*side]);
  blade(p,side < 0 ? 'opposing axe blade' : 'axe blade',mirror(profile.spine),mirror(profile.edge),
    style === 'battle' ? .052 : .056,body,edge,[profile.inset[0],profile.inset[1]*side]);
}

function headOnly(p, style) {
  if (style === 'stoneHead') {
    blade(p,'knapped stone head',[[.26,-.08],[.15,-.20],[-.16,-.18],[-.32,-.095]],
      [[-.39,.028],[-.29,.176],[-.095,.274],[.12,.261],[.32,.142]],.095,
      stoneP(0x716863),stoneP(0xafa498),[.007,-.055]);
  } else {
    blade(p,'salvaged steel head',[[.29,-.085],[.12,-.155],[-.20,-.14],[-.29,-.04]],
      [[-.35,.091],[-.21,.211],[-.02,.248],[.18,.235],[.33,.167]],.079,steel,satin,[.014,-.05]);
  }
}

function pickHead(p, style, body, edge) {
  const ice = style === 'ice';
  const spine = [[.298,-.018],[.417,-.007],[.422,.070],[.402,.147],[.367,.215]];
  const pick = [[.311,.299],[.285,.267],[.302,.217],[.323,.142],[.315,.070]];
  blade(p,'curved pick head',spine,pick,ice ? .036 : .049,body,edge,[.022,-.009]);
  if (ice) {
    bevel(p,'hammer back',[.295,.018,-.123,.403,.078,-.004],.012,body);
    bevel(p,'hammer face',[.294,.021,-.128,.405,.075,-.109],.006,edge);
    cutShape(p,'heel spike',[[-.50,.008],[-.432,-.001],[-.432,.024]],.019,edge,.039);
  } else {
    blade(p,'opposite flattened wedge',[[.415,.006],[.408,-.068],[.376,-.203]],
      [[.345,-.282],[.304,-.282],[.309,-.163],[.298,-.061]],.047,body,edge,[.017,.013]);
  }
  bevel(p,'central head collar',[.288,.012,-.036,.420,.084,.043],.013,body);
}

function hookedHead(p, style, body, edge) {
  const hand = /^short/.test(style);
  const pole = /pole/i.test(style);
  const heel = hand ? -.18 : pole ? .211 : .125;
  const tip = hand ? .505 : .465;
  const hook = hand ? .15 : .184;
  blade(p,'billhook blade',
    [[heel,-.020],[tip-.179,-.037],[tip-.073,-.017],[tip-.021,.036],[tip,.091]],
    [[tip-.015,hook],[tip-.057,hook+.028],[tip-.091,hook+.018],[tip-.111,hook-.010],
      [tip-.124,.103],[tip-.238,.078],[heel,.057]],.044,body,edge,[.004,-.026]);
  if (style === 'poleBill') {
    cutShape(p,'rear hook and crest',[[.223,.004],[.408,.015],[.502,-.016],[.426,-.046],
      [.353,-.051],[.316,-.115],[.280,-.139],[.292,-.063]],.032,body,.032);
    bevel(p,'metal heel cap',[-.496,.027,-.021,-.459,.068,.021],.008,body);
  }
}

const battleFinishes = {
  battleaxe_fake:0x818b8c, battleaxe_inferior:0x675951, ch_battleaxe:0x4c606a,
  hc_battleaxe:0x42494e, lc_battleaxe:0x606663, mc_battleaxe:0x4c5659, qt_battleaxe:0x414e5e,
};

function buildAxe(p, id, style) {
  if (style === 'stoneHead' || style === 'metalHead') return headOnly(p,style);
  const bronze = /^bronze|^shortBronze/.test(style);
  const copper = style === 'copper';
  const stone = style === 'stone' || style === 'adze';
  const dull = id.endsWith('_fake');
  const battleFinish = battleFinishes[id];
  const body = bronze ? steelP(0x896446) : copper ? steelP(0x9e644d)
    : stone ? stoneP(0x6c625a) : style === 'fire' ? fireEnamel
      : battleFinish ? steelP(battleFinish) : steel;
  const edge = bronze ? satinFinish(0xc49665) : copper ? satinFinish(0xc78b72)
    : stone ? stoneP(0xa89b90) : dull ? satinFinish(0x929b9c) : satin;

  haft(p,style);
  if (/pick|ice/i.test(style)) return pickHead(p,style,body,edge);
  if (/bill|Pole/i.test(style)) return hookedHead(p,style,body,edge);
  if (style === 'adze') {
    blade(p,'transverse adze blade',[[.281,-.044],[.408,-.042],[.440,.011]],
      [[.455,.109],[.409,.151],[.352,.148],[.305,.104]],.052,body,edge,[-.009,-.026]);
    return;
  }

  axeBit(p,style,1,body,edge);
  if (style === 'battle') {
    axeBit(p,style,-1,body,edge);
    bevel(p,'raised eye',[.284,.010,-.030,.416,.086,.030],.012,body);
  } else if (/halberd/i.test(style)) {
    cutShape(p,'pole head crest',[[.245,-.024],[.411,-.034],[.505,-.006],[.438,.026],[.266,.025]],.033,body,.032);
    if (style === 'halberd') {
      cutShape(p,'hook on head back',[[.270,-.014],[.388,-.018],[.385,-.077],[.333,-.113],[.315,-.082]],.026,body,.035);
    }
  } else if (style === 'fire' || style === 'crash') {
    const tip = style === 'fire' ? [.357,-.202] : [.341,-.132];
    cutShape(p,'short rescue pick',[[.291,.007],[.427,-.014],[.415,-.092],tip,[.334,-.086]],.044,body,.026);
    bevel(p,'head neck',[.284,.014,-.037,.418,.083,.036],.013,body);
  } else {
    bevel(p,'flat back poll',[.291,.016,-.081,.413,.080,.034],.009,body);
  }
}

export function applyAxeVisual(recipe) {
  const style = variants[recipe.id];
  if (recipe.group !== 'items' || !style) return recipe;
  const bounds = recipe.itemDimensions;
  // Axe recipes run along X. Older tool recipes ran along Z.
  const itemDimensions = bounds && (bounds[2] > bounds[0] ? [bounds[2], bounds[1], bounds[0]] : bounds);
  return {
    ...recipe,
    source:'tools/cubeclysm/page/axe-visuals.js',
    preciseBounds:true,
    centerItem:true,
    itemDimensions,
    ppm:100,
    build: prop => buildAxe(prop,recipe.id,style),
  };
}
