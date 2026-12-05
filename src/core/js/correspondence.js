// Office-automation correspondence lifecycle shared by create-doc, inbox, and dashboard.
const LETTER_STATUS = { draft:'پیش‌نویس', registered:'ثبت‌شده', referred:'ارجاع‌شده', returned:'برگشت‌شده', completed:'تکمیل‌شده', archived:'بایگانی‌شده' };
const LETTER_URGENCY = { normal:'عادی', urgent:'فوری', immediate:'آنی' };
const LETTER_CONFIDENTIALITY = { public:'عمومی', internal:'داخلی', confidential:'محرمانه', secret:'سری' };
S.letters = [
  {
    id:'letter-1', type:'external', subject:'اطلاعیه جدید برای تیم', body:'لطفاً موارد اطلاعیه را بررسی و نتیجه را اعلام کنید.',
    sender:'مدیریت', recipients:['علی احمدی'], copied:[], attachments:[{name:'اطلاعیه.pdf',size:'۱۲۰KB'}],
    urgency:'normal', confidentiality:'internal', number:'LET-001', status:'registered', role:'مدیریت', owner:'مدیریت', deadline:'۱۴۰۴/۱۰/۳۰', overdue:false,
    history:[{action:'registered',label:'ثبت نامه',actor:'مدیریت',time:'۱۴۰۴/۱۰/۲۵',note:'شماره LET-001'}]
  },
  {
    id:'letter-2', type:'internal', subject:'گزارش هفتگی', body:'گزارش هفتگی تیم برای بررسی و اظهارنظر ارسال شد.',
    sender:'علی احمدی', recipients:['مدیر فنی'], copied:[], attachments:[{name:'گزارش-هفتگی.xlsx',size:'۸۰KB'}],
    urgency:'urgent', confidentiality:'internal', number:'LET-002', status:'referred', role:'مدیر فنی', owner:'علی احمدی', deadline:'۱۴۰۴/۱۰/۲۹', overdue:true,
    history:[{action:'registered',label:'ثبت نامه',actor:'علی احمدی',time:'۱۴۰۴/۱۰/۲۴',note:'ثبت اولیه'},{action:'referred',label:'ارجاع نامه',actor:'دبیرخانه',time:'۱۴۰۴/۱۰/۲۵',note:'ارجاع به مدیر فنی'}]
  }
];
S.activeCartableRole = S.activeCartableRole || 'مدیریت';

function getLetter(id) { return S.letters.find(letter => letter.id === id); }
function letterStatusLabel(status) { return LETTER_STATUS[status] || status || 'پیش‌نویس'; }
function letterStatusBadge(status) { return `<span class="letter-status letter-status-${status}">${letterStatusLabel(status)}</span>`; }
function letterTimelineHtml(letter) {
  return `<ol class="letter-timeline">${(letter.history || []).map(event => `<li><span class="letter-timeline-dot"></span><div><strong>${esc(event.label)}</strong><small>${esc(event.actor)} · ${esc(event.time)}</small>${event.note ? `<p>${esc(event.note)}</p>` : ''}</div></li>`).join('')}</ol>`;
}

function syncLetterToInbox(letter) {
  const store = S.inboxData;
  if (!store) return;
  const folders = ['inbox','sent','deleted','archive'];
  let row = folders.flatMap(folder => store[folder]).find(item => item.letterId === letter.id);
  if (!row) {
    const folder = letter.status === 'archived' ? 'archive' : 'inbox';
    row = { id:`inbox-${letter.id}`, letterId:letter.id, version:1 };
    store[folder].unshift(row);
  }
  row.sender = letter.sender;
  row.recipient = letter.recipients.join('، ');
  row.subject = letter.subject;
  row.date = letter.deadline || '—';
  row.attach = letter.attachments.length > 0;
  row.body = letter.body;
  row.status = letter.status;
  row.recipients = letter.recipients;
  const record = S.createDocRecords?.find(item => item.letterId === letter.id);
  if (record) {
    record.status = letterStatusLabel(letter.status);
    if (q('#create-doc-status')) renderCreateDocStatus(record, 'آخرین عملیات روی نامه');
  }
  if (letter.status === 'archived') {
    folders.forEach(folder => {
      const index = store[folder].indexOf(row);
      if (index >= 0) store[folder].splice(index, 1);
    });
    store.archive.unshift(row);
  }
}

function syncAllLettersToInbox() { S.letters.forEach(syncLetterToInbox); }

