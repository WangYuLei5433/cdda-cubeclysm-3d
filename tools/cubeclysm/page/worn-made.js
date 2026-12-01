// Hand-made worn looks (worn.js): the common garments, drawn the way they look on a person rather
// than from coverage alone. Each entry may set
//   base, kind     the cloth colour and surface (worn.js cloth(): cloth, denim, knit, leather, synthetic, metal);
//   cov(cov)       reshape the coverage spans ({ part: { side: [[v0, v1]…] } }, v down from a face's top);
//   paint(a)       details over the painted layer, per span: a = { ctx, x, y, w, h (the span),
//                  fx, fy, fw, fh (the whole face), side, part, a, b (the span's v), base, r };
//   paintPiece(a)  details over the 3D pieces: a = { ctx, x, y, w, h, side, key, base, r };
//   pieces(a)      more 3D pieces after the automatic ones (or instead, with replacePieces):
//                  a = { g, H, parts, shell, paint, add, off } — parts are the body blocks (box in joint space);
//   hidesHair      whether the base's hair hides under it.
// The descriptions quoted are CDDA's (data/json/items/armor/…).
import * as THREE from 'three';

import { fill, shade } from './paint.js';

const B = (x0, y0, z0, x1, y1, z1) => new THREE.Box3(new THREE.Vector3(x0, y0, z0), new THREE.Vector3(x1, y1, z1));
const side4 = (side) => side === 'front' || side === 'back' || side === 'left' || side === 'right';
/** A row `k` (0..1 of the whole face) inside the span, or null when the span does not reach it. */
const row = (a, k) => (k >= a.a && k <= a.b ? a.fy + Math.round(k * a.fh) : null);
const vline = (ctx, x, y, h, hex) => fill(ctx, Math.round(x), y, 1, h, hex);

/** The head as eyewear sees it: its joint, box, size; `yAt(k)` the height k of the way down the face. */
function headOf(parts) {
  const hb = parts.head.box, hs = hb.max.y - hb.min.y;
  return { j: parts.head.parent, hb, hs, front: hb.min.z, side: hs / 2, yAt: (k) => hb.max.y - hs * k };
}
const solidPaint = (hex, top = 1.4) => (ctx, x, y, w, h) => { fill(ctx, x, y, w, h, hex); fill(ctx, x, y, w, Math.max(1, h * 0.22), shade(hex, top)); };
const glassPaint = (hex, line = null) => (ctx, x, y, w, h, s) => { fill(ctx, x, y, w, h, hex); if (line !== null && s === 'front') fill(ctx, x, y + h * 0.62, w, 1, line); };
/** The eyes: 48% down the head's front, 18% of its width either side (faces.js). */
const EYE_Y = 0.48, EYE_X = 0.18;

/** A strap round the head (left, right, back) at height y, just outside the head. */
function strap(add, H, y0, y1, paint, name = 'strap') {
  const { j, hb } = H, o = 0.005;
  for (const s of [-1, 1]) add(j, `wear-head-${name}${s}`, B(s > 0 ? hb.max.x : hb.min.x - o, y0, hb.min.z + 0.01, s > 0 ? hb.max.x + o : hb.min.x, y1, hb.max.z + o), paint);
  add(j, `wear-head-${name}back`, B(hb.min.x - o, y0, hb.max.z, hb.max.x + o, y1, hb.max.z + o), paint);
}

/**
 * Glasses on the face, placed by the face's own layout (faces.js). A frame of four bars round
 * each lens a little in front of the face, see-through lenses, a bridge; at each outer end the
 * frame turns back round the corner of the head and the temple runs along the outside of the
 * head to the ear. Nothing is painted on the face. Options: `dark` lenses, `lens` colour, `big`
 * (fit-overs), `round` (corners cut, a thin wire), `wrap` (one shield across both eyes, a brow),
 * `thick` (a cardboard frame), `ar` (a display brow, electronics on the temples, a camera).
 */
function glassesOn({ frame = 0x2a2a2e, dark = false, lens = null, big = false, bifocal = false, round = false, wrap = false, thick = false, ar = false } = {}) {
  return {
    base: frame,
    cov: () => ({}),
    replacePieces: true,
    pieces({ parts, add }) {
      const H = headOf(parts), { j, hs, front, side } = H;
      const z0 = front - 0.007, z1 = front - 0.002, t = (thick ? 0.013 : round ? 0.006 : 0.008);
      const yc = H.yAt(EYE_Y), lh = hs * (big ? 0.24 : round ? 0.22 : 0.2), y0 = yc - lh / 2, y1 = yc + lh / 2;
      const inner = hs * (wrap ? 0 : 0.035), outer = hs * (big || wrap ? 0.36 : 0.32);
      const rim = solidPaint(frame);
      const glass = glassPaint(lens ?? (dark ? 0x2c3436 : 0xc4dce4), bifocal ? 0x8aa4a8 : null);
      const sides = wrap ? [1] : [-1, 1];
      for (const s of sides) {
        const a = wrap ? -outer : s * inner, b = s * outer, lo = Math.min(a, b), hi = Math.max(a, b);
        add(j, `wear-head-lens${s}`, B(lo + 0.001, y0, z0 + 0.002, hi - 0.001, y1, z1 - 0.001), glass, { glass: true });
        // Round: the bars stop short of the corners, small blocks cut the corners.
        const c = round ? (hi - lo) * 0.2 : 0, ch = round ? lh * 0.2 : 0;
        add(j, `wear-head-rimtop${s}`, B(lo + c, y1 - (ar ? t * 2 : t), z0 - (ar ? 0.003 : 0), hi - c, y1, z1), rim);
        add(j, `wear-head-rimbottom${s}`, B(lo + c, y0, z0, hi - c, y0 + t * 0.7, z1), rim);
        if (!wrap) add(j, `wear-head-rimnose${s}`, B(Math.min(a, a + s * t), y0 + ch, z0, Math.max(a, a + s * t), y1 - ch, z1), rim);
        if (round) for (const [cx, cy] of [[lo, y1], [hi, y1], [lo, y0], [hi, y0]]) {
          const dx = cx === lo ? 1 : -1, dy = cy === y1 ? -1 : 1;
          add(j, `wear-head-rimcorner${s}${cx}${cy}`, B(Math.min(cx + dx * c * 0.3, cx + dx * c * 1.1), Math.min(cy + dy * ch * 0.25, cy + dy * ch * 1.1), z0, Math.max(cx + dx * c * 0.3, cx + dx * c * 1.1), Math.max(cy + dy * ch * 0.25, cy + dy * ch * 1.1), z1), rim);
        }
      }
      for (const s of [-1, 1]) {
        const b = s * outer;
        add(j, `wear-head-rimside${s}`, B(Math.min(b, b - s * t), y0 + (round ? lh * 0.2 : 0), z0, Math.max(b, b - s * t), y1 - (round ? lh * 0.2 : 0), z1), rim);
        // The end piece round the corner of the head, then the temple back along its side.
        const ty0 = round ? yc : y1 - t * 1.6, ty1 = round ? yc + t : y1 - t * 0.4;
        add(j, `wear-head-endpiece${s}`, B(Math.min(b, s * (side + 0.005)), ty0, z0, Math.max(b, s * (side + 0.005)), ty1, z1), rim);
        add(j, `wear-head-temple${s}`, B(Math.min(s * side + s * 0.001, s * (side + 0.005)), ty0, z0, Math.max(s * side + s * 0.001, s * (side + 0.005)), ar ? ty1 + 0.006 : ty1, front + hs * 0.62), rim);
        if (ar) add(j, `wear-head-electronics${s}`, B(Math.min(s * side, s * (side + 0.012)), ty0 - 0.004, front + hs * 0.08, Math.max(s * side, s * (side + 0.012)), ty1 + 0.006, front + hs * 0.3), rim);
      }
      if (!wrap) add(j, 'wear-head-bridge', B(-inner - 0.002, y1 - t * 1.5, z0, inner + 0.002, y1 - t * 0.5, z1), rim);
      // The camera over the right eye's outer corner (+X is the wearer's right).
      if (ar) add(j, 'wear-head-camera', B(outer - 0.02, y1, z0 - 0.006, outer + 0.002, y1 + 0.014, z1), (ctx, x, y, w, h, s) => { fill(ctx, x, y, w, h, frame); if (s === 'front') fill(ctx, x + w * 0.3, y + h * 0.25, w * 0.4, h * 0.5, 0x0e1a28); });
    },
  };
}

