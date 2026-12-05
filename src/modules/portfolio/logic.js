S.projects = [
  {
    id:'project-1', name:'اتوماسیون اداری پیوند', manager:'علی احمدی', status:'active', start:'۱۴۰۴/۱۰/۰۱', end:'۱۴۰۵/۰۴/۳۰',
    members:[{name:'علی احمدی',role:'manager',permissions:['view','edit','assign','report']},{name:'مریم حسینی',role:'member',permissions:['view','edit']},{name:'حسین محمدی',role:'viewer',permissions:['view','report']}],
    tasks:[
      {id:'task-1',title:'طراحی صفحه ورود',assignee:'علی احمدی',progress:60,due:'۱۴۰۵/۰۳/۲۰',urgency:'normal',status:'doing',dependency:null,attachments:['login-design.pdf'],contacts:[],feedback:null},
      {id:'task-2',title:'آماده‌سازی API کاربران',assignee:'مریم حسینی',progress:20,due:'۱۴۰۵/۰۳/۲۵',urgency:'urgent',status:'todo',dependency:'task-1',attachments:[],contacts:[],feedback:null}
    ]
  },
  {
    id:'project-2', name:'آرشیو سند سازمانی', manager:'حسین محمدی', status:'active', start:'۱۴۰۴/۱۱/۰۱', end:'۱۴۰۵/۰۵/۳۰',
    members:[{name:'حسین محمدی',role:'manager',permissions:['view','edit','assign','report']},{name:'علی احمدی',role:'member',permissions:['view','edit']}], tasks:[]
  }
];
S.activeProjectId = 'project-1';
S.projectRole = 'manager';
S.portfolioSelectedTaskId = 'task-2';
S.portfolioShowBurndown = false;

function activeProject() { return S.projects.find(project => project.id === S.activeProjectId) || S.projects[0]; }
function portfolioSelectedTask(project = activeProject()) { return project.tasks.find(task => task.id === S.portfolioSelectedTaskId) || project.tasks[0]; }
function portfolioDependencyWarning(task, project = activeProject()) {
  if (!task?.dependency) return '';
  const predecessor = project.tasks.find(item => item.id === task.dependency);
  return predecessor && predecessor.progress < 100 ? `وابسته به ${predecessor.title} (${toP(predecessor.progress)}٪)` : '';
}
function canPortfolioEdit(task) {
  const member = activeProject().members.find(item => item.name === 'علی احمدی');
  if (S.projectRole === 'manager') return member?.role === 'manager';
  return member?.role === 'member' && task?.assignee === 'علی احمدی';
}
function portfolioHealth(project) {
  const tasks = project.tasks;
  return {
    total:tasks.length,
    done:tasks.filter(task => task.progress >= 100).length,
    overdue:tasks.filter(task => task.urgency === 'urgent' && task.progress < 100).length,
    blocked:tasks.filter(task => portfolioDependencyWarning(task, project)).length,
    progress:tasks.length ? Math.round(tasks.reduce((sum, task) => sum + task.progress, 0) / tasks.length) : 0,
  };
}
function portfolioWorkload(project) {
  return project.members.map(member => {
    const openTasks = project.tasks.filter(task => task.assignee === member.name && task.progress < 100);
    return {name:member.name,count:openTasks.length,overload:openTasks.length > 1};
  });
}

function syncPortfolioTaskToBoard(task) {
  if (S.activeProjectId !== 'project-1') return;
  let card = qq('#project-board .kanban-card').find(item => item.dataset.taskId === task.id || item.querySelector('b')?.textContent === task.title);
  if (!card) {
    addProjectTask({mode:'kanban',title:task.title,assignee:task.assignee,deadline:task.due,points:1,column:'todo',notes:''});
    card = qq('#project-board .kanban-card').find(item => item.querySelector('b')?.textContent === task.title);
  }
  if (card) {
    card.dataset.taskId = task.id;
    card.dataset.assignee = task.assignee;
    card.dataset.deadline = task.due;
    card.dataset.priority = task.urgency;
    card.querySelector('b').textContent = task.title;
    const chip = card.querySelector('.meta-chip'); if (chip) chip.textContent = `مسئول: ${task.assignee}`;
  }
}

