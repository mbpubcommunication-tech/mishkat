import { ic } from './icons.js';

export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];
export const go = (h) => { location.hash = h; };
export const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function toast(msg) {
  let t = $('#toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.appendChild(t); }
  t.textContent = msg; t.classList.add('show');
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2200);
}

export function sheet(title, html, onMount) {
  const wrap = document.createElement('div');
  wrap.className = 'sheet-wrap';
  wrap.innerHTML = `<div class="sheet" role="dialog"><div class="sheet-grip"></div><div class="sheet-head"><h3>${title}</h3><button class="icon-btn" data-close>${ic('x')}</button></div><div class="sheet-body">${html}</div></div>`;
  document.body.appendChild(wrap);
  requestAnimationFrame(() => wrap.classList.add('open'));
  const close = () => { wrap.classList.remove('open'); setTimeout(() => wrap.remove(), 300); };
  wrap.addEventListener('click', (e) => { if (e.target === wrap || e.target.closest('[data-close]')) close(); });
  onMount?.(wrap, close);
  setTimeout(() => wrap.querySelector('button, input, select, [tabindex]')?.focus(), 50);
  return close;
}

export function header(title, { back = true, actions = '' } = {}) {
  return `<header class="topbar">${back ? `<button class="icon-btn" data-back aria-label="رجوع">${ic('back')}</button>` : '<span class="w40"></span>'}<h1>${title}</h1><div class="actions">${actions || '<span class="w40"></span>'}</div></header>`;
}

// تنقّل بأزرار ريموت التلفاز (الأسهم)
export function spatialNav() {
  document.addEventListener('keydown', (e) => {
    const dirs = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
    if (!dirs[e.key]) return;
    const a = document.activeElement;
    if (a && (a.tagName === 'INPUT' && a.type !== 'checkbox' && a.type !== 'range' || a.tagName === 'TEXTAREA' || a.tagName === 'SELECT')) return;
    if ((document.body.dataset.view === 'read' || document.body.dataset.view === 'tv') && !document.querySelector('.sheet-wrap.open')) return; // تتحكم فيها الشاشة نفسها
    const scope = $('.sheet-wrap.open .sheet') || $('#app');
    const els = $$('button, a[href], input, select, [tabindex="0"]', scope).filter((el) => el.offsetParent !== null && !el.disabled);
    if (!els.length) return;
    if (!a || !scope.contains(a) || a === document.body) { els[0].focus(); e.preventDefault(); return; }
    const [dx, dy] = dirs[e.key];
    const r = a.getBoundingClientRect(); const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    let best = null, bestD = Infinity;
    for (const el of els) {
      if (el === a) continue;
      const b = el.getBoundingClientRect(); const x = b.left + b.width / 2, y = b.top + b.height / 2;
      const vx = x - cx, vy = y - cy;
      const along = vx * dx + vy * dy; if (along <= 2) continue;
      const across = Math.abs(vx * dy) + Math.abs(vy * dx);
      const d = along + across * 2.2;
      if (d < bestD) { bestD = d; best = el; }
    }
    if (best) { best.focus(); best.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); e.preventDefault(); }
  });
}
