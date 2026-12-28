// Things that lie flat are read from the front, like everything else: from −Z, so the head of a
// title points to +Z (docs/standard.zh.md, gap-items-kit.js decal()). The older kits (top() in
// common-loot-kit.js, the box faces of atlas.js) print the other way up. Here their things are put
// right before baking: a loose label is printed the other way up where it is, and what is one
// picture with its surroundings (a book and its spine, a meter and its dial) is turned as a whole.

import { Quaternion } from 'three';

/** Labels printed the other way up, by the name of their block. */
const LABELS = new Set([
  // Food and packages.
  'original lid label', 'small medical sample marking', 'top panel', 'illustrated front and lot mark', 'pot lid print', 'sardine label', 'icing lettering', 'butter paper', 'printed tag',
  'face print', 'pouch brand', 'printed panel', 'sterile gauze label', 'printed sleeve', 'shipping label', 'case label', 'lid label', 'sleeve product panel', 'original printed lid', 'rule booklet',
  // Cards, notes, leaflets.
  'printed face', 'card printing', 'denomination band', 'typeset and illustrated leaflet cover', 'printed portrait and heading', 'hand-lettered fading title', 'sealed badge notice',
  // Devices.
  'abstract status pictogram', 'etched agency marking', 'status display and mode', 'analyzer status screen', 'weather equipment legend', 'back LCD monitor', 'LCD display',
  'capacity label', 'memory card sticker', 'identifier', 'inventory mark', 'disposable unit stripe', 'roof model marking', 'enamel emblem', 'puck top',
  // Arms, plates, vessels.
  'exterior marking', 'orientation marking', 'warning-panel', 'flare print', 'fire safety marking', 'USMC-ricasso-stamp', 'FS-ricasso-stamp', 'FRAGILE lettering', 'identification printed on steel',
]);

/** Plain books with the title across a cover lying on its side: only the cover (`front`) is overturned. */
const COVERS = new Set(['book_fict_hard_sports_omni', 'book_fict_hard_sports_semi', 'book_fict_hard_sports_uni', 'book_fict_hard_ya_btwo', 'book_fict_hard_ya_dark', 'novel_erotic', 'philosophy_book']);

/** Things turned half round as a whole. The reading collection does it itself. */
const TURNED = new Set([
  'many_years_old_newspaper', 'months_old_newspaper', 'newest_newspaper', 'newspaper_memorial', 'one_year_old_newspaper', 'weeks_old_newspaper', 'years_old_newspaper',
  'msu14_password', 'sarcophagus_access_code', 'deck_of_tarot_cards', 'dog_tag', 'rx11_stimpack', 'wearable_rx12', 'bathroom_scale', 'geiger_off', 'multimeter', 'voltmeter',
  'clue', 'monopoly', 'ouija', 'pictionary', 'scrabble', 'dnd', 'dnd_2', 'dnd_3',
]);

/** Paint a face the other way up. */
const overturned = (paint) => (ctx, x, y, w, h, side) => {
  ctx.save();
  ctx.translate(2 * x + w, 2 * y + h);
  ctx.scale(-1, -1);
  paint(ctx, x, y, w, h, side);
  ctx.restore();
};

const HALF = new Quaternion(0, 1, 0, 0);
const OPPOSITE = { front: 'back', back: 'front', left: 'right', right: 'left', top: 'top', bottom: 'bottom' };

/** Turn a whole prop half round (about Y), its pictures with it. */
export function turnRound(p) {
  for (const b of p.blocks) {
    if (b.parent !== p.root) continue; // moves with its group
    if (b.faces) {
      for (const f of b.faces) {
        f.p = f.p.map((q) => q.clone().set(-q.x, q.y, -q.z));
        if (f.normals) f.normals = f.normals.map(([x, y, z]) => [-x, y, -z]);
      }
      continue;
    }
    const { min, max } = b.box, paint = b.paint, over = overturned(paint);
    b.box = b.box.clone();
    b.box.min.set(-max.x, min.y, -max.z);
    b.box.max.set(-min.x, max.y, -min.z);
    b.paint = (ctx, x, y, w, h, side) => (side === 'top' || side === 'bottom' ? over : paint)(ctx, x, y, w, h, OPPOSITE[side]);
  }
  for (const child of p.root.children) {
    child.position.set(-child.position.x, child.position.y, -child.position.z);
    child.quaternion.premultiply(HALF);
  }
}

export function readFromFront(p) {
  if (TURNED.has(p.id)) turnRound(p);
  else for (const b of p.blocks) if (LABELS.has(b.name) || (b.name === 'front' && COVERS.has(p.id))) b.paint = overturned(b.paint);
}
