# Free TV

**A free, installable PWA for watching live TV on your phone or casting to your TV.**
No subscription. No account. No ads. No backend. No monthly bill.

🌐 **[shannon-goddard.github.io/free-tv](https://shannon-goddard.github.io/free-tv)**

---

## What It Does

| View | Description |
|------|-------------|
| **Home** | Netflix-style rows — Live Now hero, Sports, News, Classic TV, Movies, Local OTA CTA |
| **Guide** | All 25+ channels in a filterable grid by category |
| **Local OTA** | ZIP → Nominatim geocode → Haversine filter → FCC station list with distance, bearing, signal dot |
| **Search** | Live fuzzy search across channel name, category, and tags |

Install it to your home screen on iOS or Android and it behaves like a native app — offline shell, cached assets, the works.

---

## Channels

### Major Networks (deep-link to free live streams)
ABC · CBS · NBC · FOX · PBS · Telemundo · Univision

### Pluto TV (embedded player)
CNN · Fox News · MSNBC · NFL Channel · NBA TV · MLB Network · MeTV · Antenna TV · Cozi TV · Grit · Comet · Charge! · Bounce TV · Movies! · Nicktoons · Rewind TV · Heroes & Icons · PBS Kids

---

## Tech Stack

Zero dependencies. Zero build step. Zero framework. Zero monthly cost.

```
free-tv/
├── index.html              # PWA shell — hash router, watch overlay, ZIP modal, Cast SDK
├── manifest.json           # PWA manifest — standalone, shortcuts, icons
├── service-worker.js       # Precaches app shell + stations.json for offline use
├── css/
│   └── app.css             # Dark theme — #111113 bg, #04AA6D accent, card/hero/guide styles
├── js/
│   ├── app.js              # Hash router, watch overlay logic, Cast SDK init, SW registration
│   ├── channels.js         # 25+ channel definitions — id, name, logo, category, tags, type, url
│   ├── rfMath.js           # Haversine distance, true bearing, signal heuristic, antenna rec
│   └── views/
│       ├── home.js         # Netflix-style rows, hero card, logoEl() helper
│       ├── guide.js        # Category filter chips + channel grid
│       ├── local.js        # ZIP → geocode → FCC filter → OTA station list
│       └── search.js       # Live search across all channels
├── data/
│   └── stations.json       # 4,700+ licensed US TV transmitters from FCC LMS dump (516 KB)
├── svg/                    # 32 SVGs — 4 nav icons + 28 channel logos (all normalized viewBox)
├── icons/                  # icon.svg, icon-192.png, icon-512.png
├── build_stations.py       # Builds stations.json from FCC LMS zip download
└── .github/workflows/
    └── update-stations.yml # Monthly GitHub Action — refreshes FCC data on the 1st
```

### Key decisions

**No framework.** Vanilla JS ES modules with a hash router. The entire app is `index.html` + four view files. Load time is instant.

**No backend.** Everything runs in the browser. FCC station data is pre-baked into a static JSON file at build time. Geocoding uses [Nominatim](https://nominatim.org/) (OpenStreetMap) — free, no API key, no CORS issues.

**No FCC API calls at runtime.** Every FCC endpoint that looked useful was either JS-rendered, CORS-blocked, or returning 404s. The solution: a Python script downloads the FCC LMS dump monthly via GitHub Actions, joins `facility.dat` + `app_location.dat`, and commits `data/stations.json`. Client-side Haversine math handles the rest.

**PWA-first.** The service worker precaches the app shell and `stations.json` so Local OTA works offline after first load.

---

## Local OTA — How It Works

1. User enters a ZIP code
2. [Nominatim](https://nominatim.org/) geocodes it to lat/lng (free, no key)
3. `rfMath.js` runs Haversine distance against all 4,700+ stations in `data/stations.json`
4. Stations within 100 miles are returned, sorted by distance
5. Each station gets a signal strength estimate (strong / moderate / weak) based on distance and ERP
6. Compass bearing is calculated so you know exactly where to point your antenna
7. Major network stations get a "Watch Free" button that deep-links to the network's live stream

### Signal heuristic (rfMath.js)

```js
// Simplified — actual formula accounts for ERP (effective radiated power)
if (distanceMiles < 30)  → strong  (green dot)
if (distanceMiles < 60)  → moderate (yellow dot)
else                     → weak    (red dot)
```

---

## FCC Data Pipeline

```
GitHub Actions (1st of every month, 6AM UTC)
  └── build_stations.py
        ├── Downloads Current_LMS_Dump.zip from FCC (browser UA to bypass blocks)
        ├── Extracts facility.dat + app_location.dat
        ├── Joins on facility_id
        ├── Filters to licensed TV stations with valid coordinates
        └── Writes data/stations.json → commits only if data changed
```

Manual trigger available via `workflow_dispatch` for on-demand refreshes.

---

## SVG Logos

All 28 channel logo SVGs were normalized with `fix_svgs.py` — design tool exports had offset `<g transform="translate(-X -Y)">` wrappers and mismatched `viewBox` dimensions that caused logos to render at 1/4 size. The script extracts the embedded base64 PNG, reads its natural dimensions, and rewrites each SVG as a clean `<svg viewBox="0 0 {w} {h}"><image .../></svg>`.

---

## Running Locally

No build step. Just serve the files:

```bash
# Python
python -m http.server 8000

# Node
npx serve .

# VS Code
# Live Server extension → right-click index.html → Open with Live Server
```

Then open `http://localhost:8000`.

To rebuild station data locally:

```bash
pip install requests
python build_stations.py
```

---

## Built By

**Shannon Goddard** — [shannon-goddard.loyal9.app](https://shannon-goddard.loyal9.app) · [Loyal9 LLC](https://loyal9.app) · Riverside, CA

19 years in high-stakes retail operations → UC Berkeley Data Analytics → full-stack development. Building tools that solve real problems, free and open.

**Amazon Q** — AI pair programmer, Amazon Web Services. Every component, every route, every fix — built alongside Shannon from first line to first push.

---

## License

[MIT](LICENSE) — fork it, ship it, just keep the attribution.
