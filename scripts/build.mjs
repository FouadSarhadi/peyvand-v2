import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'src');
const DIST = path.join(ROOT, 'dist');
const MODULE_ROOT = path.join(SRC, 'modules');
const MODULE_ORDER = ['dashboard', 'create-doc', 'inbox', 'project', 'form', 'workflow', 'messenger', 'performance', 'more-features', 'modules'];
const MINIFY = !process.argv.includes('--no-minify');
const onlyArg = process.argv.find(arg => arg.startsWith('--only='));
const only = onlyArg ? new Set(onlyArg.slice(7).split(',').map(value => value.trim()).filter(Boolean)) : null;

if (path.dirname(DIST) !== ROOT || path.basename(DIST) !== 'dist') throw new Error('Unsafe dist path');
fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });

const read = file => fs.readFileSync(path.join(ROOT, file), 'utf8');
const readSrc = file => fs.readFileSync(path.join(SRC, file), 'utf8');
const hash = value => crypto.createHash('sha256').update(value).digest('hex').slice(0, 12);
const gzipSize = value => zlib.gzipSync(value, { level: 9 }).length;
const writeDist = (relative, content) => {
  const target = path.join(DIST, relative.replace(/^[/\\]+/, ''));
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, content);
};

// Use the optional platform binary directly. File-based IO with stdio:'ignore'
// avoids both Node package-link/postinstall requirements and blocked stdio pipes.
let ESBUILD_BINARY = null;
if (MINIFY) {
  const packageRoots = [path.join(ROOT, 'node_modules')];
  const pnpmRoot = path.join(ROOT, 'node_modules', '.pnpm');
  if (fs.existsSync(pnpmRoot)) {
    for (const entry of fs.readdirSync(pnpmRoot)) {
      if (entry.startsWith('esbuild@')) packageRoots.push(path.join(pnpmRoot, entry, 'node_modules'));
    }
  }
  const candidates = packageRoots.flatMap(packageRoot => [
    path.join(packageRoot, '@esbuild', 'win32-x64', 'esbuild.exe'),
    path.join(packageRoot, '@esbuild', 'win32-arm64', 'esbuild.exe'),
    path.join(packageRoot, '@esbuild', 'linux-x64', 'bin', 'esbuild'),
    path.join(packageRoot, '@esbuild', 'darwin-x64', 'bin', 'esbuild'),
    path.join(packageRoot, '@esbuild', 'darwin-arm64', 'bin', 'esbuild'),
  ]);
  ESBUILD_BINARY = candidates.find(candidate => fs.existsSync(candidate));
  if (!ESBUILD_BINARY) throw new Error('No usable esbuild platform binary found');
}
let transformIndex = 0;
function transformAsset(source, loader) {
  if (!MINIFY) return source;
  const directory = path.join(DIST, '.transform');
  fs.mkdirSync(directory, { recursive: true });
  const input = path.join(directory, `${transformIndex++}.${loader}`);
  const output = input + '.out';
  fs.writeFileSync(input, source);
  const args = [input, '--minify', '--legal-comments=none', '--outfile=' + output];
  if (loader === 'js') args.push('--target=es2020');
  const result = spawnSync(ESBUILD_BINARY, args, { stdio: 'ignore', windowsHide: true });
  if (result.error || result.status !== 0) throw result.error || new Error(`esbuild ${loader} transform failed with status ${result.status}`);
  const code = fs.readFileSync(output, 'utf8').trim();
  fs.rmSync(input, { force: true });
  fs.rmSync(output, { force: true });
  return code;
}

const modules = Object.fromEntries([...MODULE_ORDER, 'process', 'customer', 'employee', 'meeting', 'portfolio', 'evaluation', 'lifecycle'].map(name => {
  const directory = path.join(MODULE_ROOT, name);
  const meta = JSON.parse(fs.readFileSync(path.join(directory, 'module.json'), 'utf8'));
  return [name, {
    ...meta,
    directory,
    nav: fs.readFileSync(path.join(directory, 'nav.html'), 'utf8'),
    topbar: fs.readFileSync(path.join(directory, 'topbar.html'), 'utf8'),
    view: fs.readFileSync(path.join(directory, 'view.html'), 'utf8'),
    logic: fs.readFileSync(path.join(directory, 'logic.js'), 'utf8'),
    events: fs.readFileSync(path.join(directory, 'events.js'), 'utf8'),
    register: fs.readFileSync(path.join(directory, 'register.js'), 'utf8'),
  }];
}));

