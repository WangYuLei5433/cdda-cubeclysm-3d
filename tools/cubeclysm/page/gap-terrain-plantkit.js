// The plant pieces of vegetation.js (shoots, crown lobes, boughs, blades, ferns), which does not export
// them, for the plants of the coverage gap. Differences: seeds come from `p.seed`, so a harvested
// plant keeps the shape of the one in fruit, and the palettes and barks are open to additions.
import { Vector3 } from 'three';

import { fill, mix, rng, shade } from './paint.js';

export const TAU = 2 * Math.PI;
export const UP = new Vector3(0, 1, 0);
export const v = (x, y, z) => new Vector3(x, y, z);
export const polar = (a, r, y) => v(Math.cos(a) * r, y, Math.sin(a) * r);
export const sum = (a, b, k = 1) => a.clone().addScaledVector(b, k);

export function facet(points, side) {
  const [a, b, c, d = c] = points;
  return { p: points, side, wm: Math.max(a.distanceTo(b), c.distanceTo(d)), hm: Math.max(b.distanceTo(c), a.distanceTo(d)) };
}

export function part(p, name, faces, paint, ppm) {
  p.blocks.push({ parent: p.root, name, faces, paint, ppm });
}

// Rings advance along the shoot. "side" runs from the wide end to the narrow end in the atlas.
export function shell(rings, start, end) {
  const faces = [];
  const sides = rings[0].length;
  for (let i = 0; i < sides; i++) {
    const j = (i + 1) % sides;
    faces.push(facet([start, rings[0][i], rings[0][j]], 'base'));
    for (let k = 1; k < rings.length; k++) {
      faces.push(facet([rings[k - 1][j], rings[k - 1][i], rings[k][i], rings[k][j]], `side-${i}-${k}`));
    }
    const last = rings.at(-1);
    faces.push(facet([last[j], last[i], end], 'tip'));
  }
  return faces;
}

export function woodPaint(seed, { base, light, dark, kind }) {
  return (ctx, x, y, w, h, side) => {
    fill(ctx, x, y, w, h, side === 'tip' && kind === 'dead' ? light : base);
    if (side === 'base' || side === 'tip') return;
    const r = rng(`${seed}:${side}`);
    if (kind === 'birch') {
      for (let i = 1; i < h; i += 3 + Math.floor(r() * 6)) {
        const start = Math.floor(r() * w);
        fill(ctx, x + start, y + i, 1 + Math.floor(r() * (w - start)), 1, r() < .65 ? dark : light);
        if (r() < .32) fill(ctx, x + start, y + i + 1, 1 + Math.floor(w * .3), 2, dark);
      }
      return;
    }
    if (kind === 'blackplates') {
      // Rectangular black plates split by narrow orange fissures.
      // Plates about 4–7 px tall and wide; the fissures between them are broken, not a full grid.
      for (let j = 0; j < h; j += 4 + Math.floor(r() * 4)) {
        for (let i = 0; i < w; i += 3 + Math.floor(r() * 4)) if (r() < .45) fill(ctx, x + i, y + j, 2 + Math.floor(r() * 3), 1, dark);
        for (let i = Math.floor(r() * 5); i < w; i += 5 + Math.floor(r() * 5)) if (r() < .5) fill(ctx, x + i, y + j + 1, 1, 2 + Math.floor(r() * 3), shade(dark, .8));
      }
      for (let k = 0; k < w * h / 30; k++) fill(ctx, x + Math.floor(r() * w), y + Math.floor(r() * h), 2, 1, light);
      return;
    }
    const spacing = kind === 'smooth' ? 4 : 2;
    for (let i = 0; i < w; i += spacing) {
      for (let j = Math.floor(r() * 7); j < h;) {
        const length = 2 + Math.floor(r() * (kind === 'shaggy' ? 18 : 10));
        const tone = r() < .55 ? dark : light;
        fill(ctx, x + i, y + j, 1, length, tone);
        if (kind === 'shaggy' && r() < .55) fill(ctx, x + i + 1, y + j + 2, 1, length - 1, mix(tone, base, .5));
        if (kind === 'plated' && r() < .48) fill(ctx, x + i, y + j, 2 + Math.floor(r() * 2), 1, dark);
        j += length + 2 + Math.floor(r() * 7);
      }
    }
  };
}

