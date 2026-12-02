# Project: پیوند — Peyvand Demo office automation superapp

## File to work on:
**`peyvand_clean_v3.0.html`**. If ever unsure which file to edit, stop and ask.

## What this is
A single-file interactive UI demo for "پیوند" (Peyvand), a fictional Persian enterprise software product. It's a marketing/pitch asset — a realistic-looking app mockup embedded inside a browser chrome, inside a window chrome. RTL (`dir="rtl"`), Persian language, Vazirmatn font.

## File structure (~3897 lines, everything inline — line numbers shift with each edit)
| Lines (approx) | Content |
|----------------|---------|
| 10–762 | All CSS (`<style>`) |
| 763–1189 | HTML: window chrome, browser bar, sidebar, topbar, all app views |
| 1190–1554 | `<script>` — Jalali date picker engine |
| 1555–3831 | `<script>` — main app JS (all features, event handlers, init) |
| 3832–3897 | `<script>` — fullscreen & mobile helper scripts |

## App views (each is `.app-view` with a unique `id`)
| ID | Tab name (Persian) | Notes |
|----|--------------------|-------|
| `dashboard-view` | داشبورد | default active view |
| `create-doc-view` | ایجاد نامه و سند | grid of action cards |
| `inbox-view` | صندوق وارده | resizable table with row selection, letter detail view |
| `project-view` | پروژه | kanban / scrum / gantt / waterfall modes |
| `form-view` | ایجاد فرم | drag-and-drop form builder (left toolbox + canvas); 3-step wizard: ویرایش → پیش‌نمایش → موفقیت |
| `workflow-view` | گردش‌کار | node-based workflow builder (see below) |
| `messenger-view` | پیام‌رسان | chat UI with sidebar contacts |
| `performance-view` | گزارش عملکرد | individual performance report: period toolbar, KPI rings, goal tracking, task trend bars, attendance donut, feedback. No topbar. |
| `more-features-view` | امکانات بیشتر | feature cards grid |
| `modules-view` | ماژول‌ها | two-column: core modules + solutions |

## Form builder — 3-step wizard (ایجاد فرم tab)
State: `formState = {key, step, slots}`. Steps 1/2/3 rendered by `renderFormPaper()`.

- **Step 1 (ویرایش):** `renderFormPaper()` — drag-and-drop canvas. Header + grid wrapped in a single outer `<div style="border:1px solid var(--c-border);border-radius:12px;overflow:hidden">`. Header inside has only a bottom border.
- **Step 2 (پیش‌نمایش):** `renderFormPreview()` — read-only preview rows. Same outer-wrapper pattern.
- **Step 3 (موفقیت):** `renderFormSuccess()` — success screen.

`FORM_CATALOG` holds form templates (`leave`, `purchase`, `mission`, `review`, `support`), each with `title` and `slots[]`.
`FORM_LAYOUT` defines column counts and span per slot type per form key.

## Workflow builder (گردش‌کار tab) — 3-step wizard
Lives in `workflow-view`. JS starts around line 2480.

**Architecture (current — fully replaced drag-and-drop):**
- `WF_CATALOG` — 3 fixed presets: `leave` (مرخصی), `purchase` (خرید), `contract` (قرارداد). Each has `title`, `nodes[]`. Each node has `id`, `type` (`start`|`task`|`decision`|`notify`|`end`), `title`, `locked`, `branch` (`null`|`'yes'`|`'no'`), `defaults{}`.
- `WF_OPTS` — dropdown option lists: `roles`, `posts`, `persons`, `actions`, `methods`, `recipients`, `templates`, `deadlines`, `priorities`.
- `WF_ND_COLORS`, `WF_ND_TAGS`, `WF_ND_BG` — per-type display maps used in nodes and popup.
- State: `wfState = {step, key, cfg}` — `cfg` is a flat map of `nodeId → {assignee, action, deadline, …}`.
- `wfReset(key)` — resets state to step 1 with given preset key.
- `wfRender()` — calls `wfRenderStep1/2/3(root)` based on `wfState.step`.
- `wfRenderStep1(root)` — header pill + `wf-canvas-wrap` (dotted bg) + sticky `wf-step-bar`. Canvas content from `wfCanvasHtml()`.
- `wfRenderStep2(root)` — header pill + `wf-pv-wrap` (white) + sticky `wf-step-bar`. Chart from `wfPvForkHtml()` / `wfPvNdHtml()`.
- `wfRenderStep3(root)` — header pill + `wf-pv-wrap` with step-bar **inside** the wrap (sticky bottom). Success icon + text.
- `wfOpenPopup(nodeId)` / `wfClosePopup()` — popup modal for configuring a node's dropdowns.
- `wfCfgOf(nodeId)` — returns merged cfg (user overrides over node defaults).

