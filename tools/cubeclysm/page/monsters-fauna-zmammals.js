// Risen mammals: acid, bone, scorched and shadow dogs, big cats, a pig, a bear, horses and a moose.
import { V, area, bars, bead, blob, blotches, bonePlate, chain, flat, fur, hull, ivory, limb, mix, picture, plain, plate, repaint, shade, sides, skinPoint, stripes, warp } from './monsters-fauna-kit.js';
import { beast, coat, spread, tufts } from './monsters-fauna-beast-kit.js';
import { TAIL, antlers, cage, darken, drool, flaps, of, plates, runs, sinews, tears, wounds } from './monsters-fauna-species.js';

const bone = 0xd8ceb2, raw = 0x8a3f40, tar = 0x17131a, oil = 0x1c171f;
const mange = (c, n = 9, k = .72) => blotches(n, 4, c, [.03, .97, 0, .8], k);
const boney = (seed, c = bone) => picture(seed, plain(c, .08), (g) => { for (let i = 0; i < 6; i++) { const u = g.r(), v = g.r(); g.line([[u, v], [u + .08, v + .10], [u + .06, v + .22]], .3, shade(c, .60)); } });
/** A dark socket with a small lit or oozing eye is drawn by beast; this rings it with bruised skin. */
const sunk = (p, q, color) => { for (const s of sides) limb(p, 'socket' + s, Array.from({ length: 7 }, (_, i) => { const a = i / 6 * 6.283; return [q.hx + s * (q.r * .84 + Math.cos(a) * q.r * .05), q.hy + q.hh * .20 + Math.sin(a) * q.r * .25, q.hz - q.r * .42 + Math.cos(a) * q.r * .27]; }), Array(7).fill(q.r * .055), fur(color, 'socket'), 4); };

