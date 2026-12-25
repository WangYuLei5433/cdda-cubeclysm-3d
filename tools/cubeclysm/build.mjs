// Builds the Cubeclysm models from their recipes (tools/cubeclysm/page/recipes.js) in a headless
// browser (three.js, canvas textures, GLTFExporter) into sources/cubeclysm/: a .glb and its texture
// atlas (.png) per model and an index. tools/cubeclysm/bind.mjs binds them in the Cubeclysm set.
//
//   node tools/cubeclysm/build.mjs [--only mon_zombie,mon_zombie_cop]
import { createReadStream, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

import { chromium } from 'playwright';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '../..');
const OUT = join(ROOT, 'sources/cubeclysm');
const onlyAt = process.argv.indexOf('--only');
const only = onlyAt < 0 ? null : [...new Set((process.argv[onlyAt + 1] ?? '').split(',').map((id) => id.trim()))];
if (only?.includes('')) throw new Error('--only expects a comma-separated list of recipe IDs');

const TYPES = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.png': 'image/png' };
const FACES = join(HERE, 'faces');
const mounts = [['/vendor/', join(ROOT, 'node_modules/three/build')], ['/three-addons/', join(ROOT, 'node_modules/three/examples/jsm')], ['/page/', join(HERE, 'page')], ['/faces/', FACES]];
const server = createServer((req, res) => {
  const path = decodeURIComponent((req.url ?? '/').split('?')[0]);
  for (const [prefix, dir] of mounts) {
    if (!path.startsWith(prefix)) continue;
    const file = normalize(join(dir, path.slice(prefix.length)));
    if (!file.startsWith(dir + sep) || !existsSync(file) || !statSync(file).isFile()) break;
    res.writeHead(200, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream' });
    createReadStream(file).pipe(res);
    return;
  }
  res.writeHead(404).end();
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.route('**/*', (route) => (route.request().url().startsWith(origin) ? route.continue() : route.abort()));
  // A module that does not load leaves nothing to wait for.
  let broken;
  const failed = new Promise((_, no) => { broken = no; });
  failed.catch(() => {});
  page.on('pageerror', (e) => { console.error('page error:', e.stack ?? e.message); broken(e); });
  page.on('console', (m) => { if (m.type() === 'error') console.error('page:', m.text()); });
  await page.exposeFunction('save', (path, data) => {
    const file = join(OUT, path);
    if (!file.startsWith(OUT + sep)) throw new Error(`bad path ${path}`);
    mkdirSync(dirname(file), { recursive: true });
    const bytes = Buffer.from(data, 'base64');
    writeFileSync(file, bytes);
    console.log(`${(bytes.length / 1024).toFixed(0).padStart(6)} KB  ${path}`);
  });
  await page.goto(`${origin}/page/index.html`);
  // The page's modules may still be loading data (worn.js reads worn-data.json) after `load`.
  await Promise.race([failed, page.waitForFunction(() => typeof window.buildAll === 'function' && typeof window.seedFaces === 'function', null, { timeout: 120_000 })]);
  // Face parts: seeded from faces.js the first time (or with --seed-faces); after that the PNGs
  // in tools/cubeclysm/faces/ are the source, so repainted parts are kept.
  // Parts new in faces.js are seeded every build; existing PNGs are kept (unless --seed-faces),
  // and parts an artist added to faces.json by hand stay listed.
  {
    const reseed = process.argv.includes('--seed-faces');
    const { files, manifest } = await page.evaluate(() => window.seedFaces());
    let added = 0;
    for (const f of files) {
      const file = join(FACES, f.path);
      if (existsSync(file) && !reseed) continue;
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, Buffer.from(f.data, 'base64'));
      added++;
    }
    const manifestFile = join(FACES, 'faces.json');
    const old = existsSync(manifestFile) ? JSON.parse(readFileSync(manifestFile, 'utf8')) : { parts: {} };
    for (const [cat, list] of Object.entries(old.parts ?? {})) manifest.parts[cat] = { ...list, ...manifest.parts[cat] };
    writeFileSync(manifestFile, `${JSON.stringify(manifest, null, 2)}\n`);
    if (added) console.log(`face parts: ${added} new → ${FACES}`);
  }
  const built = await page.evaluate((o) => window.buildAll(o), only);
  // Bound recipes (zombies/) and unbound archetypes (archetypes/); a partial build (--only) keeps the rest.
  const indexFile = join(OUT, 'index.json');
  const prev = only && existsSync(indexFile) ? JSON.parse(readFileSync(indexFile, 'utf8')) : { models: [], archetypes: [] };
  const merge = (old, now) => [...old.filter((m) => !now.some((n) => n.id === m.id)), ...now];
  writeFileSync(indexFile, `${JSON.stringify({ style: 'cubeclysm', models: merge(prev.models, built.filter((m) => m.group === 'zombies')), archetypes: merge(prev.archetypes ?? [], built.filter((m) => m.group === 'archetypes')), hair: merge(prev.hair ?? [], built.filter((m) => m.group === 'hair')), humans: merge(prev.humans ?? [], built.filter((m) => m.group === 'humans')), terrain: merge(prev.terrain ?? [], built.filter((m) => m.group === 'terrain')), furniture: merge(prev.furniture ?? [], built.filter((m) => m.group === 'furniture')), vehicles: merge(prev.vehicles ?? [], built.filter((m) => m.group === 'vehicles')), items: merge(prev.items ?? [], built.filter((m) => m.group === 'items')), fields: merge(prev.fields ?? [], built.filter((m) => m.group === 'fields')), traps: merge(prev.traps ?? [], built.filter((m) => m.group === 'traps')), worn: merge(prev.worn ?? [], built.filter((m) => m.group === 'worn')), look: merge(prev.look ?? [], built.filter((m) => m.group === 'look')), lookPalette: await page.evaluate(() => window.lookPalette()) }, null, 2)}\n`);
  for (const m of built.filter((b) => b.group !== 'worn' && b.group !== 'look')) console.log(`${m.id.padEnd(22)} ${m.size.join(' × ')} m  ${m.triangles} triangles  [${m.gear.join(', ')}]`);
  const worn = built.filter((b) => b.group === 'worn');
  if (worn.length) console.log(`${worn.length} worn layers (${worn.filter((w) => w.worn?.made).length} hand-made)`);
  const looks = built.filter((b) => b.group === 'look');
  if (looks.length) console.log(`${looks.length} looks`);
  console.log('Bind a batch with npm run bind -- --only id[,id...].');
} finally {
  await browser.close();
  server.close();
}
