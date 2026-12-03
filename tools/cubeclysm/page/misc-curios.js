import { V, bevel, clothP, cyl, fill, flat, hull, label, path, plasticP, rubber, shade, steelP, top, tube } from './common-loot-kit.js';
import { blob, coil, crumple, denimP, lump, paperP, stoneP, woodP } from './item-kit.js';
import { cutShape, oval, profile } from './item-workshop-kit.js';

const iron=steelP(0x596261);
const steel=steelP(0x909c9c);
const wood=woodP(0x9b734e);
const paperPaint=paperP(0xd4c6a5);
const bone=plasticP(0xc8bba0);
const dark=flat(0x383936);
const obsidian=plasticP(0x363e4f);
const bruise=plasticP(0x8b666a);

function rod(p,name,a,b,r,paint,tip=r*.76){
  tube(p,name,V(...a),V(...b),r,tip,7,paint);
}

function boxArtwork(id,en,key,color) {
  const historic=/alquerque|senet|hnefatafl|latrunculi/.test(id);
  const terrain=/agricola|viticulture|soyang|arle|merc|spirit|nemo/.test(id);
  const campaign=/ambush|warhammer|ranger|openfire/.test(id);
  return (c,x,y,w,h)=>{
    label(color,en,key)(c,x,y,w,h);
    const accent=historic?0xbd9e76:campaign?0xa5a995:terrain?0xa8b99b:0xc0a895;
    const base=shade(color,.68);
    const xx=x+w*.49, yy=y+h*.49, ww=w*.44, hh=h*.42;
    fill(c,xx,yy,ww,hh,base);
    if(historic){
      for(let i=0;i<6;i++)for(let j=0;j<3;j++){
        if((i+j)%2===0)fill(c,xx+i*ww/6,yy+j*hh/3,ww/6,hh/3,accent);
      }
    }else if(campaign){
      for(let i=0;i<4;i++){
        const t=(key+i*7)%8;
        fill(c,xx+(i*.20+.05)*ww,yy+(t*.042+.12)*hh,ww*.14,hh*.52,accent);
      }
    }else{
      for(let i=0;i<6;i++){
        const t=(key+i*13)%9;
        fill(c,xx+i*ww/6,yy+(t*.058+.15)*hh,ww/6,hh*(.85-t*.058),accent);
      }
    }
  };
}

function board(p,d) {
  const {id,key,color,en}=d;
  if(id==='makeshift_dominoes'){
    bevel(p,'small cardboard storage box',[-.396,.012,-.239,.321,.077,.304],.012,paperPaint);
    for(let i=0;i<7;i++){
      const g=p.group('cardboard domino',{at:[(i%4-1.5)*.196,.066,(Math.floor(i/4)-.5)*.295],rotY:(i%3-1)*.16});
      bevel(p,'rough tile',[-.080,0,-.133,.080,.027,.133],.005,paperPaint,{parent:g});
      top(p,'penciled pips',[-.068,-.119,.068,.119],.028,(c,x,y,w,h)=>{
        fill(c,x,y,w,h,0xb3a786);
        fill(c,x,y+h*.49,w,1,0x4f463c);
        for(let j=0;j<2+i%4;j++)fill(c,x+w*(.18+j%2*.43),y+h*(.12+Math.floor(j/2)*.26),2,2,0x4f463c);
      },{parent:g});
    }
    return;
  }
  const ancient=/alquerque|chinese_checkers|hnefatafl|latrunculi|senet|small_checkboard/.test(id);
  const open=/makeshift_checkers|tic_tac|small_checkboard|chinese_checkers/.test(id);
  const thin=/makeshift_checkers|tic_tac/.test(id);
  const y=thin?.019:ancient?.108:.119+(key%7)*.008;
  const commercial = {
    agricola:0x7e8861, viticulture:0x8e5d63, gloomhaven:0x574e60, scythe_game:0x827661,
    terraforming_mercury:0x9d6a58, le_havre:0x5d7f92, spirit_island:0x6f897d, nemo:0x4f646e,
    pandemic:0x626b83, fields_of_arle:0x9e8c65, soyang:0x9a7c68, knight_mage:0x687c73,
  }[id]??color;
  const box=ancient?wood:thin?paperPaint:paperP(shade(commercial,.85));
  bevel(p,'game box or board',[-.411,.006,-.313,.411,y,.313],thin?.005:.014,box);
  if(!open){
    p.box('lid seam',[-.413,y*.74,-.314,.413,y*.80,.314],flat(shade(color,.57)));
    top(p,'original printed lid',[-.394,-.297,.394,.297],y+.001,boxArtwork(id,en,key,ancient?color:commercial));
    return;
  }
  top(p,'painted play grid',[-.349,-.265,.349,.265],y+.001,(c,x,z,w,h)=>{
    if(id==='chinese_checkers'){
      fill(c,x,z,w,h,0xb1936e);
      const starRows=[1,2,3,4,13,12,11,10,9,10,11,12,13,4,3,2,1];
      c.fillStyle='#725744';
      for(const [r,count] of starRows.entries())for(let a=0;a<count;a++){
        c.fillRect(x+w*(.5+(a-(count-1)/2)*.065),z+h*(.057+r*.054),Math.max(1,w*.018),Math.max(1,h*.018));
      }
    }else if(id==='tic_tac'){
      fill(c,x,z,w,h,0xcbbea1);
      c.fillStyle='#575448';
      for(const f of [.33,.66]){c.fillRect(x+w*f,z+h*.1,1,h*.8);c.fillRect(x+w*.1,z+h*f,w*.8,1);}
    }else for(let a=0;a<8;a++)for(let b=0;b<8;b++){
      c.fillStyle=(a+b)%2?'#74604e':'#c1ab88';
      c.fillRect(x+a*w/8,z+b*h/8,w/8,h/8);
    }
  });
  if(!thin) for(const [x,z] of [[-.22,-.21],[-.112,-.21],[.112,.21],[.22,.21]]){
    cyl(p,'colored game counter','y',[x,y+.017,z],.028,.027,8,plasticP(x<0?0x8e624b:0x728d8d));
  }
}

