// From loose triangles to the meshes that are written out: shared vertices, few bits, few
// triangles, and the library's materials by surface.
import { MeshoptSimplifier } from 'meshoptimizer';
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

await MeshoptSimplifier.ready;
MeshoptSimplifier.useExperimentalFeatures = true;

const clamp = THREE.MathUtils.clamp;

/** Fewer triangles where the surface is flat and of one colour; hordes are drawn from these. */
function lighter(geometry, keep, { share = 0.3, error = 0.0035 } = {}) {
  const { position, normal, color } = geometry.attributes, n = position.count, index = Uint32Array.from(geometry.index.array), traits = new Float32Array(n * 6), lock = keep && new Uint8Array(n);
  if (index.length < 300) return geometry;
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { traits[i * 6 + k] = normal.getComponent(i, k); traits[i * 6 + 3 + k] = Math.sqrt(color.getComponent(i, k)); }
  if (lock) for (let i = 0; i < n; i++) lock[i] = keep(position.getX(i), position.getY(i), position.getZ(i), geometry.attributes.skinIndex.getX(i)) ? 1 : 0;
  const [kept] = MeshoptSimplifier.simplifyWithAttributes(index, position.array, 3, traits, 6, [0.35, 0.35, 0.35, 0.8, 0.8, 0.8], lock ?? null, Math.floor((index.length * share) / 3) * 3, error, ['ErrorAbsolute']);
  // Only the vertices still used.
  const place = new Map(), list = Uint16Array.from(kept, (i) => { let at = place.get(i); if (at === undefined) place.set(i, (at = place.size)); return at; }), old = [...place.keys()], out = new THREE.BufferGeometry();
  for (const [name, a] of Object.entries(geometry.attributes)) { const array = new a.array.constructor(old.length * a.itemSize); old.forEach((from, at) => { for (let k = 0; k < a.itemSize; k++) array[at * a.itemSize + k] = a.array[from * a.itemSize + k]; }); out.setAttribute(name, new THREE.BufferAttribute(array, a.itemSize, a.normalized)); }
  return out.setIndex(new THREE.BufferAttribute(list, 1));
}

/** Shared vertices; normals, colours, weights and texture places in fewer bits (KHR_mesh_quantization; `uv` in eighths). */
export function small(geometry, uv = null, keep = undefined, less = undefined) {
  const out = new THREE.BufferGeometry(), { position, normal, color, skinIndex, skinWeight } = geometry.attributes, n = position.count;
  out.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(position.array, (v) => Math.round(v * 5e4) / 5e4), 3));
  out.setAttribute('normal', new THREE.BufferAttribute(Int8Array.from(normal.array, (v) => Math.round(v * 127)), 3, true));
  const c = new Uint16Array(n * 4);
  for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) c[i * 4 + k] = Math.round(clamp(color.getComponent(i, k), 0, 1) * 65535); c[i * 4 + 3] = 65535; }
  out.setAttribute('color', new THREE.BufferAttribute(c, 4, true));
  if (uv) out.setAttribute('uv', new THREE.BufferAttribute(Int16Array.from(uv.array, (v) => Math.round(clamp(v / 8, -1, 1) * 32767)), 2, true));
  if (skinIndex) {
    out.setAttribute('skinIndex', new THREE.BufferAttribute(Uint8Array.from(skinIndex.array), 4));
    const w = Uint8Array.from(skinWeight.array, (v) => Math.round(v * 255));
    for (let i = 0; i < w.length; i += 4) w[i] += 255 - (w[i] + w[i + 1] + w[i + 2] + w[i + 3]);
    out.setAttribute('skinWeight', new THREE.BufferAttribute(w, 4, true));
  }
  return lighter(mergeVertices(out, 1e-5), keep, less);
}

/** The library's materials by surface, one of each. */
export function materials() {
  const looks = {};
  return (kind) => (looks[kind] ??= kind === 'glow' ? new THREE.MeshBasicMaterial({ name: kind, vertexColors: true, side: THREE.DoubleSide }) : new THREE.MeshStandardMaterial({ name: kind, vertexColors: true, roughness: { cloth: 0.92, skin: 0.85, hair: 0.8, metal: 0.42, clear: 0.6, haze: 1 }[kind], metalness: kind === 'metal' ? 0.45 : 0, side: kind === 'haze' ? THREE.FrontSide : THREE.DoubleSide, ...(kind === 'clear' ? { transparent: true, opacity: 0.5, depthWrite: false } : kind === 'haze' ? { transparent: true, opacity: 0.22, depthWrite: false } : {}) }));
}

/** Loose triangles with a colour for each corner → a geometry with smooth normals. */
export const colouring = ({ Assembly, BONES }) => (tris, colors, crease) => { const f = new Assembly({ bend: () => ({ bone: 'body', weigh: null }), rest: () => new THREE.Matrix4(), bones: BONES }); f.add('body', tris, colors, 'cloth', { crease }); return f.stiff({}, '', 'body')[0].geometry; };
