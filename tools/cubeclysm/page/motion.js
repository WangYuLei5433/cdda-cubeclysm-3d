// Shared humanoid motion (docs/standard.zh.md 2.1): the clips every humanoid on the standard
// rig plays, built on a neutral standing body and exported with it as one file, so the studio
// previews them and engines apply them to any humanoid by joint name.
//
// Each clip is a function of the cycle phase (0..1) giving joint rotations (Euler XYZ, radians,
// signs as in the standard: +x swings an arm or a thigh forward, −x bends a knee). It is sampled
// into quaternion tracks on the joints. Clips key rotations only, so they fit every body type;
// the `body` position track is the standard body's own height for each frame (feet, or hands
// and chest, on the ground), a reference for viewers: engines ground the model themselves.
//
// Locomotion clips loop and carry a stride: the metres one cycle covers, so an engine advances
// them by distance walked (feet never slide). Hold poses key only the arms that hold something;
// an engine plays them over the locomotion's other joints.
import * as THREE from 'three';

/** The motion file's recipe id (tools/cubeclysm/bind.mjs binds it as the set's humanoidMotion). */
export const MOTION_ID = 'humanoid_motion';

const TAU = Math.PI * 2;
const sin = (p, k = 1, o = 0) => Math.sin(TAU * p * k + o);
const cos = (p, k = 1, o = 0) => Math.cos(TAU * p * k + o);
const pos = (v) => Math.max(0, v);

/** Joint names of the standard rig. */
const ARMS = ['shoulders', 'upper_arm.L', 'upper_arm.R', 'forearm.L', 'forearm.R', 'hand.L', 'hand.R'];
const ALL = ['body', 'head', ...ARMS, 'thigh.L', 'thigh.R', 'shin.L', 'shin.R'];

/** Arm z (sideways) for "inward" (towards the body's centre): +z on the left arm, −z on the right. */
const inward = (L, a) => (L === 'L' ? a : -a);

/**
 * Standing at ease (Stand): the weight on the right leg for the first half, on the left for the
 * second, going over in about two seconds at 0 and ½. +1: on the right, −1: on the left.
 */
const STAND = 23, BREATHS = 5;
const weight = (p) => {
  const t = ((((p % 1) + 1) % 1) * 2) % 1, off = Math.min(t, 1 - t) * (STAND / 2), k = Math.min(1, off / 1.05);
  const s = k * (1.5 - 0.5 * k * k), first = (((p % 1) + 1) % 1) < 0.5;
  return first ? s : -s;
};
/** `k`: how far the weight goes over (1: all of it on one leg; little: on both, feet apart). */
function stand(p, k = 1) {
  // The hips go first, the shoulders and the head after them.
  const s = weight(p) * k, late = weight(p - 0.35 / STAND) * k, last = weight(p - 0.6 / STAND) * k;
  // In quicker than out; the arms follow the chest a little later.
  const breath = (o) => { const a = TAU * p * BREATHS - o; return Math.sin(a + 0.35 * Math.sin(a)); };
  const b = breath(0), arm = breath(0.7), hand = breath(1.2);
  const roll = 0.1 * s, slope = -0.165 * late;
  // An arm hangs plumb whatever the trunk and the shoulders do, clear of the hip that stands out.
  const out = (S) => -(roll + slope) + S * (0.03 + 0.085 * Math.max(0, S * s) + 0.03 * arm);
  const pose = {
    body: [0.006 + 0.021 * b, 0.1 * s, roll],
    head: [-0.022 - 0.024 * b, -0.08 * last, -0.75 * roll - 0.045 * last],
    shoulders: [0, -0.13 * late, slope],
  };
  for (const [L, S] of [['L', -1], ['R', 1]]) {
    // Over the standing leg the arm hangs, a little back; the other is bent before the hip.
    const f = (1 - S * late) / 2;
    pose[`upper_arm.${L}`] = [-0.07 + 0.2 * f + 0.034 * arm, S * (0.1 + 0.16 * f), out(S)];
    pose[`forearm.${L}`] = [0.13 + 0.48 * f + 0.05 * hand, 0, 0];
    pose[`hand.${L}`] = [0.05, S * 0.3, -S * 0.04];
    // The leg that is free: its knee bent, the foot out and ahead. Engines set both feet down
    // where they stay (Vox: idle.ts); this is the standard body's.
    const knee = 0.04 + 0.42 * Math.max(0, -S * s), side = S * (0.07 + 0.06 * (1 - k)) - (0.055 * s) / 0.81 - roll * 0.4;
    pose[`thigh.${L}`] = [knee * 0.6 + (L === 'L' ? 0.03 : -0.03), -S * 0.3, side];
    pose[`shin.${L}`] = [-knee, 0, 0];
  }
  // The hips over the standing leg.
  return { pose, at: [0.04 * s + 0.885 * roll, 0] };
}

