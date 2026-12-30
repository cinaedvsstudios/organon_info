# Organon Info — appearance and colour specification
15 December 2026, 23:18 Berlin. Records approved visual directions, source-defined defaults and proposed exact values where the approved concept was an image rather than CSS.

## Shared rules
- Four themes, all dark by default: Organon Default, modern Picard LCARS, 8-bit, and dark iOS-inspired Modern Neon (working name).
- Theme changes overall interface geometry, typography, icons, surfaces and treatments, not just colour. All keep the same dashboard functionality, card layout/data and full-page navigation.
- Settings menu: Theme selector and Change Colours. Use the existing Organon Gallery palette catalogue (all 21 entries, exact IDs, names, colours, roles and tokens) as the selectable preset list across all four themes; see ../data/gallery-palettes.json. Preserve separate theme identity when applying a palette. Also allow individual colour customisation within each theme.
- Default palette and Gallery preset are separate concepts: Gallery's preset named LCARS is classic orange/lavender and must NOT replace the modern Picard LCARS default. Some Gallery presets have light tokens; dark backgrounds are required for the four defaults, not a reason to rewrite Gallery's source palette data. Exact preset-to-theme role mappings remain to be tested.
- Proposed colour fields: background, cards, primary and secondary structure, accent, text, secondary text, borders. Remember per-theme overrides and selected theme via localStorage and settings export/import; reset to theme defaults. No change to Organon Gallery itself.

## 1. Organon Default
Existing Organon branding: dark stone, sandstone and bronze, rounded controls, classical headings, blue and teal details. Source: F:\GITHUB\Organon\index.html root CSS, plus Organon Site Working Document.html design palette.
Default colour values from source:
| Role | Hex |
|---|---|
| Background | #181919 |
| Card/dark stone | #292A24 |
| Primary sandstone | #E0A360 |
| Border bronze | #896B49 |
| Water blue | #4B84BF |
| Heading sky blue | #75B2DE |
| Input/body ivory | #F0EBCB |
| Alabaster accent | #F5F0DB |
| Forest teal | #26615C |
| Light teal | #449E92 |
| Ruby red | #9A2F4F |
| Burgundy | #4A1525 |
| Terracotta | #D27D6C |
| White | #FFFFFF |
Use live hub background #181919 as default rather than the alternate #1E201C swatch in the working document. Typography: Cinzel headings, Inter body, Geist Mono technical text (blueprint). Existing logo/assets where appropriate.

## 2. Modern Picard LCARS — approved revised HTML mockup
Owner reference: https://github.com/MichalSvatos/pi-hole-star-trek-picard ; lcars-picard.css version 2.2.3 (MIT). Retain required notices for reused code/assets. Approved concept is organon-info-lcars-preview.html / .png in conversation, approved 23:17 Berlin; not yet copied into local repo.
Pure black interiors; predominantly dark slate/blue-grey segmented curved rails and panels; light grey mainly for text and selected details. Small red-orange and cyan accents. No wreath, no classic orange/yellow/lavender theme. Do not reproduce the earlier rejected mockups.
Exact upstream palette:
| Role | Hex |
|---|---|
| Background/text dark | #000000 |
| Primary structure | #313748 |
| Secondary | #53596C |
| Tertiary | #6E748A |
| Text/secondary hover | #9FA5B8 |
| Cyan/tertiary hover | #80C8EC |
| Link blue | #3C8DBC |
| Quaternary muted warm | #915E4D |
| Quinternary muted red | #8E4437 |
| Danger | #D55138 |
| Danger bright | #F37052 |
| Red alert | #EA3323 |
| Success | #0BD08A |
| Success dark | #024B3B |
| Disabled/dark controls | #1F2228 |
| Supplement 01 | #411E17 |
| Supplement 02 | #131315 |
| Supplement 03 | #BCBC53 |
| Supplement 04 | #A856A8 |
Supplementary values are recorded for completeness, not a mandate to use them as dominant accents.
Typography exact upstream stack: Antonio, Oswald, Myriad Pro Cond, Roboto Condensed, Futura Condensed, Helvetica Condensed, Arial Narrow, sans-serif. Antonio weights 300/400/600. Mono: Ubuntu Mono, Consolas, Courier New, monospace. Uppercase condensed headings and controls. Verify Antonio actually loads and renders on both mobile and desktop. No generic-font substitute as final design.

## 3. 8-bit
Approved style: dark retro Game Boy/pixel-art appearance, stepped edges, bitmap icons, pixel typography, segmented bars, no soft gradients or smooth modern cards.
Proposed default CSS values sampled/rounded from approved second four-theme concept image; no exact stylesheet previously existed:
- Background #012318; dark panel #195532; mid green #6DBA68; light pixel/text #D6F7B0.
- Retain dark dominant surfaces, with pale green as text, borders and selected readouts; selected contrast areas can be light. Font selection pending; must be legible pixel-style, not just generic monospace.

