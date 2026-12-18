/* Layar loading setelah klik "Masuk ke Aplikasi". Hilang sendiri saat dashboard sudah tampil. */
(function(){
const css=document.createElement('style');
css.textContent=`
#muatMasuk{position:fixed;inset:0;z-index:300;display:grid;place-items:center;opacity:0;visibility:hidden;transition:opacity .25s,visibility .25s;
  background:radial-gradient(circle at 25% 20%,#3b6fe0 0,#2858c7 38%,#17306f 100%);color:#fff;font-family:inherit}
#muatMasuk.tampil{opacity:1;visibility:visible}
#muatMasuk .kotak{text-align:center;padding:24px;width:min(340px,86vw)}
#muatMasuk .cincin{position:relative;width:112px;height:112px;margin:0 auto 26px}
#muatMasuk .cincin i{position:absolute;inset:0;border-radius:50%;border:4px solid rgba(255,255,255,.16);border-top-color:#fff;animation:mjPutar 1.1s cubic-bezier(.55,.2,.35,.8) infinite}
#muatMasuk .cincin i+i{inset:11px;border-top-color:#9fc0ff;animation-duration:1.7s;animation-direction:reverse}
#muatMasuk .cincin b{position:absolute;inset:26px;border-radius:50%;background:#fff;color:#2858c7;display:grid;place-items:center;font-size:25px;font-weight:800;letter-spacing:.5px;
  box-shadow:0 8px 28px rgba(0,0,0,.28);animation:mjDenyut 1.8s ease-in-out infinite}
#muatMasuk h2{margin:0 0 4px;font-size:19px;letter-spacing:.4px}
#muatMasuk small{display:block;opacity:.72;letter-spacing:1.4px;font-size:11px}
#muatMasuk .pesan{margin:22px 0 14px;min-height:22px;font-size:14px;opacity:.95;transition:opacity .2s}
#muatMasuk .jalur{height:5px;border-radius:99px;background:rgba(255,255,255,.18);overflow:hidden}
#muatMasuk .jalur i{display:block;width:40%;height:100%;border-radius:99px;background:linear-gradient(90deg,transparent,#fff,transparent);animation:mjGeser 1.3s ease-in-out infinite}
@keyframes mjPutar{to{transform:rotate(360deg)}}
@keyframes mjDenyut{50%{transform:scale(.92)}}
@keyframes mjGeser{0%{transform:translateX(-120%)}100%{transform:translateX(280%)}}
@media (prefers-reduced-motion:reduce){#muatMasuk *{animation-duration:3s!important}}`;
document.head.appendChild(css);

const el=document.createElement('div');
el.id='muatMasuk';el.setAttribute('role','status');el.setAttribute('aria-live','polite');
el.innerHTML='<div class="kotak"><div class="cincin"><i></i><i></i><b>MJ</b></div><h2>SALES MANAGEMENT</h2><small>CV. MERDEKA JAYA</small><div class="pesan" id="muatPesan"></div><div class="jalur"><i></i></div></div>';
document.body.appendChild(el);

let waktu=[];
function pesan(t){const p=document.getElementById('muatPesan');p.style.opacity=0;setTimeout(()=>{p.textContent=t;p.style.opacity=1},150)}
function tampil(){
  el.classList.add('tampil');pesan(navigator.onLine?'Memeriksa akun...':'Masuk tanpa internet...');
  if(!navigator.onLine)return;
  waktu=[[1800,'Mengambil data terbaru...'],[5000,'Menyiapkan dashboard...'],[10000,'Server sedang bangun, sebentar lagi...'],[20000,'Masih memuat. Pastikan internet stabil.']]
    .map(x=>setTimeout(()=>pesan(x[1]),x[0]));
}
function sembunyi(){waktu.forEach(clearTimeout);waktu=[];el.classList.remove('tampil')}

const loginAsli=login;
login=async function(){
  if(!$('username').value.trim()||!$('password').value)return loginAsli(); // kosong: biar pesan galat bawaan yang tampil
  tampil();
  try{return await loginAsli()}finally{sembunyi()}
};
})();
