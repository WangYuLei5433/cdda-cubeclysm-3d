// The wardrobe's looks (docs/standard.zh.md 2.3): what a character's own body looks like under
// the clothes, from CDDA's appearance traits and build.
//
//  - bodies: the bare base for each gender × skin tone × eye colour (body_<sex>_<skin>_<eyes>),
//    bald, with the body print (body-print.js). Same blocks as the gender's base, so an engine
//    can take just the atlas;
//  - hair_<style>: a CDDA hair style as a layer (worn.js format): the hair painted on the head and
//    its 3D blocks, in a light grey (HAIR_REF) an engine tints to the hair colour;
//  - beard_<style>: a CDDA facial hair style, the same way;
//  - build_<kind>: muscles, ribs or a belly in light and shadow (semi-transparent), over any skin.
import * as THREE from 'three';

import { PPM, block } from './atlas.js';
import { BODIES, buildHumanoid } from './humanoid.js';
import { HAIR } from './hair.js';
import { css, fill, rng, shade } from './paint.js';
import { arc, line } from './body-print.js';

const source = 'tools/cubeclysm/page/look.js';
const B = (x0, y0, z0, x1, y1, z1) => new THREE.Box3(new THREE.Vector3(x0, y0, z0), new THREE.Vector3(x1, y1, z1));

/** CDDA skin tones (skin_tone traits). */
export const SKINS = { SKIN_PINK: 0xeec2aa, SKIN_LIGHT: 0xe6be9a, SKIN_MEDIUM: 0xc8946a, SKIN_TAN: 0xa8744e, SKIN_DARK: 0x6a4630, ALBINO: 0xf4e6dc, PALE: 0xe4d0c0, SUNBURN: 0xd8866c };
/** CDDA eye colours (eye_color variants). */
export const EYES = { brown: 0x5a3a20, blue: 0x3a6ab0, green: 0x3a8a4a, hazel: 0x8a6a30, amber: 0xb07a20, gray: 0x6a7a8a };
/** CDDA hair colours (hair style variants). */
export const HAIR_COLORS = { black: 0x1e1a18, brown: 0x5a3a20, blond: 0xc8a050, red: 0x9a3a1a, gray: 0x8a8a88, white: 0xe2e0da, blue: 0x2e5aa8, green: 0x3a7a3a, pink: 0xd87aa8, purple: 0x6a3a8a };
/** The grey hair and beards are drawn in; an engine scales it to the hair colour. */
export const HAIR_REF = 0xc0c0c0;
const FACES = {
  male: { eyes: 'h_iris', brows: 'h_thick', mouth: 'h_neutral', marks: ['h_nose'] },
  female: { eyes: 'h_lashes', brows: 'h_arched', mouth: 'h_lips', marks: ['h_nose'] },
};

/**
 * CDDA hair styles → the library's styles (hair.js), with what a style needs beyond it: `back`
 * hair hanging down the back to that many metres below the head; `fringe: false` to drop the
 * painted fringe; `crest` a taller mohawk.
 */
const STYLES = {
  hair_buzzcut: ['buzz'], hair_crewcut: ['short'], hair_fro: ['afro'], hair_long: ['long'],
  hair_long_over_eye: ['sidePart', { back: 0.12 }], hair_medium: ['bob'], hair_messy: ['wild'],
  hair_very_long: ['long', { back: 0.55 }], hair_extremely_long: ['long', { back: 1.05 }], hair_body_length: ['long', { back: 1.42 }],
  hair_mohawk: ['mohawk'], hair_long_mohawk: ['mohawk', { crest: 0.1 }], hair_mullet: ['short', { back: 0.14 }],
  hair_ponytail: ['ponytail'], hair_short: ['short'], hair_short_no_fringe: ['short', { fringe: false }], hair_short_over_eye: ['sidePart'],
  hair_punk_long: ['spiky', { back: 0.2 }], hair_curls: ['messy'], hair_modern: ['curtains'], hair_bun: ['bun'], hair_braid: ['braid'],
  hair_puff: ['pigtails'], hair_beaded: ['dreadlocks'], hair_twintails: ['pigtails', { back: 0.5 }], hair_super_princess: ['long', { back: 0.45, crest: 0.04 }],
  hair_detective: ['slicked'],
};

