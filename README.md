# Peyvand modular ERP demo widgets

The monolithic Peyvand demo has been migrated to a modular source tree. A small Node/esbuild pipeline generates the full ERP widget, standalone feature widgets, and catalog-aligned multi-module product variants, all as self-contained HTML files suitable for iframe deployment.

## Quick start

Use Node.js 22 or newer and pnpm:

```sh
pnpm install
pnpm build
pnpm test
pnpm test:browser
```

`pnpm install` deliberately skips dependency lifecycle scripts (`ignoreScripts: true`). The build invokes esbuild’s platform binary directly, so its postinstall script is not required. Runtime widgets have no external JavaScript dependencies.

Useful commands:

```sh
# Full and all ten standalone entries, minified
pnpm build

# Only the full widget
pnpm build -- --only=full

# Only selected standalone entries
pnpm build -- --only=workflow
pnpm build -- --only=form,project

# Unminified output for debugging
pnpm build -- --no-minify --only=full

# Rebuild all entries and run structural/runtime smoke tests
pnpm test

# Start the compression-enabled staging server on port 4173
pnpm preview

# Run real Chromium tests against the staging server
pnpm test:browser

# Run structural and browser suites together
pnpm test:all
```

The browser suite uses an installed Chrome/Chromium when available, or Playwright’s managed Chromium. Set `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` to override the executable. Install the managed browser with `pnpm exec playwright install chromium`.

## Build outputs

Generated files are written to `dist/` (ignored by Git and safe to recreate):

- `peyvand-full.html` — complete ERP demo
- `peyvand-dashboard.html`
- `peyvand-create-doc.html`
- `peyvand-inbox.html`
- `peyvand-project.html`
- `peyvand-form.html`
- `peyvand-workflow.html`
- `peyvand-messenger.html`
- `peyvand-performance.html`
- `peyvand-more-features.html`
- `peyvand-modules.html`
- `peyvand-workflow-leave.html` — first configuration-driven feature variant
- `peyvand-bpms.html` — form builder + purchase workflow
- `peyvand-crm.html` — customer conversation + sales-opportunity pipeline
- `peyvand-personnel.html` — leave form + performance/attendance
- `peyvand-documentation-system.html` — archive inbox
- `peyvand-meeting-management-system.html` — meeting workflow + action items
- `peyvand-project-managment.html` — full project-management demo

Every stable entry also has a content-hashed copy under `dist/assets/`. `dist/manifest.json` maps entries and images to their hashed URLs. The full build additionally emits on-demand JavaScript chunks under `dist/assets/chunks/`.

Standalone entries start directly in their feature, include only that feature’s markup/logic, hide the ERP sidebar, and are substantially smaller than the full build. The full build preserves dashboard-first navigation and lazy DOM mounting on first view open.

## Source layout

```text
src/
  core/
    page.html                 # Document/shell template with build placeholders
    css/                      # Shared and optional CSS fragments
    js/
      utils.js                # q/qq/esc, overlay and tooltip helpers
      guide.js                # Shared guide system
      popover.js              # Shell-embedded popup system
      runtime.js              # Module registry, navigation, topbar, search
      sidebar.js              # Sidebar and search-result UI
      events.js               # Core delegation and module event dispatch
      init.js                 # Configurable full/single startup and history
      dnd.js                  # Optional form/project drag-and-drop
      jdp.js                  # Optional Jalali date picker
      fullscreen.js           # Native and iframe fullscreen
      lazy.js                 # Full-build-only on-demand loader and prefetch
      note.js                 # Fullscreen annotation observer

  modules/
    dashboard/
      module.json             # ID, guide, topbar metadata
      nav.html
      topbar.html
      view.html
      styles.css
      logic.js
      events.js
      register.js             # Mount/init/search/topbar/close hooks
    create-doc/
    inbox/
    project/
    form/
    workflow/
    messenger/
    performance/
      shared.js               # Shared dashboard/performance chart code
    more-features/
    modules/
```

