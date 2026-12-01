// Worn layers (docs/standard.zh.md 2.2): what a garment looks like on the body, one model per CDDA
// wearable id, separate from the item's model lying on the ground. An engine dresses the bare
// base (humans.js human_*_nude) with them, inner layer first:
//
//  - the texture layer: the standard body's blocks (torso, neck, head, upper_arm.L … foot.R),
//    painted where the garment covers and transparent elsewhere. Never drawn; an engine copies
//    each face onto the same face of the character's own block (any body type: face to face);
//  - 3D pieces: blocks named `wear-<part>-…` on the rig's joints, built round the standard
//    body's part `<part>`; an engine fits each to its character by mapping that part's box onto
//    its own (so a coat follows a broad or a narrow torso).
//
// Coverage, layers and materials come from the engine itself (worn-data.json, written by
// Cataclysm-Vox tools/census/armor.test.ts). Every wearable gets an automatic layer from them;
// worn-made.js gives the common ones a hand-made look on top of the same machinery.
import * as THREE from 'three';

import { BODIES, buildHumanoid } from './humanoid.js';
import { PPM, block } from './atlas.js';
import { css, fill, mix, rng, shade } from './paint.js';
import { MADE } from './worn-made.js';

const DATA = await (await fetch(new URL('./worn-data.json', import.meta.url))).json();

const source = 'tools/cubeclysm/page/worn.js';

