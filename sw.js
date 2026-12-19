/* Cache hanya kode statis, bukan data kesehatan atau panggilan API. */
const CACHE='santap-shell-v6-beta5-13';
const SHELL=['./index.html','./santap-storage-health.js','./santap-tab-guard.js','./santap-v6.js','./santap-backup.js','./santap-laporan.js','./santap-observasi.js','./santap-pwa.js','./manifest.webmanifest','./icon.svg'];
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(names=>Promise.all(names.filter(n=>n.startsWith('santap-shell-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',event=>{
 const r=event.request;if(r.method!=='GET')return;
 const url=new URL(r.url);if(url.origin!==self.location.origin)return;
 if(url.pathname.includes('/api/')||url.pathname.endsWith('.php'))return;
 // Jangan cache konten lain atau respons API.
 if(r.mode==='navigate'){event.respondWith(fetch(r).catch(()=>caches.match('./index.html')));return}
 if(SHELL.some(x=>url.pathname.endsWith(x.replace('./','/')))){event.respondWith(caches.match(r).then(c=>c||fetch(r)));return}
});
