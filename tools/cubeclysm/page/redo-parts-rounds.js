// Pistol, revolver and small bottleneck cartridges, to real case dimensions, the bullet to +X.
import { BRASS, COPPER, DARK, LEAD, me, pl, recipes, shade, speckle } from './redo-kit.js';
import { AMMUNITION_DATA } from './ammunition-data.js';

const STL = 0x8a8468, NI = 0xc4c6c4, BR = 0xc09a4a;
/** Caliber: [case length, base radius, shoulder height (0: straight), neck radius, rim r|e, loaded length, case colour, nose]. */
const CAL = {
  '10mm': [25.2, 5.4, 0, 0, 'e', 32, BR, 'flat'], 22: [15.6, 2.87, 0, 0, 'r', 25.4, BR, 'round'], '22cb': [10.7, 2.87, 0, 0, 'r', 17, BR, 'round'],
  '30carbine': [32.8, 4.5, 0, 0, 'e', 42.7, BR, 'round'], 32: [17.3, 4.28, 0, 0, 'e', 25, BR, 'round'], '357mag': [33, 4.8, 0, 0, 'r', 40, BR, 'flat'],
  '357sig': [22, 5.4, 16, 4.75, 'e', 29, BR, 'flat'], 38: [29.3, 4.8, 0, 0, 'r', 39, BR, 'round'], '38super': [22.9, 4.87, 0, 0, 'e', 32.5, BR, 'round'],
  380: [17.3, 4.75, 0, 0, 'e', 25, BR, 'round'], 40: [21.6, 5.38, 0, 0, 'e', 28.8, BR, 'flat'], 44: [32.6, 5.8, 0, 0, 'r', 41, BR, 'flat'],
  45: [22.8, 6, 0, 0, 'e', 32.4, BR, 'round'], 454: [35.1, 6.1, 0, 0, 'r', 45, BR, 'flat'], '45colt': [32.6, 6.1, 0, 0, 'r', 40.6, BR, 'round'],
  460: [45.7, 6.1, 0, 0, 'r', 58.5, BR, 'flat'], 500: [41, 6.7, 0, 0, 'r', 53, BR, 'flat'], '50ae': [32.6, 6.9, 0, 0, 'e', 40.9, BR, 'flat'],
  57: [28.9, 3.97, 22.4, 3.15, 'e', 40.5, BR, 'spitz'], '762_25': [25, 4.95, 17.6, 4.2, 'e', 34.8, STL, 'round'], 9: [19.1, 4.95, 0, 0, 'e', 29.7, BR, 'round'],
  '9x18': [18.1, 5, 0, 0, 'e', 25, STL, 'round'], 3030: [51.8, 5.35, 36.5, 4.2, 'r', 64.8, BR, 'flat'], 545: [39.8, 5, 29.5, 3.15, 'e', 57, STL, 'spitz'],
};
const calibre = (id) => {
  const s = id.replace(/^(bp|matchhead|reloaded)_/, '');
  if (s === '22_cb') return '22cb';
  for (const c of ['30carbine', '357mag', '357sig', '45colt', '762_25', '9x18', '10mm', '3030', '50ae', '454', '460', '500', '380', '545', '57', '45', '44', '40', '32', '22']) if (s.startsWith(c)) return c;
  if (/^38_?super/.test(s)) return '38super';
  return s.startsWith('38') ? '38' : '9';
};
const kindOf = (id, name) => id === '22_blank' ? 'blank' : id === '22_ratshot' ? 'shot' : /FTX/.test(name) ? 'ftx' : /JHP/.test(name) || /^(45_super|380_p)$/.test(id) ? 'jhp' : /JSP|\bSP\b/.test(name) ? 'jsp'
  : /LFN/.test(name) ? 'lfn' : /22_(lr|cb)/.test(id) ? 'lead' : / AP/.test(name) ? 'ap' : 'fmj';