export function shoot(p, name, path, bark, { sides = 6, ground = false } = {}) {
  const points = path.map(([x, y, z]) => v(x, y, z));
  const spine = points.at(-1).clone().sub(points[0]).normalize();
  const guide = Math.abs(spine.y) > .9 ? v(1, 0, 0) : v(0, 1, 0);
  const rings = points.map((point, i) => {
    const axis = points[Math.min(i + 1, points.length - 1)].clone().sub(points[Math.max(0, i - 1)]).normalize();
    if (ground && i === 0) axis.set(0, 1, 0);
    const u = guide.clone().cross(axis).normalize();
    const w = u.clone().cross(axis);
    return Array.from({ length: sides }, (_, j) => {
      const angle = (j + .17) * TAU / sides;
      const radius = path[i][3] * (j % 2 ? .92 : 1.07);
      return sum(sum(point, u, radius * Math.cos(angle)), w, radius * Math.sin(angle));
    });
  });
  part(p, name, shell(rings, points[0], points.at(-1)), woodPaint(`${p.seed ?? p.id}:${name}`, bark), 64);
}

export const colors = {
  oak: [0x4b7139, 0x5e8645, 0x72964d],
  hickory: [0x52743d, 0x66894a, 0x809651],
  blackjack: [0x405a31, 0x536d39, 0x6e8043],
  pine: [0x315a4b, 0x3f7058, 0x578062],
  birch: [0x688744, 0x809f4d, 0x96ac58],
  maple: [0x55783a, 0x789449, 0x9fa758],
  beech: [0x456949, 0x5e8455, 0x769b60],
  cottonwood: [0x507254, 0x66885e, 0x809869],
  elm: [0x537137, 0x6b883e, 0x82984b],
  shrub: [0x50763e, 0x69924b, 0x85a557],
};

export const barks = {
  oak: { base: 0x76634e, light: 0x8e795c, dark: 0x4b4034 },
  hickory: { base: 0x82776a, light: 0x9e9080, dark: 0x63574a, kind: 'shaggy' },
  blackjack: { base: 0x221e1b, light: 0x36302a, dark: 0xa85a28, kind: 'blackplates' },
  pine: { base: 0x795a46, light: 0x97715a, dark: 0x563e35, kind: 'plated' },
  birch: { base: 0xd6d2b9, light: 0xb1a78c, dark: 0x51483d, kind: 'birch' },
  maple: { base: 0x827569, light: 0x948574, dark: 0x62564b },
  beech: { base: 0x92918a, light: 0xa6a59a, dark: 0x7e7b71, kind: 'smooth' },
  cottonwood: { base: 0x75695b, light: 0x958673, dark: 0x51473b },
  elm: { base: 0x796a53, light: 0x92806a, dark: 0x574937 },
  snag: { base: 0x877b69, light: 0xb59c77, dark: 0x625849, kind: 'dead' },
  dead: { base: 0x57473a, light: 0x846b52, dark: 0x382f28, kind: 'dead' },
};

// Leaf marks per species, as small pixel stamps ('#' = mark): the leaf shape each species is
// known by, small enough to read as foliage at the atlas's resolution.
export const STAMPS = {
  oak: ['.#.#', '####', '.##.'], // lobed
  maple: ['#.#', '###', '.#.'], // five-pronged
  birch: ['#'], // small, airy leaves: sparse dots
  beech: ['##'], // neat ovals
  hickory: ['#..', '.#.', '..#'], // leaflets along a stalk
  cottonwood: ['#.', '##'], // triangular, glossy
  elm: ['##', '#.'], // small, dense
  blackjack: ['###', '##.'], // broad, leathery
  shrub: ['#.', '.#'],
  stone: ['#.', '..'], // grit
  fruit: [],
};

/** Leaves on one facet of a crown lobe: lit by its band (top bright, underside dark), then stamped. */
export function leafPaint(seed, palette, tone, style, bands) {
  return (ctx, x, y, w, h, side) => {
    const r = rng(`${seed}:${side}`);
    const band = side.startsWith('side-') ? +side.split('-')[2] : 0;
    const light = side === 'tip' ? 1.16 : side === 'base' ? .66 : .8 + .3 * (band - 1) / Math.max(1, bands - 1);
    const green = shade(mix(palette[0], palette[1], tone), light);
    fill(ctx, x, y, w, h, green);
    const hi = shade(mix(green, palette[2], .55), 1.06), lo = shade(mix(green, palette[0], .5), .8);
    if (style === 'pine') {
      // Needle fans: short strokes splaying out from little twigs.
      for (let i = 0; i < Math.ceil(w * h / 14); i++) {
        const px = x + Math.floor(r() * w), py = y + Math.floor(r() * h), c = r() < .55 ? hi : lo, dir = r() < .5 ? 1 : -1;
        for (let j = 0; j < 3 + Math.floor(r() * 3); j++) fill(ctx, px + j * dir, py - Math.floor(j / 2), 1, 1, c);
      }
      return;
    }
    const stamp = STAMPS[style] ?? STAMPS.shrub;
    if (!stamp.length) return;
    const per = style === 'birch' ? 22 : 13;
    for (let i = 0; i < Math.ceil(w * h / per); i++) {
      const px = x + Math.floor(r() * w), py = y + Math.floor(r() * h), c = r() < .6 ? hi : lo;
      stamp.forEach((row, j) => [...row].forEach((ch, k) => { if (ch === '#' && px + k < x + w && py + j < y + h) fill(ctx, px + k, py + j, 1, 1, c); }));
      if (style === 'cottonwood' && r() < .3) fill(ctx, px, py, 1, 1, mix(green, 0xe8eedc, .6)); // glossy, silvery undersides
    }
  };
}

