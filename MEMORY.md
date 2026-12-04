# Project memory
_Durable project-level knowledge. Persists across all sessions in this project. Edit only content under italic instructions._

## Project context
_What is this project? What's its goal? High-level identity._

Single-file (~3897 lines) interactive UI demo for "پیوند" (Peyvand), a fictional Persian enterprise software product. Marketing/pitch asset — realistic app mockup inside a browser chrome inside a window chrome. RTL, Persian language, Vazirmatn font. Everything inline in `peyvand_clean_v3.0.html`: CSS, HTML, multiple script blocks (Jalali date picker, main app JS, fullscreen helper, mobile helper).

## Rules
_Hard constraints from user that every session must respect._

- Always edit `peyvand_clean_v3.0.html` — the `- Copy*.html` files are manual backups, `peyvand_obfuscated.html` and `peyvand_resume.html` are build outputs
- CSS: minified (one property per line or chained, no newlines between rules)
- JS: compact vanilla JS, no TypeScript, no build tools, no frameworks
- Event handling: delegation via `document.addEventListener` + `data-*` attributes
- SVG icons: inline `<use href="#icon-name"/>` referencing a `<defs>` sprite block
- Helpers: `q(sel)` = querySelector, `qq(sel)` = querySelectorAll, `esc(str)` = HTML-escape
- No external JS dependencies (date picker is custom inline engine)
- Do not add comments unless asked
- Do not add packages — `package.json` only exists for the obfuscator
- Keep copies of all .md log files (AGENTS.md, ARCHITECTURE.md, MEMORY.md, notes.md) in the project folder alongside `peyvand_clean_v3.0.html`

## Architecture decisions
_Major design choices with rationale. The "why" matters more than the "what" for future sessions._

- `ARCHITECTURE.md` in repo root is the authoritative architecture doc — defer to it for view IDs, form builder state machine, workflow builder structure, CSS variable system, and edit history
- Performance view (`performance-view`, گزارش عملکرد) is in the `noTopbar` list — the main `.topbar` is hidden for it; it has its own built-in period toolbar (`#perf-period-toolbar`)
- Obfuscation pipeline: `node obfuscate.js` reads `peyvand_obfuscated.html` → minifies CSS/comments/whitespace → writes `peyvand_resume.html`
- Glassmorphism system expanded with CSS variables: `--glass-blur-xs/sm/md/lg`, `--glass-sat`, `--glass-tint-18/28/38/52/68/80`, `--glass-border`, `--glass-shadow`, `--glass-shadow-lg`, `--glass-highlight`, `--glass-highlight-teal`, `--glass-rim`, `--glass-rim-dark`, `--glass-rim-teal`, `--glass-teal-tint`, `--glass-dark-tint`. `.ui-glass` now uses dual-background `padding-box`/`border-box` technique for specular rim light effect.
- Workflow fork connectors use `border-collapse:collapse` tables with NO side borders on cells (hard-won fix)
- Step 3 in workflow builder has `wf-step-bar` inside `wf-pv-wrap` (unlike steps 1+2) — intentional for sticky positioning
- `scrollbar-gutter:stable` on `wf-canvas-wrap` and `wf-pv-wrap` prevents width shifts between steps
- Create-doc CSS classes use `cd-` prefix (`.cd-grid`, `.cd-group`, `.cd-group-head`, `.cd-group-title`, `.cd-group-grid`, `.cd-sub`) — not `create-*`
- Create-doc topbar buttons use standard `tb-btn` / `tb-btn-ghost` / `tb-btn-primary` classes — not `form-topbar-btn`
- Topbar slots must ALL be in the hide-all-slots array in `renderTopbarForView()` — a missing slot leaks into every view
- For asymmetric SVG icons (person outline with head/body), use viewBox Y-offset to center visual weight — standard Feather user icon needs `viewBox="0 3 24 19"` not `"0 0 24 24"`
- User prefers natural "human outline" SVG icons (Feather/Lucide style), not filled/abstract
- Card headers (`.card-head`) use `border:2px solid var(--c-border)` with `border-radius:var(--r-md) var(--r-md) 0 0`. Card itself has no border — avoids double-border gap.
- Browser nav buttons use a **separate click listener** on `.browser-nav-btns` (not the main document delegation). Back/forward use `_navHistory` stack + `_navSuppress` flag. The `openView` function is wrapped non-destructively with `_origOpenView` to record history.
- Refresh is a **soft reset** (not `location.reload()`) because the widget will be embedded in WordPress. Closes all UI state, resets nav history, opens dashboard-view.

