S.processDefinition = null;
S.processInstances = [];
S.processSelectedId = null;
S.processShowBottlenecks = false;

function initProcessDefinitions() {
  if (S.processDefinition) return;
  const workflowKey = PV_MODULE_META['workflow-view'].options?.preset || (typeof wfState !== 'undefined' ? wfState.key : 'purchase');
  const formKey = typeof formState !== 'undefined' ? formState.key : 'purchase';
  const workflow = WF_CATALOG[workflowKey] || WF_CATALOG.purchase;
  S.processDefinition = { formKey, workflowKey, version:1, status:'published', nodes:workflow.nodes.map(node => ({...node, defaults:{...node.defaults}})) };
  S.processDefinitions = { 1:{...S.processDefinition} };
  S.processInstances = [{
    id:'PI-001', definitionVersion:1, title:'درخواست خرید لپ‌تاپ', requester:'علی احمدی', currentNode:'t1', assignee:'مدیر مستقیم', status:'running', elapsed:8, sla:48, history:[
      {label:'ثبت فرم و شروع فرآیند',actor:'علی احمدی',time:'۱۴۰۴/۱۱/۱۰'},
      {label:'ارجاع به مدیر مستقیم',actor:'دبیرخانه',time:'۱۴۰۴/۱۱/۱۰'}
    ]
  }];
  S.processSelectedId = 'PI-001';
}

function processDefinitionFor(instance) {
  return S.processDefinitions?.[instance.definitionVersion] || S.processDefinition;
}

function processNodeTitle(instance) {
  if (instance.currentNode === 'requester') return 'درخواست‌کننده';
  if (instance.currentNode === 'e') return 'پایان فرآیند';
  const definition = processDefinitionFor(instance);
  return definition.nodes.find(node => node.id === instance.currentNode)?.title || instance.currentNode;
}

function processNextNode(instance) {
  const nodes = processDefinitionFor(instance).nodes;
  const main = nodes.filter(node => !node.branch && node.type !== 'start' && node.type !== 'end');
  const index = main.findIndex(node => node.id === instance.currentNode);
  if (index >= 0 && index < main.length - 1) return main[index + 1].id;
  const yesNode = nodes.find(node => node.branch === 'yes' && node.type !== 'end');
  if (yesNode && instance.currentNode === yesNode.id) return null;
  return yesNode?.id || null;
}

function startProcessFromCurrentForm() {
  if (!PV_MODULE_META['process-view']) return null;
  initProcessDefinitions();
  if (S.processDefinition.status !== 'published') return null;
  const next = Math.max(0, ...S.processInstances.map(instance => Number(instance.id.replace(/\D/g,'')) || 0)) + 1;
  const firstTask = S.processDefinition.nodes.find(node => node.type === 'task');
  const formTitle = typeof FORM_CATALOG !== 'undefined' ? FORM_CATALOG[formState.key]?.title : 'درخواست جدید';
  const instance = {
    id:`PI-${String(next).padStart(3,'0')}`, definitionVersion:S.processDefinition.version,
    title:formTitle || 'درخواست جدید', requester:'علی احمدی', currentNode:firstTask?.id || 't1',
    assignee:firstTask?.defaults?.assignee || 'مدیر مستقیم', status:'running', elapsed:0, sla:48,
    history:[{label:'ثبت فرم و شروع فرآیند',actor:'علی احمدی',time:nowTime()}]
  };
  S.processInstances.unshift(instance);
  S.processSelectedId = instance.id;
  return instance;
}

function createProcessVersion() {
  initProcessDefinitions();
  const workflowKey = typeof wfState !== 'undefined' ? wfState.key : S.processDefinition.workflowKey;
  const workflow = WF_CATALOG[workflowKey] || WF_CATALOG.purchase;
  S.processDefinition.version += 1;
  S.processDefinition.status = 'draft';
  S.processDefinition.nodes = workflow.nodes.map(node => ({...node, defaults:{...node.defaults}}));
  S.processDefinitions[S.processDefinition.version] = {...S.processDefinition};
  renderProcessView();
}

function publishProcessVersion() {
  if (!S.processDefinition) return;
  S.processDefinition.status = 'published';
  renderProcessView();
}

