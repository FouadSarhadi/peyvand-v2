function handlePerformanceClick(e) {
  const perfPeriodBtn = e.target.closest('#perf-period-toolbar [data-perf-period]');
  if (perfPeriodBtn) { renderPerformanceView(perfPeriodBtn.dataset.perfPeriod); return true; }
return false;
}
