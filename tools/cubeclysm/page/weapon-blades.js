import { blob, cyl, flat, shade, steelP } from './item-kit.js';
import { grain, gripFinish, metalFinish } from './weapon-finishes.js';
import { bladeStrip, box, brass, chain, dark, finish, iron, label, leather, metal, plate, rail, rivets } from './weapon-kit.js';

// Blade length share, outline, guard and grip. Curves are deliberately faceted at the studio scale.
const profiles = {
  arisaka_bayonet:[.77,'bayonet','quillon','wood'], arming_sword:[.79,'medieval','cross','leather'],
  art_sword:[.77,'great','ornate','leather'], bokken:[.72,'japanese','none','solid'],
  broadsword:[.77,'broad','basket','wire'], bronze_brush_handaxe:[.65,'bill','none','wood'],
  bronze_knife:[.56,'drop','none','cord'], brush_handaxe:[.65,'bill','none','wood'],
  butterfly_swords:[.71,'butterfly','knuckle','wood'], cavalry_sabre:[.79,'saber','knuckle','wire'],
  cutlass:[.74,'cutlass','cup','wood'], dao:[.75,'dao','cup','cord'],
  diveknife:[.52,'blunt','none','cork'], enfield_bayonet:[.70,'spike','socket','steel'],
  estoc:[.83,'estoc','cross','leather'], falx:[.72,'falx','none','wood'],
  fencing_foil:[.85,'foil','cup','fencing'], fencing_foil_sharpened:[.85,'spike','cup','fencing'],
  iron_khopesh:[.72,'khopesh','none','wood'], jade_nagamaki:[.59,'japanese','tsuba','jade'],
  jian:[.78,'jian','ornate','cord'], katana:[.73,'japanese','tsuba','diamond'],
  khopesh:[.72,'khopesh','none','wood'], kilij:[.79,'kilij','cross','horn'],
  knife_baselard:[.64,'dagger','baselard','wood'], knife_cleaver:[.64,'cleaver','none','wood'],
  knife_combat:[.60,'dagger','cross','rubber'], knife_combat_army:[.62,'army','cross','rubber'],
  knife_combat_marine:[.65,'drop','marine','rubber'], knife_huge:[.69,'kitchen','none','wood'],
  knife_hunting:[.58,'drop','none','wood'], knife_KABAR:[.62,'clip','cross','washers'],
  knife_rambo:[.62,'survival','cross','rubber'], knife_rm42:[.64,'slimdagger','cross','brass'],
  knife_trench:[.60,'dagger','knuckle','wood'], kriegsmesser:[.68,'messer','messer','wood'],
  kris:[.74,'wave','kris','wood'], kukri:[.72,'kukri','none','wood'],
  longsword:[.72,'long','cross','leather'], machete:[.75,'machete','none','plastic'],
  makeshift_machete:[.74,'machete','none','tape'], nodachi:[.76,'nodachi','tsuba','diamond'],
  office_letter_opener:[.68,'slimdagger','ornate','silver'], rapier:[.82,'rapier','basket','wire'],
  scimitar:[.78,'shamshir','cross','horn'], shock_epee:[.83,'estoc','cup','fencing'],
  shock_foil:[.83,'spike','cup','fencing'], shock_sabre:[.81,'saber','knuckle','fencing'],
  survivor_machete_qt:[.75,'machete','none','plastic'], switchblade:[.54,'stiletto','none','plastic'],
  sword_bayonet:[.76,'bayonet','marine','wood'], sword_bronze:[.77,'leaf','cross','wood'],
  sword_metal_fencing:[.83,'spike','rough','tape'], sword_metal_large:[.77,'slab','rough','tape'],
  sword_xiphos:[.73,'leaf','xiphos','wood'], talwar:[.76,'talwar','talwar','steel'],
  tanto:[.58,'tanto','tsuba','diamond'], throwing_knife:[.64,'throw','none','steel'],
  wakizashi:[.72,'wakizashi','tsuba','diamond'], zweihander:[.73,'great','great','leather'],
};

