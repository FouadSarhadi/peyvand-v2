function handleDashboardClick(e) {
  if (S.correspondence?.handleLetterWorkspaceClick?.(e)) return true;
  // ── Notification hub (desktop) ──────────────────────────────────────────
  const desktopHubBtn = e.target.closest('#desktop-hub-btn');
  if (desktopHubBtn) {
    e.preventDefault(); e.stopPropagation();
    if (pop.el) pop.close();
    const panel = q('#desktop-hub-panel');
    if (panel?.classList.contains('open')) closeDesktopHub(); else openDesktopHub();
    return true;
  }
  const profileBtn = e.target.closest('#desktop-profile-btn');
  if (profileBtn) {
    e.preventDefault(); e.stopPropagation();
    closeDesktopHub();
    if (pop.el) { pop.close(); return true; }
    pop.open(profileBtn, '', `
      <div class="profile-popup ui-glass">
          <div class="profile-popup-avatar">ع</div>
          <div class="profile-popup-name">علی احمدی</div>
          <div class="profile-popup-role">مدیر فنی</div>
        <div class="profile-popup-body">
          <div class="profile-popup-row"><svg viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>پروفایل من</div>
          <div class="profile-popup-row"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/></svg>تنظیمات</div>
          <div class="profile-popup-row"><svg viewBox="0 0 24 24"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>تغییر رمز عبور</div>
          <div class="profile-popup-row"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>راهنما و پشتیبانی</div>
          <div class="profile-popup-divider"></div>
          <div class="profile-popup-row profile-popup-logout"><svg viewBox="0 0 24 24"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>خروج از حساب</div>
        </div>
      </div>
    `, 260);
    return true;
  }
  const profileRow = e.target.closest('.profile-popup-row');
  if (profileRow) {
    e.stopPropagation();
    openProfileAction(profileRow);
    return true;
  }
  const desktopDismiss = e.target.closest('#desktop-hub-panel .notif-hub-item-dismiss');
  if (desktopDismiss) {
    e.preventDefault(); e.stopPropagation();
    const item = desktopDismiss.closest('.notif-hub-item');
    const idx = item?.dataset.notifIdx;
    if (idx != null) removeNotifByIndex(Number(idx));
    else { item?.remove(); syncHubCounts(); }
    return true;
  }

  // ── Floating badge close ─────────────────────────────────────────────────
  const badgeClose = e.target.closest('#badges-col .badge-close');
  if (badgeClose) {
    e.preventDefault(); e.stopPropagation();
    const badge = badgeClose.closest('.pv-badge');
    const idx = badge?.dataset.badgeIdx != null ? Number(badge.dataset.badgeIdx) : [...q('#badges-col').children].indexOf(badge);
    if (idx >= 0) removeNotifByIndex(idx);
    else badge?.remove();
    return true;
  }

  // Close desktop hub on outside click
  const desktopHub = q('#desktop-hub');
  if (desktopHub && !desktopHub.contains(e.target)) {
    const panel = q('#desktop-hub-panel');
    if (panel?.classList.contains('open')) closeDesktopHub();
  }

  // ── Task state menu ──────────────────────────────────────────────────────
  const taskDot = e.target.closest('.task-dot');
  if (taskDot) {
    e.preventDefault(); e.stopPropagation();
    const menu = q('#task-state-menu');
    if (menu?.classList.contains('visible') && S.activeTask === taskDot.closest('.pv-task')) closeTaskMenu();
    else openTaskMenu(taskDot);
    return true;
  }
  const taskAction = e.target.closest('#task-state-menu button[data-task-state]');
  if (taskAction) {
    setTaskState(S.activeTask, taskAction.dataset.taskState);
    closeTaskMenu();
    return true;
  }
  if (!e.target.closest('#task-state-menu') && !e.target.closest('.task-dot')) closeTaskMenu();

  // ── Dashboard widget toggle ───────────────────────────────────────────────
  const widgetBtn = e.target.closest('[data-dashboard-widget-btn]');
  if (widgetBtn) {
    e.stopPropagation();
    const cards = qq('#dashboard-view .pv-card');
    pop.open(widgetBtn, 'نمایش ویجت‌های خانه',
      cards.map((c,i) => `<label class="ui-popover-check"><input type="checkbox" data-card-toggle="${i}" ${c.style.display==='none'?'':'checked'}><span>${esc(c.querySelector('.card-title')?.textContent||`ویجت ${i+1}`)}</span></label>`).join('') +
      '<div class="ui-popover-note">با برداشتن تیک، ویجت پنهان می‌شود.</div>', 224);
    return true;
  }
  const cardToggle = e.target.closest('[data-card-toggle]');
  if (cardToggle) {
    const card = qq('#dashboard-view .pv-card')[Number(cardToggle.dataset.cardToggle)];
    if (card) card.style.display = cardToggle.checked ? '' : 'none';
    syncDashPerfHeight();
    return true;
  }
return false;
}
