function handleWorkflowClick(e) {
  // ── Workflow ─────────────────────────────────────────────────────────────
  if(e.target.id==='wf-pop-back'){wfClosePopup();return true;}
  const wfEdit=e.target.closest('[data-wf-edit]');
  if(wfEdit){e.stopPropagation();wfOpenPopup(wfEdit.dataset.wfEdit);return true;}
  const wfPreset=e.target.closest('[data-wf-preset]');
  if(wfPreset){wfState.key=wfPreset.dataset.wfPreset;wfState.cfg={};wfRender();return true;}
  const wfStep=e.target.closest('[data-wf-step]');
  if(wfStep){const n=Number(wfStep.dataset.wfStep);if(wfStep.dataset.wfReset){wfReset(wfState.key);}else{wfState.step=n;wfRender();}return true;}
  const wfAction=e.target.closest('[data-wf-action]');
  if(wfAction){
    e.stopPropagation();
    const action=wfAction.dataset.wfAction;
    if(action==='clone')wfCloneWorkflow(wfAction);
    else if(action==='add-node')wfAddNode(wfAction);
    else if(action==='validate')wfValidateWorkflow(wfAction);
    else if(action==='export')wfExportWorkflow();
    else wfReset(wfState.key);
    return true;
  }
  const wfDelete=e.target.closest('[data-wf-delete-node]');
  if(wfDelete){e.stopPropagation();wfDeleteNode(wfDelete.dataset.wfDeleteNode,wfDelete);return true;}
  const wfSamplesBtn=e.target.closest('[data-wf-samples-btn]');
  if(wfSamplesBtn){
    e.stopPropagation();
    const rows=Object.entries(WF_CATALOG).map(([k,v])=>`<button class="ui-menu-row" type="button" data-wf-samp="${k}"><span class="ui-menu-row-title">${v.title}</span><span class="ui-menu-row-sub">${v.desc}</span></button>`).join('');
    const popEl=pop.open(wfSamplesBtn,'نمونه‌های آماده',rows,260);
    popEl?.querySelectorAll('[data-wf-samp]').forEach(btn=>btn.addEventListener('click',ev=>{ev.stopPropagation();wfReset(btn.dataset.wfSamp);pop.close();}));
    return true;
  }
return false;
}
