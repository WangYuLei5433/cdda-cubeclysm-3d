#!/usr/bin/env node
// Limbs of the monsters that are not built on the humanoid rig (docs/standard.zh.md 2.1): each is
// one merged mesh, but it was put together from named blocks in a fixed order, so which vertices
// belong to which leg, wing, tail or head can be told from the recipe. Engines cut the mesh there
// and move the limbs; no model is changed.
//
// Writes models/cubeclysm/rigs.json, named in meshset.json as "creatureRigs":
//   { "<monster id>": { meshes: [vertices of each merged mesh, in node order], size: [x, y, z],
//       limbs: [{ kind, side, at: [x, y, z], ranges: [[mesh, first vertex, count], …], parent?, order?, splay? }] } }
// in the model's own coordinates (metres, front −Z).
//   kind    leg, arm, wing, fin, tail, head, jaw, antenna, segment, rotor, wheel, stalk (sways on its
//           root), vine (rooted at both ends: `axis`, the unit vector from `at` to its other end),
//           ground (a puddle or broken earth under it: stays flat while the body turns or falls)
//   side    −1 left (−X), 1 right, 0 middle
//   at      the joint: where it turns
//   parent  index of the limb it hangs on (a jaw or antenna on the head), else the body
//   order   legs: 0 = the front pair, 1 = the next…; segments: 0 = nearest the head
//   splay   legs that reach out sideways (insects): they swing about the upright axis
// What no limb claims is the body. A monster without limbs is left out: it moves as one piece.
//
//   node tools/cubeclysm/rigs.mjs [--only id1,id2] [--parts cache.json]
//
// `--parts`: the blocks as read from the recipes, kept in that file between runs.
import { createReadStream, existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { extname, join, normalize, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '../..');
const dir = join(root, 'models/cubeclysm/monsters');
const out = 'models/cubeclysm/rigs.json';
const arg = (name) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : null; };
const only = arg('--only')?.split(',') ?? null;
const cache = arg('--parts');
/** The meshes a creature's blocks are merged into (build.js). */
const MERGED = /^(closed_body|glazing|roof_body)$|_mesh$/;
/** A creature whose blocks were left apart: each its own mesh. */
const BLOCK = /^block_(?!fx_)/;

/** The merged meshes of a model file: vertex positions, in node order; null when it is on the humanoid rig. */
function meshesOf(id) {
  const file = readFileSync(join(dir, `${id}.glb`));
  const length = file.readUInt32LE(12);
  const gltf = JSON.parse(file.subarray(20, 20 + length).toString('utf8'));
  const bin = 20 + length + 8;
  if (gltf.nodes.some((n) => n.name === 'upper_arm.L')) return null;
  const merged = gltf.nodes.some((n) => n.mesh !== undefined && MERGED.test(n.name ?? ''));
  // Blocks turned or moved by their nodes are left as they are: one piece.
  const apart = !merged && !gltf.nodes.some((n) => n.mesh !== undefined && BLOCK.test(n.name ?? '') && (n.matrix || n.translation || n.rotation || n.scale));
  const wanted = merged ? MERGED : apart ? BLOCK : null;
  if (!wanted) return [];
  const meshes = [];
  if (!merged) meshes.blocks = [];
  const visit = (i) => {
    const node = gltf.nodes[i];
    if (node.mesh !== undefined && wanted.test(node.name ?? '')) {
      const a = gltf.accessors[gltf.meshes[node.mesh].primitives[0].attributes.POSITION];
      const v = gltf.bufferViews[a.bufferView];
      const start = bin + (v.byteOffset ?? 0) + (a.byteOffset ?? 0);
      const stride = v.byteStride ?? 12;
      const at = new Float32Array(a.count * 3);
      for (let k = 0; k < a.count; k++) for (let c = 0; c < 3; c++) at[k * 3 + c] = file.readFloatLE(start + k * stride + c * 4);
      meshes.push(at);
      if (!merged) {
        const box = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
        for (let k = 0; k < at.length; k++) { box[k % 3] = Math.min(box[k % 3], at[k]); box[3 + (k % 3)] = Math.max(box[3 + (k % 3)], at[k]); }
        meshes.blocks.push([[node.name.replace(/^block_/, ''), a.count, ...box]]);
      }
    }
    for (const c of node.children ?? []) visit(c);
  };
  for (const n of gltf.scenes[gltf.scene ?? 0].nodes) visit(n);
  return meshes;
}

