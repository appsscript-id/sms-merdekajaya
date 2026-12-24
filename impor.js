/* Impor Surat Jalan & Nota dari file Excel (sheet "Data"). */
(function(){
const KOLOM=[ // kunci, label, wajib, nama judul kolom yang dikenali
  ['sj','No. Surat Jalan',1,['nosurat','nosuratjalan','nomorsuratjalan','suratjalan','nosj','nomorsj','sj']],
  ['tanggal','Tanggal SJ',1,['tanggal','tgl','tanggalsj','tglsj']],
  ['nama','Customer',1,['nama','pelanggan','namapelanggan','customer','namacustomer']],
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
let TABEL=[],PETA={},SIAP=null,AWAL=0,VERSI=0,JALAN=false;
const BAGIAN=500,MAKS=1000; // baris per kiriman; server menerima paling banyak 1.000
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
function susun(mulai,sampai){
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
  // Ambil baris yang tanggalnya di antara 'mulai' dan 'sampai', berikut baris lain yang satu Nota atau satu Surat Jalan.
  const dalam=r=>r.tanggal!=='SALAH'&&r.tanggal>=mulai&&r.tanggal<=sampai;
  const kunci=(r,k)=>r[k]?k+r.tanggal.slice(0,4)+'|'+r[k].toUpperCase():'';
  const ikut=new Set();
  semua.forEach(r=>{if(dalam(r))['faktur','sj'].forEach(k=>ikut.add(kunci(r,k)))});
  ikut.delete('');
  return semua.filter(r=>dalam(r)||ikut.has(kunci(r,'faktur'))||ikut.has(kunci(r,'sj')));
}
// Pecah menjadi beberapa kiriman. Baris yang satu Nota atau satu Surat Jalan tidak pernah dipisah.
function bagi(rows){
  const induk=rows.map((_,i)=>i),akar=i=>{while(induk[i]!==i)i=induk[i]=induk[induk[i]];return i},gabung=(a,b)=>{induk[akar(a)]=akar(b)};
  const pertama=new Map();let tahun='';
  rows.forEach((r,i)=>{
    if(/^\d{4}/.test(r.tanggal))tahun=r.tanggal.slice(0,4);
    const kunci=['faktur','sj'].filter(k=>r[k]).map(k=>k+tahun+'|'+r[k].toUpperCase());
    if(!kunci.length&&i)gabung(i,i-1); // baris lanjutan tanpa nomor ikut baris di atasnya
    kunci.forEach(k=>pertama.has(k)?gabung(i,pertama.get(k)):pertama.set(k,i));
  });
  const kelompok=new Map();
  rows.forEach((r,i)=>{const a=akar(i);if(!kelompok.has(a))kelompok.set(a,[]);kelompok.get(a).push(r)});
  const hasil=[];let isi=[];
  kelompok.forEach(k=>{
    if(k.length>MAKS)throw new Error('Surat Jalan '+k[0].sj+' / Nota '+(k[0].faktur||'-')+' terhubung dengan '+k.length+' baris (maksimal 1.000). Periksa nomor yang sama di Excel.');
    if(isi.length&&isi.length+k.length>BAGIAN){hasil.push(isi);isi=[]}
    isi.push(...k);
  });
  if(isi.length)hasil.push(isi);
  return hasil;
}
function jumlahkan(daftar){
  const h={};
  ['sj_baru','nota_baru','sj_diganti','beda','masalah','harga_diisi','header_beda'].forEach(k=>h[k]=daftar.flatMap(x=>x[k]||[]));
  ['barang_baru','sj_sudah_ada','nota_sudah_ada','harga_diubah','header_diubah'].forEach(k=>h[k]=daftar.reduce((n,x)=>n+Number(x[k]||0),0));
  h.masalah=[...new Set(h.masalah)];
  return h;
}
const ringkas=(a,n)=>a.slice(0,n).join(', ')+(a.length>n?', dan '+(a.length-n)+' lainnya':'');
function batal(){VERSI++;SIAP=null;const h=$('im_hasil');if(h)h.innerHTML=''}

const IMP_CSS=`
.imp{max-width:940px;margin:0 auto;padding:6px 0 40px}
.imp-hero{text-align:center;margin:4px 0 26px}
.imp-ikon{width:68px;height:68px;margin:0 auto 14px;border-radius:20px;display:grid;place-items:center;color:#fff;
  background:linear-gradient(135deg,#3b6fe0,#2858c7 55%,#17306f);box-shadow:0 12px 28px #2858c73d}
.imp-hero h1{margin:0 0 6px;font-size:26px;letter-spacing:.2px}
.imp-hero p{margin:0 auto;max-width:540px;color:var(--muted);line-height:1.55}
.imp-langkah{display:flex;justify-content:center;gap:0;margin:22px auto 0;max-width:640px}
.imp-langkah div{flex:1;text-align:center;position:relative;font-size:12px;color:#9aa6b8;font-weight:600}
.imp-langkah div::before{content:attr(data-n);display:grid;place-items:center;width:30px;height:30px;margin:0 auto 7px;border-radius:50%;
  background:#fff;border:2px solid #d5dcea;color:#9aa6b8;position:relative;z-index:1;transition:.25s}
.imp-langkah div::after{content:"";position:absolute;top:14px;left:calc(50% + 17px);right:calc(-50% + 17px);height:2px;background:#d5dcea;transition:.25s}
.imp-langkah div:last-child::after{display:none}
.imp-langkah .on{color:var(--blue)}.imp-langkah .on::before{border-color:var(--blue);color:var(--blue);box-shadow:0 0 0 4px #2858c71f}
.imp-langkah .ok{color:var(--green)}.imp-langkah .ok::before{content:"✓";background:var(--green);border-color:var(--green);color:#fff}
.imp-langkah .ok::after{background:var(--green)}
.imp-kartu{display:grid;grid-template-columns:1.35fr 1fr;gap:18px}
.imp-k{background:#fff;border:1px solid var(--line);border-radius:18px;padding:22px;box-shadow:0 10px 30px #17294312}
.imp-k h3{margin:0 0 4px;font-size:15px;display:flex;align-items:center;gap:9px}
.imp-k h3 i{font-style:normal;display:grid;place-items:center;width:24px;height:24px;border-radius:8px;background:#eaf0fa;color:var(--blue);font-size:12px}
.imp-k small{display:block;color:var(--muted);margin-bottom:14px;line-height:1.5}
.imp-drop{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;text-align:center;cursor:pointer;min-height:150px;padding:18px;
  border:2px dashed #b9c6e0;border-radius:14px;background:#f7f9fd;color:var(--muted);transition:.2s}
.imp-drop:hover,.imp-drop.tarik{border-color:var(--blue);background:#eef3fd;color:var(--blue)}
.imp-drop svg{width:34px;height:34px;color:var(--blue)}
.imp-drop b{color:var(--ink);font-size:14px;overflow-wrap:anywhere}
.imp-drop span{font-size:12px;font-weight:400}
.imp .imp-k input[type=date]{text-align:left}
.imp-drop.isi{border-style:solid;border-color:#9fd8bf;background:#f1faf6}
.imp-drop.isi svg{color:var(--green)}
.imp input[type=file]{position:absolute;width:1px;height:1px;opacity:0;pointer-events:none}
.imp input[type=file]:focus-visible+.imp-drop{outline:3px solid #2858c72b}
.imp .imp-k input[type=date]{width:100%;padding:12px 13px;border:1px solid var(--line);border-radius:11px;background:#f7f9fd}
.imp .imp-k input[type=date]:focus{outline:0;border-color:var(--blue);box-shadow:0 0 0 3px #2858c72b;background:#fff}
.imp-aksi{margin-top:20px;display:flex;justify-content:center}
.imp-aksi button{min-width:260px;padding:14px 26px;border-radius:13px;font-size:15px;background:linear-gradient(135deg,#3b6fe0,#2858c7);
  box-shadow:0 10px 22px #2858c744;transition:.2s}
.imp-aksi button:hover{transform:translateY(-1px);box-shadow:0 14px 26px #2858c755}
.imp-aksi button:disabled{opacity:.6;transform:none;cursor:wait}
.imp-hasil{margin-top:22px}
.imp-hasil:empty{display:none}
.imp-hasil>.note,.imp-hasil>.error{border-radius:14px}
.imp-tips{margin-top:18px;text-align:center;color:var(--muted);font-size:12px}
@media(max-width:760px){.imp-kartu{grid-template-columns:1fr}.imp-hero h1{font-size:22px}.imp-aksi button{width:100%}.imp-langkah div{font-size:11px}}
@media(prefers-reduced-motion:reduce){.imp *{transition:none!important}}`;

function halaman(){
  TABEL=[];PETA={};SIAP=null;VERSI++;
  if(!document.getElementById('impCss')){const c=document.createElement('style');c.id='impCss';c.textContent=IMP_CSS;document.head.appendChild(c)}
  const d=new Date(),p2=n=>String(n).padStart(2,'0'),awalBulan=d.getFullYear()+'-'+p2(d.getMonth()+1)+'-01',hariIni=d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());
  $('content').innerHTML=`<div class="imp">
  <div class="imp-hero"><div class="imp-ikon"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h6M9 9h2"/></svg></div>
    <h1>Impor dari Excel</h1><p>Masukkan Surat Jalan dan Nota dari file Excel ke aplikasi. Data dibaca dari sheet <b>"Data"</b>. Simpan dulu file di Excel sebelum dipilih.</p>
    <div class="imp-langkah" id="im_langkah"><div data-n="1">Pilih file</div><div data-n="2">Atur tanggal</div><div data-n="3">Periksa data</div><div data-n="4">Simpan</div></div></div>
  <div class="imp-kartu">
    <div class="imp-k"><h3><i>1</i>File Excel</h3><small>Tarik file ke kotak ini, atau klik untuk memilih. Format .xlsx, .xlsm, .xlsb, atau .xls.</small>
      <div class="field" style="position:relative;margin:0"><input id="im_file" type="file" accept=".xlsx,.xlsm,.xlsb,.xls">
      <label for="im_file" class="imp-drop" id="im_drop"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M17 8l-5-5-5 5"/><path d="M12 3v12"/></svg><b id="im_nama">Pilih atau tarik file ke sini</b><span id="im_info">Belum ada file dipilih</span></label></div></div>
    <div class="imp-k"><h3><i>2</i>Periode data</h3><small>Hanya baris dengan tanggal di antara dua tanggal ini (termasuk keduanya) yang diambil.</small>
      <div class="field" style="margin:0 0 10px"><label>Dari tanggal</label><input id="im_mulai" type="date" value="${awalBulan}"></div>
      <div class="field" style="margin:0"><label>Sampai tanggal</label><input id="im_sampai" type="date" value="${hariIni}"></div></div></div>
  <div id="im_peta"></div>
  <div class="imp-aksi"><button id="im_periksa">Periksa Data</button></div>
  <div class="imp-hasil" id="im_hasil"></div>
  <div class="imp-tips">Data baru tidak langsung disimpan. Anda bisa memeriksa hasilnya dulu sebelum menyimpan.</div></div>`;
  $('im_file').onchange=function(){tampilFile();baca()};$('im_mulai').onchange=batal;$('im_sampai').onchange=batal;$('im_periksa').onclick=periksa;
  const drop=$('im_drop');
  ['dragenter','dragover'].forEach(e=>drop.addEventListener(e,x=>{x.preventDefault();drop.classList.add('tarik')}));
  ['dragleave','drop'].forEach(e=>drop.addEventListener(e,x=>{x.preventDefault();drop.classList.remove('tarik')}));
  drop.addEventListener('drop',x=>{const f=x.dataTransfer&&x.dataTransfer.files;if(f&&f.length){$('im_file').files=f;$('im_file').dispatchEvent(new Event('change'))}});
  new MutationObserver(langkah).observe($('im_hasil'),{childList:true,subtree:true});
  langkah();
}
function tampilFile(){
  const f=$('im_file')&&$('im_file').files[0],drop=$('im_drop');if(!drop)return;
  drop.classList.toggle('isi',!!f);
  $('im_nama').textContent=f?f.name:'Pilih atau tarik file ke sini';
  $('im_info').textContent=f?(f.size/1024<1024?Math.round(f.size/1024)+' KB':(f.size/1048576).toFixed(1)+' MB')+' · klik untuk mengganti':'Belum ada file dipilih';
  langkah();
}
// Penanda langkah: file dipilih -> 2, setelah diperiksa -> 4 (siap simpan).
function langkah(){
  const w=$('im_langkah');if(!w)return;
  const file=$('im_file')&&$('im_file').files.length,hasil=$('im_hasil')?$('im_hasil').innerHTML:'';
  const n=!file?1:/im_simpan|Belum disimpan/.test(hasil)?4:2;
  [...w.children].forEach((e,i)=>{e.className=i+1<n?'ok':i+1===n?'on':''});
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
  const mulai=$('im_mulai').value,sampai=$('im_sampai').value;
  if(!mulai)return alert('Isi tanggal mulai.');
  if(!sampai)return alert('Isi tanggal sampai.');
  if(sampai<mulai)return alert('Tanggal sampai tidak boleh lebih kecil dari tanggal mulai.');
  const rows=susun(mulai,sampai);
  if(!rows.length)return alert('Tidak ada data pada periode tersebut.');
  // Baris di luar periode yang ikut diambil karena satu Nota / satu Surat Jalan dengan baris di dalam periode.
  const ikutLuar=rows.filter(r=>!(r.tanggal!=='SALAH'&&r.tanggal>=mulai&&r.tanggal<=sampai)).length;
  let bagian;try{bagian=bagi(rows)}catch(e){return alert(e.message)}
  const ingat={};KOLOM.forEach(([k])=>{if(PETA[k]>=0)ingat[k]=bersih(TABEL[0][PETA[k]])});pref('mj_impor',JSON.stringify(ingat));
  if(JALAN)return alert('Impor sebelumnya masih berjalan. Tunggu sampai selesai.');
  const tombol=$('im_periksa'),versi=VERSI,masih=()=>versi===VERSI&&tombol===$('im_periksa');tombol.disabled=true;
  try{
    const hasil=[];
    for(let n=0;n<bagian.length;n++){
      $('im_hasil').innerHTML=`<p class="muted">Memeriksa ${rows.length} baris... bagian ${n+1} dari ${bagian.length}</p>`;
      hasil.push(await api('webImportExcel',TOKEN,bagian[n],false));
      if(!masih())return;
    }
    SIAP=rows;tampil(jumlahkan(hasil),rows,bagian.map((b,n)=>({rows:b,h:hasil[n]})));
    if(ikutLuar&&masih())$('im_hasil').insertAdjacentHTML('afterbegin',`<p class="muted">Periode ${mulai.split('-').reverse().join('/')} s/d ${sampai.split('-').reverse().join('/')}. ${ikutLuar} baris bertanggal di luar periode ikut diambil karena satu Nota atau satu Surat Jalan dengan baris di dalam periode.</p>`);
  }catch(e){if(masih())$('im_hasil').innerHTML=`<p class="error">${esc(e.message)}</p>`}
  finally{tombol.disabled=false}
}
// Cari bagian yang berbeda; aturannya mengikuti pemeriksaan di server.
function banding(lama,baru,adaNota){
  const rapi=v=>String(v??'').trim().replace(/\s+/g,' '),teks=v=>rapi(v).toUpperCase(),tgl=t=>String(t).split('-').reverse().join('/');
  const ubah=[],kepala=new Set(),tandaLama=lama.items.map(()=>new Set()),tandaBaru=baru.items.map(()=>new Set());
  [['nama','Customer'],['tanggal','Tanggal'],['po','No. PO'],['sj_customer','SJ Customer']].forEach(([k,label])=>{
    // PO dan SJ Customer yang kosong di Excel tidak dianggap perubahan.
    if((k==='po'||k==='sj_customer')&&!baru[k])return;
    if(teks(lama[k])===teks(baru[k]))return;
    const v=x=>k==='tanggal'?tgl(x):x||'-';kepala.add(k);ubah.push(`${label}: ${v(lama[k])} → ${v(baru[k])}`)});
  const beda=(a,b)=>['uraian','ukuran','qty','satuan','harga'].filter(k=>{
    if(k==='qty')return Number(a.qty)!==Number(b.qty);
    if(k==='harga')return !!b.harga&&Number(a.harga)!==Number(b.harga)&&!(!a.harga&&adaNota);
    const f=k==='uraian'||k==='ukuran'?rapi:teks;return f(a[k])!==f(b[k])}); // uraian & ukuran: huruf besar/kecil dibedakan
  const sisa=new Set(lama.items.map((_,i)=>i)),pasangan=[];
  // Pasangkan baris yang sama persis dulu, lalu yang uraiannya sama, lalu yang posisinya sama.
  [(a,b)=>!beda(a,b).length,(a,b)=>teks(a.uraian)===teks(b.uraian),(a,b,i,n)=>i===n].forEach(cocok=>baru.items.forEach((b,n)=>{
    if(pasangan[n]!==undefined)return;const i=[...sisa].find(i=>cocok(lama.items[i],b,i,n));
    if(i!==undefined){pasangan[n]=i;sisa.delete(i)}}));
  const NAMA={uraian:'Uraian',ukuran:'Ukuran',qty:'Qty',satuan:'Satuan',harga:'Harga'};
  baru.items.forEach((b,n)=>{const i=pasangan[n];
    if(i===undefined){tandaBaru[n].add('baris');ubah.push(`Barang baru di Excel (baris ${n+1}): ${b.uraian} ${b.ukuran}, qty ${angkaTeks(b.qty)}`);return}
    const a=lama.items[i];
    beda(a,b).forEach(k=>{tandaLama[i].add(k);tandaBaru[n].add(k);
      const v=x=>k==='qty'||k==='harga'?(x[k]?angkaTeks(x[k]):'-'):x[k]||'-';
      ubah.push(`Baris ${n+1} (${b.uraian}), ${NAMA[k]}: ${v(a)} → ${v(b)}`)})});
  sisa.forEach(i=>{const a=lama.items[i];tandaLama[i].add('baris');ubah.push(`Barang tidak ada di Excel (baris ${i+1} di aplikasi): ${a.uraian} ${a.ukuran}, qty ${angkaTeks(a.qty)}`)});
  return {ubah,kepala,tandaLama,tandaBaru};
}
function tampil(h,rows,bagian){
  const daftar=a=>a.length?esc(ringkas(a,50)):'-';
  const beda=h.beda||[],isiHarga=h.harga_diisi||[],isiHead=h.header_beda||[],ada=h.sj_baru.length||h.nota_baru.length||beda.length||isiHarga.length||isiHead.length;
  const tgl=t=>t.split('-').reverse().join('/');
  const warna=ya=>ya?' style="background:#ffe9a8;font-weight:bold"':'';
  const sisi=(judul,x,kepala,tanda)=>{const isi=(k,v)=>kepala.has(k)?`<mark style="background:#ffe9a8;color:inherit;font-weight:bold">${esc(v)}</mark>`:esc(v);
    return `<div style="min-width:0"><b>${judul}</b><div class="muted">${isi('nama',x.nama)} · ${isi('tanggal',tgl(x.tanggal))}<br>PO: ${isi('po',x.po||'-')} · SJ Customer: ${isi('sj_customer',x.sj_customer||'-')}</div><div class="tablewrap"><table><thead><tr><th>No</th><th>Uraian</th><th>Ukuran</th><th>Qty</th><th>Harga</th></tr></thead><tbody>`+
    x.items.map((i,n)=>{const t=tanda[n],w=(...k)=>warna(t.has('baris')||k.some(y=>t.has(y)));
      return `<tr><td${w()}>${n+1}</td><td${w('uraian')}>${esc(i.uraian)}</td><td${w('ukuran')}>${esc(i.ukuran)}</td><td${w('qty','satuan')}>${esc(angkaTeks(i.qty))} ${esc(i.satuan)}</td><td${w('harga')}>${i.harga?esc(angkaTeks(i.harga)):'-'}</td></tr>`}).join('')+`</tbody></table></div></div>`};
  const konflik=beda.map((b,n)=>{const d=banding(b.lama,b.baru,rows.some(r=>r.faktur&&String(r.sj).toUpperCase()===b.sj));
    return `<div class="panel"><b>Surat Jalan ${esc(b.sj)} berubah di Excel</b><div style="background:#fff4d6;border-radius:8px;padding:10px 12px;margin:10px 0;line-height:1.7;overflow-wrap:anywhere"><b>Yang berubah (${d.ubah.length}):</b><br>${d.ubah.map(u=>'• '+esc(u)).join('<br>')||'Tidak terlihat bedanya. Bandingkan kedua tabel di bawah.'}</div><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:12px;margin:10px 0">${sisi('Di aplikasi sekarang',b.lama,d.kepala,d.tandaLama)}${sisi('Di Excel',b.baru,d.kepala,d.tandaBaru)}</div><label style="display:flex;gap:8px;align-items:center;font-weight:bold"><input type="checkbox" data-ganti="${n}" style="width:auto"> Ganti dengan data Excel</label></div>`}).join('');
  $('im_hasil').innerHTML=`<div class="note"><b>Belum disimpan.</b><br>Surat Jalan baru (${h.sj_baru.length}): ${daftar(h.sj_baru)}<br>Nota baru (${h.nota_baru.length}): ${daftar(h.nota_baru)}<br>Barang baru: ${h.barang_baru}<br>Sudah ada di aplikasi, dilewati: ${h.sj_sudah_ada} Surat Jalan, ${h.nota_sudah_ada} Nota</div>`+
  isiHarga.map((x,n)=>{const tL=x.lama.items.map(()=>new Set()),tB=x.baru.items.map(()=>new Set());
    x.baris.forEach(b=>{if(tL[b.il])tL[b.il].add('harga');if(tB[b.ib])tB[b.ib].add('harga')});
    const ubah=x.baris.map(b=>`Harga ${esc(b.uraian)} ${esc(b.ukuran)}: ${b.lama?esc(angkaTeks(b.lama)):'-'} → ${esc(angkaTeks(b.harga))}`);
    return `<div class="panel"><b>Nota ${esc(x.nota)} · Surat Jalan ${esc(x.sj)}: harga berbeda antara aplikasi dan Excel</b><div style="background:#fff4d6;border-radius:8px;padding:10px 12px;margin:10px 0;line-height:1.7;overflow-wrap:anywhere"><b>Yang berubah (${x.baris.length}):</b><br>${ubah.map(u=>'• '+u).join('<br>')}<br><span class="muted">Hanya yang dicentang yang diubah. Total Nota ikut berubah.</span></div><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:12px;margin:10px 0">${sisi('Di aplikasi sekarang',x.lama,new Set(),tL)}${sisi('Di Excel',x.baru,new Set(),tB)}</div><label style="display:flex;gap:8px;align-items:center;font-weight:bold"><input type="checkbox" data-hganti="${n}" style="width:auto"> Ubah harga dengan data Excel</label></div>`}).join('')+
  isiHead.map((x,n)=>{const kosong=x.lama.items.map(()=>new Set()),kp=new Set(x.kepala),NM={po:'No. PO',sj_customer:'SJ Customer'};
    const ubah=x.kepala.map(k=>`${NM[k]}: ${esc(x.lama[k]||'-')} → ${esc(x.baru[k]||'-')}`);
    return `<div class="panel"><b>${x.nota?'Nota '+esc(x.nota)+' · ':''}Surat Jalan ${esc(x.sj)}: PO / SJ Customer berbeda antara aplikasi dan Excel</b><div style="background:#fff4d6;border-radius:8px;padding:10px 12px;margin:10px 0;line-height:1.7;overflow-wrap:anywhere"><b>Yang berubah (${x.kepala.length}):</b><br>${ubah.map(u=>'• '+u).join('<br>')}<br><span class="muted">Kolom yang kosong di Excel tidak dianggap perubahan.</span></div><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:12px;margin:10px 0">${sisi('Di aplikasi sekarang',x.lama,kp,kosong)}${sisi('Di Excel',x.baru,kp,x.baru.items.map(()=>new Set()))}</div><label style="display:flex;gap:8px;align-items:center;font-weight:bold"><input type="checkbox" data-pganti="${n}" style="width:auto"> Ubah dengan data Excel</label></div>`}).join('')+
  (h.masalah.length?`<p class="error"><b>Perlu diperhatikan (${h.masalah.length}):</b><br>${h.masalah.slice(0,100).map(x=>esc(istilah(x))).join('<br>')+(h.masalah.length>100?'<br>dan '+(h.masalah.length-100)+' lainnya':'')}</p>`:'')+
  konflik+`<p class="muted">Contoh ${Math.min(rows.length,10)} baris terakhir:</p><div class="tablewrap"><table><thead><tr><th>SJ</th><th>Tanggal</th><th>Customer</th><th>Uraian</th><th>Qty</th><th>Harga</th><th>Nota</th></tr></thead><tbody>`+
  rows.slice(-10).map(r=>`<tr><td>${esc(r.sj)}</td><td>${esc(r.tanggal==='SALAH'?'tidak terbaca':r.tanggal.split('-').reverse().join('/'))}</td><td>${esc(r.nama)}</td><td>${esc(r.uraian)}</td><td>${esc(angkaTeks(r.qty))}</td><td>${esc(angkaTeks(r.harga))}</td><td>${esc(r.faktur)}</td></tr>`).join('')+
  `</tbody></table></div>`+`<div class="actions"><button class="alt" id="im_batal" title="Batalkan impor dan kosongkan halaman ini">Batal</button>${ada?'<button id="im_simpan">4. Simpan ke Aplikasi</button>':''}</div>`;
  if(ada)$('im_simpan').onclick=()=>simpan(bagian);
  $('im_batal').onclick=()=>{if(JALAN)return alert('Penyimpanan sedang berjalan. Tunggu sampai selesai.');halaman()};
}
async function simpan(bagian){
  const rows=SIAP;if(!rows||JALAN)return;
  const dicentang=new Set([...$('im_hasil').querySelectorAll('[data-ganti]:checked')].map(c=>+c.dataset.ganti));
  const hCentang=new Set([...$('im_hasil').querySelectorAll('[data-hganti]:checked')].map(c=>c.dataset.hganti));let nHarga=0,hn=0,nHead=0,pn=0;
  const pCentang=new Set([...$('im_hasil').querySelectorAll('[data-pganti]:checked')].map(c=>c.dataset.pganti));
  // Hanya kirim bagian yang memang ada isinya untuk disimpan.
  let n=0;const kirim=[],nomor=[];
  bagian.forEach(({rows:isi,h})=>{
    const ganti={};
    (h.beda||[]).forEach(b=>{if(dicentang.has(n++)){ganti[b.kunci]=b.tanda;nomor.push(b.sj)}});
    (h.header_beda||[]).forEach(x=>{if(pCentang.has(String(pn++))){ganti[x.kunci]=x.tanda;nHead++}});
    (h.harga_diisi||[]).forEach(x=>{if(hCentang.has(String(hn++)))x.baris.forEach(b=>{ganti[b.kunci]=b.tanda;nHarga++})});
    if(Object.keys(ganti).length||h.sj_baru.length||h.nota_baru.length)kirim.push({isi,ganti});
  });
  if(!kirim.length)return alert('Centang dulu "Ganti dengan data Excel" atau "Ubah dengan data Excel".');
  if(!await konfirmasi((nomor.length?'Isi Surat Jalan '+ringkas(nomor,30)+' akan DIGANTI dengan data Excel.\n':'')+(nHarga?nHarga+' harga akan diubah sesuai Excel (total Nota ikut berubah).\n':'')+(nHead?nHead+' Surat Jalan akan diubah PO / SJ Customer-nya sesuai Excel.\n':'')+'Simpan ke aplikasi?')||SIAP!==rows||JALAN)return;
  const tombol=$('im_simpan'),hasil=[],tahan=e=>{e.preventDefault();e.returnValue=''};
  JALAN=true;tombol.disabled=true;addEventListener('beforeunload',tahan);
  const total=()=>{const h=jumlahkan(hasil);return `${h.sj_baru.length} Surat Jalan baru, ${h.sj_diganti.length} diganti, ${h.nota_baru.length} Nota baru`+(h.harga_diubah?`, ${h.harga_diubah} harga diubah`:'')+(h.header_diubah?`, ${h.header_diubah} PO/SJ Customer diubah`:'')};
  try{
    for(let i=0;i<kirim.length;i++){
      const teks=`Menyimpan bagian ${i+1} dari ${kirim.length}`;tombol.textContent=teks+'...';kabar(teks+'... jangan tutup halaman ini.',null,600000);
      hasil.push(await api('webImportExcel',TOKEN,kirim[i].isi,true,kirim[i].ganti));
    }
    kabar('Impor selesai.');alert(`Tersimpan: ${total()}.`);
    if(tombol===$('im_simpan'))halaman();
  }catch(e){
    kabar('Impor berhenti sebelum selesai.',null,10000);
    alert(`${e.message}\nBerhenti di bagian ${hasil.length+1} dari ${kirim.length}. Sudah tersimpan: ${total()}.\nKlik "Periksa Data" lagi untuk melihat apa yang sudah masuk, lalu simpan sisanya.`);
    if(tombol===$('im_simpan'))batal();
  }finally{JALAN=false;removeEventListener('beforeunload',tahan)}
}

TITLES.impor='Impor Excel';
const goAsli=window.go;
window.go=async function(page,btn){
  if(page!=='impor')return goAsli(page,btn);
  document.querySelectorAll('.nav button').forEach(x=>x.classList.remove('active'));if(btn)btn.classList.add('active');
  $('title').textContent=TITLES.impor;$('sidebar').classList.remove('open');store('mj_page','impor');halaman();
};
})();
