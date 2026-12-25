// Odd bodies of the zombies and horrors in monsters-human-zombies.js: tentacles, wings, blades of
// bone, snouts, raw flesh, cocoons, shadow… Each reads its measures from the body, so it fits any.
import * as THREE from 'three';

import { B, C } from './humanoid.js';
import { FX, GEAR, POSES, V, big, chain, coat, facets, flesh, ghost, ringed, rough, scatter, sheet, slices, snakes, stance, steel, stick } from './monsters-human-kit.js';
import { band, blobs, bone, fill, mix, muscle, rng, shade, veins } from './paint.js';

const MEAT = (key) => (ctx, x, y, w, h, side) => muscle(ctx, x, y, w, h, rng(`${key}|${side}|${w}`));
const BONE = (key) => (ctx, x, y, w, h, side) => bone(ctx, x, y, w, h, rng(`${key}|${side}|${w}`));
const PLAIN = (hex) => (ctx, x, y, w, h) => fill(ctx, x, y, w, h, hex);
const TOOTH = (ctx, x, y, w, h) => { fill(ctx, x, y, w, h, 0xe6dec6); fill(ctx, x, y + h * 0.75, w, h * 0.25, 0xb8a888); };
const two = (f) => { f('L', -1); f('R', 1); };
const ARM = /^(upper_arm|forearm|hand)\./;

