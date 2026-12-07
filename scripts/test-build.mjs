import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { JSDOM, VirtualConsole } from 'jsdom';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const build = spawnSync(process.execPath, ['scripts/build.mjs'], { cwd: ROOT, stdio: 'inherit' });
if (build.status !== 0) throw new Error('Build failed');
const manifest = JSON.parse(fs.readFileSync(path.join(DIST, 'manifest.json'), 'utf8'));
const fullBytes = manifest.entries.full.bytes;
assert.ok(manifest.entries.full.gzip <= 70 * 1024, 'Full widget exceeded the 70 KiB initial gzip budget');
const totalLazyGzip = manifest.entries.full.gzip + Object.values(manifest.chunks).reduce((sum, chunk) => sum + chunk.gzip, 0);
assert.ok(totalLazyGzip <= 110 * 1024, `Full widget exceeded the 110 KiB total lazy-payload budget: ${totalLazyGzip}`);
for (const [name, entry] of Object.entries(manifest.entries)) {
  if (name === 'full') continue;
  const budget = 42 * 1024 + Math.max(0, entry.modules.length - 1) * 10 * 1024;
  assert.ok(entry.gzip <= budget, `${name} exceeded its gzip budget of ${budget} bytes`);
}
function loadVariantConfigs() {
  const configs = {};
  for (const set of ['catalog', 'presets']) {
    const directory = path.join(ROOT, 'variants', set);
    if (!fs.existsSync(directory)) continue;
    for (const file of fs.readdirSync(directory).filter(file => file.endsWith('.json'))) {
      const name = path.basename(file, '.json');
      configs[name] = JSON.parse(fs.readFileSync(path.join(directory, file), 'utf8'));
      configs[name]._set = set;
    }
  }
  return configs;
}
const variantConfigs = loadVariantConfigs();

function loadDom(file, errors) {
  const virtualConsole = new VirtualConsole();
  virtualConsole.on('jsdomError', error => errors.push(error.stack || error.message));
  return new JSDOM(fs.readFileSync(file, 'utf8'), {
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    url: 'https://example.test/widget/',
    virtualConsole,
    beforeParse(window) {
      window.matchMedia = () => ({ matches: false, addEventListener() {}, addListener() {} });
      window.HTMLCanvasElement.prototype.getContext = () => ({ font: '', measureText: text => ({ width: String(text).length * 7 }) });
      window.HTMLElement.prototype.scrollIntoView = function () {};
      window.requestAnimationFrame = callback => setTimeout(() => callback(Date.now()), 0);
      window.__pvDisableIdlePrefetch = true;
      window.fetch = async input => {
        const url = new URL(input, window.location.href);
        const relative = url.pathname.replace(/^\/(?:widget\/)?/, '').replace(/^\/+/, '');
        const file = path.join(DIST, relative);
        const ok = relative.startsWith('assets/chunks/') && fs.existsSync(file);
        return { ok, status: ok ? 200 : 404, text: async () => ok ? fs.readFileSync(file, 'utf8') : '' };
      };
      window.addEventListener('error', event => errors.push(event.error?.stack || event.message));
    }
  });
}

async function waitForView(document, viewId, timeout = 2000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    if (document.querySelector('.app-view.active')?.id === viewId) return;
    await new Promise(resolve => setTimeout(resolve, 25));
  }
  throw new Error(`Timed out waiting for view ${viewId}: ${document.querySelector('.app-view.active')?.id}`);
}

async function waitForText(document, selector, text, timeout = 2000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    if (document.querySelector(selector)?.textContent.includes(text)) return;
    await new Promise(resolve => setTimeout(resolve, 25));
  }
  throw new Error(`Timed out waiting for text ${text} in ${selector}`);
}

function click(document, selector) {
  const element = document.querySelector(selector);
  assert.ok(element, `Missing clickable element: ${selector}`);
  if (typeof element.click === 'function') element.click();
  else element.dispatchEvent(new element.ownerDocument.defaultView.MouseEvent('click', { bubbles: true, cancelable: true }));
}

const moduleAssertions = {
  'dashboard-view': document => assert.ok(document.querySelector('#dashboard-view .dash-grid')),
  'create-doc-view': document => assert.equal(document.querySelectorAll('#create-doc-view .cd-group').length, 4),
  'inbox-view': document => assert.ok(document.querySelectorAll('#inbox-tbody tr').length > 0),
  'project-view': document => assert.ok(document.querySelectorAll('#project-board .kanban-card').length > 0),
  'form-view': document => {
    assert.ok(document.querySelector('#form-paper')?.innerHTML.length > 100);
    assert.ok(document.querySelector('#form-toolbox')?.children.length > 0);
  },
  'workflow-view': document => assert.ok(document.querySelector('#wf-root .wf-canvas-wrap')),
  'process-view': document => assert.ok(document.querySelector('#process-root .process-layout')),
  'customer-view': document => assert.ok(document.querySelector('#customer-root .customer-layout')),
  'employee-view': document => assert.ok(document.querySelector('#employee-root .employee-layout')),
  'meeting-view': document => assert.ok(document.querySelector('#meeting-root .meeting-layout')),
  'portfolio-view': document => assert.ok(document.querySelector('#portfolio-root .portfolio-layout')),
  'evaluation-view': document => assert.ok(document.querySelector('#evaluation-root .evaluation-scorecard')),
  'lifecycle-view': document => assert.ok(document.querySelector('#lifecycle-root .lifecycle-layout')),
  'messenger-view': document => assert.ok(document.querySelectorAll('#chat-sidebar .chat-contact').length >= 2),
  'performance-view': document => assert.ok(document.querySelector('#performance-body .perf-hero')),
  'more-features-view': document => assert.ok(document.querySelectorAll('#more-features-view .feature-card').length > 0),
  'modules-view': document => assert.ok(document.querySelectorAll('#modules-view .modules-layout .feature-card').length > 0),
};

