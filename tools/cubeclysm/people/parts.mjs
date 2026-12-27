// The block models' special parts (spikes, plates, tentacles, tools…) carried over to the rounded
// body: each block softened, painted by its old texture point by point, and moved so that it lies
// on the new body where it lay on the old one, as far out of it.
import * as THREE from 'three';

const V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = THREE.MathUtils.clamp;

/** The mean colour of an atlas round a texture place (3 × 3 texels), with the material's own colour. */
export function sampler(material) {
  const { image, factor } = material, f = factor.slice(0, 3).map((v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055));
  return ([u, v], reach = 1) => {
    if (!image) return f.reduce((s, q) => (s << 8) | Math.round(q * 255), 0);
    const { w, h, rgba } = image, X = Math.floor(u * w), Y = Math.floor(v * h), sum = [0, 0, 0];
    let n = 0;
    for (let i = -reach; i <= reach; i++) for (let j = -reach; j <= reach; j++) { const a = (clamp(Y + j, 0, h - 1) * w + clamp(X + i, 0, w - 1)) * 4; if (!rgba[a + 3]) continue; for (let c = 0; c < 3; c++) sum[c] += rgba[a + c]; n++; }
    return n ? sum.reduce((s, q, c) => (s << 8) | Math.round((q / n) * f[c]), 0) : 0x202020;
  };
}

/** Is this block a plain box (along its own axes)? Its measures, or null. */
function boxOf(prim) {
  const box = new THREE.Box3(), p = prim.position;
  if (p.length !== 24 && p.length !== 36) return null;
  for (const v of p) box.expandByPoint(V(...v));
  const { min, max } = box;
  for (const v of p) for (let c = 0; c < 3; c++) if (Math.min(Math.abs(v[c] - min.getComponent(c)), Math.abs(v[c] - max.getComponent(c))) > 1e-4) return null;
  return max.x - min.x > 1e-5 && max.y - min.y > 1e-5 && max.z - min.z > 1e-5 ? box : null;
}

/** The frame of a box that lies askew in its own coordinates, or null. */
function askew(prim) {
  const p = prim.position.map((v) => V(...v)), ix = prim.index ?? p.map((_, i) => i);
  if (p.length !== 24 && p.length !== 36) return null;
  const e = [[0, 1], [1, 2], [2, 0]].map(([a, b]) => p[ix[b]].clone().sub(p[ix[a]]).normalize());
  const [a, b] = [[0, 1], [1, 2], [2, 0]].find(([i, j]) => Math.abs(e[i].dot(e[j])) < 1e-3) ?? [];
  if (a === undefined) return null;
  const x = e[a], z = x.clone().cross(e[b]).normalize(), frame = new THREE.Matrix4().makeBasis(x, z.clone().cross(x), z), back = frame.clone().invert();
  const turned = { ...prim, position: p.map((v) => v.applyMatrix4(back).toArray()) };
  return boxOf(turned) ? { turned, frame } : null;
}