/** Read the blocks of `ids` from their recipes: the build page in a few browser pages at once. */
async function readParts(ids) {
  const { chromium } = createRequire(join(root, 'package.json'))('playwright');
  const mounts = [['/vendor/', 'node_modules/three/build'], ['/three-addons/', 'node_modules/three/examples/jsm'], ['/page/', 'tools/cubeclysm/page'], ['/faces/', 'tools/cubeclysm/faces']];
  const types = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.png': 'image/png' };
  const server = createServer((req, res) => {
    const path = decodeURIComponent(req.url.split('?')[0]);
    for (const [prefix, d] of mounts) {
      if (!path.startsWith(prefix)) continue;
      const base = join(root, d), file = normalize(join(base, path.slice(prefix.length)));
      if (!file.startsWith(base) || !existsSync(file)) break;
      res.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream' });
      createReadStream(file).pipe(res);
      return;
    }
    res.writeHead(404).end();
  });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  const browser = await chromium.launch();
  const all = {};
  const PAGES = 4, BATCH = 25;
  await Promise.all(Array.from({ length: PAGES }, async (_, k) => {
    const page = await browser.newPage();
    await page.goto(`http://127.0.0.1:${server.address().port}/page/index.html`);
    await page.waitForFunction(() => typeof window.creatureParts === 'function', null, { timeout: 60000 });
    const mine = ids.filter((_, i) => i % PAGES === k);
    for (let i = 0; i < mine.length; i += BATCH) Object.assign(all, await page.evaluate((o) => window.creatureParts(o), mine.slice(i, i + BATCH)));
  }));
  await browser.close();
  server.close();
  return all;
}