Modules register with `registerPeyvandModule(id, hooks)`. Supported hooks include:

- `mount()` — first-open template/DOM initialization
- `init()` — instance startup, such as global listeners
- `onOpen()` — every time the view opens
- `renderTopbar()` — custom toolbar rendering
- `search(add)` — module-owned search entries
- `handleClick(event)` — module-owned delegated actions; return `true` when handled
- `close()` — close module-owned menus/popups during reset/Escape

Core navigation, guide order, topbar visibility, and search are derived only from registered modules. This prevents standalone builds from retaining hidden copies of unrelated features.

## Optional dependencies

- `form` and `project` include the Jalali date picker and drag-and-drop system.
- `dashboard` and `performance` include `modules/performance/shared.js`.
- `more-features` and `modules` include shared feature-card styles.

The build reads only `src/`. `scripts/migrate_from_monolith.py` is a one-time extraction utility, not part of normal development. **Do not rerun it after editing `src/` unless you intentionally want to replace the modular source.**

## CSS ordering

Extracted CSS fragments contain `@pv-order` annotations. The build sorts them before minification so the full build preserves the original cascade. Keep these annotations when editing rules. New module-specific rules can use a later order value; shared responsive/mixed rules currently live in `src/core/css/core.css`.

## Variants

Product variants live in `variants/*.json` and reuse modules rather than copying them. Single-module variants use the original `{module,title,options,guide}` format. Multi-module variants use:

```json
{
  "initialView": "form-view",
  "modules": [
    {
      "module": "form",
      "navLabel": "فرم‌ساز",
      "options": { "preset": "purchase" },
      "guide": { "title": "…", "text": "…", "mascot": "…" }
    },
    {
      "module": "workflow",
      "navLabel": "طراحی فرآیند",
      "options": { "preset": "purchase" },
      "guide": { "title": "…", "text": "…", "mascot": "…" }
    }
  ]
}
```

Every variant receives stable and hashed HTML files plus manifest entries for `baseModules`, `moduleOptions`, and `initialView`. Multi-module variants keep the sidebar for switching features; single-module variants hide it.

### Live product mapping

