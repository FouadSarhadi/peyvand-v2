function handleEvaluationClick(e) {
  const gapComment = e.target.closest('[data-evaluation-gap-comment]');
  if (gapComment) { e.stopPropagation(); openEvaluationGapComment(gapComment); return true; }
  const edit = e.target.closest('[data-evaluation-edit-kpi]');
  if (edit && !edit.disabled) { e.stopPropagation(); const kpi = S.evaluationCycle.kpis.find(item => item.id === edit.dataset.evaluationEditKpi); if (kpi) openEvaluationKpiEditor(kpi, edit); return true; }
  const add = e.target.closest('[data-evaluation-add-kpi]');
  if (add && !add.disabled) { e.stopPropagation(); addEvaluationKpi(add); return true; }
  const calibrate = e.target.closest('[data-evaluation-calibrate]');
  if (calibrate && !calibrate.disabled) { e.stopPropagation(); openEvaluationCalibration(calibrate); return true; }
  const approve = e.target.closest('[data-evaluation-approve]');
  if (approve && !approve.disabled) { e.stopPropagation(); approveEvaluation(approve); return true; }
  const training = e.target.closest('[data-evaluation-training]');
  if (training) { e.stopPropagation(); openTrainingPlan(training); return true; }
  const exportButton = e.target.closest('[data-evaluation-export]');
  if (exportButton) { e.stopPropagation(); exportEvaluation(); return true; }
  return false;
}
