/* Tampilan baru menu Pembayaran: Riwayat, Kartu Piutang, dan form Catat Pembayaran.
   Hapus baris <script src="bayar.js"> di index.html untuk kembali ke tampilan lama. */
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
.by-kpi,#content:has(.bayar-mark) .metrics{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin:0 0 20px}
#content:has(.bayar-mark) .metrics{grid-template-columns:repeat(2,1fr)}
.by-kpi>div,#content:has(.bayar-mark) .metric{position:relative;overflow:hidden;background:#fff;border:1px solid var(--line);border-radius:16px;padding:16px 18px 16px 22px;box-shadow:0 8px 24px #17294310}
.by-kpi>div::before,#content:has(.bayar-mark) .metric::before{content:"";position:absolute;left:0;top:0;bottom:0;width:5px;background:var(--c,var(--blue))}
.by-kpi small,#content:has(.bayar-mark) .metric small{display:block;color:var(--muted);font-size:12px;font-weight:700;letter-spacing:.3px;margin-bottom:6px}
.by-kpi strong,#content:has(.bayar-mark) .metric strong{font-size:21px;color:var(--ink);font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.by-kpi span{display:block;margin-top:4px;font-size:12px;color:var(--muted)}
.by-kpi>div{--c:#c9d4ea}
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
@media(max-width:900px){.by-kpi{grid-template-columns:repeat(2,1fr)}}
@media(max-width:520px){.by-kpi,#content:has(.bayar-mark) .metrics{grid-template-columns:1fr}#content:has(.bayar-mark) .dl-chips{display:flex}#content:has(.bayar-mark) .dl-chips button{flex:1;padding:9px 8px}}`;
const st=document.createElement('style');st.id='bayarCss';st.textContent=CSS;document.head.appendChild(st);

/* ===== Tabel berhalaman, tampilan dan pengaturannya sama dengan daftar Surat Jalan ===== */
const PG={};
const fmt=v=>v.toLocaleString('id-ID');
function pgBuat(id,body,rows,kosong,kolom,head,foot){
  const lama=PG[id];
  PG[id]={body,rows,kosong,kolom,head:head||'',foot:foot||'',page:1,size:lama?lama.size:Number(pref('mj_size'))||25};
  const tb=$(body);if(!tb)return;
  const wrap=tb.closest('.tablewrap');
  if(wrap&&!$('pg_'+id))wrap.insertAdjacentHTML('afterend','<div class="dl-pager" id="pg_'+id+'"></div>');
  pgRender(id);
}
function pgRender(id,semua){
  const s=PG[id],tb=s&&$(s.body);if(!tb)return;
  const n=s.rows.length,hal=Math.max(1,Math.ceil(n/s.size));s.page=Math.min(Math.max(1,s.page),hal);
  const awal=(s.page-1)*s.size,isi=semua?s.rows:s.rows.slice(awal,awal+s.size);
  tb.innerHTML=n?s.head+isi.join('')+s.foot:`<tr><td class="empty" colspan="${s.kolom}">${s.kosong}</td></tr>`;
  const pg=$('pg_'+id);if(!pg)return;
  pg.innerHTML=`<span>Menampilkan ${n?fmt(awal+1):0}–${fmt(Math.min(awal+s.size,n))} dari ${fmt(n)}</span><div>Baris <select onchange="pgUkuran('${id}',this.value)">${[10,25,50,100].map(v=>`<option${v===s.size?' selected':''}>${v}</option>`).join('')}</select><button class="alt" ${s.page<=1?'disabled':''} onclick="pgGo('${id}',-1)">‹ Sebelumnya</button><span>Hal. ${s.page} / ${hal}</span><button class="alt" ${s.page>=hal?'disabled':''} onclick="pgGo('${id}',1)">Berikutnya ›</button></div>`;
}
window.pgGo=(id,n)=>{PG[id].page+=n;pgRender(id)};
window.pgUkuran=(id,v)=>{pref('mj_size',v);PG[id].size=Number(v);PG[id].page=1;pgRender(id)};
addEventListener('beforeprint',()=>Object.keys(PG).forEach(i=>pgRender(i,true)));
addEventListener('afterprint',()=>Object.keys(PG).forEach(i=>pgRender(i)));
const barisDari=tb=>[...tb.children].filter(r=>!r.querySelector(':scope>td.empty')).map(r=>r.outerHTML);

function tandai(){const c=$('content');if(c&&!c.querySelector('.bayar-mark'))c.insertAdjacentHTML('afterbegin','<i class="bayar-mark" hidden></i>')}

function hias(){
  const c=$('content');if(!c||!$('rows')||c.querySelector('.by-kpi'))return;
  const ok=(PAY_ROWS||[]).filter(r=>String(r.status||'').toUpperCase()==='POSTED'),batal=(PAY_ROWS||[]).length-ok.length;
  const jml=(a,f)=>a.reduce((s,r)=>s+Number(f(r)||0),0);
  const kpi=`<div class="by-kpi"><div class="h"><small>JUMLAH PEMBAYARAN</small><strong>${ok.length.toLocaleString('id-ID')}</strong><span>tercatat</span></div>
    <div class="u"><small>UANG DITERIMA</small><strong>${money(jml(ok,r=>r.nominal))}</strong><span>total semua pembayaran</span></div>
    <div class="p"><small>POTONGAN / SELISIH</small><strong>${money(jml(ok,r=>potongan(r)))}</strong><span>ikut melunasi Nota</span></div>
    <div class="b"><small>DIBATALKAN</small><strong>${batal.toLocaleString('id-ID')}</strong><span>tidak dihitung</span></div></div>`;
  const panel=c.querySelector(':scope>.panel');if(panel)panel.insertAdjacentHTML('beforebegin',kpi);
  c.querySelectorAll('#rows td').forEach(td=>{const t=td.textContent.trim().toUpperCase();
    if(t==='POSTED'||t==='BATAL')td.innerHTML=`<span class="by-pil${t==='BATAL'?' x':''}">${t==='POSTED'?'TERCATAT':'BATAL'}</span>`});
  const tr=[...$('rows').children];
  RIW={semua:tr.map(r=>r.outerHTML),teks:tr.map(r=>r.innerText.toLowerCase())};
  pgBuat('bayar','rows',RIW.semua,'Tidak ada data.',9);
}
let RIW=null;
const filterAsli=filterRows;
filterRows=function(){
  if(!RIW||!$('pg_bayar'))return filterAsli.apply(this,arguments);
  const q=($('q').value||'').toLowerCase();
  pgBuat('bayar','rows',RIW.semua.filter((_,i)=>RIW.teks[i].includes(q)),'Tidak ada data.',9);
};

const listAsli=listPage;
listPage=async function(page){
  const r=await listAsli.apply(this,arguments);
  if(page==='payments'&&store('mj_page')==='payments'&&PL_TAB==='riwayat'&&$('rows')){tandai();hias()}
  return r;
};
const isiAsli=kpIsi;
kpIsi=function(){isiAsli.apply(this,arguments);const tb=$('kp_rows');if(!tb)return;
  const kosong=(tb.querySelector('td.empty')||{}).textContent||'Tidak ada piutang.';
  pgBuat('kp','kp_rows',barisDari(tb),kosong,6)};
const kartuAsli=kpIsiKartu;
kpIsiKartu=function(){kartuAsli.apply(this,arguments);
  const tb=document.querySelector('#kp_kartu tbody');if(!tb)return;tb.id='kp_kart_tb';
  const r=[...tb.children];if(r.length<3)return;
  pgBuat('kpk','kp_kart_tb',r.slice(1,-1).map(x=>x.outerHTML),'Tidak ada transaksi.',6,r[0].outerHTML,r[r.length-1].outerHTML)};
const kpAsli=kpDaftar;
kpDaftar=function(){kpAsli.apply(this,arguments);tandai()};
const bukaAsli=kpBuka;
kpBuka=function(){bukaAsli.apply(this,arguments);tandai();const c=$('content');if(c&&!c.querySelector('.kartu-mark'))c.insertAdjacentHTML('afterbegin','<i class="kartu-mark" hidden></i>')};
const formAsli=paymentForm;
paymentForm=function(){formAsli.apply(this,arguments);tandai()};
})();
