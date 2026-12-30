// Foliage as tufts of cut-out leaves on branches that grow. The branches grow the way ez-tree's do
// (https://github.com/dgreenheck/ez-tree, MIT, © 2024 Daniel Greenheck: a trunk in sections, each
// bent a little and drawn towards a direction, its children set round it on the way up, level by
// level), with far fewer faces and in metres. What grows at the tips is ours: cards with a painted
// tuft of the species' own leaves, laid over a lobe so that the crown is lit as one round body.
import { Quaternion, Vector3 } from 'three';

import { fill, mix, rng, shade } from './paint.js';

const TAU = 2 * Math.PI, GOLD = 2.39996, UP = new Vector3(0, 1, 0);
const v = (x, y, z) => new Vector3(x, y, z), sum = (a, b, k = 1) => a.clone().addScaledVector(b, k);

// Single leaves in pixels: '#' the blade, '+' its rib or lit side, '-' its shaded side.
const LEAVES = {
  oak: ['.##..', '##+#.', '.#+##', '##+#.', '.#+##', '..+#.', '..-..'],
  maple: ['...#...', '#..#..#', '##.+.##', '.##+##.', '..#+#..', '.##+##.', '...-...'],
  birch: ['.#.', '#+#', '#+#', '.-.'],
  beech: ['.#.', '#+#', '#+#', '#+-', '.-.'],
  hickory: ['..#..', '#.#.#', '##+##', '.#+#.', '#.+.#', '##+##', '..-..'],
  cottonwood: ['..#..', '.#+#.', '##+##', '##+#-', '..-..'],
  elm: ['.#..', '#+#.', '##+#', '.#+-', '..-.'],
  shrub: ['.#.', '#+#', '#+-', '.-.'],
  willow: ['#.', '#.', '+#', '+#', '+#', '.#', '.-'],
  small: ['#+', '#-'],
  lance: ['.#', '#+', '#+', '#+', '#-', '.-'], // peach, almond
  heart: ['...#...', '..##...', '.##+##.', '###+##.', '##.+.#.', '...-...'], // basswood
  mitten: ['.#...', '##..#', '##+##', '.#+#.', '.##+.', '..-..'], // sassafras, mulberry
  toothed: ['..#..', '.#+#.', '##+#.', '.#+##', '##+#.', '.#+##', '.#+#.', '..-..'], // chestnut
  leaflets: ['...#...', '#..+..#', '.#.+.#.', '#.#+#.#', '.#.+.#.', '#.#+#.#', '.#.+.#.', '...-...'], // walnut, pecan, elder
  round: ['.##.', '##+#', '##+#', '.#+.', '..-.'], // alder, hazel, pistachio
};

const turned = (rows, k) => {
  let out = rows;
  for (let i = 0; i < k; i++) out = Array.from({ length: out[0].length }, (_, x) => Array.from({ length: out.length }, (_, y) => out[out.length - 1 - y][x]).join(''));
  return out;
};

const put = (ctx, x, y, hex) => { ctx.fillStyle = `#${hex.toString(16).padStart(6, '0')}`; ctx.fillRect(x, y, 1, 1); };
/** The holes of a cut-out picture keep a trace of its colour: seen small, the rims do not go black. */
const veil = (ctx, x, y, w, h, hex) => { ctx.fillStyle = `rgba(${hex >> 16}, ${(hex >> 8) & 255}, ${hex & 255}, .12)`; ctx.fillRect(x, y, w, h); };

