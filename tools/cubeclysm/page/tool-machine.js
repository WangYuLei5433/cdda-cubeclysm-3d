import { woodP } from './item-kit.js';
import { V, bevel, clothP, cyl, flat, front, label, outline, path, plasticP, ring, rubber, steelP, top, tube } from './common-loot-kit.js';
import { workshopTools } from './item-workshop-tools.js';

const iron = steelP(0x555b5f), steel = steelP(0xa5acad), dark = plasticP(0x363d40);
const wood = woodP(0x96714c);
const hot = flat(0xe08742);
const lens = flat(0x9cbfbd);
const casing = (d) => plasticP(d.color);

function legs(p, w, d, h, material = iron) {
  for(const x of [-w,w]) for(const z of [-d,d]) p.box('support leg',[x-.028,0,z-.028,x+.028,h,z+.028],material);
}

function dial(p, x, y, z, light = false) {
  cyl(p,'dial bezel','z',[x,y,z],.047,.036,10,iron);
  cyl(p,'dial face','z',[x,y,z-.021],.029,.012,8,light?hot:lens);
}

function saw(p,d) {
  const id=d.id;
  if (/bandsaw|tablesaw|mitresaw/.test(id)) {
    legs(p,.25,.20,.38);
    bevel(p,'worktable',[-.34,.35,-.27,.34,.42,.27],.028,iron);
    if (/bandsaw/.test(id)) {
      path(p,'band housing',[[-.28,.32,0],[-.28,.72,0],[-.18,.88,0],[.07,.88,0]],.084,casing(d));
      p.box('blade run',[.06,.38,-.012,.069,.81,.015],steel);
    } else {
      cyl(p,'blade','x',[.041,.43,0],.205,.028,20,steel);
      if (/mitre/.test(id)) path(p,'saw arm',[[.057,.43,.09],[.18,.63,.17],[.18,.67,-.043]],.048,casing(d));
      else p.box('fence',[.191,.413,-.271,.224,.505,.27],iron);
    }
    return;
  }
  if (/saw_bronze/.test(id)) {
    outline(p,'bronze saw plate',[[-.47,-.15],[.20,-.15],[.30,.13],[-.42,.08]],.035,steelP(d.color));
    for(let k=0;k<10;k++) outline(p,'tooth',[[-.42+k*.064,.075],[-.383+k*.064,.075],[-.416+k*.064,.128]],.032,steelP(d.color));
    path(p,'enclosed grip',[[.19,.07,-.13],[.424,.07,-.14],[.461,.068,.12],[.256,.065,.133],[.19,.07,-.13]],.044,wood);
    return;
  }
  if (/chainsaw|polesaw/.test(id)) {
    const pole=/polesaw/.test(id);
    bevel(p,'motor and cover',[-.22,0,-.22,.22,.206,.137],.061,casing(d));
    bevel(p,'guide bar',[-.09,.054,-.61,.09,.105,-.132],.022,steel);
    path(p,'chain edge',[[-.09,.084,-.17],[-.09,.084,-.574],[0,.084,-.627],[.09,.084,-.574],[.09,.084,-.17]],.021,iron);
    if(pole) tube(p,'pole extension',V(0,.076,.075),V(0,.072,.93),.038,.05,9,steel);
    else path(p,'carry handle',[[-.21,.131,.06],[-.21,.32,.04],[.16,.32,.04],[.20,.14,.06]],.036,rubber);
    if(/corded|cord/.test(id)) path(p,'power lead',[[0,.10,.12],[.11,.038,.26],[.27,.025,.25],[.31,.021,.13]],.017,rubber);
    if(d.active) p.box('status light',[-.05,.203,-.098,.021,.216,-.03],hot);
  } else {
    workshopTools.powerTool(p,{ id, shape:'saw', color:d.color, key:d.key });
    if (/masonry/.test(id)) path(p,'guard handle',[[-.19,.18,-.19],[-.19,.36,-.19],[.13,.39,-.16]],.04,rubber);
    if(d.active) p.box('status light',[-.11,.227,-.055,-.072,.24,-.01],hot);
  }
}

