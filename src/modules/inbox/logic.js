S.inboxFolder = 'inbox';
const showInboxTip = (msg, anchor) => {
  let tip = q('#inbox-tip');
  if (!tip) { tip = document.createElement('div'); tip.id = 'inbox-tip'; tip.className = 'ui-tooltip'; }
  getOverlayRoot().appendChild(tip);
  tip.textContent = msg;
  tip.classList.add('visible');
  const r = anchor?.getBoundingClientRect();
  const { rect, scale } = getShellMetrics();
  const shellLeft = rect?.left || 0, shellTop = rect?.top || 0;
  if (r) {
    tip.style.left = ((r.left + r.width / 2 - shellLeft) / scale) + 'px';
    tip.style.top  = ((r.top - 10 - shellTop) / scale) + 'px';
  } else {
    positionTooltip(tip, (shellLeft + (rect?.width || 0) / 2), (shellTop + 60));
  }
  clearTimeout(tip._hideTimer);
  tip._hideTimer = setTimeout(() => tip.classList.remove('visible'), 1600);
};


const INBOX_DATA = {
  inbox: [
    {id:'i1',sender:'مدیریت',recipient:'همه کارکنان',subject:'اطلاعیه مهم: جلسه عمومی',date:'۱۴۰۵/۰۲/۱۵',attach:true,
     body:'با سلام و احترام،\n\nبدین‌وسیله به اطلاع کلیه کارکنان محترم می‌رساند که جلسه عمومی شرکت روز شنبه ۱۸ اردیبهشت، ساعت ۱۰ صبح در سالن اجتماعات طبقه دوم برگزار خواهد شد.\n\nدستور جلسه شامل بررسی عملکرد فصل اول و تعیین اهداف فصل دوم سال جاری می‌باشد. حضور کلیه پرسنل الزامی است. لطفاً از حضور به‌موقع اطمینان حاصل فرمایید.'},
  ],
  sent: [
    {id:'s1',sender:'شما',recipient:'مدیریت',subject:'ارسال گزارش ماهانه',date:'۱۴۰۵/۰۲/۱۵',attach:false,
     body:'با سلام،\n\nگزارش عملکرد ماه اردیبهشت واحد اینجانب به پیوست تقدیم می‌گردد. فعالیت‌های انجام شده در این بازه زمانی مطابق با اهداف تعیین‌شده پیش رفته و موارد انحراف از برنامه نیز به تفصیل شرح داده شده است.\n\nخواهشمند است در صورت نیاز به توضیحات بیشتر اطلاع دهید.'},
  ],
  deleted: [
    {id:'d1',sender:'آرشیو داخلی',recipient:'شما',subject:'نامه قدیمی حذف شده',date:'۱۴۰۵/۰۲/۰۸',attach:false,
     body:'این نامه از آرشیو داخلی سیستم بازیابی شده است.\n\nمتن اصلی مربوط به دستورالعمل‌های سال گذشته بوده که پس از به‌روزرسانی رویه‌های سازمانی از درجه اعتبار ساقط و حذف گردیده است.\n\nبرای اطلاعات بیشتر با واحد بایگانی تماس حاصل فرمایید.'},
  ],
  archive: [
    {id:'a1',sender:'مدیریت',recipient:'دبیرخانه',subject:'مصوبه جلسه هیئت مدیره',date:'۱۴۰۵/۰۲/۱۰',attach:true,
     body:'پیرو جلسه هیئت مدیره مورخ ۱۰ اردیبهشت ۱۴۰۵، مصوبات ذیل جهت اجرا ابلاغ می‌گردد:\n\n۱. تصویب بودجه فصل دوم سال جاری\n۲. تمدید قرارداد تأمین‌کنندگان اصلی\n۳. الزام به تهیه گزارش ماهانه از کلیه واحدها\n\nاجرای مفاد مصوبات در حیطه وظایف هر واحد الزامی است.'},
  ],
};

