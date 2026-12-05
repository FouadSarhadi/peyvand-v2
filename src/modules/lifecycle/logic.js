const HR_CASE_TYPES = {
  recruitment:{label:'استخدام و ورود',stages:['interview','contract','onboarding','active'],checklist:['مصاحبه و بررسی مدارک','قرارداد و تعهدنامه','آموزش ورودی']},
  hse:{label:'بهداشت و HSE',stages:['report','review','corrective','closed'],checklist:['بازدید و ارزیابی ریسک','اقدام اصلاحی و آموزش','تایید HSE']},
  warning:{label:'اخطار و اقدام اصلاحی',stages:['report','review','corrective','closed'],checklist:['بررسی مستندات','صدور اخطار','پیگیری اصلاح']},
  retirement:{label:'بازنشستگی و تسویه',stages:['request','review','settlement','closed'],checklist:['بررسی سوابق','صدور حکم','تسویه مالی و اموال']},
};
S.hrCases = [
  {id:'case-recruit-1',type:'recruitment',employeeId:'EMP-1042',employeeName:'علی رضایی',stage:'onboarding',owner:'کارشناس منابع انسانی',status:'active',checklist:[{item:'مصاحبه و بررسی مدارک',required:true,done:true,evidence:'فرم مصاحبه'},{item:'قرارداد و تعهدنامه',required:true,done:false,evidence:''},{item:'آموزش ورودی',required:true,done:false,evidence:''}],documents:[{type:'قرارداد',version:1,signer:'در انتظار امضا',status:'pending'}],settlement:null,history:[{label:'ثبت درخواست استخدام',actor:'منابع انسانی',time:'۱۴۰۴/۱۰/۱۰'}]},
  {id:'case-hse-1',type:'hse',employeeId:'EMP-1042',employeeName:'علی رضایی',stage:'review',owner:'کارشناس HSE',status:'active',checklist:[{item:'بازدید و ارزیابی ریسک',required:true,done:true,evidence:'گزارش بازدید'},{item:'اقدام اصلاحی و آموزش',required:true,done:false,evidence:''},{item:'تایید HSE',required:true,done:false,evidence:''}],documents:[],settlement:null,correctiveActions:[],history:[{label:'ثبت گزارش ریسک در محل فنی',actor:'کارشناس HSE',time:'۱۴۰۴/۱۱/۰۱'}]},
  {id:'case-retire-1',type:'retirement',employeeId:'EMP-1042',employeeName:'علی رضایی',stage:'settlement',owner:'کارشناس منابع انسانی',status:'active',checklist:[{item:'بررسی سوابق',required:true,done:true,evidence:'سوابق خدمت'},{item:'صدور حکم',required:true,done:true,evidence:'حکم بازنشستگی'},{item:'تسویه مالی و اموال',required:true,done:false,evidence:''}],documents:[{type:'حکم بازنشستگی',version:1,signer:'امضا شده',status:'signed'}],settlement:{financial:false,assets:false},history:[{label:'ثبت درخواست بازنشستگی',actor:'علی رضایی',time:'۱۴۰۴/۱۱/۰۵'}]}
];
S.selectedHrCaseId = 'case-recruit-1';
S.orgNodes = [
  {id:'ceo',name:'مدیرعامل',role:'مدیرعامل',manager:null},
  {id:'tech-manager',name:'مدیر فنی',role:'مدیر فنی',manager:'ceo'},
  {id:'hr-manager',name:'مدیر منابع انسانی',role:'مدیر منابع انسانی',manager:'ceo'},
  {id:'finance-manager',name:'مدیر مالی',role:'مدیر مالی',manager:'ceo'},
  {id:'emp-1042',name:'علی رضایی',role:'کارشناس فنی',manager:'tech-manager'},
  {id:'emp-1043',name:'مریم حسینی',role:'کارشناس بازرگانی',manager:'tech-manager'}
];

