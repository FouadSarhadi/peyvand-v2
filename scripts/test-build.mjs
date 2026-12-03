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
assert.ok(manifest.entries.full.gzip <= 70 * 1024, 'Full widget exceeded the 70 KiB gzip budget');
for (const [name, entry] of Object.entries(manifest.entries)) {
  if (name === 'full') continue;
  const budget = 36 * 1024 + Math.max(0, entry.modules.length - 1) * 10 * 1024;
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
        const relative = url.pathname.replace('/widget/', '');
        const file = path.join(DIST, relative);
        const ok = relative.startsWith('assets/chunks/') && fs.existsSync(file);
        return { ok, status: ok ? 200 : 404, text: async () => ok ? fs.readFileSync(file, 'utf8') : '' };
      };
      window.addEventListener('error', event => errors.push(event.error?.stack || event.message));
    }
  });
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
      const code = fs.readFileSync(path.join(DIST, chunk.url), 'utf8');
      new vm.Script(code, { filename: `${chunkName}.js` });
    }
  }
  for (const match of html.matchAll(/(?:src|href)="(assets\/[^\"]+)"/g)) {
    assert.ok(fs.existsSync(path.join(DIST, match[1])), `${name}: missing asset ${match[1]}`);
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
    assert.equal(document.querySelector('#page-guide-title')?.textContent, configs[initialIndex].guide.title, `${name}: variant guide was not applied`);
  }
  moduleAssertions[initialView](document);

  if (name === 'bpms') {
    assert.ok(document.querySelector('#form-paper')?.textContent.includes('فرم درخواست خرید'));
    click(document, '.pv-nav-item[data-view="workflow-view"]');
    await new Promise(resolve => setTimeout(resolve, 40));
    assert.ok(document.querySelector('#wf-root')?.textContent.includes('درخواست خرید'));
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
    click(document, '.pv-nav-item[data-view="inbox-view"]');
    await new Promise(resolve => setTimeout(resolve, 40));
    assert.ok(document.querySelector('#inbox-tbody')?.textContent.includes('شرکت آوین'));
    click(document, '.pv-nav-item[data-view="performance-view"]');
    await new Promise(resolve => setTimeout(resolve, 40));
    assert.ok(document.querySelector('#performance-body')?.textContent.includes('سالانه'));
  }
  if (name === 'personnel') {
    assert.ok(document.querySelector('#form-paper')?.textContent.includes('فرم درخواست مرخصی'));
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
    form.dispatchEvent(new dom.window.Event('submit', { bubbles: true, cancelable: true }));
    assert.ok(document.querySelector('#inbox-tbody')?.textContent.includes('DMS-003'), `${name}: document code was not generated`);
    assert.ok(document.querySelector('#inbox-tbody')?.textContent.includes('گزارش جلسه فنی'));
  }
  if (name === 'meeting-management-system') {
    assert.ok(document.querySelector('#wf-root')?.textContent.includes('دعوت و برگزاری جلسه'));
    click(document, '.pv-nav-item[data-view="project-view"]');
    await new Promise(resolve => setTimeout(resolve, 40));
    assert.ok(document.querySelector('#project-board')?.textContent.includes('مصوبات باز'));
    click(document, '.pv-nav-item[data-view="messenger-view"]');
    await new Promise(resolve => setTimeout(resolve, 40));
    assert.equal(document.querySelector('.chat-header-name')?.textContent, 'دستور جلسه');
    click(document, '.pv-nav-item[data-view="performance-view"]');
    await new Promise(resolve => setTimeout(resolve, 40));
    assert.ok(document.querySelector('#performance-body')?.textContent.includes('ماهانه'));
  }
  if (name === 'performance-evaluation') {
    assert.ok(document.querySelector('#form-paper')?.textContent.includes('فرم ارزیابی عملکرد'));
    click(document, '.pv-nav-item[data-view="performance-view"]');
    await new Promise(resolve => setTimeout(resolve, 40));
    assert.ok(document.querySelector('#performance-body')?.textContent.includes('سالانه'));
    click(document, '.pv-nav-item[data-view="workflow-view"]');
    await new Promise(resolve => setTimeout(resolve, 40));
    assert.ok(document.querySelector('#wf-root')?.textContent.includes('ارزیابی عملکرد سالانه'));
  }
  if (name === 'hr') {
    assert.ok(document.querySelector('#inbox-tbody')?.textContent.includes('پرونده پرسنلی'));
    click(document, '.pv-nav-item[data-view="workflow-view"]');
    await new Promise(resolve => setTimeout(resolve, 40));
    assert.ok(document.querySelector('#wf-root')?.textContent.includes('استخدام و ثبت اطلاعات'));
    click(document, '[data-wf-samples-btn]');
    assert.ok(document.querySelector('.ui-popover')?.textContent.includes('تسویه و خروج از سازمان'));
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
  }

  if (name === 'full') {
    for (const viewId of Object.keys(moduleAssertions)) {
      click(document, `.pv-nav-item[data-view="${viewId}"]`);
      await new Promise(resolve => setTimeout(resolve, 40));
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
  }
  if (initialView === 'create-doc-view') {
    click(document, '[data-create-doc-new]');
    assert.ok(document.querySelector('#demo-tip.visible'), `${name}: demo tooltip missing`);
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
  }
  if (initialView === 'performance-view') {
    click(document, '[data-perf-period="year"]');
    assert.ok(document.querySelector('#performance-body')?.textContent.includes('سالانه'), `${name}: performance period failed`);
  }
  if (initialView === 'more-features-view') {
    click(document, '[data-more-feature]');
    assert.ok(document.querySelector('#demo-tip.visible'), `${name}: demo tooltip missing`);
  }

  await new Promise(resolve => setTimeout(resolve, 30));
  assert.deepEqual(errors, [], `${name}: runtime errors:\n${errors.join('\n')}`);
  console.log(`PASS ${name.padEnd(16)} ${(entry.gzip / 1024).toFixed(1).padStart(5)} KiB gzip; runtime and structure checks`);
}

for (const [name, entry] of Object.entries(manifest.entries)) await checkEntry(name, entry);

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

const imageFiles = fs.readdirSync(path.join(DIST, 'assets', 'images')).filter(file => file.endsWith('.webp'));
assert.equal(imageFiles.length, 10, 'Expected exactly ten canonical hashed guide images');
assert.ok(fs.existsSync(path.join(DIST, '.htaccess')));
assert.ok(fs.existsSync(path.join(DIST, 'assets', '.htaccess')));
assert.ok(fs.existsSync(path.join(DIST, 'nginx.conf.example')));
assert.ok(fs.existsSync(path.join(DIST, 'CACHING.md')));
console.log(`PASS: ${Object.keys(manifest.entries).length} entries, ${imageFiles.length} shared images, cache configs, and no duplicate asset folders.`);

const manifestBeforeRebuild = fs.readFileSync(path.join(DIST, 'manifest.json'), 'utf8');
const rebuild = spawnSync(process.execPath, ['scripts/build.mjs'], { cwd: ROOT, stdio: 'ignore' });
assert.equal(rebuild.status, 0, 'Determinism rebuild failed');
const manifestAfterRebuild = fs.readFileSync(path.join(DIST, 'manifest.json'), 'utf8');
assert.equal(manifestAfterRebuild, manifestBeforeRebuild, 'Build is not deterministic');
console.log('PASS: gzip budgets and deterministic rebuild');
process.exit(0);
