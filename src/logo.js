// شعار «مشكاة»: نجمة ثمانية + محراب + قنديل مضيء
function starPath(cx, cy, R) {
  const r = R * Math.cos(Math.PI / 4) / Math.cos(Math.PI / 8);
  let d = '';
  for (let i = 0; i < 16; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 8;
    const rad = i % 2 === 0 ? R : r;
    d += (i ? 'L' : 'M') + (cx + rad * Math.cos(a)).toFixed(2) + ' ' + (cy + rad * Math.sin(a)).toFixed(2);
  }
  return d + 'Z';
}

export const STAR = starPath(100, 100, 84);
export const STAR_IN = starPath(100, 100, 74);
export const ARCH = 'M70 154 L70 98 C70 76 86 62 100 50 C114 62 130 76 130 98 L130 154 Z';
export const ARCH_IN = 'M78 150 L78 100 C78 82 90 71 100 61 C110 71 122 82 122 100 L122 150 Z';

export function logoSVG({ id = 'lg', bg = true, cls = '' } = {}) {
  return `<svg class="logo ${cls}" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" aria-label="مشكاة">
  <defs>
    <linearGradient id="${id}-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#481f6b"/><stop offset="1" stop-color="#31134a"/>
    </linearGradient>
    <linearGradient id="${id}-gold" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#f3dc9a"/><stop offset=".5" stop-color="#d4af5a"/><stop offset="1" stop-color="#a77d2c"/>
    </linearGradient>
    <radialGradient id="${id}-glow" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="#fff6d6"/><stop offset=".35" stop-color="#ffd977" stop-opacity=".9"/><stop offset="1" stop-color="#ffcc55" stop-opacity="0"/>
    </radialGradient>
  </defs>
  ${bg ? `<rect class="lg-bg" width="200" height="200" rx="44" fill="url(#${id}-bg)"/>` : ''}
  <path class="lg-star" d="${STAR}" fill="none" stroke="url(#${id}-gold)" stroke-width="3.2" stroke-linejoin="round"/>
  <path class="lg-star2" d="${STAR_IN}" fill="none" stroke="url(#${id}-gold)" stroke-width="1.2" opacity=".55" stroke-linejoin="round"/>
  <path class="lg-arch" d="${ARCH}" fill="rgba(0,0,0,.18)" stroke="url(#${id}-gold)" stroke-width="3.2" stroke-linejoin="round"/>
  <path class="lg-arch2" d="${ARCH_IN}" fill="none" stroke="url(#${id}-gold)" stroke-width="1" opacity=".6"/>
  <circle class="lg-glow" cx="100" cy="106" r="30" fill="url(#${id}-glow)"/>
  <g class="lg-lamp" fill="url(#${id}-gold)">
    <rect x="99.2" y="61" width="1.6" height="17"/>
    <path d="M92 78 H108 L104 84 H96 Z"/>
    <path d="M94 85 H106 L111 99 L106 114 H94 L89 99 Z" fill="rgba(255,236,170,.35)" stroke="url(#${id}-gold)" stroke-width="2"/>
    <path d="M95 115 H105 L102 121 H98 Z"/>
    <circle cx="100" cy="124" r="2"/>
  </g>
  <circle class="lg-flame" cx="100" cy="100" r="4.2" fill="#fff3c4"/>
</svg>`;
}
