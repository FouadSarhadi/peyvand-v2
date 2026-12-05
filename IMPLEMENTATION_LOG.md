# Peyvand separation and implementation log

_Last updated: 2026-12-04 · Current milestone: first module-expansion sprint_

## Purpose

This is a short guide for future developers and AI agents. It explains why the monolithic widget was separated, how the project is organized now, and where to find important files. For commands and detailed contracts, use [README.md](README.md) and [ARCHITECTURE.md](ARCHITECTURE.md).

## Current state in one paragraph

Peyvand is no longer maintained as one large HTML file. Reusable core code and feature modules live in `src/`. Product configurations live in `variants/`. A build generates the full office-automation widget, independent feature widgets, and product-specific demos. All nine products have focused but fuller demos. The stable URL `peyvand-full.html` is unchanged, while other outputs are grouped under `modules/`, `products/`, and `presets/`. Commit `b53a0bd` and its CI run completed the separation milestone. The current expansion adds shared feature helpers, richer inbox/project/workflow behavior, product-specific records and reports, create-doc, messenger, and configuration workflows. The current audit also covers lazy URL resolution, default-inbox permissions, versioned process definitions, approval state, and project-view consistency. Export controls are intentionally demo-disabled with `در ورژن دمو غیرفعال است`; no files are generated. All work remains local unless the user explicitly requests a push.

## Separation milestones

| Stage | What changed | Main commit/evidence |
|---|---|---|
| Monolith comparison and synchronization | Compared compact and clean versions, ported the fullscreen hint, iframe fullscreen bridge, glow, annotations, and related changes | Initial Git repository created and pushed |
| Fullscreen and visual fixes | Made the iframe fullscreen wrapper transparent and refined the coming-soon/development annotations | Included in the pre-modular v3.1 work |
| Modular extraction | Split core, shared services, and feature modules; added full and standalone builds, minification, and hashed assets | `51162a6` — `Refactor Peyvand into modular widget builds` |
| Staging and first variant | Added compression-aware preview routing, structural and real-browser tests, CI, and `workflow-leave` | `b933bf0`, `ce52b0e`; CI passed |
| Runtime lazy loading | Added on-demand chunks for inbox, workflow, performance, and shared form/project code, with hover/idle prefetch | `1f72da3`; CI passed |
| Catalog-aligned variants | Added BPMS, CRM, personnel, archive, meetings, and project variants with real product presets and data | `a0d2b71`; CI passed |
| Dependency security update | Updated esbuild from 0.27.7 to 0.28.2 | `43a5cd0`; CI passed |
| Enrichment and clean sets | Completed evaluation and HR, added records/reports/registration, and separated source/output sets | `b53a0bd`; CI passed |
| First expansion sprint | Added shared feature/list/dialog/export helpers, inbox filtering/read state/pagination, project editing/filters, and workflow clone/node management/validation/export | `da7e252`; structural tests passed; local only |

## What each set means

### Core (`src/core/`)

Shared application shell and services: registry, navigation, search, guide, popups, fullscreen, lazy loader, Jalali picker, drag-and-drop, and document template. Do not make core depend on every feature again.

### Feature modules (`src/modules/`)

Reusable implementations such as dashboard, inbox, project, form, workflow, messenger, and performance. Each module owns its metadata, markup, styles, logic, events, and registration hooks. Use these components before writing new feature code.

### Product variants (`variants/catalog/`)

Product-page configurations. Multi-module products retain the sidebar. Current product demos are:

1. Office automation (the full widget)
2. BPMS
3. Personnel
4. CRM
5. Performance evaluation
6. Meetings
7. Project management
8. Document archive
9. HR

Evaluation and HR are included even though they currently link to homepage sections.

### Feature presets (`variants/presets/`)

Smaller focused variants: `workflow-leave`, `personnel-mission`, and `personnel-review`.

### Generated output (`dist/`)

- `index.html` — generated catalog of all builds
- `peyvand-full.html` — complete office-automation demo (unchanged stable URL)
- `modules/<module>.html` — base feature modules
- `products/<variant>/index.html` — catalog product demos
- `presets/<preset>/index.html` — focused presets
- `assets/` — shared hashed HTML, lazy chunks, and guide images
- `manifest.json` — authoritative stable and hashed URL map

`dist/` is generated and ignored by Git. Do not edit it directly or reconstruct old flat `peyvand-*.html` URLs.

## Important files

| Path | Why it matters |
|---|---|
| `src/core/js/runtime.js` | Module registration, navigation, mounting, topbar, and search |
| `src/core/js/lazy.js` | Full-build lazy chunk loading and prefetch |
| `src/core/js/fullscreen.js` | Native and iframe fullscreen handling |
| `src/core/page.html` | Shared document/shell template |
| `src/modules/` | Reusable feature implementations |
| `variants/catalog/` | Product-page configurations |
| `variants/presets/` | Focused feature presets |
| `variants/README.md` | Set and output conventions |
| `scripts/build.mjs` | Full/standalone/variant/chunk build pipeline |
| `scripts/preview-server.mjs` | Compression/cache-aware staging server and iframe parent fixture |
| `scripts/test-build.mjs` | Structural/runtime and interaction checks |
| `tests/browser/widget.spec.mjs` | Playwright coverage for future requested GitHub/browser runs |
| `pic/` | Canonical guide images; nested folders are duplicates, not production inputs |
| `README.md` | Setup, commands, variants, lazy loading, caching, and verification |
| `ARCHITECTURE.md` | Module contracts and detailed architecture |
| `AGENTS.md` | Editing and separation rules for future agents |
| `deploy/CACHING.md` | Compression and deployment guidance |
| `.github/workflows/ci.yml` | GitHub Actions build and test workflow |
| `IMPLEMENTATION_LOG.md` | This chronological guide |

## Build and verification

```sh
pnpm install
pnpm build
pnpm test
```

`pnpm test` rebuilds all entries and checks JavaScript parsing, stable/hashed identity, initialization, navigation, feature interactions, variant options, document registration, lazy loading, iframe fullscreen, gzip budgets, and deterministic output.

For real-browser coverage, `pnpm test:browser` is available through the existing CI configuration. Run it only when browser execution is intended and permitted.

## Rules for future changes

1. Edit `src/` and `variants/`, not `dist/` or legacy monolithic HTML files.
2. Put product-page variants in `variants/catalog/` and focused presets in `variants/presets/`.
3. Use manifest paths instead of hardcoded output filenames.
4. Reuse existing forms, tables, charts, project boards, popups, and workflow presets before adding new code.
5. Preserve shell-embedded popup positioning and transparent iframe fullscreen behavior.
6. Use module options and datasets rather than copying modules.
7. Run `pnpm test` after changes and use GitHub Actions for final browser verification when requested.

## Remaining final-stage work

No structural work remains for the nine product demos. Deferred tasks are:

- Optimize guide images
- Measure production performance and cache behavior
- Prepare product pages and perform live WordPress/iframe review
- Optionally add richer product-specific content or industry variants later

For the next phase of base-module and product-feature expansion, see [MODULE_EXPANSION_PLAN.md](MODULE_EXPANSION_PLAN.md).

## Reference commits

- `51162a6` — modular architecture
- `b933bf0` — staging QA and workflow variants
- `ce52b0e` — CI workflow
- `1f72da3` — runtime lazy loading
- `a0d2b71` — catalog-aligned variants
- `43a5cd0` — patched esbuild
- `b53a0bd` — enriched demos and clean variant sets