async function checkEntry(name, entry) {
  const stable = path.join(DIST, entry.stable);
  const hashed = path.join(DIST, entry.hashed);
  assert.ok(fs.existsSync(stable), `${name}: stable entry missing`);
  assert.ok(fs.existsSync(hashed), `${name}: hashed entry missing`);
  const html = fs.readFileSync(stable, 'utf8');
  assert.equal(html, fs.readFileSync(hashed, 'utf8'), `${name}: stable and hashed contents differ`);
  assert.ok(!/__PV_[A-Z_]+__/.test(html), `${name}: unresolved placeholder`);
  assert.ok(!html.includes('pic/New folder'), `${name}: duplicate image path leaked`);
  if (entry.modules.length === 1) assert.ok(entry.bytes < fullBytes, `${name}: standalone is not smaller than full`);

  const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)];
  scripts.forEach((match, index) => new vm.Script(match[1], { filename: `${name}-script-${index + 1}` }));
  if (name === 'full') {
    const appScript = scripts.find(match => match[1].includes('PV_MODULE_META'))[1];
    for (const token of ['data-wf-edit', 'data-inbox-folder', 'data-form-key', 'data-proj-method', 'perf-kpi-grid']) {
      assert.ok(!appScript.includes(token), `full: lazy implementation leaked into initial script: ${token}`);
    }
    for (const viewId of ['inbox-view', 'project-view', 'form-view', 'workflow-view', 'performance-view']) {
      assert.ok(html.includes(`id="${viewId}"`), `full: initial HTML missing ${viewId}`);
    }
    assert.deepEqual(Object.keys(manifest.chunks).sort(), ['form-project', 'inbox', 'performance', 'workflow']);
    for (const [chunkName, chunk] of Object.entries(manifest.chunks)) {
      const code = fs.readFileSync(path.join(DIST, chunk.url.replace(/^\/+/, '')), 'utf8');
      new vm.Script(code, { filename: `${chunkName}.js` });
    }
  }
  for (const match of html.matchAll(/(?:src|href)="(\/assets\/[^\"]+)"/g)) {
    const relative = match[1].replace(/^\/+/, '');
    assert.ok(fs.existsSync(path.join(DIST, relative)), `${name}: missing asset ${match[1]}`);
  }

  const errors = [];
  const dom = loadDom(stable, errors);
  const { document } = dom.window;
  await new Promise(resolve => setTimeout(resolve, 200));
  const initialView = name === 'full' ? 'dashboard-view' : (entry.initialView || entry.modules[0]);
  assert.equal(document.querySelector('.app-view.active')?.id, initialView, `${name}: wrong initial view`);
  assert.equal(document.querySelectorAll('.pv-nav-item').length, entry.modules.length, `${name}: wrong navigation count`);
  if (name !== 'full' && entry.modules.length === 1) assert.ok(document.body.classList.contains('pv-single-module'), `${name}: single-mode class missing`);
  if (entry.variantOf) {
    const config = variantConfigs[name];
    assert.ok(config, `${name}: variant config missing`);
    const configs = config.modules || [config];
    assert.deepEqual(entry.baseModules, configs.map(item => item.module || item.name || config.module), `${name}: base modules changed`);
    for (const [index, moduleConfig] of configs.entries()) {
      assert.deepEqual(entry.moduleOptions[entry.modules[index]], moduleConfig.options || {}, `${name}: options changed for ${entry.modules[index]}`);
    }
    if (configs.length === 1) assert.deepEqual(entry.options, configs[0].options || {}, `${name}: options changed`);
    const initialIndex = Math.max(0, entry.modules.indexOf(initialView));
    await waitForText(document, '#page-guide-title', configs[initialIndex].guide.title);
    assert.equal(document.querySelector('#page-guide-title')?.textContent, configs[initialIndex].guide.title, `${name}: variant guide was not applied`);
  }
  moduleAssertions[initialView](document);

  if (name === 'bpms') {
    assert.ok(document.querySelector('#form-paper')?.textContent.includes('فرم درخواست خرید'));
    click(document, '.pv-nav-item[data-view="workflow-view"]');
    await new Promise(resolve => setTimeout(resolve, 40));
    assert.ok(document.querySelector('#wf-root')?.textContent.includes('درخواست خرید'));
    click(document, '.pv-nav-item[data-view="process-view"]');
    await new Promise(resolve => setTimeout(resolve, 40));
    assert.ok(document.querySelector('#process-root .process-layout'));
    click(document, '.pv-nav-item[data-view="performance-view"]');
    await new Promise(resolve => setTimeout(resolve, 40));
    assert.ok(document.querySelector('#performance-body')?.textContent.includes('سالانه'));
  }
  if (name === 'crm') {
    assert.equal(document.querySelector('.chat-header-name')?.textContent, 'مشتری آوین');
    click(document, '.pv-nav-item[data-view="project-view"]');
    await new Promise(resolve => setTimeout(resolve, 40));
    assert.ok(document.querySelector('#project-board')?.textContent.includes('سرنخ‌ها'));
    assert.ok(document.querySelector('#project-board')?.textContent.includes('شرکت آوین'));
    click(document, '.pv-nav-item[data-view="customer-view"]');
    await new Promise(resolve => setTimeout(resolve, 40));
    assert.ok(document.querySelector('#customer-root')?.textContent.includes('شرکت آوین'));
    click(document, '.pv-nav-item[data-view="inbox-view"]');
    await new Promise(resolve => setTimeout(resolve, 40));
    assert.ok(document.querySelector('#inbox-tbody')?.textContent.includes('شرکت آوین'));
    click(document, '[data-inbox-action="new-record"]');
    const crmForm = document.querySelector('.pv-form-dialog');
    crmForm.elements.namedItem('title').value = 'مشتری جدید آزمایشی';
    submitDialogForm(crmForm);
    assert.ok(document.querySelector('#inbox-tbody')?.textContent.includes('مشتری جدید آزمایشی'));
    click(document, '.pv-nav-item[data-view="performance-view"]');
    await new Promise(resolve => setTimeout(resolve, 40));
    assert.ok(document.querySelector('#performance-body')?.textContent.includes('سالانه'));
  }
  if (name === 'personnel') {
    assert.ok(document.querySelector('#form-paper')?.textContent.includes('فرم درخواست مرخصی'));
    click(document, '.pv-nav-item[data-view="employee-view"]');
    await new Promise(resolve => setTimeout(resolve, 40));
    assert.ok(document.querySelector('#employee-root')?.textContent.includes('علی رضایی'));
    click(document, '.pv-nav-item[data-view="performance-view"]');
    await new Promise(resolve => setTimeout(resolve, 40));
    assert.ok(document.querySelector('#performance-body')?.textContent.includes('ماهانه'));
    click(document, '.pv-nav-item[data-view="inbox-view"]');
    await new Promise(resolve => setTimeout(resolve, 40));
    assert.ok(document.querySelector('#inbox-tbody')?.textContent.includes('پرونده پرسنلی'));
  }
  if (name === 'documentation-system') {
    assert.ok(document.querySelector('#inbox-tbody')?.textContent.includes('مصوبه جلسه هیئت مدیره'));
    click(document, '[data-inbox-action="register"]');
    const form = document.querySelector('#dms-register-form');
    assert.ok(form, `${name}: document registration form missing`);
    form.elements.namedItem('title').value = 'گزارش جلسه فنی';
    form.elements.namedItem('type').value = 'گزارش';
    form.elements.namedItem('access').value = 'مشاهده و ارجاع';
    form.elements.namedItem('owner').value = 'واحد فنی';
    form.elements.namedItem('note').value = 'اسناد و صورتجلسه‌های فنی پروژه.';
    form.dispatchEvent(new form.ownerDocument.defaultView.Event('submit', { bubbles: true, cancelable: true }));
    assert.ok(document.querySelector('#inbox-tbody')?.textContent.includes('DMS-003'), `${name}: document code was not generated`);
    assert.ok(document.querySelector('#inbox-tbody')?.textContent.includes('گزارش جلسه فنی'));
    const newRow = [...document.querySelectorAll('#inbox-tbody tr')].find(row => row.textContent.includes('DMS-003'));
    newRow.click();
    click(document, '[data-inbox-edit-current]');
    const editForm = document.querySelector('.pv-form-dialog');
    editForm.elements.namedItem('title').value = 'گزارش جلسه فنی — ویرایش‌شده';
    editForm.elements.namedItem('note').value = 'نسخه دوم با اصلاحات تایید شد.';
    submitDialogForm(editForm);
    assert.ok(document.querySelector('#inbox-letter-body')?.textContent.includes('نسخه: ۲'), `${name}: document version was not incremented`);
    click(document, '#inbox-letter-back');
  }
  if (name === 'meeting-management-system') {
    assert.ok(document.querySelector('#wf-root')?.textContent.includes('دعوت و برگزاری جلسه'));
    click(document, '.pv-nav-item[data-view="meeting-view"]');
    await new Promise(resolve => setTimeout(resolve, 40));
    assert.ok(document.querySelector('#meeting-root')?.textContent.includes('جلسه بررسی عملکرد فصل'));
    click(document, '.pv-nav-item[data-view="project-view"]');
    await new Promise(resolve => setTimeout(resolve, 40));
    assert.ok(document.querySelector('#project-board')?.textContent.includes('مصوبات باز'));
    click(document, '.pv-nav-item[data-view="inbox-view"]');
    await new Promise(resolve => setTimeout(resolve, 40));
    assert.ok(document.querySelector('#inbox-tbody')?.textContent.includes('جلسه بررسی عملکرد فصل'));
    click(document, '[data-inbox-action="new-record"]');
    const meetingForm = document.querySelector('.pv-form-dialog');
    meetingForm.elements.namedItem('title').value = 'جلسه پیگیری ریسک';
    submitDialogForm(meetingForm);
    assert.ok(document.querySelector('#inbox-tbody')?.textContent.includes('جلسه پیگیری ریسک'));
    click(document, '.pv-nav-item[data-view="messenger-view"]');
    await new Promise(resolve => setTimeout(resolve, 40));
    assert.equal(document.querySelector('.chat-header-name')?.textContent, 'دستور جلسه');
    click(document, '.pv-nav-item[data-view="performance-view"]');
    await new Promise(resolve => setTimeout(resolve, 40));
    assert.ok(document.querySelector('#performance-body')?.textContent.includes('ماهانه'));
  }
  if (name === 'performance-evaluation') {
    assert.ok(document.querySelector('#form-paper')?.textContent.includes('فرم ارزیابی عملکرد'));
    click(document, '.pv-nav-item[data-view="evaluation-view"]');
    await new Promise(resolve => setTimeout(resolve, 40));
    assert.ok(document.querySelector('#evaluation-root .evaluation-scorecard'));
    click(document, '.pv-nav-item[data-view="performance-view"]');
    await new Promise(resolve => setTimeout(resolve, 40));
    assert.ok(document.querySelector('#performance-body')?.textContent.includes('سالانه'));
    click(document, '.pv-nav-item[data-view="workflow-view"]');
    await new Promise(resolve => setTimeout(resolve, 40));
    assert.ok(document.querySelector('#wf-root')?.textContent.includes('ارزیابی عملکرد سالانه'));
  }
  if (name === 'hr') {
    assert.ok(document.querySelector('#inbox-tbody')?.textContent.includes('پرونده پرسنلی'));
    click(document, '.pv-nav-item[data-view="lifecycle-view"]');
    await new Promise(resolve => setTimeout(resolve, 40));
    assert.ok(document.querySelector('#lifecycle-root')?.textContent.includes('استخدام و ورود'));
    click(document, '.pv-nav-item[data-view="workflow-view"]');
    await new Promise(resolve => setTimeout(resolve, 40));
    assert.ok(document.querySelector('#wf-root')?.textContent.includes('استخدام و ثبت اطلاعات'));
    click(document, '[data-wf-samples-btn]');
    assert.ok(document.querySelector('.ui-popover')?.textContent.includes('تسویه و خروج از سازمان'));
    assert.ok(document.querySelector('.ui-popover')?.textContent.includes('اخطار و اقدام اصلاحی'));
    assert.ok(document.querySelector('.ui-popover')?.textContent.includes('بازنشستگی و پایان خدمت'));
    assert.ok(document.querySelector('.ui-popover')?.textContent.includes('بهداشت و HSE'));
    click(document, '[data-wf-samp="offboarding"]');
    assert.ok(document.querySelector('#wf-root')?.textContent.includes('تسویه و خروج از سازمان'));
    click(document, '.pv-nav-item[data-view="performance-view"]');
    await new Promise(resolve => setTimeout(resolve, 40));
    assert.ok(document.querySelector('#performance-body')?.textContent.includes('ماهانه'));
    click(document, '.pv-nav-item[data-view="messenger-view"]');
    await new Promise(resolve => setTimeout(resolve, 40));
    assert.equal(document.querySelector('.chat-header-name')?.textContent, 'منابع انسانی');
    click(document, '.pv-nav-item[data-view="form-view"]');
    await new Promise(resolve => setTimeout(resolve, 40));
    assert.ok(document.querySelector('#form-paper')?.textContent.includes('فرم درخواست مرخصی'));
  }
  if (name === 'personnel-mission') {
    assert.ok(document.querySelector('#form-paper')?.textContent.includes('فرم ماموریت اداری'));
  }
  if (name === 'personnel-review') {
    assert.ok(document.querySelector('#form-paper')?.textContent.includes('فرم ارزیابی عملکرد'));
  }
  if (name === 'project-managment') {
    click(document, '#project-toolbar [data-mode="gantt"]');
    assert.ok(document.querySelectorAll('#project-board .project-gantt-row').length > 0, `${name}: gantt view failed`);
    click(document, '.pv-nav-item[data-view="portfolio-view"]');
    await new Promise(resolve => setTimeout(resolve, 40));
    assert.ok(document.querySelector('#portfolio-root')?.textContent.includes('اتوماسیون اداری پیوند'));
  }

  if (name === 'full') {
    for (const viewId of entry.modules) {
      click(document, `.pv-nav-item[data-view="${viewId}"]`);
      await waitForView(document, viewId);
      assert.equal(document.querySelector('.app-view.active')?.id, viewId, `full: failed to open ${viewId}`);
      moduleAssertions[viewId](document);
    }
    click(document, '[data-browser-action="back"]');
    assert.equal(document.querySelector('.app-view.active')?.id, 'more-features-view', 'full: browser back failed');
    click(document, '[data-browser-action="forward"]');
    assert.equal(document.querySelector('.app-view.active')?.id, 'modules-view', 'full: browser forward failed');
    click(document, '[data-browser-action="refresh"]');
    assert.equal(document.querySelector('.app-view.active')?.id, 'dashboard-view', 'full: soft refresh failed');
  }

  if (initialView === 'dashboard-view') {
    click(document, '[data-dashboard-widget-btn]');
    assert.ok(document.querySelectorAll('.ui-popover [data-card-toggle]').length > 0, `${name}: widget picker did not open`);
    click(document, '.ui-popover [data-card-toggle]');
    assert.equal(document.querySelector('#dashboard-view .pv-card').style.display, 'none', `${name}: widget toggle failed`);
    click(document, '.ui-popover [data-card-toggle]');
    document.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    click(document, '#desktop-hub-btn');
    assert.ok(document.querySelector('#desktop-hub-panel.open'), `${name}: notification hub did not open`);
    click(document, '#desktop-hub-btn');
    assert.ok(!document.querySelector('#desktop-hub-panel.open'), `${name}: notification hub did not close`);
    click(document, '#desktop-profile-btn');
    click(document, '.profile-popup-row');
    assert.ok(document.querySelector('.profile-detail'), `${name}: profile detail action failed`);
    document.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  }
  if (initialView === 'create-doc-view') {
    click(document, '[data-create-doc-new]');
    let createForm = document.querySelector('.pv-form-dialog');
    createForm.elements.namedItem('prefix').value = 'TEST';
    submitDialogForm(createForm);
    assert.ok(document.querySelector('#create-doc-status')?.textContent.includes('TEST'), `${name}: numbering pattern failed`);
    click(document, '#create-doc-view .cd-sub[data-doc-tile]');
    createForm = document.querySelector('.pv-form-dialog');
    createForm.elements.namedItem('title').value = 'نامه آزمایشی';
    submitDialogForm(createForm);
    assert.ok(document.querySelector('#create-doc-status')?.textContent.includes('نامه آزمایشی'), `${name}: document creation failed`);
    click(document, '[data-create-doc-search]');
    createForm = document.querySelector('.pv-form-dialog');
    createForm.elements.namedItem('query').value = 'نامه آزمایشی';
    submitDialogForm(createForm);
    assert.ok(document.querySelector('.create-doc-result')?.textContent.includes('نامه آزمایشی'), `${name}: document search failed`);
  }
  if (initialView === 'inbox-view') {
    click(document, '[data-inbox-action="folder"]');
    assert.ok(document.querySelector('.ui-popover [data-inbox-folder]'), `${name}: folder picker did not open`);
    click(document, '.ui-popover [data-inbox-folder]');
    assert.ok(!document.querySelector('.ui-popover.open'), `${name}: folder picker did not close`);
  }
  if (initialView === 'project-view') {
    click(document, '#project-toolbar [data-mode="scrum"]');
    assert.ok(document.querySelector('#project-board .project-scrum-grid'), `${name}: scrum mode failed`);
  }
  if (initialView === 'form-view') {
    click(document, '[data-form-templates-btn]');
    assert.ok(document.querySelector('.ui-popover [data-form-key]'), `${name}: form templates did not open`);
    click(document, '[data-form-key="purchase"]');
    assert.ok(document.querySelector('#form-paper')?.innerHTML.length > 100, `${name}: form template did not render`);
    dropFormField(dom, 'text', 'text');
    click(document, '[data-form-field-settings]');
    const fieldForm = document.querySelector('.pv-form-dialog');
    fieldForm.elements.namedItem('label').value = 'عنوان کالا';
    fieldForm.elements.namedItem('required').value = 'true';
    submitDialogForm(fieldForm);
    assert.equal(document.querySelector('#form-paper .field-input')?.getAttribute('placeholder'), 'عنوان کالا', `${name}: field settings failed`);
    const downloads = captureDownloads(dom);
    click(document, '[data-form-export]');
    assertDemoDisabled(document, downloads);
  }
  if (initialView === 'workflow-view') {
    click(document, '[data-wf-edit]');
    assert.ok(document.querySelector('#wf-pop-back.open'), `${name}: workflow popup did not open`);
    click(document, '#wf-pop-ok');
    assert.ok(!document.querySelector('#wf-pop-back.open'), `${name}: workflow popup did not close`);
  }
  if (initialView === 'messenger-view') {
    const secondContact = document.querySelectorAll('#chat-sidebar .chat-contact')[1];
    assert.ok(secondContact, `${name}: second chat contact missing`);
    const expectedName = secondContact.querySelector('.chat-contact-name')?.textContent;
    secondContact.click();
    assert.equal(document.querySelector('.chat-header-name')?.textContent, expectedName, `${name}: chat thread did not change`);
    const input = document.querySelector('#chat-input');
    input.value = 'پیام آزمایشی';
    click(document, '#chat-send-btn');
    assert.ok(document.querySelector('#chat-messages')?.textContent.includes('پیام آزمایشی'), `${name}: chat send failed`);
    click(document, '[data-group-chat-btn]');
    const groupForm = document.querySelector('.pv-form-dialog');
    groupForm.elements.namedItem('name').value = 'گروه آزمایشی';
    submitDialogForm(groupForm);
    assert.equal(document.querySelector('.chat-header-name')?.textContent, 'گروه آزمایشی', `${name}: group creation failed`);
    click(document, '[data-chat-search-btn]');
    const searchForm = document.querySelector('.pv-form-dialog');
    searchForm.elements.namedItem('query').value = 'گروه';
    submitDialogForm(searchForm);
    assert.ok(document.querySelector('.chat-search-result'), `${name}: chat search failed`);
  }
  if (initialView === 'performance-view') {
    click(document, '[data-perf-period="year"]');
    assert.ok(document.querySelector('#performance-body')?.textContent.includes('سالانه'), `${name}: performance period failed`);
    click(document, '[data-perf-edit-goals]');
    const goalForm = document.querySelector('.pv-form-dialog');
    goalForm.elements.namedItem('total').value = '10';
    goalForm.elements.namedItem('done').value = '8';
    goalForm.elements.namedItem('composite').value = '90';
    submitDialogForm(goalForm);
    assert.ok(document.querySelector('#performance-body')?.textContent.includes('۸۰٪'), `${name}: goal editing failed`);
    const downloads = captureDownloads(dom);
    click(document, '[data-perf-export]');
    assertDemoDisabled(document, downloads);
  }
  if (initialView === 'more-features-view') {
    click(document, '.integration-config-btn');
    const integrationForm = document.querySelector('.pv-form-dialog');
    integrationForm.elements.namedItem('enabled').value = 'true';
    submitDialogForm(integrationForm);
    assert.ok(document.querySelector('.integration-status[data-state="active"]'), `${name}: integration configuration failed`);
    click(document, '[data-more-feature="services"]');
    const serviceForm = document.querySelector('.pv-form-dialog');
    serviceForm.elements.namedItem('enabled').value = 'true';
    submitDialogForm(serviceForm);
    assert.ok(document.querySelector('.integration-connection-result'), `${name}: topbar service configuration failed`);
  }
  if (initialView === 'modules-view') {
    click(document, '[data-module-settings]');
    const moduleForm = document.querySelector('.pv-form-dialog');
    moduleForm.elements.namedItem('access').value = 'کاربران';
    submitDialogForm(moduleForm);
    assert.ok(document.querySelector('.module-status[data-state="active"]'), `${name}: module configuration failed`);
  }

  await new Promise(resolve => setTimeout(resolve, 30));
  assert.deepEqual(errors, [], `${name}: runtime errors:\n${errors.join('\n')}`);
  console.log(`PASS ${name.padEnd(16)} ${(entry.gzip / 1024).toFixed(1).padStart(5)} KiB gzip; runtime and structure checks`);
}