function stove(p,d) {
  const id=d.id, shell=casing(d);
  if (/firebarrel|brazier|kiln|boiler|forge|smoker/.test(id)) {
    const barrel=/barrel|kiln|boiler/.test(id);
    const height=barrel?.68:.36;
    const radius=/30gal/.test(id)?.26:.31;
    legs(p,.18,.18,.15);
    cyl(p,'fire chamber','y',[0,.12+height/2,0],radius,height,12,shell,{open:true},radius*.91);
    for(const y of [.17,.14+height]) ring(p,'rolled steel rim',radius*.79,radius*1.035,y,iron);
    if(/kiln|boiler|smoker/.test(id)) {
      cyl(p,'chamber lid','y',[0,height+.158,0],radius*.91,.053,12,iron);
      cyl(p,'exhaust stack','y',[.115,height+.237,.07],.069,.185,10,iron);
      bevel(p,'loading door',[-.15,.18,-radius-.012,.15,.42,-radius+.018],.025,iron);
      if (/boiler/.test(id)) for(const x of [-.1,0,.1]) dial(p,x,.51,-radius);
    } else for(let x=-.19;x<=.20;x+=.075) path(p,'hearth grate',[[x,.222,-.19],[x,.222,.19]],.013,iron);
    return;
  }
  if (/solar/.test(id)) {
    legs(p,.23,.18,.15);
    bevel(p,'insulated oven',[-.3,.13,-.25,.3,.31,.25],.04,wood);
    for(const s of [-1,1]) {
      const hinge=p.group('reflector hinge',{at:[s*.29,.29,0],rotZ:s*.55});
      p.box('aluminium reflector',[-.19,-.016,-.251,.20,.016,.251],steel,{ parent:hinge });
    }
    p.box('black pan',[-.18,.319,-.17,.18,.34,.17],dark);
    return;
  }
  if (/multi_cooker/.test(id)) {
    cyl(p,'cooker shell','y',[0,.22,0],.295,.43,12,shell,{},.255);
    cyl(p,'locking lid','y',[0,.449,0],.28,.06,12,iron);
    path(p,'lid handle',[[-.10,.462,0],[-.10,.54,0],[.10,.54,0],[.10,.462,0]],.03,rubber);
    front(p,'cooker panel',[-.116,.13,.116,.27],-.296,label(d.color,'COOK',d.key));
    return;
  }
  const tall=/oven|heater|fireplace|fryer|furnace/.test(id);
  const h=tall?.59:.21;
  legs(p,.24,.18,.08);
  bevel(p,'enamel casing',[-.31,.07,-.255,.31,h+.06,.255],.043,/brick|clay/.test(id)?wood:shell);
  if(tall) {
    bevel(p,'front door',[-.255,.13,-.285,.255,h-.012,-.244],.036,iron);
    for(let n=0;n<6;n++) p.box('vent',[n*.065-.18,.19,-.294,n*.065-.152,h-.054,-.282],d.active?hot:dark);
    path(p,'door handle',[[-.19,h-.038,-.28],[-.16,h-.038,-.33],[.16,h-.038,-.33],[.19,h-.038,-.28]],.021,steel);
  } else {
    for(const x of [-.159,.159]) {
      cyl(p,'burner','y',[x,.278,0],.117,.034,12,iron);
      ring(p,'burner rim',.041,.09,.301,steel,[x,0]);
    }
  }
  for(const x of [-.154,.154]) dial(p,x,h+.003,-.259,d.active);
}

