import { GLASS, V, bevel, clothP, cyl, flat, glass, hull, outline, path, plasticP, ring, rubber, steelP, top, tube } from './common-loot-kit.js';
import { woodP } from './item-kit.js';
import { cutShape, profile } from './item-workshop-kit.js';

const steel=steelP(0xa6adab), iron=steelP(0x535b5c), brass=steelP(0xb79b66);
const wood=woodP(0xa17c52), hide=clothP(0x765440), canvas=clothP(0xa79c86);
const dark=flat(0x343b39), amber=flat(0xf3b85c), wax=flat(0xdfd5ad);
const clay=plasticP(0xa26b51), etchedGlass=flat(0xa9c6bc);

function flame(p,x,y,z,r,h){
  tube(p,'warm flame',V(x,y,z),V(x+.018,y+h,z-.022),r,.005,8,amber,{glow:true});
  tube(p,'light core',V(x-.010,y+.016,z-.014),V(x+.004,y+h*.61,z-.028),r*.38,.004,7,flat(0xf5dc9a),{glow:true});
}

function flameTools(p,d){
  const id=d.id, thin=id.includes('small');
  if(id.includes('candle')){
    const r=thin?.057:.104,h=thin?.388:.309;
    cyl(p,'candle wax','y',[0,h/2,0],r,h,12,wax,{},r*.9);
    for(const a of [-1.3,-.5,.72]){
      const [x,z]=[Math.sin(a)*r,Math.cos(a)*r];
      path(p,'wax drip',[[x*.90,h-.008,z*.90],[x,h-.079,z],[x*.94,h-.135,z*.94]],r*.13,wax);
    }
    tube(p,'black wick',V(0,h,0),V(-.01,h+.039,0),.015,.009,7,dark);
    flame(p,-.01,h+.031,0,thin?.04:.048,.115);
    return;
  }
  if(id==='glowstick_lit'){
    cyl(p,'glowing flexible tube','z',[0,.079,0],.057,.657,12,flat(0x85bf5b),{glow:true},.051);
    for(const z of [-.334,.342]) cyl(p,'sealed end cap','z',[0,.078,z],.065,.079,10,flat(0x4f6f4b));
    ring(p,'lanyard eye',.022,.043,.066,iron,[0,.389],10);
    return;
  }
  if(id.includes('flare')){
    cyl(p,'painted flare body','z',[0,.067,.078],.069,.594,12,plasticP(id.startsWith('sig')?0x9a483d:0xb36552));
    cyl(p,'partially burnt tip','z',[0,.068,-.226],.071,.098,10,iron);
    for(const z of [.19,.255]) cyl(p,'safety grip band','z',[0,.067,z],.071,.038,12,canvas,{open:true});
    flame(p,0,.102,-.257,.065,id.startsWith('sig')?.175:.115);
    return;
  }
  path(p,'rough wooden torch shaft',[[.04,.041,.49],[-.024,.045,.19],[-.02,.063,-.18],[.02,.082,-.293]],.037,wood);
  tube(p,'rag head',V(.025,.087,-.267),V(0,.094,-.421),.091,.077,9,hide);
  for(const [x,y,z] of [[-.015,.14,-.334],[.027,.153,-.373],[.046,.111,-.411]]) tube(p,'strip of loose cloth',V(0,.094,z+.08),V(x,y,z),.024,.013,7,canvas);
  if(d.active) flame(p,0,.153,-.396,.077,.199);
}