## Discovered durable knowledge
_Cross-task facts that survive across sessions. Promoted from session checkpoints' §7 when proven durable._

- The messenger view (`#messenger-view`) and performance view (`#performance-view`) are in the `noTopbar` list — the main `.topbar` is hidden for them. Performance view has its own built-in period toolbar.
- Performance view uses `PERF_DATA` (static data for month/quarter/half/year periods), `renderPerformanceView()` driven by `S.perfPeriod` state, and `buildPerformanceHTML()` for card layout. Helper functions: `perfRingSvg`, `perfMultiRingSvg`, `perfTrendBars`, `perfStars`, `perfGrade`, `donutSegmentPath`.
- The `tb-pill` component class system (`tb-pill`, `.tb-pill-btn`, `.tb-pill-label`, `.tb-pill-divider`) is reusable for grouped pill buttons anywhere
- AGENTS.md exists as a compact agent-rampup file
- Demo-disabled feature popup pattern: `pop.openCentered(title, '<p style="font-size:12px;color:var(--c-text-2);text-align:center;padding:6px 0;margin:0">در نسخه دمو غیرفعال است</p>', 260)` — consistent style for unavailable demo features
- Messenger sidebar toolbar (`.chat-action-bar`) follows the same RTL pill layout as `tb-pill` but with messenger-specific classes (`.chat-action-btn`, `.chat-action-label`, `.chat-action-divider`, `.chat-search-btn`)
- `.feature-head` and `.feature-card` CSS classes are shared across multiple views (modules-view, more-features-view). Changes to `.feature-card` affect all of them — only edit if intent is global restyle
- User dislikes teal/green accent colors on feature-head — prefers blue (`var(--c-blue)`) for headers and accent borders
- `obfuscate.js` is a standalone Node.js minifier: reads `peyvand_obfuscated.html` → minifies CSS/HTML → writes `peyvand_resume.html`. Does NOT use `javascript-obfuscator`. The `package.json`/`node_modules` are dead weight (unused dependency)
- `.app-main` has `position:relative` but no explicit `z-index` in desktop styles — pseudo-elements on it can have z-index set relative to the parent stacking context
- `.app-body` has `overflow:hidden` on mobile (line ~554) — pseudo-elements extending beyond it get clipped on small viewports
- `.window-shell` has `overflow:hidden` which clips pseudo-elements extending beyond it. Blob backgrounds MUST live on elements inside `.window-shell` (like `.app-body` or `.app-main`), not on pseudo-elements extending outward
- `replace_all` on color hex values is dangerous — same hex can appear in `:root` variables AND hardcoded selectors
- **Glassmorphism `backdrop-filter` only works within the same stacking context** — must place blur elements at same DOM level as what they need to blur
- **Popup panels need higher opacity than cards**: `rgba(255,255,255,0.6)` was too transparent for popup panels. Standard UI frosted glass uses 0.75-0.85 opacity with 20-40px blur
- **Popup system uses `position:fixed` on `document.body`**: Popovers (`pop.open`, `pop.openCentered`) are appended to `document.body` with `position:fixed` to escape all stacking contexts. This is the only way `backdrop-filter:blur(30px)` can blur app content behind them.
- **`.notif-hub-panel` cannot use backdrop-filter**: It's inside `.topbar` which has its own `backdrop-filter:blur(16px)`. The panel's blur compounds with the topbar's, producing an unreadable result. Uses solid `rgba(255,255,255,0.92)` instead.
- **`.wf-pop` uses explicit `.ui-glass` class**: Has its own `background:rgba(255,255,255,0.4);backdrop-filter:blur(30px)` in CSS because it's created via innerHTML (not via `pop.open`). The `wf-pop-back` dark overlay (`position:fixed; background:rgba(15,23,42,.35)`) provides the dimming layer behind it.
- **Form fields inside popups must be solid white**: `.field-input,.field-select,.field-textarea` use `background:#fff` with `var(--c-border)` grey border — NOT transparent, because transparent inputs inside glass popups become unreadable.
- **Tooltips use `position:fixed` + direct `clientX/clientY`**: `.ui-tooltip` is `position:fixed` appended to `document.body`. Positioning uses `e.clientX`/`e.clientY` directly — no `getShellMetrics()` needed since `fixed` escapes all stacking contexts.
- **CRITICAL: Popup system was broken multiple times in 2026-07-21**: The popup positioning system (`pop.open`, `openDesktopHub`, tooltips, task menu) was incorrectly changed from `position:fixed` to `position:absolute` with `getShellMetrics()` coordinate math. This broke: (1) backdrop-filter blur (absolute traps in stacking context), (2) positioning (wrong coordinate system), (3) notif-hub-panel placement. The correct system uses `position:fixed` with viewport coordinates and `getOverlayRoot()` which returns `document.fullscreenElement || document.body`. DO NOT change to `position:absolute` or add `getShellMetrics()`.
- **CRITICAL: `getOverlayRoot()` must be fullscreen-aware**: Returns `document.fullscreenElement || document.body`. DO NOT change to `q('.window-shell')` — that breaks popup positioning in fullscreen because `.window-shell` is the scaled element, not the viewport.
- **CRITICAL: `wf-pop-back` needs fullscreen reparenting**: The fullscreen IIFE must reparent `#wf-pop-back` into the wrapper on enter and restore on exit. Without this, the workflow node config popup disappears in fullscreen. This was MISSING in the current file and caused the wf-pop to be invisible.
- **CRITICAL: DO NOT introduce `getShellMetrics()`**: This function doesn't exist in reference files. It was incorrectly added during the failed popup fix attempts and caused cascading positioning issues. All popup positioning uses raw viewport coordinates from `getBoundingClientRect()`.
- **`.notif-hub-panel` uses `position:fixed` + `getOverlayRoot()`**: Panel is moved to `getOverlayRoot()` on open, positioned at button's viewport coordinates (`r.left`, `r.bottom + 8`). On close, moved back to `.notif-hub--desktop`. This is the ONLY way it works correctly in both normal and fullscreen modes.
- **Background blobs are animated DOM elements**: `.blob-wrap` inside `.app-main` contains 8 `.blob` divs (absolute, pointer-events:none, z-index:0). Each has `border-radius:50%;filter:blur(80px);opacity:.55` and unique `@keyframes` drift animation (18–24s). `.app-view` needs `z-index:1` to sit above blobs. Topbar's `blur(16px)` shows blobs through it.
- **Task state colors**: done `#0891b2` (teal-deep), not-done `#e07a5f` (soft coral). Applied to `.task.done`/`.task.not-done` background, border-color, dot, text, and `.task-state-menu` button colors. Task state menu uses `rgba(255,255,255,0.92)` background for readability.
- **Dashboard task layout**: `.tasks` container uses `align-items:center` with no `padding-inline-end`. Each `.task` has `width:calc(100% - 18px)` for uniform sizing with centered margins. `.card-head + *{padding:11px 12px}` provides content spacing inside cards (card itself has `padding:0`).
- **RTL `padding-inline-end` breaks centered layouts**: In RTL, `padding-inline-end` adds space to the LEFT side. When combined with `align-items:center`, this asymmetric padding shifts the centering axis, making margins appear unequal. Fix: remove `padding-inline-end` when no scrollbar is needed, keep container padding symmetric.
- **Column flex child width control (critical)**: In a column-flex container (`.card` with `display:flex;flex-direction:column`), default `align-items:stretch` forces ALL children to fill the full parent width. Setting `width` or `padding` on a child does NOT change its outer box. To shrink a child: use `margin:0 auto` (cross-axis auto margins override stretch) + `width:calc(100% - Npx)` + `min-width:0` (flex items default to `min-width:auto` which prevents shrinking below content width — `min-width:0` is required to override this). `max-width` alone is insufficient because `min-width:auto` wins when min > max.
- **`.card-head + .prog-list` specificity trick**: Using `.card-head + .prog-list` (specificity 0,2,0) beats `.card-head + *` (0,1,0) for targeted padding overrides without affecting other card children like `.tasks`, `.weekly-chart-wrap`, `.sales-card-body`.

