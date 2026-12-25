// Rats that walk like people: block humanoids (humanoid.js) with a rodent's head, feet and tail.
import * as THREE from 'three';
import { GEAR, solid } from './humanoid.js';
import { fill, rng, shade } from './paint.js';

const B = (x0, y0, z0, x1, y1, z1) => new THREE.Box3(new THREE.Vector3(x0, y0, z0), new THREE.Vector3(x1, y1, z1));
const C = (w, y0, y1, d, x = 0, z = 0) => B(x - w / 2, y0, z - d / 2, x + w / 2, y1, z + d / 2);
const hair = (hex, key) => solid(hex, (ctx, x, y, w, h, side) => { const r = rng(`${key}|${side}`); for (let i = 0; i < w * h * .10; i++) fill(ctx, x + Math.floor(r() * w), y + Math.floor(r() * h), 1, 2, shade(hex, r() < .5 ? .85 : 1.13)); });
/** A block on a node of its own, so it can lean. */
const turned = (H, parent, name, at, rot, box, paint, opts) => { const g = new THREE.Group(); g.name = name + '-joint'; g.position.set(...at); g.rotation.set(...rot); parent.add(g); H.add(g, name, box, paint, opts); return g; };

Object.assign(GEAR, {
  /** Snout, cheeks, incisors, whiskers, round ears: `rat: { ear, snout, pink, cheeks }`. */
  ratHead(H) {
    const { hs, head, add, recipe } = H, { ear = .5, snout = .55, pink = 0xc98a88, cheeks = 0, teeth = .16 } = recipe.rat, fur = recipe.skin, z = -hs / 2, key = recipe.id;
    add(head, 'snout-base', B(-hs * .33, hs * .06, z - hs * snout * .55, hs * .33, hs * .50, z), hair(fur, key + 'sb'));
    add(head, 'snout', B(-hs * .21, hs * .10, z - hs * snout, hs * .21, hs * .39, z - hs * snout * .55), hair(shade(fur, 1.06), key + 'sn'));
    add(head, 'rat-nose', B(-hs * .11, hs * .29, z - hs * snout - .018, hs * .11, hs * .43, z - hs * snout + .012), solid(pink));
    add(head, 'chin', B(-hs * .16, hs * .00, z - hs * snout * .78, hs * .16, hs * .10, z), hair(shade(fur, 1.12), key + 'ch'));
    for (const s of [-1, 1]) {
      add(head, 'bead-eye', C(hs * .19, hs * .53, hs * .73, .026, s * hs * .31, z - .006), solid(recipe.eye, (ctx, x, y, w, h, side) => { if (side === 'front') { fill(ctx, x + w * .15, y + h * .12, Math.max(1, w * .3), Math.max(1, h * .3), 0xf4f0e8); fill(ctx, x, y + h * .8, w, h * .2, shade(recipe.eye, .6)); } }));
      const x = s > 0 ? [.01, .09] : [-.09, -.01];
      add(head, 'incisor', B(hs * x[0], hs * (.12 - teeth), z - hs * snout - .004, hs * x[1], hs * .13, z - hs * snout + .012), solid(0xe6cf78));
      if (cheeks) add(head, 'stuffed-cheek', B(s > 0 ? hs * .30 : -hs * (.30 + cheeks), hs * .02, z - hs * snout * .42, s > 0 ? hs * (.30 + cheeks) : -hs * .30, hs * .42, z + hs * .16), hair(shade(fur, 1.08), key + 'cc'));
      for (const k of [0, 1, 2]) turned(H, head, 'whisker', [s * hs * .21, hs * (.31 - k * .06), z - hs * snout * .80], [0, 0, s * (.25 - k * .25)], s > 0 ? B(0, -.003, -.003, hs * .55, .003, .003) : B(-hs * .55, -.003, -.003, 0, .003, .003), solid(0xd6cbb8));
      const g = turned(H, head, 'rat-ear', [s * hs * .38, hs * .92, hs * .06], [0, 0, -s * .38], C(hs * ear, 0, hs * ear, .035), hair(fur, key + 'e'));
      add(g, 'rat-ear-top', C(hs * ear * .62, hs * ear, hs * ear * 1.18, .035), hair(fur, key + 'et')); add(g, 'rat-ear-inner', C(hs * ear * .62, hs * ear * .14, hs * ear * .94, .010, 0, -.022), solid(pink));
    }
  },
  /** Bare tail in links behind the hips; long clawed feet and thin hands; a pale bib. */
  ratBody(H) {
    // Fur grain over every bare part.
    for (const bl of H.blocks) if (/^(torso|neck|head|upper_arm|forearm|thigh|shin|hand)/.test(bl.name) && (H.recipe.outfit.style === 'nude' || /^head/.test(bl.name))) { const flatPaint = bl.paint; bl.paint = (ctx, x, y, w, h, side) => { flatPaint(ctx, x, y, w, h, side); const r = rng(`${bl.name}|${side}`); for (let i = 0; i < w * h * .13; i++) fill(ctx, x + Math.floor(r() * w), y + Math.floor(r() * h), 1, 2, shade(H.recipe.skin, r() < .5 ? .84 : 1.12)); }; }
    const { b, body, legH, torsoTop, legs, arms, add, recipe } = H, pink = recipe.rat.pink ?? 0xc98a88, d = b.torsoD / 2;
    let at = [0, legH + .06, d - .01], parent = body;
    [.75, .12, -.10, -.30, -.42, -.35].forEach((tilt, i) => { const L = .17, w = .052 - i * .007; parent = turned(H, parent, 'rat-tail' + i, at, [tilt, i ? .14 : .18, 0], B(-w / 2, -w / 2, -.004, w / 2, w / 2, L), solid(pink, (ctx, x, y, ww, hh, side) => { if (side === 'front' || side === 'back') return; for (let k = 0; k < 5; k++) (side === 'top' || side === 'bottom') ? fill(ctx, x, y + hh * k / 5, ww, 1, shade(pink, .75)) : fill(ctx, x + ww * k / 5, y, 1, hh, shade(pink, .75)); })); at = [0, 0, L - .01]; });
    if (recipe.rat.bib) add(body, 'pale-bib', B(-b.torsoW * .30, legH + .05, -d - .010, b.torsoW * .30, torsoTop - .06, -d), hair(recipe.rat.bib, recipe.id + 'bib'));
    for (const L of ['L', 'R']) {
      if (!recipe.rat.boots) { add(legs[L].shin, 'long-foot', B(-b.legW * .42, -b.shin - b.foot, b.legD / 2 - b.footD - .05, b.legW * .42, -b.shin - b.foot * .30, b.legD / 2 - b.footD), solid(pink)); for (const k of [-1, 0, 1]) add(legs[L].shin, 'toe-claw', C(.012, -b.shin - b.foot, -b.shin - b.foot * .62, .034, k * b.legW * .28, b.legD / 2 - b.footD - .062), solid(0x3a2e28)); }
      if (!recipe.outfit.gloves) for (const k of [-1, 0, 1]) add(arms[L].hand, 'finger-claw', C(.012, -b.hand - .038, -b.hand, .014, k * b.handW * .30, -b.armD * .30), solid(0x3a2e28));
    }
  },
  /** The hoard: teaspoon and watch in the mouth, a sack of glitter on the back, a bottle cap necklace. */
  shinyHoard(H) {
    const { b, body, head, hs, legH, torsoTop, arms, add, recipe } = H, d = b.torsoD / 2, z = -hs / 2 - hs * recipe.rat.snout, gold = 0xe0b83a, steel = 0xc6ccd2;
    turned(H, head, 'spoon', [hs * .16, hs * .10, z + .05], [0, .5, -.12], B(0, -.007, -.007, .15, .007, .007), solid(steel), { metal: true }); turned(H, head, 'spoon-bowl', [hs * .16 + .125, hs * .07, z - .02], [0, .5, -.12], B(0, -.010, -.024, .058, .010, .024), solid(steel), { metal: true });
    for (let i = 0; i < 4; i++) add(head, 'watch-chain', C(.012, hs * .06 - .030 * (i + 1), hs * .06 - .030 * i, .012, -hs * .12, z + .03), solid(i % 2 ? gold : shade(gold, .75)), { metal: true });
    add(head, 'pocket-watch', C(.056, hs * .06 - .170, hs * .06 - .114, .016, -hs * .12, z + .03), solid(gold, (ctx, x, y, w, h, side) => { if (side === 'front') { fill(ctx, x + w * .2, y + h * .2, w * .6, h * .6, 0xf2ead2); fill(ctx, x + w * .45, y + h * .25, w * .12, h * .3, 0x222222); } }), { metal: true });
    add(body, 'hoard-sack', B(-b.torsoW * .46, legH + .10, d, b.torsoW * .46, torsoTop - .05, d + .13), solid(0x8a7350, (ctx, x, y, w, h, side) => { const r = rng('sack' + side); for (let i = 0; i < 9; i++) fill(ctx, x + r() * w, y + r() * h, 3, 1, 0x6d5a3c); if (side === 'back') fill(ctx, x + w * .2, y + h * .5, w * .3, h * .22, 0x5a7a8c); }));
    [[-.07, .05, steel], [.02, .07, gold], [.08, .03, 0xd0503a]].forEach(([x, k, c], i) => add(body, 'sack-shiny' + i, C(.040, torsoTop - .06, torsoTop - .05 + k, .040, x, d + .06), solid(c), { metal: true }));
    for (const s of [-1, 1]) add(body, 'sack-strap', B(s * b.torsoW * .30 - .016, legH + .20, -d - .012, s * b.torsoW * .30 + .016, torsoTop + .006, d + .01), solid(0x5f4c30));
    for (let i = 0; i < 5; i++) { const x = (i - 2) * b.torsoW * .17, y = torsoTop - .05 - (2 - Math.abs(i - 2)) * .030; add(body, 'cap-necklace', C(.036, y - .018, y + .018, .012, x, -d - .016), solid([gold, steel, 0xc93a34, steel, gold][i]), { metal: true }); }
    add(arms.R.hand, 'clutched-coin', C(.046, -b.hand * .85, -b.hand * .85 + .046, .012, 0, -b.armD * .56), solid(gold), { metal: true });
  },
  /** Wind curling round the body with leaves and dust in it. */
  windEddies(H) {
    const { body, legH, torsoTop, fx } = H, rows = [[.10, .40, 0], [legH + .06, .33, 1.2], [torsoTop - .04, .37, 2.4]];
    rows.forEach(([y, R, ph], k) => { const node = fx.node(body, 'eddy', new THREE.Vector3(0, y, 0)); for (let i = 0; i < 9; i++) { const a = ph + i * .50, L = R * .54; turned(H, node, 'eddy-streak', [Math.cos(a) * R, i * .016, Math.sin(a) * R], [0, -a + Math.PI / 2, .03], B(-L / 2, -.006, -.004, L / 2, .010 + (i < 6 ? .010 : 0), .004), solid(0xe6f0f4), { haze: true }); } fx.sway(node, { amount: .08, phase: k / 3 }); });
    const r = rng('debris'); for (let i = 0; i < 12; i++) { const a = i * 2.4, R = .32 + (i % 3) * .045, y = .12 + i * (torsoTop + .15) / 12, node = fx.node(body, 'debris', new THREE.Vector3(Math.cos(a) * R, y, Math.sin(a) * R)); turned(H, node, 'debris', [0, 0, 0], [r() * 2, r() * 2, r() * 2], i % 3 === 0 ? B(-.028, -.004, -.018, .028, .004, .018) : C(.026, -.013, .013, .020), solid([0x7a8a3a, 0xa86a34, 0x8d8880, 0xe0dccf][i % 4])); fx.jitter(node, { amount: .030, phase: i / 12 }); }
  },
  /** Torn lab wrap, a wristband with a number and electrodes on the skull. */
  labEscapee(H) {
    const { b, body, head, hs, legH, arms, add } = H, w = b.torsoW / 2, d = b.torsoD / 2, cloth = 0xa9c4c9;
    add(body, 'lab-wrap', B(-w - .012, legH - .10, -d - .014, w + .012, legH + .20, d + .012), solid(cloth, (ctx, x, y, ww, h) => { for (let k = 0; k < 4; k++) fill(ctx, x, y + h * (k + .4) / 4, ww, 1, shade(cloth, .84)); }));
    add(body, 'wrap-knot', C(.05, legH + .12, legH + .18, .03, w * .5, -d - .022), solid(shade(cloth, .88))); add(arms.L.fore, 'wristband', C(b.armW * 1.12, -b.forearm, -b.forearm + .035, b.armD * 1.10), solid(0xf0f0ea, (ctx, x, y, ww, h) => fill(ctx, x + ww * .2, y + h * .4, ww * .5, 1, 0x222222)));
    for (const s of [-1, 0, 1]) { add(head, 'electrode', C(.034, hs, hs + .016, .034, s * hs * .24, -hs * .18), solid(0xd6d9dc)); add(head, 'electrode-wire', C(.008, hs, hs + .014, hs * .55, s * hs * .24, hs * .10), solid([0xc93a34, 0x2f6fc0, 0x3a9a4a][s + 1])); }
  },
  /** Cavalry of the old court: plumed hat, tabard with a silver cross, lace, cape, baldric, boot tops. */
  mousquetaire(H) {
    const { b, body, head, hs, legH, torsoTop, arms, legs, add } = H, w = b.torsoW / 2, d = b.torsoD / 2, blue = 0x2c4f9a, silver = 0xdfe3ea, felt = 0x2b2430, red = 0xb82f38, lace = 0xf2eee2;
    add(head, 'felt-brim', B(-hs * .92, hs * .96, -hs * .80, hs * .78, hs * 1.02, hs * .82), solid(felt)); turned(H, head, 'turned-brim', [hs * .78, hs * .98, 0], [0, 0, 1.15], B(0, -.008, -hs * .70, hs * .36, .008, hs * .70), solid(shade(felt, 1.25))); add(head, 'felt-crown', C(hs * .84, hs * 1.02, hs * 1.34, hs * .84), solid(felt, (ctx, x, y, ww, h, side) => { if (side !== 'top' && side !== 'bottom') fill(ctx, x, y + h * .68, ww, h * .32, red); }));
    for (let i = 0; i < 5; i++) turned(H, head, 'plume' + i, [hs * .44, hs * (1.12 + [0, .16, .22, .14, -.02][i]), hs * (-.12 + i * .24)], [[-.75, -.35, .1, .6, 1.0][i], .1, -.12], B(-.018, -.022, -.01, .018, .040, hs * .34), solid(i % 2 ? 0xe9e6de : 0xffffff));
    const cross = (ctx, x, y, ww, h) => { const X = (a, c, e, f, k) => fill(ctx, x + ww * a, y + h * c, Math.max(1, ww * e), Math.max(1, h * f), k); X(.42, .14, .16, .62, silver); X(.18, .34, .64, .14, silver); X(.38, .10, .24, .05, silver); X(.38, .74, .24, .05, silver); X(.12, .30, .08, .22, silver); X(.80, .30, .08, .22, silver); X(.46, .38, .08, .06, 0xc9a33a); };
    add(body, 'tabard-front', B(-w * .92, legH - .16, -d - .022, w * .92, torsoTop - .01, -d - .004), solid(blue, (ctx, x, y, ww, h, side) => { if (side === 'front') { cross(ctx, x, y, ww, h); fill(ctx, x, y + h - 2, ww, 2, silver); fill(ctx, x, y, 1, h, silver); fill(ctx, x + ww - 1, y, 1, h, silver); } }));
    add(body, 'cape', B(-w * 1.18, legH - .26, d + .006, w * 1.18, torsoTop, d + .030), solid(shade(blue, .78), (ctx, x, y, ww, h, side) => { if (side === 'back') { cross(ctx, x, y, ww, h * .8); for (let k = 1; k < 5; k++) fill(ctx, x + ww * k / 5, y + h * .75, 1, h * .25, shade(blue, .55)); } })); for (const s of [-1, 1]) add(body, 'cape-shoulder', C(b.armW * 1.25, torsoTop - .05, torsoTop + .012, b.torsoD + .05, s * (w + b.armW * .45), .01), solid(shade(blue, .85)));
    add(body, 'lace-collar', C(b.torsoW * .82, torsoTop - .035, torsoTop + .016, b.torsoD + .062), solid(lace, (ctx, x, y, ww, h, side) => { if (side !== 'top') for (let k = 0; k < 6; k++) fill(ctx, x + ww * (k + .3) / 6, y + h * .55, ww * .06, h * .45, 0xc9c3b2); }));
    turned(H, body, 'baldric', [0, legH + b.torsoH * .48, -d - .030], [0, 0, .55], B(-.020, -b.torsoH * .46, -.006, .020, b.torsoH * .46, .006), solid(0x8a5a2c, (ctx, x, y, ww, h) => { fill(ctx, x, y, 1, h, 0xd6ae4a); fill(ctx, x + ww - 1, y, 1, h, 0xd6ae4a); }));
    turned(H, body, 'scabbard', [-w - .035, legH + .02, 0], [-.75, 0, 0], B(-.012, -.44, -.014, .012, .04, .014), solid(0x2c2226)); for (const L of ['L', 'R']) { add(arms[L].fore, 'lace-cuff', C(b.armW * 1.35, -b.forearm, -b.forearm + .035, b.armD * 1.35), solid(lace)); add(legs[L].shin, 'boot-cuff', C(b.legW * 1.42, -b.shin * .34, -b.shin * .06, b.legD * 1.42), solid(0x5f3f26)); add(legs[L].shin, 'spur', C(.012, -b.shin - b.foot * .4, -b.shin - b.foot * .1, .05, 0, b.legD / 2 + .025), solid(0xc9a33a), { metal: true }); }
    // Rapier held forward and up, cup hilt at the fist.
    const g = turned(H, arms.R.hand, 'rapier-blade', [0, -b.hand * .6, 0], [.35, 0, 0], B(-.006, -.013, -.80, .006, .013, -.06), solid(0xd6dce2), { metal: true }); add(g, 'rapier-grip', B(-.012, -.013, -.05, .012, .013, .07), solid(0x3a2620)); add(g, 'cup-hilt', B(-.050, -.050, -.075, .050, .050, -.045), solid(0xc9a33a), { metal: true }); add(g, 'pommel', B(-.019, -.019, .07, .019, .019, .10), solid(0xc9a33a), { metal: true });
  },
});

