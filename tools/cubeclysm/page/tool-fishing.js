import { V, bevel, cyl, flat, path, plasticP, rubber, steelP, tube } from './common-loot-kit.js';
import { woodP } from './item-kit.js';
import { profile } from './item-workshop-kit.js';

const steel = steelP(0xa3aeaf);
const dark = steelP(0x414b50);
const line = flat(0xbec6a1);
const cork = woodP(0xb89163);
const blue = plasticP(0x426a89);
const green = plasticP(0x3f7b73);
const red = plasticP(0x904e42);
const gold = steelP(0xbf9c61);

// Build the blanks and their fittings in metres. Distance is measured from the butt,
// toward the tip along -Z. The shaft lies on its side with the reel and guides beside it.
function segment(p, name, x, y, from, to, r0, r1, paint) {
  return tube(p, name, V(x, y, -from), V(x, y, -to), r0, r1, 9, paint);
}

function collar(p, name, x, y, distance, radius, length, paint) {
  return cyl(p, name, 'z', [x, y, -distance], radius, length, 12, paint);
}

function loop(p, name, x, y, z, radius, wire, paint) {
  const mount = p.group('guide mount', { at: [x, y, z], rotX: Math.PI / 2 });
  profile(p, name, [
    [radius-wire,0], [radius,-wire], [radius+wire,0], [radius,wire], [radius-wire,0],
  ], paint, { sides: 10, parent: mount });
}

function guide(p, x, y, distance, radius, finish) {
  const z = -distance;
  const eye = x + radius * 1.45;
  loop(p, 'line guide ring', eye, y, z, radius, .0016, steel);
  path(p, 'guide foot', [[x,y,z+.028],[x+radius*.51,y,z+.003],[x,y,z-.022]], .002, dark);
  collar(p, 'colored guide wrap', x, y, distance-.024, radius*.45+.004, .014, finish);
  return [eye, y, z];
}

function spinningReel(p, x, y, distance, finish) {
  const z = -distance;
  const center = x + .054;
  bevel(p, 'reel seat', [x-.013,y-.011,z-.036,x+.016,y+.014,z+.043], .005, dark);
  path(p, 'reel stem', [[x+.014,y,z+.027],[x+.037,y,z+.034],[center,y,z+.007]], .009, finish);
  collar(p, 'spinning-reel housing', center, y, distance-.017, .029, .032, dark);
  collar(p, 'wound fishing line', center, y, distance+.024, .024, .035, line);
  collar(p, 'spool lip', center, y, distance+.045, .030, .008, steel);
  const bail = Array.from({ length: 9 }, (_, i) => {
    const angle = -.66 + i * Math.PI / 6;
    return [center + Math.cos(angle)*.035, y + Math.sin(angle)*.035, z-.028-Math.sin(angle)*.007];
  });
  path(p, 'curved bail wire', bail, .0025, steel);
  path(p, 'crank arm', [[center,y+.024,z+.006],[center-.008,y+.051,z+.022],[center+.020,y+.062,z+.035]], .004, steel);
  bevel(p, 'crank knob', [center+.014,y+.052,z+.028,center+.038,y+.072,z+.043], .005, rubber);
  return [center, y, z-.047];
}

function grip(p, distance, x, y, finish, professional) {
  const material = professional ? cork : rubber;
  collar(p, 'butt cap', x, y, distance+.010, .020, .019, finish);
  segment(p, 'rear grip', x, y, distance+.019, distance+.166, .018, .017, material);
  segment(p, 'reel-seat sleeve', x, y, distance+.166, distance+.232, .012, .012, dark);
  segment(p, 'front grip', x, y, distance+.232, distance+.296, .015, .010, material);
  for (const part of [.167,.224,.291]) collar(p, 'locking ring', x, y, distance+part, .015, .009, finish);
}

function basicRod(p, length) {
  const wood = woodP(0x8f6945);
  const knots = [
    [0,.027,0], [.018,.029,-length*.23], [-.013,.025,-length*.48],
    [.013,.033,-length*.75], [.024,.046,-length],
  ];
  for (let i = 1; i < knots.length; i++) {
    tube(p, 'uneven wood shaft', V(...knots[i-1]), V(...knots[i]), .021-i*.003, .018-i*.003, 8, wood);
  }
  for (const fraction of [.03,.055,.076]) collar(p, 'cord wrapping around tip', .024, .046, length*(1-fraction), .009, .010, cork);
  path(p, 'loose knotted line', [[.025,.044,-length],[.08,.019,-length*.91],[.113,.007,-length*.72],[.159,.007,-length*.65],[.177,.011,-length*.51]], .0019, line);
  path(p, 'bare hook', [[.177,.012,-length*.51],[.181,.011,-length*.47],[.203,.010,-length*.465],[.217,.010,-length*.49],[.212,.014,-length*.505]], .0026, steel);
}

// The two sections are one metre each, with a 10 cm insertion in the assembled state.
const twoPieceSection = 1;
const twoPieceInsertion = .10;
const blueTip = plasticP(0x365571);
const ferrule = steelP(0x788c99);

function lowerSection(p, x, y) {
  grip(p, 0, x, y, blue, false);
  segment(p, 'lower blue rod blank', x, y, .285, .973, .012, .007, blue);
  collar(p, 'lower ferrule binding', x, y, .942, .009, .033, blue);
  const socket = p.group('female ferrule socket', { at:[x,y,-twoPieceSection], rotX:Math.PI/2 });
  profile(p, 'open end of female ferrule', [
    [.0055,0], [.0086,0], [.0086,.044], [.0055,.044], [.0055,0],
  ], ferrule, { sides:12, parent:socket });
  const reel = spinningReel(p, x, y, .205, blue);
  const guides = [[.509,.020],[.749,.014]].map(([z,r]) => guide(p,x,y,z,r,blue));
  return { reel, guides };
}

