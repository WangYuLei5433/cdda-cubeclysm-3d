import { book, woodP } from './item-kit.js';
import { V, bevel, clothP, cyl, flat, front, glass, GLASS, label, outline, path, plasticP, ring, rubber, steelP, top, tube, hull } from './common-loot-kit.js';

const iron = steelP(0x555e63), steel = steelP(0xa3aaa9), brass = steelP(0xb79566);
const wood = woodP(0xa48158), cream = plasticP(0xdaceab);
const dark = plasticP(0x303a40), amber = flat(0xe8aa54), cold = flat(0xa2d2cc);
const skin = (d) => plasticP(d.color);
const marked = (d) => label(d.color,d.en,d.key);

function lens(p,x,y,z,r,lit=false) {
  cyl(p,'lens rim','z',[x,y,z],r,.046,12,iron);
  cyl(p,'optical face','z',[x,y,z-.025],r*.77,.018,12,lit?amber:cold);
}

function light(p,d) {
  const id=d.id, glow=d.active?amber:cream;
  if (/jack.*lantern/.test(id)) {
    cyl(p,'pumpkin hull','y',[0,.262,0],.325,.49,12,plasticP(0xd27b35),{},.284);
    cyl(p,'stem','y',[.022,.53,0],.063,.12,8,wood);
    const carved=d.active?amber:flat(0x583e24);
    for(const side of [-1,1]) {
      const x=side*.105;
      hull(p,'carved eye',[V(x-.056,.29,-.313),V(x+.049,.29,-.315),V(x,.39,-.309),V(x,.31,-.246)],carved,{glow:d.active});
    }
    bevel(p,'carved mouth',[-.113,.153,-.305,.113,.206,-.263],.008,carved,{glow:d.active});
    return;
  }
  if (/candle|flare|torch|glowstick|lightstrip|survival_marker/.test(id)) {
    const wax=/candle/.test(id);
    const rod=/torch/.test(id);
    const strip=/strip/.test(id);
    if (strip) {
      bevel(p,'flexible lighting strip',[-.07,0,-.45,.07,.065,.45],.02,steel);
      for(let n=0;n<10;n++) p.box('light cell',[-.05,.066,n*.085-.39,.05,.083,n*.085-.345],cold);
      return;
    }
    const r=wax?.115:rod?.075:.062;
    cyl(p,'body','z',[0,r+.01,0],r,.76,10,wax?cream:rod?wood:/flare/.test(id)?plasticP(0xa33e36):plasticP(0x78b46a));
    cyl(p,'tip collar','z',[0,r+.01,-.355],r*1.14,.092,10,rod?clothP(0x776249):iron);
    if(d.active) tube(p,'lit tip',V(0,r+.025,-.389),V(0,r+.081,-.525),r*.81,.016,8,glow);
    return;
  }
  if (/lantern|lamp/.test(id) && !/flashlight|reading|smart/.test(id)) {
    const clay = id.includes('clay');
    cyl(p,'reservoir','y',[0,.139,0],.253,.258,12,clay?plasticP(0xac6b4d):skin(d),{},.193);
    cyl(p,'light chamber','y',[0,.364,0],.142,.231,12,d.active?glow:glass,d.active?{}:GLASS);
    cyl(p,'cap','y',[0,.505,0],.172,.067,12,iron);
    for (const x of [-.16,.16]) path(p,'guard',[[x,.22,0],[x*1.14,.38,0],[x,.50,0]],.018,iron);
    path(p,'bail',[[-.146,.49,0],[-.101,.645,0],[.101,.645,0],[.147,.49,0]],.018,steel);
    return;
  }
  if (/mipim|cell_phone|reading|smart/.test(id)) {
    bevel(p,'light housing',[-.22,0,-.35,.22,.141,.35],.05,skin(d));
    if(/reading|smart/.test(id)) bevel(p,'lamp stand',[-.10,.015,.11,.1,.22,.421],.025,iron);
    lens(p,.03,.08,-.349,.096,d.active);
    top(p,'switch plate',[-.115,-.067,.11,.17],.143,marked(d));
    return;
  }
  const heavy=/heavy|hipower/.test(id);
  const r=heavy?.155:.119;
  const intensity=id.endsWith('_on_hi')?flat(0xf8d28d):id.endsWith('_on_low')?flat(0xac8b57):amber;
  cyl(p,'flashlight barrel','z',[0,r+.036,.026],r,.69,10,skin(d),{},r*.93);
  cyl(p,'bezel','z',[0,r+.036,-.334],r*1.20,.178,12,iron);
  lens(p,0,r+.036,-.417,r*1.08,d.active);
  if(d.active) cyl(p,'illuminated center','z',[0,r+.036,-.452],r*.56,.018,10,intensity,{glow:true});
  for(const z of [.087,.153,.219,.285]) cyl(p,'grip ring','z',[0,r+.036,z],r*1.027,.026,10,rubber);
  p.box('switch',[-.044,r*2+.032,-.093,.044,r*2+.073,.038],d.active?amber:rubber);
}

