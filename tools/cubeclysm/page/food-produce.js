import { rng, pile } from './item-kit.js';
import { V, bevel, cyl, path, shade, tube } from './common-loot-kit.js';
import { cutShape, oval, profile } from './item-workshop-kit.js';
import { produce } from './item-expansion-produce.js';
import { foodPaint, morsel, dish, crust, ivory, leaf } from './food-finish.js';

const scarlet=foodPaint(0xb65a47);
const pale=foodPaint(0xe4d5a0,'fiber');
const seed=foodPaint(0xd3b36c,'grain');
const nori=foodPaint(0x4c613b,'fiber');

function foodLeaf(p,name,parent,paint,y){
  cutShape(p,name,[[0,-.27],[.079,-.19],[.143,-.06],[.116,.111],[.048,.24],[-.04,.225],[-.114,.104],[-.13,-.041],[-.071,-.17]],.019,paint,y,[],{parent});
  path(p,'tapered midrib',[[0,y+.018,-.247],[-.008,y+.022,-.076],[.002,y+.021,.087],[0,y+.021,.208]],.008,leaf,{parent});
}
function vegetable(p,d){
  const {id}=d;
  const cooked=/cooked|boiled|roasted|prepared|fried|sauteed|glazed|baked/.test(id);
  if(id==='dry_bottle_gourd'){
    const gourd=p.group('continuous bottle-gourd silhouette',{rotZ:-Math.PI/2,at:[-.466,.21,0]});
    profile(p,'dried narrow neck and swollen base',[[0,0],[.096,0],[.172,.055],[.221,.171],[.203,.276],[.134,.362],
      [.097,.425],[.112,.471],[.135,.549],[.128,.632],[.082,.697],[.049,.752],[.038,.807],[0,.808]],
      foodPaint(0xb2a078,'fiber'),{parent:gourd,sides:14});
    path(p,'dry broken stem',[[.334,.214,0],[.435,.235,.041]],.023,crust);
  }else if(id.includes('plantain')){
    if(cooked)for(let i=0;i<6;i++){
      const x=(i%3-1)*.229,z=(Math.floor(i/3)-.5)*.251;
      cutShape(p,'fried plantain slice',oval(x,z,.117,.093,10),.065,crust,.018);
      cutShape(p,'golden plantain center',oval(x,z,.093,.069,10),.008,seed,.083);
    }else{
      const peel=foodPaint(0x87934a,'fiber');
      const stations=[[-.425,.071,-.127,.033],[-.29,.096,.003,.071],[-.09,.099,.082,.083],
        [.149,.094,.098,.089],[.306,.112,.02,.073],[.406,.119,-.075,.045]];
      for(let i=1;i<stations.length;i++){
        const [x,y,z,r]=stations[i-1], [xx,yy,zz,rr]=stations[i];
        tube(p,'tapered starchy plantain peel',V(x,y,z),V(xx,yy,zz),r,rr,10,peel);
      }
      path(p,'brown plantain stem',[[.394,.12,-.079],[.463,.151,-.136]],.027,foodPaint(0x776647));
    }
  }else if(id==='corn_on_cob'){
    produce.corn(p,{...d,name:d.en,color:0xd7b953});
    cutShape(p,'opened cooking foil',[[.004,-.054],[.332,-.135],[.456,-.076],[.462,.111],[.349,.158],[.074,.093]],.018,
      foodPaint(0xbfc2b7),.016);
  }else if(/tomato_cut|eggplant_cut|zucchini_cut/.test(id)){
    const outer=id.startsWith('tomato')?scarlet:id.startsWith('eggplant')?foodPaint(0x544257):foodPaint(0x657f46,'fiber');
    const core=id.startsWith('tomato')?foodPaint(0xc67c5a,'grain'):pale;
    for(const [x,z,a] of [[-.211,-.127,-.52],[.129,-.12,.12],[-.032,.172,.42],[.236,.161,.74]]){
      const parent=p.group('turned cut wedge',{at:[x,.013,z],rotY:a});
      const wedge=[[-.163,-.017],[-.084,-.089],[.04,-.101],[.167,-.024],[.061,.098],[-.069,.086]];
      cutShape(p,'curved peel and wedge',wedge,.081,outer,0,[],{parent});
      cutShape(p,'clean cut interior',wedge.map(([a,b])=>[a*.84,b*.72]),.014,core,.079,[],{parent});
    }
  }else if(/bamboo/.test(id)){
    const finish=foodPaint(id.includes('fried')?0xbb925e:0xcdbb87,'fiber');
    for(const [i,z] of [-.183,.021,.191].entries()){
      cutShape(p,'peeled bamboo shoot wedge',[[-.355,z-.064],[.339,z-.109+i*.027],[.437,z+.018],[.287,z+.074],[-.349,z+.057]],.052,finish,.024+i*.021);
      for(const x of [-.211,-.075,.057])path(p,'faint curved section line',[[x,.08+i*.021,z-.039],[x+.037,.079+i*.021,z+.026]],.006,pale);
    }
  }else if(/carrot|chili|knotweed|cattail_stalk|plant_stalk|burdock_stalk|dogbane|brussels_sprout_stalk/.test(id)){
    const pepper=/chili/.test(id);
    const stalk=/stalk|bamboo|knotweed|dogbane/.test(id);
    const paint=foodPaint(pepper?0xb25b44:stalk?cooked?0x8e9c67:0x6e874d:cooked?0xc68e4b:0xd99246,'fiber');
    for(const [i,z] of [-.15,.051,.17].entries()){
      const end=.39-i*.061;
      tube(p,stalk?'long ribbed stem':'tapered vegetable',V(-.342,.061,z-.04),V(end,.07,z+.043),stalk?.039:.079,stalk?.032:.012,9,paint);
      if(!stalk||id.includes('dogbane'))path(p,'green stem',[[ -.322,.064,z-.034],[-.390,.081,z+.003],[-.446,.07,z+.042]],.022,leaf);
      else cyl(p,'visible stem cross-section','x',[end,.071,z+.043],.033,.012,8,pale);
    }
    if(id==='brussels_sprout_stalk')for(let i=0;i<8;i++)morsel(p,'brussels sprout bud',[-.28+i*.081,.097,i%2?.082:-.044],[.06,.061,.052],0x719152);
  }else if(/fiddlehead/.test(id)){
    for(const [i,z] of [-.20,0,.20].entries()){
      const x=i===1?.11:-.09;
      const spiral=Array.from({length:12},(_,j)=>{
        const a=j*.53,r=.15-j*.009;return [x+Math.cos(a)*r,.043,z+Math.sin(a)*r];
      });
      path(p,'curled fern tip',[[x-.23,.043,z+.018],...spiral],.021,leaf);
    }
  }else if(id==='wild_garlic'||id==='nopalitos'||id==='wintergreen_leaves'||id==='wild_sarsaparilla_root'){
    if(id==='nopalitos'){
      for(const [x,z,a] of [[-.151,-.109,-.41],[.145,.066,.18]]){
        const parent=p.group('flat cactus pad',{at:[x,.023,z],rotY:a});
        cutShape(p,'broad oval edible pad',oval(0,0,.195,.123,12),.057,foodPaint(0x7e9962),.018,[],{parent});
        for(const xx of [-.09,0,.085])for(const zz of [-.047,.046])cyl(p,'subtle cactus spot','y',[xx,.078,zz],.012,.006,7,leaf,{parent});
      }
    }else if(id==='wild_sarsaparilla_root'){
      path(p,'branched sarsaparilla rhizome',[[-.421,.055,.028],[-.166,.081,-.051],[.019,.069,.074],[.33,.056,.062]],.046,foodPaint(0x9d805d,'fiber'));
      path(p,'root offshoot at the side',[[.031,.071,.068],[.151,.057,-.068],[.286,.029,-.164]],.026,foodPaint(0xa98a66,'fiber'));
    }else{
      for(let i=0;i<5;i++){
        const a=i*.92;
        const parent=p.group('fanned leaf with slender stem',{at:[-.1+i*.046,0,-.019],rotY:a});
        foodLeaf(p,'variegated ramp or wintergreen foliage',parent,foodPaint(id==='wild_garlic'?0x769757:0x658847,'fiber'),.014+i*.009);
      }
      if(id==='wild_garlic')for(const z of [-.082,.056]){
        morsel(p,'thin, tapered pale root end',[-.187,.050,z],[.162,.045,.035],pale);
      }
    }
  }else if(/raw_edamame|artichoke|garlic|groundnut|rhizome|potato|salsify|dahlia|burdock/.test(id) && !/dandelion/.test(id)){
    if(id==='raw_edamame'){
      for(const z of [-.184,0,.174]){
        morsel(p,'elongated green pod',[0,.063,z],[.355,.059,.105],0x819950,'fiber');
        for(const x of [-.184,-.007,.183])morsel(p,'seed bulge in pod',[x,.108,z],[.095,.043,.074],0x92a658);
      }
    }else if(/garlic/.test(id)){
      for(const [x,z] of [[-.17,-.113],[.166,.027],[.01,.185]])for(const a of [0,2.1,4.2]){
        morsel(p,'clove under papery skin',[x+Math.cos(a)*.059,.086,z+Math.sin(a)*.058],[.107,.090,.072],cooked?0xc9a769:0xdac6a0,'fiber');
      }
    }else if(id.startsWith('lotus')){
      for(const [x,z] of [[-.20,-.12],[.14,-.075],[-.014,.19]]){
        cutShape(p,'sliced lotus root',oval(x,z,.168,.135,12),.067,pale,.021,
          Array.from({length:5},(_,i)=>oval(x+Math.cos(i*1.256)*.080,z+Math.sin(i*1.256)*.067,.023,.021,7)));
      }
    }else{
      const artichoke=id==='artichoke_heart';
      const root=foodPaint(artichoke?0x9d9d69:cooked?0xae8b55:0x9b7959,'fiber');
      for(const [x,z,a] of [[-.17,-.104,-.2],[.162,.088,.22]]){
        const group=p.group('irregular root axis',{at:[x,0,z],rotY:a});
        if(artichoke)for(let i=0;i<4;i++)morsel(p,'layered bract',[x+i*.048,.067+i*.025,z],[.104,.063,.116],root);
        else {
          tube(p,'knobbly storage root',V(x-.09,.090,z-.12),V(x+.119,.076,z+.169),.084,.039,8,root);
          morsel(p,'small root lobe',[x-.066,.055,z-.129],[.089,.059,.076],root);
          if(cooked)cutShape(p,'pale cut end',oval(0,.048,.066,.051,9),.018,pale,.093,[],{parent:group});
        }
      }
    }
  }else if(/^(potato_baked|potato_boiled)$/.test(id)){
    morsel(p,'single oval potato',[0,.213,0],[.381,.206,.254],id.endsWith('baked')?0x967146:0xb9a16f,'fiber');
    if(id.endsWith('baked'))path(p,'visible cut into baked potato',[[-.255,.344,-.008],[-.112,.406,.018],[.113,.404,-.006],[.253,.347,.017]],.024,pale);
  }else if(id.includes('pepper')){
    for(const [x,z] of [[-.19,-.09],[.14,.136]])morsel(p,'wilted pepper segment',[x,.085,z],[.182,.074,.146],0xad6849,'fiber');
  }else{
    const sea=/seaweed|kelp|kombu|bladderwrack/.test(id);
    for(let i=0;i<(id.endsWith('pile')?8:5);i++){
      const a=i*2.39, r=.13+(i%3)*.073;
      const parent=p.group('layered leaf',{at:[Math.cos(a)*r,0,Math.sin(a)*r],rotY:a});
      foodLeaf(p,sea?'curled seaweed blade':'veined leaf',parent,sea?nori:foodPaint(cooked?0x71834b:0x87a05c,'fiber'),.025+i*.012);
      if(id.includes('bladderwrack'))morsel(p,'round air sac',[Math.cos(a)*r,.08,Math.sin(a)*r],[.033,.027,.031],0x7d844c);
      if(/dandelion|bee_balm/.test(id)&&!cooked)morsel(p,'flower head',[Math.cos(a)*r,.093,Math.sin(a)*r],[.071,.033,.071],id.includes('bee')?0xd6d7bb:0xc7a847);
    }
  }
}

