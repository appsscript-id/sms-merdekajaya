/* Menyimpan file aplikasi agar halaman bisa dibuka tanpa internet. Selalu coba server dulu. */
const NAMA='mj-v1',FILE=['./','index.html','style.css','app.js','cepat.js','antre.js','offline.js','impor.js','sopir.js','laporan.js'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(NAMA).then(c=>Promise.all(FILE.map(f=>c.add(f).catch(()=>{})))))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const r=e.request;
  if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith(fetch(r).then(x=>{if(x.ok){const s=x.clone();caches.open(NAMA).then(c=>c.put(r,s))}return x})
    .catch(()=>caches.match(r,{ignoreSearch:true}).then(x=>x||Response.error())))});
