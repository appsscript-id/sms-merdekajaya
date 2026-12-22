/* Kotak filter "ketik atau pilih": semua input.cf-in (teks) di tabel dapat diketik,
   atau dipilih dari data yang sudah ada. Mengirim event 'input' agar filter lama tetap jalan. */
(function(){
'use strict';
var daftar=null,aktif=null,sel=-1,diketik=false,memilih=false,opsi=[];
var norm=function(s){return String(s===undefined||s===null?'':s).replace(/\s+/g,' ').trim()};
var banding=function(a,b){return a.localeCompare(b,'id',{numeric:true,sensitivity:'base'})};

function elDaftar(){
  if(daftar)return daftar;
  daftar=document.createElement('div');daftar.className='kb-list';daftar.hidden=true;daftar.setAttribute('role','listbox');
  daftar.addEventListener('mousedown',function(e){e.preventDefault()});
  daftar.addEventListener('click',function(e){var o=e.target.closest('.kb-opt');if(o&&aktif)pilih(aktif,o.dataset.v||'')});
  document.body.appendChild(daftar);return daftar;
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
    if((m=/^pl_f_([a-z_]+)$/.exec(id))&&typeof PELANGGAN!=='undefined')v=PELANGGAN.map(function(r){return r[m[1]]});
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

function gambar(inp,saring){
  var d=elDaftar(),q=saring?norm(inp.value).toLowerCase():'',semua=sumber(inp);
  opsi=semua.filter(function(t){return !q||t.toLowerCase().indexOf(q)>=0});
  var tampil=opsi.slice(0,150),html='';
  if(norm(inp.value))html+='<div class="kb-opt semua" data-v="">(Semua)</div>';
  html+=tampil.map(function(t){return '<div class="kb-opt" role="option" data-v="'+t.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;')+'">'+t.replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</div>'}).join('');
  if(!tampil.length)html+='<div class="kb-kosong">'+(semua.length?'Tidak ada yang cocok':'Belum ada data')+'</div>';
  if(opsi.length>tampil.length)html+='<div class="kb-kosong">Ketik untuk mempersempit ('+opsi.length+' data)</div>';
  d.innerHTML=html;sel=-1;
  var r=inp.getBoundingClientRect(),lebar=Math.max(r.width,170),kiri=Math.min(Math.max(4,r.left),window.innerWidth-lebar-4);
  d.style.minWidth=lebar+'px';d.style.left=kiri+'px';
  d.hidden=false;
  var tinggi=Math.min(240,d.scrollHeight+10);
  if(window.innerHeight-r.bottom<tinggi+8&&r.top>tinggi+8){d.style.top='';d.style.bottom=(window.innerHeight-r.top+4)+'px'}
  else{d.style.bottom='';d.style.top=(r.bottom+4)+'px'}
}
function buka(inp,saring){aktif=inp;diketik=!!saring;gambar(inp,diketik)}
function tutup(){aktif=null;sel=-1;if(daftar)daftar.hidden=true}
function pilih(inp,v){
  memilih=true;inp.value=v;
  inp.dispatchEvent(new Event('input',{bubbles:true}));
  inp.dispatchEvent(new Event('change',{bubbles:true}));
  memilih=false;tutup();
}
function geser(n){
  var o=daftar.querySelectorAll('.kb-opt');if(!o.length)return;
  sel=(sel+n+o.length)%o.length;
  o.forEach(function(x,i){x.classList.toggle('on',i===sel)});
  o[sel].scrollIntoView({block:'nearest'});
}
function tombol(e){
  if(!aktif||aktif!==e.target){if(e.key==='ArrowDown'){buka(e.target,false);e.preventDefault()}return}
  if(e.key==='ArrowDown'){geser(1);e.preventDefault()}
  else if(e.key==='ArrowUp'){geser(-1);e.preventDefault()}
  else if(e.key==='Enter'&&sel>=0){var o=daftar.querySelectorAll('.kb-opt')[sel];if(o){pilih(aktif,o.dataset.v||'');e.preventDefault()}}
  else if(e.key==='Escape'||e.key==='Tab')tutup();
}

function pasang(inp){
  if(inp.dataset.kb||inp.tagName!=='INPUT'||inp.readOnly)return;
  var t=(inp.getAttribute('type')||'text').toLowerCase();if(t!=='text')return;
  inp.dataset.kb='1';inp.classList.add('kb-in');inp.placeholder='Pilih...';inp.autocomplete='off';
  inp.setAttribute('role','combobox');inp.setAttribute('aria-autocomplete','list');
  inp.addEventListener('focus',function(){buka(inp,false)});
  inp.addEventListener('click',function(e){
    var r=inp.getBoundingClientRect();
    if(aktif===inp&&e.clientX>r.right-30)tutup();else if(aktif!==inp)buka(inp,false);
  });
  inp.addEventListener('input',function(){if(memilih)return;diketik=true;if(aktif===inp)gambar(inp,true);else buka(inp,true)});
  inp.addEventListener('keydown',tombol);
  inp.addEventListener('blur',function(){setTimeout(function(){if(aktif===inp)tutup()},120)});
}
function pindai(akar){
  if(!akar||akar.nodeType!==1)return;
  if(akar.matches&&akar.matches('input.cf-in'))pasang(akar);
  if(akar.querySelectorAll)akar.querySelectorAll('input.cf-in').forEach(pasang);
}

window.addEventListener('scroll',function(e){if(aktif&&!(daftar&&daftar.contains(e.target)))tutup()},true);
window.addEventListener('resize',tutup);
function mulai(){
  pindai(document.body);
  var tunggu=false;
  new MutationObserver(function(ms){
    if(tunggu)return;tunggu=true;
    requestAnimationFrame(function(){tunggu=false;ms.forEach(function(m){m.addedNodes.forEach(pindai)})});
  }).observe(document.body,{childList:true,subtree:true});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mulai);else mulai();
})();
