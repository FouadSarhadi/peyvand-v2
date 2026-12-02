function searchWorkflow(add) {
  ['مرخصی', 'خرید', 'قرارداد', 'گردش کار مرخصی', 'گردش کار خرید', 'گردش کار قرارداد']
    .forEach(title => add(title, 'workflow-view', null, 'گردش‌کار'));
  ['پیکربندی', 'پیش‌نمایش', 'ذخیره گردش‌کار'].forEach(title => add(title, 'workflow-view', null, 'گردش‌کار'));
}

registerPeyvandModule('workflow-view', {
  mount() { wfReset(PV_MODULE_META['workflow-view'].options?.preset || 'leave'); },
  search: searchWorkflow,
  handleClick: handleWorkflowClick
});
