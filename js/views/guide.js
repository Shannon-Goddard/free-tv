import { CHANNELS, CATEGORIES } from '../channels.js';
import { openWatch } from '../app.js';
import { logoEl } from './home.js';

export function renderGuide(el) {
  const params = new URLSearchParams(location.hash.split('?')[1] || '');
  let activeCat = params.get('cat') || 'All';
  if (!CATEGORIES.includes(activeCat)) activeCat = 'All';

  function filtered() {
    return activeCat === 'All' ? CHANNELS : CHANNELS.filter(c => c.category === activeCat);
  }

  function chips() {
    return CATEGORIES.map(cat => `
      <button class="${cat === activeCat ? 'chip-active' : 'chip'}" data-cat="${cat}">${cat}</button>
    `).join('');
  }

  function grid(channels) {
    if (!channels.length) return `<p class="text-sm text-white/40 py-8 text-center">No channels in this category.</p>`;
    return `
      <div class="grid gap-3" style="grid-template-columns:repeat(auto-fill,minmax(9rem,1fr))">
        ${channels.map(ch => `
          <div class="ch-card" data-ch="${ch.id}" role="button" tabindex="0" aria-label="Watch ${ch.name}">
            <div class="ch-thumb flex items-center justify-center" style="background:#1c1c1f;height:5.5rem">
              ${logoEl(ch, 40)}
            </div>
            <div class="p-2.5">
              <div class="text-xs font-semibold text-white/85 truncate">${ch.name}</div>
              <div class="text-[10px] text-white/35 mt-0.5 truncate">${ch.category}</div>
              <div class="live-badge mt-1.5">Live</div>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  el.innerHTML = `
    <div class="px-4 py-5 flex flex-col gap-5">
      <div>
        <h1 class="text-base font-semibold text-white/90 mb-3">TV Guide</h1>
        <div class="scroll-row" id="cat-chips">${chips()}</div>
      </div>
      <div id="ch-grid">${grid(filtered())}</div>
    </div>
  `;

  el.querySelector('#cat-chips').addEventListener('click', e => {
    const btn = e.target.closest('[data-cat]');
    if (!btn) return;
    activeCat = btn.dataset.cat;
    el.querySelector('#cat-chips').innerHTML = chips();
    el.querySelector('#ch-grid').innerHTML = grid(filtered());
    bindCards();
  });

  function bindCards() {
    el.querySelectorAll('[data-ch]').forEach(btn => {
      btn.addEventListener('click', () => {
        const ch = CHANNELS.find(c => c.id === btn.dataset.ch);
        if (ch) openWatch(ch);
      });
    });
  }
  bindCards();
}
