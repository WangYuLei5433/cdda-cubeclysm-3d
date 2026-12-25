// Boats: canoe, kayaks, rowboat, motor boat, cabin cruiser, inflatable, raft, jet skis and the DUKW.
// A hull is one surface cut at the tiles' edges, so every mount owns its piece of it.
import { V } from './lowpoly.js';
import { AMBER, ANY, CHROME, COAT, FLOOR, LAMP, LINER, RAIL, RED, RUBBER, STEEL, TRIM, curve, lerp } from './vehicle-core.js';
import { METAL, TAU, arc, cloth, grain, matte, wood } from './parts-kit.js';
import { FRAME_IDS, LEATHER, bars, body, lamp, ring, round0, steer, vehicle, wheelSlot } from './other-kit.js';
import { oar } from './parts-power.js';
import { roadWheel } from './parts-wheels.js';

const FILE = 'other-boats.js', BLACK = matte(0x1c1d20), PALE = wood(0xb08a58), OAK = wood(0x8a6238), DARK = wood(0x6b4a2c), MAHOGANY = wood(0x7a3f24), WHITE = grain(0xe3e2da, .15, .03), IRON = grain(0x4a4d51, .4, .12), GUN = grain(0x3a3d42, .3, .1), INOX = grain(0xb9bec2, .25, .04), ROPE = cloth(0xc9b98c), BRASS = grain(0xc9a13a, .25, .06);
const HULLS = 'boat_board raft_board metal_boat_hull aluminum_boat_hull plastic_boat_hull carbonfiber_boat_hull', DECKSEAT = 'seat seat_wood seat_leather seat_wood_flimsy';
const INF = 9;

/**
 * A hull's shape: half width w(z), keel height k(z), side height s(z), fullness p (2 a V, 8 a box).
 * `at(u, z)`: the point u of the way from the keel to the side (−1 … 1).
 */
const shape = (w, k, s, p = 5, cx = 0) => ({ w, k, s, p, cx, y: (u, z) => k(z) + (s(z) - k(z)) * Math.abs(u) ** p, at(u, z) { return V(cx + u * w(z), this.y(u, z), z); } });
const US = [-1, -.99, -.96, -.88, -.7, -.35, 0, .35, .7, .88, .96, .99, 1];
/** The piece of a hull between x0 … x1 (from its middle; ±INF: to the side) and z0 … z1. */
function hullPiece(q, h, [x0, x1], [z0, z1], paint, { inner = LINER, thick = .025, n = 4, rail = OAK, railR = .024, ribs } = {}) {
  const zs = Array.from({ length: n + 1 }, (_, i) => lerp(z0, z1, i / n)), wide = Math.max(h.w(z0), h.w(z1)), range = () => [x0, x1].map((x) => Math.max(-1, Math.min(1, x / wide))); // cut along the hull's own lines: a bow narrows within a tile
  const row = (z) => { const [a, b] = range(z); return US.map((u) => { const t = Math.max(Math.min(a, b), Math.min(Math.max(a, b), u)), v = h.at(t, z); return v; }); };
  // Points of a row inside the range only: the rest fall together and their facets vanish.
  q.skin('hull', zs.map((z) => row(z)), (v) => { const w = h.w(v.z), u = (v.x - h.cx) / Math.max(.05, w); const side = Math.abs(u) ** 5 * 1.6; return V(Math.sign(u) * side, -(1 - Math.abs(u) ** 6) - .02, (side * (h.w(v.z - .05) - h.w(v.z + .05))) / .1); }, paint, { inner, thick });
  for (const s of [-1, 1]) if ((s < 0 ? x0 : x1) * s >= INF) {
    if (rail) q.tube('gunwale', zs.map((z) => h.at(s, z)), railR, rail, { n: 5 });
    if (ribs) for (let i = 0; i < ribs; i++) { const z = lerp(z0, z1, (i + .5) / ribs), [a, b] = range(z), us = [.2, .55, .8, .93, .985, 1].filter((u) => u * s >= Math.min(a, b) && u * s <= Math.max(a, b)); if (us.length > 1) q.tube('rib', us.map((u) => { const v = h.at(u * s, z); return [v.x - s * .035 * u, v.y + .03 * (1 - u) + .01, v.z]; }), .014, rail || OAK, { n: 4 }); }
  }
}
/** Half the room inside a hull at height y, over z0 … z1: floors must not reach through its sides. */
const room = (h, y, z0, z1, gap = .04) => Math.min(...[z0, (z0 + z1) / 2, z1].map((z) => h.w(z) * Math.min(1, Math.max(0, (y - .03 - h.k(z)) / (h.s(z) - h.k(z)))) ** (1 / h.p))) - gap;
const planksX = (q, [x0, x1, z0, z1], y, n, paints = [PALE, OAK]) => { for (let i = 0; i < n; i++) q.box('board', [x0, y - .02, lerp(z0, z1, i / n) + .006, x1, y, lerp(z0, z1, (i + 1) / n) - .006], paints[i % paints.length]); };
const kit = (name, ids, desc, extras, draw) => vehicle(name, ids, desc, extras, draw, FILE);

const canoe = kit('canoe', 'canoe', 'Canoe: a slender open hull with upswept ends, ash gunwales and thwarts, cane seats, a paddle.', {
  floor: .16, seats: { '0,0': { at: [-.5, -.36, -.3], drive: true }, '1,0': { at: [-.5, -.36, -1.75] } },
}, (k) => {
  const slot = round0(k, -.5, 0), m = (z) => (z + 1) / 2, h = shape((z) => .44 * Math.max(0, 1 - Math.abs(m(z)) ** 2.6) + .012, (z) => .03 + .1 * Math.abs(m(z)) ** 5, (z) => .46 + .3 * Math.abs(m(z)) ** 3.2, 3.4);
  for (const mx of [-1, 0, 1, 2]) {
    const z0 = Math.max(-2.98, -(mx + 1)), z1 = Math.min(.98, -mx);
    slot('hull', mx, 0)('hull', HULLS, (q) => { hullPiece(q, h, [-INF, INF], [z0, z1], COAT, { inner: PALE, n: 5, rail: null, thick: .018 }); if (mx === 2 || mx === -1) { const e = mx === 2 ? -1 : 1, z = -1 + e * 1.98; q.tube('stem', [[0, h.k(z), z], [0, (h.k(z) + h.s(z)) / 2, z + e * .02], [0, h.s(z), z]], .016, OAK, { n: 5 }); } }, { bend: .025 });
    slot('frame', mx, 0)('frame', FRAME_IDS, (q) => {
      const zs = [0, .25, .5, .75, 1].map((t) => lerp(z0, z1, t)); for (const s of [-1, 1]) q.tube('gunwale', zs.map((z) => h.at(s, z)), .018, OAK, { n: 5 });
      if (mx === 2 || mx === -1) { const e = mx === 2 ? -1 : 1, za = -1 + e * 1.5; q.hull('deck', [[0, h.s(-1 + e * 1.97), -1 + e * 1.97], [-h.w(za), h.s(za) - .02, za], [h.w(za), h.s(za) - .02, za], [0, h.s(za), za], [-h.w(za), h.s(za), za], [h.w(za), h.s(za), za]], OAK); const zt = -1 + e * 1.15; q.box('thwart', [-h.w(zt), h.s(zt) - .035, zt - .03, h.w(zt), h.s(zt) - .012, zt + .03], OAK); }
      else { for (let i = 0; i < 3; i++) { const z = lerp(z0, z1, (i + .5) / 3); q.tube('rib', [-.96, -.8, -.5, 0, .5, .8, .96].map((u) => { const v = h.at(u, z); return [v.x * .97, v.y + .02, v.z]; }), .012, OAK, { n: 4 }); } if (mx === 1) q.box('yoke', [-h.w(-1.02), h.s(-1.02) - .035, -1.06, h.w(-1.02), h.s(-1.02) - .01, -.98], OAK); }
    }, { bend: .025 });
  }
  for (const [mx, z] of [[0, -.3], [1, -1.75]]) slot('seat', mx, 0)('seat', DECKSEAT, (q) => { const w = h.w(z); for (const d of [-.14, .14]) q.box('bar', [-w, .38, z + d - .018, w, .405, z + d + .018], OAK); for (const s of [-1, 1]) { q.box('bar', [s * .2 - .018, .38, z - .14, s * .2 + .018, .405, z + .14], OAK); } q.box('cane', [-.19, .39, z - .13, .19, .4, z + .13], cloth(0xc9a95a)); });
  slot('paddle', 0, 0)('paddle', 'hand_paddles', (q) => { q.tube('shaft', [[.12, .47, .1], [.18, .5, -.95]], .014, PALE, { n: 6 }); q.hull('blade', [[.11, .46, .08], [.15, .48, .08], [.04, .47, .22], [.22, .5, .22], [.05, .47, .55], [.2, .5, .55], [.12, .485, .6], [.12, .47, .3]], OAK); q.box('grip', [.13, .485, -1.0, .23, .515, -.95], OAK, .008); }, ANY);
});

