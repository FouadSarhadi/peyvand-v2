# CRM build plan

_Product reference: [CRM](https://samatoos.ir/crm/)_

## Product purpose

Manage customer identity, weighted sales opportunities, products/pricing/discounts, contracts and guarantees, payment phases, tickets, and customer communication. The demo should center on the customer relationship rather than a generic kanban and inbox.

## Primary users

- Sales representative
- Sales manager
- Support agent
- Finance user
- Customer/contact person

## Core use cases

1. Register a person or organization with representative and contact details.
2. Create an opportunity with products, quantities, prices, discounts, stage weight, and expected value.
3. Move the opportunity through needs analysis, quotation, negotiation, and contract.
4. Register the contract, guarantee, and payment phases.
5. Record payments and remaining balance.
6. Open and respond to customer tickets.
7. Review the complete customer history and team sales report.

## Current baseline and gap

CRM already has chat, a sales board, customer/contract/ticket records, new-record creation, and reports. The main missing capability is a coherent customer-centered view and the financial logic of opportunities, discounts, weighted value, and payment phases.

## Domain data

- `Customer`: id, type, organization, representative, contact, address, owner
- `Opportunity`: customerId, products, stage, probability, expectedClose, owner
- `OpportunityLine`: product, quantity, unitPrice, discount, lineTotal
- `Contract`: customerId, opportunityId, value, guarantees, status
- `PaymentPhase`: contractId, dueDate, amount, method, status, paidAt
- `Ticket`: customerId, subject, priority, assignee, status, responses
- `Activity`: customerId, call, meeting, note, task, timestamp

## Product-specific components

- `Customer360`: customer identity and all related opportunities, contracts, tickets, payments, and activities
- `OpportunityFinancials`: product lines, quantity, unit price, discount, weighted stage value, and totals
- `PaymentSchedule`: due/paid/overdue payment phases and remaining balance
- `TicketWorkspace`: ticket priority, response history, status, and assignment
- `SalesGoalReport`: weighted pipeline and achieved goals by owner/team

## Business rules to demonstrate

- Line total = quantity × unit price − discount.
- Weighted opportunity value = total × stage probability.
- Contract value must reconcile with the accepted opportunity total.
- Paid phases reduce the remaining balance; overdue unpaid phases remain visible.
- Ticket history belongs to the customer and remains after opportunity completion.
- Reports distinguish expected weighted value from signed contract value.

## Golden demo scenario

1. Open Avin Company in Customer360.
2. Add two products to its opportunity and apply a discount.
3. Verify line totals and weighted pipeline value update.
4. Move the opportunity to contract and create a guarantee.
5. Register the first payment and show the remaining balance.
6. Open a customer ticket, add a response, and close it.
7. Review the customer timeline and sales report.

## Implementation slices

1. Add stable customer IDs and selectors linking current inbox, project, messenger, and report data.
2. Add Customer360 and opportunity financial calculations.
3. Add contract/payment schedule and ticket workspace.
4. Add tests for discount math, weighted value, payment balance, and cross-view customer identity.

## Acceptance criteria

- The same customer ID connects every related record.
- Discount, weighted-value, and balance calculations are correct in UI and CSV export.
- The golden scenario does not require unrelated records or manual duplication.
- Sales reports reflect updated opportunity and payment data.

## Do not build

- Warehouse management as a core CRM screen
- Generic BPMS monitoring in place of sales execution
- Real payment gateways, SMS, or external customer portals
- A second customer dataset per view
