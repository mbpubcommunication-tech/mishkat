import { S, save } from '../store.js';
import { RIWAYAT, TOTAL_PAGES } from '../quran.js';
import { ic } from '../icons.js';
import { $, $$, go, header, sheet, toast } from '../ui.js';
import { scheduleAdhan, vibrate } from '../native.js';

const dayStart = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };

function rangeFor(days, i) {
  const from = Math.round((i * TOTAL_PAGES) / days) + 1;
  const to = Math.round(((i + 1) * TOTAL_PAGES) / days);
  return { from, to };
}

export function khatmaToday() {
  const k = S.khatma; if (!k) return null;
  const idx = Math.floor((dayStart(new Date()) - dayStart(k.start)) / 864e5);
  // اليوم الحالي = أول يوم غير منجز (لا يتجاوز الأيام المتاحة)
  let i = 0; while (i < k.days && k.done.includes(i)) i++;
  if (i >= k.days) return { dayNo: k.days, days: k.days, from: TOTAL_PAGES, to: TOTAL_PAGES, progress: 100, finished: true, done: true };
  const r = rangeFor(k.days, i);
  return { dayNo: i + 1, idx: i, days: k.days, ...r, progress: Math.round((k.done.length / k.days) * 100), late: Math.max(0, idx - i), done: false };
}
export function markTodayDone() {
  const t = khatmaToday(); if (!t || t.finished) return;
  S.khatma.done.push(t.idx); save();
}

export function renderKhatma(root) {
  const k = S.khatma;
  if (!k) return setup(root);
  const t = khatmaToday();
  const ring = 2 * Math.PI * 54;
  root.innerHTML = `${header('ختمتي', { back: false, actions: `<button class="icon-btn" id="kset">${ic('settings')}</button>` })}
  <section class="card k-hero">
    <svg viewBox="0 0 130 130" class="k-ring"><circle cx="65" cy="65" r="54" class="ring-bg"/><circle cx="65" cy="65" r="54" class="ring-fg" style="stroke-dasharray:${(t.progress / 100) * ring} ${ring}"/></svg>
    <div class="k-in"><b>${t.progress}%</b><small>${k.done.length} من ${k.days} يوماً</small></div>
  </section>
  ${t.finished ? `<section class="card center"><h2 class="gold-t">ختمت القرآن الكريم 🎉</h2><p>اللهم ارحمني بالقرآن، واجعله لي إماماً ونوراً وهدى ورحمة.</p><button class="btn gold block" id="newK">ابدأ ختمة جديدة</button></section>` : `
  <section class="card today">
    <small>ورد اليوم ${t.dayNo}</small>
    <b>من صفحة ${t.from} إلى صفحة ${t.to}</b>
    <span class="muted">${t.to - t.from + 1} صفحات · ${RIWAYAT[k.riwaya]}${t.late ? ` · متأخر ${t.late} يوم` : ''}</span>
    <div class="row-btns"><a class="btn gold" href="#/read/${k.riwaya}/${t.from}">${ic('book', 18)} ابدأ القراءة</a><button class="btn" id="doneB">${ic('check', 18)} تمّ</button></div>
  </section>`}
  <h3 class="sec-t">أيام الختمة</h3>
  <div class="days">${Array.from({ length: k.days }, (_, i) => { const r = rangeFor(k.days, i); const d = k.done.includes(i); return `<button class="day ${d ? 'done' : ''} ${t.idx === i ? 'cur' : ''}" data-i="${i}"><b>${i + 1}</b><small>${r.from}–${r.to}</small></button>`; }).join('')}</div>
  <div class="foot-space"></div>`;
  $('#doneB', root)?.addEventListener('click', () => { markTodayDone(); vibrate(); toast('تقبّل الله منك'); renderKhatma(root); });
  $('#newK', root)?.addEventListener('click', () => { S.khatma = null; save(); renderKhatma(root); });
  $('.days', root).onclick = (e) => {
    const b = e.target.closest('.day'); if (!b) return;
    const i = +b.dataset.i; const r = rangeFor(k.days, i);
    sheet(`اليوم ${i + 1}`, `<p class="center">من صفحة ${r.from} إلى صفحة ${r.to}</p><div class="row-btns"><a class="btn gold" href="#/read/${k.riwaya}/${r.from}" data-close>${ic('book', 18)} قراءة</a><button class="btn" id="tg">${k.done.includes(i) ? 'إلغاء الإنجاز' : 'تحديد كمقروء'}</button></div>`, (w, close) => {
      $('#tg', w).onclick = () => { const j = k.done.indexOf(i); j >= 0 ? k.done.splice(j, 1) : k.done.push(i); save(); close(); renderKhatma(root); };
    });
  };
  $('#kset', root).onclick = () => {
    sheet('إعدادات الختمة', `<label class="field"><span>تذكير يومي</span><input type="time" id="rem" value="${k.remind || ''}"></label>
      <button class="btn block" id="saveRem">حفظ التذكير</button><button class="btn danger block" id="delK">حذف الختمة والبدء من جديد</button>`, (w, close) => {
      $('#saveRem', w).onclick = () => { k.remind = $('#rem', w).value; save(); scheduleAdhan(); toast('تم حفظ التذكير'); close(); };
      $('#delK', w).onclick = () => { S.khatma = null; save(); close(); renderKhatma(root); };
    });
  };
}

