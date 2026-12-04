function searchEmployee(add) {
  S.employees.forEach(employee => add(`${employee.name} ${employee.id}`, 'employee-view', null, 'پرونده و حقوق کارمند'));
  ['فیش حقوقی','مانده مرخصی','اضافه‌کار','دورکاری','قسط وام'].forEach(title => add(title, 'employee-view', null, 'پرونده و حقوق کارمند'));
}

registerPeyvandModule('employee-view', {
  mount: renderEmployeeView,
  search: searchEmployee,
  handleClick: handleEmployeeClick
});
