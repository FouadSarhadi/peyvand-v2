# AGENTS.md

## File to edit

Edit **`peyvand_clean_v3.0.html`** only. Never edit the `- Copy` / `bad edit` / `backup/` copies — they are snapshots.

## Architecture

Single-file interactive UI demo (~4153 lines, everything inline). No build system, no tests, no lint, no typecheck. Open the HTML file directly in a browser to preview.

Layout: `<style>` CSS (10–838) → `<body>` HTML (840–1226: window chrome, sidebar, topbar, all views; 12 static `.blob` divs at ~950; `#wf-pop-back` at 1202 inside `.window-shell`) → 4 script blocks: Jalali date picker (1228–1591), main app JS (1593–3869), fullscreen IIFE (3870–3969), mobile kanban helper (3971–4151). Key JS: `getOverlayRoot` ~1604, `getShellMetrics` ~1611, `pop` ~1717, `openView` ~1807, `renderTopbarForView` ~1831, delegated click handler ~3415, `init` ~3755. Line numbers shift with every edit.

## Persian RTL

The app is RTL (`dir="rtl"`) with Vazirmatn font. All UI text is Persian. Maintain RTL layout direction and RTL-aware spacing (padding-right/left may be swapped vs LTR defaults).

## Coding conventions

- CSS: minified — one property per line or chained, no blank lines between rules.
- JS: compact vanilla JS, no TypeScript, no frameworks, no build step.
- Event handling: delegation via `document.addEventListener` + `data-*` attributes.
- SVG icons: inline `<use href="#icon-name"/>` referencing a `<defs>` sprite block.
- Shorthands: `q(sel)` = querySelector, `qq(sel)` = querySelectorAll, `esc(str)` = HTML-escape.
- No external JS libraries in the HTML file itself.

## CSS design system

