const WF_OPTS = {
  roles:['کارمند','مدیر مستقیم','کارشناس منابع انسانی','کارشناس مالی','مدیر مالی','کارشناس حقوقی','مدیر پروژه'],
  posts:['مدیرعامل (CEO)'],
  persons:['علی رضایی','مریم حسینی','سارا کریمی'],
  actions:['تایید یا رد','ثبت در سیستم','بررسی و تصمیم‌گیری','بررسی حقوقی','ارزیابی و اظهارنظر','امضای دیجیتال'],
  methods:['پیامک (SMS)','ایمیل سازمانی','اعلان داخلی سیستم'],
  recipients:['کارمند درخواست‌دهنده','مدیر مستقیم','همه ذینفعان','تیم پروژه'],
  templates:['درخواست شما تایید شد','درخواست شما رد شد','نیاز به اقدام فوری دارد','فرآیند با موفقیت کامل شد','درخواست نیاز به اصلاح دارد'],
  deadlines:['۱ روز کاری','۲ روز کاری','۳ روز کاری','۵ روز کاری','۱ هفته'],
  priorities:['معمولی','مهم','فوری']
};

const WF_CATALOG = {
  leave:{
    title:'درخواست مرخصی',icon:'🌿',desc:'ثبت، تایید مدیر، اطلاع‌رسانی',
    nodes:[
      {id:'s',  type:'start',    title:'ثبت درخواست',         locked:true, branch:null,  defaults:{assignee:'کارمند'}},
      {id:'t1', type:'task',     title:'بررسی مدیر مستقیم',   locked:false,branch:null,  defaults:{assignee:'مدیر مستقیم',action:'تایید یا رد',deadline:'۲ روز کاری',priority:'معمولی'}},
      {id:'d1', type:'decision', title:'تصمیم مدیر',          locked:true, branch:null,  defaults:{}},
      {id:'ny1',type:'notify',   title:'اطلاع‌رسانی تایید',   locked:false,branch:'yes', defaults:{method:'پیامک (SMS)',recipient:'کارمند درخواست‌دهنده',template:'درخواست شما تایید شد'}},
      {id:'ty1',type:'task',     title:'ثبت مرخصی در سیستم', locked:false,branch:'yes', defaults:{assignee:'کارشناس منابع انسانی',action:'ثبت در سیستم',deadline:'۱ روز کاری',priority:'معمولی'}},
      {id:'nn1',type:'notify',   title:'اطلاع‌رسانی رد',      locked:false,branch:'no',  defaults:{method:'پیامک (SMS)',recipient:'کارمند درخواست‌دهنده',template:'درخواست شما رد شد'}},
      {id:'e',  type:'end',      title:'پایان فرآیند',        locked:true, branch:null,  defaults:{}}
    ]
  },
contract:{
    title:'تایید قرارداد',icon:'📄',desc:'بررسی حقوقی، تایید، امضای دیجیتال',
    nodes:[
      {id:'s',  type:'start',    title:'ارسال قرارداد',          locked:true, branch:null,  defaults:{assignee:'مدیر پروژه'}},
      {id:'t1', type:'task',     title:'بررسی حقوقی',            locked:false,branch:null,  defaults:{assignee:'کارشناس حقوقی',action:'بررسی حقوقی',deadline:'۵ روز کاری',priority:'مهم'}},
      {id:'t2', type:'task',     title:'بررسی مالی',             locked:false,branch:null,  defaults:{assignee:'کارشناس مالی',action:'ارزیابی و اظهارنظر',deadline:'۳ روز کاری',priority:'مهم'}},
      {id:'d1', type:'decision', title:'تایید نهایی؟',           locked:true, branch:null,  defaults:{}},
      {id:'ty1',type:'task',     title:'امضای مدیرعامل',        locked:false,branch:'yes', defaults:{assignee:'مدیرعامل (CEO)',action:'امضای دیجیتال',deadline:'۲ روز کاری',priority:'فوری'}},
      {id:'ny1',type:'notify',   title:'ارسال نسخه نهایی',      locked:false,branch:'yes', defaults:{method:'ایمیل سازمانی',recipient:'همه ذینفعان',template:'فرآیند با موفقیت کامل شد'}},
      {id:'nn1',type:'notify',   title:'بازگشت برای اصلاح',     locked:false,branch:'no',  defaults:{method:'ایمیل سازمانی',recipient:'تیم پروژه',template:'درخواست نیاز به اصلاح دارد'}},
      {id:'e',  type:'end',      title:'پایان فرآیند',          locked:true, branch:null,  defaults:{}}
    ]
  },
  purchase:{
    title:'درخواست خرید',icon:'🛒',desc:'بررسی مالی، تایید مدیر، ایمیل',
    nodes:[
      {id:'s',  type:'start',    title:'ثبت درخواست خرید',    locked:true, branch:null,  defaults:{assignee:'کارمند'}},
      {id:'t1', type:'task',     title:'بررسی کارشناس مالی',  locked:false,branch:null,  defaults:{assignee:'کارشناس مالی',action:'بررسی و تصمیم‌گیری',deadline:'۲ روز کاری',priority:'معمولی'}},
      {id:'d1', type:'decision', title:'تایید کارشناس مالی؟', locked:true, branch:null,  defaults:{}},
      {id:'ty1',type:'task',     title:'تایید مدیر مالی',     locked:false,branch:'yes', defaults:{assignee:'مدیر مالی',action:'تایید یا رد',deadline:'۳ روز کاری',priority:'مهم'}},
      {id:'ny1',type:'notify',   title:'ایمیل تایید خرید',    locked:false,branch:'yes', defaults:{method:'ایمیل سازمانی',recipient:'کارمند درخواست‌دهنده',template:'درخواست شما تایید شد'}},
      {id:'nn1',type:'notify',   title:'ایمیل رد درخواست',    locked:false,branch:'no',  defaults:{method:'ایمیل سازمانی',recipient:'کارمند درخواست‌دهنده',template:'درخواست شما رد شد'}},
      {id:'e',  type:'end',      title:'پایان فرآیند',        locked:true, branch:null,  defaults:{}}
    ]
  },
  meeting:{
    title:'دعوت و برگزاری جلسه',icon:'📅',desc:'دستور جلسه، دعوت، صورتجلسه و مصوبات',
    nodes:[
      {id:'s',  type:'start',    title:'ثبت دستور جلسه',       locked:true, branch:null,  defaults:{assignee:'کارمند'}},
      {id:'t1', type:'task',     title:'بررسی زمان و دستور جلسه',locked:false,branch:null,  defaults:{assignee:'مدیر مستقیم',action:'بررسی و تصمیم‌گیری',deadline:'۱ روز کاری',priority:'مهم'}},
      {id:'d1', type:'decision', title:'جلسه برگزار می‌شود؟',   locked:true, branch:null,  defaults:{}},
      {id:'ty1',type:'notify',   title:'ارسال دعوت‌نامه',      locked:false,branch:'yes', defaults:{method:'ایمیل سازمانی',recipient:'همه ذینفعان',template:'فرآیند با موفقیت کامل شد'}},
      {id:'ty2',type:'task',     title:'تدوین صورتجلسه و مصوبات',locked:false,branch:'yes', defaults:{assignee:'کارشناس منابع انسانی',action:'ثبت در سیستم',deadline:'۲ روز کاری',priority:'مهم'}},
      {id:'nn1',type:'notify',   title:'بازبینی زمان‌بندی',     locked:false,branch:'no',  defaults:{method:'ایمیل سازمانی',recipient:'تیم پروژه',template:'درخواست نیاز به اصلاح دارد'}},
      {id:'e',  type:'end',      title:'پیگیری مصوبات',        locked:true, branch:null,  defaults:{}}
    ]
  },
  evaluation:{
    title:'ارزیابی عملکرد سالانه',icon:'📊',desc:'خودارزیابی، ارزیابی مدیر، برنامه آموزشی',
    nodes:[
      {id:'s',  type:'start',    title:'ثبت خودارزیابی',        locked:true, branch:null,  defaults:{assignee:'کارمند'}},
      {id:'t1', type:'task',     title:'ارزیابی شاخص‌های KPI',   locked:false,branch:null,  defaults:{assignee:'مدیر مستقیم',action:'ارزیابی و اظهارنظر',deadline:'۱ هفته',priority:'معمولی'}},
      {id:'d1', type:'decision', title:'تعیین مسیر توسعه',       locked:true, branch:null,  defaults:{}},
      {id:'ty1',type:'task',     title:'ثبت برنامه آموزش و توسعه',locked:false,branch:'yes', defaults:{assignee:'کارشناس منابع انسانی',action:'ثبت در سیستم',deadline:'۳ روز کاری',priority:'مهم'}},
      {id:'ny1',type:'notify',   title:'ارسال نتیجه ارزیابی',   locked:false,branch:'yes', defaults:{method:'ایمیل سازمانی',recipient:'همه ذینفعان',template:'فرآیند با موفقیت کامل شد'}},
      {id:'nn1',type:'notify',   title:'درخواست اصلاح شواهد',    locked:false,branch:'no',  defaults:{method:'ایمیل سازمانی',recipient:'تیم پروژه',template:'درخواست نیاز به اصلاح دارد'}},
      {id:'e',  type:'end',      title:'ثبت نتیجه نهایی ارزیابی',locked:true, branch:null,  defaults:{}}
    ]
  },
  recruitment:{
    title:'استخدام و ثبت اطلاعات',icon:'🧑‍💼',desc:'مصاحبه، قرارداد، تعهدنامه، ثبت پرونده',
    nodes:[
      {id:'s',  type:'start',    title:'ثبت درخواست استخدام',   locked:true, branch:null,  defaults:{assignee:'کارشناس منابع انسانی'}},
      {id:'t1', type:'task',     title:'مصاحبه و بررسی مدارک',   locked:false,branch:null,  defaults:{assignee:'کارشناس منابع انسانی',action:'بررسی و تصمیم‌گیری',deadline:'۵ روز کاری',priority:'مهم'}},
      {id:'d1', type:'decision', title:'تایید استخدام؟',         locked:true, branch:null,  defaults:{}},
      {id:'ty1',type:'task',     title:'تنظیم قرارداد و تعهدنامه',locked:false,branch:'yes', defaults:{assignee:'کارشناس حقوقی',action:'بررسی حقوقی',deadline:'۳ روز کاری',priority:'مهم'}},
      {id:'ny1',type:'notify',   title:'ارسال قرارداد برای امضا',locked:false,branch:'yes', defaults:{method:'ایمیل سازمانی',recipient:'همه ذینفعان',template:'فرآیند با موفقیت کامل شد'}},
      {id:'ty2',type:'task',     title:'ثبت پرونده و آموزش ورودی',locked:false,branch:'yes', defaults:{assignee:'کارشناس منابع انسانی',action:'ثبت در سیستم',deadline:'۱ هفته',priority:'معمولی'}},
      {id:'nn1',type:'notify',   title:'اطلاع‌رسانی عدم پذیرش',   locked:false,branch:'no',  defaults:{method:'ایمیل سازمانی',recipient:'تیم پروژه',template:'درخواست شما رد شد'}},
      {id:'e',  type:'end',      title:'تکمیل فرآیند استخدام',   locked:true, branch:null,  defaults:{}}
    ]
  },
  offboarding:{
    title:'تسویه و خروج از سازمان',icon:'📤',desc:'استعفا، تسویه، خروج و بایگانی',
    nodes:[
      {id:'s',  type:'start',    title:'ثبت استعفا یا درخواست خروج',locked:true, branch:null,  defaults:{assignee:'کارمند'}},
      {id:'t1', type:'task',     title:'بررسی تسویه مالی و تعهدات',locked:false,branch:null,  defaults:{assignee:'کارشناس مالی',action:'ارزیابی و اظهارنظر',deadline:'۵ روز کاری',priority:'مهم'}},
      {id:'d1', type:'decision', title:'تایید تسویه نهایی؟',     locked:true, branch:null,  defaults:{}},
      {id:'ty1',type:'task',     title:'انجام تسویه و بازپرداخت',locked:false,branch:'yes', defaults:{assignee:'مدیر مالی',action:'تایید یا رد',deadline:'۳ روز کاری',priority:'مهم'}},
      {id:'ny1',type:'notify',   title:'بایگانی پرونده و ارسال اسناد خروج',locked:false,branch:'yes', defaults:{method:'ایمیل سازمانی',recipient:'همه ذینفعان',template:'فرآیند با موفقیت کامل شد'}},
      {id:'nn1',type:'notify',   title:'درخواست تکمیل تعهدات',   locked:false,branch:'no',  defaults:{method:'ایمیل سازمانی',recipient:'تیم پروژه',template:'درخواست نیاز به اصلاح دارد'}},
      {id:'e',  type:'end',      title:'بستن پرونده خدمت',       locked:true, branch:null,  defaults:{}}
    ]
  },
  warning:{
    title:'اخطار و اقدام اصلاحی',icon:'⚠️',desc:'مستندات، اخطار کتبی، پیگیری اصلاح',
    nodes:[
      {id:'s',type:'start',title:'ثبت اخطار و مستندات',locked:true,branch:null,defaults:{assignee:'مدیر مستقیم'}},
      {id:'t1',type:'task',title:'بررسی مستندات و شرح مورد',locked:false,branch:null,defaults:{assignee:'کارشناس منابع انسانی',action:'بررسی و تصمیم‌گیری',deadline:'۲ روز کاری',priority:'مهم'}},
      {id:'d1',type:'decision',title:'تایید سطح اخطار؟',locked:true,branch:null,defaults:{}},
      {id:'ty1',type:'task',title:'صدور اخطار و ثبت اقدام اصلاحی',locked:false,branch:'yes',defaults:{assignee:'مدیر منابع انسانی',action:'تایید یا رد',deadline:'۳ روز کاری',priority:'مهم'}},
      {id:'ny1',type:'notify',title:'ثبت در پرونده و یادآوری پیگیری',locked:false,branch:'yes',defaults:{method:'ایمیل سازمانی',recipient:'همه ذینفعان',template:'فرآیند با موفقیت کامل شد'}},
      {id:'nn1',type:'notify',title:'تذکر و درخواست توضیح',locked:false,branch:'no',defaults:{method:'ایمیل سازمانی',recipient:'تیم پروژه',template:'درخواست نیاز به اصلاح دارد'}},
      {id:'e',type:'end',title:'بستن مورد پس از اصلاح',locked:true,branch:null,defaults:{}}
    ]
  },
  retirement:{
    title:'بازنشستگی و پایان خدمت',icon:'🏁',desc:'سوابق، حکم، تسویه و بایگانی',
    nodes:[
      {id:'s',type:'start',title:'ثبت درخواست بازنشستگی',locked:true,branch:null,defaults:{assignee:'کارمند'}},
      {id:'t1',type:'task',title:'بررسی شرایط و سوابق خدمت',locked:false,branch:null,defaults:{assignee:'کارشناس منابع انسانی',action:'ارزیابی و اظهارنظر',deadline:'۱ هفته',priority:'مهم'}},
      {id:'d1',type:'decision',title:'تایید شرایط بازنشستگی؟',locked:true,branch:null,defaults:{}},
      {id:'ty1',type:'task',title:'صدور حکم و تسویه مالی',locked:false,branch:'yes',defaults:{assignee:'مدیر مالی',action:'تایید یا رد',deadline:'۵ روز کاری',priority:'مهم'}},
      {id:'ny1',type:'notify',title:'بایگانی و ارسال اسناد پایان خدمت',locked:false,branch:'yes',defaults:{method:'ایمیل سازمانی',recipient:'همه ذینفعان',template:'فرآیند با موفقیت کامل شد'}},
      {id:'nn1',type:'notify',title:'درخواست تکمیل سوابق',locked:false,branch:'no',defaults:{method:'ایمیل سازمانی',recipient:'تیم پروژه',template:'درخواست نیاز به اصلاح دارد'}},
      {id:'e',type:'end',title:'پایان خدمت و بستن پرونده',locked:true,branch:null,defaults:{}}
    ]
  },
  hse:{
    title:'بهداشت و HSE',icon:'🛡️',desc:'ریسک، بازدید، اقدام اصلاحی و آموزش',
    nodes:[
      {id:'s',type:'start',title:'ثبت گزارش بهداشت یا ریسک',locked:true,branch:null,defaults:{assignee:'کارشناس HSE'}},
      {id:'t1',type:'task',title:'ارزیابی ریسک و بازدید محل',locked:false,branch:null,defaults:{assignee:'کارشناس HSE',action:'بررسی و تصمیم‌گیری',deadline:'۳ روز کاری',priority:'مهم'}},
      {id:'d1',type:'decision',title:'تایید اقدام اصلاحی؟',locked:true,branch:null,defaults:{}},
      {id:'ty1',type:'task',title:'اجرای اقدام و آموزش ایمنی',locked:false,branch:'yes',defaults:{assignee:'مدیر مستقیم',action:'ثبت در سیستم',deadline:'۱ هفته',priority:'مهم'}},
      {id:'ny1',type:'notify',title:'ثبت گزارش و اطلاع‌رسانی',locked:false,branch:'yes',defaults:{method:'ایمیل سازمانی',recipient:'همه ذینفعان',template:'فرآیند با موفقیت کامل شد'}},
      {id:'nn1',type:'notify',title:'بررسی مجدد و تکمیل شواهد',locked:false,branch:'no',defaults:{method:'ایمیل سازمانی',recipient:'تیم پروژه',template:'درخواست نیاز به اصلاح دارد'}},
      {id:'e',type:'end',title:'بستن مورد HSE',locked:true,branch:null,defaults:{}}
    ]
  }
};

