// One humanoid monster on the rounded body: the person modules' body, face, hair and clothes
// (person.mjs, bundled from Cataclysm-Vox), its proportions and pose from the block model's rig,
// its special parts from the block model's blocks (parts.mjs), painted dead (skin-paint.mjs).
import * as THREE from 'three';

import { bodyOfRecipe, clothesOf, faceOf, swellsOf } from './dress.mjs';
import { colouring, materials, small } from './mesh.mjs';
import { fitting, softened } from './parts.mjs';
import { softModel } from './soft.mjs';
import { finishOf, noiseOf, seeded } from './skin-paint.mjs';

const V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = THREE.MathUtils.clamp;
const JOINTS = ['body', 'head', 'shoulders', ...['L', 'R'].flatMap((s) => ['upper_arm', 'forearm', 'hand', 'grip', 'thigh', 'shin'].map((j) => `${j}.${s}`))];
const BASE = /^(head|torso|neck|(knee|elbow|thigh|upper_arm|shin|foot|forearm|hand)\.[LR])$/;
/** Flesh and sacs are rounder than plates and tools; what is held, or sharp, hardly at all. */
const ROUND = /meat|flesh|lump|hump|muscle|cyst|sac|bulge|belly|flesh|swell|tumou?r|blister|pustule|tube|tentacle|drip|tongue|goo|slag|eye|biceps|calf|cap$|bulb|stalk|ball|roll|hunch|sore|heel|stem|gut|viscera|snout|muzzle|ear|berry|pack|bag/i;
/** Swollen flesh: eggs rather than boxes. */
const EGG = /lump|muscle|meat|cyst|sac|bulge|belly|swell|chest$|tumou?r|blister|pustule|biceps|calf|gut|viscera|glutton|mass|boil|gas|pod|bloat|bellows|ball|split-|stub-|sac|trunk|cheek/i;
const SHARP = /blade|axe|bit|rifle|gun|pistol|knife|sword|spike|claw|fang|tooth|tusk|shard|nail|spear|bar$|crowbar|tip|bat$|visor|lens|card|badge|chain/i;

/** Gear that leaves nothing of a person's shape. */
const ODD = new Set(['fleshBall', 'fusedMass', 'workerRobot', 'spiderCarrier']);

