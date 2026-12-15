/* ===== Laporan formal A4: tampilan layar = pratinjau cetak ===== */
(()=>{
const css=document.createElement('style');css.textContent=`
.lp-tab button{font-size:14px;padding:8px 18px}
.lf{display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end;background:#fff;border:1px solid var(--line);border-radius:12px;padding:12px;max-width:210mm;margin:0 auto 14px}
.lf label{flex:1 1 130px;display:grid;gap:4px;font-size:13px;font-weight:bold;color:#526176}.lf input,.lf select,.lf .ddshow{height:42px;font-size:14px;font-weight:normal}
.lf-aksi{display:flex;gap:8px;margin-left:auto}
.lp-awas{max-width:210mm;margin:0 auto 14px;background:#fff4d6;color:#8a6100;border-radius:10px;padding:11px 14px}
.lp-gulir{overflow-x:auto}
.lp{background:#fff;color:#000;width:210mm;min-height:297mm;margin:0 auto;padding:14mm 12mm;box-shadow:0 4px 24px #0002;font:11px Arial,sans-serif}
.lp-kop{text-align:center;border-bottom:3px double #000;padding-bottom:8px;line-height:1.5}.lp-kop b{font-size:18px;display:block}
.lp h2{text-align:center;font-size:14px;margin:14px 0 2px}.lp-per{text-align:center;margin-bottom:12px}
.lp table{width:100%;border-collapse:collapse;white-space:normal}
.lp th,.lp td,.lp tr:last-child td{border:1px solid #555;padding:4px 5px;font-size:10px;background:#fff;color:#000}
.lp th{font-weight:bold;text-align:center}.lp .r{text-align:right;white-space:nowrap}.lp td.c{text-align:center}
@media screen{.lp th[data-k]{cursor:pointer;user-select:none}.lp th[data-k]:hover{background:#eef3fc}.lp th[data-arah]::after{content:' ▲'}.lp th[data-arah="-1"]::after{content:' ▼'}}.lp tr.jml td{font-weight:bold;border-top:2px solid #000}
.lp h3{font-size:11px;margin:14px 0 5px}
.lp table.rk tbody td{text-align:center;font-weight:bold;font-size:20px;padding:7px 5px}
#printBody:has(>.lp){background:none;box-shadow:none;padding:0;max-width:none}
@media print{#printBody .lp{width:auto;min-height:0;padding:0 1mm;box-shadow:none}.lp tr{break-inside:avoid}}`;
document.head.appendChild(css);

let CO={},LAP=null,JENIS='omzet';
const TAMPIL={omzet:'pel',piutang:'umur'};
const PILIHAN={omzet:[['pel','Per Pelanggan'],['bln','Per Bulan'],['nota','Rincian Nota']],piutang:[['umur','Umur Piutang'],['nota','Belum Lunas']]};
const SORT={}; // urutan per tabel: {i: kolom, arah: 1 naik / -1 turun}
const nilai=v=>{const t=String(v??''),m=t.match(/^(?:(\d{2})\/)?(\d{2})\/(\d{4})$/);if(/^[\d,]+%$/.test(t))return parseFloat(t.replace(',','.'));return m?m[3]+m[2]+(m[1]||''):/^-?\d{1,3}(\.\d{3})*$/.test(t)?Number(t.replace(/\./g,'')):t};
function urut(b,k){const u=SORT[k];b.k=k;if(!u)return b;
  const banding=(x,y)=>{const a=nilai(x[u.i]),c=nilai(y[u.i]);return typeof a==='number'&&typeof c==='number'?a-c:String(a).localeCompare(String(c),'id',{numeric:true})};
  b.baris=[...b.baris].sort((x,y)=>u.arah*banding(x,y)).map((r,i)=>[i+1,...r.slice(1)]);return b}
const n=v=>Math.round(Number(v||0)).toLocaleString('id-ID');
const jml=(a,f)=>a.reduce((s,x)=>s+Number(x[f]||0),0);
// kol: judul kolom; angka: rata kanan; tengah: rata tengah; kaki: baris jumlah
const hari=t=>Math.max(0,Math.round((new Date(dISO(new Date()))-new Date(String(t).slice(0,10)))/864e5))||0;
function kelompok(a,kunci){const m=new Map();a.forEach(x=>{const k=kunci(x);(m.get(k)||m.set(k,[]).get(k)).push(x)});return [...m]}
// Laporan per Nota: urut tahun lalu nomor Nota, kecil ke besar.
const thNota=x=>Number(x.invoice_year)||Number(String(x.tanggal).slice(0,4))||0;
const urutNota=a=>[...a].sort((x,y)=>thNota(x)-thNota(y)||String(x.invoice_no??'').localeCompare(String(y.invoice_no??''),'id',{numeric:true}));
function susun(d){
  const inv=d.invoices||[],f=d.filters,total=jml(inv,'total');let judul,ringkas,b;
  const kotak=(kol,isi,tengah)=>({besar:true,kol,baris:[isi],tengah,angka:kol.map((_,i)=>i).filter(i=>!tengah.includes(i))});
  const nomor=a=>a.map((r,i)=>[i+1,...r]);
  if(JENIS==='omzet'){
    ringkas=kotak(['Jumlah Nota','DPP','PPN','Total Omzet'],[n(inv.length),n(jml(inv,'subtotal')),n(jml(inv,'ppn')),n(total)],[0]);
    const t=TAMPIL.omzet,rp=a=>['subtotal','ppn','total'].map(k=>n(jml(a,k)));
    if(t==='nota'){judul='Laporan Omzet - Rincian Nota';b={judul:'Rincian Nota',kol:['No','No. Nota','Tanggal','Pelanggan','DPP','PPN','Total'],tengah:[0,1,2],angka:[4,5,6],
      baris:nomor(urutNota(inv).map(x=>[x.invoice_no,pTgl(x.tanggal),x.customer_name,n(x.subtotal),n(x.ppn),n(x.total)])),kaki:['','','','JUMLAH',...rp(inv)]}}
    else if(t==='bln'){judul='Laporan Omzet per Bulan';b={judul:'Omzet per Bulan',kol:['No','Bulan','Jml Nota','DPP','PPN','Omzet'],tengah:[0,1,2],angka:[3,4,5],
      baris:nomor(kelompok(inv,x=>String(x.tanggal).slice(0,7)).sort((a,c)=>a[0].localeCompare(c[0])).map(([k,a])=>[k.slice(5)+'/'+k.slice(0,4),a.length,...rp(a)])),kaki:['','JUMLAH',inv.length,...rp(inv)]}}
    else{judul='Laporan Omzet per Pelanggan';b={judul:'Omzet per Pelanggan',kol:['No','Pelanggan','Jml Nota','DPP','PPN','Omzet','Porsi'],tengah:[0,2,6],angka:[3,4,5],
      baris:nomor(kelompok(inv,x=>x.customer_name).sort((a,c)=>jml(c[1],'total')-jml(a[1],'total')).map(([k,a])=>[k,a.length,...rp(a),(total?jml(a,'total')/total*100:0).toLocaleString('id-ID',{maximumFractionDigits:1})+'%'])),kaki:['','JUMLAH',inv.length,...rp(inv),total?'100%':'-']}}
  }else if(JENIS==='piutang'){
    const belum=inv.filter(x=>x.balance>0.009),sisa=jml(belum,'balance'),pel=kelompok(belum,x=>x.customer_name).sort((a,c)=>jml(c[1],'balance')-jml(a[1],'balance'));
    const umur=a=>[[0,30],[31,60],[61,90],[91,1e9]].map(([x,y])=>n(jml(a.filter(v=>{const h=hari(v.tanggal);return h>=x&&h<=y}),'balance')));
    ringkas=kotak(['Nota Belum Lunas','Pelanggan Berpiutang','Total Piutang','Lewat 90 Hari'],[n(belum.length),n(pel.length),n(sisa),umur(belum)[3]],[0,1]);
    if(TAMPIL.piutang==='nota'){judul='Rincian Nota Belum Lunas';b={judul,kol:['No','No. Nota','Tanggal','Pelanggan','Umur (hari)','Total','Dibayar','Sisa'],tengah:[0,1,2,4],angka:[5,6,7],
      baris:nomor(urutNota(belum).map(x=>[x.invoice_no,pTgl(x.tanggal),x.customer_name,hari(x.tanggal),n(x.total),n(x.paid),n(x.balance)])),
      kaki:['','','','JUMLAH','',n(jml(belum,'total')),n(jml(belum,'paid')),n(sisa)]}}
    else{judul='Laporan Umur Piutang';b={judul:'Umur Piutang per Pelanggan',kol:['No','Pelanggan','Jml Nota','0-30 hari','31-60 hari','61-90 hari','> 90 hari','Total Piutang'],tengah:[0,2],angka:[3,4,5,6,7],
      baris:nomor(pel.map(([k,a])=>[k,a.length,...umur(a),n(jml(a,'balance'))])),kaki:['','JUMLAH',belum.length,...umur(belum),n(sisa)]}}
  }else if(JENIS==='bayar'){
    const a=d.payments||[],pot=n(a.reduce((t,x)=>t+potongan(x),0));judul='Laporan Penerimaan Pembayaran';
    ringkas=kotak(['Jumlah Pembayaran','Uang Diterima','Potongan / Selisih'],[n(a.length),n(jml(a,'nominal')),pot],[0]);
    b={judul:'Penerimaan Pembayaran',kol:['No','Tanggal','Pelanggan','Metode','Referensi','Diterima','Potongan'],tengah:[0,1],angka:[5,6],
      baris:nomor(a.map(x=>[pTgl(x.tanggal_bayar),x.nama_customer,x.metode||'-',x.referensi_bukti||'-',n(x.nominal),n(potongan(x))])),kaki:['','','','','JUMLAH',n(jml(a,'nominal')),pot]};
  }else{
    const a=d.deliveries||[];judul='Daftar Surat Jalan';ringkas=kotak(['Jumlah Surat Jalan'],[n(a.length)],[0]);
    b={judul:'Surat Jalan',kol:['No','No. SJ','Tanggal','Pelanggan','Sopir','Status'],tengah:[0,1,2],angka:[],
      baris:nomor(a.map(x=>[x.delivery_no,pTgl(x.tanggal),x.customer_name,x.driver_name||'-',x.status||'-']))};
  }
  const periode=JENIS==='piutang'?`Nota s/d ${f.end_date?pTgl(f.end_date):'sekarang'} · sisa per ${pTgl(dISO(new Date()))}`:`Periode: ${f.start_date?pTgl(f.start_date):'awal'} s/d ${f.end_date?pTgl(f.end_date):'sekarang'}`;
  return {judul:judul.toUpperCase(),periode:`${periode} · ${f.customer_name||'Semua Pelanggan'} · dalam Rupiah`,ringkas,isi:[urut(b,JENIS+'_'+(TAMPIL[JENIS]||''))]};
}

// Sel di kiri baris jumlah digabung menjadi satu, supaya tulisan JUMLAH tepat di tengah.
const lebarJumlah=k=>{let i=k.indexOf('JUMLAH');if(i<0)return 0;i++;while(k[i]==='')i++;return i};
const tabel=b=>{const tr=(r,k)=>`<tr class="${k}">${r.map((v,i)=>`<td class="${b.angka.includes(i)?'r':(b.tengah||[]).includes(i)?'c':''}">${esc(v)}</td>`).join('')}</tr>`;
  const kaki=k=>{const g=lebarJumlah(k),baris=tr(k,'jml');if(!g)return baris;
    return `<tr class="jml"><td class="c" colspan="${g}">JUMLAH</td>${k.slice(g).map((v,i)=>`<td class="${b.angka.includes(i+g)?'r':(b.tengah||[]).includes(i+g)?'c':''}">${esc(v)}</td>`).join('')}</tr>`};
  return `<table${b.besar?' class="rk"':''}><thead><tr>${b.kol.map((t,i)=>{const u=SORT[b.k];return `<th${b.k&&i?` data-k="${b.k}" data-i="${i}" title="Klik untuk mengurutkan"${u&&u.i===i?` data-arah="${u.arah}"`:''}`:''}>${t}</th>`}).join('')}</tr></thead><tbody>${b.baris.map(r=>tr(r,'')).join('')||`<tr><td colspan="${b.kol.length}" style="text-align:center">Tidak ada data.</td></tr>`}${b.kaki&&b.baris.length?kaki(b.kaki):''}</tbody></table>`};

renderReports=d=>{
  const f=d.filters;if(!$('r_start')||f.start_date!==$('r_start').value||f.end_date!==$('r_end').value||f.customer_id!==$('r_customer').value)return;
  REPORT_DATA=d;LAP=susun(d);
  const nol=['omzet','piutang'].includes(JENIS)?(d.invoices||[]).filter(x=>!(x.total>0)).length:0;
  $('reportResult').innerHTML=(nol?`<div class="lp-awas">⚠ <b>${nol} nota bernilai Rp 0</b>, kemungkinan harganya belum diisi. Periksa sebelum laporan diserahkan.</div>`:'')+
  `<div class="lp-gulir"><div class="lp" id="lp_kertas"><div class="lp-kop"><b>${esc(CO.nama||'CV. MERDEKA JAYA')}</b>${esc(CO.alamat||'')}${CO.telp?'<br>Telp. '+esc(CO.telp):''}</div>
  <h2>${LAP.judul}</h2><div class="lp-per">${esc(LAP.periode)}</div>${tabel(LAP.ringkas)}${LAP.isi.map(b=>`<h3>${b.judul}</h3>${tabel(b)}`).join('')}</div></div>`;
};

/* Semua data diambil sekali (di latar belakang), lalu disaring di browser: klik laporan langsung tampil. */
const lengkap=()=>!!(PT.data&&PT.data.deliveries);
function saring(d){
  const a=$('r_start').value,z=$('r_end').value,c=$('r_customer').value;
  const cocok=kolom=>x=>{const t=String(x[kolom]||'').slice(0,10);return (!c||String(x.customer_id||'')===c)&&(!a||(t&&t>=a))&&(!z||(t&&t<=z))};
  const pel=(BOOT.customers||[]).find(x=>String(x.customer_id)===c);
  return {filters:{start_date:a,end_date:z,customer_id:c,customer_name:pel?pel.nama:''},
    invoices:d.invoices.filter(cocok('tanggal')),payments:d.payments.filter(cocok('tanggal_bayar')),deliveries:d.deliveries.filter(cocok('tanggal'))};
}
loadReports=()=>{
  if(!$('r_start'))return;
  const a=$('r_start').value,z=$('r_end').value;
  if(a&&z&&a>z){$('reportResult').innerHTML='<div class="panel error">Tanggal mulai tidak boleh melewati tanggal akhir.</div>';return}
  const tampil=()=>{if(store('mj_page')!=='reports'||!$('r_start'))return;const x=$('r_start').value,y=$('r_end').value;if(!x||!y||x<=y)renderReports(saring(PT.data))};
  if(lengkap()){tampil();if(piutangSegar())return}
  else $('reportResult').innerHTML='<div class="panel muted">Mengambil data laporan...</div>';
  // Data PT lama (tanpa Surat Jalan) dianggap basi agar diambil ulang.
  if(!lengkap())PT.gen=-1;
  piutangAmbil().then(tampil).catch(e=>{if(!$('reportResult'))return;
    if(lengkap())kabar('Data laporan belum bisa diperbarui: '+e.message,null,8000);
    else $('reportResult').innerHTML=`<div class="panel error">Gagal memuat laporan: ${esc(e.message)}</div>`});
};

window.resetLaporan=()=>{JENIS='omzet';TAMPIL.omzet='pel';TAMPIL.piutang='umur';Object.keys(SORT).forEach(k=>delete SORT[k])};

reports=()=>{
  const opsi=a=>a.map(([v,t])=>`<option value="${v}">${t}</option>`).join('');
  $('content').innerHTML=`<div class="dl-chips lp-tab" style="max-width:210mm;margin:0 auto 10px">${[['omzet','Omzet'],['piutang','Piutang'],['bayar','Pembayaran'],['sj','Surat Jalan']].map(([v,t])=>`<button class="alt" data-jenis="${v}">${t}</button>`).join('')}</div><div class="lf">
    <label>Tampilan<select id="r_tampil"></select></label>
    <label>Periode<select id="r_periode">${opsi([['ini','Bulan ini'],['lalu','Bulan lalu'],['tahun','Tahun ini'],['semua','Semua'],['','Pilih tanggal']])}</select></label>
    <label>Dari<input type="date" id="r_start"></label><label>Sampai<input type="date" id="r_end"></label>
    <label style="flex-basis:220px">Pelanggan<select id="r_customer"><option value="">Semua Pelanggan</option>${(BOOT.customers||[]).map(c=>`<option value="${esc(c.customer_id)}">${esc(c.nama)}</option>`).join('')}</select></label>
    <div class="lf-aksi"><button class="alt" id="r_cetak">🖨 Cetak</button><button id="r_pdf">⬇ Simpan PDF</button></div></div><div id="reportResult"></div>`;
  const atur=()=>{const p=$('r_periode').value;if(!p)return;const t=new Date(),y=t.getFullYear(),m=t.getMonth();
    $('r_start').value={ini:dISO(new Date(y,m,1)),lalu:dISO(new Date(y,m-1,1)),tahun:y+'-01-01',semua:''}[p];
    $('r_end').value={ini:dISO(t),lalu:dISO(new Date(y,m,0)),tahun:dISO(t),semua:''}[p]};
  atur();
  $('r_periode').onchange=()=>{atur();loadReports()};
  $('r_start').onchange=$('r_end').onchange=()=>{$('r_periode').value='';loadReports()};
  $('r_customer').onchange=()=>loadReports();
  $('r_tampil').onchange=e=>{TAMPIL[JENIS]=e.target.value;if($('lp_kertas'))renderReports(REPORT_DATA)};
  const tombol=[...document.querySelectorAll('[data-jenis]')];
  const pilih=j=>{JENIS=j;const piutang=j==='piutang',p=PILIHAN[j];
    tombol.forEach(b=>b.classList.toggle('on',b.dataset.jenis===j));
    $('r_tampil').parentElement.style.display=p?'':'none';
    if(p){$('r_tampil').innerHTML=opsi(p);$('r_tampil').value=TAMPIL[j]}
    ['r_periode','r_start'].forEach(id=>$(id).closest('label').style.display=piutang?'none':'');
    $('r_end').closest('label').firstChild.textContent=piutang?'Nota sampai tanggal':'Sampai';
    if(piutang){$('r_start').value='';$('r_end').value=dISO(new Date())}
    else{if(!$('r_periode').value&&!$('r_start').value)$('r_periode').value='ini';atur()}
    loadReports()};
  tombol.forEach(b=>b.onclick=()=>pilih(b.dataset.jenis));
  $('reportResult').onclick=e=>{const th=e.target.closest('th[data-k]');if(!th)return;const k=th.dataset.k,i=+th.dataset.i,u=SORT[k];
    SORT[k]={i,arah:u&&u.i===i?-u.arah:1};renderReports(REPORT_DATA)};
  $('r_cetak').onclick=cetakLap;$('r_pdf').onclick=simpanPdf;
  api('webPengaturan',TOKEN,'getCompany').then(c=>{CO=c||{};if($('lp_kertas'))renderReports(REPORT_DATA)}).catch(()=>{});
  pilih(JENIS);
};

function cetakLap(){if(!$('lp_kertas'))return kabar('Laporan belum siap.');
  $('printBody').innerHTML=$('lp_kertas').outerHTML.replace('id="lp_kertas"','');
  $('printOverlay').classList.remove('hidden');document.body.classList.add('printing');window.print()}

const muat=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>{s.remove();no(new Error('Gagal memuat pembuat PDF. Periksa internet.'))};document.head.appendChild(s)});
async function simpanPdf(){if(!$('lp_kertas'))return kabar('Laporan belum siap.');
  const L=LAP,tombol=$('r_pdf');tombol.disabled=true;
  try{
    const cdn='https://cdnjs.cloudflare.com/ajax/libs/';
    if(!window.jspdf)await muat(cdn+'jspdf/2.5.2/jspdf.umd.min.js');
    if(!window.jspdf.jsPDF.API.autoTable)await muat(cdn+'jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js');
    const pdf=new window.jspdf.jsPDF({unit:'mm',format:'a4'});
    const tengah=(t,y,u,tebal)=>{pdf.setFont('helvetica',tebal?'bold':'normal').setFontSize(u);pdf.text(String(t),105,y,{align:'center',maxWidth:186})};
    tengah(CO.nama||'CV. MERDEKA JAYA',15,15,true);tengah([CO.alamat,CO.telp&&'Telp. '+CO.telp].filter(Boolean).join(' · '),20,9);
    pdf.setLineWidth(.6).line(12,24,198,24);tengah(L.judul,31,12,true);tengah(L.periode,36,9);
    let y=40;
    const tulis=b=>{pdf.autoTable({startY:y,head:[b.kol],body:b.baris.length?b.baris:[[{content:'Tidak ada data.',colSpan:b.kol.length}]],foot:b.kaki&&b.baris.length?[lebarJumlah(b.kaki)?[{content:'JUMLAH',colSpan:lebarJumlah(b.kaki),styles:{halign:'center'}},...b.kaki.slice(lebarJumlah(b.kaki))]:b.kaki]:undefined,showFoot:'lastPage',theme:'grid',margin:{left:12,right:12,bottom:14},
      styles:{fontSize:b.kol.length>7?7:8,cellPadding:1.4,textColor:0,lineColor:80,lineWidth:.15},headStyles:{fillColor:255,halign:'center'},footStyles:{fillColor:255},
      didParseCell:c=>{if(c.section==='head'||c.cell.colSpan>1)return;if(b.besar){Object.assign(c.cell.styles,{halign:'center',fontStyle:'bold',fontSize:16});return}const i=c.column.index;if(b.angka.includes(i))c.cell.styles.halign='right';else if((b.tengah||[]).includes(i))c.cell.styles.halign='center'}});y=pdf.lastAutoTable.finalY};
    tulis(L.ringkas);
    L.isi.forEach(b=>{if(y>260){pdf.addPage();y=10}pdf.setFont('helvetica','bold').setFontSize(10);pdf.text(b.judul,12,y+8);y+=10;tulis(b)});
    const hal=pdf.getNumberOfPages();for(let i=1;i<=hal;i++){pdf.setPage(i);pdf.setFontSize(8);pdf.text(`Dicetak ${pTgl(dISO(new Date()))} · Halaman ${i} dari ${hal}`,198,291,{align:'right'})}
    pdf.save(`${L.judul.replace(/ /g,'_')}_${dISO(new Date())}.pdf`);
  }catch(e){kabar('Gagal membuat PDF: '+e.message,null,8000)}
  tombol.disabled=false;
}
})();
