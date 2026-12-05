S.evaluationCycle = {
  id:'eval-1404-ali', employeeId:'EMP-1042', employeeName:'علی رضایی', period:'سالانه ۱۴۰۴', status:'draft', approvedAt:null,
  kpis:[
    {id:'kpi-1',title:'تحقق اهداف فنی',weight:50,target:100,actual:90,selfScore:85,managerScore:90,evidence:'گزارش پروژه و تحویل ماژول'},
    {id:'kpi-2',title:'کیفیت مستندسازی',weight:30,target:100,actual:80,selfScore:75,managerScore:85,evidence:'اسناد فنی و راهنمای فرآیند'},
    {id:'kpi-3',title:'همکاری تیمی',weight:20,target:100,actual:95,selfScore:90,managerScore:95,evidence:'بازخورد همکاران و مدیر'}
  ],
  training:[], history:[{label:'ایجاد چرخه ارزیابی',actor:'منابع انسانی',time:'۱۴۰۴/۱۱/۰۱'}]
};

function evaluationWeightsTotal() { return S.evaluationCycle.kpis.reduce((sum, kpi) => sum + Number(kpi.weight || 0), 0); }
function evaluationWeightedTotal() { return S.evaluationCycle.kpis.reduce((sum, kpi) => sum + Number(kpi.managerScore || 0) * Number(kpi.weight || 0) / 100, 0); }
function evaluationContribution(kpi) { return Number(kpi.managerScore || 0) * Number(kpi.weight || 0) / 100; }
function evaluationGrade(total = evaluationWeightedTotal()) { return total >= 90 ? 'عالی' : total >= 80 ? 'خوب' : total >= 70 ? 'متوسط' : 'نیازمند بهبود'; }
function evaluationHistory(label) { S.evaluationCycle.history.unshift({label,actor:'علی احمدی',time:nowTime()}); }
function evaluationLargestGap() {
  return S.evaluationCycle.kpis.map(kpi => ({kpi,gap:Math.abs(Number(kpi.selfScore) - Number(kpi.managerScore))})).sort((a, b) => b.gap - a.gap)[0];
}

function openEvaluationGapComment(anchor) {
  if (S.evaluationCycle.status === 'approved') { pop.open(anchor, 'ارزیابی قفل‌شده', '<p class="evaluation-error">برای تغییر شواهد ابتدا یک نسخه اصلاحی جدید ایجاد کنید.</p>', 280); return; }
  const gap = evaluationLargestGap();
  if (!gap) return;
  pvOpenFormDialog(anchor, 'ثبت شواهد برای اختلاف امتیاز', [
    {name:'evidence',label:'شواهد و توضیح مدیر',type:'textarea',value:gap.kpi.evidence,rows:3,required:true},
  ], data => {
    gap.kpi.evidence = data.evidence.trim();
    evaluationHistory(`ثبت شواهد برای اختلاف امتیاز ${gap.kpi.title}`);
    renderEvaluationView();
    pop.close();
  }, 300);
}

function openEvaluationCalibration(anchor) {
  if (S.evaluationCycle.status === 'approved') return;
  pvOpenFormDialog(anchor, 'کالیبراسیون ارزیابی مدیر', [
    {name:'factor',label:'ضریب کالیبراسیون',type:'select',value:'0.9',options:[{value:'0.9',label:'۰٫۹'},{value:'0.95',label:'۰٫۹۵'},{value:'1',label:'۱ (بدون تغییر)'},{value:'1.05',label:'۱٫۰۵'},{value:'1.1',label:'۱٫۱'}]},
    {name:'note',label:'دلیل کالیبراسیون',type:'textarea',value:'هماهنگی معیارهای نمره‌دهی مدیران',rows:2,required:true},
  ], data => {
    const factor = Number(data.factor);
    S.evaluationCycle.kpis.forEach(kpi => {
      if (kpi.managerScoreBeforeCalibration == null) kpi.managerScoreBeforeCalibration = kpi.managerScore;
      kpi.managerScore = Math.min(100, Math.max(0, Math.round(kpi.managerScoreBeforeCalibration * factor)));
    });
    S.evaluationCycle.calibration = {factor,note:data.note.trim(),time:nowTime()};
    evaluationHistory(`کالیبراسیون مدیر با ضریب ${factor}`);
    renderEvaluationView();
    pop.close();
  }, 280);
}

