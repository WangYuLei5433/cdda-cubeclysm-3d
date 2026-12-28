// The range (range.html): each weapon strikes each kind of target with the sample effects, without errors.
// It uses the game's checkout beside this repository; skipped without it. Pictures in studio/build/range-*.png.
import { existsSync } from 'node:fs';
import { expect, test } from '@playwright/test';

test.skip(!existsSync(process.env.VOX_DIR ?? '../../Cataclysm-Vox/src'), 'no Cataclysm-Vox checkout');

test.describe.configure({ mode: 'parallel' });

test('blows and shots on the range', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.setViewportSize({ width: 1200, height: 760 });
  await page.goto('/range.html');
  const run = (code: string) => page.evaluate(`(() => { const r = window.range; ${code}; })()`);
  await expect.poll(() => page.evaluate('window.range?.ready() ?? false'), { timeout: 90_000 }).toBe(true);
  const shots: [string, string, string, string, number[]][] = [
    ['machete-arm', 'machete', 'zombie', 'attack()', [180, 260, 420]], ['axe-head', 'axe', 'zombie', 'attack()', [250, 340, 600]], ['fist', 'fist', 'zombie', 'attack()', [150, 260]],
    ['pistol', 'pistol', 'zombie', 'attack()', [30, 100, 300]], ['shotgun-down', 'shotgun', 'zombie', "attack('down')", [30, 130, 700]], ['rifle-metal', 'rifle', 'metal', 'attack()', [60, 130, 330]],
    ['shotgun-brick', 'shotgun', 'brick', 'attack()', [30, 90, 200]], ['axe-wood', 'axe', 'wood', 'attack()', [600, 700]], ['dog', 'machete', 'dog', 'attack()', [240, 340]], ['kill', 'axe', 'hulk', "attack('kill')", [300, 900]], ['kill-physics', 'axe', 'zombie', "attack('kill')", [600, 1500]], ['walk', 'machete', 'zombie', 'approach()', [1500, 2600]], ['counter', 'machete', 'zombie', 'counter()', [400, 600]],
  ];
  for (const [name, weapon, target, how, times] of shots) {
    await run(`r.state.weapon = '${weapon}'; r.state.target = '${target}'; r.state.part = '${/arm|head/.exec(name)?.[0] ?? 'torso'}'; r.state.pace = 1; r.state.physics = ${name.endsWith('physics')}; r.reset(); r.draw()`);
    await page.waitForTimeout(900);
    await expect.poll(() => page.evaluate('window.range.scene.debugInfo().pendingModels'), { timeout: 30_000 }).toBe(0);
    await expect.poll(() => page.evaluate('window.range.active()'), { timeout: 15_000 }).toBe(false);
    // A tenth of the pace: the pictures are of the moments wanted.
    await run(`r.state.pace = 0.1; r.${how}`);
    const from = Date.now();
    for (const t of times) {
      await page.waitForTimeout(Math.max(0, t * 10 - (Date.now() - from)));
      await page.screenshot({ path: `build/range-${name}-${t}.png` });
    }
  }
  // The dead lie on the tile the engine names, by the clips as by physics.
  for (const physics of [false, true]) {
    await run(`r.state.weapon = 'axe'; r.state.target = 'zombie'; r.state.part = 'torso'; r.state.pace = 1; r.state.physics = ${physics}; r.reset()`);
    await page.waitForTimeout(900);
    await expect.poll(() => page.evaluate('window.range.scene.debugInfo().pendingModels'), { timeout: 30_000 }).toBe(0);
    await run("r.attack('kill')");
    await page.waitForTimeout(4500);
    const off = await page.evaluate<number>(`(() => {
      const corpses = window.range.scene.creatures.corpses, body = corpses.at(11, 6), trunk = body.getObjectByName('body');
      const p = corpses.group.worldToLocal(trunk.localToWorld(trunk.position.clone().set(0, 0.95, 0)));
      return Math.hypot(p.x - 11, p.z - 6);
    })()`);
    expect(off, physics ? 'physics' : 'clips').toBeLessThan(0.1);
  }
  expect(errors).toEqual([]);
});

