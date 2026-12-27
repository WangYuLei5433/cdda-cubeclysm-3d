// Redrawn items, food lane (docs/item-redo.zh.md): gathers the family files page/redo-food-<family>.js.
import { EGGS } from './redo-food-eggs.js';
import { DRINKS, JARS, SHAKES, TINS } from './redo-food-bottles.js';
import { ORGANS } from './redo-food-organs.js';
import { MEATS, POULTRY, SEA } from './redo-food-meats.js';
import { GRAINS, PILLS, SEEDS } from './redo-food-seeds.js';
import { BERRIES, FRUIT, ODD } from './redo-food-fruit.js';
import { LEAVES, MUSHROOMS, ROOTS, VEG } from './redo-food-veg.js';
import { BREADS, DISHES, PACKED, SWEETS } from './redo-food-baked.js';
export const REDO = [...EGGS, ...DRINKS, ...JARS, ...TINS, ...SHAKES, ...ORGANS, ...MEATS, ...SEA, ...POULTRY, ...SEEDS, ...GRAINS, ...PILLS, ...BERRIES, ...FRUIT, ...ODD, ...ROOTS, ...LEAVES, ...MUSHROOMS, ...VEG, ...BREADS, ...SWEETS, ...DISHES, ...PACKED];