const kayakKit = (name, ids, desc, W, sheer, carbon) => kit(name, ids, desc, { floor: .14, seats: { '0,0': { at: [-.5, .2 - .78, -.4], drive: true } } }, (k) => {
  const slot = round0(k, -.5, 0), L = 1.49, m = (z) => (z + .5) / L, w = (z) => W * Math.max(0, 1 - Math.abs(m(z)) ** (carbon ? 1.7 : 2.3)) + .008, kz = (z) => .02 + .13 * Math.abs(m(z)) ** 4, s = (z) => .24 + (carbon ? .03 : .09) * Math.abs(m(z)) ** 3, h = shape(w, kz, s, 2.8);
  const deckY = (u, z) => s(z) + (carbon ? .07 : .09) * (1 - u * u) * Math.min(1, w(z) / W) * (z < -.5 ? 1.25 : .8), C = (z) => (z > -.72 && z < .06 ? .24 * Math.sqrt(Math.max(0, 1 - ((z + .33) / .4) ** 2)) : 0);
  for (const mx of [-1, 0, 1]) {
    const z0 = Math.max(-1.985, -(mx + 1)), z1 = Math.min(.985, -mx);
    slot('hull', mx, 0)('hull', HULLS, (q) => { hullPiece(q, h, [-INF, INF], [z0, z1], carbon ? GUN : COAT, { inner: BLACK, n: 5, rail: null, thick: .012 }); }, { bend: .025 });
    slot('frame', mx, 0)('deck', FRAME_IDS, (q) => {
      const zs = mx ? Array.from({ length: 6 }, (_, i) => lerp(z0, z1, i / 5)) : [-1, -.86, -.72, -.66, -.55, -.33, -.12, .0].map((z) => Math.min(z, 0));
      for (const sd of [-1, 1]) q.skin('deck', zs.map((z) => [1, .85, .6, .3, 0].map((u) => { const c = C(z), x = Math.max(u * w(z), c); return V(sd * x, deckY(Math.min(1, x / Math.max(.01, w(z))), z), z); })), V(sd * .2, 1, 0), COAT, { inner: BLACK, thick: .01 });
      q.both((b) => b.tube('seam', zs.map((z) => [w(z), s(z) + .004, z]), .01, carbon ? RED : BLACK, { n: 4 }));
      if (!mx) { const pts = Array.from({ length: 16 }, (_, i) => { const a = (i * TAU) / 16; return [Math.cos(a) * .24, .33 + (Math.sin(a) < 0 ? .03 : 0), -.33 + Math.sin(a) * .39]; }); q.tube('coaming', pts, .018, BLACK, { closed: true, n: 5 }); }
      else { const z = mx > 0 ? -1.3 : .45; if (!carbon || mx < 0) q.lathe('hatch', 'y', [0, deckY(0, z) - .02, z], [[0, .1], [.03, .095], [.035, 0]], 12, BLACK); if (!carbon) for (const d of [-.16, .16]) q.tube('cord', [[-.7 * w(z), deckY(.7, z) + .01, z - d], [.7 * w(z), deckY(.7, z) + .01, z + d]], .006, BLACK, { n: 3 }); if (mx > 0 && !carbon) q.tube('toggle', [[-.05, s(-1.95) + .03, -1.94], [.05, s(-1.95) + .03, -1.94]], .013, BLACK); if (carbon) q.both((b) => b.hull('flash', [[.02, deckY(.05, z - .4) + .004, z - .4], [.12, deckY(.5, z) + .004, z], [.02, deckY(.05, z) + .004, z], [.05, deckY(.2, z + .4) + .004, z + .4], [.06, deckY(.3, z) + .008, z]], WHITE)); if (carbon && mx < 0) q.hull('rudder', [[-.006, .05, .95], [.006, .05, .95], [-.006, .3, .95], [.006, .3, .95], [0, .06, 1.08], [0, .24, 1.05]], BLACK); }
    }, { bend: .025 });
  }
  slot('seat', 0, 0)('seat', DECKSEAT, (q) => { q.hull('pan', [[-.17, .1, -.35], [.17, .1, -.35], [-.18, .12, -.05], [.18, .12, -.05], [-.17, .17, -.35], [.17, .17, -.35], [-.18, .18, -.05], [.18, .18, -.05]], BLACK); q.sub([0, .17, -.06], [.15, 0, 0]).box('back', [-.16, 0, 0, .16, .24, .04], BLACK, .012); });
  slot('paddle', 0, 0)('paddle', 'hand_paddles', (q0) => { const q = q0.sub([0, .43, -.74], [0, .12, .03]); q.tube('shaft', [[-.72, 0, 0], [.72, 0, 0]], .014, carbon ? GUN : BLACK, { n: 6 }); for (const sd of [-1, 1]) q.hull('blade', [[sd * .7, -.02, -.012], [sd * .7, .02, .012], [sd * .8, -.075, -.02], [sd * .8, .08, .01], [sd * 1.0, -.085, -.015], [sd * 1.0, .085, .015], [sd * 1.08, -.03, -.01], [sd * 1.08, .04, .01], [sd * .9, 0, .03]], carbon ? RED : matte(0xe0b52c)); }, ANY);
});
const kayak = kayakKit('kayak', 'kayak', 'Kayak: a moulded touring hull with a rimmed cockpit, hatches, deck cords and a double paddle.', .36, .26, false);
const racer = kayakKit('kayak_racing', 'kayak_racing', 'Racing kayak: a needle of carbon fibre with a small rudder and wing paddles.', .27, .22, true);

const rowboat = kit('wood_rowboat', 'wood_rowboat_double', 'Wooden rowboat: lapped planks on ribs, floorboards, two thwarts, oars in their locks, crates in the bow.', {
  floor: .24, seats: { '0,0': { at: [-.5, -.24, -.5], drive: true }, '0,1': { at: [.5, -.24, -.5] } }, spots: { '2,0': [-.45, -2.02], '2,1': [.45, -2.02] },
}, (k) => {
  const w = curve([[-3.98, .03], [-3.6, .42], [-3, .86], [-2, 1.25], [-1, 1.38], [0, 1.34], [.95, 1.12]]), h = shape(w, curve([[-3.98, .3], [-3.6, .1], [-3, .04], [1, .05]]), curve([[-3.98, 1.0], [-3, .82], [-1, .68], [1, .74]]), 6), slot = k.slot;
  const cells = { '-1': [-1, 0, 1, 2], 0: [-1, 0, 1, 2], 1: [-1, 0, 1, 2], 2: [-1, 0, 1, 2], 3: [0, 1] };
  for (const [r, mys] of Object.entries(cells)) for (const my of mys) {
    const mx = +r, z0 = Math.max(-3.98, -(mx + 1)), z1 = Math.min(.95, -mx), x = [my === mys[0] ? -INF : my - 1, my === mys.at(-1) ? INF : my], outer = Math.abs(x[0]) === INF || x[1] === INF, s = my < 1 ? -1 : 1;
    slot('hull', mx, my)('hull', HULLS, (q) => {
      hullPiece(q, h, x, [z0, z1], COAT, { inner: PALE, rail: OAK, railR: .03, ribs: outer ? 2 : 0 });
      if (outer) for (const t of [.35, .68]) q.tube('lap', [0, .5, 1].map((i) => { const z = lerp(z0, z1, i), u = t ** (1 / 6), v = h.at(s * u, z); return [v.x + s * .008, v.y, v.z]; }), .012, COAT, { n: 4 });
      if (mx === -1) { const c = [], a = Math.max(-1, x[0] / w(.95)), b = Math.min(1, x[1] / w(.95)); for (let i = 0; i <= 6; i++) { const u = lerp(a, b, i / 6), v = h.at(u, .95); c.push(v); } q.skin('transom', [c, c.map((v) => V(v.x, h.s(.95), .97))], V(0, 0, 1), OAK, { inner: OAK, thick: .04 }); }
      if (mx === 3 && my === 0) q.tube('stem', [[0, .06, -3.55], [0, .3, -3.97], [0, 1.06, -3.99]], .032, OAK, { n: 5 });
      if (!outer || mx === 3) q.box('keel', [s * .03 - .03, .0, z0 + (mx === 3 ? .45 : 0), s * .03 + .03, .06, z1], OAK);
    }, { bend: .03 });
    slot('frame', mx, my)('boards', FRAME_IDS, (q) => { const lim = room(h, .24, z0 + (mx === 3 ? .4 : 0), z1), a = Math.max(-lim, Math.max(x[0], -INF)), b = Math.min(lim, x[1]); if (b > a + .05) planksX(q, [a, b, z0 + (mx === 3 ? .4 : 0), z1 - (mx === -1 ? .06 : 0)], .24, mx === 3 ? 3 : 5); if (mx === 3) { const zz = -3.45; q.hull('breasthook', [[0, h.s(-3.95), -3.95], [s * w(zz) * .98, h.s(zz), zz], [0, h.s(zz), zz], [0, h.s(-3.95) - .04, -3.95], [s * w(zz) * .98, h.s(zz) - .04, zz], [0, h.s(zz) - .04, zz]], OAK); } });
  }
  for (const [mx, z] of [[0, -.5]]) for (const my of [0, 1]) { const s = my ? 1 : -1; slot('seat', mx, my)('thwart', DECKSEAT, (q) => { q.box('thwart', [0, .5, z - .16, s * (w(z) - .05), .54, z + .16], PALE, .008); q.box('cushion', [s * .22, .54, z - .14, s * .8, .57, z + .14], cloth(0x4d6b78), .01); q.box('post', [s * .06 - .04, .24, z - .03, s * .06 + .04, .5, z + .03], OAK); }); }
  slot('oars', 0, 0)('oars', 'hand_paddles', (q) => { for (const s of [-1, 1]) { const x = w(-1.15); q.tube('lock', [[s * x, .68, -1.15], [s * x, .78, -1.15]], .02, BRASS, METAL); q.tube('fork', [[s * x, .82, -1.2], [s * x, .77, -1.15], [s * x, .82, -1.1]], .012, BRASS, METAL); oar(q, [s * .42, .86, -.95], [s * 2.05, .62, -1.75], PALE, { blade: .5, w: .08 }); } }, ANY);
});

