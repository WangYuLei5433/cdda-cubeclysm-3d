// Builds every recipe (recipes.js) into a glTF file plus its texture atlas, handed to the runner
// (tools/cubeclysm/build.mjs) through window.save().
import * as THREE from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

import { bake } from './atlas.js';
import { loadFaces, manifest, PARTS, seedPart } from './faces.js';
import { HAIR } from './hair.js';
import { buildHumanoid } from './humanoid.js';
import { ARCHETYPES } from './archetypes.js';
import { HUMANS } from './humans.js';
import { RECIPES } from './recipes.js';
import { FAUNA } from './fauna.js';
import { MONSTERS_HUMAN } from './monsters-human.js';
import { MONSTERS_FAUNA } from './monsters-fauna.js';
import { MONSTERS_STRANGE } from './monsters-strange.js';
import { DORMANT } from './dormant.js';
import { Prop } from './props.js';
import { RUN } from './terrain-paint.js';
import { TERRAIN } from './terrain.js';
import { FIELDS } from './fields.js';
import { TRAPS } from './traps.js';
import { SLAMFIRE_ITEMS } from './slamfire.js';
import { CROSSBOW_ITEMS } from './crossbow.js';
import { ROOF_ACCESS } from './roof-access.js';
import { TERRAIN_REDRAW } from './terrain-redraw.js';
import { ITEM_EXPANSION } from './item-expansion.js';
import { ITEM_WORKSHOP } from './item-workshop.js';
import { VEHICLE_KITS } from './vehicle-fleet.js';
import { applyAxeVisual } from './axe-visuals.js';
import { ITEM_SUPPLY } from './item-supply.js';
import { ITEM_MARKET } from './item-market.js';
import { ITEM_DETAIL } from './item-detail.js';
import { ROBOT_ITEMS } from './robot-items.js';
import { MISC_ITEMS } from './misc-items.js';
import { FOOD_ITEMS } from './food-items.js';


import { CATALOG_TOOLS } from './tool-catalog.js';
import { WEAPONS } from './weapons.js';
import { CLOTHING } from './clothing.js';
import { COLORS as WORN_COLORS, WORN } from './worn.js';
import { HAIR_COLORS, HAIR_REF, LOOKS, SKINS, EYES } from './look.js';
import { READING_COLLECTION } from './reading-collection.js';
import { GUNS } from './guns.js';
import { MAGAZINES } from './magazines.js';
import { AMMUNITION } from './ammunition.js';
import { GAS_VESSELS } from './gas-vessels.js';
import { repaintClassicReading } from './classic-reading.js';
import { readFromFront } from './reading-side.js';

// The coverage-gap lanes (docs/gap-fill.zh.md) are worked on side by side: one that does not load
// must not stop the others from building.
const GAPS = [];
for (const [lane, key] of [['armor', 'GAP_ARMOR'], ['items', 'GAP_ITEMS'], ['terrain', 'GAP_TERRAIN']]) {
  try { GAPS.push(...(await import(`./gap-${lane}.js`))[key]); } catch (e) { console.error(`gap-${lane}.js: ${e.message}`); }
}

// Redrawn items (docs/item-redo.zh.md): each takes the place of the older recipe with the same id.
const REDO = new Map();
for (const lane of ['food', 'wear', 'tools', 'goods', 'parts']) {
  try { for (const r of (await import(`./redo-${lane}.js`)).REDO) REDO.set(r.id, r); } catch (e) { console.error(`redo-${lane}.js: ${e.message}`); }
}

// Trees grown with foliage.js (trees.js) take the place of the older recipes with the same ids.
import { GROWN } from './trees-odd.js';
// Shrubs, flowers, grass and crops drawn again as leaves with holes (foliage-low.js): each takes the
// place of the older terrain or furniture recipe with the same id.
import { LOW_PLANTS } from './low-plants.js';
const LOW = new Map(LOW_PLANTS.map((r) => [r.id, r]));

const exporter = new GLTFExporter();
const b64 = (bytes) => {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
};

/** The face parts' seed PNGs and manifest (written by build.mjs --seed-faces or when missing). */
window.seedFaces = () => {
  const files = [];
  for (const [cat, list] of Object.entries(PARTS)) for (const name of Object.keys(list)) files.push({ path: `${cat}/${name}.png`, data: seedPart(cat, name).toDataURL('image/png').split(',')[1] });
  return { files, manifest: manifest() };
};

