// More parts for monsters-human-zombies.js: suits, altar, light and shadow round the masters,
// scars and robes of the cults, straps and badges.
import { B, C } from './humanoid.js';
import { FX, GEAR, POSES, V, big, chain, rough, scatter, sheet, stick } from './monsters-human-kit.js';
import { BONE, MEAT, PLAIN, stanceGround, two } from './monsters-human-gear.js';
import { band, blobs, fill, rng, shade } from './paint.js';

/** Silvery plate stained a faint yellowish red, most of all along its edges (the joints). */
const STAINED = (key, hex = 0xc4c8cc) => (ctx, x, y, w, h, side) => {
  const r = rng(`${key}|${side}`);
  fill(ctx, x, y, w, h, hex); fill(ctx, x + w * 0.1, y + h * 0.12, w * 0.3, h * 0.2, 0xf0f2f4);
  blobs(ctx, x, y, w, h, 0xc89a7a, 2, Math.min(w, h) * 0.25, r);
  band(ctx, x, y, w, h, 0xb0603c, 0.88, 0.12); band(ctx, x, y, w, h, 0xc07a50, 0, 0.09);
};
Object.assign(GEAR, {
  /** An armoured spacesuit: interlocking plates over every limb, a round collar, a helmet with a cracked visor. */
  spaceSuit(H) {
    const { b, body, legH, torsoTop, head, hs, arms, legs, recipe } = H, w = b.torsoW / 2, d = b.torsoD / 2, S = (k) => STAINED(`${recipe.id}${k}`), m = { metal: true };
    for (let i = 0; i < 4; i++) { const y = legH + b.torsoH * (0.06 + i * 0.23), q = 0.02 + i * 0.011; H.add(body, 'suit-plate', B(-w - q, y, -d - q - 0.015, w + q, y + b.torsoH * 0.2, d + q), S(`t${i}`), m); }
    H.add(body, 'suit-pack', B(-w * 0.8, legH + b.torsoH * 0.22, d + 0.02, w * 0.8, torsoTop + 0.03, d + 0.2), S('pk'), m);
    H.add(body, 'suit-panel', B(-w * 0.45, legH + b.torsoH * 0.55, -d - 0.085, w * 0.45, legH + b.torsoH * 0.78, -d - 0.045), (ctx, x, y, ww, h, side) => { fill(ctx, x, y, ww, h, 0x5a5e64); if (side === 'front') { fill(ctx, x + ww * 0.1, y + h * 0.2, ww * 0.35, h * 0.5, 0x1a2a2e); for (const [i, c] of [0xb03a2a, 0xc8a030, 0x5a6a5a].entries()) fill(ctx, x + ww * (0.56 + i * 0.13), y + h * 0.3, ww * 0.08, h * 0.3, c); } });
    H.add(body, 'neck-ring', C(hs * 1.35, torsoTop - 0.03, torsoTop + 0.05, hs * 1.3), S('nr'), m);
    two((L, s) => {
      const { upper, fore } = arms[L], { thigh, shin } = legs[L];
      H.add(upper, 'pauldron', C(b.armW * 1.55, -0.13, 0.07, b.armD * 1.5), S(`p${L}`), m); H.add(upper, 'suit-ring', C(b.armW * 1.28, -b.upperArm * 0.85, -0.15, b.armD * 1.28), S(`u${L}`), m);
      H.add(fore, 'suit-ring', C(b.armW * 1.32, -b.forearm * 0.9, -0.04, b.armD * 1.32), S(`f${L}`), m);
      H.add(thigh, 'suit-ring', C(b.legW * 1.2, -b.thigh * 0.86, -0.04, b.legD * 1.2), S(`h${L}`), m); H.add(shin, 'knee-plate', B(-b.legW * 0.56, -0.05, -b.legD * 0.72, b.legW * 0.56, 0.08, -b.legD * 0.4), S(`k${L}`), m);
      H.add(shin, 'suit-ring', C(b.legW * 1.24, -b.shin * 0.92, -0.08, b.legD * 1.24), S(`s${L}`), m); void s;
    });
    const f = -hs * 0.66;
    H.add(head, 'suit-helmet', B(-hs * 0.66, hs * 0.92, f, hs * 0.66, hs * 1.16, hs * 0.66), S('h1'), m); H.add(head, 'suit-helmet', B(-hs * 0.66, -hs * 0.12, hs * 0.2, hs * 0.66, hs * 0.92, hs * 0.66), S('h2'), m);
    H.add(head, 'suit-helmet', B(-hs * 0.66, -hs * 0.12, f, hs * 0.66, hs * 0.1, hs * 0.2), S('h3'), m);
    for (const s of [-1, 1]) H.add(head, 'suit-helmet', B(s > 0 ? hs * 0.54 : -hs * 0.66, hs * 0.1, -hs * 0.3, s > 0 ? hs * 0.66 : -hs * 0.54, hs * 0.92, hs * 0.2), S(`hs${s}`), m);
    H.add(head, 'suit-visor', B(-hs * 0.6, hs * 0.1, f + 0.01, hs * 0.6, hs * 0.92, f + 0.03), PLAIN(0xd8b070), { glass: true });
  },
  /** A close-fitting high-tech suit: dark hard plates, thin lit seams, a smooth helmet with a lit slit. */
  techSuit(H) {
    const { b, body, legH, torsoTop, head, hs, arms, legs } = H, w = b.torsoW / 2, d = b.torsoD / 2, P = rough(0x3c4c60, 'ts', 0.1), D = rough(0x232c38, 'td', 0.1), LIT = PLAIN(0x6ae0ff), m = { metal: true };
    H.add(body, 'tech-chest', B(-w * 0.94, legH + b.torsoH * 0.52, -d - 0.05, w * 0.94, torsoTop + 0.01, d + 0.045), P, m); H.add(body, 'tech-abdomen', B(-w * 0.7, legH + b.torsoH * 0.12, -d - 0.03, w * 0.7, legH + b.torsoH * 0.48, d + 0.03), D);
    H.add(body, 'tech-spine', B(-0.05, legH + 0.03, d + 0.03, 0.05, torsoTop, d + 0.085), P, m);
    for (const s of [-1, 1]) { H.add(body, 'tech-line', B(s * w * 0.55 - 0.008, legH + b.torsoH * 0.55, -d - 0.056, s * w * 0.55 + 0.008, torsoTop - 0.04, -d - 0.046), LIT, { glow: true }); }
    H.add(body, 'tech-core', B(-0.04, legH + b.torsoH * 0.68, -d - 0.062, 0.04, legH + b.torsoH * 0.8, -d - 0.046), LIT, { glow: true });
    two((L, s) => { const { upper, fore } = arms[L], { thigh, shin } = legs[L]; H.add(upper, 'tech-pauldron', C(b.armW * 1.4, -0.16, 0.06, b.armD * 1.35), P, m); H.add(fore, 'tech-bracer', C(b.armW * 1.25, -b.forearm * 0.95, -0.06, b.armD * 1.25), P, m); H.add(fore, 'tech-line', B(s * b.armW * 0.63 - 0.004, -b.forearm * 0.85, -0.008, s * b.armW * 0.63 + 0.004, -0.1, 0.008), LIT, { glow: true }); H.add(thigh, 'tech-plate', B(-b.legW * 0.45, -b.thigh * 0.85, -b.legD * 0.62, b.legW * 0.45, -0.08, -b.legD * 0.4), P, m); H.add(shin, 'tech-greave', B(-b.legW * 0.55, -b.shin * 0.9, -b.legD * 0.66, b.legW * 0.55, 0.06, -b.legD * 0.3), P, m); });
    H.add(head, 'tech-helmet', B(-hs * 0.57, -hs * 0.05, -hs * 0.57, hs * 0.57, hs * 1.08, hs * 0.58), P, m); H.add(head, 'tech-jaw', B(-hs * 0.42, -hs * 0.1, -hs * 0.65, hs * 0.42, hs * 0.3, -hs * 0.5), D, m); H.add(head, 'tech-visor', B(-hs * 0.5, hs * 0.46, -hs * 0.6, hs * 0.5, hs * 0.62, -hs * 0.55), LIT, { glow: true });
  },
  /** The altar behind a chained body: steps, a slab, a stone post with rings, chains to wrists, ankles and waist; flaps of skin. */
  altar(H) {
    const { b, body, legH, torsoTop, arms, legs, recipe, fx } = H, r = rng(`${recipe.id}|altar`), T = (k) => (ctx, x, y, w, h, side) => { rough(0x5c5854, `st${k}`, 0.2)(ctx, x, y, w, h, side); blobs(ctx, x, y, w, h, 0x4a201c, 2, Math.min(w, h) * 0.2, rng(`${k}${side}b`)); }, d = b.torsoD / 2, IRON = PLAIN(0x3a3836);
    H.add(body, 'altar-step', B(-0.75, 0, -0.42, 0.75, 0.14, 0.62), T(1)); H.add(body, 'altar-step', B(-0.6, 0.14, -0.28, 0.6, 0.26, 0.56), T(2));
    H.add(body, 'altar-slab', B(-0.5, 0.26, d + 0.04, 0.5, legH + b.torsoH * 0.45, d + 0.44), T(3)); H.add(body, 'altar-top', B(-0.6, legH + b.torsoH * 0.45, d + 0.02, 0.6, legH + b.torsoH * 0.45 + 0.09, d + 0.5), T(4));
    // Two horned posts, one at each side; between them nothing but the chains.
    for (const s of [-1, 1]) { H.add(body, 'altar-post', B(s * 0.84 - 0.1, 0.14, d + 0.02, s * 0.84 + 0.1, torsoTop + 0.3, d + 0.24), T(6 + s)); stick(H, body, 'altar-horn', V(s * 0.84, torsoTop + 0.28, d + 0.13), V(s * 0.7, torsoTop + 0.56, d + 0.05), 0.07, 0.01, T(9 + s)); }
    for (const s of [-1, 1]) { H.add(body, 'altar-ring', B(s * 0.78 - 0.045, torsoTop + 0.16, d + 0.02, s * 0.78 + 0.045, torsoTop + 0.27, d + 0.07), IRON, { metal: true }); H.add(body, 'altar-ring', B(s * 0.5 - 0.04, 0.27, -0.24, s * 0.5 + 0.04, 0.31, -0.16), IRON, { metal: true }); chain(H, body, 'chain', [V(s * 0.5, 0.3, -0.2), V(s * 0.36, 0.27, -0.13), V(s * 0.17, 0.42, -0.03)], 0.014, 0.014, [IRON, PLAIN(0x6a6660)]); }
    H.add(body, 'waist-chain', B(-b.torsoW / 2 - 0.02, legH + 0.13, -d - 0.02, b.torsoW / 2 + 0.02, legH + 0.17, d + 0.06), (ctx, x, y, w, h) => { fill(ctx, x, y, w, h, 0x3a3836); for (let i = 0; i < w; i += 8) fill(ctx, x + i, y + 1, 4, h - 2, 0x7a766e); }, { metal: true });
    two((L) => { H.add(arms[L].hand, 'shackle', C(b.armW * 1.3, -0.02, 0.05, b.armD * 1.3), IRON, { metal: true }); H.add(legs[L].shin, 'shackle', C(b.legW * 1.15, -b.shin + 0.01, -b.shin + 0.08, b.legD * 1.15), IRON, { metal: true }); });
    H.strands = [];
    const flap = (parent, at, len, t, side) => { const n = fx.node(parent, 'flay', at); sheet(H, n, 'flay', [V(-t, 0, 0), V(t, 0, 0), V(t * 0.7 + side * 0.03, -len, -0.05), V(-t * 0.5 + side * 0.03, -len * 0.86, -0.06)], 0.012, (ctx, x, y, w, h) => { fill(ctx, x, y, w, h, 0xb08a78); fill(ctx, x, y + h * 0.5, w, h * 0.5, 0x8a6a58); fill(ctx, x + w * 0.7, y, w * 0.12, h, 0x7a3a34); }); H.strands.push(n); };
    for (let i = 0; i < 8; i++) flap(body, V((r() - 0.5) * b.torsoW * 0.8, legH + b.torsoH * (0.3 + r() * 0.6), -d - 0.012), 0.12 + r() * 0.13, 0.03 + r() * 0.025, r() - 0.5);
    two((L, s) => { for (let i = 0; i < 2; i++) flap(legs[L].thigh, V(s * 0.03 * i, -0.1 - i * 0.12, -b.legD / 2 - 0.012), 0.15, 0.035, s); });
    scatter(H, { key: 'flayed', where: /^(torso|upper_arm|thigh|forearm)/, sides: ['front', 'left', 'right'], n: 12, gap: 0.1 }, (parent, at, n) => H.add(parent, 'flayed', B(at.x - (n.x ? 0.005 : 0.04), at.y - 0.05, at.z - (n.z ? 0.005 : 0.04), at.x + (n.x ? 0.005 : 0.04), at.y + 0.05, at.z + (n.z ? 0.005 : 0.04)), MEAT(`${at.x}${at.y}`)));
  },
  /** Raised scars cut in patterns over chest, arms and head: rings, spokes, rows of ticks. */
  ritualScars(H) {
    const { b, body, legH, head, hs, arms, skin } = H, z = -b.torsoD / 2 - 0.003, c = V(0, legH + b.torsoH * 0.66, z), P = PLAIN(shade(skin, 0.52)), Q = PLAIN(0x8a4a48), line = (n, p, q, k = P, t = 0.007) => stick(H, n, 'ritual-scar', p, q, t, t, k), on = (a, r) => V(c.x + Math.cos(a) * r, c.y + Math.sin(a) * r, z);
    for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283, e = ((i + 1) / 8) * 6.283; line(body, on(a, 0.13), on(e, 0.13)); if (i % 2) line(body, on(a, 0.04), on(a, 0.17), Q); }
    for (let i = 0; i < 3; i++) line(body, on(1.57 + i * 2.094, 0.1), on(1.57 + (i + 1) * 2.094, 0.1), Q);
    for (let i = 0; i < 6; i++) line(body, V(-0.12 + i * 0.048, legH + b.torsoH * 0.28, z), V(-0.1 + i * 0.048, legH + b.torsoH * 0.38, z));
    two((L, s) => { for (let i = 0; i < 5; i++) line(arms[L].upper, V(-0.03, -0.06 - i * 0.045, -b.armD / 2 - 0.002), V(0.03, -0.075 - i * 0.045, -b.armD / 2 - 0.002)); for (let i = 0; i < 4; i++) line(arms[L].fore, V(s * (b.armW / 2 + 0.002), -0.05 - i * 0.05, -0.03), V(s * (b.armW / 2 + 0.002), -0.03 - i * 0.05, 0.03), Q); });
    const f = -hs / 2 - 0.002; for (let i = 0; i < 3; i++) { const p = (k) => V(Math.cos(1.57 + k * 2.094) * hs * 0.14, hs * 0.85 + Math.sin(1.57 + k * 2.094) * hs * 0.14, f); line(head, p(i), p(i + 1), Q, 0.008); } for (const s of [-1, 1]) for (let i = 0; i < 3; i++) line(head, V(s * hs * 0.42, hs * (0.34 - i * 0.08), f), V(s * hs * 0.28, hs * (0.3 - i * 0.08), f), P, 0.006);
  },
  /** A cultist's robe hanging open: back and sides to the shins, a hood thrown back, torn hem. */
  openRobe(H) {
    const { b, body, legH, torsoTop, hs, arms, recipe } = H, o = recipe.robe, w = b.torsoW / 2, d = b.torsoD / 2, R = (ctx, x, y, ww, h, side) => { rough(o.color, `rb${side}`, 0.14)(ctx, x, y, ww, h, side); fill(ctx, x, y + h * 0.93, ww, h * 0.07, o.trim); };
    H.add(body, 'robe-back', B(-w - 0.03, legH * 0.42, d, w + 0.03, torsoTop + 0.01, d + 0.035), R);
    for (const s of [-1, 1]) { H.add(body, 'robe-side', B(s > 0 ? w : -w - 0.035, legH * 0.48, -d - 0.03, s > 0 ? w + 0.035 : -w, legH + b.torsoH * 0.5, d + 0.02), R); H.add(body, 'robe-front', B(s > 0 ? w * 0.52 : -w - 0.03, legH * 0.52, -d - 0.04, s > 0 ? w + 0.03 : -w * 0.52, torsoTop + 0.015, -d - 0.008), (ctx, x, y, ww, h, side) => { R(ctx, x, y, ww, h, side); fill(ctx, s > 0 ? x + ww * 0.84 : x, y, ww * 0.16, h, o.trim); }); }
    H.add(body, 'robe-hood', B(-hs * 0.62, torsoTop - 0.1, d * 0.6, hs * 0.62, torsoTop + 0.09, d + 0.12), R);
    two((L) => H.add(arms[L].upper, 'robe-sleeve', C(b.armW * 1.3, -b.upperArm * 0.8, 0.03, b.armD * 1.3), R));
  },
  /** A thick aura of black: ragged wisps standing off shoulders, back and head, a pool round the feet. */
  darkAura(H) {
    const { b, body, legH, torsoTop, recipe, fx } = H, r = rng(`${recipe.id}|aura`), w = b.torsoW / 2, d = b.torsoD / 2; H.wisps ??= [];
    const K = (ctx, x, y, ww, h) => { fill(ctx, x, y, ww, h, 0x121016); fill(ctx, x, y + h * 0.6, ww, h * 0.4, 0x2a2430); };
    for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1, p = V(s * w * (0.35 + r() * 0.75), legH + b.torsoH * (0.35 + r() * 0.66), d + 0.03), n = fx.node(body, 'aura', p), l = 0.16 + r() * 0.2; chain(H, n, 'aura', [V(0, 0, 0), V(s * 0.06, l * 0.5, 0.05), V(s * (0.03 + r() * 0.08), l, 0.08)], 0.028, 0.003, K, { haze: false }); H.wisps.push(n); }
    // The pool is no part of the body: it does not fall over with it.
    const pool = fx.node(body, 'aura', V(0, 0, 0));
    for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283; stick(H, pool, 'aura-pool', V(Math.cos(a) * 0.08, 0.012, Math.sin(a) * 0.08), V(Math.cos(a) * (0.34 + r() * 0.16), 0.008, Math.sin(a) * (0.34 + r() * 0.16)), 0.055, 0.006, PLAIN(0x141218)); }
    void torsoTop;
  },
  /** Starved: ribs, collar bones and hip bones standing out under the skin, a sunken belly. */
  gauntRibs(H) { const { b, body, legH, torsoTop, skin } = H, w = b.torsoW / 2, d = b.torsoD / 2, P = PLAIN(shade(skin, 1.45)); for (const z of [-1, 1]) for (let i = 0; i < 5; i++) for (const s of [-1, 1]) stick(H, body, 'gaunt-rib', V(s * 0.02, torsoTop - 0.14 - i * 0.052, z * (d + 0.004)), V(s * w * 0.92, torsoTop - 0.18 - i * 0.052, z * (d - 0.004)), 0.011, 0.009, P); for (const s of [-1, 1]) { stick(H, body, 'collar-bone', V(s * 0.02, torsoTop - 0.055, -d - 0.004), V(s * w * 0.95, torsoTop - 0.02, -d * 0.7), 0.014, 0.012, P); H.add(body, 'hip-bone', B(s > 0 ? w * 0.5 : -w * 1.04, legH + 0.02, -d - 0.02, s > 0 ? w * 1.04 : -w * 0.5, legH + 0.07, -d * 0.5), P); } for (let i = 0; i < 7; i++) H.add(body, 'vertebra', B(-0.018, legH + b.torsoH * (0.1 + i * 0.13), d, 0.018, legH + b.torsoH * (0.17 + i * 0.13), d + 0.022), P); },
  /** Splits in the belly, dark guts coiling out of them. */
  gutTears(H) { const { b, body, legH, recipe } = H, z = -b.torsoD / 2 - (b.belly ?? 0.12), r = rng(`${recipe.id}|gut`); const f = H.blocks.filter((q) => q.parent === (H.belly ?? body) && !q.slanted).reduce((m, q) => Math.min(m, q.box.min.z), 0), host = H.belly ?? body, y0 = host === body ? legH + b.torsoH * 0.3 : 0; for (const [x, y, a] of [[-0.1, 0.07, 0.5], [0.1, -0.05, -0.4], [-0.02, -0.12, 0.2]]) { const c = V(x, y0 + y, f - 0.004), e = V(Math.cos(a) * 0.1, Math.sin(a) * 0.1, 0); sheet(H, host, 'gut-tear', [c.clone().sub(e), c.clone().add(V(0.01, 0.045, 0)), c.clone().add(e), c.clone().add(V(-0.01, -0.045, 0))], 0.012, MEAT(`gt${x}`)); for (let i = 0; i < 2; i++) chain(H, host, 'gut-loop', [c.clone().add(V(-0.05 + r() * 0.03, 0, 0)), c.clone().add(V(0, -0.05 - r() * 0.05, -0.05)), c.clone().add(V(0.05, 0.01, 0))], 0.017, 0.015, PLAIN(i ? 0x5a2430 : 0x2a1820)); } void z; },
  /** Pale eyes, wide and staring. */
  paleEyes(H) { const { head, hs, skin } = H, f = -hs / 2; for (const s of [-1, 1]) { H.add(head, 'pale-eye', B(s * hs * 0.21 - hs * 0.105, hs * 0.41, f - 0.012, s * hs * 0.21 + hs * 0.105, hs * 0.58, f + 0.01), (ctx, x, y, w, h, side) => { fill(ctx, x, y, w, h, 0xe8eef0); if (side === 'front') { fill(ctx, x + w * 0.3, y + h * 0.28, w * 0.4, h * 0.5, 0xb0c4cc); fill(ctx, x + w * 0.43, y + h * 0.43, w * 0.14, h * 0.2, 0x2a3034); } }); H.add(head, 'eye-bag', B(s * hs * 0.21 - hs * 0.11, hs * 0.35, f - 0.01, s * hs * 0.21 + hs * 0.11, hs * 0.41, f + 0.01), PLAIN(shade(skin, 0.72))); } },
  /** Swollen eyes whose pupils flash through colours (FX eyeFlash). */
  flashEyes(H) { const { head, hs, skin, fx } = H, f = -hs / 2, C6 = [0xff4a4a, 0xffd83a, 0x4aff6a, 0x4ad0ff, 0xb05aff, 0xff5ac8]; H.flash = []; for (const s of [-1, 1]) { const x = s * hs * 0.23; H.add(head, 'swollen-lid', B(x - hs * 0.19, hs * 0.36, f - 0.035, x + hs * 0.19, hs * 0.72, f + 0.01), PLAIN(shade(skin, 0.82))); H.add(head, 'swollen-eye', B(x - hs * 0.15, hs * 0.41, f - 0.055, x + hs * 0.15, hs * 0.67, f), PLAIN(0xe8e4e0)); C6.forEach((c, i) => { const n = fx.node(head, 'flash', V(x, hs * 0.54, f - 0.057)), q = hs * (0.085 - i * 0.012); H.add(n, 'pupil', B(-q, -q, -0.004 - i * 0.004, q, q, 0.004), PLAIN(c), { glow: true }); H.flash.push(n); }); } },
  /** Swollen, soft features: puffed cheeks, sagging chin, weak hunched shoulders. */
  softLumps(H) { const { b, body, torsoTop, head, hs, skin, arms } = H, P = rough(shade(skin, 0.97), 'soft', 0.08, 0.94, 1.05), w = b.torsoW / 2; for (const s of [-1, 1]) H.add(head, 'puffed-cheek', B(s > 0 ? hs * 0.24 : -hs * 0.6, hs * 0.03, -hs * 0.55, s > 0 ? hs * 0.6 : -hs * 0.24, hs * 0.36, hs * 0.1), P); H.add(head, 'puffed-brow', B(-hs * 0.56, hs * 0.74, -hs * 0.56, hs * 0.56, hs * 1.08, hs * 0.56), P); H.add(head, 'soft-chin', B(-hs * 0.3, -hs * 0.12, -hs * 0.56, hs * 0.3, hs * 0.08, -hs * 0.1), P); H.add(body, 'weak-hunch', B(-w * 0.8, torsoTop - 0.14, b.torsoD * 0.2, w * 0.8, torsoTop + 0.07, b.torsoD / 2 + 0.06), P); two((L) => { for (const x of [-0.03, 0.03]) stick(H, arms[L].hand, 'soft-finger', V(x, -b.hand * 0.6, 0), V(x * 1.4, -b.hand * 1.5, 0.01), 0.018, 0.012, P); }); },
  redSash(H) { const { b, body, legH, torsoTop } = H, z = b.torsoD / 2 + 0.012, w = b.torsoW / 2, P = rough(0x8a1a1c, 'sash', 0.12); for (const q of [-1, 1]) stick(H, body, 'sash', V(-w * 0.8, torsoTop - 0.02, q * z), V(w * 0.85, legH + 0.08, q * z), 0.034, 0.034, P); for (const x of [0.02, 0.09]) H.add(body, 'sash-end', B(w * 0.6 + x, legH - 0.22 + x, -z - 0.012, w * 0.6 + x + 0.055, legH + 0.08, -z + 0.012), P); },
  /** Red marks burning through the skin of hands and brow, and thin threads of light reaching out ahead (the zombies it steers). */
  skinSigils(H) { const { b, head, hs, arms, fx } = H, P = PLAIN(0xff3a2a), f = -hs / 2 - 0.003; for (const s of [-1, 1]) for (const q of [-1, 1]) stick(H, head, 'sigil', V(s * hs * 0.16, hs * 0.85, f), V(0, hs * (0.85 + q * 0.11), f), 0.007, 0.007, P, { glow: true }); H.sigils = []; two((L) => { for (let i = 0; i < 3; i++) H.add(arms[L].fore, 'sigil', B(-b.armW * 0.4, -0.08 - i * 0.07, -b.armD / 2 - 0.004, b.armW * 0.4, -0.065 - i * 0.07, -b.armD / 2 + 0.004), P, { glow: true }); const n = fx.node(arms[L].hand, 'sigil', V(0, -b.hand - 0.08, 0)); H.add(n, 'sigil-orb', C(0.05, -0.025, 0.025, 0.05), P, { glow: true }); H.sigils.push(n); }); },
  /** Holes shot through the clothes, pink flesh closing in them. */
  bulletHoles(H) { scatter(H, { key: 'holes', where: /^(torso|thigh|upper_arm)/, sides: ['front', 'back'], n: 16, gap: 0.075 }, (parent, at, n, r) => { const s = 0.016 + r() * 0.012; H.add(parent, 'bullet-hole', B(at.x - s, at.y - s, at.z - 0.004, at.x + s, at.y + s, at.z + 0.004), (ctx, x, y, w, h) => { fill(ctx, x, y, w, h, 0x2a1a1c); fill(ctx, x + w * 0.22, y + h * 0.22, w * 0.56, h * 0.56, 0xe08a90); }); }); },
  brokenBlade(H) { const { b, body, legH } = H, x = b.torsoW / 2 + 0.03; H.add(body, 'scabbard', B(x - 0.02, legH - 0.2, -0.05, x + 0.015, legH + 0.04, 0.02), PLAIN(0x4a3520)); H.add(body, 'blade-hilt', B(x - 0.015, legH + 0.04, -0.035, x + 0.01, legH + 0.17, 0.005), PLAIN(0x2a2420)); H.add(body, 'blade-guard', B(x - 0.022, legH + 0.035, -0.07, x + 0.018, legH + 0.055, 0.04), PLAIN(0x8a8e92), { metal: true }); },
  earpiece(H) { const { head, hs } = H; H.add(head, 'earpiece', B(hs * 0.49, hs * 0.38, -0.02, hs * 0.55, hs * 0.52, 0.03), PLAIN(0x141416)); for (let i = 0; i < 4; i++) H.add(head, 'ear-coil', B(hs * 0.5, hs * (0.28 - i * 0.1), 0.0 + (i % 2) * 0.012, hs * 0.525, hs * (0.38 - i * 0.1), 0.012 + (i % 2) * 0.012), PLAIN(0xb0a898)); },
  /** Shoulder plates of bone layered like a commander's. */
  epaulets(H) { const { b, arms, recipe } = H; two((L, s) => { for (let i = 0; i < 3; i++) H.add(arms[L].upper, 'bone-epaulet', B(-b.armW * (0.66 - i * 0.03) + s * (0.02 + i * 0.03), -0.05 - i * 0.075, -b.armD * 0.72, b.armW * (0.66 - i * 0.03) + s * (0.02 + i * 0.03), 0.08 - i * 0.075, b.armD * 0.72), BONE(`${recipe.id}ep${L}${i}`)); stick(H, arms[L].upper, 'bone-spur', V(s * 0.05, 0.06, 0), V(s * 0.12, 0.2, 0.02), 0.03, 0.004, BONE(`sp${L}`)); }); },
  /** All the bone gone grey and dark. */
  darkBones(H) { for (const bl of H.blocks) { const u = bl.paint; bl.paint = (ctx, x, y, w, h, side) => { u(ctx, x, y, w, h, side); ctx.globalAlpha = 0.42; fill(ctx, x, y, w, h, 0x26242e); ctx.globalAlpha = 1; }; } },
  /** Two dim spots where eyes might be. */
  dimEyes(H) { const { head, hs } = H; for (const s of [-1, 1]) H.add(head, 'dim-eye', B(s * hs * 0.2 - hs * 0.07, hs * 0.5, -hs / 2 - 0.006, s * hs * 0.2 + hs * 0.07, hs * 0.545, -hs / 2 + 0.004), PLAIN(0x9a2a22), { glow: true }); },
  hunchBlock(H) { GEAR.hump(H); },
  /** Fingers stretched far too long. */
  longFingers(H) { const { b, arms, skin, recipe } = H, len = recipe.fingers ?? 0.42; two((L) => { for (let i = 0; i < 4; i++) { const x = b.handW * (-0.38 + i * 0.25); chain(H, arms[L].hand, 'long-finger', [V(x, -b.hand * 0.8, 0), V(x * 1.5, -b.hand - len * 0.5, -0.05), V(x * 1.9, -b.hand - len * (0.95 - Math.abs(i - 1.5) * 0.08), 0.01)], 0.024, 0.008, rough(skin, `lf${i}`, 0.1)); } }); },
  /** Straps of clothing burst by the body. */
  rippedStraps(H) { const { b, body, legH, torsoTop } = H, w = b.torsoW / 2, d = b.torsoD / 2, P = rough(0x4a5058, 'rs', 0.2); for (const [x0, y0, x1, y1] of [[-0.7, 0.98, -0.2, 0.55], [0.75, 0.98, 0.35, 0.62], [-0.5, 0.18, -0.65, 0.42]]) stick(H, body, 'burst-strap', V(w * x0, legH + b.torsoH * y0, -d - 0.02), V(w * x1, legH + b.torsoH * y1, -d - 0.03), 0.06, 0.02, P); for (let i = 0; i < 5; i++) stick(H, body, 'burst-hem', V(w * (-0.8 + i * 0.4), legH + 0.05, -d - 0.01), V(w * (-0.78 + i * 0.4), legH - 0.16 - (i % 2) * 0.08, -d - 0.03), 0.07, 0.012, rough(0x2a3038, `rh${i}`)); void torsoTop; },
  /** Four spikes of plated bone for limbs, holding the body off the ground; the arms and legs are gone into them. */
  spikeLegs(H) {
    const { b, body, legH, torsoTop, recipe } = H, w = b.torsoW / 2, P = (k) => BONE(`${recipe.id}${k}`);
    H.remove((n) => /^(upper_arm|forearm|hand|thigh|shin|foot)\b/.test(n)); const gone = new Set(); for (const L of ['L', 'R']) for (const n of [H.arms[L].upper, H.legs[L].thigh]) n.traverse((q) => gone.add(q)); for (let i = H.blocks.length - 1; i >= 0; i--) if (gone.has(H.blocks[i].parent)) H.blocks.splice(i, 1);
    for (const [i, [s, z]] of [[-1, -1], [1, -1], [-1, 1], [1, 1]].entries()) { const root = V(s * w * 0.8, z < 0 ? torsoTop - 0.08 : legH + 0.05, z * 0.06), knee = V(s * (0.55 + (i % 2) * 0.05), torsoTop + (z < 0 ? 0.1 : -0.12), z * (0.42 + (i % 3) * 0.05)), foot = V(s * (0.8 - (i % 2) * 0.1), 0.005, z * (0.72 + (i % 2) * 0.1)); stick(H, body, 'spike-root', root, knee, 0.055, 0.062, MEAT(`r${i}`)); stick(H, body, 'spike', knee.clone().add(V(0, 0.08, 0)), foot, 0.068, 0.004, P(`s${i}`)); for (let k = 0; k < 3; k++) { const c = knee.clone().lerp(foot, 0.08 + k * 0.2), e = c.clone().lerp(foot, 0.22); stick(H, body, 'spike-plate', c, e.add(V(s * 0.02, 0, z * 0.02)), 0.084 - k * 0.016, 0.05 - k * 0.012, P(`p${i}${k}`)); } }
    for (let i = 0; i < 4; i++) H.add(body, 'hip-rag', B(-w * 0.8 + i * w * 0.42, legH - 0.12 - (i % 2) * 0.07, -b.torsoD / 2, -w * 0.45 + i * w * 0.42, legH + 0.04, b.torsoD / 2), rough(0x3e3a50, `hr${i}`));
  },
  /** A trunk blown up by muscle, wider than its clothes. */
  swollenTrunk(H) { const { b, body, legH, torsoTop, skin, recipe } = H, w = b.torsoW / 2, d = b.torsoD / 2; H.add(body, 'swollen-chest', B(-w * 1.08, legH + b.torsoH * 0.5, -d - 0.08, w * 1.08, torsoTop - 0.02, d + 0.04), rough(skin, recipe.id, 0.14)); H.add(body, 'swollen-gut', B(-w * 0.95, legH + b.torsoH * 0.14, -d - 0.05, w * 0.95, legH + b.torsoH * 0.46, d + 0.02), rough(shade(skin, 0.92), `${recipe.id}g`, 0.14)); },
  /** Bone through the rotten flesh: ribs on one side, a shoulder, a shin. */
  boneShow(H) { const { b, body, torsoTop, arms, legs } = H, d = -b.torsoD / 2 - 0.004; for (let i = 0; i < 4; i++) stick(H, body, 'rib', V(0.03, torsoTop - 0.17 - i * 0.055, d), V(b.torsoW * 0.44, torsoTop - 0.2 - i * 0.055, d), 0.013, 0.01, BONE(`rb${i}`)); H.add(arms.L.fore, 'radius', B(-0.02, -b.forearm * 0.8, -b.armD / 2 - 0.012, 0.02, -0.05, -b.armD / 2 + 0.01), BONE('ra')); H.add(legs.R.shin, 'shin-bone', B(-0.022, -b.shin * 0.75, -b.legD / 2 - 0.012, 0.022, -0.04, -b.legD / 2 + 0.01), BONE('sb')); },
  /** Wet: pale highlights and drops on the skin. */
  wetSheen(H) { scatter(H, { key: 'wet', where: /^(torso|head|upper_arm|thigh|shin|belly)/, sides: ['front', 'left', 'right', 'back'], n: 34, gap: 0.06 }, (parent, at, n, r) => { const h = 0.012 + r() * 0.03, t = 0.006; H.add(parent, 'drop', B(at.x - t, at.y - h, at.z - t, at.x + t, at.y + h * 0.4, at.z + t), PLAIN(0xd8ecec)); }); },
});
Object.assign(FX, {
  eyeFlash(H) { (H.flash ?? []).forEach((n, i) => H.fx.pulse(n, { amount: 0.9, phase: (i % 6) / 6 })); },
  eyeGoo(H) { for (const s of [-1, 1]) H.fx.drip(H.head, V(s * H.hs * 0.2, H.hs * 0.45, -H.hs * 0.56), { color: 0x141014, size: 0.03, drop: 0.45, n: 2 }); },
  fleshDrip(H) { for (const [x, y] of [[-0.12, 0.2], [0.1, 0.4], [0.02, 0.1]]) H.fx.drip(H.body, V(x, H.legH + H.b.torsoH * y, -H.b.torsoD / 2 - 0.02), { color: 0xa03038, size: 0.032, drop: 0.3, n: 2 }); },
  /** Lumps of flesh that swell and sink in turn. */
  fleshRipple(H) { const list = []; scatter(H, { key: 'ripple', where: /^(torso|upper_arm|thigh)/, sides: ['front', 'back'], n: 7, gap: 0.12 }, (parent, at, n) => { const g = H.fx.node(parent, 'ripple', at), s = 0.032; H.add(g, 'ripple', B(-s * 1.4, -s * 0.8, -s * 0.5, s * 1.4, s * 0.8, s * 0.5), PLAIN(0xe09a9a)); list.push(g); }); list.forEach((g, i) => H.fx.pulse(g, { amount: 0.45, phase: i / list.length })); },
  phaseSparks(H) { for (let i = 0; i < 5; i++) H.fx.puff(H.body, V((i - 2) * 0.12, H.legH + 0.1 + (i % 3) * 0.2, 0.25 + (i % 2) * 0.2), { color: i % 2 ? 0xd070e0 : 0xa0a0ff, size: 0.09, rise: 0.3, n: 2, haze: true }); },
  summonGlow(H) { (H.sigils ?? []).forEach((n, i) => H.fx.pulse(n, { amount: 0.5, phase: i / 2 })); },
});
/** Hanging in chains: arms up and out to the rings, the head sunk, standing on the second step. */
POSES.altar = (H) => { const { body, arms, legs, head } = H; two((L, s) => { arms[L].upper.rotation.set(0.12, 0, s * 2.05); arms[L].fore.rotation.set(0.1, 0, s * 0.25); legs[L].thigh.rotation.z = s * 0.06; }); head.rotation.set(-0.42, 0.12, 0.14); void body; void stanceGround; };
void big;
