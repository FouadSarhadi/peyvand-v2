function searchInbox(add) {
  qq('#inbox-view .tb-btn[data-inbox-action]').forEach(el => add(el.textContent?.trim() || '', 'inbox-view', el, 'دبیرخانه'));
  qq('#inbox-view thead th').forEach(el => {
    const title = el.textContent?.trim();
    if (title) add(title, 'inbox-view', el, 'ستون‌های دبیرخانه');
  });
}

registerPeyvandModule('inbox-view', {
  mount() {
    const options = PV_MODULE_META['inbox-view'].options || {};
    const defaultFolder = options.folder || ({ crm:'customers', personnel:'employees', dms:'archive' }[options.dataSet] || 'inbox');
    S.correspondence?.syncAllLettersToInbox?.();
    initInboxFeatures();
    renderInbox(defaultFolder);
    initDocumentRegistration();
    initRecordRegistration();
    q('#inbox-letter-back')?.addEventListener('click', closeInboxLetter);
    q('#inbox-view')?.addEventListener('input', e => {
      if (!e.target.matches('[data-inbox-query]')) return;
      S.inboxQuery = e.target.value;
      S.inboxPage = 1;
      renderInbox(S.inboxFolder);
    });
    q('#inbox-view')?.addEventListener('change', e => {
      if (e.target.matches('[data-inbox-sort]')) {
        S.inboxSort = e.target.value;
        S.inboxPage = 1;
        renderInbox(S.inboxFolder);
        return;
      }
      if (e.target.closest('.inbox-select-all')) {
        qq('#inbox-view .inbox-row-check').forEach(cb => cb.checked = e.target.checked);
        syncInboxToolbar();
      } else if (e.target.closest('.inbox-row-check')) syncInboxToolbar();
    });
  },
  search: searchInbox,
  handleClick: handleInboxClick
});