## Color system (current — post-redesign)
_Summary of the final color palette after the 2026-06-29 redesign cycles._

- **Sidebar**: dark `#0b1120`
- **Content bg**: light `#e8f1f9`
- **Accent**: cyan-teal `#22d3ee` (primary), `#06b6d4` (dark), `#0891b2` (deep)
- **Cards/tiles**: semi-transparent `rgba(255,255,255,0.65)` + `backdrop-filter:blur(10px)`
- **Buttons**: 135deg gradient primary (`#22d3ee→#06b6d4`) + glass ghost
- **Topbar**: gradient `rgba(255,255,255,0.25)→rgba(240,246,252,0.25)` with `blur(16px)` backdrop-filter, divider `rgba(212,224,237,0.4)`
- **Background blobs**: 8 animated DOM elements (`.blob-wrap` > `.blob`) with `filter:blur(80px);opacity:.55` and `@keyframes` drift (18–24s). Colors: teal 0.35, blue 0.30, green 0.22, warm 0.16, purple 0.18, teal-dark 0.25, blue 0.28, green 0.24
- **Text**: `#0f172a` (primary), `#334155` (body), `#64748b` (muted)
- **Task states**: done `#0891b2` (teal-deep), not-done `#e07a5f` (soft coral)
- **Progress bars**: orange `#fb923c` (<25%), yellow `#facc15` (25-50%), teal `#22d3ee` (50-75%), blue `#60a5fa` (>75%, default)

