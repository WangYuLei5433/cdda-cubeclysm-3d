import { cyl } from './lowpoly.js';
import { flat, layers, speckle } from './props.js';
import { fill, rng, shade } from './paint.js';
import { block, panel } from './magazine-shells.js';

const PALETTES = {
  brass: [0xa89163, 0x6b604c, true],
  bronze: [0x8d7046, 0x574e37, true],
  steel: [0x758087, 0x465057, true],
  alloy: [0xa1abad, 0x697279, true],
  lead: [0x73787b, 0x4a5257, true],
  painted: [0x65715c, 0x424d40, false],
  polymer: [0x6d7163, 0x494d46, false],
  technical: [0x65767c, 0x404d54, false],
  aged: [0x746851, 0x49443a, true],
  carbon: [0x3d464b, 0x252f32, false],
  wood: [0x9b774f, 0x664d34, false],
  bone: [0xb8a98a, 0x706850, false],
  stone: [0x76926e, 0x4e6c54, false],
  glass: [0x7c9294, 0x4e6568, false],
  wax: [0xd2c3a6, 0xa99c83, false],
  paper: [0xb8aa91, 0x867b5f, false],
  cloth: [0x85795d, 0x534c3a, false],
  clay: [0xa06c51, 0x784b39, false],
};

export function ammunitionPaint(d) {
  const [base, dark, metal] = PALETTES[d.finish];
  const rough = d.details.includes('rough') || d.details.includes('worn') || d.details.includes('scuffed');
  const soot = d.details.includes('soot');
  const body = soot ? shade(base, .78) : rough ? shade(base, .91) : base;
  const texture = (color, key, detail = rough ? .15 : .10) => speckle(d.id + key, color, [shade(color, 1 + detail), shade(color, 1 - detail)], rough ? .30 : .19);
  const grime = (ctx, x, y, w, h, face) => {
    if (!rough && !soot) return;
    const random = rng(d.id + face);
    const count = Math.max(1, Math.floor(w * h / 230));
    for (let i = 0; i < count; i++) {
      const ox = Math.floor(random() * w), oy = Math.floor(random() * h);
      fill(ctx, x + ox, y + oy, Math.min(w - ox, 2), 1, shade(body, .73));
    }
  };
  return {
    shell: layers(texture(body, 'body'), grime),
    rim: texture(dark, 'edge'),
    accent: texture(d.accent, 'accent'),
    copper: texture(0xaf7856, 'copper'),
    neutral: texture(0x909b9c, 'neutral'),
    cloth: texture(0xa79a7d, 'textile'),
    wax: texture(0xccba91, 'wax'),
    metal: metal ? { metal:true } : {},
  };
}

// The bars describe a stylised painted exterior along X. The caps are closed faces of the prop.
export function axial(p, name, s, y, z, segments, sides = 10) {
  let previous = segments[0];
  for (const part of segments.slice(1)) {
    const [x0, r0] = previous;
    const [x1, r1, paint, opts] = part;
    cyl(p, name, 'x', [(x0 + x1) * s / 2, y, z], r0 * s, (x1 - x0) * s, sides, paint, opts, r1 * s);
    previous = part;
  }
}

function accentFace(p, name, s, x, y, w, color, variant) {
  const ink = layers(flat(color), (ctx, tx, ty, tw, th) => {
    if (tw < 5 || th < 4) return;
    const line = Math.max(1, Math.floor(th * .12));
    fill(ctx, tx + 1, ty + line, Math.max(1, tw - 2), line, shade(color, 1.35));
    if (variant === 'warning' && th > 6) fill(ctx, tx + 2, ty + th - 2, Math.max(1, tw - 4), 1, 0xe0c99a);
  });
  panel(p, name, x * s, 0, w * s, Math.min(w * .72, .16) * s, y * s, ink);
}

export function roundProp(p, d, a) {
  const s = d.span;
  const long = d.shape === 'longRound';
  const broad = d.details.includes('broadBody');
  const radius = long ? broad || d.details.includes('heavy') ? .146 : .111 : s < .024 ? .142 : .182;
  const r = radius;
  const softTip = d.details.includes('softTip');
  const nose = d.variant === 'lead' && !softTip ? a.neutral : d.variant === 'blank' ? a.shell : a.copper;
  const end = d.variant === 'blank' ? r * .29 : d.variant === 'cup' || d.details.includes('rounded') ? r * .41 : long ? r * .14 : r * .42;
  const color = d.variant === 'capsule' ? a.accent : nose;
  const shoulder = long && !broad ? .07 : .15;
  const y = r * s;
  axial(p, 'closed metallic exterior', s, y, 0, [
    [-.50,r*.89],[-.46,r,a.rim,a.metal],[-.38,r*.93,a.shell,a.metal],
    [shoulder,r*.90,a.shell,a.metal],[shoulder+.076,long&&!broad?r*.66:r*.87,a.shell,a.metal],
    [.33,long&&!broad?r*.60:r*.77,color,a.metal],[.46,end*1.40,color,a.metal],
    [.50,end,d.variant==='cup'?a.rim:softTip?a.neutral:color,a.metal],
  ]);
  if (d.variant === 'capsule') {
    const gloss = layers(a.accent,(ctx,x,y0,w,h)=>fill(ctx,x+1,y0+1,Math.max(1,w-2),1,0xb5c8bc));
    cyl(p,'translucent capsule sleeve','x',[s*.355,y,0],r*s*.81,s*.23,10,gloss,{glass:true},r*s*.51);
  }
}

