// Solar beetles: insect robots under curved photovoltaic wing cases.
import { V, area, blob, chain, fur, hull, limb, line, picture, plain, plate, shade, sides, warp, wrap } from './monsters-fauna-kit.js';

const steel = 0x8f969e;
/** s: side; `open` opens the wing cases (degrees), `slump` 0 standing … 1 flat on its belly. */
function solar(p, id, { shell, open, slump = 0, lens, worn = false, lost = [] }) {
  const y = .34 - slump * .17, gloss = (n, ...ops) => picture(id + n, plain(shell, .05), area([0, 1, .05, .12], shade(shell, 1.7)), area([0, 1, .74, 1], shade(shell, .7)), ...ops, ...(worn ? [(g) => { for (let k = 0; k < 9; k++) { const u = g.r(), v = g.r() * .8; g.line([[u, v], [u + .10 + g.r() * .12, v + (g.r() - .5) * .2]], .4, k % 3 ? 0xc6d2da : 0x2b3a4a); } }] : []));
  wrap(p, 'chassis', [[0, y - .02, -.16, .16, .08], [0, y, -.06, .25, .12], [0, y, .22, .25, .12], [0, y - .01, .50, .15, .08], [0, y - .02, .60, .06, .04]], picture(id + 'ch', plain(0x3a4048, .1), (g) => { for (let k = 1; k < 8; k++) g.rect(k / 8, 0, .02, 1, 0x22262c); for (let k = 0; k < 6; k++) g.dot((k + .5) / 6, .42, 1, steel); }), 12);
  wrap(p, 'thorax-shell', [[0, y + .01, -.38, .17, .10, .06], [0, y + .03, -.30, .26, .16, .08], [0, y + .03, -.18, .27, .17, .09], [0, y + .02, -.12, .20, .13, .07]], gloss('t', line([[.5, 0], [.5, 1]], shade(shell, .5), .6)), 14, { metal: !worn });
  wrap(p, 'head-shell', [[0, y - .03, -.62, .08, .04], [0, y - .01, -.57, .15, .08], [0, y, -.45, .17, .10], [0, y, -.36, .10, .07]], gloss('h'), 12, { metal: !worn });
  for (const s of sides) {
    blob(p, 'lens-ring' + s, [.055, .062, .055], [s * .135, y + .025, -.53], fur(0x2b3036, id), { metal: true }, 4, 10); blob(p, 'lens' + s, [.036, .042, .030], [s * .160, y + .030, -.565], picture(id + 'ln', plain(lens, .06)), worn ? {} : { glow: true }, 4, 9);
    limb(p, 'antenna-mast' + s, worn ? [[s * .06, y + .06, -.58], [s * .15, y + .02, -.70], [s * .20, .02, -.80]] : [[s * .06, y + .06, -.58], [s * .14, y + .22, -.68], [s * .20, y + .24, -.84]], [.012, .010, .008], fur(steel, id), 5, { metal: true });
    blob(p, 'antenna-tip' + s, [.018, .018, .018], worn ? [s * .20, .024, -.80] : [s * .20, y + .24, -.84], fur(0xd9a43a, id), {}, 3, 7);
    limb(p, 'cutter-jaw' + s, [[s * .07, y - .06, -.60], [s * .13, y - .07, -.70], [s * .10, y - .08, -.80], [s * .02, y - .085, -.84]], [.030, .028, .020, .003], fur(steel, id), 6, { metal: true });
    // Open wing case: a curved shell hinged at the shoulder, solar cells on its back.
    const a = (open + (worn && s > 0 ? -34 : 0)) * Math.PI / 180, hinge = V(s * .10, y + .15, -.10), W = .46, L = .74;
    const at = (u, v, h) => { // u 0..1 from hinge line outward, v 0..1 back along the case, h above the skin
      const ang = a - u * .95, r = u * W * Math.sin(Math.PI * Math.min(1, .22 + v * .72)); let x = 0, yy = 0; for (let i = 0; i < 6; i++) { const t = a - (i + .5) / 6 * u * .95; x += Math.cos(t) * r / 6; yy += Math.sin(t) * r / 6; }
      return [hinge.x + s * (x - Math.sin(ang) * h), hinge.y + yy + Math.cos(ang) * h - (worn ? v * .06 : -v * .08), hinge.z + v * L]; };
    const U = 5;
    for (let i = 0; i < U; i++) {
      const strip = (h, k0, k1, v0, v1) => [...Array.from({ length: 7 }, (_, j) => [k0, v0 + (v1 - v0) * j / 6]), ...Array.from({ length: 7 }, (_, j) => [k1, v1 - (v1 - v0) * j / 6])];
      plate(p, `case${s}-${i}`, strip(0, i / U, (i + 1) / U, 0, 1), (u, v) => at(u, v, 0), .024, gloss('e' + i));
      if (i < 4) for (let j = 0; j < 4; j++) { if (lost.includes(`${s}${i}${j}`)) continue; plate(p, `solar-cell${s}-${i}${j}`, [[(i + .10) / U, .07 + j * .215], [(i + .95) / U, .07 + j * .215], [(i + .95) / U, .265 + j * .215], [(i + .10) / U, .265 + j * .215]], (u, v) => at(u, v, .024), .014, picture(id + 'c' + (i + j) % 3, plain(worn ? 0x2c3c58 : 0x1b2f66, .10), (g) => { for (let k = 1; k < 4; k++) { g.rect(k / 4, 0, .03, 1, 0xaebccb); g.rect(0, k / 4, 1, .03, 0x6d84a8); } if (worn && (i + j) % 2) g.line([[0, .2], [.5, .6], [1, .4]], .5, 0xd6dde2); })); }
    }
    limb(p, 'hinge' + s, [[s * .10, y + .13, -.12], [s * .10, y + .15, .02]], [.036, .036], fur(steel, id), 8, { metal: true });
    limb(p, 'hydraulic' + s, [[s * .16, y + .08, .16], [at(.55, .35, -.02)[0], at(.55, .35, -.02)[1], .16]], [.016, .012], fur(steel, id), 6, { metal: true });
    // Legs: pods and pistons.
    [[-.26, -.46], [.02, .04], [.30, .52]].forEach(([z, zz], i) => {
      const k = slump ? [[s * .22, y, z], [s * (.40 + i * .02), y + .05, z + (zz - z) * .4], [s * (.60 - (i === 1) * .05), .045, zz], [s * (.70 - i * .04), .02, zz + (i - 1) * .16]] : [[s * .22, y - .03, z], [s * .42, y + .15, z + (zz - z) * .5], [s * .52, .13, zz], [s * .56, .02, zz + (i - 1) * .06]];
      limb(p, `leg-upper${s}${i}`, [k[0], k[1]], [.045, .040], gloss('l'), 8); limb(p, `leg-lower${s}${i}`, [k[1], k[2], k[3]], [.030, .026, .012], fur(steel, id + 'll'), 7, { metal: true });
      blob(p, `leg-joint${s}${i}`, [.050, .050, .050], k[1], fur(0x2b3036, id), {}, 4, 9); blob(p, `foot${s}${i}`, [.034, .018, .040], [k[3][0], .018, k[3][2]], fur(0x22262a, id), {}, 3, 8);
    });
  }
}
export const SOLAR = {
  beetle_solar_reverberation: (p, id) => solar(p, id, { shell: 0x2f7fd6, open: 62, lens: 0x9fe6ff }),
  beetle_solar_starving_reverberation: (p, id) => { solar(p, id, { shell: 0x6d93b0, open: 40, slump: 1, lens: 0x4a545c, worn: true, lost: ['-122', '111', '103', '132'] }); warp(p, /^(head-shell|lens|cutter|antenna)/, (q) => q.setY(Math.max(.004, q.y - Math.max(0, -.36 - q.z) * .35))); hull(p, 'broken-cell', [[.36, .004, -.52], [.50, .004, -.56], [.52, .004, -.44], [.40, .020, -.43], [.44, .022, -.50]].map((q) => V(...q)), fur(0x2c3c58, id)); chain(p, 'loose-wire', [[-.10, .10, .56], [-.18, .03, .70], [-.10, .008, .80]], [.010, .009, .006], fur(0xc9553a, id), 5); },
};