function workshopItem(p,d){
  const id=d.id;
  if(id==='carver_off'||id==='carver_on'){
    bevel(p,'corded electric carving handle',[-.117,0,.068,.117,.125,.463],.050,plasticP(0xcac6b6));
    p.box('power trigger',[-.038,.114,.112,.038,.145,.185],d.active?amber:rubber,{glow:d.active});
    for(const x of [-.033,.033]){
      const edge=[[x-.019,.107],[x+.019,.102],[x+.020,-.398],[x-.018,-.435]];
      cutShape(p,'serrated blade pair',edge,.033,steel,.043);
      for(let n=0;n<7;n++){
        const z=-.37+n*.062;
        outline(p,'blade tooth',[[x-.021,z],[x-.037,z-.024],[x-.021,z-.031]],.018,steel,.037);
      }
    }
    path(p,'electrical cord',[[0,.048,.44],[.152,.022,.471],[.258,.026,.348],[.218,.027,.219]],.016,rubber);
    bevel(p,'plug',[.18,.012,.17,.257,.049,.238],.010,iron);
  }else if(id==='makeshift_welding_blanket'){
    for(const [x,z] of [[-.165,-.151],[.132,-.151],[-.165,.133],[.132,.133]]){
      bevel(p,'insulation batt',[x-.148,0,z-.144,x+.148,.083,z+.143],.024,canvas);
    }
    for(const z of [-.294,-.031,.273]) path(p,'stitched seam',[[-.311,.075,z],[.27,.075,z]],.009,hide);
    path(p,'middle hem',[[-.015,.084,-.294],[-.015,.084,.271]],.012,hide);
  }else if(id==='manual_tire_changer'||id==='fake_tire_changer'){
    bevel(p,'floor-mount plate',[-.265,0,-.237,.268,.077,.235],.026,iron);
    cyl(p,'upright column','y',[0,.361,0],.068,.59,10,steel);
    cyl(p,'wheel mounting bed','y',[0,.36,0],.213,.055,12,iron);
    for(const x of [-.14,0,.14]) p.box('clamp',[x-.035,.377,-.048,x+.036,.437,.056],steel);
    path(p,'long lifting lever',[[0,.618,.025],[.28,.595,.081],[.35,.544,.11]],.032,iron);
    bevel(p,'foot-pump pedal',[-.094,.060,.164,.095,.101,.284],.019,steel);
  }else if(id==='hoof_stand'){
    cyl(p,'cast stand base','y',[0,.028,0],.235,.05,12,iron);
    tube(p,'adjustable stem',V(0,.05,0),V(0,.519,0),.055,.039,9,steel);
    for(const x of [-.075,.075]) bevel(p,'padded saddle cradle',[x-.031,.49,-.092,x+.031,.567,.095],.021,rubber);
  }else if(id==='welder_crude'||id==='welding_kit'){
    const kit=id==='welding_kit';
    bevel(p,'open welder base',[-.293,0,-.204,.293,.063,.198],.019,iron);
    for(const x of [-.164,.10]){
      bevel(p,'transformer core',[x-.097,.065,-.131,x+.098,.235,.13],.027,steel);
      for(const y of [.095,.133,.172,.211]) p.box('visible windings',[x-.111,y,-.101,x+.111,y+.022,.107],plasticP(0xa7734c));
    }
    path(p,'coiled lead',[[.192,.119,.126],[.31,.058,.208],[.186,.038,.351],[-.18,.035,.351],[-.234,.039,.242]],.023,rubber);
    if(kit) bevel(p,'folded insulating cloth',[-.31,.021,.18,-.088,.144,.368],.031,canvas);
    else tube(p,'handpiece',V(-.226,.043,.244),V(-.338,.079,.165),.041,.034,8,wood);
  }
}

function equestrian(p,d){
  if(d.id==='horse_tack'){
    const saddle=[[-.224,.302],[-.273,.171],[-.23,-.17],[-.139,-.289],[.129,-.28],[.23,-.168],[.254,.162],[.208,.298]];
    cutShape(p,'heavy leather saddle skirt',saddle,.054,hide,.01);
    bevel(p,'contoured seat',[-.152,.061,-.262,.154,.189,.247],.059,hide);
    bevel(p,'raised saddle back',[-.166,.128,.175,.164,.263,.277],.039,hide);
    tube(p,'pommel horn',V(0,.159,-.205),V(0,.252,-.209),.06,.033,9,wood);
    for(const x of [-.205,.205]){
      path(p,'leather stirrup strap',[[x*.54,.16,.025],[x,.11,.061],[x*1.26,.037,.125]],.021,hide);
      ring(p,'stirrup',.041,.071,.044,steel,[x*1.29,.135],12);
    }
    path(p,'rolled bridle',[[-.21,.047,.331],[.058,.034,.355],[.279,.037,.296],[.287,.038,.186]],.024,hide);
    return;
  }
  if(d.id==='hoof_pick'){
    tube(p,'wood grip',V(0,.062,-.088),V(0,.062,.33),.063,.073,10,wood);
    path(p,'steel pick',[[0,.056,-.046],[0,.048,-.321],[.068,.066,-.407],[.15,.093,-.349]],.03,steel);
    for(let i=0;i<6;i++) p.box('stiff brush tuft',[-.085+i*.032,.10,.095,-.064+i*.032,.161,.20],canvas);
    return;
  }
  if(d.id==='clinch_block'){
    bevel(p,'small tapered clinch block',[-.262,0,-.117,.247,.173,.117],.025,iron);
    tube(p,'solid angled edge',V(-.276,.101,0),V(-.323,.051,0),.118,.023,8,steel);
    return;
  }
  tube(p,'short cutter handle',V(0,.041,.344),V(0,.068,-.245),.049,.041,9,wood);
  cutShape(p,'small hatchet-shaped cutter',[[-.063,-.297],[.049,-.307],[.218,-.372],[.212,-.208],[.045,-.203]],.039,steel,.039);
}

