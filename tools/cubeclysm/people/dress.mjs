// What a block recipe (page/recipes.js and its kin) comes to on the rounded body: build, clothes,
// hair, face, and which of its blocks the clothes stand for. The clothes are patterns of the
// garment list (garments.mjs), so a zombie wears what a survivor would.
const css = (c) => `#${(c & 0xffffff).toString(16).padStart(6, '0')}`;
const rgb = (c) => [(c >> 16) & 255, (c >> 8) & 255, c & 255];
export const near = (a, b, d = 26) => Math.hypot(...rgb(a).map((v, i) => v - rgb(b)[i])) < d;
const dark = (c, k) => rgb(c).reduce((s, v) => (s << 8) | Math.min(255, Math.round(v * k)), 0);

/** Strength and body mass that go with a block body type. */
const BUILDS = {
  standard: { str: 8, bmi: 2.7 }, female: { str: 7, bmi: 2.7 }, teen: { str: 6, bmi: 2.4 }, child: { str: 5, bmi: 3 }, crawler: { str: 7, bmi: 2 },
  fat: { str: 8, bmi: 11 }, bloated: { str: 7, bmi: 19 }, tough: { str: 14, bmi: 3.6 }, brute: { str: 20, bmi: 4.2 }, giant: { str: 22, bmi: 6 }, lanky: { str: 6, bmi: 1 }, elongated: { str: 5, bmi: 1 },
};
const LONG = new Set(['long', 'bob', 'ponytail', 'pigtails', 'bun', 'braid']);
const HAIR = {
  buzz: 'hair_buzzcut', short: 'hair_short', messy: 'hair_messy', spiky: 'hair_modern', long: 'hair_long', ponytail: 'hair_ponytail', bob: 'hair_medium', mohawk: 'hair_mohawk', afro: 'hair_fro',
  balding: 'hair_buzzcut', bun: 'hair_bun', pigtails: 'hair_twintails', braid: 'hair_braid', sidePart: 'hair_detective', slicked: 'hair_short_no_fringe', undercut: 'hair_modern', curtains: 'hair_curls',
  dreadlocks: 'hair_beaded', topknot: 'hair_puff', wild: 'hair_punk_long', receding: 'hair_short_no_fringe',
};

