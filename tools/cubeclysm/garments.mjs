#!/usr/bin/env node
// The garment list (docs/standard.zh.md 2.2): how each CDDA wearable is worn — the pattern it is
// cut to, its sleeves, hem and shaft, its details and its colours — for engines that make people's
// clothes to measure (Cataclysm-Vox src/render/character/person/clothes.ts has the patterns).
//
//  - Pattern and lengths: CDDA's own coverage (page/worn-data.json, written by the engine), with
//    the id telling what coverage cannot (a cap from a cowboy hat);
//  - colours: the item's own model, block by block (body → main; lapel, collar, cuff, strap →
//    trim; buttons, zip, buckle → metal; sole), so what is worn looks like what lies on the
//    ground; without a model, CDDA's colour name;
//  - garments-made.json: { "<id>": { …fields } } on top of that, set by hand for common clothes.
//
// Writes models/cubeclysm/garments.json and names it in meshset.json as wardrobe.garments.
//
//   node tools/cubeclysm/garments.mjs [--list <cut>]
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { availableParallelism } from 'node:os';
import { inflateSync } from 'node:zlib';
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';

const root = resolve(import.meta.dirname, '../..');
const out = 'models/cubeclysm/garments.json';
const read = (f) => JSON.parse(readFileSync(join(root, f), 'utf8'));
const DATA = read('tools/cubeclysm/page/worn-data.json');
const MADE = existsSync(join(root, 'tools/cubeclysm/garments-made.json')) ? read('tools/cubeclysm/garments-made.json') : {};
/** CDDA colour names → cloth (page/worn.js COLORS). */
const COLORS = {
  white: '#e6e2d8', light_gray: '#b4b2ac', dark_gray: '#56585c', black: '#2a2a2c', red: '#8e2a24', light_red: '#c8605a', green: '#3f6034', light_green: '#7a9e58',
  blue: '#34507e', light_blue: '#6a8cb8', cyan: '#357e8a', light_cyan: '#86bcc4', magenta: '#7a3670', pink: '#d08aa8', yellow: '#d0b440', brown: '#6a4a2c',
};
const named = (c) => { const n = String(c ?? '').replace(/^[a-z]_/, ''); return COLORS[n] ?? COLORS[n.replace(/_(black|white|red|green|yellow|blue|magenta|cyan)$/, '')] ?? COLORS.light_gray; };

// ── Colours, from an item's model ─────────────────────────────────────────────────────────

/** An 8-bit PNG as RGBA. */
function png(buf) {
  let at = 8, w = 0, h = 0, type = 0, plte = null, trns = null;
  const data = [];
  while (at < buf.length) {
    const len = buf.readUInt32BE(at), kind = buf.toString('latin1', at + 4, at + 8), body = buf.subarray(at + 8, at + 8 + len);
    if (kind === 'IHDR') { w = body.readUInt32BE(0); h = body.readUInt32BE(4); type = body[9]; if (body[8] !== 8 || body[12]) return null; }
    else if (kind === 'PLTE') plte = body; else if (kind === 'tRNS') trns = body; else if (kind === 'IDAT') data.push(body);
    if (kind === 'IEND') break;
    at += 12 + len;
  }
  const n = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[type], raw = inflateSync(Buffer.concat(data)), line = w * n, px = new Uint8Array(line * h), rgba = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (line + 1)];
    for (let x = 0; x < line; x++) {
      const a = x >= n ? px[y * line + x - n] : 0, b = y ? px[(y - 1) * line + x] : 0, c = x >= n && y ? px[(y - 1) * line + x - n] : 0, p = a + b - c;
      const paeth = Math.abs(p - a) <= Math.abs(p - b) && Math.abs(p - a) <= Math.abs(p - c) ? a : Math.abs(p - b) <= Math.abs(p - c) ? b : c;
      px[y * line + x] = raw[y * (line + 1) + 1 + x] + [0, a, b, (a + b) >> 1, paeth][f];
    }
  }
  for (let i = 0; i < w * h; i++) {
    const s = i * n, c = type === 3 ? [plte[px[i] * 3], plte[px[i] * 3 + 1], plte[px[i] * 3 + 2], trns?.[px[i]] ?? 255] : n >= 3 ? [px[s], px[s + 1], px[s + 2], n === 4 ? px[s + 3] : 255] : [px[s], px[s], px[s], 255];
    rgba.set(c, i * 4);
  }
  return { w, h, rgba };
}