function skull(p,{id,key}) {
  const animal=id.slice(6);
  const beak=/beaver|rodent|rabbit|opossum/.test(animal);
  const hoof=/bovine|moose|equine|goat|cervine|llama|sheep/.test(animal);
  const human=animal.includes('human');
  const cat=/feline|cougar/.test(animal);
  const flatFace=human||cat;
  const broad=/bear|raccoon|pig/.test(animal);
  const width=human?.255:hoof?.195:cat||broad?.261:.214;
  const muzzle=human?.139:hoof?.129:cat?.112:broad?.164:.129;
  const reach=flatFace?.249:hoof?.463:beak?.309:broad?.372:.424;
  const shadeBone=id.includes('tainted')?stoneP(0xa3a188):bone;
  blob(p,'domed cranium',[width,.179,.233],[0,.218,.059],shadeBone,{},5,11);
  blob(p,'tapered bone muzzle',[muzzle,.081,reach*.54],[0,.104,-reach*.57],shadeBone,{},4,9);
  for(const x of [-1,1]){
    rod(p,'cheek arch',[x*width*.85,.120,.047],[x*muzzle*.84,.091,-reach*.76],.035,shadeBone);
    // Paint the orbital opening on its bone rim so a dark sphere does not sit outside the skull.
    const eyeX=x*width*.80, eyeZ=-reach*.25;
    const parent=p.group('orbital bone and inset',{at:[eyeX,.229,eyeZ],rotZ:-x*.63,rotX:.27});
    cutShape(p,'orbital rim',oval(0,0,.074,.085,10),.021,shadeBone,-.009,[oval(0,0,.049,.058,9)],{parent});
    cutShape(p,'shadow inside orbit',oval(0,0,.050,.060,9),.009,dark,-.012,[],{parent});
    for(let i=0;i<4;i++){
      const z=-reach+.017+i*.035;
      rod(p,'worn tooth',[x*muzzle*.67,.118,z],[x*muzzle*.69,.055,z-.004],.015,shadeBone,.010);
    }
  }
  if(human||animal.includes('triclopean'))blob(p,'brow cavity',[.041,.032,.040],
    [0,animal.includes('triclopean')?.317:.190,-.142],dark,{},3,7);
  if(animal.includes('spideer')) for(const s of [-1,1])for(const [x,y,z] of [[.062,.375,.044],[.13,.352,.074],[.10,.331,-.095]]){
    blob(p,'extra orbital socket',[.032,.024,.035],[s*x,y,z],dark,{},3,7);
  }
  if(beak)for(const x of [-.033,.033])rod(p,'large incisor',[x,.103,-reach*.99],[x,.047,-reach*1.10],.022,shadeBone,.016);
  if(/bovine|tusked|spideer|cervine|goat|sheep/.test(animal))for(const x of [-1,1]){
    path(p,'diverging bone growth',[[x*.143,.224,.127],[x*.23,.244,.161],[x*.33,.278,.133],[x*.39,.31,.052]],.026,shadeBone);
  }
}

