// Monsters on the humanoid rig whose shape is no person's (a ball of flesh, a heap of corpses, a
// robot, a man grown into a spider): the block model's own rig and pose, every block rounded off
// and painted by its old texture.
import * as THREE from 'three';

import { softened } from './parts.mjs';

const HAZE = /^(block_)?fx_(puff|smoke|haze)/, HARD = /blade|spike|claw|fang|tooth|tusk|nail|drill|saw|visor|lens|light|lamp|strap|stripe|bolt|leg-|tip/i;

/** `tools`: { material, coloured, small } of model.mjs; `flesh`: rounded to eggs rather than boxes. */
export function softModel(recipe, old, { materials, coloured, small }) {
  const root = new THREE.Group(), made = [], material = materials(), flesh = !recipe.gear?.includes('workerRobot');
  root.name = 'root';
  let triangles = 0;
  const fx = new Set((old.clips[0]?.tracks ?? []).map((t) => t.node));
  const visit = (n, parent, matrix) => {
    const here = new THREE.Matrix4().compose(new THREE.Vector3(...n.p), new THREE.Quaternion(...n.q), new THREE.Vector3(...n.s));
    // A node that is neither a joint nor moved goes into the one above it.
    const keep = !parent || fx.has(n.i) || /^fx_/.test(n.name) || (!n.prims && n.name && n.name !== 'root');
    let node = parent, m = matrix.clone().multiply(here);
    if (n.name === 'root' && !parent) { node = { group: root, bins: new Map() }; made.push(node); here.decompose(root.position, root.quaternion, root.scale); m = new THREE.Matrix4(); }
    else if (keep) { const group = new THREE.Group(); group.name = n.name; m.decompose(group.position, group.quaternion, group.scale); (parent?.group ?? root).add(group); node = { group, bins: new Map() }; made.push(node); m = new THREE.Matrix4(); if (n.i !== undefined) byNode.set(n.i, group); }
    for (const prim of n.prims ?? []) {
      const kind = HAZE.test(n.name) && prim.material.kind === 'plain' ? 'haze' : prim.material.kind, name = n.name.replace(/^block_/, ''), size = new THREE.Box3().setFromPoints(prim.position.map((v) => new THREE.Vector3(...v))).getSize(new THREE.Vector3());
      const big = Math.min(size.x, size.y, size.z) > 0.05, face = /head|face/.test(name) || (big && flesh), hard = HARD.test(name);
      const { tris, colors, crease } = softened(prim, hard ? 0.2 : flesh ? 0.5 : 0.24, face ? 0.02 : 0.05, hard ? 0 : /drip|puff|orb/.test(name) ? 1 : flesh && big ? (/ball/.test(name) ? 0.85 : 0.55) : 0, 30);
      const geometry = coloured(tris, colors, crease);
      geometry.deleteAttribute('uv');
      geometry.applyMatrix4(m);
      const surface = kind === 'plain' ? 'skin' : kind, list = node.bins.get(surface) ?? [];
      list.push(geometry);
      node.bins.set(surface, list);
    }
    for (const c of n.children) visit(old.nodes[c], node, m);
  }, byNode = new Map();
  for (const n of old.nodes) if (n.parent < 0) visit(n, null, new THREE.Matrix4());
  for (const { group, bins } of made) for (const [surface, list] of bins) {
    const geometry = small(joined(list));
    triangles += geometry.index.count / 3;
    const mesh = new THREE.Mesh(geometry, material(surface));
    mesh.name = `block_${group.name}-${surface}`;
    group.add(mesh);
  }
  const tracks = (old.clips[0]?.tracks ?? []).flatMap((t) => {
    const node = byNode.get(t.node), values = t.values.flat();
    if (!node) return [];
    return [t.path === 'rotation' ? new THREE.QuaternionKeyframeTrack(`${node.uuid}.quaternion`, t.times, values) : new THREE.VectorKeyframeTrack(`${node.uuid}.${t.path === 'scale' ? 'scale' : 'position'}`, t.times, values)];
  });
  return { root, clips: tracks.length ? [new THREE.AnimationClip('FX', -1, tracks)] : [], triangles, parts: made.length };
}

function joined(list) {
  const out = new THREE.BufferGeometry();
  for (const name of ['position', 'normal', 'color']) {
    const arrays = list.map((g) => (g.index ? g.toNonIndexed() : g).attributes[name].array), all = new Float32Array(arrays.reduce((s, a) => s + a.length, 0));
    let at = 0;
    for (const a of arrays) { all.set(a, at); at += a.length; }
    out.setAttribute(name, new THREE.BufferAttribute(all, 3));
  }
  return out;
}
