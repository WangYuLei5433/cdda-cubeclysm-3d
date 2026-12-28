// A body thrown by a blow comes to rest: on the ground, on its own tile, its limbs still its own.
import * as THREE from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { Fall, MIDDLE, loadPhysics, type Block } from '../../src/range/fall';

const REST: Record<string, [string | null, number, number, [number, number, number]]> = {
  body: [null, 0, 0, [0.5, 0.62, 0.28]], shoulders: ['body', 0, 1.41, [0, 0, 0]], head: ['body', 0, 1.45, [0.3, 0.32, 0.3]],
  upper_armL: ['shoulders', -0.3, 0, [0.15, 0.3, 0.16]], forearmL: ['upper_armL', 0, -0.3, [0.13, 0.36, 0.14]], upper_armR: ['shoulders', 0.3, 0, [0.15, 0.3, 0.16]], forearmR: ['upper_armR', 0, -0.3, [0.13, 0.36, 0.14]],
  thighL: ['body', -0.15, 0.81, [0.24, 0.4, 0.24]], shinL: ['thighL', 0, -0.4, [0.22, 0.41, 0.3]], thighR: ['body', 0.15, 0.81, [0.24, 0.4, 0.24]], shinR: ['thighR', 0, -0.4, [0.22, 0.41, 0.3]],
};
function stand(size: number): { model: THREE.Object3D; joints: Map<string, THREE.Object3D> } {
  const model = new THREE.Group(), joints = new Map<string, THREE.Object3D>();
  model.scale.setScalar(1);
  for (const [name, [on, x, y, box]] of Object.entries(REST)) {
    const j = new THREE.Group();
    j.position.set(x * size, y * size, 0);
    if (box[1]) { const m = new THREE.Mesh(new THREE.BoxGeometry(...(box.map((v) => v * size) as [number, number, number]))); m.position.y = (name === 'body' ? 1.1 : name === 'head' ? 0.16 : -box[1] / 2) * size; j.add(m); }
    if (name.startsWith('upper_arm')) j.rotation.x = 1.3;
    (on ? joints.get(on)! : model).add(j);
    joints.set(name, j);
  }
  return { model, joints };
}

describe('Fall', () => {
  beforeAll(loadPhysics);
  const cases: [string, number, number, [number, number]][] = [['head', 1, 1, [1, 0]], ['body', 0.8, 1, [0, 1]], ['thighR', 0.8, 1, [-1, 0]], ['upper_armR', 0.4, 1, [0.7, 0.7]], ['body', 1, 1.15, [1, 0]]];
  for (const [joint, power, size, [x, z]] of cases) it(`struck on the ${joint} with ${power}, size ${size}`, () => {
    const { model, joints } = stand(size), middle = new THREE.Vector3(), blocks: Block[] = [];
    model.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.geometry.computeBoundingBox(); blocks.push({ on: m, box: m.geometry.boundingBox! }); } });
    const fall = new Fall(model, joints, { ground: 0.05, middle: () => middle, walls: [new THREE.Box3(new THREE.Vector3(1.5, 0, -5), new THREE.Vector3(1.8, 3, 5))] }, { way: new THREE.Vector3(x, 0, z), power, joint }, size, blocks);
    let highest = 0, t = 0, fastest = 0, last = 0;
    const was = new Map<string, THREE.Vector3>();
    const head = new THREE.Vector3(), chest = new THREE.Vector3();
    for (; t < 5 && !fall.done; t += 1 / 60) { fall.update(1 / 60); joints.get('head')!.getWorldPosition(head); highest = Math.max(highest, head.y);
      last = 0;
      for (const [n, j] of joints) { const p = j.getWorldPosition(new THREE.Vector3()); if (was.has(n)) last = Math.max(last, p.distanceTo(was.get(n)!) * 60); was.set(n, p); }
      fastest = Math.max(fastest, last); }
    joints.get('body')!.localToWorld(chest.set(0, MIDDLE * size, 0));
    expect(highest).toBeLessThan(1.7 * size);
    expect(t, 'at rest in time').toBeLessThan(3.05);
    expect(head.y).toBeLessThan(0.65 * size);
    expect(chest.y).toBeLessThan(0.5 * size);
    expect(Math.hypot(chest.x, chest.z), 'on the engine\'s tile').toBeLessThan(0.02);
    expect(fastest, 'nothing is flung').toBeLessThan(9);
    expect(last, 'it lies still, without a jerk at the end').toBeLessThan(0.4);
    for (const s of ['L', 'R']) { const knee = joints.get(`shin${s}`)!; knee.updateMatrix(); expect(knee.position.y).toBeCloseTo(-0.4 * size); }
  });
});