function fruit(p,d){
  const {id}=d;
  const whole=/marloss_berry|mycus_fruit|alien_meadow/.test(id);
  const egg=id==='egg_roach_plague';
  const color=id.includes('marloss')?0xbf778c:id==='mycus_fruit'?0x8e9891:/rose_hip|olive|wintergreen|elder/.test(id)?
    id.includes('elder')?0x635273:0xad594b:/glow/.test(id)?0x9dc77d:d.color;
  if(whole||egg){
    morsel(p,egg?'faceted egg case':'whole fruit body',[0,.211,0],egg?[.38,.19,.25]:[.352,.263,.337],color);
    cyl(p,egg?'long egg case seam':'small calyx','y',[0,.447,0],.063,.025,9,leaf);
  }else if(/pulp|fruitmash|rehydrated|apple_sugar/.test(id)){
    dish(p,0xd2c7b1,true);
    for(let i=0;i<12;i++){
      const a=i*2.4,r=.31*Math.sqrt(i/12);
      morsel(p,'cut or soft fruit pulp',[Math.cos(a)*r,.159,Math.sin(a)*r],[.084,.051,.059],shade(id.includes('apple')?0xd2b16d:color,.81+(i%4)*.11));
    }
  }else{
    for(let i=0;i<8;i++){
      const a=i*2.4,r=.31*Math.sqrt(i/8),x=Math.cos(a)*r,z=Math.sin(a)*r;
      morsel(p,'small ovoid berry',[x,.086+(i%3)*.012,z],[.089,.082,.067],color);
      if(i%2===0)cyl(p,'small dark calyx','y',[x,.164+(i%3)*.012,z],.026,.01,7,leaf);
    }
  }
}
function nuts(p,d){
  const {id}=d;
  const brown=/roasted|chestnut|coffee/.test(id);
  const pulp=id.includes('pulp');
  const pea=/edamame|soy|pistachio/.test(id);
  const shell=/walnut|butternut|hickory|pecan/.test(id);
  const color=pulp?0xb29877:brown?0x986647:pea?0x87965c:shell?0x9f8058:0xc3a379;
  if(pulp){pile(p,'pressed fibrous nut pulp',.39,.154,foodPaint(color,'grain'),id);return;}
  if(id==='acorns_blanching')dish(p,0xc0b999);
  const y0=id==='acorns_blanching'?.12:0;
  for(let i=0;i<7;i++){
    const a=i*2.4, r=.31*Math.sqrt(i/7),x=Math.cos(a)*r,z=Math.sin(a)*r,dy=(i%3)*.019+y0;
    morsel(p,'shaped nut shell or kernel',[x,.073+dy,z],[.091,.066,shell?.114:.061],shade(color,.86+(i%4)*.09),'fiber');
    if(shell||id.includes('coffee'))path(p,'split shell groove',[[x-.045,.125+dy,z-.047],[x-.018,.14+dy,z],[x+.027,.126+dy,z+.051]],.008,foodPaint(shade(color,.67)));
    if(id.includes('pistachio'))morsel(p,'exposed green kernel',[x,.13+dy,z],[.045,.030,.027],0x879353);
  }
}
function grain(p,d){
  const {id}=d;
  const wet=/cooked|hominy|rehydrated|boiled|roasted_corn/.test(id);
  const bean=/beans|soy|lentil|edamame/.test(id);
  const rice=/rice/.test(id);
  const color=bean?(/kidney|raw_beans/.test(id)?0x95614b:/soy|edamame/.test(id)?0xb3ab69:0xc5b78b):
    rice?(id.includes('wild')?0x866c4e:0xe5d8b5):/corn|hominy/.test(id)?0xd4b45a:0xbca16e;
  if(wet)dish(p,0xc7c2ae);
  const random=rng(id);
  const base=wet?.127:.015;
  if(wet)cyl(p,'coarse surface beneath grains','y',[0,.133,0],.339,.036,14,foodPaint(color,'grain'));
  else pile(p,'base of individual grains',.344,.105,foodPaint(color,'grain'),id);
  for(let i=0;i<22;i++){
    const a=i*2.4,r=.353*Math.sqrt(i/22),x=Math.cos(a)*r,z=Math.sin(a)*r;
    morsel(p,bean?'separate kidney-shaped bean':'distinct grain',[x,base+.034+(1-r)*random()*.112,z],[bean?.052:.037,.018,rice?.055:.036],shade(color,.84+random()*.25),'grain');
  }
}
function stalk(p,d){
  const dry=d.id.startsWith('dry');
  const loose=/oat|wild_rice|canola|buckwheat/.test(d.id);
  const paint=foodPaint(dry?0xb29a58:loose?0x819052:0x939052,'fiber');
  for(const [i,z] of [-.18,-.08,.005,.09,.175].entries()){
    path(p,'fine stalk from tied bundle',[[-.40,.035,z*.39],[-.075,.047,z*.69],[.235,.053,z],[.461,.061,z*1.04]],.014,paint);
    for(const x of [.20,.27,.34,.41]){
      const dz=loose?(i%2?-.07:.064):0;
      if(loose)path(p,'small secondary grain stem',[[x-.065,.054,z],[x,.073,z+dz]],.006,paint);
      morsel(p,/canola/.test(d.id)?'small seed pod':'mature grain head',[x,.071,z+dz],
        [loose?.031:.046,.024,loose?.017:.031],dry?0xbc9f5d:0xa59758,'grain');
    }
  }
  path(p,'soft binding tie',[[-.179,.018,-.083],[-.156,.066,-.055],[-.144,.074,.05],[-.121,.023,.078]],.013,crust);
}
function dryLoose(p,d){
  const color=/starch|salt|bone/.test(d.id)?0xd1c8a6:/grape/.test(d.id)?0xa977a2:/orange/.test(d.id)?0xc98e55:
    /oat_pulp|paste_seed|press_cake|earthworm_dried|koji/.test(d.id)?0xad9370:d.color;
  pile(p,'irregular mound of powder or pulp',.39,.167,foodPaint(color,'grain'),d.id);
  if(/paste|cake|koji/.test(d.id))for(const [x,z] of [[-.18,-.12],[.12,-.09],[.11,.15]]){
    morsel(p,'clumped grains',[x,.092,z],[.092,.059,.068],shade(color,.85),'grain');
  }
}
function honey(p,d){
  if(d.id==='honeycomb'){
    cutShape(p,'broken honeycomb section',[[-.4,-.20],[.28,-.28],[.399,-.12],[.307,.217],[-.26,.253],[-.411,.122]],.110,seed,.016);
    const pigment=foodPaint(0x9c6b36);
    for(let row=0;row<4;row++)for(let col=0;col<6;col++){
      const x=-.29+col*.105+(row%2)*.036,z=-.148+row*.095;
      cutShape(p,'hexagonal cell wall',oval(x,z,.045,.041,6),.027,crust,.125,[oval(x,z,.032,.029,6)]);
      cyl(p,'dark honey in cell','y',[x,.129,z],.029,.009,6,pigment);
    }
  }else morsel(p,'viscous amber droplet',[0,.158,0],[.377,.150,.27],d.id==='marloss_gel'?0xcbbc58:0xc29a4f);
}

export const foodProduce={ vegetable, fruit, nuts, grain, stalk, dryLoose, honey };
