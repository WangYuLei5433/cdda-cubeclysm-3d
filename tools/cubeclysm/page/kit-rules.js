// Where the parts library's pieces go on a vehicle (docs/vehicle-kits.zh.md). Plain data in and out,
// no three.js: the preview, the studio and the game use this file (Cataclysm-Vox keeps a copy,
// src/render/vehicle-rules.js, which its tools/cubeclysm/link.mjs renews).
//
// A vehicle without a body of its own is closed into one curved shell (parts-shell.js): its tiles
// fall into the cabin (tall panels, roof), the nose before it, and a boot or an open bed behind;
// each tile shows the pieces for the sides where its zone ends. Narrow things (bikes, carts of one
// row) keep plain panels.
//
// CDDA's cars are four tiles wide, a car is not four metres: like the modelled bodies, a shell is
// drawn narrower than its tiles (frameOf): outer columns that only carry walls narrower than those
// people sit in; big vehicles higher.
export const FLOOR = .27, TOP = 1.55;
const Q = Math.PI / 2;
const TALL = /^(hd|wood|cloth|stow|hdstow)?board$|windshield|door(?!_lock|_motor|_trunk)|hatch(?!back)/;
const LOW = /halfboard|door_trunk|hatchback/;
const ROOF = /^(hd)?roof/;
const LID = /^trunk|door_trunk|hatchback_trunk/, PLATE = /^plating_|^(rebar|spring)_plate$/;
const PANEL_PART = /board$|windshield|door(?!_lock|_motor)|hatch|^(hd)?roof|headlight|curtain|^trunk_sedan$|^plating_|^(rebar|spring)_plate$|^(hd|xl)?frame$|^improvised_frame$/;
const INSIDE = /seat|controls|aisle|bed|box|cargo|trunk/, CARRIES = /frame/;
const WHEEL = /^(rail_)?wheel/;

export const matches = (patterns, id) => patterns.some((p) => (p.endsWith('*') ? id.startsWith(p.slice(0, -1)) : p === id));

/**
 * The measure of a vehicle without a body, two tiles wide or more (a bare frame too, so it keeps its
 * width when the first panel goes on); null for any other. → { x(my): the middle of a
 * column, wide(my): its width, high: how much higher than a car, floor, top }.
 */
export function frameOf(mounted) {
  const keys = [...mounted.keys()], has = (m, re) => mounted.get(m).some((id) => re.test(id)), split = (m) => m.split(',').map(Number);
  const columns = [...new Set(keys.filter((m) => has(m, CARRIES)).map((m) => split(m)[1]))].sort((a, b) => a - b), n = columns.length;
  if (n < 2) return null;
  const first = columns[0], last = columns[n - 1], thin = n > 2 && [first, last].every((c) => !keys.some((m) => split(m)[1] === c && has(m, INSIDE) && !has(m, TALL) && !has(m, LOW)));
  const total = .6 + .45 * n, outer = thin ? .5 : total / n, inner = Math.min(.85, thin ? (total - 1) / (n - 2) : total / n);
  const wide = (my) => (my <= first || my >= last ? outer : inner), half = outer + ((n - 2) * inner) / 2, mid = (first + last) / 2 - .5;
  const x = (my) => { let at = mid - half - (first - Math.min(my, first)) * outer; for (let c = Math.min(my, first); c < my; c++) at += wide(c); return at + wide(my) / 2; };
  const rows = new Set(keys.filter((m) => has(m, ROOF)).map((m) => split(m)[0])).size, high = n >= 6 ? 1.35 : rows >= 4 ? 1.2 : 1;
  return { x, wide, high, floor: FLOOR * high, top: TOP * high };
}

/**
 * `mounted`: Map "mx,my" → part ids. `shelves`: [{ place, cell?, leaf?, parts: every pattern of its looks }].
 * `kit`: { covers(mount, id), body: has slots of its own, floor, top, spots, unseen }.
 * → [{ shelf, mount (where it stands), from (whose parts it shows), only: ids, x, y, z, turn, size?: [x, y, z] it is drawn at, slide? }].
 */
