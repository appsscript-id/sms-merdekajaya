/* Impor Surat Jalan & Nota dari file Excel (sheet "Data"). */
(function(){
const KOLOM=[ // kunci, label, wajib, nama judul kolom yang dikenali
  ['sj','No. Surat Jalan',1,['nosurat','nosuratjalan','nomorsuratjalan','suratjalan','nosj','nomorsj','sj']],
  ['tanggal','Tanggal SJ',1,['tanggal','tgl','tanggalsj','tglsj']],
  ['nama','Pelanggan',1,['nama','pelanggan','namapelanggan','customer','namacustomer']],
  ['uraian','Uraian barang',1,['uraian','namabarang','barang']],
  ['qty','Qty',1,['qty','jumlahbarang','banyaknya','kuantitas']],
  ['satuan','Satuan',0,['satuan','sat']],
  ['ukuran','Ukuran',0,['ukuran']],
  ['harga','Harga satuan',0,['harga','hargasatuan']],
  ['faktur','No. Nota',0,['faktur','nofaktur','nota','nonota','invoice','noinvoice']],
  ['tgl_nota','Tanggal Nota',0,['tglnota','tanggalnota','tglfaktur','tanggalfaktur']],
  ['po','PO',0,['po','nopo','customerpo']],
  ['sj_customer','SJ Customer',0,['sjcustomer','sjcust','sjpelanggan','sj']],
  ['sopir','Sopir',0,['sopir','supir','driver','namasopir']],
  ['keterangan','Keterangan',0,['keterangan','ket']]
];
const BULAN={jan:1,feb:2,peb:2,mar:3,apr:4,mei:5,may:5,jun:6,jul:7,agu:8,agt:8,ags:8,aug:8,sep:9,okt:10,oct:10,nov:11,nop:11,des:12,dec:12};
let TABEL=[],PETA={},SIAP=null,AWAL=0;
const bersih=s=>String(s).toLowerCase().replace(/[^a-z0-9]/g,'');

const PUSTAKA='https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js';
function muatPustaka(){
  return window.XLSX?Promise.resolve():new Promise((ok,no)=>{const x=document.createElement('script');x.src=PUSTAKA;x.onload=ok;
    x.onerror=()=>{x.remove();no(new Error('Pembaca Excel gagal dimuat. Periksa koneksi internet.'))};document.head.appendChild(x)});
}
function tanggalISO(s){
  if(typeof s==='number')return new Date(Date.UTC(1899,11,30)+Math.floor(s)*864e5).toISOString().slice(0,10); // nomor seri Excel
  s=String(s).trim().toLowerCase();if(!s)return '';
  let y,m,d,x;
  if((x=s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/))){y=+x[1];m=+x[2];d=+x[3]}
  else if((x=s.match(/^(\d{1,2})[\/\-. ]+(\d{1,2}|[a-z]+)[\/\-. ]+(\d{2}|\d{4})$/))){
    d=+x[1];m=/\d/.test(x[2])?+x[2]:BULAN[x[2].slice(0,3)];y=+x[3];if(y<100)y+=2000}
  else return 'SALAH';
  const t=new Date(Date.UTC(y,m-1,d));
  return t.getUTCMonth()===m-1&&t.getUTCDate()===d?t.toISOString().slice(0,10):'SALAH';
}
function nilaiAngka(s){
  if(typeof s==='number')return s;
  s=String(s).replace(/rp|\s/gi,'').replace(/,-$/,'');
  if(s===''||s==='-')return '';
  if(/^\d{1,3}(\.\d{3})+$/.test(s)||/^\d{1,3}(,\d{3})+$/.test(s))return Number(s.replace(/[.,]/g,''));
  const koma=s.lastIndexOf(','),titik=s.lastIndexOf('.');
  s=koma>titik?s.replace(/\./g,'').replace(',','.'):s.replace(/,/g,'');
  const n=Number(s);return isNaN(n)?-1:n; // -1 = tidak valid, ditolak server
}
function susun(mulai){
  const semua=[];
  TABEL.slice(1).forEach((sel,i)=>{
    const isi=k=>PETA[k]>=0?sel[PETA[k]]??'':'';
    if(!String(isi('uraian')).trim()&&!String(isi('sj')).trim())return;
    const r={baris:AWAL+i+2};
    KOLOM.forEach(([k])=>r[k]=String(isi(k)).trim());
    r.tanggal=tanggalISO(isi('tanggal'));
    r.tgl_nota=tanggalISO(isi('tgl_nota'));if(r.tgl_nota==='SALAH')r.tgl_nota='';
    r.qty=nilaiAngka(isi('qty'));r.harga=nilaiAngka(isi('harga'));if(r.harga===0)r.harga='';
    if(r.faktur==='-'||r.faktur==='0')r.faktur='';
    semua.push(r);
  });
  // Ambil mulai tanggal terpilih, berikut baris lain yang satu Nota atau satu Surat Jalan.
  const kunci=(r,k)=>r[k]?k+r.tanggal.slice(0,4)+'|'+r[k].toUpperCase():'';
  const ikut=new Set();
  semua.forEach(r=>{if(r.tanggal>=mulai&&r.tanggal!=='SALAH')['faktur','sj'].forEach(k=>ikut.add(kunci(r,k)))});
  ikut.delete('');
  return semua.filter(r=>(r.tanggal>=mulai&&r.tanggal!=='SALAH')||ikut.has(kunci(r,'faktur'))||ikut.has(kunci(r,'sj')));
}
function batal(){SIAP=null;const h=$('im_hasil');if(h)h.innerHTML=''}

function halaman(){
  TABEL=[];PETA={};SIAP=null;
  const d=new Date(),awalBulan=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-01';
  $('content').innerHTML=header('Impor dari Excel','Pilih file Excel Anda. Data dibaca dari sheet "Data". Simpan dulu file di Excel sebelum dipilih.')+
  `<div class="panel"><div class="formgrid"><div class="field"><label>1. Pilih file Excel</label><input id="im_file" type="file" accept=".xlsx,.xlsm,.xlsb,.xls"></div>
  <div class="field"><label>2. Ambil data mulai tanggal</label><input id="im_mulai" type="date" value="${awalBulan}"></div></div>
  <div id="im_peta"></div><div class="actions"><button id="im_periksa">3. Periksa Data</button></div><div id="im_hasil"></div></div>`;
  $('im_file').onchange=baca;$('im_mulai').onchange=batal;$('im_periksa').onclick=periksa;
}
async function baca(){
  batal();TABEL=[];$('im_peta').innerHTML='';
  const input=$('im_file'),file=input.files[0];if(!file)return;
  $('im_hasil').innerHTML='<p class="muted">Membaca file...</p>';
  try{
    await muatPustaka();
    const buku=XLSX.read(await file.arrayBuffer(),{type:'array'});
    if(input!==$('im_file')||input.files[0]!==file)return;
    const nama=buku.SheetNames.find(n=>n.trim().toLowerCase()==='data');
    if(!nama)throw new Error('Sheet "Data" tidak ditemukan di file ini.');
    const lembar=buku.Sheets[nama],isi=XLSX.utils.sheet_to_json(lembar,{header:1,raw:true,defval:'',blankrows:true});
    const j=isi.slice(0,10).findIndex(b=>b.some(v=>bersih(v)==='uraian'));
    if(j<0)throw new Error('Baris judul kolom (Uraian, No. Surat, ...) tidak ditemukan.');
    TABEL=isi.slice(j);AWAL=XLSX.utils.decode_range(lembar['!ref']).s.r+j;
    cocokkan();$('im_hasil').innerHTML='<p class="muted">File terbaca. Klik "Periksa Data".</p>';
  }catch(e){if($('im_hasil'))$('im_hasil').innerHTML=`<p class="error">${esc(e.message)}</p>`}
}
function cocokkan(){
  const judul=Array.from(TABEL[0],v=>bersih(v??''));
  let simpanan={};try{simpanan=JSON.parse(pref('mj_impor')||'{}')}catch(e){}
  PETA={};
  KOLOM.forEach(([k,,,nama])=>{
    const bebas=x=>x>=0&&!Object.values(PETA).includes(x);
    let i=simpanan[k]?judul.indexOf(simpanan[k]):-1;
    // Urutan nama menentukan prioritas; satu kolom tidak dipakai dua kali.
    if(!bebas(i))i=nama.map(n=>judul.indexOf(n)).find(bebas)??-1;
    PETA[k]=i});
  const kurang=KOLOM.some(([k,,w])=>w&&!(PETA[k]>=0));
  $('im_peta').innerHTML=`<details${kurang?' open':''}><summary class="muted">Pengaturan kolom (biasanya tidak perlu diubah)</summary><div class="ivgrid">`+
    KOLOM.map(([k,label,wajib])=>`<div class="field"><label>${label}${wajib?' *':''}</label><select data-k="${k}"><option value="-1">— tidak ada —</option>${judul.map((_,i)=>`<option value="${i}"${PETA[k]===i?' selected':''}>${esc(TABEL[0][i]||'Kolom ke-'+(i+1))}</option>`).join('')}</select></div>`).join('')+`</div></details>`;
  $('im_peta').querySelectorAll('select').forEach(x=>x.onchange=()=>{PETA[x.dataset.k]=+x.value;batal()});
}
async function periksa(){
  batal();
  if(!TABEL.length)return alert('Pilih file Excel dulu.');
  const kurang=KOLOM.filter(([k,,w])=>w&&!(PETA[k]>=0)).map(x=>x[1]);
  if(kurang.length)return alert('Pilih dulu kolom di "Pengaturan kolom": '+kurang.join(', '));
  const mulai=$('im_mulai').value;
  if(!mulai)return alert('Isi tanggal mulai.');
  const rows=susun(mulai);
  if(!rows.length)return alert('Tidak ada data mulai tanggal tersebut.');
  if(rows.length>1000)return alert(rows.length+' baris terlalu banyak (maksimal 1.000). Pilih tanggal mulai yang lebih baru.');
  const ingat={};KOLOM.forEach(([k])=>{if(PETA[k]>=0)ingat[k]=bersih(TABEL[0][PETA[k]])});pref('mj_impor',JSON.stringify(ingat));
  const tombol=$('im_periksa'),tabel=TABEL;tombol.disabled=true;$('im_hasil').innerHTML='<p class="muted">Memeriksa...</p>';
  try{
    const h=await api('webImportExcel',TOKEN,rows,false);
    if(tombol!==$('im_periksa')||tabel!==TABEL||$('im_mulai').value!==mulai)return;
    SIAP=rows;tampil(h,rows);
  }catch(e){if($('im_hasil'))$('im_hasil').innerHTML=`<p class="error">${esc(e.message)}</p>`}
  finally{tombol.disabled=false}
}
function tampil(h,rows){
  const daftar=a=>a.length?esc(a.join(', ')):'-';
  const beda=h.beda||[],ada=h.sj_baru.length||h.nota_baru.length||beda.length;
  const tgl=t=>t.split('-').reverse().join('/');
  const sisi=(judul,x)=>`<div style="min-width:0"><b>${judul}</b><div class="muted">${esc(x.nama)} · ${esc(tgl(x.tanggal))}<br>PO: ${esc(x.po||'-')} · SJ Customer: ${esc(x.sj_customer||'-')}</div><div class="tablewrap"><table><thead><tr><th>Uraian</th><th>Ukuran</th><th>Qty</th><th>Harga</th></tr></thead><tbody>`+
    x.items.map(i=>`<tr><td>${esc(i.uraian)}</td><td>${esc(i.ukuran)}</td><td>${esc(angkaTeks(i.qty))} ${esc(i.satuan)}</td><td>${i.harga?esc(angkaTeks(i.harga)):'-'}</td></tr>`).join('')+`</tbody></table></div></div>`;
  const konflik=beda.map((b,n)=>`<div class="panel"><b>Surat Jalan ${esc(b.sj)} berubah di Excel</b><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:12px;margin:10px 0">${sisi('Di aplikasi sekarang',b.lama)}${sisi('Di Excel',b.baru)}</div><label style="display:flex;gap:8px;align-items:center;font-weight:bold"><input type="checkbox" data-ganti="${n}" style="width:auto"> Ganti dengan data Excel</label></div>`).join('');
  $('im_hasil').innerHTML=`<div class="note"><b>Belum disimpan.</b><br>Surat Jalan baru (${h.sj_baru.length}): ${daftar(h.sj_baru)}<br>Nota baru (${h.nota_baru.length}): ${daftar(h.nota_baru)}<br>Barang baru: ${h.barang_baru}<br>Sudah ada di aplikasi, dilewati: ${h.sj_sudah_ada} Surat Jalan, ${h.nota_sudah_ada} Nota</div>`+
  (h.masalah.length?`<p class="error"><b>Perlu diperhatikan (${h.masalah.length}):</b><br>${h.masalah.map(esc).join('<br>')}</p>`:'')+
  konflik+`<p class="muted">Contoh ${Math.min(rows.length,10)} baris terakhir:</p><div class="tablewrap"><table><thead><tr><th>SJ</th><th>Tanggal</th><th>Pelanggan</th><th>Uraian</th><th>Qty</th><th>Harga</th><th>Nota</th></tr></thead><tbody>`+
  rows.slice(-10).map(r=>`<tr><td>${esc(r.sj)}</td><td>${esc(r.tanggal==='SALAH'?'tidak terbaca':r.tanggal.split('-').reverse().join('/'))}</td><td>${esc(r.nama)}</td><td>${esc(r.uraian)}</td><td>${esc(angkaTeks(r.qty))}</td><td>${esc(angkaTeks(r.harga))}</td><td>${esc(r.faktur)}</td></tr>`).join('')+
  `</tbody></table></div>`+(ada?`<div class="actions"><button id="im_simpan">4. Simpan ke Aplikasi</button></div>`:'');
  if(ada)$('im_simpan').onclick=()=>simpan(h);
}
async function simpan(periksaan){
  const rows=SIAP;if(!rows)return;
  const ganti={},nomor=[];
  $('im_hasil').querySelectorAll('[data-ganti]:checked').forEach(c=>{const b=periksaan.beda[+c.dataset.ganti];ganti[b.kunci]=b.tanda;nomor.push(b.sj)});
  if(!nomor.length&&!periksaan.sj_baru.length&&!periksaan.nota_baru.length)return alert('Centang dulu "Ganti dengan data Excel".');
  if(!await konfirmasi((nomor.length?'Isi Surat Jalan '+nomor.join(', ')+' akan DIGANTI dengan data Excel.\n':'')+'Simpan ke aplikasi?')||SIAP!==rows)return;
  const tombol=$('im_simpan');tombol.disabled=true;tombol.textContent='Menyimpan...';
  try{
    const h=await api('webImportExcel',TOKEN,rows,true,ganti);
    alert(`Tersimpan: ${h.sj_baru.length} Surat Jalan baru, ${(h.sj_diganti||[]).length} diganti, ${h.nota_baru.length} Nota.`);
    halaman();
  }catch(e){alert(e.message+'\nKlik "Periksa Data" lagi untuk melihat apa yang sudah masuk.');batal()}
}

TITLES.impor='Impor Excel';
const goAsli=window.go;
window.go=async function(page,btn){
  if(page!=='impor')return goAsli(page,btn);
  document.querySelectorAll('.nav button').forEach(x=>x.classList.remove('active'));if(btn)btn.classList.add('active');
  $('title').textContent=TITLES.impor;$('sidebar').classList.remove('open');store('mj_page','impor');halaman();
};
})();
