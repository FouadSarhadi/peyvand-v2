const FORM_CATALOG = {
  leave:    {title:'فرم درخواست مرخصی',   subtitle:'اطلاعات اصلی درخواست مرخصی را تکمیل کنید.',   slots:[{slot:'text',label:'نام و نام خانوادگی'},{slot:'date',label:'تاریخ شروع و پایان'},{slot:'dropdown',label:'نوع مرخصی',options:['استحقاقی','استعلاجی','بدون حقوق','ماموریت']},{slot:'file',label:'ارسال مدارک',attach:'پرونده_درخواست_مرخصی.pdf'}]},
  purchase: {title:'فرم درخواست خرید',    subtitle:'اقلام مورد نیاز و مبلغ تقریبی را ثبت کنید.',   slots:[{slot:'text',label:'عنوان خرید'},{slot:'number',label:'تعداد'},{slot:'date',label:'تاریخ نیاز'},{slot:'dropdown',label:'دسته کالا',options:['سخت‌افزار','نرم‌افزار','اداری','خدمات']},{slot:'file',label:'استعلام‌ها',attach:'استعلام_درخواست_خرید.xlsx'}]},
  mission:  {title:'فرم ماموریت اداری',   subtitle:'مقصد، زمان و هزینه ماموریت را مشخص کنید.',    slots:[{slot:'text',label:'مقصد'},{slot:'number',label:'مبلغ علی‌الحساب'},{slot:'date',label:'تاریخ رفت و برگشت'},{slot:'dropdown',label:'نوع ماموریت',options:['اداری','علمی','آموزشی','فروش و بازاریابی','پژوهشی']},{slot:'file',label:'ضمائم ماموریت',attach:'ضمائم_ماموریت_اداری.zip'}]},
  review:   {title:'فرم ارزیابی عملکرد', subtitle:'امتیاز، بازخورد و تأیید نهایی را ثبت کنید.',    slots:[{slot:'text',label:'نام کارمند'},{slot:'number',label:'امتیاز نهایی'},{slot:'date',label:'بازه ارزیابی'},{slot:'dropdown',label:'سطح عملکرد',options:['عالی','خوب','متوسط','ضعیف','نیازمند بهبود']},{slot:'file',label:'گزارش عملکرد',attach:'گزارش_ارزیابی_عملکرد.pdf'}]},
support:  {title:'فرم درخواست پشتیبانی',subtitle:'مشکل فنی، اولویت و پیوست را ثبت کنید.',        slots:[{slot:'text',label:'موضوع مشکل'},{slot:'number',label:'شناسه کاربری'},{slot:'dropdown',label:'اولویت',options:['کم','متوسط','زیاد','بحرانی']},{slot:'date',label:'تاریخ بروز مشکل',single:true},{slot:'file',label:'اسکرین‌شات خطا',attach:'اسکرین‌شات_خطا.png'}]},
  overtime: {title:'فرم اضافه‌کار',subtitle:'ساعت، تاریخ و علت اضافه‌کار را ثبت کنید.',slots:[{slot:'text',label:'نام کارمند',required:true},{slot:'number',label:'ساعت اضافه‌کار',required:true},{slot:'date',label:'تاریخ اضافه‌کار',single:true},{slot:'dropdown',label:'نوع اضافه‌کار',options:['عادی','تعطیل','اضطراری']},{slot:'file',label:'تاییدیه مدیر',attach:'تاییدیه_اضافه_کار.pdf'}]},
  payroll: {title:'درخواست حقوق و مزایا',subtitle:'اطلاعات حقوق، مزایا و پیوست‌ها را بررسی کنید.',slots:[{slot:'text',label:'نام کارمند',required:true},{slot:'number',label:'مبلغ مورد نظر'},{slot:'date',label:'دوره حقوق',single:true},{slot:'dropdown',label:'نوع درخواست',options:['حقوق','پاداش','وام','مساعده','بیمه']},{slot:'file',label:'اسناد حقوق و مزایا',attach:'اسناد_حقوق_و_مزایا.pdf'}]},
  warning: {title:'فرم اخطار و تذکر',subtitle:'شرح اخطار، سطح و اقدام اصلاحی را ثبت کنید.',slots:[{slot:'text',label:'نام کارمند',required:true},{slot:'number',label:'تعداد تکرار'},{slot:'date',label:'تاریخ اخطار',single:true},{slot:'dropdown',label:'سطح اخطار',options:['تذکر شفاهی','اخطار کتبی','اخطار جدی','تعلیق موقت']},{slot:'file',label:'مستندات اخطار',attach:'مستندات_اخطار.pdf'}]},
  hse: {title:'فرم HSE و بهداشت',subtitle:'ریسک، محل و اقدام بهداشتی را ثبت کنید.',slots:[{slot:'text',label:'محل یا واحد',required:true},{slot:'number',label:'درجه ریسک'},{slot:'date',label:'تاریخ بررسی',single:true},{slot:'dropdown',label:'نوع مورد',options:['بهداشت','ایمنی','محیط زیست','آموزش HSE']},{slot:'file',label:'گزارش و تصاویر',attach:'گزارش_hse.pdf'}]},
  training: {title:'برنامه آموزش و توسعه',subtitle:'دوره، ساعت و اقدام توسعه‌ای را ثبت کنید.',slots:[{slot:'text',label:'عنوان دوره',required:true},{slot:'number',label:'ساعت آموزش',required:true},{slot:'date',label:'بازه آموزش',single:true},{slot:'dropdown',label:'نوع دوره',options:['فنی','مدیریتی','ایمنی','رفتاری','آنلاین']},{slot:'file',label:'برنامه و گواهی',attach:'برنامه_آموزش.pdf'}]},
};
const TOOL_DEFS = [
  {type:'text',label:'فیلد متنی',icon:'icon-tool-text'},
  {type:'number',label:'عدد',icon:'icon-tool-number'},
  {type:'dropdown',label:'فهرست کشویی',icon:'icon-tool-dropdown'},
  {type:'date',label:'انتخاب تاریخ',icon:'icon-tool-date'},
  {type:'file',label:'آپلود فایل',icon:'icon-tool-file'},
];
const FIELD_ICONS = {text:'icon-tool-text',number:'icon-tool-number',dropdown:'icon-tool-dropdown',date:'icon-tool-date',file:'icon-tool-file',checkbox:'icon-check'};
let formState = {key:'leave',step:1,slots:{}};

