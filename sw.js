// Sayfa dosyaları: önce ağ, olmazsa kayıtlı kopya. Fotoğraf ve yazı tipleri: önce kayıtlı kopya.
const KABUK='tarif-kabuk-1',FOTO='tarif-foto-1';
const DOSYA=['./','index.html','style.css','app.js','data.js','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(KABUK).then(c=>c.addAll(DOSYA)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('tarif-')&&x!==KABUK&&x!==FOTO).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET')return;
 const font=/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);if(u.origin!==location.origin&&!font)return;
 if(font||/\/img\//.test(u.pathname))e.respondWith(caches.open(FOTO).then(async c=>await c.match(e.request)||fetch(e.request).then(r=>{if(r.ok||r.type==='opaque')c.put(e.request,r.clone());return r})));
 else e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();caches.open(KABUK).then(c=>c.put(e.request,k))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||(e.request.mode==='navigate'?caches.match('./'):Response.error()))))});
// Uygulama açılınca tüm fotoğrafları internetsiz kullanım için sırayla indirir
self.addEventListener('message',e=>{if(Array.isArray(e.data?.foto))e.waitUntil(caches.open(FOTO).then(async c=>{for(const f of e.data.foto)if(!await c.match(f))await c.add(f).catch(()=>{})}))});
