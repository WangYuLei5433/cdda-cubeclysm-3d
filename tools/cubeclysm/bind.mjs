import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { parseArgs } from 'node:util';

const root = resolve(import.meta.dirname, '../..');
const sources = join(root, 'sources/cubeclysm');
const modelDir = 'models/cubeclysm';
const own = { author: 'cdda-cubeclysm-3d contributors', license: 'CC-BY-SA-3.0' };
const propGroups = ['terrain', 'furniture', 'vehicles', 'items', 'fields', 'traps'];
const propKeys = ['surface', 'surfaceFaces', 'opening', 'door', 'alongWall', 'faceWall', 'faceOut', 'interior', 'kit'];
/** The shared humanoid motion's recipe id (page/motion.js MOTION_ID). */
const MOTION_ID = 'humanoid_motion';
const { values } = parseArgs({ options: { only: { type: 'string' }, characters: { type: 'boolean' } } });
const only = values.only === undefined ? null : new Set(values.only.split(',').map((id) => id.trim()));
if (only?.has('')) throw new Error('--only expects a comma-separated list of recipe IDs');
const missing = new Set(only);
const indexPath = join(sources, 'index.json');
const index = existsSync(indexPath) ? JSON.parse(readFileSync(indexPath, 'utf8')) : {};
const setPath = join(root, 'meshset.json');
const before = readFileSync(setPath, 'utf8');
const set = JSON.parse(before);
const updates = new Map();
const copies = new Map();

function selected(...ids) {
  if (!only) return true;
  const matched = ids.flat().filter((id) => only.has(id));
  for (const id of matched) missing.delete(id);
  return matched.length > 0;
}

function queue(path, relative, atlas = true) {
  const source = join(sources, path);
  if (!existsSync(source)) throw new Error(`Missing built model: ${source}`);
  const file = `${modelDir}/${relative}`;
  copies.set(file, source);
  const png = source.replace(/\.glb$/, '.png');
  if (atlas && existsSync(png)) copies.set(file.replace(/\.glb$/, '.png'), png);
  return file;
}

/**
 * What the vehicle parts library is bound to: every CDDA part it draws (`vp_<id>`) and the vehicles
 * with no body model of their own, which are put together from its parts alone.
 */
function libraryIds(prop, props) {
  const cdda = join(root, 'studio/public/data/cdda');
  const version = readdirSync(cdda).filter((d) => existsSync(join(cdda, d, 'vehicle-layouts.json'))).sort().at(-1);
  const read = (name) => JSON.parse(readFileSync(join(cdda, version, name), 'utf8'));
  const glb = readFileSync(join(sources, prop.path));
  const nodes = JSON.parse(glb.subarray(20, 20 + glb.readUInt32LE(12)).toString('utf8')).nodes;
  const drawn = [...new Set(nodes.flatMap((n) => n.extras?.parts ?? []))];
  const parts = read('catalog.json').vpart.map(({ id }) => id).filter((id) => drawn.some((d) => (d.endsWith('*') ? id.startsWith(d.slice(0, -1)) : d === id)));
  // Bodies built here, and those already bound (sources/ is not in git: a fresh checkout has none built).
  const boundBodies = set.models.filter((m) => !m.library && m.file?.startsWith(`${modelDir}/vehicles/`)).flatMap((m) => m.id ?? []);
  const bodies = new Set([...boundBodies, ...props.filter((p) => p.group === 'vehicles').flatMap((p) => p.ids ?? [])]);
  const bare = Object.entries(read('vehicle-layouts.json')).filter(([id, layout]) => layout.length && !bodies.has(id)).map(([id]) => id);
  return [prop.id, ...bare, ...parts.map((id) => `vp_${id}`)];
}

if (!values.characters) {
  const props = propGroups.flatMap((group) => index[group] ?? []);
  for (const prop of props) {
    if (prop.field || !selected(prop.id)) continue;
    const built = queue(prop.path, `${prop.group}/${prop.id}.glb`), worn = built.replace('/items/', '/items/worn/');
    // Clothes lie about as they are worn (garment-items.mjs), whatever was built for them here.
    const file = existsSync(join(root, worn)) ? worn : built;
    const target = prop.id === 'vehicle_parts' ? { id: libraryIds(prop, props), library: true } : prop.groupOf ? { groupOf: prop.groupOf, footprint: prop.footprint } : { id: prop.ids ?? prop.id };
    const metadata = Object.fromEntries(propKeys.filter((key) => prop[key]).map((key) => [key, prop[key]]));
    updates.set(file, {
      ...target, file, preserveOrigin: true, ...metadata, ...own,
      source: prop.source ?? 'tools/cubeclysm/page/terrain.js', style: 'cubeclysm',
    });
  }
  const fields = props.filter((model) => model.field);
  for (const id of new Set(fields.map((model) => model.field.of))) {
    const stages = fields.filter((model) => model.field.of === id).sort((a, b) => a.field.stage - b.field.stage);
    if (!selected(id, stages.map((stage) => stage.id))) continue;
    const { field, source } = stages[0];
    if (stages.length !== field.stages || stages.some((stage, i) => stage.field.stage !== i + 1)) {
      throw new Error(`${id}: build all ${field.stages} stages together`);
    }
    const files = stages.map((stage) => queue(stage.path, `fields/${stage.id}.glb`));
    updates.set(files[0], {
      id, file: files[0], ...(files.length > 1 && { files }), preserveOrigin: true,
      field: { layer: field.layer, intensity: field.map }, ...own, source, style: 'cubeclysm',
    });
  }
}

