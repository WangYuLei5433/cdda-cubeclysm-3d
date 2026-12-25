// The vehicles that are not cars: every body, and which CDDA vehicles need none.
import { BIKES } from './other-bikes.js';
import { CARTS } from './other-carts.js';
import { WAGONS } from './other-wagons.js';
import { BOATS } from './other-boats.js';
import { FARM } from './other-farm.js';
import { AIR } from './other-air.js';
import { RAILS } from './other-rail.js';

export const OTHER_KITS = [...BIKES, ...CARTS, ...WAGONS, ...BOATS, ...FARM, ...AIR, ...RAILS];
/** Vehicles that the parts library alone builds right: id → why. */
export const PARTS_ONLY = {};
