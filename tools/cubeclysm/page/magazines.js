import { MAGAZINE_DATA } from './magazine-data.js';
import { magazineProfile, visualSpan } from './magazine-profiles.js';
import { boxShell, paintSet, roundShell } from './magazine-shells.js';
import { SPECIAL_MAGAZINES } from './magazine-special.js';

const BUILDERS = {
  box: boxShell, casket: boxShell, horizontal: boxShell,
  drum: roundShell, pan: roundShell, twin: roundShell, snail: roundShell,
  ...SPECIAL_MAGAZINES,
};

export const MAGAZINES = MAGAZINE_DATA.map(([id, en, zh, mm, ml, desc]) => {
  const profile = magazineProfile(id, en, desc);
  const span = visualSpan(id, profile, mm, ml);
  const data = { id, span, ml, ...profile };
  const build = BUILDERS[profile.form];
  if (!build) throw new Error(`No magazine model builder for ${id}: ${profile.form}`);
  return {
    id, group: 'items', preciseBounds: true, centerItem: true, longestSide: span,
    ppm: Math.min(820, Math.max(260, Math.round(95 / span))),
    source: 'tools/cubeclysm/page/magazines.js',
    names: { en, ...(zh && { zh_CN: zh }) }, desc,
    build: (p) => build(p, data, paintSet(data)),
  };
});
