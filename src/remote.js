// التنقّل بالريموت (التلفاز) ولوحة المفاتيح: أسهم · OK · رجوع
import { App } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type=hidden]), select, textarea, [tabindex]:not([tabindex="-1"])';
const BACK_KEYS = ['Escape', 'Backspace', 'GoBack', 'BrowserBack'];
const ARROWS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
let viewHandler = null;

export const setKeyHandler = (fn) => { viewHandler = fn; };
export const isRemote = () => document.documentElement.classList.contains('remote');
const enableRemote = () => document.documentElement.classList.add('remote');

const visible = (el) => {
  if (!el.isConnected) return false;
  const r = el.getBoundingClientRect();
  if (r.width < 2 || r.height < 2) return false;
  const st = getComputedStyle(el);
  return st.visibility !== 'hidden' && st.display !== 'none' && el.closest('[hidden]') === null && +st.opacity !== 0;
};

function scope() {
  const sh = document.querySelector('.sheet-wrap.open .sheet');
  if (sh) return sh;
  const rd = document.querySelector('.reader.chrome');
  if (rd) return rd;
  return document.getElementById('app');
}
const candidates = (sc) => [...sc.querySelectorAll(FOCUSABLE)].filter((el) => visible(el) && !(sc.classList.contains('reader') && !el.closest('.rd-top, .rd-bottom')));
const inBar = (el) => !!el.closest('.tabbar');

// أفضل عنصر في الاتجاه المطلوب (حزمة ضوئية + مسافة)
function best(from, els, dx, dy) {
  const a = from.getBoundingClientRect();
  let win = null, ws = Infinity;
  for (const el of els) {
    if (el === from || el.contains(from) || from.contains(el)) continue;
    const b = el.getBoundingClientRect();
    let gap, perp, overlap;
    if (dx) {
      gap = dx > 0 ? b.left - a.right : a.left - b.right;
      if ((dx > 0 ? b.left + b.width / 2 <= a.left + a.width / 2 + 1 : b.left + b.width / 2 >= a.left + a.width / 2 - 1)) continue;
      overlap = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 4;
      perp = Math.abs((a.top + a.bottom) / 2 - (b.top + b.bottom) / 2);
    } else {
      gap = dy > 0 ? b.top - a.bottom : a.top - b.bottom;
      if ((dy > 0 ? b.top + b.height / 2 <= a.top + a.height / 2 + 1 : b.top + b.height / 2 >= a.top + a.height / 2 - 1)) continue;
      overlap = Math.min(a.right, b.right) - Math.max(a.left, b.left) > 4;
      perp = Math.abs((a.left + a.right) / 2 - (b.left + b.right) / 2);
    }
    const s = Math.max(gap, -20) + perp * (overlap ? 0.35 : 2.5) + (overlap ? 0 : 60);
    if (s < ws) { ws = s; win = el; }
  }
  return win;
}

export function focusEl(el) {
  if (!el) return;
  el.focus({ preventScroll: true });
  const r = el.getBoundingClientRect();
  const sc = el.closest('.sheet-body');
  if (sc) el.scrollIntoView({ block: 'nearest' });
  else if (r.top < 70 || r.bottom > innerHeight - 90) el.scrollIntoView({ block: 'center' });
}

// أول عنصر منطقي عند فتح شاشة جديدة
const PRIORITY = ['[data-autofocus]', '.lang-btn.on', '.bg-sw.on', '.paper-sw.on', '.city', '.sheet .btn.gold', '.rc-main', '.tile', '.srow', '.ath-card', '.dhikr', '.t-btn', '.day.cur', '.li', '.mrow .btn', '.btn.gold', '.btn', '.tab.on'];
export function autoFocus(root = scope()) {
  if (!isRemote() || !root) return;
  if (root.id === 'app' && (document.querySelector('.tv') || document.querySelector('.reader:not(.chrome)'))) { document.activeElement?.blur?.(); return; }
  for (const s of PRIORITY) {
    const el = [...root.querySelectorAll(s)].find(visible);
    if (el) { focusEl(el); return; }
  }
  focusEl(candidates(root)[0]);
}

