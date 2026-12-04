function renderProjectTopbar() {
  const slotId = {
    kanban: 'project-topbar-kanban-actions', scrum: 'project-topbar-scrum-actions',
    gantt: 'project-topbar-gantt-actions', waterfall: 'project-topbar-waterfall-actions'
  }[S.projectMode];
  const el = document.getElementById(slotId);
  if (!el) return;
  el.style.display = 'flex';
  el.style.flex = '1';
  el.innerHTML = `<div class="topbar-actions-shell">${HAMB_MENU}<div class="tb-pill"><span class="tb-pill-label">تسک</span><div class="tb-pill-divider"></div><button class="tb-pill-btn" data-project-add-task data-project-mode="${S.projectMode}">اضافه کردن</button></div></div>`;
}

function searchProject(add) {
  qq('#project-toolbar [data-mode]').forEach(el => add(el.textContent?.trim() || '', 'project-view', el, 'مدیریت پروژه'));
  qq('#project-board .kanban-col-title').forEach(el => add(el.textContent?.trim() || '', 'project-view', el, 'ستون‌های کانبان'));
  qq('#project-board .kanban-card b').forEach(el => add(el.textContent?.trim() || '', 'project-view', el.closest('.kanban-card'), 'کانبان'));
}

registerPeyvandModule('project-view', {
  mount() {
    const mode = PV_MODULE_META['project-view'].options?.mode || 'kanban';
    if (mode === 'kanban') {
      const board = q('#project-board');
      if (board) board.innerHTML = initialProjectKanbanHtml();
      decorateProjectCards(board, 'kanban');
    } else renderProjectMode(mode);
    initProjectFilters();
    q('#project-board')?.classList.toggle('kanban-mobile', isMobile());
  },
  init() {
    window.addEventListener('resize', () => { if (q('#waterfall-grid')) layoutWaterfall(); });
    q('#project-view')?.addEventListener('input', event => {
      if (!event.target.matches('[data-project-query]')) return;
      S.projectQuery = event.target.value;
      applyProjectFilters();
    });
    q('#project-view')?.addEventListener('change', event => {
      if (event.target.matches('[data-project-priority]')) S.projectPriority = event.target.value;
      else if (event.target.matches('[data-project-assignee]')) S.projectAssignee = event.target.value;
      else return;
      applyProjectFilters();
    });
  },
  renderTopbar: renderProjectTopbar,
  search: searchProject,
  handleClick: handleProjectClick
});