// Normalised [position, lower edge, upper edge]; width can change independently of curvature.
const edges = {
  medieval:[[0,-.043,.043],[.7,-.036,.036],[.94,-.020,.020],[1,-.001,.001]],
  long:[[0,-.038,.038],[.21,-.042,.042],[.67,-.031,.031],[.86,-.021,.021],[1,-.001,.001]],
  nodachi:[[0,-.038,.028],[.30,-.045,.026],[.65,-.036,.033],[.86,-.009,.054],[.95,.023,.071],[1,.066,.069]],
  wakizashi:[[0,-.055,.035],[.55,-.050,.033],[.84,-.039,.037],[.94,-.013,.039],[1,.032,.035]],
  messer:[[0,-.062,.041],[.20,-.066,.040],[.59,-.060,.048],[.82,-.043,.066],[.95,.019,.086],[1,.071,.074]],
  talwar:[[0,-.043,.030],[.32,-.050,.031],[.58,-.047,.048],[.83,-.017,.078],[1,.105,.107]],
  broad:[[0,-.054,.054],[.75,-.050,.050],[.94,-.029,.029],[1,-.001,.001]],
  bayonet:[[0,-.046,.040],[.79,-.045,.040],[.91,-.033,.030],[1,.006,.008]],
  japanese:[[0,-.041,.035],[.38,-.041,.031],[.75,-.034,.028],[.92,-.012,.040],[1,.045,.047]],
  saber:[[0,-.037,.034],[.38,-.040,.026],[.73,-.025,.041],[.90,.000,.066],[1,.083,.085]],
  cutlass:[[0,-.067,.042],[.44,-.068,.046],[.80,-.050,.059],[.94,-.019,.073],[1,.068,.070]],
  dao:[[0,-.042,.030],[.47,-.056,.043],[.76,-.057,.066],[.94,-.036,.100],[1,.093,.095]],
  bill:[[0,-.060,.047],[.60,-.079,.043],[.82,-.087,.026],[.94,-.078,-.004],[1,-.053,-.051]],
  butterfly:[[0,-.078,.044],[.67,-.079,.044],[.92,-.057,.043],[1,.019,.021]],
  blunt:[[0,-.067,.059],[.90,-.061,.061],[1,-.050,.057]],
  drop:[[0,-.064,.051],[.56,-.066,.051],[.81,-.058,.035],[1,.004,.006]],
  estoc:[[0,-.025,.025],[.78,-.014,.014],[1,-.001,.001]],
  falx:[[0,-.044,.035],[.50,-.053,.030],[.76,-.076,.005],[.92,-.116,-.050],[1,-.127,-.125]],
  foil:[[0,-.016,.016],[.96,-.009,.009],[1,-.007,.007]],
  khopesh:[[0,-.027,.027],[.37,-.028,.029],[.54,-.019,.076],[.66,.016,.129],[.81,.055,.151],[.93,.089,.138],[1,.103,.105]],
  jian:[[0,-.040,.040],[.16,-.034,.034],[.73,-.031,.031],[.91,-.021,.021],[1,-.001,.001]],
  kilij:[[0,-.041,.032],[.48,-.043,.031],[.72,-.020,.058],[.78,-.042,.073],[.93,-.018,.121],[1,.117,.119]],
  dagger:[[0,-.065,.065],[.55,-.058,.058],[.86,-.028,.028],[1,-.001,.001]],
  slimdagger:[[0,-.037,.037],[.45,-.033,.033],[.86,-.018,.018],[1,-.001,.001]],
  cleaver:[[0,-.120,.062],[.13,-.178,.081],[.94,-.165,.081],[1,-.120,.071]],
  kitchen:[[0,-.109,.060],[.27,-.099,.059],[.66,-.071,.049],[.88,-.029,.031],[1,.013,.015]],
  army:[[0,-.072,.056],[.61,-.073,.055],[.77,-.067,.010],[1,-.026,-.024]],
  clip:[[0,-.058,.045],[.63,-.064,.045],[.83,-.057,.001],[1,-.020,-.018]],
  survival:[[0,-.076,.075],[.65,-.077,.075],[.87,-.074,.028],[1,-.027,-.025]],
  wave:[[0,-.046,.046],[.13,-.032,.043],[.27,-.062,.004],[.43,-.020,.040],[.59,-.053,.006],[.75,-.011,.037],[.89,-.031,.006],[1,-.009,-.007]],
  kukri:[[0,-.041,.043],[.31,-.069,.028],[.61,-.137,.019],[.81,-.151,-.021],[1,-.079,-.077]],
  machete:[[0,-.053,.044],[.52,-.072,.052],[.83,-.098,.069],[.97,-.063,.059],[1,.027,.029]],
  rapier:[[0,-.019,.019],[.78,-.013,.013],[1,-.001,.001]],
  shamshir:[[0,-.037,.032],[.40,-.031,.031],[.67,-.009,.043],[.87,.035,.079],[1,.115,.117]],
  stiletto:[[0,-.026,.026],[.75,-.020,.020],[1,-.001,.001]],
  spike:[[0,-.023,.023],[.87,-.013,.013],[1,-.001,.001]],
  leaf:[[0,-.041,.041],[.32,-.063,.063],[.64,-.069,.069],[.85,-.048,.048],[1,-.001,.001]],
  slab:[[0,-.137,.083],[.12,-.156,.109],[.51,-.144,.123],[.83,-.153,.102],[1,-.086,-.084]],
  tanto:[[0,-.054,.056],[.79,-.060,.056],[1,.045,.047]],
  throw:[[0,-.036,.036],[.32,-.063,.060],[.71,-.050,.046],[1,-.001,.001]],
  great:[[0,-.060,.060],[.24,-.057,.057],[.83,-.050,.050],[1,-.001,.001]],
};
const double = new Set(['medieval','long','broad','estoc','jian','dagger','slimdagger','wave','rapier','stiletto','leaf','great','throw']);

