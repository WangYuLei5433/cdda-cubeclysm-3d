// Coverage gaps, lane "items" (docs/gap-fill.zh.md): recipes of this lane only. Split families into
// gap-items-<family>.js and collect them here; build.js picks up GAP_ITEMS.
import { CHEM, DRUGS } from './gap-items-chem.js';
import { CASES, KEYS, MAPS, MONEY, MUTAGEN, SEEDS } from './gap-items-small.js';

import { BIONICS } from './gap-items-bionics.js';

import { PARTS1 } from './gap-items-parts.js';

import { PARTS2 } from './gap-items-parts2.js';

import { GUNS2 } from './gap-items-guns.js';

import { ODDITIES, TRAPS } from './gap-items-odd.js';

import { CORPSES } from './gap-items-corpses.js';

export const GAP_ITEMS = [...CORPSES, ...ODDITIES, ...TRAPS, ...GUNS2, ...PARTS2, ...PARTS1, ...CHEM, ...DRUGS, ...CASES, ...MONEY, ...KEYS, ...MAPS, ...SEEDS, ...MUTAGEN, ...BIONICS];
