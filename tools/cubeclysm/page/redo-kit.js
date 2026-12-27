// The drawing kit for redrawn items (docs/item-redo.zh.md): the items kit with the names of every item.
import { recipes as named } from './gap-items-kit.js';
import { NAMES } from './redo-names.js';

export * from './gap-items-kit.js';
export { NAMES };
/** Recipes from { id: [longest side in mm (0: the catalog's), draw(k, id), texture pixels along it (96)] }. */
export const recipes = (table, file) => named(table, file, NAMES);
