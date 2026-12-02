const sidebarEl = q('#sidebar'), sidebarBackdrop = q('.sidebar-backdrop');
const sidebarSearchInput = q('#sidebar-search-input');
let searchResultsEl;

function setSidebar(state) {
  S.sidebar = state;
  const full = state === 'full';
  sidebarEl?.classList.toggle('open', full);
  sidebarEl?.classList.toggle('full', full);
  sidebarBackdrop?.classList.toggle('visible', isMobile() && full);
  if (full) syncSidebarWidth();
}
function syncSidebarWidth() {
  if (!sidebarEl || !isMobile() || S.sidebar !== 'full') return;
  const c = (syncSidebarWidth._c || (syncSidebarWidth._c = document.createElement('canvas'))).getContext('2d');
  c.font = '600 11px Vazirmatn';
  const texts = ['.brand-name',...qq('.nav-label').map(() => '')].flatMap(s => s ? [q(s)?.textContent || ''] : qq('.nav-label').map(e => e.textContent));
  const maxW = Math.ceil(texts.reduce((m,t) => Math.max(m, c.measureText(t).width), 0)) + 96;
  sidebarEl.style.setProperty('--sidebar-full-width', `${Math.min(300, Math.max(220, maxW))}px`);
}


function renderSearchResults(query) {
  if (!searchResultsEl) return;
  const q2 = normSearch(query);
  sidebarEl?.classList.toggle('searching', !!q2);
  if (!q2) { searchResultsEl.classList.add('pv-search-hidden'); searchResultsEl.innerHTML = ''; return; }
  // map entries with their REAL index in S.searchIndex, then filter
  const hits = S.searchIndex
    .map((e, ri) => ({...e, ri}))
    .filter(e => e.key.includes(q2))
    .sort((a,b) => {
      const sa = a.key.startsWith(q2)?0:1;
      const sb = b.key.startsWith(q2)?0:1;
      return sa - sb;
    });
  // data-search-idx now stores the real S.searchIndex position, not the hits[] position
  searchResultsEl.innerHTML = hits.length
    ? hits.map(e => `<button type="button" class="search-result-item" data-search-idx="${e.ri}"><div class="search-result-title">${esc(e.title)}</div><div class="search-result-meta">${esc(e.meta)}</div></button>`).join('')
    : '<div class="search-result-empty">موردی پیدا نشد</div>';
  searchResultsEl.classList.remove('pv-search-hidden');
}

// ─── TASK STATE MENU ──────────────────────────────────────────────────────────
