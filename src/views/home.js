import { bgUrl } from '../assets.js';
import { S, save } from '../store.js';
import { PRAYERS, CITIES, METHODS } from '../data.js';
import { timesFor, nextPrayer, prevPrayerTime, fmtTime, fmtDur, hijri, gregorian, isRamadan, hijriNum } from '../prayer.js';
import { ic } from '../icons.js';
import { logoSVG } from '../logo.js';
import { patternSVG } from '../splash.js';
import { $, $$, go, sheet, toast, esc } from '../ui.js';
import { getPosition, scheduleAdhan, vibrate } from '../native.js';
import { reverseGeocode, ipLocate, searchPlaces, searchOffline, methodFor, deviceTz } from '../geo.js';
import { khatmaToday } from './khatma.js';
import { resumeCard } from './quran.js';
import { LANGS, lang, setLang } from '../i18n.js';

export function renderHome(root) {
  const k = khatmaToday();
  const ram = isRamadan();
  root.innerHTML = `
  <section class="hero ${ram ? 'ramadan' : ''}" ${ram ? `style="background-image:linear-gradient(180deg,rgba(5,12,30,.25),rgba(5,12,30,.78)),url(${bgUrl('bg1.jpg')})"` : ''}>
    <div class="hero-bg">${ram ? '' : patternSVG('hp', 0.13)}</div>
    ${ram ? `<div class="lanterns">${lanternSVG(0)}${lanternSVG(1)}${lanternSVG(2)}</div>` : ''}
    <div class="hero-top">
      <div class="brand">${logoSVG({ id: 'hl' })}<div><b>مِشْكَاة</b><small id="hijri">${hijri()}</small></div></div>
      <button class="pill" id="locBtn">${ic('pin', 16)}<span>${esc(S.loc?.name || 'حدّد موقعك')}</span></button>
    </div>
    <div class="hero-main">
      <div class="ring-wrap">
        <svg class="ring" viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" class="ring-bg"/><circle cx="60" cy="60" r="52" class="ring-fg" id="ringFg" pathLength="100"/></svg>
        <div class="ring-in">
          <small>الصلاة القادمة</small>
          <b id="npName">—</b>
          <span id="npTime">--:--</span>
        </div>
      </div>
      <div class="countdown"><small>متبقٍّ</small><b id="npCount">--:--:--</b></div>
    </div>
    <div class="date-line">${gregorian()}</div>
  </section>

  ${ram ? `<section class="card ram-card"><div class="ram-t"><b>رمضان كريم 🌙</b>${hijriNum().m === 9 ? `<small>اليوم ${hijriNum().d} من رمضان</small>` : ""}</div>
    <div class="ram-c"><small id="ramL">الإفطار بعد</small><b id="ramC">--:--:--</b></div>
    <div class="ram-row"><span>الإمساك <b id="ramI">--:--</b></span><span>الإفطار <b id="ramF">--:--</b></span></div></section>` : ''}
  <section class="card prayers-card">
    <div id="plist" class="plist"></div>
  </section>

  <section class="grid-tiles">
    <a class="tile" href="#/quran"><span class="ti">${ic('book', 26)}</span><b>المصحف</b><small>حفص وورش</small></a>
    <a class="tile" href="#/khatma"><span class="ti">${ic('khatma', 26)}</span><b>ختمتي</b><small>${k ? `اليوم ${k.dayNo}/${k.days}` : 'ابدأ ختمة'}</small></a>
    <a class="tile" href="#/athkar"><span class="ti">${ic('beads', 26)}</span><b>الأذكار</b><small>الصباح والمساء</small></a>
    <a class="tile" href="#/qibla"><span class="ti">${ic('qibla', 26)}</span><b>القبلة</b><small>البوصلة</small></a>
    <a class="tile" href="#/mosques"><span class="ti">${ic('mosque', 26)}</span><b>المساجد</b><small>${S.myMosque ? esc(S.myMosque.name).slice(0, 18) : 'القريبة منك'}</small></a>
    <a class="tile" href="#/tv"><span class="ti">${ic('tv', 26)}</span><b>شاشة المسجد</b><small>للتلفاز</small></a>
  </section>

  ${S.myMosque ? `<a class="card wird alt mm-home" href="#/mosques"><div><small>مسجدي</small><b>${esc(S.myMosque.name)}</b><small id="mmNext"></small></div><span class="go">${ic('fwd')}</span></a>` : ''}
  ${k ? `<a class="card wird" href="#/read/${S.khatma.riwaya}/${k.from}">
    <div><small>وردك اليوم</small><b>من صفحة ${k.from} إلى ${k.to}</b><div class="bar"><i style="width:${k.progress}%"></i></div><small>${k.progress}% من الختمة</small></div>
    <span class="go">${ic('fwd')}</span></a>` : ''}
  ${resumeCard()}
  <div class="foot-space"></div>`;

  $('#locBtn', root).onclick = () => locationSheet();

  const plist = $('#plist', root);
  const draw = () => {
    const now = new Date();
    const t = timesFor(now);
    if (!t) { plist.innerHTML = `<button class="btn gold block" id="setLoc">${ic('pin')} حدّد موقعك لعرض المواقيت</button>`; $('#setLoc', root).onclick = locationSheet; return; }
    const np = nextPrayer(now);
    plist.innerHTML = PRAYERS.map((p) => `
      <div class="prow ${np.key === p.key ? 'next' : ''} ${t[p.key] < now && np.key !== p.key ? 'past' : ''}">
        <span class="pn">${p.ar}</span><span class="pt">${fmtTime(t[p.key])}</span>
        <button class="bellb ${S.notify[p.key] ? 'on' : ''}" data-k="${p.key}" aria-label="تنبيه">${ic(S.notify[p.key] ? 'bell' : 'belloff', 18)}</button>
      </div>`).join('');
  };
  plist.addEventListener('click', (e) => {
    const b = e.target.closest('.bellb'); if (!b) return;
    S.notify[b.dataset.k] = !S.notify[b.dataset.k]; save(); vibrate(); draw(); scheduleAdhan();
    toast(S.notify[b.dataset.k] ? 'تم تفعيل التنبيه' : 'تم إيقاف التنبيه');
  });
  draw();

  const tick = () => {
    const now = new Date();
    const np = nextPrayer(now);
    if (!np) return;
    $('#npName', root).textContent = np.ar;
    $('#npTime', root).textContent = fmtTime(np.time);
    $('#npCount', root).textContent = fmtDur(np.time - now);
    const prev = prevPrayerTime(now);
    const pct = Math.min(100, Math.max(0, ((now - prev) / (np.time - prev)) * 100));
    $('#ringFg', root).style.strokeDasharray = `${pct} 100`;
    if (ram) {
      const t = timesFor(now);
      const imsak = new Date(t.fajr.getTime() - 10 * 6e4);
      $('#ramI', root).textContent = fmtTime(imsak); $('#ramF', root).textContent = fmtTime(t.maghrib);
      let label, target;
      if (now < imsak) { label = 'الإمساك بعد'; target = imsak; }
      else if (now < t.maghrib) { label = 'الإفطار بعد'; target = t.maghrib; }
      else { const tm = timesFor(new Date(now.getTime() + 864e5)); label = 'السحور – الإمساك بعد'; target = new Date(tm.fajr.getTime() - 10 * 6e4); }
      $('#ramL', root).textContent = label; $('#ramC', root).textContent = fmtDur(target - now);
    }
    const mn = $('#mmNext', root);
    if (mn && np.key !== 'sunrise') { const iq = new Date(np.time.getTime() + (S.mosque.iqama[np.key] || 0) * 6e4); mn.textContent = `إقامة ${np.ar}: ${fmtTime(iq)}`; }
    if (now.getSeconds() === 0) draw();
  };
  tick();
  const iv = setInterval(tick, 1000);
  return () => clearInterval(iv);
}