const round = (id, name) => (k) => {
  const [L, R, sh, n, head, all, c0, nose] = CAL[calibre(id)], q = R / 5, kind = kindOf(id, name), hot = /\+P|(?<!s)hot/.test(name + id);
  const bp = /black powder/.test(name), match = /^matchhead/.test(id), old = /^reloaded/.test(id);
  const tone = hot && c0 === BR ? NI : c0, c = bp ? shade(tone, .72) : old ? shade(tone, .88) : tone;
  const m = bp || old || match ? [speckle(`round-${id}`, c, [shade(c, 1.15), shade(c, bp ? .6 : .8)], bp ? .3 : .16), { metal: true }] : me(c);
  const rb = sh ? n * .94 : R * .93, w = all - L, y = R * (head === 'r' ? 1.14 : 1.02);
  const jacket = kind === 'lead' ? LEAD : kind === 'lfn' ? me(0x8a8e94) : kind === 'jhp' && hot ? me(0x7a4a34) : COPPER;
  const at = (rows) => rows.map(([r, t]) => [r * rb, L + w * t]);
  k.at([0, y, 0], [0, 0, -Math.PI / 2], () => {
    const base = head === 'r' ? [[0, 0], [R * 1.14, 0], [R * 1.14, 1.3 * q], [R, 1.5 * q]] : [[0, 0], [R * .97, 0], [R * .97, 1.2 * q], [R * .82, 1.6 * q], [R * .82, 2.8 * q], [R, 3.4 * q]];
    const wall = kind === 'blank' ? [[R * .97, L * .8], [R * .5, L * 1.08], [0, L * 1.1]] : sh ? [[R * .95, sh], [n, sh + (R - n) * 1.7], [n, L], [n * .9, L]] : [[R * .97, L], [R * .88, L]];
    k.lathe([...base, ...wall], m, { n: 14, name: 'case' });
    k.cyl(0, -.1, 0, R * .4, .4, match ? pl(0xa83428) : COPPER, { n: 10 }); k.cyl(0, -.2, 0, R * .13, .3, DARK, { n: 6 });
    if (match) k.cyl(0, L * .97, 0, (sh ? n : R * .97) * 1.02, L * .03, pl(0xa83428), { n: 14, open: true });
    if (kind === 'blank') return;
    if (!sh && kind !== 'lead') k.cyl(0, L * .8, 0, R * .985, L * .03, me(shade(c, .75)), { n: 14, open: true });
    const low = [[1, -.05], [1, .12]];
    if (kind === 'shot') k.lathe(at([...low, [1, .5], [.8, .85], [.4, 1], [0, 1]]), pl(0xd8b83a), { n: 14, name: 'capsule' });
    else if (kind === 'jhp') { const pt = nose === 'spitz'; k.lathe(at([...low, [.94, .45], [pt ? .5 : .66, 1], [pt ? .32 : .46, 1]]), jacket, { n: 14, name: 'bullet' }); k.lathe(at([[pt ? .32 : .46, 1], [.2, .62], [0, .6]]), pl(0x2c2826), { n: 14, name: 'hollow' }); }
    else if (kind === 'ftx') { k.lathe(at([...low, [.95, .35], [.45, .78]]), jacket, { n: 14, name: 'bullet' }); k.lathe(at([[.45, .78], [.12, 1], [0, 1]]), pl(0xc83428), { n: 12, name: 'tip' }); }
    else if (kind === 'jsp') { k.lathe(at([...low, [.95, .4], [.72, .72]]), jacket, { n: 14, name: 'bullet' }); k.lathe(at([[.72, .72], [.56, .95], [.3, 1], [0, 1]]), LEAD, { n: 14, name: 'tip' }); }
    else if (nose === 'spitz') { k.lathe(at([...low, [.95, .32], [.72, .62], [kind === 'ap' ? .3 : .4, .87]]), jacket, { n: 14, name: 'bullet' }); k.lathe(at([[kind === 'ap' ? .3 : .4, .87], [.12, 1], [0, 1]]), /57mm_ss/.test(id) ? pl(0x3a6ab0) : kind === 'ap' ? pl(0x26282a) : jacket, { n: 14, name: 'tip' }); }
    else if (nose === 'flat' || kind === 'lfn') k.lathe(at([...low, [.96, .35], [.6, .97], [.54, 1], [0, 1]]), jacket, { n: 14, name: 'bullet' });
    else { k.lathe(at([...low, [.97, .35], [.85, .65], [.6, .87]]), jacket, { n: 14, name: 'bullet' }); k.lathe(at([[.6, .87], [.28, .98], [0, 1]]), kind === 'ap' ? pl(0x26282a) : jacket, { n: 14, name: 'nose' }); }
  });
};
const table = {};
for (const [id, name, , shape] of AMMUNITION_DATA) if (shape === 'shortRound' || /^(bp_|reloaded_)?(3030|545)/.test(id)) { const c = CAL[calibre(id)]; table[id] = [id === '22_blank' ? 17.2 : c[5], round(id, name)]; }
export const ROUNDS = recipes(table, 'redo-parts-rounds.js');
