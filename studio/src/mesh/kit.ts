// A vehicle put together from its CDDA parts (tools/cubeclysm/page/vehicle-kit.js, meshset entry
// `kit`), taken apart in the studio. The model has a slot for every place of the body (extras
// { slot, mount, swing? }); under a slot are its looks (extras { parts, state, open? }). What is
// mounted decides which looks show, by the rule engines use: a look shows when one of its parts is
// mounted there in its state. What the model has no look for comes from the parts library (slots
// with a `place` instead of a mount), which also makes up vehicles without a model of their own.
// The rules: docs/vehicle-kits.zh.md.
import * as THREE from 'three';

import { arrange, type Place } from '../../../tools/cubeclysm/page/kit-rules.js';

/** A part of a CDDA blueprint (vehicle-layouts.json): [mount x (forward), mount y (right), "part#variant"]. */
export type LayoutPart = [number, number, string];
export type VehicleLayouts = Record<string, LayoutPart[]>;

export interface KitPart { id: string; broken: boolean; open: boolean }
interface LookInfo { parts: string[]; state: 'ok' | 'broken' | 'any'; open?: boolean }
interface Look extends LookInfo { node: THREE.Object3D }
export interface KitSlot {
  key: string; name: string; mount: string; node: THREE.Object3D; swing: ['x' | 'y', number] | null; looks: Look[]; rest: THREE.Vector3; turned: number;
  /** A library slot put on a mount: the only parts it is there for. */
  only?: ReadonlySet<string>;
  /** Where a sliding door of the library goes. */
  slide?: THREE.Vector3;
}
interface KitInfo {
  kit?: number; finishes?: Record<string, number>; finish?: Record<string, string>; slide?: string[]; hidden?: string[]; skip?: string[];
  floor?: number; top?: number | Record<string, number>; spots?: Record<string, [number, number]>; paints?: Record<string, number>;
}
interface SlotInfo { slot?: string; mount?: [number, number]; place?: Place; cell?: string; leaf?: boolean; swing?: ['x' | 'y', number] }


export const CURTAIN = 'v_curtain';
const PAINT = 'cubeclysm-paint';
/** What the armoured preset puts in place of a car's own parts. */
const HEAVY: Record<string, string> = { door: 'hddoor', door_opaque: 'hddoor_opaque', door_trunk: 'hddoor_trunk', halfboard: 'hdhalfboard', board: 'hdboard', roof: 'hdroof', windshield: 'reinforced_windshield' };
const DOOR_SECONDS = 0.35;

export const matches = (patterns: readonly string[], id: string): boolean => patterns.some((p) => (p.endsWith('*') ? id.startsWith(p.slice(0, -1)) : p === id));

/** The mounted part a look shows for, or undefined when it stays hidden. */
export function shownFor(look: LookInfo, mounted: readonly KitPart[]): KitPart | undefined {
  return mounted.find((p) => matches(look.parts, p.id) && (look.state === 'any' || (look.state === 'broken') === p.broken) && (look.open === undefined || look.open === p.open));
}

/** Does this object hold a kit? */
export function hasKit(object: THREE.Object3D): boolean {
  let found = false;
  object.traverse((o) => { if (o.userData.slot && o.userData.mount) found = true; });
  return found;
}

const looksOf = (node: THREE.Object3D): Look[] => node.children.filter((c) => (c.userData as Partial<LookInfo>).parts).map((c) => ({ ...(c.userData as LookInfo), node: c }));

/** The parts library's model (tools/cubeclysm/page/vehicle-parts.js). */
export class KitLibrary {
  readonly shelves: { name: string; place: Place; cell?: string; leaf?: boolean; parts: string[]; node: THREE.Object3D; looks: Look[] }[] = [];
  readonly info: KitInfo = {};

  constructor(object: THREE.Object3D) {
    object.traverse((node) => {
      const d = node.userData as KitInfo & SlotInfo;
      if (d.kit) Object.assign(this.info, d);
      if (d.slot && d.place) {
        const looks = looksOf(node);
        this.shelves.push({ name: d.slot, place: d.place, cell: d.cell, leaf: d.leaf, parts: looks.flatMap((l) => l.parts), node, looks });
      }
    });
  }

