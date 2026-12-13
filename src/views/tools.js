import { APP_VERSION, checkUpdate } from '../update.js';
import { S, save } from '../store.js';
import { TASBIH_PHRASES } from '../data.js';
import { qiblaDir } from '../prayer.js';
import { ic } from '../icons.js';
import { logoSVG } from '../logo.js';
import { $, $$, header, toast, sheet } from '../ui.js';
import { vibrate, shareText, shareMessage } from '../native.js';
import { languageSheet } from './home.js';
import { LANGS, lang } from '../i18n.js';
import { locationSheet } from './home.js';

export function renderQibla(root) {
  const q = qiblaDir();
  root.innerHTML = `${header('اتجاه القبلة')}
  <div class="qibla">
    <p class="muted center">${S.loc ? `من ${S.loc.name}: <b class="gold-t">${q.toFixed(1)}°</b> من الشمال` : 'حدّد موقعك أولاً'}</p>
    <div class="compass" id="cmp">
      <div class="dial" id="dial">
        ${['ش', 'شر', 'ج', 'غ'].map((d, i) => `<span class="cd" style="transform:rotate(${i * 90}deg) translateY(-118px) rotate(${-i * 90}deg)">${['ش', 'ق', 'ج', 'غ'][i]}</span>`).join('')}
        ${Array.from({ length: 72 }, (_, i) => `<i class="tick ${i % 6 === 0 ? 'big' : ''}" style="transform:rotate(${i * 5}deg)"></i>`).join('')}
        <div class="kaaba" style="transform:rotate(${q}deg)"><div class="kline"></div><div class="kicon"><svg viewBox="0 0 24 24"><path d="M4 7l8-3 8 3v11l-8 3-8-3z" fill="#111"/><path d="M4 9.5l8 3 8-3" stroke="#d4af5a" stroke-width="1.6" fill="none"/></svg></div></div>
      </div>
      <div class="needle"></div>
    </div>
    <p class="center" id="qstat">أمسك الهاتف بشكل أفقي وابتعد عن المعادن</p>
    <button class="btn block" id="perm">تفعيل البوصلة</button>
  </div>`;
  const dial = $('#dial', root);
  let last = null;
  const onOri = (e) => {
    let h = null;
    if (typeof e.webkitCompassHeading === 'number') h = e.webkitCompassHeading;
    else if (e.absolute && e.alpha != null) h = 360 - e.alpha;
    else if (e.alpha != null) h = 360 - e.alpha;
    if (h == null) return;
    last = h;
    dial.style.transform = `rotate(${-h}deg)`;
    const diff = Math.abs(((q - h + 540) % 360) - 180);
    $('#cmp', root).classList.toggle('aligned', diff < 4);
    $('#qstat', root).textContent = diff < 4 ? 'أنت في اتجاه القبلة ✓' : `أدر الهاتف ${Math.round(diff)}°`;
    if (diff < 4) vibrate();
  };
  const start = async () => {
    try { if (typeof DeviceOrientationEvent?.requestPermission === 'function') { const r = await DeviceOrientationEvent.requestPermission(); if (r !== 'granted') return; } } catch {}
    window.addEventListener('deviceorientationabsolute', onOri);
    window.addEventListener('deviceorientation', onOri);
    $('#perm', root).hidden = true;
    setTimeout(() => { if (last == null) $('#qstat', root).textContent = 'لا توجد بوصلة في هذا الجهاز – اتجاه القبلة ' + q.toFixed(0) + '° من الشمال'; }, 2500);
  };
  $('#perm', root).onclick = start;
  if (typeof DeviceOrientationEvent?.requestPermission !== 'function') start();
  return () => { window.removeEventListener('deviceorientationabsolute', onOri); window.removeEventListener('deviceorientation', onOri); };
}