export function arrange(mounted, shelves, kit) {
  const out = [], has = (mount, re) => Boolean(mounted.get(mount)?.some((id) => re.test(id)));
  const at = [...mounted.keys()].map((k) => k.split(',').map(Number));
  const midX = (Math.min(...at.map(([x]) => x)) + Math.max(...at.map(([x]) => x))) / 2, midY = (Math.min(...at.map(([, y]) => y)) + Math.max(...at.map(([, y]) => y))) / 2;
  const panel = (mount) => has(mount, TALL) || has(mount, LOW);
  /** Sides without a neighbour, as turns about Y: 0 the front, a quarter the left. */
  const open = (mx, my) => [[mx + 1, my, 0], [mx, my - 1, Q], [mx - 1, my, 2 * Q], [mx, my + 1, -Q]].filter(([x, y]) => !mounted.has(`${x},${y}`)).map(([, , turn]) => turn);
  const sides = (mx, my) => {
    const free = open(mx, my), mount = `${mx},${my}`, ahead = mx >= midX ? 0 : 2 * Q;
    if (!free.length) {
      if (panel(`${mx},${my - 1}`) || panel(`${mx},${my + 1}`)) return [ahead];
      if (panel(`${mx + 1},${my}`) || panel(`${mx - 1},${my}`)) return [my < midY ? Q : -Q];
      return [ahead];
    }
    // The end of a wall across the vehicle (the screen's outer panes) closes the corner too.
    if (has(mount, TALL) && !free.includes(0) && !free.includes(2 * Q) && (has(`${mx},${my - 1}`, TALL) || has(`${mx},${my + 1}`, TALL))) return [...free, ahead];
    return free;
  };

  const blank = !kit.body, frame = blank ? frameOf(mounted) : null, cells = frame ? shell(mounted, has, midY) : new Map();

  for (const [mount, all] of mounted) {
    const [mx, my] = mount.split(',').map(Number), [x, z] = frame ? [frame.x(my), -(mx + .5)] : kit.spots?.[mount] ?? [my - .5, -(mx + .5)], w = frame?.wide(my) ?? 1, h = frame?.high ?? 1;
    const ids = [...new Set(all)].filter((id) => !matches(kit.unseen, id) && !kit.covers(mount, id));
    const free = open(mx, my), beside = free.filter((t) => Math.abs(Math.abs(t) - Q) < .01);
    const top = frame ? frame.top : typeof kit.top === 'number' ? kit.top : kit.top?.[mount] ?? kit.top?.['*'] ?? TOP;
    shelves.forEach((shelf, i) => {
      const put = (from, only, turn = 0, y = 0, dx = 0, size = null) => out.push({ shelf: i, mount, from, only, x: x + dx, y, z, turn, ...(size && frame && { size }) });
      const drawn = (list) => list.filter((id) => matches(shelf.parts, id));
      const lift = (frame ? frame.floor : kit.floor ?? FLOOR) - FLOOR;
      const own = drawn(cells.has(mount) ? ids.filter((id) => !PANEL_PART.test(id) && !(id === 'trunk' && cells.get(mount).lids)) : ids);
      if (shelf.place === 'shell') {
        for (const [cell, from, leaf, slide] of cells.get(mount) ?? []) {
          if (!shelf.cell.split('|').includes(cell) || (shelf.leaf !== undefined && shelf.leaf !== leaf)) continue;
          const only = drawn(mounted.get(from));
          if (only.length) out.push({ shelf: i, mount, from, only, x, y: 0, z, turn: 0, size: [w, h, 1], ...(slide && { slide: [slide[0] * (Math.abs(slide[0]) > .5 ? w : 1), 0, slide[2]] }) });
        }
        return;
      }
      if (!own.length) return;
      if (shelf.place === 'edge') {
        for (const turn of sides(mx, my)) put(mount, own, turn, lift, 0, Math.abs(Math.sin(turn)) > .5 ? [1, 1, w] : [w, 1, 1]);
      } else {
        // On a bare vehicle wheels stand at its sides.
        const wheel = shelf.place === 'ground' && own.some((id) => WHEEL.test(id)), dx = blank && wheel && beside.length === 1 ? (beside[0] > 0 ? -1 : 1) * (frame ? w / 2 - .15 : .26) : 0;
        put(mount, own, 0, shelf.place === 'roof' ? top : shelf.place === 'ground' ? 0 : lift, dx, shelf.place === 'tile' ? [own.some((id) => /^controls/.test(id)) ? Math.max(w, .85) : w, 1, 1] : wheel ? [h, h, h] : null);
      }
    });
  }
  return out;
}