// An irregular polygon with a broad shoulder and a tucked-in underside. The bands have constant
// aspect ratio so adjoining facets meet cleanly. Changing the profile gives pine boughs sharper tips.
export function cluster(p, name, center, [rx, ry, rz], palette, tone, { needles = false, angle = 0, sides = 8, style = needles ? 'pine' : 'shrub' } = {}) {
  const r = rng(`${p.seed ?? p.id}:${name}`);
  const outline = Array.from({ length: sides }, (_, i) => {
    const a = i * TAU / sides + (r() - .5) * .19;
    const k = .84 + r() * .27;
    return v(Math.cos(a) * rx * k, 0, Math.sin(a) * rz * k).applyAxisAngle(UP, angle);
  });
  const profile = needles
    ? [[-.60, .47], [-.30, 1], [.28, .63]]
    : [[-.60, .56], [-.23, .95], [.29, .91], [.76, .54]];
  const rise = outline.map(() => (r() - .5) * ry * .24);
  const rings = profile.map(([y, size]) => outline.map((q, i) => sum(sum(center, q, size), v(0, y * ry + rise[i], 0))));
  const faces = shell(rings, sum(center, v(0, -.81 * ry, 0)), sum(center, v(rx * .13, ry, -rz * .09)));
  // Blend the panel normal with its radial direction to soften the bands and keep the facets visible.
  if (!needles) {
    for (const f of faces) {
      const [a, b, c] = f.p;
      const normal = b.clone().sub(a).cross(c.clone().sub(a)).normalize();
      f.normals = f.p.map((point) => {
        const radial = point.clone().sub(center);
        radial.y *= (rx + rz) / (2 * ry);
        return normal.clone().lerp(radial.normalize(), .64).normalize();
      });
    }
  }
  part(p, name, faces, leafPaint(`${p.seed ?? p.id}:${name}`, palette, tone, style, profile.length - 1), 32);
}

export function roots(p, bark, thickness) {
  const r = rng(`${p.seed ?? p.id}:roots`);
  for (let i = 0; i < 4; i++) {
    const a = i * TAU / 4 + r() * .65, reach = thickness * (1.5 + r() * .6);
    const mid = polar(a, reach * .62, thickness * .38);
    const tip = polar(a + .2, reach, thickness * .14);
    shoot(p, `root-${i}`, [[0, thickness * .9, 0, thickness * .52], [...mid, thickness * .3], [...tip, thickness * .075]], bark, { sides: 5 });
  }
}

// Branch rows specify each crown lobe's centre, half-width and height independently.
export function deciduous({ species, trunk, fork, lobes, fruit, flare = true, leaf = species }) {
  return (p) => {
    const bark = barks[species], palette = colors[species];
    const r = rng(p.seed ?? p.id);
    const [lean, length, width] = trunk;
    shoot(p, 'leader', [[0, 0, 0, width], [lean * .16, .24, .015, width * .79], [lean * .66, fork, -.025, width * .63], [lean, length * .83, .08, width * .35], [lean * 1.6, length, -.04, width * .12]], bark, { sides: 8, ground: true });
    if (flare) roots(p, bark, width);
    lobes.forEach(([x, y, z, size, height], i) => {
      const name = `crown-${i}`, center = v(x, y, z);
      const startY = Math.min(y - .39, fork + r() * .64);
      const startX = lean * Math.min(1, startY / fork) * .66;
      const tip = sum(center, v(0, -.20 * height, 0));
      const joint = v(x * .51 + startX * .49, startY + (tip.y - startY) * .44, z * .43);
      const radius = width * (.32 + r() * .18);
      shoot(p, `branch-${i}`, [[startX, startY, -.02, radius], [...joint, radius * .60], [...tip, radius * .18]], bark);
      cluster(p, name, center, [size, height, size * (.75 + r() * .21)], palette, .34 + r() * .57, { angle: r() * TAU, style: leaf });
      if (i % 2 === 0) {
        const offset = polar(Math.atan2(z, x) + .35, size * .63, -height * .34);
        cluster(p, `sprig-${i}`, sum(center, offset), [size * .43, height * .50, size * .44], palette, .23 + r() * .46, { sides: 7, angle: r() * TAU, style: leaf });
      }
      if (fruit && i % 2 === 1) {
        const pos = sum(center, v(x * .16, -height * .53, z * .16));
        cluster(p, `fruit-${i}`, pos, fruit.radii, [fruit.color, shade(fruit.color, 1.12), shade(fruit.color, 1.23)], .6, { sides: 5, style: 'fruit' });
      }
    });
  };
}