function createCorrespondenceLetter(record, data = {}) {
  const letter = {
    id:`letter-${Date.now()}`,
    type:data.letterType || 'external',
    subject:record.title,
    body:data.note || record.note || 'بدون متن تکمیلی',
    sender:'علی احمدی',
    recipients:[record.recipient || 'واحد مربوطه'],
    copied:[],
    attachments:[{name:'پیوست.pdf',size:'—'}],
    urgency:data.urgency || 'normal',
    confidentiality:data.confidentiality || 'internal',
    number:record.number,
    status:record.status === 'شماره‌گذاری‌شده' ? 'registered' : 'draft',
    role:'مدیریت', owner:'علی احمدی', deadline:data.deadline || '—', overdue:false,
    history:[{action:'created',label:'ایجاد پیش‌نویس',actor:'علی احمدی',time:nowTime(),note:'ایجاد از سامانه مکاتبات'}]
  };
  const sequence = String(record.number || '001').split('-').pop();
  letter.number = `${letter.type === 'internal' ? 'IN' : 'OUT'}-1404-${sequence}`;
  record.number = letter.number;
  S.letters.unshift(letter);
  syncLetterToInbox(letter);
  renderRoleCartable();
  return letter;
}

function letterActionButtons(letter) {
  const button = (action, label, primary = false) => `<button type="button" class="tb-btn ${primary ? 'tb-btn-primary' : 'tb-btn-ghost'}" data-letter-action="${action}" data-letter-id="${letter.id}">${label}</button>`;
  if (letter.status === 'draft') return button('register','ثبت و شماره‌گذاری',true);
  if (letter.status === 'registered') return button('refer','ارجاع نامه',true);
  if (letter.status === 'referred') return button('return','برگشت برای اصلاح') + button('complete','تکمیل نامه',true) + button('escalate','تشدید SLA') + button('snooze','تعویق پیگیری');
  if (letter.status === 'returned') return button('resubmit','ارسال مجدد',true);
  if (letter.status === 'completed') return button('archive','بایگانی نامه',true);
  return button('export','خروجی JSON',true);
}

function renderLetterWorkspace(letterId) {
  const letter = getLetter(letterId);
  if (!letter) return;
  const html = `<div class="letter-workspace" data-letter-id="${letter.id}">
    <div class="letter-workspace-head"><div><h3>${esc(letter.subject)}</h3><span class="letter-number">${esc(letter.number)}</span></div>${letterStatusBadge(letter.status)}</div>
    <div class="letter-meta-grid">
      <div><b>نوع</b><span>${letter.type === 'internal' ? 'داخلی' : 'برون‌سازمانی'}</span></div><div><b>فوریت</b><span>${LETTER_URGENCY[letter.urgency] || letter.urgency}</span></div>
      <div><b>محرمانگی</b><span>${LETTER_CONFIDENTIALITY[letter.confidentiality] || letter.confidentiality}</span></div><div><b>مهلت پاسخ</b><span>${esc(letter.deadline)}${letter.snoozedUntil ? ` · تعویق تا ${esc(letter.snoozedUntil)}` : ''}</span></div>
      <div><b>فرستنده</b><span>${esc(letter.sender)}</span></div><div><b>گیرندگان</b><span>${esc(letter.recipients.join('، '))}</span></div>
    </div>
    <div class="letter-body-preview">${esc(letter.body)}</div>
    <div class="letter-attachments"><b>پیوست‌ها</b>${letter.attachments.map(file => `<span>📎 ${esc(file.name)} <small>${esc(file.size)}</small></span>`).join('')}</div>
    <div class="letter-actions">${letterActionButtons(letter)}</div>
    <h4 class="letter-history-title">سابقه و گردش نامه</h4>${letterTimelineHtml(letter)}
  </div>`;
  const popEl = pop.openCentered('گردش نامه', html, 480);
  if (popEl) popEl.dataset.letterWorkspace = 'true';
}

function openLetterWorkspace(letterId) { syncAllLettersToInbox(); renderLetterWorkspace(letterId); }

function openCorrespondenceLetter(letterId) {
  if (PV_MODULE_META['inbox-view']) {
    openView('inbox-view').then(() => openLetterWorkspace(letterId));
  } else openLetterWorkspace(letterId);
}

function archiveCorrespondenceLetter(letter, note = 'بایگانی از کارتابل') {
  if (!letter || letter.status === 'archived') return;
  letter.status = 'archived';
  letter.snoozedUntil = '';
  letter.history.push({action:'archive',label:'بایگانی نامه',actor:'علی احمدی',time:nowTime(),note});
  syncLetterToInbox(letter);
  renderRoleCartable();
}

