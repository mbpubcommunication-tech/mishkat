import { S, save } from '../store.js';
import { ATHKAR } from '../data.js';
import { loadQuran, ayatRange } from '../quran.js';
import { ic } from '../icons.js';
import { $, $$, header, toast } from '../ui.js';
import { vibrate } from '../native.js';

const todayKey = () => new Date().toISOString().slice(0, 10);

export function renderAthkarList(root) {
  const h = new Date().getHours();
  const suggested = h >= 4 && h < 12 ? 'morning' : h >= 15 && h < 21 ? 'evening' : h >= 21 || h < 4 ? 'sleep' : 'prayer';
  root.innerHTML = `${header('الأذكار والأدعية', { back: false })}
  <div class="ath-grid">${ATHKAR.map((c) => {
    const p = S.athkarProgress[c.id];
    const done = p && p.d === todayKey() ? p.c.filter((x) => x === 0).length : 0;
    return `<a class="ath-card ${c.id === suggested ? 'sug' : ''}" href="#/athkar/${c.id}"><span class="ti">${ic(c.icon, 28)}</span><b>${c.ar}</b><small>${c.items.length} ذكر${done ? ` · أنجزت ${done}` : ''}</small>${c.id === suggested ? '<em>مقترح الآن</em>' : ''}</a>`;
  }).join('')}</div><div class="foot-space"></div>`;
}

export async function renderAthkar(root, id) {
  const cat = ATHKAR.find((c) => c.id === id) || ATHKAR[0];
  const q = await loadQuran('hafs');
  let prog = S.athkarProgress[cat.id];
  if (!prog || prog.d !== todayKey() || prog.c.length !== cat.items.length) prog = S.athkarProgress[cat.id] = { d: todayKey(), c: cat.items.map((x) => x.n) };
  const textOf = (it) => it.q ? ayatRange(q, ...it.q).map((a) => a[2]).join(' ') : it.x;
  const titleOf = (it) => it.t || (it.q ? `سورة ${q.suras[it.q[0] - 1][0]} – ${it.q[1] === it.q[2] ? 'الآية ' + it.q[1] : `الآيات ${it.q[1]}–${it.q[2]}`}` : '');
  root.innerHTML = `${header(cat.ar, { actions: `<button class="icon-btn" id="rs" aria-label="إعادة">${ic('reset')}</button>` })}
    <div class="ath-progress"><div class="bar"><i id="apb"></i></div><small id="apt"></small></div>
    <div class="ath-list">${cat.items.map((it, i) => `
      <article class="dhikr ${prog.c[i] === 0 ? 'done' : ''}" data-i="${i}" tabindex="0">
        ${titleOf(it) ? `<h4>${titleOf(it)}</h4>` : ''}
        <p class="${it.q ? 'q-hafs qtext' : ''}">${textOf(it)}</p>
        ${it.src ? `<small class="src">${it.src}</small>` : ''}
        <button class="counter" data-i="${i}" aria-label="عدّ"><span class="cnum">${prog.c[i]}</span><small>/ ${it.n}</small></button>
      </article>`).join('')}</div><div class="foot-space"></div>`;
  const upd = () => {
    const total = cat.items.length, done = prog.c.filter((x) => x === 0).length;
    $('#apb', root).style.width = (done / total) * 100 + '%';
    $('#apt', root).textContent = done === total ? 'أتممت الأذكار، تقبّل الله منك 🌿' : `${done} من ${total}`;
  };
  upd();
  root.onclick = (e) => {
    const card = e.target.closest('.dhikr'); if (!card) return;
    const i = +card.dataset.i; if (prog.c[i] === 0) return;
    prog.c[i]--; save(); vibrate();
    card.querySelector('.cnum').textContent = prog.c[i];
    const btn = card.querySelector('.counter'); btn.classList.remove('pop'); void btn.offsetWidth; btn.classList.add('pop');
    if (prog.c[i] === 0) {
      card.classList.add('done');
      const next = card.nextElementSibling;
      if (next) setTimeout(() => next.scrollIntoView({ behavior: 'smooth', block: 'center' }), 250);
    }
    upd();
  };
  $('#rs', root).onclick = () => { prog.c = cat.items.map((x) => x.n); save(); renderAthkar(root, id); toast('تمت إعادة العدّ'); };
}
