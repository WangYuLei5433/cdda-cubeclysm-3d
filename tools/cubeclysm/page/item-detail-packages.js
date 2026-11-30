import { blob, fill, lump, paperP, plasticP, shade, steelP } from './item-kit.js';
import { bevel, cyl, front, label, path, top } from './common-loot-kit.js';
import { cutShape, oval, profile } from './item-workshop-kit.js';

const charcoal = plasticP(0x34353a);
const steel = steelP(0xbec5c3);

function cartonPrint(color, calibre, count, mark) {
  return (ctx,x,y,w,h) => {
    fill(ctx,x,y,w,h,color);
    fill(ctx,x,y+h*.71,w,h*.29,shade(color,.73));
    fill(ctx,x+w*.06,y+h*.11,w*.88,Math.max(1,h*.044),0xe8d0a4);
    if (h < 14 || w < 24) return;
    ctx.fillStyle = '#f4e7d1';
    ctx.font = `bold ${Math.max(6,Math.floor(Math.min(h*.31,w/(calibre.length*.55+1)) ))}px monospace`;
    ctx.fillText(calibre,x+w*.06,y+h*.49,w*.89);
    ctx.font = `bold ${Math.max(5,Math.floor(h*.16))}px monospace`;
    ctx.fillText(`${count}  •  ${mark}`,x+w*.06,y+h*.888,w*.85);
    const logoStart=x+w*.827;
    for (const [i,level] of [1,2,3,2,1].entries()) {
      fill(ctx,logoStart+i*w*.024,y+h*(.68-level*.043),Math.max(1,w*.021),Math.max(1,h*level*.043),0xe8d0a4);
    }
    for(let i=0;i<9;i++) if (i%3!==0) fill(ctx,x+w*.8+i*w*.011,y+h*.56,1,Math.max(1,h*.11),0xe8d0a4);
  };
}

function northPrint(paint) {
  return (ctx,x,y,w,h) => {
    ctx.save();
    ctx.translate(x+w,y+h);
    ctx.rotate(Math.PI);
    paint(ctx,0,0,w,h);
    ctx.restore();
  };
}

export function ammunitionPackage(p,{id,name,description,key}) {
  if (id.endsWith('_tray')) {
    bevel(p,'empty plastic cartridge tray',[-.461,0,-.291,.461,.058,.291],.013,charcoal);
    for (const x of [-.437,.437]) bevel(p,'tray end wall',[x-.025,.044,-.29,x+.025,.155,.29],.01,charcoal);
    for (const z of [-.268,.268]) bevel(p,'tray side wall',[-.442,.045,z-.02,.442,.147,z+.02],.011,charcoal);
    for(let col=0;col<10;col++) for(let row=0;row<5;row++) {
      const at = [(col-4.5)*.086,(row-2)*.094];
      profile(p,'empty molded cell',[[.027,.052],[.039,.052],[.04,.114],[.028,.114],[.027,.052]],charcoal,{at,sides:8});
    }
    return;
  }
  if (id.includes('tin_can')) {
    const r=id.endsWith('_200')?.394:.443;
    cyl(p,'circular pellet tin','y',[0,.096,0],r,.178,18,steel);
    cyl(p,'rolled lid lip','y',[0,.175,0],r+.009,.051,18,steel);
    cyl(p,'round printed lid','y',[0,.204,0],r*.88,.008,18,paperP(0x657773));
    top(p,'pellet tin label',[-r*.69,-r*.49,r*.69,r*.49],.209,northPrint(label(0x466a62,`${id.split('_').at(-1)} PELLETS`,key)));
    return;
  }

  const count=Number(description.match(/holds (\d+) rounds/)[1]);
  const calibre=name.replace(/ ammo box$/,'').toUpperCase();
  const series = ['PINE', 'HARBOR', 'SUMMIT', 'ARROW', 'CEDAR'];
  const colours=[0x555e48,0x514f67,0x416a62,0x8e533c,0x667d8d,0x465775,0x91693c,0x777142];
  const color=colours[(key>>>3)%colours.length];
  const shotgun=/gauge|bore/.test(name), width=.444;
  const depth=shotgun&&count>=20?.328:count>=100?.337:count===50?.252:.189;
  const y=count>=200?.345:shotgun?.304:.18;
  bevel(p,'thin folded cardboard carton',[-width,0,-depth,width,y,depth],.012,paperP(color));
  const paint=cartonPrint(color,calibre,count,series[key%series.length]);
  top(p,'calibre quantity and brand',[-width+.014,-depth+.014,width-.013,depth-.014],y+.001,northPrint(paint));
  front(p,'front carton art',[-width+.015,.012,width-.015,y-.014],-depth-.001,paint);
  bevel(p,'folded side flap',[width+.001,.021,-depth+.023,width+.009,y-.02,depth-.019],.003,paperP(shade(color,.77)));
  const seam=description.includes('cardboard') ? paperP(shade(color,.62)) : paperP(color);
  path(p,'tuck flap seam',[[width+.01,.042,-depth+.025],[width+.01,y*.54,-depth*.48],[width+.01,y*.53,depth*.48],[width+.01,.043,depth-.026]],.0045,seam);
}

