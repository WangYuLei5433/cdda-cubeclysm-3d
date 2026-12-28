// The human hand in its few set poses, and which of them holds each item: worked out here once, so a game only looks
// them up. The mesh is Quaternius' (Universal Base Characters, CC0); its open hand and its fist are the library's own,
// and a grasp lies between the two: the item is laid against the palm, then every finger closes joint by joint until
// it touches (the usual contact-closing grasp of robotics), with three-mesh-bvh for the distances. What comes out for
// all items is gathered into a few poses.
//
//   node tools/cubeclysm/hands.mjs <folder with Superhero_Male_FullBody.gltf> <UAL2_Standard.glb> [a few item ids, only to look at; '' for all] [a file: of those few to draw, or of all grasps found, to gather them anew]
//
// Sources: https://quaternius.itch.io/universal-base-characters and https://opengameart.org/content/universal-animation-library-2
//
// Writes models/cubeclysm/hands.json, named in meshset.json as "hands":
//   { set: [names of the first poses], male, female: { tri: [corner…], finger: "0/1 per triangle", at: [x,y,z… of the
//     open hand], fingers, thumbs: [per pose what to add to `at`] },
//     items: { id: [pose of the fingers, of the thumb, x, y, z, turn x, y, z, w (thousandths), and the same for the other hand] } }
// A right hand in tenths of a millimetre: wrist at 0, fingers −y, thumb −z, the palm to −x; a left one is its mirror.
// x … w: where the item's own origin is in the hand, and how it is turned.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { cpus } from 'node:os';
import { basename, join, resolve } from 'node:path';
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';
import { MeshoptSimplifier } from 'meshoptimizer';
import * as THREE from 'three';
import { MeshBVH } from 'three-mesh-bvh';

const root = resolve(import.meta.dirname, '../..'), OUT = 'models/cubeclysm/hands.json';
const FINGERS = ['index', 'middle', 'ring', 'pinky', 'thumb'], THUMB = 4;
/** Wrist to the middle finger's tip (m); triangles of a hand; poses to hold items in, and guns. */
const LONG = { male: 0.172, female: 0.154 }, TRIANGLES = 620, HOLDS = 30, GUNS = 6, THUMBS = 24;
/** Poses that hold nothing: how far each finger is from open (0) to the library's fist (1), joint by joint. */
const all = (n, thumb = n) => FINGERS.map((_, i) => Array(3).fill(i === THUMB ? thumb : n));
const SET = { open: [[0.1, 0.16, 0.12], [0.14, 0.2, 0.14], [0.18, 0.24, 0.16], [0.2, 0.26, 0.18], [0.1, 0.1, 0.1]], half: all(0.52, 0.45), fist: all(1) };
/** Half the length of the piece of an item that is looked at (m). */
const SLICE = 0.012;
/** A finger on a trigger. */
const TRIGGER = [0.22, 0.5, 0.4];
/** How a hand slants on the neck of a gunstock, from along the barrel (radians). */
const STOCK = 0.92, AHEAD = [0.1, 0.22, 0.3];

const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);
/** Accessors and nodes of a glTF file. */
function open(path) {
  const b = readFileSync(path), glb = b.toString('latin1', 0, 4) === 'glTF', n = glb ? b.readUInt32LE(12) : 0;
  const j = JSON.parse(glb ? b.subarray(20, 20 + n).toString() : b.toString()), bin = glb ? b.subarray(28 + n) : readFileSync(resolve(path, '..', decodeURIComponent(j.buffers[0].uri)));
  const parent = new Map(j.nodes.flatMap((node, i) => (node.children ?? []).map((c) => [c, i])));
  const local = (node) => (node.matrix ? new THREE.Matrix4().fromArray(node.matrix) : new THREE.Matrix4().compose(new THREE.Vector3(...(node.translation ?? [0, 0, 0])), new THREE.Quaternion(...(node.rotation ?? [0, 0, 0, 1])), new THREE.Vector3(...(node.scale ?? [1, 1, 1]))));
  const world = (i) => (parent.has(i) ? world(parent.get(i)).multiply(local(j.nodes[i])) : local(j.nodes[i]));
  const read = (i) => {
    const a = j.accessors[i], v = j.bufferViews[a.bufferView], size = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 }[a.type];
    const [bytes, get, top] = { 5120: [1, 'readInt8', 127], 5121: [1, 'readUInt8', 255], 5122: [2, 'readInt16LE', 32767], 5123: [2, 'readUInt16LE', 65535], 5125: [4, 'readUInt32LE', 1], 5126: [4, 'readFloatLE', 1] }[a.componentType];
    const from = (v.byteOffset ?? 0) + (a.byteOffset ?? 0), step = v.byteStride ?? size * bytes, out = new Float64Array(a.count * size);
    for (let k = 0; k < a.count; k++) for (let c = 0; c < size; c++) out[k * size + c] = bin[get](from + k * step + c * bytes) / (a.normalized ? top : 1);
    return out;
  };
  return { j, read, world, node: (name) => j.nodes.findIndex((x) => x.name === name) };
}

