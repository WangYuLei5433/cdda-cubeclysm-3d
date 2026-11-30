import { blob, cyl, flat, loop } from './item-kit.js';
import { coatedFinish, grain, gripFinish } from './weapon-finishes.js';
import { bladeStrip, box, brass, chain, dark, finish, iron, leather, metal, plate, rail, rivets, wood } from './weapon-kit.js';

const shaftColors={
  battleaxe:0x725032,throwing_axe:0xa37241,halberd:0x8c6240,halberd_crude:0x80663e,bill_hook:0x765737,
  crowbar_warhammer:0x74583c,lucern_hammer:0x876342,mace:0x5b3c2a,morningstar:0x64503a,louverture:0x403d31,
  pike:0x9d754d,pike_bronze:0x9e7246,pike_copper:0x8d653c,pike_wood:0x655035,naginata:0x573b32,
  i_staff:0xc09a61,steel_staff:0x865d3c,art_staff:0x5b3b36,q_staff:0x9c713e,bo:0xb9905c,cudgel:0x87613e,
  spear_shaft:0xc2945d,soaking_spear_shaft:0x674926,shillelagh:0x454032,shillelagh_weighted:0x523d2e,
  throwing_stick:0x9c6c3a,'2h_flail_steel':0x654f37,'2h_flail_wood':0xa67d51,
};
const blackwood=grain('smoked-wood',0x524535,true);

function shaftFinish(spec) {
  const color=spec.base==='shillelagh'&&spec.grade==='fake'?0x3d3630:shaftColors[spec.base]??0x92704d;
  return grain(spec.id,color,!['bo','spear_shaft','soaking_spear_shaft'].includes(spec.base));
}
const heads={
  battleaxe:'axe', throwing_axe:'hatchet', halberd:'halberd', halberd_crude:'crude-axe', bill_hook:'bill',
  crowbar_warhammer:'crowbar', homemade_polehammer:'hammer', homemade_polehammer_makeshift:'bound-hammer', lucern_hammer:'lucerne',
  mace:'mace', louverture:'vented-mace', morningstar:'morningstar',
  pike:'point', pike_bronze:'point', pike_copper:'point', pike_wood:'wood-point',
  naginata:'naginata', naginata_machete:'spear-machete', naginata_machete_temp:'spear-machete',
  spear_homemade_halfpike:'rough-point', spear_knife:'bound-knife', spear_knife_superior:'bolted-knife', spear_spike:'rough-point',
  makeshift_scythe_war:'scythe',
};
const longPole=new Set(['halberd','halberd_crude','bill_hook','lucern_hammer','pike','pike_bronze','pike_copper','pike_wood','naginata','naginata_machete','naginata_machete_temp','spear_homemade_halfpike','spear_knife','spear_knife_superior','spear_spike','makeshift_scythe_war','crowbar_warhammer','homemade_polehammer','homemade_polehammer_makeshift']);
const centerY=.063;