for (const [name, entry] of Object.entries(manifest.entries)) await checkEntry(name, entry);

function dropFormField(dom, type = 'text', slotType = type) {
  const { document } = dom.window;
  const tool = document.querySelector(`[data-tool="${type}"]`);
  const slot = document.querySelector(`.form-slot[data-slot="${slotType}"][data-accept="${type}"]`);
  assert.ok(tool && slot, `form drag/drop setup missing for ${type}`);
  const dragStart = new dom.window.Event('dragstart', { bubbles: true, cancelable: true });
  dragStart.dataTransfer = { effectAllowed: 'copy' };
  tool.dispatchEvent(dragStart);
  slot.dispatchEvent(new dom.window.Event('drop', { bubbles: true, cancelable: true }));
}

function submitDialogForm(form) {
  form.dispatchEvent(new form.ownerDocument.defaultView.Event('submit', { bubbles: true, cancelable: true }));
}

function captureDownloads(dom) {
  const urls = [];
  dom.window.HTMLAnchorElement.prototype.click = function () { urls.push(this.href); };
  return urls;
}

function assertDemoDisabled(document, downloads) {
  assert.equal(downloads.length, 0, 'demo export must not generate a download');
  const tip = document.querySelector('#demo-tip');
  assert.ok(tip?.classList.contains('visible'), 'demo-disabled tooltip was not shown');
  assert.equal(tip.textContent, 'در ورژن دمو غیرفعال است');
}

