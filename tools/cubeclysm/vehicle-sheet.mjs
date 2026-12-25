// Preview sheet and check of vehicles put together from parts; saves nothing to the library.
//
//   node tools/cubeclysm/vehicle-sheet.mjs out.png [options] <CDDA vehicle ids…>
//   node tools/cubeclysm/vehicle-sheet.mjs --check [options] [ids…]     every vehicle of the group, no picture
//   node tools/cubeclysm/vehicle-sheet.mjs --layout <ids…>              prints CDDA's layout
//
//   --group road|other|sedan   which kits to load (page/fleet-<group>.js; default: all there are)
//   --state whole,open,crashed,front,bare,inside,armoured   --angle fl,fr,rl,rr,side,front,rear,top,in
//   --part id,id   parts of the library alone     --no-parts   without the library
//   --w 480 --h 320 --cols 4   --man   a 1.8 m person beside it   --color 9a3b30
import { createReadStream, existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, sep } from 'node:path';
import { parseArgs } from 'node:util';

const here = import.meta.dirname, root = join(here, '../..');
const { values: o, positionals } = parseArgs({ allowPositionals: true, options: {
  check: { type: 'boolean' }, layout: { type: 'boolean' }, group: { type: 'string' }, state: { type: 'string', default: 'whole' }, angle: { type: 'string', default: 'fl' },
  part: { type: 'string' }, 'no-parts': { type: 'boolean' }, w: { type: 'string', default: '480' }, h: { type: 'string', default: '320' }, cols: { type: 'string', default: '4' }, man: { type: 'boolean' }, color: { type: 'string' },
} });
const data = join(root, 'studio/public/data/cdda');
const version = readdirSync(data).filter((d) => existsSync(join(data, d, 'vehicle-layouts.json'))).sort().at(-1);
const layouts = JSON.parse(readFileSync(join(data, version, 'vehicle-layouts.json'), 'utf8'));

if (o.layout) {
  for (const id of positionals) {
    const at = new Map();
    for (const [x, y, q] of layouts[id]) at.set(`${x},${y}`, [...(at.get(`${x},${y}`) ?? []), q]);
    console.log(`== ${id}`);
    for (const [k, list] of [...at].sort(([a], [b]) => { const [ax, ay] = a.split(',').map(Number), [bx, by] = b.split(',').map(Number); return bx - ax || ay - by; })) console.log(`${k.padEnd(7)} ${list.join(' ')}`);
  }
  process.exit();
}

const GROUPS = { sedan: ['vehicle-kit.js', 'VEHICLE_KITS'], road: ['fleet-road.js', 'ROAD_KITS'], other: ['fleet-other.js', 'OTHER_KITS'] };
const modules = Object.entries(GROUPS).filter(([name, [file]]) => (o.group ? o.group.split(',').includes(name) : true) && existsSync(join(here, 'page', file))).map(([, m]) => m);
const parts = !o['no-parts'] && existsSync(join(here, 'page/vehicle-parts.js')) ? ['vehicle-parts.js', 'VEHICLE_PARTS'] : null;