function resetFormState(key='leave') {
  formState = {key, step:1, slots:{}};
  FORM_CATALOG[key]?.slots.forEach(s => { formState.slots[s.slot] = null; });
}

function renderFormToolbox() {
  const box = q('#form-toolbox'); if (!box) return;
  box.innerHTML = `<div class="form-toolbox-title">ابزارها</div>
    ${TOOL_DEFS.map(t => `<div class="tool-item" draggable="true" data-tool="${t.type}"><svg class="icon" style="width:16px;height:16px;flex-shrink:0;color:var(--c-teal-dark)"><use href="#${t.icon}"/></svg>${t.label}</div>`).join('')}
    <div class="tool-drop-hint">برای ساخت فرم، از ابزارهای چپ موارد مورد نیاز را به فرم سمت راست بکشید</div>`;
  // No per-item dragstart binding needed: the unified DnD IIFE (near </body>)
  // delegates '#form-toolbox [data-tool]' at the document level for both
  // desktop (HTML5 drag) and touch, so binding it again would be redundant.
}

function makeStepIndicator(numFa, label, color) {
  return `<div class="step-ind" style="display:inline-flex;align-items:center;gap:6px;padding:4px 14px;border-radius:20px;border:1px solid #cbd5e1;background:#f8fafc;font-size:11px;font-weight:700;color:var(--c-text-2);user-select:none;flex-shrink:0"><span style="width:18px;height:18px;border-radius:50%;background:${color};color:var(--c-sidebar);font-size:9px;font-weight:800;display:grid;place-items:center">${numFa}</span>${label}</div>`;
}

