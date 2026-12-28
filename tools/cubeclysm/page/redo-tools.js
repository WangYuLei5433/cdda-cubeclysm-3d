// Redrawn items, tools lane (docs/item-redo.zh.md): gathers the family files page/redo-tools-<family>.js.
import { BARS } from './redo-tools-bars.js';
import { BLADES } from './redo-tools-blades.js';
import { DEVICES } from './redo-tools-devices.js';
import { FIRE } from './redo-tools-fire.js';
import { FURNISHED } from './redo-tools-furnished.js';
import { HAFTED } from './redo-tools-hafted.js';
import { HAND } from './redo-tools-hand.js';
import { JAWS } from './redo-tools-jaws.js';
import { KITS } from './redo-tools-kits.js';
import { MACHINES } from './redo-tools-machines.js';
import { MUSIC } from './redo-tools-music.js';

export const REDO = [...BLADES, ...HAFTED, ...BARS, ...HAND, ...JAWS, ...MACHINES, ...FURNISHED, ...MUSIC, ...FIRE, ...DEVICES, ...KITS];
