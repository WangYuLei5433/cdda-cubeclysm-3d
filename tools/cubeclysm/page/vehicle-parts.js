// The parts library: every CDDA vehicle part a body does not draw itself, on the shelves a program
// takes them from (docs/vehicle-kits.zh.md). A vehicle without a body of its own is built from
// these alone. Drawn round the middle of a tile, front −Z, the floor at .27.
import { applianceParts } from './parts-appliances.js';
import { bodyParts } from './parts-body.js';
import { cabinParts } from './parts-cabin.js';
import { cargoParts } from './parts-cargo.js';
import { penKit, share } from './parts-kit.js';
import { powerParts } from './parts-power.js';
import { roofParts } from './parts-roof.js';
import { shellParts } from './parts-shell.js';
import { toolParts } from './parts-tools.js';
import { wheelParts } from './parts-wheels.js';
import { ANY } from './vehicle-core.js';

/** Parts there is nothing to see of: locks inside a door or a lid, cables that lie on the ground
 *  between vehicles (not on them), and CDDA's placeholder. */
const HIDDEN = ['door_lock', 'cargo_lock', 'jumper_cable', 'jumper_cable_heavy', 'jumper_cable_debug', 'extension_cable', 'long_extension_cable', 'hd_tow_cable', 'power_cord', 'null'];

const ONE_LOOK = new Set(['reaper', 'reaper-advanced', 'drill', 'drill-advanced', 'workshop', 'kitchen', 'water-wheel', 'water-wheel-xl', 'spring', 'wheelchair', 'perambulator', 'minigun', 'hmg']);

export const VEHICLE_PARTS = [{
  id: 'vehicle_parts', kit: true,
  desc: 'CDDA vehicle parts: frames, panels, doors, seats, engines, tanks, wheels, tools, turrets…, one look per kind.',
  dir: 'vehicles', ppm: 44, source: 'tools/cubeclysm/page/vehicle-parts.js', batchByNode: true,
  build(p) {
    const kit = penKit(p, { hidden: HIDDEN });
    // Big machines of many small pieces: a broken one looks the same, or the library grows too large.
    const shelf = (...a) => { const look = kit.shelf(...a); return (name, parts, draw, o = {}) => look(name, parts, draw, ONE_LOOK.has(name) && !o.states ? { ...o, ...ANY } : o); };
    for (const draw of [bodyParts, wheelParts, cabinParts, powerParts, cargoParts, roofParts, toolParts, applianceParts]) draw(shelf);
    shellParts(kit.core);
    share(p);
  },
}];
