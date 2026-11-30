import { blob, clothP, knitP, plasticP, speckle, steelP, woodP } from './item-kit.js';
import { bevel, cyl, path } from './common-loot-kit.js';
import { cutShape, oval, profile } from './item-workshop-kit.js';

const gold = steelP(0xcda44f);
const silver = steelP(0xaebdc5);
const platinum = steelP(0xdddbd8);
const brass = steelP(0x947142);
const black = plasticP(0x343138);
const red = plasticP(0xac3943);
const ivory = plasticP(0xeae0c7);
const polished = { metal: true };

// Colour and cut are chosen independently. A dark onyx cabochon has no pointed pavilion.
const gems = {
  alexandrite: [0x4e9484, 8, .76], amethyst: [0xac61c5, 6, .71], aquamarine: [0x60c9df, 8, .62],
  'blue topaz': [0x3977c9, 8, .8], citrine: [0xea9e2f, 8, .72], diamond: [0xadc8d9, 10, 1],
  emerald: [0x3ab67c, 4, .71], garnet: [0x922a4a, 8, .75], onyx: [0x343040, 10, .9],
  opal: [0x9ee3c7, 12, .85], pearl: [0xf5dfc9, 10, 1], peridot: [0xabc54e, 6, .84],
  ruby: [0xe34b6e, 10, .89], sapphire: [0x4c56c3, 8, .81], tourmaline: [0x587e61, 6, .56],
};

function band(p, name, x, z, rx, rz, width, rise, paint, y = 0) {
  profile(p, name, [
    [1-width, y], [.96, y], [1, y+rise*.24], [1, y+rise*.78],
    [.95, y+rise], [1-width, y+rise], [1-width, y],
  ], paint, { at: [x,z], scale: [rx,rz], sides: 18, ...polished });
}

function setting(p, x, y, z, r, metal, gem) {
  const [color, sides, shape] = gem;
  cyl(p, 'bezel', 'y', [x,y+r*.09,z], r*1.08, r*.24, sides, metal, polished);
  if (gem === gems.pearl) {
    blob(p, 'round pearl', [r,r*.79,r], [x,y+r*.73,z], ivory, {}, 4, 10);
    return;
  }
  if (gem===gems.onyx || gem===gems.opal) {
    const paint=gem===gems.onyx?plasticP(color):speckle('opal iridescent flecks',0x9bbdb8,[0x879fc1,0xb56c9d,0xc7a88c,0x83bcaa],.46);
    blob(p,'polished cabochon',[r,r*.39,r*shape],[x,y+r*.44,z],paint,{},5,12);
    return;
  }
  const diamond=gem===gems.diamond;
  const paint=diamond?speckle('diamond facets',color,[0xe1edf2,0x8eafc9,0xafd1d7],.31):plasticP(color);
  const table=diamond?.51:.71, crown=diamond?.99:.83;
  profile(p, 'faceted stone', [
    [0,y+r*.12],[r*.69,y+r*.18],[r,y+r*.46],[r*.93,y+r*.57],[r*table,y+r*crown],[0,y+r*crown],
  ],paint,{at:[x,z],scale:[1,shape],sides});
}

function chain(p, name, x, z, rx, rz, paint, fine = false) {
  const line = [...oval(x,z,rx,rz,fine ? 26 : 18),[x+rx,z]].map(([a,b]) => [a,.027,b]);
  path(p,name,line,fine ? .014 : .022,paint);
  bevel(p,'chain clasp',[-.034,.014,z-rz-.027,.039,.054,z-rz+.032],.01,paint,polished);
}

function shellOrBead(p, id) {
  const cowrie = id.includes('cowrie');
  const strand = !id.includes('hair');
  const necklace = id.includes('necklace');
  const wooden = id.includes('wooden');
  const paint = cowrie ? ivory : wooden ? woodP(0x9c693f) : silver;
  if (strand) chain(p,'string for shells',0,0,.375,necklace ? .44 : .32,clothP(0x7f654f));
  const positions = strand ? oval(0,0,.375,necklace ? .44 : .32,necklace ? 16 : 12) :
    [[-.29,-.14],[-.09,-.16],[.16,-.13],[.33,.056],[-.18,.13],[.05,.16]];
  for (const [x,z] of positions) {
    if (cowrie) {
      blob(p,'cowrie shell', [.062,.035,.082],[x,.048,z],paint,{},4,8);
      path(p,'cowrie slit',[[x,.082,z-.051],[x-.01,.085,z],[x,.082,z+.049]],.009,woodP(0x71514a));
    } else {
      band(p,'bored braid bead',x,z,.072,.071,.38,.106,paint);
      band(p,'bead rim',x,z,.077,.077,.31,.027,paint,.088);
    }
  }
}