/** Hair texture (as hair.js): the colour with darker strands and a few light ones. */
const strands = (hex, seed) => (ctx, x, y, w, h, side) => {
  fill(ctx, x, y, w, h, hex);
  const r = rng(`${seed}|${side}`), step = Math.max(3, Math.round(w / 9));
  ctx.fillStyle = css(shade(hex, 0.78));
  for (let i = 0; i < w; i += step) ctx.fillRect(x + i + Math.floor(r() * 2), y, 1, h);
  ctx.fillStyle = css(shade(hex, 1.2));
  for (let i = 0; i < 4; i++) ctx.fillRect(x + r() * w, y + r() * h, 1, Math.max(2, h * 0.2));
};

/**
 * A layer on the standard body (worn.js format): `paints[part](ctx, x, y, w, h, side)` paint the
 * body blocks (leave a face untouched to keep it transparent), `pieces(H, parts, add)` add 3D
 * blocks named wear-<part>-…; `info` goes into the root's extras.worn.
 */
function layer(id, { paints = {}, pieces, hairStyle = null, info = {} }) {
  const H0 = buildHumanoid({ id, body: 'standard', pose: 'stand', skin: 0xffffff, hair: hairStyle ? HAIR_REF : null, hairStyle: hairStyle ?? undefined, outfit: { style: 'nude' }, wear: {}, noPrint: true });
  const PARTS = ['torso', 'neck', 'head', 'upper_arm.L', 'upper_arm.R', 'forearm.L', 'forearm.R', 'hand.L', 'hand.R', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R', 'foot.L', 'foot.R'];
  const parts = {};
  for (const bl of H0.blocks) if (PARTS.includes(bl.name)) parts[bl.name] = bl;
  const blocks = PARTS.map((p) => parts[p]).filter(Boolean);
  const painted = {};
  for (const bl of blocks) {
    const key = bl.name.replace(/\.[LR]$/, '');
    const paint = paints[bl.name] ?? paints[key];
    bl.ppm = paint ? (bl.name === 'head' ? 128 / BODIES.standard.head : PPM) : 4;
    bl.paint = paint ? (ctx, x, y, w, h, side) => { if (paint(ctx, x, y, w, h, side)) (painted[bl.name] ??= new Set()).add(side); } : () => {};
  }
  const before = blocks.length;
  const add = (parent, name, box, paint, opts) => { const bl = block(parent, name, box, paint, opts); blocks.push(bl); return bl; };
  // The hair style's own blocks become pieces on the head.
  for (const bl of H0.blocks) if (/^hair-/.test(bl.name)) { bl.name = `wear-head-${bl.name}`; blocks.push(bl); }
  pieces?.(H0, parts, add);
  const worn = { id, ...info, pieces: blocks.length - before };
  H0.root.userData.worn = worn;
  const afterBake = () => {
    worn.skin = {};
    for (const bl of blocks.slice(0, before)) {
      const rd = (v) => [v.x, v.y, v.z].map((n) => +n.toFixed(4));
      const sides = [...(painted[bl.name] ?? [])];
      worn.skin[bl.name] = { box: [rd(bl.box.min), rd(bl.box.max)], ...(sides.length && { faces: Object.fromEntries(sides.map((s) => [s, bl.atlasRects[s]])) }) };
      const mesh = bl.parent.getObjectByName(`block_${bl.name}`);
      if (!mesh) continue;
      if (!H0.root.getObjectByName('worn-atlas')) {
        const g3 = new THREE.BufferGeometry();
        g3.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0, 0, 0, 0, 0, 0], 3));
        g3.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 0, 0, 0, 0], 2));
        const anchor = new THREE.Mesh(g3, mesh.material);
        anchor.name = 'worn-atlas';
        H0.root.add(anchor);
      }
      mesh.removeFromParent();
    }
  };
  return { root: H0.root, blocks, clips: [], afterBake };
}

