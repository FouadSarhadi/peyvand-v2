# Competitor-backed demo simplification plan

_Last updated: 2026-12-04_

## Rules

- Exports remain visible but demo-disabled with the exact tooltip **در ورژن دمو غیرفعال است**. No files are generated.
- Add one recognizable workflow improvement per product, not another dashboard or integration catalog.
- Use authentic Persian terminology, Jalali dates, RTL layouts, and simulated external effects.
- Each addition needs a golden-path structural test and a local commit before moving to the next product.

## Per-product map

| Product | Benchmark pattern | Small implementation |
|---|---|---|
| Office correspondence | [NewgenONE](https://newgensoft.com/platform/document-management/), [Laserfiche](https://www.laserfiche.com/products/document-and-records-management/), [Power Automate](https://www.microsoft.com/en-us/power-platform/products/power-automate) | SLA escalation on referred letters and readable direction/year/sequence indicator codes |
| BPMS | [Camunda](https://camunda.com/platform/), [Appian](https://appian.com/products/platform/process-automation/business-process-management-bpm), [Nintex](https://www.nintex.com/platforms/) | Simulated SLA escalation to a senior manager with audit history |
| CRM | [Salesforce Sales Cloud](https://www.salesforce.com/sales/cloud/), [HubSpot Sales Hub](https://www.hubspot.com/products/sales), [Dynamics 365 Sales](https://www.microsoft.com/en-us/dynamics-365/products/sales) | Next-follow-up strip with owner, Jalali date, overdue state, and activity history |
| Personnel/payroll | [ADP Payroll](https://www.adp.com/what-we-offer/payroll), [Gusto Payroll](https://gusto.com/product/payroll), [BambooHR Payroll](https://www.bamboohr.com/platform/payroll/) | Current-vs-previous payroll delta and overtime/deduction anomaly flag |
| Document archive | [SharePoint](https://www.microsoft.com/en-us/microsoft-365/sharepoint/collaboration), [M-Files](https://www.m-files.com/), [Laserfiche](https://www.laserfiche.com/products/document-and-records-management/) | Check-out/check-in editing lock with owner and permission enforcement |
| Meetings | [Decisions](https://www.meetingdecisions.com/), [Boardable](https://boardable.com/features/), [Diligent Boards](https://www.diligent.com/products/boards) | Decision log with proposed/final/rejected states and source agenda item |
| Project management | [Asana](https://asana.com/product), [Jira](https://www.atlassian.com/software/jira/features), [ClickUp](https://clickup.com/features) | Assignee workload strip from open tasks and overload indication |
| Performance evaluation | [Lattice Reviews](https://lattice.com/platform/performance/reviews), [Culture Amp Perform](https://www.cultureamp.com/platform/perform), [15Five Perform](https://www.15five.com/products/perform) | Largest self-versus-manager score gap with evidence-comment prompt |
| HR lifecycle | [Workday HCM](https://www.workday.com/en-us/products/human-capital-management.html), [SAP SuccessFactors](https://www.sap.com/products/hcm.html), [BambooHR](https://www.bamboohr.com/platform/) | Effective-dated promotion/transfer/exit timeline with before/after job details |

## Excluded

- Real exports, backend persistence, AI scoring, OCR, PKI, SMS/payment gateways, hardware integrations
- Full Gantt/critical-path engines, CPQ, territory management, succession planning, ATS, benefits administration
- Generic feature additions that do not improve a product’s recognizable golden path
