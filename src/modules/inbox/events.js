function handleInboxClick(e) {
  if (S.correspondence?.handleLetterWorkspaceClick?.(e)) return true;
  // ── Inbox actions ─────────────────────────────────────────────────────────
  const inboxAction = e.target.closest('[data-inbox-action]');
  if (inboxAction) {
    const act = inboxAction.dataset.inboxAction;
    e.stopPropagation();
    if (act === 'folder') {
      const opts = inboxFolderOptions();
      const popEl = pop.open(inboxAction, 'پوشه نامه‌ها', opts.map(([v,l,s]) => `<button class="ui-menu-row" type="button" data-inbox-folder="${v}"><span class="ui-menu-row-title">${l}</span><span class="ui-menu-row-sub">${s} · ${toP(inboxFolderCount(v))} مورد</span></button>`).join(''), 170);
      popEl?.querySelectorAll('[data-inbox-folder]').forEach(btn => btn.addEventListener('click', ev => { ev.stopPropagation(); renderInbox(btn.dataset.inboxFolder); pop.close(); }));
    } else if (act === 'register') {
      openDocumentRegistration(inboxAction);
    } else if (act === 'new-record') {
      openInboxRecordRegistration(inboxAction);
    } else if (act === 'batch-register') {
      openBatchDocumentRegistration(inboxAction);
    } else if (act === 'archive-report') {
      exportArchiveReport();
    } else if (act === 'read') {
      toggleInboxReadAll();
    } else if (act === 'export') {
      exportInbox();
    } else {
      const noSel = !qq('#inbox-view .inbox-row-check:checked').length;
      if (noSel && act !== 'more') { pop.open(inboxAction, '', '<p style="font-size:12px;color:var(--c-text-2);text-align:center;padding:4px 0;margin:0">یکی از نامه‌ها را انتخاب کنید</p>', 250); return true; }
      const selectedRow = getSelectedInboxData()[0];
      const permissionAction = { refer:'refer', delete:'delete', archive:'edit' }[act];
      if (inboxDataSet() === 'dms' && selectedRow && permissionAction && !canDocumentAction(selectedRow, permissionAction)) { inboxMoreMessage(inboxAction, 'شما مجوز انجام این عملیات را ندارید.'); return true; }
      if (act === 'history') showInboxHistory();
      else if (act === 'refer') showInboxRefer();
      else if (act === 'delete') moveInboxRows('deleted');
      else if (act === 'archive') moveInboxRows('archive');
      else if (act === 'more') {
        const moreEl = pop.open(inboxAction, 'گزینه‌های بیشتر', `<button class="ui-menu-row" type="button" data-more-act="mark-read"><span class="ui-menu-row-title">علامت‌گذاری خوانده‌شده</span><span class="ui-menu-row-sub">عملیات تکمیلی</span></button><button class="ui-menu-row" type="button" data-more-act="copy"><span class="ui-menu-row-title">ارسال رونوشت</span></button><button class="ui-menu-row" type="button" data-more-act="print"><span class="ui-menu-row-title">چاپ</span></button>`, 200);
        moreEl?.querySelectorAll('[data-more-act]').forEach(btn => btn.addEventListener('click', ev => {
          ev.stopPropagation();
          const action = btn.dataset.moreAct;
          if (action === 'mark-read') {
            const selected = getSelectedInboxData();
            if (!selected.length) inboxMoreMessage(btn, 'یکی از نامه‌ها را انتخاب کنید');
            else { selected.forEach(row => S.inboxRead.add(row.id)); pop.close(); renderInbox(S.inboxFolder); }
          } else if (action === 'copy') inboxCopySelected(btn);
          else if (action === 'print') inboxPrintSelected(btn);
        }));
      }
    }
    return true;
  }
  const inboxPage = e.target.closest('[data-inbox-page]');
  if (inboxPage) {
    e.stopPropagation();
    S.inboxPage = Number(inboxPage.dataset.inboxPage) || 1;
    renderInbox(S.inboxFolder);
    return true;
  }
  const readCurrent = e.target.closest('[data-inbox-read-current]');
  if (readCurrent) {
    e.stopPropagation();
    toggleInboxRead(readCurrent.dataset.inboxReadCurrent);
    return true;
  }
  const editCurrent = e.target.closest('[data-inbox-edit-current]');
  if (editCurrent) {
    e.stopPropagation();
    const row = inboxRows(S.inboxFolder).find(item => item.id === S.inboxCurrentLetterId);
    openDocumentEdit(editCurrent, row);
    return true;
  }
  const versionCurrent = e.target.closest('[data-inbox-version-current]');
  if (versionCurrent) {
    e.stopPropagation();
    openDocumentVersions(versionCurrent, inboxRows(S.inboxFolder).find(item => item.id === S.inboxCurrentLetterId));
    return true;
  }
  const accessCurrent = e.target.closest('[data-inbox-access-current]');
  if (accessCurrent) {
    e.stopPropagation();
    openDocumentAccess(accessCurrent, inboxRows(S.inboxFolder).find(item => item.id === S.inboxCurrentLetterId));
    return true;
  }
  const loanCurrent = e.target.closest('[data-inbox-loan-current]');
  if (loanCurrent) {
    e.stopPropagation();
    openDocumentLoan(loanCurrent, inboxRows(S.inboxFolder).find(item => item.id === S.inboxCurrentLetterId));
    return true;
  }
  const lockCurrent = e.target.closest('[data-inbox-lock-current]');
  if (lockCurrent) {
    e.stopPropagation();
    toggleDocumentLock(lockCurrent, inboxRows(S.inboxFolder).find(item => item.id === S.inboxCurrentLetterId));
    return true;
  }
  const retentionCurrent = e.target.closest('[data-inbox-retention-current]');
  if (retentionCurrent) {
    e.stopPropagation();
    openDocumentRetention(retentionCurrent, inboxRows(S.inboxFolder).find(item => item.id === S.inboxCurrentLetterId));
    return true;
  }
  const returnLoan = e.target.closest('[data-document-return]');
  if (returnLoan) {
    e.stopPropagation();
    const row = inboxRows(S.inboxFolder).find(item => item.id === returnLoan.dataset.documentReturn);
    if (row) { returnDocumentLoan(row); pop.close(); }
    return true;
  }
  const inboxSelectAll = e.target.closest('.inbox-select-all');
  if (inboxSelectAll) { qq('#inbox-view .inbox-row-check').forEach(cb => cb.checked = inboxSelectAll.checked); syncInboxToolbar(); return true; }
  const inboxRowCheck = e.target.closest('.inbox-row-check');
  if (inboxRowCheck) { syncInboxToolbar(); return true; }
  const inboxRow = e.target.closest('#inbox-tbody tr, .inbox-card');
  if (inboxRow && !e.target.closest('.inbox-row-check')) {
    const row = inboxRows(S.inboxFolder).find(r => r.id === inboxRow.dataset.rowId);
    if (row) { showInboxLetter(row); return true; }
  }
return false;
}
