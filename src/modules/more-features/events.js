function handleMoreFeaturesClick(e) {
  // ── More features connect buttons (demo only) ────────────────────────────
  const moreFeature = e.target.closest('[data-more-feature]');
  if (moreFeature) {
    e.stopPropagation();
    showDemoTip(e);
    return true;
  }
return false;
}