function electronic(p,d) {
  const id=d.id;
  if (/thermometer|weather_glass|sextant|scope|goggles/.test(id)) {
    if (id === 'weather_glass') {
      cyl(p,'glass body','y',[0,.303,0],.171,.45,12,glass,GLASS,.127);
      cyl(p,'water','y',[0,.192,0],.149,.19,12,cold,GLASS);
      path(p,'rising spout',[[.116,.159,0],[.247,.196,0],[.282,.375,0],[.307,.50,0]],.027,glass,GLASS);
      cyl(p,'glass base','y',[0,.048,0],.175,.074,12,glass,GLASS);
    } else if (/thermometer/.test(id)) {
      tube(p,'glass column',V(0,.074,-.45),V(0,.072,.348),.056,.083,10,glass,GLASS);
      tube(p,'colored indicator',V(0,.071,-.251),V(0,.071,.403),.017,.029,8,flat(0xaf4d40));
      bevel(p,'scale backing',[-.109,0,-.434,.109,.039,.43],.018,cream);
    } else if (/scope|goggles/.test(id)) {
      const x=id.includes('goggles')?[-.127,.127]:[0];
      for(const dx of x) {
        cyl(p,'optical body','z',[dx,.147,0],.126,.625,12,iron);
        lens(p,dx,.147,-.317,.128);
      }
    } else {
      path(p,'sextant frame',[[-.27,.044,.15],[0,.044,-.35],[.269,.044,.15],[.147,.044,.289],[-.109,.044,.265],[-.27,.044,.15]],.033,brass);
      tube(p,'sight tube',V(-.035,.107,-.23),V(.172,.107,.127),.052,.081,9,iron);
    }
    return;
  }
  const laptop=/laptop/.test(id), tablet=/tablet/.test(id), television=/_tv/.test(id);
  const radio=/radio|emitter/.test(id), antenna=/antenna/.test(id), array=/sensor_array/.test(id);
  const width=laptop?.36:tablet||television||radio||array?.265:.19;
  const h=laptop?.074:tablet?.063:television||radio||array?.20:.13;
  bevel(p,'instrument case',[-width,0,-.35,width,h,.35],.03,skin(d));
  if(laptop || television) {
    const stand=p.group('display hinge',{at:[0,h,-.31],rotX:-.20});
    bevel(p,'display housing',[-width,.01,-.043,width,laptop?.47:.36,.032],.023,iron,{parent:stand});
    p.box('display glass',[-width*.81,.066,.028,width*.81,laptop?.404:.311,.042],d.active?cold:dark,{parent:stand});
    if(laptop) for(let n=0;n<4;n++) p.box('keyboard row',[-width*.82,h,n*.091-.22,width*.82,h+.017,n*.091-.164],rubber);
  } else {
    top(p,'instrument face',[-width*.84,-.30,width*.84,.019],h+.005,d.active?label(0x486d62,d.en,d.key):marked(d));
    if(radio) for(let n=0;n<7;n++) p.box('speaker grille',[n*.061-.216,h,.075,n*.061-.193,h+.011,.273],rubber);
    else for(const x of [-width*.54,0,width*.54]) cyl(p,'button','y',[x,h,.179],.033,.027,8,iron);
  }
  if (radio || antenna || array) {
    const count=array?3:1;
    for(let i=0;i<count;i++){
      const x=(i-(count-1)/2)*.15;
      tube(p,'antenna mast',V(x,h,-.251),V(x+.11,h+.29,-.40),.029,.013,8,steel);
      if(antenna||array) for(const y of [.10,.18,.26]) tube(p,'dipole arm',V(x-.13,h+y,-.35),V(x+.23,h+y,-.35),.014,.013,7,iron);
    }
  }
}