/** `person`: the bundled modules; `block`: body types and defaults of the block bodies (humanoid.js BODIES). */
export function roundedModel(recipe, old, person, BODIES) {
  if (recipe.gear?.some((g) => ODD.has(g))) return softModel(recipe, old, { materials, coloured: colouring(person), small });
  const { bodyOf, HeadSurface, Flesh, Assembly, BONES, bend, wear, addHead, addHair, addBeard, addFace, addHand, addSkin, HIP, KNEE, ELBOW, WRIST, GRIP } = person;
  const type = BODIES[recipe.body] ?? {}, S0 = recipe.body === 'female' ? { ...BODIES.standard, ...BODIES.female } : BODIES.standard;
  const wide = { ...S0, ...type }, bulk = recipe.bulk ?? 0;
  const b = { ...wide, ...(bulk ? { torsoW: wide.torsoW + bulk, torsoD: wide.torsoD + bulk, armW: wide.armW + bulk * 0.6, armD: wide.armD + bulk * 0.6, legW: wide.legW + bulk * 0.5, legD: wide.legD + bulk * 0.5 } : {}), ...recipe.proportions };
  const crawler = recipe.body === 'crawler', legH = crawler ? 0 : b.thigh + b.shin + b.foot, torsoTop = legH + b.torsoH;
  const { sex, build, hair, beard, stubble } = bodyOfRecipe(recipe), body = bodyOf(sex, { ...build, height: 175 }), plain = bodyOf(sex);

  // ── Proportions: how each part's length and girth differ from a plain body's, over what the build gives ──
  const girth = (want, now, was) => clamp(want / (now / was), 0.62, 2.6), chest = (s) => { const at = person.sectionAt(s.torso, 1.25); return at; };
  const tx = girth(b.torsoW / S0.torsoW, chest(body).w, chest(plain).w), tz = girth(b.torsoD / S0.torsoD, person.sectionAt(body.torso, 1.1).d, person.sectionAt(plain.torso, 1.1).d);
  const ta = girth(b.armW / S0.armW, body.armW[1], plain.armW[1]), tl = girth(b.legW / S0.legW, body.legW[1], plain.legW[1]), tf = ta * ((b.forearmK ?? 0.95) / 0.95), th = ((b.hand / S0.hand) * (b.handW / S0.handW)) ** 0.5;
  const ry = b.torsoH / S0.torsoH, rThigh = b.thigh / S0.thigh, rShin = (b.shin + b.foot) / (S0.shin + S0.foot), rh = b.head / S0.head;
  const scales = { body: V(tx, ry, tz), head: V(rh, rh, rh), upper: V(ta, b.upperArm / S0.upperArm, ta), fore: V(tf, b.forearm / S0.forearm, tf), hand: V(th, th, th), thigh: V(tl, rThigh, tl), shin: V(tl ** 0.8, rShin, tl ** 0.8) };
  const g = body.scale, knee = KNEE * rShin, hip = crawler ? HIP : knee + (HIP - KNEE) * rThigh;
  const toBody = (y) => hip + (y - HIP) * ry, neckAt = V(0, toBody(body.top) + 0.1 * Math.sqrt(rh) + b.headDrop * 0.6, 0.004 - b.hunch * 0.85);

  /** Joint places of the standing body in its own proportions, and the matrices that take the plain body there. */
  const at = {}, rest = {}, warp = {};
  for (const bone of BONES) {
    const m = body.rest(bone), s = bone.endsWith('L') ? -1 : 1;
    const turn = new THREE.Matrix4().extractRotation(m), scale = bone === 'body' ? scales.body : bone === 'head' ? scales.head : scales[bone.replace(/_arm|arm|[LR]$/g, '')];
    let p;
    if (bone === 'body') p = V(0, 0, 0);
    else if (bone === 'head') p = neckAt;
    else if (bone.startsWith('upper')) p = V(s * body.shoulder * tx, toBody(body.top - 0.035), 0);
    else if (bone.startsWith('forearm')) p = V(0, -ELBOW * scales.upper.y, 0).applyMatrix4(rest[`upper_arm${bone.at(-1)}`]);
    else if (bone.startsWith('hand')) p = V(0, -WRIST * scales.fore.y, 0).applyMatrix4(rest[`forearm${bone.at(-1)}`]);
    else if (bone.startsWith('thigh')) p = V(s * body.hip * tx, hip, 0);
    else p = V(s * body.hip * tx, knee, 0);
    at[bone] = p;
    rest[bone] = turn.setPosition(p);
    warp[bone] = bone === 'body' ? new THREE.Matrix4().makeScale(tx, ry, tz).setPosition(0, hip - HIP * ry, 0) : rest[bone].clone().scale(scale).multiply(m.clone().invert());
  }
  const armY = (p, s) => { const q = p.clone().applyMatrix4(back[s < 0 ? 'L' : 'R']); return -q.y; }, back = Object.fromEntries(['L', 'R'].map((s) => [s, body.rest(`upper_arm${s}`).clone().invert()]));

  // ── What the block model has and lacks ──
  const byName = new Map(old.nodes.map((n) => [n.name, n])), blocks = old.nodes.filter((n) => n.prims), jointOf = (n) => { for (let p = n; p; p = old.nodes[p.parent]) if (JOINTS.includes(p.name)) return p; return null; };
  const names = new Set(blocks.map((n) => n.name.replace(/^block_/, ''))), has = (n) => names.has(n);
  const stump = { L: 0.18, R: 0.24 };
  const lost = (p, joint) => {
    const s = p.x < 0 ? 'L' : 'R', own = joint.endsWith('L') ? 'L' : joint.endsWith('R') ? 'R' : s;
    if (/^(body|skirt|neck)$/.test(joint)) { if (crawler && p.y < HIP - 0.1) return true; if (p.y < 0.8) return !has(`${p.y > KNEE ? 'thigh' : 'shin'}.${s}`); return joint === 'neck' && p.y > body.top + 0.06 ? !has('head') || !(has('torso') || has('neck')) : !has('torso'); }
    if (joint === 'head') return !has('head');
    if (joint.startsWith('hand')) return !has(`hand.${own}`);
    if (/^(arm|upper|forearm)/.test(joint)) return !has(`${armY(p, own === 'L' ? -1 : 1) < ELBOW ? 'upper_arm' : 'forearm'}.${own}`);
    if (crawler) return p.y < HIP - stump[own];
    return !has(`${p.y > KNEE ? 'thigh' : p.y > 0.11 ? 'shin' : 'foot'}.${own}`);
  };

  // ── The body and what it wears ──
  const flesh = new Flesh(body), frame = { bend: (joint) => bend(flesh, joint), rest: (bone) => body.rest(bone), bones: BONES };
  const noise = noiseOf(Math.floor(seeded(recipe.id)() * 1e6)), { worn, dropped } = clothesOf(recipe, noise), hd = new HeadSurface(sex, (recipe.skull ? -1 : clamp(body.fat, -0.6, 1.2)) - (/^h_/.test(recipe.face?.eyes ?? '') ? 0 : 0.18));
  const cover = { torso: true, armTo: 0, legTo: 0 }, finish = finishOf({ recipe, body, cover, noise, armY, lost, garment: () => all.making });
  const all = new Assembly(frame, {
    cut: (p, joint, surface) => (all.making === 'part' || all.making === 'face' ? false : finish.cut(p, joint, surface)),
    paint: (p, n, surface, color, joint) => finish.paint(p, n, surface, color, all.making === 'part' || all.making === 'face' ? 'part' : joint),
  });
  // What the clothes hide is known once they are cut: sewn twice, the first time for the measure alone.
  const plainWear = worn.some((w) => ['trousers', 'suit', 'skirt', 'dress', 'briefs'].includes(w.garment.cut)) || recipe.noPrint || recipe.skull ? [] : [{ garment: { cut: 'briefs', c: '#6e6a62' } }];
  if (sex === 'female' && !recipe.skull && !worn.some((w) => ['shirt', 'suit', 'dress', 'bra'].includes(w.garment.cut))) plainWear.push({ garment: { cut: 'bra', c: '#6e6a62' } });
  const clothes = [...plainWear, ...worn], headless = !has('head');
  Object.assign(cover, wear(new Assembly(frame), body, hd, clothes, recipe.skin));
  const shown = wear(all, body, hd, clothes, recipe.skin);
  all.making = '';
  const { mood, dead } = faceOf(recipe), look = { skin: recipe.skin, eyes: 0x4a3a2a, hair: recipe.hair ?? 0x2a2420, stubble, dead };
  const neck = (rings) => addSkin(all, body, flesh, { ...shown, torso: true, armTo: 0, legTo: 0, under: 0, feet: shown.feet }, recipe.skin, rings);
  if (headless) neck([[V(0.01, 0.4, 0), V(0, 0.4, 0.01), V(-0.01, 0.4, 0)], [V(0.01, 0.41, 0), V(0, 0.41, 0.01), V(-0.01, 0.41, 0)]]);
  else {
    addHead(all, body, hd, look, !recipe.skull && shown.hair !== 'all' && !person.coversEars(hair), neck, [40, 36]);
    if (shown.face) { all.making = 'face'; addFace(all, body, hd, look, mood); all.making = ''; }
    if (hair) addHair(all, body, hd, hair, look.hair, shown.hair);
    if (shown.beard && beard) addBeard(all, body, hd, beard, look.hair);
  }
  const held = blocks.filter((n) => /^(hand|grip)/.test(jointOf(n)?.name ?? '') && !/claw|palm|finger|hand|fist/i.test(n.name)), holds = (s) => recipe.carry && held.some((n) => jointOf(n).name.endsWith(s));
  const both = /two|rifle|pistol|both|thrust/.test(recipe.pose ?? '');
  for (const s of ['L', 'R']) if (has(`hand.${s}`)) addHand(all, body, s, holds(s) || (both && recipe.carry) || recipe.fist ? 'fist' : 'open', shown.hands);

  // ── Special parts ──
  all.making = 'part';
  const fit = fitting({ b, legH, torsoTop, body, hd, scales, person, clothed: { torso: shown.torso ? 0 : 0.012, arm: shown.armTo > 0.6 ? 0.01 : 0, leg: shown.legTo > 0.6 ? 0.012 : 0 } });
  const local = (n) => new THREE.Matrix4().compose(V(...n.p), new THREE.Quaternion(...n.q), V(...n.s));
  const moving = new Set((old.clips[0]?.tracks ?? []).map((t) => t.node));
  /** The first node under its joint on the way to `n` that the effects move (or null), and the matrix from the joint (or that node) to `n`. */
  const chain = (n) => { const m = local(n); let fx = moving.has(n.i) || /^fx_/.test(n.name) ? n : null; let from = m.clone(); if (fx) from = new THREE.Matrix4(); for (let p = old.nodes[n.parent]; p && !JOINTS.includes(p.name) && p.name !== 'root'; p = old.nodes[p.parent]) { if (moving.has(p.i) || /^fx_/.test(p.name)) { fx = p; } if (!fx) from.premultiply(local(p)); m.premultiply(local(p)); } return { fx, from, whole: m }; };
  const kindOf = (n, prim) => (/^(block_)?fx_(puff|smoke|haze)/.test(n.name) && prim.material.kind === 'plain' ? 'haze' : prim.material.kind), surfaceOf = (kind) => (kind === 'plain' ? 'cloth' : kind === 'haze' ? 'clear' : kind);
  const gripOld = (s) => V(...(byName.get(`grip.${s}`)?.p ?? [0, -b.hand * 0.55, 0]));
  /** Joint coordinates of the block rig → the same joint of the plain rounded body. */
  const move = (joint, tool) => {
    const s = joint.at(-1);
    if (tool || joint.startsWith('grip')) { const from = joint.startsWith('grip') ? V(0, 0, 0) : gripOld(s), k = 1 / (th * g); return (p) => p.clone().sub(from).multiplyScalar(k).add(V(0, -GRIP, 0)); }
    if (joint === 'shoulders') { const o = byName.get('shoulders').p; return (p) => fit.body(p.clone().add(V(...o))); }
    return fit[joint] ?? ((p) => p.clone());
  };
  const boneOf = (joint) => (joint === 'shoulders' ? 'body' : joint.replace(/^grip/, 'hand').replace('.', ''));
  const seen = (n) => { const name = n.name.replace(/^block_/, ''); return !BASE.test(name) && !/^(hair|lost-hair-)/.test(name) && !dropped(name); };
  let parts = 0;
  for (const n of blocks) {
    if (!seen(n)) continue;
    const joint = jointOf(n), { fx, whole } = chain(n), name = n.name.replace(/^block_/, '');
    if (fx || !joint) continue;
    // What is held, and what swallows the hand whole, keeps its shape.
    const tool = (recipe.carry && held.includes(n)) || (joint.name.startsWith('hand') && /cudgel|hammer|fist|mace|club|gauntlet-block/i.test(name)), to = move(joint.name, tool), soft = tool ? 0.16 : SHARP.test(name) ? 0.22 : ROUND.test(name) ? 0.5 : 0.34;
    for (const prim of n.prims) {
      const { tris, colors, crease } = softened(prim, soft, 0.055, !tool && EGG.test(name) && !/plate|strap|bag|pack|armou?r/i.test(name) ? 0.85 : 0), done = new Map();
      // A sac keeps its own shape where it hangs; all else is laid on the body point by point.
      const box = new THREE.Box3().setFromPoints(tris), mid = box.getCenter(V(0, 0, 0)).applyMatrix4(whole), own = !tool && /belly|bellows|sac|throat|split-arm|cyst/.test(name) ? to(mid.clone()) : null, size = scales[{ upper_arm: 'upper', forearm: 'fore', shoulders: 'body' }[joint.name.split('.')[0]] ?? joint.name.split('.')[0]] ?? V(1, 1, 1);
      const placed = tris.map((p) => { let q = done.get(p); if (!q) { q = p.clone().applyMatrix4(whole); done.set(p, (q = own ? q.sub(mid).divide(size).divideScalar(g).add(own) : to(q))); } return q; });
      const surface = surfaceOf(prim.material.kind);
      all.add(boneOf(joint.name), placed, colors, surface === 'cloth' && ROUND.test(name) ? 'skin' : surface, { crease });
      parts++;
    }
  }

  // ── Swellings: a hump, a barrel chest, forearms like trash cans ──
  const swells = swellsOf(recipe), ways = { L: body.rest('upper_armL'), R: body.rest('upper_armR') }, fall = (d) => (d >= 1 ? 0 : (1 - d * d) ** 2);
  const wrist = clamp((th / tf) * 1.02, 0.55, 1.7);
  const swell = (v, limb) => {
    if (limb && Math.abs(wrist - 1) > 0.03) { const q = v.applyMatrix4(back[limb]), t = clamp((-q.y - ELBOW - 0.06) / (WRIST - 0.07), 0, 1), k = 1 + (wrist - 1) * t * t * (3 - 2 * t); q.x *= k; q.z *= k; v.applyMatrix4(ways[limb]); }
    for (const w of swells) {
      if (w.arm !== undefined) { if (!limb) continue; const q = v.applyMatrix4(back[limb]), k = 1 + w.k * fall(Math.abs(q.y + w.arm) / w.r); q.x *= k; q.z *= k; v.applyMatrix4(ways[limb]); } else if (!limb) v.addScaledVector(V(...w.out), fall(Math.hypot((v.x - w.at[0]) / w.r[0], (v.y - body.top - w.at[1]) / w.r[1], (v.z - w.at[2]) / w.r[2])));
    }
    return v;
  };

  // ── Into its own proportions ──
  const matrices = BONES.map((n) => warp[n]), turns = matrices.map((m) => new THREE.Matrix3().getNormalMatrix(m)), skinned = all.skinned({}, 'person', new THREE.Skeleton([], [])), p = V(0, 0, 0), n = V(0, 0, 0), q = V(0, 0, 0), r = V(0, 0, 0);
  const side1 = V(0, 0, 0), side2 = V(0, 0, 0);
  for (const { geometry: { attributes: { position, normal, skinIndex, skinWeight } } } of skinned) for (let i = 0; i < position.count; i++) {
    const main = BONES[skinIndex.getX(i)];
    if ((swells.length || Math.abs(wrist - 1) > 0.03) && /^(body|upper|fore)/.test(main)) {
      const limb = main === 'body' ? null : main.at(-1), e = 1e-3;
      p.fromBufferAttribute(position, i); n.fromBufferAttribute(normal, i);
      side1.set(Math.abs(n.y) > 0.7 ? 1 : 0, Math.abs(n.y) > 0.7 ? 0 : 1, 0).cross(n).normalize(); side2.copy(n).cross(side1);
      const a = swell(side1.multiplyScalar(e).add(p), limb), c = swell(side2.multiplyScalar(e).add(p), limb), o = swell(p, limb);
      n.crossVectors(a.sub(o), c.sub(o)).normalize();
      position.setXYZ(i, o.x, o.y, o.z); normal.setXYZ(i, n.x, n.y, n.z);
    }
    p.set(0, 0, 0); n.set(0, 0, 0);
    for (let c = 0; c < 4; c++) { const w = skinWeight.getComponent(i, c); if (!w) continue; const j = skinIndex.getComponent(i, c); p.addScaledVector(q.fromBufferAttribute(position, i).applyMatrix4(matrices[j]), w); n.addScaledVector(r.fromBufferAttribute(normal, i).applyMatrix3(turns[j]).normalize(), w); }
    position.setXYZ(i, p.x * g, p.y * g, p.z * g);
    n.normalize();
    normal.setXYZ(i, n.x, n.y, n.z);
  }

  // ── The rig, in the block model's pose ──
  const root = new THREE.Group(), joints = {};
  root.name = 'root';
  const joint = (name, parent, place) => { const j = BONES.includes(name.replace('.', '')) ? new THREE.Bone() : new THREE.Group(), o = byName.get(name); j.name = name; j.position.copy(place).multiplyScalar(g); if (o) j.quaternion.set(...o.q); (parent ?? root).add(j); joints[name] = j; return j; };
  const oldBody = byName.get('body'), bodyJoint = joint('body', null, V(0, 0, 0)), oldHead = byName.get('head');
  if (oldHead) joint('head', bodyJoint, neckAt.clone().add(V(oldHead.p[0], oldHead.p[1] - (torsoTop + b.neck + b.headDrop), oldHead.p[2] + b.hunch)));
  const shoulders = joint('shoulders', bodyJoint, V(0, toBody(body.top), 0));
  for (const [s, L] of [[-1, 'L'], [1, 'R']]) {
    const out = joint(`arm_out.${L}`, shoulders, at[`upper_arm${L}`].clone().sub(V(0, toBody(body.top), 0)));
    out.rotation.z = s * body.armOut;
    const upper = joint(`upper_arm.${L}`, out, V(0, 0, 0)), fore = joint(`forearm.${L}`, upper, V(0, -ELBOW * scales.upper.y, 0)), hand = joint(`hand.${L}`, fore, V(0, -WRIST * scales.fore.y, 0));
    joint(`grip.${L}`, hand, V(0, -GRIP * th, 0));
    joint(`shin.${L}`, joint(`thigh.${L}`, bodyJoint, at[`thigh${L}`]), V(0, knee - hip, 0));
  }
  bodyJoint.position.set(oldBody.p[0], oldBody.p[1], oldBody.p[2]).multiplyScalar(g * (hip / HIP));

  // Effects: nodes of their own, moved by the looping clip.
  const made = new Map(), toNew = (jn, v) => v.applyMatrix4(body.rest(boneOf(jn))).applyMatrix4(warp[boneOf(jn)]).applyMatrix4(rest[boneOf(jn)].clone().invert()).multiplyScalar(g);
  const material = materials(), coloured = colouring(person);
  const parentFor = (node) => {
    // The new node for an old group that the effects move.
    if (made.has(node.i)) return made.get(node.i);
    const up = old.nodes[node.parent], group = new THREE.Group(), jn = jointOf(node);
    group.name = node.name;
    group.quaternion.set(...node.q);
    group.scale.set(...node.s);
    let parent, shift;
    if (up && !JOINTS.includes(up.name) && up.name !== 'root' && chain(up).fx) { parent = parentFor(up); const k = g; shift = (v) => v.clone().multiplyScalar(k); } else {
      const pre = new THREE.Matrix4(); for (let x = up; x && x !== jn && x.name !== 'root'; x = old.nodes[x.parent]) pre.premultiply(local(x));
      parent = jn ? joints[jn.name] : root;
      const home = V(...node.p), place = jn ? toNew(jn.name.replace(/^grip/, 'hand'), move(jn.name, false)(home.clone().applyMatrix4(pre))) : home.clone().multiplyScalar(g);
      if (jn?.name.startsWith('grip')) place.sub(joints[jn.name].position);
      shift = (v) => v.clone().sub(home).multiplyScalar(g).add(place);
    }
    group.position.copy(shift(V(...node.p)));
    parent.add(group);
    made.set(node.i, group);
    group.userData = {};
    shifts.set(node.i, shift);
    return group;
  }, shifts = new Map();
  for (const n of blocks) {
    if (!seen(n)) continue;
    const { fx, from } = chain(n);
    if (!fx) continue;
    const own = parentFor(fx === n ? n : (() => { let x = n; while (x && !(moving.has(x.i) || /^fx_/.test(x.name))) x = old.nodes[x.parent]; return x; })()), rel = fx === n ? new THREE.Matrix4() : from;
    for (const prim of n.prims) {
      const kind = kindOf(n, prim), haze = kind === 'haze';
      let geometry;
      if (haze) {
        // A puff of smoke: a soft ball.
        const box = new THREE.Box3().setFromPoints(prim.position.map((v) => V(...v))), size = box.getSize(V(0, 0, 0)), look = softened(prim, 0).colors, mid = look[look.length >> 1];
        geometry = new THREE.IcosahedronGeometry(Math.max(size.x, size.y, size.z) * 0.5, 2).translate(...box.getCenter(V(0, 0, 0)).toArray());
        geometry.deleteAttribute('uv');
        const c = new THREE.Color(mid), list = new Float32Array(geometry.attributes.position.count * 3);
        for (let i = 0; i < list.length; i += 3) c.toArray(list, i);
        geometry.setAttribute('color', new THREE.BufferAttribute(list, 3));
      } else { const { tris, colors, crease } = softened(prim, 0.5, 0.09, EGG.test(n.name) ? 0.85 : /drip|orb|bubble/i.test(own.name + n.name) ? 1 : 0); geometry = coloured(tris, colors, crease); geometry.deleteAttribute('uv'); }
      if (/drip/.test(own.name + n.name)) { geometry.computeBoundingBox(); const c = geometry.boundingBox.getCenter(V(0, 0, 0)); geometry.translate(-c.x, -c.y, -c.z).scale(0.45, 0.6, 0.45).translate(c.x, c.y, c.z); }
      geometry.applyMatrix4(rel).scale(g, g, g);
      const mesh = new THREE.Mesh(small(geometry), material(haze ? 'haze' : kind === 'plain' ? 'cloth' : surfaceOf(kind)));
      mesh.name = n.name.startsWith('block_') ? n.name : `block_${n.name}`;
      own.add(mesh);
    }
  }
  const tracks = [];
  for (const t of old.clips[0]?.tracks ?? []) {
    const node = made.get(t.node), shift = shifts.get(t.node);
    if (!node) continue;
    if (t.path === 'translation') tracks.push(new THREE.VectorKeyframeTrack(`${node.uuid}.position`, t.times, t.values.flatMap((v) => shift(V(...v)).toArray())));
    else if (t.path === 'scale') tracks.push(new THREE.VectorKeyframeTrack(`${node.uuid}.scale`, t.times, t.values.flat()));
    else tracks.push(new THREE.QuaternionKeyframeTrack(`${node.uuid}.quaternion`, t.times, t.values.flat()));
  }

  // ── The meshes, on the rig ──
  const bones = BONES.map((x) => joints[x.replace(/([LR])$/, '.$1')] ?? joints[x]), skeleton = new THREE.Skeleton(bones, BONES.map((x) => rest[x].clone().setPosition(at[x].clone().multiplyScalar(g)).invert()));
  const boxes = BONES.map(() => new THREE.Box3()), meshes = [];
  let triangles = 0;
  // Eyes, lips and teeth are small: none of them may go.
  const fk = g * rh * body.head, HEAD = BONES.indexOf('head'), onFace = (x, y, z, bone) => bone === HEAD && Math.abs(x) < 0.076 * fk && z - at.head.z * g < -0.055 * fk && y - at.head.y * g > 0.02 * fk && y - at.head.y * g < 0.172 * fk;
  for (const m of skinned) {
    const { attributes: { position, skinIndex, skinWeight, normal, uv, color } } = m.geometry, kind = [...all.surfaces][meshes.length];
    if (!position.count) { meshes.push(null); continue; }
    for (let i = 0; i < position.count; i++) { const j = skinIndex.getX(i); if (skinWeight.getX(i) > 0.5) boxes[j].expandByPoint(p.fromBufferAttribute(position, i).applyMatrix4(skeleton.boneInverses[j])); }
    const geometry = small(new THREE.BufferGeometry().setAttribute('position', position).setAttribute('normal', normal).setAttribute('color', color).setAttribute('skinIndex', skinIndex).setAttribute('skinWeight', skinWeight), kind === 'cloth' || kind === 'hair' || kind === 'metal' ? uv : null, kind === 'hair' ? undefined : onFace);
    triangles += geometry.index.count / 3;
    const mesh = new THREE.SkinnedMesh(geometry, material(kind));
    mesh.name = kind;
    root.add(mesh);
    mesh.bind(skeleton, new THREE.Matrix4());
    meshes.push(mesh);
  }
  const first = meshes.find(Boolean);
  if (first) first.userData.limbs = Object.fromEntries(BONES.flatMap((x, i) => (boxes[i].isEmpty() ? [] : [[x, [...boxes[i].min.toArray(), ...boxes[i].max.toArray()].map((v) => +v.toFixed(4))]])));

  // Set down where the block model stood.
  const lowOld = lowestOf(old, local), low = () => { root.updateMatrixWorld(true); skeleton.update(); let y = Infinity; for (const m of meshes) if (m) for (let i = 0; i < m.geometry.attributes.position.count; i++) y = Math.min(y, m.getVertexPosition(i, p).y); return y; };
  bodyJoint.position.y += (crawler || Math.abs(lowOld) < 0.07 ? 0 : lowOld) - low();
  return { root, clips: tracks.length ? [new THREE.AnimationClip('FX', -1, tracks)] : [], triangles, parts };
}

function lowestOf(old, local) {
  let low = Infinity;
  const p = V(0, 0, 0), visit = (n, m) => {
    if (/^fx_/.test(n.name)) return;
    const w = m.clone().multiply(local(n));
    for (const prim of n.prims ?? []) for (const v of prim.position) low = Math.min(low, p.set(...v).applyMatrix4(w).y);
    for (const c of n.children) visit(old.nodes[c], w);
  };
  for (const n of old.nodes) if (n.parent < 0) visit(n, new THREE.Matrix4());
  return Number.isFinite(low) ? low : 0;
}