function guard(p, style, x, f, spec) {
  const y=.048;
  if (style === 'none' || style === 'socket') return;
  if (style==='tsuba') {
    const ring=spec.base==='tanto'?.052:spec.base==='nodachi'?.081:.069;
    const sides=spec.base==='wakizashi'?5:spec.base==='jade_nagamaki'?7:8;
    cyl(p,'tsuba-rim','x',[x,y,0],ring,.018,sides,spec.grade==='qt'||spec.base==='jade_nagamaki'?brass:iron,metal);
    cyl(p,'tsuba-face','x',[x+.012,y,0],ring*.81,.010,sides,iron,metal);
    for(const z of [-1,1]) cyl(p,`tsuba-collar-${z}`,'x',[x+z*.018,y,0],ring*.51,.018,sides,brass,metal);
    return;
  }
  if (style==='cup') {
    const fencing=spec.base.includes('foil')||spec.base==='shock_epee';
    const r=fencing?.105:spec.base==='cutlass'?.112:.083;
    const lip=spec.base==='dao'?brass:spec.base==='cutlass'?iron:f.edge;
    cyl(p,'curved-cup-guard','x',[x-.017,y,0],r,.057,9,f.blade,{...metal,open:true},r*.39);
    cyl(p,'cup-guard-lip','x',[x-.047,y,0],r*1.02,.012,9,lip,{...metal,open:true});
    cyl(p,'cup-seat','x',[x+.016,y,0],r*.45,.016,8,lip,metal);
    if(spec.base==='cutlass') chain(p,'cutlass-hand-bow',[[x-.03,y,-r],[-.35,y-.017,-.120],[-.43,y-.032,-.083],[-.47,y,0]],.014,iron,metal);
    return;
  }
  if (style==='basket') {
    const rapier=spec.base==='rapier';
    const cage=spec.grade==='fake'?f.blade:rapier?f.edge:brass;
    const rim=rapier?.089:.118;
    cyl(p,'slim-basket-base','x',[x,y,0],rim*.65,.020,8,iron,metal);
    for(const [i,angle] of [0,1.17,2.33,3.51,4.67,5.84].entries()) {
      const dy=Math.sin(angle), z=Math.cos(angle);
      chain(p,`basket-bar-${i}`,[[x,y+rim*.52*dy,rim*.54*z],[x-.046,y+rim*.96*dy,rim*z],[-.40,y+rim*.82*dy,rim*.87*z],[-.476,y+rim*.23*dy,rim*.25*z]],rapier?.007:.010,cage,metal);
    }
    if(rapier) for(const sign of [-1,1]) {
      chain(p,`swept-quillon-${sign}`,[[x,y,0],[x+.012,y,sign*.060],[x+.046,y,sign*.105],[x+.077,y,sign*.102]],.009,cage,metal);
    }
    return;
  }
  const half = { knuckle:.088,quillon:.081,marine:.064,baselard:.056,kris:.061,messer:.088,rough:.073,great:.122,talwar:.083,xiphos:.065,ornate:.081,cross:.076 }[style];
  const cap=style==='ornate'||style==='talwar'||spec.base==='arming_sword'?brass:f.blade;
  if(['longsword','zweihander','kilij','scimitar','talwar','jian'].includes(spec.base)) {
    for(const sign of [-1,1]) {
      const sweep=spec.base==='jian'?.028:spec.base==='longsword'?.037:spec.base==='zweihander'?-.035:.016;
      chain(p,`swept-crossguard-${sign}`,[[x,y,0],[x+sweep*.35,y,sign*half*.62],[x+sweep,y,sign*half]],.015,cap,metal);
    }
  } else rail(p,'crossguard',[x,y,-half],[x,y,half],.016,.016,cap,metal,6);
  if (style==='quillon') chain(p,'J-quillon',[[x,y,-half],[x+.027,y,-half-.015],[x+.057,y,-half],[x+.064,y,-half+.026]],.012,f.blade,metal);
  if (style==='knuckle') chain(p,'knuckle-guard',[[x,y,-half],[x-.052,y,-half-.022],[x-.132,y,-half-.020],[-.488,y,-.011]],.013,f.blade,metal);
  if (style==='marine') cyl(p,'mount-ring','x',[x,y,.067],.032,.013,8,iron,{...metal,open:true},.032);
  if (style==='messer') rail(p,'side-nagel',[x,y+.016,-.015],[x,y+.074,-.043],.014,.010,iron,metal);
  if (style==='great') for (const z of [-1,1]) rail(p,`parrying-hook-${z}`,[x+.15,y,z*.039],[x+.124,y,z*.102],.011,.003,f.blade,metal);
  if (style==='ornate') for (const z of [-half,half]) blob(p,`guard-finial-${z}`,[.018,.023,.021],[x,y,z],brass,metal,2,6);
}