export function locationSheet(onDone) {
  const html = `${S.loc ? `<div class="cur-loc">${ic('pin', 18)}<div><b>${esc(S.loc.name)}</b><small>${esc([S.loc.region, S.loc.near ? 'قرب ' + S.loc.near : ''].filter(Boolean).join(' · '))}</small><small class="ltr">${S.loc.lat}, ${S.loc.lng}</small></div></div>` : ''}
    <button class="btn gold block" id="gps">${ic('pin')} تحديد موقعي بدقة (GPS)</button>
    <button class="btn block" id="ipb">${ic('tv', 18)} تحديد تلقائي عبر الإنترنت (للتلفاز)</button>
    <div class="or">أو ابحث عن مدينتك أو بلديتك أو قريتك (أو الرمز البريدي)</div>
    <div class="search">${ic('search', 18)}<input id="cq" placeholder="مثال: Créteil، 93200، وهران…" autocomplete="off"></div>
    <div class="city-list" id="cl"></div>`;
  sheet('الموقع', html, (w, close) => {
    const cl = $('#cl', w);
    let results = [];
    const apply = (loc, method, msg) => {
      S.loc = loc; S.method = method; S.onboarded = true; save();
      close(); scheduleAdhan(); toast(msg || `${loc.name} – ${METHODS[method].ar}`); onDone?.();
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    };
    const draw = () => {
      cl.innerHTML = results.map((c, i) => `<button class="city" data-i="${i}"><b>${esc(c.name)}</b><small>${esc(c.sub || '')}</small></button>`).join('')
        || '<p class="muted center">لا توجد نتائج</p>';
    };
    const local = (q = '') => CITIES.filter((c) => !q || c[0].includes(q) || c[1].includes(q)).map((c) => ({ name: c[0], sub: c[1], lat: c[2], lng: c[3], method: c[4], tz: undefined }));
    results = local(); draw();
    let tm = null, seq = 0;
    let status = '';
    const merge = (base, extra) => {
      const out = [...base];
      for (const r of extra) if (!out.some((x) => Math.abs(x.lat - r.lat) < 0.03 && Math.abs(x.lng - r.lng) < 0.03)) out.push(r);
      return out;
    };
    $('#cq', w).oninput = (e) => {
      const q = e.target.value.trim();
      results = local(q); status = ''; draw();
      clearTimeout(tm);
      if (q.length < 2) return;
      const my = ++seq;
      tm = setTimeout(async () => {
        // 1) بحث فوري بدون إنترنت
        try { const off = await searchOffline(q); if (my !== seq) return; results = merge(results, off); draw(); } catch {}
        // 2) بحث على الإنترنت (يضيف الأحياء والرمز البريدي)
        cl.insertAdjacentHTML('beforeend', '<p class="muted center srch">جارٍ البحث على الإنترنت…</p>');
        try {
          const r = await searchPlaces(q);
          if (my !== seq) return;
          results = merge(r, results); draw();
        } catch { if (my === seq) { draw(); if (!results.length) cl.innerHTML = '<p class="muted center">لا توجد نتائج دون إنترنت – جرّب الاسم بالحروف اللاتينية</p>'; } }
      }, 300);
    };
    cl.onclick = (e) => {
      const b = e.target.closest('.city'); if (!b) return;
      const c = results[+b.dataset.i];
      apply({ lat: c.lat, lng: c.lng, name: c.name, region: c.sub, tz: c.tz }, c.method || methodFor(c.cc));
    };
    $('#gps', w).onclick = async () => {
      const btn = $('#gps', w); btn.textContent = 'جارٍ تحديد موقعك بدقة…';
      try {
        const p = await getPosition();
        const lat = +p.lat.toFixed(5), lng = +p.lng.toFixed(5);
        const g = await reverseGeocode(lat, lng);
        let method;
        if (g?.cc) method = methodFor(g.cc);
        else { let best = CITIES[0], bd = 1e9; for (const c of CITIES) { const d = (c[2] - lat) ** 2 + (c[3] - lng) ** 2; if (d < bd) { bd = d; best = c; } } method = best[4]; }
        apply({ lat, lng, name: g?.name || 'موقعي الحالي', region: g?.region, near: g?.near, country: g?.country, tz: deviceTz(), auto: 'gps' }, method, `📍 ${g?.name || 'تم تحديد موقعك'}${g?.region ? '، ' + g.region : ''}`);
      } catch { toast('تعذّر GPS – جرّب التحديد عبر الإنترنت أو ابحث عن مدينتك'); btn.innerHTML = `${ic('pin')} حاول مرة أخرى`; }
    };
    $('#ipb', w).onclick = async () => {
      const btn = $('#ipb', w); btn.textContent = 'جارٍ التحديد…';
      try {
        const g = await ipLocate();
        apply({ lat: +g.lat.toFixed(4), lng: +g.lng.toFixed(4), name: g.name || 'موقعي', country: g.country, tz: deviceTz(), auto: 'ip' }, methodFor(g.cc), `📍 ${g.name}${g.country ? '، ' + g.country : ''}`);
      } catch { toast('تعذّر التحديد – تحقق من الإنترنت أو ابحث عن مدينتك'); btn.innerHTML = `${ic('tv', 18)} حاول مرة أخرى`; }
    };
  });
}

