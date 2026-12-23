// Per gun: the family that builds it and the features its description and default mods call
// for. Lengths come from gun-data.js; `L` / `B` override them (mm) only where the official
// figure cannot be the physical gun, with a `note` saying why.
import { C } from './gun-kit.js';

export const GUN_SPECS = {
  cannon_3in_ordnance: { family: 'mounted', kind: 'cannon' },
  ballista: { family: 'mounted', kind: 'ballista' },
  watercannon: { family: 'mounted', kind: 'monitor' },
  // --- bows -----------------------------------------------------------------------------------
  longbow: { family: 'bow', kind: 'long', color: 0xa87a42 },
  woodgreatbow: { family: 'bow', kind: 'long', color: 0x8a6a3a, thick: .03 },
  greatbow_meteor: { family: 'bow', kind: 'long', color: 0x1c1a1a, thick: .032, asym: .12 },
  selfbow: { family: 'bow', kind: 'self', color: 0x9a7a4a, thick: .024 },
  shortbow: { family: 'bow', kind: 'long', color: C.wood, thick: .018 },
  recurbow: { family: 'bow', kind: 'recurve', color: C.od, glass: true, riser: C.black },
  takedown_recurbow: { family: 'bow', kind: 'recurve', color: 0x3a4a3a, glass: true, riser: C.gray },
  takedown_recurbow_folded: { family: 'bowBundle', color: 0x3a4a3a },
  reflexrecurvebow: { family: 'bow', kind: 'recurve', color: 0x2a3a6a, glass: true, riser: C.alu },
  compositebow: { family: 'bow', kind: 'reflex', color: 0x6a4a2a, nock: C.bone },
  reflexbow: { family: 'bow', kind: 'reflex', color: 0x7a5a32, nock: C.bone },
  compbow: { family: 'bow', kind: 'compound', color: C.od },
  compbow_low: { family: 'bow', kind: 'compound', color: 0x6a7a5a },
  compbow_high: { family: 'bow', kind: 'compound', color: 0x3a4a2a, riser: 0x5a2a2a },
  compgreatbow: { family: 'bow', kind: 'compound', color: C.black, riser: C.gray },
  // --- crossbows ------------------------------------------------------------------------------
  compositecrossbow: { family: 'xbow', kind: 'composite', color: 0x6a4a2a },
  compcrossbow: { family: 'xbow', kind: 'compound', cockingRope: true },
  bullet_crossbow: { family: 'xbow', kind: 'bullet', color: C.wood },
  hand_crossbow: { family: 'xbow', kind: 'pistol', color: C.wood, span: .3, L: 360, note: 'Drawn at 360 mm, a pistol crossbow: the official 700 mm would not be concealable as the description says.' },
  huge_crossbow: { family: 'xbow', kind: 'heavy', color: 0x6a4a2a },
  rep_crossbow: { family: 'xbow', kind: 'repeating', color: C.wood },
  // --- slings and spear-throwers --------------------------------------------------------------
  sling: { family: 'slinger', kind: 'sling', note: 'Coiled for carrying, as its official 40 mm says.' },
  sling_long: { family: 'slinger', kind: 'sling', note: 'Coiled for carrying, as its official 50 mm says.' },
  staff_sling: { family: 'slinger', kind: 'staff' },
  slingshot: { family: 'slinger', kind: 'slingshot', L: 180, note: 'Drawn at 180 mm, a hand-held slingshot: the official 60 mm is smaller than the fork it describes.' },
  wristrocket: { family: 'slinger', kind: 'wrist', L: 200, note: 'Drawn at 200 mm with its wrist brace: the official 80 mm cannot hold the brace.' },
  atlatl: { family: 'slinger', kind: 'atlatl' },
  // --- spearguns ------------------------------------------------------------------------------
  speargun: { family: 'speargun', bands: 1 },
  long_speargun: { family: 'speargun', bands: 1 },
  doublespeargun: { family: 'speargun', bands: 2 },
  airspeargun: { family: 'speargun', pneumatic: true },
};