function renderFormPaper() {
  const paper = q('#form-paper'); if (!paper) return;
  const tpl = FORM_CATALOG[formState.key];
  if (formState.step === 3) { renderFormSuccess(paper); return; }
  const stepper = `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:18px">${['ویرایش','پیش‌نمایش','موفقیت'].map((l,i) => {
    const a = formState.step===i+1, d = formState.step>i+1;
    return `<div style="border:1px solid ${a?'var(--c-teal)':'var(--c-border)'};background:${a?'rgba(34,211,238,.08)':'var(--c-surface-alt)'};border-radius:12px;padding:8px 10px;display:flex;align-items:center;gap:8px"><div style="width:22px;height:22px;border-radius:999px;display:grid;place-items:center;background:${d?'var(--c-green)':a?'var(--c-teal)':'#d5deea'};color:${d||a?'var(--c-sidebar)':'var(--c-text-3)'};font-size:10px;font-weight:800">${i+1}</div><div style="font-size:10.5px;font-weight:800;color:var(--c-text)">${l}</div></div>`;
  }).join('')}</div>`;
  if (formState.step === 2) { renderFormPreview(paper, tpl, stepper); return; }
  const stepIndicator = makeStepIndicator('۱', 'ایجاد فرم', 'var(--c-teal)');
  const FORM_LAYOUT = {
    leave:    {cols:2, span:{text:2, date:2, dropdown:1, file:1}},
    purchase: {cols:2, span:{text:1, number:1, date:2, dropdown:1, file:1}},
    mission:  {cols:2, span:{text:1, number:1, date:2, dropdown:1, file:1}},
    review:   {cols:2, span:{text:1, number:1, date:2, dropdown:1, file:1}},
    support:  {cols:2, span:{text:2, number:1, dropdown:1, date:1, file:1}},
  };
  const layout = FORM_LAYOUT[formState.key] || {cols:3, span:{text:2,number:1,dropdown:1,date:2,file:1}};
  const SPAN = layout.span;
  const cols = layout.cols;
  const SLOT_HINTS = {text:'فیلد متنی را اینجا بکشید',number:'فیلد عدد را اینجا بکشید',dropdown:'فهرست کشویی را اینجا بکشید',date:'انتخاب تاریخ را اینجا بکشید',file:'آپلود فایل را اینجا بکشید',checkbox:'چک‌باکس را اینجا بکشید'};
  const slotsHTML = tpl.slots.map(s => {
    const val = formState.slots[s.slot];
    const hint = SLOT_HINTS[s.slot] || 'برای ساخت فرم، از ابزارهای چپ موارد مورد نیاز را به فرم سمت راست بکشید';
    const inner = val ? renderEditCard(s, val) : `<div class="form-slot" data-slot="${s.slot}" data-accept="${s.slot}" style="border-radius:14px"><div class="form-slot-label">${esc(s.label)}${s.required?' *':''}</div><div class="form-slot-placeholder">${hint}</div></div>`;
    return `<div style="grid-column:span ${SPAN[s.slot]||2};display:grid">${inner}</div>`;
  }).join('');
  const guideBoxHTML = `<div class="form-guide-box" style="padding:12px 14px;background:rgba(34,211,238,.08);border:1px solid rgba(34,211,238,.2);border-radius:10px;text-align:center;font-size:11.5px;color:var(--c-teal-deep);font-weight:600">برای ساخت فرم، از ابزارهای چپ موارد مورد نیاز را به فرم سمت راست بکشید</div>`;
  paper.innerHTML = `<div class="form-content"><div class="form-canvas-card" style="background:var(--glass-tint-52);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border:1px solid rgba(255,255,255,.5);border-radius:12px"><div class="card-head"><p class="form-canvas-title" style="margin-bottom:0;border-bottom:none;padding-bottom:0">${esc(tpl.title)}</p>${stepIndicator}</div><div class="form-canvas-grid" style="display:grid;grid-template-columns:repeat(${cols},1fr);gap:10px;padding:14px">${slotsHTML}</div></div>${guideBoxHTML}</div><div class="form-step-bar"><button class="tb-btn tb-btn-primary" data-form-action="preview">پیش‌نمایش</button></div>`;
  attachFormPaperEvents(paper);
  initJDP();
}

