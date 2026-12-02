# Peyvand modular architecture

## Purpose

Peyvand is a Persian RTL ERP demo embedded in browser/window chrome. The source is modular so the same implementation can produce a complete ERP widget and smaller standalone widgets for individual product pages.

Runtime output remains self-contained HTML with inline CSS/JavaScript. No framework or external runtime library is required.

## Source of truth

Current development is in `src/` and `scripts/build.mjs`.

- `peyvand_clean_v3.1.html` and `peyvand_v3_compact.html` are legacy references.
- `dist/` is generated output and must not be edited.
- `scripts/migrate_from_monolith.py` is the one-time migration utility, not a normal build step.

See [README.md](README.md) for commands and [AGENTS.md](AGENTS.md) for editing constraints.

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

Stable filenames support revalidation. Hashed files under `assets/` support immutable caching.

## Core systems

### `src/core/page.html`

Contains the document, SVG sprite, window/browser chrome, sidebar frame, topbar frame, guide overlay, badges, and placeholders for selected module markup.

Placeholders are replaced only at build time. The build fails if any `__PV_...__` placeholder remains.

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

## Testing

`scripts/test-build.mjs` rebuilds all entries and verifies:

- Stable and hashed files exist and match byte-for-byte
- Every inline script parses
- Every referenced hashed asset exists
- Full and standalone initialization
- All ten full-widget navigation paths and view mounts
- Feature interactions, browser back/forward/soft-refresh, notifications, and workflow popups
- Iframe fullscreen enter/exit, transparent wrapping, parent messages, and shell restoration
- Standalone isolation and smaller payloads
- Exactly ten shared images and deployment config files

The tests use jsdom and are not visual/browser rendering tests. Browser verification remains necessary for layout, DnD feel, fullscreen scaling, mobile behavior, and the parent iframe protocol.

## Deferred work

Runtime lazy JavaScript imports are intentionally not part of the first migration. The current full build downloads all module code but retains first-open DOM mounting. Product entries already avoid downloading unrelated modules.

Future runtime splitting should preserve the verified registry and cache model and should use content-hashed chunks with prefetching to hide first-open latency.
