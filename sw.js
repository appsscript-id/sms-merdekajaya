/* Menyimpan file aplikasi agar halaman bisa dibuka tanpa internet. Selalu coba server dulu.
   Data dan panggilan ke server (alamat lain, mis. Apps Script) tidak pernah disentuh. */
const NAMA='mj-v2',FILE=['./','index.html','style.css','app.js','cepat.js','antre.js','offline.js','loading.js','bayar.js','impor.js','sopir.js','laporan.js','pwa.js','manifest.webmanifest','icons/icon-192.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(NAMA).then(c=>Promise.all(FILE.map(f=>c.add(f).catch(()=>{})))))});
// Hapus salinan versi lama (mj-v1) supaya tidak menumpuk.
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==NAMA).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;
  if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith(fetch(r).then(x=>{if(x.ok){const s=x.clone();caches.open(NAMA).then(c=>c.put(r,s))}return x})
    .catch(()=>caches.match(r,{ignoreSearch:true}).then(x=>x||(r.mode==='navigate'?caches.match('index.html',{ignoreSearch:true}):null)||Response.error())))});
