// Redrawn items, parts lane (docs/item-redo.zh.md): gathers the family files page/redo-parts-<family>.js.
import { CLOTH } from './redo-parts-cloth.js';
import { GUNMODS } from './redo-parts-gunmods.js';
import { BARDING } from './redo-parts-barding.js';
import { GEMS } from './redo-parts-gems.js';
import { HEAVY } from './redo-parts-heavy.js';
import { SPICES } from './redo-parts-spices.js';
import { WRECKS } from './redo-parts-wrecks.js';
import { SKULLS } from './redo-parts-skulls.js';
import { MACHINES } from './redo-parts-machines.js';
import { METALS } from './redo-parts-metals.js';
import { RETOOL } from './redo-parts-retool.js';
import { ROUNDS } from './redo-parts-rounds.js';
import { SMALL } from './redo-parts-small.js';
import { SOFT } from './redo-parts-soft.js';

export const REDO = [...ROUNDS, ...METALS, ...SOFT, ...CLOTH, ...SMALL, ...MACHINES, ...RETOOL, ...GUNMODS, ...GEMS, ...SKULLS, ...BARDING, ...SPICES, ...WRECKS, ...HEAVY];