const INBOX_VARIANT_DATA = {
  crm: {
    customers: [
      {id:'c1',sender:'شرکت آوین',recipient:'علی رضایی',subject:'قرارداد خدمات سازمانی',date:'در حال مذاکره',attach:true,
       body:'نماینده: خانم رضا نجفی\nنوع مشتری: سازمان خصوصی\nوضعیت: فرصت فروش فعال\nیادداشت: درخواست جلسه معرفی محصول و پیشنهاد قیمت است.'},
      {id:'c2',sender:'فروشگاه نگاه',recipient:'مریم حسینی',subject:'ثبت مشتری و درخواست آموزش',date:'مشتری جدید',attach:false,
       body:'نماینده: آقای امیر مرادی\nنوع مشتری: خرده فروشی\nوضعیت: آماده برای ارائه دمو\nیادداشت: درخواست آموزش تیم فروش و پشتیبانی را دارد.'},
    ],
    contracts: [
      {id:'ct1',sender:'شرکت پارس داده',recipient:'حسین محمدی',subject:'قرارداد اتوماسیون اداری پیوند',date:'فعال',attach:true,
       body:'شماره قرارداد: PV-CRM-1405-018\nنوع: لایسنس و پشتیبانی\nوضعیت: امضا و ثبت ضمانت\nمرحله بعد: برنامه آموزش کاربران و تحویل دسترسی‌ها.'},
    ],
    tickets: [
      {id:'t1',sender:'فروشگاه نگاه',recipient:'پشتیبانی مشتریان',subject:'درخواست آموزش کاربران',date:'باز',attach:false,
       body:'موضوع تیکت: درخواست جلسه آموزش برای تیم فروش\nاولویت: معمولی\nوضعیت: در انتظار تعیین زمان\nآخرین اقدام: تماس با نماینده مشتری برای هماهنگی.'},
    ],
  },
  personnel: {
    employees: [
      {id:'e1',sender:'علی رضایی',recipient:'کارشناس منابع انسانی',subject:'پرونده پرسنلی',date:'فعال',attach:true,
       body:'کد پرسنلی: PV-EMP-1042\nسمت: کارشناس فنی\nوضعیت: شاغل\nاطلاعات پایه قرارداد و اسناد پرسنلی در دسترس است.'},
      {id:'e2',sender:'مریم حسینی',recipient:'کارشناس منابع انسانی',subject:'پرونده پرسنلی',date:'فعال',attach:true,
       body:'کد پرسنلی: PV-EMP-1043\nسمت: کارشناس بازرگانی\nوضعیت: شاغل\nفرم‌های مرخصی، ماموریت و ارزیابی عملکرد قابل مشاهده است.'},
    ],
    contracts: [
      {id:'ec1',sender:'سارا کریمی',recipient:'کارشناس حقوقی',subject:'حکم کارگزینی',date:'در حال تایید',attach:true,
       body:'نوع قرارداد: تمام‌وقت\nوضعیت: در حال بررسی و تایید\nاسناد ضمیمه: حکم کارگزینی و تعهدنامه\nمرحله بعد: ثبت نهایی در پرونده پرسنلی.'},
    ],
  },
  dms: {
    archive: [
      {id:'a1',sender:'مدیریت',recipient:'دبیرخانه',subject:'DMS-001 · مصوبه جلسه هیئت مدیره',date:'اسناد اداری',attach:true,
       body:'کد سند: DMS-001\nطبقه‌بندی: مصوبات و جلسات\nسطح دسترسی: مشاهده و ارجاع\nپیرو جلسه هیئت مدیره مورخ ۱۰ اردیبهشت ۱۴۰۵، مصوبات ذیل جهت اجرا ابلاغ می‌گردد:\n\n۱. تصویب بودجه فصل دوم سال جاری\n۲. تمدید قرارداد تأمین‌کنندگان اصلی\n۳. الزام به تهیه گزارش ماهانه از کلیه واحدها\n\nاجرای مفاد مصوبات در حیطه وظایف هر واحد الزامی است.'},
      {id:'a2',sender:'واحد فنی',recipient:'کتابخانه اسناد',subject:'DMS-002 · نقشه‌های فنی',date:'نقشه و تصویر',attach:true,
       body:'کد سند: DMS-002\nطبقه‌بندی: نقشه و تصویر فنی\nسطح دسترسی: مشاهده و دانلود\nمجموعه نمونه نقشه‌ها و تصاویر فنی پروژه در دسترس است.'},
    ],
  },
};

