import { V, bevel, cyl, poly } from './lowpoly.js';
import { flat, layers, speckle } from './props.js';
import { fill, rng, shade } from './paint.js';
import { label } from './common-loot-kit.js';

const FINISH = {
  steel: [0x535b62, 0x363b40, true],
  alloy: [0x949da1, 0x5d656b, true],
  polymer: [0x4b4a42, 0x2c302d, false],
  blackPolymer: [0x303538, 0x202425, false],
  reinforced: [0x444949, 0x30373b, false],
  smoke: [0x8ca096, 0x4b554c, false],
  aged: [0x656650, 0x423f32, true],
  agedAlloy: [0x8a897c, 0x56544a, true],
  technical: [0x606e70, 0x38464a, false],
  taped: [0x5e6059, 0x41463f, true],
  welded: [0x51565a, 0x3b3b3a, true],
  carbon: [0x3a4445, 0x232a2a, false],
  bone: [0xa29882, 0x645648, false],
  cloth: [0x6f6751, 0x434333, false],
};

export function paintSet(d) {
  const [base, trim, metal] = FINISH[d.finish];
  const accent = ({
    adhesive: 0xc9aa55, corrosive: 0x8ba66d, firework: 0x658c9d, incendiary: 0xb76e54,
  })[d.id.split('_').at(-1)] ?? (d.finish === 'technical' ? 0x9ea992 : shade(base, 1.24));
  const detail = (color, key, contrast = .105) => speckle(d.id + key, color, [shade(color, 1 + contrast), shade(color, 1 - contrast)], .23);
  return {
    base, trim, accent, metal: metal ? { metal: true } : {},
    shell: detail(base, 'shell'), edge: detail(trim, 'edge'),
    panel: detail(shade(base, .82), 'panel'), highlight: detail(accent, 'highlight'),
    carbon: layers(detail(base, 'carbon'), (ctx, x, y, w, h) => {
      for (let j = 1; j < h - 1; j += 2) {
        for (let i = j % 4; i < w - 1; i += 4) fill(ctx, x + i, y + j, 2, 1, shade(base, 1.23));
      }
    }),
    tape: layers(detail(0x7a7d71, 'tape'), (ctx, x, y, w, h, side) => {
      const rand = rng(d.id + side);
      for (let j = 1; j < h - 1; j += 3) fill(ctx, x, y + j, Math.max(1, Math.floor(w * (.7 + rand() * .3))), 1, 0x656a61);
      fill(ctx, x, y, w, 1, 0xa2a59a);
    }),
  };
}

export function block(p, name, x, z, length, width, y, height, paint, opts) {
  const b = Math.min(length, width, height) * .19;
  bevel(p, name, [x - length / 2, y, z - width / 2, x + length / 2, y + height, z + width / 2], b, paint, opts);
}

export function panel(p, name, x, z, length, width, y, paint) {
  const corners = [
    V(x - length / 2, y, z + width / 2), V(x + length / 2, y, z + width / 2),
    V(x + length / 2, y, z - width / 2), V(x - length / 2, y, z - width / 2),
  ];
  poly(p, name, corners, V(0, 1, 0), paint);
}

export function badge(p, d, x, z, l, w, y, paints) {
  const paint = d.mark ? label(paints.trim, d.mark, d.id.length) : paints.highlight;
  panel(p, 'exterior marking', x, z, l, w, y, paint);
}

export function disc(p, name, x, z, radius, y, height, paint, opts, sides = 12) {
  cyl(p, name, 'y', [x, y + height / 2, z], radius, height, sides, paint, opts);
}

function wall(p, name, a, b, height, y, paint, opts) {
  const point = ([x, z], h) => V(x, h, z);
  poly(p, name, [point(a, y), point(b, y), point(b, y + height), point(a, y + height)],
    V(b[1] - a[1], 0, a[0] - b[0]), paint, opts);
}

