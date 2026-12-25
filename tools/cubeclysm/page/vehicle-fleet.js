// Every vehicle put together from its parts, and the parts library. docs/vehicle-kits.zh.md
import { OTHER_KITS } from './fleet-other.js';
import { ROAD_KITS } from './fleet-road.js';
import { VEHICLE_KITS as SEDAN } from './vehicle-kit.js';
import { VEHICLE_PARTS } from './vehicle-parts.js';

export const VEHICLE_KITS = [...SEDAN, ...ROAD_KITS, ...OTHER_KITS, ...VEHICLE_PARTS];