/** A tuft of long needles: bundles that spray outwards from twig ends, dark ones behind. */
const burstPaint = (seed, palette, light, full) => (ctx, x, y, w, h) => {
  veil(ctx, x, y, w, h, shade(palette[1], light));
  const r = rng(seed), n = Math.round(w * h / 34 * full);
  for (let i = 0; i < n; i++) {
    const depth = i / n, a = r() * TAU, d = Math.sqrt(r()) * .36 * (.86 + .14 * Math.cos(a * 5 + seed.length)), cx = w * (.5 + Math.cos(a) * d), cy = h * (.5 + Math.sin(a) * d), lean = Math.atan2(-.75 + Math.sin(a) * d * 1.4, Math.cos(a) * d * 2.6), len = 4.5 + r() * 3;
    const lit = Math.min(1, Math.max(0, .02 + .6 * depth + .3 * (.5 - cy / h) + (r() - .5) * .2));
    for (let k = -3; k <= 3; k++) {
      const b = lean + k * .36, hex = shade(lit < .5 ? mix(shade(palette[0], .62), palette[1], lit * 2) : mix(palette[1], palette[2], lit * 2 - 1), light * (k % 2 ? .84 : 1.06));
      for (let q = 1; q < len - Math.abs(k) * .5; q++) { const px = Math.round(cx + Math.cos(b) * q), py = Math.round(cy + Math.sin(b) * q); if (px >= 0 && py >= 0 && px < w && py < h) put(ctx, x + px, y + py, q > len * .66 ? shade(hex, 1.12) : hex); }
    }
  }
};

/** One tuft: leaves thrown on a round field, the dark ones behind; the rim stays ragged. */
export function tuftPaint(seed, style, palette, light, { full = 1 } = {}) {
  if (style === 'needles') return burstPaint(seed, palette, light, full);
  return (ctx, x, y, w, h) => {
    veil(ctx, x, y, w, h, shade(palette[1], light));
    const r = rng(seed), rows = LEAVES[style] ?? LEAVES.shrub, area = rows.join('').replaceAll('.', '').length, n = Math.round((w * h * 2.1 * full) / area), lobes = 5 + Math.floor(r() * 3), spin = r() * TAU;
    for (let i = 0; i < n; i++) {
      const depth = i / n, a = r() * TAU, d = Math.sqrt(r()) * (.5 - .03 * depth) * (.8 + .2 * Math.cos(a * lobes + spin));
      const leaf = turned(rows, Math.floor(r() * 4)), lx = Math.round(x + w * (.5 + Math.cos(a) * d) - leaf[0].length / 2), ly = Math.round(y + h * (.5 + Math.sin(a) * d) - leaf.length / 2);
      // Towards the top of the card and the front of the pile: lighter.
      const lit = Math.min(1, Math.max(0, .1 + .52 * depth + .34 * (.5 - (ly - y) / h) + (r() - .5) * .36));
      const base = shade(lit < .5 ? mix(shade(palette[0], .66), palette[1], lit * 2) : mix(palette[1], palette[2], lit * 2 - 1), light);
      leaf.forEach((row, j) => [...row].forEach((ch, k) => {
        const px = lx + k, py = ly + j;
        if (ch === '.' || px < x || py < y || px >= x + w || py >= y + h) return;
        put(ctx, px, py, ch === '+' ? shade(base, 1.13) : ch === '-' ? shade(base, .76) : base);
      }));
    }
  };
}

/** A picture of `w` × `h` metres that faces of any block may show (`of`); its own face is a dot no one sees. */
export function picture(p, faces, key, w, h, paint, at = v(0, .1, 0)) {
  p.pictures ??= new Map();
  let master = p.pictures.get(key);
  if (!master) {
    master = { p: [at, at, at], side: key, wm: w, hm: h, paint, normals: [UP, UP, UP] };
    p.pictures.set(key, master);
    faces.push(master);
  }
  return master;
}

/** A card with a picture shared by every card of the same key; its front looks along `n`. */
export function card(p, faces, key, paint, c, n, up, w, h, lit, uv, [pw, ph] = [w, h]) {
  const side = up.clone().cross(n).normalize(), top = n.clone().cross(side).normalize();
  const q = [sum(sum(c, side, -w / 2), top, -h / 2), sum(sum(c, side, w / 2), top, -h / 2), sum(sum(c, side, w / 2), top, h / 2), sum(sum(c, side, -w / 2), top, h / 2)];
  faces.push({ p: q, side: key, normals: q.map(lit), of: picture(p, faces, key, pw, ph, paint), ...(uv && { uv }) });
}

