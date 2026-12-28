// The range (range.html): blows and shots on zombies, dummies and walls, with the game's own scene, bodies,
// motion and fights (Cataclysm-Vox, read from the checkout beside this repository). There is no engine: the
// events have the form the engine sends. Only bodies falling by physics are tried out here alone (fall.ts).
import * as THREE from 'three';

import { Fall, loadPhysics, physicsReady, type Block, type Push } from './fall';

type BodyPart = 'head' | 'torso' | 'arm' | 'leg';
type Struck = 'flesh' | 'stone' | 'metal' | 'wood' | 'earth';
interface CombatOptions { react: boolean; stop: boolean; shots: boolean; sparks: boolean; blood: 0 | 1 | 2 }
interface WeaponData { category: string[]; weight: number; length: number; damage: Partial<Record<'bash' | 'cut' | 'stab', number>>; flags?: string[]; gun?: string }
interface Handling { hands: 1 | 2; styles: string[]; reach: number }

const note = document.querySelector<HTMLElement>('#note')!;
const game = await Promise.all([
  import('@vox/client/world.ts'), import('@vox/render/appearance.ts'), import('@vox/render/scene.ts'), import('@vox/render/world-scale.ts'), import('@vox/audio/synth.ts'), import('@vox/audio/recipes.ts'), import('@vox/render/combat/weapons.ts'), import('@vox/render/combat/moves.ts'), import('@vox/render/combat/aim.ts'),
]).catch((e: unknown) => { note.textContent = '靶场要用到旁边的 Cataclysm-Vox 仓库，没有找到或无法加载。'; throw e; });
const [{ World }, { Appearance }, { TopDownScene }, { useMetricWorld }, { Synth }, Sound, { handling }, { again }, { aimAt }] = game;

interface Weapon { name: string; id: string | null; hold: string; detail: string; power: number; gun?: 'pistol' | 'rifle' | 'shotgun'; count?: number; handling?: Handling; data?: WeaponData; common?: boolean }
/** A melee weapon, by its data in CDDA's item definitions. */
const melee = (name: string, id: string, power: number, category: string[], weight: number, length: number, damage: WeaponData['damage'], flags: string[] = []): Weapon => {
  const how = handling({ category, weight, length, damage, flags }), { bash = 0, cut = 0, stab = 0 } = damage;
  return { name, id, power, handling: how, data: { category, weight, length, damage, flags }, hold: how.hands === 2 ? 'two' : 'one', detail: stab > Math.max(bash, cut) ? 'stab' : cut > bash ? 'cut' : 'bash' };
};
const WEAPONS: Record<string, Weapon> = {
  fist: { name: '拳头', id: null, hold: '', detail: 'unarmed', power: 0.2 },
  knife: melee('格斗刀', 'knife_combat', 0.4, ['KNIVES'], 270, 30, { stab: 21 }),
  hammer: melee('锤子', 'hammer', 0.5, ['BATONS'], 566, 25, { bash: 9 }),
  machete: melee('砍刀', 'machete', 0.55, ['SHORT_SWORDS'], 839, 61, { cut: 21 }),
  hatchet: melee('短斧', 'hatchet', 0.55, ['HAND_AXES'], 907, 38, { bash: 10, cut: 20 }),
  bat: melee('球棒', 'bat', 0.6, ['MACES'], 940, 86, { bash: 22 }),
  katana: melee('武士刀', 'katana', 0.6, ['LONG_SWORDS'], 1313, 90, { bash: 5, cut: 33 }),
  axe: melee('战斧', 'battleaxe', 1, ['HOOKING_WEAPONRY', 'GREAT_AXES'], 2202, 100, { bash: 19, cut: 38 }),
  sledge: melee('大锤', 'hammer_sledge', 1, ['GREAT_HAMMERS'], 4250, 80, { bash: 50 }, ['ALWAYS_TWOHAND']),
  spear: melee('长矛', 'spear_steel', 0.6, ['SPEARS'], 1500, 180, { bash: 6, stab: 30 }, ['REACH_ATTACK']),
  halberd: melee('长戟', 'halberd', 1, ['HOOKING_WEAPONRY', 'POLEARMS'], 3175, 180, { bash: 15, cut: 49 }, ['REACH_ATTACK', 'ALWAYS_TWOHAND']),
  // What people carry about: struck with, if it comes to that.
  ...Object.fromEntries(([['flashlight', '手电筒', 'one'], ['bottle_plastic', '水瓶', 'one'], ['can_beans', '罐头', 'one'], ['ceramic_mug', '马克杯', 'one'], ['novel_western', '小说', 'one'], ['wrench', '扳手', 'one'], ['pan', '平底锅', 'one'], ['box_medium', '纸箱', 'carry']] as const).map(([id, name, hold]): [string, Weapon] => [id, { ...melee(name, id, 0.3, [], 500, 25, { bash: 4 }), hold, common: true }])),
  pistol: { name: '手枪', id: 'glock_17', hold: 'pistol', detail: '', power: 0.4, gun: 'pistol' },
  shotgun: { name: '霰弹枪', id: 'remington_870', hold: 'rifle', detail: '', power: 1, gun: 'shotgun' },
  rifle: { name: '步枪三连发', id: 'ak47', hold: 'rifle', detail: '', power: 0.55, gun: 'rifle', count: 3 },
};
interface Target { name: string; monster?: string; furniture?: string; struck?: Struck; y: number; blood?: number }
const TARGETS: Record<string, Target> = {
  zombie: { name: '丧尸', monster: 'mon_zombie', y: 6 },
  hulk: { name: '巨尸', monster: 'mon_zombie_hulk', y: 6 },
  dog: { name: '尸犬', monster: 'mon_zombie_dog', y: 6 },
  dummy: { name: '训练假人', furniture: 'f_training_dummy_light', struck: 'wood', y: 6 },
  brick: { name: '砖墙', struck: 'stone', y: 6 },
  metal: { name: '铁墙', struck: 'metal', y: 3 },
  wood: { name: '木墙', struck: 'wood', y: 9 },
};
const PARTS: Record<BodyPart, string> = { head: '头', torso: '躯干', arm: '手臂', leg: '腿' };
/** Where the blow comes from, and which way the struck one looks then (the player is on its -x side). */
const SIDES = { front: ['正面', -1, 0], left: ['它的左侧', 0, -1], right: ['它的右侧', 0, 1], behind: ['背后', 1, 0] } as const;
const SWITCHES: [keyof CombatOptions, string][] = [['react', '受击反应'], ['stop', '命中停顿'], ['shots', '枪口与弹壳'], ['sparks', '火花碎屑']];

