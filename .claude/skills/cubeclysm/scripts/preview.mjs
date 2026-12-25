// Render built Cubeclysm models in the studio (studio/), turned to show the face, as one contact sheet.
//
//   node preview.mjs --out sheet.png mon_zombie_spitter mon_zombie_corrosive
//   node preview.mjs --heads --out heads.png mon_zombie_spitter      (cropped to the heads)
//   node preview.mjs --group items --rot 240 --out items.png flashlight   (another turn)
//
// Models face −Z (north) by the library standard and the studio's front camera looks at +Z, so
// they are shown through a temporary mesh set that turns them 150° (a three-quarter front view).
// The set is linked into the studio's vendor/mesh as zz-preview and removed afterwards; the studio
// dev server is started on port 5182 if it is not already running (and stopped again if started
// here). Reads models from models/cubeclysm/monsters/ (after npm run bind) or, with
// --group <dir>, from sources/cubeclysm/<dir>/ (zombies, archetypes, humans, hair).
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, rmSync, symlinkSync, unlinkSync, writeFileSync, lstatSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const LIB = process.env.LIB ?? resolve(HERE, '../../../..');
const STUDIO = process.env.STUDIO ?? join(LIB, 'studio');
const PORT = Number(process.env.PORT ?? 5182);

const args = process.argv.slice(2);
const flag = (name) => { const i = args.indexOf(name); if (i < 0) return null; const v = args[i + 1]; args.splice(i, 2); return v; };
const heads = args.includes('--heads') && args.splice(args.indexOf('--heads'), 1);
const out = resolve(flag('--out') ?? 'preview.png');
const group = flag('--group');
const rot = Number(flag('--rot') ?? 150); // turn (degrees): 150 shows a north-facing model's front three-quarters
const ids = args;
if (!ids.length) { console.error('usage: node preview.mjs [--heads] [--group zombies] --out sheet.png <id>...'); process.exit(1); }

const { chromium } = await import(join(LIB, 'node_modules/playwright/index.mjs'));
const src = group ? join(LIB, 'sources/cubeclysm', group) : join(LIB, 'models/cubeclysm/monsters');
const set = join(LIB, '.preview');
const link = join(STUDIO, 'vendor/mesh/zz-preview');

rmSync(set, { recursive: true, force: true });
mkdirSync(set, { recursive: true });
symlinkSync(src, join(set, 'm'));
writeFileSync(join(set, 'meshset.json'), JSON.stringify({ name: 'preview', models: ids.map((id) => ({ file: `m/${id}.glb`, rotY: rot })) }));
try { lstatSync(link); unlinkSync(link); } catch { /* none */ }
mkdirSync(dirname(link), { recursive: true });
symlinkSync(set, link);

const up = async () => { try { return (await fetch(`http://127.0.0.1:${PORT}/`)).ok; } catch { return false; } };
let server = null;
if (!(await up())) {
  server = spawn('npx', ['vite', '--port', String(PORT), '--strictPort'], { cwd: STUDIO, stdio: 'ignore', detached: true });
  for (let i = 0; i < 60 && !(await up()); i++) await new Promise((r) => setTimeout(r, 500));
}

/**
 * Crops a canvas shot to the model: the pixels that differ from the background (the top-left
 * corner's colour), with a margin; `heads` keeps the top of the model only (head and shoulders).
 * Returns base64 PNG.
 */