function applyProcessAction(instance, action, data = {}) {
  if (!instance || instance.status === 'completed') return false;
  if (action === 'escalate') {
    instance.escalated = true;
    instance.assignee = 'مدیر ارشد';
    instance.elapsed += 1;
    instance.history.push({label:'تشدید SLA و ارجاع به مدیر ارشد',actor:'سیستم',time:nowTime(),note:data.note || 'ارجاع فوری برای بررسی SLA'});
    renderProcessView();
    return true;
  }
  if (action === 'return') {
    instance.status = 'returned'; instance.currentNode = 'requester';
    instance.history.push({label:'برگشت برای اصلاح',actor:'مدیر مستقیم',time:nowTime(),note:data.note || 'نیازمند اصلاح'});
  } else if (action === 'resubmit') {
    instance.status = 'running';
    instance.currentNode = processDefinitionFor(instance).nodes.find(node => node.type === 'task')?.id || 't1';
    instance.history.push({label:'ارسال مجدد پس از اصلاح',actor:instance.requester,time:nowTime(),note:data.note || 'اصلاحات انجام شد'});
  } else if (action === 'approve') {
    const actor = instance.assignee;
    const next = processNextNode(instance);
    instance.elapsed += 4;
    if (next) {
      instance.currentNode = next;
      instance.assignee = processDefinitionFor(instance).nodes.find(node => node.id === next)?.defaults?.assignee || instance.assignee;
      instance.history.push({label:'تایید و حرکت به گره بعد',actor,time:nowTime(),note:data.note || ''});
    } else {
      instance.status = 'completed'; instance.currentNode = 'e';
      instance.history.push({label:'تکمیل فرآیند',actor,time:nowTime(),note:data.note || 'فرآیند با موفقیت پایان یافت'});
    }
  }
  renderProcessView();
  return true;
}

function openProcessActionDialog(instance, action, anchor) {
  if (action === 'export') { exportProcessInstances(); return; }
  const title = action === 'return' ? 'برگشت برای اصلاح' : action === 'resubmit' ? 'ارسال مجدد' : action === 'escalate' ? 'تشدید SLA' : 'تایید وظیفه';
  pvOpenFormDialog(anchor, title, [{name:'note',label:'یادداشت',type:'textarea',value:'',rows:2,required:action !== 'approve'}], data => {
    applyProcessAction(instance, action, data);
    pop.close();
  }, 260);
}

function processStatusBadge(status) {
  const labels = {running:'در حال اجرا',returned:'برگشت‌شده',completed:'تکمیل‌شده'};
  return `<span class="process-status process-status-${status}">${labels[status] || status}</span>`;
}

function processHistoryHtml(instance) {
  return `<ol class="process-history">${instance.history.map(event => `<li><strong>${esc(event.label)}</strong><small>${esc(event.actor)} · ${esc(event.time)}</small>${event.note ? `<p>${esc(event.note)}</p>` : ''}</li>`).join('')}</ol>`;
}

function processBottlenecks() {
  const groups = {};
  S.processInstances.filter(instance => instance.status !== 'completed').forEach(instance => {
    const key = processNodeTitle(instance);
    if (!groups[key]) groups[key] = {node:key,count:0,overdue:0};
    groups[key].count++;
    if (instance.elapsed > instance.sla) groups[key].overdue++;
  });
  const rows = Object.values(groups);
  const max = Math.max(0, ...rows.map(row => row.count));
  return rows.map(row => ({...row,percent:max ? Math.round(row.count / max * 100) : 0,bottleneck:row.count === max && max > 0}));
}

