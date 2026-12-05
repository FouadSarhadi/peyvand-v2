# Peyvand modular architecture

## Purpose

Peyvand is a Persian RTL ERP demo embedded in browser/window chrome. The source is modular so the same implementation can produce a complete ERP widget and smaller standalone widgets for individual product pages.

Runtime output remains self-contained HTML with inline CSS/JavaScript. No framework or external runtime library is required.

## Source of truth

Current development is in `src/` and `scripts/build.mjs`.

- `peyvand_clean_v3.1.html` and `peyvand_v3_compact.html` are legacy references.
- `dist/` is generated output and must not be edited.
- `scripts/migrate_from_monolith.py` is the one-time migration utility, not a normal build step.

See [README.md](README.md) for commands, [AGENTS.md](AGENTS.md) for editing constraints, and [IMPLEMENTATION_LOG.md](IMPLEMENTATION_LOG.md) for the chronological separation summary and important file map.

## Build pipeline

For every entry, `scripts/build.mjs`:

1. Selects `full` or one standalone module.
2. Reads `src/core/page.html` and injects only selected nav items, topbars, and view/template fragments.
3. Sets the initial view and adds `pv-single-module` to standalone documents.
4. Collects core and module CSS fragments, sorts their `@pv-order` values, and minifies them.
5. Concatenates core systems and selected module logic/events/registration into the main IIFE.
6. Includes optional Jalali date picker and drag-and-drop code only for `form` and `project`.
7. Includes performance-shared chart code only for `dashboard` and `performance`.
8. Minifies JavaScript with the esbuild platform binary.
9. Hashes canonical guide images and rewrites all widget references to those shared URLs.
10. Writes a stable HTML entry, an identical content-hashed HTML entry, and `manifest.json`.
11. Copies Apache/Nginx/caching deployment guidance into `dist/`.
12. For the full build, emits four hashed lazy chunks and excludes their implementations from the initial application script while retaining all initial HTML/CSS.

Stable filenames support revalidation. Hashed files under `assets/` support immutable caching.

## Output layout

Generated artifacts are compartmentalized by purpose:

- `dist/index.html` — generated catalog of all builds
- `dist/peyvand-full.html` — complete office-automation demo (unchanged stable URL)
- `dist/modules/<module>.html` — base feature modules
- `dist/products/<variant>/index.html` — catalog product demos
- `dist/presets/<preset>/index.html` — focused feature presets
- `dist/assets/` — shared hashed HTML, chunks, and guide images

Source variants live in `variants/catalog/` for product demos and `variants/presets/` for focused alternatives. `dist/manifest.json` and the generated catalog are the authoritative ways to locate outputs; do not construct flat `peyvand-*.html` URLs manually.

## Core systems

### `src/core/page.html`

Contains the document, SVG sprite, window/browser chrome, sidebar frame, topbar frame, guide overlay, badges, and placeholders for selected module markup.

Placeholders are replaced only at build time. The build fails if any `__PV_...__` placeholder remains.

### `src/core/js/feature-utils.js`

Shared expansion helpers: `pvFeatures()` merges variant feature flags with defaults, `pvListState()` handles query/filter/sort/pagination, `pvPaginationHtml()` renders page controls, and `pvOpenFormDialog()` builds validated forms. `pvDownloadCsv()` / `pvDownloadText()` intentionally show the demo-disabled tooltip `در ورژن دمو غیرفعال است` and never create files. Modules must read form fields through `form.elements.namedItem(...)`.

### `src/core/js/runtime.js`

Owns:

- `APP_CONFIG` — initial view and single/full mode
- shared sidebar/search state
- `MODULES` and `MODULE_MAP`
- module registration
- first-open mounting
- view navigation
- generic/custom topbar dispatch
- module-owned search dispatch
- shared overlay cleanup

Each module supplies metadata through its generated `PV_MODULE_META` entry and implementation hooks through `registerPeyvandModule()`.

### Module registration contract

```js
registerPeyvandModule('example-view', {
  mount() {},          // First-open DOM/template setup
  init() {},           // Widget startup and persistent listeners
  onOpen() {},         // Every time this view opens
  renderTopbar() {},   // Optional custom topbar rendering
  search(add) {},      // Add module-owned search entries
  handleClick(event) {}, // Return true only when handled
  close() {}           // Close module-owned overlays during reset/Escape
});
```

