/* Buka aplikasi dan masuk tanpa internet. Hanya untuk user yang pernah login online di komputer ini. */
(function(){
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
const KUNCI='mj_masuk_';
const data=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(k));localStorage.setItem(k,JSON.stringify(v))}catch(e){}return null};
async function sidik(pass,garam){
  const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pass),'PBKDF2',false,['deriveBits']);
  const b=await crypto.subtle.deriveBits({name:'PBKDF2',salt:new TextEncoder().encode(garam),iterations:200000,hash:'SHA-256'},k,256);
  return Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('');
}
const salinan=()=>(USER&&data('mj_awet_'+USER.user_id))||{};
function isiCache_(){
  Object.values(salinan().data||{}).forEach(x=>{
    const a=[TOKEN,...(x.fn==='webReports'?[dbFilter()]:x.a)];
    CACHE.set(JSON.stringify([x.fn,a]),{t:Date.now(),v:x.v,p:Promise.resolve(x.v)});
  });
}

const tombol=document.createElement('button');
tombol.className='noprint';
tombol.style.cssText='position:fixed;right:12px;bottom:12px;z-index:150;display:none';
document.body.appendChild(tombol);
function status(){
  const mati=TOKEN==='OFFLINE';
  tombol.style.display=mati?'':'none';
  tombol.textContent=navigator.onLine?'Internet tersambung: klik untuk login dan mengirim':'Mode tanpa internet';
}
tombol.onclick=async()=>{
  if(!navigator.onLine)return;
  if(await konfirmasi('Login lagi sekarang? Isian yang belum disimpan akan hilang.')){showLogin('Login untuk mengirim data.');status()}
};
addEventListener('online',status);addEventListener('offline',status);

const sendAsli=send;
send=function(fn,...args){
  if(TOKEN!=='OFFLINE'||fn==='webCreateDelivery')return sendAsli(fn,...args);
  if(fn==='webBootstrap')return Promise.resolve(Object.assign({},salinan().boot,{user:USER}));
  if(fn!=='webLogout')setTimeout(()=>{if(TOKEN==='OFFLINE')isiCache_()},0);
  return Promise.reject(new Error('Tidak dapat terhubung ke server. Fitur ini perlu internet.'));
};

async function masukOffline(nama,pass){
  const s=data(KUNCI+nama);
  if(!s||await sidik(pass,s.garam)!==s.sidik){$('loginError').textContent='Tanpa internet: username/password salah, atau belum pernah login online di komputer ini.';return}
  USER=s.user;TOKEN='OFFLINE';
  if(!salinan().boot){TOKEN='';USER=null;$('loginError').textContent='Data belum tersimpan. Login sekali saat ada internet.';return}
  $('loginError').textContent='';isiCache_();await enterApp('dashboard');status();
}
const loginAsli=login;
login=async function(){
  const nama=$('username').value.trim().toLowerCase(),pass=$('password').value;
  if(navigator.onLine){
    await loginAsli();
    if(TOKEN&&USER){const garam=crypto.randomUUID();data(KUNCI+nama,{garam,sidik:await sidik(pass,garam),user:USER});status();return}
    if(!/terhubung ke server/.test($('loginError').textContent))return;
  }
  await masukOffline(nama,pass);
};

// Halaman dimuat ulang tanpa internet: minta login offline.
if(!navigator.onLine&&store('mj_token')){const pesan='Tanpa internet: masukkan username dan password.';showLogin(pesan);setTimeout(()=>{if(!TOKEN)$('loginError').textContent=pesan},800)}
})();
