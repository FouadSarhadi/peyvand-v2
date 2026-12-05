S.crmCustomers = [
  {
    id:'avin', name:'شرکت آوین', type:'سازمانی', representative:'علی رضایی', contact:'۰۲۱-۸۸۸۸۱۱۱۱', owner:'علی رضایی',
    opportunities:[{id:'opp-avin-1',title:'اتوماسیون اداری پیوند',stage:'negotiation',probability:50,status:'open',followUp:{date:'۱۴۰۴/۱۱/۱۵',owner:'علی رضایی',note:'جلسه معرفی محصول',overdue:false},lines:[{product:'اتوماسیون اداری',quantity:1,unitPrice:300,discount:0,lineTotal:300}],total:300,weighted:150}],
    contracts:[{id:'contract-avin-1',title:'قرارداد اتوماسیون اداری',value:300,guarantee:'یک سال پشتیبانی',status:'signed',payments:[{id:'pay-avin-1',amount:100,method:'واریز نقدی',status:'paid',dueDate:'۱۴۰۴/۱۱/۱۰'}]}],
    tickets:[{id:'ticket-avin-1',subject:'سوال درباره آموزش',priority:'مهم',status:'open',responses:[]}],
    activities:[{label:'ثبت مشتری',actor:'علی رضایی',time:'۱۴۰۴/۱۰/۱۰'},{label:'ارسال پیشنهاد قیمت',actor:'علی رضایی',time:'۱۴۰۴/۱۰/۱۵'}]
  },
  {
    id:'parsa', name:'شرکت پارس داده', type:'سازمانی', representative:'حسین محمدی', contact:'۰۲۱-۸۸۸۸۲۲۲۲', owner:'حسین محمدی',
    opportunities:[{id:'opp-parsa-1',title:'گردش‌کار و آرشیو',stage:'lead',probability:25,status:'open',followUp:{date:'۱۴۰۴/۱۱/۱۲',owner:'حسین محمدی',note:'تماس اولیه',overdue:false},lines:[{product:'آرشیو اسناد',quantity:1,unitPrice:180,discount:10,lineTotal:170}],total:170,weighted:43}],
    contracts:[], tickets:[{id:'ticket-parsa-1',subject:'درخواست جلسه معرفی',priority:'معمولی',status:'answered',responses:[{author:'پشتیبانی',note:'جلسه هماهنگ شد.',time:'۱۴۰۴/۱۰/۲۰'}]}],
    activities:[{label:'ثبت درخواست جلسه',actor:'حسین محمدی',time:'۱۴۰۴/۱۰/۲۰'}]
  }
];
S.crmSelectedCustomerId = 'avin';
S.crmSelectedOpportunityId = 'opp-avin-1';
S.crmPendingDuplicate = null;

function crmSelectedCustomer() { return S.crmCustomers.find(customer => customer.id === S.crmSelectedCustomerId) || S.crmCustomers[0]; }
function crmSelectedOpportunity(customer = crmSelectedCustomer()) {
  if (!customer.opportunities.length) {
    customer.opportunities.push({id:`opp-${customer.id}-1`,title:'فرصت فروش جدید',stage:'lead',probability:25,status:'open',lines:[],total:0,weighted:0,followUp:{date:'۱۴۰۴/۱۱/۲۰',owner:customer.owner,note:'',overdue:false}});
  }
  return customer.opportunities.find(opportunity => opportunity.id === S.crmSelectedOpportunityId) || customer.opportunities[0];
}
function crmContract(customer = crmSelectedCustomer()) { return customer.contracts[0]; }
function crmRecalculateOpportunity(opportunity) {
  opportunity.lines.forEach(line => { line.lineTotal = Math.max(0, Number(line.quantity) * Number(line.unitPrice) - Number(line.discount || 0)); });
  opportunity.total = opportunity.lines.reduce((sum, line) => sum + line.lineTotal, 0);
  opportunity.weighted = Math.round(opportunity.total * Number(opportunity.probability || 0) / 100);
  if (opportunity.status === 'signed') {
    const contract = crmContract();
    if (contract) contract.value = opportunity.total;
  }
}
function crmRemaining(customer = crmSelectedCustomer()) {
  const contract = crmContract(customer);
  if (!contract) return 0;
  return Math.max(0, contract.value - contract.payments.filter(payment => payment.status === 'paid').reduce((sum, payment) => sum + Number(payment.amount), 0));
}
function crmMetrics(customer = crmSelectedCustomer()) {
  return {
    weighted:customer.opportunities.reduce((sum, opportunity) => sum + opportunity.weighted, 0),
    signed:customer.contracts.reduce((sum, contract) => sum + (contract.status === 'signed' ? contract.value : 0), 0),
    remaining:crmRemaining(customer),
    tickets:customer.tickets.filter(ticket => ticket.status !== 'closed').length,
  };
}
function crmAddActivity(customer, label) { customer.activities.unshift({label,actor:'علی احمدی',time:nowTime()}); }

