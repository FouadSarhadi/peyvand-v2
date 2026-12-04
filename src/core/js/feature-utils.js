// Shared feature options, list, dialog, and export helpers.
function pvFeatures(moduleId, defaults = {}) {
  return { ...defaults, ...(PV_MODULE_META[moduleId]?.options?.features || {}) };
}

function pvListState(items, options = {}) {
  const {
    query = '', fields = [], filter = null, sort = null,
    page = 1, pageSize = 6,
  } = options;
  const needle = normSearch(query);
  const filtered = items.filter(item => {
    if (filter && !filter(item)) return false;
    if (!needle) return true;
    const values = fields.length ? fields.map(key => item[key]) : Object.values(item);
    return normSearch(values.map(value => String(value ?? '')).join(' ')).includes(needle);
  });
  if (sort) {
    const { key, direction = 'asc', accessor = null } = sort;
    const get = accessor || (item => item[key]);
    filtered.sort((a, b) => {
      const result = String(get(a) ?? '').localeCompare(String(get(b) ?? ''), 'fa');
      return direction === 'desc' ? -result : result;
    });
  }
  const total = filtered.length;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const current = Math.min(Math.max(1, page), pageCount);
  const start = (current - 1) * pageSize;
  return {
    items: filtered.slice(start, start + pageSize),
    page: current,
    pageCount,
    total,
    start,
    end: Math.min(start + pageSize, total),
  };
}

function pvPaginationHtml(state, attr = 'data-page') {
  if (state.pageCount <= 1) return '';
  const button = (label, page, disabled = false, active = false) =>
    `<button type="button" ${attr}="${page}" ${disabled ? 'disabled' : ''} class="${active ? 'active' : ''}">${label}</button>`;
  const pages = [];
  pages.push(button('‹', Math.max(1, state.page - 1), state.page === 1));
  for (let page = 1; page <= state.pageCount; page++) pages.push(button(String(page), page, false, page === state.page));
  pages.push(button('›', Math.min(state.pageCount, state.page + 1), state.page === state.pageCount));
  return `<span class="list-page-count">صفحه ${toP(state.page)} از ${toP(state.pageCount)}</span>${pages.join('')}`;
}

function pvToCsv(rows, columns) {
  const escape = value => '"' + String(value ?? '').replace(/"/g, '""').replace(/\r?\n/g, ' ') + '"';
  const header = columns.map(column => escape(column.label)).join(',');
  const body = rows.map(row => columns.map(column => escape(row[column.key])).join(','));
  return '\uFEFF' + [header, ...body].join('\r\n');
}

function pvDownloadText(filename, content, mime = 'text/plain;charset=utf-8') {
  const link = document.createElement('a');
  link.href = `data:${mime},${encodeURIComponent(content)}`;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
}

function pvDownloadCsv(filename, rows, columns) {
  pvDownloadText(filename, pvToCsv(rows, columns), 'text/csv;charset=utf-8');
}

function pvFormFieldHtml(field) {
  const value = field.value ?? '';
  const required = field.required ? 'required' : '';
  const placeholder = field.placeholder ? ` placeholder="${esc(field.placeholder)}"` : '';
  const label = esc(field.label);
  if (field.type === 'select') {
    return `<label class="pv-form-field"><span>${label}</span><select class="field-select" name="${esc(field.name)}" ${required}>${(field.options || []).map(option => {
      const optionValue = typeof option === 'string' ? option : option.value;
      const optionLabel = typeof option === 'string' ? option : option.label;
      return `<option value="${esc(optionValue)}" ${optionValue === value ? 'selected' : ''}>${esc(optionLabel)}</option>`;
    }).join('')}</select></label>`;
  }
  if (field.type === 'textarea') {
    return `<label class="pv-form-field"><span>${label}</span><textarea class="field-textarea" name="${esc(field.name)}" rows="${field.rows || 3}"${placeholder} ${required}>${esc(value)}</textarea></label>`;
  }
  const type = field.type || 'text';
  const dataAttrs = field.datepicker ? ' data-jdp' : '';
  return `<label class="pv-form-field"><span>${label}</span><input class="field-input" name="${esc(field.name)}" type="${esc(type)}" value="${esc(value)}"${placeholder}${dataAttrs} ${required}></label>`;
}

function pvOpenFormDialog(anchor, title, fields, onSubmit, width = 280) {
  const popEl = pop.open(anchor, title, `<form class="pv-form-dialog" style="display:flex;flex-direction:column;gap:10px">${fields.map(pvFormFieldHtml).join('')}<div class="pv-form-error" role="alert" style="color:var(--c-urgent);font-size:11px;min-height:14px"></div><button type="submit" class="tb-btn tb-btn-primary">تایید</button></form>`, width);
  const form = popEl?.querySelector('form');
  form?.addEventListener('submit', event => {
    event.preventDefault();
    const data = {};
    fields.forEach(field => {
      const element = form.elements.namedItem(field.name);
      data[field.name] = element ? element.value : '';
    });
    const missing = fields.filter(field => field.required && !String(data[field.name] || '').trim());
    if (missing.length) {
      const error = form.querySelector('.pv-form-error');
      if (error) error.textContent = 'لطفاً فیلدهای الزامی را تکمیل کنید.';
      return false;
    }
    return onSubmit(data, form);
  });
  return popEl;
}