async function checkExpansion() {
  // Default inbox: DMS-only permission code must not affect ordinary rows.
  {
    const errors = [], dom = loadDom(path.join(DIST, 'modules/inbox.html'), errors);
    const { document } = dom.window;
    await new Promise(resolve => setTimeout(resolve, 150));
    const row = document.querySelector('#inbox-tbody tr');
    row.querySelector('.inbox-row-check').checked = true;
    click(document, '[data-inbox-action="delete"]');
    assert.deepEqual(errors, [], `default inbox delete errors:\n${errors.join('\n')}`);
    console.log('PASS: default inbox delete without DMS permission code');
  }

  // Inbox: registration, pagination, filtering, read state, and demo-disabled export.
  {
    const errors = [], dom = loadDom(path.join(DIST, 'products/documentation-system/index.html'), errors);
    const { document } = dom.window;
    await new Promise(resolve => setTimeout(resolve, 150));
    const registerDoc = title => {
      click(document, '[data-inbox-action="register"]');
      const form = document.querySelector('#dms-register-form');
      form.elements.namedItem('title').value = title;
      form.elements.namedItem('type').value = 'گزارش';
      form.elements.namedItem('access').value = 'مشاهده و ارجاع';
      form.elements.namedItem('owner').value = 'واحد فنی';
      form.elements.namedItem('note').value = 'اسناد آزمایشی';
      submitDialogForm(form);
    };
    for (let index = 3; index <= 7; index++) registerDoc(`سند شماره ${index}`);
    assert.ok(document.querySelector('[data-inbox-page="2"]'), 'inbox pagination was not created');
    click(document, '[data-inbox-page="2"]');
    assert.ok(document.querySelector('#inbox-tbody')?.textContent.includes('DMS-001'), 'inbox second page is incorrect');
    const query = document.querySelector('[data-inbox-query]');
    query.value = 'DMS-003';
    query.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
    assert.equal(document.querySelectorAll('#inbox-tbody tr').length, 1, 'inbox query did not filter rows');
    const row = document.querySelector('#inbox-tbody tr');
    row.click();
    assert.ok(document.querySelector('#inbox-letter-view.active'), 'inbox detail did not open');
    const readButton = document.querySelector('[data-inbox-read-current]');
    readButton.click();
    assert.equal(readButton.getAttribute('aria-pressed'), 'false', 'unread toggle failed');
    readButton.click();
    assert.equal(readButton.getAttribute('aria-pressed'), 'true', 'read toggle failed');
    click(document, '#inbox-letter-back');
    click(document, '[data-inbox-action="folder"]');
    click(document, '.ui-popover [data-inbox-folder]');
    assert.ok(document.querySelector('#inbox-tbody tr.is-read'), 'read state did not update the row');
    const downloads = captureDownloads(dom);
    click(document, '[data-inbox-action="export"]');
    assertDemoDisabled(document, downloads);
    assert.deepEqual(errors, [], `inbox expansion errors:\n${errors.join('\n')}`);
    console.log('PASS: inbox pagination, query, read state, and demo-disabled export');
  }

  // Project: task editing, priority/deadline controls, filters, and export.
  {
    const errors = [], dom = loadDom(path.join(DIST, 'modules/project.html'), errors);
    const { document } = dom.window;
    await new Promise(resolve => setTimeout(resolve, 150));
    const card = document.querySelector('#project-board .kanban-card');
    card.querySelector('.project-card-edit').click();
    const form = document.querySelector('.pv-form-dialog');
    assert.ok(form, 'project edit dialog missing');
    form.elements.namedItem('title').value = 'وظیفه ویرایش‌شده';
    form.elements.namedItem('priority').value = 'فوری';
    form.elements.namedItem('deadline').value = '۱۴۰۵/۱۲/۱۰';
    submitDialogForm(form);
    assert.equal(card.querySelector('b').textContent, 'وظیفه ویرایش‌شده');
    assert.equal(card.dataset.priority, 'فوری');
    assert.equal(card.dataset.deadline, '۱۴۰۵/۱۲/۱۰');
    const query = document.querySelector('[data-project-query]');
    query.value = 'وظیفه ویرایش‌شده';
    query.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
    assert.equal(card.style.display, '', 'edited task was hidden by its own filter');
    assert.ok([...document.querySelectorAll('#project-board .kanban-card')].some(item => item.style.display === 'none'), 'project query did not hide unrelated tasks');
    click(document, '[data-project-filter-reset]');
    const priority = document.querySelector('[data-project-priority]');
    priority.value = 'فوری';
    priority.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    assert.equal(card.style.display, '', 'priority filter hid the edited task');
    const downloads = captureDownloads(dom);
    click(document, '[data-project-export]');
    assertDemoDisabled(document, downloads);
    assert.deepEqual(errors, [], `project expansion errors:\n${errors.join('\n')}`);
    console.log('PASS: project editing, filters, and demo-disabled export');
  }

  // Workflow: clone, add/delete node, validate, and JSON export.
  {
    const errors = [], dom = loadDom(path.join(DIST, 'modules/workflow.html'), errors);
    const { document } = dom.window;
    await new Promise(resolve => setTimeout(resolve, 150));
    click(document, '[data-wf-action="clone"]');
    let form = document.querySelector('.pv-form-dialog');
    form.elements.namedItem('key').value = 'test-clone';
    form.elements.namedItem('title').value = 'گردش‌کار آزمایشی';
    submitDialogForm(form);
    assert.ok(document.querySelector('#wf-root')?.textContent.includes('گردش‌کار آزمایشی'), 'workflow clone failed');
    click(document, '[data-wf-action="add-node"]');
    form = document.querySelector('.pv-form-dialog');
    form.elements.namedItem('title').value = 'گره آزمایشی';
    submitDialogForm(form);
    assert.ok(document.querySelector('#wf-root')?.textContent.includes('گره آزمایشی'), 'workflow add node failed');
    click(document, '[data-wf-action="validate"]');
    assert.ok(document.querySelector('.wf-validation-ok'), 'workflow validation did not pass');
    const customNode = [...document.querySelectorAll('.wf-nd')].find(node => node.textContent.includes('گره آزمایشی'));
    assert.ok(customNode, 'custom node missing before deletion');
    customNode.querySelector('[data-wf-delete-node]').click();
    form = document.querySelector('.pv-form-dialog');
    form.elements.namedItem('confirm').value = 'yes';
    submitDialogForm(form);
    assert.ok(!document.querySelector('#wf-root')?.textContent.includes('گره آزمایشی'), 'workflow delete node failed');
    const downloads = captureDownloads(dom);
    click(document, '[data-wf-action="export"]');
    assertDemoDisabled(document, downloads);
    assert.deepEqual(errors, [], `workflow expansion errors:\n${errors.join('\n')}`);
    console.log('PASS: workflow clone, node management, validation, and demo-disabled export');
  }
}

async function checkOfficeAutomation() {
  const errors = [], dom = loadDom(path.join(DIST, 'peyvand-full.html'), errors);
  const { document } = dom.window;
  await new Promise(resolve => setTimeout(resolve, 150));
  click(document, '.pv-nav-item[data-view="create-doc-view"]');
  await new Promise(resolve => setTimeout(resolve, 50));
  click(document, '#create-doc-view .cd-sub[data-doc-tile]');
  let form = document.querySelector('.pv-form-dialog');
  form.elements.namedItem('title').value = 'نامه برون‌سازمانی فوری';
  form.elements.namedItem('recipient').value = 'شهرداری منطقه';
  form.elements.namedItem('letterType').value = 'external';
  form.elements.namedItem('urgency').value = 'urgent';
  form.elements.namedItem('confidentiality').value = 'confidential';
  form.elements.namedItem('deadline').value = '۱۴۰۴/۱۱/۲۰';
  form.elements.namedItem('note').value = 'لطفاً وضعیت درخواست را بررسی و پاسخ دهید.';
  submitDialogForm(form);
  const openButton = document.querySelector('[data-open-letter]');
  assert.ok(openButton, 'correspondence workspace action missing');
  const letterId = openButton.dataset.openLetter;
  openButton.click();
  await new Promise(resolve => setTimeout(resolve, 100));
  assert.ok(document.querySelector('.letter-workspace')?.textContent.includes('نامه برون‌سازمانی فوری'));
  assert.ok(document.querySelector('.letter-number')?.textContent.includes('OUT-1404-'), 'correspondence indicator code missing');
  assert.ok(document.querySelector('.letter-workspace')?.textContent.includes('فوری'));
  assert.ok(document.querySelector('.letter-workspace')?.textContent.includes('محرمانه'));

  click(document, '[data-letter-action="register"]');
  form = document.querySelector('.pv-form-dialog');
  form.elements.namedItem('number').value = 'LET-014';
  form.elements.namedItem('deadline').value = '۱۴۰۴/۱۱/۲۰';
  submitDialogForm(form);
  assert.ok(document.querySelector('.letter-status-registered'), 'letter registration failed');
  assert.ok(document.querySelector('.letter-number')?.textContent.includes('LET-014'));

  click(document, '[data-letter-action="refer"]');
  form = document.querySelector('.pv-form-dialog');
  form.elements.namedItem('recipient').value = 'مدیر فنی';
  form.elements.namedItem('copied').value = 'واحد مالی';
  form.elements.namedItem('deadline').value = '۱۴۰۴/۱۱/۲۰';
  form.elements.namedItem('note').value = 'بررسی و پاسخ فوری';
  submitDialogForm(form);
  assert.ok(document.querySelector('.letter-status-referred'), 'letter referral failed');

  click(document, '[data-letter-action="escalate"]');
  form = document.querySelector('.pv-form-dialog');
  form.elements.namedItem('note').value = 'پایان مهلت پاسخ نزدیک است';
  submitDialogForm(form);
  assert.ok(document.querySelector('.letter-workspace')?.textContent.includes('آنی'), 'letter SLA escalation failed');
  assert.ok(document.querySelector('.letter-timeline')?.textContent.includes('تشدید SLA'), 'letter escalation history missing');

  click(document, '[data-letter-action="snooze"]');
  form = document.querySelector('.pv-form-dialog');
  form.elements.namedItem('deadline').value = '۱۴۰۴/۱۱/۲۵';
  form.elements.namedItem('note').value = 'نیاز به بررسی بیشتر';
  submitDialogForm(form);
  assert.ok(document.querySelector('.letter-workspace')?.textContent.includes('تعویق تا'), 'letter snooze deadline was not saved');
  assert.ok(document.querySelector('.letter-timeline')?.textContent.includes('تعویق پیگیری'), 'letter snooze history missing');

  click(document, '[data-letter-action="return"]');
  form = document.querySelector('.pv-form-dialog');
  form.elements.namedItem('note').value = 'پیوست را تکمیل کنید';
  submitDialogForm(form);
  assert.ok(document.querySelector('.letter-status-returned'), 'letter return failed');

  click(document, '[data-letter-action="resubmit"]');
  form = document.querySelector('.pv-form-dialog');
  form.elements.namedItem('note').value = 'پیوست تکمیل شد';
  submitDialogForm(form);
  assert.ok(document.querySelector('.letter-status-referred'), 'letter resubmit failed');
  assert.ok(!document.querySelector('.letter-workspace')?.textContent.includes('تعویق تا'), 'snooze was not cleared after resubmit');

  click(document, '[data-letter-action="complete"]');
  form = document.querySelector('.pv-form-dialog');
  form.elements.namedItem('note').value = 'پاسخ و اقدام نهایی ثبت شد';
  submitDialogForm(form);
  assert.ok(document.querySelector('.letter-status-completed'), 'letter completion failed');

  click(document, '[data-letter-action="archive"]');
  form = document.querySelector('.pv-form-dialog');
  form.elements.namedItem('confirm').value = 'yes';
  submitDialogForm(form);
  assert.ok(document.querySelector('.letter-status-archived'), 'letter archive failed');
  const timeline = document.querySelector('.letter-timeline')?.textContent || '';
  assert.ok(timeline.includes('ارجاع نامه') && timeline.includes('برگشت برای اصلاح') && timeline.includes('بایگانی نامه'), 'letter timeline is incomplete');

  const downloads = captureDownloads(dom);
  click(document, '[data-letter-action="export"]');
  assertDemoDisabled(document, downloads);
  document.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  click(document, '.pv-nav-item[data-view="create-doc-view"]');
  await new Promise(resolve => setTimeout(resolve, 40));
  assert.ok(document.querySelector('#create-doc-status')?.textContent.includes('بایگانی‌شده'), 'create-doc status did not follow letter archive state');

  click(document, '.pv-nav-item[data-view="dashboard-view"]');
  await new Promise(resolve => setTimeout(resolve, 50));
  assert.ok(document.querySelector('#role-cartable'), 'role cartable missing');
  const cartableRole = document.querySelector('[data-cartable-role]');
  cartableRole.value = 'مدیر فنی';
  cartableRole.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
  const counts = [...document.querySelectorAll('#role-cartable .cartable-metrics strong')].map(element => element.textContent);
  assert.equal(counts[2], '۱', 'cartable completed count did not update');

  click(document, '.pv-nav-item[data-view="inbox-view"]');
  await new Promise(resolve => setTimeout(resolve, 60));
  click(document, '[data-inbox-action="folder"]');
  click(document, '.ui-popover [data-inbox-folder="archive"]');
  assert.ok(document.querySelector('#inbox-tbody')?.textContent.includes('نامه برون‌سازمانی فوری'), 'archived letter missing from inbox archive');
  assert.ok(document.querySelector('#inbox-tbody')?.textContent.includes('بایگانی‌شده'), 'archived letter status missing from inbox');
  assert.deepEqual(errors, [], `office automation errors:\n${errors.join('\n')}`);
  console.log('PASS: office-automation letter lifecycle and cartable');
}

