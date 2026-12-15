import { renderHome }   from './views/home.js';
import { renderGuide }  from './views/guide.js';
import { renderLocal }  from './views/local.js';
import { renderSearch } from './views/search.js';

const app = document.getElementById('app');

const ROUTES = {
  '/':       renderHome,
  '/guide':  renderGuide,
  '/local':  renderLocal,
  '/search': renderSearch,
};

function route() {
  const hash = location.hash.replace('#', '') || '/';
  const path = hash.split('?')[0];
  const fn = ROUTES[path] || renderHome;
  app.innerHTML = '';
  fn(app);
  updateNav(path);
  window.scrollTo(0, 0);
}

function updateNav(path) {
  document.querySelectorAll('.nav-link, .bottom-nav-item').forEach(el => {
    const href = el.getAttribute('href')?.replace('#', '') || '/';
    el.classList.toggle('active', href === path);
  });
}

window.addEventListener('hashchange', route);
window.addEventListener('load', route);

// ── Watch overlay ──────────────────────────────────────
const overlay  = document.getElementById('watch-overlay');
const frame    = document.getElementById('watch-frame');
const titleEl  = document.getElementById('watch-title');
const btnClose = document.getElementById('btn-watch-close');

export function openWatch(channel) {
  if (channel.type === 'link') {
    window.open(channel.url, '_blank', 'noopener');
    return;
  }
  titleEl.textContent = channel.name;
  frame.src = channel.embedUrl || channel.url;
  overlay.classList.remove('hidden');
  overlay.classList.add('flex');
  document.body.style.overflow = 'hidden';
}

btnClose.addEventListener('click', () => {
  overlay.classList.add('hidden');
  overlay.classList.remove('flex');
  frame.src = '';
  document.body.style.overflow = '';
});

// ── Google Cast ────────────────────────────────────────
window['__onGCastApiAvailable'] = (isAvailable) => {
  if (!isAvailable) return;
  cast.framework.CastContext.getInstance().setOptions({
    receiverApplicationId: chrome.cast.media.DEFAULT_MEDIA_RECEIVER_APP_ID,
    autoJoinPolicy: chrome.cast.AutoJoinPolicy.ORIGIN_SCOPED,
  });
  document.getElementById('btn-cast')?.classList.remove('hidden');
};

// ── Service worker ─────────────────────────────────────
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/free-tv/service-worker.js');
}