/** A block as triangles with a colour for each corner. `soft`: how round (share of its least measure); `ball`: how far towards an egg. */
export function softened(prim, soft, fine = 0.055, ball = 0, most = 6) {
  const lying = prim.uv && !boxOf(prim) && askew(prim);
  if (lying) { const out = softened(lying.turned, soft, fine, ball, most); for (const v of new Set(out.tris)) v.applyMatrix4(lying.frame); return out; }
  const look = sampler(prim.material), corners = prim.index ?? prim.position.map((_, i) => i), box = prim.uv && boxOf(prim), tris = [], colors = [];
  if (!box) {
    const points = new Map(), at = (i) => { const p = prim.position[i], key = p.map((v) => v.toFixed(5)).join(); let v = points.get(key); if (!v) points.set(key, (v = V(...p))); return v; };
    for (let t = 0; t + 2 < corners.length; t += 3) {
      const ids = [corners[t], corners[t + 1], corners[t + 2]], uv = prim.uv && ids.map((i) => prim.uv[i]), mid = uv && [0, 1].map((c) => (uv[0][c] + uv[1][c] + uv[2][c]) / 3);
      for (let n = 0; n < 3; n++) { tris.push(at(ids[n])); colors.push(uv ? look([0, 1].map((c) => uv[n][c] * 0.7 + mid[c] * 0.3)) : look([0, 0])); }
    }
    return { tris, colors, crease: 0.9 };
  }
  // Which texture place each face's points have.
  const faces = [];
  for (let t = 0; t + 2 < corners.length; t += 3) {
    const ids = [corners[t], corners[t + 1], corners[t + 2]], p = ids.map((i) => V(...prim.position[i])), n = p[1].clone().sub(p[0]).cross(p[2].clone().sub(p[0]));
    const axis = Math.abs(n.x) > Math.abs(n.y) && Math.abs(n.x) > Math.abs(n.z) ? 0 : Math.abs(n.y) > Math.abs(n.z) ? 1 : 2, key = axis * 2 + (n.getComponent(axis) > 0 ? 1 : 0);
    if (faces[key]) continue;
    const [a, b] = [0, 1, 2].filter((c) => c !== axis), q = p.map((v) => [v.getComponent(a), v.getComponent(b)]), uv = ids.map((i) => prim.uv[i]);
    const det = (q[1][0] - q[0][0]) * (q[2][1] - q[0][1]) - (q[2][0] - q[0][0]) * (q[1][1] - q[0][1]);
    faces[key] = (v) => { const x = v.getComponent(a) - q[0][0], y = v.getComponent(b) - q[0][1], s = (x * (q[2][1] - q[0][1]) - y * (q[2][0] - q[0][0])) / det, r = (y * (q[1][0] - q[0][0]) - x * (q[1][1] - q[0][1])) / det; return [0, 1].map((c) => uv[0][c] + (uv[1][c] - uv[0][c]) * s + (uv[2][c] - uv[0][c]) * r); };
  }
  const size = box.getSize(V(0, 0, 0)), mid = box.getCenter(V(0, 0, 0)), half = size.clone().multiplyScalar(0.5), least = Math.min(size.x, size.y, size.z), round = Math.min(least * soft, 0.09), egg = ball && Math.max(size.x, size.y, size.z) < least * 4 ? ball : 0;
  // Along each axis: the edge, the start of the flat, the flat in steps, and back.
  const cuts = [0, 1, 2].map((c) => { const h = half.getComponent(c), inner = h - round, n = clamp(Math.round((2 * inner) / fine), 1, most), out = [-h]; if (round > 1e-4) { if (soft > 0.3 && round > 0.02) out.push(-h + round * 0.35); out.push(-inner); } for (let i = 1; i < n; i++) out.push(-inner + (2 * inner * i) / n); if (round > 1e-4) { out.push(inner); if (soft > 0.3 && round > 0.02) out.push(h - round * 0.35); } out.push(h); return out; });
  const points = new Map(), place = (p) => {
    const key = p.map((v) => v.toFixed(5)).join();
    let v = points.get(key);
    if (!v) {
      const q = V(...p), inner = V(clamp(q.x, -half.x + round, half.x - round), clamp(q.y, -half.y + round, half.y - round), clamp(q.z, -half.z + round, half.z - round)), d = q.clone().sub(inner);
      if (d.lengthSq() > 1e-10) q.copy(inner).addScaledVector(d.normalize(), round);
      if (egg) { const m = (Math.abs(q.x / half.x) ** 2.1 + Math.abs(q.y / half.y) ** 2.1 + Math.abs(q.z / half.z) ** 2.1) ** (1 / 2.1); q.lerp(q.clone().multiplyScalar(1.06 / Math.max(m, 1e-3)), egg); }
      points.set(key, (v = q.add(mid)));
    }
    return v;
  };
  for (let axis = 0; axis < 3; axis++) for (const side of [-1, 1]) {
    const [a, b] = axis === 0 ? [1, 2] : axis === 1 ? [2, 0] : [0, 1], uv = faces[axis * 2 + (side > 0 ? 1 : 0)];
    const at = (i, j) => { const p = [0, 0, 0]; p[axis] = side * half.getComponent(axis); p[a] = cuts[a][i]; p[b] = cuts[b][j]; return p; };
    // A little inside the face, clear of the neighbouring texture.
    const color = (p) => { const v = V(...p).multiplyScalar(0.94).add(mid); return uv ? look(uv(v)) : look([0, 0]); };
    for (let i = 0; i + 1 < cuts[a].length; i++) for (let j = 0; j + 1 < cuts[b].length; j++) {
      const q = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)];
      for (const n of side > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) { tris.push(place(q[n])); colors.push(color(q[n])); }
    }
  }
  return { tris, colors, crease: 1.25 };
}

/**
 * From a joint of the block body to the same joint of the rounded one (both standing, in the
 * joint's own coordinates). A point on the old box's side goes to the new section in the same
 * direction and height; one further out keeps its distance (`scale`: the joint's own stretch,
 * applied later, is taken out of it).
 */
