import { woodP } from './item-kit.js';
import { V, bevel, clothP, cyl, flat, front, label, outline, path, plasticP, ring, rubber, steelP, top, tube } from './common-loot-kit.js';
import { cutShape } from './item-workshop-kit.js';

const steel = steelP(0xa3aaab), iron = steelP(0x555c60), wood = woodP(0x916641);
const packing = clothP(0xbaac8b);
const metal = (d) => d.material ? steelP(d.color) : steel;
const coat = (d) => plasticP(d.color);

function shaft(p, name, material, radius = .042, front = -.28, back = .48) {
  tube(p, name, V(0, radius + .01, front), V(0, radius + .01, back), radius * .77, radius, 8, material);
}

function blade(p, d) {
  const sword = /talwar|kirpan|machete/.test(d.id);
  const curve = /talwar|karambit|kirpan/.test(d.id);
  const primitive = /stone|primitive|bone/.test(d.id);
  const width = /scalpel|razor/.test(d.id) ? .062 : sword ? .077 : .103;
  const bend = curve ? .21 : 0;
  const start = sword ? -.25 : -.13;
  const tip = curve && d.id.includes('karambit') ? -.23 : -.49;
  cutShape(p, 'tapered edge', [[-width,.08],[width,.07],[width+bend*.58,start],[bend,tip],[-width+bend*.40,start-.07]], primitive ? .07 : .04, metal(d), .015);
  if (d.id === 'fake_sharp_metal_wreckage') return;
  bevel(p, 'grip', [-.064,.01,.062,.062,.093,sword?.41:.32], .023, primitive ? wood : /taped|makeshift/.test(d.id) ? packing : coat(d));
  if (sword) tube(p, 'crossguard', V(-.13,.065,.10), V(.13,.065,.10), .026,.026,8,metal(d));
  if (d.id.includes('karambit')) {
    ring(p,'finger loop',.041,.075,.066,iron,[0,.365],12);
  } else {
    for (const z of [.13,.245]) cyl(p,'handle rivet','y',[0,.092,z],.018,.012,8,iron);
  }
}

function haft(p, d) {
  const id = d.id;
  if (id === 'hand_axe') {
    cutShape(p,'flaked stone',[[-.14,.40],[-.22,.12],[-.18,-.22],[.021,-.41],[.173,-.23],[.22,.15],[.13,.38]],.13,iron,.017);
    return;
  }
  shaft(p,'haft',/exodii/.test(id)?iron:/bone/.test(id)?metal(d):wood,.04,-.32);
  if (/billet|club|cane/.test(id)) {
    tube(p,'shaped upper grip',V(0,.052,-.47),V(0,.052,-.125),.087,.052,8,/bone/.test(id)?metal(d):wood);
    if (/cane/.test(id)) path(p,'crooked handle',[[0,.064,-.46],[.09,.073,-.51],[.15,.066,-.43]],.04,d.active?coat(d):wood);
  } else if (/hammer|pulverizer/.test(id)) {
    cyl(p,'striking head','x',[0,.092,-.32],.102,.40,8,metal(d),{},.083);
    bevel(p,'collar',[-.081,.016,-.39,.076,.176,-.239],.025,iron);
  } else if (/pick|iceaxe|trident|spear/.test(id)) {
    const fork = id.includes('trident');
    for(const x of fork?[-.105,0,.105]:[0]) {
      const side = /pick|iceaxe/.test(id);
      tube(p,'pointed head',V(x,.068,-.33),V(side?.26:x,.071,side?-.40:-.52),.054,.008,8,metal(d));
    }
    if (fork || /pick/.test(id)) tube(p,'crosspiece',V(-.20,.066,-.31),V(.20,.066,-.35),.033,.028,8,metal(d));
  } else {
    const shovel = /shovel|digger/.test(id);
    const hook = /sickle|scythe|brush/.test(id);
    const points = shovel ? [[-.14,-.28],[.14,-.28],[.13,-.44],[0,-.53],[-.125,-.44]]
      : /hoe/.test(id) ? [[-.19,-.41],[.19,-.41],[.151,-.275],[.043,-.242],[-.045,-.242],[-.16,-.29]]
      : hook ? [[-.055,-.24],[.00,-.39],[.17,-.49],[.33,-.42],[.16,-.43],[.084,-.32],[.07,-.23]]
      : [[-.095,-.39],[.04,-.39],[.235,-.46],[.271,-.36],[.24,-.24],[.044,-.284],[-.09,-.287]];
    cutShape(p,shovel?'cupped blade':'shaped head',points,.064,metal(d),.027);
    if (id === 'fire_ax') tube(p,'rear pick',V(-.047,.087,-.338),V(-.234,.071,-.435),.046,.011,8,steel);
    if (shovel) path(p,'stiffening ribs',[[0,.062,-.23],[0,.079,-.34],[0,.051,-.451]],.025,metal(d));
    else path(p, 'binding', [[-.067,.052,-.30],[0,.104,-.292],[.062,.052,-.30]], .017, /primitive|makeshift/.test(id) ? packing : iron);
  }
}

