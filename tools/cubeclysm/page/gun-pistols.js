// Semi-automatic pistols. Each maker's pistols share an outline: the slide's shape, the line of the
// frame and dust cover, the guard and the grip's curve and rake. An outline is drawn at the size of
// its best-known model; a gun of another length stretches the slide ahead of the grip, and `h`
// shortens the grip (compacts and pocket guns).
import {
  M, bar, block, checker, cuts, disc, finish, flat, grooves, gun, hold, line, loft, onL, onR, patch, pin, poly, port, rect, rod, shade, side, steel, text,
} from './gun-draw.js';
import { guard, muzzle, post, rail, trigger } from './gun-parts.js';

/*
 * A style, in mm. z is measured back from the gun's rear end as negative numbers (so the grip stays
 * put when the slide grows): sh slide height, sw its width, slide: 'plain' | 'cz' (rides inside the
 * frame) | 'open' (Beretta, P38); top: the slide's top cut; tail: how far the frame reaches behind
 * the slide; grip: the outline of the grip from its top front, down the front strap and up the back
 * strap [z from the rear, y from the bore]; panel: a grip panel; hammer: 'ring' | 'spur' | null.
 */
const STYLES = {
  glock: { sh: 27, sw: 26, gw: 30, serr: 7, top: 5, frameH: 15, guard: [-128, -62, 33], grip: [[-66, -28], [-61, -60, 8], [-50, -118], [-7, -122], [-10, -100, 10], [-20, -56, 12], [-10, -34, 8], [-3, -24]], poly: true, square: true },
  colt: { sh: 25, sw: 23, gw: 32, serr: 12, top: 9, round: 5, frameH: 17, guard: [-122, -72, 32], grip: [[-74, -28], [-70, -46, 8], [-55, -122], [-14, -126], [-20, -98, 14], [-31, -52, 14], [-18, -34, 6], [-2, -25, 3], [-4, -19]], panel: 'colt', hammer: 'spur', safety: true, bushing: true },
  sig: { sh: 28, sw: 27, gw: 33, serr: 9, top: 9, frameH: 18, guard: [-124, -66, 34], grip: [[-68, -30], [-62, -60, 8], [-49, -120], [-8, -124], [-12, -96, 12], [-22, -56, 12], [-14, -36, 6], [-2, -27, 3], [-3, -20]], panel: 'full', hammer: 'spur', decock: true, square: true },
  hk: { sh: 30, sw: 28, gw: 32, serr: 9, top: 9, frameH: 20, guard: [-126, -64, 36], grip: [[-66, -30], [-62, -60, 8], [-51, -122], [-9, -126], [-12, -96, 12], [-20, -58, 12], [-12, -38, 6], [-2, -28, 3], [-3, -20]], hammer: 'spur', decock: true, poly: true, square: true },
  beretta: { sh: 27, sw: 26, gw: 34, serr: 9, top: 8, slide: 'open', frameH: 18, guard: [-132, -72, 34], grip: [[-76, -28], [-70, -58, 8], [-56, -122], [-13, -126], [-16, -98, 12], [-26, -56, 12], [-16, -36, 6], [-1, -26, 3], [-2, -18]], panel: 'full', hammer: 'ring', safety: true },
  p38: { sh: 25, sw: 24, gw: 31, serr: 8, top: 8, slide: 'open', bareBarrel: 88, frameH: 15, guard: [-122, -72, 32], grip: [[-74, -26], [-70, -48, 8], [-50, -120], [-9, -124], [-14, -96, 12], [-26, -52, 12], [-15, -34, 6], [-1, -25, 3], [-2, -18]], panel: 'full', hammer: 'ring', safety: true },
  cz: { sh: 24, sw: 22, gw: 32, serr: 9, top: 8, slide: 'cz', frameH: 21, guard: [-128, -70, 32], grip: [[-72, -28], [-66, -56, 8], [-54, -122], [-12, -126], [-16, -98, 14], [-28, -56, 14], [-19, -36, 6], [-1, -24, 3], [-2, -16]], panel: 'full', hammer: 'ring', safety: true },
  hipower: { sh: 25, sw: 23, gw: 32, serr: 13, top: 9, round: 4, frameH: 17, guard: [-122, -72, 31], grip: [[-74, -26], [-68, -52, 8], [-54, -118], [-10, -122], [-14, -96, 12], [-27, -54, 12], [-18, -34, 6], [-1, -25, 3], [-2, -18]], panel: 'full', hammer: 'ring', safety: true },
  tokarev: { sh: 24, sw: 22, gw: 29, serr: 13, top: 8, frameH: 15, guard: [-112, -62, 30], grip: [[-64, -26], [-62, -52, 6], [-55, -116], [-14, -118], [-16, -80, 14], [-19, -44, 10], [-12, -30, 5], [-2, -24]], panel: 'full', star: true, hammer: 'spur' },
  ppk: { sh: 23, sw: 22, gw: 29, serr: 13, top: 8, taper: 4, frameH: 12, fixed: true, guard: [-104, -56, 28], grip: [[-58, -24], [-54, -48, 6], [-46, -98], [-8, -102], [-10, -76, 12], [-20, -46, 12], [-13, -31, 6], [1, -20, 3], [0, -15]], panel: 'wrap', hammer: 'ring', safety: true },
  striker: { sh: 28, sw: 26, gw: 31, serr: 7, front: true, top: 8, frameH: 17, guard: [-124, -64, 34], grip: [[-66, -28], [-62, -58, 8], [-50, -118], [-8, -122], [-11, -94, 12], [-21, -56, 14], [-12, -36, 8], [-1, -26, 3], [-2, -19]], poly: true },
  mini: { sh: 22, sw: 20, gw: 23, serr: 7, top: 7, frameH: 12, guard: [-94, -48, 27], grip: [[-51, -22], [-48, -46, 6], [-41, -88], [-6, -91], [-8, -68, 10], [-15, -44, 10], [-9, -29, 6], [-1, -21]], poly: true, small: true },
  hipoint: { sh: 38, sw: 30, gw: 32, serr: 9, top: 7, slab: true, frameH: 13, guard: [-126, -66, 34], grip: [[-68, -32], [-64, -60, 8], [-54, -122], [-12, -126], [-15, -96, 12], [-24, -56, 12], [-14, -40, 6], [-2, -32]], poly: true, safety: true },
  deagle: { sh: 32, sw: 30, gw: 38, serr: 9, top: 10, frameH: 17, fixed: true, guard: [-142, -78, 38], grip: [[-82, -30], [-76, -62, 8], [-62, -132], [-10, -136], [-14, -102, 14], [-28, -58, 14], [-16, -36, 6], [2, -25, 3], [0, -16]], panel: 'full', hammer: 'spur', safety: true },
};

