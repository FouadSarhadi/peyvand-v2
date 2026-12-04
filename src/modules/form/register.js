function renderFormTopbar() {
  const el = document.getElementById('form-topbar-actions');
  if (!el) return;
  el.style.display = 'flex';
  el.style.flex = '1';
  el.innerHTML = `<div class="topbar-actions-shell">${HAMB_MENU}<div style="display:flex;gap:8px"><button class="tb-btn tb-btn-ghost" data-form-templates-btn>فرم‌های آماده</button><button class="tb-btn tb-btn-ghost" data-form-export>خروجی JSON</button><button class="tb-btn tb-btn-ghost" data-action="reset-form">ریست کردن فرم</button></div></div>`;
}

function searchForm(add) {
  ['فرم مرخصی', 'فرم خرید', 'فرم مأموریت', 'فرم نظرسنجی', 'فرم پشتیبانی'].forEach(title => add(title, 'form-view', null, 'قالب‌های فرم'));
  qq('#form-toolbox .tool-item').forEach(el => add(el.textContent?.trim() || '', 'form-view', el, 'ابزارهای فرم'));
}

registerPeyvandModule('form-view', {
  mount() { renderFormToolbox(); resetFormState(PV_MODULE_META['form-view'].options?.preset || 'leave'); renderFormPaper(); },
  renderTopbar: renderFormTopbar,
  search: searchForm,
  handleClick: handleFormClick
});
