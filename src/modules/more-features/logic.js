S.moreFeatureSettings = S.moreFeatureSettings || {};

function initMoreFeatures() {
  qq('#more-features-view .feature-card').forEach((card, index) => {
    const title = card.querySelector('.feature-card-title')?.textContent?.trim() || `امکان ${index + 1}`;
    card.dataset.featureName = title;
    if (card.querySelector('[data-more-feature]')) return;
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'tb-btn tb-btn-ghost integration-config-btn';
    button.dataset.moreFeature = String(index);
    button.textContent = S.moreFeatureSettings[index]?.enabled === 'true' ? 'اتصال فعال' : 'تنظیمات و اتصال';
    card.appendChild(button);
    if (S.moreFeatureSettings[index]) renderIntegrationStatus(card, S.moreFeatureSettings[index]);
  });
}

function renderIntegrationStatus(card, settings) {
  if (!card) return;
  let status = card.querySelector('.integration-status');
  if (!status) { status = document.createElement('span'); status.className = 'integration-status'; card.appendChild(status); }
  status.textContent = settings.enabled === 'true' ? 'فعال' : 'غیرفعال';
  status.dataset.state = settings.enabled === 'true' ? 'active' : 'inactive';
}

function openIntegrationSettings(anchor) {
  const card = anchor.closest('.feature-card');
  const title = card?.dataset.featureName || card?.querySelector('.feature-card-title')?.textContent || (anchor.dataset.moreFeature === 'services' ? 'سرویس‌ها' : 'سایر نرم‌افزارها');
  const key = anchor.dataset.moreFeature;
  const settings = S.moreFeatureSettings[key] || {};
  pvOpenFormDialog(anchor, `تنظیمات ${title}`, [
    { name:'enabled', label:'وضعیت اتصال', type:'select', value:settings.enabled || 'false', options:[{value:'true',label:'فعال'},{value:'false',label:'غیرفعال'}] },
    { name:'endpoint', label:'آدرس سرویس', type:'text', value:settings.endpoint || 'https://integration.example.test/api', required:true },
    { name:'interval', label:'بازه همگام‌سازی', type:'select', value:settings.interval || '15', options:[{value:'5',label:'۵ دقیقه'},{value:'15',label:'۱۵ دقیقه'},{value:'60',label:'۱ ساعت'}] },
    { name:'note', label:'یادداشت', type:'textarea', value:settings.note || '', rows:2 },
  ], data => {
    S.moreFeatureSettings[key] = data;
    anchor.textContent = data.enabled === 'true' ? 'اتصال فعال' : 'تنظیمات و اتصال';
    if (!card) {
      pop.open(anchor, 'وضعیت اتصال', `<p class="integration-connection-result">${data.enabled === 'true' ? `اتصال ${esc(title)} فعال شد` : 'اتصال غیرفعال است'}</p>`, 260);
      return;
    }
    const targetCard = card || q(`[data-more-feature="${key}"]`)?.closest('.feature-card');
    renderIntegrationStatus(targetCard, data);
    pop.close();
  }, 280);
}
