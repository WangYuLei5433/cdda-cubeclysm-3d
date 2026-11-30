// Exterior-only, stylized inventory props. Active variants use visible status cues.
import { anim, env } from './fields.js';
import { mix } from './paint.js';
import { blob, cyl, flat, loop, plasticP } from './item-kit.js';
import { coatedFinish, gripFinish, metalFinish } from './weapon-finishes.js';
import { box, brass, chain, dark, iron, label, leather, metal } from './weapon-kit.js';

const red=0xa94a42, cream=0xdcc9a3, olive=0x6c7652, slate=0x64717c, gold=0xbba05d;
const green=0x7c9e59, violet=0x9363a2;
const rubber=gripFinish('storage-strap',0x363335,'rubber');
const steel=metalFinish('aged-salvage-steel',0x9da1a5,'iron');

function statusLight(p,name,x,y,z,active) {
  box(p,`${name}-housing`,x,y,z,.138,.045,.124,dark);
  box(p,`${name}-display`,x,y+.026,z,.105,.014,.072,flat(active?0xed6745:0x565e50),{glow:active});
  if(active) for(const i of [-1,0,1]) box(p,`${name}-display-mark-${i}`,x+i*.023,y+.035,z,.009,.009,.039,flat(0xffbe76),{glow:true});
}

function flame(p,x,y,z) {
  const flameFX=anim(p);
  const node=flameFX.node('small_flame',[x,y,z]);
  blob(p,'flame-orange',[.071,.077,.054],[0,.034,0],flat(0xdc7541),{glow:true,parent:node},3,6);
  blob(p,'flame-yellow',[.037,.061,.032],[.019,.052,0],flat(0xffcc65),{glow:true,parent:node},3,6);
  flameFX.track(node,0,u=>({s:1+.12*Math.sin(u*Math.PI*10),rz:.12*Math.sin(u*Math.PI*6)}));
  flameFX.done();
}
function vapor(p,color,x,y,z) {
  const vaporFX=anim(p);
  for(const [i,[dx,dy,dz,r]] of [[0,.02,0,.052],[.043,.083,.033,.063],[.12,.147,.021,.076],[.19,.212,-.025,.090]].entries()) {
    const node=vaporFX.node('vapor',[x+dx,y+dy,z+dz]);
    blob(p,`vapor-puff-${i}`,[r*1.25,r,r],[0,0,0],flat(color),{haze:true,parent:node},2,6);
    vaporFX.track(node,i/4,u=>({p:[.082*u,.117*u,-.035*u],s:env(u,.10,.82)*(.68+.61*u)}));
  }
  vaporFX.done();
}
function placard(p,name,x,y,z,w,d,paint,text,ink) {
  p.box(name,[x-w/2,y,z-d/2,x+w/2,y+.006,z+d/2],label(paint,text,ink),{ppm:155});
}
function frontLabel(p,name,x,y,z,w,h,paint,text,ink) {
  p.box(name,[x-w/2,y-h/2,z-.024,x+w/2,y+h/2,z+.003],label(paint,text,ink,'back'),{ppm:140});
}
function barrel(p,id,keg) {
  const marked=id.startsWith('military');
  const r=keg?.272:.303;
  const h=keg?.75:.94;
  const y=h/2;
  cyl(p,keg?'metal-keg':'metal-barrel','y',[0,y,0],r,h,12,coatedFinish('metal-drum',marked?olive:slate,marked?0x818660:0x788792),metal);
  frontLabel(p,'barrel-stencil',0,y,r*.968,.158,.075,flat(marked?olive:slate),marked?'M.E.':'CAUTION',0xd3c7a1);
  for(const [i,level] of [.026,.245,h-.245,h-.026].entries()) cyl(p,`rolled-rib-${i}`,'y',[0,level,0],r+.020,.025,12,steel,metal);
  cyl(p,'barrel-lid','y',[0,h-.011,0],r-.017,.022,12,steel,metal);
  cyl(p,'barrel-bung','y',[.09,h+.012,-.07],.038,.026,7,iron,metal);
  if(id.endsWith('_act')) box(p,'lit-status-mark',.08,h+.028,.01,.071,.022,.055,flat(0xf69a43),{glow:true});
}