function inboxDataSet() { return PV_MODULE_META['inbox-view'].options?.dataSet || ''; }
function inboxStore() { return INBOX_VARIANT_DATA[inboxDataSet()] || INBOX_DATA; }
function inboxRows(folder) { return inboxStore()[folder] || []; }
function inboxFolderOptions() {
  if (inboxDataSet() === 'crm') return [['customers','مشتریان','اطلاعات و تماس مشتریان'],['contracts','قراردادها','قراردادها و تضمین‌ها'],['tickets','تیکت‌ها','پشتیبانی و پیگیری']];
  if (inboxDataSet() === 'personnel') return [['employees','پرونده پرسنلی','اطلاعات پایه کارکنان'],['contracts','قراردادها','قراردادها و احکام']];
  if (inboxDataSet() === 'dms') return [['archive','آرشیو','اسناد طبقه‌بندی‌شده'],['inbox','دریافتی','اسناد ورودی'],['deleted','حذف‌شده','موارد حذف‌شده']];
  return [['inbox','دریافتی','نامه‌های ورودی'],['sent','ارسالی','نامه‌های ارسالی'],['deleted','حذف شده','موارد پاک شده'],['archive','آرشیو','نامه‌های بایگانی شده']];
}
function inboxFolderLabel(folder) {
  const match = inboxFolderOptions().find(([value]) => value === folder);
  return match ? match[1] : 'دریافتی';
}

function initDocumentRegistration() {
  if (inboxDataSet() !== 'dms') return;
  const shell = q('#inbox-topbar-actions .topbar-actions-shell');
  if (!shell || shell.querySelector('[data-inbox-action="register"]')) return;
  const button = document.createElement('button');
  button.type = 'button'; button.className = 'tb-btn tb-btn-primary';
  button.dataset.inboxAction = 'register'; button.textContent = 'ثبت سند';
  shell.appendChild(button);
}

function openDocumentRegistration(anchor) {
  const popEl = pop.open(anchor, 'ثبت سند جدید', `
    <form id="dms-register-form" style="display:flex;flex-direction:column;gap:10px">
      <label style="display:flex;flex-direction:column;gap:4px;font-size:11px">عنوان سند<input class="field-input" name="title" required placeholder="مثلاً مصوبه جلسه یا کتاب راهنما"></label>
      <label style="display:flex;flex-direction:column;gap:4px;font-size:11px">طبقه‌بندی<select class="field-select" name="type"><option>نامه</option><option>کتاب</option><option>نقشه</option><option>گزارش</option><option>تصویر</option><option>صوت</option></select></label>
      <label style="display:flex;flex-direction:column;gap:4px;font-size:11px">سطح دسترسی<select class="field-select" name="access"><option>مشاهده</option><option>مشاهده و ارجاع</option><option>مشاهده و دانلود</option><option>محرمانه</option></select></label>
      <label style="display:flex;flex-direction:column;gap:4px;font-size:11px">ثبت‌کننده<input class="field-input" name="owner" placeholder="واحد یا نام ثبت‌کننده"></label>
      <label style="display:flex;flex-direction:column;gap:4px;font-size:11px">توضیحات<textarea class="field-textarea" name="note" rows="3" placeholder="شرح کوتاه سند"></textarea></label>
      <button type="submit" class="tb-btn tb-btn-primary">ثبت و تولید کد سند</button>
    </form>`, 270);
  popEl?.querySelector('#dms-register-form')?.addEventListener('submit', event => {
    event.preventDefault();
    const form = event.target;
    const title = form.elements.namedItem('title').value.trim(); if (!title) return;
    const type = form.elements.namedItem('type').value, access = form.elements.namedItem('access').value;
    const owner = form.elements.namedItem('owner').value.trim() || 'شما';
    const note = form.elements.namedItem('note').value.trim() || 'توضیحات تکمیلی ثبت نشده است.';
    const next = inboxStore().archive.length + 1;
    const code = `DMS-${String(next).padStart(3,'0')}`;
    inboxStore().archive.unshift({
      id:'dms-new-' + Date.now(), sender:owner, recipient:access,
      subject:`${code} · ${title}`, date:type, attach:true,
      body:`کد سند: ${code}\nطبقه‌بندی: ${type}\nسطح دسترسی: ${access}\nثبت‌کننده: ${owner}\n\n${note}`
    });
    S.inboxFolder = 'archive';
    pop.close();
    renderInbox('archive');
    buildSearchIndex();
    showInboxTip(`سند با کد ${code} ثبت شد`, anchor);
  });
}