/** The right hand of a body: its mesh in the hand's frame, bones, and the turns that open and close them. */
async function handOf(path, clips, long) {
  const f = open(path), skin = f.j.skins[0], names = skin.joints.map((i) => f.j.nodes[i].name);
  const at = (name) => new THREE.Vector3().setFromMatrixPosition(f.world(f.node(name)));
  const wrist = at('hand_r'), y = wrist.clone().sub(at('middle_01_r')).normalize(), z = at('pinky_01_r').sub(at('index_01_r'));
  z.addScaledVector(y, -z.dot(y)).normalize();
  const size = long / wrist.distanceTo(at('middle_04_leaf_r'));
  const frame = new THREE.Matrix4().makeBasis(y.clone().cross(z), y, z).setPosition(wrist).invert().premultiply(new THREE.Matrix4().makeScale(size, size, size));
  // The bones in the hand's frame: the hand, then three to a finger.
  const bones = ['hand_r', ...FINGERS.flatMap((n) => [1, 2, 3].map((i) => `${n}_0${i}_r`))], rest = bones.map((n) => frame.clone().multiply(f.world(f.node(n))));
  const ends = FINGERS.map((n) => at(`${n}_04_leaf_r`).applyMatrix4(frame));
  const fist = clips.j.animations.find((a) => a.name === 'Melee_Hook'), own = bones.slice(1).map((n) => new THREE.Quaternion(...f.j.nodes[f.node(n)].rotation));
  const shut = bones.slice(1).map((n) => { const c = fist.channels.find((x) => x.target.path === 'rotation' && clips.j.nodes[x.target.node].name === n); return new THREE.Quaternion(...clips.read(fist.samplers[c.sampler].output).slice(0, 4)); });
  // Every corner once, by place; what the forearm carries goes with the hand.
  const place = [], weights = [], index = [], known = new Map(), v = new THREE.Vector3();
  for (const p of f.j.meshes.flatMap((m) => m.primitives)) {
    if (p.attributes.JOINTS_0 === undefined) continue;
    const P = f.read(p.attributes.POSITION), J = f.read(p.attributes.JOINTS_0), W = f.read(p.attributes.WEIGHTS_0), I = f.read(p.indices), here = new Map();
    const near = (i) => { v.set(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]).applyMatrix4(frame); return v.y < 0.014 && v.length() < long * 1.3; };
    for (let t = 0; t < I.length; t += 3) {
      const corners = [I[t], I[t + 1], I[t + 2]];
      if (!corners.every(near)) continue;
      for (const i of corners) {
        if (!here.has(i)) {
          near(i);
          const key = v.toArray().map((c) => Math.round(c * 1e5)).join();
          if (!known.has(key)) {
            known.set(key, place.length / 3);
            place.push(v.x, v.y, v.z);
            const w = Array(16).fill(0);
            for (let q = 0; q < 4; q++) w[Math.max(0, bones.indexOf(names[J[i * 4 + q]].replace('_04_leaf', '_03')))] += W[i * 4 + q];
            weights.push(w);
          }
          here.set(i, known.get(key));
        }
        index.push(here.get(i));
      }
    }
  }
  await MeshoptSimplifier.ready;
  const [less] = MeshoptSimplifier.simplify(new Uint32Array(index), new Float32Array(place), 3, TRIANGLES * 3, 0.05);
  const used = [...new Set(less)], to = new Map(used.map((i, k) => [i, k]));
  const points = used.map((i) => new THREE.Vector3(...place.slice(i * 3, i * 3 + 3))), w = used.map((i) => weights[i]), tri = [...less].map((i) => to.get(i));
  const back = rest.map((m) => m.clone().invert()), turnOf = rest.map((m, i) => (i % 3 === 1 ? rest[0] : rest[Math.max(0, i - 1)]).clone().invert().multiply(m));
  /** Each bone's frame, with the fingers `curl`ed (finger, joint: 0 open … 1 shut). */
  const pose = (curl) => {
    const out = [rest[0].clone()], p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3();
    for (let i = 1; i < 16; i++) {
      turnOf[i].decompose(p, q, s);
      const turn = q.multiply(own[i - 1].clone().invert()).multiply(own[i - 1].clone().slerp(shut[i - 1], curl[Math.floor((i - 1) / 3)][(i - 1) % 3]));
      const local = new THREE.Matrix4().compose(p, turn, s);
      // The thumb held away from the palm and to a side, to pass round something thick.
      if (i === THUMB * 3 + 1 && curl[THUMB].length > 3) {
        const now = out[0].clone().multiply(local), base = new THREE.Vector3().setFromMatrixPosition(now), turn = new THREE.Quaternion().setFromAxisAngle(Z, -curl[THUMB][3]).multiply(new THREE.Quaternion().setFromAxisAngle(X, curl[THUMB][4]));
        out.push(now.premultiply(new THREE.Matrix4().makeRotationFromQuaternion(turn).setPosition(base.clone().sub(base.clone().applyQuaternion(turn)))));
        continue;
      }
      out.push((i % 3 === 1 ? out[0] : out[i - 1]).clone().multiply(local));
    }
    return out;
  };
  const skinned = (curl) => {
    const m = pose(curl).map((b, i) => b.multiply(back[i])), p = new THREE.Vector3();
    return points.map((o, i) => w[i].reduce((sum, share, b) => (share ? sum.addScaledVector(p.copy(o).applyMatrix4(m[b]), share) : sum), new THREE.Vector3()));
  };
  const thick = FINGERS.map((_, i) => [1, 2, 3].map((k) => {
    const b = i * 3 + k, a = new THREE.Vector3().setFromMatrixPosition(rest[b]), e = k < 3 ? new THREE.Vector3().setFromMatrixPosition(rest[b + 1]) : ends[i], line = new THREE.Line3(a, e), near = new THREE.Vector3();
    const far = points.filter((_, n) => w[n][b] > 0.6).map((o) => line.closestPointToPoint(o, true, near).distanceTo(o)).sort((m, n) => m - n);
    return far[far.length >> 1] ?? 0.008;
  }));
  /** The middle lines of a finger's three bones, posed. */
  const tips = ends.map((e, i) => e.clone().applyMatrix4(back[i * 3 + 3]));
  const lines = (curl, i) => { const b = pose(curl), a = [1, 2, 3].map((k) => new THREE.Vector3().setFromMatrixPosition(b[i * 3 + k])); return [a[0], a[1], a[2], tips[i].clone().applyMatrix4(b[i * 3 + 3])]; };
  const finger = []; for (let t = 0; t < tri.length; t += 3) finger.push([0, 1, 2].filter((k) => w[tri[t + k]][0] < 0.5).length > 1 ? 1 : 0);
  // The hand without its thumb, open: what an item is laid against.
  const palm = []; for (let t = 0; t < tri.length; t += 3) if ([0, 1, 2].every((k) => w[tri[t + k]].slice(13).reduce((a, b) => a + b, 0) < 0.3)) palm.push(tri[t], tri[t + 1], tri[t + 2]);
  // The ball of the thumb is no part of the bone's own thickness.
  thick[THUMB][0] = thick[THUMB][1];
  return { points, tri, finger, skinned, lines, thick, palm };
}