function openCustomerCreate(anchor) {
  pvOpenFormDialog(anchor, 'ثبت مشتری جدید', [
    {name:'name',label:'نام مشتری یا سازمان',type:'text',required:true},
    {name:'representative',label:'نماینده',type:'text',required:true},
    {name:'contact',label:'شماره تماس',type:'text',required:true},
    {name:'owner',label:'مسئول مشتری',type:'select',value:'علی رضایی',options:['علی رضایی','مریم حسینی','حسین محمدی']},
  ], data => {
    const name = normSearch(data.name), contact = normSearch(data.contact);
    const duplicate = S.crmCustomers.find(customer => normSearch(customer.name) === name || normSearch(customer.contact) === contact);
    if (duplicate) {
      S.crmPendingDuplicate = {data,duplicateId:duplicate.id};
      pop.open(anchor, 'مشتری تکراری', `<p class="customer-duplicate">مشتری «${esc(duplicate.name)}» با همین نام یا شماره تماس قبلاً ثبت شده است. برای حفظ یکپارچگی، رکورد را با مشتری موجود ادغام کنید.</p><button type="button" class="tb-btn tb-btn-primary" data-customer-merge="${duplicate.id}">ادغام با مشتری موجود</button>`, 300);
      return;
    }
    const id = `customer-${Date.now()}`;
    S.crmCustomers.push({id,name:data.name.trim(),type:'سازمانی',representative:data.representative.trim(),contact:data.contact.trim(),owner:data.owner,opportunities:[],contracts:[],tickets:[],activities:[{label:'ثبت مشتری جدید',actor:data.owner,time:nowTime()}]});
    S.crmSelectedCustomerId = id;
    S.crmSelectedOpportunityId = null;
    renderCustomerView();
    pop.close();
  }, 300);
}

function mergeCustomerDuplicate() {
  const pending = S.crmPendingDuplicate;
  if (!pending) return;
  const customer = S.crmCustomers.find(item => item.id === pending.duplicateId);
  if (customer) {
    crmAddActivity(customer, 'ادغام رکورد تکراری و به‌روزرسانی اطلاعات');
    S.crmSelectedCustomerId = customer.id;
    S.crmSelectedOpportunityId = customer.opportunities[0]?.id || null;
    S.crmPendingDuplicate = null;
    renderCustomerView();
    pop.close();
  }
}

function openCustomerFollowUp(anchor) {
  const customer = crmSelectedCustomer(), opportunity = crmSelectedOpportunity(customer);
  const followUp = opportunity.followUp || {date:'۱۴۰۴/۱۱/۲۰',owner:customer.owner,note:'',overdue:false};
  pvOpenFormDialog(anchor, 'پیگیری بعدی مشتری', [
    {name:'date',label:'تاریخ پیگیری',type:'text',value:followUp.date,required:true},
    {name:'owner',label:'مسئول پیگیری',type:'select',value:followUp.owner,options:[customer.owner,'علی احمدی','مریم حسینی','حسین محمدی']},
    {name:'note',label:'اقدام بعدی',type:'textarea',value:followUp.note,rows:2},
    {name:'overdue',label:'وضعیت',type:'select',value:String(!!followUp.overdue),options:[{value:'false',label:'برنامه‌ریزی‌شده'},{value:'true',label:'عقب‌افتاده'}]},
  ], data => {
    opportunity.followUp = {date:data.date.trim(),owner:data.owner,note:data.note.trim(),overdue:data.overdue === 'true'};
    crmAddActivity(customer, 'ثبت پیگیری بعدی');
    renderCustomerView();
    pop.close();
  }, 280);
}

function openCustomerLine(anchor) {
  const customer = crmSelectedCustomer(), opportunity = crmSelectedOpportunity(customer);
  pvOpenFormDialog(anchor, 'افزودن قلم به فرصت فروش', [
    {name:'product',label:'محصول یا خدمت',type:'text',required:true,value:'سرویس ابری'},
    {name:'quantity',label:'تعداد',type:'number',value:1,required:true},
    {name:'unitPrice',label:'قیمت واحد',type:'number',value:100,required:true},
    {name:'discount',label:'تخفیف',type:'number',value:0},
  ], data => {
    opportunity.lines.push({product:data.product.trim(),quantity:Number(data.quantity),unitPrice:Number(data.unitPrice),discount:Number(data.discount || 0),lineTotal:0});
    crmRecalculateOpportunity(opportunity);
    crmAddActivity(customer, 'افزودن قلم به فرصت فروش');
    renderCustomerView();
    pop.close();
  }, 280);
}

