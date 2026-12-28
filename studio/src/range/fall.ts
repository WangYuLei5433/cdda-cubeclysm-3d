// A body that has lost its footing: its limbs are handed to a physics engine (Rapier, Apache-2.0) as jointed
// blocks, thrown by the blow, and left to come to rest on the ground. Looks only: who falls, and on which
// tile the body lies, is the engine's; a pull keeps it there.
import type RAPIER from '@dimforge/rapier3d-compat';
import * as THREE from 'three';

type Rapier = typeof RAPIER;
let rapier: Rapier | null = null;
/** Loaded when first wanted (2 MB). */
export const loadPhysics = async (): Promise<void> => { const m = (await import('@dimforge/rapier3d-compat')).default; await m.init(); rapier = m; };
export const physicsReady = (): boolean => rapier !== null;

/** Around the fall, in the world's metres. */
export interface Place {
  ground: number;
  /** The middle of the tile the engine has the body on, now. */
  middle: () => THREE.Vector3;
  walls: THREE.Box3[];
}
/** A box of the body, on what carries it. */
export interface Block { on: THREE.Object3D; box: THREE.Box3 }
export interface Push { way: THREE.Vector3; power: number; joint: string }

/** Each part: what carries it, its weight (kg), and how far it turns from hanging straight: about x, and to the sides (radians). */
const PARTS: [name: string, on: string | null, mass: number, bend: [number, number], side: number][] = [
  ['body', null, 36, [0, 0], 0], ['head', 'body', 5, [-0.7, 0.6], 0.5],
  ['upper_armL', 'body', 3, [-0.8, 2.7], 1.2], ['forearmL', 'upper_armL', 2, [0, 2.3], 0.08], ['upper_armR', 'body', 3, [-0.8, 2.7], 1.2], ['forearmR', 'upper_armR', 2, [0, 2.3], 0.08],
  ['thighL', 'body', 9, [-0.35, 1.7], 0.5], ['shinL', 'thighL', 5, [-2.3, 0], 0.06], ['thighR', 'body', 9, [-0.35, 1.7], 0.5], ['shinR', 'thighR', 5, [-2.3, 0], 0.06],
];
const STEP = 1 / 120;
/** The middle of a lying body, up from its feet (m, the standard body). */
export const MIDDLE = 0.95;
/** Seconds it lies still before it is left alone, and the longest it is moved. */
const CALM = 0.2, LONGEST = 3;
/** No part goes faster (m/s, radians/s): nothing is flung, whatever it is caught on. */
const FASTEST = 4.5, WHIRL = 9;
/** From when to when the body is brought to the middle of its tile (s). */
const HOME = [0.15, 1.1];
const X = new THREE.Vector3(1, 0, 0);

interface Part { joint: THREE.Object3D; body: RAPIER.RigidBody; on: Part | null; bend: [number, number]; side: number; from: THREE.Quaternion;
  /** How hard it is to turn in its joint, about its own axes. */
  inertia: THREE.Vector3 }

const vec = (v: { x: number; y: number; z: number }) => new THREE.Vector3(v.x, v.y, v.z);
const quat = (q: { x: number; y: number; z: number; w: number }) => new THREE.Quaternion(q.x, q.y, q.z, q.w);
/** A turn as axis · angle, the short way. */
function spin(q: THREE.Quaternion): THREE.Vector3 {
  const s = q.w < 0 ? -1 : 1, v = new THREE.Vector3(q.x, q.y, q.z).multiplyScalar(s), l = v.length();
  return l < 1e-6 ? v.set(0, 0, 0) : v.multiplyScalar((2 * Math.atan2(l, Math.abs(q.w))) / l);
}

export class Fall {
  private readonly world: RAPIER.World;
  private readonly parts: Part[] = [];
  private time = 0;
  private calm = 0;
  /** When it was down. */
  private landed: number | null = null;
  private owed = 0;
  done = false;
  private readonly way: THREE.Vector3;