const word = (w) => new RegExp(`(^|[-_ ])(${w})s?($|[-_ ])`);
const has = (re) => (b) => re.test(b.word);
/** What a block is, by its name (digits and the recipe's true / false dropped). The first that fits. */
const NOT_LIMB = /antler|armou?r(ed)?[-_ ](body|harness|plate)|handguard|handle|handlebar|spiderling|egg|tail-leg|loop|charging|cooling|(^|[-_ ])(wing-(case|bud|pad|stump|cover|sleeve)|fly-wing|slewing)|gun|cannon|foot (screw|pad|frill)|bot foot|odd leg|tibia-spine|landing|bipod|motor foot|bed leg|^table[- ]|bulbous|root (?!leg|toe)|pylon|casting|ominous|lashing|growth|limb rod|under the skin|shining|fur[- ]lash/;
/** What lies on the ground under or beside it. */
const GROUND = /^(acid|goo|slime|oil|sludge|mouth|rear)-pool$|^slime-(puddle|trail)$|^(mud|dropped-egg|earth|clod|acid-bubble|broken ground|smouldering stain|rubble)$/;
const KINDS = [
  ['jaw', /^(angular-)?lower[- ](jaw|bill|beak)|^jaw$|^gular-jaw|^jaw-(left|right)|^(rounded-|side-|spade-|left-|right-)?mandible|^dropped jaw|^beak-low|^cutter-jaw|^caliper-jaw|^gnawing-jaw|^sickle-jaw/],
  ['antenna', /(^|-)(antenna(?!( array|-mast| tail))|feeler)|barbel/],
  ['wing', /(^|[-_ ])wing(s|$|[-_ ])|sail limb|spread-primary/],
  ['tail', /tail/],
  ['fin', /^(pectoral|pelvic)-fin|^fin-bud|flipper|fin-foot/],
  ['leg', /(^|[-_ ])(leg|legs|foreleg|shin|thigh|foot|paw|hoof|toe|hock|shank|knee|haunch|grasper)($|[-_ ])/],
  ['arm', /(^|[-_ ])(arm|upper arm|forearm|finger|thumb|palm|tentacle|coxa|femur|sickle|pincer|pick-claw|shovel|digging claw|massive claw)($|[-_ ])/],
  ['rotor', /^rotor (blur|hub)|propeller/],
  ['wheel', /(^| )(drive|road|traction)? ?wheel$/],
  ['stalk', /^polyp stalk$/],
  ['vine', /^tangled vine$/],
  ['segment', /^(segment|grub-segment|pustulesegment|abdomen|body-part)$/],
  ['head', /(^|[-_ ])(head|neck|skull|face|muzzle|snout|nose)($|[-_ ])/],
];
/** Small things that go with the head when they are on it. */
const ON_HEAD = /eye|pupil|glint|(?<![a-z])ear|whisker|horn|antler|tusk|tooth|teeth|fang|beak|bill|jaw|mouth|maw|nostril|crest|comb|wattle|beard|brow|tongue|palp|forehead|cheek|mane|ruff|blaze|mask|socket|crown|bib|blue-orb|bell(?!y)|^shear$|^needle$|^spear(-barb)?$|nose|chin|glow/;
const CORE_LEG = /leg|thigh|shin|foreleg|haunch/, CORE_ARM = /arm|femur|coxa|sickle|tentacle/;
/** Legs set round a middle, one block each: a triffid's roots, a tripod. */
const ROUND = /^(root leg|leg core|faceted leg|lune leg)$/;
/** A thing on a limb, not a piece of it: hair, spines, claws. */
const TRIM = /hair|grasper|spine|spike|claw|tooth|pad|fringe|joint$|knee|screw|rim|inside|vein|rib|finger|thumb|palm|toe|scale|tuft|^bone-plate|^blister|^ooze|^blue-orb|^wound|^pustule|^sucker/;

const near = (a, b) => Math.hypot(...[0, 1, 2].map((i) => Math.max(0, a.min[i] - b.max[i], b.min[i] - a.max[i])));
const mid = (b, i) => (b.min[i] + b.max[i]) / 2;
const span = (b, i) => b.max[i] - b.min[i];
const union = (blocks) => ({ min: [0, 1, 2].map((i) => Math.min(...blocks.map((b) => b.min[i]))), max: [0, 1, 2].map((i) => Math.max(...blocks.map((b) => b.max[i]))) });
const r4 = (v) => +v.toFixed(4);

/** Share of the shorter one's extent on an axis that both have. */
const overlap = (a, b, i) => (Math.min(a.max[i], b.max[i]) - Math.max(a.min[i], b.min[i])) / Math.max(1e-6, Math.min(span(a, i), span(b, i)));

