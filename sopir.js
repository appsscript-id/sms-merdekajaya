/* ===== Halaman Data Sopir (menggantikan tabel lama) ===== */
(()=>{
const css=document.createElement('style');css.textContent=`
.sp-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:14px;margin-top:14px}
.sp-card{background:#fff;border:1px solid var(--line);border-radius:16px;padding:16px;box-shadow:0 4px 16px #1729430a;transition:.15s}
.sp-card:hover{transform:translateY(-3px);box-shadow:0 10px 24px #1729431f}.sp-card.off{opacity:.65}
.sp-atas{display:flex;gap:12px;align-items:center}.sp-atas>div:nth-child(2){flex:1;min-width:0}.sp-atas b{display:block;font-size:15px}.sp-atas small{color:var(--muted)}
.sp-ava{width:44px;height:44px;border-radius:50%;display:grid;place-items:center;color:#fff;font-weight:bold}
.sp-angka{display:grid;grid-template-columns:repeat(3,1fr);background:#f6f8fd;border-radius:10px;padding:10px;margin:14px 0;text-align:center}
.sp-angka b{display:block}.sp-angka small{color:var(--muted);font-size:10px}
.sp-aksi{display:flex;gap:6px;flex-wrap:wrap}.sp-aksi button{padding:6px 11px;font-size:12px}
.sp-awas{background:#fff4d6;color:#8a6100;border-radius:10px;padding:12px 14px;margin-top:14px;display:flex;gap:10px;flex-wrap:wrap;align-items:center}
.sp-awas button{padding:5px 10px;font-size:12px}.mjdlg .box .field{text-align:left}.mjdlg .box .field input,.mjdlg .box .field select{text-align:left;margin:0}`;
document.head.appendChild(css);

let D=[],SJ=[],F='semua',Q='';
const kc=v=>String(v||'').trim().replace(/\s+/g,' ').toUpperCase();
const aktif=d=>!['NONAKTIF','INACTIVE'].includes(kc(d.status));
const admin=()=>USER&&USER.role==='ADMIN';
const buka=()=>store('mj_page')==='drivers';

async function halaman(){
  $('content').innerHTML='<div class="muted">Mengambil data sopir...</div>';
  try{[D,SJ]=await Promise.all([api('webList',TOKEN,'Drivers'),api('webList',TOKEN,'Delivery_Header')]);
    if(!buka())return;BOOT.drivers=D;gambar()}
  catch(e){$('content').innerHTML=`<div class="panel">Gagal mengambil data: ${esc(e.message)}</div>`}
}
// Surat Jalan milik sopir: cocokkan ID; data lama tanpa ID dicocokkan lewat nama.
function milik(d){const utama=D.find(x=>kc(x.nama_sopir)===kc(d.nama_sopir));
  return SJ.filter(s=>s.driver_id?s.driver_id===d.driver_id:utama===d&&kc(s.driver_name)===kc(d.nama_sopir))}

function gambar(){
  const bulan=dISO(new Date()).slice(0,7),kembar={};D.forEach(d=>(kembar[kc(d.nama_sopir)]=kembar[kc(d.nama_sopir)]||[]).push(d));
  const ganda=Object.values(kembar).filter(g=>g.length>1),nAktif=D.filter(aktif).length;
  $('content').innerHTML=header('Data Sopir','Kelola sopir dan pantau pengirimannya.','<button onclick="spForm()">+ Tambah Sopir</button>')+
  `<div class="kps by-kpi"><div class="kps-k kps-total"><div class="kps-i"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-6 7-6s7 2 7 6M16 4a4 4 0 0 1 0 8M18 15c2.5.8 4 3 4 6"/></svg></div><div class="kps-t"><small>Total sopir</small><strong>${(D.length).toLocaleString('id-ID')}</strong><span>Semua data di daftar</span></div></div>
  <div class="kps-k"><div class="kps-i"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-6 7-6s7 2 7 6M16 11l2 2 4-4"/></svg></div><div class="kps-t"><small>Sopir aktif</small><strong>${(nAktif).toLocaleString('id-ID')}</strong><span>Bisa dipilih di Surat Jalan</span></div></div>
  <div class="kps-k"><div class="kps-i"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-6 7-6s7 2 7 6M17 9l5 5M22 9l-5 5"/></svg></div><div class="kps-t"><small>Nonaktif</small><strong>${(D.length-nAktif).toLocaleString('id-ID')}</strong><span>Tidak muncul di Surat Jalan baru</span></div></div>
  <div class="kps-k"><div class="kps-i"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 6h11v10H2zM13 10h4l4 3v3h-8"/><circle cx="6" cy="17" r="2"/><circle cx="17" cy="17" r="2"/></svg></div><div class="kps-t"><small>Surat Jalan bulan ini</small><strong>${(SJ.filter(s=>String(s.tanggal).startsWith(bulan)).length).toLocaleString('id-ID')}</strong><span>Semua pengiriman bulan ini</span></div></div></div>`+
  ganda.map(g=>`<div class="sp-awas"><span>⚠ Nama ganda: <b>${g.map(d=>esc(d.nama_sopir)).join(' / ')}</b></span>${admin()?`<button onclick="spGabung('${esc(g[1].driver_id)}','${esc(g[0].driver_id)}')">Gabungkan</button>`:''}</div>`).join('')+
  `<div class="toolbar" style="margin-top:14px"><input id="sp_q" placeholder="Cari nama, HP, atau plat..." value="${esc(Q)}" oninput="spCari(this.value)">${['semua','aktif','nonaktif'].map(f=>`<button class="${F===f?'':'alt'}" onclick="spSaring('${f}')">${f[0].toUpperCase()+f.slice(1)}</button>`).join('')}<button class="alt" onclick="segarkan();listPage('drivers')">↻ Muat ulang</button></div><div class="sp-grid" id="sp_grid"></div>`;
  kartu();
}
function kartu(){
  const bulan=dISO(new Date()).slice(0,7),warna=['#2858c7','#16845b','#6841b8','#c4611a','#b4325f'];
  const list=D.filter(d=>(F==='semua'||(F==='aktif')===aktif(d))&&kc([d.nama_sopir,d.no_hp,d.no_polisi].join(' ')).includes(kc(Q)));
  $('sp_grid').innerHTML=list.map(d=>{const s=milik(d),akhir=s.map(x=>String(x.tanggal).slice(0,10)).sort().pop(),n=String(d.nama_sopir||'?'),id=esc(d.driver_id);
    let hp=String(d.no_hp||'').replace(/\D/g,'').replace(/^0/,'62');
    return `<div class="sp-card ${aktif(d)?'':'off'}"><div class="sp-atas"><div class="sp-ava" style="background:${warna[n.toUpperCase().charCodeAt(0)%5]}">${esc(n.split(/\s+/).map(x=>x[0]).slice(0,2).join('').toUpperCase())}</div>
    <div><b>${esc(n)}</b><small>${esc(d.no_polisi||'Plat belum diisi')} · ${hp?`<a href="https://wa.me/${hp}" target="_blank">${esc(d.no_hp)}</a>`:'HP belum diisi'}</small></div><span class="bdg ${aktif(d)?'bdg-green':'bdg-gray'}">${aktif(d)?'AKTIF':'NONAKTIF'}</span></div>
    <div class="sp-angka"><div><b>${s.filter(x=>String(x.tanggal).startsWith(bulan)).length}</b><small>SJ bulan ini</small></div><div><b>${s.length}</b><small>Total SJ</small></div><div><b>${akhir?pTgl(akhir):'-'}</b><small>Terakhir kirim</small></div></div>
    <div class="sp-aksi"><button onclick="spForm('${id}')">✎ Edit</button><button class="alt" onclick="spRiwayat('${id}')">Riwayat</button><button class="alt" onclick="spStatus('${id}')">${aktif(d)?'Nonaktifkan':'Aktifkan'}</button>${admin()?`<button class="danger" onclick="spHapus('${id}')">🗑 Hapus</button>`:''}</div></div>`}).join('')||'<div class="empty">Tidak ada sopir.</div>';
}
const cari=id=>D.find(d=>d.driver_id===id);
function modal(isi,label,aksi){const m=document.createElement('div');m.className='mjdlg';
  m.innerHTML=`<div class="box">${isi}<div class="error"></div><div class="btns"><button class="alt">${aksi?'Batal':'Tutup'}</button>${aksi?`<button>${label}</button>`:''}</div></div>`;
  document.body.appendChild(m);const [batal,ok]=m.querySelectorAll('.btns button');batal.onclick=()=>m.remove();
  if(ok)ok.onclick=async()=>{ok.disabled=batal.disabled=true;ok.textContent='Menyimpan...';
    const hapus=label==='Hapus';kabar((hapus?'Menghapus':'Menyimpan')+' data sopir...');
    try{await aksi(m);kabar('Data sopir '+(hapus?'dihapus.':'tersimpan.'));m.remove();if(buka())halaman()}
    catch(e){kabar('GAGAL '+(hapus?'menghapus':'menyimpan')+' data sopir.',null,6000);m.querySelector('.error').textContent=/tidak diizinkan: web|belum terpasang/.test(e.message)?'Pasang dulu Sopir.gs di Apps Script, lalu deploy ulang.':e.message;ok.disabled=batal.disabled=false;ok.textContent=label}}}

window.spCari=v=>{Q=v;kartu()};
window.spSaring=f=>{F=f;gambar()};
window.spForm=id=>{const d=cari(id)||{},isi=(n,l,v)=>`<div class="field"><label>${l}</label><input data-k="${n}" value="${esc(v)}"></div>`;
  modal(`<h3>${id?'Edit':'Tambah'} Sopir</h3>${isi('nama_sopir','NAMA SOPIR *',d.nama_sopir)}${isi('no_hp','NO. HP / WHATSAPP',d.no_hp)}${isi('no_polisi','PLAT KENDARAAN',d.no_polisi)}`,'Simpan',async m=>{
    const r={driver_id:id||'',status:d.status||'AKTIF'};m.querySelectorAll('[data-k]').forEach(x=>r[x.dataset.k]=x.value.trim());
    if(!r.nama_sopir)throw new Error('Nama sopir wajib diisi.');
    await api('webSimpanSopir',TOKEN,r)})};
window.spStatus=id=>{const d=cari(id),ke=aktif(d)?'NONAKTIF':'AKTIF';
  modal(`<div class="msg">Ubah status <b>${esc(d.nama_sopir)}</b> menjadi ${ke}?</div>`,'Ya, ubah',()=>api('webSimpanSopir',TOKEN,{driver_id:id,nama_sopir:d.nama_sopir,status:ke}))};
const pilihan=(kecuali,sel)=>`<div class="field"><label>PINDAHKAN SURAT JALAN KE</label><select><option value="">Tidak dipindahkan</option>${D.filter(x=>x.driver_id!==kecuali).map(x=>`<option value="${esc(x.driver_id)}" ${x.driver_id===sel?'selected':''}>${esc(x.nama_sopir)}</option>`).join('')}</select></div>`;
window.spHapus=(id,ke)=>{const d=cari(id),n=milik(d).length;
  modal(`<h3>Hapus ${esc(d.nama_sopir)}?</h3><div class="msg">Sopir ini punya ${n} Surat Jalan. ${n?'Pilih sopir pengganti agar riwayatnya tidak hilang. ':''}Penghapusan tidak bisa dibatalkan.</div>${pilihan(id,ke)}`,'Hapus',
    m=>api('webHapusSopir',TOKEN,id,m.querySelector('select').value))};
window.spGabung=(dari,ke)=>spHapus(dari,ke);
window.spRiwayat=id=>{const d=cari(id),s=milik(d).sort((a,b)=>String(b.tanggal).localeCompare(String(a.tanggal))).slice(0,50);
  modal(`<h3>${esc(d.nama_sopir)}</h3><div class="tablewrap" style="max-height:55vh;margin-bottom:12px"><table><tbody>${s.map(x=>`<tr><td>${esc(x.delivery_no)}</td><td>${pTgl(x.tanggal)}</td><td>${esc(x.customer_name)}</td></tr>`).join('')||'<tr><td class="empty">Belum ada pengiriman.</td></tr>'}</tbody></table></div>`)};

const daftarAsli=listPage;listPage=p=>p==='drivers'?halaman():daftarAsli(p);
// Sopir nonaktif tidak bisa dipilih di Surat Jalan baru.
const sjAsli=deliveryForm;deliveryForm=(...a)=>{sjAsli(...a);[...$('d_driver').options].forEach(o=>{const d=(BOOT.drivers||[]).find(x=>x.driver_id===o.value);if(d&&!aktif(d))o.remove()})};
})();