function mill(p,d) {
  const id=d.id;
  if (id === 'boulder_anvil') {
    bevel(p,'rock with a flat working face',[-.35,0,-.30,.35,.38,.30],.13,steelP(0x79746d));
    return;
  }
  if (/beverly_shear/.test(id)) {
    bevel(p,'base',[-.33,0,-.212,.33,.085,.212],.027,iron);
    bevel(p,'fixed jaw',[-.252,.073,-.088,.25,.218,.126],.038,casing(d));
    path(p,'swinging lever',[[-.194,.174,-.051],[.11,.39,-.034],[.42,.51,-.031]],.038,iron);
    cyl(p,'pivot','z',[-.194,.173,-.096],.07,.059,10,steel);
    bevel(p,'shear edge',[-.135,.135,-.106,.128,.205,-.059],.012,steel);
    return;
  }
  if (/anvil|temper_block/.test(id)) {
    const finish = d.material?steelP(d.color):iron;
    const crude=/crude|stump|boulder/.test(id), base=crude?wood:finish;
    if (id === 'anvil_stump') {
      cyl(p,'log base','y',[0,.165,0],.276,.329,10,wood,{},.246);
      for (const z of [-.11,0,.11]) bevel(p,'bolted plate',[-.182,.316,z-.047,.183,.38,z+.047],.015,iron);
      return;
    }
    bevel(p,'base',[-.31,0,-.192,.31,.125,.192],.035,base);
    bevel(p,'waist',[-.205,.095,-.133,.198,.28,.133],.044,base);
    bevel(p,'working face',[-.31,.258,-.178,.27,.38,.178],.025,finish);
    if(!crude) tube(p,'forged horn',V(.23,.32,0),V(.51,.292,0),.132,.019,8,finish);
    return;
  }
  if (id === 'concrete_mix_tool') {
    legs(p,.208,.17,.228);
    const mixer=p.group('tilted mixer',{ at:[0,.242,0],rotX:.74 });
    cyl(p,'mixing drum','y',[0,.19,0],.228,.37,12,casing(d),{parent:mixer},.172);
    cyl(p,'drum mouth','y',[0,.377,0],.176,.036,12,iron,{open:true,parent:mixer});
    cyl(p,'tilt wheel','x',[.285,.253,0],.119,.057,12,steel,{open:true});
    return;
  }
  if (/quern|churn|mix/.test(id)) {
    const drum=/churn|mix/.test(id);
    cyl(p,'lower bowl','y',[0,.13,0],.30,.25,12,drum?wood:iron,{},.355);
    cyl(p,'rotating section','y',[0,drum?.37:.29,0],.274,drum?.32:.13,12,drum?wood:steel);
    path(p,'crank',[[0,.39,0],[.12,.49,0],[.30,.49,0],[.30,.56,0]],.029,iron);
    return;
  }
  if (/wind_mill|water_mill|spinwheel|grindstone/.test(id)) {
    const wind=id==='wind_mill';
    const radius=wind?.32:.26;
    legs(p,.14,.14,.49,wood);
    cyl(p,'wheel shaft','z',[0,.433,0],.056,.53,10,iron);
    if(!wind) cyl(p,'wheel rim','z',[0,.434,-.20],radius,.106,16,steel,{open:true});
    for(let n=0;n<(wind?4:8);n++) {
      const angle=n*Math.PI/(wind?2:4);
      const x=Math.sin(angle), y=Math.cos(angle);
      tube(p,'spoke',V(0,.434,-.245),V(x*radius,.434+y*radius,-.245),.023,.022,8,wood);
      if(wind) {
        const sail=p.group('sail',{at:[x*.17,.434+y*.17,-.245],rotZ:-angle});
        p.box('sail panel',[-.038,-.045,-.016,.124,.158,.015],clothP(0xd8c9a8),{parent:sail});
      }
    }
    return;
  }
  const lathe=/lathe|jointer|planer|wire_draw|tire_changer/.test(id);
  const vertical=/press|hammer|drill|router|mill_vertical|shear/.test(id);
  const shell=casing(d);
  bevel(p,'cast base',[-.36,0,-.242,.36,.097,.242],.029,iron);
  bevel(p,'work bed',[-.305,.083,-.22,.31,.183,.22],.024,steel);
  if (lathe) {
    for(const z of [-.15,.15]) p.box('bed rail',[-.31,.18,z-.022,.31,.218,z+.022],iron);
    bevel(p,'headstock',[-.31,.17,-.166,-.05,.45,.166],.037,shell);
    cyl(p,'chuck','x',[.041,.311,0],.11,.162,12,steel);
    tube(p,'tailstock spindle',V(.327,.31,0),V(.124,.31,0),.073,.025,9,iron);
  } else if(vertical) {
    for(const x of [-.253,.253]) bevel(p,'upright',[x-.049,.08,-.13,x+.049,.62,-.041],.018,shell);
    bevel(p,'drive crosshead',[-.31,.553,-.163,.31,.665,.08],.024,shell);
    cyl(p,'working column','y',[0,.37,-.039],.057,.385,9,steel);
    cyl(p,'rotating head','y',[0,.218,-.039],.103,.078,10,iron);
    path(p,'operating lever',[[.18,.50,-.039],[.36,.47,-.039],[.395,.29,-.039]],.03,iron);
  } else {
    bevel(p,'machine housing',[-.245,.18,-.184,.226,.52,.165],.059,shell);
    cyl(p,'drive wheel','x',[.257,.353,0],.14,.066,12,iron,{open:true});
    front(p,'plate',[-.12,.26,.14,.41],-.186,label(d.color,d.en,d.key));
  }
}