// ── Hair ────────────────────────────────────────────────────────────────────────────────────
function hairLayer(cdda) {
  const [style, more = {}] = STYLES[cdda];
  const hs = BODIES.standard.head;
  const hairy = strands(HAIR_REF, cdda);
  const fringe = more.fringe ?? HAIR[style].fringe;
  // The hair painted on the head (as humanoid.js headPainter): crown, back, temples, a fringe.
  const head = (ctx, x, y, w, h, side) => {
    const r = (x0, y0, w0, h0) => { ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, w0, h0); ctx.clip(); hairy(ctx, x, y, w, h, side); ctx.restore(); };
    if (side === 'top') { r(x, y, w, h); return true; }
    if (side === 'back') { r(x, y, w, h * 0.62); return true; }
    if (side === 'left' || side === 'right') { r(x, y, w, h * 0.28); r(side === 'left' ? x : x + w * 0.6, y, w * 0.4, h * 0.55); return true; }
    if (side === 'front' && fringe) { r(x, y, w, h * 0.14); return true; }
    return false;
  };
  return layer(`hair_${cdda}`, {
    hairStyle: style,
    paints: style === 'bald' ? {} : { head },
    info: { kind: 'hair', tint: 'hair' },
    pieces: (H, parts, add) => {
      const hb = parts.head.box, j = parts.head.parent;
      if (more.back) add(j, 'wear-head-hair-length', B(-hs * 0.48, -more.back, hb.max.z - 0.03, hs * 0.48, hs * 0.55, hb.max.z + 0.035), hairy);
      if (more.crest) add(j, 'wear-head-hair-crest', B(-hs * 0.09, hs, -hs * 0.45, hs * 0.09, hs + 0.08 + more.crest, hs * 0.5), hairy);
    },
  });
}

// ── Facial hair ─────────────────────────────────────────────────────────────────────────────
/** Shapes on the face (fractions of the head's front: x across, y down; the mouth at y ≈ 0.7). */
const R = (ctx, x, y, w, h, [x0, y0, x1, y1], hex) => fill(ctx, x + w * x0, y + h * y0, w * (x1 - x0), h * (y1 - y0), hex);
const MUST = [0.3, 0.6, 0.7, 0.68];
const BEARDS = {
  FACIAL_HAIR_3DAYSTUBBLE: { stubble: true },
  FACIAL_HAIR_MUSTACHE: { front: [MUST] },
  FACIAL_HAIR_PENCIL: { front: [[0.34, 0.63, 0.66, 0.655]] },
  FACIAL_HAIR_TOOTHBRUSH: { front: [[0.42, 0.6, 0.58, 0.68]] },
  FACIAL_HAIR_WALRUS: { front: [[0.26, 0.58, 0.74, 0.74]] },
  FACIAL_HAIR_HANDLEBAR: { front: [MUST, [0.22, 0.56, 0.3, 0.64], [0.7, 0.56, 0.78, 0.64]] },
  FACIAL_HAIR_CHEVRON: { front: [[0.28, 0.59, 0.72, 0.7]] },
  FACIAL_HAIR_HORSESHOE: { front: [MUST, [0.3, 0.6, 0.36, 0.95], [0.64, 0.6, 0.7, 0.95]] },
  FACIAL_HAIR_GUNSLINGER: { front: [MUST, [0.3, 0.6, 0.36, 0.8], [0.64, 0.6, 0.7, 0.8]] },
  FACIAL_HAIR_ZAPPA: { front: [[0.28, 0.6, 0.72, 0.7], [0.46, 0.76, 0.54, 0.84]] },
  FACIAL_HAIR_SOUL_PATCH: { front: [[0.45, 0.76, 0.55, 0.83]] },
  FACIAL_HAIR_CHIN_STRIP: { front: [[0.45, 0.76, 0.55, 1]] },
  FACIAL_HAIR_GOATEE: { front: [MUST, [0.4, 0.78, 0.6, 1]] },
  FACIAL_HAIR_CIRCLE: { front: [MUST, [0.32, 0.6, 0.38, 0.9], [0.62, 0.6, 0.68, 0.9], [0.32, 0.84, 0.68, 1]] },
  FACIAL_HAIR_VANDYKE: { front: [MUST, [0.42, 0.78, 0.58, 1]] },
  FACIAL_HAIR_ROYALE: { front: [MUST, [0.44, 0.8, 0.56, 1]] },
  FACIAL_HAIR_ANCHOR: { front: [[0.32, 0.62, 0.68, 0.68], [0.44, 0.76, 0.56, 0.9], [0.32, 0.9, 0.68, 1]] },
  FACIAL_HAIR_CHIN_CURTAIN: { front: [[0, 0.86, 1, 1]], sides: [0.6, 1, 0.5] },
  FACIAL_HAIR_SHENANDOAH: { front: [[0, 0.84, 1, 1]], sides: [0.55, 1, 0.55] },
  FACIAL_HAIR_CHIN_STRAP: { front: [[0, 0.92, 1, 1]], sides: [0.5, 1, 0.25] },
  FACIAL_HAIR_NECKBEARD: { bottom: true, neck: true },
  FACIAL_HAIR_SIDEBURNS: { sides: [0.28, 0.72, 0.25] },
  FACIAL_HAIR_MUTTONCHOPS: { sides: [0.28, 1, 0.4], front: [[0, 0.62, 0.14, 0.9], [0.86, 0.62, 1, 0.9], [0.14, 0.62, 0.86, 0.68]] },
  FACIAL_HAIR_SHORTBOXED: { full: true },
  FACIAL_HAIR_BEARD: { full: true },
  FACIAL_HAIR_BEARD_LONG: { full: true, hang: 0.1 },
  FACIAL_HAIR_BEARD_VERY_LONG: { full: true, hang: 0.24 },
};