function openCustomerPayment(anchor) {
  const customer = crmSelectedCustomer(), contract = crmContract(customer);
  if (!contract) { pop.open(anchor, 'پرداخت', '<p class="customer-empty">ابتدا قرارداد را ثبت کنید.</p>', 240); return; }
  pvOpenFormDialog(anchor, 'ثبت پرداخت', [
    {name:'amount',label:'مبلغ پرداخت',type:'number',value:50,required:true},
    {name:'method',label:'روش پرداخت',type:'select',value:'واریز نقدی',options:['واریز نقدی','چک','اعتباری']},
    {name:'dueDate',label:'تاریخ',type:'text',value:'۱۴۰۴/۱۱/۲۰',required:true},
  ], data => {
    contract.payments.push({id:`pay-${Date.now()}`,amount:Number(data.amount),method:data.method,status:'paid',dueDate:data.dueDate});
    crmAddActivity(customer, 'ثبت پرداخت جدید');
    renderCustomerView();
    pop.close();
  }, 260);
}

function openCustomerTicket(anchor) {
  const customer = crmSelectedCustomer();
  pvOpenFormDialog(anchor, 'ثبت تیکت مشتری', [
    {name:'subject',label:'موضوع تیکت',type:'text',required:true},
    {name:'priority',label:'اولویت',type:'select',value:'مهم',options:['کم','معمولی','مهم','فوری']},
    {name:'description',label:'شرح',type:'textarea',rows:3,value:''},
  ], data => {
    customer.tickets.unshift({id:`ticket-${Date.now()}`,subject:data.subject.trim(),priority:data.priority,status:'open',description:data.description.trim(),responses:[]});
    crmAddActivity(customer, 'ثبت تیکت مشتری');
    renderCustomerView();
    pop.close();
  }, 280);
}

function respondCustomerTicket(ticket, anchor) {
  pvOpenFormDialog(anchor, 'پاسخ به تیکت', [{name:'note',label:'پاسخ پشتیبانی',type:'textarea',rows:3,required:true}], data => {
    ticket.responses.push({author:'پشتیبانی',note:data.note.trim(),time:nowTime()});
    ticket.status = 'answered';
    crmAddActivity(crmSelectedCustomer(), 'ثبت پاسخ تیکت');
    renderCustomerView();
    pop.close();
  }, 280);
}

function closeCustomerTicket(ticket) {
  ticket.status = 'closed';
  ticket.responses.push({author:'پشتیبانی',note:'تیکت بسته شد.',time:nowTime()});
  crmAddActivity(crmSelectedCustomer(), 'بستن تیکت');
  renderCustomerView();
}

