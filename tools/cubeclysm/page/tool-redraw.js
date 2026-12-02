// Distinct silhouettes for catalog items whose descriptions call out a specific construction.
import { GLASS, V, bevel, clothP, cyl, flat, front, glass, hull, label, outline, paperP, path, plasticP, ring, rubber, steelP, top, tube } from './common-loot-kit.js';
import { woodP } from './item-kit.js';
import { cutShape, profile } from './item-workshop-kit.js';

const steel = steelP(0xa7aeae);
const iron = steelP(0x575f63);
const brass = steelP(0xb39762);
const wood = woodP(0xa37b50);
const hide = clothP(0x785541);
const canvas = clothP(0x817755);
const cream = paperP(0xd8d1b4);
const dark = flat(0x2c3435);
const ember = flat(0xf3a54d);
const display = flat(0x789d89);
const lens = flat(0xb2cfc8);

function seal(p, x, y, z, color = lens, r = .062) {
  cyl(p, 'lens bezel', 'z', [x,y,z], r*1.17,.053,12,iron);
  cyl(p, 'lens', 'z', [x,y,z-.030], r,.016,12,color);
}

function paperTool(p,d) {
  if (d.id === 'sarcophagus_access_code') {
    const corners = [[-.31,-.232],[.237,-.265],[.32,-.173],[.296,.231],[-.301,.243]];
    cutShape(p,'folded passcode printout',corners,.021,cream);
    top(p,'printed heading',[-.228,-.188,.231,-.071],.023,label(0x5f6961,'ACCESS CODE',d.key));
    top(p,'printed number row',[-.219,-.022,.195,.110],.023,label(0x767a6c,'# # # #',d.key));
    bevel(p,'dog-eared corner',[.23,.017,-.233,.284,.034,-.171],.006,cream);
  } else {
    for (const [x,y,z] of [[-.036,0,.073],[0,.025,.025],[.036,.051,-.035]]) {
      bevel(p,'pattern sheet',[x-.28,y,z-.225,x+.27,y+.019,z+.224],.008,cream);
    }
    top(p,'printed sewing pattern',[-.156,-.178,.25,.16],.072,(ctx,x,y,w,h)=>{
      ctx.fillStyle='#ddd5b9';
      ctx.fillRect(x,y,w,h);
      ctx.strokeStyle='#65695f';
      ctx.lineWidth=1;
      ctx.setLineDash([2,1]);
      ctx.beginPath();
      ctx.moveTo(x+w*.12,y+h*.81);
      ctx.lineTo(x+w*.18,y+h*.26);
      ctx.lineTo(x+w*.36,y+h*.12);
      ctx.lineTo(x+w*.53,y+h*.25);
      ctx.lineTo(x+w*.80,y+h*.78);
      ctx.closePath();
      ctx.stroke();
    });
  }
}

function toyCar(p,d) {
  const body=plasticP(d.color);
  bevel(p,'toy car chassis',[-.227,.088,-.378,.227,.183,.38],.062,iron);
  bevel(p,'painted toy body',[-.228,.161,-.405,.228,.259,.392],.059,body);
  bevel(p,'windscreen and cabin',[-.151,.245,-.134,.151,.339,.237],.043,glass);
  bevel(p,'painted roof',[-.124,.323,-.074,.124,.368,.174],.020,body);
  for(const x of [-.233,.233]) for(const z of [-.25,.247]) {
    cyl(p,'rubber tire','x',[x,.114,z],.114,.083,12,rubber);
    cyl(p,'wheel hub','x',[x*1.19,.114,z],.056,.025,10,steel);
  }
  for(const x of [-.138,.138]) seal(p,x,.207,-.394,ember,.032);
  path(p,'whip antenna',[[.12,.255,.287],[.165,.38,.333],[.175,.49,.36]],.010,iron);
}

function bottleFishTrap(p,d) {
  if (d.id === 'fish_trap_basket') {
    const weave=woodP(0xa38b60);
    profile(p,'tapered wicker trap',[[.10,-.37],[.19,-.19],[.223,.10],[.196,.338],[.15,.391],[.093,.313],[.056,.19]],weave);
    for(const [r,y] of [[.113,-.344],[.176,-.222],[.207,-.057],[.225,.117],[.211,.237],[.178,.36]]) {
      ring(p,'woven reinforcing band',r-.018,r+.012,y,hide);
    }
    for(let i=0;i<10;i++) {
      const a=i*Math.PI/5;
      const [x,z]=[Math.cos(a),Math.sin(a)];
      path(p,'longitudinal reed',[[x*.112,-.343,z*.112],[x*.187,-.193,z*.187],[x*.227,.105,z*.227],[x*.164,.357,z*.164]],.013,weave);
    }
  } else {
    const clear={...GLASS};
    const bottle=flat(0x83b5a2);
    cyl(p,'cut plastic bottle','z',[0,.196,.045],.175,.688,14,bottle,{...clear,open:true});
    cyl(p,'bottle base','z',[0,.196,.386],.17,.048,14,bottle,clear);
    cyl(p,'inverted bottle neck','z',[0,.196,-.229],.053,.204,14,bottle,{...clear,open:true},.176);
    for(const z of [-.295,-.20,.14,.304]) cyl(p,'binding or seam','z',[0,.196,z],.179,.024,14,z<0?hide:bottle,{open:true});
    bevel(p,'bait',[-.066,.027,.13,.07,.087,.221],.023,wood);
  }
}

