// The low plants redrawn (foliage-low.js), by id.
import { LOW_CROPS } from './low-crops.js';
import { LOW_FLOWERS } from './low-flowers.js';
import { LOW_GRASS } from './low-grass.js';
import { LOW_ODD } from './low-odd.js';
import { LOW_SHRUBS } from './low-shrubs.js';
import { LOW_WILD } from './low-wild.js';

export const LOW_PLANTS = [...LOW_SHRUBS, ...LOW_GRASS, ...LOW_FLOWERS, ...LOW_CROPS, ...LOW_ODD, ...LOW_WILD];