**Node rendering (step 1 — BPMN standard shapes):**
- `start` → `wf-bpmn-ev` + `wf-bpmn-start` (thin teal circle)
- `end` → `wf-bpmn-ev` + `wf-bpmn-end` (thick dark-red circle)
- `decision` → `wf-bpmn-gw` + `wf-bpmn-diamond` (rotated square, × inside)
- `task` → `wf-nd` card + ♟ marker + `wf-nd-cfg` button (38×38px, teal-tinted)
- `notify` → `wf-nd` card + ✉ marker + `wf-nd-cfg` button

**Fork connector (both step 1 `wfForkHtml` and step 2 `wfPvForkHtml`):**
- Table with `border-collapse:collapse`, `table-layout:fixed`, `width:100%`.
- **Split row** (14px): `border-top` on both tds → single full-width horizontal bar. No side borders.
- **Content row**: no borders. Each td has padding:10px 8px. Column content: `tag → 10px stub → arrowhead → node(s) with arrows between`.
- **Merge row** (14px): `border-bottom` on both tds → single full-width horizontal bar.
- Above table: 14px center `stub` div connecting from decision node. Below table: stub + arrow + end node.
- No `border-left`/`border-right` on any cell — this was the key fix that stopped borders from forming a rectangle around nodes.

**Step layout structure (all 3 steps):**
- Header bar: `flex-shrink:0`, teal-tinted, `justify-content:space-between` → title (visual right) + step pill (visual left).
- Step pill: `wfStepPill(n)` — single pill showing current step number + label.
- Steps 1+2: scroll area (`wf-canvas-wrap` or `wf-pv-wrap`) + `wf-step-bar` as siblings inside `wf-root`.
- Step 3: `wf-pv-wrap` contains both the success content AND `wf-step-bar` as last child (sticky bottom inside the wrap).
- `wf-step-bar`: `position:sticky; bottom:-15px; margin:0 -15px -15px` — sticks to bottom of its scroll container.

## Performance view (گزارش عملکرد tab)
Lives in `performance-view`. No topbar. Has its own built-in period toolbar (`#perf-period-toolbar`).

**Architecture:**
- `PERF_DATA` — static data object with 4 periods: `month` (ماهانه · دی ۱۴۰۳), `quarter` (سه‌ماهه · پاییز ۱۴۰۳), `half` (شش‌ماهه · نیمه دوم ۱۴۰۳), `year` (سالانه · ۱۴۰۳). Each has: `label`, `composite`, `delta`, `deltaDir`, `rank{pos,total}`, `goals{pct,done,total}`, `tasks{pct,labels[],trend[]}`, `attendance{present,absent,leave,late}`, `feedback{avg,count,items[]}`.
- `PERF_STATUS_COLORS` / `PERF_STATUS_LABELS` — attendance status display maps.
- State: `S.perfPeriod` (default `'month'`). Toolbar buttons use `data-perf-period` attribute.
- `renderPerformanceView(period)` — updates `S.perfPeriod`, toggles toolbar button active states, calls `buildPerformanceHTML(d)`.
- `buildPerformanceHTML(d)` — returns HTML string with: hero card (KPI ring + composite score + delta + rank/grade/goals), 2×2 KPI grid (goals ring, task trend bars, attendance donut + legend, feedback stars + list).
- Helper functions: `perfRingSvg(pct, color, size, stroke)`, `perfMultiRingSvg(segments, size, stroke)`, `donutSegmentPath(cx, cy, r, startDeg, endDeg, halfStroke)`, `perfTrendBars(values, labels)`, `perfStars(rating)`, `perfGrade(composite)`.