function openPortfolioProject(anchor) {
  pvOpenFormDialog(anchor, 'ایجاد پروژه مستقل', [
    {name:'name',label:'نام پروژه',type:'text',required:true},
    {name:'manager',label:'مدیر پروژه',type:'select',value:'علی احمدی',options:['علی احمدی','مریم حسینی','حسین محمدی']},
  ], data => {
    const id = `project-${Date.now()}`;
    S.projects.push({id,name:data.name.trim(),manager:data.manager,status:'active',start:'۱۴۰۴/۱۱/۰۱',end:'۱۴۰۵/۰۵/۳۰',members:[{name:data.manager,role:'manager',permissions:['view','edit','assign','report']}],tasks:[]});
    S.activeProjectId = id;
    S.portfolioSelectedTaskId = null;
    renderPortfolioView();
    pop.close();
  }, 280);
}

function openPortfolioTaskCreate(anchor) {
  const project = activeProject();
  pvOpenFormDialog(anchor, 'ایجاد وظیفه', [
    {name:'title',label:'عنوان وظیفه',type:'text',required:true},
    {name:'assignee',label:'مسئول',type:'select',value:project.members[0]?.name || 'علی احمدی',options:project.members.map(member => member.name)},
    {name:'due',label:'مهلت',type:'text',value:'۱۴۰۵/۰۴/۱۵',required:true},
    {name:'urgency',label:'فوریت',type:'select',value:'normal',options:[{value:'normal',label:'عادی'},{value:'urgent',label:'فوری'},{value:'immediate',label:'آنی'}]},
    {name:'dependency',label:'وابستگی',type:'select',value:'',options:[{value:'',label:'بدون وابستگی'},...project.tasks.map(task => ({value:task.id,label:task.title}))]},
  ], data => {
    const task = {id:`task-${Date.now()}`,title:data.title.trim(),assignee:data.assignee,progress:0,due:data.due,urgency:data.urgency,status:'todo',dependency:data.dependency || null,attachments:[],contacts:[],feedback:null};
    project.tasks.push(task);
    S.portfolioSelectedTaskId = task.id;
    syncPortfolioTaskToBoard(task);
    renderPortfolioView();
    pop.close();
  }, 280);
}

function openPortfolioTaskDetail(task, anchor) {
  if (!canPortfolioEdit(task)) { pop.open(anchor, 'دسترسی وظیفه', '<p class="portfolio-empty">با نقش فعلی فقط امکان مشاهده این وظیفه را دارید.</p>', 260); return; }
  const project = activeProject();
  pvOpenFormDialog(anchor, 'جزئیات وظیفه', [
    {name:'title',label:'عنوان',type:'text',value:task.title,required:true},
    {name:'assignee',label:'مسئول',type:'select',value:task.assignee,options:project.members.map(member => member.name)},
    {name:'progress',label:'درصد پیشرفت',type:'number',value:task.progress,required:true},
    {name:'due',label:'مهلت',type:'text',value:task.due,required:true},
    {name:'urgency',label:'فوریت',type:'select',value:task.urgency,options:[{value:'normal',label:'عادی'},{value:'urgent',label:'فوری'},{value:'immediate',label:'آنی'}]},
    {name:'dependency',label:'وابستگی',type:'select',value:task.dependency || '',options:[{value:'',label:'بدون وابستگی'},...project.tasks.filter(item => item.id !== task.id).map(item => ({value:item.id,label:item.title}))]},
    {name:'attachment',label:'افزودن پیوست',type:'text',value:'',placeholder:'نام فایل پیوست'},
    {name:'contact',label:'ثبت تماس یا بازخورد',type:'textarea',value:'',rows:2},
    {name:'rating',label:'امتیاز وظیفه',type:'select',value:String(task.feedback?.rating || ''),options:[{value:'',label:'بدون امتیاز'},{value:'3',label:'۳ از ۵'},{value:'4',label:'۴ از ۵'},{value:'5',label:'۵ از ۵'}]},
  ], (data, form) => {
    const progress = Math.min(100, Math.max(0, Number(data.progress) || 0));
    const dependency = data.dependency ? project.tasks.find(item => item.id === data.dependency) : null;
    if (progress >= 100 && dependency && dependency.progress < 100) {
      form.querySelector('.pv-form-error').textContent = `ابتدا وظیفه «${dependency.title}» باید تکمیل شود.`;
      return;
    }
    Object.assign(task, {title:data.title.trim(),assignee:data.assignee,progress,due:data.due,urgency:data.urgency,dependency:data.dependency || null,status:progress >= 100 ? 'done' : progress > 0 ? 'doing' : 'todo'});
    if (data.attachment.trim()) task.attachments.push(data.attachment.trim());
    if (data.contact.trim()) task.contacts.push({note:data.contact.trim(),time:nowTime()});
    if (data.rating) task.feedback = {rating:Number(data.rating),time:nowTime()};
    syncPortfolioTaskToBoard(task);
    renderPortfolioView();
    pop.close();
  }, 330);
}