function portableLight(p,d) {
  if(d.id==='cell_phone_flashlight') {
    bevel(p,'candy-bar phone',[-.169,0,-.40,.169,.097,.401],.05,plasticP(0x414e54));
    bevel(p,'recessed screen',[-.126,.089,-.316,.126,.118,-.071],.024,iron);
    top(p,'LCD clock',[-.111,-.289,.111,-.10],.121,label(0x567660,'00:00',d.key));
    for(const z of [.02,.102,.185,.268]) for(const x of [-.084,0,.084]){
      bevel(p,'keypad button',[x-.031,.093,z-.024,x+.031,.119,z+.024],.008,rubber);
    }
    seal(p,0,.056,-.396,ember,.035);
    return;
  }
  if(d.id==='oil_lamp_clay_on') {
    const clay=plasticP(0xa77253);
    profile(p,'pinched clay oil dish',[[.07,0],[.213,.02],[.262,.087],[.223,.18],[.092,.173],[.075,.113]],clay,{scale:[.85,1.22]});
    hull(p,'wick lip',[V(-.105,.04,-.22),V(.105,.04,-.22),V(-.09,.147,-.215),V(.09,.147,-.215),V(0,.10,-.44),V(0,.159,-.425)],clay);
    tube(p,'exposed wick',V(0,.131,-.279),V(0,.174,-.369),.024,.019,8,hide);
    tube(p,'small flame',V(0,.175,-.369),V(.019,.266,-.377),.037,.006,8,ember,{glow:true});
    return;
  }
  if(d.id==='ketene_lamp') {
    cyl(p,'clear pipe','z',[0,.149,0],.055,.799,12,glass,{...GLASS,open:true});
    cyl(p,'glass bulb','z',[0,.152,0],.128,.251,14,glass,GLASS,.129);
    for(const z of [-.383,.383]) cyl(p,'end coupling','z',[0,.149,z],.069,.092,10,brass,{open:true});
    const wire=Array.from({length:31},(_,i)=>{
      const a=i*Math.PI*.45;
      return [.044*Math.cos(a),.153+.044*Math.sin(a),-.11+i*.0073];
    });
    path(p,'visible heating coil',wire,.007,flat(0xb77740));
    return;
  }
  if(d.id==='reading_light_on') {
    bevel(p,'book clip lower jaw',[-.127,0,-.18,.126,.047,.23],.021,rubber);
    bevel(p,'book clip upper jaw',[-.12,.049,-.15,.12,.112,.206],.023,iron);
    path(p,'flexible neck',[[0,.10,.13],[0,.35,.154],[.034,.47,.027],[.044,.431,-.132]],.026,rubber);
    bevel(p,'LED head',[-.045,.39,-.273,.129,.462,-.107],.033,iron);
    p.box('LED panel',[-.017,.381,-.238,.103,.393,-.129],ember,{glow:true});
    return;
  }
  if(d.id==='oxylamp_on') {
    cyl(p,'brass reservoir','y',[0,.143,0],.161,.283,12,brass,{},.126);
    cyl(p,'control cap','y',[0,.329,0],.069,.086,10,iron);
    path(p,'carry handle',[[.139,.149,0],[.226,.157,0],[.226,.365,0],[.125,.39,0]],.023,brass);
    seal(p,0,.277,-.095,ember,.117);
    return;
  }
  if(d.id==='lightstrip') {
    const route=Array.from({length:36},(_,i)=>{
      const t=i/35, a=t*Math.PI*4.3, r=.105+t*.23;
      return [Math.cos(a)*r,.041+t*.019,Math.sin(a)*r];
    });
    path(p,'coiled flexible LED tape',route,.025,cream);
    const chips=[flat(0xcd826c),flat(0x7eaf88),flat(0x80aebe)];
    route.filter((_,i)=>i%2===0).forEach(([x,y,z],i)=>p.box('LED chip',[x-.015,y+.020,z-.014,x+.015,y+.031,z+.014],chips[i%3]));
    return;
  }
  cyl(p,'weighted floor','y',[0,.032,0],.186,.060,12,iron);
  tube(p,'lamp stalk',V(0,.062,0),V(0,.48,0),.029,.024,10,iron);
  profile(p,'lampshade',[[.246,.435],[.152,.667],[.12,.666],[.215,.443]],clothP(0xc9b580));
  cyl(p,'bulb','y',[0,.472,0],.075,.12,12,ember,{glow:true});
}