function bands(p,name,positions,r,paint,opts=metal) {
  for(const [i,x] of positions.entries()) cyl(p,`${name}-${i}`,'x',[x,centerY,0],r,.027,8,paint,opts);
}
function star(p,x,z,f,flanged,blunted=false) {
  blob(p,flanged?'mace-head':'spiked-ball',[.101,.079,.079],[x,centerY,z],f.blade,metal,4,8);
  for(let i=0;i<6;i++) {
    const a=i*Math.PI/3, dy=Math.cos(a), dz=Math.sin(a);
    const root=[x,centerY+dy*.055,z+dz*.055];
    if (flanged) {
      rail(p,`flange-${i}`,[x-.078,root[1],root[2]],[x+.055,centerY+dy*.099,z+dz*.099],.021,.014,f.blade,metal,4);
    } else {
      rail(p,`spike-${i}`,root,[x+.025,centerY+dy*(blunted?.093:.125),z+dz*(blunted?.093:.125)],.028,blunted?.011:.003,f.blade,metal,5);
    }
  }
  if(!flanged) rail(p,'end-spike',[x+.055,centerY,z],[x+.155,centerY,z],.027,blunted?.012:.003,f.blade,metal,5);
}
function axe(p,style,start,f,pitched) {
  const long=style==='halberd'||style==='crude-axe';
  const end=long?.36:.49;
  const hub=long?.33:.41;
  const q=style==='hatchet'?.75:style==='axe'?1.2:1;
  const tipOffset=pitched?.025:0;
  function axeBit(name,sign,scale) {
    const at=(value)=>sign*value*scale+tipOffset;
    const edge=[[end+.034,at(.144)],[end+.008,at(.190)],[end-.058,at(.216)],[end-.128,at(.213)],[end-.175,at(.183)]];
    plate(p,name,[[start,.018*sign],[hub+.048,.027*sign],...edge,[start-.008,at(.078)]],centerY,.034,f.blade,metal);
    for(let i=1;i<edge.length;i++) {
      const [x0,z0]=edge[i-1], [x1,z1]=edge[i];
      plate(p,`${name}-edge-${i}`,[[x0,z0],[x1,z1],[x1,z1-sign*.019],[x0,z0-sign*.019]],centerY+.019,.004,f.edge,metal);
    }
  }
  axeBit('axe-blade',-1,q);
  if(style==='axe') axeBit('rear-axe-bit',1,q*.86);
  if(long) {
    bladeStrip(p,'top-spike',[[.32,-.039,.039],[.424,-.024,.024],[.5,-.002,.002]],.025,centerY,f);
    if(style==='halberd') plate(p,'rear-hook',[[.27,.012],[.36,.012],[.37,.063],[.31,.148],[.276,.113],[.312,.055]],centerY,.027,f.blade,metal);
  }
}
function poleHead(p,style,f,spec) {
  if (['axe','hatchet','halberd','crude-axe'].includes(style)) return axe(p,style,style==='hatchet'?.26:.24,f,spec.grade==='inferior');
  if (['hammer','bound-hammer','crowbar','lucerne'].includes(style)) {
    const x=.39;
    box(p,'hammer-head',x,centerY,-.057,.107,.069,.176,f.blade,metal);
    box(p,'hammer-face',x,centerY,-.149,.125,.083,.035,f.edge,metal);
    if(style==='crowbar') {
      plate(p,'crowbar-flat',[[.344,0],[.43,0],[.434,.138],[.49,.180],[.457,.195],[.382,.161]],centerY,.024,f.blade,metal);
      for(const z of [.169,.196]) box(p,`crowbar-prong-${z}`,.465,centerY,z,.066,.023,.017,f.edge,metal);
    }
    if(style==='lucerne') {
      plate(p,'hammer-hook',[[.35,0],[.43,0],[.43,.092],[.344,.166],[.329,.143],[.369,.063]],centerY,.024,f.blade,metal);
      bladeStrip(p,'hammer-tip',[[.38,-.030,.032],[.51,-.002,.002]],.024,centerY,f);
      for(const x0 of [.345,.432]) rail(p,`hammer-face-point-${x0}`,[x0,centerY,-.153],[x0,centerY,-.183],.022,.006,f.blade,metal,4);
    }
    if(style==='bound-hammer') bands(p,'rough-lash',[.296,.320,.346,.372],.036,leather,{});
    return;
  }
  if (['mace','morningstar','vented-mace'].includes(style)) {
    star(p,style==='morningstar'?.345:.388,0,f,style!=='morningstar',spec.grade==='fake'||spec.grade==='inferior');
    if(style==='vented-mace') {
      for(const z of [-.036,0,.036]) box(p,`dark-vent-${z}`,.397,.145,z,.076,.010,.012,dark);
      cyl(p,'reservoir-pommel','x',[-.454,centerY,0],.065,.077,8,iron,metal);
      cyl(p,'brass-reservoir-cap','x',[-.495,centerY,0],.043,.018,8,brass,metal);
    }
    return;
  }
  if (style==='bill') {
    plate(p,'forward-bill-root',[[.23,-.035],[.40,-.033],[.468,-.058],[.42,-.090],[.282,-.102]],centerY,.031,f.blade,metal);
    plate(p,'forward-bill-curve',[[.405,-.070],[.465,-.046],[.519,-.078],[.511,-.123],[.468,-.117],[.446,-.087]],centerY,.031,f.blade,metal);
    plate(p,'forward-bill-barb',[[.470,-.096],[.516,-.105],[.491,-.163],[.445,-.165],[.467,-.132]],centerY,.031,f.edge,metal);
    plate(p,'rear-spike',[[.275,0],[.4,0],[.353,.153],[.307,.059]],centerY,.029,f.blade,metal);
    return;
  }
  const outlines={
    point:[[.375,-.017,.017],[.421,-.047,.047],[.505,-.001,.001]],
    'wood-point':[[.30,-.023,.023],[.43,-.016,.017],[.5,-.001,.001]],
    'rough-point':[[.32,-.018,.018],[.42,-.024,.023],[.5,-.002,.002]],
    'bound-knife':[[.31,-.022,.022],[.385,-.044,.032],[.475,-.038,.029],[.51,-.007,-.004]],
    'bolted-knife':[[.29,-.026,.026],[.35,-.048,.038],[.458,-.039,.029],[.51,0,.002]],
    naginata:[[.24,-.029,.030],[.34,-.040,.027],[.423,-.042,.037],[.483,-.027,.048],[.51,.048,.050]],
    'spear-machete':[[.23,-.024,.027],[.35,-.049,.032],[.46,-.061,.043],[.51,.015,.017]],
    scythe:[[.22,-.024,.021],[.32,-.072,.011],[.40,-.109,-.019],[.466,-.152,-.049],[.495,-.158,-.090],[.51,-.135,-.134]],
  };
  bladeStrip(p,'pole-blade',outlines[style],.028,centerY,f,['point','rough-point','wood-point'].includes(style)?'both':'lower');
  if(['bound-knife','bolted-knife','rough-point','spear-machete','scythe'].includes(style)) {
    bands(p,'shaft-binding',[.249,.271,.294,.318],.033,leather,{});
    if(style==='bolted-knife') rivets(p,'reinforcement-bolt',[.284,.324],.095,0,.012,iron);
  }
}
function crutch(p,z,rough) {
  const paint=rough?wood:iron;
  for(const sign of [-1,1]) rail(p,`upright-${z}-${sign}`,[-.39,centerY,z],[.44,centerY,z+sign*.060],.014,.017,paint,rough?{}:metal);
  rail(p,`underarm-pad-${z}`,[.457,centerY,z-.076],[.457,centerY,z+.076],.033,.033,rough?leather:dark);
  rail(p,`hand-rest-${z}`,[.14,centerY,z-.043],[.14,centerY,z+.043],.025,.025,dark);
  rail(p,`crutch-tip-${z}`,[-.5,centerY,z],[-.377,centerY,z],.023,.017,dark);
}
function flail(p,spec,f) {
  const woodHead=spec.base==='2h_flail_wood';
  rail(p,'stout-pole',[-.50,centerY,0],[.203,centerY,0],.030,.022,shaftFinish(spec));
  cyl(p,'handle-stop','x',[-.462,centerY,0],.035,.045,7,woodHead?wood:iron,woodHead?{}:metal);
  if(!woodHead) cyl(p,'chain-collar','x',[.177,centerY,0],.035,.062,8,f.blade,metal);
  if(woodHead) {
    chain(p,'leather-cord',[[.196,centerY,0],[.255,centerY,-.047],[.303,centerY,-.070],[.338,centerY,-.051]],.014,leather);
    rail(p,'wooden-club',[.306,centerY,-.055],[.49,centerY,-.035],.025,.056,grain('worn-flail-club',0x765337,true));
  } else {
    for(let k=0;k<4;k++) {
      const at=.212+k*.030;
      loop(p,`chain-link-${k}`,[at,centerY+(k%2)*.008,0],.021,.005,iron,metal,7);
    }
    star(p,.407,0,f,true);
  }
}
function baton(p,spec,f) {
  const side=/^PR24|^shocktonfa/.test(spec.id), collapsed=/retracted$|^baton$/.test(spec.id);
  const tonfa=spec.id.startsWith('shocktonfa');
  const gripEnd=tonfa?.477:collapsed?.44:.020;
  const body=tonfa?coatedFinish('polymer-tonfa',0x333d41,undefined,'plastic'):gripFinish('baton-cover',side?0x222b2d:0x343038,'rubber');
  rail(p,tonfa?'reinforced-polymer-body':'grip-body',[-.49,centerY,0],[gripEnd,centerY,0],.047,.042,body,{},side?6:9);
  bands(p,'grip-rib',[-.43,-.38,-.33,-.28,-.23],.046,body,{});
  if(tonfa) box(p,'molded-status-panel',.23,.111,0,.178,.025,.057,coatedFinish('tonfa-panel',0x52626d,0x828c80,'plastic'));
  if(!collapsed&&!tonfa) {
    rail(p,'middle-section',[gripEnd-.02,centerY,0],[.29,centerY,0],.032,.028,f.blade,metal);
    rail(p,'outer-section',[.264,centerY,0],[.493,centerY,0],.022,.016,f.blade,metal);
  } else if(!tonfa) cyl(p,'nested-stub','x',[.46,centerY,0],.032,.074,8,iron,metal);
  if(side) {
    rail(p,'side-handle',[-.235,centerY,0],[-.235,centerY,.265],.049,.041,gripFinish('baton-cross-grip',0x293032,'rubber'));
    cyl(p,'side-grip-end','z',[-.235,centerY,.267],.050,.018,8,body);
  }
  if(tonfa) {
    for(const z of [-.027,.027]) box(p,`electrode-${z}`,.49,centerY,z,.025,.032,.020,f.blade,metal);
    cyl(p,'flashlight-lens','x',[.485,centerY+.042,0],.034,.010,8,flat(spec.id.endsWith('_on')?0xffedab:0x6d7e87),{glow:spec.id.endsWith('_on')});
  }
}

