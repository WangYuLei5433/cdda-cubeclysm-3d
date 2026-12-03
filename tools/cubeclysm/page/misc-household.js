import { V, bevel, clothP, cyl, flat, front, glass, GLASS, path, plasticP, rubber, steelP, top, tube } from './common-loot-kit.js';
import { blob, coil, paperP, stoneP, woodP } from './item-kit.js';
import { cutShape, oval, profile } from './item-workshop-kit.js';

const steel = steelP(0x9da6a5);
const iron = steelP(0x50595a);
const dark = flat(0x313a3c);
const enamel = plasticP(0xb8c1bc);
const blue = plasticP(0x5a8490);
const wood = woodP(0x977047);
const paper = paperP(0xd6c8a9);

function link(p,name,a,b,r,paint=iron){
  tube(p,name,V(...a),V(...b),r,r*.97,8,paint);
}
function vents(p,y,z){
  for(let x=-.23;x<.25;x+=.057) p.box('recessed air slot',[x,y,z-.002,x+.021,y+.052,z],dark);
}
function aquarium(p,{id}) {
  const w=id.includes('small')?.32:.45;
  const h=id.includes('large')?.41:.31;
  const z=.258;
  bevel(p,'lower glass tank frame',[-w,0,-z,w,.040,z],.009,dark);
  bevel(p,'raised drying tray',[-w+.046,.041,-z+.025,w-.046,.085,z-.025],.015,iron);
  for(const x of [-w,w]){
    p.box('end glass',[x-.009,.04,-z,x+.009,h,z],glass,GLASS);
    p.box('top end rim',[x-.021,h-.015,-z-.013,x+.021,h+.014,z+.013],iron);
  }
  for(const zz of [-z,z]){
    p.box('side glass',[-w,.04,zz-.009,w,h,zz+.009],glass,GLASS);
    p.box('top side rim',[-w,h-.014,zz-.016,w,h+.013,zz+.016],iron);
  }
  for(const x of [-.17,0,.17]){
    p.box('opaque drying rack bar',[x-.009,.088,-.22,x+.009,.10,.22],steel);
  }
  if(id.endsWith('active')) for(const zz of [-.13,.055,.156]){
    bevel(p,'flat drying sheet',[-w+.071,.10,zz-.032,w-.070,.122,zz+.024],.008,clothP(0x8f7753));
  }
}
function shopMachine(p,{id}) {
  const band=id==='bandsaw';
  const paint=plasticP(band?0x557f7b:0x9b5d4b);
  bevel(p,'heavy floor base',[-.25,.025,-.198,.25,.1,.198],.020,iron);
  bevel(p,'lower cabinet',[-.185,.097,-.147,.183,.39,.157],.024,paint);
  const column=band?-.183:-.137;
  if(band) bevel(p,'continuous rear frame',[column-.056,.38,-.098,column+.025,.867,.099],.022,paint);
  else cyl(p,'upright support column','y',[column,.525,0],.032,.81,10,steel);
  bevel(p,'upper motor head',[-.222,band?.662:.79,-.132,.183,band?.912:.947,.134],.028,paint);
  if(band){
    for(const y of [.189,.774])cyl(p,'pressed pulley cover','z',[-.007,y,-.134],.102,.045,13,paint);
    link(p,'exposed narrow blade ribbon',[.096,.36,0],[.096,.684,0],.008,steel);
  }else{
    cyl(p,'quill housing','y',[.104,.765,0],.050,.092,12,iron);
    link(p,'chuck and bit',[.105,.733,0],[.105,.555,0],.015,steel);
    for(const x of [-.172,.011])link(p,'feed lever',[x,.791,.126],[x+.065,.702,.153],.012,iron);
  }
  const table=band?.413:.46;
  bevel(p,'flat machined workpiece table',[-.168,table-.018,-.206,.222,table+.019,.206],.011,steel);
  for(const z of [-.107,.097])p.box('dark table slot',[-.132,table+.019,z-.010,.177,table+.024,z+.011],dark);
}
function refrigerator(p,{id}) {
  const chest=id.includes('chest');
  const x=chest?.49:.31;
  const freezer=id.includes('freezer');
  const h=chest?.53:.83;
  bevel(p,'insulated appliance body',[-x,.067,-.276,x,h,.276],.035,enamel);
  if(chest){
    bevel(p,'lid with rubber gasket',[-x-.007,h-.014,-.286,x+.007,h+.061,.285],.019,steel);
    bevel(p,'recessed grab handle',[-.091,h+.048,-.269,.093,h+.078,-.202],.010,iron);
  }else{
    bevel(p,'separated front door',[-x+.014,.164,-.316,x-.014,h-.023,-.263],.015,steel);
    if(freezer){
      p.box('horizontal divider between insulated sections',[-x+.036,.501,-.319,x-.038,.512,-.312],dark);
      for(const y of [.429,.701])link(p,'recessed horizontal grip',[-.088,y,-.332],[.091,y,-.332],.019,iron);
    }else link(p,'vertical door pull',[x-.087,.438,-.339],[x-.087,h-.118,-.339],.017,iron);
    vents(p,.105,-.279);
  }
  for(const xx of [-x+.064,x-.064]) for(const z of [-.177,.182]){
    cyl(p,'caster or support foot','x',[xx,.067,z],.065,.059,10,rubber);
  }
}
function furnace(p,{id}) {
  const small=id.includes('crucible');
  const paint=small?stoneP(0xa27457):steelP(0x546d78);
  const topY=small?.665:.784;
  const r=small?.239:.301;
  bevel(p,'floor support',[-.373,.02,-.278,.366,.119,.29],.025,iron);
  profile(p,'thick-walled furnace chamber',[[0,.09],[r*.68,.09],[r,.275],[r,topY],[r*.81,topY],[r*.81,.28],[0,.23]],paint);
  cyl(p,'dark furnace opening','y',[0,topY-.094,0],r*.77,.041,15,dark);
  bevel(p,'side electrical cabinet',[r-.024,.119,-.123,r+.165,topY-.059,.135],.019,iron);
  for(const z of [-.034,.043]) cyl(p,'control button','y',[r+.086,topY-.045,z],.026,.018,8,blue);
}
function station(p,{id}) {
  const metal=id.startsWith('foot');
  bevel(p,'charger enclosure',[-.454,.018,-.251,.454,.283,.251],.034,metal?iron:wood);
  bevel(p,'charger top lid',[-.462,.260,-.258,.462,.318,.259],.020,metal?steel:wood);
  bevel(p,'recessed terminal plate',[-.301,.304,-.121,.304,.344,.122],.016,dark);
  for(const x of [-.224,-.075,.075,.224]){
    bevel(p,'bay contact cover',[x-.043,.338,-.076,x+.043,.359,.075],.008,enamel);
  }
  vents(p,.140,-.255);
}
function light(p,{id}) {
  const wall=id==='wall_light';
  const direct=id.includes('directed');
  if(wall){
    bevel(p,'wall backplate',[-.43,.02,-.23,.43,.084,.23],.027,iron);
    bevel(p,'milky wall diffuser',[-.365,.083,-.171,.365,.241,.171],.047,enamel);
    return;
  }
  for(const [x,z] of [[.18,-.083],[-.163,-.114],[0,.207]]){
    link(p,'foot', [0,.093,0],[x,.029,z],.023,iron);
  }
  link(p,'telescoping light stand',[0,.068,0],[0,.78,0],.029,iron);
  if(direct){
    bevel(p,'shallow rectangular floodlight',[-.217,.746,-.08,.217,.955,.082],.023,iron);
    bevel(p,'lamp face',[-.185,.776,-.095,.185,.927,-.071],.012,enamel);
  }else{
    profile(p,'omnidirectional lamp',[[0,.759],[.139,.759],[.147,.803],[.142,.936],[.101,.975],[0,.975]],enamel);
    for(const x of [-.151,.151])link(p,'protective side guard',[x,.773,0],[x,.945,0],.013,iron);
  }
}
function cable(p,{id,key}) {
  if(id==='pipe_cleaner'){
    path(p,'curved brush wire',[[-.45,.042,-.036],[-.21,.053,.017],[.187,.055,0],[.456,.044,-.028]],.008,steel);
    for(let x=.062;x<.437;x+=.034) link(p,'brush bristle',[x,.056,-.035],[x,.057,.037],.007,clothP(0xa6a6a0));
    return;
  }
  const strap=id==='shoulder_strap';
  coil(p,strap?'coiled shoulder strap':'insulated wire coil',.29,strap?.031:.023,strap?1.1:3,
    strap?clothP(0x635e4c):rubber,{},key);
  if(strap) bevel(p,'strap adjuster',[-.145,.075,-.089,.022,.13,.079],.012,steel);
  else for(const z of [-.095,.096]) link(p,'visible wire ends',[.234,.036,z],[.436,.036,z+.04],.014,plasticP(z>0?0xa96a56:0x9d8960));
}
function tank(p,{id}) {
  const r=id==='hydrogen_tank'?.126:.193;
  const paint=plasticP(id==='hydrogen_tank'?0x7d9e9e:0x669296);
  cyl(p,'painted tank body','x',[-.046,r+.02,0],r,.68,16,paint);
  for(const x of [-.385,.295])blob(p,'rounded tank end',[.077,r,r],[x,r+.02,0],paint,{},3,12);
  cyl(p,'closed valve block','x',[.393,r+.02,0],r*.37,.077,9,steel);
  cyl(p,'valve cap','y',[.415,r+.101,0],r*.32,.047,10,iron);
  cyl(p,'lugged foot ring','x',[-.392,r+.02,0],r*1.03,.043,12,iron);
}
function target(p,{id}) {
  const practice=id==='aim_game';
  bevel(p,practice?'toy practice case':'fiberboard target box',[-.39,.015,-.29,.39,practice?.21:.67,.29],.034,
    practice?plasticP(0x568c96):paperP(0xa38359));
  if(practice) {
    const toy=plasticP(0xc78d58);
    for(const z of [-.204,.205]){
      bevel(p,'rounded toy tag controller',[-.30,.205,z-.048,.296,.257,z+.048],.012,toy);
      bevel(p,'toy grip nub',[.146,.211,z-.031,.27,.285,z+.040],.013,toy);
    }
    for(const x of [-.20,.20]){
      bevel(p,'sensor target',[x-.112,.21,-.11,x+.112,.268,.11],.024,dark);
      cyl(p,'high visibility center','y',[x,.268,0],.075,.025,12,blue);
    }
  }else{
    front(p,'painted concentric target',[-.29,.079,.29,.614],-.291,(c,x,y,w,h)=>{
      c.fillStyle='#bba382';c.fillRect(x,y,w,h);
      for(const [r,ink] of [[1,'#d8cfab'],[.77,'#656c6a'],[.55,'#a65e4f'],[.29,'#d4b151']]){
        c.fillStyle=ink;c.beginPath();c.ellipse(x+w/2,y+h/2,w*r*.47,h*r*.47,0,0,2*Math.PI);c.fill();
      }
    });
  }
}
function closedCase(p,{id,color}) {
  const paint=plasticP(id==='black_box'?0xb98149:id==='safe_box'?0x657477:color);
  bevel(p,'reinforced instrument case',[-.447,.012,-.268,.447,.27,.268],.043,paint);
  bevel(p,'lid seam',[-.432,.179,-.278,.43,.208,.277],.009,iron);
  for(const x of [-.269,.269])bevel(p,'metal latch',[x-.063,.156,-.294,x+.063,.247,-.257],.012,steel);
  if(id==='safe_box'||id==='robofac_hardcase'){
    cyl(p,'lock dial','y',[.02,.282,0],.093,.040,12,iron);
  }else top(p,'unmarked recorder stripe',[-.342,-.071,.343,.077],.269,steel);
}
function project(p,{id}){
  const mat=clothP(0x827a65);
  cutShape(p,'work mat',[[-.43,-.32],[.37,-.31],[.41,.27],[.26,.32],[-.41,.3]],.020,mat);
  for(const x of [-.235,-.025,.197]){
    bevel(p,'workpiece block',[x-.073,.025,-.128,x+.073,.101,.055],.017,id==='craft'?wood:steel);
  }
  for(const z of [.14,.233])link(p,'loose component',[-.275,.061,z],[.291,.065,z],.021,iron);
}
function jar(p){
  profile(p,'clear specimen jar',[[0,.015],[.283,.015],[.3,.057],[.3,.696],[.273,.744],[.233,.761],[.229,.793],[.199,.793],[.201,.743],[.264,.690],[.262,.056],[0,.04]],glass,GLASS);
  cyl(p,'brushed metal lid','y',[0,.804,0],.24,.065,14,steel);
  cyl(p,'muted amber specimen fluid','y',[0,.311,0],.252,.537,16,plasticP(0x988659),{glass:true});
  for(const x of [-.075,.075])blob(p,'preserved rounded tissue',[.117,.131,.155],[x,.323,0],plasticP(0x8f715e),{},4,9);
}
function pouch(p,{id,color}) {
  if(id==='coffee_pod'){
    const pod=plasticP(0x785547);
    for(const [x,z,a] of [[-.083,-.135,-.21],[.047,.154,.25]]){
      const parent=p.group('curled woody seed pod',{at:[x,.018,z],rotY:a});
      cutShape(p,'flattened pod',[
        [-.346,-.049],[-.212,-.122],[.069,-.109],[.338,-.058],[.364,.032],[.138,.122],
        [-.134,.124],[-.296,.086],
      ],.067,pod,0,[],{parent});
      path(p,'raised woody seam',[[-.29,.063,.007],[-.074,.071,.028],[.119,.07,.041],[.302,.059,.021]],.014,wood,{parent});
      path(p,'short pod stalk',[[-.344,.037,-.005],[-.41,.036,-.042]],.019,wood,{parent});
    }
    return;
  }
  const foil=/electrolyte|propellant|heatpack/.test(id);
  const shape=[[-.456,-.244],[.434,-.251],[.471,-.185],[.457,.249],[-.438,.249],[-.475,.190]];
  cutShape(p,'sealed wrapper',shape,.060,foil?plasticP(color):paper,.017);
  bevel(p,'raised contents',[-.393,.036,-.198,.38,.104,.201],.025,foil?plasticP(color):enamel);
  for(const x of [-.417,.408])link(p,'pressed end seal',[x,.088,-.211],[x,.088,.213],.014,steel);
  top(p,'colored wrapper stripe',[-.235,-.077,.231,.088],.106,blue);
}

export const miscHousehold={
  aquarium, shopMachine, refrigerator, furnace, station, light, cable, tank, target, case:closedCase, project, jar, pouch,
};
