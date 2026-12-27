// The paints the wear families share, on top of redo-kit.js.
import { fill, flat, layers, shade, speckle } from './redo-kit.js';

export * from './redo-kit.js';
/** Birch bark: pale with short dark dashes. */
export const barkish = (hex) => [layers(flat(hex), (c, x, y, w, h) => { for (let j = 1; j < h; j += 4) for (let i = (j * 7) % 9; i < w; i += 11) fill(c, x + i, y + j, 2 + ((i + j) % 3), 1, shade(hex, .45)); }), {}];
export const furry = (hex) => [speckle(`fur${hex}`, hex, [shade(hex, .75), shade(hex, .9), shade(hex, 1.2)], .55), {}];
