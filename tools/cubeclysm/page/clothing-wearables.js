import { blob, clothP, denimP, fill, knitP, plasticP, speckle, steelP, woodP } from './item-kit.js';
import { bevel, cyl, front, label, path, top, tube, V } from './common-loot-kit.js';
import { marketWear } from './item-market-wear.js';
import { supplyWear } from './item-supply-wear.js';
import { pane } from './lowpoly.js';
import { workshopWear } from './item-workshop-wear.js';
import { cutShape, oval, profile } from './item-workshop-kit.js';
import { dark, edge, glass, gold, leather, metal, patch, ring, stitch, textile, translucent, white } from './clothing-kit.js';

const amber=plasticP(0xa6713f);
const bone=plasticP(0xd3c7a5);
const red=plasticP(0x9b4146);
const steelDark=steelP(0x606d76);
const neoprene=plasticP(0x444d57);
const waterSeam=clothP(0x667d8e);
const steelTints={lc:0xa0a4a1,mc:0x8a969c,hc:0x687e87,ch:0x738794,qt:0x7c7a84};

function sleevePair(p,d,{count=2,narrow=false,foot=false}={}){
  const {base,color}=d;
  const c=base.includes('nomex')?0x777d6b:base.includes('wool')?0x949078:color;
  const paint=textile(base,c,/wool|tent|nomex/.test(base)?'felt':'cotton');
  for(let k=0;k<count;k++){
    const x=(k-(count-1)/2)*(count>2?.155:.326),r=narrow?.064:.12;
    const parent=p.group('flat tube axis',{at:[x,r,-.351],rotX:Math.PI/2});
    profile(p,'open tube cuff and long fabric',[[r*.66,0],[r,0],[r,.072],[r*.8,.46],[foot?0:r*.72,.67],[foot?0:r*.53,.67],[r*.64,.08],[r*.66,0]],paint,{parent,sides:10});
    if(foot) blob(p,'soft closed foot',[r*.99,.063,.107],[x,.064,.261],paint,{},4,8);
    else ring(p,'trim around wrist opening',x,.018,-.279,r*1.13,.054,edge(c),{h:.02});
  }
}

function rollerShoes(p){
  const paint=clothP(0x536a82), line=clothP(0xa3aeb0);
  const shape=[[-.128,.273],[-.131,-.276],[-.088,-.388],[.057,-.396],[.121,-.323],[.142,-.214],[.128,.303],[.099,.337],[-.099,.33]];
  for(const [i,x] of [-.197,.215].entries()){
    const parent=p.group(i?'sneaker turned onto its side to expose the wheel':'upright sneaker',{
      at:[x,0,i?.06:-.043],rotZ:i?2.2:0,rotY:i?.19:.11,
    });
    const firstPart=p.blocks.length;
    const recess=oval(0,.242,.077,.091,12);
    cutShape(p,'white outsole with an open heel recess',shape,.042,line,.056,[recess],{parent});
    cutShape(p,'two-tone sneaker uppers',shape.map(([x,z])=>[x*.88,z*.94]),.098,paint,.096,[],{parent});
    const collar=oval(0,.161,.085,.11,12);
    cutShape(p,'low padded shoe collar',oval(0,.161,.112,.148,13),.038,paint,.185,[collar],{parent});
    cutShape(p,'recessed black footbed',collar,.009,dark,.19,[],{parent});
    for(const z of [-.169,-.111,-.05,.001]) path(p,'sneaker crossing laces',[[ -.068,.198,z],[.07,.197,z+.026]],.008,white,{parent});
    cyl(p,'dark deployed skate wheel','x',[0,.047,.242],.08,.123,14,dark,{parent});
    for(const side of [-1,1]) cyl(p,'visible metal hub','x',[side*.062,.047,.242],.038,.015,10,metal,{parent});
    const partPoints=p.blocks.slice(firstPart).flatMap(part=>part.faces.flatMap(face=>face.p));
    parent.position.y=-Math.min(...partPoints.map(point=>point.clone().applyQuaternion(parent.quaternion).y));
  }
}