// Optional product variants reuse one or more base modules and override only
// metadata/options. Legacy single-module `{module,guide,options}` files work too.
const variants = [];
const variantsRoot = path.join(ROOT, 'variants');
for (const set of ['catalog', 'presets']) {
  const setRoot = path.join(variantsRoot, set);
  if (!fs.existsSync(setRoot)) continue;
  for (const file of fs.readdirSync(setRoot).filter(file => file.endsWith('.json')).sort()) {
    const name = path.basename(file, '.json');
    if (!/^[a-z0-9-]+$/.test(name)) throw new Error(`Invalid variant name: ${name}`);
    const config = JSON.parse(fs.readFileSync(path.join(setRoot, file), 'utf8'));
    const moduleConfigs = config.modules || [config];
    const variantModules = moduleConfigs.map(entry => {
      const moduleName = entry.module || entry.name || config.module;
      const base = modules[moduleName];
      if (!base) throw new Error(`Variant ${name} references unknown module: ${moduleName}`);
      let nav = base.nav;
      if (entry.navLabel) {
        nav = nav.replace(/(<span class="nav-label">)[\s\S]*?(<\/span>)/, `$1${entry.navLabel}$2`);
      }
      return {
        ...base,
        title: entry.title || base.title,
        guide: { ...base.guide, ...(entry.guide || {}) },
        options: { ...(base.options || {}), ...(entry.options || {}) },
        nav,
      };
    });
    variants.push({
      name,
      set,
      baseName: config.module || 'multi',
      baseModules: moduleConfigs.map(entry => entry.module || entry.name || config.module),
      modules: variantModules,
      initialView: config.initialView || variantModules[0].id,
      options: variantModules.length === 1 ? variantModules[0].options : undefined,
    });
  }
}

// Hash each canonical guide image once. Duplicate source folders are never copied.
const UPLOAD_MASCOT_BASE = '/www/wwwroot2/samatoos.ir/wp-content/uploads/custom-designs/homepage/peyvand-v2-widget/v2-widgets-pics';
// Superseded English originals kept on disk for reference; pages now use the
// renamed Persian assets, so emitting both would only double the shipped payload.
const SUPERSEDED_IMAGES = new Set([
  'adding new modules-final.webp',
  'creating document-final.webp',
  'document archive-final.webp',
  'form maker-final.webp',
  'messenger-final.webp',
  'original pose.webp',
  'performance report-final.webp',
  'project management-final.webp',
  'rest of features-final.webp',
  'workflow automation-final.webp',
]);
const imageMap = new Map();
const imageManifest = {};
for (const file of fs.readdirSync(path.join(ROOT, 'pic'), { withFileTypes: true })) {
  if (!file.isFile() || !file.name.toLowerCase().endsWith('.webp')) continue;
  if (SUPERSEDED_IMAGES.has(file.name)) continue;
  const source = fs.readFileSync(path.join(ROOT, 'pic', file.name));
  const ext = path.extname(file.name).toLowerCase();
  const basename = path.basename(file.name, ext).replace(/\s+/g, '-');
  const hashedName = `${basename}.${hash(source)}${ext}`;
  writeDist(path.join('assets', 'images', hashedName), source);
  // Sources reference the production upload folder by absolute URL; the legacy
  // `v2-widgets-pics/<name>` form is kept as an alias for older snapshots.
  const uploaded = `${UPLOAD_MASCOT_BASE}/${file.name}`;
  const emitted = `/assets/images/${hashedName}`;
  imageMap.set(uploaded, emitted);
  imageManifest[uploaded] = { url: emitted, bytes: source.length, sha256: crypto.createHash('sha256').update(source).digest('hex') };
}

function cssFragments(relative) {
  const file = path.join(SRC, relative);
  if (!fs.existsSync(file)) return [];
  const source = fs.readFileSync(file, 'utf8');
  return [...source.matchAll(/\/\* @pv-order: (\d+) \*\/\s*([\s\S]*?)(?=\/\* @pv-order:|$)/g)]
    .map(match => ({ order: Number(match[1]), css: match[2].trim() }));
}

function usesCorrespondence(selected) {
  const names = new Set(selected.map(module => module.name));
  if (names.has('create-doc')) return true;
  return selected.some(module => module.name === 'inbox' && !module.options?.dataSet);
}

function usesDocumentManagement(selected) {
  return selected.some(module => module.name === 'inbox' && module.options?.dataSet === 'dms');
}