function vessel(p,d) {
  const id=d.id, shell=skin(d);
  const cup=/pot|urn|crucible|sieve|censer|still/.test(id);
  const clay=/clay|porcelain/.test(id);
  const wide=/sieve|pot_makeshift|dutch/.test(id);
  const r=wide?.33:cup?.267:.235, h=wide?.17:/urn|filter/.test(id)?.56:.32;
  if (/toilet/.test(id)) {
    const height=id.endsWith('folded')?.14:.32;
    cyl(p,'portable base','y',[0,height/2,0],.221,height,12,iron,{open:true},.24);
    cyl(p,'recessed bowl','y',[0,height*.24,0],.214,.032,12,dark);
    ring(p,'rounded seat',.157,.244,height+.012,cream);
    cyl(p,'seat edge','y',[0,height+.003,0],.244,.018,12,cream,{open:true});
    return;
  }
  cyl(p,'vessel body','y',[0,h/2+.014,0],r*.82,h,14,clay?plasticP(0xaf785d):/crystal/.test(id)?glass:shell,{open:true},r);
  ring(p,'rolled rim',r*.78,r*1.045,h+.017,clay?cream:steel,[0,0],14);
  cyl(p,'inside floor','y',[0,.035,0],r*.78,.057,14,iron);
  if(/tea|still|censer/.test(id)) path(p,'side spout',[[r*.74,.111,0],[r*1.26,.223,0],[r*1.47,.332,0]],.047,clay?shell:brass);
  if (/pot|cooker|crucible/.test(id)) for(const s of [-1,1]) path(p,'loop handle',[[s*r*.94,h*.77,-.078],[s*r*1.34,h*.73,-.063],[s*r*1.34,h*.73,.063],[s*r*.94,h*.77,.078]],.021,iron);
  if(/urn|cooker|censer|teapot/.test(id)) {
    cyl(p,'cover','y',[0,h+.034,0],r*.85,.031,14,shell);
    cyl(p,'cover knob','y',[0,h+.07,0],.055,.054,8,iron);
  }
  if(/sieve|filter/.test(id)) for(const x of [-.16,-.08,0,.08,.16]) path(p,'filter slat',[[x,h*.63,-.16],[x,h*.63,.16]],.014,steel);
}

function flash(p,d) {
  const id=d.id;
  const cracker=/firecracker/.test(id), tank=/tank|extinguisher/.test(id), launcher=/launcher/.test(id);
  if (launcher) {
    bevel(p,'toy stock',[-.083,0,.16,.083,.18,.51],.04,wood);
    cyl(p,'toy barrel','z',[0,.15,-.15],.104,.61,12,skin(d),{},.126);
    lens(p,0,.15,-.442,.088);
    return;
  }
  const r=cracker?.075:tank?.155:.158;
  const h=tank?.69:cracker?.29:.45;
  const red=plasticP(0xb14f40);
  const paint=cracker||/extinguisher/.test(id)?red:skin(d);
  const paintBody=/goo/.test(id)?plasticP(0x778e50):paint;
  for(const x of /pack/.test(id)?[-.093,.093]:[0]) {
    cyl(p,cracker?'paper casing':'pressure vessel','y',[x,h/2+.008,0],r,h,12,paintBody);
    cyl(p,'top fitting','y',[x,h+.027,0],r*.41,.049,10,cracker?cream:brass);
    path(p,cracker?'fuse':'valve or carry handle',[[x,h+.046,0],[x+.041,h+.113,.002],[x+.09,h+.089,.018]],.016,d.active?amber:rubber);
  }
  if(tank) path(p,'protective strap',[[0,.162,-r],[-r,.175,0],[0,.164,r],[r,.173,0],[0,.162,-r]],.021,iron);
}

