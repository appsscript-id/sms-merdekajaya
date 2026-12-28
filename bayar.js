/* Tampilan baru menu Pembayaran: Riwayat, Kartu Piutang, dan form Catat Pembayaran.
   Hapus baris <script src="bayar.js"> di index.html untuk kembali ke tampilan lama.
   CATATAN: pembagian halaman (10/25/50/100 baris) sepenuhnya diatur app.js
   (payHalaman, kpHalaman, kdHalaman). File ini hanya menambah tampilan, tidak menulis ulang isi tabel. */
(function(){
const CSS=`
#content:has(.bayar-mark){max-width:1360px;margin:0 auto}
/* kartu piutang satu pelanggan: lebih ramping agar angka tidak terlalu berjauhan */
#content:has(.kartu-mark){max-width:1180px}
#kp_kart td:nth-child(1),#kp_kart td:nth-child(2),#kp_kart td:nth-child(n+4){white-space:nowrap}
#kp_kart td:nth-child(1){width:100px}#kp_kart td:nth-child(2){width:130px}
#content:has(.bayar-mark) .head h1{font-size:26px;letter-spacing:.2px}
#content:has(.bayar-mark) .head p{color:var(--muted)}
/* tab */
#content:has(.bayar-mark) .dl-chips{display:inline-flex;gap:4px;padding:5px;background:#e8edf6;border-radius:14px;margin:6px 0 20px}
#content:has(.bayar-mark) .dl-chips button{background:transparent;color:#5b6b85;border-radius:10px;padding:9px 20px;font-size:13px;font-weight:700;transition:.2s}
#content:has(.bayar-mark) .dl-chips button.on{background:#fff;color:var(--blue);box-shadow:0 3px 10px #1729431f}
/* kartu ringkasan */
#content:has(.bayar-mark) .metrics{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin:0 0 20px}
#content:has(.bayar-mark) .metrics{grid-template-columns:repeat(2,1fr)}
#content:has(.bayar-mark) .metric{position:relative;overflow:hidden;background:#fff;border:1px solid var(--line);border-radius:16px;padding:16px 18px 16px 22px;box-shadow:0 8px 24px #17294310}
#content:has(.bayar-mark) .metric::before{content:"";position:absolute;left:0;top:0;bottom:0;width:5px;background:var(--c,var(--blue))}
#content:has(.bayar-mark) .metric small{display:block;color:var(--muted);font-size:12px;font-weight:700;letter-spacing:.3px;margin-bottom:6px}
#content:has(.bayar-mark) .metric strong{font-size:21px;color:var(--ink);font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
/* panel + toolbar */
#content:has(.bayar-mark)>.panel{border-radius:18px;box-shadow:0 10px 30px #17294312;padding:20px 22px}
#content:has(.bayar-mark) .toolbar{display:flex;gap:10px;align-items:center;margin-bottom:16px;flex-wrap:wrap}
#content:has(.bayar-mark) .toolbar input:not([type=checkbox]){flex:1;min-width:220px;max-width:380px;height:44px;border-radius:12px;border:1px solid var(--line);background:#f7f9fd
  url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='%239aa6b8' stroke-width='2.2' stroke-linecap='round'%3E%3Ccircle cx='11' cy='11' r='7'/%3E%3Cpath d='M20 20l-3.5-3.5'/%3E%3C/svg%3E") no-repeat 13px center;padding:0 14px 0 40px}
#content:has(.bayar-mark) .toolbar input:focus{outline:0;border-color:var(--blue);box-shadow:0 0 0 3px #2858c72b;background-color:#fff}
#content:has(.bayar-mark) .toolbar button{height:44px;border-radius:12px;padding:0 18px}
/* tabel */
#content:has(.bayar-mark) .tablewrap{border:1px solid var(--line);border-radius:14px;overflow:auto}
html body #content:has(.bayar-mark) table th{background:#f1f5fb!important;color:#53637c!important;font-size:11px;text-transform:uppercase;letter-spacing:.7px;
  padding:12px 8px;border-bottom:1px solid var(--line);letter-spacing:.4px;white-space:nowrap}
#content:has(.bayar-mark) table td{padding:12px 8px;font-size:13px;color:#2a3a52;border-bottom:1px solid #eef1f7;font-variant-numeric:tabular-nums}
#content:has(.bayar-mark) table tbody tr:last-child td{border-bottom:0}
#content:has(.bayar-mark) table tbody tr{transition:background .15s}
#content:has(.bayar-mark) table tbody tr:hover{background:#f5f8ff}
#rows td:first-child{font-weight:700;color:var(--ink);white-space:nowrap}
#content:has(.bayar-mark) #rows td:nth-child(5),#content:has(.bayar-mark) #rows td:nth-child(6){text-align:right;font-weight:600;white-space:nowrap}
.by-pil{display:inline-block;padding:4px 11px;border-radius:99px;font-size:11px;font-weight:700;letter-spacing:.3px;background:#eef1f7;color:#52627a}
.by-pil.x{background:#fdecee;color:#b02a37}
/* tombol aksi */
#rows td:last-child{white-space:nowrap}
#content:has(.bayar-mark) #rows td:nth-child(3){width:230px;max-width:230px;white-space:normal;overflow-wrap:anywhere;line-height:1.35}
#content:has(.bayar-mark) #rows td:nth-child(7){max-width:120px;overflow-wrap:anywhere}
#rows td:last-child button{border-radius:9px;transition:.15s;margin-left:2px}
#rows td:last-child button:hover{transform:translateY(-1px);box-shadow:0 4px 10px #17294320}
/* form catat pembayaran */
#content:has(.bayar-mark) .byr{max-width:980px}
#content:has(.bayar-mark) .byr-judul span{background:linear-gradient(135deg,#3b6fe0,#2858c7);box-shadow:0 4px 10px #2858c744;width:28px;height:28px;font-size:13px}
#content:has(.bayar-mark) .byr .panel{margin-bottom:18px}
#content:has(.bayar-mark) .byr-hitung{background:linear-gradient(135deg,#f5f8ff,#eaf1ff);border:1px solid #d9e5fb;border-radius:14px;padding:14px 16px}
#content:has(.bayar-mark) .byr-tabel{border:1px solid var(--line);border-radius:14px}
#content:has(.bayar-mark) .byr .actions{justify-content:flex-end;gap:10px}
#content:has(.bayar-mark) .byr .actions button:not(.alt){background:linear-gradient(135deg,#3b6fe0,#2858c7);box-shadow:0 8px 18px #2858c744;padding:13px 26px}
@media(max-width:520px){#content:has(.bayar-mark) .metrics{grid-template-columns:1fr}#content:has(.bayar-mark) .dl-chips{display:flex}#content:has(.bayar-mark) .dl-chips button{flex:1;padding:9px 8px}}`;
const st=document.createElement('style');st.id='bayarCss';st.textContent=CSS;document.head.appendChild(st);

function tandai(){const c=$('content');if(c&&!c.querySelector('.bayar-mark'))c.insertAdjacentHTML('afterbegin','<i class="bayar-mark" hidden></i>')}

/* Riwayat Pembayaran: tambah kartu ringkasan dan label status.
   Isi tabel dan pembagian halaman tetap diurus app.js (bayarInit, filterKolom, payHalaman). */
function hias(){
  const c=$('content');if(!c||!$('rows')||c.querySelector('.by-kpi'))return;
  const kpi=`<div class="kps by-kpi"><div class="kps-k h"><div class="kps-i"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/></svg></div><div class="kps-t"><small>Jumlah pembayaran</small><strong></strong><span>tercatat</span></div></div>
    <div class="kps-k u"><div class="kps-i"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="3"/></svg></div><div class="kps-t"><small>Uang diterima</small><strong></strong><span></span></div></div>
    <div class="kps-k p"><div class="kps-i"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 5 5 19"/><circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/></svg></div><div class="kps-t"><small>Potongan / selisih</small><strong></strong><span>ikut melunasi Nota</span></div></div>
    <div class="kps-k b kps-total"><div class="kps-i"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></svg></div><div class="kps-t"><small>Total pelunasan</small><strong></strong><span>uang diterima + potongan</span></div></div></div>`;
  const panel=c.querySelector(':scope>.panel');if(panel)panel.insertAdjacentHTML('beforebegin',kpi);
  ringkas();
  c.querySelectorAll('#rows td').forEach(td=>{const t=td.textContent.trim().toUpperCase();
    if(t==='POSTED'||t==='BATAL')td.innerHTML=`<span class="by-pil${t==='BATAL'?' x':''}">${t==='POSTED'?'TERCATAT':'BATAL'}</span>`});
}

/* Angka kartu mengikuti filter: dihitung dari semua baris yang cocok (bukan hanya halaman yang tampil). */
function ringkas(){
  const k=document.querySelector('#content .by-kpi');if(!k||!$('rows'))return;
  const semua=[...document.querySelectorAll('#rows tr[data-id]')],cocok=semua.filter(t=>t.dataset.cocok!=='0'),pilih=cocok.filter(t=>PAY_SEL.has(t.dataset.id)),ids=new Set((pilih.length?pilih:cocok).map(t=>t.dataset.id));
  const data=(PAY_ROWS||[]).filter(r=>ids.has(String(r.payment_id)));
  const ok=data.filter(r=>String(r.status||'').toUpperCase()==='POSTED'),jml=f=>ok.reduce((s,r)=>s+Number(f(r)||0),0);
  const isi=(kl,v)=>{k.querySelector('.'+kl+' strong').textContent=v};
  isi('h',ok.length.toLocaleString('id-ID'));isi('u',money(jml(r=>r.nominal)));isi('p',money(jml(r=>potongan(r))));isi('b',money(jml(r=>r.nominal)+jml(r=>potongan(r))));
  k.querySelector('.h span').textContent=pilih.length?pilih.length+' baris dipilih':'tercatat';
  k.querySelector('.u span').textContent=pilih.length?'total yang dicentang':cocok.length<semua.filter(t=>t.dataset.st!=='BATAL').length?'total sesuai filter':'total semua pembayaran';
}
// Filter, pindah halaman, dan centang di app.js selalu memanggil payTandai, jadi kartu dihitung ulang di sini.
const tandaiAsli=payTandai;
payTandai=function(){tandaiAsli.apply(this,arguments);ringkas()};

const listAsli=listPage;
listPage=async function(page){
  const r=await listAsli.apply(this,arguments);
  if(page==='payments'&&store('mj_page')==='payments'&&PL_TAB==='riwayat'&&$('rows')){tandai();hias()}
  return r;
};
const kpAsli=kpDaftar;
kpDaftar=function(){kpAsli.apply(this,arguments);tandai()};
const bukaAsli=kpBuka;
kpBuka=function(){bukaAsli.apply(this,arguments);tandai();const c=$('content');if(c&&!c.querySelector('.kartu-mark'))c.insertAdjacentHTML('afterbegin','<i class="kartu-mark" hidden></i>')};
const formAsli=paymentForm;
paymentForm=function(){formAsli.apply(this,arguments);tandai()};
})();