export function makeHaft(p,spec) {
  const f=finish(spec), {base}=spec;
  if(base.includes('crutches')) {
    for(const z of [-.106,.106]) crutch(p,z,base==='makeshift_crutches');
    return;
  }
  if(base.includes('flail')) return flail(p,spec,f);
  if(/baton|PR24|shocktonfa/.test(base)) return baton(p,spec,f);
  if(base==='blackjack'||base==='makeshift_sap') {
    const sap=base==='makeshift_sap';
    const hide=gripFinish(spec.id,sap?0x79533b:0x302a29,'leather');
    if(sap) plate(p,'flat-leather-shaft',[[-.48,-.045],[-.43,.047],[.21,.066],[.369,0],[.26,-.081]],centerY,.065,hide);
    else rail(p,'round-leather-shaft',[-.48,centerY,0],[.33,centerY,0],.046,.087,hide);
    blob(p,'leather-covered-weight',[.19,sap?.046:.092,sap?.107:.074],[.306,centerY,0],hide,{},3,8);
    if(sap) plate(p,'leather-seam',[[-.40,-.045],[.26,-.078],[.46,-.052],[.46,-.038],[.26,-.066],[-.40,-.034]],.087,.008,blackwood);
    return;
  }
  const style=heads[base];
  const woodTip=style==='wood-point', pole=longPole.has(base);
  const r=pole?.018:base==='throwing_stick'?.047:.032;
  const start=-.497, end=woodTip?.35:style?.includes('knife')?.34:style==null?.495:base.startsWith('pike')?.405:pole?.358:.437;
  const paint=shaftFinish(spec);
  if(base==='throwing_stick') {
    rail(p,'carved-stick-back',[start,centerY,-.075],[0,centerY,0],r*.59,r,paint);
    rail(p,'carved-stick-front',[-.031,centerY,-.005],[end,centerY,-.054],r,r*.61,paint);
  } else {
    const bow=base.includes('shillelagh')?.026:base.endsWith('makeshift')?.014:0;
    const breakAt=base.includes('shillelagh')?.18:0;
    const shape=base==='bo'?8:base.includes('shillelagh')?6:7;
    rail(p,'wooden-shaft-heel',[start,centerY,0],[breakAt+.007,centerY,bow],base==='bo'?r*.87:r*1.11,r,paint,{},shape);
    rail(p,'wooden-shaft-tip',[breakAt-.007,centerY,bow],[end,centerY,spec.grade==='inferior'?.012:0],r,base.includes('shaft')?r*.63:r*.88,paint,{},shape);
  }
  if(style) poleHead(p,style,f,spec);
  if(['battleaxe','mace','morningstar','halberd','lucern_hammer','naginata','throwing_axe'].includes(base)) {
    const headCollar=base==='naginata'?.263:base==='morningstar'?.276:base==='mace'?.313:.335;
    const outer=r*1.35;
    cyl(p,'socket-collar','x',[headCollar,centerY,0],outer,.051,8,base==='naginata'?brass:f.blade,metal,outer*.92);
    if(!['halberd','lucern_hammer'].includes(base)&&spec.grade!=='fake'){
      const hide=gripFinish(spec.id,base==='naginata'?0x6f3934:base==='battleaxe'?0x493a2e:0x4b3930,base==='naginata'?'diamond':'leather');
      rail(p,'bound-lower-grip',[-.469,centerY,0],[-.295,centerY,0],r*1.10,r*1.17,hide);
      cyl(p,'lower-grip-stop','x',[-.471,centerY,0],r*1.21,.019,7,base==='naginata'?brass:iron,metal);
    }
  }
  if(['art_staff','steel_staff','i_staff','shock_staff','bill_hook'].includes(base)) {
    bands(p,'ferrule',base==='bill_hook'?[-.489]:[-.489,-.43,.432,.487],r*1.28,f.blade);
  }
  if(base==='art_staff') {
    blob(p,'brass-stone-setting',[.058,.022,.041],[-.15,.088,0],brass,metal,3,7);
    blob(p,'red-inset-stone',[.041,.021,.030],[-.15,.102,0],coatedFinish('staff-gem',0xb53e48,undefined),{},3,6);
  }
  if(base==='shock_staff') {
    box(p,'stun-handle',-.19,.102,0,.177,.069,.080,dark);
    for(const z of [-.019,.019]) rail(p,`tip-prong-${z}`,[.446,centerY,z],[.526,centerY,z],.008,.005,f.blade,metal);
    chain(p,'external-wire',[[-.12,.103,.039],[-.052,.091,.033],[.43,.091,.025],[.46,.082,.02]],.007,dark);
  }
  if(base.includes('shillelagh')) {
    blob(p,'gnarled-knob',[.116,.076,.090],[.384,centerY,0],paint,{},3,7);
    for(const [i,x] of [-.27,-.09,.13,.255].entries()) blob(p,`wood-knot-${i}`,[.033,.027,.037],[x,.083,i%2?.018:-.020],paint,{},2,6);
  }
}
