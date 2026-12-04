function searchProcess(add) {
  S.processInstances.forEach(instance => add(`${instance.id} ${instance.title}`, 'process-view', null, 'نمونه‌های فرآیند'));
  ['نسخه فرآیند','SLA','سابقه فرآیند','تایید وظیفه','برگشت برای اصلاح'].forEach(title => add(title, 'process-view', null, 'نمونه‌های فرآیند'));
}

registerPeyvandModule('process-view', {
  mount: renderProcessView,
  search: searchProcess,
  handleClick: handleProcessClick
});