function strange(p,d){
  const id=d.id;
  const green=flat(0x668c84);
  if(id==='architect_cube'){
    bevel(p,'opaque solid cube',[-.235,0,-.235,.235,.47,.235],.013,steelP(0x454b52));
    const rings=(ctx,x,y,w,h)=>{
      ctx.fillStyle='#37464e';
      ctx.fillRect(x,y,w,h);
      ctx.strokeStyle='#728e90';
      for(const f of [.15,.33,.48])ctx.strokeRect(x+w*f/2,y+h*f/2,w*(1-f),h*(1-f));
    };
    top(p,'receding concentric lines',[-.187,-.188,.186,.183],.471,rings);
    return;
  }
  if(id==='vortex_stone'){
    const rock=steelP(0x6c7473);
    cyl(p,'flattened spiral stone','y',[0,.104,0],.309,.194,14,rock,{},.287);
    for(let i=0;i<9;i++){
      const a=i*Math.PI*2/9;
      cyl(p,'rim pit','y',[Math.cos(a)*.245,.207,Math.sin(a)*.245],.025,.012,9,dark);
    }
    const spiral=Array.from({length:20},(_,i)=>{
      const a=i*.47,r=.022+i*.009;
      return [Math.cos(a)*r,.213,Math.sin(a)*r];
    });
    path(p,'etched spiral',spiral,.010,green);
    return;
  }
  if(id==='portal'||id==='teleporter'||id==='telepad'){
    const otherworldly=id==='portal', pad=id==='telepad';
    const face=otherworldly?steelP(0x6a7774):steelP(0x565c66);
    const w=pad?.30:.237;
    bevel(p,'contained device',[-w,0,-.31,w,.137,.31],.052,face);
    if(pad){
      for(const x of [-.12,0,.12]) for(const z of [-.184,-.067,.055,.174]) p.box('solar cell',[x-.054,.129,z-.052,x+.054,.145,z+.051],flat(0x394f66));
    }else if(otherworldly){
      const design=[[-.17,.149,-.17],[.125,.149,-.182],[.163,.15,.113],[-.101,.15,.176],[-.155,.15,-.022],[.073,.15,-.066],[.055,.15,.096]];
      path(p,'inlaid alien glyph',design,.011,green);
      for(const x of [-.155,.155]) cyl(p,'etched set stone','y',[x,.13,.195],.039,.043,9,iron);
    }else{
      cyl(p,'experimental emitter plate','y',[0,.153,-.075],.132,.072,12,steel,{open:true});
      cyl(p,'central aperture','y',[0,.154,-.075],.086,.065,10,green);
      path(p,'guard',[[.205,.081,-.25],[.207,.20,-.202],[.207,.20,.193],[.2,.085,.259]],.021,iron);
    }
    return;
  }
  const surface=steelP(id==='calming_stone'?0x7b8680:id==='migo_bio_tech'?0x78566b:0x655965);
  bevel(p,'uneven organic object',[-.263,0,-.217,.251,.237,.264],.095,surface);
  for(const z of [-.116,0,.116]) path(p,'surface vein',[[-.192,.147,z],[.007,.253,z-.034],[.153,.184,z+.02]],.019,green);
  if(id==='migo_bio_tech') for(const x of [-.13,0,.13]) path(p,'folded biological filament',[[x,.088,.179],[x*1.47,.055,.326],[x*1.61,.042,.353]],.018,surface);
}

function exoticHandTool(p,d){
  const id=d.id;
  if(id==='exodii_digger'){
    const orange=plasticP(0xa86746);
    tube(p,'paint-worn metal pole',V(0,.052,.498),V(0,.06,-.364),.046,.038,9,orange);
    cyl(p,'deeply dished digging disc','y',[.027,.083,-.421],.164,.107,14,iron);
    ring(p,'eccentric wear band',.072,.151,.143,steel,[.027,-.421]);
    cyl(p,'disc hub','y',[.027,.131,-.422],.048,.057,10,steel);
    bevel(p,'warning stripe panel',[-.038,.097,.021,.04,.107,.162],.004,flat(0xb08c59));
  }else if(id==='exodii_prybar'){
    tube(p,'long pry shaft',V(0,.059,.446),V(0,.065,-.222),.045,.057,9,iron);
    cyl(p,'hydraulic housing','z',[0,.074,-.095],.092,.293,10,steel);
    for(const s of [-1,1]){
      path(p,'crab-claw jaw',[[s*.054,.075,-.199],[s*.178,.081,-.33],[s*.084,.067,-.47]],.058,iron);
    }
    tube(p,'piston stem',V(0,.076,-.183),V(0,.076,-.357),.038,.029,8,steel);
  }else if(id==='nl_laser_mass_indexer'){
    tube(p,'spring-loaded caliper handle',V(0,.049,.345),V(0,.068,-.12),.063,.048,9,steel);
    for(const s of [-1,1]) path(p,'measuring jaw',[[s*.032,.068,-.043],[s*.171,.071,-.224],[s*.126,.092,-.416]],.033,iron);
    bevel(p,'mass display',[-.074,.084,.114,.074,.124,.261],.012,flat(0x709887));
    for(const s of [-1,1]) tube(p,'illuminated measuring point',V(s*.126,.100,-.421),V(s*.098,.1,-.423),.019,.011,7,flat(0xbc654d),{glow:true});
  }else{
    const fossil=woodP(0x807469);
    path(p,'striated grown shaft',[[.015,.055,.437],[-.04,.063,.173],[-.026,.072,-.164],[.071,.11,-.397],[.206,.109,-.397]],.051,fossil);
    for(const x of [-.066,.043])tube(p,'forked stone growth',V(0,.059,.339),V(x,.037,.476),.039,.013,8,fossil);
    tube(p,'curved lateral growth',V(.053,.086,-.28),V(-.163,.098,-.368),.055,.014,8,fossil);
  }
}

