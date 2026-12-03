import { test, expect } from '@playwright/test';
import fs from 'node:fs';

const manifest = JSON.parse(fs.readFileSync('dist/manifest.json', 'utf8'));
function loadVariantConfigs() {
  const configs = {};
  for (const set of ['catalog', 'presets']) {
    const directory = `variants/${set}`;
    if (!fs.existsSync(directory)) continue;
    for (const file of fs.readdirSync(directory).filter(file => file.endsWith('.json'))) {
      const name = file.replace(/\.json$/, '');
      configs[name] = JSON.parse(fs.readFileSync(`${directory}/${file}`, 'utf8'));
      configs[name]._set = set;
    }
  }
  return configs;
}
const variantConfigs = loadVariantConfigs();

function collectErrors(page) {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('requestfailed', request => {
    const failure = request.failure()?.errorText || '';
    if (failure === 'net::ERR_ABORTED') return; // Benign navigation/image cancellation.
    if (!request.url().startsWith('data:')) errors.push(`${request.method()} ${request.url()}: ${failure}`);
  });
  return errors;
}

async function openNav(page, viewId) {
  await page.locator(`.pv-nav-item[data-view="${viewId}"]`).click();
  await expect(page.locator('.app-view.active')).toHaveId(viewId);
  if (await page.locator('#page-guide-overlay.visible').isVisible()) await page.locator('#page-guide-close').click();
}

