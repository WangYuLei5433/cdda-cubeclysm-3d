import { V, cyl, hull } from './lowpoly.js';
import { blob } from './item-kit.js';
import { flat, layers } from './props.js';
import { fill, shade } from './paint.js';
import { block, disc, panel } from './magazine-shells.js';
import { axial } from './ammunition-rounds.js';

export function shaft(p,d,a) {
  const s=d.span;
  const stout=d.details.includes('heavy')||d.variant==='blunt';
  const spear=d.shape==='spear', bolt=d.shape==='bolt';
  const meteor=d.id==='arrow_meteor';
  const r=meteor?.030:spear?.017:bolt?.020:.015;
  const y=r*s*1.16;
  const tip = d.variant==='charred' ? flat(0x46392e) : d.details.includes('bronzeTip') ? a.copper
    : d.details.includes('woodTip') ? a.rim : d.details.includes('rubber') ? flat(0x6c8371)
    : meteor||d.finish==='bone'?a.shell:a.neutral;
  const nose=spear?.21:d.variant==='broad'?.15:.095;
  cyl(p,'exposed shaft','x',[s*-nose*.37,y,0],r*s,s*(.95-nose),6,a.shell,a.metal);
  const reach=s*.5, shoulder=s*(.5-nose);
  if (d.variant==='broad'||meteor||d.finish==='bone') {
    const spread=s*(meteor?.061:stout?.055:.042);
    hull(p,'faceted head',[
      V(shoulder-r*s,y,0),V(shoulder+r*s,y,spread),V(shoulder+r*s,y,-spread),V(reach,y,0),
      V(shoulder+s*.045,y+r*s*.56,0),V(shoulder+s*.045,y-r*s*.56,0),
    ],tip,{metal:!meteor&&d.finish!=='bone'});
  } else {
    const blunt=d.variant==='blunt';
    cyl(p,'rounded head silhouette','x',[(reach+shoulder)/2,y,0],s*r*(blunt?1.85:1.20),reach-shoulder,8,
      tip,{},s*r*(blunt?1.42:.29));
  }
  if ((!spear || d.details.includes('fletched')) && !d.details.includes('plain')) {
    const feathers = d.finish==='wood'?flat(0xa49271):a.accent;
    for(const side of [-1,1]){
      hull(p,'fletching',[
        V(-.46*s,y,0),V(-.28*s,y,0),V(-.32*s,y+r*s*.23,side*.012*s),
        V(-.43*s,y+r*s*.38,side*.049*s),V(-.46*s,y-r*s*.16,side*.048*s),
      ],feathers);
    }
    hull(p,'stand-up feather',[
      V(-.465*s,y,0),V(-.285*s,y,0),V(-.385*s,y+s*.049,-r*s*.08),V(-.445*s,y+s*.055,r*s*.15),
    ],feathers);
  }
  if (d.details.includes('wrap')) {
    cyl(p,'cloth bundle','x',[s*(.39-nose),y,0],s*r*1.9,s*.098,7,a.cloth);
    if (d.details.includes('glow')) {
      for(const [x,z] of [[.31,.009],[.36,-.008]]){
        hull(p,'stylised ember',[
          V(x*s,y,z*s),V((x+.035)*s,y,(z+.014)*s),V((x-.028)*s,y,(z-.007)*s),
          V((x-.015)*s,y+s*.076,z*s),V((x+.001)*s,y+s*.024,(z+.009)*s),
        ],flat(0xe58a43),{glow:true});
      }
    }
  }
}

function vialLabel(p,d,a,x,y,s,width) {
  const stencil=layers(flat(shade(d.accent,.45)),(ctx,tx,ty,w,h)=>{
    const gap=Math.max(1,Math.round(h*.16));
    fill(ctx,tx,ty,w,Math.max(1,Math.round(h*.21)),d.accent);
    fill(ctx,tx+gap,ty+Math.round(h*.45),Math.max(1,w-gap*2),1,0xdbd6bf);
    if(h>=9)fill(ctx,tx+gap,ty+h-2,Math.max(1,Math.round(w*.45)),1,0xb5b1a0);
  });
  panel(p,'painted material label',x,0,width,s*.16,y,stencil);
}