/**
 * The clips. `pose(p)` returns joint → [x, y, z]; joints it leaves out stay at rest (0).
 * `stride`: metres per cycle (locomotion). `frames`: samples per cycle. `at(p)`: where the body
 * is (x, z), for one that moves over its feet.
 */
export const MOTIONS = {
  // Standing upright: a slow breath, arms hanging a little off the body.
  Idle: {
    duration: 3, frames: 12, joints: ALL,
    pose: (p) => ({
      body: [0.012 * sin(p), 0, 0],
      head: [0.03 * sin(p, 1, 0.6), 0, 0],
      'upper_arm.L': [0.03 * sin(p, 1, 1), 0, -0.05], 'upper_arm.R': [0.03 * sin(p, 1, 1), 0, 0.05],
      'forearm.L': [0.1, 0, 0], 'forearm.R': [0.1, 0, 0],
    }),
  },
  // Standing at ease, for people (Idle stays the monsters', whose own poses are turned by it):
  // the weight on one leg, then the other; breathing. `breaths` in a cycle.
  Stand: { duration: STAND, frames: 184, joints: ALL, breaths: BREATHS, pose: (p) => stand(p).pose, at: (p) => stand(p).at },
  // The same with the weight on both feet, set apart: in step with Stand, to go over into it.
  StandEven: { duration: STAND, frames: 184, joints: ALL, breaths: BREATHS, pose: (p) => stand(p, 0.22).pose, at: (p) => stand(p, 0.22).at },
  // Walking: thighs swing ±24°, the knee bends through the forward swing, the arms swing
  // opposite to the legs, a slight lean and shoulder twist.
  Walk: {
    duration: 1, frames: 16, stride: 1.6, joints: ALL,
    pose: (p) => ({
      body: [-0.04, 0.05 * sin(p), 0],
      head: [0.03, -0.04 * sin(p), 0],
      'thigh.L': [0.42 * sin(p), 0, 0], 'thigh.R': [-0.42 * sin(p), 0, 0],
      'shin.L': [-(0.08 + 0.6 * pos(cos(p))), 0, 0], 'shin.R': [-(0.08 + 0.6 * pos(-cos(p))), 0, 0],
      'upper_arm.L': [-0.34 * sin(p), 0, -0.06], 'upper_arm.R': [0.34 * sin(p), 0, 0.06],
      'forearm.L': [0.2 + 0.18 * pos(-sin(p)), 0, 0], 'forearm.R': [0.2 + 0.18 * pos(sin(p)), 0, 0],
    }),
  },
  // Running: long strides, the trailing shin kicked high, arms pumping with bent elbows,
  // the body leaning into the run.
  Run: {
    duration: 0.62, frames: 16, stride: 2.8, joints: ALL,
    pose: (p) => ({
      body: [-0.2, 0.08 * sin(p), 0],
      head: [0.14, -0.06 * sin(p), 0],
      'thigh.L': [0.15 + 0.8 * sin(p), 0, 0], 'thigh.R': [0.15 - 0.8 * sin(p), 0, 0],
      'shin.L': [-(0.25 + 1.3 * pos(cos(p, 1, 0.4))), 0, 0], 'shin.R': [-(0.25 + 1.3 * pos(-cos(p, 1, 0.4))), 0, 0],
      'upper_arm.L': [0.1 - 0.75 * sin(p), 0, -0.08], 'upper_arm.R': [0.1 + 0.75 * sin(p), 0, 0.08],
      'forearm.L': [1.25, 0, 0], 'forearm.R': [1.25, 0, 0],
    }),
  },
  // Crouched walking: hips low (thighs forward, shins back), the torso bent over, small steps,
  // arms forward and bent for balance.
  Crouch: {
    duration: 1.3, frames: 16, stride: 1.0, joints: ALL,
    pose: (p) => ({
      body: [-0.35, 0.04 * sin(p), 0],
      head: [0.32, 0, 0],
      'thigh.L': [0.95 + 0.3 * sin(p), 0, -0.1], 'thigh.R': [0.95 - 0.3 * sin(p), 0, 0.1],
      'shin.L': [-(1.5 + 0.3 * pos(cos(p))), 0, 0], 'shin.R': [-(1.5 + 0.3 * pos(-cos(p))), 0, 0],
      'upper_arm.L': [0.3 - 0.15 * sin(p), 0, -0.1], 'upper_arm.R': [0.3 + 0.15 * sin(p), 0, 0.1],
      'forearm.L': [0.7, 0, 0], 'forearm.R': [0.7, 0, 0],
    }),
  },
  // Crawling on the belly (prone): the body flat, head up, the arms reaching forward in turn
  // and pulling, the legs pushing with the knees. `center`: the body tips over its feet, so it
  // is moved back to lie centred on the origin (the tile), not a body length ahead of it.
  Crawl: {
    duration: 1.6, frames: 16, stride: 0.7, joints: ALL, center: true,
    pose: (p) => ({
      body: [-1.4, 0.06 * sin(p), 0],
      head: [1.15, 0, 0],
      'upper_arm.L': [2.55 + 0.35 * sin(p), 0, -0.2], 'upper_arm.R': [2.55 - 0.35 * sin(p), 0, 0.2],
      'forearm.L': [0.15 + 0.5 * pos(-sin(p)), 0, 0], 'forearm.R': [0.15 + 0.5 * pos(sin(p)), 0, 0],
      'thigh.L': [-0.05 + 0.25 * pos(sin(p)), 0, -0.25], 'thigh.R': [-0.05 + 0.25 * pos(-sin(p)), 0, 0.25],
      'shin.L': [-(0.3 + 0.9 * pos(sin(p))), 0, 0], 'shin.R': [-(0.3 + 0.9 * pos(-sin(p))), 0, 0],
    }),
  },
  // Holding poses (arms only). The held item hangs in grip.R (and grip.L for two hands).
  HoldOne: { hold: true, joints: ['upper_arm.R', 'forearm.R', 'hand.R'], pose: () => ({ 'upper_arm.R': [0.35, 0, inward('R', -0.06)], 'forearm.R': [1.0, 0, 0] }) },
  HoldTwo: {
    hold: true, joints: ['upper_arm.L', 'upper_arm.R', 'forearm.L', 'forearm.R', 'hand.L', 'hand.R'],
    pose: () => ({ 'upper_arm.R': [0.55, 0, inward('R', 0.15)], 'forearm.R': [1.1, 0, 0], 'upper_arm.L': [0.75, 0, inward('L', 0.35)], 'forearm.L': [1.2, 0, 0] }),
  },
  HoldPistol: {
    hold: true, joints: ['upper_arm.L', 'upper_arm.R', 'forearm.L', 'forearm.R', 'hand.L', 'hand.R'],
    pose: () => ({ 'upper_arm.R': [1.45, 0, inward('R', 0.1)], 'forearm.R': [0.05, 0, 0], 'upper_arm.L': [1.3, 0, inward('L', 0.4)], 'forearm.L': [0.25, 0, 0] }),
  },
  HoldRifle: {
    hold: true, joints: ['upper_arm.L', 'upper_arm.R', 'forearm.L', 'forearm.R', 'hand.L', 'hand.R'],
    pose: () => ({ 'upper_arm.R': [0.75, 0, inward('R', -0.1)], 'forearm.R': [1.35, 0, 0], 'upper_arm.L': [1.35, 0, inward('L', 0.35)], 'forearm.L': [0.3, 0, 0] }),
  },
  HoldLight: { hold: true, joints: ['upper_arm.R', 'forearm.R', 'hand.R'], pose: () => ({ 'upper_arm.R': [1.2, 0, 0], 'forearm.R': [0.15, 0, 0] }) },
  HoldCarry: {
    hold: true, joints: ['upper_arm.L', 'upper_arm.R', 'forearm.L', 'forearm.R', 'hand.L', 'hand.R'],
    pose: () => ({ 'upper_arm.R': [0.55, 0, inward('R', 0.12)], 'forearm.R': [1.45, 0, 0], 'upper_arm.L': [0.55, 0, inward('L', 0.12)], 'forearm.L': [1.45, 0, 0] }),
  },
};

