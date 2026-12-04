function searchEvaluation(add) {
  S.evaluationCycle.kpis.forEach(kpi => add(kpi.title, 'evaluation-view', null, 'کارت ارزیابی'));
  ['وزن KPI','خودارزیابی','امتیاز مدیر','تایید ارزیابی','برنامه آموزش'].forEach(title => add(title, 'evaluation-view', null, 'کارت ارزیابی'));
}

registerPeyvandModule('evaluation-view', {
  mount: renderEvaluationView,
  search: searchEvaluation,
  handleClick: handleEvaluationClick
});
