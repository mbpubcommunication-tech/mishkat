import { S, save } from '../store.js';
import { loadQuran, juzOfPage, surasOfPage, RIWAYAT, TOTAL_PAGES } from '../quran.js';
import { RECITERS } from '../data.js';
import { ic } from '../icons.js';
import { $, $$, go, header, sheet, toast, esc } from '../ui.js';
import { vibrate, shareText } from '../native.js';
import { setKeyHandler, focusEl } from '../remote.js';
import { khatmaToday, markTodayDone } from './khatma.js';

const BASMALA = {
  hafs: 'بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ',
  warsh: 'بِسْمِ اِ۬للَّهِ اِ۬لرَّحْمَٰنِ اِ۬لرَّحِيمِ',
};
const JUZ_NAMES = ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع', 'الثامن', 'التاسع', 'العاشر', 'الحادي عشر', 'الثاني عشر', 'الثالث عشر', 'الرابع عشر', 'الخامس عشر', 'السادس عشر', 'السابع عشر', 'الثامن عشر', 'التاسع عشر', 'العشرون', 'الحادي والعشرون', 'الثاني والعشرون', 'الثالث والعشرون', 'الرابع والعشرون', 'الخامس والعشرون', 'السادس والعشرون', 'السابع والعشرون', 'الثامن والعشرون', 'التاسع والعشرون', 'الثلاثون'];
const MAKKI = new Set([1, 6, 7, 10, 11, 12, 14, 15, 16, 17, 18, 19, 20, 21, 23, 25, 26, 27, 28, 29, 30, 31, 32, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 50, 51, 52, 53, 54, 56, 67, 68, 69, 70, 71, 72, 73, 74, 75, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97, 100, 101, 102, 103, 104, 105, 106, 107, 108, 109, 111, 112, 113, 114]);
const clean = (n) => n.replace(/[ً-ْٰ]/g, '').trim();

export async function renderQuranIndex(root) {
  let tab = 'suras';
  root.innerHTML = `${header('المصحف الشريف', { back: false })}
    ${resumeCard()}
    <div class="seg" id="rw">${Object.entries(RIWAYAT).map(([k, v]) => `<button data-r="${k}" class="${S.riwaya === k ? 'on' : ''}">${v}</button>`).join('')}</div>
    <div class="tabs" id="tabs"><button data-t="suras" class="on">السور</button><button data-t="juz">الأجزاء</button><button data-t="marks">العلامات</button></div>
    <div class="search" id="sbox">${ic('search', 18)}<input id="sq" placeholder="ابحث عن سورة…"></div>
    <div id="ql" class="qlist"><div class="loader"></div></div><div class="foot-space"></div>`;
  let q = await loadQuran(S.riwaya);
  const ql = $('#ql', root);
  const draw = () => {
    const f = clean($('#sq', root).value || '');
    $('#sbox', root).style.display = tab === 'suras' ? '' : 'none';
    if (tab === 'suras') {
      ql.innerHTML = q.suras.map((s, i) => [s, i]).filter(([s]) => !f || clean(s[0]).includes(f)).map(([s, i]) => `
        <a class="srow" href="#/read/${S.riwaya}/${s[1]}">
          <span class="snum"><svg viewBox="0 0 40 40"><path d="M20 2l5 7.5 8.8-1.3-1.3 8.8L40 20l-7.5 5 1.3 8.8-8.8-1.3L20 40l-5-7.5-8.8 1.3 1.3-8.8L0 20l7.5-5L6.2 6.2 15 7.5z"/></svg><b>${i + 1}</b></span>
          <span class="sname"><b>سورة ${s[0]}</b><small>${MAKKI.has(i + 1) ? 'مكية' : 'مدنية'} · ${s[2]} آية</small></span>
          <span class="spage">${s[1]}</span></a>`).join('');
    } else if (tab === 'juz') {
      ql.innerHTML = q.juz.map((p, i) => `<a class="srow" href="#/read/${S.riwaya}/${p}"><span class="snum juz"><b>${i + 1}</b></span><span class="sname"><b>الجزء ${JUZ_NAMES[i]}</b><small>يبدأ من سورة ${q.suras[surasOfPage(q, p)[0] - 1][0]}</small></span><span class="spage">${p}</span></a>`).join('');
    } else {
      const bm = S.bookmarks.filter((b) => b.riwaya === S.riwaya);
      ql.innerHTML = bm.length ? bm.map((b) => `<a class="srow" href="#/read/${b.riwaya}/${b.page}"><span class="snum juz">${ic('bookmark', 18)}</span><span class="sname"><b>صفحة ${b.page}</b><small>سورة ${q.suras[surasOfPage(q, b.page)[0] - 1][0]} · ${new Date(b.t).toLocaleDateString('ar-u-nu-latn')}</small></span><span class="spage">${b.page}</span></a>`).join('')
        : `<div class="empty">${ic('bookmark', 40)}<p>لا توجد علامات بعد.<br>أثناء القراءة اضغط على أيقونة العلامة لحفظ الصفحة.</p></div>`;
    }
  };
  draw();
  $('#sq', root).oninput = draw;
  $('#tabs', root).onclick = (e) => { const b = e.target.closest('button'); if (!b) return; tab = b.dataset.t; $$('#tabs button', root).forEach((x) => x.classList.toggle('on', x === b)); draw(); };
  $('#rw', root).onclick = async (e) => {
    const b = e.target.closest('button'); if (!b) return;
    S.riwaya = b.dataset.r; save();
    $$('#rw button', root).forEach((x) => x.classList.toggle('on', x === b));
    ql.innerHTML = '<div class="loader"></div>';
    q = await loadQuran(S.riwaya); draw();
  };
}