export function foot(p,d){
  const {base}=d;
  if(base==='roller_shoes') return rollerShoes(p);
  if(base==='horseshoes_wearable'){
    for(const x of [-.23,.23]){
      const shape=oval(x,0,.208,.29,15).slice(2,14);
      const inside=shape.toReversed().map(([a,b])=>[x+(a-x)*.64,b*.66]);
      cutShape(p,'open iron horseshoe',[...shape,...inside],.061,steelDark);
      for(const [a,b] of shape.filter((_,i)=>i%2===0)) cyl(p,'countersunk nail opening','y',[(a-x)*.84+x,.063,b*.83],.015,.004,7,dark);
    }
    return;
  }
  if(base==='stockings_tent_legs') return sleevePair(p,d,{count:6,narrow:true});
  if(/^footrags/.test(base)){
    const mode=base.includes('fur')?'fur':base.includes('wool')?'felt':base.includes('leather')?'leather':'cotton';
    const paint=textile(base,mode==='fur'?0x9e7b62:mode==='felt'?0x9a8f76:mode==='leather'?0x866049:0x9f9a8c,mode);
    for(const x of [-.223,.223]){
      for(const [j,z] of [-.24,-.084,.073,.215].entries()){
        cutShape(p,'overlapping foot-wrap swatch',[[x-.117,z-.091],[x+.116,z-.059],[x+.113,z+.11],[x-.126,z+.073]],.053,paint,j*.009);
      }
      path(p,'wound cord over foot wrap',[[x-.116,.027,-.196],[x+.119,.052,-.072],[x-.103,.063,.027],[x+.115,.069,.128],[x-.077,.079,.24]],.02,woodP(0xa48966));
    }
    return;
  }
  if(base.includes('socks')&&!/thermal|bag/.test(base)) return sleevePair(p,d,{foot:true});
  if(base==='espadrilles') return workshopWear.shoe(p,{...d,id:base});
  const sab=base.includes('sabaton'), split=/jikatabi|tabi|booties/.test(base), thermal=base.startsWith('thermal');
  const bag=base==='socks_bag';
  const ankle=/tabi|booties/.test(base)||sab, fur=/fur|winter/.test(base);
  const winter=base.includes('winter'), tabi=base==='tabi_dress', dive=base.includes('booties'), thick=base.includes('thick');
  const c=thermal?0x665563:bag?0xa0a9a6:base==='art_boots'?0xa3413d:
    tabi?0x383440:dive?0x465462:split?0x41424a:winter?0x514e47:0x765943;
  const lining=fur?textile(base,base.includes('faux')?0xb4a499:winter?0xc9c1a6:0xaf9076,winter?'felt':'fur'):edge(c);
  const sabTone=steelTints[base.split('_')[0]]??0x819196;
  const body=sab?steelP(sabTone):split||bag?plasticP(c):textile(base,c,thermal?'felt':'leather');
  for(const x of [-.218,.218]){
    const sole=thermal||bag||tabi?.018:thick||winter?.075:.046;
    const vamp=tabi?.056:thermal?.064:split||bag?.104:sab?.159:.187;
    const toeContour=[[x-.126,-.079],[x-.126,-.294],[x-.082,-.395],[x+.032,-.431],[x+.119,-.344],[x+.14,-.115],[x+.136,.283],[x+.079,.343],[x-.104,.329]];
    if(!sab) cutShape(p,'shaped rubber or thin cloth sole',toeContour,sole,thermal||bag?body:dark);
    if(split){
      for(const s of [-1,1]){
        const z0=(s===-1?-.412:-.391);
        cutShape(p,'separate toe compartment',[[x+s*.014,z0],[x+s*.09,z0+.028],[x+s*.125,z0+.136],[x+s*.094,-.032],[x+s*.014,-.042]],vamp*.79,body,sole);
      }
      bevel(p,'joined heel and vamp',[x-.122,.027,-.07,x+.118,vamp+.006,.317],.035,body);
    } else if(!sab) cutShape(p,'rounded boot vamp',toeContour.map(([a,b])=>[x+(a-x)*.92,b*.95]),vamp,body,sole*.76);
    if(sab) for(const [j,z] of [-.317,-.219,-.123,-.027,.069,.168,.253].entries()){
      const r=.08+Math.sin(j/6*2.4)*.055, h=.086+Math.sin(j/6*Math.PI*.82)*.089;
      const band=[[-r,.026],[-r*.87,h*.76],[-r*.48,h],[r*.48,h],[r*.87,h*.76],[r,.026]];
      const overlap=j<2?.122:.139;
      for(let i=0;i<band.length-1;i++){
        const [a,y]=band[i], [b,Y]=band[i+1];
        pane(p,'interlocking curved steel lame',[V(x+a,y,z-overlap/2),V(x+b,Y,z-overlap/2),
          V(x+b*.981,Y+.008,z+overlap/2),V(x+a*.981,y+.008,z+overlap/2)],.019,j%2?metal:body);
      }
      for(const sign of [-1,1]) cyl(p,'hinge rivet','y',[x+sign*r*.84,h*.75,z+.025],.012,.022,7,gold);
    }
    if(sab) continue;
    const h=bag?.139:thermal?.14:tabi?.157:dive?(thick?.265:.183):winter?.448:ankle?.279:.357, r=bag?.116:.11;
    const shaftBase=thermal||tabi?.062:split||bag?.088:.112;
    profile(p,'hollow shaft and lining',[[r*.66,shaftBase],[r,shaftBase],[r*1.09,h-.028],[r*1.05,h],[r*.83,h],[r*.81,h-.042],[r*.58,shaftBase]],body,{at:[x,.211],sides:12,scale:[1,1.04]});
    ring(p,fur?'insulating fur collar':'bound cuff',x,h-.028,.211,r*1.13,r*1.17,lining,{h:fur?.057:.034});
    if(bag) path(p,'tied translucent bag handles',[[x-.097,.082,.224],[x-.152,.067,.386],[x,.062,.412],[x+.13,.068,.358],[x+.098,.082,.229]],.017,white);
    else if(!thermal&&!tabi&&!dive) for(const z of [-.166,-.107,-.045,.012]){
      path(p,'fastening laces',[[x-.068,vamp+sole*.76,z],[x+.071,vamp+sole*.76,z+.024]],.008,split?waterSeam:clothP(0xa69c83));
    }
    if(base.includes('wsurvivor')){
      cutShape(p,'polymer-coated steel toe cap',[[x-.105,-.365],[x+.079,-.39],[x+.102,-.303],[x+.111,-.214],[x-.11,-.208]],.025,metal,.199);
      path(p,'hazard boot sole seal',[[x-.101,.038,-.368],[x,.045,-.4],[x+.106,.04,-.343]],.01,amber);
    }
    if(thermal) {
      cyl(p,'heated sock controller','y',[x+.049,.15,.225],.027,.021,8,amber,{glow:true});
      stitch(p,'heating seam along toe',[[x-.05,.077,-.301],[x+.045,.079,-.214],[x-.043,.075,-.093],[x+.049,.079,.016]],clothP(0x9a6b6b),.009);
    }
    if(tabi||dive) stitch(p,'thin split-toe seam',[[x,.066+sole,-.387],[x,.079+sole,-.24],[x,.081+sole,-.04]],waterSeam,.006);

  }
}

