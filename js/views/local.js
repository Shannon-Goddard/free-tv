import { analyzeStation, bearingLabel, antennaRecommendation } from '../rfMath.js';
import { CHANNELS } from '../channels.js';
import { openWatch } from '../app.js';

const STATIONS_URL = '/free-tv/data/stations.json';
const MAX_DIST_MI  = 90;

const NETWORK_MAP = {
  'ABC':'abc-live','CBS':'cbs-live','NBC':'nbc-live','FOX':'fox-live',
  'PBS':'pbs-live','Telemundo':'telemundo-live','Univision':'univision-live',
};

let _stations = null;
async function loadStations() {
  if (_stations) return _stations;
  const res = await fetch(STATIONS_URL);
  _stations = await res.json();
  return _stations;
}

export function renderLocal(el) {
  const savedZip = localStorage.getItem('freetv_zip') || '';

  el.innerHTML = `
    <div class="px-4 py-5 flex flex-col gap-6">
      <div>
        <h1 class="text-base font-semibold text-white/90 mb-1">Local OTA Channels</h1>
        <p class="text-xs text-white/40 leading-relaxed">
          Free over-the-air channels at your location. Signal estimates based on
          FCC transmitter data — actual reception depends on terrain and antenna placement.
        </p>
      </div>

      <form id="local-form" class="flex gap-2">
        <input id="local-zip" type="text" inputmode="numeric" maxlength="10"
               placeholder="ZIP code or address" value="${savedZip}"
               class="flex-1 rounded-lg px-4 py-2.5 text-sm outline-none focus:ring-1 focus:ring-accent/60 placeholder:text-white/30"
               style="background:#1c1c1f;border:1px solid rgba(255,255,255,0.1);color:#fff" />
        <button type="submit"
                class="px-4 py-2.5 rounded-lg text-sm font-semibold transition hover:opacity-90 shrink-0"
                style="background:#04AA6D;color:#000">Search</button>
      </form>

      <div id="local-results"></div>

      <div class="rounded-xl p-4 flex flex-col gap-2"
           style="background:#1c1c1f;border:1px solid rgba(255,255,255,0.07)">
        <div class="text-xs font-semibold text-white/70">Don't have an antenna yet?</div>
        <p class="text-xs text-white/40 leading-relaxed">
          A $35 indoor antenna covers most suburban homes within 35 miles of towers.
          Farther away? An attic or outdoor antenna works better.
        </p>
        <a href="/free-tv/best-antennas.html" class="self-start text-xs font-semibold mt-1"
           style="color:#04AA6D">View Antenna Guide →</a>
      </div>
    </div>
  `;

  const form    = el.querySelector('#local-form');
  const results = el.querySelector('#local-results');

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const val = el.querySelector('#local-zip').value.trim();
    if (!val) return;
    localStorage.setItem('freetv_zip', val);
    document.getElementById('zip-label').textContent = val;
    await lookup(val, results);
  });

  if (savedZip) lookup(savedZip, results);
}

async function lookup(query, results) {
  results.innerHTML = skeletonRows(6);
  try {
    const [coords, allStations] = await Promise.all([geocode(query), loadStations()]);
    if (!coords) { results.innerHTML = errorMsg('Could not find that location. Try a 5-digit ZIP code.'); return; }

    // ── Instant haversine render ───────────────────────────
    const analyzed = allStations
      .map(s => analyzeStation(coords.lat, coords.lng, s))
      .filter(s => s.distanceMiles <= MAX_DIST_MI && s.strength !== 'out_of_range')
      .sort((a, b) => {
        // Major networks first, then by distance
        const aM = a.net ? 0 : 1;
        const bM = b.net ? 0 : 1;
        return aM - bM || a.distanceMiles - b.distanceMiles;
      });

    if (!analyzed.length) { results.innerHTML = errorMsg('No stations found within 90 miles.'); return; }

    const rec = antennaRecommendation(analyzed);
    renderResults(results, coords, analyzed, rec);

  } catch (err) {
    results.innerHTML = errorMsg('Something went wrong. Check your connection and try again.');
    console.error(err);
  }
}