const motorboat = kit('motor_boat', 'boat_motor_single', 'Motor boat: a flared runabout with a decked bow, a wraparound screen, one helm seat and an outboard on the transom.', {
  floor: .24, spots: { '1,1': [.5, -1.5] }, skip: ['alternator_bicycle'], seats: { '3,1': { at: [.5, -.27, -3.32], drive: true } },
}, (k) => {
  const w = curve([[-4.98, .03], [-4.6, .5], [-4, .86], [-3, 1.12], [-1, 1.2], [-.02, 1.12]]), h = shape(w, curve([[-4.98, .42], [-4.5, .16], [-4, .06], [-3, .03], [0, .03]]), curve([[-4.98, 1.0], [-3, .9], [0, .8]]), 4.5, 0), slot = round0(k, .5, 0), N = (z) => h.s(z);
  for (const mx of [0, 1, 2, 3, 4]) for (const my of mx === 4 ? [1] : [0, 1, 2]) {
    const z0 = Math.max(-4.98, -(mx + 1)), z1 = Math.min(-.02, -mx), u = my - 1, x = mx === 4 ? [-INF, INF] : u < 0 ? [-INF, -.5] : u > 0 ? [.5, INF] : [-.5, .5];
    slot('hull', mx, my)('hull', HULLS, (q) => {
      hullPiece(q, h, x, [z0, z1], COAT, { inner: WHITE, rail: RUBBER, railR: .032 });
      if (u || mx === 4) for (const s of mx === 4 ? [-1, 1] : [u]) { q.tube('spray-rail', [0, .33, .66, 1].map((i) => { const z = lerp(z0, z1, i), v = h.at(s * .955, z); return [v.x + s * .01, v.y, v.z]; }), .018, WHITE, { n: 4 }); q.skin('stripe', [.985, .995].map((t) => [0, .33, .66, 1].map((i) => { const z = lerp(z0, z1, i), v = h.at(s * t, z); return V(v.x + s * .012, v.y, z); })), V(s, 0, 0), WHITE, { inner: null }); }
      if (mx === 0) { const a = Math.max(-1, x[0] / w(-.02)), b = Math.min(1, x[1] / w(-.02)), c = Array.from({ length: 7 }, (_, i) => h.at(lerp(a, b, i / 6), -.02)); q.skin('transom', [c, c.map((v) => V(v.x, .8 - (u ? 0 : .1), 0))], V(0, 0, 1), COAT, { inner: WHITE, thick: .05 }); }
    }, { bend: .03 });
    slot('frame', mx, my)('deck', FRAME_IDS, (q) => {
      if (mx === 4) { const row = (z) => [-1, -.6, 0, .6, 1].map((t) => V(t * w(z), N(z) + .07 * (1 - t * t), z)); q.skin('foredeck', [-4.96, -4.7, -4.4, -4.1, -3.9].map(row), V(0, 1, 0), WHITE, { inner: LINER, thick: .02 }); q.box('cleat', [-.08, N(-4.6) + .09, -4.62, .08, N(-4.6) + .12, -4.58], CHROME, 0, METAL); q.both((b) => { b.tube('rail', [[.25, N(-4.8) + .02, -4.75], [.3, N(-4.7) + .18, -4.65], [.78, N(-4.1) + .16, -4.12], [.86, N(-4) + .0, -4.0]], .012, CHROME, METAL); b.box('light', [.1, N(-4.85) + .07, -4.88, .16, N(-4.85) + .11, -4.82], b.flip ? RED : matte(0x3f8f5a)); }); return; }
      const lim = room(h, .24, z0, z1), a = Math.max(-lim, x[0]), b = Math.min(lim, x[1]); q.box('floor', [a, .21, z0, b, .24, z1], grain(0x8f9498, .35, .06));
      if (u) { q.skin('coaming', [z0, z1].map((z) => [V(u * w(z), N(z) + .01, z), V(u * (w(z) - .2), N(z) + .03, z), V(u * (w(z) - .22), N(z) - .16, z)]), V(-u * .2, 1, 0), WHITE, { inner: null }); q.skin('lining', [z0, z1].map((z) => [V(u * (w(z) - .22), N(z) - .16, z), V(u * room(h, .24, z, z, 0), .24, z)]), V(-u, .2, 0), LINER, { inner: null }); }
      if (mx === 3 && !u) q.hull('bulkhead', [[-.44, .24], [.44, .24], [-.5, .8], [.5, .8]].flatMap(([a2, y]) => [[a2, y, -3.99], [a2, y, -3.95]]), WHITE);
      if (mx === 3 && u) q.hull('bulkhead', [[.44, .24], [.5, .24], [.5, .82], [.74, .82], [.68, .4]].flatMap(([a2, y]) => [[u * a2, y, -3.99], [u * a2, y, -3.95]]), WHITE);
    }, { bend: .025 });
  }
  slot('screen', 4, 1)('screen', 'windshield reinforced_windshield', (q) => { const y = N(-4) + .05, lo = [[-.98, y - .03, -3.55], [-.7, y, -4.0], [-.25, y + .05, -4.14], [.25, y + .05, -4.14], [.7, y, -4.0], [.98, y - .03, -3.55]], hi = lo.map(([x, yy, z]) => [x * .92, yy + .34, z + .2]); for (let i = 0; i < 5; i++) q.glass('pane', [lo[i], hi[i], hi[i + 1], lo[i + 1]], [(lo[i][0] + lo[i + 1][0]) / 2, .4, -.8]); q.tube('rim', hi, .013, CHROME, METAL); q.tube('foot', lo, .015, CHROME, METAL); for (let i = 1; i < 5; i++) q.tube('pillar', [lo[i], hi[i]], .01, CHROME, METAL); });
  slot('seat', 3, 1)('helm', 'seat seat_leather', (q) => { q.cyl('pedestal', 'y', [0, .33, -3.3], .07, .2, 10, CHROME, METAL); q.box('cushion', [-.27, .42, -3.55, .27, .52, -3.06], WHITE, .035); q.sub([0, .5, -3.12], [.16, 0, 0]).box('back', [-.26, 0, 0, .26, .48, .1], WHITE, .035); q.sub([0, .5, -3.12], [.16, 0, 0]).box('stripe', [-.2, .1, -.008, .2, .16, .01], COAT); });
  slot('dash', 3, 1)('dash', 'dashboard', (q) => { q.hull('console', [[-.42, .74, -3.96], [.42, .74, -3.96], [-.42, 1.02, -3.94], [.42, 1.02, -3.94], [-.4, .98, -3.74], [.4, .98, -3.74], [-.4, .8, -3.72], [.4, .8, -3.72]], WHITE); for (const x of [-.22, 0, .22]) { q.cyl('dial', 'z', [x, .9, -3.73], .055, .02, 12, CHROME, METAL); q.cyl('face', 'z', [x, .9, -3.719], .046, .004, 12, BLACK); } });
  steer(k, 3, 1, [.5, .8, -3.62], .5, [.5, .74, -3.8], (q) => { q.box('throttle', [1.0, .72, -3.6, 1.08, .86, -3.45], BLACK, .01); q.tube('lever', [[1.04, .84, -3.52], [1.0, 1.02, -3.6]], .014, CHROME, METAL); });
  slot('tank', 2, 1)('tank', 'tank tank_small tank_medium tank_little', (q) => { q.box('tank', [-.4, .24, -2.8, .4, .48, -2.25], RED, .03); q.cyl('cap', 'y', [0, .5, -2.52], .05, .04, 12, BLACK); q.tube('hose', [[.3, .46, -2.3], [.42, .3, -1.6], [.42, .3, -.4], [.1, .6, -.1]], .014, BLACK, { n: 5 }); });
  slot('trunk', 1, 1)('locker', 'trunk box', (q) => { q.box('locker', [-.46, .24, -1.85, .46, .62, -1.2], WHITE, .02); });
  k.slot('lid', 1, 1, { at: [.5, .62, -1.2], swing: ['x', 1.1] })('lid', 'trunk', (q0) => { const q = q0.sub([.5, 0, 0]); q.box('lid', [-.47, .62, -1.87, .47, .67, -1.18], COAT, .02); q.box('pad', [-.42, .67, -1.82, .42, .7, -1.24], WHITE, .012); });
  slot('engine', 0, 1)('outboard', ['engine_1cyl*', 'engine_vtwin', 'engine_inline4', 'engine_v6', 'engine_electric*'], (q) => { body(q, 'cowl', [[-.02, .1, .92, 1.18], [.06, .2, .84, 1.32], [.34, .2, .84, 1.34], [.44, .12, .88, 1.24]], BLACK, { e: .6 }); body(q, 'band', [[.0, .185, .93, .99], [.38, .2, .93, .99]], WHITE, { e: .5 }); q.hull('leg', [[-.05, .2, .1], [.05, .2, .1], [-.05, .2, .34], [.05, .2, .34], [-.08, .86, .08], [.08, .86, .08], [-.08, .86, .36], [.08, .86, .36]], GUN); q.box('plate', [-.12, .3, .06, .12, .325, .48], GUN); body(q, 'gearcase', [[.04, .02, .12, .16], [.12, .06, .08, .2], [.4, .05, .09, .19], [.46, .02, .12, .16]], GUN); q.hull('skeg', [[-.01, .02, .2], [.01, .02, .2], [-.012, .12, .14], [.012, .12, .14], [-.012, .12, .4], [.012, .12, .4]], GUN); for (let i = 0; i < 3; i++) q.sub([0, .14, .48], [0, 0, i * TAU / 3]).hull('blade', [[-.02, .03, -.02], [.02, .03, .02], [-.06, .12, -.03], [.06, .12, .03], [0, .14, .0]], BRASS, METAL); q.cyl('nose', 'z', [0, .14, .5], .035, .08, 8, BRASS, METAL); q.box('clamp', [-.14, .58, -.1, .14, .84, .1], GUN); q.tube('tiller', [[0, .92, 0], [.05, .98, -.4]], .02, BLACK); }, ANY);
  slot('battery', 0, 1)('battery', 'battery_motorbike battery_motorbike_small battery_car', (q) => { q.box('case', [-.45, .24, -.42, -.18, .46, -.18], BLACK, .012); q.box('top', [-.44, .46, -.41, -.19, .475, -.19], RED); }, ANY);
});

