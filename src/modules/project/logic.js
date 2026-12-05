S.projectMode = 'kanban';
const PROJECT_TEMPLATES = {
  scrum: () => `
    <div class="project-mock">
    <div class="project-scrum-grid">
      <div class="project-scrum-col" data-scrum-col="backlog"><div class="project-scrum-col-title">کار‌های عقب‌افتاده</div><div class="project-scrum-list">
        <div class="project-scrum-card" data-state="backlog" draggable="true"><div style="display:flex;justify-content:space-between;gap:6px;align-items:flex-start"><b>تحلیل نیازهای دبیرخانه</b><span class="sp-badge sp-badge-warm">۳ SP</span></div><div class="meta-row">مسئول: علی رضایی</div></div>
        <div class="project-scrum-card" data-state="backlog" draggable="true"><div style="display:flex;justify-content:space-between;gap:6px;align-items:flex-start"><b>طراحی API فرم‌ها</b><span class="sp-badge sp-badge-blue">۵ SP</span></div><div class="meta-row">مسئول: مریم حسینی</div></div>
      </div></div>
      <div class="project-scrum-col" data-scrum-col="ready"><div class="project-scrum-col-title">شروع نشده</div><div class="project-scrum-list">
        <div class="project-scrum-card" data-state="ready" draggable="true"><div style="display:flex;justify-content:space-between;gap:6px;align-items:flex-start"><b>آماده‌سازی تست‌ها</b><span class="sp-badge sp-badge-warm">۲ SP</span></div><div class="meta-row">مسئول: سارا کریمی</div></div>
      </div></div>
      <div class="project-scrum-col" data-scrum-col="doing"><div class="project-scrum-col-title">در حال انجام</div><div class="project-scrum-list">
        <div class="project-scrum-card is-live" data-state="doing" draggable="true"><div style="display:flex;justify-content:space-between;gap:6px;align-items:flex-start"><b>اتصال درگاه اعلان</b><span class="sp-badge sp-badge-teal">۵ SP</span></div><div class="meta-row">مسئول: سارا کریمی</div></div>
      </div></div>
      <div class="project-scrum-col" data-scrum-col="done"><div class="project-scrum-col-title">انجام شده</div><div class="project-scrum-list">
        <div class="project-scrum-card is-done" data-state="done" draggable="true"><div style="display:flex;justify-content:space-between;gap:6px;align-items:flex-start"><b>پیاده‌سازی ورود</b><span class="sp-badge sp-badge-green">۸ SP</span></div><div class="meta-row">مسئول: حسین محمدی</div></div>
      </div></div>
    </div></div>`,
  gantt: () => `
    <div class="project-mock">
    <div class="project-gantt-timeline"><div class="project-gantt-timeline-label">زمان</div><div class="project-gantt-timeline-track"><span class="project-gantt-timeline-slot">فروردین</span><span class="project-gantt-timeline-slot">اردیبهشت</span><span class="project-gantt-timeline-slot">خرداد</span><span class="project-gantt-timeline-slot">تیر</span><span class="project-gantt-timeline-slot">مرداد</span><span class="project-gantt-timeline-slot">شهریور</span></div></div>
    <div style="display:flex;flex-direction:column;gap:10px;margin-top:8px">
      <div class="project-gantt-row"><div class="project-gantt-label">تحلیل</div><div class="project-gantt-track"><span class="project-gantt-bar is-done" data-gs="0" data-gw="18" style="right:0%;width:18%"><span class="project-gantt-bar-handle left" data-gantt-handle="left"></span><span class="project-gantt-bar-handle right" data-gantt-handle="right"></span></span></div></div>
      <div class="project-gantt-row"><div class="project-gantt-label">طراحی</div><div class="project-gantt-track"><span class="project-gantt-bar is-alt" data-gs="14" data-gw="22" style="right:14%;width:22%"><span class="project-gantt-bar-handle left" data-gantt-handle="left"></span><span class="project-gantt-bar-handle right" data-gantt-handle="right"></span></span></div></div>
      <div class="project-gantt-row"><div class="project-gantt-label">توسعه</div><div class="project-gantt-track"><span class="project-gantt-bar is-live" data-gs="30" data-gw="40" style="right:30%;width:40%"><span class="project-gantt-bar-handle left" data-gantt-handle="left"></span><span class="project-gantt-bar-handle right" data-gantt-handle="right"></span></span></div></div>
      <div class="project-gantt-row"><div class="project-gantt-label">تست</div><div class="project-gantt-track"><span class="project-gantt-bar" data-gs="60" data-gw="22" style="right:60%;width:22%"><span class="project-gantt-bar-handle left" data-gantt-handle="left"></span><span class="project-gantt-bar-handle right" data-gantt-handle="right"></span></span></div></div>
      <div class="project-gantt-row"><div class="project-gantt-label">تحویل</div><div class="project-gantt-track"><span class="project-gantt-bar" data-gs="78" data-gw="22" style="right:78%;width:22%;background:var(--c-warm)"><span class="project-gantt-bar-handle left" data-gantt-handle="left"></span><span class="project-gantt-bar-handle right" data-gantt-handle="right"></span></span></div></div>
    </div></div>`,
  waterfall: () => `
    <div class="project-mock">
    <div style="flex:1;overflow:auto;padding:8px 6px 4px">
    <div id="waterfall-grid" style="display:grid;gap:8px 0;width:100%;direction:rtl">
      <button class="project-waterfall-step is-done" type="button" style="grid-row:1;grid-column:1;width:100%;position:relative;z-index:5">نیازسنجی<small>علی رضایی · ۳ هفته · تکمیل</small></button>
      <button class="project-waterfall-step is-done" type="button" style="grid-row:2;grid-column:2;width:100%;position:relative;z-index:4;transform:translateX(35%)">طراحی سیستم<small>مریم حسینی · ۲ هفته · تکمیل</small></button>
      <button class="project-waterfall-step is-live" type="button" style="grid-row:3;grid-column:3;width:100%;position:relative;z-index:3;transform:translateX(70%)">توسعه<small>سارا کریمی · ۵ هفته · جاری</small></button>
      <button class="project-waterfall-step" type="button" style="grid-row:4;grid-column:4;width:100%;position:relative;z-index:2;transform:translateX(105%)">تست و QA<small>حسین محمدی · ۳ هفته · در انتظار</small></button>
      <button class="project-waterfall-step" type="button" style="grid-row:5;grid-column:5;width:100%;position:relative;z-index:1;transform:translateX(140%);opacity:.72">تحویل نهایی<small>۱ هفته · در انتظار</small></button>
    </div></div></div>`,
};

