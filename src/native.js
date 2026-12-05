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
          title: p.key === 'sunrise' ? 'الشروق' : `حان الآن موعد أذان ${p.ar}`,
          body: p.key === 'sunrise' ? 'وقت الشروق – انتهى وقت صلاة الفجر' : `${S.loc.name || ''} – حيّ على الصلاة`,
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
        if (at > now) list.push({ id: 900 + d, title: 'وردك اليومي من القرآن', body: 'حان وقت قراءة وردك من الختمة 📖', schedule: { at, allowWhileIdle: true } });
      }
    }
    if (list.length) await LocalNotifications.schedule({ notifications: list });
  } catch (e) { console.warn('schedule', e); }
}