// The cruiser: seven tiles of beam, a cabin over the forward two thirds.
const cruiser = kit('cabin_cruiser', 'cabin_cruiser_wood', 'Wooden cabin cruiser: a painted planked hull with varnished rails, a mahogany cabin with big windows, a foredeck berth and an open cockpit.', { floor: .55, top: 2.75 }, (k) => {
  const FY = .55, w = curve([[-8.97, .05], [-8.6, .85], [-8, 1.55], [-7, 2.48], [-6, 3.0], [-5, 3.22], [-2, 3.3], [1.95, 3.0]]), h = shape(w, curve([[-8.97, .75], [-8.4, .3], [-7.5, .08], [-6, .03], [2, .04]]), curve([[-8.97, 1.75], [-7, 1.5], [-4, 1.3], [2, 1.22]]), 6, 0), slot = round0(k, 1.5, 0), RY = 2.72;
  const rows = {}; for (let mx = -2; mx <= 5; mx++) rows[mx] = [-1, 5]; rows[6] = [-1, 5]; rows[7] = [0, 4]; rows[8] = [1, 3];
  const S = (z) => h.s(z), cabin = (z) => Math.min(w(z) - .16, 3.02);
  for (const [r, [m0, m1]] of Object.entries(rows)) for (let my = m0; my <= m1; my++) {
    const mx = +r, u = my - 2, z0 = Math.max(-8.97, -(mx + 1)), z1 = Math.min(1.95, -mx), x = [my === m0 ? -INF : u - .5, my === m1 ? INF : u + .5], side = my === m0 ? -1 : my === m1 ? 1 : 0;
    const inside = (z, m = cabin(z)) => [Math.max(-m, x[0]), Math.min(m, x[1])];
    slot('hull', mx, my)('hull', HULLS, (q) => {
      hullPiece(q, h, x, [z0, z1], COAT, { inner: DARK, rail: MAHOGANY, railR: .045, n: mx > 5 ? 4 : 2 });
      if (side) { for (const t of [.3, .6, .85]) q.tube('strake', [0, .5, 1].map((i) => { const z = lerp(z0, z1, i), v = h.at(side * t ** (1 / 6), z); return [v.x + side * .006, v.y, v.z]; }), t === .85 ? .022 : .01, t === .85 ? WHITE : COAT, { n: 4 }); }
      if (mx === -2) { const c = Array.from({ length: 5 }, (_, i) => h.at(Math.max(-1, Math.min(1, lerp(Math.max(-1, x[0] / w(1.95)), Math.min(1, x[1] / w(1.95)), i / 4))), 1.95)); q.skin('transom', [c, c.map((v) => V(v.x, S(1.95), 1.97))], V(0, 0, 1), MAHOGANY, { inner: DARK, thick: .05 }); if (!u) { q.box('rudder', [-.03, .05, 1.97, .03, .8, 2.2], DARK); } }
      if (mx === 8 && !u) q.tube('stem', [[0, .3, -8.42], [0, .78, -8.96], [0, 1.85, -9.0]], .045, MAHOGANY, { n: 5 });
      if (!u && mx < 7) q.box('keel', [-.06, .0, z0, .06, .08, z1], DARK);
    }, { bend: .03 });
    slot('frame', mx, my)('sole', FRAME_IDS, (q) => {
      const lim = room(h, FY, z0, z1), [a, b] = [Math.max(-lim, x[0]), Math.min(lim, x[1])]; if (b > a + .04 && mx < 8) for (let i = 0; i < 4; i++) q.box('plank', [lerp(a, b, i / 4) + .004, FY - .03, z0, lerp(a, b, (i + 1) / 4) - .004, FY, z1], i % 2 ? PALE : OAK);
      if (side || mx === 8) { // the side deck between the cabin and the gunwale
        for (const s of side ? [side] : []) q.skin('side-deck', [z0, (z0 + z1) / 2, z1].map((z) => [V(s * w(z), S(z), z), V(s * (mx < 1 ? w(z) - .2 : cabin(z) * (mx > 6 ? .55 : 1)), S(z) + .04, z)]), V(0, 1, 0), OAK, { inner: DARK, thick: .03 });
        if (mx === 8) q.skin('foredeck', [z0, (z0 + z1) / 2, z1].map((z) => { const [a2, b2] = [Math.max(-w(z), x[0]), Math.min(w(z), x[1])]; return [V(Math.min(a2, w(z)), S(z), z), V(Math.min(Math.max(b2, -w(z)), w(z)), S(z), z)]; }), V(0, 1, 0), OAK, { inner: DARK, thick: .03 });
      }
      if (mx === 8 && !u) { q.box('bitt', [-.05, S(-8.6), -8.65, .05, S(-8.6) + .25, -8.55], MAHOGANY, .01); q.tube('anchor', [[0, S(-8.8) + .06, -8.3], [0, S(-8.8) + .06, -8.9]], .025, IRON); q.tube('fluke', [[-.2, S(-8.8) + .06, -8.72], [0, S(-8.8) + .06, -8.92], [.2, S(-8.8) + .06, -8.72]], .025, IRON); }
    }, { bend: .025 });
    // The cabin: panels to the sill are the boards; glass and roof belong to the roof above them.
    const roofed = mx >= 1, front = mx === 8 || (mx === 7 && side) || (mx === 6 && side), SILL = 1.72;
    const wallLine = (z) => (mx === 8 ? 1.05 : mx === 7 ? lerp(1.62, 2.2, (z + 8)) : mx === 6 ? lerp(2.2, 2.8, z + 7) : cabin(z));
    const ZF = -8.35;
    const lower = (q) => {
      if (side && mx < 8) q.skin('coach', [S(z0) - .05, SILL].map((y) => [z0, z1].map((z) => V(side * (roofed ? wallLine(z) : w(z) - .2), roofed ? y : y === SILL ? S(z) + .28 : y, z))), V(side, 0, mx > 5 ? -.8 : 0), MAHOGANY, { inner: PALE, thick: .04 });
      if (mx === 8) { const a = side < 0 ? -1.62 : u - .5, b = side > 0 ? 1.62 : u + .5, z = (t) => (Math.abs(t) > .6 ? -8 : ZF); q.skin('coach-front', [S(-8) - .02, SILL].map((y) => [a, b].map((t) => V(t, y, z(t)))), V(0, 0, -1), MAHOGANY, { inner: PALE, thick: .04 }); }
      if (mx === -2) q.box('taffrail', [Math.max(x[0], -w(1.9) + .2), S(1.9), 1.72, Math.min(x[1], w(1.9) - .2), S(1.9) + .28, 1.77], MAHOGANY);
      if (!roofed && side) q.tube('cap', [z0, z1].map((z) => [side * (w(z) - .2), S(z) + .29, z]), .03, OAK, { n: 5 });
    };
    if (side || mx === 8 || mx === -2) slot('wall', mx, my)('coach', 'woodhalfboard woodboard halfboard hdhalfboard board clothboard', lower);
    if ((mx === -1 && side) || (mx === -2 && !u)) { const at = side ? [side * (w(-z1) - .2), 0, z0 + .06] : [-.44, 0, 1.75]; k.slot('door', mx, my, { at: [1.5 + at[0], 0, at[2]], swing: ['y', side ? side * 1.2 : 1.2] })('gate', 'door_wood door_wood_opaque door door_opaque', (q0) => { const q = q0.sub([1.5, 0, 0]); if (side) q.box('gate', [side * (w(.5) - .22), S(.5) + .02, z0 + .06, side * (w(.5) - .18), S(.5) + .3, z1 - .06], OAK); else { q.box('gate', [-.44, FY, 1.72, .44, S(1.9) + .28, 1.76], OAK); q.box('latch', [.3, 1.2, 1.76, .4, 1.25, 1.79], BRASS, 0, METAL); } }); }
    if (roofed) {
      const extra = mx === 5 && my === -1; // CDDA leaves the tile beside the bow bed without a roof
      slot('roof', mx, my)('coachroof', 'roof_wood roof hdroof roof_cloth', (q) => {
        const piece = (za, zb, rows2) => { const e = (z) => (z <= -8 ? 1.7 : z <= -7 ? lerp(1.7, 2.3, z + 8) : z <= -6 ? lerp(2.3, 2.9, z + 7) : 3.12), pts = (z) => { const a = Math.max(-e(z), x[0]), b = Math.min(e(z), x[1]); return [0, .5, 1].map((t) => { const xx = lerp(a, b, t); return V(xx, RY + .02 - .09 * (xx / 3.1) ** 2, z); }); }; q.skin('roof', [pts(za), pts(zb)], V(0, 1, 0), WHITE, { inner: PALE, thick: .05 }); };
        const zf = mx === 8 ? -8.5 : z0, zb = mx === 1 ? z1 + .25 : z1; piece(zf, zb); if (extra) piece(z0 - 1, z0);
        const glazing = (zz0, zz1, ln) => { const P = (z, y) => [side * (ln(z) - (y > 2 ? .06 : 0)), y, z], o = V(side, 0, 0); q.glass('window', [P(zz0 + .07, SILL + .05), P(zz0 + .07, RY - .2), P(zz1 - .07, RY - .2), P(zz1 - .07, SILL + .05)], [side, 0, 0]); for (const z of [zz0 + .035, zz1 - .035]) q.tube('post', [P(z, SILL), P(z, RY - .06)], .04, MAHOGANY, { n: 4 }); for (const y of [SILL + .025, RY - .15]) q.tube('rail', [P(zz0, y), P(zz1, y)], .035, MAHOGANY, { n: 4 }); };
        if (side && mx < 8) { glazing(z0, z1, wallLine); if (extra) glazing(z0 - 1, z0, (z) => lerp(2.2, 2.8, z + 7)); q.tube('grab', [[side * 2.6, RY + .02, z0 + .15], [side * 2.6, RY + .1, z0 + .2], [side * 2.6, RY + .1, z1 - .2], [side * 2.6, RY + .02, z1 - .15]].map(([a, b, c]) => [a * (mx > 5 ? .72 : 1), b, c]), .018, OAK); }
        if (mx === 8) { const a = side < 0 ? -1.6 : u - .5, b = side > 0 ? 1.6 : u + .5, z = (t) => (Math.abs(t) > .6 ? -8 : ZF); const c = [[a, SILL + .05], [a, RY - .12], [b, RY - .12], [b, SILL + .05]].map(([t, y]) => [t * .97, y, z(t) + (y > 2 ? .1 : 0)]); q.glass('window', c, [0, .2, -1]); q.tube('post', [c[0], c[1]], .04, MAHOGANY, { n: 4 }); q.tube('post', [c[3], c[2]], .04, MAHOGANY, { n: 4 }); }
        if (mx === 4 && !u) { q.cyl('mast', 'y', [0, RY + .55, -4.5], .04, 1.1, 8, OAK); q.tube('spreader', [[-.5, RY + .8, -4.5], [.5, RY + .8, -4.5]], .022, OAK); q.box('lantern', [-.05, RY + 1.08, -4.55, .05, RY + 1.2, -4.45], LAMP, .01); }
        if (mx === 3 && u === 1) q.lathe('vent', 'y', [0.9, RY, -3.5], [[0, .06], [.12, .06], [.2, .12], [.28, .1], [.3, 0]], 10, WHITE);
      });
    }
    if (mx === 1 && !side) { // the bulkhead between cabin and cockpit
      const P = (y) => [[u - .5, y], [u + .5, y]], frame = (q) => { q.box('jamb', [u - .5, FY, -1.05, u - .44, RY - .08, -1], MAHOGANY); q.box('jamb', [u + .44, FY, -1.05, u + .5, RY - .08, -1], MAHOGANY); q.box('head', [u - .5, RY - .18, -1.05, u + .5, RY - .08, -1], MAHOGANY); };
      if (u) { const lk = slot('bulkhead', mx, my); lk('frame', 'windshield reinforced_windshield woodboard board woodhalfboard', (q) => { frame(q); q.box('panel', [u - .46, FY, -1.045, u + .46, 1.45, -1.005], MAHOGANY); q.box('field', [u - .36, .7, -1.0, u + .36, 1.32, -.99], OAK); }); lk('glass', 'windshield reinforced_windshield', (q) => q.glass('pane', [[u - .44, 1.45, -1.02], [u - .44, RY - .18, -1.02], [u + .44, RY - .18, -1.02], [u + .44, 1.45, -1.02]], [0, 0, 1])); lk('panel', 'woodboard board', (q) => q.box('panel', [u - .44, 1.45, -1.04, u + .44, RY - .18, -1.0], OAK)); }
      else { slot('doorway', mx, my)('frame', FRAME_IDS, frame, ANY); for (const open of [false, true]) slot('door', mx, my)('slider', 'door_sliding door_wood door door_wood_opaque', (q) => { const d = open ? .82 : 0; q.box('leaf', [-.44 + d, FY + .02, -1.09, .44 + d, 1.4, -1.055], MAHOGANY); for (const xx of [-.44, .36]) q.box('stile', [xx + d, 1.4, -1.09, xx + d + .08, RY - .2, -1.055], MAHOGANY); q.glass('pane', [[-.36 + d, 1.4, -1.07], [-.36 + d, RY - .2, -1.07], [.36 + d, RY - .2, -1.07], [.36 + d, 1.4, -1.07]], [0, 0, 1]); q.box('pull', [-.4 + d, 1.3, -1.05, -.36 + d, 1.55, -1.03], BRASS, 0, METAL); }, { open }); }
    }
  }
  // Boards CDDA puts inside the bow stand under the side decks: nothing to see of them.
  for (const [mx, my] of [[6, 0], [6, 4], [7, 1], [7, 3]]) slot('wall', mx, my)('inner', 'woodhalfboard halfboard', () => {}, ANY);
  const bt = slot('bed', 7, 2); bt('berth', 'bed', (q) => { q.box('berth', [-1.1, FY, -8.1, 1.1, FY + .32, -7.02], MAHOGANY); q.box('mattress', [-1.06, FY + .32, -8.06, 1.06, FY + .46, -7.06], WHITE, .03); for (const x of [-.5, .5]) q.box('pillow', [x - .32, FY + .46, -8.02, x + .32, FY + .57, -7.72], WHITE, .04); q.box('blanket', [-1.07, FY + .4, -7.6, 1.07, FY + .475, -7.05], cloth(0x4d6b78), .01); });
});