export function shellProp(p, d, a) {
  const s = d.span;
  const large = d.shape === 'largeShell';
  const short = d.id.includes('273x44');
  const r = large ? short ? .23 : .16 : d.id.includes('410shot') ? .113 : .165;
  const y = s*r;
  const body = large ? a.shell : a.accent;
  const front = ({slug:a.neutral,wax:a.wax,soft:a.cloth,trainer:a.accent,signal:a.accent})[d.variant] ?? a.rim;
  const frontMetal = ['slug','trainer'].includes(d.variant) ? {metal:true} : {};
  axial(p,'painted shotshell casing',s,y,0,[
    [-.5,r*.94],[-.452,r,a.neutral,{metal:true}],[-.305,r*.98,a.copper,{metal:true}],
    [-.265,r*.96,body],[.33,r*.95,body],
    [.455,r*.86,front,frontMetal],[.5,r*(d.variant==='slug'?.64:.78),front,frontMetal],
  ],12);
  if (!large && d.variant === 'recessed') {
    cyl(p,'darker face stamp','x',[s*.5003,y,0],s*r*.53,s*.001,8,a.rim);
  }
}

export function blockProp(p,d,a) {
  const s=d.span;
  const rectangular=d.variant==='rectangular';
  const t=rectangular?.27:.36, w=rectangular?.30:.40;
  block(p,'matte rectangular body',-.083*s,0,.834*s,w*s,0,t*s,a.shell);
  block(p,'coloured nose panel',.364*s,0,.272*s,w*.83*s,.025*s,t*.83*s,a.accent);
  block(p,'rear face band',-.447*s,0,.106*s,w*1.03*s,.01*s,t*1.03*s,a.rim);
  accentFace(p,'small inventory stencil',s,.029,t+.001,.205,d.accent,'warning');
}

export function canisterProp(p,d,a) {
  const s=d.span, r=d.variant==='coveredFace'?.252:.218;
  const y=s*r;
  const top = d.variant==='soft' ? a.accent : d.variant==='coveredFace' ? a.rim : a.accent;
  axial(p,'short canister exterior',s,y,0,[
    [-.5,r*.82],[-.44,r,a.rim,a.metal],[-.30,r*.95,a.shell,a.metal],
    [.18,r*.93,a.shell,a.metal],[.31,r*.94,top],[.45,r*.83,top],[.5,r*.67,top],
  ],12);
  if (d.variant==='coveredFace') {
    cyl(p,'coloured inspection cover','x',[s*.453,y,0],r*s*.78,s*.095,12,a.accent);
  }
}

export function heavyProp(p,d,a) {
  const s=d.span;
  const sleeve = d.shape==='tube';
  const finned = d.shape==='finned';
  const radius = sleeve ? .115 : d.variant==='bulb' ? .205 : d.id==='120mm_HEAT' ? .185 : .13;
  const r=radius, y=s*r;
  const capRadius=d.variant==='point'?r*.24:sleeve?r*.83:d.variant==='canister'?r*.75:r*.40;
  const brow = d.variant==='bulb' ? .08 : sleeve ? .36 : .26;
  const color = d.variant==='smoke' ? a.neutral : a.accent;
  axial(p,'stylised sealed projectile prop',s,y,0,[
    [-.5,r*.71],[-.438,r*.88,a.rim,a.metal],[-.32,sleeve?r:r*.78,a.shell,a.metal],
    [-.15,d.variant==='bulb'?r*.70:r*.95,a.shell,a.metal],
    [brow,r,a.shell,a.metal],[brow+.055,r*.98,color], [.46,capRadius*1.14,color],[.50,capRadius,a.rim],
  ],10);
  if (sleeve) {
    for(const x of [-.38,.285]) cyl(p,'transport sleeve collar','x',[x*s,y,0],r*s*1.11,s*.059,12,a.rim);
    block(p,'transport identification plate',s*-.025,0,s*.21,s*.125,y+r*s*.78,s*.034,a.accent);
  }
  if (finned) {
    for (const z of [-.10,.10]) block(p,'rear silhouette fins',-.370*s,s*z,s*.214,s*.091,s*.027,s*.117,a.rim);
    block(p,'upper silhouette fin',-.370*s,0,s*.214,s*.065,y+s*r*.59,s*.101,a.rim);
  }
  if (d.details.includes('rough')) {
    block(p,'weathered casing patch',.115*s,0,s*.16,s*.09,y+r*s*.76,s*.027,a.rim,a.metal);
  }
}