const propCount = updates.size;
if (values.characters || only) {
  const mapping = JSON.parse(readFileSync(join(import.meta.dirname, 'mapping.json'), 'utf8'));
  const stale = [];
  const mapped = [...mapping.characters, ...mapping.monsters];
  const listed = new Set(mapped.flatMap(({ id }) => id));
  const monsters = index.models ?? [];
  const humans = index.humans ?? [];
  const built = new Map([...monsters, ...humans].map((model) => [model.path, model]));
  for (const model of monsters) {
    if (!listed.has(model.id)) mapped.push({ id: model.id, built: model.path, file: `monsters/${model.id}.glb` });
  }
  for (const { id, built: path, file: destination } of mapped) {
    if (!existsSync(join(sources, path)) || !selected(id, basename(path, '.glb'))) continue;
    const block = queue(path, destination), person = block.replace('/monsters/', '/monsters/people/');
    // A humanoid monster is bound to its rounded model, made from this one (people.mjs).
    const file = existsSync(join(root, person)) ? person : block;
    if (file === person) stale.push(id);
    const fallback = path.startsWith('humans/') ? 'humans' : 'recipes';
    const source = built.get(path)?.source ?? `tools/cubeclysm/page/${fallback}.js`;
    updates.set(file, { id, file, ...own, style: 'cubeclysm', source });
  }
  if (stale.length) console.log(`Now make the rounded ones again: node tools/cubeclysm/people.mjs --only ${stale.join(',')}`);

  // The shared humanoid motion (page/motion.js): its own folder, named by the set's
  // humanoidMotion for engines, and listed (with its clips' roles) for the studio to preview.
  const motion = humans.find(({ id }) => id === MOTION_ID);
  if (motion && selected(MOTION_ID)) {
    const file = queue(motion.path, `animations/${MOTION_ID}.glb`, false);
    set.humanoidMotion = file;
    updates.set(file, {
      file, ...(motion.names && { names: motion.names }), animations: { idle: 'Stand', walk: 'Walk' },
      ...own, style: 'cubeclysm', source: 'tools/cubeclysm/page/motion.js',
    });
  }
  // The wardrobe's bare bases (humans.js wardrobeBase): engines dress them in worn layers.
  for (const model of humans.filter((m) => m.wardrobeBase && selected(m.id))) {
    const file = queue(model.path, `characters/${model.id}.glb`, false);
    set.wardrobe = { ...set.wardrobe, base: { ...set.wardrobe?.base, [model.wardrobeBase]: file } };
    updates.set(file, { file, ...(model.names && { names: model.names }), ...own, style: 'cubeclysm', source: 'tools/cubeclysm/page/humans.js' });
  }
  const candidates = { characters: ['humans', humans.filter((model) => !model.bound && !model.wardrobeBase && model.id !== MOTION_ID)],
    zombies: ['archetypes', index.archetypes ?? []], hair: ['hair', index.hair ?? []] };
  for (const [group, [recipe, models]] of Object.entries(candidates)) {
    const dir = `candidates/${group}`;
    const metadata = { ...own, style: 'cubeclysm', source: `tools/cubeclysm/page/${recipe}.js` };
    for (const model of models.filter(({ id }) => selected(id))) {
      const file = queue(model.path, `${dir}/${model.id}.glb`, false);
      updates.set(file, { file, ...(model.names && { names: model.names }), ...metadata });
    }
  }
}