/** Put blocks together into limbs: pieces of one leg touch, end to end; hair and claws go to the nearest. */
function limbsOf(blocks, core, size) {
  const eps = size * 0.012;
  const side = (b) => (Math.abs(mid(b, 0)) < Math.max(eps, span(b, 0) * 0.15) ? 0 : Math.sign(mid(b, 0)));
  const main = blocks.filter((b) => core.test(b.word) && !TRIM.test(b.word));
  const cores = main.length ? main : blocks;
  const limbs = cores.map((b) => ({ side: side(b), blocks: [b], box: b }));
  for (let merged = true; merged;) {
    merged = false;
    for (let i = 0; i < limbs.length && !merged; i++) for (let j = i + 1; j < limbs.length && !merged; j++) {
      const a = limbs[i], b = limbs[j];
      if (a.side !== b.side && a.side && b.side) continue;
      if ([a, b].every((l) => l.blocks.some((c) => ROUND.test(c.word)))) continue;
      // End to end: they touch, and do not run beside each other (the next leg does).
      if (near(a.box, b.box) > eps || ((core === CORE_LEG || a.blocks[0].word === b.blocks[0].word) && overlap(a.box, b.box, 1) > 0.55 && overlap(a.box, b.box, 0) > 0.55 && overlap(a.box, b.box, 2) < 0.9)) continue;
      // Alike in name and size, side by side: a centipede's legs.
      if (a.blocks[0].word === b.blocks[0].word && overlap(a.box, b.box, 1) > 0.55 && [0, 1, 2].every((c) => Math.abs(span(a.box, c) - span(b.box, c)) < Math.max(span(a.box, c), span(b.box, c)) * 0.3)) continue;
      a.blocks.push(...b.blocks);
      a.box = union(a.blocks);
      a.side ||= b.side;
      limbs.splice(j, 1);
      merged = true;
    }
  }
  for (const b of blocks) {
    if (cores.includes(b)) continue;
    const s = side(b);
    let best = null, far = size * 0.12;
    for (const l of limbs) {
      if (s && l.side && s !== l.side) continue;
      // The same number in the name (leg-3, leg-3-claw) settles it between two as near.
      const d = Math.min(...l.blocks.map((c) => near(b, c))) - (b.number !== null && l.blocks.some((c) => c.number === b.number) ? eps : 0);
      if (d < far) { far = d; best = l; }
    }
    if (best) { best.blocks.push(b); b.taken = true; } else b.taken = false;
  }
  for (const b of cores) b.taken = true;
  for (const l of limbs) l.box = union(l.blocks);
  return limbs;
}

/** The mean of a limb's vertices at its end nearest the body: its joint. `end`: how far along (0 … 1) a point is. */
function jointAt(limb, meshes, end) {
  const points = [];
  for (const b of limb.blocks) {
    const at = meshes[b.mesh];
    for (let k = b.first; k < b.first + b.count; k++) points.push([at[k * 3], at[k * 3 + 1], at[k * 3 + 2]]);
  }
  const value = points.map(end);
  const low = Math.min(...value), high = Math.max(...value);
  const sum = [0, 0, 0];
  let n = 0;
  points.forEach((p, i) => { if (value[i] <= low + (high - low) * 0.12) { n++; for (let c = 0; c < 3; c++) sum[c] += p[c]; } });
  return sum.map((v) => v / n);
}