const KANBAN_INITIAL_HTML = q('#view-tpl-project-view')?.content?.querySelector('#project-board')?.innerHTML || '';
const PROJECT_KANBAN_VARIANTS = {
  crm: `
    <div class="kanban-col" data-status="todo"><div class="kanban-col-title">سرنخ‌ها</div><div class="kanban-cards">
      <div class="kanban-card" draggable="true" data-customer-id="avin"><div class="card-label label-design"></div><b>شرکت آوین</b><div class="tag-row"><span class="meta-chip">مسئول: علی رضایی</span><span class="meta-chip-teal">ارزش: ۴۵۰ میلیون</span></div></div>
      <div class="kanban-card" draggable="true"><div class="card-label label-design"></div><b>فروشگاه نگاه</b><div class="tag-row"><span class="meta-chip">مسئول: مریم حسینی</span><span class="meta-chip-teal">ارزش: ۲۸۰ میلیون</span></div></div>
    </div></div>
    <div class="kanban-col" data-status="doing"><div class="kanban-col-title">مذاکره و پیگیری</div><div class="kanban-cards">
      <div class="kanban-card" draggable="true"><div class="card-label label-dev"></div><b>پروژه سازمان پاسارگاد</b><div class="tag-row"><span class="meta-chip">مسئول: سارا کریمی</span><span class="meta-chip-teal">پیگیری قرارداد</span></div></div>
    </div></div>
    <div class="kanban-col" data-status="done"><div class="kanban-col-title">قرارداد نهایی</div><div class="kanban-cards">
      <div class="kanban-card" draggable="true"><div class="card-label label-qa"></div><b>شرکت پارس داده</b><div class="tag-row"><span class="meta-chip">مسئول: حسین محمدی</span><span class="meta-chip-done" data-deadline-text="قرارداد نهایی">✓ قرارداد امضا شد</span></div></div>
    </div></div>`,
  meeting: `
    <div class="kanban-col" data-status="todo"><div class="kanban-col-title">مصوبات باز</div><div class="kanban-cards">
      <div class="kanban-card" draggable="true"><div class="card-label label-design"></div><b>تعیین زمان جلسه</b><div class="tag-row"><span class="meta-chip">مسئول: علی رضایی</span><span class="meta-chip-teal">مهلت: فردا</span></div></div>
      <div class="kanban-card" draggable="true"><div class="card-label label-design"></div><b>تهیه دستور جلسه</b><div class="tag-row"><span class="meta-chip">مسئول: مریم حسینی</span><span class="meta-chip-teal">مهلت: ۲ روز کاری</span></div></div>
    </div></div>
    <div class="kanban-col" data-status="doing"><div class="kanban-col-title">در حال اقدام</div><div class="kanban-cards">
      <div class="kanban-card" draggable="true"><div class="card-label label-dev"></div><b>پیگیری حضور مدعوین</b><div class="tag-row"><span class="meta-chip">مسئول: سارا کریمی</span><span class="meta-chip-teal">اطلاع‌رسانی و یادآوری</span></div></div>
      <div class="kanban-card" draggable="true"><div class="card-label label-dev"></div><b>تدوین صورتجلسه</b><div class="tag-row"><span class="meta-chip">مسئول: مریم حسینی</span><span class="meta-chip-teal">ثبت مصوبات</span></div></div>
    </div></div>
    <div class="kanban-col" data-status="done"><div class="kanban-col-title">اقدام‌شده</div><div class="kanban-cards">
      <div class="kanban-card" draggable="true"><div class="card-label label-qa"></div><b>ارسال یادآوری جلسه</b><div class="tag-row"><span class="meta-chip">مسئول: حسین محمدی</span><span class="meta-chip-done" data-deadline-text="یادآوری جلسه">✓ انجام شد</span></div></div>
    </div></div>`
};
function initialProjectKanbanHtml() {
  return PROJECT_KANBAN_VARIANTS[PV_MODULE_META['project-view'].options?.dataSet] || KANBAN_INITIAL_HTML;
}
S.projectQuery = '';
S.projectPriority = '';
S.projectAssignee = '';
const projectBoards = {}; // هر حالت بورد؛ تغییرات (افزودن/حذف/جابجایی) تا رفرش صفحه حفظ می‌شود