export function hand(p,d){
  const {base,color}=d;
  if(base==='stockings_tent_arms') return sleevePair(p,d,{count:4,narrow:true});
  const knuckle=base.startsWith('knuckle_'), claws=base==='gloves_claws', ornate=base==='art_gloves';
  const fingerless=/mitt|fingerless|wrap|cestus/.test(base);
  const single=base==='glove_jackson'||base==='cestus', stud=base.includes('studded'), dance=base==='glove_jackson';
  const c=base==='glove_jackson'?0xe0e0db:base==='beekeeping_gloves'?0xe4dfd2:base.includes('fur')?0x9b7961:base.includes('denim')?0x52708a:
    /leather|claw|cestus/.test(base)?0x464047:/wetsuit/.test(base)?0x485663:ornate?0x745242:color;
  const paint=textile(base,c,/fur/.test(base)?'fur':/wool|mitt/.test(base)?'felt':base.includes('denim')?'denim':/wetsuit|leather|claw|beekeeping/.test(base)?'leather':'cotton');
  if(base.includes('sockmitt')){
    const sock=base.includes('nomex')?knitP(0x7f825f):base.includes('wool')?knitP(0x9f8c70):knitP(0x758790);
    for(const x of [-.229,.229]){
      const shape=[[x-.132,-.255],[x+.124,-.257],[x+.147,-.112],[x+.127,.318],[x-.117,.318],[x-.151,.025]];
      const holes=[oval(x+Math.sign(x)*.094,-.096,.032,.055,9),oval(x,-.227,.078,.024,10)];
      cutShape(p,'modified sock with cut thumb and finger openings',shape,.075,sock,0,holes);
      ring(p,'sock ribbed wrist cuff',x,0,.283,.14,.082,sock,{h:.093});
    }
    return;
  }
  for(const x of single?[0]:[-.223,.223]){
    if(knuckle){
      const brass=base==='knuckle_brass', plate=base==='knuckle_impact', crude=base==='knuckle_steel', nailed=base==='knuckle_nail', skewer=base==='knuckle_skewer';
      const material=brass?gold:nailed?woodP(0x87694b):metal;
      if(crude) cutShape(p,'folded rags below scrap metal',oval(x,.026,.146,.15,10),.047,white);
      if(plate||nailed||skewer||crude){
        cutShape(p,'shaped solid guard',[[x-.154,-.119],[x+.152,-.138],[x+.142,.138],[x-.15,.108]],.079,material,.042);
        path(p,'underside loop and grip',[[x-.139,.044,.027],[x-.103,.017,.112],[x+.107,.019,.122],[x+.139,.04,.037]],.022,dark);
      } else {
        const holes=[-.101,-.035,.034,.100].map(a=>oval(x+a,-.033,.025,.047,10));
        cutShape(p,'round open grip holes',[[x-.153,-.11],[x+.147,-.113],[x+.15,.092],[x+.075,.159],[x-.072,.157],[x-.148,.092]],.054,material,.026,holes);
        path(p,'rounded palm rest',[[x-.154,.047,.057],[x-.085,.046,.152],[x+.093,.047,.151],[x+.154,.045,.053]],.022,material);
      }
      if(nailed||skewer) for(const a of skewer?[0]:[-.086,-.029,.027,.087]) tube(p,'short stylized spike',V(x+a,.084,-.105),V(x+a,.085,skewer?-.269:-.18),.018,.006,6,metal);
      continue;
    }
    if(base.includes('wrap')&&base!=='cestus'){
      for(const [i,z] of [-.161,.002,.153].entries()){
        cutShape(p,'folded hand-wrap cloth',[[x-.148,z-.093],[x+.127,z-.084],[x+.143,z+.087],[x-.133,z+.091]],.033,paint,i*.025);
      }
      path(p,'free wrap tail',[[x-.061,.072,-.139],[x-.143,.053,-.23],[x-.061,.041,-.313],[x+.049,.024,-.34]],.025,paint);
      continue;
    }
    const long=/beekeeping|gauntlet|wsurvivor|cestus/.test(base), cuff=long?.396:.292, h=/fur|thick|gauntlet/.test(base)?.086:.057;
    bevel(p,'stitched glove palm',[x-.124,0,-.102,x+.122,h,.242],.021,paint);
    for(let j=0;j<4;j++){
      const dx=(j-1.5)*.061, end=fingerless?-.168:-.31+Math.abs(j-1.4)*.033;
      if(fingerless) ring(p,'open cropped finger',x+dx,.018,end+.04,.026,.069,paint,{h:.037,wall:.31});
      else bevel(p,'tapered glove finger',[x+dx-.028,0,end,x+dx+.027,h*.89,-.077],.018,paint);
      if(claws) tube(p,'dark decorative claw',V(x+dx,.05,end+.021),V(x+dx,.033,end-.108),.024,.004,6,steelDark);
      if(stud||base==='cestus') cyl(p,'raised knuckle stud','y',[x+dx,h+.017,-.074],.018,.025,7,metal);
    }
    const sign=Math.sign(x)||1;
    path(p,'separate thumb',[[x-sign*.096,.033,.072],[x-sign*.155,.035,.006],[x-sign*.158,.033,-.068]],.033,paint);
    bevel(p,'stitched wrist gauntlet',[x-.114,.009,.178,x+.113,h*.94,cuff],.023,paint);
    ring(p,'elastic wrist opening',x,.002,cuff-.019,.116,.049,/fur|wsurvivor/.test(base)?textile('lining',0xc0a788,'fur'):edge(c),{h:h*.8,wall:.31});
    if(stud||base==='cestus'){
      cutShape(p,'thin protective metacarpal plate',[[x-.103,-.063],[x+.093,-.063],[x+.106,.094],[x+.05,.142],[x-.093,.11]],.018,base==='cestus'?steelDark:metal,h);
      if(base==='cestus') for(const z of [.112,.218,.322]) path(p,'overlapping strapped leather winding',[[x-.107,h,z],[x,h+.015,z+.036],[x+.106,h,z+.064]],.019,leather);
    }
    if(ornate||dance){
      for(const [z,w] of [[-.071,.111],[-.024,.069],[.052,.099],[.119,.062]]) for(let j=0;j<5;j++){
        cyl(p,dance?'rhinestone facet':'gold embossing','y',[x+(j-2)*w*.42,h+.004,z],dance?.009:.011,.01,6,dance?metal:gold);
      }
    }
    if(thermal(base)) cyl(p,'active heat controller','y',[x,.075,.19],.023,.019,9,amber,{glow:true});
  }
}
function thermal(id){return id.startsWith('thermal');}