function electronics(p,d) {
  const id=d.id, shell=plasticP(d.color);
  if(id==='exodii_portable_tv') {
    const olive=plasticP(0x656a4e);
    bevel(p,'field television cabinet',[-.36,0,-.238,.36,.498,.249],.074,olive);
    bevel(p,'bulbous CRT',[-.319,.075,-.278,.132,.347,-.216],.067,flat(0x697d76));
    bevel(p,'CRT bezel',[-.335,.066,-.246,.149,.36,-.209],.028,iron);
    for(const [x,y] of [[.239,.312],[.235,.226],[.239,.137]]) cyl(p,'tuning control','z',[x,y,-.248],.037,.054,10,rubber);
    seal(p,.061,.426,-.242,lens,.039);
    path(p,'large carrying handle',[[-.206,.478,.036],[-.194,.584,.036],[.199,.584,.036],[.214,.479,.036]],.039,iron);
    return;
  }
  if(id==='hygroscope') {
    bevel(p,'rectangular hygroscope box',[-.298,0,-.188,.298,.29,.188],.035,wood);
    cyl(p,'humidity dial','z',[0,.157,-.190],.107,.046,14,cream);
    path(p,'needle',[[0,.156,-.217],[.046,.216,-.217]],.010,iron);
    front(p,'calibration band',[-.19,.044,.19,.079],-.190,label(0x6e6a56,'HUMIDITY',d.key));
    return;
  }
  if(/antenna/.test(id)) {
    const collapsed=id.startsWith('xedra');
    const metal=steelP(0x8a9997);
    tube(p,'aerial boom',V(0,.077,-.455),V(0,.077,.407),.041,.029,9,metal);
    if(collapsed){
      for(const x of [-.11,0,.11]) tube(p,'folded tripod leg',V(x,.062,-.155),V(x*.5,.081,.451),.035,.025,8,iron);
      path(p,'bundle strap',[[-.12,.059,.182],[-.044,.141,.181],[.112,.115,.182]],.015,canvas);
    }
    for(let n=0;n<6;n++){
      const z=n*.115-.34,w=(.13+n*.025)*(collapsed?.56:1);
      tube(p,'aerial crosspiece',V(-w,.083,z),V(w,.083,z),.018,.018,8,metal);
    }
    return;
  }
  if(id==='nre_recorder'||id==='resonance_measurement_device'){
    bevel(p,'laminated instrument case',[-.353,0,-.268,.353,.177,.268],.053,shell);
    bevel(p,'display bezel',[-.286,.164,-.226,.061,.204,.006],.022,iron);
    top(p,'screen',[-.257,-.196,.033,-.017],.207,id==='nre_recorder'?dark:display);
    if(id==='nre_recorder'){
      p.box('battery indicator',[-.035,.207,-.177,.007,.211,-.152],display);
      cyl(p,'red print button','y',[-.221,.2,.087],.043,.046,10,flat(0xaf4742));
      bevel(p,'thermal paper outlet',[.125,.166,-.198,.28,.218,.118],.023,iron);
      top(p,'emerging print strip',[.151,-.13,.259,.066],.220,cream);
      cyl(p,'glass microphone capsule','y',[.211,.246,.167],.062,.174,12,glass,GLASS);
      cyl(p,'microphone element','y',[.211,.246,.167],.025,.102,10,iron);
    }else{
      cyl(p,'wound netting','x',[.138,.22,.142],.097,.266,12,canvas);
      for(const x of [-.005,.277]) cyl(p,'spool flange','x',[x,.221,.142],.119,.032,12,iron);
      front(p,'XEDRA marking',[-.20,.036,.24,.135],-.27,label(0x546b67,'X E D R A',d.key));
    }
    return;
  }
  const noise=id.startsWith('noise_emitter');
  bevel(p,'radio or speaker cabinet',[-.33,0,-.238,.329,.279,.238],.041,shell);
  if(noise){
    seal(p,-.092,.155,-.241,dark,.124);
    cyl(p,'speaker dust cap','z',[-.092,.155,-.282],.048,.036,12,iron);
    const large=id.includes('super');
    for(const x of large?[.084,.166,.247]:[.205]){
      bevel(p,'amplifier heat sink',[x-.027,.24,-.125,x+.028,.32,.17],.007,iron);
    }
    if(d.active) p.box('powered status lamp',[.209,.273,-.056,.261,.289,.016],ember,{glow:true});
  } else {
    for(const y of [.083,.123,.163,.203]) p.box('speaker grille',[-.25,y,-.242,.116,y+.014,-.229],iron);
    for(const x of [-.17,.025,.222]) path(p,'exposed wire',[[x,.101,.228],[x+.037,.171,.302],[x-.025,.271,.279],[x+.067,.276,.127]],.014,plasticP(x>0?0xaa5145:0x8c764d));
    bevel(p,'bolted metal addition',[.054,.08,.197,.351,.239,.323],.029,steel);
  }
}

