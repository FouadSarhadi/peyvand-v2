function renderDashboardTopbar() {
  const el = document.getElementById('dashboard-topbar-actions');
  if (!el) return;
  el.style.display = 'flex';
  el.style.flex = '1';
  const notifs = qq('#badges-col .pv-badge').map((b, i) => ({
    title: b.querySelector('.badge-num')?.textContent?.trim() || '',
    sub: b.querySelector('.badge-sub')?.textContent?.trim() || '',
    icon: b.querySelector('.badge-icon')?.innerHTML || '',
    idx: b.dataset.badgeIdx != null ? Number(b.dataset.badgeIdx) : i
  }));
  el.innerHTML = `
    <div class="topbar-actions-shell">
      ${HAMB_MENU}
      <div class="tb-pill"><span class="tb-pill-label">نمایش</span><div class="tb-pill-divider"></div><button type="button" class="tb-pill-btn" data-dashboard-widget-btn>ویجت‌ها ▾</button></div>
      <div class="notif-hub--desktop" id="desktop-hub">
        <button type="button" class="notif-hub-btn" id="desktop-hub-btn" aria-label="اعلان‌ها" aria-expanded="false">
          <svg viewBox="0 0 24 24"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
          <span class="notif-hub-badge" id="desktop-hub-badge">${toP(notifs.length)}</span>
        </button>
        <div class="notif-hub-panel" id="desktop-hub-panel">
          <div class="notif-hub-head"><div class="notif-hub-head-title">اعلان‌ها</div><div class="notif-hub-head-count" id="desktop-hub-count">${toP(notifs.length)} مورد</div></div>
          <div class="notif-hub-list">${notifs.length ? notifs.map(n => `
            <div class="notif-hub-item" data-notif-idx="${n.idx}">
              <div class="notif-hub-item-icon">${n.icon}</div>
              <div class="notif-hub-item-body"><div class="notif-hub-item-title">${esc(n.title)}</div><div class="notif-hub-item-sub">${esc(n.sub)}</div></div>
              <button class="notif-hub-item-dismiss" type="button" aria-label="بستن">×</button>
            </div>`).join('') : '<div class="notif-hub-empty">هیچ اعلان جدیدی ندارید</div>'}</div>
        </div>
        <button type="button" class="pv-profile-btn" id="desktop-profile-btn" aria-label="پروفایل"><svg viewBox="0 3 24 19"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg></button>
      </div>
    </div>`;
}

function searchDashboard(add) {
  qq('#dashboard-view .card-title').forEach(el => add(el.textContent?.trim() || '', 'dashboard-view', el, 'داشبورد'));
  qq('#today-tasks .task-txt').forEach(el => add(el.textContent?.trim() || '', 'dashboard-view', el, 'وظایف امروز'));
  qq('#dashboard-view .prog-meta span:first-child').forEach(el => add(el.textContent?.trim() || '', 'dashboard-view', el, 'پروژه‌های فعال'));
  qq('#dashboard-view .sales-legend-text').forEach(el => add(el.textContent?.trim() || '', 'dashboard-view', el, 'میزان فروش'));
}

registerPeyvandModule('dashboard-view', {
  mount() { if (PV_MODULE_META['inbox-view']) initRoleCartable(); },
  init() {
    initWeeklyChart();
    initSalesPie();
    syncHubCounts();
    buildDashboardPerfCard();
    window.addEventListener('resize', syncDashPerfHeight);
    window.addEventListener('scroll', () => q('#weekly-tooltip')?.classList.remove('visible'), true);
  },
  renderTopbar: renderDashboardTopbar,
  search: searchDashboard,
  handleClick: handleDashboardClick,
  close() { closeTaskMenu(); closeDesktopHub(); }
});
