S.meetings = [
  {
    id:'meeting-1', subject:'جلسه بررسی عملکرد فصل', category:'مدیریتی', time:'۱۴۰۴/۱۱/۰۵ · ۱۰:۰۰', location:'سالن جلسات مرکزی', organizer:'دبیر جلسه', status:'scheduled', related:'پروژه اتوماسیون',
    agenda:[{order:1,topic:'بررسی عملکرد فصل',presenter:'مدیر فنی',duration:'۳۰ دقیقه'},{order:2,topic:'تعیین اقدام‌های بعدی',presenter:'مدیریت',duration:'۲۰ دقیقه'}],
    participants:[{name:'علی احمدی',role:'attendee',response:'accepted',attendance:'present'},{name:'مریم حسینی',role:'attendee',response:'accepted',attendance:'absent'},{name:'سارا کریمی',role:'attendee',response:'pending',attendance:'pending'},{name:'شرکت مهمان',role:'informed',response:'accepted',attendance:'not-required'}],
    notifications:[{type:'دعوت‌نامه',recipients:'مدعوین',status:'sent',time:'۱۴۰۴/۱۰/۲۵'}],
    minutes:{notes:'',finalized:false,approvals:[]},
    decisions:[{id:'decision-1',text:'ارسال گزارش عملکرد و تعیین مسئول ریسک',state:'proposed',agendaItem:'تعیین اقدام‌های بعدی',dueDate:'۱۴۰۴/۱۱/۱۰',assignees:[{name:'علی احمدی',done:false,due:'۱۴۰۴/۱۱/۰۸'},{name:'مریم حسینی',done:false,due:'۱۴۰۴/۱۱/۱۰'}]}],
    history:[{label:'ثبت جلسه و ارسال دعوت‌نامه',actor:'دبیر جلسه',time:'۱۴۰۴/۱۰/۲۵'}]
  },
  {
    id:'meeting-2', subject:'جلسه هماهنگی بودجه', category:'مالی', time:'۱۴۰۴/۱۱/۱۲ · ۱۳:۳۰', location:'اتاق کنفرانس', organizer:'دبیر جلسه', status:'scheduled', related:'بودجه سالانه',
    agenda:[{order:1,topic:'بررسی بودجه مصرفی',presenter:'مدیر مالی',duration:'۴۵ دقیقه'}],
    participants:[{name:'حسین محمدی',role:'attendee',response:'accepted',attendance:'pending'},{name:'مدیر مالی',role:'informed',response:'accepted',attendance:'not-required'}],
    notifications:[], minutes:{notes:'',finalized:false,approvals:[]}, decisions:[], history:[{label:'ثبت جلسه بودجه',actor:'دبیر جلسه',time:'۱۴۰۴/۱۰/۲۸'}]
  }
];
S.selectedMeetingId = 'meeting-1';

function selectedMeeting() { return S.meetings.find(meeting => meeting.id === S.selectedMeetingId) || S.meetings[0]; }
function meetingMetrics(meeting) {
  const attendees = meeting.participants.filter(participant => participant.role === 'attendee');
  const present = attendees.filter(participant => participant.attendance === 'present').length;
  const informed = meeting.participants.filter(participant => participant.role === 'informed').length;
  const totalAssignments = meeting.decisions.reduce((sum, decision) => sum + decision.assignees.length, 0);
  const doneAssignments = meeting.decisions.reduce((sum, decision) => sum + decision.assignees.filter(assignee => assignee.done).length, 0);
  return {present,attendees:attendees.length,informed,approval:meeting.minutes.finalized ? 'نهایی' : 'در حال تهیه',totalAssignments,doneAssignments};
}
function meetingDecisionProgress(decision) {
  const total = decision.assignees.length;
  return total ? Math.round(decision.assignees.filter(assignee => assignee.done).length / total * 100) : 0;
}
function meetingHistory(meeting, label) { meeting.history.unshift({label,actor:'علی احمدی',time:nowTime()}); }