function renderEditCard(slotDef, current) {
  const type = current.type || slotDef.slot;
  const icon = `<svg class="icon" style="width:13px;height:13px"><use href="#${FIELD_ICONS[type]||'icon-tool-text'}"/></svg>`;
  const removeBtn = `<button type="button" class="remove-card-btn" data-form-remove="${slotDef.slot}">×</button>`;
  const settingsBtn = `<button type="button" class="field-settings-btn" data-form-field-settings="${slotDef.slot}" title="تنظیمات فیلد">⚙</button>`;
  let body = '';
  if (type === 'dropdown') {
    const opts = current.options || slotDef.options || [];
    body = `<div class="field-select-wrap"><select class="field-select" data-slot-val="${slotDef.slot}"><option value="">انتخاب کنید</option>${opts.map(o=>`<option${current.value===String(o)?' selected':''}>${esc(String(o))}</option>`).join('')}</select></div>`;
  } else if (type === 'file') {
    const fname = slotDef.attach || current.value || 'پیوست.pdf';
    body = `<div class="field-preview-value" style="direction:ltr;justify-content:flex-start;gap:6px;background:rgba(34,211,238,.07);border-color:rgba(34,211,238,.3)"><svg class="icon" style="width:12px;height:12px;color:var(--c-teal-dark);flex-shrink:0"><use href="#icon-attach"/></svg><span class="value-text" style="font-size:10.5px;color:var(--c-teal-deep)">${esc(fname)}</span></div>`;
  } else if (type === 'signature') {
    body = `<textarea class="field-textarea" data-slot-val="${slotDef.slot}" rows="2" placeholder="${esc(slotDef.label)}">${esc(current.value||'')}</textarea>`;
  } else if (type === 'date') {
    body = slotDef.single
      ? `<input class="field-input" type="text" data-slot-val="${slotDef.slot}" data-jdp placeholder="${esc(slotDef.label)}" value="${esc(current.value||'')}" style="cursor:pointer">`
      : `<div class="field-date-range"><input class="field-input" type="text" data-slot-val="${slotDef.slot}" data-jdp placeholder="از تاریخ" value="${esc(current.value||'')}" style="cursor:pointer"><input class="field-input" type="text" data-slot-val2="${slotDef.slot}" data-jdp placeholder="تا تاریخ" value="${esc(current.value2||'')}" style="cursor:pointer"></div>`;
  } else {
    const limits = type === 'number'
      ? `${slotDef.min != null ? ` min="${esc(slotDef.min)}"` : ''}${slotDef.max != null ? ` max="${esc(slotDef.max)}"` : ''}`
      : `${slotDef.min != null ? ` minlength="${esc(slotDef.min)}"` : ''}${slotDef.max != null ? ` maxlength="${esc(slotDef.max)}"` : ''}`;
    body = `<input class="field-input" type="${type==='number'?'number':'text'}" data-slot-val="${slotDef.slot}" value="${esc(String(current.value||''))}" placeholder="${esc(slotDef.label)}"${limits}>`;
  }
  return `<div class="form-slot has-card" data-slot="${slotDef.slot}" data-accept="${slotDef.slot}" style="border-radius:14px"><div class="form-field-card" draggable="true" data-tool="${type}" data-card-slot="${slotDef.slot}"><span class="chip-icon">${icon}</span><div class="field-editor">${body}</div>${settingsBtn}${removeBtn}</div></div>`;
}

