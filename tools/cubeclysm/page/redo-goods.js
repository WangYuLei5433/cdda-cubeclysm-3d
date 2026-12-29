// Redrawn items, goods lane (docs/item-redo.zh.md): gathers the family files page/redo-goods-<family>.js.
import { BAGS } from './redo-goods-bags.js';
import { BOTTLES } from './redo-goods-bottles.js';
import { BOXES } from './redo-goods-boxes.js';
import { CUTLERY } from './redo-goods-cutlery.js';
import { GAMES } from './redo-goods-games.js';
import { HOME } from './redo-goods-home.js';
import { NATURE } from './redo-goods-nature.js';
import { ODD } from './redo-goods-odd.js';

export const REDO = [...ODD, ...NATURE, ...GAMES, ...HOME, ...BAGS, ...BOTTLES, ...BOXES, ...CUTLERY];
