// Every road vehicle's kit. docs/vehicle-kits.zh.md
import { ARMOUR } from './road-armour.js';
import { BOXES } from './road-boxes.js';
import { BUSES } from './road-buses.js';
import { CARS } from './road-cars.js';
import { LARGE } from './road-large.js';
import { PICKUPS } from './road-pickups.js';
import { SMALL } from './road-small.js';
import { TRUCKS } from './road-trucks.js';
import { VANS } from './road-vans.js';

export const ROAD_KITS = [...CARS, ...SMALL, ...LARGE, ...PICKUPS, ...VANS, ...ARMOUR, ...BOXES, ...BUSES, ...TRUCKS];
