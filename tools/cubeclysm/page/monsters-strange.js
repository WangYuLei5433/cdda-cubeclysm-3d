// Machines, the nether, plants, fungus, abominations: monsters added after recipes.js and fauna.js.
import { BOTS } from './monsters-strange-bots.js';
import { MACHINES } from './monsters-strange-machines.js';
import { LABYRINTH } from './monsters-strange-labyrinth.js';
import { NETHER_HOUNDS } from './monsters-strange-hounds.js';
import { NETHER_BEASTS } from './monsters-strange-nether.js';
import { EMANATIONS } from './monsters-strange-void.js';
import { FUNGI } from './monsters-strange-fungi.js';
import { PLANTS } from './monsters-strange-plants.js';
import { PEOPLE } from './monsters-strange-people.js';
import { TURRETS } from './monsters-strange-turrets.js';

export const MONSTERS_STRANGE = [...TURRETS, ...BOTS, ...MACHINES, ...PEOPLE, ...LABYRINTH, ...NETHER_HOUNDS, ...NETHER_BEASTS, ...EMANATIONS, ...PLANTS, ...FUNGI];
