// Road wheels by kind of vehicle: the tyre of vehicle-core.js's wheel with other rims and treads.
// All round the origin, the outside towards s; flat on the ground when broken.
import { flat } from './props.js';
import { V, add, cyl, hull } from './lowpoly.js';
import { CHROME, COAT, METAL, RAIL, RUBBER, STEEL, TRIM, WRECKED, face, wheel } from './vehicle-core.js';

const DARK = flat(0x33353a), CREAM = flat(0xd8d4c4), WOOD = flat(0x7a5a37), BARE = flat(0xa9adb1);
const tau = Math.PI * 2;

/** The tyre alone, `k` its rim as a part of the radius; `lugs`: a cross-country tread. */
function tyre(q, s, { r, w, k = .66, n = 18, lugs = 0, wall = RUBBER }) {
  const flatY = -.75 * r;
  const ring = (rad, x) => Array.from({ length: n }, (_, i) => {
    const a = ((i + .5) * tau) / n, v = V(s * x, Math.cos(a) * rad, Math.sin(a) * rad);
    if (q.broken && v.y < flatY) { v.x += Math.sign(v.x || s) * (flatY - v.y) * .45; v.y = flatY; }
    return v;
  });
  const quads = (a, b) => a.map((v, i) => [v, b[i], b[(i + 1) % n], a[(i + 1) % n]]);
  const loops = [ring(k * r, -w), ring(.95 * r, -w), ring(r, -w * .74), ring(r, w * .74), ring(.95 * r, w), ring(k * r, w)];
  for (let i = 1; i < loops.length; i++) for (const f of quads(loops[i - 1], loops[i])) {
    const m = f.reduce((t, v) => t.add(v), V(0, 0, 0)).multiplyScalar(.25);
    add(q.p, 'tyre', [face(f, i === 1 ? V(-s, 0, 0) : i === 5 ? V(s, 0, 0) : V(i === 2 ? -s * .15 : i === 4 ? s * .15 : 0, m.y, m.z))], i === 5 ? wall : RUBBER, q.opts());
  }
  if (lugs && !q.broken) for (let i = 0; i < lugs; i++) {
    const a = (i * tau) / lugs, d = V(0, Math.cos(a), Math.sin(a)), t = V(0, -Math.sin(a), Math.cos(a)), side = i % 2 ? 1 : -1;
    const pts = [];
    for (const x of [side * w * .1, side * w * 1.02]) for (const e of [-.05, .05]) for (const h of [.94, x === side * w * .1 ? 1.035 : 1.015]) pts.push(d.clone().multiplyScalar(r * h).addScaledVector(t, e * r + (x === side * w * .1 ? .02 * side : 0)).add(V(x, 0, 0)));
    hull(q.p, 'lug', pts, RUBBER, q.opts());
  }
}
/** A dished rim: lip, well and back plate. */
function dish(q, s, { r, w, k = .66, deep = .5, paint = STEEL, n = 14 }) {
  const ring = (rad, x) => Array.from({ length: n }, (_, i) => { const a = ((i + .5) * tau) / n, y = Math.cos(a) * rad; return V(s * x, q.broken ? Math.max(y, -.72 * r) : y, Math.sin(a) * rad); });
  const a = ring(k * r * 1.02, w * .96), b = ring(k * r * .86, w * (1 - deep));
  a.forEach((v, i) => { const j = (i + 1) % n, m = v.clone().add(b[j]).multiplyScalar(.5); add(q.p, 'rim-lip', [face([v, b[i], b[j], a[j]], V(s * .7, -m.y, -m.z))], paint, q.opts(METAL)); });
  cyl(q.p, 'rim-disc', 'x', [s * w * (1 - deep - .1), 0, 0], k * r * .88, w * .2, n, paint, q.opts(METAL));
}
/** A ring of `n` small discs on the rim's outside, `h` high (0: painted on), as one mesh. */
function studs(q, s, name, n, turn, rad, x, size, sides, h, paint, o) {
  const faces = [];
  for (let i = 0; i < n; i++) {
    const a = ((i + turn) * tau) / n, y = Math.cos(a) * rad, z = Math.sin(a) * rad;
    const ring = (d) => Array.from({ length: sides }, (_, k) => { const t = (k * tau) / sides; return V(s * (x + d), y + Math.cos(t) * size, z + Math.sin(t) * size); });
    const top = ring(h), foot = ring(-.01);
    faces.push(face(top, V(s, 0, 0)));
    if (h) top.forEach((v, k) => { const j = (k + 1) % sides; faces.push(face([foot[k], foot[j], top[j], v], V(0, v.y + top[j].y - 2 * y, v.z + top[j].z - 2 * z))); });
  }
  add(q.p, name, faces, paint, q.opts(o));
}
const bolts = (q, s, n, rad, x, size, paint = CHROME) => !q.broken && studs(q, s, 'bolt', n, .5, rad, x, size, 5, .01, paint, METAL);
const holes = (q, s, n, rad, x, size) => studs(q, s, 'hole', n, 0, rad, x + .006, size, 6, 0, TRIM);