function renderCustomerView() {
  const root = q('#customer-root');
  if (!root) return;
  const customer = crmSelectedCustomer(), opportunity = crmSelectedOpportunity(customer), contract = crmContract(customer), metrics = crmMetrics(customer);
  root.innerHTML = `<div class="customer-layout"><aside class="customer-list"><div class="customer-list-title">مشتریان</div>${S.crmCustomers.map(item => `<button type="button" class="customer-list-row ${item.id === customer.id ? 'active' : ''}" data-customer-select="${item.id}"><strong>${esc(item.name)}</strong><span>${esc(item.representative)}</span></button>`).join('')}</aside>
    <section class="customer-detail"><div class="customer-detail-head"><div><h2>${esc(customer.name)}</h2><p>${esc(customer.type)} · نماینده: ${esc(customer.representative)} · مالک: ${esc(customer.owner)}</p></div><div><button class="tb-btn tb-btn-ghost" data-customer-new>ثبت مشتری</button><button class="tb-btn tb-btn-ghost" data-customer-export>خروجی JSON</button></div></div>
      <div class="customer-metrics"><div><b>${toP(metrics.weighted)}</b><span>ارزش وزنی فرصت‌ها</span></div><div><b>${toP(metrics.signed)}</b><span>ارزش قراردادها</span></div><div><b>${toP(metrics.remaining)}</b><span>مانده پرداخت</span></div><div><b>${toP(metrics.tickets)}</b><span>تیکت باز</span></div></div>
      <div class="customer-follow-up"><div><strong>پیگیری بعدی</strong><span>${esc(opportunity.followUp?.date || '—')} · ${esc(opportunity.followUp?.owner || customer.owner)} · ${esc(opportunity.followUp?.note || 'بدون یادداشت')}</span></div><span class="customer-follow-up-state ${opportunity.followUp?.overdue ? 'overdue' : ''}">${opportunity.followUp?.overdue ? 'عقب‌افتاده' : 'برنامه‌ریزی‌شده'}</span><button class="tb-btn tb-btn-ghost" data-customer-follow-up>ویرایش پیگیری</button></div>
      <div class="customer-section"><div class="customer-section-head"><h3>فرصت فروش و اقلام</h3><button class="tb-btn tb-btn-primary" data-customer-add-line>افزودن قلم</button></div>
        <div class="customer-opportunity-controls"><select data-customer-opportunity aria-label="انتخاب فرصت">${customer.opportunities.map(item => `<option value="${item.id}" ${item.id === opportunity.id ? 'selected' : ''}>${esc(item.title)}</option>`).join('')}</select><select data-customer-stage aria-label="مرحله فرصت"><option value="lead" ${opportunity.stage === 'lead' ? 'selected' : ''}>سرنخ · ۲۵٪</option><option value="negotiation" ${opportunity.stage === 'negotiation' ? 'selected' : ''}>مذاکره · ۵۰٪</option><option value="contract" ${opportunity.stage === 'contract' ? 'selected' : ''}>قرارداد · ۱۰۰٪</option></select></div>
        <div class="customer-lines"><div class="customer-line customer-line-head"><span>محصول</span><span>تعداد</span><span>قیمت واحد</span><span>تخفیف</span><span>جمع</span></div>${opportunity.lines.map(line => `<div class="customer-line"><span>${esc(line.product)}</span><span>${toP(line.quantity)}</span><span>${toP(line.unitPrice)}</span><span>${toP(line.discount)}</span><strong>${toP(line.lineTotal)}</strong></div>`).join('')}</div>
        <div class="customer-totals"><span>جمع کل: <b>${toP(opportunity.total)}</b></span><span>ارزش وزنی: <b>${toP(opportunity.weighted)}</b></span></div></div>
      <div class="customer-section"><div class="customer-section-head"><h3>قرارداد و پرداخت‌ها</h3><button class="tb-btn tb-btn-ghost" data-customer-payment>ثبت پرداخت</button></div>${contract ? `<p class="customer-contract-note">${esc(contract.title)} · تضمین: ${esc(contract.guarantee)} · مانده: <b>${toP(crmRemaining(customer))}</b></p><div class="customer-payments">${contract.payments.map(payment => `<div><span>${toP(payment.amount)} · ${esc(payment.method)}</span><small>${esc(payment.dueDate)} · ${payment.status === 'paid' ? 'پرداخت‌شده' : 'در انتظار'}</small></div>`).join('')}</div>` : '<p class="customer-empty">قراردادی ثبت نشده است؛ مرحله فرصت را به قرارداد برسانید.</p>'}</div>
      <div class="customer-section"><div class="customer-section-head"><h3>تیکت‌های مشتری</h3><button class="tb-btn tb-btn-ghost" data-customer-ticket>ثبت تیکت</button></div>${customer.tickets.map(ticket => `<article class="customer-ticket"><div><strong>${esc(ticket.subject)}</strong><span>${esc(ticket.priority)} · ${ticket.status === 'closed' ? 'بسته' : ticket.status === 'answered' ? 'پاسخ داده‌شده' : 'باز'}</span></div><div class="customer-ticket-responses">${ticket.responses.map(response => `<p><b>${esc(response.author)}:</b> ${esc(response.note)} <small>${esc(response.time)}</small></p>`).join('')}</div><div class="customer-ticket-actions">${ticket.status !== 'closed' ? `<button class="tb-btn tb-btn-ghost" data-customer-respond-ticket="${ticket.id}">پاسخ</button><button class="tb-btn tb-btn-ghost" data-customer-close-ticket="${ticket.id}">بستن</button>` : ''}</div></article>`).join('')}</div>
      <div class="customer-section"><h3>سابقه فعالیت</h3><ol class="customer-activity">${customer.activities.map(activity => `<li><strong>${esc(activity.label)}</strong><small>${esc(activity.actor)} · ${esc(activity.time)}</small></li>`).join('')}</ol></div>
    </section></div>`;
}

function exportCustomer360() {
  const customer = crmSelectedCustomer();
  pvDownloadText(`${customer.id}-customer360.json`, JSON.stringify({...customer,metrics:crmMetrics(customer)}, null, 2), 'application/json;charset=utf-8');
}
