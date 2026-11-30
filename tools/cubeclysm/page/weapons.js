import { makeBlade } from './weapon-blades.js';
import { makeHaft } from './weapon-hafts.js';
import { makeOdd } from './weapon-odd.js';
import { makeShell } from './weapon-shells.js';
import { WEAPON_DATA } from './weapon-data.js';

const builders = { blade:makeBlade, haft:makeHaft, odd:makeOdd, shell:makeShell };

export const WEAPONS = Object.entries(WEAPON_DATA).flatMap(([family,rows]) =>
  rows.map(([id,base,grade,lengthMm,,,materials,en,zh_CN,desc]) => ({
    id, group:'items', preciseBounds:true, centerItem:true, source:'tools/cubeclysm/page/weapons.js',
    longestSide:lengthMm/1000, names:{en,zh_CN}, desc, ppm:family==='shell'?72:60,
    build: (prop) => builders[family](prop,{id,base,grade,materials}),
  }))
);
