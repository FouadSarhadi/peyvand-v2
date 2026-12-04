function searchWorkflow(add) {
  ['مرخصی', 'خرید', 'قرارداد', 'گردش کار مرخصی', 'گردش کار خرید', 'گردش کار قرارداد']
    .forEach(title => add(title, 'workflow-view', null, 'گردش‌کار'));
  ['پیکربندی', 'پیش‌نمایش', 'ذخیره گردش‌کار'].forEach(title => add(title, 'workflow-view', null, 'گردش‌کار'));
  const preset = PV_MODULE_META['workflow-view'].options?.preset;
  if (preset === 'meeting') {
    ['جلسه', 'دعوت به جلسه', 'صورتجلسه', 'مصوبات'].forEach(title => add(title, 'workflow-view', null, 'مدیریت جلسات'));
  } else if (preset === 'evaluation') {
    ['ارزیابی عملکرد', 'KPI', 'خودارزیابی', 'آموزش و توسعه'].forEach(title => add(title, 'workflow-view', null, 'ارزیابی عملکرد'));
  } else if (preset === 'recruitment') {
    ['استخدام', 'قرارداد', 'تعهدنامه', 'پرونده استخدام'].forEach(title => add(title, 'workflow-view', null, 'منابع انسانی'));
  } else if (preset === 'offboarding') {
    ['استعفا', 'بازنشستگی', 'تسویه', 'خروج از سازمان'].forEach(title => add(title, 'workflow-view', null, 'منابع انسانی'));
  } else if (preset === 'warning') {
    ['اخطار', 'تذکر', 'اقدام اصلاحی'].forEach(title => add(title, 'workflow-view', null, 'منابع انسانی'));
  } else if (preset === 'retirement') {
    ['بازنشستگی', 'پایان خدمت', 'تسویه'].forEach(title => add(title, 'workflow-view', null, 'منابع انسانی'));
  } else if (preset === 'hse') {
    ['HSE', 'بهداشت', 'ایمنی', 'ریسک'].forEach(title => add(title, 'workflow-view', null, 'منابع انسانی'));
  }
}

registerPeyvandModule('workflow-view', {
  mount() { wfReset(PV_MODULE_META['workflow-view'].options?.preset || 'leave'); initWorkflowFeatures(); },
  search: searchWorkflow,
  handleClick: handleWorkflowClick
});