/** Grip panels: 'colt' (diamond-cornered panels with two screws), 'full' and 'wrap'. */
function panels(c, st, grip, m) {
  const [f0, f1, f2] = [grip[0], grip[1], grip[2]], b = grip.slice(3);
  const low = f2[1] + 7, high = f0[1] - 6;
  const front = (y) => { const [a, e] = y > f1[1] ? [f0, f1] : [f1, f2]; return a[0] + ((y - a[1]) / (e[1] - a[1])) * (e[0] - a[0]); };
  const back = (y) => { for (let i = 1; i < b.length; i++) if (b[i][1] >= y) { const [a, e] = [b[i - 1], b[i]]; return a[0] + ((y - a[1]) / (e[1] - a[1])) * (e[0] - a[0]); } return b.at(-1)[0]; };
  const inF = st.panel === 'wrap' ? 1 : 7, inB = st.panel === 'colt' ? 9 : st.panel === 'wrap' ? 0 : 5;
  const ys = [high, (high * 2 + low) / 3, (high + low * 2) / 3, low];
  const pts = [...ys.map((y) => [front(y) + inF, y, 3]), ...[...ys].reverse().map((y) => [back(y) - inB, y, 4])];
  const cy = (high + low) / 2, cz = (front(cy) + back(cy)) / 2;
  const inner = ys.map((y, i) => [front(y) + inF + 4, y + [-5, 0, 0, 5][i]]).concat([...ys].reverse().map((y, i) => [back(y) - inB - 4, y + [5, 0, 0, -5][i]]));
  const marks = [checker(inner, 3)];
  if (st.panel === 'colt') marks.push(pin(front(high - 9) + inF + 9, high - 9, 3, 0xb0b4b8), pin(front(low + 9) + inF + 11, low + 9, 3, 0xb0b4b8));
  if (st.star) marks.push(pin(cz, cy, 7, 1.4), pin(cz, cy, 3, 0x9a2a24));
  side(c, 'grip panel', st.gw + 3, m, pts, { marks, bev: 2 });
}

