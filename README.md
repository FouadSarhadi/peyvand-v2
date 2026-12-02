# Peyvand modular ERP demo widgets

The monolithic Peyvand demo has been migrated to a modular source tree. A small Node/esbuild pipeline generates the same full ERP widget and ten standalone product widgets, all as self-contained HTML files suitable for iframe deployment.

## Quick start

Use Node.js 22 or newer and pnpm:

```sh
pnpm install
pnpm build
pnpm test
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
```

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

Every stable entry also has a content-hashed copy under `dist/assets/`. `dist/manifest.json` maps entries and images to their hashed URLs.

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

Prefer configuration and data changes inside a module over copying a module directory. Guide content belongs in `module.json`; templates, logic, and styles already have separate files. Additional product entry presets can be added to the build without changing the core runtime.

Runtime lazy imports are intentionally deferred until the verified modular baseline is stable. The current full build still downloads all module code but mounts heavy view DOM only on first use.

## Caching and compression

Two deployment modes are generated:

- Stable HTML entries use `Cache-Control: no-cache`, allowing ETag/Last-Modified revalidation and `304 Not Modified` responses without changing iframe URLs.
- Hashed HTML and image assets use long-lived immutable caching.

The build copies only canonical `pic/*.webp` files, hashes them, and shares them across all widget entries. Duplicate source folders are not copied.

See [deploy/CACHING.md](deploy/CACHING.md) for gzip/Brotli, Apache/WordPress, Nginx, cache verification, and duplicate-asset deployment guidance. Upload the contents of `dist/`, including dotfiles, rather than the whole repository.

## Verification

`pnpm test` rebuilds every entry and verifies:

- JavaScript parsing
- Stable/hashed identity and asset existence
- Full and standalone initialization
- Every full-widget navigation path and view mount
- Feature interactions, browser back/forward/soft-refresh, notifications, and workflow popups
- Iframe fullscreen enter/exit, transparent wrapping, parent messages, and shell restoration
- Standalone module isolation and smaller payloads
- Exactly ten shared images and cache configuration files

These are jsdom structural/runtime tests, not browser screenshot or visual-regression tests. Perform browser checks for layout, fullscreen scaling, RTL, mobile behavior, and the parent-page iframe protocol before production deployment.

## Legacy files

`peyvand_clean_v3.1.html` and `peyvand_v3_compact.html` remain as reference snapshots. New development belongs in `src/`; do not edit generated files in `dist/` or treat the legacy monolith as the source of truth.
