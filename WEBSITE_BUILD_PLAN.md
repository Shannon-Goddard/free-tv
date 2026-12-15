# Free Over-the-Air TV Website: Build Plan

## 1. Product summary

Build a fast, mobile-friendly website that helps people in the United States answer three questions:

1. What free over-the-air (OTA) TV stations might be receivable at my location?
2. What kind of antenna and placement should I try?
3. How do I connect the antenna and scan for channels?

The main experience is a location lookup followed by a clear, practical results page. Supporting pages explain antennas, local networks and subchannels, setup, and the limitations of reception estimates. Keep the interface simple and low-ad; prioritize useful guidance and transparent data over inflated range claims.

This is a planning document, not a claim that the current workspace already contains a working website. The workspace currently contains the source notes (`chat,txt`) and a set of SVG/ image assets.

## 2. Product principles

- **Be useful before monetizing.** A visitor should be able to check likely stations and read setup guidance without creating an account.
- **Be honest about uncertainty.** Terrain, buildings, trees, antenna height, direction, wiring, and interference can all change reception. A map or distance estimate is not a guarantee.
- **Make recommendations explainable.** Say why a setup is suggested and what factors could change that advice. Do not select an antenna from distance alone.
- **Protect location privacy.** Use a ZIP code or approximate location when sufficient. Explain how a full address is used, do not retain it by default, and avoid putting it in analytics or logs.
- **Keep the experience accessible and quick.** Make the lookup usable on a phone, with keyboard navigation and a text alternative to every map visualization.
- **Label commercial links clearly.** Disclose affiliate relationships near recommendations and do not imply that a paid product improves predicted station availability.

## 3. Intended audiences and jobs to be done

### First-time cord cutters

Want to know whether an antenna is worth trying, what to buy, and how to scan their television.

### Current antenna owners

Want help locating towers, pointing or repositioning an antenna, and understanding why a channel is missing.

### Sports and local-news viewers

Want to identify local major-network stations that may carry live programming. Do not promise a particular game or show unless a separately maintained, licensed schedule source is integrated.

## 4. MVP scope

### Include in the first useful release

- Homepage with ZIP/address lookup and a short explanation of free broadcast TV.
- Location results with predicted stations, distance, bearing, and clearly qualified signal/coverage information.
- A map or compass view that shows the searched location and station transmitter directions.
- Antenna guidance split into indoor, attic, and outdoor options, with reasons and tradeoffs.
- Antenna buying guide using the products and factual notes in the source material.
- Setup and channel-scan instructions.
- Channel/network guide covering major networks and common digital subchannels.
- Data-source, privacy, methodology, and affiliate disclosures.
- Responsive layouts, accessible controls, basic SEO metadata, and a sitemap for real content pages.

### Defer until there is reliable data and a reason to build it

- Individualized, high-precision reception guarantees.
- A live sports schedule or claims that a particular event is available.
- Accounts, saved addresses, or personalized history.
- Nationwide programmatic pages for every ZIP code.
- Automated scraping of third-party station listings.
- Paid subscriptions or a complex ad system.

## 5. Site map and page requirements

### `/` — Home

- Headline focused on finding free local TV channels.
- One prominent field accepting a ZIP code or US address, with a submit button and examples.
- Explain that results are predictions and depend on local conditions.
- A short “how it works” section: enter a location, review stations and directions, connect and scan.
- Secondary links to the antenna guide and setup instructions.
- Avoid asking for browser location permission before the visitor requests it.

### `/results` — Location results

Show:

- A human-readable location label, with a way to edit or search again.
- A concise summary of predicted stations and the method/source date.
- Stations grouped into major networks and other channels where affiliation data is available.
- For each station: virtual channel when known, call sign, network/brand when known, distance, compass bearing, and a qualified coverage indicator.
- A map and/or compass direction view, plus a sortable and screen-reader-friendly station list.
- An antenna suggestion with reasoning, uncertainty, and installation tradeoffs.
- Links to setup help and troubleshooting.

Do not silently treat an unknown affiliation, missing contour, or failed data refresh as “no stations.” Distinguish “not found in the available data” from “predicted not receivable.”

### `/best-antennas` — Antenna buying guide

