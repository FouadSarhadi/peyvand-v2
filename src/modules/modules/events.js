function handleModulesClick(e) {
  const button = e.target.closest('[data-module-settings]');
  if (button) { e.stopPropagation(); openModuleSettings(button); return true; }
  return false;
}
