// The fungus at work on the dead: three stages for every base body. Dusted: a thick coat of pale
// spores with drifts lying on it. Stalk (…_fungalize): a short grey stalk bursting from the skull.
// Fungal: the body overgrown, its own features swallowed as each description says.
import { B, C } from './humanoid.js';
import { FX, GEAR, V, big, chain, coat, facets, flesh, make, onFace, ringed, rough, scaled, scatter, sheet, stick, upOf } from './monsters-human-kit.js';
import { blobs, bone, fill, rng, shade, wounds } from './paint.js';

const PALE = [0xc6c4b8, 0xb6b4a8, 0xd2d0c6, 0xa8a69c], GREY = [0x8c8c8a, 0x7c7c7c, 0x9c9c98, 0x6e6e70];
/** The powder: pale on skin and cloth, a darker grey on bare bone, where pale would not show. */
const dustOf = (H) => (/skeleton/.test(H.recipe.id) ? GREY : PALE);
const STEM = 0xb9b3a0, CAP = 0x86808a;

/** A thick grey powder over everything: solid on what faces up, thinning down the sides. */
function dustCoat(H, k = 1) {
  const DUST = dustOf(H);
  coat(H, (ctx, x, y, w, h, side, bl, c) => {
    const r = rng(`${H.recipe.id}|dust|${bl.name}|${side}`), up = upOf(H, bl.name), face = bl.name === 'head' && side === 'front';
    const n = { front: [0, 0, -1], back: [0, 0, 1], left: [-1, 0, 0], right: [1, 0, 0], top: [0, 1, 0], bottom: [0, -1, 0] }[side] ?? [0, 0, 0];
    const lit = n[0] * up.x + n[1] * up.y + n[2] * up.z;
    // A solid layer on top with a ragged lower edge, running out into single specks; thinner low on the body.
    const low = /^(thigh|shin|knee|femur|tibia|calf)/.test(bl.name) ? 0.55 : 1, full = lit > 0.5 ? 2 : lit < -0.5 ? 0 : (up.y > 0.5 ? 0.42 : 0.6) * low * k * (/^(shin|knee|tibia|calf|thigh-m)/.test(bl.name) || (/^(forearm|elbow|hand)/.test(bl.name) && up.y > 0.5) ? 0 : 1);
    let edge = full && full + (r() - 0.5) * 0.2;
    for (let i = 0; i < w; i += c) {
      if (full) edge = Math.max(full * 0.45, Math.min(full * 1.5, edge + (r() - 0.5) * 0.16));
      for (let j = 0; j < h; j += c) {
        const v = j / h, u = i / w;
        let p = v < edge ? 0.97 : Math.max(0.05, 0.34 * low - (v - edge) * 0.4);
        // The features of the face stay readable under it.
        if (face) p = v > 0.3 && v < 0.92 && u > 0.13 && u < 0.87 ? 0.1 : v < 0.3 ? 0.95 : 0.6;
        if (r() > p) continue;
        fill(ctx, x + i, y + j, c, c, DUST[r() < 0.6 ? 0 : Math.floor(r() * DUST.length)]);
      }
    }
  });
}

/** Mould grown over a body: patches with pale threads between them. */
function mouldCoat(H, { k = 0.6, colors = [0x9aa08c, 0x868c7c, 0xb4b6a2], thread = 0xd8d6c4 } = {}) {
  coat(H, (ctx, x, y, w, h, side, bl, c) => {
    const r = rng(`${H.recipe.id}|mould|${bl.name}|${side}`), n = Math.max(1, Math.round((w * h * k) / (c * c * 34)));
    for (let i = 0; i < n; i++) {
      const cx = r() * w, cy = r() * h, s = c * (1.6 + r() * 2.6), col = colors[Math.floor(r() * colors.length)];
      for (let a = -s; a <= s; a += c) for (let b = -s; b <= s; b += c) if (Math.hypot(a, b) < s * (0.75 + r() * 0.35)) fill(ctx, x + Math.floor((cx + a) / c) * c, y + Math.floor((cy + b) / c) * c, c, c, Math.hypot(a, b) > s * 0.7 ? shade(col, 0.82) : r() < 0.2 ? shade(col, 1.16) : col);
    }
    for (let i = 0; i < Math.max(1, (w * h) / (c * c * 130)); i++) { let px = r() * w, py = r() * h; for (let q = 0; q < 9; q++) { fill(ctx, x + px, y + py, Math.max(1, c * 0.5), Math.max(1, c * 0.5), thread); px += (r() - 0.5) * c * 1.4; py += (r() - 0.3) * c * 1.4; } }
  });
}

