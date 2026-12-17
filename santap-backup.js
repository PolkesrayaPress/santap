/* SANTAP v6.0-beta4: cadangan terenkripsi perangkat-ke-perangkat, tanpa server. */
(()=>{'use strict';
const KEYS=['vals','rx','meals','prods','drink','drinkGoal','oralChecks','weight','vitk','warfarin','care','visits','menuPlans','swallowObservations'];
const TYPES={vals:'object',rx:'object',meals:'array',prods:'array',drink:'array',drinkGoal:'number-or-null',oralChecks:'object',weight:'array',vitk:'array',warfarin:'boolean',care:'object',visits:'array',menuPlans:'array',swallowObservations:'array'};
const FORMAT='santap-encrypted-backup-v1',DATA_FORMAT='santap-local-data-v1',EMERGENCY_FORMAT='santap-emergency-encrypted-v1';
const ITERATIONS=250000,FILE_LIMIT=2000000,DATA_LIMIT=900000;
const enc=new TextEncoder(),dec=new TextDecoder('utf-8',{fatal:true});
const isObj=o=>o!==null&&typeof o==='object'&&!Array.isArray(o)&&Object.getPrototypeOf(o)===Object.prototype;
function assert(test,message){if(!test)throw Error(message)}
function safeDate(s){if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;const d=new Date(s+'T00:00:00Z');return !Number.isNaN(d.valueOf())&&d.toISOString().slice(0,10)===s}
function boundedText(s,max){return typeof s==='string'&&s.length<=max}
function inspect(value,depth,counts){
 assert(depth<=6,'Data terlalu bersarang.');counts.n++;assert(counts.n<=12000,'Terlalu banyak nilai dalam cadangan.');
 if(value===null)return;
 if(typeof value==='string'){assert(value.length<=5000,'Teks dalam cadangan terlalu panjang.');return}
 if(typeof value==='number'){assert(Number.isFinite(value)&&Math.abs(value)<100000000,'Angka dalam cadangan tidak wajar.');return}
 if(typeof value==='boolean')return;
 if(Array.isArray(value)){assert(value.length<=1000,'Terlalu banyak catatan dalam cadangan.');value.forEach(x=>inspect(x,depth+1,counts));return}
 assert(isObj(value),'Jenis data dalam cadangan tidak dikenal.');
 const names=Object.keys(value);assert(names.length<=3000,'Terlalu banyak kolom dalam cadangan.');
 for(const k of names){assert(!['__proto__','prototype','constructor'].includes(k)&&k.length<=80,'Nama kolom dalam cadangan tidak diizinkan.');inspect(value[k],depth+1,counts)}
}
function validateData(data){
 assert(isObj(data)&&data.format===DATA_FORMAT&&isObj(data.records),'Berkas bukan cadangan SANTAP yang dikenal.');
 assert(Object.keys(data).every(k=>['format','appVersion','createdAt','records'].includes(k)),'Metadata cadangan tidak dikenali.');
 assert(boundedText(data.appVersion,40)&&boundedText(data.createdAt,60),'Metadata cadangan rusak.');
 const r=data.records,names=Object.keys(r);assert(names.length>0,'Cadangan tidak berisi catatan.');
 for(const k of names){
  assert(KEYS.includes(k),'Cadangan berisi kategori data yang tidak dikenal.');
  const v=r[k],t=TYPES[k];
  assert(t==='array'?Array.isArray(v):t==='object'?isObj(v):t==='number-or-null'?v===null||(typeof v==='number'&&Number.isFinite(v)):typeof v===t,'Struktur data '+k+' tidak sesuai.');
  inspect(v,0,{n:0});
 }
 if(r.rx){
  const x=r.rx;assert(['','oral','nil'].includes(x.oralStatus||''),'Izin makan tidak dikenali.');
  assert(['','3','4','5','6','7'].includes(x.lv||''),'Level makanan tidak dikenal.');
  assert(['','0','1','2','3','4'].includes(x.cair||''),'Level cairan tidak dikenal.');
  for(const k of ['by','date','menu','naLim','alg'])assert(boundedText(x[k]??'',k==='menu'?5000:500),'Isian rencana tidak wajar.');
  if(x.date)assert(safeDate(x.date),'Tanggal rencana tidak valid.');
 }
 function rows(k,check){if(r[k])for(const x of r[k]){assert(isObj(x)&&check(x),'Isi catatan '+k+' tidak valid.')}}
 rows('drink',x=>safeDate(x.d)&&Number.isFinite(x.ml)&&x.ml>=1&&x.ml<=2000);
 rows('weight',x=>safeDate(x.d)&&Number.isFinite(x.kg)&&x.kg>=15&&x.kg<=350);
 rows('meals',x=>safeDate(x.d)&&boundedText(x.t,100)&&Number.isFinite(x.s)&&x.s>=0&&x.s<=100&&boundedText(x.n??'',1500));
 rows('visits',x=>safeDate(x.d)&&boundedText(x.type,100)&&boundedText(x.q??'',600));
 rows('vitk',x=>safeDate(x.d)&&boundedText(x.note,220));
 rows('menuPlans',x=>safeDate(x.d)&&boundedText(x.food,500)&&boundedText(x.meal,100)&&boundedText(x.note??'',240)&&boundedText(x.rxKey??'',3000));
 rows('swallowObservations',x=>Object.keys(x).sort().join('|')==='d|event|moment|note|reported'&&safeDate(x.d)&&x.d>='1900-01-01'&&x.d<=new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10)&&['sebelum','saat','sesudah'].includes(x.moment)&&['batuk','tersedak','suara','sulit','menolak','lainnya'].includes(x.event)&&boundedText(x.note,280)&&typeof x.reported==='boolean');
 if(r.swallowObservations)assert(r.swallowObservations.length<=500,'Catatan pengamatan melebihi batas.');
 rows('prods',x=>boundedText(x.nm,500)&&Array.isArray(x.f)&&x.f.length<=40&&x.f.every(z=>boundedText(z,500))&&(['na','s'].every(k=>x[k]===null||(typeof x[k]==='number'&&Number.isFinite(x[k])&&x[k]>=0&&x[k]<10000000))));
 if(r.drinkGoal!==undefined&&r.drinkGoal!==null)assert(r.drinkGoal>=100&&r.drinkGoal<=5000,'Target minum tidak valid.');
 if(r.care&&Object.keys(r.care).length){assert(!r.care.d||safeDate(r.care.d),'Tanggal refleksi tidak valid.');assert(!r.care.answers||(Array.isArray(r.care.answers)&&r.care.answers.length===5&&r.care.answers.every(a=>['ya','tidak','ragu'].includes(a))),'Jawaban refleksi tidak valid.')}
 if(r.oralChecks){for(const [d,v] of Object.entries(r.oralChecks)){assert(safeDate(d)&&isObj(v),'Checklist mulut tidak valid.');for(const f of ['before','after'])if(f in v)assert(typeof v[f]==='boolean','Checklist mulut tidak valid.')}}
 if(r.vals){const valid=['tl','pu','pd','rl','hrl','ds','lila','betis'];for(const [k,v] of Object.entries(r.vals))assert(valid.includes(k)&&boundedText(v,40),'Pengukuran antropometri tidak dikenali.')}
 const txt=JSON.stringify(data);assert(enc.encode(txt).byteLength<=DATA_LIMIT,'Ukuran data melebihi batas cadangan.');
 return data;
}
function b64(bytes){let out='';for(let i=0;i<bytes.length;i+=8192)out+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(out)}
function un64(s,max){assert(typeof s==='string'&&s.length<=max&&/^[a-zA-Z0-9+/]*={0,2}$/.test(s)&&s.length%4===0,'Data terenkripsi rusak.');return Uint8Array.from(atob(s),c=>c.charCodeAt(0))}
async function keyFor(pass,salt){assert(globalThis.crypto?.subtle,'Enkripsi membutuhkan HTTPS atau localhost dan browser yang mendukung Web Crypto.');
 const base=await crypto.subtle.importKey('raw',enc.encode(pass),'PBKDF2',false,['deriveKey']);
 return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:ITERATIONS,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
}
function readCurrent(storage){const r={};for(const k of KEYS){const raw=storage.getItem('pulih_'+k);if(raw!==null){assert(raw.length<=DATA_LIMIT,'Data lokal terlalu besar.');try{r[k]=JSON.parse(raw)}catch{throw Error('Data lokal '+k+' rusak. Jangan hapus data; lakukan pemeriksaan terlebih dahulu.')}}}
 return validateData({format:DATA_FORMAT,appVersion:'6.0-beta5.13',createdAt:new Date().toISOString(),records:r});
}
async function encrypt(data,pass){assert(typeof pass==='string'&&pass.length>=12&&pass.length<=256,'Kata sandi minimal 12 dan maksimal 256 karakter.');
 validateData(data);const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
 const key=await keyFor(pass,salt),raw=enc.encode(JSON.stringify(data));
 const ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,raw));
 return JSON.stringify({format:FORMAT,kdf:'PBKDF2-SHA256',iterations:ITERATIONS,cipher:'AES-256-GCM',salt:b64(salt),iv:b64(iv),ciphertext:b64(ct)});
}
async function decrypt(fileText,pass){assert(typeof fileText==='string'&&fileText.length<=FILE_LIMIT,'Berkas cadangan terlalu besar.');assert(typeof pass==='string'&&pass.length>=12,'Masukkan kata sandi cadangan, minimal 12 karakter.');
 let envelope;try{envelope=JSON.parse(fileText)}catch{throw Error('Berkas cadangan bukan JSON yang valid.')}
 assert(isObj(envelope)&&envelope.format===FORMAT&&envelope.cipher==='AES-256-GCM'&&envelope.kdf==='PBKDF2-SHA256'&&envelope.iterations===ITERATIONS,'Format atau algoritma cadangan tidak dikenal.');
 assert(Object.keys(envelope).sort().join('|')==='cipher|ciphertext|format|iterations|iv|kdf|salt','Struktur berkas cadangan tidak dikenali.');
 const salt=un64(envelope.salt,32),iv=un64(envelope.iv,24),ct=un64(envelope.ciphertext,1600000);
 assert(salt.length===16&&iv.length===12&&ct.length>=16,'Panjang data enkripsi tidak valid.');
 const key=await keyFor(pass,salt);let raw;
 try{raw=await crypto.subtle.decrypt({name:'AES-GCM',iv},key,ct)}catch{throw Error('Kata sandi salah atau berkas cadangan telah berubah.')}
 let data;try{data=JSON.parse(dec.decode(raw))}catch{throw Error('Isi cadangan tidak dapat dibaca.')}
 return validateData(data);
}
// Salinan mentah semua kunci yang dikenal, termasuk JSON rusak, selalu terenkripsi.
// Format ini sengaja TIDAK DAPAT diimpor dengan alur pemulihan biasa.
async function encryptEmergency(storage,pass){
 assert(typeof pass==='string'&&pass.length>=12&&pass.length<=256,'Kata sandi minimal 12 dan maksimal 256 karakter.');
 assert(window.SANTAP_STORAGE_HEALTH?.isLocked(),'Salinan darurat hanya tersedia jika data lokal bermasalah.');
 const records={};
 for(const k of [...KEYS,'theme']){
  let raw;try{raw=storage.getItem('pulih_'+k)}catch{throw Error('Tidak dapat membaca data browser untuk membuat salinan darurat.')}
  if(raw!==null){assert(raw.length<=DATA_LIMIT,'Salah satu catatan terlalu besar untuk diselamatkan otomatis.');records[k]=raw}
 }
 const payload={format:'santap-emergency-raw-v1',appVersion:'6.0-beta5.13',createdAt:new Date().toISOString(),records};
 const bytes=enc.encode(JSON.stringify(payload));assert(bytes.length<=DATA_LIMIT,'Data mentah terlalu besar untuk satu salinan darurat.');
 const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),key=await keyFor(pass,salt);
 const ciphertext=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,bytes));
 return JSON.stringify({format:EMERGENCY_FORMAT,kdf:'PBKDF2-SHA256',iterations:ITERATIONS,cipher:'AES-256-GCM',salt:b64(salt),iv:b64(iv),ciphertext:b64(ciphertext)});
}
function applyRestore(storage,data){assert(!window.SANTAP_TAB_GUARD?.isLocked(),'Catatan berubah di tab lain. Muat ulang sebelum memulihkan data.');validateData(data);const previous={};
 for(const k of KEYS)previous[k]=storage.getItem('pulih_'+k);
 const expected={};for(const k of KEYS)expected[k]=Object.hasOwn(data.records,k)?JSON.stringify(data.records[k]):null;
 const rollback=()=>{let ok=true;for(const k of KEYS){try{if(previous[k]===null)storage.removeItem('pulih_'+k);else storage.setItem('pulih_'+k,previous[k])}catch{ok=false}}return ok};
 try{
  for(const k of KEYS){if(expected[k]===null)storage.removeItem('pulih_'+k);else storage.setItem('pulih_'+k,expected[k])}
  for(const k of KEYS)assert(storage.getItem('pulih_'+k)===expected[k],'Penyimpanan tidak konsisten.');
 }catch(err){const restored=rollback();throw Error(restored?'Impor dibatalkan. Catatan sebelumnya tetap tersimpan.':'Impor gagal dan pemulihan otomatis tidak lengkap. Hentikan penggunaan dan periksa data browser sebelum melanjutkan.')}
 return Object.keys(data.records).length;
}
// Test seam: fungsi di bawah tidak mengubah data sebelum applyRestore dipanggil.
window.SANTAP_BACKUP={KEYS,readCurrent,encrypt,decrypt,validateData,applyRestore,encryptEmergency};
const button=document.getElementById('backupDownload');if(!button)return;
const input=document.getElementById('backupPass'),status=document.getElementById('backupStatus'),file=document.getElementById('backupFile'),confirmBox=document.getElementById('backupConfirm'),restore=document.getElementById('backupRestore');
const emergency=document.getElementById('backupEmergency'),emergencyHelp=document.getElementById('backupEmergencyHelp');
if(window.SANTAP_STORAGE_HEALTH?.isLocked()){
 if(emergency)emergency.hidden=false;
 if(emergencyHelp)emergencyHelp.hidden=false;
}