// Worn layers (page/worn.js): one model per wearable as it looks on the body, listed in their own
// index (the item ids are already bound to the items as they lie on the ground).
const worn = (index.worn ?? []).filter((model) => selected(model.id, model.wornOf));
if (worn.length) {
  const wornIndex = `${modelDir}/worn/index.json`;
  const indexFile = join(root, wornIndex);
  const list = existsSync(indexFile) ? JSON.parse(readFileSync(indexFile, 'utf8')) : { $comment: '', layers: {} };
  for (const model of worn) {
    const file = queue(model.path, `worn/${model.wornOf}.glb`, false);
    list.layers[model.wornOf] = { file: file.slice(modelDir.length + 1), layer: model.worn?.layer, ...(model.worn?.hidesHair && { hidesHair: true }), ...(model.worn?.made && { made: true }), source: model.source };
  }
  // The cloth palette (CDDA colour names → colours), to recolour a variant (extras.worn.base → colour).
  if (index.lookPalette?.cloth) list.colors = Object.fromEntries(Object.entries(index.lookPalette.cloth).map(([k, v]) => [k, `#${v.toString(16).padStart(6, '0')}`]));
  list.$comment = 'Worn layers (tools/cubeclysm/page/worn.js, docs/standard.zh.md 2.2): CDDA wearable id → its model on the body. Files relative to models/cubeclysm/.';
  Object.assign(list, own);
  list.layers = Object.fromEntries(Object.entries(list.layers).sort(([a], [b]) => a.localeCompare(b)));
  mkdirSync(dirname(indexFile), { recursive: true });
  writeFileSync(indexFile, `${JSON.stringify(list, null, 1)}\n`);
  set.wardrobe = { ...set.wardrobe, worn: wornIndex };
}

// Looks (page/look.js): bare bodies per skin tone and eye colour, hair and facial hair styles,
// build layers, with the palettes an engine tints them by.
const looks = (index.look ?? []).filter((model) => selected(model.id));
if (looks.length) {
  const lookIndex = `${modelDir}/look/index.json`;
  const indexFile = join(root, lookIndex);
  const list = existsSync(indexFile) ? JSON.parse(readFileSync(indexFile, 'utf8')) : { bodies: {}, hair: {}, beard: {}, build: {} };
  for (const model of looks) {
    const file = queue(model.path, `look/${model.id}.glb`, false).slice(modelDir.length + 1);
    const l = model.lookOf;
    if (l.kind === 'body') ((list.bodies[l.sex] ??= {})[l.skin] ??= {})[l.eyes] = file;
    else list[l.kind][l.id] = file;
  }
  const hex = (n) => `#${n.toString(16).padStart(6, '0')}`;
  const p = index.lookPalette ?? {};
  Object.assign(list, {
    $comment: 'Looks (tools/cubeclysm/page/look.js, docs/standard.zh.md 2.3): bare bodies by gender, CDDA skin tone and eye colour; CDDA hair / facial hair styles and build layers (worn-layer format). Hair and beards are drawn in hairRef and scaled to hairColors. Files relative to models/cubeclysm/.',
    hairRef: hex(p.hairRef ?? 0xc0c0c0), hairColors: Object.fromEntries(Object.entries(p.hairColors ?? {}).map(([k, v]) => [k, hex(v)])), ...own,
  });
  mkdirSync(dirname(indexFile), { recursive: true });
  writeFileSync(indexFile, `${JSON.stringify(list, null, 1)}\n`);
  set.wardrobe = { ...set.wardrobe, look: lookIndex };
}

if (missing.size) throw new Error(`No built models for ${[...missing].join(', ')}. Run tools/cubeclysm/build.mjs first.`);
if (!only && !values.characters && !propCount) throw new Error('No built props. Run tools/cubeclysm/build.mjs first.');
for (const [file, source] of copies) {
  const target = join(root, file);
  mkdirSync(dirname(target), { recursive: true });
  copyFileSync(source, target);
}
const existing = new Set(set.models.map(({ file }) => file));
const added = [...updates.values()].filter(({ file }) => !existing.has(file));
const models = set.models.map((entry) => updates.get(entry.file) ?? entry).filter(({ file }) =>
  only || !propCount || !propGroups.some((group) => file?.startsWith(`${modelDir}/${group}/`)) || existsSync(join(root, file)));
const bound = ({ id, groupOf }) => id !== undefined || groupOf;
models.splice(models.findLastIndex(bound) + 1, 0, ...added.filter(bound));
models.push(...added.filter((model) => !bound(model)));

const { models: _, ...head } = set;
const lines = Object.entries(head).map(([key, value]) => `  ${JSON.stringify(key)}: ${JSON.stringify(value)}`);
lines.push(`  "models": [\n${models.map((model) => `    ${JSON.stringify(model)}`).join(',\n')}\n  ]`);
const json = `{\n${lines.join(',\n')}\n}\n`;
if (before !== json) writeFileSync(setPath, json);
console.log(`${updates.size} updated → meshset.json (${models.length} entries)`);