function containers(p,d){
  const id=d.id;
  const sand=id==='water_filter_sand', clayFilter=id.endsWith('clay');
  if(/filter|purifier/.test(id)){
    const material=sand?plasticP(0x6f796c):clayFilter?clay:iron;
    profile(p,'open filter bucket',[[.165,0],[.222,.04],[.266,.366],[.248,.387],[.232,.37],[.191,.075],[0,.068]],material);
    cyl(p,'visible packed filter layer','y',[0,.274,0],.208,.069,14,sand?woodP(0xb5a178):dark);
    for(const [x,z] of [[-.089,-.08],[.024,-.12],[.114,-.05],[-.05,.084],[.072,.103]]){
      cyl(p,'filter media granule','y',[x,.314,z],.034,.022,7,sand?steelP(0x9d9b88):iron);
    }
    if(sand)path(p,'bucket handle',[[-.251,.303,0],[-.192,.454,0],[.192,.454,0],[.254,.303,0]],.02,steel);
    return;
  }
  const crystal=id==='crystal_urn';
  const body=crystal?glass:plasticP(0xdbd7c9);
  profile(p,'shouldered urn body',[[.11,0],[.18,.04],[.239,.166],[.232,.351],[.181,.444],[.13,.487]],body,crystal?GLASS:{});
  cyl(p,'urn lid','y',[0,.505,0],.147,.035,14,crystal?etchedGlass:body,crystal?GLASS:{});
  cyl(p,'finial','y',[0,.55,0],.052,.059,10,crystal?glass:body,crystal?GLASS:{});
  if(crystal) for(let i=0;i<8;i++){
    const a=i*Math.PI/4, [x,z]=[Math.cos(a),Math.sin(a)];
    path(p,'etched flower stem',[[x*.230,.142,z*.230],[x*.241,.22,z*.241],[x*.238,.317,z*.238]],.010,etchedGlass);
    for (const s of [-1,1]) tube(p,'raised petal',V(x*.24,.225,z*.24),V(x*.238+s*z*.052,.268,z*.238-s*x*.052),.014,.007,7,etchedGlass);
  }
}

function foldedTransport(p,d){
  const chair=d.id.includes('wheelchair');
  for(const [x,y,z,r] of chair?[[-.166,.266,.087,.262],[.166,.266,.087,.262],[-.145,.057,-.269,.055],[.145,.057,-.269,.055]]
    : [[-.075,.205,-.154,.201],[.072,.207,.137,.205]]){
    const wheel=p.group('wheel',{at:[x,y,z],rotZ:-Math.PI/2});
    profile(p,'closed tire cross section',[[r*.84,-.026],[r*.97,-.027],[r,0],[r*.97,.027],[r*.84,.026],[r*.84,-.026]],rubber,{sides:18,parent:wheel});
    cyl(p,'metal rim','x',[x,y,z],r*.851,.038,18,steel,{open:true});
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      path(p,'spoke',[[x,y,z],[x,y+Math.cos(a)*r*.86,z+Math.sin(a)*r*.86]],.008,steel);
    }
  }
  if(chair){
    for(const x of [-.124,.124]){
      path(p,'folded tube frame',[[x,.075,-.236],[x,.211,.096],[x,.51,.157],[x,.55,.237]],.026,iron);
      path(p,'footrest',[[x,.065,-.249],[x,.041,-.367],[x*.52,.037,-.385]],.020,steel);
    }
    bevel(p,'folded fabric seat',[-.096,.24,-.185,.095,.313,.206],.030,rubber);
    bevel(p,'folded back cloth',[-.122,.294,.134,.122,.478,.179],.018,canvas);
  }else{
    const enamel=plasticP(d.color);
    path(p,'folded bicycle triangle',[[0,.112,.048],[.012,.32,-.125],[.086,.292,.185],[0,.112,.048],[.092,.203,.188]],.026,enamel);
    path(p,'folded bars',[[.08,.297,-.168],[.14,.411,-.19],[.268,.408,-.239]],.024,steel);
    bevel(p,'bicycle saddle',[.023,.356,.089,.139,.404,.267],.021,rubber);
  }
}

function collapsible(p,d){
  if(d.id==='clothes_hanger'){
    const plastic=plasticP(d.color);
    path(p,'plastic hanger',[[-.336,.032,.223],[-.199,.047,.096],[0,.053,-.174],[.196,.047,.079],[.335,.032,.223],[-.336,.032,.223]],.023,plastic);
    path(p,'metal hook',[[0,.051,-.174],[0,.057,-.289],[.055,.065,-.397],[.124,.07,-.393],[.163,.066,-.314]],.018,steel);
    return;
  }
  const apex=[0,.443,-.12], ribs=8;
  const panel=clothP(d.color);
  for(let i=0;i<ribs;i++){
    const a=i*2*Math.PI/ribs,b=(i+1)*2*Math.PI/ribs;
    const edge=(a)=>V(Math.cos(a)*.42,.248,Math.sin(a)*.42-.12);
    const first=edge(a), last=edge(b);
    hull(p,'sloped canopy panel',[V(...apex),first,last,V(0,.431,-.12),V(first.x,first.y-.010,first.z),V(last.x,last.y-.010,last.z)],panel);
    tube(p,'umbrella rib',V(0,.428,-.12),first,.009,.006,7,iron);
  }
  path(p,'umbrella shaft',[[0,.423,-.12],[0,.046,-.12],[.051,.034,-.097],[.101,.042,-.118]],.022,iron);
}