/** Every frame of a blow: points of the weapon inside its owner, the left hand's way off the shaft, and how near its end comes to where it is aimed (m). */
const METER = `(() => {
  const r = window.range, me = r.moves(1).motion, item = me.held.item, foe = r.view(), at = (o) => o.getWorldPosition(me.model.position.clone());
  const body = me.joints.get('body'), girth = me.held.girth();
  body.updateWorldMatrix(true, true);
  const inside = item.points.filter((p) => girth.inside(body.worldToLocal(item.group.localToWorld(p.clone())), -0.01)).length;
  const grip = item.group.localToWorld(item.at.clone()), along = item.group.localToWorld(item.at.clone().add(item.tip)).sub(grip).normalize(), hand = at(me.joints.get('handL').getObjectByName('gripL')).sub(grip);
  const far = Math.max(...item.points.map((p) => p.clone().sub(item.at).dot(item.tip)));
  // Its striking end: the outer third (a halberd's head is long).
  const spot = foe && foe.model && r.aimAt(foe.model.object, r.state.part, at(r.view(1).root));
  const near = spot ? Math.min(...[1, 0.9, 0.8, 0.7].map((k) => item.group.localToWorld(item.at.clone().addScaledVector(item.tip, far * k)).distanceTo(spot))) : 9;
  return { inside, off: hand.addScaledVector(along, -hand.dot(along)).length(), near };
})()`;

for (const [weapon, both] of [['knife', false], ['hammer', false], ['machete', false], ['bat', true], ['katana', true], ['axe', true], ['sledge', true], ['spear', true], ['halberd', true]] as const) {
  test(`${weapon}: clear of the body, in the hands, and on its target`, async ({ page }) => {
    await page.goto('/range.html');
    await expect.poll(() => page.evaluate('window.range?.ready() ?? false'), { timeout: 90_000 }).toBe(true);
    for (const target of ['zombie', 'dog']) {
      await page.evaluate(`(() => { const r = window.range; Object.assign(r.state, { weapon: '${weapon}', target: '${target}', part: 'torso', pace: 1, sound: false }); r.reset(); r.draw(); })()`);
      await page.waitForTimeout(1200);
      await expect.poll(() => page.evaluate('window.range.scene.debugInfo().pendingModels'), { timeout: 30_000 }).toBe(0);
      const worst = await page.evaluate<{ inside: number; off: number; near: number }>(`new Promise((done) => {
        const r = window.range, from = performance.now(), worst = { inside: 0, off: 0, near: 9 };
        r.state.pace = 0.4;
        r.attack();
        const look = () => {
          const m = ${METER};
          worst.inside = Math.max(worst.inside, m.inside); worst.off = Math.max(worst.off, m.off); worst.near = Math.min(worst.near, m.near);
          if (performance.now() - from < 3200) requestAnimationFrame(look); else done(worst);
        };
        look();
      })`);
      // A few of some hundred points may brush the coat for a frame.
      expect(worst.inside, `${target}: inside the body`).toBeLessThanOrEqual(4);
      if (both) expect(worst.off, `${target}: the left hand off the shaft`).toBeLessThan(0.13);
      expect(worst.near, `${target}: past its target`).toBeLessThan(0.25);
    }
  });
}

test('one struck from the side turns to who struck it, on its feet', async ({ page }) => {
  await page.goto('/range.html');
  await expect.poll(() => page.evaluate('window.range?.ready() ?? false'), { timeout: 90_000 }).toBe(true);
  await page.evaluate("(() => { const r = window.range; Object.assign(r.state, { weapon: 'hammer', side: 'left', sound: false }); r.reset(); })()");
  await page.waitForTimeout(1500);
  const yaw = () => page.evaluate<number>('window.range.view().root.rotation.y');
  expect(Math.abs(Math.abs(await yaw()) - Math.PI)).toBeLessThan(0.05);
  await page.evaluate('window.range.attack()');
  await page.waitForTimeout(2200);
  expect(Math.sin(await yaw())).toBeLessThan(-0.99);
  expect(await page.evaluate<number>('window.range.moves().feet.steps')).toBeGreaterThan(1);
});