// A sealed exterior outline with a broad atlas face. The segmented wings give curved props
// their silhouette while keeping the large painted surfaces crisp at inventory size.
function shell(p, name, stations, y, height, paint, opts) {
  const left = stations.map(([x, z, w]) => [x, z - w / 2]);
  const right = stations.map(([x, z, w]) => [x, z + w / 2]);
  const outline = [...left, ...right.slice().reverse()];
  outline.forEach((a, i) => wall(p, name, a, outline[(i + 1) % outline.length], height, y, paint, opts));
  for (let i = 1; i < stations.length; i++) {
    const strip = [right[i - 1], right[i], left[i], left[i - 1]];
    for (const [h, normal] of [[y, -1], [y + height, 1]]) {
      const points = strip.map(([x, z]) => V(x, h, z));
      poly(p, name, points, V(0, normal, 0), paint, opts);
    }
  }
}

export function boxShell(p, d, paints, { x = 0, z = 0, length = d.span, width, height, y = 0 } = {}) {
  const { capacity, pistol, submachine, stick, single, rake, curve, heel, form, finish } = d;
  const profile = Number.isFinite(capacity) ? capacity : 16;
  const volume = d.ml / 1_000_000;
  const fullness = Math.min(volume / length ** 3, .65);
  const crossSection = Math.sqrt(volume / length);
  if (form === 'horizontal') {
    width ??= length * .153;
    height ??= length * .081;
  } else if (pistol || submachine || stick) {
    const limit = pistol ? .31 : .39;
    width ??= Math.min(length * limit, Math.max(length * .135, crossSection * 1.51));
    height ??= Math.min(width * .66, crossSection * (single ? .51 : .72));
  } else {
    width ??= Math.min(length * .74, Math.max(length * .25, crossSection * (form === 'casket' ? 1.83 : 1.69)));
    height ??= length * (single ? .075 + .19 * fullness : .11 + .33 * fullness);
  }
  const offset = (t) => z + width * (curve * t ** 2 + rake * (t - .5));
  const end = (t) => x + (t - .5) * length;
  const transparent = finish === 'smoke';
  const shortFoot = heel ? .79 : .86;
  const thickBase = form === 'casket' ? 1.22 : 1.06;
  const first = .045;
  const narrow = d.taper ?? (form === 'casket' ? .56 : d.clippedCorner ? .70 : .84);
  const stations = [
    [end(first), offset(first), width * narrow],
    [end(.22), offset(.22), width * (form === 'casket' ? .72 : 1)],
    [end(.46), offset(.46), width],
    [end(.68), offset(.68), width],
    [end(.88), offset(.88), width * thickBase],
    [end(.97), offset(.97), width * .92 * thickBase],
  ];
  if (transparent) {
    shell(p, 'smoke polymer shell', stations, y + height * .09, height * .81, paints.shell, { glass: true });
    block(p, 'opaque backing', x, z + width * .15, length * .88, width * .44, y, height * .59, paints.panel);
    block(p, 'polymer edge strip', x + length * .03, z - width * .36, length * .78, width * .12, y, height * .66, paints.edge);
  } else {
    shell(p, 'outer shell', stations, y + height * .07, height * .86, paints.shell, paints.metal);
    if (finish === 'reinforced') {
      block(p, 'steel shoulder', end(.21), offset(.21), length * .26, width * .90, y + height * .77, height * .24, paints.edge, { metal: true });
    }
    const ribbed = !pistol && (curve > .28 || form === 'casket' || finish === 'polymer' || finish === 'technical');
    if (ribbed) {
      for (const t of [.32, .49, .65, .79]) {
        block(p, 'stamped exterior rib', end(t), offset(t), length * .038, width * .77, y + height * .89, height * .09, paints.edge);
      }
    } else {
      panel(p, 'recessed exterior strip', end(.52), offset(.52), length * .42, width * .47, y + height * .931, paints.panel);
      for (const side of [-1, 1]) {
        panel(p, 'side rail highlight', end(.52), offset(.52) + side * width * .33,
          length * .42, width * .065, y + height * .931, paints.highlight);
      }
      if (pistol) {
        const marks = Math.min(5, Math.max(2, Math.round(profile / 5)));
        for (let i = 0; i < marks; i++) {
          panel(p, 'painted index', end(.37 + i * .072), offset(.52) + width * .12, length * .019, width * .082, y + height * .933, paints.highlight);
        }
      }
    }
  }
  block(p, 'closed top edge', end(.073), offset(.073), length * .146, width * narrow, y + height * .08, height * .94, paints.edge, paints.metal);
  block(p, 'floorplate', end((shortFoot + 1) / 2), offset(.92), length * (1 - shortFoot), width * thickBase * (heel ? 1.14 : 1.04), y, height * (heel ? 1.13 : 1), paints.edge);
  if (finish === 'taped' || finish === 'welded') {
    const welded = finish === 'welded';
    const tape = welded ? flat(0x776752) : paints.tape;
    for (const t of welded ? [.50] : [.38, .66]) {
      block(p, welded ? 'exterior weld seam' : 'wrapping tape', end(t), offset(t), length * (welded ? .032 : .16), width * 1.01, y + height * .035, height * .96, tape);
    }
  }
  if (d.mark) {
    const at = .32;
    block(p, 'identification plate', end(at), offset(at), length * .31, width * .61,
      y + height * .93, height * .16, paints.edge);
    badge(p, d, end(at), offset(at), length * .28, width * .55, y + height * 1.092, paints);
  }
}

