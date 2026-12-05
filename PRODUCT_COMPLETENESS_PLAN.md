# Product completeness plans

_Last updated: 2026-12-04 · Baseline: `c4e6ee0` (local only)_

## Purpose

The nine Peyvand products share some UI primitives, but they are not the same application. Each product now has an independent build plan based on its own users, use cases, domain data, business rules, and acceptance scenarios. Export buttons remain demo-disabled with `در ورژن دمو غیرفعال است`; no files are generated.

A product is not assigned a new component merely because another product uses a similar visual pattern. Components are added only when they improve that product’s accuracy and golden demo path.

## Independent product plans

| Product | Primary product question | Build plan |
|---|---|---|
| Office automation | How does a letter move from draft to registration, referral, tracking, and archive? | [Office automation plan](plans/products/office-automation.md) |
| BPMS | How does a designed form/workflow become a running, monitored process instance? | [BPMS plan](plans/products/bpms.md) |
| CRM | How do customer identity, opportunities, pricing, contracts, payments, and tickets work together? | [CRM plan](plans/products/crm.md) |
| Personnel | How do employee records, leave, worktime, contracts, loans, and payslips relate? | [Personnel plan](plans/products/personnel.md) |
| Document archive | How are documents coded, versioned, secured, borrowed, returned, and reported? | [Document archive plan](plans/products/documentation-system.md) |
| Meetings | How do agenda, participants, notifications, minutes, approvals, and decisions form one meeting lifecycle? | [Meetings plan](plans/products/meeting-management-system.md) |
| Project management | How do independent projects, members, permissions, tasks, dependencies, and reports stay consistent across views? | [Project management plan](plans/products/project-managment.md) |
| Performance evaluation | How are weighted KPIs, evidence, self/manager scores, approval, and training connected? | [Evaluation plan](plans/products/performance-evaluation.md) |
| HR | How do recruitment, onboarding, service events, warnings, HSE, retirement, settlement, and closure work as cases? | [HR plan](plans/products/hr.md) |

## What each plan contains

- Product purpose and primary users
- Core use cases
- Current baseline and accuracy gap
- Domain entities and fields
- Product-specific components
- Business rules to demonstrate
- One golden end-to-end demo scenario
- Implementation slices
- Acceptance criteria
- Explicit non-goals

Use the individual plan as the source of truth when working on that product. Do not substitute a generic shared-component roadmap for its domain rules.

## Shared implementation guidance

Shared code is allowed only as an implementation detail:

- Reuse the existing shell, popups, forms, tables, charts, kanban, search, and exports where practical.
- Reuse an employee identity across personnel and HR without making the two products identical.
- Reuse stable IDs when records must connect across views.
- Keep module ownership, variant configuration, lazy boundaries, and output structure intact.
- Add a new shared primitive only when at least two independent product plans actually need it.

## Independent sequencing

Products can be implemented and reviewed independently. A useful starting point is one complete golden scenario from one product plan, not a shared component rolled out across all nine products.

For each product:

1. Implement its golden scenario and required data relationships.
2. Verify its domain-specific business rules and non-goals.
3. Add product-specific structural assertions.
4. Review RTL/mobile behavior and requested browser/CI checks.
5. Only then decide whether the next slice in that same product plan is justified.

## Product accuracy boundaries

- **Office automation is not BPMS:** correspondence and referrals differ from process execution.
- **BPMS is not a project board:** it needs definition versions, running instances, assigned tasks, SLA, and history.
- **CRM is not generic sales kanban:** pricing, discounts, weighted value, contracts, guarantees, payments, and tickets matter.
- **Personnel is not HR:** personnel focuses on worktime, leave, contracts, loans, and payslips; HR focuses on lifecycle cases and service history.
- **Archive is not create-doc:** archive focuses on versions, permissions, classification, borrowing, and retrieval.
- **Meetings are not just action boards:** agenda, attendance, minutes approval, notifications, and decision assignees are required.
- **Project views are not separate datasets:** all views must show the same project/task state.
- **Evaluation is not a dashboard alone:** weighted scores, evidence, review roles, approval, and training define the result.
- **HR cases are not one generic workflow:** recruitment, warning/HSE, retirement, and settlement have different prerequisites.

## Non-goals for all products

- Real authentication, backend persistence, payment/SMS gateways, or hardware integration
- A generic UI framework or external runtime dependency
- Feature additions unsupported by the product plan
- Duplicating domain records across views
- Claiming production readiness without final product-page and browser review

## Verification baseline

The current implementation passes all 22 structural entries. These plans are documentation only; no product code has been changed for this planning step.
