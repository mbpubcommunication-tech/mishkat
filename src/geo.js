// تحديد الموقع في أي مكان في العالم: GPS + اسم المدينة + البحث العالمي + الموقع عبر الإنترنت (للتلفاز)
const COUNTRY_METHOD = {
  MA: 'Morocco', DZ: 'Algeria', TN: 'Tunisia', LY: 'Egyptian', EG: 'Egyptian', SD: 'Egyptian', MR: 'MWL',
  FR: 'France15', BE: 'MWL', NL: 'MWL', DE: 'MWL', ES: 'MWL', IT: 'MWL', GB: 'MWL', CH: 'MWL', AT: 'MWL', SE: 'MWL', NO: 'MWL', DK: 'MWL',
  SA: 'UmmAlQura', YE: 'UmmAlQura', AE: 'Dubai', QA: 'Qatar', KW: 'Kuwait', BH: 'Kuwait', OM: 'MWL',
  JO: 'MWL', PS: 'MWL', SY: 'MWL', LB: 'MWL', IQ: 'MWL', TR: 'Turkey',
  US: 'ISNA', CA: 'ISNA', PK: 'Karachi', IN: 'Karachi', BD: 'Karachi', AF: 'Karachi',
};
export const methodFor = (cc) => COUNTRY_METHOD[(cc || '').toUpperCase()] || 'MWL';
export const deviceTz = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone; } catch { return undefined; } };

async function getJSON(url, ms = 9000) {
  const c = new AbortController(); const t = setTimeout(() => c.abort(), ms);
  try { const r = await fetch(url, { signal: c.signal }); if (!r.ok) throw new Error(r.status); return await r.json(); }
  finally { clearTimeout(t); }
}

// اسم البلدية/الحي الدقيق من الإحداثيات (وليس المدينة الكبرى فقط)
const NOM = 'https://nominatim.openstreetmap.org';
function placeFromNominatim(a = {}) {
  return a.village || a.town || a.suburb || a.city_district || a.municipality || a.city || a.hamlet || a.county || '';
}
function regionFromNominatim(a = {}) {
  return [a.county || a.state_district, a.state].filter(Boolean).filter((x, i, arr) => arr.indexOf(x) === i).join('، ');
}
function placeFromBDC(d) {
  // البلدية = أدقّ مستوى إداري (مثلاً المستوى 8 في فرنسا)
  const adm = (d.localityInfo?.administrative || []).filter((x) => x.adminLevel >= 6 && x.adminLevel <= 10).sort((a, b) => b.adminLevel - a.adminLevel);
  const commune = adm.find((x) => x.adminLevel === 8) || adm[0];
  return commune?.name || d.locality || d.city || '';
}
export async function reverseGeocode(lat, lng) {
  const [bdc, nom] = await Promise.allSettled([
    getJSON(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=ar`),
    getJSON(`${NOM}/reverse?lat=${lat}&lon=${lng}&format=jsonv2&zoom=14&addressdetails=1&accept-language=ar,fr,en`),
  ]);
  const n = nom.status === 'fulfilled' ? nom.value : null;
  const b = bdc.status === 'fulfilled' ? bdc.value : null;
  if (!n && !b) return null;
  const name = (n && placeFromNominatim(n.address)) || (b && placeFromBDC(b)) || '';
  const big = b?.city && b.city !== name ? b.city : '';
  return {
    name,
    region: (n && regionFromNominatim(n.address)) || b?.principalSubdivision || '',
    near: big, // المدينة الكبرى القريبة (مثلاً باريس)
    country: b?.countryName || n?.address?.country || '',
    cc: (b?.countryCode || n?.address?.country_code || '').toUpperCase(),
  };
}

// الموقع التقريبي عبر الإنترنت (مفيد للتلفاز الذي لا يملك GPS)
export async function ipLocate() {
  const d = await getJSON('https://api.bigdatacloud.net/data/reverse-geocode-client?localityLanguage=ar');
  if (d.latitude == null) throw new Error('no ip location');
  return { lat: d.latitude, lng: d.longitude, name: placeFromBDC(d) || d.principalSubdivision || '', country: d.countryName || '', cc: d.countryCode || '' };
}

// البحث عن أي مدينة أو بلدية أو قرية أو حي في العالم (يقبل أيضاً الرمز البريدي)
export async function searchPlaces(q) {
  const [om, nm] = await Promise.allSettled([
    getJSON(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=10&language=ar&format=json`),
    getJSON(`${NOM}/search?q=${encodeURIComponent(q)}&format=jsonv2&addressdetails=1&limit=10&accept-language=ar,fr,en&featureType=settlement`),
  ]);
  const out = [];
  if (nm.status === 'fulfilled') for (const r of nm.value || []) {
    const a = r.address || {};
    out.push({ name: placeFromNominatim(a) || r.name, sub: [a.postcode, regionFromNominatim(a), a.country].filter(Boolean).join('، '),
      lat: +(+r.lat).toFixed(5), lng: +(+r.lon).toFixed(5), cc: (a.country_code || '').toUpperCase() });
  }
  if (om.status === 'fulfilled') for (const r of om.value.results || []) {
    out.push({ name: r.name, sub: [r.admin2, r.admin1, r.country].filter(Boolean).filter((x, i, arr) => arr.indexOf(x) === i).join('، '),
      lat: +r.latitude.toFixed(5), lng: +r.longitude.toFixed(5), tz: r.timezone, cc: r.country_code });
  }
  // إزالة التكرار (نفس المكان تقريباً)
  const seen = []; const res = [];
  for (const r of out) { if (seen.some((s) => Math.abs(s.lat - r.lat) < 0.02 && Math.abs(s.lng - r.lng) < 0.02)) continue; seen.push(r); res.push(r); }
  return res;
}

// ——— بحث بدون إنترنت: أكثر من 110 ألف مدينة وبلدية وقرية (GeoNames) ———
let PLACES = null;
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[-'’]/g, ' ').trim();
let regionNames = null;
export function countryAr(cc) {
  try { regionNames = regionNames || new Intl.DisplayNames(['ar'], { type: 'region' }); return regionNames.of(cc); } catch { return cc; }
}
async function loadPlaces() {
  if (PLACES) return PLACES;
  let txt;
  if (import.meta.env.VITE_SINGLE === '1') txt = (await import('../public/data/places.txt?raw')).default;
  else txt = await (await fetch('./data/places.txt')).text();
  PLACES = txt.split('\n').map((l) => { const [n, cc, la, lo] = l.split('\t'); return [n, cc, +la, +lo, norm(n)]; });
  return PLACES;
}
export async function searchOffline(q, limit = 15) {
  const P = await loadPlaces(); const k = norm(q); if (k.length < 2) return [];
  const starts = [], contains = [];
  for (const p of P) {
    if (p[4].startsWith(k)) { starts.push(p); if (starts.length >= limit) break; }
    else if (contains.length < limit && p[4].includes(k)) contains.push(p);
  }
  return [...starts, ...contains].slice(0, limit).map((p) => ({ name: p[0], sub: countryAr(p[1]), lat: p[2], lng: p[3], cc: p[1] }));
}