function data(p,d) {
  const drive=/hard_drive/.test(d.id);
  const w=drive?.27:.13;
  bevel(p,'storage housing',[-w,0,-.32,w,.094,.325],.027,skin(d));
  bevel(p,'recessed connector',[-w*.73,.023,-.456,w*.73,.073,-.298],.013,steel);
  for(const x of [-.063,-.023,.023,.063]) p.box('contact',[x-.008,.074,-.417,x+.008,.081,-.343],brass);
  top(p,'identifier',[-w*.74,-.169,w*.74,.219],.097,marked(d));
}

function kit(p,d) {
  const id=d.id;
  const picks=/picklock/.test(id), fire=/fire|tinder/.test(id), pattern=/pattern/.test(id);
  const w=picks?.225:.315;
  if (/fire_drill/.test(id)) {
    const pump=id.endsWith('large');
    bevel(p,'notched hearth board',[-.37,0,-.20,.34,.057,-.012],.013,wood);
    tube(p,'wooden spindle',V(.02,.072,-.18),V(.02,.072,.351),.042,.023,8,wood);
    if(pump) {
      cyl(p,'flywheel','z',[.02,.089,.149],.132,.041,12,wood);
      path(p,'pump bar',[[-.31,.062,.246],[.31,.062,.246]],.032,wood);
    } else {
      path(p,'bow',[[-.31,.07,.145],[0,.098,.338],[.363,.06,.121]],.024,wood);
      path(p,'bowstring',[[-.31,.07,.145],[.363,.06,.121]],.008,cream);
    }
    return;
  }
  if(id==='fire_piston'){
    cyl(p,'wooden cylinder','z',[-.104,.065,.055],.065,.56,10,wood,{open:true});
    tube(p,'wooden piston',V(.123,.057,-.327),V(.128,.057,.19),.034,.047,8,wood);
    cyl(p,'tinder holder','y',[.282,.082,.127],.075,.16,10,iron);
    return;
  }
  if (pattern) {
    book(p,{ L:.55,W:.40,T:.086,color:d.color,frontPaint:marked(d) });
    return;
  }
  bevel(p,'tool carrier',[-w,0,-.32,w,.10,.32],.039,clothP(d.color));
  bevel(p,'rolled pocket',[-w,.07,.066,w,.17,.32],.04,clothP(d.color));
  for(const x of [-w*.66,0,w*.66]){
    tube(p,'stored implement',V(x,.108,.195),V(x*.94,.12,-.25),picks?.014:.029,.015,8,fire?wood:steel);
    if (picks) path(p,'bent tip',[[x*.94,.12,-.249],[x*.97,.126,-.29],[x+.04,.161,-.29]],.011,steel);
    else cyl(p,'sleeve','z',[x,.111,.098],.046,.118,8,iron);
  }
  if(fire) bevel(p,'tinder bundle',[-.16,.13,-.18,.061,.203,-.012],.025,d.active?amber:wood);
}