function showInboxLetter(row) {
  const wrapper = q('.inbox-table-wrapper'), letter = q('#inbox-letter-view');
  if (!wrapper || !letter) return;
  // Mobile: open the letter inline, replacing the tapped card
  if (isMobile()) {
    const card = q(`#inbox-mobile-cards .inbox-card[data-row-id="${row.id}"]`);
    if (!card) return;
    if (!card.dataset.origHtml) card.dataset.origHtml = card.innerHTML;
    card.classList.add('inbox-card-open');
    card.innerHTML = `
      <div class="inbox-card-detail">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
          <div>
            <div style="font-weight:800;font-size:14px">${esc(row.subject)}</div>
            <div style="font-size:11px;color:var(--c-text-3)">از: ${esc(row.sender)} · به: ${esc(row.recipient)} · ${esc(row.date)}</div>
          </div>
          <button type="button" class="inbox-card-back tb-btn tb-btn-ghost" style="height:34px">بازگشت</button>
        </div>
        <div style="font-size:13px;color:var(--c-text-2);white-space:pre-wrap">${esc(row.body)}</div>
      </div>`;
    // Attach back handler to restore original card
    const back = card.querySelector('.inbox-card-back');
    if (back) back.addEventListener('click', () => {
      if (card.dataset.origHtml) { card.innerHTML = card.dataset.origHtml; delete card.dataset.origHtml; card.classList.remove('inbox-card-open'); syncInboxToolbar(); initInboxResizers(); }
    });
    return;
  }
  // Desktop / web: existing behavior (open letter view pane)
  q('#inbox-letter-subject').textContent = row.subject || '';
  q('#inbox-letter-meta').innerHTML =
    `<div class="inbox-letter-meta-item"><b>از:</b>${esc(row.sender)}</div>` +
    `<div class="inbox-letter-meta-item"><b>به:</b>${esc(row.recipient)}</div>` +
    `<div class="inbox-letter-meta-item"><b>تاریخ:</b>${esc(row.date)}</div>` +
    (row.attach ? `<div class="inbox-letter-meta-item"><b>پیوست:</b>دارد 📎</div>` : '');
  q('#inbox-letter-body').textContent = row.body || '';
  q('#inbox-letter-sign').innerHTML = `با احترام،<br>${esc(row.sender)}`;
  wrapper.style.display = 'none';
  letter.classList.add('active');
}

function closeInboxLetter() {
  // Mobile: if any inline-open card exists, restore it
  if (isMobile()) {
    const openCard = q('#inbox-mobile-cards .inbox-card[data-orig-html], #inbox-mobile-cards .inbox-card.inbox-card-open');
    if (openCard && openCard.dataset.origHtml) {
      openCard.innerHTML = openCard.dataset.origHtml; delete openCard.dataset.origHtml; openCard.classList.remove('inbox-card-open'); syncInboxToolbar(); initInboxResizers(); return;
    }
  }
  const wrapper = q('.inbox-table-wrapper'), letter = q('#inbox-letter-view');
  if (letter) letter.classList.remove('active');
  if (wrapper) wrapper.style.display = '';
}