function plant(p,d) {
  const {id,key}=d;
  if(/bark$/.test(id)){
    const paint=woodP(id.includes('birch')?0xbcb3a0:0x846c56);
    cutShape(p,'peeled bark sheet',[[-.44,-.19],[.108,-.245],[.45,-.14],[.401,.175],[.129,.229],[-.40,.169]],.027,paint,.034);
    for(const z of [-.125,-.022,.089]) path(p,'curled grain',[[-.404,.065,z],[-.14,.065,z+.021],[.32,.069,z+.027],[.413,.088,z-.008]],.010,paint);
    return;
  }
  if(/cotton|plant_sac/.test(id)){
    const soft=clothP(id==='plant_sac'?0x92976c:0xded8c2);
    for(const z of [-.15,0,.14])blob(p,'fibrous seed lobe',[.181,.119,.152],[z*.35,.146,z],soft,{},4,9);
    rod(p,'small woody stalk',[.013,.092,.008],[.344,.06,.121],.033,wood);
    return;
  }
  if(id==='sassafras_root'){
    const color=woodP(0x997e58);
    path(p,'uneven branching root',[[-.406,.064,.061],[-.248,.096,-.026],[-.11,.088,.022],[.114,.094,-.086],[.389,.045,-.056]],.04,color);
    for(const [x,z] of [[-.229,.176],[-.041,-.16],[.157,.159],[.309,.103]]){
      rod(p,'tapering rootlet',[x,.079,-.026],[x+.103,.034,z],.023,color,.007);
    }
    return;
  }
  if(id==='biollante_bud'){
    const green=clothP(0x677651),purple=plasticP(0x80608a);
    rod(p,'short thick stem',[-.398,.035,-.031],[.020,.137,0],.041,green);
    blob(p,'tightly closed purple bud',[.244,.170,.160],[.144,.172,.018],purple,{},4,11);
    for(const z of [-.105,0,.102])path(p,'closed sepal',[[-.087,.135,z*.51],[.043,.235,z],[.217,.291,z*.625],[.331,.186,z*.41]],.027,green);
    return;
  }
  if(/seaweed|leaves|tobacco/.test(id)) {
    const paint=clothP(id.includes('seaweed')?0x606849:id==='alien_leaves'?0x807297:id.includes('root')?0x967550:0x8c8d52);
    const stems=id.endsWith('pile')?7:4;
    for(let i=0;i<stems;i++){
      const x=-.24+i*(.48/(stems-1)), z=((key+i*57)%11-5)*.025;
      const sway=(i%2?-.094:.077);
      const leaf=[[-.018,-.25],[.038,-.173],[.102,-.108],[.097,.041],[.056,.181],[.003,.249],[-.057,.147],[-.093,.016],[-.069,-.112]];
      const parent=p.group('curled leaf',{at:[x,.024+i*.011,z],rotY:sway*4});
      cutShape(p,'wavy leaf margin',leaf,.019,paint,0,[],{parent});
      if(!id.includes('seaweed'))path(p,'leaf midrib',[[0,.02,-.239],[.006,.024,-.069],[.001,.021,.107],[.009,.02,.228]],.006,wood,{parent});
    }
    return;
  }
  const yellow=/sunflower|spurge/.test(id);
  const purple=/lotus|biollante/.test(id);
  const petal=clothP(yellow?0xc7a849:purple?0xaa7e9c:0xcec7a6);
  const leaf=clothP(id==='bouquet'?0x807856:0x718451);
  const centers=id==='sunflower'||id==='lotus'||id==='biollante_bud'?[[.135,.142,0]]:
    [[-.03,.112,-.194],[.117,.129,.02],[.205,.108,.198]];
  for(const [x,y,z] of centers){
    rod(p,'dry green stalk',[-.39,.052,.019],[x,y,z],.016,leaf);
    const radius=centers.length===1?.18:.081;
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      blob(p,'petal',[radius*.43,.022,radius*.35],[x+Math.cos(a)*radius*.70,y,z+Math.sin(a)*radius*.70],petal,{},3,7);
    }
    cyl(p,'flower center','y',[x,y+.011,z],radius*.40,.033,10,wood);
  }
}

