// حالة التطبيق المحفوظة محلياً
const KEY = 'mishkat.v1';
const DEFAULTS = {
  loc: null, // {lat,lng,name}
  method: 'MWL',
  asr: 'shafi',
  adjust: {},
  clock12: false,
  hijriOffset: 0,
  theme: 'auto',
  riwaya: 'hafs',
  reciter: { hafs: 0, warsh: 0 },
  lastRead: null, // {riwaya,page}
  bookmarks: [], // [{riwaya,page,t}]
  khatma: null, // {riwaya,days,start,done:[]}
  notify: { fajr: true, sunrise: false, dhuhr: true, asr: true, maghrib: true, isha: true },
  athkarProgress: {},
  tasbih: { count: 0, total: 0, phrase: 0, target: 33 },
  // شاشة المسجد
  mosque: {
    name: 'مسجد النور',
    iqama: { fajr: 20, dhuhr: 10, asr: 10, maghrib: 5, isha: 10 },
    jumua: '13:30',
    blackout: 10,
    announcements: ['يرجى إغلاق الهاتف أو وضعه على الصامت داخل المسجد'],
    tvOnStart: false,
    adhanSound: true,
  },
  myMosque: null,
  ramadanTheme: 'auto', // auto | on | off
  tvBg: 'auto', // auto | pattern | bg1..bg4
  onboarded: false,
};

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '{}');
    return deepMerge(structuredClone(DEFAULTS), raw);
  } catch { return structuredClone(DEFAULTS); }
}
function deepMerge(a, b) {
  for (const k in b) {
    if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a[k] && typeof a[k] === 'object' && !Array.isArray(a[k])) deepMerge(a[k], b[k]);
    else a[k] = b[k];
  }
  return a;
}

export const S = load();
export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {}
}