function bar(p, d) {
  const id = d.id, m = id==='needle_wood' ? wood : metal(d);
  if (id === 'survival_marker') {
    tube(p,'charcoal shaft',V(0,.063,.39),V(0,.062,-.23),.057,.061,7,iron);
    tube(p,'sharpened charcoal',V(0,.062,-.22),V(.017,.055,-.385),.062,.009,7,rubber);
    return;
  }
  if (/digging_stick|drill_rock_primitive/.test(id)) {
    shaft(p,'wooden shaft',wood,.052,-.32,.45);
    const drill=id.includes('drill');
    cutShape(p,'carved tip',[[-.055,-.22],[.054,-.22],[drill?.06:.113,-.38],[drill?.043:.083,-.49],[-.039,-.47]],.063,wood,.017);
    return;
  }
  if (id === 'wood_smoother') {
    bevel(p,'wooden float',[-.43,0,-.22,.43,.093,.22],.02,wood);
    path(p,'float grip',[[-.17,.082,0],[-.135,.20,0],[.155,.20,0],[.189,.082,0]],.036,wood);
    return;
  }
  if (/draw_plate|clinch_block/.test(id)) {
    bevel(p,'forming block',[-.36,0,-.18,.36,.14,.18],.034,m);
    for (let n=0;n<6;n++) cyl(p,'bore recess','y',[n*.10-.25,.14,0],.024+n*.003,.012,8,rubber);
    return;
  }
  if (/crowbar|halligan|prybar|hoof_pick|nail_puller|monkey_tool/.test(id)) {
    path(p,'forged lever',[[0,.074,.45],[0,.075,-.285],[.04,.107,-.407],[.141,.12,-.451]],.054,m);
    for(const x of [-.049,.049]) tube(p,'forked toe',V(0,.078,.388),V(x,.034,.511),.035,.013,7,m);
    if(/halligan/.test(id)) tube(p,'side pick',V(.039,.093,-.363),V(-.185,.079,-.392),.043,.019,8,m);
    return;
  }
  if (/needle/.test(id)) {
    shaft(p,'needle',m,.024,-.37,.41);
    ring(p,'needle eye',.025,.049,.045,m,[0,.43],10);
  } else {
    shaft(p,'shank',m,.038,-.28,.47);
  }
  if (/file|rasp|smoother/.test(id)) {
    bevel(p, 'abrasive face', [-.079,.021,-.48,.079,.120,.176],.018,m);
    for(let n=0;n<9;n++) path(p,'cut teeth',[[-.063,.124,n*.065-.42],[.065,.124,n*.065-.398]],.008,iron);
    bevel(p,'wooden grip',[-.069,.011,.171,.068,.107,.485],.03,wood);
  } else {
    tube(p,'working end',V(0,.055,-.22),V(0,.049,-.51),.039,/chisel|scraper|cutter/.test(id)?.029:.009,8,m);
    if (/awl|spindle|drill|scraper|chisel/.test(id) && !/stone_chisel/.test(id)) cyl(p,'grip','z',[0,.062,.26],.057,.32,8,wood);
  }
}

function pliers(p, d) {
  const scissor = /scissor|shear/.test(d.id);
  const wide = /hoof|metalworking/.test(d.id);
  const electric = /^elec/.test(d.id);
  const m = metal(d);
  for (const side of [-1,1]) {
    path(p,'shaped lever',[[side*.129,.056,.425],[side*.095,.056,.20],[0,.059,-.012],[side*.065,.055,-.218]],wide?.053:.036,m);
    if (scissor) {
      cutShape(p,'angled blade',[[side*.012,-.03],[side*.075,-.159],[side*.076,-.424],[side*.021,-.348]],.056,m,.018);
      if (!electric) ring(p,'scissor grip',.066,.104,.057,coat(d),[side*.138,.365],12);
    } else {
      path(p,'jaw',[[side*.067,.056,-.217],[side*.121,.056,-.297],[side*.032,.051,-.366]],wide?.045:.035,m);
      tube(p,'grip sleeve',V(side*.099,.058,.17),V(side*.144,.058,.439),.049,.061,8,coat(d));
    }
  }
  cyl(p,'pivot','y',[0,.085,-.028],.063,.092,10,iron);
  if(electric) bevel(p,'motor handle',[-.133,0,.07,.133,.145,.447],.05,coat(d));
}

