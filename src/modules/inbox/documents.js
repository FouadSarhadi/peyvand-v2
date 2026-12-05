S.documentRole = S.documentRole || 'manager';
S.documentLoans = S.documentLoans || {};
S.documentLocks = S.documentLocks || {};

function nextDocumentCode() {
  if (!S.documentSequence) {
    const codes = [];
    [INBOX_DATA, INBOX_VARIANT_DATA.dms].forEach(store => Object.values(store).forEach(rows => rows.forEach(row => {
      const match = String(row.subject || '').match(/^DMS-(\d+)/);
      if (match) codes.push(Number(match[1]));
    })));
    S.documentSequence = Math.max(0, ...codes);
  }
  S.documentSequence += 1;
  return `DMS-${String(S.documentSequence).padStart(3, '0')}`;
}

function ensureDocumentVersions(row) {
  if (!row.versions) row.versions = [{version:row.version || 1,title:row.subject,body:row.body,date:row.date,note:'نسخه اولیه',createdAt:row.date || nowTime()}];
  return row.versions;
}

function recordDocumentVersion(row, note) {
  ensureDocumentVersions(row);
  row.versions.push({version:row.version,title:row.subject,body:row.body,date:row.date,note:note || 'ویرایش سند',createdAt:nowTime()});
}

function openDocumentVersions(anchor, row) {
  if (!row) return;
  const versions = ensureDocumentVersions(row);
  pop.openCentered('نسخه‌های سند', `<div class="document-version-list">${versions.slice().reverse().map(version => `<article class="document-version-card"><div><strong>نسخه ${toP(version.version)}</strong><span>${esc(version.createdAt)}</span></div><h4>${esc(version.title)}</h4><p>${esc(version.note || 'بدون توضیح')}</p><details><summary>مشاهده متن و متادیتا</summary><pre>${esc(version.body)}</pre></details></article>`).join('')}</div>`, 440);
}

function openDocumentAccess(anchor, row) {
  if (!row) return;
  const matrix = row.accessMatrix || {manager:{view:true,download:true,refer:true,edit:true,delete:true},guest:{view:false,download:false,refer:false,edit:false,delete:false}};
  pvOpenFormDialog(anchor, 'مجوزهای سند', [
    {name:'activeRole',label:'نقش فعال برای نمایش مجوزها',type:'select',value:S.documentRole,options:[{value:'manager',label:'مدیر سند'},{value:'guest',label:'مهمان'}]},
    {name:'guestView',label:'مشاهده توسط مهمان',type:'select',value:matrix.guest?.view ? 'allow' : 'deny',options:[{value:'allow',label:'مجاز'},{value:'deny',label:'ممنوع'}]},
    {name:'guestDownload',label:'دانلود توسط مهمان',type:'select',value:matrix.guest?.download ? 'allow' : 'deny',options:[{value:'allow',label:'مجاز'},{value:'deny',label:'ممنوع'}]},
    {name:'guestRefer',label:'ارجاع توسط مهمان',type:'select',value:matrix.guest?.refer ? 'allow' : 'deny',options:[{value:'allow',label:'مجاز'},{value:'deny',label:'ممنوع'}]},
  ], data => {
    S.documentRole = data.activeRole;
    row.accessMatrix = {
      manager:{view:true,download:true,refer:true,edit:true,delete:true},
      guest:{view:data.guestView === 'allow',download:data.guestDownload === 'allow',refer:data.guestRefer === 'allow',edit:false,delete:false},
    };
    row.accessSummary = S.documentRole === 'guest' ? `مهمان: ${row.accessMatrix.guest.view ? 'مشاهده مجاز' : 'بدون مشاهده'}` : 'مدیر سند: دسترسی کامل';
    renderInbox(S.inboxFolder);
    pop.close();
  }, 280);
}

function toggleDocumentLock(anchor, row) {
  if (!row) return;
  const lock = S.documentLocks[row.id];
  if (lock) {
    if (lock.ownerRole !== S.documentRole) { inboxMoreMessage(anchor, 'این سند توسط کاربر دیگری قفل شده است.'); return; }
    delete S.documentLocks[row.id];
    row.lockStatus = '';
    renderInbox(S.inboxFolder);
    return;
  }
  S.documentLocks[row.id] = {ownerRole:S.documentRole,owner:'علی احمدی',since:nowTime()};
  row.lockStatus = 'locked';
  renderInbox(S.inboxFolder);
}