function initProjectFilters() {
  const board = q('#project-board');
  if (!board || q('#project-filter-bar')) return;
  const features = pvFeatures('project-view', { search:true, priority:true, assignee:true, edit:true, export:true });
  const bar = document.createElement('div');
  bar.id = 'project-filter-bar';
  bar.className = 'project-filter-bar';
  bar.innerHTML = `
    <label class="project-filter-search"><svg class="icon"><use href="#icon-search"/></svg><input type="search" data-project-query placeholder="جستجو در وظایف…" aria-label="جستجو در وظایف"></label>
    <label class="project-filter-label">اولویت<select data-project-priority aria-label="فیلتر اولویت"><option value="">همه</option><option>کم</option><option>معمولی</option><option>مهم</option><option>فوری</option></select></label>
    <label class="project-filter-label">مسئول<select data-project-assignee aria-label="فیلتر مسئول"><option value="">همه</option>${STAFF_CONTACTS.map(([name]) => `<option value="${esc(name)}">${esc(name)}</option>`).join('')}</select></label>
    <button type="button" class="tb-btn tb-btn-ghost" data-project-filter-reset>پاک کردن فیلتر</button>
    <button type="button" class="tb-btn tb-btn-ghost" data-project-export>خروجی CSV</button>`;
  bar.querySelector('.project-filter-search').style.display = features.search === false ? 'none' : '';
  bar.querySelector('[data-project-priority]').parentElement.style.display = features.priority === false ? 'none' : '';
  bar.querySelector('[data-project-assignee]').parentElement.style.display = features.assignee === false ? 'none' : '';
  bar.querySelector('[data-project-export]').style.display = features.export === false ? 'none' : '';
  board.parentNode.insertBefore(bar, board);
}