let wfState={step:1,key:'leave',cfg:{}};

function initWorkflowFeatures() {
  const features = pvFeatures('workflow-view', { clone:true, addNode:true, validate:true, export:true });
  qq('[data-wf-action]').forEach(button => {
    if (features[button.dataset.wfAction] === false) button.style.display = 'none';
  });
}

function wfCfgOf(nodeId){
  const node=WF_CATALOG[wfState.key]?.nodes.find(n=>n.id===nodeId);
  if(!node)return{};
  return{...node.defaults,...(wfState.cfg[nodeId]||{})};
}

function wfReset(key){wfState={step:1,key:key||'leave',cfg:{}};wfRender();}

function wfRender(){
  const root=q('#wf-root');if(!root)return;
  if(wfState.step===1)wfRenderStep1(root);
  else if(wfState.step===2)wfRenderStep2(root);
  else wfRenderStep3(root);
}

function wfStepPill(s){
  const steps=[{n:'۱',l:'پیکربندی'},{n:'۲',l:'پیش‌نمایش'},{n:'۳',l:'ذخیره'}];
  const cur=steps[s-1];
  return`<div style="display:inline-flex;align-items:center;gap:6px;padding:4px 14px;border-radius:20px;border:1px solid #cbd5e1;background:#f8fafc;font-size:11px;font-weight:700;color:var(--c-text-2);user-select:none;flex-shrink:0"><span style="width:18px;height:18px;border-radius:50%;background:var(--c-teal);color:var(--c-sidebar);font-size:9px;font-weight:800;display:grid;place-items:center">${cur.n}</span>${cur.l}</div>`;
}

