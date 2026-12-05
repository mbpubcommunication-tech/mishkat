import { logoSVG } from './logo.js';

export function patternSVG(id = 'pt', op = 0.09) {
  // زخرفة هندسية إسلامية متكررة (نجوم ثمانية متشابكة)
  return `<svg class="pattern" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg"><defs><pattern id="${id}" width="80" height="80" patternUnits="userSpaceOnUse">
  <g fill="none" stroke="#d9b866" stroke-width="1" opacity="${op}">
  <path d="M40 8 L48 32 L72 40 L48 48 L40 72 L32 48 L8 40 L32 32 Z"/>
  <rect x="22" y="22" width="36" height="36" transform="rotate(45 40 40)"/>
  <rect x="22" y="22" width="36" height="36"/>
  <circle cx="40" cy="40" r="7"/>
  <path d="M0 0 L12 12 M80 0 L68 12 M0 80 L12 68 M80 80 L68 68"/>
  </g></pattern></defs><rect width="100%" height="100%" fill="url(#${id})"/></svg>`;
}

export function playSplash() {
  return new Promise((resolve) => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const el = document.createElement('div');
    el.id = 'splash';
    let dots = '';
    for (let i = 0; i < 26; i++) {
      const x = Math.random() * 100, d = 2 + Math.random() * 3, s = 2 + Math.random() * 4, del = Math.random() * 2;
      dots += `<i style="left:${x}%;width:${s}px;height:${s}px;animation-duration:${d + 3}s;animation-delay:${del}s"></i>`;
    }
    el.innerHTML = `
      <div class="sp-pattern">${patternSVG('sp-pt', 0.16)}</div>
      <div class="sp-rays"></div>
      <div class="sp-dust">${dots}</div>
      <div class="sp-center">
        <div class="sp-logo">${logoSVG({ id: 'splg', bg: false, cls: 'anim' })}</div>
        <div class="sp-name">مِشْكَاة</div>
        <div class="sp-tag"><span>مصحف</span><b>✦</b><span>مواقيت</span><b>✦</b><span>أذكار</span></div>
        <div class="sp-aya">﴿ مَثَلُ نُورِهِ كَمِشْكَاةٍ فِيهَا مِصْبَاحٌ ﴾</div>
      </div>
      <div class="sp-foot">
        <div class="sp-sadaqa">صدقة جارية على روح والدي<br><span>اللهم اغفر له وارحمه، واجعل قبره روضة من رياض الجنة</span></div>
        <div class="sp-by"><small>إنشاء</small><b>شريف بوزيد</b></div>
      </div>`;
    document.body.appendChild(el);
    let done = false;
    const finish = () => {
      if (done) return; done = true;
      el.classList.add('out');
      setTimeout(() => { el.remove(); }, 700);
      resolve();
    };
    el.addEventListener('click', finish);
    document.addEventListener('keydown', finish, { once: true });
    setTimeout(finish, reduce ? 1500 : 5200);
  });
}