const stemPaint = (hex, key) => (ctx, x, y, w, h, side) => { fill(ctx, x, y, w, h, hex); const r = rng(`${key}|${side}`); for (let i = 0; i < w; i += 3) if (r() < 0.6) fill(ctx, x + i, y, 1, h, shade(hex, 0.82)); fill(ctx, x, y + h * 0.85, w, h * 0.15, shade(hex, 0.75)); };
const capPaint = (hex, key) => (ctx, x, y, w, h, side) => {
  if (side === 'bottom') { fill(ctx, x, y, w, h, 0xcfc8b2); for (let i = 0; i < w; i += 3) fill(ctx, x + i, y, 1, h, 0x9a937e); return; }
  const r = rng(`${key}|${side}`); fill(ctx, x, y, w, h, hex); blobs(ctx, x, y, w, h, shade(hex, 1.3), 2, Math.min(w, h) * 0.22, r);
  if (side !== 'top') fill(ctx, x, y + h * 0.8, w, h * 0.2, shade(hex, 0.7));
};
/** A mushroom `s` high standing on a surface at `at`: out along the face's normal, then up. */
export function mushroom(H, parent, at, n, up, s, { cap = CAP, stem = STEM, wide = 0.9, straight = false, slime = null } = {}) {
  const key = `${H.recipe.id}|m${at.x.toFixed(3)}${at.y.toFixed(3)}`, t = s * 0.13, rise = straight ? n : up, along = Math.abs(n.dot(up)) > 0.7 || straight;
  const root = at.clone().addScaledVector(n, -0.01), bend = along ? root : at.clone().addScaledVector(n, s * 0.52), top = bend.clone().addScaledVector(rise, s * (along ? 0.72 : 0.5));
  if (!along) stick(H, parent, 'fungus-stem', root, bend.clone().addScaledVector(n, t), t, t, stemPaint(stem, key));
  stick(H, parent, 'fungus-stem', bend, top, t, t * 0.85, stemPaint(stem, key));
  const slab = (w, a, d, name, c) => { const p = top.clone().addScaledVector(rise, a), q = top.clone().addScaledVector(rise, d); stick(H, parent, name, p, q, w / 2, w / 2, capPaint(c, key)); };
  slab(s * wide, -s * 0.04, s * 0.2, 'fungus-cap', cap);
  slab(s * wide * 0.66, s * 0.19, s * 0.36, 'fungus-cap', shade(cap, 1.1));
  if (slime !== null) slab(s * wide * 0.3, -s * 0.3, -s * 0.03, 'fungus-slime', slime);
  return top;
}
/** A stem ending in a round bulb. */
function bulb(H, parent, at, n, up, s, { cap = 0xc4bda8, stem = STEM } = {}) {
  const key = `${H.recipe.id}|b${at.x.toFixed(3)}${at.y.toFixed(3)}`, a = at.clone().addScaledVector(n, -0.01), m = at.clone().addScaledVector(n, s * 0.3).addScaledVector(up, s * 0.1), t = m.clone().addScaledVector(up, s * 0.35);
  chain(H, parent, 'fungus-stem', [a, m, t], s * 0.09, s * 0.07, stemPaint(stem, key));
  const e = t.clone().addScaledVector(up, s * 0.42);
  stick(H, parent, 'fungus-bulb', t, e, s * 0.21, s * 0.21, capPaint(cap, key));
  stick(H, parent, 'fungus-bulb', t.clone().addScaledVector(up, s * 0.08), t.clone().addScaledVector(up, s * 0.34), s * 0.26, s * 0.26, capPaint(cap, key));
}
/** A bracket growing flat out of a surface, one or two shelves. */
function shelf(H, parent, at, n, up, s, { cap = CAP } = {}) {
  const side = up.clone().cross(n).normalize(), key = `${H.recipe.id}|sh${at.x.toFixed(3)}${at.y.toFixed(3)}`;
  if (side.lengthSq() < 0.5) return mushroom(H, parent, at, n, up, s * 0.8, { cap, wide: 1.1 });
  for (const [dy, k] of [[0, 1], [s * 0.3, 0.68]]) {
    const c = at.clone().addScaledVector(up, dy), w = s * 0.5 * k, d = s * 0.55 * k, P = (a, b) => c.clone().addScaledVector(side, a * w).addScaledVector(n, b * d - 0.008);
    sheet(H, parent, 'fungus-shelf', [P(-1, 0), P(-0.75, 1), P(0.75, 1), P(1, 0)], s * 0.13, capPaint(cap, key));
  }
  return null;
}
/** A tendril curling out of a surface. */
export function tendril(H, parent, at, n, up, len, r, { t = 0.012, color = 0xc9c4b0, droop = 0.5, steps = 5 } = {}) {
  const pts = [at.clone().addScaledVector(n, -0.01)], side = V(r() - 0.5, 0, r() - 0.5), dir = n.clone().addScaledVector(side, 0.8).normalize();
  for (let i = 0; i < steps; i++) { dir.addScaledVector(up, (i < steps * 0.5 ? -droop : droop * 1.4) * 0.6).addScaledVector(side, (r() - 0.5) * 1.6).normalize(); pts.push(pts.at(-1).clone().addScaledVector(dir, len / steps)); }
  chain(H, parent, 'fungus-tendril', pts, t, t * 0.4, ringed(color, `${H.recipe.id}|t`, 2));
}

const BODY = /^(torso|core|hive-skin|chest|belly|lump|hump|fat-roll|back-plate|calc-back|melt)/;
const LIMB = /^(upper_arm|forearm|thigh|shin|muscle|fore-lump|humerus|femur|tibia|calc-pauldron)/;

