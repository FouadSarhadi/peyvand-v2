// ─── CORE DELEGATED EVENTS + MODULE DISPATCH ─────────────────────────────────
document.addEventListener('click', e => {
  if (pop.el && !pop.el.contains(e.target) && !e.target.closest('jdp-container')) pop.close();

  const navItem = e.target.closest('.pv-nav-item[data-view]');
  if (navItem && !e.target.closest('.sidebar-search-results')) {
    e.stopPropagation();
    if (isMobile() && S.sidebar === 'full' && navItem.classList.contains('active')) {
      setSidebar('collapsed');
      return;
    }
    openView(navItem.dataset.view);
    openGuideOverlay(navItem.dataset.view);
    if (isMobile()) { setSidebar('collapsed'); q('#sidebar-search-input').value = ''; renderSearchResults(''); }
    return;
  }

  const searchResultItem = e.target.closest('.search-result-item');
  if (searchResultItem) {
    const idx = Number(searchResultItem.dataset.searchIdx);
    const entry = S.searchIndex[idx];
    if (entry) {
      openView(entry.viewId);
      q('#sidebar-search-input').value = '';
      renderSearchResults('');
      if (isMobile()) setSidebar('collapsed');
      if (entry.el) requestAnimationFrame(() => {
        entry.el.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
        entry.el.classList.add('search-highlight');
        setTimeout(() => entry.el?.classList.remove('search-highlight'), 2000);
      });
    }
    return;
  }

  const mobileHamburger = e.target.closest('[data-mobile-hamburger]');
  if (mobileHamburger) {
    e.preventDefault(); e.stopPropagation();
    setSidebar(sidebarEl?.classList.contains('open') ? 'collapsed' : 'full');
    return;
  }
  const sidebarSearch = e.target.closest('.sidebar-search');
  if (sidebarSearch && isMobile()) { setSidebar('full'); q('#sidebar-search-input')?.focus(); return; }
  if (e.target.closest('.sidebar-backdrop')) { setSidebar('collapsed'); return; }

  for (const module of MODULES) {
    if (module.handleClick?.(e)) return;
  }

  if (isMobile() && sidebarEl?.classList.contains('open') && !guideOverlayEl?.classList.contains('visible')) setSidebar('collapsed');
}, true);

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closePeyvandOverlays();
});

// Keyboard activation for custom interactive rows. Native controls handle themselves.
document.addEventListener('keydown', e => {
  if (e.key !== 'Enter' && e.key !== ' ') return;
  if (e.target.matches('input,button,select,textarea,a,[contenteditable]')) return;
  const el = e.target.closest('.pv-nav-item[data-view],.chat-contact[data-thread],.brand-mark,#inbox-tbody tr[data-row-id],.inbox-card[data-row-id]');
  if (!el) return;
  e.preventDefault();
  el.click();
});

// Focus trap for the page guide overlay.
document.addEventListener('keydown', e => {
  if (e.key !== 'Tab' || !guideOverlayEl?.classList.contains('visible')) return;
  const focusable = [guideCloseEl, guideNextEl, guideDisableEl].filter(el => el && el.offsetParent !== null);
  if (!focusable.length) return;
  const first = focusable[0], last = focusable[focusable.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
});
