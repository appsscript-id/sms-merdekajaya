/* ===== Laporan formal A4: tampilan layar = pratinjau cetak ===== */
(()=>{
const css=document.createElement('style');css.textContent=`
.lf{display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end;background:#fff;border:1px solid var(--line);border-radius:12px;padding:12px;max-width:210mm;margin:0 auto 14px}
.lf label{flex:1 1 130px;display:grid;gap:4px;font-size:11px;font-weight:bold;color:#526176}.lf input,.lf select{height:38px}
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
.lp h3{font-size:11px;margin:14px 0 5px}.lp-ttd{display:flex;justify-content:space-between;margin-top:28px;text-align:center;break-inside:avoid}.lp-ttd div{width:32%}.lp-ttd span{display:block;margin-top:55px;border-top:1px solid #000;padding-top:3px}
@media print{#printBody .lp{width:auto;min-height:0;padding:0 1mm;box-shadow:none}.lp tr{break-inside:avoid}}`;
document.head.appendChild(css);

let CO={},LAP=null,JENIS='rekap';
const SORT={}; // urutan per tabel: {i: kolom, arah: 1 naik / -1 turun}
const nilai=v=>{const t=String(v??''),m=t.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);return m?m[3]+m[2]+m[1]:/^-?\d{1,3}(\.\d{3})*$/.test(t)?Number(t.replace(/\./g,'')):t};
function urut(b,k){const u=SORT[k];b.k=k;if(!u)return b;
  const banding=(x,y)=>{const a=nilai(x[u.i]),c=nilai(y[u.i]);return typeof a==='number'&&typeof c==='number'?a-c:String(a).localeCompare(String(c),'id',{numeric:true})};
  b.baris=[...b.baris].sort((x,y)=>u.arah*banding(x,y)).map((r,i)=>[i+1,...r.slice(1)]);return b}
const n=v=>Math.round(Number(v||0)).toLocaleString('id-ID');
const jml=(a,f)=>a.reduce((s,x)=>s+Number(x[f]||0),0);
const NAMA={rekap:'Rekapitulasi Penjualan dan Piutang',nota:'Rincian Invoice dan Piutang',bayar:'Laporan Penerimaan Pembayaran',sj:'Daftar Surat Jalan',semua:'Laporan Penjualan dan Piutang'};

// kol: judul kolom; angka: indeks kolom rata kanan; kaki: baris jumlah
function bagian(d){
  const inv=d.invoices||[],pel=d.by_customer||[],byr=d.payments||[],sj=d.deliveries||[];
  return {
    rekap:{judul:'Rekap per Pelanggan',kol:['No','Pelanggan','Jml Nota','Penjualan','Dibayar','Sisa Piutang'],angka:[2,3,4,5],tengah:[0],
      baris:pel.map((x,i)=>[i+1,x.customer_name,x.invoice_count,n(x.sales_total),n(x.paid_total),n(x.outstanding_total)]),
      kaki:['','JUMLAH',inv.length,n(jml(pel,'sales_total')),n(jml(pel,'paid_total')),n(jml(pel,'outstanding_total'))]},
    nota:{judul:'Rincian Invoice',kol:['No','No. Nota','Tanggal','Pelanggan','DPP','PPN','Total','Dibayar','Sisa'],angka:[4,5,6,7,8],tengah:[0,1,2],
      baris:inv.map((x,i)=>[i+1,x.invoice_no,pTgl(x.tanggal),x.customer_name,n(x.subtotal),n(x.ppn),n(x.total),n(x.paid),n(x.balance)]),
      kaki:['','','','JUMLAH',...['subtotal','ppn','total','paid','balance'].map(f=>n(jml(inv,f)))]},
    bayar:{judul:'Penerimaan Pembayaran',kol:['No','Tanggal','Pelanggan','Metode','Referensi','Diterima','Potongan'],angka:[5,6],
      baris:byr.map((x,i)=>[i+1,pTgl(x.tanggal_bayar),x.nama_customer,x.metode||'-',x.referensi_bukti||'-',n(x.nominal),n(potongan(x))]),
      kaki:['','','','','JUMLAH',n(jml(byr,'nominal')),n(byr.reduce((s,x)=>s+potongan(x),0))]},
    sj:{judul:'Surat Jalan',kol:['No','No. SJ','Tanggal','Pelanggan','Sopir','Status'],angka:[],tengah:[0,1,2],
      baris:sj.map((x,i)=>[i+1,x.delivery_no,pTgl(x.tanggal),x.customer_name,x.driver_name||'-',x.status||'-'])}};
}

function susun(d){
  const semua=bagian(d),s=d.summary||{},f=d.filters;
  return {judul:NAMA[JENIS].toUpperCase(),
    periode:`Periode: ${f.start_date?pTgl(f.start_date):'awal'} s/d ${f.end_date?pTgl(f.end_date):'sekarang'} · ${f.customer_name||'Semua Pelanggan'} · dalam Rupiah`,
    ringkas:{kol:['Jumlah Invoice','Nilai Penjualan','Pembayaran Diterima','Sisa Piutang'],baris:[[n(s.invoice_count),n(s.sales_total),n(s.payment_total),n(s.outstanding_total)]],angka:[1,2,3],tengah:[0]},
    isi:(JENIS==='semua'?Object.keys(semua):[JENIS]).map(k=>urut(semua[k],k))};
}

const tabel=b=>{const tr=(r,k)=>`<tr class="${k}">${r.map((v,i)=>`<td class="${b.angka.includes(i)?'r':(b.tengah||[]).includes(i)?'c':''}">${esc(v)}</td>`).join('')}</tr>`;
  return `<table><thead><tr>${b.kol.map((t,i)=>{const u=SORT[b.k];return `<th${b.k&&i?` data-k="${b.k}" data-i="${i}" title="Klik untuk mengurutkan"${u&&u.i===i?` data-arah="${u.arah}"`:''}`:''}>${t}</th>`}).join('')}</tr></thead><tbody>${b.baris.map(r=>tr(r,'')).join('')||`<tr><td colspan="${b.kol.length}" style="text-align:center">Tidak ada data.</td></tr>`}${b.kaki&&b.baris.length?tr(b.kaki,'jml'):''}</tbody></table>`};

renderReports=d=>{
  const f=d.filters;if(!$('r_start')||f.start_date!==$('r_start').value||f.end_date!==$('r_end').value||f.customer_id!==$('r_customer').value)return;
  REPORT_DATA=d;LAP=susun(d);
  const nol=(d.invoices||[]).filter(x=>!(x.total>0)).length;
  $('reportResult').innerHTML=(nol?`<div class="lp-awas">⚠ <b>${nol} nota bernilai Rp 0</b>, kemungkinan harganya belum diisi. Periksa sebelum laporan diserahkan.</div>`:'')+
  `<div class="lp-gulir"><div class="lp" id="lp_kertas"><div class="lp-kop"><b>${esc(CO.nama||'CV. MERDEKA JAYA')}</b>${esc(CO.alamat||'')}${CO.telp?'<br>Telp. '+esc(CO.telp):''}</div>
  <h2>${LAP.judul}</h2><div class="lp-per">${esc(LAP.periode)}</div>${tabel(LAP.ringkas)}${LAP.isi.map(b=>`<h3>${b.judul}</h3>${tabel(b)}`).join('')}
  <div class="lp-ttd"><div>Dibuat oleh,<span>${esc(USER.nama||USER.username)}</span></div><div>Mengetahui,<span>Pimpinan</span></div></div></div></div>`;
};

reports=()=>{
  const opsi=a=>a.map(([v,t])=>`<option value="${v}">${t}</option>`).join('');
  $('content').innerHTML=`<div class="lf">
    <label>Jenis laporan<select id="r_jenis">${opsi([['rekap','Rekap Pelanggan'],['nota','Rincian Invoice'],['bayar','Pembayaran'],['sj','Surat Jalan'],['semua','Lengkap']])}</select></label>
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
  $('r_jenis').value=JENIS;$('r_jenis').onchange=e=>{JENIS=e.target.value;if($('lp_kertas'))renderReports(REPORT_DATA)};
  $('reportResult').onclick=e=>{const th=e.target.closest('th[data-k]');if(!th)return;const k=th.dataset.k,i=+th.dataset.i,u=SORT[k];
    SORT[k]={i,arah:u&&u.i===i?-u.arah:1};renderReports(REPORT_DATA)};
  $('r_cetak').onclick=cetakLap;$('r_pdf').onclick=simpanPdf;
  api('webPengaturan',TOKEN,'getCompany').then(c=>{CO=c||{};if($('lp_kertas'))renderReports(REPORT_DATA)}).catch(()=>{});
  loadReports();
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
    const tulis=b=>{pdf.autoTable({startY:y,head:[b.kol],body:b.baris.length?b.baris:[[{content:'Tidak ada data.',colSpan:b.kol.length}]],foot:b.kaki&&b.baris.length?[b.kaki]:undefined,showFoot:'lastPage',theme:'grid',margin:{left:12,right:12,bottom:14},
      styles:{fontSize:b.kol.length>7?7:8,cellPadding:1.4,textColor:0,lineColor:80,lineWidth:.15},headStyles:{fillColor:255,halign:'center'},footStyles:{fillColor:255},
      didParseCell:c=>{if(c.section==='head')return;const i=c.column.index;if(b.angka.includes(i))c.cell.styles.halign='right';else if((b.tengah||[]).includes(i))c.cell.styles.halign='center'}});y=pdf.lastAutoTable.finalY};
    tulis(L.ringkas);
    L.isi.forEach(b=>{if(y>260){pdf.addPage();y=10}pdf.setFont('helvetica','bold').setFontSize(10);pdf.text(b.judul,12,y+8);y+=10;tulis(b)});
    if(y>250){pdf.addPage();y=10}
    pdf.setFont('helvetica','normal').setFontSize(9);
    [['Dibuat oleh,',USER.nama||USER.username,45],['Mengetahui,','Pimpinan',165]].forEach(([a,b,x])=>{pdf.text(a,x,y+10,{align:'center'});pdf.setLineWidth(.2).line(x-25,y+30,x+25,y+30);pdf.text(String(b),x,y+34,{align:'center'})});
    const hal=pdf.getNumberOfPages();for(let i=1;i<=hal;i++){pdf.setPage(i);pdf.setFontSize(8);pdf.text(`Dicetak ${pTgl(dISO(new Date()))} · Halaman ${i} dari ${hal}`,198,291,{align:'right'})}
    pdf.save(`${L.judul.replace(/ /g,'_')}_${dISO(new Date())}.pdf`);
  }catch(e){kabar('Gagal membuat PDF: '+e.message,null,8000)}
  tombol.disabled=false;
}
})();