  draws(id: string): boolean {
    return this.shelves.some((s) => matches(s.parts, id));
  }
}

export type KitPreset = 'whole' | 'crashed' | 'stripped' | 'rebuilt' | 'bare';

export class VehicleKit {
  /** The model's own slots, then the library's on this vehicle. */
  slots: KitSlot[] = [];
  readonly mounted = new Map<string, KitPart[]>();
  selected: KitSlot | null = null;
  color = 0x9a3b30;
  private readonly finish = new Map<string, number>();
  private readonly slide: string[] = [];
  private readonly materials = new Map<string, THREE.Material>();
  private readonly originals = new Map<THREE.Mesh, THREE.Material>();

  private readonly own: KitSlot[] = [];
  private readonly info: KitInfo = {};
  private readonly stock = new THREE.Group();
  private stockKey = '';

  constructor(readonly object: THREE.Object3D, private readonly layout: readonly LayoutPart[], private readonly library: KitLibrary | null = null, type = '') {
    if (library) this.learn(library.info);
    object.traverse((node) => {
      const d = node.userData as KitInfo & SlotInfo;
      if (d.kit) {
        Object.assign(this.info, d);
        this.learn(d);
      }
      const mesh = node as THREE.Mesh;
      if (mesh.isMesh) this.originals.set(mesh, mesh.material as THREE.Material);
      if (!d.slot || !d.mount) return;
      const mount = d.mount.join(), same = this.own.filter((o) => o.name === d.slot && o.mount === mount).length;
      this.own.push({ key: `${d.slot}@${mount}${same ? `~${same}` : ''}`, name: d.slot, mount, node, swing: d.swing ?? null, rest: node.position.clone(), turned: 0, looks: looksOf(node) });
    });
    this.color = this.info.paints?.[type] ?? this.info.paints?.['*'] ?? this.color;
    this.slots = this.own;
    (this.own[0]?.node.parent ?? object).add(this.stock);
    this.preset('whole');
  }

  private learn(info: KitInfo): void {
    for (const [part, name] of Object.entries(info.finish ?? {})) this.finish.set(part, info.finishes?.[name] ?? 0xffffff);
    this.slide.push(...(info.slide ?? []));
  }

  /** Library slots for what is mounted and the model has no look for. */
  private restock(): void {
    if (!this.library) return;
    const key = JSON.stringify([...this.mounted].map(([mount, parts]) => [mount, parts.map((p) => p.id)]));
    if (key === this.stockKey) return;
    this.stockKey = key;
    const before = new Map(this.slots.map((s) => [s.key, s]));
    this.stock.clear();
    const slots: KitSlot[] = [], ids = new Map([...this.mounted].filter(([, parts]) => parts.length).map(([mount, parts]) => [mount, parts.map((p) => p.id)]));
    const placed = arrange(ids, this.library.shelves, {
      ...this.info, body: this.own.length > 0, unseen: [...(this.info.skip ?? []), ...(this.library.info.hidden ?? [])],
      covers: (mount, id) => this.own.some((s) => s.mount === mount && s.looks.some((l) => matches(l.parts, id))),
    });
    for (const [i, p] of placed.entries()) {
      const shelf = this.library.shelves[p.shelf], key = `${shelf.name}@${p.mount}/${p.shelf}:${p.turn.toFixed(1)}`, holder = new THREE.Group(), node = shelf.node.clone(true);
      holder.position.set(p.x, p.y, p.z);
      holder.rotation.y = p.turn;
      if (p.size) { const size = new THREE.Vector3(...p.size); node.position.multiply(size); node.scale.multiply(size); }
      holder.add(node);
      this.stock.add(holder);
      // What stands over the roof is lifted off with it.
      if (shelf.place === 'roof') node.userData = { ...node.userData, slot: 'roof' };
      node.traverse((o) => { if ((o as THREE.Mesh).isMesh) this.originals.set(o as THREE.Mesh, (o as THREE.Mesh).material as THREE.Material); });
      slots.push({ key: before.has(key) || !slots.some((s) => s.key === key) ? key : `${key}~${i}`, name: shelf.name, mount: p.from, node, only: new Set(p.only), swing: (shelf.node.userData as SlotInfo).swing ?? null, looks: looksOf(node), rest: node.position.clone(), slide: new THREE.Vector3(...(p.slide ?? [0.98, 0, -0.1])), turned: before.get(key)?.turned ?? 0 });
    }
    this.slots = [...this.own, ...slots];
    if (this.selected?.only) this.selected = this.slots.find((s) => s.key === this.selected!.key) ?? null;
  }