for (const [name, entry] of Object.entries(manifest.entries)) {
  test(`${name}: standalone boot and desktop screenshot`, async ({ page }, testInfo) => {
    const errors = collectErrors(page);
    await page.goto('/' + entry.stable);
    await expect(page.locator('.window-shell')).toBeVisible();
    const initial = name === 'full' ? 'dashboard-view' : (entry.initialView || entry.modules[0]);
    await expect(page.locator('.app-view.active')).toHaveId(initial);
    await expect(page.locator('.pv-nav-item')).toHaveCount(entry.modules.length);
    if (entry.variantOf) {
      const config = variantConfigs[name];
      const configs = config.modules || [config];
      await expect(page.locator('#page-guide-title')).toHaveText(configs[Math.max(0, entry.modules.indexOf(initial))].guide.title);
    }
    if (await page.locator('#page-guide-overlay.visible').isVisible()) await page.locator('#page-guide-close').click();
    if (name === 'bpms') {
      await expect(page.locator('#form-paper')).toContainText('فرم درخواست خرید');
      await openNav(page, 'workflow-view');
      await expect(page.locator('#wf-root')).toContainText('درخواست خرید');
      await openNav(page, 'performance-view');
      await expect(page.locator('#performance-body')).toContainText('سالانه');
    }
    if (name === 'crm') {
      await expect(page.locator('.chat-header-name')).toHaveText('مشتری آوین');
      await openNav(page, 'project-view');
      await expect(page.locator('#project-board')).toContainText('سرنخ‌ها');
      await expect(page.locator('#project-board')).toContainText('شرکت آوین');
      await openNav(page, 'inbox-view');
      await expect(page.locator('#inbox-tbody')).toContainText('شرکت آوین');
      await openNav(page, 'performance-view');
      await expect(page.locator('#performance-body')).toContainText('سالانه');
    }
    if (name === 'personnel') {
      await expect(page.locator('#form-paper')).toContainText('فرم درخواست مرخصی');
      await openNav(page, 'performance-view');
      await expect(page.locator('#performance-body')).toContainText('ماهانه');
      await openNav(page, 'inbox-view');
      await expect(page.locator('#inbox-tbody')).toContainText('پرونده پرسنلی');
    }
    if (name === 'documentation-system') {
      await expect(page.locator('#inbox-tbody')).toContainText('مصوبه جلسه هیئت مدیره');
      await page.locator('[data-inbox-action="register"]').click();
      await page.locator('#dms-register-form [name="title"]').fill('گزارش جلسه فنی');
      await page.locator('#dms-register-form [name="type"]').selectOption({ label: 'گزارش' });
      await page.locator('#dms-register-form [name="access"]').selectOption({ label: 'مشاهده و ارجاع' });
      await page.locator('#dms-register-form [name="owner"]').fill('واحد فنی');
      await page.locator('#dms-register-form [name="note"]').fill('اسناد و صورتجلسه‌های فنی پروژه.');
      await page.locator('#dms-register-form button[type="submit"]').click();
      await expect(page.locator('#inbox-tbody')).toContainText('DMS-003');
      await expect(page.locator('#inbox-tbody')).toContainText('گزارش جلسه فنی');
    }
    if (name === 'meeting-management-system') {
      await expect(page.locator('#wf-root')).toContainText('دعوت و برگزاری جلسه');
      await openNav(page, 'project-view');
      await expect(page.locator('#project-board')).toContainText('مصوبات باز');
      await openNav(page, 'messenger-view');
      await expect(page.locator('.chat-header-name')).toHaveText('دستور جلسه');
      await openNav(page, 'performance-view');
      await expect(page.locator('#performance-body')).toContainText('ماهانه');
    }
    if (name === 'performance-evaluation') {
      await expect(page.locator('#form-paper')).toContainText('فرم ارزیابی عملکرد');
      await openNav(page, 'performance-view');
      await expect(page.locator('#performance-body')).toContainText('سالانه');
      await openNav(page, 'workflow-view');
      await expect(page.locator('#wf-root')).toContainText('ارزیابی عملکرد سالانه');
    }
    if (name === 'hr') {
      await expect(page.locator('#inbox-tbody')).toContainText('پرونده پرسنلی');
      await openNav(page, 'workflow-view');
      await expect(page.locator('#wf-root')).toContainText('استخدام و ثبت اطلاعات');
      await page.locator('[data-wf-samples-btn]').click();
      await expect(page.locator('.ui-popover')).toContainText('تسویه و خروج از سازمان');
      await page.locator('[data-wf-samp="offboarding"]').click();
      await expect(page.locator('#wf-root')).toContainText('تسویه و خروج از سازمان');
      await openNav(page, 'performance-view');
      await expect(page.locator('#performance-body')).toContainText('ماهانه');
      await openNav(page, 'messenger-view');
      await expect(page.locator('.chat-header-name')).toHaveText('منابع انسانی');
      await openNav(page, 'form-view');
      await expect(page.locator('#form-paper')).toContainText('فرم درخواست مرخصی');
    }
    if (name === 'personnel-mission') await expect(page.locator('#form-paper')).toContainText('فرم ماموریت اداری');
    if (name === 'personnel-review') await expect(page.locator('#form-paper')).toContainText('فرم ارزیابی عملکرد');
    if (name === 'project-managment') {
      await page.locator('#project-toolbar [data-mode="gantt"]').click();
      await expect(page.locator('#project-board .project-gantt-row').first()).toBeVisible();
    }
    await page.screenshot({ path: testInfo.outputPath(`${name}-desktop.png`), fullPage: true });
    expect(errors).toEqual([]);
  });
}

test('full widget: every view opens without browser errors', async ({ page }, testInfo) => {
  const errors = collectErrors(page);
  await page.goto('/peyvand-full.html');
  await page.locator('#page-guide-close').click();
  const viewIds = ['dashboard-view', 'create-doc-view', 'inbox-view', 'project-view', 'form-view', 'workflow-view', 'messenger-view', 'performance-view', 'more-features-view', 'modules-view'];
  for (const viewId of viewIds) {
    await page.locator(`.pv-nav-item[data-view="${viewId}"]`).click();
    await expect(page.locator('.app-view.active')).toHaveId(viewId);
    if (await page.locator('#page-guide-overlay.visible').isVisible()) await page.locator('#page-guide-close').click();
    if (viewId === 'workflow-view') {
      await expect(page.locator('#wf-root .wf-canvas-wrap')).toBeVisible();
      await page.screenshot({ path: testInfo.outputPath('full-workflow-desktop.png'), fullPage: true });
    }
  }
  await page.locator('[data-browser-action="back"]').click();
  await expect(page.locator('.app-view.active')).toHaveId('more-features-view');
  await page.locator('[data-browser-action="forward"]').click();
  await expect(page.locator('.app-view.active')).toHaveId('modules-view');
  await page.locator('[data-browser-action="refresh"]').click();
  await expect(page.locator('.app-view.active')).toHaveId('dashboard-view');
  expect(errors).toEqual([]);
});