function openEvaluationKpiEditor(kpi, anchor) {
  if (S.evaluationCycle.status === 'approved') return;
  pvOpenFormDialog(anchor, 'ویرایش شاخص ارزیابی', [
    {name:'title',label:'عنوان شاخص',type:'text',value:kpi.title,required:true},
    {name:'weight',label:'وزن (درصد)',type:'number',value:kpi.weight,required:true},
    {name:'target',label:'هدف',type:'number',value:kpi.target,required:true},
    {name:'actual',label:'تحقق',type:'number',value:kpi.actual,required:true},
    {name:'selfScore',label:'امتیاز خودارزیابی',type:'number',value:kpi.selfScore,required:true},
    {name:'managerScore',label:'امتیاز مدیر',type:'number',value:kpi.managerScore,required:true},
    {name:'evidence',label:'شواهد',type:'textarea',value:kpi.evidence,rows:2},
  ], (data, form) => {
    const values = ['weight','selfScore','managerScore'].map(key => Number(data[key]));
    if (values.some(value => value < 0 || value > 100)) { form.querySelector('.pv-form-error').textContent = 'وزن و امتیازها باید بین ۰ تا ۱۰۰ باشند.'; return; }
    Object.assign(kpi, {title:data.title.trim(),weight:Number(data.weight),target:Number(data.target),actual:Number(data.actual),selfScore:Number(data.selfScore),managerScore:Number(data.managerScore),evidence:data.evidence.trim()});
    kpi.managerScoreBeforeCalibration = kpi.managerScore;
    evaluationHistory('ویرایش شاخص ارزیابی');
    renderEvaluationView();
    pop.close();
  }, 320);
}

function addEvaluationKpi(anchor) {
  if (S.evaluationCycle.status === 'approved') return;
  pvOpenFormDialog(anchor, 'افزودن شاخص', [
    {name:'title',label:'عنوان شاخص',type:'text',required:true},
    {name:'weight',label:'وزن (درصد)',type:'number',value:10,required:true},
    {name:'target',label:'هدف',type:'number',value:100,required:true},
    {name:'actual',label:'تحقق',type:'number',value:0,required:true},
    {name:'evidence',label:'شواهد',type:'textarea',value:'',rows:2},
  ], (data, form) => {
    const weight = Number(data.weight);
    if (weight < 0 || weight > 100) { form.querySelector('.pv-form-error').textContent = 'وزن باید بین ۰ تا ۱۰۰ باشد.'; return; }
    S.evaluationCycle.kpis.push({id:`kpi-${Date.now()}`,title:data.title.trim(),weight:Number(data.weight),target:Number(data.target),actual:Number(data.actual),selfScore:0,managerScore:0,evidence:data.evidence.trim()});
    evaluationHistory('افزودن شاخص جدید');
    renderEvaluationView();
    pop.close();
  }, 280);
}

function approveEvaluation(anchor) {
  if (S.evaluationCycle.status === 'approved') return;
  const invalid = S.evaluationCycle.kpis.some(kpi => kpi.weight < 0 || kpi.weight > 100 || kpi.selfScore < 0 || kpi.selfScore > 100 || kpi.managerScore < 0 || kpi.managerScore > 100);
  if (invalid) { pop.open(anchor, 'خطای ارزیابی', '<p class="evaluation-error">وزن و امتیاز همه شاخص‌ها باید بین ۰ تا ۱۰۰ باشد.</p>', 280); return; }
  if (evaluationWeightsTotal() !== 100) { pop.open(anchor, 'خطای ارزیابی', `<p class="evaluation-error">مجموع وزن شاخص‌ها باید ۱۰۰٪ باشد؛ مقدار فعلی ${toP(evaluationWeightsTotal())}٪ است.</p>`, 280); return; }
  S.evaluationCycle.status = 'approved';
  S.evaluationCycle.approvedAt = nowTime();
  evaluationHistory('تایید و قفل نتیجه ارزیابی');
  renderEvaluationView();
}

function openTrainingPlan(anchor) {
  const cycle = S.evaluationCycle;
  const weakest = [...cycle.kpis].sort((a, b) => evaluationContribution(a) - evaluationContribution(b))[0];
  pvOpenFormDialog(anchor, 'برنامه آموزش و توسعه', [
    {name:'kpi',label:'شاخص نیازمند توسعه',type:'select',value:weakest?.id,options:cycle.kpis.map(kpi => ({value:kpi.id,label:kpi.title}))},
    {name:'course',label:'دوره یا اقدام',type:'text',value:'آموزش تخصصی و بهبود فرآیند',required:true},
    {name:'owner',label:'مسئول',type:'select',value:'کارشناس منابع انسانی',options:['کارشناس منابع انسانی','مدیر مستقیم','کارمند']},
    {name:'dueDate',label:'مهلت',type:'text',value:'۱۴۰۵/۰۱/۳۰',required:true},
  ], data => {
    const kpi = cycle.kpis.find(item => item.id === data.kpi);
    cycle.training.push({id:`training-${Date.now()}`,kpiId:data.kpi,title:kpi?.title || '',course:data.course.trim(),owner:data.owner,dueDate:data.dueDate,status:'planned'});
    evaluationHistory('ثبت برنامه آموزش و توسعه');
    renderEvaluationView();
    pop.close();
  }, 300);
}