/** A ragged skirt of needles, drooping at the rim. */
export function bough(p, name, centre, radius, height, tone, angle) {
  const r = rng(`${p.seed ?? p.id}:${name}`), sides = 9;
  const jag = Array.from({ length: sides }, (_, i) => (i % 2 ? .78 : 1.04) * (.9 + r() * .2));
  const ring = (k, y) => Array.from({ length: sides }, (_, i) => {
    const a = angle + i * TAU / sides;
    const kk = k * (k > .7 ? jag[i] : 1);
    return sum(centre, v(Math.cos(a) * radius * kk, y + (k > .7 ? (r() - .5) * height * .12 : 0), Math.sin(a) * radius * kk));
  });
  // Lip (drooping rim) → rim → shoulder → apex; the underside rises to a hollow centre.
  const rings = [ring(.88, -height * .1), ring(1, height * .08), ring(.5, height * .5)];
  const faces = shell(rings, sum(centre, v(0, height * .2, 0)), sum(centre, v(0, height, 0)));
  part(p, name, faces, leafPaint(`${p.seed ?? p.id}:${name}`, colors.pine, tone, 'pine', rings.length - 1), 32);
}
// A narrow ridge gives each leaflet a real fold. A lower ridge closes the underside.
export function blade(p, name, base, tip, width, tone) {
  const across = tip.clone().sub(base).cross(UP).normalize();
  const middle = base.clone().lerp(tip, .44);
  const left = sum(middle, across, width);
  const right = sum(middle, across, -width);
  const top = sum(middle, v(0, width * .33, 0));
  const bottom = sum(middle, v(0, -width * .12, 0));
  const faces = [
    facet([base, left, top], 'leaf'), facet([left, tip, top], 'leaf'),
    facet([tip, right, top], 'light'), facet([right, base, top], 'light'),
    facet([left, base, bottom], 'under'), facet([tip, left, bottom], 'under'),
    facet([right, tip, bottom], 'under'), facet([base, right, bottom], 'under'),
  ];
  part(p, name, faces, (ctx, x, y, w, h, side) => fill(ctx, x, y, w, h, shade(tone, side === 'light' ? 1.07 : side === 'under' ? .92 : 1)), 24);
}

export function fern(p, origin = v(0, 0, 0), scale = 1, fronds = 7) {
  for (let j = 0; j < fronds; j++) {
    const a = j * TAU / fronds + (p.r() - .5) * .35;
    const out = polar(a, 1, 0), left = polar(a + TAU / 4, 1, 0);
    const length = (.36 + p.r() * .18) * scale;
    const height = (.22 + p.r() * .16) * scale;
    const point = (t) => sum(sum(origin, out, length * t), v(0, height * Math.sin(t * 1.98), 0));
    const path = [0, .22, .48, .75, .91, 1].map((t) => [...point(t), (.008 - .006 * t) * scale]);
    const tone = mix(0x497e42, 0x8ca953, p.r());
    const stem = shade(tone, .88);
    shoot(p, `frond-${j}`, path, { base: stem, dark: stem, light: stem }, { sides: 4, ground: true });
    for (let k = 0; k < 7; k++) {
      const t = .25 + k * .095;
      const center = point(t);
      const span = (.105 - .059 * t) * Math.sin(t * Math.PI) * scale;
      for (const side of [-1, 1]) {
        const end = sum(sum(center, left, span * side), out, span * .61);
        blade(p, `pinna-${j}-${k}-${side}`, center, end, span * .30, tone);
      }
    }
  }
}
export const GREEN = 0x4f7d3a;
export const stemBark = (tone) => ({ base: tone, light: shade(tone, 1.12), dark: shade(tone, .86) });