function openMeetingNotification(anchor) {
  const meeting = selectedMeeting();
  pvOpenFormDialog(anchor, 'اطلاع‌رسانی جلسه', [
    {name:'type',label:'نوع اطلاع‌رسانی',type:'select',value:'یادآوری',options:['دعوت‌نامه','یادآوری','تغییر زمان','لغو جلسه']},
    {name:'recipients',label:'گیرندگان',type:'text',value:'مدعوین',required:true},
    {name:'note',label:'متن پیام',type:'textarea',value:'زمان و محل جلسه را یادآوری می‌کنیم.',rows:2},
  ], data => {
    meeting.notifications.unshift({type:data.type,recipients:data.recipients,status:'sent',time:nowTime(),note:data.note});
    meetingHistory(meeting, `ارسال ${data.type}`);
    renderMeetingView();
    pop.close();
  }, 280);
}

function openMinutesEditor(anchor) {
  const meeting = selectedMeeting();
  if (meeting.minutes.finalized) { pop.open(anchor, 'صورتجلسه نهایی', '<p class="meeting-empty">صورتجلسه نهایی است؛ برای ویرایش باید نسخه جدید ایجاد شود.</p>', 280); return; }
  pvOpenFormDialog(anchor, 'ویرایش صورتجلسه', [{name:'notes',label:'متن صورتجلسه',type:'textarea',value:meeting.minutes.notes,rows:6,required:true}], data => {
    meeting.minutes.notes = data.notes.trim();
    meeting.minutes.approvals = [];
    meetingHistory(meeting, 'ویرایش صورتجلسه و باطل شدن تاییدیه‌های قبلی');
    renderMeetingView();
    pop.close();
  }, 360);
}

function approveMeetingMinutes() {
  const meeting = selectedMeeting();
  if (meeting.minutes.finalized) return;
  const participant = meeting.participants.find(item => item.role === 'attendee');
  if (!participant) return;
  if (!meeting.minutes.approvals.some(approval => approval.person === participant.name)) meeting.minutes.approvals.push({person:participant.name,time:nowTime()});
  meetingHistory(meeting, `تایید صورتجلسه توسط ${participant.name}`);
  renderMeetingView();
}

function finalizeMeetingMinutes(anchor) {
  const meeting = selectedMeeting();
  if (!meeting.minutes.notes.trim()) { pop.open(anchor, 'صورتجلسه', '<p class="meeting-empty">ابتدا متن صورتجلسه را ثبت کنید.</p>', 250); return; }
  if (!meeting.minutes.approvals.length) { pop.open(anchor, 'صورتجلسه', '<p class="meeting-empty">حداقل یک تاییدیه شرکت‌کننده لازم است.</p>', 250); return; }
  meeting.minutes.finalized = true;
  meetingHistory(meeting, 'نهایی شدن صورتجلسه');
  renderMeetingView();
}

function openMeetingDecision(anchor) {
  pvOpenFormDialog(anchor, 'ثبت مصوبه جلسه', [
    {name:'text',label:'متن مصوبه',type:'textarea',value:'',rows:2,required:true},
    {name:'assignees',label:'مجریان (با ، جدا کنید)',type:'text',value:'علی احمدی، مریم حسینی',required:true},
    {name:'dueDate',label:'مهلت',type:'text',value:'۱۴۰۴/۱۱/۲۰',required:true},
    {name:'agendaItem',label:'منشأ در دستور جلسه',type:'select',value:selectedMeeting().agenda[0]?.topic,options:selectedMeeting().agenda.map(item => item.topic)},
    {name:'state',label:'وضعیت تصمیم',type:'select',value:'proposed',options:[{value:'proposed',label:'پیشنهادی'},{value:'final',label:'نهایی'},{value:'rejected',label:'رد‌شده'}]},
  ], data => {
    const meeting = selectedMeeting();
    const assignees = data.assignees.split('،').map(name => name.trim()).filter(Boolean).map(name => ({name,done:false,due:data.dueDate}));
    meeting.decisions.push({id:`decision-${Date.now()}`,text:data.text.trim(),state:data.state,agendaItem:data.agendaItem,dueDate:data.dueDate,assignees});
    meetingHistory(meeting, 'ثبت مصوبه جدید');
    renderMeetingView();
    pop.close();
  }, 300);
}