/** Gear that is clothing: the garments it is, and the blocks they take the place of. `r`: the recipe. */
const GEAR = {
  dutyBelt: [() => [{ cut: 'belt', c: '#1c1c1e', m: '#8c8a80', o: ['pouches', 'wide'] }, { cut: 'holster', c: '#1c1c1e' }], /^(belt|pouch|holster)$/],
  toolBelt: [() => [{ cut: 'belt', c: '#6a4a2c', o: ['pouches', 'wide'] }], /^tool-(belt|pouch)$/],
  holster: [() => [{ cut: 'holster', c: '#2a2622' }], /^holster/],
  kneePads: [(r) => [{ cut: 'pads', c: css(dark(r.outfit.pants, 0.62)), o: ['knee'] }], /^knee-pad/],
  tacticalVest: [(r) => [{ cut: 'carrier', c: css(dark(r.outfit.vest ?? r.outfit.top, 0.72)), t: css(dark(r.outfit.vest ?? r.outfit.top, 0.55)), o: ['pouches'] }], /^(vest|mag-pouch|vest-strap)$/],
  ballisticVest: [(r) => [{ cut: 'carrier', c: css(r.outfit.vest ?? dark(r.outfit.top, 0.6)), o: ['soft'] }], /^vest(-strap)?$/],
  kevlarPlates: [(r) => [{ cut: 'carrier', c: css(dark(r.outfit.top, 0.6)) }], /^$/],
  combatHelmet: [(r) => [{ cut: 'helmet', c: css(r.outfit.helmet ?? dark(r.outfit.top, 0.85)), t: css(dark(r.outfit.top, 0.6)) }], /^(helmet|goggles|helmet-strap)$/],
  fireHelmet: [() => [{ cut: 'helmet', c: '#262424', t: '#c8a020', o: ['peak'] }], /^helmet(-brim)?$/],
  minerHelmet: [() => [{ cut: 'helmet', c: '#c8a828', t: '#8a7018', o: ['peak'] }], /^helmet(-ridge)?$/],
  hardHat: [() => [{ cut: 'helmet', c: '#d8b028', t: '#b08a18', o: ['peak'] }], /^(hard-hat|hat-ridge|hat-brim)$/],
  flightHelmet: [() => [{ cut: 'mask', c: '#2c2e30', o: ['gas'] }, { cut: 'helmet', c: '#8c9078', t: '#4a4c44', o: ['ears'] }], /^(flight-helmet|helmet-|visor|ear-cup|oxygen-mask|mask-hose)/],
  fireMask: [() => [{ cut: 'mask', c: '#222426', o: ['gas'] }], /^(mask|regulator)$/],
  swatMask: [() => [{ cut: 'mask', c: '#1e2022', o: ['gas'] }], /^swat-/],
  hazmatHood: [(r) => [{ cut: 'mask', c: '#26282a', o: ['gas'] }, { cut: 'hood', c: css(r.outfit.top) }], /^(hood|respirator|filter|face-?plate)$/],
  balaclava: [() => [{ cut: 'hood', c: '#1c1d20', o: ['face'] }], /^balaclava$/],
  surgicalMask: [() => [{ cut: 'mask', c: '#7aa8b0', o: ['cloth'] }], /^surgical-mask$/],
  surgicalCap: [() => [{ cut: 'beanie', c: '#7aa8b0', t: '#6a98a0' }], /^surgical-cap$/],
  patrolCap: [(r) => [{ cut: 'cap', c: css(r.outfit.top), t: css(dark(r.outfit.top, 0.85)) }], /^cap(-brim)?$/],
  policeCap: [(r) => [{ cut: 'cap', c: css(r.outfit.cap ?? dark(r.outfit.top, 0.9)), t: '#121214' }], /^cap(-brim|-band|-visor)?$/],
  officerCap: [() => [{ cut: 'cap', c: '#e6e2d8', t: '#121214' }], /^cap-(band|visor|crown)$/],
  sailorCap: [(r) => [{ cut: 'cap', c: css(r.outfit.cap ?? r.outfit.top), t: css(dark(r.outfit.top, 0.8)) }], /^cap(-brim|-blood)?$/],
  visorCap: [() => [{ cut: 'cap', c: '#e0ddd2' }], /^visor(-band)?$/],
  swimCap: [() => [{ cut: 'beanie', c: '#c83a34' }, { cut: 'goggles', c: '#22262a', t: '#4a7a9a' }], /^swim-(cap|goggles)$/],
  glasses: [() => [{ cut: 'glasses', c: '#2a2422' }], /^glasses$/],
  bandanaNeck: [(r) => [{ cut: 'scarf', c: css(r.outfit.bandana ?? 0x9a2a24), o: ['wrap'] }], /^bandana/],
  backpack: [() => [{ cut: 'pack', c: '#4a7ab0', t: '#2c4a70', size: 9 }], /^backpack/],
  bigPack: [(r) => [{ cut: 'pack', c: css(typeof r.pack === 'number' ? r.pack : 0x5a5a3a), size: 45 }], /^(bedroll|pack|pack-pocket|pack-pouch|pack-strap)$/],
  skirt: [(r) => [{ cut: 'skirt', c: css(r.outfit.skirt ?? r.outfit.pants), len: 0.45 }], /^skirt$/],
  loinCloth: [() => [{ cut: 'skirt', c: '#6a5238', len: 0.34, o: ['tight'] }], /^loin(-flap)?$/],
  robe: [(r) => [{ cut: 'dress', c: css(r.robe?.color ?? r.outfit.top), sleeve: 0.985, len: 0.96 }], /^robe(-sleeve)?$/],
  openRobe: [(r) => [{ cut: 'cloak', c: css(r.robe?.color ?? r.outfit.top), len: 0.95, o: ['hood'] }], /^robe-/],
  maidDress: [() => [{ cut: 'dress', c: '#24242a', t: '#e8e6e0', sleeve: 0.32, len: 0.55 }, { cut: 'apron', c: '#e8e6e0', len: 0.45 }], /^(dress|apron|apron-.*|collar|lace)$/],
  strangeApron: [() => [{ cut: 'skirt', c: '#7a4a5a', len: 0.55 }, { cut: 'apron', c: '#e0d8c8', len: 0.45 }], /^(skirt|apron.*)$/],
  ballGown: [(r) => [{ cut: 'dress', c: css(r.outfit.top), sleeve: 0, len: 0.98 }], /^gown$/],
  tailcoat: [(r) => [{ cut: 'coat', c: css(r.outfit.top), hem: 0.6, o: ['lapel', 'buttons'] }], /^(tail|lapel|waistcoat)$/],
  bigCoat: [(r) => [{ cut: 'coat', c: css(r.outfit.top), hem: 0.45, o: ['lapel', 'belt'] }], /^(coat-.*|long-sleeve)$/],
  plateMail: [() => [{ cut: 'suit', c: '#8d9194', o: ['plate', 'metal'] }, { cut: 'gloves', c: '#83878a', o: ['long', 'thick', 'metal'] }, { cut: 'helmet', c: '#8d9194', o: ['ears', 'metal'] }], /^(helm|helm-back|gorget|cuirass|cuirass-keel|tasset|poleyn|gauntlet|fauld|plate-trim|cuisse|rerebrace|couter|vambrace|sabaton|visor)$/],
  jockeyShorts: [() => [{ cut: 'briefs', c: '#d8d4c8', len: 0.1 }], /^shorts/],
  sagSocks: [() => [{ cut: 'socks', c: '#d0ccc0', size: 0.2 }], /^sock$/],
  coatTails: [() => [], /^coat-(front|back|side)$/],
  beard: [() => [], /^beard/],
  // Built into the body.
  muscles: [() => [], /^muscle/], belly: [() => [], /^belly/], fatRolls: [() => [], /^(fat-roll|belly)/], hump: [() => [], /^hump/], lumps: [() => [], /^(lump-back|fore-lump)/], chestSwell: [() => [], /^chest$/],
};

