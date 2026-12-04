function handleEmployeeClick(e) {
  const select = e.target.closest('[data-employee-select]');
  if (select) { e.stopPropagation(); S.selectedEmployeeId = select.dataset.employeeSelect; renderEmployeeView(); return true; }
  const request = e.target.closest('[data-employee-request]');
  if (request) { e.stopPropagation(); openEmployeeRequest(request); return true; }
  const approve = e.target.closest('[data-employee-approve-request]');
  if (approve) { e.stopPropagation(); approveEmployeeRequest(approve.dataset.employeeApproveRequest); return true; }
  const generate = e.target.closest('[data-employee-generate]');
  if (generate) { e.stopPropagation(); generateEmployeePayslip(); return true; }
  const payment = e.target.closest('[data-employee-loan-payment]');
  if (payment) { e.stopPropagation(); registerLoanPayment(); return true; }
  const exportButton = e.target.closest('[data-employee-export]');
  if (exportButton) { e.stopPropagation(); exportEmployeePayroll(); return true; }
  return false;
}
