function handlePerformanceClick(e) {
  const editGoals = e.target.closest('[data-perf-edit-goals]');
  if (editGoals) { e.stopPropagation(); openPerformanceGoalEditor(editGoals); return true; }
  const exportReport = e.target.closest('[data-perf-export]');
  if (exportReport) { e.stopPropagation(); exportPerformanceReport(); return true; }
  const perfPeriodBtn = e.target.closest('#perf-period-toolbar [data-perf-period]');
  if (perfPeriodBtn) { renderPerformanceView(perfPeriodBtn.dataset.perfPeriod); return true; }
return false;
}
