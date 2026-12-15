import { CHANNELS } from '../channels.js';
import { openWatch } from '../app.js';
import { logoEl } from './home.js';

export function renderSearch(el) {
  el.innerHTML = `
    <div class="px-4 py-5 flex flex-col gap-4">
      <h1 class="text-base font-semibold text-white/90">Search Channels</h1>
      <div class="relative">
        <svg class="absolute left-3 top-1/2 -translate-y-1/2 text-white/30 pointer-events-none"
             width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
             stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
        <input id="search-q" type="search" placeholder="Channel name, sport, genre…"
               autocomplete="off"
               class="w-full rounded-lg pl-9 pr-4 py-2.5 text-sm outline-none focus:ring-1 focus:ring-accent/60 placeholder:text-white/30"
               style="background:#1c1c1f;border:1px solid rgba(255,255,255,0.1);color:#fff" />
      </div>
      <div id="search-results"></div>
    </div>
  `;

  const input   = el.querySelector('#search-q');
  const results = el.querySelector('#search-results');

  function render(q) {
    const term = q.toLowerCase().trim();
    const hits = term
      ? CHANNELS.filter(c =>
          c.name.toLowerCase().includes(term) ||
          c.category.toLowerCase().includes(term) ||
          c.tags.some(t => t.includes(term)) ||
          (c.description || '').toLowerCase().includes(term)
        )
      : CHANNELS;

    if (!hits.length) {
      results.innerHTML = `<p class="text-sm text-white/40 py-8 text-center">No channels match "${q}".</p>`;
      return;
    }

    results.innerHTML = `
      <div class="text-xs text-white/30 mb-3">${hits.length} channel${hits.length !== 1 ? 's' : ''}</div>
      <div class="flex flex-col gap-2">
        ${hits.map(ch => `
          <div class="ota-row" data-ch="${ch.id}" role="button" tabindex="0" aria-label="Watch ${ch.name}">
            <div class="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
                 style="background:#242428">
              ${logoEl(ch, 28)}
            </div>
            <div class="flex-1 min-w-0">
              <div class="text-sm font-semibold text-white/90 truncate">${ch.name}</div>
              <div class="text-xs text-white/40 mt-0.5 truncate">${ch.category} · ${ch.description}</div>
            </div>
            <div class="live-badge shrink-0">Live</div>
          </div>
        `).join('')}
      </div>
    `;

    results.querySelectorAll('[data-ch]').forEach(row => {
      row.addEventListener('click', () => {
        const ch = CHANNELS.find(c => c.id === row.dataset.ch);
        if (ch) openWatch(ch);
      });
    });
  }

  input.addEventListener('input', e => render(e.target.value));
  render('');
  input.focus();
}