function wfStepHeader(tpl,stepNum){
  return `<div class="card-head"><span style="font-size:16px;font-weight:800;color:var(--c-title);text-shadow:var(--c-title-shadow)">${tpl.title}</span>${wfStepPill(stepNum)}</div>`;
}

function wfNdSub(node){
  const c=wfCfgOf(node.id);
  if(node.type==='start')   return c.assignee?`توسط: ${c.assignee}`:'';
  if(node.type==='task')    return[c.assignee,c.deadline].filter(Boolean).join(' · ');
  if(node.type==='notify')  return[c.method,c.recipient].filter(Boolean).join(' · ');
  if(node.type==='decision')return'بررسی شرط';
  return'';
}

const WF_ND_COLORS={start:'var(--c-teal)',task:'var(--c-blue)',decision:'var(--c-warm)',notify:'#a78bfa',end:'var(--c-green)'};
const WF_ND_TAGS={start:'آغاز',task:'وظیفه',decision:'تصمیم',notify:'اطلاع‌رسانی',end:'پایان'};
const WF_ND_BG={start:'rgba(34,211,238,.15)',task:'rgba(96,165,250,.15)',decision:'rgba(251,146,60,.15)',notify:'rgba(167,139,250,.15)',end:'rgba(52,211,153,.15)'};