/** A stem through points [x, y, z] (metres), radius `r`. */
export function stem(p, name, pts, r = .006, tone = GREEN) {
  shoot(p, name, pts.map((q, i) => [...q, r * (1 - .5 * i / Math.max(1, pts.length - 1))]), stemBark(tone), { sides: 4, ground: true });
}

/** Leaves along a stem: alternating blades from points of the stem path. */
export function leaves(p, name, at, { n = 4, len = .12, width = .025, tone = GREEN, droop = .3, spin = 0 } = {}) {
  for (let i = 0; i < n; i++) {
    const base = v(...at(i / Math.max(1, n - 1) * .8 + .1));
    const a = spin + i * 2.4;
    blade(p, `${name}${i}`, base, sum(base, polar(a, len, len * droop)), width, mix(tone, 0x6a9a48, (i % 3) / 4));
  }
}

/** A flower head: `n` petals radiating from `c` (cup lifts them), and a centre. */
export function head(p, name, c, { n = 6, len = .04, width = .012, color, centre, cr = .01, cup = 0, tilt = 0 }) {
  for (let k = 0; k < n; k++) {
    const a = tilt + k * TAU / n;
    blade(p, `${name}-petal${k}`, c, sum(c, polar(a, len * (1 - cup * .5), len * cup)), width, mix(color, 0xffffff, (k % 2) * .08));
  }
  if (centre !== undefined) cluster(p, `${name}-centre`, c, [cr, cr * .8, cr], [centre, shade(centre, 1.1), shade(centre, 1.25)], .5, { sides: 6, style: 'fruit' });
}

export const path = (pts) => (t) => {
  const f = t * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(f)), k = f - i;
  return pts[i].map((q, j) => q + (pts[i + 1][j] - q) * k);
};

/** Clump: `count` plants scattered on the tile, each drawn by `one(origin, scale, i)`. */
export function clump(p, count, spread, one) {
  for (let i = 0; i < count; i++) {
    const a = i * 2.39996 + p.r() * .5, d = spread * Math.sqrt((i + .5) / count);
    one(polar(a, d, 0), .8 + p.r() * .4, i);
  }
}

/** A low mound of foliage at the base of a clump, so a tile of flowers reads as a patch. */
export function mound(p, name, r, h, tones = [0x3e6c2c, 0x4f7d3a, 0x6a9a48], style = 'shrub') {
  // Flat, spread lumps hugging the ground (not a few round balls).
  for (let k = 0; k < 5; k++) {
    const c = polar(k * TAU / 5 + .4, r * (k ? .62 : 0), h * .32);
    cluster(p, `${name}${k}`, c, [r * .42, h * .34, r * .4], tones, .3 + k * .12, { sides: 7, angle: k, style });
  }
}

export function seedling(p, o = v(0, 0, 0), s = 1, name = 'sprout') {
  // A seed that has just sprouted: a short stem and two seed leaves.
  stem(p, `${name}-stem`, [[o.x, o.y, o.z], [o.x + .005, o.y + .06 * s, o.z]], .004 * s);
  const top = v(o.x + .005, o.y + .06 * s, o.z);
  for (const side of [-1, 1]) blade(p, `${name}-leaf${side}`, top, sum(top, v(side * .035 * s, .015 * s, .005)), .014 * s, 0x6aa040);
  cluster(p, `${name}-soil`, v(o.x, o.y + .011, o.z), [.04 * s, .012, .04 * s], [0x4a3626, 0x5a4230, 0x6a4e38], .5, { sides: 6, style: 'fruit' });
}
/** Scale every facet so the model is `height` tall and `width` across (its larger horizontal extent). */
export function fit(p, [height, width]) {
  const pts = p.blocks.flatMap((b) => b.faces.flatMap((f) => f.p));
  const lo = v(Infinity, Infinity, Infinity), hi = v(-Infinity, -Infinity, -Infinity);
  const seen = new Set();
  for (const q of pts) { lo.min(q); hi.max(q); }
  const sy = height / (hi.y - Math.min(0, lo.y));
  const sxz = width ? width / Math.max(hi.x - lo.x, hi.z - lo.z) : sy;
  for (const b of p.blocks) for (const f of b.faces) {
    for (const q of f.p) if (!seen.has(q)) { seen.add(q); q.set(q.x * sxz, q.y * sy, q.z * sxz); }
    if (f.normals) f.normals = f.normals.map((n) => v(n.x / sxz, n.y / sy, n.z / sxz).normalize());
    const [a, b2, c, d = c] = f.p;
    f.wm = Math.max(a.distanceTo(b2), c.distanceTo(d));
    f.hm = Math.max(b2.distanceTo(c), a.distanceTo(d));
  }
}
