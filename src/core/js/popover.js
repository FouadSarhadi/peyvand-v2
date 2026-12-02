const pop = {
  el: null,
  open(anchor, title, content, width=280, cls='') {
    this.close();

    const host = getOverlayRoot();
    const el = document.createElement('div');
    el.className = 'ui-popover ui-glass' + (cls ? ' '+cls : '');
    el.style.width = width + 'px';
    el.style.position = 'absolute';
    el.innerHTML = (title ? `<div class="ui-popover-title">${esc(title)}</div>` : '') + `<div class="ui-popover-body">${content}</div>`;
    host.appendChild(el);

    requestAnimationFrame(() => {
      const elH = el.offsetHeight || 200;
      const ar  = anchor.getBoundingClientRect();
      const { shell, rect, scale } = getShellMetrics();
      const shellW = (rect?.width || 0) / scale;
      const shellH = (rect?.height || 0) / scale;
      const shellLeft = rect?.left || 0;
      const shellTop = rect?.top || 0;
      const g = 8;
      const gs = g / scale;
      const localAnchorRight = (ar.right - shellLeft) / scale;
      const localAnchorLeft  = (ar.left  - shellLeft) / scale;
      const localAnchorTop   = (ar.top   - shellTop) / scale;
      const localAnchorBottom= (ar.bottom- shellTop) / scale;
      let left = localAnchorRight - width;
      if (left < gs) left = localAnchorLeft;
      left = clamp(left, gs, shellW - width - gs);
      let top = localAnchorBottom + gs;
      if (top + elH > shellH - gs) {
        top = Math.max(gs, localAnchorTop - elH - gs);
      }
      el.style.left = left + 'px';
      el.style.top  = top + 'px';
      el.classList.add('open');
    });

    this.el = el;
    return el;
  },
  openCentered(title, content, width=280, cls='') {
    this.close();
    const host = getOverlayRoot();
    const el = document.createElement('div');
    el.className = 'ui-popover ui-glass' + (cls ? ' '+cls : '');
    el.style.width = width + 'px';
    el.style.position = 'absolute';
    el.innerHTML = (title ? `<div class="ui-popover-title">${esc(title)}</div>` : '') + `<div class="ui-popover-body">${content}</div>`;
    host.appendChild(el);
    requestAnimationFrame(() => {
      const { rect: shellRect, scale } = getShellMetrics();
      const view = q('.app-view.active');
      const elH = el.offsetHeight || 200;
      if (view && shellRect) {
        const vr = view.getBoundingClientRect();
        const viewLeft = (vr.left - shellRect.left) / scale;
        const viewTop  = (vr.top  - shellRect.top)  / scale;
        const viewW    = vr.width  / scale;
        const viewH    = vr.height / scale;
        el.style.left = (viewLeft + (viewW - width) / 2) + 'px';
        el.style.top  = (viewTop  + Math.max(8, (viewH - elH) / 2)) + 'px';
      } else {
        const { rect: shellRect } = getShellMetrics();
        const shellW = (shellRect?.width || 600) / scale;
        const shellH = (shellRect?.height || 400) / scale;
        el.style.left = ((shellW - width) / 2) + 'px';
        el.style.top  = Math.max(8, (shellH - elH) / 2) + 'px';
      }
      el.classList.add('open');
    });
    this.el = el;
    return el;
  },
  close() { if (this.el) { this.el.remove(); this.el = null; } }
};
