function handleProjectClick(e) {
  // ── Project toolbar ──────────────────────────────────────────────────────
  const projectModeBtn = e.target.closest('.project-toolbar [data-mode]');
  if (projectModeBtn) { renderProjectMode(projectModeBtn.dataset.mode); return true; }

  const exportBtn = e.target.closest('[data-project-export]');
  if (exportBtn) { e.stopPropagation(); exportProjectTasks(); return true; }
  const resetFilters = e.target.closest('[data-project-filter-reset]');
  if (resetFilters) {
    e.stopPropagation();
    S.projectQuery = S.projectPriority = S.projectAssignee = '';
    const query = q('[data-project-query]'); if (query) query.value = '';
    const priority = q('[data-project-priority]'); if (priority) priority.value = '';
    const assignee = q('[data-project-assignee]'); if (assignee) assignee.value = '';
    applyProjectFilters();
    return true;
  }
  const projectMore = e.target.closest('[data-project-more-btn]');
  if (projectMore) {
    e.stopPropagation();
    const morePopEl = pop.open(projectMore,'روش‌های دیگر',['PRINCE2','XP','Lean','SAFe','Critical Path'].map(m=>`<button class="ui-menu-row" type="button" data-proj-method="${m}"><span style="font-size:11.5px;font-weight:400;color:var(--c-text-2)">${m}</span></button>`).join(''),140);
    morePopEl?.querySelectorAll('[data-proj-method]').forEach(btn => btn.addEventListener('click', ev => {
      ev.stopPropagation();
      selectProjectMethod(btn.dataset.projMethod, btn);
    }));
    return true;
  }
  const addTask = e.target.closest('[data-project-add-task]');
  if (addTask) { e.stopPropagation(); openTaskDialog(addTask); return true; }
  const kbMove = e.target.closest('[data-kb-move]');
  if (kbMove) {
    e.stopPropagation();
    moveProjectCard(kbMove.closest('.kanban-card, .project-scrum-card'), kbMove.dataset.kbMove);
    return true;
  }
return false;
}
