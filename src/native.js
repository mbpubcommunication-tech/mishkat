import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Geolocation } from '@capacitor/geolocation';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { App } from '@capacitor/app';
import { StatusBar, Style } from '@capacitor/status-bar';
import { SplashScreen } from '@capacitor/splash-screen';
import { KeepAwake } from '@capacitor-community/keep-awake';
import { S } from './store.js';
import { timesFor } from './prayer.js';
import { PRAYERS } from './data.js';
import { Share } from '@capacitor/share';
import { t, lang } from './i18n.js';

export const isNative = Capacitor.isNativePlatform();

export function isTV() {
  const ua = navigator.userAgent || '';
  return /Android/i.test(ua) && (/\bTV\b|AFT|BRAVIA|SmartTV|GoogleTV|Leanback|MiBOX|SHIELD/i.test(ua) || (navigator.maxTouchPoints === 0 && screen.width >= 960));
}

export async function initNative() {
  if (!isNative) return;
  try { await SplashScreen.hide({ fadeOutDuration: 0 }); } catch {}
  try { await StatusBar.setOverlaysWebView({ overlay: true }); await StatusBar.setStyle({ style: Style.Dark }); } catch {}
  App.addListener('backButton', () => {
    if (location.hash && location.hash !== '#/' && location.hash !== '#/home') history.back();
    else App.exitApp();
  });
  App.addListener('resume', () => scheduleAdhan());
}

export async function vibrate() {
  try { if (isNative) await Haptics.impact({ style: ImpactStyle.Light }); else navigator.vibrate?.(12); } catch {}
}

export async function keepAwake(on) {
  try { if (isNative) on ? await KeepAwake.keepAwake() : await KeepAwake.allowSleep(); else if (on && navigator.wakeLock) window.__wl = await navigator.wakeLock.request('screen'); else window.__wl?.release?.(); } catch {}
}

export async function getPosition() {
  if (isNative) {
    const perm = await Geolocation.requestPermissions().catch(() => null);
    const p = await Geolocation.getCurrentPosition({ enableHighAccuracy: true, timeout: 20000, maximumAge: 0 });
    return { lat: p.coords.latitude, lng: p.coords.longitude };
  }
  return new Promise((res, rej) => navigator.geolocation
    ? navigator.geolocation.getCurrentPosition((p) => res({ lat: p.coords.latitude, lng: p.coords.longitude }), rej, { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 })
    : rej(new Error('no geo')));
}

// جدولة تنبيهات الأذان للأيام السبعة القادمة (على الهاتف)
export async function scheduleAdhan() {
  if (!isNative || !S.loc) return;
  try {
    const perm = await LocalNotifications.requestPermissions();
    if (perm.display !== 'granted') return;
    const pending = await LocalNotifications.getPending();
    if (pending.notifications.length) await LocalNotifications.cancel({ notifications: pending.notifications.map((n) => ({ id: n.id })) });
    await LocalNotifications.createChannel?.({ id: 'adhan', name: 'الأذان', importance: 5, vibration: true }).catch(() => {});
    const list = [];
    const now = new Date();
    for (let d = 0; d < 7; d++) {
      const day = new Date(now); day.setDate(now.getDate() + d);
      const t = timesFor(day);
      PRAYERS.forEach((p, i) => {
        if (!S.notify[p.key] || t[p.key] <= now) return;
        list.push({
          id: d * 10 + i + 1,
          title: p.key === 'sunrise' ? t('الشروق') : t(`حان الآن موعد أذان ${p.ar}`),
          body: p.key === 'sunrise' ? ({ ar: 'وقت الشروق – انتهى وقت صلاة الفجر', fr: 'Lever du soleil – fin du temps de Fajr', en: 'Sunrise – Fajr time has ended' }[lang()]) : `${S.loc.name || ''} – ${{ ar: 'حيّ على الصلاة', fr: 'Venez à la prière', en: 'Come to prayer' }[lang()]}`,
          schedule: { at: t[p.key], allowWhileIdle: true },
          channelId: 'adhan',
          smallIcon: 'ic_stat_icon',
        });
      });
    }
    // تذكير الختمة اليومي
    if (S.khatma?.remind) {
      const [h, m] = S.khatma.remind.split(':').map(Number);
      for (let d = 0; d < 7; d++) {
        const at = new Date(now); at.setDate(now.getDate() + d); at.setHours(h, m, 0, 0);
        if (at > now) list.push({ id: 900 + d, title: { ar: 'وردك اليومي من القرآن', fr: 'Votre lecture du jour', en: 'Your daily Quran portion' }[lang()], body: { ar: 'حان وقت قراءة وردك من الختمة', fr: "C'est l'heure de lire votre wird de la khatma", en: "It's time to read your khatma portion" }[lang()], schedule: { at, allowWhileIdle: true } });
      }
    }
    if (list.length) await LocalNotifications.schedule({ notifications: list });
  } catch (e) { console.warn('schedule', e); }
}

export const INSTALL_URL = 'https://mbpubcommunication-tech.github.io/mishkat/install.html';
export function shareMessage() {
  return {
    ar: `تطبيق مِشْكَاة: القرآن الكريم بروايتي حفص وورش، مواقيت الصلاة، الأذكار، وشاشة للمسجد على التلفاز. مجاني وبدون إعلانات، صدقة جارية.\n\nللتحميل (أندرويد وآيفون):\n${INSTALL_URL}\nالتلفاز: تطبيق Downloader، الرمز 8138437`,
    fr: `Mishkat : le Coran (Hafs et Warsh), les horaires de prière, les adhkar et un écran de mosquée pour la TV. Gratuit et sans publicité, sadaqa jariya.\n\nTélécharger (Android et iPhone) :\n${INSTALL_URL}\nTV : application Downloader, code 8138437`,
    en: `Mishkat: the Quran (Hafs & Warsh), prayer times, adhkar and a mosque screen for TV. Free and ad-free, ongoing charity.\n\nDownload (Android & iPhone):\n${INSTALL_URL}\nTV: Downloader app, code 8138437`,
  }[lang()];
}
// مشاركة تعمل على أندرويد (نافذة المشاركة الأصلية) وعلى الويب
export async function shareText(text, title = 'Mishkat') {
  try {
    if (isNative) { await Share.share({ title, text, dialogTitle: title }); return true; }
    if (navigator.share) { await navigator.share({ title, text }); return true; }
  } catch (e) { if (String(e?.message || e).match(/cancel/i)) return false; }
  try { await navigator.clipboard.writeText(text); const { toast } = await import('./ui.js'); toast(t('تم النسخ')); } catch {}
  return false;
}
