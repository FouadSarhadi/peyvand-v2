const CREATE_DOC_TYPES = ['نامه','سند','بخشنامه','گزارش'];
S.createDocSettings = { prefix:'PV', next:3, padding:3 };
S.createDocRecords = [
  { id:'doc-1', title:'نامه معرفی پروژه', type:'نامه', number:'PV-001', status:'ثبت‌شده', date:'۱۴۰۴/۱۰/۲۵', note:'معرفی پروژه و تیم اجرایی' },
  { id:'doc-2', title:'گزارش پیشرفت ماهانه', type:'گزارش', number:'PV-002', status:'پیش‌نویس', date:'۱۴۰۴/۱۰/۲۸', note:'خلاصه پیشرفت و اقدام‌های بعدی' },
];

function nextCreateDocNumber() {
  const settings = S.createDocSettings;
  return `${settings.prefix}-${String(settings.next++).padStart(settings.padding, '0')}`;
}

function renderCreateDocStatus(record, message = '') {
  let status = q('#create-doc-status');
  if (!status) {
    status = document.createElement('div');
    status.id = 'create-doc-status';
    status.className = 'create-doc-status';
    q('#create-doc-view .cd-grid')?.after(status);
  }
  status.innerHTML = `<strong>${esc(message || 'آخرین عملیات')}</strong><span>${record ? `${esc(record.type)} · ${esc(record.title)} · ${esc(record.number)} · ${esc(record.status)}` : ''}</span><small>${toP(S.createDocRecords.length)} سند در فهرست آزمایشی</small>${record?.letterId ? `<button type="button" class="tb-btn tb-btn-ghost" data-open-letter="${record.letterId}">مشاهده گردش نامه</button>` : ''}`;
  buildSearchIndex();
}

function openCreateDocDialog(anchor, kind, group = 'نامه') {
  if (kind === 'pattern') {
    pvOpenFormDialog(anchor, 'تعریف الگوی شماره‌گذاری', [
      { name:'prefix', label:'پیشوند شماره', type:'text', value:S.createDocSettings.prefix, required:true },
      { name:'next', label:'شماره بعدی', type:'number', value:S.createDocSettings.next, required:true },
      { name:'padding', label:'تعداد رقم‌ها', type:'number', value:S.createDocSettings.padding, required:true },
    ], data => {
      S.createDocSettings.prefix = data.prefix.trim();
      S.createDocSettings.next = Math.max(1, Number(data.next) || 1);
      S.createDocSettings.padding = Math.min(8, Math.max(1, Number(data.padding) || 3));
      pop.close();
      renderCreateDocStatus(null, `الگوی شماره‌گذاری ذخیره شد: ${S.createDocSettings.prefix}-...`);
    }, 270);
    return;
  }
  pvOpenFormDialog(anchor, kind === 'draft' ? 'ایجاد پیش‌نویس' : kind === 'number' ? 'ثبت شماره سند' : 'ایجاد سند جدید', [
    { name:'title', label:'عنوان سند', type:'text', required:true, placeholder:'عنوان نامه یا گزارش' },
    { name:'type', label:'نوع سند', type:'select', value:group, options:CREATE_DOC_TYPES },
    { name:'recipient', label:'گیرنده یا واحد', type:'text', value:'واحد مربوطه', required:true },
    { name:'letterType', label:'نوع مکاتبه', type:'select', value:'external', options:[{value:'internal',label:'داخلی'},{value:'external',label:'برون‌سازمانی'}] },
    { name:'urgency', label:'فوریت', type:'select', value:'normal', options:[{value:'normal',label:'عادی'},{value:'urgent',label:'فوری'},{value:'immediate',label:'آنی'}] },
    { name:'confidentiality', label:'محرمانگی', type:'select', value:'internal', options:[{value:'public',label:'عمومی'},{value:'internal',label:'داخلی'},{value:'confidential',label:'محرمانه'},{value:'secret',label:'سری'}] },
    { name:'deadline', label:'مهلت پاسخ', type:'text', value:'۱۴۰۴/۱۱/۱۵', required:true },
    { name:'note', label:'شرح و یادداشت', type:'textarea', rows:3, value:'' },
  ], data => {
    const record = {
      id:`doc-${Date.now()}`, title:data.title.trim(), type:data.type,
      number:nextCreateDocNumber(), status:kind === 'draft' ? 'پیش‌نویس' : kind === 'number' ? 'شماره‌گذاری‌شده' : 'ثبت‌شده',
      date:nowTime(), note:data.note.trim(), recipient:data.recipient.trim(),
    };
    S.createDocRecords.unshift(record);
    const letter = createCorrespondenceLetter(record, data);
    record.letterId = letter.id;
    pop.close();
    renderCreateDocStatus(record, 'سند با موفقیت ثبت شد');
  }, 280);
}

function createDocResults(records, anchor) {
  const html = records.length
    ? records.map(record => `<article class="create-doc-result"><strong>${esc(record.title)}</strong><span>${esc(record.type)} · ${esc(record.number)} · ${esc(record.status)}</span><p>${esc(record.note || 'بدون توضیح تکمیلی')}</p></article>`).join('')
    : '<p class="create-doc-empty">سندی با این مشخصات پیدا نشد.</p>';
  pop.open(anchor, 'فهرست اسناد', html, 340);
}

function openCreateDocSearch(anchor) {
  pvOpenFormDialog(anchor, 'جستجوی اسناد', [
    { name:'query', label:'عنوان یا شماره', type:'text', placeholder:'مثلاً PV-001 یا گزارش' },
    { name:'type', label:'نوع سند', type:'select', value:'', options:[{value:'',label:'همه'},...CREATE_DOC_TYPES] },
  ], data => {
    const query = normSearch(data.query);
    const records = S.createDocRecords.filter(record => (!data.type || record.type === data.type) && (!query || normSearch(`${record.title} ${record.number} ${record.note}`).includes(query)));
    createDocResults(records, anchor);
  }, 280);
}

function openCreateDocFilter(anchor) {
  pvOpenFormDialog(anchor, 'فیلتر اسناد', [
    { name:'status', label:'وضعیت', type:'select', value:'', options:[{value:'',label:'همه'},{value:'ثبت‌شده',label:'ثبت‌شده'},{value:'پیش‌نویس',label:'پیش‌نویس'},{value:'شماره‌گذاری‌شده',label:'شماره‌گذاری‌شده'}] },
    { name:'type', label:'نوع سند', type:'select', value:'', options:[{value:'',label:'همه'},...CREATE_DOC_TYPES] },
  ], data => {
    createDocResults(S.createDocRecords.filter(record => (!data.type || record.type === data.type) && (!data.status || record.status === data.status)), anchor);
  }, 260);
}
