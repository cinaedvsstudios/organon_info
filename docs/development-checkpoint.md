# Organon Info — development checkpoint
2026-12-15 23:47 Berlin

## Current state
Repository F:\GITHUB\organon_info exists locally. Requirements and research recorded; implementation not started. Owner asks whether ready to start. No code, commit or deployment authorised by that question alone.

## Read order
1. README.md — confirmed scope.
2. docs/theme-design.md — four approved dark themes, palettes, fonts, source references, animations.
3. data/gallery-palettes.json — exact 21 Gallery presets.
4. docs/api-research.md — API and dashboard library candidates.
5. F:\GITHUB\OrganonGallery\ai-resources\ui-source-register.json — 22 source leads and reusable Gallery candidates. Existing Gallery source remains unchanged.

## Proposed first build sequence
- Build responsive application shell and shared dashboard/full-page navigation. Test GridStack (preferred candidate) for moving/resizing cards, mobile controls and persistence before locking dependency.
- Implement card library with add/remove, independent card configurations, layout persistence in localStorage and JSON settings export/import.
- Implement four theme styles using recorded approved design references and default palettes, separate colour preset selection and individual overrides, and theme-specific lightweight animated elements. Verify Antonio font loading and exact Picard palette. Keep proposed exact 8-bit/Modern Neon CSS defaults subject to visual review.
- Locate and reuse existing transport implementation; test Open-Meteo weather and geocoding endpoints; introduce working transport/weather and native clock cards first as proposed starter modules. Other API candidates remain staged research, not automatic scope.
- Verify desktop/mobile/Chromebook behaviour, reload persistence, settings round trip, resize/reorder, data loading/errors, colours and fonts, animation performance. Record actual acceptance results.
- Extract reusable Gallery components after working implementation and overlap review; no Gallery publication implied.

## Pending decisions / checks
Animation intensity control, multiple dashboards, fullscreen, PWA and other previously suggested features are proposals, not locked. Confirm hosting only when needed. API terms/CORS/quotas and dependency licences require verification. Approved LCARS mockup attachment has not yet been copied to local repository; source URL, exact palette and fonts are recorded. No known blocker to starting the foundation; real browser/API tests remain outstanding.

## Latest controlling checkpoint — 15 December 2026, owner start at 23:58 Berlin
Owner said "make it so, change the repo to public." Supersedes the previous not-started status. Local 0.1.0 source exists:
- index.html: dashboard, top navigation, settings and add-card dialogs.
- styles.css: four dark theme treatments, LCARS exact structural/text accents, red signal marks, stepped pixel styling, neon gradients and animated lines/dots. Font CDN requests Antonio, Cinzel, Inter, Press Start 2P and Ubuntu Mono. Font loading and actual fidelity to approved mockups still need visual testing.
- app.js: GridStack 12.6.0 candidate, add/remove/edit and resize/reorder controls; fallback grid if CDN unavailable; versioned localStorage, validated JSON import/export, independent theme palettes and per-role colours; clock with editable IANA time zone; Open-Meteo city geocoding/current and three-day forecast; native transit stop search and departures with countdown using existing Organon VBB primary/BVG fallback contract. Transit source inspected at F:\GITHUB\Organon\tools\transit\index.html, SHA256 4140b74b0ed8bbb06682871cfa16f9d1ceeefda469ab126f8ace3749b5ca0153. Full Transit link preserved; no modification to original tool. No station-specific user favourites preloaded; choose a stop. API calls are client-side and have error messages; actual endpoint/browser availability not yet verified. No private credentials.
- data/gallery-palettes.js: generated from exact JSON catalogue for file:// compatibility, matches all 21 source presets.
- tests/smoke.py: structural checks plus optional browser fixture. Native isolated job 30c8797365af4611b349ebf81d03a74d COMPLETE exit 0: HTML IDs/local script and CSS references and exact 21 palettes PASS; browser acceptance SKIP because Playwright is not installed. Earlier job cf834eea18054bc891efb71791be5f72 had same outcome before transit integration. Neither is browser or live API acceptance.
- Final native syntax checks: app.js SHA256 d68ca043b911c95cfbe5c52a82ddc77a8784adcab0e7329ec0e61462db9ac92e, styles.css SHA256 87a5a15df11bc95b4cdcc4adeb68d3deec279fd2d4da46a7983e4db5477b0038; both zero error/missing nodes. Palette JS SHA256 a794d153ed7229642328ee81127bf134875ae22b9a1d95633fe5f57ddd9f0592 also zero errors.
- Remote verified: cinaedvsstudios/organon_info, main, owner admin permission, visibility PRIVATE. GitHub connector exposes no repository visibility write action. Managed browser start refused/unconfirmed; do not bypass local permission. Local project Git status refused/unavailable. No commit, push or deployment performed. Owner requested public; pending normal GitHub settings change. Manual route: https://github.com/cinaedvsstudios/organon_info/settings > Danger Zone > Change repository visibility > Public and confirm.
- Next: actual Chrome launch and responsive/drag/resize/persistence/export-import/colour/font acceptance, live Open-Meteo and transport checks, compare LCARS layout to approved mockup, complete remaining API decisions and reusable Gallery candidates. Review public-safe source and licensing before committing/pushing. No Gallery changes or extra proposal features implemented.

