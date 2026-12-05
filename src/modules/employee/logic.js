S.employees = [
  {
    id:'EMP-1042', name:'علی رضایی', job:'کارشناس فنی', unit:'فنی', manager:'مدیر فنی', hireDate:'۱۴۰۲/۰۵/۱۰', baseSalary:80, benefits:12, deductions:8, leaveBalance:12,
    attendance:{month:'۱۴۰۴/۱۰',present:20,leaveDays:0,overtimeHours:0,remoteHours:0},
    previous:{net:80,overtimeHours:0,deductions:8},
    contract:{type:'تمام‌وقت',start:'۱۴۰۲/۰۵/۱۰',salary:80,schedule:'شنبه تا چهارشنبه'},
    loan:{principal:30,installments:6,paid:2,remaining:20,installment:5}, requests:[], payslip:null,
    activities:[{label:'ثبت قرارداد تمام‌وقت',actor:'منابع انسانی',time:'۱۴۰۲/۰۵/۱۰'}]
  },
  {
    id:'EMP-1043', name:'مریم حسینی', job:'کارشناس بازرگانی', unit:'بازرگانی', manager:'مدیر بازرگانی', hireDate:'۱۴۰۳/۰۲/۱۵', baseSalary:70, benefits:10, deductions:7, leaveBalance:18,
    attendance:{month:'۱۴۰۴/۱۰',present:21,leaveDays:1,overtimeHours:2,remoteHours:4},
    previous:{net:72,overtimeHours:1,deductions:7},
    contract:{type:'تمام‌وقت',start:'۱۴۰۳/۰۲/۱۵',salary:70,schedule:'شنبه تا چهارشنبه'},
    loan:{principal:0,installments:0,paid:0,remaining:0,installment:0}, requests:[], payslip:null,
    activities:[{label:'ثبت پرونده پرسنلی',actor:'منابع انسانی',time:'۱۴۰۳/۰۲/۱۵'}]
  }
];
S.selectedEmployeeId = 'EMP-1042';

function selectedEmployee() { return S.employees.find(employee => employee.id === S.selectedEmployeeId) || S.employees[0]; }
function employeePayslip(employee = selectedEmployee()) {
  const gross = employee.baseSalary + employee.benefits + employee.attendance.overtimeHours * 2;
  const deductions = employee.deductions + employee.attendance.leaveDays;
  const installment = employee.loan.remaining > 0 ? employee.loan.installment : 0;
  return { month:employee.attendance.month, gross, deductions, installment, net:gross - deductions - installment };
}
function employeeActivity(employee, label) { employee.activities.unshift({label,actor:'علی احمدی',time:nowTime()}); }
function employeeDeltaText(value) { return value > 0 ? `+${toP(value)}` : value < 0 ? `−${toP(Math.abs(value))}` : '۰'; }
function employeePayrollDelta(employee = selectedEmployee()) {
  const payslip = employeePayslip(employee), previous = employee.previous || {net:payslip.net,overtimeHours:employee.attendance.overtimeHours,deductions:payslip.deductions};
  const net = payslip.net - previous.net;
  const overtime = employee.attendance.overtimeHours - previous.overtimeHours;
  const deductions = payslip.deductions - previous.deductions;
  return {net,overtime,deductions,anomaly:Math.abs(overtime) >= 4 || Math.abs(net) >= 10};
}

function openEmployeeRequest(anchor) {
  const employee = selectedEmployee();
  pvOpenFormDialog(anchor, 'ثبت درخواست پرسنلی', [
    {name:'type',label:'نوع درخواست',type:'select',value:'leave',options:[{value:'leave',label:'مرخصی'},{value:'overtime',label:'اضافه‌کار'},{value:'remote',label:'دورکاری'},{value:'loan',label:'وام'}]},
    {name:'days',label:'روز مرخصی',type:'number',value:1},
    {name:'hours',label:'ساعت اضافه‌کار یا دورکاری',type:'number',value:0},
    {name:'amount',label:'مبلغ وام',type:'number',value:0},
    {name:'note',label:'شرح',type:'textarea',value:'',rows:2},
  ], data => {
    const request = {id:`request-${Date.now()}`,...data,status:'pending',createdAt:nowTime()};
    employee.requests.unshift(request);
    employeeActivity(employee, `ثبت درخواست ${data.type} در انتظار تایید`);
    renderEmployeeView();
    pop.close();
  }, 280);
}

