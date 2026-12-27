// Skulls, one profile per animal: cross-sections from the back of the head to the nose, then jaw, teeth and horns.
import { mix, pat, pl, recipes, shade, fill } from './redo-kit.js';

const BONE = 0xe2d8bc, HORN = 0x5a4c3c, ANTLER = 0xa88a62, DARK = pl(0x1e1a18);
const bone = (hex) => pat(hex, (c, x, y, w, h) => { for (let i = 0; i < w * h / 26; i++) fill(c, x + (i * 37) % w, y + (i * 53 + (i >> 2) * 7) % h, 1 + i % 2, 1, i % 3 ? shade(hex, .9) : shade(hex, 1.07)); });
const oct = ([z, y, w, h]) => Array.from({ length: 8 }, (_, i) => { const a = (i + .5) * Math.PI / 4, q = 1 / Math.cos(Math.PI / 8); return [Math.cos(a) * w * q, y + Math.sin(a) * h * q, z]; });
/** o: s sections [z, y, half width, half height]; eye [x, y, z, r]; zyg [front z, back z, half width, y]; jaw [back z, front z, back height, thickness, half width front]. */
function head(k, o) {
  const m = bone(o.hex ?? BONE), { s, eye, zyg, jaw } = o;
  for (let i = 0; i + 1 < s.length; i++) k.hull([...oct(s[i]), ...oct(s[i + 1])], m, { name: 'skull' });
  const front = s.at(-1), base = front[1] - front[3], tooth = pl(0xf2ecd8);
  k.ball(0, front[1] + front[3] * .1, front[0] - .4, front[2] * .72, front[3] * .7, 3, DARK, { n: 8 });
  for (const q of [-1, 1]) {
    for (const [x, y, z, r, fwd = .4] of [eye, ...(o.eyes ?? [])]) k.at([q * x, y, z], [0, -q * (1 - fwd) * 1.4, 0], () => { k.ball(0, 0, 0, r, r * .95, 3, DARK, { n: 10, name: 'socket' }); k.ring(0, 0, 0, r * 1.05, r * .2, m, { axis: 'z', n: 10, k: 4 }); });
    if (zyg) k.path([[q * zyg[2] * .55, zyg[3] + 1, zyg[0] - 5], [q * zyg[2], zyg[3], zyg[0] + 5], [q * zyg[2], zyg[3] + 1, zyg[1] - 5], [q * zyg[2] * .55, zyg[3] + 4, zyg[1] + 5]], o.arch ?? 2.4, m, { n: 6 });
    if (jaw) {
      const [bz, fz, bh, t, fw, lift = 0] = jaw, bw = (zyg?.[2] ?? eye[0]) * .72, Y = base - 2 - t - lift;
      k.hull([[q * bw, Y + 2, bz], [q * (bw - 4), Y + 2, bz], [q * bw, Y + 4 + t, bz - 14], [q * (bw - 4), Y + 4 + t, bz - 14], [q * bw, Y + bh, bz - 2], [q * (bw - 4), Y + bh, bz - 2], [q * bw, Y - 1, bz - 14], [q * (bw - 4), Y - 1, bz - 14]], m, { name: 'jaw' });
      k.hull([[q * bw, Y - 1, bz - 12], [q * (bw - 4), Y - 1, bz - 12], [q * bw, Y + t + 1, bz - 12], [q * (bw - 4), Y + t + 1, bz - 12], [q * fw, Y, fz], [0, Y, fz], [q * fw, Y + t * .7, fz], [0, Y + t * .7, fz]], m, { name: 'jaw' });
    }
    const [z0, z1, n, len] = o.teeth;
    for (let i = 0; i < n; i++) { const z = z0 + (z1 - z0) * i / (n - 1), j = s.findIndex((r) => r[0] <= z), A = s[Math.max(0, j - 1)], B = s[Math.max(0, j)], f = A === B ? 0 : (A[0] - z) / (A[0] - B[0]), w = A[2] + (B[2] - A[2]) * f, y = A[1] - A[3] + (B[1] - B[3] - A[1] + A[3]) * f; k.box(q * w * .72, y - len, z, 2.4, len + 2, Math.abs(z1 - z0) / n * .8, tooth, { b: 0 }); }
    if (o.fang) { const [z, len, r] = o.fang; k.rod([q * front[2] * .75, base + 2, z], [q * front[2] * .85, base - len, z - len * .12], r, tooth, { r1: .3, n: 6 }); k.rod([q * front[2] * .6, base - len * .9, z - r * 1.8], [q * front[2] * .7, base + 1, z - r * 2.2], r * .8, tooth, { r1: .3, n: 6 }); }
    if (o.buck) { const [len, w, hex] = o.buck, b = pl(hex); k.path([[q * w * .55, base + 3, front[0] + 2], [q * w * .55, base - len * .5, front[0] - 2.4], [q * w * .55, base - len, front[0] - .6]], w * .55, b, { n: 5 }); if (jaw) k.path([[q * w * .5, base - len * 1.5, front[0] + 5], [q * w * .5, base - len * .7, front[0] + 1.6]], w * .5, b, { n: 5 }); }
    if (o.tusk) k.path(o.tusk[0].map(([x, y, z]) => [q * x, y, z]), o.tusk[1], tooth, { n: 7, r1: o.tusk[1] * .55 });
    o.horn?.(k, q);
  }
  if (o.crest) { const [z0, z1, y0, y1] = o.crest; k.hull([[-1.6, y0 - 4, z0], [1.6, y0 - 4, z0], [0, y0 + 4, z0], [-1.6, y1 - 4, z1], [1.6, y1 - 4, z1], [0, y1 + 1, z1]], m); }
  o.extra?.(k, m);
}
const turned = (o, a = -.85) => (k) => k.at([0, 0, 0], [0, a, 0], () => head(k, o));
const taper = (k, pts, r0, r1, m, n = 7) => pts.slice(1).forEach((b, i) => { const f = (j) => r0 + (r1 - r0) * j / (pts.length - 1); k.rod(pts[i], b, f(i), m, { r1: f(i + 1), n }); });

