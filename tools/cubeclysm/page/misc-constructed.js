import { V, bevel, clothP, cyl, flat, hull, layers, path, plasticP, rubber, steelP, top, tube } from './common-loot-kit.js';
import { blob, crumple, stoneP, woodP } from './item-kit.js';
import { cutShape, oval } from './item-workshop-kit.js';
import { DRONE_BUILDERS } from './tool-drones.js';
import { ROBOT_BUILDERS } from './tool-robots.js';

const iron = steelP(0x566067);
const steel = steelP(0x9ca5a5);
const ash = flat(0x333637);
const leather = clothP(0x70533e);
const wood = woodP(0x9b7049);
const hide = clothP(0x6f675c);
const tempered = steelP(0x879197);
const bone = stoneP(0xc1b196);

function taper(p,name,a,b,r,s,paint,opts) {
  tube(p,name,V(...a),V(...b),r,s,8,paint,opts);
}
function alloy(d) {
  const marks = { bronze:0xa97d4c, copper:0xb8785d, stone:0x777976, glass:0x60858c, acidchitin:0x9eaa56, chitin:0x66564b };
  const match=Object.keys(marks).find(k=>d.id.includes(k)||d.materials.includes(k));
  const x=marks[match]??0x8a969a;
  return /stone|chitin/.test(match??'')?stoneP(x):steelP(x);
}
function bladed(p, d, start, width, style) {
  const y=.071;
  const tip=.49;
  const woodBlade=/wood|pointy_stick|^javelin$|shaft_sharpened/.test(d.id);
  const finish=woodBlade?wood:alloy(d);
  const pale=woodBlade?woodP(0xb38a60):
    /bronze|dory/.test(d.id)?steelP(0xb99763):/copper/.test(d.id)?steelP(0xc88f77):
    /glass/.test(d.id)?steelP(0x92b8be):steel;
  if(style==='toothed'){
    const stone=/stone|teeth/.test(d.id);
    const woodCore=[[-.213,-.067],[.407,-.096],[.484,-.050],[.483,.061],[.407,.105],[-.221,.079]];
    cutShape(p,'carved wooden paddle',woodCore,.053,wood,.044);
    const tooth=d.id.includes('teeth')?bone:finish;
    for(const sign of [-1,1]) for(let i=0;i<8;i++){
      const x=-.168+i*.077, z=sign*(.074+i*.003);
      cutShape(p,'contrasting inset shard',[[x,z*.72],[x+.055,z*.73],[x+.061,z+sign*(stone?.037:.029)],
        [x+.009,z+sign*.028]],.037,tooth,.052+((i%3)*.002));
    }
    return;
  }
  if(style==='scrapSword'){
    const core=[[-.191,-.057],[.301,-.065],[.458,-.025],[.493,.050],[.363,.098],[-.20,.082]];
    const nailed=d.id==='sword_nail';
    const welded=d.id.includes('sheets');
    cutShape(p,welded?'layered sword blank':'wooden blade core',core,.039,welded?iron:wood,.053);
    if(nailed){
      for(let i=0;i<12;i++){
        const x=-.164+i*.043,sign=i%2===0?-1:1;
        taper(p,'visible nail silhouette',[x,.078,sign*.043],[x+.019,.083,sign*(.100+i*.002)],.007,.002,steel);
      }
    }else if(welded){
      cutShape(p,'upper overlapping steel sheet',[[-.192,-.047],[.292,-.056],[.458,-.017],[.491,.049],[.361,.078],[-.194,.060]],.022,tempered,.084);
      cutShape(p,'satin single edge',[[-.199,.066],[.36,.081],[.491,.049],[.46,.071],[.363,.099],[-.20,.082]],.009,pale,.09);
    }else{
      for(const [x,z] of [[-.17,.055],[.006,.061],[.181,.069],[.346,.058]]) {
        cutShape(p,'separate crudely hammered plate',[[x,z-.015],[x+.150,z-.022],[x+.141,z+.022],[x+.018,z+.036]],.019,tempered,.079);
      }
    }
    return;
  }
  const z=style==='saber'?-.074:0;
  const stations=[
    [start,-width*.61,width*.70],[start+.08,-width,width],
    [tip-.105,-width*.81+z,width*.74+z],[tip,z-.002,z+.002],
  ];
  const outline=[...stations.map(([x,a])=>[x,a]),...stations.slice().reverse().map(([x,,b])=>[x,b])];
  cutShape(p,'profiled blade',outline,style==='needle'?.016:.034,finish,y-.018);
  cutShape(p,'visible edge bevel',[
    ...stations.map(([x,a])=>[x,a]),
    ...stations.slice().reverse().map(([x,a,b])=>[x,a+(b-a)*.24]),
  ],.004,pale,y+.016);
}