## Current state
_Session 2026-07-21: File was broken during popup positioning fix attempts. User will restore to working version. Updated .md files with critical lessons about popup system architecture to prevent future mistakes. Key lesson: DO NOT change `position:fixed` to `position:absolute`, DO NOT add `getShellMetrics()`, DO NOT change `getOverlayRoot()` from `document.fullscreenElement || document.body`._

## 2026-12-03 — Modular migration and separation
_Updated after completion of the enriched, compartmentalized product demos._

The monolithic architecture described in older sections is historical. Current source of truth is `src/` and `variants/`, not `peyvand_clean_v3.0.html` or the v3.1 reference files.

- Core/shared systems: `src/core/`
- Reusable feature modules: `src/modules/`
- Product-page configurations: `variants/catalog/`
- Focused feature presets: `variants/presets/`
- Build pipeline: `scripts/build.mjs`
- Structural verification: `scripts/test-build.mjs`
- Output catalog: `dist/index.html`
- Stable full widget: `dist/peyvand-full.html`
- Base modules: `dist/modules/`
- Catalog demos: `dist/products/`
- Focused presets: `dist/presets/`
- Shared hashed assets: `dist/assets/`
- Authoritative URL map: `dist/manifest.json`

All nine product demos are implemented. The full widget remains the office-automation demo. Other catalog variants cover BPMS, personnel, CRM, performance evaluation, meetings, project management, document archive, and HR. Multi-module products keep the sidebar; single-module variants hide it.

The current milestone is commit `b53a0bd` (`Enrich product demos and organize variant sets`), with a successful GitHub Actions run. No structural work remains for these demos. Final-stage work is image optimization, production performance measurement, and live product-page review.

For the chronological implementation guide and file map, see `IMPLEMENTATION_LOG.md`.

The first expansion sprint adds `src/core/js/feature-utils.js` plus inbox query/read/pagination/export, project task editing/filter/export, and workflow clone/node-management/validation/export. BPMS, documentation-system, and project-managment now explicitly enable these options. All 22 entries and the dedicated expansion tests pass. The next expansion phase is form/performance/messenger/dashboard enrichment. The expanded product workflows are committed locally as `da7e252`; nothing has been pushed.