test('standalone workflow: mobile layout and popup stay within viewport', async ({ page }, testInfo) => {
  const errors = collectErrors(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/' + manifest.entries.workflow.stable);
  await page.locator('#page-guide-close').click();
  await expect(page.locator('.app-view.active')).toHaveId('workflow-view');
  const shell = await page.locator('.window-shell').boundingBox();
  expect(shell.x).toBeGreaterThanOrEqual(0);
  expect(shell.x + shell.width).toBeLessThanOrEqual(391);
  await page.locator('[data-wf-edit]').first().click();
  await expect(page.locator('#wf-pop-back.open')).toBeVisible();
  const popup = await page.locator('#wf-pop-active').boundingBox();
  expect(popup.x).toBeGreaterThanOrEqual(0);
  expect(popup.x + popup.width).toBeLessThanOrEqual(391);
  await page.screenshot({ path: testInfo.outputPath('workflow-mobile-popup.png'), fullPage: true });
  await page.locator('#wf-pop-ok').click();
  expect(errors).toEqual([]);
});

test('iframe parent: transparent fullscreen, popup containment, and exit restoration', async ({ page }, testInfo) => {
  const errors = collectErrors(page);
  await page.goto('/__parent__?module=workflow');
  const widget = page.frameLocator('#widget');
  await widget.locator('#page-guide-close').click();
  await widget.locator('.win-btn.max').click();
  await expect(widget.locator('#__pvFsWrap')).toBeVisible();
  await expect(page.locator('#widget')).toHaveAttribute('data-full', 'true');
  const background = await widget.locator('#__pvFsWrap').evaluate(element => getComputedStyle(element).backgroundColor);
  expect(background).toBe('rgba(0, 0, 0, 0)');

  await widget.locator('[data-wf-edit]').first().click();
  await expect(widget.locator('#wf-pop-back.open')).toBeVisible();
  const shell = await widget.locator('.window-shell.is-fs').boundingBox();
  const popup = await widget.locator('#wf-pop-active').boundingBox();
  expect(popup.x).toBeGreaterThanOrEqual(shell.x - 2);
  expect(popup.x + popup.width).toBeLessThanOrEqual(shell.x + shell.width + 2);
  await page.screenshot({ path: testInfo.outputPath('workflow-iframe-fullscreen.png'), fullPage: true });
  await widget.locator('#wf-pop-ok').click();
  await widget.locator('.win-btn.max').click();
  await expect(widget.locator('#__pvFsWrap')).toHaveCount(0);
  await expect(page.locator('#widget')).toHaveAttribute('data-full', 'false');
  await expect(widget.locator('.hero-visual > .window-shell')).toBeVisible();
  expect(errors).toEqual([]);
});

test('full widget: lazy chunks load once on demand and share form/project dependencies', async ({ page }) => {
  const errors = collectErrors(page);
  const requests = [];
  await page.addInitScript(() => { window.__pvDisableIdlePrefetch = true; });
  page.on('request', request => { if (request.url().includes('/assets/chunks/')) requests.push(request.url()); });
  await page.goto('/peyvand-full.html');
  await page.locator('#page-guide-close').click();
  expect(requests).toHaveLength(0);

  for (const viewId of ['inbox-view', 'workflow-view', 'project-view', 'form-view', 'performance-view']) {
    await page.locator(`.pv-nav-item[data-view="${viewId}"]`).click();
    await expect(page.locator('.app-view.active')).toHaveId(viewId);
    if (await page.locator('#page-guide-overlay.visible').isVisible()) await page.locator('#page-guide-close').click();
  }
  expect(new Set(requests).size).toBe(4);
  expect(requests).toHaveLength(4);
  expect(requests.some(url => url.includes('/inbox.'))).toBe(true);
  expect(requests.some(url => url.includes('/workflow.'))).toBe(true);
  expect(requests.some(url => url.includes('/form-project.'))).toBe(true);
  expect(requests.some(url => url.includes('/performance.'))).toBe(true);

  await page.locator('.pv-nav-item[data-view="dashboard-view"]').click();
  await page.locator('.pv-nav-item[data-view="workflow-view"]').click();
  await expect(page.locator('.app-view.active')).toHaveId('workflow-view');
  expect(requests).toHaveLength(4);
  expect(errors).toEqual([]);
});

test('full widget: hover prefetch loads without mounting or refetching', async ({ page }) => {
  const errors = collectErrors(page);
  const requests = [];
  await page.addInitScript(() => { window.__pvDisableIdlePrefetch = true; });
  page.on('request', request => { if (request.url().includes('/assets/chunks/')) requests.push(request.url()); });
  await page.goto('/peyvand-full.html');
  await page.locator('#page-guide-close').click();
  await page.locator('.pv-nav-item[data-view="inbox-view"]').hover();
  await expect.poll(() => requests.length).toBe(1);
  await expect(page.locator('.app-view.active')).toHaveId('dashboard-view');
  await page.locator('.pv-nav-item[data-view="inbox-view"]').click();
  await expect(page.locator('.app-view.active')).toHaveId('inbox-view');
  expect(requests).toHaveLength(1);
  expect(errors).toEqual([]);
});

test('full widget: idle prefetch warms all lazy chunks without changing the view', async ({ page }) => {
  const errors = collectErrors(page);
  const requests = [];
  await page.addInitScript(() => { window.requestIdleCallback = callback => setTimeout(callback, 50); });
  page.on('request', request => { if (request.url().includes('/assets/chunks/')) requests.push(request.url()); });
  await page.goto('/peyvand-full.html');
  await expect.poll(() => new Set(requests).size, { timeout: 15_000 }).toBe(4);
  await expect(page.locator('.app-view.active')).toHaveId('dashboard-view');
  expect(errors).toEqual([]);
});

test('staging server: Brotli, gzip, immutable assets, and 304 revalidation', async ({ request }) => {
  const stable = await request.get('/peyvand-full.html', { headers: { 'Accept-Encoding': 'br' } });
  expect(stable.status()).toBe(200);
  expect(stable.headers()['content-encoding']).toBe('br');
  expect(stable.headers()['cache-control']).toBe('no-cache');
  const etag = stable.headers()['etag'];
  expect(etag).toBeTruthy();

  const revalidated = await request.get('/peyvand-full.html', { headers: { 'If-None-Match': etag, 'Accept-Encoding': 'br' } });
  expect(revalidated.status()).toBe(304);
  expect(await revalidated.body()).toHaveLength(0);

  const hashed = await request.get('/' + manifest.entries.full.hashed, { headers: { 'Accept-Encoding': 'gzip' } });
  expect(hashed.status()).toBe(200);
  expect(hashed.headers()['content-encoding']).toBe('gzip');
  expect(hashed.headers()['cache-control']).toBe('public, max-age=31536000, immutable');

  const chunkEntry = Object.values(manifest.chunks)[0];
  const chunk = await request.get('/' + chunkEntry.url, { headers: { 'Accept-Encoding': 'br' } });
  expect(chunk.status()).toBe(200);
  expect(chunk.headers()['content-encoding']).toBe('br');
  expect(chunk.headers()['cache-control']).toBe('public, max-age=31536000, immutable');
  expect(chunk.headers()['content-type']).toContain('application/javascript');
});
