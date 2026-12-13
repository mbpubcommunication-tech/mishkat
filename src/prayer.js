import { Coordinates, CalculationParameters, PrayerTimes, Madhab, HighLatitudeRule, Qibla } from 'adhan';
import { METHODS, PRAYERS } from './data.js';
import { S } from './store.js';
import { locale } from './i18n.js';

function params() {
  const m = METHODS[S.method] || METHODS.MWL;
  const p = new CalculationParameters('Other', m.fajr, m.isha || 0, m.ishaInterval || 0);
  p.madhab = S.asr === 'hanafi' ? Madhab.Hanafi : Madhab.Shafi;
  const lat = Math.abs(S.loc?.lat || 0);
  p.highLatitudeRule = lat > 48 ? HighLatitudeRule.SeventhOfTheNight : HighLatitudeRule.MiddleOfTheNight;
  const a = S.adjust || {};
  p.adjustments = { fajr: +a.fajr || 0, sunrise: +a.sunrise || 0, dhuhr: (+a.dhuhr || 0) + (S.method === 'Morocco' ? 5 : 0), asr: +a.asr || 0, maghrib: (+a.maghrib || 0) + (S.method === 'Morocco' ? 3 : 0), isha: +a.isha || 0 };
  return p;
}

export function timesFor(date = new Date()) {
  if (!S.loc) return null;
  const c = new Coordinates(S.loc.lat, S.loc.lng);
  const z = tzParts(date);
  const t = new PrayerTimes(c, new Date(z.y, z.mo - 1, z.d), params());
  const out = {};
  for (const p of PRAYERS) out[p.key] = t[p.key];
  return out;
}

// الصلاة التالية (مع تخطي الشروق اختيارياً)
export function nextPrayer(now = new Date(), includeSunrise = true) {
  const today = timesFor(now);
  if (!today) return null;
  for (const p of PRAYERS) {
    if (!includeSunrise && p.key === 'sunrise') continue;
    if (today[p.key] > now) return { ...p, time: today[p.key] };
  }
  const tm = new Date(now.getTime() + 864e5);
  return { ...PRAYERS[0], time: timesFor(tm).fajr };
}

export function currentPrayer(now = new Date()) {
  const t = timesFor(now);
  if (!t) return null;
  let cur = null;
  for (const p of PRAYERS) if (t[p.key] <= now) cur = p.key;
  return cur || 'isha';
}

export function prevPrayerTime(now = new Date()) {
  const t = timesFor(now);
  let prev = null;
  for (const p of PRAYERS) if (p.key !== 'sunrise' && t[p.key] <= now) prev = t[p.key];
  if (!prev) { const y = new Date(now.getTime() - 864e5); prev = timesFor(y).isha; }
  return prev;
}

export function qiblaDir() {
  if (!S.loc) return 0;
  return Qibla(new Coordinates(S.loc.lat, S.loc.lng));
}

// الوقت حسب المنطقة الزمنية للمدينة المختارة (يعمل في أي مكان في العالم)
const tzFmt = {};
export function tzParts(d = new Date()) {
  const tz = S.loc?.tz;
  if (!tz) return { y: d.getFullYear(), mo: d.getMonth() + 1, d: d.getDate(), h: d.getHours(), mi: d.getMinutes(), s: d.getSeconds(), wd: d.getDay() };
  try {
    const f = tzFmt[tz] || (tzFmt[tz] = new Intl.DateTimeFormat('en-US', { timeZone: tz, year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric', weekday: 'short', hourCycle: 'h23' }));
    const o = {}; for (const p of f.formatToParts(d)) o[p.type] = p.value;
    return { y: +o.year, mo: +o.month, d: +o.day, h: +o.hour % 24, mi: +o.minute, s: +o.second, wd: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(o.weekday) };
  } catch { S.loc.tz = undefined; return tzParts(d); }
}
export const fmtTime = (d, sec = false) => {
  if (!d) return '--:--';
  const z = tzParts(d); const h = z.h, m = z.mi; d = { getSeconds: () => z.s };
  if (S.clock12) {
    const hh = ((h + 11) % 12) + 1;
    return `${hh}:${String(m).padStart(2, '0')}${sec ? ':' + String(d.getSeconds()).padStart(2, '0') : ''}`;
  }
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}${sec ? ':' + String(d.getSeconds()).padStart(2, '0') : ''}`;
};

export const fmtDur = (ms) => {
  ms = Math.max(0, ms);
  const s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), ss = s % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
};

export function hijriNum(d = new Date()) {
  const x = new Date(d.getTime() + (+S.hijriOffset || 0) * 864e5);
  try {
    const o = {}; for (const p of new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'numeric', year: 'numeric', timeZone: S.loc?.tz }).formatToParts(x)) o[p.type] = p.value;
    return { d: +o.day, m: +o.month, y: parseInt(o.year) };
  } catch { return { d: 1, m: 1, y: 1448 }; }
}
export const isRamadan = () => S.ramadanTheme === 'on' || (S.ramadanTheme !== 'off' && hijriNum().m === 9);
export function hijri(d = new Date()) {
  const off = +S.hijriOffset || 0;
  const x = new Date(d.getTime() + off * 864e5);
  try {
    return new Intl.DateTimeFormat(`${locale()}-u-ca-islamic-umalqura-nu-latn`, { day: 'numeric', month: 'long', year: 'numeric', timeZone: S.loc?.tz }).format(x).replace('هـ', 'هـ');
  } catch { return ''; }
}
export function gregorian(d = new Date()) {
  return new Intl.DateTimeFormat(`${locale()}-u-nu-latn`, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: S.loc?.tz }).format(d);
}
export function weekday(d = new Date()) {
  return new Intl.DateTimeFormat(locale(), { weekday: 'long' }).format(d);
}