function rod(p, d) {
  const id = d.id;
  if (id.includes('umbrella')) {
    shaft(p,'umbrella frame',steel,.027);
    for (let k=0;k<8;k++) {
      const a=k*Math.PI/4,b=a+Math.PI/4;
      outline(p,'canopy panel',[[0,-.22],[Math.cos(a)*.44,Math.sin(a)*.44-.22],[Math.cos(b)*.44,Math.sin(b)*.44-.22]],.035,clothP(d.color),.14+(k%2)*.012);
    }
    return;
  }
  if (/match|lockpick|spile/.test(id)) {
    shaft(p,'slender stem',/match/.test(id)?wood:metal(d),.035,-.37,.43);
    if (/match/.test(id)) cyl(p,'match head','z',[0,.078,-.379],.074,.129,9,plasticP(0xa74c40));
    else path(p,'rolled or bent tip',[[0,.046,-.28],[0,.055,-.43],[.079,.085,-.486]],.033,metal(d));
    return;
  }
  shaft(p,'paddle shaft',coat(d),.033,-.44);
  cutShape(p,'paddle blade',[[-.052,-.22],[.052,-.22],[.14,-.36],[.13,-.48],[-.13,-.48],[-.14,-.36]],.053,coat(d),.018);
}

function instrument(p,d) {
  const id=d.id;
  if (/flute|whistle/.test(id)) {
    tube(p,'woodwind body',V(0,.078,-.44),V(0,.078,.42),.066,.081,10,metal(d));
    for(const z of [-.21,-.10,.02,.13,.24]) cyl(p,'finger hole','y',[0,.157,z],.022,.012,8,rubber);
    bevel(p,'mouthpiece',[-.043,.019,-.501,.045,.101,-.387],.018,wood);
  } else if (/drum/.test(id)) {
    cyl(p,'drum shell','y',[0,.239,0],.344,.468,12,wood,{},.279);
    cyl(p,'stretched drum skin','y',[0,.477,0],.347,.038,12,packing);
    for (const k of Array.from({length:10},(_,i)=>i*Math.PI/5)) path(p,'tension cord',[[Math.cos(k)*.326,.46,Math.sin(k)*.326],[Math.cos(k+.27)*.285,.046,Math.sin(k+.27)*.285]],.012,packing);
  } else if (/bagpipe/.test(id)) {
    bevel(p,'leather windbag',[-.26,0,-.24,.26,.224,.286],.10,clothP(d.color));
    for(const [x,z] of [[-.17,-.1],[0,-.18],[.15,-.08]]) tube(p,'drone pipe',V(x,.12,z),V(x*1.8,.3,-.449),.038,.049,8,wood);
    tube(p,'chanter',V(.14,.16,.10),V(.39,.08,.34),.04,.054,8,wood);
  } else {
    const violin = /violin/.test(id);
    const harp = /harp|krar/.test(id);
    const base = d.material ? metal(d) : wood;
    if (harp) path(p,'arched frame',[[-.31,.066,.30],[-.28,.071,-.39],[.24,.077,-.29],[.31,.081,.27],[-.31,.066,.30]],.054,base);
    else cutShape(p,'soundboard',[[-.225,.335],[-.25,.12],[-.16,-.045],[-.17,-.239],[.17,-.239],[.15,-.043],[.24,.09],[.22,.329]],.105,base,.027);
    if(violin) tube(p,'carved neck',V(0,.078,-.17),V(0,.068,-.448),.041,.053,8,base);
    for(let i=0;i<(violin?4:8);i++){
      const x=(i-(violin?1.5:3.5))*(violin?.026:.06);
      path(p,'string',[[x,.123,.268],[violin?x*.36:x,.115,violin?-.431:-.275+Math.abs(x)*.14]],.007,steel);
    }
    if(!harp) top(p,'soundboard detail',[-.107,.05,.107,.164],.108,label(d.color,'TONE',d.key));
  }
}

function cast(p,d) {
  const id=d.id;
  if (/horseshoe/.test(id)) {
    path(p,'forged shoe',[[-.23,.051,.255],[-.30,.051,-.06],[-.18,.051,-.22],[0,.051,-.265],[.18,.051,-.22],[.30,.051,-.06],[.23,.051,.255]],.061,metal(d));
    return;
  }
  const long = /long|journal/.test(id);
  const width = long?.22:.34;
  bevel(p,'working block',[-width,0,-.39,width,.126,.39],.041,/journal|paddle/.test(id)?wood:metal(d));
  if (/journal/.test(id)) {
    bevel(p,'page block',[-width+.017,.034,-.366,width-.017,.104,.374],.01,packing);
    front(p,'binding strip',[-.19,.05,-.11,.107],-.391,flat(0x6b4233));
  } else if (/paddle/.test(id)) {
    bevel(p,'second paddle',[-.19,.116,-.31,.25,.167,.124],.03,wood);
    path(p,'paddle handle',[[.09,.12,.09],[.22,.12,.46]],.044,wood);
    for(let n=0;n<8;n++) path(p,'carding teeth',[[-.13,.184,n*.055-.25],[.19,.184,n*.055-.245]],.009,steel);
  } else {
    for(const x of [-width*.57,width*.57]) path(p,'recessed mold channel',[[x,.128,-.31],[x,.128,.31]],.033,iron);
  }
}

export const handTools = { bar, blade, cast, haft, instrument, pliers, rod };
