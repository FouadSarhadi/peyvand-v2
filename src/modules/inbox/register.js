function searchInbox(add) {
  qq('#inbox-view .tb-btn[data-inbox-action]').forEach(el => add(el.textContent?.trim() || '', 'inbox-view', el, 'دبیرخانه'));
  qq('#inbox-view thead th').forEach(el => {
    const title = el.textContent?.trim();
    if (title) add(title, 'inbox-view', el, 'ستون‌های دبیرخانه');
  });
}

registerPeyvandModule('inbox-view', {
  mount() {
    renderInbox(PV_MODULE_META['inbox-view'].options?.folder || 'inbox');
    q('#inbox-letter-back')?.addEventListener('click', closeInboxLetter);
    q('#inbox-view')?.addEventListener('change', e => {
      if (e.target.closest('.inbox-select-all')) {
        qq('#inbox-view .inbox-row-check').forEach(cb => cb.checked = e.target.checked);
        syncInboxToolbar();
      } else if (e.target.closest('.inbox-row-check')) syncInboxToolbar();
    });
  },
  search: searchInbox,
  handleClick: handleInboxClick
});