function shapedHandTool(p,d){
  const id=d.id, forged=steelP(d.material?d.color:0xaab0ad);
  if(id==='bronze_shears'){
    path(p,'continuous spring bow',[[-.102,.051,.182],[-.112,.046,.386],[0,.040,.442],[.116,.047,.391],[.096,.048,.182]],.032,forged);
    for(const s of [-1,1]){
      cutShape(p,'forged blade',[[s*.073,.189],[s*.134,.169],[s*.087,-.161],[s*.032,-.423],[s*.013,-.38],[s*.047,-.122]],.044,forged,.022);
    }
  }else if(id==='distaff_spindle'){
    tube(p,'distaff',V(-.158,.051,-.386),V(-.158,.057,.414),.037,.044,8,wood);
    tube(p,'spindle',V(.139,.059,-.314),V(.139,.059,.371),.022,.038,8,wood);
    cyl(p,'spindle whorl','z',[.139,.062,.218],.091,.057,10,wood);
    for(const z of [-.084,-.012,.059]) cyl(p,'loosely wound yarn','z',[.139,.075,z],.061,.053,10,canvas);
  }else if(id==='scraper_steel'){
    cutShape(p,'drawknife blade',[[-.302,-.06],[.299,-.069],[.272,.09],[-.276,.095]],.046,steel,.029);
    for(const x of [-.309,.309]) path(p,'draw grip',[[x,.049,.036],[x*1.32,.056,.103],[x*1.35,.071,.259]],.046,wood);
  }else{
    const wooden=id==='primitive_shovel';
    tube(p,'long handle',V(0,.057,.462),V(0,.053,-.271),.042,.035,8,wood);
    if(wooden){
      cutShape(p,'wooden shovel head',[[-.093,-.218],[.097,-.218],[.161,-.372],[.114,-.47],[-.125,-.47],[-.162,-.371]],.068,wood,.021);
      path(p,'raised grain ridge',[[0,.089,-.252],[.008,.091,-.338],[.021,.074,-.452]],.015,wood);
    }else{
      const cheap=id==='scythe_fake';
      const edge=cheap?steelP(0x999b96):forged;
      cutShape(p,'sweeping blade',[[-.04,-.245],[.042,-.34],[.243,-.438],[.428,-.407],[.539,-.309],[.41,-.353],[.25,-.357],[.134,-.282],[.048,-.202]],.041,edge,.023);
      if(cheap) tube(p,'projecting hand grip',V(0,.062,.168),V(-.139,.108,.151),.037,.027,8,wood);
      else path(p,'shaft lashing',[[-.069,.057,-.215],[0,.092,-.226],[.068,.055,-.232]],.017,hide);
    }
  }
}

function artTools(p,d){
  const id=d.id;
  if(id==='art_club'){
    const black=woodP(0x655741);
    path(p,'gnarled wooden rod',[[.019,.056,.449],[-.032,.072,.22],[.041,.115,-.041],[-.006,.092,-.207],[.073,.12,-.412]],.061,black);
    for(const [x,y,z] of [[.029,.122,-.334],[.055,.153,-.134],[-.044,.108,.082]]){
      cyl(p,'dark knot','y',[x,y,z],.056,.049,8,hide);
      ring(p,'knot growth ring',.024,.046,y+.024,wood,[x,z],8);
    }
  }else if(id==='art_spear'){
    tube(p,'wooden shaft',V(0,.067,.435),V(0,.063,-.313),.034,.037,8,wood);
    tube(p,'pointed metal end',V(0,.063,-.265),V(0,.065,-.482),.059,.008,8,steel);
    cyl(p,'blue sun disk','y',[0,.104,.19],.036,.009,9,flat(0x527b9d));
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4,x=Math.cos(a),z=Math.sin(a);
      path(p,'short blue sun ray',[[x*.046,.102,.19+z*.048],[x*.060,.101,.19+z*.063]],.006,flat(0x527b9d));
    }
  }else{
    const blade=steelP(0x9da8a3);
    cutShape(p,'ritual blade',[[-.101,.002],[-.142,-.195],[0,-.444],[.151,-.201],[.095,.005]],.043,blade,.04);
    bevel(p,'carved knife handle',[-.077,0,-.015,.078,.102,.354],.031,hide);
    path(p,'ornamental guard',[[-.135,.062,.019],[0,.074,.039],[.135,.062,.019]],.027,brass);
    for(const z of [.085,.147,.217,.289]) path(p,'incised mark',[[-.033,.105,z],[.003,.105,z-.022],[.031,.105,z+.01]],.007,brass);
  }
}

