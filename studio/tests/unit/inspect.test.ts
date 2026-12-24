import * as THREE from 'three';
import { describe, expect, it } from 'vitest';

import { bestTurn } from '../../src/editor/inspect';

/** How wide, high and deep a box of this size is on the screen, before the slight tilt. */
function onScreen(x: number, y: number, z: number): THREE.Vector3 {
  const untilt = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), (28 * Math.PI) / 180)
    .multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), (-20 * Math.PI) / 180));
  const v = new THREE.Vector3(x, 0, 0), w = new THREE.Vector3(0, y, 0), u = new THREE.Vector3(0, 0, z);
  const out = new THREE.Vector3();
  for (const a of [v, w, u]) {
    a.applyQuaternion(bestTurn({ x, y, z })).applyQuaternion(untilt);
    out.add(new THREE.Vector3(Math.abs(a.x), Math.abs(a.y), Math.abs(a.z)));
  }
  return out;
}

it('lays a pistol across the view, grip below', () => {
  // On its side on the ground: muzzle to −Z, grip to +X.
  const q = bestTurn({ x: 0.14, y: 0.03, z: 0.21 }, 'gun');
  const muzzle = new THREE.Vector3(0, 0, -1).applyQuaternion(q), grip = new THREE.Vector3(1, 0, 0).applyQuaternion(q);
  expect(Math.abs(muzzle.x)).toBeGreaterThan(0.8);
  expect(grip.y).toBeLessThan(-0.8);
});

it('shows the front of a creature', () => {
  expect(new THREE.Vector3(0, 0, -1).applyQuaternion(bestTurn({ x: 0.7, y: 1.8, z: 0.8 })).z).toBeGreaterThan(0.7);
});

describe('the first turn of the close-up', () => {
  const cases: [string, [number, number, number], [number, number, number]][] = [
    ['a rifle lying along z', [0.2, 0.05, 1], [1, 0.2, 0.05]],
    ['a rifle lying along x', [1, 0.05, 0.2], [1, 0.2, 0.05]],
    ['a sheet of paper on the ground', [0.21, 0.001, 0.3], [0.21, 0.3, 0.001]],
    ['a standing bottle', [0.08, 0.3, 0.08], [0.08, 0.3, 0.08]],
    ['a thin thing standing edge-on', [0.02, 0.2, 0.15], [0.15, 0.2, 0.02]],
    ['a loaf along z', [0.1, 0.1, 0.3], [0.3, 0.1, 0.1]],
  ];
  for (const [name, size, want] of cases) {
    it(`shows ${name} with its broad side`, () => {
      const got = onScreen(...size);
      [got.x, got.y, got.z].forEach((n, i) => expect(n).toBeCloseTo(want[i], 5));
    });
  }
});