function oilPress(p,d) {
  const tall=d.id.includes('primitive');
  if(tall){
    profile(p,'wooden barrel',[[.237,0],[.282,.088],[.306,.34],[.27,.467],[.22,.466],[.22,.371]],wood);
    for(const y of [.067,.34]) cyl(p,'iron hoop','y',[0,y,0],.286,.037,12,iron,{open:true});
  }else{
    bevel(p,'hotplate base',[-.31,0,-.248,.31,.104,.248],.043,iron);
    cyl(p,'heated press basin','y',[0,.18,0],.21,.15,12,steel,{open:true});
  }
  const h=tall?.69:.495, rim=tall?.45:.22;
  for(const x of [-.234,.234]) bevel(p,'press upright',[x-.038,rim,-.05,x+.038,h,.047],.014,iron);
  bevel(p,'press bridge',[-.283,h-.06,-.089,.283,h+.02,.089],.012,iron);
  cyl(p,'press screw','y',[0,(h+rim)/2,0],.047,h-rim+.12,10,steel);
  path(p,'turning handle',[[-.205,h+.102,0],[.195,h+.102,0],[.25,h+.064,0]],.027,wood);
}

function deployable(p,d) {
  const id=d.id;
  if(/chair/.test(id)){
    const lounge=id==='deck_chair', plastic=id==='chair_folding';
    const material=plastic?plasticP(0xb4b8ac):clothP(d.color);
    for(const x of [-.193,.193]){
      path(p,'folded side tube',[[x,.047,.31],[x,.059,-.312],[x*.85,.064,-.421]],.023,iron);
      path(p,'nested tube',[[x*.78,.11,.25],[x*.78,.103,-.31]],.021,steel);
    }
    bevel(p,'seat folded against back',[-.172,.07,-.222,.172,.135,.192],.029,material);
    bevel(p,'folded backrest',[-.171,.121,-.342,.171,.176,lounge?.331:.237],.024,material);
    path(p,'cross brace',[[-.17,.039,.271],[.173,.046,-.267]],.018,iron);
    if(!plastic) path(p,'carry strap',[[-.183,.113,.092],[0,.197,.11],[.183,.113,.092]],.019,canvas);
  } else if(id==='metal_butcher_rack'||id==='metal_smoking_rack'){
    for(const x of [-.143,.143]) path(p,'folded frame',[[x,.046,-.396],[x,.05,.343],[x*.84,.082,.42]],.035,iron);
    if(id.includes('smoking')){
      for(const x of [-.105,-.035,.035,.105]) path(p,'folded smoking grate',[[x,.105,-.254],[x,.105,.246]],.018,steel);
      for(const z of [-.261,.247]) path(p,'grate edge',[[-.148,.104,z],[.148,.104,z]],.022,iron);
    }else{
      path(p,'crossbar',[[.107,.101,-.35],[.107,.101,.354]],.029,steel);
      for(const z of [-.23,-.07,.089,.245]) path(p,'folded hook',[[.10,.108,z],[-.038,.109,z],[-.059,.084,z+.042]],.016,steel);
    }
    for(const z of [-.33,.337]) path(p,'tied bundle',[[-.171,.045,z],[-.133,.133,z],[.156,.123,z],[.178,.045,z]],.022,canvas);
  } else if(id==='tarp_raincatcher'){
    bevel(p,'folded tarp',[-.27,0,-.229,.23,.115,.247],.050,clothP(d.color));
    for(const x of [-.149,-.059,.035,.12]) tube(p,'bundled poles',V(x,.104,-.37),V(x,.14,.385),.025,.019,8,wood);
    for(const z of [-.147,.133]) path(p,'tied twine',[[-.24,.051,z],[-.188,.164,z],[.163,.174,z],[.238,.064,z]],.016,hide);
  } else if(id==='livestock_scale'){
    bevel(p,'flat electronic scale',[-.355,0,-.401,.355,.075,.42],.023,iron);
    bevel(p,'ribbed livestock mat',[-.315,.071,-.365,.315,.101,.303],.012,rubber);
    for(let i=0;i<9;i++) p.box('raised rubber tread',[-.29,.101,-.332+i*.070,.29,.108,-.313+i*.070],dark);
    top(p,'weight display',[-.113,.329,.113,.399],.079,label(0x5c8370,'0.0 kg',d.key));
  } else {
    bevel(p,'spinner base',[-.302,0,-.145,.302,.059,.145],.028,iron);
    for(const x of [-.253,.253]) path(p,'frame upright',[[x,.038,.053],[x,.426,.053]],.032,iron);
    path(p,'axle',[[-.263,.281,.048],[.264,.281,.048]],.027,steel);
    path(p,'rotating stem',[[0,.097,.048],[0,.461,.048]],.029,steel);
    for(const [x,y] of [[-.093,.153],[.093,.416]]) cyl(p,'steel paddle','z',[x,y,.032],.087,.037,12,iron);
  }
}