export function roundShell(p, d, paints) {
  const s = d.span;
  const pan = d.form === 'pan';
  const twin = d.form === 'twin';
  const snail = d.form === 'snail';
  const radius = s * (pan ? .465 : twin ? .244 : snail ? .348 : .378);
  const depth = s * (pan ? d.deep ? .285 : .14 : d.deep || d.ml > 2200 ? .34 : d.shallow ? .14 : .24);
  const circles = twin ? [[-.06 * s, -radius], [-.06 * s, radius]] : [[-.10 * s, 0]];
  for (const [x, z] of circles) {
    disc(p, 'rim underside', x, z, radius, 0, depth * .17, paints.edge, paints.metal);
    disc(p, 'drum shell', x, z, radius * .97, depth * .12, depth * .72, paints.shell, paints.metal);
    disc(p, 'outside cover', x, z, radius * .91, depth * .82, depth * .16, paints.edge);
    disc(p, 'raised face', x, z, radius * .78, depth * .975, depth * .045, paints.shell);
    disc(p, 'centre cap', x, z, radius * (pan ? .27 : .21), depth * 1.018, depth * .085, paints.edge);
    const ribs = pan ? 8 : d.shallow ? 4 : 6;
    for (let i = 0; i < ribs; i++) {
      const a = i * 2 * Math.PI / ribs;
      disc(p, 'spaced cover detail', x + Math.cos(a) * radius * .59, z + Math.sin(a) * radius * .59,
        radius * .078, depth * 1.018, depth * .047, paints.highlight, {}, 6);
    }
  }
  if (!pan) {
    block(p, 'drum neck silhouette', s * .264, snail ? radius * .52 : 0, s * .47, radius * (twin ? 1.08 : .89),
      depth * .13, depth * .74, paints.shell);
    block(p, 'neck collar', s * .43, snail ? radius * .52 : 0, s * .145, radius * 1.00, depth * .08, depth * .86, paints.edge);
  } else {
    block(p, 'pan indexing tab', s * .376, 0, s * .235, radius * .55, 0, depth * .59, paints.edge);
  }
  if (twin) {
    block(p, 'bridge cover', -.06 * s, 0, radius * .88, radius * 1.57, depth * .63, depth * .40, paints.edge);
  }
  const [markX, markZ] = twin ? [s * .265, 0] : circles[0];
  if (d.mark) badge(p, d, markX, markZ, radius * .68, radius * .33, depth * (twin ? .871 : 1.108), paints);
}
