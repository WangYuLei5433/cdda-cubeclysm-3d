// The close-up: small objects open in it, a drag turns them, the wheel zooms, large objects stay
// on their tile. Uses the library's own models. Screenshots: build/inspect-*.png.
import type { Page } from '@playwright/test';

import { expect, test } from '../support/browser-fixture';

const ready = 'Boolean(window.__editor?.ready && window.__editor.measure)';
type Inspect = { active: boolean; zoom: number; turned: number[] };
const inspect = (page: Page) => page.evaluate('window.__editor.inspect') as Promise<Inspect>;
const caption = (page: Page) => page.locator('#ed-measure');

async function open(page: Page, query: string): Promise<{ x: number; y: number }> {
  await page.setViewportSize({ width: 1500, height: 900 });
  await page.goto(`/?${query}&lang=zh_CN`);
  await expect.poll(() => page.evaluate(ready), { timeout: 60_000 }).toBe(true);
  const box = (await page.locator('#ed-canvas').boundingBox())!;
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

test('an item is turned, zoomed and reset by hand', async ({ page, browserLog }) => {
  test.setTimeout(90_000);
  const c = await open(page, 'kind=item&id=glock_19');
  const start = await inspect(page);
  expect(start.active).toBe(true);
  await expect(caption(page)).toContainText('cm');
  await page.screenshot({ path: 'build/inspect-glock.png' });

  await page.mouse.move(c.x, c.y);
  await page.mouse.down();
  await page.mouse.move(c.x + 180, c.y + 60, { steps: 6 });
  await page.waitForTimeout(150); // held still: no glide after letting go
  await page.mouse.up();
  const turned = await inspect(page);
  expect(turned.turned).not.toEqual(start.turned);
  expect(turned.zoom).toBeCloseTo(start.zoom, 5);
  await page.waitForTimeout(200);
  expect((await inspect(page)).turned).toEqual(turned.turned);

  // With the cursor on the empty backdrop the object stays in view; on the object, its point does.
  await page.mouse.move(c.x - 380, c.y);
  for (let i = 0; i < 2; i++) await page.mouse.wheel(0, -150);
  await page.waitForTimeout(400);
  await page.screenshot({ path: 'build/inspect-glock-turned.png' });
  await page.mouse.move(c.x, c.y);
  for (let i = 0; i < 4; i++) await page.mouse.wheel(0, -150);
  await expect.poll(async () => (await inspect(page)).zoom).toBeGreaterThan(start.zoom * 3);
  await page.screenshot({ path: 'build/inspect-glock-close.png' });

  await page.mouse.dblclick(c.x, c.y);
  await expect.poll(async () => (await inspect(page)).zoom).toBeCloseTo(start.zoom, 5);
  expect((await inspect(page)).turned).toEqual(start.turned);
  expect(browserLog.errors).toEqual([]);
});

test('the button leaves the close-up, and small objects remember it', async ({ page }) => {
  test.setTimeout(90_000);
  await open(page, 'kind=item&id=glock_19');
  await expect(page.locator('[data-toggle="wall"]')).toHaveCount(0);
  await page.locator('[data-inspect]').click();
  expect((await inspect(page)).active).toBe(false);
  await expect(page.locator('[data-toggle="wall"]')).toBeVisible();
  await expect(caption(page)).toContainText('墙高');
  await page.screenshot({ path: 'build/inspect-off.png' });
  await page.reload();
  await expect.poll(() => page.evaluate(ready), { timeout: 60_000 }).toBe(true);
  expect((await inspect(page)).active).toBe(false);
  await page.locator('[data-inspect]').click();
  expect((await inspect(page)).active).toBe(true);
});

test('a large object stays on its tile until asked', async ({ page }) => {
  test.setTimeout(90_000);
  await open(page, 'kind=monster&id=mon_zombie');
  expect((await inspect(page)).active).toBe(false);
  const m = await page.evaluate('window.__editor.measure');
  await page.locator('[data-inspect]').click();
  expect((await inspect(page)).active).toBe(true);
  await page.screenshot({ path: 'build/inspect-zombie.png' });
  // From one object to the next: measured on its tile, not as it was turned.
  await page.evaluate("window.__editor.select('item', 'glock_19')");
  await expect.poll(() => page.evaluate('window.__editor.ready && window.__editor.selected.id')).toBe('glock_19');
  await page.evaluate("window.__editor.select('monster', 'mon_zombie')");
  await expect.poll(async () => JSON.stringify(await page.evaluate('window.__editor.measure'))).toBe(JSON.stringify(m));
});
