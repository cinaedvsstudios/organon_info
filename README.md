# Organon Info

A standalone, card-based information dashboard in the Organon ecosystem.

## Owner decisions — 15 December 2026

- Application name: Organon Info.
- Local Git repository: F:\GITHUB\organon_info.
- Homepage: configurable dashboard where users can add, remove and resize information cards.
- Top menu: individual full pages for the information services/APIs.
- Automatically save the user's dashboard setup and settings to browser localStorage and restore them on reopening.
- Provide an Export Settings action to download a settings file to the user's computer, and a corresponding Import Settings action to restore or transfer the setup. JSON is the proposed file format. Include card selection, positions, dimensions and per-card configuration; exclude credentials and transient API responses.

## Appearance and themes — owner decisions, 15 December 2026

- Settings menu includes a selector for four main visual styles.
- Confirmed themes: Organon Default, LCARS 2400 (modern Picard reference), 8-bit, and dark iOS-inspired Modern Neon (working name). Owner accepted the other three themes on 15 December 2026 and approved the revised dark LCARS mockup at 23:17 Berlin.
- All four default themes have dark backgrounds. Modern Neon uses rounded modern widgets, colourful emoji/icons, soft gradients and clean typography.
- Themes change the overall visual treatment (not merely the palette). Users can also customise colours within each theme.
- LCARS controlling reference: https://github.com/MichalSvatos/pi-hole-star-trek-picard (lcars-picard.css, v2.2.3, MIT). Use modern Picard rather than classic orange/purple LCARS. No wreath. Predominantly black interiors and dark blue-grey rails, limited lighter grey, restrained cyan and red-orange accents. Approved revised HTML mockup: organon-info-lcars-preview.html (conversation attachment; not yet copied locally).
- LCARS exact upstream CSS palette: background #000000; primary #313748; secondary #53596C; tertiary #6E748A; text #9FA5B8; cyan #80C8EC; blue #3C8DBC; danger #D55138; bright danger #F37052; red alert #EA3323; dark controls #1F2228; success #0BD08A; success dark #024B3B. No classic yellow or lavender default accents.
- LCARS font must match the reference: Antonio as primary, with upstream fallback stack Oswald, Myriad Pro Cond, Roboto Condensed, Futura Condensed, Helvetica Condensed, Arial Narrow, sans-serif. Upstream mono stack: Ubuntu Mono, Consolas, Courier New, monospace. Use condensed uppercase headings and controls; upstream weights 300/400/600. Ensure Antonio is actually loaded and visually verify on desktop and mobile; do not silently substitute a generic sans-serif. Preserve required license notices if reusing upstream code or font assets.
- 8-bit references supplied by owner: retro pixel-art UI, stepped borders, bitmap icons and typography, monochrome/limited palettes, segmented bars and pixel-style windows.
- Organon Default uses the existing Organon visual identity.
- Proposed: persist active theme and individual theme colour overrides in localStorage and settings export/import; reset palette to theme defaults.

- Change Colours in Settings must offer all 21 existing Organon Gallery presets, plus per-theme colour customisation. See [theme design and default palettes](docs/theme-design.md) and [Gallery palette catalogue snapshot](data/gallery-palettes.json). Gallery LCARS preset is optional, not the approved Picard default.

- Include animated visual elements (pulsing lines, moving dots and travelling lines), styled for each theme; see the animation section in docs/theme-design.md.
- Reusable components for Organon Gallery are development candidates in the shared UI source register; avoid duplicating existing modules.

## Run the development build

Open index.html in Chrome, or use https://cinaedvsstudios.github.io/organon_info/. Current runtime release (local source, not deployed): **0.1.22**. Changes: no fixed top clock/date in any theme; 36-column snapping grid; clock card size/format settings; Raw card design.

- 39 information and utility card types, with Classic, Technical, Instrument and Minimal designs.
- Four distinct theme layouts: Organon Default, LCARS 2400, 8-bit and Modern Neon; 21 Gallery palettes and custom colours.
- Dashboard card layout editing; configurable top and side navigation; independent saved overviews, optional featured card; searchable visual card library.
- Settings for separate LCARS background/transition speeds, text/icon scale, fullscreen, optional page cycling and sounds. Supported data cards offer opt-in automatic refresh and change alerts.
- Browser-local settings persistence and JSON export/import. No account or secret stored in exports. TMDB, Ticketmaster and DHL require user-supplied authorised credentials held only in the open page.
- Live data depends on API availability, provider terms, quotas and browser CORS. Automatic checks run only while the relevant card is displayed and the page is visible; browser notifications require permission. Alarms need the site open.

## Project status

The public GitHub repository is the current verified source. Runtime v0.1.21 source/state checks passed: JavaScript syntax, HTML ID references, legacy migration, settings round trip and all 39 registered card defaults. Browser visual acceptance, live provider requests and latest Pages deployment remain unverified. Local F: connector is currently timing out; local checkout synchronization is outstanding. See [development checkpoint](docs/development-checkpoint.md) for precise receipts and remaining checks.

See [API research and dashboard options](docs/api-research.md) for original research candidates; actual provider implementations are in app.js and extras.js.
