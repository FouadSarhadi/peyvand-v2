function searchWorkflow(add) {
  ['مرخصی', 'خرید', 'قرارداد', 'گردش کار مرخصی', 'گردش کار خرید', 'گردش کار قرارداد']
    .forEach(title => add(title, 'workflow-view', null, 'گردش‌کار'));
  ['پیکربندی', 'پیش‌نمایش', 'ذخیره گردش‌کار'].forEach(title => add(title, 'workflow-view', null, 'گردش‌کار'));
  if (PV_MODULE_META['workflow-view'].options?.preset === 'meeting') {
    ['جلسه', 'دعوت به جلسه', 'صورتجلسه', 'مصوبات'].forEach(title => add(title, 'workflow-view', null, 'مدیریت جلسات'));
  }
}

registerPeyvandModule('workflow-view', {
  mount() { wfReset(PV_MODULE_META['workflow-view'].options?.preset || 'leave'); },
  search: searchWorkflow,
  handleClick: handleWorkflowClick
});
