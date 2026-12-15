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
- Confirmed themes: Organon Default, modern Picard LCARS, 8-bit, and dark iOS-inspired Modern Neon (working name). Owner accepted the other three themes on 15 December 2026 and approved the revised dark LCARS mockup at 23:17 Berlin.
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

Open `index.html` in Chrome. The first build includes configurable clock, weather and transport cards, four theme styles, 21 colour presets, individual colours, animated rails and dots, localStorage and settings import/export. Uses pinned GridStack 12.6.0 via CDN with native edit controls as fallback and Google Fonts; network connectivity required for APIs and these assets. Open-Meteo free API use is non-commercial; no keys included. Transport uses the existing Organon Transit VBB/BVG request pattern, with stop search and departure countdowns. Browser and live API tests are outstanding.

## Project status

Owner approved start at 23:58 Berlin, 15 December 2026 (MAKE IT SO), and requested public GitHub visibility. First local development build 0.1.0 now exists: open index.html in Chrome. HTML, CSS and JavaScript syntax/structural checks passed; browser/API acceptance, commit/push and deployment are not yet verified. Remote cinaedvsstudios/organon_info verified PUBLIC on 16 December 2026 at 00:23 Berlin after owner changed visibility. Local source commit/push and deployment remain outstanding. See [development checkpoint](docs/development-checkpoint.md) for the start sequence and outstanding verification.

See [API research and dashboard options](docs/api-research.md) for candidates, sources, and the proposed validation order. Proposed features and implementation choices are not yet owner-approved.