function grip(p,spec,style,x,f) {
  const a=-.488,b=x+.028;
  const colored = { cork:0xb99059, tape:0x737982, plastic:0x333936,rubber:0x282c30,fencing:0x3d4960, jade:0x37514a, washers:0x6a4636, cord:0x6d4933, diamond:0x504039, brass:0xb58e48,wire:0x534139 };
  const modelColors={knife_cleaver:0x513329,knife_huge:0x7e4535,machete:0x293c33,survivor_machete_qt:0x45584a,knife_hunting:0x8a5e37,knife_combat_marine:0x46503c,kukri:0x6c3931,cutlass:0x5e392b,dao:0x784925,jian:0x663137,katana:0x52484b,nodachi:0x48425e,wakizashi:0x62403c,tanto:0x35464c,kilij:0x37312f,scimitar:0x55442d};
  const molded=spec.grade==='ch' && !['solid','jade','cork','steel'].includes(style);
  const wrapped = !molded && ['wire','cord','diamond','jade','washers','tape','rubber','brass'].includes(style);
  const baseColor=modelColors[spec.base]??colored[style]??f.gripColor;
  const color=shade(baseColor,spec.grade==='qt'?.8:spec.grade==='fake'?1.18:spec.grade==='lc'?1.18:1);
  const material=style==='steel'||style==='solid'?f.blade:style==='silver'?steelP(0xc2c5c9):
    ['wood','cork','horn'].includes(style)?grain(spec.id,color,true):gripFinish(spec.id,color,molded?'leather':style);
  const radius=spec.grade==='lc'?.024:style==='cork'?.064:style==='fencing'?.032:spec.grade==='ch'?.039:.036;
  const fastener=['wood','plastic'].includes(style);
  const shortTool=['knife_cleaver','knife_huge','machete','survivor_machete_qt','knife_hunting'].includes(spec.base);
  if(molded) {
    rail(p,'molded-grip-heel',[a,.048,0],[a+(b-a)*.31,.048,0],radius*.83,radius*1.11,material);
    rail(p,'molded-grip-waist',[a+(b-a)*.31,.048,0],[a+(b-a)*.73,.048,0],radius*1.11,radius*.79,material);
    rail(p,'molded-grip-flare',[a+(b-a)*.73,.048,0],[b,.048,0],radius*.79,radius*.97,material);
  } else if(shortTool) {
    const waist=a+(b-a)*.52;
    const depth=spec.base==='knife_cleaver'?.097:.069;
    box(p,'handle-scales-heel',(a+waist)/2,.048,0,waist-a+.011,radius*1.58,depth,material);
    box(p,'handle-scales-front',(waist+b)/2,.044,0,b-waist+.009,radius*1.37,depth*.87,material);
    if(spec.base==='knife_cleaver'||spec.base==='knife_huge') box(p,'handle-visible-tang',(a+b)/2,.045,0,b-a,.012,depth*1.05,f.blade,metal);
  } else {
    rail(p,style==='cork'?'cork-float-grip':'grip',[a,.048,0],[b,.048,0],radius*.87,radius,material,style==='steel'||style==='brass'||style==='silver'?metal:{},8);
  }
  if (wrapped && spec.grade!=='lc') {
    const count=style==='washers'?13:style==='wire'||style==='brass'?9:style==='diamond'?2:6;
    const band=style==='wire'?steelP(0xb1aeb0):style==='diamond'?iron:style==='jade'?brass:flat(shade(color,.76));
    for(let i=0;i<count;i++) cyl(p,`${style}-grip-band-${i}`,'x',[a+(b-a)*(i+1)/(count+1),.048,0],radius*(.93+.09*i/count),style==='tape'?.014:.005,8,band);
  }
  if (fastener) rivets(p,'grip-pin',[a+(b-a)*.20,a+(b-a)*.69],.077,0,shortTool?.012:.009,spec.base==='knife_cleaver'?f.edge:brass);
  if (!shortTool&&!['solid','tape','cork'].includes(style)) {
    const offset=spec.base==='longsword'&&spec.grade==='inferior'?-.014:0;
    const cap=spec.base==='knife_rm42'?brass:style==='diamond'?iron:f.blade;
    if(spec.base==='arming_sword'||spec.base==='talwar') cyl(p,'wheel-pommel','y',[a+.017,.048,offset],.048,.035,9,brass,metal);
    else if(spec.base==='longsword'||spec.base==='jian') blob(p,'faceted-pommel',[.035,.031,.047],[a+.015,.048,offset],spec.base==='jian'?brass:cap,metal,3,6);
    else cyl(p,'pommel','x',[a+.008,.048,offset],spec.base==='knife_trench'?.044:style==='steel'?.025:.038,.035,7,cap,metal);
  }
}