function cord(p,d) {
  const id=d.id, cuffs=/handcuffs/.test(id);
  if(cuffs) {
    for(const x of [-.215,.215]){
      cyl(p,'cuff bail','y',[x,.053,0],.172,.063,12,/leather/.test(id)?clothP(d.color):steel,{open:true});
      ring(p,'rim',.128,.173,.083,iron,[x,0]);
    }
    path(p,'short connecting link',[[-.071,.05,0],[.022,.064,.023],[.078,.05,0]],.027,iron);
    return;
  }
  const points = Array.from({length:20},(_,i)=>{
    const a=i*.62,r=.102+i*.01;
    return [Math.cos(a)*r,.03+i*.0014,Math.sin(a)*r];
  });
  path(p,'coiled lead',points,.024,skin(d));
  for(const [x,y,z] of [points[0],points.at(-1)]) bevel(p,'terminal',[x-.044,y-.03,z-.047,x+.043,y+.04,z+.048],.014,/hose/.test(id)?brass:iron);
}

function cloth(p,d) {
  const id=d.id;
  if(/gasket/.test(id)) {
    cyl(p,'gasket','y',[0,.054,0],.32,.106,16,rubber,{open:true});
    ring(p,'rubber seal',.247,.321,.109,rubber);
    return;
  }
  if(/rollmat/.test(id)) {
    cyl(p,'rolled sleeping mat','x',[0,.163,0],.161,.73,12,clothP(d.color));
    for(const x of [-.228,.224]) cyl(p,'strap','x',[x,.163,0],.172,.041,12,iron);
    return;
  }
  const strap=/tack/.test(id);
  bevel(p,'cloth fold',[-.32,0,-.27,.32,.085,.27],.034,clothP(d.color));
  bevel(p,'turned cloth edge',[-.268,.065,-.235,.216,.126,.214],.024,clothP(d.color));
  if(strap) for(const x of [-.23,.20]) path(p,'leather strap',[[x,.083,.19],[x,.134,.039],[x*.75,.078,-.41]],.033,clothP(0x614735));
  else for(const x of [-.231,.23]) cyl(p,'eyelet','y',[x,.088,.228],.019,.009,8,steel,{open:true});
}

function funnel(p,d) {
  const tarp=/tarp/.test(d.id);
  const r=tarp?.36:.29, material=/metal/.test(d.id)?steel:/bark|leather|tarp/.test(d.id)?clothP(d.color):cream;
  cyl(p,'tapered funnel','y',[0,.26,0],.059,.32,tarp?4:12,material,{open:true},r);
  cyl(p,'downspout','y',[0,.061,0],.059,.120,10,material,{open:true});
  ring(p,'lip',r*.9,r*1.018,.421,material,[0,0],tarp?4:12);
  if(tarp) for(const x of [-.27,.27]) for(const z of [-.27,.27]) path(p,'tarp stand',[[x,0,z],[x,.43,z]],.018,wood);
}

function cage(p,d) {
  const id=d.id, screen=/cage|trap/.test(id), basket=/basket/.test(id);
  if(basket) {
    cyl(p,'woven basket','y',[0,.281,0],.22,.55,12,wood,{open:true},.31);
    for(const y of [.113,.206,.299,.392,.508]) ring(p,'woven course',.17,.22+y*.18,y,wood);
    return;
  }
  bevel(p,'lower tray',[-.32,0,-.26,.32,.087,.26],.032,screen?wood:iron);
  if(screen){
    for(const x of [-.31,.31]) for(const z of [-.25,.25]) path(p,'corner frame',[[x,.065,z],[x,.496,z]],.026,steel);
    for(const y of [.10,.492]) path(p,'perimeter',[[-.31,y,-.25],[.31,y,-.25],[.31,y,.25],[-.31,y,.25],[-.31,y,-.25]],.021,iron);
    for(const z of [-.25,.25]) for(const x of [-.237,-.147,-.052,.052,.147,.237]) path(p,'wire bar',[[x,.093,z],[x,.493,z]],.009,steel);
  } else {
    for(const x of [-.302,.302]) p.box('glass side',[x-.011,.07,-.24,x+.011,.389,.24],glass,GLASS);
    for(const z of [-.238,.238]) p.box('glass pane',[-.30,.07,z-.01,.30,.389,z+.01],glass,GLASS);
    bevel(p,'terrarium cover',[-.324,.38,-.261,.324,.435,.261],.024,skin(d));
    for(const x of [-.182,0,.174]) cyl(p,'plant tuft','y',[x,.113,.05],.056,.097,8,/firefly/.test(id)?flat(0xadc96c):wood);
  }
}

