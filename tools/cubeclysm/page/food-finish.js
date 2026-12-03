import { fill, shade, steelP, cyl } from './common-loot-kit.js';
import { blob, rng } from './item-kit.js';
import { profile } from './item-workshop-kit.js';

export const foodPaint = (color, texture='mottle') => (ctx,x,y,w,h,side) => {
  fill(ctx,x,y,w,h,color);
  const random=rng(`${color}:${texture}:${w}:${h}:${side}`);
  const count=Math.round(w*h*(texture==='grain'?.17:.11));
  for(let i=0;i<count;i++){
    const px=Math.floor(random()*w),py=Math.floor(random()*h),tone=shade(color,.75+random()*.5);
    const streak=texture==='fiber'||texture==='grain'?1+Math.floor(random()*3):1;
    fill(ctx,x+px,y+py,Math.min(w-px,streak),Math.min(h-py,texture==='crumb'?2:1),tone);
  }
};
export const ivory=foodPaint(0xe4d6b3,'grain');
export const crust=foodPaint(0xb78249,'crumb');
export const leaf=foodPaint(0x6c8240,'fiber');
export const dark=foodPaint(0x4d3930);
export const paper=foodPaint(0xe5d6b1);
export const tin=steelP(0xaeb3ae);

export function morsel(p,name,at,bounds,color,texture='mottle'){
  blob(p,name,bounds,at,typeof color==='function'?color:foodPaint(color,texture),{},3,8);
}

export function dish(p,color=0xd9ccb3,wide=false) {
  const r=wide?.48:.445;
  profile(p,wide?'shallow serving plate':'tapered earthenware bowl',[
    [0,0],[r*.57,0],[r*.64,.032],[r*.91,.107],[r,.166],[r,.187],[r*.94,.19],[r*.884,.151],[r*.59,.058],[0,.058],
  ],foodPaint(color),{sides:18});
}

export function productArt(d,theme) {
  return (ctx,x,y,w,h)=>{
    const c=d.color;
    fill(ctx,x,y,w,h,0xe5d9bc);
    fill(ctx,x,y,w,Math.max(1,h*.19),shade(c,.78));
    fill(ctx,x,y+h*.83,w,h*.17,shade(c,.87));
    const random=rng(d.id);
    for(let i=0;i<10;i++){
      const xx=x+w*(.64+random()*.24),yy=y+h*(.48+random()*.31);
      ctx.fillStyle=i%3===0?'#dcba6d':i%2===0?'#8d9362':'#b57855';
      ctx.beginPath();ctx.ellipse(xx,yy,Math.max(1,w*(.023+random()*.059)),Math.max(1,h*.04),i*.37,0,Math.PI*2);ctx.fill();
    }
    ctx.fillStyle='#393a32';ctx.textBaseline='top';
    const words=d.en.toUpperCase().replace(/[^A-Z0-9 -]/g,'').split(/\s+/).filter(Boolean);
    const line=words.slice(0,2).join(' ');
    ctx.font=`bold ${Math.max(5,Math.floor(h*.18))}px sans-serif`;
    ctx.fillText(line,x+w*.06,y+h*.26,w*.88);
    if(words.length>2){
      ctx.font=`bold ${Math.max(4,Math.floor(h*.105))}px sans-serif`;
      ctx.fillText(words.slice(2,5).join(' '),x+w*.065,y+h*.45,w*.50);
    }
    ctx.fillStyle='#ede3cd';
    ctx.font=`${Math.max(4,Math.floor(h*.10))}px monospace`;
    ctx.fillText(theme,x+w*.07,y+h*.854,w*.82);
    for(let i=0;i<10;i++)if(random()>.24)fill(ctx,x+w*(.07+i*.035),y+h*.68,Math.max(1,w*.014),h*.10,0x76604b);
  };
}

export function drinkSurface(p,color,r,y,smallFoam=false){
  cyl(p,'surface of the drink','y',[0,y,0],r,.013,18,foodPaint(color));
  if(smallFoam)for(const [i,x] of [-.108,-.063,.01,.059,.12].entries()){
    morsel(p,'small surface foam',[x,y+.009,Math.sin(i*2.4)*.096],[.028,.009,.024],0xe7d9b5);
  }
}

export function wrapProduct(d,theme,sides){
  const paint=productArt(d,theme);
  let art;
  return (ctx,x,y,w,h,face)=>{
    if(!art){
      art=document.createElement('canvas');
      art.width=144;art.height=96;
      paint(art.getContext('2d'),0,0,art.width,art.height);
    }
    const side=Number(String(face).replace('side',''));
    if(!Number.isInteger(side)){fill(ctx,x,y,w,h,d.color);return;}
    const half=sides/2;
    const slice=art.width/half;
    const front=Math.round(sides*5/6);
    const panel=half-1-(side-front+Math.floor(half/2)+sides)%half;
    // The cylinder's outward winding starts from the top, with the horizontal order reversed.
    ctx.translate(x+w,y+h);
    ctx.scale(-1,-1);
    ctx.drawImage(art,panel*slice,0,slice,art.height,0,0,w,h);
  };
}
