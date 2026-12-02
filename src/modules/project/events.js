function handleProjectClick(e) {
  // ── Project toolbar ──────────────────────────────────────────────────────
  const projectModeBtn = e.target.closest('.project-toolbar [data-mode]');
  if (projectModeBtn) { renderProjectMode(projectModeBtn.dataset.mode); return true; }

  const projectMore = e.target.closest('[data-project-more-btn]');
  if (projectMore) {
    e.stopPropagation();
    const morePopEl = pop.open(projectMore,'روش‌های دیگر',['PRINCE2','XP','Lean','SAFe','Critical Path'].map(m=>`<button class="ui-menu-row" type="button" data-proj-method="${m}"><span style="font-size:11.5px;font-weight:400;color:var(--c-text-2)">${m}</span></button>`).join(''),140);
    morePopEl?.querySelectorAll('[data-proj-method]').forEach(btn => btn.addEventListener('click', ev => {
      ev.stopPropagation();
      const body = morePopEl.querySelector('.ui-popover-body');
      if (body && !body.querySelector('.proj-demo-msg')) {
        const msg = document.createElement('p');
        msg.className = 'proj-demo-msg';
        msg.style.cssText = 'font-size:11px;color:var(--c-text-3);text-align:center;padding:6px 0 2px;margin:0';
        msg.textContent = 'در ورژن دمو غیرفعال است';
        body.appendChild(msg);
      }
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
