let TOKEN='',USER=null,BOOT=null;
const $=id=>document.getElementById(id);

/* ===== Dialog kustom (pengganti alert/confirm/prompt bawaan browser) + tata letak form Nota ===== */
(function(){const st=document.createElement('style');st.textContent=`
.mjdlg{position:fixed;inset:0;background:rgba(15,23,42,.45);display:flex;align-items:center;justify-content:center;z-index:99999;padding:16px}
.mjdlg .box{background:#fff;border-radius:14px;box-shadow:0 20px 50px rgba(0,0,0,.25);padding:22px 22px 16px;width:100%;max-width:400px;font-size:14px;color:#1e293b}
.mjdlg .msg{white-space:pre-line;line-height:1.5;margin-bottom:16px}
.mjdlg input{width:100%;box-sizing:border-box;margin-bottom:16px;text-align:center}
.mjdlg .btns{display:flex;justify-content:flex-end;gap:8px}
#content .ivgrid{display:grid;grid-template-columns:1fr 1fr 2fr 1fr;gap:14px 16px;align-items:end}
#content .ivgrid .field{margin:0;min-width:0}
#content .ivgrid .field label{display:block;margin-bottom:6px;text-align:center}
#content .ivgrid .field input,#content .ivgrid .field select{width:100%;box-sizing:border-box;height:42px;text-align:center;text-align-last:center}
#content .ivgrid{grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(0,2fr) minmax(0,1fr)}
#content .ivgrid .field.wide{grid-column:auto}
#content .ivgrid .field.wide input,#content .ivgrid .field.wide select{text-align:left;text-align-last:left;padding-left:14px}
.ddwrap{position:relative;width:100%}
.ddwrap input[type=date]{position:absolute;inset:0;width:100%;height:100%;opacity:0;margin:0;cursor:pointer}
.ddshow{box-sizing:border-box;width:100%;min-height:40px;height:100%;border:1px solid #cbd5e1;border-radius:10px;background:#fff;display:flex;align-items:center;justify-content:center;padding:0 30px 0 12px;position:relative;font:inherit;color:#000}
.ddshow.empty{color:#757575}
.ddshow::after{content:'\\1F4C5';position:absolute;right:10px;font-size:13px;opacity:1}
#content .ivgrid .ddshow{height:42px}
@media(max-width:760px){#content .ivgrid{grid-template-columns:1fr 1fr}#content .ivgrid .field.wide{grid-column:1/-1}}
#content .ivform,#content .head:has(+.ivform){max-width:1100px;margin-left:auto;margin-right:auto}
#content table.ivsj{width:100%}
#iv_delivery_list .tablewrap{max-height:380px;overflow:auto}
#content table.ivsj th{position:sticky;top:0;z-index:1;background:#f8fafc}
#content table.ivhrg{width:100%;table-layout:fixed}
#content table.ivhrg th:nth-child(1){width:13%}
#content table.ivhrg th:nth-child(3){width:14%}
#content table.ivhrg th:nth-child(4){width:22%}
#content table.ivhrg th:nth-child(5){width:20%}
#content table.ivhrg td{vertical-align:middle;overflow-wrap:anywhere}
#content table.ivhrg td:nth-child(1),#content table.ivhrg td:nth-child(3),#content table.ivhrg th{text-align:center}
#content table.ivhrg td:nth-child(4) input{width:100%;box-sizing:border-box;text-align:right}
#content table.ivhrg td:nth-child(5){text-align:right;white-space:nowrap}
#content table.ivhrg th:nth-child(2){text-align:left}
#content table.ivhrg tfoot td{border:0;padding-top:6px;padding-bottom:6px;font-weight:600}
#content table.ivhrg tfoot tr:first-child td{border-top:1px solid #e2e8f0;padding-top:12px}
#content table.ivhrg tfoot td.tl{text-align:left}
#content table.ivhrg tfoot td.tv{text-align:right;white-space:nowrap}
#content table.ivhrg tfoot tr.tot td{font-weight:700;padding-bottom:12px}
#content table.ivsj th,#content table.ivsj td{text-align:center;vertical-align:middle}
#content table.ivsj input[type=checkbox]{margin:0 auto;display:block}
html{overflow-y:scroll}
`;document.head.appendChild(st)})();
(function(){
  const fmt=v=>{const m=String(v||'').match(/^(\d{4})-(\d{2})-(\d{2})/);return m?m[3]+'/'+m[2]+'/'+m[1]:''};
  const proto=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value');
  function enhance(el){
    if(el.dataset.dd)return;el.dataset.dd='1';
    const w=document.createElement('div'),shown=document.createElement('div');w.className='ddwrap';shown.className='ddshow';
    el.parentNode.insertBefore(w,el);w.appendChild(shown);w.appendChild(el);
    const upd=()=>{const t=fmt(el.value);shown.textContent=t||'dd/mm/yyyy';shown.classList.toggle('empty',!t)};
    Object.defineProperty(el,'value',{get(){return proto.get.call(this)},set(v){proto.set.call(this,v);upd()},configurable:true});
    el.addEventListener('input',upd);el.addEventListener('change',upd);
    el.addEventListener('click',()=>{try{el.showPicker()}catch(e){}});
    upd();
  }
  const scan=()=>document.querySelectorAll('input[type=date]:not([data-dd])').forEach(enhance);
  new MutationObserver(scan).observe(document.documentElement,{childList:true,subtree:true});scan();
})();
function mjDialog(msg,mode,def){return new Promise(res=>{
  const o=document.createElement('div');o.className='mjdlg noprint';
  o.innerHTML='<div class="box"><div class="msg"></div>'+(mode==='prompt'?'<input id="mjdlgIn">':'')+'<div class="btns">'+(mode!=='alert'?'<button class="alt" data-v="0">Batal</button>':'')+'<button data-v="1">OK</button></div></div>';
  o.querySelector('.msg').textContent=String(msg==null?'':msg);
  const inp=o.querySelector('input');if(inp)inp.value=def==null?'':def;
  const done=ok=>{o.remove();res(mode==='prompt'?(ok?inp.value:null):ok)};
  o.querySelectorAll('button').forEach(b=>b.onclick=()=>done(b.dataset.v==='1'));
  o.addEventListener('keydown',e=>{if(e.key==='Escape')done(false);if(e.key==='Enter')done(true)});
  document.body.appendChild(o);(inp||o.querySelector('button[data-v="1"]')).focus();if(inp)inp.select()})}
window.alert=m=>{mjDialog(m,'alert')};
const konfirmasi=m=>mjDialog(m,'confirm'),tanya=(m,d)=>mjDialog(m,'prompt',d);
const TITLES={dashboard:'Dashboard',customers:'Data Customer',drivers:'Data Sopir',deliveries:'Surat Jalan',invoices:'Invoice / Nota',payments:'Pembayaran',reports:'Laporan',settings:'Pengaturan'};
const SHEETS={customers:'Customers',drivers:'Drivers',deliveries:'Delivery_Header',invoices:'Invoice_Header',payments:'Payments'};
// Alamat Web App (Apps Script) - isi dengan URL yang berakhiran /exec
const API_URL='https://script.google.com/macros/s/AKfycbzvgD_z5D4DGddTjxQ2ksOGyBY8VsD7N1hCwowtgRQ2jpLIiPm5vyTBZMvy_3gtxgFy9w/exec';
/* ===== Cache: data menu langsung tampil, lalu diperbarui di latar belakang ===== */
const CACHE=new Map(),CACHE_MS=120000,SEGAR_MS=30000,SIMPAN='mj_cache';
let GEN=0;
try{JSON.parse(sessionStorage.getItem(SIMPAN)||'[]').forEach(([k,v])=>CACHE.set(k,{t:0,v,p:Promise.resolve(v)}))}catch(e){}
function simpanCache(){try{sessionStorage.setItem(SIMPAN,JSON.stringify([...CACHE].filter(([k,c])=>c.v!==undefined&&langsung(...JSON.parse(k))).map(([k,c])=>[k,c.v])))}catch(e){store(SIMPAN,null)}}
function segarkan(){GEN++;CACHE.clear();SIAP.clear();store(SIMPAN,null)}
// Daftar menu boleh tampil dari data terakhir. Data untuk diedit/dicetak tidak.
function langsung(fn,args){if(fn==='webInvoiceHarga'&&args[1].invoice_id==='+')return false;return ['webDashboard','webList','webReports'].includes(fn)||(fn==='webInvoiceHarga'&&['*','#','+'].includes(args[1].invoice_id))||(fn==='webPengaturan'&&['getCompany','listUsers','getNomor','backupStatus'].includes(args[1]))}
function ambil(key,fn,args,lama){const gen=GEN,c={t:Date.now(),v:lama&&lama.v,p:null},minta=send(fn,...args);
  c.p=lama&&lama.v!==undefined?lama.p:minta;CACHE.set(key,c);
  minta.then(v=>{if(gen!==GEN)return;const berubah=lama&&lama.v!==undefined&&JSON.stringify(v)!==JSON.stringify(lama.v);c.v=v;c.p=minta;simpanCache();if(berubah)tampilUlang(fn,args,JSON.parse(JSON.stringify(v)))},
    ()=>{if(CACHE.get(key)===c)lama?CACHE.set(key,lama):CACHE.delete(key)});
  return c}
function api(fn,...args){
  const baca=langsung(fn,args)||(fn==='webInvoiceHarga'&&args[1].invoice_id==='+')||['webGetDocument','webPrintDoc','webPaymentHistory'].includes(fn);
  const netral=['webLogin','webBootstrap','webNextNumber','webGetPaymentInvoices'].includes(fn)||(fn==='webPengaturan'&&['listUsers','getNomor','backupStatus'].includes(args[1]))||(fn==='webInvoiceHarga'&&args[1].invoice_id&&!args[1].prices);
  if(!baca)return netral?send(fn,...args):send(fn,...args).finally(()=>{segarkan();if(fn!=='webLogout')setTimeout(siapkanData,0)});
  const key=JSON.stringify([fn,args]);let c=CACHE.get(key);
  if(!c||(!langsung(fn,args)&&Date.now()-c.t>CACHE_MS))c=ambil(key,fn,args);
  else if(langsung(fn,args)&&Date.now()-c.t>SEGAR_MS)c=ambil(key,fn,args,c);
  return c.p.then(v=>v===undefined?v:JSON.parse(JSON.stringify(v)));
}
// Perbarui layar hanya bila halaman itu masih dibuka dan user tidak sedang mengisi sesuatu.
function tampilUlang(fn,args,v){if(!TOKEN)return;const page=store('mj_page'),fokus=document.activeElement;
  if($('content').contains(fokus)&&/INPUT|SELECT|TEXTAREA/.test(fokus.tagName))return;
  if(page==='dashboard'&&(fn==='webDashboard'||(fn==='webReports'&&args[1].start_date===dbFilter().start_date&&!args[1].customer_id)))dashboard();
  else if(fn==='webPengaturan'&&page==='settings'){
    if(args[1]==='getNomor'&&$('no_tahun')&&+$('no_tahun').value===v.tahun)tampilNomor(v);
    else if(args[1]==='backupStatus'&&$('bkPanel'))tampilBackup(v)}
  else if(fn==='webInvoiceHarga'&&args[1].invoice_id==='#'&&page==='invoices'&&$('dRows')&&DOCSTATE.invoices)dRender(page);
  else if(fn==='webList'&&page==='customers'&&args[1]===SHEETS.customers){if($('pl_rows'))plIsi(v)}
  else if(fn==='webList'&&SHEETS[page]===args[1]){
    if(DOCS[page]){if($('dRows')&&DOCSTATE[page]){DOCSTATE[page].rows=dSort(v);dRender(page)}}
    else if($('rows')&&$('q')&&!$('q').value&&!document.querySelector('.cf-in:focus,#rg_pop'))listPage(page)}
  else if(fn==='webReports'&&page==='reports'&&$('r_start')&&$('r_start').value===args[1].start_date&&$('r_end').value===args[1].end_date&&!args[1].customer_id){REPORT_DATA=v;renderReports(v)}
}
// Ambil data semua menu di latar belakang.
function siapkanData(){if(!TOKEN)return;
  if(!piutangSegar())piutangAmbil().catch(()=>{});
  api('webList',TOKEN,SHEETS.deliveries).then(muatSJ).catch(()=>{});
  [['webDashboard'],['webReports',dbFilter()],...Object.values(SHEETS).map(x=>['webList',x]),['webPengaturan','getCompany'],['webInvoiceHarga',{invoice_id:'#'}],['webInvoiceHarga',{invoice_id:'+'}],['webInvoiceHarga',{invoice_id:'*'}],...(USER&&USER.role==='ADMIN'?[['webPengaturan','listUsers'],['webPengaturan','getNomor',{tahun:new Date().getFullYear()}],['webPengaturan','backupStatus']]:[])]
    .forEach(([fn,...a])=>api(fn,TOKEN,...a).catch(()=>{}));
  const hari=dISO(new Date());['SURAT_JALAN','INVOICE'].forEach(t=>api('webNextNumber',TOKEN,t,hari).then(n=>{if(!MENYIMPAN.size)NOMOR[t+hari.slice(0,4)]=String(n)}).catch(()=>{}))}
// Pesan dari server memakai kata Pelanggan; di layar ditampilkan Customer.
function istilah(t){return String(t).replace(/"[^"]*"|\bpelanggan\b/gi,m=>m[0]==='"'?m:m[0]==='P'?'Customer':'customer')}
function send(fn,...args){
  return callApi(fn,...args).catch(e=>{if(TOKEN&&fn!=='webLogout'&&/Sesi (telah berakhir|tidak ditemukan)/.test(e.message))showLogin(e.message);e.message=istilah(e.message);throw e});
}
function callApi(fn,...args){
  if(window.google&&google.script&&google.script.run){ // bila dibuka dari dalam Apps Script
    return new Promise((ok,no)=>{const r=google.script.run.withSuccessHandler(ok).withFailureHandler(e=>no(new Error(e&&e.message?e.message:String(e))));r[fn](...args)});
  }
  if(!API_URL.startsWith('https://'))return Promise.reject(new Error('URL Web App belum diisi di app.js.'));
  return fetch(API_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(fn==='webInvoiceHarga'?{action:'invoiceHarga',token:args[0],data:args[1]}:fn==='webPengaturan'?{action:'pengaturan',token:args[0],op:args[1],data:args[2]}:{action:'rpc',fn:fn,args:args})})
    .then(res=>res.text())
    .then(t=>{let j;try{j=JSON.parse(t)}catch(e){throw new Error('Server tidak menjawab dengan benar. Periksa URL dan akses deployment (Anyone).')}
      if(!j.success)throw new Error(j.message||'Terjadi kesalahan.');return j.data})
    .catch(e=>{throw e instanceof TypeError?new Error('Tidak dapat terhubung ke server. Periksa koneksi internet.'):e});
}
function esc(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"\'":'&#39;'}[c]))}
/* Angka format Indonesia: titik = ribuan, koma = desimal. */
function angka(v){return Number(String(v??'').replace(/\./g,'').replace(',','.'))||0}
function angkaTeks(v){return v===''||v===null||v===undefined?'':Number(v).toLocaleString('id-ID',{maximumFractionDigits:4})}
function rapikan(teks){const [bulat,...des]=teks.replace(/[^\d,]/g,'').split(',');const b=bulat.replace(/^0+(?=\d)/,'').replace(/\B(?=(\d{3})+(?!\d))/g,'.');return des.length?(b||'0')+','+des.join('').slice(0,4):b}
// Fase capture: angka dirapikan sebelum total dihitung.
document.addEventListener('input',e=>{const el=e.target;if(!el.matches||!el.matches('[data-angka]'))return;
  const posisi=el.value.slice(0,el.selectionStart).replace(/[^\d,]/g,'').length;el.value=rapikan(el.value);
  let i=0,n=0;while(i<el.value.length&&n<posisi){if(el.value[i]!=='.')n++;i++}el.setSelectionRange(i,i)},true);
function money(v){return new Intl.NumberFormat('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0}).format(Number(v||0))}
/* ===== Sesi: tetap masuk saat halaman di-refresh ===== */
// Di HP, login diingat walau aplikasi ditutup (sampai tombol Keluar ditekan atau sesi server habis). Di komputer tidak berubah.
const diHp=(()=>{try{return matchMedia('(pointer:coarse)').matches}catch(e){return false}})();
function store(k,v){try{const s=diHp&&(k==='mj_token'||k==='mj_page')?localStorage:sessionStorage;if(v===undefined)return s.getItem(k);v===null?s.removeItem(k):s.setItem(k,v)}catch(e){}return null}
function pref(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){}return null}
async function enterApp(page){BOOT=await api('webBootstrap',TOKEN);USER=BOOT.user||USER;document.documentElement.classList.remove('memulihkan');$('loginScreen').classList.add('hidden');$('appScreen').classList.remove('hidden');$('userLabel').textContent=(USER.nama||USER.username)+' · '+USER.role;$('sideUser').textContent=(USER.nama||USER.username)+' · '+USER.role;if(!TITLES[page])page='dashboard';await go(page,document.querySelector('.nav button[data-page="'+page+'"]'));siapkanData()}
function showLogin(msg){SJ_ITEM={};document.documentElement.classList.remove('memulihkan');segarkan();piutangKosongkan();TOKEN='';USER=null;BOOT=null;store('mj_token',null);store('mj_page',null);closePrint();$('appScreen').classList.add('hidden');$('loginScreen').classList.remove('hidden');$('password').value='';$('loginError').textContent=msg||''}
async function login(){ $('loginError').textContent='';$('loginBtn').disabled=true;document.documentElement.classList.add('masuk');try{let r=await api('webLogin',$('username').value,$('password').value);TOKEN=r.token;USER=r.user;store('mj_token',TOKEN);await enterApp('dashboard')}catch(e){$('loginError').textContent=e.message}finally{$('loginBtn').disabled=false;document.documentElement.classList.remove('masuk')}}
async function restoreSession(){const t=store('mj_token');if(!t)return;TOKEN=t;$('loginBtn').disabled=true;$('loginError').textContent='Memulihkan sesi...';try{await enterApp(store('mj_page')||'dashboard');$('loginError').textContent=''}catch(e){if(/sesi/i.test(e.message))showLogin(e.message);else $('loginError').textContent=e.message+' Refresh halaman untuk mencoba lagi.'}finally{$('loginBtn').disabled=false;document.documentElement.classList.remove('memulihkan')}}
$('username').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();$('password').focus()}});
$('password').addEventListener('keydown',e=>{if(e.key==='Enter')login()});
async function logout(){try{await api('webLogout',TOKEN)}catch(e){}showLogin()}
async function go(page,btn){rgTutup();if(page==='customers'){PL_FLT={};PL_PG.page=1;PL_SEL=new Set()}if(page==='payments'){PAY_FLT={};PAY_SEL=new Set();PAY_PG.page=1;KP_FLT={};KP_SEL='';KP_SEMUA=false;KP_PG.page=1}document.querySelectorAll('.nav button').forEach(x=>x.classList.remove('active'));if(btn)btn.classList.add('active');$('title').textContent=TITLES[page];$('sidebar').classList.remove('open');store('mj_page',page);if(window.resetLaporan)resetLaporan();window.scrollTo(0,0);if(page==='settings')return settings();if(page==='dashboard')return dashboard();if(page==='reports')return reports();return listPage(page)}
function header(title,desc,button=''){return `<div class="head"><div><h1>${title}</h1><p>${desc}</p></div>${button}</div>`}
/* ===== Dashboard ===== */
// Grafik dan daftar memakai data Laporan 6 bulan terakhir (bulan berjalan + 5 bulan sebelumnya).
function dbFilter(){const t=new Date();return {start_date:dISO(new Date(t.getFullYear(),t.getMonth()-5,1)),end_date:dISO(new Date(t.getFullYear(),t.getMonth()+1,0)),customer_id:''}}
function dbRingkas(v){v=Number(v||0);const a=Math.abs(v),f=(n,s)=>n.toLocaleString('id-ID',{maximumFractionDigits:1})+' '+s;return a>=1e9?f(v/1e9,'M'):a>=1e6?f(v/1e6,'jt'):a>=1e3?f(v/1e3,'rb'):v.toLocaleString('id-ID')}
const DB_IKON={customers:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.3-5.5 6.5-5.5s5.7 1.9 6.5 5.5M16 5a3.5 3.5 0 0 1 0 6.5M18 15c1.9.7 3 2.4 3.5 5"/>',
  deliveries:'<path d="M2 6h11v10H2zM13 10h4l4 3.5V16h-8"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
  invoices:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/>',
  payments:'<rect x="2.5" y="6" width="19" height="13" rx="2.5"/><path d="M2.5 10.5h19M6 15h4"/>'};
function dbIkon(n){return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${DB_IKON[n]}</svg>`}
function dbKartu(page,warna,judul,v){return `<button class="db-stat ${warna}" onclick="dbBuka('${page}')"><span class="db-ikon">${dbIkon(page)}</span><span><small>${judul}</small><strong>${Number(v||0).toLocaleString('id-ID')}</strong></span></button>`}
function dbNav(page){return document.querySelector('.nav button[data-page="'+page+'"]')}
function dbBuka(page){go(page,dbNav(page))}
async function dbBuat(page){await go(page,dbNav(page));if(store('mj_page')!==page)return;({deliveries:deliveryForm,invoices:invoiceForm,payments:paymentForm})[page]()}
async function dashboard(){const el=$('content');if(!el.querySelector('.db'))el.innerHTML='<div class="muted">Memuat dashboard...</div>';
  try{const d=await api('webDashboard',TOKEN);if(store('mj_page')!=='dashboard')return;
    const jam=new Date().getHours(),salam=jam<11?'Selamat pagi':jam<15?'Selamat siang':jam<18?'Selamat sore':'Selamat malam';
    const hari=new Date().toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
    el.innerHTML=`<div class="db"><div class="db-hero"><div><span class="db-tgl">${esc(hari)}</span><h1>${salam}, ${esc((USER&&(USER.nama||USER.username))||'')}</h1><p>Ringkasan penjualan CV. Merdeka Jaya</p></div>
      <div class="db-aksi"><button onclick="dbBuat('deliveries')">+ Surat Jalan</button><button onclick="dbBuat('invoices')">+ Nota</button><button onclick="dbBuat('payments')">+ Pembayaran</button><button class="db-segar" onclick="segarkan();dashboard()">↻ Perbarui</button></div></div>
      <div class="db-stats">${dbKartu('customers','biru','Customer',d.total_customers)}${dbKartu('deliveries','jingga','Surat Jalan',d.total_deliveries)}${dbKartu('invoices','ungu','Nota',d.total_invoices)}${dbKartu('payments','hijau','Pembayaran',d.total_payments)}</div>
      <div id="dbAnalisa"><div class="db-card muted">Memuat grafik penjualan...</div></div></div>`;
  }catch(e){if(store('mj_page')==='dashboard')el.innerHTML=`<div class="panel">Gagal memuat dashboard: ${esc(e.message)}</div>`;return}
  try{const r=await api('webReports',TOKEN,dbFilter());if(store('mj_page')==='dashboard'&&$('dbAnalisa'))dbAnalisa(r)}
  catch(e){if($('dbAnalisa'))$('dbAnalisa').innerHTML=`<div class="db-card">Gagal memuat grafik: ${esc(e.message)}</div>`}}
function dbAnalisa(r){const t=new Date(),bulan=[...Array(6)].map((_,i)=>{const d=new Date(t.getFullYear(),t.getMonth()-5+i,1);return {k:dISO(d).slice(0,7),n:d.toLocaleDateString('id-ID',{month:'short'}),jual:0,bayar:0,nota:0}});
  const inv=r.invoices||[],pay=r.payments||[];
  const tambah=(rows,tgl,nilai,key)=>rows.forEach(x=>{const b=bulan.find(b=>b.k===String(x[tgl]||'').slice(0,7));if(b){b[key]+=Number(x[nilai]||0);if(key==='jual')b.nota++}});
  tambah(inv.filter(x=>!x.saldo_awal),'tanggal','subtotal','jual');tambah(pay,'tanggal_bayar','nominal','bayar');
  const kini=bulan[5],lalu=bulan[4];
  const tren=(a,b)=>{if(!b)return '<span class="db-pil">Belum ada pembanding</span>';const p=Math.round((a-b)/b*100);return `<span class="db-pil ${p<0?'turun':'naik'}">${p<0?'▼':'▲'} ${Math.abs(p)}%</span> dari bulan lalu`};
  const piutang=Number((r.summary||{}).outstanding_total||0),belum=inv.filter(x=>Number(x.balance)>0.009);
  const kpi=(warna,judul,nilai,ket)=>`<div class="db-card db-kpi ${warna}"><small>${judul}</small><strong>${nilai}</strong><div>${ket}</div></div>`;
  // Skala grafik dibulatkan ke angka yang enak dibaca.
  const maks=Math.max(1,...bulan.map(b=>Math.max(b.jual,b.bayar))),pk=Math.pow(10,Math.floor(Math.log10(maks))),atas=[1,2,2.5,4,5,10].map(f=>f*pk).find(v=>v>=maks);
  const batang=(b,key,nama)=>`<i class="${key}" style="height:${b[key]>0?Math.max(1.5,b[key]/atas*100):0}%" title="${nama} ${b.n}: ${money(b[key])}"></i>`;
  const hari0=new Date(t.getFullYear(),t.getMonth(),t.getDate()),umur=[['0 – 30 hari','#2fb37e',0,0],['31 – 60 hari','#e9b32f',0,0],['61 – 90 hari','#ef8a32',0,0],['Lebih dari 90 hari','#d64550',0,0]];
  belum.forEach(x=>{const p=String(x.tanggal).slice(0,10).split('-'),h=Math.floor((hari0-new Date(p[0],p[1]-1,p[2]))/864e5),u=umur[h>90?3:h>60?2:h>30?1:0];u[2]+=Number(x.balance);u[3]++});
  const totUmur=umur.reduce((s,u)=>s+u[2],0);let sudut=0;
  const donat=totUmur?umur.map(u=>{const a=sudut;sudut+=u[2]/totUmur*100;return `${u[1]} ${a}% ${sudut}%`}).join(','):'#eef1f7 0 100%';
  const jualPel={};inv.filter(x=>!x.saldo_awal).forEach(x=>{const k=x.customer_name||'-';jualPel[k]=(jualPel[k]||0)+Number(x.subtotal||0)});
  const laris=Object.entries(jualPel).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,5);
  const hutang=(r.by_customer||[]).filter(x=>x.outstanding_total>0.009).sort((a,b)=>b.outstanding_total-a.outstanding_total).slice(0,5).map(x=>[x.customer_name,Number(x.outstanding_total)]);
  const peringkat=(rows,kelas,kosong)=>rows.map((x,i)=>`<div class="db-rank ${kelas}"><span class="no">${i+1}</span><div><div class="atas"><span>${esc(x[0])}</span><b>${money(x[1])}</b></div><div class="db-jalur"><i style="width:${Math.max(2,x[1]/rows[0][1]*100)}%"></i></div></div></div>`).join('')||`<div class="empty">${kosong}</div>`;
  const baru=(rows,k)=>rows.slice().sort((a,b)=>String(b[k]||'').localeCompare(String(a[k]||''))).slice(0,5);
  const sj=baru(r.deliveries||[],'tanggal'),byr=baru(pay,'tanggal_bayar');
  const judul=(j,sub,page,tombol)=>`<div class="db-judul"><div><b>${j}</b><small>${sub}</small></div>${page?`<button onclick="dbBuka('${page}')">${tombol}</button>`:''}</div>`;
  $('dbAnalisa').innerHTML=`<div class="db-kpis">
      ${kpi('ungu','Penjualan bulan lalu (sebelum PPN)',money(lalu.jual),lalu.nota.toLocaleString('id-ID')+' nota')}
      ${kpi('biru','Penjualan bulan ini (sebelum PPN)',money(kini.jual),tren(kini.jual,lalu.jual))}
      ${kpi('jingga','Piutang lebih dari 60 hari',money(umur[2][2]+umur[3][2]),(umur[2][3]+umur[3][3])+' nota perlu ditagih')}
      ${kpi('merah','Piutang belum terbayar (termasuk PPN)',money(piutang),belum.length+' nota belum lunas, 6 bulan terakhir')}</div>
    <div class="db-utama"><div class="db-card">${judul('Penjualan &amp; pembayaran','6 bulan terakhir · penjualan sebelum PPN')}
      <div class="db-legenda"><span><i class="jual"></i>Penjualan</span><span><i class="bayar"></i>Pembayaran</span></div>
      <div class="db-grafik"><div class="db-sumbu">${[1,.75,.5,.25,0].map(f=>`<span>${dbRingkas(atas*f)}</span>`).join('')}</div>
      <div class="db-chart">${bulan.map(b=>`<div class="db-kol"><div class="db-bars">${batang(b,'jual','Penjualan')}${batang(b,'bayar','Pembayaran')}</div><span>${b.n}</span><em>${b.jual?dbRingkas(b.jual):'-'}</em></div>`).join('')}</div></div></div>
    <div class="db-card">${judul('Umur piutang','Dihitung dari tanggal nota')}
      <div class="db-donat" style="background:conic-gradient(${donat})"><div><small>Total</small><b>Rp ${dbRingkas(totUmur)}</b></div></div>
      ${umur.map(u=>`<div class="db-umur"><i style="background:${u[1]}"></i><span>${u[0]}<small>${u[3]} nota</small></span><b>${money(u[2])}</b></div>`).join('')}</div></div>
    <div class="db-dua"><div class="db-card">${judul('Customer terbesar','Penjualan sebelum PPN, 6 bulan','reports','Laporan')}${peringkat(laris,'jual','Belum ada penjualan.')}</div>
    <div class="db-card">${judul('Tagihan belum lunas terbesar','Sisa tagihan per customer','payments','Pembayaran')}${peringkat(hutang,'hutang','Tidak ada tagihan tertunggak.')}</div>
    <div class="db-card">${judul('Surat Jalan terbaru','5 pengiriman terakhir','deliveries','Lihat semua')}
      ${sj.map(x=>`<div class="db-baris"><div><b>${esc(x.delivery_no)}</b><small>${esc(x.customer_name)}</small></div><div class="kanan">${dStatus(x.status)}<small>${pTgl(x.tanggal)}</small></div></div>`).join('')||'<div class="empty">Belum ada Surat Jalan.</div>'}</div>
    <div class="db-card">${judul('Pembayaran terbaru','5 pembayaran terakhir','payments','Lihat semua')}
      ${byr.map(x=>`<div class="db-baris"><div><b>${esc(x.nama_customer)}</b><small>${esc(x.metode||'-')}</small></div><div class="kanan"><b class="hijau">${money(x.nominal)}</b><small>${pTgl(x.tanggal_bayar)}</small></div></div>`).join('')||'<div class="empty">Belum ada pembayaran.</div>'}</div></div>`}
function metric(t,v){return `<div class="metric"><small>${t}</small><strong>${Number(v||0).toLocaleString('id-ID')}</strong></div>`}
// Menu Pembayaran punya dua tab: riwayat pembayaran dan kartu piutang.
let PL_TAB='riwayat';
function tabBayar(){return `<div class="dl-chips" style="margin:0 0 14px"><button class="alt ${PL_TAB==='riwayat'?'on':''}" onclick="listPage('payments')">Riwayat Pembayaran</button><button class="alt ${PL_TAB==='piutang'?'on':''}" onclick="kartuPiutang()">Kartu Piutang</button></div>`}
async function listPage(page){if(page==='payments')PL_TAB='riwayat';if(DOCS[page])return listDocs(page);if(page==='customers')return listPelanggan();$('content').innerHTML='<div class="muted">Mengambil data...</div>';try{let rows=await api('webList',TOKEN,SHEETS[page]);if(page==='payments'&&(PL_TAB!=='riwayat'||store('mj_page')!=='payments'))return;if(page==='payments'){ambilBukti().catch(()=>{});if(!(PT.data&&PT.gen===GEN))piutangAmbil().catch(()=>{});api('webPengaturan',TOKEN,'getCompany').catch(()=>{})}if(page==='payments')rows=(PAY_ROWS=urutBayarBaru(rows)).map(r=>Object.assign({},r,{potongan:money(potongan(r))}));let cfg={
customers:{name:'Data Customer',cols:[['Nama','nama'],['Alamat','alamat'],['Kelurahan','kelurahan'],['Kecamatan','kecamatan'],['Kota','kota'],['Provinsi','provinsi'],['Status','status']],add:'customer'},
drivers:{name:'Data Sopir',cols:[['Nama Sopir','nama_sopir'],['Status','status']],add:'driver'},
deliveries:{name:'Surat Jalan',cols:[['No. Surat Jalan','delivery_no'],['Tanggal','tanggal'],['Customer','customer_name'],['PO','customer_po'],['Sopir','driver_name'],['Wilayah','wilayah'],['Status','status']]},
invoices:{name:'Invoice / Nota',cols:[['No. Nota','invoice_no'],['Tanggal','tanggal'],['Customer','customer_name'],['Jenis','jenis'],['Wilayah','wilayah'],['Status','status']]},
payments:{name:'Pembayaran',cols:[['No. Transaksi','no_bukti'],['Tanggal','tanggal_bayar'],['Customer','nama_customer'],['Metode','metode'],['Uang Diterima','nominal'],['Potongan / Selisih','potongan'],['Referensi','referensi_bukti'],['Status','status']]}
}[page];let btn=page==='deliveries'?`<button onclick="deliveryForm()">+ Buat Surat Jalan</button>`:page==='invoices'?`<button onclick="invoiceForm()">+ Buat Nota</button>`:page==='payments'?`<div style="display:flex;gap:8px;flex-wrap:wrap">${USER&&USER.role==='ADMIN'?'<button class="alt" onclick="saldoAwalForm()">+ Saldo Awal</button>':''}<button onclick="paymentForm()">+ Catat Pembayaran</button></div>`:cfg.add?`<button onclick="masterForm('${cfg.add}')">+ Tambah ${cfg.add==='customer'?'Customer':'Sopir'}</button>`:'';let body=rows.slice(0,1000).map(r=>'<tr'+barisAttr(page,r)+'>'+cfg.cols.map(c=>`<td>${esc(c[1]==='nominal'?money(r[c[1]]):/^tanggal/.test(c[1])?pTgl(r[c[1]]):r[c[1]])}${c[1]==='delivery_no'?renumberButton('SURAT_JALAN',r.delivery_id,r.delivery_no)+printButton('SURAT_JALAN',r.delivery_id):c[1]==='invoice_no'?renumberButton('INVOICE',r.invoice_id,r.invoice_no)+printButton('INVOICE',r.invoice_id):c[1]==='aksi'?aksiBayar(r):''}</td>`).join('')+'</tr>').join('');$('content').innerHTML=header(cfg.name,`${rows.length.toLocaleString('id-ID')} data ditemukan.`,btn)+(page==='payments'?tabBayar():'')+`<div class="panel">${toolbarList(page)}<div class="tablewrap"><table><thead><tr>${cfg.cols.map(c=>`<th>${c[0]}</th>`).join('')}</tr>${page==='payments'?barisFilter(cfg.cols.length):''}</thead><tbody id="rows">${body||`<tr><td class="empty" colspan="${cfg.cols.length}">Belum ada data.</td></tr>`}</tbody></table></div></div>`;if(page==='payments'){bayarInit();lebarTetap($('rows'))}}catch(e){$('content').innerHTML=`<div class="panel">Gagal mengambil data: ${esc(e.message)}</div>`}}
// Isian otomatis hanya dikirim bila user mengubahnya, agar server memilih nomor terbaru.
// Nomor tampil seketika dari ingatan/daftar terakhir, lalu dicocokkan dengan server.
let NOMOR={};
function tebakNomor(type,tahun){
  const inv=type==='INVOICE',rows=CACHE.get(kunci('webList',inv?SHEETS.invoices:SHEETS.deliveries))?.v||[];
  const angka=rows.filter(r=>String((inv&&r.invoice_year)||String(r.tanggal||'').slice(0,4))===tahun).map(r=>String((inv?r.invoice_no:r.delivery_no)??'').trim()).filter(n=>/^\d+$/.test(n)).map(Number);
  return angka.length?String(angka.reduce((a,b)=>Math.max(a,b))+1):''}
function naikkanNomor(type,tanggal,no){const k=type+String(tanggal).slice(0,4);no=String(no??'').trim();
  if(/^\d+$/.test(no)&&Number(no)>=Number(NOMOR[k]||0))NOMOR[k]=String(Number(no)+1)}
async function suggestNumber(type,inputId,dateId){const el=$(inputId);if(el.value&&el.value!==el.dataset.auto)return;
  const tgl=$(dateId).value,tahun=tgl.slice(0,4),k=type+tahun,isi=n=>{if(el.value&&el.value!==el.dataset.auto)return;el.value=n;el.dataset.auto=n};
  isi(NOMOR[k]||tebakNomor(type,tahun));
  try{let n=String(await api('webNextNumber',TOKEN,type,tgl));
    if(MENYIMPAN.size&&Number(n)<Number(NOMOR[k]))n=NOMOR[k]; // yang sedang disimpan belum tercatat di server
    NOMOR[k]=n;if($(dateId)&&$(dateId).value===tgl)isi(n)}catch(e){el.placeholder='Otomatis'}}
function numberValue(id){const el=$(id);return el.value===el.dataset.auto?'':el.value.trim()}
function renumberButton(type,id,no){return ` <button class="alt" style="padding:3px 7px;font-size:10px" data-type="${type}" data-id="${esc(id)}" data-no="${esc(no)}" onclick="renumber(this)">Ubah</button>`}
async function renumber(btn){const d=btn.dataset,no=await tanya('Nomor baru:',d.no);if(no===null||no.trim()===d.no)return;try{btn.disabled=true;kabar('Menyimpan nomor baru...');await api('webRenumber',TOKEN,d.type,d.id,no);kabar('Nomor baru tersimpan.');await listPage(d.type==='INVOICE'?'invoices':'deliveries')}catch(e){kabar('GAGAL menyimpan nomor: '+e.message,null,10000);alert(e.message);btn.disabled=false}}
function filterRows(){let q=$('q').value.toLowerCase();document.querySelectorAll('#rows tr').forEach(r=>r.style.display=r.innerText.toLowerCase().includes(q)?'':'none')}
function masterForm(type){if(type==='customer')return formPelanggan();$('content').innerHTML=`<div class="fp">${header('Tambah Sopir','Isi data sopir baru. Kolom bertanda * wajib diisi.')}
  <div class="panel"><div class="fm-kop"><b>Data sopir</b><span>Nama ini tampil di pilihan sopir pada Surat Jalan</span></div>
  <div class="formgrid"><div class="field full"><label for="m_name">Nama sopir *</label><input id="m_name" autocomplete="off" placeholder="Nama lengkap sopir" required></div></div>
  <div class="actions"><button class="alt" onclick="listPage('drivers')">Batal</button><button id="saveMaster" onclick="saveMaster('driver')">Simpan sopir</button></div><div id="formMsg" class="error" role="alert"></div></div></div>`;$('m_name').focus()}

/* ===== Simpan cepat: tampil langsung di daftar, kirim ke server di latar belakang ===== */
function simpanCepat(o){
  const token=TOKEN,key=kunci('webList',o.sheet),pend=String(o.pend||''),
    lama=(CACHE.get(key)&&CACHE.get(key).v)||(DOCSTATE[o.page]&&DOCSTATE[o.page].rows)||
      // Ingatan sudah dikosongkan: pakai tabel pembayaran terakhir agar baris baru tetap langsung tampil.
      (o.sheet===SHEETS.payments&&PAY_ROWS.length?PAY_ROWS:null);
  if(pend)MENYIMPAN.add(pend);
  tandaiLama();
  if(lama)isiCache(key,o.ubah(lama.map(r=>Object.assign({},r))));
  if(o.lain)o.lain();
  listPage(o.page);kabar((o.pesan&&o.pesan.proses)||'Menyimpan '+o.nama+'... jangan tutup halaman ini.');
  o.kirim(token).then(r=>{
    if(pend)MENYIMPAN.delete(pend);if(token!==TOKEN)return;
    if(o.tukar){const t=rows=>(rows||[]).forEach(x=>{if(String(x[o.idf])===o.tmp){x[o.idf]=r[o.idf]||r.id;if(o.noF&&r[o.noF])x[o.noF]=r[o.noF]}});
      t(DOCSTATE[o.page]&&DOCSTATE[o.page].rows);const c=CACHE.get(key);if(c)t(c.v);
      if(o.sukses)o.sukses(r);
      if(store('mj_page')===o.page&&DOCSTATE[o.page]&&$('dRows'))dRender(o.page)}
    else if(o.sukses)o.sukses(r);
    tandaiLama();siapkanData();kabar((o.pesan&&o.pesan.selesai)||o.nama+' tersimpan.');
  }).catch(e=>{
    if(pend)MENYIMPAN.delete(pend);if(token!==TOKEN)return;
    tandaiLama();if(lama)isiCache(key,lama);if(o.urung)o.urung();
    if(DOCSTATE[o.page]&&lama)DOCSTATE[o.page].rows=lama;
    if(store('mj_page')===o.page)listPage(o.page);
    kabar(((o.pesan&&o.pesan.gagal)||'GAGAL menyimpan '+o.nama+': ')+e.message+' ',o.buka);
  });
}
function pulihkanSJ(sn){
  deliveryForm();
  ['d_no','d_date','d_customer','d_po','d_sj','d_driver','d_region','d_note'].forEach(id=>{if(sn[id]!==undefined&&$(id))$(id).value=sn[id]});
  $('items').innerHTML='';sn.items.forEach(i=>{addItem();const r=[...document.querySelectorAll('#items .itemrow')].pop();
    r.querySelector('.i_desc').value=i.uraian;r.querySelector('.i_qty').value=i.qtyTeks;r.querySelector('.i_unit').value=i.satuan;r.querySelector('.i_size').value=i.ukuran;r.querySelector('.i_ket').value=i.keterangan||''});
}
/* ===== Pelanggan: kunci nama, status, pemeriksaan nama kembar ===== */
const pelKunci=v=>String(v||'').toUpperCase().replace(/[.,]/g,' ').replace(/\s+/g,' ').trim();
const pelNon=c=>/^(NONAKTIF|INACTIVE|TIDAK AKTIF)$/.test(String(c&&c.status||'').toUpperCase().trim());
// Pesan masalah bila nama sudah dipakai pelanggan lain (termasuk yang nonaktif). Nama yang tidak diubah tidak diperiksa.
function pelMasalah(nama,id){
  const k=pelKunci(nama);if(!k)return '';id=String(id||'');
  const daftar=BOOT.customers||[],lama=id?daftar.find(c=>String(c.customer_id)===id):null;
  if(lama&&pelKunci(lama.nama)===k)return '';
  const kembar=daftar.find(c=>String(c.customer_id)!==id&&pelKunci(c.nama)===k);
  return kembar?'Customer "'+kembar.nama+'" sudah ada'+(pelNon(kembar)?' (nonaktif). Aktifkan kembali dari daftar Data Customer.':'. Gunakan customer yang sudah ada agar piutangnya tidak terpecah.'):''}
// Data lama menyimpan "Kelurahan, Kecamatan" dalam satu kolom (kel_kec); dipecah bila kolom baru masih kosong.
function pelWil(c){c=c||{};let kl=String(c.kelurahan??'').trim(),kc=String(c.kecamatan??'').trim();
  if(!kl&&!kc&&String(c.kel_kec||'').trim()){const p=String(c.kel_kec).split(/\s*[,\/;]\s*/).filter(Boolean);kl=p[0]||'';kc=p.slice(1).join(', ')}
  return {kelurahan:kl,kecamatan:kc}}
// Form dipakai untuk tambah (tanpa argumen) dan edit (isi dengan data pelanggan).
function formPelanggan(c){
  const edit=!!(c&&c.customer_id);c=Object.assign({},c||{},pelWil(c));
  const isi=(id,label,contoh,kelas='',attr='',nilai='',extra='')=>`<div class="field ${kelas}"><label for="${id}">${label}</label><input id="${id}" placeholder="${contoh}" autocomplete="off" value="${esc(nilai)}" ${attr}>${extra}</div>`;
  $('content').innerHTML=`<div class="fp">${header(edit?'Edit Customer':'Tambah Customer',edit?'Koreksi data customer. Bila nama diubah, nama di Surat Jalan, Nota, dan Pembayaran customer ini ikut diperbarui.':'Isi data customer baru. Kolom bertanda * wajib diisi.')}
  <div class="fp-kartu" data-id="${esc(c.customer_id||'')}">
    <div class="fp-pratinjau" aria-live="polite"><div class="fp-inisial" id="fp_inisial">+</div><div><b id="fp_nama">Customer baru</b><span id="fp_alamat">Alamat akan tampil di sini</span></div></div>
    <section><div class="fp-judul"><h2>Identitas</h2><p>Nama dan nomor pajak customer.</p></div>
      <div class="fp-isian">${isi('m_name','Nama customer *','Contoh: Toko Sumber Rejeki','dua','required',c.nama,'<small class="fp-dup" id="m_dup" role="alert"></small>')}${isi('m_npwp','NPWP','Boleh dikosongkan','dua','inputmode="numeric"',c.npwp)}</div></section>
    <section><div class="fp-judul"><h2>Alamat</h2><p>Tujuan pengiriman customer.</p></div>
      <div class="fp-isian">${isi('m_address','Alamat','Nama jalan dan nomor','penuh','',c.alamat)}${isi('m_kel','Kelurahan','Nama kelurahan','','',c.kelurahan)}${isi('m_kec','Kecamatan','Nama kecamatan','','',c.kecamatan)}${isi('m_city','Kota / Kabupaten','Nama kota','','',c.kota)}${isi('m_prov','Provinsi','Contoh: Jawa Timur','','',c.provinsi)}${isi('m_pos','Kode Pos','Contoh: 61111','','inputmode="numeric" maxlength="5"',c.kodepos)}</div></section>
    <section><div class="fp-judul"><h2>Kontak</h2><p>Orang yang bisa dihubungi untuk pengiriman atau penagihan.</p></div>
      <div class="fp-isian">${isi('m_kontak','Nama kontak','Nama orang yang dihubungi','','',c.nama_kontak)}${isi('m_telp','Nomor telepon / HP','Contoh: 081234567890','','inputmode="tel"',c.no_telp)}</div></section>
    <div class="fp-kaki"><div id="formMsg" class="error" role="alert"></div><button class="alt" onclick="listPage('customers')">Batal</button><button id="saveMaster" onclick="${edit?`simpanPelanggan('${esc(c.customer_id)}')`:`saveMaster('customer')`}">${edit?'Simpan perubahan':'Simpan customer'}</button></div>
  </div></div>`;
  document.querySelector('.fp-kartu').addEventListener('input',pratinjauPelanggan);
  pratinjauPelanggan();
  $('m_name').focus();
}
function pratinjauPelanggan(){
  const v=id=>$(id).value.trim(),nama=v('m_name'),kartu=document.querySelector('.fp-kartu');
  $('fp_nama').textContent=nama||'Customer baru';
  $('fp_inisial').textContent=nama?nama.split(/\s+/).slice(0,2).map(k=>k[0]).join('').toUpperCase():'+';
  $('fp_alamat').textContent=['m_address','m_kel','m_kec','m_city','m_prov','m_pos'].map(v).filter(Boolean).join(', ')||'Alamat akan tampil di sini';
  $('m_dup').textContent=pelMasalah(nama,kartu?kartu.dataset.id:'');
  $('formMsg').textContent='';
}
// Simpan pelanggan baru (id kosong) atau koreksi pelanggan lama (id terisi). Daftar langsung diperbarui, server menyimpan di belakang.
function simpanPelanggan(id){
  id=String(id||'');
  const v=k=>$(k).value.trim().replace(/\s+/g,' '),msg=t=>{$('formMsg').textContent=t};
  const rec={nama:v('m_name'),alamat:v('m_address'),kelurahan:v('m_kel'),kecamatan:v('m_kec'),kel_kec:[v('m_kel'),v('m_kec')].filter(Boolean).join(', '),kota:v('m_city'),provinsi:v('m_prov'),kodepos:v('m_pos'),npwp:v('m_npwp'),nama_kontak:v('m_kontak'),no_telp:v('m_telp')};
  if(!rec.nama)return msg('Nama wajib diisi.');
  const kembar=pelMasalah(rec.nama,id);if(kembar){$('m_dup').textContent=kembar;return msg('Nama customer sudah dipakai.')}
  if(Object.entries(rec).some(([k,x])=>k!=='no_telp'&&/^[=+@]/.test(x)))return msg('Isian tidak boleh diawali tanda = + atau @.');
  if(rec.kodepos&&!/^[0-9]{5}$/.test(rec.kodepos))return msg('Kode pos harus 5 angka.');
  if(rec.no_telp&&!/^[0-9+()\-\s\/.,;]+$/.test(rec.no_telp))return msg('Nomor telepon hanya boleh berisi angka dan tanda + - ( ) / , ;');
  PL_SEL=new Set(); // centang baris di Data Pelanggan dilepas otomatis setelah simpan
  const sn={};['m_name','m_address','m_kel','m_kec','m_city','m_prov','m_pos','m_npwp','m_kontak','m_telp'].forEach(i=>sn[i]=$(i).value);
  const pulih=lama=>{formPelanggan(lama);Object.keys(sn).forEach(i=>{if($(i))$(i).value=sn[i]});pratinjauPelanggan()};
  if(!id){const tmp='TMP-'+Date.now();
    return simpanCepat({sheet:'Customers',page:'customers',idf:'customer_id',tmp,pend:tmp,tukar:true,nama:'customer '+rec.nama,
      ubah:rows=>rows.concat([Object.assign({customer_id:tmp},rec,{status:'AKTIF'})]),
      kirim:t=>send('webSimpanPelanggan',t,rec),
      sukses:r=>{if(BOOT.customers&&r&&r.id)BOOT.customers.push(Object.assign({customer_id:r.id},rec,{status:'AKTIF'}))},
      buka:()=>pulih()})}
  const lama=(BOOT.customers||[]).find(c=>String(c.customer_id)===id)||{},bootLama=(BOOT.customers||[]).map(c=>Object.assign({},c));
  simpanCepat({sheet:'Customers',page:'customers',idf:'customer_id',pend:id,nama:'perubahan customer '+rec.nama,
    ubah:rows=>rows.map(r=>String(r.customer_id)===id?Object.assign(r,rec):r),
    lain:()=>{BOOT.customers=(BOOT.customers||[]).map(c=>String(c.customer_id)===id?Object.assign({},c,rec):c)},
    urung:()=>{BOOT.customers=bootLama},
    kirim:t=>send('webSimpanPelanggan',t,Object.assign({customer_id:id},rec)),
    buka:()=>pulih(Object.assign({},lama,{customer_id:id}))})}
function field(label,id,required=false){return `<div class="field"><label>${label}${required?' *':''}</label><input id="${id}" ${required?'required':''}></div>`}
async function saveMaster(type){if(type==='customer')return simpanPelanggan('');let customer=type==='customer',record=customer?{nama:$('m_name').value,alamat:$('m_address').value,kel_kec:$('m_kel').value,kota:$('m_city').value,npwp:$('m_npwp').value,wilayah:$('m_region').value,status:'AKTIF'}:{nama_sopir:$('m_name').value,status:'AKTIF'};if(!record[customer?'nama':'nama_sopir'].trim()){ $('formMsg').textContent='Nama wajib diisi.';return}const sheet=customer?'Customers':'Drivers',page=customer?'customers':'drivers',idf=customer?'customer_id':'driver_id',tmp='TMP-'+Date.now(),sn={};
['m_name','m_address','m_kel','m_city','m_npwp','m_region'].forEach(id=>{if($(id))sn[id]=$(id).value});
simpanCepat({sheet,page,idf,tmp,pend:tmp,tukar:true,nama:customer?'customer '+record.nama:'sopir '+record.nama,
 ubah:rows=>rows.concat([Object.assign({[idf]:tmp},record)]),
 kirim:t=>send('webSaveMaster',t,sheet,record),
 sukses:r=>{const lst=customer?BOOT.customers:BOOT.drivers;if(lst&&r&&r.id)lst.push(Object.assign({[idf]:r.id},record))},
 buka:()=>{masterForm(type);Object.keys(sn).forEach(id=>{if($(id))$(id).value=sn[id]});if(customer)pratinjauPelanggan()}})}
function deliveryForm(){let customers=(BOOT.customers||[]).filter(c=>!pelNon(c)),drivers=BOOT.drivers||[];$('content').innerHTML='<style>#content .sjform .formgrid{grid-template-columns:repeat(4,minmax(0,1fr))}#content .sjform .formgrid>.field{grid-column:span 2}#content .sjform .formgrid>.field.f1{grid-column:span 1}#content .sjform .formgrid>.field.full{grid-column:1/-1}#content .sjform .formgrid>.field:nth-child(n+4):nth-child(-n+7){grid-column:span 1}@media(max-width:760px){#content .sjform .formgrid{grid-template-columns:repeat(2,minmax(0,1fr))}#content .sjform .formgrid>.field{grid-column:1/-1}#content .sjform .formgrid>.field.f1{grid-column:span 1}}#content .sjform .itemrow,#content .sjform .sjhead{display:grid;grid-template-columns:minmax(0,1fr) 160px 100px 80px minmax(0,240px) 44px;gap:8px;padding:8px 10px;border:1px solid #e2e8f0;align-items:center}#content .sjform .itemrow input{width:100%;min-width:0;box-sizing:border-box}#content .sjform .itemrow button{width:100%;padding-left:0;padding-right:0}#content .sjform .itemrow .i_size,#content .sjform .itemrow .i_qty,#content .sjform .itemrow .i_unit{text-align:center}#content .sjform .sjhead{margin-top:10px;border-color:transparent;padding-top:0;padding-bottom:0;font-weight:bold;font-size:12px;color:#475569}#content .sjform .sjhead span:nth-child(n+2){text-align:center}@media(max-width:760px){#content .sjform .itemrow{grid-template-columns:1fr 1fr}#content .sjform .sjhead{display:none}}</style><div class="sjform" style="max-width:1200px;margin:0 auto">'+header('Buat Surat Jalan','Isi identitas pengiriman dan rincian barang.')+`<div class="panel"><div class="fm-kop"><b>Data pengiriman</b><span>Customer, sopir, dan nomor dokumen</span></div><div class="formgrid">
<div class="field"><label>Customer *</label><select id="d_customer" hidden><option value="">Pilih customer</option>${customers.map(c=>`<option value="${esc(c.customer_id)}">${esc(c.nama)}</option>`).join('')}</select><input class="cf-in" id="d_cust_cari" data-sel="d_customer" type="text" autocomplete="off" aria-label="Customer" onchange="pilihCustomerSJ(this.value)"></div>
<div class="field f1"><label>Nomor Surat Jalan</label><input id="d_no" placeholder="Otomatis"></div>
<div class="field f1"><label>Tanggal *</label><input type="date" id="d_date" value="${new Date().toISOString().slice(0,10)}" onchange="suggestNumber('SURAT_JALAN','d_no','d_date')"></div>
${field('Nomor SJ Customer','d_sj')}${field('Nomor PO','d_po')}
<div class="field"><label>Sopir</label><select id="d_driver"><option value="">Pilih sopir</option>${drivers.map(d=>`<option value="${esc(d.driver_id)}">${esc(d.nama_sopir)}</option>`).join('')}</select></div>
${field('Wilayah','d_region')}
<div class="field full"><label>Keterangan</label><textarea id="d_note"></textarea></div></div>
<div style="display:flex;justify-content:space-between;align-items:center;margin-top:15px"><b>Rincian Barang</b><button class="alt" onclick="addItem()">+ Tambah Baris</button></div><div class="sjhead"><span>Uraian Barang</span><span>Ukuran</span><span>Qty</span><span>Satuan</span><span>Keterangan</span><span></span></div><div id="items"><div class="itemrow"><input class="i_desc" placeholder="Uraian barang" required><input class="i_size" placeholder="Ukuran"><input class="i_qty" type="text" inputmode="decimal" data-angka placeholder="Qty"><input class="i_unit" placeholder="Satuan"><input class="i_ket" placeholder="Keterangan"><button class="danger" onclick="this.parentElement.remove()">×</button></div></div>
<div class="note">Nomor Surat Jalan terisi otomatis dan bisa diubah jika ada nomor yang terlompat. Data historis Excel tidak diubah.</div>
<div class="actions"><button class="alt" onclick="listPage('deliveries')">Batal</button><button id="saveDelivery" onclick="saveDelivery()">Simpan Surat Jalan</button></div><div id="formMsg"></div></div></div>`;pasangCustomerSJ();suggestNumber('SURAT_JALAN','d_no','d_date')}
function addItem(){$('items').insertAdjacentHTML('beforeend',`<div class="itemrow"><input class="i_desc" placeholder="Uraian barang" required><input class="i_size" placeholder="Ukuran"><input class="i_qty" type="text" inputmode="decimal" data-angka placeholder="Qty"><input class="i_unit" placeholder="Satuan"><input class="i_ket" placeholder="Keterangan"><button class="danger" onclick="this.parentElement.remove()">×</button></div>`)}
function customerChanged(){let c=(BOOT.customers||[]).find(x=>x.customer_id===$('d_customer').value);$('d_region').value=(c&&c.kota)||'';if(c){let d=(BOOT.drivers||[]).find(x=>x.nama_sopir===c.default_driver);if(d)$('d_driver').value=d.driver_id}}
async function saveDelivery(){let customer=(BOOT.customers||[]).find(x=>x.customer_id===$('d_customer').value);let driver=(BOOT.drivers||[]).find(x=>x.driver_id===$('d_driver').value);let items=[...document.querySelectorAll('#items .itemrow')].map(r=>({uraian:r.querySelector('.i_desc').value.trim(),qty:angka(r.querySelector('.i_qty').value),satuan:r.querySelector('.i_unit').value,ukuran:r.querySelector('.i_size').value,keterangan:r.querySelector('.i_ket').value.trim()}));if(!$('d_date').value||!customer||items.some(x=>!x.uraian||x.qty<=0)){$('formMsg').textContent='Lengkapi tanggal, customer, uraian barang, dan jumlah yang valid.';return}let data={delivery_no:numberValue('d_no'),tanggal:$('d_date').value,customer_id:customer.customer_id,customer_name:customer.nama,customer_po:$('d_po').value,sj_customer:$('d_sj').value,driver_id:driver?.driver_id||'',driver_name:driver?.nama_sopir||'',wilayah:$('d_region').value,keterangan:$('d_note').value.trim(),items};const tmp='TMP-'+Date.now(),sn={d_no:$('d_no').value,d_date:$('d_date').value,d_customer:$('d_customer').value,d_po:$('d_po').value,d_sj:$('d_sj').value,d_driver:$('d_driver').value,d_region:$('d_region').value,d_note:$('d_note').value,items:[...document.querySelectorAll('#items .itemrow')].map(r=>({uraian:r.querySelector('.i_desc').value,qtyTeks:r.querySelector('.i_qty').value,satuan:r.querySelector('.i_unit').value,ukuran:r.querySelector('.i_size').value,keterangan:r.querySelector('.i_ket').value}))};
const row={delivery_id:tmp,delivery_no:$('d_no').value||'…',delivery_year:Number(String(data.tanggal).slice(0,4)),tanggal:data.tanggal,customer_name:data.customer_name,customer_id:data.customer_id,customer_po:data.customer_po,sj_customer:data.sj_customer,driver_name:data.driver_name,driver_id:data.driver_id,wilayah:data.wilayah,keterangan:data.keterangan,status:'DRAFT',source_system:'WEB'};
simpanCepat({sheet:'Delivery_Header',page:'deliveries',idf:'delivery_id',noF:'delivery_no',tmp,pend:tmp,tukar:true,nama:'Surat Jalan',
 ubah:rows=>dSort(rows.concat([row])),kirim:t=>send('webCreateDelivery',t,data),buka:()=>pulihkanSJ(sn)})}

async function invoiceForm(){
  let customers=BOOT.customers||[];
  $('content').innerHTML=header('Buat Nota','Semua Surat Jalan yang belum punya Nota tampil dari yang terlama. Pilih Surat Jalan yang akan dibuatkan Nota.')+`
  <div class="panel ivform"><div class="fm-kop"><b>Data nota</b><span>Nomor, tanggal, dan customer</span></div><div class="ivgrid">
    <div class="field"><label for="iv_no">Nomor Nota</label><input id="iv_no" placeholder="Otomatis"></div>
    <div class="field"><label for="iv_date">Tanggal Nota *</label><input type="date" id="iv_date" value="${dISO(new Date())}" onchange="if($('iv_total'))hitungInvoice();suggestNumber('INVOICE','iv_no','iv_date')"></div>
    <div class="field wide"><label for="iv_customer_name">Customer</label><input id="iv_customer_name" readonly placeholder="Otomatis dari Surat Jalan yang dipilih"><input type="hidden" id="iv_customer"></div>
    <div class="field"><label for="iv_region">Wilayah</label><input id="iv_region"></div>
    <input type="hidden" id="iv_po"><input type="hidden" id="iv_sj">
  </div>
  <div class="panel" style="margin-top:12px"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap"><b>Pilih Surat Jalan</b><button class="alt" onclick="segarkan();loadInvoiceDeliveries()">↻ Muat Surat Jalan</button></div>
  <div id="iv_delivery_list" class="muted" style="padding:16px 0">Mengambil Surat Jalan...</div>
  <div id="iv_selected_summary" class="note">Belum ada Surat Jalan dipilih.</div></div>
  <div class="panel"><b>Harga barang</b><div id="iv_items" class="muted">Pilih Surat Jalan untuk mengisi harga.</div></div>
  <div class="note">Satu Nota dapat menggabungkan beberapa Surat Jalan dari customer yang sama. Setelah satu Surat Jalan dipilih, Surat Jalan customer lain tidak bisa dipilih sampai pilihan dikosongkan. Surat Jalan yang sudah punya Nota tidak ditampilkan.</div>
  <div class="actions"><button class="alt" onclick="listPage('invoices')">Batal</button><button id="saveInvoice" onclick="saveInvoice()">Simpan Nota</button></div><div id="iv_msg"></div></div>`;
  suggestNumber('INVOICE','iv_no','iv_date');
  await loadInvoiceDeliveries();
}
let INVOICE_DELIVERIES=[],IV_PRE=null;
// Tanggal Nota mengikuti tanggal Surat Jalan; bila lebih dari satu, dipakai yang paling akhir.
const tglTerbaru=daftar=>daftar.map(d=>String(d.tanggal||'').slice(0,10)).filter(t=>/^\d{4}-\d{2}-\d{2}$/.test(t)).sort().pop()||'';
// Ambil rincian barang semua Surat Jalan yang tampil di latar belakang, supaya tabel harga langsung muncul saat dicentang.
function muatRincianAwal(){
  const store=IV_DOCS,ids=INVOICE_DELIVERIES.map(d=>String(d.delivery_id));
  const simpan=(id,doc)=>{if(!store[id])store[id]=doc};
  IV_PRE=(async()=>{
    try{
      const map=await api('webInvoiceHarga',TOKEN,{invoice_id:'@',delivery_ids:ids});
      if(!map||typeof map!=='object')throw new Error('x');
      ids.forEach(id=>{if(map[id])simpan(id,{header:{delivery_no:map[id].delivery_no},items:map[id].items||[]})});
    }catch(e){
      // Server lama: ambil satu per satu, beberapa sekaligus.
      if(ids.length>30)return;
      const antre=ids.slice();
      await Promise.all(Array.from({length:4},async()=>{while(antre.length){const id=antre.shift();try{simpan(id,await api('webGetDocument',TOKEN,'SURAT_JALAN',id))}catch(e2){}}}));
    }
  })();
}
// IV_PROSES: Surat Jalan yang Notanya sedang disimpan, jangan ditawarkan lagi.
let IV_PROSES=new Set(),IV_CEK=null,IV_MUAT=0;
function susunSJ(all,ditagih){
  const punyaNota=new Set(ditagih),noSj=d=>Number.parseInt(d.delivery_no)||0;
  return all.filter(d=>!punyaNota.has(String(d.delivery_id))&&!IV_PROSES.has(String(d.delivery_id))&&!['INVOICED','NONAKTIF'].includes(String(d.status||'').toUpperCase().trim())).sort((a,b)=>String(a.tanggal).localeCompare(String(b.tanggal))||noSj(a)-noSj(b)||String(a.delivery_no).localeCompare(String(b.delivery_no)));
}
function tampilSJ(){
  if(!INVOICE_DELIVERIES.length){$('iv_delivery_list').innerHTML='<div class="empty">Tidak ada Surat Jalan yang belum punya Nota.</div>';return}
  $('iv_delivery_list').innerHTML=`<div class="tablewrap"><table class="ivsj"><thead><tr><th>Pilih</th><th>Nomor Surat Jalan</th><th>Tanggal Surat Jalan</th><th>Customer</th><th>Nomor Surat Jalan Customer</th><th>Nomor PO</th><th>Status</th><th>Aksi</th></tr></thead><tbody>${INVOICE_DELIVERIES.map(d=>`<tr><td><input type="checkbox" class="iv_check" value="${esc(d.delivery_id)}" data-cust="${esc(d.customer_id||'')}" onchange="updateInvoiceSelection()" style="width:auto"></td><td>${esc(d.delivery_no)}</td><td>${esc(pTgl(d.tanggal))}</td><td>${esc(d.customer_name||'')}</td><td>${esc(d.sj_customer||'')}</td><td>${esc(d.customer_po||'')}</td><td><span class="badge">${String(d.status).toUpperCase().trim()==='FINAL_LEGACY'?'Data lama, belum ada Nota':esc(d.status||'')}</span></td><td><button type="button" class="alt dl-btn" data-id="${esc(d.delivery_id)}" data-no="${esc(d.delivery_no)}" data-aktif="0" data-ctx="iv" title="Sembunyikan dari daftar Nota. Data tetap ada di menu Surat Jalan." onclick="setDeliveryActive(this)">Nonaktifkan</button></td></tr>`).join('')}</tbody></table></div>`;
    muatRincianAwal();
}
const sidikDaftar=a=>JSON.stringify(a.map(d=>[d.delivery_id,d.delivery_no,d.tanggal,d.customer_id,d.customer_po,d.sj_customer,d.status]));
async function loadInvoiceDeliveries(){
  IV_DOCS={};IV_PRICE={};IV_SEQ++;IV_READY=false;IV_CUST='';$('iv_items').textContent='Pilih Surat Jalan untuk mengisi harga.';
  $('iv_customer').value='';$('iv_customer_name').value='';$('iv_region').value='';
  $('iv_selected_summary').textContent='Belum ada Surat Jalan dipilih.';
  const muat=++IV_MUAT,kotak=$('iv_delivery_list'),masih=()=>muat===IV_MUAT&&kotak.isConnected;
  // Tampilkan data terakhir seketika, lalu cocokkan dengan server di latar belakang.
  const lamaSJ=CACHE.get(kunci('webList',SHEETS.deliveries))?.v,lamaNota=CACHE.get(kunci('webInvoiceHarga',{invoice_id:'+'}))?.v,sudah=!!(lamaSJ&&lamaNota);
  if(sudah){INVOICE_DELIVERIES=susunSJ(lamaSJ,lamaNota);tampilSJ()}
  else kotak.innerHTML='<div class="muted">Mengambil Surat Jalan...</div>';
  IV_CEK=(async()=>{
    try{
      const [all,ditagih]=await Promise.all([api('webList',TOKEN,'Delivery_Header'),api('webInvoiceHarga',TOKEN,{invoice_id:'+'})]);
      if(!masih())return;
      const baru=susunSJ(all,ditagih);
      if(sudah&&sidikDaftar(baru)===sidikDaftar(INVOICE_DELIVERIES))return;
      const dipilih=[...document.querySelectorAll('.iv_check:checked')].map(x=>x.value);
      INVOICE_DELIVERIES=baru;tampilSJ();
      if(dipilih.length){document.querySelectorAll('.iv_check').forEach(x=>x.checked=dipilih.includes(x.value));
        if(document.querySelectorAll('.iv_check:checked').length<dipilih.length)kabar('Sebagian Surat Jalan yang dipilih ternyata sudah punya Nota.',null,8000);
        updateInvoiceSelection()}
    }catch(e){if(masih()&&!sudah)kotak.textContent=/(Invoice|Nota) tidak ditemukan/.test(e.message)?'Server masih memakai Harga.gs lama. Perbarui file itu, lalu deploy versi baru.':'Gagal mengambil Surat Jalan: '+e.message}
  })();
  if(!sudah)await IV_CEK;
}
let IV_DOCS={},IV_PRICE={},IV_SEQ=0,IV_READY=false,IV_CUST='';
async function updateInvoiceSelection(){
  const ids=[...document.querySelectorAll('.iv_check:checked')].map(x=>x.value),seq=++IV_SEQ,box=$('iv_items');
  IV_READY=false;
  const cbs=[...document.querySelectorAll('.iv_check')],first=cbs.find(x=>x.checked),cust=first?first.dataset.cust:'';
  cbs.forEach(x=>{const lock=!!first&&x.dataset.cust!==cust&&!x.checked;x.disabled=lock;x.closest('tr').style.opacity=lock?'.4':''});
  if(cust!==IV_CUST){
    IV_CUST=cust;const c=(BOOT.customers||[]).find(x=>String(x.customer_id)===String(cust));
    $('iv_customer').value=cust;$('iv_customer_name').value=first?(c?c.nama:first.closest('tr').children[3].textContent):'';$('iv_region').value=c?.wilayah||'';
  }
  $('iv_selected_summary').textContent=ids.length?ids.length+' Surat Jalan dipilih untuk '+$('iv_customer_name').value+'.':'Belum ada Surat Jalan dipilih.';
  const tgl=tglTerbaru(INVOICE_DELIVERIES.filter(d=>ids.includes(String(d.delivery_id))));
  if(tgl&&tgl!==$('iv_date').value){$('iv_date').value=tgl;suggestNumber('INVOICE','iv_no','iv_date')}
  if(!ids.length){box.textContent='Pilih Surat Jalan untuk mengisi harga.';return}
  if(ids.some(id=>!IV_DOCS[id])){box.textContent='Mengambil rincian barang...';if(IV_PRE)await IV_PRE.catch(()=>{});if(seq!==IV_SEQ)return}
  try{
    const docs=await Promise.all(ids.map(async id=>IV_DOCS[id]||(IV_DOCS[id]=await api('webGetDocument',TOKEN,'SURAT_JALAN',id))));
    if(seq!==IV_SEQ)return;
    const rows=docs.flatMap(d=>(d.items||[]).map(i=>{const key=i.delivery_detail_id,qty=Number(i.qty||0),lama=Number(i.harga_satuan||0)||(qty?Number(i.jumlah||0)/qty:0),harga=key in IV_PRICE?IV_PRICE[key]:(lama||'');
      return `<tr><td>${esc(d.header.delivery_no)}</td><td>${esc(i.uraian)} ${esc(i.ukuran)}</td><td>${qty.toLocaleString('id-ID')} ${esc(i.satuan)}</td><td><input class="iv_price allocinput" type="text" inputmode="decimal" data-angka aria-label="Harga satuan ${esc(i.uraian)}" data-id="${esc(key)}" data-qty="${qty}" value="${key in IV_PRICE?harga:angkaTeks(harga)}" oninput="hitungInvoice()"></td><td class="iv_sum"></td></tr>`}));
    box.innerHTML=`<div class="tablewrap" style="margin-top:12px"><table class="ivhrg"><thead><tr><th>No. SJ</th><th>Uraian</th><th>Qty</th><th>Harga satuan</th><th>Jumlah</th></tr></thead><tbody>${rows.join('')}</tbody><tfoot id="iv_total"></tfoot></table></div>`;
    hitungInvoice();IV_READY=true;
  }catch(e){if(seq===IV_SEQ)box.textContent='Gagal mengambil rincian: '+e.message}
}
function hitungInvoice(){
  const bulat=v=>Math.round((v+Number.EPSILON)*100)/100;let sub=0;
  document.querySelectorAll('.iv_price').forEach(el=>{if(el.value!=='')IV_PRICE[el.dataset.id]=el.value;else delete IV_PRICE[el.dataset.id];
    const n=bulat(Number(el.dataset.qty)*angka(el.value));sub+=n;el.closest('tr').querySelector('.iv_sum').textContent=money(n)});
  sub=bulat(sub);const persen=ppnPersen($('iv_date').value),ppn=Math.round(bulat(sub*(persen/100)));sub=Math.round(sub); // DPP dan PPN dibulatkan, Total = DPP + PPN
  const brs=(l,v,c)=>`<tr class="${c||''}"><td colspan="3"></td><td class="tl">${l}</td><td class="tv">${money(v)}</td></tr>`;
  $('iv_total').innerHTML=brs('Subtotal',sub)+brs('PPN '+angkaTeks(persen)+'%',ppn)+brs('Total penjualan',bulat(sub+ppn),'tot');
}
async function saveInvoice(){
  const tombol=$('saveInvoice');if(tombol.disabled)return;
  tombol.disabled=true;await IV_CEK;if(!tombol.isConnected)return;tombol.disabled=false;
  const ids=[...document.querySelectorAll('.iv_check:checked')].map(x=>x.value);
  const customer=(BOOT.customers||[]).find(c=>String(c.customer_id)===String($('iv_customer').value))||{customer_id:$('iv_customer').value,nama:$('iv_customer_name').value};
  if(!$('iv_date').value||!customer||!ids.length){$('iv_msg').textContent='Isi tanggal dan pilih minimal satu Surat Jalan.';return;}
  const selected=INVOICE_DELIVERIES.filter(d=>ids.includes(String(d.delivery_id)));
  if(selected.length!==ids.length){$('iv_msg').textContent='Daftar Surat Jalan berubah. Periksa lagi pilihan Anda.';return;}
  if(selected.some(d=>String(d.customer_id)!==String(customer.customer_id))){$('iv_msg').textContent='Semua Surat Jalan harus berasal dari customer yang sama.';return;}
  const inputs=[...document.querySelectorAll('.iv_price')];
  if(!IV_READY||!inputs.length||inputs.some(x=>x.value===''||angka(x.value)<0)){$('iv_msg').textContent='Tunggu rincian barang tampil, lalu isi harga setiap baris.';return;}
  const data={prices:inputs.map(x=>({delivery_detail_id:x.dataset.id,harga_satuan:angka(x.value)})),invoice_no:numberValue('iv_no'),tanggal:$('iv_date').value,customer_id:customer.customer_id,customer_name:customer.nama,customer_po:$('iv_po').value,sj_customer:$('iv_sj').value,jenis:'',wilayah:$('iv_region').value,delivery_ids:ids};
  // Tampilkan langsung di daftar, simpan ke server di latar belakang.
  const token=TOKEN,tmp='TMP-'+Date.now(),bulat2=v=>Math.round((v+Number.EPSILON)*100)/100;
  const subtotal=bulat2(inputs.reduce((a,x)=>a+bulat2(Number(x.dataset.qty)*angka(x.value)),0));
  const snap={ids:ids.slice(),no:$('iv_no').value,tanggal:data.tanggal,prices:Object.assign({},IV_PRICE)};
  const kList=kunci('webList',SHEETS.invoices),kRing=kunci('webInvoiceHarga',{invoice_id:'#'});
  const lama=(CACHE.get(kList)&&CACHE.get(kList).v)||(DOCSTATE.invoices&&DOCSTATE.invoices.rows)||null;
  const row={invoice_id:tmp,invoice_no:data.invoice_no||'…',invoice_year:Number(String(data.tanggal).slice(0,4)),tanggal:data.tanggal,customer_name:data.customer_name,customer_id:data.customer_id,wilayah:data.wilayah,status:'OPEN',source_system:'WEB'};
  const ring=CACHE.get(kRing)&&CACHE.get(kRing).v;
  MENYIMPAN.add(tmp);ids.forEach(id=>IV_PROSES.add(id));naikkanNomor('INVOICE',data.tanggal,snap.no);tandaiLama();
  if(lama)isiCache(kList,dSort(lama.concat([row])));
  if(ring){const r2=Object.assign({},ring);r2[tmp]={sj:selected.map(d=>d.delivery_no).join(', '),subtotal};isiCache(kRing,r2)}
  listPage('invoices');kabar('Menyimpan Nota... jangan tutup halaman ini.');
  send('webInvoiceHarga',token,data).then(r=>{
    MENYIMPAN.delete(tmp);ids.forEach(id=>IV_PROSES.delete(id));if(token!==TOKEN)return;
    naikkanNomor('INVOICE',data.tanggal,r.invoice_no);
    const tagih=CACHE.get(kunci('webInvoiceHarga',{invoice_id:'+'}));if(tagih&&tagih.v)tagih.v.push(...ids);
    const tukar=rows=>(rows||[]).forEach(x=>{if(x.invoice_id===tmp){x.invoice_id=r.invoice_id;x.invoice_no=r.invoice_no}});
    tukar(DOCSTATE.invoices&&DOCSTATE.invoices.rows);const c=CACHE.get(kList);if(c)tukar(c.v);
    const cr=CACHE.get(kRing);if(cr&&cr.v&&cr.v[tmp]){cr.v[r.invoice_id]=cr.v[tmp];delete cr.v[tmp]}
    if(store('mj_page')==='invoices'&&$('dRows')&&DOCSTATE.invoices)dRender('invoices');
    tandaiLama();siapkanData();kabar('Nota '+r.invoice_no+' tersimpan.');
  }).catch(e=>{
    MENYIMPAN.delete(tmp);ids.forEach(id=>IV_PROSES.delete(id));delete NOMOR['INVOICE'+data.tanggal.slice(0,4)];if(token!==TOKEN)return;
    tandaiLama();if(lama)isiCache(kList,lama);
    if(DOCSTATE.invoices&&lama)DOCSTATE.invoices.rows=lama;
    if(store('mj_page')==='invoices'&&$('dRows'))listPage('invoices');
    kabar('GAGAL menyimpan Nota: '+e.message+' ',()=>pulihkanInvoice(snap));
  });
}
async function pulihkanInvoice(sn){
  await invoiceForm();
  document.querySelectorAll('.iv_check').forEach(x=>{if(sn.ids.includes(x.value))x.checked=true});
  IV_PRICE=Object.assign({},sn.prices);
  await updateInvoiceSelection();
  $('iv_date').value=sn.tanggal;$('iv_no').value=sn.no;
}


/* ===============================
   TAHAP 8 - PEMBAYARAN & PIUTANG
================================ */
let PAYMENT_INVOICES=[];

const POTONGAN=[['potongan_selisih','Selisih'],['potongan_jasa','Potongan Jasa / PPh Pasal 23'],['potongan_lain','Potongan lainnya']];
const potongan=p=>POTONGAN.reduce((s,x)=>s+Number(p[x[0]]||0),0);
function paymentForm(edit){
  EDIT_BAYAR=edit||null;
  const customers=BOOT?.customers||[];
  const isian=(id,label,extra='')=>`<div class="field"><label for="${id}">${label}</label><input id="${id}" ${extra}></div>`;
  const uang=(id,label)=>isian(id,label,'type="text" inputmode="decimal" data-angka placeholder="0" oninput="updatePaymentAllocationTotal()"');
  $('content').innerHTML=`<div class="byr">`+header(edit?'Edit Pembayaran':'Catat Pembayaran',edit?'Ubah data atau nota yang dibayar, lalu simpan. Customer tidak bisa diganti.':'Pilih customer, centang nota yang dibayar, lalu simpan.')+
  `<div class="panel"><div class="byr-judul"><span>1</span>Data pembayaran</div><div class="byr-grid">
      <div class="field"><label>Customer *</label><select id="p_customer" onchange="loadPaymentInvoices()" hidden></select><input class="cf-in" id="p_cust_cari" type="text" autocomplete="off" aria-label="Customer" onchange="pilihPelangganBayar(this.value)"><small id="p_cust_info" class="muted"></small></div>
      <div class="field"><label>Tanggal Pembayaran *</label><input type="date" id="p_date" value="${dISO(new Date())}"></div>
      <div class="field"><label>Metode Pembayaran</label><select id="p_method"><option value="">Pilih metode</option><option>Transfer</option><option>Tunai</option><option>Cek / Giro</option><option>Lainnya</option></select></div>
      ${isian('p_ref','Referensi / Nomor Bukti','placeholder="Nomor transfer / bukti"')}
    </div></div>
  <div class="panel"><div class="byr-judul"><span>2</span>Nota yang belum lunas</div><div id="p_invoice_list" class="muted">Pilih customer untuk menampilkan Nota.</div></div>
  <div class="panel"><div class="byr-judul"><span>3</span>Potongan dan uang diterima</div>
    <div class="byr-dua"><div><div class="field"><label for="potongan_selisih">Selisih Pembayaran</label><div class="byr-selisih"><select id="selisih_arah" onchange="updatePaymentAllocationTotal()"><option value="kurang">Uang kurang</option><option value="lebih">Uang lebih</option></select><input id="potongan_selisih" type="text" inputmode="decimal" data-angka placeholder="0" oninput="updatePaymentAllocationTotal()"></div></div>${POTONGAN.slice(1).map(x=>uang(x[0],x[1])).join('')}${isian('p_potnote','Keterangan potongan','placeholder="Contoh: biaya transfer, retur"')}</div>
    <div>${uang('p_amount','Uang diterima *')}<div class="byr-hitung" id="p_hitung"></div></div></div>
    <div id="p_msg" class="error"></div>
    <div class="actions"><button class="alt" onclick="listPage('payments')">Batal</button><button id="savePayment" onclick="savePayment()">${edit?'Simpan Perubahan':'Simpan Pembayaran'}</button></div>
  </div></div>`;
  isiPelangganBayar();
  if(!piutangSegar())piutangAmbil().then(()=>{if($('p_customer'))isiPelangganBayar()}).catch(()=>{$('p_cust_info')&&($('p_cust_info').textContent='Daftar piutang belum bisa dimuat; semua customer ditampilkan.',isiPelangganBayar(true))});
  updatePaymentAllocationTotal();
}
// Hanya pelanggan yang masih punya sisa tagihan.
// Kotak "Pilih..." berpencarian (kombo.js) untuk pelanggan; nilainya tetap disimpan di select p_customer.
function pilihPelangganBayar(nama){
  const el=$('p_customer'),o=[...el.options].find(x=>x.value&&x.text.replace(/\s+/g,' ').trim()===nama);
  if(o&&el.value!==o.value){el.value=o.value;loadPaymentInvoices()}else samakanPelanggan();
}
function samakanPelanggan(){
  const el=$('p_customer'),c=$('p_cust_cari');if(!el||!c)return;const o=el.options[el.selectedIndex];
  c.value=o&&o.value?o.text:'';c.disabled=el.disabled;
}
function isiPelangganBayar(semua){
  const el=$('p_customer'),info=$('p_cust_info'),pilih=el.value,nota=(PT.data&&PT.data.invoices)||null;
  if(EDIT_BAYAR){const p=EDIT_BAYAR.payment;el.innerHTML=`<option value="${esc(p.customer_id)}">${esc(p.nama_customer)}</option>`;el.disabled=true;info.textContent='';samakanPelanggan();return}
  if(!nota&&!semua){el.innerHTML='<option value="">Memuat customer...</option>';samakanPelanggan();return}
  const sisa=new Map();(nota||[]).forEach(x=>{if(x.balance>0.009)sisa.set(String(x.customer_id),(sisa.get(String(x.customer_id))||0)+Number(x.balance))});
  const daftar=(BOOT?.customers||[]).filter(c=>semua||sisa.has(String(c.customer_id))).sort((a,b)=>String(a.nama).localeCompare(String(b.nama),'id'));
  el.innerHTML=`<option value="">${daftar.length?'Pilih customer':'Tidak ada customer berpiutang'}</option>`+daftar.map(c=>`<option value="${esc(c.customer_id)}">${esc(c.nama)}</option>`).join('');
  if(pilih&&daftar.some(c=>String(c.customer_id)===pilih))el.value=pilih;
  samakanPelanggan();
  if(info&&!semua)info.textContent=daftar.length?daftar.length+' customer masih punya piutang.':'';
}

async function loadPaymentInvoices(){
  const customerId=$('p_customer').value,el=$('p_invoice_list');
  samakanPelanggan();
  PAYMENT_INVOICES=[];el.innerHTML='<span class="muted">Memuat Nota...</span>';updatePaymentAllocationTotal();
  if(!customerId){el.textContent='Pilih customer untuk menampilkan Nota.';return;}
  try{
    const rows=EDIT_BAYAR?EDIT_BAYAR.invoices:await api('webGetPaymentInvoices',TOKEN,customerId);
    if($('p_customer')?.value!==customerId)return;
    PAYMENT_INVOICES=Array.isArray(rows)?[...rows].sort((a,b)=>String(a.tanggal).localeCompare(String(b.tanggal))):[];
    if(!PAYMENT_INVOICES.length){el.innerHTML='<div class="empty">Tidak ada Nota dengan sisa tagihan untuk customer ini.</div>';return;}
    el.innerHTML=`<div class="toolbar"><input id="p_cari" placeholder="Cari no. nota..." oninput="paymentFilter()"><button class="alt" onclick="paymentAll(true)">Pilih semua</button><button class="alt" onclick="paymentAll(false)">Kosongkan</button></div>
    <div class="byr-bulan" id="p_bulan"></div>
    <div class="tablewrap byr-tabel"><table><thead><tr><th>Pilih</th><th>Nota</th><th>Tanggal</th><th>Total</th><th>Sudah Dibayar</th><th>Sisa Tagihan</th><th>Dibayar Sekarang</th></tr></thead><tbody>
    ${PAYMENT_INVOICES.map(x=>`<tr data-no="${esc(String(x.invoice_no).toLowerCase())}" data-bln="${esc(String(x.tanggal||'').slice(0,7))}">
      <td class="c"><input type="checkbox" class="p_check" value="${esc(x.invoice_id)}" onchange="paymentSelectionChanged()"></td>
      <td class="c"><b>${esc(x.invoice_no)}</b></td><td class="c">${esc(pTgl(x.tanggal||''))}</td>
      <td class="r" title="Subtotal ${money(x.subtotal)} + PPN ${money(x.ppn)}">${money(x.total)}</td>
      <td class="r">${money(x.paid)}</td><td class="r"><b>${money(x.balance)}</b></td>
      <td><input class="p_alloc" data-id="${esc(x.invoice_id)}" type="text" inputmode="decimal" data-angka placeholder="0" disabled oninput="updatePaymentAllocationTotal()"></td>
    </tr>`).join('')}
    </tbody></table></div>`;
    paymentBulanBuat();paymentNomorBuat();
    updatePaymentAllocationTotal();
  }catch(e){el.textContent='Gagal memuat Nota: '+e.message;}
}
function paymentFilter(){const q=$('p_cari').value.trim().toLowerCase();document.querySelectorAll('.byr-tabel tbody tr').forEach(r=>r.style.display=r.dataset.no.includes(q)?'':'none')}
function paymentAll(ya){document.querySelectorAll('.p_check').forEach(c=>{if(!ya||c.closest('tr').style.display!=='none')c.checked=ya});paymentSelectionChanged()}

// Centang nota menurut bulan dan tahun (pilihan mengikuti Nota yang ada, jadi ikut berganti tahun).
const NAMA_BULAN=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
const notaBulan=(t,b)=>[...document.querySelectorAll('.p_check')].filter(x=>{const d=x.closest('tr').dataset.bln;return d.slice(0,4)===t&&(!b||d.slice(5)===b)});
function paymentBulanBuat(){
  const tahun=[...new Set(PAYMENT_INVOICES.map(x=>String(x.tanggal||'').slice(0,4)).filter(Boolean))].sort().reverse();
  $('p_bulan').innerHTML=`<div class="byr-bulan-kop"><b>Centang cepat per periode</b><span>Pilih bulan dan tahun, semua Nota periode itu langsung tercentang.</span></div>
  <div class="byr-bulan-isi"><label>Bulan<select id="pb_bulan" onchange="paymentBulanInfo()"></select></label><label>Tahun<select id="pb_tahun" onchange="paymentBulanIsi();paymentBulanInfo()">${tahun.map(t=>`<option>${t}</option>`).join('')}</select></label>
  <button type="button" id="pb_centang" onclick="paymentBulanCentang()">Centang</button><button type="button" class="alt" id="pb_lepas" onclick="paymentBulanCentang(true)">Lepas</button></div><div class="byr-bulan-info" id="pb_info"></div>`;
  paymentBulanIsi();paymentBulanInfo();
}
function paymentBulanIsi(){
  const t=$('pb_tahun').value,pilih=$('pb_bulan').value,ada={};
  PAYMENT_INVOICES.forEach(x=>{const d=String(x.tanggal||'');if(d.slice(0,4)===t)ada[d.slice(5,7)]=(ada[d.slice(5,7)]||0)+1});
  $('pb_bulan').innerHTML='<option value="">Pilih bulan</option>'+NAMA_BULAN.map((n,i)=>{const k=String(i+1).padStart(2,'0');return ada[k]?`<option value="${k}">${n} (${ada[k]} nota)</option>`:''}).join('')+'<option value="*">Satu tahun penuh</option>';
  if([...$('pb_bulan').options].some(o=>o.value===pilih))$('pb_bulan').value=pilih;
}
function paymentBulanInfo(){
  const t=$('pb_tahun').value,b=$('pb_bulan').value,info=$('pb_info'),pakai=!b?'':notaBulan(t,b==='*'?'':b);
  $('pb_centang').disabled=$('pb_lepas').disabled=!b;
  if(!b){info.textContent='';return}
  const sisa=pakai.reduce((n,x)=>n+Number(PAYMENT_INVOICES.find(v=>String(v.invoice_id)===x.value)?.balance||0),0);
  info.innerHTML=`<b>${pakai.length}</b> nota · sisa tagihan <b>${money(sisa)}</b> · ${pakai.filter(x=>x.checked).length} sudah tercentang`;
}
function paymentBulanCentang(lepas){
  const b=$('pb_bulan').value;if(!b)return;
  notaBulan($('pb_tahun').value,b==='*'?'':b).forEach(x=>x.checked=!lepas);paymentSelectionChanged();
}
// Centang nota dari daftar nomor yang ditempel. Rentang ditulis 45-47; nomor berhuruf ditulis apa adanya (1985A).
function paymentNomorBuat(){
  $('p_bulan').insertAdjacentHTML('beforeend',`<div class="byr-nomor"><div class="byr-bulan-kop"><b>Centang dari daftar nomor nota</b><span>Tempel nomor nota (pisahkan dengan koma, spasi, atau baris baru). Rentang boleh ditulis 45-47.</span></div>
  <textarea id="pn_teks" rows="3" placeholder="Contoh: 13, 45-47, 58-60, 74-75, 81" oninput="paymentNomorInfo()"></textarea>
  <div class="byr-bulan-isi"><button type="button" id="pn_centang" onclick="paymentNomorCentang()">Centang</button><button type="button" class="alt" id="pn_lepas" onclick="paymentNomorCentang(true)">Lepas</button></div><div class="byr-bulan-info" id="pn_info"></div></div>`);
  paymentNomorInfo();
}
function paymentNomorCocok(){
  const teks=($('pn_teks')?.value||'').toUpperCase().replace(/\s*[-–—]\s*/g,'-');
  const minta=[],salah=[],lihat=new Set();
  const tambah=n=>{if(!lihat.has(n)){lihat.add(n);minta.push(n)}};
  teks.split(/[\s,;]+/).filter(Boolean).forEach(t=>{
    let m;
    if(/^\d+[A-Z]?$/.test(t))tambah(t);
    else if((m=t.match(/^(\d+)-(\d+)$/))&&Number(m[1])<=Number(m[2])&&Number(m[2])-Number(m[1])<=5000){for(let i=Number(m[1]);i<=Number(m[2]);i++)tambah(String(i))}
    else salah.push(t);
  });
  const baris=new Map();
  document.querySelectorAll('.byr-tabel tbody tr').forEach(r=>baris.set(String(r.dataset.no).toUpperCase(),r.querySelector('.p_check')));
  const ketemu=[],tidakAda=[];
  minta.forEach(n=>baris.has(n)?ketemu.push(baris.get(n)):tidakAda.push(n));
  const sisa=ketemu.reduce((s,c)=>s+Number(PAYMENT_INVOICES.find(v=>String(v.invoice_id)===c.value)?.balance||0),0);
  return {minta,salah,ketemu,tidakAda,sisa};
}
function paymentNomorInfo(){
  const el=$('pn_info');if(!el)return;
  const h=paymentNomorCocok();
  $('pn_centang').disabled=$('pn_lepas').disabled=!h.ketemu.length;
  if(!h.minta.length&&!h.salah.length){el.textContent='';return}
  let t=`<b>${h.ketemu.length}</b> nota ditemukan di daftar · sisa tagihan <b>${money(h.sisa)}</b> · ${h.ketemu.filter(c=>c.checked).length} sudah tercentang`;
  if(h.tidakAda.length)t+=`<br>Tidak ada di daftar (sudah lunas atau milik customer lain): ${esc(h.tidakAda.slice(0,30).join(', ')+(h.tidakAda.length>30?' dan '+(h.tidakAda.length-30)+' lainnya':''))}`;
  if(h.salah.length)t+=`<br>Tidak terbaca: ${esc(h.salah.join(', '))}`;
  el.innerHTML=t;
}
function paymentNomorCentang(lepas){
  const h=paymentNomorCocok();if(!h.ketemu.length)return;
  h.ketemu.forEach(c=>c.checked=!lepas);paymentSelectionChanged();
}
// Nota yang dicentang langsung terisi sebesar sisa tagihannya.
function paymentSelectionChanged(){
  document.querySelectorAll('.p_check').forEach(ch=>{
    const input=ch.closest('tr').querySelector('.p_alloc');
    input.disabled=!ch.checked;ch.closest('tr').classList.toggle('on',ch.checked);
    if(!ch.checked){input.value='';delete input.dataset.exact}
    else if(!input.value){const inv=PAYMENT_INVOICES.find(x=>String(x.invoice_id)===ch.value);input.dataset.exact=inv.balance;input.value=angkaTeks(Math.max(1,Math.round(inv.balance)))}
  });
  if($('pb_bulan'))paymentBulanInfo();if($('pn_info'))paymentNomorInfo();updatePaymentAllocationTotal();
}
function nilaiPot(id){const v=angka($(id).value);return id==='potongan_selisih'&&$('selisih_arah').value==='lebih'?-v:v}
// Angka "Dibayar Sekarang" tampil bulat. Bila beda dari sisa tagihan kurang dari Rp 1, dipakai sisa tagihan persis agar Nota lunas.
function allocValue(input){const v=angka(input?.value),ex=Number(input?.dataset.exact||0);return v>0&&ex>0&&Math.abs(v-ex)<1?ex:v}
function paymentHitung(){
  const bulat=v=>Math.round(v*100)/100,nota=bulat([...document.querySelectorAll('.p_alloc')].reduce((s,x)=>s+allocValue(x),0));
  const pot=bulat(POTONGAN.reduce((s,x)=>s+nilaiPot(x[0]),0)),uang=angka($('p_amount').value);
  // tampil = jumlah angka yang terlihat per baris (dibulatkan satu per satu), agar sama dengan hitungan di layar.
  const tampil=[...document.querySelectorAll('.p_alloc')].reduce((s,x)=>s+Math.round(allocValue(x)),0);
  return {nota,tampil,pot,uang,beda:bulat(nota-pot-uang),jumlah:document.querySelectorAll('.p_check:checked').length,
    // pas: selisih kurang dari Rp 1, atau uang sama dengan jumlah angka yang tampil (sen tiap baris dibulatkan)
    get pas(){return Math.abs(this.beda)<1||(this.uang===this.tampil-Math.round(this.pot)&&Math.abs(this.beda)<=0.5*[...document.querySelectorAll('.p_alloc')].filter(x=>allocValue(x)>0).length+0.5)}};
}
// Uang diterima mengikuti "nota - potongan" sampai diketik sendiri.
function updatePaymentAllocationTotal(){
  const el=$('p_amount');if(!el)return;
  if(document.activeElement===el)el.dataset.manual=el.value?'1':'';
  if(!el.dataset.manual&&document.activeElement!==el){const h=paymentHitung(),v=h.tampil-Math.round(h.pot);el.value=v>0?angkaTeks(v):''}
  const h=paymentHitung(),baris=(a,b,k='')=>`<div class="${k}"><span>${a}</span><b>${b}</b></div>`;
  const status=!h.nota?baris('Centang nota yang dibayar','','info'):h.pas?baris('✓ Pas, siap disimpan','','pas'):
    h.beda>0?`<div class="kurang"><span>Uang kurang <b>${money(h.beda)}</b></span><button type="button" onclick="paymentSelisih()">Jadikan selisih</button></div><div class="byr-bagi"><button type="button" onclick="paymentBagi()">Bagikan otomatis</button></div><small>Klik <b>Bagikan otomatis</b> jika baru dibayar sebagian: uang diisikan dari nota paling lama.</small>`:
    `<div class="kurang"><span>Uang lebih <b>${money(-h.beda)}</b></span><button type="button" onclick="paymentSelisih()">Jadikan selisih</button></div><small>Atau centang nota lain jika uang ini untuk nota tersebut.</small>`;
  $('p_hitung').innerHTML=baris(`Nota dipilih (${h.jumlah})`,money(h.tampil))+baris(h.pot<0?'Selisih / potongan (menambah)':'Selisih / potongan',(h.pot<0?'+ ':'− ')+money(Math.abs(h.pot)))+baris('Uang diterima',money(h.uang),'tot')+status;
}
// Bayar sebagian: uang (+ potongan) diisikan ke nota tercentang dari yang paling atas (paling lama).
// Nota terakhir terisi sebagian; yang tidak kebagian dilepas centangnya.
function paymentBagi(){
  const h=paymentHitung();let sisa=Math.round(h.uang+h.pot),lunas=0,sebagian='',lepas=0;
  if(sisa<=0)return kabar('Ketik dulu Uang diterima.');
  document.querySelectorAll('.p_check:checked').forEach(ch=>{
    const input=ch.closest('tr').querySelector('.p_alloc'),inv=PAYMENT_INVOICES.find(x=>String(x.invoice_id)===ch.value),tagih=Math.max(1,Math.round(inv.balance));
    if(sisa>=tagih){input.dataset.exact=inv.balance;input.value=angkaTeks(tagih);sisa-=tagih;lunas++}
    else if(sisa>0){delete input.dataset.exact;input.value=angkaTeks(sisa);sisa=0;sebagian=inv.invoice_no}
    else{ch.checked=false;lepas++}
  });
  paymentSelectionChanged();
  kabar(lunas+' nota lunas'+(sebagian?', nota '+sebagian+' dibayar sebagian':'')+(lepas?', '+lepas+' nota belum dibayar (centang dilepas)':'')+'.',null,8000);
}
// Alokasi pembayaran lama bisa bersen. Bila hampir sama dengan sisa tagihan Nota (selisih di bawah Rp 1), pakai sisa tagihan penuh;
// selain itu dibulatkan. Dengan begitu mengedit pembayaran lama tidak menimbulkan selisih otomatis.
function alokasiLama(a){const inv=(PAYMENT_INVOICES||[]).find(x=>String(x.invoice_id)===String(a.invoice_id)),n=Number(a.nominal_alokasi||0);
  return inv&&Math.abs(n-Number(inv.balance))<1?Number(inv.balance):Math.max(1,Math.round(n))}
function paymentSelisih(){const h=paymentHitung(),v=Math.round(nilaiPot('potongan_selisih')+h.beda);$('selisih_arah').value=v<0?'lebih':'kurang';$('potongan_selisih').value=v?angkaTeks(Math.abs(v)):'';updatePaymentAllocationTotal()}

async function savePayment(){
  const customer=EDIT_BAYAR?{customer_id:EDIT_BAYAR.payment.customer_id,nama:EDIT_BAYAR.payment.nama_customer}:(BOOT?.customers||[]).find(c=>String(c.customer_id)===$('p_customer').value);
  const amount=angka($('p_amount').value),pot=Object.fromEntries(POTONGAN.map(x=>[x[0],nilaiPot(x[0])])),sen=paymentHitung().beda;
  if(sen&&paymentHitung().pas)pot.potongan_selisih=Math.round((pot.potongan_selisih+sen)*100)/100;
  const lunas=amount+potongan(pot);
  const checked=[...document.querySelectorAll('.p_check:checked')];
  const allocations=checked.map(ch=>{
    const input=[...document.querySelectorAll('.p_alloc')].find(x=>x.dataset.id===ch.value);
    return {invoice_id:ch.value,nominal_alokasi:allocValue(input)};
  });
  if(!$('p_date').value||!customer||lunas<=0||!allocations.length||allocations.some(a=>a.nominal_alokasi<=0)){
    $('p_msg').textContent='Lengkapi customer dan tanggal, centang nota, dan isi jumlah yang dibayar.';return;
  }
  const allocated=allocations.reduce((sum,a)=>sum+a.nominal_alokasi,0);
  if(Math.abs(allocated-lunas)>0.01){$('p_msg').textContent='Jumlah nota harus sama dengan uang diterima ditambah potongan.';return;}
  for(const a of allocations){
    const inv=PAYMENT_INVOICES.find(x=>String(x.invoice_id)===String(a.invoice_id));
    if(!inv||a.nominal_alokasi>Number(inv.balance||0)+0.01){$('p_msg').textContent='Alokasi melebihi sisa tagihan Nota '+(inv?.invoice_no||'yang dipilih')+'.';return;}
  }
  const data={tanggal_bayar:$('p_date').value,customer_id:customer.customer_id,nama_customer:customer.nama,metode:$('p_method').value,nominal:amount,referensi_bukti:$('p_ref').value,keterangan:'',...pot,keterangan_potongan:$('p_potnote').value,allocations};
  if(EDIT_BAYAR)return simpanEditBayar(data);
  const tmp='TMP-'+Date.now(),kInv=kunci('webList',SHEETS.invoices),invLama=CACHE.get(kInv)&&CACHE.get(kInv).v;
  const sn={p_date:data.tanggal_bayar,p_customer:String(customer.customer_id),p_method:data.metode,p_amount:$('p_amount').value,p_ref:data.referensi_bukti,selisih_arah:$('selisih_arah').value,p_potnote:data.keterangan_potongan,...Object.fromEntries(POTONGAN.map(x=>[x[0],$(x[0]).value]))};
  const row={payment_id:tmp,tanggal_bayar:data.tanggal_bayar,customer_id:data.customer_id,nama_customer:data.nama_customer,metode:data.metode,nominal:amount,referensi_bukti:data.referensi_bukti,keterangan:data.keterangan,...pot,status:'POSTED'};
  simpanCepat({sheet:'Payments',page:'payments',idf:'payment_id',noF:'no_bukti',tmp,pend:tmp,tukar:true,nama:'pembayaran',
   sukses:()=>{if(store('mj_page')==='payments'&&PL_TAB==='riwayat')listPage('payments')},
   ubah:rows=>rows.concat([row]),
   lain:()=>{if(invLama)isiCache(kInv,invLama.map(r=>{const a=allocations.find(x=>String(x.invoice_id)===String(r.invoice_id));if(!a)return r;const inv=PAYMENT_INVOICES.find(x=>String(x.invoice_id)===String(a.invoice_id));return Object.assign({},r,{status:Number(inv.balance||0)-a.nominal_alokasi<=0.009?'LUNAS':'BAYAR SEBAGIAN'})}))},
   urung:()=>{if(invLama)isiCache(kInv,invLama)},
   kirim:t=>send('webCreatePayment',t,data),
   buka:async()=>{paymentForm();Object.keys(sn).forEach(id=>{if($(id))$(id).value=sn[id]});$('p_amount').dataset.manual='1';await loadPaymentInvoices();allocations.forEach(a=>{const c=[...document.querySelectorAll('.p_check')].find(x=>x.value===String(a.invoice_id));if(c){c.checked=true;const i=c.closest('tr').querySelector('.p_alloc');const ex=alokasiLama(a);i.dataset.exact=ex;i.value=angkaTeks(Math.round(ex))}});paymentSelectionChanged()}});
}

/* ===== Riwayat: lihat bukti, edit ===== */
let PAY_ROWS=[],EDIT_BAYAR=null;
const IKON_MATA='<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" style="display:block"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
/* ===== Riwayat Pembayaran: tombol aksi di bar atas, kotak pilih baris, filter di bawah judul kolom, halaman ===== */
let PAY_SEL=new Set(),PAY_FLT={},PAY_PG={page:1,size:0},RG={y:0,m:0};
const IKON_MUAT='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:block"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 3v6h-6"/></svg>';
function toolbarList(page){
  if(page!=='payments')return `<div class="toolbar"><input id="q" placeholder="Cari data..." oninput="filterRows()"><button class="alt" onclick="segarkan();listPage('${page}')">Muat ulang</button></div>`;
  return `<div class="toolbar byr-bar"><input id="q" type="hidden"><button class="alt" id="bb_muat" title="Muat ulang data" aria-label="Muat ulang data" onclick="muatUlangBayar()">${IKON_MUAT}</button>`+
    `<button class="alt" id="bb_lihat" title="Lihat rincian pembayaran" aria-label="Lihat rincian pembayaran" onclick="lihatBukti(this)" disabled>${IKON_MATA}</button>`+
    `<button class="alt" id="bb_edit" onclick="editBayar(this)" disabled>Edit</button><button class="danger" id="bb_batal" onclick="hapusBayar(this)" disabled>Hapus</button><button class="alt" id="bb_reset" title="Hapus semua filter dan pilihan baris" onclick="resetBayar()">Reset</button>`+
    `<span class="muted" id="bb_info"></span><span class="muted" id="bb_hit"></span></div>`}
const urutBayarBaru=a=>a.map((r,i)=>({r,i})).sort((x,y)=>{const p=String(x.r.no_bukti||''),q=String(y.r.no_bukti||'');
  if(!p!==!q)return p?1:-1;                                   // yang belum bernomor (sedang disimpan) paling atas
  return q.localeCompare(p,'id',{numeric:true})||y.i-x.i}).map(x=>x.r);
// Muat ulang: data diambil lagi dari server, filter dan pilihan baris tetap.
function muatUlangBayar(){rgTutup();segarkan();listPage('payments')}
// Reset: semua filter dan pilihan baris dikosongkan (data tidak diambil ulang).
function resetBayar(){urutHapus('pay');rgTutup();PAY_FLT={};PAY_SEL.clear();PAY_PG.page=1;
  ['f_no','f_pel','f_met','f_uang','f_ref'].forEach(id=>{const e=$(id);if(e)e.value=''});rgTampil();filterKolom();pilihBayar('')}
const barisAttr=(page,r)=>page==='payments'?` data-id="${esc(r.payment_id)}" data-cust="${esc(r.customer_id)}" data-st="${esc(r.status)}" data-tgl="${esc(String(r.tanggal_bayar||'').slice(0,10))}"`:'';
// Filter hanya untuk: No. Transaksi, Tanggal (satu kotak: klik tanggal awal lalu tanggal akhir), Pelanggan, Metode (pilihan dari data), Referensi.
const barisFilter=()=>{const teks=(id,nama)=>`<th><input class="cf-in" id="${id}" placeholder="Filter" autocomplete="off" aria-label="Filter ${nama}" oninput="filterKolom()"></th>`;
  return `<tr class="cf"><th><div class="byr-pilih"><input type="checkbox" id="byr_all" title="Pilih semua baris di halaman ini" aria-label="Pilih semua baris di halaman ini" onchange="paySemua(this.checked)">${teks('f_no','No. Transaksi').slice(4,-5)}</div></th><th class="cf-tg"><div class="rg"><textarea class="cf-in" id="f_tg" rows="2" readonly placeholder="Semua tanggal" aria-label="Filter Tanggal" onclick="rgBuka()"></textarea><button type="button" class="rg-x" id="f_tgx" title="Hapus filter tanggal" aria-label="Hapus filter tanggal" onclick="rgHapus()">×</button></div></th>`+
    `${teks('f_pel','Customer')}<th><select class="cf-in" id="f_met" aria-label="Filter Metode" onchange="filterKolom()"></select></th>${teks('f_uang','Uang Diterima')}<th></th>${teks('f_ref','Referensi')}<th></th></tr>`};
function filterKolom(tetap){
  const g=id=>{const e=$(id);return e?e.value.trim():''};
  const F=Object.assign(PAY_FLT,{no:g('f_no'),pel:g('f_pel'),met:g('f_met'),uang:g('f_uang'),ref:g('f_ref')});
  const isi=(tr,i,v)=>{if(!v)return true;const c=tr.cells[i];return !!c&&c.textContent.toLowerCase().includes(v.toLowerCase())};
  const polos=t=>String(t).toLowerCase().replace(/[^0-9a-z]/g,''),uang=(tr,v)=>!v||(!!tr.cells[4]&&polos(tr.cells[4].textContent).includes(polos(v)));
  const baris=[...document.querySelectorAll('#rows tr[data-id]')];
  baris.forEach(tr=>{const t=tr.dataset.tgl||'';
    tr.dataset.cocok=(isi(tr,0,F.no)&&isi(tr,2,F.pel)&&isi(tr,6,F.ref)&&uang(tr,F.uang)&&(!F.met||(!!tr.cells[3]&&tr.cells[3].textContent.trim()===F.met))&&(!F.tga||(!!t&&t>=F.tga))&&(!F.tgz||(!!t&&t<=F.tgz)))?'1':'0';
    // Pembayaran yang sudah dihapus (BATAL) tidak ditampilkan; datanya tetap ada di spreadsheet.
    const hapus=tr.dataset.st==='BATAL';tr.dataset.batal=hapus&&tr.dataset.cocok==='1'?'1':'';if(hapus)tr.dataset.cocok='0'});
  const aktif=baris.filter(t=>t.dataset.st!=='BATAL').length,ket=document.querySelector('#content .head p');if(ket)ket.textContent=aktif.toLocaleString('id-ID')+' data ditemukan.';
  if(tetap!==true)PAY_PG.page=1;
  payHalaman();
  const hit=$('bb_hit');if(hit)hit.textContent=[F.no,F.pel,F.met,F.uang,F.ref,F.tga].some(Boolean)?baris.filter(t=>t.dataset.cocok==='1').length+' dari '+aktif+' baris':''}
// Halaman: hanya baris yang cocok dengan filter yang dibagi per halaman.
function payHalaman(){
  urutDom('pay',$('rows'),'tr[data-id]');
  const s=PAY_PG,semua=[...document.querySelectorAll('#rows tr[data-id]')],cocok=semua.filter(t=>t.dataset.cocok!=='0');
  s.size=s.size||Number(pref('mj_size'))||10;
  const n=cocok.length,pages=Math.max(1,Math.ceil(n/s.size)),f=v=>v.toLocaleString('id-ID');s.page=Math.min(Math.max(1,s.page),pages);
  const awal=(s.page-1)*s.size;semua.forEach(t=>{t.style.display='none'});cocok.slice(awal,awal+s.size).forEach(t=>{t.style.display=''});
  const k=$('byr_kosong');if(k)k.style.display=semua.length&&!n?'':'none';
  const tampak=new Set(payTampak().map(t=>t.dataset.id));PAY_SEL=new Set([...PAY_SEL].filter(id=>tampak.has(id)));payTandai();
  const pg=$('byr_pg');if(pg)pg.innerHTML=`<span>Menampilkan ${n?f(awal+1):0}–${f(Math.min(awal+s.size,n))} dari ${f(n)}</span><div>Baris <select onchange="paySize(this.value)">${[10,25,50,100].map(v=>`<option${v===s.size?' selected':''}>${v}</option>`).join('')}</select><button class="alt" ${s.page<=1?'disabled':''} onclick="payGo(-1)">‹ Sebelumnya</button><span>Hal. ${s.page} / ${pages}</span><button class="alt" ${s.page>=pages?'disabled':''} onclick="payGo(1)">Berikutnya ›</button></div>`}
function payGo(n){PAY_PG.page+=n;payHalaman()}
function paySize(v){pref('mj_size',v);PAY_PG.size=Number(v);PAY_PG.page=1;payHalaman()}
/* Pemilih rentang tanggal dalam satu kotak: klik tanggal awal, lalu klik tanggal akhir. */
const BLN_ID=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'],HARI_ID=['Sen','Sel','Rab','Kam','Jum','Sab','Min'];
const isiTgl=(y,m,d)=>y+'-'+String(m+1).padStart(2,'0')+'-'+String(d).padStart(2,'0'),tglId=t=>t?t.slice(8,10)+'/'+t.slice(5,7)+'/'+t.slice(0,4):'';
const rgObj=()=>$('dRows')?DOC_TG:$('kd_rows')?KD_FLT:$('pa_rows')?PA_FLT:PAY_FLT,rgTerap=()=>$('dRows')?dChange(store('mj_page')):$('kd_rows')?kdTerap():$('pa_rows')?paFilter():filterKolom();
function rgTampil(){const e=$('f_tg');if(!e)return;const a=rgObj().tga||'',z=rgObj().tgz||'';
  e.value=a?tglId(a)+(z&&z!==a?'\n'+tglId(z):z?'':'\ns/d ...'):'';const x=$('f_tgx');if(x)x.style.display=a?'':'none'}
function rgGambar(){const p=$('rg_pop');if(!p)return;
  const {y,m}=RG,a=rgObj().tga||'',z=rgObj().tgz||'',awal=(new Date(y,m,1).getDay()+6)%7,hr=new Date(y,m+1,0).getDate(),t0=new Date(),hariIni=isiTgl(t0.getFullYear(),t0.getMonth(),t0.getDate());
  let sel='<i></i>'.repeat(awal);
  for(let d=1;d<=hr;d++){const t=isiTgl(y,m,d),c=['rg-d'];if(t===a)c.push('mulai');if(t===z)c.push('akhir');if(a&&z&&t>a&&t<z)c.push('dalam');if(t===hariIni)c.push('hari');sel+=`<button type="button" class="${c.join(' ')}" data-t="${t}">${d}</button>`}
  p.innerHTML=`<div class="rg-atas"><button type="button" data-n="-1" title="Bulan sebelumnya">‹</button><select data-s="m" aria-label="Bulan">${BLN_ID.map((b,i)=>`<option value="${i}"${i===m?' selected':''}>${b}</option>`).join('')}</select><select data-s="y" aria-label="Tahun">${rgTahun().map(t=>`<option${t===y?' selected':''}>${t}</option>`).join('')}</select><button type="button" data-n="1" title="Bulan berikutnya">›</button></div>`+
    `<div class="rg-info">${a&&!z?'Pilih tanggal akhir':'Pilih tanggal awal'}</div><div class="rg-grid">${HARI_ID.map(h=>`<span>${h}</span>`).join('')}${sel}</div><div class="rg-kaki"><button type="button" class="alt" data-aksi="hapus">Hapus</button><button type="button" class="alt" data-aksi="tutup">Tutup</button></div>`}
function rgTahun(){const n=new Date().getFullYear(),th=[...document.querySelectorAll('#rows tr[data-tgl],#kd_rows tr[data-tgl]')].map(t=>+String(t.dataset.tgl).slice(0,4)).filter(Boolean).concat(($('pa_rows')?PA.rows:[]).map(x=>+String(x.tanggal).slice(0,4)).filter(Boolean)).concat(($('dRows')&&DOCSTATE[store('mj_page')]?DOCSTATE[store('mj_page')].rows:[]).map(x=>+String(x.tanggal).slice(0,4)).filter(Boolean));
  const a=Math.min(n,RG.y,...th),z=Math.max(n+1,RG.y,...th);return Array.from({length:z-a+1},(_,i)=>a+i)}
function rgPilih(e){const x=e.target.closest('select[data-s]');if(!x)return;RG[x.dataset.s]=Number(x.value);rgGambar()}
function rgPosisi(){const p=$('rg_pop'),e=$('f_tg');if(!p||!e)return;const r=e.getBoundingClientRect(),h=p.offsetHeight,w=p.offsetWidth;
  p.style.left=Math.max(8,Math.min(r.left,innerWidth-w-8))+'px';p.style.top=(r.bottom+h+8>innerHeight&&r.top>h+8?r.top-h-4:r.bottom+4)+'px'}
function rgBuka(){rgTutup();if(!$('f_tg'))return;
  const p=document.createElement('div');p.id='rg_pop';p.className='rg-pop';document.body.appendChild(p);
  const b=rgObj().tga?new Date(rgObj().tga+'T00:00:00'):new Date();RG={y:b.getFullYear(),m:b.getMonth()};
  p.onclick=rgKlik;p.onchange=rgPilih;rgGambar();rgPosisi();
  setTimeout(()=>{document.addEventListener('mousedown',rgLuar);document.addEventListener('keydown',rgTombol);addEventListener('scroll',rgTutup,true);addEventListener('resize',rgTutup)},0)}
function rgTutup(){const p=$('rg_pop');if(p)p.remove();document.removeEventListener('mousedown',rgLuar);document.removeEventListener('keydown',rgTombol);removeEventListener('scroll',rgTutup,true);removeEventListener('resize',rgTutup)}
function rgLuar(e){if(!e.target.closest('#rg_pop,#f_tg,#f_tgx'))rgTutup()}
function rgTombol(e){if(e.key==='Escape')rgTutup()}
function rgHapus(){rgObj().tga=rgObj().tgz='';rgTutup();rgTampil();rgTerap()}
function rgKlik(e){const b=e.target.closest('button');if(!b)return;
  if(b.dataset.n){const t=new Date(RG.y,RG.m+Number(b.dataset.n),1);RG={y:t.getFullYear(),m:t.getMonth()};return rgGambar()}
  if(b.dataset.aksi==='hapus'){rgObj().tga=rgObj().tgz='';rgTampil();rgTerap();return rgGambar()}
  if(b.dataset.aksi==='tutup')return rgTutup();
  const t=b.dataset.t;if(!t)return;const a=rgObj().tga,z=rgObj().tgz;
  if(!a||z){rgObj().tga=t;rgObj().tgz='';rgTampil();rgTerap();rgGambar()}                 // klik pertama: tanggal awal
  else{if(t<a){rgObj().tgz=a;rgObj().tga=t}else rgObj().tgz=t;rgTampil();rgTerap();rgTutup()}   // klik kedua: tanggal akhir
}
// Pilihan baris bisa lebih dari satu. pilihBayar = hanya satu baris ini.
const payTampak=()=>[...document.querySelectorAll('#rows tr[data-id]')].filter(t=>t.style.display!=='none');
function pilihBayar(id){PAY_SEL=new Set(id?[id]:[]);payTandai()}
function payCentang(id,on){on?PAY_SEL.add(id):PAY_SEL.delete(id);payTandai()}
function paySemua(on){PAY_SEL=new Set(on?payTampak().map(t=>t.dataset.id):[]);payTandai()}
function payTandai(){
  document.querySelectorAll('#rows tr[data-id]').forEach(t=>{const on=PAY_SEL.has(t.dataset.id);t.classList.toggle('sel',on);const c=t.querySelector('.pil');if(c)c.checked=on});
  const all=$('byr_all');if(all){const v=payTampak(),n=v.filter(t=>PAY_SEL.has(t.dataset.id)).length;all.checked=!!n&&n===v.length;all.indeterminate=!!n&&n<v.length;all.disabled=!v.length}
  const b=['bb_lihat','bb_edit','bb_batal'].map(x=>$(x));if(!b[0])return;
  const pilih=[...document.querySelectorAll('#rows tr.sel')],tr=pilih.length===1?pilih[0]:null;
  const sedang=pilih.some(t=>String(t.dataset.id).startsWith('TMP-')||MENYIMPAN.has(String(t.dataset.id)));
  const admin=!sedang&&!!USER&&USER.role==='ADMIN',bisa=pilih.filter(t=>t.dataset.st==='POSTED').length;
  b.forEach(x=>{x.dataset.id=tr?tr.dataset.id:'';x.dataset.cust=tr?tr.dataset.cust:''});
  b[0].disabled=!tr||sedang;b[1].disabled=!tr||!admin||!bisa;b[2].disabled=!admin||!bisa;
  $('bb_info').textContent=!pilih.length?'Centang kotak di kiri No. Transaksi untuk memilih baris.':sedang?'Menyimpan...':pilih.length>1?pilih.length+' baris dipilih':tr.cells[0].textContent.trim()+(tr.dataset.st!=='POSTED'?' · sudah dihapus':admin?'':' · edit dan hapus hanya untuk admin')}
// Lebar kolom mengikuti isi terpanjang di SEMUA baris (termasuk yang disembunyikan filter/halaman),
// dihitung sekali setelah data tampil. Jadi tabel tidak berubah ukuran saat filter diketik.
// Bila lebih lebar dari layar, tabel bisa digeser ke kiri/kanan.
function lebarTetap(body){
  if(!body)return;const tbl=body.closest('table');if(!tbl)return;
  const bar=[...body.querySelectorAll('tr')].filter(r=>r.cells.length>1&&!r.querySelector('td.empty')),
    heads=[...tbl.querySelectorAll('thead tr:not(.cf) th')];
  if(!bar.length||!heads.length)return;
  const cv=lebarTetap.cv||(lebarTetap.cv=document.createElement('canvas').getContext('2d')),
    font=el=>{const c=getComputedStyle(el);return c.fontStyle+' '+c.fontWeight+' '+c.fontSize+' '+c.fontFamily},
    td0=bar[0].cells[0],cs=getComputedStyle(td0),fTd=font(td0),fTh=font(heads[0]),
    pad=(parseFloat(cs.paddingLeft)||0)+(parseFloat(cs.paddingRight)||0),
    ukur=(s,f)=>{cv.font=f;return cv.measureText(String(s??'')).width};
  const lebar=heads.map(th=>Math.max(96,Math.ceil(ukur(th.textContent.trim().toUpperCase(),fTh)*1.12+54)));
  bar.forEach(tr=>[...tr.cells].forEach((td,i)=>{if(i>=lebar.length)return;
    let m=0;[...td.childNodes].forEach(n=>{if(n.nodeType===1&&/^(INPUT|BUTTON)$/.test(n.tagName))return;m=Math.max(m,ukur(String(n.textContent||'').trim(),fTd))});
    m=m*1.05+(td.querySelector('.pil')?32:0)+(td.querySelector('.bdg')?22:0);
    lebar[i]=Math.max(lebar[i],Math.ceil(m+pad+14))}));
  heads.forEach((th,i)=>{if(getComputedStyle(th).display==='none')lebar[i]=0}); // kolom tersembunyi tidak diberi ruang
  tbl.querySelectorAll('colgroup').forEach(c=>c.remove());
  const cg=document.createElement('colgroup');cg.innerHTML=lebar.map(w=>`<col style="width:${Math.min(w,900)}px">`).join('');
  tbl.insertBefore(cg,tbl.firstChild);
  tbl.style.tableLayout='fixed';tbl.style.minWidth='100%';
  tbl.style.width=lebar.reduce((x,y)=>x+Math.min(y,900),0)+'px'}
function bayarInit(){
  const r=$('rows');if(!r)return;rgTutup();
  const data=[...r.querySelectorAll('tr[data-id]')];
  {const th=judulTabel(r);urutPasang('pay',th.map((x,i)=>i<th.length-1?x:null),()=>{PAY_PG.page=1;payHalaman()})}
  // Kotak kecil di kiri No. Transaksi: klik = pilih baris.
  data.forEach(tr=>{const c=tr.cells[0];if(c&&!c.querySelector('.pil')){const k=document.createElement('input');k.type='checkbox';k.className='pil';k.title='Pilih baris';k.setAttribute('aria-label','Pilih baris');c.insertBefore(k,c.firstChild)}});
  if(data.length&&!$('byr_kosong'))r.insertAdjacentHTML('afterbegin',`<tr id="byr_kosong" style="display:none"><td class="empty" colspan="8">Tidak ada pembayaran yang cocok dengan filter.</td></tr>`);
  const tw=r.closest('.tablewrap');if(tw&&!$('byr_pg'))tw.insertAdjacentHTML('afterend','<div class="dl-pager byr-pager" id="byr_pg"></div>');
  // Pilihan Metode otomatis dari data yang ada.
  const m=[...new Set(data.map(t=>t.cells[3]?t.cells[3].textContent.trim():'').filter(Boolean))].sort((x,y)=>x.localeCompare(y,'id'));
  $('f_met').innerHTML='<option value="">Semua</option>'+m.map(x=>`<option value="${esc(x)}">${esc(x)}</option>`).join('');
  [['f_no','no'],['f_pel','pel'],['f_met','met'],['f_uang','uang'],['f_ref','ref']].forEach(([id,k])=>{$(id).value=PAY_FLT[k]||''});
  rgTampil();filterKolom(true);
  r.closest('table').querySelectorAll('thead tr:not(.cf) th').forEach(th=>{th.style.setProperty('background','var(--navy)','important');th.style.setProperty('color','#fff','important')});
  payTandai();
  r.onclick=e=>{const tr=e.target.closest('tr[data-id]');if(!tr)return;
    if(e.target.classList.contains('pil'))payCentang(tr.dataset.id,e.target.checked)};
  r.ondblclick=e=>{const tr=e.target.closest('tr[data-id]');if(!tr||e.target.classList.contains('pil'))return;pilihBayar(tr.dataset.id);if(!$('bb_lihat').disabled)lihatBukti($('bb_lihat'))}}
function aksiBayar(r){
  if(String(r.payment_id).startsWith('TMP-')||MENYIMPAN.has(String(r.payment_id)))return '<span class="muted">Menyimpan...</span>';
  const kecil='padding:4px 8px;font-size:11px',data=`data-id="${esc(r.payment_id)}" data-cust="${esc(r.customer_id)}"`;
  const admin=r.status==='POSTED'&&USER&&USER.role==='ADMIN';
  return `<div style="display:flex;gap:6px;justify-content:center;align-items:center"><button class="alt" style="${kecil}" ${data} title="Lihat rincian pembayaran" aria-label="Lihat rincian pembayaran" onclick="lihatBukti(this)">${IKON_MATA}</button>`+
    (admin?`<button class="alt" style="${kecil}" ${data} onclick="editBayar(this)">Edit</button><button class="danger" style="${kecil}" ${data} onclick="batalBayar(this)">Hapus</button>`:'')+'</div>';
}
// Rincian diambil sejak halaman Pembayaran dibuka, agar tombol mata langsung menampilkannya.
let BUKTI={gen:-1,data:null,janji:null},BUKTI_BUKA='';
function ambilBukti(){
  if(BUKTI.gen!==GEN)BUKTI={gen:GEN,data:null,janji:null};
  const b=BUKTI;
  if(!b.janji)b.janji=api('webPaymentHistory',TOKEN,'').then(v=>b.data=v).finally(()=>b.janji=null);
  return b.janji;
}
async function lihatBukti(btn){
  const id=btn.dataset.id,row=PAY_ROWS.find(x=>String(x.payment_id)===id),cetakBtn=document.querySelector('#printOverlay .ptool button');
  const cari=d=>(d||[]).find(x=>String(x.payment_id)===id);
  let co=CACHE.get(kunci('webPengaturan','getCompany'))?.v||{};
  const tampil=(h,memuat)=>{$('printBody').innerHTML=pBukti(Object.assign({},row,h),co,memuat);cetakBtn.disabled=memuat;$('pdfBtn').disabled=memuat};
  const lama=BUKTI.gen===GEN?cari(BUKTI.data):null;
  BUKTI_BUKA=id;tampil(lama,!lama);
  $('printOverlay').classList.remove('hidden');document.body.classList.add('printing');$('printOverlay').scrollTop=0;
  try{const [riwayat,c]=await Promise.all([ambilBukti(),api('webPengaturan',TOKEN,'getCompany').catch(()=>co)]);
    if(BUKTI_BUKA!==id)return;
    const h=cari(riwayat);if(!h)throw new Error('Pembayaran tidak ditemukan. Klik Muat ulang.');
    co=c||{};tampil(h,false);
  }catch(e){if(BUKTI_BUKA===id&&!lama){closePrint();alert(e.message)}}
}
function pBukti(p,co,memuat){
  const c=Object.assign({nama:'CV. MERDEKA JAYA'},co),batal=p.status!=='POSTED';
  const pot=POTONGAN.filter(x=>Number(p[x[0]])).map(x=>{const v=Number(p[x[0]]);return [x[0]==='potongan_selisih'?'Selisih (uang '+(v<0?'lebih':'kurang')+')':x[1],v]});
  const total=Number(p.nominal||0)+potongan(p),nota=p.allocations||[];
  // Daftar nota dibagi ke samping (urut ke bawah) agar muat satu halaman.
  const kolom=nota.length>30?3:nota.length>12?2:1,isi=Math.ceil(nota.length/kolom)||1;
  const tabel=Array.from({length:kolom},(_,k)=>`<table class="pi"><thead><tr><th class="c">No</th><th class="c">No. Nota</th><th class="r">Jumlah (Rp)</th></tr></thead><tbody>${nota.slice(k*isi,(k+1)*isi).map((a,i)=>`<tr><td class="c">${k*isi+i+1}</td><td class="c">${esc(a.invoice_no)}</td><td class="r">${pNum(Math.round(a.nominal_alokasi))}</td></tr>`).join('')}<tr><td colspan="2" class="c"><b>Subtotal</b></td><td class="r"><b>${pNum(Math.round(nota.slice(k*isi,(k+1)*isi).reduce((t,a)=>t+Number(a.nominal_alokasi||0),0)))}</b></td></tr></tbody></table>`).join('');
  const baris=(a,v,k='')=>`<div class="${k}"><span>${a}</span><b>${money(v)}</b></div>`;
  return `<style>.pr-kol{display:grid;gap:10px;align-items:start;padding-right:1px}#printBody .pr-kol table{width:100%;margin:0}#printBody .pr-kol :is(th,td){padding:3px 5px;font-size:11px;line-height:1.25}#printBody .pr-kol .c{text-align:center}#printBody .pr-kol .r{text-align:right}#printBody .pr-kol table.pi th{text-align:center}
  @media screen and (min-width:820px){#printBody:has(.pr){max-width:210mm;min-height:297mm;padding:12mm}}@media print{@page{size:A4 portrait;margin:12mm}}
  .pr-bawah{display:flex;flex-wrap:wrap;gap:12px 24px;align-items:flex-start;margin-top:28px}.pr-ket{flex:1 1 220px;line-height:1.5}.pr-ket p{margin:0 0 10px}.pr-total{flex:0 1 340px;margin:0 1px 0 auto;font-size:12px;border:1px solid #000;break-inside:avoid}.pr-total div{display:flex;justify-content:space-between;gap:12px;padding:4px 10px}.pr-total div:first-child{padding-top:7px}.pr-total .tot{border-top:1px solid #000;margin-top:3px;padding:7px 10px;font-size:14px;font-weight:bold}.pr-akhir{break-inside:avoid}
  @media screen and (max-width:600px){.pr-kol{grid-template-columns:1fr!important}}</style>
  <div class="pr"><div class="pk" style="position:relative">${logoKop(c)}<b>${esc(c.nama)}</b>${esc(c.alamat||'')}<br>${c.telp?'Telp. '+esc(c.telp):''}${c.email?' &nbsp; Email: '+esc(c.email):''}${c.npwp?' &nbsp; NPWP: '+esc(c.npwp):''}</div>
  <div class="pt">RINCIAN PEMBAYARAN${batal?' (DIHAPUS)':''}</div>
  <div class="pinfo"><table>${pRow('No. Transaksi',p.no_bukti||p.payment_id)}${pRow('Tanggal',pTgl(p.tanggal_bayar))}${pRow('Metode',p.metode)}${pRow('Referensi',p.referensi_bukti)}</table><table><tr><td>Diterima dari</td></tr><tr><td><b>${esc(p.nama_customer)}</b></td></tr>${nota.length?`<tr><td>Jumlah nota: ${nota.length}</td></tr>`:''}</table></div>
  ${nota.length?`<div class="pr-kol" style="grid-template-columns:repeat(${kolom},minmax(0,1fr))">${tabel}</div>`:`<p>${memuat?'Memuat daftar nota...':'Rincian nota sudah dilepas karena pembayaran dihapus.'}</p>`}
  <div class="pr-akhir pr-bawah"><div class="pr-total" style="order:2">${nota.length?baris('Total nota dibayar',total):''}${pot.map(x=>baris(esc(x[0]),x[1])).join('')}${baris('UANG DITERIMA',p.nominal,'tot')}</div>
  <div class="pr-ket" style="order:1"><p>Terbilang: <i>${esc(pTerbilang(p.nominal))}</i></p>
  ${p.keterangan_potongan?`<p>Keterangan potongan: ${esc(p.keterangan_potongan)}</p>`:''}</div></div></div>`;
}
// Susun data edit dari yang sudah ada di browser; null bila belum lengkap (lalu diambil dari server).
function editDariData(p){
  const segar=PT.data&&PT.gen===GEN,riwayat=(BUKTI.gen===GEN&&BUKTI.data)||(segar&&PT.data.riwayat);
  const h=riwayat&&riwayat.find(x=>String(x.payment_id)===String(p.payment_id));
  if(!segar||!h||!p.customer_id)return null;
  const nota=PT.data.invoices.filter(x=>String(x.customer_id)===String(p.customer_id)),milik={},allocations=[];
  for(const a of h.allocations){
    const cocok=nota.filter(x=>String(x.invoice_no)===String(a.invoice_no));
    if(cocok.length!==1)return null; // nomor nota kembar antar tahun: biar server yang menentukan
    const id=String(cocok[0].invoice_id);milik[id]=Number(a.nominal_alokasi);
    allocations.push({invoice_id:id,nominal_alokasi:Number(a.nominal_alokasi)});
  }
  const invoices=nota.map(x=>{const paid=kpBulat(x.paid-(milik[x.invoice_id]||0));return Object.assign({},x,{paid,balance:kpBulat(Math.max(0,x.total-paid))})})
    .filter(x=>x.balance>0.009||milik[x.invoice_id]);
  return {payment:p,allocations,invoices};
}
function formEdit(e){
  const p=e.payment;paymentForm(e);
  if(p.metode&&![...$('p_method').options].some(o=>o.value===p.metode))$('p_method').add(new Option(p.metode,p.metode));
  $('p_date').value=String(p.tanggal_bayar).slice(0,10);$('p_method').value=p.metode||'';$('p_ref').value=p.referensi_bukti||'';$('p_potnote').value=p.keterangan_potongan||'';
  const sel=Number(p.potongan_selisih||0);$('selisih_arah').value=sel<0?'lebih':'kurang';$('potongan_selisih').value=sel?angkaTeks(Math.abs(sel)):'';
  ['potongan_jasa','potongan_lain'].forEach(k=>$(k).value=Number(p[k])?angkaTeks(p[k]):'');
  $('p_amount').value=angkaTeks(Number(p.nominal||0));$('p_amount').dataset.manual='1';
  updatePaymentAllocationTotal();
}
async function notaEdit(e){
  await loadPaymentInvoices();
  e.allocations.forEach(a=>{const c=[...document.querySelectorAll('.p_check')].find(x=>x.value===String(a.invoice_id));if(!c)return;
    c.checked=true;const i=c.closest('tr').querySelector('.p_alloc');const ex=alokasiLama(a);i.dataset.exact=ex;i.value=angkaTeks(Math.round(ex))});
  paymentSelectionChanged();
}
async function editBayar(btn){
  const id=btn.dataset.id,row=PAY_ROWS.find(x=>String(x.payment_id)===id);if(!row)return;
  const siap=editDariData(row);
  if(siap){formEdit(siap);await notaEdit(siap);return}
  // Form langsung tampil; daftar nota menyusul.
  const e={payment:row,invoices:[],allocations:[]};formEdit(e);
  $('p_invoice_list').textContent='Memuat nota...';$('savePayment').disabled=true;
  try{const d=await send('webGetPaymentEdit',TOKEN,id);
    if(EDIT_BAYAR!==e||!$('p_invoice_list'))return;
    e.invoices=d.invoices;e.allocations=d.allocations;await notaEdit(e);$('savePayment').disabled=false;
  }catch(err){if(EDIT_BAYAR===e&&$('p_invoice_list'))$('p_invoice_list').textContent='Gagal memuat nota: '+err.message}
}
// Daftar langsung diperbarui; server menyimpan di belakang layar.
function simpanEditBayar(data){
  const e=EDIT_BAYAR,id=String(e.payment.payment_id);EDIT_BAYAR=null;
  simpanCepat({sheet:'Payments',page:'payments',idf:'payment_id',pend:id,nama:'perubahan pembayaran',
   sukses:()=>{if(store('mj_page')==='payments'&&PL_TAB==='riwayat')listPage('payments')},
   ubah:rows=>rows.map(r=>{if(String(r.payment_id)!==id)return r;const x=Object.assign(r,data);delete x.allocations;return x}),
   kirim:t=>send('webUpdatePayment',t,id,data),
   buka:async()=>{const lagi={payment:Object.assign({},e.payment,data),invoices:e.invoices,allocations:data.allocations};formEdit(lagi);await notaEdit(lagi)}});
}

/* ===== Pelunasan Awal: tandai nota lama yang sudah dibayar sebelum memakai aplikasi ===== */
let PA={rows:[],pilih:new Set(),jalan:false};
addEventListener('beforeunload',e=>{if(PA.jalan){e.preventDefault();e.returnValue=''}});
async function batalBayar(btn){
  const id=btn.dataset.id,row=PAY_ROWS.find(x=>String(x.payment_id)===id);if(!row)return;
  const riwayat=(BUKTI.gen===GEN&&BUKTI.data)||(PT.data&&PT.data.riwayat)||[],h=riwayat.find(x=>String(x.payment_id)===id);
  const nota=((h&&h.allocations)||[]).map(a=>a.invoice_no),daftar=nota.slice(0,10).join(', ')+(nota.length>10?' dan '+(nota.length-10)+' lainnya':'');
  if(!await konfirmasi('Hapus pembayaran '+row.nama_customer+' sebesar '+money(row.nominal)+(daftar?' untuk nota '+daftar:'')+'? Nota yang dibayar kembali menjadi tagihan.'))return;
  simpanCepat({sheet:'Payments',page:'payments',idf:'payment_id',pend:id,nama:'pembayaran',pesan:{proses:'Menghapus pembayaran... jangan tutup halaman ini.',selesai:'Pembayaran terhapus.',gagal:'GAGAL menghapus pembayaran: '},
   sukses:()=>{if(store('mj_page')==='payments'&&PL_TAB==='riwayat')listPage('payments')},
   ubah:rows=>rows.map(r=>String(r.payment_id)===id?Object.assign(r,{status:'BATAL'}):r),
   kirim:t=>send('webBatalPembayaran',t,id),
   buka:()=>listPage('payments')});
}
// Hapus beberapa pembayaran sekaligus, satu per satu ke server.
async function hapusBayar(btn){
  if(PAY_SEL.size<2)return batalBayar(btn);
  const ids=PAY_ROWS.filter(x=>PAY_SEL.has(String(x.payment_id))&&x.status==='POSTED').map(x=>String(x.payment_id));if(!ids.length)return;
  const total=PAY_ROWS.filter(x=>ids.includes(String(x.payment_id))).reduce((s,x)=>s+Number(x.nominal||0),0);
  if(!await konfirmasi('Hapus '+ids.length+' pembayaran senilai '+money(total)+'? Nota yang dibayar kembali menjadi tagihan.'))return;
  const lepas=()=>ids.forEach(id=>MENYIMPAN.delete(id));let jadi=0;
  ids.forEach(id=>MENYIMPAN.add(id));PAY_SEL.clear();
  simpanCepat({sheet:'Payments',page:'payments',idf:'payment_id',nama:'pembayaran',pesan:{proses:'Menghapus '+ids.length+' pembayaran... jangan tutup halaman ini.',selesai:ids.length+' pembayaran terhapus.',gagal:'GAGAL menghapus pembayaran: '},
   sukses:()=>{lepas();if(store('mj_page')==='payments'&&PL_TAB==='riwayat')listPage('payments')},
   ubah:rows=>rows.map(r=>ids.includes(String(r.payment_id))?Object.assign(r,{status:'BATAL'}):r),
   kirim:async t=>{for(const id of ids){try{await send('webBatalPembayaran',t,id);jadi++}catch(e){throw new Error(jadi+' dari '+ids.length+' sudah terhapus. '+e.message)}}},
   urung:()=>{lepas();CACHE.delete(kunci('webList','Payments'))}, // ambil ulang dari server: sebagian mungkin sudah terhapus
   buka:()=>listPage('payments')});
}
function pelunasanAwal(){if(PA.jalan){kabar('Pelunasan awal masih disimpan. Tunggu sampai selesai.',null,6000);return}
  PA={rows:paBelumLunas(PT.data),pilih:new Set(),jalan:false,siap:piutangSegar(),ada:!!PT.data};
  PA_FLT={};PA_PG.page=1;rgTutup();
  $('content').innerHTML=`<style>#content table:has(#pa_rows){table-layout:fixed;min-width:680px}
#content table:has(#pa_rows) th:nth-child(1){width:9%}#content table:has(#pa_rows) th:nth-child(2){width:12%}
#content table:has(#pa_rows) th:nth-child(3){width:18%}#content table:has(#pa_rows) th:nth-child(4){width:35%}#content table:has(#pa_rows) th:nth-child(5){width:26%}
#content table:has(#pa_rows) tbody td{white-space:nowrap}#content table:has(#pa_rows) tbody td:nth-child(4){white-space:normal;overflow-wrap:anywhere}
#content table:has(#pa_rows) tbody td:nth-child(1),#content table:has(#pa_rows) tbody td:nth-child(2),#content table:has(#pa_rows) tbody td:nth-child(3){text-align:center}
#content table:has(#pa_rows) tbody td:nth-child(5){text-align:right}
#content table:has(#pa_rows) tr.cf th:first-child{text-align:center}
#pa_rows tr:hover td{background:#f6f9ff}</style>`+header('Pelunasan Awal','Tandai nota lama yang sudah dibayar sebelum memakai aplikasi.')+`<div class="panel"><div class="fm-kop"><b>Daftar nota lama</b><span>Pilih nota yang sudah dibayar</span></div>
      <div class="note"><b>1.</b> Atur periode dengan filter Tanggal. <b>2.</b> Gunakan filter di bawah judul kolom, lalu centang nota yang <b>sudah</b> dibayar (kotak di bawah "Lunas" memilih semua nota yang tampil sesuai filter). <b>3.</b> Klik Simpan. Nota yang tidak dicentang tetap menjadi piutang.</div>
      <div class="toolbar byr-bar">        <button class="alt" id="bb_muat" title="Muat ulang data" aria-label="Muat ulang data" onclick="paMuatUlang()">${IKON_MUAT}</button>
                <button class="alt" id="bb_reset" title="Hapus semua filter" onclick="paReset()">Reset</button>
        <span class="kp-kanan"><span class="muted" id="pa_status"></span><span class="muted" id="bb_hit"></span></span></div>
      <div class="tablewrap"><table><thead><tr><th>Lunas</th><th>No. Nota</th><th>Tanggal</th><th>Customer</th><th>Sisa Tagihan</th></tr>
        <tr class="cf"><th><input type="checkbox" class="pil" id="pa_all" style="margin:0!important" title="Pilih / kosongkan semua nota yang tampil sesuai filter" aria-label="Pilih semua nota yang tampil" onchange="paSemua(this.checked)"></th><th><input class="cf-in" id="pf_no" placeholder="Filter" autocomplete="off" aria-label="Filter No. Nota" oninput="paFilter()"></th>
        <th class="cf-tg"><div class="rg"><textarea class="cf-in" id="f_tg" rows="2" readonly placeholder="Semua tanggal" aria-label="Filter Tanggal" onclick="rgBuka()"></textarea><button type="button" class="rg-x" id="f_tgx" title="Hapus filter tanggal" aria-label="Hapus filter tanggal" onclick="rgHapus()">×</button></div></th>
        <th><input class="cf-in" id="pf_pel" placeholder="Filter" autocomplete="off" aria-label="Filter Customer" oninput="paFilter()"></th>
        <th><input class="cf-in" id="pf_sisa" placeholder="Filter" autocomplete="off" aria-label="Filter Sisa Tagihan" oninput="paFilter()"></th></tr></thead><tbody id="pa_rows"></tbody></table></div>
      <div class="dl-pager byr-pager" id="pa_pg"></div>
      <div class="paytotal" id="pa_total"></div>
      <div class="actions"><button class="alt" onclick="listPage('payments')">Batal</button><button id="pa_simpan" onclick="paSimpan()">Simpan</button></div></div>`;
  rgTampil();paTampil();if(!PA.siap)paSegarkan()}
const paBelumLunas=d=>((d&&d.invoices)||[]).filter(x=>x.balance>0.009).sort((a,b)=>String(a.tanggal).localeCompare(String(b.tanggal)));
// Form sudah tampil; data terbaru menyusul. Simpan baru aktif setelah data terbaru diterima.
function paSegarkan(){const sesi=PA,masihDibuka=()=>PA===sesi&&store('mj_page')==='payments'&&$('pa_rows');
  $('pa_status').textContent=sesi.ada?'Memeriksa data terbaru... tombol Simpan aktif setelah selesai.':'Mengambil nota yang belum lunas...';
  piutangAmbil().then(d=>{if(!masihDibuka())return;sesi.rows=paBelumLunas(d);sesi.siap=sesi.ada=true;$('pa_status').textContent='';paTampil()})
    .catch(e=>{if(masihDibuka())$('pa_status').innerHTML=`Gagal mengambil data: ${esc(e.message)} <button class="alt dl-btn" onclick="paSegarkan()">Coba lagi</button>`})}
function paDalam(){return PA.rows}
// Filter kolom (No. Nota, Tanggal, Pelanggan, Sisa) bekerja di atas daftar nota sampai batas tanggal.
let PA_FLT={},PA_PG={page:1,size:0};
function paTerlihat(){const F=PA_FLT,polos=t=>String(t).toLowerCase().replace(/[^0-9a-z]/g,''),has=(a,b)=>String(a??'').toLowerCase().includes(b.toLowerCase());
  return paDalam().filter(x=>{const t=String(x.tanggal||'').slice(0,10);
    return (!F.no||has(x.invoice_no,F.no))&&(!F.pel||has(x.customer_name,F.pel))&&(!F.sisa||polos(money(x.balance)).includes(polos(F.sisa)))&&(!F.tga||(!!t&&t>=F.tga))&&(!F.tgz||(!!t&&t<=F.tgz))})}
function paFilter(tetap){const g=id=>{const e=$(id);return e?e.value.trim():''};
  Object.assign(PA_FLT,{no:g('pf_no'),pel:g('pf_pel'),sisa:g('pf_sisa')});if(tetap!==true)PA_PG.page=1;paTampil()}
function paReset(){urutHapus('pa');rgTutup();PA_FLT={};PA_PG.page=1;['pf_no','pf_pel','pf_sisa'].forEach(id=>{const e=$(id);if(e)e.value=''});rgTampil();paTampil()}
function paMuatUlang(){segarkan();PA.siap=false;paHitung();paSegarkan()}
function paGo(n){PA_PG.page+=n;paTampil()}
function paSize(v){pref('mj_size',v);PA_PG.size=Number(v);PA_PG.page=1;paTampil()}
function paTampil(){if(!$('pa_rows'))return;
  const kol=['','invoice_no','tanggal','customer_name','balance'];
  urutPasang('pa',judulTabel($('pa_rows')).map((th,i)=>i?th:null),()=>{PA_PG.page=1;paTampil()});
  const s=PA_PG,semua=urutData('pa',paTerlihat(),(x,i)=>i===4?String(Math.round(x.balance)):i===2?String(x.tanggal||'').slice(0,10):x[kol[i]]),n=semua.length,f=v=>v.toLocaleString('id-ID');
  s.size=s.size||Number(pref('mj_size'))||10;
  const pages=Math.max(1,Math.ceil(n/s.size));s.page=Math.min(Math.max(1,s.page),pages);
  const awal=(s.page-1)*s.size,bagian=semua.slice(awal,awal+s.size);
  $('pa_rows').innerHTML=bagian.map(x=>`<tr><td><input type="checkbox" style="width:auto" data-id="${esc(x.invoice_id)}" ${PA.pilih.has(String(x.invoice_id))?'checked':''} onchange="paUbah(this)"></td><td>${esc(x.invoice_no)}</td><td>${esc(pTgl(x.tanggal))}</td><td>${esc(x.customer_name)}</td><td>${money(x.balance)}</td></tr>`).join('')||
    `<tr><td class="empty" colspan="5">${!PA.ada?'Sedang mengambil data...':!PA.rows.length?'Tidak ada nota yang belum lunas.':'Tidak ada nota yang cocok dengan filter.'}</td></tr>`;
  $('pa_pg').innerHTML=`<span>Menampilkan ${n?f(awal+1):0}–${f(Math.min(awal+s.size,n))} dari ${f(n)}</span><div>Baris <select onchange="paSize(this.value)">${[10,25,50,100].map(v=>`<option${v===s.size?' selected':''}>${v}</option>`).join('')}</select><button class="alt" ${s.page<=1?'disabled':''} onclick="paGo(-1)">‹ Sebelumnya</button><span>Hal. ${s.page} / ${pages}</span><button class="alt" ${s.page>=pages?'disabled':''} onclick="paGo(1)">Berikutnya ›</button></div>`;
  const hit=$('bb_hit'),dalam=paDalam().length,F=PA_FLT;
  if(hit)hit.textContent=[F.no,F.pel,F.sisa,F.tga].some(Boolean)?n+' dari '+dalam+' baris':'';
  paSemuaCek();paHitung()}
function paUbah(c){c.checked?PA.pilih.add(c.dataset.id):PA.pilih.delete(c.dataset.id);paSemuaCek();paHitung()}
// Kotak di bawah judul "Lunas": pilih / kosongkan semua nota yang sesuai filter (semua halaman).
function paSemua(ya){paTerlihat().forEach(x=>ya?PA.pilih.add(String(x.invoice_id)):PA.pilih.delete(String(x.invoice_id)));paTampil()}
function paSemuaCek(){const c=$('pa_all');if(!c)return;const t=paTerlihat(),n=t.filter(x=>PA.pilih.has(String(x.invoice_id))).length;
  c.checked=!!t.length&&n===t.length;c.indeterminate=n>0&&n<t.length;c.disabled=!t.length}
function paPilih(){return PA.rows.filter(x=>PA.pilih.has(String(x.invoice_id)))}
function paHitung(){const p=paPilih(),jumlah=a=>a.reduce((s,x)=>s+x.balance,0);
  if(!PA.ada){$('pa_total').textContent='Menghitung...';$('pa_simpan').disabled=true;return}
  $('pa_total').textContent='Ditandai lunas: '+p.length+' nota ('+money(jumlah(p))+') · Tetap piutang: '+(PA.rows.length-p.length)+' nota ('+money(jumlah(PA.rows)-jumlah(p))+')';$('pa_simpan').disabled=!PA.siap||!p.length}
async function paSimpan(){const pilih=paPilih();if(!PA.siap||!pilih.length||PA.jalan)return;
  if(!await konfirmasi(pilih.length+' nota akan ditandai LUNAS. Jika keliru, bisa dihapus di menu Pembayaran. Lanjutkan?'))return;
  // Satu pembayaran per pelanggan per bulan nota, maksimal 25 nota sekali kirim.
  const grup={};pilih.forEach(x=>{const k=x.customer_id+'|'+x.customer_name+'|'+String(x.tanggal).slice(0,7);(grup[k]=grup[k]||[]).push(x)});
  const paket=[];Object.values(grup).forEach(g=>{for(let i=0;i<g.length;i+=25)paket.push(g.slice(i,i+25))});
  PA.jalan=true;$('pa_simpan').disabled=true;let selesai=0;
  try{for(const g of paket){kabar('Menyimpan '+selesai+' dari '+pilih.length+' nota... jangan tutup halaman ini.',null,600000);
      await send('webCreatePayment',TOKEN,{tanggal_bayar:g.map(x=>String(x.tanggal).slice(0,10)).sort().pop(),customer_id:g[0].customer_id,nama_customer:g[0].customer_name,metode:'Lainnya',
        nominal:Math.round(g.reduce((s,x)=>s+x.balance,0)*100)/100,referensi_bukti:'SALDO AWAL',keterangan:'Sudah dibayar sebelum memakai aplikasi',allocations:g.map(x=>({invoice_id:x.invoice_id,nominal_alokasi:x.balance}))});
      selesai+=g.length}
    kabar(selesai+' nota sudah ditandai lunas.',null,8000)}
  catch(e){kabar('Berhenti setelah '+selesai+' nota: '+e.message+' Buka Pelunasan Awal lagi untuk melanjutkan.',null,20000)}
  PA.jalan=false;segarkan();setTimeout(siapkanData,0);if(store('mj_page')==='payments')listPage('payments')}
/* ===== Kartu Piutang per pelanggan ===== */
let KP={data:[],pilih:null};
const kpKunci=x=>String(x.customer_id||'')||String(x.customer_name||x.nama_customer||'').trim().toUpperCase();
const kpBulat=v=>Math.round(v*100)/100;
function kpSusun(r,riwayat){const peta={},ambil=(x,nama)=>{const k=kpKunci(x);return peta[k]||(peta[k]={k,nama:nama||'-',nota:[],bayar:[]})};
  (r.invoices||[]).forEach(x=>ambil(x,x.customer_name).nota.push(x));
  const alok={};(riwayat||[]).forEach(p=>alok[p.payment_id]=(p.allocations||[]).map(a=>a.invoice_no).join(', '));
  (r.payments||[]).forEach(p=>ambil(p,p.nama_customer).bayar.push(Object.assign({nota:alok[p.payment_id]||''},p)));
  return Object.values(peta).map(c=>{const belum=c.nota.filter(x=>x.balance>0.009),jml=(a,f)=>kpBulat(a.reduce((s,x)=>s+Number(x[f]||0),0));
    return Object.assign(c,{total:jml(c.nota,'total'),dibayar:kpBulat(jml(c.bayar,'nominal')+c.bayar.reduce((t,p)=>t+potongan(p),0)),sisa:jml(belum,'balance'),belum:belum.length,tertua:belum.map(x=>String(x.tanggal).slice(0,10)).sort()[0]||''})})
    .sort((a,b)=>b.sisa-a.sisa||a.nama.localeCompare(b.nama,'id'))}
function kpUmur(tgl){return tgl?Math.max(0,Math.round((new Date(dISO(new Date()))-new Date(tgl))/864e5)):0}
/* Data piutang disimpan tersendiri: data terakhir langsung tampil, yang terbaru menyusul di latar belakang. */
const PT_SIMPAN='mj_piutang';
let PT={data:null,gen:-1,t:0,janji:null,janjiGen:-1};
try{PT.data=JSON.parse(store(PT_SIMPAN))}catch(e){}
// Salinan di IndexedDB: data besar tidak muat di sessionStorage, dan tetap ada setelah browser ditutup.
function ptDb(mode,kerja){return new Promise((ok,no)=>{const q=indexedDB.open('mj_data',1);
  q.onupgradeneeded=()=>q.result.createObjectStore('kv');q.onerror=()=>no(q.error);
  q.onsuccess=()=>{const db=q.result,tx=db.transaction('kv',mode),r=kerja(tx.objectStore('kv'));
    tx.oncomplete=()=>{db.close();ok(r.result)};tx.onerror=tx.onabort=()=>{db.close();no(tx.error)}}})}
function ptSimpanTetap(d){ptDb('readwrite',s=>d?s.put(d,PT_SIMPAN):s.delete(PT_SIMPAN)).catch(()=>{})}
if(!PT.data){const awal=PT;ptDb('readonly',s=>s.get(PT_SIMPAN)).then(d=>{if(d&&awal===PT&&!PT.data)PT.data=d}).catch(()=>{})}
function piutangKosongkan(){PT={data:null,gen:-1,t:0,janji:null,janjiGen:-1};store(PT_SIMPAN,null);ptSimpanTetap(null)}
function piutangSegar(){return !!PT.data&&PT.gen===GEN&&Date.now()-PT.t<SEGAR_MS}
function piutangAmbil(){
  if(PT.janji&&PT.janjiGen===GEN)return PT.janji;
  const wadah=PT,gen=GEN;
  const janji=Promise.all([send('webReports',TOKEN,{start_date:'',end_date:'',customer_id:''}),send('webPaymentHistory',TOKEN,'').catch(()=>[]),send('webList',TOKEN,SHEETS.payments).catch(()=>[]),send('webList',TOKEN,SHEETS.deliveries).catch(()=>[])])
    .then(([r,riwayat,daftar,daftarSJ])=>{
      if(wadah!==PT)throw new Error('Sesi berubah.');
      if(gen!==GEN)return piutangAmbil(); // ada data yang berubah saat mengambil: ambil ulang
      const bukti={};(Array.isArray(daftar)?daftar:(daftar&&daftar.rows)||[]).forEach(p=>{if(p&&p.payment_id&&p.no_bukti)bukti[p.payment_id]=p.no_bukti});
      const sjx={};(Array.isArray(daftarSJ)?daftarSJ:(daftarSJ&&daftarSJ.rows)||[]).forEach(p=>{if(!p)return;const v={customer_po:p.customer_po||'',sj_customer:p.sj_customer||''};if(p.delivery_id)sjx[p.delivery_id]=v;if(p.delivery_no)sjx['no:'+p.delivery_no]=v});
      const data={bukti,sjx,invoices:r.invoices||[],payments:r.payments||[],deliveries:r.deliveries||[],riwayat:(riwayat||[]).map(p=>({payment_id:p.payment_id,no_bukti:p.no_bukti||'',allocations:p.allocations}))};
      Object.assign(PT,{data,gen,t:Date.now()});store(PT_SIMPAN,null);store(PT_SIMPAN,JSON.stringify(data));ptSimpanTetap(data);return data})
    .finally(()=>{if(wadah.janji===janji)wadah.janji=null});
  PT.janji=janji;PT.janjiGen=gen;return janji}
function kartuPiutang(){PL_TAB='piutang';KP={data:PT.data?kpSusun(PT.data,PT.data.riwayat):[],pilih:null};kpDaftar();
  if(piutangSegar())return;
  const masihDibuka=()=>store('mj_page')==='payments'&&PL_TAB==='piutang'&&($('kp_rows')||$('kp_kartu'));
  const status=t=>{if($('kp_status'))$('kp_status').textContent=t};
  status(PT.data?'Memperbarui data...':'Mengambil data piutang...');
  piutangAmbil().then(d=>{if(!masihDibuka())return;
    const dipilih=KP.pilih&&KP.pilih.k;KP.data=kpSusun(d,d.riwayat);status('');
    if($('kp_rows'))return kpIsi();
    KP.pilih=KP.data.find(c=>c.k===dipilih)||null;KP.pilih?kpIsiKartu():kpDaftar()})
    .catch(e=>{if(masihDibuka())status('Gagal memperbarui data: '+e.message)})}
/* Gaya kartu ringkasan menu Pembayaran (Riwayat dan Kartu Piutang). */
if(typeof document!=='undefined'&&document.head)document.head.insertAdjacentHTML('beforeend',`<style id="kpsCss">.kps{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin:0 0 4px}
.kps-k{position:relative;overflow:hidden;display:flex;gap:16px;align-items:center;min-height:118px;padding:20px 22px;border-radius:20px;background:#fff;border:1px solid var(--line);box-shadow:0 10px 28px #17294312;transition:transform .18s,box-shadow .18s}
.kps-k:hover{transform:translateY(-3px);box-shadow:0 16px 34px #17294322}
.kps-total::after{content:"";position:absolute;right:-34px;top:-44px;width:130px;height:130px;border-radius:50%}
.kps-i{flex:none;width:52px;height:52px;border-radius:16px;display:grid;place-items:center;color:#2858c7;background:#e9f0fd}
.kps-i svg{width:25px;height:25px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
.kps-t{min-width:0;flex:1}
.kps-t small{display:block;font-size:11px;font-weight:700;letter-spacing:.8px;text-transform:uppercase;color:var(--muted)}
.kps-t strong{display:block;margin:6px 0 4px;font-size:clamp(18px,2.1vw,27px);line-height:1.15;color:var(--ink);font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.kps-t span{display:block;font-size:12px;color:var(--muted)}
.kps-total{border:0;background:linear-gradient(125deg,#172943,#2858c7)}
.kps-total::after{background:#fff;opacity:.08}
.kps-total .kps-i{background:#ffffff26;color:#fff}
.kps-total .kps-t small,.kps-total .kps-t span{color:#cfdcf5}.kps-total .kps-t strong{color:#fff}
.kps-lewat .kps-i{background:#fdecee;color:#bd3947}.kps-lewat .kps-t strong{color:#bd3947}
.kps-jalur{height:6px;margin:2px 0 6px;border-radius:9px;background:#fbe7e9;overflow:hidden}
.kps-jalur i{display:block;height:100%;width:0;border-radius:9px;background:#bd3947;transition:width .5s}
@media(max-width:900px){.kps{grid-template-columns:1fr;gap:10px}.kps-k{min-height:0;padding:14px 16px}}
/* Riwayat Pembayaran: 4 kartu */
.kps.by-kpi{grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;margin:0 0 4px}
.by-kpi .kps-k{gap:12px;padding:18px 16px}
.by-kpi .kps-i{width:42px;height:42px;border-radius:13px}.by-kpi .kps-i svg{width:21px;height:21px}
.by-kpi .kps-t strong{font-size:clamp(16px,1.55vw,22px)}
.by-kpi .kps-t small{letter-spacing:.4px}
@media(max-width:1000px){.kps.by-kpi{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:600px){.kps,.kps.by-kpi{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.kps .kps-k{flex-direction:column;align-items:flex-start;gap:8px;min-height:0;padding:14px;border-radius:16px}.kps>.kps-k:last-child:nth-child(odd){grid-column:1/-1}.kps:has(#pl_non)>.kps-k:first-child{grid-column:1/-1}.kps:has(#pl_non)>.kps-k:last-child{grid-column:auto}.kps .kps-i{width:36px;height:36px;border-radius:11px}.kps .kps-i svg{width:18px;height:18px}.kps .kps-t{width:100%;flex:none}.kps .kps-t strong{font-size:clamp(14px,4vw,18px);margin:4px 0 2px;letter-spacing:-.2px}.kps .kps-t span{font-size:11px}}</style>`);
/* ===== Kartu Piutang (daftar pelanggan): tampilan sama seperti Riwayat Pembayaran ===== */
let KP_FLT={},KP_SEL='',KP_SEMUA=false,KP_PG={page:1,size:0};
function kpDaftar(){KP.pilih=null;rgTutup();
  // Tabel daftar customer selalu pas selebar kotaknya (tidak terpotong). Di layar sempit (HP) baru bisa digeser.
  const gayaKp=`<style>#content table:has(#kp_rows){display:table!important;table-layout:fixed!important;width:100%!important;min-width:980px!important;margin:0!important}
`+[26,14,14,14,13,10,9].map((w,i)=>`#content table:has(#kp_rows) thead tr:not(.cf) th:nth-child(${i+1}){width:${w}%}`).join('')+`
html body #content table:has(#kp_rows) thead tr:not(.cf) th{white-space:normal!important}
#content table:has(#kp_rows) tbody td{white-space:normal;overflow-wrap:anywhere}
#content table:has(#kp_rows) tr.cf input{width:100%;min-width:0;box-sizing:border-box}</style>`;
  $('content').innerHTML=gayaKp+header('Pembayaran','Centang customer, lalu klik ikon mata untuk melihat kartu piutangnya.')+tabBayar()+
  `<div class="kps"><div class="kps-k kps-total"><div class="kps-i"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18M16 15h2"/></svg></div><div class="kps-t"><small>Total piutang</small><strong id="kp_total"></strong><span>Sisa tagihan seluruh customer</span></div></div>
  <div class="kps-k kps-cust"><div class="kps-i"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-6 7-6s7 2 7 6M16 4a4 4 0 0 1 0 8M18 15c2.5.8 4 3 4 6"/></svg></div><div class="kps-t"><small>Customer berpiutang</small><strong id="kp_jumlah"></strong><span>Masih punya sisa tagihan</span></div></div>
  <div class="kps-k kps-lewat"><div class="kps-i"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/></svg></div><div class="kps-t"><small>Lewat jatuh tempo</small><strong id="kp_lewat"></strong><div class="kps-jalur"><i id="kp_bar"></i></div><span id="kp_persen"></span></div></div></div>
  <div class="panel"><div class="toolbar byr-bar"><button class="alt" id="bb_muat" title="Muat ulang data" aria-label="Muat ulang data" onclick="kpMuatUlang()">${IKON_MUAT}</button>`+
  `<button class="alt" id="bb_lihat" title="Lihat kartu piutang" aria-label="Lihat kartu piutang" onclick="kpLihat()" disabled>${IKON_MATA}</button><button class="alt" id="bb_reset" title="Hapus semua filter dan pilihan baris" onclick="kpReset()">Reset</button>`+
  `<label class="kp-semua"><input type="checkbox" id="kp_semua" onchange="KP_SEMUA=this.checked;kpIsi()"> Tampilkan yang sudah lunas</label><span class="kp-kanan"><span class="muted" id="kp_status"></span><span class="muted" id="bb_hit"></span></span></div>
  <div class="tablewrap"><table><thead><tr><th>Customer</th><th>Total Nota</th><th>Dibayar</th><th>Sisa Piutang</th><th>Lewat Tempo</th><th>Nota Belum Lunas</th><th>Umur Tertua</th></tr><tr class="cf"><th><input class="cf-in" id="kf_pel" type="text" placeholder="Filter" autocomplete="off" aria-label="Filter Customer" oninput="kpFilter()"></th><th></th><th></th><th></th><th></th><th></th><th></th></tr></thead><tbody id="kp_rows"></tbody></table></div><div class="dl-pager byr-pager" id="kp_pg"></div></div>`;
  $('kp_semua').checked=KP_SEMUA;
  $('kf_pel').value=KP_FLT.pel||'';
  $('kp_rows').closest('table').querySelectorAll('thead tr:not(.cf) th').forEach(th=>{th.style.setProperty('background','var(--navy)','important');th.style.setProperty('color','#fff','important')});
  const r=$('kp_rows');
  r.onclick=e=>{const tr=e.target.closest('tr[data-k]');if(!tr)return;if(e.target.classList.contains('pil'))kpPilih(e.target.checked?tr.dataset.k:'');else kpPilih(tr.dataset.k)};
  r.ondblclick=e=>{const tr=e.target.closest('tr[data-k]');if(!tr||e.target.classList.contains('pil'))return;kpPilih(tr.dataset.k);kpLihat()};
  kpIsi()}
function kpIsi(){const semua=$('kp_semua').checked,n='style="text-align:right"';
  $('kp_total').textContent=PT.data?money(KP.data.reduce((s,c)=>s+c.sisa,0)):'...';
  $('kp_jumlah').textContent=PT.data?KP.data.filter(c=>c.sisa>0.009).length:'...';
  const hari=tempoHari(),lewat=c=>hari?c.nota.reduce((s,x)=>s+(x.balance>0.009&&kpUmur(String(x.tanggal).slice(0,10))>hari?Number(x.balance):0),0):0;
  const nLewat=KP.data.reduce((s,c)=>s+lewat(c),0),nTotal=KP.data.reduce((s,c)=>s+c.sisa,0),persen=nTotal>0?Math.min(100,Math.max(0,nLewat/nTotal*100)):0;
  $('kp_lewat').textContent=PT.data?money(nLewat):'...';
  $('kp_bar').style.width=(PT.data?persen:0)+'%';
  $('kp_persen').textContent=!PT.data?'':hari?Math.round(persen)+'% dari total piutang':'Jatuh tempo belum diatur';
  const baris=KP.data.map((c,i)=>semua||c.sisa>0.009?`<tr data-i="${i}" data-k="${esc(c.k)}"><td><input type="checkbox" class="pil" title="Pilih baris" aria-label="Pilih baris"><span class="dl-no">${esc(c.nama)}</span></td><td ${n}>${money(c.total)}</td><td ${n}>${money(c.dibayar)}</td><td ${n}><b>${money(c.sisa)}</b></td><td ${n}>${lewat(c)?`<b style="color:#b42332">${money(lewat(c))}</b>`:'-'}</td><td style="text-align:center">${c.belum}</td><td style="text-align:center">${c.tertua?kpUmur(c.tertua)+' hari':'-'}</td></tr>`:'').join('');
  $('kp_rows').innerHTML=(baris?`<tr id="kp_kosong" style="display:none"><td class="empty" colspan="7">Tidak ada customer yang cocok dengan filter.</td></tr>`+baris:`<tr><td class="empty" colspan="7">${PT.data?'Tidak ada piutang.':'Sedang mengambil data...'}</td></tr>`);
  kpFilter(true);kpPilih(KP.data.some(c=>String(c.k)===KP_SEL)&&document.querySelector(`#kp_rows tr[data-k="${CSS.escape(KP_SEL)}"]`)?KP_SEL:'')}
function kpFilter(tetap){
  const g=id=>{const e=$(id);return e?e.value.trim():''};
  const F=Object.assign(KP_FLT,{pel:g('kf_pel')});
  const baris=[...document.querySelectorAll('#kp_rows tr[data-i]')];
  baris.forEach(tr=>{tr.dataset.cocok=(!F.pel||tr.cells[0].textContent.toLowerCase().includes(F.pel.toLowerCase()))?'1':'0'});
  if(tetap!==true)KP_PG.page=1;
  kpHalaman();
  const hit=$('bb_hit');if(hit)hit.textContent=Object.values(F).some(Boolean)?baris.filter(t=>t.dataset.cocok==='1').length+' dari '+baris.length+' baris':''}
function kpHalaman(){
  if($('kp_rows')){urutPasang('kp',judulTabel($('kp_rows')),()=>{KP_PG.page=1;kpHalaman()});urutDom('kp',$('kp_rows'),'tr[data-i]')}
  const s=KP_PG,semua=[...document.querySelectorAll('#kp_rows tr[data-i]')],cocok=semua.filter(t=>t.dataset.cocok!=='0');
  s.size=s.size||Number(pref('mj_size'))||10;
  const n=cocok.length,pages=Math.max(1,Math.ceil(n/s.size)),f=v=>v.toLocaleString('id-ID');s.page=Math.min(Math.max(1,s.page),pages);
  const awal=(s.page-1)*s.size;semua.forEach(t=>{t.style.display='none'});cocok.slice(awal,awal+s.size).forEach(t=>{t.style.display=''});
  const k=$('kp_kosong');if(k)k.style.display=semua.length&&!n?'':'none';
  const pg=$('kp_pg');if(pg)pg.innerHTML=semua.length?`<span>Menampilkan ${n?f(awal+1):0}–${f(Math.min(awal+s.size,n))} dari ${f(n)}</span><div>Baris <select onchange="kpSize(this.value)">${[10,25,50,100].map(v=>`<option${v===s.size?' selected':''}>${v}</option>`).join('')}</select><button class="alt" ${s.page<=1?'disabled':''} onclick="kpGo(-1)">‹ Sebelumnya</button><span>Hal. ${s.page} / ${pages}</span><button class="alt" ${s.page>=pages?'disabled':''} onclick="kpGo(1)">Berikutnya ›</button></div>`:''}
function kpGo(n){KP_PG.page+=n;kpHalaman()}
function kpSize(v){pref('mj_size',v);KP_PG.size=Number(v);KP_PG.page=1;kpHalaman()}
function kpPilih(k){
  KP_SEL=k||'';
  document.querySelectorAll('#kp_rows tr[data-k]').forEach(t=>{const on=t.dataset.k===KP_SEL;t.classList.toggle('sel',on);const c=t.querySelector('.pil');if(c)c.checked=on});
  const tr=KP_SEL?document.querySelector('#kp_rows tr.sel'):null,b=$('bb_lihat');if(!b)return;
  b.disabled=!tr}
function kpLihat(){const i=KP.data.findIndex(c=>String(c.k)===KP_SEL);if(i>=0)kpBuka(i)}
// Muat ulang: ambil data terbaru, filter tetap. Reset: kosongkan semua filter dan pilihan.
function kpMuatUlang(){segarkan();kartuPiutang()}
function kpReset(){urutHapus('kp');KP_FLT={};KP_SEL='';KP_SEMUA=false;KP_PG.page=1;
  $('kf_pel').value='';$('kp_semua').checked=false;kpIsi()}
// Saldo awal = semua nota dikurangi semua pembayaran sebelum tanggal "Dari".
function kpMutasi(c,dari,ke){const semua=[...c.nota.map(x=>({tgl:String(x.tanggal).slice(0,10),urut:0,bukti:x.invoice_no,ket:x.saldo_awal?'Saldo awal piutang':'Nota penjualan',debit:Number(x.total||0),kredit:0})),
    ...[].concat(...c.bayar.map(p=>{
      const tgl=String(p.tanggal_bayar).slice(0,10),
        pot=POTONGAN.filter(x=>Number(p[x[0]])).map(x=>({tgl,urut:1,sub:true,bukti:'',kredit:kpBulat(Number(p[x[0]])),
          ket:x[0]==='potongan_selisih'?'Selisih (uang '+(Number(p[x[0]])<0?'lebih':'kurang')+')':x[1],debit:0})),
        utama=kpBulat(Number(p.nominal||0)+potongan(p))-pot.reduce((s,x)=>s+x.kredit,0);
      return [{tgl,urut:1,bukti:p.no_bukti||p.referensi_bukti||'-',ket:'Pembayaran'+(p.metode?' '+p.metode:'')+(p.nota?' nota '+p.nota:''),debit:0,kredit:kpBulat(utama)},...pot]}))]
    .sort((a,b)=>a.tgl.localeCompare(b.tgl)||a.urut-b.urut);
  let saldo=0,awal=0,debit=0,kredit=0;const baris=[];
  semua.forEach(m=>{if(ke&&m.tgl>ke)return;saldo=kpBulat(saldo+m.debit-m.kredit);if(dari&&m.tgl<dari){awal=saldo;return}debit=kpBulat(debit+m.debit);kredit=kpBulat(kredit+m.kredit);baris.push(Object.assign({saldo},m))});
  return {awal,baris,debit,kredit,akhir:saldo}}
function kpTabel(kelas){const d=kdDari(),m=kpMutasi(KP.pilih,d,kdKe()),r='class="r" style="text-align:right"';
  return `<table class="${kelas}"><thead><tr><th>Tanggal</th><th>No. Transaksi</th><th>Keterangan</th><th>Debit (Nota)</th><th>Kredit (Bayar)</th><th>Saldo</th></tr></thead><tbody>
  <tr><td class="c" style="text-align:center">${d?pTgl(d):''}</td><td></td><td><b>Saldo awal</b></td><td></td><td></td><td ${r}><b>${money(m.awal)}</b></td></tr>
  ${m.baris.map(x=>`<tr><td style="text-align:center">${x.sub?'':pTgl(x.tgl)}</td><td style="text-align:center">${esc(x.bukti)}</td><td style="white-space:normal">${esc(x.ket)}</td><td ${r}>${x.debit?money(x.debit):''}</td><td ${r}>${x.kredit?money(x.kredit):''}</td><td ${r}>${money(x.saldo)}</td></tr>`).join('')}
  <tr><td colspan="3" style="text-align:center"><b>Jumlah / Saldo akhir</b></td><td ${r}><b>${money(m.debit)}</b></td><td ${r}><b>${money(m.kredit)}</b></td><td ${r}><b>${money(m.akhir)}</b></td></tr></tbody></table>`}
/* ===== Kartu Piutang per pelanggan: tampilan sama seperti Riwayat Pembayaran ===== */
let KD_FLT={},KD_PG={page:1,size:0};
const kdDari=()=>KD_FLT.tga||'',kdKe=()=>KD_FLT.tgz||'',kdAwal=()=>({tga:'',tgz:''});
function kpBuka(i){KP.pilih=KP.data[i];KD_FLT=kdAwal();KD_PG.page=1;kdGambar()}
function kdGambar(){rgTutup();
  const f=(id,nama)=>`<th><input class="cf-in" id="${id}" placeholder="Filter" autocomplete="off" aria-label="Filter ${nama}" oninput="kdFilter()"></th>`;
  $('content').innerHTML=header('Kartu Piutang',esc(KP.pilih.nama),'<div style="display:flex;gap:8px"><button class="alt" onclick="kpDaftar()">← Kembali</button><button onclick="kpCetak()">Cetak</button></div>')+
  `<div class="panel"><div class="toolbar byr-bar"><button class="alt" id="bb_muat" title="Muat ulang data" aria-label="Muat ulang data" onclick="kdMuatUlang()">${IKON_MUAT}</button><button class="alt" id="bb_reset" title="Kosongkan periode dan hapus semua filter" onclick="kdReset()">Reset</button><span class="kp-kanan"><span class="muted" id="kp_status"></span><span class="muted" id="bb_hit"></span></span></div>
  <div id="kp_kartu"><div class="tablewrap"><table><thead><tr><th>Tanggal</th><th>No. Transaksi</th><th>Keterangan</th><th>Debit (Nota)</th><th>Kredit (Bayar)</th><th>Saldo</th></tr>
  <tr class="cf"><th class="cf-tg"><div class="rg"><textarea class="cf-in" id="f_tg" rows="2" readonly placeholder="Semua tanggal" aria-label="Periode tanggal" onclick="rgBuka()"></textarea><button type="button" class="rg-x" id="f_tgx" title="Hapus periode" aria-label="Hapus periode" onclick="rgHapus()">×</button></div></th>${f('kd_bkt','No. Transaksi')}${f('kd_ket','Keterangan')}${f('kd_deb','Debit')}${f('kd_kre','Kredit')}<th></th></tr></thead><tbody id="kd_rows"></tbody><tfoot id="kd_foot"></tfoot></table></div><div class="dl-pager byr-pager" id="kd_pg"></div></div></div>`;
  [['kd_bkt','bkt'],['kd_ket','ket'],['kd_deb','deb'],['kd_kre','kre']].forEach(([id,k])=>{$(id).value=KD_FLT[k]||''});
  $('kd_rows').closest('table').querySelectorAll('thead tr:not(.cf) th').forEach(th=>{th.style.setProperty('background','var(--navy)','important');th.style.setProperty('color','#fff','important')});
  kpIsiKartu()}
function kpIsiKartu(){if(!$('kd_rows'))return;
  const m=kpMutasi(KP.pilih,kdDari(),kdKe()),r='style="text-align:right"',c='style="text-align:center"';
  $('kd_rows').innerHTML=`<tr class="kd-tetap"><td ${c}>${kdDari()?pTgl(kdDari()):''}</td><td></td><td><b>Saldo awal</b></td><td></td><td></td><td ${r}><b>${money(m.awal)}</b></td></tr><tr id="kd_kosong" style="display:none"><td class="empty" colspan="6"></td></tr>`+
    m.baris.map((x,i)=>`<tr data-n="${i}" data-tgl="${esc(x.tgl)}"><td ${c}>${x.sub?'':pTgl(x.tgl)}</td><td ${c}>${esc(x.bukti)}</td><td>${esc(x.ket)}</td><td ${r}>${x.debit?money(x.debit):''}</td><td ${r}>${x.kredit?money(x.kredit):''}</td><td ${r}>${money(x.saldo)}</td></tr>`).join('');
  $('kd_foot').innerHTML=`<tr><td colspan="3" ${c}><b>Jumlah / Saldo akhir</b></td><td ${r}><b>${money(m.debit)}</b></td><td ${r}><b>${money(m.kredit)}</b></td><td ${r}><b>${money(m.akhir)}</b></td></tr>`;
  rgTampil();kdFilter(true)}
function kdTerap(){KD_PG.page=1;kpIsiKartu()}
function kdFilter(tetap){
  const g=id=>{const e=$(id);return e?e.value.trim():''};
  const F=Object.assign(KD_FLT,{bkt:g('kd_bkt'),ket:g('kd_ket'),deb:g('kd_deb'),kre:g('kd_kre')});
  const polos=t=>String(t).toLowerCase().replace(/[^0-9a-z]/g,'');
  const isi=(tr,i,v,angka)=>{if(!v)return true;const c=tr.cells[i];if(!c)return false;return angka?polos(c.textContent).includes(polos(v)):c.textContent.toLowerCase().includes(v.toLowerCase())};
  const baris=[...document.querySelectorAll('#kd_rows tr[data-n]')];
  baris.forEach(tr=>{tr.dataset.cocok=(isi(tr,1,F.bkt)&&isi(tr,2,F.ket)&&isi(tr,3,F.deb,1)&&isi(tr,4,F.kre,1))?'1':'0'});
  if(tetap!==true)KD_PG.page=1;
  kdHalaman();
  const hit=$('bb_hit');if(hit)hit.textContent=[F.bkt,F.ket,F.deb,F.kre].some(Boolean)?baris.filter(t=>t.dataset.cocok==='1').length+' dari '+baris.length+' baris':''}
function kdHalaman(){
  const s=KD_PG,semua=[...document.querySelectorAll('#kd_rows tr[data-n]')],cocok=semua.filter(t=>t.dataset.cocok!=='0');
  s.size=s.size||Number(pref('mj_size'))||25;
  const n=cocok.length,pages=Math.max(1,Math.ceil(n/s.size)),f=v=>v.toLocaleString('id-ID');s.page=Math.min(Math.max(1,s.page),pages);
  const awal=(s.page-1)*s.size;semua.forEach(t=>{t.style.display='none'});cocok.slice(awal,awal+s.size).forEach(t=>{t.style.display=''});
  const k=$('kd_kosong');if(k){k.style.display=n?'none':'';k.cells[0].textContent=semua.length?'Tidak ada transaksi yang cocok dengan filter.':'Tidak ada transaksi pada periode ini.'}
  const pg=$('kd_pg');if(pg)pg.innerHTML=semua.length?`<span>Menampilkan ${n?f(awal+1):0}–${f(Math.min(awal+s.size,n))} dari ${f(n)}</span><div>Baris <select onchange="kdSize(this.value)">${[10,25,50,100].map(v=>`<option${v===s.size?' selected':''}>${v}</option>`).join('')}</select><button class="alt" ${s.page<=1?'disabled':''} onclick="kdGo(-1)">‹ Sebelumnya</button><span>Hal. ${s.page} / ${pages}</span><button class="alt" ${s.page>=pages?'disabled':''} onclick="kdGo(1)">Berikutnya ›</button></div>`:''}
function kdGo(n){KD_PG.page+=n;kdHalaman()}
function kdSize(v){pref('mj_size',v);KD_PG.size=Number(v);KD_PG.page=1;kdHalaman()}
// Reset: periode dan semua filter dikosongkan (tanpa tanggal bawaan). Muat ulang: ambil data terbaru, periode dan filter tetap.
function kdReset(){KD_FLT=kdAwal();KD_PG.page=1;['kd_bkt','kd_ket','kd_deb','kd_kre'].forEach(id=>{const e=$(id);if(e)e.value=''});rgTutup();kpIsiKartu()}
function kdMuatUlang(){segarkan();const st=t=>{if($('kp_status'))$('kp_status').textContent=t};st('Memperbarui data...');
  piutangAmbil().then(d=>{if(!$('kd_rows'))return;const k=KP.pilih&&KP.pilih.k;KP.data=kpSusun(d,d.riwayat);KP.pilih=KP.data.find(c=>c.k===k)||KP.pilih;st('');kpIsiKartu()}).catch(e=>st('Gagal memperbarui: '+e.message))}
async function kpCetak(){const c=await api('webPengaturan',TOKEN,'getCompany').catch(()=>({})),d=kdDari(),k=kdKe();
  $('printBody').innerHTML=`<div class="pk" style="position:relative">${logoKop(c)}<b>${esc(c.nama||'CV. MERDEKA JAYA')}</b>${esc(c.alamat||'')}${c.telp?'<br>Telp. '+esc(c.telp):''}${c.email?' &nbsp; Email: '+esc(c.email):''}</div><div class="pt">KARTU PIUTANG</div>
  <div class="pinfo"><div>Customer: <b>${esc(KP.pilih.nama)}</b></div><div>Periode: ${d?pTgl(d):'awal'} s/d ${k?pTgl(k):'sekarang'}</div></div>${kpTabel('pi')}`;
  $('printOverlay').classList.remove('hidden');document.body.classList.add('printing');$('printOverlay').scrollTop=0}
let REPORT_DATA=null;
function reports(){
  const customers=BOOT?.customers||[];
  const today=new Date().toISOString().slice(0,10);
  const first=today.slice(0,8)+'01';
  $('content').innerHTML=header('Laporan Penjualan & Piutang','Pantau penjualan, Surat Jalan, pembayaran, dan sisa tagihan.',`<button class="alt" onclick="window.print()">Cetak / Simpan PDF</button>`)+
  `<div class="panel lap-filter">
    <div class="dl-filters" style="grid-template-columns:repeat(auto-fit,minmax(190px,1fr))">
      <label>Dari tanggal<input type="date" id="r_start" value="${first}"></label>
      <label>Sampai tanggal<input type="date" id="r_end" value="${today}"></label>
      <label>Customer<select id="r_customer"><option value="">Semua Customer</option>${customers.map(c=>`<option value="${esc(c.customer_id)}">${esc(c.nama)}</option>`).join('')}</select></label>
    </div>
    <div class="actions"><button class="alt" onclick="resetReportFilters()">Bulan Ini</button><button onclick="loadReports()">Tampilkan Laporan</button></div>
  </div><div id="reportResult"></div>`;setTimeout(()=>{if($('r_start'))loadReports()},0);
  loadReports();
}
function resetReportFilters(){
  const t=new Date().toISOString().slice(0,10);
  $('r_start').value=t.slice(0,8)+'01';$('r_end').value=t;$('r_customer').value='';loadReports();
}
async function loadReports(){
  const start=$('r_start')?.value||'',end=$('r_end')?.value||'',customerId=$('r_customer')?.value||'';
  if(start&&end&&start>end){$('reportResult').innerHTML='<div class="panel error">Tanggal mulai tidak boleh melewati tanggal akhir.</div>';return;}
  $('reportResult').innerHTML='<div class="panel muted">Menghitung laporan...</div>';
  try{
    REPORT_DATA=await api('webReports',TOKEN,{start_date:start,end_date:end,customer_id:customerId});
    renderReports(REPORT_DATA);
  }catch(e){$('reportResult').innerHTML=`<div class="panel error">Gagal memuat laporan: ${esc(e.message)}</div>`;}
}
function metricMoney(t,v){return `<div class="metric"><small>${t}</small><strong style="font-size:17px">${money(v)}</strong></div>`}
function renderReports(d){
  const s=d.summary||{};
  const metricHtml=`<div class="metrics">${metric('Jumlah Nota',s.invoice_count)}${metricMoney('Nilai Penjualan',s.sales_total)}${metricMoney('Pembayaran Diterima',s.payment_total)}${metricMoney('Sisa Piutang',s.outstanding_total)}</div>`;
  const customerRows=(d.by_customer||[]).map(x=>`<tr><td>${esc(x.customer_name)}</td><td>${x.invoice_count}</td><td>${money(x.sales_total)}</td><td>${money(x.paid_total)}</td><td><b>${money(x.outstanding_total)}</b></td></tr>`);
  const invoiceRows=(d.invoices||[]).map(x=>`<tr><td>${esc(x.invoice_no)}</td><td>${esc(pTgl(x.tanggal))}</td><td>${esc(x.customer_name)}</td><td>${money(x.subtotal)}</td><td>${money(x.ppn)}</td><td>${money(x.total)}</td><td>${money(x.paid)}</td><td><b>${money(x.balance)}</b></td><td><span class="badge">${esc(x.status)}</span></td></tr>`);
  const paymentRows=(d.payments||[]).map(x=>`<tr><td>${esc(pTgl(x.tanggal_bayar))}</td><td>${esc(x.nama_customer)}</td><td>${esc(x.metode||'')}</td><td>${esc(x.referensi_bukti||'')}</td><td>${money(x.nominal)}</td><td>${money(potongan(x))}</td></tr>`);
  const deliveryRows=(d.deliveries||[]).map(x=>`<tr><td>${esc(x.delivery_no)}</td><td>${esc(pTgl(x.tanggal))}</td><td>${esc(x.customer_name)}</td><td>${esc(x.driver_name||'')}</td><td><span class="badge">${esc(x.status||'')}</span></td></tr>`);
  $('reportResult').innerHTML=`<div class="panel"><div class="muted">Periode: ${esc(d.filters.start_date||'Semua')} s.d. ${esc(d.filters.end_date||'Semua')} · ${esc(d.filters.customer_name||'Semua Customer')}</div>${metricHtml}
    <div class="note">Perhitungan nilai Nota pada laporan ini menggunakan subtotal rincian barang + PPN sesuai tanggal Nota. Pembayaran dikurangkan berdasarkan alokasi pembayaran yang berstatus POSTED.</div>
    <h3>Rekap per Customer</h3>${halTabel('lp_pel',['Customer','Jumlah Nota','Penjualan','Dibayar','Sisa Piutang'])}
    <h3 style="margin-top:24px">Rincian Nota & Piutang</h3>${halTabel('lp_inv',['Nota','Tanggal','Customer','Subtotal','PPN','Total','Dibayar','Sisa','Status'])}
    <h3 style="margin-top:24px">Riwayat Pembayaran</h3>${halTabel('lp_bayar',['Tanggal','Customer','Metode','Referensi','Uang Diterima','Potongan / Selisih'])}
    <h3 style="margin-top:24px">Daftar Surat Jalan</h3>${halTabel('lp_sj',['No. Surat Jalan','Tanggal','Customer','Sopir','Status'])}
    <div class="muted" style="font-size:11px;margin-top:14px">Jumlah Nota: ${d.invoices.length} · Pembayaran: ${d.payments.length} · Surat Jalan: ${d.deliveries.length}</div>
  </div>`;
  ['lp_pel','lp_inv','lp_bayar','lp_sj'].forEach(id=>delete HAL[id]);
  halBuat('lp_pel',customerRows,'Tidak ada data.',5);
  halBuat('lp_inv',invoiceRows,'Tidak ada Nota pada filter ini.',9);
  halBuat('lp_bayar',paymentRows,'Tidak ada pembayaran pada periode ini.',6);
  halBuat('lp_sj',deliveryRows,'Tidak ada Surat Jalan pada periode ini.',5);
}
/* ===== Cetak Surat Jalan & Nota ===== */
function printButton(type,id){return ` <button class="alt" style="padding:3px 7px;font-size:10px" data-type="${type}" data-id="${esc(id)}" onclick="cetak(this)">Cetak</button>`}
/* Data cetak disiapkan di latar belakang agar pratinjau langsung tampil. */
const SIAP=new Map();
let SIAP_TUNDA=0,SIAP_JALAN=false,SIAP_MATI=false,CETAK_URUT=0;
const kunciCetak=(type,id)=>TOKEN+'|'+type+'|'+id;
function siapkanCetak(type,ids){clearTimeout(SIAP_TUNDA);SIAP_TUNDA=setTimeout(async()=>{
  if(SIAP_MATI||!TOKEN)return;if(SIAP_JALAN){siapkanCetak(type,ids);return}
  const perlu=ids.filter(id=>!SIAP.has(kunciCetak(type,id))&&!id.startsWith('TMP-')&&!MENYIMPAN.has(id)).slice(0,25);if(!perlu.length)return;
  const gen=GEN;SIAP_JALAN=true;
  try{const m=await send('webPrintDocs',TOKEN,type,perlu);if(gen===GEN)perlu.forEach(id=>{if(m[id]){SIAP.set(kunciCetak(type,id),m[id]);simpanArsip({d:{[type+'|'+id]:m[id]}})}})}
  catch(e){if(/webPrintDocs/.test(e.message))SIAP_MATI=true} // Code.gs lama: cetak tetap jalan seperti biasa
  finally{SIAP_JALAN=false}},600)}
// No. SJ Pelanggan & No. PO Nota diambil dari Surat Jalan di dalamnya.
// Hanya memakai salinan yang sudah ada, agar Nota langsung tampil tanpa menunggu server.
const daftarSJ=()=>(CACHE.get(JSON.stringify(['webList',[TOKEN,SHEETS.deliveries]]))||{}).v;
function lengkapiRef(doc){const h=doc.header||{};if(h.sj_customer&&(h.po||h.customer_po)&&(h.sopir||h.sopirLama))return doc;
  const m=daftarSJ(),rows=(Array.isArray(m)?m:m&&m.rows)||[];
  const nama=(doc.customer||{}).nama,ds=[];
  String(h.sj_list||'').split(/\s*[,;]\s*/).filter(Boolean).forEach(no=>{let c=rows.filter(x=>String(x.delivery_no).trim()===no&&x.customer_name===nama);
    const th=c.filter(x=>dDate(x).slice(0,4)===String(h.tanggal).slice(0,4));if(th.length)c=th;if(c[0])ds.push(c[0])});
  const gab=k=>[...new Set(ds.map(x=>String(x[k]||'').trim()).filter(Boolean))].join(', ');
  return Object.assign({},doc,{header:Object.assign({},h,{sj_customer:h.sj_customer||gab('sj_customer'),po:h.po||h.customer_po||gab('customer_po'),sopirLama:gab('driver_name')})})}
// Salinan data cetak di komputer ini, agar dokumen yang pernah disiapkan langsung tampil.
const kunciArsip=()=>'mj_cetak_'+((USER&&USER.user_id)||'');
function arsipCetak(){try{return JSON.parse(localStorage.getItem(kunciArsip()))||{}}catch(e){return {}}}
function simpanArsip(isi){try{const a=arsipCetak(),d=a.d||{};Object.entries(isi.d||{}).forEach(([k,v])=>{delete d[k];d[k]=v});
  Object.keys(d).slice(0,-150).forEach(k=>delete d[k]);localStorage.setItem(kunciArsip(),JSON.stringify({co:isi.co||a.co,d}))}catch(e){}}
// Satu permintaan per dokumen: tombol Cetak memakai permintaan yang sudah berjalan.
const MINTA_CETAK=new Map();
function mintaCetak(type,id){const key=kunciCetak(type,id),k=GEN+'|'+key;
  if(!MINTA_CETAK.has(k)){const gen=GEN;MINTA_CETAK.set(k,send('webPrintDoc',TOKEN,type,id)
    .then(m=>{if(gen===GEN){SIAP.set(key,m);simpanArsip({d:{[type+'|'+id]:m}})}return m}).finally(()=>MINTA_CETAK.delete(k)))}
  return MINTA_CETAK.get(k)}
async function cetak(btn){const d=btn.dataset,id=String(d.id);if(MENYIMPAN.has(id)){alert('Masih disimpan. Tunggu sebentar.');return}
  const urut=++CETAK_URUT,siap=SIAP.get(kunciCetak(d.type,id)),arsip=arsipCetak(),lama=siap||(arsip.d||{})[d.type+'|'+id];
  const minta=api('webPengaturan',TOKEN,'getCompany').then(co=>{simpanArsip({co});return co}).catch(()=>arsip.co||{});
  const cepat=(CACHE.get(JSON.stringify(['webPengaturan',[TOKEN,'getCompany']]))||{}).v||arsip.co||minta;
  const susun=async(doc,sumber)=>{const co=await sumber;if(d.type==='INVOICE')doc=lengkapiRef(doc);return Object.assign({},doc,{company:Object.assign({},doc.company,Object.fromEntries(Object.entries(co||{}).filter(x=>x[1])))})};
  const kunciTombol=x=>{const c=document.querySelector('#printOverlay .ptool button');if(c)c.disabled=x;$('pdfBtn').disabled=x};
  const masihDibuka=()=>urut===CETAK_URUT&&!$('printOverlay').classList.contains('hidden');
  // Jendela cetak dibuka seketika, isinya menyusul bila belum siap.
  $('printBody').innerHTML='<div class="muted" style="text-align:center;padding:40px">Memuat dokumen...</div>';
  $('printOverlay').classList.remove('hidden');document.body.classList.add('printing');$('printOverlay').scrollTop=0;kunciTombol(true);
  let tayang=null;
  const tampilkan=r=>{const h=pHtml(r);if(h!==tayang){showPrint(r);tayang=h;return true}return false};
  try{
    if(lama){const r=await susun(lama,cepat);if(!masihDibuka())return;tampilkan(r);
      // Salinan dari sesi sebelumnya: boleh dilihat, tombol Cetak aktif setelah dipastikan terbaru.
      if(siap)kunciTombol(false);else kabar('Memeriksa data terbaru, tombol Cetak segera aktif...',null,3000)}
    const baru=await mintaCetak(d.type,id);
    const r=await susun(baru,minta);if(!masihDibuka())return;
    const berubah=tampilkan(r);kunciTombol(false);if(lama&&berubah)kabar('Dokumen diperbarui dengan data terbaru.');
    // Salinan Surat Jalan belum ada: nota sudah tampil, PO dan SJ Customer menyusul.
    if(d.type==='INVOICE'&&!daftarSJ()){await api('webList',TOKEN,SHEETS.deliveries).catch(()=>{});const u=await susun(baru,minta);if(masihDibuka())tampilkan(u)}
  }catch(e){if(!masihDibuka())return;if(lama){kunciTombol(false);kabar('Data terbaru belum bisa diperiksa: '+e.message,null,8000)}else{closePrint();alert(e.message)}}}
function showPrint(r){$('printBody').innerHTML=pHtml(r);$('printOverlay').classList.remove('hidden');document.body.classList.add('printing');$('printOverlay').scrollTop=0;luruskanPelanggan()}
// Identitas pelanggan diluruskan dengan tepi kiri kolom Satuan (dalam persen, agar sama di kertas dan PDF).
function luruskanPelanggan(){const sj=$('printBody').querySelector('.sj');if(!sj)return;
  const th=[...sj.querySelectorAll('table.pi th')].find(x=>x.textContent.trim()==='Satuan'),info=sj.querySelector('.pinfo table:last-child');if(!th||!info)return;
  const t=th.closest('table').getBoundingClientRect();if(!t.width)return;
  const sisa=(t.right-th.getBoundingClientRect().left)/t.width*100;
  info.style.cssText=`width:${sisa}%;max-width:${sisa}%;margin-left:auto;flex:none`}
function closePrint(){BUKTI_BUKA='';const c=document.querySelector('#printOverlay .ptool button');if(c)c.disabled=false;const p=$('pdfBtn');if(p)p.disabled=false;$('printOverlay').classList.add('hidden');document.body.classList.remove('printing');$('printBody').innerHTML=''}
function pTgl(s){const m=String(s||'').match(/^(\d{4})-(\d{2})-(\d{2})/);return m?m[3]+'/'+m[2]+'/'+m[1]:String(s||'')}
function pTglPanjang(s){const m=String(s||'').match(/^(\d{4})-(\d{2})-(\d{2})/);return m?m[3]+' '+['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'][m[2]-1]+' '+m[1]:String(s||'')}
// Angka Nota: selalu 2 digit di belakang koma.
function pDes(v){return Number(v||0).toLocaleString('id-ID',{minimumFractionDigits:2,maximumFractionDigits:2})}
function pNum(v){return Number(v||0).toLocaleString('id-ID',{maximumFractionDigits:2})}
function pTerbilang(n){n=Math.round(Math.abs(Number(n)||0));const s=['','satu','dua','tiga','empat','lima','enam','tujuh','delapan','sembilan','sepuluh','sebelas'];
function t(x){if(x<12)return s[x];if(x<20)return t(x-10)+' belas';if(x<100)return t(Math.floor(x/10))+' puluh '+t(x%10);if(x<200)return 'seratus '+t(x-100);if(x<1000)return t(Math.floor(x/100))+' ratus '+t(x%100);if(x<2000)return 'seribu '+t(x-1000);if(x<1e6)return t(Math.floor(x/1e3))+' ribu '+t(x%1e3);if(x<1e9)return t(Math.floor(x/1e6))+' juta '+t(x%1e6);if(x<1e12)return t(Math.floor(x/1e9))+' miliar '+t(x%1e9);return t(Math.floor(x/1e12))+' triliun '+t(x%1e12)}
const w=n===0?'nol':t(n).replace(/\s+/g,' ').trim();return w.charAt(0).toUpperCase()+w.slice(1)+' rupiah'}
function pRow(a,b){return b?`<tr><td>${a}</td><td><span class="ttk">:</span>${esc(b)}</td></tr>`:''}
// Ukuran kertas Nota (diatur di Pengaturan > Cetakan). Surat Jalan selalu continuous form.
const UKURAN_KERTAS={continuous:{page:'size:9.5in 5.5in;margin:5mm 37mm 5mm 5mm',margin:[5,5,5,37],format:[241.3,139.7],arah:'landscape'}};
// Setengah HVS = setengah F4 (215 x 165 mm). Ukuran halaman TIDAK dikunci (size:auto): mengikuti kertas di dialog cetak.
// Mengunci landscape membuat printer memutar kertas dan sisi kiri Nota terpotong.
// Nilai geser + menggeser ke kanan / ke bawah.
// Nota mulai dari atas kertas dan tingginya mengikuti isi, agar tidak meluber ke halaman 2.
const geser=(k,min,maks)=>Math.min(maks,Math.max(min,Number(pref(k))||0));
const geserX=()=>geser('mj_nota_geser_x',-4,4),geserY=()=>geser('mj_nota_geser_y',-30,20);
const ukuranNota=()=>{if(pref('mj_nota_ukuran')!=='hvs')return UKURAN_KERTAS.continuous;const kiri=8+geserX(),kanan=8-geserX();
  const atas=Math.max(0,9+geserY());
  return {page:'size:auto;margin:'+atas+'mm '+kanan+'mm 4mm '+kiri+'mm',isi:'#printBody{min-height:0!important;height:auto!important;margin:0!important;padding:0!important}#printBody .sj.nota{min-height:0!important;margin:0!important;padding-top:0!important;padding-bottom:0!important}',
    margin:[atas,kiri,4,kanan],format:[215,165],arah:'landscape'}};
// Nota Versi Lama: kertas dan margin sama dengan Versi Baru.
function notaLama(r){
  const c=r.company||{},cu=r.customer||{},h=r.header||{},t=r.totals||{},items=r.items||[];
  const tgl=pTglPanjang(h.tanggal),sj=r.type!=='INVOICE';
  // "CV. MERDEKA JAYA" ditulis "CV. Merdeka Jaya".
  const nama=String(c.nama||'').toLowerCase().replace(/(^|[\s.])\S/g,x=>x.toUpperCase()).replace(/^(Cv|Pt|Ud)\b/,x=>x.toUpperCase());
  const rp=v=>`<span class="rp"><span>Rp</span><span>${pDes(v)}</span></span>`;
  const info=(l,v)=>`<tr><td>${l}</td><td>:</td><td>${v}</td></tr>`;
  const bilang=pTerbilang(t.total).replace(/(^|\s)\S/g,x=>x.toUpperCase());
  const css=`@media print{@page{${ukuranNota().page}}${ukuranNota().isi||''}}
#printBody .lama{font-family:'Times New Roman',Times,serif;color:#000;font-size:13px;line-height:1.3}
#printBody .lama table{border-collapse:collapse;white-space:normal;min-width:0;margin:0}
#printBody .lama th,#printBody .lama td{font-family:inherit;font-size:13px;color:#000!important;background:transparent!important;border:0;padding:1px 4px;text-align:left;vertical-align:top;text-transform:none;letter-spacing:0;font-weight:normal}
#printBody .lama .atas td:first-child{white-space:nowrap}
#printBody .lama .atas{display:flex;justify-content:space-between;gap:12px}
#printBody .lama .nm{font-size:22px;font-weight:bold;margin-bottom:6px}
#printBody .lama .judul{text-align:center;margin-top:4px;font-size:15px}
#printBody .lama .brg{width:100%;margin-top:8px;table-layout:fixed}
#printBody .lama .brg th,#printBody .lama .brg td{border-left:1px solid #000;border-right:1px solid #000}
#printBody .lama .brg th{border-top:1px solid #000;border-bottom:1px solid #000;text-align:center;padding:9px 3px}
#printBody .lama .brg td{white-space:nowrap;padding-top:4px}
#printBody .lama .brg td.n{white-space:normal}
#printBody .lama{padding-right:1px${items.length>6?';zoom:.92':''}}
#printBody .lama .brg tbody tr+tr td{padding-top:${items.length<=5?14:0}px}
#printBody .lama .brg tr.sp td{border-bottom:1px solid #000}
#printBody .lama .brg tbody tr.tot td{border:1px solid #000;padding:2px 6px}
#printBody .lama .brg tbody tr.tot td.kiri{border:0;padding:1px 10px 1px 0;white-space:normal}
#printBody .lama .rp{display:flex;justify-content:space-between;gap:8px;white-space:nowrap}
#printBody .lama .bawah{display:flex;gap:0;align-items:flex-start;break-inside:avoid}
#printBody .lama .jml{width:29%;table-layout:fixed;flex:none}
#printBody .lama .jml td{border:1px solid #000;padding:2px 6px}
#printBody .lama .jml tr:first-child td{border-top:0}
#printBody .lama .ttd{display:flex;gap:30px;align-items:flex-start;margin-top:6px}
#printBody .lama .bayar{border:1px solid #000;padding:4px 8px;width:260px;margin:12px 0 0 30px}`;
  return `<div class="sj nota lama"><style>${css}</style>
<div class="atas"><div style="flex:1"><div class="nm">${esc(nama)}</div><div>${esc(c.alamat).replace(/,?\s*(Kel\.)/,'<br>$1')}</div><div>${[c.telp?'Telp. '+esc(c.telp):'',c.email?'Email : '+esc(c.email):''].filter(Boolean).join(' , ')}</div>${c.npwp?'<div>NPWP : '+esc(c.npwp)+'</div>':''}
<div class="judul"><b style="font-size:20px">${sj?'Surat Jalan':'Nota'}</b><br>( No : ${esc(h.no)} )</div></div>
<table style="width:42%;align-self:flex-start">${info('Tanggal',esc(tgl))}${info('Kepada',esc(cu.nama))}${info('Alamat',esc(cu.alamat))}${info('Nomer PO',esc(h.po||h.customer_po||''))}${info('SJ. Customer',esc(h.sj_customer||''))}${info('Sopir',esc(h.sopir||h.sopirLama||''))}</table></div>
${sj?`<table class="brg"><thead><tr><th style="width:4%">No</th><th>Nama Barang</th><th style="width:12.5%">Ukuran</th><th style="width:14%">Banyaknya</th><th style="width:27%">Keterangan</th></tr></thead><tbody>${items.map((i,n)=>`<tr><td style="text-align:center">${n+1}</td><td class="n">${esc(i.uraian)}</td><td style="text-align:center">${esc(i.ukuran)}</td><td><span class="rp"><span style="flex:1;text-align:right">${pDes(i.qty)}</span><span style="min-width:22px;text-align:right">${esc(i.satuan)}</span></span></td><td class="n" style="text-align:center">${esc(i.keterangan)}</td></tr>`).join('')}<tr class="sp"><td style="height:${Math.max(20,210-items.length*34)}px"></td><td></td><td></td><td></td><td></td></tr></tbody></table>${h.keterangan?`<div style="margin-top:4px;text-align:left;white-space:pre-line;overflow-wrap:anywhere">Keterangan: ${esc(h.keterangan)}</div>`:''}
<div class="bawah" style="justify-content:space-between;text-align:center;margin-top:6px"><div style="width:48%">Tanda Terima<div style="height:60px"></div></div><div style="width:44%">Hormat kami,<div style="height:60px"></div>${esc(c.ttd||'')}</div></div>`:`<table class="brg"><thead><tr><th style="width:4%">No</th><th>Nama Barang</th><th style="width:12.5%">Ukuran</th><th style="width:11.5%">Banyaknya</th><th style="width:12.5%">Harga Satuan</th><th style="width:14.5%">Jumlah</th></tr></thead><tbody>${items.map((i,n)=>`<tr><td style="text-align:center">${n+1}</td><td class="n">${esc(i.uraian)}</td><td style="text-align:center">${esc(i.ukuran)}</td><td><span class="rp"><span style="flex:1;text-align:right">${pDes(i.qty)}</span><span style="min-width:22px;text-align:right">${esc(i.satuan)}</span></span></td><td>${rp(i.harga)}</td><td>${rp(i.jumlah)}</td></tr>`).join('')}<tr class="sp"><td style="height:${Math.max(20,170-items.length*(items.length<=5?32:22))}px"></td><td></td><td></td><td></td><td></td><td></td></tr><tr class="tot"><td class="kiri" colspan="4"><div style="display:flex;gap:8px"><span>Terbilang :</span><span style="flex:1">${esc(bilang)}</span></div></td><td>Subtotal</td><td>${rp(Math.round(t.subtotal))}</td></tr><tr class="tot"><td class="kiri" colspan="4"></td><td>PPN</td><td>${rp(Math.round(t.ppn))}</td></tr><tr class="tot"><td class="kiri" colspan="4"></td><td>Total</td><td>${rp(Math.round(t.total))}</td></tr></tbody></table>
<div class="bawah"><div style="flex:1;margin-top:-36px"><div class="ttd"><div style="text-align:center;min-width:110px;padding-left:40px">Hormat kami<div style="height:${items.length>6?36:68}px"></div>${esc(c.ttd_inv||c.ttd||'')}</div><div class="bayar">Pembayaran Mohon Ditransfer<br>Ke Rekening BCA Nomer : <span style="white-space:nowrap">${esc(c.bank)}</span><br>a/n : CV.Merdeka Jaya</div></div>${c.catatan?`<div>${esc(c.catatan)}</div>`:''}</div></div>`}</div>`}
function pHtml(r){
if(pref(r.type==='INVOICE'?'mj_nota_model':'mj_sj_model')==='lama')return notaLama(r);
const c=r.company||{},cu=r.customer||{},h=r.header||{},inv=r.type==='INVOICE',items=r.items||[],t=r.totals||{};
const kiri=pref(inv?'mj_kop_inv':'mj_kop_sj')==='kiri';
let x=`<div class="pk" style="position:relative${kiri?';text-align:left'+(c.logo?';padding-left:110px;min-height:50px':''):''}">${logoKop(c)}<b>${esc(c.nama)}</b>${esc(c.alamat)}<br>${c.telp?'Telp. '+esc(c.telp):''}${c.email?' &nbsp; Email: '+esc(c.email):''}${c.npwp?' &nbsp; NPWP: '+esc(c.npwp):''}</div><div class="pt">${inv?'NOTA / INVOICE':'SURAT JALAN'}</div>`;
x+=`<div class="pinfo"><table><tr><td>No.</td><td><span class="ttk">:</span><b>${esc(h.no)}</b></td></tr>${pRow('Tanggal',pTglPanjang(h.tanggal))}${inv?pRow('No. SJ Customer',h.sj_customer||'-')+pRow('No. PO',h.po||h.customer_po||'-')+pRow('Sopir',h.sopir):pRow('No. SJ Customer',h.sj_customer||'-')+pRow('No. PO',h.po||h.customer_po||'-')+pRow('Sopir',h.sopir||'-')}</table><table><tr><td>Kepada Yth.</td></tr><tr><td><b>${esc(cu.nama)}</b></td></tr><tr><td>${esc(cu.alamat)}</td></tr></table></div>`;
if(inv){
x+=`<style>@media print{@page{${ukuranNota().page}}${ukuranNota().isi||''}}</style><table class="pi"><thead><tr><th>No</th><th>No. SJ</th><th>Uraian</th><th>Ukuran</th><th>Qty</th><th>Satuan</th><th>Harga</th><th>Jumlah</th></tr></thead><tbody>`+items.map((i,n)=>`<tr><td class="c">${n+1}</td><td class="c">${esc(i.sj)}</td><td>${esc(i.uraian)}</td><td class="c">${esc(i.ukuran)}</td><td class="r">${pDes(i.qty)}</td><td class="c">${esc(i.satuan)}</td><td class="r"><span style="display:flex;justify-content:space-between;gap:8px"><span>Rp.</span><span>${pDes(i.harga)}</span></span></td><td class="r"><span style="display:flex;justify-content:space-between;gap:8px"><span>Rp.</span><span>${pDes(i.jumlah)}</span></span></td></tr>`).join('')+('<tr><td>&nbsp;</td>'+'<td></td>'.repeat(7)+'</tr>').repeat(Math.max(0,5-items.length))+`<tr><td colspan="7" class="c">Subtotal</td><td class="r"><span style="display:flex;justify-content:space-between;gap:8px"><span>Rp.</span><span>${pDes(Math.round(t.subtotal))}</span></span></td></tr><tr><td colspan="7" class="c">PPN ${pNum(t.persen??11)}%</td><td class="r"><span style="display:flex;justify-content:space-between;gap:8px"><span>Rp.</span><span>${pDes(Math.round(t.ppn))}</span></span></td></tr><tr><td colspan="7" class="c"><b>TOTAL</b></td><td class="r"><b><span style="display:flex;justify-content:space-between;gap:8px"><span>Rp.</span><span>${pDes(Math.round(t.total))}</span></span></b></td></tr><tr class="nkaki"><td colspan="6" style="border:0!important;background:transparent!important;text-align:left;vertical-align:top;padding:6px 6px 0;white-space:normal"><p style="margin:0">Terbilang: <i>${esc(pTerbilang(t.total).replace(/(^|\s)\S/g,h=>h.toUpperCase()))}</i></p></td><td style="border:0!important;background:transparent!important;"></td><td style="border:0!important;background:transparent!important;"></td></tr><tr class="nkaki"><td colspan="6" style="border:0!important;background:transparent!important;text-align:left;vertical-align:top;padding:14px 6px 0;white-space:normal;line-height:1.35">${c.bank?`<div style="line-height:1.35"><b>Pembayaran mohon ditransfer ke:</b><div><span style="display:inline-block;width:92px">Bank</span>: BCA</div><div><span style="display:inline-block;width:92px">No. Rekening</span>: <b>${esc(c.bank)}</b></div><div><span style="display:inline-block;width:92px">Atas Nama</span>: CV. Merdeka Jaya</div></div>`:''}${c.catatan?`<p style="white-space:pre-line">${esc(c.catatan)}</p>`:''}</td><td style="border:0!important;background:transparent!important;text-align:center;vertical-align:top;line-height:1.35;padding:14px 0 0">Hormat Kami<div style="height:50px"></div>${esc(c.ttd_inv||c.ttd)}</td><td style="border:0!important;background:transparent!important;"></td></tr></tbody></table>`;
}else{
const hvs=pref('mj_nota_ukuran')==='hvs',u=ukuranNota();
x+=`<style>@media print{${hvs?'@page{'+u.page+'}'+u.isi+'#printBody .sj{display:block!important;width:100%!important;max-width:none!important;min-height:0!important;height:auto!important;margin:0!important;padding:0!important}':'@page{size:9.5in 5.5in;margin:5mm 37mm 5mm 5mm}'}}</style><table class="pi"><thead><tr><th>No</th><th>Uraian</th><th>Ukuran</th><th class="r">Qty</th><th>Satuan</th><th>Keterangan</th></tr></thead><tbody>`+items.map((i,n)=>`<tr><td class="c">${n+1}</td><td>${esc(i.uraian)}</td><td class="c">${esc(i.ukuran)}</td><td class="r">${pDes(i.qty)}</td><td class="c">${esc(i.satuan)}</td><td class="c">${esc(i.keterangan)}</td></tr>`).join('')+'<tr><td>&nbsp;</td><td></td><td></td><td></td><td></td><td></td></tr>'.repeat(Math.max(0,5-items.length))+`</tbody></table>${h.keterangan?`<div style="margin-top:4px;text-align:left;white-space:pre-line;overflow-wrap:anywhere">Keterangan: ${esc(h.keterangan)}</div>`:''}<div class="psign"><div>Penerima<span></span></div><div>Hormat Kami<span></span><p style="margin:-1.3em 0 0;padding:0;width:100%;text-align:center">${esc(c.ttd)}</p></div></div>`;
}
return `<div class="${inv?'sj nota':'sj'}"${!inv&&pref('mj_nota_ukuran')==='hvs'?' data-hvs':''}>${x}</div>`}

/* ===== Daftar Surat Jalan & Nota: terbaru di atas, filter, halaman ===== */
const DOCS={
deliveries:{title:'Surat Jalan',no:'delivery_no',id:'delivery_id',type:'SURAT_JALAN',add:'<button onclick="deliveryForm()">+ Buat Surat Jalan</button>',
 cols:['delivery_no','tanggal','customer_name','sj_customer','customer_po','driver_name','status'],labels:['No. Surat Jalan','Tanggal','Customer','No. SJ Customer','PO','Sopir','Status']},
invoices:{title:'Invoice / Nota',no:'invoice_no',id:'invoice_id',type:'INVOICE',add:'<button onclick="invoiceForm()">+ Buat Nota</button>',
 cols:['invoice_no','sj','tanggal','customer_name','subtotal','sjpel','po','status'],labels:['No. Nota','No. Surat Jalan','Tanggal','Customer','Subtotal','No. SJ Customer','PO','Status']}};
const DOCSTATE={};
let DOC_TG={tga:'',tgz:''};
function dDate(r){return String(r.tanggal||'').slice(0,10)}
// Nota diurutkan menurut tahun lalu nomor Nota (terbesar di atas); Surat Jalan menurut tanggal.
const dTahun=r=>Number(r.invoice_year)||Number(dDate(r).slice(0,4))||0;
function dUrutNota(a,b){const x=String(a.invoice_no??''),y=String(b.invoice_no??'');
  return dTahun(b)-dTahun(a)||(y==='…')-(x==='…')||y.localeCompare(x,'id',{numeric:true})}
function dSort(rows){return rows.map((r,i)=>({r,i})).sort((a,b)=>('invoice_no' in a.r?dUrutNota(a.r,b.r):dDate(b.r).localeCompare(dDate(a.r)))||b.i-a.i).map(x=>x.r)}
function dLabel(s){const k=String(s||'').toUpperCase().trim();return k==='FINAL_LEGACY'?'ARSIP':k.replace(/_/g,' ')||'-'}
function dStatus(s){const k=String(s||'').toUpperCase().trim();const m={DRAFT:'gray',INVOICED:'blue',OPEN:'amber','BAYAR SEBAGIAN':'orange',LUNAS:'green',FINAL_LEGACY:'violet',NONAKTIF:'gray'};return `<span class="bdg bdg-${m[k]||'gray'}"${k==='NONAKTIF'?' style="opacity:.6;text-decoration:line-through"':''}>${esc(dLabel(k))}</span>`}
function dISO(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
// Teks yang tampil di sel kolom (huruf kecil), dipakai untuk filter kolom.
/* No. SJ Pelanggan & PO nota diambil dari Surat Jalan yang ada di dalamnya. */
let REF_SUMBER=null,REF_PETA={};
function notaRef(r,R){const v=CACHE.get(kunci('webList',SHEETS.deliveries))?.v,info=R&&R[r.invoice_id];
  if(v&&v!==REF_SUMBER){REF_SUMBER=v;REF_PETA={};v.forEach(d=>{const k=String(d.delivery_no).trim();(REF_PETA[k]=REF_PETA[k]||[]).push(d)})}
  const sj=String(info&&info.sj||'').split(/\s*[,;]\s*/).filter(Boolean),ds=[];
  if(v)sj.forEach(no=>{let c=(REF_PETA[no]||[]).filter(d=>r.customer_id&&d.customer_id?String(d.customer_id)===String(r.customer_id):d.customer_name===r.customer_name);
    const th=c.filter(d=>dDate(d).slice(0,4)===dDate(r).slice(0,4));if(th.length)c=th;if(c[0])ds.push(c[0])});
  const gab=k=>[...new Set((ds.length?ds:[r]).map(d=>String(d[k]||'').trim()).filter(Boolean))].join(', ');
  return{sjpel:gab('sj_customer'),po:gab('customer_po'),siap:!!v}}
function dTeks(r,k,R){
  if(k==='sjpel'||k==='po')return notaRef(r,R)[k].toLowerCase();
  if(k==='sj')return String(R&&r.invoice_id&&R[r.invoice_id]?R[r.invoice_id].sj:'').toLowerCase();
  if(k==='subtotal'){const i=R&&R[r.invoice_id];return i&&i.subtotal?money(i.subtotal)+' '+Math.round(i.subtotal):''}
  if(k==='status')return (dLabel(r.status)+' '+String(r.status||'')).toLowerCase();
  return String(r[k]===undefined||r[k]===null?'':r[k]).toLowerCase()}
function dFilter(rows,f){const col=f.col||{},keys=Object.keys(col),R=CACHE.get(kunci('webInvoiceHarga',{invoice_id:'#'}))?.v;
 return rows.filter(r=>{const d=dDate(r);
  if(f.from&&d<f.from)return false;if(f.to&&d>f.to)return false;
  return keys.every(k=>{const t=dTeks(r,k,R),q=col[k];
   if(f.pas&&f.pas[k])return k==='status'?t.startsWith(q+' '):k==='subtotal'?t.startsWith(q+' '):t.replace(/\s+/g,' ').trim()===q;
   if(t.includes(q))return true;
   if(k==='subtotal'){const n=q.replace(/\D/g,'');return !!n&&t.replace(/\D/g,'').includes(n)}
   return false})})}
async function listDocs(page){const cfg=DOCS[page];$('content').innerHTML='<div class="muted">Mengambil data...</div>';
try{const rows=dSort(await api('webList',TOKEN,SHEETS[page]));DOC_TG={tga:'',tgz:''};DOCSTATE[page]={rows,f:{col:{},noKey:cfg.no},page:1,size:Number(pref('mj_size'))||25};
if(page==='deliveries')muatSJ(rows);
const tgTh='<th class="cf-tg"><div class="rg"><textarea class="cf-in" id="f_tg" rows="2" readonly placeholder="Semua tanggal" aria-label="Filter Tanggal" onclick="rgBuka()"></textarea><button type="button" class="rg-x" id="f_tgx" title="Hapus filter tanggal" aria-label="Hapus filter tanggal" onclick="rgHapus()">×</button></div></th>';
$('content').innerHTML=header(cfg.title,'<span id="dCount"></span>',cfg.add)+`<div id="sj_kartu" class="kps by-kpi"></div><div class="panel dl">
<div class="toolbar byr-bar"><button class="alt" id="bb_muat" title="Muat ulang data" aria-label="Muat ulang data" onclick="segarkan();listDocs('${page}')">${IKON_MUAT}</button>${aksiNota(page)}<button class="alt" id="bb_reset" title="Hapus semua filter" onclick="dReset('${page}')">Reset</button></div>
<div class="tablewrap"><table class="dl-table dl-inv${page==='deliveries'?' dl-srt':''}">${page==='invoices'?'<colgroup><col style="width:42px"><col style="width:98px"><col style="width:98px"><col style="width:104px"><col><col style="width:124px"><col style="width:132px"><col style="width:132px"><col style="width:88px"></colgroup>':'<colgroup><col style="width:42px"><col style="width:116px"><col style="width:112px"><col><col style="width:110px"><col style="width:130px"><col style="width:120px"><col style="width:112px"></colgroup>'}<thead><tr><th class="ck"></th>${cfg.labels.map(l=>`<th>${l}</th>`).join('')}</tr>
<tr class="cf"><th class="ck"><input type="checkbox" id="nt_all" aria-label="Pilih semua baris di halaman ini" onchange="notaSemua(this.checked)"></th>${cfg.cols.map((k,i)=>k==='tanggal'?tgTh:k==='subtotal'?'<th></th>':`<th><input class="cf-in" id="df_${k}" placeholder="Filter" autocomplete="off" aria-label="Filter ${cfg.labels[i]}" oninput="dChange('${page}')"></th>`).join('')}</tr></thead><tbody id="dRows"></tbody></table></div>
<div class="dl-pager" id="dPager"></div></div>`;rgTampil();urutPasang(page,judulTabel($('dRows')).map((th,i)=>i?th:null),()=>{DOCSTATE[page].page=1;dRender(page)});dChange(page);
if(page==='invoices')api('webInvoiceHarga',TOKEN,{invoice_id:'+'}).then(()=>{if($('dRows')&&store('mj_page')===page)dRender(page)}).catch(()=>{});
    if(page==='invoices')api('webList',TOKEN,SHEETS.deliveries).then(()=>{if($('dRows')&&store('mj_page')===page)dRender(page)}).catch(e=>kabar('No. SJ Customer dan PO gagal dimuat: '+e.message));
if(page==='invoices')api('webInvoiceHarga',TOKEN,{invoice_id:'#'}).then(()=>{if($('dRows')&&store('mj_page')===page)dRender(page)}).catch(e=>kabar('No. Surat Jalan dan Subtotal gagal dimuat: '+(/(Invoice|Nota) tidak ditemukan/.test(e.message)?'perbarui Harga.gs lalu deploy versi baru.':e.message)))}
catch(e){$('content').innerHTML=`<div class="panel">Gagal mengambil data: ${esc(e.message)}</div>`}}
/* ===== Urutkan tabel dengan klik judul kolom ===== */
const URUT={};
const urutIkon=(d,tebal,pekat)=>'url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><path d="'+d+'" fill="none" stroke="white" stroke-opacity="'+pekat+'" stroke-width="'+tebal+'" stroke-linecap="round" stroke-linejoin="round"/></svg>').replace(/'/g,'%27')+'")';
(function(){const st=document.createElement('style');st.textContent=
 '#content th.urut{cursor:pointer;user-select:none}#content th.urut::after{content:"";display:inline-block;width:18px;height:18px;margin-left:6px;vertical-align:middle;border-radius:50%;background:'+urutIkon('M5 6l3-3 3 3M5 10l3 3 3-3',1.8,.75)+' center/14px no-repeat rgba(128,150,190,.3)}'+
 '#content th.urut[aria-sort="ascending"]::after{background:'+urutIkon('M8 13V3M4 7l4-4 4 4',2.2,1)+' center/13px no-repeat #3d74e8}'+
 '#content th.urut[aria-sort="descending"]::after{background:'+urutIkon('M8 3v10M4 9l4 4 4-4',2.2,1)+' center/13px no-repeat #3d74e8}';
 document.head.appendChild(st)})();
function urutNilai(v){const t=String(v??'').trim();if(!t||t==='-'||t==='…')return null;
  const tg=t.match(/^(\d{2})\/(\d{2})\/(\d{4})(.*)$/);if(tg)return tg[3]+'-'+tg[2]+'-'+tg[1]+tg[4];
  if(/^-?\s*(Rp\s*)?-?(\d{1,3}(\.\d{3})+|\d+)(,\d+)?(\s*(hari|%))?$/.test(t))return Number(t.replace(/[^0-9,-]/g,'').replace(',','.'));
  return t}
// Yang kosong selalu di bawah, baik urutan naik maupun turun.
function urutBanding(x,y,d){const a=urutNilai(x),b=urutNilai(y);if(a===null||b===null)return (a===null)-(b===null);
  return d*(typeof a==='number'&&typeof b==='number'?a-b:String(a).localeCompare(String(b),'id',{numeric:true}))}
function urutData(key,arr,ambil){const u=URUT[key];return u?[...arr].sort((x,y)=>urutBanding(ambil(x,u.i),ambil(y,u.i),u.d)):arr}
// Untuk tabel yang barisnya sudah ada di layar: pindahkan barisnya saja.
function urutDom(key,body,pilih){if(!body)return;const u=URUT[key],baris=[...body.querySelectorAll(pilih)];
  if(!u&&!baris.some(t=>t.dataset.asal))return;
  baris.forEach((t,i)=>{if(!t.dataset.asal)t.dataset.asal=i+1});
  const teks=t=>t.cells[u.i]?t.cells[u.i].textContent:'';
  const hasil=[...baris].sort((x,y)=>(u?urutBanding(teks(x),teks(y),u.d):0)||x.dataset.asal-y.dataset.asal);
  if(hasil.some((t,i)=>t!==baris[i]))hasil.forEach(t=>body.appendChild(t))}
function urutTanda(th,key){const u=URUT[key];th.setAttribute('aria-sort',u&&u.i===Number(th.dataset.u)?(u.d>0?'ascending':'descending'):'none')}
function urutPasang(key,ths,gambar){ths.forEach((th,i)=>{if(!th)return;th.classList.add('urut');th.dataset.u=i;th.dataset.uk=key;th.tabIndex=0;th.title='Klik untuk mengurutkan';urutTanda(th,key);
  const klik=()=>{const u=URUT[key];URUT[key]={i,d:u&&u.i===i?-u.d:1};document.querySelectorAll('th[data-uk="'+key+'"]').forEach(x=>urutTanda(x,key));gambar()};
  th.onclick=klik;th.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();klik()}}})}
function urutHapus(key){delete URUT[key];document.querySelectorAll('th[data-uk="'+key+'"]').forEach(x=>urutTanda(x,key))}
const judulTabel=body=>[...body.closest('table').querySelectorAll('thead tr:not(.cf) th')];

function dChange(page,keep){const s=DOCSTATE[page];if(!s)return;const col={},pas={};DOCS[page].cols.forEach(k=>{const e=$('df_'+k);if(e&&e.value.trim()){col[k]=e.value.trim().toLowerCase();if(e.dataset.pas===e.value)pas[k]=1}});
 s.f={col,pas,from:DOC_TG.tga||'',to:DOC_TG.tgz||'',noKey:DOCS[page].no};if(!keep)s.page=1;
 const w=$('dRows').closest('.tablewrap');if(w)w.style.minHeight=Object.keys(col).length||s.f.from||s.f.to?w.offsetHeight+'px':'';dRender(page)}
function dClearChip(){document.querySelectorAll('.dl-chips [data-k]').forEach(b=>b.classList.remove('on'))}
function dPeriod(page,k){const t=new Date(),iso=dISO(t);let from='',to='';
 if(k==='today'){from=to=iso}else if(k==='7d'){const d=new Date(t);d.setDate(d.getDate()-6);from=dISO(d)}else if(k==='month'){from=dISO(new Date(t.getFullYear(),t.getMonth(),1))}else if(k==='year'){from=t.getFullYear()+'-01-01'}
 $('df').value=from;$('dt').value=to;dClearChip();document.querySelectorAll('.dl-chips [data-k="'+k+'"]').forEach(b=>b.classList.add('on'));dChange(page)}
function dReset(page){urutHapus(page);rgTutup();document.querySelectorAll('#content [id^="df_"]').forEach(e=>{e.value=''});DOC_TG={tga:'',tgz:''};rgTampil();dChange(page)}
function dSize(page,v){pref('mj_size',v);DOCSTATE[page].size=Number(v);DOCSTATE[page].page=1;dRender(page)}
function dGo(page,n){DOCSTATE[page].page+=n;dRender(page)}
function dRow(r,page){const c=DOCS[page];
 const R=page==='invoices'?CACHE.get(kunci('webInvoiceHarga',{invoice_id:'#'}))?.v:null,info=R&&R[r.invoice_id];
 const ref=page==='invoices'?notaRef(r,R):null,cell=k=>ref&&(k==='sjpel'||k==='po')?esc(ref[k]||(ref.siap?'-':'…')):k==='sj'?(R?esc(info?.sj||'-'):'…'):k==='subtotal'?(R?(info&&info.subtotal?money(info.subtotal):'-'):'…'):k==='tanggal'?esc(pTgl(dDate(r))):k===c.no?`<span class="dl-no">${esc(r[k])}</span>`:k==='status'?dStatus(r.status):esc(r[k]||'');
 const ck=`<td class="ck"><input type="checkbox" class="nt-ck" data-id="${esc(r[c.id])}" aria-label="Pilih ${esc(r[c.no])}"${NOTA_PILIH.has(String(r[c.id]))?' checked':''} onchange="notaPilih(this.dataset.id,this.checked)"></td>`;
 return `<tr data-tgl="${esc(dDate(r))}">`+ck+c.cols.map(k=>`<td${k==='customer_name'?' class="dl-cust"':k==='sj'?' class="dl-sj"':''}>${cell(k)}</td>`).join('')+'</tr>'}
function dUrut(page){const c=DOCS[page],R=page==='invoices'?CACHE.get(kunci('webInvoiceHarga',{invoice_id:'#'}))?.v:null;
  return (r,i)=>{const k=c.cols[i-1],info=R&&R[r.invoice_id];if(k==='tanggal')return dDate(r);
    if(page==='invoices'&&(k==='sjpel'||k==='po'))return notaRef(r,R)[k];
    if(k==='sj')return info?info.sj:'';if(k==='subtotal')return info&&info.subtotal?String(Math.round(info.subtotal)):'';return r[k]}}
function dRender(page){const s=DOCSTATE[page],c=DOCS[page],n0=s.rows.length,rows=urutData(page,dFilter(s.rows,s.f),dUrut(page)),pages=Math.max(1,Math.ceil(rows.length/s.size));
 if(s.page>pages)s.page=pages;if(s.page<1)s.page=1;const st=(s.page-1)*s.size,part=rows.slice(st,st+s.size),f=x=>x.toLocaleString('id-ID');
 $('dRows').innerHTML=part.length?part.map(r=>dRow(r,page)).join(''):`<tr><td class="empty" colspan="${c.cols.length+1}">Tidak ada data yang cocok dengan filter.</td></tr>`;
 page==='invoices'?kartuNota():kartuSJ();
 {const ada=new Set(part.map(r=>String(r[c.id])));NOTA_PILIH.forEach(id=>{if(!ada.has(id))NOTA_PILIH.delete(id)});notaTombol()}
 siapkanCetak(c.type,part.map(r=>String(r[c.id])));
 $('dCount').textContent=`${f(n0)} data · ${f(rows.length)} sesuai filter`;
 $('dPager').innerHTML=`<span>Menampilkan ${rows.length?f(st+1):0}–${f(st+part.length)} dari ${f(rows.length)}</span><div>Baris <select onchange="dSize('${page}',this.value)">${[10,25,50,100].map(v=>`<option${v===s.size?' selected':''}>${v}</option>`).join('')}</select><button class="alt" ${s.page<=1?'disabled':''} onclick="dGo('${page}',-1)">‹ Sebelumnya</button><span>Hal. ${s.page} / ${pages}</span><button class="alt" ${s.page>=pages?'disabled':''} onclick="dGo('${page}',1)">Berikutnya ›</button></div>`}

/* ===== Centang baris Nota & tombol aksi di atas tabel ===== */
const NOTA_PILIH=new Set();let PILIH_HAL='invoices';
function aksiNota(page){NOTA_PILIH.clear();PILIH_HAL=page;const t=DOCS[page].type;
  return `<button class="dl-btn" id="nt_cetak" data-type="${t}" onclick="cetak(this)" disabled>Cetak</button><button class="dl-btn alt" id="nt_edit" data-type="${t}" onclick="notaEditPilih(this)" disabled>Edit</button>${page==='deliveries'?'<button class="dl-btn alt" id="nt_aktif" onclick="setDeliveryActive(this)" disabled>Nonaktifkan</button>':''}<button class="dl-btn danger" id="nt_hapus" onclick="notaHapus()" disabled>Hapus</button>`}
const notaBaris=()=>((DOCSTATE[PILIH_HAL]&&DOCSTATE[PILIH_HAL].rows)||[]).filter(r=>NOTA_PILIH.has(String(r[DOCS[PILIH_HAL].id])));
function notaTombol(){const c=$('nt_cetak');if(!c)return;const e=$('nt_edit'),h=$('nt_hapus'),t=$('nt_aktif'),cfg=DOCS[PILIH_HAL],p=notaBaris(),satu=p.length===1?p[0]:null;
  c.disabled=e.disabled=!satu;
  if(satu){const id=String(satu[cfg.id]);if(!id.startsWith('TMP-')&&!MENYIMPAN.has(id)&&!SIAP.has(kunciCetak(cfg.type,id)))mintaCetak(cfg.type,id).catch(()=>{})}h.disabled=!p.length;h.hidden=!(USER&&String(USER.role||'').toUpperCase()==='ADMIN');
  [c,e,t].forEach(b=>{if(!b)return;b.dataset.id=satu?satu[cfg.id]:'';b.dataset.no=satu?satu[cfg.no]:''});
  if(t){const st=satu?String(satu.status||'').toUpperCase().trim():'',non=st==='NONAKTIF';t.textContent=non?'Aktifkan':'Nonaktifkan';t.dataset.aktif=non?'1':'0';t.disabled=!(non||st==='DRAFT'||st==='FINAL_LEGACY')}
  const semua=document.querySelectorAll('#dRows .nt-ck'),n=NOTA_PILIH.size,a=$('nt_all');a.checked=!!n&&n===semua.length;a.indeterminate=n>0&&n<semua.length}
/* 4 kartu ringkasan: dihitung dari semua data, tidak ikut filter. */
function kartuSJ(){const k=$('sj_kartu');if(!k)return;
  const rows=(DOCSTATE.deliveries&&DOCSTATE.deliveries.rows)||[],bln=dISO(new Date()).slice(0,7),st=r=>String(r.status||'').toUpperCase().trim();
  const n=f=>rows.filter(f).length,f=x=>x.toLocaleString('id-ID');
  k.innerHTML=[['Total Surat Jalan',f(rows.length),'tercatat','truk',1],['Bulan Ini',f(n(r=>dDate(r).slice(0,7)===bln)),'bertanggal bulan ini','kalender'],['Draft',f(n(r=>st(r)==='DRAFT')),'belum diinvoice','draf'],['Sudah Diinvoice',f(n(r=>st(r)==='INVOICED')),'sudah masuk Nota','cek']]
  .map(kartuHtml).join('')}
const IKON_KARTU={truk:'<path d="M2 6h11v10H2zM13 10h4l4 3v3h-8"/><circle cx="6" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>',
  kalender:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  draf:'<path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"/>',cek:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  nota:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/>',uang:'<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="3"/>'};
// [judul, angka, keterangan, ikon, kartu utama]
const kartuHtml=x=>`<div class="kps-k${x[4]?' kps-total':''}"><div class="kps-i"><svg viewBox="0 0 24 24" aria-hidden="true">${IKON_KARTU[x[3]]}</svg></div><div class="kps-t"><small>${x[0]}</small><strong>${x[1]}</strong><span>${x[2]}</span></div></div>`;
function kartuNota(){const k=$('sj_kartu');if(!k)return;
  const rows=(DOCSTATE.invoices&&DOCSTATE.invoices.rows)||[],bln=dISO(new Date()).slice(0,7),R=CACHE.get(kunci('webInvoiceHarga',{invoice_id:'#'}))?.v,f=x=>x.toLocaleString('id-ID');
  // Dibulatkan per Nota (sama dengan Dashboard), baru dijumlahkan.
  const rp=a=>R?money(a.reduce((t,r)=>t+Math.round(Number(R[r.invoice_id]?.subtotal)||0),0)):'…';
  const ini=rows.filter(r=>dDate(r).slice(0,7)===bln);
  // Hitungannya sama dengan daftar di form Buat Nota.
  const sj=CACHE.get(kunci('webList',SHEETS.deliveries))?.v,ditagih=CACHE.get(kunci('webInvoiceHarga',{invoice_id:'+'}))?.v;
  k.innerHTML=[['Total Invoice / Nota',f(rows.length),'tercatat','nota'],['Jumlah Nota Bulan Ini',f(ini.length),'bertanggal bulan ini','kalender'],['Nilai Bulan Ini',rp(ini),'jumlah Nota bulan ini','uang',1],['Surat Jalan Belum Dinotakan',sj&&ditagih?f(susunSJ(sj,ditagih).length):'…','siap dibuatkan Nota','truk']]
  .map(kartuHtml).join('')}
function notaPilih(id,on){on?NOTA_PILIH.add(id):NOTA_PILIH.delete(id);notaTombol()}
function notaSemua(on){document.querySelectorAll('#dRows .nt-ck').forEach(x=>{x.checked=on;on?NOTA_PILIH.add(x.dataset.id):NOTA_PILIH.delete(x.dataset.id)});notaTombol()}
function notaEditPilih(btn){const r=notaBaris()[0];if(!r)return;const why=dCan(r,PILIH_HAL);if(why){alert(why);return}editDoc(btn)}
async function notaHapus(){const page=PILIH_HAL,cfg=DOCS[page],inv=page==='invoices',nama=inv?'Nota':'Surat Jalan',p=notaBaris(),boleh=p.filter(r=>!dCan(r,page));
  if(!boleh.length){if(p.length)alert(dCan(p[0],page));return}
  const lewat=p.length-boleh.length;
  if(!await konfirmasi('Hapus '+boleh.length+' '+nama+': '+boleh.map(r=>r[cfg.no]).join(', ')+'?\n\n'+(inv?'Surat Jalan di dalamnya akan kembali berstatus DRAFT.\n':'Rincian barangnya ikut terhapus.\n')+(lewat?lewat+' '+nama+' terkunci dilewati.\n':'')+'Tindakan ini tidak dapat dibatalkan.'))return;
  NOTA_PILIH.clear();notaTombol();
  for(const r of boleh)await deleteDoc({dataset:{type:cfg.type,id:String(r[cfg.id]),no:String(r[cfg.no])}},true)}

/* ===== Edit & Hapus Surat Jalan / Nota ===== */
let EDITDOC=null;
function dCan(r,page){const st=String(r.status||'').toUpperCase().trim();
 if(MENYIMPAN.has(String(r.invoice_id||r.delivery_id||'')))return 'Masih disimpan. Tunggu sebentar.';
 if(page==='deliveries'&&st==='NONAKTIF')return 'Surat Jalan nonaktif. Klik Aktifkan dulu bila ingin mengubah atau menghapusnya.';
 if(String(r.source_system||'').toUpperCase()!=='WEB')return 'Dokumen arsip (data lama) tidak dapat diubah dari web.';
 if(page==='deliveries'&&st!=='DRAFT')return 'Surat Jalan sudah masuk Nota. Hapus Nota-nya dulu untuk mengubahnya.';
 if(page==='invoices'&&st!=='OPEN')return 'Nota sudah ada pembayaran, tidak dapat diubah.';
 return ''}
/* Rincian barang Surat Jalan yang masih bisa diedit diambil di latar belakang. */
let SJ_ITEM={};
function muatSJ(rows){const ids=(rows||[]).filter(r=>!dCan(r,'deliveries')&&!SJ_ITEM[r.delivery_id]).map(r=>String(r.delivery_id)).slice(0,200);if(!ids.length)return;
  api('webInvoiceHarga',TOKEN,{invoice_id:'@',delivery_ids:ids}).then(m=>ids.forEach(id=>{if(!m||!m[id])return;SJ_ITEM[id]=m[id].items||[];const r=rows.find(x=>String(x.delivery_id)===id);if(r&&m[id].keterangan!==undefined)r.keterangan=m[id].keterangan})).catch(()=>{})}
function sidikSJ(doc){const h=doc.header;return JSON.stringify([['delivery_no','customer_id','driver_id','customer_po','sj_customer','wilayah','keterangan'].map(k=>String(h[k]||'')),String(h.tanggal||'').slice(0,10),
  doc.items.map(i=>[String(i.delivery_detail_id),String(i.uraian||''),String(i.ukuran||''),Number(i.qty||0),String(i.satuan||''),Number(i.harga_satuan||0),String(i.keterangan||'')])])}
// Form tampil dari data yang sudah ada; Simpan aktif setelah dicocokkan dengan server.
async function editSJ(row){
  const id=String(row.delivery_id),items=SJ_ITEM[id],tampil=doc=>{EDITDOC=doc;deliveryEdit(doc)};
  tampil({header:row,items:items||[]});
  const wadah=$('items'),simpan=$('saveDelivery'),tambah=document.querySelector('#content button[onclick="addItem()"]');
  simpan.disabled=true;
  if(!items){tambah.disabled=true;wadah.innerHTML='<div class="muted" style="padding:10px 0">Mengambil rincian barang...</div>'}
  try{
    const doc=await api('webGetDocument',TOKEN,'SURAT_JALAN',id);
    if($('items')!==wadah)return; // form sudah ditutup
    SJ_ITEM[id]=doc.items;EDITDOC=doc;
    const sama=sidikSJ({header:row,items:items||doc.items})===sidikSJ(doc);
    if(!sama){tampil(doc);if(items)kabar('Data Surat Jalan diperbarui dari server. Periksa lagi sebelum menyimpan.',null,8000);return}
    if(!items){wadah.innerHTML='';doc.items.forEach(addEditRow);tambah.disabled=false}
    simpan.disabled=false;
  }catch(e){if($('items')===wadah)kabar('Gagal mengambil data Surat Jalan: '+e.message+' ',()=>editSJ(row))}
}
async function editDoc(btn){const d=btn.dataset;
if(d.type==='SURAT_JALAN'){const row=DOCSTATE.deliveries&&DOCSTATE.deliveries.rows.find(r=>String(r.delivery_id)===d.id);if(row){editSJ(row);window.scrollTo(0,0);return}}
if(d.type==='INVOICE'){if(MENYIMPAN.has(d.id)){alert('Perubahan Nota ini masih disimpan. Tunggu sebentar.');return}const row=DOCSTATE.invoices&&DOCSTATE.invoices.rows.find(r=>String(r.invoice_id)===d.id);if(row){invoiceEdit({header:row});window.scrollTo(0,0);return}}
btn.disabled=true;btn.textContent='Membuka...';try{const doc=await api('webGetDocument',TOKEN,d.type,d.id);EDITDOC=doc;d.type==='INVOICE'?invoiceEdit(doc):deliveryEdit(doc)}catch(e){alert(e.message);btn.disabled=false;btn.textContent='Edit'}}
function addEditRow(i={}){$('items').insertAdjacentHTML('beforeend',`<div class="itemrow" data-id="${esc(i.delivery_detail_id||'')}" data-harga="${Number(i.harga_satuan||0)}"><input class="i_desc" placeholder="Uraian barang" value="${esc(i.uraian||'')}"><input class="i_size" placeholder="Ukuran" value="${esc(i.ukuran||'')}"><input class="i_qty" type="text" inputmode="decimal" data-angka placeholder="Qty" value="${angkaTeks(i.qty||'')}"><input class="i_unit" placeholder="Satuan" value="${esc(i.satuan||'')}"><input class="i_ket" placeholder="Keterangan" value="${esc(i.keterangan||'')}"><button class="danger" onclick="this.parentElement.remove()">×</button></div>`)}
function deliveryEdit(doc){const h=doc.header;deliveryForm();
 document.querySelector('#content .head h1').textContent='Edit Surat Jalan';
 document.querySelector('#content .head p').textContent='Ubah data lalu simpan. Nomor '+h.delivery_no+'.';
 const cu=$('d_customer'),dr=$('d_driver');
 if(h.customer_id&&![...cu.options].some(o=>o.value===h.customer_id))cu.insertAdjacentHTML('beforeend',`<option value="${esc(h.customer_id)}">${esc(h.customer_name)}</option>`);
 if(h.driver_id&&![...dr.options].some(o=>o.value===h.driver_id))dr.insertAdjacentHTML('beforeend',`<option value="${esc(h.driver_id)}">${esc(h.driver_name)}</option>`);
 $('d_no').value=h.delivery_no;$('d_date').value=String(h.tanggal).slice(0,10);cu.value=h.customer_id||'';dr.value=h.driver_id||'';
 $('d_po').value=h.customer_po||'';$('d_sj').value=h.sj_customer||'';$('d_region').value=h.wilayah||'';$('d_note').value=h.keterangan||'';
 $('items').innerHTML='';(doc.items||[]).forEach(addEditRow);
 const add=document.querySelector('#content button[onclick="addItem()"]');if(add)add.onclick=()=>addEditRow();
 const b=$('saveDelivery');b.textContent='Simpan Perubahan';b.onclick=()=>saveDeliveryEdit(h.delivery_id)}
async function saveDeliveryEdit(id){const h=EDITDOC.header;
 const customer=(BOOT.customers||[]).find(x=>x.customer_id===$('d_customer').value)||($('d_customer').value&&$('d_customer').value===h.customer_id?{customer_id:h.customer_id,nama:h.customer_name}:null);
 const driver=(BOOT.drivers||[]).find(x=>x.driver_id===$('d_driver').value)||($('d_driver').value&&$('d_driver').value===h.driver_id?{driver_id:h.driver_id,nama_sopir:h.driver_name}:null);
 const items=[...document.querySelectorAll('#items .itemrow')].map(r=>({delivery_detail_id:r.dataset.id||'',uraian:r.querySelector('.i_desc').value.trim(),qty:angka(r.querySelector('.i_qty').value),satuan:r.querySelector('.i_unit').value,ukuran:r.querySelector('.i_size').value,keterangan:r.querySelector('.i_ket').value.trim(),harga_satuan:Number(r.dataset.harga||0)}));
 if(!$('d_date').value||!customer||!items.length||items.some(x=>!x.uraian||!(x.qty>0))){$('formMsg').textContent='Lengkapi tanggal, customer, uraian barang, dan jumlah yang valid.';return}
 const data={delivery_no:numberValue('d_no'),tanggal:$('d_date').value,customer_id:customer.customer_id,customer_name:customer.nama,customer_po:$('d_po').value,sj_customer:$('d_sj').value,driver_id:driver?driver.driver_id:'',driver_name:driver?driver.nama_sopir:'',wilayah:$('d_region').value,keterangan:$('d_note').value.trim(),items};
 const campur={tanggal:data.tanggal,customer_id:data.customer_id,customer_name:data.customer_name,customer_po:data.customer_po,sj_customer:data.sj_customer,driver_id:data.driver_id,driver_name:data.driver_name,wilayah:data.wilayah,keterangan:data.keterangan};
 delete SJ_ITEM[id];
 simpanCepat({sheet:'Delivery_Header',page:'deliveries',idf:'delivery_id',pend:String(id),nama:'perubahan Surat Jalan '+(data.delivery_no||h.delivery_no),
  ubah:rows=>dSort(rows.map(r=>String(r.delivery_id)===String(id)?Object.assign(r,campur,data.delivery_no?{delivery_no:data.delivery_no}:{}):r)),
  kirim:t=>send('webUpdateDelivery',t,id,data),
  buka:()=>{const doc={header:Object.assign({},h,campur,{delivery_no:data.delivery_no||h.delivery_no}),items:data.items};EDITDOC=doc;deliveryEdit(doc)}})}
function invoiceEdit(doc){const h=doc.header,v=x=>esc(x||'');
 $('content').innerHTML=header('Edit Nota','Nomor '+esc(h.invoice_no)+' · '+esc(h.customer_name))+`<div class="panel"><div class="fm-kop"><b>Data nota</b><span>Ubah tanggal, wilayah, atau harga barang</span></div><div class="ivgrid">
<div class="field"><label>Nomor Nota</label><input id="iv_no" value="${v(h.invoice_no)}"></div>
<div class="field"><label>Tanggal Nota *</label><input type="date" id="iv_date" value="${esc(String(h.tanggal).slice(0,10))}"></div>
<div class="field wide"><label>Customer</label><input value="${v(h.customer_name)}" disabled></div>
<div class="field"><label>Wilayah</label><input id="iv_region" value="${v(h.wilayah)}"></div>
<input type="hidden" id="iv_po" value="${v(h.customer_po)}"><input type="hidden" id="iv_sj" value="${v(h.sj_customer)}"><input type="hidden" id="iv_type" value="${v(h.jenis)}"></div>
<div class="note">Surat Jalan di Nota ini: <b id="iv_sjlist">${esc((doc.sj_list||[]).join(', ')||'...')}</b>. Untuk mengganti Surat Jalan, hapus Nota ini lalu buat ulang.</div><div id="iv_tglinfo" class="note hidden"></div>
<div class="panel"><b>Harga barang</b><div id="iv_items" class="muted">Mengambil rincian barang...</div></div>
<div class="actions"><button class="alt" onclick="listPage('invoices')">Batal</button><button id="saveInvoiceEdit" onclick="saveInvoiceEdit('${esc(h.invoice_id)}')">Simpan Perubahan</button></div><div id="iv_msg"></div></div>`;EDIT_NOTA=h;muatHargaEdit(h.invoice_id)}
let EDIT_NOTA=null;
async function tanggalDariSJ(items){
  const el=$('iv_date'),h=EDIT_NOTA;if(!el||el.dataset.sj||!h||h.pulih||!items.length)return;
  el.dataset.sj='1';const awal=el.value,nomor=new Set(items.map(i=>String(i.sj)));
  const semua=await api('webList',TOKEN,'Delivery_Header').catch(()=>[]);
  if(!el.isConnected||el.value!==awal)return; // jangan menimpa tanggal yang sudah diubah user
  const milik=semua.filter(d=>h.customer_id?String(d.customer_id)===String(h.customer_id):d.customer_name===h.customer_name);
  // Nomor SJ bisa berulang antar tahun: ambil yang tanggalnya paling dekat dengan Nota.
  const jarak=d=>Math.abs(new Date(String(d.tanggal).slice(0,10))-new Date(awal));
  const sj=[...nomor].map(n=>milik.filter(d=>String(d.delivery_no)===n).sort((a,b)=>jarak(a)-jarak(b))[0]).filter(Boolean);
  const tgl=tglTerbaru(sj);if(!tgl||tgl===awal)return;
  el.value=tgl;hitungInvoice();
  const info=$('iv_tglinfo');info.textContent='Tanggal Nota disesuaikan dengan tanggal Surat Jalan: '+pTgl(awal)+' menjadi '+pTgl(tgl)+'. Klik "Simpan Perubahan" untuk menyimpannya.';info.classList.remove('hidden');
}
let EDIT_HARGA=null;
function tampilHarga(id,items){
  $('iv_items').innerHTML=`<div class="tablewrap" style="margin-top:12px"><table class="ivhrg"><thead><tr><th>No. SJ</th><th>Uraian</th><th>Qty</th><th>Harga satuan</th><th>Jumlah</th></tr></thead><tbody>${items.map(i=>{const qty=Number(i.qty||0),harga=Number(i.harga_satuan||0)||(qty?Number(i.jumlah||0)/qty:0);return `<tr><td>${esc(i.sj)}</td><td>${esc(i.uraian)} ${esc(i.ukuran)}</td><td>${qty.toLocaleString('id-ID')} ${esc(i.satuan)}</td><td><input class="iv_price allocinput" type="text" inputmode="decimal" data-angka aria-label="Harga satuan ${esc(i.uraian)}" data-id="${esc(i.delivery_detail_id)}" data-qty="${qty}" value="${angkaTeks(harga)}" oninput="hitungInvoice()"></td><td class="iv_sum"></td></tr>`}).join('')}</tbody><tfoot id="iv_total"></tfoot></table></div>`;
  $('iv_sjlist').textContent=[...new Set(items.map(i=>i.sj))].join(', ')||'-';
  IV_PRICE={};hitungInvoice();EDIT_HARGA={id,awal:JSON.stringify(bacaHarga())};
  tanggalDariSJ(items);
  if(DRAFT[id]){document.querySelectorAll('.iv_price').forEach(el=>{const p=DRAFT[id].find(x=>x.delivery_detail_id===el.dataset.id);if(p)el.value=angkaTeks(p.harga_satuan)});hitungInvoice()}}
async function muatHargaEdit(id){EDIT_HARGA=null;const box=$('iv_items');
  const semua=CACHE.get(JSON.stringify(['webInvoiceHarga',[TOKEN,{invoice_id:'*'}]]));
  if(semua&&semua.v&&semua.v[id]&&semua.v[id].length)tampilHarga(id,semua.v[id]);
  // Cocokkan dengan data terbaru, tanpa menimpa angka yang sedang diketik.
  try{const items=await api('webInvoiceHarga',TOKEN,{invoice_id:id});
    if(box.isConnected&&(!EDIT_HARGA||JSON.stringify(bacaHarga())===EDIT_HARGA.awal&&!box.contains(document.activeElement)))tampilHarga(id,items)}
  catch(e){if(box.isConnected&&!EDIT_HARGA)box.textContent=/Tanggal dan nama (pelanggan|customer)/.test(e.message)?'Server masih memakai Harga.gs lama. Perbarui file itu, lalu deploy versi baru.':'Gagal mengambil rincian: '+e.message}}
function bacaHarga(){return [...document.querySelectorAll('.iv_price')].map(x=>({delivery_detail_id:x.dataset.id,harga_satuan:x.value===''?null:angka(x.value)}))}
/* Simpan di latar belakang: layar langsung kembali ke daftar. */
const MENYIMPAN=new Set(),DRAFT={};
window.addEventListener('beforeunload',e=>{if(MENYIMPAN.size){e.preventDefault();e.returnValue=''}});
/* Notifikasi: proses = ikon berputar + garis mengisi; berhasil = centang biru; gagal = merah. */
(function(){const st=document.createElement('style');st.textContent=`
#kabar{display:flex;align-items:center;gap:12px;overflow:hidden;min-width:min(300px,calc(100% - 32px));padding:14px 18px}
#kabar .kb-ikon{flex:none;width:22px;height:22px;box-sizing:border-box;display:grid;place-items:center;border-radius:50%;font-weight:700;font-size:13px}
#kabar .kb-teks{flex:1;line-height:1.45}#kabar button{flex:none}
#kabar.k-proses .kb-ikon{border:3px solid #ffffff33;border-top-color:#7fb0ff;animation:kbPutar .8s linear infinite}
#kabar.k-berhasil .kb-ikon{background:var(--blue);animation:kbMuncul .3s ease-out}
#kabar.k-gagal{background:#8f2733}#kabar.k-gagal .kb-ikon{background:#fff;color:#8f2733}
#kabar.k-info .kb-ikon{display:none}
#kabar .kb-garis{position:absolute;left:0;bottom:0;height:4px;width:0}
#kabar.k-proses .kb-garis{background:#7fb0ff;animation:kbIsi 9s cubic-bezier(.1,.7,.3,1) forwards}
#kabar.k-berhasil .kb-garis{background:#7fb0ff;width:100%;animation:kbTuntas .35s ease-out}
@keyframes kbPutar{to{transform:rotate(360deg)}}@keyframes kbMuncul{from{transform:scale(.3)}}
@keyframes kbIsi{from{width:0}to{width:92%}}@keyframes kbTuntas{from{width:60%}}`;document.head.appendChild(st)})();
const kbJenis=t=>/gagal|^Berhenti|berhenti sebelum/i.test(t)?'gagal':/^(Menyimpan|Menghapus|Membuat backup|Mencoba mengirim)|(Menyimpan|Menghapus)\.\.\./.test(t)?'proses':
  /tersimpan|terhapus|terkirim|berhasil|selesai\.|dihapus|diaktifkan|dinonaktifkan|ditandai lunas/i.test(t)?'berhasil':'info';
// Kalimat notifikasi dibuat pendek. Pesan gagal tetap menyebut sebabnya.
function kbRingkas(t,jenis){
  const hapus=/Menghapus|menghapus|dihapus|terhapus/.test(t);
  if(jenis==='gagal')return t.replace(/^GAGAL (menyimpan|menghapus)[^:]*:/i,'Gagal $1:');
  if(jenis==='proses'){const x=t.replace(' jangan tutup halaman ini.','');return x.length<=32?x:hapus?'Menghapus...':'Menyimpan...'}
  if(jenis!=='berhasil')return t;
  const m=t.match(/^(\d+) customer dihapus\. (\d+) tidak dihapus/);
  if(m)return m[1]+' dihapus, '+m[2]+' tidak bisa (ada transaksi).';
  return t.length<=32?t:hapus?'Berhasil dihapus.':/dinonaktifkan/.test(t)?'Berhasil dinonaktifkan.':/diaktifkan/.test(t)?'Berhasil diaktifkan.':'Berhasil disimpan.'}
// Bunyi setelah simpan/hapus: dibuat langsung oleh browser, tanpa file suara.
let KB_AUDIO=null,KB_BUNYI_T=0;
// Browser hanya mengizinkan suara setelah pengguna pernah mengklik atau mengetik.
function kbSiapSuara(){try{KB_AUDIO=KB_AUDIO||new (window.AudioContext||window.webkitAudioContext)();if(KB_AUDIO.state!=='running')KB_AUDIO.resume().catch(()=>{})}catch(e){}}
['pointerdown','keydown'].forEach(n=>addEventListener(n,kbSiapSuara,true));
function kbBunyi(jenis){const a=KB_AUDIO;if(!a||a.state!=='running'||Date.now()-KB_BUNYI_T<600)return;KB_BUNYI_T=Date.now();
  // berhasil: "ting-ting" naik. gagal: empat nada turun ("game over"). [frekuensi, mulai, lama]
  try{const ok=jenis==='berhasil';(ok?[[880,0,.18],[1318.5,.11,.35]]:[[523,0,.13],[392,.14,.13],[330,.28,.13],[262,.42,.45]]).forEach(([f,mulai,lama])=>{const o=a.createOscillator(),g=a.createGain(),t=a.currentTime+mulai;
    o.type=ok?'sine':'square';o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(ok?.25:.1,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+lama);
    o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+lama+.02)})}catch(e){}}
function kabar(teks,aksi,ms){let el=$('kabar');if(!el){el=document.createElement('div');el.id='kabar';el.setAttribute('role','status');document.body.appendChild(el)}
  clearTimeout(el.timer);const jenis=kbJenis(teks);teks=kbRingkas(teks,jenis);
  if(jenis==='berhasil'||jenis==='gagal')kbBunyi(jenis);
  // Saat prosesnya masih berjalan (mis. "2 dari 5"), hanya teksnya diganti supaya garis tidak mengulang dari awal.
  if(jenis==='proses'&&el.classList.contains('k-proses')&&!el.classList.contains('hidden'))el.querySelector('.kb-teks').textContent=teks;
  else{el.className='noprint k-'+jenis;
    el.innerHTML='<span class="kb-ikon" aria-hidden="true">'+(jenis==='berhasil'?'✓':jenis==='gagal'?'!':'')+'</span><span class="kb-teks"></span><i class="kb-garis" aria-hidden="true"></i>';
    el.querySelector('.kb-teks').textContent=teks}
  if(aksi){const b=document.createElement('button');b.textContent='Buka lagi';b.onclick=()=>{el.classList.add('hidden');aksi()};el.appendChild(b)}
  else if(jenis==='proses')el.timer=setTimeout(()=>el.classList.add('hidden'),120000);
  else if(!MENYIMPAN.size)el.timer=setTimeout(()=>el.classList.add('hidden'),ms||3000)}
const kunci=(fn,arg)=>JSON.stringify([fn,[TOKEN,arg]]);
function isiCache(key,v){CACHE.set(key,{t:Date.now(),v,p:Promise.resolve(v)})}
// Data lain tetap bisa ditampilkan, tetapi diambil ulang saat dibuka.
function tandaiLama(){GEN++;CACHE.forEach((c,k)=>{if(c.v===undefined)CACHE.delete(k);else{c.t=0;c.p=Promise.resolve(c.v)}})}
function saveInvoiceEdit(id){
  if(!$('iv_date').value){$('iv_msg').textContent='Tanggal wajib diisi.';return}
  const data={invoice_no:$('iv_no').value.trim(),tanggal:$('iv_date').value,customer_po:$('iv_po').value,sj_customer:$('iv_sj').value,jenis:$('iv_type').value,wilayah:$('iv_region').value};
  let prices=null;
  if(EDIT_HARGA&&EDIT_HARGA.id===id){const p=bacaHarga();if(p.some(x=>x.harga_satuan===null||x.harga_satuan<0)){$('iv_msg').textContent='Isi harga setiap baris.';return}if(JSON.stringify(p)!==EDIT_HARGA.awal)prices=p}
  const lama=DOCSTATE.invoices?DOCSTATE.invoices.rows:[],asal=lama.find(r=>String(r.invoice_id)===String(id));
  const baru=lama.map(r=>r===asal?Object.assign({},r,data,{invoice_no:data.invoice_no||r.invoice_no}):r);
  const token=TOKEN;MENYIMPAN.add(String(id));delete DRAFT[id];
  GEN++;isiCache(kunci('webList',SHEETS.invoices),baru);
  listPage('invoices');kabar('Menyimpan perubahan... jangan tutup halaman ini.');
  (async()=>{
    try{
      if(prices)await send('webInvoiceHarga',token,{invoice_id:id,prices});
      await send('webUpdateInvoice',token,id,data);
      MENYIMPAN.delete(String(id));if(token!==TOKEN)return;
      const semua=CACHE.get(kunci('webInvoiceHarga',{invoice_id:'*'}));
      if(prices&&semua&&semua.v&&semua.v[id])semua.v[id].forEach(i=>{const p=prices.find(x=>x.delivery_detail_id===String(i.delivery_detail_id));if(p){i.harga_satuan=p.harga_satuan;i.jumlah=p.harga_satuan*Number(i.qty||0)}});
      tandaiLama();siapkanData();kabar('Perubahan tersimpan.');
    }catch(e){
      MENYIMPAN.delete(String(id));if(token!==TOKEN)return;
      tandaiLama();if(asal)isiCache(kunci('webList',SHEETS.invoices),lama);
      DRAFT[id]=prices;if(store('mj_page')==='invoices'&&$('dRows'))listPage('invoices');
      kabar('GAGAL menyimpan Nota '+(data.invoice_no||'')+': '+e.message+' ',()=>invoiceEdit({header:Object.assign({},asal,data,{invoice_id:id,pulih:true})}));
    }
  })();
}
async function setDeliveryActive(btn){const d=btn.dataset,aktif=d.aktif==='1',id=String(d.id);
 if(MENYIMPAN.has(id))return;
 if(!await konfirmasi((aktif?'Aktifkan kembali Surat Jalan ':'Nonaktifkan Surat Jalan ')+d.no+'?\n\n'+(aktif?'Surat Jalan akan muncul lagi di daftar pembuatan Nota.':'Surat Jalan tidak akan muncul di daftar pembuatan Nota. Datanya tetap tersimpan di menu Surat Jalan sebagai riwayat, dan bisa diaktifkan kembali.')))return;
 if(MENYIMPAN.has(id))return;
 // Tampilan diperbarui lebih dulu; penyimpanan ke server berjalan di latar belakang.
 const key=kunci('webList',SHEETS.deliveries),token=TOKEN,diIv=d.ctx==='iv'&&!!$('iv_delivery_list'),nama='Surat Jalan '+d.no;
 const lama=(DOCSTATE.deliveries&&DOCSTATE.deliveries.rows)||(CACHE.get(key)&&CACHE.get(key).v)||null;
 MENYIMPAN.add(id);
 if(lama){
  const baru=lama.map(r=>String(r.delivery_id)!==id?r:Object.assign({},r,{status:aktif?(String(r.source_system||'').toUpperCase()==='WEB'?'DRAFT':'FINAL_LEGACY'):'NONAKTIF'}));
  isiCache(key,baru);if(DOCSTATE.deliveries){DOCSTATE.deliveries.rows=baru;if(!diIv&&$('dRows'))dRender('deliveries')}
 }
 if(diIv){ // di form Nota: buang barisnya tanpa mereset pilihan lain
  INVOICE_DELIVERIES=INVOICE_DELIVERIES.filter(x=>String(x.delivery_id)!==id);
  const tr=btn.closest('tr'),cb=tr&&tr.querySelector('.iv_check'),terpilih=!!(cb&&cb.checked);
  if(tr)tr.remove();
  if(!INVOICE_DELIVERIES.length)$('iv_delivery_list').innerHTML='<div class="empty">Tidak ada Surat Jalan yang belum punya Nota.</div>';
  if(terpilih)updateInvoiceSelection();
 }
 kabar('Menyimpan status '+nama+'...');
 send('webSetDeliveryActive',token,id,aktif).then(()=>{
  MENYIMPAN.delete(id);if(token!==TOKEN)return;
  tandaiLama();siapkanData();kabar(nama+(aktif?' diaktifkan kembali.':' dinonaktifkan.'));
 }).catch(e=>{
  MENYIMPAN.delete(id);if(token!==TOKEN)return;
  if(lama){isiCache(key,lama);if(DOCSTATE.deliveries)DOCSTATE.deliveries.rows=lama}
  tandaiLama();
  if(diIv&&$('iv_delivery_list'))loadInvoiceDeliveries();
  else if(store('mj_page')==='deliveries'&&$('dRows')&&DOCSTATE.deliveries)dRender('deliveries');
  kabar('GAGAL mengubah status '+nama+': '+e.message+' Tampilan dikembalikan.',null,10000);
 });
}
async function deleteDoc(btn,yakin){const d=btn.dataset,inv=d.type==='INVOICE';
 if(!yakin&&!await konfirmasi((inv?'Hapus Nota ':'Hapus Surat Jalan ')+d.no+'?\n\n'+(inv?'Surat Jalan di dalamnya akan kembali berstatus DRAFT.\n':'Rincian barangnya ikut terhapus.\n')+'Tindakan ini tidak dapat dibatalkan.'))return;
 if(MENYIMPAN.has(String(d.id)))return;
 const page=inv?'invoices':'deliveries',idf=inv?'invoice_id':'delivery_id',key=kunci('webList',SHEETS[page]),token=TOKEN;
 const lama=(DOCSTATE[page]&&DOCSTATE[page].rows)||(CACHE.get(key)&&CACHE.get(key).v)||null,nama=(inv?'Nota ':'Surat Jalan ')+d.no;
 MENYIMPAN.add(String(d.id));tandaiLama();
 if(lama){const baru=lama.filter(r=>String(r[idf])!==String(d.id));isiCache(key,baru);if(DOCSTATE[page]){DOCSTATE[page].rows=baru;if($('dRows'))dRender(page)}}
 kabar(nama+' dihapus. Menyimpan... jangan tutup halaman ini.');
 return send('webDeleteDocument',token,d.type,d.id).then(r=>{
  MENYIMPAN.delete(String(d.id));if(token!==TOKEN)return;
  tandaiLama();siapkanData();kabar(nama+' berhasil dihapus.');
 }).catch(e=>{
  MENYIMPAN.delete(String(d.id));if(token!==TOKEN)return;
  tandaiLama();const asal=lama&&lama.find(x=>String(x[idf])===String(d.id));
  if(asal){const kini=(DOCSTATE[page]&&DOCSTATE[page].rows)||(CACHE.get(key)&&CACHE.get(key).v)||[],pulih=dSort(kini.concat(asal));isiCache(key,pulih);if(DOCSTATE[page])DOCSTATE[page].rows=pulih}
  if(store('mj_page')===page&&$('dRows')&&DOCSTATE[page])dRender(page);
  kabar('GAGAL menghapus '+nama+': '+e.message);
 })}

/* ===== Pengaturan ===== */
const SET_MENU=[
['co','coPanel','Perusahaan','Data perusahaan','Dipakai pada cetakan Surat Jalan dan Nota. Kolom kosong memakai data bawaan.','<path d="M4 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16M16 9h2a2 2 0 0 1 2 2v10M2 21h20M8 7h4M8 11h4M8 15h4"/>'],
['ct','ctPanel','Cetakan','Pengaturan cetakan','Atur penanda tangan dan catatan yang tampil pada cetakan.','<path d="M7 9V3h10v6M7 18H5a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M7 14h10v7H7z"/>'],
['no','noPanel','Nomor Dokumen','Nomor awal dokumen','Menampilkan nomor terakhir yang sudah dipakai. Ubah hanya bila ada nomor yang ingin dilompati; nomor tidak bisa dimundurkan.','<path d="M9 3 7 21M17 3l-2 18M4 8.5h17M3 15.5h17"/>'],
['ppn','ppnPanel','Tarif PPN','Tarif PPN','Berlaku menurut tanggal Nota. Nota yang sudah ada tidak berubah.','<path d="M19 5 5 19"/><circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/>'],
['bk','bkPanel','Backup Data','Backup data','Salinan data untuk berjaga-jaga bila ada data yang hilang atau salah ubah.','<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>'],
['user','userPanel','Kelola User','Kelola user','Tambah user, atur peran, dan nonaktifkan akun.','<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.3-5.5 6.5-5.5s5.7 1.9 6.5 5.5M16 5a3.5 3.5 0 0 1 0 6.5M18 15c1.9.7 3 2.4 3.5 5"/>'],
['log','logPanel','Riwayat Aktivitas','Riwayat aktivitas','Siapa mengubah, menghapus, atau membatalkan data. Menampilkan 500 aktivitas terakhir.','<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'],
['pw','pwPanel','Password','Ubah password','Gunakan minimal 8 karakter dan jangan dibagikan ke orang lain.','<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/>'],
['ins','insPanel','Install Aplikasi','Install aplikasi','Pasang aplikasi di perangkat ini agar bisa dibuka langsung dari layar utama atau desktop.','<path d="M12 3v12m0 0-4-4m4 4 4-4M4 17v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/>']];
/* --- Install aplikasi (PWA) --- */
let INS_EVT=window.MJ_INS||null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();INS_EVT=e;insSegar()});
window.addEventListener('appinstalled',()=>{INS_EVT=null;insSegar()});
const insTerpasang=()=>{try{return matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: window-controls-overlay)').matches||navigator.standalone===true}catch(e){return false}};
function insHtml(){
  const ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  if(insTerpasang())return '<p>Aplikasi sudah terpasang dan sedang dibuka sebagai aplikasi di perangkat ini.</p>';
  if(INS_EVT)return '<p>Klik tombol di bawah untuk memasang aplikasi di perangkat ini.</p><button onclick="insPasang(this)">Install aplikasi</button>';
  if(ios)return '<p>Di iPhone/iPad, pasang lewat Safari:</p><ol><li>Buka aplikasi ini di <b>Safari</b>.</li><li>Ketuk tombol <b>Bagikan</b> (kotak dengan panah ke atas).</li><li>Pilih <b>Tambah ke Layar Utama</b>, lalu ketuk <b>Tambah</b>.</li></ol>';
  return '<p>Klik tombol di bawah untuk memasang aplikasi di perangkat ini.</p><button onclick="insPasang(this)">Install aplikasi</button><div id="insBantu" class="hidden" role="status"><p>Browser ini belum mengizinkan pemasangan lewat tombol. Pasang secara manual:</p><ol><li><b>Chrome/Edge di komputer:</b> klik ikon install di kanan kolom alamat, atau menu ⋮ → <b>Install</b>.</li><li><b>Chrome di Android:</b> menu ⋮ → <b>Instal aplikasi</b> atau <b>Tambahkan ke layar utama</b>.</li></ol><p class="muted">Jika aplikasi sudah pernah dipasang, buka lewat ikon aplikasinya. Install hanya bisa lewat alamat https.</p></div>';
}
function insSegar(){const el=$('insPanel');if(el)el.innerHTML=insHtml()}
async function insPasang(btn){if(!INS_EVT){const el=$('insBantu');if(el)el.classList.remove('hidden');return}btn.disabled=true;try{INS_EVT.prompt();await INS_EVT.userChoice}catch(e){}INS_EVT=null;insSegar()}
let SET_TAB='co';
const setIkon=p=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
function setBuka(k){SET_TAB=k;document.querySelectorAll('.set-menu button').forEach(b=>{const on=b.dataset.k===k;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});document.querySelectorAll('.set-sec').forEach(s=>s.classList.toggle('hidden',s.dataset.k!==k));if(k==='log')loadRiwayat()}
function settings(){
const admin=USER.role==='ADMIN',menu=SET_MENU.filter(m=>admin||m[0]==='pw'||m[0]==='ins');
const pw=`<div class="formgrid">${setField('pw_old','Password lama','password').replace('class="field"','class="field full"')}${setField('pw_new','Password baru (minimal 8 karakter)','password')}${setField('pw_new2','Ulangi password baru','password')}</div>`+tombolKanan('pwMsg','<button onclick="changePassword(this)">Simpan password</button>');
$('content').innerHTML=`<div class="set"><div class="set-hero"><div><h1>Pengaturan</h1><p>${admin?'Data perusahaan, dokumen, dan akun.':'Kelola akun Anda.'}</p></div></div>
<div class="set-grid"><nav class="set-menu" aria-label="Bagian pengaturan">${menu.map(m=>`<button data-k="${m[0]}" onclick="setBuka('${m[0]}')"><i>${setIkon(m[5])}</i><span>${m[2]}</span></button>`).join('')}</nav>
<div class="set-isi">${menu.map(m=>`<section class="panel set-sec" data-k="${m[0]}"><div class="set-kop"><i>${setIkon(m[5])}</i><div><h2>${m[3]}</h2><p>${m[4]}</p></div></div><div id="${m[1]}">${m[0]==='pw'?pw:m[0]==='ins'?insHtml():'<span class="muted">Memuat...</span>'}</div></section>`).join('')}</div></div></div>`;
setBuka(menu.some(m=>m[0]===SET_TAB)?SET_TAB:menu[0][0]);
if(admin){loadCompany();loadUsers();loadNomor(new Date().getFullYear());loadPpn();loadBackup()}}

const setApi=(op,data)=>data===undefined?api('webPengaturan',TOKEN,op):api('webPengaturan',TOKEN,op,data);
function setField(id,label,type='text',value=''){return `<div class="field"><label for="${id}">${label}</label><input id="${id}" type="${type}" value="${esc(value)}"${type==='password'?' autocomplete="new-password"':''}></div>`}
const NAMA_SIMPAN={pwMsg:'Password',coMsg:'Data perusahaan',ctMsg:'Pengaturan cetakan',noMsg:'Nomor dokumen',uMsg:'User'};
async function busy(btn,msgId,job){const nama=NAMA_SIMPAN[msgId];btn.disabled=true;kabar('Menyimpan '+nama+'... jangan tutup halaman ini.',null,600000);
try{await job();kabar(nama+' tersimpan.')}catch(e){kabar('GAGAL menyimpan '+nama+': '+e.message,null,10000)}finally{btn.disabled=false}}
function changePassword(btn){const a=$('pw_old').value,b=$('pw_new').value;if(b!==$('pw_new2').value){kabar('Password baru tidak sama.',null,6000);return}
busy(btn,'pwMsg',async()=>{await setApi('password',{oldPassword:a,newPassword:b});['pw_old','pw_new','pw_new2'].forEach(i=>$(i).value='')})}
const CO=[['nama','Nama perusahaan'],['npwp','NPWP'],['alamat','Alamat'],['telp','Telepon'],['email','Email'],['bank','Rekening pembayaran'],['tempo','Jatuh tempo Nota (hari, 0 = tidak dipakai)']];
const perusahaanCache=()=>CACHE.get(kunci('webPengaturan','getCompany'))?.v||{};
const tempoHari=c=>{const v=(c||perusahaanCache()).tempo;return v===undefined||v===''?30:Number(v)};
function tglTempo(tgl,hari){const d=new Date(String(tgl).slice(0,10)+'T00:00:00Z');if(!hari||isNaN(d))return '';d.setUTCDate(d.getUTCDate()+hari);return pTgl(d.toISOString().slice(0,10))}
const logoKop=c=>c&&c.logo?`<img src="${esc(c.logo)}" alt="" style="position:absolute;left:0;top:0;height:46px;max-width:100px;object-fit:contain">`:'';
/* Logo perusahaan: diperkecil di browser sebelum dikirim. */
async function pilihLogo(input){const f=input.files[0];if(!f)return;
  try{const img=await createImageBitmap(f);let skala=Math.min(1,400/img.width,200/img.height),url;
    do{const k=document.createElement('canvas');k.width=Math.max(1,Math.round(img.width*skala));k.height=Math.max(1,Math.round(img.height*skala));
      k.getContext('2d').drawImage(img,0,0,k.width,k.height);url=k.toDataURL('image/png');skala*=.8}while(url.length>60000);
    await simpanLogo(url)}catch(e){kabar('Logo gagal disimpan: '+e.message,null,8000)}input.value=''}
async function simpanLogo(logo){kabar('Menyimpan logo...',null,600000);
  try{await setApi('saveLogo',{logo});kabar(logo?'Logo tersimpan.':'Logo dihapus.');tampilLogo(logo)}catch(e){kabar('GAGAL menyimpan logo: '+e.message,null,10000)}}
function tampilLogo(logo){const el=$('logoLihat');if(el)el.innerHTML=logo?`<img src="${esc(logo)}" alt="Logo perusahaan" style="max-height:80px;max-width:220px;display:block;margin-bottom:8px"><button class="alt" onclick="simpanLogo('')">Hapus logo</button>`:'<span class="muted">Belum ada logo.</span>'}
/* Riwayat aktivitas */
let LOG_DATA=[];
const LOG_AKSI={CREATE:'Buat',UPDATE:'Ubah',DELETE:'Hapus',BATAL:'Batal',LOGIN:'Masuk',UBAH_HARGA:'Ubah harga',UBAH_NOMOR:'Ubah nomor',UBAH_PASSWORD:'Ubah password',NONAKTIF:'Nonaktifkan',AKTIF:'Aktifkan',BACKUP:'Backup',IMPOR_EXCEL:'Impor Excel',DEACTIVATE:'Nonaktifkan'};
const LOG_JENIS={Delivery_Header:'Surat Jalan',Invoice_Header:'Nota',Payments:'Pembayaran',Customers:'Customer',Drivers:'Sopir',Users:'User',Company:'Perusahaan',Document_Counter:'Nomor dokumen',Spreadsheet:'Database'};
async function loadRiwayat(){const el=$('logPanel');if(!el)return;el.innerHTML='<span class="muted">Memuat...</span>';
  try{LOG_DATA=await send('webPengaturan',TOKEN,'riwayat');if(!el.isConnected)return;
    el.innerHTML=`<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:10px"><input id="log_cari" placeholder="Cari user, nomor, atau aksi" aria-label="Cari riwayat" oninput="isiRiwayat()" style="flex:1 1 220px"><label><input type="checkbox" id="log_login" onchange="isiRiwayat()"> Tampilkan login</label><button class="alt" onclick="loadRiwayat()">Muat ulang</button></div>
    <div class="tablewrap" style="max-height:60vh;overflow:auto"><table><thead><tr><th>Waktu</th><th>User</th><th>Aksi</th><th>Data</th><th>Keterangan</th></tr></thead><tbody id="log_rows"></tbody></table></div>`;isiRiwayat()}catch(e){el.textContent=e.message}}
function isiRiwayat(){const q=$('log_cari').value.trim().toLowerCase(),login=$('log_login').checked;
  const baris=LOG_DATA.filter(x=>login||x.aksi!=='LOGIN').map(x=>[pTgl(x.waktu)+' '+x.waktu.slice(11,16),x.user,LOG_AKSI[x.aksi]||x.aksi,(LOG_JENIS[x.jenis]||x.jenis)+' '+(x.aksi==='LOGIN'?'':x.dokumen),x.ket]).filter(r=>r.join(' ').toLowerCase().includes(q));
  urutPasang('log',judulTabel($('log_rows')),isiRiwayat);
  $('log_rows').innerHTML=urutData('log',baris,(r,i)=>r[i]).map(r=>`<tr>${r.map((v,i)=>`<td${i===4?' style="white-space:normal;min-width:200px"':''}>${esc(v)}</td>`).join('')}</tr>`).join('')||'<tr><td class="empty" colspan="5">Tidak ada aktivitas yang cocok.</td></tr>'}
/* Saldo awal piutang: sisa tagihan dari sebelum memakai aplikasi. */
function saldoAwalForm(){const pel=((BOOT&&BOOT.customers)||[]).slice().sort((a,b)=>String(a.nama).localeCompare(String(b.nama),'id'));
  const akhir=(new Date().getFullYear()-1)+'-12-31';
  $('content').innerHTML='<div style="max-width:880px;margin:0 auto">'+header('Saldo Awal Piutang','Masukkan sisa tagihan tahun lalu. Tanpa Surat Jalan, tanpa tambahan PPN, dan tidak dihitung sebagai penjualan.','<button class="alt" onclick="listPage(\'payments\')">Kembali</button>')+
  `<div class="panel"><div class="formgrid">
    <div class="field full" style="position:relative"><label for="sa_cari">Customer</label><input type="hidden" id="sa_pel"><input id="sa_cari" type="text" autocomplete="off" role="combobox" aria-controls="sa_daftar" aria-expanded="false" placeholder="Ketik untuk mencari customer" oninput="$('sa_pel').value='';saCari()" onfocus="saCari()" onkeydown="saTombol(event)" onblur="saTutup()">
      <div id="sa_daftar" role="listbox" class="hidden" style="position:absolute;left:0;right:0;top:100%;z-index:20;max-height:260px;overflow:auto;background:#fff;border:1px solid var(--line);border-radius:12px;box-shadow:0 14px 34px #17294326"></div></div>
    <div class="field"><label for="sa_no">Nomor Nota lama (boleh dikosongkan)</label><input id="sa_no" maxlength="100" placeholder="Contoh: 3543, 3724, 3726"></div>
    <div class="field"><label for="sa_tgl">Tanggal Nota</label><input id="sa_tgl" type="date" max="${akhir}"></div>
    <div class="field full"><label for="sa_nilai">Sisa tagihan (Rp, sudah termasuk PPN)</label><input id="sa_nilai" inputmode="numeric" oninput="this.value=rapikan(this.value)"></div></div>
    <div style="display:flex;justify-content:flex-end;margin-top:16px"><button onclick="simpanSaldoAwal(this)">Simpan saldo awal</button></div></div></div>`}
let SA_HASIL=[],SA_I=0;
function saCari(){const q=$('sa_cari').value.trim().toLowerCase().split(/\s+/),terpilih=$('sa_pel').value;
  SA_HASIL=((BOOT&&BOOT.customers)||[]).filter(c=>terpilih||q.every(k=>String(c.nama).toLowerCase().includes(k))).sort((a,b)=>String(a.nama).localeCompare(String(b.nama),'id'));SA_I=0;saGambar()}
function saGambar(){const el=$('sa_daftar');el.classList.remove('hidden');$('sa_cari').setAttribute('aria-expanded','true');
  el.innerHTML=SA_HASIL.map((c,i)=>`<div role="option" aria-selected="${i===SA_I}" style="padding:10px 14px;cursor:pointer;${i===SA_I?'background:#eaf0fa':''}" onmousedown="event.preventDefault();saPilih(${i})">${esc(c.nama)}</div>`).join('')||'<div class="muted" style="padding:10px 14px">Customer tidak ditemukan.</div>';
  el.children[SA_I]?.scrollIntoView({block:'nearest'})}
function saPilih(i){const c=SA_HASIL[i];if(!c)return;$('sa_pel').value=c.customer_id;$('sa_cari').value=c.nama;saTutup()}
function saTutup(){$('sa_daftar')?.classList.add('hidden');$('sa_cari')?.setAttribute('aria-expanded','false')}
function saTombol(e){const buka=!$('sa_daftar').classList.contains('hidden');
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(!buka)return saCari();SA_I=Math.max(0,Math.min(SA_HASIL.length-1,SA_I+(e.key==='ArrowDown'?1:-1)));saGambar()}
  else if(e.key==='Enter'&&buka){e.preventDefault();saPilih(SA_I)}
  else if(e.key==='Escape')saTutup()}
async function simpanSaldoAwal(btn){const data={customer_id:$('sa_pel').value,invoice_no:$('sa_no').value.trim(),tanggal:$('sa_tgl').value,nilai:Math.round(angka($('sa_nilai').value))};
  if(!data.customer_id||!data.tanggal||!(data.nilai>0)){kabar('Lengkapi customer, tanggal, dan sisa tagihan.',null,6000);return}
  btn.disabled=true;kabar('Menyimpan saldo awal...',null,600000);
  try{const r=await setApi('saldoAwal',data);kabar('Saldo awal Nota '+r.invoice_no+' ('+money(data.nilai)+') tersimpan.',null,8000);
    if(btn.isConnected){$('sa_no').value='';$('sa_nilai').value='';$('sa_no').focus()}}
  catch(e){kabar('GAGAL: '+e.message,null,10000)}btn.disabled=false}
const tombolKanan=(msg,tombol)=>`<div class="actions" style="align-items:center"><span id="${msg}" class="muted"></span>${tombol}</div>`;
async function loadCompany(){const el=$('coPanel'),ct=$('ctPanel');try{const c=await setApi('getCompany');
el.innerHTML=`<div class="formgrid">${CO.map(x=>{const f=setField('co_'+x[0],x[1],x[0]==='email'?'email':'text',x[0]==='tempo'?tempoHari(c):c[x[0]]||'');return ['alamat'].includes(x[0])?f.replace('class="field"','class="field full"'):f}).join('')}<div class="field full"><label for="co_logo">Logo perusahaan</label><div id="logoLihat"></div><input type="file" id="co_logo" accept="image/png,image/jpeg,image/webp" onchange="pilihLogo(this)"></div></div>`+tombolKanan('coMsg','<button onclick="saveCompany(this)">Simpan data perusahaan</button>');tampilLogo(c.logo);
ct.innerHTML=`<div class="formgrid">${setField('ct_ttd','Penanda tangan Surat Jalan (Hormat Kami)','text',c.ttd||'')}${setField('ct_ttd_inv','Penanda tangan Nota (Hormat Kami)','text',c.ttd_inv||'')}<div class="field"><label for="ct_model_sj">Model cetak Surat Jalan</label><select id="ct_model_sj"><option value="baru">Versi Baru</option><option value="lama"${pref('mj_sj_model')==='lama'?' selected':''}>Versi Lama</option></select><span class="muted">Berlaku di komputer / HP ini saja.</span></div><div class="field"><label for="ct_kop_sj">Posisi informasi perusahaan di Surat Jalan (Versi Baru)</label><select id="ct_kop_sj"><option value="tengah">Rata tengah</option><option value="kiri"${pref('mj_kop_sj')==='kiri'?' selected':''}>Rata kiri</option></select><span class="muted">Berlaku di komputer / HP ini saja.</span></div><div class="field"><label for="ct_model">Model cetak Nota</label><select id="ct_model"><option value="baru">Versi Baru</option><option value="lama"${pref('mj_nota_model')==='lama'?' selected':''}>Versi Lama</option></select><span class="muted">Berlaku di komputer / HP ini saja.</span></div><div class="field"><label for="ct_kop_inv">Posisi informasi perusahaan di Nota (Versi Baru)</label><select id="ct_kop_inv"><option value="tengah">Rata tengah</option><option value="kiri"${pref('mj_kop_inv')==='kiri'?' selected':''}>Rata kiri</option></select><span class="muted">Berlaku di komputer / HP ini saja.</span></div><div class="field"><label for="ct_gx">Geser kiri / kanan (mm, angka + ke kanan)</label><input id="ct_gx" type="number" min="-4" max="4" value="${geserX()}"><span class="muted">Untuk Setengah F4. Isi 0 bila sudah pas.</span></div><div class="field"><label for="ct_gy">Geser atas / bawah (mm, angka + ke bawah)</label><input id="ct_gy" type="number" min="-30" max="20" value="${geserY()}"><span class="muted">Untuk Setengah F4. Isi 0 bila sudah pas.</span></div><div class="field full"><label for="ct_ukuran">Ukuran kertas Nota dan Surat Jalan</label><select id="ct_ukuran"><option value="continuous">Continuous Form (9,5 × 5,5 inci)</option><option value="hvs"${pref('mj_nota_ukuran')==='hvs'?' selected':''}>Setengah F4 (21,5 × 16,5 cm)</option></select><span class="muted">Berlaku di komputer / HP ini saja.</span></div><div class="field full"><label for="ct_catatan">Catatan di bawah Nota</label><textarea id="ct_catatan" maxlength="300">${esc(c.catatan||'')}</textarea></div></div>`+tombolKanan('ctMsg','<button onclick="saveCetak(this)">Simpan cetakan</button>')}catch(e){el.textContent=e.message;ct.textContent=e.message}}
function saveCompany(btn){const em=$('co_email');em.value=em.value.trim();if(em.value&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em.value)){kabar('Format email tidak valid. Contoh: nama@domain.com',null,6000);em.focus();return}
const tp=$('co_tempo').value.trim();if(!/^\d{1,3}$/.test(tp)||Number(tp)>365){kabar('Jatuh tempo harus angka 0 sampai 365.',null,6000);$('co_tempo').focus();return}
busy(btn,'coMsg',()=>setApi('saveCompany',Object.fromEntries(CO.map(x=>[x[0],$('co_'+x[0]).value]))))}
function saveCetak(btn){pref('mj_nota_geser_x',$('ct_gx').value);pref('mj_nota_geser_y',$('ct_gy').value);pref('mj_nota_ukuran',$('ct_ukuran').value);pref('mj_kop_inv',$('ct_kop_inv').value);pref('mj_kop_sj',$('ct_kop_sj').value);pref('mj_nota_model',$('ct_model').value);pref('mj_sj_model',$('ct_model_sj').value);busy(btn,'ctMsg',()=>setApi('saveCompany',{ttd:$('ct_ttd').value,ttd_inv:$('ct_ttd_inv').value,catatan:$('ct_catatan').value}))}
/* Nomor awal dokumen */
async function loadNomor(tahun){const el=$('noPanel'),kosong={diatur:'',berikutnya:'memuat...'};
tampilNomor({tahun,SURAT_JALAN:kosong,INVOICE:kosong});el.querySelectorAll('input,button').forEach(x=>x.disabled=true);
const pilih=$('no_tahun');try{const d=await setApi('getNomor',{tahun});if($('no_tahun')===pilih&&+pilih.value===tahun)tampilNomor(d)}catch(e){if($('no_tahun')===pilih)$('noMsg').textContent=e.message}}
function tampilNomor(d){const kini=new Date().getFullYear(),akhir=k=>Number(d[k].berikutnya)>1?Number(d[k].berikutnya)-1:'',f=(k,label)=>`<div class="field"><label for="no_${k}">${label}</label><input id="no_${k}" inputmode="numeric" value="${akhir(k)}" data-awal="${akhir(k)}"><span class="muted">Nomor berikutnya: <b>${esc(d[k].berikutnya)}</b></span></div>`;
$('noPanel').innerHTML=`<div class="formgrid"><div class="field full"><label for="no_tahun">Tahun</label><select id="no_tahun" onchange="loadNomor(+this.value)">${[kini-1,kini,kini+1].map(y=>`<option${y===d.tahun?' selected':''}>${y}</option>`).join('')}</select></div>${f('SURAT_JALAN','Surat Jalan terakhir')}${f('INVOICE','Nota terakhir')}</div>`+tombolKanan('noMsg','<button onclick="saveNomor(this)">Simpan nomor</button>')}
function saveNomor(btn){const tahun=+$('no_tahun').value,ubah=id=>$(id).value===$(id).dataset.awal?'':$(id).value;busy(btn,'noMsg',async()=>tampilNomor(await setApi('saveNomor',{tahun,SURAT_JALAN:ubah('no_SURAT_JALAN'),INVOICE:ubah('no_INVOICE')})))}
/* Tarif PPN */
function ppnPersen(tgl){let p=11;(BOOT&&BOOT.ppn||[]).forEach(x=>{if(x.mulai<=tgl)p=x.persen});return p}
function loadPpn(){const el=$('ppnPanel'),daftar=BOOT.ppn;if(!daftar){el.textContent='Tarif PPN: Apps Script belum diperbarui.';return}
el.innerHTML=`<div class="tablewrap"><table><thead><tr><th>Berlaku mulai</th><th>Tarif</th><th></th></tr></thead><tbody><tr><td>Awal</td><td>11%</td><td></td></tr>${daftar.map(p=>`<tr><td>${esc(pTgl(p.mulai))}</td><td>${esc(angkaTeks(p.persen))}%</td><td><button class="danger dl-btn" data-mulai="${esc(p.mulai)}" onclick="hapusPpn(this)">Hapus</button></td></tr>`).join('')}</tbody></table></div><div class="formgrid">${setField('ppn_mulai','Mulai berlaku','date')}${setField('ppn_persen','Tarif baru (%)','number')}</div>`+tombolKanan('ppnMsg','<button onclick="savePpn(this)">Tambah tarif</button>')}
async function ubahPpn(btn,op,data){btn.disabled=true;kabar('Menyimpan Tarif PPN... jangan tutup halaman ini.',null,600000);try{BOOT.ppn=await setApi(op,data);loadPpn();kabar(op==='hapusPpn'?'Tarif PPN dihapus.':'Tarif PPN tersimpan.')}catch(e){kabar('GAGAL menyimpan Tarif PPN: '+e.message,null,10000);btn.disabled=false}}
async function savePpn(btn){const mulai=$('ppn_mulai').value,persen=$('ppn_persen').value;if(!mulai||persen===''){kabar('Isi tanggal dan tarif.',null,6000);return}
if(await konfirmasi('Nota mulai '+pTgl(mulai)+' memakai PPN '+persen+'%. Lanjutkan?'))ubahPpn(btn,'savePpn',{mulai,persen})}
async function hapusPpn(btn){if(await konfirmasi('Hapus tarif mulai '+pTgl(btn.dataset.mulai)+'?'))ubahPpn(btn,'hapusPpn',{mulai:btn.dataset.mulai})}
/* Backup */
async function loadBackup(){const el=$('bkPanel');try{tampilBackup(await setApi('backupStatus'))}catch(e){el.textContent=e.message}}
function tampilBackup(d){const el=$('bkPanel');if(!el)return;const t=d.terakhir;
el.innerHTML=`<p class="set-info">Backup terakhir: <b>${t?esc(pTgl(t)+' jam '+t.slice(11,16)):'belum pernah'}</b><br><span class="muted">Backup otomatis harian: ${d.otomatis===null?'tidak bisa diperiksa':d.otomatis?'aktif':'BELUM aktif'}. Disimpan di folder Google Drive "Backup Sales Management MJ".</span></p>`+tombolKanan('bkMsg','<button onclick="backupSekarang(this)">Backup sekarang</button>')}
async function backupSekarang(btn){btn.disabled=true;kabar('Membuat backup... jangan tutup halaman ini.',null,600000);try{tampilBackup(await setApi('backupNow'));kabar('Backup berhasil.')}catch(e){kabar('GAGAL membuat backup: '+e.message,null,10000);btn.disabled=false}}
let USERS=[];
async function loadUsers(){const el=$('userPanel');try{USERS=await setApi('listUsers');el.innerHTML=`<div class="set-atas"><button onclick="userForm(-1)">+ Tambah user</button></div><div id="userForm"></div><div class="tablewrap"><table><thead><tr><th>Username</th><th>Nama</th><th>Peran</th><th>Status</th><th></th></tr></thead><tbody>${USERS.map((u,i)=>`<tr><td>${esc(u.username)}</td><td>${esc(u.nama)}</td><td><span class="bdg bdg-blue">${esc(u.role)}</span></td><td>${String(u.status).toUpperCase()==='ACTIVE'?'<span class="bdg bdg-green">Aktif</span>':'<span class="bdg bdg-gray">Nonaktif</span>'}</td><td><button class="alt dl-btn" onclick="userForm(${i})">Ubah</button></td></tr>`).join('')}</tbody></table></div>`;{const b=el.querySelector('tbody');const th=judulTabel(b),gambar=()=>urutDom('user',b,'tr');urutPasang('user',th.map((x,i)=>i<th.length-1?x:null),gambar);gambar()}}catch(e){el.textContent=e.message}}
function userForm(i){const u=USERS[i]||{role:'STAFF',status:'ACTIVE'};
const select=(id,label,opts,cur)=>`<div class="field"><label for="${id}">${label}</label><select id="${id}">${opts.map(o=>`<option value="${o[0]}"${o[0]===String(cur).toUpperCase()?' selected':''}>${o[1]}</option>`).join('')}</select></div>`;
$('userForm').innerHTML=`<div class="formgrid">${setField('u_name','Username','text',u.username||'')}${setField('u_nama','Nama','text',u.nama||'')}${select('u_role','Peran',[['STAFF','STAFF'],['ADMIN','ADMIN']],u.role)}${select('u_status','Status',[['ACTIVE','Aktif'],['INACTIVE','Nonaktif']],u.status)}${setField('u_pass',u.user_id?'Password baru (kosongkan jika tidak diubah)':'Password (minimal 8 karakter)','password')}</div><button data-id="${esc(u.user_id||'')}" onclick="saveUser(this)">Simpan user</button> <button class="alt" onclick="$('userForm').innerHTML=''">Batal</button> <span id="uMsg" class="muted"></span><p></p>`}
function saveUser(btn){busy(btn,'uMsg',async()=>{await setApi('saveUser',{user_id:btn.dataset.id,username:$('u_name').value,nama:$('u_nama').value,role:$('u_role').value,status:$('u_status').value,password:$('u_pass').value});await loadUsers()})}

/* ===== Tabel berhalaman (Data Pelanggan & Laporan), sama seperti daftar Surat Jalan ===== */
(function(){const st=document.createElement('style');st.textContent='@media print{.dl-pager,.lap-filter{display:none!important}}';document.head.appendChild(st)})();
const HAL={};
function halBuat(id,rows,kosong,kolom){const lama=HAL[id];HAL[id]={rows,kosong,kolom,page:1,size:lama?lama.size:Number(pref('mj_size'))||25};halRender(id)}
function halRender(id,semua){const s=HAL[id],body=$('tb_'+id);if(!body)return;
  const n=s.rows.length,pages=Math.max(1,Math.ceil(n/s.size)),f=v=>v.toLocaleString('id-ID');s.page=Math.min(Math.max(1,s.page),pages);
  const awal=(s.page-1)*s.size,isi=semua?s.rows:s.rows.slice(awal,awal+s.size);
  body.innerHTML=isi.join('')||`<tr><td class="empty" colspan="${s.kolom}">${s.kosong}</td></tr>`;
  $('pg_'+id).innerHTML=`<span>Menampilkan ${n?f(awal+1):0}–${f(Math.min(awal+s.size,n))} dari ${f(n)}</span><div>Baris <select onchange="halSize('${id}',this.value)">${[10,25,50,100].map(v=>`<option${v===s.size?' selected':''}>${v}</option>`).join('')}</select><button class="alt" ${s.page<=1?'disabled':''} onclick="halGo('${id}',-1)">‹ Sebelumnya</button><span>Hal. ${s.page} / ${pages}</span><button class="alt" ${s.page>=pages?'disabled':''} onclick="halGo('${id}',1)">Berikutnya ›</button></div>`}
function halGo(id,n){HAL[id].page+=n;halRender(id)}
function halSize(id,v){pref('mj_size',v);HAL[id].size=Number(v);HAL[id].page=1;halRender(id)}
const halTabel=(id,judul)=>`<div class="tablewrap"><table class="dl-table"><thead><tr>${judul.map(j=>`<th>${j}</th>`).join('')}</tr></thead><tbody id="tb_${id}"></tbody></table></div><div class="dl-pager" id="pg_${id}"></div>`;
// Cetak laporan memuat semua baris, bukan hanya halaman yang tampil.
const semuaBaris=semua=>Object.keys(HAL).forEach(id=>halRender(id,semua));
addEventListener('beforeprint',()=>semuaBaris(true));addEventListener('afterprint',()=>semuaBaris(false));

/* ===== Data Pelanggan ===== */
let PELANGGAN=[],PL_FLT={},PL_PG={page:1,size:0},PL_SEL=new Set();
const PL_TEKS=['nama','alamat','kelurahan','kecamatan','kota','provinsi','kodepos','npwp','kontak'];
// Tampilan sama seperti Riwayat Pembayaran: tombol di bar atas, filter di bawah judul kolom, halaman di bawah tabel.
// Centang kotak di kiri nama (atau klik baris), lalu pakai tombol Edit / Nonaktifkan. Klik dua kali = Edit.
// Jumlah nota belum lunas dan sisa piutang dihitung dari data piutang yang sudah ada di browser (PT).
const plKunci=r=>String(r.customer_id||'')||String(r.nama||'').trim().toUpperCase();
function plPiutang(){const d=PT.data;if(!d)return null;const m=new Map();
  (d.invoices||[]).forEach(x=>{if(!(x.balance>0.009))return;const k=String(x.customer_id||'')||String(x.customer_name||'').trim().toUpperCase(),c=m.get(k)||{n:0,sisa:0};c.n++;c.sisa+=Number(x.balance);m.set(k,c)});return m}
async function listPelanggan(){$('content').innerHTML='<div class="muted">Mengambil data...</div>';
  try{const rows=await api('webList',TOKEN,SHEETS.customers);if(store('mj_page')!=='customers')return;
    const f=(k,nama)=>`<th><input class="cf-in" id="pl_f_${k}" placeholder="Filter" autocomplete="off" aria-label="Filter ${nama}" oninput="plSaring()"></th>`;
    $('content').innerHTML=`<i class="bayar-mark" hidden></i><style>#content table:has(#pl_rows){table-layout:fixed;min-width:100%}
html body #content table:has(#pl_rows) thead tr:not(.cf) th{height:44px;padding-top:0!important;padding-bottom:0!important;white-space:nowrap!important;line-height:1.2;box-sizing:border-box}
#content table:has(#pl_rows) tbody td{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;height:46px}
#pl_rows .pl-nol{color:var(--muted)}#pl_rows .pl-sisa{font-weight:700;color:var(--red)}
#pl_rows tr:hover td{background:#f6f9ff}
html body #content #pl_all{flex:none;width:18px;height:18px;min-height:0;margin:0 0 0 3px!important;padding:0;accent-color:var(--blue);cursor:pointer}</style>`+
    header('Data Customer','<span id="pl_info"></span>',`<button onclick="masterForm('customer')">+ Tambah Customer</button>`)+
    `<div class="kps"><div class="kps-k kps-total"><div class="kps-i"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-6 7-6s7 2 7 6M16 4a4 4 0 0 1 0 8M18 15c2.5.8 4 3 4 6"/></svg></div><div class="kps-t"><small>Total customer</small><strong id="pl_semua"></strong><span>Semua data di daftar</span></div></div>
    <div class="kps-k"><div class="kps-i"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-6 7-6s7 2 7 6M16 11l2 2 4-4"/></svg></div><div class="kps-t"><small>Customer aktif</small><strong id="pl_total"></strong><span>Bisa dipilih di Surat Jalan</span></div></div>
    <div class="kps-k"><div class="kps-i"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-6 7-6s7 2 7 6M17 9l5 5M22 9l-5 5"/></svg></div><div class="kps-t"><small>Nonaktif</small><strong id="pl_non"></strong><span>Tidak muncul di Surat Jalan baru</span></div></div></div>
    <div class="panel"><div class="toolbar byr-bar"><button class="alt" id="bb_muat" title="Muat ulang data" aria-label="Muat ulang data" onclick="plMuatUlang()">${IKON_MUAT}</button><button class="alt" id="pl_edit" onclick="plEdit()" disabled>Edit</button>${USER&&USER.role==='ADMIN'?'<button class="danger" id="pl_hapus" onclick="plHapus()" disabled>Hapus</button>':''}<button class="danger" id="pl_stat" onclick="plStatus()" disabled>Nonaktifkan</button><button class="alt" id="bb_reset" title="Hapus semua filter dan pilihan baris" onclick="plReset()">Reset</button><span class="muted" id="bb_info"></span><span class="kp-kanan"><span class="muted" id="bb_hit"></span></span></div>
    <div class="tablewrap"><table><thead><tr><th>Nama</th><th>NPWP</th><th>Alamat</th><th>Kelurahan</th><th>Kecamatan</th><th>Kota</th><th>Provinsi</th><th>Kode Pos</th><th>Kontak</th><th>Status</th></tr>
    <tr class="cf"><th><div class="byr-pilih"><input type="checkbox" id="pl_all" title="Centang semua" aria-label="Centang semua customer" onchange="plSemua(this.checked)"><input class="cf-in" id="pl_f_nama" placeholder="Filter" autocomplete="off" aria-label="Filter Nama" oninput="plSaring()"></div></th>${f('npwp','NPWP')}${f('alamat','Alamat')}${f('kelurahan','Kelurahan')}${f('kecamatan','Kecamatan')}${f('kota','Kota')}${f('provinsi','Provinsi')}${f('kodepos','Kode Pos')}${f('kontak','Kontak')}<th><select class="cf-in" id="pl_f_status" aria-label="Filter Status" onchange="plSaring()"></select></th></tr></thead><tbody id="pl_rows"></tbody></table></div>
    <div class="dl-pager byr-pager" id="pl_pg"></div></div>`;
    PL_TEKS.forEach(k=>{$('pl_f_'+k).value=PL_FLT[k]||''});
    // Judul kolom bisa diklik untuk mengurutkan; klik lagi untuk membalik urutan.
    $('pl_rows').closest('table').querySelectorAll('thead tr:not(.cf) th').forEach((th,i)=>{const k=['nama','npwp','alamat','kelurahan','kecamatan','kota','provinsi','kodepos','kontak','status'][i];
      th.className='pl-urut urut';th.dataset.k=k;th.tabIndex=0;th.title='Klik untuk mengurutkan';
      th.onclick=()=>plUrut(k);th.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();plUrut(k)}}});
    const b=$('pl_rows');
    b.onclick=e=>{const tr=e.target.closest('tr[data-id]');if(!tr)return;
      pilihPel(tr.dataset.id,e.target.classList.contains('pil')?e.target.checked:!PL_SEL.has(tr.dataset.id))};
    b.ondblclick=e=>{const tr=e.target.closest('tr[data-id]');if(!tr||e.target.classList.contains('pil'))return;PL_SEL=new Set([tr.dataset.id]);pilihTampil();plEdit()};
    plIsi(rows)}
  catch(e){$('content').innerHTML=`<div class="panel">Gagal mengambil data: ${esc(e.message)}</div>`}}
function plIsi(rows){PELANGGAN=[...rows].map(r=>Object.assign(r,pelWil(r),{kontak:[r.nama_kontak,r.no_telp].map(x=>String(x??'').trim()).filter(Boolean).join(' ')})).sort((a,b)=>String(a.nama||'').localeCompare(String(b.nama||''),'id'));
  const st=$('pl_f_status');if(st){const pilih=PL_FLT.status||'',nilai=[...new Set(PELANGGAN.map(r=>String(r.status||'').trim()).filter(Boolean))].sort();
    st.innerHTML='<option value="">Semua</option>'+nilai.map(v=>`<option${v===pilih?' selected':''}>${esc(v)}</option>`).join('')}
  const aktif=PELANGGAN.filter(r=>!pelNon(r));
  $('pl_semua').textContent=PELANGGAN.length.toLocaleString('id-ID');
  $('pl_total').textContent=aktif.length.toLocaleString('id-ID');
  $('pl_non').textContent=(PELANGGAN.length-aktif.length).toLocaleString('id-ID');
  plSaring(true);plLebar()}
// Lebar kolom mengikuti isi terpanjang di SELURUH data, dihitung saat data dimuat saja.
// Jadi tabel tidak berubah ukuran ketika filter diketik. Bila lebih lebar dari layar, geser ke kiri/kanan.
function plLebar(){
  const body=$('pl_rows');if(!body||!PELANGGAN.length)return;
  const tbl=body.closest('table'),td=body.querySelector('td'),th0=tbl.querySelector('thead tr:not(.cf) th');
  if(!td||!th0)return;
  const cv=plLebar.cv||(plLebar.cv=document.createElement('canvas').getContext('2d')),
    font=el=>{const c=getComputedStyle(el);return c.fontStyle+' '+c.fontWeight+' '+c.fontSize+' '+c.fontFamily},
    fTd=font(td),fTh=font(th0),pt=getComputedStyle(td),padTd=(parseFloat(pt.paddingLeft)||0)+(parseFloat(pt.paddingRight)||0),
    ukur=(s,f)=>{cv.font=f;return cv.measureText(String(s??'')).width};
  const kunci=['nama','npwp','alamat','kelurahan','kecamatan','kota','provinsi','kodepos'],
    judul=[...tbl.querySelectorAll('thead tr:not(.cf) th')].map(th=>ukur(th.textContent.trim().toUpperCase(),fTh)*1.12+54),lebar=[];
  kunci.forEach((k,i)=>{let m=0;PELANGGAN.forEach(r=>{m=Math.max(m,ukur(r[k],fTd))});
    lebar.push(Math.min(900,Math.ceil(Math.max(m+padTd+(i===0?36:0)+14,judul[i]||0,96))))});
  let k=0;PELANGGAN.forEach(r=>{k=Math.max(k,ukur(r.nama_kontak,fTd),ukur(r.no_telp,fTd))});
  lebar.push(Math.ceil(Math.max(k+padTd+14,judul[8]||0,110)));
  lebar.push(Math.ceil(Math.max(judul[9]||0,110)));
  tbl.querySelectorAll('colgroup').forEach(c=>c.remove());
  const cg=document.createElement('colgroup');cg.innerHTML=lebar.map(w=>`<col style="width:${w}px">`).join('');
  tbl.insertBefore(cg,tbl.firstChild);
  tbl.style.width=lebar.reduce((x,y)=>x+y,0)+'px'}
function plSaring(tetap){if(!$('pl_rows'))return;
  [...PL_TEKS,'status'].forEach(c=>{const e=$('pl_f_'+c);if(e)PL_FLT[c]=e.value.trim()});
  if(tetap!==true)PL_PG.page=1;
  const F=PL_FLT;
  const has=(a,b)=>String(a??'').toLowerCase().includes(b.toLowerCase()),polos=t=>String(t).toLowerCase().replace(/[^0-9a-z]/g,''),f=v=>v.toLocaleString('id-ID');
  const rows=PELANGGAN.filter(r=>PL_TEKS.every(c=>!F[c]||has(r[c],F[c]))&&(!F.status||String(r.status||'').trim()===F.status));
  // Urutkan seluruh hasil (semua halaman). Isian kosong selalu di bawah.
  const isi=r=>String(r[PL_SRT.k]??'').trim()||(PL_SRT.k==='status'?'AKTIF':''),banding=(a,b)=>a.localeCompare(b,'id',{numeric:true,sensitivity:'base'});
  rows.sort((x,y)=>{const a=isi(x),b=isi(y);return (!a)-(!b)||banding(a,b)*PL_SRT.d||banding(String(x.nama||''),String(y.nama||''))});
  document.querySelectorAll('#content th.pl-urut').forEach(th=>th.setAttribute('aria-sort',th.dataset.k===PL_SRT.k?(PL_SRT.d>0?'ascending':'descending'):'none'));
  const s=PL_PG,n=rows.length;s.size=s.size||Number(pref('mj_size'))||10;
  const pages=Math.max(1,Math.ceil(n/s.size));s.page=Math.min(Math.max(1,s.page),pages);
  const awal=(s.page-1)*s.size,td=(v,t)=>`<td title="${esc(t??v??'')}">${v}</td>`;
  $('pl_rows').innerHTML=rows.slice(awal,awal+s.size).map(r=>{const non=pelNon(r),tel=String(r.no_telp??'').trim(),kn=String(r.nama_kontak??'').trim();
    return `<tr data-id="${esc(r.customer_id)}"${non?' class="pl-non"':''}>`+td(`<input type="checkbox" class="pil" title="Pilih baris" aria-label="Pilih baris"><span class="dl-no">${esc(r.nama)}</span>`,r.nama)+td(esc(r.npwp),r.npwp)+td(esc(r.alamat),r.alamat)+td(esc(r.kelurahan),r.kelurahan)+td(esc(r.kecamatan),r.kecamatan)+td(esc(r.kota),r.kota)+td(esc(r.provinsi),r.provinsi)+td(esc(r.kodepos),r.kodepos)+
      td(kn||tel?esc(kn)+(tel?`<div class="pl-tel">${esc(tel)}</div>`:''):'<span class="pl-nol">-</span>',r.kontak)+
      td(non?'<span class="bdg bdg-gray">Nonaktif</span>':`<span class="bdg bdg-green">${/^AKTIF$/i.test(String(r.status||'').trim())||!r.status?'Aktif':esc(r.status)}</span>`,r.status)+'</tr>'}).join('')||
    `<tr><td class="empty" colspan="10">${PELANGGAN.length?'Tidak ada customer yang cocok dengan filter.':'Tidak ada data.'}</td></tr>`;
  $('pl_pg').innerHTML=`<span>Menampilkan ${n?f(awal+1):0}–${f(Math.min(awal+s.size,n))} dari ${f(n)}</span><div>Baris <select onchange="plSize(this.value)">${[10,25,50,100].map(v=>`<option${v===s.size?' selected':''}>${v}</option>`).join('')}</select><button class="alt" ${s.page<=1?'disabled':''} onclick="plGo(-1)">‹ Sebelumnya</button><span>Hal. ${s.page} / ${pages}</span><button class="alt" ${s.page>=pages?'disabled':''} onclick="plGo(1)">Berikutnya ›</button></div>`;
  const hit=$('bb_hit');if(hit)hit.textContent=[...PL_TEKS,'status'].some(c=>F[c])?n+' dari '+PELANGGAN.length+' baris':'';
  if($('pl_info'))$('pl_info').textContent=f(PELANGGAN.length)+' data · '+f(n)+' sesuai filter';
  // Yang tidak lolos filter dilepas, supaya tidak ikut terhapus tanpa terlihat.
  plCocok=rows.map(r=>String(r.customer_id));const ada=new Set(plCocok);PL_SEL=new Set([...PL_SEL].filter(id=>ada.has(id)));pilihTampil()}
// Bisa memilih banyak baris; pilihan bertahan walau pindah halaman.
let plCocok=[],PL_SIBUK='';
const plSibuk=id=>MENYIMPAN.has(id)||id.startsWith('TMP-');
const plDipilih=()=>PELANGGAN.filter(x=>PL_SEL.has(String(x.customer_id)));
function pilihPel(id,on){on?PL_SEL.add(id):PL_SEL.delete(id);pilihTampil()}
function plSemua(on){PL_SEL=new Set(on?plCocok:[]);pilihTampil()}
function pilihTampil(){
  document.querySelectorAll('#pl_rows tr[data-id]').forEach(t=>{const on=PL_SEL.has(t.dataset.id);t.classList.toggle('sel',on);const c=t.querySelector('.pil');if(c)c.checked=on});
  const e=$('pl_edit'),s=$('pl_stat'),h=$('pl_hapus'),a=$('pl_all');if(!e)return;
  const p=plDipilih(),n=p.length,satu=n===1?p[0]:null,sedang=!!PL_SIBUK||p.some(c=>plSibuk(String(c.customer_id))),non=n>0&&p.every(pelNon);
  if(a){a.checked=n>0&&n===plCocok.length;a.indeterminate=n>0&&n<plCocok.length}
  e.disabled=!satu||sedang;s.disabled=!n||sedang;if(h)h.disabled=!n||sedang;
  s.textContent=non?'Aktifkan':'Nonaktifkan';s.className=non?'alt':'danger';
  $('bb_info').textContent=PL_SIBUK||(!n?'Centang kotak di kiri nama untuk mengedit, menghapus, atau menonaktifkan.':sedang?'Menyimpan...':satu?satu.nama+(non?' · nonaktif':''):n.toLocaleString('id-ID')+' customer dipilih')}
function plEdit(){const p=plDipilih(),c=p.length===1?p[0]:null;if(!c||plSibuk(String(c.customer_id)))return;formPelanggan(c);window.scrollTo(0,0)}
const plNama=p=>p.slice(0,8).map(c=>'• '+c.nama).join('\n')+(p.length>8?'\n• ... dan '+(p.length-8)+' lainnya':'');
const plGagal=e=>/tidak diizinkan: webHapusPelanggan|belum terpasang/.test(e.message)?'Perbarui Code.gs di Apps Script, lalu deploy versi baru.':e.message;
async function plStatus(){const p=plDipilih();if(!p.length||PL_SIBUK||p.some(c=>plSibuk(String(c.customer_id))))return;
  if(p.length===1)return pelStatus(String(p[0].customer_id),pelNon(p[0]));
  const aktif=p.every(pelNon),sasaran=p.filter(c=>pelNon(c)===aktif),kata=aktif?'Aktifkan':'Nonaktifkan';
  if(!await konfirmasi(kata+' '+sasaran.length+' customer?\n\n'+plNama(sasaran)))return;
  let jadi=0;
  try{for(const c of sasaran){PL_SIBUK='Menyimpan '+(jadi+1)+' dari '+sasaran.length+'...';pilihTampil();kabar(PL_SIBUK);
      await api('webStatusPelanggan',TOKEN,String(c.customer_id),aktif);jadi++;
      BOOT.customers=(BOOT.customers||[]).map(x=>String(x.customer_id)===String(c.customer_id)?Object.assign({},x,{status:aktif?'AKTIF':'NONAKTIF'}):x)}
    kabar(jadi+' customer di'+(aktif?'aktifkan':'nonaktifkan')+'.')}
  catch(e){kabar('Berhenti setelah '+jadi+' customer: '+e.message)}
  PL_SIBUK='';PL_SEL=new Set();if(store('mj_page')==='customers')listPelanggan()}
async function plHapus(){const p=plDipilih();if(!p.length||PL_SIBUK||p.some(c=>plSibuk(String(c.customer_id))))return;
  if(!await konfirmasi('Hapus '+p.length+' customer?\n\n'+plNama(p)+'\n\nCustomer yang sudah punya Surat Jalan, Nota, atau pembayaran tidak akan dihapus.\nPenghapusan tidak dapat dibatalkan.'))return;
  PL_SIBUK='Menghapus...';pilihTampil();kabar('Menghapus '+p.length+' customer... jangan tutup halaman ini.');
  try{const r=await api('webHapusPelanggan',TOKEN,p.map(c=>String(c.customer_id))),hilang=new Set(r.dihapus.map(String));
    BOOT.customers=(BOOT.customers||[]).filter(x=>!hilang.has(String(x.customer_id)));PL_SEL=new Set();PL_SIBUK='';
    const t=r.ditolak||[];
    kabar(r.dihapus.length+' customer dihapus.'+(t.length?' '+t.length+' tidak dihapus karena sudah punya transaksi: '+t.slice(0,5).join(', ')+(t.length>5?', ...':'')+'. Gunakan Nonaktifkan.':''),null,12000);
    if(store('mj_page')==='customers')listPelanggan()}
  catch(e){PL_SIBUK='';pilihTampil();kabar('Gagal menghapus: '+plGagal(e),null,12000)}}
// Nonaktif: tidak muncul di pilihan Surat Jalan baru. Data, Nota, dan piutang tetap ada, dan pembayaran tetap bisa dicatat.
async function pelStatus(id,aktif){
  const c=PELANGGAN.find(x=>String(x.customer_id)===id);if(!c)return;
  const pt=plPiutang(),p=pt&&pt.get(plKunci(c));
  let teks=(aktif?'Aktifkan kembali ':'Nonaktifkan ')+c.nama+'?\n\n'+(aktif?'Customer akan muncul lagi di pilihan Surat Jalan baru.':'Customer tidak akan muncul di pilihan Surat Jalan baru. Data, Nota, dan piutangnya tetap ada, dan bisa diaktifkan kembali kapan saja.');
  if(!aktif&&p&&p.sisa>0.009)teks+='\n\nCatatan: masih ada piutang '+money(p.sisa)+' ('+p.n+' nota). Pembayarannya tetap bisa dicatat.';
  if(!await konfirmasi(teks))return;
  const status=aktif?'AKTIF':'NONAKTIF',bootLama=(BOOT.customers||[]).map(x=>Object.assign({},x));
  simpanCepat({sheet:'Customers',page:'customers',idf:'customer_id',pend:String(id),nama:'status customer '+c.nama,
    ubah:rows=>rows.map(r=>String(r.customer_id)===String(id)?Object.assign(r,{status}):r),
    lain:()=>{BOOT.customers=(BOOT.customers||[]).map(x=>String(x.customer_id)===String(id)?Object.assign({},x,{status}):x)},
    urung:()=>{BOOT.customers=bootLama},
    kirim:t=>send('webStatusPelanggan',t,id,aktif)})}
let PL_SRT={k:'',d:1}; // '' = urutan awal (menurut nama), tidak ada panah yang menyala
function plUrut(k){PL_SRT={k,d:PL_SRT.k===k?-PL_SRT.d:1};PL_PG.page=1;plSaring(true)}
function plGo(n){PL_PG.page+=n;plSaring(true)}
function plSize(v){pref('mj_size',v);PL_PG.size=Number(v);PL_PG.page=1;plSaring(true)}
function plReset(){PL_SRT={k:'',d:1};PL_FLT={};PL_SEL=new Set();PL_PG.page=1;PL_TEKS.forEach(c=>{const e=$('pl_f_'+c);if(e)e.value=''});plSaring()}
function plMuatUlang(){segarkan();listPelanggan()}

restoreSession();

/* ===== Simpan PDF (A4) dari tampilan cetak ===== */
let PDF_LIB=null;
function muatPdfLib(){
  if(window.html2pdf)return Promise.resolve();
  return PDF_LIB||(PDF_LIB=new Promise((ok,gagal)=>{const s=document.createElement('script');
    s.src='https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js';
    s.onload=ok;s.onerror=()=>{PDF_LIB=null;gagal(new Error('Pustaka PDF gagal dimuat. Periksa koneksi internet, lalu coba lagi.'))};
    document.head.appendChild(s)}));
}
function namaPdf(){
  const b=$('printBody'),judul=((b.querySelector('.pt')||{}).textContent||'Dokumen').trim(),
    no=((b.textContent.match(/No\. Transaksi\s*:\s*(\S+)/)||[])[1])||BUKTI_BUKA||((b.querySelector('.pinfo b')||{}).textContent||'').trim();
  return (judul+' '+no).replace(/[\\\/:*?"<>|]+/g,'-').replace(/\s+/g,' ').trim()+'.pdf';
}
async function simpanPdf(){
  const btn=$('pdfBtn'),body=$('printBody'),teks=btn.textContent;
  const sj=!!body.querySelector('.sj'),kertas=body.querySelector('.sj.nota,.sj[data-hvs]')?ukuranNota():UKURAN_KERTAS.continuous;
  btn.disabled=true;btn.textContent='Membuat PDF...';
  try{
    await muatPdfLib();
    body.classList.add('pdfmode');body.classList.toggle('pdfsj',sj);
    await html2pdf().set({margin:sj?kertas.margin:[12,8,12,8],filename:namaPdf(),image:{type:'jpeg',quality:.98},
      html2canvas:{scale:2,useCORS:true,scrollY:0,backgroundColor:'#ffffff'},
      jsPDF:{unit:'mm',format:sj?kertas.format:'a4',orientation:sj?kertas.arah:'portrait'},
      pagebreak:{mode:['css','legacy'],avoid:['tr','.psign']}}).from(body).save();
  }catch(e){alert((e&&e.message)||'Gagal membuat PDF.')}
  finally{body.classList.remove('pdfmode','pdfsj');btn.textContent=teks;btn.disabled=false}
}

/* HP: saat keyboard muncul, kotak yang sedang diisi digeser ke bagian layar yang masih terlihat. */
(function(){const vv=window.visualViewport;if(!vv||!matchMedia('(pointer:coarse)').matches)return;
  const h=document.documentElement;let penuh=innerHeight,lebar=innerWidth,jeda;
  const isian=el=>!!el&&el.matches('textarea,input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit]):not([type=file]):not([type=range]):not([type=color])');
  function geser(){const el=document.activeElement;if(!isian(el)||el.closest('.kb-list')||!h.classList.contains('kb'))return;
    el.scrollIntoView({block:'center'});
    const r=el.getBoundingClientRect(),sisa=r.top+r.height/2-(vv.offsetTop+vv.height/2);
    if(Math.abs(sisa)>40)scrollBy(0,sisa)}
  function atur(){if(innerWidth!==lebar){lebar=innerWidth;penuh=innerHeight}else penuh=Math.max(penuh,innerHeight);
    const buka=penuh-vv.height>150&&vv.scale<1.1;h.classList.toggle('kb',buka);
    // iPhone tidak mengecilkan halaman, jadi diberi ruang kosong di bawah setinggi keyboard.
    document.body.style.paddingBottom=buka&&innerHeight-vv.height>150?(innerHeight-vv.height)+'px':'';
    clearTimeout(jeda);if(buka)jeda=setTimeout(geser,120)}
  vv.addEventListener('resize',atur);
  document.addEventListener('focusin',e=>{if(isian(e.target)){clearTimeout(jeda);jeda=setTimeout(geser,300)}})})();

/* HP: sidebar terbuka ditutup lagi bila menyentuh di luarnya. Sentuhan itu tidak ikut menekan tombol di belakangnya. */
document.addEventListener('click',e=>{const s=document.getElementById('sidebar');
  if(!s||!s.classList.contains('open')||s.contains(e.target)||e.target.closest('.mobilemenu'))return;
  s.classList.remove('open');e.preventDefault();e.stopPropagation()},true);

/* HP: tombol kembali bawaan mundur satu langkah di dalam aplikasi, tidak langsung menutupnya. */
(function(){if(!diHp)return;let tunggu=0;
  const jaga=()=>{if(TOKEN&&!(history.state&&history.state.mj))history.pushState({mj:1},'')};
  const tampak=el=>!!el&&el.getClientRects().length>0;
  // Menutup/mundur satu lapis. Hasilnya false bila sudah di Dashboard dan tidak ada yang perlu ditutup.
  function mundur(){
    const d=[...document.querySelectorAll('.mjdlg')].pop();if(d){d.querySelector('.btns button').click();return true}
    const s=$('sidebar');if(s.classList.contains('open')){s.classList.remove('open');return true}
    if(!$('printOverlay').classList.contains('hidden')){closePrint();return true}
    if($('rg_pop')){rgTutup();return true}
    const b=[...$('content').querySelectorAll('button')].find(x=>x.id!=='im_batal'&&/^(← )?(Batal|Kembali)$/.test(x.textContent.trim())&&tampak(x));
    if(b){b.click();return true}
    if(store('mj_page')!=='dashboard'){go('dashboard',dbNav('dashboard'));return true}
    return false}
  addEventListener('popstate',()=>{if(!TOKEN)return;
    if(mundur())return jaga();
    kabar('Tekan sekali lagi untuk keluar.',null,2500);clearTimeout(tunggu);tunggu=setTimeout(jaga,2500)});
  // Browser HP hanya menghitung riwayat yang dibuat setelah layar disentuh.
  addEventListener('click',()=>{clearTimeout(tunggu);setTimeout(jaga,0)},true);
  addEventListener('touchend',()=>setTimeout(jaga,0),{passive:true,capture:true})})();

/* Customer di form Surat Jalan: kotak pilih berpencarian (kombo.js). Nilainya tetap di select d_customer. */
function pasangCustomerSJ(){const s=$('d_customer'),c=$('d_cust_cari');if(!s||!c)return;
  const asli=Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value');
  Object.defineProperty(s,'value',{configurable:true,get(){return asli.get.call(this)},
    set(v){asli.set.call(this,v);const o=this.options[this.selectedIndex];c.value=o&&o.value?o.text.replace(/\s+/g,' ').trim():''}})}
function pilihCustomerSJ(nama){const s=$('d_customer');
  const o=[...s.options].find(o=>o.value&&o.text.replace(/\s+/g,' ').trim()===nama);
  s.value=o?o.value:'';customerChanged()}