function beardLayer(cdda) {
  const b = BEARDS[cdda], hs = BODIES.standard.head;
  const hairy = strands(HAIR_REF, cdda);
  const ref = HAIR_REF;
  const head = (ctx, x, y, w, h, side) => {
    const r = rng(`${cdda}|${side}`);
    if (b.stubble && side !== 'top' && side !== 'back') {
      const y0 = side === 'front' ? 0.62 : 0.55, x0 = side === 'left' ? 0 : side === 'right' ? 0.5 : 0, x1 = side === 'left' ? 0.5 : 1;
      if (side === 'bottom') { for (let i = 0; i < w * h / 10; i++) fill(ctx, x + r() * w, y + r() * h, 1, 1, ref); return true; }
      for (let i = 0; i < (w * h) / 14; i++) { const px = x0 + r() * (x1 - x0), py = y0 + r() * (1 - y0); if (side !== 'front' || !(px > 0.4 && px < 0.6 && py > 0.68 && py < 0.76)) fill(ctx, x + px * w, y + py * h, 1, 1, ref); }
      return true;
    }
    if (side === 'front') {
      let any = false;
      if (b.full) { R(ctx, x, y, w, h, [0, 0.58, 1, 1], ref); hairy(ctx, x, y + h * 0.58, w, h * 0.42, side); ctx.clearRect(x + w * 0.4, y + h * 0.69, w * 0.2, h * 0.07); any = true; }
      for (const seg of b.front ?? []) { ctx.save(); ctx.beginPath(); ctx.rect(x + w * seg[0], y + h * seg[1], w * (seg[2] - seg[0]), h * (seg[3] - seg[1])); ctx.clip(); hairy(ctx, x, y, w, h, side); ctx.restore(); any = true; }
      return any;
    }
    if (side === 'left' || side === 'right') {
      // Toward the face: the side face's front edge is its left on the right side, its right on the left side.
      const s = b.full ? [0.45, 1, 0.55] : b.sides;
      if (!s) return false;
      const [y0, y1, k] = s, x0 = side === 'right' ? x : x + w * (1 - k);
      ctx.save(); ctx.beginPath(); ctx.rect(x0, y + h * y0, w * k, h * (y1 - y0)); ctx.clip(); hairy(ctx, x, y, w, h, side); ctx.restore();
      return true;
    }
    if (side === 'bottom' && (b.full || b.bottom)) { ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h * 0.6); ctx.clip(); hairy(ctx, x, y, w, h, side); ctx.restore(); return true; }
    return false;
  };
  const neck = b.neck ? (ctx, x, y, w, h, side) => { if (side !== 'front' && side !== 'left' && side !== 'right') return false; hairy(ctx, x, y, w, h, side); return true; } : undefined;
  return layer(`beard_${cdda}`, {
    paints: { head, ...(neck && { neck }) },
    info: { kind: 'beard', tint: 'hair' },
    pieces: (H, parts, add) => {
      if (!b.hang) return;
      const hb = parts.head.box;
      add(parts.head.parent, 'wear-head-beard', B(-hs * 0.36, -b.hang, hb.min.z - 0.03, hs * 0.36, hs * 0.3, hb.min.z + hs * 0.35), hairy);
    },
  });
}

