S.activeChat = 'tech';
const CHAT_THREADS = {
  tech: {name:'تیم فنی',avatar:'ت‌ف',note:'نسخه جدید آپلود شد',locked:false,step:0,messages:[
    {type:'received',text:'سلام، بچه‌ها نسخه جدید آماده است؟',time:'۱۰:۱۵'},
    {type:'sent',text:'بله، در حال آپلود روی سرور تست هستیم.',time:'۱۰:۱۷'},
    {type:'received',text:'عالی، خسته نباشید.',time:'۱۰:۱۸'},
  ]},
  management: {name:'مدیریت',avatar:'م',note:'جلسه فردا ساعت ۱۰',locked:false,step:0,messages:[
    {type:'received',text:'گزارش نهایی وضعیت پروژه را تا پایان امروز می‌خواهم.',time:'۰۹:۴۰'},
    {type:'sent',text:'در حال آماده‌سازی است و ارسال می‌شود.',time:'۰۹:۴۲'},
  ]},
};

function configureChatVariant() {
  const dataSet = PV_MODULE_META['messenger-view'].options?.dataSet;
  if (dataSet === 'hr') {
    CHAT_THREADS.hr = {name:'منابع انسانی',avatar:'م',note:'پرونده و درخواست‌های کارکنان',locked:false,step:0,messages:[
      {type:'received',text:'مدارک استخدام و قرارداد برای بررسی ارسال شد.',time:'۱۰:۰۵'},
      {type:'sent',text:'پرونده کامل شد و قرارداد برای تایید نهایی ارسال می‌شود.',time:'۱۰:۰۷'},
    ]};
    CHAT_THREADS.payroll = {name:'حقوق و دستمزد',avatar:'ح',note:'کارکرد و تسویه',locked:false,step:0,messages:[
      {type:'received',text:'محاسبه کارکرد و تسویه این ماه انجام شد.',time:'۱۰:۱۵'},
      {type:'sent',text:'حقوق، مزایا و موارد مرتبط با قرارداد ثبت شد.',time:'۱۰:۱۷'},
    ]};
    const sidebar = q('#chat-sidebar');
    if (sidebar) sidebar.innerHTML = `
      <div class="chat-contact active" data-thread="hr" role="button" tabindex="0"><div class="chat-avatar"></div><div class="chat-contact-info"><div class="chat-contact-name">منابع انسانی</div><div class="chat-contact-last">پرونده و درخواست‌های کارکنان</div></div></div>
      <div class="chat-contact" data-thread="payroll" role="button" tabindex="0"><div class="chat-avatar"></div><div class="chat-contact-info"><div class="chat-contact-name">حقوق و دستمزد</div><div class="chat-contact-last">کارکرد و تسویه</div></div></div>`;
    return;
  }
  if (dataSet === 'meeting') {
    CHAT_THREADS.agenda = {name:'دستور جلسه',avatar:'ج',note:'بررسی دستور و مدعوین',locked:false,step:0,messages:[
      {type:'received',text:'دستور جلسه شامل بررسی عملکرد فصل و تعیین اقدام‌های بعدی است.',time:'۰۹:۱۰'},
      {type:'sent',text:'زمان جلسه و محل برگزاری را تأیید می‌کنم و دستور را ارسال می‌کنم.',time:'۰۹:۱۲'},
    ]};
    CHAT_THREADS.invitees = {name:'مدعوین',avatar:'م',note:'یادآوری و حضور',locked:false,step:0,messages:[
      {type:'received',text:'دعوت‌نامه برای همه مدعوین ارسال شد. لطفاً حضور خود را اعلام کنید.',time:'۰۹:۲۰'},
      {type:'sent',text:'حضورم را تأیید می‌کنم و اسناد مرتبط را بررسی می‌کنم.',time:'۰۹:۲۲'},
    ]};
    const sidebar = q('#chat-sidebar');
    if (sidebar) sidebar.innerHTML = `
      <div class="chat-contact active" data-thread="agenda" role="button" tabindex="0"><div class="chat-avatar"></div><div class="chat-contact-info"><div class="chat-contact-name">دستور جلسه</div><div class="chat-contact-last">بررسی دستور و مدعوین</div></div></div>
      <div class="chat-contact" data-thread="invitees" role="button" tabindex="0"><div class="chat-avatar"></div><div class="chat-contact-info"><div class="chat-contact-name">مدعوین</div><div class="chat-contact-last">یادآوری و حضور</div></div></div>`;
    return;
  }
  if (dataSet !== 'crm') return;
  CHAT_THREADS.crm = {name:'مشتری آوین',avatar:'آ',note:'در حال بررسی پیشنهاد همکاری',locked:false,step:0,messages:[
    {type:'received',text:'سلام، برای بررسی پیشنهاد شما وقت داریم.',time:'۱۱:۱۰'},
    {type:'sent',text:'پیشنهاد همکاری و جلسه معرفی محصول را ارسال می‌کنم.',time:'۱۱:۱۲'},
    {type:'received',text:'لطفاً زمان جلسه را مشخص کنید.',time:'۱۱:۱۴'},
  ]};
  CHAT_THREADS.sales = {name:'تیم فروش',avatar:'ف',note:'پیگیری پیشنهاد قیمت',locked:false,step:0,messages:[
    {type:'received',text:'پیگیری پیشنهاد قیمت مشتری آوین انجام شد؟',time:'۱۱:۲۰'},
    {type:'sent',text:'بله، نسخه اصلاح‌شده ارسال شد و در مرحله مذاکره است.',time:'۱۱:۲۲'},
  ]};
  const sidebar = q('#chat-sidebar');
  if (sidebar) sidebar.innerHTML = `
    <div class="chat-contact active" data-thread="crm" role="button" tabindex="0"><div class="chat-avatar"></div><div class="chat-contact-info"><div class="chat-contact-name">مشتری آوین</div><div class="chat-contact-last">در حال بررسی پیشنهاد همکاری</div></div></div>
    <div class="chat-contact" data-thread="sales" role="button" tabindex="0"><div class="chat-avatar"></div><div class="chat-contact-info"><div class="chat-contact-name">تیم فروش</div><div class="chat-contact-last">پیگیری پیشنهاد قیمت</div></div></div>`;
}