/**
 * The shell's pieces for a vehicle without a body: mount → [[cell, mount whose part it shows, is
 * it a door, how it slides]]. A corner is 0 none, 1 of the whole body, 2 only of the glasshouse,
 * where the body goes on below it as bonnet, boot or bed.
 */
function shell(mounted, has, midY) {
  const cells = new Map(), keys = [...mounted.keys()].filter((m) => has(m, CARRIES)), split = (m) => m.split(',').map(Number), there = new Set(keys);
  const around = (m) => { const [x, y] = split(m); return { F: `${x + 1},${y}`, R: `${x},${y + 1}`, B: `${x - 1},${y}`, L: `${x},${y - 1}` }; };
  // The roof reaches over every wall standing next to it, over a low one beside it too.
  const roofed = new Map(keys.filter((m) => has(m, ROOF)).map((m) => [m, m])), queue = [...roofed.keys()];
  while (queue.length) {
    const m = queue.shift(), n = around(m);
    for (const s of 'FRBL') if (there.has(n[s]) && !roofed.has(n[s]) && (has(n[s], TALL) || ((s === 'L' || s === 'R') && has(n[s], LOW)))) { roofed.set(n[s], roofed.get(m)); queue.push(n[s]); }
  }
  const cab = new Set(keys.filter((m) => roofed.has(m) || has(m, TALL))), front = Math.max(...[...cab].map((m) => split(m)[0])), rear = Math.min(...[...cab].map((m) => split(m)[0]));
  const behind = new Set(keys.map((m) => split(m)[0]).filter((x) => x < rear));
  const zone = (m) => {
    if (!there.has(m)) return null;
    if (cab.has(m)) return 'cab';
    if (!cab.size) return 'bed';
    const [x] = split(m);
    // A single row behind the cabin with a lid or the engine is a boot, more is an open bed.
    return x > front ? 'nose' : x < rear && behind.size === 1 && keys.some((n) => split(n)[0] === x && (has(n, LID) || has(n, /engine/))) ? 'boot' : 'bed';
  };
  const walls = keys.some((m) => has(m, TALL));
  const next = { F: 'R', R: 'B', B: 'L', L: 'F' }, prev = { F: 'L', L: 'B', B: 'R', R: 'F' };
  for (const m of keys) {
    const z = zone(m), n = around(m), list = [], [, my] = split(m);
    const ends = (s) => { const o = zone(n[s]); return z === 'cab' ? o !== 'cab' : o === null; }, sides = [...'FRBL'].filter(ends), last = [...'FRBL'].filter((s) => !there.has(n[s])).join('');
    const walled = has(m, TALL) || has(m, LOW), lids = z !== 'cab' && has(m, LID), shut = walled || lids || has(m, PLATE);
    const corner = (a, b) => (sides.includes(a) && sides.includes(b) ? (z !== 'cab' || (last.includes(a) && last.includes(b)) ? 1 : 2) : 0);
    if (shut) for (const s of sides) {
      const flank = s === 'L' || s === 'R', leaf = z === 'cab' && has(m, /door(?!_lock|_motor)|hatch/);
      list.push([`${z}/${s}/${corner(prev[s], s)}${corner(s, next[s])}/${+(flank ? has(m, WHEEL) && !leaf : !last.includes(s))}`, m, leaf, flank ? [s === 'L' ? -.1 : .1, 0, .98] : [my < midY ? -.98 : .98, 0, s === 'F' ? -.1 : .1]]);
    }
    if ((z === 'nose' || z === 'boot') && shut) list.push([`${z}/deck/${[...(z === 'nose' ? 'FRL' : 'RBL')].filter((s) => sides.includes(s)).join('')}`, m, false]);
    if (z === 'bed' && lids) list.push(['bed/floor', m, false]);
    if (roofed.has(m)) list.push([`${walls || !sides.length ? 'roof' : 'canopy'}/${sides.join('')}`, roofed.get(m), false]);
    list.push([`under/${last}`, m, false]);
    list.lids = lids;
    cells.set(m, list);
  }
  return cells;
}