Object.assign(GEAR, {
  // ── Arms and legs that are no longer arms and legs ───────────────────────────────────────
  /**
   * Boneless arms (lashing): `recipe.floppy`: { len, r, color, hand } hanging from the shoulders,
   * out to the side, down and then loosely along the ground in front, a slack hand at the end.
   */
  floppyArms(H) {
    const { b, arms, torsoTop, skin, recipe } = H, o = recipe.floppy ?? {}, r0 = o.r ?? 0.05, down = torsoTop - 0.05;
    H.remove((n) => ARM.test(n));
    two((L, s) => {
      const p = arms[L].upper, k = s > 0 ? 1 : 0.9, paint = flesh(o.color ?? skin, `${recipe.id}|flop${L}`, 1, 0), g = -down + r0 * 0.8;
      const pts = [V(0, 0.0, 0), V(s * 0.1, -0.3, -0.12 * k), V(s * 0.05, -0.65, -0.24), V(s * 0.17, -1.0, -0.2 * k), V(s * 0.26, g, -0.32), V(s * 0.5, g, -0.62), V(s * 0.26 * k, g, -0.92), V(s * 0.02, g, -1.12), V(s * -0.12, g + 0.02, -1.4 * k)];
      H.add(p, 'shoulder-stump', C(b.armW * 1.1, -0.13, 0.02, b.armD * 1.1), paint);
      chain(H, p, 'floppy-arm', pts, r0, r0 * 0.68, paint);
      const e = pts.at(-1);
      H.add(p, 'floppy-hand', B(e.x - 0.055, e.y - 0.03, e.z - 0.12, e.x + 0.055, e.y + 0.03, e.z + 0.02), paint);
      for (let i = -1.5; i <= 1.5; i++) stick(H, p, 'floppy-finger', V(e.x + i * 0.028, e.y, e.z - 0.11), V(e.x + i * 0.05, e.y - 0.015, e.z - 0.26), 0.013, 0.008, paint);
    });
  },
  /** Purplish tentacles for arms, trailing metres behind along the ground, vestigial fingers at the tips. */
  tentacleArms(H) {
    const { b, arms, torsoTop, recipe } = H, c = recipe.tentacle ?? 0x7a5078, g = -(torsoTop - 0.07);
    H.remove((n) => ARM.test(n));
    two((L, s) => {
      const p = arms[L].upper, paint = [ringed(c, `ta${L}`, 4), ringed(shade(c, 1.12), `tb${L}`, 4)];
      const pts = [V(0, 0.01, 0), V(s * 0.12, -0.28, -0.05), V(s * 0.16, -0.62, 0.05), V(s * 0.12, -1.0, 0.2), V(s * 0.08, g, 0.42), V(s * 0.26, g, 0.75), V(s * 0.06, g, 1.1), V(s * 0.24, g, 1.45), V(s * 0.02, g, 1.8), V(s * 0.12, g + 0.03, 2.1), V(s * 0.06, g + 0.12, 2.3)];
      chain(H, p, 'tentacle', pts, 0.085, 0.03, paint);
      const e = pts.at(-1);
      for (let i = 0; i < 4; i++) { const a = -0.9 + i * 0.6; stick(H, p, 'vestige', e, V(e.x + Math.sin(a) * 0.07, e.y + 0.03 + Math.cos(a) * 0.05, e.z + 0.06), 0.012, 0.007, flesh(0xb08a8c, `v${i}`, 1, 0)); }
      // Suckers along the underside.
      for (let i = 1; i < 9; i++) { const q = pts[i], d = 0.02; H.add(p, 'sucker', B(q.x - d + s * 0.05, q.y - d, q.z - d, q.x + d + s * 0.05, q.y + d, q.z + d), PLAIN(0xc8a0b8)); }
    });
    void b;
  },
  /** Strider: arms, legs and head stretched metres long round a hunched little trunk, like a starfish on stilts. */
  striderLimbs(H) {
    const { b, body, legH, torsoTop, skin, recipe } = H, top = (torsoTop + legH) / 2, w = b.torsoW / 2;
    H.remove((n) => ARM.test(n) || /^(thigh|shin|foot|neck)/.test(n));
    const P = (k) => flesh(skin, `${recipe.id}|st${k}`, 1, 1), y = top;
    const limb = (key, pts, r0, r1) => chain(H, body, `stretched-${key}`, pts, r0, r1, P(key));
    two((L, s) => {
      limb(`leg${L}`, [V(s * w * 0.6, legH + 0.06, 0.05), V(s * 0.5, y + 0.45, 0.42), V(s * 0.62, y - 0.1, 0.72), V(s * 0.74, y - 0.72, 0.8), V(s * 0.8, 0.03, 0.98)], 0.075, 0.045);
      H.add(body, 'splayed-foot', B(s * 0.8 - 0.055, 0, 0.78, s * 0.8 + 0.055, 0.06, 1.04), P(`ft${L}`));
      limb(`arm${L}`, [V(s * w * 0.95, torsoTop - 0.06, -0.05), V(s * 0.72, y + 0.62, -0.34), V(s * 0.86, y + 0.02, -0.74), V(s * 0.8, y - 0.68, -0.98), V(s * 0.9, 0.05, -1.2)], 0.062, 0.036);
      H.add(body, 'splayed-hand', B(s * 0.9 - 0.05, 0.0, -1.3, s * 0.9 + 0.05, 0.05, -1.16), P(`hd${L}`));
      for (const i of [-1, 0, 1]) stick(H, body, 'long-finger', V(s * 0.9 + i * 0.035, 0.03, -1.28), V(s * 0.9 + i * 0.1, 0.012, -1.52), 0.014, 0.008, P(`f${L}${i}`));
    });
  },
  /** The head stretched to `recipe.stretch` times its height, the face pulled long with it; narrower as it grows. */
  stretchHead(H) {
    const { head, hs, recipe } = H, k = recipe.stretch ?? 2, w = recipe.stretchW ?? 0.8, bl = H.blocks.find((x) => x.name === 'head' && x.parent === head);
    bl.box.copy(B(-hs * w / 2, -0.02, -hs * w / 2, hs * w / 2, hs * k, hs * w / 2));
    bl.ppm *= 0.75;
    H.remove((n) => /^hair/.test(n));
  },
  /** Skinless ape arms (grabber): long raw limbs hanging from swollen shoulders, big groping hands. */
  apeArms(H) {
    const { b, arms, recipe } = H, k = recipe.apeSkin ? flesh(recipe.apeSkin, 'ape', 1, 1) : null;
    H.remove((n) => ARM.test(n));
    two((L, s) => {
      const { upper, fore, hand } = arms[L], P = (q) => k ?? MEAT(`${recipe.id}|${q}${L}`);
      H.add(upper, 'raw-shoulder', C(b.armW * 1.5, -0.16, 0.05, b.armD * 1.5), P('s'));
      stick(H, upper, 'raw-arm', V(0, 0, 0), V(0, -b.upperArm, 0), b.armW * 0.5, b.armW * 0.4, P('u'));
      stick(H, fore, 'raw-arm', V(0, 0.03, 0), V(0, -b.forearm * 0.55, 0), b.armW * 0.4, b.armW * 0.58, P('f'));
      stick(H, fore, 'raw-arm', V(0, -b.forearm * 0.5, 0), V(0, -b.forearm, 0), b.armW * 0.58, b.armW * 0.36, P('g'));
      const hw = b.handW;
      H.add(hand, 'raw-palm', B(-hw * 0.5, -b.hand * 0.75, -b.armD * 0.32, hw * 0.5, 0.02, b.armD * 0.32), P('p'));
      for (let i = 0; i < 4; i++) { const x = hw * (-0.38 + i * 0.25), len = b.hand * (0.95 - Math.abs(i - 1.5) * 0.1); chain(H, hand, 'groping-finger', [V(x, -b.hand * 0.7, 0), V(x * 1.15, -b.hand * 0.7 - len * 0.5, -0.03), V(x * 1.2, -b.hand * 0.7 - len, -0.0)], hw * 0.1, hw * 0.07, P(`q${i}`)); }
      chain(H, hand, 'groping-finger', [V(-s * hw * 0.45, -b.hand * 0.2, 0), V(-s * hw * 0.72, -b.hand * 0.5, -0.03), V(-s * hw * 0.62, -b.hand * 0.85, -0.05)], hw * 0.11, hw * 0.08, P('t'));
    });
  },
  /** Right arm grown into a mace: skin splitting over the upper arm, a great spiked ball of bone for a hand. */
  maceArm(H) {
    const { b, arms, skin, recipe } = H, { upper, fore, hand } = arms.R, key = recipe.id, s = 0.3;
    H.remove((n) => /^(hand|forearm|upper_arm)\.R$/.test(n));
    H.add(upper, 'split-upper', C(b.armW * 1.55, -b.upperArm, 0.04, b.armD * 1.55), flesh(skin, key, 1, 1));
    for (const [side, x0, x1, z0, z1] of [['a', -0.05, 0.03, -b.armD * 0.8, -b.armD * 0.7], ['b', b.armW * 0.72, b.armW * 0.82, -0.05, 0.04]]) H.add(upper, `gape-${side}`, B(x0, -b.upperArm * 0.92, z0, x1, -0.02, z1), MEAT(`${key}${side}`));
    stick(H, fore, 'mace-fore', V(0, 0.03, 0), V(0, -b.forearm, 0), b.armW * 0.75, b.armW * 1.05, flesh(skin, `${key}f`, 0.95, 1));
    const y = -s * 0.42;
    H.add(hand, 'mace', B(-s / 2, y - s / 2, -s / 2, s / 2, y + s / 2, s / 2), BONE(`${key}m`));
    H.add(hand, 'mace', B(-s * 0.62, y - s * 0.3, -s * 0.34, s * 0.62, y + s * 0.3, s * 0.34), BONE(`${key}n`));
    H.add(hand, 'mace', B(-s * 0.34, y - s * 0.32, -s * 0.62, s * 0.34, y + s * 0.32, s * 0.62), BONE(`${key}o`));
    for (const [x, q, z] of [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, -1, 0], [0.7, -0.7, 0], [-0.7, -0.7, 0], [0, -0.7, 0.7], [0, -0.7, -0.7], [0.7, 0.2, 0.7], [-0.7, 0.2, -0.7], [0.7, 0.2, -0.7], [-0.7, 0.2, 0.7]]) { const d = V(x, q, z).normalize(), c = V(0, y, 0); stick(H, hand, 'mace-spike', c.clone().addScaledVector(d, s * 0.45), c.clone().addScaledVector(d, s * 1.02), s * 0.12, 0.004, BONE(`${key}${x}${q}${z}`)); }
  },
  /** Hands the size of dinner plates, thick fingers spread. */
  plateHands(H) {
    const { b, arms, skin, recipe } = H, w = recipe.plate ?? 0.27;
    H.remove((n) => /^hand\./.test(n));
    two((L, s) => {
      const hand = arms[L].hand, P = (k) => flesh(skin, `${recipe.id}|pl${L}${k}`, 1, 0);
      H.add(hand, 'palm', B(-w / 2, -w * 0.62, -b.armD * 0.36, w / 2, 0.03, b.armD * 0.36), P('p'));
      for (let i = 0; i < 4; i++) { const x = w * (-0.38 + i * 0.253); chain(H, hand, 'thick-finger', [V(x, -w * 0.6, 0), V(x * 1.2, -w * 0.9, -0.035), V(x * 1.25, -w * 1.12, -0.09)], w * 0.115, w * 0.09, P(i)); }
      chain(H, hand, 'thick-finger', [V(-s * w * 0.45, -w * 0.18, 0), V(-s * w * 0.72, -w * 0.36, -0.03), V(-s * w * 0.76, -w * 0.6, -0.07)], w * 0.12, w * 0.09, P('t'));
    });
  },
  /** Huge swollen fists. */
  bigFists(H) {
    const { arms, skin, recipe } = H, w = recipe.fist ?? 0.27;
    H.remove((n) => /^hand\./.test(n));
    two((L) => {
      const hand = arms[L].hand;
      H.add(hand, 'fist', C(w, -w * 1.05, 0.03, w * 0.92), flesh(skin, `${recipe.id}|fist${L}`, 0.95, 1));
      for (let i = 0; i < 4; i++) H.add(hand, 'knuckle', B(w * (-0.46 + i * 0.235), -w * 1.09, -w * 0.52, w * (-0.27 + i * 0.235), -w * 0.62, -w * 0.4), flesh(shade(skin, 1.06), `k${i}`, 1, 0));
    });
  },
  /** Webbed hands and feet: skin between long spread fingers, broad fins of toes. */
  webbing(H) {
    const { b, arms, legs, skin, recipe } = H, web = recipe.web ?? shade(skin, 0.85), W = (ctx, x, y, w, h) => { fill(ctx, x, y, w, h, web); for (let i = 0; i < 5; i++) fill(ctx, x + (w * i) / 5, y, Math.max(1, w * 0.04), h, shade(web, 0.78)); };
    H.remove((n) => /^hand\./.test(n));
    const fan = (node, base, dir, across, len, wid, n, key) => {
      const tips = [];
      for (let i = 0; i < n; i++) { const t = i / (n - 1) - 0.5, a = base.clone().addScaledVector(across, t * wid * 0.55), e = base.clone().addScaledVector(across, t * wid * 1.5).addScaledVector(dir, len * (1 - Math.abs(t) * 0.35)); stick(H, node, `${key}-digit`, a, e, 0.017, 0.009, flesh(skin, `${key}${i}`, 1, 0)); tips.push([a, e]); }
      for (let i = 0; i < n - 1; i++) { const [a, e] = tips[i], [c, g] = tips[i + 1]; sheet(H, node, `${key}-web`, [a, a.clone().lerp(e, 0.88), c.clone().lerp(g, 0.88), c], 0.01, W); }
    };
    two((L) => {
      H.add(arms[L].hand, 'palm', C(b.handW, -b.hand * 0.6, 0.01, b.armD * 0.6), flesh(skin, `palm${L}`, 1, 0));
      fan(arms[L].hand, V(0, -b.hand * 0.55, 0), V(0, -1, 0), V(1, 0, 0), 0.19, 0.17, 5, 'web');
      if (legs[L].shin) fan(legs[L].shin, V(0, -b.shin - b.foot + 0.022, b.legD / 2 - b.footD + 0.02), V(0, 0, -1), V(1, 0, 0), 0.17, 0.17, 5, 'fin');
    });
  },
  // ── Bone weapons grown from the body ─────────────────────────────────────────────────────
  /** Slasher: fingers grown into ossified blades the size of large knives. */
  fingerBlades(H) {
    const { b, arms, recipe } = H, len = recipe.bladeLength ?? 0.3;
    H.remove((n) => /^finger\./.test(n));
    two((L, s) => { for (let i = 0; i < 4; i++) { const x = b.handW * (-0.42 + i * 0.28); chain(H, arms[L].hand, 'finger-blade', [V(x, -b.hand * 0.35, 0), V(x * 1.5, -b.hand * 0.4 - len * 0.55, -0.03), V(x * 1.6, -b.hand * 0.4 - len, -0.1)], 0.022, 0.003, BONE(`${recipe.id}${L}${i}`)); } void s; });
  },
  /** Executioner: hands and forearms fused into long sword blades of bone. */
  swordArms(H) {
    const { b, arms, recipe } = H, len = recipe.bladeLength ?? 0.72;
    H.remove((n) => /^(finger|palm|forearm-bone|forearm-muscle)\./.test(n));
    two((L) => {
      const fore = arms[L].fore, E = (ctx, x, y, w, h, side) => { bone(ctx, x, y, w, h, rng(`${recipe.id}|sw${L}${side}`)); fill(ctx, x, y, Math.max(1, w * 0.14), h, 0xf4eeda); };
      H.add(fore, 'blade-root', C(0.12, -b.forearm * 0.4, 0.02, 0.15), BONE(`${recipe.id}r${L}`));
      const y0 = -b.forearm * 0.3, P = (y, z) => V(0, y, z);
      sheet(H, fore, 'sword-blade', [P(y0, 0.07), P(y0, -0.075), P(y0 - len * 0.72, -0.07), P(y0 - len * 0.78, 0.05)], 0.036, E);
      sheet(H, fore, 'sword-blade', [P(y0 - len * 0.78, 0.05), P(y0 - len * 0.71, -0.07), P(y0 - len, -0.045)], 0.03, E);
      sheet(H, fore, 'sword-ridge', [P(y0, 0.03), P(y0, 0.0), P(y0 - len * 0.7, 0.0), P(y0 - len * 0.7, 0.025)], 0.056, BONE(`${recipe.id}g${L}`));
    });
  },
  /** Reaper: scythes for hands, folded like a mantis's. */
  scytheArms(H) {
    const { b, arms, recipe } = H, k = recipe.scythe ?? 1;
    H.remove((n) => /^(finger|palm)\./.test(n));
    two((L) => {
      const hand = arms[L].hand, E = (ctx, x, y, w, h, side) => { bone(ctx, x, y, w, h, rng(`${recipe.id}|sc${L}${side}`)); fill(ctx, x, y, w, Math.max(1, h * 0.12), 0xf4eeda); };
      H.add(hand, 'scythe-knuckle', C(0.12, -0.09, 0.03, 0.14), BONE(`${recipe.id}k${L}`));
      // The blade: out from the wrist, curving over and down in four pieces.
      const mid = [[-0.02, 0], [-0.2, -0.07], [-0.4, -0.02], [-0.6, 0.14], [-0.74, 0.34]].map(([y, z]) => V(0, y * k, z * k)), wide = [0.075, 0.08, 0.07, 0.05, 0.004];
      for (let i = 0; i < 4; i++) { const n = (q) => { const d = mid[Math.min(4, q + 1)].clone().sub(mid[Math.max(0, q - 1)]).normalize(); return V(0, -d.z, d.y).multiplyScalar(wide[q] * k); }; sheet(H, hand, 'scythe', [mid[i].clone().add(n(i)), mid[i].clone().sub(n(i)), mid[i + 1].clone().sub(n(i + 1)), mid[i + 1].clone().add(n(i + 1))], 0.03, E); }
      for (let i = 0; i < 3; i++) stick(H, hand, 'barb', mid[i + 1].clone(), mid[i + 1].clone().add(V(0, -0.02 * i, 0.12 * k)), 0.018, 0.003, BONE(`b${i}`));
      void b;
    });
  },
  /** A thick mask of bone over the face; `recipe.mask`: { gaps: jaw slits, eyes, brow, color, goo } */
  boneMask(H) {
    const { head, hs, recipe } = H, o = recipe.mask ?? {}, f = -hs / 2;
    H.add(head, 'bone-mask', B(-hs * 0.56, hs * 0.0, f - 0.045, hs * 0.56, hs * 1.08, f + 0.02), (ctx, x, y, w, h, side) => {
      bone(ctx, x, y, w, h, rng(`${recipe.id}|mask|${side}`));
      if (side !== 'front') return;
      for (const s of [-1, 1]) { fill(ctx, x + w * (0.5 + s * 0.2) - w * 0.11, y + h * 0.42, w * 0.22, h * (o.slit ? 0.07 : 0.13), 0x0c0808); if (o.eye) fill(ctx, x + w * (0.5 + s * 0.2) - w * 0.04, y + h * 0.445, w * 0.08, h * 0.045, o.eye); }
      if (o.gaps) for (let i = 0; i < 6; i++) fill(ctx, x + w * (0.17 + i * 0.115), y + h * 0.7, w * 0.05, h * (0.14 + (i % 2) * 0.07), 0x120a0a);
      if (o.goo) for (const s of [-1, 1]) { fill(ctx, x + w * (0.5 + s * 0.2) - w * 0.07, y + h * 0.5, w * 0.08, h * 0.32, 0x141014); fill(ctx, x + w * (0.5 + s * 0.2) + w * 0.03, y + h * 0.5, w * 0.04, h * 0.2, 0x141014); }
    });
    H.add(head, 'brow-ridge', B(-hs * 0.58, hs * 0.66, f - 0.075, hs * 0.58, hs * 0.78, f - 0.03), BONE(`${recipe.id}br`));
    for (const s of [-1, 1]) H.add(head, 'cheek-plate', B(s > 0 ? hs * 0.46 : -hs * 0.6, hs * 0.02, f - 0.02, s > 0 ? hs * 0.6 : -hs * 0.46, hs * 0.62, hs * 0.18), BONE(`${recipe.id}ch${s}`));
  },
  /** A thickened skull: extra plates of bone on the crown, brow and back. */
  thickSkull(H) {
    const { head, hs, recipe } = H, P = (k) => BONE(`${recipe.id}ts${k}`);
    H.add(head, 'skull-crown', B(-hs * 0.58, hs * 0.72, -hs * 0.52, hs * 0.58, hs * 1.16, hs * 0.58), P(1));
    H.add(head, 'skull-crown', B(-hs * 0.4, hs * 1.14, -hs * 0.36, hs * 0.4, hs * 1.26, hs * 0.42), P(2));
    H.add(head, 'skull-brow', B(-hs * 0.6, hs * 0.66, -hs * 0.62, hs * 0.6, hs * 0.82, -hs * 0.42), P(3));
  },
  /** Bone plates grown through the skin, jagged; `recipe.plates`: { n, size, glow (colour in the cracks) }. */
  jaggedPlates(H) {
    const { recipe } = H, o = recipe.plates ?? {}, sz = (o.size ?? 0.09) * big(H);
    scatter(H, { key: 'jag', where: /^(torso|upper_arm|forearm|thigh|shin|hand)/, sides: ['front', 'back', 'left', 'right'], n: o.n ?? 40, gap: sz * 1.05, edge: 0.08 }, (parent, at, n, r) => {
      const u = V(0, 1, 0), s = u.clone().cross(n), a = r() * 0.8 - 0.4, c = at.clone().addScaledVector(n, 0.016), q = [];
      for (const [p, k] of [[-0.9, -0.7], [0.8, -1], [1, 0.8], [-0.7, 1.15]]) { const P = p * sz * 0.6, Q = k * sz * 0.7; q.push(c.clone().addScaledVector(s, P * Math.cos(a) - Q * Math.sin(a)).addScaledVector(u, P * Math.sin(a) + Q * Math.cos(a)).addScaledVector(n, k > 0 ? 0.004 : 0.028)); }
      sheet(H, parent, 'jag-plate', q, 0.028, BONE(`${recipe.id}${a}`));
    });
    if (o.glow) {
      // The flesh between the plates glows.
      const seen = new Set();
      scatter(H, { key: 'glow', where: /^(torso|upper_arm|forearm|thigh|shin)/, sides: ['front', 'back', 'left', 'right'], n: 26, gap: 0.09 }, (parent, at, n, r) => { const u = V(0, 1, 0), s = u.clone().cross(n), a = r() * 3; stick(H, parent, 'glow-crack', at.clone().addScaledVector(s, -0.04 * Math.cos(a)).addScaledVector(u, -0.05 * Math.sin(a)), at.clone().addScaledVector(s, 0.04 * Math.cos(a)).addScaledVector(u, 0.05 * Math.sin(a)), 0.007, 0.004, PLAIN(o.glow), { glow: true }); });
      void seen;
    }
  },
  /**
   * Skeletal juggernaut: the giant's body under overlapping plates of bone, forearms grown into
   * heavy pointed limbs it drags behind.
   */
  juggernaut(H) {
    const { b, body, legH, torsoTop, arms, legs, head, hs, recipe } = H, w = b.torsoW / 2, d = b.torsoD / 2, P = (k) => BONE(`${recipe.id}|j${k}`);
    // Rows of shingled plates on the front and back.
    for (let row = 0; row < 4; row++) for (let i = 0; i < 4; i++) {
      const y1 = torsoTop - 0.02 - row * b.torsoH * 0.235, y0 = y1 - b.torsoH * 0.3, x0 = -w * 1.02 + i * w * 0.51 + (row % 2 ? 0.05 : -0.03), x1 = x0 + w * 0.53, o = 0.05 + ((row * 7 + i * 5) % 4) * 0.018;
      if (y0 < legH - 0.1) continue;
      sheet(H, body, 'jug-plate', [V(x0, y0, -d - o - 0.05), V(x1, y0 + 0.03, -d - o - 0.05), V(x1, y1, -d - 0.01), V(x0, y1 - 0.02, -d - 0.01)], 0.07, P(`f${row}${i}`));
      sheet(H, body, 'jug-plate', [V(x1, y0, d + o + 0.05), V(x0, y0 + 0.03, d + o + 0.05), V(x0, y1, d + 0.01), V(x1, y1 - 0.02, d + 0.01)], 0.07, P(`b${row}${i}`));
    }
    two((L, s) => {
      H.add(body, 'jug-side', B(s > 0 ? w - 0.02 : -w - 0.08, legH + 0.05, -d * 0.8, s > 0 ? w + 0.08 : -w + 0.02, legH + b.torsoH * 0.5, d * 0.8), P(`s${s}`));
      for (let i = 0; i < 3; i++) { const o = 1.5 - i * 0.1, y = 0.12 - i * 0.2; H.add(arms[L].upper, 'jug-limb-pauldron', C(b.armW * o, y - 0.24, y, b.armD * o), P(`p${L}${i}`)); }
      stick(H, arms[L].upper, 'jug-spike', V(s * 0.1, 0.08, 0), V(s * 0.3, 0.55, 0.12), 0.1, 0.01, P(`k${L}`));
      stick(H, arms[L].upper, 'jug-spike', V(s * 0.2, 0.0, 0.1), V(s * 0.55, 0.3, 0.2), 0.08, 0.01, P(`m${L}`));
      H.remove((n) => n === `hand.${L}` || n === `forearm.${L}`);
      H.add(arms[L].fore, 'jug-limb', C(b.armW * 1.2, -b.forearm * 0.7, 0.08, b.armD * 1.2), P(`e${L}`));
      stick(H, arms[L].fore, 'jug-limb', V(0, -b.forearm * 0.55, 0), V(0, -b.forearm - 0.55, 0.05), b.armW * 0.56, 0.02, P(`g${L}`));
      stick(H, arms[L].fore, 'jug-limb', V(0, -0.1, b.armD * 0.5), V(0, -b.forearm * 0.9, b.armD * 1.1), 0.09, 0.01, P(`h${L}`));
      H.add(legs[L].thigh, 'jug-limb-greave', C(b.legW * 1.24, -b.thigh * 0.85, -0.05, b.legD * 1.24), P(`t${L}`));
      H.add(legs[L].shin, 'jug-limb-greave', C(b.legW * 1.3, -b.shin * 0.92, 0.04, b.legD * 1.26), P(`u${L}`));
      H.add(legs[L].shin, 'jug-knee', B(-b.legW * 0.4, -0.14, -b.legD * 0.85, b.legW * 0.4, 0.14, -b.legD * 0.5), P(`v${L}`));
    });
    for (let i = 0; i < 4; i++) stick(H, body, 'jug-spine', V((i % 2 ? 0.12 : -0.12), torsoTop - 0.05 - i * 0.24, d), V((i % 2 ? 0.2 : -0.2), torsoTop + 0.18 - i * 0.22, d + 0.42), 0.09, 0.01, P(`z${i}`));
    H.add(head, 'jug-brow', B(-hs * 0.6, hs * 0.66, -hs * 0.62, hs * 0.6, hs * 1.14, hs * 0.55), P('q'));
    H.add(head, 'jug-crest', B(-hs * 0.16, hs * 1.1, -hs * 0.5, hs * 0.16, hs * 1.3, hs * 0.5), P('r'));
  },
  /** Mantle of bone for a lich: a crown of spines, high shoulder blades, a tattered dark robe under it. */
  lichMantle(H) {
    const { b, body, torsoTop, legH, head, hs, arms, recipe } = H, d = b.torsoD / 2, w = b.torsoW / 2, P = (k) => BONE(`${recipe.id}|l${k}`);
    for (let i = 0; i < 9; i++) { const a = Math.PI * (0.02 + i * 0.12), c = V(Math.cos(a), 0, Math.sin(a) * 0.9), p = V(0, hs * 0.96, 0).addScaledVector(c, hs * 0.5); stick(H, head, 'crown-spine', p, p.clone().add(V(c.x * 0.05, hs * (0.42 + (i % 2) * 0.24), c.z * 0.07)), hs * 0.085, hs * 0.015, P(`c${i}`)); }
    two((L, s) => { for (let i = 0; i < 3; i++) stick(H, arms[L].upper, 'mantle-spine', V(s * 0.0, 0.02, -0.05 + i * 0.06), V(s * (0.1 + i * 0.03), 0.24 + i * 0.05, 0.0 + i * 0.1), 0.036, 0.004, P(`m${L}${i}`)); });
    const cloth = (key) => (ctx, x, y, ww, hh, side) => { rough(0x24202a, `${recipe.id}|robe${key}`, 0.2)(ctx, x, y, ww, hh, side); };
    const r = rng(`${recipe.id}|robe`);
    for (let i = 0; i < 7; i++) { const x = -w * 1.05 + i * w * 0.35, len = 0.45 + r() * 0.22; H.add(body, 'robe-strip', B(x - w * 0.17, legH + 0.04 - len, d * 0.62, x + w * 0.17, legH + 0.05, d * 0.62 + 0.02), cloth(`b${i}`)); if (Math.abs(x) > w * 0.5) H.add(body, 'robe-strip', B(x - w * 0.17, legH + 0.06 - len * 0.9, -d - 0.02, x + w * 0.17, legH + 0.05, -d), cloth(`f${i}`)); }
    H.add(body, 'robe-back', B(-w * 1.05, legH + 0.03, d * 0.62, w * 1.05, torsoTop + 0.02, d * 0.62 + 0.025), cloth('k'));
  },
  // ── Wings ────────────────────────────────────────────────────────────────────────────────
  /** Bat wings: the arms stretched far beyond human limits, skin grown into a membrane between them, the fingers and the hips. */
  batWings(H) {
    const { b, body, legH, torsoTop, skin, recipe } = H, k = recipe.wing ?? 1, w = b.torsoW / 2, web = shade(skin, 0.86), up = recipe.wingUp ?? 0;
    H.remove((n) => ARM.test(n) || /^(muscle|split-arm)/.test(n));
    const M = (key) => (ctx, x, y, ww, hh, side) => { fill(ctx, x, y, ww, hh, web); const r = rng(`${recipe.id}|w${key}${side}`); blobs(ctx, x, y, ww, hh, shade(web, 0.86), 4, Math.min(ww, hh) * 0.16, r); veins(ctx, x, y, ww, hh, 0x7a3a40, 4, r); };
    two((L, s) => {
      const S = V(s * w * 0.95, torsoTop - 0.05, 0.02), E = V(s * (w + 0.46 * k), torsoTop + (0.06 + up * 0.3) * k, 0.12), W = V(s * (w + 0.82 * k), torsoTop + (0.34 + up * 0.35) * k, 0.02), P = flesh(skin, `${recipe.id}|wa${L}`, 1, 1);
      const hip = V(s * w * 0.9, legH + 0.1, 0.06), tips = [V(s * (w + 1.42 * k), torsoTop + (0.02 + up * 0.5) * k, 0.1), V(s * (w + 1.2 * k), torsoTop - 0.52 * k + up * 0.3, 0.16), V(s * (w + 0.72 * k), torsoTop - 0.82 * k + up * 0.2, 0.18)];
      chain(H, body, 'wing-arm', [S, E, W], b.armW * 0.55, b.armW * 0.34, P);
      const kn = tips.map((t, i) => W.clone().lerp(t, 0.5).add(V(s * 0.06, 0.05 - i * 0.02, -0.04)));
      tips.forEach((t, i) => chain(H, body, 'wing-finger', [W, kn[i], t], 0.026, 0.01, flesh(skin, `wf${L}${i}`, 0.95, 0)));
      chain(H, body, 'wing-thumb', [W, W.clone().add(V(s * 0.03, 0.08, -0.08)), W.clone().add(V(s * 0.02, 0.09, -0.16))], 0.022, 0.006, P);
      const q = (n, ...p) => sheet(H, body, 'membrane', p, 0.014, M(`${L}${n}`));
      for (let i = 0; i < 2; i++) { q(`a${i}`, W, kn[i], kn[i + 1]); q(`b${i}`, kn[i], tips[i], tips[i].clone().lerp(tips[i + 1], 0.5).lerp(W, 0.16), kn[i + 1]); q(`c${i}`, tips[i].clone().lerp(tips[i + 1], 0.5).lerp(W, 0.16), tips[i + 1], kn[i + 1]); }
      const low = tips[2].clone().lerp(hip, 0.5).add(V(0, 0.14 * k, 0));
      q('d', W, kn[2], E); q('e', E, kn[2], tips[2], low); q('f', E, low, hip, S);
    });
  },
  /** Thin rope-like muscles torn through taut skin (garghoul). */
  ropeMuscles(H) {
    const { recipe } = H;
    snakes(H, { key: 'rope', where: /^(torso|thigh|shin)/, n: 24, len: 0.3, t: 0.014, wild: 0.35, name: 'rope-muscle', paint: (k) => MEAT(`${recipe.id}${k}`) });
  },
  // ── Heads ────────────────────────────────────────────────────────────────────────────────
  /** A crocodile's snout: `recipe.snout`: { len, color, teeth: rows, scutes, open, drool }. */
  crocSnout(H) {
    const { head, hs, skin, recipe } = H, o = recipe.snout ?? {}, len = o.len ?? 0.3, c = o.color ?? skin, f = -hs / 2, w = hs * 0.4, open = o.open ?? 0.1;
    const P = (k) => (ctx, x, y, ww, hh, side) => { rough(c, `${recipe.id}|sn${k}`, 0.3, 0.8, 1.12)(ctx, x, y, ww, hh, side); };
    const maw = PLAIN(0x6a1c22), y0 = hs * 0.3;
    // Upper jaw, narrowing to a knob with nostrils; the lower jaw hanging open.
    const jaw = (y, h, drop, key) => { const a = V(0, y, f + 0.02), e = V(0, y - drop, f - len); const box = (p, hw, hh) => [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]].map(([i, j]) => p.clone().add(V(i, j, 0)));
      const A = box(a, w, h), E = box(e, w * 0.52, h * 0.62), faces = []; for (let k = 0; k < 4; k++) { const l = (k + 1) % 4; faces.push({ side: ['bottom', 'right', 'top', 'left'][k], p: [A[k], E[k], E[l], A[l]].reverse(), wm: len, hm: 2 * w }); }
      faces.push({ side: 'front', p: [...E].reverse(), wm: w, hm: h }); facets(H, head, `snout-${key}`, faces, key === 'gum' ? maw : P(key)); };
    const mid = y0 + hs * 0.02;
    jaw(mid + hs * 0.13, hs * 0.13, 0, 'top'); jaw(mid - hs * 0.11, hs * 0.075, open, 'low');
    H.add(head, 'snout-gum', B(-w * 0.8, mid - hs * 0.08, f - len * 0.35, w * 0.8, mid + hs * 0.05, f + 0.01), maw);
    H.add(head, 'nose-knob', B(-w * 0.45, mid + hs * 0.18, f - len - 0.005, w * 0.45, mid + hs * 0.29, f - len + 0.06), (ctx, x, y, ww, hh, side) => { P('n')(ctx, x, y, ww, hh, side); if (side === 'front' || side === 'top') { fill(ctx, x + ww * 0.15, y + hh * 0.3, ww * 0.22, hh * 0.4, 0x1a1210); fill(ctx, x + ww * 0.63, y + hh * 0.3, ww * 0.22, hh * 0.4, 0x1a1210); } });
    const n = o.teeth ?? 7;
    for (let i = 0; i < n; i++) for (const s of [-1, 1]) {
      const t = (i + 0.4) / n, x = s * w * (1 - t * 0.48) * 1.0, z = f - len * t, l = hs * (0.1 + (i % 2) * 0.05);
      stick(H, head, 'croc-tooth', V(x, mid + hs * 0.03, z), V(x + s * 0.008, mid + hs * 0.03 - l, z), 0.012, 0.002, TOOTH);
      stick(H, head, 'croc-tooth', V(x * 0.93, mid - hs * 0.05 - open * t, z), V(x * 0.96, mid - hs * 0.05 - open * t + l * 0.95, z), 0.011, 0.002, TOOTH);
      if (o.rows) stick(H, head, 'croc-tooth', V(x * 1.02, mid + hs * 0.08, z - 0.02), V(x * 1.14, mid - hs * 0.06, z - 0.02), 0.01, 0.002, TOOTH);
    }
    for (const s of [-1, 1]) stick(H, head, 'croc-tooth', V(s * w * 0.35, mid + hs * 0.02, f - len + 0.01), V(s * w * 0.36, mid - hs * 0.14, f - len + 0.005), 0.012, 0.002, TOOTH);
    if (o.scutes) for (let i = 0; i < 6; i++) for (const s of [-1, 1]) stick(H, i < 3 ? head : H.body, 'scute', i < 3 ? V(s * hs * 0.2, hs * 1.0, hs * (-0.2 + i * 0.25)) : V(s * 0.08, H.torsoTop - 0.05 - (i - 3) * 0.15, H.b.torsoD / 2), i < 3 ? V(s * hs * 0.2, hs * 1.14, hs * (-0.1 + i * 0.25)) : V(s * 0.09, H.torsoTop - 0.02 - (i - 3) * 0.15, H.b.torsoD / 2 + 0.06), 0.03, 0.008, P(`sc${i}`));
    if (o.drool) for (const x of [-0.05, 0.02, 0.06]) H.add(head, 'drool', B(x - 0.007, mid - hs * 0.2 - open - 0.1 - Math.abs(x), f - len * 0.7, x + 0.007, mid - hs * 0.12 - open * 0.6, f - len * 0.7 + 0.014), PLAIN(0xb8c8a0));
  },
  /** No head: ragged neck, black feelers six feet long waving from it (each on a node: FX feelers). */
  neckFeelers(H) {
    const { b, body, torsoTop, recipe, fx, skin } = H, ooze = ringed(0x17131b, 'feel', 5), top = torsoTop + b.neck;
    H.remove((n) => /^(head|hair|neck)/.test(n));
    H.add(body, 'neck-stump', C(0.2, torsoTop - 0.02, top + 0.07, 0.19), flesh(skin, `${recipe.id}|stump`, 0.95, 0));
    H.add(body, 'neck-ooze', C(0.16, top + 0.05, top + 0.1, 0.15), rough(0x17131b, 'ooze', 0.3, 0.6, 1.8));
    for (const [x, z] of [[-0.1, -0.09], [0.07, -0.095], [0.1, 0.02]]) H.add(body, 'ooze-run', B(x - 0.018, torsoTop - 0.2 + x, z - 0.02, x + 0.018, top + 0.06, z + 0.012), PLAIN(0x17131b));
    H.wisps = [];
    const plans = [[[-0.16, 0.36, -0.2], [-0.5, 0.62, -0.42], [-0.72, 0.5, -0.8], [-0.95, 0.66, -1.05]], [[0.14, 0.42, -0.1], [0.36, 0.82, -0.3], [0.7, 0.92, -0.42], [0.95, 0.76, -0.7]], [[0.02, 0.4, -0.18], [0.12, 0.62, -0.6], [-0.06, 0.6, -1.0], [0.1, 0.78, -1.35]], [[-0.1, 0.44, 0.12], [-0.34, 0.86, 0.3], [-0.7, 0.98, 0.32], [-0.98, 0.8, 0.12]], [[0.1, 0.36, 0.14], [0.42, 0.56, 0.42], [0.78, 0.5, 0.5], [1.05, 0.62, 0.3]]];
    for (const plan of plans) { const n = fx.node(body, 'feeler', V(0, top + 0.06, 0)); chain(H, n, 'feeler', [V(0, -0.02, 0), ...plan.map((q) => V(...q))], 0.042, 0.01, ooze); H.wisps.push(n); }
  },
  /** Listener: the ruined head patched with grey goo, scraps of face round it, enormous human ears. */
  gooHead(H) {
    const { head, hs, skin, recipe } = H, f = -hs / 2, goo = rough(0x8f9296, `${recipe.id}|goo`, 0.35, 0.82, 1.22);
    H.add(head, 'goo', B(-hs * 0.42, hs * 0.12, f - 0.03, hs * 0.46, hs * 0.92, f + 0.03), (ctx, x, y, w, h, side) => { goo(ctx, x, y, w, h, side); if (side === 'front') { fill(ctx, x + w * 0.16, y + h * 0.4, w * 0.24, h * 0.04, 0x141416); fill(ctx, x + w * 0.6, y + h * 0.43, w * 0.2, h * 0.035, 0x141416); } });
    H.add(head, 'goo', B(-hs * 0.2, hs * 0.85, -hs * 0.4, hs * 0.55, hs * 1.1, hs * 0.3), goo); H.add(head, 'goo', B(hs * 0.3, hs * 0.5, -hs * 0.3, hs * 0.58, hs * 1.0, hs * 0.2), goo);
    for (const [x, y, w, h] of [[-0.48, 0.55, 0.28, 0.36], [0.22, 0.05, 0.28, 0.24], [-0.4, 0.02, 0.36, 0.2]]) H.add(head, 'face-scrap', B(hs * x, hs * y, f - 0.045, hs * (x + w), hs * (y + h), f + 0.01), flesh(skin, `scrap${x}`, 1, 0));
    H.add(head, 'lip-scrap', B(-hs * 0.24, hs * 0.2, f - 0.05, hs * 0.18, hs * 0.27, f), PLAIN(0x7a4a48));
    GEAR.hugeEars(H);
  },
  /** Human ears several sizes too large; `recipe.ears`: { k, droop }. */
  hugeEars(H) {
    const { head, hs, skin, recipe } = H, o = recipe.ears ?? {}, k = (o.k ?? 1) * hs, d = o.droop ?? 0;
    for (const s of [-1, 1]) {
      const root = V(s * hs * 0.5, hs * 0.5, 0), Q = (x, y, z = 0) => root.clone().add(V(s * (x * (1 - d * 0.5)) * k, (y - d * (0.35 + x * 0.9)) * k, z * k)), P = (hex) => (ctx, x, y, w, h) => { fill(ctx, x, y, w, h, hex); blobs(ctx, x, y, w, h, shade(hex, 0.88), 3, Math.min(w, h) * 0.2, rng(`${recipe.id}|ear${w}`)); };
      sheet(H, head, 'big-ear', [Q(0, -0.42, 0.02), Q(0.38, -0.34, 0.12), Q(0.46, 0.2, 0.18), Q(0, 0.34, 0.02)], 0.035, P(shade(skin, 0.94)));
      sheet(H, head, 'big-ear', [Q(0, 0.3, 0.02), Q(0.46, 0.16, 0.18), Q(0.4, 0.62, 0.2), Q(0.1, 0.66, 0.1)], 0.035, P(shade(skin, 0.94)));
      sheet(H, head, 'ear-lobe', [Q(0, -0.4, 0.02), Q(0.02, -0.66, 0.04), Q(0.26, -0.64, 0.1), Q(0.36, -0.32, 0.12)], 0.045, P(skin));
      sheet(H, head, 'ear-bowl', [Q(0.06, -0.22, -0.04), Q(0.3, -0.16, 0.05), Q(0.32, 0.38, 0.1), Q(0.08, 0.36, 0)], 0.02, P(shade(skin, 0.62)));
      const rim = [Q(0.02, 0.6, 0.06), Q(0.26, 0.72, 0.13), Q(0.46, 0.5, 0.17), Q(0.5, 0.1, 0.16), Q(0.42, -0.34, 0.11)];
      chain(H, head, 'ear-rim', rim, k * 0.05, k * 0.045, P(shade(skin, 1.05)));
    }
  },
  /** Skull zombie: a great grey skull built of bone fragments set in goo, lidless human eyes, jagged teeth. */
  boneSkull(H) {
    const { head, hs, recipe } = H, r = rng(`${recipe.id}|bsk`), f = -hs / 2;
    H.remove((n) => n === 'head');
    const grey = rough(0x4c4a50, 'skgoo', 0.3, 0.7, 1.4);
    H.add(head, 'head', B(-hs * 0.5, hs * 0.22, -hs * 0.46, hs * 0.5, hs * 1.08, hs * 0.5), grey);
    H.add(head, 'jaw', B(-hs * 0.4, -hs * 0.12, -hs * 0.46, hs * 0.4, hs * 0.1, hs * 0.1), grey);
    const frag = (at, n, s, key) => { const u = Math.abs(n.y) > 0.5 ? V(0, 0, 1) : V(0, 1, 0), t = u.clone().cross(n), a = r() * 1.4, q = []; for (const [p, k] of [[-1, -0.8], [0.7, -1], [1.1, 0.6], [-0.5, 1]]) q.push(at.clone().addScaledVector(t, (p * Math.cos(a) - k * Math.sin(a)) * s).addScaledVector(u, (p * Math.sin(a) + k * Math.cos(a)) * s).addScaledVector(n, 0.006)); sheet(H, head, 'skull-piece', q, 0.022, (ctx, x, y, w, h) => { fill(ctx, x, y, w, h, [0xa8a498, 0x96938a, 0xb8b4a6][Math.floor(r() * 3)]); fill(ctx, x + w * 0.3, y, 1, h, 0x6c685e); void key; }); };
    for (const [n, c, a, e] of [[V(0, 0, -1), V(0, hs * 0.86, -hs * 0.46), 0.42, 0.16], [V(0, 1, 0), V(0, hs * 1.08, 0), 0.4, 0.4], [V(1, 0, 0), V(hs * 0.5, hs * 0.66, 0), 0.38, 0.36], [V(-1, 0, 0), V(-hs * 0.5, hs * 0.66, 0), 0.38, 0.36], [V(0, 0, 1), V(0, hs * 0.66, hs * 0.5), 0.4, 0.34]]) for (let i = 0; i < 9; i++) { const p = c.clone(), u = (r() - 0.5) * 2 * a * hs, v = (r() - 0.5) * 2 * e * hs; if (n.z) p.add(V(u, v, 0)); else if (n.y) p.add(V(u, 0, v)); else p.add(V(0, v, u)); frag(p, n, hs * (0.1 + r() * 0.05), i); }
    for (const s of [-1, 1]) {
      H.add(head, 'socket', B(s * hs * 0.21 - hs * 0.17, hs * 0.42, f - 0.0, s * hs * 0.21 + hs * 0.17, hs * 0.74, f + 0.06), PLAIN(0x16121a));
      H.add(head, 'lidless-eye', B(s * hs * 0.21 - hs * 0.105, hs * 0.48, f - 0.02, s * hs * 0.21 + hs * 0.105, hs * 0.68, f + 0.03), (ctx, x, y, w, h, side) => { fill(ctx, x, y, w, h, 0xeeeae0); if (side === 'front') { fill(ctx, x + w * 0.3, y + h * 0.3, w * 0.4, h * 0.42, 0x5a7a9a); fill(ctx, x + w * 0.42, y + h * 0.4, w * 0.18, h * 0.2, 0x0a0a0a); fill(ctx, x, y + h * 0.15, w * 0.25, 1, 0xb03030); fill(ctx, x + w * 0.75, y + h * 0.8, w * 0.25, 1, 0xb03030); } });
      H.add(head, 'cheek', B(s * hs * 0.36 - hs * 0.12, hs * 0.26, f - 0.02, s * hs * 0.36 + hs * 0.12, hs * 0.4, f + 0.05), PLAIN(0xa8a498));
    }
    H.add(head, 'nose-hole', B(-hs * 0.06, hs * 0.3, f - 0.006 + hs * 0.04, hs * 0.06, hs * 0.44, f + 0.06), PLAIN(0x16121a));
    for (let i = 0; i < 7; i++) { const x = hs * (-0.33 + i * 0.11); stick(H, head, 'jag-tooth', V(x, hs * 0.24, f + 0.03), V(x + (r() - 0.5) * 0.02, hs * (0.1 - r() * 0.06), f + 0.015), 0.016, 0.004, TOOTH); stick(H, head, 'jag-tooth', V(x + hs * 0.05, hs * 0.08, f + 0.03), V(x + hs * 0.05, hs * (0.2 + r() * 0.07), f + 0.02), 0.015, 0.003, TOOTH); }
    GEAR.hugeEars(H);
  },
  /** Ocular: a head filled to the brim with eyes, half of them rolling (jittering), half staring at you. */
  manyEyes(H) {
    const { head, hs, skin, recipe, fx } = H, r = rng(`${recipe.id}|eyes`); H.swarm = [];
    const eye = (stare, col, dx, dy) => (ctx, x, y, w, h, side) => { fill(ctx, x, y, w, h, 0xeeeade); fill(ctx, x, y + h * 0.86, w, h * 0.14, 0xc8b0a8); if (side === 'bottom') return; const a = stare ? 0.3 : 0.3 + dx, b = stare ? 0.3 : 0.3 + dy; fill(ctx, x + w * a, y + h * b, w * 0.42, h * 0.42, col); fill(ctx, x + w * (a + 0.12), y + h * (b + 0.12), w * 0.18, h * 0.18, 0x0a0a0a); if (!stare) fill(ctx, x + w * 0.05, y + h * 0.1, w * 0.2, 1, 0xb84040); };
    const put = [];
    for (const [side, n, cnt] of [['front', V(0, 0, -1), 19], ['left', V(-1, 0, 0), 10], ['right', V(1, 0, 0), 10], ['top', V(0, 1, 0), 9]]) for (let i = 0, t = 0; i < cnt && t < 400; t++) {
      const s = hs * (0.13 + r() * 0.12), u = (r() - 0.5) * (hs - s * 0.7), v = (r() - 0.5) * (hs - s * 0.7), p = side === 'front' ? V(u, hs * 0.5 + v, -hs * 0.5) : side === 'top' ? V(u, hs, v) : V(n.x * hs * 0.5, hs * 0.5 + v, u);
      if (put.some((q) => q.p.distanceTo(p) < (q.s + s) * 0.52)) continue;
      put.push({ p, s }); i++;
      const stare = i % 2 === 0, node = stare ? head : fx.node(head, 'eye', p), c = stare ? p : V(0, 0, 0), h = s / 2;
      H.add(stare ? head : node, 'eyeball', B(c.x - h, c.y - h, c.z - h, c.x + h, c.y + h, c.z + h), eye(stare, [0x4a6a8a, 0x5a4a2a, 0x4a7a4a, 0x6a5a5a][Math.floor(r() * 4)], (r() - 0.5) * 0.5, (r() - 0.5) * 0.5), { ppm: 300 });
      H.add(head, 'eye-lid', B(p.x - h * 1.16 - Math.abs(n.x) * 0, p.y - h * 1.16, p.z - h * 1.16, p.x + h * 1.16, p.y - h * 0.86, p.z + h * 1.16), PLAIN(shade(skin, 0.72)));
      if (!stare) H.swarm.push(node);
    }
  },
  /** Teeth: a wide mouth full of sharp teeth; `recipe.fangs`: { color, n, len, wide, y, gum } */
  fangs(H) {
    const { head, hs, recipe } = H, o = recipe.fangs ?? {}, f = -hs / 2, n = o.n ?? 8, w = hs * (o.wide ?? 0.38), y = hs * (o.y ?? 0.22), len = hs * (o.len ?? 0.16), c = o.color ?? 0xe6dec6, P = (ctx, x, yy, ww, hh) => { fill(ctx, x, yy, ww, hh, c); fill(ctx, x, yy + hh * 0.7, ww, hh * 0.3, shade(c, 0.78)); };
    H.add(head, 'maw', B(-w, y - len * 0.85, f - 0.008, w, y + len * 0.85, f + 0.02), PLAIN(o.gum ?? 0x2a0a0e));
    for (let i = 0; i < n; i++) { const x = -w * 0.92 + (i * w * 1.84) / (n - 1), l = len * (1 + (i % 2) * 0.35); stick(H, head, 'fang', V(x, y + len * 0.85, f - 0.012), V(x, y + len * 0.85 - l * 1.1, f - 0.022), Math.min(0.016, w / n * 0.9), 0.002, P); stick(H, head, 'fang', V(x + w / n, y - len * 0.85, f - 0.012), V(x + w / n, y - len * 0.85 + l, f - 0.022), Math.min(0.015, w / n * 0.9), 0.002, P); }
  },
  // ── Skin and flesh ───────────────────────────────────────────────────────────────────────
  /** Pink flesh snaking over the body, knitting its wounds. `recipe.weave`: { n, color, t, where } */
  fleshWeave(H) {
    const o = H.recipe.weave ?? {}, c = o.color ?? 0xd88a92;
    snakes(H, { key: 'weave', where: o.where ?? /^(torso|upper_arm|forearm|thigh|shin|hand|head)/, n: o.n ?? 34, len: o.len ?? 0.34, t: o.t ?? 0.019, name: 'pink-flesh', paint: (k) => (ctx, x, y, w, h, side) => { fill(ctx, x, y, w, h, c); fill(ctx, x, y, Math.max(1, w * 0.3), h, shade(c, 1.18)); blobs(ctx, x, y, w, h, shade(c, 0.75), 1, w * 0.4, rng(`${k}${side}`)); } });
    H.swarm = [];
  },
  /** Raw muscle all over: every bare part repainted as moving red flesh, bundles standing out. */
  rawBody(H) {
    for (const bl of H.blocks) if (/^(torso|upper_arm|forearm|hand|thigh|shin|foot|neck|muscle|hump)/.test(bl.name)) bl.paint = MEAT(`${H.recipe.id}|${bl.name}`);
    const part = H.part; H.part = (n) => MEAT(n); void part;
    snakes(H, { key: 'raw', where: /^(torso|upper_arm|forearm|thigh|shin)/, n: H.recipe.raw ?? 30, len: 0.34, t: 0.024, wild: 0.7, name: 'muscle-cord', paint: (k) => (ctx, x, y, w, h) => { fill(ctx, x, y, w, h, 0xb04040); fill(ctx, x, y, Math.max(1, w * 0.3), h, 0xd06a62); fill(ctx, x + w * 0.7, y, w * 0.3, h, 0x7a2424); void k; } });
  },
  /** Fire-resistant fibres run through the flesh like roots, in yellow-tan cords and knots. */
  nomexFibres(H) {
    const o = H.recipe.fibres ?? {}, c = o.color ?? 0xb89a4a;
    snakes(H, { key: 'nomex', where: /^(torso|upper_arm|forearm|thigh|shin|hump|muscle)/, n: o.n ?? 36, len: 0.42, t: o.t ?? 0.016, wild: 0.8, name: 'fibre', paint: (k) => (ctx, x, y, w, h) => { fill(ctx, x, y, w, h, c); for (let j = 0; j < h; j += 3) fill(ctx, x, y + j, w, 1, shade(c, 0.72)); void k; } });
    if (o.knots) scatter(H, { key: 'knots', where: /^(torso|upper_arm|forearm|thigh|hump)/, sides: ['front', 'back', 'left', 'right'], n: o.knots, gap: 0.12 }, (parent, at, n, r) => { const s = 0.035 + r() * 0.03; H.add(parent, 'knot', B(at.x - s, at.y - s, at.z - s, at.x + s, at.y + s, at.z + s), rough(c, `kn${s}`, 0.4, 0.7)); });
  },
  /** Loose sheets of a torn garment or shed shell standing off the body: `recipe.shell`: { color, stripe }. */
  moltShell(H) {
    const { b, body, legH, torsoTop, arms, legs, recipe } = H, o = recipe.shell ?? {}, c = o.color ?? 0x8a7440, w = b.torsoW / 2, d = b.torsoD / 2;
    const P = (k) => (ctx, x, y, ww, hh, side) => { rough(c, `${recipe.id}|m${k}`, 0.25, 0.75)(ctx, x, y, ww, hh, side); band(ctx, x, y, ww, hh, 0xc8c8c0, 0.55, 0.16); band(ctx, x, y, ww, hh, o.stripe ?? 0xd8d020, 0.59, 0.08); };
    // Curled plates on the back, open at the seams, the collar standing up.
    for (const [x0, x1, y0, y1, k] of [[-1.05, -0.12, 0.5, 0.98, 1], [0.12, 1.05, 0.46, 1.0, 2], [-0.95, 0.0, 0.06, 0.52, 3], [0.15, 1.0, 0.02, 0.5, 4]]) sheet(H, body, 'molt', [V(w * x1, legH + b.torsoH * y0, d + 0.075), V(w * x0, legH + b.torsoH * y0, d + 0.055), V(w * x0, legH + b.torsoH * y1, d + 0.012), V(w * x1, legH + b.torsoH * y1, d + 0.012)], 0.024, P(k));
    two((L, s) => {
      sheet(H, body, 'molt', [V(s * w * 1.06, legH + b.torsoH * 0.1, -d * 1.3), V(s * w * 1.16, legH + b.torsoH * 0.12, d), V(s * w * 1.02, torsoTop - 0.02, d), V(s * w * 1.02, torsoTop - 0.02, -d)], 0.022, P(`s${s}`));
      H.add(arms[L].upper, 'molt-sleeve', C(b.armW * 1.36, -b.upperArm * 0.62, 0.03, b.armD * 1.36), P(`a${L}`));
      if (legs[L].shin) { H.add(legs[L].thigh, 'molt-leg', C(b.legW * 1.24, -b.thigh * 0.75, 0.01, b.legD * 1.24), P(`t${L}`)); if (o.shins) H.add(legs[L].shin, 'molt-leg', C(b.legW * 1.24, -b.shin * 0.8, -b.shin * 0.3, b.legD * 1.24), P(`u${L}`)); }
    });
    H.add(body, 'molt-collar', B(-0.17, torsoTop - 0.01, d * 0.4, 0.17, torsoTop + 0.13, d * 0.4 + 0.025), P('c'));
  },
  /** Clubs of congealed fibre and flesh on the ends of the hands. */
  fibreClubs(H) {
    const { b, arms, recipe } = H, c = recipe.fibres?.color ?? 0xb89a4a;
    H.remove((n) => /^hand\./.test(n));
    two((L) => { const h = arms[L].hand, P = (k) => (ctx, x, y, ww, hh, side) => { rough(mix(c, 0x7a3a2a, 0.35), `${recipe.id}|cl${k}`, 0.45, 0.7, 1.25)(ctx, x, y, ww, hh, side); }; const w = b.armW * 1.75; H.add(h, 'club', C(w * 0.8, -0.1, 0.05, w * 0.8), P(1)); H.add(h, 'club', C(w, -0.36, -0.08, w * 0.95), P(2)); H.add(h, 'club', C(w * 0.76, -0.42, -0.34, w * 0.74), P(3)); H.add(h, 'club-band', C(w * 1.04, -0.25, -0.2, w * 1.0), PLAIN(shade(c, 1.2))); });
  },
  /** Swollen chest over a wasted body, black ooze heaped at the open mouth (screecher). */
  bellowsChest(H) {
    const { b, body, legH, torsoTop, skin, recipe, fx } = H, w = b.torsoW / 2, d = b.torsoD / 2, n = fx.node(body, 'chest', V(0, legH + b.torsoH * 0.68, -d * 0.4)), P = (k) => (ctx, x, y, ww, hh, side) => { flesh(skin, `${recipe.id}|bc${k}`, 1.08, 0)(ctx, x, y, ww, hh, side); for (let i = 1; i < 5; i++) band(ctx, x, y, ww, hh, shade(skin, 0.8), i / 5, 0.03); };
    H.add(n, 'bellows', B(-w * 1.16, -b.torsoH * 0.24, -d * 1.1, w * 1.16, b.torsoH * 0.26, d * 1.3), P(1));
    H.add(n, 'bellows', B(-w * 0.86, -b.torsoH * 0.17, -d * 1.75, w * 0.86, b.torsoH * 0.2, -d * 1.05), P(2));
    H.sac = n;
  },
  /** Jet-black pustules, some burst, over a bloated body. `recipe.pustules`: { n, color, shine } */
  pustules(H) {
    const o = H.recipe.pustules ?? {}, c = o.color ?? 0x121016; H.cysts = [];
    scatter(H, { key: 'pust', where: /^(torso|belly|fat-roll|upper_arm|forearm|thigh|shin|head|lump)/, sides: ['front', 'back', 'left', 'right'], n: o.n ?? 26, gap: 0.09, edge: 0.08 }, (parent, at, n, r, name) => {
      if (name === 'head' && n.z < 0 && at.y > H.hs * 0.1 && at.y < H.hs * 0.7) return;
      const s = (o.size ?? 0.05) * (0.7 + r() * 0.9), g = H.fx.node(parent, 'pustule', at.clone());
      H.add(g, 'pustule', B(-s, -s, -s, s, s, s), (ctx, x, y, w, h) => { fill(ctx, x, y, w, h, c); fill(ctx, x + w * 0.2, y + h * 0.18, w * 0.25, h * 0.2, o.shine ?? 0x5a5666); });
      H.cysts.push(g);
    });
  },
  /** A skin worn like clothes: seams laced up the front and limbs, loose folds at the joints, black veins. */
  wornSkin(H) {
    const { b, body, legH, torsoTop, arms, legs, head, hs, skin, recipe } = H, d = b.torsoD / 2, dark = PLAIN(0x120e14), F = (k) => flesh(skin, `${recipe.id}|ws${k}`, 0.9, 0);
    // A gaping seam from the throat down: black underneath, stitches of its own skin across.
    H.add(body, 'seam', B(-0.028, legH + 0.08, -d - 0.008, 0.028, torsoTop, -d + 0.004), dark);
    for (let i = 0; i < 5; i++) stick(H, body, 'lace', V(-0.05, legH + 0.14 + i * 0.1, -d - 0.012), V(0.05, legH + 0.17 + i * 0.1, -d - 0.012), 0.008, 0.008, F(`l${i}`));
    for (const [node, w, dd, len] of [[arms.L.fore, b.armW, b.armD, b.forearm], [arms.R.fore, b.armW, b.armD, b.forearm], [legs.L.shin, b.legW, b.legD, b.shin], [legs.R.shin, b.legW, b.legD, b.shin]]) { H.add(node, 'skin-fold', C(w * 1.3, -len * 0.98, -len * 0.86, dd * 1.3), F('f')); H.add(node, 'skin-fold', C(w * 1.2, -len * 0.84, -len * 0.74, dd * 1.2), F('g')); }
    H.add(body, 'skin-fold', C(b.torsoW * 1.08, legH - 0.02, legH + 0.05, b.torsoD * 1.14), F('w')); H.add(head, 'skin-fold', B(-hs * 0.55, -hs * 0.1, -hs * 0.53, hs * 0.55, hs * 0.04, hs * 0.53), F('n'));
  },
  // ── Shadow, phase and light ──────────────────────────────────────────────────────────────
  /** Every surface sunk in darkness; `recipe.dark`: { k: how black, color, keepFace }. */
  darkness(H) {
    const o = H.recipe.dark ?? {}, k = o.k ?? 0.86, c = o.color ?? 0x0c0c12;
    coat(H, (ctx, x, y, w, h, side, bl) => { ctx.globalAlpha = o.keepFace && bl.name === 'head' && side === 'front' ? o.keepFace : k; fill(ctx, x, y, w, h, c); ctx.globalAlpha = 1; const r = rng(`${H.recipe.id}|dk|${bl.name}|${side}`); for (let i = 0; i < 2; i++) { ctx.globalAlpha = 0.5; fill(ctx, x + r() * w, y + r() * h * 0.6, Math.max(1, w * 0.03), h * 0.3, 0x3a3a50); ctx.globalAlpha = 1; } });
  },
  /** Rags of shadow streaming off the body, bigger than shadowWisps: long tatters at the back, shoulders and feet. */
  shadowTatters(H) {
    const { b, body, legH, torsoTop, arms, fx, recipe } = H, k = big(H), r = rng(`${recipe.id}|tat`), c = recipe.dark?.color ?? 0x101018, P = (ctx, x, y, w, h) => { fill(ctx, x, y, w, h, c); for (let i = 0; i < w; i += 3) fill(ctx, x + i, y, 1, h, shade(c, 1.6)); };
    H.wisps = [];
    const rag = (parent, at, d, len, t) => { const n = fx.node(parent, 'tatter', at), p = [V(0, 0, 0)], q = d.clone().normalize(); for (let i = 0; i < 4; i++) { q.add(V((r() - 0.5) * 0.7, 0.16, (r() - 0.5) * 0.7)).normalize(); p.push(p.at(-1).clone().addScaledVector(q, (len * k) / 4)); } chain(H, n, 'tatter', p, t * k, t * k * 0.12, P); H.wisps.push(n); };
    for (let i = 0; i < 9; i++) rag(body, V((r() - 0.5) * b.torsoW * 0.9, legH + b.torsoH * (0.15 + r() * 0.8), b.torsoD / 2 - 0.02), V((r() - 0.5) * 0.8, 0.3, 1), 0.35 + r() * 0.3, 0.045);
    two((L, s) => { rag(arms[L].upper, V(s * b.armW * 0.4, -0.04, 0), V(s, 0.8, 0.3), 0.32, 0.035); rag(arms[L].fore, V(0, -b.forearm * 0.5, b.armD / 2 - 0.01), V(s * 0.4, 0.2, 1), 0.3, 0.032); rag(body, V(s * b.torsoW * 0.3, legH * 0.35, b.legD / 2 - 0.02), V(s * 0.3, 0.1, 1), 0.35, 0.036); });
    rag(H.head, V(0, H.hs * 0.95, H.hs * 0.2), V(0.2, 1, 0.6), 0.3, 0.04);
    void torsoTop;
  },
  /** Faint copies of the body left and right of it (stuttering in and out: FX ghostJitter). */
  afterImages(H) { const o = H.recipe.ghost ?? {}; (o.at ?? [[0.13, 0.02, 0.06], [-0.16, 0, 0.1]]).forEach((at, i) => ghost(H, at, (o.colors ?? [0xd070d0, 0xf0e0ff])[i % 2], `ghost${i}`)); },
  /** Seen through a prism: the body cut in slices, shifted sideways, coloured fringes at the edges. */
  prism(H) {
    const r = rng(`${H.recipe.id}|prism`), memo = new Map(), S = 0.055;
    slices(H, /^(torso|head|upper_arm|forearm|hand|thigh|shin|vest|suit-|visor|helmet)/, 0.075, (i, name) => { const k = `${name.replace(/\..*/, '')}${i}`; if (!memo.has(k)) memo.set(k, [(r() - 0.5) * 2 * S, (r() - 0.5) * S]); return memo.get(k); }, (ctx, x, y, w, h, side, i) => {
      if (side === 'top' || side === 'bottom') return;
      const a = Math.max(2, w * 0.05); ctx.globalAlpha = 0.75; fill(ctx, x, y, a, h, [0xf04050, 0xf0a030, 0x50e070][i % 3]); fill(ctx, x + w - a, y, a, h, [0x40c0f0, 0x7060f0, 0xf050e0][i % 3]); ctx.globalAlpha = 1;
    });
  },
});