const canLooks = {
  FUNG:{color:green, trim:0xcdd499, gas:0xafd28d, radius:.221, ribs:2, sides:10},
  INSECT:{color:gold, trim:0xc77a34, gas:0xd6cf84, radius:.230, ribs:1, sides:11},
  SMOKE:{color:slate, trim:0xdae1db, gas:0xdbe2da, radius:.235, ribs:3, sides:11},
  GAS:{color:violet, trim:0xb4a1c3, gas:0xa9bc8b, radius:.217, ribs:2, sides:9},
  FLASH:{color:0x454b50, trim:0xdbbc65, radius:.201, ribs:4, sides:10},
  EMP:{color:0x426a82, trim:0x97c4c4, radius:.255, ribs:2, sides:8},
  INC:{color:0x944d37, trim:0xcfab69, radius:.239, ribs:1, sides:8},
  IFF:{color:0x4b655c, trim:0xacb867, radius:.221, ribs:2, sides:8},
  WARLORD:{color:0x64353a, trim:0x3f3b35, gas:0x9e9c60, radius:.26, ribs:3, sides:8},
};
function canMark(id) {
  if(id.startsWith('fungicidal')) return 'FUNG';
  if(id.startsWith('insecticidal')) return 'INSECT';
  if(id.startsWith('smoke')) return 'SMOKE';
  if(id.startsWith('warlord')) return 'WARLORD';
  if(id.startsWith('gas')||id.startsWith('tear')) return 'GAS';
  if(id.startsWith('flash')) return 'FLASH';
  if(id.startsWith('grenade_emp')) return 'EMP';
  if(id.startsWith('grenade_inc')) return 'INC';
  return 'IFF';
}
function canister(p,spec,style) {
  const {id}=spec;
  const frag=style==='frag', improvised=style==='improvised', makeshift=id.includes('makeshift')||improvised;
  const active=id.endsWith('_act'), primed=id.endsWith('_primed');
  const dummy=id.startsWith('tear_gas_payload');
  const mark=canMark(id);
  const {color, trim, gas, radius:factoryRadius, ribs, sides}=canLooks[mark];
  const small=id.includes('small');
  const radius=frag?.271:small?.204:makeshift?.240:factoryRadius;
  const height=small?.534:.654;
  const salvage=id.startsWith('military')?olive:slate;
  const bodyColor=makeshift?(improvised?salvage:mix(salvage,color,.36)):color;
  const bodyPaint=coatedFinish(mark,bodyColor,makeshift?undefined:trim);
  if(frag) {
    blob(p,'faceted-frag-shell',[radius,.385,radius],[0,.399,0],coatedFinish('frag-shell',0x566145,undefined),metal,5,9);
    cyl(p,'upper-identification-band','y',[0,.557,0],radius*.92,.036,9,coatedFinish('frag-marking',0xc5a158,undefined),metal);
    for(const y of [.240,.346,.449]) cyl(p,`faceted-shell-belt-${y}`,'y',[0,y,0],radius*(y===.240?.93:.985),.015,9,coatedFinish('frag-seam',0x465038,undefined),{...metal,open:true});
  } else {
    const curve=makeshift?9:sides;
    cyl(p,makeshift?'salvaged-canister':'painted-canister','y',[0,.366,0],radius,height,curve,bodyPaint,metal);
    const ringColor=makeshift?steel:metalFinish(mark,trim,'matte');
    for(const [i,y] of [small?.104:.049,small?.625:.680].entries()) cyl(p,`rolled-can-rim-${i}`,'y',[0,y,0],radius+.013,.023,curve,ringColor,metal);
    if(makeshift) {
      cyl(p,'canvas-jacket-strip','y',[0,.235,0],radius+.007,.107,curve,gripFinish('canister-wrap',0x594234,'tape'));
      if(improvised) {
        box(p,'salvaged-label-tab',0,.267,radius+.009,.099,.126,.025,coatedFinish('tab',0xa79e81,undefined,'paper'));
      } else {
        const ink=mix(trim,0xa79e81,.34);
        frontLabel(p,'weathered-salvage-label',0,.393,radius+.002,.169,.142,coatedFinish(mark,ink,undefined,'paper'),mark,0x393a33);
        cyl(p,'salvaged-color-ring','y',[0,.552,0],radius+.006,.029,curve,coatedFinish(mark,ink,undefined),{...metal,open:true});
      }
    } else {
      for(let i=0;i<ribs;i++) {
        const y=.117+i*.043;
        cyl(p,`lower-shell-ring-${i}`,'y',[0,y,0],radius+.008,.015,curve,ringColor,{...metal,open:true});
      }
      if(mark!=='WARLORD') frontLabel(p,'canister-stencil',0,.422,radius*.982,.174,.113,flat(trim),mark,0x242833);
    }
  }
  const top=frag?.767:small?.634:.697;
  const cap=frag?iron:metalFinish(mark, makeshift?0x6e7177:trim,'matte');
  if(frag||makeshift) box(p,'canister-top',0,top+.023,0,.242,.066,.188,cap,metal);
  else {
    cyl(p,'recessed-cap','y',[0,top+.023,0],radius*.72,.059,sides,cap,metal,radius*.65);
    cyl(p,'cap-inset','y',[0,top+.054,0],radius*.42,.012,sides,iron,metal);
  }
  if(!active&&!primed&&!improvised&&!dummy) {
    box(p,'exterior-lever',.122,top-.050,0,.075,.268,.067,steel,metal);
    loop(p,'pull-ring',[-.148,top+.067,0],.073,.013,steel,metal,8);
  }
  if(improvised) {
    chain(p,'short-exterior-cord',[[.02,top+.047,0],[.061,top+.103,.030],[.032,top+.144,.049]],.015,leather);
    if(active) flame(p,.032,top+.144,.049);
  }
  if(active&&gas&&!dummy) vapor(p,gas,0,top+.102,0);
  else if((active||primed)&&!improvised) box(p,'active-marker',0,top+.06,0,.077,.029,.049,flat(active?0xf78b5b:0xe0a358),{glow:active});
}