function wfNdHtml(node){
  const sub=wfNdSub(node);
  // BPMN standard shapes: circle=start, thick-circle=end, diamond=gateway
  if(node.type==='start') return`<div class="wf-bpmn-ev"><div class="wf-bpmn-start"></div><div class="wf-bpmn-ev-label">${esc(node.title)}</div>${sub?`<div class="wf-bpmn-ev-sub">${esc(sub)}</div>`:''}</div>`;
  if(node.type==='end')   return`<div class="wf-bpmn-ev"><div class="wf-bpmn-end"></div><div class="wf-bpmn-ev-label">${esc(node.title)}</div></div>`;
  if(node.type==='decision') return`<div class="wf-bpmn-gw"><div class="wf-bpmn-diamond"><span class="wf-bpmn-gw-x">×</span></div><div class="wf-bpmn-ev-label">${esc(node.title)}</div></div>`;
  // BPMN activity rectangles (task=user-task marker ♟, notify=send-task marker ✉)
  const editable=!node.locked;
  const isNotify=node.type==='notify';
  const border=isNotify?'#a78bfa':'var(--c-blue)';
  const tag=isNotify?'اطلاع‌رسانی':'وظیفه';
  const marker=isNotify?`<span style="font-size:13px;color:#a78bfa;flex-shrink:0">✉</span>`:`<span style="font-size:12px;color:var(--c-blue);flex-shrink:0">♟</span>`;
  const cfgBtn=editable?`<button class="wf-nd-cfg" data-wf-edit="${node.id}" title="تنظیم"><svg class="icon" style="width:20px;height:20px;stroke-width:2.5"><use href="#icon-settings"/></svg></button>`:'';
  const deleteBtn=editable?`<button class="wf-nd-delete" data-wf-delete-node="${node.id}" title="حذف گره">×</button>`:'';
  return`<div class="wf-nd" style="border-color:${border}">${marker}<div class="wf-nd-body"><div class="wf-nd-tag" style="color:${border}">${tag}</div><div class="wf-nd-title">${esc(node.title)}</div>${sub?`<div class="wf-nd-sub">${esc(sub)}</div>`:''}</div>${cfgBtn}${deleteBtn}</div>`;
}