/**
 * spec: style, slide / frame / panel materials, h (grip scale), sw, sh (width, height), rail, dots,
 * ported, comp, title, out (a threaded or long barrel standing out), light cuts, adj (target sight).
 */
export function pistol(p, s) {
  const c = gun(p, s), st = { ...STYLES[s.style], ...s.st }, L = c.L;
  const ms = s.slide ?? M.black, mf = s.frame ?? (st.poly ? M.poly : ms);
  const sh = s.sh ?? st.sh, sw = s.sw ?? st.sw, k = s.h ?? 1, gw = st.gw + (sw - st.sw);
  const lead = (s.out ?? 0) + (s.comp ? 30 : 0);
  const top = sh * .45, bot = top - sh, hump = st.hammer ? 7 : 2;
  const rear = L - hump; // the slide's back end; the grip tang and hammer reach on to L
  const Y = (y) => bot + (y + 15) * k - 2, G = (z) => rear + z;
  const grip = st.grip.map(([z, y, r]) => [G(z), y > -30 ? bot + (y + 15) * .8 - 1 : Y(y), r]);
  const [g0, g1, gd] = st.guard;
  const z0 = lead, len = rear - z0;
  const serr = [cuts(rear - 9 - st.serr * 3.2, bot + 3, rear - 7, top - 4, st.serr, { fill: .45, lean: st.square ? 0 : 1.5 })];
  if (st.front || s.front) serr.push(cuts(z0 + 14, bot + 3, z0 + 32, top - 4, 5, { fill: .45, lean: 1.5 }));
  const pz = z0 + len * .4, pw = Math.min(46, len * .24);
  const marks = [...serr, onR(port(pz, top - sh * .42, pz + pw, top - 1)), line([[z0 + 2, bot + sh * .3], [rear - st.serr * 3.4 - 12, bot + sh * .3]], .78)];
  if (s.title) marks.push(onL(text(z0 + len * .45, bot + sh * .56, 6.5, s.title, 1.75)), onR(text(z0 + len * .2, bot + sh * .6, 5.5, s.title, 1.6)));
  if (s.mark) marks.push(rect(rear - 6, bot + 5, rear - 3, top - 6, s.mark));
  const tw = top - (st.taper ?? 0);
  // The slide.
  if (st.slide === 'open') {
    const cut = z0 + len * .5, nose = z0 + (st.bareBarrel ?? 0);
    side(c, 'slide', sw, ms, [[cut - 6, bot], [rear, bot], [rear, top - 3, 3], [rear - 16, top], [cut + 6, top], [cut, top - sh * .42, 3], [cut - 6, top - sh * .42]], { marks });
    if (!st.bareBarrel) {
      side(c, 'slide arm', sw, ms, [[z0 + 2, bot, 3], [cut, bot], [cut, bot + sh * .5], [z0 + 22, bot + sh * .5, 4], [z0 + 18, top - 3, 3], [z0 + 2, top - 5, 4]]);
      bar(c, 'barrel', M.dark, 1.5, z0 - 3, cut + 8, sh * .3, { n: 10, open: 4.8 });
    } else {
      side(c, 'slide arm', sw, ms, [[nose, bot, 3], [cut, bot], [cut, bot + sh * .5], [nose, bot + sh * .5, 5]]);
      bar(c, 'barrel', M.blued, 0, z0, cut + 8, 7.2, { n: 10, r1: 8.5, open: 4.5 });
      post(c, z0 + 9, 7, 8, { m: ms, foot: 14 });
    }
  } else if (s.fixedBarrel) {
    bar(c, 'barrel', ms, 0, 0, z0 + len * .5, 8.5, { r1: 11, open: s.bore ?? 3 });
    bar(c, 'receiver', ms, 0, z0 + len * .48, rear, sh * .52, { n: 14 });
    for (const x of [-13, 13]) block(c, 'bolt ear', 6, ms, rear - 9, -6, rear + 4, 7, { x });
  } else {
    if (st.round) loft(c, 'slide', ms, [[z0, tw - 1, bot, sw - 1, .5], [z0 + 3, tw, bot, sw, .5], [rear, top, bot, sw, .5]], { marks });
    else side(c, 'slide', sw, ms, [[z0, bot, 2], [rear, bot], [rear, top - 2, 3], [rear - 8, top, 3], [z0 + (st.slab ? 10 : 14), tw, 6], [z0, tw - (st.slab ? 8 : 4), 3]], { marks, bev: st.square ? 2.6 : 3.4 });
    bar(c, 'barrel', s.out ? M.dark : M.bare, 0, s.out ? 0 : z0 - 1.6, z0 + 16, s.out ? 6.8 : 7, { n: 10, open: s.bore ?? 4.6 });
    if (st.bushing) bar(c, 'barrel bushing', { ...ms, hex: shade(ms.hex, 1.15) }, 0, z0 - 1, z0 + 5, 10, { n: 10 });
    else bar(c, 'guide rod', M.dark, bot + 5, z0 - .6, z0 + 4, 3.6, { n: 8 });
  }
  if (s.comp) side(c, 'compensator', sw, M.dark, [[0, bot + 1, 2], [lead + 1, bot + 1], [lead + 1, tw - 1], [0, tw - 1, 3]], { marks: [cuts(6, 0, lead - 5, tw - 3, 2, { m: 0x0f1011, fill: .6 })] });
  if (s.ported) for (const q of [18, 30, 42]) block(c, 'slide port', sw * .55, M.hole, z0 + q, top - 5, z0 + q + 7, top + .4, { bev: 0 });
  // Sights.
  if (!st.bareBarrel && s.sights !== false) side(c, 'front sight', 4, s.dots ? flat(s.dots) : M.dark, [[z0 + 7, tw - 2], [z0 + 18, tw - 2], [z0 + 17, tw + 6], [z0 + 12, tw + 6]], { bev: 0 });
  if (s.sights !== false) side(c, 'rear sight', sw * .72, M.dark, [[rear - 17, top - 2], [rear - 4, top - 2], [rear - 4, top + (s.adj ? 9 : 6.5)], [rear - 9, top + (s.adj ? 9 : 6.5)]], { bev: .8 });
  // The frame: dust cover, the web over the trigger and the grip, all one outline.
  const fb = bot - st.frameH * .8, dust = st.slab ? z0 + 26 : z0 + Math.min(14, len * .07) + (s.shortDust ?? 0);
  const cz = st.slide === 'cz' ? 5 : 0, inside = st.slide === 'cz' ? 5 : 0;
  const nose = st.bareBarrel ? z0 + st.bareBarrel + 4 : st.fixed ? G(g0) - 34 : dust;
  const fm = [line([[nose + 4, bot - 4], [G(g0) + 4, bot - 4]], .75), pin(G(g1) + 12, bot - 6, 2.2), pin(G(g0) + 20, bot - 6, 2)];
  if (!st.panel) fm.push(checker([[grip[1][0] + 7, Y(-52)], [G(-27), Y(-52)], [G(-20), Y(-104)], [grip[2][0] + 3, Y(-104)]], 3, .78));
  fm.push(onL(rect(G(g0) + 26, bot - 7, G(g0) + 52, bot - 2, 1.35)));
  side(c, 'frame', gw - (st.panel ? 5 : 0) + (st.slide === 'cz' ? 1 : 0), mf, [[nose, bot + 1 + cz, 2], [rear - 1, bot + 1 + inside], ...[...grip].reverse(), [G(g1) - 4, fb - 2, 4], [G(g0) - 3, fb, 4], [nose + 3, fb + (st.fixed ? 3 : 0), 5]], { marks: fm, bev: 3 });
  // Rail, guard, trigger.
  if (s.rail) rail(c, nose + 8, Math.min(nose + 46, G(g0) - 4), fb + 1, { w: 18, h: 5, m: mf, down: true, pitch: 13 });
  guard(c, G(g0), G(g1) - 1, fb + 1, { d: gd * (st.small ? 1 : Math.min(1, k + .12)), w: Math.min(13, gw * .42), m: mf, front: st.square ? 5 : 14, rear: 5, at: .6, tm: s.triggerM ?? (st.panel ? M.gray : M.dark) });
  if (st.panel) panels(c, st, grip, s.panel ?? M.polyDark);
  // Magazine floorplate.
  const [fz, fy] = grip[2], [bz, by] = grip[3];
  if (s.stick) side(c, 'magazine', gw - 9, M.dark, [[fz + 5, fy + 4], [bz - 4, by + 4], [bz + 10, by - s.stick], [fz + 19, fy - s.stick]], { marks: [line([[fz + 22, fy], [fz + 36, fy - s.stick]], .6, 2)] });
  else side(c, 'magazine base', gw - 3, M.dark, [[fz - 3, fy + 1], [bz + 1, by + 1], [bz + 2, by - 6, 2], [fz - 5, fy - 6, 2]]);
  // Hammer, levers, slide stop, magazine catch.
  if (st.hammer && s.hammer !== false) {
    const hz = rear - 3, hy = bot + 8;
    if (st.hammer === 'ring') side(c, 'hammer', 7, mf === M.poly ? M.dark : { ...ms, hex: shade(ms.hex, 1.2) }, [[hz, hy], [hz + 8, hy - 2], [hz + 14, hy + 13, 4], [hz + 9, hy + 20, 5], [hz + 1, hy + 15, 4]], { holes: [[[hz + 5, hy + 10], [hz + 9, hy + 10], [hz + 9, hy + 14], [hz + 5, hy + 14]]], bev: .8 });
    else side(c, 'hammer', 7, { ...ms, hex: shade(ms.hex, 1.2) }, [[hz, hy - 2], [hz + 7, hy - 3], [hz + 9, hy + 11], [hz + 16, hy + 17, 2], [hz + 14, hy + 21, 2], [hz + 3, hy + 15, 3]], { bev: .8 });
  }
  const lever = { ...(st.panel ? ms : M.dark) }; lever.hex = shade(lever.hex, st.panel ? .75 : 1.25);
  if (st.safety) side(c, 'safety lever', gw + 3, lever, st.slide === 'open' || st.taper ? [[rear - 25, bot + 9, 2], [rear - 12, bot + 9], [rear - 10, bot + 16], [rear - 24, bot + 15, 2]] : [[rear - 40, bot - 3, 2], [rear - 20, bot - 4], [rear - 18, bot + 2], [rear - 40, bot + 1, 2]], { bev: .8 });
  block(c, 'slide stop', 2.6, lever, G(g1) - 8, bot - 5, G(g1) + 22, bot - .5, { x: -gw / 2, bev: .6 });
  disc(c, 'magazine catch', lever, grip[0][0] + 6, fb - 7, 4, -gw / 2 - 1.4, gw / 2 + .8, 8);
  const y = Y(-66);
  hold(c, (grip[1][0] + G(-22)) / 2 + 2, y);
  finish(c);
}