  /** The part that fills a slot (not the curtain hung in it). */
  partOf(slot: KitSlot): KitPart | undefined {
    return this.mounted.get(slot.mount)?.find((p) => p.id !== CURTAIN && (!slot.only || slot.only.has(p.id)) && slot.looks.some((l) => matches(l.parts, p.id)));
  }

  /** The part CDDA's blueprint puts in a slot. */
  stockOf(slot: KitSlot): string | undefined {
    return this.layout.filter(([x, y]) => `${x},${y}` === slot.mount).map(([, , q]) => q.split('#')[0]).find((id) => id !== CURTAIN && slot.looks.some((l) => matches(l.parts, id)));
  }

  /** What a slot can take: every part id its looks draw, wildcards filled in from `known`. */
  choices(slot: KitSlot, known: readonly string[]): string[] {
    const ids = new Set<string>();
    for (const p of slot.looks.flatMap((l) => l.parts)) {
      if (!p.endsWith('*')) ids.add(p);
      else for (const id of known) if (id.startsWith(p.slice(0, -1))) ids.add(id);
    }
    ids.delete(CURTAIN);
    return [...ids];
  }

  takesCurtain(slot: KitSlot): boolean {
    return slot.looks.some((l) => l.parts.includes(CURTAIN));
  }

  /** The part a door slot holds swings or slides (a welded board does not). */
  opens(slot: KitSlot): boolean {
    const id = this.partOf(slot)?.id;
    return Boolean(slot.swing && id && /door|hatch|_trunk$/.test(id));
  }

  /** Put `id` into a slot (null: take its part off). Slots that share the part follow. */
  replace(slot: KitSlot, id: string | null): void {
    const list = this.mounted.get(slot.mount) ?? [], old = this.partOf(slot);
    const next = list.filter((p) => p !== old);
    if (id) next.push({ id, broken: false, open: old?.open ?? false });
    this.mounted.set(slot.mount, next);
    this.refresh();
  }

  setBroken(slot: KitSlot, broken: boolean): void {
    const stock = this.stockOf(slot);
    if (!this.partOf(slot) && stock) this.replace(slot, stock);
    const part = this.partOf(slot);
    if (part) part.broken = broken;
    this.refresh();
  }

  curtainOf(slot: KitSlot): KitPart | undefined {
    return this.mounted.get(slot.mount)?.find((p) => p.id === CURTAIN);
  }

  setCurtain(slot: KitSlot, state: 'none' | 'open' | 'closed'): void {
    const rest = (this.mounted.get(slot.mount) ?? []).filter((p) => p.id !== CURTAIN);
    this.mounted.set(slot.mount, state === 'none' ? rest : [...rest, { id: CURTAIN, broken: false, open: state === 'open' }]);
    this.refresh();
  }

  setOpen(open: boolean, only?: KitSlot): void {
    for (const slot of only ? [only] : this.slots) if (this.opens(slot)) this.partOf(slot)!.open = open;
    this.refresh();
  }

  get anyOpen(): boolean {
    return this.slots.some((s) => this.opens(s) && this.partOf(s)!.open);
  }