function wfArrHtml(){return`<div class="wf-arr"><div class="wf-arr-line"></div><div class="wf-arr-head"></div></div>`;}

function wfBuildForkTable(yesN,noN,endNode,opts){
  /* No-side-border approach: only horizontal bars (border-top / border-bottom).
     Each branch column starts with tag → short stub → arrowhead → node → arrow → node.
     No border-right / border-left on any cell = no rectangle around nodes.
     Shared by wfForkHtml (editor) and wfPvForkHtml (preview) — they only differ
     in accent color, tag class, and which arrow/node renderer to call. */
  const {color,tagClass,arrFn,ndFn}=opts;
  const cc=`2px solid ${color}`;
  const cstem=`<div style="width:2px;height:10px;background:${color}"></div>`;
  const stub=`<div style="width:2px;height:14px;background:${color}"></div>`;
  let yC=`<div class="${tagClass} yes" style="margin-bottom:6px">✓ تایید</div>${cstem}${arrFn()}`;
  yesN.forEach((n,j)=>{yC+=ndFn(n);if(j<yesN.length-1)yC+=arrFn();});
  let nC=`<div class="${tagClass} no" style="margin-bottom:6px">✗ رد</div>${cstem}${arrFn()}`;
  noN.forEach((n,j)=>{nC+=ndFn(n);if(j<noN.length-1)nC+=arrFn();});
  const endHtml=endNode?`${stub}${arrFn()}${ndFn(endNode)}`:'';
  return`${stub}<table style="border-collapse:collapse;width:100%;table-layout:fixed">` +
    `<tr><td style="height:14px;border-top:${cc}"></td><td style="height:14px;border-top:${cc}"></td></tr>` +
    `<tr><td style="padding:10px 8px;vertical-align:top"><div style="display:flex;flex-direction:column;align-items:center">${yC}</div></td>` +
        `<td style="padding:10px 8px;vertical-align:top"><div style="display:flex;flex-direction:column;align-items:center">${nC}</div></td></tr>` +
    `<tr><td style="height:14px;border-bottom:${cc}"></td><td style="height:14px;border-bottom:${cc}"></td></tr>` +
    `</table>${endHtml}`;
}
function wfForkHtml(yesN,noN,endNode){
  return wfBuildForkTable(yesN,noN,endNode,{color:'#cbd5e1',tagClass:'wf-fork-tag',arrFn:wfArrHtml,ndFn:wfNdHtml});
}

