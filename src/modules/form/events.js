function handleFormClick(e) {
  // ── Form builder ─────────────────────────────────────────────────────────
  const formTemplatesBtn = e.target.closest('[data-form-templates-btn]');
  if (formTemplatesBtn) {
    e.stopPropagation();
    const items = [['leave','درخواست مرخصی','فرم پایه'],['purchase','درخواست خرید','ثبت کالا'],['mission','ماموریت اداری','مقصد و بودجه'],['review','ارزیابی عملکرد','امتیازدهی'],['support','درخواست پشتیبانی','ثبت مشکل']];
    const popEl = pop.open(formTemplatesBtn,'فرم‌های آماده',items.map(([k,n,s])=>`<button class="ui-menu-row" type="button" data-form-key="${k}"><span class="ui-menu-row-title">${n}</span><span class="ui-menu-row-sub">${s}</span></button>`).join(''),195);
    popEl?.querySelectorAll('[data-form-key]').forEach(btn => btn.addEventListener('click', ev => { ev.stopPropagation(); loadFormTemplate(btn.dataset.formKey); pop.close(); }));
    return true;
  }
  const resetForm = e.target.closest('[data-action="reset-form"]');
  if (resetForm) { resetFormState(formState.key); renderFormPaper(); return true; }
return false;
}