// ── Build (muscles, ribs, belly): light and shadow over any skin ───────────────────────────
const DARK = 'rgba(40,20,10,0.22)', DARKER = 'rgba(40,20,10,0.32)', LIGHT = 'rgba(255,240,220,0.07)';
const BUILDS = {
  // Strong: a six-pack, heavier chest, biceps and calves.
  muscular: {
    torso: (ctx, x, y, w, h, side) => {
      const A = (s, c = DARK) => arc(ctx, x, y, w, h, s, c), L = (s, c = DARK) => line(ctx, x, y, w, h, s, c);
      if (side === 'front') {
        A([0.1, 0.33, 0.3, 0.4, 0.48, 0.34], DARKER); A([0.52, 0.34, 0.7, 0.4, 0.9, 0.33], DARKER);
        for (const k of [0.46, 0.56, 0.66]) { L([0.36, k, 0.48, k]); L([0.52, k, 0.64, k]); }
        L([0.5, 0.42, 0.5, 0.76]); L([0.35, 0.42, 0.33, 0.78]); L([0.65, 0.42, 0.67, 0.78]);
        return true;
      }
      if (side === 'back') { A([0.15, 0.2, 0.3, 0.5, 0.48, 0.62]); A([0.85, 0.2, 0.7, 0.5, 0.52, 0.62]); return true; }
      return false;
    },
    upper_arm: (ctx, x, y, w, h, side) => { if (side !== 'front') return false; arc(ctx, x, y, w, h, [0.15, 0.85, 0.5, 0.35, 0.85, 0.85], DARK); return true; },
    forearm: (ctx, x, y, w, h, side) => { if (side !== 'front') return false; line(ctx, x, y, w, h, [0.5, 0.1, 0.4, 0.6], DARK); return true; },
    shin: (ctx, x, y, w, h, side) => { if (side !== 'back') return false; arc(ctx, x, y, w, h, [0.15, 0.25, 0.5, 0.7, 0.85, 0.25], DARK); return true; },
    thigh: (ctx, x, y, w, h, side) => { if (side !== 'front') return false; arc(ctx, x, y, w, h, [0.2, 0.9, 0.5, 0.6, 0.8, 0.9], DARK); return true; },
  },
  // Underweight: ribs and hip bones show, the collarbones sharp.
  thin: {
    torso: (ctx, x, y, w, h, side) => {
      const A = (s, c = DARK) => arc(ctx, x, y, w, h, s, c);
      if (side === 'front') {
        for (const k of [0.3, 0.38, 0.46, 0.54]) { A([0.08, k, 0.2, k + 0.05, 0.36, k + 0.02]); A([0.92, k, 0.8, k + 0.05, 0.64, k + 0.02]); }
        line(ctx, x, y, w, h, [0.44, 0.08, 0.14, 0.06], DARKER); line(ctx, x, y, w, h, [0.56, 0.08, 0.86, 0.06], DARKER);
        A([0.14, 0.78, 0.2, 0.86, 0.3, 0.9], DARKER); A([0.86, 0.78, 0.8, 0.86, 0.7, 0.9], DARKER);
        return true;
      }
      if (side === 'left' || side === 'right') { for (const k of [0.3, 0.4, 0.5]) A([0.1, k, 0.5, k + 0.05, 0.9, k]); return true; }
      if (side === 'back') { for (const k of [0.15, 0.3, 0.45, 0.6, 0.75]) ctx.fillStyle = DARKER, ctx.fillRect(x + w * 0.5 - 1, y + h * k, 2, 2); return true; }
      return false;
    },
  },
  // Overweight: a belly over the belt, a soft chest.
  heavy: {
    torso: (ctx, x, y, w, h, side) => {
      const A = (s, c = DARK) => arc(ctx, x, y, w, h, s, c);
      if (side === 'front') {
        ctx.fillStyle = LIGHT; ctx.fillRect(x + w * 0.25, y + h * 0.55, w * 0.5, h * 0.18);
        A([0.1, 0.62, 0.5, 1.04, 0.9, 0.62], DARKER); A([0.18, 0.34, 0.3, 0.4, 0.44, 0.36]); A([0.56, 0.36, 0.7, 0.4, 0.82, 0.34]);
        return true;
      }
      if (side === 'left' || side === 'right') { A([0.05, 0.66, 0.5, 0.74, 0.95, 0.66]); return true; }
      return false;
    },
  },
  // Obese: a big belly, rolls at the sides, a soft chest and a double chin.
  obese: {
    torso: (ctx, x, y, w, h, side) => {
      const A = (s, c = DARK) => arc(ctx, x, y, w, h, s, c);
      if (side === 'front') {
        ctx.fillStyle = LIGHT; ctx.fillRect(x + w * 0.18, y + h * 0.48, w * 0.64, h * 0.26);
        A([0.04, 0.5, 0.5, 1.1, 0.96, 0.5], DARKER); A([0.12, 0.3, 0.28, 0.44, 0.46, 0.38], DARKER); A([0.54, 0.38, 0.72, 0.44, 0.88, 0.3], DARKER);
        return true;
      }
      if (side === 'left' || side === 'right') { A([0.05, 0.5, 0.5, 0.58, 0.95, 0.5]); A([0.05, 0.72, 0.5, 0.8, 0.95, 0.72]); return true; }
      if (side === 'back') { A([0.1, 0.7, 0.5, 0.76, 0.9, 0.7]); return true; }
      return false;
    },
    neck: (ctx, x, y, w, h, side) => { if (side !== 'front') return false; arc(ctx, x, y, w, h, [0.1, 0.2, 0.5, 0.7, 0.9, 0.2], DARKER); return true; },
  },
};