function letterCartableRole(recipient) {
  return String(recipient || '').includes('فنی') ? 'مدیر فنی' : 'مدیریت';
}

function applyLetterAction(letter, action, data) {
  if (action === 'snooze') {
    letter.snoozedUntil = data.deadline.trim();
    letter.deadline = data.deadline.trim();
    letter.history.push({action:'snooze',label:'تعویق پیگیری',actor:'علی احمدی',time:nowTime(),note:data.note?.trim() || `پیگیری تا ${letter.snoozedUntil}`});
    syncLetterToInbox(letter);
    renderRoleCartable();
    return true;
  }
  if (action === 'escalate') {
    letter.snoozedUntil = '';
    letter.urgency = 'immediate';
    letter.history.push({action:'escalate',label:'تشدید SLA و اطلاع‌رسانی',actor:'مدیر ارشد',time:nowTime(),note:data.note?.trim() || 'ارجاع فوری به مدیر ارشد'});
    syncLetterToInbox(letter);
    renderRoleCartable();
    return true;
  }
  const next = { register:'registered', refer:'referred', return:'returned', resubmit:'referred', complete:'completed', archive:'archived' }[action];
  if (!next) return false;
  if (action === 'register') {
    letter.number = data.number.trim(); letter.deadline = data.deadline.trim();
    letter.urgency = data.urgency; letter.confidentiality = data.confidentiality;
  }
  if (action === 'refer') {
    letter.recipients = [data.recipient.trim()];
    letter.copied = data.copied ? data.copied.split('،').map(value => value.trim()).filter(Boolean) : [];
    letter.deadline = data.deadline.trim();
  }
  letter.history.push({
    action, label:{register:'ثبت نامه',refer:'ارجاع نامه',return:'برگشت برای اصلاح',resubmit:'ارسال مجدد',complete:'تکمیل نامه',archive:'بایگانی نامه'}[action],
    actor:'علی احمدی', time:nowTime(), note:data.note?.trim() || data.number || data.recipient || '—'
  });
  if (action === 'refer') letter.role = letterCartableRole(data.recipient);
  if (action === 'return') letter.role = 'دبیرخانه';
  if (action === 'resubmit') letter.role = letter.role === 'دبیرخانه' ? letterCartableRole(letter.recipients?.[0]) : letter.role;
  if (['refer','resubmit','complete','archive'].includes(action)) letter.snoozedUntil = '';
  letter.status = next;
  syncLetterToInbox(letter);
  renderRoleCartable();
  buildSearchIndex();
  return true;
}

function openLetterActionDialog(letter, action, anchor) {
  if (action === 'export') {
    pvDownloadText(`${letter.number}.json`, JSON.stringify(letter, null, 2), 'application/json;charset=utf-8');
    return;
  }
  const configs = {
    register:[
      {name:'number',label:'شماره نامه',type:'text',value:letter.number,required:true},
      {name:'deadline',label:'مهلت پاسخ',type:'text',value:letter.deadline === '—' ? '۱۴۰۴/۱۱/۱۵' : letter.deadline,required:true},
      {name:'urgency',label:'فوریت',type:'select',value:letter.urgency,options:Object.entries(LETTER_URGENCY).map(([value,label]) => ({value,label}))},
      {name:'confidentiality',label:'محرمانگی',type:'select',value:letter.confidentiality,options:Object.entries(LETTER_CONFIDENTIALITY).map(([value,label]) => ({value,label}))},
    ],
    refer:[
      {name:'recipient',label:'گیرنده',type:'select',value:letter.recipients[0],options:['مدیر فنی','مدیریت','کارشناس مالی','تیم پروژه'],required:true},
      {name:'copied',label:'رونوشت به',type:'text',value:letter.copied.join('، ')},
      {name:'deadline',label:'مهلت پاسخ',type:'text',value:letter.deadline === '—' ? '۱۴۰۴/۱۱/۱۵' : letter.deadline,required:true},
      {name:'note',label:'دستور یا یادداشت ارجاع',type:'textarea',value:'لطفاً بررسی و نتیجه را اعلام کنید.',rows:2},
    ],
    return:[{name:'note',label:'دلیل برگشت',type:'textarea',value:'لطفاً اطلاعات و پیوست را تکمیل کنید.',rows:3,required:true}],
    resubmit:[{name:'note',label:'شرح اصلاحات',type:'textarea',value:'اطلاعات و پیوست تکمیل شد.',rows:3,required:true}],
    complete:[{name:'note',label:'یادداشت تکمیل',type:'textarea',value:'اقدامات لازم انجام شد.',rows:2}],
    archive:[{name:'confirm',label:'بایگانی نامه؟',type:'select',value:'yes',options:[{value:'yes',label:'بایگانی شود'},{value:'no',label:'انصراف'}]}],
    escalate:[{name:'note',label:'دلیل تشدید',type:'textarea',value:'نزدیک شدن به پایان مهلت پاسخ',rows:2,required:true}],
    snooze:[{name:'deadline',label:'تاریخ پیگیری بعدی',type:'text',value:'۱۴۰۴/۱۱/۲۵',required:true},{name:'note',label:'دلیل تعویق',type:'textarea',value:'نیاز به زمان برای بررسی بیشتر',rows:2}],
  };
  const fields = configs[action];
  if (!fields) return;
  pvOpenFormDialog(anchor, {register:'ثبت و شماره‌گذاری',refer:'ارجاع نامه',return:'برگشت برای اصلاح',resubmit:'ارسال مجدد',complete:'تکمیل نامه',archive:'بایگانی نامه',escalate:'تشدید SLA',snooze:'تعویق پیگیری'}[action], fields, data => {
    if (action === 'archive' && data.confirm !== 'yes') { pop.close(); return; }
    applyLetterAction(letter, action, data);
    openLetterWorkspace(letter.id);
  }, 320);
}

