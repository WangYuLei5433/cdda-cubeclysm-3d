// How the dead look, laid over skin and cloth: pallor, sunken eyes, blood, wounds, soot, rust,
// shadow; and where their clothes are torn and what shows through. Points are those of the
// standing body before its proportions are set (metres, feet at 0, front −Z).
import * as THREE from 'three';

const clamp = THREE.MathUtils.clamp, step = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

export function seeded(text) {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
}

/** Smooth noise, 0…1, with a grain of one unit; `seed` moves it. */
export function noiseOf(seed) {
  const hash = (x, y, z) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647) ^ Math.imul(seed, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  return (x, y, z) => {
    const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), f = [x - X, y - Y, z - Z].map((t) => t * t * (3 - 2 * t));
    let v = 0;
    for (let i = 0; i < 8; i++) { const a = i & 1, b = (i >> 1) & 1, c = i >> 2; v += hash(X + a, Y + b, Z + c) * (a ? f[0] : 1 - f[0]) * (b ? f[1] : 1 - f[1]) * (c ? f[2] : 1 - f[2]); }
    return v;
  };
}

/** `armY(p, side)`: how far down an arm a point is; `cover`: what the clothes hide (clothes.ts Shown). */
export function finishOf({ recipe, body, cover, noise, armY, garment, lost }) {
  const w = recipe.wear ?? {}, r = seeded(`${recipe.id}|paint`), marks = recipe.face?.marks ?? [], k = body.head, up = body.top + 0.1, bony = recipe.skull || w.bone, alive = String(recipe.face?.eyes ?? '').startsWith('h_');
  const tears = Math.min(1, w.tears ?? 0), bareSkin = new THREE.Color(recipe.skin);

  // Stains: a middle, a radius, a colour, on what (skin, cloth or both).
  const spots = [], spot = (at, size, color, strength = 0.85, on = 'both') => spots.push({ at: new THREE.Vector3(...at), size, color: new THREE.Color(color), strength, on });
  const around = () => { const a = r() * Math.PI * 2, y = 0.95 + r() * (body.top - 1), W = 0.19, D = 0.12; return [Math.sin(a) * W, y, -Math.cos(a) * D]; };
  const limb = () => (r() < 0.5 ? [(r() < 0.5 ? -1 : 1) * (body.shoulder + 0.04), body.top - 0.1 - r() * 0.45, -0.05 + r() * 0.1] : [(r() < 0.5 ? -1 : 1) * body.hip, 0.2 + r() * 0.6, -0.08 + r() * 0.12]);
  const BLOOD = alive ? 0x6e1612 : 0x45100d;
  if (w.blood) { const n = Math.round(2 + w.blood * 7); for (let i = 0; i < n; i++) spot(i % 3 === 2 ? limb() : i ? around() : [(r() - 0.5) * 0.14, body.top - 0.1 - r() * 0.12, -0.13], 0.035 + r() * 0.07, BLOOD, 0.6 + r() * 0.35); }
  if (w.wounds) for (let i = 0; i < 2 + w.wounds * 7; i++) { const at = i % 2 ? limb() : around(), size = 0.03 + r() * 0.035; spot(at, size * 1.6, 0x5c3a34, 0.6, 'skin'); spot(at, size, 0x4c0f0c, 0.95, 'skin'); }
  if (w.rash) for (let i = 0; i < 16; i++) spot(i % 2 ? limb() : around(), 0.02 + r() * 0.03, 0xa84a3c, 0.5, 'skin');
  const onHead = (x, y, size, color, strength = 0.85) => spot([x * k, up + y * k, -0.1 * k], size * k, color, strength, 'skin');
  if (marks.includes('blood_mouth') || recipe.gear?.includes('fangs')) { onHead(0, 0.044, 0.036, BLOOD, 0.9); onHead(0.008, 0.012, 0.03, BLOOD, 0.8); }
  if (marks.includes('blood_forehead')) { onHead(0.03, 0.2, 0.032, BLOOD, 0.9); onHead(0.045, 0.165, 0.022, BLOOD, 0.85); }
  if (marks.includes('rot')) { onHead(-0.065, 0.085, 0.026, 0x4a4436, 0.75); onHead(-0.068, 0.08, 0.014, 0x54201c, 0.9); }
  if (marks.includes('bruise')) onHead(0.055, 0.1, 0.03, 0x5a4660, 0.6);
  if (recipe.face?.mouth === 'jawless') onHead(0, 0.03, 0.05, 0x4c0f0c, 0.95);
  if (recipe.face?.mouth === 'drool') onHead(0.004, 0.03, 0.016, recipe.dripColor ?? 0x6a6a3a, 0.6);
  const lines = [];
  if (marks.includes('scar_cheek')) lines.push([[0.045, 0.115], [0.072, 0.07]]);
  if (marks.includes('scar_eye')) lines.push([[-0.034, 0.172], [-0.05, 0.095]]);
  const veins = w.veins || marks.includes('veins'), veinColor = new THREE.Color(typeof w.veins === 'number' ? w.veins : 0x5a5468);

  /** Over 0 inside a hole in the clothes, about metres deep. */
  const torn = (p) => (tears ? (noise(p.x * 11 + 7, p.y * 8.5, p.z * 11) * 0.72 + noise(p.x * 25, p.y * 21 + 5, p.z * 25) * 0.28 - (0.745 - 0.095 * tears)) * 0.4 : -1);
  const ragged = (p) => noise(p.x * 30, 4, p.z * 30) * 0.05 + noise(p.x * 60 + 9, 2, p.z * 60) * 0.03;
  const TORN = new Set(['shirt', 'coat', 'trousers', 'suit', 'dress', 'skirt', 'apron', 'cloak']);
  const hidden = (p, joint) => {
    if (joint === 'neck') return !cover.torso && p.y < body.top + 0.022;
    if (joint.startsWith('arm')) return cover.armTo > 0 && armY(p, joint.endsWith('L') ? -1 : 1) < cover.armTo * 0.56 - 0.045;
    if (joint.startsWith('leg')) return cover.legTo > 0 && p.y > 0.905 - cover.legTo * 0.855 + 0.045;
    return false;
  };
  const c2 = new THREE.Color(), blend = (color, to, a) => { if (a > 0) color.lerp(to, Math.min(1, a)); };
  if (!alive && !bony) { if (recipe.face?.mouth !== 'stitched' && r() < 0.7) { onHead((r() - 0.5) * 0.02, 0.036, 0.024 + r() * 0.016, BLOOD, 0.75); } if (r() < 0.6) onHead((r() < 0.5 ? -1 : 1) * (0.05 + r() * 0.03), 0.07 + r() * 0.11, 0.014 + r() * 0.018, r() < 0.5 ? 0x4a1a16 : 0x4e4a3c, 0.75); }
  const SOOT = new THREE.Color(0x1c1917), CHAR = new THREE.Color(0x191412), EMBER = new THREE.Color(0x5a2418), BONE = new THREE.Color(0xcfc4a4), SHADE = new THREE.Color(0x0c0c12), RUST = new THREE.Color(0x7a3a1a), MEAT = new THREE.Color(0x5a1a16), SCAB = new THREE.Color(0x4a2620), INK = new THREE.Color(0x26323e), ACID = new THREE.Color(0xa8a038), ROTTEN = new THREE.Color(0x5e6a54), PURPLE = new THREE.Color(0x6a5a66);
  return {
    cut(p, joint, surface) {
      if (lost(p, joint)) return true;
      if (surface === 'skin') return hidden(p, joint) && torn(p) < -0.012;
      if (!tears || !TORN.has(garment()) || !/^(body|skirt|arm|leg)/.test(joint)) return false;
      if (tears > 0.35 && joint.startsWith('leg') && p.y < 0.05 + ragged(p) * 1.7 * tears) return true;
      if (tears > 0.35 && joint.startsWith('arm') && armY(p, joint.endsWith('L') ? -1 : 1) > cover.armTo * 0.56 - ragged(p) * 1.1 * tears) return true;
      return torn(p) > 0;
    },
    paint(p, n, surface, color, joint) {
      if (surface === 'glow' || surface === 'clear') return;
      const skin = surface === 'skin', big = noise(p.x * 7 + 20, p.y * 7, p.z * 7), fine = noise(p.x * 26, p.y * 26, p.z * 26 + 3);
      if (skin && joint !== 'part') {
        if (!alive) {
          // Blotched, livid where it sags, greenish where it rots.
          blend(color, ROTTEN, 0.12 + step(0.45, 0.75, big) * 0.42);
          blend(color, PURPLE, step(0.52, 0.8, noise(p.x * 9, p.y * 9 + 30, p.z * 9)) * 0.5);
          color.multiplyScalar(0.7 + fine * 0.3);
        }
        if (joint === 'head') {
          const x = Math.abs(p.x) / k, y = (p.y - up) / k, face = p.z < -0.02 ? 1 : 0;
          const socket = Math.exp(-(((x - 0.04) / 0.021) ** 2) - ((y - 0.13) / 0.017) ** 2), cheek = Math.exp(-(((x - 0.068) / 0.02) ** 2) - ((y - 0.068) / 0.026) ** 2);
          if (!alive) { color.multiplyScalar(1 - face * (0.72 * socket + 0.42 * cheek)); blend(color, PURPLE, face * socket * 0.3); } else blend(color, MEAT, face * socket * (recipe.redEyes ? 0.4 : 0.12));
          for (const [a, b] of lines) { const X = p.x / k, dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((X - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy), 0, 1), d = Math.hypot(X - a[0] - dx * t, y - a[1] - dy * t); if (face) blend(color, MEAT, step(0.0065, 0.0025, d) * 0.75); }
          if (marks.includes('coal_dust')) blend(color, SOOT, step(0.4, 0.7, big * 0.5 + fine * 0.5) * 0.7);
        }
        if (veins) blend(color, veinColor, step(0.045, 0.015, Math.abs(noise(p.x * 14, p.y * 9, p.z * 14 + 50) - 0.5)) * 0.62);
        if (bony) { color.copy(BONE).multiplyScalar(0.72 + fine * 0.36); blend(color, CHAR, step(0.62, 0.8, big) * 0.35); }
        if (recipe.skull && joint === 'head' && p.z < 0) {
          // A skull: hollow sockets, the nose's hole, sunken temples and cheeks.
          const x = Math.abs(p.x) / k, y = (p.y - up) / k, el = (cx, cy, rx, ry) => step(1.15, 0.8, Math.hypot((x - cx) / rx, (y - cy) / ry));
          blend(color, SHADE, Math.max(el(0.0405, 0.133, 0.027, 0.023), el(0, 0.088, 0.0125 * step(0.112, 0.082, y) + 0.003, 0.02)));
          color.multiplyScalar(1 - 0.55 * Math.max(el(0.075, 0.066, 0.02, 0.028), el(0.092, 0.17, 0.02, 0.03)));
        }
        if (w.scab) { blend(color, SCAB, 0.45 + step(0.4, 0.7, big) * 0.4); color.multiplyScalar(0.75 + fine * 0.5); }
        if (w.char) { blend(color, CHAR, 0.72 + big * 0.25); blend(color, EMBER, step(0.66, 0.76, fine) * 0.7); }
        if (w.tattoos && !joint.startsWith('leg') && joint !== 'head') blend(color, INK, step(0.05, 0.03, Math.abs(noise(p.x * 18, p.y * 18, p.z * 18 + 8) - 0.5)) * 0.65);
        if (tears > 0 && hidden(p, joint)) { color.multiplyScalar(0.7); blend(color, MEAT, step(0.35, 0.7, fine) * 0.75); }
        if (w.bloodyHands && joint.startsWith('hand')) blend(color, c2.set(BLOOD), 0.55 + fine * 0.4);
      } else if (surface === 'cloth' && joint !== 'part') {
        const edge = tears ? step(-0.03, 0, torn(p)) : 0;
        color.multiplyScalar(0.9 + fine * 0.16 - edge * 0.25);
        if (!alive) color.multiplyScalar(0.93 - step(0.5, 0.8, big) * 0.16);
        if (w.acid) blend(color, ACID, step(0.6, 0.72, big) * w.acid * 0.8);
        if (w.meld) blend(color, bareSkin, step(0.5, 0.66, big) * w.meld * 0.85);
        if (w.char) blend(color, CHAR, step(0.5, 0.65, big) * 0.8);
      }
      if (joint === 'part') color.multiplyScalar(0.9 + fine * 0.18);
      for (const s of spots) {
        if (joint === 'part' || (s.on === 'skin' && !skin)) continue;
        const d = p.distanceTo(s.at);
        if (d < s.size * 1.9) blend(color, s.color, step(s.size, s.size * 0.62, d * (0.75 + fine * 0.7)) * s.strength);
      }
      if (w.soot) blend(color, SOOT, step(0.72 - w.soot * 0.3, 0.92 - w.soot * 0.3, big) * 0.6);
      if (w.rust && !skin) blend(color, RUST, step(0.5, 0.7, big) * w.rust);
      if (w.shadow) blend(color, SHADE, Math.min(0.95, w.shadow * (0.7 + big * 0.5)));
      void n;
    },
  };
}