/**
 * Sample every clip on a built humanoid (`root`, its `blocks` for grounding) into glTF-ready
 * AnimationClips, and describe them for engines (root.userData.motion → the root node's
 * extras). Leaves the rig at rest.
 */
export function motionClips(root, blocks) {
  const joints = Object.fromEntries(ALL.map((name) => [name, root.getObjectByName(name)]));
  for (const [name, j] of Object.entries(joints)) if (!j) throw new Error(`motion: no joint ${name}`);
  const rest = Object.fromEntries(ALL.map((name) => [name, { q: joints[name].quaternion.clone(), p: joints[name].position.clone() }]));
  const body = joints.body;
  const euler = new THREE.Euler();
  const q = new THREE.Quaternion();
  /** Lift the body so the lowest block rests on y = 0 (as humanoid.js ground()); `center`: also centre it on the origin. */
  const ground = (center) => {
    root.updateMatrixWorld(true);
    const box = new THREE.Box3();
    for (const bl of blocks) {
      if (/^fx_/.test(bl.parent.name)) continue;
      box.union(bl.box.clone().applyMatrix4(bl.parent.matrixWorld));
    }
    if (box.isEmpty()) return;
    body.position.y -= box.min.y;
    if (center) body.position.z -= (box.min.z + box.max.z) / 2;
  };
  const apply = (pose, center = false) => {
    for (const name of ALL) {
      joints[name].quaternion.copy(rest[name].q);
      joints[name].position.copy(rest[name].p);
      const r = pose[name];
      if (r) joints[name].quaternion.multiply(q.setFromEuler(euler.set(r[0], r[1], r[2])));
    }
    ground(center);
  };
  const clips = [];
  const info = {};
  for (const [name, m] of Object.entries(MOTIONS)) {
    const frames = m.frames ?? 1;
    const duration = m.duration ?? 1;
    const times = [];
    const values = Object.fromEntries(m.joints.map((j) => [j, []]));
    const height = [];
    for (let f = 0; f <= frames; f++) {
      const p = f / frames;
      apply(m.pose(p), m.center);
      if (m.at) { const [x, z] = m.at(p); body.position.x += x; body.position.z += z; }
      times.push(p * duration);
      for (const j of m.joints) values[j].push(...joints[j].quaternion.toArray());
      height.push(...body.position.toArray());
    }
    // Tracks address joints by uuid: their names hold dots, which a track name cannot.
    const tracks = m.joints.map((j) => new THREE.QuaternionKeyframeTrack(`${joints[j].uuid}.quaternion`, times, values[j]));
    if (!m.hold) tracks.push(new THREE.VectorKeyframeTrack(`${body.uuid}.position`, times, height));
    clips.push(new THREE.AnimationClip(name, duration, tracks));
    info[name] = { kind: m.hold ? 'hold' : 'locomotion', duration, ...(m.stride ? { stride: m.stride } : {}), ...(m.breaths ? { breaths: m.breaths } : {}), joints: m.joints };
  }
  apply({});
  root.userData.motion = { version: 1, clips: info };
  return clips;
}