const RUB = grain(0x4f5a63, .3, .05);
const dinghy = kit('inflatable_boat', 'inflatable_boat', 'Inflatable boat: fat tubes in a U with an upturned bow, a slatted floor, a bench and two oars.', { floor: .14, seats: { '0,0': { at: [-.2, -.33, -.62], drive: true } } }, (k) => {
  // The tube's path, half of it: stern, side, round the bow.
  const path = [[.7, .3, .06], [.72, .3, -.5], [.74, .3, -1.0], [.72, .32, -1.42], [.55, .37, -1.78], [.28, .42, -1.94], [0, .43, -1.98]], r = .215;
  for (const mx of [0, 1]) for (const my of [0, 1]) {
    const s = my ? 1 : -1, M = (q) => (my ? q : q.sub([0, 0, 0], [0, 0, 0], [-1, 1, 1]));
    k.slot('tube', mx, my)('tube', 'inflatable_airbag', (q0) => { const q = M(q0), pts = mx ? path.slice(2) : path.slice(0, 3); q.tube('tube', mx ? pts : [[.68, .3, .13], ...pts], mx ? r : [.05, .19, r, r], q.broken ? RUB : COAT, { n: 10, caps: !mx }); q.tube('strake', pts.map(([x, y, z]) => [x + (z > -1.5 ? r : r * .75) * (x > .1 ? 1 : 0), y, z - (x < .6 ? r * .75 : 0)]), .025, BLACK, { n: 4 }); q.tube('rope', pts.flatMap(([x, y, z], i) => [[x + .1, y + r * .9, z], ...(i < pts.length - 1 ? [[(x + pts[i + 1][0]) / 2 + .16, y + r * .62, (z + pts[i + 1][2]) / 2]] : [])]), .01, WHITE, { n: 4 }); if (mx) q.box('valve', [.6, .51, -1.2, .68, .53, -1.12], BLACK); }, { bend: .07 });
    k.slot('floor', mx, my)('floor', 'inflatable_section', (q0) => { const q = M(q0); if (mx) q.hull('floor', [.09, .14].flatMap((y) => [[0, y, -1], [.62, y, -1], [.62, y, -1.4], [.42, y, -1.75], [0, y, -1.85]]), RUB); else { q.box('floor', [0, .09, -1, .62, .14, 0], RUB); q.box('transom', [0, .1, -.06, .55, .52, 0], PALE); } for (let i = 0; i < 4; i++) q.box('slat', [.04 + i * .14, .14, mx ? -1.6 : -.96, .14 + i * .14, .155, mx ? -1 : -.08], i % 2 ? PALE : OAK); }, { bend: .02 });
  }
  k.slot('seat', 0, 0)('thwart', 'folding_seat seat', (q) => { q.box('bench', [-.56, .4, -.76, .56, .44, -.46], PALE, .008); q.box('pad', [-.44, .44, -.74, .05, .47, -.48], BLACK, .01); });
  k.slot('oars', 0, 0)('oars', 'hand_paddles', (q) => { for (const s of [-1, 1]) { q.cyl('lock', 'y', [s * .74, .55, -.95], .05, .08, 10, BLACK); oar(q, [s * .2, .68, -.72], [s * 1.5, .38, -1.5], INOX, { blade: .38, w: .075 }); } }, ANY);
});

