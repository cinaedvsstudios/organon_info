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

- Settings menu includes a theme selector with three or four main visual styles.
- Confirmed themes: Organon Default, LCARS, and 8-bit. Fourth theme remains undecided.
- Themes change the overall visual treatment (not merely the palette). Users can also customise colours within each theme.
- LCARS references supplied by owner: modern Star Trek-style black panels, slate-grey curved frames and segmented controls, restrained red/orange and cyan accents, condensed technical typography.
- 8-bit references supplied by owner: retro pixel-art UI, stepped borders, bitmap icons and typography, monochrome/limited palettes, segmented bars and pixel-style windows.
- Organon Default uses the existing Organon visual identity.
- Proposed: persist active theme and individual theme colour overrides in localStorage and settings export/import; reset palette to theme defaults. Fourth theme suggestion: minimalist soft/neumorphic design inspired by the cream dashboard reference. Pending owner selection.

## Project status

Initial research and requirements. No application implementation or deployment yet.

See [API research and dashboard options](docs/api-research.md) for candidates, sources, and the proposed validation order. Proposed features and implementation choices are not yet owner-approved.
