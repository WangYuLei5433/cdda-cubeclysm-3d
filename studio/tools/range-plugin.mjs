// The range (range.html, dev server only): fights are tried out on the game's own scene and motion, read
// from the Cataclysm-Vox checkout beside this repository ($VOX_DIR elsewhere). Nothing is written there.
import { existsSync, statSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, resolve, sep } from 'node:path';

const TYPES = { '.json': 'application/json; charset=utf-8', '.glb': 'model/gltf-binary', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ktx2': 'image/ktx2' };

export function rangePlugin({ root }) {
  const vox = resolve(process.env.VOX_DIR ?? join(root, '../../Cataclysm-Vox')), files = join(vox, 'public');
  return {
    name: 'studio-range',
    apply: 'serve',
    config: () => ({
      // One three.js for both checkouts.
      resolve: { alias: { '@vox': join(vox, 'src') }, dedupe: ['three'] },
      server: { fs: { allow: [resolve(root, '..'), join(vox, 'src')] } },
    }),
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const path = normalize(decodeURIComponent((req.url ?? '').split('?')[0]));
        if (req.method !== 'GET' || !/^\/(assets\/|data\/appearance)/.test(path)) return next();
        const file = join(files, path);
        // The game's own page lets this one be missing; here that would only be noise in the console.
        if (path === '/data/appearance.local.json' && !existsSync(file)) { res.setHeader('Content-Type', TYPES['.json']); return res.end('{}'); }
        if (!file.startsWith(files + sep) || !existsSync(file) || !statSync(file).isFile()) { res.statusCode = 404; return res.end(); }
        res.setHeader('Content-Type', TYPES[extname(file).toLowerCase()] ?? 'application/octet-stream');
        res.end(await readFile(file));
      });
    },
  };
}