/** The Luger: a slim barrel, the toggle with its two round knobs, a grip raked back hard. */
export function luger(p, s) {
  const c = gun(p, s), m = M.blued, L = c.L, a = steel(0x434b57);
  bar(c, 'barrel', a, 0, 0, L - 143, 7, { r1: 9, open: 4.4 });
  post(c, 10, 6, 12, { m, foot: 14 });
  side(c, 'receiver', 19, m, [[L - 150, -9], [L - 8, -9], [L - 4, 4, 4], [L - 24, 13, 6], [L - 118, 13, 4], [L - 134, 10], [L - 150, 8, 3]], { marks: [line([[L - 146, -3], [L - 16, -3]], .7), pin(L - 60, 4, 3)] });
  side(c, 'toggle', 13, a, [[L - 106, 11], [L - 8, 8], [L - 12, 18, 4], [L - 46, 24, 6], [L - 90, 19, 5]]);
  for (const x of [-11, 11]) disc(c, 'toggle knob', { ...a, hex: 0x59626f }, L - 47, 14, 11, x - 3, x + 3, 12);
  side(c, 'frame', 24, m, [[L - 142, -8], [L - 12, -8], [L - 1, -18, 4], [L - 10, -28, 5], [L - 13, -44, 8], [L + 0, -122, 3], [L - 44, -126, 3], [L - 74, -46, 8], [L - 80, -28], [L - 124, -28, 5], [L - 134, -20, 5]], { bev: 3 });
  guard(c, L - 132, L - 76, -25, { d: 32, w: 9, m, front: 16, rear: 12, t: 3 });
  side(c, 'grip panel', 31, M.walnut, [[L - 66, -36, 4], [L - 27, -34, 5], [L - 24, -52, 6], [L - 10, -115, 3], [L - 38, -119, 3], [L - 56, -70]], { marks: [checker([[L - 60, -41], [L - 32, -40], [L - 29, -54], [L - 16, -110], [L - 35, -113], [L - 52, -70]], 3)] });
  side(c, 'magazine base', 22, M.wood, [[L - 42, -124], [L - 2, -120], [L - 1, -128, 2], [L - 44, -132, 2]]);
  block(c, 'safety lever', 2.5, a, L - 34, -14, L - 14, -8, { x: -13 });
  hold(c, L - 38, -70); finish(c);
}