const geometryOf = (points, tri) => new THREE.BufferGeometry().setFromPoints(points).setIndex([...tri]);

/** An item's surface, all in one; `gun`: held by its grip_point. */
function itemOf(file) {
  const f = open(file), place = [], p = new THREE.Vector3();
  let gun = false;
  f.j.nodes.forEach((node, i) => {
    if (node.name === 'grip_point') gun = true;
    if (node.mesh === undefined || /^fx_/.test(node.name ?? '')) return;
    const m = f.world(i);
    for (const prim of f.j.meshes[node.mesh].primitives) {
      const P = f.read(prim.attributes.POSITION), I = prim.indices === undefined ? Array.from({ length: P.length / 3 }, (_, k) => k) : f.read(prim.indices);
      for (const k of I) place.push(...p.set(P[k * 3], P[k * 3 + 1], P[k * 3 + 2]).applyMatrix4(m).toArray());
    }
  });
  return place.length ? { geometry: new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(place, 3)), gun } : null;
}

/** Item → hand, but for where: its tip, and its up (as the game lays it, character/held-pose.ts), along these. */
function layOut(tip, up, toTip, toUp) {
  const own = up.clone().addScaledVector(tip, -up.dot(tip)).normalize(), to = toUp.clone().addScaledVector(toTip, -toUp.dot(toTip)).normalize(), base = (a, b) => new THREE.Matrix4().makeBasis(a, b, a.clone().cross(b));
  return base(toTip, to).multiply(base(tip, own).transpose());
}