function handleLetterWorkspaceClick(e) {
  const openButton = e.target.closest('[data-open-letter]');
  if (openButton) { e.stopPropagation(); openCorrespondenceLetter(openButton.dataset.openLetter); return true; }
  const cartableButton = e.target.closest('[data-open-cartable]');
  if (cartableButton) { e.stopPropagation(); openView('inbox-view'); return true; }
  const actionButton = e.target.closest('[data-letter-action]');
  if (actionButton) {
    e.stopPropagation();
    const letter = getLetter(actionButton.dataset.letterId);
    if (letter) openLetterActionDialog(letter, actionButton.dataset.letterAction, actionButton);
    return true;
  }
  return false;
}

function renderRoleCartable() {
  if (!PV_MODULE_META['inbox-view']) return;
  let card = q('#role-cartable');
  if (!card) {
    const grid = q('.dash-grid');
    if (!grid) return;
    card = document.createElement('div');
    card.id = 'role-cartable'; card.className = 'pv-card role-cartable';
    grid.prepend(card);
  }
  const roles = ['مدیریت','مدیر فنی','دبیرخانه'];
  const roleLetters = S.letters.filter(letter => letter.role === S.activeCartableRole);
  const pending = roleLetters.filter(letter => ['draft','registered','referred','returned'].includes(letter.status) && !letter.snoozedUntil).length;
  const overdue = roleLetters.filter(letter => letter.overdue && !['completed','archived'].includes(letter.status)).length;
  const completed = roleLetters.filter(letter => ['completed','archived'].includes(letter.status)).length;
  const snoozed = roleLetters.filter(letter => letter.snoozedUntil && !['completed','archived'].includes(letter.status)).length;
  card.innerHTML = `<div class="card-head"><span class="card-title">کارتابل نقش</span><select class="cartable-role-select" data-cartable-role aria-label="انتخاب نقش">${roles.map(role => `<option ${role === S.activeCartableRole ? 'selected' : ''}>${role}</option>`).join('')}</select></div><div class="cartable-metrics"><button type="button" data-open-cartable="pending"><strong>${toP(pending)}</strong><span>در جریان</span></button><button type="button" data-open-cartable="overdue"><strong>${toP(overdue)}</strong><span>دارای تاخیر</span></button><button type="button" data-open-cartable="completed"><strong>${toP(completed)}</strong><span>تکمیل و بایگانی</span></button><button type="button" data-open-cartable="snoozed"><strong>${toP(snoozed)}</strong><span>تعویق‌شده</span></button></div>`;
  if (!card.dataset.bound) {
    card.dataset.bound = '1';
    card.addEventListener('change', event => {
      if (!event.target.matches('[data-cartable-role]')) return;
      S.activeCartableRole = event.target.value;
      renderRoleCartable();
    });
  }
}

function initRoleCartable() { syncAllLettersToInbox(); renderRoleCartable(); }

// Stable cross-chunk API for lazy inbox code and eager correspondence views.
S.correspondence = {
  syncAllLettersToInbox,
  handleLetterWorkspaceClick,
  letterStatusLabel,
  openLetterWorkspace,
};