// ── The place ───────────────────────────────────────────────────────────────────────────────
const W = 20, H = 13, WALL = 14, FAR = 11;
const feature = (id: string, move: number, color: string, flags: string[] = []) => ({ id, name: id, sym: '#', color, move, looksLike: '', flags });
const ter = [feature('t_null', 0, 'c_black'), feature('t_thconc_floor', 2, 'c_light_gray'), feature('t_brick_wall', 0, 'c_red', ['WALL']), feature('t_wall_metal', 0, 'c_cyan', ['WALL']), feature('t_wall_wood', 0, 'c_brown', ['WALL'])];
const furn = [feature('f_null', 2, 'c_white'), feature('f_training_dummy_light', 0, 'c_brown')];
const items = Object.values(WEAPONS).flatMap((w) => (w.id ? [{ id: w.id, name: w.name, sym: '/', color: 'c_white', cat: w.gun ? 'guns' : 'weapons' }] : []));
const monsters = Object.values(TARGETS).flatMap((t) => (t.monster ? [{ id: t.monster, name: t.name, sym: 'Z', color: 'c_light_green', size: t.monster.endsWith('hulk') ? 5 : t.monster.endsWith('dog') ? 1 : 2, species: ['ZOMBIE'], body: t.monster.endsWith('dog') ? 'dog' : 'human' }] : []));

const appearance = await Appearance.load();
useMetricWorld(appearance.style);
const world = new World(), scene = new TopDownScene(document.querySelector('canvas'), world, appearance);
scene.models.onLoaded = () => scene.refresh();
world.applyCatalog({ ter, furn, trap: [], field: [], item: [null, ...items], monster: [null, ...monsters], vpart: [null] });
world.applyMeta({ type: 'meta', inGame: true, ackSeq: 0, context: 'DEFAULTMODE' });