function hat(p,d){
  const {base,key}=d;
  if(base==='chaplet'){
    ring(p,'woven plant wreath',0,0,0,.365,.319,clothP(0x748159),{h:.066,wall:.16});
    for(const [i,[x,z]] of oval(0,0,.315,.266,13).entries()){
      cutShape(p,'small woven leaf',[[x-.058,z+.022],[x-.051,z-.039],[x+.032,z-.074],[x+.071,z-.029],[x+.029,z+.025]],.018,clothP(i%2?0x79904e:0x667c4c),.054);
    }
    return;
  }
  if(base==='bostonchan_wig'){
    const cap=p.group('wig and loose back hair',{at:[0,.004,-.11]});
    profile(p,'blue wig scalp',[[.205,0],[.275,0],[.282,.073],[.237,.191],[.124,.255],[0,.269]],clothP(0x486998),{parent:cap,scale:[1,.82]});
    for(let j=0;j<11;j++){
      const x=(j-5)*.047;
      path(p,'long swept blue hair lock',[[x,.163,-.064],[x*1.18,.116,.111],[x*1.26,.063,.231],[x*1.09,.04,.396+(j%3)*.041]],.033,clothP(j%3===0?0x557aaf:0x3f5a89));
    }
    return;
  }
  if(base==='bandana_head'||base==='grass_keffiyeh'){
    const grass=base.startsWith('grass'),paint=grass?textile(base,0x9e8b53,'straw'):clothP(0xa35554);
    cutShape(p,'folded head cloth',[[ -.318,-.232],[.325,-.237],[.228,.108],[.06,.381],[-.144,.239],[-.274,.083]],.043,paint);
    path(p,'head wrap binding',[[-.291,.045,-.201],[0,.062,-.187],[.268,.046,-.198],[.351,.035,-.07],[.31,.036,.05]],.022,grass?leather:paint);
    return;
  }
  if(base==='maid_hat'){
    const parent=p.group('upright curved lace frill',{at:[0,.06,-.088],rotX:-.95});
    const rim=oval(0,.093,.358,.215,16).slice(0,9).map(([x,z])=>[x,.049,z]);
    path(p,'soft headband',rim,.024,white);
    for(const x of [-.311,.311])path(p,'sewn crest mounting tab',[[x,.046,.177],[x,.067,.073],[x,.07,-.081]],.02,white);
    const shape=[[-.337,-.014],[-.292,.083],[-.226,.131],[-.161,.117],[-.123,.191],[-.061,.178],[-.016,.218],[.05,.183],[.112,.192],[.154,.128],[.213,.137],[.274,.093],[.338,-.012],[.223,.019],[.122,.04],[0,.052],[-.122,.041],[-.222,.019]];
    cutShape(p,'scalloped white lace crest',shape,.03,white,0,[],{parent});
    for(const x of [-.2,-.12,-.038,.034,.112,.193]) path(p,'gathered lace seam',[[x*.89,.031,.018],[x,.038,.114]],.007,clothP(0xbdb5a4),{parent});
    return;
  }
  if(base.includes('crown')){
    const card=base.startsWith('cardboard'), loose=base.endsWith('loose'), funeral=base.includes('funeral');
    const paint=card?clothP(0x9e7c54):gold;
    const r=loose?.40:.337;
    ring(p,'open crown coronet',0,0,0,r,.287,paint,{h:.101,wall:card?.093:.17});
    if(funeral) cutShape(p,'silk veil remnants',[[-.294,.082],[.287,.078],[.254,.399],[.14,.348],[.039,.431],[-.08,.356],[-.241,.425]],.018,white,.012);
    const crownRim=oval(0,0,r*.947,.274,10);
    if(card){
      for(const [i,[x,z]] of crownRim.entries()){
        const [a,b]=crownRim[(i+1)%crownRim.length];
        pane(p,'triangular cut crown point',[V(x,.083,z),V(a,.083,b),V((x+a)*.501,i%2?.194:.211,(z+b)*.501)],.026,paint);
      }
      return;
    }
    for(const [i,[x,z]] of crownRim.entries()){
      const h=base==='crown_golden_survivor'?.233:.153+(i%2)*.028;
      path(p,funeral?'gold filigree leaf':'flowered crown branch',[[x*.86,.085,z],[x*.98,h-.034,z],[x*.96,h,z*.97]],.014,paint);
      for(const s of [-1,1]){
        const at=[x+s*.021,h-.012,z+s*.011];
        blob(p,funeral?'small veil pearl':'petal at end of branch',[.024,.034,.022],at,funeral?white:gold,{},4,8);
      }
    }
    return;
  }
  if(base==='golden_hat'||base==='eboshi'||base==='pointed_hat'){
    const cone=base!=='eboshi',gild=base==='golden_hat';
    const paint=gild?gold:clothP(0x3b3842);
    ring(p,'base opening',0,0,0,gild?.239:cone?.42:.256,cone?.333:.211,paint,{h:.057,wall:base==='pointed_hat'?.57:.34});
    const scale=gild?[1,.84]:cone?[1,.86]:[1,.62];
    profile(p,'very tall pointed crown',[[.21,.036],[.211,.139],[.172,.38],[.123,.595],[.046,.842],[0,.869]],paint,{sides:13,scale});
    if(gild) for(const [i,[y,r]] of [[.139,.211],[.277,.19],[.402,.168],[.527,.139],[.656,.109]].entries()){
      cyl(p,'gold leaf segment band','y',[0,y,0],r,.024,14,steelP(0xb5863e),{open:true},r-.004);
      for(const [x,z] of oval(0,0,r*.85,.84*r,8)) cyl(p,i%2?'small seasonal sun embossing':'phase-of-moon embossing','y',[x,y+.02,z],.016,.019,8,gold);
    }
    return;
  }
  const drink=base==='drinking_hat', trio=base==='tricorne', hard=base==='hat_hard_modified', patrol=base==='hat_field', navy=base==='hat_navy';
  const c=hard?0xc49e48:patrol?0x657055:navy?0x49585d:trio?0x4f4236:base==='combo_cover'?0x76878b:d.color;
  const paint=patrol?speckle(base,c,[0x464835,0x879171,0xa49c78],.54):hard?plasticP(c):clothP(c);
  const sides=navy?8:trio?9:14,r=base==='combo_cover'?.342:.288;
  profile(p,'hat crown and hollow lower rim',[[.223,0],[.286,0],[r,.086],[r*.98,.232],[r*.86,.302],[.139,.322],[0,.322]],paint,{sides,scale:[1,.862]});
  if(trio) cutShape(p,'three broad turned brim corners',[[0,-.454],[.281,-.189],[.433,.283],[.015,.241],[-.403,.279],[-.271,-.189]],.065,paint,.056,[oval(0,0,.203,.168,10)]);
  else cutShape(p,'forward cap brim',[[-.299,-.084],[-.254,-.251],[-.16,-.366],[.146,-.386],[.261,-.275],[.309,-.09]],.044,hard||navy?paint:dark,.022);
  if(trio) for(const [a,b] of [[-.401,.263],[.434,.279],[0,-.441]]){
    path(p,'raised and embroidered brim corner',[[a*.66,.101,b*.61],[a,.196,b],[a*.72,.151,b*.76]],.023,clothP(0xa28860));
  }
  if(hard) path(p,'metal trim along forehead',[[-.276,.083,-.173],[-.147,.099,-.246],[.14,.096,-.248],[.276,.086,-.176]],.016,metal);
  if(hard) for(const x of [-.282,.282]) bevel(p,'metal forehead trim and aventail ear mount',[x-.038,.014,-.179,x+.039,.133,.086],.017,metal);
  if(base==='combo_cover'){
    bevel(p,'officer cap badge',[-.067,.128,-.264,.069,.244,-.228],.019,gold);
    front(p,'embroidered badge face',[-.049,.14,.052,.218],-.265,label(0x786c46,'US',key));
  }
  if(drink) for(const x of [-.345,.345]){
    cyl(p,'small strapped liquid bottle','y',[x,.174,.016],.087,.279,12,steelP(x<0?0x8c5549:0x5e7b84));
    cyl(p,'bottle cap','y',[x,.331,.016],.05,.035,10,dark);
    path(p,'rubber drinking hose',[[x,.345,.014],[x,.388,-.108],[x*.79,.19,-.223],[0,.067,-.33]],.017,dark);
  }
}

