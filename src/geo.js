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

// اسم المدينة من الإحداثيات
export async function reverseGeocode(lat, lng) {
  try {
    const d = await getJSON(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=ar`);
    return { name: d.city || d.locality || d.principalSubdivision || '', country: d.countryName || '', cc: d.countryCode || '' };
  } catch { return null; }
}

// الموقع التقريبي عبر الإنترنت (مفيد للتلفاز الذي لا يملك GPS)
export async function ipLocate() {
  const d = await getJSON('https://api.bigdatacloud.net/data/reverse-geocode-client?localityLanguage=ar');
  if (d.latitude == null) throw new Error('no ip location');
  return { lat: d.latitude, lng: d.longitude, name: d.city || d.locality || d.principalSubdivision || '', country: d.countryName || '', cc: d.countryCode || '' };
}

// البحث عن أي مدينة أو قرية في العالم
export async function searchPlaces(q) {
  const d = await getJSON(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=12&language=ar&format=json`);
  return (d.results || []).map((r) => ({
    name: r.name, sub: [r.admin1, r.country].filter(Boolean).join('، '),
    lat: +r.latitude.toFixed(4), lng: +r.longitude.toFixed(4), tz: r.timezone, cc: r.country_code,
  }));
}
