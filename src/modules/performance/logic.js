S.perfPeriod = 'month';
const PERF_STATUS_COLORS = { present:'#34d399', absent:'#f87171', leave:'#fbbf24', late:'#60a5fa' };
const PERF_STATUS_LABELS = { present:'حضور', absent:'غیبت', leave:'مرخصی', late:'تأخیر' };

function buildPerformanceHTML(d) {
  const attendTotal = d.attendance.present + d.attendance.absent + d.attendance.leave + d.attendance.late;
  const presentPct = Math.round((d.attendance.present / attendTotal) * 100);
  const segs = ['present','absent','leave','late'].map(k => ({ key:k, pct:(d.attendance[k] / attendTotal) * 100, color: PERF_STATUS_COLORS[k] }));
  const deltaIcon = d.deltaDir === 'up' ? '▲' : '▼';
  const avgStr = toP(d.feedback.avg.toFixed(1)).replace('.', '٫');

  return `
    <div class="pv-card perf-hero">
      <div class="kpi-ring" style="width:94px;height:94px">${perfRingSvg(d.composite, 'var(--c-teal)', 94, 8)}<div class="kpi-ring-center" style="font-size:21px">${toP(d.composite)}</div></div>
      <div class="perf-hero-body">
        <div class="perf-hero-title">شاخص عملکرد کلی</div>
        <div class="perf-hero-sub">${esc(d.label)}</div>
        <div class="perf-hero-delta ${d.deltaDir}">${deltaIcon} ${toP(Math.abs(d.delta))}٪ نسبت به دوره قبل</div>
      </div>
      <div class="perf-hero-stats">
        <div class="perf-hero-stat"><span class="perf-hero-stat-val">${toP(d.rank.pos)}/${toP(d.rank.total)}</span><span class="perf-hero-stat-label">رتبه تیمی</span></div>
        <div class="perf-hero-stat"><span class="perf-hero-stat-val">${perfGrade(d.composite)}</span><span class="perf-hero-stat-label">درجه عملکرد</span></div>
        <div class="perf-hero-stat"><span class="perf-hero-stat-val">${toP(d.goals.pct)}٪</span><span class="perf-hero-stat-label">تحقق اهداف</span></div>
      </div>
    </div>
    <div class="perf-kpi-grid">
      <div class="pv-card">
        <div class="card-head"><span class="card-title">اهداف و تارگت‌های فردی</span><span class="pv-tag">${toP(d.goals.done)} از ${toP(d.goals.total)}</span></div>
        <div class="perf-kpi-body">
          <div class="perf-kpi-row">
            <div class="kpi-ring" style="width:72px;height:72px">${perfRingSvg(d.goals.pct, '#6366f1', 72, 8)}<div class="kpi-ring-center" style="font-size:13.5px">${toP(d.goals.pct)}٪</div></div>
            <div class="perf-kpi-fact">از مجموع <b>${toP(d.goals.total)}</b> هدف تعیین‌شده در این بازه، <b>${toP(d.goals.done)}</b> هدف محقق شده است.</div>
          </div>
        </div>
      </div>
      <div class="pv-card">
        <div class="card-head"><span class="card-title">میزان وظایف تکمیل‌شده</span><span class="pv-tag">${toP(d.tasks.pct)}٪</span></div>
        <div class="perf-kpi-body">
          <div class="perf-trend-chart">${perfTrendBars(d.tasks.trend, d.tasks.labels)}</div>
        </div>
      </div>
      <div class="pv-card">
        <div class="card-head"><span class="card-title">حضور و غیاب</span><span class="pv-tag">${toP(presentPct)}٪ حضور</span></div>
        <div class="perf-kpi-body">
          <div class="perf-kpi-row">
            <div style="flex:1;display:flex;align-items:center;justify-content:center"><div class="kpi-ring" style="width:90px;height:90px">${perfMultiRingSvg(segs, 90, 9)}<div class="kpi-ring-center" style="font-size:14px">${toP(presentPct)}٪</div></div></div>
            <div class="perf-attend-legend" style="flex:1">${['present','absent','leave','late'].map(k => `<span class="perf-attend-chip"><span class="perf-attend-dot" style="background:${PERF_STATUS_COLORS[k]}"></span>${PERF_STATUS_LABELS[k]}: ${toP(d.attendance[k])} روز</span>`).join('')}</div>
          </div>
        </div>
      </div>
      <div class="pv-card">
        <div class="card-head"><span class="card-title">بازخورد کیفی</span><span class="pv-tag">${toP(d.feedback.count)} نظر</span></div>
        <div class="perf-kpi-body" style="justify-content:flex-start;align-items:stretch">
          <div class="perf-feedback-score"><span class="perf-feedback-stars">${perfStars(Math.round(d.feedback.avg))}</span><span class="perf-feedback-num">${avgStr}</span><span class="perf-feedback-count">از ۵</span></div>
          <div class="perf-feedback-list">${d.feedback.items.map(it => `<div class="perf-feedback-item"><b>${esc(it.source)} · ${perfStars(it.rating)}</b>${esc(it.text)}</div>`).join('')}</div>
        </div>
      </div>
    </div>`;
}

function renderPerformanceView(period) {
  period = period || S.perfPeriod || 'month';
  S.perfPeriod = period;
  setToolbarActive('#perf-period-toolbar [data-perf-period]', period, 'perfPeriod');
  const body = q('#performance-body'), d = PERF_DATA[period];
  if (body && d) body.innerHTML = buildPerformanceHTML(d);
}

function openPerformanceGoalEditor(anchor) {
  const d = PERF_DATA[S.perfPeriod];
  if (!d) return;
  pvOpenFormDialog(anchor, 'ویرایش اهداف و شاخص', [
    { name:'total', label:'تعداد اهداف', type:'number', value:d.goals.total, required:true },
    { name:'done', label:'اهداف محقق‌شده', type:'number', value:d.goals.done, required:true },
    { name:'composite', label:'امتیاز شاخص کلی', type:'number', value:d.composite, required:true },
  ], data => {
    const total = Math.max(1, Number(data.total) || d.goals.total);
    const done = Math.min(total, Math.max(0, Number(data.done) || 0));
    d.goals.total = total;
    d.goals.done = done;
    d.goals.pct = Math.round(done / total * 100);
    d.composite = Math.min(100, Math.max(0, Number(data.composite) || 0));
    renderPerformanceView(S.perfPeriod);
    buildSearchIndex();
    pop.close();
  }, 260);
}

function exportPerformanceReport() {
  const d = PERF_DATA[S.perfPeriod];
  if (!d) return;
  pvDownloadCsv(`performance-${S.perfPeriod}.csv`, [{
    period:d.label, composite:d.composite, goals:d.goals.done, total:d.goals.total,
    goalPct:d.goals.pct, taskPct:d.tasks.pct, feedback:d.feedback.avg,
    present:d.attendance.present, absent:d.attendance.absent, leave:d.attendance.leave,
  }], [
    { key:'period', label:'دوره' }, { key:'composite', label:'شاخص کلی' },
    { key:'goals', label:'اهداف محقق‌شده' }, { key:'total', label:'کل اهداف' },
    { key:'goalPct', label:'درصد تحقق' }, { key:'taskPct', label:'درصد وظایف' },
    { key:'feedback', label:'میانگین بازخورد' }, { key:'present', label:'حضور' },
    { key:'absent', label:'غیبت' }, { key:'leave', label:'مرخصی' },
  ]);
}
