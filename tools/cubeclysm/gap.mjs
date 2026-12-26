// Filling the coverage gaps in three independent lanes (docs/gap-fill.zh.md): armor, items, terrain.
// What is done is read off meshset.json, so work can stop at any moment and go on later.
//
//   node tools/cubeclysm/gap.mjs status
//   node tools/cubeclysm/gap.mjs next <lane> [count] [--match text] [--brief]   # most seen first (docs/census)
//   node tools/cubeclysm/gap.mjs sheet <lane> out.png [sheet.mjs flags] ids      # preview, saves nothing
//   node tools/cubeclysm/gap.mjs ship <lane> id,id,…                             # build + bind + git add
//   node tools/cubeclysm/gap.mjs claim <lane> <who> id,id,…                      # before drawing: who = your own lane
//   node tools/cubeclysm/gap.mjs release <lane> <who>                            # give back what is claimed and not bound
//   node tools/cubeclysm/gap.mjs skip <lane> id,id,… "reason"                    # nothing to draw
//
// build.mjs and bind.mjs rewrite shared files: always go through `ship`, which queues the lanes.
import { execFileSync } from 'node:child_process';
import { existsSync, globSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const HERE = import.meta.dirname, ROOT = resolve(HERE, '../..'), GAP = join(HERE, 'gap');
const CDDA = process.env.CDDA ?? [join(ROOT, '../Cataclysm-Vox/vendor/cdda/data/json'), join(ROOT, '../../gamedesign/Cataclysm-Vox/vendor/cdda/data/json')].find((d) => existsSync(d));
const LANES = ['armor', 'items', 'terrain'];
const json = (f) => JSON.parse(readFileSync(f, 'utf8'));
const [command, lane, ...rest] = process.argv.slice(2);
if (command !== 'status' && !LANES.includes(lane)) throw new Error(`lane: ${LANES.join(' | ')}`);

const DATA = join(ROOT, 'studio/public/data/cdda');
const versionDir = join(DATA, json(join(DATA, 'index.json')).versions[0].path, '..');
const catalog = json(join(versionDir, 'catalog.json'));
const names = json(join(versionDir, 'names.zh_CN.json')).kinds;
const skipFile = (l) => join(GAP, `skip-${l}.json`);
const skips = (l) => (existsSync(skipFile(l)) ? json(skipFile(l)) : {});

/** Every object of a lane, by the id it is bound under. */
function objects(l) {
  const of = (kind, prefix = '') => catalog[kind].map((x) => ({ ...x, kind, key: prefix + x.id }));
  if (l === 'armor') return of('item').filter((x) => x.cat === 'armor');
  if (l === 'items') return [...of('item').filter((x) => x.cat !== 'armor'), ...of('vpart', 'vp_')];
  return [...of('ter'), ...of('trap'), ...of('field').filter((x) => x.file !== 'zone_field_type.json')];
}
/** Who is drawing what ({ id: lane name of the worker }), so that workers can help in any lane. */
const claimFile = join(GAP, 'claims.json');
const claims = () => (existsSync(claimFile) ? json(claimFile) : {});
const saveClaims = (c) => writeFileSync(claimFile, `${JSON.stringify(c, null, 1)}\n`);
const bound = new Set(json(join(ROOT, 'meshset.json')).models.flatMap((m) => [m.id ?? [], m.groupOf ?? []].flat()));
const pending = (l) => { const s = skips(l); return objects(l).filter((x) => !bound.has(x.key) && !(x.key in s)); };

/** Runs one at a time across the lanes; a lock left by a dead process is taken over. */
async function queued(name, run) {
  const dir = join(ROOT, 'sources/cubeclysm', `.lock-${name}`);
  mkdirSync(resolve(dir, '..'), { recursive: true });
  for (let told = false; ; ) {
    try { mkdirSync(dir); writeFileSync(join(dir, 'pid'), String(process.pid)); break; } catch (e) { if (e.code !== 'EEXIST') throw e; }
    let alive = true;
    try { const pid = Number(readFileSync(join(dir, 'pid'), 'utf8')); if (pid) process.kill(pid, 0); } catch (e) { alive = e.code !== 'ESRCH'; }
    if (!alive) { rmSync(dir, { recursive: true, force: true }); continue; }
    if (!told) { console.log(`waiting for another lane's ${name}…`); told = true; }
    await new Promise((ok) => setTimeout(ok, 1500));
  }
  try { return run(); } finally { rmSync(dir, { recursive: true, force: true }); }
}
/** A recipe that loops for ever must not hold the queue: give up after five minutes. */
const node = (script, args) => execFileSync(process.execPath, [join(HERE, script), ...args], { cwd: ROOT, timeout: 300_000, stdio: ['ignore', 'pipe', 'inherit'], maxBuffer: 1 << 28 }).toString();
const list = (s) => [...new Set((s ?? '').split(',').map((x) => x.trim()).filter(Boolean))];

/** Official descriptions, following copy-from. */
function descriptions() {
  const all = new Map();
  if (!CDDA) return () => '(set CDDA=…/data/json for descriptions)';
  for (const f of globSync('**/*.json', { cwd: CDDA })) {
    let d; try { d = json(join(CDDA, f)); } catch { continue; }
    for (const o of Array.isArray(d) ? d : [d]) for (const id of [o?.id ?? o?.abstract].flat()) if (typeof id === 'string' && !all.has(id)) all.set(id, o);
  }
  return (id) => {
    for (let o = all.get(id), n = 0; o && n < 12; o = all.get(o['copy-from']), n++) { const d = o.description; if (d) return typeof d === 'string' ? d : d.str ?? ''; }
    return '';
  };
}

if (command === 'status') {
  for (const l of LANES) {
    const all = objects(l), left = pending(l), s = Object.keys(skips(l)).length;
    const by = {}; for (const x of left) by[x.cat && x.kind === 'item' ? x.cat : x.kind] = (by[x.cat && x.kind === 'item' ? x.cat : x.kind] ?? 0) + 1;
    console.log(`${l.padEnd(8)} bound ${all.filter((x) => bound.has(x.key)).length} / ${all.length}   skipped ${s}   left ${left.length}   ${Object.entries(by).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join(', ')}`);
  }
} else if (command === 'next') {
  const flag = (n) => { const i = rest.indexOf(n); return i < 0 ? null : rest.splice(i, 2)[1]; };
  const claimed = claims();
  const match = flag('--match'), brief = rest.includes('--brief'), count = Number(rest.find((x) => /^\d+$/.test(x)) ?? 40);
  const seen = new Map();
  for (const f of readdirSync(join(ROOT, 'docs/census')).filter((n) => n.endsWith('.csv'))) for (const line of readFileSync(join(ROOT, 'docs/census', f), 'utf8').replace(/^\ufeff/, '').split('\n')) {
    const id = line.split(',')[0], n = Number(line.match(/,(\d+),\d+%,/)?.[1]); if (n) seen.set(id, Math.max(seen.get(id) ?? 0, n));
  }
  const left = pending(lane).filter((x) => !(x.key in claimed)).filter((x) => !match || `${x.key} ${x.file} ${x.cat ?? ''} ${x.kind} ${x.en}`.includes(match)).sort((a, b) => (seen.get(b.id) ?? 0) - (seen.get(a.id) ?? 0) || a.file.localeCompare(b.file) || a.id.localeCompare(b.id));
  console.log(`${left.length} left and not claimed${match ? ` matching ${match}` : ''}`);
  if (brief) console.log(left.slice(0, count).map((x) => x.key).join(','));
  else {
    const desc = descriptions();
    for (const x of left.slice(0, count)) {
      const zh = names[x.kind]?.[x.id], size = x.kind === 'item' ? ` ${x.volume}ml ${x.weight}g ${x.longestSide}mm${x.longestSideDefault ? '*' : ''}` : '';
      console.log(`${x.key} | ${x.en} | ${typeof zh === 'string' ? zh : ''} | ${x.color}${size}${x.covers?.length ? ` covers:${x.covers}` : ''}${x.looksLike ? ` ~${x.looksLike}` : ''} | ${desc(x.id).replace(/\s+/g, ' ').slice(0, 260)}`);
    }
  }
} else if (command === 'sheet') {
  await queued('sheet', () => console.log(node('sheet.mjs', rest)));
} else if (command === 'ship') {
  const ids = list(rest[0]);
  if (!ids.length || rest.length > 1) throw new Error('ship <lane> id,id,… (commas, no spaces)');
  const taken = Object.entries(claims()).filter(([id, who]) => ids.includes(id) && who !== lane);
  if (taken.length) throw new Error(`claimed by another worker: ${taken.map(([id, who]) => `${id} (${who})`).join(', ')}`);
  await queued('build', () => {
    console.log(node('build.mjs', ['--only', ids.join(',')]).split('\n').filter((l) => / triangles /.test(l)).map((l) => l.trim()).join('\n'));
    console.log(node('bind.mjs', ['--only', ids.join(',')]).trim());
    const ours = [...globSync(`tools/cubeclysm/page/gap-${lane}*.js`, { cwd: ROOT }), ...globSync(`tools/cubeclysm/gap/*${lane}*`, { cwd: ROOT })];
    execFileSync('git', ['add', '--', 'meshset.json', 'models/cubeclysm', ...ours], { cwd: ROOT, stdio: 'inherit' });
  });
} else if (command === 'claim' || command === 'release') {
  const [who, ids] = rest;
  if (!LANES.includes(who)) throw new Error(`who: ${LANES.join(' | ')}`);
  await queued('claims', () => {
    // What is bound by now needs no claim.
    const c = Object.fromEntries(Object.entries(claims()).filter(([id]) => !bound.has(id)));
    if (command === 'release') {
      const keys = new Set(objects(lane).map((x) => x.key));
      saveClaims(Object.fromEntries(Object.entries(c).filter(([id, w]) => w !== who || !keys.has(id))));
      return;
    }
    const open = new Set(pending(lane).map((x) => x.key)), got = [], not = [];
    for (const id of list(ids)) (open.has(id) && (c[id] ?? who) === who ? got : not).push(id);
    for (const id of got) c[id] = who;
    saveClaims(c);
    console.log(`claimed ${got.length}: ${got.join(',')}${not.length ? `\nNOT yours (bound, skipped, unknown or claimed): ${not.join(',')}` : ''}`);
  });
} else if (command === 'skip') {
  const [ids, reason] = rest;
  if (!reason) throw new Error('skip <lane> id,id,… "reason"');
  const known = new Set(objects(lane).map((x) => x.key)), wrong = list(ids).filter((id) => !known.has(id));
  if (wrong.length) throw new Error(`not in ${lane}: ${wrong.join(', ')}`);
  await queued('claims', () => writeFileSync(skipFile(lane), `${JSON.stringify({ ...skips(lane), ...Object.fromEntries(list(ids).map((id) => [id, reason])) }, null, 1)}\n`));
  console.log(`${list(ids).length} skipped`);
} else throw new Error('status | next | claim | release | sheet | ship | skip');
