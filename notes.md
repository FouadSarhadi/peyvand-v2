# Session notes

## [turn 1 · 2026-06-28T16:05:00Z]
Fresh session. No known issues. User wanted surgical fixes applied.

## [turn 2 · 2026-06-28T16:10:00Z]
Implemented browser nav buttons (back/forward/refresh). Key lesson from previous failed attempt: DO NOT modify `openView` destructively or use the main `document.addEventListener` delegation for button handlers — it breaks sidebar nav, topbar, and overlays. Use a separate listener on `.browser-nav-btns` and a non-destructive wrapper pattern.

## [turn 3 · 2026-06-28T16:15:00Z]
Changed refresh from `location.reload()` to soft reset. Reason: widget will be embedded in WordPress page, so reloading the whole browser is unacceptable. Soft reset closes all UI state and returns to dashboard-view.

## [turn 4 · 2026-06-28T16:20:00Z]
Added profile button + popup to dashboard topbar. Profile button placed inside `notif-hub--desktop` flex container (gap:15px) alongside notification bell. Profile popup uses `pop.open()` with custom HTML. Toggle behavior (click again to close).

## [turn 5 · 2026-06-28T16:30:00Z]
Three CSS refinements: (1) gap 20→15px, (2) removed redundant `.profile-popup-head` wrapper (gradient background was NOT wanted — removed entirely), (3) SVG icon centering. Lesson: for asymmetric SVG icons (person outline), the visual center ≠ mathematical center. Use viewBox Y-offset to compensate. Feather user icon needs `viewBox="0 3 24 19"` not `"0 0 24 24"`.

## [turn 6 · 2026-06-28T16:40:00Z]
Updated all log files (MEMORY.md, AGENTS.md, ARCHITECTURE.md) to capture session work.

## [turn 7 · 2026-06-29T12:00:00Z]
Create-doc-view fixes: tile layout (2×2 grid), topbar slot leak (added to hide-all-slots), topbar buttons restyled from form-topbar-btn to standard tb-btn, CSS classes renamed to cd- prefix. Card styling fix: removed card's own border, gave card-head border with matching border-radius — eliminates double-border gap.

## [turn 8 · 2026-06-29T13:00:00Z]
Full color redesign: teal accent upgraded from #75d8d0 to #22d3ee. Attempted dark theme (bg #0f172a), then reverted to dark sidebar + light content (#e8f1f9). Added 5 radial gradient blobs on .app-main (teal/blue/green/warm/purple). Semi-transparent cards with backdrop-filter:blur. Buttons restyled with 135deg gradient + glass ghost. Topbar opacity reduced to 35% with blur(16px) so blobs remain visible through it.

## [turn 9 · 2026-06-29T14:00:00Z]
Dashboard cleanup: removed weekly-card/sales-card CSS classes (all cards use .card), set .barchart height directly, reduced dashboard-view padding. Button alignment fix: added display:inline-flex;align-items:center;gap:6px to .btn. Updated all .md files with current state.

## [turn 10 · 2026-06-29T14:30:00Z]
Updated all .md files (AGENTS.md, ARCHITECTURE.md, MEMORY.md, notes.md) with current architecture, color system, line counts, and session history. Updated compose spec doc. Key discoveries: .app-main has position:relative without z-index (pseudo-elements work). .app-body has overflow:hidden on mobile (clips pseudo-elements). .window-shell overflow:hidden clips blob backgrounds. replace_all on hex values is dangerous (same hex in variables AND hardcoded selectors).

## [turn 11 · 2026-06-29T15:00:00Z]
Popup glassmorphism unification attempted. Changed .notif-hub-panel, .ui-popover, .profile-popup to rgba(255,255,255,0.6) + blur(30px). Removed isolation:isolate from .ui-overlay-root. Result: notif-hub changed slightly but still too transparent; all ui-popover instances showed NO change. Root cause: .ui-overlay-root z-index:9999 creates stacking context that blocks backdrop-filter from reaching app content behind it. notif-hub-panel works because it's in .topbar (z-index:5), outside overlay root. wf-pop also outside overlay root (in .wf-pop-back in .app-main). Needs structural fix.

## [turn 12 · 2026-06-29T15:30:00Z]
User feedback: notif-hub still too see-through, other popups unchanged. Wants all popups (including .wf-pop) to look identical. Wants research into standard UI glassmorphism practice. User clarified hierarchy: topbar on top, then popups, then parent cards, then child cards, then background blobs at bottom.