function createNextMeetingOccurrence(anchor) {
  const meeting = selectedMeeting();
  pvOpenFormDialog(anchor, 'ایجاد نوبت بعدی جلسه', [
    {name:'time',label:'زمان نوبت بعدی',type:'text',value:'۱۴۰۴/۱۱/۱۹ · ۱۰:۰۰',required:true},
    {name:'repeat',label:'تکرار',type:'select',value:'weekly',options:[{value:'none',label:'بدون تکرار'},{value:'weekly',label:'هفتگی'},{value:'monthly',label:'ماهانه'}]},
  ], data => {
    const next = typeof structuredClone === 'function' ? structuredClone(meeting) : JSON.parse(JSON.stringify(meeting));
    next.id = `meeting-${Date.now()}`;
    next.subject = `${meeting.subject} · نوبت بعدی`;
    next.time = data.time.trim();
    next.repeat = data.repeat;
    next.status = 'scheduled';
    next.participants = next.participants.map(participant => ({...participant,attendance:participant.role === 'informed' ? 'not-required' : 'pending'}));
    next.notifications = [];
    next.minutes = {notes:'',finalized:false,approvals:[]};
    next.decisions = [];
    next.history = [{label:`ایجاد نوبت بعدی از ${meeting.subject}`,actor:'دبیر جلسه',time:nowTime()}];
    S.meetings.push(next);
    S.selectedMeetingId = next.id;
    renderMeetingView();
    pop.close();
  }, 280);
}

function cancelSelectedMeeting() {
  const meeting = selectedMeeting();
  meeting.status = 'cancelled';
  meeting.notifications.unshift({type:'لغو جلسه',recipients:'مدعوین و مطلعین',status:'sent',time:nowTime()});
  meetingHistory(meeting, 'لغو جلسه و اطلاع‌رسانی به اعضا');
  renderMeetingView();
}

