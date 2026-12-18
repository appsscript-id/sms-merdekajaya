/* TAHAP 1: tampil instan. Salinan data disimpan di komputer ini, lalu diperbarui dari server.
   Hapus baris <script src="cepat.js"> di index.html untuk membatalkan. */
(function(){
const AWET='mj_awet_';
const uid=()=>(USER&&USER.user_id)||store('mj_uid')||'';
const baca=()=>{try{return JSON.parse(localStorage.getItem(AWET+uid()))||{}}catch(e){return {}}};
const tulis=d=>{if(uid())try{localStorage.setItem(AWET+uid(),JSON.stringify(d))}catch(e){}};
const disimpan=(fn,a)=>fn==='webDashboard'||fn==='webList'||(fn==='webPengaturan'&&a[1]==='getCompany')||
  (fn==='webInvoiceHarga'&&a[1].invoice_id==='#')||(fn==='webReports'&&a[1].start_date===dbFilter().start_date&&!a[1].customer_id);
// Laporan dashboard memakai tanggal hari ini, jadi disimpan dengan nama tetap.
const nama=(fn,a)=>fn==='webReports'?'laporan':JSON.stringify([fn,a.slice(1)]);

const cacheAsli=simpanCache;
simpanCache=function(){
  cacheAsli();
  const d=baca();d.data=d.data||{};
  CACHE.forEach((c,k)=>{const [fn,a]=JSON.parse(k);if(c.v!==undefined&&disimpan(fn,a))d.data[nama(fn,a)]={fn,a:a.slice(1),v:c.v}});
  tulis(d);
};
function isiAwal(d){
  Object.values(d.data||{}).forEach(x=>{
    const args=[TOKEN,...(x.fn==='webReports'?[dbFilter()]:x.a)],k=JSON.stringify([x.fn,args]);
    if(!CACHE.has(k))CACHE.set(k,{t:0,v:x.v,p:Promise.resolve(x.v)});
  });
}
const simpanBoot=b=>{if(b&&b.user)store('mj_uid',b.user.user_id);const d=baca();d.boot=b;tulis(d)};

const sendAsli=send;let paket=null;
send=function(fn,...args){
  // Login yang membawa data dasar dan dashboard: tidak perlu panggilan server lagi.
  if(fn==='webLogin')return sendAsli(fn,...args).then(r=>{if(r&&r.boot&&r.dash)paket={token:r.token,boot:r.boot,dash:r.dash};return r});
  if(fn==='webBootstrap'&&paket&&paket.token===args[0]){
    const x=paket;paket=null;
    CACHE.set(JSON.stringify(['webDashboard',[x.token]]),{t:Date.now(),v:x.dash,p:Promise.resolve(x.dash)});
    isiAwal(baca()); // salinan grafik dan daftar terakhir: tampil langsung, lalu diperbarui
    simpanBoot(x.boot);simpanCache();
    return Promise.resolve(x.boot);
  }
  if(fn!=='webBootstrap')return sendAsli(fn,...args);
  const d=baca(),token=TOKEN,segar=sendAsli(fn,...args).then(b=>{if(token===TOKEN){simpanBoot(b);if(BOOT)BOOT=b}return b});
  if(!d.boot)return segar;
  isiAwal(d);
  segar.catch(()=>{}); // sesi habis sudah ditangani oleh send
  const lama=Object.assign({},d.boot);if(USER)delete lama.user;
  return Promise.resolve(lama);
};

// Begitu Surat Jalan tersimpan, data cetaknya langsung disiapkan.
const cepatAsli=simpanCepat;
simpanCepat=function(o){
  if(o.sheet==='Delivery_Header'){
    const sukses=o.sukses;
    if(o.pend)SIAP.delete(kunciCetak('SURAT_JALAN',o.pend));
    o.sukses=r=>{
      if(sukses)sukses(r);
      const id=String((r&&(r.delivery_id||r.id))||o.pend),gen=GEN;
      sendAsli('webPrintDoc',TOKEN,'SURAT_JALAN',id).then(m=>{if(gen===GEN)SIAP.set(kunciCetak('SURAT_JALAN',id),m)}).catch(()=>{});
    };
  }
  return cepatAsli(o);
};
})();