const state = { weapon: 'machete', target: 'zombie', part: 'torso' as BodyPart | 'any', pace: 1, side: 'front' as keyof typeof SIDES, gap: 1, sound: true, loop: false, physics: false };
let ack = 0, hp = 1, mine = 1, foe = 2, downed = false, dead = false, away = 0;
const place = () => {
  const w = WEAPONS[state.weapon], t = TARGETS[state.target], at = t.monster || t.furniture ? FAR : WALL;
  return { me: w.gun ? at - 5 : at - Math.min(state.gap, w.handling?.reach ?? 1), at, y: t.y };
};
function show(corpse = false): void {
  const { me, at, y } = place(), w = WEAPONS[state.weapon], t = TARGETS[state.target], tiles = new ArrayBuffer(W * H * 16), view = new DataView(tiles);
  for (let i = 0; i < W * H; i++) {
    const x = i % W, row = Math.floor(i / W), o = i * 16;
    view.setUint16(o, x === WALL && row > 0 && row < H - 1 ? (row < 5 ? 3 : row < 8 ? 2 : 4) : 1, true);
    if (t.furniture && x === at && row === y) view.setUint16(o + 2, 1, true);
    view.setUint8(o + 13, 3);
    view.setUint8(o + 14, 17);
  }
  const creatures: object[] = [{ id: 1, kind: 'player', type: 0, name: 'p', pos: [me, y, 0], hp: mine, att: 'self', male: true, move: 'walk', worn: [['tshirt', 'c_dark_gray'], ['jeans', 'c_blue'], ['jacket_leather', 'c_brown'], ['boots', 'c_brown']], ...(w.id ? { wield: w.id, hold: w.hold, weapon: w.data ?? { category: [], weight: 2000, length: 80, damage: {}, gun: w.gun } } : {}) }];
  if (t.monster && !dead) creatures.push({ id: foe, kind: 'monster', type: monsters.findIndex((m) => m.id === t.monster) + 1, name: t.name, pos: [at, y + away, 0], hp, att: 'hostile', ...(downed ? { posture: 'downed' } : {}) });
  layer.setAiming(Boolean(w.gun));
  world.applySnapshot({ type: 'snapshot', ackSeq: ++ack, tiles, header: {
    turn: ack, time: '', season: 0, origin: [0, 0, 0], abs: [0, 0], size: [W, H, 1], vehicles: [], creatures,
    corpses: corpse ? [{ type: t.monster, name: t.name, pos: [at, y, 0] }] : [],
    sky: { daylight: 1, sun: [0.3, 0.6, 0.74], cloud: 0.2, wind: [0, 0], windSpeed: 0, weather: 'clear', precip: 'none', rains: true, nightVision: false, memory: { mode: 'color', dark: [0, 0, 0], light: [255, 255, 255], gamma: 1 } },
    player: { name: 'p', pos: [me, y, 0], hp: 100, stamina: 1, staminaMax: 1, moves: 100, weapon: '', status: [], parts: [] },
  } });
}

/** The ground's slab (map-layer.ts). */
const SLAB = 0.05;

// ── The game's fights, with what is tried out here on top ─────────────────────────────────────
interface View { data: { kind: string }; root: THREE.Object3D; pos: number[]; model: { object: THREE.Object3D; motion?: object } | null; faceToward(dx: number, dz: number, instant?: boolean): void }
const layer = scene.creatures, views = layer.views as Map<number, View>, { fight } = layer, combat = fight.effects;
const follow = scene.rig.follow.bind(scene.rig);
scene.rig.follow = (goal: THREE.Vector3, dt: number) => {
  // Between the two, not on the player.
  const { me, at } = place();
  goal.x += (at - me) / 2;
  return follow(goal, dt);
};
const frame = scene.frame.bind(scene);
scene.frame = (dt: number) => frame(dt * state.pace);
/** Bodies falling by physics, where that is switched on. */
const faller = (view: View) => (model: THREE.Object3D, joints: Map<string, THREE.Object3D>, push: Push, size: number, blocks: Block[]) => {
  if (!physicsReady()) return null;
  const middle = () => layer.group.localToWorld(new THREE.Vector3(view.pos[0], 0, view.pos[1])), here = middle(), wall = new THREE.Vector3(here.x + WALL - place().at, here.y + 1.5, here.z);
  return new Fall(model, joints, { ground: layer.group.getWorldPosition(new THREE.Vector3()).y + SLAB, middle, walls: [new THREE.Box3().setFromCenterAndSize(wall, new THREE.Vector3(0.3, 3, 12))] }, push, size, blocks);
};
const physics = () => { fight.faller = state.physics ? faller : null; };