const CHAT_PALETTE = [
  {bg:'rgba(34,211,238,.20)',color:'var(--c-teal-deep)'},{bg:'rgba(251,146,60,.20)',color:'#b45309'},
  {bg:'rgba(96,165,250,.18)',color:'var(--c-blue)'},{bg:'rgba(52,211,153,.18)',color:'var(--c-green)'},
  {bg:'rgba(168,85,247,.18)',color:'#7c3aed'},{bg:'rgba(244,114,182,.18)',color:'#be185d'},
];
function chatTheme(key) {
  const map = {tech:CHAT_PALETTE[0],management:CHAT_PALETTE[1]};
  if (map[key]) return map[key];
  let h=0; for(let i=0;i<key.length;i++) h=(h*31+key.charCodeAt(i))>>>0;
  return CHAT_PALETTE[h%CHAT_PALETTE.length];
}
function paintAvatar(el, key, label) {
  if (!el) return;
  const t = chatTheme(key);
  el.textContent = label; el.style.background = t.bg; el.style.color = t.color;
}
function initChatAvatars() {
  qq('.chat-contact').forEach(c => {
    const av = c.querySelector('.chat-avatar'), k = c.dataset.thread||'chat';
    const label = CHAT_THREADS[k]?.avatar || c.querySelector('.chat-contact-name')?.textContent?.charAt(0) || 'ن';
    paintAvatar(av, k, label);
  });
}
function setChatSidebar(open) {
  const sb = q('#chat-sidebar'); if (!sb) return;
  sb.classList.toggle('expanded', !!open);
}
function scrollChatToBottom() { const m=q('#chat-messages'); if(m) m.scrollTop=m.scrollHeight; }
function setActiveChat(key) {
  const thread = CHAT_THREADS[key]; if (!thread) return;
  S.activeChat = key;
  qq('.chat-contact').forEach(el => el.classList.toggle('active', el.dataset.thread===key));
  paintAvatar(q('#chat-header-avatar'), key, thread.avatar);
  const hn = q('#chat-header-name'); if(hn) hn.textContent = thread.name;
  const msgs = q('#chat-messages'); if (!msgs) return;
  msgs.innerHTML = thread.messages.map(m => `<div class="chat-msg ${m.type}"><div class="chat-msg-text">${m.text}</div><div class="chat-msg-time">${m.time}</div></div>`).join('');
  const inp = q('#chat-input'); if(inp){ inp.disabled=thread.locked; inp.placeholder=thread.locked?'پایان گفتگو':'پیام خود را بنویسید...'; }
  scrollChatToBottom();
}
function sendChatMsg() {
  const inp = q('#chat-input'); if(!inp) return;
  const thread = CHAT_THREADS[S.activeChat]; const text = inp.value.trim();
  if (!thread||thread.locked||!text) return;
  const time = nowTime();
  thread.messages.push({type:'sent',text:esc(text),time});
  const msgs = q('#chat-messages'); msgs?.insertAdjacentHTML('beforeend',`<div class="chat-msg sent"><div class="chat-msg-text">${esc(text)}</div><div class="chat-msg-time">${time}</div></div>`);
  if (!thread.locked && thread.step < 1) {
    const resp = 'برای دریافت دموی کامل به <a href="https://samatoos.ir/demo-request" target="_blank" rel="noopener" style="color:var(--c-sidebar);font-weight:700">لینک درخواست دمو</a> مراجعه کنید';
    thread.messages.push({type:'received',text:resp,time}); thread.step++; thread.locked=true;
    inp.disabled=true; inp.placeholder='پایان گفتگو';
    msgs?.insertAdjacentHTML('beforeend',`<div class="chat-msg received"><div class="chat-msg-text">${resp}</div><div class="chat-msg-time">${time}</div></div>`);
  }
  inp.value=''; scrollChatToBottom();
}
function addNewChatThread(name, email) {
  const existing = Object.entries(CHAT_THREADS).find(([,t]) => t.name === name);
  if (existing) { pop.close(); setActiveChat(existing[0]); return; }
  const key = name.replace(/\s+/g,'-').toLowerCase() + '-' + Date.now();
  CHAT_THREADS[key] = {name,avatar:name.charAt(0)||'ن',note:email,locked:false,step:0,messages:[{type:'received',text:`گفت‌وگو با ${esc(name)} آغاز شد.`,time:nowTime()}]};
  const sidebar = q('#chat-sidebar'); if (!sidebar) return;
  const div = document.createElement('div'); div.className='chat-contact'; div.dataset.thread=key;
  div.setAttribute('role','button'); div.tabIndex=0;
  div.innerHTML=`<div class="chat-avatar"></div><div class="chat-contact-info"><div class="chat-contact-name">${esc(name)}</div><div class="chat-contact-last">${esc(email)}</div></div>`;
  paintAvatar(div.querySelector('.chat-avatar'), key, name.charAt(0)||'ن');
  sidebar.appendChild(div);
  buildSearchIndex();
  setActiveChat(key);
}