function applyProjectFilters() {
  const query = normSearch(S.projectQuery);
  qq('#project-board .kanban-card, #project-board .project-scrum-card, #project-board .project-gantt-row, #project-board .project-waterfall-step').forEach(card => {
    const text = normSearch(card.textContent);
    const priority = card.dataset.priority || '';
    const assignee = card.dataset.assignee || '';
    const matchesQuery = !query || text.includes(query);
    const matchesPriority = !S.projectPriority || priority === S.projectPriority;
    const matchesAssignee = !S.projectAssignee || assignee === S.projectAssignee;
    card.style.display = matchesQuery && matchesPriority && matchesAssignee ? '' : 'none';
  });
  if (S.projectMode === 'waterfall') layoutWaterfall();
}

function openProjectTaskEditor(card) {
  if (card?.dataset.taskId && PV_MODULE_META['portfolio-view']) {
    const task = activeProject().tasks.find(item => item.id === card.dataset.taskId);
    if (task) { openPortfolioTaskDetail(task, card); return; }
  }
  if (pvFeatures('project-view', { edit:true }).edit === false) return;
  const title = card.querySelector('b')?.textContent?.trim() || '';
  const meta = card.querySelector('.meta-chip')?.textContent || '';
  const assignee = card.dataset.assignee || meta.replace(/^مسئول:\s*/, '').trim();
  const deadline = card.dataset.deadline || card.querySelector('.meta-chip-teal')?.textContent?.replace(/^تحویل:\s*/, '').trim() || '';
  const priority = card.dataset.priority || 'معمولی';
  pvOpenFormDialog(card, 'ویرایش وظیفه', [
    { name:'title', label:'عنوان وظیفه', type:'text', value:title, required:true },
    { name:'assignee', label:'مسئول', type:'select', value:assignee, options:STAFF_CONTACTS.map(([name]) => name), required:true },
    { name:'deadline', label:'مهلت', type:'text', value:deadline, datepicker:true, placeholder:'مثلاً ۱۴۰۵/۰۴/۱۵' },
    { name:'priority', label:'اولویت', type:'select', value:priority, options:['کم','معمولی','مهم','فوری'] },
  ], data => {
    card.querySelector('b').textContent = data.title;
    card.dataset.assignee = data.assignee;
    card.dataset.deadline = data.deadline;
    card.dataset.priority = data.priority;
    const chip = card.querySelector('.meta-chip');
    if (chip) chip.textContent = `مسئول: ${data.assignee}`;
    const deadlineChip = card.querySelector('.meta-chip-teal');
    if (deadlineChip && data.deadline) deadlineChip.textContent = `تحویل: ${data.deadline}`;
    applyProjectFilters();
    buildSearchIndex();
    pop.close();
  }, 270);
}

function selectProjectMethod(method, anchor) {
  const descriptions = {
    PRINCE2:'کنترل مرحله‌ای، مستندسازی و تاییدیه‌های مدیریتی برای پروژه‌های رسمی.',
    XP:'توسعه تکراری، بازخورد سریع و بهبود مستمر برای تیم‌های فنی.',
    Lean:'کاهش اتلاف و تمرکز بر ارزش، جریان کار و بهبود مستمر.',
    SAFe:'هماهنگی تیم‌های بزرگ و برنامه‌ریزی چندسطحی در سازمان.',
    'Critical Path':'تحلیل مسیر بحرانی و مدیریت وابستگی‌های زمان‌بندی.',
  };
  pop.open(anchor, method, `<p style="font-size:12px;line-height:1.8;color:var(--c-text-2)">${descriptions[method] || 'روش مدیریت پروژه برای برنامه‌ریزی و پیگیری تیم.'}</p><p style="font-size:11px;color:var(--c-text-3)">این روش در دمو به عنوان نمای مکمل کنار کانبان، اسکرام، گانت و آبشاری ارائه می‌شود.</p>`, 280);
}

