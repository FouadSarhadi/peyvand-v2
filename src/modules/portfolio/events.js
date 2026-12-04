function handlePortfolioClick(e) {
  const select = e.target.closest('[data-portfolio-select]');
  if (select) { e.stopPropagation(); S.activeProjectId = select.dataset.portfolioSelect; S.portfolioSelectedTaskId = activeProject().tasks[0]?.id || null; renderPortfolioView(); return true; }
  const newProject = e.target.closest('[data-portfolio-new-project]');
  if (newProject) { e.stopPropagation(); openPortfolioProject(newProject); return true; }
  const newTask = e.target.closest('[data-portfolio-new-task]');
  if (newTask) { e.stopPropagation(); openPortfolioTaskCreate(newTask); return true; }
  const task = e.target.closest('[data-portfolio-task]');
  if (task) { e.stopPropagation(); S.portfolioSelectedTaskId = task.dataset.portfolioTask; renderPortfolioView(); return true; }
  const edit = e.target.closest('[data-portfolio-edit-task]');
  if (edit) { e.stopPropagation(); const selected = portfolioSelectedTask(); if (selected) openPortfolioTaskDetail(selected, edit); return true; }
  const burndown = e.target.closest('[data-portfolio-burndown]');
  if (burndown) { e.stopPropagation(); S.portfolioShowBurndown = !S.portfolioShowBurndown; renderPortfolioView(); return true; }
  const exportButton = e.target.closest('[data-portfolio-export]');
  if (exportButton) { e.stopPropagation(); exportPortfolioReport(); return true; }
  return false;
}