/**
 * Goggles: a padded frame round each eye (`cups`), or one wide lens (`ski`), or two small cups
 * (`swim`), standing off the face, held by a strap round the head. `tubes` adds night-vision
 * tubes forward from the eyes; `glow` lights the lenses (switched on); `raised` (a helmet-mounted
 * device "raised up and out of the way") flips the whole thing up onto the forehead.
 */
function gogglesOn({ frame, lens, kind = 'cups', tubes = false, glow = false, raised = false, strapHex = 0x2a2a2a } = {}) {
  return {
    base: frame,
    cov: () => ({}),
    replacePieces: true,
    pieces({ parts, add }) {
      const H = headOf(parts), { j, hs, front } = H;
      const yc = H.yAt(raised ? 0.12 : EYE_Y), d = kind === 'swim' ? 0.016 : 0.028;
      const z1 = front - 0.001, z0 = front - d;
      const pad = solidPaint(frame), glassy = glassPaint(lens);
      const ex = hs * EYE_X, rw = hs * (kind === 'swim' ? 0.12 : 0.16), rh = hs * (kind === 'swim' ? 0.1 : 0.14);
      const lensOpts = glow ? { glow: true } : { glass: !tubes };
      if (kind === 'ski') {
        add(j, 'wear-head-goggleframe', B(-hs * 0.48, yc - rh * 1.15, z0, hs * 0.48, yc + rh * 1.15, z1), pad);
        add(j, 'wear-head-gogglelens', B(-hs * 0.44, yc - rh, z0 - 0.003, hs * 0.44, yc + rh, z0 + 0.002), glassy, lensOpts);
      } else {
        for (const s of [-1, 1]) {
          add(j, `wear-head-cup${s}`, B(s * ex - rw, yc - rh, z0, s * ex + rw, yc + rh, z1), pad);
          add(j, `wear-head-lens${s}`, B(s * ex - rw * 0.78, yc - rh * 0.78, z0 - 0.003, s * ex + rw * 0.78, yc + rh * 0.78, z0 + 0.002), glassy, lensOpts);
          if (tubes) {
            add(j, `wear-head-tube${s}`, B(s * ex - rw * 0.7, yc - rh * 0.7, z0 - 0.07, s * ex + rw * 0.7, yc + rh * 0.7, z0), pad);
            add(j, `wear-head-optic${s}`, B(s * ex - rw * 0.55, yc - rh * 0.55, z0 - 0.073, s * ex + rw * 0.55, yc + rh * 0.55, z0 - 0.069), glassy, lensOpts);
          }
        }
        add(j, 'wear-head-gogglebridge', B(-ex + rw, yc - rh * 0.3, z0 + 0.004, ex - rw, yc + rh * 0.3, z1), pad);
      }
      // The strap, from the frame's outer edges round the back of the head.
      for (const s of [-1, 1]) add(j, `wear-head-strapfront${s}`, B(Math.min(s * (ex + rw), s * (hs / 2 + 0.005)), yc - rh * 0.35, z0 + 0.004, Math.max(s * (ex + rw), s * (hs / 2 + 0.005)), yc + rh * 0.35, z1), solidPaint(strapHex, 1.2));
      strap(add, H, yc - rh * 0.35, yc + rh * 0.35, solidPaint(strapHex, 1.2));
    },
  };
}

/** A cloth (or tape, or grass) band round the head over the eyes, knotted at the back. */
function blindfoldOn(hex) {
  return {
    base: hex,
    cov: () => ({}),
    replacePieces: true,
    pieces({ parts, add }) {
      const H = headOf(parts), { j, hb } = H, o = 0.006, y0 = H.yAt(0.6), y1 = H.yAt(0.34);
      const cloth = (ctx, x, y, w, h, s) => { fill(ctx, x, y, w, h, hex); fill(ctx, x, y, w, 1, shade(hex, 0.75)); fill(ctx, x, y + h - 1, w, 1, shade(hex, 0.75)); if (s === 'front') fill(ctx, x, y + h * 0.5, w, 1, shade(hex, 0.88)); };
      add(j, 'wear-head-band', B(hb.min.x - o, y0, hb.min.z - o, hb.max.x + o, y1, hb.max.z + o), cloth);
      add(j, 'wear-head-knot', B(-0.02, y0 - 0.005, hb.max.z + o, 0.02, y1 + 0.005, hb.max.z + o + 0.02), cloth);
      add(j, 'wear-head-tails', B(-0.012, y0 - 0.07, hb.max.z + o + 0.004, 0.012, y0, hb.max.z + o + 0.012), cloth);
    },
  };
}