function exportProjectTasks() {
  if (pvFeatures('project-view', { export:true }).export === false) return;
  const rows = qq('#project-board .kanban-card, #project-board .project-scrum-card').filter(card => card.style.display !== 'none').map(card => ({
    title: card.querySelector('b')?.textContent?.trim() || '',
    assignee: card.dataset.assignee || card.querySelector('.meta-chip')?.textContent || '',
    deadline: card.dataset.deadline || card.querySelector('.meta-chip-teal')?.textContent || '',
    priority: card.dataset.priority || 'معمولی',
  }));
  pvDownloadCsv(`project-${S.projectMode}.csv`, rows, [
    { key:'title', label:'وظیفه' }, { key:'assignee', label:'مسئول' },
    { key:'deadline', label:'مهلت' }, { key:'priority', label:'اولویت' },
  ]);
}


function renderProjectMode(mode) {
  const board = q('#project-board');
  if (board && S.projectMode) { const snap = board.cloneNode(true); qq('.project-card-close', snap).forEach(b => b.remove()); projectBoards[S.projectMode] = snap.innerHTML; }
  S.projectMode = mode;
  if (!board) return;
  setToolbarActive('.project-toolbar [data-mode]', mode);
  if (mode === 'kanban') {
    board.className = 'kanban-board';
    board.innerHTML = PV_MODULE_META['portfolio-view'] ? renderPortfolioProjectMode('kanban') : projectBoards[mode] || initialProjectKanbanHtml();
  } else {
    board.className = ''; board.style.cssText = 'flex:1;min-height:0;overflow:auto';
    board.innerHTML = PV_MODULE_META['portfolio-view'] ? renderPortfolioProjectMode(mode) : projectBoards[mode] || (PROJECT_TEMPLATES[mode] || PROJECT_TEMPLATES.scrum)();
    qq('[data-g-bound],[data-wf-click-bound]', board).forEach(el => { delete el.dataset.gBound; delete el.dataset.wfClickBound; });
    if (mode === 'gantt') attachGanttInteractions(board);
    else if (mode === 'waterfall') {
      qq('.project-card-close', board).forEach(b => { if (!b.closest('.project-waterfall-step')) b.remove(); });
      layoutWaterfall(); attachWaterfallClicks(board);
    }
  }
  board.classList.toggle('kanban-mobile', isMobile());
  decorateProjectCards(board, mode);
  renderTopbarForView('project-view');
}

function addCloseBtn(el, onRemove) {
  if (!el) return;
  el.style.position = 'relative';
  const old = el.querySelector('.project-card-close'); if (old) old.remove();
  const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'project-card-close'; btn.setAttribute('aria-label','حذف'); btn.textContent = '×';
  btn.addEventListener('click', e => { e.stopPropagation(); onRemove(); });
  el.appendChild(btn);
}

function addEditBtn(el) {
  if (!el || el.querySelector('.project-card-edit')) return;
  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'project-card-edit';
  btn.setAttribute('aria-label', 'ویرایش'); btn.textContent = '✎';
  btn.addEventListener('click', event => {
    event.stopPropagation();
    openProjectTaskEditor(el);
  });
  el.appendChild(btn);
}

function addMoveControls(el) {
  if (!el) return;
  const old = el.querySelector('.kb-move-controls'); if (old) old.remove();
  const c = document.createElement('div'); c.className = 'kb-move-controls';
  const up = document.createElement('button'); up.type = 'button'; up.dataset.kbMove = 'up'; up.setAttribute('aria-label','بالا'); up.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-chev-up"/></svg>';
  const down = document.createElement('button'); down.type = 'button'; down.dataset.kbMove = 'down'; down.setAttribute('aria-label','پایین'); down.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-chev-down"/></svg>';
  c.appendChild(up); c.appendChild(down);
  el.appendChild(c);
}

// Shared kanban chip swap: used by both the up/down move controls and the
// unified drag & drop IIFE so a card moved to "done" always shows the same
// "✓ تحویل داده شد" chip and back to a deadline chip when moved out.
function swapDeadlineChip(card, status) {
  const chip = card.querySelector('.meta-chip-teal, .meta-chip-done');
  if (!chip) return;
  if (!chip.dataset.deadlineText) chip.dataset.deadlineText = chip.textContent;
  const isDone = status === 'done';
  chip.classList.toggle('meta-chip-teal', !isDone);
  chip.classList.toggle('meta-chip-done', isDone);
  chip.textContent = isDone ? '✓ تحویل داده شد' : (chip.dataset.deadlineText || 'تحویل: —');
}

