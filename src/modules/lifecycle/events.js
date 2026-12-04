function handleLifecycleClick(e) {
  const select = e.target.closest('[data-lifecycle-select]');
  if (select) { e.stopPropagation(); S.selectedHrCaseId = select.dataset.lifecycleSelect; renderLifecycleView(); return true; }
  const create = e.target.closest('[data-lifecycle-new]');
  if (create) { e.stopPropagation(); openHrCaseCreate(create); return true; }
  const check = e.target.closest('[data-lifecycle-check]');
  if (check && !check.disabled) { e.stopPropagation(); toggleHrChecklist(selectedHrCase(), Number(check.dataset.lifecycleCheck)); return true; }
  const advance = e.target.closest('[data-lifecycle-advance]');
  if (advance && !advance.disabled) { e.stopPropagation(); advanceHrCase(advance); return true; }
  const document = e.target.closest('[data-lifecycle-document]');
  if (document && !document.disabled) { e.stopPropagation(); openHrDocument(document); return true; }
  const hse = e.target.closest('[data-lifecycle-hse]');
  if (hse && !hse.disabled) { e.stopPropagation(); openHseAction(hse); return true; }
  const settle = e.target.closest('[data-lifecycle-settle]');
  if (settle && !settle.disabled) { e.stopPropagation(); toggleHrSettlement(settle.dataset.lifecycleSettle); return true; }
  const jobChange = e.target.closest('[data-lifecycle-job-change]');
  if (jobChange && !jobChange.disabled) { e.stopPropagation(); openHrJobChange(jobChange); return true; }
  const orgChart = e.target.closest('[data-lifecycle-org-chart]');
  if (orgChart) { e.stopPropagation(); openOrgChart(orgChart); return true; }
  const exportButton = e.target.closest('[data-lifecycle-export]');
  if (exportButton) { e.stopPropagation(); exportHrServiceHistory(); return true; }
  return false;
}