/** The limbs of one creature; null when it has none. */
export function rigOf(parts, meshes) {
  const blocks = [];
  parts.forEach((mesh, m) => {
    let first = 0;
    for (const [name, count, ...box] of mesh) {
      const low = name.toLowerCase();
      const word = low.replace(/(true|false)/g, '').replace(/[-_ .]?\d+/g, '').trim();
      blocks.push({ name: low, word, number: low.match(/\d+/)?.[0] ?? null, mesh: m, first, count, min: box.slice(0, 3), max: box.slice(3) });
      first += count;
    }
  });
  if (!blocks.length) return null;
  const all = union(blocks);
  const size = Math.max(span(all, 0), span(all, 1), span(all, 2));
  const kindOf = (b) => (GROUND.test(b.word) ? 'ground' : NOT_LIMB.test(b.word) ? null : KINDS.find(([, re]) => re.test(b.word))?.[0] ?? null);
  const by = {};
  for (const b of blocks) (by[kindOf(b) ?? 'body'] ??= []).push(b);
  const used = new Set();
  const limbs = [];
  const add = (kind, limb, at, more = {}) => {
    limb.blocks = limb.blocks.filter((b) => !used.has(b));
    if (!limb.blocks.length) return null;
    for (const b of limb.blocks) used.add(b);
    const made = { kind, side: limb.side ?? 0, at: at.map(r4), blocks: limb.blocks, box: limb.box ?? union(limb.blocks), ...more };
    limbs.push(made);
    return made;
  };
  const rest = () => blocks.filter((b) => !used.has(b));
  const trunk = union((by.body ?? []).length ? by.body : blocks);

  if (by.ground) add('ground', { blocks: by.ground }, [mid(trunk, 0), all.min[1], mid(trunk, 2)]);
  // Legs, in pairs from the front.
  if (by.leg) {
    const legs = limbsOf(by.leg, CORE_LEG, size).filter((l) => l.blocks.some((b) => !TRIM.test(b.word)) && l.blocks.length);
    // A bird has one a side, whatever its shins are made of; a short piece belongs to the leg beside it.
    const bird = by.wing && legs.length > 2 && !legs.some((l) => l.blocks.some((b) => /leg/.test(b.word)));
    const tallest = Math.max(...legs.map((l) => Math.max(span(l.box, 0), span(l.box, 1), span(l.box, 2))));
    for (let i = legs.length - 1; i >= 0; i--) {
      const l = legs[i];
      const other = legs.filter((o) => o !== l && (o.side === l.side || !l.side)).sort((a, b) => near(a.box, l.box) - near(b.box, l.box))[0];
      if (!other || !(bird || Math.max(span(l.box, 0), span(l.box, 1), span(l.box, 2)) < tallest * 0.45)) continue;
      other.blocks.push(...l.blocks);
      other.box = union(other.blocks);
      legs.splice(i, 1);
    }
    // One "foot" is a snail's sole, one "leg" a stand; thigh and foot together are a leg to hop on.
    const lone = legs.length === 1 && ['thigh', 'foot'].every((w) => legs[0].blocks.some((b) => b.word.includes(w)));
    // Two short things are no legs; a row of them is.
    if ((legs.length < 2 && !lone) || (tallest < size * 0.15 && legs.length < 4)) legs.length = 0;
    // Legs all round: each turns where it leaves the body; those to the sides swing about the
    // upright axis, those before and behind step as they are.
    if (legs.length >= 3 && legs.every((l) => l.blocks.some((b) => ROUND.test(b.word)))) {
      const hub = [0, 2].map((i) => legs.reduce((s, l) => s + mid(l.box, i), 0) / legs.length);
      const bearing = (l) => Math.atan2(mid(l.box, 2) - hub[1], mid(l.box, 0) - hub[0]);
      legs.sort((a, b) => bearing(a) - bearing(b)).forEach((l, i) => {
        l.side = Math.sign(Math.round((mid(l.box, 0) - hub[0]) / (size * 0.012))) || 1;
        // Neighbours step in turn (engines pair `order` with the side).
        add('leg', l, jointAt(l, meshes, (p) => Math.hypot(p[0] - hub[0], p[2] - hub[1])), { order: (i + (l.side > 0 ? 1 : 0)) % 2, ...(Math.abs(Math.cos(bearing(l))) > Math.SQRT1_2 ? { splay: true } : {}) });
      });
      legs.length = 0;
    }
    const splay = legs.length >= 5 || legs.filter((l) => span(l.box, 0) > span(l.box, 1)).length > legs.length / 2;
    for (const s of [-1, 0, 1]) {
      legs.filter((l) => l.side === s).sort((a, b) => mid(a.box, 2) - mid(b.box, 2)).forEach((l, order) => {
        const at = jointAt(l, meshes, splay ? (p) => Math.abs(p[0]) : (p) => -p[1]);
        add('leg', l, at, { order, ...(splay ? { splay: true } : {}) });
      });
    }
  }
  if (by.arm) for (const l of limbsOf(by.arm, CORE_ARM, size)) {
    // Its joint: the end nearest the middle of the body.
    const c = [mid(trunk, 0), mid(trunk, 1), mid(trunk, 2)];
    add('arm', l, jointAt(l, meshes, (p) => Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2])));
  }
  if (by.wing) {
    const pairs = [];
    for (const s of [-1, 1]) {
      const mine = by.wing.filter((b) => Math.sign(mid(b, 0)) === s);
      const named = (re) => mine.filter((b) => re.test(b.word));
      const hind = named(/hind-wing|under-wing/);
      const front = mine.filter((b) => !hind.includes(b));
      if (front.length) pairs.push({ side: s, blocks: front, order: 0 });
      if (hind.length) pairs.push({ side: s, blocks: hind, order: 1 });
    }
    for (const w of pairs) {
      const box = union(w.blocks);
      add('wing', { side: w.side, blocks: w.blocks, box }, jointAt(w, meshes, (p) => Math.abs(p[0])), { order: w.order, ...(/folded|crossed|rolled|bound|pasted|crumpled/.test(w.blocks[0].word) ? { folded: true } : {}) });
    }
  }
  if (by.fin) for (const b of by.fin) add('fin', { side: Math.sign(mid(b, 0)), blocks: [b] }, jointAt({ blocks: [b] }, meshes, (p) => Math.abs(p[0])));

  // The head with its neck and what sits on them.
  let head = null;
  const skulls = (by.head ?? []).filter((b) => !/neck/.test(b.word));
  // On wheels, a "face" or "sight head" is a panel or a scope.
  if (skulls.length && !by.wheel) {
    const box = union(by.head);
    // Two heads side by side go as one; a "head" as big as the whole is the body.
    if (Math.max(span(box, 0), span(box, 1), span(box, 2)) < size * 0.8) {
      const reach = size * 0.03 + Math.max(span(box, 0), span(box, 1), span(box, 2)) * 0.15;
      const mine = [...by.head, ...rest().filter((b) => !by.head.includes(b) && kindOf(b) !== 'jaw' && kindOf(b) !== 'antenna' && ON_HEAD.test(b.word) && near(b, box) < reach && Math.max(span(b, 0), span(b, 1), span(b, 2)) < size * 0.6)];
      // Antlers: beam, then palm, then tines, each on the one before.
      for (let more = true; more;) {
        const next = rest().filter((b) => !mine.includes(b) && /antler|horn|(?<![a-z])ear|tusk|tooth|beak|tongue/.test(b.word) && mine.some((m) => near(b, m) < size * 0.004));
        mine.push(...next);
        more = next.length > 0;
      }
      const c = [mid(trunk, 0), mid(trunk, 1), mid(trunk, 2)];
      const neck = by.head.filter((b) => /neck/.test(b.word));
      head = add('head', { side: 0, blocks: mine, box }, jointAt({ blocks: neck.length ? neck : skulls }, meshes, (p) => Math.hypot((p[0] - c[0]) * 0.3, p[1] - c[1], p[2] - c[2])));
    }
  }
  if (by.jaw) {
    const hang = by.jaw.filter((b) => mid(b, 2) < mid(trunk, 2) || head);
    const jaw = (side, mine) => add('jaw', { side, blocks: mine }, jointAt({ blocks: mine }, meshes, (p) => -p[2]), head ? { on: head } : {});
    // A lower jaw drops, even in a head held to one side (each head has its own); mandibles are a pair.
    const lower = hang.filter((b) => /^(lower|dropped)[- ]/.test(b.word)), heads = [];
    for (const b of lower) {
      const g = heads.find((o) => o.some((c) => near(b, c) < size * 0.012));
      if (g) g.push(b); else heads.push([b]);
    }
    for (const g of heads) jaw(0, g);
    for (const s of [-1, 0, 1]) {
      const mine = hang.filter((b) => !lower.includes(b) && (Math.abs(mid(b, 0)) < size * 0.01 ? 0 : Math.sign(mid(b, 0))) === s);
      if (mine.length) jaw(s, mine);
    }
  }
  if (by.antenna) for (const s of [-1, 0, 1]) {
    const mine = by.antenna.filter((b) => Math.sign(Math.round(mid(b, 0) / (size * 0.01))) === s);
    if (mine.length && mine.length < 40) add('antenna', { side: s, blocks: mine }, jointAt({ blocks: mine }, meshes, (p) => (head ? Math.hypot(p[0] - mid(head.box, 0), p[1] - mid(head.box, 1), p[2] - mid(head.box, 2)) : Math.hypot(p[0] - mid(trunk, 0), p[1] - mid(trunk, 1), p[2] - mid(trunk, 2)))), head ? { on: head } : {});
  }
  if (by.tail) {
    const box = union(by.tail);
    // Behind, or raised over the back (a scorpion's).
    if (mid(box, 2) > mid(all, 2)) {
      const c = [mid(trunk, 0), mid(trunk, 1), mid(trunk, 2)];
      add('tail', { side: 0, blocks: by.tail, box }, jointAt({ blocks: by.tail }, meshes, (p) => Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2])));
    }
  }
  // A long body in rings, each its own piece.
  if ((by.segment ?? []).length >= 4) {
    const rings = by.segment.filter((b) => !used.has(b)).sort((a, b) => mid(a, 2) - mid(b, 2));
    if (span(union(rings), 2) > size * 0.35) rings.forEach((b, order) => add('segment', { side: 0, blocks: [b] }, [mid(b, 0), mid(b, 1), b.min[2]], { order }));
  }
  (by.stalk ?? []).forEach((b, order) => {
    const c = [mid(trunk, 0), mid(trunk, 1), mid(trunk, 2)];
    // The mouth at its tip was drawn right after it.
    const tip = [];
    for (const n of blocks.slice(blocks.indexOf(b) + 1)) { if (!/^(lip|throat|polyp cilia)/.test(n.word) || near(n, b) > size * 0.01) break; tip.push(n); }
    add('stalk', { side: 0, blocks: [b, ...tip] }, jointAt({ blocks: [b] }, meshes, (p) => Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2])), { order });
  });
  (by.vine ?? []).forEach((b, order) => {
    // Lofted from one end to the other: its first and last vertices are its ends.
    const end = (from) => [0, 1, 2].map((c) => { let s = 0; for (let k = 0; k < 6; k++) s += meshes[b.mesh][(from + k) * 3 + c]; return s / 6; });
    const a = end(b.first), z = end(b.first + b.count - 6), l = Math.hypot(...a.map((v, c) => z[c] - v));
    add('vine', { side: 0, blocks: [b] }, a, { order, axis: a.map((v, c) => r4((z[c] - v) / l)) });
  });
  for (const kind of ['rotor', 'wheel']) {
    if (!by[kind]) continue;
    const groups = [];
    for (const b of by[kind]) {
      const g = groups.find((o) => Math.hypot(mid(o.box, 0) - mid(b, 0), mid(o.box, 1) - mid(b, 1), mid(o.box, 2) - mid(b, 2)) < size * 0.05);
      if (g) { g.blocks.push(b); g.box = union(g.blocks); } else groups.push({ blocks: [b], box: b });
    }
    for (const g of groups) add(kind, { side: Math.sign(mid(g.box, 0)), blocks: g.blocks, box: g.box }, [mid(g.box, 0), mid(g.box, 1), mid(g.box, 2)]);
  }
  // What has no limb's name but is out on one (a strut between hip and foot, a buckle) goes with it.
  const hull = [...(by.body ?? [])].sort((a, b) => span(b, 0) * span(b, 1) * span(b, 2) - span(a, 0) * span(a, 1) * span(a, 2))[0];
  if (hull) for (const l of limbs) {
    if (l.kind !== 'leg' && l.kind !== 'arm') continue;
    for (const b of rest()) {
      const inside = [0, 1, 2].every((i) => b.min[i] >= l.box.min[i] - size * 0.01 && b.max[i] <= l.box.max[i] + size * 0.01);
      const onHull = [0, 1, 2].every((i) => mid(b, i) > hull.min[i] && mid(b, i) < hull.max[i]);
      if (inside && !onHull && l.blocks.some((c) => near(b, c) < size * 0.012)) { l.blocks.push(b); used.add(b); }
    }
  }
  // What touches a limb and nothing of the body (a claw, the tip of an antler) goes with that limb;
  // what lies on the ground (a puddle) stays.
  if (hull && limbs.length) {
    const left = rest().filter((b) => b.max[1] - all.min[1] > size * 0.03 || /claw|toe|nail|digit|talon/.test(b.word)), bulk = (b) => span(b, 0) * span(b, 1) * span(b, 2);
    const body = new Set(rest().filter((b) => bulk(b) > bulk(hull) * 0.12)), touch = size * 0.004;
    for (let more = true; more;) {
      const next = left.filter((b) => !body.has(b) && [...body].some((c) => near(b, c) <= touch * 2));
      for (const b of next) body.add(b);
      more = next.length > 0;
    }
    for (let more = true; more;) {
      more = false;
      for (const b of left) {
        if (used.has(b) || body.has(b)) continue;
        const [l, d] = limbs.map((o) => [o, Math.min(...o.blocks.map((c) => near(b, c))) + (o.kind === 'ground' ? touch * 0.01 : 0)]).sort((p, q) => p[1] - q[1])[0];
        if (d <= touch) { l.blocks.push(b); used.add(b); more = true; }
      }
    }
  }
  if (!limbs.length) return null;
  const made = limbs.map((l) => {
    const ranges = [];
    for (const b of [...l.blocks].sort((a, c) => a.mesh - c.mesh || a.first - c.first)) {
      const last = ranges.at(-1);
      if (last && last[0] === b.mesh && last[1] + last[2] === b.first) last[2] += b.count;
      else ranges.push([b.mesh, b.first, b.count]);
    }
    return { kind: l.kind, side: l.side, at: l.at, ranges, ...(l.on ? { parent: limbs.indexOf(l.on) } : {}), ...(l.order !== undefined ? { order: l.order } : {}), ...(l.splay ? { splay: true } : {}), ...(l.folded ? { folded: true } : {}), ...(l.axis ? { axis: l.axis } : {}) };
  });
  return { meshes: meshes.map((m) => m.length / 3), size: [0, 1, 2].map((i) => r4(span(all, i))), limbs: made };
}