function inkJar(p,d,a) {
  const s=d.span;
  block(p,'squared ink bottle',0,0,s*.80,s*.67,0,s*.55,a.accent);
  block(p,'glass bottle shoulder',0,0,s*.60,s*.54,s*.45,s*.135,a.accent);
  block(p,'glass base highlight',0,0,s*.825,s*.69,0,s*.099,a.neutral,{glass:true});
  disc(p,'screw cap',0,0,s*.191,s*.56,s*.18,a.rim,{},10);
  disc(p,'cap top',0,0,s*.162,s*.737,s*.027,a.shell,{},10);
  vialLabel(p,d,a,-s*.27,s*.556,s,s*.15);
}

function ragBottle(p,d,a) {
  const s=d.span,r=.172,y=s*r;
  axial(p,'glass bottle',s,y,0,[
    [-.5,r*.92],[-.419,r,a.rim],[-.345,r,a.accent],[.126,r,a.accent],
    [.25,r*.72,a.accent],[.32,r*.35,a.rim],[.43,r*.36,a.neutral],[.466,r*.40,a.neutral],
  ],12);
  cyl(p,'glass shoulder reflection','x',[s*-.055,y,0],s*r*1.025,s*.36,12,a.neutral,{glass:true});
  hull(p,'hanging cloth detail',[
    V(s*.39,y,0),V(s*.48,y,s*.07),V(s*.46,y,-s*.087),V(s*.52,y+s*.19,s*.056),V(s*.46,y+s*.145,-s*.05),
  ],a.cloth);
  vialLabel(p,d,a,-s*.11,y+s*r*.984,s,s*.22);
}

export function container(p,d,a) {
  if (d.variant==='ink') return inkJar(p,d,a);
  if (d.variant==='rag') return ragBottle(p,d,a);
  const s=d.span;
  const tank=d.shape==='tank';
  const reagent=d.variant==='payload';
  const r=tank?reagent?.22:.158:.202;
  const y=s*r;
  const dark=a.rim;
  const main=tank?a.shell:a.accent;
  axial(p,tank?'sealed display canister':'small display vial',s,y,0,[
    [-.50,r*.74],[-.423,r,dark,a.metal],[-.32,r,main,a.metal],[.15,r,main,a.metal],
    [.25,r*.86,main,a.metal],[.35,r*.55,main,a.metal],[.415,r*.6,a.neutral],
    [.50,r*.53,dark],
  ],12);
  if (!tank) {
    cyl(p,'glass highlight sleeve','x',[s*-.14,y,0],s*r*1.015,s*.45,12,a.neutral,{glass:true});
  }
  if (tank) {
    for(const x of [-.365,.15]) cyl(p,'painted case ring','x',[s*x,y,0],s*r*1.035,s*.052,12,a.accent);
    if (d.variant==='cap') cyl(p,'spray-can cap','x',[s*.37,y,0],s*r*.93,s*.22,12,a.accent,{},s*r*.84);
  }
  const inset = s * r*.87;
  block(p,'label backing',-.09*s,0,s*.23,s*.16,y+inset,s*.028,dark);
  vialLabel(p,d,a,-.09*s,y+inset+s*.029,s,s*.22);
}

