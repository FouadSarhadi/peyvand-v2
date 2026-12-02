(function () {
  // ── Unified drag & drop: desktop HTML5 + touch (toolbox → form slots,
  //    form cards ↔ slots, kanban/scrum card moves). Native touch handlers are
  //    used on mobile because pointer-events abort once the browser starts its
  //    own native drag on a `draggable` element. Mirrors the working reference.
  const DND_ZONES = '.kanban-col, .project-scrum-col, .form-slot, #form-toolbox';
  const DND_DRAGGABLE = '.tool-item, .form-field-card, .kanban-card, .project-scrum-card';
  const KANBAN_LABEL = { todo: 'label-design', doing: 'label-dev', done: 'label-qa' };
  let drag = null; // {el, type, source, touch, ghost}

  const clearDropHints = () => qq('.can-drop').forEach(el => el.classList.remove('can-drop'));
  const dragTypeOf = el =>
    !el ? null
    : el.classList.contains('kanban-card') ? 'kanban'
    : el.classList.contains('project-scrum-card') ? 'scrum'
    : el.dataset.tool || null;
  const beginDrag = el => {
    const type = dragTypeOf(el);
    if (!type) return false;
    drag = { el, type, source: el.closest('.form-slot, .kanban-col, .project-scrum-col'), touch: false, ghost: null };
    return true;
  };
  const canDropOn = zone =>
    !!zone && !!drag &&
    ((drag.type === 'kanban' && zone.classList.contains('kanban-col')) ||
      (drag.type === 'scrum' && zone.classList.contains('project-scrum-col')) ||
      (zone.id === 'form-toolbox' && drag.source) ||
      zone.dataset.accept === drag.type);
  const zoneAt = (x, y) => document.elementFromPoint(x, y)?.closest(DND_ZONES);
  const createDragGhost = (el, x, y) => {
    const rect = el.getBoundingClientRect(), ghost = el.cloneNode(true);
    ghost._ox = x - rect.left; ghost._oy = y - rect.top;
    Object.assign(ghost.style, {
      position: 'fixed', left: rect.left + 'px', top: rect.top + 'px',
      width: rect.width + 'px', height: rect.height + 'px', margin: '0',
      opacity: '0.72', pointerEvents: 'none', zIndex: '9999', transform: 'scale(1.06)',
      transformOrigin: `${ghost._ox}px ${ghost._oy}px`, boxShadow: '0 10px 28px rgba(0,0,0,0.22)',
      borderRadius: '8px', transition: 'none',
    });
    document.body.appendChild(ghost);
    return ghost;
  };
  const resetDrag = () => {
    if (drag?.el) { drag.el.classList.remove('dragging'); drag.el.style.pointerEvents = ''; }
    drag?.ghost?.remove();
    clearDropHints();
    drag = null;
  };
  const highlightZone = zone => { clearDropHints(); if (zone && canDropOn(zone)) zone.classList.add('can-drop'); };

  const applyDrop = zone => {
    if (!canDropOn(zone) || !drag) return false;
    const { el, type, source } = drag;
    if (type === 'kanban' && zone.classList.contains('kanban-col')) {
      zone.querySelector('.kanban-cards')?.appendChild(el);
      const label = el.querySelector('.card-label'), mapped = KANBAN_LABEL[zone.dataset.status];
      if (label && mapped) label.className = 'card-label ' + mapped;
      swapDeadlineChip(el, zone.dataset.status);
    } else if (type === 'scrum' && zone.classList.contains('project-scrum-col')) {
      zone.querySelector('.project-scrum-list')?.appendChild(el);
      const st = zone.dataset.scrumCol || 'backlog';
      el.dataset.state = st;
      el.classList.toggle('is-live', st === 'doing');
      el.classList.toggle('is-done', st === 'done');
    } else if (zone.id === 'form-toolbox' && source) {
      const src = source.classList.contains('form-slot') ? source : source.closest('.form-slot');
      if (src?.dataset.slot) { formState.slots[src.dataset.slot] = null; renderFormPaper(); }
    } else if (zone.dataset.accept === type) {
      const slotKey = zone.dataset.slot; if (!slotKey) return true;
      const srcSlot = source?.classList?.contains('form-slot') ? source : null;
      const slotDef = FORM_CATALOG[formState?.key || 'leave']?.slots.find(s => s.slot === slotKey);
      if (!slotDef) return false;
      if (srcSlot) {
        const tmp = formState.slots[slotKey];
        formState.slots[slotKey] = formState.slots[srcSlot.dataset.slot];
        formState.slots[srcSlot.dataset.slot] = tmp;
      } else {
        formState.slots[slotKey] = { type, value: '', options: slotDef.options || [] };
      }
      renderFormPaper();
    }
    return true;
  };

  document.addEventListener('dragstart', e => {
    if (e.target.closest('input,select,textarea,button,label,[contenteditable="true"]')) return;
    const el = e.target.closest(DND_DRAGGABLE);
    if (!el || !beginDrag(el)) return;
    if (e.dataTransfer) e.dataTransfer.effectAllowed = el.classList.contains('tool-item') ? 'copy' : 'move';
    setTimeout(() => { if (drag?.el) drag.el.classList.add('dragging'); }, 0);
  });
  document.addEventListener('dragend', resetDrag);
  document.addEventListener('dragover', e => {
    const zone = e.target.closest(DND_ZONES);
    if (!zone || !drag) return;
    if (canDropOn(zone)) { e.preventDefault(); highlightZone(zone); }
  });
  document.addEventListener('dragleave', e => e.target.closest(DND_ZONES)?.classList.remove('can-drop'));
  document.addEventListener('drop', e => {
    const zone = e.target.closest(DND_ZONES);
    if (!zone || !drag) return;
    e.preventDefault();
    applyDrop(zone);
    resetDrag();
  });

  document.addEventListener('touchstart', e => {
    if (e.target.closest('input,select,textarea,button,label,[contenteditable="true"]')) return;
    const el = e.target.closest(DND_DRAGGABLE);
    if (!el || !beginDrag(el)) return;
    drag.touch = true;
    drag.el.classList.add('dragging');
    drag.el.style.pointerEvents = 'none';
    const t = e.touches[0];
    if (t) drag.ghost = createDragGhost(el, t.clientX, t.clientY);
  }, { passive: true });
  document.addEventListener('touchmove', e => {
    if (!drag?.touch || !drag.el) return;
    const t = e.touches[0]; if (!t) return;
    e.preventDefault();
    if (drag.ghost) {
      drag.ghost.style.left = `${t.clientX - drag.ghost._ox}px`;
      drag.ghost.style.top = `${t.clientY - drag.ghost._oy}px`;
    }
    highlightZone(zoneAt(t.clientX, t.clientY));
  }, { passive: false });
  document.addEventListener('touchend', e => {
    if (!drag?.touch || !drag.el) return;
    const t = e.changedTouches[0], zone = t ? zoneAt(t.clientX, t.clientY) : null;
    if (zone) applyDrop(zone);
    const wasBoard = drag.type === 'kanban' || drag.type === 'scrum';
    resetDrag();
    if (wasBoard) e.preventDefault();
  });
  document.addEventListener('touchcancel', resetDrag);
})();

(function () {
  // Mobile: keep the project board stacked vertically (no more UP/DOWN buttons —
  // cards now move via the unified drag & drop above).
  const mq = matchMedia('(max-width:768px)');
  const sync = () => q('#project-board')?.classList.toggle('kanban-mobile', mq.matches);
  mq.addEventListener?.('change', sync) || mq.addListener?.(sync);
  window.addEventListener('resize', sync);
  sync();
})();