/**
 * A necktie: down the middle of the shirt front from the collar to above the belt, `width` of the
 * torso wide, pointed at the end; a knot block at the collar. `check` (a checkered tie) or `stripe`
 * (diagonal stripes) in a second colour.
 */
function tie({ base, width, check = null, stripe = null }) {
  return {
    base,
    cov: () => ({ torso: { front: [[0, 0.62]] } }),
    // CDDA calls ties rigid, which would give them a shell over the chest: the knot only.
    replacePieces: true,
    paint(a) {
      const { ctx, part, side } = a;
      if (part !== 'torso' || side !== 'front') return;
      ctx.clearRect(a.x, a.y, a.w, a.h);
      const cx = a.x + a.w / 2, tw = a.w * width, end = a.y + a.h;
      for (let y = a.y; y < end; y++) {
        // The blade widens a little toward the bottom, then comes to a point.
        const t = (y - a.y) / a.h, k = t > 0.88 ? (1 - t) / 0.12 : 0.75 + t * 0.3;
        const ww = Math.max(1, Math.round(tw * k));
        fill(ctx, cx - ww / 2, y, ww, 1, base);
        if (check !== null) for (let x = Math.round(cx - ww / 2); x < cx + ww / 2; x += 2) if (((x >> 1) + ((y - a.y) >> 1)) % 2 === 0) fill(ctx, x, y, 1, 1, check);
        if (stripe !== null && (y - a.y) % 6 < 2) fill(ctx, cx - ww / 2, y, ww, 1, stripe);
      }
      fill(ctx, cx - tw * 0.6, a.y, tw * 1.2, Math.max(3, a.h * 0.06), shade(base, 0.8));
    },
    pieces({ parts, add, paint }) {
      // The knot at the top of the chest, under the collar (the neck is short and set back: the
      // knot stands out from the torso's front).
      const tb = parts.torso.box, j = parts.torso.parent, kw = 0.024;
      add(j, 'wear-torso-knot', B(-kw, tb.max.y - 0.04, tb.min.z - 0.014, kw, tb.max.y + 0.01, tb.min.z), paint('knot'));
    },
    paintPiece(a) {
      if (a.key !== 'knot') return;
      fill(a.ctx, a.x, a.y, a.w, a.h, shade(base, 0.85));
      if (check !== null && a.side === 'front') for (let i = 0; i < 4; i++) fill(a.ctx, a.x + (i % 2) * a.w * 0.5, a.y + Math.floor(i / 2) * a.h * 0.5, a.w * 0.25, a.h * 0.25, check);
      if (stripe !== null && a.side === 'front') fill(a.ctx, a.x, a.y + a.h * 0.4, a.w, 2, stripe);
    },
  };
}

/** The American flag's pattern over a face: 13 stripes, the blue canton of stars top left (`canton`). */
function starsAndStripes(ctx, x, y, w, h, canton = true) {
  const RED = 0xb22234, WHITE = 0xf0eee8, BLUE = 0x3c3b6e;
  for (let k = 0; k < 13; k++) fill(ctx, x, y + Math.floor((k * h) / 13), w, Math.max(1, Math.ceil(h / 13)), k % 2 ? WHITE : RED);
  if (!canton) return;
  const cw = Math.round(w * 0.4), ch = Math.round((h * 7) / 13);
  fill(ctx, x, y, cw, ch, BLUE);
  for (let j = 2; j < ch - 1; j += 3) for (let i = 2 + ((j / 3) % 2); i < cw - 1; i += 3) fill(ctx, x + i, y + j, 1, 1, WHITE);
}
/** A worn flag's face: `pattern` 'us' (stars and stripes), 'pride' (rainbow), 'state' (white, a blue shield), else plain `base`. */
function flagFace(ctx, x, y, w, h, pattern, base) {
  if (pattern === 'us') return starsAndStripes(ctx, x, y, w, h);
  if (pattern === 'pride') {
    const RAINBOW = [0xe40303, 0xff8c00, 0xffed00, 0x008026, 0x004dff, 0x750787];
    RAINBOW.forEach((hex, k) => fill(ctx, x, y + Math.floor((k * h) / 6), w, Math.ceil(h / 6), hex));
    return;
  }
  fill(ctx, x, y, w, h, base);
  if (pattern === 'state') {
    fill(ctx, x + w * 0.36, y + h * 0.28, w * 0.28, h * 0.38, 0x2a4a9a);
    fill(ctx, x + w * 0.46, y + h * 0.36, w * 0.08, h * 0.08, 0xf0eee8);
  } else fill(ctx, x, y + h * 0.4, w, Math.max(1, h * 0.2), shade(base, 1.25));
}
/**
 * A large flag worn: CDDA lets it cover the whole body (BELTED, 60%) but it is a flag thrown round
 * the shoulders — a cape down the back to the knees, over the shoulders, its two ends hanging down
 * the front at either side; the front stays open (what is worn under it shows). Nothing painted on
 * the body.
 */
function flagCape(pattern) {
  return {
    kind: 'cloth',
    cov: () => ({}),
    replacePieces: true,
    pieces({ parts, add, paint, off }) {
      const tb = parts.torso.box, j = parts.torso.parent, t = 0.012, o = off + 0.01, wide = 0.05;
      const th = parts['thigh.L'].box, thighH = th.max.y - th.min.y;
      add(j, 'wear-torso-cape', B(tb.min.x - wide, tb.min.y - thighH * 0.75, tb.max.z + o, tb.max.x + wide, tb.max.y + o, tb.max.z + o + t), paint('cape'));
      add(j, 'wear-torso-drape', B(tb.min.x - wide, tb.max.y + o - 0.002, (tb.min.z + tb.max.z) / 2 - 0.03, tb.max.x + wide, tb.max.y + o + t, tb.max.z + o + t), paint('drape'));
      for (const s2 of [-1, 1]) {
        const x0 = s2 < 0 ? tb.min.x - wide : tb.max.x - 0.07, x1 = s2 < 0 ? tb.min.x + 0.07 : tb.max.x + wide;
        add(j, `wear-torso-end${s2}`, B(x0, tb.max.y - 0.3, tb.min.z - o - t, x1, tb.max.y + o + t, tb.min.z - o), paint('end'));
        add(j, `wear-torso-endside${s2}`, B(s2 < 0 ? tb.min.x - wide : tb.max.x + wide - t, tb.max.y - 0.3, tb.min.z - o - t, s2 < 0 ? tb.min.x - wide + t : tb.max.x + wide, tb.max.y + o + t, (tb.min.z + tb.max.z) / 2), paint('end'));
      }
    },
    paintPiece(a) {
      const { ctx, x, y, w, h, side, key, base } = a;
      // The flag's face out: the back of the cape, the ends in front; elsewhere its plain cloth.
      if ((key === 'cape' && side === 'back') || (key === 'end' && side === 'front')) flagFace(ctx, x, y, w, h, pattern, base);
      else if (pattern === 'us') fill(ctx, x, y, w, h, 0xb22234);
    },
  };
}

