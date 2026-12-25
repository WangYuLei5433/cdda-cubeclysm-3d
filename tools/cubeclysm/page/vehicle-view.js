// The page of vehicle-sheet.mjs: builds the kits of the given modules and renders vehicles.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { bake } from './atlas.js';
import { assemble, slotsOf } from './kit-assemble.js';
import { Prop } from './props.js';

const recipes = new Map(), built = new Map();
let library = null;

function build(recipe) {
  if (built.has(recipe.id)) return built.get(recipe.id);
  const p = new Prop(recipe.id, recipe.ppm);
  recipe.build(p);
  const atlas = bake(p.blocks);
  p.root.updateMatrixWorld(true);
  let triangles = 0, bad = 0;
  p.root.traverse((o) => {
    if (!o.isMesh) return;
    const a = o.geometry.attributes.position;
    triangles += a.count / 3;
    for (const v of a.array) if (!Number.isFinite(v)) { bad++; break; }
  });
  const result = { root: p.root, triangles, bad, atlas: `${atlas.width}×${atlas.height}` };
  built.set(recipe.id, result);
  return result;
}

window.load = async (modules, parts) => {
  for (const [file, name] of modules) for (const r of (await import(`/page/${file}`))[name]) recipes.set(r.id, r);
  if (parts) { const r = (await import(`/page/${parts[0]}`))[parts[1]]; library = build(Array.isArray(r) ? r[0] : r); }
  return [...recipes.values()].map((r) => ({ id: r.id, ids: r.ids ?? [] }));
};

const STATES = {
  whole: (m) => m, crashed: (m) => m.map((p) => ({ ...p, broken: true })), open: (m) => m.map((p) => ({ ...p, open: true })),
  front: (m) => { const x = Math.max(...m.map((p) => p.mx)); return m.map((p) => ({ ...p, broken: p.mx >= x - 1 && p.my <= 0 })); },
  bare: (m) => m.filter((p) => !/board|door|hatch|windshield|roof|trunk|headlight|plating/.test(p.id)),
  inside: (m) => m.filter((p) => !/roof/.test(p.id)),
  armoured: (m) => m.map((p) => ({ ...p, id: { door: 'hddoor', door_opaque: 'hddoor_opaque', halfboard: 'hdhalfboard', board: 'hdboard', roof: 'hdroof', windshield: 'reinforced_windshield' }[p.id] ?? p.id })),
};
const ANGLES = { fl: [-.62, .42, -1], fr: [.62, .42, -1], rl: [-.62, .42, 1], rr: [.62, .42, 1], side: [-1, .04, 0], front: [0, .04, -1], rear: [0, .04, 1], top: [0, 1, .001], in: [-.35, 1.3, .7] };

let renderer, scene, camera;
function stage(w, h) {
  renderer ??= new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(w, h);
  if (scene) return;
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0xb9bfb4);
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment()).texture;
  scene.environmentIntensity = .35;
  const sun = new THREE.DirectionalLight(0xffffff, 1.7);
  sun.position.set(-1.2, 3, -.8);
  scene.add(sun, new THREE.HemisphereLight(0xffffff, 0x888877, .7));
  camera = new THREE.OrthographicCamera();
}
/** A 1.8 m person, to judge the size by. */
function person() {
  const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: 0x6a5a48 });
  for (const [w, h, d, y] of [[.42, .8, .24, .4], [.5, .62, .28, 1.11], [.3, .36, .3, 1.62]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.y = y; g.add(b); }
  return g;
}

/** Renders one tile of the sheet: `vehicle` a CDDA id with its layout, or `part` ids of the library. */
window.shot = ({ id, layout, part, state = 'whole', angle = 'fl', w, h, color = 0x9a3b30, man = false }) => {
  stage(w, h);
  let recipe = null, mounted, stats = {};
  if (part) mounted = [{ mx: 0, my: 0, id: part, broken: state === 'crashed', open: state === 'open' }];
  else {
    recipe = [...recipes.values()].find((r) => r.ids?.includes(id));
    mounted = STATES[state](layout.map(([mx, my, q]) => ({ mx, my, id: q.split('#')[0], broken: false, open: false })));
  }
  const kit = recipe && build(recipe), { group, missing, info, sits } = assemble(kit?.root, library?.root, mounted);
  if (kit) stats = { kit: recipe.id, triangles: kit.triangles, bad: kit.bad, atlas: kit.atlas };
  const paint = info.paints ? info.paints[id] ?? info.paints['*'] ?? color : color;
  let drawn = 0;
  group.traverse((o) => { if (!o.isMesh) return; drawn += o.geometry.attributes.position.count / 3; if (o.material.name === 'cubeclysm-paint') { o.material = o.material.clone(); o.material.color.set(paint); } });
  scene.add(group);
  group.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(group, true);
  if (man) { const g = person(); g.position.set(box.min.x - .6, 0, (box.min.z + box.max.z) / 2); group.add(g); group.updateMatrixWorld(true); box.setFromObject(group, true); }
  const size = box.getSize(new THREE.Vector3()), mid = box.getCenter(new THREE.Vector3()), dir = new THREE.Vector3(...ANGLES[angle]).normalize();
  camera.position.copy(mid).addScaledVector(dir, 60); camera.up.set(0, angle === 'top' ? 0 : 1, angle === 'top' ? -1 : 0); camera.lookAt(mid); camera.updateMatrixWorld();
  const inverse = camera.matrixWorld.clone().invert();
  let mx = .1, my = .1;
  for (let k = 0; k < 8; k++) { const p = new THREE.Vector3(k & 1 ? box.max.x : box.min.x, k & 2 ? box.max.y : box.min.y, k & 4 ? box.max.z : box.min.z).applyMatrix4(inverse); mx = Math.max(mx, Math.abs(p.x)); my = Math.max(my, Math.abs(p.y)); }
  const k = Math.max(mx / (w / 2), my / (h / 2 - 12)) * 1.04;
  Object.assign(camera, { left: -k * w / 2, right: k * w / 2, top: k * (h / 2 + 8), bottom: -k * (h / 2 - 8), near: .01, far: 200 });
  camera.updateProjectionMatrix();
  renderer.render(scene, camera);
  const png = renderer.domElement.toDataURL('image/png');
  scene.remove(group);
  const seats = part ? [] : [...new Set(mounted.filter((p) => /seat(?!belt)|saddle/.test(p.id)).map((p) => `${p.mx},${p.my}`))];
  // Slots on mounts the vehicles of the kit do not have: a mistake in a coordinate.
  const mounts = recipe && kit ? [...new Set(slotsOf(kit.root).slots.map((s) => s.mount.join()))] : [];
  return { png, drawn, size: size.toArray().map((n) => +n.toFixed(2)), min: +box.min.y.toFixed(3), missing: [...missing], unseated: seats.filter((s) => !sits(...s.split(',').map(Number))), mounts, ...stats };
};
window.libraryStats = () => library && { triangles: library.triangles, bad: library.bad, atlas: library.atlas, slots: slotsOf(library.root).slots.length };
