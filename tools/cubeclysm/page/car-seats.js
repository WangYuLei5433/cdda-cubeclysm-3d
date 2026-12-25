// The seats of the sedan (vehicle-kit.js): a reclining one for the front, a bench for the back.
import { flat, speckle } from './props.js';
import { shade } from './paint.js';
import { bevel } from './lowpoly.js';

const FLOOR = .3, H = .275;
const PRIMER = 0x45474b, METAL = { metal: true };
const steel = (hex) => speckle(`steel${hex}`, hex, [shade(hex, 1.06), shade(hex, .92)], .3);
const fabric = (hex) => speckle(`fab${hex}`, hex, [shade(hex, 1.1), shade(hex, .88)], .5);

/** A car seat: rails, cushion, backrest leaning back by `lean`, optional headrest; `w` half width. */
const seat = (p, { w = .24, lean = .2, color = 0x3a3c42, head = true, bench = false } = {}) => {
  const f = fabric(color);
  bevel(p, 'rails', [-w + .04, FLOOR, -.18, w - .04, FLOOR + .05, .18], .01, steel(PRIMER), METAL);
  bevel(p, 'cushion', [-w, FLOOR + .05, -.22, w, FLOOR + .2, .2], .04, f);
  const back = p.group('back', { at: [0, FLOOR + .17, .2], rotX: lean });
  bevel(p, 'backrest', [-w, 0, -.02, w, bench ? .5 : .56, .1], .04, f, { parent: back });
  if (head) bevel(p, 'headrest', [-w * .5, bench ? .54 : .6, 0, w * .5, bench ? .7 : .76, .09], .03, f, { parent: back });
  return back;
};

export const recliningSeat = (p) => {
  seat(p, { lean: .42, color: 0x4a3e36 });
  bevel(p, 'lever', [.24, FLOOR + .08, .02, .26, FLOOR + .12, .18], .005, flat(0x1a1a1a));
};
/** One tile of the bench: full width, so benches join. */
export const benchSeat = (p) => { seat(p, { w: H, lean: .22, color: 0x45474e, bench: true, head: false }); };
