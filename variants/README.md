# Variant sets

The variant source is split by purpose so product work and feature experiments stay separate.

## `catalog/`

Product-specific demos aligned with the live catalog:

- `bpms.json` — form builder, approval workflow, and process reporting
- `crm.json` — customer conversations, opportunities, records, contracts, tickets, and sales reporting
- `personnel.json` — leave requests, performance, employee records, and contracts
- `documentation-system.json` — archive records and coded document registration
- `meeting-management-system.json` — meeting workflow, agenda, attendees, action items, and reports
- `project-managment.json` — full project-management demo
- `performance-evaluation.json` — self-review, KPI, evaluation workflow, and training plan
- `hr.json` — records, requests, attendance, recruitment/onboarding, offboarding/settlement, and HR/payroll communication

Build output: `dist/products/<variant>/index.html`.

## `presets/`

Smaller feature-level presets and focused alternatives:

- `workflow-leave.json`
- `personnel-mission.json`
- `personnel-review.json`

Build output: `dist/presets/<preset>/index.html`.

## Other output sets

- `dist/peyvand-full.html` — complete office-automation widget (stable URL unchanged)
- `dist/modules/<module>.html` — base feature modules
- `dist/assets/` — shared content-hashed HTML, JavaScript chunks, and guide images
- `dist/index.html` — generated catalog of all outputs

`dist/manifest.json` is the authoritative map of stable and hashed URLs. Use it rather than constructing paths manually.