/** The item where the hand is on it, as a bar of that thickness: what stands out beside the hand (a guard, a lamp's head) does not keep it off. `near`: only what is this close to the hold (a cup's handle, not the cup). */
function barOf(geometry, at, turn, near = Infinity, alone = false) {
  const from = geometry.attributes.position, out = [], cut = (poly, s) => poly.flatMap((a, i) => {
    const b = poly[(i + 1) % poly.length], da = SLICE - s * a.z, db = SLICE - s * b.z;
    return [...(da >= 0 ? [a] : []), ...(da * db < 0 ? [a.clone().lerp(b, da / (da - db))] : [])];
  });
  for (let i = 0; i < from.count; i += 3) {
    let poly = [0, 1, 2].map((k) => new THREE.Vector3().fromBufferAttribute(from, i + k).sub(at).applyMatrix4(turn));
    if (poly.some((v) => Math.hypot(v.x, v.y) > near)) continue;
    for (const s of [1, -1]) poly = cut(poly, s);
    for (let k = 1; k + 1 < poly.length; k++) for (const v of [poly[0], poly[k], poly[k + 1]]) out.push(v.x, v.y, v.z * (0.055 / SLICE));
  }
  if (!out.length) return null;
  const bar = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(alone ? piece(out) : out, 3));
  bar.computeBoundingBox();
  return bar;
}

/** Of a cut through a gun, the piece the hold is in (its grip, not the magazine before it or the stock behind). */
function piece(points) {
  const spans = [];
  for (let i = 0; i < points.length; i += 9) { const y = [points[i + 1], points[i + 4], points[i + 7]]; spans.push([Math.min(...y), Math.max(...y)]); }
  let low = 0, high = 0;
  for (let more = true; more;) { more = false; for (const [a, b] of spans) if (a <= high + 0.004 && b >= low - 0.004 && (a < low - 1e-6 || b > high + 1e-6)) { low = Math.min(low, a); high = Math.max(high, b); more = true; } }
  const kept = spans.flatMap(([a, b], i) => (a >= low - 1e-6 && b <= high + 1e-6 ? points.slice(i * 9, i * 9 + 9) : []));
  return kept.length ? kept : points;
}