function woodOrStone(p,d) {
  const id=d.id;
  if(id==='stone_polishing'||id==='stone_chopper'||id==='makeshift_axe'){
    const stone=steelP(id==='makeshift_axe'?0x7c8582:0x776f64);
    const region=id==='stone_polishing'?[[-.35,-.114],[-.230,-.263],[.188,-.252],[.332,-.119],[.281,.178],[.137,.263],[-.251,.228]]
      : [[-.15,.279],[-.224,.079],[-.106,-.29],[.069,-.404],[.188,-.242],[.198,.087],[.071,.26]];
    cutShape(p,'faceted workpiece',region,id==='stone_polishing'?.24:.084,stone,.015);
    if(id!=='stone_polishing') outline(p,'beveled working face',[[-.116,-.275],[.07,-.40],[.159,-.25],[-.069,-.234]],.026,steel,.086);
  } else if(id==='punch_nail'){
    for(const x of [-.031,.031]) tube(p,'wooden clamp half',V(x,.048,.277),V(x,.041,-.163),.035,.026,8,wood);
    tube(p,'visible steel tip',V(0,.042,-.137),V(0,.043,-.326),.018,.006,8,steel);
    for(const z of [-.09,-.028]) cyl(p,'cord wrappings','z',[0,.052,z],.071,.045,10,hide,{open:true});
  } else if(id==='leather_filing'){
    bevel(p,'rough leather swatch',[-.233,0,-.21,.222,.034,.25],.018,hide);
    bevel(p,'turned edge',[-.235,.027,.143,.223,.066,.259],.012,hide);
    for(const [x,z] of [[-.078,.032],[-.043,.039],[.031,.065],[.056,.107],[-.078,.11]]) {
      cyl(p,'small mound of abrasive grit','y',[x,.037,z],.052,.019,7,woodP(0xab9472));
    }
  } else {
    const blade=steelP(0x77746b), adze=id.includes('adze');
    tube(p,'wood haft',V(0,.048,.45),V(0,.052,-.36),.055,.048,8,wood);
    if(adze) cutShape(p,'transverse stone blade',[[-.122,-.45],[.144,-.448],[.087,-.255],[-.073,-.259]],.072,blade,.024);
    else hull(p,'lashed flaked head',[V(-.096,.025,-.411),V(.032,.11,-.405),V(.173,.056,-.36),V(.209,.048,-.246),V(.062,.087,-.224),V(-.07,.023,-.31)],blade);
    for(const z of [-.337,-.286]) cyl(p,'rawhide lashing','z',[0,.059,z],.071,.042,10,hide,{open:true});
  }
}

function tinderbox(p,d) {
  const box=steelP(0x7c7363);
  bevel(p,'small tinderbox',[-.275,0,-.158,.275,.159,.158],.05,box);
  bevel(p,'vented lid',[-.267,.144,-.153,.267,.213,.153],.039,box);
  for(const x of [-.17,-.086,0,.086,.17]) cyl(p,'small vent','y',[x,.214,-.035],.021,.014,8,d.active?ember:dark,{glow:d.active});
  cyl(p,'lid hinge','x',[0,.175,.154],.022,.257,8,iron);
}

