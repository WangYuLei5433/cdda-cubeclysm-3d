// Redrawing the older item models that do not look like what they are (docs/item-redo.zh.md), in lanes.
// An id is done once its bound model comes from a page/redo-*.js file, so work can stop at any moment.
//
//   node tools/cubeclysm/redo.mjs status
//   node tools/cubeclysm/redo.mjs review                                # contact sheets of the bound models: sources/cubeclysm/review/
//   node tools/cubeclysm/redo.mjs seen <lane> 01,02                     # sheets looked through
//   node tools/cubeclysm/redo.mjs bad <lane> id,id,… "what is wrong"    # to be redrawn
//   node tools/cubeclysm/redo.mjs keep <lane> id,id,…                   # looked at again: good enough
//   node tools/cubeclysm/redo.mjs list <lane> [count] [--match text] [--brief]   # still to draw, with the official data
//   node tools/cubeclysm/redo.mjs info id,id,…                          # official data of any items
//   node tools/cubeclysm/redo.mjs claim <lane> <who> id,id,… | release <who> [id,id,…]
//   node tools/cubeclysm/redo.mjs sheet out.png [sheet.mjs flags] ids   # preview, saves nothing
//   node tools/cubeclysm/redo.mjs ship <who> id,id,…                    # build + bind + git add
//   node tools/cubeclysm/redo.mjs names                                 # page/redo-names.js from the catalog
import { execFile, execFileSync } from 'node:child_process';
import { existsSync, globSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { promisify } from 'node:util';

const HERE = import.meta.dirname, ROOT = resolve(HERE, '../..'), STATE = join(HERE, 'redo');
const CDDA = process.env.CDDA ?? [join(ROOT, '../Cataclysm-Vox/vendor/cdda/data/json'), join(ROOT, '../../gamedesign/Cataclysm-Vox/vendor/cdda/data/json')].find((d) => existsSync(d));
/** Official categories per lane; whatever is named nowhere goes to `parts`. */
const LANES = {
  food: ['food', 'FOOD', 'seeds', 'drugs'],
  wear: ['clothing', 'armor'],
  tools: ['tools', 'tool', 'TOOL', 'tool_magazine', 'traps'],
  goods: ['other', 'container', 'currency', 'keys', 'artifacts'],
  parts: [],
};
/** Families that were looked at and found good: not reviewed again. */
const GOOD = /^(gap-|guns\.js)/;
const PER_SHEET = 80;

const json = (f) => JSON.parse(readFileSync(f, 'utf8'));
const DATA = join(ROOT, 'studio/public/data/cdda'), versionDir = join(DATA, json(join(DATA, 'index.json')).versions[0].path, '..');
const catalog = new Map(json(join(versionDir, 'catalog.json')).item.map((x) => [x.id, x]));
const zhNames = json(join(versionDir, 'names.zh_CN.json')).kinds.item;
const zh = (id) => (typeof zhNames[id] === 'string' ? zhNames[id] : zhNames[id]?.name ?? '');
const laneOf = (id) => Object.keys(LANES).find((l) => LANES[l].includes(catalog.get(id)?.cat)) ?? 'parts';
const [command, ...rest] = process.argv.slice(2);
const list = (s) => [...new Set((s ?? '').split(',').map((x) => x.trim()).filter(Boolean))];
const lane = (l) => { if (!(l in LANES)) throw new Error(`lane: ${Object.keys(LANES).join(' | ')}`); return l; };

const models = json(join(ROOT, 'meshset.json')).models.filter((m) => m.file?.startsWith('models/cubeclysm/items/') && !m.file.includes('/worn/'))
  .map((m) => ({ id: [m.id].flat()[0], ids: [m.id].flat(), file: m.file, from: m.source.split('/').pop() }));
const byId = new Map(models.flatMap((m) => m.ids.map((id) => [id, m])));
const redone = (id) => byId.get(id)?.from.startsWith('redo-') ?? false;

const stateFile = (l) => join(STATE, `${l}.json`);
const state = (l) => ({ seen: [], bad: {}, ...(existsSync(stateFile(l)) ? json(stateFile(l)) : {}) });
const save = (l, s) => writeFileSync(stateFile(l), `${JSON.stringify(s, null, 1)}\n`);
const claimFile = join(STATE, 'claims.json');
const claims = () => Object.fromEntries(Object.entries(existsSync(claimFile) ? json(claimFile) : {}).filter(([id]) => !redone(id)));
const saveClaims = (c) => writeFileSync(claimFile, `${JSON.stringify(c, null, 1)}\n`);
const open = (l) => Object.keys(state(l).bad).filter((id) => !redone(id));

/** Runs one at a time across the lanes (and gap.mjs); a lock left by a dead process is taken over. */
async function queued(name, run) {
  const dir = join(ROOT, 'sources/cubeclysm', `.lock-${name}`);
  mkdirSync(resolve(dir, '..'), { recursive: true });
  for (let told = false; ; ) {
    try { mkdirSync(dir); writeFileSync(join(dir, 'pid'), String(process.pid)); break; } catch (e) { if (e.code !== 'EEXIST') throw e; }
    let alive = true;
    try { const pid = Number(readFileSync(join(dir, 'pid'), 'utf8')); if (pid) process.kill(pid, 0); } catch (e) { alive = e.code !== 'ESRCH'; }
    if (!alive) { rmSync(dir, { recursive: true, force: true }); continue; }
    if (!told) { console.log(`waiting for another ${name}…`); told = true; }
    await new Promise((ok) => setTimeout(ok, 1000));
  }
  try { return await run(); } finally { rmSync(dir, { recursive: true, force: true }); }
}
const node = (script, args, timeout = 300_000) => execFileSync(process.execPath, [join(HERE, script), ...args], { cwd: ROOT, timeout, stdio: ['ignore', 'pipe', 'inherit'], maxBuffer: 1 << 28 }).toString();
const known = (ids) => { const wrong = ids.filter((id) => !byId.has(id)); if (wrong.length) throw new Error(`no bound item model: ${wrong.join(', ')}`); return ids; };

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
function print(ids) {
  const desc = descriptions();
  for (const id of ids) {
    const x = catalog.get(id) ?? {}, why = state(laneOf(id)).bad[id];
    console.log(`${id} | ${x.en} | ${zh(id)} | ${x.color} ${x.volume}ml ${x.weight}g ${x.longestSide}mm${x.longestSideDefault ? '*' : ''}${x.covers?.length ? ` covers:${x.covers}` : ''} [${byId.get(id)?.from}]${why ? ` {${why}}` : ''} | ${desc(id).replace(/\s+/g, ' ').slice(0, 280)}`);
  }
}
/** The review sheets, in a fixed order whatever has been redrawn since. */
function sheets() {
  const file = join(STATE, 'sheets.json');
  if (existsSync(file)) return json(file);
  const out = {};
  for (const l of Object.keys(LANES)) {
    const mine = models.filter((m) => laneOf(m.id) === l && !GOOD.test(m.from));
    for (let i = 0; i < mine.length; i += PER_SHEET) out[`${l}-${String(i / PER_SHEET + 1).padStart(2, '0')}`] = mine.slice(i, i + PER_SHEET).map((m) => m.id);
  }
  writeFileSync(file, `${JSON.stringify(out)}\n`);
  return out;
}

if (command === 'status') {
  const all = Object.keys(sheets()), c = claims();
  for (const l of Object.keys(LANES)) {
    const s = state(l), bad = Object.keys(s.bad), left = open(l);
    console.log(`${l.padEnd(6)} sheets seen ${s.seen.length} / ${all.filter((n) => n.startsWith(`${l}-`)).length}   to redraw ${bad.length}   done ${bad.length - left.length}   left ${left.length}   claimed ${left.filter((id) => c[id]).length}`);
  }
} else if (command === 'review') {
  const list = Object.entries(sheets()).filter(([n]) => !rest[0] || new RegExp(rest[0]).test(n));
  const dir = join(ROOT, 'sources/cubeclysm/review'); mkdirSync(dir, { recursive: true });
  const draw = promisify(execFile);
  await Promise.all(Array.from({ length: 3 }, async () => {
    for (let next; (next = list.shift()); ) {
      const [n, ids] = next, { stdout } = await draw(process.execPath, [join(HERE, 'sheet.mjs'), join(dir, `${n}.png`), '--bound', '--angle', 'f', '--cols', '10', '--w', '190', '--h', '190', ...ids], { cwd: ROOT, timeout: 300_000 });
      console.log(n, stdout.trim());
    }
  }));
} else if (command === 'seen') {
  const [l, nums] = rest; lane(l);
  await queued('redo-state', () => { const s = state(l); s.seen = [...new Set([...s.seen, ...list(nums)])].sort(); save(l, s); });
} else if (command === 'bad' || command === 'keep') {
  const [l, ids, why = ''] = rest; lane(l); known(list(ids));
  const other = list(ids).filter((id) => laneOf(id) !== l); if (other.length) throw new Error(`in another lane: ${other.map((id) => `${id} (${laneOf(id)})`).join(', ')}`);
  await queued('redo-state', () => { const s = state(l); for (const id of list(ids)) if (command === 'bad') s.bad[id] = why; else delete s.bad[id]; save(l, s); console.log(`${Object.keys(s.bad).length} to redraw in ${l}`); });
} else if (command === 'list') {
  const [l, ...o] = rest; lane(l);
  const m = o.indexOf('--match'), match = m < 0 ? null : o.splice(m, 2)[1], count = Number(o.find((x) => /^\d+$/.test(x)) ?? 40), c = claims();
  const left = open(l).filter((id) => !c[id]).filter((id) => !match || `${id} ${byId.get(id).from} ${catalog.get(id)?.en} ${state(l).bad[id]}`.includes(match));
  console.log(`${left.length} left and not claimed${match ? ` matching ${match}` : ''}`);
  if (o.includes('--brief')) console.log(left.slice(0, count).join(',')); else print(left.slice(0, count));
} else if (command === 'info') print(known(list(rest[0])));
else if (command === 'claim' || command === 'release') {
  const who = lane(command === 'claim' ? rest[1] : rest[0]);
  await queued('redo-state', () => {
    const c = claims();
    if (command === 'release') { const some = list(rest[1]); saveClaims(Object.fromEntries(Object.entries(c).filter(([id, w]) => w !== who || (some.length && !some.includes(id))))); return; }
    const free = new Set(open(lane(rest[0]))), got = [], not = [];
    for (const id of list(rest[2])) (free.has(id) && (c[id] ?? who) === who ? got : not).push(id);
    for (const id of got) c[id] = who;
    saveClaims(c);
    console.log(`claimed ${got.length}${not.length ? `\nNOT yours (done, not marked bad, or claimed): ${not.join(',')}` : ''}`);
  });
} else if (command === 'sheet') await queued('sheet', () => console.log(node('sheet.mjs', rest)));
else if (command === 'ship') {
  const [who, given] = rest, ids = known(list(given)); lane(who);
  if (!ids.length || rest.length > 2) throw new Error('ship <who> id,id,… (commas, no spaces)');
  const c = claims(), taken = ids.filter((id) => (c[id] ?? who) !== who);
  if (taken.length) throw new Error(`claimed by another worker: ${taken.map((id) => `${id} (${c[id]})`).join(', ')}`);
  await queued('build', () => {
    console.log(node('build.mjs', ['--only', ids.join(',')]).split('\n').filter((l) => / triangles /.test(l)).map((l) => l.trim()).join('\n'));
    console.log(node('bind.mjs', ['--only', ids.join(',')]).trim());
    const now = new Map(json(join(ROOT, 'meshset.json')).models.flatMap((m) => [m.id ?? []].flat().map((id) => [id, m.source ?? ''])));
    const old = ids.filter((id) => !/\/redo-/.test(now.get(id)));
    if (old.length) console.log(`STILL THE OLD MODEL (no recipe in a redo- file?): ${old.join(',')}`);
    execFileSync('git', ['add', '--', 'meshset.json', 'models/cubeclysm/items', 'tools/cubeclysm/redo', ...globSync('tools/cubeclysm/page/redo-*.js', { cwd: ROOT })], { cwd: ROOT, stdio: 'inherit' });
  });
} else if (command === 'names') {
  const rows = [...byId.keys()].filter((id) => catalog.has(id)).sort().map((id) => { const x = catalog.get(id); return ` ${JSON.stringify(id)}: ${JSON.stringify([x.en, zh(id) || x.en, x.color, x.volume, x.longestSideDefault ? 0 : x.longestSide])},`; });
  writeFileSync(join(HERE, 'page/redo-names.js'), `// Generated from the official catalog by redo.mjs names: id → [en, zh_CN, colour, volume in ml, longest side in mm (0 = not given)].\nexport const NAMES = {\n${rows.join('\n')}\n};\n`);
  console.log(rows.length, 'names');
} else throw new Error('status | review | seen | bad | keep | list | info | claim | release | sheet | ship | names');
