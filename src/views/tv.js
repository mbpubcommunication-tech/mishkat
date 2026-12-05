import { bgUrl } from '../assets.js';
import { S } from '../store.js';
import { PRAYERS, TV_MESSAGES, ATHKAR } from '../data.js';
import { timesFor, fmtTime, hijri, gregorian, tzParts, isRamadan, hijriNum } from '../prayer.js';
import { logoSVG } from '../logo.js';
import { patternSVG } from '../splash.js';
import { ic } from '../icons.js';
import { $, $$, go, esc, sheet, toast } from '../ui.js';
import { save } from '../store.js';
import { onboarding } from './home.js';

let actx = null;
function chime(times = 3) {
  if (!S.mosque.adhanSound) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const notes = [659.25, 783.99, 987.77];
    for (let i = 0; i < times; i++) {
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = 'sine'; o.frequency.value = notes[i % 3];
      const t = actx.currentTime + i * 0.55;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.35, t + 0.05); g.gain.exponentialRampToValueAtTime(0.001, t + 1.4);
      o.connect(g).connect(actx.destination); o.start(t); o.stop(t + 1.5);
    }
  } catch {}
}

export function renderTV(root) {
  if (!S.loc) { setTimeout(onboarding, 300); }
  const m = S.mosque;
  const ram = isRamadan();
  const after = ATHKAR.find((a) => a.id === 'prayer').items.filter((x) => x.x && x.x.length < 260);
  const msgs = [...m.announcements.map((x) => ({ x, ann: true })), ...TV_MESSAGES];
  root.innerHTML = `<div class="tv" id="tv">
    <div class="tv-bg" id="tvBg"></div><div class="tv-shade"></div>
    <header class="tv-head">
      <div class="tv-brand">${logoSVG({ id: 'tvl' })}<div><b>${esc(m.name)}</b><small id="tvLoc">${esc(S.loc?.name || '')}</small></div></div>
      ${ram ? `<div class="tv-ram">🌙 رمضان كريم${hijriNum().m === 9 ? `<small>اليوم ${hijriNum().d} من رمضان</small>` : ""}</div>` : ''}
      <div class="tv-dates"><b id="tvG"></b><small id="tvH"></small></div>
      <div class="tv-tools"><button class="tv-exit" id="tvBgBtn" aria-label="الخلفية">${ic('layers', 20)}<span>الخلفية</span></button><button class="tv-exit" id="tvExit" aria-label="الرئيسية">${ic('home', 20)}<span>الرئيسية</span></button></div>
    </header>
    <section class="tv-mid">
      <div class="tv-clock"><b id="tvClock">--:--</b><span id="tvSec">--</span></div>
      <div class="tv-next" id="tvNext"></div>
      <div class="tv-msg" id="tvMsg"></div>
    </section>
    <section class="tv-prayers" id="tvP"></section>
    <div class="tv-ticker"><div class="tk" id="tk">${[...m.announcements, 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ', 'اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ'].map((x) => `<span>${esc(x)}</span><b>✦</b>`).join('')}</div></div>
    <div class="tv-overlay" id="tvO"></div>
  </div>`;

  applyTvBg(root);
  let msgI = 0, lastState = '', lastMin = -1;
  const showMsg = () => {
    const it = msgs[msgI++ % msgs.length];
    const el = $('#tvMsg', root);
    el.classList.remove('in'); void el.offsetWidth;
    el.innerHTML = `${it.ann ? '<em>إعلان</em>' : ''}<p>${esc(it.x)}</p>${it.src ? `<small>${esc(it.src)}</small>` : ''}`;
    el.classList.add('in');
  };
  showMsg();
  const msgIv = setInterval(showMsg, 15000);

  const drawPrayers = (now, t) => {
    const isFri = tzParts(now).wd === 5;
    const nextKey = (() => { for (const p of PRAYERS) if (t[p.key] > now) return p.key; return 'fajr'; })();
    $('#tvP', root).innerHTML = PRAYERS.map((p) => {
      const isJ = isFri && p.key === 'dhuhr';
      const iq = p.key === 'sunrise' ? null : iqamaTime(p.key, t, now);
      return `<div class="tvp ${p.key === nextKey ? 'next' : ''} ${p.key === 'sunrise' ? 'sun' : ''}">
        <span class="n">${isJ ? 'الجمعة' : p.ar}${ram && p.key === 'maghrib' ? ' <em class="rb">الإفطار</em>' : ''}</span>
        <b class="t">${fmtTime(t[p.key])}</b>
        ${iq ? `<small class="iq">الإقامة <b>${fmtTime(iq)}</b></small>` : '<small class="iq">&nbsp;</small>'}
        ${ram && p.key === 'fajr' ? `<small class="iq imsak">الإمساك <b>${fmtTime(new Date(t.fajr.getTime() - 10 * 6e4))}</b></small>` : ''}
      </div>`;
    }).join('');
  };

  const iqamaTime = (key, t, now) => {
    if (key === 'dhuhr' && tzParts(now).wd === 5 && m.jumua) {
      const [h, mm] = m.jumua.split(':').map(Number); const d = new Date(t.dhuhr); d.setHours(h, mm, 0, 0);
      return d > t.dhuhr ? d : new Date(t.dhuhr.getTime() + m.iqama.dhuhr * 6e4);
    }
    return new Date(t[key].getTime() + (m.iqama[key] || 0) * 6e4);
  };

  const pad = (n) => String(n).padStart(2, '0');
  const tick = () => {
    const now = new Date();
    const z = tzParts(now);
    const hh = S.clock12 ? ((z.h + 11) % 12) + 1 : z.h;
    $('#tvClock', root).textContent = `${pad(hh)}:${pad(z.mi)}`;
    $('#tvSec', root).textContent = pad(z.s);
    const t = timesFor(now);
    if (!t) return;
    if (z.mi !== lastMin) {
      lastMin = z.mi;
      $('#tvG', root).textContent = gregorian(now);
      $('#tvH', root).textContent = hijri(now);
      drawPrayers(now, t);
    }
    // حالة الصلاة
    let state = 'idle', info = null;
    for (const p of PRAYERS) {
      if (p.key === 'sunrise') continue;
      const ad = t[p.key], iq = iqamaTime(p.key, t, now);
      const blackEnd = new Date(iq.getTime() + (m.blackout || 0) * 6e4);
      const athkarEnd = new Date(blackEnd.getTime() + 5 * 6e4);
      if (now >= ad && now < new Date(ad.getTime() + 60e3)) { state = 'adhan'; info = { p, ad, iq }; }
      else if (now >= ad && now < iq) { state = 'wait'; info = { p, ad, iq }; }
      else if (now >= iq && now < blackEnd) { state = 'prayer'; info = { p, iq }; }
      else if (now >= blackEnd && now < athkarEnd) { state = 'after'; info = { p }; }
    }
    // الصلاة القادمة
    let nx = null; for (const p of PRAYERS) if (t[p.key] > now) { nx = p; break; }
    let nt = nx ? t[nx.key] : (() => { const d = new Date(now); d.setDate(d.getDate() + 1); return timesFor(d).fajr; })();
    nx = nx || PRAYERS[0];
    const diff = nt - now, s = Math.floor(diff / 1000);
    $('#tvNext', root).innerHTML = `<span>${nx.key === 'sunrise' ? 'الشروق' : 'أذان ' + (z.wd === 5 && nx.key === 'dhuhr' ? 'الجمعة' : (ram && nx.key === 'maghrib' ? 'المغرب (الإفطار)' : nx.ar))} بعد</span><b>${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}</b>`;

    const O = $('#tvO', root);
    const key = state + (info?.p?.key || '');
    if (state === 'wait') {
      const r = Math.max(0, Math.floor((info.iq - now) / 1000));
      if (lastState !== key) O.innerHTML = `<div class="ov ov-wait">${logoSVG({ id: 'ovl' })}<h2>إقامة صلاة ${info.p.ar}</h2><div class="big" id="ovc"></div><p class="dua">اللَّهُمَّ رَبَّ هَذِهِ الدَّعْوَةِ التَّامَّةِ، وَالصَّلَاةِ الْقَائِمَةِ، آتِ مُحَمَّدًا الْوَسِيلَةَ وَالْفَضِيلَةَ، وَابْعَثْهُ مَقَامًا مَحْمُودًا الَّذِي وَعَدْتَهُ</p></div>`;
      $('#ovc', root).textContent = `${pad(Math.floor(r / 60))}:${pad(r % 60)}`;
      if (r === 30) chime(2);
    } else if (lastState !== key) {
      if (state === 'adhan') { O.innerHTML = `<div class="ov ov-adhan">${logoSVG({ id: 'ovl' })}<small>حان الآن موعد</small><h1>أذان ${info.p.ar}</h1><p>اللهُ أكبر، اللهُ أكبر</p></div>`; chime(3); }
      else if (state === 'prayer') { O.innerHTML = `<div class="ov ov-prayer"><h2>الصلاة قائمة</h2><p>استووا واعتدلوا، وسدّوا الفُرَج</p><p class="sm">يُرجى إغلاق الهواتف</p></div>`; chime(1); }
      else if (state === 'after') { O.innerHTML = `<div class="ov ov-after"><h3>أذكار بعد الصلاة</h3><div class="ath" id="ovath"></div></div>`; let i = 0; const sh = () => { const el = $('#ovath', root); if (!el) return; const it = after[i++ % after.length]; el.innerHTML = `<p>${it.x}</p>${it.n > 1 ? `<small>${it.n} مرة</small>` : ''}`; el.classList.remove('in'); void el.offsetWidth; el.classList.add('in'); }; sh(); O._iv && clearInterval(O._iv); O._iv = setInterval(sh, 12000); }
      else { O.innerHTML = ''; O._iv && clearInterval(O._iv); }
    }
    O.className = 'tv-overlay ' + (state === 'idle' ? '' : 'on ' + state);
    lastState = key;
  };
  tick();
  const iv = setInterval(tick, 1000);

  const exit = () => go('#/home');
  $('#tvExit', root).onclick = exit;
  $('#tvBgBtn', root).onclick = () => bgPicker(() => applyTvBg(root));
  const onKey = (e) => {
    if (document.querySelector('.sheet-wrap')) return;
    const a = document.activeElement, b1 = $('#tvBgBtn', root), b2 = $('#tvExit', root);
    if (e.key === 'Escape' || e.key === 'Backspace' || e.key === 'GoBack') { e.preventDefault(); exit(); return; }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { (a === b1 ? b2 : b1).focus(); e.preventDefault(); return; }
    if ((e.key === 'Enter' || e.key === 'ArrowUp' || e.key === 'ArrowDown') && a !== b1 && a !== b2) { b1.focus(); e.preventDefault(); }
  };
  document.addEventListener('keydown', onKey);
  // ملء الشاشة على المتصفح
  const fs = () => { document.documentElement.requestFullscreen?.().catch(() => {}); };
  root.addEventListener('dblclick', fs);
  return () => { clearInterval(iv); clearInterval(msgIv); document.removeEventListener('keydown', onKey); const O = $('#tvO', root); O?._iv && clearInterval(O._iv); };
}