function oddAccessories(p,d){
  if(d.id==='bagpipes'){
    const leather=clothP(0x774f45);
    bevel(p,'leather reservoir',[-.244,0,-.247,.244,.235,.28],.095,leather);
    for(const [x,z,r] of [[-.16,-.201,.042],[0,-.173,.040],[.138,-.092,.035]]){
      tube(p,'upright drone pipe',V(x,.107,z),V(x*1.45,.28,z-.232),r,r*.79,8,wood);
      cyl(p,'ivory pipe stock','z',[x,.15,z-.046],r*1.23,.065,9,wax);
    }
    path(p,'hanging strap',[[-.203,.081,.08],[-.323,.044,.189],[-.327,.039,.355],[.198,.03,.376],[.233,.093,.13]],.021,hide);
    tube(p,'chanter',V(.127,.188,.156),V(.339,.096,.342),.052,.028,8,wood);
  }else{
    bevel(p,'terrarium frame',[-.303,0,-.239,.303,.064,.239],.027,iron);
    for(const x of [-.291,.291])p.box('glass side',[x-.011,.064,-.229,x+.011,.359,.229],glass,GLASS);
    for(const z of [-.224,.224])p.box('glass face',[-.29,.064,z-.009,.29,.359,z+.009],glass,GLASS);
    bevel(p,'mesh lid',[-.306,.345,-.248,.306,.386,.247],.023,iron);
    for(const x of [-.198,-.134,.189])path(p,'triffid stem',[[x,.068,.042],[x*.92,.182,.052],[x*1.14,.285,.088]],.014,flat(0x688454));
    cyl(p,'firefly glowing abdomen','z',[.012,.112,-.016],.071,.186,10,flat(0xbfc569),{glow:true},.038);
    cyl(p,'firefly head','z',[.012,.12,-.113],.035,.06,9,iron);
    for(const s of [-1,1]) tube(p,'folded insect wing',V(s*.036,.147,-.080),V(s*.102,.145,.093),.049,.01,8,glass,GLASS);
  }
}

function sculpted(p,d){
  const id=d.id;
  if(id==='etched_skull'){
    const bone=plasticP(0xd1c5a4);
    hull(p,'faceted cranium',[
      V(-.174,.127,-.151),V(.174,.127,-.151),V(-.229,.23,.079),V(.229,.23,.079),
      V(-.173,.372,.153),V(.173,.372,.153),V(-.137,.374,-.176),V(.137,.374,-.176),
      V(0,.426,-.035),V(0,.375,.24),V(-.145,.10,.1),V(.145,.10,.1),
    ],bone);
    for(const x of [-.095,.095]){
      bevel(p,'recessed eye socket',[x-.052,.177,-.168,x+.052,.236,-.147],.017,dark);
      bevel(p,'cheek ridge',[x-.062,.125,-.179,x+.059,.164,-.121],.018,bone);
    }
    bevel(p,'jaw and teeth',[-.104,0,-.16,.104,.109,.043],.025,bone);
    for(const x of [-.063,-.029,.009,.044,.069])p.box('interdental seam',[x-.003,.048,-.164,x+.003,.098,-.153],hide);
    path(p,'forehead etch',[[0,.36,-.179],[-.041,.307,-.163],[.004,.268,-.158],[.053,.311,-.165],[0,.36,-.181]],.009,hide);
    return;
  }
  if(id==='anvil_bronze'){
    const bronze=steelP(0xa77d4b);
    bevel(p,'anvil base',[-.29,0,-.17,.289,.109,.169],.033,bronze);
    bevel(p,'tapered waist',[-.192,.095,-.114,.185,.259,.114],.043,bronze);
    bevel(p,'flat working face',[-.32,.242,-.161,.26,.345,.161],.029,bronze);
    tube(p,'tapered horn',V(.223,.27,0),V(.489,.258,0),.12,.014,10,bronze);
    p.box('square hardy hole',[-.26,.345,-.073,-.16,.351,.013],dark);
    cyl(p,'round pritchel hole','y',[-.108,.346,.058],.035,.012,9,dark);
    return;
  }
  if(id==='leather_tarp'){
    cyl(p,'rolled sheet of leather','x',[0,.138,0],.137,.701,12,hide);
    for(const x of [-.19,.19]) cyl(p,'lash strap','x',[x,.138,0],.146,.042,12,clothP(0x585147),{open:true});
    for(const sign of [-1,1]){
      const roll=Array.from({length:22},(_,i)=>{
        const a=i*.68,r=.021+i*.005;
        return [sign*.351,.138+Math.cos(a)*r,Math.sin(a)*r];
      });
      path(p,'rolled edge of sheet',roll,.008,clothP(0xa37e60));
    }
    return;
  }
  if(id==='art_trident'){
    const alloy=steelP(0x85908a);
    tube(p,'unknown alloy haft',V(0,.05,.433),V(0,.061,-.231),.037,.035,8,alloy);
    path(p,'head shoulders',[[-.174,.066,-.271],[0,.065,-.211],[.174,.066,-.271]],.028,alloy);
    for(const x of [-.155,.155]) tube(p,'outer prong',V(x,.066,-.262),V(x*1.08,.095,-.472),.037,.009,8,alloy);
    tube(p,'translucent middle prong',V(0,.071,-.259),V(0,.086,-.50),.035,.007,8,flat(0x9eada8),GLASS);
    return;
  }
  for(const side of [-1,1]){
    const x=side*.112;
    path(p,'steel bird-shaped handle',[[0,.059,.027],[x,.059,.201],[x*1.42,.052,.312],[x,.052,.407],[x*.37,.053,.35],[x,.059,.203]],.031,steel);
    tube(p,'curved beak',V(x*1.11,.056,.294),V(x*1.77,.070,.248),.027,.007,8,brass);
    cutShape(p,'steel cutting arm',[[0,.049],[side*.068,-.098],[side*.126,-.414],[side*.076,-.37]],.037,steel,.032);
  }
  cyl(p,'pivot pin','y',[0,.07,.016],.054,.059,10,brass);
}