function wfCanvasHtml(){
  const tpl=WF_CATALOG[wfState.key];if(!tpl)return'';
  const main=tpl.nodes.filter(n=>!n.branch);
  const yesN=tpl.nodes.filter(n=>n.branch==='yes');
  const noN= tpl.nodes.filter(n=>n.branch==='no');
  const endNode=main.find(n=>n.type==='end');
  let h='';
  main.forEach((node,i)=>{
    if(node.type==='end')return;
    if(i>0)h+=wfArrHtml();
    h+=wfNdHtml(node);
    if(node.type==='decision') h+=`<div style="display:flex;flex-direction:column;align-items:center;width:100%;max-width:500px">${wfForkHtml(yesN,noN,endNode)}</div>`;
  });
  return h;
}

function wfRenderStep1(root){
  const tpl=WF_CATALOG[wfState.key];
  root.innerHTML=`${wfStepHeader(tpl,1)}<div class="wf-canvas-wrap">${wfCanvasHtml()}</div><div class="wf-step-bar"><button class="tb-btn tb-btn-primary" data-wf-step="2">پیش‌نمایش ←</button></div>`;
}

function wfPvArr(){return`<div class="wf-pv-arr"><div class="wf-pv-aline"></div><div class="wf-pv-ahead"></div></div>`;}

function wfPvNdHtml(node){
  const c=wfCfgOf(node.id);
  if(node.type==='start') return`<div class="wf-pv-start"><b>${esc(node.title)}</b>${c.assignee?`<div class="wf-pv-nd-role">${esc(c.assignee)}</div>`:''}</div>`;
  if(node.type==='end')   return`<div class="wf-pv-end"><b>${esc(node.title)}</b></div>`;
  if(node.type==='task')  return`<div class="wf-pv-nd" style="background:rgba(96,165,250,.1);border:2px solid var(--c-blue);color:var(--c-blue)"><b>${esc(node.title)}</b>${c.assignee?`<div class="wf-pv-nd-role">${esc(c.assignee)}${c.deadline?' · '+c.deadline:''}</div>`:''}</div>`;
  if(node.type==='notify')return`<div class="wf-pv-nd" style="background:rgba(167,139,250,.1);border:2px solid #a78bfa;color:#6d28d9"><b>${esc(node.title)}</b>${c.method?`<div class="wf-pv-nd-role">${esc(c.method)}</div>`:''}</div>`;
  return`<div class="wf-pv-nd" style="background:#f8fafc;border:1px solid #cbd5e1;color:#9aa9ba"><b>${esc(node.title)}</b></div>`;
}

function wfPvForkHtml(yesN,noN,endNode){
  return wfBuildForkTable(yesN,noN,endNode,{color:'#94a3b8',tagClass:'wf-pv-fork-tag',arrFn:wfPvArr,ndFn:wfPvNdHtml});
}