Use `var(--c-*)` variables, not hardcoded colors. Key tokens: `--c-teal` (#22d3ee), `--c-teal-dark` (#06b6d4), `--c-teal-deep` (#0891b2), `--c-sidebar` (#0b1120, dark navy), `--c-bg` (#e8f1f9, light blue-gray), `--c-surface` (#ffffff), `--c-surface-alt` (#f0f6fc), `--c-border` (#d4e0ed), `--c-green` (#34d399), `--c-urgent` (#f87171), `--c-warm` (#fb923c), `--c-blue` (#60a5fa). Type scale: `--fs-2xs` through `--fs-2xl` (9px–21px). Border-radius: `--r-xs:5px`, `--r-sm:7px`, `--r-md:10px`, `--r-lg:13px`, `--r-pill:20px`. Design: dark sidebar + light content area. Buttons use 135deg gradient primary (`#22d3ee→#06b6d4`) + glass ghost. Cards: `.card-head` uses border-only accent (`border-bottom:2px solid rgba(34,211,238,.35)`) with transparent background. Topbar: gradient `--glass-tint-38`→`--glass-tint-28` with `blur(22px)` and `rgba(212,224,237,0.4)` divider. Focus ring: `var(--c-blue)`. Background blobs: 12 individual `.blob` divs inside `.blob-wrap` (absolute, pointer-events:none, z-index:0, inset:-50px 0 0 0, overflow:visible) inside `.app-main`. No animation, no `filter:blur()` — uses `radial-gradient` backgrounds. Sizes 400–520px positioned on a 3×3 grid via px offsets. `.app-main` has solid `#e8f1f9` background. Topbar's `blur(22px)` backdrop-filter shows blobs through it.

## Popup glassmorphism system

All popup/dropdown windows use a shared `.ui-glass` class: dual-background `padding-box`/`border-box` recipe (`linear-gradient(135deg,var(--glass-tint-68),rgba(255,255,255,.05))` over `var(--glass-rim)`), `backdrop-filter:blur(var(--glass-blur-lg)) var(--glass-sat)`, `border:1px solid var(--glass-border)`. The `--glass-*` variables live in `:root` (~34–62).

**Popup positioning (CRITICAL — matches the current file):**
- `getOverlayRoot()` (~1604) returns `q('.window-shell') || q('.hero-visual') || document.body`. Popups are appended INSIDE `.window-shell` as real descendants, so the fullscreen `transform:scale()` scales them with the app.
- `getShellMetrics()` (~1611) returns `{ shell, rect, scale }` with `scale = rect.width / shell.offsetWidth`.
- `pop.open()`/`pop.openCentered()` (~1717), `.ui-popover`, `.ui-tooltip`, `.task-state-menu`, `.notif-hub-panel` all use `position:absolute` inside the overlay root, positioned with shell-relative coordinates divided by `scale`.
- DO NOT switch these to `position:fixed` on `document.body` or delete `getShellMetrics()` — that was a broken experiment (2026-07-21), and the file was restored to this shell-embedded system.

**Tooltip system:** `.ui-tooltip` (`background:rgba(15,23,42,0.96);color:#fff;position:absolute`) is used by `.weekly-tooltip`, `.sales-tooltip`, `.demo-tip`. Appended to the overlay root and positioned at `(e.clientX - shellRect.left)/scale`, `(e.clientY - shellRect.top)/scale` via `getShellMetrics()`.

**Exception:** `.notif-hub-panel` (`position:absolute`, glass) is reparented to the overlay root on open by `openDesktopHub()` (~1948) to escape `.topbar`'s backdrop-filter stacking context, and returned to `.notif-hub--desktop` on close. Positioned via `getBoundingClientRect()` on the bell button + shell math.

**Exception:** `.wf-pop-back` (`position:fixed; background:rgba(15,23,42,.25)`, NO `backdrop-filter`) is static markup at ~1202 INSIDE `.window-shell`, so it travels into the fullscreen wrapper with the shell automatically — no JS reparenting. `.wf-pop` is appended inside it (flexbox centering, `position:static`).

**Form fields inside popups:** `.field-input,.field-select,.field-textarea` use the same glass recipe (`--glass-tint-68` base + `blur-xs`) with `1.5px solid var(--c-border)` — readable on glass popups (not solid white).

## Browser chrome buttons

The browser address bar (`.browser-address-bar`) has three nav buttons (`.browser-nav-btns`) with `data-browser-action="back|forward|refresh"`. These use a **separate click listener** on `.browser-nav-btns` (not the main document delegation) to avoid conflicts. Back/forward use `_navHistory` stack + `_navSuppress` flag. Refresh is a soft reset (not `location.reload()`) — closes popovers/menus/guides, collapses sidebar, resets nav history, opens dashboard-view. This is because the widget will be nested inside a WordPress page.

## Dashboard topbar

The `dashboard-topbar-actions` div is populated dynamically by `renderTopbarForView()` (~1831) via template literal. It contains:
- A `.tb-pill` with the widgets button
- A `.notif-hub--desktop` flex container (gap:15px) holding the notification bell (`#desktop-hub-btn`) and profile button (`#desktop-profile-btn`)

The profile button opens a `pop.open()` popover with `.profile-popup` content (avatar, name علی احمدی, role مدیر فنی, menu rows). Toggle behavior: click again to close. Clicking the notification bell closes the profile popup, and vice versa.

## Create-doc-view tiles

The `create-doc-view` has 4 `.cd-group` cards (نامه, سند, بخشنامه, گزارش) in a 2×2 grid. Each card has a `.cd-group-head` (icon + title) and a `.cd-group-grid` (2×2 sub-items: ایجاد, پیش‌نویس, تعریف الگو, ثبت شماره). The grid fills available height via `grid-template-rows:repeat(2,1fr)`. Sub-items are centered column layout (icon above text). The topbar for this view (`create-doc-topbar-actions`) has شخصی سازی, جستجو, فیلتر buttons using standard `tb-btn` / `tb-btn-ghost` classes.

## Topbar system

`renderTopbarForView(viewId)` hides all topbar slots then shows only the one for the current view. All slot IDs must be in the hide-all-slots array — if a new topbar slot is added, it MUST be included in that array or it will leak into every view. Views in the `noTopbar` list (topbar hidden entirely): `modules-view`, `more-features-view`, `messenger-view`, `performance-view`.

## Popover system

`pop` object (line ~1717) is the single popover system. `pop.open(anchor, title, content, width, cls)` creates a `.ui-popover` in the overlay root (`.window-shell`), positioned relative to anchor with shell-relative scale-aware coordinates. `pop.el` holds the current popover element. Outside-click closes via the main delegation handler. The Escape key also closes it.

## Obfuscation pipeline

`obfuscate.js` is a standalone Node.js minifier: reads `peyvand_obfuscated.html` → minifies CSS + strips HTML comments → writes `peyvand_resume.html`. Run with `node obfuscate.js` from the project root. It does NOT use `javascript-obfuscator` (the package.json dependency is unused/dead weight).

## Reference

See `ARCHITECTURE.md` for full architecture details including form builder, workflow builder, app views, and edit history.