function renderFormPreview(paper, tpl, stepper) {
  syncFormValues();
  const rowsHTML = tpl.slots.map(s => {
    const val = formState.slots[s.slot];
    if (s.slot === 'date') {
      const v1 = val?.value || '—';
      const v2 = val?.value2 || null;
      if (v2) {
        return `<div style="display:grid;grid-template-columns:1fr 1fr;border-bottom:1px solid var(--c-border)"><div style="padding:9px 12px;border-left:1px solid var(--c-border)"><div style="font-size:9.5px;font-weight:700;color:var(--c-text-3);margin-bottom:2px">از تاریخ</div><div style="font-size:11.5px;color:var(--c-text-2)">${esc(v1)}</div></div><div style="padding:9px 12px"><div style="font-size:9.5px;font-weight:700;color:var(--c-text-3);margin-bottom:2px">تا تاریخ</div><div style="font-size:11.5px;color:var(--c-text-2)">${esc(v2)}</div></div></div>`;
      }
      return `<div style="display:flex;align-items:baseline;gap:10px;padding:9px 12px;border-bottom:1px solid var(--c-border)"><span style="font-size:9.5px;font-weight:700;color:var(--c-text-3);min-width:90px;flex-shrink:0">${esc(s.label)}</span><span style="font-size:11.5px;color:var(--c-text-2)">${esc(v1)}</span></div>`;
    }
    if (s.slot === 'file') {
      const fname = s.attach || val?.value || '—';
      return `<div style="display:flex;align-items:center;gap:8px;padding:9px 12px;border-bottom:1px solid var(--c-border)"><span style="font-size:9.5px;font-weight:700;color:var(--c-text-3);min-width:90px;flex-shrink:0">${esc(s.label)}</span><span style="direction:ltr;display:flex;align-items:center;gap:4px;font-size:11px;color:var(--c-teal-deep)"><svg class="icon" style="width:11px;height:11px;color:var(--c-teal-dark);flex-shrink:0"><use href="#icon-attach"/></svg>${esc(fname)}</span></div>`;
    }
    const display = String(val?.value || (val?.checked ? 'فعال' : '—') || '—');
    return `<div style="display:flex;align-items:baseline;gap:10px;padding:9px 12px;border-bottom:1px solid var(--c-border)"><span style="font-size:9.5px;font-weight:700;color:var(--c-text-3);min-width:90px;flex-shrink:0">${esc(s.label)}</span><span style="font-size:11.5px;color:var(--c-text-2);flex:1">${esc(display)}</span></div>`;
  }).join('');
  const step2Indicator = makeStepIndicator('۲', 'پیش نمایش', 'var(--c-teal)');
  paper.innerHTML = `<div class="form-content"><div style="background:var(--glass-tint-52);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border:1px solid rgba(255,255,255,.5);border-radius:12px;margin-bottom:12px"><div class="card-head"><p class="form-canvas-title" style="margin-bottom:0;border-bottom:none;padding-bottom:0">${esc(tpl.title)}</p>${step2Indicator}</div>${rowsHTML}</div></div><div class="form-step-bar"><label style="display:flex;align-items:center;gap:10px;padding:10px 14px;background:var(--glass-tint-52);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border:1px solid rgba(255,255,255,.5);border-radius:12px;cursor:pointer"><input type="checkbox" id="form-confirm" style="width:15px;height:15px;accent-color:var(--c-teal)"><span style="font-size:11.5px;font-weight:600;color:var(--c-text-2)">اطلاعات فوق را تأیید می‌کنم.</span></label><div style="display:flex;justify-content:center;gap:8px;width:100%"><button class="tb-btn tb-btn-ghost" data-form-action="edit">ویرایش مجدد</button><button class="tb-btn tb-btn-primary" data-form-action="finish">ثبت نهایی</button></div></div>`;
}

function renderFormSuccess(paper) {
  const tpl = FORM_CATALOG[formState.key];
  const step3Indicator = makeStepIndicator('۳', 'موفقیت', 'var(--c-teal)');
  paper.innerHTML = `<div class="form-content"><div class="card-head" style="margin-bottom:14px"><p class="form-canvas-title" style="margin-bottom:0;border-bottom:none;padding-bottom:0">${esc(tpl.title)}</p>${step3Indicator}</div><div style="min-height:220px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:24px 8px"><div style="width:72px;height:72px;border-radius:22px;background:rgba(52,211,153,.12);display:grid;place-items:center;margin-bottom:16px"><svg class="icon" style="width:30px;height:30px;color:var(--c-green)"><use href="#icon-check"/></svg></div><div style="font-size:14px;font-weight:800;color:var(--c-text)">فرم با موفقیت ایجاد شد</div><div style="font-size:11px;color:var(--c-text-3);margin-top:6px">${formState.processInstanceId ? `نمونه فرآیند ${esc(formState.processInstanceId)} ایجاد شد.` : 'می‌توانید یک فرم جدید ایجاد کنید.'}</div></div></div><div class="form-step-bar"><button class="tb-btn tb-btn-ghost" data-form-action="restart">فرم جدید</button></div>`;
}

