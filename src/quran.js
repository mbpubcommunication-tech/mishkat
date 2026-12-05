const cache = {};
export const RIWAYAT = { hafs: 'حفص عن عاصم', warsh: 'ورش عن نافع' };
export const TOTAL_PAGES = 604;

export async function loadQuran(r = 'hafs') {
  if (cache[r]) return cache[r];
  if (import.meta.env.VITE_SINGLE === '1') {
    cache[r] = r === 'warsh' ? (await import('../public/data/warsh.json')).default : (await import('../public/data/hafs.json')).default;
  } else {
    const res = await fetch(`./data/${r}.json`);
    cache[r] = await res.json();
  }
  return cache[r];
}
export const getCached = (r) => cache[r];

export function juzOfPage(q, page) {
  let j = 1;
  q.juz.forEach((p, i) => { if (p <= page) j = i + 1; });
  return j;
}
export function surasOfPage(q, page) {
  const s = new Set(q.pages[page - 1].map((a) => a[0]));
  return [...s];
}
export function ayatRange(q, sura, from, to) {
  const out = [];
  const start = q.suras[sura - 1][1];
  for (let p = start - 1; p < q.pages.length && out.length < to - from + 1; p++) {
    for (const a of q.pages[p]) if (a[0] === sura && a[1] >= from && a[1] <= to) out.push(a);
    if (q.pages[p].some((a) => a[0] > sura)) break;
  }
  return out;
}
export const toArabicDigits = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