function upperSection(p, x, y, offset) {
  segment(p, 'male insertion end', x, y, offset, offset+twoPieceInsertion, .0044, .0051, ferrule);
  collar(p, 'upper ferrule shoulder', x, y, offset+twoPieceInsertion+.007, .0078, .015, blueTip);
  segment(p, 'upper blue tip section', x, y, offset+twoPieceInsertion, offset+twoPieceSection, .0075, .0021, blueTip);
  return [[.214,.012],[.423,.0105],[.624,.0087],[.809,.0068],[.974,.0055]]
    .map(([distance,radius]) => guide(p,x,y,offset+distance,radius,blueTip));
}

function twoPieceRod(p, packed) {
  const y=.039;
  const { reel, guides } = lowerSection(p, 0, y);
  if (!packed) {
    const upper = upperSection(p, 0, y, twoPieceSection-twoPieceInsertion);
    path(p, 'line through both rod sections', [reel,...guides,...upper], .0011, line);
    return;
  }

  // The spare tip goes beside the butt, across from the reel. Keeping the ferrules
  // visible makes the disassembled state recognizable at inventory scale.
  const x=-.052;
  upperSection(p, x, y, 0);
  for (const z of [-.363,-.835]) {
    path(p, 'close-fitting rod keeper strap', [
      [x-.011,y-.010,z],[x-.012,y+.009,z],[x+.002,y+.012,z],
      [.010,y+.012,z],[.013,y-.005,z],[.004,y-.011,z],[x-.011,y-.010,z],
    ], .0038, rubber);
  }
}

function commercialRod(p, id, length) {
  const professional=id==='fishing_rod_professional';
  const telescope=id.includes('_tele');
  const packed=id.endsWith('_packed');
  const finish=professional?red:telescope?green:blue;
  const y=.039;
  grip(p, 0, 0, y, finish, professional);
  const reel = spinningReel(p, 0, y, .205, finish);
  let guides = [];
  if(telescope) {
    const from=.273;
    const count=packed?4:6;
    const section=(length-from)/count;
    for(let i=0;i<count;i++) {
      const start=from+section*i, end=start+section;
      const radius=.012-i*.00165;
      segment(p, 'nested tapered rod section', 0, y, start-.006, end, radius, radius*.72, i%2?dark:finish);
      collar(p, 'telescoping sleeve', 0, y, start+.006, radius+.0019, packed?.011:.016, steel);
      if(!packed) guides.push(guide(p, 0, y, end-.025, .016-i*.0018, finish));
    }
    if(packed) collar(p, 'protective cap over nested tip', 0, y, length-.018, .013, .036, rubber);
  } else {
    const joint=length*.53;
    segment(p, 'lower tapered blank', 0, y, .283, joint+.018, .012, .0078, finish);
    segment(p, 'upper tapered blank', 0, y, joint, length, .0068, .0021, professional?dark:finish);
    collar(p, 'section ferrule', 0, y, joint, .010, .047, professional?gold:steel);
    guides = [.32,.49,.62,.74,.84,.93,.986].map((fraction,i) => guide(p, 0, y, length*fraction, .019-i*.00205, professional?gold:blue));
  }
  if(guides.length) path(p, 'line through the guides', [reel,...guides], .0011, line);
  if(professional) {
    bevel(p,'sinker tray',[-.088,.001,-.365,-.024,.018,-.213],.009,dark);
    for(const [distance,radius] of [[.241,.010],[.280,.013],[.327,.016]]) {
      tube(p,'graduated sinker',V(-.057,.023,-distance+.014),V(-.055,.023,-distance-.014),radius,.004,8,steel);
    }
  }
}

function handReel(p, plastic, length) {
  const material=plastic?green:woodP(0x8c6342);
  const y=.027;
  const r=plastic?.034:.029;
  segment(p, 'hand reel grip', 0, y, 0, length*.48, .015, .019, material);
  segment(p, 'spool core', 0, y, length*.40, length*.96, .019, .021, material);
  for(let i=0;i<14;i++) collar(p, 'wound strand', 0, y, length*(.49+i*.024), .024, .0042, line);
  collar(p, 'lower spool flange', 0, y, length*.453, r, .010, material);
  if(plastic) {
    collar(p, 'upper spool flange', 0, y, length*.943, r, .011, material);
    for(const side of [-1,1]) path(p, 'rotating guard', [[side*r,y,-length*.47],[side*r*1.18,y+.008,-length*.68],[side*r,y,-length*.95]], .0046, dark);
  } else {
    for(const side of [-1,1]) {
      bevel(p,'notched wooden fork', [side*.012-.007,y-.010,-length,side*.012+.007,y+.009,-length*.85], .004, material);
    }
  }
  path(p, 'loose end of fishing line', [[.018,y+.013,-length*.82],[.035,.014,-length*.71],[.039,.007,-length*.52],[.054,.008,-length*.48]], .0015, line);
}

const fishingIds = new Set([
  'fishing_rod_basic', 'fishing_rod_professional', 'fishing_rod_2pc', 'fishing_rod_2pc_packed',
  'fishing_rod_tele', 'fishing_rod_tele_packed', 'hoboreel', 'plastichoboreel',
]);

export const isFishingTool = (id) => fishingIds.has(id);

export function buildFishingTool(p, id, length) {
  if (id === 'fishing_rod_basic') basicRod(p, length);
  else if (id === 'fishing_rod_2pc' || id === 'fishing_rod_2pc_packed') twoPieceRod(p, id.endsWith('_packed'));
  else if (id === 'hoboreel' || id === 'plastichoboreel') handReel(p, id === 'plastichoboreel', length);
  else commercialRod(p, id, length);
}
