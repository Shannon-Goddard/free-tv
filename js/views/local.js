import { CHANNELS } from '../channels.js';
import { openWatch } from '../app.js';

// Network name → channel id for deep-link matching
const NETWORK_MAP = {
  'ABC': 'abc-live', 'CBS': 'cbs-live', 'NBC': 'nbc-live',
  'FOX': 'fox-live', 'PBS': 'pbs-live',
  'Telemundo': 'telemundo-live', 'Univision': 'univision-live',
};

export function renderLocal(el) {
  const savedZip = localStorage.getItem('freetv_zip') || '';

  el.innerHTML = `
    <div class="px-4 py-5 flex flex-col gap-6">

      <div>
        <h1 class="text-base font-semibold text-white/90 mb-1">Local OTA Channels</h1>
        <p class="text-xs text-white/40 leading-relaxed">
          Free over-the-air channels at your location. Results are FCC signal estimates —
          actual reception depends on terrain, buildings, and antenna placement.
        </p>
      </div>

      <!-- Search bar -->
      <form id="local-form" class="flex gap-2">
        <input id="local-zip" type="text" inputmode="numeric" maxlength="10"
               placeholder="ZIP code or address"
               value="${savedZip}"
               class="flex-1 rounded-lg px-4 py-2.5 text-sm outline-none focus:ring-1 focus:ring-accent/60 placeholder:text-white/30"
               style="background:#1c1c1f;border:1px solid rgba(255,255,255,0.1);color:#fff" />
        <button type="submit"
                class="px-4 py-2.5 rounded-lg text-sm font-semibold transition hover:opacity-90 shrink-0"
                style="background:#04AA6D;color:#000">Search</button>
      </form>

      <div id="local-results"></div>

      <!-- Antenna CTA -->
      <div class="rounded-xl p-4 flex flex-col gap-2"
           style="background:#1c1c1f;border:1px solid rgba(255,255,255,0.07)">
        <div class="text-xs font-semibold text-white/70">Don't have an antenna yet?</div>
        <p class="text-xs text-white/40 leading-relaxed">
          A $35 indoor antenna covers most suburban homes within 35 miles of towers.
          For farther distances, an attic or outdoor antenna works better.
        </p>
        <a href="/free-tv/best-antennas.html"
           class="self-start text-xs font-semibold mt-1"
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
  results.innerHTML = skeletonRows(5);

  try {
    const coords = await geocode(query);
    if (!coords) { results.innerHTML = errorMsg('Could not find that location. Try a ZIP code like 90210.'); return; }

    const stations = await fetchStations(coords.lat, coords.lng);
    if (!stations.length) { results.innerHTML = errorMsg('No stations found in the FCC data for this location.'); return; }

    results.innerHTML = `
      <div class="text-xs text-white/35 mb-3">
        Showing stations near <strong class="text-white/60">${coords.label}</strong>
        · FCC estimated coverage · <span class="text-white/25">Reception varies by installation</span>
      </div>
      <div class="flex flex-col gap-2">
        ${stations.map(stationRow).join('')}
      </div>
    `;

    results.querySelectorAll('[data-stream]').forEach(btn => {
      btn.addEventListener('click', () => {
        const chId = btn.dataset.stream;
        const ch = CHANNELS.find(c => c.id === chId);
        if (ch) openWatch(ch);
      });
    });

  } catch {
    results.innerHTML = errorMsg('Something went wrong. Check your connection and try again.');
  }
}

async function geocode(query) {
  // US Census Geocoder — free, no key required
  const isZip = /^\d{5}$/.test(query.trim());
  let url;
  if (isZip) {
    url = `https://geocoding.geo.census.gov/geocoder/locations/address?zip=${encodeURIComponent(query)}&benchmark=Public_AR_Current&format=json`;
  } else {
    // split "123 Main St, City, ST" loosely
    const parts = query.split(',').map(s => s.trim());
    const street = parts[0] || query;
    const city   = parts[1] || '';
    const state  = parts[2] || '';
    url = `https://geocoding.geo.census.gov/geocoder/locations/address?street=${encodeURIComponent(street)}&city=${encodeURIComponent(city)}&state=${encodeURIComponent(state)}&benchmark=Public_AR_Current&format=json`;
  }

  const res  = await fetch(url);
  const data = await res.json();
  const match = data?.result?.addressMatches?.[0];
  if (!match) return null;

  return {
    lat:   parseFloat(match.coordinates.y),
    lng:   parseFloat(match.coordinates.x),
    label: match.matchedAddress || query,
  };
}

