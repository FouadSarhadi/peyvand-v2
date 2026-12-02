function searchPerformance(add) {
  ['گزارش عملکرد', 'اهداف و تارگت‌های فردی', 'بازخورد کیفی', 'وظایف تکمیل‌شده', 'حضور و غیاب', 'ماهانه', 'سه‌ماهه', 'شش‌ماهه', 'سالانه']
    .forEach(title => add(title, 'performance-view', null, 'گزارش عملکرد'));
}

registerPeyvandModule('performance-view', {
  mount() { renderPerformanceView('month'); },
  search: searchPerformance,
  handleClick: handlePerformanceClick
});
