# Peyvand module expansion plan

_Last updated: 2026-12-03_

For the accuracy-driven follow-up plan and component selection criteria, see [PRODUCT_COMPLETENESS_PLAN.md](PRODUCT_COMPLETENESS_PLAN.md).

## Goal

Expand each base module into a richer, configurable demo without turning the project into a production ERP or forking modules per product. Every new feature must be functional or clearly marked as a demo limitation. Export buttons remain visible but are demo-disabled with the exact tooltip `در ورژن دمو غیرفعال است`; no files are generated.

Current source of truth: `src/` and `variants/`. Do not edit `dist/` or legacy monolithic HTML files.

## 1. Shared expansion approach

### Keep the current boundaries

- **Core:** navigation, shell state, popups, guide, fullscreen, search, lazy loading, shared UI.
- **Base modules:** templates, styles, logic, events, registration, and module-owned data.
- **Variants:** product-specific options, datasets, guide text, navigation labels, and enabled modules.
- **Generated output:** full build, base modules, product demos, presets, and shared hashed assets.

### Options model

Keep current options (`preset`, `mode`, `dataSet`, `period`, `folder`, `thread`, `initialView`) and add options only when they provide real behavior:

```js
options: {
  preset: 'leave',
  dataSet: 'crm',
  features: {
    create: true,
    edit: true,
    delete: true,
    filter: true,
    export: false,
    advancedSettings: false
  },
  permissions: {
    view: true,
    edit: true,
    refer: true,
    delete: false
  },
  display: {
    pageSize: 10,
    compact: false,
    showBadges: true
  }
}
```

Do not add flags for every button. Use feature flags only for optional capabilities. Defaults must preserve current behavior.

### Shared services to add before expanding modules

1. **Demo data service**
   - Module-owned datasets and normalizers
   - Stable IDs, statuses, dates, labels, and permissions
   - Optional product-specific datasets without changing module logic

2. **Reusable CRUD/dialog helpers**
   - Create/edit/detail forms using existing `pop.open()`
   - Validation, required fields, delete confirmation, and duplicate action
   - `form.elements.namedItem(...)` for all field reads

3. **List behavior**
   - Search, sort, filter, pagination, selection, and read/unread states
   - Shared empty states and result counts
   - Table and mobile-card rendering from the same data

4. **Export and reporting helpers**
   - Client-side CSV export and print-friendly detail views
   - Optional report definitions consumed by variants

5. **Permissions and access badges**
   - Display view/edit/refer/delete restrictions
   - Respect disabled actions in both handlers and keyboard navigation

6. **Module capability metadata**
   - Add `features`, `dependencies`, and optional settings schema to module metadata
   - Include optional dependencies only when needed
   - Keep lazy chunks scoped to their modules

## 2. Base-module expansion backlog

### Dashboard

- Create/edit/reorder tasks and mark completion
- Configurable widgets and saved layout in memory or `localStorage`
- Notification filtering and quick actions
- KPI/detail popovers and period selection
- Optional dashboard export and reset-to-default

### Create-doc

- Working create, draft, template, and numbering actions
- Document-type selection and template customization
- Number-pattern preview and validation
- Recent documents, duplicate action, and document settings

### Inbox

- Folder counts, search, sort, and advanced filters
- Read/unread state and batch operations
- Custom columns and saved views
- Pagination and result counts
- Attachment metadata and detail timeline
- CSV export and print detail
- Preserve CRM, personnel, and DMS datasets

### Project

- Project switcher and project-specific boards
- Task create/edit, priority, assignee, deadline, and labels
- Comments/activity history
- Filters and board settings
- WIP limits and scrum story-point options
- Gantt editing and waterfall configuration
- Project export/report view

### Form builder

- Required fields, placeholders, min/max, and option editing
- Duplicate/delete/reorder fields
- Field validation and basic conditional visibility
- Template create/edit/duplicate
- Submission preview and sample data
- Schema export and form settings

### Workflow

- Add/remove/reorder nodes and connectors
- More node types: approval, timer, integration, notification, and condition
- Workflow validation and cycle/orphan checks
- Clone templates and edit preset details
- Simulation history and step inspection
- Import/export workflow JSON and versioning

### Messenger

- Thread search, pin, archive, and mute
- Reply, edit, and delete messages
- Attachment demo and group member management
- Typing indicator and message status
- Thread settings and notification preferences
- Optional persistence in memory or `localStorage`