export function fitting({ b, legH, torsoTop, body, hd, scales, person, clothed }) {
  const { sectionAt, HIP, KNEE, ELBOW, WRIST } = person, k = body.head;
  const pow = (v, e) => Math.sign(v) * Math.abs(v) ** e;
  const edge = (s, ux, uz, grow) => { const t = Math.atan2(ux, -uz), e = Math.min(1, 0.22 + (s.c ?? 0.3) * 1.67); return V((s.x ?? 0) + (s.w / 2 + grow) * pow(Math.sin(t), e), 0, (s.z ?? 0) - (s.d / 2 + grow) * pow(Math.cos(t), e)); };
  /** Sides of a limb or trunk: old half width and depth, the new section, and the new height. */
  const side = (p, W, D, section, y, S, grow) => {
    const ux = p.x / W, uz = p.z / D, m = Math.max(Math.abs(ux), Math.abs(uz));
    if (m < 1e-4) return V(section.x ?? 0, y, section.z ?? 0);
    const q = edge(section, ux / m, uz / m, grow), mid = V(section.x ?? 0, 0, section.z ?? 0);
    if (m <= 1) return mid.lerp(q, m).setY(y);
    return V(q.x + (p.x - p.x / m) / S.x, y, q.z + (p.z - p.z / m) / S.z);
  };
  const limb = (p, len, to, W, D, rows, from, S, grow) => { const y = p.y > 0 ? p.y / S.y : p.y < -len ? -to + (p.y + len) / S.y : (p.y / len) * to; return side(p, W, D, sectionAt(rows, clamp(from + y, rows[0].y, rows.at(-1).y)), y, S, grow); };
  const trunk = (p) => {
    const S = scales.body, h = body.top + 0.02 - HIP, t = (p.y - legH) / b.torsoH, y = t < 0 ? HIP + (p.y - legH) / S.y : t > 1 ? body.top + 0.02 + (p.y - torsoTop) / S.y : HIP + t * h;
    const s = sectionAt(body.trunk, clamp(y, 0.86, body.top + 0.005));
    return side(p, b.torsoW / 2, b.torsoD / 2, s, y, S, clothed.torso);
  };
  const hs = b.head, crown = (x, z) => 0.15 + 0.126 * Math.sqrt(Math.max(0, 1 - (x / 0.106) ** 2 - ((z - 0.004) / 0.125) ** 2));
  const head = (p) => {
    const S = scales.head, ux = p.x / (hs / 2), uz = p.z / (hs / 2), m = Math.max(Math.abs(ux), Math.abs(uz)), y = p.y / hs * 0.276;
    const turn = Math.atan2(ux, -uz) / (Math.PI * 2) * 12, r = hd.rowAt(clamp(y, 0.012, 0.215)), q = hd.at(r, (turn + 12) % 12).setY(0);
    const beside = m < 1e-4 ? V(0, y, 0) : m <= 1 ? q.clone().multiplyScalar(m).setY(y) : V(q.x + (p.x - p.x / m) / S.x / k, y, q.z + (p.z - p.z / m) / S.z / k);
    const over = Math.max(1, m), X = (ux / over) * 0.074, Z = (uz / over) * 0.088 + 0.004, on = V(X + (p.x - p.x / over) / S.x / k, crown(X, Z) + (p.y - hs) / S.y / k, Z + (p.z - p.z / over) / S.z / k);
    const t = clamp((p.y / hs - 0.78) / 0.24, 0, 1);
    return beside.lerp(on, t * t * (3 - 2 * t)).multiplyScalar(k);
  };
  const HAND = { w: 0.05, d: 0.088, c: 0.42 };
  const arm = (p, s) => limb(p, b.upperArm, ELBOW, b.armW / 2, b.armD / 2, person.armTop(body.arm, s), 0, scales.upper, clothed.arm);
  const fore = (p) => limb(p, b.forearm, WRIST, (b.armW * (b.forearmK ?? 0.95)) / 2, (b.armD * 0.95) / 2, body.arm, -ELBOW, scales.fore, clothed.arm);
  const hand = (p) => limb(p, b.hand, 0.15, b.handW / 2, (b.armD * 1.02) / 2, [{ ...HAND, y: -0.2 }, { ...HAND, y: 0.05 }], 0, scales.hand, 0);
  const thigh = (p) => limb(p, b.thigh, HIP - KNEE, b.legW / 2, b.legD / 2, body.leg.map((r) => ({ ...r, y: r.y - HIP })), 0, scales.thigh, clothed.leg);
  const foot = { w: 0.1, d: 0.29, z: -0.05, c: 0.4 }, shinRows = body.leg.map((r) => ({ ...r, y: r.y - KNEE }));
  const shin = (p) => {
    if (p.y > -b.shin) return limb(p, b.shin, KNEE - 0.1, (b.legW * 0.95) / 2, (b.legD * 0.95) / 2, shinRows, 0, scales.shin, clothed.leg);
    const y = -KNEE + 0.1 + ((p.y + b.shin) / b.foot) * 0.1, mid = b.legD / 2 - b.footD / 2;
    return side(V(p.x, p.y, p.z - mid), b.legW / 2, b.footD / 2, foot, y, scales.shin, 0.004);
  };
  return { body: trunk, head, 'upper_arm.L': (p) => arm(p, -1), 'upper_arm.R': (p) => arm(p, 1), 'forearm.L': fore, 'forearm.R': fore, 'hand.L': hand, 'hand.R': hand, 'thigh.L': thigh, 'thigh.R': thigh, 'shin.L': shin, 'shin.R': shin };
}