function handleFormAction(action) {
  if (action === 'preview') {
    syncFormValues();
    const missing = validateFormBuilder();
    if (missing.length) {
      pop.open(q('[data-form-action="preview"]'), 'فیلدهای الزامی', `<p class="form-validation-message">لطفاً این موارد را تکمیل کنید:</p><ul class="form-validation-list">${missing.map(label => `<li>${esc(label)}</li>`).join('')}</ul>`, 260);
      return;
    }
    formState.step = 2; renderFormPaper();
  }
  else if (action === 'edit') { formState.step = 1; renderFormPaper(); }
  else if (action === 'finish') {
    if (!isFormConfirmed()) { showFormConfirmTip(); return; }
    formState.step = 3;
    if (PV_MODULE_META['process-view']) {
      const instance = startProcessFromCurrentForm();
      if (instance) formState.processInstanceId = instance.id;
    }
    renderFormPaper();
  }
  else if (action === 'restart') { resetFormState(formState.key); renderFormPaper(); }
}

function isFormConfirmed() {
  const confirm = q('#form-paper')?.querySelector('#form-confirm');
  return !!confirm?.checked;
}

function showFormConfirmTip() {
  let tip = q('#form-confirm-tip');
  if (!tip) { tip = document.createElement('div'); tip.id = 'form-confirm-tip'; tip.className = 'ui-tooltip'; }
  getOverlayRoot().appendChild(tip);
  tip.textContent = 'لطفا تایید اطلاعات را تیک بزنید';
  tip.classList.add('visible');
  const anchor = q('#form-paper')?.querySelector('[data-form-action="finish"]');
  const { rect, scale } = getShellMetrics();
  const ar = anchor?.getBoundingClientRect?.() || (rect ? { left: (rect.left + rect.width / 2), top: rect.top } : {});
  tip.style.left = (((ar.left + (ar.width || 0) / 2) - (rect?.left || 0)) / scale) + 'px';
  tip.style.top  = (((ar.top) - (rect?.top || 0) - 8) / scale) + 'px';
  clearTimeout(tip._hideTimer);
  tip._hideTimer = setTimeout(() => tip.classList.remove('visible'), 1800);
}

function syncFormValues() {
  const paper = q('#form-paper'); if (!paper) return;
  FORM_CATALOG[formState.key]?.slots.forEach(s => {
    const el = paper.querySelector(`[data-slot-val="${s.slot}"]`);
    if (!el) return;
    const cur = formState.slots[s.slot] || {type:s.slot,value:''};
    if (el.type === 'file') { if (el.files?.[0]) cur.value = el.files[0].name; }
    else if (el.type === 'checkbox') { cur.checked = el.checked; cur.value = el.checked ? 'فعال' : 'غیرفعال'; }
    else if (el.tagName === 'SELECT') { const opt = el.options[el.selectedIndex]; cur.value = opt?.value || opt?.text || ''; }
    else cur.value = el.value || '';
    const el2 = paper.querySelector(`[data-slot-val2="${s.slot}"]`);
    if (el2) cur.value2 = el2.value || '';
    formState.slots[s.slot] = cur;
  });
}