function cookware(p,d) {
  const id=d.id;
  if(id==='portable_stove'){
    bevel(p,'stacked stove panels',[-.27,0,-.312,.267,.108,.292],.023,iron);
    for(const y of [.016,.042,.069,.092]) bevel(p,'folded edge',[-.29,y,-.30,-.253,y+.018,.30],.006,steel);
    for(const x of [-.16,0,.16]) p.box('draft slots',[x-.034,.108,-.162,x+.034,.116,.179],dark);
    path(p,'folded wire handle',[[-.128,.078,.277],[-.118,.058,.387],[.119,.058,.387],[.125,.081,.279]],.017,steel);
    return;
  }
  if(id.includes('solar_cooker')){
    for(const a of [0,2.09,4.19]){
      path(p,'tripod leg',[[.07*Math.cos(a),.263,.07*Math.sin(a)],[.28*Math.cos(a),.022,.28*Math.sin(a)]],.028,iron);
    }
    const section=[[.082,.261],[.179,.294],[.388,.49],[.374,.499],[.173,.313],[.082,.28]];
    profile(p,'faceted solar reflector',section,steel,{sides:8});
    cyl(p,'dark cooking plate','y',[0,.431,0],.116,.033,10,iron);
    for(const x of [-.124,.124]) path(p,'pot support',[[x,.262,-.107],[x,.431,-.107],[x,.431,.109],[x,.263,.109]],.015,iron);
    return;
  }
  if(id.endsWith('firebarrel')||id==='charcoal_cooker'){
    const cooker=id==='charcoal_cooker';
    const r=id==='30gal_firebarrel'?.229:.271, h=cooker?.31:.63;
    cyl(p,'steel barrel','y',[0,h/2+.012,0],r,h,14,iron,{open:true});
    cyl(p,'base and charcoal','y',[0,.058,0],r*.93,.103,14,dark);
    for(const y of [.047,h*.44,h*.75,h+.012]) ring(p,'rolled barrel seam',r*.94,r*1.032,y,steel);
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6;
      const hinge=p.group('draft perforation',{at:[Math.sin(a)*r,.122,-Math.cos(a)*r],rotY:-a});
      p.box('air inlet',[-.015,-.014,-.008,.015,.014,.005],dark,{parent:hinge});
    }
    if(cooker){
      path(p,'flue',[[r*.81,h*.59,0],[r*1.26,h*.60,0],[r*1.26,h+.174,0]],.052,steel);
      cyl(p,'pilot housing','y',[-.078,.166,-.081],.026,.056,8,brass);
      for(const x of [-.16,-.08,0,.08,.16]) path(p,'cooking grate',[[x,h,-.177],[x,h,.177]],.012,steel);
    }
    return;
  }
  if(id==='still'){
    cyl(p,'bulbous boiler','y',[0,.21,0],.278,.40,14,brass,{},.245);
    profile(p,'domed lid',[[.241,.411],[.221,.461],[.147,.519],[.074,.535]],brass);
    path(p,'curved condenser outlet',[[0,.533,0],[.04,.635,0],[.176,.632,0],[.302,.489,0],[.351,.376,0]],.034,brass);
    cyl(p,'thermometer socket','y',[-.112,.466,-.028],.034,.065,9,iron,{open:true});
    return;
  }
  const oven=id==='clay_dutch_oven', r=oven?.313:.214;
  const clay=plasticP(0x9b664d);
  profile(p,'thick-walled clay body',[[r*.59,0],[r*.84,.035],[r,.259],[r*.94,.326],[r*.77,.319],[r*.77,.105],[0,.097]],clay);
  if(oven){
    for(const x of [-.105,.105]) bevel(p,'firebrick',[x-.084,.114,-.128,x+.084,.158,.126],.014,plasticP(0xc5966b));
    cyl(p,'inner baking pot','y',[0,.195,0],.137,.069,12,iron,{open:true});
    const lid=p.group('lid shifted to reveal interior',{at:[.225,.279,.085],rotZ:-.33});
    cyl(p,'thick clay lid','y',[0,.031,0],r*.85,.056,12,clay,{parent:lid});
    cyl(p,'lid knob','y',[0,.073,0],.060,.043,8,clay,{parent:lid});
  }
}

function powerSupply(p,d) {
  const id=d.id, generator=id.startsWith('gas_charger'), cell=id==='methanol_fuel_cell';
  if(generator||cell){
    bevel(p,'power unit chassis',[-.325,0,-.267,.325,.112,.267],.038,iron);
    bevel(p,cell?'fuel cell stack':'thermoelectric case',[-.223,.104,-.189,.27,.337,.185],.048,plasticP(cell?0x556d76:0x767859));
    for(let i=0;i<7;i++){
      const x=i*.057-.169;
      p.box('cooling fins',[x,.295,-.203,x+.029,.369,.124],steel);
    }
    cyl(p,'fuel connector','z',[.162,.154,.211],.062,.105,10,brass,{open:true});
    cyl(p,'UPS connector','z',[-.144,.149,-.192],.045,.044,9,iron,{open:true});
    if(d.active) p.box('charging status indicator',[.142,.334,.131,.188,.351,.175],ember,{glow:true});
    return;
  }
  bevel(p,'rugged power supply',[-.333,.004,-.24,.333,.151,.24],.045,plasticP(0x505c49));
  bevel(p,'protective lid',[-.257,.138,-.193,.258,.181,.187],.041,rubber);
  for(const x of [-.163,-.049,.073,.184]) cyl(p,'power port','z',[x,.082,-.242],.036,.043,10,iron,{open:true});
  for(const x of [-.263,.263]) path(p,'toughened case edge',[[x,.163,-.188],[x,.183,-.13],[x,.183,.172],[x,.135,.213]],.023,iron);
  p.box('indicator window',[-.065,.182,-.092,.08,.197,-.054],d.active?display:dark,{glow:d.active});
}

function tank(p,d){
  const scba=d.id.startsWith('firefighter'), small=d.id.startsWith('small');
  const radius=small?.133:.163;
  const bottom=.028, h=small?.53:.675;
  const body=scba?steelP(0x424747):plasticP(small?0xb69a47:0x70807c);
  profile(p,'rounded pressure cylinder',[[.099,bottom],[radius*.95,.067],[radius,.161],[radius,h-.101],[radius*.71,h-.034],[.055,h]],body);
  if(scba) for(const y of [.156,.208,.262,.316,.37,.424,.478]) ring(p,'carbon wrap band',radius*.985,radius*1.005,y,steelP(0x535955));
  cyl(p,'valve neck','y',[0,h+.023,0],.057,.073,10,brass);
  cyl(p,'side outlet','z',[0,h+.057,-.055],.041,.067,10,steel,{open:true});
  const x=d.active?.067:.019;
  cyl(p,'valve handle','x',[x,h+.074,.065],.068,.041,12,d.active?flat(0x4f7959):iron);
}