export function onboarding() {
  if (location.hash.startsWith('#/tv') && S.loc) return;
  const html = `<div class="welcome">${logoSVG({ id: 'wl' })}
    <h2>مرحباً بك في مِشْكَاة</h2>
    <p>مصحف كامل بروايتي حفص وورش، ومواقيت صلاة دقيقة، وأذكار، وشاشة للمسجد على التلفاز.</p>
    <p class="muted">لنبدأ بتحديد موقعك لحساب مواقيت الصلاة.</p>
    <button class="btn gold block" id="startLoc">تحديد الموقع</button></div>`;
  sheet('أهلاً وسهلاً', html, (w, close) => { $('#startLoc', w).onclick = () => { close(); setTimeout(() => locationSheet(), 320); }; });
}

function lanternSVG(i) {
  const h = [70, 110, 85][i];
  return `<svg class="lantern l${i}" viewBox="0 0 40 ${h + 60}" xmlns="http://www.w3.org/2000/svg">
    <line x1="20" y1="0" x2="20" y2="${h}" stroke="#d4af5a" stroke-width="1.2"/>
    <g transform="translate(0 ${h})"><path d="M14 0h12l3 6H11z" fill="#d4af5a"/>
    <path d="M11 6h18l4 14-4 16H11L7 20z" fill="rgba(255,214,120,.35)" stroke="#d4af5a" stroke-width="1.6"/>
    <path d="M20 6v30M9 20h22" stroke="#d4af5a" stroke-width=".8" opacity=".7"/>
    <circle cx="20" cy="21" r="5" fill="#ffe7a3"><animate attributeName="opacity" values="1;.6;1" dur="${2 + i * .7}s" repeatCount="indefinite"/></circle>
    <path d="M13 36h14l-3 6h-8z" fill="#d4af5a"/></g></svg>`;
}