const paintBySide = (p) => (ctx, x, y, w, h, side) => p.pictures.get(side)?.paint(ctx, x, y, w, h, side);
export const block = (p, name, faces, ppm, opts = { cutout: true, oneSided: true }) => { if (faces.length) p.blocks.push({ parent: p.root, name, faces, paint: paintBySide(p), ppm, ...opts }); };

/**
 * A lobe of leaves. Through the middle stand crossed cards, each a pair back to back so that both sides
 * are lit; over them lie single cards looking outwards, darker below. All show a few shared pictures.
 * `heart`: the middle of the whole crown, which the light is reckoned from; `high`: height in it, 0–1.
 */
export function lobe(p, faces, r, center, [rx, ry, rz], palette, { style = 'shrub', n = 6, cross = 2, heart = center, size = 1.25, high = .5, spread = .45, metres = .8, full = 1, look: lean = 1 } = {}) {
  const lit = (q) => { const out = q.clone().sub(center).normalize().multiplyScalar(.55).add(q.clone().sub(heart).normalize().multiplyScalar(.55)); out.y += .32; return out.normalize(); };
  const show = (band) => { const key = `${style}${band}${Math.floor(r() * 2)}`; return [key, tuftPaint(`${p.seed ?? p.id}:${key}`, style, palette, [.66, .88, 1.08][band], { full })]; };
  const band = (y) => { const q = high + y * .42; return q < .3 ? 0 : q < .72 ? 1 : 2; }, turn = r() * TAU;
  for (let i = 0; i < cross; i++) {
    const a = turn + (i + r() * .3) * Math.PI / cross, look = v(Math.cos(a), (r() - .3) * .7, Math.sin(a)).normalize(), w = Math.hypot(rx * Math.sin(a), rz * Math.cos(a)) * 2.1, up = v((r() - .5) * .5, 1, (r() - .5) * .5).normalize();
    for (const s of [1, -1]) card(p, faces, ...show(band(-.35)), sum(center, look, s * .03), look.clone().multiplyScalar(s), up, w, ry * 2.1, lit, null, [metres, metres]);
  }
  for (let i = 0; i < n; i++) {
    const y = 1 - (1.5 * (i + .35)) / n, k = Math.sqrt(1 - y * y), a = turn + i * GOLD, dir = v(Math.cos(a) * k, y, Math.sin(a) * k);
    const at = sum(center, v(dir.x * rx, dir.y * ry, dir.z * rz), .62), look = v(dir.x * lean + (r() - .5) * spread * 2, dir.y + r() * spread, dir.z * lean + (r() - .5) * spread * 2).normalize();
    const s = (rx + ry + rz) / 3 * size * (.85 + r() * .35), roll = v(r() - .5, 1, r() - .5).normalize();
    card(p, faces, ...show(band(y)), at, look, Math.abs(look.dot(roll)) > .95 ? v(1, 0, 0) : roll, s, s, lit, null, [metres, metres]);
  }
}
/** A lobe as a block of its own. */
export function leafy(p, name, center, size, palette, { ppm = 58, ...o } = {}) {
  const faces = [];
  lobe(p, faces, rng(`${p.seed ?? p.id}:${name}`), center, size, palette, o);
  block(p, name, faces, ppm);
}

