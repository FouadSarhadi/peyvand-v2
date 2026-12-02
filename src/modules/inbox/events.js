function handleInboxClick(e) {
  // ── Inbox actions ─────────────────────────────────────────────────────────
  const inboxAction = e.target.closest('[data-inbox-action]');
  if (inboxAction) {
    const act = inboxAction.dataset.inboxAction;
    e.stopPropagation();
    if (act === 'folder') {
      const opts = [['inbox','دریافتی','نامه‌های ورودی'],['sent','ارسالی','نامه‌های ارسالی'],['deleted','حذف شده','موارد پاک شده'],['archive','آرشیو','نامه‌های بایگانی شده']];
      const popEl = pop.open(inboxAction, 'پوشه نامه‌ها', opts.map(([v,l,s]) => `<button class="ui-menu-row" type="button" data-inbox-folder="${v}"><span class="ui-menu-row-title">${l}</span><span class="ui-menu-row-sub">${s}</span></button>`).join(''), 150);
      popEl?.querySelectorAll('[data-inbox-folder]').forEach(btn => btn.addEventListener('click', ev => { ev.stopPropagation(); renderInbox(btn.dataset.inboxFolder); pop.close(); }));
    } else {
      const noSel = !qq('#inbox-view .inbox-row-check:checked').length;
      if (noSel && act !== 'more') { pop.open(inboxAction, '', '<p style="font-size:12px;color:var(--c-text-2);text-align:center;padding:4px 0;margin:0">یکی از نامه‌ها را انتخاب کنید</p>', 250); return true; }
      if (act === 'history') showInboxHistory();
      else if (act === 'refer') showInboxRefer();
      else if (act === 'delete') moveInboxRows('deleted');
      else if (act === 'archive') moveInboxRows('archive');
      else if (act === 'more') {
        const moreEl = pop.open(inboxAction, 'گزینه‌های بیشتر', `<button class="ui-menu-row" type="button" data-more-act="mark-read"><span class="ui-menu-row-title">علامت‌گذاری خوانده‌شده</span><span class="ui-menu-row-sub">عملیات تکمیلی</span></button><button class="ui-menu-row" type="button" data-more-act="copy"><span class="ui-menu-row-title">ارسال رونوشت</span></button><button class="ui-menu-row" type="button" data-more-act="print"><span class="ui-menu-row-title">چاپ</span></button>`, 200);
        moreEl?.querySelectorAll('[data-more-act]').forEach(btn => btn.addEventListener('click', ev => {
          ev.stopPropagation();
          const body = moreEl.querySelector('.ui-popover-body');
          if (!body) return true;
          const existing = body.querySelector('.more-inline-msg');
          if (existing) existing.remove();
          const msg = document.createElement('p');
          msg.className = 'more-inline-msg';
          msg.style.cssText = 'font-size:11px;color:var(--c-text-3);text-align:center;padding:6px 0 2px;margin:0';
          msg.textContent = qq('#inbox-view .inbox-row-check:checked').length
            ? 'در ورژن دمو غیرفعال است'
            : 'یکی از نامه‌ها را انتخاب کنید';
          body.appendChild(msg);
        }));
      }
    }
    return true;
  }
  const inboxSelectAll = e.target.closest('.inbox-select-all');
  if (inboxSelectAll) { qq('#inbox-view .inbox-row-check').forEach(cb => cb.checked = inboxSelectAll.checked); syncInboxToolbar(); return true; }
  const inboxRowCheck = e.target.closest('.inbox-row-check');
  if (inboxRowCheck) { syncInboxToolbar(); return true; }
  const inboxRow = e.target.closest('#inbox-tbody tr, .inbox-card');
  if (inboxRow && !e.target.closest('.inbox-row-check')) {
    const row = (INBOX_DATA[S.inboxFolder] || []).find(r => r.id === inboxRow.dataset.rowId);
    if (row) { showInboxLetter(row); return true; }
  }
return false;
}
