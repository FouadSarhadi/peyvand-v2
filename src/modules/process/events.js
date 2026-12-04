function handleProcessClick(e) {
  const start = e.target.closest('[data-process-start]');
  if (start) {
    e.stopPropagation();
    const instance = startProcessFromCurrentForm();
    if (instance) { renderProcessView(); }
    else pop.open(start, 'شروع فرآیند', '<p class="process-empty">تعریف منتشرشده‌ای برای شروع وجود ندارد.</p>', 260);
    return true;
  }
  const version = e.target.closest('[data-process-new-version]');
  if (version) { e.stopPropagation(); createProcessVersion(); return true; }
  const publish = e.target.closest('[data-process-publish]');
  if (publish) { e.stopPropagation(); publishProcessVersion(); return true; }
  const bottlenecks = e.target.closest('[data-process-bottlenecks]');
  if (bottlenecks) { e.stopPropagation(); S.processShowBottlenecks = !S.processShowBottlenecks; renderProcessView(); return true; }
  const exportButton = e.target.closest('[data-process-export]');
  if (exportButton) { e.stopPropagation(); exportProcessInstances(); return true; }
  const row = e.target.closest('[data-process-instance]');
  if (row) { e.stopPropagation(); S.processSelectedId = row.dataset.processInstance; renderProcessView(); return true; }
  const action = e.target.closest('[data-process-action]');
  if (action) {
    e.stopPropagation();
    const instance = S.processInstances.find(item => item.id === action.dataset.processId);
    if (instance) openProcessActionDialog(instance, action.dataset.processAction, action);
    return true;
  }
  return false;
}