function selectedHrCase() { return S.hrCases.find(item => item.id === S.selectedHrCaseId) || S.hrCases[0]; }
function hrCaseTypeLabel(type) { return HR_CASE_TYPES[type]?.label || type; }
function hrCaseStageLabel(stage) { return {interview:'مصاحبه',contract:'قرارداد',onboarding:'ورود و آموزش',active:'شاغل',report:'ثبت گزارش',review:'بررسی',corrective:'اقدام اصلاحی',closed:'بسته‌شده',request:'درخواست',settlement:'تسویه'}[stage] || stage; }
const HR_CHECK_STAGE = {recruitment:['interview','contract','onboarding'],hse:['review','corrective','corrective'],warning:['review','corrective','corrective'],retirement:['review','settlement','settlement']};
const HR_DEMO_TODAY = '۱۴۰۴/۱۱/۲۰';
function hrChecklistStage(type, index) { return HR_CHECK_STAGE[type]?.[index] || HR_CASE_TYPES[type]?.stages[Math.min(index, HR_CASE_TYPES[type].stages.length - 1)]; }

function hrCaseMissingRequirements(item) {
  const missing = item.checklist.filter((check, index) => check.required && !check.done && (check.stage || hrChecklistStage(item.type, index)) === item.stage).map(check => check.item);
  if (item.type === 'retirement' && item.stage === 'settlement') {
    if (!item.settlement.financial) missing.push('تسویه مالی');
    if (!item.settlement.assets) missing.push('تسویه اموال');
  }
  return missing;
}
function hrCaseHistory(item, label) { item.history.unshift({label,actor:'علی احمدی',time:nowTime()}); }

function toggleHrChecklist(item, index) {
  if (item.status === 'closed') return;
  const check = item.checklist[index];
  if ((check.stage || hrChecklistStage(item.type, index)) !== item.stage) { hrCaseHistory(item, 'این مورد در مرحله فعلی پرونده قابل تغییر نیست.'); renderLifecycleView(); return; }
  check.done = !check.done;
  check.evidence = check.done ? (check.evidence || 'تایید شد') : '';
  hrCaseHistory(item, `${check.done ? 'تکمیل' : 'بازکردن'} مورد: ${check.item}`);
  renderLifecycleView();
}

function advanceHrCase(anchor) {
  const item = selectedHrCase();
  if (item.status === 'closed') return;
  const missing = hrCaseMissingRequirements(item);
  if (missing.length) { pop.open(anchor, 'پیش‌نیازهای پرونده', `<p class="lifecycle-error">برای ادامه، این موارد را کامل کنید:</p><ul class="lifecycle-missing">${missing.map(value => `<li>${esc(value)}</li>`).join('')}</ul>`, 280); return; }
  const stages = HR_CASE_TYPES[item.type].stages;
  const index = stages.indexOf(item.stage);
  if (index >= stages.length - 1) {
    item.stage = 'closed'; item.status = 'closed';
    hrCaseHistory(item, 'بستن پرونده و ثبت در سابقه خدمت');
  } else {
    item.stage = stages[index + 1];
    if (item.stage === 'closed') item.status = 'closed';
    hrCaseHistory(item, `حرکت به مرحله ${hrCaseStageLabel(item.stage)}`);
  }
  renderLifecycleView();
}