function respirator(p,d){
  const {base,state}=d;
  const diver=base.startsWith('dive'), rebreath=base.startsWith('rebreather'), gas=base.includes('gasmask')||base.startsWith('mask_gas');
  const asr=base.includes('asr'), full=!rebreath;
  const outline=full?[[-.317,-.12],[-.273,-.282],[-.155,-.365],[.169,-.366],[.291,-.27],[.324,-.116],[.226,.244],[.051,.332],[-.085,.328],[-.235,.228]]:
    [[-.286,-.129],[-.163,-.239],[.16,-.24],[.285,-.129],[.194,.239],[-.2,.24]];
  const socket=oval(0,full?.168:.019,.107,.107,14);
  const eyes=full?[oval(0,-.16,.241,.145,12)]:[];
  cutShape(p,'shaped rubber face seal',outline,.084,dark,0,[...eyes,socket]);
  if(full){
    blob(p,'wide curved transparent face plate',[.248,.049,.146],[0,.092,-.16],glass,translucent,4,12);
    cutShape(p,'gasket round the panoramic window',oval(0,-.16,.263,.161,14),.027,neoprene,.074,[oval(0,-.16,.224,.135,14)]);
  }
  const z=full?.168:.019;
  ring(p,diver?'open modular regulator port':'lower breathing valve seat',0,.072,z,.137,.127,metal,{h:.058,wall:.23});
  if(gas||rebreath){
    const x=gas?-.173:0, r=gas?.11:.154;
    cyl(p,gas?'side filter cartridge':'rounded rebreather housing','y',[x,.147,z+.021],r,.122,14,dark);
    for(const z0 of [-.042,0,.042]) patch(p,'cartridge grille',x,.207,z+.021+z0,.12,.012,metal);
  } else if(asr) path(p,'coiled air hose',[[.106,.128,z],[.339,.09,.291],[.438,.067,.095],[.399,.066,-.152],[.301,.079,-.231]],.035,dark);
  for(const side of [-1,1]) path(p,'adjustable head strap',[[side*.277,.038,-.154],[side*.387,.03,-.057],[side*.367,.03,.172],[side*.258,.044,.24]],.021,neoprene);
  if(state) cyl(p,'active respirator indicator','y',[.167,.098,.14],.017,.014,9,plasticP(0x6dd6b9),{glow:true});
}

