import { test, expect, openSite, accessibleNames, SIM_PAGES } from './fixtures';

test('meter pill appears above the composer with an o200k count', async ({ context, extPage }) => {
  const { page } = await openSite(context, extPage, 'chatgptLive');
  await expect(page.locator('artifact-meter')).toHaveCount(1, { timeout: 15_000 });
  // The pill sits in normal flow directly before the composer form.
  const next = await page.evaluate(() => document.querySelector('artifact-meter')?.nextElementSibling?.tagName);
  expect(next).toBe('FORM');
  await expect.poll(() => accessibleNames(page, /^Context meter:/), { timeout: 15_000 }).toHaveLength(1);
  const [label] = await accessibleNames(page, /^Context meter:/);
  // No plan is detectable on fixtures, so the limit shows as unknown, never guessed.
  expect(label).toMatch(/^Context meter: \d+(\.\d+k)? \/ unknown$/);
});

test('draft tokens update while typing', async ({ context, extPage }) => {
  const { page } = await openSite(context, extPage, 'chatgptLive');
  await expect.poll(() => accessibleNames(page, /^Context meter:/), { timeout: 15_000 }).toHaveLength(1);
  const before = (await accessibleNames(page, /^Context meter:/))[0]!;
  await page.locator('#prompt-textarea').click();
  await page.keyboard.type('Lorem ipsum dolor sit amet consectetur adipiscing elit');
  await expect.poll(async () => (await accessibleNames(page, /^Context meter:/))[0], { timeout: 10_000 }).not.toBe(before);
});

test('ChatGPT controls stay with the chat composer through canvas and navigation changes', async ({ context, extPage }) => {
  const { page } = await openSite(context, extPage, 'chatgptLive');
  const meter = page.locator('artifact-meter');
  const bar = page.locator('artifact-composer-bar');
  const placement = 'artifact-composer-bar + artifact-meter + form:has(#prompt-textarea)';
  await expect(page.locator(placement)).toHaveCount(1);
  await page.evaluate(() => {
    const template = document.querySelector<HTMLTemplateElement>('#canvas-template')!;
    document.querySelector('[data-message-id="a1c"]')!.append(template.content.cloneNode(true));
  });
  await expect(page.locator('#canvas-editor')).toBeVisible();
  await expect(page.locator(placement)).toHaveCount(1);

  await page.locator('#prompt-textarea').evaluate((el) => { (el as HTMLElement).hidden = true; });
  await expect(meter).toHaveCount(0);
  await expect(bar).toHaveCount(0);
  await page.locator('form:has(#prompt-textarea)').evaluate((form) => {
    const replacement = form.cloneNode(true) as HTMLFormElement;
    replacement.querySelector('#prompt-textarea')!.removeAttribute('hidden');
    form.replaceWith(replacement);
  });
  await expect(page.locator(placement)).toHaveCount(1);
  await page.locator('#canvas-editor').evaluate((el) => el.remove());
  await expect(page.locator(placement)).toHaveCount(1);

  await page.goto(SIM_PAGES.chatgptSim!.url);
  await expect(page.locator('artifact-meter + form:has(#prompt-textarea)')).toHaveCount(1);
});
