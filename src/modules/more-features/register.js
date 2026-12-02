function searchMoreFeatures(add) {
  qq('#more-features-view .feature-card').forEach(el => add(el.querySelector('.feature-card-title')?.textContent?.trim() || '', 'more-features-view', el, 'امکانات بیشتر'));
}

registerPeyvandModule('more-features-view', {
  search: searchMoreFeatures,
  handleClick: handleMoreFeaturesClick
});
