const GUIDE_MASCOT_SRC = 'v2-widgets-pics/حالت اصلی.webp';
const GUIDE_SEEN = new Set();
const GUIDE_TEXT = Object.fromEntries(Object.entries(PV_MODULE_META).filter(([, module]) => module.guide).map(([id, module]) => [id, module.guide]));
const guideOverlayEl = q('#page-guide-overlay');
const guideTitleEl = q('#page-guide-title');
const guideTextEl = q('#page-guide-text');
const guideMascotEl = q('#page-guide-mascot');
const guideCloseEl = q('#page-guide-close');
const guideNextEl = q('#page-guide-next');
const guideDisableEl = q('#page-guide-disable');
const GUIDE_ORDER = Object.keys(PV_MODULE_META);
let guideDisabled = false;
let currentGuideViewId = null;

let guideLastFocused = null;
function isGuideSeen(viewId) {
  return GUIDE_SEEN.has(viewId);
}
function markGuideSeen(viewId) {
  GUIDE_SEEN.add(viewId);
}
function closeGuideOverlay() {
  const wasOpen = guideOverlayEl?.classList.contains('visible');
  guideOverlayEl?.classList.remove('visible');
  guideOverlayEl?.setAttribute('aria-hidden', 'true');
  const prev = guideLastFocused;
  guideLastFocused = null;
  if (wasOpen && prev?.isConnected && prev.offsetParent !== null && !prev.matches('input,textarea,select') && !sidebarEl?.contains(prev)) prev.focus();
}
function renderGuideText(text) {
  const lead = [], items = [];
  String(text || '').split('\n').forEach(line => {
    line = line.trim();
    if (line.startsWith('•')) items.push(line.replace(/^•\s*/, ''));
    else if (line) lead.push(line);
  });
  let html = '';
  if (lead.length) html += '<div class="pg-lead">' + esc(lead.join(' ')) + '</div>';
  if (items.length) html += '<ul class="pg-list">' + items.map(i => '<li>' + esc(i) + '</li>').join('') + '</ul>';
  return html;
}
function openGuideOverlay(viewId, force = false) {
  const data = GUIDE_TEXT[viewId];
  if (!guideOverlayEl || !data || guideDisabled) return false;
  if (!force && isGuideSeen(viewId)) return false;
  markGuideSeen(viewId);
  currentGuideViewId = viewId;
  if (guideTitleEl) guideTitleEl.textContent = data.title;
  if (guideTextEl) guideTextEl.innerHTML = renderGuideText(data.text);
  if (guideMascotEl) guideMascotEl.src = data.mascot || GUIDE_MASCOT_SRC;
  const isLast = GUIDE_ORDER.indexOf(viewId) === GUIDE_ORDER.length - 1;
  if (guideNextEl) guideNextEl.style.display = isLast ? 'none' : '';
  if (isMobile()) setSidebar('collapsed');
  guideOverlayEl.classList.add('visible');
  guideOverlayEl.setAttribute('aria-hidden', 'false');
  guideLastFocused = document.activeElement;
  // preventScroll: focusing the close button must not yank the parent page or
  // the iframe viewport around when the guide opens.
  requestAnimationFrame(() => guideCloseEl?.focus({ preventScroll: true }));
  return true;
}
function showGuideTip(ev) {
  let tip = q('#guide-tip');
  if (!tip) { tip = document.createElement('div'); tip.id = 'guide-tip'; tip.className = 'guide-tip ui-tooltip'; }
  getOverlayRoot().appendChild(tip);
  tip.textContent = 'برای بستن راهنما، روی دکمه ها بزنید.';
  tip.classList.add('visible');
  const { rect, scale } = getShellMetrics();
  const tipRect = tip.getBoundingClientRect();
  const w = tipRect.width / scale, h = tipRect.height / scale;
  const sw = (rect?.width || 0) / scale, sh = (rect?.height || 0) / scale;
  const left = Math.max(w / 2, Math.min((ev.clientX - (rect?.left||0)) / scale, sw - w / 2));
  const top  = Math.max(h * 1.22, Math.min((ev.clientY - (rect?.top||0) - 14) / scale, sh));
  tip.style.left = left + 'px';
  tip.style.top  = top + 'px';
  clearTimeout(tip._hideTimer);
  tip._hideTimer = setTimeout(() => tip.classList.remove('visible'), 1500);
}

// ─── SINGLE POPOVER SYSTEM ────────────────────────────────────────────────────
