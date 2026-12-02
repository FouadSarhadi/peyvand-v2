const PERF_DATA = {
  month: {
    label: 'ماهانه · دی ۱۴۰۵', composite: 87, delta: 5, deltaDir: 'up', rank: { pos: 2, total: 14 },
    goals: { pct: 82, done: 9, total: 11 },
    tasks: { pct: 91, labels: ['هفته ۱','هفته ۲','هفته ۳','هفته ۴'], trend: [74,83,88,91] },
    attendance: { present: 19, absent: 1, leave: 1, late: 2 },
    feedback: { avg: 4.6, count: 14, items: [
      { source: 'مشتری', rating: 5, text: 'پاسخگویی سریع و دقیق؛ فرآیند تحویل بسیار روان بود.' },
      { source: 'همکار', rating: 4, text: 'هماهنگی خوبی با تیم داشت و در مهلت مقرر تحویل داد.' },
    ]},
  },
  quarter: {
    label: 'سه‌ماهه · پاییز ۱۴۰۵', composite: 84, delta: 2, deltaDir: 'up', rank: { pos: 3, total: 14 },
    goals: { pct: 78, done: 21, total: 27 },
    tasks: { pct: 86, labels: ['ماه ۱','ماه ۲','ماه ۳'], trend: [80,84,86] },
    attendance: { present: 57, absent: 3, leave: 2, late: 4 },
    feedback: { avg: 4.4, count: 39, items: [
      { source: 'مشتری', rating: 4, text: 'کیفیت کار خوب بود، فقط ارتباط اولیه کمی کند شروع شد.' },
      { source: 'همکار', rating: 5, text: 'در پروژه‌های مشترک همیشه قابل‌اتکا و منظم بود.' },
    ]},
  },
  half: {
    label: 'شش‌ماهه · نیمه دوم ۱۴۰۵', composite: 81, delta: 1, deltaDir: 'down', rank: { pos: 4, total: 14 },
    goals: { pct: 75, done: 39, total: 52 },
    tasks: { pct: 83, labels: ['ماه۱','ماه۲','ماه۳','ماه۴','ماه۵','ماه۶'], trend: [78,80,82,79,85,83] },
    attendance: { present: 112, absent: 6, leave: 5, late: 9 },
    feedback: { avg: 4.3, count: 71, items: [
      { source: 'مشتری', rating: 4, text: 'در بیشتر موارد رضایت‌بخش بود؛ گاهی زمان پاسخ طولانی شد.' },
      { source: 'همکار', rating: 4, text: 'همکاری مؤثر در جلسات و ارائه راهکارهای عملی.' },
    ]},
  },
  year: {
    label: 'سالانه · ۱۴۰۵', composite: 83, delta: 4, deltaDir: 'up', rank: { pos: 3, total: 14 },
    goals: { pct: 79, done: 83, total: 105 },
    tasks: { pct: 85, labels: ['فصل ۱','فصل ۲','فصل ۳','فصل ۴'], trend: [81,84,86,88] },
    attendance: { present: 228, absent: 11, leave: 9, late: 16 },
    feedback: { avg: 4.5, count: 146, items: [
      { source: 'مشتری', rating: 5, text: 'یکی از باثبات‌ترین همکاران در ارائه خدمات طی سال بود.' },
      { source: 'همکار', rating: 4, text: 'رشد قابل‌توجهی در مدیریت زمان و اولویت‌بندی وظایف داشت.' },
    ]},
  },
};

function perfRingSvg(pct, color, size, stroke) {
  const r = (size / 2) - (stroke / 2) - 1, c = 2 * Math.PI * r;
  const show = (Math.max(0, Math.min(100, pct)) / 100) * c;
  return `<svg viewBox="0 0 ${size} ${size}"><circle class="ring-track" cx="${size/2}" cy="${size/2}" r="${r}" stroke-width="${stroke}"/><circle class="ring-fill" cx="${size/2}" cy="${size/2}" r="${r}" stroke="${color}" stroke-width="${stroke}" stroke-dasharray="${show} ${c-show}"/></svg>`;
}

function perfMultiRingSvg(segments, size, stroke) {
  const r = (size / 2) - (stroke / 2) - 1, c = 2 * Math.PI * r, gap = 0, hw = stroke / 2;
  const avail = c - gap * segments.length;
  let svg = `<svg viewBox="0 0 ${size} ${size}">`, cum = 0;
  segments.forEach(s => {
    const show = (s.pct / 100) * avail;
    const startDeg = (cum / c) * 360, endDeg = ((cum + show) / c) * 360;
    svg += `<path d="${donutSegmentPath(size/2, size/2, r, startDeg, endDeg, hw)}" fill="${s.color}"/>`;
    cum += show + gap;
  });
  return svg + '</svg>';
}

function perfTrendBars(values, labels) {
  const max = Math.max(...values), min = Math.min(...values);
  const range = (max - min) || 1;
  // Stretch the visual range (25%–100%) instead of the raw values so a small
  // real-world spread still reads as a clearly different bar height.
  return values.map((v, i) => {
    const norm = (v - min) / range;
    const heightPct = Math.round(25 + norm * 75);
    const label = labels && labels[i] != null ? labels[i] : '';
    return `<div class="perf-trend-col"><div class="perf-trend-bar-wrap"><div class="perf-trend-bar${v === max ? ' peak' : ''}" style="height:${heightPct}%"></div></div><span class="perf-trend-label">${esc(label)}</span></div>`;
  }).join('');
}

function perfStars(rating) { return '★'.repeat(rating) + '☆'.repeat(5 - rating); }

function perfGrade(composite) {
  if (composite >= 90) return 'A+';
  if (composite >= 80) return 'A';
  if (composite >= 70) return 'B+';
  if (composite >= 60) return 'B';
  return 'C';
}

// Shared by dashboard sales and standalone performance attendance charts.
function donutSegmentPath(cx, cy, r, startDeg, endDeg, halfStroke) {
  const toRad = d => (d * Math.PI) / 180;
  const pt = (angleDeg, radius) => {
    const a = toRad(angleDeg);
    return [cx + radius * Math.cos(a), cy + radius * Math.sin(a)];
  };
  const Ro = r + halfStroke, Ri = r - halfStroke;
  const P1 = pt(startDeg, Ri), P2 = pt(startDeg, Ro);
  const P3 = pt(endDeg, Ro), P4 = pt(endDeg, Ri);
  let sweep = endDeg - startDeg;
  while (sweep < 0) sweep += 360;
  const largeArc = sweep > 180 ? 1 : 0;
  const f = n => Number(n.toFixed(3));
  return [
    `M ${f(P1[0])} ${f(P1[1])}`,
    `A ${f(halfStroke)} ${f(halfStroke)} 0 0 1 ${f(P2[0])} ${f(P2[1])}`,
    `A ${f(Ro)} ${f(Ro)} 0 ${largeArc} 1 ${f(P3[0])} ${f(P3[1])}`,
    `A ${f(halfStroke)} ${f(halfStroke)} 0 0 0 ${f(P4[0])} ${f(P4[1])}`,
    `A ${f(Ri)} ${f(Ri)} 0 ${largeArc} 0 ${f(P1[0])} ${f(P1[1])}`,
    'Z',
  ].join(' ');
}