export function casedProp(p,d,a) {
  const s=d.span;
  const small=d.variant==='compact';
  const r=small?.211:.254;
  const y=s*r;
  axial(p,'sealed prop body',s,y,0,[
    [-.50,r*.68],[-.416,r*.92,a.rim],[-.31,r,a.shell], [.12,r*.965,a.shell],
    [.268,r*.85,a.shell],[.335,r*.48,a.rim],[.50,r*.41,a.rim],
  ]);
  if(d.variant==='ribbed'){
    for(const x of [-.29,-.175,-.06,.055]) cyl(p,'moulded outer ridge','x',[x*s,y,0],s*r*1.022,s*.035,10,a.rim);
  } else {
    cyl(p,'weathered outer wrap','x',[-.058*s,y,0],s*r*1.02,s*.37,10,a.cloth);
    block(p,'painted patch',.01*s,0,.147*s,.155*s,y+s*r*.84,.047*s,a.shell);
  }
}

export function stripClip(p,d,a) {
  const s=d.span;
  const long=d.variant==='long';
  const w=s*(long?.169:.224);
  block(p,'closed shallow metal back',0,0,s,w,0,s*.052,a.shell,a.metal);
  for(const side of [-1,1]){
    block(p,'edge of shallow clip',-.013*s,side*w*.437,s*.943,w*.148,s*.042,s*.059,a.rim,a.metal);
  }
  block(p,'raised end plate',s*.407,0,s*.154,w*.86,s*.046,s*.025,a.neutral,a.metal);
  panel(p,'stamped groove in the back',-.047*s,0,s*.62,w*.39,s*.0523,a.rim);
}

export function loader(p,d,a) {
  const s=d.span,r=d.variant==='long'?.067:.078,y=s*r;
  axial(p,'closed tube accessory',s,y,0,[
    [-.50,r*.73],[-.461,r,a.rim],[-.397,r*.96,a.shell],[.376,r*.96,a.shell],
    [.457,r,a.accent],[.50,r*.83,a.rim],
  ]);
  block(p,'visible grip silhouette',s*-.28,0,s*.12,s*r*1.1,y+s*r*.75,s*.071,a.rim);
}

export function paperRoll(p,d,a) {
  const s=d.span,r=.155,y=s*r;
  axial(p,'paper wrap',s,y,0,[
    [-.50,r*.26],[-.36,r*.73,a.rim],[-.21,r,a.shell],
    [.33,r,a.shell],[.48,r*.84,a.shell],[.50,r*.68,d.variant==='wrapped'?a.rim:a.cloth],
  ],8);
  block(p,'paper overlap',s*.034,0,s*.56,s*.04,y+s*r*.84,s*.028,a.cloth);
}

export function smallRound(p,d,a) {
  const s=d.span;
  if(d.shape==='ball'){
    if (d.variant==='paint') {
      const bands=[
        [0,.071,.174,.290,a.accent],[.071,.252,.290,.447,a.accent],
        [.252,.469,.447,.492,a.accent],[.469,.491,.492,.492,flat(shade(d.accent,.85))],
        [.491,.708,.492,.447,a.accent],[.708,.889,.447,.290,a.accent],
        [.889,.960,.290,.174,a.accent],
      ];
      for(const [bottom,top,r0,r1,paint] of bands){
        cyl(p,'rounded capsule surface','y',[0,(bottom+top)*s/2,0],r0*s,(top-bottom)*s,10,paint,{},r1*s);
      }
    } else {
      blob(p,'rounded loose pellet',[s*.49,s*.46,s*.49],[0,0,0],a.shell,a.metal,4,10);
    }
    return;
  }
  const r=d.shape==='slug'?.207:.273;
  const y=s*r;
  if (d.shape==='slug') {
    axial(p,'solid metallic slug',s,y,0,[
      [-.50,r*.81],[-.43,r,a.rim,a.metal],[.20,r,a.shell,a.metal],
      [.39,r*.84,a.shell,a.metal],[.50,r*.48,a.neutral,a.metal],
    ],8);
    return;
  }
  axial(p,'solid exterior',s,y,0,[
    [-.50,r*.82],[-.40,r,a.shell,a.metal],[-.12,r*.70,a.rim,a.metal],[.15,r*.83,a.shell,a.metal],
    [.35,r,a.shell,a.metal],[.50,d.variant==='pointed'?r*.33:r*.72,a.neutral,a.metal],
  ],9);
}