function renderInbox(folder) {
  closeInboxLetter();
  S.inboxFolder = folder;
  const tbody = q('#inbox-tbody'), folderBtn = q('[data-inbox-action="folder"]'), mobileCards = q('#inbox-mobile-cards');
  if (!tbody) return;
  const rows = inboxRows(folder);
  tbody.innerHTML = rows.map((row,i) => `
    <tr data-row-id="${esc(row.id)}" tabindex="0" role="button" aria-label="${esc(row.subject)}">
      <td class="col-check"><input type="checkbox" class="inbox-row-check" aria-label="انتخاب"></td>
      <td>${toP(i+1)}</td><td>${esc(row.sender)}</td><td>${esc(row.recipient)}</td>
      <td>${esc(row.subject)}</td><td>${esc(row.date)}</td>
      <td class="col-attach">${row.attach ? '<svg class="icon"><use href="#icon-attach"/></svg>' : ''}</td>
    </tr>`).join('');
  if (mobileCards) mobileCards.innerHTML = rows.map(row => `
    <div class="inbox-card" data-row-id="${esc(row.id)}" tabindex="0" role="button" aria-label="${esc(row.subject)}">
      <div class="inbox-card-top">
        <input type="checkbox" class="inbox-row-check inbox-card-check" aria-label="انتخاب">
        <span class="inbox-card-name">${esc(row.sender)}</span>
        <span class="inbox-card-recipient">به ${esc(row.recipient)}</span>
        <span class="inbox-card-date">${esc(row.date)}</span>
      </div>
      <div class="inbox-card-subject">
        <span class="inbox-card-subject-text">${esc(row.subject)}</span>
        ${row.attach ? '<svg class="icon inbox-card-attach"><use href="#icon-attach"/></svg>' : ''}
      </div>
    </div>`).join('');
  if (folderBtn) folderBtn.textContent = inboxFolderLabel(folder) + ' ▾';
  syncInboxToolbar();
  initInboxResizers();
}

function getSelectedInboxData() {
  const rows = inboxRows(S.inboxFolder);
  return qq('#inbox-view .inbox-row-check:checked').map(cb => {
    const row = cb.closest('[data-row-id]');
    const id = row?.dataset.rowId;
    return rows.find(r => r.id === id);
  }).filter(Boolean);
}

function syncInboxToolbar() {
  const isVisible = cb => (cb.offsetWidth > 0 || cb.offsetHeight > 0) && getComputedStyle(cb).display !== 'none';
  const allBoxes = qq('#inbox-view .inbox-row-check').filter(isVisible);
  const checkedBoxes = qq('#inbox-view .inbox-row-check:checked').filter(isVisible);
  const allSelected = allBoxes.length > 0 && checkedBoxes.length === allBoxes.length;
  qq('.inbox-select-all').forEach(cb => cb.checked = allSelected);
  qq('#inbox-tbody tr, .inbox-card').forEach(row => row.classList.toggle('is-selected', !!row.querySelector('.inbox-row-check:checked')));
}

function initInboxResizers() {
  const table = q('#inbox-table'); if (!table || table.dataset.resizeBound) return;
  table.dataset.resizeBound = '1';
  const cols = qq('colgroup col', table), heads = qq('thead th', table);
  heads.forEach((th, i) => {
    if (i === 0 || i === heads.length - 1 || th.querySelector('.inbox-resizer')) return;
    th.classList.add('is-resizable');
    const handle = document.createElement('span'); handle.className = 'inbox-resizer'; th.appendChild(handle);
    handle.addEventListener('pointerdown', e => {
      e.preventDefault();
      const cur = cols[i], nxt = cols[i+1]; if (!cur || !nxt) return;
      const x0 = e.clientX, cw = cur.getBoundingClientRect().width, nw = nxt.getBoundingClientRect().width;
      const onMove = ev => { const dx = x0 - ev.clientX; cur.style.width = Math.max(60,cw+dx)+'px'; nxt.style.width = Math.max(60,nw-dx)+'px'; };
      const onUp = () => { document.removeEventListener('pointermove',onMove); document.removeEventListener('pointerup',onUp); };
      document.addEventListener('pointermove',onMove); document.addEventListener('pointerup',onUp);
    });
  });
}

