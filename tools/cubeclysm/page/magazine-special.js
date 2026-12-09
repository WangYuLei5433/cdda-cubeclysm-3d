import { V, cyl, hull } from './lowpoly.js';
import { flat } from './props.js';
import { shade } from './paint.js';
import { loop, tube } from './item-kit.js';
import { badge, block, boxShell, disc, panel } from './magazine-shells.js';

function pairedBody(p, d, a) {
  const s = d.span;
  for (const z of [-s * .155, s * .155]) {
    boxShell(p, { ...d, form: 'box', single: true, mark: undefined }, a,
      { z, length: s * .92, width: s * .258, height: s * .13, y: s * .035 });
  }
  block(p, 'common floorplate', s * .413, 0, s * .174, s * .63, 0, s * .080, a.edge, a.metal);
}

function clip(p, d, a) {
  const s = d.span;
  for (const z of [-s * .25, s * .25]) {
    block(p, 'clip side flange', 0, z, s * .87, s * .098, 0, s * .20, a.shell, a.metal);
    block(p, 'raised flange edge', s * -.13, z, s * .55, s * .109, s * .18, s * .032, a.highlight);
  }
  for (const x of [-s * .36, 0, s * .36]) {
    block(p, 'open clip crossbar', x, 0, s * .087, s * .47, 0, s * .055, a.edge);
  }
}

function sealedTube(p, d, a) {
  const s = d.span;
  const isCapsule = d.form === 'capsule';
  const isHelical = d.form === 'helical';
  const r = s * (isCapsule ? .125 : isHelical ? .145 : .027);
  const metal = a.metal;
  const c = [0, r * 1.05, 0];
  const shellLength = s * (isCapsule ? .70 : .84);
  cyl(p, 'cylindrical casing', 'x', c, r, shellLength, 12, a.shell, metal);
  cyl(p, 'rounded end cover', 'x', [-s * .387, c[1], 0], r * .81, s * .095, 12, a.edge, metal, r);
  cyl(p, 'opposite end cover', 'x', [s * .418, c[1], 0], r, s * .075, 12, a.edge, metal, r * (isCapsule ? .51 : .88));
  if (isCapsule) {
    cyl(p, 'sealed tip', 'x', [s * .465, c[1], 0], r * .51, s * .056, 10, a.highlight, metal);
  } else if (isHelical) {
    for (const x of [-.27, 0, .26]) cyl(p, 'exterior collar', 'x', [s * x, c[1], 0], r * 1.05, s * .037, 12, a.edge);
    block(p, 'flat exterior housing', s * .11, 0, s * .56, r * 1.11, r * 1.34, r * .73, a.shell);
  } else {
    cyl(p, 'grip collar', 'x', [-s * .30, c[1], 0], r * 1.1, s * .055, 10, a.edge);
  }
}

function belt(p, d, a, { x = 0, z = 0, y = 0, span = d.span } = {}) {
  const cloth = d.finish === 'cloth';
  const count = d.id === 'belt40mm' ? 6 : cloth ? 11 : 9;
  const radius = span * (cloth ? .034 : count === 6 ? .067 : .047);
  const points = Array.from({ length: count }, (_, i) => {
    const t = i / (count - 1);
    return [x + span * (.72 * (t - .5)), z + span * (.12 - .36 * Math.sin(t * Math.PI))];
  });
  for (const [i, [px, pz]] of points.entries()) {
    loop(p, cloth ? 'fabric loop' : 'empty metal link', [px, y + radius * .62, pz], radius, radius * (cloth ? .32 : .37), a.shell, a.metal, 7);
    if (i === 0) continue;
    const [lastX, lastZ] = points[i - 1];
    tube(p, cloth ? 'woven backing' : 'joining link',
      V(lastX, y + radius * .42, lastZ + radius * .57), V(px, y + radius * .42, pz + radius * .57),
      radius * (cloth ? .67 : .33), radius * (cloth ? .67 : .33), 5, a.edge, a.metal);
  }
  if (cloth) block(p, 'belt buckle', x - span * .40, z + span * .153, radius * 2.21, span * .15, y, radius * .82, a.highlight, { metal: true });
}

function tank(p, d, a) {
  const s = d.span;
  const isExodii = d.id.startsWith('exodii_');
  const r = s * (isExodii ? d.deep ? .345 : .286 : .177);
  const y = r * 1.035;
  const shellPaint = d.finish === 'carbon' ? a.carbon : a.shell;
  cyl(p, 'tank shell', 'x', [0, y, 0], r, s * .64, 14, shellPaint, a.metal);
  cyl(p, 'base shoulder', 'x', [-s * .357, y, 0], r * .79, s * .078, 14, a.shell, a.metal, r);
  cyl(p, 'neck shoulder', 'x', [s * .369, y, 0], r, s * .102, 14, a.shell, a.metal, r * .63);
  cyl(p, 'protective cap', 'x', [s * .438, y, 0], r * .61, s * .057, 10, a.edge);
  cyl(p, 'coloured end tag', 'x', [s * .472, y, 0], r * .48, s * .018, 10, a.highlight);
  for (const x of [-.235, .215]) {
    cyl(p, 'outer band', 'x', [s * x, y, 0], r * 1.055, s * .046, 14, d.finish === 'taped' ? a.tape : a.edge);
  }
  block(p, 'marking plate', 0, 0, s * .26, r * .91, y + r * .86, r * .19, a.panel);
  badge(p, d, 0, 0, s * .22, r * .64, y + r * 1.053, a);
}