async function checkHr() {
  const errors = [], dom = loadDom(path.join(DIST, 'products/hr/index.html'), errors);
  const { document } = dom.window;
  await new Promise(resolve => setTimeout(resolve, 150));
  click(document, '.pv-nav-item[data-view="lifecycle-view"]');
  await new Promise(resolve => setTimeout(resolve, 50));
  assert.ok(document.querySelector('#lifecycle-root')?.textContent.includes('استخدام و ورود'));

  click(document, '[data-lifecycle-check="1"]');
  click(document, '[data-lifecycle-check="2"]');
  click(document, '[data-lifecycle-advance]');
  assert.ok(document.querySelector('.lifecycle-state')?.textContent.includes('شاغل'), 'recruitment did not reach active service');
  click(document, '[data-lifecycle-job-change]');
  let form = document.querySelector('.pv-form-dialog');
  form.elements.namedItem('type').value = 'promotion';
  form.elements.namedItem('effectiveDate').value = '۱۴۰۴/۱۱/۰۱';
  form.elements.namedItem('fromJob').value = 'کارشناس فنی';
  form.elements.namedItem('toJob').value = 'سرپرست فنی';
  form.elements.namedItem('note').value = 'ارتقای مسئولیت تیم فنی';
  submitDialogForm(form);
  assert.ok(document.querySelector('.lifecycle-job-changes')?.textContent.includes('کارشناس فنی') && document.querySelector('.lifecycle-job-changes')?.textContent.includes('سرپرست فنی'), 'HR job change was not recorded');
  assert.ok(document.querySelector('.lifecycle-job-changes')?.textContent.includes('۱۴۰۴/۱۱/۰۱'), 'HR effective date is missing');
  click(document, '[data-lifecycle-org-chart]');
  assert.ok(document.querySelector('.org-chart')?.textContent.includes('سرپرست فنی'), 'org chart did not update after job change');
  assert.ok(document.querySelector('.org-chart')?.textContent.includes('مدیر فنی'), 'org chart manager relationship missing');
  document.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key:'Escape', bubbles:true }));

  click(document, '[data-lifecycle-select="case-hse-1"]');
  click(document, '[data-lifecycle-hse]');
  form = document.querySelector('.pv-form-dialog');
  form.elements.namedItem('action').value = 'رفع ریسک و آموزش ایمنی تیم';
  submitDialogForm(form);
  click(document, '[data-lifecycle-advance]');
  click(document, '[data-lifecycle-check="2"]');
  click(document, '[data-lifecycle-advance]');
  assert.ok(document.querySelector('.lifecycle-state.closed'), 'HSE case did not close');

  click(document, '[data-lifecycle-select="case-retire-1"]');
  click(document, '[data-lifecycle-advance]');
  assert.ok(document.querySelector('.lifecycle-error'), 'retirement prerequisite was not enforced');
  document.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key:'Escape', bubbles:true }));
  click(document, '[data-lifecycle-settle="financial"]');
  click(document, '[data-lifecycle-settle="assets"]');
  click(document, '[data-lifecycle-check="2"]');
  click(document, '[data-lifecycle-advance]');
  assert.ok(document.querySelector('.lifecycle-state.closed'), 'retirement did not close after settlement');
  assert.ok(document.querySelector('[data-lifecycle-advance]')?.disabled, 'closed HR case is still editable');

  click(document, '[data-lifecycle-new]');
  form = document.querySelector('.pv-form-dialog');
  form.elements.namedItem('type').value = 'warning';
  form.elements.namedItem('employeeId').value = 'emp-1043';
  submitDialogForm(form);
  assert.ok(document.querySelector('.lifecycle-detail-head')?.textContent.includes('اخطار و اقدام اصلاحی'), 'warning case creation failed');

  const downloads = captureDownloads(dom);
  click(document, '[data-lifecycle-export]');
  assertDemoDisabled(document, downloads);
  assert.deepEqual(errors, [], `HR errors:\n${errors.join('\n')}`);
  console.log('PASS: HR lifecycle, HSE, settlement, and service history');
}

async function checkPerformanceEvaluation() {
  const errors = [], dom = loadDom(path.join(DIST, 'products/performance-evaluation/index.html'), errors);
  const { document } = dom.window;
  await new Promise(resolve => setTimeout(resolve, 150));
  click(document, '.pv-nav-item[data-view="evaluation-view"]');
  await new Promise(resolve => setTimeout(resolve, 50));
  assert.ok(document.querySelector('#evaluation-root .evaluation-scorecard'));
  click(document, '[data-evaluation-calibrate]');
  let form = document.querySelector('.pv-form-dialog');
  form.elements.namedItem('factor').value = '0.9';
  form.elements.namedItem('note').value = 'هماهنگی نمره‌دهی مدیران';
  submitDialogForm(form);
  assert.ok(document.querySelector('.evaluation-summary')?.textContent.includes('۸۰٫۸'), 'evaluation calibration result is incorrect');
  assert.ok(document.querySelector('.evaluation-calibration-note'), 'evaluation calibration history missing');
  assert.ok(document.querySelector('.evaluation-scorecard')?.textContent.includes('۷۵'), 'calibration changed self scores');
  assert.ok(document.querySelector('.evaluation-gap')?.textContent.includes('تحقق اهداف فنی'), 'largest evaluation gap was not identified');
  click(document, '[data-evaluation-gap-comment]');
  form = document.querySelector('.pv-form-dialog');
  form.elements.namedItem('evidence').value = 'بازخورد مدیر درباره کیفیت مستندسازی';
  submitDialogForm(form);
  assert.ok(document.querySelector('.evaluation-scorecard')?.textContent.includes('بازخورد مدیر درباره کیفیت مستندسازی'), 'evaluation evidence comment was not saved');

  click(document, '[data-evaluation-edit-kpi="kpi-1"]');
  form = document.querySelector('.pv-form-dialog');
  form.elements.namedItem('weight').value = '40';
  form.elements.namedItem('managerScore').value = '95';
  submitDialogForm(form);
  click(document, '[data-evaluation-approve]');
  assert.ok(document.querySelector('.evaluation-error')?.textContent.includes('۱۰۰'), 'evaluation weight validation failed');
  document.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key:'Escape', bubbles:true }));

  click(document, '[data-evaluation-edit-kpi="kpi-1"]');
  form = document.querySelector('.pv-form-dialog');
  form.elements.namedItem('weight').value = '50';
  form.elements.namedItem('managerScore').value = '95';
  submitDialogForm(form);
  click(document, '[data-evaluation-approve]');
  assert.ok(document.querySelector('.evaluation-state.approved'), 'evaluation approval failed');
  assert.ok(document.querySelector('[data-evaluation-edit-kpi="kpi-1"]')?.disabled, 'approved evaluation is still editable');
  click(document, '[data-evaluation-gap-comment]');
  assert.ok(document.querySelector('.evaluation-error')?.textContent.includes('نسخه اصلاحی'), 'approved evaluation evidence was still editable');
  document.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key:'Escape', bubbles:true }));
  assert.ok(document.querySelector('.evaluation-summary')?.textContent.includes('۸۷٫۸'), 'weighted evaluation result is incorrect');

  click(document, '[data-evaluation-training]');
  form = document.querySelector('.pv-form-dialog');
  form.elements.namedItem('course').value = 'دوره بهبود کیفیت مستندسازی';
  submitDialogForm(form);
  assert.ok(document.querySelector('.evaluation-training')?.textContent.includes('دوره بهبود کیفیت مستندسازی'), 'training plan was not created');
  assert.ok(document.querySelector('.evaluation-summary')?.textContent.includes('۸۷٫۸'), 'training changed the approved score');

  const downloads = captureDownloads(dom);
  click(document, '[data-evaluation-export]');
  assertDemoDisabled(document, downloads);
  assert.deepEqual(errors, [], `performance evaluation errors:\n${errors.join('\n')}`);
  console.log('PASS: evaluation weights, approval locking, training, and export');
}

