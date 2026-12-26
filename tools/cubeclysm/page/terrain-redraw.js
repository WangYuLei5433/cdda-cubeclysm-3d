// Walls, doors, windows, fences, ground, roofs and stairs drawn anew: the recipes of the terrain-*.js
// modules with their official names. terrain.js drops its older recipes of the same ids.
import { TERRAIN_DATA } from './terrain-data.js';
import { DOORS, GATES } from './terrain-doors.js';
import { FENCES, WALL_MODELS } from './terrain-fences.js';
import { FLOORS, ROOFS, ROOF_PARTS } from './terrain-ground.js';
import { STAIRS, STAIR_GROUPS } from './terrain-stairs.js';
import { WALL_SURFACES } from './terrain-walls.js';
import { WINDOWS } from './terrain-windows.js';

const make = (id, build, more = {}) => { const { en, desc } = TERRAIN_DATA[more.groupOf ?? id]; return { id, names: { en }, desc, source: 'tools/cubeclysm/page/terrain-redraw.js', build, ...more }; };
/** Pictures engines take off the model: their atlas is saved as it is, not enlarged. */
const surfaces = (map, surface) => Object.entries(map).map(([id, build]) => make(id, build, { surface, atlasScale: 1 }));
/** t_wall_p is purple and t_wall_P pink: one file on disks that ignore case, so pink is stored as t_wall_pink. */
const pinkApart = (e) => (e.id === 't_wall_P' ? { ...e, id: 't_wall_pink', ids: ['t_wall_P'] } : e);

/** Whole models, engines place them as they are: [build, extra keys]. */
const models = (map, more = {}) => Object.entries(map).map(([id, [build, own]]) => make(id, build, { ppm: 192, preciseBounds: true, batchByMaterial: true, ...more, ...own }));

export const TERRAIN_REDRAW = [
  ...surfaces(WALL_SURFACES, 'wall').map(pinkApart), ...surfaces(FLOORS, 'floor').map((e) => (e.id === 't_gutter' ? { ...e, faceOut: true } : e)), ...surfaces(ROOFS, 'roof'),
  ...models(WALL_MODELS, { surface: 'wall' }), ...models(FENCES), ...models(WINDOWS), ...models(DOORS), ...models(GATES), ...models(ROOF_PARTS), ...models(STAIRS, { ppm: 128 }), ...models(STAIR_GROUPS, { ppm: 112 }),
];
