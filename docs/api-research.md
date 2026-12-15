# Organon Info — initial research
15 December 2026 Berlin. Research candidates, not approved implementation scope.

## Dashboard

Preferred candidate: GridStack.js (https://gridstackjs.com/ ; https://github.com/gridstack/gridstack.js/). Documentation confirms native touch/mouse dragging and resizing, responsive breakpoint columns, and layout save/load. Test on desktop, mobile and Chromebook before selection.
Alternatives: native CSS Grid with custom pointer/keyboard handling (more custom work); React-Grid-Layout (https://github.com/react-grid-layout/react-grid-layout; introduces React; not yet evaluated).
Proposed: each module has a full page and configurable card instances; card content adapts to size; browser-local layout persistence; reuse existing Organon visual assets and transport implementation after locating actual source. A proxy only where required and permitted. No hosting or cross-device storage decisions locked.

## Data provider shortlist
Status: documentation research, not live integration tests. Free access is subject to provider terms and quotas. Verify CORS, current terms, data schema and coverage before each implementation.

| Module | Provider / source | Access / use |
|---|---|---|
| Weather | https://open-meteo.com/en/docs | Public non-commercial forecast API, no key; current, hourly, daily, historical weather and geocoding |
| German weather | https://brightsky.dev/ | DWD-derived weather; candidate alternative |
| Transport | Existing working Organon transport tool | Identify and reuse actual implementation, not a rewrite |
| Air quality | https://open-meteo.com/en/docs/air-quality-api | AQI, pollen and UV, subject to location/model availability |
| Holidays | https://github.com/nager/Nager.Date | Public REST v4 without key; regional subdivision codes such as DE-BE; v3 end of life stated as 31 January 2027 |
| World clocks | JavaScript Intl.DateTimeFormat | No API needed; IANA time zones |
| Currency | https://frankfurter.dev/ | Reference rates, historical conversions; not real-time trading rates |
| News | https://www.tagesschau.de/infoservices/rssfeeds | RSS; browser cross-origin access needs checking |
| Nearby places | https://wiki.openstreetmap.org/wiki/Overpass_API | Community map data; fair use, opening-hours coverage varies |
| Groceries | https://world.openfoodfacts.org/ | Barcode/product/nutrition lookup; rate limits and coverage to verify |
| Prices | https://prices.openfoodfacts.org/ | Crowdsourced price observations; coverage varies |
| TV | https://www.tvmaze.com/api | Public TV/episode API, documented CORS support and rate limits |
| Music | https://musicbrainz.org/doc/MusicBrainz_API | Release and artist metadata; fair use and licensing to verify |
| Events | https://www.kulturdaten.berlin/en ; https://developer.ticketmaster.com/ | Cultural events and ticketed events; access and local coverage to verify |
| Parcels | https://developer.dhl.com/ | Registration/API key and quota; tracking only for authorised requests |
| Warnings | https://nina.api.bund.dev/ | Unofficial NINA endpoint documentation; stability and terms to verify |
| Energy | https://api.energy-charts.info/ | Wholesale electricity prices and generation; not retail tariff |
| Traffic | https://autobahn.api.bund.dev/ | Motorway traffic and closures |
| Astronomy | https://api.nasa.gov/ | Astronomy imagery and data; key/quota dependent |
| Research | https://www.mediawiki.org/wiki/Wikimedia_APIs | Knowledge lookup and articles |
| Berlin data | https://daten.berlin.de/ | Dataset-specific endpoints or downloads |

## Proposed validation order

1. Locate and inspect existing transport tool and Organon visual assets.
2. Test GridStack layout resize/reorder/persistence on desktop and mobile, compare alternatives if necessary.
3. Validate forecast and geocoding endpoints, licensing and browser access; test weather card and full page once implementation is approved.
4. Validate holidays v4, world clocks and currency; expand to other candidates after scope selection.

## Evidence and gaps

Primary documentation reviewed this turn: GridStack upstream README, Open-Meteo upstream README, Nager.Date upstream README and REST v4 examples, TVmaze API documentation. Other providers are leads from the initial discussion, not individually revalidated in this file. No endpoint requests, browser acceptance, deployment, or code changes have been performed. No API credentials should be committed.
