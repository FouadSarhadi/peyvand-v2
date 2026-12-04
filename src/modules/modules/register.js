function searchModules(add) {
  qq('#modules-view .feature-card').forEach(el => add(el.querySelector('.feature-card-title')?.textContent?.trim() || '', 'modules-view', el, 'ماژول‌ها'));
}

registerPeyvandModule('modules-view', {
  mount: initModules,
  search: searchModules,
  handleClick: handleModulesClick
});
