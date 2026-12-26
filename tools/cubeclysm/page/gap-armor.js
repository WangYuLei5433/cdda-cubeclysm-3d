// Coverage gaps, lane "armor" (docs/gap-fill.zh.md): recipes of this lane only. Each family file
// holds rows [pattern on the unsized id, longest side in metres, draw(p, id, match)].
import { GAP_ARMOR_DATA } from './gap-armor-data.js';
import { LIMBS } from './gap-armor-limbs.js';
import { TORSOS } from './gap-armor-torso.js';
import { HEADS } from './gap-armor-heads.js';
import { EXTRAS } from './gap-armor-extras.js';
import { HELP_RUNNING } from './gap-armor-help-running.js';
import { HELP_CABIN } from './gap-armor-help-cabin.js';
import { HELP_POWER } from './gap-armor-help-power.js';
import { HELP_STORES } from './gap-armor-help-stores.js';
import { HELP_ODD } from './gap-armor-help-odd.js';

const ROWS = [...LIMBS, ...TORSOS, ...HEADS, ...EXTRAS];
/** The id without its size, and the size: -1 xs, 0, 1 xl. */
export function unsized(id) {
  const m = id.match(/(?:^|_)(xl|xs)_?|(xl|xs)(?=$|_)/), size = !m ? 0 : (m[1] ?? m[2]) === 'xl' ? 1 : -1;
  const base = id.replace(/^(xl|xs)_?/, '').replace(/_(xl|xs)(?=survivor|helmet)/, '_').replace(/_(xl|xs)(?=_|$)/, '').replace(/(survivor)(xl|xs)(?=_|$)/, '$1');
  return { base, size };
}
const OWN = GAP_ARMOR_DATA.flatMap(([id, en, zh, volume, desc]) => {
  const { base, size } = unsized(id);
  for (const [test, length, draw] of ROWS) {
    const m = base.match(test);
    if (!m) continue;
    return [{
      id, source: 'tools/cubeclysm/page/gap-armor.js', group: 'items', names: { en, zh_CN: zh }, desc, preciseBounds: true, ppm: 90,
      longestSide: (typeof length === 'function' ? length(base) : length) * (1 + .09 * size),
      build(p) { draw(p, base, m, id); p.root.scale.x *= 1 + size * .05; },
    }];
  }
  return [];
});
export const GAP_ARMOR = [...OWN, ...HELP_RUNNING, ...HELP_CABIN, ...HELP_POWER, ...HELP_STORES, ...HELP_ODD];