function moveProjectCard(card, dir) {
  if (!card) return;
  const board = q('#project-board'); if (!board) return;
  const isKanban = card.classList.contains('kanban-card');
  const colSel = isKanban ? '.kanban-col' : '.project-scrum-col';
  const listSel = isKanban ? '.kanban-cards' : '.project-scrum-list';
  const cur = card.closest(colSel); if (!cur) return;
  const cols = Array.from(board.querySelectorAll(colSel));
  const idx = cols.indexOf(cur); if (idx < 0) return;
  const tgt = dir === 'up' ? cols[idx - 1] : cols[idx + 1];
  if (!tgt) return;
  const list = tgt.querySelector(listSel); if (!list) return;
  list.prepend(card);
  if (isKanban) {
    const st = tgt.dataset.status || 'todo';
    const map = { todo: 'label-design', doing: 'label-dev', done: 'label-qa' };
    const label = card.querySelector('.card-label'); if (label && map[st]) label.className = 'card-label ' + map[st];
    swapDeadlineChip(card, st);
  } else {
    const st = tgt.dataset.scrumCol || 'backlog';
    card.dataset.state = st;
    card.classList.toggle('is-live', st === 'doing');
    card.classList.toggle('is-done', st === 'done');
  }
}

function decorateProjectCards(board, mode) {
  if (mode === 'kanban') {
    qq('.kanban-card', board).forEach(card => {
      if (!card.id) card.id = 'kb-' + Math.random().toString(36).slice(2);
      addCloseBtn(card, () => card.remove());
      if (pvFeatures('project-view', { edit:true }).edit !== false) addEditBtn(card);
      addMoveControls(card);
    });
  } else if (mode === 'scrum') {
    qq('.project-scrum-card', board).forEach(card => {
      if (!card.id) card.id = 'sc-' + Math.random().toString(36).slice(2);
      addCloseBtn(card, () => card.remove());
      if (pvFeatures('project-view', { edit:true }).edit !== false) addEditBtn(card);
      addMoveControls(card);
    });
  } else if (mode === 'gantt') {
    qq('.project-gantt-row', board).forEach(row => addCloseBtn(row, () => row.remove()));
  } else if (mode === 'waterfall') {
    qq('.project-waterfall-step', board).forEach(step => addCloseBtn(step, () => { step.remove(); layoutWaterfall(); }));
  }
  applyProjectFilters();
}

function attachGanttInteractions(board) {
  qq('.project-gantt-bar', board).forEach(bar => {
    if (bar.dataset.gBound) return; bar.dataset.gBound = '1';
    bar.style.touchAction = 'none'; bar.style.cursor = 'grab';
    const track = bar.parentElement;
    let dragging = false, mode2 = '', sx = 0, sr = 0, sw = 0;
    const pct = x => { const r = track.getBoundingClientRect(); return ((x-r.left)/r.width)*100; };
    const sync = (right, width) => {
      const r2 = Math.max(0,Math.min(100,right)), w2 = Math.max(4,Math.min(100-r2,width));
      bar.style.right = r2+'%'; bar.style.width = w2+'%';
      bar.dataset.gs = String(Math.round(r2)); bar.dataset.gw = String(Math.round(w2));
    };
    bar.addEventListener('pointerdown', e => {
      e.preventDefault();
      const handle = e.target.closest('[data-gantt-handle]');
      mode2 = handle ? (handle.dataset.ganttHandle==='left'?'resize-r':'resize-l') : 'drag';
      sx = pct(e.clientX); sr = parseFloat(bar.dataset.gs||0); sw = parseFloat(bar.dataset.gw||20);
      dragging = true;
      const up = () => { dragging = false; document.removeEventListener('pointermove',mv); document.removeEventListener('pointerup',up); };
      const mv = ev => {
        if (!dragging) return;
        const dx = pct(ev.clientX) - sx;
        if (mode2==='drag') sync(sr-dx,sw);
        else if (mode2==='resize-r') { const nr=Math.max(0,sr-dx); sync(nr,sw+(sr-nr)); }
        else sync(sr,Math.max(4,sw-dx));
      };
      document.addEventListener('pointermove',mv); document.addEventListener('pointerup',up);
      try { bar.setPointerCapture(e.pointerId); } catch(_) {}
    });
  });
}

