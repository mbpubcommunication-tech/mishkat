import '@fontsource/readex-pro/400.css';
import '@fontsource/readex-pro/500.css';
import '@fontsource/readex-pro/600.css';
import '@fontsource/readex-pro/700.css';
import '@fontsource/aref-ruqaa/700.css';
import '@fontsource/amiri/400.css';
import '@fontsource/amiri/700.css';
import './styles.css';

import { S, save } from './store.js';
import { isRamadan } from './prayer.js';
import { refreshLocation } from './views/home.js';
import { $, go } from './ui.js';
import { initRemote, setKeyHandler, autoFocus } from './remote.js';
import { ic } from './icons.js';
import { playSplash } from './splash.js';
import { initNative, isTV, scheduleAdhan, keepAwake } from './native.js';
import { renderHome, onboarding } from './views/home.js';
import { renderQuranIndex, renderReader } from './views/quran.js';
import { renderKhatma } from './views/khatma.js';
import { renderAthkarList, renderAthkar } from './views/athkar.js';
import { renderQibla, renderTasbih, renderMore } from './views/tools.js';
import { renderSettings } from './views/settings.js';
import { renderTV } from './views/tv.js';
import { renderMosques } from './views/mosques.js';
import { checkUpdate } from './update.js';
import { startI18n } from './i18n.js';
import { languageSheet } from './views/home.js';

const app = $('#app');
let cleanup = null;

function applyTheme() {
  const dark = S.theme === 'dark' || (S.theme === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.documentElement.classList.toggle('ramadan', isRamadan());
}
window.addEventListener('mishkat:theme', applyTheme);

const TABS = [
  ['home', 'الرئيسية', '#/home'],
  ['book', 'المصحف', '#/quran'],
  ['khatma', 'الختمة', '#/khatma'],
  ['beads', 'الأذكار', '#/athkar'],
  ['more', 'المزيد', '#/more'],
];
function tabbar(active) {
  return `<nav class="tabbar">${TABS.map(([i, t, h]) => `<a href="${h}" class="tab ${active === h ? 'on' : ''}">${ic(i, 23)}<span>${t}</span></a>`).join('')}</nav>`;
}

async function route() {
  if (cleanup) { try { cleanup(); } catch {} cleanup = null; }
  setKeyHandler(null);
  const h = location.hash || '#/home';
  const parts = h.replace(/^#\//, '').split('/');
  const view = parts[0] || 'home';
  document.body.dataset.view = view;
  keepAwake(view === 'tv' || view === 'read');
  const withTabs = ['home', 'quran', 'khatma', 'athkar', 'more'].includes(view);
  app.innerHTML = `<main class="view view-${view}"></main>${withTabs ? tabbar('#/' + view) : ''}`;
  const root = app.querySelector('main');
  root.addEventListener('click', (e) => { if (e.target.closest('[data-back]')) history.length > 1 ? history.back() : go('#/home'); });
  switch (view) {
    case 'quran': cleanup = await renderQuranIndex(root); break;
    case 'read': cleanup = await renderReader(root, parts[1], +parts[2]); break;
    case 'khatma': cleanup = renderKhatma(root); break;
    case 'athkar': cleanup = parts[1] ? await renderAthkar(root, parts[1]) : renderAthkarList(root); break;
    case 'qibla': cleanup = renderQibla(root); break;
    case 'tasbih': cleanup = renderTasbih(root); break;
    case 'more': cleanup = renderMore(root); break;
    case 'mosques': cleanup = renderMosques(root); break;
    case 'settings': cleanup = renderSettings(root); break;
    case 'tv': cleanup = renderTV(root); break;
    default: cleanup = renderHome(root);
  }
  root.scrollTop = 0; window.scrollTo(0, 0);
  setTimeout(() => autoFocus(), 200);
}

async function boot() {
  applyTheme();
  matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', applyTheme);
  startI18n();
  initRemote();
  initNative();
  const tv = isTV();
  if (tv) document.documentElement.classList.add('is-tv', 'remote');
  if (tv && !S.onboarded) { S.mosque.tvOnStart = true; save(); }
  if ((S.mosque.tvOnStart) && !location.hash) location.replace('#/tv');
  window.addEventListener('hashchange', route);
  await playSplash();
  await route();
  if (!S.lang) languageSheet(() => { if (!S.onboarded || !S.loc) onboarding(); });
  else if (!S.onboarded || !S.loc) onboarding();
  scheduleAdhan();
  refreshLocation();
  setTimeout(() => checkUpdate(), 4000);
  if ('serviceWorker' in navigator && location.protocol === 'https:' && !window.Capacitor?.isNativePlatform?.()) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
}
boot();