function organic(p,d){
  const {id,key}=d;
  if(id.startsWith('blood')){
    crumple(p,'stained uneven spill',.38,.243,.017,plasticP(id.includes('mi-go')?0x77516a:0x88514e),key);
    return;
  }
  if(/^(arm|leg|fetus)|bone_mi-go/.test(id)){
    const paint=plasticP(id.includes('zed')?0x827f6c:id.includes('mi-go')?0xb7a994:0xa98b78);
    if(id==='bone_mi-go'){
      rod(p,'pale bone shaft',[-.33,.084,-.057],[.318,.071,.033],.043,paint);
      for(const x of [-.316,.306])blob(p,'wide joint end',[.095,.068,.091],[x,.084,x*.11],paint,{},3,9);
    }else if(id==='fetus'){
      blob(p,'curled specimen body',[.173,.122,.115],[.031,.139,.039],paint,{},4,10);
      blob(p,'rounded head silhouette',[.106,.107,.096],[-.129,.153,-.031],paint,{},4,10);
      path(p,'tucked silhouette',[[.104,.117,.082],[.143,.063,.017],[.077,.059,-.087]],.047,paint);
    }else{
      const leg=id.startsWith('leg');
      const joint=[-.04,.080,.021], heel=[.294,.068,-.079];
      rod(p,leg?'upper leg silhouette':'upper arm silhouette',[-.446,.101,.033],joint,leg?.102:.073,paint,.060);
      rod(p,leg?'lower leg silhouette':'forearm silhouette',joint,heel,leg?.067:.057,paint,.041);
      blob(p,leg?'rounded foot':'rounded palm',[leg?.102:.071,.046,leg?.066:.054],[.353,.059,leg?-.107:-.086],paint,{},4,10);
      if(!leg)for(const z of [-.118,-.092,-.069,-.045])rod(p,'finger contour',[.350,.056,z],[.419,.049,z+.009],.011,paint);
    }
    return;
  }
  if(/goop|slime/.test(id)){
    const paint=plasticP(id==='slime_scrap'?0x7b9361:0x776b5a);
    for(const [x,z,r] of [[0,0,.191],[-.17,-.062,.155],[.174,.072,.169],[.032,-.103,.092]]){
      blob(p,'irregular soft lobe',[r,r*.49,r*.85],[x,r*.43+.012,z],paint,{},4,11);
    }
    return;
  }
  const slurry=/fat|marrow/.test(id);
  const dough=/dough|koji/.test(id);
  const paint=plasticP(dough?0xa8966f:slurry?0x879063:/veggy|frond|bark/.test(id)?0x848759:0x916a63);
  lump(p,dough?'irregular fermentation block':'organic clumps',[.37,slurry?.054:.122,.239],paint,key,{},[0,slurry?.056:.116,0]);
  if(dough&&id.endsWith('active'))bevel(p,'paper wrapped corner',[-.374,.028,-.214,.102,.199,.188],.039,paperPaint);
  if(dough&&id.endsWith('done'))for(const [x,z] of [[-.17,.07],[.04,.1],[.146,-.09]])blob(p,'pale patch',[.077,.027,.052],[x,.197,z],clothP(0xb2b29a),{},3,7);
}
function cloth(p,d){
  const {id,color,key}=d;
  const fabric={
    scrap_carpet:0x947459,scrap_denim:0x587187,scrap_faux_fur:0xaa987a,scrap_fur:0x827766,
    scrap_kevlar:0x6a7660,scrap_neoprene:0x4d6467,scrap_nomex:0xb6a85f,tainted_kevlar:0x756e5a,tainted_nomex:0x8a7954,
  }[id]??color;
  const paint=id.includes('denim')?denimP(fabric):clothP(id.includes('leather')?0x8f6e51:fabric);
  if(/pillow/.test(id)){
    const wide=id==='bodypillow';
    if(wide){
      rod(p,'rolled body pillow',[-.34,.143,0],[.343,.144,0],.141,paint,.158);
      for(const x of [-.35,.351]) cyl(p,'exposed rolled cloth seam','x',[x,.143,0],.119,.025,12,clothP(0xc8ba9c));
      for(const x of [-.20,.19])cyl(p,'cloth tie across roll','x',[x,.143,0],.149,.027,12,clothP(0x817e72));
      top(p,'folded printed fabric hint',[-.115,-.061,.117,.063],.298,label(0x9f8281,'',key));
    }else{
      blob(p,'stuffed soft cushion',[.45,.134,.252],[0,.115,0],paint,{},4,12);
      path(p,'edge seam',[[-.37,.098,-.139],[.025,.096,-.172],[.39,.098,-.135]],.008,clothP(shade(color,.79)));
    }
    return;
  }
  if(/tent|shelter|parachute/.test(id)){
    blob(p,'folded textile bundle',[.413,.182,.235],[0,.182,0],paint,{},4,10);
    for(const x of [-.229,.218])path(p,'webbing strap',[[x,.064,-.171],[x,.223,-.204],[x,.329,-.105],[x,.331,.113],[x,.198,.210],[x,.06,.171]],.026,rubber);
    if(!id.includes('parachute'))rod(p,'loose folded support',[-.436,.057,-.244],[.387,.056,-.278],.022,iron);
    return;
  }
  for(let i=0;i<3;i++){
    const x=(i-1)*.083,z=(i-1)*.078;
    cutShape(p,'torn textile offcut',[[x-.35,z-.133],[x-.108,z-.154],[x+.30,z-.123],[x+.27,z-.026],[x+.31,z+.105],[x-.272,z+.147],[x-.327,z+.101]],.030,paint,.016+i*.032);
  }
}