Organize by installation and use case, not by an unsupported promise of maximum range:

- **Indoor starting point:** Channel Master FLATenna, with the notes’ listed non-amplified and amplified variants.
- **Attic/outdoor value option:** GE outdoor antenna.
- **More complete outdoor system:** Antennas Direct ClearStream MAX-XR package.

For each product show:

- Intended use and installation location.
- Relevant included parts and specifications from verified product information.
- Pros, limitations, and factors that could make another option more suitable.
- A clearly marked retailer/manufacturer link.
- “Prices and availability may change” if prices are displayed.

Include a warning that very large advertised mileage figures are not a reliable way to compare antennas. Avoid repeating a single reception-distance ceiling as a universal physical limit; actual line-of-sight and terrain conditions vary.

### `/setup` — Connection and channel scan

1. Connect the antenna coax to the TV’s “Antenna,” “RF In,” or equivalent port.
2. In TV settings, select antenna/air rather than cable and run an automatic channel scan.
3. If stations are missing, try another antenna position or orientation and rescan.

Explain that many recent televisions have a built-in tuner, but some displays require a separate tuner or converter. Include practical placement tips and troubleshooting without implying that every television behaves identically.

### `/channels` — Networks and subchannels

Explain the difference between a licensed broadcast station, its virtual channel number, and its multiple digital subchannels (for example, 5.1 and 5.2). Cover major English- and Spanish-language networks and examples of diginets from the notes. Clearly mark examples as market-dependent and avoid promising availability at a specific address on this general page.

### `/about-data` — Sources, methodology, and limitations

List the public FCC sources used, when data was last refreshed, what is and is not included, how station affiliations are sourced, and how to report a mismatch. Explain that FCC predicted contours and station parameters are inputs to an estimate, not a guarantee of indoor reception.

### `/privacy` and `/affiliate-disclosure`

State what location input is processed, whether it is sent to a geocoder or data provider, retention and logging behavior, analytics use, and how affiliate links work. Keep these statements aligned with actual implementation and vendors.

## 6. Main user flow

1. Visitor enters a ZIP code or address on the homepage.
2. Validate and normalize the input. Explain if the input cannot be resolved and offer a retry; do not fabricate results.
3. Convert the input to coordinates using a geocoding provider suitable for the expected traffic and privacy requirements.
4. Query the station dataset for relevant stations and coverage information.
5. Return results with source timestamps and uncertainty labels.
6. Present the list, map/compass, and an explainable antenna suggestion.
7. Let the visitor proceed to setup guidance or change their search.

For a ZIP-only search, present the result as an approximate area rather than implying it represents the visitor’s exact home. A full address can improve the location estimate but still cannot capture indoor obstructions or the antenna installation.

## 7. Recommended technical approach

The notes suggest Next.js, PostgreSQL/PostGIS, Leaflet, and OpenStreetMap. This is a practical option, but confirm the repository’s existing framework and package setup before implementation; do not replace an existing stack without a reason.

### Application

- **Web framework:** Next.js with TypeScript, using server rendering or static generation for content pages and a server endpoint for lookup.
- **Styling:** Use the project’s existing styling system if one exists. If starting fresh, use a small, consistent design system; Tailwind CSS is an option, not a requirement.
- **Map:** Leaflet with an appropriate tile provider, attribution, and usage-policy compliance. Keep a text/table alternative available.
- **Hosting:** Choose a host that supports the application and scheduled data updates. Vercel plus a managed database is one possible deployment, not a required pairing.

### Data services

- **Database:** PostgreSQL with PostGIS if spatial querying and contour geometries are needed at scale. An initial prototype can use a smaller imported station dataset and a simpler query layer.
- **Geocoding:** Evaluate the US Census Geocoder for US addresses and ZIP codes, or another provider after reviewing its usage limits, terms, privacy implications, and reliability. Do not assume a public endpoint is suitable for high-volume production.
- **Station data:** Use FCC station and contour information as primary technical inputs. Track source, import time, license/facility identifiers, and data version.
- **Subchannels:** Treat network/subchannel affiliation as a separate, changeable dataset. Source it from a provider or process with permission and document its freshness; do not infer it from FCC license data alone.

