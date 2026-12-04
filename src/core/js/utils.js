const q = (s, r = document) => r.querySelector(s);
const qq = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
const isMobile = () => matchMedia('(max-width:768px)').matches;
const nowTime = () => { const d = new Date(); return `${d.getHours()}`.padStart(2,'0')+':'+`${d.getMinutes()}`.padStart(2,'0'); };
const toP = n => String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
const normSearch = v => String(v).normalize('NFKC').replace(/[\u200c\u200f\u061c]/g,'').replace(/\s+/g,' ').trim().toLocaleLowerCase('fa-IR');
const getOverlayRoot = () => {
  // Popups live inside .window-shell itself (not document.body). That way they're
  // real descendants of the shell, so when fullscreen scales the shell via CSS
  // transform, popups scale right along with it — same reason they need to be
  // position:absolute rather than position:fixed here.
  return q('.window-shell') || q('.hero-visual') || document.body;
};
const getShellMetrics = () => {
  const shell = q('.window-shell');
  const rect = shell?.getBoundingClientRect?.() || null;
  // The mobile shell uses CSS zoom (--tb-scale): rect is already zoomed while
  // offsetWidth may be too, so when zoom is active use it directly; otherwise
  // fall back to rect/offsetWidth (desktop fullscreen transform).
  const zoom = shell ? (parseFloat(getComputedStyle(shell).zoom) || 1) : 1;
  const scale = zoom !== 1 ? zoom : (shell && rect && shell.offsetWidth ? rect.width / shell.offsetWidth : 1);
  return { shell, rect, scale: scale || 1 };
};
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
// Shared tooltip positioning: all pointer-following tooltips (weekly chart,
// sales pie, demo tip) use the same shell-relative, scale-aware math.
const positionTooltip = (tip, clientX, clientY, offsetY = 12) => {
  const { rect, scale } = getShellMetrics();
  const shellLeft = rect?.left || 0, shellTop = rect?.top || 0;
  tip.style.left = ((clientX - shellLeft) / scale) + 'px';
  tip.style.top  = ((clientY - shellTop - offsetY) / scale) + 'px';
};
// Small anchored toast: shown near the clicked element, auto-hides.

function showDemoTip(ev) {
  let tip = q('#demo-tip');
  if (!tip) { tip = document.createElement('div'); tip.id = 'demo-tip'; tip.className = 'ui-tooltip'; }
  getOverlayRoot().appendChild(tip);
  tip.textContent = 'در ورژن دمو غیرفعال است';
  tip.classList.add('visible');
  const anchor = ev?.target?.closest?.('button,[role="button"],a') || document.activeElement;
  const rect = anchor?.getBoundingClientRect?.();
  const clientX = ev?.clientX ?? (rect ? rect.left + rect.width / 2 : window.innerWidth / 2);
  const clientY = ev?.clientY ?? (rect ? rect.bottom : window.innerHeight / 2);
  positionTooltip(tip, clientX, clientY, 14);
  clearTimeout(tip._hideTimer);
  tip._hideTimer = setTimeout(() => tip.classList.remove('visible'), 1500);
}
