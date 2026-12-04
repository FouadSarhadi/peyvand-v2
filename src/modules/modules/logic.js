S.moduleSettings = S.moduleSettings || {};

function initModules() {
  qq('#modules-view .feature-card').forEach((card, index) => {
    const title = card.querySelector('.feature-card-title')?.textContent?.trim() || `ماژول ${index + 1}`;
    card.dataset.moduleName = title;
    if (card.querySelector('[data-module-settings]')) return;
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'tb-btn tb-btn-ghost module-config-btn';
    button.dataset.moduleSettings = String(index);
    button.textContent = S.moduleSettings[index]?.enabled === 'true' ? 'پیکربندی‌شده' : 'پیکربندی ماژول';
    card.appendChild(button);
    if (S.moduleSettings[index]) renderModuleStatus(card, S.moduleSettings[index]);
  });
}

function renderModuleStatus(card, settings) {
  let status = card.querySelector('.module-status');
  if (!status) { status = document.createElement('span'); status.className = 'module-status'; card.appendChild(status); }
  status.textContent = settings.enabled === 'true' ? `فعال · ${settings.access}` : 'غیرفعال';
  status.dataset.state = settings.enabled === 'true' ? 'active' : 'inactive';
}

function openModuleSettings(anchor) {
  const card = anchor.closest('.feature-card');
  const title = card?.dataset.moduleName || 'ماژول';
  const key = anchor.dataset.moduleSettings;
  const settings = S.moduleSettings[key] || {};
  pvOpenFormDialog(anchor, `پیکربندی ${title}`, [
    { name:'enabled', label:'وضعیت ماژول', type:'select', value:settings.enabled || 'true', options:[{value:'true',label:'فعال'},{value:'false',label:'غیرفعال'}] },
    { name:'access', label:'سطح دسترسی', type:'select', value:settings.access || 'مدیران', options:['مدیران','کاربران','مهمان‌ها'] },
    { name:'dependencies', label:'وابستگی‌ها', type:'text', value:settings.dependencies || 'بدون وابستگی اضافه' },
    { name:'note', label:'یادداشت پیکربندی', type:'textarea', value:settings.note || '', rows:2 },
  ], data => {
    S.moduleSettings[key] = data;
    anchor.textContent = data.enabled === 'true' ? 'پیکربندی‌شده' : 'پیکربندی ماژول';
    renderModuleStatus(card, data);
    pop.close();
  }, 280);
}