function melee(p,d) {
  const {id}=d;
  const y=.066;
  const handledMetal=/pipe|rebar|metal|^ax_sheets|partigiana_ixwa/.test(id);
  const haft=handledMetal?iron:wood;
  const cane=id.includes('cane');
  const club=/club|bat|kanabo|mace|rock_sock|nailboard|hammer|mjolnir|ax_sheets|tonfa/.test(id);
  const short=/dagger|katar|nakha|shiv/.test(id);
  const pike=/spear|pike|rebar|javelin|glaive|halberd|goedendag|poleaxe|qiang|pointy|ixwa|(^|_)ji$|scythe|pointed_pipe/.test(id);
  const toothed=/aztec_sword|macuahuitl/.test(id);
  const scrapSword=/sword_(crude|sheets|nail)/.test(id);
  if(id==='bio_claws_weapon'){
    for(const z of [-.145,0,.145]){
      cutShape(p,'curved alloy claw',[[-.35,z-.041],[.13,z-.057],[.386,z+.006],[.444,z+.082],
        [.204,z+.047],[-.384,z+.041]],.035,steel,.045);
    }
    return;
  }
  if(id==='bio_blade_weapon'){
    bladed(p,d,-.458,.101,'saber');
    return;
  }
  if(id==='lajatang'){
    taper(p,'wooden pole',[-.369,y,0],[.368,y,0],.022,.022,wood);
    for(const sign of [-1,1]){
      const crescent=[[.318,-.139],[.429,-.082],[.494,0],[.429,.082],[.318,.139],[.376,.049],[.39,0],[.376,-.049]];
      cutShape(p,'outward curved end blade',crescent.map(([x,z])=>[x*sign,z]),.033,steel,.061);
    }
    return;
  }
  if(id==='hollow_cane'||id==='staff_pipe'){
    taper(p,id==='hollow_cane'?'hollow cane casing':'straight pipe staff',[-.46,y,0],[.46,y,0],.027,.025,id==='hollow_cane'?wood:iron);
    for(const x of id==='staff_pipe'?[-.444,-.15,.152,.441]:[-.45,.45])cyl(p,'end ferrule','x',[x,y,0],.034,.029,10,steel);
    if(id==='hollow_cane')blob(p,'rounded cane knob',[.049,.038,.039],[-.448,y,0],tempered,{},3,8);
    return;
  }
  if(id==='sword_cane'){
    taper(p,'narrow wooden cane handle',[-.470,y,0],[-.275,y,0],.034,.024,wood);
    cyl(p,'joint collar','x',[-.277,y,0],.028,.034,9,steel);
    bladed(p,d,-.256,.019,'needle');
    return;
  }
  if(id==='bagh_nakha'||id==='knuckle_katar'){
    const paired=id==='knuckle_katar';
    for(const offset of paired?[-.183,.183]:[0]){
      cutShape(p,'curved wrist or palm band',[[-.30,offset-.169],[-.160,offset-.162],[-.171,offset+.157],[-.297,offset+.166]],.065,paired?hide:iron,.041);
      for(let i=0;i<(paired?5:4);i++){
        const z=offset+(i-(paired?2:1.5))*.062;
        cutShape(p,'individual claw',[
          [-.172,z-.019],[.077,z-.023],[.274,z+.006],[.313,z+.049],[.111,z+.026],[-.172,z+.019],
        ],.027,steel,.058);
      }
    }
    return;
  }
  if(id==='punch_dagger'){
    taper(p,'transverse palm grip',[-.158,y,-.171],[-.158,y,.170],.037,.037,hide);
    cyl(p,'grip stem','x',[-.084,y,0],.032,.142,9,iron);
    bladed(p,d,-.019,.061,'leaf');
    return;
  }
  if(id==='glass_shiv'){
    cutShape(p,'jagged translucent-toned shard',[[-.391,-.044],[-.126,-.11],[.108,-.071],[.412,-.083],[.474,-.024],[.27,.087],[-.244,.133]],.025,alloy(d),.041);
    for(const x of [-.322,-.257,-.192,-.128])bevel(p,'fabric wrapping',[x-.052,.029,-.089,x+.048,.087,.108],.009,hide);
    return;
  }
  if(/sharpened_pipe|(?:pointed|sharp)_rebar/.test(id)){
    taper(p,'continuous metal bar or pipe',[-.482,y,0],[.391,y,0],.028,.025,iron);
    taper(p,'chamfer at tip',[.374,y,0],[.486,y,-.025],.025,.001,tempered);
    if(id.includes('rebar'))for(let x=-.4;x<.34;x+=.083)cyl(p,'raised rebar rib','x',[x,y,0],.031,.009,8,iron);
    return;
  }
  if(id==='sinister_cane'){
    taper(p,'dark straight cane',[-.469,y,0],[.379,y,0],.027,.022,plasticP(0x3e4246));
    blob(p,'red orb knob',[.074,.063,.063],[.418,y,0],plasticP(0x9e4949),{},4,10);
    for(const z of [-.051,.051])path(p,'dark crescent claw',[[.349,y,z*.62],[.395,y+.028,z],[.460,y+.018,z*.68]],.012,iron);
    return;
  }
  if(id==='rock_sock'){
    blob(p,'nested sock weighted end',[.152,.101,.103],[.233,.101,-.028],clothP(0x807c6e),{},4,10);
    path(p,'crumpled sock tail',[[-.34,.035,.056],[-.200,.058,.14],[.052,.079,-.008],[.138,.088,-.029]],.041,hide);
    cyl(p,'gathered seam','x',[.093,.086,-.023],.051,.026,9,clothP(0x99917f));
    return;
  }
  if((club||id==='crude_goedendag')&&!toothed&&!scrapSword){
    const hammer=/hammer|mjolnir/.test(id);
    const axe=id.startsWith('ax_sheets');
    const mace=id.includes('mace');
    const board=id==='nailboard';
    const plank=board||id.startsWith('club_wooden');
    const bat=/bat|kanabo/.test(id);
    const fat=hammer||axe||mace?.030:.041;
    const handle=id==='tonfa'?plasticP(0x393f44):haft;
    if(bat){
      // Turned like the real thing: a knob, a slim grip and a barrel twice as thick, rounded off.
      cyl(p,'grip knob','x',[-.474,y,0],.027,.018,12,handle);
      taper(p,'grip handle',[-.468,y,0],[-.09,y,0],.0155,.0185,handle);
      taper(p,'swelling barrel',[-.095,y,0],[.17,y,0],.0185,.036,handle);
      taper(p,'heavy barrel',[.165,y,0],[.462,y,0],.036,.039,handle);
      taper(p,'rounded barrel end',[.460,y,0],[.478,y,0],.039,.026,handle);
    }else taper(p,'handle',[-.48,y,0],[axe?.436:.32,y,0],.032,fat,handle);
    if(axe){
      taper(p,'paired metal shaft',[-.451,y,.038],[.401,y,.037],.021,.019,iron);
      for(const x of [-.37,-.08,.22])bevel(p,'paired-shaft coupling',[x-.026,.027,-.037,x+.027,.09,.062],.008,iron);
    }
    if(hammer) {
      bevel(p,'forged hammer cross head',[.254,.022,-.15,.421,.132,.144],.018,alloy(d));
      bevel(p,'polished hammer end',[.251,.017,-.172,.424,.137,-.131],.012,steel);
      if(id.includes('warhammer'))taper(p,'tapering rear point',[.329,y,.101],[.344,.079,.231],.039,id.endsWith('fake')?.014:.005,alloy(d));
      if(id==='mjolnir')bevel(p,'contrasting central hammer band',[.273,.011,-.057,.413,.135,.067],.018,steelP(0xb39a62));
    }else if(axe){
      cutShape(p,'joined sheet axe head',[[.258,-.018],[.427,-.022],[.459,.142],[.402,.213],[.273,.187],[.231,.102]],.041,iron,.052);
      cutShape(p,'highlighted bit edge',[[.459,.142],[.402,.213],[.273,.187],[.264,.165],[.39,.183],[.439,.133]],.009,steel,.088);
      if(id.endsWith('bolted')) for(const x of [.288,.355,.411])cyl(p,'raised fastener','y',[x,.094,.063],.014,.012,8,steel);
    }else if(mace){
      if(id.includes('pipe')){
        taper(p,'continuous metal shaft',[.29,y,0],[.466,y,0],.035,.036,iron);
        for(const x of [.299,.387,.440]) cyl(p,'ribbed coupling','x',[x,y,0],.076,.067,8,iron);
      }else bladeMace(p,id,d);
    }else if(plank){
      cutShape(p,'whittled plank',[[-.47,-.033],[-.252,-.041],[-.138,-.079],[.475,-.083],[.458,.079],[-.127,.083],[-.244,.037],[-.470,.033]],.069,wood,.026);
    }else if(id.includes('tonfa')){
      taper(p,'offset side handle',[-.17,y,0],[-.17,y,.183],.039,.033,handle);
    }
    if(id==='goedendag_bat'){
      cyl(p,'dark end cap','x',[.468,y,0],.043,.034,10,iron);
      taper(p,'terminal spike',[.48,y,0],[.640,y,0],.014,.002,steel);
    }else if(id.includes('goedendag')){
      taper(p,'terminal shaft',[.281,y,0],[.394,y,0],.048,.059,wood);
      cyl(p,'dark end cap','x',[.399,y,0],.069,.062,10,iron);
      taper(p,'terminal spike silhouette',[.418,y,0],[.533,y,0],.034,.003,steel);
    }
    if(id==='bwirebat'){
      // Barbed wire wound round the barrel.
      const at=(a,r)=>[.12+a/(Math.PI*2)*.058,y+Math.cos(a)*r,Math.sin(a)*r], turns=Math.PI*2*5.5, wire=[];
      for(let i=0;i<=44;i++) wire.push(at(turns*i/44,.041));
      path(p,'wound wire',wire,.0032,steel);
      for(let i=1;i<20;i++){
        const a=turns*i/20, [x,,]=at(a,0);
        for(const s of [-1,1]) taper(p,'barb',at(a,.041),[x+s*.012,...at(a+s*.18,.062).slice(1)],.0028,.001,steel);
      }
    }else if(bat&&/nail|spiked|studded|bolt/.test(id)){
      const nails=/nail|spiked/.test(id);
      for(let i=0;i<20;i++){
        const a=i*2.4, x=.10+i*.0175, r=.031+Math.min(1,(x-.10)/.08)*.004, c=Math.cos(a), s=Math.sin(a), out=r+(nails?.037:.017);
        taper(p,'stud or barb',[x,y+c*r*.8,s*r*.8],[x,y+c*out,s*out],nails?.004:.008,nails?.0015:.008,steel);
      }
    }else if(!axe&&/nail|spiked|studded|bolted|bolt|bwire/.test(id)){
      for(let i=0;i<9;i++){
        const x=.07+.043*i, z=i%2?.046:-.046;
        taper(p,'stud or barb',[x,.089,z],[x+.008,/nail|spiked/.test(id)?.164:.132,z*1.32],.009,.004,steel);
      }
    }
    return;
  }
  if(cane&&!/sword|hollow/.test(id)){
    path(p,'curved cane',[[-.43,y,.125],[-.495,y,.061],[-.466,y,0],[-.30,y,-.011],[.47,y,-.009]],.035,wood);
    return;
  }
  if(pike){
    if(/wood|pointy_stick|^javelin$|shaft_sharpened/.test(id)&&!/glaive|halberd|fletched/.test(id)){
      // The pole is its own point: whittled, or charred hard in a fire.
      const charred=/^spear_wood$|^javelin$/.test(id), long=id==='pointy_stick'?.13:.085;
      taper(p,'long haft',[-.49,y,0],[.49-long,y,0],.0195,.0205,wood);
      taper(p,'whittled point',[.489-long,y,0],[.492,y,0],.0205,.0015,charred?woodP(0x4a3a2c):woodP(0xc7a67a));
      if(charred)taper(p,'scorched pole end',[.455-long,y,0],[.490-long,y,0],.0212,.0212,woodP(0x6b4e35));
      return;
    }
    taper(p,'long haft',[-.485,y,0],[.364,y,0],.020,.021,haft);
    if(/_pipe|spear_rebar/.test(id)){
      for(const x of [-.27,-.05,.18,.35]) cyl(p,'visible joined collar','x',[x,y,0],.025,.042,8,iron);
    }
    if(id.includes('qiang')) for(const z of [-.041,.031])path(p,'red cloth tassel',[[.306,y,0],[.237,y+.015,z],[.163,y+.012,z*1.3]],.012,clothP(0x9d5b4f));
    if(id.includes('scythe')){
      cutShape(p,'curved war scythe silhouette',[[.220,-.027],[.392,-.054],[.488,-.020],[.555,.095],[.522,.181],
        [.476,.110],[.373,.058],[.234,.037]],.031,tempered,.053);
      cutShape(p,'luminous inner curve',[[.234,.028],[.376,.045],[.481,.100],[.527,.165],[.522,.184],[.476,.110],[.370,.061],[.234,.037]],.005,steel,.080);
      return;
    }
    if(/halberd|poleaxe|(^|_)ji$/.test(id)){
      cutShape(p,'projecting side bit',[[.27,-.021],[.399,-.016],[.437,.112],[.407,.193],[.237,.169],[.209,.111]],.038,alloy(d),.054);
      cutShape(p,'side bit contrast',[[.437,.112],[.407,.193],[.237,.169],[.230,.145],[.399,.169],[.419,.108]],.005,steel,.089);
      if(id==='poleaxe')bevel(p,'small hammer back',[.263,.042,-.135,.364,.106,-.009],.010,iron);
    }
    if(/aztec_spear/.test(id)){
      cutShape(p,'wooden oar head',oval(.374,0,.151,.075,12),.035,wood,.051);
      for(const sign of [-1,1]) for(let i=0;i<6;i++){
        const x=.272+i*.041,z=sign*(.047+Math.sin(i*Math.PI/5)*.025);
        cutShape(p,'inset oar edge fragment',[[x,z*.71],[x+.032,z*.66],[x+.035,z*1.30],[x+.003,z*1.27]],.027,alloy(d),.053);
      }
      return;
    }
    const thin=/pointy|rebar|pipe|shaft|qiang|goedendag|^javelin$/.test(id);
    const width=thin?.025:/glaive|ixwa/.test(id)?.079:.040;
    bladed(p,d,thin?.327:.254,width,thin?'needle':id.includes('glaive')?'saber':'leaf');
    if(id.includes('fletched')) for(const z of [-.05,.05]){
      cutShape(p,'rear fletching',[[-.42,0],[-.345,z],[-.25,z*.85],[-.286,0]],.015,clothP(0x8b735f),.060);
    }
    return;
  }
  const fencing=id.includes('fencing');
  const start=short?-.024:fencing?-.27:-.195;
  const width=short?.064:fencing?.016:id.includes('large')?.087:.063;
  taper(p,'hand grip',[-.481,y,0],[start+.013,y,0],short?.046:.032,.028,fencing?rubber:wood);
  if(fencing){
    cyl(p,'low domed fencing bell guard','x',[start-.033,y,0],.103,.033,14,steel);
    if(id.includes('sabre'))path(p,'rounded knuckle bow',[[start-.048,y,.083],[-.371,y,.095],[-.470,y,.052],[-.473,y,0]],.010,iron);
  }else if(!toothed&&!scrapSword) taper(p,'small guard',[start-.016,y,-width*1.44],[start-.016,y,width*1.44],.021,.020,iron);
  bladed(p,d,start,width,toothed?'toothed':scrapSword?'scrapSword':fencing?(id.includes('sabre')?'saber':'needle'):'leaf');
  if(fencing&&!id.endsWith('sharpened'))blob(p,'blunted fencing tip',[.017,.009,.009],[.488,y,id.includes('sabre')?-.074:0],tempered,{},3,7);
}