function openHrJobChange(anchor) {
  const item = selectedHrCase();
  if (item.status === 'closed') return;
  pvOpenFormDialog(anchor, 'تغییر شغلی با تاریخ اجرا', [
    {name:'type',label:'نوع تغییر',type:'select',value:'promotion',options:[{value:'probation',label:'آزمایشی'},{value:'promotion',label:'ارتقا'},{value:'transfer',label:'انتقال'},{value:'exit',label:'خروج'}]},
    {name:'effectiveDate',label:'تاریخ اجرا',type:'text',value:'۱۴۰۴/۱۲/۰۱',required:true},
    {name:'fromJob',label:'سمت قبلی',type:'text',value:'کارشناس فنی',required:true},
    {name:'toJob',label:'سمت جدید',type:'text',value:'سرپرست فنی',required:true},
    {name:'manager',label:'مدیر جدید',type:'select',value:'tech-manager',options:[{value:'tech-manager',label:'مدیر فنی'},{value:'hr-manager',label:'مدیر منابع انسانی'},{value:'finance-manager',label:'مدیر مالی'}]},
    {name:'note',label:'شرح تغییر',type:'textarea',value:'',rows:2},
  ], data => {
    item.jobChanges = item.jobChanges || [];
    item.jobChanges.unshift({type:data.type,effectiveDate:data.effectiveDate,fromJob:data.fromJob.trim(),toJob:data.toJob.trim(),manager:data.manager,note:data.note.trim(),createdAt:nowTime()});
    const applied = data.effectiveDate <= HR_DEMO_TODAY;
    item.jobChanges[0].applied = applied;
    if (applied) {
      item.jobTitle = data.toJob.trim();
      const orgNode = S.orgNodes.find(node => node.id === item.employeeId.toLowerCase());
      if (orgNode) { orgNode.role = data.toJob.trim(); orgNode.manager = data.manager; }
    }
    hrCaseHistory(item, `${data.type}: ${data.fromJob.trim()} → ${data.toJob.trim()} از ${data.effectiveDate}`);
    renderLifecycleView();
    pop.close();
  }, 300);
}

function openHrCaseCreate(anchor) {
  pvOpenFormDialog(anchor, 'ایجاد پرونده چرخه خدمت', [
    {name:'type',label:'نوع پرونده',type:'select',value:'warning',options:Object.entries(HR_CASE_TYPES).map(([value,config]) => ({value,label:config.label}))},
    {name:'employeeId',label:'کارمند',type:'select',value:'emp-1043',options:S.orgNodes.filter(node => node.id.startsWith('emp-')).map(node => ({value:node.id,label:node.name}))},
    {name:'owner',label:'مسئول پرونده',type:'select',value:'کارشناس منابع انسانی',options:['کارشناس منابع انسانی','کارشناس HSE','مدیر مستقیم','کارشناس مالی']},
  ], data => {
    const config = HR_CASE_TYPES[data.type];
    const id = `case-${data.type}-${Date.now()}`;
    const employee = S.orgNodes.find(node => node.id === data.employeeId);
    S.hrCases.unshift({id,type:data.type,employeeId:data.employeeId,employeeName:employee?.name || 'کارمند جدید',stage:config.stages[0],owner:data.owner,status:'active',checklist:config.checklist.map((item, index) => ({item,stage:hrChecklistStage(data.type, index),required:true,done:false,evidence:''})),documents:[],settlement:data.type === 'retirement' ? {financial:false,assets:false} : null,history:[{label:`ایجاد پرونده ${config.label}`,actor:data.owner,time:nowTime()}]});
    S.selectedHrCaseId = id;
    renderLifecycleView();
    pop.close();
  }, 300);
}

function openHrDocument(anchor) {
  const item = selectedHrCase();
  pvOpenFormDialog(anchor, 'ثبت سند پرونده', [
    {name:'type',label:'نوع سند',type:'select',value:'تعهدنامه',options:['قرارداد','تعهدنامه','مصاحبه','اخطار','HSE','حکم بازنشستگی','تسویه']},
    {name:'version',label:'نسخه',type:'number',value:1,required:true},
    {name:'signer',label:'وضعیت امضا',type:'select',value:'pending',options:[{value:'pending',label:'در انتظار امضا'},{value:'signed',label:'امضا شده'}]},
  ], data => {
    item.documents.push({type:data.type,version:Number(data.version),signer:data.signer === 'signed' ? 'امضا شده' : 'در انتظار امضا',status:data.signer});
    hrCaseHistory(item, `ثبت سند ${data.type}`);
    renderLifecycleView();
    pop.close();
  }, 270);
}