/** The Mauser C96: magazine ahead of the trigger, long slim barrel, broomhandle grip. */
export function broomhandle(p, s) {
  const c = gun(p, s), m = M.blued, L = c.L, a = steel(0x434b57);
  bar(c, 'barrel', a, 8, 0, L - 158, 6.6, { r1: 9.5, open: 3.9 });
  post(c, 10, 14, 9, { m, foot: 16 });
  side(c, 'barrel extension', 21, a, [[L - 164, -2], [L - 40, -2], [L - 36, 16, 3], [L - 126, 18, 3], [L - 164, 17, 4]], { marks: [onR(port(L - 116, 6, L - 74, 17))] });
  side(c, 'tangent sight', 13, m, [[L - 112, 16], [L - 66, 16], [L - 66, 26, 2], [L - 72, 26], [L - 108, 21]]);
  side(c, 'frame', 25, m, [[L - 166, 0], [L - 26, 0], [L - 14, -10, 6], [L - 18, -26, 5], [L - 64, -26], [L - 104, -24], [L - 106, -50, 4], [L - 164, -52, 4]], { marks: [rect(L - 158, -44, L - 112, -14, .82), line([[L - 158, -14], [L - 112, -14], [L - 112, -44], [L - 158, -44], [L - 158, -14]], .6), rect(L - 90, -18, L - 40, -8, .84), text(L - 65, -13, 6, 'MAUSER', 1.6), pin(L - 30, -12, 3)], bev: 2.4 });
  block(c, 'floorplate', 22, a, L - 162, -56, L - 108, -51);
  side(c, 'bolt', 13, a, [[L - 42, 3], [L - 14, 3], [L - 12, 14, 3], [L - 42, 15]], { marks: [cuts(L - 24, 3, L - 13, 14, 4)] });
  side(c, 'hammer', 8, a, [[L - 24, -4], [L - 12, -6], [L - 1, 12, 7], [L - 8, 24, 7], [L - 18, 16, 6]], { holes: [[[L - 13, 9], [L - 7, 9], [L - 7, 16], [L - 13, 16]]], bev: 1 });
  guard(c, L - 104, L - 52, -23, { d: 32, w: 9, m, front: 16, rear: 12, t: 3 });
  side(c, 'grip strap', 19, m, [[L - 58, -20], [L - 18, -18], [L - 15, -60, 10], [L - 1, -112, 6], [L - 12, -126, 8], [L - 32, -122, 8], [L - 42, -76, 10]]);
  side(c, 'grip', 30, M.walnut, [[L - 54, -28, 4], [L - 22, -27, 4], [L - 19, -60, 10], [L - 6, -108, 8], [L - 16, -119, 8], [L - 30, -115, 8], [L - 38, -76, 10]], { marks: [grooves(L - 54, -112, L - 4, -34, 15, .66)], bev: 5 });
  hold(c, L - 30, -68); finish(c);
}