function paper(p,d) {
  const {id,color,en,key}=d;
  const slide=id.startsWith('microscope');
  if(id==='fema_data'){
    bevel(p,'portable external drive case',[-.38,.018,-.25,.38,.145,.25],.026,plasticP(0x5d686c));
    bevel(p,'brushed drive front',[-.359,.115,-.228,.358,.151,.228],.009,steel);
    p.box('recessed cable port',[-.075,.04,-.251,.065,.093,-.246],dark);
    top(p,'inventory mark',[-.24,-.132,.23,.137],.153,label(0x657683,'DATA',key));
    return;
  }
  const digital=id==='robofac_test_data';
  const photo=id==='polaroid_photo';
  const w=photo?.31:.419;
  const h=slide?.018:digital?.058:.039;
  bevel(p,slide?'specimen slide':photo?'white photo border':digital?'data card':'paper stack',[-w,.006,-.263,w,h,.263],.005,
    slide?plasticP(0xa2bcbd):digital?plasticP(0x6e8286):paperPaint);
  if(slide){
    blob(p,'sample under slip',[.12,.019,.102],[0,.022,.005],plasticP(id.endsWith('soil')?0x776751:0x8b9b80),{},3,10);
  }else if(photo){
    top(p,'faded snapshot',[-.256,-.213,.256,.159],h+.001,(c,x,y,w,h)=>{
      fill(c,x,y,w,h,0x9a947d);
      fill(c,x+w*.4,y+h*.27,w*.22,h*.53,0x75655f);
      fill(c,x+w*.44,y+h*.13,w*.13,h*.16,0xa38571);
      fill(c,x+w*.423,y+h*.12,w*.18,h*.041,0x544a41);fill(c,x+w*.45,y+h*.078,w*.109,h*.044,0x544a41);
      fill(c,x+w*.41,y+h*.63,w*.08,h*.28,0x4c585c);fill(c,x+w*.52,y+h*.63,w*.09,h*.29,0x4c585c);
    });
  }else if(id.startsWith('godcotrader')){
    const dirty=id.endsWith('dirty');
    for(const [x,z,y] of [[-.039,-.012,.041],[.018,.009,.057],[.045,-.010,.070]]) {
      bevel(p,'stack of accounting pages',[x-.36,y,z-.222,x+.36,y+.012,z+.222],.004,paperPaint);
    }
    top(p,'accounting ledger grid',[-.277,-.174,.347,.151],.084,(c,x,y,w,h)=>{
      fill(c,x,y,w,h,dirty?0xbbae89:0xd8cbb0);
      fill(c,x+w*.04,y+h*.07,w*.92,h*.09,0x8b7c64);
      for(let i=0;i<7;i++)fill(c,x+w*.07,y+h*(.22+i*.10),w*.86,1,0x9e937d);
      for(const f of [.49,.71])fill(c,x+w*f,y+h*.18,1,h*.76,0x8b7c64);
      if(dirty)fill(c,x+w*.72,y+h*.68,w*.18,h*.07,0x956a58);
    });
  }else top(p,'contact and data decal',[-.361,-.203,.36,.20],h+.001,label(color,digital?'DATA':en,key));
}