function collectCss(selected) {
  const fragments = cssFragments('core/css/core.css');
  const names = new Set(selected.map(module => module.name));
  if (usesCorrespondence(selected)) fragments.push(...cssFragments('core/css/correspondence.css'));
  if (names.has('form') || names.has('project')) fragments.push(...cssFragments('core/css/jdp.css'));
  if (names.has('dashboard') || names.has('performance')) fragments.push(...cssFragments('core/css/perf.css'));
  if (names.has('more-features') || names.has('modules')) fragments.push(...cssFragments('core/css/feature-cards.css'));
  for (const module of selected) fragments.push(...cssFragments(`modules/${module.name}/styles.css`));
  fragments.sort((a, b) => a.order - b.order);
  let css = fragments.map(fragment => fragment.css).join('\n');
  css += '\n.pv-single-module .pv-sidebar{display:none}.pv-single-module .mobile-hamburger{display:none!important}.pv-single-module .pv-topbar{min-height:0}';
  if (MINIFY) css = transformAsset(css, 'css');
  return css;
}

function activateModule(markup, initialView, kind) {
  let result = markup.replace(/class="pv-nav-item active"/g, 'class="pv-nav-item"').replace(/class="app-view active"/g, 'class="app-view"').replace(/ aria-current="page"/g, '');
  if (kind === 'nav') {
    result = result.replace(new RegExp(`(class="pv-nav-item" data-view="${initialView}"[^>]*role="button")`), '$1 aria-current="page"');
    result = result.replace(new RegExp(`class="pv-nav-item"( data-view="${initialView}")`), 'class="pv-nav-item active"$1');
  } else {
    result = result.replace(new RegExp(`class="app-view" id="${initialView}"`), `class="app-view active" id="${initialView}"`);
  }
  return result;
}

function selectedMetadata(selected, lazyChunks = null) {
  return Object.fromEntries(selected.map(module => [module.id, {
    name: module.name,
    id: module.id,
    title: module.title,
    guide: module.guide,
    topbarIds: module.topbarIds,
    noTopbar: module.noTopbar,
    hasTemplate: module.hasTemplate,
    options: module.options || {},
    lazy: lazyChunks?.[module.name] || null,
  }]));
}

function makeAppScript(selected, initialView, single, lazyChunks = null) {
  const names = new Set(selected.map(module => module.name));
  const lazyNames = new Set(lazyChunks ? Object.keys(lazyChunks) : []);
  const parts = [
    'const PV_MODULE_META = ' + JSON.stringify(selectedMetadata(selected, lazyChunks)) + ';',
    readSrc('core/js/utils.js'),
    readSrc('core/js/guide.js'),
    readSrc('core/js/popover.js'),
    readSrc('core/js/feature-utils.js'),
    readSrc('core/js/runtime.js').replace('__PV_INITIAL_VIEW__', initialView).replace('__PV_SINGLE_MODE__', String(single)),
    ...(usesCorrespondence(selected) ? [readSrc('core/js/correspondence.js')] : []),
    readSrc('core/js/sidebar.js'),
    readSrc('core/js/staff.js'),
  ];
  if (lazyChunks) parts.push(readSrc('core/js/lazy.js'));
  if (names.has('dashboard') || names.has('performance')) parts.push(readSrc('modules/performance/shared.js'));
  for (const module of selected) {
    if (!lazyNames.has(module.name)) {
      parts.push(module.logic);
      if (usesDocumentManagement(selected)) parts.push(readSrc('modules/inbox/documents.js'));
      parts.push(module.events, module.register);
    }
  }
  if (!lazyChunks && (names.has('form') || names.has('project'))) parts.push(readSrc('core/js/dnd.js'));
  parts.push(readSrc('core/js/events.js'), readSrc('core/js/init.js'));
  const source = `(() => {\n'use strict';\n${parts.join('\n\n')}\n})();`;
  return transformAsset(source, 'js');
}

function minifyScript(source) {
  return transformAsset(source, 'js');
}