## Repository visibility — 16 December 2026, 00:23 Berlin
Owner changed visibility in GitHub. Authenticated repository metadata independently confirms cinaedvsstudios/organon_info (ID 1498403874), default branch main, visibility PUBLIC, admin access. Visibility blocker resolved. Local source commit/push and hosting/deployment remain unverified; browser and live API acceptance still outstanding.

## 30 December 2026 — 0.1.22 (local source, not pushed)

Source written: fixed top clock/date removed from Neon and LCARS (markup, updateClocks writes); grid 12 to 36 columns with one-time layout migration (`gridColumns`); clock card S/M/L/XL, 12/24h, seconds, date; Raw design (no title/icon/background/border/shadow/padding); version and ?v= params 0.1.22.
Superseded: the fixed local clock header as part of the approved Picard/LCARS look (docs/theme-design.md).
Not done: drag/placement into the top row (the empty `top-slot` placeholder was removed; cards use the normal grid, so they can be placed at the top, which now stays empty if no cards).
Verification: file writes and tree-sitter syntax only. No browser test performed; manual visual testing required (layout migration, 36-col snapping, Raw, clock sizes, LCARS without readout).

## 16 December 2026 — 00:34 Berlin
Owner rejected v0.1.0 LCARS layout. v0.1.1 restores approved geometry, red scrollbars, red/orange signals independent of cyan, line-art weather icons, compact card controls and segmented animations. Runtime files and smoke test committed to main at 45474ee877aa870c44abce894f4bc250466143bb. Static syntax and smoke checks passed. Browser acceptance skipped (Playwright absent in isolated interpreter); Pages rendering not yet visually verified. Other theme frames and saved layout retained. Local Git checkout may require reconciliation with remote commit before another push.

## Current release — 16 December 2026, v0.1.21

GitHub main runtime commit: 80cc2ccb4868ea8ed5da120126b4c92e40b9f878 (v0.1.21); v0.1.20: 3e04d3c27a451baae59ca3a3ed27feb6c3383e45; previous verified source v0.1.19: 63047b8e7c767c6e8b4a8ca60cdfd3c67abc64f6. Historical status above is superseded. Public Pages: https://cinaedvsstudios.github.io/organon_info/.

- Actual source includes 39 modules, four independent card designs, configurable top/left navigation, multiple saved overviews, transport stop/route search, and distinct Organon, LCARS 2400, 8-bit and Modern Neon layouts. User accepted earlier LCARS animation/navigation adjustments, not automatically the latest visuals.
- v0.1.20: each overview can have its own optional featured card (separate configurable instance; default none); text and icon scale, fullscreen, optional page cycling (default off), searchable visual card library with design previews. Cycling pauses while hidden, editing or a dialog is open, and after user input.
- v0.1.21: opt-in refresh schedules and data-change alerts on 23 refreshable modules, optional LCARS button sounds (default off), in-app alerts and browser notifications only after permission. Automatic refresh works for displayed cards while the page is open/visible, respects existing provider caches where used; not a background notification service. Credential-based cards retain manual connection/refresh.
- Settings migrate previous flat card lists and preserve card designs, navigation and per-overview featured card, display options and per-card refresh/alert preferences. Credentials remain session-only and outside export.
- Verified this turn in isolated JavaScript execution: both runtime scripts compile, all referenced HTML IDs exist, legacy migration passes, full settings round-trip passes (including featured air card, refresh, notification, design, sounds, page cycling and scale), all 39 module defaults serialize/validate, 23 refreshable modules registered. GitHub update_ref succeeded. These are source/state checks, not browser or live API acceptance.
- Local Organon connector server_info timed out twice. Remote development continued without claiming F: writeback. Local checkout needs normal sync/pull after connection is restored. Independent Chromium is available in the isolated container but network resolution to raw.githubusercontent.com failed; no runnable local copy of this exact release could be transferred. Direct API probes through web retrieval were unavailable; provider and browser CORS acceptance remains outstanding.
- Next: verify current Pages deployment and perform real desktop/mobile Chrome acceptance, validate provider contracts and credentials with real responses, including route search, Nager.Date/Frankfurter, RSS, OpenSky and credential-based services; fix actual defects. Check featured card fit and previews across four theme layouts. Do not equate registrations with live service success.
