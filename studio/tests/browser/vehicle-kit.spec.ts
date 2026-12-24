// The vehicle panel: a sedan put together from its CDDA parts is broken, opened, taken apart and
// rebuilt by hand. Uses the library's own model. Screenshots: build/kit-*.png.
import { expect, test } from '../support/browser-fixture';

interface Kit { selected: string | null; mounted: Record<string, { id: string; broken: boolean; open: boolean }[]>; shown: string[]; turned: Record<string, number> }

test('a sedan is taken apart in the panel', async ({ page, browserLog }) => {
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 1500, height: 900 });
  await page.goto('/?kind=vehicle&id=car_sedan&lang=zh_CN&inspect=0');
  await expect.poll(() => page.evaluate('Boolean(window.__editor?.ready && window.__editor.measure && window.__editor.kit)'), { timeout: 60_000 }).toBe(true);
  const kit = () => page.evaluate('window.__editor.kit') as Promise<Kit>;
  const panel = page.locator('#ed-kit'), press = (name: string) => panel.getByRole('button', { name, exact: true }).click();
  await expect(panel).toBeVisible();
  const whole = await kit();
  expect(whole.shown).toContain('door@0,-1/glass');
  expect(whole.shown.filter((s) => s.includes('broken'))).toEqual([]);
  await page.screenshot({ path: 'build/kit-whole.png' });

  await press('撞坏');
  expect((await kit()).shown).toContain('door@0,-1/body-broken');
  await page.screenshot({ path: 'build/kit-crashed.png' });
  await press('加固改装');
  await press('打开车门');
  await expect.poll(async () => (await kit()).turned['door@0,2']).toBe(1);
  expect((await kit()).shown).toContain('door@0,2/bars');
  await page.screenshot({ path: 'build/kit-rebuilt.png' });
  await press('只剩车架');
  await page.screenshot({ path: 'build/kit-bare.png' });
  await press('完整');

  // From the side the middle of the car is a door: pick it, take it off, weld a board in.
  await page.locator('[data-view="side"]').click();
  await page.waitForTimeout(300);
  const box = (await page.locator('#ed-canvas').boundingBox())!;
  const at = await page.evaluate(() => (window as unknown as { __editor: { project(key: string): [number, number] } }).__editor.project('door@0,2'));
  await page.mouse.click(box.x + at[0], box.y + at[1]);
  await expect.poll(async () => (await kit()).selected).toBe('door@0,2');
  await press('拆下');
  expect((await kit()).shown.filter((s) => s.startsWith('door@0,2'))).toEqual([]);
  await panel.locator('#ed-kit-part').selectOption('door_opaque');
  expect((await kit()).shown).toContain('door@0,2/panel');
  await panel.locator('#ed-kit-part').selectOption('door');
  await press('拉上');
  expect((await kit()).shown).toContain('door@0,2/curtain-closed');
  await panel.getByRole('button', { name: '墨绿' }).click();
  await page.waitForTimeout(200);
  await page.screenshot({ path: 'build/kit-part.png' });

  // In the close-up too; another vehicle has no panel.
  await page.locator('[data-inspect]').click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'build/kit-close.png' });
  await page.evaluate("window.__editor.select('vehicle', 'car_fbi')");
  await expect(panel).toBeHidden();
  expect(browserLog.errors).toEqual([]);
});