function cords(p,d){
  const id=d.id, hose=id==='makeshift_hose', jumper=id.startsWith('jumper');
  const n=32;
  const lead=Array.from({length:n},(_,i)=>{
    const t=i/(n-1),a=t*(jumper?15.8:12.9),r=.103+t*.207;
    return [Math.cos(a)*r,.042+t*.013,Math.sin(a)*r];
  });
  path(p,'coiled line',lead,hose?.039:.025,hose?hide:jumper?plasticP(0x668c86):rubber);
  for(const [idx,[x,y,z]] of [lead[0],lead.at(-1)].entries()){
    if(hose) cyl(p,'stitched leather rim','y',[x,y,z],.042,.036,10,hide,{open:true});
    else if(jumper){
      bevel(p,'battery clip',[x-.042,y-.032,z-.050,x+.09,y+.048,z+.051],.022,idx?rubber:plasticP(0xa95242));
      bevel(p,'clip jaw',[x+.035,y+.032,z-.033,x+.106,y+.055,z+.033],.011,steel);
    }else{
      bevel(p,idx?'outlet body':'plug body',[x-.052,y-.030,z-.062,x+.052,y+.057,z+.06],.015,iron);
      for(const dx of [-.021,.02]) p.box(idx?'outlet slots':'plug prongs',[x+dx-.007,y+.022,z-.073,x+dx+.007,y+.043,z-.05],idx?dark:brass);
    }
  }
}

function instrumentDetail(p,d){
  const id=d.id, gold=id.includes('golden'), woodTone=id==='art_harp'?woodP(0x382e29):gold?brass:wood;
  if(id==='violin_golden'){
    cutShape(p,'carved fiddle body',[[0,.365],[-.127,.347],[-.205,.264],[-.199,.181],[-.143,.139],[-.118,.075],[-.157,.012],[-.123,-.068],[0,-.099],[.109,-.07],[.152,.008],[.117,.079],[.15,.128],[.204,.18],[.206,.259],[.137,.329]],.09,brass,.017);
    bevel(p,'neck and ebony fingerboard',[-.035,.072,-.402,.038,.143,-.042],.013,iron);
    cyl(p,'carved scroll','y',[0,.103,-.429],.060,.084,10,brass);
    bevel(p,'bridge',[-.072,.106,.107,.075,.179,.137],.009,wood);
    bevel(p,'tailpiece',[-.046,.1,.20,.048,.131,.32],.012,iron);
    for(const x of [-.027,-.009,.009,.027]) path(p,'string',[[x,.128,.29],[x,.17,.124],[x*.56,.128,-.411]],.004,steel);
    return;
  }
  if(id==='art_harp'||id.startsWith('krar')||id==='kantele'){
    const harp=id==='art_harp', kantele=id==='kantele';
    const length=kantele?.37:.32;
    const frame=harp?[[-.269,.045,.33],[-.286,.045,-.36],[-.13,.054,-.383],[.207,.064,-.147],[.282,.058,.33],[-.269,.045,.33]]
      : [[-.286,.044,.31],[-.24,.044,-.262],[0,.045,-.35],[.24,.045,-.262],[.286,.044,.31],[-.286,.044,.31]];
    if(kantele) cutShape(p,'wedge-shaped soundbox',[[-.31,.17],[-.24,-.17],[.297,-.245],[.335,.188]],.092,wood);
    else{
      path(p,'open string frame',frame,.037,woodTone);
      bevel(p,'resonating board',[-.286,.018,.231,.286,.115,.342],.027,woodTone);
    }
    for(let n=0;n<(harp?9:6);n++){
      const x=n*.068-(harp?.225:.171);
      const z=harp?-.351+Math.max(0,n-1)*.037:kantele?-.138:-.259+Math.abs(x)*.31;
      path(p,'string',[[x,.119,kantele?.145:length-.063],[x,.109,z]],.006,brass);
    }
    return;
  }
  cyl(p,'factory drum shell','y',[0,.21,0],.304,.39,14,plasticP(d.color));
  for(const y of [.018,.402]) cyl(p,'steel hoop','y',[0,y,0],.319,.04,14,steel,{open:true});
  cyl(p,'white drumhead','y',[0,.417,0],.306,.027,14,cream);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4, x=Math.cos(a)*.315,z=Math.sin(a)*.315;
    path(p,'external tension rod',[[x,.064,z],[x,.366,z]],.017,steel);
  }
}