function bottle(p,id) {
  const gel=id.startsWith('gelled'), lit=id.endsWith('_lit');
  const glass=coatedFinish('bottle-glass',gel?0x6e633d:0x49695a,undefined);
  const radius=gel?.208:.174, sides=gel?6:9;
  cyl(p,'bottle-body','y',[0,.272,0],radius,.493,sides,glass,{glass:true});
  cyl(p,'colored-liquid-silhouette','y',[0,.216,0],radius*.91,.363,sides,coatedFinish('bottle-fill',gel?0xb47b3e:0x8c7a49,undefined));
  cyl(p,'glass-shoulders','y',[0,.561,0],radius,.096,sides,glass,{glass:true},.082);
  cyl(p,'worn-paper-label','y',[0,.322,0],radius+.007,.143,sides,coatedFinish('bottle-label',gel?0xbba57b:0xa6a690,gel?0x765941:0x56634e,'paper'),{open:true});
  cyl(p,'glass-neck','y',[0,.67,0],.079,.132,8,glass,{glass:true});
  cyl(p,'lip-rim','y',[0,.731,0],.094,.033,8,glass);
  chain(p,'cloth-rag',[[0,.741,0],[.021,.785,.018],[.089,.789,.037],[.143,.758,.059]],.040,gripFinish('bottle-cloth',gel?0xa79973:0xb7aaa0,'tape'));
  if(lit) flame(p,.14,.779,.055);
}
function exteriorCord(p,active,x,y,z) {
  chain(p,'visible-cord',[[x,y,z],[x+.017,y+.063,z-.026],[x+.072,y+.089,z-.014]],.012,leather);
  if(active) flame(p,x+.072,y+.081,z-.014);
}

