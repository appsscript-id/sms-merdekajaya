/* ===== Laporan: kartu ringkasan + grafik (layar) dan kertas formal A4 (cetak / PDF) ===== */
(()=>{
const css=document.createElement('style');css.textContent=`
.lp-tab button{font-size:14px;padding:8px 18px}
.lf{display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end;background:#fff;border:1px solid var(--line);border-radius:14px;padding:14px;max-width:210mm;margin:0 auto 14px;box-shadow:0 4px 14px #1729430a}
.lf label{flex:1 1 130px;display:grid;gap:4px;font-size:13px;font-weight:bold;color:#526176}.lf input,.lf select,.lf .ddshow{height:42px;font-size:14px;font-weight:normal;color:var(--ink);opacity:1}
.lf-aksi{display:flex;flex-wrap:wrap;gap:8px;margin-left:auto}
.lp-awas{max-width:210mm;margin:0 auto 14px;background:#fff4d6;color:#8a6100;border-radius:10px;padding:11px 14px}
.lp-kartu{max-width:210mm;margin:0 auto 14px}
.lp-kartu{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}
.lp-kartu>div{background:#fff;border:1px solid var(--line);border-top:3px solid #c9d6f2;border-radius:14px;padding:12px 15px;box-shadow:0 4px 14px #1729430a;min-width:0}
.lp-kartu small{display:block;color:var(--muted);font-size:12px;font-weight:600}
.lp-kartu strong{display:block;font-size:19px;margin:4px 0 2px;color:var(--navy);overflow-wrap:anywhere}
.lp-kartu em{display:block;font-style:normal;font-size:11.5px;color:var(--muted)}
.lp-kartu .biru{border-top-color:var(--blue)}.lp-kartu .merah{border-top-color:var(--red)}.lp-kartu .merah strong{color:var(--red)}
.lp-kartu .hijau{border-top-color:var(--green)}.lp-kartu .hijau strong{color:var(--green)}

.lp-gulir{overflow-x:auto}
.lp{background:#fff;color:#000;width:210mm;min-height:297mm;margin:0 auto;padding:14mm 12mm;box-shadow:0 4px 24px #0002;font:11px Arial,sans-serif}
.lp-kop{text-align:center;border-bottom:3px double #000;padding-bottom:8px;line-height:1.5}.lp-kop b{font-size:18px;display:block}
.lp h2{text-align:center;font-size:14px;margin:14px 0 2px}.lp-per{text-align:center;margin-bottom:12px}
.lp table{width:100%;border-collapse:collapse;white-space:normal}
.lp th,.lp td,.lp tr:last-child td{border:1px solid #555;padding:4px 5px;font-size:10px;background:#fff;color:#000}
.lp table.sm th,.lp table.sm td{font-size:8.5px;padding:3px 3px}
.lp th{font-weight:bold;text-align:center}.lp .r{text-align:right;white-space:nowrap}.lp td.c{text-align:center}
@media screen{.lp th[data-k]{cursor:pointer;user-select:none}.lp th[data-k]:hover{background:#eef3fc}.lp th[data-k]::after{content:"";display:inline-block;width:15px;height:15px;margin-left:5px;vertical-align:middle;border-radius:50%;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath d='M5 6l3-3 3 3M5 10l3 3 3-3' fill='none' stroke='white' stroke-opacity='.75' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center/12px no-repeat rgba(128,150,190,.3)}.lp th[data-arah]::after{background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath d='M8 13V3M4 7l4-4 4 4' fill='none' stroke='white' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center/11px no-repeat #3d74e8}.lp th[data-arah="-1"]::after{background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath d='M8 3v10M4 9l4 4 4-4' fill='none' stroke='white' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center/11px no-repeat #3d74e8}}.lp tr.jml td{font-weight:bold;border-top:2px solid #000}
.lp h3{font-size:11px;margin:14px 0 5px}
.lp table.rk tbody td{text-align:center;font-weight:bold;font-size:20px;padding:7px 5px}
#printBody:has(>.lp){background:none;box-shadow:none;padding:0;max-width:none}
@media print{#printBody .lp{width:auto;min-height:0;padding:0 1mm;box-shadow:none}.lp tr{break-inside:avoid}}`;
document.head.appendChild(css);

let CO={},LAP=null,JENIS='omzet';
const DEF={omzet:'ini',piutang:'semua',bayar:'ini',sj:'ini',nota:'ini'};   // periode awal tiap tab
const TAMPIL={omzet:'pel',piutang:'umur',bayar:'rinci',sj:'rinci',nota:'rinci'},TAMPIL0={...TAMPIL};
const PER={};   // periode terakhir tiap tab
const PILIHAN={
  omzet:[['pel','Per Customer'],['bln','Per Bulan'],['mx','Customer × Bulan'],['nota','Rincian Nota']],
  piutang:[['umur','Umur Piutang'],['bln','Sisa per Bulan'],['pel','Sisa per Customer'],['mx','Customer × Bulan'],['nota','Rincian Belum Lunas']],
  bayar:[['rinci','Rincian Pembayaran'],['pel','Per Customer'],['bln','Per Bulan'],['metode','Per Metode'],['mx','Customer × Bulan']],
  sj:[['rinci','Rincian Surat Jalan'],['pel','Per Customer'],['bln','Per Bulan'],['sopir','Per Sopir'],['status','Per Status'],['mx','Customer × Bulan']],
  nota:[['rinci','Rincian Nota'],['status','Per Status Bayar'],['pel','Per Customer'],['bln','Per Bulan'],['mx','Customer × Bulan']]};
const STATUS_OPSI={piutang:[['','Semua status'],['Sebagian','Bayar Sebagian'],['Belum Bayar','Belum Dibayar']],
  nota:[['','Semua status'],['Lunas','Lunas'],['Sebagian','Bayar Sebagian'],['Belum Bayar','Belum Dibayar']]};
const LBL={Lunas:'Lunas',Sebagian:'Bayar Sebagian','Belum Bayar':'Belum Dibayar'};
const SORT={}; // urutan per tabel: {i: kolom, arah: 1 naik / -1 turun}
const BLN=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];

const nilai=v=>{const t=String(v??''),m=t.match(/^(?:(\d{2})\/)?(\d{2})\/(\d{4})$/),b=t.match(/^([A-Z][a-z]{2}) (\d{2,4})$/);
  if(/^[+-]?[\d,]+%$/.test(t))return parseFloat(t.replace(',','.'));
  if(b&&BLN.includes(b[1]))return (b[2].length===2?'20'+b[2]:b[2])+String(BLN.indexOf(b[1])+1).padStart(2,'0');
  return m?m[3]+m[2]+(m[1]||''):/^-?\d{1,3}(\.\d{3})*$/.test(t)?Number(t.replace(/\./g,'')):t};
function urut(b,k){const u=SORT[k];b.k=k;if(!u)return b;
  const banding=(x,y)=>{const a=nilai(x[u.i]),c=nilai(y[u.i]);return typeof a==='number'&&typeof c==='number'?a-c:KOL.compare(String(a),String(c))};
  b.baris=[...b.baris].sort((x,y)=>u.arah*banding(x,y)).map((r,i)=>[i+1,...r.slice(1)]);return b}
// Pemformat dan pembanding dibuat sekali saja: jauh lebih cepat untuk ribuan baris.
const NF=new Intl.NumberFormat('id-ID'),KOL=new Intl.Collator('id',{numeric:true});
const BATAS=100;let SEMUA='';   // layar hanya memuat BATAS baris; SEMUA = filter yang minta seluruh baris
const kunciFilter=()=>[JENIS,TAMPIL[JENIS],...['r_start','r_end','r_customer','r_status','r_cari'].map(i=>$(i)?$(i).value:'')].join('|');
const n=v=>NF.format(Math.round(Number(v||0)));
const rp=v=>'Rp '+n(v);
const jml=(a,f)=>a.reduce((s,x)=>s+Number(x[f]||0),0);
const hari=t=>Math.max(0,Math.round((new Date(dISO(new Date()))-new Date(String(t).slice(0,10)))/864e5))||0;
const pct=(a,b)=>b>0?(a/b*100).toLocaleString('id-ID',{maximumFractionDigits:1})+'%':'-';
const naik=(c,p)=>{if(!(p>0))return '-';const v=(c-p)/p*100;return (v>=0?'+':'')+v.toLocaleString('id-ID',{maximumFractionDigits:1})+'%'};
const bl=k=>BLN[+k.slice(5,7)-1]+' '+k.slice(0,4),blP=k=>BLN[+k.slice(5,7)-1]+' '+k.slice(2,4);
const singkat=v=>{const a=Math.abs(v);return a>=1e9?(v/1e9).toLocaleString('id-ID',{maximumFractionDigits:1})+' M':a>=1e6?(v/1e6).toLocaleString('id-ID',{maximumFractionDigits:1})+' jt':a>=1e3?Math.round(v/1e3)+' rb':String(Math.round(v))};
function kelompok(a,kunci){const m=new Map();a.forEach(x=>{const k=kunci(x);(m.get(k)||m.set(k,[]).get(k)).push(x)});return [...m]}
const bulanDari=(x,f)=>String(x[f]||'').slice(0,7);
const perBulan=(a,f)=>kelompok(a,x=>bulanDari(x,f)).filter(([k])=>/^\d{4}-\d{2}$/.test(k)).sort((p,q)=>p[0].localeCompare(q[0]));
const perNama=(a,f)=>kelompok(a,x=>String(x[f]||'').trim()||'-');
const tglMax=(a,f)=>a.map(x=>String(x[f]||'').slice(0,10)).filter(Boolean).sort().pop()||'';
const stat=x=>x.balance>0.009?(Number(x.paid)>0.009?'Sebagian':'Belum Bayar'):'Lunas';
const gabungSj=x=>Array.isArray(x.sj)?x.sj.join(', '):(x.sj||'-');
const sjKode=x=>String(x.status||'').toUpperCase().trim();
const sjSudah=x=>['INVOICED','FINAL_LEGACY'].includes(sjKode(x)),sjNon=x=>sjKode(x)==='NONAKTIF';
// Laporan per Nota: urut tahun lalu nomor Nota, kecil ke besar.
const thNota=x=>Number(x.invoice_year)||Number(String(x.tanggal).slice(0,4))||0;
const urutNota=a=>[...a].sort((x,y)=>thNota(x)-thNota(y)||KOL.compare(String(x.invoice_no??''),String(y.invoice_no??'')));
const fm=(v,u)=>u?{t:n(v)+' '+u,s:n(v)}:{t:rp(v),s:singkat(v)};
const gBln=(rows,judul,u,ket)=>({judul,tegak:true,ket,items:rows.slice(-12).map(r=>({l:blP(r.k),v:r.v,v2:r.v2,...fm(r.v,u)}))});
const gTop=(rows,judul,u)=>({judul,items:rows.filter(r=>r.v>0).slice(0,8).map(r=>({l:r.l,v:r.v,...fm(r.v,u)}))});

// Tabel silang: pelanggan (baris) x bulan (kolom). Maksimal 8 bulan terakhir agar muat di kertas A4.
function matriks(a,fT,fN,fV,judul,unit){
  let bs=[...new Set(a.map(x=>bulanDari(x,fT)).filter(k=>/^\d{4}-\d{2}$/.test(k)))].sort();
  const potong=bs.length>8;if(potong)bs=bs.slice(-8);
  const isi=a.filter(x=>bs.includes(bulanDari(x,fT)));
  const baris=perNama(isi,fN).map(([k,arr])=>{const per=bs.map(m=>fV(arr.filter(x=>bulanDari(x,fT)===m)));return {k,per,tot:per.reduce((s,v)=>s+v,0)}})
    .sort((p,q)=>q.tot-p.tot||p.k.localeCompare(q.k,'id'));
  const f=v=>v?n(v):'-',kol=['No','Customer',...bs.map(blP),'Jumlah'],sum=bs.map((m,i)=>baris.reduce((s,r)=>s+r.per[i],0));
  return {judul:judul+(potong?' (8 bulan terakhir)':''),kol,tengah:[0],angka:kol.map((_,i)=>i).slice(2),kecil:true,unit,
    baris:baris.map((r,i)=>[i+1,r.k,...r.per.map(f),f(r.tot)]),kaki:['','TOTAL',...sum.map(f),f(sum.reduce((s,v)=>s+v,0))],
    _baris:baris}}

function susun(d){
  const inv=(d.invoices||[]).filter(x=>JENIS!=='omzet'||!x.saldo_awal),f=d.filters,total=jml(inv,'total'),t=TAMPIL[JENIS];
  let judul,ringkas,b,kartu=[],grafik=null;
  const kotak=(kol,isi,tengah)=>({besar:true,kol,baris:[isi],tengah,angka:kol.map((_,i)=>i).filter(i=>!tengah.includes(i))});
  const nomor=a=>a.map((r,i)=>[i+1,...r]);
  const rpA=a=>['subtotal','ppn','total'].map(k=>n(jml(a,k)));
  const topMx=(mx,u)=>gTop(mx._baris.map(r=>({l:r.k,v:r.tot})),'Customer Teratas',u);

  if(JENIS==='omzet'){
    const pel=perNama(inv,'customer_name').sort((a,c)=>jml(c[1],'total')-jml(a[1],'total')),bln=perBulan(inv,'tanggal');
    ringkas=kotak(['Jumlah Nota','DPP','PPN','Total Omzet'],[n(inv.length),n(jml(inv,'subtotal')),n(jml(inv,'ppn')),n(total)],[0]);
    const dpp=jml(inv,'subtotal');
    kartu=[{t:'Total DPP',v:rp(dpp),s:'Omzet + PPN '+rp(total),w:'biru'},{t:'Jumlah Nota',v:n(inv.length),s:pel.length+' customer'},
      {t:'PPN',v:rp(jml(inv,'ppn'))},{t:'Rata-rata DPP per Nota',v:rp(inv.length?dpp/inv.length:0)}];
    grafik=t==='bln'?gBln(bln.map(([k,a])=>({k,v:jml(a,'total')})),'Omzet per Bulan'):gTop(pel.map(([k,a])=>({l:k,v:jml(a,'total')})),'Omzet Customer Teratas');
    if(t==='nota'){judul='Laporan Omzet - Rincian Nota';b={judul:'Rincian Nota',kol:['No','No. Nota','Tanggal','Customer','DPP','PPN','Jumlah'],tengah:[0,1,2],angka:[4,5,6],
      baris:nomor(urutNota(inv).map(x=>[x.invoice_no,pTgl(x.tanggal),x.customer_name,n(x.subtotal),n(x.ppn),n(x.total)])),kaki:['','','','TOTAL',...rpA(inv)]}}
    else if(t==='bln'){judul='Laporan Omzet per Bulan';b={judul:'Omzet per Bulan',kol:['No','Bulan','Jml Nota','DPP','PPN','Jumlah','Naik/Turun'],tengah:[0,1,2,6],angka:[3,4,5],
      baris:nomor(bln.map(([k,a],i)=>[bl(k),a.length,...rpA(a),i?naik(jml(a,'total'),jml(bln[i-1][1],'total')):'-'])),kaki:['','TOTAL',inv.length,...rpA(inv),'']}}
    else if(t==='mx'){judul='Laporan Omzet Customer per Bulan';b=matriks(inv,'tanggal','customer_name',a=>jml(a,'subtotal'),'DPP Customer per Bulan');grafik=topMx(b)}
    else{judul='Laporan Omzet per Customer';b={judul:'Omzet per Customer',kol:['No','Customer','Jml Nota','DPP','PPN','Jumlah','Porsi'],tengah:[0,2,6],angka:[3,4,5],
      baris:nomor(pel.map(([k,a])=>[k,a.length,...rpA(a),pct(jml(a,'total'),total)])),kaki:['','TOTAL',inv.length,...rpA(inv),total?'100%':'-']}}

  }else if(JENIS==='piutang'){
    const belum=inv.filter(x=>x.balance>0.009),sisa=jml(belum,'balance'),dibayar=jml(inv,'paid');
    const pel=perNama(belum,'customer_name').sort((a,c)=>jml(c[1],'balance')-jml(a[1],'balance')),bln=perBulan(inv,'tanggal');
    const ub=a=>[[0,30],[31,60],[61,90],[91,1e9]].map(([x,y])=>jml(a.filter(v=>{const h=hari(v.tanggal);return h>=x&&h<=y}),'balance'));
    const umur=a=>ub(a).map(n),u=ub(belum),tua=belum.reduce((m,x)=>hari(x.tanggal)>(m?hari(m.tanggal):-1)?x:m,null);
    ringkas=kotak(['Nota Belum Lunas','Customer Berpiutang','Total Piutang','Lewat 90 Hari'],[n(belum.length),n(pel.length),n(sisa),n(u[3])],[0,1]);
    kartu=[{t:'Total Piutang',v:rp(sisa),s:belum.length+' nota · '+pel.length+' customer',w:'merah'},
      {t:'Lewat 90 Hari',v:rp(u[3]),s:pct(u[3],sisa)+' dari piutang',w:u[3]>0?'merah':''},
      {t:'Sudah Terbayar',v:pct(dibayar,total),s:rp(dibayar)+' dari '+rp(total),w:'hijau'},
      {t:'Piutang Tertua',v:tua?hari(tua.tanggal)+' hari':'-',s:tua?'Nota '+tua.invoice_no+' · '+tua.customer_name:''}];
    if(t==='nota'){judul='Rincian Nota Belum Lunas';b={judul,kol:['No','No. Nota','Tanggal','Customer','Umur (hari)','Jumlah','Dibayar','Sisa','Status'],tengah:[0,1,2,4,8],angka:[5,6,7],
      baris:nomor(urutNota(belum).map(x=>[x.invoice_no,pTgl(x.tanggal),x.customer_name,hari(x.tanggal),n(x.total),n(x.paid),n(x.balance),LBL[stat(x)]])),
      kaki:['','','','TOTAL','',n(jml(belum,'total')),n(jml(belum,'paid')),n(sisa),'']};
      grafik=gTop(pel.map(([k,a])=>({l:k,v:jml(a,'balance')})),'Piutang Customer Teratas')}
    else if(t==='bln'){judul='Laporan Sisa Piutang per Bulan';b={judul:'Sisa Piutang per Bulan Nota',kol:['No','Bulan','Jml Nota','Belum Lunas','Jumlah','Dibayar','Sisa Piutang','% Terbayar'],tengah:[0,1,2,3,7],angka:[4,5,6],
      baris:nomor(bln.map(([k,a])=>[bl(k),a.length,a.filter(x=>x.balance>0.009).length,n(jml(a,'total')),n(jml(a,'paid')),n(jml(a,'balance')),pct(jml(a,'paid'),jml(a,'total'))])),
      kaki:['','TOTAL',inv.length,belum.length,n(total),n(dibayar),n(sisa),pct(dibayar,total)]};
      grafik=gBln(bln.map(([k,a])=>({k,v:jml(a,'balance'),v2:jml(a,'total')})),'Total Nota vs Sisa Piutang per Bulan',null,['Total Nota','Sisa Piutang'])}
    else if(t==='pel'){judul='Laporan Sisa Piutang per Customer';b={judul:'Sisa Piutang per Customer',kol:['No','Customer','Nota Belum Lunas','Jumlah','Dibayar','Sisa Piutang','Porsi','Nota Tertua','Umur Tertua'],tengah:[0,2,6,7,8],angka:[3,4,5],
      baris:nomor(pel.map(([k,a])=>{const tg=a.map(x=>String(x.tanggal).slice(0,10)).sort()[0];return [k,a.length,n(jml(a,'total')),n(jml(a,'paid')),n(jml(a,'balance')),pct(jml(a,'balance'),sisa),pTgl(tg),hari(tg)+' hari']})),
      kaki:['','TOTAL',belum.length,n(jml(belum,'total')),n(jml(belum,'paid')),n(sisa),sisa?'100%':'-','','']};
      grafik=gTop(pel.map(([k,a])=>({l:k,v:jml(a,'balance')})),'Piutang Customer Teratas')}
    else if(t==='mx'){judul='Laporan Sisa Piutang Customer per Bulan';b=matriks(belum,'tanggal','customer_name',a=>jml(a,'balance'),'Sisa Piutang Customer per Bulan Nota');grafik=topMx(b)}
    else{judul='Laporan Umur Piutang';b={judul:'Umur Piutang per Customer',kol:['No','Customer','Jml Nota','0-30 hari','31-60 hari','61-90 hari','> 90 hari','Jumlah Piutang'],tengah:[0,2],angka:[3,4,5,6,7],
      baris:nomor(pel.map(([k,a])=>[k,a.length,...umur(a),n(jml(a,'balance'))])),kaki:['','TOTAL',belum.length,...umur(belum),n(sisa)]};
      grafik={judul:'Piutang menurut Umur',tegak:true,items:['0-30 hari','31-60 hari','61-90 hari','> 90 hari'].map((l,i)=>({l,v:u[i],...fm(u[i])}))}}

  }else if(JENIS==='bayar'){
    const a=d.payments||[],pot=x=>x.reduce((s,p)=>s+potongan(p),0),terima=jml(a,'nominal'),lunas=terima+pot(a);
    const pel=perNama(a,'nama_customer').sort((p,q)=>jml(q[1],'nominal')-jml(p[1],'nominal')),bln=perBulan(a,'tanggal_bayar');
    judul='Laporan Penerimaan Pembayaran';
    ringkas=kotak(['Jumlah Pembayaran','Uang Diterima','Potongan / Selisih','Total Pelunasan'],[n(a.length),n(terima),n(pot(a)),n(lunas)],[0]);
    kartu=[{t:'Uang Diterima',v:rp(terima),s:a.length+' pembayaran',w:'hijau'},{t:'Potongan / Selisih',v:rp(pot(a)),s:pct(pot(a),lunas)+' dari pelunasan'},
      {t:'Total Pelunasan',v:rp(lunas),s:'diterima + potongan',w:'biru'},{t:'Rata-rata per Pembayaran',v:rp(a.length?terima/a.length:0),s:pel.length+' customer membayar'}];
    grafik=t==='bln'?gBln(bln.map(([k,x])=>({k,v:jml(x,'nominal')})),'Uang Diterima per Bulan'):gTop(pel.map(([k,x])=>({l:k,v:jml(x,'nominal')})),'Pembayaran Customer Teratas');
    if(t==='pel'){judul='Laporan Pembayaran per Customer';b={judul:'Pembayaran per Customer',kol:['No','Customer','Jml Bayar','Diterima','Potongan','Jumlah Pelunasan','Porsi','Terakhir Bayar'],tengah:[0,2,6,7],angka:[3,4,5],
      baris:nomor(pel.map(([k,x])=>[k,x.length,n(jml(x,'nominal')),n(pot(x)),n(jml(x,'nominal')+pot(x)),pct(jml(x,'nominal'),terima),pTgl(tglMax(x,'tanggal_bayar'))])),
      kaki:['','TOTAL',a.length,n(terima),n(pot(a)),n(lunas),terima?'100%':'-','']}}
    else if(t==='bln'){judul='Laporan Pembayaran per Bulan';b={judul:'Pembayaran per Bulan',kol:['No','Bulan','Jml Bayar','Diterima','Potongan','Jumlah Pelunasan','Naik/Turun'],tengah:[0,1,2,6],angka:[3,4,5],
      baris:nomor(bln.map(([k,x],i)=>[bl(k),x.length,n(jml(x,'nominal')),n(pot(x)),n(jml(x,'nominal')+pot(x)),i?naik(jml(x,'nominal'),jml(bln[i-1][1],'nominal')):'-'])),
      kaki:['','TOTAL',a.length,n(terima),n(pot(a)),n(lunas),'']}}
    else if(t==='metode'){judul='Laporan Pembayaran per Metode';const mt=perNama(a.map(x=>({...x,metode:x.metode||'-'})),'metode').sort((p,q)=>jml(q[1],'nominal')-jml(p[1],'nominal'));
      b={judul:'Pembayaran per Metode',kol:['No','Metode','Jml Bayar','Diterima','Potongan','Porsi'],tengah:[0,2,5],angka:[3,4],
      baris:nomor(mt.map(([k,x])=>[k,x.length,n(jml(x,'nominal')),n(pot(x)),pct(jml(x,'nominal'),terima)])),kaki:['','TOTAL',a.length,n(terima),n(pot(a)),terima?'100%':'-']};
      grafik=gTop(mt.map(([k,x])=>({l:k,v:jml(x,'nominal')})),'Uang Diterima per Metode')}
    else if(t==='mx'){judul='Laporan Pembayaran Customer per Bulan';b=matriks(a,'tanggal_bayar','nama_customer',x=>jml(x,'nominal'),'Uang Diterima Customer per Bulan');grafik=topMx(b)}
    else{b={judul:'Rincian Penerimaan Pembayaran',kol:['No','No. Transaksi','Tanggal','Customer','Metode','Referensi','Diterima','Potongan'],tengah:[0,1,2,4,5],angka:[6,7],
      baris:nomor([...a].sort((p,q)=>String(p.tanggal_bayar).localeCompare(String(q.tanggal_bayar))).map(x=>[x.no_bukti||'-',pTgl(x.tanggal_bayar),x.nama_customer,x.metode||'-',x.referensi_bukti||'-',n(x.nominal),n(potongan(x))])),
      kaki:['','','','','','TOTAL',n(terima),n(pot(a))]}}

  }else if(JENIS==='sj'){
    const a=d.deliveries||[],sudah=a.filter(sjSudah).length,non=a.filter(sjNon).length,belum=a.length-sudah-non;
    const pel=perNama(a,'customer_name').sort((p,q)=>q[1].length-p[1].length),bln=perBulan(a,'tanggal');
    judul='Daftar Surat Jalan';
    ringkas=kotak(['Jumlah Surat Jalan','Sudah Dinota','Belum Dinota'],[n(a.length),n(sudah),n(belum)],[0,1,2]);
    kartu=[{t:'Jumlah Surat Jalan',v:n(a.length),s:pel.length+' customer',w:'biru'},{t:'Sudah Dinota',v:n(sudah),s:pct(sudah,a.length)+' dari total',w:'hijau'},
      {t:'Belum Dinota',v:n(belum),s:belum?'perlu dibuatkan nota':'semua sudah dinota',w:belum?'merah':''},{t:'Sopir Bertugas',v:n(new Set(a.map(x=>x.driver_name).filter(Boolean)).size),s:non?non+' surat jalan nonaktif':''}];
    grafik=t==='bln'?gBln(bln.map(([k,x])=>({k,v:x.length})),'Jumlah Surat Jalan per Bulan','SJ'):gTop(pel.map(([k,x])=>({l:k,v:x.length})),'Surat Jalan per Customer','SJ');
    if(t==='pel'){judul='Laporan Surat Jalan per Customer';b={judul:'Surat Jalan per Customer',kol:['No','Customer','Jml SJ','Sudah Dinota','Belum Dinota','Porsi','Terakhir'],tengah:[0,2,3,4,5,6],angka:[],
      baris:nomor(pel.map(([k,x])=>[k,x.length,x.filter(sjSudah).length,x.filter(y=>!sjSudah(y)&&!sjNon(y)).length,pct(x.length,a.length),pTgl(tglMax(x,'tanggal'))])),kaki:['','TOTAL',a.length,sudah,belum,a.length?'100%':'-','']}}
    else if(t==='bln'){judul='Laporan Surat Jalan per Bulan';b={judul:'Surat Jalan per Bulan',kol:['No','Bulan','Jml SJ','Sudah Dinota','Belum Dinota','Naik/Turun'],tengah:[0,1,2,3,4,5],angka:[],
      baris:nomor(bln.map(([k,x],i)=>[bl(k),x.length,x.filter(sjSudah).length,x.filter(y=>!sjSudah(y)&&!sjNon(y)).length,i?naik(x.length,bln[i-1][1].length):'-'])),kaki:['','TOTAL',a.length,sudah,belum,'']}}
    else if(t==='sopir'){judul='Laporan Surat Jalan per Sopir';const sp=perNama(a.map(x=>({...x,driver_name:x.driver_name||'-'})),'driver_name').sort((p,q)=>q[1].length-p[1].length);
      b={judul:'Surat Jalan per Sopir',kol:['No','Sopir','Jml SJ','Customer Dilayani','Porsi','Terakhir'],tengah:[0,2,3,4,5],angka:[],
      baris:nomor(sp.map(([k,x])=>[k,x.length,new Set(x.map(y=>y.customer_name)).size,pct(x.length,a.length),pTgl(tglMax(x,'tanggal'))])),kaki:['','TOTAL',a.length,'',a.length?'100%':'-','']};
      grafik=gTop(sp.map(([k,x])=>({l:k,v:x.length})),'Surat Jalan per Sopir','SJ')}
    else if(t==='status'){judul='Laporan Surat Jalan per Status';const st=perNama(a.map(x=>({...x,status:dLabel(x.status)})),'status').sort((p,q)=>q[1].length-p[1].length);
      b={judul:'Surat Jalan per Status',kol:['No','Status','Jml SJ','Porsi'],tengah:[0,2,3],angka:[],baris:nomor(st.map(([k,x])=>[k,x.length,pct(x.length,a.length)])),kaki:['','TOTAL',a.length,a.length?'100%':'-']};
      grafik=gTop(st.map(([k,x])=>({l:k,v:x.length})),'Surat Jalan per Status','SJ')}
    else if(t==='mx'){judul='Laporan Surat Jalan Customer per Bulan';b=matriks(a,'tanggal','customer_name',x=>x.length,'Jumlah Surat Jalan Customer per Bulan');grafik=gTop(b._baris.map(r=>({l:r.k,v:r.tot})),'Customer Teratas','SJ')}
    else{b={judul:'Rincian Surat Jalan',kol:['No','No. SJ','Tanggal','Customer','No. SJ Customer','PO','Sopir','Status'],tengah:[0,1,2,4,5,6,7],angka:[],
      baris:nomor([...a].sort((p,q)=>String(p.tanggal).slice(0,10).localeCompare(String(q.tanggal).slice(0,10))||String(p.delivery_no).localeCompare(String(q.delivery_no),'id',{numeric:true})).map(x=>[x.delivery_no,pTgl(x.tanggal),x.customer_name,x.sj_customer||'-',x.customer_po||'-',x.driver_name||'-',dLabel(x.status)]))}}

  }else{ // nota
    const dibayar=jml(inv,'paid'),sisa=jml(inv,'balance'),lunas=inv.filter(x=>stat(x)==='Lunas').length;
    const pel=perNama(inv,'customer_name').sort((p,q)=>jml(q[1],'total')-jml(p[1],'total')),bln=perBulan(inv,'tanggal');
    judul='Laporan Nota';
    ringkas=kotak(['Jumlah Nota','Total Nilai','Terbayar','Sisa Piutang'],[n(inv.length),n(total),n(dibayar),n(sisa)],[0]);
    kartu=[{t:'Jumlah Nota',v:n(inv.length),s:pel.length+' customer',w:'biru'},{t:'Total Nilai',v:rp(total),s:'rata-rata '+rp(inv.length?total/inv.length:0)},
      {t:'Terbayar',v:rp(dibayar),s:pct(dibayar,total)+' · '+lunas+' nota lunas',w:'hijau'},{t:'Sisa Piutang',v:rp(sisa),s:(inv.length-lunas)+' nota belum lunas',w:sisa>0?'merah':''}];
    grafik=t==='bln'?gBln(bln.map(([k,a])=>({k,v:jml(a,'balance'),v2:jml(a,'total')})),'Total Nota vs Sisa Piutang per Bulan',null,['Total Nota','Sisa Piutang']):gTop(pel.map(([k,a])=>({l:k,v:jml(a,'total')})),'Nilai Nota Customer Teratas');
    const rl=a=>[a.filter(x=>stat(x)==='Lunas').length,a.filter(x=>stat(x)!=='Lunas').length,n(jml(a,'total')),n(jml(a,'paid')),n(jml(a,'balance'))];
    if(t==='status'){judul='Laporan Nota per Status Pembayaran';b={judul:'Nota per Status Pembayaran',kol:['No','Status','Jml Nota','Jumlah','Dibayar','Sisa','Porsi'],tengah:[0,2,6],angka:[3,4,5],
      baris:nomor(['Lunas','Sebagian','Belum Bayar'].map(s=>{const x=inv.filter(y=>stat(y)===s);return [LBL[s],x.length,n(jml(x,'total')),n(jml(x,'paid')),n(jml(x,'balance')),pct(x.length,inv.length)]})),
      kaki:['','TOTAL',inv.length,n(total),n(dibayar),n(sisa),inv.length?'100%':'-']};
      grafik={judul:'Nilai Nota menurut Status',items:['Lunas','Sebagian','Belum Bayar'].map(s=>{const v=jml(inv.filter(y=>stat(y)===s),'total');return {l:LBL[s],v,...fm(v)}}).filter(i=>i.v>0)}}
    else if(t==='pel'){judul='Laporan Nota per Customer';b={judul:'Nota per Customer',kol:['No','Customer','Jml Nota','Lunas','Belum Lunas','Jumlah','Dibayar','Sisa'],tengah:[0,2,3,4],angka:[5,6,7],
      baris:nomor(pel.map(([k,a])=>[k,a.length,...rl(a)])),kaki:['','TOTAL',inv.length,lunas,inv.length-lunas,n(total),n(dibayar),n(sisa)]}}
    else if(t==='bln'){judul='Laporan Nota per Bulan';b={judul:'Nota per Bulan',kol:['No','Bulan','Jml Nota','Lunas','Belum Lunas','Jumlah','Dibayar','Sisa'],tengah:[0,1,2,3,4],angka:[5,6,7],
      baris:nomor(bln.map(([k,a])=>[bl(k),a.length,...rl(a)])),kaki:['','TOTAL',inv.length,lunas,inv.length-lunas,n(total),n(dibayar),n(sisa)]}}
    else if(t==='mx'){judul='Laporan Nilai Nota Customer per Bulan';b=matriks(inv,'tanggal','customer_name',a=>jml(a,'total'),'Nilai Nota Customer per Bulan');grafik=topMx(b)}
    else{b={judul:'Rincian Nota',kol:['No','No. Nota','No. SJ','Tanggal','Customer','Jumlah','Dibayar','Sisa','Status'],tengah:[0,1,3,8],angka:[5,6,7],
      baris:nomor(urutNota(inv).map(x=>[x.invoice_no,gabungSj(x),pTgl(x.tanggal),x.customer_name,n(x.total),n(x.paid),n(x.balance),LBL[stat(x)]])),
      kaki:['','','','','TOTAL',n(total),n(dibayar),n(sisa),'']}}
  }

  const st=$('r_status')&&$('r_status').value,cari=$('r_cari')&&$('r_cari').value.trim();
  const ekstra=(['piutang','nota'].includes(JENIS)&&st?' · Status: '+LBL[st]:'')+(cari?` · Pencarian: "${cari}"`:'');
  const dari=f.start_date?pTgl(f.start_date):'awal',sampai=f.end_date?pTgl(f.end_date):'sekarang';
  const periode=JENIS==='piutang'?`Nota ${dari} s/d ${sampai} · sisa per ${pTgl(dISO(new Date()))}`:`Periode: ${dari} s/d ${sampai}`;
  return {judul:judul.toUpperCase(),periode:`${periode} · ${f.customer_name||'Semua Customer'}${ekstra} · dalam Rupiah`,ringkas,kartu,grafik,isi:[urut(b,JENIS+'_'+t)]};
}

// Sel di kiri baris jumlah digabung menjadi satu, supaya tulisan JUMLAH tepat di tengah.
const lebarJumlah=k=>{let i=k.indexOf('TOTAL');if(i<0)return 0;i++;while(k[i]==='')i++;return i};
const tabel=(b,batas)=>{const tr=(r,k)=>`<tr class="${k}">${r.map((v,i)=>`<td class="${b.angka.includes(i)?'r':(b.tengah||[]).includes(i)?'c':''}">${esc(v)}</td>`).join('')}</tr>`;
  const kaki=k=>{const g=lebarJumlah(k),baris=tr(k,'jml');if(!g)return baris;
    return `<tr class="jml"><td class="c" colspan="${g}">TOTAL</td>${k.slice(g).map((v,i)=>`<td class="${b.angka.includes(i+g)?'r':(b.tengah||[]).includes(i+g)?'c':''}">${esc(v)}</td>`).join('')}</tr>`};
  const kls=b.besar?'rk':(b.kecil||b.kol.length>8)?'sm':'';
  return `<table${kls?` class="${kls}"`:''}><thead><tr>${b.kol.map((t,i)=>{const u=SORT[b.k];return `<th${b.k&&i?` data-k="${b.k}" data-i="${i}" title="Klik untuk mengurutkan"${u&&u.i===i?` data-arah="${u.arah}"`:''}`:''}>${t}</th>`}).join('')}</tr></thead><tbody>${(batas?b.baris.slice(0,batas):b.baris).map(r=>tr(r,'')).join('')||`<tr><td colspan="${b.kol.length}" style="text-align:center">Tidak ada data.</td></tr>`}${b.kaki&&b.baris.length?kaki(b.kaki):''}</tbody></table>`};

const htmlKartu=k=>k&&k.length?`<div class="lp-kartu noprint">${k.map(c=>`<div class="${c.w||''}"><small>${esc(c.t)}</small><strong>${esc(c.v)}</strong>${c.s?`<em>${esc(c.s)}</em>`:''}</div>`).join('')}</div>`:'';
// Pencarian dan status disaring di browser, tanpa mengambil data ulang.
function khusus(d){
  const q=($('r_cari')&&$('r_cari').value||'').trim().toLowerCase(),s=['piutang','nota'].includes(JENIS)&&$('r_status')?$('r_status').value:'';
  if(!q&&!s)return d;
  const ada=(x,k)=>k.some(c=>String(x[c]??'').toLowerCase().includes(q));
  return Object.assign({},d,{
    invoices:(d.invoices||[]).filter(x=>(!q||ada(x,['invoice_no','customer_name','sj']))&&(!s||stat(x)===s)),
    payments:(d.payments||[]).filter(x=>!q||ada(x,['no_bukti','nama_customer','metode','referensi_bukti'])),
    deliveries:(d.deliveries||[]).filter(x=>!q||ada(x,['delivery_no','customer_name','driver_name','customer_po','sj_customer','wilayah','status']))})}

renderReports=d0=>{
  const f=d0.filters;if(!$('r_start')||f.start_date!==$('r_start').value||f.end_date!==$('r_end').value||f.customer_id!==$('r_customer').value)return;
  REPORT_DATA=d0;const d=khusus(d0);LAP=susun(d);
  const batas=SEMUA===kunciFilter()?0:BATAS,banyak=Math.max(0,...LAP.isi.map(b=>b.baris.length));
  const nol=['omzet','piutang','nota'].includes(JENIS)?(d.invoices||[]).filter(x=>!(x.total>0)).length:0;
  $('reportResult').innerHTML=(nol?`<div class="lp-awas">⚠ <b>${nol} nota bernilai Rp 0</b>, kemungkinan harganya belum diisi. Periksa sebelum laporan diserahkan.</div>`:'')+
  htmlKartu(LAP.kartu)+
  (batas&&banyak>batas?`<div class="lp-awas noprint" style="background:#eef3fc;color:#17306f">Menampilkan ${batas} dari ${n(banyak)} baris. Total, Cetak, dan PDF memakai semua baris. <button class="alt" id="lp_semua">Tampilkan semua</button></div>`:'')+
  `<div class="lp-gulir"><div class="lp" id="lp_kertas"><div class="lp-kop" style="position:relative">${logoKop(CO)}<b>${esc(CO.nama||'CV. MERDEKA JAYA')}</b>${esc(CO.alamat||'')}${CO.telp?'<br>Telp. '+esc(CO.telp):''}${CO.email?' &nbsp; Email: '+esc(CO.email):''}</div>
  <h2>${LAP.judul}</h2><div class="lp-per">${esc(LAP.periode)}</div>${LAP.isi.map(b=>tabel(b,batas)).join('')}</div></div>`;
};

/* Semua data diambil sekali (di latar belakang), lalu disaring di browser: klik laporan langsung tampil. */
const lengkap=()=>!!(PT.data&&PT.data.deliveries&&PT.data.bukti&&PT.data.sjx);
function saring(d){
  const a=$('r_start').value,z=$('r_end').value,c=$('r_customer').value;
  const cocok=kolom=>x=>{const t=String(x[kolom]||'').slice(0,10);return (!c||String(x.customer_id||'')===c)&&(!a||(t&&t>=a))&&(!z||(t&&t<=z))};
  const sjx=d.sjx||{};const bukti=Object.assign({},d.bukti||{});(d.riwayat||[]).forEach(p=>{if(p.no_bukti&&!bukti[p.payment_id])bukti[p.payment_id]=p.no_bukti});
  const pel=(BOOT.customers||[]).find(x=>String(x.customer_id)===c);
  return {filters:{start_date:a,end_date:z,customer_id:c,customer_name:pel?pel.nama:''},
    invoices:d.invoices.filter(cocok('tanggal')),payments:d.payments.filter(cocok('tanggal_bayar')).map(x=>x.no_bukti?x:Object.assign({},x,{no_bukti:bukti[x.payment_id]||''})),deliveries:d.deliveries.filter(cocok('tanggal')).map(x=>{const v=sjx[x.delivery_id]||sjx['no:'+x.delivery_no]||{};return Object.assign({},x,{customer_po:x.customer_po||v.customer_po||'',sj_customer:x.sj_customer||v.sj_customer||''})})};
}
// ambil=true hanya saat menu Laporan dibuka; mengganti filter tidak menghubungi server.
loadReports=ambil=>{
  if(!$('r_start'))return;
  PER[JENIS]={p:$('r_periode').value,a:$('r_start').value,z:$('r_end').value};
  const a=$('r_start').value,z=$('r_end').value;
  if(a&&z&&a>z){$('reportResult').innerHTML='<div class="panel error">Tanggal mulai tidak boleh melewati tanggal akhir.</div>';return}
  const tampil=()=>{if(store('mj_page')!=='reports'||!$('r_start'))return;const x=$('r_start').value,y=$('r_end').value;if(!x||!y||x<=y)renderReports(saring(PT.data))};
  if(lengkap()){tampil();if(ambil!==true||piutangSegar())return}
  else $('reportResult').innerHTML='<div class="panel muted">Mengambil data laporan...</div>';
  // Data PT lama (tanpa Surat Jalan) dianggap basi agar diambil ulang.
  if(!lengkap())PT.gen=-1;
  piutangAmbil().then(tampil).catch(e=>{if(!$('reportResult'))return;
    if(lengkap())kabar('Data laporan belum bisa diperbarui: '+e.message,null,8000);
    else $('reportResult').innerHTML=`<div class="panel error">Gagal memuat laporan: ${esc(e.message)}</div>`});
};

window.resetLaporan=()=>{JENIS='omzet';Object.assign(TAMPIL,{omzet:'pel',piutang:'umur',bayar:'rinci',sj:'rinci',nota:'rinci'});Object.keys(SORT).forEach(k=>delete SORT[k]);Object.keys(PER).forEach(k=>delete PER[k])};

reports=()=>{
  const opsi=a=>a.map(([v,t])=>`<option value="${v}">${t}</option>`).join('');
  $('content').innerHTML=`<div class="dl-chips lp-tab" style="max-width:210mm;margin:0 auto 10px">${[['omzet','Omzet'],['piutang','Piutang'],['bayar','Pembayaran'],['sj','Surat Jalan'],['nota','Nota']].map(([v,t])=>`<button class="alt" data-jenis="${v}">${t}</button>`).join('')}</div><div class="lf">
    <label>Tampilan<select id="r_tampil"></select></label>
    <label>Periode<select id="r_periode">${opsi([['ini','Bulan ini'],['lalu','Bulan lalu'],['tahun','Tahun ini'],['semua','Semua'],['','Pilih tanggal']])}</select></label>
    <label>Dari<input type="date" id="r_start"></label><label>Sampai<input type="date" id="r_end"></label>
    <label style="flex-basis:220px">Customer<input class="cf-in" id="r_cust_cari" data-sel="r_customer" type="text" autocomplete="off" aria-label="Customer"><select id="r_customer" hidden><option value="">Semua Customer</option>${(BOOT.customers||[]).map(c=>`<option value="${esc(c.customer_id)}">${esc(c.nama)}</option>`).join('')}</select></label>
    <label id="r_statusbox" style="flex-basis:160px">Status<select id="r_status"></select></label>
    <label style="flex-basis:200px">Cari<input id="r_cari" type="search" placeholder="Nota / customer / sopir..." autocomplete="off"></label>
    <div class="lf-aksi"><button class="alt" id="r_reset" title="Kembalikan semua filter tab ini ke awal">↺ Reset</button><button class="alt" id="r_cetak">🖨 Cetak</button><button class="alt" id="r_excel">📗 Excel</button><button id="r_pdf">⬇ Simpan PDF</button></div></div><div id="reportResult"></div>`;
  const atur=()=>{const p=$('r_periode').value;if(!p)return;const t=new Date(),y=t.getFullYear(),m=t.getMonth();
    $('r_start').value={ini:dISO(new Date(y,m,1)),lalu:dISO(new Date(y,m-1,1)),tahun:y+'-01-01',semua:''}[p];
    $('r_end').value={ini:dISO(t),lalu:dISO(new Date(y,m,0)),tahun:dISO(t),semua:''}[p]};
  atur();
  $('r_periode').onchange=()=>{atur();loadReports()};
  $('r_start').onchange=$('r_end').onchange=()=>{$('r_periode').value='';loadReports()};
  $('r_customer').onchange=()=>loadReports();
  // Kotak "Pilih..." berpencarian (kombo.js); nilainya diteruskan ke select r_customer.
  $('r_cust_cari').onchange=e=>{const el=$('r_customer'),o=[...el.options].find(x=>x.value&&x.text.replace(/\s+/g,' ').trim()===e.target.value);
    el.value=o?o.value:'';e.target.value=o?o.text:'';loadReports()};
  const ulang=()=>{if($('lp_kertas'))renderReports(REPORT_DATA)};
  $('r_tampil').onchange=e=>{TAMPIL[JENIS]=e.target.value;ulang()};
  $('r_status').onchange=ulang;$('r_cari').oninput=ulang;
  const tombol=[...document.querySelectorAll('[data-jenis]')];
  const pilih=(j,ambil)=>{JENIS=j;const p=PILIHAN[j],so=STATUS_OPSI[j];
    tombol.forEach(b=>b.classList.toggle('on',b.dataset.jenis===j));
    $('r_tampil').innerHTML=opsi(p);$('r_tampil').value=TAMPIL[j];
    $('r_statusbox').style.display=so?'':'none';$('r_status').innerHTML=so?opsi(so):'';
    const s=PER[j]||{p:DEF[j]};$('r_periode').value=s.p;
    if(s.p)atur();else{$('r_start').value=s.a||'';$('r_end').value=s.z||''}
    loadReports(ambil)};
  tombol.forEach(b=>b.onclick=()=>pilih(b.dataset.jenis));
  $('reportResult').onclick=e=>{if(e.target.closest('#lp_semua')){SEMUA=kunciFilter();return renderReports(REPORT_DATA)}
    const th=e.target.closest('th[data-k]');if(!th)return;const k=th.dataset.k,i=+th.dataset.i,u=SORT[k];
    SORT[k]={i,arah:u&&u.i===i?-u.arah:1};renderReports(REPORT_DATA)};
  $('r_reset').onclick=()=>{$('r_cari').value='';$('r_customer').value='';$('r_cust_cari').value='';$('r_status').value='';delete PER[JENIS];TAMPIL[JENIS]=TAMPIL0[JENIS];
    Object.keys(SORT).forEach(k=>{if(k.startsWith(JENIS+'_'))delete SORT[k]});pilih(JENIS)};
  $('r_cetak').onclick=cetakLap;$('r_excel').onclick=simpanExcel;$('r_pdf').onclick=simpanPdf;
  api('webPengaturan',TOKEN,'getCompany').then(c=>{CO=c||{};if($('lp_kertas'))renderReports(REPORT_DATA)}).catch(()=>{});
  pilih(JENIS,true);
};

function cetakLap(){if(!$('lp_kertas'))return kabar('Laporan belum siap.');
  const k=$('lp_kertas').cloneNode(true);k.removeAttribute('id');k.querySelectorAll('table').forEach(t=>t.remove());
  k.insertAdjacentHTML('beforeend',LAP.isi.map(b=>tabel(b)).join(''));$('printBody').innerHTML=k.outerHTML;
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
    tengah(CO.nama||'CV. MERDEKA JAYA',15,15,true);const kontak=[CO.telp&&'Telp. '+CO.telp,CO.email&&'Email: '+CO.email];
    if(CO.logo){const g=pdf.getImageProperties(CO.logo),sk=Math.min(30/g.width,13/g.height);pdf.addImage(CO.logo,'PNG',12,9,g.width*sk,g.height*sk);
      tengah(CO.alamat||'',19,8.5);tengah(kontak.filter(Boolean).join('   '),22.8,8.5)}
    else tengah([CO.alamat,...kontak].filter(Boolean).join(' · '),20,9);
    pdf.setLineWidth(.6).line(12,24,198,24);tengah(L.judul,31,12,true);tengah(L.periode,36,9);
    let y=40;
    const tulis=b=>{pdf.autoTable({startY:y,head:[b.kol],body:b.baris.length?b.baris:[[{content:'Tidak ada data.',colSpan:b.kol.length}]],foot:b.kaki&&b.baris.length?[lebarJumlah(b.kaki)?[{content:'TOTAL',colSpan:lebarJumlah(b.kaki),styles:{halign:'center'}},...b.kaki.slice(lebarJumlah(b.kaki))]:b.kaki]:undefined,showFoot:'lastPage',theme:'grid',margin:{left:12,right:12,bottom:14},
      styles:{fontSize:b.kol.length>9?6.5:b.kol.length>7?7:8,cellPadding:1.4,textColor:0,lineColor:80,lineWidth:.15},headStyles:{fillColor:255,halign:'center'},footStyles:{fillColor:255},
      didParseCell:c=>{if(c.section==='head'||c.cell.colSpan>1)return;if(b.besar){Object.assign(c.cell.styles,{halign:'center',fontStyle:'bold',fontSize:16});return}const i=c.column.index;if(b.angka.includes(i))c.cell.styles.halign='right';else if((b.tengah||[]).includes(i))c.cell.styles.halign='center'}});y=pdf.lastAutoTable.finalY};
    y+=2;L.isi.forEach(b=>tulis(b));
    const hal=pdf.getNumberOfPages();for(let i=1;i<=hal;i++){pdf.setPage(i);pdf.setFontSize(8);pdf.text(`Dicetak ${pTgl(dISO(new Date()))} · Halaman ${i} dari ${hal}`,198,291,{align:'right'})}
    pdf.save(`${L.judul.replace(/ /g,'_')}_${dISO(new Date())}.pdf`);
  }catch(e){kabar('Gagal membuat PDF: '+e.message,null,8000)}
  tombol.disabled=false;
}

