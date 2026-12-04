function handleCustomerClick(e) {
  const create = e.target.closest('[data-customer-new]');
  if (create) { e.stopPropagation(); openCustomerCreate(create); return true; }
  const merge = e.target.closest('[data-customer-merge]');
  if (merge) { e.stopPropagation(); mergeCustomerDuplicate(); return true; }
  const select = e.target.closest('[data-customer-select]');
  if (select) { e.stopPropagation(); S.crmSelectedCustomerId = select.dataset.customerSelect; S.crmSelectedOpportunityId = crmSelectedOpportunity()?.id; renderCustomerView(); return true; }
  const followUp = e.target.closest('[data-customer-follow-up]');
  if (followUp) { e.stopPropagation(); openCustomerFollowUp(followUp); return true; }
  const addLine = e.target.closest('[data-customer-add-line]');
  if (addLine) { e.stopPropagation(); openCustomerLine(addLine); return true; }
  const payment = e.target.closest('[data-customer-payment]');
  if (payment) { e.stopPropagation(); openCustomerPayment(payment); return true; }
  const ticket = e.target.closest('[data-customer-ticket]');
  if (ticket) { e.stopPropagation(); openCustomerTicket(ticket); return true; }
  const respond = e.target.closest('[data-customer-respond-ticket]');
  if (respond) { e.stopPropagation(); const ticket = crmSelectedCustomer().tickets.find(item => item.id === respond.dataset.customerRespondTicket); if (ticket) respondCustomerTicket(ticket, respond); return true; }
  const close = e.target.closest('[data-customer-close-ticket]');
  if (close) { e.stopPropagation(); const ticket = crmSelectedCustomer().tickets.find(item => item.id === close.dataset.customerCloseTicket); if (ticket) closeCustomerTicket(ticket); return true; }
  const exportButton = e.target.closest('[data-customer-export]');
  if (exportButton) { e.stopPropagation(); exportCustomer360(); return true; }
  return false;
}