/** Swellings of the body itself (clothes over them bulge too): a place (up from the shoulders' height), how wide, which way and how far out. */
const SWELLS = {
  hump: [{ at: [0, -0.1, 0.1], r: [0.2, 0.2, 0.2], out: [0, 0.035, 0.085] }],
  lumps: [{ at: [-0.09, -0.08, 0.1], r: [0.17, 0.19, 0.2], out: [-0.01, 0.06, 0.11] }, { at: [0.11, -0.28, 0.1], r: [0.15, 0.17, 0.2], out: [0.015, 0, 0.07] }, { arm: 0.4, r: 0.13, k: 0.42 }],
  chestSwell: [{ at: [0, -0.2, -0.1], r: [0.17, 0.17, 0.16], out: [0, 0.015, -0.07] }],
  fatRolls: [{ at: [0, -0.42, -0.12], r: [0.2, 0.2, 0.2], out: [0, -0.02, -0.05] }],
  belly: [{ at: [0, -0.4, -0.12], r: [0.18, 0.2, 0.2], out: [0, -0.01, -0.05] }],
  muscles: [{ arm: 0.13, r: 0.1, k: 0.16 }],
};
export const swellsOf = (r) => (r.gear ?? []).flatMap((g) => SWELLS[g] ?? []);

const SLEEVES = { none: 0, short: 0.34, long: 0.985 };

