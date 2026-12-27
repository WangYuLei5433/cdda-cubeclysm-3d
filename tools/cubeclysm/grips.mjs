#!/usr/bin/env node
// Grip points of the item models (docs/standard.zh.md 2.1, handheld): where a hand holds each
// item and which way its far end points, for engines that put the item in a character's hand.
// Derived from the model's blocks, then corrected by hand where the derivation is wrong:
//
//  - small items (no side over SMALL metres): held in the middle;
//  - longer ones: along their longest axis. The handle end is the one their blocks' names put
//    it at (grip, handle, haft, hilt, stock, pommel… on one side; blade, barrel, head, lens,
//    tip… on the other), else the thinner end (a bat's grip, an axe's haft). The hand holds a
//    block named "grip" by its middle, else a hand's width in from the handle end; the far end
//    is the tip. A guess from thickness alone with both ends about as thick is marked `check`
//    for a look in the studio.
//  - a model with an empty node named "grip_point" (the guns) says itself where it is held; its
//    far end is -z;
//  - a bow (a block named "string") is held by its grip, limbs up; `string` is where its string is
//    drawn, level with the grip;
//  - longer items also say where the other hand goes when both hold it (`at2`): further along
//    the handle or haft, under a gun's forend, or on what is left of a sword's short grip;
//  - tools/cubeclysm/grip-overrides.json: { "<item id>": { at, tip } } replaces a guess.
//
// Writes models/cubeclysm/grips.json ({ "<item id>": { at: [x,y,z], tip: [x,y,z], len, at2?,
// string?, check?, small? } } in the model's own coordinates: metres, as it lies on the ground) and names it in
// meshset.json as "itemGrips".
//
//   node tools/cubeclysm/grips.mjs
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '../..');
const THREE = await import(join(root, 'node_modules/three/build/three.module.js'));
const itemsDir = join(root, 'models/cubeclysm/items');
const out = 'models/cubeclysm/grips.json';
const overridesFile = join(import.meta.dirname, 'grip-overrides.json');

/** Longest side (m) up to which an item is held by its middle. */
const SMALL = 0.14;
/** Thickness ratio of the two ends under which the handle end is a guess. */
const SURE = 1.3;
const SAMPLES = 20;
/** Shortest item both hands can take (m), and how far apart they are on a long one. */
const LONG = 0.35, APART = 0.28, POLE_APART = 0.4;

/** Block names that mark the end a hand holds, and the far end. */
const HANDLE = /grip|handle|haft|hilt|stock|pommel|butt|helve|heel/i;
const TIP = /blade|barrel|muzzle|bore|head|lens|tip|edge|point|spike|bayonet|prong|tine|nozzle|bit\b/i;
/** A block that is the hand's grip itself (a knife's grip, a pistol's grip), not a cap or band on it. */
const GRIP = /(^|[ _-])grip($|[ _-])/i;
const NOT_GRIP = /butt|band|cap|tape/i;

/** Blocks a hand can go along. */
const HAFT = /grip|handle|haft|hilt|shaft|pole|staff|stick|helve|tiller/i;

/** World-space boxes of a .glb's meshes (fx_ particles left out), with their block names; `held`: its grip_point. */
function boxes(file) {
  const buf = readFileSync(file);
  const len = buf.readUInt32LE(12);
  const gltf = JSON.parse(buf.subarray(20, 20 + len).toString('utf8'));
  const list = [];
  const local = (n) => {
    const m = new THREE.Matrix4();
    if (n.matrix) return m.fromArray(n.matrix);
    return m.compose(new THREE.Vector3(...(n.translation ?? [0, 0, 0])), new THREE.Quaternion(...(n.rotation ?? [0, 0, 0, 1])), new THREE.Vector3(...(n.scale ?? [1, 1, 1])));
  };
  const visit = (i, parent) => {
    const node = gltf.nodes[i];
    if (/^fx_/.test(node.name ?? '')) return;
    const world = parent.clone().multiply(local(node));
    if (node.name === 'grip_point') list.held = new THREE.Vector3().setFromMatrixPosition(world);
    if (node.mesh !== undefined) {
      for (const p of gltf.meshes[node.mesh].primitives) {
        const a = gltf.accessors[p.attributes.POSITION];
        if (a.min && a.max) list.push({ box: new THREE.Box3(new THREE.Vector3(...a.min), new THREE.Vector3(...a.max)).applyMatrix4(world), name: (node.name ?? '').replace(/^block_/, '') });
      }
    }
    for (const c of node.children ?? []) visit(c, world);
  };
  for (const r of gltf.scenes[gltf.scene ?? 0].nodes) visit(r, new THREE.Matrix4());
  return list;
}