// عند فتح التطبيق: تحديث الموقع تلقائياً إذا تنقّل المستخدم (مسافر) – بدون إزعاج
export async function refreshLocation() {
  if (!S.loc?.auto) return;
  try {
    const p = S.loc.auto === 'gps' ? await getPosition() : await ipLocate();
    const dKm = Math.hypot((p.lat - S.loc.lat) * 111, (p.lng - S.loc.lng) * 111 * Math.cos(p.lat * Math.PI / 180));
    if (dKm < 1.5) return;
    const g = S.loc.auto === 'gps' ? await reverseGeocode(p.lat, p.lng) : p;
    S.loc = { ...S.loc, lat: +p.lat.toFixed(5), lng: +p.lng.toFixed(5), name: g?.name || S.loc.name, region: g?.region, near: g?.near, country: g?.country, tz: deviceTz() };
    if (g?.cc) S.method = methodFor(g.cc);
    save(); scheduleAdhan(); toast(`📍 تم تحديث موقعك: ${S.loc.name}`);
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  } catch {}
}

// اختيار اللغة (عند أول تشغيل، ومن الإعدادات) – يعمل بالريموت على التلفاز
export function languageSheet(onDone) {
  const cur = S.lang || ((navigator.language || 'ar').slice(0, 2) === 'fr' ? 'fr' : (navigator.language || '').startsWith('en') ? 'en' : 'ar');
  const sub = { ar: 'Arabe · Arabic', fr: 'Français · French', en: 'Anglais · English' };
  const html = `<div class="lang-grid">${LANGS.map(([k, n]) => `<button class="lang-btn ${k === cur ? 'on' : ''}" data-l="${k}" lang="ar"><span>${n}</span><small>${sub[k]}</small></button>`).join('')}</div>`;
  sheet('<span lang="ar">اللغة · Langue · Language</span>', html, (w, close) => {
    setTimeout(() => w.querySelector(`[data-l="${cur}"]`)?.focus(), 80);
    w.querySelector('.lang-grid').onclick = (e) => {
      const b = e.target.closest('.lang-btn'); if (!b) return;
      setLang(b.dataset.l); close();
      window.dispatchEvent(new HashChangeEvent('hashchange'));
      setTimeout(() => onDone?.(), 350);
    };
  });
}