function buildEntry(name, selected, lazyChunks = null, initialViewOverride = null) {
  const single = name !== 'full' && selected.length === 1;
  const initialView = initialViewOverride || (name === 'full' ? 'dashboard-view' : selected[0].id);
  const appScript = makeAppScript(selected, initialView, single, lazyChunks);
  const needsJdp = !lazyChunks && selected.some(module => module.name === 'form' || module.name === 'project');
  const jdpScript = needsJdp ? minifyScript(readSrc('core/js/jdp.js')) : '';
  const fullscreenScript = minifyScript(readSrc('core/js/fullscreen.js'));
  const noteScript = minifyScript(readSrc('core/js/note.js'));
  const nav = activateModule(selected.map(module => module.nav).join('\n'), initialView, 'nav');
  const topbar = selected.map(module => module.topbar).join('\n');
  const views = activateModule(selected.map(module => module.view).join('\n'), initialView, 'view');

  let document = readSrc('core/page.html')
    .replace('/*__PV_CSS__*/', () => collectCss(selected))
    .replace('__PV_BODY_CLASS__', single ? 'pv-single-module' : 'peyvand-full')
    .replace('__PV_INITIAL_MASCOT__', (selected.find(module => module.id === initialView) || selected[0]).guide.mascot)
    .replace('<!--__PV_NAV_ITEMS__-->', () => nav)
    .replace('<!--__PV_TOPBAR_SLOTS__-->', () => topbar)
    .replace('<!--__PV_VIEWS__-->', () => views)
    .replace('<script>/*__PV_JDP_SCRIPT__*/</script>', () => jdpScript ? `<script>${jdpScript}</script>` : '')
    .replace('<script>/*__PV_APP_SCRIPT__*/</script>', () => `<script>${appScript}</script>`)
    .replace('<script>/*__PV_FULLSCREEN_SCRIPT__*/</script>', () => `<script>${fullscreenScript}</script>`)
    .replace('<script>/*__PV_NOTE_SCRIPT__*/</script>', () => `<script>${noteScript}</script>`);

  // Replace longest keys first so a shorter key can never match inside a longer URL.
  for (const [original, emitted] of [...imageMap].sort((a, b) => b[0].length - a[0].length)) {
    document = document.replaceAll(original, emitted);
  }
  document = document.replace(/<!--(?!\[if)[\s\S]*?-->/g, '');
  if (/__PV_[A-Z_]+__/.test(document)) throw new Error(`Unresolved template placeholder in ${name}`);
  return document;
}

function buildLazyChunks() {
  const definitions = {
    inbox: ['inbox'],
    'form-project': ['project', 'form'],
    workflow: ['workflow'],
    performance: ['performance'],
  };
  const byModule = {};
  const manifestChunks = {};
  for (const [key, moduleNames] of Object.entries(definitions)) {
    const parts = [];
    if (key === 'form-project') parts.push(readSrc('core/js/jdp.js'), readSrc('core/js/dnd.js'));
    for (const name of moduleNames) {
      parts.push(modules[name].logic);
      if (modules[name].options?.dataSet === 'dms') parts.push(readSrc('modules/inbox/documents.js'));
      parts.push(modules[name].events, modules[name].register);
    }
    const code = transformAsset(parts.join('\n\n'), 'js');
    const url = `/assets/chunks/${key}.${hash(code)}.js`;
    writeDist(url, code);
    manifestChunks[key] = {
      url,
      modules: moduleNames.map(name => modules[name].id),
      bytes: Buffer.byteLength(code),
      gzip: gzipSize(code),
    };
    for (const name of moduleNames) byModule[name] = { key, url };
  }
  return { byModule, manifestChunks };
}

function buildCatalogIndex(results) {
  const escape = value => String(value).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  const groups = [
    { title:'اتوماسیون اداری پیوند', description:'دموی کامل', entries:results.filter(([name]) => name === 'full') },
    { title:'ماژول‌های پایه', description:'هر ماژول به صورت مستقل', entries:results.filter(([name]) => MODULE_ORDER.includes(name)) },
    { title:'دموی محصولات', description:'دموهای ترکیبی مخصوص صفحات محصولات', entries:results.filter(([, entry]) => entry.set === 'catalog') },
    { title:'پیش‌تنظیمهای ویژه', description:'نسخه‌های کوتاه و متمرکز', entries:results.filter(([, entry]) => entry.set === 'presets') },
  ].filter(group => group.entries.length);
  const cards = groups.map(group => `<section><h2>${escape(group.title)}</h2><p>${escape(group.description)}</p><div class="grid">${group.entries.map(([name, entry]) => `<a class="card" href="${escape(entry.stable)}"><strong>${escape(name)}</strong><span>${(entry.gzip / 1024).toFixed(1)} KiB gzip</span></a>`).join('')}</div></section>`).join('');
  return `<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>دموی محصولات پیوند</title><style>body{font-family:Tahoma,sans-serif;background:#eef5fa;color:#18324a;margin:0;padding:32px}main{max-width:1050px;margin:auto}h1{margin:0 0 8px}p{color:#5f6e84}section{margin-top:28px}h2{font-size:20px}.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:12px}.card{display:flex;flex-direction:column;gap:8px;background:#fff;border:1px solid #d4e0ed;border-radius:12px;padding:16px;text-decoration:none;color:#0891b2;box-shadow:0 2px 8px #18324a0d}.card:hover{border-color:#22d3ee;box-shadow:0 4px 18px #22d3ee33}.card span{font-size:11px;color:#5f6e84;direction:ltr}</style></head><body><main><h1>دموی محصولات پیوند</h1><p>نسخه‌های تولیدشده به صورت مستقل و ترکیبی، با لینک مستقیم به هر دمو. <a href="manifest.json">manifest.json</a></p>${cards}</main></body></html>`;
}

const entries = MODULE_ORDER.filter(name => !only || only.has(name));
if (only?.has('full')) entries.unshift('full');
const requestedFull = !only || only.has('full');
const manifest = { format: 1, entries: {}, images: imageManifest, chunks: {} };
const results = [];

if (requestedFull) {
  const lazy = buildLazyChunks();
  manifest.chunks = lazy.manifestChunks;
  const document = buildEntry('full', MODULE_ORDER.map(name => modules[name]), lazy.byModule);
  const stable = 'peyvand-full.html';
  const hashed = `assets/peyvand-full.${hash(document)}.html`;
  writeDist(stable, document);
  writeDist(hashed, document);
  manifest.entries.full = { stable, hashed, modules: MODULE_ORDER.map(name => modules[name].id), bytes: Buffer.byteLength(document), gzip: gzipSize(document) };
  results.push(['full', manifest.entries.full]);
}

for (const name of entries) {
  if (name === 'full') continue;
  const document = buildEntry(name, [modules[name]]);
  const stable = `modules/${name}.html`;
  const hashed = `assets/peyvand-${name}.${hash(document)}.html`;
  writeDist(stable, document);
  writeDist(hashed, document);
  manifest.entries[name] = { stable, hashed, modules: [modules[name].id], bytes: Buffer.byteLength(document), gzip: gzipSize(document) };
  results.push([name, manifest.entries[name]]);
}

for (const variant of variants) {
  if (only && !only.has(variant.name)) continue;
  const document = buildEntry(variant.name, variant.modules, null, variant.initialView);
  const outputSet = variant.set === 'catalog' ? 'products' : 'presets';
  const stable = `${outputSet}/${variant.name}/index.html`;
  const hashed = `assets/peyvand-${variant.name}.${hash(document)}.html`;
  writeDist(stable, document);
  writeDist(hashed, document);
  manifest.entries[variant.name] = {
    stable, hashed,
    modules: variant.modules.map(module => module.id),
    set: variant.set,
    variantOf: variant.baseName,
    baseModules: variant.baseModules,
    options: variant.options,
    moduleOptions: Object.fromEntries(variant.modules.map(module => [module.id, module.options || {}])),
    initialView: variant.initialView,
    bytes: Buffer.byteLength(document), gzip: gzipSize(document),
  };
  results.push([variant.name, manifest.entries[variant.name]]);
}

fs.rmSync(path.join(DIST, '.transform'), { recursive: true, force: true });

for (const file of ['apache.htaccess', 'assets.htaccess']) {
  const source = path.join(ROOT, 'deploy', file);
  if (fs.existsSync(source)) writeDist(file === 'apache.htaccess' ? '.htaccess' : 'assets/.htaccess', fs.readFileSync(source));
}
for (const file of ['nginx.conf.example', 'CACHING.md']) {
  const source = path.join(ROOT, 'deploy', file);
  if (fs.existsSync(source)) writeDist(file, fs.readFileSync(source));
}
writeDist('manifest.json', JSON.stringify(manifest, null, 2) + '\n');
writeDist('index.html', buildCatalogIndex(results));

console.log(`Built ${results.length} widget entr${results.length === 1 ? 'y' : 'ies'} (${MINIFY ? 'minified' : 'unminified'}):`);
for (const [name, result] of results) {
  console.log(`  ${name.padEnd(16)} ${(result.bytes / 1024).toFixed(1).padStart(7)} KiB raw ${(result.gzip / 1024).toFixed(1).padStart(7)} KiB gzip  ${result.hashed}`);
}
console.log(`Manifest: ${path.join(DIST, 'manifest.json')}`);
