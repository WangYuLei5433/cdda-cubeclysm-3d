import * as THREE from 'three';
import { describe, expect, it } from 'vitest';

import { hasKit, VehicleKit } from '../../src/mesh/kit';
import type { LayoutPart } from '../../src/mesh/vehicle';

/** A door slot (whole and broken body, glass, a curtain) and a bonnet, as the kit recipe names them. */
function model(): THREE.Group {
  const root = new THREE.Group(), paint = new THREE.MeshStandardMaterial({ name: 'cubeclysm-paint' });
  const node = (parent: THREE.Object3D, name: string, userData: object, mesh = false) => {
    const g = new THREE.Group();
    Object.assign(g, { name, userData });
    if (mesh) g.add(new THREE.Mesh(new THREE.BoxGeometry(), paint));
    parent.add(g);
    return g;
  };
  node(root, 'kit', { kit: 1, finishes: { wood: 0x123456 }, finish: { door_wood: 'wood' }, slide: ['door_sliding'] });
  const door = node(root, 'door', { slot: 'door', mount: [0, 0], swing: ['y', 1] });
  const doors = ['door', 'door_wood', 'door_sliding', 'board'];
  node(door, 'body', { parts: doors, state: 'ok' }, true);
  node(door, 'body-broken', { parts: doors, state: 'broken' }, true);
  node(door, 'glass', { parts: ['door'], state: 'ok' }, true);
  node(door, 'curtain', { parts: ['v_curtain'], state: 'any', open: false }, true);
  node(node(root, 'engine', { slot: 'engine', mount: [1, 0] }), 'engine', { parts: ['engine_*'], state: 'any' }, true);
  return root;
}
const LAYOUT: LayoutPart[] = [[0, 0, 'frame#cross'], [0, 0, 'door#nw'], [1, 0, 'engine_v6']];
const shown = (kit: VehicleKit) => kit.slots.flatMap((s) => s.looks.filter((l) => l.node.visible).map((l) => l.node.name));

describe('a vehicle put together from its parts', () => {
  it('starts as the blueprint has it', () => {
    expect(hasKit(model())).toBe(true);
    expect(hasKit(new THREE.Group())).toBe(false);
    const kit = new VehicleKit(model(), LAYOUT);
    expect(shown(kit)).toEqual(['body', 'glass', 'engine']);
    expect(kit.stockOf(kit.slots[0])).toBe('door');
    expect(kit.choices(kit.slots[1], ['engine_v6', 'engine_v8', 'seat'])).toEqual(['engine_v6', 'engine_v8']);
  });

  it('breaks, takes off, replaces and hangs curtains', () => {
    const kit = new VehicleKit(model(), LAYOUT), door = kit.slots[0];
    kit.setBroken(door, true);
    expect(shown(kit)).toEqual(['body-broken', 'engine']);
    kit.replace(door, null);
    expect(shown(kit)).toEqual(['engine']);
    // Broken or mended again, what was taken off is the blueprint's part.
    kit.setBroken(door, false);
    expect(kit.partOf(door)?.id).toBe('door');
    kit.replace(door, 'door_wood');
    kit.setCurtain(door, 'closed');
    expect(shown(kit)).toEqual(['body', 'curtain', 'engine']);
    const body = door.looks[0].node.children[0] as THREE.Mesh;
    expect((body.material as THREE.MeshStandardMaterial).color.getHex()).toBe(0x123456);
    kit.setCurtain(door, 'open');
    expect(shown(kit)).toEqual(['body', 'engine']);
  });

  it('swings doors, slides sliding ones and leaves boards shut', () => {
    const kit = new VehicleKit(model(), LAYOUT), door = kit.slots[0];
    kit.setOpen(true);
    kit.update(1);
    expect(door.node.rotation.y).toBeCloseTo(1);
    kit.replace(door, 'door_sliding');
    door.turned = 0;
    kit.update(1);
    expect([door.node.rotation.y, door.node.position.z]).toEqual([0, 0.98]);
    kit.replace(door, 'board');
    expect(kit.opens(door)).toBe(false);
    kit.update(1);
    expect(door.node.position.z).toBeCloseTo(0);
  });
});
