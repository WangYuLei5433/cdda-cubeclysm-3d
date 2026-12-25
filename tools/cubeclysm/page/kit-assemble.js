// Shows a vehicle: a kit (vehicle-core.js), the parts library and what is mounted. The same rules as
// the game's and the studio's; here for the preview sheet (vehicle-sheet.mjs). docs/vehicle-kits.zh.md
import * as THREE from 'three';
import { arrange, matches } from './kit-rules.js';

const shown = (look, part) => matches(look.parts, part.id) && (look.state === 'any' || (look.state === 'broken') === part.broken) && (look.open === undefined || look.open === part.open);

/** The slots of a model's root: { name, mount | place, node, looks }. */
export function slotsOf(root) {
  const slots = [], info = {};
  root?.traverse((node) => {
    const d = node.userData;
    if (d.kit) Object.assign(info, d);
    if (d.slot) slots.push({ ...d, name: d.slot, node, looks: node.children.filter((c) => c.userData.parts).map((c) => ({ ...c.userData, node: c })) });
  });
  return { slots, info };
}

/** Builds the vehicle from `mounted` [{ mx, my, id, broken, open }]; `missing` lists the parts nothing draws. */
export function assemble(kitRoot, libraryRoot, mounted) {
  const group = new THREE.Group(), missing = new Set(), kit = slotsOf(kitRoot), library = slotsOf(libraryRoot);
  const put = (slot, parts, place = null) => {
    const looks = slot.looks.map((l) => [l, parts.find((p) => shown(l, p))]).filter(([, p]) => p);
    if (!looks.length) return;
    const node = slot.node.clone(false);
    for (const [l] of looks) node.add(l.node.clone(true));
    const leaf = parts.find((p) => p.id !== 'v_curtain' && slot.looks.some((l) => matches(l.parts, p.id)));
    if (slot.swing && leaf?.open) {
      if ((kit.info.slide ?? library.info.slide ?? []).includes(leaf.id)) node.position.add(place ? new THREE.Vector3(...(place.slide ?? [.98, 0, -.1])) : new THREE.Vector3(Math.sign(node.position.x) * .1, 0, .98));
      else node.rotation[slot.swing[0]] = slot.swing[1];
    }
    if (!place) { group.add(node); return; }
    if (place.size) { const size = new THREE.Vector3(...place.size); node.position.multiply(size); node.scale.multiply(size); }
    const holder = new THREE.Group();
    holder.position.set(place.x, place.y, place.z); holder.rotation.y = place.turn;
    holder.add(node); group.add(holder);
  };
  for (const slot of kit.slots) put(slot, mounted.filter((m) => m.mx === slot.mount[0] && m.my === slot.mount[1]));
  const parts = new Map();
  for (const m of mounted) parts.set(`${m.mx},${m.my}`, [...(parts.get(`${m.mx},${m.my}`) ?? []), m]);
  const unseen = [...(kit.info.skip ?? []), ...(library.info.hidden ?? [])];
  const covers = (mount, id) => kit.slots.some((s) => s.mount.join() === mount && s.looks.some((l) => matches(l.parts, id)));
  const shelves = library.slots.map((s) => ({ place: s.place, cell: s.cell, leaf: s.leaf, parts: s.looks.flatMap((l) => l.parts) }));
  for (const [mount, here] of parts) for (const { id } of here) if (!covers(mount, id) && !matches(unseen, id) && !shelves.some((s) => matches(s.parts, id))) missing.add(id);
  const ids = new Map([...parts].map(([mount, here]) => [mount, here.map((p) => p.id)]));
  for (const p of arrange(ids, shelves, { ...kit.info, covers, unseen, body: kit.slots.length > 0 })) put(library.slots[p.shelf], parts.get(p.from).filter((m) => p.only.includes(m.id)), p);
  return { group, missing, info: kit.info, sits: (mx, my) => {
    if (kit.info.seats?.[`${mx},${my}`]) return true;
    return mounted.some((p) => p.mx === mx && p.my === my && library.slots.some((s) => s.sit && s.looks.some((l) => matches(l.parts, p.id))));
  } };
}
