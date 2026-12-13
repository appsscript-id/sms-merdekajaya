/* Impor Surat Jalan & Nota dari Excel (tempel baris sheet "Data"). */
(function(){
const KOLOM=[ // kunci, label, wajib, nama judul kolom yang dikenali
  ['sj','No. Surat Jalan',1,['sj','nosj','nomorsj','suratjalan','nosuratjalan']],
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
  ['sj_customer','SJ Customer',0,['sjcustomer','sjcust','sjpelanggan']],
  ['sopir','Sopir',0,['sopir','supir','driver','namasopir']],
  ['keterangan','Keterangan',0,['keterangan','ket']]
];
const BULAN={jan:1,feb:2,peb:2,mar:3,apr:4,mei:5,may:5,jun:6,jul:7,agu:8,agt:8,ags:8,aug:8,sep:9,okt:10,oct:10,nov:11,nop:11,des:12,dec:12};
let TABEL=[],PETA={},SIAP=null;
const bersih=s=>String(s).toLowerCase().replace(/[^a-z0-9]/g,'');

// Teks salinan Excel: kolom dipisah tab, sel berisi baris baru diapit tanda kutip.
function pecah(teks){
  const hasil=[];let baris=[],sel='',kutip=false;
  for(let i=0;i<teks.length;i++){const c=teks[i];
    if(kutip){if(c==='"'){if(teks[i+1]==='"'){sel+='"';i++}else kutip=false}else sel+=c}
    else if(c==='"'&&sel===''&&/"(\t|\r?\n|$)/.test(teks.slice(i+1)))kutip=true;
    else if(c==='\t'){baris.push(sel);sel=''}
    else if(c==='\n'){baris.push(sel);hasil.push(baris);baris=[];sel=''}
    else if(c!=='\r')sel+=c}
  if(sel!==''||baris.length){baris.push(sel);hasil.push(baris)}
  return hasil;
}
function tanggalISO(s){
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
  s=String(s).replace(/rp|\s/gi,'').replace(/,-$/,'');
  if(s===''||s==='-')return '';
  if(/^\d{1,3}(\.\d{3})+$/.test(s)||/^\d{1,3}(,\d{3})+$/.test(s))return Number(s.replace(/[.,]/g,''));
  const koma=s.lastIndexOf(','),titik=s.lastIndexOf('.');
  s=koma>titik?s.replace(/\./g,'').replace(',','.'):s.replace(/,/g,'');
  const n=Number(s);return isNaN(n)?-1:n; // -1 = tidak valid, ditolak server
}
function susun(){
  const rows=[];
  TABEL.slice(1).forEach((sel,i)=>{
    if(!sel.some(v=>v.trim()))return;
    const r={baris:i+2};
    KOLOM.forEach(([k])=>r[k]=PETA[k]>=0?String(sel[PETA[k]]??'').trim():'');
    r.tanggal=tanggalISO(r.tanggal);
    r.tgl_nota=tanggalISO(r.tgl_nota);if(r.tgl_nota==='SALAH')r.tgl_nota='';
    r.qty=nilaiAngka(r.qty);r.harga=nilaiAngka(r.harga);
    if(r.faktur==='-'||r.faktur==='0')r.faktur='';
    rows.push(r);
  });
  return rows;
}
function batal(){SIAP=null;const h=$('im_hasil');if(h)h.innerHTML=''}

function halaman(){
  TABEL=[];PETA={};SIAP=null;
  $('content').innerHTML=header('Impor dari Excel','Salin baris di sheet "Data" beserta baris judul kolomnya, lalu tempel di bawah ini.')+
  `<div class="panel"><textarea id="im_teks" style="min-height:160px;white-space:pre;font-family:monospace;font-size:12px" placeholder="Tempel di sini (Ctrl+V). Baris pertama = judul kolom."></textarea>
  <div id="im_peta"></div><div id="im_hasil"></div></div>`;
  $('im_teks').addEventListener('input',baca);
}
function baca(){
  batal();TABEL=pecah($('im_teks').value);
  if(TABEL.length<2){$('im_peta').innerHTML='';return}
  const judul=TABEL[0].map(bersih);
  let simpanan={};try{simpanan=JSON.parse(pref('mj_impor')||'{}')}catch(e){}
  PETA={};
  KOLOM.forEach(([k,,,nama])=>{
    let i=simpanan[k]?judul.indexOf(simpanan[k]):-1;
    if(i<0)i=judul.findIndex(j=>nama.includes(j));
    PETA[k]=i});
  $('im_peta').innerHTML=`<p><b>Cocokkan kolom</b> <span class="muted">(* wajib)</span></p><div class="ivgrid">`+
    KOLOM.map(([k,label,wajib])=>`<div class="field"><label>${label}${wajib?' *':''}</label><select data-k="${k}"><option value="-1">— tidak ada —</option>${TABEL[0].map((j,i)=>`<option value="${i}"${PETA[k]===i?' selected':''}>${esc(j||'Kolom '+(i+1))}</option>`).join('')}</select></div>`).join('')+
    `</div><div class="actions"><button id="im_periksa">Periksa Data</button></div>`;
  $('im_peta').querySelectorAll('select').forEach(s=>s.onchange=()=>{PETA[s.dataset.k]=+s.value;batal()});
  $('im_periksa').onclick=periksa;
}
async function periksa(){
  batal();
  const kurang=KOLOM.filter(([k,,w])=>w&&!(PETA[k]>=0)).map(x=>x[1]);
  if(kurang.length)return alert('Pilih dulu kolom: '+kurang.join(', '));
  const rows=susun();
  if(!rows.length)return alert('Tidak ada baris data.');
  const ingat={};KOLOM.forEach(([k])=>{if(PETA[k]>=0)ingat[k]=bersih(TABEL[0][PETA[k]])});pref('mj_impor',JSON.stringify(ingat));
  const tombol=$('im_periksa'),teks=$('im_teks').value;tombol.disabled=true;$('im_hasil').innerHTML='<p class="muted">Memeriksa...</p>';
  try{
    const h=await api('webImportExcel',TOKEN,rows,false);
    if(!$('im_teks')||$('im_teks').value!==teks)return;
    SIAP=rows;tampil(h,rows);
  }catch(e){if($('im_hasil'))$('im_hasil').innerHTML=`<p class="error">${esc(e.message)}</p>`}
  finally{tombol.disabled=false}
}
function tampil(h,rows){
  const daftar=a=>a.length?esc(a.join(', ')):'-';
  const ada=h.sj_baru.length||h.nota_baru.length;
  $('im_hasil').innerHTML=`<div class="note"><b>Belum disimpan.</b><br>Surat Jalan baru (${h.sj_baru.length}): ${daftar(h.sj_baru)}<br>Nota baru (${h.nota_baru.length}): ${daftar(h.nota_baru)}<br>Barang baru: ${h.barang_baru}<br>Sudah ada di aplikasi, dilewati: ${h.sj_sudah_ada} Surat Jalan, ${h.nota_sudah_ada} Nota</div>`+
  (h.masalah.length?`<p class="error"><b>Tidak akan diimpor (${h.masalah.length}):</b><br>${h.masalah.map(esc).join('<br>')}</p>`:'')+
  `<p class="muted">Periksa tanggal dan angka (contoh ${Math.min(rows.length,10)} baris pertama):</p><div class="tablewrap"><table><thead><tr><th>SJ</th><th>Tanggal</th><th>Pelanggan</th><th>Uraian</th><th>Qty</th><th>Harga</th><th>Nota</th></tr></thead><tbody>`+
  rows.slice(0,10).map(r=>`<tr><td>${esc(r.sj)}</td><td>${esc(r.tanggal==='SALAH'?'tidak terbaca':r.tanggal.split('-').reverse().join('/'))}</td><td>${esc(r.nama)}</td><td>${esc(r.uraian)}</td><td>${esc(angkaTeks(r.qty))}</td><td>${esc(angkaTeks(r.harga))}</td><td>${esc(r.faktur)}</td></tr>`).join('')+
  `</tbody></table></div>`+(ada?`<div class="actions"><button id="im_simpan">Simpan ke Aplikasi</button></div>`:'');
  if(ada)$('im_simpan').onclick=simpan;
}
async function simpan(){
  const rows=SIAP;if(!rows||!await konfirmasi('Simpan data ini ke aplikasi?')||SIAP!==rows)return;
  const tombol=$('im_simpan');tombol.disabled=true;tombol.textContent='Menyimpan...';
  try{
    const h=await api('webImportExcel',TOKEN,rows,true);
    alert(`Tersimpan: ${h.sj_baru.length} Surat Jalan dan ${h.nota_baru.length} Nota.`+(h.masalah.length?`\n${h.masalah.length} data bermasalah tidak diimpor.`:''));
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