// --- wood --------------------------------------------------------------------------------------------------
const BARK_W = .5, BARK_H = 1.2;
/** A strip of bark: ridges and fissures of its kind, running up the picture. `moss`: green towards the foot. */
export const barkPaint = (seed, { base, light = shade(base, 1.2), dark = shade(base, .62), kind, peel, moss }) => (ctx, x, y, w, h) => {
  const r = rng(`${seed}:${kind}`), wrap = (i) => x + ((Math.round(i) % w) + w) % w;
  const run = (i, j, n, hex) => { const lo = Math.max(0, j), hi = Math.min(h, j + n); if (hi > lo) fill(ctx, wrap(i), y + lo, 1, hi - lo, hex); };
  const bar = (i, j, n, hex) => { if (j >= 0 && j < h) for (let k = 0; k < n; k++) fill(ctx, wrap(i + k), y + j, 1, 1, hex); };
  fill(ctx, x, y, w, h, base);
  for (let k = 0; k < w * h / 9; k++) fill(ctx, x + Math.floor(r() * w), y + Math.floor(r() * h), 1, 1 + Math.floor(r() * 2), shade(base, .92 + r() * .16));
  if (kind === 'birch') {
    for (let j = 1; j < h; j += 2 + Math.floor(r() * 4)) bar(r() * w, j, 2 + Math.floor(r() * 7), r() < .6 ? dark : light);
    for (let k = 0; k < 6; k++) { const i = r() * w, j = Math.floor(r() * h); for (let q = 0; q < 4; q++) bar(i - q, j + q, 3 + q * 2, dark); }
    for (let k = 0; k < 4; k++) { const i = r() * w, j = Math.floor(r() * h), n = 5 + Math.floor(r() * 5); for (let q = 0; q < 3; q++) bar(i, j + q, n, peel ?? 0xd9a77c); bar(i, j + 3, n + 1, shade(base, .7)); bar(i, j - 1, n, shade(base, 1.08)); }
  } else if (kind === 'smooth') {
    for (let k = 0; k < 16; k++) bar(r() * w, Math.floor(r() * h), 3 + Math.floor(r() * 6), r() < .5 ? dark : light);
    for (let k = 0; k < 9; k++) run(r() * w, Math.floor(r() * h), 6 + Math.floor(r() * 12), shade(base, r() < .5 ? .9 : 1.08));
  } else if (kind === 'plated' || kind === 'blackplates') {
    // Plates in uneven columns, lit along the top and one side, with deep cracks between them.
    fill(ctx, x, y, w, h, dark);
    for (let i = 0; i < w;) { const big = kind === 'blackplates' ? 2 : 1, pw = Math.min(w - i, (4 + Math.floor(r() * 3)) * big); for (let j = -Math.floor(r() * 9); j < h;) { const ph = (5 + Math.floor(r() * 9)) * (big > 1 ? 1.4 : 1) | 0, tone = shade(base, .86 + r() * .28); for (let k = 0; k < pw - 1; k++) run(i + k, j, ph - 1 - (k === 0 && r() < .5 ? 1 : 0), k === 0 ? light : tone); if (j >= 0) bar(i, j, pw - 1, light); j += ph; } i += pw; }
  } else {
    // Ridges that wander, split and rejoin; shaggy bark hangs in longer strips with lifted ends.
    const shaggy = kind === 'shaggy', dead = kind === 'dead';
    for (let i = 0; i < w; i += 3) { let at = i + r() * 2; for (let j = 0; j < h;) { const n = (shaggy ? 9 : 4) + Math.floor(r() * (shaggy ? 14 : 8)); run(at, j, n, dark); run(at + 1, j + 1, n - 1, light); if (dead && r() < .3) run(at + 2, j, n, light); if (shaggy) { bar(at, j + n, 3, dark); bar(at, j + n - 1, 2, light); } j += n + (r() < .35 ? 2 : 0); at += Math.round((r() - .5) * 2.4); } }
  }
  if (moss) for (let j = 0; j < h; j++) { const k = (j / h - .45) * 1.1; for (let i = 0; i < w; i++) if (r() < k * k * 1.6 * Math.max(0, Math.sign(k))) fill(ctx, x + i, y + j, 1, 1, shade(moss, .75 + r() * .5)); }
};