function openHseAction(anchor) {
  const item = selectedHrCase();
  pvOpenFormDialog(anchor, 'اقدام اصلاحی و بررسی', [
    {name:'action',label:'اقدام اصلاحی',type:'textarea',value:'رفع ریسک و آموزش ایمنی به تیم',rows:3,required:true},
    {name:'reviewer',label:'بازبین',type:'select',value:'کارشناس HSE',options:['کارشناس HSE','مدیر مستقیم','کارشناس منابع انسانی']},
  ], data => {
    item.correctiveActions = item.correctiveActions || [];
    item.correctiveActions.push({action:data.action.trim(),reviewer:data.reviewer,time:nowTime()});
    const check = item.checklist.find(entry => entry.item.includes('اقدام اصلاحی') || entry.item.includes('پیگیری'));
    if (check) { check.done = true; check.evidence = data.action.trim(); }
    hrCaseHistory(item, 'ثبت اقدام اصلاحی و بازبینی');
    renderLifecycleView();
    pop.close();
  }, 300);
}

function toggleHrSettlement(field) {
  const item = selectedHrCase();
  if (!item.settlement) return;
  item.settlement[field] = !item.settlement[field];
  hrCaseHistory(item, `${item.settlement[field] ? 'تایید' : 'بازکردن'} ${field === 'financial' ? 'تسویه مالی' : 'تسویه اموال'}`);
  renderLifecycleView();
}

function openOrgChart(anchor) {
  const depth = node => {
    let level = 0, current = node;
    while (current?.manager) { level++; current = S.orgNodes.find(parent => parent.id === current.manager); }
    return level;
  };
  const html = `<div class="org-chart">${S.orgNodes.map(node => `<div class="org-node" style="margin-inline-start:${depth(node) * 18}px"><strong>${esc(node.role)}</strong><span>${esc(node.name)}${node.manager ? ` · مدیر: ${esc(S.orgNodes.find(parent => parent.id === node.manager)?.role || '')}` : ''}</span></div>`).join('')}</div>`;
  pop.openCentered('چارت سازمانی', html, 420);
}

