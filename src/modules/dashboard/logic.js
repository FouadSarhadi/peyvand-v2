S.activeTask = null;
function syncHubCounts() {
  const activeBadges = qq('#badges-col .pv-badge').length;
  // desktop hub
  const dbadge = q('#desktop-hub-badge'), dcount = q('#desktop-hub-count');
  if (dbadge) { dbadge.textContent = toP(activeBadges); dbadge.style.display = activeBadges ? 'grid' : 'none'; }
  if (dcount) dcount.textContent = toP(activeBadges) + ' مورد';
  const dempty = q('#desktop-hub-panel .notif-hub-empty');
  if (dempty) dempty.style.display = activeBadges ? 'none' : 'block';
}

function removeNotifByIndex(idx) {
  const badge = q(`#badges-col .pv-badge[data-badge-idx="${idx}"]`);
  badge?.remove();
  // also remove from desktop hub
  const hubItem = qq('#desktop-hub-panel .notif-hub-item').find(el => el.dataset.notifIdx == idx);
  hubItem?.remove();
  syncHubCounts();
  buildSearchIndex();
}

function openDesktopHub() {
  const panel = q('#desktop-hub-panel'), btn = q('#desktop-hub-btn'), bc = q('#badges-col');
  if (!panel || !btn) return;
  getOverlayRoot().appendChild(panel);
  panel.classList.add('open'); btn.classList.add('open'); btn.setAttribute('aria-expanded','true');
  panel.style.position = 'absolute';
  const r = btn.getBoundingClientRect();
  const { rect, scale } = getShellMetrics();
  const shellLeft = rect?.left || 0;
  const shellTop = rect?.top || 0;
  panel.style.left = ((r.left - shellLeft) / scale) + 'px';
  panel.style.top = ((r.bottom - shellTop) / scale + 8) + 'px';
  if (bc) bc.style.display = 'none';
}
function closeDesktopHub() {
  const panel = q('#desktop-hub-panel'), btn = q('#desktop-hub-btn'), bc = q('#badges-col');
  if (!panel) return;
  panel.classList.remove('open'); btn?.classList.remove('open'); btn?.setAttribute('aria-expanded','false');
  const hub = q('.notif-hub--desktop');
  if (hub) hub.appendChild(panel);
  panel.style.left = ''; panel.style.top = '';
  if (bc) bc.style.display = '';
}

// ─── SIDEBAR ──────────────────────────────────────────────────────────────────

const taskMenu = q('#task-state-menu');
function openTaskMenu(dot) {
  const task = dot.closest('.pv-task'); if (!task) return;
  S.activeTask = task;
  const menu = taskMenu;
  getOverlayRoot().appendChild(menu);
  menu.classList.add('visible');
  menu.style.visibility = 'hidden';
  menu.style.left = '0'; menu.style.top = '0';
  menu.style.position = 'absolute';
  requestAnimationFrame(() => {
    const r  = dot.getBoundingClientRect();
    const { rect, scale } = getShellMetrics();
    const mr = menu.getBoundingClientRect();
    const mrw = mr.width / scale, mrh = mr.height / scale;
    const shellW = (rect?.width || 0) / scale;
    const shellH = (rect?.height || 0) / scale;
    const shellLeft = rect?.left || 0;
    const shellTop = rect?.top || 0;
    const g = 8 / scale;
    const anchorCenterX = (r.left + r.width / 2 - shellLeft) / scale;
    const anchorTop = (r.top - shellTop) / scale;
    const anchorBottom = (r.bottom - shellTop) / scale;
    let left = anchorCenterX - mrw / 2;
    left = clamp(left, g, shellW - mrw - g);
    let top  = anchorBottom + g;
    if (top + mrh > shellH - g) top = Math.max(g, anchorTop - mrh - g);
    menu.style.left = left + 'px'; menu.style.top = top + 'px';
    menu.style.visibility = 'visible';
  });
}
function closeTaskMenu() { taskMenu.classList.remove('visible'); S.activeTask = null; }
function setTaskState(task, state) {
  if (!task) return;
  task.classList.remove('done','not-done');
  if (state) task.classList.add(state);
  task.dataset.taskState = state || '';
}