/** Each block of a model: its name, area and mean colour (texture × material). */
function blocks(file) {
  const buf = readFileSync(file), len = buf.readUInt32LE(12), g = JSON.parse(buf.subarray(20, 20 + len).toString('utf8')), bin = buf.subarray(28 + len);
  const images = (g.images ?? []).map((i) => { if (i.bufferView === undefined || i.mimeType !== 'image/png') return null; const v = g.bufferViews[i.bufferView]; return png(bin.subarray(v.byteOffset ?? 0, (v.byteOffset ?? 0) + v.byteLength)); });
  const accessor = (i) => {
    const a = g.accessors[i], v = g.bufferViews[a.bufferView], n = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[a.type], size = { 5121: 1, 5123: 2, 5125: 4, 5126: 4 }[a.componentType], step = v.byteStride ?? n * size, at = (v.byteOffset ?? 0) + (a.byteOffset ?? 0);
    const get = { 5121: 'readUInt8', 5123: 'readUInt16LE', 5125: 'readUInt32LE', 5126: 'readFloatLE' }[a.componentType], q = a.normalized ? { 5121: 255, 5123: 65535 }[a.componentType] : 1;
    return Array.from({ length: a.count }, (_, k) => Array.from({ length: n }, (_, c) => bin[get](at + k * step + c * size) / q));
  };
  const srgb = (v) => Math.round(255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055)), linear = (v) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  const list = [];
  for (const node of g.nodes ?? []) {
    if (node.mesh === undefined || /^fx_/.test(node.name ?? '')) continue;
    for (const p of g.meshes[node.mesh].primitives) {
      const m = g.materials?.[p.material]?.pbrMetallicRoughness ?? {}, tex = m.baseColorTexture ? images[g.textures[m.baseColorTexture.index].source] : null, k = m.baseColorFactor ?? [1, 1, 1, 1];
      const pos = accessor(p.attributes.POSITION), uv = p.attributes.TEXCOORD_0 !== undefined ? accessor(p.attributes.TEXCOORD_0) : null, ix = p.indices !== undefined ? accessor(p.indices).map((v) => v[0]) : pos.map((_, i) => i);
      let area = 0;
      const sum = [0, 0, 0];
      for (let t = 0; t + 2 < ix.length; t += 3) {
        const [a, b, c] = [pos[ix[t]], pos[ix[t + 1]], pos[ix[t + 2]]], u = b.map((v, i) => v - a[i]), v = c.map((q, i) => q - a[i]);
        const s = Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]) / 2;
        area += s;
        for (const [x, y, z] of [[0.34, 0.33, 0.33], [0.7, 0.15, 0.15], [0.15, 0.7, 0.15], [0.15, 0.15, 0.7]]) {
          let rgb = [255, 255, 255];
          if (tex && uv) { const at = [0, 1].map((n) => uv[ix[t]][n] * x + uv[ix[t + 1]][n] * y + uv[ix[t + 2]][n] * z), o = (Math.min(tex.h - 1, Math.max(0, Math.floor(at[1] * tex.h))) * tex.w + Math.min(tex.w - 1, Math.max(0, Math.floor(at[0] * tex.w)))) * 4; rgb = [tex.rgba[o], tex.rgba[o + 1], tex.rgba[o + 2]]; }
          rgb.forEach((q, i) => { sum[i] += (linear(q) * k[i] * s) / 4; });
        }
      }
      if (area > 0) list.push({ name: String(node.name ?? '').replace(/^block_/, ''), area, rgb: sum.map((q) => srgb(q / area)) });
    }
  }
  return list;
}

const hex = (rgb) => `#${rgb.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('')}`;
const mean = (l) => { const a = l.reduce((s, b) => s + b.area, 0); return l.length ? hex([0, 1, 2].map((i) => l.reduce((s, b) => s + b.rgb[i] * b.area, 0) / a)) : undefined; };
const SOLE = /sole|tread|heel/i, METAL = /button|zip|buckle|snap|stud|rivet|grommet|eyelet|clasp|lace|ring\b|filter/i, TRIM = /lapel|collar|cuff|welt|strap|belt|trim|band|brim|visor|webbing|piping|peak|lens|glass|waist|rim|edge|flap/i;
const HIDDEN = /lining|neckhole|inside|hole|seam|fold/i;

