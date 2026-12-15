import { CHANNELS, CATEGORIES, FEATURED_IDS, SPORTS_IDS } from '../channels.js';
import { openWatch } from '../app.js';

export function renderHome(el) {
  const zip = localStorage.getItem('freetv_zip');

  el.innerHTML = `
    <div class="px-4 py-5 flex flex-col gap-8">

      <!-- Hero -->
      <section>
        <div class="section-label">Live Now</div>
        <div class="scroll-row">
          ${FEATURED_IDS.map(id => {
            const ch = CHANNELS.find(c => c.id === id);
            return ch ? heroCard(ch) : '';
          }).join('')}
        </div>
      </section>

      <!-- Sports -->
      <section>
        <div class="flex items-center justify-between mb-3">
          <div class="section-label mb-0">Sports</div>
          <a href="#/guide?cat=Sports" class="text-xs text-accent hover:underline">See all</a>
        </div>
        <div class="scroll-row">
          ${SPORTS_IDS.map(id => {
            const ch = CHANNELS.find(c => c.id === id);
            return ch ? channelCard(ch) : '';
          }).join('')}
        </div>
      </section>

      <!-- News -->
      <section>
        <div class="flex items-center justify-between mb-3">
          <div class="section-label mb-0">News</div>
          <a href="#/guide?cat=News" class="text-xs text-accent hover:underline">See all</a>
        </div>
        <div class="scroll-row">
          ${CHANNELS.filter(c => c.category === 'News').map(channelCard).join('')}
        </div>
      </section>

      <!-- Classic TV -->
      <section>
        <div class="flex items-center justify-between mb-3">
          <div class="section-label mb-0">Classic TV</div>
          <a href="#/guide?cat=Classic+TV" class="text-xs text-accent hover:underline">See all</a>
        </div>
        <div class="scroll-row">
          ${CHANNELS.filter(c => c.category === 'Classic TV').map(channelCard).join('')}
        </div>
      </section>

      <!-- Movies -->
      <section>
        <div class="flex items-center justify-between mb-3">
          <div class="section-label mb-0">Movies</div>
          <a href="#/guide?cat=Movies" class="text-xs text-accent hover:underline">See all</a>
        </div>
        <div class="scroll-row">
          ${CHANNELS.filter(c => c.category === 'Movies').map(channelCard).join('')}
        </div>
      </section>

      <!-- Local CTA -->
      <section>
        <div class="rounded-xl p-5 flex flex-col gap-3"
             style="background:rgba(4,170,109,0.08);border:1px solid rgba(4,170,109,0.2)">
          <div class="flex items-center gap-2">
            <img src="/free-tv/svg/local.svg" width="20" height="20" alt="" class="opacity-70"
                 style="filter:invert(52%) sepia(97%) saturate(400%) hue-rotate(115deg) brightness(95%)" />
            <span class="text-sm font-semibold text-white/90">Free Local Channels Near You</span>
          </div>
          <p class="text-xs text-white/50 leading-relaxed">
            With a $35 antenna you can get ABC, CBS, NBC, FOX, PBS and 20–60+ free channels over the air.
            ${zip
              ? `Showing results for <strong class="text-white/70">${zip}</strong>.`
              : 'Enter your ZIP to see what\'s available at your address.'}
          </p>
          <a href="#/local"
             class="self-start px-4 py-2 rounded-lg text-sm font-semibold transition hover:opacity-90"
             style="background:#04AA6D;color:#000">
            ${zip ? 'View Local Channels' : 'Find My Channels'}
          </a>
        </div>
      </section>

    </div>
  `;

  // bind clicks
  el.querySelectorAll('[data-ch]').forEach(btn => {
    btn.addEventListener('click', () => {
      const ch = CHANNELS.find(c => c.id === btn.dataset.ch);
      if (ch) openWatch(ch);
    });
  });
}

function heroCard(ch) {
  return `
    <div class="hero-card flex-shrink-0 w-64 h-36" data-ch="${ch.id}" role="button" tabindex="0"
         aria-label="Watch ${ch.name}">
      <div class="w-full h-full flex items-center justify-center"
           style="background:linear-gradient(135deg,#1c1c1f,#242428)">
        ${logoEl(ch, 48)}
      </div>
      <div class="hero-gradient"></div>
      <div class="absolute bottom-0 left-0 right-0 p-3 flex items-end justify-between">
        <div>
          <div class="live-badge mb-1">Live</div>
          <div class="text-sm font-semibold text-white leading-tight">${ch.name}</div>
          <div class="text-xs text-white/50 mt-0.5 line-clamp-1">${ch.description}</div>
        </div>
        <div class="shrink-0 ml-2 w-8 h-8 rounded-full flex items-center justify-center"
             style="background:rgba(4,170,109,0.9)">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="#000"><path d="M8 5v14l11-7z"/></svg>
        </div>
      </div>
    </div>
  `;
}

function channelCard(ch) {
  return `
    <div class="ch-card" data-ch="${ch.id}" role="button" tabindex="0" aria-label="Watch ${ch.name}">
      <div class="ch-thumb flex items-center justify-center" style="background:#1c1c1f">
        ${logoEl(ch, 40)}
      </div>
      <div class="p-2">
        <div class="text-xs font-semibold text-white/80 truncate">${ch.name}</div>
        <div class="live-badge mt-1">Live</div>
      </div>
    </div>
  `;
}

export function logoEl(ch, size = 32) {
  if (ch.logo) {
    return `<img src="${ch.logo}" width="${size}" height="${size}" alt="${ch.name}"
                 class="object-contain" style="max-width:${size*1.5}px;filter:brightness(0) invert(1)" />`;
  }
  return `<span class="font-bold text-white/60" style="font-size:${Math.max(10, size * 0.3)}px">
            ${ch.logoText || ch.name}
          </span>`;
}