async function checkProjectManagement() {
  const errors = [], dom = loadDom(path.join(DIST, 'products/project-managment/index.html'), errors);
  const { document } = dom.window;
  await new Promise(resolve => setTimeout(resolve, 150));
  click(document, '.pv-nav-item[data-view="portfolio-view"]');
  await new Promise(resolve => setTimeout(resolve, 50));
  assert.ok(document.querySelector('#portfolio-root')?.textContent.includes('اتوماسیون اداری پیوند'));
  click(document, '[data-portfolio-burndown]');
  assert.ok(document.querySelector('.portfolio-burndown')?.textContent.includes('باقی‌مانده'), 'project burndown chart was not rendered');

  click(document, '[data-portfolio-new-project]');
  let form = document.querySelector('.pv-form-dialog');
  form.elements.namedItem('name').value = 'پروژه آزمایشی مستقل';
  form.elements.namedItem('manager').value = 'علی احمدی';
  submitDialogForm(form);
  assert.ok(document.querySelector('.portfolio-detail-head')?.textContent.includes('پروژه آزمایشی مستقل'));

  click(document, '[data-portfolio-new-task]');
  form = document.querySelector('.pv-form-dialog');
  form.elements.namedItem('title').value = 'پیش‌نیاز طراحی';
  submitDialogForm(form);
  click(document, '[data-portfolio-new-task]');
  form = document.querySelector('.pv-form-dialog');
  form.elements.namedItem('title').value = 'وظیفه وابسته به طراحی';
  form.elements.namedItem('dependency').value = [...form.elements.namedItem('dependency').options].find(option => option.textContent.includes('پیش‌نیاز طراحی'))?.value;
  submitDialogForm(form);
  click(document, '[data-portfolio-edit-task]');
  form = document.querySelector('.pv-form-dialog');
  form.elements.namedItem('progress').value = '100';
  submitDialogForm(form);
  assert.ok(form.querySelector('.pv-form-error')?.textContent.includes('باید تکمیل شود'), 'dependency completion warning missing');
  document.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key:'Escape', bubbles:true }));

  const predecessor = [...document.querySelectorAll('[data-portfolio-task]')].find(button => button.textContent.includes('پیش‌نیاز طراحی'));
  predecessor.click();
  click(document, '[data-portfolio-edit-task]');
  form = document.querySelector('.pv-form-dialog');
  form.elements.namedItem('progress').value = '100';
  submitDialogForm(form);
  const dependent = [...document.querySelectorAll('[data-portfolio-task]')].find(button => button.textContent.includes('وظیفه وابسته به طراحی'));
  dependent.click();
  click(document, '[data-portfolio-edit-task]');
  form = document.querySelector('.pv-form-dialog');
  form.elements.namedItem('progress').value = '100';
  form.elements.namedItem('attachment').value = 'design-final.pdf';
  form.elements.namedItem('contact').value = 'تماس با تیم فنی و تایید طراحی';
  form.elements.namedItem('rating').value = '4';
  submitDialogForm(form);
  assert.ok(document.querySelector('.portfolio-task-summary')?.textContent.includes('design-final.pdf'), 'task attachment was not saved');
  assert.ok(document.querySelector('.portfolio-task-summary')?.textContent.includes('۴ از ۵'), 'task rating was not saved');
  click(document, '.project-toolbar [data-mode="scrum"]');
  assert.ok(document.querySelector('#project-board')?.textContent.includes('وظیفه وابسته به طراحی'), 'scrum view is not using active project tasks');
  click(document, '.project-toolbar [data-mode="gantt"]');
  assert.ok(document.querySelector('.project-gantt-row[data-task-id]'), 'gantt view is not using active project tasks');
  click(document, '.project-toolbar [data-mode="waterfall"]');
  assert.ok(document.querySelector('.project-waterfall-step[data-task-id]'), 'waterfall view is not using active project tasks');
  click(document, '.project-toolbar [data-mode="kanban"]');

  const downloads = captureDownloads(dom);
  click(document, '[data-portfolio-export]');
  assertDemoDisabled(document, downloads);

  const projectOne = document.querySelector('[data-portfolio-select="project-1"]');
  projectOne.click();
  click(document, '[data-portfolio-new-task]');
  form = document.querySelector('.pv-form-dialog');
  form.elements.namedItem('title').value = 'وظیفه دوم علی احمدی';
  form.elements.namedItem('assignee').value = 'علی احمدی';
  submitDialogForm(form);
  assert.ok(document.querySelector('.portfolio-workload .overload')?.textContent.includes('۲ وظیفه باز'), 'assignee overload was not detected');
  const role = document.querySelector('[data-portfolio-role]');
  role.value = 'member';
  role.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
  const restrictedTask = document.querySelector('[data-portfolio-task="task-2"]');
  restrictedTask.click();
  click(document, '[data-portfolio-edit-task]');
  assert.ok(document.querySelector('.ui-popover')?.textContent.includes('فقط امکان مشاهده'), 'project member permission was not enforced');
  assert.deepEqual(errors, [], `project management errors:\n${errors.join('\n')}`);
  console.log('PASS: project workspaces, dependencies, permissions, and reports');
}

async function checkMeetings() {
  const errors = [], dom = loadDom(path.join(DIST, 'products/meeting-management-system/index.html'), errors);
  const { document } = dom.window;
  await new Promise(resolve => setTimeout(resolve, 150));
  click(document, '.pv-nav-item[data-view="meeting-view"]');
  await new Promise(resolve => setTimeout(resolve, 50));
  assert.ok(document.querySelector('#meeting-root')?.textContent.includes('جلسه بررسی عملکرد فصل'));

  const attendance = document.querySelector('[data-meeting-attendance="مریم حسینی"]');
  attendance.value = 'present';
  attendance.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
  assert.ok(document.querySelector('.meeting-metrics')?.textContent.includes('۲/۳'), 'meeting attendance count failed');

  click(document, '[data-meeting-notify]');
  let form = document.querySelector('.pv-form-dialog');
  form.elements.namedItem('type').value = 'یادآوری';
  form.elements.namedItem('recipients').value = 'مدعوین';
  submitDialogForm(form);
  assert.ok(document.querySelector('.meeting-notifications')?.textContent.includes('یادآوری'), 'meeting notification failed');

  click(document, '[data-meeting-edit-minutes]');
  form = document.querySelector('.pv-form-dialog');
  form.elements.namedItem('notes').value = 'مصوبه شد: گزارش عملکرد تا پایان هفته ارسال شود و مسئول ریسک مشخص شود.';
  submitDialogForm(form);
  click(document, '[data-meeting-approve]');
  click(document, '[data-meeting-finalize]');
  assert.ok(document.querySelector('#meeting-root')?.textContent.includes('نهایی و فقط خواندنی'), 'minutes finalization failed');
  assert.ok(document.querySelector('[data-meeting-edit-minutes]')?.disabled, 'finalized minutes are still editable');

  const firstAssignee = document.querySelector('[data-meeting-toggle-assignee="decision-1"][data-meeting-person="علی احمدی"]');
  firstAssignee.click();
  assert.ok(document.querySelector('.meeting-decision-progress')?.textContent.includes('۵۰٪'), 'partial decision progress failed');
  const secondAssignee = document.querySelector('[data-meeting-toggle-assignee="decision-1"][data-meeting-person="مریم حسینی"]');
  secondAssignee.click();
  assert.ok(document.querySelector('.meeting-decision-progress')?.textContent.includes('۱۰۰٪'), 'decision completion failed');

  click(document, '[data-meeting-add-decision]');
  form = document.querySelector('.pv-form-dialog');
  form.elements.namedItem('text').value = 'ارسال صورتجلسه به واحدهای مرتبط';
  form.elements.namedItem('assignees').value = 'علی احمدی، مریم حسینی';
  form.elements.namedItem('dueDate').value = '۱۴۰۴/۱۱/۲۰';
  submitDialogForm(form);
  assert.ok(document.querySelector('#meeting-root')?.textContent.includes('ارسال صورتجلسه'), 'meeting decision creation failed');
  const decision = [...document.querySelectorAll('.meeting-decision')].find(item => item.textContent.includes('ارسال صورتجلسه'));
  const decisionState = decision.querySelector('[data-meeting-decision-state]');
  decisionState.value = 'final';
  decisionState.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
  const finalDecision = [...document.querySelectorAll('.meeting-decision')].find(item => item.textContent.includes('ارسال صورتجلسه'));
  assert.ok(finalDecision.textContent.includes('نهایی'), 'meeting decision state was not updated');
  assert.ok(finalDecision.textContent.includes('منشأ:'), 'meeting decision source agenda is missing');

  click(document, '[data-meeting-repeat]');
  form = document.querySelector('.pv-form-dialog');
  form.elements.namedItem('time').value = '۱۴۰۴/۱۱/۱۹ · ۱۰:۰۰';
  form.elements.namedItem('repeat').value = 'weekly';
  submitDialogForm(form);
  assert.ok(document.querySelector('.meeting-detail-head')?.textContent.includes('نوبت بعدی'), 'next meeting occurrence was not created');
  assert.ok(document.querySelector('.meeting-metrics')?.textContent.includes('۰/۳'), 'next occurrence attendance was not reset');
  assert.ok(document.querySelector('#meeting-root')?.textContent.includes('متن صورتجلسه هنوز ثبت نشده است'), 'next occurrence minutes were not reset');

  const downloads = captureDownloads(dom);
  click(document, '[data-meeting-export]');
  assertDemoDisabled(document, downloads);
  assert.deepEqual(errors, [], `meeting errors:\n${errors.join('\n')}`);
  console.log('PASS: meeting attendance, minutes, decisions, and reports');
}