const { chromium } = await import('playwright');
const TYPES = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.png': 'image/png' };
const mounts = [['/vendor/', join(root, 'node_modules/three/build')], ['/three-addons/', join(root, 'node_modules/three/examples/jsm')], ['/page/', join(here, 'page')], ['/faces/', join(here, 'faces')]];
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
const browser = await chromium.launch({ args: process.platform === 'darwin' ? ['--use-gl=angle', '--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] : ['--ignore-gpu-blocklist'] });
let failed = false;
try {
  const page = await browser.newPage({ viewport: { width: 400, height: 300 } });
  page.on('pageerror', (e) => { failed = true; console.error('page error:', e.message); });
  page.on('console', (m) => { if (m.type() === 'error' && !/404|favicon/.test(m.text())) console.error('page:', m.text()); });
  await page.goto(`http://127.0.0.1:${server.address().port}/page/vehicle-view.html`);
  await page.waitForFunction(() => typeof window.load === 'function', null, { timeout: 20_000 });
  const kits = await page.evaluate(([m, p]) => window.load(m, p), [modules, parts]);
  const stats = await page.evaluate(() => window.libraryStats());
  if (stats) console.log(`parts library: ${stats.slots} slots, ${stats.triangles} triangles, atlas ${stats.atlas}${stats.bad ? `, ${stats.bad} BAD MESHES` : ''}`);
  const color = o.color ? parseInt(o.color, 16) : undefined;
  if (o.check) {
    const ids = positionals.length ? positionals : kits.flatMap((k) => k.ids), seen = new Set(), perKit = new Map();
    for (const id of ids) {
      if (!layouts[id]) { console.log(`${id}: NO SUCH VEHICLE`); failed = true; continue; }
      if (seen.has(id)) { console.log(`${id}: BOUND TWICE`); failed = true; }
      seen.add(id);
      const r = await page.evaluate((s) => window.shot(s), { id, layout: layouts[id], w: 64, h: 64 });
      const wrong = [r.missing.length && `nothing draws ${r.missing.join(' ')}`, r.unseated.length && `no place to sit at ${r.unseated.join(' ')}`, r.bad && `${r.bad} bad meshes`, r.min < -.02 && `reaches ${r.min} m below the ground`, r.triangles > 60000 && `${r.triangles} triangles`].filter(Boolean);
      if (wrong.length) failed = true;
      console.log(`${id.padEnd(34)} ${(r.kit ?? '(parts only)').padEnd(28)} ${r.size.join(' × ')} m, ${r.drawn} drawn${wrong.length ? `  ✗ ${wrong.join('; ')}` : ''}`);
      if (r.kit) perKit.set(r.kit, { ...r, ids: [...(perKit.get(r.kit)?.ids ?? []), id] });
    }
    for (const [kit, r] of perKit) {
      const all = new Set(r.ids.flatMap((id) => layouts[id].map(([x, y]) => `${x},${y}`))), stray = r.mounts.filter((m) => !all.has(m));
      console.log(`${kit}: ${r.triangles} triangles, atlas ${r.atlas}, ${r.ids.length} vehicles${stray.length ? `  ✗ slots on mounts no vehicle has: ${stray.join(' ')}` : ''}`);
    }
  } else {
    const [out, ...ids] = positionals, shots = [];
    const states = o.state.split(','), angles = o.angle.split(','), w = +o.w, h = +o.h, cols = +o.cols;
    for (const id of ids) for (const state of states) for (const angle of angles) shots.push({ id, layout: layouts[id], state, angle });
    for (const part of o.part?.split(',') ?? []) for (const state of states) for (const angle of angles) shots.push({ id: part, part, state, angle });
    const tiles = [];
    for (const s of shots) {
      if (!s.part && !s.layout) throw new Error(`no such vehicle: ${s.id}`);
      const r = await page.evaluate((x) => window.shot(x), { ...s, w, h, man: o.man, color });
      tiles.push([`${s.id} ${s.state} ${r.size.join('×')} ${r.drawn}t${r.missing.length ? ` missing: ${r.missing.join(' ')}` : ''}`, r.png]);
    }
    const png = await page.evaluate(async ([list, cols, w, h]) => {
      const c = document.createElement('canvas'); c.width = w * Math.min(cols, list.length); c.height = h * Math.ceil(list.length / cols);
      const g = c.getContext('2d'); g.font = '11px sans-serif';
      for (const [i, [label, d]] of list.entries()) {
        const im = new Image(); im.src = d; await im.decode();
        const x = (i % cols) * w, y = Math.floor(i / cols) * h;
        g.drawImage(im, x, y, w, h); g.fillStyle = '#000'; g.fillText(label.slice(0, Math.floor(w / 5.5)), x + 4, y + 13);
      }
      return c.toDataURL('image/png').split(',')[1];
    }, [tiles, cols, w, h]);
    writeFileSync(out, Buffer.from(png, 'base64'));
    console.log(`${tiles.length} pictures → ${out}`);
  }
} finally {
  await browser.close();
  server.close();
}
if (failed) process.exitCode = 1;