function renderProcessView() {
  initProcessDefinitions();
  const root = q('#process-root');
  if (!root) return;
  const instances = S.processInstances;
  const selected = instances.find(instance => instance.id === S.processSelectedId) || instances[0];
  if (selected) S.processSelectedId = selected.id;
  const running = instances.filter(instance => instance.status === 'running').length;
  const returned = instances.filter(instance => instance.status === 'returned').length;
  const overdue = instances.filter(instance => instance.status !== 'completed' && instance.elapsed > instance.sla).length;
  const completed = instances.filter(instance => instance.status === 'completed').length;
  root.innerHTML = `<div class="process-definition-bar"><div><strong>تعریف فرآیند: ${esc(S.processDefinition.workflowKey)}</strong><span>نسخه ${toP(S.processDefinition.version)} · ${S.processDefinition.status === 'published' ? 'منتشرشده' : 'پیش‌نویس'}</span></div><button type="button" class="tb-btn tb-btn-ghost" data-process-publish>انتشار نسخه</button></div>
    <div class="process-metrics"><div><b>${toP(instances.length)}</b><span>کل نمونه‌ها</span></div><div><b>${toP(running)}</b><span>در حال اجرا</span></div><div><b>${toP(returned)}</b><span>برگشت‌شده</span></div><div><b>${toP(overdue)}</b><span>بالاتر از SLA</span></div><div><b>${toP(completed)}</b><span>تکمیل‌شده</span></div></div>
    <button type="button" class="tb-btn tb-btn-ghost process-bottleneck-toggle" data-process-bottlenecks>${S.processShowBottlenecks ? 'بستن تحلیل گلوگاه' : 'تحلیل گلوگاه فرآیند'}</button>
    ${S.processShowBottlenecks ? `<div class="process-bottlenecks">${processBottlenecks().map(row => `<div class="${row.bottleneck ? 'is-bottleneck' : ''}"><span>${esc(row.node)}${row.bottleneck ? ' · بیشترین تراکم' : ''}</span><div><i style="width:${row.percent}%"></i></div><b>${toP(row.count)} نمونه${row.overdue ? ` · ${toP(row.overdue)} بالاتر از SLA` : ''}</b></div>`).join('')}</div>` : ''}
    <div class="process-layout"><div class="process-instance-list"><div class="process-list-head"><strong>نمونه‌های اجرایی</strong><span>${toP(instances.length)} مورد</span></div>${instances.map(instance => `<button type="button" class="process-instance-row ${selected?.id === instance.id ? 'active' : ''}" data-process-instance="${instance.id}"><span><strong>${esc(instance.id)} · ${esc(instance.title)}</strong><small>نسخه ${toP(instance.definitionVersion)} · ${esc(processNodeTitle(instance))}</small></span>${processStatusBadge(instance.status)}<small>${toP(instance.elapsed)}/${toP(instance.sla)} ساعت</small></button>`).join('')}</div>
    <div class="process-detail">${selected ? `<div class="process-detail-head"><div><h3>${esc(selected.title)}</h3><span>${esc(selected.id)} · نسخه تعریف ${toP(selected.definitionVersion)}</span></div>${processStatusBadge(selected.status)}</div><div class="process-current"><b>گره فعلی:</b> ${esc(processNodeTitle(selected))}<span>مسئول: ${esc(selected.assignee)}</span><span>زمان سپری‌شده: ${toP(selected.elapsed)} ساعت از ${toP(selected.sla)} ساعت</span>${selected.escalated ? '<span class="process-escalated">SLA تشدید شده</span>' : ''}</div><div class="process-actions">${selected.status === 'running' ? '<button class="tb-btn tb-btn-primary" data-process-action="approve" data-process-id="'+selected.id+'">تایید و ادامه</button><button class="tb-btn tb-btn-ghost" data-process-action="return" data-process-id="'+selected.id+'">برگشت برای اصلاح</button><button class="tb-btn tb-btn-ghost" data-process-action="escalate" data-process-id="'+selected.id+'">تشدید SLA</button>' : selected.status === 'returned' ? '<button class="tb-btn tb-btn-primary" data-process-action="resubmit" data-process-id="'+selected.id+'">ارسال مجدد</button>' : '<span class="process-readonly">این نمونه تکمیل شده و فقط قابل مشاهده است.</span><button class="tb-btn tb-btn-ghost" data-process-action="export" data-process-id="'+selected.id+'">خروجی CSV</button>'}</div><h4>سابقه اجرای فرآیند</h4>${processHistoryHtml(selected)}` : '<p class="process-empty">نمونه‌ای انتخاب نشده است.</p>'}</div></div>`;
}

function exportProcessInstances() {
  pvDownloadCsv('process-instances.csv', S.processInstances, [
    {key:'id',label:'شناسه نمونه'}, {key:'title',label:'عنوان'}, {key:'definitionVersion',label:'نسخه تعریف'},
    {key:'currentNode',label:'گره فعلی'}, {key:'assignee',label:'مسئول'}, {key:'status',label:'وضعیت'},
    {key:'elapsed',label:'زمان سپری‌شده'}, {key:'sla',label:'SLA'},
  ]);
}