function foldedVehicle(p,d) {
  const id=d.id, chair=/chair/.test(id);
  const wheel=chair?.27:.214;
  for(const x of chair?[-.158,.158]:[-.055,.093]){
    cyl(p,'tyre','x',[x,wheel,0],wheel,.073,18,rubber,{open:true});
    cyl(p,'rim','x',[x,wheel,0],wheel*.88,.052,18,steel,{open:true});
    for(const k of [0,1.57,3.14,4.71]) path(p,'spoke',[[x,wheel,0],[x,wheel+wheel*.87*Math.cos(k),wheel*.87*Math.sin(k)]],.013,steel);
  }
  path(p,'folded frame',[[.03,.068,-.33],[.04,.26,-.08],[-.13,.362,.14],[.08,.12,.307],[.03,.068,-.33]],.04,skin(d));
  bevel(p,chair?'folded seat':'saddle',[-.144,.179,.138,.128,.237,.332],.02,rubber);
}

function anomaly(p,d) {
  const id=d.id;
  const crystal=steelP(d.color);
  if(/portal|rift|telepad|teleporter/.test(id)){
    bevel(p,'base',[-.31,0,-.24,.31,.078,.24],.041,iron);
    if(/telepad/.test(id)) {
      cyl(p,'teleport plate','y',[0,.084,0],.231,.064,12,cold);
      ring(p,'circuit rim',.195,.297,.121,crystal);
    } else {
      cyl(p,'portal rim','z',[0,.332,0],.287,.088,10,crystal,{open:true});
      cyl(p,'unstable surface','z',[0,.332,.021],.252,.029,10,glass,GLASS);
    }
  } else if(/jig/.test(id)) {
    bevel(p,'guide board',[-.33,0,-.239,.33,.096,.239],.024,iron);
    for(let i=0;i<7;i++){
      const a=i*Math.PI*2/7;
      const x=Math.cos(a)*.22,z=Math.sin(a)*.16;
      cyl(p,'indexed clamp','y',[x,.126,z],.037,.064,8,crystal);
      path(p,'lever',[[x,.155,z],[x*1.29,.172,z*1.29]],.021,steel);
    }
  } else if(/skull|spider/.test(id)) {
    if(/skull/.test(id)){
      bevel(p,'carved cranium',[-.22,.058,-.23,.22,.366,.21],.083,cream);
      bevel(p,'jaw',[-.12,0,-.219,.12,.091,.025],.031,cream);
      for(const x of [-.095,.095]) lens(p,x,.172,-.227,.064,false);
    } else path(p,'effigy limb',[[-.31,.035,.246],[-.065,.16,.102],[.032,.098,-.14],[.287,.125,-.326]],.069,crystal);
  } else {
    const cube=/cube/.test(id);
    bevel(p,'faceted object',[-.25,0,-.25,.25,cube?.50:.32,.25],cube?.067:.114,crystal);
    front(p,'inlaid glyph',[-.14,.079,.14,.25],-.251,marked(d));
    if(/testflames/.test(id)) tube(p,'stylized flame',V(0,.30,0),V(.049,.50,0),.096,.007,7,amber);
  }
}