export function renderTasbih(root) {
  const T = S.tasbih;
  root.innerHTML = `${header('المسبحة', { actions: `<button class="icon-btn" id="tr">${ic('reset')}</button>` })}
  <div class="tasbih">
    <div class="chips scroll" id="tp">${TASBIH_PHRASES.map((p, i) => `<button class="chip ${T.phrase === i ? 'on' : ''}" data-i="${i}">${p}</button>`).join('')}</div>
    <div class="t-phrase" id="tph">${TASBIH_PHRASES[T.phrase]}</div>
    <button class="t-btn" id="tb" aria-label="سبّح">
      <svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="92" class="ring-bg"/><circle cx="100" cy="100" r="92" class="ring-fg" id="tring" pathLength="100"/></svg>
      <span class="t-count" id="tc">${T.count}</span><small id="tt">من ${T.target}</small>
    </button>
    <div class="chips" id="tg">${[33, 99, 100, 1000].map((n) => `<button class="chip ${T.target === n ? 'on' : ''}" data-n="${n}">${n}</button>`).join('')}</div>
    <p class="muted center">المجموع الكلي: <b id="tot">${T.total}</b></p>
  </div>`;
  const upd = () => {
    $('#tc', root).textContent = T.count; $('#tot', root).textContent = T.total; $('#tt', root).textContent = 'من ' + T.target;
    $('#tring', root).style.strokeDasharray = `${Math.min(100, (T.count / T.target) * 100)} 100`;
  };
  upd();
  $('#tb', root).onclick = () => {
    T.count++; T.total++; vibrate();
    if (T.count >= T.target) { toast('أتممت ' + T.target + ' ✓'); navigator.vibrate?.([60, 40, 60]); T.count = 0; }
    save(); upd();
    const b = $('#tb', root); b.classList.remove('pulse'); void b.offsetWidth; b.classList.add('pulse');
  };
  $('#tp', root).onclick = (e) => { const b = e.target.closest('.chip'); if (!b) return; T.phrase = +b.dataset.i; T.count = 0; save(); $$('#tp .chip', root).forEach((x) => x.classList.toggle('on', x === b)); $('#tph', root).textContent = TASBIH_PHRASES[T.phrase]; upd(); };
  $('#tg', root).onclick = (e) => { const b = e.target.closest('.chip'); if (!b) return; T.target = +b.dataset.n; T.count = 0; save(); $$('#tg .chip', root).forEach((x) => x.classList.toggle('on', x === b)); upd(); };
  $('#tr', root).onclick = () => { T.count = 0; save(); upd(); };
  const onKey = (e) => { if (e.key === 'Enter' || e.key === ' ') { if (document.activeElement?.closest?.('.chips')) return; e.preventDefault(); $('#tb', root).click(); } };
  document.addEventListener('keydown', onKey);
  return () => document.removeEventListener('keydown', onKey);
}

export function renderMore(root) {
  root.innerHTML = `${header('المزيد', { back: false })}
  <div class="more-brand">${logoSVG({ id: 'ml' })}<b>مِشْكَاة</b><small>الإصدار ${APP_VERSION} · إنشاء شريف بوزيد</small><p class="sadaqa">صدقة جارية على روح والدي<br><span>اللهم اغفر له وارحمه</span></p></div>
  <div class="list">
    <a class="li" href="#/mosques">${ic('mosque')}<span>المساجد القريبة ومسجدي</span>${ic('fwd', 18)}</a>
    <a class="li" href="#/qibla">${ic('qibla')}<span>اتجاه القبلة</span>${ic('fwd', 18)}</a>
    <a class="li" href="#/tasbih">${ic('star')}<span>المسبحة الإلكترونية</span>${ic('fwd', 18)}</a>
    <a class="li" href="#/tv">${ic('tv')}<span>شاشة المسجد (التلفاز)</span>${ic('fwd', 18)}</a>
    <button class="li" id="locB">${ic('pin')}<span>الموقع: ${S.loc?.name || 'غير محدد'}</span>${ic('fwd', 18)}</button>
    <a class="li" href="#/settings">${ic('settings')}<span>الإعدادات</span>${ic('fwd', 18)}</a>
    <button class="li" id="langB">${ic('text')}<span>اللغة · Langue · Language</span><small>${LANGS.find((x) => x[0] === lang())[1]}</small>${ic('fwd', 18)}</button>
    <button class="li" id="shareB">${ic('share')}<span>شارك التطبيق</span>${ic('fwd', 18)}</button>
    <button class="li" id="updB">${ic('reset')}<span>البحث عن تحديث</span>${ic('fwd', 18)}</button>
    <button class="li" id="aboutB">${ic('info')}<span>عن التطبيق</span>${ic('fwd', 18)}</button>
  </div><div class="foot-space"></div>`;
  $('#locB', root).onclick = () => locationSheet();
  $('#shareB', root).onclick = () => shareText(shareMessage(), 'Mishkat');
  $('#langB', root).onclick = () => languageSheet();
  $('#updB', root).onclick = () => checkUpdate(true);
  $('#aboutB', root).onclick = () => sheet('عن مِشْكَاة', `<p>﴿ ٱللَّهُ نُورُ ٱلسَّمَٰوَٰتِ وَٱلۡأَرۡضِۚ مَثَلُ نُورِهِۦ كَمِشۡكَوٰةٖ فِيهَا مِصۡبَاحٌۖ ﴾</p>
    <p class="muted">نص المصحف وخطوطه (حفص وورش) من مجمع الملك فهد لطباعة المصحف الشريف. التلاوات الصوتية من موقع mp3quran.net. حساب المواقيت بمكتبة Adhan. قاعدة المدن من GeoNames (CC BY 4.0) والخرائط من OpenStreetMap.</p>
    <p class="center"><b>إنشاء: شريف بوزيد</b></p><p class="center gold-t">صدقة جارية على روح والدي – اللهم اغفر له وارحمه، واجعل قبره روضة من رياض الجنة.</p><p class="muted center">لا إعلانات ولا تتبّع.</p>`);
}