function glassArt(p,d) {
  const {id,key}=d;
  if(id==='black_glass_shard'){
    cutShape(p,'sharp irregular glass shard',[[-.43,-.171],[.09,-.28],[.44,-.10],[.22,.257],[-.076,.189],[-.322,.103]],.032,obsidian,.026);
  }else if(id==='glass_book'){
    bevel(p,'broken glass cover',[-.37,.013,-.29,.369,.122,.282],.023,obsidian);
    bevel(p,'collapsed spine',[-.39,.021,-.237,-.308,.155,.261],.016,plasticP(0x56596b));
    cutShape(p,'shattered corner',[[.258,.113],[.388,.165],[.392,.263],[.223,.258]],.028,plasticP(0x7b7582),.126);
  }else if(id==='glass_boat'){
    cutShape(p,'old hollow ship hull',[[-.41,.03],[-.249,-.141],[.245,-.132],[.42,0],[.25,.132],[-.24,.143]],.088,obsidian,.023,[oval(.087,0,.122,.077,8)]);
    rod(p,'broken mast',[-.089,.084,0],[-.008,.399,.076],.028,obsidian);
    hull(p,'glass remnant of a sail',[V(-.095,.130,.019),V(-.002,.374,.108),V(.221,.154,.094),V(-.046,.166,.174)],plasticP(0x646d82));
  }else if(id==='glass_apple'){
    blob(p,'slumped glass fruit',[.315,.254,.277],[0,.254,0],obsidian,{},5,11);
    blob(p,'discolored lobe',[.139,.106,.142],[.198,.138,.07],plasticP(0x66586e),{},3,8);
    rod(p,'bent glass stem',[0,.43,0],[-.055,.571,.064],.026,obsidian);
  }else{
    const eye=id==='petrified_eye';
    const paint=eye?plasticP(0xa0a090):plasticP(id==='ephemeral_gem'?0x292b3b:0x5e6b83);
    if(eye)blob(p,'rounded petrified eyeball',[.359,.266,.312],[0,.267,0],paint,{},5,12);
    else lump(p,'faceted globule',[.353,.270,.306],paint,key,{},[0,.264,0]);
    if(eye){
      cyl(p,'cross pupil base','y',[0,.526,0],.091,.012,12,plasticP(0x48504b));
      p.box('cross pupil',[-.120,.523,-.019,.120,.538,.019],dark);
      p.box('cross pupil',[-.019,.523,-.12,.019,.539,.12],dark);
    } else if(id==='egg_void_spider')blob(p,'inner facet highlight',[.117,.068,.104],[-.041,.46,-.058],plasticP(0x8b9caa),{},3,8);
  }
}
function relic(p,d){
  const {id,key}=d;
  const paint=steelP(id==='bot_yrax_triakis'?0xb09a63:0x87959c);
  if(id.includes('orb')){
    const shade=id.startsWith('abyss')?0x7f6698:0x6993a0;
    blob(p,'strange faceted orb',[.328,.327,.328],[0,.34,0],plasticP(shade),{},5,12);
    for(const y of [.208,.403,.548])cyl(p,'thin inlaid orbit band','y',[0,y,0],y>.50?.265:.324,.017,14,paint);
  }else if(id==='nether_huntsman_statuette'){
    bevel(p,'sculpture plinth',[-.282,.01,-.179,.282,.075,.179],.013,stoneP(0x8b8077));
    rod(p,'sculpted coat silhouette',[0,.083,0],[.027,.548,.025],.104,paint,.072);
    blob(p,'sculpted head',[.075,.080,.072],[.025,.611,.024],paint,{},4,8);
    for(const x of [-.123,.131])rod(p,'sculpted arm',[x,.412,0],[x*.88,.276,.111],.035,paint);
  }else if(id==='yrax_trinket'){
    bevel(p,'slender gilt strip',[-.449,.018,-.119,.451,.069,.119],.012,steelP(0xb6a166));
    top(p,'etched abstract diagram',[-.32,-.083,.32,.084],.07,(c,x,y,w,h)=>{
      fill(c,x,y,w,h,0xab955b);
      for(let i=0;i<5;i++)fill(c,x+w*(.17+i*.132),y+h*(.20+(i%2)*.16),Math.max(1,w*.065),h*.44,0x80714d);
    });
  }else{
    lump(p,'faceted ceramic relic',[.395,.221,.314],paint,key,{},[0,.225,0]);
  }
}
const incenseColors={black:0x433f4b,blue:0x637d9d,golden:0xc2a369,green:0x759070,purple:0x886e95,red:0xab6765,white:0xd2c7ab,yellow:0xc5ad64};
function incense(p,{id,key}) {
  const kind=id.split('_')[1];
  const color=incenseColors[kind];
  const paint=plasticP(color);
  if(kind==='black'){
    crumple(p,'low ash-colored powder clump',.308,.216,.046,clothP(0x48424a),key);
  }else if(kind==='blue'){
    blob(p,'blue resin gel',[.328,.095,.205],[0,.095,0],plasticP(0x617da0),{},4,10);
    for(const [x,z] of [[-.129,.011],[.115,-.074]])path(p,'curled organic inclusion',[[x-.05,.145,z],[x-.017,.183,z-.042],[x+.032,.151,z-.02]],.019,plasticP(0xa9a08d));
  }else if(kind==='golden'||kind==='red'){
    const stem=woodP(0x8c7154);
    for(const [x,z] of [[-.06,-.112],[.155,.107]]){
      rod(p,'dried thin stem',[-.31,.038,.039],[x,.058,z],.019,stem);
      for(let i=0;i<5;i++){
        const a=i*Math.PI*.4;
        blob(p,'withered flower petal',[.049,.019,.034],[x+Math.cos(a)*.066,.060,z+Math.sin(a)*.066],paint,{},3,7);
      }
    }
  }else if(kind==='white'){
    for(const [x,z,scale] of [[-.17,0,.95],[.056,.122,.71],[.18,-.13,.84]]){
      blob(p,'rounded ivory shell',[.138*scale,.078*scale,.113*scale],[x,.081*scale,z],paint,{},4,10);
      for(const r of [.038,.064])cyl(p,'shell whorl','y',[x+.016,.151*scale,z],r*scale,.013,10,plasticP(0xb4a993),{open:true});
    }
  }else{
    for(const [i,[x,z]] of [[-.20,.045],[.014,-.11],[.145,.123],[.228,-.071]].entries()){
      if(kind==='green')blob(p,'glossy resin pearl',[.071,.058,.061],[x,.058,z],paint,{},4,11);
      else lump(p,kind==='purple'?'crystalline fragment':'golden lump of resin',[.081,.06,.065],paint,key+i,{},[x,.069,z]);
    }
    if(kind==='green') cutShape(p,'small leaf and wood chips',[[-.12,.21],[-.02,.142],[.12,.172],[.053,.245]],.019,wood,.017);
  }
}
function scrap(p,d) {
  const {id,key,color}=d;
  const paint=plasticP(id.includes('copper')?0xa77961:id.includes('nanotubes')?0x4c5259:color);
  for(let i=0;i<3;i++){
    const x=(i-1)*.207;
    const z=((key+i*37)%11-5)*.031;
    const notch=.047+(key%6)*.011;
    const parent=p.group('loose damaged piece',{at:[x,.031+i*.022,z],rotY:(i-1)*.31+(key%8)*.11});
    cutShape(p,'fractured manufactured shape',[[-.097,-.168],[.109,-.132],[notch,-.031],[.11,.119],[-.029,.147],[-.104,.063]],.038,paint,0,[],{parent});
  }
}