function approveEmployeeRequest(requestId) {
  const employee = selectedEmployee(), request = employee.requests.find(item => item.id === requestId);
  if (!request || request.status === 'approved') return;
  if (request.type === 'leave') {
    const days = Math.max(0, Number(request.days) || 0);
    if (days > employee.leaveBalance) {
      request.status = 'rejected';
      request.reviewNote = 'مانده مرخصی کافی نیست';
      employeeActivity(employee, 'رد درخواست مرخصی به دلیل نبود مانده');
      renderEmployeeView();
      return;
    }
    employee.attendance.leaveDays += days;
    employee.leaveBalance = Math.max(0, employee.leaveBalance - days);
  } else if (request.type === 'overtime') employee.attendance.overtimeHours += Math.max(0, Number(request.hours) || 0);
  else if (request.type === 'remote') employee.attendance.remoteHours += Math.max(0, Number(request.hours) || 0);
  else if (request.type === 'loan') {
    const amount = Math.max(0, Number(request.amount) || 0);
    employee.loan.principal += amount; employee.loan.remaining += amount;
    if (!employee.loan.installment) employee.loan.installment = 5;
    if (!employee.loan.installments) employee.loan.installments = Math.ceil(employee.loan.remaining / employee.loan.installment);
  }
  request.status = 'approved';
  employeeActivity(employee, `تایید درخواست ${request.type}`);
  renderEmployeeView();
}

function generateEmployeePayslip() {
  const employee = selectedEmployee();
  employee.payslip = employeePayslip(employee);
  employeeActivity(employee, 'صدور فیش حقوقی');
  renderEmployeeView();
}

function registerLoanPayment() {
  const employee = selectedEmployee(), loan = employee.loan;
  if (loan.remaining <= 0) return;
  const amount = Math.min(loan.remaining, loan.installment || loan.remaining);
  loan.remaining -= amount; loan.paid += 1;
  employeeActivity(employee, `پرداخت قسط وام: ${amount}`);
  renderEmployeeView();
}

function employeeWorktimeCalendar(employee) {
  return `<div class="employee-calendar">${Array.from({length:30}, (_, index) => {
    const day = index + 1;
    const status = day <= employee.attendance.leaveDays ? 'leave' : day % 7 === 0 ? 'weekend' : 'present';
    return `<span class="employee-day employee-day-${status}" title="روز ${toP(day)}">${toP(day)}</span>`;
  }).join('')}</div>`;
}