// 20 L stretched over five feet of rat: narrow trunk, thin limbs, long feet.
const slim = { head: .205, neck: .03, torsoH: .50, torsoW: .255, torsoD: .155, thigh: .30, shin: .27, foot: .055, footD: .21, legW: .098, legD: .105, armW: .068, armD: .072, upperArm: .235, forearm: .215, hand: .085, handW: .072, hunch: .045, headDrop: -.02 };
const base = { body: 'standard', hair: null, hairStyle: 'bald', noPrint: true, wear: {} };
export const RATFOLK = {
  // Wood-rat brown; cheeks and hands full of loot, reaching for more.
  pack_rat: { ...base, pose: 'reach', skin: 0x8a6d4a, eye: 0x120e10, face: { eyes: 'h_dot', brows: 'none', mouth: 'h_neutral' }, outfit: { style: 'nude' }, proportions: slim, rat: { ear: .58, snout: .52, cheeks: .16, bib: 0xcdb48c, pink: 0xb5807a }, gear: ['ratHead', 'ratBody', 'shinyHoard'] },
  // White mouse, red eyes, dish ears, wind for a cloak.
  teke_mouse: { ...base, pose: 'stand', skin: 0xf0ece6, eye: 0xd8283a, face: { eyes: 'glow', brows: 'none', mouth: 'h_neutral' }, outfit: { style: 'nude' }, proportions: { ...slim, head: .225, torsoW: .24 }, rat: { ear: .86, snout: .40, bib: 0xffffff, pink: 0xe6a6a4, teeth: .10 }, gear: ['ratHead', 'ratBody', 'labEscapee', 'windEddies'] },
  mausketeer: { ...base, pose: 'stand', skin: 0x6d5a4c, eye: 0x120e10, face: { eyes: 'h_dot', brows: 'h_arched', mouth: 'h_smirk' }, outfit: { style: 'shirt', top: 0xe9e4d6, sleeves: 'long', pants: 0x7a2f38, shoes: 0x4a3020, gloves: 0x8a6238, belt: 0x4a3020 }, proportions: slim, rat: { ear: .46, snout: .54, pink: 0xb5807a, boots: true }, gear: ['ratHead', 'ratBody', 'mousquetaire'] },
};