async function checkDocumentArchive() {
  const errors = [], dom = loadDom(path.join(DIST, 'products/documentation-system/index.html'), errors);
  const { document } = dom.window;
  await new Promise(resolve => setTimeout(resolve, 150));
  click(document, '[data-inbox-action="batch-register"]');
  let form = document.querySelector('.pv-form-dialog');
  form.elements.namedItem('rows').value = 'گزارش فنی اول | گزارش | مشاهده | واحد فنی | بررسی اولیه\nنقشه اجرایی | نقشه | مشاهده و ارجاع | واحد فنی | نسخه اجرایی';
  submitDialogForm(form);
  assert.ok(document.querySelector('#inbox-tbody')?.textContent.includes('DMS-003'), 'batch document registration failed');
  assert.ok(document.querySelector('#inbox-tbody')?.textContent.includes('DMS-004'), 'batch document codes are not unique');

  const row = [...document.querySelectorAll('#inbox-tbody tr')].find(item => item.textContent.includes('DMS-003'));
  row.click();
  click(document, '[data-inbox-lock-current]');
  assert.ok(document.querySelector('.document-lock-badge'), 'document check-out lock was not shown');
  const lockedRow = [...document.querySelectorAll('#inbox-tbody tr')].find(item => item.textContent.includes('DMS-003'));
  lockedRow.click();
  click(document, '[data-inbox-version-current]');
  assert.ok(document.querySelector('.document-version-card'), 'document version timeline missing');
  document.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key:'Escape', bubbles:true }));
  click(document, '[data-inbox-edit-current]');
  form = document.querySelector('.pv-form-dialog');
  form.elements.namedItem('title').value = 'گزارش فنی اول — نسخه دوم';
  form.elements.namedItem('note').value = 'اصلاح و تایید نسخه دوم';
  submitDialogForm(form);
  assert.ok(document.querySelector('#inbox-letter-body')?.textContent.includes('نسخه: ۲'), 'document version did not increment');
  click(document, '[data-inbox-version-current]');
  assert.ok(document.querySelector('.document-version-list')?.textContent.includes('نسخه ۲') && document.querySelector('.document-version-list')?.textContent.includes('نسخه ۱'), 'version history was not preserved');
  document.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key:'Escape', bubbles:true }));
  click(document, '[data-inbox-lock-current]');
  const unlockedRow = [...document.querySelectorAll('#inbox-tbody tr')].find(item => item.textContent.includes('DMS-003'));
  unlockedRow.click();
  click(document, '[data-inbox-access-current]');
  form = document.querySelector('.pv-form-dialog');
  form.elements.namedItem('activeRole').value = 'guest';
  form.elements.namedItem('guestView').value = 'deny';
  form.elements.namedItem('guestRefer').value = 'deny';
  submitDialogForm(form);
  const editedRow = [...document.querySelectorAll('#inbox-tbody tr')].find(item => item.textContent.includes('DMS-003'));
  editedRow.click();
  assert.ok(document.querySelector('.ui-popover')?.textContent.includes('مجوز مشاهده'), 'document view permission was not enforced');
  document.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key:'Escape', bubbles:true }));
  click(document, '[data-inbox-edit-current]');
  assert.ok(document.querySelector('.ui-popover')?.textContent.includes('مجوز ویرایش'), 'document permission denial was not enforced');
  document.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key:'Escape', bubbles:true }));

  click(document, '[data-inbox-loan-current]');
  form = document.querySelector('.pv-form-dialog');
  form.elements.namedItem('borrower').value = 'علی رضایی';
  form.elements.namedItem('dueAt').value = '۱۴۰۴/۱۱/۳۰';
  submitDialogForm(form);
  const loanRow = [...document.querySelectorAll('#inbox-tbody tr')].find(item => item.textContent.includes('DMS-003'));
  loanRow.click();
  click(document, '[data-inbox-loan-current]');
  assert.ok(document.querySelector('.document-loan-note')?.textContent.includes('در امانت'), 'active document loan was not recorded');
  click(document, '[data-document-return]');
  const returnedRow = [...document.querySelectorAll('#inbox-tbody tr')].find(item => item.textContent.includes('DMS-003'));
  returnedRow.click();
  click(document, '[data-inbox-loan-current]');
  assert.ok(document.querySelector('.pv-form-dialog'), 'document loan did not close after return');
  document.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key:'Escape', bubbles:true }));

  returnedRow.click();
  click(document, '[data-inbox-retention-current]');
  form = document.querySelector('.pv-form-dialog');
  form.elements.namedItem('legalHold').value = 'true';
  form.elements.namedItem('note').value = 'نگهداری برای بررسی حقوقی';
  submitDialogForm(form);
  const holdRow = [...document.querySelectorAll('#inbox-tbody tr')].find(item => item.textContent.includes('DMS-003'));
  assert.ok(holdRow.querySelector('.document-retention-badge'), 'legal hold badge missing');
  holdRow.querySelector('.inbox-row-check').checked = true;
  click(document, '[data-inbox-action="delete"]');
  assert.ok(document.querySelector('.ui-popover')?.textContent.includes('مجوز'), 'legal hold did not block deletion');
  document.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key:'Escape', bubbles:true }));

  const downloads = captureDownloads(dom);
  click(document, '[data-inbox-action="archive-report"]');
  assertDemoDisabled(document, downloads);
  const oldDocument = [...document.querySelectorAll('#inbox-tbody tr')].find(item => item.textContent.includes('DMS-002'));
  oldDocument.querySelector('.inbox-row-check').checked = true;
  click(document, '[data-inbox-action="delete"]');
  click(document, '[data-inbox-action="register"]');
  form = document.querySelector('#dms-register-form');
  form.elements.namedItem('title').value = 'سند بدون تکرار شماره';
  submitDialogForm(form);
  assert.ok(document.querySelector('#inbox-tbody')?.textContent.includes('DMS-005'), 'deleted document code was reused');
  assert.deepEqual(errors, [], `document archive errors:\n${errors.join('\n')}`);
  console.log('PASS: document versions, permissions, batch registration, and loans');
}

async function checkPersonnel() {
  const errors = [], dom = loadDom(path.join(DIST, 'products/personnel/index.html'), errors);
  const { document } = dom.window;
  await new Promise(resolve => setTimeout(resolve, 150));
  click(document, '.pv-nav-item[data-view="employee-view"]');
  await new Promise(resolve => setTimeout(resolve, 50));
  assert.ok(document.querySelector('#employee-root')?.textContent.includes('علی رضایی'));

  click(document, '[data-employee-request]');
  let form = document.querySelector('.pv-form-dialog');
  form.elements.namedItem('type').value = 'leave';
  form.elements.namedItem('days').value = '2';
  submitDialogForm(form);
  assert.ok(document.querySelector('.employee-requests')?.textContent.includes('در انتظار تایید'), 'personnel request was not pending');
  assert.ok(document.querySelector('.employee-metrics')?.textContent.includes('۱۲'), 'leave balance changed before approval');
  click(document, '[data-employee-approve-request]');
  assert.ok(document.querySelector('.employee-worktime')?.textContent.includes('مرخصی: ۲ روز'), 'personnel leave was not recorded');
  assert.ok(document.querySelector('.employee-metrics')?.textContent.includes('۱۰'), 'leave balance did not decrease');

  click(document, '[data-employee-request]');
  form = document.querySelector('.pv-form-dialog');
  form.elements.namedItem('type').value = 'overtime';
  form.elements.namedItem('hours').value = '4';
  submitDialogForm(form);
  click(document, '[data-employee-approve-request]');
  assert.ok(document.querySelector('.employee-worktime')?.textContent.includes('اضافه‌کار: ۴ ساعت'), 'personnel overtime was not recorded');

  click(document, '[data-employee-generate]');
  const payslip = document.querySelector('.employee-payslip')?.textContent || '';
  assert.ok(payslip.includes('۱۰۰') && payslip.includes('۸۵'), 'personnel net-pay calculation failed');
  assert.ok(document.querySelector('.employee-delta')?.textContent.includes('+۴'), 'personnel overtime delta was not calculated');
  assert.ok(document.querySelector('.employee-delta.anomaly'), 'personnel payroll anomaly was not flagged');
  click(document, '[data-employee-loan-payment]');
  assert.ok(document.querySelector('.employee-loan')?.textContent.includes('۱۵'), 'loan balance did not decrease');

  click(document, '[data-employee-request]');
  form = document.querySelector('.pv-form-dialog');
  form.elements.namedItem('type').value = 'leave';
  form.elements.namedItem('days').value = '20';
  submitDialogForm(form);
  click(document, '[data-employee-approve-request]');
  assert.ok(document.querySelector('.employee-requests')?.textContent.includes('رد'), 'excess leave was not rejected');
  assert.ok(document.querySelector('.employee-metrics')?.textContent.includes('۱۰'), 'leave balance changed after rejected request');
  assert.ok(document.querySelector('.employee-payslip')?.textContent.includes('۸۵'), 'issued payslip changed after later request');

  const downloads = captureDownloads(dom);
  click(document, '[data-employee-export]');
  assertDemoDisabled(document, downloads);
  assert.deepEqual(errors, [], `personnel errors:\n${errors.join('\n')}`);
  console.log('PASS: personnel worktime, payslip, and loan ledger');
}

async function checkCrm() {
  const errors = [], dom = loadDom(path.join(DIST, 'products/crm/index.html'), errors);
  const { document } = dom.window;
  await new Promise(resolve => setTimeout(resolve, 150));
  click(document, '.pv-nav-item[data-view="customer-view"]');
  await new Promise(resolve => setTimeout(resolve, 50));
  assert.ok(document.querySelector('#customer-root')?.textContent.includes('شرکت آوین'));
  click(document, '[data-customer-new]');
  let form = document.querySelector('.pv-form-dialog');
  form.elements.namedItem('name').value = 'شرکت نگاه نوین';
  form.elements.namedItem('representative').value = 'نماینده جدید';
  form.elements.namedItem('contact').value = '۰۲۱-۹۹۹۹۹۹';
  submitDialogForm(form);
  assert.ok(document.querySelector('.customer-detail-head')?.textContent.includes('شرکت نگاه نوین'), 'new customer was not created');
  click(document, '[data-customer-add-line]');
  form = document.querySelector('.pv-form-dialog');
  form.elements.namedItem('product').value = 'سرویس آزمایشی';
  form.elements.namedItem('quantity').value = '1';
  form.elements.namedItem('unitPrice').value = '100';
  form.elements.namedItem('discount').value = '0';
  submitDialogForm(form);
  assert.ok(document.querySelector('.customer-lines')?.textContent.includes('سرویس آزمایشی'), 'new customer opportunity line failed');
  assert.ok(document.querySelector('.customer-totals')?.textContent.includes('۱۰۰'), 'new customer opportunity total failed');
  const avinCustomer = document.querySelector('[data-customer-select="avin"]');
  avinCustomer.click();
  click(document, '[data-customer-new]');
  form = document.querySelector('.pv-form-dialog');
  form.elements.namedItem('name').value = 'شرکت آوین';
  form.elements.namedItem('representative').value = 'علی رضایی';
  form.elements.namedItem('contact').value = '۰۲۱-۸۸۸۸۱۱۱۱';
  submitDialogForm(form);
  assert.ok(document.querySelector('.customer-duplicate'), 'CRM duplicate detection failed');
  click(document, '[data-customer-merge]');
  assert.equal(document.querySelectorAll('.customer-list-row').length, 3, 'CRM duplicate was not merged');
  assert.ok(document.querySelector('.customer-activity')?.textContent.includes('ادغام رکورد تکراری'), 'CRM merge history missing');
  click(document, '[data-customer-follow-up]');
  form = document.querySelector('.pv-form-dialog');
  form.elements.namedItem('date').value = '۱۴۰۴/۱۰/۰۱';
  form.elements.namedItem('note').value = 'تماس برای تایید جلسه';
  form.elements.namedItem('overdue').value = 'true';
  submitDialogForm(form);
  assert.ok(document.querySelector('.customer-follow-up')?.textContent.includes('عقب‌افتاده'), 'CRM follow-up overdue state failed');
  assert.ok(document.querySelector('.customer-follow-up')?.textContent.includes('تماس برای تایید جلسه'), 'CRM follow-up activity was not saved');
  click(document, '[data-customer-add-line]');
  form = document.querySelector('.pv-form-dialog');
  form.elements.namedItem('product').value = 'سرویس ابری';
  form.elements.namedItem('quantity').value = '2';
  form.elements.namedItem('unitPrice').value = '100';
  form.elements.namedItem('discount').value = '20';
  submitDialogForm(form);
  assert.ok(document.querySelector('.customer-lines')?.textContent.includes('۱۸۰'), 'CRM line-total calculation failed');
  assert.ok(document.querySelector('.customer-totals')?.textContent.includes('۴۸۰'), 'CRM opportunity total did not update');

  const stage = document.querySelector('[data-customer-stage]');
  stage.value = 'contract';
  stage.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
  assert.ok(document.querySelector('.customer-totals')?.textContent.includes('۴۸۰'), 'CRM weighted contract value failed');
  assert.ok(document.querySelector('.customer-contract-note')?.textContent.includes('مانده'), 'CRM contract was not created');

  click(document, '[data-customer-payment]');
  form = document.querySelector('.pv-form-dialog');
  form.elements.namedItem('amount').value = '50';
  form.elements.namedItem('method').value = 'واریز نقدی';
  submitDialogForm(form);
  assert.ok(document.querySelector('.customer-contract-note')?.textContent.includes('۳۳۰'), 'CRM remaining balance calculation failed');

  click(document, '[data-customer-ticket]');
  form = document.querySelector('.pv-form-dialog');
  form.elements.namedItem('subject').value = 'درخواست آموزش تیم فروش';
  form.elements.namedItem('priority').value = 'مهم';
  form.elements.namedItem('description').value = 'نیاز به جلسه آموزش برای کاربران جدید';
  submitDialogForm(form);
  const newTicket = [...document.querySelectorAll('.customer-ticket')].find(ticket => ticket.textContent.includes('درخواست آموزش تیم فروش'));
  assert.ok(newTicket, 'CRM ticket creation failed');
  newTicket.querySelector('[data-customer-respond-ticket]').click();
  form = document.querySelector('.pv-form-dialog');
  form.elements.namedItem('note').value = 'جلسه آموزش برای فردا تنظیم شد.';
  submitDialogForm(form);
  const answeredTicket = [...document.querySelectorAll('.customer-ticket')].find(ticket => ticket.textContent.includes('درخواست آموزش تیم فروش'));
  answeredTicket.querySelector('[data-customer-close-ticket]').click();
  assert.ok([...document.querySelectorAll('.customer-ticket')].some(ticket => ticket.textContent.includes('درخواست آموزش تیم فروش') && ticket.textContent.includes('بسته')), 'CRM ticket close failed');

  const downloads = captureDownloads(dom);
  click(document, '[data-customer-export]');
  assertDemoDisabled(document, downloads);
  assert.deepEqual(errors, [], `CRM errors:\n${errors.join('\n')}`);
  console.log('PASS: CRM Customer360, financials, payments, and tickets');
}

