function renderCreateDocTopbar() {
  const el = document.getElementById('create-doc-topbar-actions');
  if (!el) return;
  el.style.display = 'flex';
  el.style.flex = '1';
  el.innerHTML = `<div class="topbar-actions-shell">${HAMB_MENU}<div style="display:flex;gap:8px"><button class="tb-btn tb-btn-ghost" data-create-doc-new><svg class="icon" style="width:14px;height:14px"><use href="#icon-settings"/></svg>شخصی سازی</button><button class="tb-btn tb-btn-ghost" data-create-doc-search><svg class="icon" style="width:14px;height:14px"><use href="#icon-search"/></svg>جستجو</button><button class="tb-btn tb-btn-ghost" data-create-doc-filter><svg class="icon" style="width:14px;height:14px"><use href="#icon-filter"/></svg>فیلتر</button></div></div>`;
}

function searchCreateDoc(add) {
  qq('#create-doc-view .cd-sub').forEach(el => add(el.textContent?.trim() || '', 'create-doc-view', el, 'ایجاد نامه و سند'));
  qq('#create-doc-view .cd-group-title').forEach(el => add(el.textContent?.trim() || '', 'create-doc-view', el, 'ایجاد نامه و سند'));
}

registerPeyvandModule('create-doc-view', {
  renderTopbar: renderCreateDocTopbar,
  search: searchCreateDoc,
  handleClick: handleCreateDocClick
});