  /** `size`: the body over the standard one; `blocks`: what it is made of. */
  constructor(private readonly model: THREE.Object3D, private readonly joints: Map<string, THREE.Object3D>, private readonly place: Place, push: Push, private readonly size: number, blocks: Block[]) {
    this.way = push.way;
    const R = rapier!;
    this.world = new R.World({ x: 0, y: -9.81, z: 0 });
    this.world.timestep = STEP;
    const { ground, walls } = place, middle = place.middle();
    // The trunk meets the lower limbs; these meet each other; all meet the ground.
    const WORLD = 1, TRUNK = 2, NEAR = 4, FAR = 8, groups = (is: number, meets: number) => (is << 16) | meets;
    this.world.createCollider(R.ColliderDesc.cuboid(20, 0.5, 20).setTranslation(middle.x, ground - 0.5, middle.z).setFriction(0.9).setCollisionGroups(groups(WORLD, 0xffff)));
    for (const w of walls) {
      const c = w.getCenter(new THREE.Vector3()), h = w.getSize(new THREE.Vector3()).multiplyScalar(0.5);
      this.world.createCollider(R.ColliderDesc.cuboid(h.x, h.y, h.z).setTranslation(c.x, c.y, c.z).setFriction(0.5).setCollisionGroups(groups(WORLD, 0xffff)));
    }
    model.updateWorldMatrix(true, true);
    const boxes = this.boxes(blocks), made = new Map<string, Part>(), scale = model.getWorldScale(new THREE.Vector3()).x;
    for (const [name, on, mass, bend, side] of PARTS) {
      const joint = joints.get(name);
      if (!joint) continue;
      const parent = on ? made.get(on) ?? null : null;
      if (on && !parent) continue;
      const p = joint.getWorldPosition(new THREE.Vector3()), q = joint.getWorldQuaternion(new THREE.Quaternion());
      const hit = push.joint === name ? 1 : 0;
      const v = push.way.clone().multiplyScalar(0.25 + 0.55 * push.power + hit * 0.9 * push.power).setY(0);
      // The higher, the faster: it goes over, it does not slide.
      v.multiplyScalar(0.35 + 0.65 * Math.min(1.2, (p.y - ground) / (1.3 * size) + (name === 'body' ? 0.6 : 0)));
      const body = this.world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(p.x, p.y, p.z).setRotation(q).setLinvel(v.x, v.y, v.z).setLinearDamping(0.15).setAngularDamping(1.2).setCcdEnabled(true));
      const box = boxes.get(name) ?? new THREE.Box3(new THREE.Vector3(-0.06, -0.3, -0.06), new THREE.Vector3(0.06, 0, 0.06));
      const c = box.getCenter(new THREE.Vector3()).multiplyScalar(scale), h = box.getSize(new THREE.Vector3()).multiplyScalar(scale / 2), round = Math.min(0.025, Math.min(h.x, h.y, h.z) * 0.4);
      const is = name === 'body' ? TRUNK : /^(forearm|shin|head)/.test(name) ? FAR : NEAR;
      this.world.createCollider(R.ColliderDesc.roundCuboid(Math.max(0.02, h.x - round), Math.max(0.02, h.y - round), Math.max(0.02, h.z - round), round).setTranslation(c.x, c.y, c.z).setMass(mass * size ** 3).setFriction(0.8).setRestitution(0.05).setCollisionGroups(groups(is, is === TRUNK ? WORLD | FAR : is === FAR ? WORLD | TRUNK | FAR : WORLD)), body);
      const part: Part = { joint, body, on: parent, bend, side, from: new THREE.Quaternion(), inertia: new THREE.Vector3((h.y ** 2 + h.z ** 2) / 3 + c.y ** 2 + c.z ** 2, (h.x ** 2 + h.z ** 2) / 3 + c.x ** 2 + c.z ** 2, (h.x ** 2 + h.y ** 2) / 3 + c.x ** 2 + c.y ** 2).multiplyScalar(mass * size ** 3) };
      if (parent) {
        const at = p.clone().sub(vec(parent.body.translation())).applyQuaternion(quat(parent.body.rotation()).invert());
        this.world.createImpulseJoint(R.JointData.spherical(at, { x: 0, y: 0, z: 0 }), parent.body, body, true).setContactsEnabled(false);
        part.from = quat(parent.body.rotation()).invert().multiply(q);
      }
      made.set(name, part);
      this.parts.push(part);
    }
    // Over it goes, about the axis across the blow.
    const over = new THREE.Vector3(push.way.z, 0, -push.way.x).multiplyScalar(0.5 + 0.9 * push.power);
    this.parts[0].body.setAngvel(over, true);
  }

  /** Each part's blocks as one box in its joint's frame (own units). */
  private boxes(blocks: Block[]): Map<string, THREE.Box3> {
    const out = new Map<string, THREE.Box3>(), m = new THREE.Matrix4();
    for (const { on, box } of blocks) {
      for (let o: THREE.Object3D | null = on; o && o !== this.model.parent; o = o.parent) {
        const name = PARTS.find(([n]) => this.joints.get(n) === o)?.[0];
        if (!name) continue;
        const own = box.clone().applyMatrix4(m.copy(o.matrixWorld).invert().multiply(on.matrixWorld));
        out.set(name, (out.get(name) ?? new THREE.Box3()).union(own));
        break;
      }
    }
    return out;
  }

  /** Advance, and put the body where its parts are. */
  update(dt: number): void {
    if (this.done) return;
    this.owed = Math.min(this.owed + dt, 0.1);
    while (this.owed >= STEP) { this.owed -= STEP; this.step(); }
    this.write();
    if (this.calm > CALM || this.time > LONGEST) { this.done = true; this.world.free(); }
  }

  private step(): void {
    this.time += STEP;
    // It gives way: held as it stood at first, limp soon after.
    const hold = Math.max(0, 1 - this.time / 0.4) ** 2;
    // Once down it soon lies still.
    if (this.landed === null) {
      const middle = vec(this.parts[0].body.translation()).add(new THREE.Vector3(0, MIDDLE * this.size, 0).applyQuaternion(quat(this.parts[0].body.rotation()))).y - this.place.ground;
      if ((this.time > 0.5 && middle < 0.3 * this.size) || this.time > LONGEST - 0.6) this.landed = this.time;
    }
    const quiet = this.landed === null ? 0 : Math.max(0, this.time - this.landed - 0.15) * 14;
    if (quiet > 0) for (const p of this.parts) { p.body.setLinearDamping(0.15 + quiet); p.body.setAngularDamping(1.2 + quiet); }
    // Nobody stays sitting or on their knees: over, the way it leans already.
    const trunk$ = this.parts[0].body, up = new THREE.Vector3(0, 1, 0).applyQuaternion(quat(trunk$.rotation()));
    if (up.y > 0.1 && this.time > 0.1) {
      const lean = up.clone().setY(0), way = lean.length() > 0.15 ? lean.normalize() : this.way;
      trunk$.setAngvel(vec(trunk$.angvel()).add(new THREE.Vector3(way.z, 0, -way.x).multiplyScalar((14 / this.size) * STEP)), true);
    }
    let speed = 0;
    for (const p of this.parts) {
      speed = Math.max(speed, vec(p.body.linvel()).length(), vec(p.body.angvel()).length() * 0.25);
      if (!p.on) continue;
      const q = quat(p.on.body.rotation()), now = q.clone().invert().multiply(quat(p.body.rotation()));
      // Within its bounds, else back to them.
      const about = 2 * Math.atan2(now.x, now.w), angle = Math.atan2(Math.sin(about), Math.cos(about));
      const bent = new THREE.Quaternion().setFromAxisAngle(X, THREE.MathUtils.clamp(angle, ...p.bend)), rest = spin(bent.clone().invert().multiply(now)), over = rest.length();
      if (over > p.side) bent.multiply(new THREE.Quaternion().setFromAxisAngle(rest.divideScalar(over), p.side)); else bent.copy(over > 0 && angle >= p.bend[0] && angle <= p.bend[1] ? now : bent.multiply(new THREE.Quaternion().setFromAxisAngle(rest.normalize(), over)));
      const off = spin(now.clone().multiply(bent.invert())).multiplyScalar(260);
      if (hold > 0) off.add(spin(now.clone().multiply(p.from.clone().invert())).multiplyScalar(140 * hold));
      off.applyQuaternion(q);
      const turning = vec(p.body.angvel()).sub(vec(p.on.body.angvel()));
      // In its own axes: about its length a limb turns far more easily than about its joint.
      const own = quat(p.body.rotation()), torque = off.negate().addScaledVector(turning, -(14 + 10 * hold)).applyQuaternion(own.clone().invert()).multiply(p.inertia).multiplyScalar(STEP).applyQuaternion(own);
      p.body.applyTorqueImpulse(torque, true);
      p.on.body.applyTorqueImpulse(torque.negate(), true);
    }
    // The body lies on its tile, whatever threw it.
    const trunk = this.parts[0].body, off = vec(trunk.worldCom()).sub(this.place.middle()).setY(0), far = off.length();
    if (far > 0.15) {
      const v = vec(trunk.linvel()).setY(0);
      trunk.applyImpulse(off.multiplyScalar(-((far - 0.15) / far) * 14).addScaledVector(v, -3).multiplyScalar(trunk.mass() * STEP), true);
    }
    for (const p of this.parts) {
      const v = vec(p.body.linvel()), w = vec(p.body.angvel());
      if (v.length() > FASTEST) p.body.setLinvel(v.setLength(FASTEST), true);
      if (w.length() > WHIRL) p.body.setAngvel(w.setLength(WHIRL), true);
    }
    this.world.step();
    this.calm = speed < 0.12 ? this.calm + STEP : 0;
  }

  private write(): void {
    const { model } = this, up = new THREE.Quaternion(), trunk = this.parts[0], at = vec(trunk.body.translation());
    // Where the engine has it, the body's middle comes to lie, exactly.
    const off = at.clone().add(new THREE.Vector3(0, MIDDLE * this.size, 0).applyQuaternion(quat(trunk.body.rotation()))).sub(this.place.middle()).setY(0);
    at.addScaledVector(off, -THREE.MathUtils.smoothstep(this.time, HOME[0], HOME[1]));
    model.updateWorldMatrix(true, false);
    trunk.joint.position.copy(trunk.joint.parent!.worldToLocal(at));
    for (const p of this.parts) {
      p.joint.parent!.getWorldQuaternion(up);
      p.joint.quaternion.copy(up.invert().multiply(quat(p.body.rotation())));
      p.joint.updateMatrixWorld(true);
    }
  }
}