function robot(p,d) {
  const id=d.id, shell=skin(d);
  if (/monolith|trifacet|yrax_delta/.test(id)) {
    tube(p,'geometric body',V(0,.026,0),V(.03,id.includes('monolith')?.86:.42,0),.265,.035,id.includes('monolith')?5:3,steelP(id.includes('monolith')?0xc19a54:id.includes('trifacet')?0xb2c0bd:d.color));
    return;
  }
  const human=/cyborg|nursebot|surgicalbot/.test(id);
  const h=human?.49:.282;
  bevel(p,'chassis',[-.24,.064,-.26,.24,h,.26],.066,shell);
  if(human){
    bevel(p,'face housing',[-.14,h-.012,-.198,.14,h+.22,.071],.04,/cyborg/.test(id)?cream:iron);
    for(const x of [-.072,.072]) lens(p,x,h+.095,-.199,.04);
    for(const s of [-1,1]) path(p,'folded limb',[[s*.18,.40,-.031],[s*.29,.231,.11],[s*.23,.096,.254]],.057,steel);
  } else {
    cyl(p,'support collar','y',[0,.057,0],.227,.109,14,iron);
    if(/turret|crows|antimateriel/.test(id)) bevel(p,'folded pod',[-.14,.263,-.35,.14,.413,.11],.032,iron);
    if(/speaker|searchlight/.test(id)) lens(p,0,.292,-.254,.183);
  }
  top(p,'identification',[-.121,-.178,.121,.114],h+.003,label(d.color,d.en,d.key));
  lens(p,0,.196,-.261,.093);
}

function debug(p,d) {
  bevel(p,'service cartridge',[-.25,0,-.305,.25,.131,.305],.038,skin(d));
  top(p,'diagnostic label',[-.208,-.254,.208,.14],.134,marked(d));
  for(const x of [-.12,0,.12]) cyl(p,'service button','y',[x,.139,.22],.033,.028,8,iron);
}

function misc(p,d) {
  const id=d.id;
  if (id==='fake_burrowing') {
    for(const x of [-.14,0,.14]) tube(p,'claw',V(x,.066,.23),V(x*1.26,.174,-.119),.077,.01,8,cream);
  } else if (id==='gag_ball') {
    const pts=Array.from({length:5},(_,j)=>Array.from({length:8},(_,i)=>{
      const a=i*Math.PI/4,b=j*Math.PI/4;
      return V(.17*Math.sin(b)*Math.cos(a),.17+.17*Math.cos(b),.17*Math.sin(b)*Math.sin(a));
    })).flat();
    hull(p,'rubber ball',pts,skin(d));
    path(p,'leather strap',[[-.16,.14,0],[-.33,.071,.047],[-.28,.043,.22],[.28,.043,.22],[.33,.071,.047],[.16,.14,0]],.038,clothP(0x5c4436));
  } else if (/wreath/.test(id)){
    cyl(p,'woven wreath','y',[0,.092,0],.332,.172,12,plasticP(0x536946),{open:true});
    ring(p,'foliage',.186,.33,.182,plasticP(0x657951));
    for(const a of [0,.6,1.4,2.5,3.5,4.5,5.3]) cyl(p,'berry','y',[Math.cos(a)*.28,.182,Math.sin(a)*.28],.048,.057,8,plasticP(0xa15047));
  } else if (/ghost/.test(id)) {
    cyl(p,'fabric skirt','y',[0,.213,0],.28,.42,10,cream,{},.177);
    bevel(p,'inflated head',[-.149,.34,-.145,.149,.65,.142],.087,cream);
    for(const x of [-.057,.057]) cyl(p,'eye','z',[x,.511,-.146],.028,.012,8,dark);
  } else if (/bellow/.test(id)){
    outline(p,'leather bellows',[[-.22,.33],[-.303,.134],[-.15,-.26],[.15,-.26],[.29,.148],[.22,.33]],.167,clothP(d.color));
    for(const y of [.024,.065,.106,.147]) path(p,'fold',[[-.23,y,.19],[0,y,.29],[.23,y,.19]],.024,wood);
    tube(p,'nozzle',V(0,.074,-.205),V(0,.066,-.475),.056,.025,8,brass);
  } else {
    cyl(p,'molded body','z',[0,.124,0],.115,.625,10,skin(d),{},.143);
    cyl(p,'end fitting','z',[0,.126,.306],.098,.129,10,iron);
  }
}

export const smallTools = { anomaly, cage, cloth, cord, data, debug, electronic, flash, foldedVehicle, funnel, kit, light, misc, robot, vessel };
