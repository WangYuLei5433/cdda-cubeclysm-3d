// Coverage gaps, lane "terrain" (docs/gap-fill.zh.md): recipes of this lane only. Split families into
// gap-terrain-<family>.js and collect them here; build.js picks up GAP_TERRAIN.
import { TREE_GAPS } from './gap-terrain-plants.js';
import { GROUND_GAPS } from './gap-terrain-ground.js';
import { SHRUB_GAPS } from './gap-terrain-shrubs.js';
import { WALL_GAPS } from './gap-terrain-walls.js';
import { MACHINE_GAPS } from './gap-terrain-machines.js';
import { CONTROL_GAPS } from './gap-terrain-controls.js';
import { PIT_GAPS } from './gap-terrain-pits.js';
import { RUN_GAPS } from './gap-terrain-runs.js';
import { STAIR_GAPS } from './gap-terrain-stairs.js';
import { DOOR_GAPS } from './gap-terrain-doors.js';
import { WINDOW_GAPS } from './gap-terrain-windows.js';

export const GAP_TERRAIN = [...TREE_GAPS, ...SHRUB_GAPS, ...GROUND_GAPS, ...WALL_GAPS, ...WINDOW_GAPS, ...DOOR_GAPS, ...STAIR_GAPS, ...RUN_GAPS, ...PIT_GAPS, ...CONTROL_GAPS, ...MACHINE_GAPS];