`module.json` owns guide text, mascot, module ID/title, topbar IDs, and `noTopbar` behavior.

### Core events and initialization

`events.js` handles navigation, sidebar search, mobile controls, Escape, keyboard activation, and guide focus trapping, then dispatches clicks to registered modules.

`init.js` no longer assumes every widget is the full ERP:

- Full build starts at `dashboard-view`.
- Standalone builds start at their selected feature.
- Guide order contains only registered modules.
- Browser history and soft refresh use the configured initial view.
- Standalone mode hides the ERP sidebar and mobile hamburger.

### Runtime lazy loading

`src/core/js/lazy.js` is included only in the full build. It fetches same-origin hashed chunks, evaluates them in the shared module scope, and lets registration hooks retain their closures.

`openView()` is asynchronous and request-race-safe. It loads/registers a lazy module before mounting it, while eager standalone entries never invoke the loader.

The full build emits:

- `inbox.<hash>.js`
- `workflow.<hash>.js`
- `performance.<hash>.js`
- `form-project.<hash>.js` — project, form, Jalali picker, and shared drag-and-drop code evaluated together

Project and form share one chunk to preserve dependency scope and avoid duplicate listeners. Performance chart helpers remain in the eager dashboard core, so the performance chunk does not duplicate them.

Hover/focus prefetch loads code without mounting views. Idle prefetch warms all four chunks after initialization. Set `window.__pvDisableIdlePrefetch = true` before initialization to disable idle warming for development or tests.

Chunk evaluation requires CSP permission for `unsafe-eval` if the hosting site enforces a strict Content Security Policy. A future namespace-based loader could remove that requirement if needed.

### Popup and fullscreen invariants

The overlay root is the real `.window-shell`. Popups remain descendants of that shell and use shell-relative scale-aware absolute positioning.

Do not change overlays to fixed body-level positioning or remove `getShellMetrics()`.

Fullscreen moves the real shell into a wrapper. The iframe path recreates a `.hero-visual` environment, scales the shell, and communicates with the parent using `peyvand-fs` / `peyvand-fs-sync`. The framed wrapper background is transparent.

## Modules

| Module | View ID | Important contents/dependencies |
|---|---|---|
| `dashboard` | `dashboard-view` | Tasks, weekly/sales charts, notifications, profile, dashboard performance card; uses performance-shared chart helpers |
| `create-doc` | `create-doc-view` | Static 2×2 document tiles and demo actions |
| `inbox` | `inbox-view` | Folder data, selectable table/cards, resizers, letter details and popovers |
| `project` | `project-view` | Kanban/scrum/gantt/waterfall, task dialog, DnD, Jalali picker |
| `form` | `form-view` | Form catalog, toolbox, 3-step builder, DnD, Jalali picker |
| `workflow` | `workflow-view` | Presets, node rendering/configuration, preview and modal |
| `messenger` | `messenger-view` | Threads, avatars, contacts and chat input |
| `performance` | `performance-view` | Periods, KPI rings, trends, attendance and feedback; uses performance-shared helpers |
| `more-features` | `more-features-view` | Static feature cards and demo actions |
| `modules` | `modules-view` | Static core-module/solution cards |

### Form builder

`formState = {key, step, slots}`. `FORM_CATALOG` owns templates. Rendering covers editing, preview, and success. DnD and the Jalali picker are optional build dependencies shared with project management.

### Workflow builder

`wfState = {step, key, cfg}`. `WF_CATALOG` owns fixed presets and `WF_OPTS` owns dropdown values. Rendering covers configuration, preview, and success. The configuration modal remains inside `#wf-pop-back` within the shell.

### Performance sharing

`modules/performance/shared.js` contains `PERF_DATA`, shared chart/ring helpers, grading, and `donutSegmentPath()`. Both the standalone performance module and dashboard performance card include it; unrelated standalone entries do not.

## CSS

`src/core/css/` contains shared and optional fragments. Each module owns its specific `styles.css`.

Every extracted fragment has an `@pv-order` comment. Sorting these values before minification preserves the original cascade when all modules are present. Mixed responsive rules currently remain in core and are included in every build.

## Assets and caching

Only root `pic/*.webp` files are canonical production inputs. Nested `New folder` copies are ignored by the build.

Images are emitted once under `dist/assets/images/<name>.<hash>.webp`, and every full/standalone entry references the same hashed URL. This provides cross-widget cache reuse and prevents duplicate deployment folders.