The mapping follows the seven dedicated pages on [samatoos.ir](https://samatoos.ir/):

| Product page | Widget entry | Included behavior |
|---|---|---|
| [اتوماسیون اداری پیوند](https://samatoos.ir/office-automation/) | `peyvand-full.html` | Complete office-automation ERP demo |
| [سامانه مدیریت فرآیند کار (BPMS)](https://samatoos.ir/bpms/) | `peyvand-bpms.html` | Purchase form builder and purchase approval workflow |
| [سامانه CRM](https://samatoos.ir/crm/) | `peyvand-crm.html` | Customer conversation and sales-opportunity pipeline from lead to contract |
| [سامانه پرسنلی](https://samatoos.ir/personal-system/) | `peyvand-personnel.html` | Leave form plus performance, goals, attendance, and feedback |
| [سامانه آرشیو اسناد](https://samatoos.ir/documentation-system/) | `peyvand-documentation-system.html` | Archive folder with document details and folder management |
| [سامانه مدیریت جلسات](https://samatoos.ir/meeting-management-system/) | `peyvand-meeting-management-system.html` | Meeting invitation/approval workflow and action-item tracking |
| [سامانه مدیریت پروژه](https://samatoos.ir/project-managment/) | `peyvand-project-managment.html` | Kanban, scrum, gantt, and waterfall project views |

Performance evaluation and HR currently link to homepage sections rather than dedicated pages, so no separate variants are generated for them yet.

`workflow-leave.json` remains as a smaller feature-level pilot. New product variants should use the catalog mapping above rather than arbitrary preset names.

### Variant options

- `form.options.preset`: `leave`, `purchase`, or another `FORM_CATALOG` key
- `workflow.options.preset`: `leave`, `purchase`, `contract`, or the new `meeting` workflow
- `project.options.mode`: `kanban`, `scrum`, `gantt`, or `waterfall`
- `project.options.dataSet`: `crm` for sales opportunities or `meeting` for action items
- `inbox.options.folder`: `inbox`, `sent`, `deleted`, or `archive`
- `performance.options.period`: `month`, `quarter`, `half`, or `year`
- `messenger.options.dataSet`: `crm` for customer/sales threads
- `messenger.options.thread`: initial chat thread

Build only a selected variant with `pnpm build -- --only=crm`, or include all variants in `pnpm build`. Prefer configuration and data changes over copying module directories.

## Runtime lazy loading

The full build now lazy-loads inbox, project, form, workflow, and performance implementations while preserving all initial HTML and CSS. Its initial gzip size is approximately **44.4KiB**, down from **64.2KiB** before runtime splitting.

Chunks are content-hashed and recorded in `dist/manifest.json`:

- `inbox`
- `workflow`
- `performance`
- `form-project` — project and form share drag-and-drop and Jalali dependencies in one evaluation scope

Navigation loads a chunk before mounting its view. Hover/focus prefetch and idle prefetch warm the cache without mounting views. Set `window.__pvDisableIdlePrefetch = true` before widget initialization to disable idle warming during development or network tests. Standalone and variant builds remain fully eager and do not include the lazy loader.

Chunks are trusted same-origin build artifacts evaluated in the shared module scope. If you deploy a Content Security Policy, ensure it permits this loader alongside the existing inline scripts; a strict policy that disallows `unsafe-eval` will require a different chunk-evaluation strategy.

## Caching and compression

Two deployment modes are generated:

- Stable HTML entries use `Cache-Control: no-cache`, allowing ETag/Last-Modified revalidation and `304 Not Modified` responses without changing iframe URLs.
- Hashed HTML and image assets use long-lived immutable caching.

The build copies only canonical `pic/*.webp` files, hashes them, and shares them across all widget entries. Duplicate source folders are not copied.

See [deploy/CACHING.md](deploy/CACHING.md) for gzip/Brotli, Apache/WordPress, Nginx, cache verification, and duplicate-asset deployment guidance. Upload the contents of `dist/`, including dotfiles, rather than the whole repository.

## Verification

`pnpm test` rebuilds every entry and verifies:

- JavaScript parsing, stable/hashed identity, and asset existence
- Full and standalone initialization, navigation, mounting, and feature interactions
- Browser back/forward/soft-refresh and workflow popups
- Variant metadata, multi-module navigation, and product-specific presets/modes/folders/threads
- Iframe fullscreen enter/exit, transparent wrapping, parent messages, and shell restoration
- Standalone isolation and smaller payloads
- Exactly ten shared images and cache configuration files
- Gzip budgets (70 KiB full, 36 KiB standalone, 45 KiB multi-module) and deterministic rebuilds

`pnpm test:browser` runs real Chromium checks through [tests/browser/widget.spec.mjs](tests/browser/widget.spec.mjs):

- Desktop boot screenshots for every full/standalone/variant entry
- Every full-widget view and browser history
- Mobile viewport and popup bounds
- Parent-iframe transparent fullscreen, popup containment, and exit restoration
- On-demand chunks loaded once, shared form/project dependencies, and hover/idle prefetch
- Brotli, gzip, immutable chunks/assets, and `304 Not Modified` revalidation

Screenshots and the HTML report are written to `test-results/` (ignored by Git). The staging server serves `/__parent__?module=workflow` as an iframe integration fixture.

The [CI workflow](.github/workflows/ci.yml) runs both suites on Ubuntu, installs Playwright Chromium, and uploads `dist/` plus browser artifacts on every push and pull request. Real-device and live WordPress review is still required before production deployment.

## Legacy files

`peyvand_clean_v3.1.html` and `peyvand_v3_compact.html` remain as reference snapshots. New development belongs in `src/`; do not edit generated files in `dist/` or treat the legacy monolith as the source of truth.