const CANID = { s: [[50, 54, 6, 8], [34, 57, 16, 16], [12, 58, 16, 16], [-6, 55, 15, 13], [-20, 48, 9, 10], [-56, 43, 7, 7.4], [-66, 42, 5, 5]], eye: [12, 58, -7, 6.4, .35], zyg: [-10, 26, 27, 47], jaw: [28, -62, 26, 9, 6], teeth: [-4, -48, 6, 5], fang: [-59, 13, 2.6], crest: [50, 12, 63, 75] };
const FELID = { s: [[42, 55, 8, 9], [26, 60, 20, 18], [4, 62, 21, 18], [-12, 58, 18, 15], [-24, 51, 12, 11], [-33, 49, 9.6, 8.6]], eye: [13, 62, -13, 8.4, .72], zyg: [-14, 24, 31, 48], arch: 3, jaw: [24, -30, 26, 10, 8], teeth: [-8, -22, 3, 6], fang: [-30, 17, 3] };
const BOVID = { s: [[34, 78, 14, 14], [18, 82, 22, 18], [-4, 76, 22, 20], [-24, 66, 15, 18], [-54, 54, 11, 12], [-78, 47, 10, 7], [-86, 45, 8, 4]], eye: [20, 80, -4, 8, .1], jaw: [18, -82, 42, 8, 7], teeth: [-10, -48, 7, 6] };
const DEER = { ...BOVID, s: [[34, 78, 12, 12], [16, 82, 18, 17], [-4, 76, 17, 18], [-24, 66, 11, 14], [-56, 55, 7.6, 9], [-80, 49, 7, 5], [-88, 47, 5, 3.4]], eye: [16, 78, -4, 7.6, .1], jaw: [16, -84, 40, 6, 5] };
const antler = (S, r) => (k, q) => { const m = bone(ANTLER), P = [[7, 92, 14], [16, 112, 24], [40, 140, 34], [62, 172, 24], [66, 206, 2], [54, 230, -20]].map(([x, y, z]) => [q * x * S, 92 + (y - 92) * S, 14 + (z - 14) * S]); taper(k, P, r, r * .35, m); k.ball(...P[0], r * 1.5, r * .8, r * 1.5, m, { n: 8, k: 3 }); for (const [i, dx, dy, dz] of [[1, 4, 26, -28], [2, 2, 38, -20], [3, 8, 36, -14], [4, 16, 26, 12]]) k.rod(P[i], [P[i][0] + q * dx * S, P[i][1] + dy * S, P[i][2] + dz * S], r * .62, m, { r1: r * .14, n: 6 }); };
const palm = (S) => (k, q) => { const m = bone(ANTLER); k.rod([q * 12, 92, 12], [q * 40 * S, 98, 14], 6, m, { r1: 5, n: 8 }); const flat = [[36, 4], [58, -26], [84, -34], [112, -16], [120, 12], [104, 36], [66, 34]].map(([x, z]) => [x * S, z * S]); const Y = (x) => 98 + (x - 36 * S) * .62; k.hull(flat.flatMap(([x, z]) => [[q * x, Y(x) - 2.4, z + 14], [q * x, Y(x) + 2.4, z + 14]]), m, { name: 'antler' }); for (const [x, z, dx, dz] of [[58, -26, -4, -30], [84, -34, 6, -32], [104, -22, 22, -24], [117, 0, 30, -8], [115, 22, 28, 12], [100, 36, 14, 24]]) k.rod([q * x * S, Y(x * S), z * S + 14], [q * (x + dx) * S, Y(x * S) + 26 * S, (z + dz) * S + 14], 4 * S, m, { r1: .8, n: 6 }); };
const MOOSE = { s: [[36, 78, 14, 13], [16, 82, 21, 17], [-6, 76, 19, 18], [-26, 64, 12, 15], [-60, 54, 9, 11], [-96, 46, 10, 8], [-112, 40, 8, 4]], eye: [18, 80, -5, 8, .1], jaw: [18, -106, 42, 8, 7], teeth: [-10, -56, 7, 6], horn: palm(1) };

