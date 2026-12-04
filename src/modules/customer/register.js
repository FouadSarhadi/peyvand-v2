function searchCustomer(add) {
  S.crmCustomers.forEach(customer => add(customer.name, 'customer-view', null, 'نمای ۳۶۰ مشتری'));
  ['فرصت فروش','تخفیف','قرارداد','پرداخت','تیکت مشتری'].forEach(title => add(title, 'customer-view', null, 'نمای ۳۶۰ مشتری'));
}

registerPeyvandModule('customer-view', {
  mount: renderCustomerView,
  init() {
    q('#customer-view')?.addEventListener('change', event => {
      if (event.target.matches('[data-customer-stage]')) {
        const customer = crmSelectedCustomer(), opportunity = crmSelectedOpportunity(customer);
        opportunity.stage = event.target.value;
        opportunity.probability = {lead:25,negotiation:50,contract:100}[opportunity.stage] || 25;
        opportunity.status = opportunity.stage === 'contract' ? 'signed' : 'open';
        if (opportunity.status === 'signed' && !crmContract(customer)) {
          customer.contracts.push({id:`contract-${customer.id}-${Date.now()}`,title:`قرارداد ${opportunity.title}`,value:opportunity.total,guarantee:'یک سال پشتیبانی',status:'signed',payments:[]});
        }
        crmRecalculateOpportunity(opportunity);
        crmAddActivity(customer, 'تغییر مرحله فرصت فروش');
        renderCustomerView();
      } else if (event.target.matches('[data-customer-opportunity]')) {
        S.crmSelectedOpportunityId = event.target.value;
        renderCustomerView();
      }
    });
  },
  search: searchCustomer,
  handleClick: handleCustomerClick
});