function powerRing(p, d, a) {
  const s = d.span;
  const r = s * .355;
  for (let i = 0; i < 12; i++) {
    const at = (k) => V(Math.cos(k * Math.PI / 6) * r, s * .108, Math.sin(k * Math.PI / 6) * r);
    tube(p, 'annular frame', at(i), at(i + 1), s * .103, s * .103, 6, a.edge, a.metal);
  }
  for (let i = 0; i < 6; i++) {
    const t = i * Math.PI / 3;
    const x = Math.cos(t) * r, z = Math.sin(t) * r;
    disc(p, 'cell casing', x, z, s * .082, s * .13, s * .095, a.shell, {}, 8);
    disc(p, 'cell face', x, z, s * .057, s * .224, s * .018, flat(0x589784), {}, 8);
  }
}

function speedloader(p, d, a) {
  const s = d.span;
  disc(p, 'speedloader body', 0, 0, s * .43, 0, s * .19, a.shell, a.metal);
  disc(p, 'outer edge ring', 0, 0, s * .465, s * .14, s * .055, a.edge);
  disc(p, 'top button', 0, 0, s * .158, s * .195, s * .15, a.shell, a.metal, 8);
  disc(p, 'button cap', 0, 0, s * .169, s * .344, s * .041, a.highlight, {}, 8);
  const n = Number(d.id.match(/\d+$/)?.[0] ?? d.capacity);
  const count = n >= 5 && n <= 8 ? n : 7;
  for (let i = 0; i < count; i++) {
    const angle = (i * Math.PI * 2) / count;
    disc(p, 'dark recess marking', Math.cos(angle) * s * .31, Math.sin(angle) * s * .31,
      s * .053, s * .196, s * .009, a.edge, {}, 6);
  }
}

function cluster(p, d, a) {
  const s = d.span;
  const r = s * .075;
  for (const z of [-r * 1.6, r * 1.6]) {
    for (const y of [r, r * 2.75]) {
      cyl(p, 'external tube casing', 'x', [0, y, z], r, s * .88, 10, a.shell);
      cyl(p, 'closed end band', 'x', [-s * .432, y, z], r * 1.11, s * .059, 10, a.edge);
    }
  }
  for (const x of [-s * .30, s * .30]) block(p, 'carrier crosspiece', x, 0, s * .075, r * 5.35, 0, r * 3.92, a.edge);
}

function carrier(p, d, a) {
  const s = d.span;
  block(p, 'carrier frame', 0, 0, s * .95, s * .64, 0, s * .105, a.shell, a.metal);
  for (const x of [-.276, .276]) {
    for (const z of [-.171, .171]) {
      disc(p, 'recess rim', s * x, s * z, s * .118, s * .104, s * .040, a.highlight, a.metal, 8);
      disc(p, 'dark recess', s * x, s * z, s * .089, s * .144, s * .009, a.edge, {}, 8);
    }
  }
}

function bone(p, d, a) {
  const s = d.span;
  const corners = [[-.48, -.26], [-.37, .36], [.35, .39], [.50, .17], [.39, -.34], [-.02, -.40]];
  hull(p, 'carved bone shell', corners.flatMap(([x, z], i) => [
    V(s * x, 0, s * z), V(s * x * .94, s * (.26 + .025 * (i % 3)), s * z * .84),
  ]), a.shell);
  for (let i = 0; i < 3; i++) {
    block(p, 'copper-coloured contacts', s * (i * .26 - .26), 0, s * .145, s * .172, s * .248, s * .089, flat(0xa87761), { metal: true });
  }
}

export const SPECIAL_MAGAZINES = {
  paired: pairedBody,
  clip,
  capsule: sealedTube,
  tube: sealedTube,
  helical: sealedTube,
  belt,
  tank,
  ring: powerRing,
  speedloader,
  cluster,
  carrier,
  bone,
  beltBox(p, d, a) {
    const s = d.span;
    block(p, 'metal crate', -s * .115, 0, s * .72, s * .78, 0, s * .49, a.shell, a.metal);
    block(p, 'overhanging lid', -s * .115, 0, s * .756, s * .81, s * .46, s * .076, a.edge);
    panel(p, 'lid inset', -s * .12, 0, s * .44, s * .33, s * .537, a.highlight);
    belt(p, d, a, { x: s * .29, z: s * .33, y: 0, span: s * .56 });
  },
  rotary(p, d, a) {
    const s = d.span;
    block(p, 'compact rotary shell', 0, 0, s, s * .74, 0, s * .57, a.shell);
    disc(p, 'round recessed cover', 0, 0, s * .31, s * .568, s * .022, a.edge);
    block(p, 'coloured exterior insert', s * .08, 0, s * .34, s * .31, s * .58, s * .04, flat(shade(a.accent, .94)));
  },
};
