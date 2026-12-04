function handleCreateDocClick(e) {
  if (handleLetterWorkspaceClick(e)) return true;
  const createDocBtn = e.target.closest('[data-create-doc-new],[data-create-doc-search],[data-create-doc-filter]');
  if (createDocBtn) {
    e.stopPropagation();
    if (createDocBtn.hasAttribute('data-create-doc-search')) openCreateDocSearch(createDocBtn);
    else if (createDocBtn.hasAttribute('data-create-doc-filter')) openCreateDocFilter(createDocBtn);
    else openCreateDocDialog(createDocBtn, 'pattern');
    return true;
  }
  const cdSub = e.target.closest('#create-doc-view .cd-sub[data-doc-tile]');
  if (cdSub) {
    e.stopPropagation();
    const label = cdSub.textContent.trim();
    const kind = label.includes('الگو') ? 'pattern' : label.includes('پیش‌نویس') ? 'draft' : label.includes('شماره') ? 'number' : 'create';
    const group = cdSub.closest('.cd-group')?.querySelector('.cd-group-title')?.textContent?.trim() || 'نامه';
    openCreateDocDialog(cdSub, kind, group);
    return true;
  }
  return false;
}