/** Body blocks a layer can paint (the base's block names), in joint order. */
export const PARTS = ['torso', 'neck', 'head', 'upper_arm.L', 'upper_arm.R', 'forearm.L', 'forearm.R', 'hand.L', 'hand.R', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R', 'foot.L', 'foot.R'];
const SIDES4 = ['front', 'back', 'left', 'right'];
/** CDDA layer order, inner → outer. */
export const LAYERS = ['PERSONAL', 'SKINTIGHT', 'NORMAL', 'WAIST', 'OUTER', 'BELTED', 'AURA'];

/** CDDA colour names → cloth colours (muted, so a crowd does not look like a box of crayons). */
export const COLORS = {
  white: 0xe6e2d8, light_gray: 0xb4b2ac, dark_gray: 0x56585c, black: 0x2a2a2c, red: 0x8e2a24, light_red: 0xc8605a,
  green: 0x3f6034, light_green: 0x7a9e58, blue: 0x34507e, light_blue: 0x6a8cb8, cyan: 0x357e8a, light_cyan: 0x86bcc4,
  magenta: 0x7a3670, pink: 0xd08aa8, yellow: 0xd0b440, brown: 0x6a4a2c,
};
/** A CDDA colour name (c_light_blue, or with a background: c_white_red) → cloth colour. */
export function colorOf(name) {
  const n = String(name ?? '').replace(/^[a-z]_/, '');
  return COLORS[n] ?? COLORS[n.replace(/_(black|white|red|green|yellow|blue|magenta|cyan)$/, '')] ?? COLORS.light_gray;
}

const METALS = /steel|iron|alumin|titanium|copper|brass|bronze|lead|silver|gold|platinum|superalloy|chitin_armor|tin/;
/** How a material's surface is painted. */
function texture(materials) {
  const m = materials.join(' ');
  if (METALS.test(m)) return 'metal';
  if (/denim/.test(m)) return 'denim';
  if (/leather|fur|hide|chitin|bone/.test(m)) return 'leather';
  if (/wool|felt/.test(m)) return 'knit';
  if (/kevlar|nomex|nylon|neoprene|plastic|rubber|vinyl|lycra/.test(m)) return 'synthetic';
  return 'cloth';
}

/**
 * Where each sub-body-part sits on the blocks: [part, sides, v0, v1], v measured down from the
 * top of a side face (0 = top). `sides` 'all' = the four sides; the top / bottom faces follow
 * from v0 = 0 / v1 = 1 (except on the head, where only the crown takes the top).
 */
function regionsOf(sub) {
  const m = /^(.*)_([lr])$/.exec(sub);
  const L = m ? (m[2] === 'l' ? 'L' : 'R') : null;
  const s = m ? m[1] : sub;
  switch (s) {
    case 'torso_upper': return [['torso', 'all', 0, 0.55]];
    case 'torso_lower': return [['torso', 'all', 0.5, 0.9]];
    case 'torso_waist': return [['torso', 'all', 0.85, 1]];
    case 'torso_neck': return [['neck', 'all', 0, 1]];
    case 'arm_shoulder': return [[`upper_arm.${L}`, 'all', 0, 0.4]];
    case 'arm_upper': return [[`upper_arm.${L}`, 'all', 0.3, 1]];
    case 'arm_elbow': return [[`forearm.${L}`, 'all', 0, 0.2]];
    case 'arm_lower': return [[`forearm.${L}`, 'all', 0.15, 1]];
    case 'hand_wrist': return [[`hand.${L}`, 'all', 0, 0.3]];
    case 'hand_back': case 'hand_palm': case 'hand_fingers': return [[`hand.${L}`, 'all', 0.25, 1]];
    // Hips: the top of the thigh and the bottom of the torso (the pelvis is part of the torso block).
    case 'leg_hip': return [[`thigh.${L}`, 'all', 0, 0.3], ['torso', 'all', 0.9, 1]];
    case 'leg_upper': return [[`thigh.${L}`, 'all', 0.25, 1]];
    case 'leg_knee': return [[`shin.${L}`, 'all', 0, 0.2]];
    case 'leg_lower': return [[`shin.${L}`, 'all', 0.15, 0.88]];
    case 'foot_ankle': return [[`shin.${L}`, 'all', 0.85, 1], [`foot.${L}`, 'all', 0, 0.5]];
    case 'foot_arch': case 'foot_heel': case 'foot_toes': case 'foot_sole': return [[`foot.${L}`, 'all', 0, 1]];
    case 'head_crown': return [['head', 'crown', 0, 0.22]];
    case 'head_forehead': return [['head', ['front'], 0, 0.3]];
    case 'head_nape': return [['head', ['back'], 0.3, 1]];
    case 'head_ear': return [['head', [L === 'L' ? 'left' : 'right'], 0.3, 0.75]];
    case 'head_throat': return [['neck', 'all', 0, 1]];
    case 'eyes': return [['head', ['front'], 0.33, 0.52]];
    case 'mouth_nose': return [['head', ['front'], 0.45, 0.68]];
    case 'mouth_lips': return [['head', ['front'], 0.64, 0.84]];
    case 'mouth_chin': return [['head', ['front'], 0.8, 1]];
    case 'mouth_cheeks': return [['head', ['left', 'right'], 0.45, 1], ['head', ['front'], 0.5, 0.95]];
    default: return [];
  }
}

/** A body part with no sub-part data: all of it. */
function wholeRegions(bp) {
  const m = /^(.*)_([lr])$/.exec(bp);
  const L = m ? (m[2] === 'l' ? 'L' : 'R') : null;
  switch (m ? m[1] : bp) {
    case 'torso': return [['torso', 'all', 0, 1]];
    case 'head': return [['head', 'crown', 0, 0.22], ['head', ['back', 'left', 'right'], 0, 1]];
    case 'eyes': return regionsOf('eyes');
    case 'mouth': return [['head', ['front'], 0.5, 1]];
    case 'arm': return [[`upper_arm.${L}`, 'all', 0, 1], [`forearm.${L}`, 'all', 0, 1]];
    case 'hand': return [[`hand.${L}`, 'all', 0, 1]];
    case 'leg': return [[`thigh.${L}`, 'all', 0, 1], [`shin.${L}`, 'all', 0, 1]];
    case 'foot': return [[`foot.${L}`, 'all', 0, 1]];
    default: return [];
  }
}

/** Merge [v0, v1] spans that touch. */
function merge(spans) {
  const out = [];
  for (const [a, b] of [...spans].sort((p, q) => p[0] - q[0])) {
    const last = out.at(-1);
    if (last && a <= last[1] + 0.02) last[1] = Math.max(last[1], b);
    else out.push([a, b]);
  }
  return out;
}

/**
 * A garment's coverage as painted spans: { part: { side: [[v0, v1]…] } }, plus the faces 'top' /
 * 'bottom' as true. Short sleeves and legs: a limb span with low coverage is cut short.
 */
export function coverage(t) {
  const cov = {};
  // Low coverage on a limb means a short sleeve or leg only where the garment ends there; a
  // dress over the knee is loose, not short.
  const all = new Set(t.parts.flatMap((p) => p.sub));
  const NEXT = { arm_upper: 'arm_elbow', arm_lower: 'hand_wrist', leg_upper: 'leg_knee', leg_lower: 'foot_ankle' };
  const below = (sub) => { const m = /^(.*)_([lr])$/.exec(sub); return m ? all.has(`${NEXT[m[1]]}_${m[2]}`) : false; };
  const put = (part, side, a, b) => { ((cov[part] ??= {})[side] ??= []).push([a, b]); };
  for (const p of t.parts) {
    const regions = p.sub.length ? p.sub.flatMap((s) => regionsOf(s).map((r) => [...r, s])) : p.covers.flatMap((c) => wholeRegions(c));
    for (const [part, sides, a, b0, sub] of regions) {
      let b = b0;
      if (/^(arm_upper|arm_lower|leg_upper|leg_lower)_/.test(sub ?? '') && p.coverage <= 60 && !below(sub)) b = a + (b0 - a) * Math.max(0.2, p.coverage / 100);
      if (sides === 'crown') { for (const s of SIDES4) put(part, s, a, b); put(part, 'top', 0, 1); continue; }
      for (const s of sides === 'all' ? SIDES4 : sides) put(part, s, a, b);
      if (sides === 'all' && a === 0 && part !== 'head') put(part, 'top', 0, 1);
      if (sides === 'all' && b >= 1 && part !== 'head') put(part, 'bottom', 0, 1);
    }
  }
  for (const sides of Object.values(cov)) for (const s of Object.keys(sides)) sides[s] = merge(sides[s]);
  return cov;
}

/** The outermost layer a garment occupies. */
export const layerOf = (t) => t.parts.flatMap((p) => p.layers).reduce((a, l) => (LAYERS.indexOf(l) > LAYERS.indexOf(a) ? l : a), 'NORMAL');

/** Paint a cloth surface: base colour, the material's grain, wear. */
export function cloth(ctx, x, y, w, h, base, kind, r) {
  fill(ctx, x, y, w, h, base);
  const dot = (px, py, hex) => { ctx.fillStyle = css(hex); ctx.fillRect(Math.round(px), Math.round(py), 1, 1); };
  const n = Math.ceil((w * h) / 22);
  if (kind === 'denim') {
    for (let i = 0; i < n * 2; i++) dot(x + r() * w, y + r() * h, shade(base, r() < 0.5 ? 0.86 : 1.12));
  } else if (kind === 'knit') {
    for (let yy = 1; yy < h; yy += 3) fill(ctx, x, y + yy, w, 1, shade(base, 0.9));
  } else if (kind === 'leather') {
    for (let i = 0; i < n / 3; i++) { const s = 1 + Math.floor(r() * 3); fill(ctx, x + r() * w, y + r() * h, s, s, shade(base, 0.88 + r() * 0.2)); }
  } else if (kind === 'metal') {
    fill(ctx, x, y, w, Math.max(1, h * 0.08), shade(base, 1.25));
    for (let i = 0; i < n / 4; i++) dot(x + r() * w, y + r() * h, shade(base, 0.8 + r() * 0.4));
  } else if (kind === 'synthetic') {
    for (let i = 0; i < n / 2; i++) dot(x + r() * w, y + r() * h, shade(base, 0.93 + r() * 0.12));
  } else {
    for (let i = 0; i < n; i++) dot(x + r() * w, y + r() * h, shade(base, 0.92 + r() * 0.14));
  }
}

/** A seam or hem: a darker line across a face at row `py`. */
export const hem = (ctx, x, py, w, base) => fill(ctx, x, Math.round(py), w, 1, shade(base, 0.68));

/** The stock look of a garment, from the engine's data. */
function spec(id, t) {
  const kind = texture(Object.keys(t.materials));
  const base = kind === 'metal' && /gray|white/.test(t.color ?? '') ? 0x8a8e94 : colorOf(t.color);
  const cov = coverage(t);
  const crown = t.parts.find((p) => p.sub.includes('head_crown'));
  // Open below (CDDA lets tentacle legs through) and over the hips: a skirt or a dress.
  const skirt = t.flags.includes('ALLOWS_LEG_TENTACLES') && t.parts.some((p) => p.sub.some((s) => s.startsWith('leg_hip')));
  if (skirt) for (const part of Object.keys(cov)) if (/^(thigh|shin)\./.test(part)) delete cov[part];
  const dress = skirt && /dress|gown|kimono|yukata|abaya|thawb|robe/.test(id);
  return { id, base, kind, layer: layerOf(t), rigid: t.rigid, cov, t, skirt, dress, hidesHair: Boolean(crown && crown.coverage >= 50) };
}

/** The texture layer's painter for one body block. */
function layerPainter(g, part) {
  return (ctx, x, y, w, h, side) => {
    const spans = g.cov[part]?.[side];
    if (!spans) return;
    const r = rng(`${g.id}|${part}|${side}`);
    for (const [a, b] of spans) {
      const y0 = y + Math.round(a * h), y1 = y + Math.round(b * h);
      if (y1 <= y0) continue;
      ctx.save();
      ctx.beginPath(); ctx.rect(x, y0, w, y1 - y0); ctx.clip();
      cloth(ctx, x, y0, w, y1 - y0, g.base, g.kind, r);
      // Hems where the garment ends inside the face (a sleeve's cuff, a shirt's bottom).
      if (side !== 'top' && side !== 'bottom') {
        if (a > 0) hem(ctx, x, y0, w, g.base);
        if (b < 1) hem(ctx, x, y1 - 1, w, g.base);
      }
      // A dress's bodice: a scooped neckline, a seam at the waist.
      if (g.dress && part === 'torso' && SIDES4.includes(side)) {
        if (a === 0 && (side === 'front' || side === 'back')) for (let i = 0; i < 4; i++) ctx.clearRect(x + w * (0.32 + i * 0.03), y, w * (0.36 - i * 0.06), Math.round(h * (side === 'front' ? 0.1 : 0.05) * (1 - i / 4)) + 1);
        const seam = y + Math.round(h * 0.6);
        if (seam > y0 && seam < y1) hem(ctx, x, seam, w, g.base);
      }
      g.made?.paint?.({ ctx, x, y: y0, w, h: y1 - y0, fx: x, fy: y, fw: w, fh: h, side, part, a, b, base: g.base, r });
      ctx.restore();
    }
  };
}

/** How far a 3D shell stands off the body, by layer (so an outer coat clears a vest under it). */
const OFF = { PERSONAL: 0.004, SKINTIGHT: 0.004, NORMAL: 0.008, WAIST: 0.012, OUTER: 0.016, BELTED: 0.024, AURA: 0.03 };

/**
 * The 3D pieces of a garment: shells over what it covers when it stands off the body (outer
 * coats, armour, shoes, gloves, hats), packs and pouches hung on the torso, lenses, masks.
 */
function pieces(g, H, parts) {
  const { add, b } = H;
  const t = g.t, subs = new Set(t.parts.flatMap((p) => p.sub)), covers = new Set(t.parts.flatMap((p) => p.covers));
  const paint = (key) => (ctx, x, y, w, h, side) => { const r = rng(`${g.id}|${key}|${side}`); cloth(ctx, x, y, w, h, g.base, g.kind, r); g.made?.paintPiece?.({ ctx, x, y, w, h, side, key, base: g.base, r }); };
  const opts = { metal: g.kind === 'metal' };
  const thick = g.layer === 'OUTER' || g.layer === 'BELTED' || g.rigid;
  /** A shell over part `part` between spans v0..v1 of its height, `off` off its sides. */
  const shell = (part, a, b2, off, key = part, { top = a === 0, bottom = b2 >= 1, under = off } = {}) => {
    const bl = parts[part]; if (!bl) return;
    const box = bl.box, hgt = box.max.y - box.min.y;
    const y1 = box.max.y - a * hgt + (top ? off : 0), y0 = box.max.y - b2 * hgt - (bottom ? under : 0);
    add(bl.parent, `wear-${part}-${key}`, new THREE.Box3(new THREE.Vector3(box.min.x - off, y0, box.min.z - off), new THREE.Vector3(box.max.x + off, y1, box.max.z + off)), paint(key), opts);
  };
  const off = OFF[g.layer] + (g.rigid ? 0.008 : 0);
  const args = { g, H, parts, shell, paint, add, off };
  if (g.made?.replacePieces) { g.made.pieces(args); return; }
  // Footwear (shoes, boots) and gloves stand off the foot / hand (and a boot's shaft off the shin).
  const footwear = [...covers].some((c) => c.startsWith('foot_')) && g.layer !== 'SKINTIGHT';
  const gloves = [...covers].some((c) => c.startsWith('hand_')) && g.layer !== 'SKINTIGHT';
  // Body shells: thick garments over torso and limbs (one shell per covered span).
  for (const [part, sides] of Object.entries(g.cov)) {
    if (part === 'head' || part === 'neck') continue;
    const foot = footwear && /^(foot|shin)/.test(part), hand = gloves && part.startsWith('hand');
    if (!thick && !foot && !hand) continue;
    const o = foot ? Math.max(off, 0.012) : hand ? Math.max(0.006, off * 0.5) : off;
    for (const [a, b2] of sides.front ?? []) shell(part, a, b2, o, `${part}-${a}`, { under: part.startsWith('foot') ? 0.014 : o });
  }
  // Hats and helmets: a shell over the crown (hair hidden under it) — not a mask's straps.
  const crown = t.parts.find((p) => p.sub.includes('head_crown'));
  if (crown && crown.coverage >= 50 && crown.layers.some((l) => l !== 'SKINTIGHT')) {
    const bl = parts.head, box = bl.box, hs = box.max.y - box.min.y;
    // The crown down to the brow (the eyes stay clear unless the garment covers them too); a
    // helmet or hood that covers the nape and ears hangs lower at the back and sides.
    const o = g.rigid ? 0.03 : 0.018, eyes = covers.has('eyes') || covers.has('mouth');
    const brow = eyes ? 0.62 : 0.3;
    add(bl.parent, 'wear-head-crown', new THREE.Box3(new THREE.Vector3(box.min.x - o, box.max.y - hs * brow, box.min.z - o), new THREE.Vector3(box.max.x + o, box.max.y + o, box.max.z + o)), paint('crown'), opts);
    if (!eyes && (subs.has('head_nape') || subs.has('head_ear_l') || subs.has('head_ear_r'))) {
      const low = box.max.y - hs * 0.62, top = box.max.y - hs * brow;
      add(bl.parent, 'wear-head-nape', new THREE.Box3(new THREE.Vector3(box.min.x - o, low, box.max.z - hs * 0.35), new THREE.Vector3(box.max.x + o, top + 0.001, box.max.z + o)), paint('nape'), opts);
    }
    g.hidesHair = true;
  }
  // Skirts and dresses (open below: CDDA lets tentacle legs through): a skirt round both legs,
  // from the hips down to where the garment ends, instead of a painted trouser leg each. A band
  // round the hips stays on the torso, close to the body; below it the skirt flares out in tiers
  // (an A-line, wider toward the hem). Each tier is two halves, one on each thigh, so the legs
  // swing the skirt instead of passing through it; the halves reach past the middle and overlap
  // (the left one a hair in front), so no gap opens between them in a stride. Folds run down the
  // skirt, a hem along its bottom.
  if (g.skirt) {
    const tb = parts.torso.box, th = parts['thigh.L'], sh = parts['shin.L'];
    const legTop = tb.min.y, thighH = th.box.max.y - th.box.min.y, shinH = sh.box.max.y - sh.box.min.y;
    const end = subs.has('leg_lower_l') ? legTop - thighH - shinH * 0.6 : subs.has('leg_knee_l') ? legTop - thighH - shinH * 0.12 : subs.has('leg_upper_l') ? legTop - thighH * 0.55 : legTop - thighH * 0.25;
    const band = Math.min(0.08, (legTop - end) * 0.3), ob = off + 0.012;
    const folds = (key, hemmed) => (ctx, x, y, w, h, side) => {
      paint(key)(ctx, x, y, w, h, side);
      if (side === 'top' || side === 'bottom') return;
      for (let k = 3; k < w - 1; k += 7) { fill(ctx, x + k, y, 1, h, shade(g.base, 0.88)); fill(ctx, x + k + 1, y, 1, h, shade(g.base, 1.06)); }
      if (hemmed) hem(ctx, x, y + h - 2, w, g.base);
    };
    add(parts.torso.parent, 'wear-torso-skirt', new THREE.Box3(new THREE.Vector3(tb.min.x - ob, legTop - band, tb.min.z - ob), new THREE.Vector3(tb.max.x + ob, legTop + 0.06, tb.max.z + ob)), paint('skirt'), opts);
    const top = legTop - band + 0.01, tiers = legTop - end > 0.45 ? 3 : 2;
    for (let i = 0; i < tiers; i++) {
      const y1 = top - ((top - end) * i) / tiers + (i ? 0.005 : 0), y0 = top - ((top - end) * (i + 1)) / tiers;
      const o = off + 0.022 + i * 0.016;
      for (const L of ['L', 'R']) {
        const leg = parts[`thigh.${L}`]; if (!leg) continue;
        const j = leg.parent.position, out = Math.sign(j.x) || (L === 'L' ? 1 : -1), z = L === 'L' ? 0.003 : 0;
        // Body space → this thigh's joint space; the inner edge 3 cm past the middle.
        const xs = [-j.x - out * 0.03, out * (tb.max.x + o) - j.x].sort((a, b2) => a - b2);
        add(leg.parent, `wear-thigh.${L}-skirt${i}`, new THREE.Box3(new THREE.Vector3(xs[0], y0 - j.y, tb.min.z - o - z - j.z), new THREE.Vector3(xs[1], y1 - j.y, tb.max.z + o + z - j.z)), folds(`skirt${L}${i}`, i === tiers - 1), opts);
      }
    }
  }
  // Glasses and goggles: a bar across the eyes.
  if ([...covers].includes('eyes') && !(crown && crown.coverage >= 50)) {
    const bl = parts.head, box = bl.box, hs = box.max.y - box.min.y;
    const yc = box.max.y - hs * 0.42, d = g.rigid ? 0.018 : 0.01;
    add(bl.parent, 'wear-head-eyes', new THREE.Box3(new THREE.Vector3(box.min.x - 0.004, yc - hs * 0.08, box.min.z - d), new THREE.Vector3(box.max.x + 0.004, yc + hs * 0.08, box.min.z)), (ctx, x, y, w, h, side) => {
      fill(ctx, x, y, w, h, shade(g.base, 0.55));
      if (side === 'front') for (const k of [0.08, 0.56]) fill(ctx, x + w * k, y + h * 0.18, w * 0.36, h * 0.64, mix(g.base, 0x203040, 0.5));
    });
  }
  // Masks: a plate over the mouth when it stands off the face.
  if ([...subs].some((s) => s.startsWith('mouth_')) && (thick || g.layer === 'NORMAL') && !subs.has('head_crown')) {
    const bl = parts.head, box = bl.box, hs = box.max.y - box.min.y;
    add(bl.parent, 'wear-head-mouth', new THREE.Box3(new THREE.Vector3(box.min.x + 0.01, box.min.y + hs * 0.02, box.min.z - (g.rigid ? 0.03 : 0.012)), new THREE.Vector3(box.max.x - 0.01, box.max.y - hs * 0.48, box.min.z)), paint('mouth'), opts);
  }
  // Bags slung across the body (a purse, a camera bag, a canteen): at the hip, on a strap from
  // the far shoulder (slungBag below), instead of a pouch on the belly.
  const slung = subs.has('torso_hanging_front') && SLUNG.test(g.id);
  if (slung) slungBag(g, parts, add, paint, off, opts);
  // A pack on the back, a pouch on the front, hung from straps over the shoulders.
  for (const [sub, front] of [['torso_hanging_back', false], ['torso_hanging_front', true]]) {
    if (!subs.has(sub) || (front && slung)) continue;
    const L = t.volume_ml / 1000;
    const [w, h, d] = L < 1 ? [0.2, 0.18, 0.07] : L < 3 ? [0.3, 0.36, 0.13] : L < 8 ? [0.36, 0.46, 0.18] : [0.42, 0.56, 0.24];
    const bl = parts.torso, box = bl.box, top = box.max.y - (front ? 0.3 : 0.06);
    const z0 = front ? box.min.z - d : box.max.z, z1 = front ? box.min.z : box.max.z + d;
    add(bl.parent, `wear-torso-${front ? 'pouch' : 'pack'}`, new THREE.Box3(new THREE.Vector3(-w / 2, top - h, z0), new THREE.Vector3(w / 2, top, z1)), paint(front ? 'pouch' : 'pack'), opts);
    if (!front) for (const s of [-1, 1]) add(bl.parent, `wear-torso-strap${s}`, new THREE.Box3(new THREE.Vector3(s * b.torsoW * 0.2 - 0.025, box.max.y - b.torsoH * 0.55, box.min.z - 0.012), new THREE.Vector3(s * b.torsoW * 0.2 + 0.025, box.max.y + 0.012, box.max.z + 0.004)), paint('strap'), opts);
  }
  g.made?.pieces?.(args);
}

/** Front-hanging wearables carried at the hip on a cross-body strap. */
const SLUNG = /^(purse|camera_bag|2lcanteen|canteen_wood|bottle_gourd|waterskin\d*)$/;

/**
 * A bag slung across the body: it rests against the front of one hip (bags the right, canteens
 * the left), reaching a little past the side; its strap runs up across the chest to the far shoulder, over it, and down the back
 * to the bag's side again — in short steps (the blocks are square to the body). Sized by volume.
 */
function slungBag(g, parts, add, paint, off, opts) {
  const tb = parts.torso.box, j = parts.torso.parent, L = g.t.volume_ml / 1000;
  const [w, h, d] = L <= 1.2 ? [0.24, 0.17, 0.07] : L <= 3 ? [0.2, 0.24, 0.09] : [0.3, 0.24, 0.14];
  // Bags at the right hip, water at the left (worn together, their straps cross).
  const s = /canteen|gourd|waterskin/.test(g.id) ? 1 : -1, edge = s < 0 ? tb.min.x : tb.max.x, top = tb.min.y + 0.1;
  const x0 = s < 0 ? edge - 0.05 : edge + 0.05 - w, x1 = x0 + w;
  const zf = tb.min.z - off;
  add(j, 'wear-torso-bag', new THREE.Box3(new THREE.Vector3(x0, top - h, zf - d), new THREE.Vector3(x1, top, zf)), paint('bag'), opts);
  // The strap, front and back: from above the bag's outer end to the far shoulder, in steps.
  const sw = 0.03, t = 0.008, n = 9;
  const ax = s < 0 ? x0 + 0.04 : x1 - 0.04, bx = -s * (tb.max.x - 0.09), ay = top, by = tb.max.y;
  for (const [z0, z1, face] of [[zf - t, zf, 'f'], [tb.max.z + off, tb.max.z + off + t, 'b']]) {
    for (let k = 0; k < n; k++) {
      const u0 = k / n, u1 = (k + 1) / n;
      const xa = ax + (bx - ax) * u0, xb = ax + (bx - ax) * u1, ya = ay + (by - ay) * u0, yb = ay + (by - ay) * u1;
      add(j, `wear-torso-strap${face}${k}`, new THREE.Box3(new THREE.Vector3(Math.min(xa, xb) - sw / 2, Math.min(ya, yb) - 0.004, z0), new THREE.Vector3(Math.max(xa, xb) + sw / 2, Math.max(ya, yb) + 0.004, z1)), paint('strap'), opts);
    }
  }
  add(j, 'wear-torso-strapover', new THREE.Box3(new THREE.Vector3(bx - sw / 2, tb.max.y, zf - t), new THREE.Vector3(bx + sw / 2, tb.max.y + off + t, tb.max.z + off + t)), paint('strap'), opts);
}

/** Build the worn layer of one garment: the painted standard body plus its 3D pieces. */
function buildWorn(id) {
  const t = DATA[id];
  const g = spec(id, t);
  g.made = MADE[id];
  if (g.made?.base !== undefined) g.base = g.made.base;
  if (g.made?.kind) g.kind = g.made.kind;
  if (g.made?.cov) g.cov = g.made.cov(g.cov);
  const H = buildHumanoid({ id: `worn_${id}`, body: 'standard', pose: 'stand', skin: 0xffffff, hair: null, outfit: { style: 'nude' }, wear: {}, noPrint: true });
  const parts = {};
  for (const bl of H.blocks) if (PARTS.includes(bl.name)) parts[bl.name] = bl;
  // Only the body blocks, repainted as the layer (hair, joint caps and the face are the base's).
  const blocks = H.blocks.filter((bl) => PARTS.includes(bl.name));
  for (const bl of blocks) {
    bl.paint = layerPainter(g, bl.name);
    // Texture room only where the garment paints (the body's 160 px/m, the head too); a block it
    // leaves bare keeps a token texture, for its box (pieces are fitted by it) and its UVs.
    bl.ppm = g.cov[bl.name] ? (g.made ? PPM : PPM / 2) : 4;
  }
  const before = blocks.length;
  const add = (parent, name, box, paint, opts) => { const bl = block(parent, name, box, paint, opts); blocks.push(bl); return bl; };
  pieces(g, { ...H, add, b: BODIES.standard }, parts);
  if (g.made?.hidesHair !== undefined) g.hidesHair = g.made.hidesHair;
  // `base`: the cloth colour it is painted in, `color`: CDDA's colour name for it — an engine
  // recolours the layer when a variant's colour differs (worn/index.json `colors`).
  const worn = { id, layer: g.layer, hidesHair: Boolean(g.hidesHair), made: Boolean(g.made), pieces: blocks.length - before, base: g.base, color: t.color };
  H.root.userData.worn = worn;
  /**
   * After baking: the texture layer leaves as data, not geometry. For each body block it paints,
   * `skin[part]` = { box: the standard part's box in its joint's space, faces: { side: atlas
   * rect [x, y, w, h], fractions, y down } }; a bare block keeps only its box (to fit pieces by).
   */
  const afterBake = () => {
    worn.skin = {};
    for (const bl of blocks.slice(0, before)) {
      const rd = (v) => [v.x, v.y, v.z].map((n) => +n.toFixed(4));
      worn.skin[bl.name] = { box: [rd(bl.box.min), rd(bl.box.max)], ...(g.cov[bl.name] && { faces: Object.fromEntries(Object.keys(g.cov[bl.name]).map((side) => [side, bl.atlasRects[side]])) }) };
      const mesh = bl.parent.getObjectByName(`block_${bl.name}`);
      if (!mesh) continue;
      // Keep the atlas in the file: one degenerate triangle (never drawn) carries the material.
      if (!H.root.getObjectByName('worn-atlas')) {
        const g3 = new THREE.BufferGeometry();
        g3.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0, 0, 0, 0, 0, 0], 3));
        g3.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 0, 0, 0, 0], 2));
        const anchor = new THREE.Mesh(g3, mesh.material);
        anchor.name = 'worn-atlas';
        H.root.add(anchor);
      }
      mesh.removeFromParent();
    }
  };
  return { root: H.root, blocks, clips: [], afterBake };
}

/**
 * Every wearable the standard body can wear (garments on mutated limbs only are left out), and
 * the hand-made ones CDDA gives no coverage (neckties).
 */
export const WORN = Object.entries(DATA).filter(([id, t]) => t.parts.length || MADE[id]).map(([id, t]) => ({
  id: `worn_${id}`, wornOf: id, group: 'worn', source: MADE[id] ? 'tools/cubeclysm/page/worn-made.js' : source,
  names: { en: `worn · ${t.name}` }, made: Boolean(MADE[id]), layer: layerOf(t),
  wornBuild: () => buildWorn(id),
}));