function bladeMace(p,id,d){
  blob(p,'rounded weighted head',[.138,.084,.105],[.343,.085,0],alloy(d),{},4,9);
  if(id==='mace_trench')for(const z of [-.089,.089])taper(p,'raised iron rib',[.265,.093,z*.68],[.416,.093,z],.015,.012,steel);
  if(id==='mace_simple') for(const x of [.266,.308])cyl(p,'binding on head','x',[x,.085,0],.086,.020,10,hide);
}

function longTool(p,{id}) {
  if(/whip|crop/.test(id)){
    taper(p,'wrapped grip',[-.46,.043,0],[-.22,.043,0],.041,.026,leather);
    const crop=id==='riding_crop';
    path(p,'flexed shaft',[[-.23,.041,0],[.03,.046,.005],[.24,.052,.043],[crop?.38:.47,.024,crop?.115:.154]],.015,iron);
    if(crop)cutShape(p,'flattened leather popper',[[.345,.088],[.457,.097],[.483,.150],[.452,.181],[.36,.149]],.022,leather,.018);
    return;
  }
  const hot=id.includes('hotstick');
  taper(p,'insulated long shaft',[-.46,.060,0],[.409,.060,0],.028,.023,hot?plasticP(0xc18945):wood);
  taper(p,'lower grip',[-.458,.060,0],[-.263,.060,0],.033,.030,rubber);
  path(p,'hooked metal end',[[.377,.059,0],[.481,.060,.003],[.475,.061,.106],[.411,.061,.112]],.018,steel);
}
function net(p,{id}) {
  const folded=id==='butterfly_net_collapsible';
  const makeshift=id.endsWith('makeshift');
  if(folded){
    for(const z of [-.072,.073]){
      path(p,'collapsed aluminum loop section',[[-.33,.075,z],[-.21,.089,z],[-.021,.093,z*.67],[.25,.097,z*.88],[.385,.081,z*.45]],.018,steel);
    }
    blob(p,'bunched canvas net pocket',[.249,.068,.125],[.017,.072,0],clothP(0x9d9f83),{},4,9);
    taper(p,'telescoping handle with grip',[-.445,.068,0],[.173,.069,0],.032,.022,iron);
    return;
  }
  const rim=oval(.19,0,.239,.242,14);
  const outside=oval(.19,0,.256,.259,14);
  cutShape(p,'net hoop',outside,.024,makeshift?wood:steel,.126,[rim]);
  const cloth=clothP(0x9d9f83);
  const pouch=rim.map(([x,z])=>[.19+(x-.19)*.77,z*.77]);
  cutShape(p,'hanging canvas pouch',pouch,.029,cloth,.015);
  for(const i of [0,3,6,9,12]) {
    const [x,z]=rim[i];
    taper(p,'visible canvas fold',[x,.13,z],[.19+(x-.19)*.7,.042,z*.7],.016,.013,cloth);
  }
  taper(p,'net handle',[-.48,.099,0],[.025,.133,0],.031,.022,makeshift?wood:iron);
}

