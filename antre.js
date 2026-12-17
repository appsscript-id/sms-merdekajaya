/* TAHAP 2: Surat Jalan baru tetap bisa disimpan saat internet putus, lalu dikirim otomatis.
   Wajib memakai Code.gs yang mengenal kirim_id (agar tidak ganda). */
(function(){
const KUNCI='mj_antre',tunggu=new Map();let jalan=false;
const baca=()=>{try{return JSON.parse(localStorage.getItem(KUNCI))||[]}catch(e){return []}};
const tulis=a=>localStorage.setItem(KUNCI,JSON.stringify(a));
const milik=()=>baca().filter(x=>USER&&x.uid===USER.user_id);
const ubah=(id,isi)=>tulis(baca().map(x=>x.id===id?Object.assign(x,isi):x));
const buang=id=>tulis(baca().filter(x=>x.id!==id));
// Galat sementara: simpan di antrean dan coba lagi.
const sementara=e=>/terhubung ke server|tidak menjawab|lock|timed? ?out|Service|too many/i.test(e.message);

const tanda=document.createElement('button');
tanda.className='noprint';
tanda.style.cssText='position:fixed;left:12px;bottom:12px;z-index:150;background:#b45309;display:none';
document.body.appendChild(tanda);
function gambar(){const a=milik(),g=a.filter(x=>x.galat).length;
  tanda.style.display=a.length?'':'none';
  tanda.textContent=a.length+' Surat Jalan belum terkirim'+(g?' ('+g+' ditolak)':'');}

const sendAsli=send;
async function proses(){
  if(jalan||!TOKEN||TOKEN==='OFFLINE'||!USER)return;jalan=true;
  try{
    for(const x of milik().filter(x=>!x.galat)){
      const t=tunggu.get(x.id);
      try{
        const r=await sendAsli('webCreateDelivery',TOKEN,x.data);
        buang(x.id);tunggu.delete(x.id);
        if(t)t.ok(r);else{segarkan();kabar('Surat Jalan '+r.delivery_no+' dari antrean sudah terkirim.',null,8000)}
      }catch(e){
        if(sementara(e)||/Sesi/.test(e.message))break;
        if(t){buang(x.id);tunggu.delete(x.id);t.no(e)}else ubah(x.id,{galat:e.message});
      }
      gambar();
    }
  }finally{jalan=false;gambar()}
}

send=function(fn,...args){
  if(fn!=='webCreateDelivery'||!USER)return sendAsli(fn,...args);
  const id=Date.now().toString(36)+Math.random().toString(36).slice(2,10);
  const data=Object.assign({},args[1],{kirim_id:id});
  try{tulis(baca().concat({id,uid:USER.user_id,data,waktu:new Date().toLocaleString('id-ID')}))}
  catch(e){return sendAsli(fn,args[0],data)}
  const janji=new Promise((ok,no)=>tunggu.set(id,{ok,no}));
  gambar();
  if(navigator.onLine===false)setTimeout(()=>kabar('Internet putus. Surat Jalan disimpan di komputer ini dan dikirim otomatis.',null,8000),0);
  setTimeout(proses,0);
  return janji;
};

// Klik tanda: lihat isi antrean, kirim ulang, atau hapus yang ditolak.
tanda.onclick=async()=>{
  for(const x of milik().filter(x=>x.galat)){
    const d=x.data,isi=d.items.map(i=>i.uraian+' ('+i.qty+' '+i.satuan+')').join(', ');
    if(await konfirmasi('DITOLAK: '+x.galat+'\n'+d.customer_name+', '+d.tanggal+'\n'+isi+'\n\nHapus dari antrean? (Catat dulu isinya. Batal = coba kirim lagi)'))buang(x.id);
    else ubah(x.id,{galat:''});
  }
  gambar();
  if(milik().length){kabar('Mencoba mengirim...',null,3000);proses()}
};

addEventListener('online',proses);
setInterval(()=>{gambar();proses()},20000);
addEventListener('beforeunload',e=>{if(jalan){e.preventDefault();e.returnValue=''}});
})();