function wfRenderStep2(root){
  const tpl=WF_CATALOG[wfState.key];
  const main=tpl.nodes.filter(n=>!n.branch);
  const yesN=tpl.nodes.filter(n=>n.branch==='yes');
  const noN= tpl.nodes.filter(n=>n.branch==='no');
  let chart='';
  const endNode=main.find(n=>n.type==='end');
  main.forEach((node,i)=>{
    if(node.type==='end')return;
    if(i>0)chart+=wfPvArr();
    if(node.type==='decision'){
      chart+=`<div class="wf-pv-diamond">× ${esc(node.title)}</div><div style="display:flex;flex-direction:column;align-items:center;width:100%;max-width:500px">${wfPvForkHtml(yesN,noN,endNode)}</div>`;
    } else {
      chart+=wfPvNdHtml(node);
    }
  });
  root.innerHTML=`${wfStepHeader(tpl,2)}<div class="wf-pv-wrap">${chart}</div><div class="wf-step-bar"><button class="tb-btn tb-btn-ghost" data-wf-step="1">← ویرایش</button><button class="tb-btn tb-btn-primary" data-wf-step="3">ذخیره ✓</button></div>`;
}

function wfRenderStep3(root){
  const tpl=WF_CATALOG[wfState.key];
  root.innerHTML=`${wfStepHeader(tpl,3)}<div class="wf-pv-wrap" style="justify-content:center;text-align:center"><div style="width:72px;height:72px;border-radius:20px;background:rgba(52,211,153,.12);display:grid;place-items:center;margin-bottom:16px"><svg class="icon" style="width:30px;height:30px;color:var(--c-green)"><use href="#icon-check"/></svg></div><div style="font-size:14px;font-weight:800;color:var(--c-text);margin-bottom:6px">گردش‌کار با موفقیت ذخیره شد</div><div style="font-size:11px;color:var(--c-text-3)">${tpl.title} آماده اجرا است</div></div><div class="wf-step-bar"><button class="tb-btn tb-btn-ghost" data-wf-step="1" data-wf-reset="1">گردش‌کار جدید</button></div>`;
}

function wfOpenPopup(nodeId){
  const tpl=WF_CATALOG[wfState.key];
  const node=tpl?.nodes.find(n=>n.id===nodeId);if(!node)return;
  const cfg=wfCfgOf(nodeId);
  const info={tag:WF_ND_TAGS[node.type]||node.type,clr:WF_ND_COLORS[node.type]||'#666',bg:WF_ND_BG[node.type]||'#eee'};
  const sel=(label,k,opts)=>`<div class="wf-pop-field"><div class="wf-pop-label">${label}</div><select class="wf-pop-sel" data-wf-pop-k="${k}">${opts.map(o=>`<option${cfg[k]===o?' selected':''}>${esc(o)}</option>`).join('')}</select></div>`;
  const assigneeOpts=`<optgroup label="نقش‌ها">${WF_OPTS.roles.map(r=>`<option${cfg.assignee===r?' selected':''}>${esc(r)}</option>`).join('')}</optgroup><optgroup label="پست‌ها">${WF_OPTS.posts.map(p=>`<option${cfg.assignee===p?' selected':''}>${esc(p)}</option>`).join('')}</optgroup><optgroup label="اشخاص">${WF_OPTS.persons.map(p=>`<option${cfg.assignee===p?' selected':''}>${esc(p)}</option>`).join('')}</optgroup>`;
  let fields='';
  if(node.type==='task'){fields+=`<div class="wf-pop-field"><div class="wf-pop-label">مسئول انجام</div><select class="wf-pop-sel" data-wf-pop-k="assignee">${assigneeOpts}</select></div>`;fields+=sel('نوع وظیفه','action',WF_OPTS.actions);fields+=sel('مهلت انجام','deadline',WF_OPTS.deadlines);fields+=sel('اولویت','priority',WF_OPTS.priorities);}
  else if(node.type==='notify'){fields+=sel('روش ارسال','method',WF_OPTS.methods);fields+=sel('دریافت‌کننده','recipient',WF_OPTS.recipients);fields+=sel('قالب پیام','template',WF_OPTS.templates);}
  const back=q('#wf-pop-back');if(!back)return;
  const pop=document.createElement('div');
  pop.className='wf-pop ui-glass';
  pop.id='wf-pop-active';
  pop.innerHTML=`<div class="wf-pop-head"><div class="wf-pop-title">${esc(node.title)}</div><button class="wf-pop-x" id="wf-pop-x">×</button></div><span class="wf-pop-badge" style="background:${info.bg};color:${info.clr}">${info.tag}</span>${fields}<button class="wf-pop-ok" id="wf-pop-ok">تایید</button>`;
  back.appendChild(pop);
  back.classList.add('open');
  back.querySelectorAll('[data-wf-pop-k]').forEach(el=>{el.addEventListener('change',()=>{if(!wfState.cfg[nodeId])wfState.cfg[nodeId]={};wfState.cfg[nodeId][el.dataset.wfPopK]=el.value;});});
  q('#wf-pop-x')?.addEventListener('click',wfClosePopup);
  q('#wf-pop-ok')?.addEventListener('click',()=>{wfClosePopup();wfRender();});
}

