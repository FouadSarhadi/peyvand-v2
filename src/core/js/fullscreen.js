/* ─── FULLSCREEN ("browser zoom") ──────────────────────────────────────────────
   Lift .window-shell into a fixed black wrapper and fullscreen the WRAPPER, then
   scale the shell with transform so every fixed-size child zooms as one unit.
   Because only the shell moves into the wrapper, the floating badges + notification
   hub stay behind in .hero-visual and are excluded from fullscreen automatically —
   that is what keeps them from pushing the window out of bounds. Kept as its own
   IIFE, independent of the app logic above.                                       */
(function () {
  var SHELL_W = 900;
  var SHELL_H = 577; // 36 titlebar + 40 addressbar + 501 app-body
  var SHELL_MEASURED = false;

  var shell  = document.querySelector('.window-shell');
  var maxBtn = document.querySelector('.win-btn.max');
  if (!shell || !maxBtn) return;
  var maxIcon = maxBtn.querySelector('use');
  var sidebar = document.querySelector('#sidebar');
  var backdrop = document.querySelector('.sidebar-backdrop');
  var appBody = document.querySelector('.app-body');
  var isMobile = function () { return matchMedia('(max-width:768px)').matches; };

  var origParent = null, origSibling = null, wrapper = null;

  function applyTransform() {
    var scale = Math.min(window.innerWidth / SHELL_W, window.innerHeight / SHELL_H);
    shell.style.transform = 'scale(' + scale + ')';
    shell.style.setProperty('--fs-scale', scale);
  }
  function setIcon(full) {
    if (maxIcon) maxIcon.setAttribute('href', full ? '#icon-win-restore' : '#icon-win-max');
    maxBtn.classList.toggle('is-fullscreen', full);
  }
  // Cross-browser fullscreen helpers (standard first, vendor-prefixed fallbacks).
  function reqFS(el) {
    var fn = el.requestFullscreen || el.webkitRequestFullscreen || el.mozRequestFullScreen || el.msRequestFullscreen;
    return fn ? fn.call(el) : null;
  }
  function exitFS() {
    var fn = document.exitFullscreen || document.webkitExitFullscreen || document.mozCancelFullScreen || document.msExitFullscreen;
    if (fn) fn.call(document);
  }
  function fsEl() {
    return document.fullscreenElement || document.webkitFullscreenElement || document.mozFullScreenElement || document.msFullscreenElement;
  }

  function enter() {
    origParent  = shell.parentNode;
    origSibling = shell.nextSibling;

    // Capture the shell's rendered size ONCE per load — never re-measure on later
    // enters: viewport-dependent rules (e.g. the @media max-width:900px hero
    // side-padding) must never change the frozen width, so fullscreen always
    // enlarges exactly ONE default layout.
    if (!SHELL_MEASURED) { SHELL_W = shell.offsetWidth || SHELL_W; SHELL_H = shell.offsetHeight || SHELL_H; SHELL_MEASURED = true; }

    // Freeze the app-body height: the @container hero rules that size it in the
    // normal (narrow-hero) layout stop matching once the shell leaves the
    // container, which would collapse the sidebar/nav-list and clip its items.
    if (appBody) appBody.style.height = appBody.offsetHeight + 'px';

    wrapper = document.createElement('div');
    wrapper.style.cssText =
      'position:fixed;top:0;left:0;width:100%;height:100%;' +
      'display:flex;align-items:center;justify-content:center;' +
      'background:#000;z-index:2147483647;overflow:hidden;' +
      'font-family:"Vazirmatn",sans-serif;';

    shell.style.width           = SHELL_W + 'px';
    shell.style.height          = SHELL_H + 'px';
    shell.style.overflow        = 'hidden';
    shell.style.transformOrigin = 'center center';
    shell.style.flexShrink      = '0';
    shell.style.transition      = 'none';
    document.body.appendChild(wrapper);
    wrapper.appendChild(shell);
    shell.classList.add('is-fs');

    // wf-pop-back now lives inside .window-shell itself (see markup), so it
    // travels into the wrapper automatically along with the shell above —
    // no separate handling needed, and it inherits the scale transform too.

    // On mobile, collapse the sidebar so it can't overlap the scaled shell.
    if (isMobile() && sidebar) { sidebar.classList.remove('open', 'full'); if (backdrop) backdrop.classList.remove('visible'); }

    var p = reqFS(wrapper);
    if (p && p.then) p.then(applyTransform); else requestAnimationFrame(applyTransform);
  }

  function exit() {
    shell.classList.remove('is-fs');
    shell.style.removeProperty('--fs-scale');
    if (origParent) origParent.insertBefore(shell, origSibling);
    ['width','height','overflow','transform','transform-origin','flex-shrink','transition']
      .forEach(function (prop) { shell.style.removeProperty(prop); });
    if (appBody) appBody.style.removeProperty('height');
    if (wrapper) { wrapper.remove(); wrapper = null; }
    origParent = origSibling = null;
  }

  // Framed/iframe fullscreen: the parent page owns the browser-level fullscreen
  // transition while this document lifts and scales the same .window-shell in a
  // local fixed wrapper. Standalone mode continues to use native fullscreen below.
  (function () {
    if (window.self === window.top) return;
    window.__pvFramedFull = false;

    window.__pvFsIcon = function (full) {
      try {
        var icon = maxBtn.querySelector('use');
        if (icon) icon.setAttribute('href', full ? '#icon-win-restore' : '#icon-win-max');
      } catch (e) {}
      try { maxBtn.classList.toggle('is-fullscreen', !!full); } catch (e) {}
    };

    window.__pvFramedFit = function () {
      try {
        var scale = Math.min(window.innerWidth / SHELL_W, window.innerHeight / SHELL_H);
        shell.style.transform = 'scale(' + scale + ')';
        shell.style.setProperty('--fs-scale', scale);
      } catch (e) {}
    };

    window.__pvFsEnter = function () {
      try { document.documentElement.classList.add('pv-max-seen'); } catch (e) {}
      if (shell.classList.contains('is-fs')) return;

      window.__pvFsPrev = { parent: shell.parentNode, next: shell.nextSibling };
      if (!SHELL_MEASURED) {
        SHELL_W = shell.offsetWidth || SHELL_W;
        SHELL_H = shell.offsetHeight || SHELL_H;
        SHELL_MEASURED = true;
      }
      if (appBody) appBody.style.height = appBody.offsetHeight + 'px';

      var framedWrapper = document.createElement('div');
      framedWrapper.id = '__pvFsWrap';
      framedWrapper.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:transparent;z-index:2147483647;overflow:hidden;font-family:"Vazirmatn",sans-serif;';

      // The shell leaves .hero-visual here, so recreate that context around it:
      // font stack, reset, sizing and the named @container must survive the move.
      var framedEnv = document.createElement('div');
      framedEnv.id = '__pvFsEnv';
      framedEnv.className = 'hero-visual';
      framedEnv.style.cssText = 'width:' + (SHELL_W + 40) + 'px;max-width:none;min-height:0;margin:0;padding:0 20px;overflow:visible;flex:none;';

      shell.style.width = SHELL_W + 'px';
      shell.style.height = SHELL_H + 'px';
      shell.style.overflow = 'hidden';
      shell.style.transformOrigin = 'center center';
      shell.style.flexShrink = '0';
      shell.style.transition = 'none';

      document.body.appendChild(framedWrapper);
      framedWrapper.appendChild(framedEnv);
      framedEnv.appendChild(shell);
      shell.classList.add('is-fs');

      window.__pvFsWrap = framedWrapper;
      window.__pvFsEnv = framedEnv;
      window.__pvFramedFull = true;

      if (isMobile() && sidebar) {
        sidebar.classList.remove('open', 'full');
        if (backdrop) backdrop.classList.remove('visible');
      }
      window.__pvFsIcon(1);
      window.__pvFramedFit();
    };

    window.__pvFsExit = function () {
      var framedWrapper = window.__pvFsWrap;
      var previous = window.__pvFsPrev;
      window.__pvFsWrap = null;
      window.__pvFsPrev = null;
      window.__pvFsEnv = null;
      window.__pvFramedFull = false;

      shell.classList.remove('is-fs');
      shell.style.removeProperty('--fs-scale');
      try { if (previous && previous.parent) previous.parent.insertBefore(shell, previous.next); } catch (e) {}
      ['width','height','overflow','transform','transform-origin','flex-shrink','transition'].forEach(function (prop) {
        shell.style.removeProperty(prop);
      });
      if (appBody) appBody.style.removeProperty('height');
      try { if (framedWrapper && framedWrapper.parentNode) framedWrapper.parentNode.removeChild(framedWrapper); } catch (e) {}
      window.__pvFsIcon(0);
    };

    window.addEventListener('resize', function () {
      if (window.__pvFsWrap) window.__pvFramedFit();
    });

    window.addEventListener('message', function (ev) {
      if (!ev || ev.source !== window.parent || !ev.data || ev.data.type !== 'peyvand-fs-sync') return;
      window.__pvFramedFull = !!ev.data.full;
      window.__pvFsIcon(!!ev.data.full);
      try {
        if (ev.data.full) window.__pvFsEnter();
        else if (window.__pvFsWrap) window.__pvFsExit();
      } catch (e) {}
    });

    maxBtn.addEventListener('click', function (ev) {
      if (window.self === window.top) return;
      try { ev.preventDefault(); ev.stopImmediatePropagation(); } catch (e) {}
      var on = !!window.__pvFsWrap || shell.classList.contains('is-fs');
      try { on ? window.__pvFsExit() : window.__pvFsEnter(); } catch (e) {}
      try { window.parent.postMessage({ type:'peyvand-fs', action:on ? 'exit' : 'enter' }, '*'); } catch (e) {}
    }, true);
  })();

  maxBtn.addEventListener('click', function () {
    try { document.documentElement.classList.add('pv-max-seen'); } catch (e) {}
    fsEl() ? exitFS() : enter();
  });

  function onChange() {
    var full = !!fsEl();
    setIcon(full);
    if (full) applyTransform(); else exit();
  }
  document.addEventListener('fullscreenchange',       onChange);
  document.addEventListener('webkitfullscreenchange', onChange);
  document.addEventListener('mozfullscreenchange',    onChange);
  document.addEventListener('MSFullscreenChange',     onChange);

  window.addEventListener('resize', function () { if (fsEl()) applyTransform(); });
}());
