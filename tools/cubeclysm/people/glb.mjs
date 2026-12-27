// Reads a block model back (build.mjs's GLBs): its nodes with their places, its blocks with
// positions, texture places and the atlas they are painted from, and its FX clip.
import { readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import * as THREE from 'three';

/** An 8-bit PNG as RGBA. */
export function png(buf) {
  let at = 8, w = 0, h = 0, type = 0, plte = null, trns = null;
  const data = [];
  while (at < buf.length) {
    const len = buf.readUInt32BE(at), kind = buf.toString('latin1', at + 4, at + 8), body = buf.subarray(at + 8, at + 8 + len);
    if (kind === 'IHDR') { w = body.readUInt32BE(0); h = body.readUInt32BE(4); type = body[9]; if (body[8] !== 8 || body[12]) return null; }
    else if (kind === 'PLTE') plte = body; else if (kind === 'tRNS') trns = body; else if (kind === 'IDAT') data.push(body);
    if (kind === 'IEND') break;
    at += 12 + len;
  }
  const n = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[type], raw = inflateSync(Buffer.concat(data)), line = w * n, px = new Uint8Array(line * h), rgba = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (line + 1)];
    for (let x = 0; x < line; x++) {
      const a = x >= n ? px[y * line + x - n] : 0, b = y ? px[(y - 1) * line + x] : 0, c = x >= n && y ? px[(y - 1) * line + x - n] : 0, p = a + b - c;
      const paeth = Math.abs(p - a) <= Math.abs(p - b) && Math.abs(p - a) <= Math.abs(p - c) ? a : Math.abs(p - b) <= Math.abs(p - c) ? b : c;
      px[y * line + x] = raw[y * (line + 1) + 1 + x] + [0, a, b, (a + b) >> 1, paeth][f];
    }
  }
  for (let i = 0; i < w * h; i++) {
    const s = i * n, c = type === 3 ? [plte[px[i] * 3], plte[px[i] * 3 + 1], plte[px[i] * 3 + 2], trns?.[px[i]] ?? 255] : n >= 3 ? [px[s], px[s + 1], px[s + 2], n === 4 ? px[s + 3] : 255] : [px[s], px[s], px[s], 255];
    rgba.set(c, i * 4);
  }
  return { w, h, rgba };
}

export function readModel(file) {
  const buf = readFileSync(file), len = buf.readUInt32LE(12), g = JSON.parse(buf.subarray(20, 20 + len).toString('utf8')), bin = buf.subarray(28 + len);
  const images = (g.images ?? []).map((i) => { const v = g.bufferViews[i.bufferView]; return png(bin.subarray(v.byteOffset ?? 0, (v.byteOffset ?? 0) + v.byteLength)); });
  const accessor = (i) => {
    const a = g.accessors[i], v = g.bufferViews[a.bufferView], n = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[a.type], size = { 5121: 1, 5123: 2, 5125: 4, 5126: 4 }[a.componentType], step = v.byteStride ?? n * size, at = (v.byteOffset ?? 0) + (a.byteOffset ?? 0);
    const get = { 5121: 'readUInt8', 5123: 'readUInt16LE', 5125: 'readUInt32LE', 5126: 'readFloatLE' }[a.componentType], q = a.normalized ? { 5121: 255, 5123: 65535 }[a.componentType] : 1;
    return Array.from({ length: a.count }, (_, k) => Array.from({ length: n }, (_, c) => bin[get](at + k * step + c * size) / q));
  };
  const surface = (m) => {
    const p = m.pbrMetallicRoughness ?? {}, tex = p.baseColorTexture;
    return { image: tex ? images[g.textures[tex.index].source] : null, factor: p.baseColorFactor ?? [1, 1, 1, 1], kind: m.alphaMode === 'BLEND' ? ((p.roughnessFactor ?? 1) < 0.5 ? 'clear' : 'haze') : m.emissiveFactor ? 'glow' : (p.metallicFactor ?? 0) > 0.2 ? 'metal' : 'plain' };
  };
  const materials = (g.materials ?? []).map(surface);
  const place = (n) => { if (!n.matrix) return { p: n.translation ?? [0, 0, 0], q: n.rotation ?? [0, 0, 0, 1], s: n.scale ?? [1, 1, 1] }; const p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(); new THREE.Matrix4().fromArray(n.matrix).decompose(p, q, s); return { p: p.toArray(), q: q.toArray(), s: s.toArray() }; };
  const nodes = g.nodes.map((n, i) => ({ i, name: n.name ?? '', ...place(n), children: n.children ?? [], parent: -1, prims: n.mesh === undefined ? null : g.meshes[n.mesh].primitives.map((p) => ({
    position: accessor(p.attributes.POSITION), uv: p.attributes.TEXCOORD_0 === undefined ? null : accessor(p.attributes.TEXCOORD_0), index: p.indices === undefined ? null : accessor(p.indices).map((v) => v[0]), material: materials[p.material] ?? { image: null, factor: [1, 1, 1, 1], kind: 'plain' },
  })) }));
  for (const n of nodes) for (const c of n.children) nodes[c].parent = n.i;
  const clips = (g.animations ?? []).map((a) => ({ name: a.name, tracks: a.channels.map((c) => ({ node: c.target.node, path: c.target.path, times: accessor(a.samplers[c.sampler].input).map((v) => v[0]), values: accessor(a.samplers[c.sampler].output) })) }));
  return { nodes, clips };
}