function barding(p,d) {
  const {id}=d;
  const canine=id.includes('dog')||id==='kevlar_harness';
  const finish=id.includes('kevlar')?clothP(canine?0x4e6688:0x807c54):id.includes('rubber')?plasticP(0x526b56):leather;
  const horse=id.endsWith('horse');
  const mail=id.includes('chainmail');
  const panelFinish=id.includes('bone')?bone:alloy(d);
  const perimeter=canine?[[-.403,-.105],[-.233,-.263],[.064,-.256],[.378,-.167],[.40,.108],[.133,.231],[-.223,.252],[-.413,.100]]:
    [[-.405,-.241],[-.276,-.373],[.164,-.355],[.414,-.206],[.321,0],[.413,.211],[.167,.355],[-.291,.365],[-.413,.23],[-.376,0]];
  const openings=canine?[[[-.29,-.067],[-.188,-.146],[-.055,-.142],[-.051,.131],[-.194,.139],[-.293,.067]]]:[];
  cutShape(p,canine?'open chest harness':'folded body barding',perimeter,canine?.049:.083,finish,.031,openings);
  for(const z of canine?[-.147,.147]:[-.207,.207]){
    if(mail){
      for(let row=0;row<3;row++) for(let col=0;col<(canine?5:8);col++){
        const x=(canine?-.022:-.291)+col*.070+(row%2)*.023;
        const zz=z+(row-1)*.048;
        cutShape(p,'interleaved mail ring',oval(x,zz,.036,.027,7),.016,panelFinish,.102+row*.003,[oval(x,zz,.022,.014,7)]);
      }
    }else if(!/rubber|kevlar|leather_/.test(id)){
      for(const x of canine?[.087,.223]:[-.258,-.076,.102,.251]){
        bevel(p,'contoured armor plate',[x-.077,.093,z-.077,x+.064,.147,z+.073],.017,panelFinish);
      }
    }
    if(id.includes('leather_'))top(p,'light saddle stitching',[-.226,z-.039,.232,z+.038],.116,clothP(0x956c4f));
  }
  const span=canine?.222:.319;
  for(const x of [-.304,.28]){
    taper(p,'thick buckle strap',[x,.087,-span],[x,.127,span],.022,.020,leather);
    bevel(p,'metal buckle',[x-.047,.107,-span-.011,x+.047,.142,-span+.061],.009,steel);
  }
  if(horse&&!/rubber|kevlar/.test(id)){
    bevel(p,'folded neck guard',[.28,.064,-.085,.427,.16,.094],.019,mail?iron:panelFinish);
  }
  if(id==='leatherbone_harness_dog'){
    blob(p,'small bone skull headpiece', [.106,.049,.088],[-.281,.082,.026],bone,{},3,9);
  }
}