/** Patterns woven or printed: colour multipliers at a point (the garment's own coordinates). */
const mul = (to, base) => { const a = rgb(to), b = rgb(base); return a.map((v, i) => ((v / 255) ** 2.2 + 0.004) / ((b[i] / 255) ** 2.2 + 0.004)); };
function printOf(o, base, noise) {
  if (o.prison) return (p) => (Math.sin(p.y * 62) > 0 ? [1, 1, 1] : mul(0x24262a, base));
  if (o.camo) return (p) => { const n = noise(p.x * 9 + 3, p.y * 9, p.z * 9), m = noise(p.x * 13 + 40, p.y * 13, p.z * 13 + 9); return mul(o.camo[n > 0.58 ? 1 : m > 0.6 ? 2 : m < 0.33 ? 3 : 0] ?? o.camo[0], base); };
  if (o.plaid) return (p) => { const a = Math.sin(p.y * 45) > 0.55, b = Math.sin((p.x + p.z) * 45) > 0.55; return a && b ? [0.25, 0.25, 0.28] : a || b ? [0.55, 0.55, 0.58] : [1, 1, 1]; };
  return undefined;
}

/** The clothes, inner to outer, and a test for the blocks they replace. */
export function clothesOf(r, noise) {
  const o = r.outfit, gear = r.gear ?? [], worn = [], sleeve = SLEEVES[o.sleeves] ?? 0.985, top = o.top, add = (garment, print) => worn.push({ garment, print });
  const bare = near(top, r.skin) || o.style === 'nude', noPants = near(o.pants, r.skin, 16) || o.style === 'nude', noShoes = near(o.shoes, r.skin, 60) || o.style === 'nude' || r.body === 'crawler';
  const covers = (re) => gear.some((g) => re.test(g)), print = printOf(o, top, noise), pants = printOf(o, o.pants, noise);
  const military = o.style === 'uniform' || Boolean(o.camo), shell = covers(/^(plateMail|robe|maidDress|ballGown|exoSuit|spaceSuit|techSuit)$/);
  const whole = ['coveralls', 'suit'].includes(o.style), skirted = ['dress', 'gown'].includes(o.style);
  if (!noPants && !whole && !skirted && !covers(/^(plateMail|ballGown|jockeyShorts)$/)) add({ cut: 'trousers', c: css(o.pants), t: css(o.belt ?? dark(o.pants, 0.6)), len: o.shorts ? 0.46 : 1, o: [...(military ? ['cargo', 'loose', 'belt'] : o.style === 'scrubs' ? ['loose'] : ['belt'])] }, pants);
  if (!noShoes) add({ cut: 'boots', c: css(o.shoes), size: military || ['coat', 'suit', 'coveralls'].includes(o.style) ? 0.25 : 0.1, o: o.style === 'suit' ? ['rubber'] : ['laces'] });
  if (!shell) {
    const c = css(top), inner = css(o.shirt ?? 0xd8d4c8);
    switch (o.style) {
      case 'nude': break;
      case 'coveralls': add({ cut: 'suit', c, sleeve, len: 1, o: ['belt'], t: css(dark(top, 0.7)) }, print); break;
      case 'suit': add({ cut: 'suit', c, sleeve: 0.985, len: 1, o: ['loose'], t: css(dark(top, 0.8)) }); break;
      case 'dress': case 'gown': add({ cut: 'dress', c, sleeve, len: o.style === 'gown' ? 0.62 : 0.5 }, print); break;
      case 'labcoat': add({ cut: 'shirt', c: inner, sleeve: Math.min(0.34, sleeve), o: ['collar'] }); add({ cut: 'coat', c, t: css(dark(top, 0.95)), sleeve, hem: 0.56, o: ['lapel', 'buttons', 'patch'] }); break;
      case 'cardigan': case 'leather': add({ cut: 'shirt', c: inner, sleeve: 0.34 }); add({ cut: 'coat', c, sleeve, o: o.style === 'leather' ? ['lapel', 'zip', 'slant'] : ['buttons'] }); break;
      case 'formal': add({ cut: 'shirt', c: inner, sleeve: 0.985, o: ['collar', 'buttons', 'tuck'] }); if (o.tie !== undefined) add({ cut: 'tie', c: css(o.tie) }); if (!covers(/^(tailcoat|bigCoat)$/)) add({ cut: 'coat', c, sleeve, o: ['lapel', 'buttons', 'slant'] }); break;
      case 'coat': add({ cut: 'coat', c, t: css(o.stripes ?? dark(top, 0.7)), sleeve, hem: 0.72, o: ['closed', 'zip', 'patch', 'stand'] }, print); break;
      case 'hoodie': if (!bare) add({ cut: 'shirt', c, sleeve, o: ['loose', 'hood'] }, print); break;
      case 'uniform': add({ cut: 'shirt', c, sleeve, o: ['collar', 'buttons', 'pocket', 'loose'] }, print); break;
      case 'shirt': if (!bare) add({ cut: 'shirt', c, sleeve, o: ['collar', 'buttons', 'pocket'] }, print); break;
      case 'scrubs': add({ cut: 'shirt', c, sleeve: 0.34, o: ['loose'] }); break;
      default: if (!bare) add({ cut: 'shirt', c, sleeve, o: sleeve || BUILDS[r.body]?.str > 12 ? [] : ['tank'] }, print);
    }
    if (o.vest !== undefined && !covers(/Vest$/)) add({ cut: 'coat', c: css(o.vest), sleeve: 0, o: ['zip'] });
  }
  if (o.belt !== undefined && !covers(/Belt$/)) add({ cut: 'belt', c: css(o.belt), m: '#9a9488' });
  if (o.gloves !== undefined && !covers(/^plateMail$/)) add({ cut: 'gloves', c: css(o.gloves) });
  const drops = [];
  for (const g of gear) { const known = GEAR[g]; if (!known) continue; for (const x of known[0](r)) add(x, /cap|helmet/i.test(g) ? print : undefined); if (known[1].source !== '^$') drops.push(known[1]); }
  return { worn, dropped: (name) => drops.some((re) => re.test(name)) };
}

