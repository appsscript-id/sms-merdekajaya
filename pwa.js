/* Tombol "Pasang Aplikasi" untuk komputer (Chrome/Edge) dan Android. iPhone/iPad: petunjuk manual. */
(function(){
const mandiri=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
if(mandiri)return;
let tunda=null;
const b=document.createElement('button');
b.className='noprint';b.style.cssText='position:fixed;right:12px;bottom:56px;z-index:149;display:none';
b.textContent='⬇ Pasang Aplikasi';document.body.appendChild(b);
addEventListener('beforeinstallprompt',e=>{e.preventDefault();tunda=e;b.style.display=''});
addEventListener('appinstalled',()=>{b.style.display='none';tunda=null});
b.onclick=async()=>{if(!tunda)return;tunda.prompt();try{await tunda.userChoice}catch(e){}tunda=null;b.style.display='none'};
// iOS Safari tidak punya jendela pasang otomatis.
if(/iphone|ipad|ipod/i.test(navigator.userAgent)&&!window.MSStream){
  b.style.display='';b.onclick=()=>alert('Di iPhone/iPad: ketuk tombol Bagikan (kotak dengan panah ke atas) di Safari, lalu pilih "Tambah ke Layar Utama".')}
})();