const DOGS = {
  zombie_dog_acidic: (p, id) => {
    const c = 0x9d9a78, y = 0xd9d23a, q = beast(p, id, of('dog', { color: c, belly: 0xb8b08a, w: .150, tuck: .64, arch: .03, marks: [mange(0xb59a86), mange(0x7a7654, 6)], eyes: { color: 0xe6e07a, r: .026, pupil: false }, head: { gape: 26 }, teeth: { n: 6, size: .020, fang: 1 }, tongue: 0xa6a04a, tail: TAIL.hang(.40, .026) })); sunk(p, q, 0x6d6048);
    flaps(p, id, 'trunk', 5, .10, c, { from: .2, to: .85 }); wounds(p, 'trunk', 5, .055); const d = drool(p, q, y, .20, { glow: true }); blob(p, 'acid-pool', [.13, .008, .10], [q.hx, .008, q.nz + .02], flat(shade(y, .85)), {}, 3, 11); p.faunaFx = { kind: 'drip', points: d, color: y, size: .022, drop: .45, n: 2 };
  },
  zombie_dog_brute_acidic: (p, id) => {
    const c = 0xa39b86, y = 0xd9d23a, q = beast(p, id, of('dog', { color: c, belly: 0xbdb394, w: .225, d: .225, hump: .08, h: .64, tuck: .84, neck: { rise: .05, out: .15, r: .165 }, head: { r: .160, muzzle: .17, mw: .72, gape: 30 }, ears: { kind: 'half', size: .001 }, legs: { r: .070, claws: .040 }, marks: [mange(0xb5857a, 10)], eyes: { color: 0xe6e07a, r: .026, pupil: false }, teeth: { n: 7, size: .030, fang: 1 }, tongue: 0xa6a04a, tail: TAIL.hang(.32, .032) })); sunk(p, q, 0x6d5048);
    const pus = (i) => picture(id + 'b' + i, plain(0xd6cf6a, .08), blotches(3, 2, 0xf0eca6, [0, 1, 0, 1], .9), area([0, .22, 0, 1], 0xa8605a, .8)); for (const [part, n, r, a] of [['trunk', 17, .070, 100], ['neck', 6, .055, 110], ['hind-leg1', 3, .050, 80], ['hind-leg-1', 3, .050, 80], ['fore-leg1', 2, .045, 80], ['fore-leg-1', 2, .045, 80]]) spread(p, part, n, (h, i) => bead(p, `blister-${part}${i}`, h, r * (.65 + (i % 4) * .22), pus(i), { sink: .32 }), { arc: a, to: part === 'trunk' ? .95 : .55 });
    const d = [...drool(p, q, y, .24, { glow: true }), ...runs(p, 'trunk', 4, .14, .012, y, { from: .2, to: .8, opts: { glow: true } })]; blob(p, 'acid-pool', [.17, .008, .14], [q.hx, .008, q.nz + .02], flat(shade(y, .85)), {}, 3, 11); p.faunaFx = { kind: 'drip', points: d, color: y, size: .026, drop: .40, n: 2 };
  },
  // Snout and jaw one bone pick, so heavy that the head hangs at the knees.
  dog_cuspated: (p, id) => {
    const c = 0x9c8478, q = beast(p, id, of('dog', { color: c, belly: 0xb8a090, arch: .03, marks: [mange(raw, 7), mange(0xb8a59a, 6)], neck: { rise: -.22, out: .18, r: .115 }, head: { r: .130, muzzle: .035, mw: .62, drop: .03 }, nose: null, face: 0xb56a62, ears: { kind: 'half', size: .001 }, eyes: { color: 0xd9d2b8, r: .024, pupil: false }, tail: TAIL.hang(.38, .026) })); sunk(p, q, 0x6a2c30);
    const z = q.hz - q.r * .55, y = q.hy - .01; limb(p, 'bone-beak', [[0, y, z], [.004, y - .01, z - .13], [-.004, y - .045, z - .27], [.004, y - .11, z - .40], [0, y - .20, z - .53]], [.112, .092, .068, .040, .002], boney(id + 'bk'), 7); limb(p, 'beak-ridge', [[0, y + .085, z + .02], [0, y + .078, z - .13], [0, y + .018, z - .28], [0, y - .070, z - .41]], [.028, .030, .022, .006], boney(id + 'br', 0xe6dcc0), 5);
    for (const s of sides) for (let i = 0; i < 5; i++) { const t = .10 + i * .085; hull(p, `beak-barb${s}${i}`, [V(s * (.095 - t * .15), y - .04 - t * t * .6, z - t + .03), V(s * (.090 - t * .15), y - .07 - t * t * .6, z - t - .03), V(s * (.080 - t * .15), y - .02 - t * t * .6, z - t - .02), V(s * (.145 - t * .16), y - .10 - t * t * .7, z - t - .035 - (i % 2) * .02)], boney(id + s + i, 0xe0d5b8)); }
    for (const [i, [x, t]] of [[-.09, .03], [.10, .07], [-.06, .16], [.05, .13]].entries()) limb(p, 'hanging-flesh' + i, [[x, y + .02, z - t], [x * 1.25, y - .07, z - t], [x * 1.1, y - .15 - (i % 2) * .05, z - t + .02]], [.030, .024, .005], fur(i % 2 ? raw : c, id + i), 5); wounds(p, 'neck', 3, .050); wounds(p, 'trunk', 4, .055); flaps(p, id, 'neck', 4, .09, c);
  },
  // A throat like a bellows and a snout made to call.
  dog_howling: (p, id) => {
    const c = 0x8c7484, q = beast(p, id, of('dog', { color: c, belly: 0xb88a98, tuck: 1.12, d: .20, marks: [mange(0x6a5464), mange(0xa86a72, 6)], neck: { rise: .22, out: .16, r: .175 }, head: { r: .140, muzzle: .34, mw: .80, mh: .74, drop: .02, gape: 26 }, ears: { kind: 'half', size: .001 }, eyes: { color: 0x9fe6dc, r: .036, glow: true, front: .6 }, teeth: { n: 9, size: .020, fang: 1 }, tail: TAIL.hang(.40, .026) })); sunk(p, q, 0x4a3040);
    limb(p, 'throat-sac', [[0, q.hy - .02, q.hz - .16], [0, q.hy - .13, q.hz - .06], [0, q.hy - .24, q.hz + .08], [0, q.hy - .33, q.hz + .24], [0, q.hy - .36, q.hz + .38]], [.055, .115, .165, .150, .060], picture(id + 'ts', plain(0xa87f8c, .07), bars(9, 0x8a6070, { u0: .05, v1: 1, width: .02 }), (g) => { for (let i = 0; i < 7; i++) { const u = g.r(); g.line([[u, .1], [u + .04, .5], [u - .02, .9]], .3, 0x8a4a5c); } }), 13); for (let i = 0; i < 6; i++) { const L = [-100, -130, -165, 165, 130, 100].map((a) => skinPoint(p, 'trunk', .22 + i * .09, a)).filter(Boolean); if (L.length > 3) limb(p, 'breath-fold' + i, L.map((h) => h.at.toArray()), L.map((_, j) => (j === 0 || j === L.length - 1 ? .005 : .015)), fur(0xa67080, id), 5); }
    wounds(p, 'trunk', 5, .060, { arc: 60 }); flaps(p, id, 'trunk', 4, .09, c); p.faunaFx = { kind: 'puff', points: [[0, q.ny, q.nz - .06]], color: 0xc6b0c4, size: .035, n: 4, rise: .15 };
  },
  dog_scorched: (p, id) => {
    const c = 0x2f2825, q = beast(p, id, of('dog', { color: c, belly: 0x3f302b, w: .148, tuck: .64, marks: [mange(0x7a3a2c, 8), mange(0x4f4038, 8), mange(0x141113, 6)], head: { gape: 18 }, ears: { kind: 'half', size: .001 }, eyes: { color: 0xd9b08a, r: .024, pupil: false }, teeth: { n: 6, size: .020, fang: 1 }, legs: { r: .046 }, tail: TAIL.hang(.26, .022) })); sunk(p, q, 0x5f2a22);
    plates(p, 'trunk', 11, .070, 0x453832, { arc: 85, lift: .22 }); plates(p, 'neck', 3, .055, 0x3a2f2b, { lift: .22 }); wounds(p, 'trunk', 6, .050, { raw: 0xa84a34, inside: 0x5a1f1c, k: .3 }); cage(p, id, 0x8f7f6c, { n: 3, from: .24, to: .40, spine: 0 }); for (const s of sides) hull(p, 'burnt-ear' + s, [V(s * .06, q.hy + .07, q.hz), V(s * .12, q.hy + .05, q.hz + .01), V(s * .09, q.hy + .07, q.hz + .05), V(s * .13, q.hy + .15, q.hz + .02)], fur(0x211c1b, id)); p.faunaFx = { kind: 'flake', points: [[-.1, .80, -.1], [.1, .82, .2]], color: 0x5a504c, size: .016, n: 3, drop: .5 };
  },
  dog_scorched_hulk: (p, id) => {
    const c = 0x342b27, q = beast(p, id, of('wolf', { color: c, belly: 0x4a3830, h: .92, w: .245, d: .27, len: .54, hump: .09, tuck: .70, neck: { rise: .10, out: .20, r: .185 }, head: { r: .165, muzzle: .27, mw: .62, gape: 28 }, ears: { kind: 'point', size: .13 }, legs: { r: .088, claws: .06, clawColor: 0x1d181a }, marks: [mange(0x7a3a2c, 8), mange(0x1a1516, 9)], eyes: { color: 0xe6a05a, r: .025, pupil: false, glow: true }, teeth: { n: 7, size: .036, fang: 1 }, tail: TAIL.wag(.50, .046) })); sunk(p, q, 0x6a2c22);
    plates(p, 'trunk', 28, .120, 0x54443a, { arc: 98, lift: .30 }); plates(p, 'neck', 9, .092, 0x4a3c34, { arc: 105, lift: .30 }); for (const s of sides) for (const n of ['fore', 'hind']) plates(p, `${n}-leg${s}`, 5, .080, 0x54443a, { arc: 90, from: .05, to: .62, lift: .30 }); plates(p, 'head', 3, .070, 0x4a3c34, { from: .5, lift: .25 });
    for (const n of ['trunk', 'neck']) spread(p, n, 9, (h, i) => { const s = Math.sign(h.n.x) || 1, a = h.at; limb(p, `melted-run-${n}${i}`, [[a.x, a.y + .04, a.z], [a.x + s * .03, a.y - .09, a.z], [a.x + s * .015, a.y - .23 - (i % 3) * .04, a.z + .01]], [.050, .042, .026], fur(i % 3 ? 0x40322b : 0x7a4032, id + i), 6); }, { arc: 90, from: .15, to: .85, k: .4 });
  },
  // Plated like a pangolin made of skull, tar in every joint.
  dog_skeleton_brute: (p, id) => {
    const q = beast(p, id, of('wolf', { color: tar, belly: 0x201a20, w: .195, d: .215, hump: .03, face: 0xd0c5a6, lip: bone, nose: null, ears: { kind: 'none' }, head: { r: .150, muzzle: .20, mw: .58, gape: 22 }, eyes: { color: 0xc23a2c, r: .022, glow: true, pupil: false }, legs: { claws: .05, clawColor: bone }, teeth: { n: 8, size: .026, fang: 1 }, tail: TAIL.whip(.42, .030, .02) })); repaint(p, /^(head|jaw)/, (b) => boney(id + b.name, 0xd0c5a6)); sunk(p, q, tar);
    plates(p, 'trunk', 34, .100, bone, { arc: 112, lift: .34 }); plates(p, 'neck', 10, .080, bone, { arc: 110, lift: .34 }); plates(p, 'head', 4, .060, bone, { from: .55, lift: .30 }); for (const s of sides) for (const n of ['fore', 'hind']) plates(p, `${n}-leg${s}`, 6, .068, bone, { arc: 90, from: .06, to: .80, lift: .34 }); plates(p, 'tail', 5, .036, bone, { arc: 60, lift: .4 });
    const o = [...runs(p, 'trunk', 7, .15, .016, tar, { from: .1, to: .9 }), ...drool(p, q, tar, .14)]; p.faunaFx = { kind: 'drip', points: o, color: tar, size: .024, drop: .35, n: 2 };
  },
  // Nothing left but bone, the ribs grown into one shell.
  wolf_skeleton: (p, id) => {
    const q = beast(p, id, of('wolf', { color: 0x3a3032, belly: 0x2f2629, w: .135, d: .165, tuck: .42, neck: { r: .062 }, face: bone, lip: bone, nose: null, ears: { kind: 'none' }, head: { r: .125, muzzle: .21, mw: .50, gape: 20 }, eyes: { color: 0xe0d078, r: .020, glow: true, pupil: false }, legs: { r: .034, paw: 1.2, claws: .045, clawColor: 0xb8a988, color: bone }, teeth: { n: 9, size: .022, fang: 1 }, tail: TAIL.whip(.46, .020, .02) })); repaint(p, /^(head|jaw|fore|hind|tail|neck)/, (b) => boney(id + b.name)); sunk(p, q, tar);
    cage(p, id, bone, { n: 9, from: .14, to: .62, r: .024, spine: 15, knob: .036, reach: 135 }); plates(p, 'trunk', 7, .095, 0xe0d6ba, { arc: 50, from: .16, to: .52, lift: .25 }); for (let i = 0; i < 6; i++) { const h = skinPoint(p, 'neck', .10 + i * .15, 0); if (h) hull(p, 'neck-bone' + i, [[-1.6, -.9, 0], [1.6, -.9, 0], [-1, .3, -.6], [1, .3, -.6], [0, 1.0, .5], [0, -.6, .8]].map(([x, y, z]) => h.at.clone().add(V(x * .036, y * .036, z * .036))), boney(id + 'n' + i)); }
    for (const s of sides) { const a = [[-.05, .14], [.06, .08], [.09, -.02], [.03, -.17], [-.03, -.17], [-.07, .02]]; plate(p, 'shoulder-blade' + s, a, (u, v) => [s * .150, .76 + v, -q.Z * .70 + u], .026, boney(id + 'sb')); plate(p, 'hip-bone' + s, [[-.12, .07], [-.02, .11], [.08, .05], [.10, -.05], [.02, -.07], [-.05, -.02]], (u, v) => [s * .135, .76 + v, q.Z * .74 + u], .032, boney(id + 'hb')); }
  },
};