export const MADE = {
  // "A short-sleeved cotton shirt." Crew neck with a ribbed collar, hemmed short sleeves.
  tshirt: {
    paint(a) {
      const { ctx, side, part, base } = a;
      if (part === 'torso' && (side === 'front' || side === 'back') && a.a === 0) {
        fill(ctx, a.x + a.w * 0.34, a.y, a.w * 0.32, 2, shade(base, 0.82));
        if (side === 'front') fill(ctx, a.x + a.w * 0.36, a.y + 2, a.w * 0.28, 1, shade(base, 0.7));
      }
      if (part.startsWith('upper_arm') && side4(side)) fill(ctx, a.x, a.y + a.h - 2, a.w, 2, shade(base, 0.85));
    },
  },
  // "A long-sleeved cotton shirt." Buttoned down the front, cuffs, a collar round the neck.
  longshirt: {
    paint(a) {
      const { ctx, side, part, base } = a;
      if (part === 'torso' && side === 'front') {
        vline(ctx, a.x + a.w * 0.5, a.y, a.h, shade(base, 0.72));
        for (let k = 0.08; k < 0.9; k += 0.16) { const y = row(a, k); if (y !== null) fill(ctx, a.x + a.w * 0.5 + 1, y, 2, 2, 0xe8e4dc); }
      }
      if (part.startsWith('forearm') && side4(side) && a.b >= 1) fill(ctx, a.x, a.y + a.h - 3, a.w, 3, shade(base, 0.82));
    },
    pieces({ H, parts, add, paint }) {
      // The collar: a band standing round the base of the neck.
      const n = parts.neck.box, t = 0.012;
      add(parts.neck.parent, 'wear-neck-collar', B(n.min.x - t, n.min.y - 0.005, n.min.z - t, n.max.x + t, n.min.y + 0.035, n.max.z + t), paint('collar'));
      void H;
    },
    paintPiece(a) { if (a.key === 'collar' && a.side === 'front') fill(a.ctx, a.x + a.w * 0.45, a.y, a.w * 0.1, a.h, shade(a.base, 0.6)); },
  },
  // "A pair of jeans with two deep pockets." Waistband with a button, belt loops, front and back
  // pockets, orange stitching down the outside seams.
  jeans: {
    kind: 'denim',
    cov: (c) => ({ ...c, torso: { front: [[0.88, 1]], back: [[0.88, 1]], left: [[0.88, 1]], right: [[0.88, 1]], bottom: [[0, 1]] } }),
    paint(a) {
      const { ctx, side, part, base } = a;
      const stitch = 0xc8883a;
      if (part === 'torso' && side4(side)) {
        fill(ctx, a.x, a.y, a.w, 2, shade(base, 0.8));
        for (const k of [0.12, 0.38, 0.62, 0.88]) fill(ctx, a.x + a.w * k, a.y, 2, a.h, shade(base, 0.78));
        if (side === 'front') fill(ctx, a.x + a.w * 0.48, a.y + 1, 3, 3, 0xc0a060);
      }
      if (part.startsWith('thigh') && side === 'front' && a.a === 0) {
        // A front pocket's curved opening, toward the outside of the leg.
        const out = part.endsWith('.L') ? 1 : -1, x0 = out > 0 ? a.x + a.w * 0.55 : a.x + a.w * 0.1;
        for (let i = 0; i < 6; i++) fill(ctx, x0 + (out > 0 ? i * a.w * 0.06 : a.w * 0.3 - i * a.w * 0.06), a.y + i * 2, 2, 1, stitch);
      }
      if (part.startsWith('thigh') && side === 'back' && a.a === 0) {
        const y = a.y + Math.round(a.fh * 0.06);
        fill(ctx, a.x + a.w * 0.2, y, a.w * 0.6, Math.round(a.fh * 0.22), shade(base, 0.92));
        fill(ctx, a.x + a.w * 0.2, y, a.w * 0.6, 1, stitch);
      }
      if ((part.startsWith('thigh') || part.startsWith('shin')) && (side === 'left' || side === 'right')) vline(ctx, a.x + a.w * 0.5, a.y, a.h, stitch);
      if (part.startsWith('shin') && side4(side) && a.b >= 0.85) fill(ctx, a.x, a.y + a.h - 2, a.w, 2, shade(base, 0.8));
    },
  },
  // "Socks.  Put 'em on your feet." White, up over the ankle, a ribbed top.
  socks: {
    kind: 'knit',
    paint(a) { if (a.part.startsWith('shin') && side4(a.side)) fill(a.ctx, a.x, a.y, a.w, 2, shade(a.base, 0.85)); },
  },
  // "Guaranteed to make you run faster and jump higher!" A white rubber sole, a light canvas
  // upper (cotton and rubber) laced over the instep.
  sneakers: {
    paintPiece(a) {
      const { ctx, x, y, w, h, side, key } = a;
      if (!key.startsWith('foot')) return;
      if (side === 'bottom') { fill(ctx, x, y, w, h, 0xe8e6e0); return; }
      if (side4(side)) { fill(ctx, x, y + h * 0.7, w, h * 0.3, 0xeeece6); fill(ctx, x, y + h * 0.7, w, 1, 0xb0aea8); }
      if (side === 'top') for (let k = 0.2; k < 0.7; k += 0.12) fill(ctx, x + w * 0.3, y + h * k, w * 0.4, 1, 0xf0f0f0);
      if (side === 'front') fill(ctx, x, y + h * 0.55, w, h * 0.15, 0xd8d6d0);
    },
  },
  // "Men's boxer shorts." Loose, down to mid-thigh, an elastic waistband.
  boxer_shorts: {
    cov: (c) => ({ ...c, torso: { front: [[0.9, 1]], back: [[0.9, 1]], left: [[0.9, 1]], right: [[0.9, 1]], bottom: [[0, 1]] } }),
    paint(a) { if (a.part === 'torso' && side4(a.side)) fill(a.ctx, a.x, a.y, a.w, 2, 0xe8e6e0); },
  },
  // "A simple bra." Cups over the chest on a band round the ribs, two straps over the shoulders.
  bra: {
    cov: () => ({ torso: { front: [[0, 0.36]], back: [[0, 0.3]], left: [[0.18, 0.3]], right: [[0.18, 0.3]], top: [[0, 1]] } }),
    paint(a) {
      const { ctx, side, base } = a;
      if (side === 'top') { ctx.clearRect(a.x, a.y, a.w, a.h); fill(ctx, a.x + a.w * 0.18, a.y, a.w * 0.1, a.h, base); fill(ctx, a.x + a.w * 0.72, a.y, a.w * 0.1, a.h, base); return; }
      if (side !== 'front' && side !== 'back') return;
      // Clear above the band but for the straps (and, in front, the cups).
      const band = a.fy + Math.round((side === 'front' ? 0.16 : 0.18) * a.fh);
      ctx.clearRect(a.x, a.y, a.w, band - a.y);
      fill(ctx, a.x + a.w * 0.18, a.y, a.w * 0.1, band - a.y, base);
      fill(ctx, a.x + a.w * 0.72, a.y, a.w * 0.1, band - a.y, base);
      if (side === 'front') { for (const k of [0.16, 0.52]) fill(ctx, a.x + a.w * k, a.y + (band - a.y) * 0.45, a.w * 0.32, band - a.y, base); fill(ctx, a.x, a.y + a.h - 2, a.w, 2, shade(base, 0.8)); }
    },
  },
  // "Underwear designed to be worn by women." Low on the hips.
  panties: {
    cov: (c) => ({ ...c, 'thigh.L': { front: [[0, 0.12]], back: [[0, 0.16]], left: [[0, 0.08]], right: [[0, 0.08]], top: [[0, 1]] }, 'thigh.R': { front: [[0, 0.12]], back: [[0, 0.16]], left: [[0, 0.08]], right: [[0, 0.08]], top: [[0, 1]] }, torso: { front: [[0.92, 1]], back: [[0.9, 1]], left: [[0.94, 1]], right: [[0.94, 1]], bottom: [[0, 1]] } }),
  },
  // "A sweatshirt with a hood and a "kangaroo pocket" in the front for storage." Drawstrings, the
  // hood down behind the neck.
  hoodie: {
    paint(a) {
      const { ctx, side, part, base } = a;
      if (part === 'torso' && side === 'front') {
        const y = row(a, 0.58); if (y !== null) { fill(ctx, a.x + a.w * 0.22, y, a.w * 0.56, Math.round(a.fh * 0.24), shade(base, 0.9)); fill(ctx, a.x + a.w * 0.22, y, a.w * 0.56, 1, shade(base, 0.7)); }
        if (a.a === 0) { vline(ctx, a.x + a.w * 0.42, a.y, a.fh * 0.2, 0xdddddd); vline(ctx, a.x + a.w * 0.58, a.y, a.fh * 0.2, 0xdddddd); }
      }
      if (part.startsWith('forearm') && side4(side) && a.b >= 1) fill(ctx, a.x, a.y + a.h - 3, a.w, 3, shade(base, 0.82));
    },
    pieces({ parts, add, paint, off }) {
      const n = parts.neck.box, tb = parts.torso.box;
      // The hood, down: a soft roll round the back and sides of the neck, on the shoulders.
      add(parts.torso.parent, 'wear-torso-hood', B(n.min.x - 0.05, tb.max.y + off - 0.01, n.min.z + 0.01, n.max.x + 0.05, tb.max.y + off + 0.07, tb.max.z + off + 0.03), paint('hood'));
      add(parts.torso.parent, 'wear-torso-hoodback', B(-0.13, tb.max.y - 0.16, tb.max.z + off, 0.13, tb.max.y + off + 0.02, tb.max.z + off + 0.035), paint('hood'));
    },
    paintPiece(a) { if (a.key === 'hood' && a.side === 'top') fill(a.ctx, a.x + a.w * 0.2, a.y + a.h * 0.25, a.w * 0.6, a.h * 0.5, shade(a.base, 0.6)); },
  },
  // "A button-down shirt with long sleeves and a pocket on the front.  Looks professional!"
  // The long-sleeved shirt's buttons, cuffs and collar, and a pocket on the left breast.
  dress_shirt: {
    paint(a) {
      MADE.longshirt.paint(a);
      const { ctx, side, part, base } = a;
      if (part === 'torso' && side === 'front') {
        const y = row(a, 0.2); if (y !== null) { fill(ctx, a.x + a.w * 0.62, y, a.w * 0.18, Math.round(a.fh * 0.14), shade(base, 0.95)); fill(ctx, a.x + a.w * 0.62, y, a.w * 0.18, 1, shade(base, 0.78)); }
      }
    },
    pieces: (args) => MADE.longshirt.pieces(args),
    paintPiece: (a) => MADE.longshirt.paintPiece(a),
  },
  // "A professional-looking wool blazer." Worn open at the top: lapels folded back in a V over the
  // shirt and tie, two buttons below, flap pockets at the hips, a welt pocket on the breast; it
  // hangs a little below the waist. (The texture layer leaves the torso's front to what is under.)
  blazer: {
    kind: 'cloth',
    cov: (c) => { const { front, ...torso } = c.torso ?? {}; void front; return { ...c, torso }; },
    replacePieces: true,
    pieces({ g, parts, shell, add, paint, off }) {
      for (const [part, sides] of Object.entries(g.cov)) if (part !== 'torso') for (const [a, b] of sides.front ?? []) shell(part, a, b, off, `${part}-${a}`);
      const tb = parts.torso.box, j = parts.torso.parent, H = tb.max.y - tb.min.y;
      const xl = tb.min.x - off, xr = tb.max.x + off, zf = tb.min.z - off, zb = tb.max.z + off, d = 0.014;
      const top = tb.max.y + off, hem = tb.min.y - 0.05, v1 = tb.max.y - H * 0.22, v2 = tb.max.y - H * 0.45;
      // The front: lapels either side of the V (wide, then narrower), closed below the V.
      for (const [y0, y1, gap, key] of [[v1, top, 0.085, 'lapel'], [v2, v1, 0.04, 'lapel2']]) {
        add(j, `wear-torso-${key}L`, B(xl, y0, zf, -gap, y1, zf + d), paint(`${key}L`));
        add(j, `wear-torso-${key}R`, B(gap, y0, zf, xr, y1, zf + d), paint(`${key}R`));
      }
      add(j, 'wear-torso-front', B(xl, hem, zf, xr, v2, zf + d), paint('front'));
      add(j, 'wear-torso-back', B(xl, hem, tb.max.z, xr, top, zb), paint('back'));
      for (const s of [-1, 1]) add(j, `wear-torso-side${s}`, B(s < 0 ? xl : tb.max.x, hem, zf + d, s < 0 ? tb.min.x : xr, top, tb.max.z), paint('side'));
      // Over the shoulders, open round the neck in front.
      for (const s of [-1, 1]) add(j, `wear-torso-shoulder${s}`, B(s < 0 ? xl : 0.085, tb.max.y, zf, s < 0 ? -0.085 : xr, top, tb.max.z), paint('shoulder'));
      add(j, 'wear-torso-yoke', B(-0.085, tb.max.y, (tb.min.z + tb.max.z) / 2, 0.085, top, tb.max.z), paint('shoulder'));
    },
    paintPiece(a) {
      const { ctx, x, y, w, h, side, key, base } = a;
      if (side !== 'front') return;
      const fold = shade(base, 0.8), edge = shade(base, 0.62);
      if (key.startsWith('lapel')) {
        // The lapel folded back along the inner edge, its edge line; a welt pocket on the left breast.
        const inner = key.endsWith('L') ? x + w : x, lw = Math.round(w * (key.startsWith('lapel2') ? 0.22 : 0.3));
        fill(ctx, key.endsWith('L') ? inner - lw : inner, y, lw, h, fold);
        fill(ctx, key.endsWith('L') ? inner - lw : inner + lw - 1, y, 1, h, edge);
        if (key === 'lapel2R') fill(ctx, x + w * 0.3, y + h * 0.3, w * 0.4, 1, edge);
      }
      if (key === 'front') {
        // Where the fronts meet, two buttons, flap pockets.
        fill(ctx, x + w * 0.5, y, 1, h * 0.75, edge);
        for (const k of [0.12, 0.42]) fill(ctx, x + w * 0.5 - 2, y + h * k, 3, 3, shade(base, 0.45));
        for (const k of [0.08, 0.64]) { fill(ctx, x + w * k, y + h * 0.5, w * 0.28, Math.max(2, h * 0.08), fold); fill(ctx, x + w * k, y + h * 0.5, w * 0.28, 1, edge); }
      }
    },
  },
  // "A bright, cheaply made FEMA-issue windbreaker jacket with a hood.  One size, fits none.  Helps
  // keep you unfrozen & visible for rescuers." Thin nylon zipped up the front, a stand collar, the
  // hood rolled up behind the neck, elastic cuffs and hem, reflective bands round chest and arms.
  jacket_evac: {
    kind: 'synthetic',
    pieces({ parts, add, paint, off }) {
      const n = parts.neck.box, tb = parts.torso.box, o = off + 0.006;
      add(parts.neck.parent, 'wear-neck-collar', B(n.min.x - o, n.min.y - 0.01, n.min.z - o, n.max.x + o, n.min.y + 0.05, n.max.z + o), paint('collar'));
      add(parts.torso.parent, 'wear-torso-hood', B(-0.13, tb.max.y + off - 0.01, n.max.z, 0.13, tb.max.y + off + 0.08, tb.max.z + off + 0.04), paint('hood'));
      add(parts.torso.parent, 'wear-torso-hoodback', B(-0.12, tb.max.y - 0.14, tb.max.z + off, 0.12, tb.max.y + off, tb.max.z + off + 0.03), paint('hood'));
    },
    paintPiece(a) {
      const { ctx, x, y, w, h, side, key, base } = a;
      const reflect = 0xd4d8d6, cuff = shade(base, 0.7);
      if (key.startsWith('torso') && side4(side)) {
        fill(ctx, x, y + h * 0.5, w, Math.max(3, h * 0.06), reflect);
        fill(ctx, x, y + h * 0.5, w, 1, 0xf4f6f4);
        fill(ctx, x, y + h - 3, w, 3, cuff);
        if (side === 'front') { fill(ctx, x + w * 0.5 - 1, y, 2, h, 0x9aa0a0); fill(ctx, x + w * 0.5 - 2, y + 1, 4, 4, 0xb8bcbc); }
      }
      if (key.startsWith('upper_arm') && side4(side)) fill(ctx, x, y + h * 0.55, w, Math.max(3, h * 0.12), reflect);
      if (key.startsWith('forearm') && side4(side)) fill(ctx, x, y + h - 4, w, 4, cuff);
      if (key === 'collar' && side === 'front') fill(ctx, x + w * 0.5 - 1, y, 2, h, 0x9aa0a0);
      if (key === 'hood' && side === 'top') fill(ctx, x + w * 0.2, y + h * 0.25, w * 0.6, h * 0.5, shade(base, 0.6));
    },
  },
  // Neckties (CDDA gives them no coverage: they are drawn down the shirt front, a knot at the
  // collar). "A skinny black and white checkered necktie."
  tie_skinny: tie({ base: 0x2a2a2c, width: 0.07, check: 0xe8e8e4 }),
  // "An ordinary green necktie."
  tie_necktie: tie({ base: 0x3f6034, width: 0.11 }),
  // "A clip-on necktie with blue and silver stripes."
  tie_clipon: tie({ base: 0x34507e, width: 0.1, stripe: 0xb4b8bc }),
  // "A simple black bow tie.  Best worn with a suit."
  tie_bow: {
    base: 0x1e1e20,
    cov: () => ({}),
    replacePieces: true,
    pieces({ parts, add, paint }) {
      const tb = parts.torso.box, j = parts.torso.parent, y = tb.max.y - 0.012, z = tb.min.z;
      add(j, 'wear-torso-bow', B(-0.05, y - 0.018, z - 0.014, 0.05, y + 0.018, z), paint('bow'));
      add(j, 'wear-torso-bowknot', B(-0.011, y - 0.012, z - 0.02, 0.011, y + 0.012, z - 0.014), paint('knot'));
    },
    paintPiece(a) { if (a.key === 'bow' && a.side === 'front') fill(a.ctx, a.x + a.w * 0.3, a.y, a.w * 0.4, a.h, shade(a.base, 0.7)); },
  },
  // "A fancy silver tie clip, a great match for a necktie." A bar across the tie, a third of the way down.
  tieclip: {
    base: 0xc4c8cc,
    cov: () => ({ torso: { front: [[0.26, 0.3]] } }),
    replacePieces: true,
    pieces() {},
    paint(a) {
      if (a.part !== 'torso' || a.side !== 'front') return;
      a.ctx.clearRect(a.x, a.y, a.w, a.h);
      fill(a.ctx, a.x + a.w * 0.42, a.y, a.w * 0.16, Math.max(2, a.h), 0xc4c8cc);
      fill(a.ctx, a.x + a.w * 0.42, a.y, a.w * 0.16, 1, 0xeef0f2);
    },
  },
  // "A large American flag, made to fly in even the worst conditions." Worn as a cape.
  american_flag: flagCape('us'),
  // "A large flag" (one variant per country; the engine's colour recolours it).
  national_flag: flagCape('plain'),
  // "A large white flag with a shield featuring an American Native and a star …" (Massachusetts).
  state_flag: flagCape('state'),
  // "A large rainbow flag …"
  pride_flag: flagCape('pride'),
  // "A jumpsuit embroidered with a pattern of the American flag." Stars and stripes all over, the
  // blue field of stars on the left of the chest; the jumpsuit's zip down the front.
  flag_jumpsuit: {
    paint(a) {
      const { ctx, side, part } = a;
      if (side === 'top' || side === 'bottom') { fill(ctx, a.x, a.y, a.w, a.h, 0xb22234); return; }
      starsAndStripes(ctx, a.fx, a.fy, a.fw, a.fh, part === 'torso' && side === 'front');
      if (part === 'torso' && side === 'front') vline(ctx, a.x + a.w * 0.5, a.y, a.h, 0x8a8e94);
    },
  },
  // "A fancy leather purse from a well-known designer." Slung at the hip (worn.js slungBag): a
  // flap over the front with a gold clasp, stitched edges; a thin leather strap.
  purse: {
    kind: 'leather',
    paintPiece(a) {
      const { ctx, x, y, w, h, side, key, base } = a;
      if (key !== 'bag') return;
      if (side === 'front') {
        fill(ctx, x, y, w, Math.round(h * 0.55), shade(base, 1.15));
        fill(ctx, x, y + Math.round(h * 0.55), w, 1, shade(base, 0.6));
        fill(ctx, x + w * 0.46, y + h * 0.45, Math.max(2, w * 0.08), Math.max(2, h * 0.16), 0xd8b84a);
      }
      if (side4(side)) { fill(ctx, x, y, w, 1, shade(base, 0.7)); fill(ctx, x, y + h - 1, w, 1, shade(base, 0.7)); }
    },
  },
  // "A small backpack." Nylon, worn on the back: a zipped front pocket, straps over the shoulders.
  backpack: {
    paintPiece(a) {
      const { ctx, x, y, w, h, side, key, base } = a;
      if (key !== 'pack') return;
      if (side === 'back') {
        fill(ctx, x + w * 0.15, y + h * 0.45, w * 0.7, h * 0.45, shade(base, 0.88));
        fill(ctx, x + w * 0.15, y + h * 0.45, w * 0.7, 1, 0x2a2a2a);
        fill(ctx, x + w * 0.1, y + h * 0.12, w * 0.8, 1, 0x2a2a2a);
        fill(ctx, x + w * 0.46, y + h * 0.1, w * 0.08, 3, 0x9a9a9a);
      }
      if (side === 'top') fill(ctx, x + w * 0.3, y + h * 0.3, w * 0.4, h * 0.2, shade(base, 0.6));
    },
  },
  // "A cotton cap with a rounded crown, an adjustable strap, and a long visor." A button on top.
  hat_ball: {
    hidesHair: true,
    replacePieces: true,
    pieces({ parts, add, paint }) {
      const hb = parts.head.box, hs = hb.max.y - hb.min.y, o = 0.016;
      add(parts.head.parent, 'wear-head-cap', B(hb.min.x - o, hb.max.y - hs * 0.3, hb.min.z - o, hb.max.x + o, hb.max.y + o + 0.02, hb.max.z + o), paint('cap'));
      add(parts.head.parent, 'wear-head-peak', B(hb.min.x + 0.02, hb.max.y - hs * 0.3, hb.min.z - o - 0.09, hb.max.x - 0.02, hb.max.y - hs * 0.3 + 0.014, hb.min.z - o + 0.001), paint('peak'));
    },
    paintPiece(a) {
      const { ctx, x, y, w, h, side, key, base } = a;
      if (key === 'cap' && side === 'top') fill(ctx, x + w * 0.45, y + h * 0.45, w * 0.1, h * 0.1, shade(base, 0.7));
      if (key === 'cap' && side === 'front') fill(ctx, x + w * 0.35, y + h * 0.25, w * 0.3, h * 0.35, shade(base, 1.35));
      if (key === 'peak' && side === 'bottom') fill(ctx, x, y, w, h, shade(base, 0.7));
    },
  },
  // "A pair of glasses for the near-sighted." and their kin.
  glasses_eye: glassesOn(),
  glasses_reading: glassesOn({ frame: 0x6a4a2a }),
  glasses_bifocal: glassesOn({ bifocal: true }),
  sunglasses: glassesOn({ frame: 0x2a2622, dark: true }),
  sunglasses_eye: glassesOn({ frame: 0x2a2622, dark: true }),
  sunglasses_reading: glassesOn({ frame: 0x2a2622, dark: true }),
  fitover_sunglasses: glassesOn({ frame: 0x3a3a3a, dark: true, big: true }),
  sunglasses_bifocal: glassesOn({ frame: 0x2a2622, dark: true, bifocal: true }),
  // "A pair of thin, round sunglasses. The tinted glass seems to reflect the same shade of baleful orange light"
  altered_sunglasses: glassesOn({ frame: 0xb8b8b4, lens: 0xc8743e, round: true }),
  // "Modern tactical eyewear" / "A pair of plastic glasses, used in workshops": one wraparound shield.
  glasses_bal: glassesOn({ frame: 0x2e3236, lens: 0x5a6a70, wrap: true }),
  glasses_safety: glassesOn({ frame: 0x8fadb0, lens: 0xc8dcdc, wrap: true }),
  // "A pair of cardboard-framed glasses with UV and IR-filtered lenses topped with a layer of aluminum coating."
  eclipse_glasses: glassesOn({ frame: 0xe8dcc0, lens: 0x1c1e22, thick: true }),
  // AR glasses: "There is a camera on the rim".
  ar_glasses_basic: glassesOn({ frame: 0x30363c, lens: 0x9abcc4, ar: true }),
  ar_glasses_advanced: glassesOn({ frame: 0x30363c, lens: 0x8ab4bc, ar: true }),
  ar_glasses_advanced_pat: glassesOn({ frame: 0x3a4448, lens: 0x6a9a9a, round: true, ar: true }),
  ar_glasses_advanced_pat_on: glassesOn({ frame: 0x3a4448, lens: 0x7ad0c8, round: true, ar: true }),
  // Goggles.
  goggles_chem: gogglesOn({ frame: 0xd0d0cc, lens: 0x9ac0d8 }),
  glass_goggles: gogglesOn({ frame: 0x6a5a48, lens: 0xa8d8d0, strapHex: 0x5a4a38 }),
  goggles_welding: gogglesOn({ frame: 0x3a3c40, lens: 0x2a4030 }),
  survivor_goggles: gogglesOn({ frame: 0x4a4e52, lens: 0x6a5a30 }),
  goggles_ski: gogglesOn({ frame: 0x3a3e44, lens: 0x5a8ab8, kind: 'ski' }),
  goggles_swim: gogglesOn({ frame: 0x47798b, lens: 0x8ac0d0, kind: 'swim', strapHex: 0x47798b }),
  // Night vision and infrared: tubes forward; switched on, the lenses glow.
  goggles_ir: gogglesOn({ frame: 0x2e3a30, lens: 0x6a8a5a, tubes: true }),
  goggles_ir_on: gogglesOn({ frame: 0x2e3a30, lens: 0x9aff7a, tubes: true, glow: true }),
  goggles_nv: gogglesOn({ frame: 0x2e3a30, lens: 0x6a8a5a, tubes: true }),
  goggles_nv_on: gogglesOn({ frame: 0x2e3a30, lens: 0x9aff7a, tubes: true, glow: true }),
  // "Currently raised up and out of the way."
  military_nvg: gogglesOn({ frame: 0x2a302c, lens: 0x6a8a5a, tubes: true, raised: true }),
  military_nvg_on: gogglesOn({ frame: 0x2a302c, lens: 0x9aff7a, tubes: true, glow: true }),
  // "An essential article of the gentleman's apparel." One lens over the right eye, a chain.
  glasses_monocle: {
    base: 0xc0c0b8,
    cov: () => ({}),
    replacePieces: true,
    pieces({ parts, add }) {
      const H = headOf(parts), { j, hs, front } = H, x = hs * EYE_X, yc = H.yAt(EYE_Y), r = hs * 0.1, t = 0.006;
      const rim = solidPaint(0xc0c0b8, 1.25), z0 = front - 0.006, z1 = front - 0.001;
      add(j, 'wear-head-lens', B(x - r, yc - r, z0 + 0.002, x + r, yc + r, z1), glassPaint(0xd0e4ec), { glass: true });
      add(j, 'wear-head-rimtop', B(x - r * 0.6, yc + r - t, z0, x + r * 0.6, yc + r, z1), rim);
      add(j, 'wear-head-rimbottom', B(x - r * 0.6, yc - r, z0, x + r * 0.6, yc - r + t, z1), rim);
      for (const s of [-1, 1]) {
        add(j, `wear-head-rimside${s}`, B(Math.min(x + s * r, x + s * (r - t)), yc - r * 0.6, z0, Math.max(x + s * r, x + s * (r - t)), yc + r * 0.6, z1), rim);
        for (const v of [-1, 1]) add(j, `wear-head-rimcorner${s}${v}`, B(Math.min(x + s * r * 0.6, x + s * (r - t)), Math.min(yc + v * r * 0.6, yc + v * (r - t)), z0, Math.max(x + s * r * 0.6, x + s * (r - t)), Math.max(yc + v * r * 0.6, yc + v * (r - t)), z1), rim);
      }
      // The chain, down the cheek from the rim's outer side.
      add(j, 'wear-head-chain', B(x + r - 0.003, yc - hs * 0.5, front - 0.004, x + r, yc - r * 0.5, front - 0.001), rim);
    },
  },
  // "A patch of black leather to cover an eye, with a string to keep it from falling off." The left eye.
  eyepatch_leather: {
    base: 0x1c1a18,
    cov: () => ({}),
    replacePieces: true,
    pieces({ parts, add }) {
      const H = headOf(parts), { j, hs, front, hb } = H, x = -hs * EYE_X, yc = H.yAt(EYE_Y), r = hs * 0.11;
      const leather = solidPaint(0x1c1a18, 1.6), string = solidPaint(0x2a2622, 1.2);
      add(j, 'wear-head-patch', B(x - r, yc - r * 0.9, front - 0.006, x + r, yc + r * 0.9, front - 0.001), leather);
      // The string: across the face from the patch up over the brow on one side, round the head.
      add(j, 'wear-head-stringfront', B(hb.min.x - 0.004, yc + r * 0.6, front - 0.004, x - r, yc + r * 0.6 + 0.004, front - 0.001), string);
      add(j, 'wear-head-stringfront2', B(x + r, yc + r * 1.4, front - 0.004, hb.max.x + 0.004, yc + r * 1.4 + 0.004, front - 0.001), string);
      strap(add, H, yc + r, yc + r + 0.004, string, 'string');
    },
  },
  // Blindfolds: "A simple fabric covering tied over the eyes", of duct tape, of woven grass.
  blindfold: blindfoldOn(0xa8783a),
  blindfold_duct: blindfoldOn(0x9a9c9e),
  makeshift_blindfold: blindfoldOn(0xb8a456),
  // "A common shield visor intended to be attached on a hard hat or helmet." A clear face shield
  // from the brow to below the chin, on a headband.
  shield_visor: {
    base: 0x4a5258,
    cov: () => ({}),
    replacePieces: true,
    pieces({ parts, add }) {
      const H = headOf(parts), { j, hs, front, hb } = H, frame = solidPaint(0x4a5258);
      add(j, 'wear-head-visor', B(hb.min.x - 0.02, hb.min.y - 0.03, front - 0.045, hb.max.x + 0.02, H.yAt(0.16), front - 0.04), glassPaint(0xb4ccd0), { glass: true });
      add(j, 'wear-head-visorbrow', B(hb.min.x - 0.022, H.yAt(0.2), front - 0.048, hb.max.x + 0.022, H.yAt(0.12), front - 0.002), frame);
      strap(add, H, H.yAt(0.2), H.yAt(0.12), frame, 'band');
      void hs;
    },
  },
};
