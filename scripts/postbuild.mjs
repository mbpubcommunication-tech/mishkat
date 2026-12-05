// يولّد sw.js بقائمة كل ملفات التطبيق للعمل بدون إنترنت
import { readdirSync, statSync, writeFileSync } from 'fs';
import { join, relative } from 'path';
const dist = 'dist';
const files = [];
const walk = (d) => readdirSync(d).forEach((f) => { const p = join(d, f); statSync(p).isDirectory() ? walk(p) : files.push('./' + relative(dist, p).replace(/\\/g, '/')); });
walk(dist);
const list = files.filter((f) => !f.endsWith('sw.js') && !f.includes('android-') && !f.endsWith('.woff') && !/latin|cyrillic|vietnamese/.test(f));
const v = 'mishkat-' + Date.now();
writeFileSync(join(dist, 'sw.js'), `const C='${v}';const F=${JSON.stringify(['./', ...list])};
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).then(res=>{const cp=res.clone();caches.open(C).then(c=>c.put(e.request,cp));return res;}).catch(()=>caches.match('./index.html'))))});`);
console.log('sw.js:', list.length, 'files');