/** Close a hand on an item whose `at` lies in the palm, turned by `turn`; `y`: how far down the hand; `flat`: by an edge, the fingers straight behind it. */
function grasp(hand, geometry, at, turn, { gun = false, y = -0.082, flat = false, near = Infinity, centred = false, index = TRIGGER } = {}) {
  let bar = barOf(geometry, at, turn, near, gun && index === TRIGGER);
  if (!bar) return null;
  // What is held lies in the hand by the middle of its thickness.
  if (centred) {
    const c = bar.boundingBox.getCenter(new THREE.Vector3()).setZ(0);
    at = at.clone().add(c.clone().applyMatrix4(turn.clone().invert()));
    bar = bar.translate(-c.x, -c.y, 0);
    bar.computeBoundingBox();
  }
  const bvh = new MeshBVH(bar), curl = all(0), open = (hand.shape ??= geometryOf(hand.skinned(all(0)), hand.palm)), move = new THREE.Matrix4();
  const inItem = (g) => move.makeTranslation(-g, -y, 0);
  // Up to the palm.
  let x = -0.2;
  while (x < 0.02 && !bvh.intersectsGeometry(open, inItem(x))) x += 0.004;
  while (x > -0.3 && bvh.intersectsGeometry(open, inItem(x))) x -= 0.0005;
  x += 0.0015;
  const place = inItem(x).clone(), p = new THREE.Vector3(), hit = {}, others = [];
  const meets = (line, k, r) => [0.25, 0.6, 0.95].some((t) => (bvh.closestPointToPoint(p.lerpVectors(line[k], line[k + 1], t).applyMatrix4(place), hit, 0, r)?.distance ?? 1) < r * 0.92);
  FINGERS.slice(0, THUMB).forEach((_, i) => {
    const stop = [false, false, false], top = gun && i === 0 ? index : flat ? [0.35, 0.3, 0.3] : [1, 1, 1];
    for (let n = 1; n <= 40 && !stop[2]; n++) {
      const was = curl[i].slice(0, 3);
      for (let k = 0; k < 3; k++) if (!stop[k]) curl[i][k] = Math.min(top[k], n / 40);
      const line = hand.lines(curl, i);
      // What a bone has met, the joints before it stop too.
      for (let k = 2; k >= 0; k--) if (!stop[k] && !(index !== TRIGGER && i === 0) && meets(line, k, hand.thick[i][k])) { for (let q = 0; q <= k; q++) if (!stop[q]) { stop[q] = true; curl[i][q] = was[q]; } break; }
    }
    const line = hand.lines(curl, i);
    for (let k = 0; k < 3; k++) for (const t of [0.3, 0.8]) others.push([line[k].clone().lerp(line[k + 1], t), hand.thick[i][k]]);
  });
  // The thumb is set against the fingers: its last bone flat on the item's far side, by the index and middle finger,
  // going through neither item nor fingers. Found by descent from a few starts.
  const box = bar.boundingBox, r = hand.thick[THUMB], face = x + box.min.x, way = new THREE.Vector3(), n = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  // On a gun the thumb lies higher than the grip that was looked at: against the gun itself.
  const solid = gun ? geometry.clone().translate(-at.x, -at.y, -at.z).applyMatrix4(turn) : bar, whole = gun ? new MeshBVH(solid) : bvh;
  const over = Math.min(box.max.y + y - 0.004, Math.max(y, -0.09)) - (flat ? 0.03 : 0);
  const cost = (t) => {
    curl[THUMB] = t;
    const line = hand.lines(curl, THUMB);
    let sum = 0;
    for (const k of [0, 1, 2]) for (const f of k ? [0.3, 0.65, 1] : [0.7]) {
      p.lerpVectors(line[k], line[k + 1], f);
      for (const [o, thick] of others) sum += 0.6 * Math.max(0, (thick + r[k]) * 0.88 - o.distanceTo(p)) ** 2;
      p.applyMatrix4(place);
      whole.closestPointToPoint(p, hit);
      const at = hit.faceIndex * 3, pos = solid.attributes.position, of = solid.index;
      n.fromBufferAttribute(pos, of.getX(at + 1)).sub(a.fromBufferAttribute(pos, of.getX(at))).cross(b.fromBufferAttribute(pos, of.getX(at + 2)).sub(a));
      const deep = c.copy(p).sub(hit.point).dot(n) < 0 ? -hit.distance : hit.distance, off = deep - r[k] * 0.95;
      sum += off < 0 ? 4 * off * off : k === 2 ? off * off : 0;
    }
    way.copy(line[3]);
    // Where a thumb belongs: over the far face, level with the first two fingers; bent and turned no more than need be.
    return sum + 0.35 * (way.x - (face - r[2])) ** 2 + 0.25 * (way.y - over) ** 2 + 0.25 * (way.z + (gun ? 0.03 : 0.018)) ** 2 + 4e-5 * (t[3] ** 2 + 2 * t[4] ** 2 + 0.4 * (t[1] - t[2]) ** 2 + 0.2 * t[0] ** 2);
  };
  const LOW = [0, 0, 0, -0.35, -0.5], HIGH = [1, 1.2, 0.75, 1.3, 0.6];
  let best = null, least = Infinity;
  for (const start of [...(flat ? [[0, 0, 0, 0.3, -0.3], [0, 0.3, 0.2, 0.9, 0]] : []), [0.2, 0.2, 0.2, 0.2, 0], [0.3, 0.6, 0.3, 0.7, 0.2], [0.5, 0.2, 0.1, 0.5, -0.2]]) {
    let now = start, is = cost(now);
    for (let step = 0.24; step > 0.012; step /= 2) for (let go = true, n = 0; go && n < 8; n++) {
      go = false;
      for (let k = 0; k < 5; k++) for (const s of [step, -step]) {
        const next = now.map((v, i) => (i === k ? THREE.MathUtils.clamp(v + s, LOW[k], HIGH[k]) : v)), then = cost(next);
        if (then < is) { now = next; is = then; go = true; }
      }
    }
    if (is < least) { least = is; best = now; }
  }
  curl[THUMB] = best;
  const where = new THREE.Vector3(x, y, 0).sub(at.clone().applyMatrix4(turn));
  return { curl: curl.map((f) => f.map((v) => +v.toFixed(3))), at: where.toArray(), turn: new THREE.Quaternion().setFromRotationMatrix(turn).toArray(), off: Math.sqrt(least) };
}

