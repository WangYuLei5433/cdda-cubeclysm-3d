// The person modules of Cataclysm-Vox (src/render/character/person) as one file node can load.
import { existsSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '../../..');
export const PERSON = join(root, 'sources/cubeclysm/person.mjs');

/** Needs a Cataclysm-Vox checkout next to this one's parent, or $CATACLYSM_VOX. */
export async function bundlePerson() {
  const vox = resolve(process.env.CATACLYSM_VOX ?? join(root, '../../gamedesign/Cataclysm-Vox')), modules = join(vox, 'src/render/character/person');
  if (!existsSync(modules)) throw new Error(`No Cataclysm-Vox at ${vox} (set CATACLYSM_VOX)`);
  mkdirSync(join(root, 'sources/cubeclysm'), { recursive: true });
  const { build } = createRequire(join(vox, 'package.json'))('esbuild');
  await build({ stdin: { contents: ['shape', 'body', 'flesh', 'head', 'hair', 'hands', 'clothes', 'skin'].map((m) => `export * from './${m}';`).join('\n'), resolveDir: modules, loader: 'ts' }, bundle: true, format: 'esm', external: ['three'], outfile: PERSON, logLevel: 'warning' });
}

/** GLTFExporter in a worker: it reads its own blobs back the browser's way. */
export async function exporter() {
  globalThis.FileReader = class { readAsArrayBuffer(blob) { void blob.arrayBuffer().then((b) => { this.result = b; this.onloadend?.(); }); } };
  const warn = console.warn;
  console.warn = (...a) => { if (!/normalized normal/.test(a[0])) warn(...a); };
  const { GLTFExporter } = await import('three/addons/exporters/GLTFExporter.js');
  return async (model, animations = []) => Buffer.from(await new GLTFExporter().parseAsync(model, { binary: true, animations }));
}