export function bodyOfRecipe(r) {
  const type = r.body ?? 'standard', marks = r.face?.marks ?? [], bearded = marks.some((m) => /stubble|goatee|mustache|beard/.test(m)) || r.gear?.includes('beard');
  const sex = r.gear?.includes('bullHead') ? 'male' : type === 'female' || (LONG.has(r.hairStyle) && !bearded) || r.outfit.style === 'dress' ? 'female' : 'male';
  return { sex, build: BUILDS[type] ?? BUILDS.standard, hair: r.hair === null || r.hairStyle === 'bald' || r.skull ? undefined : HAIR[r.hairStyle ?? 'short'] ?? 'hair_short', beard: r.gear?.includes('beard') ? 'full_beard' : marks.includes('h_full_beard') ? 'full_beard' : marks.includes('h_goatee') ? 'goatee' : marks.includes('h_mustache') ? 'mustache' : undefined, stubble: marks.includes('stubble') ? 0.4 : 0 };
}

// ── The face ──────────────────────────────────────────────────────────────────────────────

const M = (o) => ({ in: 0, out: 0, open: 1, low: 0, smile: 0, gap: 0, gaze: 0, ...o });
const MOUTHS = {
  gape: { gap: 0.0155, smile: -0.3 }, grimace: { gap: 0.0075, smile: -0.4 }, snarl: { gap: 0.0095, smile: -0.75 }, small_open: { gap: 0.0065, smile: 0 }, frown_teeth: { gap: 0.006, smile: -0.95 }, drool: { gap: 0.0095, smile: -0.35 },
  jawless: { gap: 0.0225, smile: -0.2 }, grin: { gap: 0.0075, smile: 1.3 }, stitched: { gap: 0, smile: -0.3 }, gnaw: { gap: 0.0085, smile: 0.2 }, none: { gap: 0, smile: 0 },
  h_gritted: { gap: 0.0042, smile: -0.5 }, h_smile: { gap: 0, smile: 0.9 }, h_talk: { gap: 0.004, smile: 0 }, h_grin: { gap: 0.004, smile: 1.1 }, h_smirk: { gap: 0, smile: 0.7 }, h_sad: { gap: 0, smile: -0.7 },
};
const BROWS = { none: {}, angry: { in: -0.0065, out: 0.0022 }, furrowed: { in: -0.0075, out: 0.001 }, sad: { in: 0.0062, out: -0.0045 }, raised: { in: 0.005, out: 0.004 }, flat: {}, uneven: { in: -0.003, out: 0.003 }, h_worried: { in: 0.006, out: -0.003 }, h_stern: { in: -0.0045, out: 0.001 } };
/** Eyeball, iris, pupil, a glint, how far each opens. */
const EYES = {
  oily: [0x16110f, null, null, true, 1.1, 1.1], empty: [0x0b0908, null, null, false, 1.25, 1.25], cloudy: [0xc4c0b2, 0xa2a294, 0x86867c, false, 1, 0.9], narrow: [0xb8a890, 0x4a2a1a, 0x100c0a, false, 0.62, 0.62],
  wide: [0xd8d0bc, 0x5a4a30, 0x100c0a, false, 1.5, 1.5], hungry: [0xd8c8a0, 0x9a3020, 0x140a08, true, 1.25, 1.25], squint_angry: [0xb8a486, 0x5a2418, 0x100806, false, 0.55, 0.55], uneven: [0xc8bca4, 0x5a4a34, 0x14100c, false, 1.45, 0.55],
  one_eyed: [0x3a0f0c, null, null, false, 0.4, 1.2],
};

