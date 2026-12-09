import { GAS_VESSEL_DATA } from './gas-vessel-data.js';
import { V, cyl, poly } from './lowpoly.js';
import { tube } from './item-kit.js';
import { flat, layers, speckle } from './props.js';
import { fill, shade } from './paint.js';
import { block } from './magazine-shells.js';

const METAL = { metal: true };
const STRAP = 0x464e50;

function finishes({ id, color, shape }) {
  const metal = (tone, key) => speckle(id + key, tone, [shade(tone, .90), shade(tone, 1.10)], .22);
  const painted = metal(color, 'paint');
  const silver = metal(0xa9afb3, 'steel');
  const edge = metal(0x6a757b, 'shoulder');
  const charcoal = metal(STRAP, 'dark');
  const weave = layers(charcoal, (ctx, x, y, w, h) => {
    for (let row = 1; row < h - 1; row += 2) {
      for (let col = row % 4; col < w - 2; col += 4) {
        fill(ctx, x + col, y + row, 2, 1, 0x5f6768);
      }
    }
  });
  return {
    body: shape === 'wrapped' ? weave : painted,
    painted, silver, edge, charcoal,
  };
}

function turned(p, d, axis, name, stations, sides = 12, center = 0) {
  const s = d.span;
  let previous = stations[0];
  for (const next of stations.slice(1)) {
    const [a, r0] = previous;
    const [b, r1, paint] = next;
    const mid = (a + b) * s / 2;
    const c = axis === 'x' ? [mid, center * s, 0] : [0, mid, 0];
    cyl(p, name, axis, c, s * r0, s * (b - a), sides, paint, METAL, s * r1);
    previous = next;
  }
}

function stencil(d, ink, background) {
  return (ctx, x, y, w, h) => {
    fill(ctx, x, y, w, h, background);
    const margin = Math.max(1, Math.round(w * .09));
    fill(ctx, x + margin, y + 1, Math.max(1, w - margin * 2), 1, ink);
    if (!d.mark || w < 12 || h < 7) return;
    ctx.font = `bold ${Math.max(5, Math.floor(h * .55))}px monospace`;
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#' + ink.toString(16).padStart(6, '0');
    ctx.fillText(d.mark, x + margin, y + h * .57, w - margin * 2);
  };
}

function capsule(p, d, a) {
  const s = d.span;
  const wide = d.shape === 'sealed' || d.shape === 'vessel';
  const r = wide ? .205 : .153;
  const y = r;
  const rEnd = r * (wide ? .49 : .34);
  const plain = d.id === 'co2' || d.id === 'co2_12g_cartridge' || d.id === 'canister_empty';
  turned(p, d, 'x', 'continuous metal wall and rounded ends', [
    [-.50, r * .24], [-.47, r * .72, a.silver], [-.415, r * .955, a.silver],
    [-.365, r, a.silver], [-.22, r, a.silver],
    [-.16, r, plain ? a.edge : a.painted], [.27, r, a.silver],
    [.33, r * .94, a.silver], [.388, r * .69, a.silver], [.425, rEnd, a.silver],
    [.479, rEnd, a.edge], [.50, rEnd * .72, a.silver],
  ], 12, y);
  if (!d.mark) return;
  const height = s * (y + r * Math.cos(Math.PI / 12) + .0004);
  const x = s * -.025, length = s * .34, width = s * r * .46;
  poly(p, 'identification printed on steel', [
    V(x - length / 2, height, width / 2), V(x + length / 2, height, width / 2),
    V(x + length / 2, height, -width / 2), V(x - length / 2, height, -width / 2),
  ], V(0, 1, 0), stencil(d, 0x313c41, 0xaeb8b8));
}

function vessel(p, d, a) {
  capsule(p, d, a);
  const s = d.span;
  for (const x of [-.255, .225]) {
    block(p, 'industrial saddle support', s * x, 0, s * .093, s * .332, 0, s * .095, a.charcoal, METAL);
  }
}

function aerosol(p, d, a) {
  const refill = d.shape === 'refill';
  turned(p, d, 'y', 'seamed metal spray can', [
    [0, .137], [.025, .172, a.edge], [.064, .175, a.silver],
    [.18, .174, a.painted], [.67, .174, a.silver],
    [.755, .174, a.painted], [.80, .149, a.silver],
    [.846, .105, a.silver], [.879, refill ? .077 : .156, a.edge],
    [.971, refill ? .043 : .154, a.painted], [1, refill ? .034 : .133, a.edge],
  ]);
  sideMark(p, d, .39, .14, .174);
}

function sideMark(p, d, y, height, radius) {
  if (!d.mark) return;
  const s = d.span;
  const rim = s * (radius * Math.cos(Math.PI / 12) + .0005);
  const w = s * radius * .49;
  const bottom = (y - height / 2) * s, top = (y + height / 2) * s;
  poly(p, 'small contents marking', [
    V(w / 2, bottom, -rim), V(-w / 2, bottom, -rim),
    V(-w / 2, top, -rim), V(w / 2, top, -rim),
  ], V(0, 0, -1), stencil(d, 0xe6e2ce, 0x455055));
}