export function handleBack() {
  const sh = document.querySelector('.sheet-wrap.open');
  if (sh) { sh.querySelector('[data-close]')?.click(); return; }
  const ev = new CustomEvent('mishkat:back', { cancelable: true });
  if (!window.dispatchEvent(ev)) return;
  const h = location.hash || '#/home';
  if (h === '#/home' || h === '#/' || h === '') { if (Capacitor.isNativePlatform()) App.exitApp(); return; }
  if (history.length > 1) history.back(); else location.hash = '#/home';
}

function onKey(e) {
  const k = e.key;
  const isArrow = !!ARROWS[k];
  if (isArrow || k === 'Enter') enableRemote();
  if (viewHandler && !document.querySelector('.sheet-wrap.open') && viewHandler(e) === true) { e.preventDefault(); e.stopPropagation(); return; }
  const a = document.activeElement;
  const typing = a && (a.tagName === 'TEXTAREA' || (a.tagName === 'INPUT' && !['checkbox', 'radio', 'range', 'button', 'submit'].includes(a.type)));
  if (BACK_KEYS.includes(k)) {
    if (k === 'Backspace' && typing && a.value) return; // مسح حرف
    e.preventDefault(); e.stopPropagation(); handleBack(); return;
  }
  if (isArrow) {
    const [dx, dy] = ARROWS[k];
    if (typing && dx && a.value) return; // تحريك المؤشر داخل النص
    if (a && a.type === 'range' && dx) return;
    e.preventDefault(); e.stopPropagation();
    const sc = scope();
    const els = candidates(sc);
    if (!a || a === document.body || !sc.contains(a) || !visible(a)) { autoFocus(sc); return; }
    // شريط التبويب الثابت أسفل الشاشة: لا نذهب إليه إلا بعد نهاية المحتوى
    let nx = best(a, inBar(a) ? els : els.filter((el) => !inBar(el)), dx, dy);
    if (!nx && !inBar(a) && dy > 0) {
      const box = document.scrollingElement; const before = box.scrollTop;
      box.scrollBy({ top: 260 });
      if (box.scrollTop !== before) { const more = best(a, candidates(sc).filter((el) => !inBar(el)), dx, dy); if (more) { focusEl(more); return; } return; }
      nx = best(a, els.filter(inBar), dx, dy);
    }
    if (inBar(a) && dy < 0) { const vis = els.filter((el) => !inBar(el) && el.getBoundingClientRect().bottom < innerHeight - 70); nx = vis.length ? best(a, vis, dx, dy) || vis[vis.length - 1] : nx; }
    if (nx) focusEl(nx);
    else if (dy) { // لا يوجد عنصر: مرّر الصفحة قليلاً
      const box = a.closest('.sheet-body') || document.scrollingElement;
      box.scrollBy({ top: dy * 220 });
    }
    return;
  }
  if ((k === 'Enter' || k === ' ') && a && a !== document.body) {
    const native = a.tagName === 'A' || a.tagName === 'BUTTON' || a.tagName === 'SELECT' || a.tagName === 'TEXTAREA' || (a.tagName === 'INPUT' && a.type !== 'checkbox');
    if (a.tagName === 'INPUT' && a.type === 'checkbox') { e.preventDefault(); a.click(); return; }
    if (!native) { e.preventDefault(); const cb = a.matches('label') && a.querySelector('input[type=checkbox]'); if (cb) { cb.click(); } else a.click(); }
  }
}

export function initRemote() {
  document.addEventListener('keydown', onKey, true);
  if (Capacitor.isNativePlatform()) App.addListener('backButton', () => handleBack());
  // عند فتح نافذة: ضع التركيز على أول اختيار مفيد
  let opener = null;
  new MutationObserver((muts) => {
    for (const m of muts) {
      for (const n of m.addedNodes) if (n.nodeType === 1 && n.classList?.contains('sheet-wrap')) { opener = document.activeElement; setTimeout(() => autoFocus(n.querySelector('.sheet')), 120); }
      for (const n of m.removedNodes) if (n.nodeType === 1 && n.classList?.contains('sheet-wrap') && isRemote()) { if (opener && opener.isConnected && visible(opener)) focusEl(opener); else autoFocus(); opener = null; }
    }
  }).observe(document.body, { childList: true });
}
