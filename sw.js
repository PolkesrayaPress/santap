/* SANTAP service worker 6.10.0. Menyimpan aplikasi agar bisa dibuka tanpa internet. Tidak pernah menyimpan api/ atau data pengguna. */
const CACHE='santap-6.10.0-ce4344bc4e';
const ASSETS=["./", "index.html", "manifest.webmanifest", "fonts/atkinson-hyperlegible-latin-400-normal.woff2", "fonts/atkinson-hyperlegible-latin-700-normal.woff2", "fonts/fraunces-latin-600-normal.woff2", "fonts/fraunces-latin-700-normal.woff2", "icons/logo.svg", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png", "icons/apple-touch-icon.png"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('santap-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('message',e=>{if(e.data&&e.data.type==='SKIP_WAITING')self.skipWaiting()});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin||u.pathname.includes('/api/'))return;
 if(r.mode==='navigate'){e.respondWith(Promise.race([fetch(r,{cache:'no-store'}).then(x=>{if(!x.ok)throw 0;return x}),new Promise((_,j)=>setTimeout(j,4000))]).catch(()=>caches.match('index.html').then(m=>m||fetch(r))));return}
 e.respondWith(caches.match(r,{ignoreSearch:true}).then(m=>m||fetch(r)))});