export function head(p,d){
  const {base,state,key}=d;
  if(base==='badge_cardboard'){
    cutShape(p,'rough cut cardboard shield',[[ -.328,-.317],[.327,-.312],[.289,.151],[0,.369],[-.282,.149]],.046,clothP(0x9f8056));
    top(p,'hand-lettered fading title',[-.246,-.246,.243,.13],.048,label(0x987956,'KNIGHT ERRANT',key));
    return;
  }
  if(/divemask|rebreather|papr_mask|mask_gas/.test(base)) return respirator(p,d);
  if(/goggles|ar_glasses/.test(base)){
    if(base.startsWith('ar_glasses')){
      for(const x of [-.192,.192]){
        cutShape(p,'transparent AR lens',oval(x,-.143,.158,.117,10),.028,glass,.027,[],translucent);
        cutShape(p,'thin AR frame',oval(x,-.146,.175,.131,12),.042,neoprene,.019,[oval(x,-.143,.153,.108,12)]);
        patch(p,'temple display module',x*1.77,.044,-.075,.059,.12,metal);
        path(p,'foldable temple arm',[[x*1.77,.036,-.07],[x*1.97,.031,.158],[x*1.65,.029,.303]],.016,dark);
      }
      path(p,'bridge across the nose',[[-.05,.041,-.137],[0,.061,-.142],[.05,.041,-.137]],.018,dark);
      if(state) top(p,'cyan AR overlay and link state',[.088,-.203,.255,-.09],.057,label(0x427b77,'LINK',key),{glow:true});
      return;
    }
    marketWear.face(p,{...d,id:base==='goggles_nv'?'goggles_nv':'goggles_ir',shape:'goggles'});
    if(state) for(const x of [-.163,.163]) cyl(p,'active low-light indicator','y',[x,.224,-.036],.021,.015,9,plasticP(base==='goggles_ir'?0xe18a75:0x93c887),{glow:true});
    return;
  }
  if(base==='helmet_skull'){
    const skull=[[-.214,-.218],[-.097,-.398],[.093,-.398],[.216,-.214],[.294,.005],[.26,.221],[.159,.34],[-.181,.34],[-.28,.221],[-.292,.006]];
    const sockets=[oval(-.141,-.102,.064,.093,10),oval(.137,-.102,.064,.093,10),oval(0,-.326,.052,.04,9)];
    cutShape(p,'carved upper wolf skull and hollow sockets',skull,.108,bone,0,sockets);
    blob(p,'convex cranium',[.197,.085,.191],[0,.1,.132],bone,{},4,11);
    for(const side of [-1,1]){
      const x=.139*side;
      path(p,'leather head strap',[[x,.05,.29],[x*2,.031,.408],[x*.24,.022,.439]],.024,leather);
      path(p,'incised labyrinth',[[x,.111,-.24],[x*.46,.11,-.219],[x*.41,.111,-.127],[x*.83,.112,-.088],[x*.81,.114,.035]],.007,steelP(0x827354));
    }
    return;
  }
  if(/phase_immersion_helmet|helmet_nomad|helmet_scavenger/.test(base)){
    const phase=base.includes('phase'), lifted=base.endsWith('raised'), powered=base.includes('scba');
    const shell=phase?metal:base.includes('scavenger')?clothP(0x737458):denimP(0x5a748a);
    const r=phase?.342:.282;
    profile(p,'deep headgear shell',[[r*.61,.019],[r*.89,.025],[r,.125],[r*.99,.319],[r*.8,.462],[r*.5,.524],[0,.547]],shell,{scale:[1,.92],sides:14});
    ring(p,'recessed collar ring',0,0,.012,r*.91,r*.81,phase?metal:dark,{h:.07,wall:.18});
    const lensY=lifted?.438:.247;
    blob(p,lifted?'raised visor':'clear curved face shield',[r*.84,lifted?.101:.152,.065],[0,lensY,-r*.88],glass,translucent,5,12);
    path(p,'visor gasket and front mount',[[ -r*.85,lensY-.061,-r*.86],[-r*.45,lensY-.135,-r],[r*.48,lensY-.135,-r],[r*.87,lensY-.061,-r*.86]],.019,dark);
    if(!phase) cutShape(p,'rounded stitched sun brim',[[-.304,-.096],[-.253,-.226],[-.186,-.336],[-.067,-.369],[.106,-.364],[.224,-.297],[.283,-.172],[.306,-.093]],.036,base.includes('scavenger')?clothP(0x6c7158):denimP(0x526a80),.391);
    if(!phase||powered) cyl(p,'filter attachment at mouth','z',[.122,.127,-r*.89],.063,.091,12,metal);
    if(powered||base.includes('papr')) path(p,'respirator intake hose',[[.157,.117,-r],[.315,.087,-.226],[.399,.059,.044],[.284,.063,.217]],.039,dark);
    return;
  }
  if(/welding_mask/.test(base)){
    const raised=base.endsWith('raised'), crude=base.includes('crude');
    const stage=p.group('hinged welding shield',{at:[0,.14,-.04],rotX:raised?.86:.15});
    const shape=[[-.296,-.26],[-.122,-.374],[.144,-.365],[.31,-.218],[.261,.285],[.104,.365],[-.135,.351],[-.257,.263]];
    cutShape(p,'full welding visor plate',shape,.069,crude?metal:dark,0,[],{parent:stage});
    bevel(p,'dark rectangular viewport',[-.175,.068,-.189,.177,.113,.012],.021,plasticP(crude?0x61574e:0x414c50),{parent:stage});
    for (const x of [-.243,.243]) cyl(p,'shield swivel fastener','y',[x,.072,-.13],.026,.025,9,metal,{parent:stage});
    ring(p,'head strap',0,0,.081,.321,.309,neoprene,{h:.052});
    return;
  }
  if(base.includes('blindfold')||base==='face_veil'||base==='niqab'||base==='mask_rioter'){
    const lifted=base.endsWith('_up'), binder=base.includes('blindfold'), silk=base==='niqab', rioter=base==='mask_rioter';
    const h=binder?(lifted?.088:.137):silk?.314:.262;
    const cloth=base.includes('duct')?plasticP(0x858d8c):base.includes('makeshift')?textile(base,0xa2935b,'straw'):clothP(silk?0x353338:rioter?0x7e6359:d.color);
    const shape=[[-.339,-h],[-.121,-h-.029],[.132,-h-.023],[.339,-h],[.294,h],[.092,h+.021],[-.196,h-.01],[-.292,h*.74]];
    cutShape(p,'cloth face covering with stitched edges',shape,lifted?.069:.048,cloth,0,silk?[oval(0,-.197,.178,.04,10)]:[]);
    for(const x of [-.265,.265]) path(p,rioter?'knotted sleeve':'ear or head tie',[[x,.025,-.104],[x*1.49,.021,.081],[x*1.37,.019,.273],[x*.94,.02,.286]],rioter?.044:.022,cloth);
    if(lifted) stitch(p,'rolled up fabric fold',[[-.276,.071,.035],[.019,.08,.066],[.283,.075,.047]],cloth,.026);
    return;
  }
  if(base==='foodperson_mask'){
    supplyWear.mask(p,{...d,id:'foodperson_mask'});
    cyl(p,'powered mascot status diode','y',[.161,.09,-.296],.025,.012,9,amber,{glow:true});
    return;
  }
  if(base==='mask_ski_loose'){
    const wool=knitP(0x58575b);
    ring(p,'rolled wool balaclava collar',0,.009,0,.386,.284,wool,{h:.086,wall:.35});
    for(const [x,z] of oval(0,0,.317,.225,16)) path(p,'small knit fold',[[x*.82,.091,z*.81],[x,.115,z],[x*1.11,.094,z*1.137]],.012,wool);
    return;
  }
  if(base==='highland_funeral_mask'||base==='pumpkin_mask'||base.includes('bondage_mask')){
    const funeral=base.includes('funeral'), pumpkin=base.includes('pumpkin');
    const zipped=base.endsWith('zipped');
    const paint=funeral?bone:pumpkin?plasticP(0xbd6f42):dark;
    const shape=oval(0,0,pumpkin?.386:.31,pumpkin?.32:.386,14);
    const holes=zipped?[]:[...[-.121,.121].map(x=>oval(x,-.125,.067,.047,pumpkin?3:10)),oval(0,.141,.13,pumpkin?.061:.037,pumpkin?6:12)];
    cutShape(p,'face shell and facial apertures',shape,.084,paint,0,holes);
    blob(p,'raised nose ridge',[.057,.057,.099],[0,.102,-.004],paint,{},4,9);
    if(base.includes('bondage_mask')) for(const [x,z] of [[-.12,-.13],[.12,-.13],[0,.14]]) path(p,zipped?'closed zipper line':'parted zipper edging',[[x-.061,.089,z],[x+.06,.089,z]],.01,metal);
    if(funeral) for(const r of [.162,.217,.269]) ring(p,'concentric bronze groove inside mask',0,-.006,0,r,r*1.24,gold,{h:.014,wall:.047});
    if(pumpkin){
      bevel(p,'short green pumpkin stalk',[-.044,.029,-.401,.044,.134,-.283],.018,clothP(0x727547));
      for(const x of [-.241,.235]) path(p,'molded orange pumpkin lobe',[[x,.07,-.172],[x*1.15,.091,.012],[x,.074,.197]],.019,plasticP(0xa35939));
    }
    return;
  }
  if(base==='hat_noise_cancelling'){
    path(p,'padded headset band',[[-.32,.115,.138],[-.299,.181,-.067],[-.14,.234,-.244],[.154,.233,-.227],[.299,.179,-.067],[.32,.112,.141]],.032,neoprene);
    for(const x of [-.31,.31]) blob(p,'soft ear pad',[.1,.105,.161],[x,.108,.11],clothP(0x68727a),{},4,10);
    return;
  }
  if(/hood|biocoif|thermal_mask/.test(base)){
    const bee=base==='beekeeping_hood', thick=base.includes('thick'), lattice=base.includes('biocoif'), gut=base.includes('gut');
    const paint=bee?white:gut?clothP(0xc7ad85):lattice?white:base.includes('wetsuit')?neoprene:clothP(0x4b4651);
    const shape=[[-.221,-.329],[.187,-.347],[.268,-.184],[.233,.142],[.329,.341],[.116,.418],[-.278,.356],[-.239,.144],[-.271,-.183]];
    const open=oval(0,-.096,bee?.211:.158,bee?.21:lattice?.084:.155,14);
    cutShape(p,'hood with actual open face',shape,thick?.083:.049,paint,0,[open]);
    const seamY=thick?.079:.043;
    const outer=oval(0,-.111,bee?.253:.198,bee?.233:.179,14);
    cutShape(p,'shaped raised hood panel',outer,.039,paint,seamY,[open]);
    cutShape(p,'sewn opening edge',oval(0,-.096,bee?.235:.184,bee?.23:.175,14),.015,lattice?gold:paint,seamY+.037,[open]);
    if(bee) top(p,'bee netting',[-.174,-.265,.174,.069],.091,(ctx,x,y,w,h)=>{
      for(let i=0;i<w;i+=5) fill(ctx,x+i,y,1,h,0x626965);
      for(let j=0;j<h;j+=5) fill(ctx,x,y+j,w,1,0x626965);
    },{cutout:true});
    if(lattice) for(const x of [-.224,-.172,.173,.227]) path(p,'fine gold lattice thread',[[x,.068,-.215],[x*.92,.071,-.057],[x*1.02,.067,.231]],.006,gold);
    if(thermal(base)) patch(p,'heater battery pocket',.218,.07,.219,.092,.08,amber);
    return;
  }
  return hat(p,d);
}
