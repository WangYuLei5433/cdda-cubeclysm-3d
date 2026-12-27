// Redrawn items, wear lane (docs/item-redo.zh.md): gathers the family files page/redo-wear-<family>.js.
import { BAGS } from './redo-wear-bags.js';
import { CARRY } from './redo-wear-carry.js';
import { FACE } from './redo-wear-face.js';
import { FEET_HANDS } from './redo-wear-feet.js';
import { CLOTH } from './redo-wear-cloth.js';
import { HARDHATS } from './redo-wear-hardhats.js';
import { HEADWEAR } from './redo-wear-heads.js';
import { HELP_BARS } from './redo-wear-help-bars.js';
import { HELP_LIMBS } from './redo-wear-help-limbs.js';
import { HELP_MRE } from './redo-wear-help-mre.js';
import { JEWELRY } from './redo-wear-jewelry.js';

export const REDO = [...HARDHATS, ...JEWELRY, ...CARRY, ...BAGS, ...HEADWEAR, ...FACE, ...FEET_HANDS, ...CLOTH, ...HELP_MRE, ...HELP_LIMBS, ...HELP_BARS];