### Performance

- Custom period comparison and KPI selection
- Goal/target editing and progress recalculation
- Attendance, feedback, and task filters
- Team/person comparison
- Exportable summaries and printable reports
- Optional training/development actions

### More features

- Integration catalog search and category filters
- Connection/configuration modals
- Enable/disable integration status
- Feature details and dependency explanation
- Optional integration health/status cards

### Modules

- Install/configure/uninstall demo flows
- Module dependencies and compatibility checks
- Module settings and permissions
- Bundle comparison and feature search
- Optional module updates/changelog display

## 3. Product-demo enrichment

### BPMS

- Process-instance tracking and status history
- Report-definition editor and process KPI filters
- Form/workflow version selection
- Process export and audit timeline

### CRM

- Customer 360 view with contacts, opportunities, contracts, and tickets
- Product/price-list editor and discount fields
- Ticket assignment, priority, and response workflow
- Sales goals, team comparison, and exportable reports

### Personnel

- Mission, overtime, support, and evaluation request variants
- Employee document/contract timeline
- Attendance and payroll demo calculations
- Loan/advance and benefit request examples

### Document archive

- Batch registration and document versioning
- Classification editor and dynamic code patterns
- Permission templates by role/group
- File-type previews and retention/status history

### Meetings

- Agenda and attendee management
- Invitation/notification scheduling
- Minutes, approval, and action-item assignment
- Meeting progress and attendance reports

### Performance evaluation

- KPI weights and custom criteria
- Self/manager review steps and evidence attachments
- Training needs and development plan
- Person/team/year comparison and export

### HR

- Recruitment/onboarding/offboarding lifecycle detail
- Warning, retirement, settlement, and HSE examples
- Contract/commitment documents and checklists
- Payroll, benefits, and service-history timeline

## 4. Recommended implementation order

### Phase 1 — Shared foundation and high-reuse modules

1. Add the options `features` model and shared CRUD/list helpers.
2. Expand inbox search/filter/read/unread/pagination.
3. Expand project task editing, filters, and board settings.
4. Add workflow clone/edit/validate/export capabilities.
5. Add shared CSV/print helpers and structural tests.

**Why first:** these capabilities are reused by CRM, DMS, personnel, HR, and BPMS.

### Phase 2 — Forms, performance, and communication

1. Add form-field settings, validation, and schema export.
2. Add performance KPI/target editing and comparison.
3. Add messenger thread/message management.
4. Add dashboard customization and task quick actions.

### Phase 3 — Product-specific completion

1. Add CRM customer 360 and ticket workflow.
2. Add DMS batch registration, versions, and permissions.
3. Add personnel mission/overtime/payroll examples.
4. Add meeting agenda/attendee/report flows.
5. Add evaluation KPI weights and training plans.
6. Add HR lifecycle checklists and service history.

### Phase 4 — Remaining modules and polish

1. Complete create-doc numbering/templates.
2. Add integration and module configuration flows.
3. Add visual-regression baselines and cross-browser checks when requested.
4. Revisit payload budgets and lazy-loading behavior only after measuring.

## 5. Recommended first sprint

**Status: completed in the current expansion sprint.** The following vertical slice is implemented and covered by structural tests:

1. Shared `features` options and dialog/list helpers
2. Inbox search, read/unread, sorting, pagination, and CSV export
3. Project task edit dialog, priority, deadline, board filters, and CSV export
4. Workflow clone, node add/delete, validation, and JSON export
5. Updated `bpms`, `documentation-system`, and `project-managment` variants

The next sprint should begin Phase 2: form-field settings/validation, performance KPI/target editing, messenger thread management, and dashboard customization.

## 6. Acceptance criteria per module

A module is “complete enough for a demo” when it has:

- Its primary workflow plus **3–5 meaningful related features/options**
- No dead controls; every action works or is explicitly marked as a demo limitation
- Correct module registration, search entries, guides, and topbar behavior
- Desktop, mobile, RTL, and keyboard-accessible behavior
- Structural tests and requested browser/CI verification
- Appropriate full and standalone builds with no missing dependencies
- Updated `README.md`, `ARCHITECTURE.md`, `AGENTS.md`, `variants/README.md`, and `IMPLEMENTATION_LOG.md`

Avoid adding features solely to increase counts. Prefer a coherent workflow and useful product-specific examples.