  preset(name: KitPreset): void {
    this.mounted.clear();
    for (const [x, y, q] of this.layout) {
      const key = `${x},${y}`;
      this.mounted.set(key, [...(this.mounted.get(key) ?? []), { id: q.split('#')[0], broken: false, open: false }]);
    }
    const at = [...this.mounted.keys()].map((k) => k.split(',').map(Number));
    const nose = Math.max(...at.map(([x]) => x)), left = Math.min(...at.map(([, y]) => y)), mid = Math.round((left + Math.max(...at.map(([, y]) => y))) / 2 - 0.25);
    const on = (test: (mx: number, my: number, p: KitPart) => void) => { for (const [k, parts] of this.mounted) { const [mx, my] = k.split(',').map(Number); for (const p of parts) test(mx, my, p); } };
    // Driven into something with its front left corner.
    if (name === 'crashed') on((mx, my, p) => { p.broken = !/frame|seat|control|engine|battery|tank|dashboard|curtain/.test(p.id) && (my === left ? mx >= nose - 2 : my <= mid && mx >= nose - 1); });
    if (name === 'stripped') {
      const take = (mount: string, test: RegExp) => this.mounted.set(mount, this.mounted.get(mount)!.filter((p) => !test.test(p.id)));
      for (const [k] of this.mounted) if (Number(k.split(',')[1]) === left) take(k, /door|hatch/);
      const wheel = at.filter(([x, y]) => y === left && this.mounted.get(`${x},${y}`)!.some((p) => /^wheel(?!_mount)/.test(p.id))).sort((a, b) => b[0] - a[0])[0];
      if (wheel) take(wheel.join(), /^wheel(?!_mount)/);
    }
    if (name === 'bare') for (const [k, parts] of this.mounted) this.mounted.set(k, parts.filter((p) => !/board|door|hatch|windshield|roof|trunk|light|plating/.test(p.id)));
    if (name === 'rebuilt') on((_, __, p) => { p.id = HEAVY[p.id] ?? p.id; });
    this.refresh();
  }

  setColor(color: number): void {
    this.color = color;
    this.refresh();
  }

  select(slot: KitSlot | null): void {
    this.selected = slot;
    this.refresh();
  }

  /** The slot an object of the model belongs to. */
  slotOf(o: THREE.Object3D | null): KitSlot | null {
    for (; o; o = o.parent) if (o.userData.slot) return this.slots.find((s) => s.node === o) ?? null;
    return null;
  }

  /** Show the looks of what is mounted, painted; the selected slot lights up. */
  private refresh(): void {
    this.restock();
    for (const slot of this.slots) {
      const here = (this.mounted.get(slot.mount) ?? []).filter((p) => !slot.only || slot.only.has(p.id));
      for (const look of slot.looks) {
        const part = shownFor(look, here);
        look.node.visible = Boolean(part);
        if (!part) continue;
        const paint = this.finish.get(part.id) ?? this.color;
        look.node.traverse((o) => { if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).material = this.material(this.originals.get(o as THREE.Mesh)!, paint, slot === this.selected); });
      }
    }
  }

  /** The file's material tinted and lit up: one copy for every use. */
  private material(original: THREE.Material, paint: number, lit: boolean): THREE.Material {
    const tint = original.name === PAINT ? paint : null;
    const key = `${original.uuid}|${tint}|${lit}`;
    let m = this.materials.get(key) as THREE.MeshStandardMaterial | undefined;
    if (!m) {
      m = original.clone() as THREE.MeshStandardMaterial;
      if (tint !== null) m.color.set(tint);
      if (lit && m.emissive) m.emissive.set(0x5a3a08);
      this.materials.set(key, m);
    }
    m.wireframe = this.wireframe;
    return m;
  }

  private wireframe = false;
  setWireframe(on: boolean): void {
    this.wireframe = on;
    this.refresh();
  }

  /** Doors turn (or slide) towards where they stand open or shut. */
  update(dt: number): void {
    for (const slot of this.slots) {
      if (!slot.swing) continue;
      const part = this.partOf(slot), goal = this.opens(slot) && part?.open ? 1 : 0;
      if (slot.turned === goal) continue;
      slot.turned += Math.sign(goal - slot.turned) * Math.min(Math.abs(goal - slot.turned), dt / DOOR_SECONDS);
      const k = slot.turned ** 2 * (3 - 2 * slot.turned), slides = Boolean(part && this.slide.includes(part.id));
      slot.node.rotation[slot.swing[0]] = slides ? 0 : slot.swing[1] * k;
      slot.node.position.copy(slot.rest);
      if (slides && slot.slide) slot.node.position.addScaledVector(slot.slide, k);
      else if (slides) slot.node.position.add(new THREE.Vector3(Math.sign(slot.rest.x) * 0.1 * Math.min(1, k * 4), 0, 0.98 * k));
    }
  }

  dispose(): void {
    for (const m of this.materials.values()) m.dispose();
  }
}
