/* Filter di bawah judul kolom: kotak "Pilih..." berpanah. Klik membuka panel berisi
   kotak pencarian (bisa diketik) dan daftar data yang sudah ada.
   Ketikan langsung dipakai sebagai filter; memilih item mengisi filter dengan item itu.
   Nilainya tetap disimpan di input.cf-in aslinya, jadi filter lama berjalan seperti biasa. */
(function(){
'use strict';
var panel=null,q=null,isi=null,aktif=null,sel=-1;
var norm=function(s){return String(s===undefined||s===null?'':s).replace(/\s+/g,' ').trim()};
var esc=function(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')};
var banding=function(a,b){return a.localeCompare(b,'id',{numeric:true,sensitivity:'base'})};

function buatPanel(){
  if(panel)return;
  panel=document.createElement('div');panel.className='kb-list';panel.hidden=true;
  panel.innerHTML='<div class="kb-cari"><input class="kb-q" type="text" placeholder="Cari..." autocomplete="off" aria-label="Cari"></div><div class="kb-isi" role="listbox"></div>';
  q=panel.querySelector('.kb-q');isi=panel.querySelector('.kb-isi');
  panel.addEventListener('mousedown',function(e){if(e.target!==q)e.preventDefault()});
  isi.addEventListener('click',function(e){var o=e.target.closest('.kb-opt');if(o&&aktif)pilih(o.dataset.v||'')});
  q.addEventListener('input',function(){if(!aktif)return;terap(q.value);gambar()});
  q.addEventListener('keydown',function(e){
    if(e.key==='ArrowDown'){geser(1);e.preventDefault()}
    else if(e.key==='ArrowUp'){geser(-1);e.preventDefault()}
    else if(e.key==='Enter'){var o=isi.querySelectorAll('.kb-opt')[sel];if(o)pilih(o.dataset.v||'');else tutup();e.preventDefault()}
    else if(e.key==='Escape'||e.key==='Tab'){var a=aktif;tutup();if(a&&e.key==='Escape')a.focus()}
  });
  document.body.appendChild(panel);
}

/* Nilai yang ditawarkan: data lengkap bila tersedia, selain itu isi kolom yang sama di tabel. */
function dariDom(inp){
  var th=inp.closest('th'),tr=th&&th.parentElement,tbl=inp.closest('table');
  if(!tr||!tbl)return [];
  var idx=Array.prototype.indexOf.call(tr.children,th),hasil=[];
  tbl.querySelectorAll('tbody tr').forEach(function(r){
    if(r.cells.length<2)return;
    var c=r.cells[idx];if(c)hasil.push(c.textContent);
  });
  return hasil;
}
function sumber(inp){
  var id=inp.id,m,v=null;
  try{
    if(inp.dataset.sel||id==='p_cust_cari')v=Array.from(document.getElementById(inp.dataset.sel||'p_customer').options).filter(function(o){return o.value}).map(function(o){return o.text});
    else if((m=/^df_([a-z_]+)$/.exec(id))&&typeof DOCSTATE!=='undefined'&&DOCSTATE[halaman()]){
      var R=(CACHE.get(kunci('webInvoiceHarga',{invoice_id:'#'}))||{}).v;
      v=DOCSTATE[halaman()].rows.map(function(r){var k=m[1],i=R&&R[r.invoice_id];
        return k==='sjpel'||k==='po'&&halaman()==='invoices'?notaRef(r,R)[k]:k==='sj'?(i&&i.sj):k==='subtotal'?(i&&i.subtotal?money(i.subtotal):''):k==='status'?dLabel(r.status):r[k]});
    }
    else if((m=/^pl_f_([a-z_]+)$/.exec(id))&&typeof PELANGGAN!=='undefined')v=PELANGGAN.map(function(r){return r[m[1]]});
    else if(id==='pf_no'&&typeof PA!=='undefined'&&PA.rows&&PA.rows.length)v=PA.rows.map(function(x){return x.invoice_no});
    else if(id==='pf_pel'&&typeof PA!=='undefined'&&PA.rows&&PA.rows.length)v=PA.rows.map(function(x){return x.customer_name});
    else if(id==='kf_pel'&&typeof KP!=='undefined'&&KP.data&&KP.data.length)v=KP.data.map(function(x){return x.nama});
  }catch(e){v=null}
  if(!v||!v.length)v=dariDom(inp);
  var seen={},hasil=[];
  v.forEach(function(x){
    var t=norm(x);if(!t||t==='-'||t==='…')return;
    var k=t.toLowerCase();if(seen[k])return;seen[k]=1;hasil.push(t);
  });
  return hasil.sort(banding);
}

/* Ketikan di kotak pencarian dipakai langsung sebagai filter tabel. */
function terap(v){
  if(!aktif||aktif.id==='p_cust_cari'||aktif.dataset.sel||aktif.value===v)return;
  aktif.value=v;delete aktif.dataset.pas;
  aktif.dispatchEvent(new Event('input',{bubbles:true}));
}
function gambar(){
  if(!aktif)return;
  var cari=norm(q.value).toLowerCase(),semua=sumber(aktif);
  var cocok=semua.filter(function(t){return !cari||t.toLowerCase().indexOf(cari)>=0});
  var tampil=cocok.slice(0,200),html='';
  if(!cari&&norm(aktif.value)&&aktif.id!=='p_cust_cari'&&aktif.id!=='d_cust_cari')html+='<div class="kb-opt semua" data-v="">(Semua)</div>';
  html+=tampil.map(function(t){return '<div class="kb-opt" role="option" title="'+esc(t)+'" data-v="'+esc(t)+'">'+esc(t)+'</div>'}).join('');
  if(!tampil.length)html+='<div class="kb-kosong">'+(semua.length?'Tidak ada yang cocok':'Belum ada data')+'</div>';
  if(cocok.length>tampil.length)html+='<div class="kb-kosong">Ketik untuk mempersempit ('+cocok.length+' data)</div>';
  isi.innerHTML=html;sel=-1;
}
/* Lebar panel mengikuti data terpanjang; dihitung sekali saat dibuka agar tidak berubah saat mengetik. */
var lebar=140,ukur=null;
function hitungLebar(){
  if(!ukur)ukur=document.createElement('canvas').getContext('2d');
  var gaya=getComputedStyle(panel);ukur.font='13px '+gaya.fontFamily;
  var w=sumber(aktif).map(function(t){return ukur.measureText(t).width}).sort(function(a,b){return a-b});
  var teks=w[Math.floor((w.length-1)*0.9)]||0; // 90% data muat penuh; sisanya dipotong dengan "..."
  lebar=Math.min(Math.max(140,Math.ceil(teks)+60),300,window.innerWidth-8);
}
function letak(){
  var r=aktif.getBoundingClientRect(),kiri=Math.max(4,Math.min(r.left,window.innerWidth-lebar-4));
  if(aktif.id==='d_cust_cari')lebar=Math.min(r.width,window.innerWidth-8),kiri=Math.max(4,Math.min(r.left,window.innerWidth-lebar-4));
  panel.style.width=lebar+'px';panel.style.left=kiri+'px';
  var tinggi=Math.min(330,panel.offsetHeight||330);
  if(window.innerHeight-r.bottom<tinggi+8&&r.top>tinggi+8){panel.style.top='';panel.style.bottom=(window.innerHeight-r.top+4)+'px'}
  else{panel.style.bottom='';panel.style.top=(r.bottom+4)+'px'}
}
var hp=window.matchMedia('(pointer:coarse)').matches,lebarLayar=window.innerWidth;
function buka(inp){
  // Di HP kotak dinaikkan dulu, supaya daftar pilihan tidak tertutup keyboard.
  if(hp&&inp.id==='d_cust_cari')window.scrollBy(0,inp.getBoundingClientRect().top-90);
  lebarLayar=window.innerWidth;
  buatPanel();aktif=inp;q.value='';gambar();
  panel.hidden=false;hitungLebar();letak();inp.classList.add('kb-buka');
  q.focus({preventScroll:true});
}
function tutup(){
  if(aktif)aktif.classList.remove('kb-buka');
  aktif=null;sel=-1;if(panel)panel.hidden=true;
}
function pilih(v){
  var a=aktif;if(!a)return;
  a.value=v;a.dataset.pas=v;
  a.dispatchEvent(new Event('input',{bubbles:true}));
  a.dispatchEvent(new Event('change',{bubbles:true}));
  tutup();
}
function geser(n){
  var o=isi.querySelectorAll('.kb-opt');if(!o.length)return;
  sel=(sel+n+o.length)%o.length;
  o.forEach(function(x,i){x.classList.toggle('on',i===sel)});
  o[sel].scrollIntoView({block:'nearest'});
}

/* Halaman yang tetap memakai filter biasa (kotak ketik "Filter"), tanpa panel pilihan. */
var HALAMAN_BIASA={};
function halaman(){var b=document.querySelector('.nav button.active');return b?(b.getAttribute('data-page')||''):''}

function pasang(inp){
  if(inp.dataset.kb||inp.tagName!=='INPUT'||inp.readOnly)return;
  if(HALAMAN_BIASA[halaman()])return;
  var t=(inp.getAttribute('type')||'text').toLowerCase();if(t!=='text')return;
  inp.dataset.kb='1';inp.classList.add('kb-in');inp.placeholder='Pilih...';inp.autocomplete='off';
  inp.readOnly=true; // diketik lewat kotak pencarian di dalam panel
  inp.setAttribute('role','combobox');inp.setAttribute('aria-haspopup','listbox');
  inp.addEventListener('click',function(){if(aktif===inp)tutup();else buka(inp)});
  inp.addEventListener('keydown',function(e){
    if(e.key==='Enter'||e.key===' '||e.key==='ArrowDown'){e.preventDefault();if(aktif!==inp)buka(inp)}
  });
}
function pindai(akar){
  if(!akar||akar.nodeType!==1)return;
  if(akar.matches&&akar.matches('input.cf-in'))pasang(akar);
  if(akar.querySelectorAll)akar.querySelectorAll('input.cf-in').forEach(pasang);
}

document.addEventListener('mousedown',function(e){
  if(aktif&&panel&&!panel.contains(e.target)&&e.target!==aktif)tutup();
},true);
/* Di HP, munculnya keyboard menggeser dan mengecilkan layar: panel dipindah mengikuti, bukan ditutup. */
window.addEventListener('scroll',function(e){if(!aktif||!panel||panel.contains(e.target))return;if(hp&&document.activeElement===q)letak();else tutup()},true);
window.addEventListener('resize',function(){if(aktif&&hp&&window.innerWidth===lebarLayar)letak();else tutup()});
function mulai(){
  pindai(document.body);
  var tunggu=false;
  new MutationObserver(function(){
    if(tunggu)return;tunggu=true;
    // pindai seluruh halaman, supaya isi yang muncul saat menunggu tidak terlewat
    requestAnimationFrame(function(){tunggu=false;pindai(document.body)});
  }).observe(document.body,{childList:true,subtree:true});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mulai);else mulai();
})();