## CSS design system (CSS variables in `:root`)
Key colors: `--c-teal:#22d3ee`, `--c-teal-dark:#06b6d4`, `--c-teal-deep:#0891b2`, `--c-sidebar:#0b1120`, `--c-bg:#e8f1f9`, `--c-surface:#fff`, `--c-surface-alt:#f0f6fc`, `--c-border:#d4e0ed`, `--c-green:#34d399`, `--c-urgent:#f87171`, `--c-warm:#fb923c`, `--c-blue:#60a5fa`. Type scale: `--fs-2xs:9px`, `--fs-xs:10.5px`, `--fs-sm:12px`, `--fs-md:13px`, `--fs-lg:15px`, `--fs-xl:17px`, `--fs-2xl:21px`. Border-radius: `--r-xs:5px`, `--r-sm:7px`, `--r-md:10px`, `--r-lg:13px`, `--r-pill:20px`. Design: dark sidebar + light content. Buttons use 135deg gradient (`#22d3ee→#06b6d4`) + glass ghost. Cards: `.card-head` uses border-only accent (`border-bottom:2px solid rgba(34,211,238,.35)`) with transparent background. Topbar: gradient `--glass-tint-38`→`--glass-tint-28` with `blur(22px)` and `rgba(212,224,237,0.4)` divider. Focus ring: `var(--c-blue)` (contrasting, not teal). Background blobs: 12 static DOM elements inside `.blob-wrap` (absolute, pointer-events:none, z-index:0, inset:-50px 0 0 0, overflow:visible) inside `.app-main`. Each blob has `border-radius:50%` and a `radial-gradient` background (no filter:blur, no animation). Sizes 400–520px positioned on a 3×3 grid via px offsets. `.app-main` has solid `#e8f1f9` background. Topbar `blur(22px)` shows blobs through it. Popup system: `.ui-glass` class with dual-background `padding-box`/`border-box` + `--glass-rim` gradient, `position:fixed` on `document.body`. Tooltips: `.ui-tooltip` uses `position:fixed`, positioned at `e.clientX/clientY` directly. Task state colors: done `#0891b2`, not-done `#e07a5f`. Progress bars: orange (#fb923c) <25%, yellow (#facc15) 25-50%, teal (#22d3ee) 50-75%, blue (#60a5fa) >75%.

## Coding style in this file
- CSS is minified (properties on one line per rule or chained)
- JS is also fairly compact — no TypeScript, no build tools, vanilla JS
- No external JS dependencies (date picker is custom inline engine)
- Event handling uses delegation (`document.addEventListener('click', ...)`) and `data-*` attributes
- SVG icons are inline `<use href="#icon-name"/>` referencing a `<defs>` sprite block
- Helper shorthands: `q(sel)` = `document.querySelector`, `qq(sel)` = `document.querySelectorAll`, `esc(str)` = HTML-escape

---

## Critical: Popup positioning system (DO NOT CHANGE)

The popup system is fragile and was broken multiple times in session 2026-07-21. These rules are non-negotiable:

### CSS rules (ALL use `position: fixed`)
- `.ui-popover` — `position: fixed` (NOT absolute)
- `.ui-tooltip` — `position: fixed` (NOT absolute)
- `.task-state-menu` — `position: fixed` (NOT absolute)
- `.notif-hub-panel` — `position: fixed` (NOT absolute)

### `getOverlayRoot()` — DO NOT CHANGE
Returns `document.fullscreenElement || document.body`. This is fullscreen-aware. DO NOT change to `.window-shell` or `.hero-visual` — those break positioning.

### Popover positioning (`pop.open`, `pop.openCentered`)
- Uses `position: fixed` with viewport coordinates from `getBoundingClientRect()`
- DO NOT add `getShellMetrics()` — it doesn't exist in reference files
- DO NOT convert coordinates by dividing by scale — the reference file uses raw viewport coords

### `openDesktopHub()` / `closeDesktopHub()`
- `openDesktopHub()` moves panel to `getOverlayRoot()` via `appendChild`, positions at `r.left` and `r.bottom + 8`
- `closeDesktopHub()` moves panel back to `.notif-hub--desktop`
- DO NOT use `getShellMetrics()` for positioning

### `wf-pop-back` fullscreen reparenting (CRITICAL)
The fullscreen IIFE MUST reparent `#wf-pop-back` into the wrapper on enter and restore on exit. Without this, the workflow popup disappears in fullscreen. Variables needed:
```js
var wfPopBack = document.getElementById('wf-pop-back');
var wfPopOrigParent = null, wfPopOrigSibling = null;
```

### Reference files for popup behavior
- `peyvand_clean_final (32).html` — has correct popup positioning + glassmorphism
- `peyvand_clean_final - Copy (32).html` — same file, different name
- `peyvand_clean_final - Copy (29).html` — has correct `position: absolute` system (older, different approach)

## Edit Log
> Note: log starts mid-project. Earlier edits before 2026-06-23 are not recorded here.

| Date | What | Why |
|------|------|-----|
| 2026-06-23 | **workflow-view iteration 2**: Removed preset tiles (wf-presets) from canvas — accessible via نمونه‌ها button. Replaced 3-box stepper with single pill (wfStepPill). Removed "اجرای آزمایشی" topbar button. BPMN-standard node shapes: circle (start), thick-border circle (end), rotated square diamond (decision), compact square rectangle (task/notify). Fixed fork connector — single vertical line splits into branch cols with wf-fork-sep divider. All step bottom buttons now use form-topbar-btn style in a sticky wf-step-bar. Trimmed WF_OPTS to only values used across the 3 workflows. Removed emojis from step 3. wfPvForkHtml now properly shows configured values per node. |
| 2026-06-23 | **workflow-view full redesign**: Replaced old drag-and-drop palette+canvas system with a 3-step wizard (پیکربندی → پیش‌نمایش → ذخیره). Added `WF_CATALOG` (3 presets: مرخصی, خرید, قرارداد) and `WF_OPTS` (roles/posts/persons/actions/methods/templates/deadlines). Each node is compact and editable via a centered popup modal with grouped dropdowns. Step 2 shows a visual HTML/CSS flowchart with color-coded boxes, arrows, decision diamond, and yes/no branch columns. Removed palette, cfg panel, drag-and-drop, `wfNodes[]`, `wfSelId`, `wfNextId`. Added `wfState`, `wfReset()`, `wfRender()`, `wfOpenPopup()`, `wfClosePopup()`. Popup backdrop `#wf-pop-back` and `#wf-run-toast` added as fixed-position globals in HTML. | First-timer UX: guide user through a realistic workflow with illusion of choice via fixed-structure presets and dropdown-only config. |
| 2026-06-23 | **form-view step 1**: Wrapped the green header + slot grid in a shared outer `<div style="border:1px solid var(--c-border);border-radius:12px;overflow:hidden">` and removed the border from the header element itself (kept only `border-bottom`). Also moved grid padding inside the wrapper. | Step 1's header was 2px narrower than the grid below it because `border:1px solid` on the header itself consumed width via box-sizing, while the grid had no border. Now matches step 2's structure exactly. |
| 2026-06-23 | **workflow fork connectors (many iterations)**: Replaced T-junction absolute-positioned divs and CSS-border approaches with a `border-collapse:collapse` table. Split row has `border-top` on both tds (full-width horizontal bar). Merge row has `border-bottom`. Content row has NO side borders (key fix — side borders caused a rectangle around nodes). Each branch column starts with: tag → 10px stub → arrowhead → nodes with arrows between. End node is passed into fork functions and rendered below merge bar with stub+arrow. |
| 2026-06-23 | **workflow step 3 step-bar placement**: Moved `wf-step-bar` inside `wf-pv-wrap` in step 3 so `position:sticky;bottom:-15px` works against the scroll container, matching steps 1 and 2. |
| 2026-06-23 | **workflow wf-nd-cfg button**: Enlarged from 30×30px to 38×38px, icon 15px→19px, changed from muted grey to teal-tinted border+bg with teal shadow so it reads as a clear action button. |
| 2026-06-23 | **wf-canvas-wrap + wf-pv-wrap**: Added `scrollbar-gutter:stable` so gutter space is reserved even when content doesn't overflow — prevents width shift between steps that have a scrollbar and steps that don't. |
| 2026-06-28 | **Browser nav buttons (back/forward/refresh)**: Added `data-browser-action` attributes to the three SVG buttons in `.browser-nav-btns`. Implemented `_navHistory` stack + `_navIdx` pointer + `_navSuppress` flag. `openView` wrapped non-destructively with `_origOpenView` to record history on normal navigation. Separate click listener on `.browser-nav-btns` (not main delegation) handles back/forward/refresh. Forward button opacity toggles based on history position. |
| 2026-06-28 | **Soft refresh for WP widget**: Refresh button does NOT call `location.reload()`. Instead: closes popover, task menu, desktop hub, guide overlay; collapses sidebar; resets nav history to `['dashboard-view']`; opens dashboard-view. Reason: widget will be embedded in WordPress page. |
| 2026-06-28 | **Profile button + popup**: Added `icon-profile-user` SVG sprite (Feather user icon, viewBox "0 3 24 19" for centering). Profile button (`.profile-btn`, 46×46px) added inside `notif-hub--desktop` flex container (gap:15px) next to notification bell. Click opens `pop.open()` with `.profile-popup` showing avatar initial ع, name علی احمدی, role مدیر فنی, and menu rows (profile, settings, password, help, logout). Toggle: click again closes. |
| 2026-06-28 | **SVG icon centering**: For asymmetric icons (person outline with head/body), use viewBox Y-offset to center visual weight. Standard Feather user icon `viewBox="0 3 24 19"` clips 3px top / 2px bottom from 24×24, centering the content's visual center at y=12.5 = viewBox center. |
| 2026-06-28 | **Create-doc-view tile layout**: Changed `.create-doc-grid` to `grid-template-rows:repeat(2,1fr)` with `gap:10px;padding:2px` so 4 `.create-group` cards fill the appview in a 2×2 grid. Removed `aspect-ratio:1/1` from cards. Inner `.create-group-grid` uses `grid-template-rows:repeat(2,1fr);flex:1` so sub-items distribute evenly. |
| 2026-06-28 | **Create-doc-view tile restyle**: Header: padding 14px 16px, icon 24px, title 14px. `.create-sub` items restyled as centered column layout (icon above text), font-weight 600, icon 18px stroke-width 1.5, padding 10px 8px. |
| 2026-06-28 | **Topbar slot fix**: `create-doc-topbar-actions` was missing from the hide-all-slots array in `renderTopbarForView()`. Added it so the create-doc topbar buttons only show on `create-doc-view`, not every tab. |
| 2026-06-28 | **Profile/notification hub mutual close**: Added `closeDesktopHub()` in profile button handler and `if (pop.el) pop.close()` in notification hub handler so clicking one always closes the other. |
| 2026-06-28 | **Create-doc topbar restyle**: Changed create-doc topbar buttons from `form-topbar-btn ready/blank` to `tb-btn tb-btn-primary` / `tb-btn tb-btn-ghost` to match the standard topbar button system used in all other views. |
| 2026-06-28 | **Create-doc CSS class prefix**: Renamed all create-doc CSS classes to `cd-` prefix to prevent cross-view leaks: `.create-doc-grid`→`.cd-grid`, `.create-group`→`.cd-group`, `.create-group-head`→`.cd-group-head`, `.create-group-title`→`.cd-group-title`, `.create-group-grid`→`.cd-group-grid`, `.create-sub`→`.cd-sub`. Updated all HTML, CSS, responsive breakpoints, and JS references. |
| 2026-06-29 | **Color redesign — Deep Ocean (partial)**: Attempted full dark theme with `--c-bg:#0f172a`, `--c-surface:#1e293b`, `--c-border:#293548`, light text. Remapped ~120 hardcoded `rgba(117,216,208,...)` to `rgba(34,211,238,...)`. Updated all CSS variables, hardcoded hex values, inline HTML styles, JS template literals, and datepicker. Result: dark sidebar + dark appview. |
| 2026-06-29 | **Color redesign revert to light content**: Reverted from full dark theme back to dark sidebar + light content area. New palette: `--c-bg:#e8f1f9`, `--c-surface:#ffffff`, `--c-surface-alt:#f0f6fc`, `--c-border:#d4e0ed`, text `#0f172a`/`#334155`/`#64748b`. Sidebar stays dark `#0b1120`. Kept new teal accent `#22d3ee` (replaced old `#75d8d0`). |
| 2026-06-29 | **Background depth + button restyle**: Added radial gradient waves on `.app-main` (teal/blue/green at 4-6% opacity). Restyled all buttons: primary uses `linear-gradient(135deg, teal→teal-dark)` with glow shadow, ghost uses frosted glass `rgba(255,255,255,0.7)`. Cards get inner white shadow. Icons use gradient backgrounds. Kanban/scrum columns get gradient backgrounds. Topbar gets gradient. Window titlebar gets gradient. Chat sent messages use gradient. Progress bars use gradient with glow. File grew +92 lines, +12.9KB from back-and-forth. **Open issue**: background gradients not visible enough (opacity too low on light bg), cards not semi-transparent (still opaque white). |
| 2026-06-29 | **Stronger gradients + semi-transparent cards**: Upgraded `.app-main` to 4-layer radial-gradient with higher opacity: teal 0.18 at 15%25%, blue 0.14 at 85%15%, green 0.10 at 70%75%, warm 0.06 at 40%60%. Fixed pixel sizes (320px/280px/350px/200px) for visible blob shapes. Changed `.card` to `rgba(255,255,255,0.65)` + `backdrop-filter:blur(10px)`. Changed `.cd-group` and `.feature-card` to `rgba(255,255,255,0.55)` + `backdrop-filter:blur(8px)`. Changed `.cd-sub` to transparent. All surfaces (kanban, inbox, chat, form, workflow, popovers) updated to semi-transparent glass. |
| 2026-06-29 | **Topbar gradient + boosted contrast**: Topbar changed to `linear-gradient(180deg,rgba(255,255,255,0.92),rgba(240,246,252,0.92))` with visible `rgba(212,224,237,0.8)` bottom divider. Background blobs upgraded to 5 layers: teal 0.28 (380px), blue 0.24 (320px), green 0.18 (400px), warm 0.12 (250px), purple 0.10 (180px). All icon gradients boosted to 0.25/0.15 opacity. All button gradients use direct hex `#22d3ee→#06b6d4` with stronger glow shadows (0.4 opacity). |
| 2026-06-29 | **Card styling: removed double-border + card head border**: Removed card's own `border:none`. Card head (`.card-head`) gets `border:2px solid var(--c-border)` with `border-radius:var(--r-md) var(--r-md) 0 0`. No double-border gap between card head and card body. |
| 2026-06-29 | **Dashboard card padding + unified classes**: Removed `weekly-card` and `sales-card` CSS classes from HTML cards — all dashboard cards use `.card` class directly. `.barchart` height set to 180px directly. Dashboard-view padding reduced from 12px to 6px top/bottom. |
| 2026-06-29 | **Button icon/text alignment fix**: Added `display:inline-flex;align-items:center;gap:6px` to `.btn` class to fix icon/text vertical misalignment across all buttons. |
| 2026-06-29 | **Topbar blob visibility**: Topbar opacity reduced from 92% to 35% with `backdrop-filter:blur(16px)` so background blobs remain visible through the topbar. Divider opacity also reduced to 0.4. |
| 2026-06-29 | **Open issues**: User wants "colorful blobs and lights" beyond CSS radial gradients — may need pseudo-elements or animated effects. Card header opacity at 80-90% + semi-transparent content with 20% white overlay requested then reverted — may revisit. File grew +257 lines from redesign cycles — cleanup opportunity. |
| 2026-06-29 | **Popup glassmorphism system**: Created `.ui-glass` class (`rgba(255,255,255,0.4);backdrop-filter:blur(30px);border:1px solid rgba(255,255,255,0.5)`). All popovers (`pop.open`, `pop.openCentered`) now use `position:fixed` on `document.body` — this escapes all stacking contexts and is the only way `backdrop-filter` can blur app content. Removed `.ui-overlay-root` (dead code). `.notif-hub-panel` uses solid `rgba(255,255,255,0.92)` (can't blur inside topbar stacking context). `.wf-pop` has explicit glass CSS. Created `.ui-tooltip` class for tooltips. Form fields (`.field-input,.field-select,.field-textarea`) use solid `#fff` background. Topbar transparency reduced to 25%. |
| 2026-06-29 | **Key discovery: `position:fixed` vs `position:absolute` for backdrop-filter**: `position:absolute` inside any positioned ancestor creates a stacking context that traps `backdrop-filter`. `position:fixed` escapes all stacking contexts and positions relative to the viewport. This is why `pop.open` with `position:absolute` showed no blur, but `position:fixed` works. `.wf-pop` was always `position:fixed` inside `.wf-pop-back` (also `position:fixed`), which is why it worked in the original code. |
| 2026-06-29 | **Structural fix: notif-hub-panel blur (root cause solved)**: Panel was `position:absolute` inside `.topbar` which has `backdrop-filter:blur(16px)` + `z-index:5` creating an isolated stacking context — blur could only see topbar gradient, not app content. Fixed with `position:fixed` + JS DOM relocation to `document.body` on open, back to `.notif-hub--desktop` on close. Panel positioned via `getBoundingClientRect()` on bell button. Selector change required: `.notif-hub--desktop .notif-hub-panel` descendant selectors → `#desktop-hub-panel` ID selectors (descendant selectors break when element moves to `document.body`). |
| 2026-06-29 | **Structural fix: wf-pop dark overlay poisoning**: `.wf-pop-back` dark overlay `rgba(15,23,42,.35)` sat between popup and app content — `backdrop-filter` blurred the dark layer producing muddy glass. Fixed by moving `.wf-pop` INSIDE `.wf-pop-back` (flexbox centering from parent), changing overlay to `rgba(15,23,42,.25)` with NO `backdrop-filter` (only the popup itself is blurry). `.wf-pop` uses `position:static`. |
| 2026-06-29 | **Stacking context trap pattern (critical)**: `backdrop-filter` can only blur content within the same stacking context. Ancestor's `backdrop-filter` + `position` + `z-index` creates isolation boundary. When a popup is trapped, use `position:fixed` + JS DOM relocation to `document.body` on open, back to original parent on close. |
| 2026-06-29 | **Dark overlay poisons backdrop-filter (critical)**: A dark semi-transparent overlay behind a glass popup causes `backdrop-filter` to blur the dark layer, producing muddy/tinted glass instead of clean frosted glass. Fix: move popup inside overlay (flexbox centering), remove `backdrop-filter` from overlay, keep only popup's own `backdrop-filter`. |
| 2026-06-29 | **Popover positioning fix (RTL)**: Profile button popover was opening to the left and outside `.app-view.active`. Fixed `pop.open()` positioning: try `ar.left - width` (left of anchor) first, flip to `ar.right + gap` if overflow, clamp within `.app-view.active` bounds (not `window.innerWidth`). |
| 2026-06-29 | **Animated background blobs**: Replaced static CSS `radial-gradient` layers on `.app-main` with 8 animated DOM elements inside `.blob-wrap`. Each `.blob` is absolutely positioned, `border-radius:50%;filter:blur(80px);opacity:.55`, with unique `@keyframes` animation (18–24s alternating drift, scale oscillation). Removed `background-image` from `.app-main`. Added `z-index:0` to `.blob-wrap`, `z-index:1` to `.app-view` and topbar. |
| 2026-06-29 | **Tooltip positioning fix**: Tooltips (`.ui-tooltip`) were broken — `position:absolute` inside `document.body` with `getShellMetrics()` coordinate math produced wrong positions. Root cause: `getOverlayRoot()` returns `document.body`, but JS calculated position relative to `.window-shell`. Fixed: changed `.ui-tooltip` to `position:fixed`, replaced shell-relative math with direct `e.clientX`/`e.clientY` in weekly chart, sales pie, and demo-tip handlers. |
| 2026-06-29 | **Task state color unification**: Changed task done/not-done colors from `--c-green`/`--c-urgent` to palette-harmonious tones: done `#0891b2` (teal-deep), not-done `#e07a5f` (soft coral). Applied to: `.task.done`, `.task.not-done` (background, border-color, dot, text), `.task-state-menu` button colors. Task state menu background changed to `rgba(255,255,255,0.92)` for readability. |
| 2026-06-29 | **Progress bar color hierarchy**: Mapped `.prog-fill` colors by completion: 22% → orange `#fb923c`, 48% → yellow `#facc15`, 60% → teal `#22d3ee`, 75% → blue `#60a5fa` (default). Changed `.prog-track` to solid `#fff` (was semi-transparent). |
| 2026-06-29 | **Dashboard tasks layout**: Tasks use `width:calc(100% - 18px)` + `align-items:center` on `.tasks` container for uniform sizing with balanced margins. Removed `padding-inline-end:4px` from `.tasks` (was causing RTL asymmetry). `.card-head + *{padding:11px 12px}` provides content spacing inside cards (card itself has `padding:0`). |
| 2026-06-29 | **RTL spacing lesson (critical)**: In RTL layouts, `padding-inline-end` adds space to the LEFT side. When combined with `align-items:center`, asymmetric inline padding shifts the centering axis, making margins appear unequal. Fix: remove `padding-inline-end` when no scrollbar is needed, keep container padding symmetric. |
| 2026-06-28 | **Prog-list width fix (critical CSS lesson)**: After 20+ failed attempts, discovered that in a column-flex `.card`, `align-items:stretch` forces children to full parent width. `width`/`padding` changes on the child don't change its outer box. The fix: `margin:0 auto` on the cross-axis overrides stretch, `width` sets target size, `min-width:0` overrides flex default `min-width:auto` (which otherwise prevents shrinking below content width). Used `.card-head + .prog-list` selector (specificity 0,2,0) to beat `.card-head + *` (0,1,0) for targeted padding without affecting other card children. Final: `.card-head + .prog-list{padding:8px 12px 14px}` + `.prog-list{...width:calc(100% - 36px);min-width:0;margin:0 auto}`. |
| 2026-07-21 | **Performance view (گزارش عملکرد)**: New `performance-view` tab added between messenger and more-features. Sidebar nav item with `#icon-nav-performance` SVG sprite (clock/gauge icon). No topbar — has built-in period toolbar with 4 buttons (ماهانه/سه‌ماهه/شش‌ماهه/سالانه). `PERF_DATA` holds static data for 4 periods. `renderPerformanceView(period)` toggles toolbar active states and renders `buildPerformanceHTML(d)`. Hero card with KPI ring + composite score + delta + rank/grade/goals stats. 2×2 KPI grid: goals ring chart, task trend bars, attendance donut + legend, feedback stars + list. CSS: `.perf-hero`, `.kpi-ring`, `.perf-kpi-grid`, `.perf-trend-chart`, `.perf-feedback-*` classes (lines 231–239). JS: helper functions `donutSegmentPath`, `perfRingSvg`, `perfMultiRingSvg`, `perfTrendBars`, `perfStars`, `perfGrade` (lines 2126–2749) plus `renderPerformanceView` at line 2813. Added to `GUIDE_ORDER` and `noTopbar` lists. | Added outside of VS/mimo/architecture code. |
| 2026-07-21 | **Glassmorphism system expansion**: Expanded `.ui-glass` from simple `rgba(255,255,255,0.4);blur(30px)` to dual-background `padding-box`/`border-box` technique with specular rim light. Added `--glass-*` CSS variables: blur tiers (`--glass-blur-xs/sm/md/lg`), saturation (`--glass-sat`), tint opacities (18/28/38/52/68/80%), border (`--glass-border`, `--glass-border-soft`), shadows (`--glass-shadow`, `--glass-shadow-lg`, `--glass-shadow-sm`), highlights (`--glass-highlight`, `--glass-highlight-teal`), rim lights (`--glass-rim`, `--glass-rim-dark`, `--glass-rim-teal`), dark tints (`--glass-dark-tint`, `--glass-dark-tint-strong`), teal gradient (`--glass-teal-tint`). All surfaces now use consistent glass recipe with `--glass-rim` gradient visible through transparent border. | 2026 glass design standard compliance. |
| 2026-07-21 | **Design system refinement (frontend-design review)**: Added `--fs-*` type scale (7 steps: 9px–21px) and `--r-xs:5px`/`--r-pill:20px` border-radius tokens. Migrated ~35 hardcoded font sizes and ~12 hardcoded border-radius values to tokens. Focus ring changed from `var(--c-teal)` to `var(--c-blue)` for contrast against teal/white surfaces. Topbar opacity bumped from 18-28% to 28-38% for better spatial hierarchy. Card heads lightened: removed triple-teal (background tint + side border + bottom border), now border-only accent (`border-bottom:2px solid rgba(34,211,238,.35)` with transparent background). | Based on frontend-design skill review. |