function renderResults(results, coords, stations, rec) {
  const majors = stations.filter(s => s.net);
  const others = stations.filter(s => !s.net);

  results.innerHTML = `
    <div class="text-xs text-white/35 mb-3">
      Near <strong class="text-white/60">${coords.label}</strong>
      · ${stations.length} stations within 90 mi
      · <span class="text-white/25">Estimates only — reception varies</span>
    </div>

    ${rec ? `
    <div class="rounded-xl p-4 mb-4 flex items-start gap-3"
         style="background:rgba(4,170,109,0.08);border:1px solid rgba(4,170,109,0.2)">
      <div class="flex-1 min-w-0">
        <div class="text-xs font-semibold text-white/80 mb-0.5">Recommended Antenna</div>
        <div class="text-sm font-semibold" style="color:#04AA6D">${rec.name} — ${rec.price}</div>
        <div class="text-xs text-white/45 mt-0.5">${rec.desc}</div>
      </div>
      <a href="${rec.url}" target="_blank" rel="noopener noreferrer sponsored"
         class="shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold transition hover:opacity-90"
         style="background:#04AA6D;color:#000">Buy</a>
    </div>
    ` : ''}

    ${majors.length ? `
      <div class="section-label mb-2">Major Networks</div>
      <div class="flex flex-col gap-2 mb-5">
        ${majors.map(stationRow).join('')}
      </div>
    ` : ''}

    ${others.length ? `
      <div class="section-label mb-2">Other Stations</div>
      <div class="flex flex-col gap-2">
        ${others.slice(0, 30).map(stationRow).join('')}
      </div>
      ${others.length > 30 ? `<p class="text-xs text-white/30 mt-2 text-center">+${others.length - 30} more stations</p>` : ''}
    ` : ''}
  `;

  results.querySelectorAll('[data-stream]').forEach(btn => {
    btn.addEventListener('click', () => {
      const ch = CHANNELS.find(c => c.id === btn.dataset.stream);
      if (ch) openWatch(ch);
    });
  });
}

function stationRow(s) {
  const dir      = bearingLabel(s.bearing);
  const streamId = NETWORK_MAP[s.net] || null;
  const dot      = s.strength === 'strong'   ? '#04AA6D' :
                   s.strength === 'moderate' ? '#ECC94B' : '#FC8181';

  const streamBtn = streamId
    ? `<button data-stream="${streamId}"
               class="px-3 py-1.5 rounded-lg text-xs font-semibold transition hover:opacity-90 shrink-0"
               style="background:#04AA6D;color:#000">Watch Free</button>`
    : `<span class="text-xs text-white/25 shrink-0">OTA only</span>`;

  return `
    <div class="ota-row">
      <div class="flex flex-col items-center shrink-0 w-10 text-center gap-0.5">
        <div class="text-sm font-bold text-white/80">${s.ch}</div>
        <div style="width:8px;height:8px;border-radius:50%;background:${dot};margin:0 auto"
             title="${s.strength}"></div>
      </div>
      <div class="flex-1 min-w-0">
        <div class="flex items-center gap-2 flex-wrap">
          <span class="text-sm font-semibold text-white/90">${s.call}</span>
          ${s.net ? `<span class="text-xs font-medium" style="color:#04AA6D">${s.net}</span>` : ''}
        </div>
        <div class="text-xs text-white/40 mt-0.5">
          ${s.distanceMiles} mi · ${dir} (${s.bearing}°)
        </div>
      </div>
      ${streamBtn}
    </div>
  `;
}

async function geocode(query) {
  const q = /^\d{5}$/.test(query.trim())
    ? `postalcode=${encodeURIComponent(query.trim())}&countrycodes=us`
    : `q=${encodeURIComponent(query)}&countrycodes=us`;
  const res  = await fetch(
    `https://nominatim.openstreetmap.org/search?${q}&format=json&limit=1&addressdetails=1`,
    { headers: { 'Accept-Language': 'en' } }
  );
  const data = await res.json();
  const m    = data?.[0];
  if (!m) return null;
  const a = m.address || {};
  return {
    lat:   parseFloat(m.lat),
    lng:   parseFloat(m.lon),
    label: [a.city || a.town || a.village || a.county, a.state].filter(Boolean).join(', ')
           || m.display_name,
  };
}

function skeletonRows(n) {
  return Array.from({length: n}, () => `
    <div class="ota-row">
      <div class="skeleton w-10 h-10 rounded-lg shrink-0"></div>
      <div class="flex-1 flex flex-col gap-2">
        <div class="skeleton h-3 w-24 rounded"></div>
        <div class="skeleton h-2 w-32 rounded"></div>
      </div>
    </div>
  `).join('');
}

function errorMsg(msg) {
  return `<p class="text-sm text-white/40 py-6 text-center">${msg}</p>`;
}
