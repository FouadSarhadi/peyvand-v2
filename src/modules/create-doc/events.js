function handleCreateDocClick(e) {
  // ── Create-doc topbar buttons (demo only) ────────────────────────────────
  const createDocBtn = e.target.closest('[data-create-doc-new],[data-create-doc-search],[data-create-doc-filter]');
  if (createDocBtn) {
    e.stopPropagation();
    showDemoTip(e);
    return true;
  }

  // ── Create-doc tiles (16 cd-sub, demo only) ──────────────────────────────
  const cdSub = e.target.closest('#create-doc-view .cd-sub[data-demo-disabled]');
  if (cdSub) {
    e.stopPropagation();
    showDemoTip(e);
    return true;
  }
return false;
}