function line(p, name, s, points, radius, paint, opts) {
  const waypoints = points.map(([x, y, z]) => V(x * s, y * s, z * s));
  for (let i = 1; i < waypoints.length; i++) {
    tube(p, name, waypoints[i - 1], waypoints[i], radius * s, radius * s, 6, paint, opts);
  }
}

function standing(p, d, a, { x = 0, span = d.span } = {}) {
  const s = span;
  const cageWidths = { cage:.285, tallCage:.175, wideCage:.272 };
  const cage = Object.hasOwn(cageWidths, d.shape);
  const r = cageWidths[d.shape] ?? (d.id === 'extinguisher' ? .218 : d.shape === 'extinguisher' ? .155 : .177);
  const group = p.root;
  if (x) p.root = p.root.clone(false);
  const model = { ...d, span:s };
  const coat = d.shape === 'wrapped' ? a.edge : a.painted;
  turned(p, model, 'y', 'rounded cylinder and floor collar', [
    [0, r * .74], [.022, r * .91, a.charcoal], [.068, r * .91, a.charcoal],
    [.081, r * .96, a.edge], [.129, r, coat], [.241, r, coat],
    [.296, r, a.painted], [.664, r, a.body], [.73, r, a.body],
    [.79, r * .89, coat], [.834, r * .54, coat], [.855, r * .39, a.silver],
    [.919, r * .39, a.silver], [.948, r * .32, a.edge],
  ]);
  sideMark(p, model, .494, .17, r);
  if (cage) {
    const width = r * .74;
    for (const side of [-1, 1]) {
      const xOffset = width * side;
      line(p, 'protective carrying arch', s, [[xOffset,.794,-.066],[xOffset,.961,-.065],[xOffset,.98,.061],[xOffset,.806,.061]], .021, a.painted, METAL);
    }
  } else {
    const open = d.id.endsWith('_on');
    block(p,'flat top housing',0,0,.115*s,.078*s,.879*s,.077*s,a.edge,METAL);
    cyl(p, 'cap end plate', 'y', [0, (open ? .965 : .947) * s, 0], s * .069, s * .055, 9,
      open ? a.painted : a.charcoal, METAL);
  }
  if (x) {
    const part = p.root;
    p.root = group;
    part.position.x = x;
    p.root.add(part);
  }
}

function medical(p, d, a) {
  const s = d.span;
  standing(p, d, a, { x: -.12 * s });
  cyl(p,'indicator face','z',[s*.09,s*.807,s*-.035],s*.055,s*.057,9,a.silver,METAL);
  line(p,'coiled hose',s,[[.11,.802,.01],[.19,.68,.055],[.24,.472,-.01],[.22,.315,-.10],[.175,.215,-.12]],.018,a.charcoal);
  block(p,'packed clear oxygen mask',.18*s,-.139*s,.168*s,.161*s,.11*s,.135*s,flat(0x8fa99e),{glass:true});
}

function scrubber(p, d, a) {
  const s=d.span;
  standing(p, d, a, { x:-.16*s, span:s*.91 });
  const c=[.16*s,.325*s,0];
  cyl(p,'scrubber housing','y',c,.134*s,.486*s,10,a.edge);
  cyl(p,'contrast scrubber cover','y',[c[0],.596*s,0],.142*s,.074*s,10,a.painted);
  block(p,'bundle strap',0,0,s*.48,s*.293,s*.265,s*.083,a.charcoal);
}

function extinguisher(p, d, a) {
  const s = d.span;
  standing(p, d, a);
  block(p,'carry handle',.054*s,0,s*.20,s*.07,s*.938,s*.033,a.charcoal);
  const hoseSide = d.id === 'extinguisher' ? .259 : .209;
  line(p,'side hose silhouette',s,[[.064,.901,.012],[hoseSide,.814,.018],[hoseSide,.58,.015],[hoseSide - .025,.475,.021]],.023,a.charcoal);
}

const BUILDERS = {
  capsule, sealed:capsule, vessel, aerosol, refill:aerosol, cylinder:standing, cage:standing,
  tallCage:standing, wideCage:standing, wrapped:standing, medical, scrubber, extinguisher,
};

export const GAS_VESSELS = new Map(GAS_VESSEL_DATA.map(([id, en, zh, shape, span, color, mark]) => {
  const d = { id, shape, span, color, mark };
  return [id, {
    id, group:'items', preciseBounds:true, centerItem:true, longestSide:span,
    ppm:Math.min(1700, Math.max(70, Math.round(138 / span))),
    source:'tools/cubeclysm/page/gas-vessels.js',
    names:{ en, ...(zh && {zh_CN:zh}) },
    build:(p) => BUILDERS[shape](p, d, finishes(d)),
  }];
}));
