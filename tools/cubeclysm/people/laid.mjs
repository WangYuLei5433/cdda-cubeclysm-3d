// A garment as it lies about: the very pattern a person wears (Cataclysm-Vox clothes.ts), taken
// off. Clothes lie on their backs, sleeves out, gone flat; boots and hats stand; gloves lie side
// by side, palms down; packs lie on their straps.
import * as THREE from 'three';

import { materials, small } from './mesh.mjs';

const V = (x, y, z) => new THREE.Vector3(x, y, z), smooth = (a, b, v) => { const t = THREE.MathUtils.clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
/** How thick it lies, of its depth when worn; how long it may be (metres: a tile's worth). */
const FLAT = { shirt: 0.3, trousers: 0.34, coat: 0.36, suit: 0.36, dress: 0.3, skirt: 0.32, apron: 0.3, cloak: 0.24, bra: 0.45, briefs: 0.42, carrier: 0.7 }, LONGEST = 0.94;
/** Standing as on the body: hats, boots, bags. */
const UPRIGHT = new Set(['boots', 'sandals', 'brim', 'cap', 'beanie', 'hood', 'socks']);

const OPEN = new Set(['shirt', 'trousers', 'coat', 'suit', 'dress', 'skirt', 'briefs', 'boots', 'socks', 'gloves', 'carrier']);

export const LAID = new Set([...Object.keys(FLAT), ...UPRIGHT, 'gloves', 'pack']);

/** `g`: an entry of garments.json. */
export function laidModel(g, person) {
  const { bodyOf, HeadSurface, Flesh, Assembly, BONES, bend, wear, addHand } = person, cut = g.cut;
  const body = bodyOf('male'), flesh = new Flesh(body), rest = (bone) => body.rest(bone), all = new Assembly({ bend: (joint) => bend(flesh, joint), rest, bones: BONES });
  const shown = wear(all, body, new HeadSurface('male', 0), [{ garment: g }], 0xb08a70);
  if (cut === 'gloves') for (const side of ['L', 'R']) addHand(all, body, side, 'open', shown.hands);

  // Sleeves out, legs a little apart, hands side by side.
  const turn = (bone, angle) => { const at = V(0, 0, 0).applyMatrix4(rest(bone)); return new THREE.Matrix4().makeTranslation(at.x, at.y, at.z).multiply(new THREE.Matrix4().makeRotationZ(angle)).multiply(new THREE.Matrix4().makeTranslation(-at.x, -at.y, -at.z)); };
  const pose = BONES.map((bone) => {
    const s = bone.endsWith('L') ? -1 : 1, thick = g.o?.includes('thick') || cut === 'coat' || cut === 'suit';
    if (cut === 'gloves') {
      if (bone === 'body' || bone === 'head') return new THREE.Matrix4();
      // Palms (towards the body) go down; fingers point ahead, a little apart.
      const hand = rest(`hand${bone.at(-1)}`).clone().invert(), lie = new THREE.Matrix4().makeRotationY((-s * Math.PI) / 2);
      return new THREE.Matrix4().makeTranslation(s * 0.095, 0, 0).multiply(new THREE.Matrix4().makeRotationZ(s * 0.16)).multiply(lie).multiply(hand);
    }
    if (/^(upper|fore|hand)/.test(bone) && !UPRIGHT.has(cut)) return turn(`upper_arm${bone.at(-1)}`, s * (thick ? 0.5 : 0.62));
    if (/^(thigh|shin)/.test(bone) && /trousers|suit/.test(cut)) return turn(`thigh${bone.at(-1)}`, s * 0.05);
    return new THREE.Matrix4();
  });
  const turns = pose.map((m) => new THREE.Matrix3().getNormalMatrix(m)), p = V(0, 0, 0), n = V(0, 0, 0), q = V(0, 0, 0), r = V(0, 0, 0), box = new THREE.Box3(), lies = !UPRIGHT.has(cut), flat = cut === 'gloves' ? 0.85 : FLAT[cut] ?? 1;
  const meshes = all.skinned({}, 'laid', new THREE.Skeleton([], [])).map((m, i) => ({ geometry: m.geometry, kind: [...all.surfaces][i] })).filter(({ geometry, kind }) => kind !== 'skin' && geometry.attributes.position.count);
  const each = (fn) => { for (const { geometry: { attributes: { position, normal, skinIndex, skinWeight } } } of meshes) for (let i = 0; i < position.count; i++) { p.fromBufferAttribute(position, i); n.fromBufferAttribute(normal, i); fn(skinIndex, skinWeight, i); position.setXYZ(i, p.x, p.y, p.z); n.normalize(); normal.setXYZ(i, n.x, n.y, n.z); } };
  // Where a head, an arm or a foot goes in, one looks into the dark.
  const top = {}, low = {}, back = BONES.map((bone) => new THREE.Matrix3().setFromMatrix4(rest(bone).clone().invert())), limb = (j) => (/^(upper|fore|hand)/.test(BONES[j]) ? `arm${BONES[j].at(-1)}` : /^(thigh|shin)/.test(BONES[j]) ? `leg${BONES[j].at(-1)}` : BONES[j]);
  const along = (j, v) => V(v.x, v.y, v.z).applyMatrix4(rest(limb(j).startsWith('arm') ? `upper_arm${BONES[j].at(-1)}` : 'body').clone().invert()).y;
  if (OPEN.has(cut)) for (const pass of [0, 1]) for (const { geometry: { attributes: { position, normal, skinIndex, color } }, kind } of meshes) if (kind === 'cloth') for (let i = 0; i < position.count; i++) {
    const j = skinIndex.getX(i), key = limb(j), y = along(j, p.fromBufferAttribute(position, i));
    if (!pass) { top[key] = Math.max(top[key] ?? -9, y); low[key] = Math.min(low[key] ?? 9, y); continue; }
    const ny = n.fromBufferAttribute(normal, i).applyMatrix3(back[j]).y, up = ny > 0.93 && (/^(boots|socks)$/.test(cut) || key === 'body') && y > top[key] - (cut === 'boots' || cut === 'socks' ? 0.02 : 0.07), down = ny < -0.93 && y < low[key] + 0.015 && !/^(boots|socks)$/.test(cut);
    if (up || down) for (let c = 0; c < 3; c++) color.setComponent(i, c, color.getComponent(i, c) * 0.16);
  }
  each((index, weight, i) => {
    q.set(0, 0, 0); r.set(0, 0, 0);
    for (let c = 0; c < 4; c++) { const w = weight.getComponent(i, c); if (!w) continue; const j = index.getComponent(i, c); q.addScaledVector(V(p.x, p.y, p.z).applyMatrix4(pose[j]), w); r.addScaledVector(V(n.x, n.y, n.z).applyMatrix3(turns[j]), w); }
    p.copy(q); n.copy(r);
    if (cut === 'pack') {
      // Its straps under it, pressed flat.
      const back = body.trunk.reduce((z, t) => Math.max(z, (t.z ?? 0) + t.d / 2), 0) - 0.01;
      p.set(-p.x, p.z < back ? back + (p.z - back) * 0.08 : p.z, p.y); n.set(-n.x, n.z, n.y);
    } else if (lies) {
      // On its back: the front up, the neck away.
      const h = -p.z;
      p.set(p.x, h * flat, p.y); n.set(n.x, -n.z / flat, n.y);
    }
    box.expandByPoint(p);
  });
  if (box.isEmpty()) return null;
  const size = box.getSize(V(0, 0, 0)), mid = box.getCenter(V(0, 0, 0)), k = Math.min(1, LONGEST / Math.max(size.x, size.z, 0.001));
  // Cloth sinks: what overhangs the ground goes down to it at the rim.
  each(() => {
    p.set((p.x - mid.x) * k, (p.y - box.min.y) * k, (p.z - mid.z) * k);
    if (lies && FLAT[cut] < 0.5) { const rim = Math.max(Math.abs(p.x) / (size.x * k * 0.5), Math.abs(p.z) / (size.z * k * 0.5)); p.y *= 1 - 0.35 * smooth(0.55, 1, rim); }
  });

  const root = new THREE.Group(), material = materials();
  root.name = 'root';
  let triangles = 0;
  for (const { geometry: { attributes: { position, normal, uv, color } }, kind } of meshes) {
    const geometry = small(new THREE.BufferGeometry().setAttribute('position', position).setAttribute('normal', normal).setAttribute('color', color), ['cloth', 'hair', 'metal'].includes(kind) ? uv : null, undefined, { share: 0.25, error: 0.003 });
    triangles += geometry.index.count / 3;
    const mesh = new THREE.Mesh(geometry, material(kind));
    mesh.name = kind;
    // The mark of a model with these surfaces (surfaces.ts paintPerson); nothing here has limbs.
    if (!root.children.length) mesh.userData.limbs = {};
    root.add(mesh);
  }
  return { root, clips: [], triangles, parts: meshes.length };
}