/** An item in the right hand, and in the left (both as a right hand's). */
export function holds(hand, file, grip) {
  const item = itemOf(file);
  if (!item) return null;
  const { geometry, gun } = item, V = (x, y, z) => new THREE.Vector3(x, y, z), tip = V(...grip.tip).normalize(), at = V(...grip.at), UP = V(0, 0, -1);
  if (grip.way === 'ear') return only1(grasp(hand, geometry, at, layOut(tip, V(...grip.to), UP, V(-0.72, -0.7, 0)), { near: 0.022, centred: true }));
  if (grip.way === 'stand') return only1(grasp(hand, geometry, at, layOut(tip, Math.abs(tip.y) > 0.9 ? Z : Y, UP, V(1, 0, 0)), { y: -0.088, centred: true }));
  // By its edge, in the fork of thumb and index finger; the rest of it on along the fingers.
  if (grip.way === 'flat') return only1(grasp(hand, geometry, at, layOut(tip, V(...grip.to), UP, V(0, -1, 0)), { y: -0.05, flat: true }));
  // Guns lie on their side, sights to the left of the muzzle.
  geometry.computeBoundingBox();
  const size = geometry.boundingBox.getSize(V(0, 0, 0)), flat = Math.abs(tip.y) > 0.9 ? Z : Y, side = tip.clone().cross(flat), up = gun && size.dot(flat) < Math.abs(size.dot(side)) ? side.negate() : flat;
  let right;
  if (gun) {
    const grip = layOut(tip, up, V(0, -1, 0), UP), low = at.clone().add(V(0, 0, 0.03).applyMatrix4(grip.clone().invert())), piece = barOf(geometry, low, grip, Infinity, true), long = piece ? piece.boundingBox.max.y - piece.boundingBox.min.y : 0;
    // No grip of its own below the gun: the neck of the stock, the hand slanting on it from behind.
    const neck = at.clone().addScaledVector(tip, 0.004);
    right = long < 0.085 ? grasp(hand, geometry, at, grip, { gun }) : grasp(hand, geometry, neck, layOut(tip, up, V(0, -Math.sin(STOCK), -Math.cos(STOCK)), V(0, Math.cos(STOCK), -Math.sin(STOCK))), { gun, index: AHEAD, centred: true });
  } else right = grasp(hand, geometry, at, layOut(tip, up, UP, V(1, 0, 0)));
  // From below, or on the item's other side.
  const left = grip.at2 ? grasp(hand, geometry, V(...grip.at2), layOut(tip, up, UP, V(-1, 0, 0))) : null;
  return right && { gun, right, left };
}
const only1 = (right) => right && { gun: false, right, left: null };