function openGroupChatDialog(anchor) {
  pvOpenFormDialog(anchor, 'ایجاد گروه جدید', [
    { name:'name', label:'نام گروه', type:'text', required:true },
    { name:'members', label:'اعضای گروه', type:'text', value:'علی احمدی، مریم حسینی', required:true },
    { name:'note', label:'موضوع گروه', type:'text', value:'هماهنگی تیمی' },
  ], data => {
    addNewChatThread(data.name.trim(), data.members.trim());
    const thread = CHAT_THREADS[S.activeChat];
    if (thread) {
      thread.note = `گروه · ${data.members.trim()}`;
      thread.messages.push({type:'received',text:`موضوع گروه: ${data.note.trim() || 'هماهنگی تیمی'}`,time:nowTime()});
      setActiveChat(S.activeChat);
    }
    pop.close();
  }, 280);
}

function openChatSearch(anchor) {
  const options = Object.entries(CHAT_THREADS).map(([key, thread]) => ({value:key,label:thread.name}));
  pvOpenFormDialog(anchor, 'جستجوی پیام‌ها', [
    { name:'query', label:'متن جستجو', type:'text', required:true },
    { name:'thread', label:'گفتگو', type:'select', value:S.activeChat, options },
  ], data => {
    const thread = CHAT_THREADS[data.thread];
    const query = normSearch(data.query);
    const matches = (thread?.messages || []).filter(message => normSearch(message.text).includes(query));
    const html = matches.length
      ? matches.map(message => `<article class="chat-search-result"><strong>${esc(thread.name)}</strong><p>${message.text}</p><small>${esc(message.time)}</small></article>`).join('')
      : '<p class="chat-search-empty">پیامی با این متن پیدا نشد.</p>';
    pop.open(anchor, 'نتایج جستجو', html, 340);
  }, 280);
}