function buildLayer(kind) {
  return layer(`build_${kind}`, { paints: BUILDS[kind], info: { kind: 'build' } });
}

// ── Recipes ─────────────────────────────────────────────────────────────────────────────────
const bodies = [];
for (const [sex, body] of [['male', 'standard'], ['female', 'female']]) {
  for (const [tone, skin] of Object.entries(SKINS)) {
    for (const [eyes, eye] of Object.entries(EYES)) {
      bodies.push({
        id: `body_${sex}_${tone}_${eyes}`, group: 'look', source, lookOf: { kind: 'body', sex, skin: tone, eyes },
        names: { en: `body · ${sex} · ${tone} · ${eyes} eyes` }, body, pose: 'stand', skin, hair: null, eye, face: FACES[sex],
        outfit: { style: 'nude', shoes: skin }, wear: {},
      });
    }
  }
}

export const LOOKS = [
  ...bodies,
  ...Object.keys(STYLES).map((s) => ({ id: `hair_${s}`, group: 'look', source, lookOf: { kind: 'hair', id: s }, names: { en: `hair · ${s}` }, wornBuild: () => hairLayer(s) })),
  ...Object.keys(BEARDS).map((s) => ({ id: `beard_${s}`, group: 'look', source, lookOf: { kind: 'beard', id: s }, names: { en: `facial hair · ${s}` }, wornBuild: () => beardLayer(s) })),
  ...Object.keys(BUILDS).map((k) => ({ id: `build_${k}`, group: 'look', source, lookOf: { kind: 'build', id: k }, names: { en: `build · ${k}` }, wornBuild: () => buildLayer(k) })),
];
