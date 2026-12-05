// المساجد القريبة (من خرائط OpenStreetMap) + «مسجدي» مع أوقات الإقامة
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { S, save } from '../store.js';
import { PRAYERS } from '../data.js';
import { timesFor, fmtTime } from '../prayer.js';
import { ic } from '../icons.js';
import { $, $$, header, sheet, toast, esc } from '../ui.js';
import { locationSheet } from './home.js';

const OVERPASS = ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter'];
let cache = { key: '', list: [] };

function distKm(a, b, c, d) {
  const R = 6371, t = Math.PI / 180;
  const x = Math.sin(((c - a) * t) / 2) ** 2 + Math.cos(a * t) * Math.cos(c * t) * Math.sin(((d - b) * t) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}
const fmtDist = (k) => (k < 1 ? `${Math.round(k * 1000)} م` : `${k.toFixed(1)} كم`);

export async function fetchMosques(lat, lng, radius = 6000) {
  const key = `${lat.toFixed(3)},${lng.toFixed(3)},${radius}`;
  if (cache.key === key) return cache.list;
  const q = `[out:json][timeout:20];(nwr["amenity"="place_of_worship"]["religion"="muslim"](around:${radius},${lat},${lng}););out center tags 80;`;
  let data = null, lastErr;
  for (const u of OVERPASS) {
    try {
      const c = new AbortController(); const tm = setTimeout(() => c.abort(), 20000);
      const r = await fetch(u, { method: 'POST', body: 'data=' + encodeURIComponent(q), headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, signal: c.signal });
      clearTimeout(tm);
      if (!r.ok) throw new Error(r.status);
      data = await r.json(); break;
    } catch (e) { lastErr = e; }
  }
  if (!data) throw lastErr || new Error('overpass');
  const list = data.elements.map((e) => {
    const la = e.lat ?? e.center?.lat, lo = e.lon ?? e.center?.lon; const t = e.tags || {};
    return {
      id: `${e.type}/${e.id}`, lat: la, lng: lo,
      name: t['name:ar'] || t.name || t['name:fr'] || t['name:en'] || 'مسجد',
      alt: t['name:ar'] && t.name && t.name !== t['name:ar'] ? t.name : '',
      addr: [t['addr:housenumber'], t['addr:street'], t['addr:city'] || t['addr:postcode']].filter(Boolean).join(' '),
      d: distKm(lat, lng, la, lo),
    };
  }).filter((m) => m.lat != null).sort((a, b) => a.d - b.d);
  cache = { key, list };
  return list;
}

export function renderMosques(root) {
  let view = 'list', map = null;
  root.innerHTML = `${header('المساجد القريبة')}
    ${S.myMosque ? myMosqueCard() : ''}
    <div class="seg" id="mv"><button data-v="list" class="on">${'القائمة'}</button><button data-v="map">الخريطة</button></div>
    <div id="mbody"><div class="loader"></div><p class="muted center">جارٍ البحث عن المساجد حول ${esc(S.loc?.name || '')}…</p></div>
    <p class="muted center osm">بيانات المساجد والخرائط © مساهمو OpenStreetMap</p>
    <div class="foot-space"></div>`;
  if (!S.loc) { $('#mbody', root).innerHTML = `<button class="btn gold block" id="sl">${ic('pin')} حدّد موقعك أولاً</button>`; $('#sl', root).onclick = () => locationSheet(); return; }
  bindMyMosque(root);
  let list = [];
  const draw = () => {
    const body = $('#mbody', root);
    if (map) { map.remove(); map = null; }
    if (!list.length) { body.innerHTML = `<div class="empty">${ic('mosque', 40)}<p>لم نجد مساجد مسجّلة قريبة منك على الخريطة.</p><button class="btn" id="wider">البحث في مسافة أوسع (20 كم)</button></div>`; $('#wider', root).onclick = () => load(20000); return; }
    if (view === 'list') {
      body.innerHTML = `<div class="mlist">${list.map((m, i) => `
        <div class="mrow ${S.myMosque?.id === m.id ? 'mine' : ''}">
          <span class="mic">${ic('mosque', 24)}</span>
          <div class="minfo"><b>${esc(m.name)}</b>${m.alt ? `<small>${esc(m.alt)}</small>` : ''}<small>${fmtDist(m.d)}${m.addr ? ' · ' + esc(m.addr) : ''}</small></div>
          <div class="mact"><button class="btn sm" data-dir="${i}" aria-label="الاتجاهات">${ic('qibla', 18)}</button><button class="btn sm ${S.myMosque?.id === m.id ? 'gold' : ''}" data-pick="${i}">${S.myMosque?.id === m.id ? ic('check', 16) + ' مسجدي' : 'اختر'}</button></div>
        </div>`).join('')}</div>`;
    } else {
      body.innerHTML = '<div id="mmap" class="mmap"></div>';
      map = L.map($('#mmap', root), { zoomControl: true, attributionControl: true }).setView([S.loc.lat, S.loc.lng], 14);
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(map);
      const me = L.divIcon({ className: 'pin-me', html: '<i></i>', iconSize: [18, 18] });
      L.marker([S.loc.lat, S.loc.lng], { icon: me }).addTo(map);
      const bounds = [[S.loc.lat, S.loc.lng]];
      list.slice(0, 60).forEach((m, i) => {
        const icon = L.divIcon({ className: 'pin-m' + (S.myMosque?.id === m.id ? ' mine' : ''), html: `<svg viewBox="0 0 24 24"><path d="M12 2c-3 2.2-5 4-5 6.5h10C17 6 15 4.2 12 2Z"/><path d="M5 22V9.5h14V22z"/></svg>`, iconSize: [30, 30], iconAnchor: [15, 28] });
        L.marker([m.lat, m.lng], { icon }).addTo(map).bindPopup(`<b>${esc(m.name)}</b><br>${fmtDist(m.d)}<br><button class="btn sm gold" data-pick="${i}">اختر كمسجدي</button> <button class="btn sm" data-dir="${i}">الاتجاهات</button>`);
        if (i < 12) bounds.push([m.lat, m.lng]);
      });
      if (bounds.length > 1) map.fitBounds(bounds, { padding: [30, 30], maxZoom: 15 });
    }
  };
  root.addEventListener('click', (e) => {
    const p = e.target.closest('[data-pick]'); const d = e.target.closest('[data-dir]');
    if (p) { const m = list[+p.dataset.pick]; pickMosque(m); draw(); const c = $('.my-mosque', root); c ? c.outerHTML = myMosqueCard() : $('#mv', root).insertAdjacentHTML('beforebegin', myMosqueCard()); bindMyMosque(root); }
    if (d) { const m = list[+d.dataset.dir]; window.open(`https://www.google.com/maps/dir/?api=1&destination=${m.lat},${m.lng}&travelmode=walking`, '_blank'); }
  });
  $('#mv', root).onclick = (e) => { const b = e.target.closest('button'); if (!b) return; view = b.dataset.v; $$('#mv button', root).forEach((x) => x.classList.toggle('on', x === b)); draw(); };
  const load = async (r = 6000) => {
    $('#mbody', root).innerHTML = '<div class="loader"></div>';
    try { list = await fetchMosques(S.loc.lat, S.loc.lng, r); if (!list.length && r < 20000) return load(20000); draw(); }
    catch { $('#mbody', root).innerHTML = `<div class="empty">${ic('mosque', 40)}<p>تعذّر تحميل المساجد – تحقق من الاتصال بالإنترنت.</p><button class="btn" id="rt">إعادة المحاولة</button></div>`; $('#rt', root).onclick = () => load(r); }
  };
  load();
  return () => { if (map) map.remove(); };
}

function pickMosque(m) {
  S.myMosque = { id: m.id, name: m.name, lat: m.lat, lng: m.lng, addr: m.addr };
  S.mosque.name = m.name; // يظهر أيضاً على شاشة التلفاز
  save(); toast(`✓ ${m.name} أصبح مسجدك`);
}

function myMosqueCard() {
  const m = S.myMosque; const t = timesFor(new Date());
  const iq = S.mosque.iqama;
  return `<section class="card my-mosque"><div class="mm-h"><span class="mic">${ic('mosque', 24)}</span><div><small>مسجدي</small><b>${esc(m.name)}</b></div><button class="btn sm" id="mmEdit">${ic('settings', 16)} الإقامة</button></div>
    ${t ? `<div class="mm-times">${PRAYERS.filter((p) => p.key !== 'sunrise').map((p) => `<div><span>${p.ar}</span><b>${fmtTime(t[p.key])}</b><small>إقامة ${fmtTime(new Date(t[p.key].getTime() + (iq[p.key] || 0) * 6e4))}</small></div>`).join('')}</div>
    <p class="muted center sm-t">الجمعة: ${S.mosque.jumua} · يمكنك تعديل دقائق الإقامة حسب مسجدك</p>` : ''}</section>`;
}

function bindMyMosque(root) {
  const b = $('#mmEdit', root); if (!b) return;
  b.onclick = () => {
    const m = S.mosque;
    sheet('أوقات الإقامة في مسجدي', `<p class="muted">عدد الدقائق بين الأذان والإقامة في ${esc(S.myMosque.name)}</p>
      <div class="adj">${PRAYERS.filter((p) => p.key !== 'sunrise').map((p) => `<label class="mini"><span>${p.ar}</span><input type="number" data-iq="${p.key}" value="${m.iqama[p.key]}" min="0" max="60"></label>`).join('')}</div>
      <label class="field"><span>وقت صلاة الجمعة</span><input type="time" id="jm" value="${m.jumua}"></label>
      <button class="btn gold block" id="sv">${ic('check')} حفظ</button>
      <button class="btn block" id="rm">إلغاء اختيار هذا المسجد</button>`, (w, close) => {
      $('#sv', w).onclick = () => { $$('[data-iq]', w).forEach((i) => { m.iqama[i.dataset.iq] = Math.max(0, +i.value || 0); }); m.jumua = $('#jm', w).value; save(); close(); toast('تم الحفظ'); const c = $('.my-mosque', root); if (c) { c.outerHTML = myMosqueCard(); bindMyMosque(root); } };
      $('#rm', w).onclick = () => { S.myMosque = null; save(); close(); $('.my-mosque', root)?.remove(); };
    });
  };
}
export { myMosqueCard };