// ── Blows ───────────────────────────────────────────────────────────────────────────────────
const synth = new Synth();
/** Several things at once are timed by the page's pace. */
const later = (seconds: number, then: () => void) => setTimeout(then, (seconds * 1000) / state.pace);
function noises(w: Weapon, hit: boolean, what: string): void {
  if (!state.sound || !synth.ctx || !synth.sfx) return;
  const now = synth.ctx.currentTime + 0.01;
  if (w.gun) {
    for (let i = 0; i < (w.count ?? 1); i++) Sound.gunshot(synth, synth.sfx, now + i * 0.1, w.gun, true);
    if (hit) Sound.impact(synth, synth.sfx, now + 0.09, what, 0.8);
    return;
  }
  const lands = fight.lands / state.pace;
  Sound.swing(synth, synth.sfx, now + Math.max(0, lands - 0.13), w.power * 9);
  if (hit) Sound.impact(synth, synth.sfx, now + lands, what, 0.7 + w.power * 0.7);
}
function attack(how: 'hit' | 'miss' | 'down' | 'kill' = 'hit'): void {
  const w = WEAPONS[state.weapon], t = TARGETS[state.target], { at, y } = place(), body = Boolean(t.monster);
  if (dead) return reset();
  views.get(1)?.faceToward(1, 0, true);
  if (away) return;
  if (body && !downed) facing();
  const parts = Object.keys(PARTS) as BodyPart[], part = state.part === 'any' ? parts[Math.floor(Math.random() * parts.length)] : state.part, hit = how !== 'miss';
  physics();
  fight.given = { part, ...(t.struck ? { struck: t.struck, hit: true } : {}), power: how === 'kill' || how === 'down' ? Math.max(0.8, w.power) : w.power };
  const events: { type: string; turn: number; data: Record<string, string> }[] = [{ type: 'act', turn: ack, data: { kind: w.gun ? 'shoot' : 'melee', who: '1', x: String(at), y: String(y), z: '0', hit: hit ? '1' : '0', detail: w.detail, count: String(w.count ?? 1), ...(body ? { target: String(foe) } : {}) } }];
  if (body && hit) {
    const damage = Math.round(6 + w.power * 30 * (0.8 + Math.random() * 0.4));
    events.push({ type: 'monster_takes_damage', turn: ack, data: { damage: String(damage) } });
    hp = Math.max(0.05, hp - 0.01);
    if (how === 'kill') { dead = true; events.push({ type: 'act', turn: ack, data: { kind: 'die', who: String(foe) } }); }
    if (how === 'down') { downed = true; later(1.8, () => { downed = false; if (!dead) show(); }); }
  }
  world.applyEvents({ type: 'events', ackSeq: ack, events, messages: [] });
  show();
  // The blood spreads where it lies, once it does.
  if (how === 'kill' && body && hit) { const who = foe; later(0.8, () => { if (dead && foe === who) show(true); }); }
  requestAnimationFrame(() => requestAnimationFrame(() => noises(w, hit, body ? 'flesh' : t.struck === 'metal' ? 'steel' : t.struck ?? 'wood')));
}
/** The target looks where it is to be struck from. */
const facing = () => { const [, dx, dz] = SIDES[state.side]; views.get(foe)?.faceToward(dx, dz, true); };
/** It comes along from four tiles off, and turns to the player. */
function approach(): void {
  if (!TARGETS[state.target].monster) return;
  reset();
  const who = foe, tile = 0.62;
  away = 4;
  show();
  views.get(foe)?.root.position.setZ(place().y + away);
  layer.tileCost = () => tile / 0.2;
  const step = () => {
    if (foe !== who) return;
    if (away > 0) { away--; show(); later(tile, step); } else { layer.tileCost = null; views.get(foe)?.faceToward(-1, 0); }
  };
  later(0.5, step);
}
/** The other strikes back. */
function counter(): void {
  if (!TARGETS[state.target].monster || dead || downed || place().at - place().me > 1 || away) return;
  views.get(foe)?.faceToward(-1, 0, true);
  fight.given = { part: 'torso' };
  mine = Math.max(0.1, mine - 0.02);
  world.applyEvents({ type: 'events', ackSeq: ack, events: [{ type: 'act', turn: ack, data: { kind: 'melee', who: String(foe), target: '1', x: String(place().me), y: String(place().y), z: '0', hit: '1', detail: 'monster', count: '1' } }], messages: [] });
  show();
}
function reset(): void { dead = downed = false; away = 0; layer.tileCost = null; hp = mine = 1; foe++; again(); combat.clear(); show(); look(); later(0.05, aside); }
/** A new target, once its body is there, turned as wanted. */
function aside(): void { if (state.side === 'front' || dead || away) return; if (views.get(foe)?.model) facing(); else later(0.1, aside); }
/** From the side, near enough to see the hands; farther for a shot, so that both are in the picture. */
function look(): void {
  const { me, at } = place();
  scene.camera.position.copy(scene.rig.target).add(new THREE.Vector3(-0.6, 5.2, 6).multiplyScalar(at - me > 1 ? 1.3 : 1));
}