function layoutWaterfall() {
  const grid = q('#waterfall-grid'); if (!grid) return;
  const steps = qq('.project-waterfall-step', grid);
  const mobile = isMobile();
  if (mobile) {
    grid.style.display = 'flex';
    grid.style.flexDirection = 'column';
    grid.style.gap = '16px';
    grid.style.gridTemplateColumns = '';
  } else {
    grid.style.display = 'grid';
    grid.style.gridTemplateColumns = `repeat(${steps.length||1},1fr)`;
    grid.style.gap = '8px 0';
  }
  const spanLeft = 100 - 46.67;
  steps.forEach((step, i) => {
    step.style.gridRow = i+1;
    step.style.gridColumn = i+1;
    step.style.position = 'relative';
    step.style.zIndex = steps.length - i;
    if (mobile) {
      step.style.width = '46.67%';
      step.style.marginInlineStart = (steps.length > 1 && i > 0) ? `${(i * spanLeft / (steps.length - 1)).toFixed(2)}%` : '0';
      step.style.transform = '';
    } else {
      step.style.width = '100%';
      step.style.marginInlineStart = '';
      step.style.transform = i === 0 ? '' : `translateX(${i * 35}%)`;
    }
  });
}

function attachWaterfallClicks(board) {
  qq('.project-waterfall-step', board).forEach(step => {
    if (step.dataset.wfClickBound) return;
    step.dataset.wfClickBound = '1';
    step.addEventListener('click', () => {
      const next = step.classList.contains('is-done') ? 'is-live' : step.classList.contains('is-live') ? '' : 'is-done';
      step.classList.remove('is-done','is-live');
      if (next) step.classList.add(next);
    });
  });
}

function addProjectTask(payload) {
  const {mode, title, assignee, deadline, points, column, notes} = payload;
  const board = q('#project-board'); if (!board) return;
  if (mode === 'kanban') {
    const col = board.querySelector(`.kanban-col[data-status="todo"] .kanban-cards`); if (!col) return;
    const card = document.createElement('div'); card.className = 'kanban-card'; card.draggable = true;
    card.id = 'kb-' + Math.random().toString(36).slice(2);
    card.innerHTML = `<div class="card-label label-design"></div><b>${esc(title)}</b><div class="tag-row"><span class="meta-chip">مسئول: ${esc(assignee)}</span>${deadline?`<span class="meta-chip-teal">تحویل: ${esc(deadline)}</span>`:''}</div>`;
    col.prepend(card);
    card.addEventListener('dragstart', e => e.dataTransfer?.setData('text/plain',card.id));
    card.addEventListener('dragend', () => card.classList.remove('dragging'));
    addCloseBtn(card, () => card.remove());
    addMoveControls(card);
  } else if (mode === 'scrum') {
    const tgt = board.querySelector(`[data-scrum-col="${column||'backlog'}"] .project-scrum-list`) || board.querySelector('[data-scrum-col="backlog"] .project-scrum-list');
    if (!tgt) return;
    const card = document.createElement('div'); card.className = 'project-scrum-card'; card.draggable = true;
    card.id = 'sc-' + Math.random().toString(36).slice(2); card.dataset.state = column || 'backlog';
    card.innerHTML = `<div style="display:flex;justify-content:space-between;gap:6px;align-items:flex-start"><b>${esc(title)}</b><span class="sp-badge sp-badge-blue">${esc(points||3)} SP</span></div><div class="meta-row">مسئول: ${esc(assignee)}</div>`;
    tgt.prepend(card);
    card.addEventListener('dragstart', e => { e.dataTransfer?.setData('text/plain',card.id); card.classList.add('dragging'); });
    card.addEventListener('dragend', () => card.classList.remove('dragging'));
    addCloseBtn(card, () => card.remove());
    addMoveControls(card);
  } else if (mode === 'gantt') {
    const container = board.querySelector('[style*="flex-direction:column"][style*="gap:10px"]'); if (!container) return;
    const row = document.createElement('div'); row.className = 'project-gantt-row';
    const s = Math.floor(Math.random()*50), w = 20+Math.floor(Math.random()*20);
    row.innerHTML = `<div class="project-gantt-label">${esc(title)}</div><div class="project-gantt-track"><span class="project-gantt-bar is-live" data-gs="${s}" data-gw="${w}" style="right:${s}%;width:${w}%"><span class="project-gantt-bar-handle left" data-gantt-handle="left"></span><span class="project-gantt-bar-handle right" data-gantt-handle="right"></span></span></div>`;
    container.appendChild(row);
    attachGanttInteractions(row);
    addCloseBtn(row, () => row.remove());
  } else if (mode === 'waterfall') {
    const grid = q('#waterfall-grid'); if (!grid) return;
    const step = document.createElement('button'); step.type = 'button'; step.className = 'project-waterfall-step';
    step.innerHTML = `${esc(title)}<small>${esc(assignee)}${notes?` · ${esc(notes)}`:''}</small>`;
    grid.appendChild(step);
    layoutWaterfall(); attachWaterfallClicks(step.parentElement);
    addCloseBtn(step, () => { step.remove(); layoutWaterfall(); });
  }
}