## [turn 13 · 2026-06-29T16:00:00Z]
Created `.ui-glass` base class with shared glassmorphism: `background:rgba(255,255,255,0.4);backdrop-filter:blur(30px);border:1px solid rgba(255,255,255,0.5)`. Stripped duplicated properties from .notif-hub-panel, .ui-popover, .profile-popup, .wf-pop, .task-state-menu. Added `ui-glass` to all popup HTML elements and JS-created elements. Created `.ui-tooltip` base class for tooltips. Result: notif-hub still broken (inside topbar stacking context), other popups still no blur (overlay root isolation). Added `position:fixed` to pop.open and pop.openCentered — THIS made blur work for ui-popover. The key: `position:fixed` escapes all stacking contexts, `position:absolute` does not.

## [turn 14 · 2026-06-29T16:30:00Z]
Fixed openCentered (was still using position:absolute — chat popup and centered popups had no blur). Changed to position:fixed. Fixed .wf-pop to use explicit glass CSS (not inherited from .ui-glass) because it's created via innerHTML. Fixed notif-hub-panel: removed blur (can't work inside topbar), used solid rgba(255,255,255,0.92). Fixed field-input/select/textarea to solid white background. Reduced topbar transparency from 0.35 to 0.25. Final state: all popovers use position:fixed on document.body with .ui-glass. Notif-hub uses solid bg. wf-pop has explicit glass CSS. Form fields are solid white.

## [turn 15 · 2026-06-29T17:00:00Z]
Background blobs finalized: 12 static DOM elements inside .blob-wrap (absolute, pointer-events:none, z-index:0, inset:-50px 0 0 0, overflow:visible) inside .app-main. No animation, no filter:blur() — uses radial-gradient backgrounds for zero CPU cost. Sizes 400-520px positioned on a 3x3 grid via px offsets so centers land precisely at corners, edges, and middle of ~700x501px app-main area. Top-left and top-right corners get largest (500px) blobs. Colors: teal, blue, fuchsia, green, indigo — no amber. Similar colors kept separated. Sidebar stays solid #0b1120. Topbar blur(16px) shows blobs through it.

## [turn 16 · 2026-06-29T17:30:00Z]
Tooltip positioning fix: .ui-tooltip changed from position:absolute to position:fixed. Removed getShellMetrics() calls from weekly chart, sales pie, and demo-tip handlers — now using e.clientX/e.clientY directly. Root cause: tooltips were on document.body with position:absolute, but JS calculated shell-relative coordinates. position:fixed escapes all stacking contexts.

## [turn 17 · 2026-06-29T18:00:00Z]
Task state color unification: done changed from --c-green to #0891b2 (teal-deep), not-done from --c-urgent to #e07a5f (soft coral). Applied to task.done/.task.not-done (background, border-color, dot, text) and .task-state-menu button colors. Task state menu background changed to rgba(255,255,255,0.92) for readability.

## [turn 18 · 2026-06-29T18:30:00Z]
Progress bar color hierarchy: 22% orange #fb923c, 48% yellow #facc15, 60% teal #22d3ee, 75% blue #60a5fa (default). Changed .prog-track to solid #fff. Prog-list padding and justify-content:center for even distribution.

## [turn 19 · 2026-06-29T19:00:00Z]
Dashboard task layout: multiple attempts to fix left/right spacing asymmetry. Root cause was padding-inline-end:4px on .tasks shifting centering in RTL. Fix: removed padding-inline-end, tasks use width:calc(100% - 18px) + align-items:center on .tasks container. .card-head + *{padding:11px 12px} provides content spacing inside cards (card itself padding:0). Key RTL lesson: padding-inline-end breaks centered layouts because it adds asymmetric space to the LEFT side in RTL, shifting the centering axis.

## [turn 20 · 2026-06-29T19:30:00Z]
Blob grid positioning finalized. Used px-based offsets instead of percentages to place blob centers precisely. App-main is ~700x501px. Blob-wrap inset:-50px extends 50px above for topbar coverage. For a 500px blob centered at top-left corner: top:-200px (50 - 500/2), left:-250px (0 - 500/2). For horizontal centering: left:calc(50% - S/2). Amber colors removed from blobs — replaced with blue and green. Similar colors kept separated across the 3x3 grid.

## [turn 21 · 2026-07-21T00:00:00Z]
All .md files updated to reflect current state of `peyvand_clean_v3.0.html` (renamed from `peyvand_clean_final.html`). New performance view (گزارش عملکرد) added outside of VS/mimo/architecture code with: period toolbar (ماهانه/سه‌ماهه/شش‌ماهه/سالانه), KPI ring charts, goal tracking, task trend bars, attendance donut chart, feedback section. CSS glassmorphism system expanded with `--glass-*` CSS variables and specular rim light technique. File grown to 3897 lines. Updated: ARCHITECTURE.md, AGENTS.md, MEMORY.md, notes.md.