// ─── WEEKLY CHART ─────────────────────────────────────────────────────────────
function initWeeklyChart() {
  const tooltip = q('#weekly-tooltip');
  const wrap = q('.weekly-chart-wrap');
  qq('.weekly-bar').forEach(bar => {
    const val = Number(bar.dataset.val || 0);
    bar.addEventListener('mouseenter', e => {
      if (!tooltip || !wrap) return;
      getOverlayRoot().appendChild(tooltip);
      tooltip.textContent = `${bar.dataset.day} | تعداد قراردادها: ${val}`;
      tooltip.classList.add('visible');
      positionTooltip(tooltip, e.clientX, e.clientY);
    });
    bar.addEventListener('mousemove', e => {
      if (!tooltip || !wrap) return;
      positionTooltip(tooltip, e.clientX, e.clientY);
    });
    bar.addEventListener('mouseleave', () => tooltip?.classList.remove('visible'));
  });
  wrap?.addEventListener('mouseleave', () => tooltip?.classList.remove('visible'));
}

// ─── SALES PIE ────────────────────────────────────────────────────────────────
function initSalesPie() {
  const pie = q('.sales-pie'), tooltip = q('#sales-tooltip'), wrap = q('.sales-pie-wrap');
  if (!pie) return;
  if (tooltip) getOverlayRoot().appendChild(tooltip);
  const segs = [
    {label:'فروش اتوماسیون اداری',pct:45,color:'#6366f1'},
    {label:'تمدید و پشتیبانی',pct:25,color:'#06b6d4'},
    {label:'استقرار و آموزش',pct:18,color:'#e879f9'},
    {label:'سفارشی‌سازی و ماژول‌ها',pct:12,color:'#fbbf24'},
  ];
  const R=38,C=2*Math.PI*R,GAP=0,totalGap=GAP*segs.length,available=C-totalGap,HW=5;
  let svg='<svg viewBox="0 0 100 100">';
  segs.forEach((s,i)=>{
    svg+=`<defs><linearGradient id="sg${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${s.color}" stop-opacity=".8"/><stop offset="100%" stop-color="${s.color}"/></linearGradient></defs>`;
  });
  let cum=0;
  segs.forEach((s,i)=>{
    const show=(s.pct/100)*available;
    const startDeg=(cum/C)*360, endDeg=((cum+show)/C)*360;
    svg+=`<path d="${donutSegmentPath(50,50,R,startDeg,endDeg,HW)}" fill="url(#sg${i})" class="donut-seg" data-idx="${i}"/>`;
    cum+=show+GAP;
  });
  svg+='</svg>';
  pie.innerHTML=svg+'<div class="sales-center"><span class="sales-center-pct">۱۰۰٪</span><span class="sales-center-label">مجموع فروش</span></div>';
  pie.querySelectorAll('.donut-seg').forEach((seg,i)=>{
    seg.addEventListener('pointerenter',ev=>{
      if(!tooltip||!wrap)return;
      getOverlayRoot().appendChild(tooltip);
      tooltip.textContent=`${segs[i].pct}%`;
      tooltip.classList.add('visible');
      positionTooltip(tooltip, ev.clientX, ev.clientY);
    });
    seg.addEventListener('pointermove',ev=>{
      if(!tooltip?.classList.contains('visible'))return;
      positionTooltip(tooltip, ev.clientX, ev.clientY);
    });
    seg.addEventListener('pointerleave',()=>tooltip?.classList.remove('visible'));
  });
  wrap?.addEventListener('pointerleave',()=>tooltip?.classList.remove('visible'));
}

// ─── INBOX ────────────────────────────────────────────────────────────────────