function showInboxHistory() {
  const selected = getSelectedInboxData();
  const anchor = q('[data-inbox-action="history"]'); if (!anchor) return;
  if (selected.length > 1) { pop.open(anchor, '', '<p style="font-size:12px;color:var(--c-text-2);text-align:center;padding:4px 0;margin:0">فقط یک نامه را انتخاب کنید</p>', 250); return; }
  const row = selected[0]; if (!row) return;
  pop.open(anchor, `سابقه: ${row.subject}`, `
    <div class="ui-history-timeline">
      <div class="ui-history-node"><span class="ui-history-dot"></span><div><b>ثبت اولیه</b><div>فرستنده: ${esc(row.sender)}</div></div></div>
      <div class="ui-history-node"><span class="ui-history-dot"></span><div><b>دبیرخانه</b><div>ثبت و شماره‌گذاری</div></div></div>
      <div class="ui-history-node"><span class="ui-history-dot"></span><div><b>ارجاع داخلی</b><div>ارسال به واحد مربوطه</div></div></div>
      <div class="ui-history-node"><span class="ui-history-dot"></span><div><b>وضعیت فعلی</b><div>${S.inboxFolder==='archive'?'آرشیو':'در گردش'}</div></div></div>
    </div>`, 252);
}

function showInboxRefer() {
  const row = getSelectedInboxData()[0]; if (!row) return;
  const anchor = q('[data-inbox-action="refer"]'); if (!anchor) return;
  const popEl = pop.open(anchor, `ارجاع: ${row.subject}`,
    STAFF_CONTACTS.map(([n,e]) => `<button class="ui-menu-row" type="button" data-refer-name="${esc(n)}"><span class="ui-menu-row-title">${esc(n)}</span><span class="ui-menu-row-sub">${esc(e)}</span></button>`).join(''), 160);
  popEl?.querySelectorAll('[data-refer-name]').forEach(btn => btn.addEventListener('click', e => {
    e.stopPropagation();
    const selected = getSelectedInboxData();
    const src = S.inboxFolder, store = inboxStore();
    store[src] = (store[src]||[]).filter(r => !selected.includes(r));
    (store.sent || (store.sent = [])).unshift(...selected.map(r => ({...r, id:`${r.id}-s${Date.now()}`, sender:'شما', recipient:btn.dataset.referName, subject:`ارجاع: ${r.subject}`})));
    renderInbox(src);
    showInboxTip('به پوشه ارسالی منتقل شد', btn);
    pop.close();
  }));
}

function moveInboxRows(target) {
  const selected = getSelectedInboxData(); if (!selected.length) return;
  const ids = new Set(selected.map(r => r.id)), store = inboxStore();
  store[S.inboxFolder] = (store[S.inboxFolder]||[]).filter(r => !ids.has(r.id));
  if (target === 'deleted' || target === 'archive')
    (store[target] || (store[target] = [])).unshift(...selected.map(r => ({...r, id:`${r.id}-${Date.now()}`})));
  renderInbox(S.inboxFolder);
  showInboxTip(target === 'deleted' ? 'به پوشه حذف شده‌ها منتقل شد.' : 'به آرشیو منتقل شد', q('[data-inbox-action="' + (target === 'deleted' ? 'delete' : 'archive') + '"]'));
}

// ─── PROJECT BOARD ────────────────────────────────────────────────────────────