function renderLifecycleView() {
  const root = q('#lifecycle-root');
  if (!root) return;
  const item = selectedHrCase(), missing = hrCaseMissingRequirements(item), closed = item.status === 'closed';
  root.innerHTML = `<div class="lifecycle-layout"><aside class="lifecycle-list"><div class="lifecycle-list-head"><strong>پرونده‌ها</strong><button class="tb-btn tb-btn-primary" data-lifecycle-new>پرونده جدید</button></div>${S.hrCases.map(entry => `<button type="button" class="lifecycle-list-row ${entry.id === item.id ? 'active' : ''}" data-lifecycle-select="${entry.id}"><strong>${esc(hrCaseTypeLabel(entry.type))}</strong><span>${esc(entry.employeeName)} · ${esc(hrCaseStageLabel(entry.stage))}</span></button>`).join('')}</aside>
    <section class="lifecycle-detail"><div class="lifecycle-detail-head"><div><h2>${esc(hrCaseTypeLabel(item.type))}</h2><p>${esc(item.employeeName)} · ${esc(item.employeeId)} · مسئول: ${esc(item.owner)}</p></div><span class="lifecycle-state ${closed ? 'closed' : ''}">${closed ? 'بسته‌شده' : hrCaseStageLabel(item.stage)}</span></div>
      <div class="lifecycle-metrics"><div><b>${toP(item.checklist.filter(check => check.done).length)}/${toP(item.checklist.length)}</b><span>موارد کامل</span></div><div><b>${toP(missing.length)}</b><span>پیش‌نیاز باز</span></div><div><b>${toP(item.documents.length)}</b><span>اسناد</span></div><div><b>${toP(item.history.length)}</b><span>رویدادها</span></div></div>
      <div class="lifecycle-section"><div class="lifecycle-section-head"><h3>چک‌لیست و پیش‌نیازها</h3><button class="tb-btn tb-btn-primary" data-lifecycle-advance ${closed ? 'disabled' : ''}>مرحله بعد</button></div><div class="lifecycle-checklist">${item.checklist.map((check, index) => `<button type="button" class="lifecycle-check ${check.done ? 'done' : ''}" data-lifecycle-check="${index}" ${closed ? 'disabled' : ''}><span>${check.done ? '✓' : '○'}</span><strong>${esc(check.item)}${check.required ? ' *' : ''}</strong><small>${esc(check.evidence || 'بدون مدرک')}</small></button>`).join('')}</div></div>
      ${item.type === 'retirement' ? `<div class="lifecycle-section"><h3>تسویه و بستن خدمت</h3><div class="lifecycle-settlement"><button class="tb-btn ${item.settlement.financial ? 'tb-btn-primary' : 'tb-btn-ghost'}" data-lifecycle-settle="financial" ${closed ? 'disabled' : ''}>${item.settlement.financial ? '✓' : '○'} تسویه مالی</button><button class="tb-btn ${item.settlement.assets ? 'tb-btn-primary' : 'tb-btn-ghost'}" data-lifecycle-settle="assets" ${closed ? 'disabled' : ''}>${item.settlement.assets ? '✓' : '○'} تسویه اموال</button></div></div>` : ''}
      <div class="lifecycle-section"><div class="lifecycle-section-head"><h3>اسناد و اقدام‌ها</h3><div><button class="tb-btn tb-btn-ghost" data-lifecycle-document ${closed ? 'disabled' : ''}>ثبت سند</button>${['hse','warning'].includes(item.type) ? `<button class="tb-btn tb-btn-ghost" data-lifecycle-hse ${closed ? 'disabled' : ''}>اقدام اصلاحی</button>` : ''}</div></div><div class="lifecycle-documents">${item.documents.map(document => `<div><strong>${esc(document.type)}</strong><span>نسخه ${toP(document.version)} · ${esc(document.signer)}</span></div>`).join('') || '<p class="lifecycle-empty">سندی ثبت نشده است.</p>'}</div>${item.correctiveActions?.length ? `<div class="lifecycle-actions">${item.correctiveActions.map(action => `<p>${esc(action.action)} · ${esc(action.reviewer)} · ${esc(action.time)}</p>`).join('')}</div>` : ''}</div>
      <div class="lifecycle-section"><div class="lifecycle-section-head"><h3>تغییرات شغلی با تاریخ اجرا</h3><button class="tb-btn tb-btn-ghost" data-lifecycle-job-change ${closed ? 'disabled' : ''}>ثبت تغییر شغلی</button><button class="tb-btn tb-btn-ghost" data-lifecycle-org-chart>چارت سازمانی</button></div><div class="lifecycle-job-changes">${(item.jobChanges || []).map(change => `<div><strong>${esc(change.fromJob)} → ${esc(change.toJob)}</strong><span>${esc(change.effectiveDate)} · ${esc(change.note || 'تغییر شغلی')}</span></div>`).join('') || '<p class="lifecycle-empty">تغییر شغلی ثبت نشده است.</p>'}</div></div>
      <div class="lifecycle-section"><h3>سابقه خدمت</h3><ol class="lifecycle-history">${item.history.map(event => `<li><strong>${esc(event.label)}</strong><small>${esc(event.actor)} · ${esc(event.time)}</small></li>`).join('')}</ol></div>
    </section></div>`;
}

function exportHrServiceHistory() {
  pvDownloadCsv('hr-service-history.csv', S.hrCases.map(item => ({employee:item.employeeName,type:hrCaseTypeLabel(item.type),stage:hrCaseStageLabel(item.stage),status:item.status,missing:hrCaseMissingRequirements(item).join('، ') || '—',documents:item.documents.length})), [
    {key:'employee',label:'کارمند'}, {key:'type',label:'نوع پرونده'}, {key:'stage',label:'مرحله'},
    {key:'status',label:'وضعیت'}, {key:'missing',label:'پیش‌نیاز باز'}, {key:'documents',label:'اسناد'},
  ]);
}