function costume(p, id) {
  const cat = id.startsWith('fur_cat');
  if (id.endsWith('_tail')) {
    const line = [[-.403,.046,.109],[-.264,.052,-.142],[-.053,.059,-.211],[.146,.059,-.087],[.294,.056,.045],[.348,.055,.207]];
    path(p,cat ? 'tawny plush tail' : 'red costume tail',line,cat ? .06 : .027,cat ? knitP(0xac7954) : red);
    if (!cat) cutShape(p,'pointed red spade',[[.304,.16],[.401,.173],[.425,.216],[.393,.317],[.289,.259],[.277,.215]],.035,red,.037);
    bevel(p,'costume belt clip',[-.441,.017,.076,-.367,.076,.158],.012,black);
    return;
  }
  const rim = Array.from({length:21},(_,i)=>{
    const a=(139+i*13.1)*Math.PI/180;
    return [.43*Math.cos(a),.31*Math.sin(a)];
  });
  path(p,'open plastic headband',rim.map(([x,z]) => [x,.031,z]),.024,black);
  if (id === 'angel_halo_headband') {
    for (const s of [-1,1]) path(p,'halo support wire',[[s*.27,.041,-.19],[s*.22,.3,-.17]],.015,silver);
    const halo = oval(0,-.12,.33,.213,18);
    path(p,'fluffy cream halo',[...halo,halo[0]].map(([x,z]) => [x,.304,z]),.04,knitP(0xf2e7ce));
    return;
  }
  for (const s of [-1,1]) {
    const x=s*.244, z=-.253;
    const parent=p.group(cat?'upright cat ear':'upright rabbit ear',{at:[x,.067,z],rotX:-1.31,rotZ:-s*.15});
    const ear=cat ? [[-.112,-.018],[.112,-.01],[s*.037,.25]] :
      [[-.087,-.012],[.086,-.018],[s*.112,.23],[s*.093,.431],[s*.023,.502],[s*-.05,.457],[s*-.087,.289]];
    const fur=knitP(cat?0x946d56:0x403b47);
    cutShape(p,cat?'tawny cat ear':'long black rabbit ear',ear,.064,fur,0,[],{parent});
    const inner=ear.map(([a,b])=>[a*.69,b*.76+.034]);
    cutShape(p,'soft pink ear lining',inner,.013,clothP(cat?0xb47c78:0xa27183),.063,[],{parent});
    blob(p,'soft ear attachment',[.103,.061,.053],[x,.052,z],fur,{},3,8);

  }
}

function pendant(p, id) {
  const polishedChain = id.startsWith('fancy_');
  const rifle = id.includes('rifle_');
  const ordnance = id.includes('ord');
  chain(p,'necklace strand',0,-.111,.38,.303,polishedChain ? silver : clothP(0x755d4a),polishedChain);
  const r = ordnance ? .146 : rifle ? .068 : .084;
  const length = ordnance ? .303 : rifle ? .30 : .205;
  const parent = p.group('empty casing pendant axis',{ at:[0,r+.003,.135], rotX:Math.PI/2 });
  const paint = polishedChain ? gold : brass;
  profile(p,'hollow pendant',[
    [0,0],[r*1.14,0],[r*1.14,.035],[r*.99,.046],[r*.96,length*.56],
    [r*(rifle ? .62 : .94),length*.76],[r*(rifle ? .62 : .94),length],
    [r*(rifle ? .47 : .79),length],[r*(rifle ? .47 : .79),length*.7],[0,length*.68],
  ],paint,{ parent, sides:12, ...polished });
}