export function bulkBundle(p,d,a) {
  const s=d.span;
  const ball=d.variant==='ball';
  block(p,'folded wrapper',-s*.15,0,s*.66,s*.48,0,s*.127,a.shell);
  if(ball) {
    blob(p,'large round prop',[s*.29,s*.265,s*.29],[s*.19,s*.035,0],flat(0x454c4a),{metal:true});
    block(p,'folded wrapper edge',-.30*s,0,s*.20,s*.52,.015*s,s*.11,a.cloth);
  } else {
    const paint=d.variant==='pellets'?a.neutral:a.rim;
    for(const [x,z] of [[.02,-.1],[.19,.08],[.31,-.04]]) {
      if(d.variant==='pellets')blob(p,'rounded pieces',[s*.091,s*.083,s*.091],[x*s,0,z*s],paint,{metal:true},3,8);
      else block(p,'irregular bundle contents',x*s,z*s,s*(d.variant==='slivers'?.26:.18),s*.085,0,s*.11,paint,{metal:true});
    }
  }
}

export function organic(p,d,a) {
  const s=d.span;
  hull(p,'faceted organic barb',[
    V(-s*.47,0,0),V(-s*.34,0,s*.152),V(s*.13,0,s*.147),V(s*.49,s*.18,0),
    V(s*.12,0,-s*.151),V(-s*.37,0,-s*.139),V(-s*.19,s*.231,0),V(s*.15,s*.226,s*.012),
  ],a.shell);
  for(const [x,z] of [[-.17,-.09],[.07,.065],[.25,-.02]]) {
    blob(p,'coloured droplets',[s*.074,s*.051,s*.072],[x*s,s*.17,z*s],a.accent,{},3,7);
  }
}

export function oddProp(p,d,a) {
  const s=d.span;
  if (d.shape==='coin') {
    disc(p,'small currency disk',0,0,s*.5,0,s*.105,a.shell,a.metal,12);
    disc(p,'raised coin rim',0,0,s*.455,s*.10,s*.027,a.neutral,a.metal,12);
    disc(p,'plain stamped field',0,0,s*.364,s*.125,s*.011,a.shell,{},12);
  } else if (d.shape==='cell') {
    block(p,'metallic cube',0,0,s,s*.94,0,s*.89,a.shell,a.metal);
    panel(p,'dark exterior groove',s*-.12,0,s*.075,s*.68,s*.8904,a.rim);
    const arrow=layers(flat(0x8c969a),(ctx,x,y,w,h)=>{
      const u=Math.max(1,Math.round(w*.11)),v=Math.max(1,Math.round(h*.11));
      fill(ctx,x+u,y+v*3,u*5,v*2,0xc14d40);
      fill(ctx,x+u*4,y+v,u*2,v*6,0xc14d40);
      fill(ctx,x+u*6,y+v*2,u*2,v*4,0xc14d40);
      fill(ctx,x+u*8,y+v*3,u,v*2,0xc14d40);
    });
    panel(p,'red directional marking',s*.18,0,s*.32,s*.36,s*.8906,arrow);
  } else if (d.shape==='notch') {
    for(const z of [-.14,.14]) block(p,'two sides of a wood notch',0,z*s,s,s*.219,0,s*.21,a.shell);
    block(p,'solid end grain',s*.26,0,s*.48,s*.49,0,s*.225,a.rim);
  } else if(d.variant==='powder') {
    block(p,'closed powder sachet',0,0,s,s*.73,0,s*.17,a.shell);
    panel(p,'paper sachet panel',0,0,s*.56,s*.45,s*.171,a.neutral);
  } else {
    block(p,'solid wax slab',0,0,s,s*.71,0,s*.27,a.wax);
    panel(p,'wax reflection',0,-s*.187,s*.63,s*.065,s*.271,a.shell);
  }
}