See [deploy/CACHING.md](deploy/CACHING.md) for:

- Gzip/Brotli behavior for homepage and iframe text responses
- Stable entry revalidation and `304 Not Modified`
- Immutable hashed HTML/image caching
- Apache/WordPress and Nginx configuration
- Upload and duplicate-asset rules

## Product variants

`variants/*.json` files select one or more base modules and override title, guide, navigation label, and module options. Single-module files use `{module,title,options,guide}`. Multi-module files use `{initialView,modules:[...]}` and retain the sidebar for feature navigation.

The manifest records `baseModules`, `moduleOptions`, and `initialView`. Each variant has stable and hashed HTML output; single-module variants hide the sidebar, while multi-module products keep it.

### Catalog mapping

- Full widget: office automation
- `bpms`: form + workflow + annual process reporting
- `crm`: customer/sales chat, opportunity pipeline, customer/contract/ticket records, and sales reporting
- `personnel`: leave form, monthly performance/attendance, and employee records/contracts
- `documentation-system`: archive records plus document registration, classification, access levels, and generated codes
- `meeting-management-system`: dedicated meeting workflow, action items, agenda/attendee communication, and monthly reports
- `project-managment`: full project demo with all four modes
- `performance-evaluation`: self-review, annual KPI, evaluation workflow, and training plan
- `hr`: employee records, requests, attendance, recruitment/onboarding, offboarding/settlement, and HR/payroll communication

Performance evaluation and HR are included with dedicated variants even though they currently link to homepage sections. Together, these entries cover all nine products.

`workflow-leave` remains as a feature-level pilot. `personnel-mission` and `personnel-review` provide focused mission and evaluation alternatives using the existing form catalog.

### Option-aware registration and data

- Form registration reads `options.preset`.
- Workflow registration reads `options.preset`, including dedicated `meeting`, `evaluation`, `recruitment`, and `offboarding` catalog entries.
- Project registration reads `options.mode` and `options.dataSet`; `crm` and `meeting` provide product-specific Kanban cards.
- Inbox registration reads `options.folder` and `options.dataSet`. The shared store supports CRM customers/contracts/tickets, personnel employees/contracts, and DMS archives while preserving table/detail/search/selection behavior and custom folder menus.
- Performance registration reads `options.period`.
- Messenger registration reads `options.dataSet` and `options.thread`; CRM adds customer and sales contacts, meetings add agenda and attendee contacts, and HR adds HR/payroll contacts.

With `inbox.options.dataSet = "dms"`, `initDocumentRegistration()` adds a **ثبت سند** action. `openDocumentRegistration()` creates a form for title, document type, access level, owner, and notes. Submission prepends a new document to the archive with a sequential `DMS-###` code and a detail view. Named form elements are read through `form.elements.namedItem(...)` to avoid native `form.type`/`form.access` collisions.

Default modules use their original behavior when these options are absent. Product variants are generated eagerly and do not include the full build’s lazy loader.

## Testing

`scripts/test-build.mjs` rebuilds all entries and verifies JavaScript parsing, stable/hashed identity, asset existence, initialization, every full-widget navigation path, module interactions, browser history, variant behavior, iframe fullscreen, standalone isolation, gzip budgets, and deterministic rebuilds.

`scripts/preview-server.mjs` provides production-like staging behavior:

- Brotli/gzip negotiation for text responses
- ETag and `304 Not Modified` revalidation
- Stable `no-cache` entries and immutable hashed assets
- `/__parent__?module=workflow`, an iframe parent fixture with a visible non-black background and parent fullscreen message handling

`tests/browser/widget.spec.mjs` uses Playwright Chromium for desktop screenshots of every entry, full-widget navigation, mobile popup bounds, parent-iframe fullscreen/popup behavior, on-demand chunk loading and reuse, hover/idle prefetch, and staging compression/cache headers. Reports and screenshots are written to `test-results/`.

The [CI workflow](.github/workflows/ci.yml) runs structural and browser suites on Ubuntu and publishes generated widgets and QA artifacts. Live WordPress and real-device review remain necessary before production deployment.

## Deferred work

Runtime lazy loading is implemented for inbox, project, form, workflow, and performance. All nine product demos are now covered, including evaluation and HR. Future work is limited to product-specific content expansion, optional namespace-based chunk evaluation for stricter CSP environments, broader visual-regression coverage, and production performance measurement.