function openDocumentRetention(anchor, row) {
  if (!row) return;
  pvOpenFormDialog(anchor, 'نگهداری و توقف قانونی', [
    {name:'retentionUntil',label:'تاریخ پایان نگهداری',type:'text',value:row.retentionUntil || '۱۴۱۰/۰۱/۰۱',required:true},
    {name:'legalHold',label:'توقف قانونی',type:'select',value:String(!!row.legalHold),options:[{value:'false',label:'خیر'},{value:'true',label:'بله'}]},
    {name:'note',label:'دلیل یا یادداشت',type:'textarea',value:row.retentionNote || '',rows:2},
  ], data => {
    row.retentionUntil = data.retentionUntil.trim();
    row.legalHold = data.legalHold === 'true';
    row.retentionNote = data.note.trim();
    renderInbox(S.inboxFolder);
    pop.close();
  }, 280);
}

function canDocumentAction(row, action) {
  if (action === 'delete' && row.legalHold) return false;
  if (action === 'edit' && S.documentLocks[row.id] && S.documentLocks[row.id].ownerRole !== S.documentRole) return false;
  if (!row?.accessMatrix) return S.documentRole !== 'guest';
  return row.accessMatrix[S.documentRole || 'manager']?.[action] !== false;
}

function openDocumentLoan(anchor, row) {
  if (!row) return;
  const active = S.documentLoans[row.id];
  if (active?.status === 'active') {
    pop.open(anchor, 'امانت سند', `<p class="document-loan-note">این سند در امانت <b>${esc(active.borrower)}</b> است و تا ${esc(active.dueAt)} باید بازگردد.</p><button type="button" class="tb-btn tb-btn-primary" data-document-return="${row.id}">ثبت بازگشت</button>`, 300);
    return;
  }
  pvOpenFormDialog(anchor, 'امانت سند', [
    {name:'borrower',label:'امانت‌گیرنده',type:'text',value:'علی رضایی',required:true},
    {name:'dueAt',label:'موعد بازگشت',type:'text',value:'۱۴۰۴/۱۱/۳۰',required:true},
    {name:'note',label:'یادداشت',type:'textarea',value:'',rows:2},
  ], data => {
    if (S.documentLoans[row.id]?.status === 'active') return;
    S.documentLoans[row.id] = {borrower:data.borrower.trim(),dueAt:data.dueAt,note:data.note.trim(),status:'active',borrowedAt:nowTime(),history:[{label:'ثبت امانت',time:nowTime(),actor:data.borrower.trim()}]};
    row.loanStatus = 'active';
    renderInbox(S.inboxFolder);
    pop.close();
  }, 270);
}

function returnDocumentLoan(row) {
  const loan = S.documentLoans[row.id];
  if (!loan || loan.status !== 'active') return;
  loan.status = 'returned'; loan.returnedAt = nowTime();
  loan.history.push({label:'بازگشت سند',time:loan.returnedAt,actor:'امانت‌گیرنده'});
  row.loanStatus = 'returned';
  renderInbox(S.inboxFolder);
}

function openBatchDocumentRegistration(anchor) {
  pvOpenFormDialog(anchor, 'ثبت دسته‌ای اسناد', [
    {name:'rows',label:'هر خط: عنوان | نوع | دسترسی | ثبت‌کننده | توضیح',type:'textarea',rows:6,required:true,value:'گزارش فنی اول | گزارش | مشاهده | واحد فنی | بررسی اولیه\nنقشه اجرایی | نقشه | مشاهده و ارجاع | واحد فنی | نسخه اجرایی'},
  ], data => {
    const lines = data.rows.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
    const records = [];
    for (const line of lines) {
      const [title, type = 'نامه', access = 'مشاهده', owner = 'شما', note = 'ثبت دسته‌ای'] = line.split('|').map(value => value.trim());
      if (!title) continue;
      const code = nextDocumentCode();
      const row = {id:`dms-batch-${Date.now()}-${records.length}`,sender:owner,recipient:access,subject:`${code} · ${title}`,date:type,attach:true,version:1,body:`کد سند: ${code}\nطبقه‌بندی: ${type}\nسطح دسترسی: ${access}\nثبت‌کننده: ${owner}\n\n${note}`};
      ensureDocumentVersions(row);
      records.push(row);
    }
    if (!records.length) return;
    INBOX_VARIANT_DATA.dms.archive.unshift(...records);
    S.inboxFolder = 'archive';
    renderInbox('archive');
    buildSearchIndex();
    pop.close();
  }, 360);
}

function exportArchiveReport() {
  const rows = INBOX_VARIANT_DATA.dms.archive.map(row => ({
    code:String(row.subject || '').match(/^DMS-\d+/)?.[0] || '', title:row.subject, type:row.date,
    access:row.recipient, version:row.version || 1, loan:row.loanStatus || 'بدون امانت',
  }));
  pvDownloadCsv('archive-report.csv', rows, [
    {key:'code',label:'کد سند'}, {key:'title',label:'عنوان'}, {key:'type',label:'طبقه‌بندی'},
    {key:'access',label:'دسترسی'}, {key:'version',label:'نسخه'}, {key:'loan',label:'وضعیت امانت'},
  ]);
}
