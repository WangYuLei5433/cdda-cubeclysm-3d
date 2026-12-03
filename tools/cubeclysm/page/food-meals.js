import { rng } from './item-kit.js';
import { bevel, cyl, path, shade, top } from './common-loot-kit.js';
import { cutShape, oval, profile } from './item-workshop-kit.js';
import { foodPaint, morsel, dish, drinkSurface, ivory, crust, paper, leaf, dark, tin } from './food-finish.js';

const tomato=foodPaint(0xb24f39);
const yellow=foodPaint(0xd7af60);
const toasted=foodPaint(0x9c6841,'crumb');
const green=foodPaint(0x647a46,'fiber');
const chocolate=foodPaint(0x6a4635,'crumb');
const pastry=foodPaint(0xc9955a,'crumb');
const footprint=[[-.42,-.28],[-.28,-.36],[.31,-.34],[.43,-.22],[.40,.29],[.21,.35],[-.36,.30]];

function specks(p,id,center,r,h,colors,n=15){
  const random=rng(id);
  for(let i=0;i<n;i++){
    const a=i*2.399,dist=r*Math.sqrt(i/n),x=center[0]+Math.cos(a)*dist,z=center[1]+Math.sin(a)*dist;
    morsel(p,'separate ingredient on the surface',[x,h+random()*.032,z],
      [.037+random()*.018,.014+random()*.014,.027+random()*.013],colors[i%colors.length],'grain');
  }
}
function riceball(p,d){
  if(d.id==='onigiri'){
    const triangle=[[-.38,.235],[-.342,.119],[-.061,-.323],[.052,-.341],[.351,.126],[.381,.239],[.269,.291],[-.269,.29]];
    cutShape(p,'rounded triangular pressed rice',triangle,.233,ivory,.021);
    cutShape(p,'dark green wrap folded over the base',[[-.138,.088],[.132,.088],[.154,.259],[.126,.293],[-.128,.293],[-.156,.258]],.238,green,.022);
    specks(p,d.id,[0,-.060],.152,.253,[0xe8dcbb,0xf1e4c3],12);
  }else if(d.id==='sashimi'){
    dish(p,0x6d7b72,true);
    for(const [i,z] of [-.177,-.045,.091,.223].entries()){
      const x=(i%2-.5)*.113;
      bevel(p,'slanted cut of fish',[x-.211,.133,z-.059,x+.234,.217,z+.045],.025,foodPaint(0xbf7c69,'fiber'));
      for(const t of [-.13,-.013,.104])path(p,'cut face stripe',[[x+t,.218,z-.041],[x+t+.032,.218,z+.032]],.007,foodPaint(0xe2a992));
    }
  }else{
    const centers=[[-.234,-.12],[.032,-.134],[.273,-.067],[-.129,.17],[.139,.165]];
    for(const [x,z] of centers){
      cyl(p,'rolled seaweed cylinder','y',[x,.106,z],.129,.193,12,green);
      cyl(p,'white cut rice cross section','y',[x,.205,z],.113,.023,12,ivory);
      morsel(p,'central filling',[x-.017,.218,z],[.048,.015,.042],d.id.includes('fish')?0xc58469:0x885d48);
      morsel(p,'green vegetable center',[x+.037,.219,z+.029],[.026,.014,.023],0x7a9349);
    }
  }
}
function sandwich(p,d){
  const {id}=d;
  const burger=/burger|sloppyjoe/.test(id);
  const dog=/hotdog|chili.*dog|lobster_roll/.test(id);
  const taco=/taco|burrito|quesadilla/.test(id);
  const bagel=id==='fish_bagel';
  if(id==='sandwich_fairy'){
    const bread=[[-.42,.28],[.423,.247],[-.35,-.338]];
    cutShape(p,'triangular slice of white bread',bread,.104,crust,.013);
    cutShape(p,'open buttered face',bread.map(([x,z])=>[x*.9,z*.9]),.019,ivory,.114);
    const random=rng(id);
    const colors=[0xd08c89,0x87a4ae,0xa5a85f,0xdabd6d];
    for(let i=0;i<45;i++){
      const a=random(),b=random()*(1-a);
      const x=.86*(bread[0][0]*a+bread[1][0]*b+bread[2][0]*(1-a-b));
      const z=.86*(bread[0][1]*a+bread[1][1]*b+bread[2][1]*(1-a-b));
      cyl(p,'colored sugar sprinkle','y',[x,.137,z],.014,.009,6,foodPaint(colors[i%4]));
    }
    return;
  }
  if(id==='ndn_taco'){
    cutShape(p,'round raised frybread rim',oval(0,0,.431,.355,11),.071,crust,.013);
    cutShape(p,'fried uneven center',oval(.014,.018,.374,.30,13),.055,pastry,.052);
    specks(p,id,[0,0],.273,.119,[0x925d44,0x738a48,0xc3a371,0x8c4935],26);
    return;
  }
  if(id==='quesadilla_cheese'){
    const fold=[[-.424,.128],[-.30,-.078],[-.12,-.226],[.137,-.245],[.35,-.14],[.441,.104]];
    cutShape(p,'half-fold tortilla',fold,.044,pastry,.014);
    cutShape(p,'warm melted cheese at seam',fold.map(([x,z])=>[x*.95,z*.90]),.027,yellow,.062);
    cutShape(p,'toasted top half',fold,.039,pastry,.082);
    for(const x of [-.224,0,.201])path(p,'toasted grill streak',[[x-.038,.123,-.095],[x+.02,.124,.083]],.012,toasted);
    return;
  }
  if(taco||dog){
    const rolled=id==='homemade_burrito';
    const shell=taco?foodPaint(0xd6b477,'crumb'):crust;
    if(rolled)bevel(p,'wrapped tortilla roll',[-.411,.022,-.174,.411,.262,.184],.076,shell);
    else {
      const w=taco?.154:.169;
      cutShape(p,'curved base of bun or tortilla',oval(0,0,.448,w,14),.079,shell,.014);
      for(const sign of [-1,1]){
        const z=sign*w;
        path(p,'rounded sides of split bread',[[-.36,.113,z*.73],[-.22,.138,z],[.22,.142,z],[.361,.113,z*.73]],taco?.049:.074,shell);
      }
    }
    if(dog&&id!=='lobster_roll')path(p,'visible sausage',[[-.33,.137,-.025],[-.169,.176,-.007],[.177,.175,-.006],[.332,.158,.019]],.063,foodPaint(0x9c5b46));
    if(id==='lobster_roll'){
      for(let i=0;i<11;i++){
        const x=-.288+i*.057,z=(i%3-1)*.055;
        morsel(p,'chopped lobster with red edges and pale centers',[x,.179+(i%2)*.035,z],
          [.074,.053,.053],[0xc5836c,0xe4c1a1,0xdbad8f][i%3],'fiber');
      }
    }
    if(taco||/chili|newyork/.test(id))for(let i=0;i<13;i++){
      const x=-.285+i*.045,z=(i%3-1)*.059;
      const palette=id==='hotdogs_newyork'?[0x926148,0xd8c9a4,0xac7352,0xe3d3b2]:[0x9e6444,0x79954c,0xbaa66f,0xc45e47];
      morsel(p,'chunky filling along opening',[rolled?.374+(i%2)*.016:x,rolled?.107+(i%4)*.042:.202,z],[.048,.027,.039],palette[i%4]);
    }
    return;
  }
  const round=burger||bagel;
  const outline=round?oval(0,0,.397,.365,16):footprint;
  const inner=outline.map(([x,z])=>[x*.91,z*.91]);
  const hole=bagel?[oval(0,0,.091,.075,10)]:[];
  cutShape(p,'lower baked bread',outline,.083,crust,.018,hole);
  cutShape(p,'dark cooked or sliced filling',inner,.101,foodPaint(bagel?0xc98e74:0x805640,'fiber'),.101,hole);
  if(id==='sloppyjoe'){
    for(let i=0;i<19;i++){
      const a=i*2.399,r=.32+(i%3)*.032;
      morsel(p,'loose ground meat and tomato sauce at bun edge',[r*Math.cos(a),.161+(i%3)*.028,r*Math.sin(a)],
        [.067,.044,.063],[0xa06143,0xb36e50,0x8c563a][i%3],'crumb');
    }
  }else if(burger){
    cutShape(p,'thin contrasting cheese',footprint.map(([x,z])=>[x*.82,z*.82]),.023,yellow,.193);
    cutShape(p,'ruffled lettuce and color layer',inner,.018,leaf,.216);
    if(id.startsWith('deluxe')){
      cutShape(p,'ruffled green lettuce at bun edge',oval(0,0,.407,.381,13),.024,green,.215);
      for(const x of [-.151,.144])cyl(p,'overlapping tomato slice','y',[x,.254,-.023],.244,.023,12,tomato);
    }
  }else if(bagel)cutShape(p,'thin cream cheese layer',inner,.024,ivory,.193,hole);
  const y=id.startsWith('deluxe')?.256:burger?.230:.205;
  if(burger)profile(p,'domed toasted upper bun',[[0,y],[.38,y],[.374,y+.060],[.32,y+.143],[.188,y+.203],[0,y+.208]],crust,{sides:16});
  else cutShape(p,'top bun or bread slice',outline,.087,crust,y,hole);
  if(burger)specks(p,id,[0,0],.177,y+.196,[0xe8cd93,0xd8b87c],9);
}
function pasta(p,d){
  const id=d.id;
  dish(p,0xd8cdb6,true);
  if(id==='lasagne'){
    for(let i=0;i<5;i++)bevel(p,'alternating pasta and sauce layer',[-.252,.126+i*.031,-.197,.252,.163+i*.031,.194],.012,i%2?tomato:yellow);
    specks(p,id,[0,0],.179,.292,[0xc78c4e,0xb76041,0xd4b879],12);
    return;
  }
  const red=/amatriciana|helper/.test(id), pesto=id.includes('pesto');
  const color=red?0xbb7648:pesto?0x8d9455:0xd6b97a;
  const tubePasta=id.includes('macaroni');
  const random=rng(id);
  for(let i=0;i<(tubePasta?18:12);i++){
    const a=i*2.4,r=.30*Math.sqrt(i/19),x=Math.cos(a)*r,z=Math.sin(a)*r,y=.155+random()*.061;
    path(p,tubePasta?'short curved macaroni':'long overlapping strand',[
      [x-.081,y,z-.035],[x-.034,y+.014,z-.064],[x+.037,y+.018,z-.009],[x+.058,y+.009,z+.043],
      ...(tubePasta?[]:[[x+.017,y,z+.118],[x-.066,y+.010,z+.148]]),
    ],tubePasta?.023:.014,foodPaint(shade(color,.89+random()*.21)));
  }
  if(red||pesto||id.includes('carbonara'))specks(p,id,[0,0],.273,.218,red?[0xb25b3b,0x9a5941]:pesto?[0x678447,0xc6bc80]:[0xbb7860,0xdac69e],12);
}
function toast(p,d){
  const id=d.id;
  const shape=[[-.37,-.225],[-.315,-.362],[-.17,-.409],[.14,-.399],[.326,-.316],[.365,-.161],[.326,.352],[-.332,.355]];
  const color=/PBJ|jam/i.test(id)?0x9e5470:id.includes('butter')?0xdebd78:0xc69960;
  cutShape(p,'toasted bread crust',shape,.113,toasted,.012);
  cutShape(p,'visible porous crumb',shape.map(([x,z])=>[x*.86,z*.86]),.012,foodPaint(color,'crumb'),.123,id==='toad_in_a_hole'?[oval(0,0,.154,.146,12)]:[]);
  if(id==='toad_in_a_hole'){
    cutShape(p,'fried white in cut-out',oval(0,0,.151,.143,12),.015,ivory,.127);
    morsel(p,'raised yolk',[.018,.145,.003],[.071,.044,.067],0xe2ae4f);
  }else if(id==='PBJ_Toast'){
    for(const z of [-.074,.065])path(p,'contrasting peanut butter streak',[[-.208,.137,z],[-.083,.143,z+.043],[.073,.141,z-.003],[.197,.139,z+.031]],.022,foodPaint(0xbc9563));
  }else if(/butter|jam/.test(id)){
    path(p,'spread edge',[[-.199,.137,-.154],[.009,.139,-.213],[.226,.137,-.155]],.018,foodPaint(shade(color,1.08)));
  }
}
function pastryItem(p,d){
  const id=d.id;
  const pastryRows={
    baklava:'layered',gateau_st_honore:'topped',religieuse_au_chocolat:'tower',hazelnut_cake:'topped',
    pumpkin_muffins:'muffin',donut_holes:'muffin',smores:'layered',toasterpastry:'layered',
    cookies_egg:'cookie',crepe:'crepe',
  };
  const kind=pastryRows[id];
  if(kind==='tower'){
    morsel(p,'large glazed choux base',[0,.176,0],[.310,.173,.297],chocolate);
    morsel(p,'small upper choux bun',[0,.442,0],[.172,.131,.164],chocolate);
    for(let i=0;i<10;i++){const a=i*.628;morsel(p,'cream piping collar',[Math.cos(a)*.139,.327,Math.sin(a)*.139],[.044,.039,.044],ivory);}
  }else if(kind==='topped'){
    cyl(p,'round pastry base','y',[0,.087,0],.409,.165,16,pastry);
    cyl(p,'set custard or icing','y',[0,.189,0],.366,.051,16,ivory);
    for(let i=0;i<9;i++){const a=i*.698;morsel(p,'glazed raised topping',[Math.cos(a)*.290,.235,Math.sin(a)*.29],[.073,.057,.069],i%2?0xa9754e:0xbd8b57);}
  }else if(kind==='layered'){
    for(const [x,z] of [[-.207,-.075],[.201,.084]]) {
      for(let i=0;i<4;i++)bevel(p,'distinct pastry layers',[x-.15,.025+i*.034,z-.154,x+.151,.058+i*.034,z+.153],.012,
        id==='smores'?(i===1?chocolate:i===2?ivory:pastry):id==='baklava'?(i%2?yellow:pastry):i===3?ivory:pastry);
    }
  }else if(kind==='muffin'){
    const multi=id==='donut_holes'?[[0,0],[-.17,.085],[.19,-.101],[-.143,-.181],[.193,.185]]:[[-.19,0],[.189,.038]];
    for(const [x,z] of multi){
      if(id==='donut_holes')morsel(p,'small fried sweet dough ball',[x,.095,z],[.105,.101,.102],foodPaint(0xc89d68,'crumb'));
      else profile(p,'paper-lined domed muffin',[[0,.006],[.146,.006],[.207,.176],[.215,.205],[.195,.281],[.082,.34],[0,.346]],pastry,{at:[x,z],sides:12});
    }
  }else if(id==='humble_pie'){
    cyl(p,'crimped shortcrust shell','y',[0,.095,0],.385,.169,15,toasted);
    cyl(p,'domed pie lid','y',[0,.185,0],.347,.044,15,crust);
    for(const z of [-.079,0,.085])path(p,'steam vent',[[ -.102,.21,z],[.099,.211,z+.02]],.012,dark);
  }else if(id==='hallula'||id==='johnnycake'||id==='cloutie_dumpling'){
    for(const [x,z] of id==='hallula'?[[-.185,-.072],[.187,.076]]:[[0,0]]){
      const r=id==='hallula'?.196:.346;
      cyl(p,'round pressed bread or dumpling','y',[x,id==='cloutie_dumpling'?.095:.05,z],r,id==='cloutie_dumpling'?.189:.092,14,crust);
      specks(p,id,[x,z],r*.77,id==='cloutie_dumpling'?.187:.1,[0xc79f68,0xac7e4f],9);
    }
  }else if(kind==='cookie'||kind==='crepe'){
    const base=kind==='cookie'?oval(0,0,.38,.28,13):[[-.42,.24],[.393,.213],[.24,-.068],[.02,-.376],[-.299,-.092]];
    cutShape(p,kind==='cookie'?'egg-shaped baked cookie':'thin folded crepe',base,.057,pastry,.011);
    specks(p,id,[0,0],.236,.067,[0xc49a62,0xbb8652],12);
  }else if(id==='blood_rice_pudding'){
    cutShape(p,'dark steamed rice cake',oval(0,0,.43,.282,10),.127,foodPaint(0x6e4949,'grain'),.01);
    specks(p,id,[0,0],.263,.138,[0xc0a07b,0xab7955,0x82595a,0xa7896a],29);
  }else{
    const cake=/cake|brownie|pudding/.test(id);
    const loaf=/bread|brioche|hallula/.test(id);
    const tint=/brownie|blood/.test(id)?chocolate:pastry;
    const h=cake?.215:loaf?.25:.101;
    bevel(p,loaf?'rounded baked loaf':cake?'rough cake or pudding portion':'baked confection',[-.417,.016,-.251,.423,h,.252],loaf?.076:cake?.039:.022,tint);
    if(cake)top(p,'variegated top crumb',[-.325,-.181,.329,.177],h+.002,tint);
    if(loaf)for(let i=-1;i<=1;i++){
      const x=i*.21;
      path(p,'shallow scored crease',[[x-.051,h-.024,-.151],[x+.009,h+.005,.001],[x+.061,h-.022,.156]],.011,foodPaint(0xd5aa70));
    }
  }
}
function breakfast(p,d){
  const id=d.id;
  if(/waffle|pancake/.test(id)){
    dish(p,0xd2c6af,true);
    const waffle=id.includes('waffle');
    for(const y of [.15,.214])cyl(p,waffle?'baked waffle disc':'stacked pancake','y',[0,y,0],.331,.067,16,foodPaint(/blood/.test(id)?0x976750:0xc6995b,'crumb'));
    if(waffle){
      for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
        if(i*i+j*j>6)continue;
        bevel(p,'baked grid pocket mark',[i*.088-.024,.247,j*.088-.024,i*.088+.024,.255,j*.088+.024],.003,toasted);
      }
    }
    if(id.includes('fruit'))specks(p,id,[0,0],.21,.265,[0xad5f51,0x80516a,0xd19b61],9);
  }else{
    dish(p);
    drinkSurface(p,id.includes('cheese')?0xceae63:0xbfaa78,.351,.153);
    specks(p,id,[0,0],.325,.161,id.includes('deluxe')?[0xe5cea0,0x9c6e60,0xbd895f]:[0xd3bd8a,0xc7af78],22);
  }
}
function fries(p,d){
  dish(p,0xd5c8aa,true);
  const chips=d.id!=='poutine';
  for(let i=0;i<11;i++){
    const a=i*2.4,r=(i%4)*.078,x=Math.cos(a)*r,z=Math.sin(a)*r;
    const parent=p.group('angled piece',{at:[x,.126+(i%3)*.035,z],rotY:a});
    if(chips)cutShape(p,'triangular tortilla chip',[[.149,-.038],[-.072,-.142],[-.071,.134]],.023,yellow,0,[],{parent});
    else bevel(p,'finger-cut fry',[-.123,0,-.031,.135,.042,.032],.009,yellow,{parent});
  }
  const color=/nachosv/.test(d.id)?0x936c4f:/nachosm/.test(d.id)?0x886044:0xd9bc7b;
  specks(p,d.id,[0,0],.237,.248,[color,0xe0c48c,0x9b764c],14);
}
function foldedDough(p,d){
  const boat=d.id==='kiymali_pide';
  const triangular=d.id==='samosa_veggy';
  const corners=boat?[[-.441,0],[-.247,-.20],[.28,-.189],[.432,.011],[.271,.205],[-.254,.19]]:
    triangular?[[-.40,.23],[-.07,-.35],[.039,-.37],[.394,.229],[.301,.286],[-.30,.282]]:oval(0,0,.424,.339,16);
  cutShape(p,'baked folded dough outline',corners,triangular?.167:.072,pastry,.016);
  if(!triangular){
    cutShape(p,'filling inside dough edge',corners.map(([x,z])=>[x*.77,z*.72]),.024,tomato,.084);
    specks(p,d.id,[0,0],boat?.16:.25,.112,[0x8b5b43,0xac744d,0x809352],15);
  }
}
function deliRoll(p,d){
  for(const [x,z,a] of [[-.137,-.127,.21],[.119,.045,-.36],[-.08,.233,.34]]){
    const parent=p.group('turned rolled leaf',{at:[x,.102,z],rotY:a});
    cyl(p,'dark leaf cylinder','x',[0,0,0],.090,.51,12,green,{parent});
    cyl(p,'visible rice or meat cross section','x',[-.257,0,0],.064,.009,11,d.id==='meat_dolmas'?toasted:ivory,{parent});
    path(p,'overlap in leaf along top',[[-.25,.081,-.02],[-.014,.093,.02],[.252,.082,-.035]],.012,leaf,{parent});
  }
}
function bowl(p,d){
  const n=d.id;
  if(/cracklins|pemmican/.test(n)){
    for(const [i,[x,z]] of [[-.27,-.13],[-.04,-.181],[.205,-.096],[-.189,.163],[.142,.161]].entries()){
      if(n.includes('cracklins')) {
        const parent=p.group('tumbled fried rind',{at:[x,.018+(i%2)*.035,z],rotY:i*.61});
        cutShape(p,'porous curled crackling',[[-.089,-.048],[-.036,-.117],[.066,-.091],[.114,.004],[.075,.106],[-.019,.078],[-.074,.029]],.057,foodPaint(0xb48a60,'crumb'),0,[],{parent});
      }else bevel(p,'pressed travel food block',[x-.099,.012,z-.077,x+.1,.102,z+.081],.014,
        foodPaint(n.endsWith('veggy')?0xa89364:0x886047,'grain'));
    }
    return;
  }
  if(/crab_cakes|lobster_cakes|fried_brain|fried_tripe|grilled_sweetbread|foie_gras|scrapple/.test(n)){
    dish(p,0xcac4ae,true);
    const cake=n.endsWith('_cakes');
    const loaf=/scrapple|foie/.test(n);
    for(const [x,z] of [[-.143,-.127],[.138,.023],[-.113,.158]]){
      const tint=foodPaint(cake?0xb7844f:n.includes('foie')?0xa87856:0x9c6a49,'crumb');
      if(n==='fried_tripe'){
        for(const dx of [-.035,.033])path(p,'thin crisp folded tripe strip',[
          [x+dx-.036,.144,z-.063],[x+dx,.192,z-.016],[x+dx+.027,.164,z+.055],
        ],.028,tint);
        continue;
      }
      if(loaf)bevel(p,'seared rectangular slice',[x-.106,.126,z-.077,x+.105,.201,z+.076],.014,tint);
      else cutShape(p,cake?'fried seafood cake':'rustic fried portion',oval(x,z,.121,.096, cake?13:7),.077,tint,.125);
      specks(p,n,[x,z],.058,.203,[0xc49867,0xa57046],5);
    }
    return;
  }
  if(n==='leverpostej'||n==='melitzanosalata'||n==='mashed_potato'){
    dish(p,0xc6c4ae);
    const color=n==='mashed_potato'?0xddcba0:n==='leverpostej'?0x996c53:0x9d9566;
    for(const [x,z,r] of [[-.094,0,.222],[.12,.083,.153],[-.133,-.091,.12]]){
      morsel(p,'stirred, soft portion',[x,.188,z],[r,.081,r*.8],color,'grain');
    }
    for(const z of [-.092,-.016,.084])path(p,'surface left by serving spoon',[[-.169,.259,z],[-.048,.271,z+.014],[.114,.228,z+.037]],.008,foodPaint(shade(color,.91)));
    return;
  }
  if(/dried_salad|freeze_dried_.*hydrated/.test(n)){
    const greenSalad=n==='dried_salad';
    bevel(p,'paper-lined food tray',[-.443,.014,-.266,.444,.101,.267],.027,foodPaint(greenSalad?0xc1b29a:0x85806a));
    bevel(p,'pressed lining',[-.399,.091,-.231,.399,.112,.231],.013,paper);
    for(let i=0;i<17;i++){
      const a=i*2.399,r=.29*Math.sqrt(i/17),x=Math.cos(a)*r,z=Math.sin(a)*r*.76;
      const color=greenSalad?[0x828c57,0xab9d6b,0x9b7851][i%3]:
        n.includes('pasta')?[0xc0ad73,0x809653,0xac7855][i%3]:[0x9b6544,0xc79d60,0xc9b993][i%3];
      if(n.includes('pasta'))path(p,'short rehydrated noodle',[[x-.058,.149,z],[x,.159,z-.029],[x+.05,.148,z+.016]],.021,foodPaint(color));
      else morsel(p,'separate tray ingredient',[x,.149,z],[.047,.031,.043],color,'grain');
    }
    return;
  }
  if(n==='eggplant_parmigiana'){pasta(p,{...d,id:'lasagne'});return;}
  if(n==='chicken_parm'){
    pasta(p,{...d,id:'amatriciana_pasta'});
    cutShape(p,'breaded cutlet over pasta',oval(.022,.02,.199,.167,11),.074,toasted,.206);
    cutShape(p,'tomato layer on the cutlet',oval(.022,.02,.169,.137,10),.012,tomato,.280);
    specks(p,n,[.022,.02],.121,.294,[0xe0c598,0xcea87b],9);
    return;
  }
  if(n==='meatball'||n==='haggis'){
    dish(p,0xd7c7af,true);
    morsel(p,n==='haggis'?'rounded casing with chopped filling':'single browned meatball',[0,.256,0],n==='haggis'?[.255,.129,.199]:[.178,.126,.165],
      0x8c5f48,'crumb');
    return;
  }
  if(/onion|sauerkraut|sausagegravy|scrambledeggs|deluxe_eggs/.test(n)){
    dish(p,0xcec1a9,true);
    const isEgg=/egg/.test(n);
    const sausage=n==='sausagegravy';
    if(sausage)drinkSurface(p,0xbba57d,.344,.147);
    for(let i=0;i<14;i++){
      const a=i*2.4,r=.289*Math.sqrt(i/14),x=Math.cos(a)*r,z=Math.sin(a)*r;
      if(isEgg||sausage)morsel(p,sausage?'broken biscuit or sausage crumb':'soft folded egg curd',[x,.157+(i%3)*.019,z],
        [.066,.033,.045],sausage?(i%3?0xc19966:0x906449):(i%4?0xd8b85e:0xb27c5d),'crumb');
      else if(n==='sauerkraut_onions'&&i%3===0)morsel(p,'diced translucent sautéed onion',[x,.151,z],[.042,.033,.031],0xd0be93);
      else path(p,'thin soft sautéed strand',[[x-.078,.15,z-.026],[x-.016,.157,z-.043],[x+.057,.141,z+.049]],.017,foodPaint(i%3?0xbca772:0xcbba86));
    }
    return;
  }
  const rice=/rice|paella/.test(n);
  const soupy=/soup|gravy|stew|tÖttchen|stewed|coqauvin/.test(n);
  const veg=/veggy|veget|succotash|sauerkraut|nopal|dahlia|salad/.test(n);
  const rich=/deluxe|paella|cooked_dinner/.test(n);
  if(n==='cooked_dinner'){
    bevel(p,'foil divided tray',[-.454,.014,-.28,.45,.096,.289],.032,tin);
    bevel(p,'raised foil section divider',[-.055,.088,-.244,-.024,.131,.246],.006,tin);
    morsel(p,'cooked meat portion',[-.248,.126,.009],[.178,.063,.183],0x996245);
    specks(p,n,[.19,0],.158,.128,[0xd3b77a,0xc39c57],17);
    return;
  }
  dish(p,soupy?0xbcaf9b:0xd1c9b5,!soupy);
  const base=soupy?/cullen/.test(n)?0xd4c6a4:n==='coqauvin'?0x8f5f4b:0xb18659:
    rice?n.includes('paella')?0xd2ab51:0xd9c38f:veg?0x929e64:0xb78e61;
  drinkSurface(p,base,.351,.152);
  specks(p,n,[0,0],.308,.157,
    rice?[base,0xe1cd9b,veg?0x839255:0xaf7a54,rich?0xb45b41:0xd6bd83]:
    veg?[base,0xa3a16b,0xbb8d56,0x7e9158]:[base,0xa97854,0xd7bb88,rich?0x8d9b5e:0xb77e55],soupy?16:21);
  if(/chicken|lobster_platter|coqauvin|iskender/.test(n)){
    morsel(p,'main separate serving',[.04,.199,.017],[.202,.086,.17],n.includes('potato')?0xe2d2a7:n.includes('lobster')?0xca7966:0xa57754,'crumb');
  }
}
function noodle(p,d){
  dish(p,0xcec8b2,true);
  for(let i=0;i<9;i++){
    const a=i*2.4,r=.302*Math.sqrt(i/9),x=Math.cos(a)*r,z=Math.sin(a)*r;
    const g=p.group('turned dumpling',{at:[x,.122,z],rotY:a});
    cutShape(p,'folded dumpling crimp',[[.087,.031],[.052,.09],[-.04,.097],[-.093,.032],[-.064,-.057],[.052,-.058]],.071,ivory,.015,[],{parent:g});
  }
}

export const foodMeals={riceball,sandwich,pasta,toast,pastry:pastryItem,breakfast,fries,foldedDough,deliRoll,bowl,noodle};