function coloursOf(id) {
  const file = join(root, `models/cubeclysm/items/${id}.glb`);
  if (!existsSync(file)) return null;
  const all = blocks(file).filter((b) => !HIDDEN.test(b.name));
  if (!all.length) return null;
  const pick = (re, not) => all.filter((b) => re.test(b.name) && !(not && not.test(b.name)));
  const rest = all.filter((b) => !SOLE.test(b.name) && !METAL.test(b.name) && !TRIM.test(b.name));
  // The largest block, with what is near its colour: a mean of everything would be mud.
  const big = [...(rest.length ? rest : all)].sort((a, b) => b.area - a.area), lead = big[0], like = big.filter((b) => Math.hypot(...b.rgb.map((v, i) => v - lead.rgb[i])) < 40);
  return { c: mean(like), t: mean(pick(TRIM, SOLE)), m: mean(pick(METAL)), s: mean(pick(SOLE)) };
}

// ── Patterns, from the engine's coverage ──────────────────────────────────────────────────

/** How far down a limb a garment goes: the share covered of each stretch, in order. */
function reach(t, stretches) {
  let to = 0;
  for (const [sub, a, b] of stretches) {
    const p = t.parts.filter((q) => q.sub.some((s) => s.startsWith(sub)));
    if (!p.length) continue;
    const share = Math.max(...p.map((q) => q.coverage)) / 100;
    to = Math.max(to, a + (b - a) * (share < 0.65 ? Math.max(0.35, share) : 1));
  }
  // Nearly to the wrist or the ankle is all the way: a cuff short of it looks outgrown.
  return to > 0.72 ? stretches.at(-1)[2] : Math.round(to * 100) / 100;
}
const SLEEVE = [['arm_shoulder', 0, 0.12], ['arm_upper', 0.12, 0.44], ['arm_elbow', 0.44, 0.58], ['arm_lower', 0.58, 0.985]];
const LEG = [['leg_hip', 0, 0.14], ['leg_upper', 0.14, 0.42], ['leg_knee', 0.42, 0.58], ['leg_lower', 0.58, 1]];