function portfolioBurndown(project) {
  const total = project.tasks.length;
  const remaining = project.tasks.reduce((sum, task) => sum + (100 - task.progress) / 100, 0);
  const actual = [total, total * .85, total * .65, remaining];
  const points = actual.map((value, index) => `${index * 100},${100 - value * 10}`).join(' ');
  const ideal = `0,0 100,33 200,66 300,100`;
  return `<div class="portfolio-burndown"><div class="portfolio-burndown-head"><strong>نمودار سوختن اسپرینت</strong><span>باقی‌مانده ${toP(remaining.toFixed(1))} امتیاز از ${toP(total)}</span></div><svg viewBox="0 0 320 110" role="img" aria-label="نمودار سوختن"><polyline class="burndown-ideal" points="${ideal}"/><polyline class="burndown-actual" points="${points}"/></svg><div class="portfolio-burndown-legend"><span>خط ایده‌آل</span><span>وضعیت واقعی</span></div></div>`;
}

function renderPortfolioProjectMode(mode) {
  const project = activeProject();
  const statusOf = task => task.progress >= 100 ? 'done' : task.progress > 0 ? 'doing' : 'todo';
  if (mode === 'scrum') {
    const columns = [['backlog','کارهای عقب‌افتاده'],['ready','شروع نشده'],['doing','در حال انجام'],['done','انجام شده']];
    return `<div class="project-mock"><div class="project-scrum-grid">${columns.map(([key,title]) => `<div class="project-scrum-col" data-scrum-col="${key}"><div class="project-scrum-col-title">${title}</div><div class="project-scrum-list">${project.tasks.filter(task => key === 'backlog' ? statusOf(task) === 'todo' : key === 'ready' ? statusOf(task) === 'todo' : statusOf(task) === key).map(task => `<div class="project-scrum-card ${statusOf(task) === 'doing' ? 'is-live' : statusOf(task) === 'done' ? 'is-done' : ''}" data-state="${key}" data-task-id="${task.id}" data-assignee="${esc(task.assignee)}" data-priority="${esc(task.urgency)}" data-deadline="${esc(task.due)}" draggable="true"><div style="display:flex;justify-content:space-between;gap:6px;align-items:flex-start"><b>${esc(task.title)}</b><span class="sp-badge sp-badge-teal">${toP(task.progress)}٪</span></div><div class="meta-row">مسئول: ${esc(task.assignee)}</div></div>`).join('')}</div></div>`).join('')}</div></div>`;
  }
  if (mode === 'gantt') {
    return `<div class="project-mock"><div class="project-gantt-timeline"><div class="project-gantt-timeline-label">زمان</div><div class="project-gantt-timeline-track"><span class="project-gantt-timeline-slot">فروردین</span><span class="project-gantt-timeline-slot">اردیبهشت</span><span class="project-gantt-timeline-slot">خرداد</span><span class="project-gantt-timeline-slot">تیر</span></div></div><div style="display:flex;flex-direction:column;gap:10px;margin-top:8px">${project.tasks.map(task => { const right = Math.max(0, Math.round((100 - task.progress) / 2)); const width = Math.max(8, Math.round(task.progress / 2)); return `<div class="project-gantt-row" data-task-id="${task.id}" data-assignee="${esc(task.assignee)}" data-priority="${esc(task.urgency)}" data-deadline="${esc(task.due)}"><div class="project-gantt-label">${esc(task.title)}</div><div class="project-gantt-track"><span class="project-gantt-bar ${statusOf(task) === 'done' ? 'is-done' : statusOf(task) === 'doing' ? 'is-live' : 'is-alt'}" data-gs="${right}" data-gw="${width}" style="right:${right}%;width:${width}%"><span class="project-gantt-bar-handle left" data-gantt-handle="left"></span><span class="project-gantt-bar-handle right" data-gantt-handle="right"></span></span></div></div>`; }).join('')}</div></div>`;
  }
  if (mode === 'waterfall') {
    return `<div class="project-mock"><div style="flex:1;overflow:auto;padding:8px 6px 4px"><div id="waterfall-grid" style="display:grid;gap:8px 0;width:100%;direction:rtl">${project.tasks.map(task => `<button type="button" class="project-waterfall-step ${statusOf(task) === 'done' ? 'is-done' : statusOf(task) === 'doing' ? 'is-live' : ''}" data-task-id="${task.id}" data-assignee="${esc(task.assignee)}" data-priority="${esc(task.urgency)}" data-deadline="${esc(task.due)}">${esc(task.title)}<small>${esc(task.assignee)} · ${toP(task.progress)}٪</small></button>`).join('')}</div></div></div>`;
  }
  const columns = [['todo','برای انجام'],['doing','در حال انجام'],['done','انجام شده']];
  return columns.map(([status,title]) => `<div class="kanban-col" data-status="${status}"><div class="kanban-col-title">${title}</div><div class="kanban-cards">${project.tasks.filter(task => statusOf(task) === status).map(task => `<div class="kanban-card" data-task-id="${task.id}" data-assignee="${esc(task.assignee)}" data-priority="${esc(task.urgency)}" data-deadline="${esc(task.due)}" draggable="true"><div class="card-label ${status === 'done' ? 'label-qa' : status === 'doing' ? 'label-dev' : 'label-design'}"></div><b>${esc(task.title)}</b><div class="tag-row"><span class="meta-chip">مسئول: ${esc(task.assignee)}</span><span class="meta-chip-teal">${toP(task.progress)}٪</span></div></div>`).join('')}</div></div>`).join('');
}