export function jewel(p, {id,name}) {
  const metal = name.includes('gold') ? gold : name.includes('platinum') ? platinum : silver;
  const gem = Object.entries(gems).find(([n]) => name.startsWith(n))?.[1];
  if (/cartridge_necklace/.test(id)) return pendant(p,id);
  if (/cowrie|hair_beads/.test(id)) return shellOrBead(p,id);
  if (/halo|bunny_ears|fur_cat|devil_tail/.test(id)) return costume(p,id);
  if (id === 'ear_spool') {
    band(p,'spool flange',0,0,.42,.42,.30,.072,black);
    band(p,'spool tunnel',0,0,.34,.34,.17,.172,black,.062);
    band(p,'spool flange',0,0,.424,.424,.30,.072,silver,.227);
    return;
  }
  if (id === 'gold_nose_ring_stud') {
    path(p,'bent gold stud',[[-.30,.05,.19],[-.20,.05,.19],[-.123,.05,.074],[-.13,.052,-.13],[.045,.052,-.21],[.212,.06,-.158]],.041,gold,polished);
    blob(p,'gold stud head',[.095,.077,.095],[.229,.09,-.158],gold,polished,4,8);
    return;
  }
  if (id === 'cuffs') {
    for(const x of [-.237,.237]) {
      cutShape(p,'white detachable cuff',oval(x,0,.204,.27,12),.123,clothP(0xebebdf),0,[oval(x,-.006,.153,.218,12)]);
      cyl(p,'cuff button','y',[x+.14,.135,.102],.036,.026,8,ivory);
    }
    return;
  }
  if (id === 'service_medal') {
    cutShape(p,'folded service ribbon',[[-.171,-.43],[.171,-.43],[.171,-.056],[0,.055],[-.171,-.056]],.068,clothP(0x4d6678));
    for (const x of [-.091,.091]) bevel(p,'ribbon stripe',[x-.025,.063,-.426,x+.025,.079,-.065],.005,clothP(0xb94146));
    band(p,'medal suspension loop',0,.059,.079,.097,.35,.076,brass);
    cyl(p,'service medallion','y',[0,.055,.258],.203,.094,16,gold,polished);
    const star=Array.from({length:10},(_,i)=>{const a=i*Math.PI/5,r=i%2?.066:.141; return [r*Math.sin(a),.254-r*Math.cos(a)];});
    cutShape(p,'raised award star',star,.018,brass,.104);
    return;
  }
  if (id === 'necklace_teeth') {
    chain(p,'tooth necklace cord',0,-.09,.39,.326,clothP(0x745a44));
    for (const [x,z,s] of [[-.27,.117,.61],[-.17,.198,.82],[0,.233,1],[.16,.194,.84],[.27,.117,.63]]) {
      cutShape(p,'ivory tooth',[[x-.06*s,z],[x+.055*s,z-.015],[x+.049*s,z+.079*s],[x+.007*s,z+.181*s],[x-.032*s,z+.127*s]],.068,ivory,.021);
    }
    return;
  }
  if (name.includes('dental grill')) {
    for (const [x,z,w] of [[-.31,.093,.096],[-.228,-.056,.08],[-.119,-.142,.085],[0,-.17,.091],[.116,-.144,.085],[.224,-.058,.08],[.311,.09,.096]]) {
      bevel(p,'tooth-shaped cap',[x-w/2-.009,0,z-.08,x+w/2+.009,.129,z+.081],.026,silver,polished);
      setting(p,x,.119,z-.011,.045,silver,gem);
    }
    return;
  }
  if (name.includes('earrings')) {
    for (const x of [-.245,.245]) {
      const hook=Array.from({length:16},(_,i)=>{
        const a=-1.02+Math.PI*1.67*i/15;
        return [x+Math.cos(a)*.128,.024,-.082+Math.sin(a)*.206];
      });
      path(p,'light curved earring hook',hook,.017,metal,polished);
      if (gem) {
        band(p,'tiny pendant jump ring',x-.064,.139,.055,.078,.31,.038,metal,.015);
        setting(p,x-.064,.035,.246,.091,metal,gem);
      } else {
        blob(p,'plain platinum clasp',[.058,.024,.029],hook.at(-1),metal,polished,4,8);
      }
    }
    return;
  }
  if (name.endsWith('cufflinks')) {
    for (const x of [-.252,.252]) {
      bevel(p,'cufflink crossbar',[x-.126,0,.054,x+.126,.061,.157],.024,metal,polished);
      cyl(p,'cufflink post','y',[x,.095,.046],.048,.153,8,metal,polished);
      bevel(p,'cufflink face',[x-.172,.143,-.16,x+.172,.219,.122],.047,metal,polished);
      setting(p,x,.212,-.023,.12,metal,gem);
    }
    return;
  }
  if (name.endsWith('bracelet')) {
    band(p,'bracelet shank',0,0,.401,.324,.17,.077,metal);
    for (const [x,z] of oval(0,0,.383,.307,10)) setting(p,x,.072,z,.065,metal,gem);
    return;
  }
  if (name.endsWith('necklace')) {
    chain(p,'precious metal chain',0,-.12,.361,.31,metal,true);
    band(p,'pendant bail',0,.206,.06,.081,.37,.042,metal,.016);
    setting(p,0,.029,.328,.134,metal,gem);
    return;
  }
  if (name.endsWith('tiara')) {
    const half=Array.from({length:23},(_,i)=>{
      const a=(138+i*(264/22))*Math.PI/180;
      return [.411*Math.cos(a),.034,.33*Math.sin(a)];
    });
    path(p,'continuous tiara band open at the back',half,.026,metal,polished);
    const rim=x=>-.33*Math.sqrt(1-(x/.411)**2);
    const peaks=[[-.294,.114],[-.153,.206],[0,.292],[.153,.206],[.294,.114]];
    for (const [x,y] of peaks) {
      const z=rim(x), left=x-.068, right=x+.068;
      path(p,'pierced tiara arch joined to band',[[left,.037,rim(left)],[x,y,z-.013],[right,.037,rim(right)]],.022,metal,polished);
      setting(p,x,y-.013,z-.018,.052,metal,gem);
    }
    return;
  }
  if (name.endsWith(' ring')) {
    band(p,'open finger band',0,.065,.303,.292,.22,.104,metal);
    setting(p,0,.083,-.21,.166,metal,gem);
    return;
  }
  throw new Error(`Unknown jewelry: ${id}`);
}