// ——— القارئ ———
let audio = null;
export async function renderReader(root, riwaya = 'hafs', page = 1) {
  if (!RIWAYAT[riwaya]) riwaya = 'hafs';
  page = Math.min(TOTAL_PAGES, Math.max(1, page || 1));
  root.innerHTML = `<div dir="rtl" class="reader paper-${S.paper || 'cream'}" id="rd">
    <div class="rd-top"><button class="icon-btn" data-back>${ic('back')}</button><div class="rd-title"><b id="rdSura"></b><small id="rdJuz"></small></div><button class="icon-btn" id="bmBtn">${ic('bookmark')}</button></div>
    <div class="page-wrap" id="pw"><div class="page" id="pg"><div class="frame"><div class="pg-head"><span id="phS"></span><span id="phJ"></span></div><div class="pg-text" id="pt"></div><div class="pg-num" id="pn"></div></div></div></div>
    <div class="rd-bottom">
      <div class="player" id="player" hidden><button class="icon-btn" id="plStop">${ic('stop', 18)}</button><span id="plName"></span><button class="icon-btn" id="plToggle">${ic('pause', 18)}</button></div>
      <div class="rd-ctrl">
        <button class="icon-btn" id="nextB" aria-label="الصفحة التالية">${ic('fwd')}</button>
        <input type="range" id="slider" min="1" max="${TOTAL_PAGES}" dir="rtl">
        <button class="icon-btn" id="prevB" aria-label="الصفحة السابقة">${ic('back')}</button>
      </div>
      <div class="rd-tools">
        <button id="playB">${ic('play', 20)}<span>استماع</span></button>
        <button id="rwB">${ic('layers', 20)}<span>${riwaya === 'warsh' ? 'ورش' : 'حفص'}</span></button>
        <button id="paperB">${ic('text', 20)}<span>المظهر</span></button>
        <button id="indexB">${ic('book', 20)}<span>الفهرس</span></button>
      </div>
    </div></div>`;
  const rd = $('#rd', root), pt = $('#pt', root);
  const q = await loadQuran(riwaya);

  const render = (anim) => {
    const ayat = q.pages[page - 1];
    let html = '';
    for (const [s, n, t] of ayat) {
      if (n === 1) {
        html += `<div class="sura-head"><span>سورة ${q.suras[s - 1][0]}</span></div>`;
        if (s !== 9 && !(riwaya === 'hafs' && s === 1)) html += `<div class="basmala">${BASMALA[riwaya]}</div>`;
      }
      const mk = S.mark && S.mark.riwaya === riwaya && S.mark.s === s && S.mark.n === n;
      html += `<span class="aya${mk ? ' marked' : ''}" data-s="${s}" data-n="${n}">${mk ? '<i class="ribbon" aria-label="موضع التوقف"></i>' : ''}${t} </span>`;
    }
    pt.className = `pg-text q-${riwaya} ${page <= 2 ? 'opening' : ''}`;
    pt.innerHTML = html;
    const suras = surasOfPage(q, page).map((s) => q.suras[s - 1][0]);
    const juz = juzOfPage(q, page);
    $('#phS', root).textContent = 'سورة ' + suras[suras.length - 1];
    $('#phJ', root).textContent = 'الجزء ' + JUZ_NAMES[juz - 1];
    $('#rdSura', root).textContent = 'سورة ' + suras.join(' · ');
    $('#rdJuz', root).textContent = `الجزء ${juz} · صفحة ${page}`;
    $('#pn', root).textContent = page;
    $('#slider', root).value = page;
    $('#bmBtn', root).classList.toggle('on', S.bookmarks.some((b) => b.riwaya === riwaya && b.page === page));
    fit();
    if (anim) { const pg = $('#pg', root); pg.classList.remove('flip-l', 'flip-r'); void pg.offsetWidth; pg.classList.add(anim); }
    S.lastRead = { riwaya, page }; save();
    const mEl = pt.querySelector('.aya.marked'); if (mEl && !anim) { mEl.classList.add('flash'); setTimeout(() => mEl.classList.remove('flash'), 2600); }
    history.replaceState(null, '', `#/read/${riwaya}/${page}`);
    const k = khatmaToday();
    if (k && S.khatma.riwaya === riwaya && page === k.to && !k.done) {
      setTimeout(() => sheet('أحسنت! 🌙', `<p class="center">وصلت إلى نهاية وردك اليوم (صفحة ${k.to}).</p><button class="btn gold block" id="kd">${ic('check')} تسجيل الورد كمقروء</button>`, (w, close) => { $('#kd', w).onclick = () => { markTodayDone(); close(); toast('تقبّل الله منك'); }; }), 600);
    }
  };

  // ملاءمة حجم الخط مع الصفحة
  const fit = () => {
    const box = pt; const avail = box.clientHeight;
    let lo = 12, hi = Math.min(46, window.innerWidth / 13 + (window.innerWidth > 900 ? 8 : 0));
    if (page <= 2) hi = Math.min(hi * 1.15, 50);
    for (let i = 0; i < 9; i++) {
      const mid = (lo + hi) / 2;
      box.style.fontSize = mid + 'px';
      if (box.scrollHeight <= avail + 1) lo = mid; else hi = mid;
    }
    box.style.fontSize = lo + 'px';
  };
  const ro = new ResizeObserver(() => fit());
  ro.observe($('#pw', root));

  const goPage = (p) => {
    if (p < 1 || p > TOTAL_PAGES || p === page) return;
    const dir = p > page ? 'flip-l' : 'flip-r';
    page = p; render(dir); vibrate();
  };
  render();
  if (!S.tipMark) { S.tipMark = 1; save(); setTimeout(() => toast('💡 اضغط على أي آية ثم «توقفت هنا» لحفظ موضعك'), 1200); }

  // اللمس: السحب يميناً = الصفحة التالية (اتجاه المصحف)
  let sx = 0, sy = 0, st = 0;
  const pw = $('#pw', root);
  pw.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; st = Date.now(); }, { passive: true });
  pw.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) goPage(page + (dx > 0 ? 1 : -1));
    else if (Math.abs(dx) < 10 && Math.abs(dy) < 10 && Date.now() - st < 300 && !e.target.closest('.aya')) rd.classList.toggle('chrome');
  });
  pw.addEventListener('click', (e) => {
    const a = e.target.closest('.aya');
    if (a) { ayaMenu(a); return; }
    if (!('ontouchstart' in window)) rd.classList.toggle('chrome');
  });
  // الريموت: يسار/يمين = تقليب الصفحات، OK أو أعلى/أسفل = إظهار الأدوات، رجوع = إخفاء الأدوات ثم الخروج
  setKeyHandler((e) => {
    if (rd.classList.contains('chrome')) return false;
    if (e.key === 'ArrowLeft' || e.key === 'PageDown') { goPage(page + 1); return true; }
    if (e.key === 'ArrowRight' || e.key === 'PageUp') { goPage(page - 1); return true; }
    if (e.key === 'Enter' || e.key === 'ArrowUp' || e.key === 'ArrowDown') { rd.classList.add('chrome'); setTimeout(() => focusEl($('#playB', root)), 50); return true; }
    return false;
  });
  const onBack = (ev) => { if (rd.classList.contains('chrome')) { ev.preventDefault(); rd.classList.remove('chrome'); document.activeElement?.blur?.(); } };
  window.addEventListener('mishkat:back', onBack);

  $('#nextB', root).onclick = () => goPage(page + 1);
  $('#prevB', root).onclick = () => goPage(page - 1);
  $('#slider', root).onchange = (e) => goPage(+e.target.value);
  $('#indexB', root).onclick = () => go('#/quran');
  $('#bmBtn', root).onclick = () => {
    const i = S.bookmarks.findIndex((b) => b.riwaya === riwaya && b.page === page);
    if (i >= 0) { S.bookmarks.splice(i, 1); toast('أزيلت العلامة'); } else { S.bookmarks.unshift({ riwaya, page, t: Date.now() }); toast('حُفظت الصفحة في العلامات'); }
    save(); $('#bmBtn', root).classList.toggle('on', i < 0); vibrate();
  };
  $('#rwB', root).onclick = () => { const r = riwaya === 'hafs' ? 'warsh' : 'hafs'; S.riwaya = r; save(); go(`#/read/${r}/${page}`); toast('رواية ' + RIWAYAT[r]); };
  $('#paperB', root).onclick = () => {
    sheet('مظهر الصفحة', `<div class="papers">${[['cream', 'كريمي'], ['white', 'أبيض'], ['green', 'أخضر هادئ'], ['night', 'ليلي']].map(([k, n]) => `<button class="paper-sw p-${k} ${(S.paper || 'cream') === k ? 'on' : ''}" data-p="${k}"><i></i>${n}</button>`).join('')}</div>`, (w, close) => {
      $('.papers', w).onclick = (e) => { const b = e.target.closest('button'); if (!b) return; S.paper = b.dataset.p; save(); rd.className = rd.className.replace(/paper-\w+/, 'paper-' + S.paper); close(); };
    });
  };

  // الصوت
  const player = $('#player', root);
  const startAudio = (sura) => {
    const list = RECITERS[riwaya]; const r = list[S.reciter[riwaya] || 0] || list[0];
    audio?.pause();
    audio = new Audio(r.url + String(sura).padStart(3, '0') + '.mp3');
    audio.play().catch(() => toast('تعذّر تشغيل الصوت – تحقق من الاتصال بالإنترنت'));
    player.hidden = false;
    $('#plName', root).textContent = `سورة ${q.suras[sura - 1][0]} – ${r.name}`;
    $('#plToggle', root).innerHTML = ic('pause', 18);
    audio.onended = () => { if (sura < 114) startAudio(sura + 1); };
  };
  if (audio && !audio.paused) { player.hidden = false; $('#plName', root).textContent = 'جارٍ التشغيل'; }
  $('#playB', root).onclick = () => {
    const suras = surasOfPage(q, page);
    const list = RECITERS[riwaya];
    sheet('الاستماع', `<p class="muted">اختر القارئ (رواية ${RIWAYAT[riwaya]})</p><div class="rlist">${list.map((r, i) => `<button class="city ${i === (S.reciter[riwaya] || 0) ? 'on' : ''}" data-i="${i}"><b>${r.name}</b>${i === (S.reciter[riwaya] || 0) ? ic('check', 18) : ''}</button>`).join('')}</div>
      <div class="row-btns">${suras.map((s) => `<button class="btn gold" data-s="${s}">${ic('play', 18)} سورة ${q.suras[s - 1][0]}</button>`).join('')}</div>`, (w, close) => {
      w.addEventListener('click', (e) => {
        const r = e.target.closest('.city'); if (r) { S.reciter[riwaya] = +r.dataset.i; save(); $$('.city', w).forEach((x) => { x.classList.toggle('on', x === r); }); return; }
        const b = e.target.closest('[data-s]'); if (b) { startAudio(+b.dataset.s); close(); }
      });
    });
  };
  $('#plToggle', root).onclick = () => { if (!audio) return; if (audio.paused) { audio.play(); $('#plToggle', root).innerHTML = ic('pause', 18); } else { audio.pause(); $('#plToggle', root).innerHTML = ic('play', 18); } };
  $('#plStop', root).onclick = () => { audio?.pause(); audio = null; player.hidden = true; };

  function ayaMenu(a) {
    $$('.aya.sel', root).forEach((x) => x.classList.remove('sel'));
    a.classList.add('sel');
    const s = +a.dataset.s, n = +a.dataset.n;
    const txt = a.textContent.replace(/[٠-٩ ]+\s*$/, '').trim();
    sheet(`سورة ${q.suras[s - 1][0]} – الآية ${n}`, `<div class="aya-prev q-${riwaya}">${esc(a.textContent)}</div>
      <button class="btn gold block" id="mk">${ic('bookmark', 18)} ${S.mark && S.mark.riwaya === riwaya && S.mark.s === s && S.mark.n === n ? 'هذا هو موضع توقفك ✓' : 'توقفت هنا – احفظ هذه الآية'}</button>
      <div class="row-btns"><button class="btn" id="cp">نسخ</button><button class="btn" id="sh">${ic('share', 18)} مشاركة</button><button class="btn" id="ls">${ic('play', 18)} استماع للسورة</button></div>`, (w, close) => {
      const full = `﴿${txt}﴾ [${clean(q.suras[s - 1][0])}: ${n}]`;
      $('#cp', w).onclick = async () => { try { await navigator.clipboard.writeText(full); toast('تم النسخ'); } catch { toast('تعذّر النسخ'); } close(); };
      $('#sh', w).onclick = async () => { await shareText(full); close(); };
      $('#ls', w).onclick = () => { startAudio(s); close(); };
      $('#mk', w).onclick = () => {
        S.mark = { riwaya, page, s, n, sura: q.suras[s - 1][0], t: Date.now() }; save(); vibrate(); close();
        toast(`🔖 حُفظ موضعك: سورة ${clean(q.suras[s - 1][0])}، الآية ${n}`); render();
      };
      const obs = new MutationObserver(() => { if (!document.body.contains(w)) { a.classList.remove('sel'); obs.disconnect(); } });
      obs.observe(document.body, { childList: true });
    });
  }

  return () => { window.removeEventListener('mishkat:back', onBack); ro.disconnect(); };
}