if (process.argv[1] && resolve(process.argv[1]) === import.meta.filename) {
  const ids = readdirSync(dir).filter((f) => f.endsWith('.glb')).map((f) => f.slice(0, -4)).filter((id) => !only || only.includes(id));
  const meshes = new Map(ids.map((id) => [id, meshesOf(id)]).filter(([, m]) => m?.length));
  const parts = cache && existsSync(cache) ? JSON.parse(readFileSync(cache, 'utf8')) : {};
  const missing = [...meshes.keys()].filter((id) => !parts[id]?.meshes.length && !meshes.get(id).blocks);
  if (missing.length) Object.assign(parts, await readParts(missing));
  if (cache) writeFileSync(cache, JSON.stringify(parts));
  const rigs = only && existsSync(join(root, out)) ? JSON.parse(readFileSync(join(root, out), 'utf8')) : {};
  let whole = 0;
  const wrong = [];
  for (const [id, mesh] of meshes) {
    delete rigs[id];
    if (mesh.blocks) parts[id] = { meshes: mesh.blocks };
    const want = parts[id]?.meshes.map((m) => m.reduce((n, b) => n + b[1], 0)) ?? [];
    // The recipe changed since the model was built: its ranges would cut in the wrong places.
    if (want.join() !== mesh.map((m) => m.length / 3).join()) { wrong.push(id); continue; }
    const rig = rigOf(parts[id].meshes, mesh);
    if (rig) rigs[id] = rig; else whole++;
  }
  const lines = Object.keys(rigs).sort().map((id) => `${JSON.stringify(id)}:${JSON.stringify(rigs[id])}`);
  writeFileSync(join(root, out), `{\n${lines.join(',\n')}\n}\n`);
  const setFile = join(root, 'meshset.json');
  const text = readFileSync(setFile, 'utf8');
  if (!text.includes('"creatureRigs"')) writeFileSync(setFile, text.replace(/("itemGrips":\s*"[^"]*",)(\s*)/, `$1$2"creatureRigs": "${out}",$2`));
  console.log(`${Object.keys(rigs).length} rigs, ${whole} in one piece${wrong.length ? `, ${wrong.length} to rebuild first: ${wrong.join(', ')}` : ''}`);
}
