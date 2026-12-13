import { S, save } from '../store.js';
import { METHODS, PRAYERS } from '../data.js';
import { ic } from '../icons.js';
import { $, $$, header, toast, esc } from '../ui.js';
import { scheduleAdhan } from '../native.js';
import { locationSheet, languageSheet } from './home.js';
import { bgPicker } from './tv.js';

export function renderSettings(root) {
  const m = S.mosque;
  const five = PRAYERS.filter((p) => p.key !== 'sunrise');
  root.innerHTML = `${header('الإعدادات')}
  <div class="settings">
    <div class="card"><button class="li" id="langS">${ic('text')}<span>اللغة · Langue · Language</span>${ic('fwd', 18)}</button></div>
    <h3 class="sec-t">${ic('pin', 18)} الموقع والحساب</h3>
    <div class="card">
      <button class="li" id="loc">${ic('pin')}<span>${esc(S.loc?.name || 'حدّد موقعك')}${S.loc ? `<small> (${S.loc.lat}, ${S.loc.lng})</small>` : ''}</span>${ic('fwd', 18)}</button>
      <label class="field"><span>طريقة الحساب</span><select id="method">${Object.entries(METHODS).map(([k, v]) => `<option value="${k}" ${S.method === k ? 'selected' : ''}>${v.ar}</option>`).join('')}</select></label>
      <label class="field"><span>صلاة العصر</span><select id="asr"><option value="shafi">الجمهور (المالكي، الشافعي، الحنبلي)</option><option value="hanafi" ${S.asr === 'hanafi' ? 'selected' : ''}>الحنفي</option></select></label>
      <label class="field"><span>تصحيح التاريخ الهجري (أيام)</span><input type="number" id="hoff" value="${S.hijriOffset}" min="-2" max="2"></label>
      <label class="switch" tabindex="0"><span>نظام 12 ساعة</span><input type="checkbox" id="c12" ${S.clock12 ? 'checked' : ''}><i></i></label>
    </div>
    <h3 class="sec-t">تعديل المواقيت يدوياً (بالدقائق)</h3>
    <div class="card adj">${PRAYERS.map((p) => `<label class="mini"><span>${p.ar}</span><input type="number" data-adj="${p.key}" value="${S.adjust[p.key] || 0}"></label>`).join('')}</div>

    <h3 class="sec-t">${ic('bell', 18)} تنبيهات الأذان</h3>
    <div class="card">${PRAYERS.map((p) => `<label class="switch" tabindex="0"><span>${p.ar}</span><input type="checkbox" data-n="${p.key}" ${S.notify[p.key] ? 'checked' : ''}><i></i></label>`).join('')}</div>

    <h3 class="sec-t">🌙 ثيم رمضان</h3>
    <div class="card"><p class="muted" style="margin:8px 0">يتغيّر شكل التطبيق والتلفاز تلقائياً عند دخول شهر رمضان</p><div class="seg" id="ramT">${[['auto', 'تلقائي'], ['on', 'مفعّل دائماً'], ['off', 'متوقف']].map(([k, v]) => `<button data-r="${k}" class="${(S.ramadanTheme || 'auto') === k ? 'on' : ''}">${v}</button>`).join('')}</div></div>

    <h3 class="sec-t">المظهر</h3>
    <div class="card"><div class="seg" id="theme">${[['auto', 'تلقائي'], ['light', 'فاتح'], ['dark', 'داكن']].map(([k, v]) => `<button data-t="${k}" class="${S.theme === k ? 'on' : ''}">${v}</button>`).join('')}</div></div>

    <h3 class="sec-t">${ic('tv', 18)} شاشة المسجد (التلفاز)</h3>
    <div class="card">
      <button class="li" id="bgB">${ic('layers')}<span>خلفية شاشة التلفاز</span>${ic('fwd', 18)}</button>
      <label class="field"><span>اسم المسجد</span><input id="mname" value="${esc(m.name)}"></label>
      <div class="adj">${five.map((p) => `<label class="mini"><span>إقامة ${p.ar}</span><input type="number" data-iq="${p.key}" value="${m.iqama[p.key]}" min="0" max="60"></label>`).join('')}</div>
      <label class="field"><span>وقت صلاة الجمعة</span><input type="time" id="jumua" value="${m.jumua}"></label>
      <label class="field"><span>مدة إطفاء الشاشة أثناء الصلاة (دقائق)</span><input type="number" id="blk" value="${m.blackout}" min="0" max="30"></label>
      <label class="field"><span>إعلانات المسجد (سطر لكل إعلان)</span><textarea id="ann" rows="3">${esc(m.announcements.join('\n'))}</textarea></label>
      <label class="switch" tabindex="0"><span>تنبيه صوتي عند الأذان والإقامة</span><input type="checkbox" id="snd" ${m.adhanSound ? 'checked' : ''}><i></i></label>
      <label class="switch" tabindex="0"><span>فتح شاشة المسجد عند تشغيل التطبيق</span><input type="checkbox" id="tvs" ${m.tvOnStart ? 'checked' : ''}><i></i></label>
    </div>
    <button class="btn gold block big" id="saveB">${ic('check')} حفظ الإعدادات</button>
    <div class="foot-space"></div>
  </div>`;
  $('#langS', root).onclick = () => languageSheet();
  $('#loc', root).onclick = () => locationSheet(() => renderSettings(root));
  $('#theme', root).onclick = (e) => { const b = e.target.closest('button'); if (!b) return; S.theme = b.dataset.t; save(); $$('#theme button', root).forEach((x) => x.classList.toggle('on', x === b)); window.dispatchEvent(new Event('mishkat:theme')); };
  $('#ramT', root).onclick = (e) => { const b = e.target.closest('button'); if (!b) return; S.ramadanTheme = b.dataset.r; save(); $$('#ramT button', root).forEach((x) => x.classList.toggle('on', x === b)); window.dispatchEvent(new Event('mishkat:theme')); toast(b.dataset.r === 'on' ? 'رمضان كريم 🌙' : 'تم الحفظ'); };
  $('#bgB', root).onclick = () => bgPicker();
  $('#saveB', root).onclick = () => {
    S.method = $('#method', root).value; S.asr = $('#asr', root).value; S.hijriOffset = +$('#hoff', root).value || 0; S.clock12 = $('#c12', root).checked;
    $$('[data-adj]', root).forEach((i) => { S.adjust[i.dataset.adj] = +i.value || 0; });
    $$('[data-n]', root).forEach((i) => { S.notify[i.dataset.n] = i.checked; });
    m.name = $('#mname', root).value.trim() || 'المسجد';
    $$('[data-iq]', root).forEach((i) => { m.iqama[i.dataset.iq] = Math.max(0, +i.value || 0); });
    m.jumua = $('#jumua', root).value; m.blackout = +$('#blk', root).value || 0;
    m.announcements = $('#ann', root).value.split('\n').map((x) => x.trim()).filter(Boolean);
    m.adhanSound = $('#snd', root).checked; m.tvOnStart = $('#tvs', root).checked;
    save(); scheduleAdhan(); toast('تم الحفظ ✓');
  };
}