function renderMeetingView() {
  const root = q('#meeting-root');
  if (!root) return;
  const meeting = selectedMeeting(), metrics = meetingMetrics(meeting);
  root.innerHTML = `<div class="meeting-layout"><aside class="meeting-list"><div class="meeting-list-title">جلسات</div>${S.meetings.map(item => `<button type="button" class="meeting-list-row ${item.id === meeting.id ? 'active' : ''}" data-meeting-select="${item.id}"><strong>${esc(item.subject)}</strong><span>${esc(item.time)}</span></button>`).join('')}</aside>
    <section class="meeting-detail"><div class="meeting-detail-head"><div><h2>${esc(meeting.subject)}</h2><p>${esc(meeting.category)} · ${esc(meeting.time)} · ${esc(meeting.location)}</p></div><span class="meeting-state meeting-state-${meeting.status}">${meeting.status === 'cancelled' ? 'لغوشده' : 'برنامه‌ریزی‌شده'}</span></div>
      <div class="meeting-metrics"><div><b>${toP(metrics.present)}/${toP(metrics.attendees)}</b><span>حاضرین</span></div><div><b>${toP(metrics.informed)}</b><span>مطلعین</span></div><div><b>${metrics.approval}</b><span>وضعیت صورتجلسه</span></div><div><b>${toP(metrics.doneAssignments)}/${toP(metrics.totalAssignments)}</b><span>اقدام‌های انجام‌شده</span></div></div>
      <div class="meeting-section"><div class="meeting-section-head"><h3>دستور جلسه و اطلاع‌رسانی</h3><div><button class="tb-btn tb-btn-ghost" data-meeting-notify>اطلاع‌رسانی</button><button class="tb-btn tb-btn-ghost" data-meeting-repeat>نوبت بعدی</button><button class="tb-btn tb-btn-ghost" data-meeting-cancel ${meeting.status === 'cancelled' ? 'disabled' : ''}>لغو جلسه</button></div></div><div class="meeting-agenda">${meeting.agenda.map(item => `<div><b>${toP(item.order)}. ${esc(item.topic)}</b><span>${esc(item.presenter)} · ${esc(item.duration)}</span></div>`).join('')}</div><div class="meeting-notifications">${meeting.notifications.map(notification => `<span>${esc(notification.type)} · ${esc(notification.recipients)} · ${notification.status === 'sent' ? 'ارسال‌شده' : 'در انتظار'}</span>`).join('')}</div></div>
      <div class="meeting-section"><h3>مدعوین و مطلعین</h3><div class="meeting-participants">${meeting.participants.map(participant => `<div><strong>${esc(participant.name)}</strong><span>${participant.role === 'informed' ? 'مطلع' : 'مدعو'} · ${participant.response === 'accepted' ? 'پذیرفته' : 'در انتظار پاسخ'}</span>${participant.role === 'attendee' ? `<select data-meeting-attendance="${esc(participant.name)}" aria-label="حضور ${esc(participant.name)}"><option value="pending" ${participant.attendance === 'pending' ? 'selected' : ''}>نامشخص</option><option value="present" ${participant.attendance === 'present' ? 'selected' : ''}>حاضر</option><option value="absent" ${participant.attendance === 'absent' ? 'selected' : ''}>غایب</option></select>` : '<small>بدون نیاز به حضور</small>'}</div>`).join('')}</div></div>
      <div class="meeting-section"><div class="meeting-section-head"><h3>صورتجلسه و تاییدیه‌ها</h3><span>${meeting.minutes.finalized ? 'نهایی و فقط خواندنی' : `${toP(meeting.minutes.approvals.length)} تاییدیه`}</span></div><p class="meeting-minutes-preview">${esc(meeting.minutes.notes || 'متن صورتجلسه هنوز ثبت نشده است.')}</p><div class="meeting-actions"><button class="tb-btn tb-btn-ghost" data-meeting-edit-minutes ${meeting.minutes.finalized ? 'disabled' : ''}>ویرایش صورتجلسه</button><button class="tb-btn tb-btn-ghost" data-meeting-approve ${meeting.minutes.finalized ? 'disabled' : ''}>تایید من</button><button class="tb-btn tb-btn-primary" data-meeting-finalize ${meeting.minutes.finalized ? 'disabled' : ''}>نهایی کردن</button></div></div>
      <div class="meeting-section"><div class="meeting-section-head"><h3>مصوبات و مجریان</h3><button class="tb-btn tb-btn-primary" data-meeting-add-decision>ثبت مصوبه</button></div>${meeting.decisions.map(decision => { const progress = meetingDecisionProgress(decision); return `<article class="meeting-decision"><div><strong>${esc(decision.text)}</strong><span>مهلت: ${esc(decision.dueDate)}</span></div><div class="meeting-decision-log"><span>منشأ: ${esc(decision.agendaItem || 'دستور جلسه')}</span><select data-meeting-decision-state="${decision.id}" aria-label="وضعیت تصمیم"><option value="proposed" ${decision.state === 'proposed' ? 'selected' : ''}>پیشنهادی</option><option value="final" ${decision.state === 'final' ? 'selected' : ''}>نهایی</option><option value="rejected" ${decision.state === 'rejected' ? 'selected' : ''}>رد‌شده</option></select></div><div class="meeting-decision-progress"><span>${toP(progress)}٪</span><div><i style="width:${progress}%"></i></div></div><div class="meeting-assignees">${decision.assignees.map(assignee => `<button type="button" class="meeting-assignee ${assignee.done ? 'done' : ''}" data-meeting-toggle-assignee="${decision.id}" data-meeting-person="${esc(assignee.name)}">${assignee.done ? '✓' : '○'} ${esc(assignee.name)}<small>${esc(assignee.due)}</small></button>`).join('')}</div></article>`; }).join('')}</div>
      <div class="meeting-section"><h3>سابقه جلسه</h3><ol class="meeting-history">${meeting.history.map(event => `<li><strong>${esc(event.label)}</strong><small>${esc(event.actor)} · ${esc(event.time)}</small></li>`).join('')}</ol></div>
    </section></div>`;
}

function exportMeetingReport() {
  const meeting = selectedMeeting();
  const rows = meeting.decisions.map(decision => ({meeting:meeting.subject,decision:decision.text,due:decision.dueDate,progress:meetingDecisionProgress(decision),status:meeting.status}));
  pvDownloadCsv(`${meeting.id}-report.csv`, rows, [
    {key:'meeting',label:'جلسه'}, {key:'decision',label:'مصوبه'}, {key:'due',label:'مهلت'},
    {key:'progress',label:'درصد پیشرفت'}, {key:'status',label:'وضعیت جلسه'},
  ]);
}
