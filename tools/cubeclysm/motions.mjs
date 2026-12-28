// Combat motions for the standard humanoid rig, taken from Quaternius' Universal Animation Library 1 and 2
// (CC0). Each chosen clip is sampled and its bones' turns carried over to the rig's 13 joints; the result is
// models/cubeclysm/animations/combat_motions.json (format below).
//
//   node tools/cubeclysm/motions.mjs <AnimationLibrary_Godot_Standard.glb> <UAL2_Standard.glb>
//
// Sources: https://opengameart.org/content/universal-animation-library and …/universal-animation-library-2
//
// Format: { fps, joints: [names], clips: { name: { frames, hits?, turns, place } } }. `turns`: per frame and
// joint a quaternion (x y z w, thousandths) about the joint's parent, as the rig's own clips have them;
// `place`: per frame where the body joint is (mm, the standard body). `hits`: the second when a blow lands.
// `stride`: metres a walk covers in one round.
import { readFileSync, writeFileSync } from 'node:fs';
import * as THREE from 'three';

const FPS = 30, HIP = 0.81;
/** Our clip: the pieces it is made of (library, its clip, from and to in frames), and the frame a blow lands. */
export const CLIPS = {
  jab: { of: [[1, 'Punch_Jab', 1]], hits: 5 }, cross: { of: [[1, 'Punch_Cross', 1]], hits: 5.5 }, hook: { of: [[2, 'Melee_Hook'], [2, 'Melee_Hook_Rec', 1]], hits: 8 },
  sword: { of: [[1, 'Sword_Attack', 2, 42]], hits: 9.5 }, slash_a: { of: [[2, 'Sword_Regular_A'], [2, 'Sword_Regular_A_Rec', 1]], hits: 7 },
  slash_b: { of: [[2, 'Sword_Regular_B'], [2, 'Sword_Regular_B_Rec', 1]], hits: 7.5 }, slash_c: { of: [[2, 'Sword_Regular_C']], hits: 19 },
  // The swing back comes at the end of the loop.
  chop: { of: [[2, 'TreeChopping_Loop', 16, 28], [2, 'TreeChopping_Loop', 0, 15]], hits: 17 },
  scratch: { of: [[2, 'Zombie_Scratch', 5]], hits: 13 }, throw: { of: [[2, 'OverhandThrow']], hits: 11 },
  shoot: { of: [[1, 'Pistol_Shoot']] }, hit_chest: { of: [[1, 'Hit_Chest']] }, hit_head: { of: [[1, 'Hit_Head']] },
  knockback: { of: [[2, 'Hit_Knockback', 1]] }, death: { of: [[1, 'Death01', 14, 60]] }, get_up: { of: [[2, 'LayToIdle']] },
  zombie_walk: { of: [[2, 'Zombie_Walk_Fwd_Loop']], strides: true },
};
export const JOINTS = ['body', 'head', 'shoulders', 'upper_armL', 'forearmL', 'handL', 'upper_armR', 'forearmR', 'handR', 'thighL', 'shinL', 'thighR', 'shinR'];
const NAMES = [
  { hips: 'DEF-hips', chest: 'DEF-spine.003', neck: 'DEF-neck', head: 'DEF-head', upper_arm: 'DEF-upper_arm.', forearm: 'DEF-forearm.', hand: 'DEF-hand.', finger: 'DEF-f_middle.01.', thigh: 'DEF-thigh.', shin: 'DEF-shin.', foot: 'DEF-foot.', L: 'L', R: 'R' },
  { hips: 'pelvis', chest: 'spine_03', neck: 'neck_01', head: 'Head', upper_arm: 'upperarm_', forearm: 'lowerarm_', hand: 'hand_', finger: 'middle_01_', thigh: 'thigh_', shin: 'calf_', foot: 'foot_', L: 'l', R: 'r' },
];

