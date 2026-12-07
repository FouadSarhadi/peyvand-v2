# AGENTS.md

## Source of truth

Edit **`src/`** for all new widget work. The modular source generates the full ERP widget and ten standalone product widgets.

- Do **not** edit generated files in `dist/`.
- Treat `peyvand_clean_v3.1.html` and `peyvand_v3_compact.html` as legacy reference snapshots, not current source.
- Never edit `- Copy`, `bad edit`, `backup/`, or `useless/` snapshots.
- `scripts/migrate_from_monolith.py` was a one-time extractor. Do not rerun it after changing `src/`; it replaces the modular tree.

Read [README.md](README.md) for commands, [ARCHITECTURE.md](ARCHITECTURE.md) for module contracts, [IMPLEMENTATION_LOG.md](IMPLEMENTATION_LOG.md) for the separation history and important file map, and [MODULE_EXPANSION_PLAN.md](MODULE_EXPANSION_PLAN.md) for the next feature-expansion phase.

## Build and verification

Use Node.js 22+ and pnpm:

```sh
pnpm install
pnpm build
pnpm test
pnpm test:browser
```

`pnpm-workspace.yaml` uses a hoisted linker and `ignoreScripts: true`. The build invokes esbuild’s platform binary directly, so dependency postinstall scripts are unnecessary and must not be enabled just to run the build.

Useful targeted builds:

```sh
pnpm build -- --only=full
pnpm build -- --only=workflow
pnpm build -- --no-minify --only=full
```

After source changes, rebuild and run `pnpm test`. Run `pnpm test:browser` for real Chromium checks when process permissions allow; `pnpm preview` starts the staging server manually. The Playwright suite covers screenshots, RTL/mobile layout, fullscreen, iframe-parent integration, and staging headers. Reports go to `test-results/`, which is ignored by Git. Live WordPress and real-device checks are still required.

## Directory sets

Keep source and generated sets separated:

- `variants/catalog/` contains product-page demos and builds to `dist/products/<variant>/index.html`.
- `variants/presets/` contains focused feature presets and builds to `dist/presets/<preset>/index.html`.
- Base modules build to `dist/modules/<module>.html`.
- The full build stays at `dist/peyvand-full.html` (stable URL unchanged).
- `dist/index.html` and `dist/manifest.json` catalog the outputs; shared hashed assets stay under `dist/assets/`.

Do not use or create old flat `peyvand-*.html` output paths. Use the manifest when resolving or testing URLs.

## Module conventions

Each `src/modules/<name>/` owns:

- `module.json` — ID, guide, and topbar metadata
- `nav.html`, `topbar.html`, `view.html`
- `styles.css`
- `logic.js`
- `events.js`
- `register.js` — registration and lifecycle/search/topbar hooks

Register with `registerPeyvandModule(id, hooks)`. Keep module-specific initialization, search entries, click handling, and guide metadata inside that module rather than adding them to core registries.

Core owns navigation, shell state, popups, guide behavior, search dispatch, browser history, fullscreen, and shared UI. Do not make core statically depend on every feature again.

`src/core/js/feature-utils.js` provides shared `pvFeatures`, list filtering/sorting/pagination, validated form dialogs, and demo-disabled export controls. Export buttons must only show `در ورژن دمو غیرفعال است` and must not create files. Reuse these helpers for module expansion; preserve default behavior when feature flags are absent.

Event delegation returns `true` only when a module handles an event. Shared core dispatches to registered modules in their configured order.

## Lazy loading

`src/core/js/lazy.js` belongs only in the full build. Inbox, workflow, and performance have separate chunks; project and form share `form-project` to preserve Jalali/DnD dependency scope and avoid duplicate listeners. Keep initial HTML/CSS intact and load modules before mounting them. Standalone and variant builds remain eager.

Chunks are trusted same-origin build artifacts evaluated in the shared module scope. Do not fetch arbitrary URLs or move chunk evaluation outside the registry. Test both on-demand and hover/idle prefetch after changes.

## Product variants

`variants/*.json` may select multiple modules. Use `initialView` and per-module `module`, `navLabel`, `options`, and `guide` fields. Multi-module products keep the sidebar; single-module variants hide it.

Follow the complete nine-product mapping in [README.md](README.md): office automation, BPMS, personnel, CRM, performance evaluation, meetings, project management, document archive, and HR. Evaluation and HR are included even though they currently link to homepage sections.

Use option hooks rather than copying modules: form/workflow presets, project mode/dataSet, inbox folder/dataSet, performance period, and messenger dataSet/thread. `crm` and `meeting` have product-specific project cards; workflow also includes dedicated `meeting`, `evaluation`, `recruitment`, and `offboarding` presets. Inbox variants reuse the shared store for customers/contracts/tickets, employee records, and DMS archives. The DMS registration form generates sequential `DMS-###` codes and must read fields with `form.elements.namedItem(...)`.

Preserve the default modules when options are absent, and test product-specific content—not only boot success. Test document registration, generated codes, custom folders, and every report/records tab after changes. Gzip budgets are 70 KiB full initial payload, 110 KiB including lazy chunks, and 42 KiB for one module plus 10 KiB per additional module.

## Persian RTL and coding style

- The app is RTL (`dir="rtl"`); UI text is Persian.
- Preserve RTL-aware positioning and responsive behavior.
- Use vanilla JavaScript, not TypeScript or a runtime framework.
- Use `q(sel)`, `qq(sel)`, and `esc(str)` helpers.
- SVG icons use the inline sprite and `<use href="#icon-name"/>`.
- Use existing `var(--c-*)`, glass, radius, and typography tokens rather than introducing hardcoded design values.
- Keep production widgets free of external runtime libraries.

## CSS ordering

Extracted CSS blocks include `/* @pv-order: N */` annotations. The build sorts them before minification to preserve the original full-widget cascade. Retain these annotations and choose later order values for new overrides. Mixed responsive rules currently live in `src/core/css/core.css`.

## Popup positioning — critical

Do not replace the shell-embedded overlay system:

- `getOverlayRoot()` returns `.window-shell` (with fallbacks), so overlays remain real descendants of the scaled shell.
- `getShellMetrics()` provides shell-relative scale-aware coordinates.
- `.ui-popover`, `.ui-tooltip`, `.task-state-menu`, and `.notif-hub-panel` use `position:absolute` inside the overlay root.
- Do not move these to `position:fixed` on `document.body` or remove `getShellMetrics()`.
- `#wf-pop-back` remains inside `.window-shell`, so it travels with fullscreen automatically.
- Fullscreen moves the actual shell; it must not clone it.
- The iframe `#__pvFsWrap` background is intentionally `transparent`.

## Assets and deployment

Canonical guide images live in `pic/*.webp`. Nested `New folder` directories are duplicate snapshots and are not production inputs. The build emits only the canonical images, content-hashed, under `dist/assets/images/` and shares them across all widget entries.

Guide mascots are referenced by their production upload URL, `/www/wwwroot2/samatoos.ir/wp-content/uploads/custom-designs/homepage/peyvand-v2-widget/v2-widgets-pics/<name>.webp`. `scripts/build.mjs` maps each such URL to its hashed `dist` asset, so keep the `pic/` filenames identical to the deployed names. The superseded English originals remain on disk for reference but are excluded from the bundle via `SUPERSEDED_IMAGES`.

Upload the contents of `dist/`, not the whole repository. Include `.htaccess` dotfiles. See [deploy/CACHING.md](deploy/CACHING.md) for compression and cache-header requirements.

`dist/`, `node_modules/`, `.pnpm-store/`, and `useless/` are ignored by Git. Do not commit or push changes unless the user explicitly requests it.
