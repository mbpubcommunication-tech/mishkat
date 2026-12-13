// التحقق من وجود تحديث جديد (لمن ثبّت ملف APK خارج المتجر)
import { AppLauncher } from '@capacitor/app-launcher';
import { S, save } from './store.js';
import { isNative, isTV } from './native.js';
import { sheet, toast, $ } from './ui.js';
import { ic } from './icons.js';

export const APP_VERSION = __APP_VERSION__;
const REPO = 'mbpubcommunication-tech/mishkat';
export const APK_URL = `https://github.com/${REPO}/releases/latest/download/Mishkat.apk`;

const num = (v) => String(v || '').replace(/^v/, '').split('.').map((x) => +x || 0);
function newer(a, b) { const x = num(a), y = num(b); for (let i = 0; i < 3; i++) { if ((x[i] || 0) > (y[i] || 0)) return true; if ((x[i] || 0) < (y[i] || 0)) return false; } return false; }

export async function checkUpdate(manual = false) {
  if (!isNative && !manual) return; // نسخة الويب/الآيفون تتحدّث وحدها
  const now = Date.now();
  if (!manual && S.updChecked && now - S.updChecked < 6 * 3600e3) return;
  try {
    const r = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, { headers: { Accept: 'application/vnd.github+json' } });
    if (!r.ok) throw new Error(r.status);
    const d = await r.json();
    S.updChecked = now; save();
    const latest = d.tag_name;
    if (!newer(latest, APP_VERSION)) { if (manual) toast(`لديك آخر إصدار (${APP_VERSION}) ✓`); return; }
    if (!manual && S.updSkip === latest) return;
    showUpdate(latest);
  } catch { if (manual) toast('تعذّر التحقق – تحقق من الإنترنت'); }
}

function showUpdate(latest) {
  const tv = isTV();
  sheet('تحديث جديد متوفر 🎉', `<div class="upd">
    <p>الإصدار <b>${latest.replace(/^v/, '')}</b> من مشكاة جاهز (لديك ${APP_VERSION}).</p>
    <p class="muted">التحديث مجاني، ويحافظ على إعداداتك وعلاماتك وختمتك.</p>
    <button class="btn gold block big" id="updGo">${ic('check')} تحميل التحديث وتثبيته</button>
    ${tv ? `<p class="muted center">على التلفاز: إن لم يبدأ التحميل، افتح تطبيق Downloader واكتب رمز مشكاة.</p>` : `<p class="muted center">بعد التحميل افتح الملف واضغط «تثبيت» (أو «تحديث»).</p>`}
    <button class="btn block" id="updLater">لاحقاً</button></div>`, (w, close) => {
    $('#updGo', w).onclick = async () => {
      try { await AppLauncher.openUrl({ url: APK_URL }); } catch { window.open(APK_URL, '_system'); }
      close();
    };
    $('#updLater', w).onclick = () => { S.updSkip = latest; save(); close(); };
  });
}