function open(path) {
  const b = readFileSync(path), n = b.readUInt32LE(12), j = JSON.parse(b.subarray(20, 20 + n).toString()), bin = b.subarray(28 + n);
  const floats = (i) => {
    const a = j.accessors[i], v = j.bufferViews[a.bufferView], size = { SCALAR: 1, VEC3: 3, VEC4: 4 }[a.type];
    if (a.componentType !== 5126 || v.byteStride) throw new Error(`accessor ${i} is not plain floats`);
    const at = (v.byteOffset ?? 0) + (a.byteOffset ?? 0), out = new Float32Array(a.count * size);
    for (let k = 0; k < out.length; k++) out[k] = bin.readFloatLE(at + k * 4);
    return out;
  };
  const parent = new Map(j.nodes.flatMap((x, i) => (x.children ?? []).map((c) => [c, i])));
  const id = new Map(j.nodes.map((x, i) => [x.name, i]));
  const clips = new Map((j.animations ?? []).map((a) => [a.name, a.channels.map((c) => ({ node: c.target.node, path: c.target.path, times: floats(a.samplers[c.sampler].input), values: floats(a.samplers[c.sampler].output), step: a.samplers[c.sampler].interpolation === 'STEP' }))]));
  /** Every node's place and turn in the world at `t` of a clip (null: at rest). */
  const pose = (clip, t) => {
    const local = j.nodes.map((x) => ({ p: new THREE.Vector3(...(x.translation ?? [0, 0, 0])), q: new THREE.Quaternion(...(x.rotation ?? [0, 0, 0, 1])) }));
    for (const c of clip ? clips.get(clip) : []) {
      if (c.path === 'scale') continue;
      let i = 0;
      while (i < c.times.length - 1 && c.times[i + 1] <= t) i++;
      const next = Math.min(i + 1, c.times.length - 1), k = c.step || next === i ? 0 : Math.max(0, (t - c.times[i]) / (c.times[next] - c.times[i]));
      if (c.path === 'rotation') local[c.node].q.fromArray(c.values, i * 4).slerp(new THREE.Quaternion().fromArray(c.values, next * 4), k).normalize();
      else local[c.node].p.fromArray(c.values, i * 3).lerp(new THREE.Vector3().fromArray(c.values, next * 3), k);
    }
    const done = new Map();
    const world = (i) => {
      if (done.has(i)) return done.get(i);
      const up = parent.has(i) ? world(parent.get(i)) : { p: new THREE.Vector3(), q: new THREE.Quaternion() };
      const w = { p: local[i].p.clone().applyQuaternion(up.q).add(up.p), q: up.q.clone().multiply(local[i].q) };
      done.set(i, w);
      return w;
    };
    return (name) => world(id.get(name));
  };
  const length = (clip) => Math.max(...clips.get(clip).map((c) => c.times[c.times.length - 1]));
  return { pose, length };
}

const DOWN = new THREE.Vector3(0, -1, 0), UP = new THREE.Vector3(0, 1, 0), ABOUT = new THREE.Quaternion().setFromAxisAngle(UP, Math.PI);
/** The libraries face +Z, the rig −Z. */
const face = (q) => ABOUT.clone().multiply(q).multiply(ABOUT.clone().invert());
const turned = (v) => new THREE.Vector3(-v.x, v.y, -v.z);

function retarget(of) {
  const at = of.flatMap(([n, clip, from = 0, to = Math.round(libs[n - 1].length(clip) * FPS)]) => Array.from({ length: to - from + 1 }, (_, i) => ({ n, clip, f: from + i })));
  const turns = [], place = [];
  for (const { n, clip, f } of at) frame(libs[n - 1], NAMES[n - 1], clip, f, turns, place);
  return { frames: at.length, turns, place };
}

