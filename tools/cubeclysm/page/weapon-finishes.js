import { fill, mix, rng, shade } from './paint.js';

/** Wear follows the length of the facet. Only the wider faces carry large marks. */
export function metalFinish(seed, color, kind) {
  const patina = kind==='bronze'?0x487263:kind==='copper'?0x68968c:0x805440;
  const wear = kind==='rough' ? .25 : kind==='iron' ? .15 : kind==='bronze'||kind==='copper' ? .13 : .047;
  return (ctx,x,y,w,h,side)=>{
    const random=rng(`${seed}:${side}`);
    const bright=shade(color,1.19), shadow=shade(color,.66);
    fill(ctx,x,y,w,h,color);
    if(w<3||h<3) return;
    for(let i=0;i<Math.max(1,Math.floor(w*h/85));i++) {
      const px=Math.floor(random()*w), py=Math.floor(random()*h);
      fill(ctx,x+px,y+py,Math.min(w-px,Math.max(1,Math.floor(w*(.04+random()*.27)))),1,i%3?shade(color,1.07):shade(color,.83));
    }
    if(kind==='polished'||kind==='hardened'||kind==='tempered'){
      const row=Math.floor(h*(kind==='tempered'?.27:.41));
      fill(ctx,x,y+row,w,Math.max(1,Math.floor(h*.15)),kind==='tempered'?mix(color,0x737eb0,.25):bright);
      if(kind==='hardened') fill(ctx,x,y+Math.min(h-1,row+2),w,1,shade(color,.89));
    }
    if(kind==='jade'){
      for(let i=0;i<4;i++){
        const px=Math.round(w*(i+.5)/4);
        for(let j=0;j<h;j++){
          const a=px+Math.floor(j*.43)+(j%4===3?1:0);
          if(a<w) fill(ctx,x+a,y+j,1,1,i%2?0x8bc29c:0x2e6056);
        }
      }
      return;
    }
    for(let i=0;i<Math.ceil(w*h*wear/18);i++){
      const px=Math.floor(random()*w), py=Math.floor(random()*h);
      const tone=kind==='rough'||kind==='iron'||kind==='bronze'||kind==='copper'?mix(color,patina,.65):shadow;
      fill(ctx,x+px,y+py,Math.min(w-px,1+Math.floor(random()*3)),Math.min(h-py,1+Math.floor(random()*2)),tone);
      if(px+1<w&&py+1<h&&kind==='rough') fill(ctx,x+px+1,y+py+1,1,1,bright);
    }
  };
}

export function grain(seed,color,knotted=false) {
  return (ctx,x,y,w,h,side)=>{
    const random=rng(`${seed}:${side}`);
    const dark=shade(color,.64), warm=mix(color,0xc58c46,.31);
    fill(ctx,x,y,w,h,color);
    for(let row=1;row<h;row+=2){
      const offset=Math.floor(random()*Math.max(1,w/3));
      fill(ctx,x+offset,y+row,w-offset,1,row%4===1?shade(color,1.13):shade(color,.82));
    }
    if(knotted&&w>=10&&h>=5){
      const xx=Math.floor(w*(.27+random()*.43)), yy=Math.floor(h*.52);
      fill(ctx,x+xx-3,y+yy-1,8,3,warm);
      fill(ctx,x+xx-1,y+yy,4,1,dark);
    }
  };
}

export function gripFinish(seed,color,pattern) {
  const stitch=shade(color,1.49), dark=shade(color,.59), light=shade(color,1.15);
  return (ctx,x,y,w,h,side)=>{
    const random=rng(`${seed}:${side}`);
    fill(ctx,x,y,w,h,color);
    if(pattern==='diamond'||pattern==='jade') {
      for(let i=0;i<w;i++) for(let j=0;j<h;j++){
        const d=((i+j)%8+8)%8, e=((i-j)%8+8)%8;
        const ink=d<2||e<2?dark:d===2||e===2?(pattern==='jade'?0xcb9d52:stitch):light;
        fill(ctx,x+i,y+j,1,1,ink);
      }
    } else if(pattern==='rubber'||pattern==='brass'||pattern==='fencing') {
      for(let j=0;j<h;j+=2) for(let i=j%4?2:0;i<w;i+=4) fill(ctx,x+i,y+j,Math.min(2,w-i),1,j%4?dark:light);
    } else if(pattern==='tape'||pattern==='cord'||pattern==='washers'||pattern==='wire') {
      for(let i=0;i<w;i++){
        const step=pattern==='wire'?6:5;
        for(let j=0;j<h;j++) if((i+Math.floor(j/2))%step===0) fill(ctx,x+i,y+j,1,1,pattern==='wire'?0xb6aa91:dark);
      }
    } else {
      for(let i=0;i<Math.floor(w*h/16);i++) fill(ctx,x+Math.floor(random()*w),y+Math.floor(random()*h),1,1,random()<.63?dark:light);
      if(h>4) for(let i=1;i<w;i+=4) fill(ctx,x+i,y+h-2,1,1,stitch);
    }
  };
}

export function coatedFinish(seed,color,trim,style='enamel') {
  return (ctx,x,y,w,h,side)=>{
    const random=rng(`${seed}:${side}`);
    fill(ctx,x,y,w,h,color);
    if(w<4||h<5) return;
    const base=shade(color,.72), highlight=shade(color,1.16);
    if(style==='paper'||style==='plastic'){
      for(let j=2;j<h;j+=3) fill(ctx,x+1,y+j,w-2,1,style==='paper'?base:highlight);
    } else {
      fill(ctx,x,y,w,1,highlight);
      fill(ctx,x,y+h-2,w,2,base);
    }
    if(trim!==undefined&&h>=9){
      const band=Math.floor(h*(style==='paper'?.27:.38));
      fill(ctx,x,y+band,w,Math.max(2,Math.floor(h*.16)),trim);
      fill(ctx,x,y+band,w,1,shade(trim,1.17));
    }
    for(let i=0;i<Math.max(1,Math.floor(w*h/72));i++){
      const xx=Math.floor(random()*w), yy=Math.floor(random()*h);
      fill(ctx,x+xx,y+yy,Math.min(w-xx,2),1,i%3===0?highlight:base);
    }
  };
}
