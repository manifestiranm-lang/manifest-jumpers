var e=`/* ============================================================================================
   Design styles (Settings › App › Look › Styles). One place decides how every shared piece looks:
   page, cards, buttons, fields, switches (segments), chips, the side menu, icons, fonts and motion.
   Each style only sets the tokens (--s-…) at the top; the shared rules below read them.
   This sheet is added as <style id="theme-style"> and is never recoloured by the theme engine.
   ============================================================================================ */
/* ---------------------------------------------------------------- tokens of each style ---- */
html[data-style="cockpit"] {
  --s-page: #03070a; --s-page-img: linear-gradient(color-mix(in srgb, var(--s-line) 4%, transparent) 1px, transparent 1px), linear-gradient(90deg, color-mix(in srgb, var(--s-line) 3%, transparent) 1px, transparent 1px); --s-page-size: 100% 26px, 26px 100%;
  --s-side: #04090c; --s-side-line: color-mix(in srgb, var(--s-line) 22%, transparent);
  --s-card: rgba(4,12,16,.92); --s-card-line: 1px solid color-mix(in srgb, var(--s-line) 28%, transparent); --s-card-r: 3px; --s-card-sh: inset 0 0 0 1px color-mix(in srgb, var(--s-line) 5%, transparent), 0 0 24px color-mix(in srgb, var(--s-line) 6%, transparent); --s-blur: none;
  --s-text: #c9fbff; --s-muted: #6fb7c0; --s-head-font: inherit; --s-body-font: inherit; --s-num: inherit;
  --s-acc: #ffb733; --s-acc-ink: #130b00; --s-line: #35f0ff;
  --s-btn-bg: transparent; --s-btn-fg: var(--s-line); --s-btn-line: 1px solid var(--s-line); --s-btn-r: 2px; --s-btn-sh: inset 0 0 14px color-mix(in srgb, var(--s-line) 25%, transparent); --s-btn-w: 700; --s-btn-tt: uppercase;
  --s-pri-bg: var(--s-acc); --s-pri-fg: #130b00; --s-pri-line: 1px solid var(--s-acc); --s-pri-sh: 0 0 16px color-mix(in srgb, var(--s-acc) 45%, transparent);
  --s-fld-bg: rgba(0,0,0,.55); --s-fld-line: 1px solid color-mix(in srgb, var(--s-line) 35%, transparent); --s-fld-r: 2px; --s-fld-fg: #bff8ff; --s-fld-focus: 0 0 0 1px var(--s-line), 0 0 12px color-mix(in srgb, var(--s-line) 35%, transparent);
  --s-seg-bg: rgba(0,0,0,.4); --s-seg-line: 1px solid color-mix(in srgb, var(--s-line) 35%, transparent); --s-seg-r: 2px; --s-seg-on: color-mix(in srgb, var(--s-line) 18%, transparent); --s-seg-on-fg: var(--s-line); --s-seg-on-sh: inset 0 -2px 0 var(--s-line);
  --s-chip-r: 2px; --s-nav-on: color-mix(in srgb, var(--s-line) 12%, transparent); --s-nav-on-fg: var(--s-line); --s-nav-on-line: inset 3px 0 0 var(--s-line);
  --s-icon: 1.3; --s-ease: steps(6, end); --s-dur: .18s; --s-hover: translateY(0); --s-press: scale(.98);
  --s-enter: s-scan .5s ease-out both;
}
html[data-style="glass"] {
  --s-page: #2a1b5c; --s-page-img: radial-gradient(60% 70% at 85% 10%, rgba(255,95,162,.55), transparent 70%), radial-gradient(55% 60% at 10% 90%, rgba(242,163,91,.45), transparent 70%), linear-gradient(140deg, #3b2696, #5b3fd8 45%, #b04fa0); --s-page-size: auto;
  --s-side: rgba(255,255,255,.08); --s-side-line: rgba(255,255,255,.18);
  --s-card: rgba(255,255,255,.13); --s-card-line: 1px solid rgba(255,255,255,.28); --s-card-r: 24px; --s-card-sh: 0 12px 40px rgba(20,8,60,.25); --s-blur: blur(18px) saturate(1.3);
  --s-text: #ffffff; --s-muted: rgba(255,255,255,.75); --s-head-font: inherit; --s-body-font: inherit; --s-num: inherit;
  --s-acc: #ffffff; --s-acc-ink: #5b3fd8; --s-line: #ffffff;
  --s-btn-bg: rgba(255,255,255,.16); --s-btn-fg: #fff; --s-btn-line: 1px solid rgba(255,255,255,.4); --s-btn-r: 16px; --s-btn-sh: 0 6px 18px rgba(20,8,60,.18); --s-btn-w: 700; --s-btn-tt: none;
  --s-pri-bg: #ffffff; --s-pri-fg: #5b3fd8; --s-pri-line: 1px solid #ffffff; --s-pri-sh: 0 8px 22px rgba(20,8,60,.25);
  --s-fld-bg: rgba(255,255,255,.14); --s-fld-line: 1px solid rgba(255,255,255,.35); --s-fld-r: 14px; --s-fld-fg: #fff; --s-fld-focus: 0 0 0 3px rgba(255,255,255,.35);
  --s-seg-bg: rgba(255,255,255,.14); --s-seg-line: 1px solid rgba(255,255,255,.25); --s-seg-r: 16px; --s-seg-on: #ffffff; --s-seg-on-fg: #5b3fd8; --s-seg-on-sh: 0 4px 14px rgba(20,8,60,.2);
  --s-chip-r: 20px; --s-nav-on: rgba(255,255,255,.22); --s-nav-on-fg: #fff; --s-nav-on-line: 0 6px 18px rgba(20,8,60,.2);
  --s-icon: 2; --s-ease: cubic-bezier(.34, 1.56, .64, 1); --s-dur: .35s; --s-hover: translateY(-2px) scale(1.01); --s-press: scale(.97);
  --s-enter: s-float .55s cubic-bezier(.34, 1.56, .64, 1) both;
}
html[data-style="paper"] {
  --s-page: #efe4c8; --s-page-img: repeating-linear-gradient(0deg, transparent 0 29px, color-mix(in srgb, var(--s-line) 13%, transparent) 29px 30px), linear-gradient(90deg, transparent 0 calc(100% - 64px), color-mix(in srgb, var(--s-acc) 25%, transparent) calc(100% - 64px) calc(100% - 62px), transparent calc(100% - 62px)); --s-page-size: auto;
  --s-side: #e7d9b6; --s-side-line: color-mix(in srgb, var(--s-line) 35%, transparent);
  --s-card: #f8f1de; --s-card-line: 1.5px solid color-mix(in srgb, var(--s-line) 55%, transparent); --s-card-r: 3px 10px 4px 12px / 12px 4px 10px 3px; --s-card-sh: 2px 3px 0 color-mix(in srgb, var(--s-line) 18%, transparent), 0 10px 18px rgba(80,60,20,.08); --s-blur: none;
  --s-text: #1e2a4a; --s-muted: #51607f; --s-head-font: inherit; --s-body-font: inherit; --s-num: inherit;
  --s-acc: #b3261e; --s-acc-ink: #fff8e8; --s-line: #1e2a4a;
  --s-btn-bg: transparent; --s-btn-fg: var(--s-line); --s-btn-line: 2px solid var(--s-line); --s-btn-r: 4px 12px 5px 10px / 10px 5px 12px 4px; --s-btn-sh: 2px 2px 0 color-mix(in srgb, var(--s-line) 35%, transparent); --s-btn-w: 700; --s-btn-tt: none;
  --s-pri-bg: var(--s-acc); --s-pri-fg: var(--s-acc-ink); --s-pri-line: 2px solid color-mix(in srgb, var(--s-acc) 78%, #000); --s-pri-sh: 2px 3px 0 rgba(90,20,14,.4);
  --s-fld-bg: transparent; --s-fld-line: 0; --s-fld-r: 0; --s-fld-fg: var(--s-line); --s-fld-focus: 0 2px 0 var(--s-acc);
  --s-seg-bg: transparent; --s-seg-line: 1.5px dashed var(--s-line); --s-seg-r: 6px; --s-seg-on: var(--s-line); --s-seg-on-fg: var(--s-card); --s-seg-on-sh: none;
  --s-chip-r: 3px; --s-nav-on: color-mix(in srgb, var(--s-line) 10%, transparent); --s-nav-on-fg: var(--s-acc); --s-nav-on-line: inset 0 -2px 0 var(--s-acc);
  --s-icon: 2.2; --s-ease: ease-out; --s-dur: .25s; --s-hover: rotate(-.6deg); --s-press: translateY(1px) rotate(.4deg);
  --s-enter: s-page .45s ease-out both;
}
html[data-style="sport"] {
  --s-page: #eef2f8; --s-page-img: none; --s-page-size: auto;
  --s-side: #0f1e3d; --s-side-line: transparent;
  --s-card: #ffffff; --s-card-line: 0; --s-card-r: 18px; --s-card-sh: 0 10px 30px color-mix(in srgb, var(--s-line) 8%, transparent); --s-blur: none;
  --s-text: #0f1e3d; --s-muted: #5a6b8c; --s-head-font: inherit; --s-body-font: inherit; --s-num: inherit;
  --s-acc: #ff5a1f; --s-acc-ink: #fff; --s-line: #0f1e3d;
  --s-btn-bg: var(--s-line); --s-btn-fg: #fff; --s-btn-line: 0; --s-btn-r: 40px; --s-btn-sh: 0 6px 16px color-mix(in srgb, var(--s-line) 18%, transparent); --s-btn-w: 800; --s-btn-tt: none;
  --s-pri-bg: var(--s-acc); --s-pri-fg: #fff; --s-pri-line: 0; --s-pri-sh: 0 8px 20px color-mix(in srgb, var(--s-acc) 35%, transparent);
  --s-fld-bg: var(--s-page); --s-fld-line: 2px solid var(--s-page); --s-fld-r: 14px; --s-fld-fg: var(--s-line); --s-fld-focus: 0 0 0 2px var(--s-acc);
  --s-seg-bg: var(--s-page); --s-seg-line: 0; --s-seg-r: 40px; --s-seg-on: var(--s-acc); --s-seg-on-fg: #fff; --s-seg-on-sh: 0 6px 14px color-mix(in srgb, var(--s-acc) 30%, transparent);
  --s-chip-r: 40px; --s-nav-on: var(--s-acc); --s-nav-on-fg: #fff; --s-nav-on-line: 0 8px 18px color-mix(in srgb, var(--s-acc) 35%, transparent);
  --s-icon: 2.6; --s-ease: cubic-bezier(.2, .9, .3, 1.3); --s-dur: .16s; --s-hover: translateY(-2px); --s-press: scale(.95);
  --s-enter: s-pop .3s cubic-bezier(.2, .9, .3, 1.3) both;
}
html[data-style="minimal"] {
  --s-page: #f2f2f2; --s-page-img: none; --s-page-size: auto;
  --s-side: #fafafa; --s-side-line: #dddddd;
  --s-card: #fafafa; --s-card-line: 1px solid #dddddd; --s-card-r: 0; --s-card-sh: none; --s-blur: none;
  --s-text: #111111; --s-muted: #6b6b6b; --s-head-font: inherit; --s-body-font: inherit; --s-num: inherit;
  --s-acc: #2b59ff; --s-acc-ink: #fff; --s-line: #111111;
  --s-btn-bg: transparent; --s-btn-fg: var(--s-line); --s-btn-line: 1px solid var(--s-line); --s-btn-r: 0; --s-btn-sh: none; --s-btn-w: 600; --s-btn-tt: none;
  --s-pri-bg: var(--s-acc); --s-pri-fg: #fff; --s-pri-line: 1px solid var(--s-acc); --s-pri-sh: none;
  --s-fld-bg: #ffffff; --s-fld-line: 1px solid #cccccc; --s-fld-r: 0; --s-fld-fg: var(--s-line); --s-fld-focus: 0 0 0 1px var(--s-line);
  --s-seg-bg: transparent; --s-seg-line: 1px solid var(--s-line); --s-seg-r: 0; --s-seg-on: var(--s-line); --s-seg-on-fg: #fff; --s-seg-on-sh: none;
  --s-chip-r: 0; --s-nav-on: var(--s-line); --s-nav-on-fg: #fff; --s-nav-on-line: none;
  --s-icon: 1.5; --s-ease: linear; --s-dur: .08s; --s-hover: none; --s-press: none;
  --s-enter: none;
}

/* ---------------------------------------------------------------- shared rules ---- */
html[data-style] .hs-layer, html[data-style] .postcard-img, html[data-style] .hero-slides { display: none !important; }
html[data-style], html[data-style] body, html[data-style] #root, html[data-style] .manifest-app, html[data-style] .app-main, html[data-style] .dm-page, html[data-style] .board-page, html[data-style] .dashboard-content {
  background-color: var(--s-page) !important; background-image: var(--s-page-img) !important; background-size: var(--s-page-size) !important; background-attachment: fixed !important; }
html[data-style] body { color: var(--s-text); }
/* fonts never change with a style: the app keeps its own Persian and Latin fonts */

/* side menu and top bar */
html[data-style] .sidebar { background: var(--s-side) !important; border-inline-start: 1px solid var(--s-side-line) !important; border-inline-end: 1px solid var(--s-side-line) !important; backdrop-filter: var(--s-blur); }
html[data-style] .sidebar .nav-item { border-radius: var(--s-btn-r) !important; transition: background var(--s-dur) var(--s-ease), transform var(--s-dur) var(--s-ease) !important; }
html[data-style] .sidebar .nav-item:hover { transform: var(--s-hover); }
html[data-style] .sidebar .nav-item--selected { background: var(--s-nav-on) !important; color: var(--s-nav-on-fg) !important; box-shadow: var(--s-nav-on-line) !important; border: 0 !important; }
html[data-style] .sidebar .nav-item--selected svg { color: var(--s-nav-on-fg) !important; }
html[data-style] .topbar { background: transparent !important; border-bottom: 1px solid var(--s-side-line) !important; backdrop-filter: var(--s-blur); }
html[data-style="sport"] .sidebar :is(.brand, .brand *, .sidebar-brand, .sidebar-brand *, header, header *) { color: #fff !important; }
html[data-style] .topbar :is(button, .topbar-popover-anchor > button) { border-radius: var(--s-btn-r) !important; }

/* cards */
html[data-style] :is(.hero-panel, .dx-mini, .dashboard-panel, .air-hero, .air-table-panel, .air-editor, .sd-banner, .sd-profile, .cc-panel--none, .sd-list-panel, .sd-editor,
  .dm-heading, .dm-config-card, .dm-panel, .board-hero, .board-layout-main, .board-bottom-panel, .st-card, .st-trio, .st-tabs, .st-page-hero, .tv-card, .lg-card, .rg-kpis > span, .rg-views, .inc-ch, .inc-kpis > span, .wt-card, .cb-cell, .sidebar-postcard, .st-subtabs, .fin-tabs, .fr-changes) {
  background: var(--s-card) !important; border: var(--s-card-line) !important; border-radius: var(--s-card-r) !important; box-shadow: var(--s-card-sh) !important;
  backdrop-filter: var(--s-blur) !important; -webkit-backdrop-filter: var(--s-blur) !important; animation: var(--s-enter); }

/* buttons */
html[data-style] :is(.dm-btn, .wt-acts button, .rg-cancel, .fin-ic, .fr-status, .dm-pdf-print, .sd-eq-add, .inc-add, .st-card button:not(.st-theme):not(.sd-slot-main):not(.sd-slot-re):not([role=tab]):not([role=switch]):not(.info-tip):not(.st-seg > button):not(.wt-x):not(.elicit-pill):not(:is(.lbt-sheets, .dm-add-seg, .cmp-seg, .sd-seg, .mr-seg, .doc-seg, .wt-cur, .fr-pills, .rg-views) > button)) {
  background: var(--s-btn-bg) !important; color: var(--s-btn-fg) !important; border: var(--s-btn-line) !important; border-radius: var(--s-btn-r) !important;
  box-shadow: var(--s-btn-sh) !important; font-weight: var(--s-btn-w) !important; text-transform: var(--s-btn-tt);
  transition: transform var(--s-dur) var(--s-ease), box-shadow var(--s-dur) var(--s-ease), background var(--s-dur) var(--s-ease) !important; }
html[data-style] :is(.st-primary, .dm-btn--blue, .dm-btn--new, .wt-save, button.st-primary, .wt-acts button.on) {
  background: var(--s-pri-bg) !important; color: var(--s-pri-fg) !important; border: var(--s-pri-line) !important; box-shadow: var(--s-pri-sh) !important; }
html[data-style] :is(.dm-btn, .st-primary, .wt-acts button, .st-card button):hover:not(:disabled) { transform: var(--s-hover); }
html[data-style] :is(.dm-btn, .st-primary, .wt-acts button, .st-card button):active:not(:disabled) { transform: var(--s-press); }
html[data-style] :is(.dm-btn, .st-primary, .st-card button):disabled { opacity: .45 !important; }
/* danger stays red in every style */
html[data-style] :is(.st-danger, .dm-btn--red, .dm-btn--danger, .sos-btn) { background: #d93a31 !important; color: #fff !important; border-color: #b52a22 !important; }

/* fields */
html[data-style] :is(input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color]), select, textarea, .df-btn, .inc-md-btn) {
  background: var(--s-fld-bg) !important; border: var(--s-fld-line) !important; border-radius: var(--s-fld-r) !important; color: var(--s-fld-fg) !important; box-shadow: none !important;
  transition: box-shadow var(--s-dur) var(--s-ease) !important; }
html[data-style] :is(input, select, textarea):focus { box-shadow: var(--s-fld-focus) !important; outline: none !important; }
html[data-style] ::placeholder { color: var(--s-muted) !important; opacity: .8; }
html[data-style] select option { background: var(--s-card); color: var(--s-text); }

/* segmented switches */
html[data-style] :is(.st-seg, .lbt-sheets, .dm-add-seg, .cmp-seg, .sd-seg, .mr-seg, .doc-seg, .wt-cur, .fr-pills) { background: var(--s-seg-bg) !important; border: var(--s-seg-line) !important; border-radius: var(--s-seg-r) !important; }
html[data-style] :is(.st-seg, .lbt-sheets, .dm-add-seg, .cmp-seg, .sd-seg, .mr-seg, .doc-seg, .wt-cur, .fr-pills) > button { border-radius: var(--s-seg-r) !important; background: transparent !important; color: var(--s-text) !important; box-shadow: none !important; border: 0 !important; transition: background var(--s-dur) var(--s-ease) !important; }
html[data-style] :is(.st-seg, .lbt-sheets, .dm-add-seg, .cmp-seg, .sd-seg, .mr-seg, .doc-seg, .wt-cur, .fr-pills) > button.on,
html[data-style] .lbt div.lbt-sheets > button.on { background: var(--s-seg-on) !important; color: var(--s-seg-on-fg) !important; box-shadow: var(--s-seg-on-sh) !important; }

/* tabs */
html[data-style] :is(.sd-tabs, .st-subtabs) [role=tab][aria-selected="true"], html[data-style] .st-tabs > button.on, html[data-style] .st-tabs > button[aria-current] { color: var(--s-acc) !important; box-shadow: inset 0 -2px 0 var(--s-acc) !important; background: transparent !important; }

/* switches */
html[data-style] .st-switch { border-radius: var(--s-seg-r) !important; }
html[data-style] .st-switch.on { background: var(--s-acc) !important; }
html[data-style="minimal"] .st-switch, html[data-style="minimal"] .st-switch i { border-radius: 0 !important; }

/* chips and small labels */
html[data-style] :is(.sd-status, .inc-chip, .inc-sev, .rg-st, .dm-status, .chip, .dz-pill) { border-radius: var(--s-chip-r) !important; }

/* icons: stroke weight of the style; the sport style fills them */
html[data-style] svg.lucide { stroke-width: var(--s-icon) !important; }
html[data-style="sport"] :is(.sidebar, .st-card-head, .dx-mini-ic, .panel-heading) svg.lucide { fill: currentColor; fill-opacity: .18; }
html[data-style="glass"] svg.lucide { stroke-linecap: round; stroke-linejoin: round; }

/* tables */
/* table headers stay put while a list scrolls, so they are solid: the rows must not show through them */
html[data-style] :is(.sd-table, .dm-table, .air-table, table) thead th { background: var(--s-th-bg, var(--s-card)) !important; color: var(--s-muted) !important; }
html[data-style="glass"] { --s-th-bg: color-mix(in srgb, var(--s-page) 88%, transparent); }
html[data-style="glass"] :is(.sd-table, .dm-table, .air-table, table) thead th { backdrop-filter: blur(16px); }
html[data-style="cockpit"] { --s-th-bg: #061216; }
/* the side menu under the mouse: a soft tint that keeps the words readable */
html[data-style] .sidebar .nav-item:hover:not(.nav-item--selected) { background: color-mix(in srgb, var(--s-line) 12%, transparent) !important; color: inherit !important; }
html[data-style="sport"] .sidebar .nav-item:hover:not(.nav-item--selected) { background: rgba(255,255,255,.12) !important; color: #fff !important; }
html[data-style="minimal"] :is(.sd-table, .dm-table) tbody tr { border-radius: 0 !important; }

/* ---------------------------------------------------------------- style personalities ---- */
/* cockpit: a scan line passes once over each card, numbers glow */
html[data-style="cockpit"] :is(.dx-count b, .dx-tile b, .mr-tiles b, .rg-kpis b, .inc-kpis b, time) { color: var(--s-line) !important; text-shadow: 0 0 8px color-mix(in srgb, var(--s-line) 60%, transparent); }
html[data-style="cockpit"] :is(.st-card-head, .panel-heading) { border-bottom: 1px dashed color-mix(in srgb, var(--s-line) 30%, transparent) !important; }
@keyframes s-scan { from { opacity: 0; clip-path: inset(0 0 100% 0); } to { opacity: 1; clip-path: inset(0 0 0 0); } }

/* glass: soft float in */
@keyframes s-float { from { opacity: 0; transform: translateY(10px) scale(.985); } to { opacity: 1; transform: none; } }

/* paper logbook: pencil lines, stamps, a page turned in — everything in handwriting */
html[data-style="paper"] :is(.st-card-head, .panel-heading, .sd-section-title) { border-bottom: 1.5px dashed color-mix(in srgb, var(--s-line) 45%, transparent) !important; }
html[data-style="paper"] :is(.st-card-head h3, .panel-heading h2, h1, h2) { color: var(--s-line) !important; letter-spacing: .2px; }
html[data-style="paper"] :is(.sd-status, .inc-sev, .rg-st, .dm-status) { background: transparent !important; border: 1.6px solid currentColor !important; transform: rotate(-3deg); font-weight: 800 !important; padding-inline: 8px !important; }
html[data-style="paper"] :is(.sd-status-active, .rg-st.back) { color: #1e6b3a !important; }
html[data-style="paper"] :is(.sd-status-inactive, .sd-status-suspended, .rg-st.out) { color: var(--s-acc) !important; }
html[data-style="paper"][data-style] :is(input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color]), select, textarea, .df-btn, .inc-md-btn) { border: 0 !important; border-bottom: 2px solid color-mix(in srgb, var(--s-line) 62%, transparent) !important; border-radius: 0 !important;
  background: repeating-linear-gradient(90deg, color-mix(in srgb, var(--s-line) 22%, transparent) 0 5px, transparent 5px 8px) bottom / 100% 1px no-repeat, transparent !important; }
html[data-style="paper"][data-style] :is(input, select, textarea, .df-btn):focus { border-bottom-color: var(--s-acc) !important; box-shadow: 0 2px 0 var(--s-acc) !important; }
html[data-style="paper"][data-style] :is(input[readonly], input:disabled, select:disabled) { border-bottom-style: dashed !important; opacity: .8; }
html[data-style="paper"] textarea { background: repeating-linear-gradient(transparent 0 25px, color-mix(in srgb, var(--s-line) 18%, transparent) 25px 26px) !important; line-height: 26px !important; }
html[data-style="paper"] :is(.sd-table, .dm-table) tbody tr { border-bottom: 1.5px dashed color-mix(in srgb, var(--s-line) 30%, transparent) !important; background: transparent !important; }
html[data-style="paper"] :is(.sd-table, .dm-table) tbody tr:hover { background: color-mix(in srgb, var(--s-acc) 5%, transparent) !important; }
html[data-style="paper"] :is(.sd-selected, .dm-selected) { background: rgba(255,214,79,.35) !important; box-shadow: inset 4px 0 0 #e9b72a !important; } /* a highlighter stroke */
html[data-style="paper"] .st-primary, html[data-style="paper"] .dm-btn--blue { transform: rotate(-.8deg); }
html[data-style="paper"] .sd-card-photo, html[data-style="paper"] .sd-profile img { box-shadow: 3px 4px 0 color-mix(in srgb, var(--s-line) 25%, transparent) !important; transform: rotate(-1.5deg); border: 6px solid #fff !important; }
/* stationery: every panel is a sheet held on the page by a strip of tape; paper clips are kept for the summary cards in page headers */
html[data-style="paper"] :is(.st-card, .hero-panel, .dx-mini, .dashboard-panel, .sd-banner, .sd-profile, .sd-list-panel, .sd-editor, .dm-heading, .dm-config-card, .dm-panel, .air-hero, .air-table-panel, .air-editor, .board-hero, .board-layout-main, .st-page-hero, .inc-ch) { position: relative; overflow: visible !important; }
html[data-style="paper"] :is(.st-card, .hero-panel, .dx-mini, .dashboard-panel, .sd-banner, .sd-profile, .sd-list-panel, .sd-editor, .dm-heading, .dm-config-card, .dm-panel, .air-hero, .air-table-panel, .air-editor, .board-hero, .board-layout-main, .st-page-hero)::after {
  content: ""; position: absolute; z-index: 3; pointer-events: none; top: -9px; inset-inline-start: 28px; width: 74px; height: 18px; background: linear-gradient(180deg, rgba(255,238,176,.96), rgba(250,228,150,.94));
  transform: rotate(-4deg); box-shadow: 0 1px 2px rgba(0,0,0,.12); clip-path: polygon(3% 0, 97% 8%, 100% 92%, 0 100%); }
/* a second pencil line just off each panel's edge, drawn a little unevenly */
html[data-style="paper"] :is(.st-card, .hero-panel, .dx-mini, .dashboard-panel, .sd-banner, .sd-profile, .sd-list-panel, .sd-editor, .dm-heading, .dm-config-card, .dm-panel, .air-hero, .air-table-panel, .air-editor, .board-hero, .board-layout-main, .inc-ch)::before {
  content: ""; position: absolute; inset: -3px -2px -2px -4px; border: 1.2px solid color-mix(in srgb, var(--s-line) 35%, transparent); border-radius: 6px 14px 5px 16px / 14px 5px 16px 6px; pointer-events: none; filter: url(#paper-sketch); z-index: 0; }
/* buttons: drawn with a pencil, the main one filled with hatching like a coloured-in box */
html[data-style="paper"] :is(.st-primary, .dm-btn, .wt-acts button, .st-card button:not(.st-theme):not([role=switch]):not([role=tab]):not(.info-tip)) { position: relative; }
html[data-style="paper"] :is(.st-primary, .dm-btn--blue, .dm-btn--new, .wt-save, .wt-acts button.on) { background: repeating-linear-gradient(-45deg, var(--s-acc) 0 3px, color-mix(in srgb, var(--s-acc) 82%, #fff) 3px 6px) !important; }
html[data-style="paper"] :is(.st-primary, .dm-btn, .wt-acts button)::after { content: ""; position: absolute; inset: -3px; border: 1.3px solid currentColor; opacity: .45; border-radius: 8px 3px 9px 4px / 4px 9px 3px 8px; filter: url(#paper-sketch); pointer-events: none; }
html[data-style="paper"] :is(.st-seg, .lbt-sheets, .dm-add-seg, .sd-seg, .wt-cur, .fr-pills) > button.on { background: repeating-linear-gradient(-45deg, var(--s-line) 0 3px, color-mix(in srgb, var(--s-line) 80%, #fff) 3px 6px) !important; }
/* icons look drawn by hand (a wobble on their strokes) */
html[data-style="paper"] svg.lucide { filter: url(#paper-sketch); }
/* charts: bars drawn in ink and filled with hatching */
html[data-style="paper"] :is(.dx-bj, .dx-bl, .dx-bar i, .inc-tb em i, .inc-cols em i, .tk-bar i, .mr-bar i) { border: 1.5px solid var(--s-line) !important; border-bottom: 0 !important; filter: url(#paper-sketch); }
html[data-style="paper"] :is(.dx-bj, .inc-tb em i, .dx-bar i) { background: repeating-linear-gradient(-45deg, var(--s-acc) 0 2px, transparent 2px 5px) !important; }
html[data-style="paper"] :is(.dx-bl, .inc-cols em i) { background: repeating-linear-gradient(45deg, var(--s-line) 0 2px, transparent 2px 5px) !important; }
html[data-style="paper"] .inc-donut svg circle { stroke-dasharray: none; filter: url(#paper-sketch); }
html[data-style="paper"] :is(.dx-chart, .inc-ch) { background-image: repeating-linear-gradient(0deg, transparent 0 19px, color-mix(in srgb, var(--s-line) 8%, transparent) 19px 20px) !important; }
/* the selected row is marked with a highlighter, a checkmark-like tick before the name */
html[data-style="paper"] :is(.nav-item--selected)::before { content: "✓"; position: absolute; inset-inline-start: 10px; color: var(--s-acc); font-weight: 900; }
html[data-style="paper"] .sidebar .nav-item { position: relative; }
@keyframes s-page { from { opacity: 0; transform: perspective(900px) rotateY(-6deg) translateX(8px); transform-origin: right center; } to { opacity: 1; transform: none; } }

/* sport: bold, punchy */
html[data-style="sport"] .sidebar :is(.nav-item, .nav-item span, svg) { color: #e6ecf7 !important; }
html[data-style="sport"] .sidebar .nav-item--selected :is(span, svg) { color: #fff !important; }
html[data-style="sport"] :is(h1, h2, .st-card-head h3) { font-weight: 900 !important; letter-spacing: -.2px; }
@keyframes s-pop { from { opacity: 0; transform: scale(.96); } to { opacity: 1; transform: none; } }

/* minimal: nothing moves, nothing glows */
html[data-style="minimal"] * { text-shadow: none !important; }
html[data-style="minimal"] :is(.st-card-head, .panel-heading) { border-bottom: 1px solid #e3e3e3 !important; }

@media (prefers-reduced-motion: reduce) { html[data-style] * { animation: none !important; transition: none !important; } }
html[data-style="glass"] .topbar { background: rgba(255,255,255,.06) !important; }

/* ---------------------------------------------------------------- boxes inside a page header ----
   The summary boxes in the headers (skydiver counts and licences, the manifest day card, the board weather)
   belong to the style too: an inner sheet (--s-in-*) holding small tiles (--s-tile-*). */
html[data-style="cockpit"] { --s-in-bg: rgba(0,0,0,.45); --s-in-line: 1px solid color-mix(in srgb, var(--s-line) 35%, transparent); --s-in-r: 2px; --s-in-sh: inset 0 0 18px color-mix(in srgb, var(--s-line) 6%, transparent);
  --s-tile-bg: color-mix(in srgb, var(--s-line) 4%, transparent); --s-tile-line: 1px solid color-mix(in srgb, var(--s-line) 22%, transparent); --s-tile-r: 2px; --s-tile-on: color-mix(in srgb, var(--s-line) 16%, transparent); --s-tile-on-line: 1px solid var(--s-line); --s-tile-on-fg: var(--s-line); }
html[data-style="glass"] { --s-in-bg: rgba(255,255,255,.12); --s-in-line: 1px solid rgba(255,255,255,.3); --s-in-r: 20px; --s-in-sh: 0 8px 26px rgba(20,8,60,.18);
  --s-tile-bg: rgba(255,255,255,.12); --s-tile-line: 1px solid rgba(255,255,255,.26); --s-tile-r: 14px; --s-tile-on: #ffffff; --s-tile-on-line: 1px solid #ffffff; --s-tile-on-fg: #5b3fd8; }
html[data-style="paper"] { --s-in-bg: #fffdf3; --s-in-line: 1.5px solid color-mix(in srgb, var(--s-line) 55%, transparent); --s-in-r: 2px 8px 3px 9px / 9px 3px 8px 2px; --s-in-sh: 2px 3px 0 color-mix(in srgb, var(--s-line) 20%, transparent), 0 6px 12px rgba(80,60,20,.1);
  --s-tile-bg: transparent; --s-tile-line: 1.5px solid color-mix(in srgb, var(--s-line) 50%, transparent); --s-tile-r: 3px 9px 4px 8px / 8px 4px 9px 3px; --s-tile-on: repeating-linear-gradient(-45deg, color-mix(in srgb, var(--s-acc) 16%, transparent) 0 2px, transparent 2px 6px); --s-tile-on-line: 2px solid var(--s-acc); --s-tile-on-fg: var(--s-acc); }
html[data-style="sport"] { --s-in-bg: #f3f6fb; --s-in-line: 0; --s-in-r: 16px; --s-in-sh: inset 0 0 0 1px color-mix(in srgb, var(--s-line) 6%, transparent);
  --s-tile-bg: #ffffff; --s-tile-line: 0; --s-tile-r: 14px; --s-tile-on: var(--s-acc); --s-tile-on-line: 0; --s-tile-on-fg: #ffffff; }
html[data-style="minimal"] { --s-in-bg: transparent; --s-in-line: 1px solid #dddddd; --s-in-r: 0; --s-in-sh: none;
  --s-tile-bg: #ffffff; --s-tile-line: 1px solid #e3e3e3; --s-tile-r: 0; --s-tile-on: var(--s-line); --s-tile-on-line: 1px solid var(--s-line); --s-tile-on-fg: #ffffff; }

html[data-style] :is(.sdx-card, .dm-daycard, .bw3) { background: var(--s-in-bg) !important; border: var(--s-in-line) !important; border-radius: var(--s-in-r) !important; box-shadow: var(--s-in-sh) !important;
  backdrop-filter: var(--s-blur) !important; color: var(--s-text) !important; }
html[data-style] :is(.sdx-tab, .sdx-chip, .dm-dc-date, .dm-dc-arrow, .dm-dc-cal, .dm-dc-chip, .bw3-col, .bw3-now) { background: var(--s-tile-bg) !important; border: var(--s-tile-line) !important; border-radius: var(--s-tile-r) !important; box-shadow: none !important; }
html[data-style] :is(.sdx-chip, .dm-dc-chip) { border-radius: var(--s-chip-r) !important; }
html[data-style] :is(.sdx-tab.on, .dm-dc-chip.on, .dm-dc-chip.is-on) { background: var(--s-tile-on) !important; border: var(--s-tile-on-line) !important; }
html[data-style] :is(.sdx-tab.on, .sdx-tab.on *, .dm-dc-chip.on, .dm-dc-chip.is-on) { color: var(--s-tile-on-fg) !important; }
html[data-style] :is(.sdx-tab b, .sdx-tab small, .sdx-chip span, .dm-dc-date, .dm-dc-date *, .dm-dc-total, .dm-dc-total *, .bw3, .bw3 :is(b, span, small, em, h3, h4, strong)) { color: var(--s-text); }
html[data-style] .sdx-tab::before, html[data-style] .sdx-tab::after { display: none !important; }
html[data-style="sport"] .bw3-col, html[data-style="glass"] .bw3-col { margin: 4px; }
html[data-style] .bw3 { overflow: visible !important; }

/* paper: the summary is a separate index card, a little crooked, held on by a paper clip */
html[data-style="paper"] :is(.sdx-card, .dm-daycard, .bw3) { position: relative; overflow: visible !important; transform: rotate(-.7deg);
  background-image: linear-gradient(color-mix(in srgb, var(--s-line) 6%, transparent) 1px, transparent 1px), linear-gradient(90deg, color-mix(in srgb, var(--s-line) 6%, transparent) 1px, transparent 1px) !important; background-size: 14px 14px !important; }
html[data-style="paper"] .dm-daycard { transform: rotate(.6deg); }
html[data-style="paper"] :is(.sdx-card, .dm-daycard, .bw3)::after { content: ""; position: absolute; z-index: 4; pointer-events: none; top: -18px; inset-inline-end: 26px; width: 22px; height: 54px; transform: rotate(-10deg);
  background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 22 52'%3E%3Cpath d='M7 14 V40 a4 4 0 0 0 8 0 V10 a6 6 0 0 0-12 0 V42 a8 8 0 0 0 16 0 V16' fill='none' stroke='%23879099' stroke-width='2.2' stroke-linecap='round'/%3E%3C/svg%3E") no-repeat center / contain;
  filter: drop-shadow(1px 2px 1px rgba(0,0,0,.25)); }
html[data-style="paper"] :is(.sdx-tab, .sdx-chip, .dm-dc-date, .dm-dc-chip, .bw3-col)::before { content: none; }
html[data-style="paper"] :is(.sdx-ic, .dm-dc-chip i) { background: transparent !important; border: 1.5px solid currentColor !important; }
html[data-style] .sdx-tab.on :is(b, small, span, .sdx-tt) { filter: none !important; }
`;export{e as default};