### Data ingestion

Create a repeatable, observable import job that:

1. Downloads the selected official FCC source and records its version/date.
2. Validates file structure, expected fields, and row counts before replacing current data.
3. Normalizes identifiers, coordinates, station technical parameters, and contour geometry.
4. Loads into staging tables, checks for invalid geometries/duplicates, then promotes valid data.
5. Logs import outcome and data freshness and alerts on failure.

The FCC contour ZIP is large and formats may change. Test the importer on a bounded sample first. Do not make the user-facing lookup depend on downloading or parsing the large source file in real time.

## 8. Suggested data model

Keep the first schema minimal and add fields only when a reliable source exists.

### `stations`

- `facility_id` — FCC facility identifier; primary stable key where applicable.
- `callsign`
- `community` / `state`
- `transmitter_location` — geographic point.
- `channel` and technical fields such as ERP/HAAT, when sourced.
- `source_updated_at` and `imported_at`

### `station_contours`

- `facility_id`
- `contour_type` / source identifier
- `geometry` — validated geographic polygon or multipolygon.
- `source_updated_at`

### `subchannels`

- `facility_id`
- `virtual_channel`
- `network_or_program_brand`
- `source_name`, `source_url` where appropriate, and `verified_at`
- Optional effective date range to represent changes over time.

### `lookup_requests` (optional, privacy-reviewed)

Avoid storing raw addresses by default. If operational metrics are needed, retain only aggregated or coarse, non-identifying data with a clear retention policy. Do not create this table unless there is a specific product or reliability need.

## 9. Lookup API contract

Example request:

```http
POST /api/lookup
Content-Type: application/json

{ "location": "90210" }
```

Example response shape:

```json
{
  "location": {
    "label": "Beverly Hills, CA",
    "latitude": 34.09,
    "longitude": -118.41,
    "precision": "zip"
  },
  "dataUpdatedAt": "2026-01-01",
  "stations": [
    {
      "facilityId": 12345,
      "callsign": "KABC",
      "virtualChannel": "7.1",
      "network": "ABC",
      "distanceMiles": 12.4,
      "bearingDegrees": 315,
      "coverage": "estimated"
    }
  ],
  "methodology": "FCC station and contour data; reception varies by location and installation."
}
```

The values above are illustrative, not live station data. Define a typed response schema and validate external provider responses. Return useful, non-sensitive errors for invalid input, geocoder failure, unavailable data, and service failure. Rate-limit the endpoint and avoid placing a raw address in URLs, analytics events, or error logs.

## 10. Estimation and recommendation logic

### Station matching

- Calculate distance and initial bearing from the resolved search coordinates to each transmitter.
- Use contour membership or an explicitly documented FCC-derived method where available.
- Return stations in a predictable order, such as major-network relevance followed by estimated coverage/strength, while allowing sorting.
- Do not label a result “guaranteed,” “available,” or “strong” unless the calculation and data support that exact claim.

### Antenna guidance

The supplied notes suggest an indoor antenna for nearer towers and an attic/outdoor antenna for farther or more challenging reception. Use these as starting guidance, not rigid thresholds:

- Consider distances and bearings across relevant stations, not only the furthest station.
- Consider whether stations are clustered in one direction or spread across directions.
- Explain the effect of indoor obstructions, antenna height, terrain, and splitters/amplifiers.
- Present multiple viable choices where the evidence is ambiguous.
- Avoid saying that amplification always improves reception; it can also amplify noise or overload a signal.

Provide a short “why this recommendation?” explanation and a link to the setup guide. Do not claim exact performance from product marketing ranges.

## 11. Visual and interaction direction

- Clear, calm, high-contrast interface with a single primary search action.
- Results should prioritize readable station information over a large map.
- Use network logos only where the provided assets accurately correspond to the displayed brand. The workspace contains SVG files such as `abc.svg`, `cbs.svg`, `fox.svg`, `nbc.svg`, `pbs.svg`, `metv.svg`, `grit.svg`, and others; verify each asset and its usage rights before display.
- Use text labels alongside logos; do not make a logo the only accessible name.
- Map markers and bearing lines should be distinguishable without color alone. Include degrees and compass directions in text.
- On small screens, show the station list first and make the map collapsible or secondary.
- Add visible loading, empty, stale-data, and error states.