## [turn 22 · 2026-07-21T01:00:00Z]
Evolved .mimocode extensions for the project: (1) `peyvand-inspect` tool — reads HTML and outputs structured metadata (line counts, view IDs, nav order, noTopbar, SVG icons, stale refs). (2) `peyvand-sync` tool — generates updated .md sections ready to apply. (3) `peyvand-guard` hook — blocks edits to backup/snapshot files. (4) `peyvand-workflow` skill — persists project editing knowledge for future sessions. Fixed ARCHITECTURE.md/AGENTS.md/MEMORY.md line ranges to match actual values (CSS 10-762, HTML 763-1189, scripts 1190-3897). Total lines: 3897.

## [turn 23 · 2026-07-21T02:00:00Z]
Design system refinement via frontend-design skill review: Added `--fs-*` type scale (7 steps: 9px–21px) and `--r-xs:5px`/`--r-pill:20px` border-radius tokens. Migrated ~35 hardcoded font sizes and ~12 hardcoded border-radius values to tokens. Focus ring changed from `var(--c-teal)` to `var(--c-blue)` for contrast. Topbar opacity bumped from 18-28% to 28-38%. Card heads lightened to border-only accent. Synced all .md files (3897 lines, CSS 10-762, HTML 763-1189, scripts 1190-3897).

## [turn 24 · 2026-07-21T03:00:00Z — FAILED SESSION, DO NOT REPEAT]
**CRITICAL LESSON: Popup positioning system was broken multiple times.** Attempted to fix notif-hub-panel and wf-pop positioning for fullscreen. Made these mistakes:
1. Changed `position: fixed` to `position: absolute` on `.ui-popover`, `.ui-tooltip`, `.task-state-menu`, `.notif-hub-panel` — broke backdrop-filter (absolute traps in stacking context)
2. Changed `getOverlayRoot()` from `document.fullscreenElement || document.body` to `q('.window-shell')` — broke popup positioning (shell is the scaled element, not viewport)
3. Introduced `getShellMetrics()` function — doesn't exist in reference files, caused cascading coordinate math errors
4. Removed `getOverlayRoot().appendChild(panel)` from `openDesktopHub()` — panel stayed trapped in `.notif-hub--desktop`
5. Missing `wf-pop-back` fullscreen reparenting in the fullscreen IIFE — wf-pop disappeared in fullscreen

**Root cause of confusion:** Tried to "improve" the popup system by adding scale-aware coordinate math, when the reference file already works correctly with simple `position: fixed` + viewport coordinates. The fullscreen system scales everything inside the shell via `transform: scale()`, and `position: fixed` inside a transformed element positions relative to that element's coordinate space — no manual scale math needed.

## [turn 25 · 2026-07-30T12:00:00Z]
Synced all docs to current project state. Renamed `CLAUDE.md` → `ARCHITECTURE.md` and updated every internal reference across AGENTS.md, ARCHITECTURE.md, MEMORY.md, and notes.md. Corrected line count and script range metadata to match `peyvand_clean_v3.0.html` (3897 lines, 4 script blocks). Also verified the mobile helper script and fullscreen helper script are now documented as separate helper scripts.

**Reference files that work:**
- `peyvand_clean_final (32).html` — correct popup positioning + glassmorphism + fullscreen reparenting
- `peyvand_clean_final - Copy (29).html` — correct `position: absolute` system (older approach)

**User will restore file to working version. Updated .md files with lessons to prevent repetition.**

## [turn 26 · 2026-12-03]
Completed modularization and product separation. The project moved from a monolithic HTML demo to `src/` modules and `variants/` configurations. Added full and standalone builds, runtime lazy chunks, CI, catalog-aligned product demos, and all nine product variants including evaluation and HR. Enriched CRM, personnel, BPMS, meetings, and archive demos with records, reports, and coded document registration. Source variants are separated into `variants/catalog/` and `variants/presets/`; generated files are separated into `dist/modules/`, `dist/products/`, `dist/presets/`, and shared `dist/assets/`. The full widget stays at `dist/peyvand-full.html`. Latest milestone commit: `b53a0bd`, with successful GitHub Actions. For the chronological guide and important file map, read `IMPLEMENTATION_LOG.md`.

## [turn 27 · 2026-12-04]
Completed the first expansion sprint from `MODULE_EXPANSION_PLAN.md`. Added `src/core/js/feature-utils.js` for feature flags, list filtering/sorting/pagination, validated dialogs, and CSV/text exports. Inbox now supports query/sort/pagination, read/unread state, folder counts, and CSV export. Project supports task edit dialogs, priority/deadline metadata, board filters, and CSV export. Workflow supports cloning, node add/delete, validation, and JSON export. BPMS, documentation-system, and project-managment variants explicitly enable these features. All 22 entries, dedicated expansion tests, gzip budgets, and deterministic rebuild pass. Committed locally as `da7e252`; no Playwright or push.