/** Up along `points` [x, y, z, radius]: a limb of `sides` faces showing a strip of the bark; `end`: 'point', 'cut' or none. */
export function limb(p, faces, points, bark, { sides = 5, ground = false, end = 'point', key = 'bark', foot = false } = {}) {
  const r = p.woodR ??= rng(`${p.seed ?? p.id}:wood`), P = points.map(([x, y, z]) => v(x, y, z)), spine = P.at(-1).clone().sub(P[0]).normalize(), guide = Math.abs(spine.y) > .9 ? v(1, 0, 0) : UP;
  const master = picture(p, faces, key, BARK_W, BARK_H, barkPaint(`${p.seed ?? p.id}:${key}`, bark)), low = foot && picture(p, faces, `${key}-foot`, BARK_W, BARK_H, barkPaint(`${p.seed ?? p.id}:${key}`, { moss: 0x5d7a3a, ...bark }));
  const rings = P.map((q, i) => {
    const axis = P[Math.min(i + 1, P.length - 1)].clone().sub(P[Math.max(0, i - 1)]).normalize();
    if (ground && i === 0) axis.copy(UP);
    const a = guide.clone().cross(axis).normalize(), b = a.clone().cross(axis);
    return Array.from({ length: sides }, (_, j) => { const t = (j + .17) * TAU / sides, k = points[i][3] * (j % 2 ? .94 : 1.06); return sum(sum(q, a, k * Math.cos(t)), b, k * Math.sin(t)); });
  });
  const round = (q, i) => q.clone().sub(P[i]).normalize(), flat = (a, b, c) => b.clone().sub(a).cross(c.clone().sub(a)).normalize(), soft = (n, m) => n.clone().lerp(m, .6).normalize();
  for (let j = 0; j < sides; j++) {
    const i = (j + 1) % sides;
    for (let k = 1; k < rings.length; k++) {
      const last = k === rings.length - 1 && end === 'point', q = last ? [rings[k - 1][i], rings[k - 1][j], P[k]] : [rings[k - 1][i], rings[k - 1][j], rings[k][j], rings[k][i]], n = flat(...q);
      const w = Math.min(1, q[0].distanceTo(q[1]) / BARK_W), h = Math.min(1, P[k].distanceTo(P[k - 1]) / BARK_H), of = low && k === 1 ? low : master, u = Math.floor(r() * (1 - w) * 32) / 32, t = of === low ? 1 - h : Math.floor(r() * (1 - h) * 32) / 32;
      const uv = last ? [[u + w, t + h], [u, t + h], [u + w / 2, t]] : [[u + w, t + h], [u, t + h], [u, t], [u + w, t]];
      faces.push({ p: q, side: key, of, uv, normals: last ? [soft(n, round(q[0], k - 1)), soft(n, round(q[1], k - 1)), n] : [soft(n, round(q[0], k - 1)), soft(n, round(q[1], k - 1)), soft(n, round(q[2], k)), soft(n, round(q[3], k))] });
    }
    if (end === 'cut') {
      const L = rings.at(-1), n = P.at(-1).clone().sub(P.at(-2)).normalize(), of = picture(p, faces, `${key}-cut`, .3, .3, ringsPaint(`${p.seed ?? p.id}`, bark.wood ?? 0xc9a673, bark.base)), at = (q) => { const a = (q + .17) * TAU / sides; return [.5 + Math.cos(a) * .48, .5 + Math.sin(a) * .48]; };
      faces.push({ p: [L[i], L[j], P.at(-1)], side: 'cut', of, uv: [at(i), at(j), [.5, .5]], normals: [n, n, n] });
    }
  }
}
/** Sawn or broken wood: year rings inside a rim of bark. */
export const ringsPaint = (seed, wood, bark) => (ctx, x, y, w, h) => {
  const r = rng(`${seed}:rings`), cx = w * (.46 + r() * .08), cy = h * (.46 + r() * .08);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const d = Math.hypot(i - cx, j - cy) / (w / 2) + Math.sin(Math.atan2(j - cy, i - cx) * 3) * .03, ring = Math.floor(d * w / 4) % 2;
    put(ctx, x + i, y + j, d > .9 ? bark : shade(wood, (ring ? .86 : 1.06) * (d < .2 ? .82 : 1) * (.96 + r() * .08)));
  }
  for (const a of [r() * 6, r() * 6]) for (let q = 2; q < w * .36; q++) put(ctx, Math.round(x + cx + Math.cos(a) * q), Math.round(y + cy + Math.sin(a) * q), shade(wood, .55));
};
/** Roots that leave the trunk low and dive into the ground. */
export function rootFlare(p, faces, bark, d, n = 5, reach = 1.9, rise = 1.5) {
  const r = rng(`${p.seed ?? p.id}:roots`), a0 = r() * TAU;
  for (let i = 0; i < n; i++) {
    const a = a0 + (i + (r() - .5) * .5) * TAU / n, far = d * (reach + r() * .9), pt = (k, y, b = a) => [Math.cos(b) * k, y, Math.sin(b) * k];
    limb(p, faces, [[...pt(d * .45, d * rise), d * .42], [...pt(d * 1.15, d * .42), d * .34], [...pt(far, -d * .1, a + (r() - .5) * .5), d * .1]], bark, { sides: 4, foot: true });
  }
}