function renderEmployeeView() {
  const root = q('#employee-root');
  if (!root) return;
  const employee = selectedEmployee(), payslip = employee.payslip || employeePayslip(employee), loan = employee.loan, delta = employeePayrollDelta(employee), issued = !!employee.payslip;
  root.innerHTML = `<div class="employee-layout"><aside class="employee-list"><div class="employee-list-title">کارکنان</div>${S.employees.map(item => `<button type="button" class="employee-list-row ${item.id === employee.id ? 'active' : ''}" data-employee-select="${item.id}"><strong>${esc(item.name)}</strong><span>${esc(item.job)}</span></button>`).join('')}</aside>
    <section class="employee-detail"><div class="employee-detail-head"><div><h2>${esc(employee.name)}</h2><p>${esc(employee.id)} · ${esc(employee.job)} · واحد ${esc(employee.unit)}</p></div><button class="tb-btn tb-btn-ghost" data-employee-export>خروجی CSV</button></div>
      <div class="employee-metrics"><div><b>${toP(employee.leaveBalance)}</b><span>مانده مرخصی (روز)</span></div><div><b>${toP(employee.attendance.present)}</b><span>روز حضور</span></div><div><b>${toP(payslip.net)}</b><span>خالص حقوق</span></div><div><b>${toP(loan.remaining)}</b><span>مانده وام</span></div></div>
      <div class="employee-section"><div class="employee-section-head"><h3>کارکرد و درخواست‌ها</h3><button class="tb-btn tb-btn-primary" data-employee-request>ثبت درخواست</button></div><div class="employee-worktime"><span>حضور: ${toP(employee.attendance.present)} روز</span><span>مرخصی: ${toP(employee.attendance.leaveDays)} روز</span><span>اضافه‌کار: ${toP(employee.attendance.overtimeHours)} ساعت</span><span>دورکاری: ${toP(employee.attendance.remoteHours)} ساعت</span></div>${employeeWorktimeCalendar(employee)}<div class="employee-requests">${employee.requests.map(request => `<article><span>${esc(request.type)} · ${request.status === 'approved' ? 'تایید‌شده' : request.status === 'rejected' ? 'رد‌شده' : 'در انتظار تایید'} · ${esc(request.createdAt)}${request.reviewNote ? ` · ${esc(request.reviewNote)}` : ''}</span>${request.status === 'pending' ? `<button class="tb-btn tb-btn-ghost" data-employee-approve-request="${request.id}">تایید درخواست</button>` : ''}</article>`).join('')}</div></div>
      <div class="employee-section"><div class="employee-section-head"><h3>${issued ? 'فیش حقوقی صادره' : 'پیش‌نویس فیش حقوقی'} ${esc(employee.attendance.month)}</h3><button class="tb-btn tb-btn-primary" data-employee-generate>صدور فیش</button></div><div class="employee-payslip"><div><span>حقوق پایه</span><b>${toP(employee.baseSalary)}</b></div><div><span>مزایا</span><b>${toP(employee.benefits)}</b></div><div><span>اضافه‌کار</span><b>${toP(employee.attendance.overtimeHours * 2)}</b></div><div><span>جمع ناخالص</span><b>${toP(payslip.gross)}</b></div><div><span>کسورات</span><b>${toP(payslip.deductions)}</b></div><div><span>قسط وام</span><b>${toP(payslip.installment)}</b></div><div class="employee-net"><span>خالص پرداخت</span><b>${toP(payslip.net)}</b></div></div></div>
      <div class="employee-delta ${delta.anomaly ? 'anomaly' : ''}"><span>تفاوت با ماه قبل: خالص ${employeeDeltaText(delta.net)} · اضافه‌کار ${employeeDeltaText(delta.overtime)} · کسورات ${employeeDeltaText(delta.deductions)}</span>${delta.anomaly ? '<b>نیازمند بررسی تفاوت غیرعادی</b>' : '<small>بدون اختلاف غیرعادی</small>'}</div>
      <div class="employee-section"><div class="employee-section-head"><h3>دفتر وام و اقساط</h3><button class="tb-btn tb-btn-ghost" data-employee-loan-payment ${loan.remaining <= 0 ? 'disabled' : ''}>ثبت پرداخت قسط</button></div><div class="employee-loan"><span>اصل وام: <b>${toP(loan.principal)}</b></span><span>اقساط پرداخت‌شده: <b>${toP(loan.paid)}</b></span><span>مانده: <b>${toP(loan.remaining)}</b></span></div></div>
      <div class="employee-section"><h3>سوابق و رویدادها</h3><ol class="employee-activity">${employee.activities.map(activity => `<li><strong>${esc(activity.label)}</strong><small>${esc(activity.actor)} · ${esc(activity.time)}</small></li>`).join('')}</ol></div>
    </section></div>`;
}

function exportEmployeePayroll() {
  const employee = selectedEmployee(), payslip = employee.payslip || employeePayslip(employee);
  pvDownloadCsv(`${employee.id}-payroll.csv`, [{
    id:employee.id, name:employee.name, month:payslip.month, leaveBalance:employee.leaveBalance,
    present:employee.attendance.present, leaveDays:employee.attendance.leaveDays,
    overtime:employee.attendance.overtimeHours, gross:payslip.gross,
    deductions:payslip.deductions, installment:payslip.installment, net:payslip.net,
    loanRemaining:employee.loan.remaining,
  }], [
    {key:'id',label:'کد پرسنلی'}, {key:'name',label:'نام'}, {key:'month',label:'ماه'},
    {key:'leaveBalance',label:'مانده مرخصی'}, {key:'present',label:'حضور'}, {key:'leaveDays',label:'مرخصی'},
    {key:'overtime',label:'اضافه‌کار'}, {key:'gross',label:'ناخالص'}, {key:'deductions',label:'کسورات'},
    {key:'installment',label:'قسط'}, {key:'net',label:'خالص'}, {key:'loanRemaining',label:'مانده وام'},
  ]);
}