export function resumeCard() {
  const m = S.mark, l = S.lastRead;
  if (!m && !l) return '';
  const rw = (r) => (r === 'warsh' ? 'ورش' : 'حفص');
  if (m) {
    const extra = l && (l.riwaya !== m.riwaya || l.page !== m.page) ? `<a class="rc-sub" href="#/read/${l.riwaya}/${l.page}">أو آخر صفحة فتحتها: ${l.page} (${rw(l.riwaya)})</a>` : '';
    return `<section class="card resume"><a href="#/read/${m.riwaya}/${m.page}" class="rc-main"><span class="rc-ic">${ic('bookmark', 24)}</span>
      <div><small>تابع من حيث توقفت</small><b>سورة ${m.sura}</b><span>الآية ${m.n} · صفحة ${m.page} · ${rw(m.riwaya)}</span></div><span class="go">${ic('fwd')}</span></a>${extra}</section>`;
  }
  return `<section class="card resume"><a href="#/read/${l.riwaya}/${l.page}" class="rc-main"><span class="rc-ic">${ic('book', 24)}</span>
    <div><small>متابعة القراءة</small><b>صفحة ${l.page}</b><span>${rw(l.riwaya)} · اضغط على آية لتحفظ موضعك بدقة</span></div><span class="go">${ic('fwd')}</span></a></section>`;
}