export const BGS = [
  ['auto', 'تلقائي', 'الزخرفة، وصورة رمضان في شهر رمضان'],
  ['pattern', 'زخرفة إسلامية', ''],
  ['bg1', 'ليالي رمضان', ''],
  ['bg2', 'مسجد تحت القمر', ''],
  ['bg3', 'مسجد الصحراء', ''],
  ['bg4', 'مسجد التلّة', ''],
];
export function currentBg() {
  const v = S.tvBg || 'auto';
  if (v === 'auto') return isRamadan() ? 'bg1' : 'pattern';
  return v;
}
export function applyTvBg(root) {
  const el = root.querySelector('#tvBg'); if (!el) return;
  const v = currentBg();
  root.querySelector('.tv')?.classList.toggle('has-img', v !== 'pattern');
  if (v === 'pattern') { el.style.backgroundImage = ''; el.innerHTML = patternSVG('tvp', 0.1); }
  else { el.innerHTML = ''; el.style.backgroundImage = `url(${bgUrl(v + '.jpg')})`; }
}
export function bgPicker(onDone) {
  const html = `<div class="bg-grid">${BGS.map(([k, n, d]) => `<button class="bg-sw ${ (S.tvBg || 'auto') === k ? 'on' : ''}" data-k="${k}">
    <span class="bg-th ${k}" ${k.startsWith('bg') ? `style="background-image:url(${bgUrl(k + '-thumb.jpg')})"` : ''}>${k === 'auto' ? '🌙' : ''}</span><b>${n}</b>${d ? `<small>${d}</small>` : ''}</button>`).join('')}</div>`;
  sheet('خلفية الشاشة', html, (w, close) => {
    w.querySelector('.bg-grid').onclick = (e) => {
      const b = e.target.closest('.bg-sw'); if (!b) return;
      S.tvBg = b.dataset.k; save(); close(); onDone?.(); toast('تم تغيير الخلفية');
    };
  });
}
