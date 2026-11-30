import { V, bevel, cyl, flat, hull, layers, rng, shade, steelP, tube } from './item-kit.js';
import { add } from './lowpoly.js';
import { grain, gripFinish, metalFinish } from './weapon-finishes.js';

const metals = { ch:0xaebdc7, hc:0x939da5, lc:0x71747b, mc:0x9c9da1, qt:0xb3c4d0, fake:0x84868c, inferior:0x777c7f };
const grips = { ch:0x322a27, hc:0x3f3029, lc:0x716149, mc:0x543a31, qt:0x242637, fake:0x62534c, inferior:0x4a392a };
export const iron = metalFinish('iron',0x515660,'iron');
export const brass = steelP(0xc69a52);
export const dark = flat(0x252930);
export const leather = gripFinish('hide',0x513930,'leather');
export const wood = grain('hardwood',0x92613a,true);
export const metal = { metal:true };

export function finish(spec) {
  const { id, base, grade, materials } = spec;
  const woodBlade = base === 'bokken' || base === 'pike_wood';
  const jade = base === 'jade_nagamaki';
  const bronze = materials.includes('bronze'), copper = materials.includes('copper');
  const ironBlade = materials.includes('iron') && !materials.some(m=>m.includes('steel'));
  const steelKind = { ch:'hardened', qt:'tempered', hc:'polished', lc:'iron', fake:'matte', inferior:'rough' }[grade] ?? 'steel';
  const kind = jade?'jade':bronze?'bronze':copper?'copper':ironBlade?'iron':steelKind;
  const rough = base==='sword_metal_large'||base==='sword_metal_fencing'||grade==='inferior';
  const color = woodBlade ? 0x94613c : jade ? 0x3a9682 : base === 'art_sword' ? 0x282b37 :
    base === 'knife_rm42' ? 0x35383b : bronze ? 0xaa7847 : copper ? 0xb86746 :
    ironBlade ? 0x65696f : materials.includes('silver') ? 0xd6dbe3 : metals[grade] ?? 0xabb0b5;
  const gripColor = grips[grade] ?? 0x49342c;
  const blade = woodBlade ? grain(id,shade(color,grade==='fake'?1.15:grade==='inferior'?.88:1),true) : metalFinish(id,color,rough?'rough':kind);
  return {
    blade,
    edge:woodBlade?grain(id,shade(color,1.19)):metalFinish(id,shade(color,grade==='fake'?1.06:1.38),kind),
    groove:woodBlade?blade:metalFinish(id,shade(color,.73),kind),
    gripColor, random:rng(id), metal:woodBlade||jade?{}:metal,
  };
}

export function box(p,name,x,y,z,w,h,d,paint,opts={}) {
  bevel(p,name,[x-w/2,y-h/2,z-d/2,x+w/2,y+h/2,z+d/2],Math.min(w,h,d)*.19,paint,opts);
}
export function rail(p,name,a,b,r0,r1,paint,opts={},sides=7) {
  tube(p,name,V(...a),V(...b),r0,r1,sides,paint,opts);
}
export function chain(p,name,points,r,paint,opts={}) {
  for (let i=1;i<points.length;i++) rail(p,`${name}-${i}`,points[i-1],points[i],r,r,paint,opts,5);
}

/** Each station gives the two edges in plan view. Long facets retain the blade's grain direction. */
export function bladeStrip(p,name,stations,thickness,y,finish,sharp='both',section='plain') {
  const lower=sharp==='both'||sharp==='lower', upper=sharp==='both'||sharp==='upper';
  const [first]=stations, last=stations.at(-1);
  const width=Math.max(...stations.map(([,lo,hi])=>hi-lo));
  const rings=stations.map(([x,lo,hi])=>{
    const span=hi-lo, t=(x-first[0])/(last[0]-first[0]);
    const h=thickness/2*Math.min(1,.28+span/width);
    const recessed=section==='fuller'?Math.max(0,Math.min(1,(t-.08)*17,(.84-t)*11)):0;
    const face=section==='ridge'?[[.19,.55],[.5,1],[.81,.55]]:
      section==='single'?[[.25,.82],[.69,1],[.90,.88]]:
      [[.19,.86],[.36,1],[.44,1-recessed*.56],[.56,1-recessed*.56],[.64,1],[.81,.86]];
    const profile=[[0,lower?.06:.45],...face,[1,upper?.06:.45]];
    return [...profile,...profile.slice().reverse().map(([z,dy])=>[z,-dy])].map(([z,dy])=>V(x,y+dy*h,lo+z*span));
  });
  const paintFor=(k,count)=>{
    const half=count/2;
    const face=k<half?k:count-k-2;
    if((face===0&&lower)||(face===half-2&&upper)) return 'edge';
    if(section==='fuller'&&face===3) return 'groove';
    return 'blade';
  };
  const faces={blade:[],edge:[],groove:[]};
  const facet=(points,side)=>({
    p:points,side,wm:Math.max(.01,points[0].distanceTo(points[1])),
    hm:Math.max(.01,points[1].distanceTo(points[2])),
  });
  for(let i=1;i<rings.length;i++){
    const a=rings[i-1],b=rings[i];
    for(let k=0;k<a.length;k++){
      const j=(k+1)%a.length;
      faces[paintFor(k,a.length)].push(facet([b[k],a[k],a[j],b[j]],`s${i}-${k}`));
    }
  }
  for(const [end,ring] of [[0,rings[0]],[1,rings.at(-1)]]){
    const mid=ring[0].clone().lerp(ring[ring.length/2-1],.5);
    for(let k=0;k<ring.length;k++){
      const next=ring[(k+1)%ring.length];
      faces.blade.push(facet(end?[mid,ring[k],next]:[mid,next,ring[k]],`cap${end}-${k}`));
    }
  }
  for(const [part,polys] of Object.entries(faces)) if(polys.length) add(p,`${name}-${part}`,polys,finish[part],finish.metal);
}
export function plate(p,name,points,y,t,paint,opts={}) {
  hull(p,name,points.flatMap(([x,z])=>[V(x,y-t/2,z),V(x,y+t/2,z)]),paint,opts);
}
export function rivets(p,name,xs,y,z,r,paint=brass) {
  xs.forEach((x,i)=>cyl(p,`${name}-${i}`,'y',[x,y,z],r,r*.42,7,paint,metal));
}

export function label(paint,text,ink=0xf3e9d1,face='top') {
  return layers(paint,(ctx,x,y,w,h,side) => {
    if (side!==face || !text || w<8 || h<5) return;
    const lines=[text].flat();
    const step=h/(lines.length+1);
    ctx.fillStyle = `#${ink.toString(16).padStart(6,'0')}`;
    ctx.font = `bold ${Math.max(5,Math.floor(step*.66))}px monospace`;
    ctx.textAlign='center';
    ctx.textBaseline='middle';
    lines.forEach((line,i)=>ctx.fillText(line,x+w/2,y+(i+1)*step,w-2));
  });
}