const liquids = {
  gasoline:[0xa9433d,0x815044,'GASOLINE'], diesel:[0xc09a47,0x775638,'DIESEL'],
  motor_oil:[0x3d4b59,0x82705c,'MOTOR OIL'], fertilizer_liquid:[0x567451,0x3a5138,'PLANT FEED'],
  chem_ethanol:[0xb7b5a7,0x578082,'ETHANOL'], chem_methanol:[0xb8ced0,0x986548,'METHANOL'],
  denat_alcohol:[0x6f788b,0x8e7ca0,'DENATURED'], chem_turpentine:[0xceb48a,0x667056,'TURPENTINE'],
  lye:[0xd4d2c3,0x596c7d,'LYE'],
};

export function liquid(p,{id,key,volume}) {
  const [container,accent,name]=liquids[id];
  const fuel=id==='gasoline'||id==='diesel';
  const body=plasticP(container), cap=plasticP(shade(container,.63));
  if (fuel || id==='motor_oil') {
    bevel(p,'molded fluid jug',[-.343,0,-.155,.328,.671,.155],.054,body);
    if (fuel) {
      path(p,'raised grip',[[-.288,.641,0],[-.245,.835,0],[.061,.835,0],[.128,.657,0]],.048,body);
      front(p,'stamped front label panel',[-.294,.132,.281,.518],-.156,label(accent,name,key));
      cyl(p,'angled no-spill neck','y',[.222,.706,0],.098,.132,10,body);
      cyl(p,'fuel jug cap','y',[.225,.786,0],.109,.061,14,cap);
    } else {
      bevel(p,'asymmetric motor oil bottle shoulder',[-.329,.61,-.139,.132,.759,.137],.043,body);
      cyl(p,'ribbed screw lid','y',[-.162,.771,0],.122,.092,12,cap);
      front(p,'oil grade label panel',[-.272,.088,.263,.602],-.156,label(accent,name,key));
    }
    return;
  }
  const sample=volume<=1;
  const r=sample?.177:.252, h=sample?.765:.652, neck=sample?.117:.151;
  profile(p,sample?'small capped reagent bottle':'filled chemical bottle',[
    [0,0],[r*.8,0],[r,.06],[r,h-.18],[neck,h-.063],[neck,h],[0,h],
  ],body,{sides:12,glass:sample});
  profile(p,'visible liquid fill',[[0,.045],[r*.86,.045],[r*.87,h-.26],[0,h-.26]],
    plasticP(shade(container,.91)),{sides:12});
  cyl(p,'ribbed safety cap','y',[0,h+.018,0],neck*1.15,.094,14,cap);
  const labelWidth=r*.58;
  front(p,'printed chemical label',[-labelWidth,.206,labelWidth,h-.144],-r-.005,label(accent,name,key));
}

export function powder(p,{id}) {
  const bright=id==='chem_baking_soda';
  const color=id==='red_phosphorous'?0xa25a4f:bright?0xe8e3d7:0xbab097;
  const paper=paperP(bright?0x728a82:0x9a815e);
  const shape=[[-.438,-.23],[-.273,-.277],[.121,-.223],[.423,-.287],[.354,.221],[.154,.29],[-.364,.232]];
  cutShape(p,'continuous folded weighing paper',shape,.022,paper);
  for (const [i,[x,z]] of shape.entries()) {
    const [a,b]=shape[(i+1)%shape.length];
    if (i%3) path(p,'folded-up edge of paper',[[x,.024,z],[(x+a)*.51,.041,(z+b)*.51],[a,.025,b]],.012,paper);
  }
  for(const [j,[x,z,r,h]] of [[-.112,.036,.152,.076],[.035,-.031,.171,.116],[.14,.041,.102,.058]].entries()) {
    lump(p,'uneven mound of loose powder',[r,h,r*.83],plasticP(shade(color,.92+.06*j)),id+j,{},[x,.019,z]);
  }
  for (const [i,[x,z]] of oval(.022,-.028,.247,.179,12).entries()) {
    const r=.016+i%4*.006;
    blob(p,'spilled powder clump',[r,r*.58,r],[x,.026+r*.5,z],plasticP(shade(color,.92+i%3*.07)),{},3,6);
  }
}
