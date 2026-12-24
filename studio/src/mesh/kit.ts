// A vehicle put together from its CDDA parts (tools/cubeclysm/page/vehicle-kit.js, meshset entry
// `kit`), taken apart in the studio. The model has a slot for every place of the body (extras
// { slot, mount, swing? }); under a slot are its looks (extras { parts, state, open? }). What is
// mounted decides which looks show, by the rule engines use: a look shows when one of its parts is
// mounted there in its state.
import * as THREE from 'three';

import type { LayoutPart } from './vehicle';

export interface KitPart { id: string; broken: boolean; open: boolean }
interface LookInfo { parts: string[]; state: 'ok' | 'broken' | 'any'; open?: boolean }
interface Look extends LookInfo { node: THREE.Object3D }
export interface KitSlot { key: string; name: string; mount: string; node: THREE.Object3D; swing: ['x' | 'y', number] | null; looks: Look[]; rest: THREE.Vector3; turned: number }

export const CURTAIN = 'v_curtain';
const PAINT = 'cubeclysm-paint';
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

export type KitPreset = 'whole' | 'crashed' | 'stripped' | 'rebuilt' | 'bare';

export class VehicleKit {
  readonly slots: KitSlot[] = [];
  readonly mounted = new Map<string, KitPart[]>();
  selected: KitSlot | null = null;
  color = 0x9a3b30;
  private readonly finish = new Map<string, number>();
  private readonly slide: string[] = [];
  private readonly materials = new Map<string, THREE.Material>();
  private readonly originals = new Map<THREE.Mesh, THREE.Material>();

  constructor(readonly object: THREE.Object3D, private readonly layout: readonly LayoutPart[]) {
    object.traverse((node) => {
      const d = node.userData as { kit?: number; finishes?: Record<string, number>; finish?: Record<string, string>; slide?: string[]; slot?: string; mount?: [number, number]; swing?: ['x' | 'y', number] };
      if (d.kit) {
        for (const [part, name] of Object.entries(d.finish ?? {})) this.finish.set(part, d.finishes?.[name] ?? 0xffffff);
        this.slide.push(...(d.slide ?? []));
      }
      const mesh = node as THREE.Mesh;
      if (mesh.isMesh) this.originals.set(mesh, mesh.material as THREE.Material);
      if (!d.slot || !d.mount) return;
      const mount = d.mount.join();
      this.slots.push({
        key: `${d.slot}@${mount}`, name: d.slot, mount, node, swing: d.swing ?? null, rest: node.position.clone(), turned: 0,
        looks: node.children.filter((c) => (c.userData as Partial<LookInfo>).parts).map((c) => ({ ...(c.userData as LookInfo), node: c })),
      });
    });
    this.preset('whole');
  }

  /** The part that fills a slot (not the curtain hung in it). */
  partOf(slot: KitSlot): KitPart | undefined {
    return this.mounted.get(slot.mount)?.find((p) => p.id !== CURTAIN && slot.looks.some((l) => matches(l.parts, p.id)));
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

  /** Slots by name, on every mount or the given ones. */
  private each(names: string[], run: (slot: KitSlot) => void, mounts?: string[]): void {
    for (const s of this.slots) if (names.includes(s.name) && (!mounts || mounts.includes(s.mount))) run(s);
  }

  preset(name: KitPreset): void {
    this.mounted.clear();
    for (const [x, y, q] of this.layout) {
      const key = `${x},${y}`;
      this.mounted.set(key, [...(this.mounted.get(key) ?? []), { id: q.split('#')[0], broken: false, open: false }]);
    }
    const put = (slot: string, mounts: string[], id: string | null) => this.each([slot], (s) => { if (this.partOf(s)) this.replace(s, id); }, mounts);
    if (name === 'crashed') this.each(['bonnet', 'corner', 'lamp', 'screen', 'wheel', 'door'], (s) => { if (this.partOf(s)) this.setBroken(s, true); }, ['2,-1', '2,0', '1,-1', '1,0', '0,-1']);
    if (name === 'stripped') {
      put('door', ['0,-1', '-1,-1'], null);
      put('wheel', ['1,-1'], null);
    }
    if (name === 'bare') this.each(['door', 'roof', 'corner', 'bonnet', 'screen', 'lid', 'lamp'], (s) => this.replace(s, null));
    if (name === 'rebuilt') {
      put('door', ['0,-1', '0,2'], 'hddoor');
      put('door', ['-1,-1', '-1,2'], 'hddoor_opaque');
      put('screen', ['1,-1', '1,0', '1,1', '1,2'], 'reinforced_windshield');
      put('screen', ['-2,0', '-2,1'], 'hdboard');
      this.each(['bonnet', 'corner'], (s) => { if (this.partOf(s)) this.replace(s, 'hdhalfboard'); });
      put('roof', ['0,0', '0,1', '-1,0', '-1,1'], 'hdroof');
    }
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
    for (const slot of this.slots) {
      const here = this.mounted.get(slot.mount) ?? [];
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
      if (slides) slot.node.position.add(new THREE.Vector3(Math.sign(slot.rest.x) * 0.1 * Math.min(1, k * 4), 0, 0.98 * k));
    }
  }

  dispose(): void {
    for (const m of this.materials.values()) m.dispose();
  }
}