### Additional owner-supplied reference — 15 December 2026, 23:40 Berlin
- https://www.8bitcn.com/docs/blocks ; upstream https://github.com/TheOrcDev/8bitcn-ui (MIT). Use as a concrete visual and component reference, alongside the already approved dark green Game Boy-style concept; do not replace the approved palette or other themes.
- Relevant examples: https://www.8bitcn.com/docs/blocks/dashboard/dashboard-01 (responsive dashboard, stat cards, charts, tables), https://www.8bitcn.com/docs/components/card, https://www.8bitcn.com/docs/components/button, https://www.8bitcn.com/docs/components and https://www.8bitcn.com/docs/components/theme-selector. Reference pixel-edged cards, tabs, menus, sliders, checkboxes, segmented progress bars, calendar widgets and stepped charts for existing information modules, not unrelated game features.
- Upstream font verified in app/fonts/press-start-2p.css: Press Start 2P, normal weight 400, self-hosted WOFF2 v16, OFL. Candidate for headings, buttons and short readouts; test a narrower readable pixel font for dense transport/news tables and German text. No font choice beyond the visual direction yet owner-approved.
- Library components use React/shadcn; the upstream package also uses Next.js, Tailwind and React dependencies. Proposed approach for the existing vanilla JS/GridStack architecture: adapt relevant pixel styling and component patterns into shared CSS and native controls rather than introducing a whole second framework merely for one theme. Retain applicable MIT/OFL notices if reusing source/assets. No implementation or browser tests yet.

## 4. Modern Neon (working name)
Approved style: dark iOS-inspired modern rounded widgets, colourful emoji/icons, soft gradients, clean modern typography, no pixel or historical ornamentation.
Proposed defaults based on sampled approved concept image (rounded approximation, not an existing CSS source):
- Background #121A26; dark panel #251E49; indigo #2C3883; blue #4376E9; violet #7341CD; pink #D649A1; orange #FCB25C; text #F5F5FA (proposed neutral).
- Use gradients selectively on cards, maintaining dark overall background. Font candidate: system-ui / Apple system font where available, with readable modern fallback; exact cross-platform font not yet confirmed.

## Verification pending
Test actual palette application, contrast, theme persistence/export/import, fonts and responsive card resizing on desktop/mobile/Chromebook. Source palette snapshot is read from existing Gallery data; no implementation or live browser tests yet. 8-bit and Modern Neon exact CSS defaults and typeface candidates are inferred from accepted visual concepts and can be adjusted on review.

## Shared UI research register — 15 December 2026, 23:43 Berlin
The shared source register is maintained in the local OrganonGallery repository at ai-resources/ui-source-register.json (F:\GITHUB\OrganonGallery). It includes 22 reviewed source leads and seven reusable Gallery module candidates, with source URLs, licenses or verification gaps, technologies, recommended use and overlap checks against existing Gallery packages. Treat it as research, not a dependency manifest. First-priority additions for Info research: NES.css and Pixelarticons for 8-bit; the existing approved Pi-hole Picard source remains authoritative; Framework7 and Fluent Emoji for Modern Neon; GridStack and Chart.js for shared dashboard primitives. No palette or design changes, runtime dependencies, or Gallery publication are approved by this reference alone.

## Animated elements — owner requirement, 15 December 2026, 23:47 Berlin
- Include animated visual elements such as pulsing lines, moving dots and moving lines. The dashboard should feel alive even between data updates. Apply motion in a way that fits the individual theme rather than using the same decorative effect everywhere.
- Proposed reusable examples: pulsing status dots and rails, travelling light segments, sequential dots, sweeping/scanning lines, animated segmented meters, progress/countdown indicators, chart transitions and weather icon motion.
- Organon: gentle blue/teal ripples and moving water-like accents, softly pulsing status indicators.
- Picard LCARS: moving cyan/blue or red-orange segments along dark rails, sequential dots, scanning lines and technical readout transitions. Preserve the approved dark palette and Antonio typography; no wreath or classic LCARS colours.
- 8-bit: stepped pixel animation, blinking cursors, travelling square dots, segmented progress and sprite-style weather icons. Preserve the approved dark green default.
- Modern Neon: smooth colour gradients, gentle glowing indicators, animated colourful icons and smooth data transitions.

### Superseded in 0.1.22 (local source)
- The fixed local clock/date header (Neon) and LCARS time readout are removed; any time display is now an optional Clock card. Earlier statements here describing them as part of the approved look are superseded.
- Dashboard grid is 36 columns (was 12); older saved layouts are migrated once.
- New per-card design "Raw": content and buttons only, no title, icon, background, border, shadow or padding.
- Clock card: S/M/L/XL size, 12/24h, seconds, date toggles. Status: written, not browser-tested.
- Proposed shared implementation: CSS keyframes and lightweight SVG where suitable, use theme colour variables, keep motion independent from data polling, avoid rapid flashing and distracting movement, support reduced-motion preferences and pause unnecessary animation in hidden tabs. Test performance on Chromebook/mobile and maintain legibility. An optional motion setting is a proposal, not yet locked.
- Separate decorative movement from real connection/data status; do not imply live activity that is not actually occurring.
- Candidate for reusable Organon Gallery module: Animated Indicators & Effects, with standalone previews for each motion pattern and theme/palette compatibility. Inspect existing Gallery elements before adding duplicates.

### 16 December 2026 — LCARS correction
Owner requires red scrollbar thumbs and red/orange highlights. Restore the approved dark Picard frame: curved segmented left rail, local clock header, dark grey panels and cyan readings, with separate warm signal default #D55138. v0.1.1 implements these corrections and compact configurable cards; no palette reset required unless a custom signal is selected.
