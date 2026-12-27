#!/usr/bin/env node
// Clothes as items (docs/standard.zh.md 2.3): what garments.json says a wearable looks like on the
// body, taken off and laid down (people/laid.mjs), so a coat on the ground is the coat one wears.
// Metal, wigs, blankets, bows and everything that is no garment keep the models made for them.
//
//   node tools/cubeclysm/garment-items.mjs [--only id,id] [--no-bind]
//
// Writes models/cubeclysm/items/worn/<id>.glb and binds them in meshset.json.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';

import { bundlePerson, exporter, PERSON } from './people/bundle.mjs';
import { LAID } from './people/laid.mjs';

const root = resolve(import.meta.dirname, '../..'), to = 'models/cubeclysm/items/worn', { items } = JSON.parse(readFileSync(join(root, 'models/cubeclysm/garments.json'), 'utf8'));
/** Not clothes to look at, whatever they are worn like; and those whose own shape says more. */
const OWN = /^integrated_|exoskeleton|^roller_|heelys|robotrig|javelin|wimple|laptop_hard|migo_skin_off|blanket|sleeping_bag|_wig$|golden_hat|bow$|flag$|flamethrower|weather|meteor|angel_wings|papr|^rope|^vine|seatbelt|jerrypack|wearable_big_light|tefillin|kippah|blindfold|hat_chef|tricorne|wizard|pointed_hat|santa_hat|turban|eboshi|trapper_pack|frame_pack|wicker|throat_guard|neck_plate|mirror|brigandine|chitin|chestguard|combat_exo|cardboard|bookplate|lame_foil|samurai|headwrap|_mask|mask_|maid_hat/;
const suits = ([id, g]) => LAID.has(g.cut) && !OWN.test(id) && !g.o?.some((o) => ['metal', 'plate', 'steel'].includes(o));

if (!isMainThread) {
  const [write, { laidModel }, person] = await Promise.all([exporter(), import('./people/laid.mjs'), import(pathToFileURL(PERSON).href)]);
  for (const id of workerData) {
    try {
      const made = laidModel(items[id], person);
      if (!made) { parentPort.postMessage({ id, error: 'nothing of it to see' }); continue; }
      const glb = await write(made.root);
      writeFileSync(join(root, to, `${id}.glb`), glb);
      parentPort.postMessage({ id, bytes: glb.length, triangles: made.triangles });
    } catch (error) { parentPort.postMessage({ id, error: error.stack }); }
  }
  parentPort.close();
} else {
  const { values } = parseArgs({ options: { only: { type: 'string' }, 'no-bind': { type: 'boolean' } } }), only = values.only?.split(',');
  mkdirSync(join(root, to), { recursive: true });
  await bundlePerson();
  const ids = Object.entries(items).filter(suits).map(([id]) => id).filter((id) => !only || only.includes(id));
  if (only && ids.length < only.length) console.warn('keep their own models:', only.filter((id) => !ids.includes(id)).join(' '));
  const threads = Math.min(6, Math.max(1, availableParallelism() - 2), ids.length), done = [], failed = [];
  await Promise.all(Array.from({ length: threads }, (_, n) => new Promise((ok, fail) => {
    new Worker(new URL(import.meta.url), { workerData: ids.filter((_id, i) => i % threads === n) }).on('message', (m) => (m.error ? failed : done).push(m)).once('error', fail).once('exit', ok);
  })));
  const mean = (k) => Math.round(done.reduce((s, m) => s + m[k], 0) / Math.max(1, done.length));
  console.log(`${done.length} of ${ids.length} made; mean ${mean('triangles')} triangles, ${Math.round(mean('bytes') / 1024)} KB`);
  for (const m of failed) console.error(`${m.id}: ${m.error}`);
  if (!values['no-bind']) {
    const file = join(root, 'meshset.json');
    let text = readFileSync(file, 'utf8');
    for (const { id } of done) text = text.replaceAll(`"models/cubeclysm/items/${id}.glb"`, `"${to}/${id}.glb"`);
    writeFileSync(file, text);
  }
}
