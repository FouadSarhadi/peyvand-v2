function searchLifecycle(add) {
  S.hrCases.forEach(item => add(`${item.employeeName} ${hrCaseTypeLabel(item.type)}`, 'lifecycle-view', null, 'چرخه خدمت'));
  ['استخدام','تعهدنامه','آموزش ورودی','HSE','بازنشستگی','تسویه'].forEach(title => add(title, 'lifecycle-view', null, 'چرخه خدمت'));
}

registerPeyvandModule('lifecycle-view', {
  mount: renderLifecycleView,
  search: searchLifecycle,
  handleClick: handleLifecycleClick
});