export function makeBlade(p,spec) {
  const [part,outline,guardStyle,gripStyle]=profiles[spec.base];
  const f=finish(spec);
  const y=.048, x=.485-part;
  const thickness = outline==='slab'?.045:spec.base==='bokken'?.050:outline==='spike'?.028:spec.grade==='fake'?.015:.022;
  if (spec.base==='switchblade') {
    grip(p,spec,'plastic',.445,f);
    box(p,'folded-blade-spine',.09,y+.015,-.026,.62,.015,.018,f.blade,metal);
    rivets(p,'blade-pivot',[.38],y+.038,0,.027);
    rivets(p,'release-button',[-.20],y+.041,0,.025,iron);
    return;
  }
  const fuller=['medieval','long','broad','great','bayonet'].includes(outline)&&spec.grade!=='fake';
  const single=['japanese','wakizashi','nodachi','messer','saber','talwar','tanto','clip','kitchen','cleaver','machete','survival','kukri','falx','khopesh','shamshir'].includes(outline);
  const profile=edges[outline].flatMap((point,i,list)=>{
    if(!fuller||i===list.length-1) return [point];
    const next=list[i+1];
    const inside=[.13,.76].filter(t=>point[0]<t&&t<next[0]);
    return [point,...inside.map(t=>[t,...[1,2].map(k=>point[k]+(next[k]-point[k])*(t-point[0])/(next[0]-point[0]))])];
  });
  const stations=profile.map(([t,lo,hi],i)=>{
    const warp=spec.grade==='inferior' && i>0 ? (f.random()-.44)*.023 : 0;
    const breadth=spec.grade==='fake'?1.08:1;
    return [x+t*part,lo*breadth+warp,hi*breadth+warp];
  });
  const cutting=spec.grade==='fake'||['bokken','office_letter_opener','fencing_foil','fencing_foil_sharpened'].includes(spec.base)?'none':double.has(outline)?'both':outline==='khopesh'?'upper':'lower';
  bladeStrip(p,'blade',stations,thickness,y,f,cutting,fuller?'fuller':single?'single':'ridge');
  guard(p,guardStyle,x,f,spec);
  if(spec.base!=='enfield_bayonet') grip(p,spec,gripStyle,x,f);
  if (spec.base==='jian') {
    chain(p,'red-tassel-cord',[[-.49,y,0],[-.53,y,.039],[-.53,y,.086]],.009,flat(0x8d292d));
    for (let k=0;k<5;k++) rail(p,`red-tassel-${k}`,[-.53,y,.078],[-.59+k*.019,y-.018,.143+k*.003],.005,.003,flat(0xa33a38));
  }
  if (spec.base==='enfield_bayonet') {
    cyl(p,'mount-socket','x',[-.401,y,0],.060,.16,8,iron,{...metal,open:true});
    cyl(p,'socket-rear-rim','x',[-.48,y,0],.063,.018,8,f.blade,{...metal,open:true});
    cyl(p,'socket-shank','x',[-.297,y,0],.045,.177,8,iron,metal,.026);
    plate(p,'cruciform-blade-rib',[[x,-.006],[.43,-.005],[.475,.003],[x,.007]],y+.014,.035,f.blade,metal);
  }
  if (['knife_combat_army','knife_combat_marine','knife_rambo','diveknife'].includes(spec.base)) {
    const count=spec.base==='knife_combat_marine'?4:spec.base==='knife_rambo'?10:7;
    for(let k=0;k<count;k++) {
      const t=x+.045+k*.027;
      const z=spec.base==='diveknife'?-.059:spec.base==='knife_combat_army'?.052:spec.base==='knife_rambo'?.070:.044;
      plate(p,`serration-${k}`,[[t,z],[t+.021,z],[t+.012,z+Math.sign(z)*.019]],y,.012,f.edge,metal);
    }
  }
  if (spec.base==='knife_rambo') {
    cyl(p,'compass','y',[-.465,y+.028,0],.032,.009,9,dark);
    plate(p,'compass-needle',[[-.489,0],[-.452,-.007],[-.457,.011]],y+.036,.002,flat(0xd45c55));
  }
  if (spec.base==='knife_cleaver') {
    cyl(p,'hanging-eye-rim','y',[.420,y+.014,.044],.023,.004,10,f.edge,metal);
    cyl(p,'hanging-eye','y',[.420,y+.017,.044],.017,.005,10,dark);
  }
  if(spec.base==='art_sword') {
    const mark=metalFinish('black-ornament',0x39556d,'polished');
    for(const t of [.08,.19,.30]) plate(p,`etched-lozenge-${t}`,[[x+t-.019,0],[x+t,.011],[x+t+.019,0],[x+t,-.011]],y+.012,.002,mark);
  }
  if (spec.base==='bronze_knife') rail(p,'full-tang-bronze-edge',[-.476,y,-.034],[x+.006,y,-.038],.008,.008,f.blade,metal);
  if (spec.base==='knife_KABAR'||spec.base==='knife_rm42') {
    const rm42=spec.base==='knife_rm42';
    p.box(rm42?'FS-ricasso-stamp':'USMC-ricasso-stamp',
      [x+.023,y+.011,-.016,x+.135,y+.015,.018],
      label(rm42?flat(0x353638):flat(0x9ca0a1),rm42?['F-S','1095-99-963-2037']:'USMC',rm42?0xaea89d:0x414448),{ppm:235});
  }
  if (spec.base==='jade_nagamaki') {
    chain(p,'snake-tsuba',[[x-.012,y+.066,-.040],[x+.030,y+.059,-.028],[x+.027,y+.058,.025],[x+.005,y+.065,.044],[x-.011,y+.066,.018]],.008,brass,metal);
  }
  if (spec.base.startsWith('shock_')) {
    box(p,'stun-module',x-.048,y+.071,.037,.113,.062,.073,dark);
    rivets(p,'amber-module-light',[x-.025],y+.107,.037,.013,flat(0xe19c47));
    chain(p,'insulated-wire',[[x-.051,y+.105,.052],[x+.011,y+.084,.057],[x+.05,y+.068,.012],[.453,y+.061,.002]],.0045,leather);
  }
}