function otherworldlyHardware(p,d){
  const id=d.id;
  if(id.startsWith('exodii_usb')){
    bevel(p,'mismatched scrap shields',[-.14,0,-.281,.142,.114,.295],.038,iron);
    bevel(p,'asymmetric sheet metal strap',[-.159,.074,-.153,.159,.135,.126],.018,steel);
    path(p,'bundled wire',[[.105,.054,.25],[.166,.093,.196],[.187,.103,-.083],[.132,.08,-.169]],.019,hide);
    for(const x of [-.076,.002,.087]) tube(p,'nonstandard connector tine',V(x,.057,-.261),V(x*.84,.059,-.379+Math.abs(x)*.28),.023,.013,8,brass);
    p.box('data indicator',[-.047,.135,.021,.05,.147,.074],id.endsWith('full')?amber:dark,{glow:id.endsWith('full')});
    return;
  }
  if(id==='nl_safehouse_boiler'){
    const shell=steelP(0x5f6966);
    profile(p,'pot-bellied combustion vessel',[[.19,0],[.234,.095],[.306,.29],[.281,.46],[.19,.59],[.09,.632]],shell);
    bevel(p,'combustion opening',[-.179,.09,-.31,.18,.32,-.197],.044,dark);
    for(const x of [-.136,-.071,0,.071,.136])path(p,'hinged cage bar',[[x,.10,-.316],[x,.221,-.346],[x,.31,-.298]],.016,iron);
    for(const x of [-.096,0,.096])cyl(p,'unmarked gauge','z',[x,.466,-.231],.034,.044,10,steel);
    path(p,'side crank',[[.254,.232,0],[.343,.232,.02],[.355,.142,.075],[.394,.14,.075]],.025,brass);
    const hose=Array.from({length:28},(_,i)=>{
      const t=i/27,a=13*t;
      return [.099*Math.cos(a),.23+t*.23,.268+.09*Math.sin(a)];
    });
    path(p,'copper-wrapped hose',hose,.025,brass);
    bevel(p,'bulbous battery pack',[-.174,.15,.229,.131,.386,.408],.057,shell);
    return;
  }
  bevel(p,'surgical module hub',[-.16,.093,-.153,.16,.234,.152],.056,steel);
  for(const s of [-1,1]){
    for(const z of [-.129,.032,.194]){
      const large=z===.032,x=s*(large?.437:.344);
      path(p,'folded robotic arm',[[s*.121,.174,z],[s*.24,large?.329:.235,z+.057],[x,.114,z+.084]],large?.043:.028,iron);
      if(large&&s>0){
        bevel(p,'hand palm',[x-.054,.071,z+.045,x+.054,.143,z+.141],.018,steel);
        for(let i=0;i<7;i++)tube(p,'mechanical finger',V(x-.058+i*.018,.101,z+.135),V(x-.059+i*.018,.072,z+.203),.008,.005,7,steel);
      }else if(large){
        cyl(p,'camera dome','y',[x,.104,z+.087],.068,.082,12,glass,GLASS);
      }else{
        tube(p,'small interchangeable tool',V(x,.115,z+.084),V(x*1.17,.064,z+.111),.026,.010,8,steel);
      }
    }
  }
}