async function crop(browser, png, heads) {
  const p = await browser.newPage();
  try {
    return await p.evaluate(async ([b64, heads]) => {
      const img = new Image();
      img.src = `data:image/png;base64,${b64}`;
      await img.decode();
      const c = document.createElement('canvas');
      c.width = img.width; c.height = img.height;
      const g = c.getContext('2d');
      g.drawImage(img, 0, 0);
      const d = g.getImageData(0, 0, c.width, c.height).data;
      const bg = [d[0], d[1], d[2]];
      const on = (x, y) => { const i = (y * c.width + x) * 4; return Math.abs(d[i] - bg[0]) + Math.abs(d[i + 1] - bg[1]) + Math.abs(d[i + 2] - bg[2]) > 24; };
      let x0 = c.width, x1 = -1, y0 = c.height, y1 = -1;
      for (let y = 0; y < c.height; y += 2) for (let x = 0; x < c.width; x += 2) if (on(x, y)) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      if (x1 < 0) return b64;
      if (heads) {
        // The head: the columns lit in the top eighth of the model, then a square around them.
        const h = y1 - y0, top = y0 + Math.max(8, h * 0.12);
        let hx0 = c.width, hx1 = -1;
        for (let y = y0; y < top; y += 2) for (let x = x0; x <= x1; x += 2) if (on(x, y)) { hx0 = Math.min(hx0, x); hx1 = Math.max(hx1, x); }
        const cx = (hx0 + hx1) / 2, side = Math.max(hx1 - hx0, h * 0.2) * 2.2;
        x0 = cx - side / 2; x1 = cx + side / 2; y1 = y0 + side * 0.9; y0 -= side * 0.1;
      } else {
        const m = (y1 - y0) * 0.06; x0 -= m; x1 += m; y0 -= m; y1 += m;
      }
      x0 = Math.max(0, Math.round(x0)); y0 = Math.max(0, Math.round(y0));
      const w = Math.min(c.width, Math.round(x1)) - x0, hh = Math.min(c.height, Math.round(y1)) - y0;
      const o = document.createElement('canvas');
      o.width = w; o.height = hh;
      o.getContext('2d').drawImage(c, x0, y0, w, hh, 0, 0, w, hh);
      return o.toDataURL('image/png').split(',')[1];
    }, [png.toString('base64'), heads]);
  } finally { await p.close(); }
}

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1500, height: 900 }, deviceScaleFactor: 3 });
  const shots = [];
  for (const id of ids) {
    if (!existsSync(join(src, `${id}.glb`))) { console.error(`missing ${join(src, id)}.glb`); continue; }
    await page.goto(`http://127.0.0.1:${PORT}/?kind=vox&id=${encodeURIComponent(`mesh:zz-preview:m/${id}.glb`)}&inspect=0&lang=zh_CN`);
    await page.waitForFunction('Boolean(window.__editor?.ready && window.__editor.measure)', null, { timeout: 60000 });
    await page.evaluate(() => { document.querySelector('[data-view="front"]').click(); for (const k of ['wall', 'person', 'bbox', 'grid']) { const b = document.querySelector(`[data-toggle="${k}"]`); if (b?.classList.contains('on')) b.click(); } });
    await page.waitForTimeout(600);
    // Shot of the whole canvas, cropped afterwards to the model's own pixels (see crop below):
    // the studio frames models by the wall height, so where a model stands on the canvas, and
    // where its head is, depends on its size.
    const box = await page.locator('#ed-canvas').boundingBox();
    const shot = await page.screenshot({ clip: { x: box.x, y: box.y + 60, width: box.width, height: box.height - 140 } });
    const m = await page.evaluate('window.__editor.measure');
    shots.push([id, await crop(browser, shot, heads), m?.height?.toFixed?.(2)]);
  }
  const cols = Math.min(shots.length, 4);
  const html = `<body style="margin:0;background:#9da3a6;display:grid;grid-template-columns:repeat(${cols},1fr);gap:6px;font:13px sans-serif">${shots.map(([id, b, h]) => `<div><img style="display:block;margin:auto;max-width:100%;height:${heads ? 360 : 520}px;object-fit:contain" src="data:image/png;base64,${b}"><div style="text-align:center;padding:2px">${id}${h ? ` · ${h} m` : ''}</div></div>`).join('')}</body>`;
  const p2 = await browser.newPage({ viewport: { width: 1200, height: 400 } });
  await p2.setContent(html);
  await p2.screenshot({ path: out, fullPage: true });
  console.log(`wrote ${out} (${shots.length} models)`);
} finally {
  await browser.close();
  try { unlinkSync(link); } catch { /* gone */ }
  rmSync(set, { recursive: true, force: true });
  if (server) process.kill(-server.pid);
}