const [folder, library, only, sheet] = isMainThread ? process.argv.slice(2) : workerData.args;
if (!folder || !library) throw new Error('usage: hands.mjs <folder with Superhero_Male_FullBody.gltf> <UAL2_Standard.glb>');
const clips = open(library), male = await handOf(join(folder, 'Superhero_Male_FullBody.gltf'), clips, LONG.male);
const grips = JSON.parse(readFileSync(join(root, 'models/cubeclysm/grips.json'), 'utf8'));

if (only) {
  // A look at a few before the whole lot: each with a hand of its own.
  const shown = {};
  for (const id of only.split(',')) {
    const h = grips[id] && holds(male, join(root, `models/cubeclysm/items/${id}.glb`), grips[id]);
    if (!h) { console.log(id, 'nothing'); continue; }
    shown[id] = ['right', 'left'].filter((k) => h[k]).map((k) => ({ hand: male.skinned(h[k].curl).flatMap((p) => p.toArray()), at: h[k].at, turn: h[k].turn }));
    for (const k of ['right', 'left']) if (h[k]) console.log(id.padEnd(16), k.padEnd(5), (h[k].off * 1000).toFixed(1), h[k].curl.map((c) => c.map((v) => v.toFixed(2)).join(' ')).join(' | '));
  }
  if (sheet) writeFileSync(sheet, JSON.stringify({ tri: male.tri, shown, set: Object.fromEntries(Object.entries(SET).map(([n, c]) => [n, male.skinned(c).flatMap((p) => p.toArray())])) }));
} else if (!isMainThread) {
  for (const [file, id] of workerData.jobs) parentPort.postMessage([file, holds(male, join(root, file), grips[id])]);
} else {
  const set = readFileSync(join(root, 'meshset.json'), 'utf8'), files = new Map();
  for (const m of JSON.parse(set).models) if (m.file?.startsWith('models/cubeclysm/items/')) for (const id of [m.id ?? basename(m.file, '.glb')].flat()) if (grips[id]) files.set(m.file, [...(files.get(m.file) ?? []), id]);
  const jobs = [...files].map(([file, ids]) => [file, ids[0]]), n = Math.max(1, cpus().length - 1), found = new Map();
  if (sheet && existsSync(sheet)) for (const [file, r] of JSON.parse(readFileSync(sheet, 'utf8'))) found.set(file, r);
  else await Promise.all(Array.from({ length: n }, (_, k) => new Promise((done, fail) => {
    new Worker(new URL(import.meta.url), { workerData: { args: [folder, library], jobs: jobs.filter((_, i) => i % n === k) } })
      .on('message', ([file, r]) => { if (r) found.set(file, r); }).on('error', fail).on('exit', (code) => (code ? fail(new Error(`worker ended with ${code}`)) : done()));
  })));
  if (sheet && !existsSync(sheet)) writeFileSync(sheet, JSON.stringify([...found]));
  // Gathered into a few poses, each one of the grasps found: begun at chance, sooner with one unlike those there are
  // (k-means++), then each the middle of its own; the best of some tries. How unlike: how far apart the joints and tips of the fingers are (m).
  const gather = (what, list, which, count) => {
    const points = list.map((g) => Float32Array.from(which.flatMap((i) => male.lines(g.curl, i).slice(1).flatMap((p) => p.toArray()))));
    const far = (a, b) => { let worst = 0, sum = 0; for (let i = 0; i < a.length; i += 3) { const d = (a[i] - b[i]) ** 2 + (a[i + 1] - b[i + 1]) ** 2 + (a[i + 2] - b[i + 2]) ** 2; sum += d; worst = Math.max(worst, d); } return Math.sqrt((sum * 3) / a.length) * 0.5 + Math.sqrt(worst) * 0.5; };
    let seed = 7, best = null;
    const chance = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let tries = 0; tries < 6; tries++) {
      const mids = [Math.floor(chance() * points.length)], near = points.map((p) => far(p, points[mids[0]]) ** 2);
      while (mids.length < count) {
        let left = chance() * near.reduce((a, b) => a + b, 0), next = 0;
        while (next < points.length - 1 && (left -= near[next]) > 0) next++;
        mids.push(next);
        points.forEach((p, i) => { near[i] = Math.min(near[i], far(p, points[next]) ** 2); });
      }
      let of = [];
      for (let k = 0; k < 15; k++) {
        of = points.map((p) => { let at = 0, least = Infinity; mids.forEach((m, i) => { const d = far(p, points[m]); if (d < least) { least = d; at = i; } }); return at; });
        mids.forEach((_, i) => {
          const own = points.flatMap((_, n) => (of[n] === i ? [n] : []));
          if (!own.length) return;
          const mean = points[0].map((_, c) => own.reduce((s, n) => s + points[n][c], 0) / own.length);
          mids[i] = own.reduce((b, n) => (far(points[n], mean) < far(points[b], mean) ? n : b), own[0]);
        });
      }
      const sum = points.reduce((s, p, i) => s + far(p, points[mids[of[i]]]) ** 2, 0);
      if (!best || sum < best.sum) best = { sum, mids, of };
    }
    const { mids } = best, of = points.map((p) => mids.reduce((b, m, i) => (far(p, points[m]) < far(p, points[mids[b]]) ? i : b), 0));
    const off = points.map((p, i) => far(p, points[mids[of[i]]]) * 1000).sort((a, b) => a - b);
    console.log(`${what}: ${list.length} → ${count} poses; off by ${off[off.length >> 1].toFixed(1)} mm (middle), ${off[Math.floor(off.length * 0.95)].toFixed(1)} (95 of 100):`, mids.map((_, i) => of.filter((o) => o === i).length).join(' '));
    return { curls: mids.map((m) => list[m].curl), of: new Map(list.map((g, i) => [g, of[i]])) };
  };
  // The four fingers and the thumb by themselves: their shares in the mesh add up.
  const each = [...found.values()], guns = each.filter((f) => f.gun).map((f) => f.right), rest = each.flatMap((f) => [...(f.gun ? [] : [f.right]), ...(f.left ? [f.left] : [])]), four = [0, 1, 2, 3], S = Object.values(SET);
  const sets = [gather('fingers', rest, four, HOLDS), gather('fingers on a trigger', guns, four, GUNS)], thumbs = gather('thumbs', [...rest, ...guns], [THUMB], THUMBS);
  const fingers = [...S, ...sets.flatMap((g) => g.curls)], thumb = [...S, ...thumbs.curls], items = {};
  const entry = (g) => [S.length + (sets[0].of.get(g) ?? HOLDS + sets[1].of.get(g)), S.length + thumbs.of.get(g), ...g.at.map((v) => Math.round(v * 1e4)), ...g.turn.map((v) => Math.round(v * 1e3))];
  for (const [file, ids] of files) { const f = found.get(file); if (f) for (const id of ids) items[id] = [...entry(f.right), ...(f.left ? entry(f.left) : [])]; }
  const female = await handOf(join(folder, 'Superhero_Female_FullBody.gltf'), clips, LONG.female);
  const mesh = (h) => {
    const flat = (curl) => h.skinned(curl).flatMap((p) => p.toArray().map((v) => v * 1e4)), open = SET.open, base = flat(open), off = (curl) => flat(curl).map((v, i) => Math.round(v - base[i]));
    return { tri: h.tri, finger: h.finger.join(''), at: base.map(Math.round), fingers: fingers.map((c) => off([...c.slice(0, THUMB), open[THUMB]])), thumbs: thumb.map((c) => off([...open.slice(0, THUMB), c[THUMB]])) };
  };
  const doc = { set: Object.keys(SET), male: mesh(male), female: mesh(female), items: Object.fromEntries(Object.keys(items).sort().map((id) => [id, items[id]])) };
  writeFileSync(join(root, OUT), `${JSON.stringify(doc)}\n`);
  if (!/"hands":/.test(set)) writeFileSync(join(root, 'meshset.json'), set.replace(/("itemGrips":\s*"[^"]*",)(\s*)/, `$1$2"hands": "${OUT}",$2`));
  console.log(`${Object.keys(items).length} items, ${fingers.length} poses of the fingers and ${thumb.length} of the thumb, ${male.tri.length / 3} + ${female.tri.length / 3} triangles → ${OUT}`);
}
