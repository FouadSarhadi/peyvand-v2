// ─── CONFIGURABLE INIT ────────────────────────────────────────────────────────
function init() {
  searchResultsEl = document.createElement('div');
  searchResultsEl.className = 'sidebar-search-results pv-search-hidden';
  q('.pv-nav-list')?.insertAdjacentElement('beforebegin', searchResultsEl);
  sidebarSearchInput?.addEventListener('input', e => renderSearchResults(e.target.value));
  sidebarSearchInput?.addEventListener('search', e => renderSearchResults(e.target.value));
  sidebarSearchInput?.addEventListener('focus', () => {
    if (guideOverlayEl?.classList.contains('visible')) return;
    if (isMobile() && S.sidebar === 'collapsed') setSidebar('full');
  });
  sidebarBackdrop?.addEventListener('click', () => setSidebar('collapsed'));
  q('.brand-mark')?.addEventListener('click', () => {
    openView(APP_CONFIG.initialView);
    if (isMobile()) setSidebar('collapsed');
  });

  const syncTbScale = () => {
    const hero = q('.hero-visual');
    const cs = hero ? getComputedStyle(hero) : null;
    const pad = cs ? (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0) : 32;
    const w = hero ? hero.clientWidth - pad : (window.innerWidth - 32);
    document.documentElement.style.setProperty('--tb-scale', Math.max(0.5, Math.min(1, w / 400)));
  };
  syncTbScale();
  window.addEventListener('resize', () => {
    if (!isMobile()) setSidebar('collapsed');
    syncSidebarWidth();
    syncTbScale();
  });
  const phoneTimeEl = q('#phone-status-time');
  if (phoneTimeEl) phoneTimeEl.textContent = toP(nowTime());

  MODULES.forEach(module => module.init?.());
  openView(APP_CONFIG.initialView);
  setSidebar('collapsed');

  guideCloseEl?.addEventListener('click', closeGuideOverlay);
  guideNextEl?.addEventListener('click', () => {
    const idx = GUIDE_ORDER.indexOf(currentGuideViewId);
    if (idx === -1 || idx >= GUIDE_ORDER.length - 1) return;
    const nextView = GUIDE_ORDER[idx + 1];
    openView(nextView, true);
  });
  guideDisableEl?.addEventListener('click', () => {
    guideDisabled = true;
    closeGuideOverlay();
  });
  guideOverlayEl?.addEventListener('click', e => { if (e.target === guideOverlayEl) showGuideTip(e); });
  requestAnimationFrame(() => openGuideOverlay(APP_CONFIG.initialView));

  let navHistory = [APP_CONFIG.initialView], navIdx = 0, navSuppress = false;
  const originalOpenView = openView;
  openView = function (id, showGuide = false) {
    if (!navSuppress) {
      navHistory = navHistory.slice(0, navIdx + 1);
      if (navHistory[navIdx] !== id) { navHistory.push(id); navIdx++; }
    }
    navSuppress = false;
    const result = originalOpenView(id, showGuide);
    updateFwdBtn();
    updateBackBtn();
    return result;
  };
  function updateFwdBtn() {
    const btn = q('[data-browser-action="forward"]');
    if (btn) btn.style.opacity = navIdx < navHistory.length - 1 ? '1' : '.3';
  }
  function updateBackBtn() {
    const btn = q('[data-browser-action="back"]');
    if (btn) btn.style.opacity = navIdx > 0 ? '1' : '.3';
  }
  q('.browser-nav-btns')?.addEventListener('click', e => {
    const btn = e.target.closest('[data-browser-action]');
    if (!btn) return;
    const action = btn.dataset.browserAction;
    if (action === 'back' && navIdx > 0) {
      navIdx--;
      navSuppress = true;
      originalOpenView(navHistory[navIdx]);
      updateFwdBtn(); updateBackBtn();
    } else if (action === 'forward' && navIdx < navHistory.length - 1) {
      navIdx++;
      navSuppress = true;
      originalOpenView(navHistory[navIdx]);
      updateFwdBtn(); updateBackBtn();
    } else if (action === 'refresh') {
      closePeyvandOverlays();
      closeGuideOverlay();
      setSidebar('collapsed');
      navHistory = [APP_CONFIG.initialView]; navIdx = 0;
      originalOpenView(APP_CONFIG.initialView);
      updateFwdBtn(); updateBackBtn();
    }
  });
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
else init();