const cat = { nose: 0x5a3a3c, eyes: { color: oil, r: .026, pupil: false, front: .5 } };
const BEASTS = {
  zombie_pig_gas: (p, id) => {
    const c = 0x7a5a50, g = 0xd6c94a, q = beast(p, id, of('boar', { color: c, belly: 0x96705f, marks: [mange(0x9c4a44, 9), mange(0x54403c, 8)], eyes: { color: 0xe6d27a, r: .022, pupil: false }, tail: TAIL.hang(.24, .018), head: { gape: 14 }, teeth: { n: 6, size: .016 } })); sunk(p, q, 0x4a2c2c);
    for (const s of sides) limb(p, 'tusk' + s, [[s * q.r * .50, q.ny - .06, q.nz + .07], [s * q.r * .78, q.ny - .05, q.nz + .03], [s * q.r * .80, q.ny + .05, q.nz + .01]], [.022, .017, .002], ivory, 6); tufts(p, id, 'trunk', 16, { size: .10, color: 0x33282a, arc: 12, lean: [0, .4, .9], from: .05, to: .7 });
    const out = []; spread(p, 'trunk', 8, (h, i) => { gashLit(p, id + i, h, .075, g); out.push(h.at.clone().addScaledVector(h.n, .05).toArray()); }, { arc: 80, from: .12, to: .88 }); out.push([0, q.ny, q.nz - .05]);
    p.faunaFx = { kind: 'puff', points: out, color: g, size: .11, n: 6, rise: .55 };
  },
  // Spikes for claws and sabres that cross the jaw.
  zougar_hunter: (p, id) => {
    const c = 0x94785c, q = beast(p, id, of('cougar', { ...cat, color: c, belly: 0xb8a488, h: .68, tuck: .72, marks: [mange(0x6f5644, 10), mange(raw, 6)], head: { gape: 32 }, teeth: { n: 6, size: .028 }, legs: { claws: .16, clawColor: 0xe0d6bc, toes: 4 }, tail: TAIL.cat(.80, .036) })); tears(p, q, oil); sunk(p, q, oil);
    for (const s of sides) { limb(p, 'sabre' + s, [[s * q.r * .42, q.ny - .025, q.nz + .040], [s * q.r * .44, q.ny - .13, q.nz + .015], [s * q.r * .40, q.ny - .25, q.nz + .045]], [.022, .017, .001], ivory, 6); const j = q.swing(V(s * q.r * .30, q.ny - .08, q.nz + .03)); chain(p, 'low-sabre' + s, [j.toArray(), [j.x, j.y + .10, j.z - .02]], [.015, .001], ivory, 6); }
    wounds(p, 'trunk', 9, .085, { arc: 80 }); flaps(p, id, 'trunk', 7, .13, c); wounds(p, 'neck', 3, .060); p.faunaFx = { kind: 'drip', points: sides.map((s) => [s * q.r * .75, q.hy - q.hh * .6, q.hz - q.r * .72]), color: oil, size: .020, drop: .40, n: 2 };
  },
  // A large cat in dusk colours, smoke lifting off its back.
  zougar_shady: (p, id) => {
    const c = 0x2c323e; beast(p, id, of('cougar', { color: c, belly: c, h: .70, arch: .04, tuck: .66, neck: { rise: -.04, out: .19 }, nose: 0x14171d, eyes: { color: 0xaab0c4, r: .022, pupil: false }, tail: TAIL.cat(.78, .034) }));
    darken(p, id, [[/^(nose|ear-inner|.*claw)/, [0x101319, 0x161a21, 0x1f242d]], [/^(head|jaw|ear)/, [0x2b313d, 0x3a4251, 0x505a6c]], [/-paw/, [0x1a1e26, 0x252a34, 0x343b48]], [/-leg/, [0x272d38, 0x363d4b, 0x4a5364]], [/^neck/, [0x1d2129, 0x292e39, 0x3a4150]], [/./, [0x1f242d, 0x2c323e, 0x414959]]]);
    p.faunaFx = { kind: 'puff', points: [[0, .94, -.42], [.08, .95, -.08], [-.08, .94, .26], [0, .92, .52], [.17, .10, -.40], [-.17, .10, .42]], color: 0x1a1e27, size: .075, n: 3, rise: .32 };
  },
  zombear_skeleton: (p, id) => {
    const c = 0x453a38, q = beast(p, id, of('bear', { color: c, belly: 0x574845, lip: bone, face: bone, nose: null, ears: { kind: 'none' }, marks: [mange(raw, 7)], eyes: { color: 0xe0c85a, r: .022, glow: true, pupil: false }, head: { gape: 24 }, teeth: { n: 8, size: .034, fang: 1 }, legs: { claws: .10, clawColor: bone }, tail: TAIL.bob(.05) })); repaint(p, /^(head|jaw)/, (b) => boney(id + b.name)); sunk(p, q, tar);
    plates(p, 'trunk', 30, .170, bone, { arc: 102, lift: .42 }); plates(p, 'neck', 9, .125, bone, { arc: 105, lift: .42 }); plates(p, 'head', 4, .080, 0xe0d6ba, { from: .5, lift: .35 }); for (const s of sides) for (const n of ['fore', 'hind']) plates(p, `${n}-leg${s}`, 6, .115, bone, { arc: 95, from: .04, to: .72, lift: .42 });
    spread(p, 'trunk', 9, (h, i) => chain(p, 'bone-spur' + i, [h.at.toArray(), h.at.clone().addScaledVector(h.n, .13).add(V(0, .02, .04)).toArray(), h.at.clone().addScaledVector(h.n, .20 + (i % 3) * .04).add(V(0, .05, .13)).toArray()], [.042, .028, .002], boney(id + 'sp' + i), 6), { arc: 55, k: .3 });
  },
  // No skin: ropes of muscle, some torn loose and whipping.
  zombie_horse_red: (p, id) => {
    const m = 0x9c3a38, q = beast(p, id, of('horse', { color: m, belly: 0xb35a50, w: .275, d: .29, neck: { r: .175 }, legs: { r: .086 }, face: 0xb86a5a, marks: [stripes([.12, .3, .5, .7], 0x6f2428, { u0: 0, r: .6, broken: .15, wave: .05 }), mange(0xd0a08c, 7)], nose: null, ears: { kind: 'half', size: .001 }, eyes: { color: 0xe6dcc0, r: .032 }, head: { gape: 12 }, teeth: { n: 7, size: .020 }, tail: TAIL.hang(.50, .030) })); repaint(p, /^(neck|.*-leg)/, (b) => picture(id + b.name, plain(m, .10), stripes([.1, .28, .46, .64, .82], 0x702529, { u0: 0, r: .6, broken: .12, wave: .05 }), area([.88, 1, 0, 1], 0xd0b8a0)));
    sinews(p, id, 'trunk', 11, .042, 0xa8423e, { arc: 98 }); sinews(p, id, 'neck', 7, .034, 0xb04a42, { arc: 100, from: .05, to: .92 }); for (const s of sides) { for (const n of ['fore', 'hind']) sinews(p, id, `${n}-leg${s}`, 4, .026, 0xa8423e, { from: .05, to: .55 }); }
    const whip = [[.30, 1.30, -.42, .62], [-.31, 1.24, -.10, .74], [.29, 1.20, .28, .58], [-.27, 1.18, .55, .66], [.13, 1.62, -.72, .42]]; whip.forEach(([x, y, z, L], i) => { const s = Math.sign(x); limb(p, 'loose-muscle' + i, [[x * .72, y, z], [x + s * L * .20, y + .10, z + L * .16], [x + s * L * .38, y + .02, z + L * .42], [x + s * L * .34, y - .13, z + L * .66], [x + s * L * .52, y - .10, z + L * .90]], [.046, .038, .030, .022, .006], picture(id + 'lm' + i, plain(0xb0463f, .1), area([.72, 1, 0, 1], 0xe0c8ae)), 6); });
  },
  // A battering skull on a plated horse.
  zombie_horse_pale: (p, id) => {
    const c = 0xb8b0a8, q = beast(p, id, of('horse', { color: c, belly: 0xa89c96, marks: [mange(0x8f8480, 10), mange(0x9a605c, 5)], face: 0xe0d6ba, nose: null, neck: { rise: .40, out: .30, r: .165 }, head: { r: .185, hh: .20, muzzle: .30, mw: .62, drop: .15 }, ears: { kind: 'none' }, eyes: { color: 0xc6303a, r: .024, glow: true, pupil: false }, teeth: { n: 8, size: .022 }, tail: TAIL.hang(.62, .036) })); repaint(p, /^(head|jaw)/, (b) => boney(id + b.name, 0xe0d6ba)); sunk(p, q, tar);
    // The crown beaten flat, then plated over: the same bone as on the body, lying on the skull.
    warp(p, 'head', (v) => v.setY(Math.min(v.y, q.hy + q.hh * .80 - Math.max(0, q.hz - q.r * .2 - v.z) * .35)));
    [[.56, 0, .105], [.72, -34, .125], [.75, 32, .118], [.92, 2, .125]].forEach(([z, a, r], k) => { const h = skinPoint(p, 'head', z, a); if (h) bonePlate(p, 'brow-plate' + k, h, r, shade(0xe0d6ba, .90 + (k % 4) * .05), { lift: .13, long: 1.2, points: 7 }); });
    for (const s of sides) limb(p, 'cheek-flange' + s, [[s * .15, q.hy + .03, q.hz + .05], [s * .21, q.hy - .08, q.hz - .02], [s * .14, q.hy - .18, q.hz - .12]], [.045, .050, .020], boney(id + 'cf', 0xe0d6ba), 6);
    plates(p, 'trunk', 17, .175, 0xe0d6ba, { arc: 100, lift: .34, from: .04, to: .66 }); plates(p, 'trunk', 5, .130, bone, { arc: 60, lift: .4, from: .7, to: .96, k: .37 }); plates(p, 'neck', 8, .125, 0xe0d6ba, { arc: 100, lift: .36 }); for (const [n, k] of [['fore-leg-1', 5], ['hind-leg1', 5], ['fore-leg1', 2], ['hind-leg-1', 2]]) plates(p, n, k, .095, bone, { arc: 90, from: .04, to: .70, lift: .36 });
  },
  zoose_brute: (p, id) => {
    const c = 0x6b4c3e, q = beast(p, id, of('moose', { color: c, belly: 0x85604e, w: .31, d: .32, hump: .19, neck: { r: .225 }, legs: { r: .092 }, marks: [mange(0x9c4a44, 10), mange(0x4a342e, 8)], eyes: { color: oil, r: .032, pupil: false }, tail: TAIL.bob(.05) })); tears(p, q, oil); sunk(p, q, oil); antlers(p, id, q, 'palm', { color: 0x9c8566, k: 1.22 });
    const meat = (i) => picture(id + 'mu' + i, plain(mix(c, 0x9c4a44, .35 + (i % 3) * .18), .10), stripes([.2, .45, .7], 0x5a2a2a, { u0: 0, r: .5, broken: .3, wave: .05 })); spread(p, 'trunk', 11, (h, i) => bead(p, 'swollen-muscle' + i, h, .105 + (i % 3) * .025, meat(i), { sink: .45, stretch: 1.4 }), { arc: 75 }); for (const s of sides) for (const n of ['fore', 'hind']) spread(p, `${n}-leg${s}`, 3, (h, i) => bead(p, `leg-muscle-${n}${s}${i}`, h, .085, meat(i), { sink: .45, stretch: 1.4 }), { from: .05, to: .45, arc: 80 });
    sinews(p, id, 'neck', 7, .040, 0x8a4a40, { arc: 95 }); wounds(p, 'trunk', 8, .105, { k: .3, arc: 80 }); limb(p, 'dewlap', [[0, q.hy - .14, q.hz + .02], [0, q.hy - .32, q.hz + .04], [.02, q.hy - .42, q.hz + .02]], [.060, .045, .010], coat(id + 'dw', shade(c, .75)), 7); p.faunaFx = { kind: 'drip', points: sides.map((s) => [s * q.r * .75, q.hy - q.hh * .6, q.hz - q.r * .72]), color: oil, size: .030, drop: .60, n: 2 };
  },
};
/** An open wound the gas pours from: raw rim, yellow glow inside. */
function gashLit(p, seed, h, r, color) { bead(p, 'vent-rim' + seed, h, r, fur(0x8a3a38, seed), { sink: .72, stretch: 1.4 }); bead(p, 'vent' + seed, { ...h, at: h.at.clone().addScaledVector(h.n, r * .10) }, r * .62, flat(shade(color, .8)), { sink: .60, stretch: 1.4, opts: { glow: true } }); }
export const ZMAMMALS = { ...DOGS, ...BEASTS };