const wreckAliases={
  crows_m240:'bot_crows_m240', turret_rifle:'bot_rifleturret', turret_bmg:'bot_antimateriel',
  secubot_balthazar:'bot_secubot', turret_rifle_balthazar:'bot_rifleturret', turret_artisans:'bot_turret',
  nursebot_defective:'bot_nursebot', nl_surgicalbot_1_1:'bot_nl_surgicalbot',
  nl_surgicalbot_assist:'bot_nl_surgicalbot', robofac_prototype:'bot_prototype_cyborg',
  robofac_laserturret_mk1:'bot_turret',
};
export function wreckBase(id) {
  const suffix=id.replace(/^broken_/,'');
  return wreckAliases[suffix]??'bot_'+suffix;
}
function wreck(p,d) {
  const suffix=d.id.replace(/^broken_/,'');
  const id=wreckBase(d.id);
  const build=DRONE_BUILDERS[id.toLowerCase()]??ROBOT_BUILDERS[id];
  if(build){
    build(p,{...d,id:id.toLowerCase(),wrecked:true});
    const blade=p.blocks.find(b=>/stationary propeller blade/.test(b.name));
    const missingPart=p.blocks.find(b=>/parking foot|parked finger|radio antenna|recessed sensor fascia/.test(b.name));
    p.blocks=p.blocks.filter(b=>b!==blade&&b!==missingPart);
    for(const [i,b] of p.blocks.entries()){
      const body=/shell|body|housing|chassis|fairing|ring|cloak|armor/.test(b.name);
      if(!body)continue;
      b.paint=layers(b.paint,(ctx,x,y,w,h)=>{
        if(w<5||h<5)return;
        ctx.fillStyle='rgba(42,34,29,.44)';
        const pinch=.15+((d.key+i)%5)*.095;
        ctx.beginPath();
        ctx.moveTo(x+w*pinch,y+h*.12);
        ctx.lineTo(x+w*.82,y+h*.18);
        ctx.lineTo(x+w*.69,y+h*.29);
        ctx.lineTo(x+w*.74,y+h*.44);
        ctx.lineTo(x+w*.52,y+h*.37);
        ctx.lineTo(x+w*(pinch+.06),y+h*.58);
        ctx.closePath();
        ctx.fill();
      });
    }
    return;
  }
  if(suffix==='kord'){
    const sections=[[-.443,-.201],[-.144,.08],[.139,.458]];
    for(const [i,[a,b]] of sections.entries()){
      taper(p,'severed exterior section',[a,.071,i*.064-.05],[b,.078,i*.064-.05],i===2?.026:.056,.033,iron);
      bevel(p,'dull cut face',[b-.016,.045,i*.064-.083,b+.008,.111,i*.064-.013],.006,steel);
    }
    return;
  }
  if(/mech|exodii_quad|wells_machine$|quadraphract$/.test(suffix)){
    const alien=/wells|yrax|exodii/.test(suffix);
    const quad=/quad/.test(suffix);
    const plate=steelP(alien?0x9f8955:suffix.includes('lifter')?0xb28c57:suffix.includes('recon')?0x68878a:0x7e805c);
    bevel(p,'slumped armored core',[-.20,.038,-.237,.199,.290,.211],.040,plate);
    bevel(p,'open cockpit or service frame',[-.116,.249,-.178,.143,.303,.046],.019,ash);
    for(const side of [-1,1]){
      for(const z of quad?[-.154,.139]:[-.124]){
        const x=side*.155;
        taper(p,'slumped mechanical upper link',[x,.15,z],[side*.303,.082,z-.073],.063,.055,plate);
        taper(p,'detached mechanical lower link',[side*.328,.069,z-.071],[side*.425,.061,z+.108],.042,.033,iron);
      }
      if(!quad) taper(p,'folded manipulator',[side*.157,.176,.128],[side*.33,.056,.249],.057,.039,plate);
    }
    return;
  }
  const leg=/leg|stilt/.test(suffix);
  const head=/head|worker/.test(suffix);
  const balloon=suffix.includes('sniper_drone');
  const shell=plasticP(head?0x768788:/exodii|yrax/.test(suffix)?0x8b805f:0x6c7470);
  if(leg){
    taper(p,'broken segmented upper link',[-.42,.15,-.134],[-.072,.094,0],.087,.074,shell);
    cyl(p,'hinge stuck open','y',[-.08,.116,0],.115,.153,10,iron);
    taper(p,'lower broken link',[-.071,.092,0],[.395,.062,.141],.069,.042,iron);
    return;
  }
  const footprint=[[-.37,-.24],[-.19,-.32],[.20,-.26],[.39,-.103],[.347,.181],[.121,.277],[-.352,.204]];
  cutShape(p,'battered lower shell',footprint,.14,iron,.039);
  hull(p,'broken shell panels',[
    ...footprint.map(([x,z])=>V(x,.16,z)), V(-.28,.297,-.151),V(.134,.302,-.184),V(.261,.276,.102),V(-.274,.309,.110),
  ],shell);
  bevel(p,'cracked black recess',[-.177,.268,-.11,.16,.312,.077],.014,ash);
  for(const i of [-1,0,1]){
    const z=i*.036;
    path(p,'loose wire',[[.074,.316,z],[.176,.319,z+.015],[.25,.211,z+.024],[.34,.104,z+.046]],.011,i===0?plasticP(0xa26a4c):rubber);
  }
  if(balloon) crumple(p,'shredded balloon skin',.271,.207,.079,clothP(0x7a7464),d.key);
  else if(head)cyl(p,'broken optical socket','x',[.39,.156,.026],.068,.023,11,ash);
  else for(const z of [-.271,.262])taper(p,'detached hinge link',[-.319,.07,z],[.322,.073,z*.93],.065,.049,iron);
}

export const miscConstructed = { melee, longTool, net, barding, wreck };