async function checkBpms() {
  const errors = [], dom = loadDom(path.join(DIST, 'products/bpms/index.html'), errors);
  const { document } = dom.window;
  await new Promise(resolve => setTimeout(resolve, 150));
  click(document, '.pv-nav-item[data-view="process-view"]');
  await new Promise(resolve => setTimeout(resolve, 50));
  assert.ok(document.querySelector('#process-root .process-layout'));
  click(document, '[data-process-start]');
  assert.ok(document.querySelector('#process-root')?.textContent.includes('PI-002'), 'BPMS instance was not created');
  click(document, '[data-process-bottlenecks]');
  assert.ok(document.querySelector('.process-bottlenecks')?.textContent.includes('بیشترین تراکم'), 'BPMS bottleneck analysis was not shown');
  assert.ok(document.querySelector('.process-bottlenecks')?.textContent.includes('بررسی کارشناس مالی'), 'BPMS bottleneck node is incorrect');

  click(document, '[data-process-action="escalate"][data-process-id="PI-002"]');
  let form = document.querySelector('.pv-form-dialog');
  form.elements.namedItem('note').value = 'فرآیند به SLA نزدیک است';
  submitDialogForm(form);
  assert.ok(document.querySelector('.process-current')?.textContent.includes('مدیر ارشد'), 'BPMS escalation assignee did not change');
  assert.ok(document.querySelector('.process-history')?.textContent.includes('تشدید SLA'), 'BPMS escalation history missing');

  click(document, '[data-process-action="return"][data-process-id="PI-002"]');
  form = document.querySelector('.pv-form-dialog');
  form.elements.namedItem('note').value = 'استعلام کالا ناقص است';
  submitDialogForm(form);
  assert.ok(document.querySelector('.process-status-returned'), 'BPMS return failed');

  click(document, '[data-process-action="resubmit"][data-process-id="PI-002"]');
  form = document.querySelector('.pv-form-dialog');
  form.elements.namedItem('note').value = 'استعلام پیوست شد';
  submitDialogForm(form);
  assert.ok(document.querySelector('.process-status-running'), 'BPMS resubmit failed');
  assert.ok(document.querySelector('#process-root')?.textContent.includes('PI-002'));

  click(document, '[data-process-new-version]');
  assert.ok(document.querySelector('.process-definition-bar')?.textContent.includes('نسخه ۲'));
  assert.ok(document.querySelector('.process-definition-bar')?.textContent.includes('پیش‌نویس'));
  assert.ok(document.querySelector('#process-root')?.textContent.includes('نسخه تعریف ۱'), 'running instance lost its definition version');
  assert.ok(document.querySelector('.process-current')?.textContent.includes('بررسی کارشناس مالی'), 'running BPMS instance changed after new definition version');
  click(document, '[data-process-publish]');

  for (let index = 0; index < 3; index++) {
    click(document, '[data-process-action="approve"][data-process-id="PI-002"]');
    form = document.querySelector('.pv-form-dialog');
    submitDialogForm(form);
  }
  assert.ok(document.querySelector('.process-status-completed'), 'BPMS completion failed');
  assert.ok(document.querySelector('.process-readonly'), 'completed instance is not read-only');
  const history = document.querySelector('.process-history')?.textContent || '';
  assert.ok(history.includes('برگشت برای اصلاح') && history.includes('ارسال مجدد') && history.includes('تکمیل فرآیند'), 'BPMS history is incomplete');

  const downloads = captureDownloads(dom);
  click(document, '[data-process-export]');
  assertDemoDisabled(document, downloads);
  assert.deepEqual(errors, [], `BPMS errors:\n${errors.join('\n')}`);
  console.log('PASS: BPMS process instances, versions, SLA, and history');
}

await checkHr();
await checkPerformanceEvaluation();
await checkProjectManagement();
await checkMeetings();
await checkDocumentArchive();
await checkPersonnel();
await checkCrm();
await checkBpms();
await checkOfficeAutomation();
await checkExpansion();

// Dedicated iframe-mode fullscreen check: transparent local wrapper, parent
// messages, shell-contained workflow popup, and complete restoration on exit.
{
  const errors = [];
  const messages = [];
  const virtualConsole = new VirtualConsole();
  virtualConsole.on('jsdomError', error => errors.push(error.stack || error.message));
  // jsdom cannot redefine window.top. Activate the framed branch only in this
  // in-memory test document; production dist files remain byte-identical.
  const framedHtml = fs.readFileSync(path.join(DIST, manifest.entries.workflow.stable), 'utf8')
    .replace(/window\.self\s*(===|!==)\s*window\.top/g, (_, operator) => operator === '===' ? 'false' : 'true');
  const dom = new JSDOM(framedHtml, {
    runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://example.test/widget/', virtualConsole,
    beforeParse(window) {
      window.addEventListener('message', event => messages.push(event.data));
      window.matchMedia = () => ({ matches: false, addEventListener() {}, addListener() {} });
      window.HTMLCanvasElement.prototype.getContext = () => ({ font: '', measureText: () => ({ width: 10 }) });
      window.HTMLElement.prototype.scrollIntoView = function () {};
      window.requestAnimationFrame = callback => setTimeout(() => callback(Date.now()), 0);
      window.addEventListener('error', event => errors.push(event.error?.stack || event.message));
    }
  });
  const { document } = dom.window;
  await new Promise(resolve => setTimeout(resolve, 150));
  click(document, '.win-btn.max');
  await new Promise(resolve => setTimeout(resolve, 30));
  const wrapper = document.getElementById('__pvFsWrap');
  assert.ok(wrapper, 'iframe fullscreen wrapper was not created');
  // jsdom drops background shorthand declarations in this cssText combination;
  // verify the production declaration directly rather than its broken CSSOM copy.
  assert.ok(framedHtml.includes('background:transparent'), 'iframe fullscreen wrapper is not transparent');
  assert.ok(document.getElementById('__pvFsEnv')?.classList.contains('hero-visual'));
  assert.ok(wrapper.contains(document.querySelector('.window-shell.is-fs')));
  assert.ok(messages.some(message => message.type === 'peyvand-fs' && message.action === 'enter'));
  assert.ok(document.body.classList.contains('pv-has-fs'));
  click(document, '[data-wf-edit]');
  assert.ok(document.querySelector('.window-shell.is-fs #wf-pop-back.open'), 'fullscreen workflow popup is not shell-contained');
  click(document, '#wf-pop-ok');
  click(document, '.win-btn.max');
  await new Promise(resolve => setTimeout(resolve, 30));
  assert.ok(!document.getElementById('__pvFsWrap'), 'iframe fullscreen wrapper was not removed');
  assert.ok(!document.body.classList.contains('pv-has-fs'));
  assert.ok(document.querySelector('.hero-visual > .window-shell'), 'shell did not return to its original hero');
  assert.ok(messages.some(message => message.type === 'peyvand-fs' && message.action === 'exit'));
  assert.deepEqual(errors, [], `iframe fullscreen runtime errors:\n${errors.join('\n')}`);
  console.log('PASS iframe fullscreen enter/exit, transparent wrapper, parent messages, and popup containment');
}

// Mascots are referenced by the simple relative folder, not bundled as hashed copies.
const guideImages = Object.keys(manifest.images || {});
assert.equal(guideImages.length, 10, 'Expected exactly ten canonical guide mascots');
for (const reference of guideImages) {
  assert.ok(reference.startsWith('v2-widgets-pics/'), `unexpected mascot reference: ${reference}`);
  assert.ok(/\.webp$/.test(reference), `mascot must be a .webp: ${reference}`);
}
assert.ok(!fs.existsSync(path.join(DIST, 'assets', 'images')), 'bundled mascot images should not be emitted');
assert.ok(fs.existsSync(path.join(DIST, '.htaccess')));
assert.ok(fs.existsSync(path.join(DIST, 'assets', '.htaccess')));
assert.ok(fs.existsSync(path.join(DIST, 'nginx.conf.example')));
assert.ok(fs.existsSync(path.join(DIST, 'CACHING.md')));
console.log(`PASS: ${Object.keys(manifest.entries).length} entries, ${guideImages.length} relative guide mascots, cache configs.`);

const manifestBeforeRebuild = fs.readFileSync(path.join(DIST, 'manifest.json'), 'utf8');
const rebuild = spawnSync(process.execPath, ['scripts/build.mjs'], { cwd: ROOT, stdio: 'ignore' });
assert.equal(rebuild.status, 0, 'Determinism rebuild failed');
const manifestAfterRebuild = fs.readFileSync(path.join(DIST, 'manifest.json'), 'utf8');
assert.equal(manifestAfterRebuild, manifestBeforeRebuild, 'Build is not deterministic');
console.log('PASS: gzip budgets and deterministic rebuild');
process.exit(0);
