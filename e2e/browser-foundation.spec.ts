import { writeFile } from 'node:fs/promises';
import { test, expect, openSite, sendToTab } from './fixtures';

test('runs Self-test from the toolbar popup and opens the side panel', async ({ context, extPage, extensionId }, testInfo) => {
  const { page, tabId } = await openSite(context, extPage, 'chatgptLive');
  await sendToTab(extPage, tabId, { type: 'content:read' });
  await page.bringToFront();
  const info = await extPage.evaluate(async () => ({
    id: chrome.runtime.id,
    manifest: chrome.runtime.getManifest(),
    permissions: await chrome.permissions.getAll(),
  }));
  expect(info.id).toBe(extensionId);
  expect(info.id).toMatch(/^[a-p]{32}$/);
  expect(info.manifest.version).toMatch(/^\d+\.\d+\.\d+$/);
  expect(info.permissions.permissions).toEqual(expect.arrayContaining(['downloads', 'scripting', 'sidePanel', 'storage']));
  expect(info.permissions.origins).toContain('https://chatgpt.com/*');
  await writeFile(testInfo.outputPath('extension.json'), JSON.stringify(info, null, 2));

  await extPage.evaluate(async (id) => {
    const tab = await chrome.tabs.get(id);
    await chrome.action.openPopup({ windowId: tab.windowId });
  }, tabId);
  await expect.poll(() => extPage.evaluate(() => chrome.extension.getViews({ type: 'popup' })[0]?.document.querySelector('h1')?.textContent)).toBe('ChatGPT');
  await extPage.evaluate(() => {
    const popup = chrome.extension.getViews({ type: 'popup' })[0]!;
    const button = [...popup.document.querySelectorAll('button')].find((b) => b.textContent?.trim() === chrome.i18n.getMessage('selftest_run'));
    button!.click();
  });
  const report = () => extPage.evaluate(() => chrome.extension.getViews({ type: 'popup' })[0]?.document.querySelector('pre.report')?.textContent);
  await expect.poll(report).toContain('PASS chatgpt.composer');
  await writeFile(testInfo.outputPath('self-test.txt'), (await report())!);

  await extPage.evaluate(() => {
    const popup = chrome.extension.getViews({ type: 'popup' })[0]!;
    const button = [...popup.document.querySelectorAll('button')].find((b) => b.textContent?.trim() === chrome.i18n.getMessage('menu_open_panel'));
    button!.click();
  });
  const panels = () => extPage.evaluate(() => chrome.runtime.getContexts({ contextTypes: ['SIDE_PANEL'] }));
  await expect.poll(async () => (await panels()).map((panel) => panel.documentUrl)).toContain(
    `chrome-extension://${extensionId}/sidepanel.html`,
  );
  await writeFile(testInfo.outputPath('side-panel.json'), JSON.stringify(await panels(), null, 2));
});