function renderEvaluationView() {
  const root = q('#evaluation-root');
  if (!root) return;
  const cycle = S.evaluationCycle, total = evaluationWeightedTotal(), editable = cycle.status !== 'approved', gap = evaluationLargestGap();
  root.innerHTML = `<div class="evaluation-head"><div><h2>کارت ارزیابی عملکرد</h2><p>${esc(cycle.employeeName)} · ${esc(cycle.employeeId)} · ${esc(cycle.period)}</p></div><span class="evaluation-state ${editable ? 'draft' : 'approved'}">${editable ? 'در حال ارزیابی' : 'تایید و قفل‌شده'}</span></div>
    <div class="evaluation-summary"><div><b>${toP(total).replace('.', '٫')}</b><span>نتیجه وزنی</span></div><div><b>${evaluationGrade(total)}</b><span>درجه عملکرد</span></div><div><b>${toP(evaluationWeightsTotal())}٪</b><span>مجموع وزن‌ها</span></div><div><b>${toP(cycle.training.length)}</b><span>اقدام توسعه</span></div></div>
    ${cycle.calibration ? `<div class="evaluation-calibration-note">کالیبراسیون مدیر با ضریب ${toP(cycle.calibration.factor)} · ${esc(cycle.calibration.note)}</div>` : ''}
    <div class="evaluation-gap"><div><strong>بیشترین اختلاف خودارزیابی و مدیر: ${esc(gap.kpi.title)}</strong><span>خودارزیابی ${toP(gap.kpi.selfScore)} · مدیر ${toP(gap.kpi.managerScore)} · اختلاف ${toP(gap.gap)}</span></div><button class="tb-btn tb-btn-ghost" data-evaluation-gap-comment>ثبت شواهد</button></div>
    <section class="evaluation-section"><div class="evaluation-section-head"><h3>شاخص‌ها و شواهد</h3><div><button class="tb-btn tb-btn-ghost" data-evaluation-add-kpi ${!editable ? 'disabled' : ''}>افزودن شاخص</button><button class="tb-btn tb-btn-ghost" data-evaluation-calibrate ${!editable ? 'disabled' : ''}>کالیبراسیون</button><button class="tb-btn tb-btn-primary" data-evaluation-approve ${!editable ? 'disabled' : ''}>تایید نتیجه</button><button class="tb-btn tb-btn-ghost" data-evaluation-export>خروجی CSV</button></div></div><div class="evaluation-scorecard"><div class="evaluation-row evaluation-row-head"><span>شاخص</span><span>وزن</span><span>هدف/تحقق</span><span>خودارزیابی</span><span>مدیر</span><span>سهم</span><span>شواهد</span><span></span></div>${cycle.kpis.map(kpi => `<div class="evaluation-row"><strong>${esc(kpi.title)}</strong><span>${toP(kpi.weight)}٪</span><span>${toP(kpi.actual)} / ${toP(kpi.target)}</span><span>${toP(kpi.selfScore)}</span><span>${toP(kpi.managerScore)}</span><b>${toP(evaluationContribution(kpi)).replace('.', '٫')}</b><small>${esc(kpi.evidence || '—')}</small><button class="tb-btn tb-btn-ghost" data-evaluation-edit-kpi="${kpi.id}" ${!editable ? 'disabled' : ''}>ویرایش</button></div>`).join('')}</div></section>
    <section class="evaluation-section"><div class="evaluation-section-head"><h3>برنامه آموزش و توسعه</h3><button class="tb-btn tb-btn-primary" data-evaluation-training>ثبت اقدام توسعه</button></div>${cycle.training.length ? cycle.training.map(item => `<div class="evaluation-training"><strong>${esc(item.course)}</strong><span>شاخص: ${esc(item.title)} · مسئول: ${esc(item.owner)} · مهلت: ${esc(item.dueDate)}</span></div>`).join('') : '<p class="evaluation-empty">اقدامی برای توسعه ثبت نشده است.</p>'}</section>
    <section class="evaluation-section"><h3>سابقه ارزیابی</h3><ol class="evaluation-history">${cycle.history.map(event => `<li><strong>${esc(event.label)}</strong><small>${esc(event.actor)} · ${esc(event.time)}</small></li>`).join('')}</ol></section>`;
}

function exportEvaluation() {
  const cycle = S.evaluationCycle;
  pvDownloadCsv(`${cycle.id}-evaluation.csv`, cycle.kpis.map(kpi => ({employee:cycle.employeeName,kpi:kpi.title,weight:kpi.weight,target:kpi.target,actual:kpi.actual,selfScore:kpi.selfScore,managerScore:kpi.managerScore,contribution:evaluationContribution(kpi),total:evaluationWeightedTotal(),status:cycle.status})), [
    {key:'employee',label:'کارمند'}, {key:'kpi',label:'شاخص'}, {key:'weight',label:'وزن'}, {key:'target',label:'هدف'},
    {key:'actual',label:'تحقق'}, {key:'selfScore',label:'خودارزیابی'}, {key:'managerScore',label:'مدیر'},
    {key:'contribution',label:'سهم'}, {key:'total',label:'نتیجه کل'}, {key:'status',label:'وضعیت'},
  ]);
}