function openTaskDialog(anchor) {
  const mode = S.projectMode;
  anchor = anchor || q('[data-project-add-task]:not([style*="display:none"])') || q('.project-toolbar'); if (!anchor) return;
  const employees = STAFF_CONTACTS.map(c => c[0]);
  const fieldWrap = (label, inner) => `<label style="display:flex;flex-direction:column;gap:4px;font-size:11px">${label}${inner}</label>`;
  const assigneeField = () => fieldWrap('مسئول', `<select name="assignee" class="field-select" style="margin-top:4px">${employees.map(n=>`<option>${n}</option>`).join('')}</select>`);
  const modeHTML = {
    kanban: fieldWrap('نام تسک', `<input class="field-input" name="title" type="text" placeholder="مثلاً طراحی فرآیند ارجاع" style="margin-top:4px">`)
      + assigneeField()
      + fieldWrap('تاریخ تحویل', `<input class="field-input" name="deadline" type="text" data-jdp placeholder="مثلاً ۱۴۰۵/۰۴/۱۵" style="margin-top:4px;cursor:pointer">`),
    scrum: fieldWrap('عنوان استوری', `<input class="field-input" name="title" type="text" style="margin-top:4px">`)
      + assigneeField()
      + fieldWrap('امتیاز SP', `<input class="field-input" name="points" type="number" min="1" value="3" style="margin-top:4px">`)
      + fieldWrap('ستون', `<select name="column" class="field-select" style="margin-top:4px"><option value="backlog">کار‌های عقب‌افتاده</option><option value="ready">شروع نشده</option><option value="doing">در حال انجام</option><option value="done">انجام شده</option></select>`),
    gantt: fieldWrap('عنوان فعالیت', `<input class="field-input" name="title" type="text" style="margin-top:4px">`)
      + assigneeField(),
    waterfall: fieldWrap('عنوان مرحله', `<input class="field-input" name="title" type="text" style="margin-top:4px">`)
      + assigneeField()
      + fieldWrap('توضیحات', `<textarea class="field-textarea" name="notes" rows="2" style="margin-top:4px"></textarea>`),
  };
  pop.open(anchor, 'اضافه کردن تسک جدید',
    `<form id="task-dialog-form" style="display:flex;flex-direction:column;gap:10px">${modeHTML[mode]||modeHTML.kanban}<button class="tb-btn tb-btn-primary" type="submit" style="height:36px;margin-top:4px">افزودن</button></form>`, 234);
  if (window.jalaliDatepicker?.startWatch) {
    try { window.jalaliDatepicker.startWatch({selector:'#task-dialog-form [data-jdp]',hideAfterChange:true,autoHide:true}); } catch(_){}
  }
  q('#task-dialog-form')?.addEventListener('submit', e => {
    e.preventDefault();
    const form = e.target;
    addProjectTask({ mode, title: form.title?.value?.trim()||'تسک جدید', assignee: form.assignee?.value||'نامشخص', deadline: form.deadline?.value?.trim()||'', points: form.points?.value||3, column: form.column?.value||'backlog', notes: form.notes?.value?.trim()||'' });
    buildSearchIndex();
    pop.close();
  });
}

// ─── INDIVIDUAL PERFORMANCE REPORT (گزارش عملکرد فردی) ───────────────────────