export const WHEELS = {
  alloy: (q, s, o) => wheel(q, s, o),
  /** Pressed steel with vent holes and a small cap. */
  steel(q, s, o) {
    tyre(q, s, o); dish(q, s, { ...o, deep: .35, paint: STEEL });
    holes(q, s, 8, o.r * .47, o.w * .76, o.r * .06);
    cyl(q.p, 'cap', 'x', [s * o.w * .78, 0, 0], o.r * .2, .05, 10, CHROME, q.opts(METAL));
  },
  /** A chrome cap on a rim in the body's colour, a white ring on the tyre. */
  classic(q, s, o) {
    tyre(q, s, { ...o, k: .6 });
    if (!q.broken) cyl(q.p, 'white-ring', 'x', [s * (o.w + .001), 0, 0], o.r * .84, .006, 18, CREAM, q.opts());
    cyl(q.p, 'rim', 'x', [s * (o.w - .01), 0, 0], o.r * .66, .06, 14, q.broken ? WRECKED : COAT, q.opts({ tint: true }));
    cyl(q.p, 'cap', 'x', [s * (o.w + .035), 0, 0], o.r * (s > 0 ? .4 : .2), .04, 12, CHROME, q.opts(METAL), o.r * (s > 0 ? .2 : .4));
  },
  /** Many thin spokes: sports cars. */
  spokes(q, s, o) {
    tyre(q, s, { ...o, k: .74 }); dish(q, s, { ...o, k: .74, deep: .75, paint: o.dark ? DARK : BARE });
    for (let i = 0; i < 10; i++) {
      const a = (i * tau) / 10, d = V(0, Math.cos(a), Math.sin(a)), t = V(0, -Math.sin(a), Math.cos(a)), pts = [];
      for (const [r, h, x] of [[.08, .035, .8], [.7, .03, .92]]) for (const y of [-1, 1]) for (const e of [0, .22]) pts.push(d.clone().multiplyScalar(r * o.r).addScaledVector(t, y * h * o.r).add(V(s * o.w * (x - e), 0, 0)));
      hull(q.p, 'spoke', pts, o.dark ? DARK : BARE, q.opts(METAL));
    }
    cyl(q.p, 'hub', 'x', [s * o.w * .72, 0, 0], o.r * .14, .05, 8, o.dark ? TRIM : CHROME, q.opts(METAL));
  },
  /** A closed disc for low drag: electric and solar cars. */
  aero(q, s, o) {
    tyre(q, s, { ...o, k: .72 }); dish(q, s, { ...o, k: .72, deep: .15, paint: BARE });
    for (let i = 0; i < 3; i++) { const a = (i * tau) / 3; cyl(q.p, 'slot', 'x', [s * o.w * .96, Math.cos(a) * o.r * .42, Math.sin(a) * o.r * .42], o.r * .11, .012, 5, DARK, q.opts()); }
    cyl(q.p, 'hub', 'x', [s * o.w * .97, 0, 0], o.r * .13, .02, 8, CHROME, q.opts(METAL));
  },
  /** A lorry's: deep dish or bulging hub, ten bolts. `dual`: the inner wheel shows only its tyre. */
  truck(q, s, o) {
    tyre(q, s, { ...o, k: .6 });
    dish(q, s, { ...o, k: .6, deep: o.deep ?? .3, paint: STEEL });
    const x = o.w * (1 - (o.deep ?? .3));
    holes(q, s, 8, o.r * .43, x + .004, o.r * .05);
    bolts(q, s, 10, o.r * .28, x + .008, .018);
    cyl(q.p, 'hub', 'x', [s * (x + .03), 0, 0], o.r * .17, .09, 10, CHROME, q.opts(METAL));
  },
  /** Cross-country: chunky lugs on a dark dish. */
  terrain(q, s, o) {
    tyre(q, s, { ...o, k: .58, lugs: 20, n: 16 }); dish(q, s, { ...o, k: .58, deep: .3, paint: o.paint ?? RAIL });
    bolts(q, s, 8, o.r * .4, o.w * .74, .017, STEEL);
    cyl(q.p, 'hub', 'x', [s * o.w * .78, 0, 0], o.r * .19, .1, 8, o.paint ?? STEEL, q.opts(METAL));
  },
  /** A gun carriage's: fourteen wooden spokes and an iron tyre. */
  wooden(q, s, { r, w }) {
    const n = 20, ring = (rad, x) => Array.from({ length: n }, (_, i) => { const a = (i * tau) / n; return V(x, Math.cos(a) * rad, Math.sin(a) * rad); });
    const shell = (r0, r1, x0, x1, paint, o) => { const a = ring(r1, x0), b = ring(r1, x1), c = ring(r0, x1), d = ring(r0, x0);
      for (let i = 0; i < n; i++) { const j = (i + 1) % n; if (q.broken && (i === 9 || i === 10)) continue;
        const m = a[i]; add(q.p, 'felloe', [face([a[i], b[i], b[j], a[j]], V(0, m.y, m.z)), face([c[i], d[i], d[j], c[j]], V(0, -m.y, -m.z)), face([b[i], c[i], c[j], b[j]], V(1, 0, 0)), face([d[i], a[i], a[j], d[j]], V(-1, 0, 0))], paint, q.opts(o)); } };
    shell(r * .86, r * .97, -w, w, WOOD); shell(r * .965, r, -w * 1.05, w * 1.05, RAIL, METAL);
    for (let i = 0; i < 14; i++) {
      if (q.broken && i % 5 === 2) continue;
      const a = (i * tau) / 14, d = V(0, Math.cos(a), Math.sin(a)), t = V(0, -Math.sin(a), Math.cos(a)), pts = [];
      for (const [rad, h] of [[.12, .03], [.88, .022]]) for (const y of [-1, 1]) for (const x of [-.6, .6]) pts.push(d.clone().multiplyScalar(rad * r).addScaledVector(t, y * h).add(V(x * w, 0, 0)));
      hull(q.p, 'spoke', pts, WOOD, q.opts());
    }
    cyl(q.p, 'nave', 'x', [0, 0, 0], r * .15, w * 3.4, 10, WOOD, q.opts());
    cyl(q.p, 'nave-band', 'x', [s * w * 1.2, 0, 0], r * .16, w * .4, 10, RAIL, q.opts(METAL));
    cyl(q.p, 'axle-end', 'x', [s * w * 1.9, 0, 0], r * .06, w * .6, 8, STEEL, q.opts(METAL));
  },
};