function attachFormPaperEvents(paper) {
  paper.addEventListener('click', e => {
    const action = e.target.closest('[data-form-action]');
    if (action) { handleFormAction(action.dataset.formAction); return; }
    const settings = e.target.closest('[data-form-field-settings]');
    if (settings) {
      const slot = FORM_CATALOG[formState.key]?.slots.find(item => item.slot === settings.dataset.formFieldSettings);
      if (slot) openFormFieldSettings(slot);
      return;
    }
    const rm = e.target.closest('[data-form-remove]');
    if (rm) { syncFormValues(); formState.slots[rm.dataset.formRemove] = null; renderFormPaper(); }
  });
  paper.addEventListener('input', e => {
    const el = e.target.closest('[data-slot-val]');
    if (!el) return;
    const key = el.dataset.slotVal;
    const cur = formState.slots[key] || {type:key,value:''};
    if (el.type === 'checkbox') { cur.checked = el.checked; cur.value = el.checked ? 'فعال' : 'غیرفعال'; }
    else if (el.tagName === 'SELECT') { const opt = el.options[el.selectedIndex]; cur.value = opt?.value||opt?.text||''; }
    else cur.value = el.value;
    formState.slots[key] = cur;
  });
  paper.addEventListener('change', e => {
    const el = e.target.closest('[data-slot-val]');
    if (!el) return;
    const key = el.dataset.slotVal;
    const cur = formState.slots[key] || {type:key,value:''};
    if (el.type === 'checkbox') { cur.checked = el.checked; cur.value = el.checked ? 'فعال' : 'غیرفعال'; }
    else if (el.tagName === 'SELECT') { const opt = el.options[el.selectedIndex]; cur.value = opt?.value||opt?.text||''; }
    else cur.value = el.value;
    formState.slots[key] = cur;
  });
}

function initJDP() {
  if (window.jalaliDatepicker?.startWatch) {
    try { window.jalaliDatepicker.startWatch({selector:'#form-paper [data-jdp]',hideAfterChange:true,autoHide:true,zIndex:600}); } catch(_){}
  }
}

function loadFormTemplate(key) { resetFormState(key); renderFormPaper(); }

function validateFormBuilder() {
  const tpl = FORM_CATALOG[formState.key];
  if (!tpl) return [];
  return tpl.slots.filter(slot => {
    if (!slot.required) return false;
    const value = formState.slots[slot.slot];
    return !value || !String(value.value || value.value2 || '').trim();
  }).map(slot => slot.label);
}

function openFormFieldSettings(slotDef) {
  pvOpenFormDialog(q(`[data-form-field-settings="${slotDef.slot}"]`), 'تنظیمات فیلد', [
    { name:'label', label:'عنوان فیلد', type:'text', value:slotDef.label, required:true },
    { name:'required', label:'الزامی باشد؟', type:'select', value:String(!!slotDef.required), options:[{value:'true',label:'بله'},{value:'false',label:'خیر'}] },
    { name:'min', label:'حداقل (عدد یا طول متن)', type:'number', value:slotDef.min ?? '' },
    { name:'max', label:'حداکثر (عدد یا طول متن)', type:'number', value:slotDef.max ?? '' },
    { name:'options', label:'گزینه‌های فهرست (هر خط یک گزینه)', type:'textarea', value:(slotDef.options || []).join('\n'), rows:3 },
  ], data => {
    slotDef.label = data.label.trim();
    slotDef.required = data.required === 'true';
    slotDef.min = data.min === '' ? null : Number(data.min);
    slotDef.max = data.max === '' ? null : Number(data.max);
    slotDef.options = data.options.split(/\r?\n/).map(option => option.trim()).filter(Boolean);
    renderFormPaper();
    buildSearchIndex();
    pop.close();
  }, 280);
}

function exportFormSchema() {
  syncFormValues();
  const tpl = FORM_CATALOG[formState.key];
  if (!tpl) return;
  const schema = {
    key: formState.key,
    title: tpl.title,
    slots: tpl.slots.map(slot => ({ ...slot, value:formState.slots[slot.slot]?.value || '' })),
  };
  pvDownloadText(`${formState.key}-form.json`, JSON.stringify(schema, null, 2), 'application/json;charset=utf-8');
}

// ─── WORKFLOW ─────────────────────────────────────────────────────────────────
