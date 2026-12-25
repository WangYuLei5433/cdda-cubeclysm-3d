// Animals, insects, fish: monsters added after recipes.js and fauna.js. Every family module exports
// a map of id (without mon_) → draw(p, id); names, volumes and descriptions come from the data file.
import { monster } from './fauna.js';
import { MONSTERS_FAUNA_DATA as FIRST } from './monsters-fauna-data.js';
import { MONSTERS_FAUNA_DATA2 } from './monsters-fauna-data2.js';
import { sharpness } from './monsters-fauna-kit.js';
import { FISH } from './monsters-fauna-fish.js';
import { FRY } from './monsters-fauna-fry.js';
import { CRUSTACEANS } from './monsters-fauna-crustaceans.js';
import { WORMS } from './monsters-fauna-worms.js';
import { FLIES } from './monsters-fauna-flies.js';
import { BUGS } from './monsters-fauna-bugs.js';
import { MOTHS } from './monsters-fauna-moths.js';
import { SPIDERS } from './monsters-fauna-spiders.js';
import { HIVE } from './monsters-fauna-hive.js';
import { SOLAR } from './monsters-fauna-solar.js';
import { ZFROGS } from './monsters-fauna-zfrogs.js';
import { RATS } from './monsters-fauna-rats.js';
import { RATFOLK } from './monsters-fauna-ratfolk.js';
import { MUTANTS } from './monsters-fauna-mutants.js';
import { ZMAMMALS } from './monsters-fauna-zmammals.js';
import { FUNGAL } from './monsters-fauna-fungal.js';
import { SLIMES } from './monsters-fauna-slimes.js';
import { OCTOPUSES } from './monsters-fauna-octopuses.js';
import { MIGO } from './monsters-fauna-migo.js';

const MONSTERS_FAUNA_DATA = { ...FIRST, ...MONSTERS_FAUNA_DATA2 };

const families = { fish: FISH, fry: FRY, crustaceans: CRUSTACEANS, worms: WORMS, flies: FLIES, bugs: BUGS, moths: MOTHS, spiders: SPIDERS, hive: HIVE, solar: SOLAR, zfrogs: ZFROGS, rats: RATS, mutants: MUTANTS, zmammals: ZMAMMALS, fungal: FUNGAL, slimes: SLIMES, octopuses: OCTOPUSES, migo: MIGO };

export const MONSTERS_FAUNA = Object.entries(families).flatMap(([family, draws]) => Object.entries(draws).map(([id, draw]) => {
  const [en, zh, ml, desc] = MONSTERS_FAUNA_DATA[id];
  return monster(id, en, zh, ml, desc, (p) => { p.ppm = sharpness(ml); draw(p, id); }, `tools/cubeclysm/page/monsters-fauna-${family}.js`);
}));
// Rats on two legs: block humanoids, built by humanoid.js from recipes.
MONSTERS_FAUNA.push(...Object.entries(RATFOLK).map(([id, recipe]) => {
  const [en, zh_CN, , desc] = MONSTERS_FAUNA_DATA[id];
  return { id: 'mon_' + id, names: { en, zh_CN }, desc, source: 'tools/cubeclysm/page/monsters-fauna-ratfolk.js', ...recipe };
}));