/**
 * Branches: `levels` of { n, start, angle (from the parent, rad), len, thick (of the parent), bend, pull
 * (towards the light; below 0: hanging), shape(t) (length along the parent), parts }. Level 0 is the trunk.
 * Returns every branch as { level, points: [[x, y, z, radius]], dir }.
 */
export function grow(r, { origin = v(0, 0, 0), dir = v(0, 1, 0), radius, levels }) {
  const out = [], queue = [{ o: origin, d: dir.clone().normalize(), len: levels[0].len, rad: radius, level: 0 }];
  while (queue.length) {
    const b = queue.shift(), L = levels[b.level], parts = L.parts ?? 4, points = [], dirs = [];
    let o = b.o.clone(), d = b.d.clone();
    for (let i = 0; i <= parts; i++) {
      points.push([o.x, o.y, o.z, b.rad * (1 - (L.taper ?? .8) * i / parts)]);
      dirs.push(d.clone());
      o = sum(o, d, b.len / parts);
      d.add(v((r() - .5) * 2 * L.bend, (r() - .5) * L.bend, (r() - .5) * 2 * L.bend));
      d.y += (L.pull ?? 0) / parts;
      d.normalize();
    }
    out.push({ level: b.level, points, dir: d });
    const next = levels[b.level + 1];
    if (!next) continue;
    const a0 = r() * TAU;
    for (let i = 0; i < next.n; i++) {
      const t = next.start + (1 - next.start) * (i + .2 + r() * .6) / next.n, at = Math.min(parts - 1e-3, t * parts), k = Math.floor(at), f = at - k;
      const q = points[k].map((x, j) => x + (points[k + 1][j] - x) * f), along = dirs[k].clone().lerp(dirs[k + 1], f).normalize();
      const round = a0 + i * GOLD + (r() - .5) * .5, across = v(1, 0, 0).applyQuaternion(new Quaternion().setFromUnitVectors(UP, along)).applyAxisAngle(along, round);
      const child = along.clone().applyAxisAngle(across, next.angle * (.85 + r() * .3));
      queue.push({ o: v(q[0], q[1], q[2]), d: child, len: next.len * (next.shape?.((t - next.start) / (1 - next.start)) ?? 1) * (.85 + r() * .3), rad: q[3] * next.thick, level: b.level + 1 });
    }
  }
  return out;
}

/** A spray of needles or fronds along a twig: a long card bent down once and folded along the twig like a roof (`fold`: its pitch), closed below by one card. */
export function spray(p, faces, key, paint, from, dir, len, width, droop, lit, lift = 0, { size = [width, len], fold = .2, under = true } = {}) {
  const flat = dir.clone().setY(0).normalize(), side = v(-flat.z, 0, flat.x), of = picture(p, faces, key, ...size, paint);
  const pts = [from.clone(), sum(sum(from, flat, len * .52), UP, lift * len), sum(sum(from, flat, len), UP, lift * len * 1.2 - droop * len)], top = [0, .52, 1];
  for (const q of pts) q.y = Math.max(q.y, width * fold + .03); // clear of the ground
  const rim = (q, s) => sum(sum(q, side, s * width / 2), UP, -width * fold);
  for (let i = 0; i < 2; i++) for (const s of [-1, 1]) {
    const a = pts[i], b = pts[i + 1], q = s > 0 ? [a, rim(a, s), rim(b, s), b] : [rim(a, s), a, b, rim(b, s)], u = s > 0 ? [.5, 1, 1, .5] : [0, .5, .5, 0];
    faces.push({ p: q.map((x) => x.clone()), side: key, of, uv: u.map((x, j) => [x, 1 - (j < 2 ? top[i] : top[i + 1])]), normals: q.map(lit) });
  }
  if (under) { const q = [rim(from, 1), rim(from, -1), rim(pts[2], -1), rim(pts[2], 1)], low = (z) => { const n = lit(z); n.y = -.1; return n.normalize(); }; faces.push({ p: q, side: key, of, uv: [[0, 1], [1, 1], [1, 0], [0, 0]], normals: q.map(low) }); }
}