/** What coverage and the general rules get wrong, by id: [ids, the pattern (null: nothing to see)]. */
const KNOWN = [
  [/^integrated_.*(horn|antler|teeth|fang|mandible|claw|talon|electro|bio|robofac|multimeter|radio|transponder|welder|_nl_|_ar$|aura|pincer|lynx|beak|tail|quill|spine)/, null],
  [/^mininuke/, null],
  [/^cape_/, { cut: 'cloak' }],
  [/(long|short|self|great|composite|recur|recurve|reflex)bow$|bow_meteor$|^rope_|^vine_|^seatbelt$/, { cut: 'sling' }],
  [/^integrated_/, { cut: 'suit', sleeve: 0.985, len: 1, o: ['tight', 'skin'] }],
  [/(teeth|fangs?|mandibles)$|^(cig|cigar|joint)_lit|bio_purifier|bio_eyes|^insert_|^outsert_|(esapi|esbi|ballistic|ceramic|eod|migo|stab|lead|groin)_.*plate|(esapi|esbi|eod|migo|stab)_(side)?plate|migo_sideplate|wrist_computer|rad_monitor|^ring_|smart_watch|knuckle_|flask_hip|suitcase|tourniquet|bootstrap|anklet|ankle_wallet|dimensional_anchor|^tuba$|toe_talons|garter|battery_comp|^exodii/, null],
  [/^armor_(?!.*(chest|breast))(.*_)?(light|heavy|half|)plate(_xs|_advanced)?$|^armor_star_samurai$/, { cut: 'suit', sleeve: 0.985, len: 1, o: ['plate'] }],
  [/^veil_/, { cut: 'hood', o: ['veil'] }],
  [/^beret/, { cut: 'beanie', o: ['beret'] }],
  [/tiara|circlet|chaplet/, { cut: 'band' }],
  [/nvg|vis_aug|head_rig|phase_immersion|night_vision/, { cut: 'goggles' }],
  [/wearable_light|headlamp/, { cut: 'band' }],
  [/(chainmail|gambeson|aketon|nomex)_hood|cowl_wool|^hood_/, { cut: 'hood' }],
  [/aventail|throat_guard|neck_plate|ski_loose|neck_guard|gorget/, { cut: 'scarf', o: ['wrap'] }],
  [/chainmail_face|steel_facemask/, { cut: 'mask', o: ['eyes'] }],
  [/^american_flag|_flag$|electric_blanket|sleeping_bag|blanket|samghati|uttarasanga|highland_shroud/, { cut: 'cloak', len: 0.6 }],
  [/_glove_|^long_gloves?/, { cut: 'gloves', o: ['long'] }],
  [/^bandolier|^baldric|^belt50|rope_\d|quiver/, { cut: 'sling', o: ['long'], size: 2 }],
  [/swag_bag|hide_tainted_bag|deployment_bag/, { cut: 'sling', size: 8 }],
  [/chest_?rig|_rig$|load_bearing_vest|triple_stacker/, { cut: 'carrier', o: ['soft', 'pouches'] }],
  [/suspenders|shoulder_holster/, { cut: 'belt', o: ['braces'] }],
  [/bellywrap|corset/, { cut: 'belt', o: ['wide', 'high'] }],
  [/_pouch|stone_pouch|belt_loop/, { cut: 'belt', o: ['pouches'] }],
  [/altered_apron|waist_apron/, { cut: 'skirt', len: 0.5, o: ['tight'] }],
  [/leg_sheath|^(b|)sheath|nylon_quiver/, { cut: 'holster' }],
  [/leg_warmers|gaiter|armor_leg_/, { cut: 'pads', o: ['shin'] }],
  [/^vest_(jean|leather)/, { cut: 'coat', sleeve: 0, hem: 0.9, o: ['lapel', 'zip'] }],
  [/^officer_uniform/, { cut: 'suit', sleeve: 0.985, len: 1, o: ['lapel'] }],
];