const human = (stain) => (k) => k.at([0, 0, 0], [0, -.35, 0], () => {
  const m = bone(stain ? 0x9a9a78 : BONE), t = pl(stain ? 0xb0a468 : 0xf4eedc), sk = stain ? 8 : 0;
  k.ball(sk * .4, 92, 14, 46 + sk * .4, 42 - sk * .3, 56, m, { n: 14, k: 8, name: 'cranium' });
  k.hull([[-37, 84, -30], [37, 84, -30], [-38, 100, -26], [38, 100, -26], [-34, 62, -28], [34, 62 - sk, -28], [-22, 40, -40], [22, 40 - sk * .5, -40], [-19, 38, -22], [19, 38, -22], [-32, 82, -40], [32, 82, -40], [-34, 62, 0], [34, 62, 0]], m, { name: 'face' });
  k.box(0, 83, -39, 64, 7, 8, m, { b: 3 });
  for (const q of [-1, 1]) { k.ball(q * 17, 71 + (q > 0 ? -sk * .6 : 0), -38, 11.4, 10.4 + (q > 0 ? sk * .3 : 0), 6, DARK, { n: 10, name: 'socket' }); k.path([[q * 31, 60, -30], [q * 41, 60, -12], [q * 43, 64, 12]], 3.6, m, { n: 6 }); k.hull([[q * 38, 58, 6], [q * 33, 58, 6], [q * 38, 58, -8], [q * 33, 58, -8], [q * 34, 14, 0], [q * 29, 14, 0], [q * 34, 10, -14], [q * 29, 10, -14]], m, { name: 'jaw' }); k.hull([[q * 34, 12, 0], [q * 29, 12, 0], [q * 34, 26, -10], [q * 29, 26, -10], [q * 14, 4, -44], [0, 4, -46], [q * 14, 22, -44], [0, 22, -46], [q * 12, 6, -34], [0, 6, -34]], m, { name: 'jaw' }); }
  k.hull([[-6, 46, -43.5], [6, 46, -43.5], [0, 62, -43.5], [-6, 46, -36], [6, 46, -36], [0, 62, -36]], DARK, { name: 'nose' });
  for (let i = 0; i < 8; i++) { if (stain && (i === 2 || i === 6)) continue; const x = (i - 3.5) * 5; k.box(x, 31, -41 + Math.abs(i - 3.5) ** 2 * .5, 4.4, 10, 4, t, { b: .8 }); if (!(stain && i === 5)) k.box(x, 21, -43 + Math.abs(i - 3.5) ** 2 * .5, 4.2, 9, 4, t, { b: .8 }); }
  if (stain) { for (const [x, y, z, r] of [[-30, 112, -18, 9], [20, 126, -4, 12], [-14, 100, -37, 6]]) k.ball(x, y, z, r, r * .7, r * .6, pl(0x5c5a34), { n: 7, k: 3 }); k.path([[8, 122, -30], [14, 110, -37], [6, 102, -41], [12, 94, -40]], 1, DARK, { n: 4 }); }
});
const T = {
  skull_human: [180, human(false)], skull_human_tainted: [180, human(true)],
  skull_canis: [290, turned(CANID)],
  skull_canis_medium: [120, turned({ ...CANID, s: [[42, 56, 7, 8], [28, 60, 18, 17], [8, 61, 18, 17], [-8, 56, 14, 13], [-20, 48, 8, 9], [-46, 43, 6, 6.4], [-54, 42, 4.4, 4.6]], jaw: [26, -50, 24, 7, 5], teeth: [-6, -40, 6, 4], fang: [-48, 9, 2], crest: null })],
  skull_canis_small: [70, turned({ ...CANID, s: [[34, 58, 10, 12], [20, 64, 22, 21], [0, 65, 22, 21], [-14, 57, 15, 14], [-22, 48, 8, 9], [-36, 45, 6, 6]], eye: [15, 58, -12, 8.4, .5], zyg: [-14, 18, 26, 48], jaw: [20, -33, 22, 6, 5], teeth: [-10, -28, 4, 3.4], fang: [-32, 6, 1.6], crest: null })],
  skull_canis_triclopean: [290, turned({ ...CANID, extra: (k, m) => k.at([0, 67, -10], [.75, 0, 0], () => { k.ball(0, 0, 0, 6, 6, 3, DARK, { n: 10, name: 'socket' }); k.ring(0, 0, 0, 6.6, 1.4, m, { axis: 'z', n: 10, k: 4 }); }) }, -.6)],
  skull_bear: [320, turned({ ...CANID, s: [[48, 58, 10, 10], [32, 63, 20, 19], [8, 65, 21, 19], [-10, 60, 19, 16], [-24, 51, 13, 13], [-50, 47, 11, 11], [-60, 46, 8, 8]], eye: [16, 62, -12, 5.6, .4], zyg: [-14, 26, 33, 49], arch: 3.6, jaw: [30, -56, 32, 13, 9], teeth: [-6, -40, 5, 5.4], fang: [-54, 17, 3.8], crest: [48, 8, 69, 85] })],
  skull_cougar: [210, turned({ ...FELID, crest: [42, 10, 64, 79] })],
  skull_feline_medium: [130, turned({ ...FELID, fang: [-30, 13, 2.2], jaw: [24, -30, 22, 7, 7] })],
  skull_feline_small: [100, turned({ ...FELID, s: [[34, 57, 10, 11], [20, 62, 22, 20], [0, 63, 22, 20], [-14, 57, 17, 15], [-24, 50, 9.6, 9]], eye: [14, 60, -13, 10, .75], zyg: [-15, 18, 30, 48], arch: 2.2, jaw: [20, -22, 20, 6, 6], teeth: [-10, -18, 2, 5], fang: [-22, 9, 1.6] }, -.6)],
  skull_raccoon: [120, turned({ ...CANID, s: [[44, 54, 9, 9], [28, 59, 20, 17], [6, 60, 20, 17], [-10, 55, 15, 14], [-22, 49, 9, 10], [-42, 46, 7.6, 7.6], [-49, 45, 5.6, 5.6]], eye: [13, 58, -11, 7, .4], jaw: [26, -46, 24, 7, 6], teeth: [-6, -36, 6, 4], fang: [-43, 10, 2], crest: null })],
  skull_skunk: [80, turned({ ...CANID, s: [[42, 52, 12, 9], [26, 56, 20, 14], [4, 57, 18, 14], [-10, 54, 14, 12], [-22, 50, 10, 10], [-32, 48, 8, 7.4]], eye: [13, 56, -12, 6, .4], zyg: [-13, 22, 25, 48], arch: 1.8, jaw: [24, -30, 20, 6, 6], teeth: [-6, -24, 4, 4], fang: [-28, 9, 1.8], crest: null })],
  skull_opossum: [110, turned({ ...CANID, s: [[50, 52, 11, 9], [34, 54, 12, 12], [12, 54, 10, 12], [-6, 52, 13, 11], [-24, 47, 9, 9], [-58, 42, 6, 6], [-68, 41, 4, 4]], eye: [11, 55, -8, 5.6, .3], zyg: [-10, 32, 29, 46], arch: 2.8, teeth: [0, -54, 11, 4.4], fang: [-61, 12, 2], crest: [50, 0, 62, 66] })],
  skull_beaver: [160, turned({ s: [[42, 58, 17, 13], [24, 60, 18, 16], [0, 60, 14, 15], [-14, 57, 15, 14], [-36, 52, 11, 13], [-46, 50, 9, 11]], eye: [14, 61, -9, 5.4, .2], zyg: [-14, 24, 32, 50], arch: 4, jaw: [28, -40, 32, 14, 8], teeth: [-2, -16, 4, 5], buck: [11, 7, 0xd8782c] })],
  skull_beaver_huge: [290, turned({ s: [[46, 60, 20, 15], [24, 63, 21, 19], [0, 63, 17, 18], [-14, 59, 18, 17], [-38, 53, 14, 16], [-50, 51, 12, 14]], eye: [17, 65, -9, 5, .2], zyg: [-14, 28, 40, 51], arch: 6, jaw: [30, -42, 38, 18, 11], teeth: [-2, -18, 4, 6], buck: [19, 11, 0xc85a1c], crest: [46, 0, 76, 82], extra: (k, m) => { for (let i = 0; i < 4; i++) k.rod([0, 78, 36 - i * 13], [0, 92 - i * 2, 40 - i * 13], 3, m, { r1: .5, n: 6 }); } })],
  skull_rodent: [50, turned({ s: [[40, 52, 12, 10], [24, 55, 16, 13], [2, 55, 13, 12], [-14, 52, 10, 11], [-40, 47, 6.6, 9], [-50, 46, 4.6, 6]], eye: [10, 57, -8, 6, .15], zyg: [-14, 20, 21, 48], arch: 1.7, jaw: [24, -40, 22, 8, 4], teeth: [-6, -18, 3, 3], buck: [9, 4.4, 0xe0a040] })],
  skull_rabbit: [100, turned({ s: [[34, 58, 9, 9], [18, 65, 15, 15], [-2, 66, 12, 15], [-18, 60, 10, 14], [-40, 51, 7, 10], [-52, 47, 5, 6]], eye: [11, 64, -4, 9.6, .05], zyg: [-16, 14, 18, 52], arch: 2, jaw: [18, -44, 34, 8, 4], teeth: [-12, -26, 5, 4], buck: [8, 4.6, 0xf4eedc] })],
  skull_pig: [320, turned({ s: [[36, 92, 17, 10], [22, 86, 20, 20], [4, 76, 19, 24], [-16, 64, 14, 19], [-50, 52, 9, 11], [-78, 47, 8, 8], [-84, 47, 7, 7]], eye: [17, 80, 2, 6, .15], zyg: [-12, 26, 29, 60], arch: 5, jaw: [28, -80, 46, 13, 8], teeth: [-10, -54, 7, 5], tusk: [[[9, 40, -62], [17, 42, -66], [21, 54, -64]], 3] })],
  skull_bovine: [520, turned({ ...BOVID, s: [[30, 84, 22, 14], [16, 86, 28, 17], [-6, 78, 28, 20], [-28, 66, 18, 18], [-58, 54, 13, 13], [-82, 46, 14, 8], [-92, 44, 12, 4]], eye: [25, 80, -8, 8.4, .1], jaw: [16, -88, 44, 9, 10], horn: (k, q) => taper(k, [[24, 94, 22], [48, 98, 22], [72, 108, 14], [84, 128, 4], [82, 144, -2]].map(([x, y, z]) => [q * x, y, z]), 8.6, 1, pat(HORN, () => {})) }, -.45)],
  skull_goat: [300, turned({ ...BOVID, horn: (k, q) => { const P = [[9, 96, 6], [15, 122, 14], [22, 138, 34], [30, 140, 58], [36, 130, 78]].map(([x, y, z]) => [q * x, y, z]); taper(k, P, 8, 1.6, pat(HORN, () => {}), 8); P.slice(0, 4).forEach((p, i) => k.ball(...p, 8.6 - i * 1.5, 3, 8.6 - i * 1.5, pl(0x463a2e), { n: 8, k: 3 })); } })],
  skull_sheep: [270, turned({ ...BOVID, s: BOVID.s.map(([z, y, w, h], i) => [z * .94, y + (i > 2 && i < 5 ? 3 : 0), w * 1.04, h]), horn: (k, q) => { const P = []; for (let i = 0; i <= 11; i++) { const a = 1.9 - i * .5, r = 25 - i * .9; P.push([q * (17 + i * 2.6), 80 + Math.sin(a) * r, 22 - Math.cos(a) * r]); } taper(k, P, 9, 1.6, pat(0x8a7452, (c, x, y, w, h) => { for (let j = 0; j < h; j += 4) fill(c, x, y + j, w, 1, 0x5c4a34); }), 8); } })],
  skull_cervine: [520, turned({ ...DEER, horn: antler(1, 5) }, -.6)],
  skull_cervine_spideer: [430, turned({ ...DEER, eyes: [[13, 88, 6, 4.4, .25], [11, 73, -20, 4.6, .3], [6, 88, -9, 4, .8]], horn: antler(.8, 4.4) }, -.45)],
  skull_equine: [600, turned({ s: [[36, 80, 12, 12], [18, 84, 19, 17], [-6, 78, 20, 21], [-30, 68, 14, 20], [-64, 54, 9, 14], [-94, 45, 9, 9], [-104, 42, 8, 6]], eye: [18, 84, 0, 8, .05], zyg: [-14, 20, 23, 70], arch: 3, jaw: [24, -98, 56, 10, 7], teeth: [-20, -56, 6, 6], extra: (k) => { for (let i = 0; i < 6; i++) for (const [y, dz] of [[31, 0], [25, 2]]) k.box((i - 2.5) * 2.8, y, -102 + dz + Math.abs(i - 2.5), 2.6, 6, 4, pl(0xf2ecd8), { b: 0 }); } })],
  skull_llama: [300, turned({ ...DEER, s: [[32, 80, 13, 12], [14, 85, 19, 18], [-6, 79, 19, 19], [-22, 68, 12, 15], [-50, 55, 7, 9], [-68, 49, 6, 6], [-74, 48, 4, 4]], eye: [17, 82, -4, 9, .1], jaw: [18, -72, 42, 6, 5], teeth: [-10, -42, 6, 5], extra: (k) => { for (let i = 0; i < 4; i++) k.box((i - 1.5) * 2.8, 36, -73 - 1, 2.4, 9, 3, pl(0xf2ecd8), { b: 0 }); } })],
  skull_moose: [900, turned(MOOSE, -.35)],
  skull_moose_tusked: [1200, turned({ ...MOOSE, horn: palm(1.35), tusk: [[[9, 38, -72], [22, 22, -84], [30, 20, -108], [28, 40, -130], [22, 56, -136]], 5.4] }, -.35)],
};
export const SKULLS = recipes(T, 'redo-parts-skulls.js');
void mix;