function wfClosePopup(){const b=q('#wf-pop-back');if(b){b.classList.remove('open');}const p=q('#wf-pop-active');if(p)p.remove();}

function wfCloneWorkflow(anchor) {
  const current = WF_CATALOG[wfState.key];
  if (!current) return;
  pvOpenFormDialog(anchor, 'کپی گردش‌کار', [
    { name:'title', label:'عنوان کپی', type:'text', value:current.title + ' — کپی', required:true },
    { name:'key', label:'شناسه انگلیسی', type:'text', value:`${wfState.key}-copy-${Date.now().toString(36)}`, required:true },
  ], (data, form) => {
    if (!/^[a-z][a-z0-9-]*$/.test(data.key) || WF_CATALOG[data.key]) {
      const error = form.querySelector('.pv-form-error');
      if (error) error.textContent = 'شناسه باید انگلیسی، یکتا و شامل حروف، عدد و خط تیره باشد.';
      return;
    }
    WF_CATALOG[data.key] = {
      ...current,
      title:data.title,
      nodes: current.nodes.map(node => ({
        ...node,
        defaults: { ...node.defaults }
      }))
    };
    wfReset(data.key);
    pop.close();
  }, 280);
}

function wfAddNode(anchor) {
  pvOpenFormDialog(anchor, 'افزودن گره', [
    { name:'title', label:'عنوان گره', type:'text', required:true },
    { name:'type', label:'نوع گره', type:'select', value:'task', options:[{value:'task',label:'وظیفه'},{value:'notify',label:'اطلاع‌رسانی'}] },
    { name:'assignee', label:'مسئول', type:'select', value:'مدیر مستقیم', options:WF_OPTS.roles, required:true },
  ], data => {
    const id = 'custom-' + Date.now().toString(36);
    const node = {
      id, type:data.type, title:data.title, locked:false, branch:null,
      defaults:data.type === 'task'
        ? {assignee:data.assignee,action:'بررسی و تصمیم‌گیری',deadline:'۲ روز کاری',priority:'معمولی'}
        : {method:'ایمیل سازمانی',recipient:'همه ذینفعان',template:'فرآیند با موفقیت کامل شد'},
    };
    const nodes = WF_CATALOG[wfState.key].nodes;
    const endIndex = nodes.findIndex(item => item.type === 'end');
    nodes.splice(endIndex < 0 ? nodes.length : endIndex, 0, node);
    wfState.cfg[id] = {...node.defaults};
    wfRender();
    pop.close();
  }, 280);
}

function wfDeleteNode(nodeId, anchor) {
  const node = WF_CATALOG[wfState.key]?.nodes.find(item => item.id === nodeId);
  if (!node || node.locked) return;
  pvOpenFormDialog(anchor, 'حذف گره', [
    { name:'confirm', label:'تایید حذف', type:'select', value:'yes', options:[{value:'yes',label:'حذف شود'},{value:'no',label:'انصراف'}] },
  ], data => {
    if (data.confirm !== 'yes') { pop.close(); return; }
    const nodes = WF_CATALOG[wfState.key].nodes;
    const index = nodes.findIndex(item => item.id === nodeId);
    if (index >= 0) nodes.splice(index, 1);
    delete wfState.cfg[nodeId];
    wfRender();
    pop.close();
  }, 240);
}

function wfValidateWorkflow(anchor) {
  const nodes = WF_CATALOG[wfState.key]?.nodes || [];
  const issues = [], ids = new Set();
  if (!nodes.some(node => node.type === 'start')) issues.push('گره آغاز وجود ندارد.');
  if (!nodes.some(node => node.type === 'end')) issues.push('گره پایان وجود ندارد.');
  nodes.forEach(node => {
    if (ids.has(node.id)) issues.push(`شناسه تکراری: ${node.id}`);
    ids.add(node.id);
    if (!node.title) issues.push(`گره ${node.id} عنوان ندارد.`);
    if (node.branch && !['yes','no'].includes(node.branch)) issues.push(`شاخه نامعتبر در ${node.title}.`);
  });
  const html = issues.length
    ? `<ul class="wf-validation-list">${issues.map(issue => `<li>${esc(issue)}</li>`).join('')}</ul>`
    : '<p class="wf-validation-ok">ساختار گردش‌کار معتبر است و خطایی یافت نشد.</p>';
  pop.open(anchor, 'اعتبارسنجی گردش‌کار', html, 300);
}

function wfExportWorkflow() {
  const tpl = WF_CATALOG[wfState.key];
  if (!tpl) return;
  pvDownloadText(`${wfState.key}-workflow.json`, JSON.stringify({ title:tpl.title, nodes:tpl.nodes, cfg:wfState.cfg }, null, 2), 'application/json;charset=utf-8');
}

// ─── MESSENGER ────────────────────────────────────────────────────────────────