Object.assign(FX, {
  /** The feelers jerking at every sound. */
  feelers(H) { (H.wisps ?? []).forEach((n, i) => H.fx.jitter(n, { amount: 0.025, phase: i / H.wisps.length })); },
  /** The copies of a phased body shuddering out of step. */
  ghostJitter(H) { (H.ghosts ?? []).forEach((n) => H.fx.jitter(n, { amount: 0.03, phase: (+n.name.replace(/\D/g, '') % 7) / 7 })); },
  /** Thick black smoke pouring off the body and its wounds. */
  blackSmoke(H) { const k = big(H), { b, legH, torsoTop } = H; for (const [x, y, z, n] of [[0, torsoTop, 0.02, 3], [-b.torsoW * 0.35, legH + b.torsoH * 0.6, b.torsoD / 2, 2], [b.torsoW * 0.35, legH + b.torsoH * 0.3, -b.torsoD / 2, 2], [0, legH + b.torsoH * 0.5, b.torsoD / 2, 2]]) H.fx.puff(H.body, V(x, y, z), { color: H.recipe.smoke ?? 0x232226, size: 0.15 * k, rise: 0.55 * k, n, haze: true }); H.fx.puff(H.head, V(0, H.hs, 0), { color: H.recipe.smoke ?? 0x2a282c, size: 0.12 * k, rise: 0.5 * k, n: 2, haze: true }); },
  /** Saliva stringing from a snout. */
  drool(H) { const l = H.recipe.snout?.len ?? 0; H.fx.drip(H.head, V(0.03, H.hs * 0.1, -H.hs * 0.5 - l * 0.8), { color: H.recipe.droolColor ?? 0xc0d0a8, size: 0.028, drop: 0.5, n: 3 }); },
  /** Fluids running off the skin. */
  oozing(H) { const c = H.recipe.ooze ?? 0x141014; for (const L of ['L', 'R']) H.fx.drip(H.arms[L].fore, V(0, -H.b.forearm * 0.6, 0), { color: c, size: 0.028, drop: 0.35, n: 2 }); H.fx.drip(H.body, V(H.b.torsoW * 0.25, H.legH + H.b.torsoH * 0.4, -H.b.torsoD / 2 - 0.02), { color: c, size: 0.03, drop: 0.4, n: 2 }); },
  /** The rhythm beneath a cocoon: its bulges swelling in turn. */
  bulgePulse(H) { (H.bulges ?? []).forEach((n, i) => H.fx.pulse(n, { amount: 0.3, phase: i / H.bulges.length })); },
});

