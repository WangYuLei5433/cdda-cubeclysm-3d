// Helping the items lane: the odd one left over.
import { BLACK, BRASS, DARK, STEEL, cl, gw, me, pl, recipes } from './gap-items-kit.js';

const PI = Math.PI, S = (fn) => { fn(-1); fn(1); };
export const HELP_ODD = recipes({
  // "A perambulator, for perambulating through dimensions": an old baby carriage round a rift.
  dimensional_perambulator: [900, (k) => {
    const body = pl(0x2b2f45), lin = cl(0x6a5a94), rim = me(0xb8bec4), rift = [0x5a3ad0, 0x8a5af0, 0xc8b0ff];
    S((s) => { for (const z of [-250, 250]) { k.ring(s * 215, 170, z, 158, 13, BLACK, { axis: 'x', n: 14, k: 4 }); for (let i = 0; i < 8; i++) { const a = i * PI / 4; k.rod([s * 215, 170, z], [s * 215, 170 + Math.cos(a) * 146, z + Math.sin(a) * 146], 4, rim, { n: 4 }); } k.lie('x', s * 215, 170, z, 24, 30, BRASS, { n: 10 }); } k.path([[s * 175, 170, -250], [s * 175, 270, -190], [s * 175, 300, 0], [s * 175, 270, 190], [s * 175, 170, 250]], 12, STEEL, { n: 6 }); });
    for (const z of [-250, 250]) k.lie('x', 0, 170, z, 10, 430, STEEL, { n: 8 });
    k.lathe([[0, 300], [150, 310], [215, 420], [235, 570], [215, 570], [196, 430], [140, 340], [0, 334]], body, { n: 16, scale: [.85, 1.45] }); k.lathe([[198, 562], [214, 562], [214, 574], [198, 574], [198, 562]], lin, { n: 16, scale: [.85, 1.45] }); k.ring(0, 572, 0, 228, 11, BRASS, { n: 18, k: 4, sq: 1.4 });
    // Folding hood over the back half.
    for (let i = 0; i < 5; i++) { const a = i * .36, b = a + .36, p = (t, q) => [Math.cos(q) * 206, 575 + Math.sin(q) * Math.sin(t) * 260 + 6, 60 + Math.sin(q) * Math.cos(t) * 270]; for (let j = 0; j < 6; j++) { const u = j * PI / 6, v = u + PI / 6; k.hull([p(a, u), p(a, v), p(b, u), p(b, v), ...[p(a, u), p(a, v), p(b, u), p(b, v)].map(([x, y, z]) => [x * .95, y - 9, z - 5])], i % 2 ? pl(0x353a55) : body); } }
    // The rift where the baby should be.
    k.cyl(0, 470, -110, 130, 8, gw(rift[0]), { n: 14 }); [[92, 12, 1], [58, 24, 2]].forEach(([r, y, c]) => k.ring(0, 474 + y, -110, r, 9, gw(rift[c]), { n: 10, k: 4 })); for (let i = 0; i < 9; i++) { const a = i * .9, r = 40 + i * 9; k.box(Math.cos(a) * r, 520 + i * 34, -120 + Math.sin(a) * r, 24 - i, 24 - i, 24 - i, gw(rift[i % 3]), { b: 0 }); }
    S((s) => k.path([[s * 175, 270, 190], [s * 176, 460, 330], [s * 170, 640, 400], [s * 170, 760, 480]], 11, STEEL, { n: 6 })); k.lie('x', 0, 762, 482, 17, 370, pl(0xe4dcc4), { n: 10 });
    k.box(0, 380, -330, 130, 90, 60, DARK); k.lie('z', 0, 425, -364, 30, 10, BRASS, { n: 12 }); k.lie('z', 0, 425, -371, 22, 5, gw(0xc8b0ff), { n: 12 });
  }],
}, 'gap-armor-help-odd.js');
