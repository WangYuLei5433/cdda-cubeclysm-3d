// The bare body's print (like a toy figure's): a few lines in a darker shade of the skin that say
// where the body is — collarbones, chest, navel, spine and shoulder blades, kneecaps, fingers and
// toes. Drawn on the wardrobe's bare bases (humans.js human_*_nude, look.js body_*); the build
// layers (look.js) add muscles, ribs or a belly on top for a character's strength and weight.
import { css, fill, shade } from './paint.js';

/** A 1-pixel line from (x0, y0) to (x1, y1) as fractions of the face (stepped, pixel-crisp). */
export function line(ctx, x, y, w, h, [x0, y0, x1, y1], color) {
  ctx.fillStyle = color;
  const n = Math.max(2, Math.round(Math.max(Math.abs(x1 - x0) * w, Math.abs(y1 - y0) * h)));
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    ctx.fillRect(Math.round(x + (x0 + (x1 - x0) * t) * w), Math.round(y + (y0 + (y1 - y0) * t) * h), 1, 1);
  }
}

/** A curve through (x0, y0), (cx, cy) as control, to (x1, y1) (fractions of the face). */
export function arc(ctx, x, y, w, h, [x0, y0, cx, cy, x1, y1], color) {
  ctx.fillStyle = color;
  const n = Math.max(3, Math.round(Math.hypot((x1 - x0) * w, (y1 - y0) * h) * 1.4));
  for (let i = 0; i <= n; i++) {
    const t = i / n, u = 1 - t;
    ctx.fillRect(Math.round(x + (u * u * x0 + 2 * u * t * cx + t * t * x1) * w), Math.round(y + (u * u * y0 + 2 * u * t * cy + t * t * y1) * h), 1, 1);
  }
}

/** The print on one face of a bare body part. `female` changes the chest. */
export function bodyPrint(ctx, x, y, w, h, side, part, skin, female) {
  const ink = css(shade(skin, 0.8)), soft = css(shade(skin, 0.88));
  const L = (seg, c = ink) => line(ctx, x, y, w, h, seg, c);
  const A = (seg, c = ink) => arc(ctx, x, y, w, h, seg, c);
  if (part === 'torso' && side === 'front') {
    // Collarbones from the throat out to the shoulders.
    L([0.44, 0.07, 0.16, 0.05], soft); L([0.56, 0.07, 0.84, 0.05], soft);
    if (female) {
      // Two curves under the chest, a light on each.
      A([0.14, 0.26, 0.29, 0.38, 0.46, 0.29]); A([0.54, 0.29, 0.71, 0.38, 0.86, 0.26]);
      fill(ctx, x + w * 0.26, y + h * 0.22, 2, 2, shade(skin, 1.07)); fill(ctx, x + w * 0.7, y + h * 0.22, 2, 2, shade(skin, 1.07));
    } else {
      // Pectorals: two shallow curves, the breastbone between.
      A([0.12, 0.31, 0.3, 0.36, 0.47, 0.32]); A([0.53, 0.32, 0.7, 0.36, 0.88, 0.31]);
      L([0.5, 0.16, 0.5, 0.3], soft);
    }
    // Navel; the hip lines down toward the groin.
    fill(ctx, x + w * 0.5 - 1, y + h * 0.7, 2, 2, shade(skin, 0.72));
    L([0.2, 0.82, 0.4, 0.97], soft); L([0.8, 0.82, 0.6, 0.97], soft);
    L([0.5, 0.97, 0.5, 1], soft);
  } else if (part === 'torso' && side === 'back') {
    // Spine, shoulder blades, the small of the back.
    L([0.5, 0.06, 0.5, 0.86], soft);
    A([0.18, 0.16, 0.24, 0.34, 0.4, 0.3]); A([0.82, 0.16, 0.76, 0.34, 0.6, 0.3]);
    fill(ctx, x + w * 0.42, y + h * 0.8, 2, 2, shade(skin, 0.85)); fill(ctx, x + w * 0.58 - 2, y + h * 0.8, 2, 2, shade(skin, 0.85));
    L([0.5, 0.88, 0.5, 1]);
  } else if (part === 'torso' && (side === 'left' || side === 'right')) {
    // The waist, drawn in a little.
    A([0.1, 0.45, 0.5, 0.58, 0.9, 0.45], soft);
  } else if (part === 'shin' && side === 'front') {
    // The kneecap.
    A([0.25, 0.04, 0.5, -0.06, 0.75, 0.04], soft); A([0.25, 0.04, 0.5, 0.22, 0.75, 0.04], soft);
  } else if (part === 'upper_arm' && (side === 'front' || side === 'left' || side === 'right')) {
    // The shoulder's round.
    A([0.1, 0.2, 0.5, 0.32, 0.9, 0.2], soft);
  } else if (part === 'forearm' && side === 'back') {
    fill(ctx, x + w * 0.5 - 1, y + 1, 2, 2, shade(skin, 0.85)); // the elbow's point
  } else if (part === 'hand') {
    // Fingers on the knuckle and palm sides; the thumb on the inside.
    if (side === 'front' || side === 'back') for (const k of [0.3, 0.5, 0.7]) L([k, 0.55, k, 1]);
    if (side === 'front' || side === 'back') L([0.12, 0.5, 0.88, 0.5], soft);
    if (side === 'bottom') for (const k of [0.3, 0.5, 0.7]) L([k, 0, k, 1], soft);
  } else if (part === 'foot') {
    if (side === 'front') for (const k of [0.25, 0.45, 0.65, 0.82]) L([k, 0.3, k, 1]);
    if (side === 'top') for (const k of [0.25, 0.45, 0.65, 0.82]) L([k, 0.85, k, 1], soft);
    if (side === 'bottom') fill(ctx, x, y, w, h, shade(skin, 0.9));
  } else if (part === 'neck' && side === 'front') {
    L([0.5, 0.35, 0.5, 0.7], soft); // the throat
  }
}