const raft = kit('raft', 'raft', 'Raft: logs lashed side by side, a plank deck, box seats and a pole with a paddle blade.', { floor: .3, seats: { '0,0': { at: [-.5, -.2, -.42], drive: true }, '0,1': { at: [.5, -.2, -.42] }, '1,0': { at: [-.5, -.2, -1.42] }, '1,1': { at: [.5, -.2, -1.42] } } }, (k) => {
  for (const mx of [0, 1]) for (const my of [0, 1]) {
    const s = my ? 1 : -1, z0 = -(mx + 1), z1 = -mx, a = my - 1;
    k.slot('logs', mx, my)('logs', HULLS, (q) => { for (let i = 0; i < 4; i++) { const x = a + .125 + i * .25, d = [.07, 0, .1, .03][(i + my) % 4], e0 = mx ? z0 - d : z0, e1 = mx ? z1 : z1 + d; q.tube('log', [[x, .12, e0], [x, .12, e1]], .118, i % 2 ? DARK : OAK, { n: 8, caps: false }); const end = mx ? e0 : e1; q.cyl('cut', 'z', [x, .12, end], .117, .012, 8, PALE); } }, { bend: .025 });
    k.slot('deck', mx, my)('deck', FRAME_IDS, (q) => { for (const z of [z0 + .2, z1 - .2]) { q.tube('cross', [[a, .25, z], [a + 1, .25, z]], .04, DARK, { n: 6 }); for (let i = 0; i < 4; i++) { const x = a + i * .25 + .125; q.tube('lashing', [[x - .1, .16, z - .06], [x, .3, z - .05], [x + .1, .16, z - .05]], .014, ROPE, { n: 4 }); q.tube('lashing', [[x - .1, .16, z + .06], [x, .3, z + .05], [x + .1, .16, z + .05]], .014, ROPE, { n: 4 }); } } for (let i = 0; i < 4; i++) q.box('plank', [a + .02, .285, z0 + i * .25 + .015, a + .98, .305, z0 + i * .25 + .225], i % 2 ? PALE : OAK); });
    k.slot('seat', mx, my)('box', DECKSEAT, (q) => { const x = s * .5, z = z0 + .58; for (let i = 0; i < 3; i++) q.box('slat', [x - .27, .31 + i * .085, z - .22, x + .27, .38 + i * .085, z + .22], i % 2 ? OAK : PALE); q.box('lid', [x - .29, .56, z - .24, x + .29, .585, z + .24], OAK); q.box('cushion', [x - .25, .585, z - .2, x + .25, .625, z + .2], cloth([0x7d6a55, 0x55613f, 0x4d6b78, 0x7d2f34][mx * 2 + my]), .012); });
  }
  k.slot('paddle', 0, 0)('paddle', 'hand_paddles', (q) => { oar(q, [-.93, .42, -.1], [-.93, .4, -1.9], PALE, { blade: .4, w: .08 }); }, ANY);
});