async function fetchStations(lat, lng) {
  // FCC Contours API — free public REST, no auth
  const url = `https://geo.fcc.gov/api/contours/contours.json?lat=${lat}&lon=${lng}&unit=mi&media=tv&limit=30`;
  const res  = await fetch(url);
  const data = await res.json();

  if (!data?.contours) return [];

  return data.contours
    .map(s => ({
      callsign:  s.callsign,
      network:   guessNetwork(s.callsign, s.service),
      channel:   s.channel,
      distance:  Math.round(s.distance_miles ?? haversine(lat, lng, s.lat, s.lon)),
      bearing:   Math.round(s.azimuth ?? bearing(lat, lng, s.lat, s.lon)),
      service:   s.service,
      streamId:  NETWORK_MAP[guessNetwork(s.callsign, s.service)] || null,
    }))
    .sort((a, b) => a.distance - b.distance);
}

function guessNetwork(callsign, service) {
  if (!callsign) return '';
  const cs = callsign.toUpperCase();
  if (cs.includes('ABC') || service === 'ABC') return 'ABC';
  if (cs.includes('CBS') || service === 'CBS') return 'CBS';
  if (cs.includes('NBC') || service === 'NBC') return 'NBC';
  if (cs.includes('FOX') || service === 'FOX') return 'FOX';
  if (cs.includes('PBS') || service === 'PBS') return 'PBS';
  if (cs.includes('TMD') || service === 'TMD') return 'Telemundo';
  if (cs.includes('UNI') || service === 'UNI') return 'Univision';
  return service || '';
}

function stationRow(s) {
  const compassDir = bearingLabel(s.bearing);
  const streamBtn  = s.streamId
    ? `<button data-stream="${s.streamId}"
               class="px-3 py-1.5 rounded-lg text-xs font-semibold transition hover:opacity-90 shrink-0"
               style="background:#04AA6D;color:#000">Watch Free</button>`
    : `<span class="text-xs text-white/25 shrink-0">OTA only</span>`;

  return `
    <div class="ota-row">
      <div class="flex flex-col items-center shrink-0 w-10 text-center">
        <div class="text-sm font-bold text-white/80">${s.channel || '—'}</div>
        <div class="text-[10px] text-white/35">ch</div>
      </div>
      <div class="flex-1 min-w-0">
        <div class="flex items-center gap-2">
          <span class="text-sm font-semibold text-white/90">${s.callsign}</span>
          ${s.network ? `<span class="text-xs text-accent font-medium">${s.network}</span>` : ''}
        </div>
        <div class="text-xs text-white/40 mt-0.5">
          ${s.distance} mi · ${compassDir} (${s.bearing}°)
        </div>
      </div>
      ${streamBtn}
    </div>
  `;
}

function bearingLabel(deg) {
  const dirs = ['N','NE','E','SE','S','SW','W','NW','N'];
  return dirs[Math.round(deg / 45) % 8];
}

function haversine(lat1, lon1, lat2, lon2) {
  const R = 3958.8;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180) * Math.cos(lat2*Math.PI/180) * Math.sin(dLon/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}

function bearing(lat1, lon1, lat2, lon2) {
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const y = Math.sin(dLon) * Math.cos(lat2 * Math.PI / 180);
  const x = Math.cos(lat1 * Math.PI / 180) * Math.sin(lat2 * Math.PI / 180)
          - Math.sin(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.cos(dLon);
  return (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
}

function skeletonRows(n) {
  return Array.from({length: n}, () => `
    <div class="ota-row">
      <div class="skeleton w-10 h-10 rounded-lg"></div>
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
