#!/usr/bin/env node
// The humanoid monsters on the rounded body (docs/standard.zh.md 2.3): every monster whose block
// model stands on the humanoid rig is made again from its recipe — body, face, hair and clothes as
// Cataclysm-Vox makes the player's (src/render/character/person, bundled here), special parts
// rounded off from its block model — and bound in meshset.json.
//
//   node tools/cubeclysm/people.mjs [--only id,id] [--no-bind]
//
// Reads models/cubeclysm/monsters/<id>.glb (build.mjs), writes models/cubeclysm/monsters/people/<id>.glb.
// Needs a Cataclysm-Vox checkout next to this one's parent, or $CATACLYSM_VOX.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';

import { bundlePerson, exporter, PERSON } from './people/bundle.mjs';

const root = resolve(import.meta.dirname, '../..'), from = 'models/cubeclysm/monsters', to = `${from}/people`;

async function recipes() {
  const page = (f) => import(pathToFileURL(join(root, 'tools/cubeclysm/page', f)).href);
  const [{ RECIPES }, { MONSTERS_HUMAN }, { MONSTERS_STRANGE }, { DORMANT }, { BODIES }] = await Promise.all(['recipes.js', 'monsters-human.js', 'monsters-strange.js', 'dormant.js', 'humanoid.js'].map(page));
  return { all: new Map([...RECIPES, ...MONSTERS_HUMAN, ...MONSTERS_STRANGE, ...(DORMANT ?? [])].map((r) => [r.id, r])), BODIES };
}

if (!isMainThread) {
  const [write, { roundedModel }, { readModel }, person, { all, BODIES }] = await Promise.all([exporter(), import('./people/model.mjs'), import('./people/glb.mjs'), import(pathToFileURL(PERSON).href), recipes()]);
  for (const id of workerData) {
    try {
      const { root: model, clips, triangles, parts } = roundedModel(all.get(id), readModel(join(root, from, `${id}.glb`)), person, BODIES);
      const glb = await write(model, clips);
      writeFileSync(join(root, to, `${id}.glb`), glb);
      parentPort.postMessage({ id, bytes: glb.length, triangles, parts });
    } catch (error) { parentPort.postMessage({ id, error: error.stack }); }
  }
  parentPort.close();
} else {
  const { values } = parseArgs({ options: { only: { type: 'string' }, 'no-bind': { type: 'boolean' } } });
  mkdirSync(join(root, to), { recursive: true });
  await bundlePerson();

  const { all } = await recipes(), HUMANOID = ['body', 'head', 'shoulders', 'upper_arm.L', 'upper_arm.R', 'forearm.L', 'forearm.R', 'thigh.L', 'thigh.R'];
  const setFile = join(root, 'meshset.json'), set = JSON.parse(readFileSync(setFile, 'utf8')), idOf = (e) => new RegExp(`^${from}/(?:people/)?([^/]+)\\.glb$`).exec(String(e.file ?? ''))?.[1];
  const rigged = (id) => { const f = join(root, from, `${id}.glb`); if (!existsSync(f)) return false; const buf = readFileSync(f), names = new Set(JSON.parse(buf.subarray(20, 20 + buf.readUInt32LE(12)).toString('utf8')).nodes.map((n) => n.name)); return HUMANOID.every((j) => names.has(j)); };
  const bound = [...new Set(set.models.map(idOf).filter((id) => id && all.has(id) && all.get(id).outfit && rigged(id)))];
  const only = values.only?.split(','), ids = only ? bound.filter((id) => only.includes(id)) : bound;
  if (only && ids.length < only.length) console.warn('not humanoid, or no recipe:', only.filter((id) => !ids.includes(id)).join(' '));
  const threads = Math.min(6, Math.max(1, availableParallelism() - 2), ids.length), done = [], failed = [];
  await Promise.all(Array.from({ length: threads }, (_, n) => new Promise((ok, fail) => {
    new Worker(new URL(import.meta.url), { workerData: ids.filter((_id, i) => i % threads === n) }).on('message', (m) => (m.error ? failed : done).push(m)).once('error', fail).once('exit', ok);
  })));
  const mean = (k) => Math.round(done.reduce((s, m) => s + m[k], 0) / Math.max(1, done.length));
  console.log(`${done.length} of ${ids.length} made; mean ${mean('triangles')} triangles, ${Math.round(mean('bytes') / 1024)} KB`);
  for (const m of failed) console.error(`${m.id}: ${m.error}`);
  if (failed.length) process.exitCode = 1;
  if (!values['no-bind']) {
    const made = new Set(done.map((m) => m.id));
    let text = readFileSync(setFile, 'utf8');
    for (const id of made) text = text.replaceAll(`"${from}/${id}.glb"`, `"${to}/${id}.glb"`);
    writeFileSync(setFile, text);
  }
}