function symbol(p,{id,key}) {
  // CDDA has internal tokens with no physical counterpart. Use low-profile editor markers.
  const color=/fire|smoke/.test(id)?0x9a6348:/wind|sunlight/.test(id)?0x708594:0x726f63;
  const oct=oval(0,0,.335,.335,8);
  cutShape(p,'internal-item marker',oct,.06,plasticP(color),.006);
  top(p,'marker pictogram',[-.20,-.20,.20,.20],.068,(c,x,y,w,h)=>{
    c.strokeStyle='#d8cbb1';
    c.lineWidth=Math.max(1,Math.floor(w/10));
    c.beginPath();
    c.moveTo(x+w*.20,y+h*.26);
    if(key%2)c.lineTo(x+w*.79,y+h*.74);
    else {c.lineTo(x+w*.51,y+h*.12);c.lineTo(x+w*.83,y+h*.69);}
    c.moveTo(x+w*.80,y+h*.24);c.lineTo(x+w*.24,y+h*.76);c.stroke();
  });
}

function toy(p,d) {
  const {id,color}=d;
  const paint=plasticP(color);
  if(id==='plastic_six_dice'){
    bevel(p,'beveled dice',[-.28,.013,-.28,.28,.575,.28],.034,plasticP(0xd4c9ae));
    for(const [x,z] of [[-.145,-.145],[-.145,.145],[0,0],[.145,-.145],[.145,.145]])cyl(p,'ink dot','y',[x,.577,z],.043,.006,9,dark);
    return;
  }
  if(id==='fidget_spinner'){
    const lobes=[[0,-.273],[-.239,.137],[.239,.137]];
    for(const [x,z] of lobes){
      rod(p,'connected arm',[0,.061,0],[x,.061,z],.091,paint,.101);
      cyl(p,'rounded outer lobe','y',[x,.064,z],.122,.111,14,paint);
      cyl(p,'dark bearing inset','y',[x,.122,z],.064,.018,12,iron);
    }
    cyl(p,'central finger pad','y',[0,.089,0],.104,.147,14,steel);
    return;
  }
  if(id==='yoyo'){
    for(const y of [.074,.21])cyl(p,'rounded spinning plate','y',[0,y,0],.32,.112,14,paint);
    cyl(p,'flared spool','y',[0,.14,0],.105,.11,12,steel);
    coil(p,'trailing cotton cord',.146,.013,1.6,clothP(0xc2af87),{},id);
    return;
  }
  if(id==='plectrum'||id==='swimming_kickboard'){
    const kick=id.includes('kickboard');
    const outline=kick?[[-.43,-.255],[.289,-.256],[.442,-.163],[.443,.164],[.29,.258],[-.432,.247],[-.373,0]]:
      [[-.36,-.219],[-.15,-.292],[.161,-.220],[.386,-.013],[.262,.170],[-.083,.276],[-.342,.232]];
    cutShape(p,kick?'buoyant foam kickboard':'guitar pick',outline,kick?.061:.026,paint,.018);
    if(kick)top(p,'two tone foam inlay',[-.276,-.124,.291,.123],.081,plasticP(shade(color,1.2)));
    return;
  }
  if(id==='scythe_toy'){
    rod(p,'toy handle',[-.445,.069,0],[.36,.062,0],.032,plasticP(0x776653));
    cutShape(p,'blunt toy blade',[[.35,-.039],[.46,-.039],[.447,.12],[.38,.225],[.236,.258],[.143,.205],[.273,.16],[.333,.104]],.035,steel,.064);
    return;
  }
  const skin=id==='straw_doll'?clothP(0xb39966):clothP(0xb09b86);
  if(id.endsWith('_features')){
    for(const [x,c] of [[-.139,0x665549],[.144,0x758584]]){
      cyl(p,'mismatched button','y',[x,.050,-.107],.115,.039,12,plasticP(c));
      for(const z of [-.14,-.078])cyl(p,'button hole','y',[x,.073,z],.018,.008,8,dark);
    }
    coil(p,'loose bundle of thread',.153,.013,2,clothP(0xbea66b),{},id);
    return;
  }
  if(id.endsWith('_arms')||id.endsWith('_legs')){
    for(const z of [-.135,.132]){
      rod(p,'stuffed cloth limb',[-.36,.071,z],[.31-(z<0?.11:0),.075,z],.057,z<0?skin:clothP(0x878b74));
      blob(p,'stitched limb end',[.116,.067,.081],[.34-(z<0?.11:0),.076,z],skin,{},3,9);
    }
    return;
  }
  const solid=id==='toy_figurine_large';
  const doll=solid?paint:skin;
  rod(p,'doll torso',[-.207,.112,0],[.226,.113,0],.129,doll);
  blob(p,'rounded doll head',[.132,.113,.132],[.34,.114,0],doll,{},4,10);
  for(const z of [-.104,.107]){
    rod(p,'doll leg',[-.191,.088,z],[-.415,.068,z*1.27],.049,z<0?doll:clothP(0x8c826d));
    rod(p,'doll arm',[.134,.087,z],[.02,.061,z*2.18],.038,doll);
  }
  if(!solid) top(p,'stitched dress panel',[-.176,-.09,.13,.09],.241,clothP(color));
}
function smallProp(p,d){
  const {id,key,color}=d;
  if(id==='mess_tray'){
    const bounds=[[-.443,-.28],[.444,-.28],[.444,.28],[-.443,.28]];
    const holes=[[-.225,-.13,.172,.108],[.205,-.13,.196,.108],[.0,.129,.396,.093]].map(([x,z,rx,rz])=>oval(x,z,rx,rz,10));
    cutShape(p,'pressed meal tray base',bounds,.028,iron,.014);
    cutShape(p,'pressed stainless rim',bounds,.027,steel,.042,holes);
    return;
  }
  if(id==='menstrual_cup'){
    profile(p,'silicone cup',[[0,.113],[.064,.113],[.146,.156],[.243,.349],[.281,.505],[.271,.543],[.238,.543],[.236,.495],[.19,.325],[.096,.164],[0,.154]],plasticP(0x8c859b));
    cyl(p,'soft stem','y',[0,.065,0],.032,.124,9,plasticP(0x8c859b));
    return;
  }
  if(id==='cigar_cutter'){
    cutShape(p,'oval cutter casing',oval(0,0,.403,.248,14),.067,iron,.029,[oval(0,0,.14,.14,12)]);
    for(const x of [-.31,.31]) bevel(p,'finger tab',[x-.082,.022,-.137,x+.082,.105,.137],.016,rubber);
  }else if(id==='cigar_punch'||id==='handflare_dead'||id==='cobalt_60'){
    const paint=plasticP(id.includes('flare')?0x95705b:color);
    rod(p,'short capped cylinder',[-.381,.13,0],[.366,.13,0],.125,paint);
    for(const x of [-.382,.325])cyl(p,'end collar','x',[x,.13,0],.129,.064,10,steel);
    if(id.includes('flare'))cyl(p,'spent charred end','x',[.378,.13,0],.090,.045,10,dark);
  }else if(id.includes('battery')){
    bevel(p,'depleted rectangular battery',[-.38,.027,-.23,.38,.274,.231],.023,iron);
    for(const x of [-.27,.27])cyl(p,'terminal caps','y',[x,.289,0],.069,.055,10,steel);
    if(id==='discharging_battery')cutShape(p,'shallow spill around battery',oval(0,0,.44,.301,12),.019,plasticP(0x7d9294));
  }else if(id==='cannonball_4lb'){
    blob(p,'oxidized iron sphere',[.345,.345,.345],[0,.345,0],iron,{},5,12);
  }else if(id==='salt_lick'){
    bevel(p,'pressed mineral block',[-.345,.015,-.304,.345,.516,.304],.042,stoneP(0xbaa98d));
  }else if(id==='fishing_hook_bone'){
    path(p,'curved bone hook',[[-.388,.08,-.15],[.148,.081,-.15],[.334,.08,-.042],[.301,.08,.117],[.235,.08,.163],[.128,.082,.141]],.027,bone);
  }else if(id==='xedra_microphone'){
    for(const [x,z] of [[.18,-.19],[-.2,-.14],[.02,.22]])rod(p,'microphone tripod leg',[0,.155,0],[x,.035,z],.019,iron);
    rod(p,'short microphone support',[0,.106,0],[0,.313,0],.025,iron);
    rod(p,'long wrapped microphone capsule',[-.44,.297,0],[.448,.389,0],.052,clothP(0x64605b));
  }else if(id==='helmet_mounting_brackets'){
    for(const z of [-.14,.14])path(p,'bent mounting bracket',[[-.39,.06,z],[-.29,.148,z],[.2,.147,z],[.36,.059,z]],.037,iron);
  }else if(id==='shrapnel'){
    cutShape(p,'twisted sheet fragment',[[-.42,-.158],[.27,-.235],[.43,-.042],[.137,.106],[.29,.238],[-.18,.148]],.034,steel,.032);
  }else{
    const paint=id==='torch_done'?wood:id.startsWith('skewer')||id.includes('teeth')?bone:bruise;
    rod(p,'tapered prop',[-.426,.064,-.049],[.463,.073,.051],id==='torch_done'?.058:.046,paint,.005);
    if(id==='torch_done')lump(p,'burned head',[.11,.068,.078],dark,key,{},[.352,.085,.038]);
  }
}

export const miscCurios={ board, skull, plant, organic, cloth, paper, glassArt, relic, incense, scrap, symbol, toy, smallProp };