function finishingDetails(p,d){
  const id=d.id;
  if(id==='grapnel'){
    const rope=Array.from({length:29},(_,i)=>{
      const a=i*.49,r=.095+i*.005;
      return [Math.cos(a)*r,.038+i*.0012,.082+Math.sin(a)*r];
    });
    path(p,'coil of light cord',rope,.022,canvas);
    tube(p,'folded swivel stem',V(-.017,.055,-.101),V(.075,.065,-.264),.035,.032,9,steel);
    for(const s of [-1,1])path(p,'folding hook',[[.068,.064,-.239],[.068+s*.103,.063,-.311],[.068+s*.102,.06,-.418],[.068+s*.052,.072,-.404]],.025,iron);
    return;
  }
  if(id==='glass_thermometer'){
    cyl(p,'glass thermometer stem','z',[0,.065,.02],.046,.76,12,glass,GLASS);
    cyl(p,'glass bulb','z',[0,.065,-.379],.079,.123,12,glass,GLASS);
    tube(p,'mercury column',V(0,.065,-.403),V(0,.065,.251),.013,.008,8,steel);
    for(let n=0;n<10;n++){
      const z=-.27+n*.064, x=n%3===0?.025:.012;
      path(p,'etched graduation',[[x,.106,z],[.036,.104,z]],.004,iron);
    }
    return;
  }
  if(id.startsWith('firecracker_pack')){
    const paper=plasticP(0xa85543);
    bevel(p,'paper bundle',[-.259,0,-.18,.256,.109,.179],.031,paper);
    for(let x=-.20;x<=.201;x+=.10) for(let z=-.135;z<=.136;z+=.068) {
      cyl(p,'red paper end','y',[x,.109,z],.031,.022,8,paper);
    }
    path(p,'folded label strap',[[-.24,.039,-.034],[-.21,.126,-.034],[.21,.126,-.034],[.245,.039,-.035]],.019,canvas);
    path(p,'single visible tab',[[.13,.105,.098],[.202,.133,.213],[.283,.094,.249]],.015,dark);
    if(d.active) flame(p,.284,.097,.249,.025,.049);
    return;
  }
  if(id==='fanning_mill'){
    for(const x of [-.24,.24])for(const z of [-.17,.17])p.box('wooden leg',[x-.027,0,z-.023,x+.027,.31,z+.023],wood);
    bevel(p,'sloping wooden grain chute',[-.269,.241,-.19,.27,.345,.255],.027,wood);
    bevel(p,'open feed hopper',[-.209,.305,-.144,.208,.459,.12],.031,wood);
    const bellows=hide;
    outline(p,'side leather bellows',[[-.17,.106],[-.119,.058],[.181,.065],[.222,.153],[.143,.249],[-.127,.25]],.11,bellows,.14);
    path(p,'crank and grip',[[.27,.303,-.025],[.324,.295,-.025],[.339,.171,.002],[.385,.172,.008]],.025,steel);
    return;
  }
  if(id==='forge'){
    bevel(p,'insulated electric forge cabinet',[-.31,0,-.258,.309,.472,.258],.054,iron);
    bevel(p,'recessed heating chamber',[-.226,.108,-.268,.226,.371,-.216],.025,dark);
    for(const x of [-.172,.172])path(p,'ceramic chamber shoulder',[[x,.136,-.275],[x,.315,-.275],[x*.71,.355,-.277]],.022,wax);
    for(let n=0;n<4;n++)p.box('control indicator',[-.146+n*.082,.418,-.261,-.101+n*.082,.441,-.252],dark);
    path(p,'power lead',[[.18,.069,.256],[.312,.037,.299],[.354,.033,.188],[.347,.034,.087]],.024,rubber);
    return;
  }
  bevel(p,'homemade sealer body',[-.33,0,-.178,.33,.157,.178],.03,iron);
  bevel(p,'hinged sealing arm',[-.027,.136,-.144,.318,.19,.144],.014,rubber);
  for(const x of [-.267,-.161])cyl(p,'air pump pod','y',[x,.174,-.006],.064,.107,10,steel);
  path(p,'vacuum hose',[[-.282,.154,.019],[-.358,.108,.227],[-.225,.068,.282],[.071,.067,.221]],.027,rubber);
  p.box('switch',[-.098,.154,-.138,-.048,.181,-.092],brass);
}

const groups=[
  [flameTools,'candle_lit candle_small_lit torch torch_lit glowstick_lit handflare_lit sigflare_lit'],
  [workshopItem,'carver_off carver_on makeshift_welding_blanket manual_tire_changer fake_tire_changer hoof_stand welder_crude welding_kit'],
  [equestrian,'horse_tack hoof_pick clinch_block clinch_cutter'],
  [strange,'architect_cube vortex_stone portal telepad teleporter unstable_rift migo_bio_tech beckoning_stone calming_stone escape_stone'],
  [exoticHandTool,'exodii_digger exodii_prybar nl_laser_mass_indexer nl_overgrown_halligan'],
  [containers,'water_filter_sand char_purifier char_purifier_clay crystal_urn porcelain_urn'],
  [foldedTransport,'folded_bicycle folded_wheelchair_generic'],
  [collapsible,'clothes_hanger teleumbrella-extended'],
  [shapedHandTool,'bronze_shears distaff_spindle scraper_steel primitive_shovel scythe_fake bronze_brush_pole'],
  [artTools,'art_club art_dagger art_spear'],
  [oddAccessories,'bagpipes firefly_terrarium'],
  [sculpted,'etched_skull anvil_bronze leather_tarp art_trident altered_scissors'],
  [otherworldlyHardware,'exodii_usb_stick exodii_usb_stick_full nl_safehouse_boiler nl_robo_surg_app'],
  [finishingDetails,'grapnel glass_thermometer firecracker_pack firecracker_pack_act fanning_mill forge makeshift_sealer'],
];

export const TOOL_PROP_REDRAWS=Object.fromEntries(groups.flatMap(([build,ids])=>ids.split(' ').map((id)=>[id,build])));