/** The Pressin: a palm-sized block squeezed in the fist, a switchblade folded in its spine. */
export function squeeze(p, s) {
  const c = gun(p, s), L = c.L, m = M.gray;
  bar(c, 'barrel', M.bare, 6, 0, 40, 7, { open: 4.2 });
  side(c, 'body', 24, m, [[8, -4, 5], [18, 18, 8], [L - 20, 20, 12], [L, 8, 12], [L, -18, 12], [L - 24, -28, 12], [30, -26, 10]], { marks: [line([[20, 10], [L - 8, 10]], .55, 1.4), pin(26, -8, 3), pin(L - 16, -8, 3), checker([[42, -20], [L - 34, -20], [L - 30, 4], [40, 4]], 3.4)], bev: 4 });
  side(c, 'squeeze bar', 14, M.black, [[38, -24], [L - 28, -24], [L - 34, -36, 6], [46, -34, 6]]);
  side(c, 'folded blade', 4, M.stainless, [[30, 19], [L - 26, 20], [L - 32, 25], [44, 25]], { bev: 0 });
  disc(c, 'blade button', M.brass, 32, 14, 3.4, -13.5, 13.5, 8);
  hold(c, L * .52, -4); finish(c);
}

const glock = (o = {}) => [pistol, { style: 'glock', slide: M.black, rail: true, ...o }];
const colt = (o = {}) => [pistol, { style: 'colt', slide: M.park, panel: M.walnut, ...o }];
const of = (style, o = {}) => [pistol, { style, ...o }];

