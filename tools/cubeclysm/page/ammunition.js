import { AMMUNITION_DATA } from './ammunition-data.js';
import { ammunitionPaint, blockProp, canisterProp, heavyProp, roundProp, shellProp } from './ammunition-rounds.js';
import { bulkBundle, casedProp, container, loader, oddProp, organic, paperRoll, shaft, smallRound, stripClip } from './ammunition-props.js';

const BUILDERS = {
  shortRound: roundProp, longRound: roundProp, shell: shellProp, largeShell: shellProp,
  block: blockProp, canister: canisterProp, large: heavyProp, tube: heavyProp, finned: heavyProp,
  arrow: shaft, bolt: shaft, spear: shaft, tank: container, bottle: container,
  lobbed: casedProp, clip: stripClip, loader, paper: paperRoll,
  pellet: smallRound, slug: smallRound, ball: smallRound, bundle: bulkBundle, organic,
  coin: oddProp, cell: oddProp, notch: oddProp, sample: oddProp,
};

export const AMMUNITION = AMMUNITION_DATA.map(([id, en, zh, shape, finish, variant, accent, spanMM, details]) => {
  const span = spanMM / 1000;
  const build = BUILDERS[shape];
  if (!build) throw new Error(`No ammunition prop builder for ${id}: ${shape}`);
  const design = { id, shape, finish, variant, accent, span, details };
  return {
    id, group: 'items', preciseBounds: true, centerItem: true, longestSide: span,
    ppm: Math.min(3600, Math.max(115, Math.round(72 / span))),
    source: 'tools/cubeclysm/page/ammunition.js',
    names: { en, ...(zh && { zh_CN: zh }) },
    build: (p) => build(p, design, ammunitionPaint(design)),
  };
});