const ski = kit('jetski', 'jetski jetski_electric', 'Jet ski: a pointed sit-on hull, a long saddle, handlebars on a hooded console, a rubber bumper.', { seats: { '1,0': { at: [-.5, .8 - .78, -.72], drive: true } }, skip: ['vehicle_alarm', 'alternator_motorbike', 'engine_vtwin', 'engine_electric'] }, (k) => {
  const slot = round0(k, -.5, 0), w = curve([[-2.36, .04], [-2.1, .3], [-1.6, .46], [-1, .5], [.32, .44]]), h = shape(w, curve([[-2.36, .4], [-2.0, .16], [-1.4, .05], [.32, .06]]), curve([[-2.36, .56], [-1.4, .44], [.32, .4]]), 3.4), S = (z) => h.s(z);
  // The top: a raised spine under the saddle and console, footwells beside it.
  const spine = curve([[-2.3, .03], [-2.0, .22], [-1.6, .3], [-1.2, .22], [-.4, .19], [.2, .16]]), top = curve([[-2.3, .58], [-2.0, .74], [-1.65, .88], [-1.3, .84], [-.9, .68], [-.3, .7], [.25, .6]]);
  for (const [mx, z0, z1] of [[1, -2.34, -1], [0, -1, .32]]) {
    const zs = Array.from({ length: 6 }, (_, i) => lerp(z0, z1, i / 5));
    slot('hull', mx, 0)('hull', HULLS, (q) => { hullPiece(q, h, [-INF, INF], [z0, z1], WHITE, { inner: BLACK, rail: BLACK, railR: .034, n: 5 }); if (!mx) { q.skin('transom', [US.map((u) => h.at(u, .32)), US.map((u) => V(u * w(.32), S(.32), .33))], V(0, 0, 1), WHITE, { inner: BLACK, thick: .02 }); q.lathe('nozzle', 'z', [0, .18, .3], [[0, .11], [.12, .075], [.12, .055], [.02, .05]], 12, GUN, METAL); } }, { bend: .03 });
    slot('frame', mx, 0)('deck', FRAME_IDS, (q) => { q.both((b) => { b.skin('deck', zs.map((z) => { const sp = Math.min(spine(z), w(z) * .9), wz = w(z), foot = z > -1.35 ? S(z) - .1 : lerp(S(z) - .1, S(z) + .05, Math.min(1, (-1.35 - z) / .4)); return [V(0, top(z), z), V(sp * .7, top(z) - .015, z), V(sp, top(z) - .12 * Math.min(1, sp / .15), z), V(sp + .03 * Math.min(1, sp / .1), foot, z), V(Math.max(sp + .04, wz * .82), foot, z), V(wz * .94, S(z) + .03, z), V(wz, S(z), z)]; }), (v) => V(v.x * .8, .8, v.z < -1.8 ? -.5 : 0), COAT, { inner: BLACK, thick: .012 }); if (!mx) for (let i = 0; i < 4; i++) b.box('grip', [.26, S(-.8) - .098, -.95 + i * .28, .38, S(-.8) - .085, -.8 + i * .28], BLACK); else { b.hull('flash', [[.2, .81, -1.75], [.31, .72, -1.5], [.24, .83, -1.45], [.29, .7, -1.8], [.33, .78, -1.62]], WHITE); b.box('intake', [.12, top(-2.05) - .06, -2.08, .2, top(-2.05) - .01, -1.98], BLACK); } }); if (mx) { const c = q.sub([0, .86, -1.62], [-.35, 0, 0]); c.hull('console', [[-.17, 0, -.2], [.17, 0, -.2], [-.15, 0, .2], [.15, 0, .2], [-.12, .16, -.05], [.12, .16, -.05], [-.13, .13, .15], [.13, .13, .15]], BLACK); q.box('display', [-.07, 1.03, -1.5, .07, 1.05, -1.38], GUN); } else { q.tube('grab', [[-.16, .58, .2], [-.15, .7, .3], [.15, .7, .3], [.16, .58, .2]], .016, BLACK); } }, { bend: .03 });
  }
  slot('bars', 1, 0)('bars', 'controls', (q) => { q.tube('post', [[0, .94, -1.55], [0, 1.08, -1.42]], .035, BLACK); bars(q, [0, 1.08, -1.42], .32, { rise: .04, sweep: .12, r: .015, grip: .022, paint: BLACK }); q.box('pad', [-.09, 1.06, -1.46, .09, 1.12, -1.38], COAT, .015); q.both((b) => { b.tube('mirror-arm', [[.2, .84, -1.72], [.38, .98, -1.66]], .012, BLACK); b.box('mirror', [.32, .95, -1.68, .46, 1.04, -1.64], COAT, .012); }); });
  slot('saddle', 1, 0)('saddle', 'seat saddle seat_leather', (q) => { body(q, 'seat', [[-1.32, .08, .82, .88], [-1.2, .15, .72, .86], [-.75, .17, .64, .82], [-.35, .18, .66, .86], [-.28, .17, .68, .92], [.1, .15, .64, .92], [.18, .08, .66, .86]], LEATHER, { e: .55 }); q.both((b) => b.tube('piping', [[.1, .855, -1.15], [.14, .81, -.75], [.145, .85, -.38], [.13, .915, -.2], [.12, .91, .1]], .008, RED, { n: 4 })); });
  slot('tank', 0, 0)('cap', 'tank_small tank_little tank', (q) => { q.cyl('filler', 'y', [.27, .39, -.1], .05, .04, 12, GUN, METAL); }, ANY);
  slot('battery', 0, 0)('badge', 'medium_storage_battery small_storage_battery battery_motorbike storage_battery', (q) => q.box('badge', [-.06, .87, -1.93, .06, .9, -1.85], matte(0x5fd0f0), .006), ANY);
});