/** The looks' palettes, for the look index (bind.mjs). */
window.lookPalette = () => ({ hairRef: HAIR_REF, hairColors: HAIR_COLORS, skins: SKINS, eyes: EYES, cloth: WORN_COLORS });

/** A geometry at about half its size: shared vertices, normals in bytes, texture places in 16 bits (KHR_mesh_quantization). */
function packed(geometry) {
  const g = new THREE.BufferGeometry(), { position, normal, uv } = geometry.attributes;
  g.setAttribute('position', position.clone());
  g.setAttribute('normal', new THREE.BufferAttribute(Int8Array.from(normal.array, (v) => Math.round(v * 127)), 3, true));
  g.setAttribute('uv', new THREE.BufferAttribute(Uint16Array.from(uv.array, (v) => Math.round(Math.min(1, Math.max(0, v)) * 65535)), 2, true));
  if (geometry.index) g.setIndex(geometry.index);
  return mergeVertices(g, 1e-5);
}

/** `parts`: called with each recipe and its merged model instead of writing it (rigs.mjs). */
const buildAll = async (only = null, parts = null) => {
  await loadFaces('/faces/');
  const out = [];
  let all = [...TERRAIN.map((r) => ({ ...r, group: r.dir ?? 'terrain' })), ...FIELDS.map((r) => ({ ...r, group: 'fields' })), ...TRAPS.map((r) => ({ ...r, group: 'traps' })), ...SLAMFIRE_ITEMS.map((r) => ({ ...r, group: 'items' })), ...CROSSBOW_ITEMS.map((r) => ({ ...r, group: 'items' })), ...ROOF_ACCESS.filter((r) => !TERRAIN_REDRAW.some((e) => e.id === r.id)).map((r) => ({ ...r, group: 'terrain' })), ...[...RECIPES, ...FAUNA, ...MONSTERS_HUMAN, ...MONSTERS_FAUNA, ...MONSTERS_STRANGE, ...DORMANT].map((r) => ({ ...r, group: 'zombies' })), ...ARCHETYPES.map((r) => ({ ...r, group: 'archetypes' })), ...HUMANS.map((r) => ({ ...r, group: 'humans' }))];
  // One sample per hair style: a plain zombie wearing it, to browse the styles in the studio.
  all.push(...ITEM_EXPANSION, ...ITEM_WORKSHOP.map(applyAxeVisual), ...ITEM_SUPPLY, ...ITEM_MARKET, ...ITEM_DETAIL, ...CLOTHING, ...READING_COLLECTION, ...WEAPONS.map(applyAxeVisual), ...CATALOG_TOOLS.map(applyAxeVisual), ...ROBOT_ITEMS, ...MISC_ITEMS, ...FOOD_ITEMS, ...GUNS, ...MAGAZINES, ...AMMUNITION);
  // One source of geometry for gas containers across ammunition, tools and equipment.
  const previousVessels = new Map(all.filter(({ id }) => GAS_VESSELS.has(id)).map((recipe) => [recipe.id, recipe]));
  all = all.filter(({ id }) => !GAS_VESSELS.has(id));
  all.push(...[...GAS_VESSELS.values()].map((recipe) => {
    const previous = previousVessels.get(recipe.id);
    return { ...recipe, desc: previous?.desc, ...(previous?.ids && { ids: previous.ids }) };
  }));
  // Vehicles put together from their parts (vehicle-fleet.js).
  all.push(...VEHICLE_KITS.map((r) => ({ ...r, group: r.dir })));
  // Worn layers (worn.js): each wearable as it looks on the body, for the wardrobe.
  all.push(...WORN);
  // Looks (look.js): bare bodies per skin tone and eye colour, hair, facial hair, build.
  all.push(...LOOKS);
  all.push(...GAPS.map((r) => ({ ...r, group: r.group ?? r.dir ?? 'items' })));
  all = all.map((r) => {
    if (GROWN[r.id]) return { ...r, batchMesh: true, build: (p) => { p.seed = r.id.replace(/_(harvested|abstract|tapped|vitrified)$/, ''); GROWN[r.id](p, r.build); }, source: 'tools/cubeclysm/page/trees.js' };
    const redrawn = r.group === 'items' && REDO.get(r.id);
    if (redrawn) return { ...redrawn, desc: r.desc, ...(r.ids && { ids: r.ids }) };
    const plant = (r.group === 'terrain' || r.group === 'furniture') && LOW.get(r.id);
    // `over`: a tile whose ground stays as it was, only what grows on it is new.
    return plant ? { ...r, ppm: undefined, batchMesh: undefined, batchByMaterial: true, preciseBounds: true, ...plant, ...(plant.over && { build: (p) => { r.build(p); plant.build(p); } }) } : r;
  });
  const HAIR_NAMES = {
    bald: ['光头', 'bald', 'лысый'], buzz: ['寸头', 'buzz cut', 'ёжик'], short: ['短发', 'short', 'короткие'], messy: ['乱发', 'messy', 'растрёпанные'], spiky: ['刺头', 'spiky', 'торчком'],
    long: ['长发', 'long', 'длинные'], ponytail: ['马尾', 'ponytail', 'хвост'], bob: ['波波头', 'bob', 'каре'], mohawk: ['莫西干', 'mohawk', 'ирокез'], afro: ['爆炸头', 'afro', 'афро'],
    balding: ['地中海', 'balding', 'залысина'], bun: ['丸子头', 'bun', 'пучок'], pigtails: ['双马尾', 'pigtails', 'два хвоста'], braid: ['麻花辫', 'braid', 'коса'], sidePart: ['偏分', 'side part', 'на пробор'],
    slicked: ['背头', 'slicked back', 'зачёсанные'], undercut: ['削边', 'undercut', 'андеркат'], curtains: ['中分', 'curtains', 'пробор посередине'], dreadlocks: ['脏辫', 'dreadlocks', 'дреды'],
    topknot: ['发髻', 'top knot', 'узел'], wild: ['狂野长发', 'wild', 'дикие'], receding: ['发际线后移', 'receding', 'отступающие'],
  };
  const HAIR_COLORS = [0x2a1e18, 0x5a3a20, 0x8a5a2a, 0x1a1414, 0xb08a50, 0x6a6a68, 0x7a2a1a, 0xd0d0c8];
  Object.keys(HAIR).forEach((style, i) => {
    const [zh, en, ru] = HAIR_NAMES[style] ?? [style, style, style];
    all.push({
      id: `hair_${style}`, group: 'hair', names: { zh_CN: `发型 · ${zh}`, en: `hair · ${en}`, ru: `причёска · ${ru}` },
      body: 'standard', pose: 'stand', skin: 0x9ca393, hair: style === 'bald' ? null : HAIR_COLORS[i % HAIR_COLORS.length], hairStyle: style,
      face: { eyes: 'oily', brows: 'flat', mouth: 'frown_teeth' },
      outfit: { style: 'tshirt', top: 0x5a6a7a, sleeves: 'short', pants: 0x3a3f4a, shoes: 0x2a2a2a }, wear: {},
    });
  });
  const requested = only ? new Set(only) : null;
  const fields = new Set(FIELDS.filter((r) => requested?.has(r.id)).map((r) => r.field.of));
  const selected = requested ? all.filter((r) => requested.has(r.id) || fields.has(r.field?.of)) : all;
  const missing = only?.filter((id) => !selected.some((r) => r.id === id));
  if (missing?.length) throw new Error(`No Cubeclysm recipe for ${missing.join(', ')}`);
  for (const recipe of selected) {
    let root, blocks, clips;
    let afterBake = null;
    if (recipe.wornBuild) ({ root, blocks, clips, afterBake } = recipe.wornBuild());
    else if (recipe.build) {
      // Props (props.js): blocks only, no rig; a prop may set p.clip (fields: the looping FX clip).
      const p = new Prop(recipe.id, recipe.ppm);
      recipe.build(p);
      repaintClassicReading(p);
      readFromFront(p);
      ({ root, blocks } = p);
      clips = p.clip ? [p.clip] : [];
    } else ({ root, blocks, clips } = buildHumanoid(recipe));
    const atlas = bake(blocks);
    afterBake?.();
    // Leaves with holes are a material of their own.
    const leafy = recipe.batchMesh && new Set(root.children.map((mesh) => mesh.material)).size > 1;
    if (recipe.batchMesh && !leafy) {
      // These static models share an opaque atlas. Batch their facets for forest instancing.
      const meshes = [...root.children]; // root.clear() empties the list itself
      const geometry = mergeGeometries(meshes.map((mesh) => mesh.geometry));
      for (const mesh of meshes) mesh.geometry.dispose();
      const material = meshes[0].material;
      root.clear();
      const mesh = new THREE.Mesh(geometry, material);
      mesh.name = recipe.id + '_mesh';
      if (parts) mesh.userData.parts = meshes.map((m) => ({ name: m.name.replace(/^block_/, ''), geometry: m.geometry }));
      root.add(mesh);
    }
    if (recipe.batchByMaterial || leafy) {
      // Batch static root-space geometry by material. Leave animated descendants intact.
      const batches = new Map();
      // The roof (blocks named roof-…) stays a node of its own, `roof`, so a viewer can lift it off.
      for (const mesh of root.children.filter((child) => child.isMesh)) {
        const roof = mesh.name.startsWith('block_roof');
        const key = `${mesh.material.uuid}|${roof}`;
        const group = batches.get(key) ?? { material: mesh.material, roof, geometries: [], meshes: [] };
        group.geometries.push(mesh.geometry);
        group.meshes.push(mesh);
        batches.set(key, group);
      }
      const roofNode = new THREE.Group();
      roofNode.name = 'roof';
      for (const { material, roof, geometries, meshes } of batches.values()) {
        root.remove(...meshes);
        const mesh = new THREE.Mesh(mergeGeometries(geometries), material);
        mesh.name = roof ? 'roof_body' : material.transparent ? 'glazing' : 'closed_body';
        // Which vertices came from which block, in order: creature rigs (rigs.mjs).
        if (parts) mesh.userData.parts = meshes.map((m) => ({ name: m.name.replace(/^block_/, ''), geometry: m.geometry }));
        (roof ? roofNode : root).add(mesh);
        for (const geometry of geometries) geometry.dispose();
      }
      if (roofNode.children.length) root.add(roofNode);
      // A door's parts (terrain-doors.js: door_leaf, door_head…) and the doors, lids and drawers of
      // furniture (furniture-draw.js opening(): leaf_…) stay nodes, each batched by itself.
      for (const part of root.children.filter((child) => /^(door|leaf)_/.test(child.name))) {
        const lists = Map.groupBy(part.children.filter((child) => child.isMesh), (mesh) => mesh.material);
        for (const [material, meshes] of lists) {
          part.remove(...meshes);
          part.add(new THREE.Mesh(mergeGeometries(meshes.map((mesh) => mesh.geometry)), material));
          for (const mesh of meshes) mesh.geometry.dispose();
        }
      }
    }
    if (recipe.batchByNode) {
      // Every node keeps its place (parts that come off or move); its own blocks become one mesh per material.
      root.traverse((node) => {
        const own = node.children.filter((child) => child.isMesh);
        for (const [material, meshes] of Map.groupBy(own, (mesh) => mesh.material)) {
          if (meshes.length < 2) continue;
          node.remove(...meshes);
          node.add(new THREE.Mesh(mergeGeometries(meshes.map((mesh) => mesh.geometry)), material));
          for (const mesh of meshes) mesh.geometry.dispose();
        }
      });
    }
    if (parts) {
      parts(recipe, root);
      continue;
    }
    root.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(root, recipe.preciseBounds);
    const size = box.getSize(new THREE.Vector3());
    if (recipe.longestSide && recipe.group === 'items') {
      const solid = recipe.centerItem ? new THREE.Box3() : box;
      if (recipe.centerItem) {
        for (const part of root.children) {
          if (!part.name.startsWith('fx_')) solid.expandByObject(part, recipe.preciseBounds);
        }
      }
      const physicalSize = solid.getSize(new THREE.Vector3());
      const longest = Math.max(physicalSize.x, physicalSize.y, physicalSize.z);
      if (!Number.isFinite(longest) || longest <= 0) throw new Error(`invalid bounds for ${recipe.id}`);
      const uniform = recipe.longestSide / longest;
      // Items with a reference width and thickness can retain those dimensions while their
      // longest axis still agrees with the catalog (e.g. a two-metre fishing rod).
      const scale = new THREE.Vector3().setScalar(uniform);
      if (recipe.itemDimensions) {
        const dimensions = new THREE.Vector3(...recipe.itemDimensions);
        if (physicalSize.toArray().some((side) => !Number.isFinite(side) || side <= 0)
            || dimensions.toArray().some((side) => !Number.isFinite(side) || side <= 0)) {
          throw new Error(`invalid item dimensions for ${recipe.id}`);
        }
        scale.copy(dimensions).divide(physicalSize);
      } else if (recipe.slim) {
        // Long things are no thicker for being long: `slim` narrows both sides across the longest.
        for (const axis of ['x', 'y', 'z']) if (physicalSize[axis] < longest) scale[axis] *= recipe.slim;
      }
      root.scale.multiply(scale);
      if (recipe.centerItem) {
        const center = solid.getCenter(new THREE.Vector3()).multiply(scale);
        root.position.x -= center.x;
        root.position.z -= center.z;
      }
      root.position.y -= solid.min.y * scale.y;
      root.updateMatrixWorld(true);
      box.setFromObject(root, recipe.preciseBounds).getSize(size);
    }
    // The lowest parts (they should rest on y = 0: feet, or hands on all fours).
    const lows = [];
    root.traverse((o) => { if (o.isMesh && !/fx_/.test(o.parent?.name ?? '')) lows.push([+new THREE.Box3().setFromObject(o, recipe.preciseBounds).min.y.toFixed(3), o.name]); });
    const low = [...new Map(lows.sort((p, q) => p[0] - q[0]).map(([y, n]) => [n, y])).entries()].slice(0, 4).map(([n, y]) => `${n} ${y}`);
    let triangles = 0;
    root.traverse((o) => { if (o.isMesh) triangles += o.geometry.attributes.position.count / 3; });
    if (recipe.kit) root.traverse((o) => { if (o.isMesh) o.geometry = packed(o.geometry); });
    const glb = new Uint8Array(await exporter.parseAsync(root, { binary: true, animations: clips }));
    await window.save(`${recipe.group}/${recipe.id}.glb`, b64(glb));
    // The atlas ×4 (or `atlasScale`), to repaint (the glb keeps the real resolution). Not for the thousands of worn layers.
    if (recipe.group !== 'worn' && recipe.group !== 'look') {
      const big = document.createElement('canvas');
      const zoom = recipe.atlasScale ?? 4;
      big.width = atlas.width * zoom; big.height = atlas.height * zoom;
      const ctx = big.getContext('2d');
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(atlas, 0, 0, big.width, big.height);
      await window.save(`${recipe.group}/${recipe.id}.png`, big.toDataURL('image/png').split(',')[1]);
    }
    // Faces an engine may use on its own geometry (atlas rects, see bake()):
    //  - a wall that is one plain block (no 3D features): its face and its top (the wall's
    //    section), for connected walls thinner than a tile;
    //  - ground and roof slabs: the tile's top, e.g. for the floor under a door or window.
    const slab = blocks.find((b) => b.name === 'tile');
    const surfaceFaces = recipe.surface === 'wall' && blocks.length === 1 && blocks[0].name === 'wall' ? { side: blocks[0].atlasRects.right, top: blocks[0].atlasRects.top, run: RUN.side.map((s) => blocks[0].atlasRects[s]) }
      : (recipe.surface === 'floor' || recipe.surface === 'roof') && slab ? { top: slab.atlasRects.top, ...(slab.spare?.length && { run: RUN.top.map((s) => slab.atlasRects[s]) }) } : undefined;
    out.push({ id: recipe.id, ids: recipe.ids, interior: recipe.interior, group: recipe.group, names: recipe.names, bound: recipe.bound, fx: clips.length ? recipe.fx : undefined, path: `${recipe.group}/${recipe.id}.glb`, body: recipe.body, source: recipe.source, surface: recipe.surface, surfaceFaces, opening: recipe.opening, door: recipe.door, alongWall: recipe.alongWall, groupOf: recipe.groupOf, footprint: recipe.footprint, faceWall: recipe.faceWall, faceOut: recipe.faceOut, kit: recipe.kit, field: recipe.field, wornOf: recipe.wornOf, lookOf: recipe.lookOf, worn: root.userData.worn, wardrobeBase: recipe.wardrobeBase, gear: recipe.gear ?? [], desc: recipe.desc, size: [size.x, size.y, size.z].map((n) => +n.toFixed(3)), bottom: +box.min.y.toFixed(3), low, triangles });
  }
  return out;
};

window.buildAll = (only) => buildAll(only);

/** The blocks each merged creature is made of: per mesh, [name, vertices, min x, y, z, max x, y, z]. */
window.creatureParts = async (only) => {
  const out = {};
  const n = (v) => +v.toFixed(4);
  await buildAll(only, (recipe, root) => {
    const meshes = [];
    root.traverse((o) => {
      if (!o.userData.parts) return;
      meshes.push(o.userData.parts.map(({ name, geometry }) => {
        geometry.computeBoundingBox();
        const { min, max } = geometry.boundingBox;
        return [name, geometry.attributes.position.count, n(min.x), n(min.y), n(min.z), n(max.x), n(max.y), n(max.z)];
      }));
    });
    out[recipe.id] = { bound: recipe.bound, ids: recipe.ids, source: recipe.source, meshes };
  });
  return out;
};