const quad = (turn) => (H) => {
  // On all fours with every joint at an angle of its own (`recipe.crab`: hips up, limbs splayed).
  const { body, head, arms, legs } = H, o = H.recipe.scramble ?? {}, wild = o.wild ?? 0;
  body.rotation.set(-(o.lean ?? 1.2), 0, wild * 0.12);
  head.rotation.set((o.lean ?? 1.2) * 0.86, wild * 0.3, wild * 0.5);
  for (const [L, s] of [['L', -1], ['R', 1]]) {
    const k = L === 'L' ? 1 : -1;
    arms[L].upper.rotation.set((o.lean ?? 1.2) + 0.25 + k * 0.28, 0, s * (0.55 + wild * 0.35 * (k > 0 ? 1 : 0))); arms[L].fore.rotation.set(k > 0 ? -0.35 : 0.2, 0, -s * 0.5);
    legs[L].thigh.rotation.set((o.lean ?? 1.2) + 1.15 - k * 0.3, 0, s * (0.5 + wild * 0.3)); if (legs[L].shin) legs[L].shin.rotation.set(-1.75 + k * 0.25, 0, -s * 0.3);
  }
  void turn; feet(H);
};
/** Put the hands and feet of a crawling body on the ground: each limb is stretched or raised to y = 0. */
function feet(H) {
  const { root, body, arms, legs, b } = H, of = (node) => { const s = new Set(); node.traverse((q) => s.add(q)); return H.blocks.filter((q) => s.has(q.parent) && !q.haze); };
  // The lowest point of a hand or foot with all that grows from it (claws, hooves).
  const cache = new Map(), pts = (node) => { if (!cache.has(node)) cache.set(node, of(node).map((q) => [q.parent, q.faces ? q.faces.flatMap((f) => f.p) : [0, 1, 2, 3, 4, 5, 6, 7].map((k) => V(k & 1 ? q.box.min.x : q.box.max.x, k & 2 ? q.box.min.y : q.box.max.y, k & 4 ? q.box.min.z : q.box.max.z))])); return cache.get(node); };
  const low = (node, y) => { root.updateMatrixWorld(true); let m = Infinity; for (const [g, list] of pts(node)) for (const p of list) m = Math.min(m, p.clone().applyMatrix4(g.matrixWorld).y); return Number.isFinite(m) ? m : node.localToWorld(V(0, y, 0)).y; };
  const all = [[arms.L.hand, arms.L.upper, -b.hand], [arms.R.hand, arms.R.upper, -b.hand], ...(legs.L.shin ? [[legs.L.shin, legs.L.thigh, -b.shin - b.foot], [legs.R.shin, legs.R.thigh, -b.shin - b.foot]] : [])];
  const ys = all.map(([n, , y]) => low(n, y)), mean = ys.reduce((a, q) => a + q, 0) / ys.length;
  body.position.y -= mean;
  // Swing each limb at its root until its end is on the ground.
  for (const [n, j, y] of all) for (let i = 0; i < 60; i++) { const e = low(n, y); if (Math.abs(e) < 0.006) break; const x = j.rotation.x; j.rotation.x = x + 0.02; const e2 = low(n, y), g = (e2 - e) / 0.02; j.rotation.x = x - THREE.MathUtils.clamp(e / (Math.abs(g) < 0.05 ? 0.05 * Math.sign(g || 1) : g), -0.12, 0.12); }
}
POSES.scramble = quad();
/** Floating: the body lifted, legs trailing, only the toes on the ground. */
POSES.float = (H) => { const { body, head, arms, legs } = H; for (const [L, s] of [['L', -1], ['R', 1]]) { arms[L].upper.rotation.set(0.2, 0, s * 0.18); arms[L].fore.rotation.x = 0.35; legs[L].thigh.rotation.set(-0.12, 0, s * 0.02); legs[L].shin.rotation.x = L === 'L' ? -0.35 : -0.22; } head.rotation.set(-0.25, 0, 0.12); body.position.y = 0; const f = H.blocks.filter((q) => /^foot\./.test(q.name)); for (const q of f) { const b = H.b, y = -b.shin; q.box.copy(B(-b.legW * 0.42, y - b.footD * 0.85, -b.legD * 0.1, b.legW * 0.42, y, b.legD * 0.4)); } stanceGround(H); };
function stanceGround(H) { H.recipe.stance ??= undefined; H.root.updateMatrixWorld(true); let low = Infinity; for (const bl of H.blocks) if (!/^fx_/.test(bl.parent.name)) low = Math.min(low, bl.box.clone().applyMatrix4(bl.parent.matrixWorld).min.y); H.body.position.y -= low; }
/** Arms out to the sides, elbows and wrists bent backwards, the body curved sideways (a boneless stretch). */
POSES.boneless = (H) => { const { body, head, arms, legs } = H; body.rotation.set(0.1, 0, 0.2); head.rotation.set(-0.1, 0.5, -0.75); arms.L.upper.rotation.set(0.3, 0, -2.5); arms.L.fore.rotation.set(-0.9, 0, 0.9); arms.R.upper.rotation.set(-0.5, 0, 1.1); arms.R.fore.rotation.set(0.4, 0, -1.7); legs.L.thigh.rotation.set(0.3, 0, -0.3); legs.L.shin.rotation.set(0.35, 0, 0.35); legs.R.thigh.rotation.set(-0.25, 0, -0.12); stanceGround(H); };
/** Arms spread wide and forward as if to seize. */
POSES.grab = (H) => { for (const [L, s] of [['L', -1], ['R', 1]]) { H.arms[L].upper.rotation.set(0.85, 0, s * 0.75); H.arms[L].fore.rotation.set(0.55, 0, -s * 0.35); } stance(H); };
/** Hunched low, elbows back, blades held up in front like a mantis. */
POSES.mantis = (H) => { for (const [L, s] of [['L', -1], ['R', 1]]) { H.arms[L].upper.rotation.set(0.35, 0, s * 0.4); H.arms[L].fore.rotation.set(1.9, 0, -s * 0.2); } stance(H); };
/** One hand raised, commanding. */
POSES.command = (H) => { H.arms.R.upper.rotation.set(1.5, 0, 0.35); H.arms.R.fore.rotation.set(0.5, 0, 0); H.arms.L.upper.rotation.set(0.15, 0, -0.25); H.arms.L.fore.rotation.x = 0.4; stance(H); };
/** Hands clasped or held together before the chest. */
POSES.pray = (H) => { for (const [L, s] of [['L', -1], ['R', 1]]) { H.arms[L].upper.rotation.set(0.75, 0, s * 0.12); H.arms[L].fore.rotation.set(1.35, 0, -s * 0.62); } stance(H); };
/** Both arms thrown up to the sky. */
POSES.rapture = (H) => { for (const [L, s] of [['L', -1], ['R', 1]]) { H.arms[L].upper.rotation.set(2.1, 0, s * 0.55); H.arms[L].fore.rotation.set(0.6, 0, 0); } stance(H); };
/** Only set down on the ground (bodies drawn whole by their gear). */
POSES.asDrawn = (H) => stanceGround(H);
export { ARM, BONE, MEAT, PLAIN, TOOTH, stanceGround, steel, two };
