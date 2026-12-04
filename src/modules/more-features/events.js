function handleMoreFeaturesClick(e) {
  // ── More features connection and settings buttons ─────────────────────────
  const moreFeature = e.target.closest('[data-more-feature]');
  if (moreFeature) {
    e.stopPropagation();
    openIntegrationSettings(moreFeature);
    return true;
  }
return false;
}
