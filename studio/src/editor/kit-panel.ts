// The vehicle panel over the stage: a car put together from its CDDA parts (src/mesh/kit.ts) is
// taken apart here. A click on the car picks a part; the panel breaks it, takes it off or puts
// another in its place, opens the doors, draws the curtains and paints the car.
import type { KitPreset, KitSlot, VehicleKit } from '../mesh/kit';
import { t } from './i18n';
import { esc } from './inspector';

const PRESETS: [KitPreset, string][] = [['whole', t('完整')], ['crashed', t('撞坏')], ['stripped', t('缺门缺轮')], ['rebuilt', t('加固改装')], ['bare', t('只剩车架')]];
const COLORS: [number, string][] = [[0x9a3b30, t('砖红')], [0x4d6a80, t('灰蓝')], [0xd8d0bd, t('米白')], [0x3e5a46, t('墨绿')], [0x9da2a6, t('银灰')], [0x34373b, t('炭黑')]];
const hex = (c: number) => `#${c.toString(16).padStart(6, '0')}`;

export class KitPanel {
  private kit: VehicleKit | null = null;
  private preset: KitPreset | null = 'whole';

  /** `known`: every CDDA part id; `nameOf`: a part's name in the interface language. */
  constructor(private readonly host: HTMLElement, private readonly known: readonly string[], private readonly nameOf: (id: string) => string) {
    host.addEventListener('click', (e) => this.click((e.target as HTMLElement).closest('button')));
    host.addEventListener('change', (e) => {
      const el = e.target as HTMLSelectElement;
      if (el.id !== 'ed-kit-part' || !this.kit?.selected) return;
      this.preset = null;
      this.kit.replace(this.kit.selected, el.value || null);
      this.render();
      host.querySelector<HTMLElement>('#ed-kit-part')?.focus();
    });
  }

  show(kit: VehicleKit | null): void {
    this.kit = kit;
    this.preset = 'whole';
    this.host.hidden = !kit;
    this.render();
  }

  pick(slot: KitSlot | null): void {
    this.kit?.select(slot);
    this.render();
  }

  private click(b: HTMLButtonElement | null): void {
    const kit = this.kit;
    if (!kit || !b) return;
    const d = b.dataset, slot = kit.selected;
    if (d.preset) {
      this.preset = d.preset as KitPreset;
      kit.preset(this.preset);
    } else if (d.color) kit.setColor(Number(d.color));
    else if (d.doors !== undefined) kit.setOpen(!kit.anyOpen);
    else if (slot) {
      this.preset = null;
      if (d.state === 'off') kit.replace(slot, null);
      else if (d.state) kit.setBroken(slot, d.state === 'broken');
      else if (d.open !== undefined) kit.setOpen(!kit.partOf(slot)?.open, slot);
      else if (d.curtain) kit.setCurtain(slot, d.curtain as 'none' | 'open' | 'closed');
    }
    // Keep the keyboard where it was: the buttons are drawn anew.
    const at = [...this.host.querySelectorAll('button')].indexOf(b);
    this.render();
    this.host.querySelectorAll('button')[at]?.focus();
  }

  private render(): void {
    const kit = this.kit;
    if (!kit) {
      this.host.innerHTML = '';
      return;
    }
    const button = (data: string, label: string, on: boolean) => `<button type="button" ${data} class="${on ? 'on' : ''}" aria-pressed="${on}">${label}</button>`;
    this.host.innerHTML = `
      <h3>${t('车辆状态')}</h3>
      <div class="row">${PRESETS.map(([k, l]) => button(`data-preset="${k}"`, l, k === this.preset)).join('')}</div>
      <div class="row">${button('data-doors', t('打开车门'), kit.anyOpen)}</div>
      <div class="row">${COLORS.map(([c, l]) => `<button type="button" class="swatch ${c === kit.color ? 'on' : ''}" aria-pressed="${c === kit.color}" data-color="${c}" title="${l}" aria-label="${l}" style="background:${hex(c)}"></button>`).join('')}</div>
      <h3>${t('零件')}</h3>${this.part(kit, button)}`;
  }

  private part(kit: VehicleKit, button: (data: string, label: string, on: boolean) => string): string {
    const slot = kit.selected;
    if (!slot) return `<p class="hint">${t('点车上的任意位置，可以弄坏、拆下或换成别的零件。')}</p>`;
    const part = kit.partOf(slot), curtain = kit.curtainOf(slot);
    const breaks = slot.looks.some((l) => l.state === 'broken');
    // What is mounted there but cannot be drawn is never offered.
    const options = kit.choices(slot, this.known).map((id) => [id, this.nameOf(id)] as const).sort((a, b) => a[1].localeCompare(b[1]));
    return `
      <select id="ed-kit-part" aria-label="${t('换成')}"><option value="">${t('（空）')}</option>${options.map(([id, name]) => `<option value="${esc(id)}" ${id === part?.id ? 'selected' : ''}>${esc(name)} · ${esc(id)}</option>`).join('')}</select>
      <div class="row">${button('data-state="ok"', t('完好'), Boolean(part && !part.broken))}${breaks ? button('data-state="broken"', t('损坏'), Boolean(part?.broken)) : ''}${button('data-state="off"', t('拆下'), !part)}${kit.opens(slot) ? button('data-open', t('打开'), Boolean(part?.open)) : ''}</div>
      ${kit.takesCurtain(slot) ? `<div class="row"><label>${t('窗帘')}</label>${button('data-curtain="none"', t('没有'), !curtain)}${button('data-curtain="open"', t('拉开'), Boolean(curtain?.open))}${button('data-curtain="closed"', t('拉上'), Boolean(curtain && !curtain.open))}</div>` : ''}`;
  }
}