function pattern(id, t) {
  const known = KNOWN.find(([re]) => re.test(id.replace(/^x[ls]_/, '')) || re.test(id));
  if (known) return known[1] ?? { cut: 'none' };
  const subs = new Set(t.parts.flatMap((p) => p.sub)), covers = new Set(t.parts.flatMap((p) => p.covers)), layers = new Set(t.parts.flatMap((p) => p.layers));
  const any = (re) => [...subs].some((s) => re.test(s)), mats = Object.keys(t.materials).join(' '), text = `${id} ${t.name}`.toLowerCase(), says = (re) => re.test(text);
  const tight = layers.has('SKINTIGHT') || t.flags.includes('SKINTIGHT'), outer = layers.has('OUTER') || t.flags.includes('OUTER'), belted = layers.has('BELTED') || layers.has('WAIST');
  const sleeve = reach(t, SLEEVE), len = reach(t, LEG), litres = (t.volume_ml ?? 1000) / 1000;
  const o = [];
  const put = (cond, ...what) => { if (cond) o.push(...what); };
  const chest = subs.has('torso_upper') || subs.has('torso_lower'), rigid = t.rigid || /steel|iron|plastic|kevlar|ceramic|bronze|titanium/.test(mats);

  // Worn in the hand, on a finger, in an ear: too small to see, or nothing on the body.
  if (/ring$|_ring\b|earring|cufflink|dental|tooth|bracelet|wristwatch|watch\b|badge|holo_|collar_pin|piercing|_stud|plate_|esapi_plate|tieclip/.test(id) && !/strap|vest/.test(id)) return { cut: 'none' };

  // Head.
  if (says(/respirator|gas ?mask|gasmask|mask_gas|mask_filter|mask_bal_gas/)) return { cut: 'mask', o: ['gas'] };
  if (says(/glasses|spectacles|sunglass|monocle/) && covers.has('eyes')) { put(says(/sun|dark|welding|eclipse|mirror/), 'dark'); put(says(/round|bal\b/), 'round'); put(says(/safety|3d|fitover|fancy|thick/), 'thick'); return { cut: 'glasses', o }; }
  const crown = t.parts.find((p) => p.sub.includes('head_crown'));
  if (crown && !chest) {
    if (says(/balaclava|ski ?mask|shemagh|keffiyeh|turban_full|niqab|ninja/)) return { cut: 'hood', o: ['face'] };
    if (says(/cowboy|10gal|fedora|boonie|bucket|straw|sun ?hat|sombrero|bowler|trilby|panama|top ?hat|tophat|porkpie|pilgrim|witch|wide.?brim|campaign|stetson|gat\b|deerstalker|beekeep/)) return { cut: 'brim', size: says(/10gal|cowboy|sombrero|straw|sun|beekeep|witch/) ? (says(/sombrero|sun/) ? 0.54 : 0.42) : 0.35, o: says(/cowboy|10gal|fedora|stetson|trilby/) ? [] : ['flat'] };
    if (/swim_cap|kufi/.test(id)) return { cut: 'beanie' };
    if (says(/ball ?cap|baseball|hat_ball|\bcap\b|_cap\b|newsboy|kepi|golf|visor|patrol|garrison|peaked|flat_cap/) && !rigid) return { cut: 'cap' };
    if (rigid || says(/helm|hard ?hat|hat_hard|barbute|kabuto|sallet|coif/)) { put(crown.coverage >= 95 && any(/head_nape/) || covers.has('mouth'), 'ears'); put(covers.has('eyes') && !covers.has('mouth'), 'visor'); put(says(/hard ?hat|hat_hard|firehelmet|firefighter|construction|jockey|riding/), 'peak'); return { cut: 'helmet', o }; }
    if (says(/hood|cowl|headscarf|hijab|shawl/)) return { cut: 'hood' };
    return { cut: 'beanie' };
  }
  if (!chest && covers.has('head')) return says(/band|halo|tiara|crown|circlet|ribbon|wreath|headlamp|head_?lamp|bandana|sweat/) ? { cut: 'band' } : { cut: subs.has('head_ear_l') && !subs.has('head_forehead') ? 'none' : 'band' };
  if (covers.has('eyes') && !chest) return covers.has('mouth') ? { cut: 'mask', o: ['eyes'] } : { cut: 'goggles' };
  if (covers.has('mouth') && !chest) return says(/scarf|shemagh|kerchief/) ? { cut: 'scarf' } : { cut: 'mask', o: ['cloth'] };
  if (says(/scarf|stole\b/)) return { cut: 'scarf' };
  if (says(/tie_|necktie|\btie\b|bolo/)) return { cut: 'tie' };

  // Hands and feet.
  if (!chest && !len && !sleeve && any(/^hand_/)) { put(says(/fingerless|half/) || !any(/hand_fingers/), 'fingerless'); put(says(/thick|winter|heavy|gauntlet|hazmat|fire|boxing|welding|fur|oven/) || rigid, 'thick'); put(any(/arm_lower/) || says(/gauntlet|long|opera/), 'long'); return { cut: 'gloves', o }; }
  if (!chest && any(/^foot_/)) {
    if (says(/sock|stocking|legging|hosiery|tights|foot ?wrap|booties_thermal/) || (tight && !rigid)) return { cut: 'socks', size: any(/leg_upper/) ? 0.45 : any(/leg_lower/) || says(/long|knee|thigh|stocking/) ? 0.38 : says(/ankle/) ? 0.13 : 0.21 };
    if (says(/sandal|flip.?flop|geta|thong|slides/)) return { cut: 'sandals' };
    const high = any(/leg_knee/) || says(/wader|thigh|hip/) ? 0.42 : any(/leg_lower/) ? 0.36 : says(/boot|sabaton|greave/) ? 0.25 : says(/hi.?top|basketball/) ? 0.17 : 0.1;
    put(says(/sneaker|boot|trainer|cleat|skate/) && !says(/rubber|rain|cowboy|slip|wader|fur|bunker|hazmat|wellington|motor|knee.?high/), 'laces'); put(says(/rubber|rain|wader|hazmat|wellington|slipper|clown|bunker/), 'rubber'); put(says(/steel/), 'steel');
    return { cut: 'boots', size: high, o };
  }

  // Bags, belts, armour hung on.
  if (says(/fanny|waist ?pack|belt ?bag/) || /^fanny/.test(id)) return { cut: 'belt', o: ['pouches'] };
  if (any(/torso_hanging_back/) && !subs.has('torso_upper')) {
    if (says(/quiver|sheath|scabbard|sling\b|bandolier|baldric|rifle|guitar|bow_sling|back_holster/)) return { cut: 'sling', o: ['long'], size: litres };
    if (says(/duffel|messenger|satchel|purse|mbag|golf|handbag|briefcase|dump|sling/)) return { cut: 'sling', size: litres };
    put(litres < 3 || says(/drawstring|sack|makeshift/), 'plain');
    return { cut: 'pack', size: Math.round(Math.min(60, Math.max(4, litres * (litres < 8 ? 2 : 1.1))) * 10) / 10, o };
  }
  if (!subs.has('torso_upper') && (any(/torso_hanging_front/) || says(/purse|satchel|messenger|sling|bandolier/)) && !len) return says(/chest ?rig|rig\b/) ? { cut: 'carrier', o: ['soft', 'pouches'] } : { cut: 'sling', size: litres, o: says(/bandolier/) ? ['long'] : [] };
  if (any(/torso_waist/) && !subs.has('torso_lower') || says(/\bbelt\b|_belt|fanny|obi\b|sash/) && !chest) { put(says(/tool|police|survivor|pouch|fanny|pack|utility|duty|webbing|war/), 'pouches'); put(says(/tool|police|weight|judo|war/), 'wide'); return { cut: 'belt', o }; }
  if (says(/holster|leg_bag|thigh|ankle_wallet|leg pouch|legrig/) && !chest) return { cut: 'holster' };

  // The body.
  if (says(/apron/)) return { cut: 'apron', len: Math.max(0.3, len) };
  if (says(/cloak|cape\b|poncho|mantle|shawl|serape|ponc/)) { put(says(/poncho|serape/), 'closed'); put(any(/head_/) || t.flags.includes('HOOD'), 'hood'); return { cut: 'cloak', len: Math.max(0.35, len || 0.4), o }; }
  if (chest && len > 0.5 && /^(suit|tux|[a-z_]*(_suit|_tux))$/.test(id) && says(/\bsuit\b|tux/) && /cotton|wool|nylon|lycra/.test(mats) && !says(/swim|wet|hazmat|clean|survivor|track|jump|union|body|cat|fire|flight|space|diving|ghillie|snow|ski|envir|anti|chem|proof|union|zentai|sauna|combat|power|bee|costume|gimp|motor|racing/)) return { cut: 'suit', sleeve: Math.max(sleeve, 0.98), len: 1, o: ['lapel'] };
  if (chest && len > 0.5 && !outer && tight) return { cut: 'suit', sleeve, len, o: ['tight'] };
  const brief = says(/short|mini|cheer|nano/), robe = says(/dress|gown|kimono|yukata|abaya|thawb|robe|cassock|habit|toga|chiton|kirtle|sari|sundress/) && !says(/dress_shirt|dress shirt|dressing|dress_shoes/);
  if (robe && chest) return { cut: 'dress', sleeve, len: brief ? 0.4 : Math.max(0.35, len), o: says(/slim|cocktail|evening/) ? ['tight'] : [] };
  if (chest && len > 0.5 && (any(/leg_lower/) || !outer)) { put(any(/head_crown/), 'hood'); put(says(/belt|flight|survivor|judo|karate|gi\b/), 'belt'); return { cut: 'suit', sleeve, len, o }; }
  if (!chest && t.flags.includes('ALLOWS_LEG_TENTACLES') && any(/leg_hip/) || says(/skirt|kilt|sarong|hakama/)) return { cut: 'skirt', len: Math.max(0.24, len || 0.4), o: says(/tight|pencil|miniskirt/) ? ['tight'] : [] };
  if (!chest && len) {
    const knee = any(/leg_knee/), only = !any(/leg_hip/);
    if (only && (rigid || says(/pad|guard|greave|shin|brace|cuisse|chaps|gaiter/))) return { cut: 'pads', o: [any(/leg_lower/) ? 'shin' : 'knee', ...(knee ? ['knee'] : [])] };
    if (tight && len <= 0.42) return { cut: 'briefs', len: Math.min(len, says(/boxer|long|short/) ? 0.26 : 0.06) };
    put(tight, 'tight'); put(!tight && (outer || says(/baggy|sweat|cargo|ski|fur|rain|pajama|hazmat|bunker|snow|loose|jnco/)), 'loose'); put(says(/cargo|army|tactical|survivor|bdu|military|utility|work/), 'cargo'); put(says(/bib|overall/), 'bib');
    put(!tight && says(/jeans|dress|suit|cargo|army|leather|chino|slack|^pants$|belt/), 'belt'); put(rigid && !tight, 'knees');
    return { cut: 'trousers', len, o };
  }
  if (!chest && sleeve) return { cut: 'pads', o: any(/arm_lower/) ? ['arm', 'elbow'] : ['elbow'] };
  if (!chest) return { cut: 'none' };

  // Tops.
  const low = subs.has('torso_lower');
  if (says(/\bbra\b|_bra|bikini_top|binder|chestwrap|sports bra|bandeau/)) return { cut: 'bra' };
  if (/^kevlar|soft_armor|stab_vest/.test(id)) return { cut: 'carrier', o: ['soft'] };
  if (outer && !sleeve && (rigid || says(/armor|ballistic|carrier|vest_kevlar|plate|rig|cuirass|esapi|flak/))) { put(!says(/ballistic|esapi|plate|carrier/), 'soft'); put(says(/chest ?rig|tactical|load|webbing|pouch/), 'pouches'); return { cut: 'carrier', o }; }
  const coat = outer || says(/jacket|coat|blazer|cardigan|parka|vest|waistcoat|gambeson/) && !says(/shirt|sweater|undervest/);
  // Pulled over the head, of cloth: a loose top.
  if (coat && sleeve && !len && !rigid && says(/hoodie|sweatshirt|pullover|sweater|jersey/)) return { cut: 'shirt', sleeve: Math.min(sleeve, 0.985), o: ['loose', ...(says(/hoodie|hooded/) ? ['hood'] : [])] };
  if (coat) {
    const pull = says(/sweatshirt|pullover|hoodie|sweater|jersey|cuirass|hauberk|chainmail|gambeson|aketon|jerkin|tunic|tabard|surcoat/) || (rigid && !says(/jacket|coat|vest/));
    const long = len > 0 || says(/trench|duster|long.?coat|overcoat|lab|greatcoat|peacoat|raincoat|coat_rain|winter/);
    put(pull, 'pull'); put(says(/hood|parka|rain|windbreaker|winter|fur|ski|snow|arctic/) || t.flags.includes('HOOD'), 'hood'); put(says(/fur\b|fur_|parka|arctic|aviator|sheepskin/), 'fur'); put(says(/parka|puff|winter|down|ski|arctic|snow/) && !/fur/.test(mats), 'puffy');
    put(says(/blazer|suit|trench|tux|leather|army|duster|lab|peacoat|tail|sport ?coat|jacket_jean|denim|flight|overcoat|waistcoat|letterman/) && !pull, 'lapel');
    put(!pull && says(/trench|blazer|suit|lab|peacoat|tux|duster|wool|overcoat|denim|jean|waistcoat|tail/), 'buttons'); put(says(/trench|peacoat/), 'double', 'epaulettes'); put(says(/army|police|flight/), 'epaulettes', 'chest');
    if (!pull && !o.includes('buttons')) o.push('zip');
    put(says(/trench|duster|robe/), 'belt'); put(sleeve > 0 && !pull, says(/army|military|field|work|police|evac|bunker|fire/) ? 'patch' : 'slant'); put(!pull && (says(/windbreaker|rain|bunker|fire|hazmat|ski|parka|winter|army|evac/)), 'closed'); put(!sleeve && !pull && !o.includes('lapel'), 'stand');
    const hem = long ? Math.round((0.9 - Math.max(0.14, Math.min(0.46, len || 0.36)) * 0.855) * 100) / 100 : 0.9;
    return { cut: 'coat', sleeve, hem, o };
  }
  put(tight, 'tight'); put(!sleeve, 'tank'); put(says(/hood/), 'hood'); put(says(/sweater|hood|sweatshirt|jersey|flannel|loose|wool|tunic/), 'loose'); put(says(/turtle/), 'turtle');
  if (says(/dress_shirt|dress shirt|polo|flannel|hawaiian|button|uniform|work ?shirt|linuxtshirt_|bowling|western/)) o.push('collar', ...(says(/polo/) ? [] : ['buttons', 'pocket']));
  return { cut: 'shirt', sleeve: Math.min(sleeve, 0.985), ...(low ? {} : { hem: 1.1 }), o };
}

