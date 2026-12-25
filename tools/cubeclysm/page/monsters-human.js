// People and zombies: monsters added after recipes.js and fauna.js, by family.
import { ZOMBIE_RECIPES } from './monsters-human-zombies.js';
import { FERAL_RECIPES } from './monsters-human-ferals.js';
import { LOWPOLY_RECIPES } from './monsters-human-lowpoly.js';
import { MUTANT_RECIPES } from './monsters-human-mutants.js';
import { FUNGUS_RECIPES } from './monsters-human-fungus.js';
import { HEAPS } from './monsters-human-flesh-heaps.js';
import { SOFT } from './monsters-human-flesh-soft.js';
import { AMALGAMS } from './monsters-human-flesh-amalgams.js';

/** A list may hold functions for recipes that start from one of another file. */
const resolve = (list) => list.map((r) => (typeof r === 'function' ? r() : r));
export const MONSTERS_HUMAN = [
  ...resolve(ZOMBIE_RECIPES),
  ...resolve(FERAL_RECIPES),
  ...resolve(MUTANT_RECIPES),
  ...LOWPOLY_RECIPES,
  ...resolve(FUNGUS_RECIPES),
  ...HEAPS,
  ...SOFT,
  ...AMALGAMS,
];