Object.assign(GEAR, {
  /** Dusted: the coat, plus drifts lying on the head, shoulders, feet and whatever faces up. */
  sporeDust(H) {
    const DUST = dustOf(H);
    const k = big(H), r = rng(`${H.recipe.id}|drift`), powder = rough(DUST[0], `${H.recipe.id}|p`, 0.3, 0.86, 1.08), seen = new Set();
    const lay = (bl, n) => {
      const up = upOf(H, bl.name), side = up.y > 0.5 ? 'top' : up.z > 0.5 ? 'back' : 'front';
      for (let i = 0; i < n; i++) {
        const { at, n: out } = onFace(bl, side, 0.22 + r() * 0.56, 0.22 + r() * 0.56), s = bl.box.getSize(V(0, 0, 0)), a = side === 'top' ? s.z : s.y;
        const hw = Math.min(s.x * 0.42, (0.05 + r() * 0.05) * k), hd = Math.min(a * 0.42, (0.04 + r() * 0.05) * k), hh = (0.012 + r() * 0.016) * Math.max(1, k * 0.8);
        const e = out.clone().multiplyScalar(hh), q = out.y > 0.5 ? V(hw, 0, hd) : V(hw, hd, 0);
        H.add(bl.parent, 'dust-drift', B(at.x - q.x + Math.min(0, e.x), at.y - q.y + Math.min(0, e.y) - (q.y ? 0 : 0.004), at.z - q.z + Math.min(0, e.z) - (q.z ? 0 : 0.004), at.x + q.x + Math.max(0, e.x), at.y + q.y + Math.max(0, e.y), at.z + q.z + Math.max(0, e.z) + (q.z ? 0 : 0.004)), powder);
      }
    };
    dustCoat(H);
    for (const bl of [...H.blocks]) {
      if (bl.slanted || seen.has(bl.name)) continue;
      if (/^(torso|core|shoulder|hive-skin|pelvis|collarbone)/.test(bl.name)) { seen.add(bl.name); lay(bl, /^torso|hive/.test(bl.name) ? 5 : 2); }
      if (/^(head|hair-cap|hair-buzz|foot|foot-bone|upper_arm|forearm|calc-pauldron|muscle|fore-lump|hump|lump-back|belly|fat-roll)/.test(bl.name)) { seen.add(bl.name); lay(bl, /^head|cap/.test(bl.name) ? 3 : 1); }
    }
  },
  /** Stalk: the crown of the skull split open, a grey stalk with a swollen head growing out of it. */
  fungusStalk(H) {
    const { head, hs, recipe } = H, o = recipe.stalk ?? {}, up = upOf(H, 'head'), r = rng(`${recipe.id}|stalk`), k = o.size ?? 1, grey = o.color ?? 0x9b988f;
    // Mould creeping down from the wound.
    coat(H, (ctx, x, y, w, h, side, bl, c) => {
      const hd = /^(head|hair)/.test(bl.name), q = rng(`${recipe.id}|creep|${bl.name}|${side}`), deep = side === 'top' ? 1 : hd ? 0.3 : bl.name === 'torso' || bl.name === 'core' ? 0.22 : 0;
      for (let i = 0; i < w && deep; i += c) { const len = h * deep * (0.3 + q() * 0.9); for (let j = 0; j < len; j += c) if (q() < 0.72) fill(ctx, x + i, y + j, c, c, [0xb4b2a4, 0x9c9a8e, 0xc8c5b6][Math.floor(q() * 3)]); }
    });
    // Splinters of the skull folded outwards round the hole.
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2 + r() * 0.4, c = V(Math.cos(a), 0, Math.sin(a)), p = V(0, hs * 0.98, 0).addScaledVector(c, hs * 0.3);
      stick(H, head, 'skull-shard', p, p.clone().add(V(0, hs * (0.16 + r() * 0.1), 0)).addScaledVector(c, hs * 0.13), hs * 0.075, hs * 0.02, (ctx, x, y, w, h, side) => bone(ctx, x, y, w, h, rng(`${recipe.id}|sh${i}${side}`)));
    }
    H.add(head, 'skull-hole', B(-hs * 0.3, hs * 0.96, -hs * 0.3, hs * 0.3, hs * 1.075, hs * 0.3), rough(0x4a2a28, `${recipe.id}|hole`, 0.4));
    // The stalk, leaning a little and turning upwards.
    const pts = [V(0, hs * 0.9, 0)], d = V(r() * 0.4 - 0.2, 1, r() * 0.3 - 0.1).normalize();
    for (let i = 0; i < 4; i++) { pts.push(pts.at(-1).clone().addScaledVector(d, hs * 0.2 * k)); d.addScaledVector(up, 0.45).add(V((r() - 0.5) * 0.3, 0, (r() - 0.5) * 0.3)).normalize(); }
    const top = pts.at(-1), paint = ringed(grey, `${recipe.id}|st`, 2);
    chain(H, head, 'stalk', pts, hs * 0.17 * Math.sqrt(k), hs * 0.12 * Math.sqrt(k), paint);
    const slab = (w, a, b, c) => stick(H, head, 'stalk-head', top.clone().addScaledVector(d, a * hs * k), top.clone().addScaledVector(d, b * hs * k), w * hs * k, w * hs * k, capPaint(c, `${recipe.id}|sh${a}`));
    slab(0.2, 0, 0.42, shade(grey, 0.84)); slab(0.28, 0.07, 0.34, shade(grey, 0.92));
    // Young sprouts at its foot.
    for (let i = 0; i < 4; i++) { const a = r() * 6.28, p = V(Math.cos(a) * hs * 0.26, hs * 1.02, Math.sin(a) * hs * 0.26); bulb(H, head, p, V(0, 1, 0), up, hs * (0.28 + r() * 0.16) * Math.sqrt(k), { cap: shade(grey, 1.12), stem: grey }); }
    H.stalkTop = { node: head, at: top.clone().addScaledVector(d, hs * 0.4) };
  },
  /**
   * Fungal: mould over everything, mushrooms, bulbs, brackets and tendrils grown out of it.
   * `recipe.fungus`: { n: growths, size, kinds, cap, stem, mould (paint options), face: 'tendrils' (from
   * mouth and eyes) | 'eyes' (stalks in the sockets) | 'covered' (no features left) | null, back }.
   */
  fungalBody(H) {
    const { head, hs, recipe } = H, o = recipe.fungus ?? {}, k = big(H), size = 1.25 * (o.size ?? 0.13) * Math.max(0.8, k * 0.85), kinds = o.kinds ?? ['cap', 'cap', 'bulb', 'shelf', 'tendril'], look = { cap: o.cap ?? CAP, stem: o.stem ?? STEM, slime: o.slime ?? null };
    mouldCoat(H, o.mould);
    const put = (want, parent, at, n, up, s, r, kind = want === 'tendril' && n.dot(up) > 0.7 ? 'bulb' : want) => (kind === 'cap' ? mushroom(H, parent, at, n, up, s, { ...look, straight: o.straight }) : kind === 'bulb' ? bulb(H, parent, at, n, up, s, { cap: o.bulb ?? 0xc4bda8, stem: look.stem }) : kind === 'shelf' ? shelf(H, parent, at, n, up, s, look) : tendril(H, parent, at, n, up, s * 1.5, r, { t: s * 0.085, color: look.stem }));
    const some = (key, where, sides, n, gap = 0.6) => scatter(H, { key, where, sides, n, gap: size * gap }, (parent, at, nn, r, name) => put(kinds[Math.floor(r() * kinds.length)], parent, at, nn, upOf(H, name), size * (0.65 + r() * 0.7), r));
    const n = o.n ?? 26;
    some('f-front', o.body ?? BODY, ['front'], Math.round(n * (o.front ?? 0.22)));
    some('f-back', o.body ?? BODY, ['back', 'top'], Math.round(n * (o.back ?? 0.34)));
    some('f-limb', o.limb ?? LIMB, ['front', 'back', 'left', 'right'], Math.round(n * (o.limbs ?? 0.44)));
    const up = upOf(H, 'head'), r = rng(`${recipe.id}|fface`), f = -hs / 2 - (/skel/.test(recipe.base ?? '') ? 0.002 : 0);
    // On the head: a crown of growths, and the face as the recipe says.
    scatter(H, { key: 'f-head', where: /^(head|hair-cap|hair-buzz)$/, sides: ['top', 'back', 'left', 'right'], n: o.head ?? 7, gap: hs * 0.24 }, (parent, at, nn, q) => put(kinds[Math.floor(q() * kinds.length)], parent, at, nn, up, hs * (0.3 + q() * 0.26), q));
    const eyes = [V(-hs * 0.18, hs * 0.52, f), V(hs * 0.18, hs * 0.52, f)], out = V(0, 0, -1);
    if (o.face === 'covered') {
      for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const p = V(hs * (-0.36 + i * 0.24 + (r() - 0.5) * 0.08), hs * (0.12 + j * 0.23 + (r() - 0.5) * 0.08), f); put(['cap', 'bulb', 'cap', 'shelf'][Math.floor(r() * 4)], head, p, out, up, hs * (0.26 + r() * 0.16), r); }
    } else if (o.face !== null) {
      for (const p of eyes) { if (o.face === 'eyes') { mushroom(H, head, p, out, up, hs * 0.36, look); bulb(H, head, p.clone().add(V(hs * 0.07, -hs * 0.05, 0)), out, up, hs * 0.26); } else for (let i = 0; i < 2; i++) tendril(H, head, p.clone().add(V((i - 0.5) * hs * 0.09, 0, 0)), out, up, hs * (0.45 + r() * 0.25), r, { t: hs * 0.035, color: look.stem }); }
      for (let i = 0; i < (o.mouth ?? 5); i++) tendril(H, head, V(hs * (-0.16 + i * 0.08), hs * 0.2, f), out, up, hs * (0.5 + r() * 0.45), r, { t: hs * 0.035, color: i % 2 ? shade(look.stem, 0.86) : look.stem, droop: 0.8 });
    }
  },
  /** Fungal wretch: the rib hive coated in quivering fungal matter, stalks along the ribs. */
  hiveFungus(H) {
    if (!H.hive) return;
    const r = rng(`${H.recipe.id}|hf`), ribs = H.blocks.filter((b) => b.name === 'hive-rib');
    for (let i = 0; i < 14; i++) { const { at, n } = onFace(ribs[Math.floor(r() * ribs.length)], 'front', 0.1 + r() * 0.8, 0.5); (i % 3 ? mushroom : bulb)(H, H.hive, at, n, V(0, 0, -1), 0.06 + r() * 0.05); }
  },
  /** Fungal runner: sprouts grown along the broken shins and thighs like splints, lashed with tendrils. */
  fungalSplints(H) {
    const { b, legs } = H;
    for (const L of ['L', 'R']) {
      const { thigh, shin } = legs[L];
      for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        const X = x * b.legW * 0.56, Z = z * b.legD * 0.56;
        stick(H, shin, 'splint', V(X, -b.shin - b.foot * 0.6, Z), V(X * 1.1, b.thigh * 0.1, Z * 1.15), 0.02, 0.016, stemPaint(STEM, `${L}${x}${z}`));
        stick(H, thigh, 'splint', V(X * 1.1, -b.thigh * 1.02, Z * 1.15), V(X, -b.thigh * 0.3, Z), 0.017, 0.012, stemPaint(shade(STEM, 0.92), `t${L}${x}${z}`));
        mushroom(H, thigh, V(X, -b.thigh * 0.34, Z), V(x * 0.7, 0, z * 0.7).normalize(), V(0, 1, 0), 0.075);
      }
      for (const y of [-0.25, -0.62, -0.9]) H.add(shin, 'lashing', C(b.legW * 1.28, b.shin * y - 0.016, b.shin * y + 0.016, b.legD * 1.3), ringed(0x8e887a, `l${L}${y}`, 3));
      // The break: the shin crooked.
      shin.userData.crook = L === 'L' ? 0.14 : -0.1;
    }
  },
  /** Fungal bulk: the arms end in jagged points, tendrils bursting from them. */
  fungalPoints(H) {
    const { b, arms, remove } = H, r = rng(`${H.recipe.id}|pt`);
    remove((n) => /^hand\./.test(n));
    for (const L of ['L', 'R']) {
      const hand = arms[L].hand, w = b.armW * 0.5;
      stick(H, hand, 'point', V(0, 0.03, 0), V(0, -0.34, -0.02), w, 0.008, stemPaint(0xa59f8c, `p${L}`));
      stick(H, hand, 'point', V(w * 0.5, 0.05, 0.02), V(w * 1.2, -0.2, 0.05), w * 0.45, 0.006, stemPaint(STEM, `q${L}`));
      stick(H, hand, 'point', V(-w * 0.5, 0.05, -0.02), V(-w * 1.3, -0.24, -0.06), w * 0.45, 0.006, stemPaint(STEM, `s${L}`));
      for (let i = 0; i < 5; i++) { const a = r() * 6.28; tendril(H, hand, V(Math.cos(a) * w * 0.8, -0.02, Math.sin(a) * w * 0.8), V(Math.cos(a), -0.6, Math.sin(a)).normalize(), V(0, 1, 0), 0.2, r, { t: 0.014 }); }
    }
  },
  /** Fungal brute, crawler: arms (and legs) grotesquely swollen with growth, in lumps. */
  fungalSwell(H) {
    const { b, arms, legs, recipe } = H, r = rng(`${recipe.id}|sw`), paint = (k) => rough(0x9b9c88, `${recipe.id}|sw${k}`, 0.35);
    const lump = (node, len, w, d, key) => { for (let i = 0; i < 3; i++) { const y = -len * (0.18 + i * 0.3), s = 1.22 + r() * 0.34; H.add(node, 'swell', C(w * s, y - len * 0.15, y + len * 0.13, d * s, (r() - 0.5) * 0.03, (r() - 0.5) * 0.03), paint(`${key}${i}`)); } };
    for (const L of ['L', 'R']) { lump(arms[L].fore, b.forearm, b.armW, b.armD, `f${L}`); lump(arms[L].upper, b.upperArm, b.armW, b.armD, `u${L}`); if (legs[L].shin && recipe.swellLegs !== false) { lump(legs[L].shin, b.shin, b.legW, b.legD, `s${L}`); lump(legs[L].thigh, b.thigh * 0.9, b.legW, b.legD, `t${L}`); } }
  },
  /** Fungal crawler: big round mushrooms on the bare back, the leg stumps bound in tendrils. */
  backMushrooms(H) {
    const { b, body, legH, torsoTop, legs, recipe } = H, r = rng(`${recipe.id}|bm`), up = upOf(H, 'torso'), z = b.torsoD / 2;
    for (const [x, y, s] of [[-0.12, 0.45, 0.34], [0.1, 0.32, 0.28], [0.03, 0.14, 0.24], [-0.14, 0.16, 0.2], [0.15, 0.52, 0.2], [-0.02, 0.56, 0.18]]) mushroom(H, body, V(x, legH + y, z), V(0, 0, 1), up, s, { cap: [0x8c7f86, 0x9a8f80, 0x7f8478][Math.floor(r() * 3)], wide: 1 });
    for (const L of ['L', 'R']) for (let i = 0; i < 4; i++) H.add(legs[L].thigh, 'wrap', C(b.legW * 1.22, -0.05 - i * 0.055, -0.02 - i * 0.055, b.legD * 1.22), ringed(0xb2ac98, `w${L}${i}`, 4));
    void torsoTop;
  },
  /** Fungal rotter: the skin flaking off in bark-like scales, covered in tiny blue dots. */
  blueDots(H) {
    const plates = { front: 1, back: 1, left: 1, right: 1 };
    scatter(H, { key: 'bark', where: /^(torso|upper_arm|forearm|thigh|shin|lump)/, sides: Object.keys(plates), n: 46, gap: 0.075, edge: 0.05 }, (parent, at, n, r) => {
      const u = V(0, 1, 0), s = u.clone().cross(n), a = 0.035 + r() * 0.035, c = at.clone().addScaledVector(n, 0.004), P = (p, q, o) => c.clone().addScaledVector(s, p * a).addScaledVector(u, q * a * 1.3).addScaledVector(n, o);
      sheet(H, parent, 'bark', [P(-1, 1, 0), P(1, 1, 0), P(0.8, -1, 0.045), P(-0.9, -1, 0.04)], 0.012, rough(0x8a8268, `bark${a}`, 0.4, 0.7));
    });
    coat(H, () => {});
    for (const bl of H.blocks) { const p = bl.paint; bl.paint = (ctx, x, y, w, h, side) => { p(ctx, x, y, w, h, side); const r = rng(`${bl.name}|dots|${side}`), c = Math.max(2, Math.round(bl.ppm * 0.014)); for (let i = 0; i < (w * h) / (c * c * 22); i++) fill(ctx, x + r() * w, y + r() * h, c, c, r() < 0.5 ? 0x3a78d8 : 0x6aa8f0); }; }
  },
  /** Fungal feeder: pulsing patches of yellow mould in the folds of fat. */
  yellowMould(H) {
    const { b, body, legH, fx } = H, w = b.torsoW / 2, d = b.torsoD / 2, paint = (ctx, x, y, ww, hh, side) => { fill(ctx, x, y, ww, hh, 0xc8a828); blobs(ctx, x, y, ww, hh, 0xe8d058, 3, Math.min(ww, hh) * 0.25, rng(`ym${side}${ww}`)); blobs(ctx, x, y, ww, hh, 0x8a7018, 2, Math.min(ww, hh) * 0.18, rng(`yn${side}${ww}`)); };
    H.cysts = [];
    for (const [x, y, z, s] of [[-w * 0.55, 0.62, -d - 0.02, 0.16], [w * 0.5, 0.7, -d - 0.02, 0.13], [w * 0.2, 0.06, -d - 0.09, 0.2], [-w - 0.01, 0.4, 0, 0.15], [w + 0.01, 0.25, 0, 0.17], [0.05, 0.5, d + 0.01, 0.22]]) { const n = fx.node(body, 'mould', V(x, legH + b.torsoH * y, z)); H.add(n, 'yellow-mould', B(-s / 2, -s * 0.3, -s * 0.24, s / 2, s * 0.3, s * 0.24), paint); H.cysts.push(n); }
  },
  /** Fungal beekeeper: thick tendrils punched through the scar tissue, creeping over it. */
  thickTendrils(H) {
    scatter(H, { key: 'thick', where: /^(torso|upper_arm|forearm|thigh|shin)/, sides: ['front', 'back', 'left', 'right'], n: 22, gap: 0.12 }, (parent, at, n, r) => {
      const u = V(0, 1, 0), s = u.clone().cross(n), pts = [at.clone().addScaledVector(n, -0.02), at.clone().addScaledVector(n, 0.05)], a = r() * 6.28;
      for (let i = 0; i < 3; i++) pts.push(pts.at(-1).clone().addScaledVector(s, Math.cos(a + i * 0.4) * 0.07).addScaledVector(u, Math.sin(a + i * 0.4) * 0.07).addScaledVector(n, i === 2 ? -0.03 : -0.008));
      chain(H, parent, 'thick-tendril', pts, 0.028, 0.012, ringed(0xb0a68e, `tt${a}`, 3));
      const c = at.clone().addScaledVector(n, 0.002);
      sheet(H, parent, 'puncture', [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([p, q]) => c.clone().addScaledVector(s, p * 0.042).addScaledVector(u, q * 0.042)), 0.012, rough(0x4a1c18, 'pun', 0.3));
    });
  },
  /** Fungal child: cracks over the body with small stalks poking through. */
  cracks(H) {
    const r = rng(`${H.recipe.id}|cr`);
    scatter(H, { key: 'cracks', where: /^(torso|head|upper_arm|forearm|thigh|shin)/, sides: ['front', 'back', 'left', 'right'], n: 20, gap: 0.075, edge: 0.2 }, (parent, at, n, q, name) => {
      if (name === 'head' && n.z < 0) return;
      const u = upOf(H, name), s = V(0, 1, 0).cross(n).normalize(), v = V(0, 1, 0), a = (q() - 0.5) * 1.4, d = v.clone().multiplyScalar(Math.cos(a)).addScaledVector(s, Math.sin(a)), c = at.clone();
      stick(H, parent, 'crack', c.clone().addScaledVector(d, -0.045), c.clone().addScaledVector(d, 0.045), 0.008, 0.004, rough(0x2c2620, 'cr', 0.2));
      bulb(H, parent, c, n, u, 0.05 + r() * 0.03, { cap: 0xbab4a0 });
    });
  },
  /** Fungal boomer, gasbag: swollen spore sacs ready to burst (they pulse: FX cystPulse). */
  sporeSacs(H) {
    const { skin } = H; H.cysts = [];
    scatter(H, { key: 'sacs', where: /^(torso|fat-roll|belly|upper_arm|thigh|head)/, sides: ['front', 'back', 'left', 'right'], n: 13, gap: 0.15, edge: 0.15 }, (parent, at, n, r, name) => {
      if (name === 'head' && n.z < 0) return;
      const s = 0.09 + r() * 0.1, g = H.fx.node(parent, 'sac', at.clone().addScaledVector(n, s * 0.2));
      H.add(g, 'spore-sac', B(-s / 2, -s / 2, -s / 2, s / 2, s / 2, s / 2), (ctx, x, y, w, h, side) => { fill(ctx, x, y, w, h, 0xb9b5a0); blobs(ctx, x, y, w, h, 0xd8d4c0, 2, w * 0.25, rng(`sac${side}${s}`)); fill(ctx, x + w * 0.38, y + h * 0.35, w * 0.24, h * 0.3, 0x3a342c); fill(ctx, x, y + h * 0.85, w, h * 0.15, shade(skin, 0.7)); });
      H.cysts.push(g);
    });
  },
  /** Acidic fungal: open sores drooling yellow-green acid. */
  acidSores(H) {
    H.sores = [];
    scatter(H, { key: 'sores', where: /^(torso|upper_arm|forearm|thigh)/, sides: ['front', 'left', 'right', 'back'], n: 12, gap: 0.14 }, (parent, at, n) => {
      const s = V(0, 1, 0).cross(n), u = V(0, 1, 0), P = (p, q, o) => at.clone().addScaledVector(s, p).addScaledVector(u, q).addScaledVector(n, o);
      sheet(H, parent, 'sore', [P(-0.04, -0.035, 0), P(0.04, -0.035, 0), P(0.04, 0.035, 0), P(-0.04, 0.035, 0)], 0.018, (ctx, x, y, w, h) => { fill(ctx, x, y, w, h, 0x8a8a2a); fill(ctx, x + w * 0.18, y + h * 0.18, w * 0.64, h * 0.64, 0x4a1a10); });
      stick(H, parent, 'acid-run', P(0, -0.01, 0.012), P(0.008, -0.13, 0.012), 0.013, 0.008, rough(0xc0cc30, 'run', 0.2));
      H.sores.push({ parent, at: P(0.008, -0.13, 0.015) });
    });
  },
});
Object.assign(FX, {
  /** Powder sifting off a dusted body. */
  dustFall(H) { const k = big(H), DUST = dustOf(H); H.fx.flake(H.body, V(0, H.legH + H.b.torsoH * 0.7, -H.b.torsoD / 2 - 0.04), { color: DUST[0], size: 0.018 * k, drop: 0.5 * k, n: 3 }); H.fx.flake(H.head, V(H.hs * 0.4, H.hs * 0.6, -H.hs * 0.5), { color: DUST[2], size: 0.016 * k, drop: 0.3 * k, n: 2 }); },
  /** Spores drifting off the growths. */
  spores(H) { const k = big(H); H.fx.puff(H.body, V(0, H.torsoTop, H.b.torsoD * 0.4), { color: 0xc8c6b2, size: 0.09 * k, rise: 0.35 * k, n: 3, haze: true }); H.fx.puff(H.head, V(0, H.hs * 1.1, 0), { color: 0xd4d2c0, size: 0.06 * k, rise: 0.25 * k, n: 2, haze: true }); },
  /** Pollinator: a mist of spores all round it, and a breath of them from the mouth. */
  sporeMist(H) {
    for (const [x, y, z] of [[-0.3, 0.3, -0.15], [0.32, 0.6, 0.1], [0, 0.9, 0.3], [-0.2, 1.3, 0.2], [0.28, 1.35, -0.2]]) H.fx.puff(H.body, V(x, y, z), { color: 0xc4c4b6, size: 0.2, rise: 0.22, n: 2, haze: true });
    H.fx.puff(H.head, V(0, H.hs * 0.2, -H.hs * 0.65), { color: 0xdedccc, size: 0.07, rise: 0.12, n: 3, haze: true });
  },
  /** Fungal boomer: frothing grey sludge from the mouth. */
  greySludge(H) { H.fx.drip(H.head, V(0, H.hs * 0.2, -H.hs * 0.54), { color: 0x9a988c, size: 0.05, drop: 0.55, n: 4 }); },
  /** Acid falling from the sores and the slimy caps. */
  soreDrip(H) { for (const q of (H.sores ?? []).slice(0, 5)) H.fx.drip(q.parent, q.at, { color: 0xc0cc30, size: 0.025, drop: 0.35, n: 1 }); },
});