/* Isi tabel berupa teks ("1.250.000", "12,5%", "30/12/2026"); di Excel dijadikan angka dan tanggal asli supaya bisa dihitung. */
const FMT_UANG='#,##0;-#,##0;"-"';
function selExcel(v,angka,judul){
  const t=String(v===undefined||v===null?'':v).trim(),uang=FMT_UANG;
  if(typeof v==='number')return {v,f:uang};
  if(angka&&t==='-')return {v:0,f:uang};
  if(/^-?\d{1,3}(\.\d{3})*$/.test(t)&&(angka||!/^No\.|Referensi|PO/.test(judul)))return {v:Number(t.replace(/\./g,'')),f:uang};
  if(/^No\. (Nota|SJ)$/.test(judul)&&/^[1-9]\d{0,14}$/.test(t))return {v:Number(t),f:'0'};
  let m=/^([+-]?\d+(?:,\d+)?)\s?%$/.exec(t);if(m)return {v:Number(m[1].replace(',','.'))/100,f:m[1].includes(',')?'0.0%':'0%'};
  m=/^(\d{2})[\/-](\d{2})[\/-](\d{4})$/.exec(t);if(m)return {v:new Date(Date.UTC(+m[3],m[2]-1,+m[1])),f:'dd/mm/yyyy'};
  return {v:t};
}
async function simpanExcel(){if(!$('lp_kertas'))return kabar('Laporan belum siap.');
  const L=LAP,tombol=$('r_excel');tombol.disabled=true;
  try{
    if(!window.ExcelJS)await muat('https://cdnjs.cloudflare.com/ajax/libs/exceljs/4.4.0/exceljs.min.js').catch(()=>{throw new Error('Periksa internet.')});
    const wb=new window.ExcelJS.Workbook(),ws=wb.addWorksheet('Laporan'),b=L.isi[0],kol=b.kol.length;
    const garis={style:'thin',color:{argb:'FF8C96A8'}},kotak={top:garis,left:garis,bottom:garis,right:garis};
    const judul=(teks,ukuran,tebal)=>{const r=ws.addRow([teks]);ws.mergeCells(r.number,1,r.number,kol);r.getCell(1).font={bold:tebal,size:ukuran};r.getCell(1).alignment={horizontal:'center',wrapText:true};return r};
    judul(CO.nama||'CV. MERDEKA JAYA',14,true);judul(L.judul,12,true);judul(L.periode,10,false).height=28;ws.addRow([]);
    const lebar=b.kol.map(t=>Math.max(5,String(t).length+2));
    const tulis=(isi,jenis)=>{const r=ws.addRow([]);isi.forEach((v,i)=>{const c=r.getCell(i+1),angka=b.angka.includes(i);
      const x=jenis==='kepala'?{v:String(v)}:selExcel(v,angka,String(b.kol[i]));c.value=x.v;if(x.f)c.numFmt=x.f;c.border=kotak;
      c.alignment={vertical:'middle',horizontal:jenis==='kepala'||b.besar||(b.tengah||[]).includes(i)?'center':angka?'right':'left'};
      if(jenis==='kepala'){c.font={bold:true,color:{argb:'FFFFFFFF'}};c.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF2858C7'}}}
      if(jenis==='total'){c.font={bold:true};c.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FFE9F0FD'}}}
      const panjang=x.f===FMT_UANG?Math.round(x.v).toLocaleString('id-ID').length:x.v instanceof Date?10:String(x.v).length;
      lebar[i]=Math.min(45,Math.max(lebar[i],panjang+2))});return r};
    const kepala=tulis(b.kol,'kepala');
    b.baris.forEach(x=>tulis(x,'isi'));
    if(!b.baris.length)judul('Tidak ada data.',10,false);
    else if(b.kaki){const r=tulis(b.kaki,'total'),g=lebarJumlah(b.kaki);
      if(g){r.getCell(1).value='TOTAL';r.getCell(1).alignment={horizontal:'center'};if(g>1)ws.mergeCells(r.number,1,r.number,g)}}
    lebar.forEach((w,i)=>{ws.getColumn(i+1).width=w});
    ws.views=[{state:'frozen',ySplit:kepala.number}];
    ws.pageSetup={paperSize:9,orientation:kol>7?'landscape':'portrait',fitToPage:true,fitToWidth:1,fitToHeight:0,printTitlesRow:kepala.number+':'+kepala.number,margins:{left:.4,right:.4,top:.5,bottom:.5,header:.2,footer:.2}};
    const u=URL.createObjectURL(new Blob([await wb.xlsx.writeBuffer()],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));
    const a=document.createElement('a');a.href=u;a.download=`${L.judul.replace(/ /g,'_')}_${dISO(new Date())}.xlsx`;document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(u),60000);
  }catch(e){kabar('Gagal membuat Excel: '+e.message,null,8000)}
  tombol.disabled=false;
}
})();