const say=(s)=>{status.textContent=s};
function available(){return Boolean(globalThis.crypto?.subtle&&globalThis.crypto?.getRandomValues)}
if(!available()){button.disabled=true;restore.disabled=true;if(emergency)emergency.disabled=true;say('Cadangan terenkripsi hanya tersedia lewat HTTPS atau localhost pada browser yang mendukung enkripsi.');}
button.addEventListener('click',async()=>{
 if(!available())return;button.disabled=true;say('Mengenkripsi cadangan di perangkat...');
 try{const data=readCurrent(localStorage),serialized=await encrypt(data,input.value);const blob=new Blob([serialized],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='santap-cadangan-'+new Date().toISOString().slice(0,10)+'.santap';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);say('Cadangan terenkripsi berhasil dibuat. Simpan berkas dan kata sandi secara terpisah.');}
 catch(e){say(e.message||'Tidak dapat membuat cadangan.');}finally{input.value='';button.disabled=false;}
});
if(emergency)emergency.addEventListener('click',async()=>{
 if(!available()||!window.SANTAP_STORAGE_HEALTH?.isLocked())return;
 emergency.disabled=true;
 say('Mengenkripsi salinan darurat di perangkat...');
 try{
  const data=await encryptEmergency(localStorage,input.value),url=URL.createObjectURL(new Blob([data],{type:'application/octet-stream'})),a=document.createElement('a');
  a.href=url;a.download='santap-salinan-darurat-'+new Date().toISOString().slice(0,10)+'.santap-darurat';
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
  say('Salinan darurat terenkripsi selesai. Simpan berkas dan kata sandi secara terpisah. Berkas ini tidak dapat dipulihkan secara otomatis.');
 }catch(e){say(e.message||'Salinan darurat tidak dapat dibuat. Data browser tidak diubah.');}
 finally{input.value='';emergency.disabled=false}
});
restore.addEventListener('click',async()=>{
 if(!available())return;
 if(!file.files?.length){say('Pilih berkas .santap terlebih dahulu.');return}
 if(!confirmBox.checked){say('Centang persetujuan penggantian catatan terlebih dahulu.');return}
 if(file.files[0].size>FILE_LIMIT){say('Berkas melebihi batas 2 MB.');return}
 restore.disabled=true;say('Memeriksa dan membuka cadangan pada perangkat...');
 try{const data=await decrypt(await file.files[0].text(),input.value);const yes=window.confirm('Cadangan berisi '+Object.keys(data.records).length+' kategori catatan. Ganti SELURUH catatan SANTAP saat ini dengan isi cadangan? Tindakan ini tidak dapat dibatalkan tanpa berkas cadangan lama.');
  if(!yes){say('Impor dibatalkan. Catatan tidak diubah.');restore.disabled=false;return}
  const count=applyRestore(localStorage,data);say('Berhasil memulihkan '+count+' kategori. Muat ulang aplikasi untuk menampilkan data hasil impor.');
  const reloadButton=document.getElementById('backupReload');reloadButton.hidden=false;
  document.querySelectorAll('main input, main textarea, main select, main button').forEach(control=>{if(control!==reloadButton)control.disabled=true});
  reloadButton.focus();
 }catch(e){say(e.message||'Impor gagal. Catatan tidak diubah.');restore.disabled=false}
 finally{input.value='';file.value='';confirmBox.checked=false;}
});
document.getElementById('backupReload').addEventListener('click',()=>window.location.reload());
})();