const dusted = (id, base, o = {}) => make(id, base, { ...o, more: [...(o.more ?? []), 'sporeDust'], moreFx: ['dustFall'] });
const stalk = (id, base, o = {}) => make(id, base, { ...o, more: [...(o.more ?? []), 'fungusStalk'] });
const fungal = (id, base, o = {}) => make(id, base, { ...o, more: [...(o.more ?? []), 'fungalBody'], fx: o.fx ?? ['spores'] });

export const FUNGUS_RECIPES = [
  // Plain zombie.
  dusted('mon_zombie_dusted', 'mon_zombie', { hair: 0x4a4038, face: { eyes: 'oily', brows: 'flat', mouth: 'gape', marks: [] }, outfit: { style: 'hoodie', top: 0x6a7a5a } }),
  stalk('mon_zombie_fungalize', 'mon_zombie', { pose: 'flail', hairStyle: 'receding', face: { eyes: 'uneven', brows: 'raised', mouth: 'gape', marks: ['blood_forehead'] }, outfit: { style: 'tshirt', sleeves: 'short', top: 0x7a5a4a } }),
  fungal('mon_zombie_fungus', 'mon_zombie', { pose: 'crooked', skin: 0x8f9684, hair: null, face: { eyes: 'empty', brows: 'none', mouth: 'gape', marks: ['rot'] }, outfit: { top: 0x5a6058 }, wear: { tears: 1 }, fungus: { n: 26 } }),
  // Gasbag. The stalk alone is the point: "a cherry or upside down lollipop".
  dusted('mon_gasbag_dusted', 'mon_zombie_gasbag'),
  stalk('mon_gasbag_fungalize', 'mon_zombie_gasbag', { stalk: { size: 1.5, color: 0xa09c90 }, skin: 0x8c7a7a, outfit: { top: 0x8c7a7a, shoes: 0x6c5e5e }, face: { eyes: 'empty', brows: 'sad', mouth: 'small_open' } }),
  fungal('mon_zombie_gasbag_fungus', 'mon_zombie_gasbag', { gear: ['sporeSacs'], skin: 0x84867c, face: { eyes: 'empty', brows: 'none', mouth: 'gape' }, fungus: { n: 20, kinds: ['bulb', 'cap', 'bulb'], face: 'tendrils', mouth: 3, mould: { k: 1.1, colors: [0xa4a694, 0x92957f, 0xbcbca8] } }, fx: ['cystPulse', 'spores'] }),
  // Child. CDDA gives these the adult 62.5 L: the child body, 1.16 times as large.
  dusted('mon_zombie_child_dusted', 'mon_zombie_child', { pose: 'stagger', hairStyle: 'messy', gear: [], face: { eyes: 'cloudy', brows: 'raised', mouth: 'small_open', marks: [] }, outfit: { top: 0x6a9a6a } }),
  stalk('mon_zombie_child_fungalize', 'mon_zombie_child', { pose: 'stand', hair: 0x4a3020, face: { eyes: 'narrow', brows: 'flat', mouth: 'small_open', marks: [] }, gear: [], stalk: { size: 0.9 }, wear: { blood: 0, tears: 0.2 }, outfit: { top: 0x7aa0c0, pants: 0x6a5a8a } }),
  fungal('mon_zombie_child_fungus', 'mon_zombie_child', { pose: 'hunched', hair: null, skin: 0x8c9480, gear: ['cracks'], face: { eyes: 'empty', brows: 'none', mouth: 'small_open', marks: [] }, wear: { blood: 0, tears: 0.6 }, outfit: { top: 0x8a7c50, pants: 0x4c566a }, fungus: { n: 9, size: 0.08, face: 'eyes', head: 5, mould: { k: 1.5 } } }),
  // Smoker (its recipe is in monsters-human-zombies.js).
  () => dusted('mon_zombie_smoker_dusted', 'mon_zombie_smoker'),
  () => stalk('mon_zombie_smoker_fungalize', 'mon_zombie_smoker', { pose: 'hunched' }),
  () => fungal('mon_zombie_smoker_fungus', 'mon_zombie_smoker', { pose: 'crooked', fungus: { n: 24, face: 'tendrils', mouth: 3, kinds: ['cap', 'shelf', 'bulb'], cap: 0xa39a86, mould: { k: 0.9 } }, fx: ['sporeMist'] }),
  // Skeletons: the bone keeps its shape, the fungus comes out of the crevices.
  dusted('mon_skeleton_dusted', 'mon_skeleton', { more: ['boneSpurs'] }),
  stalk('mon_skeleton_fungalize', 'mon_skeleton', { more: ['boneSpurs'], pose: 'hunched' }),
  fungal('mon_skeleton_fungus', 'mon_skeleton', { more: ['boneSpurs'], pose: 'crooked', fungus: { n: 26, size: 0.11, kinds: ['shelf', 'cap', 'tendril'], body: /^(core|pelvis|collarbone|sternum|spine|rib)/, limb: /^(humerus|femur|tibia|forearm-bone|biceps|thigh-muscle|calf)/, face: 'eyes', cap: 0x8a7e72, mould: { k: 0.35 } }, fx: ['spores', 'goo'] }),
  dusted('mon_skeleton_brute_dusted', 'mon_skeleton_brute'),
  stalk('mon_skeleton_brute_fungalize', 'mon_skeleton_brute', { stalk: { size: 1.2 } }),
  fungal('mon_skeleton_brute_fungus', 'mon_skeleton_brute', { fungus: { n: 32, size: 0.13, kinds: ['shelf', 'shelf', 'cap', 'bulb'], body: /^(core|pelvis|collarbone|calc-back|rib)/, limb: /^(humerus|femur|tibia|forearm-bone|calc-pauldron|biceps|thigh-muscle)/, face: 'eyes', cap: 0x7e8a72, mould: { k: 0.35 } }, fx: ['spores', 'goo'] }),
  // The juggernaut (monsters-human-zombies.js).
  () => dusted('mon_skeleton_hulk_dusted', 'mon_skeleton_hulk'),
  () => stalk('mon_skeleton_hulk_fungalize', 'mon_skeleton_hulk', { stalk: { size: 1.3 }, proportions: { head: 0.56, headDrop: -0.08 } }),
  () => fungal('mon_skeleton_hulk_fungus', 'mon_skeleton_hulk', { fungus: { n: 44, size: 0.15, kinds: ['shelf', 'cap', 'bulb', 'tendril'], body: /^(torso|jug-|core)/, limb: /^(upper_arm|forearm|thigh|shin|jug-limb)/, face: 'eyes', cap: 0x86766e, mould: { k: 0.4 } }, fx: ['spores', 'dustFall'] }),
  // Boomer.
  dusted('mon_boomer_dusted', 'mon_boomer', { fx: ['sludge', 'heave'] }),
  stalk('mon_boomer_fungalize', 'mon_boomer', { hairStyle: 'receding', face: { eyes: 'cloudy', brows: 'raised', mouth: 'gape' }, outfit: { pants: 0x5a4a3a } }),
  fungal('mon_boomer_fungus', 'mon_boomer', { skin: 0xb0ada0, hair: null, outfit: { top: 0xb0ada0, pants: 0x4a4a46 }, wear: { wounds: 0.1 }, fungus: { n: 22, face: null, cap: 0x9a8890, mould: { k: 1.1 } }, more: ['greyFroth'], fx: ['greySludge', 'heave', 'spores'] }),
  // Wretch: the same child-sized body at the official 62.5 L.
  dusted('mon_zombie_wretch_dusted', 'mon_zombie_wretch', { gear: ['chestFlower'], wear: { wounds: 0, blood: 0, tears: 0.4 }, face: { eyes: 'narrow', brows: 'sad', mouth: 'small_open', marks: [] }, fx: ['hivePulse'] }),
  stalk('mon_zombie_wretch_fungalize', 'mon_zombie_wretch', { gear: ['chestFlower'], hair: 0x2a2220, wear: { wounds: 0, blood: 0, tears: 0.4 }, outfit: { top: 0xb89a6a, pants: 0x4a5a4a }, face: { eyes: 'h_happy', brows: 'raised', mouth: 'h_smile', marks: [] }, fx: ['hivePulse'] }),
  fungal('mon_fungal_wretch', 'mon_zombie_wretch', { hair: null, skin: 0x9a9a88, wear: { wounds: 0, blood: 0, tears: 0.8 }, face: { eyes: 'empty', brows: 'none', mouth: 'gape', marks: [] }, more: ['hiveFungus'], fungus: { n: 10, size: 0.09, body: /^torso/, face: null, head: 5, mould: { k: 1.2 } }, fx: ['hivePulse', 'swarm', 'spores'] }),
  // Runner.
  dusted('mon_zombie_runner_dusted', 'mon_zombie_runner', { pose: 'stance', stance: { lean: 0.22, step: 0.5, arms: 0.5 } }),
  stalk('mon_zombie_runner_fungalize', 'mon_zombie_runner', { hair: 0x8a5a2a, hairStyle: 'short', outfit: { top: 0x7a3a3a, pants: 0x3a4250 }, face: { eyes: 'cloudy', brows: 'raised', mouth: 'drool' } }),
  fungal('mon_zombie_runner_fungal', 'mon_zombie_runner', { pose: 'stance', stance: { lean: 0.3, step: 0.35, arms: 0.9 }, hair: null, skin: 0x9c9a86, more: ['fungalSplints'], outfit: { top: 0x4e5866 }, face: { eyes: 'empty', brows: 'none', mouth: 'gape', marks: [] }, fungus: { n: 14, limb: /^(upper_arm|forearm)/, face: 'eyes', mould: { k: 0.8 } } }),
  // Rotter.
  dusted('mon_zombie_rot_dusted', 'mon_zombie_rot'),
  stalk('mon_zombie_rot_fungalize', 'mon_zombie_rot', { pose: 'hunched', hair: null, face: { eyes: 'uneven', brows: 'sad', mouth: 'gape' }, outfit: { top: 0x5a4a50 } }),
  fungal('mon_zombie_rot_fungal', 'mon_zombie_rot', { pose: 'crooked', hair: null, skin: 0x84806c, outfit: { top: 0x84806c, sleeves: 'none', pants: 0x6a6654, shoes: 0x6a6654 }, gear: ['lumps', 'blueDots'], wear: { wounds: 0, rash: 0 }, face: { eyes: 'empty', brows: 'none', mouth: 'gape', marks: [] }, fungus: { n: 12, face: 'covered', kinds: ['shelf', 'cap'], cap: 0x5a6a80, mould: { k: 0.8 } }, fx: ['spores', 'scabFlakes'] }),
  // Tough.
  dusted('mon_zombie_tough_dusted', 'mon_zombie_tough'),
  stalk('mon_zombie_tough_fungalize', 'mon_zombie_tough', { hairStyle: 'bald', hair: null, face: { eyes: 'narrow', brows: 'angry', mouth: 'grimace' }, outfit: { top: 0x8a3a30 } }),
  fungal('mon_zombie_tough_fungal', 'mon_zombie_tough', { hair: null, skin: 0x8e907c, more: ['fungalPoints'], fungus: { n: 26, size: 0.14, limb: /^(upper_arm|thigh|shin)/, face: 'covered', cap: 0x7a7464, mould: { k: 1.1 } } }),
  // Brute.
  dusted('mon_zombie_brute_dusted', 'mon_zombie_brute'),
  stalk('mon_zombie_brute_fungalize', 'mon_zombie_brute', { wear: { wounds: 0.9 }, stalk: { size: 1.15 } }),
  fungal('mon_zombie_brute_fungal', 'mon_zombie_brute', { more: ['fungalSwell'], skin: 0x8c8c78, fungus: { n: 30, front: 0.6, back: 0.3, limbs: 0.1, size: 0.13, face: 'covered', cap: 0x94807e, mould: { k: 0.9 } } }),
  // Hulk.
  dusted('mon_zombie_hulk_dusted', 'mon_zombie_hulk'),
  stalk('mon_zombie_hulk_fungalize', 'mon_zombie_hulk', { stalk: { size: 1.4 }, face: { eyes: 'uneven', mouth: 'gape' } }),
  fungal('mon_zombie_hulk_fungal', 'mon_zombie_hulk', { skin: 0x868672, outfit: { top: 0x868672 }, fungus: { n: 90, size: 0.12, front: 0.3, back: 0.25, limbs: 0.45, face: 'covered', kinds: ['cap', 'bulb', 'tendril', 'cap'], cap: 0x8c8690, mould: { k: 1.2 } } }),
  // Crawler.
  dusted('mon_zombie_crawler_dusted', 'mon_zombie_crawler'),
  stalk('mon_zombie_crawler_fungalize', 'mon_zombie_crawler', { hair: 0x2a2624, hairStyle: 'short', outfit: { top: 0x6a4a5a, style: 'tshirt', sleeves: 'short' }, face: { eyes: 'cloudy', brows: 'raised', mouth: 'gape' } }),
  fungal('mon_zombie_crawler_fungal', 'mon_zombie_crawler', { hair: null, skin: 0x929682, swellLegs: false, more: ['fungalSwell', 'backMushrooms'], outfit: { top: 0x929682, sleeves: 'none' }, face: { eyes: 'empty', brows: 'none' }, fungus: { n: 10, body: /^nothing/, face: 'tendrils', mouth: 3, mould: { k: 0.9 } } }),
  // Fat: CDDA gives these 62.5 L (the fat zombie itself has 93.75 L), so a slightly smaller fat body.
  dusted('mon_zombie_fat_dusted', 'mon_zombie_fat', {}),
  stalk('mon_zombie_fat_fungalize', 'mon_zombie_fat', { outfit: { top: 0x5a7a80 }, hairStyle: 'short', face: { eyes: 'cloudy', mouth: 'drool' } }),
  fungal('mon_zombie_fat_fungus', 'mon_zombie_fat', { skin: 0x989a84, hair: null, gear: ['fatRolls', 'yellowMould'], outfit: { style: 'tank', top: 0x989a84, sleeves: 'none' }, fungus: { n: 64, size: 0.09, kinds: ['bulb', 'cap', 'tendril', 'bulb'], face: 'tendrils', mould: { k: 0.8 } }, fx: ['heave', 'cystPulse', 'spores'] }),
  // Beekeeper.
  dusted('mon_beekeeper_dusted', 'mon_beekeeper'),
  stalk('mon_beekeeper_fungalize', 'mon_beekeeper', { face: { eyes: 'squint_angry', mouth: 'grimace' }, outfit: { pants: 0x3a4438 } }),
  fungal('mon_beekeeper_fungal', 'mon_beekeeper', { more: ['thickTendrils'], fungus: { n: 9, size: 0.11, face: 'tendrils', mouth: 0, head: 3, mould: { k: 0.3 } }, fx: ['scabFlakes', 'spores'] }),
  // Acidic.
  dusted('mon_zombie_acidic_dusted', 'mon_zombie_acidic'),
  stalk('mon_zombie_acidic_fungalize', 'mon_zombie_acidic', { hairStyle: 'short', stalk: { color: 0xa5a080 }, outfit: { style: 'tank', sleeves: 'none', top: 0x6a5a4a }, face: { eyes: 'cloudy', brows: 'raised', mouth: 'gape' } }),
  fungal('mon_zombie_fungus_acidic', 'mon_zombie_acidic', { pose: 'crooked', hair: null, skin: 0xa8a878, more: ['acidSores'], fungus: { n: 26, size: 0.15, kinds: ['cap'], cap: 0x9aa040, stem: 0xd0cba8, slime: 0xc0cc30, face: null, mould: { k: 0.4, colors: [0xa4a070, 0x8c8c58, 0xb8b490] } }, fx: ['soreDrip', 'spores'] }),
];
void facets; void flesh; void wounds;