function lab(p,d) {
  const id=d.id, shell=casing(d);
  const compressor=/compressor|concentrator/.test(id);
  const tall=/nitrogen|reactor|extractor|digester/.test(id);
  const h=tall?.72:compressor?.41:.30;
  bevel(p,'equipment plinth',[-.34,0,-.26,.34,.071,.26],.026,iron);
  if(/centrifuge/.test(id)){
    cyl(p,'rotor bowl','y',[0,.19,0],.29,.26,14,shell);
    cyl(p,'rotor lid','y',[0,.337,0],.272,.065,14,steel);
    for(const a of [0,1.57,3.14,4.71]) cyl(p,'sample well','y',[Math.cos(a)*.17,.376,Math.sin(a)*.17],.031,.019,8,iron);
    return;
  }
  for (const x of [-.18,.18]) {
    cyl(p,'process vessel','y',[x,h*.5+.059,.009],.131,h,12,compressor?shell:steel,{},.118);
    cyl(p,'vessel neck','y',[x,h+.084,.009],.069,.073,10,iron);
    dial(p,x,h*.68,-.111);
  }
  path(p,'manifold',[[-.18,h+.104,.01],[-.18,h+.152,.01],[.18,h+.152,.01],[.18,h+.104,.01]],.033,steel);
  bevel(p,'control module',[-.095,.105,-.254,.144,.27,-.137],.022,shell);
  front(p,'instrument panel',[-.071,.137,.118,.245],-.256,label(d.color,d.en,d.key));
}

function power(p,d) {
  const id=d.id;
  if (/carver|hairtrimmer|trimmer|demolition_hammer|hand_drill/.test(id)) {
    const shape=/demolition/.test(id)?'hammer':/trimmer/.test(id)&&!/hair/.test(id)?'trimmer':'grooming';
    workshopTools.powerTool(p,{id:id==='makeshift_hand_drill'?'hand_drill':id,shape,color:d.color,key:d.key});
    if (/carver/.test(id)) {
      bevel(p,'carving blade',[.40,.052,-.04,.72,.089,.044],.014,steel);
      if (d.active) p.box('running indicator',[-.16,.108,-.017,-.135,.123,.013],hot);
    }
    return;
  }
  if (/torch|welder/.test(id)) {
    const handheld=/propane_torch/.test(id);
    if(handheld) {
      cyl(p,'bottle','y',[0,.218,0],.155,.418,12,casing(d));
      path(p,'bent nozzle',[[0,.413,0],[0,.53,0],[.13,.61,0],[.26,.61,0]],.039,iron);
      dial(p,-.07,.48,-.019);
    } else {
      bevel(p,'welder pack',[-.30,0,-.205,.30,.305,.205],.065,casing(d));
      path(p,'rubber lead',[[.20,.08,-.20],[.38,.044,-.27],[.424,.037,.12],[.31,.035,.277],[.12,.041,.36]],.025,rubber);
      path(p,'electrode grip',[[.12,.045,.36],[-.25,.052,.358]],.052,iron);
      dial(p,-.135,.189,-.211);
    }
    return;
  }
  if (/jack/.test(id)) {
    bevel(p,'jack base',[-.27,0,-.17,.27,.068,.17],.022,iron);
    for (const s of [-1,1]) path(p,'scissor linkage',[[s*.21,.073,0],[0,.31,0],[-s*.21,.49,0]],.033,steel);
    bevel(p,'lifting saddle',[-.21,.46,-.142,.21,.52,.142],.022,casing(d));
    return;
  }
  bevel(p,'equipment case',[-.34,0,-.26,.34,.341,.26],.06,casing(d));
  path(p,'support or handle',[[-.17,.302,0],[-.16,.419,0],[.17,.419,0],[.17,.302,0]],.035,rubber);
  if (/fog|snow|vacuum/.test(id)) cyl(p,'outlet','z',[0,.182,-.268],.115,.11,12,iron,{open:true});
  else bevel(p,'working head',[-.162,.07,-.365,.158,.144,-.229],.025,steel);
  dial(p,.17,.20,-.27,d.active);
}