## 12. Privacy, security, and trust

- Treat a full address as sensitive location information.
- Prefer POST requests for address lookup; do not include addresses in query strings.
- Do not retain precise coordinates or raw addresses unless a documented feature requires it and the visitor is informed.
- Redact location input from application logs and third-party analytics.
- Use HTTPS, server-side provider credentials, input length limits, request timeouts, and rate limits.
- Escape/render external station names safely and validate imported files before loading them.
- Provide affiliate disclosure close to product links and a complete disclosure page.
- Show data-source links and “last updated” dates.
- Make no claims that the site is affiliated with the FCC, television networks, or product manufacturers unless that is true.

## 13. Accessibility and quality requirements

- Semantic headings, labels, buttons, and form errors.
- Complete keyboard operation and visible focus.
- Screen-reader announcements for lookup progress and result changes.
- A text equivalent for all map information and an accessible station table/list.
- Sufficient text/background contrast; do not encode signal quality by color alone.
- Responsive layouts and usable zoom/reflow.
- SEO titles/descriptions and canonical URLs for editorial pages.
- Optimize logos and images; lazy-load below-the-fold imagery.
- Avoid blocking the results page on nonessential analytics or map tiles.

## 14. Delivery roadmap

### Phase 0 — Repository and data validation

- Inspect the current project, identify its framework and test/build commands.
- Verify licenses/terms and formats for selected FCC, geocoding, map, and affiliation sources.
- Build a small data sample and confirm that coordinates, contours, distances, and bearings are plausible.
- Decide privacy and retention behavior before instrumenting requests.

### Phase 1 — Content-first MVP

- Build the home, antenna guide, setup guide, channel guide, privacy, methodology, and disclosure pages.
- Use verified product copy and clearly marked links.
- Make design responsive and accessible.

### Phase 2 — Location lookup

- Implement geocoding and a typed lookup API.
- Import station and contour data into a queryable store.
- Build the station results list, map/compass, uncertainty labels, and explainable antenna guidance.
- Add focused tests for invalid input, provider failures, missing affiliation, contour matching, and bearing calculations.

### Phase 3 — Data operations and launch readiness

- Automate scheduled imports with staging, validation, monitoring, and rollback-safe promotion.
- Add stale-data and provider-error states.
- Test on representative urban, suburban, and rural sample locations.
- Check performance, accessibility, privacy behavior, affiliate disclosures, and SEO.
- Deploy only after source terms, map attribution, and data provenance are confirmed.

### Phase 4 — Evidence-led improvements

- Gather voluntary, privacy-conscious feedback on channels actually received.
- Improve recommendations only when feedback is sufficient and bias/limitations are understood.
- Consider city/ZIP landing pages only when pages can contain accurate, maintained, useful content.
- Add schedules or additional data only with a dependable source and clear rights to use it.

## 15. Acceptance criteria for the MVP

- A visitor can submit a valid ZIP code/address and gets either a clearly qualified result or an actionable error.
- The result identifies its location precision and station-data freshness.
- Station distance and bearing calculations are tested against known coordinates.
- Coverage and antenna guidance are expressed as estimates, with meaningful limitations shown near the results.
- The station list remains usable if the map or map tiles fail.
- Missing subchannel data is represented as unknown, not invented.
- Raw addresses are not included in URLs, analytics, or ordinary application logs.
- Affiliate links are clearly disclosed and product facts can be traced to a source.
- Setup instructions explain connecting the coax and running an antenna channel scan.
- Core pages work on mobile, by keyboard, and with screen readers.
- Import failures do not silently replace valid data with an incomplete dataset.

## 16. Open implementation decisions

Resolve these during Phase 0, based on repository and provider constraints:

- Which framework and styling system already exist in the repository?
- Which geocoder and map tile service meet expected usage and privacy requirements?
- Which source will maintain subchannel affiliations, and what update/attribution terms apply?
- Is PostGIS needed immediately, or is a smaller first-release dataset sufficient?
- Which affiliate programs are approved, and which product details/prices can be maintained reliably?
- What data freshness target and operational alerting are practical for the launch?
