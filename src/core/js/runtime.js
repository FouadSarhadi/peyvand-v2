// ─── MODULE REGISTRY / NAVIGATION ─────────────────────────────────────────────
const APP_CONFIG = { initialView: '__PV_INITIAL_VIEW__', single: __PV_SINGLE_MODE__ };
const S = { sidebar: 'collapsed', searchIndex: [] };
const MODULES = [];
const MODULE_MAP = new Map();
const MOUNTED_VIEWS = new Set();
const HAMB_MENU = '<button type="button" class="mobile-hamburger" data-mobile-hamburger aria-label="منوی اصلی"><svg class="icon"><use href="#icon-hamburger"/></svg></button>';

function registerPeyvandModule(id, implementation) {
  const meta = PV_MODULE_META[id];
  if (!meta) throw new Error('Missing metadata for module: ' + id);
  const module = { ...meta, ...implementation };
  MODULES.push(module);
  MODULE_MAP.set(id, module);
  if (meta.guide) {
    GUIDE_TEXT[id] = meta.guide;
    if (!GUIDE_ORDER.includes(id)) GUIDE_ORDER.push(id);
  }
}

function getPeyvandModule(id) { return MODULE_MAP.get(id); }

let openViewRequest = 0;

function mountView(id) {
  const module = getPeyvandModule(id);
  if (!module || MOUNTED_VIEWS.has(id)) return;
  MOUNTED_VIEWS.add(id);
  const slot = q('#' + id);
  const tpl = q('#view-tpl-' + id);
  if (slot && tpl) slot.appendChild(tpl.content.cloneNode(true));
  module.mount?.();
  buildSearchIndex();
}

async function openView(id, showGuide = false) {
  const request = ++openViewRequest;
  const view = document.getElementById(id);
  if (!view) return;
  let module = getPeyvandModule(id);
  try {
    if (!module && PV_MODULE_META[id]?.lazy) module = await ensurePeyvandModule(id);
  } catch (error) { console.error(`Unable to load view: ${id}`, error); return; }
  if (!module || request !== openViewRequest) return;
  mountView(id);
  if (showGuide) openGuideOverlay(id); else closeGuideOverlay();
  qq('.pv-nav-item.active').forEach(el => { el.classList.remove('active'); el.removeAttribute('aria-current'); });
  const nav = q(`.pv-nav-item[data-view="${id}"]`);
  if (nav) { nav.classList.add('active'); nav.setAttribute('aria-current', 'page'); }
  qq('.app-view.active').forEach(el => el.classList.remove('active'));
  view.classList.add('active');
  renderTopbarForView(id);
  module.onOpen?.();
}

function setToolbarActive(sel, value, key = 'mode') {
  qq(sel).forEach(btn => {
    const active = btn.dataset[key] === value;
    btn.classList.toggle('tb-btn-primary', active);
    btn.classList.toggle('tb-btn-ghost', !active);
    btn.classList.toggle('active', active);
  });
}

function renderTopbarForView(viewId) {
  const module = getPeyvandModule(viewId);
  const topbar = q('.pv-topbar');
  const hideTopbar = !!module?.noTopbar && (!isMobile() || APP_CONFIG.single);
  if (topbar) topbar.style.display = hideTopbar ? 'none' : '';
  MODULES.flatMap(m => m.topbarIds || []).forEach(id => {
    const el = document.getElementById(id);
    if (el) el.style.display = 'none';
  });
  if (!module || hideTopbar) return;
  if (module.renderTopbar) {
    module.renderTopbar();
    return;
  }
  const el = document.getElementById(module.topbarIds?.[0]);
  if (el) { el.style.display = 'flex'; el.style.flex = '1'; }
}

// Each module supplies its own searchable content; core owns only navigation.
function buildSearchIndex() {
  S.searchIndex = [];
  const add = (title, viewId, el, meta = '') => title && S.searchIndex.push({
    title, viewId, el, meta, key: normSearch([title, meta].join(' '))
  });
  qq('.pv-nav-item').forEach(el => add(el.querySelector('.nav-label')?.textContent?.trim() || '', el.dataset.view, el, 'منوی اصلی'));
  MODULES.forEach(module => module.search?.(add));
}

function closePeyvandOverlays() {
  pop.close();
  MODULES.forEach(module => module.close?.());
}