/** Needles along a twig with side twigs, tip at the top of the picture: dark by the trunk, light at the tips. */
export const needlePaint = (seed, palette, light, { fan = .5, gap = 3, needle = 2.6, point = 2.4 } = {}) => (ctx, x, y, w, h) => {
  veil(ctx, x, y, w, h, shade(palette[0], light));
  const r = rng(seed), stroke = (x0, y0, x1, y1, hex) => { const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let i = 0; i <= n; i++) { const px = Math.round(x0 + (x1 - x0) * i / n), py = Math.round(y0 + (y1 - y0) * i / n); if (px >= x && py >= y && px < x + w && py < y + h) put(ctx, px, py, hex); } };
  const tone = (k) => { const q = Math.min(1, Math.max(0, k)); return shade(q < .5 ? mix(shade(palette[0], .72), palette[1], q * 2) : mix(palette[1], palette[2], q * 2 - 1), light); }, cx = x + (w - 1) / 2;
  for (let pass = 0; pass < 2; pass++) for (let j = h - 1; j > 1; j -= gap) for (const s of [-1, 1]) {
    // Side twigs, longest a third of the way out, with needles on both sides of each.
    const t = 1 - j / h, reach = (w / 2 - 1) * Math.min(1, .5 + t * 1.9) * (1 - t ** point) * (.56 + r() * .44), k = pass * .22 + t * .34;
    if (!pass) stroke(cx, y + j, cx + s * reach, y + j - reach * fan, shade(palette[0], .6 * light));
    for (let q = 1; q < reach; q += 1.5) { const qx = cx + s * q, qy = y + j - q * fan, l = needle * (.8 + r() * .8), e = q / w * .7; stroke(qx, qy, qx + s * l * .75, qy - l, tone(k + e + r() * .3)); stroke(qx, qy, qx + s * l * .9, qy + l * .55, tone((k + e) * .7 + r() * .2)); }
  }
  stroke(cx, y + h - 1, cx, y + h * .2, shade(palette[0], .55 * light));
};
/** Strings of narrow leaves hanging down, loose at the bottom. */
export const curtainPaint = (seed, palette, light, { strings = 5 } = {}) => (ctx, x, y, w, h) => {
  veil(ctx, x, y, w, h, shade(palette[1], light));
  const r = rng(seed);
  for (let k = 0; k < strings; k++) {
    const x0 = x + (k + .5 + (r() - .5) * .5) * w / strings, phase = r() * 6, end = h * (.7 + r() * .3), tone = r();
    for (let j = 0; j < end; j++) {
      const px = Math.round(x0 + Math.sin(j / h * 5 + phase) * w * .05), t = j / h, c = mix(mix(palette[0], palette[2], tone), palette[2], t * .5);
      const dot = (dx, dy, hex) => { const qx = px + dx, qy = y + j + dy; if (qx >= x && qx < x + w && qy < y + h) put(ctx, qx, qy, shade(hex, light)); };
      dot(0, 0, shade(c, .74));
      if (j % 4 === 0) for (const s of [-1, 1]) if (r() < .9) { const l = shade(c, .82 + r() * .36); dot(s, 0, l); dot(s, 1, l); dot(s * 2, 1, l); dot(s * 2, 2, l); dot(s * 2, 3, shade(l, .84)); if (r() < .4) dot(s * 3, 3, l); }
    }
  }
};