function specialRobot(p,d){
  const id=d.id, shell=plasticP(d.color);
  if(id==='bot_yrax_delta'){
    cutShape(p,'arrowhead-shaped alloy body',[[0,-.415],[.243,-.012],[.361,.199],[.099,.121],[0,.298],[-.104,.125],[-.361,.199],[-.246,-.012]],.072,steelP(0x6c8b85),.025);
    path(p,'central facet',[[0,.099,-.398],[0,.123,.208]],.02,iron);
    return;
  }
  if(id==='bot_turret_searchlight'||id==='bot_turret_speaker'){
    const speaker=id.endsWith('speaker');
    cyl(p,'rotating base','y',[0,.062,0],.264,.112,14,iron);
    for(const x of [-.181,.181]) path(p,'swivel mount',[[x,.106,.025],[x,.34,.025]],.032,iron);
    if(speaker){
      cyl(p,'loudspeaker horn','z',[0,.337,-.074],.091,.28,14,shell,{open:true},.225);
      cyl(p,'speaker cone','z',[0,.337,-.153],.115,.052,12,dark);
      cyl(p,'horn lip','z',[0,.337,-.22],.239,.039,14,iron,{open:true});
    }else{
      cyl(p,'searchlight drum','z',[0,.318,.016],.195,.252,14,shell);
      seal(p,0,.318,-.121,lens,.178);
      cyl(p,'reflector hub','z',[0,.318,-.161],.053,.028,12,steel);
    }
    return;
  }
  if(id==='bot_grocerybot'||id==='bot_grocerybot_busted'||id==='bot_hazmatbot'){
    const cleaner=id.includes('hazmat'), damaged=id.endsWith('busted');
    bevel(p,'service robot lower chassis',[-.266,.074,-.257,.266,.264,.256],.078,shell);
    for(const x of [-.219,.219]) cyl(p,'trolley wheel','x',[x,.099,.157],.098,.077,12,rubber);
    if(cleaner){
      bevel(p,'cleaning fluid tank',[-.185,.185,-.193,.185,.435,.173],.084,plasticP(0xd0bf72));
      cyl(p,'front scrubber','y',[0,.072,-.263],.165,.109,14,rubber);
      path(p,'suction hose',[[.137,.386,.067],[.244,.295,.164],[.19,.158,.194]],.028,iron);
    } else {
      for(const x of [-.205,.205]) path(p,'shopping-basket side',[[x,.258,-.214],[x,.437,-.183],[x,.419,.18],[x,.249,.20]],.026,iron);
      for(const y of [.304,.382]) path(p,'basket rail',[[-.204,y,-.203],[.204,y,-.203],[.204,y,.187],[-.204,y,.187],[-.204,y,-.203]],.015,steel);
      if(damaged){
        const panel=p.group('broken panel',{at:[.199,.22,-.023],rotZ:-.47});
        p.box('loose housing cover',[0,0,-.146,.132,.04,.165],shell,{parent:panel});
        path(p,'dangling wire',[[.198,.14,-.018],[.309,.098,-.091],[.333,.021,-.12]],.012,plasticP(0xa64d3f));
      }
    }
    seal(p,0,.166,-.261,lens,.057);
    return;
  }

}

const batches = [
  [paperTool, 'sarcophagus_access_code tailoring_pattern_set'],
  [toyCar, 'radio_car_on'],
  [bottleFishTrap, 'fish_trap fish_trap_basket'],
  [portableLight, 'cell_phone_flashlight oil_lamp_clay_on ketene_lamp reading_light_on oxylamp_on lightstrip smart_lamp_on'],
  [electronics, 'exodii_portable_tv hygroscope directional_antenna xedra_antenna nre_recorder resonance_measurement_device balthazar_radio noise_emitter noise_emitter_on noise_emitter_super noise_emitter_super_on'],
  [oilPress, 'oil_press_manual oil_press_primitive'],
  [deployable, 'camp_chair chair_folding deck_chair metal_butcher_rack metal_smoking_rack tarp_raincatcher livestock_scale target_spinner'],
  [woodOrStone, 'stone_polishing stone_chopper makeshift_axe punch_nail leather_filing primitive_adze primitive_axe'],
  [tinderbox, 'tinderbox tinderbox_on'],
  [cookware, 'portable_stove solar_cooker fake_solar_cooker charcoal_cooker 30gal_firebarrel 55gal_firebarrel still clay_dutch_oven crucible_clay'],
  [powerSupply, 'gas_charger gas_charger_on methanol_fuel_cell UPS_off UPS_ON'],
  [tank, 'firefighter_scba_tank firefighter_scba_tank_on scuba_tank_on small_scuba_tank_on'],
  [cords, 'power_cord jumper_cable_debug makeshift_hose'],
  [instrumentDetail, 'violin_golden art_harp krar krar_golden kantele drum_percussion'],
  [specialRobot, 'bot_yrax_delta bot_turret_searchlight bot_turret_speaker bot_grocerybot bot_grocerybot_busted bot_hazmatbot'],
];

export const TOOL_REDRAWS = Object.fromEntries(batches.flatMap(([build, ids]) => ids.split(' ').map((id) => [id, build])));