function rack(p,d) {
  const id=d.id, paint=clothP(d.color);
  if (/adobe_pallet/.test(id)) {
    for(const x of [-.25,0,.25]) p.box('pallet skid',[x-.064,0,-.29,x+.064,.067,.29],wood);
    for(const z of [-.23,-.08,.08,.23]) p.box('deck board',[-.32,.065,z-.055,.32,.115,z+.055],wood);
    for(const y of [.131,.244]) for(const x of [-.20,0,.20]) for(const z of [-.163,.079]) bevel(p,'adobe brick',[x-.079,y,z-.09,x+.079,y+.081,z+.09],.012,steelP(id.endsWith('done')?0xae7751:0x94785f));
    return;
  }
  if (/shelter_kit/.test(id)) {
    bevel(p,'rolled fabric kit',[-.31,0,-.21,.31,.222,.21],.079,paint);
    for(const x of [-.19,.19]) path(p,'straps',[[x,.031,-.204],[x,.21,-.21],[x,.228,.18],[x,.018,.211]],.022,rubber);
    return;
  }
  if (/chair/.test(id)) {
    const lounge=id==='deck_chair', z=lounge?.4:.24;
    for(const x of [-.234,.234]) {
      path(p,'folding frame',[[x,.028,-z],[x,.33,.205],[x,.678,.271]],.03,iron);
      path(p,'folding brace',[[x,.03,.285],[x,.299,-z]],.027,iron);
    }
    p.box('fabric seat',[-.216,.29,-z,.216,.326,.207],paint);
    bevel(p,'fabric back',[-.219,.398,.207,.219,.666,.265],.025,paint);
    return;
  }
  if (/hanger|grapnel|lift|crane/.test(id)) {
    const hanger=id.includes('hanger'), metal=hanger?wood:iron;
    path(p,'frame',[[-.31,.036,.24],[0,.047,-.18],[.31,.036,.24],[-.31,.036,.24]],.032,metal);
    path(p,'curved hook',[[0,.047,-.17],[0,.059,-.35],[.075,.075,-.423],[.132,.071,-.382]],.035,metal);
    if(!hanger) path(p,'cross brace',[[0,.078,.25],[-.025,.138,-.018],[.153,.229,-.043]],.039,steel);
    return;
  }
  if (/target|dummy|punching/.test(id)) {
    legs(p,.174,.136,.25);
    const human=/dummy|punching/.test(id);
    const straw=/bale|dummy_light/.test(id);
    if(human) {
      bevel(p,'target torso',[-.188,.19,-.111,.188,.58,.111],.065,straw?wood:paint);
      cyl(p,'head or cap','y',[0,.607,0],.079,.092,10,wood);
    } else {
      bevel(p,'target block',[-.272,.22,-.118,.272,.635,.091],.041,straw?wood:paint);
      for(const [r,y,col] of [[.158,.428,0xdec8a6],[.111,.428,0x984b43],[.059,.428,0xc7a843]]) cyl(p,'target marking','z',[0,y,-.124+(.16-r)*-.09],r,.012,16,flat(col));
    }
    return;
  }
  const overhead=/rack|tree/.test(id), steelFrame=/metal|scale|exercise|treadmill|ergometer/.test(id);
  const h=overhead?.72:.28;
  if (overhead) {
    const material=steelFrame?iron:wood;
    for(const x of [-.265,.265]){
      p.box('upright',[x-.029,0,-.246,x+.029,h,-.178],material);
      path(p,'foot',[ [x,.03,-.33],[x,.03,.19] ],.028,material);
      path(p,'brace',[ [x,.03,.164],[x,.34,-.214] ],.023,material);
    }
  } else {
    legs(p,.265,.237,h,steelFrame?iron:wood);
  }
  bevel(p,overhead?'crossbar':'platform',[-.32,h-.033,-.253,.32,h+.025,overhead?-.18:.253],.018,steelFrame?steel:wood);
  if (/smoking/.test(id)) {
    for (const x of [-.26,-.18,-.09,0,.09,.18,.26]) path(p,'smoking grate',[[x,.39,-.216],[x,.39,.175]],.014,iron);
    path(p,'grate frame',[[-.26,.39,-.215],[-.26,.39,.175],[.26,.39,.175],[.26,.39,-.215]],.025,steel);
  }
  if(overhead) for(const x of [-.21,-.07,.07,.21]) path(p,'suspended hook',[[x,h,-.212],[x,h-.16,-.212],[x,h-.192,-.149],[x,h-.143,-.129]],.013,steel);
  if(/exercise|treadmill|ergometer/.test(id)) for(const x of [-.22,.22]) path(p,'handrail',[[x,h,.13],[x,h+.27,-.20],[x,h+.28,.002]],.028,rubber);
}

export const machineTools = { lab, mill, power, rack, saw, stove };