// ── The panel ───────────────────────────────────────────────────────────────────────────────
const panel = document.querySelector<HTMLElement>('#panel')!;
const options: CombatOptions = combat.options;
function draw(): void {
  panel.replaceChildren();
  const back = document.createElement('a');
  back.href = '/';
  back.textContent = '← 模型工作室';
  panel.append(back);
  const row = (title: string, buttons: [string, boolean | null, () => void, string?][]) => {
    const h = document.createElement('h2'), box = document.createElement('div');
    h.textContent = title;
    box.className = 'row';
    for (const [text, on, press, name] of buttons) {
      const b = document.createElement('button');
      b.textContent = text;
      if (on !== null) b.setAttribute('aria-pressed', String(on));
      if (name) b.className = name;
      b.onclick = () => { press(); b.blur(); draw(); };
      box.append(b);
    }
    panel.append(h, box);
  };
  const flip = (key: 'sound' | 'loop') => () => { state[key] = !state[key]; };
  const arms = (title: string, of: (w: Weapon) => boolean) => row(title, Object.entries(WEAPONS).filter(([, w]) => of(w)).map(([k, w]) => [w.name, state.weapon === k, () => { state.weapon = k; reset(); }]));
  arms('单手', (w) => !w.gun && !w.common && w.handling?.hands !== 2);
  arms('双手', (w) => w.handling?.hands === 2);
  arms('日常物品', (w) => Boolean(w.common));
  arms('枪', (w) => Boolean(w.gun));
  row('目标', Object.entries(TARGETS).map(([k, t]) => [t.name, state.target === k, () => { state.target = k; reset(); }]));
  if (TARGETS[state.target].monster) row('打中哪里', [['随机', state.part === 'any', () => { state.part = 'any'; }], ...(Object.entries(PARTS) as [BodyPart, string][]).map(([k, n]): [string, boolean, () => void] => [n, state.part === k, () => { state.part = k; }])]);
  if (TARGETS[state.target].monster) row('从哪边打', (Object.entries(SIDES) as [keyof typeof SIDES, (typeof SIDES)[keyof typeof SIDES]][]).map(([k, [n]]) => [n, state.side === k, () => { state.side = k; reset(); }]));
  if ((WEAPONS[state.weapon].handling?.reach ?? 1) > 1) row('距离', [1, 2].map((n) => [n === 1 ? '贴身（1 格）' : '隔一格（2 格）', state.gap === n, () => { state.gap = n; reset(); }]));
  row('动作', [['攻击（空格）', null, () => attack(), 'go'], ...(TARGETS[state.target].monster ? [['打空', null, () => attack('miss')], ['击倒', null, () => attack('down')], ['击杀', null, () => attack('kill')], ['还手', null, counter], ['走过来', null, approach]] as [string, null, () => void][] : []), ['重置', null, reset], ['自动重复', state.loop, flip('loop')]]);
  row('倒地', [['用动作', !state.physics, () => { state.physics = false; }], ['用物理', state.physics, () => { state.physics = true; }]]);
  row('效果', [...SWITCHES.map(([k, n]): [string, boolean, () => void] => [n, Boolean(options[k]), () => { (options[k] as boolean) = !options[k]; }]), ['声音', state.sound, flip('sound')]]);
  row('血迹', ([[0, '无'], [1, '少'], [2, '多']] as const).map(([n, name]) => [name, options.blood === n, () => { options.blood = n; }]));
  row('速度', [[1, '正常'], [0.3, '慢'], [0.1, '很慢']].map(([n, name]) => [name as string, state.pace === n, () => { state.pace = n as number; }]));
}
window.addEventListener('keydown', (e: KeyboardEvent) => { if (e.code === 'Space') { e.preventDefault(); attack(); } });
setInterval(() => { if (state.loop && !downed) attack(); }, 1500);

draw();
show();
scene.start();
void loadPhysics();
const loaded = () => scene.mapReady && scene.debugInfo().pendingModels === 0 && [...views.values()].every((v) => v.model);
const wait = setInterval(() => {
  if (!loaded()) return;
  clearInterval(wait);
  look();
  layer.setAiming(Boolean(WEAPONS[state.weapon].gun));
  note.hidden = true;
}, 200);
/** For the browser test and pictures. */
Object.assign(window, { range: { state, options, attack, counter, approach, reset, draw, ready: () => note.hidden, aimAt, moves: (id?: number) => { const v = views.get(id ?? foe); return v ? fight.movesOf(v) : null; }, view: (id?: number) => views.get(id ?? foe), active: () => combat.active || scene.animator.active > 0, scene } });
