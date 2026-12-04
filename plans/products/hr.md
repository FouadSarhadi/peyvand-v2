# HR build plan

_Product reference: [Module catalog](https://samatoos.ir/#modules)_

## Product purpose

Manage the employee service lifecycle: recruitment, onboarding, contracts, service history, training, warnings, HSE cases, retirement, settlement, and offboarding. This is broader than personnel/payroll operations and should be built around cases, stages, documents, and checklists.

## Primary users

- HR specialist
- Employee/candidate
- Direct manager
- Finance/settlement officer
- HSE/compliance reviewer

## Core use cases

1. Register a candidate, interview, contract, and onboarding checklist.
2. Maintain employee identity, contract, commitments, and service events.
3. Track training, warnings, corrective actions, and HSE cases.
4. Process resignation or retirement with required reviews.
5. Complete financial/asset settlement and close the service record.
6. Review service history and lifecycle reports.

## Current baseline and gap

HR has records, requests, performance, lifecycle workflows, and HR/payroll communication. It needs a case-based lifecycle view that shows prerequisites, documents, checklist completion, and final closure—not merely separate workflow presets.

## Domain data

- `EmployeeCase`: id, employeeId, type, stage, owner, status, openedAt, closedAt
- `ServiceEvent`: employeeId, recruitment, contract, promotion, warning, training, retirement, timestamp
- `CaseChecklist`: caseId, item, required, completed, assignee, evidence
- `CaseDocument`: caseId, type, version, signer, status
- `Settlement`: caseId, financialItems, assetItems, approvedBy, approvedAt
- `HseCase`: employeeId, risk, correctiveAction, reviewer, status

## Product-specific components

- `EmployeeLifecycleTimeline`: service events from recruitment to closure
- `CaseWorkspace`: case type, current stage, owner, checklist, documents, and next action
- `OnboardingChecklist`: contract, commitments, identity documents, training, and access
- `WarningHsePanel`: warning/HSE details, corrective action, evidence, and review
- `SettlementChecklist`: financial and asset clearance before service closure
- `ServiceHistory`: printable chronological employee record

## Business rules to demonstrate

- Each case type has its own required stages and checklist items.
- A case cannot advance while a required prerequisite is incomplete.
- Warning and HSE cases remain in service history after closure.
- Settlement requires both financial and asset clearance.
- Closed service records become read-only except for adding an audited note.
- Personnel/payroll data is referenced, not duplicated as a second HR model.

## Golden demo scenario

1. Open a recruitment case and complete interview, contract, and onboarding items.
2. Show the employee entering active service with a timeline entry.
3. Open an HSE case, assign a corrective action, and close it after evidence review.
4. Start retirement and show the case blocked until financial and asset clearance.
5. Complete settlement and close the service record.
6. Print the full service history.

## Implementation slices

1. Add case types, stage prerequisites, checklists, and service-event data.
2. Add case workspace and lifecycle timeline for recruitment, HSE, warning, and retirement.
3. Add settlement and closure rules.
4. Add tests for prerequisite blocking, checklist completion, service history, and closure locking.

## Acceptance criteria

- Recruitment, HSE, and retirement cases have visibly different requirements.
- Cases cannot bypass required stages or settlement.
- Service history includes every case and event exactly once.
- HR and personnel remain distinct while referencing the same employee identity.

## Do not build

- A duplicate payroll calculator or attendance calendar
- Real recruitment websites, payment transfers, or hardware integrations
- A single generic workflow for every HR case type
- A second unrelated employee identity model