function renderPortfolioView() {
  const root = q('#portfolio-root');
  if (!root) return;
  const project = activeProject(), health = portfolioHealth(project), selected = portfolioSelectedTask(project), workload = portfolioWorkload(project);
  root.innerHTML = `<div class="portfolio-layout"><aside class="portfolio-list"><div class="portfolio-list-head"><strong>پروژه‌ها</strong><button class="tb-btn tb-btn-primary" data-portfolio-new-project>پروژه جدید</button></div>${S.projects.map(item => `<button type="button" class="portfolio-list-row ${item.id === project.id ? 'active' : ''}" data-portfolio-select="${item.id}"><strong>${esc(item.name)}</strong><span>${toP(item.tasks.length)} وظیفه · ${esc(item.manager)}</span></button>`).join('')}<label class="portfolio-role-label">نقش فعال<select data-portfolio-role><option value="manager" ${S.projectRole === 'manager' ? 'selected' : ''}>مدیر پروژه</option><option value="member" ${S.projectRole === 'member' ? 'selected' : ''}>عضو تیم</option></select></label></aside>
    <section class="portfolio-detail"><div class="portfolio-detail-head"><div><h2>${esc(project.name)}</h2><p>مدیر: ${esc(project.manager)} · ${esc(project.start)} تا ${esc(project.end)}</p></div><button class="tb-btn tb-btn-ghost" data-portfolio-export>خروجی CSV</button></div>
      <div class="portfolio-metrics"><div><b>${toP(health.total)}</b><span>وظایف</span></div><div><b>${toP(health.done)}</b><span>تکمیل‌شده</span></div><div><b>${toP(health.overdue)}</b><span>فوری و باز</span></div><div><b>${toP(health.blocked)}</b><span>دارای وابستگی باز</span></div><div><b>${toP(health.progress)}٪</b><span>میانگین پیشرفت</span></div></div>
      <button type="button" class="tb-btn tb-btn-ghost portfolio-burndown-toggle" data-portfolio-burndown>${S.portfolioShowBurndown ? 'بستن نمودار سوختن' : 'نمودار سوختن اسپرینت'}</button>
      ${S.portfolioShowBurndown ? portfolioBurndown(project) : ''}
      <div class="portfolio-section"><h3>اعضا و مجوزها</h3><div class="portfolio-members">${project.members.map(member => `<div><strong>${esc(member.name)}</strong><span>${member.role === 'manager' ? 'مدیر' : member.role === 'member' ? 'عضو' : 'مشاهده‌کننده'}</span><small>${member.permissions.map(permission => ({view:'مشاهده',edit:'ویرایش',assign:'ارجاع',report:'گزارش'}[permission])).join(' · ')}</small></div>`).join('')}</div></div>
      <div class="portfolio-workload">${workload.map(item => `<div class="${item.overload ? 'overload' : ''}"><span>${esc(item.name)}</span><div><i style="width:${Math.min(100,item.count * 40)}%"></i></div><b>${toP(item.count)} وظیفه باز</b></div>`).join('')}</div>
      <div class="portfolio-section"><div class="portfolio-section-head"><h3>وظایف و وابستگی‌ها</h3><button class="tb-btn tb-btn-primary" data-portfolio-new-task>ایجاد وظیفه</button></div><div class="portfolio-tasks">${project.tasks.map(task => { const warning = portfolioDependencyWarning(task, project); return `<button type="button" class="portfolio-task-row ${selected?.id === task.id ? 'active' : ''}" data-portfolio-task="${task.id}"><span><strong>${esc(task.title)}</strong><small>${esc(task.assignee)} · ${toP(task.progress)}٪ · ${esc(task.due)}</small></span><span class="portfolio-task-state ${task.status}">${task.status === 'done' ? 'تکمیل' : task.status === 'doing' ? 'در حال انجام' : 'برای انجام'}</span>${warning ? `<small class="portfolio-warning">${esc(warning)}</small>` : ''}</button>`; }).join('') || '<p class="portfolio-empty">هنوز وظیفه‌ای ثبت نشده است.</p>'}</div></div>
      ${selected ? `<div class="portfolio-section portfolio-task-summary"><h3>وظیفه انتخاب‌شده</h3><strong>${esc(selected.title)}</strong><p>${esc(selected.assignee)} · ${toP(selected.progress)}٪ · فوریت ${esc(selected.urgency)}</p><p>پیوست‌ها: ${selected.attachments.length ? selected.attachments.map(esc).join('، ') : '—'}</p><p>تماس‌ها: ${selected.contacts.length} · امتیاز: ${selected.feedback ? toP(selected.feedback.rating) + ' از ۵' : '—'}</p><button class="tb-btn tb-btn-ghost" data-portfolio-edit-task="${selected.id}">ویرایش جزئیات و ثبت فعالیت</button></div>` : ''}
    </section></div>`;
}

function exportPortfolioReport() {
  const project = activeProject();
  pvDownloadCsv(`${project.id}-report.csv`, project.tasks.map(task => ({project:project.name,title:task.title,assignee:task.assignee,progress:task.progress,due:task.due,urgency:task.urgency,dependency:portfolioDependencyWarning(task, project) || '—'})), [
    {key:'project',label:'پروژه'}, {key:'title',label:'وظیفه'}, {key:'assignee',label:'مسئول'},
    {key:'progress',label:'درصد پیشرفت'}, {key:'due',label:'مهلت'}, {key:'urgency',label:'فوریت'}, {key:'dependency',label:'وابستگی'},
  ]);
}