function frame(lib, N, clip, f, turns, place) {
  const rest = lib.pose(null, 0), hips0 = rest(N.hips).p.y;
  /** The turn that takes a limb hanging straight down to where the library's own rest pose has it. */
  const hangs = (from, to) => new THREE.Quaternion().setFromUnitVectors(DOWN, turned(rest(to).p.clone().sub(rest(from).p)).normalize());
  const now = lib.pose(clip, Math.min(f / FPS, lib.length(clip)));
  const D = (name) => face(now(name).q.clone().multiply(rest(name).q.clone().invert()));
  const limb = (name, to) => D(name).multiply(hangs(name, to));
  const chest = D(N.chest), body = D(N.hips).slerp(chest, 0.5);
  // The trunk is one block: it points from the hips to the neck.
  const spine = (p) => turned(p(N.neck).p.clone().sub(p(N.hips).p)).normalize();
  body.premultiply(new THREE.Quaternion().setFromUnitVectors(spine(rest).applyQuaternion(body), spine(now)));
  const world = { body, shoulders: chest, head: D(N.head) };
  for (const s of ['L', 'R']) {
    const n = (part) => N[part] + N[s];
    world[`upper_arm${s}`] = limb(n('upper_arm'), n('forearm'));
    world[`forearm${s}`] = limb(n('forearm'), n('hand'));
    // The elbow is a hinge: the upper arm turns so that the forearm bends forward in it, and what the
    // forearm twisted goes to the wrist (a sleeve would wring).
    const upper = world[`upper_arm${s}`], fore = DOWN.clone().applyQuaternion(world[`forearm${s}`]), own = fore.clone().applyQuaternion(upper.clone().invert());
    const roll = Math.atan2(-own.x, -own.z), bent = Math.hypot(own.x, own.z), k = Math.min(1, Math.max(0, (bent - 0.15) / 0.35));
    upper.multiply(new THREE.Quaternion().setFromAxisAngle(UP, roll * k));
    world[`forearm${s}`] = upper.clone().multiply(new THREE.Quaternion().setFromUnitVectors(DOWN, fore.applyQuaternion(upper.clone().invert())));
    world[`hand${s}`] = limb(n('hand'), n('finger'));
    world[`thigh${s}`] = limb(n('thigh'), n('shin'));
    world[`shin${s}`] = limb(n('shin'), n('foot'));
  }
  const up = (j) => (j === 'body' ? null : /^(head|shoulders|thigh)/.test(j) ? 'body' : j.startsWith('upper_arm') ? 'shoulders' : j.replace('forearm', 'upper_arm').replace('hand', 'forearm').replace('shin', 'thigh'));
  for (const j of JOINTS) {
    const q = up(j) ? world[up(j)].clone().invert().multiply(world[j]) : world[j].clone();
    if (turns.length >= JOINTS.length * 4) { const b = turns.length - JOINTS.length * 4; if (q.x * turns[b] + q.y * turns[b + 1] + q.z * turns[b + 2] + q.w * turns[b + 3] < 0) q.set(-q.x, -q.y, -q.z, -q.w); }
    turns.push(...q.toArray().map((v) => Math.round(v * 1000)));
  }
  const h = now(N.hips).p, at = turned(new THREE.Vector3(h.x, h.y, h.z)).multiplyScalar(HIP / hips0).sub(new THREE.Vector3(0, HIP, 0).applyQuaternion(world.body));
  place.push(...at.toArray().map((v) => Math.round(v * 1000)));
}

/** Metres a loop in place walks: how far the lower foot goes back, all the way round. */
function strideOf([[n, clip]]) {
  const lib = libs[n - 1], N = NAMES[n - 1], frames = Math.round(lib.length(clip) * FPS), scale = HIP / lib.pose(null, 0)(N.hips).p.y;
  const feet = Array.from({ length: frames + 1 }, (_, f) => { const at = lib.pose(clip, Math.min(f / FPS, lib.length(clip))); return ['L', 'R'].map((s) => at(N.foot + N[s]).p); });
  let far = 0;
  for (let f = 1; f <= frames; f++) { const i = feet[f][0].y < feet[f][1].y ? 0 : 1; far += Math.max(0, feet[f - 1][i].z - feet[f][i].z); }
  return Math.round(far * scale * 1000) / 1000;
}

const libs = process.argv.slice(2, 4).map(open), clips = {};
for (const [name, { of, hits, strides }] of Object.entries(CLIPS)) clips[name] = { ...(hits === undefined ? {} : { hits: hits / FPS }), ...(strides ? { stride: strideOf(of) } : {}), ...retarget(of) };
const out = { source: 'Universal Animation Library 1 and 2 by Quaternius, CC0 1.0', fps: FPS, joints: JOINTS, clips };
const file = new URL('../../models/cubeclysm/animations/combat_motions.json', import.meta.url);
writeFileSync(file, `${JSON.stringify(out)}\n`);
console.log(Object.entries(clips).map(([k, c]) => `${k} ${c.frames}`).join(', '));