export const PISTOLS = {
  glock_17: glock({ title: 'G17' }), glock_18c: glock({ title: 'G18C', ported: true, stick: 62 }), glock_19: glock({ title: 'G19', h: .92 }),
  glock_20: glock({ title: 'G20', sw: 29, slide: M.dark }), glock_21: glock({ title: 'G21', sw: 29, slide: M.gray }), glock_22: glock({ title: 'G22', slide: M.blued }), glock_23: glock({ title: 'G23', h: .9, slide: M.blued }),
  glock_26: glock({ title: 'G26', h: .72, rail: false }), glock_27: glock({ title: 'G27', h: .72, rail: false, slide: M.blued }), glock_29: glock({ title: 'G29', h: .8, sw: 29, rail: false, slide: M.dark }), glock_30: glock({ title: 'G30', h: .82, sw: 29, rail: false, slide: M.gray }),
  glock_34: glock({ title: 'G34', adj: true, front: true }), glock_36: glock({ title: 'G36', h: .84, sw: 24, rail: false }), glock_40: glock({ title: 'G40', sw: 29, ported: true, adj: true, dots: 0x40c040, front: true }),
  glock_42: glock({ title: 'G42', h: .78, sw: 21, sh: 24, rail: false }), glock_43: glock({ title: 'G43', h: .8, sw: 22, sh: 25, rail: false }), glock_43x: glock({ title: 'G43X', h: .95, sw: 22, sh: 25, rail: false, slide: M.stainless }),
  glock_44: glock({ title: 'G44', h: .92, slide: M.gray, bore: 3 }), glock_48: glock({ title: 'G48', h: .95, sw: 22, sh: 25, rail: false, slide: M.stainless }),

  m1911: colt({ title: 'M1911 U.S.' }), m1911a1_38super: colt({ title: '.38 SUPER', slide: M.blued, panel: M.laminate }), '1911_22': colt({ title: '.22 LR', slide: M.dark, bore: 3, panel: M.wood }),
  m1911_10: colt({ title: 'DELTA ELITE', slide: M.stainless, panel: M.polyDark, adj: true, front: true }),

  cz75: of('cz', { title: 'CZ 75 B' }), witness_10: of('cz', { title: 'WITNESS', slide: M.bare, sh: 26 }),
  hi_power_9mm: of('hipower', { title: 'HI-POWER', slide: M.blued, panel: M.walnut }), hi_power_40: of('hipower', { title: 'BHP .40', slide: M.dark, sh: 27 }),
  makarov: of('ppk', { title: 'PM', slide: M.blued, panel: poly(0x5a2a1c), h: 1.08, sw: 24, sh: 25, st: { star: true, taper: 2 } }), walther_ppk: of('ppk', { title: 'WALTHER PPK', slide: M.dark, panel: M.walnut, h: .92 }),
  tokarev: of('tokarev', { title: 'TT-33', slide: M.blued }), walther_p38: of('p38', { title: 'P38', slide: M.blued, panel: poly(0x4a2c1e) }),
  m9: of('beretta', { title: 'M9', slide: M.dark, frame: M.black }), air_pistol_beretta_9mm: of('beretta', { L: 217, note: 'Drawn at 217 mm, the length of the Beretta M92A1 it copies: the official 85 mm is too short for that pistol.', title: 'M9A1 .177', slide: M.black, frame: M.gray, rail: true, dots: 0xe2661c, bore: 2.4 }),
  px4: of('hk', { title: 'PX4 STORM', slide: M.black, rail: true, st: { top: 6, serr: 6 } }), px4_40: of('hk', { title: 'PX4 .40', slide: M.gray, rail: true, st: { top: 6, serr: 6 } }),
  p226_9mm: of('sig', { title: 'P226 MK25', slide: M.black, frame: M.dark, rail: true }), p226_357sig: of('sig', { title: 'P226 .357', slide: M.gray, frame: M.dark, rail: true }), p220_10: of('sig', { title: 'P220', slide: M.stainless, frame: M.stainless, rail: true }),
  m11: of('sig', { title: 'M11', slide: M.dark, frame: M.black, h: .92 }), sig_40: of('sig', { title: 'SP2340', slide: M.dark, frame: M.poly, rail: true, st: { panel: null } }), sp2022: of('sig', { title: 'SP2022', slide: M.black, frame: M.polyLight, rail: true, st: { panel: null } }),
  sig_mosquito: of('sig', { title: 'MOSQUITO', slide: M.dark, frame: M.polyLight, rail: true, h: .94, bore: 3, st: { panel: null } }),
  usp_45: of('hk', { title: 'USP .45', slide: M.dark, sw: 31, sh: 31, rail: true }), usp_9mm: of('hk', { title: 'USP 9mm', slide: M.black, rail: true }),
  m17: of('striker', { title: 'M17', slide: steel(0x8d7752), frame: M.fde, rail: true, dots: 0x40c040, triggerM: M.dark }), m18: of('striker', { title: 'M18', slide: steel(0x7d6a4a), frame: M.fde, rail: true, h: .92, triggerM: M.dark }),
  p320_357sig: of('striker', { title: 'P320', slide: M.dark, rail: true, h: .94 }), p365: of('mini', { title: 'P365', slide: M.black, sw: 23, h: 1.12, sh: 25, rail: true, st: { grip: STYLES.striker.grip, guard: STYLES.striker.guard } }),
  walther_ppq_9mm: of('striker', { title: 'PPQ', slide: M.black, rail: true }), walther_ppq_45: of('striker', { title: 'PPQ .45', slide: M.dark, rail: true, sw: 29 }), walther_ccp: of('striker', { title: 'CCP', slide: M.stainless, h: .9, sw: 24, rail: true }),
  walther_p22: of('hk', { title: 'P22', slide: M.gray, h: .84, sw: 23, sh: 26, bore: 3, out: 8 }), xd_10: of('striker', { title: 'XD-M', slide: M.stainless, rail: true, adj: true, ported: true }),
  ruger_57: of('striker', { title: 'RUGER-57', slide: M.dark, rail: true, adj: true, sw: 27, bore: 3.4 }), fn57: of('hk', { title: 'FIVE-seveN', slide: poly(0x33363a), frame: M.fde, rail: true, bore: 3.4, h: 1.02, hammer: false, st: { serr: 11 } }),
  sr22: of('hk', { title: 'SR22', slide: M.black, h: .86, sw: 24, sh: 26, rail: true, bore: 3, out: 6 }),
  rugerlcp: of('mini', { title: 'LCP', slide: M.dark, h: .96 }), swbodyguard: of('mini', { title: 'BODYGUARD', slide: M.black, h: 1.06, frame: M.polyDark }), lws32: of('mini', { title: 'LWS 32', slide: M.stainless, frame: M.stainless, h: .82, sh: 21, sights: false, st: { panel: 'full', poly: false } }),
  hptc9: of('hipoint', { title: 'C9', slide: M.gray, h: .94 }), hptcf380: of('hipoint', { title: 'CF380', slide: M.park, h: .94, sw: 28 }), hptjcp: of('hipoint', { title: 'JCP', slide: M.dark, rail: true }), hptjhp: of('hipoint', { title: 'JHP', slide: steel(0x63605a), rail: true, sw: 32 }),
  modular_deagle: of('deagle', { title: 'DESERT EAGLE', slide: M.stainless, frame: M.stainless, bore: 6.2, rail: true }),
  ruger_mk4: of('hipower', { title: 'MARK IV', slide: M.blued, fixedBarrel: true, adj: true, bore: 3, shortDust: 96, panel: M.polyDark, hammer: false, st: { safety: false } }),
  rm103a_pistol: of('deagle', { title: 'RIVTECH RM103A', slide: steel(0x3b424d), frame: poly(0x23272e), panel: poly(0x2c5f80), comp: true, rail: true, bore: 4.2, dots: 0x3aa0d0, hammer: false, front: true, stick: 22 }),
  p08: [luger, {}], mauser_c96: [broomhandle, {}], pressin: [squeeze, {}],
};