export function makeShell(p,spec) {
  const {id,base}=spec;
  const active=id.endsWith('_act')||id==='c4armed';
  if(['frag','can','improvised'].includes(base)) return canister(p,spec,base);
  if(base==='barrel'||base==='keg') return barrel(p,id,base==='keg');
  if(base==='bottle') return bottle(p,id);
  if(base==='brick') {
    box(p,'wrapped-block',0,.161,0,.97,.298,.52,coatedFinish('sealed-wrapper',0xa68f69,0x78634a,'paper'));
    placard(p,'warning-panel',-.117,.312,0,.49,.29,flat(0xd5bc79),['HIGHLY EXPLOSIVE','USE WITH EXTREME CAUTION'],0x372b25);
    if(id!=='c4_payload') statusLight(p,'timer',.265,.338,0,active);
    return;
  }
  if(base==='bundle') {
    const large=id.startsWith('fake'), r=large?.10:.116;
    for(let i=0;i<(large?9:7);i++) {
      const a=i*Math.PI/3;
      cyl(p,`paper-wrapped-stick-${i}`,'x',[(i%3-1)*.023,.28+(i?Math.cos(a)*r*1.75:0),i?Math.sin(a)*r*1.75:0],r,large?.87:.82,7,coatedFinish(`paper-stick-${i}`,i%2?red:0xbd6149,undefined,'paper'));
    }
    for(const x of [-.224,.215]) cyl(p,`bundle-wrap-${x}`,'x',[x,.28,0],r*2.68,.087,9,rubber,{open:true});
    exteriorCord(p,active,.416,.310,0);
    return;
  }
  if(base==='tin'||base==='pipe') {
    const tin=base==='tin';
    const r=tin?.236:.137;
    cyl(p,tin?'metal-container':'steel-pipe-exterior','x',[0,r,0],r,.844,10,metalFinish(tin?'painted-tin':'worn-pipe',tin?olive:slate,'iron'),metal);
    for(const x of [-.434,.425]) cyl(p,`end-cap-${x}`,'x',[x,r,0],r*1.13,.086,8,iron,metal);
    exteriorCord(p,active,.430,r,0);
    return;
  }
  if(base==='case'||base==='electronics'||base==='crater') {
    const alien=base==='crater', nuke=base==='case';
    const color=alien?0x57465a:nuke?olive:slate;
    box(p,nuke?'closed-transit-case':'sealed-enclosure',0,.287,0,.94,.554,.638,coatedFinish(base,color,nuke?0x857f57:undefined),metal);
    for(const x of [-.37,.37]) box(p,`corner-rail-${x}`,x,.306,0,.095,.590,.665,iron,metal);
    if(nuke) for(const z of [-.19,-.095,.095,.19]) box(p,`case-strengthening-rib-${z}`,0,.563,z,.627,.035,.033,coatedFinish('transit-case-ribs',0x6c7351,undefined),metal);
    if(!alien) frontLabel(p,'case-stencil',0,.225,.319,.24,.092,flat(color),nuke?'TRANSIT':'EMP',0xf3e9d1);
    if(nuke) {
      for(const x of [-.23,.23]) box(p,`case-latch-${x}`,x,.348,.322,.090,.151,.044,brass,metal);
      chain(p,'carry-handle',[[-.128,.565,0],[-.123,.654,0],[.123,.654,0],[.128,.565,0]],.024,dark);
    } else {
      statusLight(p,'external-indicator',-.118,.582,0,active||alien);
      if(alien) for(const z of [-.165,.165]) box(p,`alien-luminous-inlay-${z}`,.13,.568,z,.145,.032,.044,flat(0xbc6f99),{glow:true});
      else chain(p,'stylized-folded-antenna',[[.33,.597,-.135],[.391,.66,-.033],[.391,.66,.141],[.33,.597,.20]],.019,iron,metal);
    }
    return;
  }
  if(base==='jug') {
    box(p,'opaque-plastic-jug',0,.334,0,.64,.638,.519,coatedFinish('molded-jug',id.startsWith('military')?0xa4a081:0xc8c6ae,undefined,'plastic'));
    frontLabel(p,'jug-paper-label',0,.36,.260,.30,.19,coatedFinish('salvaged-paper',0xb0a486,0x7c6851,'paper'),'LOT',0x554439);
    box(p,'molded-shoulder',-.03,.656,0,.50,.151,.42,plasticP(0xc2c3b0));
    cyl(p,'jug-cap','y',[.154,.768,0],.104,.068,8,flat(slate));
    chain(p,'jug-handle',[[-.219,.617,0],[-.226,.84,0],[-.006,.84,0],[.008,.71,0]],.045,flat(0xa8c1b0));
    exteriorCord(p,active,.163,.80,0);
    return;
  }
  if(base==='demolition') {
    box(p,'wrapped-charge',0,.219,0,.895,.417,.560,coatedFinish('folded-wrapper',0x86765b,0x584f3f,'paper'));
    for(const x of [-.27,.27]) box(p,`outer-strap-${x}`,x,.219,0,.087,.437,.577,rubber);
    exteriorCord(p,active,.445,.268,0);
    return;
  }
  blob(p,'pear-shaped-chunk',[.259,.335,.240],[0,.326,0],coatedFinish('grainy-chunk',cream,undefined,'paper'),{},4,7);
  blob(p,'narrow-end',[.103,.142,.100],[0,.586,0],flat(0xcbab77),{},3,7);
  if(id.endsWith('_act')) vapor(p,0xe3dbc2,0,.705,0);
  if(id.endsWith('_primed')||active) box(p,'glowing-tip',0,.721,0,.065,.049,.061,flat(0xe68143),{glow:true});
}