Object.assign(GEAR, {
  /** Fungal boomer: grey froth heaped at the mouth and run down the chin. */
  greyFroth(H) {
    const { head, hs, recipe } = H, p = rough(0xa8a698, `${recipe.id}|froth`, 0.4), f = -hs / 2;
    for (const [x, y, s] of [[-0.12, 0.24, 0.16], [0.08, 0.26, 0.18], [0, 0.12, 0.2], [0.14, 0.1, 0.12], [-0.1, 0.0, 0.15], [0.03, -0.1, 0.12]]) H.add(head, 'froth', B(hs * (x - s / 2), hs * (y - s / 2), f - hs * s * 0.5, hs * (x + s / 2), hs * (y + s / 2), f + 0.01), p);
  },
  /**
   * Dusted wretch: the chest opened like a flower: petals of skin and rib folded back round a hollow
   * where something moves. Bloodless: pale skin, bone and shadow.
   */
  chestFlower(H) {
    const { b, body, legH, torsoTop, skin, recipe, fx } = H, d = b.torsoD / 2, w = b.torsoW / 2, cy = (legH + torsoTop) / 2 + 0.02, dark = rough(0x3a2830, `${recipe.id}|hollow`, 0.4, 0.7, 1.4);
    H.add(body, 'hollow', B(-w * 0.62, cy - w * 0.66, -d - 0.008, w * 0.62, cy + w * 0.66, -d + 0.01), dark);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.2, c = V(Math.cos(a), Math.sin(a), 0), s = V(-c.y, c.x, 0), root = V(0, cy, -d).addScaledVector(c, w * 0.55), tip = root.clone().addScaledVector(c, 0.09).add(V(0, 0, -0.15));
      const P = (p, k, o) => p.clone().addScaledVector(s, k).addScaledVector(V(0, 0, -1), o);
      sheet(H, body, 'petal', [P(root, -0.05, 0), P(root, 0.05, 0), P(tip, 0.028, 0), P(tip, -0.028, 0)], 0.016, (ctx, x, y, ww, hh, side) => { fill(ctx, x, y, ww, hh, side === 'front' ? 0xb07a80 : shade(skin, 0.95)); fill(ctx, x + ww * 0.44, y, ww * 0.12, hh, 0xd8d0b8); });
    }
    const n = fx.node(body, 'hive', V(0, cy, -d - 0.03));
    for (const [x, y, s] of [[-0.035, 0.02, 0.07], [0.04, 0.03, 0.06], [0, -0.04, 0.075]]) H.add(n, 'inner', B(x - s / 2, y - s / 2, -s / 2, x + s / 2, y + s / 2, s / 2), rough(0x9a6a72, `in${x}`, 0.3));
    H.hive = n;
  },
});