function buildDashboardPerfCard() {
  const dg = q('.dash-grid');
  if (!dg || q('.dash-grid [data-dash-perf]')) return;
  const d = PERF_DATA.month;
  const deltaIcon = d.deltaDir === 'up' ? '▲' : '▼';
  dg.insertAdjacentHTML('beforeend', `<div class="pv-card" data-dash-perf style="display:none">
    <div class="card-head"><span class="card-title">عملکرد فردی</span><span class="pv-tag">${deltaIcon} ${toP(d.delta)}٪</span></div>
    <div class="perf-hero">
      <div class="kpi-ring" style="width:70px;height:70px">${perfRingSvg(d.composite, 'var(--c-teal)', 70, 7)}<div class="kpi-ring-center" style="font-size:15px">${toP(d.composite)}</div></div>
      <div class="perf-hero-body">
        <div class="perf-hero-title">وضعیت عملکرد</div>
        <div class="perf-hero-sub">${esc(d.label)}</div>
      </div>
      <div class="perf-hero-stats">
        <div class="perf-hero-stat"><span class="perf-hero-stat-val">${toP(d.rank.pos)}/${toP(d.rank.total)}</span><span class="perf-hero-stat-label">رتبه تیمی</span></div>
        <div class="perf-hero-stat"><span class="perf-hero-stat-val">${perfGrade(d.composite)}</span><span class="perf-hero-stat-label">درجه عملکرد</span></div>
        <div class="perf-hero-stat"><span class="perf-hero-stat-val">${toP(d.goals.pct)}٪</span><span class="perf-hero-stat-label">تحقق اهداف</span></div>
      </div>
    </div>
  </div>`);
}

function syncDashPerfHeight() {
  const card = q('.dash-grid [data-dash-perf]');
  if (!card || card.style.display === 'none') return;
  const hero = q('.hero-visual');
  const mobile = matchMedia('(max-width:768px)').matches || (hero && hero.getBoundingClientRect().width <= 430);
  let vis = null;
  for (const el of qq('.dash-grid > .pv-card:not([data-dash-perf])')) { if (el.offsetHeight > 0) { vis = el; break; } }
  card.style.height = (!mobile && vis) ? (vis.offsetHeight + 'px') : '';
}

function openProfileAction(row) {
  const text = row.textContent.trim();
  if (text.includes('پروفایل')) {
    pop.open(row, 'پروفایل من', '<div class="profile-detail"><strong>علی احمدی</strong><p>مدیر فنی · تیم توسعه</p><p>ali.ahmadi@example.test</p><p>دسترسی: مدیر محتوا و گردش‌کار</p></div>', 280);
  } else if (text.includes('تنظیمات')) {
    pvOpenFormDialog(row, 'تنظیمات پروفایل', [
      { name:'name', label:'نام نمایشی', type:'text', value:'علی احمدی', required:true },
      { name:'email', label:'ایمیل', type:'email', value:'ali.ahmadi@example.test', required:true },
      { name:'notifications', label:'اعلان‌ها', type:'select', value:'true', options:[{value:'true',label:'فعال'},{value:'false',label:'غیرفعال'}] },
    ], data => { S.profileSettings = data; pop.close(); }, 280);
  } else if (text.includes('رمز')) {
    pvOpenFormDialog(row, 'تغییر رمز عبور', [
      { name:'password', label:'رمز جدید', type:'password', required:true },
      { name:'confirm', label:'تکرار رمز', type:'password', required:true },
    ], (data, form) => {
      if (data.password !== data.confirm) { form.querySelector('.pv-form-error').textContent = 'رمزهای واردشده یکسان نیستند.'; return; }
      pop.close();
    }, 260);
  } else if (text.includes('راهنما')) {
    pop.open(row, 'راهنما و پشتیبانی', '<p style="font-size:12px;line-height:1.8">برای راهنمای محصولات و درخواست دمو با تیم پیوند تماس بگیرید.</p><a class="tb-btn tb-btn-primary" href="https://samatoos.ir/demo-request" target="_blank" rel="noopener">درخواست دمو</a>', 280);
  } else if (text.includes('خروج')) {
    pop.open(row, 'خروج از حساب', '<p style="font-size:12px;text-align:center">این یک دمو است؛ وضعیت خروج بدون تغییر در حساب واقعی نمایش داده می‌شود.</p>', 260);
  }
}

// ─── FORM BUILDER ─────────────────────────────────────────────────────────────