const AXES = ['x', 'y', 'z'];
const r3 = (v) => +v.toFixed(3);

/** The grip of one model from its blocks ({ box, name }). */
export function grip(blocks) {
  const list = blocks.map((b) => b.box);
  const all = new THREE.Box3();
  for (const b of list) all.union(b);
  const size = all.getSize(new THREE.Vector3());
  const center = all.getCenter(new THREE.Vector3());
  const a = AXES.reduce((best, k) => (size[k] > size[best] ? k : best), 'x');
  const len = size[a];
  if (blocks.held) {
    // The forend: ahead of the grip, inside the gun (the other hand holds it from below).
    const at = blocks.held;
    const d = Math.min(0.32, (at.z - all.min.z) * 0.55);
    return { at: at.toArray().map(r3), tip: [0, 0, -1], ...(len >= LONG && d > 0.1 ? { at2: [at.x, at.y, at.z - d].map(r3) } : {}), len: r3(len) };
  }
  const riser = blocks.find((b) => b.name === 'grip'), strings = blocks.filter((b) => b.name === 'string');
  if (riser && strings.length && blocks.some((b) => /^limb/.test(b.name))) {
    const at = riser.box.getCenter(new THREE.Vector3());
    const string = strings.reduce((u, b) => u.union(b.box), new THREE.Box3()).getCenter(new THREE.Vector3());
    string[a] = at[a];
    const up = new THREE.Vector3();
    up[a] = 1;
    return { at: at.toArray().map(r3), tip: up.toArray(), string: string.toArray().map(r3), len: r3(len) };
  }
  const tip = new THREE.Vector3();
  tip[a] = 1;
  // Which end the names say is the handle: +1 the max end, −1 the min end, 0 they do not say.
  const mid = (all.min[a] + all.max[a]) / 2;
  const side = (re, not) => {
    const hits = blocks.filter((b) => re.test(b.name) && !(not && not.test(b.name)));
    if (!hits.length) return 0;
    const at = hits.reduce((sum, b) => sum + (b.box.min[a] + b.box.max[a]) / 2, 0) / hits.length;
    return Math.abs(at - mid) < len * 0.05 ? 0 : Math.sign(at - mid);
  };
  const named = Math.sign(side(HANDLE, TIP) - side(TIP, HANDLE));
  if (len <= SMALL) {
    if (named) tip[a] = -named;
    return { at: center.toArray().map(r3), tip: tip.toArray(), len: r3(len), small: true };
  }
  // Cross-section (area across the long axis) of the blocks that cover a point along it.
  const [u, v] = AXES.filter((k) => k !== a);
  const section = (s) => {
    const cut = new THREE.Box3();
    for (const b of list) if (b.min[a] <= s && b.max[a] >= s) cut.union(b);
    return cut.isEmpty() ? { area: 0, center: null } : { area: (cut.max[u] - cut.min[u]) * (cut.max[v] - cut.min[v]), center: cut.getCenter(new THREE.Vector3()) };
  };
  const at = (k) => all.min[a] + len * k;
  const end = (from, to) => {
    let sum = 0;
    for (let i = 0; i < SAMPLES / 4; i++) sum += section(at(from + ((to - from) * (i + 0.5)) / (SAMPLES / 4))).area;
    return sum;
  };
  const low = end(0, 0.25), high = end(1, 0.75);
  // The handle: where the names put it, else the thinner end; the tip points away from it.
  const handleAtMin = named ? named < 0 : low <= high;
  const ratio = Math.max(low, high) / Math.max(1e-9, Math.min(low, high));
  const inset = Math.min(0.12, Math.max(0.05, len * 0.1));
  // A block that is the grip itself: held by its middle; else a hand's width in from the end.
  const grips = blocks.filter((b) => GRIP.test(b.name) && !NOT_GRIP.test(b.name));
  const gripAt = grips.length ? grips.reduce((sum, b) => sum + (b.box.min[a] + b.box.max[a]) / 2, 0) / grips.length : null;
  const s = gripAt ?? (handleAtMin ? all.min[a] + inset : all.max[a] - inset);
  const cut = section(s).center ?? center;
  const point = cut.clone();
  point[a] = s;
  tip[a] = handleAtMin ? 1 : -1;
  // The other hand: on towards the far end as the handle or haft allows, else behind the first.
  let at2 = null;
  if (len >= LONG) {
    const dir = tip[a], zone = new THREE.Box3();
    for (const b of blocks) if (HAFT.test(b.name) && !TIP.test(b.name)) zone.union(b.box);
    const ahead = zone.isEmpty() ? len * 0.45 : (dir > 0 ? zone.max[a] - s : s - zone.min[a]) - 0.05;
    const behind = zone.isEmpty() ? 0 : (dir > 0 ? s - zone.min[a] : zone.max[a] - s) - 0.03;
    const d = ahead >= 0.12 ? Math.min(ahead, len > 1.2 ? POLE_APART : APART) : behind >= 0.08 ? -behind : 0.1;
    at2 = point.clone();
    at2[a] = s + dir * d;
    const c = section(at2[a]).center;
    // Along the same haft: a bent one is followed, a wide head beside it is not.
    if (c && c.distanceTo(at2) < 0.06) at2.copy(c);
  }
  return { at: point.toArray().map(r3), tip: tip.toArray(), ...(at2 ? { at2: at2.toArray().map(r3) } : {}), len: r3(len), ...(!named && ratio < SURE ? { check: true } : {}) };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const overrides = existsSync(overridesFile) ? JSON.parse(readFileSync(overridesFile, 'utf8')) : {};
  const grips = {};
  const setPath = join(root, 'meshset.json');
  const text = readFileSync(setPath, 'utf8');
  const itemFiles = new Map(JSON.parse(text).models
    .filter((entry) => entry.file?.startsWith('models/cubeclysm/items/'))
    .map((entry) => [basename(entry.file, '.glb'), [entry.id ?? []].flat()]));
  for (const name of readdirSync(itemsDir).filter((f) => f.endsWith('.glb')).sort()) {
    const fileId = basename(name, '.glb');
    const blocks = boxes(join(itemsDir, name));
    if (!blocks.length) continue;
    const derived = grip(blocks);
    const ids = itemFiles.get(fileId);
    for (const id of ids?.length ? ids : [fileId]) {
      grips[id] = overrides[id] ? { ...derived, ...overrides[id], check: undefined, override: true } : derived;
    }
  }
  const ordered = Object.fromEntries(Object.keys(grips).sort().map((id) => [id, grips[id]]));
  writeFileSync(join(root, out), `${JSON.stringify(ordered)}\n`);
  // Name the file in the set (a small edit of its head, so a concurrent bind's entries stay).
  if (!/"itemGrips":/.test(text)) writeFileSync(setPath, text.replace(/\n  "models": \[/, `\n  "itemGrips": "${out}",\n  "models": [`));
  const checks = Object.values(grips).filter((entry) => entry.check).length;
  console.log(`${Object.keys(grips).length} grips → ${out} (${checks} to check)`);
}