function setup(root) {
  let days = 30, riwaya = S.riwaya;
  root.innerHTML = `${header('ختمة جديدة', { back: false })}
  <section class="card center k-intro">${ic('khatma', 48)}<h2>اختم القرآن في المدة التي تريد</h2><p class="muted">نقسّم لك المصحف (604 صفحات) على أيام متساوية، ونذكّرك بوردك كل يوم.</p></section>
  <h3 class="sec-t">المدة</h3>
  <div class="chips" id="dch">${[7, 10, 15, 20, 30, 60, 90].map((d) => `<button class="chip ${d === 30 ? 'on' : ''}" data-d="${d}">${d} يوماً</button>`).join('')}</div>
  <label class="field"><span>أو عدد أيام مخصص</span><input type="number" id="cd" min="1" max="365" placeholder="مثال: 45"></label>
  <h3 class="sec-t">الرواية</h3>
  <div class="seg" id="krw">${Object.entries(RIWAYAT).map(([k, v]) => `<button data-r="${k}" class="${riwaya === k ? 'on' : ''}">${v}</button>`).join('')}</div>
  <label class="field"><span>وقت التذكير اليومي</span><input type="time" id="rt" value="20:00"></label>
  <div class="card summary" id="sum"></div>
  <button class="btn gold block big" id="startK">${ic('check')} ابدأ الختمة</button><div class="foot-space"></div>`;
  const sum = () => { $('#sum', root).innerHTML = `<b>${Math.ceil(TOTAL_PAGES / days)}</b> صفحة تقريباً كل يوم · <b>${days}</b> يوماً`; };
  sum();
  $('#dch', root).onclick = (e) => { const b = e.target.closest('.chip'); if (!b) return; days = +b.dataset.d; $$('#dch .chip', root).forEach((x) => x.classList.toggle('on', x === b)); $('#cd', root).value = ''; sum(); };
  $('#cd', root).oninput = (e) => { const v = Math.min(365, Math.max(1, +e.target.value || 30)); days = v; $$('#dch .chip', root).forEach((x) => x.classList.remove('on')); sum(); };
  $('#krw', root).onclick = (e) => { const b = e.target.closest('button'); if (!b) return; riwaya = b.dataset.r; $$('#krw button', root).forEach((x) => x.classList.toggle('on', x === b)); };
  $('#startK', root).onclick = () => {
    S.khatma = { riwaya, days, start: Date.now(), done: [], remind: $('#rt', root).value };
    save(); scheduleAdhan(); toast('بسم الله، بدأت ختمتك'); renderKhatma(root);
  };
}