// ── The list ──────────────────────────────────────────────────────────────────────────────

// Reading 2500 models: a few threads share it.
if (!isMainThread) {
  parentPort.postMessage(workerData.map((id) => [id, coloursOf(id)]));
  process.exit(0);
}
const ids = Object.keys(DATA), threads = Math.min(6, Math.max(1, availableParallelism() - 2));
const colours = Object.fromEntries((await Promise.all(Array.from({ length: threads }, (_, n) => new Promise((done, fail) => {
  new Worker(new URL(import.meta.url), { workerData: ids.filter((_id, i) => i % threads === n) }).once('message', done).once('error', fail);
})))).flat());

const items = {};
let modelled = 0;
for (const [id, t] of Object.entries(DATA)) {
  if (!t?.parts) continue;
  const p = { ...pattern(id, t) };
  if (p.cut === 'none' && !MADE[id]) { items[id] = { cut: 'none', c: named(t.color) }; continue; }
  const found = colours[id];
  if (found) modelled++;
  // Mail and plate shine.
  const metals = Object.entries(t.materials).filter(([m]) => /steel|iron|bronze|brass|alumin|titan|silver|gold|metal/.test(m)).length;
  if (metals && (metals * 2 > Object.keys(t.materials).length || /chainmail|plate|lorica|cuirass|lamellar/.test(id)) && !['glasses', 'cap', 'beanie', 'pack', 'sling', 'belt', 'mask'].includes(p.cut)) p.o = [...(p.o ?? []), 'metal'];
  const g = { cut: p.cut, c: found?.c ?? named(t.color), ...(found?.t ? { t: found.t } : {}), ...(found?.m ? { m: found.m } : {}), ...(found?.s ? { s: found.s } : {}), k: String(t.color ?? '').replace(/^c_/, ''), ...p, ...(MADE[id] ?? {}) };
  // Plate and mail in the colour of their metal, not of the padding between.
  if (g.o?.includes('metal') && !MADE[id]?.c) {
    const grey = (h) => { const v = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); return Math.max(...v) > 78 && Math.max(...v) - Math.min(...v) < 32 ? Math.max(...v) : 0; };
    const steel = [g.c, g.t, g.m].filter(Boolean).filter(grey).sort((a, b) => grey(a) - grey(b));
    if (!grey(g.c)) { const old = g.c; g.c = steel[0] ?? '#8d9194'; g.t = g.o.includes('plate') ? undefined : old; } else if (g.o.includes('plate')) g.t = undefined;
  }
  if (g.o && !g.o.length) delete g.o;
  if (g.o) g.o = [...new Set(g.o)];
  items[id] = g;
}
const doc = { $comment: 'How each wearable is worn (tools/cubeclysm/garments.mjs, docs/standard.zh.md 2.2). cut: the pattern; c/t/m/s: main, trim, metal, sole colours from the item model; k: the CDDA colour they stand for.', colors: COLORS, items };
writeFileSync(join(root, out), `${JSON.stringify(doc).replace(/("[^"]+":\{"cut")/g, '\n$1')}\n`);
const cuts = {};
for (const g of Object.values(items)) cuts[g.cut] = (cuts[g.cut] ?? 0) + 1;
console.log(`${out}: ${Object.keys(items).length} wearables, ${modelled} coloured from their models`, cuts);
const want = process.argv.indexOf('--list');
if (want > 0) for (const [id, g] of Object.entries(items)) if (g.cut === process.argv[want + 1]) console.log(id, JSON.stringify(g));

// Named in the mesh set.
const set = readFileSync(join(root, 'meshset.json'), 'utf8');
if (!/"garments":/.test(set)) writeFileSync(join(root, 'meshset.json'), set.replace(/("wardrobe": ?\{)/, `$1"garments":"${out}",`));