export function faceOf(r) {
  const f = r.face ?? {}, human = String(f.eyes ?? '').startsWith('h_'), mouth = MOUTHS[f.mouth] ?? { gap: 0, smile: 0 }, brows = BROWS[f.brows] ?? {};
  const wide = { h_wide: 1.35, h_tired: 0.6, h_narrow: 0.62, h_happy: 0.6, h_heavy_lids: 0.55 }[f.eyes] ?? 1;
  let eyes;
  if (human) eyes = { ball: r.redEyes ? 0xd89a88 : 0xe4dccf, iris: r.eye ?? 0x5a4028, pupil: 0x120e0c, glint: true, open: [wide, wide] };
  else if (f.eyes === 'glow') eyes = { ball: r.eye ?? 0xd8c020, iris: null, pupil: null, glint: false, open: [1.15, 1.15], glow: true };
  else { const [ball, iris, pupil, glint, a, b] = EYES[f.eyes] ?? EYES.oily; eyes = { ball: r.eye !== undefined && ball < 0x202020 ? r.eye : ball, iris, pupil, glint, open: f.eyes === 'none' ? [0, 0] : [a, b] }; }
  if (r.skull) return { mood: M({ gap: 0.0135, smile: 0.7 }), dead: { eyes: { ball: 0x0a0807, iris: null, pupil: null, glint: false, open: [2.1, 2.1], ...(f.eyes === 'glow' ? { iris: r.eye ?? 0xd8c020, glow: true } : {}) }, brows: false, teeth: 0xdccfae, lips: 0xb8aa88, maw: 0x120a08 } };
  const c = rgb(r.skin), lips = human ? [0.78, 0.56, 0.54] : [0.66, 0.52, 0.52], q = (k) => c.reduce((s, v, i) => (s << 8) | Math.round(v * k[i]), 0);
  return { mood: M({ ...brows, ...mouth }), dead: { eyes, brows: r.hair !== null && f.brows !== 'none', teeth: human ? 0xe0d8c4 : 0xc4b48c, lips: q(lips), maw: 0x2c0b0a } };
}
