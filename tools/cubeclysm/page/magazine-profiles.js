// Appearance choices for game props. Profiles describe silhouettes, surface finishes and markings.
const OVERRIDES = {
  '8x40_500_mag': { deep: true },
  ak74mag: { curve: .75, finish: 'reinforced' },
  casket74mag: { form: 'casket', finish: 'polymer' },
  rpk74mag: { curve: .70 },
  akmag10: { curve: .12 },
  akmag20: { curve: .48 },
  akmag30: { curve: .82 },
  akmag40: { curve: .94 },
  '762_ar15mag_30rd': { curve: 1.18 },
  ar10mag_50rd: { mark: 'D-50' },
  augmag_10rd: { finish: 'smoke' },
  augmag_30rd: { finish: 'smoke', curve: .40 },
  augmag_42rd: { finish: 'smoke', curve: .50 },
  caotel_plasma_ring: { form: 'ring', finish: 'alloy' },
  co2_12g_cartridge: { form: 'capsule', finish: 'alloy' },
  exodii_khuunaofaai_mag_firework: { deep: true },
  exodiiBRmag_26: { form: 'box', curve: 0 },
  exodiiBRmag_153: { form: 'pan', deep: true },
  exodiiminimag: { form: 'box', finish: 'aged' },
  fnp90mag: { form: 'horizontal' },
  fnp90mag_10rd: { form: 'horizontal' },
  hk_g80mag: { finish: 'technical', mark: 'G80' },
  m74_clip: { form: 'carrier' },
  marlin_tubeloader: { form: 'tube', finish: 'smoke' },
  nailmag: { form: 'box', finish: 'taped' },
  nl_chem_thrower_mag: { form: 'bone', finish: 'bone' },
  mp5mag_10rd: { curve: .09 },
  mp5mag_15rd: { curve: .16 },
  mp5mag_20rd: { curve: .24 },
  ppshdrum: { shallow: true },
  p08mag_8rd: { rake: .20 },
  pressurized_tank: { form: 'tank', finish: 'agedAlloy', mark: '8 L' },
  pressurized_tank_chem: { form: 'tank', finish: 'taped', mark: '2 L' },
  pressurized_tank_modern: { form: 'tank', finish: 'carbon', mark: '9 L' },
  ree_33_53_mag: { form: 'beltBox', finish: 'aged' },
  robofac60: { form: 'helical', finish: 'technical' },
  robofac_gun_40mm_10rd: { form: 'casket', taper: .39 },
  robofac60_123ln: { form: 'casket', finish: 'technical', mark: 'HUB 01' },
  saiga10mag: { curve: .52 },
  saiga410mag_10rd: { curve: .38 },
  stanag20_beowulf: { clippedCorner: true },
  stanag30_beowulf: { clippedCorner: true },
  stanag50: { form: 'twin', mark: 'X-15' },
  stanag60drum: { mark: 'D-60' },
  stanag100drum: { mark: 'BETA-C' },
  stanag150: { mark: 'SAW-MAG' },
  thompson_drum: { shallow: true },
  srm_1216_mag_16: { form: 'cluster' },
  usp9mag_18rd: { heel: true },
  uzimag_50rd: { finish: 'welded' },
};

function formOf(id, words) {
  if (/speedloader/.test(id)) return 'speedloader';
  if (/^exodii_khuunaofaai/.test(id)) return 'tank';
  if (/^(?:shotbelt|belt)/.test(id)) return 'belt';
  if (/en bloc/.test(words)) return 'clip';
  if (/attached to a single base plate/.test(words)) return 'paired';
  if (/snail[- ]drum/.test(words)) return 'snail';
  if (/double drum/.test(words)) return 'twin';
  if (/pan magazine/.test(words)) return 'pan';
  if (/drum magazine|^glock_drum/.test(id + ' ' + words)) return 'drum';
  if (/casket magazine/.test(words)) return 'casket';
  if (/rotary magazine/.test(words)) return 'rotary';
  return 'box';
}

function finishOf(id, words) {
  if (id === 'shotbelt_20') return 'cloth';
  if (/duct tape|improvised|makeshift/.test(words)) return 'taped';
  if (/translucent/.test(words)) return 'smoke';
  if (/steel and polymer|plastic and steel|polymer and steel/.test(words)) return 'reinforced';
  if (/alumini?um/.test(words)) return 'alloy';
  if (/polymer|plastic/.test(words) || /^glock/.test(id)) return /\bblack\b/.test(words) ? 'blackPolymer' : 'polymer';
  if (/^exodii|^ree_/.test(id)) return 'aged';
  if (/^(?:robofac|xedra|8x40|20x66)/.test(id)) return 'technical';
  return 'steel';
}

export function magazineProfile(id, en, description) {
  const words = (en + ' ' + description).toLowerCase();
  const form = formOf(id, words);
  const capacity = Number(en.match(/(\d+)[ -]round/i)?.[1] ?? description.match(/(\d+)[ -]round/i)?.[1]);
  const pistolId = /^(?:1911|ccp|cz75|deagle|fn57|glock|hpt|lws|m1911|m9|p08|p22|p32|p36|p38|ppk|ppq|px4|ruger_57|ruger_mk4|rugerlcp|sp2022|sr22|tdi|usp|witness|wp22|xd_)/;
  const pistol = pistolId.test(id) || /pistol|handgun|beretta|makarov|tokarev|hi-power/.test(words);
  const submachine = /^(?:air_pistol|btmp9|greasegun|mac|mp40|mp5|ppshmag|smg_|sten|survivor9|thompson_|ump|usc|uzi)/.test(id);
  const curve = /\bstraight\b/.test(words) ? 0
    : /\bcurved\b/.test(words) ? .58
      : /^(?:mp5mag|ppshmag)/.test(id) ? .37
        : /^(?:stanag(?:30|40)|ruger(?:30|1022big|1022mag_32)|zpap85mag$|762_ar15mag_20)/.test(id) ? .30 : 0;
  return {
    form, finish: finishOf(id, words), capacity, curve,
    pistol, submachine, rake: pistol ? .12 : .03,
    single: /single[- ]stack/.test(words),
    stick: /stick magazine/.test(words),
    heel: /extension installed|aftermarket baseplate|cheap-looking aftermarket/.test(words),
    mark: description.match(/Designated as ([A-Z0-9]+)/)?.[1],
    ...OVERRIDES[id],
  };
}

const SPECIAL_SPANS = {
  belt223: .14, belt308: .17, belt40mm: .24, belt50: .24, shotbelt_20: .22,
  glock43_mag: .091, 'glock43x/48_mag': .109, p228mag_13rd_9x19mm: .121,
  saiga410mag_10rd: .20, saiga410mag_30rd: .178, smg_45_mag: .174,
  sp2022mag_12rd_9mm: .115, pressurized_tank_chem: .34, hk_g80mag: .16,
};

export function visualSpan(id, profile, mm, ml) {
  if (mm) return mm / 1000;
  if (SPECIAL_SPANS[id]) return SPECIAL_SPANS[id];
  const cube = Math.cbrt(Math.max(1, ml) / 1_000_000);
  if (profile.form === 'speedloader') return Math.max(.036, cube * 1.12);
  if (profile.form === 'drum') return cube * 1.49;
  if (profile.stick) return cube * 2.30;
  return cube * 1.78;
}