const olive = grain(0x5c6148, .3, .08);
const dukw = kit('dukw', 'DUKW', 'DUKW: a boat-hulled army truck on six wheels, a decked bow with a surf board, a raked screen, a canvas cab and a long cargo well.', {
  floor: .62, top: 2.3, paints: { '*': 0x5d6347 }, spots: { '2,1': [.5, -2.4], '1,-1': [-1.35, -1.5], '1,3': [2.35, -1.5], '-1,-1': [-1.3, .5], '-1,3': [2.3, .5], '-5,0': [-.5, 4.3], '-5,1': [.5, 4.3], '-5,2': [1.5, 4.3] }, skip: ['muffler', 'tank'],
}, (k) => {
  const FY = .62, w = curve([[-3.25, 1.35], [-3, 1.75], [-2.4, 2.1], [-2, 2.16], [4.6, 2.16], [5.05, 2.0]]), h = shape(w, curve([[-3.25, 1.05], [-2.9, .72], [-2.3, .45], [-1.8, .36], [4.3, .36], [5.05, .56]]), curve([[-3.25, 1.42], [-2, 1.42], [5.05, 1.42]]), 9), slot = round0(k, .5, 0);
  const WZ = [[1, -1.5], [-3, 2.42], [-4, 3.52]], wells = WZ.map(([, z]) => z);
  for (let mx = -5; mx <= 2; mx++) for (let my = -1; my <= 3; my++) {
    const u = my - 1, s = Math.sign(u), z0 = mx === 2 ? -3.25 : -(mx + 1), z1 = mx === -5 ? 5.05 : -mx, side = Math.abs(u) === 2, x = side ? (s < 0 ? [-INF, -1.5] : [1.5, INF]) : [u - .5, u + .5], well = wells.find((z) => z > z0 - .01 && z < z1 + .01), a = side ? s * 1.5 : x[0], b = side ? s * 2.12 : x[1];
    slot('hull', mx, my)('hull', side && well !== undefined ? `${HULLS} frame hdframe` : HULLS, (q) => {
      if (side && well !== undefined) { // an arch over the wheel, its well inside
        const c = [well, .47], R = .6, a0 = .02, pts = arc(9, R, Math.PI + .02, -a0, c); q.extrude('side', 'x', [[z0, .62], ...pts.filter(([z]) => z >= z0 && z <= z1), [z1, .62], [z1, 1.42], [z0, 1.42]].filter((p, i, l) => !i || Math.hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1]) > .01), s * 2.1, s * 2.16, COAT);
        q.skin('well', pts.filter(([z]) => z >= z0 - .001 && z <= z1 + .001).map(([z, y]) => [V(s * 1.62, y, z), V(s * 2.12, y, z)]), (v) => V(0, c[1] - v.y, c[0] - v.z), TRIM, { inner: olive, thick: .02 }); q.box('well-side', [s * 1.6, .36, z0, s * 1.62, 1.0, z1], TRIM); q.tube('lip', pts.filter(([z]) => z >= z0 && z <= z1).map(([z, y]) => [s * 2.165, y, z]), .022, COAT, { n: 4 }); q.box('bottom', [s * 1.5, .36, z0, s * 1.62, .4, z1], COAT);
      } else { hullPiece(q, h, x, [z0, z1], COAT, { inner: olive, rail: null, n: mx === 2 || mx === -5 ? 5 : 1 }); }
      if (side) { q.tube('fender', [0, .5, 1].map((t) => { const z = lerp(z0, z1, t); return [s * (w(z) + .03), 1.2, z]; }), .05, RUBBER, { n: 6 }); }
      if (mx === 2 && !side) q.skin('bow', [[.98, 1.05], [.5, 1.2], [0, 1.42]].map(([t], i) => [x[0], x[1]].map((xx) => { const m = Math.max(-1, Math.min(1, xx / 1.35)); return V(m * 1.35, i === 2 ? 1.42 : h.y(m, -3.25) + (1.42 - h.y(m, -3.25)) * (i / 2), -3.25); })), V(0, 0, -1), COAT, { inner: olive });
      if (mx === -5) q.skin('stern', [0, 1].map((i) => [0, .4, .7, .85, 1].map((t) => side ? s * lerp(1.5, 2.0, t) : lerp(x[0], x[1], t)).map((xx) => { const m = Math.max(-1, Math.min(1, xx / 2.0)); return V(m * 2.0, i ? 1.42 : h.y(m, 5.05), 5.05); })), V(0, 0, 1), COAT, { inner: olive });
    }, { bend: .03 });
    slot('frame', mx, my)('floor', FRAME_IDS, (q) => { const za = mx === 2 ? -2.3 : z0, zb = mx === -5 ? 4.6 : z1, e = side ? s * (well === undefined ? room(h, FY, za, zb) : 1.6) : b; q.box('floor', [a, FY - .03, za, e, FY, zb], olive); if (side && mx < 2) q.box('side-deck', [s * 1.78, 1.38, z0, s * 2.16, 1.42, z1], COAT); if (side && mx < -1 && mx > -5) { q.box('coaming', [s * 1.76, 1.0, z0, s * 1.8, 1.42, z1], olive); } }, { bend: .02 });
    if (mx === 2) slot('deck', mx, my)('foredeck', 'halfboard hdhalfboard xlhalfboard board', (q) => { const lim = (z) => Math.min(2.16, w(z)), cl = (xx, z) => Math.max(-lim(z), Math.min(lim(z), xx)), zs = [-3.25, -2.9, -2.4, -2], e = [side && s < 0 ? -INF : x[0], side && s > 0 ? INF : x[1]]; q.skin('deck', zs.map((z) => [0, .5, 1].map((t) => { const xx = lerp(cl(e[0], z), cl(e[1], z), t); return V(xx, 1.42 + .12 * (1 - (xx / 2.2) ** 2) * Math.min(1, (z + 3.25) / .5), z); })), V(0, 1, 0), COAT, { inner: olive }); if (Math.abs(u) === 1) q.box('hatch', [u - .3, 1.52, -2.75, u + .3, 1.56, -2.25], COAT, .015); if (!u) { q.box('winch', [-.2, 1.5, -3.1, .2, 1.62, -2.95], IRON, .02); q.tube('bow-fender', [[-1.4, 1.3, -3.28], [0, 1.3, -3.34], [1.4, 1.3, -3.28]], .07, RUBBER, { n: 7 }); q.box('star-bar', [-.03, 1.555, -2.75, .03, 1.565, -2.2], WHITE); q.box('star-bar', [-.24, 1.555, -2.55, .24, 1.565, -2.48], WHITE); } });
    if (mx === 1) { // the surf board and the raked windscreen
      const lk = slot('screen', mx, my), P = (xx, t) => V(xx * (1 - .05 * t), 1.5 + t * .72, -1.45 + t * .28), xa = side ? s * 1.5 : x[0], xb = side ? s * 1.86 : x[1];
      lk('cowl', 'windshield reinforced_windshield board hdboard halfboard', (q) => { q.skin('cowl', [[-2, 1.42], [-1.45, 1.5], [-1.2, 1.5]].map(([z, y]) => [xa, side ? s * 2.12 : xb].map((xx) => V(xx, y + (z === -2 && Math.abs(xx) < 2 ? .1 * (1 - (xx / 2.2) ** 2) : 0), z))), V(0, 1, 0), COAT, { inner: olive }); q.box('dash', [xa, 1.1, -1.24, side ? s * 1.78 : xb, 1.5, -1.2], olive); for (const t of [[xa, xa], [xb, xb]]) q.tube('post', [P(t[0], 0), P(t[1], 1)], .022, COAT, { n: 4 }); q.tube('top', [P(xa, 1), P(xb, 1)], .025, COAT, { n: 4 }); });
      lk('glass', 'windshield reinforced_windshield', (q) => q.glass('pane', [P(xa, .03), P(xa, .97), P(xb, .97), P(xb, .03)], [0, .3, -1])); lk('panel', 'board hdboard', (q) => q.skin('panel', [[P(xa, 0), P(xb, 0)], [P(xa, 1), P(xb, 1)]], V(0, .3, -1), COAT, {}));
      if (side) slot('window', mx, my)('side-glass', 'windshield reinforced_windshield', (q) => { q.glass('side', [[s * 1.84, 1.5, -1.42], [s * 1.78, 2.2, -1.17], [s * 1.78, 2.2, -.98], [s * 1.84, 1.45, -.98]], [s, 0, 0]); });
    }
    if (mx === 0) {
      if (side) { slot('door', mx, my, {})('cloth', 'door door_opaque hddoor hddoor_opaque', (q) => { q.box('low', [s * 1.8, 1.42, -.97, s * 1.83, 1.66, -.03], COAT); q.tube('rail', [[s * 1.815, 1.67, -.97], [s * 1.815, 1.67, -.03]], .025, COAT); }, { open: false }); slot('door', mx, my)('dropped', 'door door_opaque hddoor hddoor_opaque', (q) => { q.box('low', [s * 1.84, 1.18, -.97, s * 1.87, 1.43, -.03], COAT); }, { open: true }); slot('steps', mx, my)('steps', FRAME_IDS, (q) => { for (const y of [.6, .95]) q.box('step', [s * 2.16, y, -.65, s * 2.24, y + .03, -.35], IRON); }, ANY); }
      else slot('roof', mx, my)('canvas', 'roof hdroof roof_cloth roof_wood', (q) => { const c = cloth(0x6f6b4c), e = u ? s * 1.86 : 0, xs = u ? [Math.min(u * .5, e), (u * .5 + e) / 2, Math.max(u * .5, e)] : [-.5, 0, .5], Y = (xx) => 2.28 - .07 * (xx / 1.8) ** 2; q.skin('canvas', [-1.2, -.6, 0, .55, 1.0].map((z, i) => xs.map((xx) => V(xx, Y(xx) - (i % 2 ? .035 : 0), z))), V(0, 1, 0), c, { inner: c, thick: .012 }); if (u) { q.skin('valance', [-1.2, -.6, 0, .55, 1.0].map((z, i) => [V(e, Y(e) - (i % 2 ? .035 : 0), z), V(e, Y(e) - .2, z)]), V(s, 0, 0), c, { inner: c, thick: .01 }); for (const z of [-.02, .98]) q.tube('bow', [[s * 1.8, 1.42, z], [s * 1.8, 2.18, z], [s * .5, 2.24, z]], .02, olive, { n: 5 }); } });
    }
    if (mx === -1) { slot('rear', mx, my)('screen', 'windshield reinforced_windshield board hdboard', (q) => { q.box('bulkhead', [xSide(a, s, side), FY, .94, xSide(b, s, side), 1.44, .98], olive); if (!side) { for (const xx of [u - .48, u + .48]) q.tube('post', [[xx, 1.44, .96], [xx, 2.2, .96]], .018, olive, { n: 4 }); q.glass('pane', [[u - .46, 1.46, .96], [u - .46, 2.14, .96], [u + .46, 2.14, .96], [u + .46, 1.46, .96]], [0, 0, 1]); } }); }
    if (mx < -1 && side) slot('board', mx, my)('coaming', 'halfboard hdhalfboard xlhalfboard board hdboard', (q) => { q.box('board', [s * 1.77, 1.42, z0, s * 1.82, 1.72, mx === -5 ? 4.9 : z1], COAT); q.box('cap', [s * 1.75, 1.72, z0, s * 1.84, 1.75, mx === -5 ? 4.9 : z1], olive); for (const z of [z0 + .2, z0 + .8]) q.box('stake', [s * 1.82, 1.44, z - .03, s * 1.85, 1.72, z + .03], olive); if (mx === -5) q.box('tail', [Math.min(s * 1.5, s * 1.8), 1.42, 4.87, Math.max(s * 1.5, s * 1.8), 1.72, 4.92], COAT); });
    if (mx === -5) slot('stern', mx, my)('deck', FRAME_IDS, (q) => { q.box('deck', [side ? s * 1.5 : a, 1.38, 4.8, side ? s * 1.98 : b, 1.42, 5.04], COAT); if (Math.abs(u) === 1) q.lathe('exhaust', 'z', [u, 1.1, 5.06], [[0, .07], [.12, .07], [.12, .055]], 10, IRON); if (!u) { q.lathe('tunnel', 'z', [0, .55, 4.95], [[0, .3], [.14, .3], [.14, .27]], 14, olive); for (let i = 0; i < 3; i++) q.sub([0, .55, 5.05], [0, 0, i * TAU / 3]).hull('blade', [[-.03, .04, -.03], [.03, .04, .03], [-.09, .2, -.04], [.09, .2, .04], [0, .25, 0]], BRASS, METAL); } if (side) q.box('light', [s * 1.7, 1.2, 5.05, s * 1.82, 1.3, 5.07], RED); }, ANY);
  }
  function xSide(v, s, side) { return side ? Math.sign(v) * Math.min(1.78, Math.abs(v)) : v; }
  for (const my of [0, 2]) slot('headlight', 2, my)('headlight', 'headlight headlight_reinforced wide_headlight', (q) => { const x = my ? 1 : -1; lamp(q, [x * 1.05, 1.62, -2.95], .1, LAMP, { shell: olive }); q.box('guard', [x * 1.05 - .14, 1.48, -3.05, x * 1.05 + .14, 1.52, -2.85], olive); for (const d of [-.13, .13]) q.tube('bar', [[x * 1.05 + d, 1.5, -3.04], [x * 1.05 + d, 1.74, -3.04], [x * 1.05 + d, 1.74, -2.88]], .01, IRON, { n: 4 }); });
  for (const [mx, z] of WZ) for (const my of [-1, 3]) { const s = my < 0 ? -1 : 1; slot('mount', mx, my)('axle', 'wheel_mount_medium wheel_mount_medium_steerable wheel_mount_heavy wheel_mount_heavy_steerable', (q) => q.tube('axle', [[0, .47, z], [s * 1.7, .47, z]], .06, IRON, METAL), ANY); wheelSlot(k.slot, mx, my, [.5 + s * 1.93, .47, z], [['wide', 'wheel_wide wheel wheel_armor wheel_wide_or wheel_slick', .47, (q) => roadWheel(q, .455, .15, { disc: olive, rim: .56, tread: { n: 14, h: .05 } })]]); }
});

export const BOATS = [canoe, kayak, racer, rowboat, motorboat, cruiser, dinghy, raft, ski, dukw];
